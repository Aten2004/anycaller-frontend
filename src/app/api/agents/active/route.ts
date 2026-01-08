// API Route for Getting Active Agent Configuration
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/agents/active - Get currently active agent configuration
export async function GET() {
  try {
    const config = await prisma.agentConfig.findFirst({
      where: { isActive: true },
    });

    if (!config) {
      return NextResponse.json(
        { error: 'No active agent configuration found' },
        { status: 404 }
      );
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error fetching active agent configuration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch active agent configuration' },
      { status: 500 }
    );
  }
}
