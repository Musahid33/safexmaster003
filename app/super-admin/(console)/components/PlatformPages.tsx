import { LifeBuoy, ScrollText, Settings, Users } from 'lucide-react';
import { loadCompanies, loadCompanyAdmins } from '@/lib/server/super-admin-data';

export const dynamic = 'force-dynamic';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

function Head({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="owner-page-heading"><div>
    <div className="owner-eyebrow">{eyebrow} <span> / </span> {title.toUpperCase()}</div>
    <h1>{title}</h1>
    <p>{description}</p>
  </div></div>;
}

export async function CompanyAdminsPage() {
  const rows = await loadCompanyAdmins();
  const connected = rows !== null;
  return <>
    <Head eyebrow="PLATFORM" title="Company Admins" description="Every company administrator account on the platform." />
    <section className="owner-card owner-table-card">
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><Users size={22} /></span><h3>{connected ? 'No admins yet' : 'Not connected'}</h3><p>{connected ? 'Company admins appear here once companies are onboarded.' : 'Admin accounts will appear when the database is connected.'}</p></div>
        : <div className="owner-table-scroll"><table className="emp-table">
            <thead><tr><th>Username</th><th>Company</th><th>Created</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>
              <td><b>{row.username}</b></td>
              <td>{row.companyName ?? '—'}</td>
              <td className="rpt-date">{dateFormat.format(new Date(row.createdAt))}</td>
            </tr>)}</tbody>
          </table></div>}
    </section>
  </>;
}

export async function AnalyticsPage() {
  const rows = await loadCompanies();
  const connected = rows !== null;
  const max = Math.max(1, ...(rows ?? []).map((r) => r.reports));
  return <>
    <Head eyebrow="OVERVIEW" title="Analytics" description="Platform-wide usage across companies." />
    <section className="owner-card dash-card">
      <div className="owner-card-header"><div><h2>Reports by company</h2><p>Total safety reports filed per company.</p></div></div>
      {!connected || rows.length === 0
        ? <div className="owner-empty"><span><ScrollText size={22} /></span><h3>{connected ? 'No data yet' : 'Not connected'}</h3><p>{connected ? 'Analytics appear once companies start reporting.' : 'Analytics will appear when the database is connected.'}</p></div>
        : <div className="ana-bars">{rows.map((row) => <div className="ana-bar" key={row.id}>
            <span className="ana-bar-label">{row.name}</span>
            <span className="ana-bar-track"><i style={{ width: `${(row.reports / max) * 100}%` }} /></span>
            <b>{row.reports}</b>
          </div>)}</div>}
    </section>
  </>;
}

export async function ActivityPage() {
  return <>
    <Head eyebrow="PLATFORM" title="Activity Log" description="Audit trail of platform-level actions." />
    <section className="owner-card owner-table-card">
      <div className="owner-empty"><span><ScrollText size={22} /></span><h3>Activity log coming soon</h3><p>Platform audit events will be recorded here in a future update.</p></div>
    </section>
  </>;
}

export async function SupportPage() {
  return <>
    <Head eyebrow="PLATFORM" title="Support" description="Help requests from companies." />
    <section className="owner-card owner-table-card">
      <div className="owner-empty"><span><LifeBuoy size={22} /></span><h3>No support tickets</h3><p>Support requests from companies will appear here.</p></div>
    </section>
  </>;
}

export async function SettingsPage() {
  return <>
    <Head eyebrow="PLATFORM" title="Settings" description="Platform-level configuration." />
    <section className="owner-card owner-table-card">
      <div className="owner-empty"><span><Settings size={22} /></span><h3>Platform settings</h3><p>Branding, domains and global configuration will be managed here.</p></div>
    </section>
  </>;
}
