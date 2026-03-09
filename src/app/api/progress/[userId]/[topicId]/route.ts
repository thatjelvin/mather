import { NextRequest, NextResponse } from 'next/server';
import { LearningService } from '@/services/learning.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string; topicId: string }> }
) {
  try {
    const { userId, topicId } = await params;
    const progress = await LearningService.getTopicProgress(userId, topicId);
    if (!progress) {
      return NextResponse.json({ error: 'Progress not found' }, { status: 404 });
    }
    return NextResponse.json(progress);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch progress';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string; topicId: string }> }
) {
  try {
    const { userId, topicId } = await params;
    const body = await request.json();
    
    if (body.action === 'initialize') {
      const progress = await LearningService.initializeProgress(userId, topicId);
      return NextResponse.json(progress, { status: 201 });
    }
    
    if (body.action === 'update' && typeof body.performance === 'number') {
      const progress = await LearningService.updateProgressAfterSession(userId, topicId, body.performance);
      return NextResponse.json(progress);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update progress';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
