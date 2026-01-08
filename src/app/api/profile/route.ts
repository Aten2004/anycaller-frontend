import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

// GET - Fetch user profile with statistics
export async function GET(request: NextRequest) {
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return authResult.error;
  }

  const { user } = authResult;

  try {
    // Fetch user data with related statistics
    const [userData, agentStats, callStats, integrationStats] = await Promise.all([
      prisma.user.findUnique({
        where: { id: user.userId },
        include: {
          phoneNumbers: true,
        },
      }),
      prisma.agentConfig.count({
        where: { userId: user.userId, isActive: true },
      }),
      prisma.conversationLog.aggregate({
        where: {
          config: {
            userId: user.userId,
          },
        },
        _count: true,
        _avg: {
          duration: true,
        },
      }),
      prisma.integration.count({
        where: { userId: user.userId, isActive: true },
      }),
    ]);

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Calculate total call minutes
    const totalMinutes = Math.round((callStats._avg.duration || 0) * (callStats._count || 0) / 60);

    // Format usage metrics
    const usageMetrics = {
      totalCalls: callStats._count || 0,
      activeAgents: agentStats,
      monthlyMinutes: totalMinutes.toLocaleString(),
      averageCallDuration: callStats._avg.duration
        ? `${Math.floor(callStats._avg.duration / 60)}m ${callStats._avg.duration % 60}s`
        : '0m 0s',
      integrations: integrationStats,
    };

    return NextResponse.json({
      profile: userData,
      usageMetrics,
    });
  } catch (error) {
    console.error('Error fetching profile:', error);

    // Check if it's a database connection error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const isDatabaseError = errorMessage.includes("Can't reach database server") ||
                           errorMessage.includes('P1001') ||
                           errorMessage.includes('ECONNREFUSED');

    if (isDatabaseError) {
      // Only return offline status for actual database connection errors
      return NextResponse.json(
        {
          error: 'Database connection failed',
          isDatabaseOffline: true,
          message: 'Unable to connect to database. Please try again later.'
        },
        { status: 503 }
      );
    }

    // For other errors, return actual error
    return NextResponse.json(
      {
        error: 'Failed to fetch profile',
        message: errorMessage
      },
      { status: 500 }
    );
  }
}

// PUT - Update user profile
export async function PUT(request: NextRequest) {
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return authResult.error;
  }

  const { user } = authResult;

  try {
    const body = await request.json();

    // Only allow updating specific fields
    const allowedFields = [
      'name',
      'companyName',
      'phone',
      'position',
      'department',
      'address',
      'city',
      'state',
      'country',
      'zipCode',
      'timezone',
    ];

    const updateData: any = {};
    for (const field of allowedFields) {
      if (field in body) {
        updateData[field] = body[field];
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.userId },
      data: updateData,
    });

    return NextResponse.json({ profile: updatedUser });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
