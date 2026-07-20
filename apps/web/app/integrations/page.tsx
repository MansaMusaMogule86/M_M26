import type { Metadata } from 'next';
import { readProviderDefinitions } from '@/components/empire/data-server';
import { Notice, PageHead, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Integrations — MOGULS OS' };

export default async function IntegrationsPage() {
  const providers = await readProviderDefinitions();

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Platform"
        title="Integrations"
        description="Model provider and gateway connectivity. Every provider ships disconnected in the seed — credentials are required before any routing goes live, and this page never shows a fake connected state."
      />

      {providers === null ? (
        <section className="empty-state">
          <strong>Provider config unreadable</strong>
          <p>config/models/providers.yaml could not be read from this environment.</p>
        </section>
      ) : (
        <div className="ep-provider-grid">
          {providers.map((provider) => {
            const credentialSet = provider.credentialEnv
              ? Boolean(process.env[provider.credentialEnv])
              : false;
            return (
              <article
                className="ep-provider-card"
                key={provider.key}
                aria-label={`Provider: ${provider.key}`}
              >
                <div className="ep-badges">
                  <StatusBadge tone="blocked" label="Disconnected" />
                  {provider.regulatedData ? <span className="mm-chip">regulated data</span> : null}
                </div>
                <h3>{provider.key}</h3>
                <p className="ep-muted" style={{ margin: 0, fontSize: 12, lineHeight: 1.6 }}>
                  Credentials required
                  {provider.credentialEnv ? (
                    <>
                      {' '}
                      — <span className="ep-mono">{provider.credentialEnv}</span> is{' '}
                      <strong style={{ color: credentialSet ? 'var(--green)' : 'var(--red)' }}>
                        {credentialSet ? 'set' : 'missing'}
                      </strong>{' '}
                      in this environment
                    </>
                  ) : null}
                  .
                </p>
              </article>
            );
          })}
        </div>
      )}

      <Notice muted title="Ollama runs locally behind the gateway">
        The Ollama gateway listens on port 4300 inside the platform network and is not exposed to the browser.
        Local inference is available to workers only; regulated data is routed there by policy once the
        gateway token is configured.
      </Notice>
    </div>
  );
}
