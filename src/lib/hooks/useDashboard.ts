'use client';

import { useQuery } from '@tanstack/react-query';

interface DueTopicData {
  id: string;
  topicId: string;
  topicTitle: string;
  topicSlug: string;
  status: string;
  nextReviewDate: string;
  averagePerformance: number;
  overdueDays: number;
}

interface DashboardData {
  dueTopics: DueTopicData[];
  upcomingTopics: DueTopicData[];
  stats: {
    totalTopics: number;
    mastered: number;
    learning: number;
    notStarted: number;
    problemsSolvedThisWeek: number;
    averagePerformance: number;
  };
}

export function useDashboard(userId: string | undefined) {
  return useQuery<DashboardData>({
    queryKey: ['dashboard', userId],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/${userId}`);
      if (!res.ok) throw new Error('Failed to fetch dashboard data');
      return res.json();
    },
    enabled: !!userId,
    staleTime: 30_000,
  });
}
