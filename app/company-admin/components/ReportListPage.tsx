'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardList, Search, X } from 'lucide-react';
import type { ReportRow } from '@/lib/server/console-data';
import { setReportStatus } from '../console-actions';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const STATUS_LABEL: Record<string, string> = { open: 'Open', in_progress: 'In progress', closed: 'Closed' };
const NEXT_STATUS: Record<string, { to: string; label: string }> = {
  open: { to: 'in_progress', label: 'Start progress' },
  in_progress: { to: 'closed', label: 'Mark closed' }
};

export function ReportListPage({ title, eyebrow, description, reports }: { title: string; eyebrow: string; description: string; reports: ReportRow[] | null }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detail, setDetail] = useState<ReportRow | null>(null);
  const connected = reports !== null;
  const rows = reports ?? [];

  const query = search.trim().toLowerCase();
  const filtered = rows.filter((row) => {
    if (statusFilter !== 'all' && row.status !== statusFilter) return false;
    if (!query) return true;
    return row.description.toLowerCase().includes(query) || row.type.toLowerCase().includes(query)
      || row.locationName.toLowerCase().includes(query) || row.reference.toLowerCase().includes(query)
      || (row.title ?? '').toLowerCase().includes(query);
  });

  return <>
    <div className="owner-page-heading">
      <div>
        <div className="owner-eyebrow">{eyebrow} <span> / </span> {title.toUpperCase()}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>

    <section className="owner-card owner-table-card">
      <div className="owner-table-tools emp-tools">
        <label className="owner-table-search"><Search size={17} /><input aria-label={`Search ${title.toLowerCase()}`} placeholder="Search by text, location or reference..." value={search} onChange={(event) => setSearch(event.target.value)} disabled={!connected} /></label>
        <label className="emp-loc-filter">
          <span className="dash-sr-only">Filter by status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="closed">Closed</option>
          </select>
        </label>
        <span className="owner-count">{connected ? `${filtered.length} shown` : 'No data'}</span>
      </div>

      {!connected || filtered.length === 0
        ? <div className="owner-empty"><span><ClipboardList size={22} /></span><h3>{connected ? (query || statusFilter !== 'all' ? 'Nothing matches your filters' : `No ${title.toLowerCase()} yet`) : `No ${title.toLowerCase()} to show`}</h3><p>{connected ? 'Reports submitted by workers will appear here.' : 'Reports will appear when company data is connected.'}</p></div>
        : <div className="owner-table-scroll">
            <table className="emp-table">
              <thead><tr><th>Reference</th><th>Type</th><th>Description</th><th>Location</th><th>Date</th><th>Status</th><th><span className="dash-sr-only">Actions</span></th></tr></thead>
              <tbody>
                {filtered.map((row) => <tr key={row.id}>
                  <td><span className="emp-code">{row.reference}</span></td>
                  <td><b>{row.type}</b>{row.category ? <small className="rpt-sub">{row.category}</small> : null}</td>
                  <td><span className="rpt-desc">{row.title || row.description || '—'}</span></td>
                  <td>{row.locationName}</td>
                  <td className="rpt-date">{dateFormat.format(new Date(row.createdAt))}</td>
                  <td><span className={`dash-status dash-status-${row.status}`}>{STATUS_LABEL[row.status] ?? row.status}</span></td>
                  <td>
                    <div className="emp-row-actions">
                      <button type="button" className="emp-toggle" onClick={() => setDetail(row)}>View</button>
                      {NEXT_STATUS[row.status] && <form action={async (form) => { await setReportStatus(form); router.refresh(); }}>
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="status" value={NEXT_STATUS[row.status].to} />
                        <button type="submit" className="emp-toggle">{NEXT_STATUS[row.status].label}</button>
                      </form>}
                    </div>
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>}
    </section>

    {detail && <div className="emp-modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setDetail(null); }}>
      <div className="emp-modal" role="dialog" aria-modal="true" aria-label="Report detail">
        <div className="emp-modal-head">
          <h2>{detail.type} <span className="emp-code">{detail.reference}</span></h2>
          <button type="button" className="emp-modal-close" onClick={() => setDetail(null)} aria-label="Close"><X size={19} /></button>
        </div>
        <div className="emp-form">
          <div className="emp-passport-row"><span>Status</span><span className={`dash-status dash-status-${detail.status}`}>{STATUS_LABEL[detail.status] ?? detail.status}</span></div>
          <div className="emp-passport-row"><span>Location</span><b>{detail.locationName}</b></div>
          <div className="emp-passport-row"><span>Reported on</span><b>{dateFormat.format(new Date(detail.createdAt))}</b></div>
          {detail.category && <div className="emp-passport-row"><span>Category</span><b>{detail.category}</b></div>}
          {detail.severity && <div className="emp-passport-row"><span>Severity</span><b>{detail.severity}</b></div>}
          <div className="emp-passport-row"><span>Reporter</span><b>{detail.anonymous ? 'Anonymous' : detail.reporter ?? '—'}</b></div>
          <div className="rpt-full-desc"><span>Description</span><p>{detail.description || '—'}</p></div>
        </div>
      </div>
    </div>}
  </>;
}
