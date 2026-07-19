import '@moguls/config/load-env';
import Fastify from 'fastify';
import { z } from 'zod';
import { createHash } from 'node:crypto';
const app = Fastify({ logger: true });
app.get('/health', async () => ({
  service: 'research-worker',
  status: 'ok',
  time: new Date().toISOString(),
}));
app.post('/extract', async (req, reply) => {
  try {
    const body = z
      .object({ url: z.url(), title: z.string().default(''), text: z.string().max(500000) })
      .parse(req.body);
    return {
      url: body.url,
      title: body.title,
      retrievedAt: new Date().toISOString(),
      contentHash: createHash('sha256').update(body.text).digest('hex'),
      excerpt: body.text.slice(0, 2000),
    };
  } catch (error) {
    reply.code(400);
    return { error: error instanceof Error ? error.message : String(error) };
  }
});
await app.listen({ host: process.env.HOST ?? '0.0.0.0', port: Number(process.env.PORT ?? 4400) });
