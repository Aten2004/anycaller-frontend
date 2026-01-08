import { LucideIcon } from 'lucide-react';

export interface StatCard {
  title: string;
  value: string;
  icon: LucideIcon;
  color?: string;
  change?: string;
  trend?: 'up' | 'down';
}

export interface AgentPerformance {
  id: string;
  name: string;
  calls: number;
  avgDuration: string;
  rating: number;
  avatar?: string;
}

export interface DashboardStats {
  totalCalls: number;
  avgDuration: string;
  successRate: string;
  activeAgents: number;
}