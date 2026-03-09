import { NextRequest, NextResponse } from 'next/server';
import { TopicService } from '@/services/topic.service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    if (!query) {
      return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
    }
    const topics = await TopicService.searchTopics(query);
    return NextResponse.json({ topics });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Search failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
