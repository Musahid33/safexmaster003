import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Super Admin | SafetyOS' };

export default function SuperAdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
