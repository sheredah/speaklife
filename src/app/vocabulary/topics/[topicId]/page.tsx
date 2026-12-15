import { VOCAB_TOPIC_IDS } from '@/content/schema/topics';
import TopicDetailClient from './TopicDetailClient';

export function generateStaticParams() {
  return VOCAB_TOPIC_IDS.map((topicId) => ({ topicId }));
}

export default function TopicDetailPage() {
  return <TopicDetailClient />;
}
