import { Building2, CreditCard, Gauge, LayoutDashboard, LifeBuoy, PlusCircle, ScrollText, Settings, Users, CircleUserRound } from 'lucide-react';

export type SuperAdminNavItem = { key: string; href: string; label: string; icon: React.ComponentType<{ size?: number | string }> };

export const SUPER_ADMIN_NAV: { group: string; items: SuperAdminNavItem[] }[] = [
  { group: 'OVERVIEW', items: [
    { key: 'dashboard', href: '/super-admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'analytics', href: '/super-admin/analytics', label: 'Analytics', icon: Gauge }
  ] },
  { group: 'COMPANIES', items: [
    { key: 'companies', href: '/super-admin/companies', label: 'All Companies', icon: Building2 },
    { key: 'onboarding', href: '/super-admin/onboarding', label: 'Onboard Company', icon: PlusCircle },
    { key: 'subscriptions', href: '/super-admin/subscriptions', label: 'Subscriptions', icon: CreditCard }
  ] },
  { group: 'PLATFORM', items: [
    { key: 'users', href: '/super-admin/users', label: 'Company Admins', icon: Users },
    { key: 'activity', href: '/super-admin/activity', label: 'Activity Log', icon: ScrollText },
    { key: 'support', href: '/super-admin/support', label: 'Support', icon: LifeBuoy },
    { key: 'settings', href: '/super-admin/settings', label: 'Settings', icon: Settings },
    { key: 'profile', href: '/super-admin/profile', label: 'My Profile', icon: CircleUserRound }
  ] }
];

export const SUPER_ADMIN_PAGES = SUPER_ADMIN_NAV.flatMap((g) => g.items);
