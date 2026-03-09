'use client';

import { useState, useEffect, useCallback } from 'react';
import { MarkdownMath } from '@/components/common/MathRenderer';
import { useAuth } from '@/lib/hooks/useAuth';
import { DIFFICULTY_LEVELS } from '@/lib/utils/constants';

interface Problem {
  id: string;
  problemText: string;
  problemType: string;
  difficulty: number;
  topicId: string;
}

interface PracticeSet {
  id: string;
  problems: Problem[];
  topicId: string;
  totalProblems: number;
}

interface PracticeViewProps {
  conceptId: string;
}

export function PracticeView({ conceptId }: PracticeViewProps) {
  const { user } = useAuth();
  const [practiceSet, setPracticeSet] = useState<PracticeSet | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; explanation: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [startTime, setStartTime] = useState(Date.now());
  const [hintsUsed, setHintsUsed] = useState(0);
  const [difficulty, setDifficulty] = useState(2);

  const generatePractice = useCallback(async () => {
    if (!user) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/practice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId: conceptId, difficulty, count: 10 }),
      });
      if (res.ok) {
        const data = await res.json();
        setPracticeSet(data);
        setCurrentIndex(0);
        setScore({ correct: 0, total: 0 });
        setStartTime(Date.now());
      }
    } catch {
      // Handle error silently
    } finally {
      setGenerating(false);
    }
  }, [user, conceptId, difficulty]);

  useEffect(() => {
    generatePractice();
  }, [generatePractice]);

  const handleSubmit = async () => {
    if (!practiceSet || !answer.trim()) return;
    setLoading(true);

    const currentProblem = practiceSet.problems[currentIndex];
    const timeSpent = Math.round((Date.now() - startTime) / 1000);

    try {
      const res = await fetch(`/api/practice/${practiceSet.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: currentProblem.id,
          answer,
          timeSpentSeconds: timeSpent,
          hintsUsed,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        setFeedback(result);
        setScore((prev) => ({
          correct: prev.correct + (result.isCorrect ? 1 : 0),
          total: prev.total + 1,
        }));
      }
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    setFeedback(null);
    setAnswer('');
    setHintsUsed(0);
    setStartTime(Date.now());
    setCurrentIndex((prev) => prev + 1);
  };

  if (generating) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">Generating practice problems...</div>
      </div>
    );
  }

  if (!practiceSet || practiceSet.problems.length === 0) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-gray-500">No practice problems available for this topic yet.</p>
        <div className="flex items-center justify-center gap-4">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            {Object.entries(DIFFICULTY_LEVELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <button
            onClick={generatePractice}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Generate Practice
          </button>
        </div>
      </div>
    );
  }

  // Completed all problems
  if (currentIndex >= practiceSet.problems.length) {
    const percentage = Math.round((score.correct / score.total) * 100);
    return (
      <div className="text-center py-12 space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Session Complete!</h2>
        <div className="text-5xl font-bold text-indigo-600">{percentage}%</div>
        <p className="text-gray-600">
          You got {score.correct} out of {score.total} correct
        </p>
        <button
          onClick={generatePractice}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
        >
          Practice Again
        </button>
      </div>
    );
  }

  const currentProblem = practiceSet.problems[currentIndex];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress Bar */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">
          Problem {currentIndex + 1} of {practiceSet.problems.length}
        </span>
        <span className="text-sm text-gray-500">
          Score: {score.correct}/{score.total}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-indigo-600 h-2 rounded-full transition-all"
          style={{ width: `${((currentIndex + 1) / practiceSet.problems.length) * 100}%` }}
        />
      </div>

      {/* Problem Card */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
            {DIFFICULTY_LEVELS[currentProblem.difficulty as keyof typeof DIFFICULTY_LEVELS] || 'Standard'}
          </span>
          <span className="text-xs text-gray-400">{currentProblem.problemType}</span>
        </div>
        <MarkdownMath content={currentProblem.problemText} className="text-lg" />
      </div>

      {/* Answer Input */}
      {!feedback ? (
        <div className="space-y-4">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
          />
          <div className="flex items-center justify-between">
            <button
              onClick={() => setHintsUsed((h) => Math.min(h + 1, 4))}
              className="text-sm text-gray-500 hover:text-indigo-600"
              disabled={hintsUsed >= 4}
            >
              💡 Hint ({hintsUsed}/4)
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !answer.trim()}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Submit Answer'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-lg ${
              feedback.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
            } border`}
          >
            <p className={`font-medium ${feedback.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
              {feedback.isCorrect ? '✓ Correct!' : '✗ Incorrect'}
            </p>
            <MarkdownMath content={feedback.explanation} className="mt-2 text-sm text-gray-700" />
          </div>
          <button
            onClick={handleNext}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
          >
            {currentIndex + 1 < practiceSet.problems.length ? 'Next Problem' : 'See Results'}
          </button>
        </div>
      )}
    </div>
  );
}
