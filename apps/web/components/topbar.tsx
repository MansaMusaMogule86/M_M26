import Link from 'next/link';
import { Bell, Search } from 'lucide-react';

export function Topbar({ pendingApprovals }: { pendingApprovals: number }) {
  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">Mansa Moguls</span>
        <strong>Command Network</strong>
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
        <div className="avatar" aria-hidden>
          MM
        </div>
      </div>
    </header>
  );
}
