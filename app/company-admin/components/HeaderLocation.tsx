'use client';
import { useRef } from 'react';
import { MapPin } from 'lucide-react';
import { selectConsoleLocation } from '../location-actions';
export function HeaderLocation({ locations, current, preview }: { locations: { id: string; name: string }[]; current: string; preview: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  return <form ref={form} action={selectConsoleLocation} className="console-location"><MapPin size={16} aria-hidden="true" /><label><span className="owner-sr-only">Select location</span><select name="location" aria-label="Select location" defaultValue={current} key={current} disabled={preview} onChange={() => form.current?.requestSubmit()}><option value="all">All locations</option>{locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label></form>;
}
