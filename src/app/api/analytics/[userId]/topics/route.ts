import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsService } from '@/services/analytics.service';

export async function GET(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params;
    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get('topicId');
    
    if (!topicId) {
      return NextResponse.json({ error: 'topicId query parameter is required' }, { status: 400 });
    }

    const analytics = await AnalyticsService.getTopicAnalytics(userId, topicId);
    return NextResponse.json(analytics);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch topic analytics';
    const status = message.includes('not found') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
