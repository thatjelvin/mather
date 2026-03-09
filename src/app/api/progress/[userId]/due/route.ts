import { NextRequest, NextResponse } from 'next/server';
import { LearningService } from '@/services/learning.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const dueTopics = await LearningService.getDueTopics(userId);
    return NextResponse.json({ dueTopics });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch due topics';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
