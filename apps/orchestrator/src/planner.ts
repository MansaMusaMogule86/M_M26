export type PlannedTask = {
  title: string;
  description: string;
  mogul: string;
  actionKey: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requiresApproval: boolean;
};
export function deterministicPlan(intent: string): PlannedTask[] {
  const text = intent.toLowerCase();
  const tasks: PlannedTask[] = [
    {
      title: 'Clarify mission and success criteria',
      description:
        'Translate founder intent into measurable outcomes, constraints, evidence requirements, and approval gates.',
      mogul: 'musa',
      actionKey: 'mission.plan',
      riskLevel: 'low',
      requiresApproval: false,
    },
  ];
  if (/audit|code|build|repository|deploy|product/.test(text))
    tasks.push({
      title: 'Inspect product and technical system',
      description: 'Review repositories, architecture, issues, tests, security, and deployment state.',
      mogul: 'sankore',
      actionKey: 'repo.read.audit',
      riskLevel: 'low',
      requiresApproval: false,
    });
  if (/growth|sales|customer|marketing|website|conversion/.test(text))
    tasks.push({
      title: 'Assess growth and customer system',
      description: 'Review positioning, funnel, CRM, campaigns, conversion, and revenue attribution.',
      mogul: 'kankou',
      actionKey: 'data.read.growth',
      riskLevel: 'low',
      requiresApproval: false,
    });
  if (/cost|revenue|money|runway|profit|invoice/.test(text))
    tasks.push({
      title: 'Verify commercial impact',
      description: 'Measure revenue, costs, runway, margin, outstanding payments, and payback.',
      mogul: 'niani',
      actionKey: 'data.read.finance',
      riskLevel: 'low',
      requiresApproval: false,
    });
  tasks.push({
    title: 'Evaluate permissions, risk, and approvals',
    description: 'Apply Gbara policies and identify actions that require human approval.',
    mogul: 'gbara',
    actionKey: 'policy.evaluate',
    riskLevel: 'low',
    requiresApproval: false,
  });
  tasks.push({
    title: 'Synthesize governed decision package',
    description: 'Combine assessments, disagreements, evidence, costs, and next actions into one plan.',
    mogul: 'musa',
    actionKey: 'mission.synthesize',
    riskLevel: 'low',
    requiresApproval: false,
  });
  return tasks;
}
