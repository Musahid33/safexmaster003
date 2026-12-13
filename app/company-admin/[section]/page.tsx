import { notFound } from 'next/navigation';
import { requireAdminAccess } from '@/lib/server/admin-guard';
import { loadDashboard } from '@/lib/server/dashboard-stats';
import { getCompanyPage } from '../config';
import { CompanyPage } from '../components/CompanyPage';
import { DashboardPage } from '../components/DashboardPage';
import { EmployeeManagement } from '../components/EmployeeManagement';
import { loadEmployees } from '@/lib/server/employees';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CompanySection({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ loc?: string }> }) {
  const context = await requireAdminAccess();
  const { section } = await params;
  const page = getCompanyPage(section);
  if (!page) notFound();
  if (page.kind === 'dashboard') {
    const { loc } = await searchParams;
    const data = await loadDashboard(context.activeCompanyId, loc ?? null);
    const validLocation = loc && data?.locations.some((l) => l.id === loc) ? loc : 'all';
    return <DashboardPage data={data} selectedLocation={validLocation} />;
  }
  if (section === 'employees') {
    const directory = await loadEmployees(context.activeCompanyId);
    return <EmployeeManagement directory={directory} />;
  }
  return <CompanyPage page={page} />;
}
