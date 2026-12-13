'use client';
import { useActionState } from 'react';
import { Bell, Building2, ChartNoAxesCombined, ShieldCheck, UserRound } from 'lucide-react';
import type { AdminProfile, AnalyticsData, CompanySettings, NotificationRow, RoleRow } from '@/lib/server/console-data';
import { saveCompanySettings } from '../console-actions';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

function Head({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="owner-page-heading"><div>
    <div className="owner-eyebrow">{eyebrow} <span> / </span> {title.toUpperCase()}</div>
    <h1>{title}</h1>
    <p>{description}</p>
  </div></div>;
}

export function RolesPage({ rows }: { rows: RoleRow[] | null }) {
  const connected = rows !== null;
  return <>
    <Head eyebrow="COMPANY" title="Roles & Permissions" description="Access roles in your company workspace." />
    <section className="owner-card owner-table-card">
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><ShieldCheck size={22} /></span><h3>{connected ? 'No roles defined yet' : 'No roles to show'}</h3><p>{connected ? 'Roles will appear here once they are created.' : 'Roles will appear when company data is connected.'}</p></div>
        : <div className="owner-table-scroll"><table className="emp-table">
            <thead><tr><th>Role</th><th>Description</th><th>Created</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>
              <td><b>{row.name}</b></td>
              <td>{row.description ?? '—'}</td>
              <td className="rpt-date">{dateFormat.format(new Date(row.createdAt))}</td>
            </tr>)}</tbody>
          </table></div>}
    </section>
  </>;
}

export function NotificationsPage({ rows }: { rows: NotificationRow[] | null }) {
  const connected = rows !== null;
  return <>
    <Head eyebrow="MORE" title="Notifications" description="Updates from your company workspace." />
    <section className="owner-card owner-table-card">
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><Bell size={22} /></span><h3>{connected ? 'No notifications' : 'No notifications to show'}</h3><p>{connected ? 'You are all caught up.' : 'Notifications will appear when company data is connected.'}</p></div>
        : <ul className="dash-recent" style={{ padding: '4px 16px 12px' }}>
            {rows.map((row) => <li key={row.id} style={{ gridTemplateColumns: '1fr auto' }}>
              <span className="dash-recent-type" style={{ fontWeight: row.read ? 600 : 800 }}>{row.title}</span>
              <span className="dash-recent-meta">{dateFormat.format(new Date(row.createdAt))}</span>
              {row.body && <span className="dash-recent-desc" style={{ gridColumn: '1 / -1' }}>{row.body}</span>}
            </li>)}
          </ul>}
    </section>
  </>;
}

export function AnalyticsPage({ data }: { data: AnalyticsData | null }) {
  const connected = data !== null;
  const bars = (rows: { label: string; count: number }[]) => {
    const max = Math.max(1, ...rows.map((r) => r.count));
    return <div className="ana-bars">{rows.length === 0 ? <p className="emp-hint">No data yet.</p> : rows.map((row) => <div className="ana-bar" key={row.label}>
      <span className="ana-bar-label">{row.label}</span>
      <span className="ana-bar-track"><i style={{ width: `${(row.count / max) * 100}%` }} /></span>
      <b>{row.count}</b>
    </div>)}</div>;
  };
  return <>
    <Head eyebrow="INSIGHTS" title="Reports & Analytics" description="Activity across your company workspace." />
    <div className="dash-stats">
      {[{ label: 'Total Reports', value: data?.totalReports }, { label: 'Published Trainings', value: data?.publishedTraining }, { label: 'Rewards Given', value: data?.totalRewards }].map((card, i) => <div className="owner-stat dash-stat" key={card.label}>
        <div className="owner-stat-top"><span className={`owner-stat-icon tone-${i % 4}`}><ChartNoAxesCombined size={19} /></span></div>
        <p>{card.label}</p><strong>{connected ? card.value : '—'}</strong>
      </div>)}
    </div>
    <div className="ana-grid">
      <section className="owner-card dash-card"><div className="owner-card-header"><div><h2>Reports by type</h2></div></div>{connected ? bars(data.byType) : <p className="emp-hint" style={{ padding: 16 }}>Not connected.</p>}</section>
      <section className="owner-card dash-card"><div className="owner-card-header"><div><h2>Reports by status</h2></div></div>{connected ? bars(data.byStatus) : <p className="emp-hint" style={{ padding: 16 }}>Not connected.</p>}</section>
      <section className="owner-card dash-card"><div className="owner-card-header"><div><h2>Reports by location</h2></div></div>{connected ? bars(data.byLocation) : <p className="emp-hint" style={{ padding: 16 }}>Not connected.</p>}</section>
    </div>
  </>;
}

