import prisma from '@/lib/db';
import { LearningService } from './learning.service';

export class DashboardService {
  static async getDashboardData(userId: string) {
    const [dueTopics, upcomingTopics, allProgress, weeklyAttempts] = await Promise.all([
      LearningService.getDueTopics(userId),
      LearningService.getUpcomingTopics(userId, 7),
      prisma.userTopicProgress.findMany({ where: { userId } }),
      prisma.userAttempt.findMany({
        where: {
          userId,
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    const mastered = allProgress.filter((p) => p.status === 'MASTERED').length;
    const learning = allProgress.filter((p) => ['LEARNING', 'REVIEWING', 'READY_FOR_MASTERY'].includes(p.status)).length;
    const notStarted = allProgress.filter((p) => p.status === 'NOT_STARTED').length;

    const avgPerformance = allProgress.length > 0
      ? Math.round(allProgress.reduce((sum, p) => sum + p.averagePerformance, 0) / allProgress.length)
      : 0;

    return {
      dueTopics: dueTopics.map((dt) => ({
        id: dt.id,
        topicId: dt.topicId,
        topicTitle: dt.topic.title,
        topicSlug: dt.topic.slug,
        status: dt.status,
        nextReviewDate: dt.nextReviewDate,
        averagePerformance: dt.averagePerformance,
        overdueDays: dt.overdueDays,
      })),
      upcomingTopics: upcomingTopics.map((ut) => ({
        id: ut.id,
        topicId: ut.topicId,
        topicTitle: ut.topic.title,
        topicSlug: ut.topic.slug,
        status: ut.status,
        nextReviewDate: ut.nextReviewDate,
        averagePerformance: ut.averagePerformance,
        overdueDays: 0,
      })),
      stats: {
        totalTopics: allProgress.length,
        mastered,
        learning,
        notStarted,
        problemsSolvedThisWeek: weeklyAttempts.length,
        averagePerformance: avgPerformance,
      },
    };
  }
}
