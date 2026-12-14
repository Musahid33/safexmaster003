'use server';
import { createHmac } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { requireAdminAccess } from '@/lib/server/admin-guard';
import { privilegedClient, sessionClient } from '@/lib/server/supabase-auth';

export type ProfileActionState = { error: string; success: string };
const fail = (error: string): ProfileActionState => ({ error, success: '' });

export async function updateMyProfile(_previous: ProfileActionState, form: FormData): Promise<ProfileActionState> {
  const { userId, activeCompanyId } = await requireAdminAccess();
  if (!activeCompanyId) return fail('Company is not connected.');
  const mobile = String(form.get('mobile') ?? '').trim();
  const photoUrl = String(form.get('photo_url') ?? '').trim();
  if (mobile && !/^\+?[0-9 ()-]{7,24}$/.test(mobile)) return fail('Enter a valid mobile number.');
  if (photoUrl) {
    try { const url = new URL(photoUrl); if (photoUrl.length > 2048 || url.protocol !== 'https:' || url.username || url.password) return fail('Photo must be a valid HTTPS image link.'); }
    catch { return fail('Photo must be a valid HTTPS image link.'); }
  }
  try {
    const { data, error } = await privilegedClient().from('users').update({ profile_mobile: mobile || null, profile_photo_url: photoUrl || null })
      .eq('auth_user_id', userId).eq('company_id', activeCompanyId).select('id').maybeSingle();
    if (error || !data) return fail('Could not save your profile. Please try again.');
  } catch { return fail('Profile service is unavailable.'); }
  revalidatePath('/company-admin/profile');
  return { error: '', success: 'Profile updated.' };
}

export async function changeMyPassword(_previous: ProfileActionState, form: FormData): Promise<ProfileActionState> {
  const { userId } = await requireAdminAccess();
  const current = String(form.get('current_password') ?? '');
  const password = String(form.get('new_password') ?? '');
  const confirm = String(form.get('confirm_password') ?? '');
  if (!current || current.length > 1024 || password.length < 8 || password.length > 1024) return fail('Enter your current password and a new password of 8 to 1024 characters.');
  if (password !== confirm) return fail('New passwords do not match.');
  if (password === current) return fail('Choose a different new password.');
  try {
    const secret = process.env.AUTH_RATE_LIMIT_SECRET;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!secret || secret.length < 32 || !url || !key) return fail('Password change is not configured.');
    const bucket = createHmac('sha256', secret).update(`profile-password:${userId}`).digest('hex');
    const { data: allowed, error: limitError } = await privilegedClient().rpc('check_admin_login_limit', { p_bucket: bucket, p_limit: 8, p_window_seconds: 900 });
    if (limitError || allowed !== true) return fail('Unable to verify password. Please try again later.');
    const session = await sessionClient();
    const { data: identity, error: identityError } = await session.auth.getUser();
    if (identityError || identity.user?.id !== userId || !identity.user.email) return fail('Unable to verify your account.');
    const verify = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    const { data: checked, error: checkError } = await verify.auth.signInWithPassword({ email: identity.user.email, password: current });
    if (checkError || checked.user?.id !== userId) return fail('Current password is incorrect or could not be verified.');
    const { error } = await session.auth.updateUser({ password });
    await verify.auth.signOut({ scope: 'local' });
    if (error) return fail('Could not change the password. Please try again.');
    return { error: '', success: 'Password changed successfully.' };
  } catch { return fail('Password service is unavailable.'); }
}
