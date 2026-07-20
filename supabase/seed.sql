insert into app_users (id, external_auth_id, email, display_name)
values ('00000000-0000-0000-0000-000000000001', 'local-founder', 'founder@mansamoguls.local', 'Mansa')
on conflict (id) do nothing;

insert into organizations (id, name, slug)
values ('00000000-0000-0000-0000-000000000001', 'Mansa Moguls', 'mansa-moguls')
on conflict (id) do nothing;

insert into organization_members (organization_id, user_id, role, status)
values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'owner', 'active')
on conflict do nothing;

insert into companies (id, organization_id, name, slug, website_url, industry, status, description, created_by)
values
('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'MOGULS OS', 'moguls-os', null, 'AI infrastructure', 'active', 'The operating system for AI companies.', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', 'NightOps OS', 'nightops-os', null, 'Hospitality technology', 'active', 'Nightlife and venue operations platform.', '00000000-0000-0000-0000-000000000001')
on conflict (id) do nothing;

insert into projects (id, organization_id, company_id, name, slug, asset_type, objective, status, technology_stack, created_by)
values
('00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', 'MOGULS OS Platform', 'moguls-os-platform', 'venture', 'Build the governed operating system for AI companies.', 'active', '["Next.js","TypeScript","PostgreSQL","Redis","MCP","Ollama"]', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000102', 'NightOps OS Platform', 'nightops-os-platform', 'venture', 'Build and monetize the nightlife operating platform.', 'active', '["Next.js","Supabase"]', '00000000-0000-0000-0000-000000000001')
on conflict (id) do nothing;

with seed(slug,name,role,purpose,modules,metrics) as (
values
('musa','Musa','Supreme Strategy and Alignment','Transforms founder intent into priorities, selects Moguls, resolves conflicts, and synthesizes decisions.','["Strategy Map","Mission Planner","Decision Synthesis"]'::jsonb,'["Mission clarity","Outcome alignment"]'::jsonb),
('kankou','Kankou','Growth, Sales, Acquisition and Partnerships','Owns the customer lifecycle from awareness to revenue and retention.','["CRM","Pipelines","Campaigns","Attribution"]'::jsonb,'["Pipeline","CAC","LTV","Retention"]'::jsonb),
('sankore','Sankore','Product, Engineering and Architecture','Plans, builds, tests, secures, deploys, and maintains products.','["Roadmap","Repositories","Issues","QA","Deployments"]'::jsonb,'["Lead time","Build success","Defect escape"]'::jsonb),
('griot','Griot','Brand, Narrative, Content and PR','Maintains voice, reputation, narrative, and creative output.','["Brand System","Content Studio","PR Desk"]'::jsonb,'["Brand consistency","Content performance"]'::jsonb),
('dendi','Dendi','Operations, Delivery and Process','Converts strategy into repeatable workflows and coordinates execution.','["Workflow Builder","SOP Library","SLA Monitor"]'::jsonb,'["Cycle time","Automation rate","SLA compliance"]'::jsonb),
('niani','Niani','Capital, Finance and Commercial Intelligence','Tracks revenue, costs, runway, pricing, profitability, and capital allocation.','["Revenue Console","Runway","Forecasts","Project Profitability"]'::jsonb,'["Forecast accuracy","Gross margin","Runway"]'::jsonb),
('gbara','Gbara','Governance, Legal, Security, Compliance and IP','Defines permissions, approvals, risk controls, legal obligations, and audit evidence.','["Policy Center","Approval Engine","Risk Register","Gbara Ledger"]'::jsonb,'["Policy coverage","Audit completeness"]'::jsonb),
('segou','Segou','People, AI Workforce, Skills and Culture','Manages humans and AI workers, skills, capacity, training, and performance.','["People","Agent Registry","Skills Matrix","Capacity"]'::jsonb,'["Capacity utilization","Agent reliability"]'::jsonb)
)
insert into moguls (organization_id, slug, name, role, purpose, native_modules, success_metrics)
select '00000000-0000-0000-0000-000000000001', slug, name, role, purpose, modules, metrics from seed
on conflict (organization_id, slug) do update set name=excluded.name, role=excluded.role, purpose=excluded.purpose, native_modules=excluded.native_modules, success_metrics=excluded.success_metrics;

-- Six teams per founding Mogul.
with team_seed(mogul_slug, team_name, purpose) as (
values
('musa','Strategic Planning','Mission and strategic-plan design'),('musa','Portfolio Alignment','Cross-company priority alignment'),('musa','Decision Intelligence','Decision evidence and trade-offs'),('musa','Scenario Analysis','Scenario construction and comparison'),('musa','Mission Control','Execution oversight'),('musa','Executive Synthesis','Final council synthesis'),
('kankou','Market Positioning','Market and category positioning'),('kankou','Demand Generation','Acquisition campaigns'),('kankou','Sales Operations','Pipelines and deal execution'),('kankou','Lifecycle Marketing','Retention and nurture'),('kankou','Partnerships','Partnership development'),('kankou','Conversion Intelligence','Funnel analysis'),
('sankore','Product','Roadmaps and requirements'),('sankore','Architecture','System architecture'),('sankore','Engineering','Implementation'),('sankore','QA','Testing and verification'),('sankore','DevOps','Infrastructure and deployment'),('sankore','Security Engineering','Secure development'),
('griot','Brand Strategy','Brand identity and positioning'),('griot','Editorial','Written content'),('griot','Social','Social distribution'),('griot','Public Relations','Media and public narrative'),('griot','Creative Production','Visual and multimedia assets'),('griot','Reputation Intelligence','Mention and sentiment monitoring'),
('dendi','Process Design','Process mapping'),('dendi','Automation','Workflow automation'),('dendi','Client Delivery','Service delivery'),('dendi','Resource Planning','Capacity and allocation'),('dendi','Quality Control','Operational quality'),('dendi','Operational Intelligence','Bottleneck detection'),
('niani','Finance','Financial records and reporting'),('niani','Revenue Operations','Billing and collections'),('niani','Treasury','Cash and runway'),('niani','Pricing','Pricing intelligence'),('niani','Forecasting','Scenario and forecast models'),('niani','Capital Allocation','Portfolio investment decisions'),
('gbara','Legal','Contracts and legal obligations'),('gbara','Compliance','Compliance controls'),('gbara','Security','Security governance'),('gbara','Data Governance','Data policy and privacy'),('gbara','Intellectual Property','IP records and protections'),('gbara','Audit','Evidence and audit trails'),
('segou','Human Resources','People operations'),('segou','AI Workforce','Agent workforce management'),('segou','Recruiting','Role and talent acquisition'),('segou','Learning','Training and skills'),('segou','Performance','Performance systems'),('segou','Culture','Culture and collaboration')
)
insert into teams (organization_id, mogul_id, name, purpose)
select '00000000-0000-0000-0000-000000000001', m.id, t.team_name, t.purpose
from team_seed t join moguls m on m.slug=t.mogul_slug and m.organization_id='00000000-0000-0000-0000-000000000001'
on conflict (mogul_id, name) do nothing;

-- Two serious agents per Mogul to start. Expand only after real workloads justify it.
with agent_seed(mogul_slug,team_name,agent_key,name,agent_type,purpose,cost_limit,kpis) as (
values
('musa','Strategic Planning','musa-mission-planner','Mission Planner','planner','Decomposes founder intent into a governed mission plan.',3.00,'["Plan acceptance","Planning latency"]'::jsonb),
('musa','Executive Synthesis','musa-strategic-synthesizer','Strategic Synthesizer','planner','Combines Mogul assessments into one decision package.',3.00,'["Synthesis quality","Conflict resolution"]'::jsonb),
('kankou','Market Positioning','kankou-market-analyst','Market Analyst','researcher','Analyzes markets, segments, competitors, and positioning.',2.00,'["Evidence coverage","Opportunity quality"]'::jsonb),
('kankou','Conversion Intelligence','kankou-conversion-auditor','Conversion Auditor','auditor','Audits websites and funnels for conversion friction.',2.00,'["Findings verified","Conversion uplift"]'::jsonb),
('sankore','Architecture','sankore-product-architect','Product Architect','planner','Designs product and system architecture.',4.00,'["Architecture acceptance","Rework rate"]'::jsonb),
('sankore','Engineering','sankore-repository-auditor','Repository Auditor','auditor','Inspects repositories, tests, dependencies, security, and delivery risks.',4.00,'["Defects found","False positive rate"]'::jsonb),
('griot','Editorial','griot-editorial-director','Editorial Director','communicator','Creates and reviews company content in the approved voice.',2.00,'["Approval rate","Brand consistency"]'::jsonb),
('griot','Reputation Intelligence','griot-reputation-watcher','Reputation Watcher','researcher','Tracks public narrative, mentions, and sentiment.',2.00,'["Signal freshness","Relevant alerts"]'::jsonb),
('dendi','Process Design','dendi-process-architect','Process Architect','planner','Turns outcomes into repeatable workflows and SOPs.',2.50,'["Cycle time reduction","Automation rate"]'::jsonb),
('dendi','Operational Intelligence','dendi-bottleneck-detector','Bottleneck Detector','auditor','Detects blocked work, handoff delays, and SLA risk.',2.00,'["Bottlenecks resolved","SLA improvement"]'::jsonb),
('niani','Forecasting','niani-financial-analyst','Financial Analyst','specialist','Builds verified forecasts and scenario models.',3.00,'["Forecast accuracy","Data verification"]'::jsonb),
('niani','Capital Allocation','niani-portfolio-controller','Portfolio Controller','reviewer','Compares project value, cost, margin, and capital priority.',3.00,'["Capital efficiency","Margin improvement"]'::jsonb),
('gbara','Security','gbara-security-reviewer','Security Reviewer','auditor','Reviews permissions, secrets, data flow, and production risk.',3.00,'["Critical findings","Remediation closure"]'::jsonb),
('gbara','Audit','gbara-policy-controller','Policy Controller','reviewer','Evaluates actions against permissions and approval policies.',2.00,'["Policy coverage","Unauthorized actions blocked"]'::jsonb),
('segou','AI Workforce','segou-agent-operator','Agent Workforce Operator','operator','Manages agent registry, capacity, permissions, and reliability.',2.00,'["Agent availability","Capacity utilization"]'::jsonb),
('segou','Learning','segou-skills-coach','Skills Coach','specialist','Identifies skill gaps and assigns training to humans and agents.',2.00,'["Skill coverage","Training completion"]'::jsonb)
)
insert into agents (organization_id, team_id, mogul_id, agent_key, name, agent_type, purpose, cost_limit_usd_per_run, kpis)
select '00000000-0000-0000-0000-000000000001', t.id, m.id, a.agent_key, a.name, a.agent_type, a.purpose, a.cost_limit, a.kpis
from agent_seed a
join moguls m on m.slug=a.mogul_slug and m.organization_id='00000000-0000-0000-0000-000000000001'
join teams t on t.mogul_id=m.id and t.name=a.team_name
on conflict (organization_id, agent_key) do nothing;

insert into model_providers (organization_id, provider_key, display_name, status, base_url, supports_regulated_data)
values
('00000000-0000-0000-0000-000000000001','openai','OpenAI','disconnected','https://api.openai.com/v1',false),
('00000000-0000-0000-0000-000000000001','anthropic','Anthropic','disconnected','https://api.anthropic.com',false),
('00000000-0000-0000-0000-000000000001','gemini','Google Gemini','disconnected','https://generativelanguage.googleapis.com/v1beta',false),
('00000000-0000-0000-0000-000000000001','openrouter','OpenRouter','disconnected','https://openrouter.ai/api/v1',false),
('00000000-0000-0000-0000-000000000001','ollama','Ollama Private','disconnected','http://localhost:4300',true)
on conflict (organization_id, provider_key) do nothing;

insert into policies (organization_id, name, description, action_pattern, effect, priority)
values
('00000000-0000-0000-0000-000000000001','Default deny','Actions not explicitly allowed are denied.','*','deny',1000),
('00000000-0000-0000-0000-000000000001','Read internal data','Low-risk internal reads are allowed.','data.read.*','allow',100),
('00000000-0000-0000-0000-000000000001','Feature branch writes','Sankore agents may write to approved feature branches.','repo.write.feature_branch','allow',100),
('00000000-0000-0000-0000-000000000001','Production deployment approval','Production deployment always requires approval.','deployment.production','require_approval',10),
('00000000-0000-0000-0000-000000000001','External publication approval','External publication always requires approval.','content.publish.external','require_approval',10),
('00000000-0000-0000-0000-000000000001','Data deletion approval','Data deletion always requires approval.','data.delete.*','require_approval',10),
('00000000-0000-0000-0000-000000000001','Financial transfer approval','Financial transfers always require approval.','finance.transfer.*','require_approval',10)
on conflict do nothing;


-- Additional production-oriented founding agents.
with agent_seed(mogul_slug,team_name,agent_key,name,agent_type,purpose,cost_limit,kpis) as (
values
('musa','Portfolio Alignment','musa-portfolio-prioritizer','Portfolio Prioritizer','reviewer','Ranks companies and projects by strategy, value, urgency, risk, and effort.',3.00,'[]'::jsonb),
('musa','Scenario Analysis','musa-scenario-analyst','Scenario Analyst','specialist','Builds base, upside, downside, and stress scenarios with explicit assumptions.',3.00,'[]'::jsonb),
('kankou','Sales Operations','kankou-crm-operator','CRM Operator','operator','Maintains contacts, companies, opportunities, activities, and pipeline hygiene.',3.00,'[]'::jsonb),
('kankou','Demand Generation','kankou-campaign-planner','Campaign Planner','planner','Creates governed acquisition campaigns, experiments, budgets, and attribution plans.',3.00,'[]'::jsonb),
('sankore','Engineering','sankore-implementation-agent','Implementation Agent','builder','Implements approved changes on feature branches and opens reviewable pull requests.',3.00,'[]'::jsonb),
('sankore','QA','sankore-release-reviewer','QA and Release Reviewer','reviewer','Runs release gates, tests, security checks, and preview validation.',3.00,'[]'::jsonb),
('griot','Brand Strategy','griot-brand-strategist','Brand Strategist','planner','Maintains positioning, voice, identity, claims, and audience guidance.',3.00,'[]'::jsonb),
('griot','Public Relations','griot-campaign-narrator','Campaign Narrator','communicator','Builds launch narratives, press materials, founder messaging, and crisis drafts.',3.00,'[]'::jsonb),
('dendi','Automation','dendi-workflow-operator','Workflow Operator','operator','Runs and monitors approved workflows, retries, fallbacks, and compensating actions.',3.00,'[]'::jsonb),
('dendi','Client Delivery','dendi-delivery-controller','Delivery Controller','operator','Tracks service commitments, milestones, handoffs, SLAs, and exceptions.',3.00,'[]'::jsonb),
('niani','Revenue Operations','niani-revenue-controller','Revenue Controller','specialist','Tracks invoices, collections, recurring revenue, outstanding amounts, and attribution.',3.00,'[]'::jsonb),
('niani','Finance','niani-cost-analyst','Cost Analyst','specialist','Attributes model, infrastructure, human, vendor, and project costs to outcomes.',3.00,'[]'::jsonb),
('gbara','Legal','gbara-contract-analyst','Contract Analyst','auditor','Extracts obligations, deadlines, value, restrictions, risks, and approval requirements.',3.00,'[]'::jsonb),
('gbara','Compliance','gbara-risk-controller','Risk Controller','reviewer','Maintains risk registers, controls, evidence, residual risk, and remediation status.',3.00,'[]'::jsonb),
('segou','Performance','segou-capacity-planner','Capacity Planner','planner','Balances human and agent capacity across companies, projects, and missions.',3.00,'[]'::jsonb),
('segou','Human Resources','segou-onboarding-coordinator','Onboarding Coordinator','operator','Creates governed onboarding plans for employees, contractors, clients, and agents.',3.00,'[]'::jsonb)
)
insert into agents (organization_id, team_id, mogul_id, agent_key, name, agent_type, purpose, cost_limit_usd_per_run, kpis)
select '00000000-0000-0000-0000-000000000001', t.id, m.id, a.agent_key, a.name, a.agent_type, a.purpose, a.cost_limit, a.kpis
from agent_seed a
join moguls m on m.slug=a.mogul_slug and m.organization_id='00000000-0000-0000-0000-000000000001'
join teams t on t.mogul_id=m.id and t.name=a.team_name
on conflict (organization_id, agent_key) do nothing;


-- [DEMO] Portfolio companies and projects for the mission-control UI (see config/portfolio/projects.yaml).
-- Every row below is demo data: descriptions carry the '[DEMO] ' prefix and metadata is {"demo": true}.
insert into companies (id, organization_id, name, slug, website_url, industry, status, description, metadata, created_by)
values
('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', 'Mirak Group Digital Ecosystem', 'mirak-group-digital-ecosystem', null, 'Retail and e-commerce', 'active', '[DEMO] Client digital ecosystem spanning storefront, content, and operations.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000001', 'Dalila Private Office', 'dalila-private-office', null, 'Concierge and lifestyle services', 'active', '[DEMO] Private office and concierge service for high-touch clients.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000105', '00000000-0000-0000-0000-000000000001', 'Dubai À La Carte', 'dubai-a-la-carte', null, 'Food and beverage', 'draft', '[DEMO] Curated dining and culinary experience venture in Dubai.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000106', '00000000-0000-0000-0000-000000000001', 'Zayna World', 'zayna-world', null, 'Fashion and lifestyle', 'draft', '[DEMO] Lifestyle brand venture in early planning.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000107', '00000000-0000-0000-0000-000000000001', 'RIT Employer Relations', 'rit-employer-relations', null, 'Education technology', 'active', '[DEMO] Employer relations CRM for the RIT Dubai careers office.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000108', '00000000-0000-0000-0000-000000000001', 'FlowCap', 'flowcap', null, 'Financial technology', 'draft', '[DEMO] Capital flow tracking and cash management venture.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000109', '00000000-0000-0000-0000-000000000001', 'OUMIX', 'oumix', null, 'Mobility and luxury rentals', 'draft', '[DEMO] Luxury rental car booking venture.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000110', '00000000-0000-0000-0000-000000000001', 'Interactive Capital', 'interactive-capital', null, 'Financial services', 'draft', '[DEMO] Internal capital markets research and tooling initiative.', '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000111', '00000000-0000-0000-0000-000000000001', 'Falconcrest Intelligence', 'falconcrest-intelligence', null, 'Intelligence and security', 'draft', '[DEMO] Internal intelligence and research platform initiative.', '{"demo": true}', '00000000-0000-0000-0000-000000000001')
on conflict (id) do nothing;

insert into projects (id, organization_id, company_id, name, slug, asset_type, objective, status, technology_stack, contract_value, revenue_received, outstanding_amount, monthly_cost, metadata, created_by)
values
('00000000-0000-0000-0000-000000001003', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000103', 'Mirak Group Digital Ecosystem', 'mirak-group-digital-ecosystem', 'client', '[DEMO] Compare the live experience with the intended product architecture.', 'active', '["WordPress","PHP","MySQL","Cloudflare"]', 48000, 24000, 24000, 350, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001004', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000104', 'Dalila Private Office', 'dalila-private-office', 'client', '[DEMO] Deliver the private office web presence and client intake flow.', 'active', '["Next.js","TypeScript","Supabase","Tailwind CSS"]', 36000, 36000, 0, 250, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001005', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000105', 'Dubai À La Carte', 'dubai-a-la-carte', 'venture', '[DEMO] Plan the curated dining experience platform and booking flow.', 'planning', '["Next.js","TypeScript","Stripe","Supabase"]', 0, 0, 0, 75, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001006', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000106', 'Zayna World', 'zayna-world', 'venture', '[DEMO] Plan the lifestyle brand storefront and content engine.', 'planning', '["Next.js","Shopify","Tailwind CSS"]', 0, 0, 0, 60, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001007', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000107', 'RIT Employer Relations', 'rit-employer-relations', 'client', '[DEMO] Operate the employer relations CRM and outreach pipeline.', 'active', '["Next.js","TypeScript","Supabase","PostgreSQL"]', 18000, 9000, 9000, 200, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001008', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000108', 'FlowCap', 'flowcap', 'venture', '[DEMO] Plan capital flow tracking, forecasting, and cash alerts.', 'planning', '["Next.js","TypeScript","PostgreSQL","Redis"]', 0, 0, 0, 90, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001009', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000109', 'OUMIX', 'oumix', 'venture', '[DEMO] Plan the luxury rental car catalog, booking, and payments.', 'planning', '["Next.js","TypeScript","Stripe","Supabase"]', 0, 0, 0, 80, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001010', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000110', 'Interactive Capital', 'interactive-capital', 'internal', '[DEMO] Build internal capital markets research tooling.', 'planning', '["Next.js","TypeScript","PostgreSQL","Redis"]', 0, 0, 0, 120, '{"demo": true}', '00000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000001011', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000111', 'Falconcrest Intelligence', 'falconcrest-intelligence', 'internal', '[DEMO] Build the internal intelligence collection and analysis platform.', 'planning', '["Python","FastAPI","PostgreSQL","Next.js"]', 0, 0, 0, 110, '{"demo": true}', '00000000-0000-0000-0000-000000000001')
on conflict (id) do nothing;
