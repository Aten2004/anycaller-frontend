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
      ? undefined // Admins see all call routes
      : { userId: user.userId }; // Regular users see only their routes

    const routes = await prisma.callRoute.findMany({
      where: whereClause,
      orderBy: {
        priority: 'asc',
      },
    });

    return NextResponse.json({ routes });
  } catch (error) {
    console.error('Error fetching call routes:', error);
    return NextResponse.json({ error: 'Failed to fetch call routes' }, { status: 500 });
  }
}
