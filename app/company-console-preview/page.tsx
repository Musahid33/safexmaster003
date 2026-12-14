import { CompanyShell } from '@/app/company-admin/components/CompanyShell';
import { DashboardPage } from '@/app/company-admin/components/DashboardPage';
import '@/app/company-admin/admin-console.css';
import '@/app/company-admin/company-admin.css';

export const metadata = { title: 'Company Admin Design Preview | SafetyOS' };

/** Public, read-only design preview: it never loads company data or bypasses login. */
export default function CompanyConsolePreview() {
  return <CompanyShell><DashboardPage data={null} selectedLocation="all" preview /></CompanyShell>;
}
