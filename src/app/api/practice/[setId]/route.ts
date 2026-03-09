import { NextRequest, NextResponse } from 'next/server';
import { PracticeService } from '@/services/practice.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ setId: string }> }
) {
  try {
    const { setId } = await params;
    const practiceSet = await PracticeService.getPracticeSet(setId);
    return NextResponse.json(practiceSet);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch practice set';
    const status = message === 'Practice set not found' ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
