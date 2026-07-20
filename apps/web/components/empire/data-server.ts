import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/**
 * Server-only config readers (Node.js fs).
 *
 * Import this only from server components/pages. Client components must NOT
 * import this file — use ./data for pure utilities instead.
 */

function configCandidates(...segments: string[]): string[] {
  return [resolve(process.cwd(), '../..', ...segments), resolve(process.cwd(), ...segments)];
}

async function readConfigDir(...segments: string[]): Promise<string[]> {
  for (const candidate of configCandidates(...segments)) {
    try {
      const entries = await readdir(candidate);
      return entries.map((entry) => resolve(candidate, entry));
    } catch {
      // try next candidate
    }
  }
  return [];
}

async function readConfigFile(...segments: string[]): Promise<string | null> {
  for (const candidate of configCandidates(...segments)) {
    try {
      return await readFile(candidate, 'utf8');
    } catch {
      // try next candidate
    }
  }
  return null;
}

function matchField(content: string, field: string): string | undefined {
  const match = content.match(new RegExp(`^${field}:\s*(.+)$`, 'm'));
  return match?.[1]?.trim();
}

export interface WorkflowDefinition {
  key: string;
  name: string;
  executionMode: string | undefined;
  ownerMogul: string | undefined;
  stepCount: number;
}

export async function readWorkflowDefinitions(): Promise<WorkflowDefinition[] | null> {
  const files = (await readConfigDir('config', 'workflows')).filter((file) => file.endsWith('.yaml'));
  if (files.length === 0) return null;
  const definitions: WorkflowDefinition[] = [];
  for (const file of files.sort()) {
    try {
      const content = await readFile(file, 'utf8');
      const fileKey =
        file
          .split(/[\/]/)
          .pop()
          ?.replace(/\.yaml$/, '') ?? 'unknown';
      const stepsSection = content.split(/^steps:/m)[1] ?? '';
      const stepCount = (stepsSection.match(/^\s*-\s*(?:\{|id:\s)/gm) ?? []).length;
      definitions.push({
        key: matchField(content, 'key') ?? fileKey,
        name: matchField(content, 'name') ?? fileKey,
        executionMode: matchField(content, 'execution_mode'),
        ownerMogul: matchField(content, 'ownerMogul'),
        stepCount,
      });
    } catch {
      // skip unreadable file
    }
  }
  return definitions.length > 0 ? definitions : null;
}

export interface TeamDefinition {
  slug: string;
  name: string;
  executionMode: string | undefined;
  status: string | undefined;
}

export async function readTeamDefinitions(mogulSlug: string): Promise<TeamDefinition[]> {
  const files = (await readConfigDir('config', 'teams', mogulSlug)).filter((file) => file.endsWith('.yaml'));
  const teams: TeamDefinition[] = [];
  for (const file of files.sort()) {
    try {
      const content = await readFile(file, 'utf8');
      const fileSlug =
        file
          .split(/[\/]/)
          .pop()
          ?.replace(/\.yaml$/, '') ?? 'unknown';
      teams.push({
        slug: matchField(content, 'slug') ?? fileSlug,
        name: matchField(content, 'name') ?? fileSlug,
        executionMode: matchField(content, 'default_execution_mode'),
        status: matchField(content, 'status'),
      });
    } catch {
      // skip unreadable file
    }
  }
  return teams;
}

export interface PortfolioConfigProject {
  name: string;
  type: string | undefined;
  status: string | undefined;
  assignedMoguls: string[];
  nextMission: string | undefined;
}

export async function readPortfolioConfigProjects(): Promise<PortfolioConfigProject[] | null> {
  const content = await readConfigFile('config', 'portfolio', 'projects.yaml');
  if (!content) return null;
  const blocks = content.split(/^\s*-\s+name:/m).slice(1);
  const projects: PortfolioConfigProject[] = [];
  for (const block of blocks) {
    const name = block.split('\n')[0]?.trim();
    if (!name) continue;
    const mogulsMatch = block.match(/assigned_moguls:\s*\[([^\]]*)\]/);
    projects.push({
      name,
      type: matchField(block, 'type'),
      status: matchField(block, 'status'),
      assignedMoguls: mogulsMatch?.[1]
        ? mogulsMatch[1]
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        : [],
      nextMission: matchField(block, 'next_mission'),
    });
  }
  return projects.length > 0 ? projects : null;
}

export interface ProviderDefinition {
  key: string;
  credentialEnv: string | undefined;
  regulatedData: boolean;
}

export async function readProviderDefinitions(): Promise<ProviderDefinition[] | null> {
  const content = await readConfigFile('config', 'models', 'providers.yaml');
  if (!content) return null;
  const blocks = content.split(/^ {2}(?=\w+:$)/m).slice(1);
  const providers: ProviderDefinition[] = [];
  for (const block of blocks) {
    const key = block.split(':')[0]?.trim();
    if (!key) continue;
    providers.push({
      key,
      credentialEnv: matchField(block, 'credential_env'),
      regulatedData: /regulated_data:\s*true/.test(block),
    });
  }
  return providers.length > 0 ? providers : null;
}
