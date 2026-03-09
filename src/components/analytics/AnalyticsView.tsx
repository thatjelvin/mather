'use client';

import { useAuth } from '@/lib/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatPerformance, formatDate } from '@/lib/utils/format';

export function AnalyticsView() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['analytics', user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/${user?.id}`);
      if (!res.ok) throw new Error('Failed to fetch analytics');
      return res.json();
    },
    enabled: !!user?.id,
  });

  if (isLoading) {
    return <div className="text-center text-gray-500 py-8">Loading analytics...</div>;
  }

  if (!data) {
    return <div className="text-gray-500 text-center py-8">No analytics data available.</div>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Analytics & Progress</h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <OverviewCard label="Total Topics" value={data.overview.totalTopics} />
        <OverviewCard label="Mastered" value={data.overview.mastered} />
        <OverviewCard label="Learning" value={data.overview.learning} />
        <OverviewCard label="Avg Performance" value={`${data.overview.avgPerformance}%`} />
      </div>

      {/* Weekly Stats */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">This Week</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-3xl font-bold text-indigo-600">{data.weeklyStats.problemsSolved}</p>
            <p className="text-sm text-gray-500">Problems Solved</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-green-600">{data.weeklyStats.correctCount}</p>
            <p className="text-sm text-gray-500">Correct Answers</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-blue-600">{data.weeklyStats.accuracy}%</p>
            <p className="text-sm text-gray-500">Accuracy</p>
          </div>
        </div>
      </div>

      {/* Topic Progress Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <h2 className="text-lg font-semibold p-6 pb-4">Topic Progress</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                  Topic
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                  Performance
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                  Attempts
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                  Next Review
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.topicProgress?.map((tp: { topicId: string; topicTitle: string; status: string; averagePerformance: number; totalAttempts: number; nextReviewDate: string | null }) => (
                <tr key={tp.topicId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {tp.topicTitle}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={tp.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatPerformance(tp.averagePerformance)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{tp.totalAttempts}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {tp.nextReviewDate ? formatDate(tp.nextReviewDate) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function OverviewCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}
