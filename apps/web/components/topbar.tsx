import Link from 'next/link';
import { Bell, Search, LogOut, User } from 'lucide-react';
import type { SessionUser } from '@/lib/auth';

export interface TopbarProps {
  pendingApprovals: number;
  user?: SessionUser | null;
  organization?: {
    id: string;
    name: string;
    role: string;
  } | null;
}

export function Topbar({ pendingApprovals, user, organization }: TopbarProps) {
  const initials = user
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : 'MM';

  const orgName = organization?.name || 'Mansa Moguls';

  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">{orgName}</span>
        <strong>Command Network</strong>
        {organization && (
          <span style={{ marginLeft: '1rem', fontSize: '0.875rem', color: '#8b8d98' }}>
            {organization.role}
          </span>
        )}
      </div>
      <div className="topbar-actions">
        <form className="topbar-search" action="/memory/search" method="get" role="search">
          <Search size={14} strokeWidth={1.75} aria-hidden />
          <input type="search" name="q" placeholder="Search memory" aria-label="Global search" />
        </form>
        <Link
          href="/approvals"
          className="topbar-icon-btn"
          aria-label={
            pendingApprovals > 0 ? `Approvals, ${pendingApprovals} pending` : 'Approvals, none pending'
          }
        >
          <Bell size={16} strokeWidth={1.75} aria-hidden />
          {pendingApprovals > 0 ? <span className="badge">{pendingApprovals}</span> : null}
        </Link>
        <Link href="/governance" className="status-pill">
          Controlled mode
        </Link>

        {/* User Menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            className="avatar"
            title={user?.email || 'User'}
            style={{ cursor: 'pointer' }}
            aria-label="User menu"
          >
            {initials}
          </div>
          <Link
            href="/api/auth/logout"
            className="topbar-icon-btn"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={16} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
}
