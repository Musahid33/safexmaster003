import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Building2, CreditCard, Gauge, ShieldCheck, Users } from 'lucide-react';
import { getSuperAdminAccess } from '@/lib/server/super-admin-guard';
import { SuperAdminLoginForm } from './SuperAdminLoginForm';
import '@/app/company-admin/login/admin-login.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Super Admin Sign In | SafetyOS' };

export default async function SuperAdminLoginPage() {
  if (await getSuperAdminAccess()) redirect('/super-admin/dashboard');
  return <main className="admin-login">
    <div className="login-page-shell">
      <div className="login-layout">
        <div className="login-visual">
          <div className="login-visual-content">
            <h1>One Platform,<br />Every Company.</h1>
            <span className="login-accent-line" aria-hidden="true" />
            <ul className="login-feature-list">
              <li><Building2 size={23} aria-hidden="true" />Onboard New Companies</li>
              <li><CreditCard size={23} aria-hidden="true" />Manage Subscriptions</li>
              <li><Users size={23} aria-hidden="true" />Oversee Company Admins</li>
              <li><Gauge size={23} aria-hidden="true" />Monitor Platform Health</li>
            </ul>
          </div>
        </div>
        <div className="login-form-area">
          <div className="account-form-card">
            <div className="account-card-body">
              <div className="login-form-head">
                <span className="login-owner-badge"><ShieldCheck size={15} aria-hidden="true" /> Platform Owner</span>
                <h2>Super Admin Sign In</h2>
                <p>Restricted access — platform management console.</p>
              </div>
              <SuperAdminLoginForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>;
}
