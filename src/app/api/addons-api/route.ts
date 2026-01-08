import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

export async function GET(request: NextRequest) {
  // Require authentication
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return authResult.error;
  }

  try {
    // Fetch all addons (addons are shared across all users)
    const addons = await prisma.addon.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ addons });
  } catch (error) {
    console.error('Error fetching addons:', error);
    return NextResponse.json({ error: 'Failed to fetch addons' }, { status: 500 });
  }
}
