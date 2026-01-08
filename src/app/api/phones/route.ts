import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

/**
 * GET /api/phones
 * Fetch phone numbers for the authenticated user
 * Query params:
 * - isActive: boolean - Filter by active status
 * - country: string - Filter by country
 * - type: string - Filter by type (local, toll-free, international)
 * - available: boolean - Filter unassigned numbers only
 */
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;

    const searchParams = request.nextUrl.searchParams;
    const isActive = searchParams.get('isActive');
    const country = searchParams.get('country');
    const type = searchParams.get('type');
    const available = searchParams.get('available');

    // Build dynamic where clause - always filter by authenticated user
    const whereClause: any = user.role === 'admin'
      ? {} // Admins can see all phone numbers
      : { userId: user.userId }; // Regular users only see their own

    if (isActive !== null) {
      whereClause.isActive = isActive === 'true';
    }

    if (country) {
      whereClause.country = country;
    }

    if (type) {
      whereClause.type = type;
    }

    // Filter for available (unassigned) numbers
    if (available === 'true') {
      whereClause.agentConfigs = {
        none: {},
      };
    }

    const phoneNumbers = await prisma.phoneNumber.findMany({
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
        agentConfigs: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
      },
    });

    // Transform response to include assignment info
    const transformedNumbers = phoneNumbers.map((phone) => ({
      ...phone,
      isAssigned: phone.agentConfigs.length > 0,
      assignedAgents: phone.agentConfigs,
    }));

    return NextResponse.json({ phoneNumbers: transformedNumbers });
  } catch (error) {
    console.error('Error fetching phone numbers:', error);
    return NextResponse.json({ error: 'Failed to fetch phone numbers' }, { status: 500 });
  }
}
