'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Phone,
  Search,
  RefreshCw,
  Clock,
  MessageSquare,
  User,
  Bot,
  Calendar,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  PlayCircle,
  Activity,
  DollarSign,
  CheckCircle2,
  Filter,
  Play,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface ConversationLog {
  id: string;
  call_id?: string | null;
  agentName?: string;       
  config_name?: string;
  phoneNumber?: string;     
  type?: string;          
  start_time?: string | Date;
  createdAt?: string | Date;
  end_time?: string | Date | null;
  duration_seconds?: number | null;
  messages?: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp?: string | Date;
  }>;
  audioUrl?: string | null;
  cost?: number;
  endedReason?: string;
}

export default function CallLogsPage() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<ConversationLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ConversationLog[]>([]);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'completed'>('all');
  const [dateFilter, setDateFilter] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterTab, dateFilter]);

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 10000); 
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterTab, logs, dateFilter]);

  async function loadLogs(manualRefresh = false) {
    if (manualRefresh) setLoading(true);
    try {
      const res = await fetch(`/api/call-logs?t=${Date.now()}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      
      const rawData = (json.data || json.logs || []).map((item: any) => ({
        ...item,
        config_name: item.agentName || item.config_name, 
        start_time: item.createdAt || item.start_time,
        duration_seconds: item.duration, 
      }));
      
      const sortedLogs = rawData.sort((a: any, b: any) => {
        const timeA = new Date(a.start_time).getTime();
        const timeB = new Date(b.start_time).getTime();
        return timeB - timeA;
      });
      setLogs(sortedLogs);

      if (manualRefresh) {
        toast({ title: "Updated", description: "Call logs refreshed successfully.", duration: 2000 });
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (manualRefresh || loading) setLoading(false);
    }
  }

  function applyFilters() {
    let filtered = [...logs];
    
    // กรองตาม Tab (Active / Completed)
    if (filterTab === 'active') {
      // ต้องไม่มี end_time และ status ต้องไม่ใช่ completed
      filtered = filtered.filter((log) => !log.end_time && log.status !== 'completed');
    } else if (filterTab === 'completed') {
      // มี end_time หรือ status เป็น completed อย่างใดอย่างหนึ่ง
      filtered = filtered.filter((log) => log.end_time || log.status === 'completed');
    }

    // กรองตามช่วงวันที่ (Date Range)
    if (dateFilter.start || dateFilter.end) {
      filtered = filtered.filter((log) => {
        const logDate = getLogDate(log);
        if (!logDate) return false;
        
        const logTime = new Date(logDate).getTime();
        
        // กรณีที่ 1: เลือกครบทั้ง 2 ช่อง -> กรองเป็นช่วงเวลา (Range)
        if (dateFilter.start && dateFilter.end) {
            const startDate = new Date(dateFilter.start); startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(dateFilter.end); endDate.setHours(23, 59, 59, 999);
            return logTime >= startDate.getTime() && logTime <= endDate.getTime();
        }
        
        // กรณีที่ 2: เลือกแค่ "วันเริ่มต้น" ช่องเดียว -> แสดงข้อมูล "เฉพาะวันนั้น" (Single Day)
        if (dateFilter.start) {
            const targetDate = new Date(dateFilter.start);
            const startOfDay = new Date(targetDate).setHours(0, 0, 0, 0);
            const endOfDay = new Date(targetDate).setHours(23, 59, 59, 999);
            return logTime >= startOfDay && logTime <= endOfDay;
        }

        // กรณีที่ 3: เลือกแค่ "วันสิ้นสุด" ช่องเดียว -> แสดงข้อมูล "จนถึงวันนั้น"
        if (dateFilter.end) {
            const endDate = new Date(dateFilter.end); endDate.setHours(23, 59, 59, 999);
            return logTime <= endDate.getTime();
        }
        
        return true;
      });
    }

    // กรองตามคำค้นหา (Search Query)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((log) => {
        // สร้างชื่อแบบเดียวกับที่แสดงผลหน้าเว็บ {log.agentName || log.config_name || 'AI Assistant'}
        const displayName = (log.agentName || log.config_name || 'AI Assistant').toLowerCase();
        
        // เช็คเงื่อนไขการค้นหา (ชื่อ หรือ ไอดี หรือ เบอร์โทร)
        const nameMatch = displayName.includes(query);
        const idMatch = (log.call_id || '').toLowerCase().includes(query);
        const phoneMatch = (log.phoneNumber || '').toLowerCase().includes(query); // เพิ่มให้ค้นหาเบอร์ได้ด้วย

        return nameMatch || idMatch || phoneMatch;
      });
    }

    setFilteredLogs(filtered);
  }

  function toggleExpand(logId: string) {
    setExpandedLogId(expandedLogId === logId ? null : logId);
  }

  function formatDuration(seconds: number | null | undefined): string {
    if (seconds === null || seconds === undefined) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  const getLogDate = (log: any): Date | null => {
    const val = log.createdAt || log.start_time || log.startTime;
    return val ? new Date(val) : null;
  };

  async function loadLogs(isManualRefresh = false) {
    if (isManualRefresh) setLoading(true);
    try {
      const res = await fetch(`/api/call-logs?t=${Date.now()}`, {
        cache: 'no-store',
      });
      
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      const rawData = json.data || json.logs || [];
      
      const sortedLogs = rawData.sort((a: any, b: any) => {
        const timeA = getLogDate(a)?.getTime() || 0;
        const timeB = getLogDate(b)?.getTime() || 0;
        return timeB - timeA;
      });
      setLogs(sortedLogs);

      if (isManualRefresh) {
        toast({ title: "Updated", description: "Logs refreshed successfully.", duration: 2000 });
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (isManualRefresh) setLoading(false);
      else if (loading) setLoading(false);
    }
  }

  function getStatusBadge(log: ConversationLog) {
    const isFinished = log.end_time || log.status === 'completed';

    if (isFinished) {
      return (
        <Badge variant="outline" className="border-emerald-200 text-emerald-700 bg-emerald-50 flex items-center gap-1 px-2 py-1">
          <CheckCircle2 className="h-3 w-3" /> Completed
        </Badge>
      );
    }
    
    return (
      <Badge className="bg-blue-500 hover:bg-blue-600 text-white border-0 flex items-center gap-1 shadow-sm px-2 py-1">
        <Activity className="h-3 w-3 animate-pulse" /> Processing
      </Badge>
    );
  }

  const stats = {
    total: logs.length,
    // Active: ต้องไม่มี end_time และสถานะต้องไม่ใช่ completed
    active: logs.filter((log) => !log.end_time && log.status !== 'completed').length,
    // Completed: มี end_time หรือสถานะเป็น completed อย่างใดอย่างหนึ่ง
    completed: logs.filter((log) => log.end_time || log.status === 'completed').length,
    totalMessages: logs.reduce((sum, log) => sum + (log.messages?.length || 0), 0),
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 space-y-8 max-w-[1200px] mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Call Logs</h1>
            <p className="text-slate-500 mt-1">Monitor and analyze your AI voice conversations in real-time.</p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => loadLogs(true)} 
            disabled={loading} 
            className="gap-2 active:scale-95 transition-transform"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
            <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Total Calls</CardTitle>
                    <Phone className="h-4 w-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
                    <p className="text-xs text-slate-500 mt-1">All history logs</p>
                </CardContent>
            </Card>

            <Card className="shadow-sm border-blue-100 bg-blue-50/40 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-blue-700">Active Now</CardTitle>
                    <Activity className="h-4 w-4 text-blue-600 animate-pulse" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-blue-700">{stats.active}</div>
                    <p className="text-xs text-blue-600 mt-1">Currently in progress</p>
                </CardContent>
            </Card>

            {/* Completed Card */}
            <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Completed</CardTitle>
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-900">{stats.completed}</div>
                    <p className="text-xs text-slate-500 mt-1">Successfully finished</p>
                </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">Messages</CardTitle>
                    <MessageSquare className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-900">{stats.totalMessages}</div>
                    <p className="text-xs text-slate-500 mt-1">Total interactions</p>
                </CardContent>
            </Card>
        </div>

        {/* Controls Section */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between pt-2">
          <Tabs 
            defaultValue="all" 
            value={filterTab} 
            onValueChange={(v) => setFilterTab(v as any)} 
            className="w-full lg:w-auto"
          >
            <TabsList className="grid w-full lg:w-[450px] grid-cols-3 p-1 bg-slate-100/80 border border-slate-200 rounded-xl">
              <TabsTrigger 
                value="all" 
                className="rounded-lg data-[state=active]:bg-slate-800 data-[state=active]:text-white data-[state=active]:shadow-sm font-semibold transition-all"
              >
                All <span className="ml-2 opacity-50 text-xs bg-slate-100/20 px-1.5 rounded-full">{stats.total}</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="active" 
                  className="rounded-lg data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-md font-medium transition-all"
                >
                  Active <span className="ml-2 bg-white/20 px-1.5 rounded-full text-xs">{stats.active}</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="completed" 
                  className="rounded-lg data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-md font-medium transition-all"
                >
                  Completed <span className="ml-2 bg-white/20 px-1.5 rounded-full text-xs">{stats.completed}</span>
                </TabsTrigger>
              </TabsList>
          </Tabs>

          <div className="flex flex-col md:flex-row gap-3 w-full lg:w-auto">
            
              {/* Date Inputs */}
              <div className="flex items-center gap-2">
                <Input 
                  type="date" 
                  value={dateFilter.start}
                  onChange={(e) => setDateFilter(prev => ({ ...prev, start: e.target.value }))}
                  className="w-full md:w-[140px] bg-white border-slate-200 text-sm"
                  placeholder="Start Date"
                />
                <span className="text-slate-400">-</span>
                <Input 
                  type="date" 
                  value={dateFilter.end}
                  onChange={(e) => setDateFilter(prev => ({ ...prev, end: e.target.value }))}
                  className="w-full md:w-[140px] bg-white border-slate-200 text-sm"
                  placeholder="End Date"
                />
              </div>

              {/* Search Input */}
              <div className="relative w-full lg:w-[250px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400/60" /> 
                <Input
                  placeholder="Search Name / Phone"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-white border-slate-200 focus-visible:ring-slate-400 shadow-sm placeholder:text-slate-400/60" 
                />
              </div>
          </div>
        </div>

        {/* Logs List Section */}
          <div className="space-y-4">
            {loading && logs.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 rounded-xl border border-dashed animate-pulse">
                <RefreshCw className="h-8 w-8 animate-spin text-slate-300 mb-3" />
                <p className="text-slate-500 font-medium">Syncing data...</p>
             </div>
          ) : filteredLogs.length === 0 ? (
             <Card className="py-20 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 border-dashed border-2 shadow-none rounded-xl">
                <Search className="h-10 w-10 mb-3 opacity-20" />
                <p className="font-medium text-slate-600">No call logs found</p>
                <p className="text-sm opacity-70 mt-1">Try adjusting your filters.</p>
             </Card>
          ) : (
            <>
              {paginatedLogs.map((log: any) => {
                const isExpanded = expandedLogId === log.id;
                const logDate = getLogDate(log);
                const isActive = log.status === 'in-progress' || !log.end_time;
                const hasAudio = !!log.audioUrl; 
                const hasTranscript = !!(log.messages && log.messages.length > 0);

                const cost = log.cost !== undefined 
                ? log.cost 
                : ((log.duration || 0) / 60 * 0.15);
              
              return (
                <Card 
                  key={log.id} 
                  className={`overflow-hidden transition-all duration-300 group ${
                    isActive 
                    ? 'border-l-4 border-l-emerald-500 shadow-md' 
                    : 'border-l-4 border-l-transparent hover:border-l-slate-300 hover:shadow-md'
                  }`}
                >
                  <div
                    className="cursor-pointer p-5 flex flex-col sm:flex-row sm:items-center justify-between bg-white gap-4"
                    onClick={() => toggleExpand(log.id)}
                  >
                    <div className="flex items-center gap-5">
                        <div className={`h-10 w-10 sm:h-9 sm:w-9 rounded-full flex items-center justify-center transition-all duration-300 shrink-0 border ${isExpanded ? 'bg-slate-800 text-white rotate-90' : 'bg-white text-slate-400'}`}>
                             <ChevronRight className="h-5 w-5" />
                        </div>

                        <div>
                          <div className="flex items-center gap-2.5 mb-1.5">
                             <h3 className="text-base font-bold text-slate-800">
                                {log.agentName || log.config_name || 'AI Assistant'}
                             </h3>
                             {isActive && <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />}
              
                            <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                                {hasAudio && <Play className="w-3 h-3 text-blue-500" />}
                                {hasTranscript && <FileText className="w-3 h-3 text-purple-500" />}
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
                             {/* วันที่และเวลา */}
                             <div className="flex items-center gap-2 min-w-[140px]">
                                <Calendar className="h-4 w-4 text-slate-400" /> 
                                <span className="font-medium text-slate-600">
                                  {logDate ? format(logDate, 'MMM d, yyyy') : 'No Date'}
                                </span>
                                <span className="text-xs opacity-60">
                                  {logDate ? format(logDate, 'h:mm a') : ''}
                                </span>
                             </div>

                             {/* เบอร์โทรศัพท์ */}
                             <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-slate-400" /> 
                                <span>{log.phoneNumber || 'Unknown'}</span>
                                <span>•</span>
                                <Badge variant="secondary" className="text-[12px] py-0 h-4">
                                  <span className="capitalize">{log.direction || "inbound"}</span>
                                </Badge>
                             </div>

                             {/* ช่องแสดงค่าใช้จ่าย (Cost) */}
                              <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1 font-mono text-emerald-700 font-medium bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md" title="Estimated Cost">
                                      <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                                      <span>${cost.toFixed(2)}</span>
                                  </div>
                              </div>
                          </div>
                        </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pl-14 sm:pl-0">
                          <div className="flex items-center gap-1.5 font-mono text-slate-700 font-semibold bg-slate-100 px-2.5 py-1 rounded-md text-xs border border-slate-200 shadow-sm">
                              <Clock className="h-3.5 w-3.5 text-slate-500" /> 
                              <span>{formatDuration(log.duration)}</span>
                          </div>
                          {getStatusBadge(log)}
                      </div>
                    </div>

                  {isExpanded && (
                    <div className="bg-slate-50/50 border-t px-4 sm:px-6 py-6 animate-in slide-in-from-top-2 duration-300 space-y-6">
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                        {log.audioUrl ? (
                            <>
                                <PlayCircle className="h-8 w-8 text-indigo-600 shrink-0" />
                                <audio controls className="h-8 w-full max-w-[350px]">
                                    <source src={log.audioUrl} type="audio/mpeg" />
                                </audio>
                            </>
                        ) : (
                            <p className="text-sm text-slate-400 italic">No recording available</p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <div className="px-4 py-2 border-b bg-slate-50 flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                            <MessageSquare className="h-4 w-4" /> Conversation
                        </div>
                        <ScrollArea className="h-[300px] p-4">
                          {log.messages && log.messages.length > 0 ? (
                              <div className="space-y-4">
                                  {log.messages.map((msg: any, idx: number) => (
                                      <div key={idx} className={`flex gap-3 ${msg.role === 'assistant' || msg.role === 'agent' ? 'flex-row' : 'flex-row-reverse'}`}>
                                          <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center border shadow-sm ${msg.role === 'user' ? 'bg-blue-50 text-blue-600' : 'bg-slate-900 text-white'}`}>
                                              {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                                          </div>
                                          
                                          <div className={`px-4 py-2 rounded-2xl text-sm max-w-[50%] break-words ${
                                              msg.role === 'user' 
                                              ? 'bg-blue-600 text-white rounded-tr-none' 
                                              : 'bg-white border text-slate-700 rounded-tl-none'
                                          }`}>
                                              {msg.content}
                                          </div>
                                          
                                      </div>
                                  ))}
                              </div>
                          ) : (
                              <p className="text-center py-10 text-slate-400">No conversation data</p>
                          )}
                        </ScrollArea>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })
          }

          {filteredLogs.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 pb-2">
                    <p className="text-sm text-slate-500">
                        Showing <span className="font-medium text-slate-900">{startIndex + 1}</span> to <span className="font-medium text-slate-900">{Math.min(endIndex, filteredLogs.length)}</span> of <span className="font-medium text-slate-900">{filteredLogs.length}</span> results
                    </p>
                    
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="h-9 px-4 lg:px-3"
                        >
                            <ChevronLeft className="h-4 w-4 mr-2 lg:mr-0" />
                            <span className="hidden lg:inline">Previous</span>
                        </Button>
                        
                        <div className="flex items-center gap-1 mx-2">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum = i + 1;
                                if (totalPages > 5) {
                                    if (currentPage > 3) pageNum = currentPage - 2 + i;
                                    if (pageNum > totalPages) pageNum = totalPages - (4 - i);
                                }
                                
                                return (
                                    <Button
                                        key={pageNum}
                                        variant={currentPage === pageNum ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={`h-9 w-9 p-0 ${currentPage === pageNum ? 'bg-slate-900 text-white hover:bg-slate-800' : 'text-slate-600'}`}
                                    >
                                        {pageNum}
                                    </Button>
                                )
                            })}
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="h-9 px-4 lg:px-3"
                        >
                            <span className="hidden lg:inline">Next</span>
                            <ChevronRight className="h-4 w-4 ml-2 lg:ml-0" />
                        </Button>
                    </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}