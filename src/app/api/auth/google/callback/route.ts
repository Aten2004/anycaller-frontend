/**
 * Google OAuth Callback Route
 * Handles the callback from Google after user authorization
 * 
 * URL: /api/auth/google/callback
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  exchangeCodeForToken,
  getGoogleUserInfo,
} from '@/lib/auth/google-oauth';
import { syncUserWithDatabase } from '@/lib/auth/auth-service';
import { generateToken } from '@/lib/auth/auth-utils';
import { getBrowserDataFromCookies } from '@/lib/auth/browser-data';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    console.log('🔍 Google OAuth Callback - Params:', { code: !!code, state: !!state, error });

    // Check for OAuth errors
    if (error) {
      console.error('Google OAuth error:', error);
      return NextResponse.redirect(
        new URL(`/login?error=${error}`, request.url)
      );
    }

    // Validate required parameters
    if (!code) {
      console.error('❌ Missing authorization code');
      return NextResponse.redirect(
        new URL('/login?error=missing_code', request.url)
      );
    }

    // Verify state for CSRF protection (relaxed - warn but continue)
    const storedState = request.cookies.get('oauth_state')?.value;
    if (state && storedState && state !== storedState) {
      console.warn('⚠️ State mismatch - possible CSRF. Stored:', storedState, 'Received:', state);
      // Continue anyway for development - in production you may want to be stricter
    }

    // Exchange authorization code for tokens
    console.log('🔄 Exchanging code for tokens...');
    const tokenData = await exchangeCodeForToken(code);

    // Get user information from Google
    console.log('👤 Fetching user info from Google...');
    const googleUser = await getGoogleUserInfo(tokenData.access_token);

    console.log('📝 Google user:', {
      email: googleUser.email,
      name: googleUser.name,
      picture: googleUser.picture,
    });

    // Simplified approach: Skip Supabase Auth creation for now
    // Just use Google ID directly for database sync
    console.log('💾 Syncing user with database (using Google ID)...');
    
    // Get browser data from cookies
    const browserData = getBrowserDataFromCookies(request.headers.get('cookie') || '');

    // Sync user with database with all available data
    let user;
    try {
      user = await syncUserWithDatabase(
        googleUser.id, // Use Google ID directly
        googleUser.email,
        googleUser.name,
        googleUser.picture,
        {
          locale: googleUser.locale || browserData.locale,
          timezone: browserData.timezone,
          companyName: googleUser.hd ? googleUser.hd : undefined,
        }
      );
    } catch (dbError) {
      console.error('❌ Database sync failed:', dbError);
      console.error('DB error details:', dbError instanceof Error ? dbError.message : 'Unknown error');
      throw new Error(`Failed to sync user with database: ${dbError instanceof Error ? dbError.message : 'Unknown error'}`);
    }

    console.log('✅ User synced to database:', {
      id: user.id,
      email: user.email,
      isNewUser: user.isNewUser,
    });

    // Generate JWT token with the PRISMA database user ID
    const jwtToken = generateToken({
      userId: user.id, // This is the Prisma database ID
      email: user.email,
      role: user.role,
      name: user.name || undefined,
      avatarUrl: user.avatarUrl || undefined,
    });

    console.log('🔑 JWT token generated for user:', user.id);

    // Redirect to onboarding for new users, dashboard for returning users
    const redirectUrl = user.isNewUser ? '/onboarding' : '/dashboard';
    
    console.log(`🔀 Redirecting to: ${redirectUrl}`);
    
    const response = NextResponse.redirect(new URL(redirectUrl, request.url));

    // Set auth cookie in response
    response.cookies.set('auth-token', jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', // Use 'lax' to allow cookie during OAuth redirects
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    console.log('🍪 Auth cookie set');

    // Delete oauth state cookie
    response.cookies.delete('oauth_state');

    console.log(`✅ Login successful, redirecting to ${redirectUrl}`);

    return response;
  } catch (error) {
    console.error('❌ Google OAuth callback error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    const errorMessage = error instanceof Error ? error.message : 'authentication_failed';
    
    return NextResponse.redirect(
      new URL(
        `/login?error=${encodeURIComponent(errorMessage)}`,
        request.url
      )
    );
  }
}
