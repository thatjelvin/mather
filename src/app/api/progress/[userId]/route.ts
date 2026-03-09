import { NextRequest, NextResponse } from 'next/server';
import { LearningService } from '@/services/learning.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const progress = await LearningService.getUserProgress(userId);
    return NextResponse.json({ progress });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch progress';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
