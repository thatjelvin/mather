'use client';

import { useQuery } from '@tanstack/react-query';

interface Topic {
  id: string;
  title: string;
  slug: string;
  description: string;
  gradeLevel: string;
  curriculum: string;
}

export function useTopics(params?: { gradeLevel?: string; curriculum?: string; search?: string }) {
  const searchParams = new URLSearchParams();
  if (params?.gradeLevel) searchParams.set('gradeLevel', params.gradeLevel);
  if (params?.curriculum) searchParams.set('curriculum', params.curriculum);
  if (params?.search) searchParams.set('search', params.search);

  const queryString = searchParams.toString();

  return useQuery<{ topics: Topic[]; total: number }>({
    queryKey: ['topics', params],
    queryFn: async () => {
      const res = await fetch(`/api/topics${queryString ? `?${queryString}` : ''}`);
      if (!res.ok) throw new Error('Failed to fetch topics');
      return res.json();
    },
    staleTime: 60_000,
  });
}

export function useTopic(id: string | undefined) {
  return useQuery({
    queryKey: ['topic', id],
    queryFn: async () => {
      const res = await fetch(`/api/topics/${id}`);
      if (!res.ok) throw new Error('Failed to fetch topic');
      return res.json();
    },
    enabled: !!id,
    staleTime: 60_000,
  });
}
