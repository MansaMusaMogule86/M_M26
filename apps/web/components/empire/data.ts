import type { Project } from '@/lib/orchestrator';

/**
 * Server-only helpers for the Empire Portfolio surfaces.
 *
 * Every normalizer accepts the loose pass-through shapes returned by
 * `@/lib/orchestrator` (zod looseObjects) and coerces defensively: the API
 * serializes Postgres numerics and counts as strings, and non-id fields may
 * be absent entirely.
 */

// ---------------------------------------------------------------------------
// Coercion primitives
// ---------------------------------------------------------------------------

export function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

export function asNumber(value: unknown): number | undefined {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

export function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

export function formatMoney(value: number | undefined, currency = 'USD'): string {
  if (value === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatDate(iso: string | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function relativeAge(iso: string | undefined, now = Date.now()): string {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';
  const minutes = Math.max(0, Math.round((now - then) / 60_000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

// ---------------------------------------------------------------------------
// Project normalization
// ---------------------------------------------------------------------------

export type BadgeTone = 'active' | 'ready' | 'blocked' | 'approval' | 'live' | 'demo' | 'plain';

export interface PhaseDisplay {
  /** Spec-facing label (display mapping mandated for the Empire surface). */
  label: string;
  tone: BadgeTone;
}

const PHASE_MAP: Record<string, PhaseDisplay> = {
  planning: { label: 'Planning', tone: 'approval' },
  active: { label: 'In Development', tone: 'active' },
  paused: { label: 'Blocked', tone: 'blocked' },
  completed: { label: 'Completed', tone: 'ready' },
  archived: { label: 'Archived', tone: 'plain' },
};

export function phaseFor(rawStatus: string | undefined): PhaseDisplay & { raw: string } {
  const raw = rawStatus ?? 'unknown';
  const mapped = PHASE_MAP[raw.toLowerCase()];
  return mapped ? { ...mapped, raw } : { label: raw, tone: 'plain', raw };
}

export function nextActionFor(rawStatus: string | undefined): string {
  switch ((rawStatus ?? '').toLowerCase()) {
    case 'planning':
      return 'Approve discovery plan';
    case 'active':
      return 'Review current sprint';
    case 'paused':
      return 'Resolve blocking issue';
    case 'completed':
      return 'Confirm handover and close';
    case 'archived':
      return 'No action required';
    default:
      return 'Triage project record';
  }
}

export interface NormalizedProject {
  id: string;
  slug: string | undefined;
  name: string;
  assetType: string | undefined;
  status: string | undefined;
  phase: PhaseDisplay & { raw: string };
  objective: string | undefined;
  demo: boolean;
  companyName: string | undefined;
  repositoryUrl: string | undefined;
  deploymentUrl: string | undefined;
  technologyStack: string[];
  assignedMoguls: string[];
  currency: string;
  contractValue: number | undefined;
  revenueReceived: number | undefined;
  outstandingAmount: number | undefined;
  monthlyCost: number | undefined;
  nextAction: string;
}

export function normalizeProject(project: Project): NormalizedProject {
  const metadata = asRecord(project.metadata);
  const objectiveRaw = asString(project.objective);
  const demoFromPrefix = objectiveRaw?.startsWith('[DEMO]') ?? false;
  const demo = metadata?.demo === true || demoFromPrefix;
  const name = asString(project.name) ?? 'Untitled project';
  const status = asString(project.status);
  return {
    id: project.id,
    slug: asString(project.slug),
    name,
    assetType: asString(project.asset_type),
    status,
    phase: phaseFor(status),
    objective: demoFromPrefix ? objectiveRaw?.replace(/^\[DEMO\]\s*/, '') : objectiveRaw,
    demo,
    companyName: asString(project.company_name),
    repositoryUrl: asString(project.repository_url),
    deploymentUrl: asString(project.deployment_url),
    technologyStack: asStringArray(project.technology_stack),
    assignedMoguls: asStringArray(metadata?.assigned_moguls),
    currency: asString(project.currency) ?? 'USD',
    contractValue: asNumber(project.contract_value),
    revenueReceived: asNumber(project.revenue_received),
    outstandingAmount: asNumber(project.outstanding_amount),
    monthlyCost: asNumber(project.monthly_cost),
    nextAction: nextActionFor(status),
  };
}

// ---------------------------------------------------------------------------
// Server-only config readers have moved to ./data-server
// Import from there in server components only; this file is safe for client.
// ---------------------------------------------------------------------------

// Re-export types that server pages may need without importing fs code
export type {
  WorkflowDefinition,
  TeamDefinition,
  PortfolioConfigProject,
  ProviderDefinition,
} from './data-server';
