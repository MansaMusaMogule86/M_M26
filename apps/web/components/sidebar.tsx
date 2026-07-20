'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { navigation, specialistNav, type NavItem } from '@/lib/navigation';

export interface SystemHealth {
  status: 'online' | 'offline';
  label: string;
  detail?: string;
}

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={`nav-link${active ? ' active' : ''}`}
      aria-current={active ? 'page' : undefined}
      title={item.label}
    >
      <Icon className="nav-link-icon" size={17} strokeWidth={1.75} aria-hidden />
      <span className="nav-label">{item.label}</span>
    </Link>
  );
}

function SpecialistGroup({ pathname }: { pathname: string }) {
  const containsActive = specialistNav.items.some((item) => isActive(pathname, item.href));
  const [open, setOpen] = useState(containsActive || Boolean(specialistNav.defaultOpen));
  return (
    <section className="nav-group">
      <button
        type="button"
        className="nav-section-toggle"
        aria-expanded={open}
        aria-controls="nav-specialist"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="nav-label">{specialistNav.label}</span>
        <ChevronDown className={`nav-chevron${open ? ' open' : ''}`} size={14} aria-hidden />
      </button>
      {open ? (
        <div id="nav-specialist" className="nav-section-items">
          {specialistNav.items.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function Sidebar({ health }: { health: SystemHealth }) {
  const pathname = usePathname();
  const core = navigation[0];
  return (
    <aside className="sidebar">
      <Link href="/command" className="brand" aria-label="MOGULS OS home">
        <span className="brand-mark">M</span>
        <div className="brand-text">
          <strong>MOGULS OS</strong>
          <small>Mansa Moguls</small>
        </div>
      </Link>
      <nav aria-label="Primary">
        {core ? (
          <section className="nav-group">
            <p className="nav-group-label">{core.label}</p>
            {core.items.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
          </section>
        ) : null}
        <SpecialistGroup pathname={pathname} />
      </nav>
      <div className={`sidebar-footer${health.status === 'offline' ? ' offline' : ''}`}>
        <span className="status-dot" aria-hidden />
        <span className="sidebar-footer-label">
          {health.label}
          {health.detail ? <small>{health.detail}</small> : null}
        </span>
      </div>
    </aside>
  );
}
