export const moguls = [
  {
    slug: 'musa',
    name: 'Musa',
    role: 'Strategy and Alignment',
    summary: 'Plans missions, aligns the portfolio, and synthesizes council decisions.',
    glyph: 'Mu',
    href: '/council/musa',
  },
  {
    slug: 'kankou',
    name: 'Kankou',
    role: 'Growth and Revenue',
    summary: 'Owns CRM, acquisition, partnerships, pipelines, campaigns, and attribution.',
    glyph: 'Ka',
    href: '/council/kankou',
  },
  {
    slug: 'sankore',
    name: 'Sankore',
    role: 'Product and Engineering',
    summary: 'Owns products, architecture, repositories, QA, security, and deployments.',
    glyph: 'Sa',
    href: '/council/sankore',
  },
  {
    slug: 'griot',
    name: 'Griot',
    role: 'Narrative and Communications',
    summary: 'Owns brand, content, public relations, creative production, and reputation.',
    glyph: 'Gr',
    href: '/council/griot',
  },
  {
    slug: 'dendi',
    name: 'Dendi',
    role: 'Operations and Process',
    summary: 'Owns workflows, delivery, SOPs, SLAs, resource planning, and quality.',
    glyph: 'De',
    href: '/council/dendi',
  },
  {
    slug: 'niani',
    name: 'Niani',
    role: 'Capital and Finance',
    summary: 'Owns revenue, cost, runway, pricing, forecasting, invoices, and profitability.',
    glyph: 'Ni',
    href: '/council/niani',
  },
  {
    slug: 'gbara',
    name: 'Gbara',
    role: 'Governance and Security',
    summary: 'Owns policies, permissions, approvals, risk, contracts, security, and audit.',
    glyph: 'Gb',
    href: '/council/gbara',
  },
  {
    slug: 'segou',
    name: 'Segou',
    role: 'People and AI Workforce',
    summary: 'Owns humans, agents, skills, capacity, training, performance, and culture.',
    glyph: 'Se',
    href: '/council/segou',
  },
] as const;

export type Mogul = (typeof moguls)[number];
export type MogulSlug = Mogul['slug'];
