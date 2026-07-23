import type { PropsWithChildren } from 'react';
import { getHealth, listApprovals } from '@/lib/orchestrator';
import { getSession } from '@/lib/auth';
import { Sidebar, type SystemHealth } from './sidebar';
import { Topbar } from './topbar';

export async function AppShell({ children }: PropsWithChildren) {
  const [health, approvals, session] = await Promise.all([
    getHealth(),
    listApprovals('pending'),
    getSession(),
  ]);

  const systemHealth: SystemHealth = health
    ? { status: 'online', label: 'Operational', detail: health.service }
    : { status: 'offline', label: 'Offline', detail: 'Orchestrator unreachable' };
  const pendingApprovals = approvals?.approvals.length ?? 0;

  return (
    <div className="app-shell">
      <Sidebar health={systemHealth} />
      <div className="workspace">
        <Topbar
          pendingApprovals={pendingApprovals}
          user={session.user}
          organization={session.organization}
        />
        <main>{children}</main>
      </div>
    </div>
  );
}
