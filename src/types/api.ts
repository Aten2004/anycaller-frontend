/**
 * API Type Definitions
 * Central type definitions for API requests and responses
 */

import { User } from '@prisma/client';

// ============================================================================
// Authentication Types
// ============================================================================

export interface AuthenticatedUser {
  userId: string;
  email: string;
  name?: string;
  role: 'user' | 'admin';
  avatarUrl?: string;
}

export interface AuthResult {
  user: AuthenticatedUser;
}

export interface AuthErrorResult {
  error: Response;
}

// ============================================================================
// Pagination Types
// ============================================================================

export interface PaginationParams {
  limit: number;
  offset: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

// ============================================================================
// Where Clause Types
// ============================================================================

export interface UserWhereInput {
  userId?: string;
  role?: string;
  email?: string;
}

export interface AgentWhereInput {
  userId?: string;
  type?: string;
  isActive?: boolean;
  id?: string;
}

export interface CallLogWhereInput {
  configId?: {
    in: string[];
  };
}

// ============================================================================
// Request Body Types
// ============================================================================

export interface CreateAgentRequest {
  name: string;
  description?: string;
  type?: 'inbound' | 'outbound';
  model?: string;
  prompt: string;
  temperature?: number;
  voice?: string;
  greeting?: string;
  language?: string;
  maxDuration?: number;
  tools?: Record<string, any>;
  dataCollection?: Record<string, any>;
  phoneNumberId?: string;
  userId?: string; // Only for admin
}

export interface UpdateAgentRequest {
  name?: string;
  description?: string;
  type?: 'inbound' | 'outbound';
  model?: string;
  prompt?: string;
  temperature?: number;
  voice?: string;
  greeting?: string;
  language?: string;
  maxDuration?: number;
  tools?: Record<string, any>;
  dataCollection?: Record<string, any>;
  phoneNumberId?: string;
  isActive?: boolean;
}

export interface UpdateUserRequest {
  name?: string;
  companyName?: string;
  phone?: string;
  position?: string;
  department?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  timezone?: string;
}

export interface CreateCheckoutRequest {
  priceId: string;
  planName?: string;
  billingPeriod?: 'monthly' | 'yearly';
}

export interface CreateCreditCheckoutRequest {
  priceId: string;
  packageName?: string;
  credits: number;
  price: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreatePhoneNumberRequest {
  number: string;
  type: string;
  country: string;
  countryCode: string;
  monthlyFee?: number;
}

export interface CreateCampaignRequest {
  name: string;
  description?: string;
  agentId: string;
  phoneNumberId: string;
  recipientList: string[];
  scheduledAt?: Date;
}

// ============================================================================
// Response Types
// ============================================================================

export interface ApiErrorResponse {
  error: string;
  details?: string;
  code?: string;
}

export interface ApiSuccessResponse<T = any> {
  data?: T;
  message?: string;
  success?: boolean;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string | null;
  role: 'user' | 'admin';
  avatarUrl: string | null;
  callCredits: number;
}

export interface DashboardStatsResponse {
  stats: {
    totalCalls: number;
    activeCalls: number;
    completedCalls: number;
    totalAgents: number;
    activeAgents: number;
    avgDuration: string;
    totalMessages: number;
  };
  cards: Array<{
    title: string;
    value: string;
    change: string;
    trend: 'up' | 'down' | 'stable';
    icon: string;
  }>;
}

export interface ProfileResponse {
  profile: User;
  usageMetrics: {
    totalCalls: number;
    activeAgents: number;
    monthlyMinutes: string;
    averageCallDuration: string;
    integrations: number;
  };
}

export interface StripeCheckoutResponse {
  sessionId: string;
  url: string;
}

// ============================================================================
// Select Field Types (for Prisma)
// ============================================================================

export const USER_SELECT = {
  id: true,
  email: true,
  name: true,
} as const;

export const PHONE_NUMBER_SELECT = {
  id: true,
  number: true,
  type: true,
  country: true,
  countryCode: true,
  isActive: true,
} as const;

export const AGENT_USER_SELECT = {
  user: {
    select: USER_SELECT,
  },
} as const;

export const AGENT_PHONE_SELECT = {
  phoneNumber: {
    select: PHONE_NUMBER_SELECT,
  },
} as const;
