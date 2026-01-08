'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Wallet, 
  TrendingUp, 
  Phone,
  Clock,
  Download,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Gift,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';

export default function CallCreditPage() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);

  // Check for success/cancel from Stripe redirect
  useEffect(() => {
    if (searchParams.get('success')) {
      toast({
        title: 'Purchase Successful!',
        description: 'Your credits have been added to your account.',
      });
      // Clear the query params
      router.replace('/call-credit');
    } else if (searchParams.get('canceled')) {
      toast({
        title: 'Purchase Canceled',
        description: 'Your purchase was canceled.',
        variant: 'destructive',
      });
      // Clear the query params
      router.replace('/call-credit');
    }
  }, [searchParams, toast, router]);

  // Demo data - replace with actual API calls
  const creditBalance = {
    total: 1250,
    used: 450,
    remaining: 800,
    expiryDate: 'March 31, 2026',
  };

  const creditPackages = [
    {
      id: 'package-1',
      name: 'Starter Pack',
      credits: 500,
      price: 25,
      pricePerCredit: 0.05,
      popular: false,
      bonus: 0,
      // Replace with your actual Stripe Price ID
      priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_CREDIT_PRICE_ID || 'price_starter_credits',
    },
    {
      id: 'package-2',
      name: 'Pro Pack',
      credits: 2000,
      price: 90,
      pricePerCredit: 0.045,
      popular: true,
      bonus: 200,
      savingsPercent: 10,
      // Replace with your actual Stripe Price ID
      priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_CREDIT_PRICE_ID || 'price_pro_credits',
    },
    {
      id: 'package-3',
      name: 'Enterprise Pack',
      credits: 5000,
      price: 200,
      pricePerCredit: 0.04,
      popular: false,
      bonus: 1000,
      savingsPercent: 20,
      // Replace with your actual Stripe Price ID
      priceId: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_CREDIT_PRICE_ID || 'price_enterprise_credits',
    },
  ];

  const recentTransactions = [
    {
      id: 'txn-1',
      type: 'purchase',
      amount: 500,
      price: 25,
      date: '2025-11-10',
      status: 'completed',
      description: 'Starter Pack Purchase',
    },
    {
      id: 'txn-2',
      type: 'usage',
      amount: -150,
      date: '2025-11-09',
      status: 'completed',
      description: 'Outbound Campaign - Marketing Team',
    },
    {
      id: 'txn-3',
      type: 'usage',
      amount: -80,
      date: '2025-11-08',
      status: 'completed',
      description: 'Customer Support Calls',
    },
    {
      id: 'txn-4',
      type: 'bonus',
      amount: 100,
      date: '2025-11-07',
      status: 'completed',
      description: 'Referral Bonus',
    },
    {
      id: 'txn-5',
      type: 'purchase',
      amount: 2000,
      price: 90,
      date: '2025-11-05',
      status: 'completed',
      description: 'Pro Pack Purchase',
    },
  ];

  const usageStats = {
    thisMonth: 450,
    lastMonth: 380,
    avgPerDay: 15,
    topAgent: 'Sales Agent Pro',
    topAgentUsage: 180,
  };

  const handlePurchaseCredits = async (
    priceId: string,
    packageName: string,
    credits: number,
    price: number
  ) => {
    setLoading(true);
    
    try {
      // Validate price ID
      if (!priceId || priceId.startsWith('price_')) {
        toast({
          title: 'Configuration Error',
          description: 'Stripe Price IDs need to be configured. Please check the setup documentation.',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      // Call API to create Stripe checkout session
      const response = await fetch('/api/stripe/create-credit-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          packageName,
          credits,
          price,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle specific error cases
        if (response.status === 404) {
          toast({
            title: 'Account Not Found',
            description: 'Your user account was not found. Please log in again.',
            variant: 'destructive',
          });
          // Redirect to login after a delay
          setTimeout(() => {
            router.push('/login');
          }, 2000);
          setLoading(false);
          return;
        }
        
        if (response.status === 401) {
          toast({
            title: 'Session Expired',
            description: 'Your session has expired. Please log in again.',
            variant: 'destructive',
          });
          setTimeout(() => {
            router.push('/login');
          }, 2000);
          setLoading(false);
          return;
        }
        
        throw new Error(data.error || 'Failed to create checkout session');
      }

      const { url } = data;
      
      // Redirect to Stripe checkout
      if (url) {
        window.location.href = url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error: any) {
      console.error('Purchase error:', error);
      toast({
        title: 'Purchase Failed',
        description: error.message || 'Failed to initiate purchase. Please try again.',
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  const handleCustomPurchase = async () => {
    const amount = parseInt(customAmount);
    if (!amount || amount < 100) {
      toast({
        title: 'Invalid Amount',
        description: 'Minimum purchase is 100 credits',
        variant: 'destructive',
      });
      return;
    }

    const price = Math.floor(amount * 0.05 * 100) / 100;
    
    // For custom amounts, you would need to create a Stripe Price on-the-fly
    // or use a predefined price with adjustable quantity
    // For now, we'll show a message
    toast({
      title: 'Custom Purchase',
      description: 'Custom credit purchases are coming soon. Please choose a package.',
      variant: 'default',
    });
    
    // Alternatively, if you have a custom price ID set up:
    // const customPriceId = process.env.NEXT_PUBLIC_STRIPE_CUSTOM_CREDIT_PRICE_ID;
    // if (customPriceId) {
    //   await handlePurchaseCredits(customPriceId, 'Custom', amount, price);
    // }
  };

  const usagePercentage = (creditBalance.used / creditBalance.total) * 100;

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Call Credits</h1>
          <p className="text-gray-600 mt-2">Manage your call credits and purchase history</p>
        </div>

        {/* Credit Balance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Available Credits</CardTitle>
                  <CardDescription className="mt-2">
                    Your current call credit balance
                  </CardDescription>
                </div>
                <div className="p-4 bg-blue-100 rounded-full">
                  <Wallet className="w-8 h-8 text-blue-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-5xl font-bold text-gray-900">
                    {creditBalance.remaining.toLocaleString()}
                  </span>
                  <span className="text-gray-600">
                    / {creditBalance.total.toLocaleString()} credits
                  </span>
                </div>
                <Progress value={100 - usagePercentage} className="h-3" />
                <div className="flex items-center justify-between mt-2 text-sm">
                  <span className="text-gray-600">
                    {creditBalance.used.toLocaleString()} credits used
                  </span>
                  <span className="text-gray-500">
                    Expires: {creditBalance.expiryDate}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                <div>
                  <div className="text-sm text-gray-600 mb-1">This Month</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {usageStats.thisMonth}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Last Month</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {usageStats.lastMonth}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Avg/Day</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {usageStats.avgPerDay}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"
                onClick={() => document.getElementById('purchase-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Buy Credits
              </Button>
              <Button variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
              <Button variant="outline" className="w-full">
                <Gift className="w-4 h-4 mr-2" />
                Refer & Earn
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Usage Alert */}
        {usagePercentage > 70 && (
          <Card className="mb-8 border-orange-200 bg-orange-50">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <div>
                  <div className="font-medium text-orange-900">
                    Low Credit Warning
                  </div>
                  <div className="text-sm text-orange-700">
                    You've used {usagePercentage.toFixed(0)}% of your credits. Consider purchasing more to avoid service interruption.
                  </div>
                </div>
              </div>
              <Button variant="outline" className="border-orange-300">
                Buy Now
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Credit Packages */}
        <div id="purchase-section" className="mb-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Purchase Credits</h2>
            <p className="text-gray-600 mt-1">Choose a package or enter a custom amount</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {creditPackages.map((pkg) => (
              <Card 
                key={pkg.id}
                className={`relative ${
                  pkg.popular 
                    ? 'border-2 border-blue-500 shadow-lg' 
                    : 'border-gray-200'
                }`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-blue-600 to-purple-600">
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                {pkg.savingsPercent && (
                  <div className="absolute -top-3 -right-3">
                    <Badge className="bg-green-500">
                      Save {pkg.savingsPercent}%
                    </Badge>
                  </div>
                )}

                <CardHeader>
                  <CardTitle className="text-xl">{pkg.name}</CardTitle>
                  <div className="mt-4">
                    <div className="flex items-baseline">
                      <span className="text-4xl font-bold text-gray-900">
                        ${pkg.price}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      ${pkg.pricePerCredit.toFixed(3)} per credit
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Base Credits</span>
                      <span className="font-semibold">{pkg.credits.toLocaleString()}</span>
                    </div>
                    {pkg.bonus > 0 && (
                      <div className="flex items-center justify-between text-green-600">
                        <span className="text-sm">Bonus Credits</span>
                        <span className="font-semibold">+{pkg.bonus.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="font-medium">Total Credits</span>
                      <span className="text-xl font-bold text-blue-600">
                        {(pkg.credits + pkg.bonus).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <Button
                    className={`w-full ${
                      pkg.popular
                        ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600'
                        : ''
                    }`}
                    variant={pkg.popular ? 'default' : 'outline'}
                    onClick={() => handlePurchaseCredits(
                      pkg.priceId,
                      pkg.name,
                      pkg.credits + pkg.bonus,
                      pkg.price
                    )}
                    disabled={loading}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    {loading ? 'Processing...' : 'Purchase Now'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Custom Amount */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Custom Amount</CardTitle>
              <CardDescription>Purchase a specific number of credits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <Label htmlFor="custom-amount">Number of Credits</Label>
                  <Input
                    id="custom-amount"
                    type="number"
                    placeholder="Enter amount (min. 100)"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    min={100}
                  />
                  {customAmount && parseInt(customAmount) >= 100 && (
                    <p className="text-sm text-gray-600 mt-1">
                      Total: ${(parseInt(customAmount) * 0.05).toFixed(2)}
                    </p>
                  )}
                </div>
                <Button
                  onClick={handleCustomPurchase}
                  disabled={loading || !customAmount || parseInt(customAmount) < 100}
                  className="bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Purchase
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>Recent credit purchases and usage</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-lg ${
                      transaction.type === 'purchase' 
                        ? 'bg-green-100' 
                        : transaction.type === 'bonus'
                        ? 'bg-blue-100'
                        : 'bg-orange-100'
                    }`}>
                      {transaction.type === 'purchase' ? (
                        <ArrowDownRight className="w-5 h-5 text-green-600" />
                      ) : transaction.type === 'bonus' ? (
                        <Gift className="w-5 h-5 text-blue-600" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5 text-orange-600" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {transaction.description}
                      </div>
                      <div className="text-sm text-gray-600 flex items-center mt-1">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(transaction.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${
                      transaction.amount > 0 ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {transaction.amount > 0 ? '+' : ''}
                      {transaction.amount.toLocaleString()}
                    </div>
                    {transaction.price && (
                      <div className="text-sm text-gray-600">
                        ${transaction.price.toFixed(2)}
                      </div>
                    )}
                    <Badge 
                      variant="outline" 
                      className="mt-1 text-xs"
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Usage by Agent */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Top Credit Consumers</CardTitle>
            <CardDescription>Agents using the most credits this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: 'Sales Agent Pro', usage: 180, percentage: 40 },
                { name: 'Customer Support AI', usage: 150, percentage: 33 },
                { name: 'Marketing Outreach', usage: 90, percentage: 20 },
                { name: 'Lead Qualifier', usage: 30, percentage: 7 },
              ].map((agent, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-900">{agent.name}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {agent.usage} credits
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Progress value={agent.percentage} className="h-2" />
                    <span className="text-xs text-gray-600 w-12">
                      {agent.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
