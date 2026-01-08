import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

export async function GET(request: NextRequest) {
  const authResult = requireAuth(request);
  if ('error' in authResult) return authResult.error;
  const { user } = authResult;

  try {
    const whereClause = user.role === 'admin' ? {} : { userId: user.userId };
    
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [agents, logs, realTotalCalls, todayStats] = await Promise.all([
      prisma.agentConfig.findMany({ where: whereClause }),
      prisma.conversationLog.findMany({
        where: { config: whereClause },
        orderBy: { createdAt: 'desc' },
        take: 1000, 
      }),
      prisma.conversationLog.count({ where: { config: whereClause } }),
      // ดึงสถิติของวันนี้โดยเฉพาะ
      prisma.conversationLog.aggregate({
        where: {
          config: whereClause,
          createdAt: { gte: startOfToday }
        },
        _count: true,
        _sum: { duration: true }
      })
    ]);

    // คำนวณสถิติรวม (Total)
    const callsWithDuration = logs.filter(log => log.duration);
    const totalDurationSeconds = callsWithDuration.reduce((sum, log) => sum + (log.duration || 0), 0);
    const totalCost = (totalDurationSeconds / 60) * 0.15;
    const avgDurationSeconds = callsWithDuration.length > 0 ? Math.round(totalDurationSeconds / callsWithDuration.length) : 0;
    const completedCalls = logs.filter(log => log.endTime).length;

    // คำนวณสถิติวันนี้ (Today)
    const todayCalls = todayStats._count || 0;
    const todayDurationSeconds = todayStats._sum.duration || 0;
    const todayCost = (todayDurationSeconds / 60) * 0.15;

    // Active Calls Logic (กรองสายที่ค้างเกิน 1 ชม.)
    const activeCalls = logs.filter(log => !log.endTime && new Date(log.createdAt).getTime() > Date.now() - 3600000).length;

    const stats = {
      totalCalls: realTotalCalls,
      activeCalls,
      completedCalls,
      totalAgents: agents.length,
      activeAgents: agents.filter(a => a.isActive).length,
      avgDuration: `${Math.floor(avgDurationSeconds / 60)}:${(avgDurationSeconds % 60).toString().padStart(2, '0')}`,
      totalMessages: 0,
      totalCost: totalCost.toFixed(2)
    };

    // สร้างรูปแบบ Cards สำหรับแสดงผล
    const cards = [
      {
        title: 'Total Cost',
        value: `$${totalCost.toFixed(2)}`,
        change: `+$${todayCost.toFixed(2)} Today`,
        trend: todayCost > 0 ? 'up' : 'stable' as const,
        icon: 'dollar-sign',
      },
      {
        title: 'Total Calls',
        value: realTotalCalls.toString(),
        change: `+${todayCalls} Today`,
        trend: todayCalls > 0 ? 'up' : 'stable' as const,
        icon: 'phone',
      },
      {
        title: 'Active Calls',
        value: activeCalls.toString(),
        change: 'Live Now',
        trend: activeCalls > 0 ? 'up' : 'stable' as const,
        icon: 'phone-call',
      },
      {
        title: 'Active Agents',
        value: stats.activeAgents.toString(),
        change: 'Online',
        trend: 'up' as const,
        icon: 'users',
      },
      {
        title: 'Avg Duration',
        value: stats.avgDuration,
        change: 'Min/Call',
        trend: 'stable' as const,
        icon: 'clock',
      },
    ];

    return NextResponse.json({
      stats,
      cards,
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    
    return NextResponse.json({
      stats: {
        totalCalls: 0,
        activeCalls: 0,
        completedCalls: 0,
        totalAgents: 0,
        activeAgents: 0,
        avgDuration: '0:00',
        totalMessages: 0,
        totalCost: '0.00'
      },
      cards: [],
    });
  }
}