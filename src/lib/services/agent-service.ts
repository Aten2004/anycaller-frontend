/**
 * Agent Service
 * Business logic for AI agent management
 */

import { prisma } from '../prisma';
import { ApiError } from '../api-errors';
import {
  CreateAgentRequest,
  UpdateAgentRequest,
  AuthenticatedUser,
  USER_SELECT,
  PHONE_NUMBER_SELECT,
} from '@/types/api';
import {
  validatePhoneNumber,
  ensureUserHasPhoneNumber,
  verifyUserExists,
  getEffectiveUserId,
  buildWhereClause,
} from '../api-utils';

// ============================================================================
// Query Operations
// ============================================================================

/**
 * Get all agents for a user (or all if admin)
 */
export async function getAgents(user: AuthenticatedUser) {
  const whereClause = buildWhereClause(user);

  const configs = await prisma.agentConfig.findMany({
    where: whereClause,
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      user: {
        select: USER_SELECT,
      },
      phoneNumber: {
        select: PHONE_NUMBER_SELECT,
      },
    },
  });

  return configs;
}

/**
 * Get single agent by ID
 */
export async function getAgentById(agentId: string, userId: string, isAdmin: boolean) {
  const agent = await prisma.agentConfig.findUnique({
    where: { id: agentId },
    include: {
      user: {
        select: USER_SELECT,
      },
      phoneNumber: {
        select: PHONE_NUMBER_SELECT,
      },
    },
  });

  if (!agent) {
    throw ApiError.notFound('Agent configuration');
  }

  // Check ownership
  if (!isAdmin && agent.userId !== userId) {
    throw ApiError.forbidden('You do not have permission to access this agent');
  }

  return agent;
}

// ============================================================================
// Create Operation
// ============================================================================

/**
 * Create new agent configuration
 */
export async function createAgent(
  data: CreateAgentRequest,
  user: AuthenticatedUser
) {
  // Validate required fields
  if (!data.name || !data.prompt) {
    throw ApiError.badRequest('Name and prompt are required');
  }

  // Determine effective user ID
  const userId = getEffectiveUserId(user, data.userId);

  // Verify user exists
  const targetUser = await verifyUserExists(userId, {
    id: true,
    phoneNumbers: {
      where: { isActive: true },
    },
  });

  // Ensure user has at least one phone number
  await ensureUserHasPhoneNumber(userId);

  // Validate phone number if provided
  if (data.phoneNumberId) {
    await validatePhoneNumber(data.phoneNumberId, userId, user.role === 'admin');
  }

  // Create agent configuration
  const config = await prisma.agentConfig.create({
    data: {
      userId,
      name: data.name,
      description: data.description,
      type: data.type || 'inbound',
      model: data.model || 'gpt-4',
      prompt: data.prompt,
      temperature: data.temperature || 0.8,
      voice: data.voice || 'alloy',
      greeting: data.greeting,
      language: data.language || 'th',
      maxDuration: data.maxDuration,
      phoneNumberId: data.phoneNumberId || null,
      tools: data.tools || {
        endCall: true,
        detectLanguage: true,
        transferToHuman: true,
      },
      dataCollection: data.dataCollection || {
        enabled: true,
        types: [],
      },
    },
    include: {
      user: {
        select: USER_SELECT,
      },
      phoneNumber: data.phoneNumberId
        ? {
            select: PHONE_NUMBER_SELECT,
          }
        : false,
    },
  });

  console.log(`✅ Created agent: ${config.id} for user: ${userId}`);

  return config;
}

// ============================================================================
// Update Operation
// ============================================================================

/**
 * Update agent configuration
 */
export async function updateAgent(
  agentId: string,
  data: UpdateAgentRequest,
  user: AuthenticatedUser
) {
  // Get existing agent and verify ownership
  const existingAgent = await getAgentById(agentId, user.userId, user.role === 'admin');

  // Validate phone number if being updated
  if (data.phoneNumberId) {
    await validatePhoneNumber(
      data.phoneNumberId,
      existingAgent.userId,
      user.role === 'admin'
    );
  }

  // Update agent
  const updatedAgent = await prisma.agentConfig.update({
    where: { id: agentId },
    data: {
      name: data.name,
      description: data.description,
      type: data.type,
      model: data.model,
      prompt: data.prompt,
      temperature: data.temperature,
      voice: data.voice,
      greeting: data.greeting,
      language: data.language,
      maxDuration: data.maxDuration,
      phoneNumberId: data.phoneNumberId,
      tools: data.tools,
      dataCollection: data.dataCollection,
      isActive: data.isActive,
    },
    include: {
      user: {
        select: USER_SELECT,
      },
      phoneNumber: {
        select: PHONE_NUMBER_SELECT,
      },
    },
  });

  console.log(`✅ Updated agent: ${agentId}`);

  return updatedAgent;
}

// ============================================================================
// Delete Operation
// ============================================================================

/**
 * Delete agent configuration
 */
export async function deleteAgent(
  agentId: string,
  user: AuthenticatedUser
) {
  // Get existing agent and verify ownership
  await getAgentById(agentId, user.userId, user.role === 'admin');

  // Delete agent
  await prisma.agentConfig.delete({
    where: { id: agentId },
  });

  console.log(`✅ Deleted agent: ${agentId}`);

  return { success: true };
}

// ============================================================================
// Activation Operations
// ============================================================================

/**
 * Activate agent configuration
 */
export async function activateAgent(agentId: string, user: AuthenticatedUser) {
  const agent = await getAgentById(agentId, user.userId, user.role === 'admin');

  const updated = await prisma.agentConfig.update({
    where: { id: agentId },
    data: { isActive: true },
  });

  console.log(`✅ Activated agent: ${agentId}`);

  return updated;
}

/**
 * Deactivate agent configuration
 */
export async function deactivateAgent(agentId: string, user: AuthenticatedUser) {
  const agent = await getAgentById(agentId, user.userId, user.role === 'admin');

  const updated = await prisma.agentConfig.update({
    where: { id: agentId },
    data: { isActive: false },
  });

  console.log(`✅ Deactivated agent: ${agentId}`);

  return updated;
}
