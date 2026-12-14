import { requireAdminAccess } from '@/lib/server/admin-guard';
import { privilegedClient } from '@/lib/server/supabase-auth';
import { CompanyShell } from '../components/CompanyShell';

export const dynamic = 'force-dynamic';

export default async function CompanySectionLayout({ children }: { children: React.ReactNode }) {
  const { activeCompanyId } = await requireAdminAccess();
  let companyName: string | null = null;
  if (activeCompanyId) {
    try {
      const { data, error } = await privilegedClient().from('companies').select('name').eq('id', activeCompanyId).maybeSingle();
      if (!error && typeof data?.name === 'string') companyName = data.name.trim() || null;
    } catch {
      // A lookup failure must never substitute another tenant's name.
    }
  }
  return <CompanyShell companyName={companyName}>{children}</CompanyShell>;
}