export function SettingsPage({ settings }: { settings: CompanySettings | null }) {
  const [state, action, pending] = useActionState(saveCompanySettings, { error: '', success: '' });
  const connected = settings !== null;
  return <>
    <Head eyebrow="SETTINGS" title="Company Settings" description="Your company workspace details." />
    <section className="owner-card owner-form-card" style={{ maxWidth: 640 }}>
      {!connected
        ? <div className="owner-empty"><span><Building2 size={22} /></span><h3>Not connected</h3><p>Settings will appear when company data is connected.</p></div>
        : <form className="emp-form" style={{ padding: '20px' }} action={action}>
            <label>Company name<input name="name" defaultValue={settings.name} required maxLength={120} /></label>
            <label>About us<textarea name="about" rows={3} maxLength={1000} defaultValue={settings.about ?? ''} /></label>
            <label>Services<textarea name="services" rows={2} maxLength={1000} defaultValue={settings.services ?? ''} /></label>
            <label>Address<textarea name="address" rows={2} maxLength={500} defaultValue={settings.address ?? ''} /></label>
            <label>Email address<input name="email" type="email" maxLength={200} defaultValue={settings.email ?? ''} /></label>
            <label>Mobile number<input name="mobile" maxLength={30} defaultValue={settings.mobile ?? ''} /></label>
            {state.error && <div className="emp-form-error" role="alert">{state.error}</div>}
            {state.success && <div className="emp-form-ok" role="status">{state.success}</div>}
            <div className="emp-modal-actions" style={{ justifyContent: 'flex-start' }}>
              <button type="submit" className="owner-button owner-button-primary" disabled={pending}>{pending ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>}
    </section>
  </>;
}

export function CompanyProfilePage({ settings }: { settings: CompanySettings | null }) {
  const rows = settings ? [
    ['Company name', settings.name], ['Company code', settings.code ?? '—'], ['About us', settings.about ?? '—'],
    ['Services', settings.services ?? '—'], ['Address', settings.address ?? '—'], ['Email', settings.email ?? '—'], ['Mobile', settings.mobile ?? '—']
  ] : [];
  return <>
    <Head eyebrow="MORE" title="Company Profile" description="Your company information and contact details." />
    <section className="owner-card owner-form-card" style={{ maxWidth: 640 }}>
      {!settings
        ? <div className="owner-empty"><span><Building2 size={22} /></span><h3>Not connected</h3><p>Company information will appear when data is connected.</p></div>
        : <div className="emp-form" style={{ padding: '20px' }}>
            {rows.map(([label, value]) => <div className="emp-passport-row" key={label}><span>{label}</span><b>{value}</b></div>)}
          </div>}
    </section>
  </>;
}

export function MyProfilePage({ profile }: { profile: AdminProfile | null }) {
  return <>
    <Head eyebrow="SETTINGS" title="My Profile" description="Your company administrator profile." />
    <section className="owner-card owner-form-card" style={{ maxWidth: 640 }}>
      {!profile
        ? <div className="owner-empty"><span><UserRound size={22} /></span><h3>Not connected</h3><p>Profile details will appear when data is connected.</p></div>
        : <div className="emp-form" style={{ padding: '20px' }}>
            <div className="emp-passport-head"><span className="emp-avatar emp-avatar-lg" aria-hidden="true">{profile.name.slice(0, 2).toUpperCase()}</span><div><h3>{profile.name}</h3><p>{profile.username ? `@${profile.username}` : 'Company admin'}</p></div></div>
            <div className="emp-passport-row"><span>Username</span><b>{profile.username ?? '—'}</b></div>
            <div className="emp-passport-row"><span>Location</span><b>{profile.locationName ?? '—'}</b></div>
            <div className="emp-passport-row"><span>Admin since</span><b>{dateFormat.format(new Date(profile.joinedAt))}</b></div>
          </div>}
    </section>
  </>;
}
