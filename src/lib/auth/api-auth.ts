/**
 * API Authentication Utilities
 * Helper functions for authenticating and authorizing API requests
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, type JWTPayload } from './auth-utils';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: string;
  name?: string;
  avatarUrl?: string;
}

/**
 * Get authenticated user from request headers or cookie
 * The middleware adds user info to headers after verifying the token
 */
export function getAuthenticatedUser(request: NextRequest): AuthenticatedUser | null {
  // Try to get from headers (set by middleware)
  const userId = request.headers.get('x-user-id');
  const email = request.headers.get('x-user-email');
  const role = request.headers.get('x-user-role');

  if (userId && email && role) {
    return {
      userId,
      email,
      role,
    };
  }

  // Fallback: try to get from cookie and verify
  const token = request.cookies.get('auth-token')?.value;

  if (!token) {
    return null;
  }

  const payload = verifyToken(token);

  if (!payload) {
    return null;
  }

  return {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    name: payload.name,
    avatarUrl: payload.avatarUrl,
  };
}

/**
 * Require authentication for API route
 * Returns the authenticated user or sends 401 response
 */
export function requireAuth(request: NextRequest):
  { user: AuthenticatedUser } | { error: NextResponse } {

  const user = getAuthenticatedUser(request);

  if (!user) {
    return {
      error: NextResponse.json(
        { error: 'Unauthorized - Authentication required' },
        { status: 401 }
      ),
    };
  }

  return { user };
}

/**
 * Require admin role for API route
 * Returns the authenticated admin user or sends 403 response
 */
export function requireAdmin(request: NextRequest):
  { user: AuthenticatedUser } | { error: NextResponse } {

  const authResult = requireAuth(request);

  if ('error' in authResult) {
    return authResult;
  }

  if (authResult.user.role !== 'admin') {
    return {
      error: NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      ),
    };
  }

  return authResult;
}

/**
 * Check if user has permission to access a resource
 * @param user - The authenticated user
 * @param resourceUserId - The userId who owns the resource
 * @returns true if user can access the resource
 */
export function canAccessResource(
  user: AuthenticatedUser,
  resourceUserId: string | null | undefined
): boolean {
  // Admins can access all resources
  if (user.role === 'admin') {
    return true;
  }

  // Users can only access their own resources
  return user.userId === resourceUserId;
}

/**
 * Require resource ownership or admin role
 * Returns success or error response
 */
export function requireOwnership(
  user: AuthenticatedUser,
  resourceUserId: string | null | undefined
): { success: true } | { error: NextResponse } {

  if (!canAccessResource(user, resourceUserId)) {
    return {
      error: NextResponse.json(
        { error: 'Forbidden - You do not have permission to access this resource' },
        { status: 403 }
      ),
    };
  }

  return { success: true };
}

/**
 * Validate that the request body userId matches the authenticated user
 * (unless user is admin)
 */
export function validateUserIdInBody(
  user: AuthenticatedUser,
  bodyUserId: string | null | undefined
): { success: true } | { error: NextResponse } {

  // Admins can act on behalf of any user
  if (user.role === 'admin') {
    return { success: true };
  }

  // Regular users can only use their own userId
  if (bodyUserId && bodyUserId !== user.userId) {
    return {
      error: NextResponse.json(
        { error: 'Forbidden - You can only perform actions for your own account' },
        { status: 403 }
      ),
    };
  }

  return { success: true };
}

/**
 * Verify admin token from request
 * Used specifically for admin API routes that need custom admin authentication
 * @deprecated Use requireAdmin() instead for consistency
 */
export function verifyAdminToken(request: NextRequest): {
  user: AuthenticatedUser;
  token: string;
} | { error: NextResponse } {
  const token = request.cookies.get('admin-token')?.value ||
                request.cookies.get('auth-token')?.value;

  if (!token) {
    return {
      error: NextResponse.json(
        { error: 'Unauthorized - Admin authentication required' },
        { status: 401 }
      ),
    };
  }

  const payload = verifyToken(token);

  if (!payload || payload.role !== 'admin') {
    return {
      error: NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      ),
    };
  }

  return {
    user: {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      name: payload.name,
      avatarUrl: payload.avatarUrl,
    },
    token,
  };
}
