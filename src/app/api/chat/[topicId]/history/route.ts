import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/middleware/auth';
import prisma from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ topicId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { topicId } = await params;

    const messages = await prisma.chatMessage.findMany({
      where: { userId: user.id, topicId },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch history';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
