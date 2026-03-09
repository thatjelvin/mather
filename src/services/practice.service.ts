import prisma from '@/lib/db';
import { calculateInterleaving, shuffleWithConstraint } from '@/lib/algorithms/interleaving';
import { v4 as uuidv4 } from 'uuid';

export class PracticeService {
  static async generatePracticeSet(params: {
    userId: string;
    topicId: string;
    difficulty?: number;
    count?: number;
  }) {
    const { userId, topicId, difficulty, count = 10 } = params;

    const topic = await prisma.topic.findUnique({ where: { id: topicId } });
    if (!topic) throw new Error('Topic not found');

    const relatedTopicIds = Array.isArray(topic.relatedTopics)
      ? (topic.relatedTopics as string[])
      : [];

    const interleaving = calculateInterleaving(relatedTopicIds, {
      primaryRatio: 0.6,
      relatedRatio: 0.4,
      totalProblems: count,
    });

    // Fetch problems from primary topic
    const whereClause: Record<string, unknown> = { topicId };
    if (difficulty) whereClause.difficulty = difficulty;

    const primaryProblems = await prisma.practiceProblem.findMany({
      where: whereClause,
      take: interleaving.primaryCount,
      orderBy: { createdAt: 'desc' },
    });

    // Fetch problems from related topics
    let relatedProblems: typeof primaryProblems = [];
    if (interleaving.relatedCount > 0 && interleaving.relatedTopicIds.length > 0) {
      relatedProblems = await prisma.practiceProblem.findMany({
        where: {
          topicId: { in: interleaving.relatedTopicIds },
          ...(difficulty ? { difficulty } : {}),
        },
        take: interleaving.relatedCount,
        orderBy: { createdAt: 'desc' },
      });
    }

    // Combine and shuffle
    const allProblems = shuffleWithConstraint([...primaryProblems, ...relatedProblems]);

    // Create a review session
    const session = await prisma.reviewSession.create({
      data: {
        id: uuidv4(),
        userId,
        topicId,
        problemIds: allProblems.map((p) => p.id),
        interleavedTopicIds: interleaving.relatedTopicIds,
        totalProblems: allProblems.length,
        correctCount: 0,
        performance: 0,
      },
    });

    return {
      id: session.id,
      topicId,
      totalProblems: allProblems.length,
      problems: allProblems.map((p) => ({
        id: p.id,
        problemText: p.problemText,
        problemType: p.problemType,
        difficulty: p.difficulty,
        topicId: p.topicId,
      })),
    };
  }

  static async getPracticeSet(setId: string) {
    const session = await prisma.reviewSession.findUnique({
      where: { id: setId },
    });
    if (!session) throw new Error('Practice set not found');

    const problemIds = Array.isArray(session.problemIds)
      ? (session.problemIds as string[])
      : [];

    const problems = await prisma.practiceProblem.findMany({
      where: { id: { in: problemIds } },
      select: {
        id: true,
        problemText: true,
        problemType: true,
        difficulty: true,
        topicId: true,
      },
    });

    return {
      id: session.id,
      topicId: session.topicId,
      totalProblems: session.totalProblems,
      correctCount: session.correctCount,
      performance: session.performance,
      completedAt: session.completedAt,
      problems,
    };
  }

  static async submitAnswer(params: {
    userId: string;
    setId: string;
    problemId: string;
    answer: string;
    timeSpentSeconds: number;
    hintsUsed: number;
  }) {
    const { userId, setId, problemId, answer, timeSpentSeconds, hintsUsed } = params;

    const problem = await prisma.practiceProblem.findUnique({
      where: { id: problemId },
    });
    if (!problem) throw new Error('Problem not found');

    // Simple grading: compare answer to solution (case-insensitive, trimmed)
    const isCorrect =
      answer.trim().toLowerCase() === problem.solution.trim().toLowerCase();

    // Count existing attempts for this problem by this user
    const existingAttempts = await prisma.userAttempt.count({
      where: { userId, problemId },
    });

    // Record the attempt
    await prisma.userAttempt.create({
      data: {
        userId,
        problemId,
        userResponse: answer,
        isCorrect,
        attemptNumber: existingAttempts + 1,
        timeSpentSeconds,
        hintsUsed,
      },
    });

    // Update problem statistics
    await prisma.practiceProblem.update({
      where: { id: problemId },
      data: {
        timesAttempted: { increment: 1 },
        ...(isCorrect ? { timesCorrect: { increment: 1 } } : {}),
      },
    });

    // Update session stats if correct
    if (isCorrect) {
      await prisma.reviewSession.update({
        where: { id: setId },
        data: { correctCount: { increment: 1 } },
      });
    }

    return {
      isCorrect,
      correctAnswer: problem.solution,
      explanation: isCorrect
        ? 'Correct! Well done.'
        : `The correct answer is: ${problem.solution}`,
      score: isCorrect ? 100 : 0,
    };
  }

  static async getProblemWithHints(problemId: string, hintLevel: number) {
    const problem = await prisma.practiceProblem.findUnique({
      where: { id: problemId },
    });
    if (!problem) throw new Error('Problem not found');

    const hints: string[] = [];
    if (hintLevel >= 1 && problem.hintLevel1) hints.push(problem.hintLevel1);
    if (hintLevel >= 2 && problem.hintLevel2) hints.push(problem.hintLevel2);
    if (hintLevel >= 3 && problem.hintLevel3) hints.push(problem.hintLevel3);
    if (hintLevel >= 4 && problem.hintLevel4) hints.push(problem.hintLevel4);

    return {
      id: problem.id,
      problemText: problem.problemText,
      problemType: problem.problemType,
      difficulty: problem.difficulty,
      hints,
    };
  }
}
