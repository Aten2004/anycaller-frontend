/**
 * Get Current User's Subscription Status
 * Returns subscription details for the authenticated user
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/auth-utils';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Get user subscription details
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        subscriptionPlan: true,
        subscriptionStatus: true,
        billingPeriod: true,
        stripeCurrentPeriodEnd: true,
        trialEndsAt: true,
        stripeCustomerId: true,
        stripeSubscriptionId: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      plan: user.subscriptionPlan || 'free',
      status: user.subscriptionStatus || 'inactive',
      billingPeriod: user.billingPeriod,
      currentPeriodEnd: user.stripeCurrentPeriodEnd,
      trialEndsAt: user.trialEndsAt,
      hasActiveSubscription: user.subscriptionStatus === 'active' || user.subscriptionStatus === 'trialing',
      isCustomer: !!user.stripeCustomerId,
    });
  } catch (error: any) {
    console.error('Error fetching subscription status:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch subscription status' },
      { status: 500 }
    );
  }
}
