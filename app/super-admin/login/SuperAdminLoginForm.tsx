'use client';
import { useActionState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { superAdminLogin } from '../login-actions';

export function SuperAdminLoginForm() {
  const [state, action, pending] = useActionState(superAdminLogin, { error: '' });
  const [show, setShow] = useState(false);
  return <form action={action} className="account-form" noValidate>
    <label className="account-field">
      <span>Email address</span>
      <span className="account-input-wrap">
        <Mail size={17} aria-hidden="true" />
        <input name="email" type="email" autoComplete="username" placeholder="owner@yourapp.com" required maxLength={254} />
      </span>
    </label>
    <label className="account-field">
      <span>Password</span>
      <span className="account-input-wrap">
        <Lock size={17} aria-hidden="true" />
        <input name="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" required maxLength={1024} />
        <button type="button" className="account-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
    {state.error && <div className="account-form-error" role="alert">{state.error}</div>}
    <button type="submit" className="account-submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in to Super Admin'}</button>
    <p className="account-foot-note">Authorized platform owners only. All activity is logged.</p>
  </form>;
}
