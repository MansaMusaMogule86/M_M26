import { Counter, Gauge, Histogram, Registry, collectDefaultMetrics } from 'prom-client';

export const registry = new Registry();
collectDefaultMetrics({ register: registry, prefix: 'moguls_' });

export const missionCounter = new Counter({
  name: 'moguls_missions_total',
  help: 'Total missions created',
  labelNames: ['status', 'execution_mode'],
  registers: [registry],
});

export const taskDuration = new Histogram({
  name: 'moguls_task_duration_seconds',
  help: 'Agent task execution duration',
  labelNames: ['mogul', 'agent', 'status'],
  registers: [registry],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60, 120, 300],
});

export const activeWorkers = new Gauge({
  name: 'moguls_active_workers',
  help: 'Currently active workers',
  labelNames: ['queue'],
  registers: [registry],
});
