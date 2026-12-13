'use server';
import { revalidatePath } from 'next/cache';
import { requireAdminAccess } from '@/lib/server/admin-guard';
import { privilegedClient } from '@/lib/server/supabase-auth';
import { loadEmployeePassport, type EmployeePassport } from '@/lib/server/employees';

export type EmployeeFormState = { error: string; success: string };
export type BulkImportState = { error: string; added: number; failures: { line: number; code: string; reason: string }[] };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CODE_RE = /^[A-Z0-9][A-Z0-9-]{1,31}$/;
const MAX_BULK_ROWS = 200;

function validName(name: string) { return name.length >= 2 && name.length <= 120; }

export async function addEmployee(_previous: EmployeeFormState, form: FormData): Promise<EmployeeFormState> {
  const context = await requireAdminAccess();
  if (!context.activeCompanyId) return { error: 'Company is not connected yet.', success: '' };

  const name = String(form.get('name') ?? '').trim();
  const code = String(form.get('code') ?? '').trim().toUpperCase();
  const locationId = String(form.get('location_id') ?? '').trim();
  const departmentId = String(form.get('department_id') ?? '').trim();

  if (!validName(name)) return { error: 'Enter the employee\'s full name.', success: '' };
  if (!CODE_RE.test(code)) return { error: 'Employee code: 2–32 characters, letters/numbers/dash only.', success: '' };
  if (locationId && !UUID_RE.test(locationId)) return { error: 'Invalid location.', success: '' };
  if (departmentId && !UUID_RE.test(departmentId)) return { error: 'Invalid department.', success: '' };

  try {
    const db = privilegedClient();
    const { error } = await db.from('users').insert({
      company_id: context.activeCompanyId,
      display_name: name,
      employee_code: code,
      location_id: locationId || null,
      department_id: departmentId || null
    });
    if (error) {
      if (error.code === '23505') return { error: `Employee code ${code} already exists.`, success: '' };
      return { error: 'Could not add the employee. Please try again.', success: '' };
    }
  } catch { return { error: 'Service is not available right now. Please try again later.', success: '' }; }

  revalidatePath('/company-admin/employees');
  return { error: '', success: `${name} (${code}) added.` };
}

export async function setEmployeeActive(form: FormData): Promise<void> {
  const context = await requireAdminAccess();
  const id = String(form.get('id') ?? '');
  const active = form.get('active') === 'true';
  if (!context.activeCompanyId || !UUID_RE.test(id)) return;
  try {
    const db = privilegedClient();
    await db.from('users').update({ active }).eq('company_id', context.activeCompanyId).eq('id', id);
  } catch { /* Leave the row unchanged when the service is unavailable. */ }
  revalidatePath('/company-admin/employees');
}

export async function transferEmployee(_previous: EmployeeFormState, form: FormData): Promise<EmployeeFormState> {
  const context = await requireAdminAccess();
  if (!context.activeCompanyId) return { error: 'Company is not connected yet.', success: '' };
  const id = String(form.get('id') ?? '').trim();
  const locationId = String(form.get('location_id') ?? '').trim();
  const departmentId = String(form.get('department_id') ?? '').trim();
  if (!UUID_RE.test(id)) return { error: 'Invalid employee.', success: '' };
  if (locationId && !UUID_RE.test(locationId)) return { error: 'Invalid location.', success: '' };
  if (departmentId && !UUID_RE.test(departmentId)) return { error: 'Invalid department.', success: '' };

  try {
    const db = privilegedClient();
    const { error } = await db.from('users')
      .update({ location_id: locationId || null, department_id: departmentId || null })
      .eq('company_id', context.activeCompanyId).eq('id', id);
    if (error) return { error: 'Could not transfer the employee. Please try again.', success: '' };
  } catch { return { error: 'Service is not available right now. Please try again later.', success: '' }; }

  revalidatePath('/company-admin/employees');
  return { error: '', success: 'Employee transferred.' };
}

