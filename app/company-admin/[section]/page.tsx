import { notFound } from 'next/navigation';
import { requireAdminAccess } from '@/lib/server/admin-guard';
import { loadDashboard } from '@/lib/server/dashboard-stats';
import { loadEmployees } from '@/lib/server/employees';
import {
  loadAdminProfile, loadAnalytics, loadCirculars, loadCompanySettings, loadDepartments,
  loadEvents, loadLocations, loadNotifications, loadReports, loadRewards, loadRoles, loadTraining,
  type ReportFamily
} from '@/lib/server/console-data';
import { getCompanyPage } from '../config';
import { CompanyPage } from '../components/CompanyPage';
import { DashboardPage } from '../components/DashboardPage';
import { EmployeeManagement } from '../components/EmployeeManagement';
import { ReportListPage } from '../components/ReportListPage';
import { CircularsPage, EventsPage, RewardsPage, TrainingPage } from '../components/ContentPages';
import { DepartmentsPage, LocationsPage } from '../components/OrgPages';
import { AnalyticsPage, CompanyProfilePage, MyProfilePage, NotificationsPage, RolesPage, SettingsPage } from '../components/InfoPages';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const REPORT_PAGES: Record<string, { family: ReportFamily; title: string; description: string }> = {
  'safety-management': { family: 'all', title: 'Safety Management', description: 'All safety reports across your company.' },
  'near-miss': { family: 'near-miss', title: 'Near Miss', description: 'Near miss reports from your locations.' },
  'hazard': { family: 'hazard', title: 'Hazard', description: 'Hazards reported across your company.' },
  'safety-observation': { family: 'observation', title: 'Safety Observation', description: 'Safety observations from your teams.' },
  'incident': { family: 'incident', title: 'Incident', description: 'Reported incidents and their status.' }
};

export default async function CompanySection({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ loc?: string }> }) {
  const context = await requireAdminAccess();
  const { section } = await params;
  const page = getCompanyPage(section);
  if (!page) notFound();
  const companyId = context.activeCompanyId;

  if (page.kind === 'dashboard') {
    const { loc } = await searchParams;
    const data = await loadDashboard(companyId, loc ?? null);
    const validLocation = loc && data?.locations.some((l) => l.id === loc) ? loc : 'all';
    return <DashboardPage data={data} selectedLocation={validLocation} />;
  }
  if (section === 'employees') {
    return <EmployeeManagement directory={await loadEmployees(companyId)} />;
  }
  if (section in REPORT_PAGES) {
    const config = REPORT_PAGES[section];
    return <ReportListPage title={config.title} eyebrow="SAFETY MANAGEMENT" description={config.description} reports={await loadReports(companyId, config.family)} />;
  }
  if (section === 'training') {
    return <TrainingPage rows={await loadTraining(companyId)} locations={(await loadLocations(companyId))?.map((l) => ({ id: l.id, name: l.name })) ?? []} />;
  }
  if (section === 'rewards') {
    const [rows, directory] = await Promise.all([loadRewards(companyId), loadEmployees(companyId)]);
    return <RewardsPage rows={rows} locations={(directory?.locations ?? []).map((l) => ({ id: l.id, name: l.name }))} employees={(directory?.employees ?? []).filter((e) => !e.archived).map((e) => ({ id: e.id, name: `${e.name} (${e.code})` }))} />;
  }
  if (section === 'events') {
    return <EventsPage rows={await loadEvents(companyId)} locations={(await loadLocations(companyId))?.map((l) => ({ id: l.id, name: l.name })) ?? []} />;
  }
  if (section === 'circulars') {
    return <CircularsPage rows={await loadCirculars(companyId)} />;
  }
  if (section === 'locations') {
    return <LocationsPage rows={await loadLocations(companyId)} />;
  }
  if (section === 'departments') {
    const [rows, locationRows] = await Promise.all([loadDepartments(companyId), loadLocations(companyId)]);
    return <DepartmentsPage rows={rows} locations={(locationRows ?? []).map((l) => ({ id: l.id, name: l.name }))} />;
  }
  if (section === 'roles') {
    return <RolesPage rows={await loadRoles(companyId)} />;
  }
  if (section === 'notifications') {
    return <NotificationsPage rows={await loadNotifications(companyId)} />;
  }
  if (section === 'analytics') {
    return <AnalyticsPage data={await loadAnalytics(companyId)} />;
  }
  if (section === 'settings') {
    return <SettingsPage settings={await loadCompanySettings(companyId)} />;
  }
  if (section === 'company-profile') {
    return <CompanyProfilePage settings={await loadCompanySettings(companyId)} />;
  }
  if (section === 'profile') {
    return <MyProfilePage profile={await loadAdminProfile(companyId, context.userId)} />;
  }
  return <CompanyPage page={page} />;
}
