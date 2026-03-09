import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/services/auth.service';
import { z } from 'zod/v4';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = signupSchema.parse(body);

    const { user, token } = await AuthService.signup(parsed.email, parsed.password, parsed.name);

    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Signup failed';
    const status = message === 'User already exists' ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
