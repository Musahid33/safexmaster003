import { Building2, FileWarning, Gauge, Users } from 'lucide-react';
import { loadCompanies, loadPlatformStats } from '@/lib/server/super-admin-data';

export const dynamic = 'force-dynamic';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export default async function SuperAdminDashboard() {
  const [stats, companies] = await Promise.all([loadPlatformStats(), loadCompanies()]);
  const cards = [
    { label: 'Companies', value: stats?.companies, sub: `${stats?.activeCompanies ?? '—'} active`, icon: Building2 },
    { label: 'Total Employees', value: stats?.totalEmployees, sub: 'across all companies', icon: Users },
    { label: 'Safety Reports', value: stats?.totalReports, sub: 'platform-wide', icon: FileWarning },
    { label: 'Company Admins', value: stats?.totalAdmins, sub: 'admin accounts', icon: Gauge }
  ];
  return <>
    <div className="owner-page-heading"><div>
      <div className="owner-eyebrow">PLATFORM <span> / </span> DASHBOARD</div>
      <h1>Super Admin Dashboard</h1>
      <p>Every company on the platform at a glance.</p>
    </div></div>
    <div className="dash-stats">
      {cards.map((card, i) => { const Icon = card.icon; return <div className="owner-stat dash-stat" key={card.label}>
        <div className="owner-stat-top"><span className={`owner-stat-icon tone-${i % 4}`}><Icon size={19} /></span></div>
        <p>{card.label}</p><strong>{stats ? card.value : '—'}</strong><span className="dash-stat-sub">{card.sub}</span>
      </div>; })}
    </div>
    <section className="owner-card owner-table-card">
      <div className="owner-card-header"><div><h2>Recent companies</h2><p>Latest companies onboarded to the platform.</p></div></div>
      {!companies || companies.length === 0
        ? <div className="owner-empty"><span><Building2 size={22} /></span><h3>{companies ? 'No companies yet' : 'Not connected'}</h3><p>{companies ? 'Onboard your first company to get started.' : 'Company data will appear when the database is connected.'}</p></div>
        : <div className="owner-table-scroll"><table className="emp-table">
            <thead><tr><th>Company</th><th>Portal</th><th>Plan</th><th>Employees</th><th>Reports</th><th>Status</th><th>Joined</th></tr></thead>
            <tbody>{companies.slice(0, 8).map((row) => <tr key={row.id}>
              <td><b>{row.name}</b>{row.code && <span className="rpt-sub">Code: {row.code}</span>}</td>
              <td><span className="emp-code">{row.slug}</span></td>
              <td><span className="dash-status dash-status-progress">{row.plan}</span></td>
              <td>{row.employees}</td><td>{row.reports}</td>
              <td><span className={`dash-status ${row.active ? 'dash-status-closed' : 'dash-status-open'}`}>{row.active ? 'Active' : 'Suspended'}</span></td>
              <td className="rpt-date">{dateFormat.format(new Date(row.createdAt))}</td>
            </tr>)}</tbody>
          </table></div>}
    </section>
  </>;
}
