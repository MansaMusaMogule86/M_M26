import type { Metadata } from 'next';
import Link from 'next/link';
import { DefinitionList, PageHead, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Settings — MOGULS OS' };

/** Mirrors the fallback identity in apps/web/lib/orchestrator.ts (not exported). */
const FALLBACK_ORGANIZATION_ID = '00000000-0000-0000-0000-000000000001';
const FALLBACK_USER_ID = '00000000-0000-0000-0000-000000000001';

const ENV_CHECKLIST: Array<{ key: string; purpose: string }> = [
  { key: 'DATABASE_URL', purpose: 'Platform Postgres (portfolio, registry, ledger)' },
  { key: 'REDIS_URL', purpose: 'Mission queue and worker coordination' },
  { key: 'MOGULS_API_URL', purpose: 'Orchestrator API base for this dashboard' },
  { key: 'DEFAULT_ORGANIZATION_ID', purpose: 'Tenant identity header for API reads' },
  { key: 'DEFAULT_USER_ID', purpose: 'Actor identity header for API reads' },
  { key: 'OPENAI_API_KEY', purpose: 'OpenAI model provider credential' },
  { key: 'ANTHROPIC_API_KEY', purpose: 'Anthropic model provider credential' },
  { key: 'GEMINI_API_KEY', purpose: 'Gemini model provider credential' },
  { key: 'OPENROUTER_API_KEY', purpose: 'OpenRouter model provider credential' },
  { key: 'OLLAMA_GATEWAY_URL', purpose: 'Local Ollama gateway endpoint (:4300)' },
  { key: 'OLLAMA_GATEWAY_TOKEN', purpose: 'Local Ollama gateway credential' },
];

export default function SettingsPage() {
  const organizationId = process.env.DEFAULT_ORGANIZATION_ID ?? FALLBACK_ORGANIZATION_ID;
  const userId = process.env.DEFAULT_USER_ID ?? FALLBACK_USER_ID;

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Platform"
        title="Settings"
        description="Organization identity and environment readiness. Values are never displayed — this page shows presence only."
      />

      <div className="ep-grid-2">
        <section className="panel" aria-labelledby="identity-title">
          <h2 className="ep-panel-title" id="identity-title">
            Organization and profile
          </h2>
          <DefinitionList
            rows={[
              { term: 'Organization', value: 'Mansa Moguls' },
              { term: 'Organization ID', value: <span className="ep-mono">{organizationId}</span> },
              { term: 'Profile', value: 'Mansa — founder' },
              { term: 'User ID', value: <span className="ep-mono">{userId}</span> },
              { term: 'Role', value: 'Owner' },
            ]}
          />
          <p className="ep-panel-sub" style={{ marginTop: 14, marginBottom: 0 }}>
            Governance, policies, and the audit ledger live under{' '}
            <Link className="ep-text-link" href="/governance">
              Gbara Governance
            </Link>{' '}
            and the{' '}
            <Link className="ep-text-link" href="/command/audit">
              Audit surface
            </Link>
            .
          </p>
        </section>

        <section className="panel" aria-labelledby="env-title">
          <h2 className="ep-panel-title" id="env-title">
            Environment checklist
          </h2>
          <p className="ep-panel-sub">
            Which variables the web process can see. Presence only — values are never rendered.
          </p>
          <div className="ep-list">
            {ENV_CHECKLIST.map((entry) => {
              const isSet = Boolean(process.env[entry.key]);
              return (
                <div className="ep-list-row" key={entry.key}>
                  <div className="ep-list-row-main">
                    <strong className="ep-mono">{entry.key}</strong>
                    <small>{entry.purpose}</small>
                  </div>
                  <StatusBadge tone={isSet ? 'ready' : 'blocked'} label={isSet ? 'Set' : 'Missing'} />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
