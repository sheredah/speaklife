import { ALL_SITUATIONS } from '@/content/registry';
import SituationDetailClient from './SituationDetailClient';

export function generateStaticParams() {
  return ALL_SITUATIONS.map((s) => ({ slug: s.slug }));
}

export default function SituationDetailPage() {
  return <SituationDetailClient />;
}
