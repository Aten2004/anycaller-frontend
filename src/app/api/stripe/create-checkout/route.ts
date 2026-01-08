/**
 * Stripe Checkout Session API
 * Creates a new checkout session for subscription
 */

import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe-server';
import { verifyToken } from '@/lib/auth/auth-utils';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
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

    const { priceId, planName, billingPeriod } = await request.json();

    if (!priceId) {
      return NextResponse.json({ error: 'Price ID is required' }, { status: 400 });
    }

    // Get or create Stripe customer
    let customerId: string | undefined;
    
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { stripeCustomerId: true, email: true, name: true },
    });

    if (!user) {
      console.error(`User not found in database. Token userId: ${payload.userId}, email: ${payload.email}`);
      return NextResponse.json(
        { 
          error: 'User account not found. Please log in again.',
          details: 'Your session is valid but your user account could not be found in the database.'
        },
        { status: 404 }
      );
    }

    if (user.stripeCustomerId) {
      customerId = user.stripeCustomerId;
    } else {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email || payload.email,
        name: user.name || undefined,
        metadata: {
          userId: payload.userId,
        },
      });
      
      customerId = customer.id;
      
      // Update user with customer ID
      await prisma.user.update({
        where: { id: payload.userId },
        data: { stripeCustomerId: customerId },
      });
    }

    // Get the base URL for redirects
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 
                    process.env.NEXT_PUBLIC_SITE_URL ||
                    (request.headers.get('origin') || 'http://localhost:3000');

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/payment?canceled=true`,
      metadata: {
        userId: payload.userId,
        planName: planName,
        billingPeriod: billingPeriod || 'monthly',
      },
      subscription_data: {
        metadata: {
          userId: payload.userId,
          planName: planName,
          billingPeriod: billingPeriod || 'monthly',
        },
        trial_period_days: 0, // Set to 7 or 14 for free trial
      },
      allow_promotion_codes: true, // Allow users to enter discount codes
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
