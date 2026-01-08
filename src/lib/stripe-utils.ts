/**
 * Stripe Utility Functions
 * Common patterns for Stripe integration
 */

import { stripe } from './stripe-server';
import { prisma } from './prisma';
import { NextRequest } from 'next/server';
import { ApiError } from './api-errors';

// ============================================================================
// Customer Management
// ============================================================================

/**
 * Get or create Stripe customer for a user
 * If user already has a Stripe customer ID, returns it
 * Otherwise creates a new Stripe customer and saves the ID
 *
 * @param userId - User ID to get/create customer for
 * @param email - User email for customer creation
 * @param name - Optional user name
 * @returns Stripe customer ID
 */
export async function getOrCreateStripeCustomer(
  userId: string,
  email: string,
  name?: string | null
): Promise<string> {
  // Check if user already has a Stripe customer
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true, email: true, name: true },
  });

  if (!user) {
    throw ApiError.notFound('User');
  }

  // Return existing customer ID if available
  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  // Create new Stripe customer
  const customer = await stripe.customers.create({
    email: user.email || email,
    name: user.name || name || undefined,
    metadata: {
      userId,
    },
  });

  // Save customer ID to database
  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  });

  console.log(`✅ Created Stripe customer ${customer.id} for user ${userId}`);

  return customer.id;
}

// ============================================================================
// Checkout Session Creation
// ============================================================================

export interface CreateCheckoutSessionOptions {
  customerId: string;
  priceId: string;
  mode: 'subscription' | 'payment';
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
  subscriptionMetadata?: Record<string, string>;
  trialPeriodDays?: number;
  allowPromotionCodes?: boolean;
}

/**
 * Create a Stripe checkout session
 * Handles both subscription and one-time payment modes
 *
 * @param options - Checkout session configuration
 * @returns Stripe checkout session
 */
export async function createCheckoutSession(
  options: CreateCheckoutSessionOptions
) {
  const {
    customerId,
    priceId,
    mode,
    successUrl,
    cancelUrl,
    metadata,
    subscriptionMetadata,
    trialPeriodDays = 0,
    allowPromotionCodes = true,
  } = options;

  const sessionConfig: any = {
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode,
    success_url: successUrl,
    cancel_url: cancelUrl,
    allow_promotion_codes: allowPromotionCodes,
  };

  // Add metadata
  if (metadata) {
    sessionConfig.metadata = metadata;
  }

  // Add subscription-specific configuration
  if (mode === 'subscription' && subscriptionMetadata) {
    sessionConfig.subscription_data = {
      metadata: subscriptionMetadata,
      trial_period_days: trialPeriodDays,
    };
  }

  return await stripe.checkout.sessions.create(sessionConfig);
}

/**
 * Create checkout session for subscription
 */
export async function createSubscriptionCheckout(
  userId: string,
  email: string,
  priceId: string,
  planName: string,
  billingPeriod: string,
  baseUrl: string,
  name?: string | null
) {
  const customerId = await getOrCreateStripeCustomer(userId, email, name);

  const session = await createCheckoutSession({
    customerId,
    priceId,
    mode: 'subscription',
    successUrl: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${baseUrl}/payment?canceled=true`,
    metadata: {
      userId,
      planName,
      billingPeriod,
    },
    subscriptionMetadata: {
      userId,
      planName,
      billingPeriod,
    },
    trialPeriodDays: 0, // Can be configured
  });

  return session;
}

/**
 * Create checkout session for credit purchase
 */
export async function createCreditCheckout(
  userId: string,
  email: string,
  priceId: string,
  packageName: string,
  credits: number,
  price: number,
  baseUrl: string,
  name?: string | null
) {
  const customerId = await getOrCreateStripeCustomer(userId, email, name);

  const session = await createCheckoutSession({
    customerId,
    priceId,
    mode: 'payment',
    successUrl: `${baseUrl}/call-credit?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${baseUrl}/call-credit?canceled=true`,
    metadata: {
      userId,
      packageName,
      credits: credits.toString(),
      price: price.toString(),
      type: 'credit_purchase',
    },
  });

  return session;
}

// ============================================================================
// Customer Portal
// ============================================================================

/**
 * Create customer portal session for managing subscriptions
 */
export async function createCustomerPortalSession(
  userId: string,
  returnUrl: string
): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });

  if (!user || !user.stripeCustomerId) {
    throw ApiError.badRequest('No Stripe customer found for this user');
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: returnUrl,
  });

  return portalSession.url;
}

// ============================================================================
// Webhook Validation
// ============================================================================

/**
 * Verify Stripe webhook signature
 * @throws Error if signature is invalid
 */
export function verifyWebhookSignature(
  request: NextRequest,
  body: string
): any {
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    throw new Error('No Stripe signature found');
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_SECRET not configured');
  }

  try {
    return stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    throw new Error(`Webhook signature verification failed: ${err.message}`);
  }
}

// ============================================================================
// Subscription Management
// ============================================================================

/**
 * Update user subscription status in database
 */
export async function updateUserSubscription(
  userId: string,
  subscriptionData: {
    subscriptionId: string;
    priceId?: string;
    status: string;
    currentPeriodEnd?: Date;
    plan?: string;
    billingPeriod?: string;
  }
) {
  const updateData: any = {
    stripeSubscriptionId: subscriptionData.subscriptionId,
    subscriptionStatus: subscriptionData.status,
  };

  if (subscriptionData.priceId) {
    updateData.stripePriceId = subscriptionData.priceId;
  }

  if (subscriptionData.currentPeriodEnd) {
    updateData.stripeCurrentPeriodEnd = subscriptionData.currentPeriodEnd;
  }

  if (subscriptionData.plan) {
    updateData.subscriptionPlan = subscriptionData.plan;
  }

  if (subscriptionData.billingPeriod) {
    updateData.billingPeriod = subscriptionData.billingPeriod;
  }

  await prisma.user.update({
    where: { id: userId },
    data: updateData,
  });

  console.log(`✅ Updated subscription for user ${userId}:`, subscriptionData.status);
}

/**
 * Add credits to user account
 */
export async function addCreditsToUser(userId: string, credits: number) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      callCredits: {
        increment: credits,
      },
    },
  });

  console.log(`✅ Added ${credits} credits to user ${userId}`);
}

/**
 * Cancel user subscription
 */
export async function cancelUserSubscription(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionStatus: 'canceled',
      stripeSubscriptionId: null,
      stripePriceId: null,
      stripeCurrentPeriodEnd: null,
    },
  });

  console.log(`✅ Canceled subscription for user ${userId}`);
}
