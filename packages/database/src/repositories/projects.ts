import type { PoolClient } from 'pg';

export async function listProjects(client: PoolClient, companyId?: string) {
  const result = companyId
    ? await client.query('select * from projects where company_id = $1 order by updated_at desc', [companyId])
    : await client.query('select * from projects order by updated_at desc');
  return result.rows;
}

export async function listPortfolioProjects(client: PoolClient) {
  const result = await client.query(
    `select p.id, p.name, p.slug, p.asset_type, p.status, p.objective,
            p.repository_url, p.deployment_url, p.technology_stack,
            p.contract_value, p.currency, p.revenue_received, p.outstanding_amount, p.monthly_cost,
            c.id as company_id, c.name as company_name, c.slug as company_slug
     from projects p
     left join companies c on c.id = p.company_id
     order by p.created_at desc`,
  );
  return result.rows;
}

export async function getProjectTwin(client: PoolClient, projectId: string) {
  const project = await client.query('select * from projects where id = $1', [projectId]);
  const nodes = await client.query(
    'select * from project_twin_nodes where project_id = $1 order by node_type, label',
    [projectId],
  );
  return project.rows[0] ? { project: project.rows[0], nodes: nodes.rows } : null;
}
