import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth/auth-utils';

async function handleLogout(request: NextRequest) {
  try {
    await clearAuthCookie();

    if (request.method === 'GET') {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.json(
      { success: true, message: 'Logged out successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Logout error:', error);
    if (request.method === 'GET') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.json({ success: true }, { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  return handleLogout(request);
}

export async function GET(request: NextRequest) {
  return handleLogout(request);
}