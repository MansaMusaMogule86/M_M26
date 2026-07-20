import { createMission, insertMissionEvent, withTenant } from '@moguls/database';
import type { CreateMissionInput } from '@moguls/shared-types';
import { missionQueue } from './queue.js';
export async function submitMission(
  input: CreateMissionInput,
  context: { organizationId: string; userId: string },
) {
  const mission = await withTenant(context, async (client) => {
    const created = await createMission(client, {
      ...input,
      organizationId: context.organizationId,
      ownerUserId: context.userId,
    });
    await insertMissionEvent(client, {
      organizationId: context.organizationId,
      missionId: created.id,
      eventType: 'mission.created',
      message: 'Mission created and queued for planning.',
      payload: { executionMode: created.execution_mode, maxCostUsd: created.max_cost_usd },
    });
    return created;
  });
  await missionQueue.add(
    'plan-mission',
    {
      organizationId: context.organizationId,
      userId: context.userId,
      missionId: mission.id,
      intent: input.intent,
    },
    { jobId: `plan-${mission.id}` },
  );
  return mission;
}
