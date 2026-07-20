import type { Metadata } from 'next';
import Link from 'next/link';
import { DefinitionList, PageHead } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Memory — MOGULS OS' };

export default function MemoryPage() {
  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Knowledge"
        title="Memory"
        description="The company knowledge vault: what agents have learned, sourced, and verified across missions. This page reports the vault's actual state — no phantom entries."
        actions={
          <Link className="mm-button" href="/memory/search">
            Search the vault
          </Link>
        }
      />

      <div className="ep-grid-2">
        <section className="panel" aria-labelledby="vault-state-title">
          <h2 className="ep-panel-title" id="vault-state-title">
            Vault state
          </h2>
          <DefinitionList
            rows={[
              {
                term: 'Storage',
                value: (
                  <>
                    <span className="ep-mono">knowledge_items</span> table — provisioned
                  </>
                ),
              },
              { term: 'Indexed items', value: '0 (no writers wired yet)' },
              { term: 'Semantic search', value: 'Deferred — embedding pipeline not yet deployed' },
              { term: 'Keyword search API', value: 'Pending — no knowledge endpoint on the orchestrator' },
            ]}
          />
        </section>

        <section className="panel" aria-labelledby="vault-design-title">
          <h2 className="ep-panel-title" id="vault-design-title">
            How the vault works
          </h2>
          <p className="ep-panel-sub" style={{ marginBottom: 12 }}>
            Research claims land here with sources, retrieval time, evidence, confidence, and an inference
            flag — per the platform&apos;s agent development rules. Items link across Moguls via{' '}
            <span className="ep-mono">knowledge_links</span> once missions begin writing verified outcomes.
          </p>
          <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
            Until the first mission publishes knowledge, the honest state is an empty vault with a working
            search surface — try it at{' '}
            <Link className="ep-text-link" href="/memory/search">
              /memory/search
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
