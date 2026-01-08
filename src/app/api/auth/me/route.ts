/**
 * Get Current User Route
 * Returns the authenticated user's information from JWT token
 * 
 * URL: /api/auth/me
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/auth-utils';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);

    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Return user data from JWT payload
    return NextResponse.json({
      id: payload.userId,
      email: payload.email,
      name: payload.name || payload.email.split('@')[0],
      role: payload.role,
      avatarUrl: payload.avatarUrl || null,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
