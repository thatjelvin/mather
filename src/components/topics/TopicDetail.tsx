'use client';

import { useTopic } from '@/lib/hooks/useTopics';
import { MarkdownMath } from '@/components/common/MathRenderer';
import { StatusBadge } from '@/components/common/StatusBadge';
import Link from 'next/link';

interface TopicDetailProps {
  topicId: string;
}

export function TopicDetail({ topicId }: TopicDetailProps) {
  const { data: topic, isLoading, error } = useTopic(topicId);

  if (isLoading) {
    return <div className="text-center text-gray-500 py-8">Loading topic...</div>;
  }

  if (error || !topic) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-lg">
        Failed to load topic. Please try again.
      </div>
    );
  }

  const prerequisites = Array.isArray(topic.prerequisites) ? topic.prerequisites : [];
  const relatedTopics = Array.isArray(topic.relatedTopics) ? topic.relatedTopics : [];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Link href="/topics" className="text-indigo-600 hover:text-indigo-700 text-sm">
            ← Back to Topics
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">{topic.title}</h1>
        <p className="text-gray-500 mt-2">{topic.description}</p>
        <div className="flex items-center gap-3 mt-3">
          <StatusBadge status={topic.gradeLevel} />
          <span className="text-sm text-gray-500">{topic.curriculum}</span>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-xl font-semibold mb-4">Concept Summary</h2>
        <MarkdownMath content={topic.contentMarkdown} className="prose max-w-none" />
      </div>

      {/* Prerequisites */}
      {prerequisites.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-3">Prerequisites</h2>
          <div className="flex flex-wrap gap-2">
            {prerequisites.map((p: string, i: number) => (
              <span key={i} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Related Topics */}
      {relatedTopics.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-3">Related Topics</h2>
          <div className="flex flex-wrap gap-2">
            {relatedTopics.map((t: string, i: number) => (
              <span key={i} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Practice Button */}
      <div className="flex gap-4">
        <Link
          href={`/practice/${topicId}`}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          Start Practice
        </Link>
      </div>
    </div>
  );
}
