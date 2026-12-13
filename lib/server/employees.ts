import 'server-only';
import { privilegedClient } from './supabase-auth';

export type EmployeeRow = {
  id: string;
  name: string;
  code: string;
  department: string | null;
  location: string | null;
  active: boolean;
  createdAt: string;
};
export type EmployeeDirectory = {
  employees: EmployeeRow[];
  locations: { id: string; name: string }[];
  departments: { id: string; name: string }[];
};

/** Loads the company's employees plus the location/department lists for the Add Employee form. */
export async function loadEmployees(companyId: string | null): Promise<EmployeeDirectory | null> {
  if (!companyId) return null;
  let db: ReturnType<typeof privilegedClient>;
  try { db = privilegedClient(); } catch { return null; }
  try {
    const [usersResult, locationsResult, departmentsResult] = await Promise.all([
      db.from('users')
        .select('id, display_name, employee_code, location_id, department_id, active, created_at')
        .eq('company_id', companyId).order('created_at', { ascending: false }).limit(500),
      db.from('locations').select('id, name').eq('company_id', companyId).eq('active', true).order('name'),
      db.from('departments').select('id, name').eq('company_id', companyId).order('name')
    ]);
    if (usersResult.error || locationsResult.error || departmentsResult.error) return null;
    const locationName = new Map((locationsResult.data ?? []).map((l: { id: string; name: string }) => [l.id, l.name]));
    const departmentName = new Map((departmentsResult.data ?? []).map((d: { id: string; name: string }) => [d.id, d.name]));
    const employees: EmployeeRow[] = (usersResult.data ?? []).map((row: {
      id: string; display_name: string | null; employee_code: string | null;
      location_id: string | null; department_id: string | null; active: boolean; created_at: string;
    }) => ({
      id: row.id,
      name: (row.display_name ?? '').trim() || '—',
      code: (row.employee_code ?? '').trim() || '—',
      department: row.department_id ? departmentName.get(row.department_id) ?? null : null,
      location: row.location_id ? locationName.get(row.location_id) ?? null : null,
      active: row.active,
      createdAt: row.created_at
    }));
    return {
      employees,
      locations: (locationsResult.data ?? []).map((l: { id: string; name: string }) => ({ id: l.id, name: l.name })),
      departments: (departmentsResult.data ?? []).map((d: { id: string; name: string }) => ({ id: d.id, name: d.name }))
    };
  } catch { return null; }
}
