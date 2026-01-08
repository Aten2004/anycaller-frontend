/**
 * Stripe Configuration
 * Centralized Stripe client setup
 */

import { loadStripe, Stripe } from '@stripe/stripe-js';

// Client-side Stripe instance
let stripePromise: Promise<Stripe | null>;

export const getStripe = () => {
  if (!stripePromise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      console.warn('Stripe publishable key not found. Payments will not work.');
      stripePromise = Promise.resolve(null);
    } else {
      stripePromise = loadStripe(key);
    }
  }
  return stripePromise;
};

// Pricing plans configuration
export const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    priceIdMonthly: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER_MONTHLY || 'price_starter_monthly',
    priceIdYearly: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER_YEARLY || 'price_starter_yearly',
    features: [
      '1,000 call minutes/month',
      '2 AI agents',
      'Basic analytics',
      'Email support',
      'Call recording',
    ],
    popular: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 99,
    priceIdMonthly: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY || 'price_professional_monthly',
    priceIdYearly: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY || 'price_professional_yearly',
    features: [
      '10,000 call minutes/month',
      '10 AI agents',
      'Advanced analytics',
      'Priority support',
      'Call recording & transcription',
      'Custom integrations',
      'API access',
    ],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 299,
    priceIdMonthly: process.env.NEXT_PUBLIC_STRIPE_PRICE_ENTERPRISE_MONTHLY || 'price_enterprise_monthly',
    priceIdYearly: process.env.NEXT_PUBLIC_STRIPE_PRICE_ENTERPRISE_YEARLY || 'price_enterprise_yearly',
    features: [
      'Unlimited call minutes',
      'Unlimited AI agents',
      'Enterprise analytics',
      '24/7 dedicated support',
      'Advanced security',
      'Custom integrations',
      'Full API access',
      'White-label options',
      'SLA guarantee',
    ],
    popular: false,
  },
];
