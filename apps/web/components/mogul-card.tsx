import Link from 'next/link';
export function MogulCard({
  slug,
  name,
  role,
  summary,
}: {
  slug: string;
  name: string;
  role: string;
  summary: string;
}) {
  return (
    <Link href={`/council/${slug}`} className="mogul-card">
      <div className="mogul-glyph">{name.slice(0, 1)}</div>
      <div>
        <strong>{name}</strong>
        <span>{role}</span>
        <p>{summary}</p>
      </div>
    </Link>
  );
}
