'use client';
import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, MapPin, Plus, X } from 'lucide-react';
import type { DepartmentRow, LocationRow, Named } from '@/lib/server/console-data';
import { addDepartment, addLocation, setLocationActive } from '../console-actions';

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return <div className="emp-modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="emp-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="emp-modal-head"><h2>{title}</h2><button type="button" className="emp-modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
      {children}
    </div>
  </div>;
}

export function LocationsPage({ rows }: { rows: LocationRow[] | null }) {
  const [adding, setAdding] = useState(false);
  const router = useRouter();
  const connected = rows !== null;
  return <>
    <div className="owner-page-heading">
      <div>
        <div className="owner-eyebrow">COMPANY <span> / </span> LOCATIONS</div>
        <h1>Locations</h1>
        <p>Sites and plants in your company workspace.</p>
      </div>
      <button className="owner-button owner-button-primary" type="button" onClick={() => setAdding(true)} disabled={!connected}><Plus size={17} /> Add Location</button>
    </div>
    <section className="owner-card owner-table-card">
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><MapPin size={22} /></span><h3>{connected ? 'No locations yet' : 'No locations to show'}</h3><p>{connected ? 'Add your first site with the button above.' : 'Locations will appear when company data is connected.'}</p></div>
        : <div className="owner-table-scroll"><table className="emp-table">
            <thead><tr><th>Location</th><th>Code</th><th>Region</th><th>Emergency contact</th><th>Status</th><th><span className="dash-sr-only">Actions</span></th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>
              <td><b>{row.name}</b></td>
              <td>{row.code ? <span className="emp-code">{row.code}</span> : '—'}</td>
              <td>{row.region ?? '—'}</td>
              <td>{row.emergencyNumber ?? '—'}</td>
              <td><span className={`dash-status ${row.active ? 'dash-status-closed' : 'dash-status-open'}`}>{row.active ? 'Active' : 'Inactive'}</span></td>
              <td><form action={async (form) => { await setLocationActive(form); router.refresh(); }}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="active" value={String(!row.active)} />
                <button type="submit" className="emp-toggle">{row.active ? 'Deactivate' : 'Activate'}</button>
              </form></td>
            </tr>)}</tbody>
          </table></div>}
    </section>
    {adding && <LocationModal onClose={() => setAdding(false)} />}
  </>;
}

function LocationModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(addLocation, { error: '', success: '' });
  useEffect(() => { if (state.success) { router.refresh(); onClose(); } }, [state.success, router, onClose]);
  return <Modal title="Add Location" onClose={onClose}>
    <form action={action} className="emp-form">
      <label>Location name<input name="name" placeholder="e.g. West Bokaro (WB)" required maxLength={120} autoFocus /></label>
      <label>Location code<input name="code" placeholder="e.g. WB" maxLength={20} style={{ textTransform: 'uppercase' }} /></label>
      <label>Region<input name="region" placeholder="e.g. Jharkhand" maxLength={120} /></label>
      <label>Emergency number<input name="emergency_number" placeholder="e.g. 108" maxLength={30} /></label>
      {state.error && <div className="emp-form-error" role="alert">{state.error}</div>}
      <div className="emp-modal-actions">
        <button type="button" className="owner-button owner-button-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="owner-button owner-button-primary" disabled={pending}>{pending ? 'Adding…' : 'Add Location'}</button>
      </div>
    </form>
  </Modal>;
}

export function DepartmentsPage({ rows, locations }: { rows: DepartmentRow[] | null; locations: Named[] }) {
  const [adding, setAdding] = useState(false);
  const connected = rows !== null;
  return <>
    <div className="owner-page-heading">
      <div>
        <div className="owner-eyebrow">COMPANY <span> / </span> DEPARTMENTS</div>
        <h1>Departments</h1>
        <p>Departments and their locations.</p>
      </div>
      <button className="owner-button owner-button-primary" type="button" onClick={() => setAdding(true)} disabled={!connected}><Plus size={17} /> Add Department</button>
    </div>
    <section className="owner-card owner-table-card">
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><Building2 size={22} /></span><h3>{connected ? 'No departments yet' : 'No departments to show'}</h3><p>{connected ? 'Add your first department with the button above.' : 'Departments will appear when company data is connected.'}</p></div>
        : <div className="owner-table-scroll"><table className="emp-table">
            <thead><tr><th>Department</th><th>Location</th><th>Employees</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>
              <td><b>{row.name}</b></td>
              <td>{row.locationName ?? '—'}</td>
              <td>{row.employees}</td>
            </tr>)}</tbody>
          </table></div>}
    </section>
    {adding && <DepartmentModal locations={locations} onClose={() => setAdding(false)} />}
  </>;
}

function DepartmentModal({ locations, onClose }: { locations: Named[]; onClose: () => void }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(addDepartment, { error: '', success: '' });
  useEffect(() => { if (state.success) { router.refresh(); onClose(); } }, [state.success, router, onClose]);
  return <Modal title="Add Department" onClose={onClose}>
    <form action={action} className="emp-form">
      <label>Department name<input name="name" placeholder="e.g. Production" required maxLength={120} autoFocus /></label>
      <label>Location
        <select name="location_id" defaultValue="">
          <option value="">— Not assigned —</option>
          {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
        </select>
      </label>
      {state.error && <div className="emp-form-error" role="alert">{state.error}</div>}
      <div className="emp-modal-actions">
        <button type="button" className="owner-button owner-button-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="owner-button owner-button-primary" disabled={pending}>{pending ? 'Adding…' : 'Add Department'}</button>
      </div>
    </form>
  </Modal>;
}
