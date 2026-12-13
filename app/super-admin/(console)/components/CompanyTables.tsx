'use client';
import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, PlusCircle, X } from 'lucide-react';
import type { CompanyRow } from '@/lib/server/super-admin-data';
import { setCompanyActive, setCompanyPlan } from '../../super-admin-actions';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export function CompaniesTable({ rows }: { rows: CompanyRow[] | null }) {
  const router = useRouter();
  const connected = rows !== null;
  return <>
    <div className="owner-page-heading"><div>
      <div className="owner-eyebrow">COMPANIES <span> / </span> ALL COMPANIES</div>
      <h1>All Companies</h1>
      <p>Every company on the platform — activate, suspend and manage.</p>
    </div></div>
    <section className="owner-card owner-table-card">
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><Building2 size={22} /></span><h3>{connected ? 'No companies yet' : 'Not connected'}</h3><p>{connected ? 'Onboard your first company from the Onboard Company page.' : 'Companies will appear when the database is connected.'}</p></div>
        : <div className="owner-table-scroll"><table className="emp-table">
            <thead><tr><th>Company</th><th>Portal slug</th><th>Plan</th><th>Employees</th><th>Locations</th><th>Reports</th><th>Admins</th><th>Status</th><th><span className="dash-sr-only">Actions</span></th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>
              <td><b>{row.name}</b>{row.code && <span className="rpt-sub">Code: {row.code}</span>}</td>
              <td><span className="emp-code">{row.slug}</span></td>
              <td><span className="dash-status dash-status-progress">{row.plan}</span></td>
              <td>{row.employees}</td><td>{row.locations}</td><td>{row.reports}</td><td>{row.admins}</td>
              <td><span className={`dash-status ${row.active ? 'dash-status-closed' : 'dash-status-open'}`}>{row.active ? 'Active' : 'Suspended'}</span></td>
              <td><form action={async (form) => { await setCompanyActive({ error: '', success: '' }, form); router.refresh(); }}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="active" value={String(!row.active)} />
                <button type="submit" className="emp-toggle">{row.active ? 'Suspend' : 'Activate'}</button>
              </form></td>
            </tr>)}</tbody>
          </table></div>}
    </section>
  </>;
}

export function SubscriptionsTable({ rows }: { rows: CompanyRow[] | null }) {
  const [editing, setEditing] = useState<CompanyRow | null>(null);
  const router = useRouter();
  const connected = rows !== null;
  return <>
    <div className="owner-page-heading"><div>
      <div className="owner-eyebrow">COMPANIES <span> / </span> SUBSCRIPTIONS</div>
      <h1>Subscriptions</h1>
      <p>Plans and billing status for every company.</p>
    </div></div>
    <section className="owner-card owner-table-card">
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><Building2 size={22} /></span><h3>{connected ? 'No companies yet' : 'Not connected'}</h3><p>{connected ? 'Subscriptions will appear once companies are onboarded.' : 'Subscriptions will appear when the database is connected.'}</p></div>
        : <div className="owner-table-scroll"><table className="emp-table">
            <thead><tr><th>Company</th><th>Plan</th><th>Trial ends</th><th>Status</th><th><span className="dash-sr-only">Actions</span></th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>
              <td><b>{row.name}</b></td>
              <td><span className="dash-status dash-status-progress">{row.plan}</span></td>
              <td className="rpt-date">{row.trialEndsAt ? dateFormat.format(new Date(row.trialEndsAt)) : '—'}</td>
              <td><span className={`dash-status ${row.active ? 'dash-status-closed' : 'dash-status-open'}`}>{row.active ? 'Active' : 'Suspended'}</span></td>
              <td><button type="button" className="emp-toggle" onClick={() => setEditing(row)}>Edit plan</button></td>
            </tr>)}</tbody>
          </table></div>}
    </section>
    {editing && <PlanModal company={editing} onClose={() => { setEditing(null); router.refresh(); }} />}
  </>;
}

function PlanModal({ company, onClose }: { company: CompanyRow; onClose: () => void }) {
  const [state, action, pending] = useActionState(setCompanyPlan, { error: '', success: '' });
  return <div className="emp-modal-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="emp-modal" role="dialog" aria-modal="true" aria-label={`Edit plan for ${company.name}`}>
      <div className="emp-modal-head"><h2>Edit plan — {company.name}</h2><button type="button" className="emp-modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
      <form action={async (form) => { await action(form); }} className="emp-form">
        <input type="hidden" name="id" value={company.id} />
        <label>Plan
          <select name="plan" defaultValue={company.plan}>
            <option value="trial">Trial</option><option value="starter">Starter</option><option value="pro">Pro</option><option value="enterprise">Enterprise</option>
          </select>
        </label>
        <label>Extend trial (days)<input name="extend_days" type="number" min="0" max="3650" defaultValue={0} /></label>
        {state.error && <div className="emp-form-error" role="alert">{state.error}</div>}
        {state.success && <div className="emp-form-ok" role="status">{state.success}</div>}
        <div className="emp-modal-actions">
          <button type="button" className="owner-button owner-button-secondary" onClick={onClose}>Close</button>
          <button type="submit" className="owner-button owner-button-primary" disabled={pending}>{pending ? 'Saving…' : 'Save plan'}</button>
        </div>
      </form>
    </div>
  </div>;
}

export function OnboardPlaceholder() {
  return <div className="owner-empty"><span><PlusCircle size={22} /></span><h3>Onboarding form below</h3></div>;
}
