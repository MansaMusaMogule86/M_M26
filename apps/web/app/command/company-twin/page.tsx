import { ModulePage } from '@/components/module-page';
const nodes = [
  'Strategy',
  'Brand',
  'Customers',
  'Revenue',
  'Product',
  'Technology',
  'Operations',
  'Capital',
  'Governance',
  'People',
  'Knowledge',
  'Market',
];
export default function Page() {
  return (
    <ModulePage
      eyebrow="Mansa Command"
      title="Company Twin"
      description="An evidence-based operational model. Every metric must expose its source, confidence, verification state, and freshness."
    >
      <div className="mogul-grid">
        {nodes.map((n) => (
          <article className="mogul-card" key={n}>
            <div className="mogul-glyph">{n[0]}</div>
            <div>
              <strong>{n}</strong>
              <span>Awaiting source</span>
              <p>
                No synthetic live value is shown until a connector or founder confirmation supplies evidence.
              </p>
            </div>
          </article>
        ))}
      </div>
    </ModulePage>
  );
}
