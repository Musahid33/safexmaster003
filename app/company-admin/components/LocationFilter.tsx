'use client';
import { useRouter } from 'next/navigation';
import { MapPin } from 'lucide-react';

/** Location switcher for the dashboard — navigates with ?loc= so the page stays server-rendered. */
export function LocationFilter({ locations, current }: { locations: { id: string; name: string }[]; current: string }) {
  const router = useRouter();
  if (locations.length === 1) {
    return <span className="dash-loc-single"><MapPin size={16} aria-hidden="true" />{locations[0].name}</span>;
  }
  return <label className="dash-loc-select">
    <MapPin size={16} aria-hidden="true" />
    <span className="dash-sr-only">Select location</span>
    <select value={current} onChange={(event) => router.push(`/company-admin/dashboard?loc=${event.target.value}`)} aria-label="Select location">
      <option value="all">All locations</option>
      {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
    </select>
  </label>;
}
