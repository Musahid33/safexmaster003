import type { Metadata } from 'next';
import './admin-console.css';
import './company-admin.css';

export const metadata: Metadata = { title: 'Company Admin | SafetyOS', description: 'SafetyOS company administrator workspace preview' };
export default function CompanyAdminLayout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
