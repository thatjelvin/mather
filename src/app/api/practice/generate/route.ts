import { NextRequest, NextResponse } from 'next/server';
import { PracticeService } from '@/services/practice.service';
import { requireAuth } from '@/middleware/auth';
import { z } from 'zod/v4';

const generateSchema = z.object({
  topicId: z.string().uuid(),
  difficulty: z.number().min(1).max(3).optional(),
  count: z.number().min(1).max(20).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const parsed = generateSchema.parse(body);

    const practiceSet = await PracticeService.generatePracticeSet({
      userId: user.id,
      topicId: parsed.topicId,
      difficulty: parsed.difficulty,
      count: parsed.count,
    });

    return NextResponse.json(practiceSet, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate practice';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
