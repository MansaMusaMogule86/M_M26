import '@moguls/config/load-env';
import Fastify from 'fastify';
import { createHmac, timingSafeEqual } from 'node:crypto';
const app = Fastify({ logger: true, bodyLimit: 2_000_000 });
function valid(raw: string, signature: string, secret: string) {
  const expected = createHmac('sha256', secret).update(raw).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
app.get('/health', async () => ({ service: 'webhook-gateway', status: 'ok' }));
app.post('/webhooks/:provider', async (req, reply) => {
  const provider = (req.params as { provider: string }).provider;
  const secret = process.env[`WEBHOOK_SECRET_${provider.toUpperCase()}`];
  if (!secret) {
    reply.code(404);
    return { error: 'provider_not_configured' };
  }
  const signature = String(req.headers['x-moguls-signature'] ?? '');
  const raw = JSON.stringify(req.body ?? {});
  if (!valid(raw, signature, secret)) {
    reply.code(401);
    return { error: 'invalid_signature' };
  }
  return { accepted: true, provider, receivedAt: new Date().toISOString() };
});
await app.listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? 4600) });
