import '@moguls/config/load-env';
import Fastify from 'fastify';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { z } from 'zod';
const app = Fastify({ logger: true });
const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });
const queue = new Queue(process.env.MISSION_QUEUE_NAME ?? 'moguls-missions', { connection: redis });
app.get('/health', async () => ({ service: 'scheduler', status: 'ok' }));
app.post('/schedule', async (req, reply) => {
  try {
    const body = z
      .object({ name: z.string(), runAt: z.iso.datetime(), payload: z.record(z.string(), z.unknown()) })
      .parse(req.body);
    const delay = Math.max(0, new Date(body.runAt).getTime() - Date.now());
    const job = await queue.add(body.name, body.payload, {
      delay,
      jobId: `schedule-${body.name}-${body.runAt}`,
    });
    return { id: job.id, delay };
  } catch (error) {
    reply.code(400);
    return { error: error instanceof Error ? error.message : String(error) };
  }
});
await app.listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? 4500) });
