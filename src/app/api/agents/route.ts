// API Route for Agent Configurations using Prisma
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

// GET /api/agents - Get all agent configurations for the authenticated user
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;

    // Build where clause based on user role
    const whereClause = user.role === 'admin'
      ? {} // Admins can see all agents
      : { userId: user.userId }; // Regular users only see their own agents

    const configs = await prisma.agentConfig.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        phoneNumber: {
          select: {
            id: true,
            number: true,
            type: true,
            country: true,
            countryCode: true,
            isActive: true,
          },
        },
      },
    });

    return NextResponse.json({ configs });
  } catch (error) {
    console.error('Error fetching agent configurations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agent configurations' },
      { status: 500 }
    );
  }
}

// POST /api/agents - Create new agent configuration
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;

    const body = await request.json();

    console.log('📥 [API Create Agent] Received data:', body);

    const {
      userId: bodyUserId,
      name,
      description,
      type,
      model,
      prompt,
      temperature,
      voice,
      greeting,
      language,
      maxDuration,
      tools,
      dataCollection,
      phoneNumberId,
    } = body;

    // Validate required fields
    if (!name || !prompt) {
      return NextResponse.json(
        { error: 'Name and prompt are required' },
        { status: 400 }
      );
    }

    // Use authenticated user's ID (ignore userId from body unless admin)
    const userId = user.role === 'admin' && bodyUserId
      ? bodyUserId
      : user.userId;

    console.log('✅ [API Create Agent] Using userId:', userId, 'for user:', user.email);

    // Verify user exists in database - simplified query
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      console.error('❌ [API Create Agent] User not found in database:', {
        userId,
        userEmail: user.email,
        userRole: user.role,
      });
      return NextResponse.json(
        { 
          error: 'User account not found in database. Please log out and log in again.',
          details: {
            userId,
            email: user.email,
          }
        },
        { status: 404 }
      );
    }

    console.log('✅ [API Create Agent] User found:', targetUser.email);

    // Note: Users must add phone numbers manually through /api/phones endpoint
    // We no longer auto-create phone numbers to avoid conflicts

    // If phoneNumberId provided, verify it exists, is active, and belongs to the user
    if (phoneNumberId) {
      const phoneNumber = await prisma.phoneNumber.findUnique({
        where: { id: phoneNumberId },
      });

      if (!phoneNumber) {
        return NextResponse.json(
          { error: 'Phone number not found' },
          { status: 404 }
        );
      }

      if (!phoneNumber.isActive) {
        return NextResponse.json(
          { error: 'Selected phone number is not active' },
          { status: 400 }
        );
      }

      // Allow admin to assign any phone number, but regular users can only use their own
      if (user.role !== 'admin' && phoneNumber.userId !== userId) {
        return NextResponse.json(
          { error: 'Phone number does not belong to your account' },
          { status: 403 }
        );
      }
    }

    // Create agent configuration
    const config = await prisma.agentConfig.create({
      data: {
        userId: userId,
        name,
        description,
        type: type || 'inbound',
        model: model || 'gpt-4',
        prompt,
        temperature: temperature || 0.8,
        voice: voice || 'alloy',
        greeting,
        language: language || 'th',
        maxDuration,
        phoneNumberId: phoneNumberId || null,
        tools: tools || { endCall: true, detectLanguage: true, transferToHuman: true },
        dataCollection: dataCollection || { enabled: true, types: [] },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        phoneNumber: phoneNumberId ? {
          select: {
            id: true,
            number: true,
            type: true,
            country: true,
            countryCode: true,
            isActive: true,
          },
        } : false,
      },
    });

    console.log('✅ [API Create Agent] Created agent:', config.id, 'for user:', userId);

    return NextResponse.json(config, { status: 201 });
  } catch (error) {
    console.error('Error creating agent:', error);
    return NextResponse.json(
      { error: 'Failed to create agent configuration' },
      { status: 500 }
    );
  }
}