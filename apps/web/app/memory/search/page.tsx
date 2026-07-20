import type { Metadata } from 'next';
import { PageHead, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Memory Search — MOGULS OS' };

export default async function MemorySearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.trim() : '';

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Knowledge"
        title="Search the vault"
        description="Query the company knowledge vault. The search API is pending and the index currently holds zero items — results below always reflect the true index state."
      />

      <section className="panel" aria-label="Knowledge search">
        <form className="ep-search-row" action="/memory/search" method="get" role="search">
          <div className="ep-field">
            <label htmlFor="memory-query">Search query</label>
            <input
              id="memory-query"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search knowledge items…"
              autoComplete="off"
            />
          </div>
          <button type="submit" className="mm-button" style={{ minHeight: 44 }}>
            Search
          </button>
        </form>
      </section>

      {query.length > 0 ? (
        <section className="panel" aria-live="polite" aria-label="Search results">
          <div className="ep-badges" style={{ marginBottom: 12 }}>
            <StatusBadge tone="plain" label="0 results" />
            <span className="ep-muted" style={{ fontSize: 12 }}>
              for &ldquo;{query}&rdquo;
            </span>
          </div>
          <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
            Knowledge search API pending — 0 indexed items. The query was accepted and echoed; once the
            orchestrator exposes a knowledge endpoint, matching items will render here with source,
            confidence, and retrieval time.
          </p>
        </section>
      ) : (
        <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
          Enter a query above to search the vault.
        </p>
      )}
    </div>
  );
}
