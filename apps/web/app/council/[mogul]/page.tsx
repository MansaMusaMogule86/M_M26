import { notFound, redirect } from 'next/navigation';
import { moguls } from '@/lib/moguls';

/** Legacy council route — the Mogul workspace now lives at /moguls/[slug]. */
export default async function Page({ params }: { params: Promise<{ mogul: string }> }) {
  const { mogul } = await params;
  if (!moguls.some((entry) => entry.slug === mogul)) notFound();
  redirect(`/moguls/${mogul}`);
}
