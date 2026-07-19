import '@moguls/config/load-env';
import Fastify from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { z } from 'zod';
import { createLogger } from '@moguls/observability';
import { scanWebsite } from './scanner.js';
const app = Fastify({ loggerInstance: createLogger('browser-worker'), bodyLimit: 1_000_000 });
await app.register(rateLimit, { max: 20, timeWindow: '1 minute' });
app.addHook('preHandler', async (req, reply) => {
  if (req.url === '/health') return;
  const token = process.env.BROWSER_WORKER_TOKEN;
  if (token && req.headers.authorization !== `Bearer ${token}`)
    reply.code(401).send({ error: 'unauthorized' });
});
app.get('/health', async () => ({ service: 'browser-worker', status: 'ok', time: new Date().toISOString() }));
app.post('/scan', async (req, reply) => {
  try {
    const body = z
      .object({
        url: z.url(),
        maxPages: z.number().int().min(1).max(100).default(25),
        consentConfirmed: z.literal(true),
      })
      .parse(req.body);
    return await scanWebsite(body.url, body.maxPages);
  } catch (error) {
    reply.code(400);
    return { error: error instanceof Error ? error.message : String(error) };
  }
});
await app.listen({ host: process.env.HOST ?? '0.0.0.0', port: Number(process.env.PORT ?? 4200) });
