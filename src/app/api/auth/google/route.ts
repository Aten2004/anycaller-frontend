/**
 * Google OAuth Initiation Route
 * Redirects user to Google sign-in page
 * 
 * URL: /api/auth/google
 */

import { NextRequest, NextResponse } from 'next/server';
import { getGoogleAuthUrl } from '@/lib/auth/google-oauth';
import { generateState } from '@/lib/auth/auth-utils';

export async function GET(request: NextRequest) {
  try {
    // Generate state for CSRF protection
    const state = generateState();

    // Store state in cookie for verification in callback
    const response = NextResponse.redirect(getGoogleAuthUrl(state));
    
    response.cookies.set('oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 10, // 10 minutes
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Google OAuth initiation error:', error);
    
    return NextResponse.redirect(
      new URL('/login?error=oauth_init_failed', request.url)
    );
  }
}
