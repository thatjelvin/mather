import { PracticeView } from '@/components/practice/PracticeView';

export default async function PracticePage({ params }: { params: Promise<{ conceptId: string }> }) {
  const { conceptId } = await params;
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Practice</h1>
      <PracticeView conceptId={conceptId} />
    </div>
  );
}
