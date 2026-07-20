import type { Mission, Project } from '@/lib/orchestrator';

/**
 * Display helpers for the command surface. The orchestrator schemas are loose
 * (`z.looseObject`), so every non-id field arrives as `unknown` and must be
 * narrowed before rendering. Nothing here invents data: unreadable values
 * become null and render as '—'.
 */

export function readString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

/** node-pg returns numeric/count columns as strings — accept both shapes. */
export function readNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function excerpt(text: string, max = 96): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function missionTitle(mission: Mission, max = 72): string {
  const title = readString(mission.title);
  if (title) return excerpt(title, max);
  const intent = readString(mission.intent_text);
  if (intent) return excerpt(intent, max);
  return `Mission ${shortId(mission.id)}`;
}

export function shortId(id: string): string {
  return id.slice(0, 8);
}

export function formatUsd(value: number | null): string {
  if (value === null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const time = Date.parse(iso);
  return Number.isNaN(time) ? '—' : dateTimeFormat.format(new Date(time));
}

export function relativeTime(iso: string | null, now: number = Date.now()): string {
  if (!iso) return '—';
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return '—';
  const deltaSeconds = Math.max(0, Math.round((now - time) / 1000));
  if (deltaSeconds < 45) return 'just now';
  const minutes = Math.round(deltaSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDateTime(iso);
}

export type StatusTone = 'active' | 'ready' | 'blocked' | 'approval' | 'live' | 'neutral';

export function statusBadgeClass(tone: StatusTone): string {
  return tone === 'neutral' ? 'status-badge' : `status-badge status-${tone}`;
}

/**
 * Shape semantics from globals.css: circle = flowing, square = halted,
 * diamond = decision, hollow = simulated.
 */
export function missionStatusTone(status: string | null): StatusTone {
  switch (status) {
    case 'running':
      return 'live';
    case 'planning':
    case 'approved':
      return 'active';
    case 'awaiting_approval':
      return 'approval';
    case 'blocked':
    case 'failed':
    case 'cancelled':
      return 'blocked';
    case 'completed':
    case 'verified':
      return 'ready';
    default:
      return 'neutral';
  }
}

export function projectStatusTone(status: string | null): StatusTone {
  switch (status) {
    case 'active':
      return 'active';
    case 'blocked':
      return 'blocked';
    case 'completed':
      return 'ready';
    default:
      return 'neutral';
  }
}

export function statusLabel(status: string | null): string {
  if (!status) return 'Unknown';
  const words = status.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Mission statuses that mean work is still in flight and worth polling. */
export function isActiveMissionStatus(status: string | null): boolean {
  return (
    status === 'planning' || status === 'running' || status === 'awaiting_approval' || status === 'approved'
  );
}

export function isDemoProject(project: Project): boolean {
  const objective = readString(project.objective);
  if (objective?.startsWith('[DEMO]')) return true;
  // The projects endpoint does not select metadata today; check defensively
  // for when it does (seed marks demo rows with metadata.demo = true).
  const metadata = project.metadata;
  return (
    typeof metadata === 'object' && metadata !== null && (metadata as Record<string, unknown>).demo === true
  );
}

export function isValidDate(iso: string | null): boolean {
  return iso !== null && !Number.isNaN(Date.parse(iso));
}

export function isToday(iso: string | null, now: Date = new Date()): boolean {
  if (!isValidDate(iso)) return false;
  const date = new Date(Date.parse(iso as string));
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}
