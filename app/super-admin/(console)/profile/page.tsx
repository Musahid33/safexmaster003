import { CheckCircle2, CircleUserRound, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { requireSuperAdminAccess } from '@/lib/server/super-admin-guard';
import { sessionClient } from '@/lib/server/supabase-auth';

export const dynamic = 'force-dynamic';

function formatDate(date?: string | null) {
  if (!date || Number.isNaN(Date.parse(date))) return 'Not available';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(date)) + ' IST';
}

export default async function ProfilePage() {
  const admin = await requireSuperAdminAccess();
  const client = await sessionClient();
  const [{ data: identity }, factors] = await Promise.all([client.auth.getUser(), client.auth.mfa.listFactors()]);
  const mfa = factors.error ? 'Unavailable' : factors.data.all.some(f => f.status === 'verified') ? 'MFA enrolled' : 'MFA not enrolled';
  const initials = admin.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return <div className="sa-profile">
    <div className="sa-breadcrumb">PLATFORM <span>/</span> MY PROFILE</div>
    <section className="sa-profile-hero">
      <div className="sa-profile-avatar">{initials || 'SA'}</div>
      <div className="sa-profile-identity">
        <div className="sa-profile-name"><h1>{admin.name}</h1><span className="sa-badge"><ShieldCheck size={14} /> Super Admin</span></div>
        <p>SAFEX platform administration · {admin.email || 'Email unavailable'}</p>
        <p className="sa-muted">Last sign-in {formatDate(identity.user?.last_sign_in_at)} · Member since {formatDate(identity.user?.created_at)}</p>
      </div>
    </section>
    <div className="sa-profile-tabs" aria-label="Profile section"><span aria-current="page"><CircleUserRound size={16} /> Profile</span></div>
    <div className="sa-profile-grid">
      <div className="sa-profile-stack">
        <section className="sa-profile-card"><div className="sa-card-heading"><div><h2>Personal information</h2><p>Your platform administrator account details.</p></div><CircleUserRound size={19} /></div>
          <div className="sa-fields"><div><span>Full name</span><strong>{admin.name}</strong></div><div><span>Email address</span><strong>{admin.email || 'Not available'}</strong></div><div><span>Account type</span><strong>Platform administrator</strong></div><div><span>Member since</span><strong>{formatDate(identity.user?.created_at)}</strong></div></div>
          <p className="sa-note">Account details are managed by the platform administrator.</p>
        </section>
        <section className="sa-profile-card"><div className="sa-card-heading"><div><h2>Security</h2><p>Your account's current security information.</p></div><LockKeyhole size={19} /></div>
          <div className="sa-security-row"><div><strong>Multi-factor authentication</strong><p>Verified authentication factors on your account.</p></div><span className="sa-security-status">{mfa}</span></div>
          <p className="sa-note">MFA setup, password management and login history are not yet available in this console.</p>
        </section>
      </div>
      <div className="sa-profile-stack">
        <section className="sa-profile-card"><div className="sa-card-heading"><div><h2>Access & permissions</h2><p>Platform access</p></div><ShieldCheck size={19} /></div>
          <ul className="sa-permissions"><li><CheckCircle2 size={16} /> View platform-wide company data</li><li><CheckCircle2 size={16} /> Onboard companies</li><li><CheckCircle2 size={16} /> Manage company plans</li></ul>
          <div className="sa-role"><span>Role</span><strong>Super Admin</strong><p>Access is restricted to verified platform administrators.</p></div>
        </section>
        <section className="sa-profile-card"><div className="sa-card-heading"><div><h2>Contact & workspace</h2><p>Account information</p></div><Mail size={19} /></div><div className="sa-contact"><Mail size={16} /><span>{admin.email || 'Email unavailable'}</span></div><div className="sa-role"><span>Workspace</span><strong>SAFEX Platform</strong></div></section>
      </div>
    </div>
  </div>;
}
