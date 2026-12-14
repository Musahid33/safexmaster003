'use server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { requireAdminAccess } from '@/lib/server/admin-guard';
import { privilegedClient } from '@/lib/server/supabase-auth';

export async function selectConsoleLocation(form: FormData) {
  const ctx = await requireAdminAccess();
  const id = String(form.get('location') ?? 'all');
  const store = await cookies();
  if (id === 'all') store.delete('console-location');
  else {
    if (!ctx.activeCompanyId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return;
    try {
      const { data, error } = await privilegedClient().from('locations').select('id').eq('company_id', ctx.activeCompanyId).eq('active', true).eq('id', id).maybeSingle();
      if (error || !data) return;
    } catch { return; }
    store.set('console-location', id, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' });
  }
  revalidatePath('/company-admin', 'layout');
}
