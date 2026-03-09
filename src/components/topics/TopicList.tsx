'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTopics } from '@/lib/hooks/useTopics';
import { GRADE_LEVEL_NAMES } from '@/lib/utils/constants';

export function TopicList() {
  const [search, setSearch] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const { data, isLoading } = useTopics({
    search: search || undefined,
    gradeLevel: gradeLevel || undefined,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Search topics..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={gradeLevel}
          onChange={(e) => setGradeLevel(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Grades</option>
          {Object.entries(GRADE_LEVEL_NAMES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="text-center text-gray-500 py-8">Loading topics...</div>
      ) : !data?.topics?.length ? (
        <div className="text-center text-gray-500 py-8">
          No topics found. Try adjusting your filters.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.topics.map((topic) => (
            <Link
              key={topic.id}
              href={`/topics/${topic.id}`}
              className="bg-white p-5 rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all"
            >
              <h3 className="font-semibold text-gray-900">{topic.title}</h3>
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">{topic.description}</p>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {GRADE_LEVEL_NAMES[topic.gradeLevel] || topic.gradeLevel}
                </span>
                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded">
                  {topic.curriculum}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {data && (
        <p className="text-sm text-gray-500 text-center">
          Showing {data.topics.length} of {data.total} topics
        </p>
      )}
    </div>
  );
}
