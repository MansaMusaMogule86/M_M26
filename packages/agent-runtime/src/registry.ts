import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import YAML from 'yaml';
import { agentManifestSchema, type AgentManifest } from '@moguls/shared-types';

export class AgentRegistry {
  private readonly agents = new Map<string, AgentManifest>();

  register(manifest: AgentManifest) {
    const parsed = agentManifestSchema.parse(manifest);
    this.agents.set(parsed.id, parsed);
    return parsed;
  }

  get(id: string) {
    return this.agents.get(id) ?? null;
  }

  list(ownerMogul?: string) {
    const agents = [...this.agents.values()];
    return ownerMogul ? agents.filter((agent) => agent.ownerMogul === ownerMogul) : agents;
  }

  async loadDirectory(directory: string) {
    const files = (await readdir(directory)).filter(
      (name) => name.endsWith('.yaml') || name.endsWith('.yml'),
    );
    for (const file of files) {
      const raw = await readFile(join(directory, file), 'utf8');
      this.register(YAML.parse(raw));
    }
    return this.list();
  }
}
