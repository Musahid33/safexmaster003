'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, UserRound, UsersRound, X } from 'lucide-react';
import type { EmployeeDirectory } from '@/lib/server/employees';
import { addEmployee, setEmployeeActive } from '../employee-actions';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '–';
}

function AddEmployeeDialog({ directory, onClose }: { directory: EmployeeDirectory; onClose: () => void }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(addEmployee, { error: '', success: '' });
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose();
    }
  }, [state.success, router, onClose]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return <div className="emp-modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="emp-modal" role="dialog" aria-modal="true" aria-labelledby="add-employee-title" ref={dialogRef}>
      <div className="emp-modal-head">
        <h2 id="add-employee-title">Add Employee</h2>
        <button type="button" className="emp-modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
      </div>
      <form action={action} className="emp-form">
        <label>Full name<input name="name" placeholder="e.g. Ramesh Kumar" required maxLength={120} autoFocus /></label>
        <label>Employee code<input name="code" placeholder="e.g. EMP-1001" required maxLength={32} style={{ textTransform: 'uppercase' }} /></label>
        <label>Location
          <select name="location_id" defaultValue="">
            <option value="">— Not assigned —</option>
            {directory.locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
          </select>
        </label>
        <label>Department
          <select name="department_id" defaultValue="">
            <option value="">— Not assigned —</option>
            {directory.departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
          </select>
        </label>
        {state.error && <div className="emp-form-error" role="alert">{state.error}</div>}
        <div className="emp-modal-actions">
          <button type="button" className="owner-button owner-button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="owner-button owner-button-primary" disabled={pending}>{pending ? 'Adding…' : 'Add Employee'}</button>
        </div>
      </form>
    </div>
  </div>;
}

export function EmployeeManagement({ directory }: { directory: EmployeeDirectory | null }) {
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const connected = directory !== null;
  const employees = directory?.employees ?? [];

  const query = search.trim().toLowerCase();
  const filtered = employees.filter((employee) => {
    if (locationFilter !== 'all' && employee.location !== locationFilter) return false;
    if (!query) return true;
    return employee.name.toLowerCase().includes(query) || employee.code.toLowerCase().includes(query)
      || (employee.department ?? '').toLowerCase().includes(query);
  });

  return <>
    <div className="owner-page-heading">
      <div>
        <div className="owner-eyebrow">COMPANY <span> / </span> EMPLOYEE MANAGEMENT</div>
        <h1>Employee Management</h1>
        <p>View and manage employees in your company workspace.</p>
      </div>
      <button className="owner-button owner-button-primary" type="button" onClick={() => setShowAdd(true)} disabled={!connected} title={connected ? 'Add a new employee' : 'Connect the database first'}>
        <Plus size={17} /> Add Employee
      </button>
    </div>

    <section className="owner-card owner-table-card">
      <div className="owner-card-header owner-table-title">
        <div><h2>Employees</h2><p>{connected ? `${employees.length} employee${employees.length === 1 ? '' : 's'} in your company.` : 'Employees will appear when company data is connected.'}</p></div>
        <span className="owner-count">{connected ? `${filtered.length} shown` : 'No data'}</span>
      </div>
      <div className="owner-table-tools emp-tools">
        <label className="owner-table-search"><Search size={17} /><input aria-label="Search employees" placeholder="Search by name, code or department..." value={search} onChange={(event) => setSearch(event.target.value)} disabled={!connected} /></label>
        {directory && directory.locations.length > 1 && <label className="emp-loc-filter">
          <span className="dash-sr-only">Filter by location</span>
          <select value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)} aria-label="Filter by location">
            <option value="all">All locations</option>
            {directory.locations.map((location) => <option key={location.id} value={location.name}>{location.name}</option>)}
          </select>
        </label>}
      </div>

      {!connected || filtered.length === 0
        ? <div className="owner-empty"><span><UsersRound size={22} /></span><h3>{connected ? (query || locationFilter !== 'all' ? 'No employees match your filters' : 'No employees yet') : 'No employees to show'}</h3><p>{connected ? (query || locationFilter !== 'all' ? 'Try a different search or filter.' : 'Add your first employee with the button above.') : 'Employees will appear when company data is connected.'}</p></div>
        : <div className="owner-table-scroll">
            <table className="emp-table">
              <thead><tr><th>Employee</th><th>Employee code</th><th>Department</th><th>Location</th><th>Status</th><th><span className="dash-sr-only">Actions</span></th></tr></thead>
              <tbody>
                {filtered.map((employee) => <tr key={employee.id}>
                  <td><span className="emp-person"><span className="emp-avatar" aria-hidden="true">{initials(employee.name)}</span><span className="emp-person-name"><UserRound size={0} className="dash-sr-only" />{employee.name}</span></span></td>
                  <td><span className="emp-code">{employee.code}</span></td>
                  <td>{employee.department ?? '—'}</td>
                  <td>{employee.location ?? '—'}</td>
                  <td><span className={`dash-status ${employee.active ? 'dash-status-closed' : 'dash-status-open'}`}>{employee.active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <form action={setEmployeeActive}>
                      <input type="hidden" name="id" value={employee.id} />
                      <input type="hidden" name="active" value={String(!employee.active)} />
                      <button type="submit" className="emp-toggle">{employee.active ? 'Deactivate' : 'Activate'}</button>
                    </form>
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>}
    </section>
    {connected && employees.length > 0 && <p className="emp-footnote">Showing employees added since {dateFormat.format(new Date(employees[employees.length - 1].createdAt))}.</p>}

    {showAdd && directory && <AddEmployeeDialog directory={directory} onClose={() => setShowAdd(false)} />}
  </>;
}
