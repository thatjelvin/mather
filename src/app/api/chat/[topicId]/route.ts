import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/middleware/auth';
import { LLMService } from '@/services/llm.service';
import prisma from '@/lib/db';
import { z } from 'zod/v4';
import { CHAT_LIMITS } from '@/lib/utils/constants';

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ topicId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { topicId } = await params;
    const body = await request.json();
    const parsed = chatSchema.parse(body);

    // Get the topic
    const topic = await prisma.topic.findUnique({ where: { id: topicId } });
    if (!topic) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    // Check rate limit (max follow-ups per session per day)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    
    const messageCount = await prisma.chatMessage.count({
      where: {
        userId: user.id,
        topicId,
        role: 'USER',
        createdAt: { gte: todayStart },
      },
    });

    if (messageCount >= CHAT_LIMITS.MAX_FOLLOWUPS_PER_SESSION) {
      return NextResponse.json(
        { error: `Maximum ${CHAT_LIMITS.MAX_FOLLOWUPS_PER_SESSION} questions per topic per day` },
        { status: 429 }
      );
    }

    // Get conversation history
    const history = await prisma.chatMessage.findMany({
      where: { userId: user.id, topicId },
      orderBy: { createdAt: 'asc' },
      take: 20,
    });

    // Store user message
    await prisma.chatMessage.create({
      data: {
        userId: user.id,
        topicId,
        role: 'USER',
        content: parsed.message,
      },
    });

    // Get AI response
    const aiResponse = await LLMService.answerQuestion(
      topic.title,
      parsed.message,
      history.map((m) => ({ role: m.role.toLowerCase(), content: m.content }))
    );

    // Store AI response
    const assistantMessage = await prisma.chatMessage.create({
      data: {
        userId: user.id,
        topicId,
        role: 'ASSISTANT',
        content: aiResponse,
      },
    });

    return NextResponse.json({
      message: assistantMessage,
      remainingQuestions: CHAT_LIMITS.MAX_FOLLOWUPS_PER_SESSION - messageCount - 1,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Chat failed';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
