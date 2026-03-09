import { TopicList } from '@/components/topics/TopicList';

export default function TopicsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Topic Library</h1>
      <TopicList />
    </div>
  );
}
