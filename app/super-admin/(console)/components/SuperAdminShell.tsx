'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { SUPER_ADMIN_NAV } from '../../config';
import { superAdminSignOut } from '../../login-actions';

export function SuperAdminShell({ children, adminName, email }: { children: React.ReactNode; adminName: string; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const initials = adminName.slice(0, 2).toUpperCase();
  const nav = <nav className="owner-nav">
    {SUPER_ADMIN_NAV.map((group) => <div className="owner-nav-group" key={group.group}>
      <p className="owner-nav-heading">{group.group}</p>
      {group.items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return <Link key={item.key} href={item.href} className={`owner-nav-link${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}>
          <Icon size={17} /> <span>{item.label}</span>
        </Link>;
      })}
    </div>)}
  </nav>;
  return <div className="owner-root owner-shell">
    <header className="sa-mobile-top">
      <button className="owner-icon-button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={21} /></button>
      <span className="owner-brand-inline"><ShieldCheck size={16} /> Super Admin</span>
      <form action={superAdminSignOut}><button className="owner-icon-button" aria-label="Sign out" type="submit"><LogOut size={18} /></button></form>
    </header>
    {open && <button className="owner-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}
    <aside className={`owner-sidebar${open ? ' is-open' : ''}`}>
      <div className="owner-sidebar-head">
        <div className="owner-brand"><ShieldCheck size={18} /><div><b>SAFEX</b><span>Super Admin</span></div></div>
        <button className="owner-icon-button owner-sidebar-close" aria-label="Close menu" onClick={() => setOpen(false)}><X size={19} /></button>
      </div>
      {nav}
      <div className="owner-sidebar-foot">
        <div className="owner-admin-chip"><span className="emp-avatar" aria-hidden="true">{initials}</span><div><b>{adminName}</b><span>{email}</span></div></div>
        <form action={superAdminSignOut}><button type="submit" className="owner-button owner-button-secondary owner-signout"><LogOut size={15} /> Sign out</button></form>
      </div>
    </aside>
    <main className="owner-main"><div className="owner-content">{children}</div></main>
  </div>;
}
