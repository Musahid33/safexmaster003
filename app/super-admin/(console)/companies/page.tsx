import { loadCompanies } from '@/lib/server/super-admin-data';
import { CompaniesTable } from '../components/CompanyTables';

export const dynamic = 'force-dynamic';

export default async function CompaniesPage() {
  return <CompaniesTable rows={await loadCompanies()} />;
}
