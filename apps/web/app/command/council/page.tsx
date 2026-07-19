import { ModulePage } from '@/components/module-page';
import { MogulCard } from '@/components/mogul-card';
import { moguls } from '@/lib/moguls';
export default function Page() {
  return (
    <ModulePage
      eyebrow="Executive intelligence"
      title="Moguls Council"
      description="Select specialist Moguls, compare independent assessments, expose conflicts, and let Musa produce one governed decision package."
    >
      <div className="mogul-grid">
        {moguls.map((m) => (
          <MogulCard key={m.slug} {...m} />
        ))}
      </div>
    </ModulePage>
  );
}
