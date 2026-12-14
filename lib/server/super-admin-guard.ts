import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { privilegedClient, sessionClient } from './supabase-auth';

export type VerifiedSuperAdminContext = {
  authUserId: string;
  name: string;
  email: string;
};

const LOGIN_PATH = '/super-admin/login';

async function verify(): Promise<VerifiedSuperAdminContext | null> {
  try {
  const client = await sessionClient();
  const { data: identity, error } = await client.auth.getUser();
  if (error || !identity.user) return null;
  const admin = await privilegedClient();
  if (!admin) return null;
  const { data: profile } = await admin.from('users').select('id, display_name').eq('auth_user_id', identity.user.id).maybeSingle();
  if (!profile) return null;
  const { data: superAdmin } = await admin.from('super_admins').select('name').eq('user_id', profile.id).maybeSingle();
  if (!superAdmin) return null;
  return { authUserId: identity.user.id, name: superAdmin.name || profile.display_name || 'Platform Owner', email: identity.user.email ?? '' };
  } catch {
    return null;
  }
}

const cachedVerify = cache(verify);

export async function getSuperAdminAccess(): Promise<VerifiedSuperAdminContext | null> {
  return cachedVerify();
}

export async function requireSuperAdminAccess(): Promise<VerifiedSuperAdminContext> {
  const context = await cachedVerify();
  if (!context) redirect(LOGIN_PATH);
  return context;
}
