export type MogulSlug = 'musa' | 'kankou' | 'sankore' | 'griot' | 'dendi' | 'niani' | 'gbara' | 'segou';

export type MogulDefinition = {
  slug: MogulSlug;
  name: string;
  role: string;
  purpose: string;
  teams: readonly string[];
  modules: readonly string[];
};

export const foundingMoguls: readonly MogulDefinition[] = [
  {
    slug: 'musa',
    name: 'Musa',
    role: 'Supreme Strategy and Alignment',
    purpose: 'Turns founder intent into priorities, coordinated plans, and verified decisions.',
    teams: [
      'Strategic Planning',
      'Portfolio Alignment',
      'Decision Intelligence',
      'Scenario Analysis',
      'Mission Control',
      'Executive Synthesis',
    ],
    modules: ['Strategy Map', 'Mission Planner', 'Portfolio Alignment', 'Decision Synthesis'],
  },
  {
    slug: 'kankou',
    name: 'Kankou',
    role: 'Growth, Sales, Acquisition and Partnerships',
    purpose: 'Owns the customer lifecycle from awareness to attributed revenue and retention.',
    teams: [
      'Market Positioning',
      'Demand Generation',
      'Sales Operations',
      'Lifecycle Marketing',
      'Partnerships',
      'Conversion Intelligence',
    ],
    modules: ['CRM', 'Pipelines', 'Campaigns', 'Sequences', 'Attribution'],
  },
  {
    slug: 'sankore',
    name: 'Sankore',
    role: 'Product, Engineering and Architecture',
    purpose: 'Plans, builds, tests, secures, deploys, and maintains software systems.',
    teams: ['Product', 'Architecture', 'Engineering', 'QA', 'DevOps', 'Security Engineering'],
    modules: ['Roadmap', 'PRDs', 'Repositories', 'Issues', 'QA', 'Deployments'],
  },
  {
    slug: 'griot',
    name: 'Griot',
    role: 'Brand, Narrative, Content and Public Relations',
    purpose: 'Protects voice, reputation, narrative, and creative production.',
    teams: [
      'Brand Strategy',
      'Editorial',
      'Social',
      'Public Relations',
      'Creative Production',
      'Reputation Intelligence',
    ],
    modules: ['Brand System', 'Content Studio', 'PR Desk', 'Media Monitor'],
  },
  {
    slug: 'dendi',
    name: 'Dendi',
    role: 'Operations, Delivery and Process',
    purpose: 'Converts strategy into repeatable workflows and controlled execution.',
    teams: [
      'Process Design',
      'Automation',
      'Client Delivery',
      'Resource Planning',
      'Quality Control',
      'Operational Intelligence',
    ],
    modules: ['Workflow Builder', 'SOP Library', 'SLA Monitor', 'Exception Queue'],
  },
  {
    slug: 'niani',
    name: 'Niani',
    role: 'Capital, Finance and Commercial Intelligence',
    purpose: 'Tracks revenue, cost, runway, pricing, margin, forecasts, and capital allocation.',
    teams: ['Finance', 'Revenue Operations', 'Treasury', 'Pricing', 'Forecasting', 'Capital Allocation'],
    modules: ['Revenue Console', 'Runway', 'Forecasts', 'Invoices', 'Project Profitability'],
  },
  {
    slug: 'gbara',
    name: 'Gbara',
    role: 'Governance, Legal, Security, Compliance and IP',
    purpose: 'Controls permissions, approvals, risk, security, contracts, and audit evidence.',
    teams: ['Legal', 'Compliance', 'Security', 'Data Governance', 'Intellectual Property', 'Audit'],
    modules: ['Policy Center', 'Approval Engine', 'Risk Register', 'Contract Vault', 'Gbara Ledger'],
  },
  {
    slug: 'segou',
    name: 'Segou',
    role: 'People, AI Workforce, Skills and Culture',
    purpose: 'Manages humans and AI workers, capacity, skills, onboarding, and performance.',
    teams: ['Human Resources', 'AI Workforce', 'Recruiting', 'Learning', 'Performance', 'Culture'],
    modules: ['People', 'Agent Registry', 'Skills Matrix', 'Capacity', 'Training'],
  },
] as const;

export function getMogul(slug: MogulSlug): MogulDefinition {
  const mogul = foundingMoguls.find((entry) => entry.slug === slug);
  if (!mogul) throw new Error(`Unknown Mogul: ${slug}`);
  return mogul;
}
