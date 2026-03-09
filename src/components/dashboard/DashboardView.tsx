'use client';

import { useAuth } from '@/lib/hooks/useAuth';
import { useDashboard } from '@/lib/hooks/useDashboard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatRelativeTime, formatPerformance } from '@/lib/utils/format';
import Link from 'next/link';

export function DashboardView() {
  const { user } = useAuth();
  const { data, isLoading, error } = useDashboard(user?.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-lg">
        Failed to load dashboard data. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome & Stats */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back{user?.name ? `, ${user.name}` : ''}!
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s your learning progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Mastered" value={data.stats.mastered} color="green" />
        <StatCard label="Learning" value={data.stats.learning} color="blue" />
        <StatCard label="Not Started" value={data.stats.notStarted} color="gray" />
        <StatCard
          label="Avg Performance"
          value={`${data.stats.averagePerformance}%`}
          color="indigo"
        />
      </div>

      {/* Due Topics */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Topics Due for Review ({data.dueTopics.length})
        </h2>
        {data.dueTopics.length === 0 ? (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg">
            🎉 All caught up! No topics due for review.
          </div>
        ) : (
          <div className="space-y-3">
            {data.dueTopics.map((topic) => (
              <Link
                key={topic.id}
                href={`/practice/${topic.topicId}`}
                className="block bg-white p-4 rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{topic.topicTitle}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <StatusBadge status={topic.status} />
                      <span className="text-sm text-gray-500">
                        Performance: {formatPerformance(topic.averagePerformance)}
                      </span>
                      {topic.overdueDays > 0 && (
                        <span className="text-sm text-red-500">
                          {topic.overdueDays} days overdue
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-indigo-600 text-sm font-medium">Practice →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Topics */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Upcoming Reviews (Next 7 Days)
        </h2>
        {data.upcomingTopics.length === 0 ? (
          <p className="text-gray-500">No upcoming reviews scheduled.</p>
        ) : (
          <div className="space-y-2">
            {data.upcomingTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white p-3 rounded-lg border border-gray-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">{topic.topicTitle}</span>
                  <StatusBadge status={topic.status} />
                </div>
                <span className="text-sm text-gray-500">
                  {topic.nextReviewDate ? formatRelativeTime(topic.nextReviewDate) : 'TBD'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Weekly Stats */}
      <section className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">This Week</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-3xl font-bold text-indigo-600">
              {data.stats.problemsSolvedThisWeek}
            </p>
            <p className="text-sm text-gray-500">Problems Solved</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-indigo-600">
              {data.stats.totalTopics}
            </p>
            <p className="text-sm text-gray-500">Total Topics</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  const bgColors: Record<string, string> = {
    green: 'bg-green-50 border-green-200',
    blue: 'bg-blue-50 border-blue-200',
    gray: 'bg-gray-50 border-gray-200',
    indigo: 'bg-indigo-50 border-indigo-200',
  };
  const textColors: Record<string, string> = {
    green: 'text-green-700',
    blue: 'text-blue-700',
    gray: 'text-gray-700',
    indigo: 'text-indigo-700',
  };

  return (
    <div className={`p-4 rounded-lg border ${bgColors[color] || bgColors.gray}`}>
      <p className={`text-2xl font-bold ${textColors[color] || textColors.gray}`}>{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
}
