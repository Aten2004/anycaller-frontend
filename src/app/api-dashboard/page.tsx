'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ApiConfig } from '@/types/api-backend';

export default function ApiDashboardPage() {
  const [activeConfig, setActiveConfig] = useState<ApiConfig | null>(null);
  const [allConfigs, setAllConfigs] = useState<ApiConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  async function loadData() {
    try {
      setError(null);

      const [activeResponse, allResponse] = await Promise.all([
        fetch('/api/backend/configs/active'),
        fetch('/api/backend/configs'),
      ]);

      if (!activeResponse.ok || !allResponse.ok) {
        throw new Error('Failed to fetch data');
      }

      const activeData = await activeResponse.json();
      const allData = await allResponse.json();

      setActiveConfig(activeData);
      setAllConfigs(allData.configs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="text-lg text-muted-foreground">Loading...</div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl flex items-center gap-2">
                  🎙️ Backend API Dashboard
                </CardTitle>
                <CardDescription className="mt-2">
                  Twilio + OpenAI Realtime Voice Service (Port 5050)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="text-red-800">{error}</div>
            </CardContent>
          </Card>
        )}

        {/* Active Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Active Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            {activeConfig ? (
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{activeConfig.name}</h3>
                  <Badge className="bg-green-500 text-white">ACTIVE</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Type:</span> {activeConfig.type}
                  </div>
                  <div>
                    <span className="font-medium">Voice:</span> {activeConfig.voice}
                  </div>
                  <div>
                    <span className="font-medium">Temperature:</span> {activeConfig.temperature}
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <div className="font-medium mb-1">Prompt:</div>
                  <div className="bg-gray-50 p-3 rounded">
                    {activeConfig.prompt.substring(0, 150)}
                    {activeConfig.prompt.length > 150 && '...'}
                  </div>
                </div>
                {activeConfig.greeting && (
                  <div className="text-sm text-gray-600">
                    <div className="font-medium mb-1">Greeting:</div>
                    <div className="bg-gray-50 p-3 rounded italic">
                      {activeConfig.greeting}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500">No active configuration</div>
            )}
          </CardContent>
        </Card>

        {/* All Configurations */}
        <Card>
          <CardHeader>
            <CardTitle>All Configurations</CardTitle>
          </CardHeader>
          <CardContent>
            {allConfigs.length > 0 ? (
              <div className="space-y-3">
                {allConfigs.map((config) => (
                  <div key={config.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{config.name}</h3>
                      {config.id === activeConfig?.id && (
                        <Badge className="bg-green-500 text-white text-xs">ACTIVE</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">ID:</span>{' '}
                        <span className="font-mono text-xs">{config.id.substring(0, 8)}...</span>
                      </div>
                      <div>
                        <span className="font-medium">Type:</span> {config.type}
                      </div>
                      <div>
                        <span className="font-medium">Voice:</span> {config.voice}
                      </div>
                      <div>
                        <span className="font-medium">Temp:</span> {config.temperature}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500">No configurations found</div>
            )}
          </CardContent>
        </Card>

        {/* System Information */}
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-xs text-gray-500 mb-1">Status</div>
                <div className="text-lg font-semibold">🟢 Online</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-xs text-gray-500 mb-1">API Version</div>
                <div className="text-lg font-semibold">v1.0.0</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-xs text-gray-500 mb-1">Voice Model</div>
                <div className="text-lg font-semibold">{activeConfig?.voice || 'N/A'}</div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Link href="/call-logs">
                <Button>📝 View Conversation Logs</Button>
              </Link>
              <Button variant="outline" onClick={loadData}>
                🔄 Refresh
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
