import type { Metadata } from 'next';
import Link from 'next/link';
import { listApprovals, type Approval } from '@/lib/orchestrator';
import { asString, formatDate, relativeAge } from '@/components/empire/data';
import { OfflineState, PageHead, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Approvals — MOGULS OS' };

const STATE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
] as const;

function stateTone(state: string | undefined): 'approval' | 'ready' | 'blocked' | 'plain' {
  switch ((state ?? '').toLowerCase()) {
    case 'pending':
      return 'approval';
    case 'approved':
      return 'ready';
    case 'rejected':
      return 'blocked';
    default:
      return 'plain';
  }
}

function ApprovalRow({ approval, showAge }: { approval: Approval; showAge: boolean }) {
  const state = asString(approval.state);
  return (
    <div className="ep-list-row">
      <div className="ep-list-row-main">
        <strong>{asString(approval.action) ?? 'Unspecified action'}</strong>
        <small>
          {asString(approval.reason) ?? 'No reason recorded.'}
          {asString(approval.required_role) ? ` — requires ${asString(approval.required_role)}` : ''}
          {asString(approval.mission_id) ? (
            <>
              {' '}
              — mission <span className="ep-mono">{asString(approval.mission_id)}</span>
            </>
          ) : null}
        </small>
        <small className="ep-muted">
          {showAge
            ? `Requested ${relativeAge(asString(approval.created_at))}`
            : `Requested ${formatDate(asString(approval.created_at))}${
                asString(approval.resolved_at)
                  ? ` — resolved ${formatDate(asString(approval.resolved_at))}`
                  : ''
              }`}
        </small>
      </div>
      <div className="ep-badges">
        {state ? <StatusBadge tone={stateTone(state)} label={state} /> : null}
        <Link className="ep-text-link" href="/command" aria-label="Review this approval in the Trust Center">
          Review in Trust Center
        </Link>
      </div>
    </div>
  );
}

export default async function ApprovalsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const stateParam = typeof params.state === 'string' ? params.state : 'all';
  const activeTab = STATE_TABS.some((tab) => tab.key === stateParam) ? stateParam : 'all';

  const result = await listApprovals();
  const all = result?.approvals ?? [];
  const filtered =
    activeTab === 'all' ? all : all.filter((approval) => asString(approval.state) === activeTab);
  const pending = filtered.filter((approval) => asString(approval.state) === 'pending');
  const resolved = filtered.filter((approval) => asString(approval.state) !== 'pending');

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Governance"
        title="Approval queue"
        description="Pending and resolved approval requests from the governance ledger. This queue is read-only — decisions are taken in the Trust Center on /command."
      />

      {result === null ? (
        <OfflineState subject="The approval queue" />
      ) : (
        <>
          <nav className="ep-filter-bar" aria-label="Filter approvals by state">
            {STATE_TABS.map((tab) => (
              <Link
                key={tab.key}
                className="ep-filter-chip"
                aria-pressed={activeTab === tab.key}
                href={tab.key === 'all' ? '/approvals' : `/approvals?state=${tab.key}`}
              >
                {tab.label}
                <span className="ep-count">
                  {tab.key === 'all'
                    ? all.length
                    : all.filter((approval) => asString(approval.state) === tab.key).length}
                </span>
              </Link>
            ))}
          </nav>

          <section className="panel" aria-labelledby="pending-title">
            <h2 className="ep-panel-title" id="pending-title">
              Pending
            </h2>
            {pending.length === 0 ? (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                No approvals pending.
              </p>
            ) : (
              <div className="ep-list">
                {pending.map((approval) => (
                  <ApprovalRow key={approval.id} approval={approval} showAge />
                ))}
              </div>
            )}
          </section>

          <section className="panel" aria-labelledby="resolved-title">
            <h2 className="ep-panel-title" id="resolved-title">
              Resolved
            </h2>
            {resolved.length === 0 ? (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                No resolved approvals in this view.
              </p>
            ) : (
              <div className="ep-list">
                {resolved.map((approval) => (
                  <ApprovalRow key={approval.id} approval={approval} showAge={false} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
