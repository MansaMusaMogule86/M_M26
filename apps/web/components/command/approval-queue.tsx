'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { relativeTime, shortId } from './format';

export type PendingApproval = {
  id: string;
  action: string;
  reason: string | null;
  risk: string | null;
  requestedBy: string | null;
  requiredRole: string | null;
  missionId: string | null;
  createdAt: string | null;
};

type Decision = 'approved' | 'rejected';

export function ApprovalQueue({ approvals }: { approvals: PendingApproval[] }) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [deciding, setDeciding] = useState<Record<string, Decision | undefined>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [resolved, setResolved] = useState<ReadonlySet<string>>(new Set());

  async function decide(approval: PendingApproval, decision: Decision) {
    setDeciding((current) => ({ ...current, [approval.id]: decision }));
    setErrors((current) => ({ ...current, [approval.id]: undefined }));
    try {
      const note = notes[approval.id]?.trim();
      const response = await fetch(`/api/approvals/${encodeURIComponent(approval.id)}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(note ? { decision, reason: note } : { decision }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof body === 'object' && body !== null && 'error' in body
            ? String((body as { error: unknown }).error)
            : `Decision failed (HTTP ${response.status})`;
        throw new Error(message);
      }
      setResolved((current) => new Set(current).add(approval.id));
      router.refresh();
    } catch (error) {
      setErrors((current) => ({
        ...current,
        [approval.id]: error instanceof Error ? error.message : String(error),
      }));
    } finally {
      setDeciding((current) => ({ ...current, [approval.id]: undefined }));
    }
  }

  const visible = approvals.filter((approval) => !resolved.has(approval.id));

  if (visible.length === 0) {
    return <p className="no-signal">No pending approvals — the queue is clear.</p>;
  }

  return (
    <div className="approval-list">
      {visible.map((approval) => {
        const busy = deciding[approval.id] !== undefined;
        const error = errors[approval.id];
        return (
          <article key={approval.id} className="approval-item">
            <div className="approval-head">
              <strong>{approval.action}</strong>
              {approval.risk && <span className="status-badge status-approval">Risk: {approval.risk}</span>}
            </div>
            {approval.reason && <p className="approval-reason">{approval.reason}</p>}
            <div className="approval-meta">
              {approval.requestedBy && <span>Requested by {approval.requestedBy}</span>}
              {approval.requiredRole && <span>Requires {approval.requiredRole}</span>}
              {approval.missionId && (
                <Link href={`/command?mission=${approval.missionId}`}>
                  Mission {shortId(approval.missionId)}
                </Link>
              )}
              <time suppressHydrationWarning>{relativeTime(approval.createdAt)}</time>
            </div>
            <div className="approval-actions">
              <input
                className="approval-note"
                type="text"
                placeholder="Decision note (optional)"
                aria-label={`Decision note for ${approval.action}`}
                value={notes[approval.id] ?? ''}
                onChange={(event) =>
                  setNotes((current) => ({ ...current, [approval.id]: event.target.value }))
                }
              />
              <button
                type="button"
                className="approval-approve"
                disabled={busy}
                onClick={() => void decide(approval, 'approved')}
              >
                {deciding[approval.id] === 'approved' ? 'Approving…' : 'Approve'}
              </button>
              <button
                type="button"
                className="approval-reject"
                disabled={busy}
                onClick={() => void decide(approval, 'rejected')}
              >
                {deciding[approval.id] === 'rejected' ? 'Rejecting…' : 'Reject'}
              </button>
            </div>
            {error && (
              <p className="approval-error" role="alert">
                {error}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
