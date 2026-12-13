'use client';
import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onboardCompany } from '../../super-admin-actions';

export function OnboardingForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState(onboardCompany, { error: '', success: '' });
  useEffect(() => { if (state.success) router.refresh(); }, [state.success, router]);
  return <form action={action} className="emp-form" style={{ padding: 20 }}>
    <label>Company name<input name="name" placeholder="e.g. Acme Industries" required maxLength={120} autoFocus /></label>
    <label>Portal slug (subdomain)<input name="slug" placeholder="e.g. acme → acme.yourapp.com" required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" style={{ textTransform: 'lowercase' }} /></label>
    <label>Company code (optional)<input name="code" placeholder="e.g. A100" maxLength={20} style={{ textTransform: 'uppercase' }} /></label>
    <label>First location name (optional)<input name="location_name" placeholder="e.g. Head Office" maxLength={120} /></label>
    <label>Admin username<input name="admin_username" placeholder="e.g. acmeadmin" required minLength={3} maxLength={64} /></label>
    <label>Admin password<input name="admin_password" type="password" placeholder="Minimum 8 characters" required minLength={8} maxLength={1024} /></label>
    {state.error && <div className="emp-form-error" role="alert">{state.error}</div>}
    {state.success && <div className="emp-form-ok" role="status">{state.success}</div>}
    <div className="emp-modal-actions" style={{ justifyContent: 'flex-start' }}>
      <button type="submit" className="owner-button owner-button-primary" disabled={pending}>{pending ? 'Onboarding…' : 'Onboard Company'}</button>
    </div>
  </form>;
}
