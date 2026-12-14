import { ArrowRight, LockKeyhole, Plus, Search, ShieldCheck, SlidersHorizontal, ClipboardList } from 'lucide-react';
import type { CompanyAdminPage } from '../config';

function Empty({ title, description }: { title: string; description: string }) {
  return <div className="owner-empty"><span><ClipboardList size={22} /></span><h3>{title}</h3><p>{description}</p></div>;
}

export function CompanyPage({ page }: { page: CompanyAdminPage }) {
  return <>
    <div className="owner-page-heading">
      <div>
        <div className="owner-eyebrow">{page.group} <span> / </span> {page.title.toUpperCase()}</div>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
      </div>
      {page.action && <button className="owner-button owner-button-primary" type="button" disabled title="Not connected in preview"><Plus size={17} />{page.action}</button>}
    </div>
    {page.kind === 'list'
      ? <section className="owner-card owner-table-card">
          <div className="owner-card-header owner-table-title">
            <div><h2>{page.title}</h2><p>View {page.title.toLowerCase()} in your company workspace.</p></div>
            <span className="owner-count">No data</span>
          </div>
          <div className="owner-table-tools">
            <label className="owner-table-search"><Search size={17} /><input aria-label={`Search ${page.title.toLowerCase()}`} placeholder={`Search ${page.title.toLowerCase()}...`} disabled /></label>
            <button className="owner-button owner-button-secondary" disabled><SlidersHorizontal size={15} /> Filters</button>
          </div>
          <div className="owner-table-scroll">
            <table>
              <thead><tr>{page.columns?.map((column) => <th key={column}>{column}</th>)}<th><span className="owner-sr-only">Actions</span></th></tr></thead>
              <tbody><tr><td colSpan={(page.columns?.length || 0) + 1}><Empty title={`No ${page.title.toLowerCase()} to show`} description="Information will appear when company data is connected." /></td></tr></tbody>
            </table>
          </div>
        </section>
      : <div className="owner-form-grid">
          <section className="owner-card owner-form-card">
            <div className="owner-card-header"><div><h2>General information</h2><p>Company information will be available when connected.</p></div><span className="owner-mini-icon"><page.icon size={18} /></span></div>
            <div className="owner-form-fields">{page.fields?.map((field) => <label key={field}>{field}<input placeholder={`Enter ${field.toLowerCase()}`} disabled /></label>)}</div>
            <div className="owner-form-footer"><span><LockKeyhole size={15} /> Settings are not connected in preview mode.</span><button className="owner-button owner-button-primary" disabled>Save changes <ArrowRight size={16} /></button></div>
          </section>
          <aside className="owner-card owner-info-card">
            <span className="owner-info-icon"><ShieldCheck size={20} /></span>
            <h3>Company workspace</h3>
            <p>This is a UI-only preview. Company information, authentication, and settings are not connected.</p>
          </aside>
        </div>}
  </>;
}

export function SectionComingSoon({ page }: { page: CompanyAdminPage }) {
  return <>
    <div className="owner-page-heading"><div><div className="owner-eyebrow">{page.group}</div><h1>{page.title}</h1><p>{page.description}</p></div></div>
    <section className="owner-card"><div className="owner-empty"><span><ClipboardList size={22} /></span><h3>Coming soon</h3><p>This section is not available yet. Data is not connected here.</p></div></section>
  </>;
}
