// API Route for Activating Agent Configuration
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// POST /api/agents/activate - Activate an agent configuration
export async function POST(request: NextRequest) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Agent ID is required' },
        { status: 400 }
      );
    }

    // Check if agent exists first
    const existingAgent = await prisma.agentConfig.findUnique({
      where: { id },
    });

    if (!existingAgent) {
      console.error('Agent not found:', id);
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    // Deactivate all agents first
    await prisma.agentConfig.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    // Activate the selected agent
    const config = await prisma.agentConfig.update({
      where: { id },
      data: { isActive: true },
    });

    return NextResponse.json(config);
  } catch (error) {
    console.error('Error activating agent:', error);
    return NextResponse.json(
      { error: 'Failed to activate agent configuration' },
      { status: 500 }
    );
  }
}
