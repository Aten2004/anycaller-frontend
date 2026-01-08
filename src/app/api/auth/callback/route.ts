/**
 * Supabase Auth Callback Route
 * Handles the callback from Supabase Auth (for use with Supabase Auth UI)
 * 
 * URL: /api/auth/callback
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/auth/supabase';
import { syncUserWithDatabase } from '@/lib/auth/auth-service';
import { generateToken, setAuthCookie } from '@/lib/auth/auth-utils';
import { getBrowserDataFromCookies } from '@/lib/auth/browser-data';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.redirect(
        new URL('/login?error=missing_code', request.url)
      );
    }

    // Exchange code for session
    console.log('🔄 Exchanging code for session...');
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error('❌ Session exchange error:', error);
      return NextResponse.redirect(
        new URL(`/login?error=${error.message}`, request.url)
      );
    }

    if (!data.user) {
      return NextResponse.redirect(
        new URL('/login?error=no_user_data', request.url)
      );
    }

    console.log('👤 Supabase user:', {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata?.name,
    });

    // Get browser data from cookies
    const browserData = getBrowserDataFromCookies(request.headers.get('cookie') || '');

    // Sync user with database with all available data
    console.log('💾 Syncing user with database...');
    const user = await syncUserWithDatabase(
      data.user.id,
      data.user.email!,
      data.user.user_metadata?.name || data.user.user_metadata?.full_name,
      data.user.user_metadata?.avatar_url || data.user.user_metadata?.picture,
      {
        // Use browser timezone and locale
        timezone: browserData.timezone,
        locale: browserData.locale,
      }
    );

    console.log('✅ User synced:', user);

    // Generate JWT token
    const jwtToken = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name || undefined,
      avatarUrl: user.avatarUrl || undefined,
    });

    // Set auth cookie
    await setAuthCookie(jwtToken);

    // Redirect to onboarding for new users, dashboard for returning users
    const redirectUrl = user.isNewUser ? '/onboarding' : '/dashboard';
    console.log(`✅ Login successful, redirecting to ${redirectUrl}`);

    return NextResponse.redirect(new URL(redirectUrl, request.url));
  } catch (error) {
    console.error('❌ Supabase callback error:', error);
    
    return NextResponse.redirect(
      new URL(
        `/login?error=${
          error instanceof Error ? error.message : 'authentication_failed'
        }`,
        request.url
      )
    );
  }
}
