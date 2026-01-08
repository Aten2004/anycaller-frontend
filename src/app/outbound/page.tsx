'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  PhoneOutgoing,
  Plus,
  Play,
  Pause,
  Square,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Calendar,
  Target,
  BarChart3,
  FileText,
  Upload,
  Download,
  Settings,
  AlertCircle,
} from 'lucide-react';

interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'scheduled';
  type: 'sales' | 'survey' | 'reminder' | 'follow-up';
  totalContacts: number;
  called: number;
  connected: number;
  voicemail: number;
  failed: number;
  successRate: number;
  startDate: string;
  endDate?: string;
  agent: string;
  script: string;
}

export default function OutboundPage() {
  const [selectedTab, setSelectedTab] = useState('campaigns');

  const campaigns: Campaign[] = [
    {
      id: '1',
      name: 'Q1 Sales Outreach',
      status: 'active',
      type: 'sales',
      totalContacts: 1000,
      called: 687,
      connected: 542,
      voicemail: 98,
      failed: 47,
      successRate: 78.9,
      startDate: '2024-01-15',
      agent: 'Sales Agent Pro',
      script: 'Q1 Product Launch Script',
    },
    {
      id: '2',
      name: 'Customer Satisfaction Survey',
      status: 'active',
      type: 'survey',
      totalContacts: 500,
      called: 423,
      connected: 389,
      voicemail: 24,
      failed: 10,
      successRate: 92.0,
      startDate: '2024-01-20',
      agent: 'Survey Bot',
      script: 'Customer Feedback Survey',
    },
    {
      id: '3',
      name: 'Appointment Reminders',
      status: 'scheduled',
      type: 'reminder',
      totalContacts: 250,
      called: 0,
      connected: 0,
      voicemail: 0,
      failed: 0,
      successRate: 0,
      startDate: '2024-01-25',
      agent: 'Reminder Agent',
      script: 'Appointment Reminder',
    },
    {
      id: '4',
      name: 'Lead Follow-up Campaign',
      status: 'paused',
      type: 'follow-up',
      totalContacts: 800,
      called: 345,
      connected: 289,
      voicemail: 42,
      failed: 14,
      successRate: 83.8,
      startDate: '2024-01-10',
      agent: 'Follow-up Agent',
      script: 'Lead Nurturing Script',
    },
    {
      id: '5',
      name: 'Holiday Promotion',
      status: 'completed',
      type: 'sales',
      totalContacts: 1500,
      called: 1500,
      connected: 1234,
      voicemail: 198,
      failed: 68,
      successRate: 82.3,
      startDate: '2024-01-05',
      endDate: '2024-01-12',
      agent: 'Sales Agent Pro',
      script: 'Holiday Special Offer',
    },
  ];

  const stats = {
    activeCampaigns: campaigns.filter((c) => c.status === 'active').length,
    totalContacts: campaigns.reduce((sum, c) => sum + c.totalContacts, 0),
    totalCalled: campaigns.reduce((sum, c) => sum + c.called, 0),
    totalConnected: campaigns.reduce((sum, c) => sum + c.connected, 0),
    avgSuccessRate:
      campaigns.reduce((sum, c) => sum + c.successRate, 0) / campaigns.length,
  };

  const getStatusBadgeColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-700 border-green-200',
      paused: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      completed: 'bg-blue-100 text-blue-700 border-blue-200',
      scheduled: 'bg-purple-100 text-purple-700 border-purple-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getTypeBadgeColor = (type: string) => {
    const colors: Record<string, string> = {
      sales: 'bg-blue-100 text-blue-700 border-blue-200',
      survey: 'bg-purple-100 text-purple-700 border-purple-200',
      reminder: 'bg-green-100 text-green-700 border-green-200',
      'follow-up': 'bg-pink-100 text-pink-700 border-pink-200',
    };
    return colors[type] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Play className="w-4 h-4" />;
      case 'paused':
        return <Pause className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'scheduled':
        return <Clock className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Outbound Campaigns</h1>
            <p className="text-gray-500 mt-1">
              Manage and monitor your outbound calling campaigns
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Import Contacts
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
              <Plus className="w-4 h-4 mr-2" />
              New Campaign
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
              <PhoneOutgoing className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.activeCampaigns}</div>
              <p className="text-xs text-muted-foreground">Currently running</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contacts</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalContacts.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">All campaigns</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Calls Made</CardTitle>
              <PhoneOutgoing className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.totalCalled.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {((stats.totalCalled / stats.totalContacts) * 100).toFixed(1)}% completion
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Connected</CardTitle>
              <CheckCircle className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {stats.totalConnected.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.totalCalled > 0
                  ? `${((stats.totalConnected / stats.totalCalled) * 100).toFixed(1)}% connect rate`
                  : 'N/A'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Success Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-pink-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-pink-600">
                {stats.avgSuccessRate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">Across all campaigns</p>
            </CardContent>
          </Card>
        </div>

        {/* Campaigns List */}
        <div className="space-y-4">
          {campaigns.map((campaign) => {
            const progress = (campaign.called / campaign.totalContacts) * 100;
            const connectRate =
              campaign.called > 0 ? (campaign.connected / campaign.called) * 100 : 0;

            return (
              <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          campaign.status === 'active'
                            ? 'bg-gradient-to-r from-blue-100 to-purple-100'
                            : 'bg-gray-100'
                        }`}
                      >
                        <PhoneOutgoing
                          className={`w-6 h-6 ${
                            campaign.status === 'active' ? 'text-purple-600' : 'text-gray-400'
                          }`}
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-xl">{campaign.name}</CardTitle>
                          <Badge variant="outline" className={getStatusBadgeColor(campaign.status)}>
                            {getStatusIcon(campaign.status)}
                            <span className="ml-1">{campaign.status}</span>
                          </Badge>
                          <Badge variant="outline" className={getTypeBadgeColor(campaign.type)}>
                            {campaign.type}
                          </Badge>
                        </div>
                        <CardDescription className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Started: {new Date(campaign.startDate).toLocaleDateString()}
                          </span>
                          {campaign.endDate && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Completed: {new Date(campaign.endDate).toLocaleDateString()}
                              </span>
                            </>
                          )}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        {campaign.successRate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">Success Rate</div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    {/* Progress Bar */}
                    <div>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">Campaign Progress</span>
                        <span className="font-semibold text-gray-900">
                          {campaign.called} / {campaign.totalContacts} calls
                        </span>
                      </div>
                      <Progress value={progress} className="h-3" />
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-5 gap-4 py-4 border-y">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Total</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {campaign.totalContacts}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Called</div>
                        <div className="text-lg font-semibold text-blue-600">{campaign.called}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Connected</div>
                        <div className="text-lg font-semibold text-green-600">
                          {campaign.connected}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Voicemail</div>
                        <div className="text-lg font-semibold text-yellow-600">
                          {campaign.voicemail}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Failed</div>
                        <div className="text-lg font-semibold text-red-600">{campaign.failed}</div>
                      </div>
                    </div>

                    {/* Agent and Script Info */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Agent</div>
                        <div className="font-medium text-gray-900">{campaign.agent}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Script</div>
                        <div className="font-medium text-gray-900">{campaign.script}</div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      {campaign.status === 'active' && (
                        <>
                          <Button variant="outline" size="sm">
                            <Pause className="w-4 h-4 mr-1" />
                            Pause
                          </Button>
                          <Button variant="outline" size="sm">
                            <Square className="w-4 h-4 mr-1" />
                            Stop
                          </Button>
                        </>
                      )}
                      {campaign.status === 'paused' && (
                        <Button size="sm" className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                          <Play className="w-4 h-4 mr-1" />
                          Resume
                        </Button>
                      )}
                      {campaign.status === 'scheduled' && (
                        <Button size="sm" className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                          <Play className="w-4 h-4 mr-1" />
                          Start Now
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm">
                        <BarChart3 className="w-4 h-4 mr-1" />
                        Analytics
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-1" />
                        Export
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
