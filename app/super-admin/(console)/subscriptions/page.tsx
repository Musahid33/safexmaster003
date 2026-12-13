import { loadCompanies } from '@/lib/server/super-admin-data';
import { SubscriptionsTable } from '../components/CompanyTables';

export const dynamic = 'force-dynamic';

export default async function SubscriptionsPage() {
  return <SubscriptionsTable rows={await loadCompanies()} />;
}
