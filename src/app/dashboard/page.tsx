'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { CallLogItem } from '@/components/dashboard/CallLogItem';
import { AgentPerformanceCard } from '@/components/dashboard/AgentPerformanceCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCallLogs } from '@/hooks/useCallLogs';
import { 
  Phone, 
  Clock, 
  CheckCircle, 
  Users, 
  BarChart3, 
  PhoneCall, 
  DollarSign, 
  LucideIcon,
  ChevronLeft, 
  ChevronRight
} from 'lucide-react';
import { dashboardApi, configApi } from '@/lib/api-backend';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { format } from 'date-fns';

const iconMap: Record<string, LucideIcon> = {
  phone: Phone,
  'phone-call': PhoneCall,
  users: Users,
  clock: Clock,
  'check-circle': CheckCircle,
  'bar-chart': BarChart3,
  'dollar-sign': DollarSign,
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { callLogs, loading: logsLoading } = useCallLogs(10);
  const [statsCards, setStatsCards] = useState<any[]>([]);
  const [agentsPerformance, setAgentsPerformance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const count = callLogs.filter(log => {
      const logDate = log.createdAt || log.start_time;
      return logDate && new Date(logDate).toISOString().split('T')[0] === dateStr;
    }).length;
    return { day: format(d, 'EEE'), count };
  });

  const maxCount = Math.max(...last7Days.map(d => d.count), 1);

  useEffect(() => {
    loadDashboardData();
  }, []);

const totalPages = Math.ceil(callLogs.length / itemsPerPage);
const paginatedLogs = callLogs.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage
);

const getPageNumbers = () => {
  const pages = [];
  const maxVisible = 3;
  let start = Math.max(1, currentPage - 1);
  let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  async function loadDashboardData() {
  try {
    setLoading(true);

    const [statsRes, agentsRes] = await Promise.all([
      dashboardApi.getStats(),
      configApi.getAll(),
    ]);

    const actualCards = (statsRes.cards || []).map((card: any) => ({
      ...card,
      icon: iconMap[card.icon] || Phone, 
    }));

    setStatsCards(actualCards);

    const agents = agentsRes.configs || [];
    const agentsPerf = agents.map((agent: any, index: number) => ({
      id: agent.id || `agent-${index}`,
      name: agent.name || `Agent ${index + 1}`,
      avatar: agent.name?.charAt(0).toUpperCase() || 'A',
      status: agent.isActive ? 'active' : 'inactive',
      calls: 0, 
      duration: "0m",
      rating: "5.0",
    }));

    setAgentsPerformance(agentsPerf);
  } catch (error) {
    console.error('Error loading dashboard data:', error);
  } finally {
    setLoading(false);
  }
}

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="p-8 space-y-8 text-foreground">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Hi {user?.name || 'User'}</h1>
            <div className="flex items-center space-x-4">
              <Button variant="outline">Export</Button>
              <Button className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                New Call
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6"> 
            {loading ? (
              <div className="col-span-1 md:col-span-2 lg:col-span-5 text-center text-gray-600">Loading stats...</div>
            ) : (
              statsCards.map((card, index) => (
                <StatsCard
                  key={index}
                  title={card.title}
                  value={card.value}
                  icon={card.icon}
                  change={card.change}
                  trend={card.trend}
                />
              ))
            )}
          </div>

          {/* Overall Chart */}
          <Card>
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Conversation Trends</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">Performance in the last 7 days</p>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="h-64 flex items-end justify-between gap-4">
                {last7Days.map((data, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-3 group h-full justify-end">
                    <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:-translate-y-1">
                      <span className="bg-slate-800 text-white text-[10px] px-2 py-1 rounded shadow-lg font-bold">
                        {data.count} calls
                      </span>
                    </div>
                    
                    <div 
                      className="w-full max-w-[40px] bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md transition-all duration-500 hover:brightness-110 shadow-[0_-4px_10px_rgba(59,130,246,0.2)]"
                      style={{ 
                        height: `${(data.count / maxCount) * 160}px`,
                        minHeight: data.count > 0 ? '6px' : '2px' 
                      }}
                    />
                    
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      {data.day}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Call Logs Card */}
            <Card className="flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between pb-2 border-b">
                <CardTitle className="text-lg font-bold text-gray-800">Call logs</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 flex-1 flex flex-col">
                {logsLoading ? (
                  <div className="text-center text-gray-600 py-10">Loading...</div>
                ) : callLogs.length === 0 ? (
                  <div className="text-center text-gray-600 py-10">No call logs yet</div>
                ) : (
                  <>
                    <div className="space-y-3 flex-1">
                      {paginatedLogs.map((log) => (
                        <CallLogItem key={log.id} log={log} />
                      ))}
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex items-center justify-between pt-4 border-t mt-4">
                      <div className="text-xs text-gray-500">
                        {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, callLogs.length)} of {callLogs.length}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                          <ChevronLeft className="h-3 w-3" />
                        </Button>
                        <div className="flex items-center gap-1">
                          {getPageNumbers().map(pageNum => (
                            <Button key={pageNum} variant={currentPage === pageNum ? "default" : "outline"} size="sm" className={`h-7 w-7 p-0 text-xs ${currentPage === pageNum ? 'bg-slate-900 text-white' : ''}`} onClick={() => setCurrentPage(pageNum)}>
                              {pageNum}
                            </Button>
                          ))}
                        </div>
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                          <ChevronRight className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Agents Performance */}
            {loading ? (
              <Card>
                <CardHeader>
                  <CardTitle>Agents Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center text-muted-foreground">Loading...</div>
                </CardContent>
              </Card>
            ) : agentsPerformance.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Agents Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center text-gray-600">No agents yet</div>
                </CardContent>
              </Card>
            ) : (
              <AgentPerformanceCard agents={agentsPerformance} />
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}