import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;

    // Build where clause based on user role
    const whereClause: any = user.role === 'admin'
      ? {} // Admins see all campaigns
      : { userId: user.userId }; // Regular users see only their campaigns

    const campaigns = await prisma.campaign.findMany({
      where: whereClause,
      orderBy: {
        startDate: 'desc',
      },
    });

    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json({ error: 'Failed to fetch campaigns' }, { status: 500 });
  }
}
