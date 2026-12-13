'use server';
import { revalidatePath } from 'next/cache';
import { requireAdminAccess } from '@/lib/server/admin-guard';
import { privilegedClient } from '@/lib/server/supabase-auth';

export type EmployeeFormState = { error: string; success: string };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function addEmployee(_previous: EmployeeFormState, form: FormData): Promise<EmployeeFormState> {
  const context = await requireAdminAccess();
  if (!context.activeCompanyId) return { error: 'Company is not connected yet.', success: '' };

  const name = String(form.get('name') ?? '').trim();
  const code = String(form.get('code') ?? '').trim().toUpperCase();
  const locationId = String(form.get('location_id') ?? '').trim();
  const departmentId = String(form.get('department_id') ?? '').trim();

  if (name.length < 2 || name.length > 120) return { error: 'Enter the employee\'s full name.', success: '' };
  if (!/^[A-Z0-9][A-Z0-9-]{1,31}$/.test(code)) return { error: 'Employee code: 2–32 characters, letters/numbers/dash only.', success: '' };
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
