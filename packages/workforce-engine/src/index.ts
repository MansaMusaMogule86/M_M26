export type WorkerCapacity = {
  workerId: string;
  workerType: 'human' | 'agent';
  capacityHours: number;
  allocatedHours: number;
  status: 'active' | 'paused' | 'degraded';
};
export function utilizationPct(x: WorkerCapacity): number {
  return x.capacityHours <= 0 ? 0 : Number(((x.allocatedHours / x.capacityHours) * 100).toFixed(2));
}
export function remainingCapacity(x: WorkerCapacity): number {
  return Math.max(0, Number((x.capacityHours - x.allocatedHours).toFixed(2)));
}
export function canAssign(x: WorkerCapacity, estimatedHours: number): boolean {
  return x.status === 'active' && remainingCapacity(x) >= estimatedHours;
}
