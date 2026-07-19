import '@moguls/config/load-env';
import Fastify from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { z } from 'zod';
import { createLogger } from '@moguls/observability';
const app = Fastify({ loggerInstance: createLogger('ollama-gateway'), bodyLimit: 2_000_000 });
await app.register(rateLimit, { max: 60, timeWindow: '1 minute' });
const upstream = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
const allowed = new Set(
  (process.env.OLLAMA_ALLOWED_MODELS ?? process.env.OLLAMA_DEFAULT_MODEL ?? 'qwen3.5')
    .split(',')
    .map((x) => x.trim()),
);
app.addHook('preHandler', async (req, reply) => {
  if (req.url === '/health') return;
  const token = process.env.OLLAMA_GATEWAY_TOKEN;
  if (!token || req.headers.authorization !== `Bearer ${token}`)
    reply.code(401).send({ error: 'unauthorized' });
});
app.get('/health', async () => {
  try {
    const r = await fetch(`${upstream}/api/tags`);
    return { service: 'ollama-gateway', status: r.ok ? 'ok' : 'degraded', upstream: r.status };
  } catch (error) {
    return {
      service: 'ollama-gateway',
      status: 'degraded',
      error: error instanceof Error ? error.message : String(error),
    };
  }
});
app.get('/api/tags', async (_req, reply) => {
  const r = await fetch(`${upstream}/api/tags`);
  reply.code(r.status).header('content-type', 'application/json');
  return r.text();
});
app.post('/api/chat', async (req, reply) => {
  try {
    const body = z
      .object({
        model: z.string(),
        messages: z.array(z.object({ role: z.string(), content: z.string() })).min(1),
        stream: z.boolean().default(false),
        options: z.record(z.string(), z.unknown()).optional(),
      })
      .parse(req.body);
    if (!allowed.has(body.model)) {
      reply.code(403);
      return { error: 'model not allowlisted' };
    }
    if (body.stream) {
      reply.code(400);
      return { error: 'streaming is disabled through the private gateway foundation' };
    }
    const r = await fetch(`${upstream}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    reply.code(r.status).header('content-type', 'application/json');
    return r.text();
  } catch (error) {
    reply.code(400);
    return { error: error instanceof Error ? error.message : String(error) };
  }
});
await app.listen({ host: process.env.HOST ?? '0.0.0.0', port: Number(process.env.PORT ?? 4300) });
