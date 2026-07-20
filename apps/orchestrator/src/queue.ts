import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { env } from './env.js';
export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
export const missionQueue = new Queue(env.MISSION_QUEUE_NAME, {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: 1000,
    removeOnFail: 5000,
  },
});

/** Enqueue governed execution after approval. Idempotent jobId prevents re-runs. */
export async function enqueueExecute(missionId: string, context: { organizationId: string; userId: string }) {
  await missionQueue.add(
    'execute-mission',
    { organizationId: context.organizationId, userId: context.userId, missionId },
    { jobId: `execute-${missionId}` },
  );
}

