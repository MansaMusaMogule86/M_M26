import { notFound } from 'next/navigation';
import { ModulePage } from '@/components/module-page';
import { moguls } from '@/lib/moguls';
export default async function Page({ params }: { params: Promise<{ mogul: string }> }) {
  const { mogul } = await params;
  const m = moguls.find((x) => x.slug === mogul);
  if (!m) notFound();
  return (
    <ModulePage eyebrow="Founding Mogul" title={`${m.name} — ${m.role}`} description={m.summary}>
      <section className="empty-state">
        <strong>{m.name} workspace ready</strong>
        <p>Connect native modules, teams, agents, policies, tools, and KPIs for this domain.</p>
      </section>
    </ModulePage>
  );
}
