import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

export async function GET(request: NextRequest) {
  try {
    // ตรวจสอบสิทธิ์ (Authentication)
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;

    // เตรียม Pagination
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    // สร้างเงื่อนไขการดึงข้อมูลตาม Role
    let whereClause: any = {};

    if (user.role !== 'admin') {
      const userAgents = await prisma.agentConfig.findMany({
        where: { userId: user.userId },
        select: { id: true },
      });

      const agentIds = userAgents.map((agent) => agent.id);

      whereClause = {
        configId: {
          in: agentIds,
        },
      };
    }

    // ดึงข้อมูลจาก DB
    const [rawLogs, total] = await Promise.all([
      prisma.conversationLog.findMany({
        where: whereClause,
        orderBy: { startTime: 'desc' },
        take: limit,
        skip: offset,
        include: {
          config: {
            select: {
              id: true,
              name: true,
              type: true,
              userId: true,
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
      prisma.conversationLog.count({
        where: whereClause,
      }),
    ]);

    // แปลงข้อมูล (Mapping)
    const logs = rawLogs.map((log: any) => ({
      id: log.id,
      
      phoneNumber: log.callerNumber || log.from || "Unknown",
      callerName: log.contactName || log.contact_name || null,
      duration: log.duration || 0,
      status: (log.status || 'completed').toLowerCase(),
      type: (log.direction || 'inbound').toLowerCase(),
      audioUrl: log.recordingUrl || log.recording_url || null, 
      
      messages: log.messages || [], 

      transcript: log.transcript || log.conversation_summary || null,

      createdAt: log.startTime || log.createdAt, 
      agentName: log.config?.name || 'Unknown Agent',
    }));

    // ส่งกลับ JSON
    return NextResponse.json({
      success: true,
      data: logs,
      logs: logs, 
      total,
      limit,
      offset,
    });

  } catch (error) {
    console.error('Error fetching call logs:', error);

    return NextResponse.json({
      success: false,
      data: [],
      logs: [],
      total: 0,
      error: 'Internal Server Error'
    }, { status: 500 });
  }
}