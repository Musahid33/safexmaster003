'use client';
import { useActionState } from 'react';
import { UserRound } from 'lucide-react';
import type { AdminProfile } from '@/lib/server/console-data';
import { safeResourceUrl } from '@/lib/safe-url';
import { changeMyPassword, updateMyProfile } from '../profile-actions';

const initial = { error: '', success: '' };
export function MyProfile({ profile }: { profile: AdminProfile | null }) {
  const [profileState, profileAction, saving] = useActionState(updateMyProfile, initial);
  const [passwordState, passwordAction, changing] = useActionState(changeMyPassword, initial);
  const safePhoto = safeResourceUrl(profile?.photoUrl);
  const photo = safePhoto?.startsWith('https://') ? safePhoto : null;
  return <>
    <div className="owner-page-heading"><div><div className="owner-eyebrow">SETTINGS <span> / </span> MY PROFILE</div><h1>My Profile</h1><p>Manage your administrator details and password.</p></div></div>
    {!profile ? <section className="owner-card"><div className="owner-empty"><span><UserRound size={22}/></span><h3>Profile unavailable</h3><p>Profile details will appear when the database is connected and up to date.</p></div></section> : <div style={{ display: 'grid', gap: 18, maxWidth: 640 }}>
      <section className="owner-card owner-form-card"><div className="owner-card-header"><div><h2>Personal details</h2><p>Information for your own account.</p></div></div>
        <form action={profileAction} className="emp-form" style={{padding: 20}}>
          <div className="emp-passport-head">{photo ? <img src={photo} alt="Profile" className="emp-avatar emp-avatar-lg" style={{objectFit:'cover'}} /> : <span className="emp-avatar emp-avatar-lg" aria-hidden="true">{profile.name.slice(0, 2).toUpperCase()}</span>}<div><h3>{profile.name}</h3><p>{profile.username ? `@${profile.username}` : 'Company admin'}</p></div></div>
          <label>Full name<input value={profile.name} readOnly aria-readonly="true" /><small>Name cannot be changed from My Profile.</small></label>
          <label>Photo URL<input name="photo_url" type="url" defaultValue={profile.photoUrl ?? ''} maxLength={2048} placeholder="https://example.com/photo.jpg" /><small>Use a publicly accessible HTTPS image link. Leave blank to remove.</small></label>
          <label>Mobile number<input name="mobile" type="tel" autoComplete="tel" defaultValue={profile.mobile ?? ''} maxLength={24} /></label>
          {profileState.error && <div className="emp-form-error" role="alert">{profileState.error}</div>}{profileState.success && <div className="emp-form-ok" role="status">{profileState.success}</div>}
          <div className="emp-modal-actions" style={{justifyContent:'flex-start'}}><button className="owner-button owner-button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></div>
        </form>
      </section>
      <section className="owner-card owner-form-card"><div className="owner-card-header"><div><h2>Change password</h2><p>Verify your current password to set a new one.</p></div></div>
        <form action={passwordAction} className="emp-form" style={{padding:20}}>
          <label>Current password<input name="current_password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
          <label>New password<input name="new_password" type="password" autoComplete="new-password" required minLength={8} maxLength={1024} /></label>
          <label>Confirm new password<input name="confirm_password" type="password" autoComplete="new-password" required minLength={8} maxLength={1024} /></label>
          {passwordState.error && <div className="emp-form-error" role="alert">{passwordState.error}</div>}{passwordState.success && <div className="emp-form-ok" role="status">{passwordState.success}</div>}
          <div className="emp-modal-actions" style={{justifyContent:'flex-start'}}><button className="owner-button owner-button-primary" disabled={changing}>{changing ? 'Updating…' : 'Change password'}</button></div>
        </form>
      </section>
    </div>}
  </>;
}
