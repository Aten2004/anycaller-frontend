/**
 * Authentication Module Index
 * Central export point for all authentication functionality
 */

// Supabase client
export { supabase, supabaseAdmin } from './supabase';

// Google OAuth
export {
  googleOAuthConfig,
  getGoogleAuthUrl,
  exchangeCodeForToken,
  getGoogleUserInfo,
} from './google-oauth';

// Auth service
export {
  signInWithGoogle,
  signOut,
  getSession,
  syncUserWithDatabase,
  verifySupabaseToken,
  getUserFromSession,
  refreshAccessToken,
} from './auth-service';

// Auth utilities
export {
  generateToken,
  verifyToken,
  setAuthCookie,
  getAuthCookie,
  clearAuthCookie,
  generateState,
  isValidRedirectUrl,
} from './auth-utils';

// Types
export type { AuthUser } from './auth-service';
export type { JWTPayload } from './auth-utils';
