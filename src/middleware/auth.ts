import { NextRequest } from 'next/server';
import { AuthService } from '@/services/auth.service';

/**
 * Extract and verify user from request cookies/headers
 */
export async function getAuthUser(request: NextRequest) {
  // Check Authorization header first
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    return AuthService.getUserFromToken(token);
  }

  // Check cookie
  const token = request.cookies.get('auth-token')?.value;
  if (token) {
    return AuthService.getUserFromToken(token);
  }

  return null;
}

/**
 * Require authentication - returns user or throws
 */
export async function requireAuth(request: NextRequest) {
  const user = await getAuthUser(request);
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}
