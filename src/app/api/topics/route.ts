import { NextRequest, NextResponse } from 'next/server';
import { TopicService } from '@/services/topic.service';
import type { Curriculum, GradeLevel } from '@/generated/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const gradeLevel = searchParams.get('gradeLevel') as GradeLevel | null;
    const curriculum = searchParams.get('curriculum') as Curriculum | null;
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const result = await TopicService.listTopics({
      gradeLevel: gradeLevel || undefined,
      curriculum: curriculum || undefined,
      search,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch topics';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
