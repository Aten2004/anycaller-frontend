'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import {
  Building2, Mail, Phone, MapPin, Users,
  Clock, CheckCircle2, Shield, BarChart3,
  FileText, Briefcase, Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

interface UsageMetrics {
  totalCalls: number;
  activeAgents: number;
  monthlyMinutes: string;
  averageCallDuration: string;
  integrations: number;
}

interface ProfileData {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
  companyName: string | null;
  phone: string | null;
  position: string | null;
  department: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
  timezone: string | null;
  subscriptionPlan: string | null;
  subscriptionStatus: string | null;
  billingPeriod: string | null;
  callCredits: number;
  createdAt: string;
  stripeCurrentPeriodEnd: string | null;
}

export default function ProfilePage() {
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [usageMetrics, setUsageMetrics] = useState<UsageMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    phone: '',
    position: '',
    department: '',
    address: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    timezone: '',
  });

  // Fetch profile data
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/profile');

      if (!response.ok) {
        // Try to get error details
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));

        // Check if it's a database offline error (503 status)
        if (response.status === 503 && errorData.isDatabaseOffline) {
          toast({
            title: 'Database Connection Error',
            description: errorData.message || 'Unable to connect to database. Please try again later.',
            variant: 'destructive',
          });
        }

        throw new Error(errorData.message || errorData.error || 'Failed to fetch profile');
      }

      const data = await response.json();

      setProfile(data.profile);
      setUsageMetrics(data.usageMetrics);

      // Set form data
      setFormData({
        name: data.profile.name || '',
        companyName: data.profile.companyName || '',
        phone: data.profile.phone || '',
        position: data.profile.position || '',
        department: data.profile.department || '',
        address: data.profile.address || '',
        city: data.profile.city || '',
        state: data.profile.state || '',
        country: data.profile.country || '',
        zipCode: data.profile.zipCode || '',
        timezone: data.profile.timezone || '',
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to load profile data. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setUpdating(true);
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to update profile');

      const data = await response.json();
      setProfile(data.profile);

      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <p className="text-gray-600">Profile not found</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-8 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
              <p className="text-gray-600 mt-2">Manage your account information and preferences</p>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 px-4 py-2">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              {profile.subscriptionStatus === 'active' ? 'Active Account' : 'Free Plan'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Account Overview */}
          <div className="xl:col-span-1 space-y-6">
            {/* Account Information */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <div className="flex items-center space-x-3">
                  {profile.avatarUrl ? (
                    <Avatar className="w-12 h-12 border-2 border-white/30">
                      <AvatarImage src={profile.avatarUrl} alt={profile.name || ''} />
                      <AvatarFallback className="bg-white/20 text-white font-semibold">
                        {profile.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="p-3 bg-white/20 rounded-lg">
                      <Building2 className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <CardTitle className="text-white">{profile.companyName || profile.name || 'User'}</CardTitle>
                    <p className="text-blue-100 text-sm mt-1">{profile.email}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label className="text-xs text-gray-500 uppercase tracking-wide">Account Type</Label>
                  <p className="text-sm font-medium text-gray-900 mt-1 capitalize">{profile.role}</p>
                </div>
                <Separator />
                <div>
                  <Label className="text-xs text-gray-500 uppercase tracking-wide">Member Since</Label>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <Separator />
                <div>
                  <Label className="text-xs text-gray-500 uppercase tracking-wide">Call Credits</Label>
                  <p className="text-sm font-medium text-gray-900 mt-1">{profile.callCredits.toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Status */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-blue-600" />
                  Subscription
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-900">Plan</span>
                  <Badge className="bg-blue-600 text-white capitalize">
                    {profile.subscriptionPlan || 'Free'}
                  </Badge>
                </div>
                {profile.billingPeriod && (
                  <>
                    <Separator />
                    <div>
                      <Label className="text-xs text-gray-500 uppercase tracking-wide">Billing Period</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1 capitalize">{profile.billingPeriod}</p>
                    </div>
                  </>
                )}
                {profile.stripeCurrentPeriodEnd && (
                  <>
                    <div>
                      <Label className="text-xs text-gray-500 uppercase tracking-wide">Next Billing Date</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1">
                        {new Date(profile.stripeCurrentPeriodEnd).toLocaleDateString()}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Usage Overview */}
            {usageMetrics && (
              <Card className="border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                    Usage Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-600">Total Calls</p>
                      <p className="text-xl font-bold text-blue-600 mt-1">{usageMetrics.totalCalls.toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-600">Active Agents</p>
                      <p className="text-xl font-bold text-green-600 mt-1">{usageMetrics.activeAgents}</p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-xs text-gray-600">Minutes Used</p>
                      <p className="text-xl font-bold text-purple-600 mt-1">{usageMetrics.monthlyMinutes}</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <p className="text-xs text-gray-600">Integrations</p>
                      <p className="text-xl font-bold text-orange-600 mt-1">{usageMetrics.integrations}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Profile Settings */}
          <div className="xl:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2 text-blue-600" />
                  Personal Information
                </CardTitle>
                <CardDescription>Update your personal and company details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="pl-10 border-gray-300"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="text-sm font-medium">Company Name</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="companyName"
                        value={formData.companyName}
                        onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                        className="pl-10 border-gray-300"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        className="pl-10 border-gray-300 bg-gray-50"
                        readOnly
                        disabled
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="pl-10 border-gray-300"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="position" className="text-sm font-medium">Position / Title</Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="position"
                        value={formData.position}
                        onChange={(e) => setFormData({...formData, position: e.target.value})}
                        className="pl-10 border-gray-300"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department" className="text-sm font-medium">Department</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="department"
                        value={formData.department}
                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                        className="pl-10 border-gray-300"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                  Address Information
                </CardTitle>
                <CardDescription>Company or billing address</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address" className="text-sm font-medium">Street Address</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-sm font-medium">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                      className="border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state" className="text-sm font-medium">State / Province</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => setFormData({...formData, state: e.target.value})}
                      className="border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode" className="text-sm font-medium">ZIP / Postal Code</Label>
                    <Input
                      id="zipCode"
                      value={formData.zipCode}
                      onChange={(e) => setFormData({...formData, zipCode: e.target.value})}
                      className="border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country" className="text-sm font-medium">Country</Label>
                    <Input
                      id="country"
                      value={formData.country}
                      onChange={(e) => setFormData({...formData, country: e.target.value})}
                      className="border-gray-300"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="timezone" className="text-sm font-medium">Timezone</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="timezone"
                        value={formData.timezone}
                        onChange={(e) => setFormData({...formData, timezone: e.target.value})}
                        className="pl-10 border-gray-300"
                        placeholder="e.g. America/New_York"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4">
              <Button variant="outline" size="lg" onClick={fetchProfile}>
                Cancel
              </Button>
              <Button
                onClick={handleUpdate}
                size="lg"
                disabled={updating}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
