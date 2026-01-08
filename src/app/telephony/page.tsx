'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Phone,
  Plus,
  Settings,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  Globe,
  Signal,
  Volume2,
  Mic,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Users,
  Clock,
  DollarSign,
} from 'lucide-react';

interface PhoneNumber {
  id: string;
  number: string;
  type: 'local' | 'toll-free' | 'international';
  country: string;
  status: 'active' | 'inactive';
  assignedTo?: string;
  monthlyFee: number;
  callsThisMonth: number;
  minutesUsed: number;
  setupDate: string;
}

interface CallRoute {
  id: string;
  name: string;
  phoneNumber: string;
  destination: string;
  type: 'agent' | 'ivr' | 'voicemail' | 'forward';
  priority: number;
  status: 'active' | 'inactive';
}

export default function TelephonyPage() {
  const [selectedTab, setSelectedTab] = useState('numbers');

  const phoneNumbers: PhoneNumber[] = [
    {
      id: '1',
      number: '+1 (555) 123-4567',
      type: 'local',
      country: 'United States',
      status: 'active',
      assignedTo: 'Customer Support Agent',
      monthlyFee: 5,
      callsThisMonth: 342,
      minutesUsed: 1247,
      setupDate: '2024-01-15',
    },
    {
      id: '2',
      number: '+1 (800) 555-9999',
      type: 'toll-free',
      country: 'United States',
      status: 'active',
      assignedTo: 'Sales Agent',
      monthlyFee: 15,
      callsThisMonth: 521,
      minutesUsed: 2156,
      setupDate: '2024-01-10',
    },
    {
      id: '3',
      number: '+44 20 7123 4567',
      type: 'international',
      country: 'United Kingdom',
      status: 'active',
      assignedTo: 'UK Support Team',
      monthlyFee: 10,
      callsThisMonth: 198,
      minutesUsed: 892,
      setupDate: '2024-01-20',
    },
    {
      id: '4',
      number: '+1 (555) 987-6543',
      type: 'local',
      country: 'United States',
      status: 'inactive',
      monthlyFee: 5,
      callsThisMonth: 0,
      minutesUsed: 0,
      setupDate: '2024-01-22',
    },
  ];

  const callRoutes: CallRoute[] = [
    {
      id: '1',
      name: 'Main Support Line',
      phoneNumber: '+1 (555) 123-4567',
      destination: 'Customer Support Agent',
      type: 'agent',
      priority: 1,
      status: 'active',
    },
    {
      id: '2',
      name: 'Sales Hotline',
      phoneNumber: '+1 (800) 555-9999',
      destination: 'Sales IVR Menu',
      type: 'ivr',
      priority: 1,
      status: 'active',
    },
    {
      id: '3',
      name: 'After Hours',
      phoneNumber: '+1 (555) 123-4567',
      destination: 'Voicemail Box',
      type: 'voicemail',
      priority: 2,
      status: 'active',
    },
  ];

  const stats = {
    totalNumbers: phoneNumbers.length,
    activeNumbers: phoneNumbers.filter((n) => n.status === 'active').length,
    totalCalls: phoneNumbers.reduce((sum, n) => sum + n.callsThisMonth, 0),
    totalMinutes: phoneNumbers.reduce((sum, n) => sum + n.minutesUsed, 0),
    monthlyCost: phoneNumbers.reduce((sum, n) => sum + n.monthlyFee, 0),
  };

  const getTypeBadgeColor = (type: string) => {
    const colors: Record<string, string> = {
      local: 'bg-blue-100 text-blue-700 border-blue-200',
      'toll-free': 'bg-purple-100 text-purple-700 border-purple-200',
      international: 'bg-green-100 text-green-700 border-green-200',
    };
    return colors[type] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getRouteTypeBadgeColor = (type: string) => {
    const colors: Record<string, string> = {
      agent: 'bg-blue-100 text-blue-700 border-blue-200',
      ivr: 'bg-purple-100 text-purple-700 border-purple-200',
      voicemail: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      forward: 'bg-green-100 text-green-700 border-green-200',
    };
    return colors[type] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Telephony</h1>
            <p className="text-gray-500 mt-1">Manage phone numbers, routes, and telephony settings</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
              <Plus className="w-4 h-4 mr-2" />
              Add Number
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Numbers</CardTitle>
              <Phone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalNumbers}</div>
              <p className="text-xs text-muted-foreground">{stats.activeNumbers} active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Calls This Month</CardTitle>
              <PhoneCall className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.totalCalls.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Total inbound calls</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Minutes Used</CardTitle>
              <Clock className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {stats.totalMinutes.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                ~{Math.round(stats.totalMinutes / 60)} hours
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">${stats.monthlyCost}</div>
              <p className="text-xs text-muted-foreground">Base fees only</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
              <TrendingUp className="h-4 w-4 text-pink-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-pink-600">
                {stats.totalCalls > 0
                  ? `${Math.round(stats.totalMinutes / stats.totalCalls)}m`
                  : '0m'}
              </div>
              <p className="text-xs text-muted-foreground">Per call average</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="numbers">Phone Numbers</TabsTrigger>
            <TabsTrigger value="routes">Call Routes</TabsTrigger>
          </TabsList>

          {/* Phone Numbers Tab */}
          <TabsContent value="numbers" className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {phoneNumbers.map((number) => {
                const isActive = number.status === 'active';

                return (
                  <Card key={number.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div
                            className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                              isActive
                                ? 'bg-gradient-to-r from-blue-100 to-purple-100'
                                : 'bg-gray-100'
                            }`}
                          >
                            <Phone className={`w-6 h-6 ${isActive ? 'text-purple-600' : 'text-gray-400'}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                              <CardTitle className="text-xl">{number.number}</CardTitle>
                              {isActive ? (
                                <Badge className="bg-green-100 text-green-700 border-green-200">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Active
                                </Badge>
                              ) : (
                                <Badge className="bg-gray-100 text-gray-700 border-gray-200">
                                  <AlertCircle className="w-3 h-3 mr-1" />
                                  Inactive
                                </Badge>
                              )}
                              <Badge variant="outline" className={getTypeBadgeColor(number.type)}>
                                {number.type}
                              </Badge>
                            </div>
                            <CardDescription className="flex items-center gap-4">
                              <span className="flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                {number.country}
                              </span>
                              {number.assignedTo && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Users className="w-3 h-3" />
                                    {number.assignedTo}
                                  </span>
                                </>
                              )}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900">
                            ${number.monthlyFee}
                          </div>
                          <div className="text-xs text-gray-500">/month</div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent>
                      <div className="grid grid-cols-4 gap-4 mb-4">
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Calls This Month</div>
                          <div className="text-lg font-semibold text-gray-900">
                            {number.callsThisMonth}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Minutes Used</div>
                          <div className="text-lg font-semibold text-gray-900">
                            {number.minutesUsed.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Setup Date</div>
                          <div className="text-lg font-semibold text-gray-900">
                            {new Date(number.setupDate).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Avg Duration</div>
                          <div className="text-lg font-semibold text-gray-900">
                            {number.callsThisMonth > 0
                              ? `${Math.round(number.minutesUsed / number.callsThisMonth)}m`
                              : '0m'}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-4 border-t">
                        <Button variant="outline" size="sm">
                          <Settings className="w-4 h-4 mr-1" />
                          Configure
                        </Button>
                        <Button variant="outline" size="sm">
                          <Volume2 className="w-4 h-4 mr-1" />
                          Test Call
                        </Button>
                        <Button variant="outline" size="sm">
                          View Logs
                        </Button>
                        {isActive ? (
                          <Button variant="outline" size="sm" className="ml-auto">
                            Deactivate
                          </Button>
                        ) : (
                          <Button size="sm" className="ml-auto bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                            Activate
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Call Routes Tab */}
          <TabsContent value="routes" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Call Routing Rules</CardTitle>
                    <CardDescription>
                      Configure how incoming calls are routed to agents and services
                    </CardDescription>
                  </div>
                  <Button className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Route
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {callRoutes.map((route) => {
                    const isActive = route.status === 'active';

                    return (
                      <div
                        key={route.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                              <PhoneIncoming className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900 mb-1">{route.name}</h3>
                              <div className="flex items-center gap-3 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3" />
                                  {route.phoneNumber}
                                </span>
                                <span>→</span>
                                <span>{route.destination}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={getRouteTypeBadgeColor(route.type)}>
                              {route.type}
                            </Badge>
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                              Priority {route.priority}
                            </Badge>
                            {isActive ? (
                              <Badge className="bg-green-100 text-green-700 border-green-200">
                                Active
                              </Badge>
                            ) : (
                              <Badge className="bg-gray-100 text-gray-700 border-gray-200">
                                Inactive
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2 pt-3 border-t">
                          <Button variant="outline" size="sm">
                            <Settings className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button variant="outline" size="sm">
                            Duplicate
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                            Delete
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
