import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  change?: string;
  trend?: 'up' | 'down' | 'stable'; 
}

export function StatsCard({ title, value, icon: Icon, change, trend }: StatsCardProps) {
  const getBadgeStyles = () => {
    if (!trend || trend === 'stable') return 'bg-slate-100 text-slate-600'; 
    if (trend === 'up') return 'bg-green-100 text-green-700'; 
    if (trend === 'down') return 'bg-red-100 text-red-700'; 
    return 'bg-slate-100 text-slate-600';
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50">
            <Icon className="w-6 h-6 text-blue-600" />
          </div>
          
          {change && (
            <Badge variant="secondary" className={cn("font-medium", getBadgeStyles())}>
              {change}
            </Badge>
          )}
        </div>
        
        <div className="text-sm text-muted-foreground mb-1">{title}</div>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
      </CardContent>
    </Card>
  );
}