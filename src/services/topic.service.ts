import prisma from '@/lib/db';
import type { Curriculum, GradeLevel } from '@/generated/prisma';

export class TopicService {
  static async listTopics(params?: {
    gradeLevel?: GradeLevel;
    curriculum?: Curriculum;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { gradeLevel, curriculum, search, page = 1, limit = 20 } = params || {};

    const where: Record<string, unknown> = {};
    if (gradeLevel) where.gradeLevel = gradeLevel;
    if (curriculum) where.curriculum = curriculum;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [topics, total] = await Promise.all([
      prisma.topic.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { title: 'asc' },
        select: {
          id: true,
          title: true,
          slug: true,
          description: true,
          gradeLevel: true,
          curriculum: true,
          prerequisites: true,
          relatedTopics: true,
        },
      }),
      prisma.topic.count({ where }),
    ]);

    return { topics, total, page, limit };
  }

  static async getTopicById(id: string) {
    const topic = await prisma.topic.findUnique({ where: { id } });
    if (!topic) throw new Error('Topic not found');
    return topic;
  }

  static async getTopicBySlug(slug: string) {
    const topic = await prisma.topic.findUnique({ where: { slug } });
    if (!topic) throw new Error('Topic not found');
    return topic;
  }

  static async searchTopics(query: string) {
    return prisma.topic.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        gradeLevel: true,
        curriculum: true,
      },
      take: 20,
    });
  }

  static async getTopicSummary(id: string) {
    const topic = await prisma.topic.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        contentMarkdown: true,
        prerequisites: true,
        relatedTopics: true,
      },
    });
    if (!topic) throw new Error('Topic not found');
    return topic;
  }
}
