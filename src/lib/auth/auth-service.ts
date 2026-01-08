/**
 * Authentication Service
 * Centralized authentication logic using Supabase Auth
 */

import { supabase, supabaseAdmin } from './supabase';
import prisma from '@/lib/prisma';
import type { User } from '@prisma/client';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  authId: string | null;
  isNewUser?: boolean;
}

/**
 * Sign in with Google using Supabase Auth
 */
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  if (error) {
    throw new Error(`Google sign-in failed: ${error.message}`);
  }

  return data;
}

/**
 * Sign out user
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Sign out failed: ${error.message}`);
  }
}

/**
 * Get current session
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(`Failed to get session: ${error.message}`);
  }
  return data.session;
}

/**
 * Additional user data that can be collected during registration
 */
export interface AdditionalUserData {
  locale?: string;
  timezone?: string;
  companyName?: string;
  phone?: string;
  position?: string;
  department?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
}

/**
 * Get or create user in database from Supabase auth user
 * Now accepts additional data to capture during registration
 */
export async function syncUserWithDatabase(
  supabaseUserId: string,
  email: string,
  name?: string,
  avatarUrl?: string,
  additionalData?: AdditionalUserData
): Promise<AuthUser> {
  let isNewUser = false;

  // Try to find user by Supabase auth ID
  let user = await prisma.user.findUnique({
    where: { authId: supabaseUserId },
  });

  if (!user) {
    // Try to find by email
    user = await prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      // Update existing user with auth ID and any additional data
      const updateData: any = {
        authId: supabaseUserId,
        name: name || user.name,
        avatarUrl: avatarUrl || user.avatarUrl,
      };

      // Add additional data if provided and not already set
      if (additionalData) {
        const userData = user as any;
        if (additionalData.timezone && !userData.timezone) updateData.timezone = additionalData.timezone;
        if (additionalData.companyName && !userData.companyName) updateData.companyName = additionalData.companyName;
        if (additionalData.phone && !userData.phone) updateData.phone = additionalData.phone;
        if (additionalData.position && !userData.position) updateData.position = additionalData.position;
        if (additionalData.department && !userData.department) updateData.department = additionalData.department;
        if (additionalData.address && !userData.address) updateData.address = additionalData.address;
        if (additionalData.city && !userData.city) updateData.city = additionalData.city;
        if (additionalData.state && !userData.state) updateData.state = additionalData.state;
        if (additionalData.country && !userData.country) updateData.country = additionalData.country;
        if (additionalData.zipCode && !userData.zipCode) updateData.zipCode = additionalData.zipCode;
      }

      user = await prisma.user.update({
        where: { email },
        data: updateData,
      });
    } else {
      // Create new user with all available data
      const createData: any = {
        email,
        name: name || email.split('@')[0],
        avatarUrl,
        authId: supabaseUserId,
        role: 'user',
        // NOTE: Phone numbers are no longer auto-created here
        // Users must add their own phone numbers via the UI
        // This prevents unique constraint violations when users log in multiple times
      };

      // Add all additional data to the new user
      if (additionalData) {
        if (additionalData.timezone) createData.timezone = additionalData.timezone;
        if (additionalData.companyName) createData.companyName = additionalData.companyName;
        if (additionalData.phone) createData.phone = additionalData.phone;
        if (additionalData.position) createData.position = additionalData.position;
        if (additionalData.department) createData.department = additionalData.department;
        if (additionalData.address) createData.address = additionalData.address;
        if (additionalData.city) createData.city = additionalData.city;
        if (additionalData.state) createData.state = additionalData.state;
        // Infer country from locale or additional data
        if (additionalData.country) {
          createData.country = additionalData.country;
        } else if (additionalData.locale) {
          // Try to extract country from locale (e.g., "en-US" -> "United States")
          const countryCode = additionalData.locale.split('-')[1];
          if (countryCode) {
            createData.country = getCountryFromCode(countryCode);
          }
        }
        if (additionalData.zipCode) createData.zipCode = additionalData.zipCode;
      }

      user = await prisma.user.create({
        data: createData,
      });
      isNewUser = true;
      console.log('✅ Created new user with captured data:', {
        email: user.email,
        timezone: (user as any).timezone,
        country: (user as any).country,
      });
    }
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role,
    authId: user.authId,
    isNewUser,
  };
}

/**
 * Helper function to get country name from country code
 */
function getCountryFromCode(code: string): string {
  const countryMap: Record<string, string> = {
    US: 'United States',
    TH: 'Thailand',
    GB: 'United Kingdom',
    CA: 'Canada',
    AU: 'Australia',
    JP: 'Japan',
    SG: 'Singapore',
    IN: 'India',
    DE: 'Germany',
    FR: 'France',
    // Add more as needed
  };
  return countryMap[code.toUpperCase()] || code;
}

/**
 * Verify Supabase JWT token
 */
export async function verifySupabaseToken(token: string) {
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  
  if (error) {
    throw new Error(`Token verification failed: ${error.message}`);
  }

  return data.user;
}

/**
 * Get user from session
 */
export async function getUserFromSession(): Promise<AuthUser | null> {
  const session = await getSession();
  
  if (!session?.user) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { authId: session.user.id },
  });

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role,
    authId: user.authId,
  };
}

/**
 * Refresh access token
 */
export async function refreshAccessToken() {
  const { data, error } = await supabase.auth.refreshSession();
  
  if (error) {
    throw new Error(`Token refresh failed: ${error.message}`);
  }

  return data.session;
}
