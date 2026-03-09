'use client';

import { useMutation, useQuery } from '@tanstack/react-query';

interface PracticeProblem {
  id: string;
  problemText: string;
  problemType: string;
  difficulty: number;
  topicId: string;
}

interface PracticeSet {
  id: string;
  problems: PracticeProblem[];
  topicId: string;
  totalProblems: number;
}

interface SubmitAnswerInput {
  setId: string;
  problemId: string;
  answer: string;
  timeSpentSeconds: number;
  hintsUsed: number;
}

interface SubmitResult {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  score: number;
}

export function usePracticeSet(setId: string | undefined) {
  return useQuery<PracticeSet>({
    queryKey: ['practice', setId],
    queryFn: async () => {
      const res = await fetch(`/api/practice/${setId}`);
      if (!res.ok) throw new Error('Failed to fetch practice set');
      return res.json();
    },
    enabled: !!setId,
  });
}

export function useGeneratePractice() {
  return useMutation<PracticeSet, Error, { topicId: string; difficulty?: number; count?: number }>({
    mutationFn: async (params) => {
      const res = await fetch('/api/practice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error('Failed to generate practice');
      return res.json();
    },
  });
}

export function useSubmitAnswer() {
  return useMutation<SubmitResult, Error, SubmitAnswerInput>({
    mutationFn: async (params) => {
      const res = await fetch(`/api/practice/${params.setId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error('Failed to submit answer');
      return res.json();
    },
  });
}
