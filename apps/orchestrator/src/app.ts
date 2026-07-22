import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { createLogger, registry } from '@moguls/observability';
import { createMissionSchema } from '@moguls/shared-types';
import {
  appendAuditEvent,
  decideApproval,
  getMission,
  getMissionControlSummary,
  insertMissionEvent,
  listAgents,
  listApprovals,
  listMissionEvents,
  listMissions,
  listMoguls,
  listPortfolioProjects,
  updateMissionStatus,
  getMissionUsage,
  transitionMission,
  withTenant,
} from '@moguls/database';
import { submitMission } from './mission-service.js';
import { enqueueExecute } from './queue.js';
import {
  approvalDecisionSchema,
  listApprovalsQuerySchema,
  listMissionEventsQuerySchema,
  listMissionsQuerySchema,
} from './schemas.js';
import { env } from './env.js';
function context(headers: Record<string, unknown>) {
  const organizationId = String(headers['x-organization-id'] ?? '');
  const userId = String(headers['x-user-id'] ?? '');
  if (!organizationId || !userId) throw new Error('x-organization-id and x-user-id headers are required');
  return { organizationId, userId };
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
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
      return { error: errorMessage(error) };
    }
  });
  app.get('/v1/missions', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const query = listMissionsQuerySchema.parse(req.query ?? {});
      const missions = await withTenant(ctx, (client) => listMissions(client, query));
      return { missions };
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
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
      return { error: errorMessage(error) };
    }
  });
  app.get('/v1/missions/:id/events', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const id = (req.params as { id: string }).id;
      const query = listMissionEventsQuerySchema.parse(req.query ?? {});
      const events = await withTenant(ctx, (client) => listMissionEvents(client, id, query.limit));
      return { events };
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  app.get('/v1/projects', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const projects = await withTenant(ctx, (client) => listPortfolioProjects(client));
      return { projects };
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  app.get('/v1/moguls', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const moguls = await withTenant(ctx, (client) => listMoguls(client));
      return { moguls };
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  app.get('/v1/agents', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const agents = await withTenant(ctx, (client) => listAgents(client));
      return { agents };
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  app.get('/v1/approvals', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const query = listApprovalsQuerySchema.parse(req.query ?? {});
      const approvals = await withTenant(ctx, (client) => listApprovals(client, query));
      return { approvals };
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  app.post('/v1/approvals/:id/decision', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const id = (req.params as { id: string }).id;
      const input = approvalDecisionSchema.parse(req.body);
      const result = await withTenant(ctx, async (client) => {
        const approval = await decideApproval(client, id, input.decision, ctx.userId, input.reason);
        if (!approval) return null;
        let missionStatus: string | null = null;
        if (approval.action === 'mission.execute' && approval.mission_id) {
          missionStatus = input.decision === 'approved' ? 'approved' : 'cancelled';
          await updateMissionStatus(client, approval.mission_id, missionStatus);
          if (input.decision === 'approved') {
            await enqueueExecute(approval.mission_id, ctx);
          }
        }
        await insertMissionEvent(client, {
          organizationId: ctx.organizationId,
          missionId: approval.mission_id,
          taskId: approval.task_id,
          eventType: `approval.${input.decision}`,
          message: `Approval ${input.decision}: ${approval.action}`,
          payload: { approvalId: approval.id, action: approval.action, reason: input.reason ?? null },
        });
        await appendAuditEvent(client, {
          organizationId: ctx.organizationId,
          actorType: 'human',
          actorId: ctx.userId,
          action: `approval.${input.decision}`,
          reason: input.reason,
          entityType: 'approval',
          entityId: approval.id,
          missionId: approval.mission_id ?? undefined,
          taskId: approval.task_id ?? undefined,
          result: { action: approval.action, missionStatus },
        });
        return { approval, missionStatus };
      });
      if (!result) {
        reply.code(404);
        return { error: 'Approval not found or already resolved' };
      }
      return result;
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  app.get('/v1/summary', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      return await withTenant(ctx, (client) => getMissionControlSummary(client));
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  // Phase 4: governed mission state controls.
  const stateAction =
    (next: string, eventType: string) =>
    async (req: import('fastify').FastifyRequest, reply: import('fastify').FastifyReply) => {
      try {
        const ctx = context(req.headers as Record<string, unknown>);
        const id = (req.params as { id: string }).id;
        const result = await withTenant(ctx, async (client) => {
          const moved = await transitionMission(client, id, next);
          if (!moved) {
            reply.code(409);
            return { error: `Illegal transition to "${next}" from current state.` };
          }
          await insertMissionEvent(client, {
            organizationId: ctx.organizationId,
            missionId: id,
            eventType,
            message: `Mission state changed to ${next}.`,
          });
          return moved;
        });
        return result;
      } catch (error) {
        reply.code(400);
        return { error: errorMessage(error) };
      }
    };
  app.post('/v1/missions/:id/pause', stateAction('paused', 'mission.paused'));
  app.post('/v1/missions/:id/resume', stateAction('running', 'mission.resumed'));
  app.post('/v1/missions/:id/cancel', stateAction('cancelled', 'mission.cancelled'));
  app.get('/v1/missions/:id/usage', async (req, reply) => {
    try {
      const ctx = context(req.headers as Record<string, unknown>);
      const id = (req.params as { id: string }).id;
      const usage = await withTenant(ctx, (client) => getMissionUsage(client, id));
      return { usage };
    } catch (error) {
      reply.code(400);
      return { error: errorMessage(error) };
    }
  });
  return app;
}
