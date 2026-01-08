/**
 * API Utility Functions
 * Common utility functions used across API routes
 */

import { NextRequest } from 'next/server';
import { PaginationParams, AuthenticatedUser, AgentWhereInput } from '@/types/api';
import { prisma } from './prisma';
import { ApiError } from './api-errors';

// ============================================================================
// Pagination Utilities
// ============================================================================

/**
 * Parse pagination parameters from URL search params
 * @param searchParams - URL search params
 * @param defaultLimit - Default limit (default: 50)
 * @param maxLimit - Maximum allowed limit (default: 100)
 */
export function parsePaginationParams(
  searchParams: URLSearchParams,
  defaultLimit: number = 50,
  maxLimit: number = 100
): PaginationParams {
  const limit = Math.min(
    parseInt(searchParams.get('limit') || String(defaultLimit)),
    maxLimit
  );
  const offset = parseInt(searchParams.get('offset') || '0');

  return { limit, offset };
}

/**
 * Parse pagination from NextRequest
 */
export function getPaginationFromRequest(
  request: NextRequest,
  defaultLimit?: number,
  maxLimit?: number
): PaginationParams {
  const { searchParams } = new URL(request.url);
  return parsePaginationParams(searchParams, defaultLimit, maxLimit);
}

// ============================================================================
// Where Clause Builders
// ============================================================================

/**
 * Build where clause based on user role
 * Admin users get empty clause (see all), regular users get filtered by userId
 *
 * @param user - Authenticated user
 * @param field - Field name to filter by (default: 'userId')
 * @returns Where clause object
 */
export function buildWhereClause(
  user: AuthenticatedUser,
  field: string = 'userId'
): Record<string, any> {
  return user.role === 'admin' ? {} : { [field]: user.userId };
}

/**
 * Build where clause for agent queries with additional filters
 */
export function buildAgentWhereClause(
  user: AuthenticatedUser,
  filters?: Partial<AgentWhereInput>
): AgentWhereInput {
  const baseClause = buildWhereClause(user);
  return { ...baseClause, ...filters };
}

/**
 * Build where clause for call logs (requires agent ownership check)
 */
export async function buildCallLogWhereClause(
  user: AuthenticatedUser
): Promise<{ configId?: { in: string[] } }> {
  if (user.role === 'admin') {
    return {}; // Admins see all logs
  }

  // Get user's agent IDs
  const userAgents = await prisma.agentConfig.findMany({
    where: { userId: user.userId },
    select: { id: true },
  });

  const agentIds = userAgents.map((agent) => agent.id);

  return {
    configId: {
      in: agentIds,
    },
  };
}

// ============================================================================
// Resource Validation Utilities
// ============================================================================

/**
 * Verify user exists in database
 * @throws ApiError.notFound if user doesn't exist
 */
export async function verifyUserExists(
  userId: string,
  selectFields?: Record<string, any>
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: selectFields || { id: true, email: true, name: true },
  });

  if (!user) {
    throw ApiError.notFound('User');
  }

  return user;
}

/**
 * Validate phone number assignment
 * Checks: existence, active status, and ownership
 */
export async function validatePhoneNumber(
  phoneNumberId: string,
  userId: string,
  isAdmin: boolean
) {
  const phoneNumber = await prisma.phoneNumber.findUnique({
    where: { id: phoneNumberId },
  });

  if (!phoneNumber) {
    throw ApiError.notFound('Phone number');
  }

  if (!phoneNumber.isActive) {
    throw ApiError.badRequest('Selected phone number is not active');
  }

  // Allow admin to assign any phone number, but regular users can only use their own
  if (!isAdmin && phoneNumber.userId !== userId) {
    throw ApiError.forbidden('Phone number does not belong to your account');
  }

  return phoneNumber;
}

/**
 * Ensure user has at least one phone number
 * Auto-creates default phone number if user doesn't have one
 */
export async function ensureUserHasPhoneNumber(userId: string): Promise<void> {
  const existingPhoneNumbers = await prisma.phoneNumber.findMany({
    where: { userId, isActive: true },
  });

  if (existingPhoneNumbers.length === 0) {
    await prisma.phoneNumber.create({
      data: {
        userId,
        number: '+66975311326', // Default number
        type: 'local',
        country: 'Thailand',
        countryCode: '+66',
        isActive: true,
        monthlyFee: 0,
      },
    });
    console.log('✅ Auto-created default phone number for user:', userId);
  }
}

/**
 * Verify resource ownership or admin access
 * @throws ApiError.forbidden if not owner and not admin
 */
export function verifyOwnership(
  resourceUserId: string,
  currentUser: AuthenticatedUser
): void {
  if (currentUser.role !== 'admin' && resourceUserId !== currentUser.userId) {
    throw ApiError.forbidden('You do not have permission to access this resource');
  }
}

/**
 * Determine effective userId for operations
 * Admin can specify userId in request body, regular users use their own
 */
export function getEffectiveUserId(
  user: AuthenticatedUser,
  requestedUserId?: string
): string {
  return user.role === 'admin' && requestedUserId ? requestedUserId : user.userId;
}

// ============================================================================
// Request Body Utilities
// ============================================================================

/**
 * Safely parse JSON request body
 * @throws ApiError.badRequest if JSON is invalid
 */
export async function parseRequestBody<T>(request: NextRequest): Promise<T> {
  try {
    return await request.json();
  } catch (error) {
    throw ApiError.badRequest('Invalid JSON in request body');
  }
}

/**
 * Validate required fields in request body
 * @throws ApiError.badRequest if any required field is missing
 */
export function validateRequiredFields<T extends Record<string, any>>(
  body: T,
  requiredFields: (keyof T)[]
): void {
  const missingFields = requiredFields.filter((field) => !body[field]);

  if (missingFields.length > 0) {
    throw ApiError.badRequest(
      `Missing required fields: ${missingFields.join(', ')}`
    );
  }
}

// ============================================================================
// Base URL Utilities
// ============================================================================

/**
 * Get base URL for redirects (for Stripe, email links, etc.)
 */
export function getBaseUrl(request: NextRequest): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    request.headers.get('origin') ||
    'http://localhost:3000'
  );
}

// ============================================================================
// Database Transaction Helpers
// ============================================================================

/**
 * Execute database operation with error handling
 * Automatically handles Prisma errors and returns appropriate API errors
 */
export async function withDatabaseErrorHandling<T>(
  operation: () => Promise<T>,
  context: string
): Promise<T> {
  try {
    return await operation();
  } catch (error: any) {
    console.error(`[${context}] Database error:`, error);

    // Handle specific Prisma errors
    if (error.code && error.code.startsWith('P')) {
      throw ApiError.fromPrismaError(error);
    }

    throw error;
  }
}
