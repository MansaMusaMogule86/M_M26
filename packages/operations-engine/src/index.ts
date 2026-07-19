export type WorkItem = {
  id: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  blockedAt?: string;
  slaHours: number;
};
export function cycleTimeHours(item: WorkItem, now = new Date()): number | null {
  if (!item.startedAt) return null;
  const end = item.completedAt ? new Date(item.completedAt) : now;
  return Number(((end.getTime() - new Date(item.startedAt).getTime()) / 3_600_000).toFixed(2));
}
export function isSlaAtRisk(item: WorkItem, now = new Date()): boolean {
  const elapsed = (now.getTime() - new Date(item.createdAt).getTime()) / 3_600_000;
  return elapsed >= item.slaHours * 0.8 && !item.completedAt;
}
export function automationRate(totalSteps: number, automatedSteps: number): number {
  return totalSteps <= 0
    ? 0
    : Number(((Math.min(totalSteps, Math.max(0, automatedSteps)) / totalSteps) * 100).toFixed(2));
}
