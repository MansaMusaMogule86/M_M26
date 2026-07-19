import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { createLogger, registry } from '@moguls/observability';
import { createMissionSchema } from '@moguls/shared-types';
import { getMission, withTenant } from '@moguls/database';
import { submitMission } from './mission-service.js';
import { env } from './env.js';
function context(headers: Record<string, unknown>) {
  const organizationId = String(headers['x-organization-id'] ?? '');
  const userId = String(headers['x-user-id'] ?? '');
  if (!organizationId || !userId) throw new Error('x-organization-id and x-user-id headers are required');
  return { organizationId, userId };
}
export async function buildApp() {
  const app = Fastify({ loggerInstance: createLogger('orchestrator') });
  await app.register(cors, { origin: env.ALLOWED_ORIGINS.split(',') });
  await app.register(rateLimit, { max: 120, timeWindow: '1 minute' });
  app.get('/health', async () => ({ service: 'orchestrator', status: 'ok', time: new Date().toISOString() }));
  app.get('/metrics', async (_req, reply) => {
    reply.header('content-type', registry.contentType);
    return registry.metrics();
  });
  app.post('/v1/missions', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const input = createMissionSchema.parse(req.body);
      const mission = await submitMission(input, ctx);
      reply.code(202);
      return mission;
    } catch (error) {
      req.log.error(error);
      reply.code(400);
      return { error: error instanceof Error ? error.message : String(error) };
    }
  });
  app.get('/v1/missions/:id', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const id = (req.params as { id: string }).id;
      const result = await withTenant(ctx, (client) => getMission(client, id));
      if (!result) {
        reply.code(404);
        return { error: 'Mission not found' };
      }
      return result;
    } catch (error) {
      reply.code(400);
      return { error: error instanceof Error ? error.message : String(error) };
    }
  });
  return app;
}
