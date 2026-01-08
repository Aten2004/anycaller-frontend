'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Check, 
  CreditCard, 
  Download, 
  Calendar,
  TrendingUp,
  AlertCircle,
  Zap,
  Shield,
  Star
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getStripe, PRICING_PLANS } from '@/lib/stripe';
import { useAuth } from '@/contexts/AuthContext';

export default function PaymentPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  // Mock current subscription data (replace with actual data from your database)
  const [currentSubscription] = useState({
    plan: 'Professional',
    status: 'active',
    billingDate: 'December 15, 2025',
    amount: 99,
    paymentMethod: {
      type: 'Visa',
      last4: '4242',
    },
  });

  const handleSubscribe = async (plan: any) => {
    const priceId = billingPeriod === 'yearly' ? plan.priceIdYearly : plan.priceIdMonthly;
    setLoading(priceId);
    
    try {
      // Create checkout session
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          planName: plan.name,
          billingPeriod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      const stripe = await getStripe();
      if (!stripe) {
        throw new Error('Failed to load Stripe');
      }

      const { error } = await stripe.redirectToCheckout({
        sessionId: data.sessionId,
      });

      if (error) {
        throw error;
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to start checkout process',
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  const handleManageSubscription = async () => {
    try {
      const response = await fetch('/api/stripe/create-portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create portal session');
      }

      // Redirect to Stripe Customer Portal
      window.location.href = data.url;
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to open customer portal',
        variant: 'destructive',
      });
    }
  };

  const getPriceDisplay = (basePrice: number) => {
    if (billingPeriod === 'yearly') {
      const yearlyPrice = Math.floor(basePrice * 12 * 0.8); // 20% discount
      const monthlyEquivalent = Math.floor(yearlyPrice / 12);
      return {
        price: yearlyPrice,
        perMonth: monthlyEquivalent,
        savings: basePrice * 12 - yearlyPrice,
      };
    }
    return {
      price: basePrice,
      perMonth: basePrice,
      savings: 0,
    };
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Billing & Payments</h1>
          <p className="text-gray-600 mt-2">Manage your subscription and payment methods</p>
        </div>

        <Tabs defaultValue="subscription" className="space-y-6">
          <TabsList className="bg-white border">
            <TabsTrigger value="subscription" className="data-[state=active]:bg-gray-100">
              <CreditCard className="w-4 h-4 mr-2" />
              Subscription
            </TabsTrigger>
            <TabsTrigger value="billing" className="data-[state=active]:bg-gray-100">
              <Calendar className="w-4 h-4 mr-2" />
              Billing History
            </TabsTrigger>
            <TabsTrigger value="usage" className="data-[state=active]:bg-gray-100">
              <TrendingUp className="w-4 h-4 mr-2" />
              Usage
            </TabsTrigger>
          </TabsList>

          {/* Subscription Tab */}
          <TabsContent value="subscription" className="space-y-6">
            {/* Current Subscription Card */}
            <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Current Plan: {currentSubscription.plan}
                      <Badge className="bg-green-500">Active</Badge>
                    </CardTitle>
                    <CardDescription className="mt-2">
                      Your subscription renews on {currentSubscription.billingDate}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-gray-900">
                      ${currentSubscription.amount}
                    </div>
                    <div className="text-sm text-gray-600">per month</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <CreditCard className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-700">
                        {currentSubscription.paymentMethod.type} •••• {currentSubscription.paymentMethod.last4}
                      </span>
                    </div>
                  </div>
                  <Button 
                    variant="outline"
                    onClick={handleManageSubscription}
                  >
                    Manage Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Billing Period Toggle */}
            <div className="flex justify-center">
              <div className="inline-flex bg-white border rounded-lg p-1">
                <button
                  onClick={() => setBillingPeriod('monthly')}
                  className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                    billingPeriod === 'monthly'
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingPeriod('yearly')}
                  className={`px-6 py-2 rounded-md text-sm font-medium transition-colors relative ${
                    billingPeriod === 'yearly'
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Yearly
                  <Badge className="absolute -top-2 -right-2 bg-green-500 text-xs">Save 20%</Badge>
                </button>
              </div>
            </div>

            {/* Pricing Plans */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PRICING_PLANS.map((plan) => {
                const pricing = getPriceDisplay(plan.price);
                
                return (
                  <Card 
                    key={plan.id}
                    className={`relative ${
                      plan.popular 
                        ? 'border-2 border-blue-500 shadow-lg scale-105' 
                        : 'border-gray-200'
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-1">
                          <Star className="w-3 h-3 mr-1 inline" />
                          Most Popular
                        </Badge>
                      </div>
                    )}
                    
                    <CardHeader>
                      <CardTitle className="text-2xl">{plan.name}</CardTitle>
                      <div className="mt-4">
                        {billingPeriod === 'yearly' && (
                          <div className="text-sm text-gray-500 line-through">
                            ${plan.price * 12}/year
                          </div>
                        )}
                        <div className="flex items-baseline">
                          <span className="text-4xl font-bold text-gray-900">
                            ${billingPeriod === 'yearly' ? pricing.price : pricing.perMonth}
                          </span>
                          <span className="text-gray-600 ml-2">
                            /{billingPeriod === 'yearly' ? 'year' : 'month'}
                          </span>
                        </div>
                        {billingPeriod === 'yearly' && (
                          <div className="text-sm text-green-600 mt-1">
                            Save ${pricing.savings}/year
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      <ul className="space-y-3">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <Check className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                            <span className="text-sm text-gray-700">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      
                      <Button
                        className={`w-full ${
                          plan.popular
                            ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600'
                            : ''
                        }`}
                        variant={plan.popular ? 'default' : 'outline'}
                        onClick={() => handleSubscribe(plan)}
                        disabled={loading !== null}
                      >
                        {loading === (billingPeriod === 'yearly' ? plan.priceIdYearly : plan.priceIdMonthly) ? (
                          'Loading...'
                        ) : currentSubscription.plan === plan.name ? (
                          'Current Plan'
                        ) : (
                          'Subscribe Now'
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Features Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Why Choose AnyCall?</CardTitle>
                <CardDescription>Enterprise-grade features for businesses of all sizes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Zap className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Lightning Fast</h4>
                      <p className="text-sm text-gray-600">
                        Ultra-low latency AI responses for natural conversations
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Shield className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Secure & Compliant</h4>
                      <p className="text-sm text-gray-600">
                        SOC 2 Type II certified with enterprise-grade security
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Scalable</h4>
                      <p className="text-sm text-gray-600">
                        Handle millions of calls with 99.9% uptime SLA
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billing History Tab */}
          <TabsContent value="billing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Invoice History</CardTitle>
                <CardDescription>Download your past invoices and receipts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { date: 'Nov 15, 2025', amount: 99, status: 'Paid', invoice: 'INV-2025-11' },
                    { date: 'Oct 15, 2025', amount: 99, status: 'Paid', invoice: 'INV-2025-10' },
                    { date: 'Sep 15, 2025', amount: 99, status: 'Paid', invoice: 'INV-2025-09' },
                    { date: 'Aug 15, 2025', amount: 99, status: 'Paid', invoice: 'INV-2025-08' },
                  ].map((invoice, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Check className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-medium">{invoice.invoice}</div>
                          <div className="text-sm text-gray-600">{invoice.date}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="font-semibold">${invoice.amount}.00</div>
                          <Badge variant="outline" className="text-xs">
                            {invoice.status}
                          </Badge>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Usage Tab */}
          <TabsContent value="usage" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Call Minutes Used
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">7,245</div>
                  <div className="text-sm text-gray-600 mt-1">of 10,000 minutes</div>
                  <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-600 to-purple-600 w-3/4"></div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Active Agents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">8</div>
                  <div className="text-sm text-gray-600 mt-1">of 10 agents</div>
                  <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-green-600 to-emerald-600 w-4/5"></div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">
                    API Calls
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">24.5K</div>
                  <div className="text-sm text-gray-600 mt-1">this month</div>
                  <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-600 to-pink-600 w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-orange-500" />
                  <CardTitle>Usage Alerts</CardTitle>
                </div>
                <CardDescription>Get notified when you approach your limits</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <div>
                      <div className="font-medium text-orange-900">
                        Approaching call minute limit
                      </div>
                      <div className="text-sm text-orange-700 mt-1">
                        You've used 72% of your monthly call minutes
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Upgrade
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
