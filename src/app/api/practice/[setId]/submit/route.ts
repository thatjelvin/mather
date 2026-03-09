import { NextRequest, NextResponse } from 'next/server';
import { PracticeService } from '@/services/practice.service';
import { requireAuth } from '@/middleware/auth';
import { z } from 'zod/v4';

const submitSchema = z.object({
  problemId: z.string().uuid(),
  answer: z.string().min(1),
  timeSpentSeconds: z.number().min(0),
  hintsUsed: z.number().min(0).max(4).default(0),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ setId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { setId } = await params;
    const body = await request.json();
    const parsed = submitSchema.parse(body);

    const result = await PracticeService.submitAnswer({
      userId: user.id,
      setId,
      problemId: parsed.problemId,
      answer: parsed.answer,
      timeSpentSeconds: parsed.timeSpentSeconds,
      hintsUsed: parsed.hintsUsed,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to submit answer';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
