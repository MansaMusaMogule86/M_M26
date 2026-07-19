import '@moguls/config/load-env';
import Fastify from 'fastify';
import { z } from 'zod';
const app = Fastify({ logger: true });
app.get('/health', async () => ({ service: 'notification-worker', status: 'ok' }));
app.post('/draft', async (req, reply) => {
  try {
    const body = z
      .object({
        channel: z.enum(['in_app', 'email', 'sms', 'whatsapp', 'webhook']),
        recipient: z.string(),
        subject: z.string().optional(),
        body: z.string(),
        approved: z.boolean().default(false),
      })
      .parse(req.body);
    if (body.channel !== 'in_app' && !body.approved) {
      reply.code(202);
      return { status: 'awaiting_approval', draft: body };
    }
    return { status: 'queued', messageId: crypto.randomUUID() };
  } catch (error) {
    reply.code(400);
    return { error: error instanceof Error ? error.message : String(error) };
  }
});
await app.listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? 4700) });
