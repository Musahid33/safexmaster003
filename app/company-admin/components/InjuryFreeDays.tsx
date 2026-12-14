'use client';
import { useActionState } from 'react';
import type { InjuryFreeSite } from '@/lib/server/console-data';
import { saveInjuryFreeStart } from '../console-actions';

function SiteForm({ site }: { site: InjuryFreeSite }) {
  const [state, action, pending] = useActionState(saveInjuryFreeStart, { error: '', success: '' });
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return <form action={action} className="emp-form" style={{ padding: '20px' }}>
    <h3>{site.name}</h3>
    <input type="hidden" name="location_id" value={site.id} />
    <label>Injury-free start date<input type="date" name="start_date" defaultValue={site.startDate ?? ''} max={today} required /></label>
    <small>{site.startDate ? 'The counter uses the selected date.' : 'No date set. The existing site counter uses the last injury date or site creation date.'}</small>
    {state.error && <div className="emp-form-error" role="alert">{state.error}</div>}
    {state.success && <div className="emp-form-ok" role="status">{state.success}</div>}
    <div><button className="owner-button owner-button-primary" disabled={pending}>{pending ? 'Saving…' : 'Save date'}</button></div>
  </form>;
}

export function InjuryFreeDays({ sites }: { sites: InjuryFreeSite[] | null }) {
  return <>
    <div className="owner-page-heading"><div><div className="owner-eyebrow">MORE</div><h1>Injury Free Days</h1><p>Choose the start date for each site's home page counter. Days are calculated in India time.</p></div></div>
    <section className="owner-card owner-form-card">
      {sites === null ? <div className="owner-empty"><h3>Not connected</h3><p>Site settings are unavailable, including in preview mode.</p></div> : sites.length === 0 ? <div className="owner-empty"><h3>No active sites</h3><p>Add an active site first.</p></div> : sites.map(site => <SiteForm key={site.id} site={site} />)}
    </section>
  </>;
}
