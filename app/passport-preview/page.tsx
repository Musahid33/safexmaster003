import { notFound } from 'next/navigation';
import PassportPreviewClient from './PassportPreviewClient';

export const dynamic = 'force-dynamic';

/**
 * Development-only design preview for the Employee Safety Passport.
 * Blocked in production builds so sample employee data and the demo salary slips never ship.
 */
export default async function PassportDesignPreviewPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }
  const { view } = await searchParams;
  return <PassportPreviewClient showLogin={view === 'login'} />;
}
