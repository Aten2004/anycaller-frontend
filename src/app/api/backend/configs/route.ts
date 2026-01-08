import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const configs = await prisma.agentConfig.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ configs });
  } catch (error) {
    console.error('Error fetching configurations:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const config = await prisma.agentConfig.create({
      data: {
        name: body.name,
        description: body.description,
        type: body.type || 'inbound',
        isActive: body.isActive ?? false,
        model: body.model || 'gpt-4',
        prompt: body.prompt,
        temperature: body.temperature ?? 0.7,
        voice: body.voice || 'alloy',
        greeting: body.greeting,
        language: body.language || 'en',
        maxDuration: body.maxDuration,
        tools: body.tools,
        dataCollection: body.dataCollection,
        userId: body.userId,
        phoneNumberId: body.phoneNumberId,
      },
    });

    return NextResponse.json(config, { status: 201 });
  } catch (error) {
    console.error('Error creating configuration:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
