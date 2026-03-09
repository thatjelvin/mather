import { NextRequest, NextResponse } from 'next/server';
import { TopicService } from '@/services/topic.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const topic = await TopicService.getTopicById(id);
    return NextResponse.json(topic);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch topic';
    const status = message === 'Topic not found' ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
