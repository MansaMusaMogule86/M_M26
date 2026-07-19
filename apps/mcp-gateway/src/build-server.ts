import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  withTenant,
  listCompanies,
  listProjects,
  getProjectTwin,
  createMission,
  getMission,
} from '@moguls/database';
import { createMissionSchema } from '@moguls/shared-types';
const text = (data: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
  structuredContent: data as Record<string, unknown>,
});
export function buildMcpServer() {
  const server = new McpServer({ name: 'moguls-os', version: '2.0.0' });
  server.registerTool(
    'list_companies',
    {
      title: 'List companies',
      description: 'List companies visible to an organization member.',
      inputSchema: { organizationId: z.uuid(), userId: z.uuid() },
    },
    async ({ organizationId, userId }) =>
      text({ companies: await withTenant({ organizationId, userId }, listCompanies) }),
  );
  server.registerTool(
    'list_projects',
    {
      title: 'List projects',
      description: 'List projects in the current tenant.',
      inputSchema: { organizationId: z.uuid(), userId: z.uuid(), companyId: z.uuid().optional() },
    },
    async ({ organizationId, userId, companyId }) =>
      text({ projects: await withTenant({ organizationId, userId }, (c) => listProjects(c, companyId)) }),
  );
  server.registerTool(
    'get_project_twin',
    {
      title: 'Get Project Twin',
      description: 'Read a project and its operational twin nodes.',
      inputSchema: { organizationId: z.uuid(), userId: z.uuid(), projectId: z.uuid() },
    },
    async ({ organizationId, userId, projectId }) =>
      text({
        projectTwin: await withTenant({ organizationId, userId }, (c) => getProjectTwin(c, projectId)),
      }),
  );
  server.registerTool(
    'get_company_twin',
    {
      title: 'Get Company Twin',
      description: 'Read a company and evidence-based twin nodes and metrics.',
      inputSchema: { organizationId: z.uuid(), userId: z.uuid(), companyId: z.uuid() },
    },
    async ({ organizationId, userId, companyId }) =>
      text(
        await withTenant({ organizationId, userId }, async (c) => {
          const company = await c.query('select * from companies where id=$1', [companyId]);
          const nodes = await c.query(
            'select * from company_twin_nodes where company_id=$1 order by node_type,label',
            [companyId],
          );
          const metrics = await c.query(
            'select * from company_metrics where company_id=$1 order by freshness_at desc',
            [companyId],
          );
          return { company: company.rows[0] ?? null, nodes: nodes.rows, metrics: metrics.rows };
        }),
      ),
  );
  server.registerTool(
    'create_mission',
    {
      title: 'Create mission',
      description: 'Create a governed mission. This does not bypass approval policy.',
      inputSchema: {
        organizationId: z.uuid(),
        userId: z.uuid(),
        companyId: z.uuid(),
        projectId: z.uuid().optional(),
        intent: z.string().min(10),
        executionMode: z
          .enum(['advisory', 'shadow', 'approval_required', 'low_risk_autonomous', 'scheduled_autonomous'])
          .default('advisory'),
        maxCostUsd: z.number().nonnegative().default(10),
      },
    },
    async (input) => {
      const parsed = createMissionSchema.parse(input);
      return text(
        await withTenant({ organizationId: input.organizationId, userId: input.userId }, (c) =>
          createMission(c, { ...parsed, organizationId: input.organizationId, ownerUserId: input.userId }),
        ),
      );
    },
  );
  server.registerTool(
    'get_mission',
    {
      title: 'Get mission',
      description: 'Read mission state and tasks.',
      inputSchema: { organizationId: z.uuid(), userId: z.uuid(), missionId: z.uuid() },
    },
    async ({ organizationId, userId, missionId }) =>
      text({ mission: await withTenant({ organizationId, userId }, (c) => getMission(c, missionId)) }),
  );
  server.registerTool(
    'list_pending_approvals',
    {
      title: 'List approvals',
      description: 'List pending approval requests.',
      inputSchema: { organizationId: z.uuid(), userId: z.uuid() },
    },
    async ({ organizationId, userId }) =>
      text({
        approvals: (
          await withTenant({ organizationId, userId }, (c) =>
            c.query("select * from approvals where state='pending' order by created_at"),
          )
        ).rows,
      }),
  );
  server.registerTool(
    'list_agents',
    {
      title: 'List agents',
      description: 'List governed agents and permissions.',
      inputSchema: { organizationId: z.uuid(), userId: z.uuid(), mogulSlug: z.string().optional() },
    },
    async ({ organizationId, userId, mogulSlug }) =>
      text({
        agents: (
          await withTenant({ organizationId, userId }, (c) =>
            c.query(
              `select a.*,m.slug as mogul_slug,t.name as team_name from agents a join moguls m on m.id=a.mogul_id join teams t on t.id=a.team_id where($1::text is null or m.slug=$1) order by m.slug,a.name`,
              [mogulSlug ?? null],
            ),
          )
        ).rows,
      }),
  );
  server.registerTool(
    'search_knowledge',
    {
      title: 'Search knowledge',
      description: 'Search Knowledge Vault text. Vector search is added after embeddings are configured.',
      inputSchema: {
        organizationId: z.uuid(),
        userId: z.uuid(),
        query: z.string().min(2),
        limit: z.number().int().min(1).max(50).default(10),
      },
    },
    async ({ organizationId, userId, query, limit }) =>
      text({
        items: (
          await withTenant({ organizationId, userId }, (c) =>
            c.query(
              `select id,title,summary,item_type,source_uri,freshness_at from knowledge_items where to_tsvector('english',coalesce(title,'')||' '||coalesce(content,''))@@plainto_tsquery('english',$1) order by freshness_at desc nulls last limit $2`,
              [query, limit],
            ),
          )
        ).rows,
      }),
  );
  server.registerTool(
    'record_outcome',
    {
      title: 'Record outcome',
      description: 'Record the measured outcome of a mission or intervention.',
      inputSchema: {
        organizationId: z.uuid(),
        userId: z.uuid(),
        companyId: z.uuid(),
        projectId: z.uuid().optional(),
        missionId: z.uuid().optional(),
        expected: z.record(z.string(), z.unknown()).default({}),
        actual: z.record(z.string(), z.unknown()).default({}),
        evidence: z.array(z.unknown()).default([]),
      },
    },
    async (x) =>
      text({
        outcome: (
          await withTenant({ organizationId: x.organizationId, userId: x.userId }, (c) =>
            c.query(
              `insert into outcomes(organization_id,company_id,project_id,mission_id,status,expected,actual,evidence,measured_at)values($1,$2,$3,$4,'measured',$5,$6,$7,now())returning *`,
              [
                x.organizationId,
                x.companyId,
                x.projectId ?? null,
                x.missionId ?? null,
                x.expected,
                x.actual,
                JSON.stringify(x.evidence),
              ],
            ),
          )
        ).rows[0],
      }),
  );
  return server;
}
