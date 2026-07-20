import Link from 'next/link';
import { ArrowUpRight, Circle, Lock } from 'lucide-react';
import type { Approval } from '@/lib/orchestrator';
import { ApprovalQueue, type PendingApproval } from './approval-queue';
import { readString } from './format';

/**
 * Capabilities gated by config/policies/default.yaml (effect: require_approval).
 * Action patterns are shown so the boundary is auditable, not decorative.
 */
const BLOCKED_CAPABILITIES = [
  { label: 'Production deployment', pattern: 'deployment.production' },
  { label: 'External publishing', pattern: 'content.publish.external' },
  { label: 'Financial transfer', pattern: 'finance.transfer.*' },
  { label: 'Data deletion', pattern: 'data.delete.*' },
] as const;

const PRODUCTION_CHECKLIST = [
  'Connect a production Supabase project and apply migrations',
  'Configure model provider credentials or a managed Ollama runtime',
  'Review and sign off on the Gbara policy set',
  'Wire audit export and ledger verification',
  'Request controlled execution mode through governance',
] as const;

/** Default per-mission budget cap from createMissionSchema (packages/shared-types/src/mission.ts). */
const DEFAULT_MISSION_BUDGET_USD = 10;

function toPendingApproval(approval: Approval): PendingApproval | null {
  const action = readString(approval.action);
  if (!action) return null;
  const requestedByType = readString(approval.requested_by_type);
  const requestedById = readString(approval.requested_by_id);
  let risk: string | null = null;
  if (typeof approval.payload === 'object' && approval.payload !== null) {
    const payload = approval.payload as Record<string, unknown>;
    risk = readString(payload.risk_level) ?? readString(payload.riskLevel) ?? readString(payload.risk);
  }
  return {
    id: approval.id,
    action,
    reason: readString(approval.reason),
    risk,
    requestedBy:
      requestedByType && requestedById
        ? `${requestedByType} ${requestedById}`
        : (requestedByType ?? requestedById),
    requiredRole: readString(approval.required_role),
    missionId: readString(approval.mission_id),
    createdAt: readString(approval.created_at),
  };
}

export function TrustCenter({ approvals }: { approvals: Approval[] | null }) {
  const pending =
    approvals === null
      ? null
      : approvals.map(toPendingApproval).filter((a): a is PendingApproval => a !== null);

  return (
    <details className="rail-section" open>
      <summary>Trust Center</summary>
      <div className="rail-body">
        <div className="trust-mode-row">
          <span className="status-badge status-approval">Shadow mode</span>
          <p>
            Missions plan and simulate. Execution against live systems stays gated until a human approves it
            here.
          </p>
        </div>

        <div>
          <h3 className="trust-heading">Blocked without approval</h3>
          <ul className="trust-list">
            {BLOCKED_CAPABILITIES.map((capability) => (
              <li key={capability.pattern} className="trust-item">
                <Lock size={14} className="trust-lock" aria-hidden="true" />
                <div>
                  <strong>{capability.label}</strong>
                  <code>{capability.pattern}</code>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="trust-heading">Pending approvals</h3>
          {pending === null ? (
            <p className="no-signal">Approval queue offline — start the orchestrator to review decisions.</p>
          ) : (
            <ApprovalQueue approvals={pending} />
          )}
        </div>

        <div className="trust-budget">
          <span>Default per-mission budget cap</span>
          <strong>${DEFAULT_MISSION_BUDGET_USD.toFixed(2)}</strong>
        </div>

        <div>
          <h3 className="trust-heading">Path to production mode</h3>
          <ul className="trust-checklist">
            {PRODUCTION_CHECKLIST.map((step) => (
              <li key={step} className="trust-check">
                <Link href="/governance">
                  <Circle size={12} aria-hidden="true" />
                  <span>{step}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}
