/**
 * Standardized API Error Responses
 * Provides consistent error response format across all API endpoints
 */

import { NextResponse } from 'next/server';
import { ApiErrorResponse } from '@/types/api';

export class ApiError {
  /**
   * 400 Bad Request - Invalid request parameters
   */
  static badRequest(message: string, details?: string): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
        details,
      },
      { status: 400 }
    );
  }

  /**
   * 401 Unauthorized - Authentication required
   */
  static unauthorized(message: string = 'Unauthorized - Authentication required'): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
      },
      { status: 401 }
    );
  }

  /**
   * 403 Forbidden - Insufficient permissions
   */
  static forbidden(message: string = 'Forbidden - Insufficient permissions'): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
      },
      { status: 403 }
    );
  }

  /**
   * 404 Not Found - Resource not found
   */
  static notFound(resource: string = 'Resource'): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: `${resource} not found`,
      },
      { status: 404 }
    );
  }

  /**
   * 409 Conflict - Resource already exists or conflict
   */
  static conflict(message: string): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
      },
      { status: 409 }
    );
  }

  /**
   * 422 Unprocessable Entity - Validation error
   */
  static validation(message: string, details?: string): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
        details,
      },
      { status: 422 }
    );
  }

  /**
   * 500 Internal Server Error
   */
  static internal(message: string = 'Internal server error'): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 }
    );
  }

  /**
   * 503 Service Unavailable - Database or service offline
   */
  static serviceUnavailable(message: string = 'Service temporarily unavailable'): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
      },
      { status: 503 }
    );
  }

  /**
   * Custom error with specific status code
   */
  static custom(message: string, status: number, details?: string): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: message,
        details,
      },
      { status }
    );
  }

  /**
   * Handle Prisma database errors
   */
  static fromPrismaError(error: any): NextResponse<ApiErrorResponse> {
    // P1001 - Can't reach database server
    if (error.code === 'P1001') {
      return NextResponse.json(
        {
          error: 'Database connection failed',
          details: 'Unable to connect to database. Please try again later.',
          code: 'P1001',
        },
        { status: 503 }
      );
    }

    // P2002 - Unique constraint failed
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          error: 'Duplicate entry',
          details: error.meta?.target ? `${error.meta.target.join(', ')} already exists` : undefined,
          code: 'P2002',
        },
        { status: 409 }
      );
    }

    // P2025 - Record not found
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          error: 'Record not found',
          code: 'P2025',
        },
        { status: 404 }
      );
    }

    // Generic Prisma error
    return NextResponse.json(
      {
        error: 'Database error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }

  /**
   * Handle Stripe errors
   */
  static fromStripeError(error: any): NextResponse<ApiErrorResponse> {
    return NextResponse.json(
      {
        error: error.message || 'Payment processing error',
        details: error.type,
      },
      { status: error.statusCode || 500 }
    );
  }
}

/**
 * Log error with context
 */
export function logError(context: string, error: any): void {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] [${context}] Error:`, error);

  // In production, you might want to send to error tracking service
  // e.g., Sentry.captureException(error, { tags: { context } });
}

/**
 * Handle errors in API routes
 */
export function handleApiError(context: string, error: any): NextResponse<ApiErrorResponse> {
  logError(context, error);

  // Prisma errors
  if (error.code && error.code.startsWith('P')) {
    return ApiError.fromPrismaError(error);
  }

  // Stripe errors
  if (error.type && error.type.includes('Stripe')) {
    return ApiError.fromStripeError(error);
  }

  // Custom API errors
  if (error instanceof Error) {
    return ApiError.internal(
      process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    );
  }

  // Unknown errors
  return ApiError.internal();
}
