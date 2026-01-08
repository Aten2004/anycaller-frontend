/**
 * Stripe Webhook Handler
 * Processes Stripe events (payments, subscriptions, etc.)
 */

import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe-server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature')!;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('✅ Checkout session completed:', session.id);
        
        const userId = session.metadata?.userId;
        const type = session.metadata?.type;
        
        if (!userId) {
          console.error('No userId in session metadata');
          break;
        }

        // Handle credit purchase (one-time payment)
        if (type === 'credit_purchase') {
          const credits = parseInt(session.metadata?.credits || '0');
          const packageName = session.metadata?.packageName || 'Custom';
          const customerId = session.customer as string;
          
          if (credits > 0) {
            // Add credits to user account
            const user = await prisma.user.findUnique({
              where: { id: userId },
              select: { callCredits: true },
            });
            
            if (!user) {
              console.error(`❌ User ${userId} not found for credit purchase`);
              break;
            }
            
            const currentCredits = user.callCredits || 0;
            
            await prisma.user.update({
              where: { id: userId },
              data: {
                stripeCustomerId: customerId,
                callCredits: currentCredits + credits,
              },
            });
            
            // Log the transaction
            await prisma.creditTransaction.create({
              data: {
                userId: userId,
                amount: credits,
                type: 'purchase',
                description: `${packageName} Purchase`,
                price: session.amount_total ? session.amount_total / 100 : 0,
                status: 'completed',
                stripeSessionId: session.id,
                stripePaymentIntentId: session.payment_intent as string,
              },
            });
            
            console.log(`✅ User ${userId} purchased ${credits} credits via ${packageName}`);
          }
        } 
        // Handle subscription payment
        else {
          const planName = session.metadata?.planName;
          const billingPeriod = session.metadata?.billingPeriod || 'monthly';
          
          // Get subscription details
          const subscriptionId = session.subscription as string;
          const customerId = session.customer as string;
          
          if (subscriptionId) {
            // Verify user exists before updating
            const existingUser = await prisma.user.findUnique({
              where: { id: userId },
            });
            
            if (!existingUser) {
              console.error(`❌ User ${userId} not found for subscription update`);
              break;
            }
            
            const subscription = await stripe.subscriptions.retrieve(subscriptionId);
            
            // Update user in database
            await prisma.user.update({
              where: { id: userId },
              data: {
                stripeCustomerId: customerId,
                stripeSubscriptionId: subscriptionId,
                stripePriceId: subscription.items.data[0].price.id,
                stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
                subscriptionPlan: planName?.toLowerCase() || 'starter',
                subscriptionStatus: 'active',
                billingPeriod: billingPeriod,
              },
            });
            
            console.log(`✅ User ${userId} subscription activated: ${planName} (${billingPeriod})`);
          }
        }
        
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('🔄 Subscription updated:', subscription.id);
        
        const userId = subscription.metadata?.userId;
        
        if (!userId) {
          // Try to find user by customer ID
          const user = await prisma.user.findUnique({
            where: { stripeCustomerId: subscription.customer as string },
          });
          
          if (user) {
            await updateUserSubscription(user.id, subscription);
          }
        } else {
          await updateUserSubscription(userId, subscription);
        }
        
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('❌ Subscription canceled:', subscription.id);
        
        // Find user by subscription ID
        const user = await prisma.user.findUnique({
          where: { stripeSubscriptionId: subscription.id },
        });
        
        if (user) {
          // Downgrade to free tier
          await prisma.user.update({
            where: { id: user.id },
            data: {
              subscriptionPlan: 'free',
              subscriptionStatus: 'canceled',
              stripeSubscriptionId: null,
              stripePriceId: null,
              stripeCurrentPeriodEnd: null,
            },
          });
          
          console.log(`✅ User ${user.id} downgraded to free tier`);
          
          // TODO: Send email notification
          // await sendEmail({
          //   to: user.email,
          //   subject: 'Subscription Canceled',
          //   template: 'subscription-canceled',
          // });
        }
        
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('✅ Invoice paid:', invoice.id);
        
        // Renewal successful - ensure subscription is active
        if (invoice.subscription) {
          const user = await prisma.user.findUnique({
            where: { stripeSubscriptionId: invoice.subscription as string },
          });
          
          if (user && user.subscriptionStatus !== 'active') {
            await prisma.user.update({
              where: { id: user.id },
              data: {
                subscriptionStatus: 'active',
              },
            });
            
            console.log(`✅ User ${user.id} subscription reactivated after payment`);
          }
        }
        
        // TODO: Log invoice to database
        // TODO: Send receipt email
        
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('❌ Payment failed:', invoice.id);
        
        // Find user by subscription ID
        if (invoice.subscription) {
          const user = await prisma.user.findUnique({
            where: { stripeSubscriptionId: invoice.subscription as string },
          });
          
          if (user) {
            // Mark subscription as past_due
            await prisma.user.update({
              where: { id: user.id },
              data: {
                subscriptionStatus: 'past_due',
              },
            });
            
            console.log(`⚠️ User ${user.id} subscription marked as past_due`);
            
            // TODO: Send payment failed email
            // TODO: Give 3-7 day grace period before downgrading
            // await sendEmail({
            //   to: user.email,
            //   subject: 'Payment Failed - Update Payment Method',
            //   template: 'payment-failed',
            //   data: {
            //     invoiceUrl: invoice.hosted_invoice_url,
            //   },
            // });
          }
        }
        
        break;
      }

      case 'customer.subscription.trial_will_end': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('⏰ Trial ending soon:', subscription.id);
        
        // Notify user that trial is ending in 3 days
        const user = await prisma.user.findUnique({
          where: { stripeSubscriptionId: subscription.id },
        });
        
        if (user) {
          // TODO: Send trial ending email
          console.log(`⏰ Trial ending soon for user ${user.id}`);
        }
        
        break;
      }

      default:
        console.log(`ℹ️ Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('❌ Webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// Helper function to update user subscription
async function updateUserSubscription(userId: string, subscription: Stripe.Subscription) {
  const planName = subscription.metadata?.planName || 'professional';
  const billingPeriod = subscription.metadata?.billingPeriod || 'monthly';
  
  // Verify user exists before updating
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
  });
  
  if (!existingUser) {
    console.error(`❌ User ${userId} not found for subscription update`);
    return;
  }
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      stripePriceId: subscription.items.data[0].price.id,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      subscriptionPlan: planName.toLowerCase(),
      subscriptionStatus: subscription.status,
      billingPeriod: billingPeriod,
    },
  });
  
  console.log(`✅ Updated subscription for user ${userId}: ${subscription.status}`);
}
