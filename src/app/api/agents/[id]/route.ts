// API Route for Single Agent Configuration
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, requireOwnership } from '@/lib/auth/api-auth';

// GET /api/agents/[id] - Get specific agent configuration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;
    const { id } = await params;

    const config = await prisma.agentConfig.findUnique({
      where: { id },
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

    if (!config) {
      return NextResponse.json(
        { error: 'Agent configuration not found' },
        { status: 404 }
      );
    }

    // Check if user owns this agent or is admin
    const ownershipCheck = requireOwnership(user, config.userId);
    if ('error' in ownershipCheck) {
      return ownershipCheck.error;
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error fetching agent configuration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agent configuration' },
      { status: 500 }
    );
  }
}

// PUT /api/agents/[id] - Update agent configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;
    const { id } = await params;
    const body = await request.json();

    // First, verify the agent exists and check ownership
    const existingConfig = await prisma.agentConfig.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!existingConfig) {
      return NextResponse.json(
        { error: 'Agent configuration not found' },
        { status: 404 }
      );
    }

    // Check if user owns this agent or is admin
    const ownershipCheck = requireOwnership(user, existingConfig.userId);
    if ('error' in ownershipCheck) {
      return ownershipCheck.error;
    }

    // Prevent changing userId (security)
    const { userId: _, ...updateData } = body;

    // If phoneNumberId is being changed, verify it belongs to the user
    if (updateData.phoneNumberId) {
      const phoneNumber = await prisma.phoneNumber.findUnique({
        where: { id: updateData.phoneNumberId },
      });

      if (!phoneNumber) {
        return NextResponse.json(
          { error: 'Phone number not found' },
          { status: 404 }
        );
      }

      // Allow admin to assign any phone number, but regular users can only use their own
      if (user.role !== 'admin' && phoneNumber.userId !== existingConfig.userId) {
        return NextResponse.json(
          { error: 'Phone number does not belong to this user' },
          { status: 403 }
        );
      }
    }

    const config = await prisma.agentConfig.update({
      where: { id },
      data: {
        ...updateData,
        updatedAt: new Date(),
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

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error updating agent configuration:', error);
    return NextResponse.json(
      { error: 'Failed to update agent configuration' },
      { status: 500 }
    );
  }
}

// DELETE /api/agents/[id] - Delete agent configuration
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;
    const { id } = await params;

    // First, verify the agent exists and check ownership
    const existingConfig = await prisma.agentConfig.findUnique({
      where: { id },
      select: { id: true, userId: true, name: true },
    });

    if (!existingConfig) {
      return NextResponse.json(
        { error: 'Agent configuration not found' },
        { status: 404 }
      );
    }

    // Check if user owns this agent or is admin
    const ownershipCheck = requireOwnership(user, existingConfig.userId);
    if ('error' in ownershipCheck) {
      return ownershipCheck.error;
    }

    await prisma.agentConfig.delete({
      where: { id },
    });

    console.log(`✅ Deleted agent ${existingConfig.name} (${id}) by user ${user.email}`);

    return NextResponse.json({
      status: 'deleted',
      id
    });
  } catch (error) {
    console.error('Error deleting agent configuration:', error);
    return NextResponse.json(
      { error: 'Failed to delete agent configuration' },
      { status: 500 }
    );
  }
}
