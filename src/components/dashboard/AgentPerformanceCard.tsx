import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { AgentPerformance } from '@/types/dashboard';

interface AgentPerformanceCardProps {
  agents: AgentPerformance[];
}

export function AgentPerformanceCard({ agents }: AgentPerformanceCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Agents Performance</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {agents.map((agent, index) => (
          <div key={agent.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500">
                    {index + 1}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {agent.calls} calls
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">⭐ {agent.rating}</div>
                <div className="text-xs text-muted-foreground">
                  {agent.avgDuration} avg
                </div>
              </div>
            </div>
            <Progress value={(agent.calls / 50) * 100} className="h-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}