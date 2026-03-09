import prisma from '@/lib/db';
import type { TopicStatus } from '@/generated/prisma';
import { calculateSM2, determineTopicStatus, getInitialSM2State } from '@/lib/algorithms/sm2';

export class LearningService {
  static async getUserProgress(userId: string) {
    return prisma.userTopicProgress.findMany({
      where: { userId },
      include: {
        topic: {
          select: { id: true, title: true, slug: true, gradeLevel: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  static async getDueTopics(userId: string) {
    const now = new Date();
    const dueTopics = await prisma.userTopicProgress.findMany({
      where: {
        userId,
        nextReviewDate: { lte: now },
        status: { not: 'NOT_STARTED' },
      },
      include: {
        topic: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { nextReviewDate: 'asc' },
    });

    return dueTopics.map((tp) => ({
      ...tp,
      overdueDays: Math.max(0, Math.floor((now.getTime() - (tp.nextReviewDate?.getTime() || 0)) / (1000 * 60 * 60 * 24))),
    }));
  }

  static async getUpcomingTopics(userId: string, daysAhead: number = 7) {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);

    return prisma.userTopicProgress.findMany({
      where: {
        userId,
        nextReviewDate: { gt: now, lte: futureDate },
        status: { not: 'NOT_STARTED' },
      },
      include: {
        topic: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { nextReviewDate: 'asc' },
    });
  }

  static async getTopicProgress(userId: string, topicId: string) {
    return prisma.userTopicProgress.findUnique({
      where: { userId_topicId: { userId, topicId } },
      include: {
        topic: { select: { id: true, title: true, slug: true } },
      },
    });
  }

  static async initializeProgress(userId: string, topicId: string) {
    const existing = await prisma.userTopicProgress.findUnique({
      where: { userId_topicId: { userId, topicId } },
    });
    if (existing) return existing;

    const initialState = getInitialSM2State();
    return prisma.userTopicProgress.create({
      data: {
        userId,
        topicId,
        status: 'LEARNING',
        easinessFactor: initialState.easinessFactor,
        interval: initialState.interval,
        repetitionCount: initialState.repetitionCount,
        nextReviewDate: new Date(),
      },
    });
  }

  static async updateProgressAfterSession(
    userId: string,
    topicId: string,
    performance: number
  ) {
    const progress = await prisma.userTopicProgress.findUnique({
      where: { userId_topicId: { userId, topicId } },
    });

    if (!progress) {
      throw new Error('Progress not found. Initialize progress first.');
    }

    const sm2Result = calculateSM2({
      state: {
        easinessFactor: progress.easinessFactor,
        interval: progress.interval,
        repetitionCount: progress.repetitionCount,
      },
      performancePercent: performance,
    });

    const performanceHistory = Array.isArray(progress.performanceHistory)
      ? progress.performanceHistory
      : [];
    const newHistory = [...performanceHistory, performance].slice(-20);
    const avgPerformance =
      newHistory.reduce((sum: number, p: unknown) => sum + (typeof p === 'number' ? p : 0), 0) /
      newHistory.length;

    const newStatus = determineTopicStatus(
      avgPerformance,
      progress.totalAttempts + 1,
      progress.status
    );

    return prisma.userTopicProgress.update({
      where: { userId_topicId: { userId, topicId } },
      data: {
        easinessFactor: sm2Result.newState.easinessFactor,
        interval: sm2Result.newState.interval,
        repetitionCount: sm2Result.newState.repetitionCount,
        nextReviewDate: sm2Result.nextReviewDate,
        lastReviewDate: new Date(),
        performanceHistory: newHistory,
        averagePerformance: avgPerformance,
        totalAttempts: { increment: 1 },
        status: newStatus as TopicStatus,
      },
    });
  }
}
