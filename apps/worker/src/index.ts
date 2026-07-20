import '@moguls/config/load-env';
import { Worker } from 'bullmq';
import { insertMissionEvent, withTenant } from '@moguls/database';
import { createLogger, activeWorkers } from '@moguls/observability';
import { connection } from './connection.js';
import { insertPlan } from './planning.js';
import { executeMission } from './execute.js';
const log = createLogger('worker');
const missionQueue = process.env.MISSION_QUEUE_NAME ?? 'moguls-missions';
const worker = new Worker(
  missionQueue,
  async (job) => {
    activeWorkers.labels(missionQueue).inc();
    try {
      if (job.name === 'plan-mission') {
        const { organizationId, userId, missionId, intent } = job.data as Record<string, string | undefined>;
        if (!organizationId || !userId || !missionId || !intent)
          throw new Error('plan-mission job requires organizationId, userId, missionId, and intent');
        return withTenant({ organizationId, userId, serviceRole: true }, async (client) => {
          await client.query(
            "update missions set status='planning',started_at=coalesce(started_at,now()) where id=$1",
            [missionId],
          );
          await insertMissionEvent(client, {
            organizationId,
            missionId,
            eventType: 'mission.planning.started',
            message: 'Mission planning started.',
          });
          const tasks = await insertPlan(client, missionId, intent);
          await insertMissionEvent(client, {
            organizationId,
            missionId,
            eventType: 'mission.plan.created',
            message: `Mission plan created with ${tasks.length} tasks.`,
            payload: { taskCount: tasks.length },
          });
          await client.query("update missions set status='awaiting_approval' where id=$1", [missionId]);
          await client.query(
            `insert into approvals(organization_id,mission_id,action,state,requested_by_type,requested_by_id,required_role,reason,payload) values($1,$2,'mission.execute','pending','system','mission-planner','owner','Review the generated mission plan before live execution.',$3)`,
            [organizationId, missionId, JSON.stringify({ taskCount: tasks.length })],
          );
          await insertMissionEvent(client, {
            organizationId,
            missionId,
            eventType: 'mission.awaiting_approval',
            message: 'Mission is awaiting owner approval before execution.',
            payload: { taskCount: tasks.length },
          });
          return { missionId, taskCount: tasks.length };
        });
      }
      if (job.name === 'execute-mission') {
        const { organizationId, userId, missionId } = job.data as Record<string, string | undefined>;
        if (!organizationId || !userId || !missionId)
          throw new Error('execute-mission job requires organizationId, userId, missionId');
        return withTenant({ organizationId, userId, serviceRole: true }, async (client) =>
          executeMission(client, { organizationId, userId, missionId }),
        );
      }
      return { ignored: true };
    } finally {
      activeWorkers.labels(missionQueue).dec();
    }
  },
  { connection, concurrency: Number(process.env.WORKER_CONCURRENCY ?? 4) },
);
worker.on('completed', (job) => log.info({ jobId: job.id }, 'job completed'));
worker.on('failed', (job, error) => log.error({ jobId: job?.id, error }, 'job failed'));
const shutdown = async () => {
  await worker.close();
  await connection.quit();
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
log.info({ queue: missionQueue }, 'worker started');
