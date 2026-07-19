import type { PoolClient } from '@moguls/database';
export type TaskSeed = {
  title: string;
  description: string;
  mogul: string;
  actionKey: string;
  riskLevel: string;
  requiresApproval: boolean;
};
export function plan(intent: string): TaskSeed[] {
  const text = intent.toLowerCase();
  const x: TaskSeed[] = [
    {
      title: 'Clarify mission',
      description: 'Define measurable outcome and constraints.',
      mogul: 'musa',
      actionKey: 'mission.plan',
      riskLevel: 'low',
      requiresApproval: false,
    },
  ];
  if (/audit|build|code|repository|product|deploy/.test(text))
    x.push({
      title: 'Technical assessment',
      description: 'Inspect product, code, architecture, tests, security, and deployment state.',
      mogul: 'sankore',
      actionKey: 'repo.read.audit',
      riskLevel: 'low',
      requiresApproval: false,
    });
  if (/website|growth|sales|marketing|customer/.test(text))
    x.push({
      title: 'Growth assessment',
      description: 'Inspect positioning, customer journey, funnel, pipeline, and attribution.',
      mogul: 'kankou',
      actionKey: 'data.read.growth',
      riskLevel: 'low',
      requiresApproval: false,
    });
  x.push(
    {
      title: 'Governance review',
      description: 'Apply permissions and approval policy.',
      mogul: 'gbara',
      actionKey: 'policy.evaluate',
      riskLevel: 'low',
      requiresApproval: false,
    },
    {
      title: 'Executive synthesis',
      description: 'Create final recommendation and execution proposal.',
      mogul: 'musa',
      actionKey: 'mission.synthesize',
      riskLevel: 'low',
      requiresApproval: false,
    },
  );
  return x;
}
export async function insertPlan(client: PoolClient, missionId: string, intent: string) {
  const tasks = plan(intent);
  await client.query(
    `insert into mission_plans(organization_id,mission_id,version,rationale,plan) select organization_id,id,1,$2,$3 from missions where id=$1 on conflict(mission_id,version)do nothing`,
    [
      missionId,
      'Deterministic bootstrap plan. Replace or enrich through Musa model routing when provider credentials are configured.',
      JSON.stringify({ tasks }),
    ],
  );
  for (const task of tasks) {
    await client.query(
      `insert into mission_tasks(organization_id,mission_id,owner_mogul_id,title,description,risk_level,requires_approval,action_key,status) select m.organization_id,m.id,mg.id,$2,$3,$4,$5,$6,'ready' from missions m left join moguls mg on mg.organization_id=m.organization_id and mg.slug=$7 where m.id=$1`,
      [
        missionId,
        task.title,
        task.description,
        task.riskLevel,
        task.requiresApproval,
        task.actionKey,
        task.mogul,
      ],
    );
  }
  return tasks;
}
