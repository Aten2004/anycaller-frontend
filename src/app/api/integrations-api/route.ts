import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

export async function GET(request: NextRequest) {
  // Require authentication
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return authResult.error;
  }

  const { user } = authResult;

  try {
    // Filter integrations by user (admins see all)
    const integrations = await prisma.integration.findMany({
      where: user.role === 'admin' ? undefined : { userId: user.userId },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ integrations });
  } catch (error) {
    console.error('Error fetching integrations:', error);
    return NextResponse.json({ error: 'Failed to fetch integrations' }, { status: 500 });
  }
}
