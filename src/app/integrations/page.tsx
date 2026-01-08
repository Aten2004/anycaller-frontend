'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plug,
  Search,
  Settings,
  CheckCircle,
  Circle,
  ExternalLink,
  Zap,
  Database,
  Mail,
  MessageSquare,
  Calendar,
  FileText,
  Cloud,
  Lock,
  TrendingUp,
} from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  description: string;
  category: 'crm' | 'communication' | 'productivity' | 'analytics' | 'storage';
  icon: React.ComponentType<any>;
  status: 'active' | 'inactive';
  setupDate?: string;
  lastSync?: string;
  syncCount?: number;
  featured?: boolean;
}

export default function IntegrationsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const integrations: Integration[] = [
    {
      id: '1',
      name: 'Salesforce',
      description: 'Sync customer data and call logs with Salesforce CRM',
      category: 'crm',
      icon: Database,
      status: 'active',
      setupDate: '2024-01-15',
      lastSync: '2 minutes ago',
      syncCount: 1247,
      featured: true,
    },
    {
      id: '2',
      name: 'Slack',
      description: 'Send notifications and alerts to your Slack workspace',
      category: 'communication',
      icon: MessageSquare,
      status: 'active',
      setupDate: '2024-01-20',
      lastSync: '5 minutes ago',
      syncCount: 892,
      featured: true,
    },
    {
      id: '3',
      name: 'Google Calendar',
      description: 'Schedule appointments and sync calendars automatically',
      category: 'productivity',
      icon: Calendar,
      status: 'inactive',
      featured: false,
    },
    {
      id: '4',
      name: 'HubSpot',
      description: 'Connect with HubSpot for marketing and sales automation',
      category: 'crm',
      icon: TrendingUp,
      status: 'inactive',
      featured: true,
    },
    {
      id: '5',
      name: 'Gmail',
      description: 'Send automated emails and track conversations',
      category: 'communication',
      icon: Mail,
      status: 'active',
      setupDate: '2024-01-18',
      lastSync: '1 hour ago',
      syncCount: 456,
    },
    {
      id: '6',
      name: 'Google Drive',
      description: 'Store and manage call recordings and documents',
      category: 'storage',
      icon: Cloud,
      status: 'inactive',
    },
    {
      id: '7',
      name: 'Google Analytics',
      description: 'Track call performance and user interactions',
      category: 'analytics',
      icon: TrendingUp,
      status: 'active',
      setupDate: '2024-01-22',
      lastSync: '30 minutes ago',
      syncCount: 234,
    },
    {
      id: '8',
      name: 'Notion',
      description: 'Sync knowledge base and documentation with Notion',
      category: 'productivity',
      icon: FileText,
      status: 'inactive',
    },
  ];

  const categories = [
    { value: 'all', label: 'All Integrations', icon: Plug },
    { value: 'crm', label: 'CRM', icon: Database },
    { value: 'communication', label: 'Communication', icon: MessageSquare },
    { value: 'productivity', label: 'Productivity', icon: Zap },
    { value: 'analytics', label: 'Analytics', icon: TrendingUp },
    { value: 'storage', label: 'Storage', icon: Cloud },
  ];

  const stats = {
    total: integrations.length,
    active: integrations.filter((i) => i.status === 'active').length,
    inactive: integrations.filter((i) => i.status === 'inactive').length,
    totalSyncs: integrations.reduce((sum, i) => sum + (i.syncCount || 0), 0),
  };

  const filteredIntegrations = integrations.filter((integration) => {
    const matchesSearch =
      searchQuery === '' ||
      integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integration.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || integration.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getCategoryBadgeColor = (category: string) => {
    const colors: Record<string, string> = {
      crm: 'bg-blue-100 text-blue-700 border-blue-200',
      communication: 'bg-purple-100 text-purple-700 border-purple-200',
      productivity: 'bg-green-100 text-green-700 border-green-200',
      analytics: 'bg-pink-100 text-pink-700 border-pink-200',
      storage: 'bg-orange-100 text-orange-700 border-orange-200',
    };
    return colors[category] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Integrations</h1>
            <p className="text-gray-500 mt-1">
              Connect your favorite tools and services with ANY CALL
            </p>
          </div>
          <Button className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
            <ExternalLink className="w-4 h-4 mr-2" />
            Browse Marketplace
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Integrations</CardTitle>
              <Plug className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Available integrations</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.active}</div>
              <p className="text-xs text-muted-foreground">Currently connected</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available</CardTitle>
              <Circle className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
              <p className="text-xs text-muted-foreground">Ready to connect</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Syncs</CardTitle>
              <Zap className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSyncs.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Data synchronizations</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Category Tabs */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search integrations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-2 flex-wrap mt-4">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <Button
                    key={category.value}
                    variant={selectedCategory === category.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category.value)}
                    className={
                      selectedCategory === category.value
                        ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600'
                        : ''
                    }
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {category.label}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Integrations Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active ({stats.active})</TabsTrigger>
            <TabsTrigger value="available">Available ({stats.inactive})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <IntegrationsGrid integrations={filteredIntegrations} getCategoryBadgeColor={getCategoryBadgeColor} />
          </TabsContent>

          <TabsContent value="active" className="space-y-4">
            <IntegrationsGrid
              integrations={filteredIntegrations.filter((i) => i.status === 'active')}
              getCategoryBadgeColor={getCategoryBadgeColor}
            />
          </TabsContent>

          <TabsContent value="available" className="space-y-4">
            <IntegrationsGrid
              integrations={filteredIntegrations.filter((i) => i.status === 'inactive')}
              getCategoryBadgeColor={getCategoryBadgeColor}
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

function IntegrationsGrid({
  integrations,
  getCategoryBadgeColor,
}: {
  integrations: Integration[];
  getCategoryBadgeColor: (category: string) => string;
}) {
  if (integrations.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Plug className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No integrations found</h3>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            Try adjusting your search query or category filter
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {integrations.map((integration) => {
        const Icon = integration.icon;
        const isActive = integration.status === 'active';

        return (
          <Card key={integration.id} className="hover:shadow-lg transition-shadow relative">
            {integration.featured && (
              <div className="absolute top-4 right-4">
                <Badge className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                  Featured
                </Badge>
              </div>
            )}

            <CardHeader>
              <div className="flex items-start gap-4 mb-3">
                <div
                  className={`w-14 h-14 rounded-lg flex items-center justify-center ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-100 to-purple-100'
                      : 'bg-gray-100'
                  }`}
                >
                  <Icon className={`w-7 h-7 ${isActive ? 'text-purple-600' : 'text-gray-400'}`} />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg mb-1">{integration.name}</CardTitle>
                  <Badge variant="outline" className={getCategoryBadgeColor(integration.category)}>
                    {integration.category}
                  </Badge>
                </div>
              </div>
              <CardDescription className="line-clamp-2">{integration.description}</CardDescription>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {/* Status Badge */}
                <div className="flex items-center gap-2">
                  {isActive ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-600">Connected</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-500">Not connected</span>
                    </>
                  )}
                </div>

                {/* Active Integration Stats */}
                {isActive && integration.setupDate && (
                  <div className="space-y-2 text-xs text-gray-500">
                    <div className="flex justify-between">
                      <span>Setup date:</span>
                      <span className="font-medium">{integration.setupDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last sync:</span>
                      <span className="font-medium">{integration.lastSync}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total syncs:</span>
                      <span className="font-medium">{integration.syncCount?.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t">
                  {isActive ? (
                    <>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        className="flex-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"
                      >
                        <Plug className="w-4 h-4 mr-1" />
                        Connect
                      </Button>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
