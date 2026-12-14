import { requireSuperAdminAccess } from '@/lib/server/super-admin-guard';
import { SuperAdminShell } from './components/SuperAdminShell';
import '@/app/company-admin/admin-console.css';
import './profile.css';

export const dynamic = 'force-dynamic';

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const context = await requireSuperAdminAccess();
  return <SuperAdminShell adminName={context.name} email={context.email}>{children}</SuperAdminShell>;
}
