import prisma from '@/lib/db';

export class AnalyticsService {
  static async getUserAnalytics(userId: string) {
    const [progress, recentAttempts, totalAttempts] = await Promise.all([
      prisma.userTopicProgress.findMany({
        where: { userId },
        include: { topic: { select: { id: true, title: true } } },
      }),
      prisma.userAttempt.findMany({
        where: {
          userId,
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.userAttempt.count({ where: { userId } }),
    ]);

    const mastered = progress.filter((p) => p.status === 'MASTERED').length;
    const learning = progress.filter((p) => ['LEARNING', 'REVIEWING'].includes(p.status)).length;
    const notStarted = progress.filter((p) => p.status === 'NOT_STARTED').length;
    const readyForMastery = progress.filter((p) => p.status === 'READY_FOR_MASTERY').length;

    const weeklyCorrect = recentAttempts.filter((a) => a.isCorrect).length;
    const weeklyAccuracy = recentAttempts.length > 0
      ? Math.round((weeklyCorrect / recentAttempts.length) * 100)
      : 0;

    const avgPerformance = progress.length > 0
      ? Math.round(progress.reduce((sum, p) => sum + p.averagePerformance, 0) / progress.length)
      : 0;

    return {
      overview: {
        totalTopics: progress.length,
        mastered,
        learning,
        notStarted,
        readyForMastery,
        totalAttempts,
        avgPerformance,
      },
      weeklyStats: {
        problemsSolved: recentAttempts.length,
        correctCount: weeklyCorrect,
        accuracy: weeklyAccuracy,
      },
      topicProgress: progress.map((p) => ({
        topicId: p.topicId,
        topicTitle: p.topic.title,
        status: p.status,
        averagePerformance: p.averagePerformance,
        totalAttempts: p.totalAttempts,
        easinessFactor: p.easinessFactor,
        nextReviewDate: p.nextReviewDate,
      })),
    };
  }

  static async getTopicAnalytics(userId: string, topicId: string) {
    const [progress, attempts] = await Promise.all([
      prisma.userTopicProgress.findUnique({
        where: { userId_topicId: { userId, topicId } },
        include: { topic: true },
      }),
      prisma.userAttempt.findMany({
        where: {
          userId,
          problem: { topicId },
        },
        include: {
          problem: { select: { difficulty: true, problemType: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    ]);

    if (!progress) throw new Error('No progress found for this topic');

    const correctAttempts = attempts.filter((a) => a.isCorrect).length;
    const accuracy = attempts.length > 0
      ? Math.round((correctAttempts / attempts.length) * 100)
      : 0;

    const avgTimeSpent = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.timeSpentSeconds, 0) / attempts.length)
      : 0;

    const totalHintsUsed = attempts.reduce((sum, a) => sum + a.hintsUsed, 0);

    return {
      topic: {
        id: progress.topic.id,
        title: progress.topic.title,
      },
      status: progress.status,
      performance: {
        averagePerformance: progress.averagePerformance,
        totalAttempts: attempts.length,
        correctAttempts,
        accuracy,
        avgTimeSpent,
        totalHintsUsed,
      },
      spacedRepetition: {
        easinessFactor: progress.easinessFactor,
        interval: progress.interval,
        repetitionCount: progress.repetitionCount,
        nextReviewDate: progress.nextReviewDate,
        lastReviewDate: progress.lastReviewDate,
      },
      recentAttempts: attempts.slice(0, 10).map((a) => ({
        id: a.id,
        isCorrect: a.isCorrect,
        timeSpentSeconds: a.timeSpentSeconds,
        hintsUsed: a.hintsUsed,
        createdAt: a.createdAt,
        difficulty: a.problem.difficulty,
      })),
    };
  }
}