export async function setEmployeeArchived(form: FormData): Promise<void> {
  const context = await requireAdminAccess();
  const id = String(form.get('id') ?? '');
  const archived = form.get('archived') === 'true';
  if (!context.activeCompanyId || !UUID_RE.test(id)) return;
  try {
    const db = privilegedClient();
    await db.from('users').update({ archived_at: archived ? new Date().toISOString() : null })
      .eq('company_id', context.activeCompanyId).eq('id', id);
  } catch { /* Leave the row unchanged when the service is unavailable. */ }
  revalidatePath('/company-admin/employees');
}

export type BulkRow = { name: string; code: string; location: string; department: string };

/** Read-only passport data for the admin view. */
export async function getEmployeePassport(id: string): Promise<EmployeePassport | null> {
  const context = await requireAdminAccess();
  if (!UUID_RE.test(id)) return null;
  return loadEmployeePassport(context.activeCompanyId, id);
}

export async function bulkAddEmployees(rows: BulkRow[]): Promise<BulkImportState> {
  const context = await requireAdminAccess();
  const empty = { error: '', added: 0, failures: [] as BulkImportState['failures'] };
  if (!context.activeCompanyId) return { ...empty, error: 'Company is not connected yet.' };
  if (!Array.isArray(rows) || rows.length === 0) return { ...empty, error: 'No rows to import.' };
  if (rows.length > MAX_BULK_ROWS) return { ...empty, error: `Too many rows — import at most ${MAX_BULK_ROWS} at a time.` };

  try {
    const db = privilegedClient();
    const [locationsResult, departmentsResult] = await Promise.all([
      db.from('locations').select('id, name').eq('company_id', context.activeCompanyId).eq('active', true),
      db.from('departments').select('id, name').eq('company_id', context.activeCompanyId)
    ]);
    if (locationsResult.error || departmentsResult.error) return { ...empty, error: 'Service is not available right now.' };
    const locationByName = new Map((locationsResult.data ?? []).map((l: { id: string; name: string }) => [l.name.trim().toLowerCase(), l.id]));
    const departmentByName = new Map((departmentsResult.data ?? []).map((d: { id: string; name: string }) => [d.name.trim().toLowerCase(), d.id]));

    const failures: BulkImportState['failures'] = [];
    let added = 0;
    const seenCodes = new Set<string>();
    for (const [index, row] of rows.entries()) {
      const line = index + 1;
      const name = String(row.name ?? '').trim();
      const code = String(row.code ?? '').trim().toUpperCase();
      const location = String(row.location ?? '').trim();
      const department = String(row.department ?? '').trim();
      if (!validName(name)) { failures.push({ line, code: code || '—', reason: 'Name is missing or too short.' }); continue; }
      if (!CODE_RE.test(code)) { failures.push({ line, code: code || '—', reason: 'Invalid employee code.' }); continue; }
      if (seenCodes.has(code)) { failures.push({ line, code, reason: 'Duplicate code inside the import.' }); continue; }
      seenCodes.add(code);
      const locationId = location ? locationByName.get(location.toLowerCase()) : null;
      if (location && !locationId) { failures.push({ line, code, reason: `Unknown location "${location}".` }); continue; }
      const departmentId = department ? departmentByName.get(department.toLowerCase()) : null;
      if (department && !departmentId) { failures.push({ line, code, reason: `Unknown department "${department}".` }); continue; }

      const { error } = await db.from('users').insert({
        company_id: context.activeCompanyId,
        display_name: name,
        employee_code: code,
        location_id: locationId ?? null,
        department_id: departmentId ?? null
      });
      if (error) {
        failures.push({ line, code, reason: error.code === '23505' ? 'Employee code already exists.' : 'Could not add this row.' });
        continue;
      }
      added += 1;
    }
    if (added > 0) revalidatePath('/company-admin/employees');
    return { error: '', added, failures };
  } catch { return { ...empty, error: 'Service is not available right now. Please try again later.' }; }
}
