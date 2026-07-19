import { createMission, withTenant } from '@moguls/database';
import type { CreateMissionInput } from '@moguls/shared-types';
import { missionQueue } from './queue.js';
export async function submitMission(
  input: CreateMissionInput,
  context: { organizationId: string; userId: string },
) {
  const mission = await withTenant(context, (client) =>
    createMission(client, { ...input, organizationId: context.organizationId, ownerUserId: context.userId }),
  );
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
