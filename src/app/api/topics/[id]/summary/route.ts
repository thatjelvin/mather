import { NextRequest, NextResponse } from 'next/server';
import { TopicService } from '@/services/topic.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const summary = await TopicService.getTopicSummary(id);
    return NextResponse.json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch summary';
    const status = message === 'Topic not found' ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
