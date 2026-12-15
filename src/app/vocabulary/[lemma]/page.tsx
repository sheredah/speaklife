import { ALL_VOCABULARY } from '@/content/registry';
import VocabularyDetailClient from './VocabularyDetailClient';

export function generateStaticParams() {
  return ALL_VOCABULARY.map((v) => ({ lemma: v.lemma }));
}

export default function VocabularyDetailPage() {
  return <VocabularyDetailClient />;
}
