// Types for the API backend (Now using Prisma)

export interface ApiConfig {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  description?: string | null;
  type: string;
  isActive: boolean;
  model: string;
  prompt: string;
  temperature: number;
  voice: string;
  greeting?: string | null;
  language: string;
  maxDuration?: number | null;
  tools?: any; // JSON field
  dataCollection?: any; // JSON field

  // Legacy compatibility
  created_at?: string;
}

export interface ApiConfigCreate {
  userId: string;
  name: string;
  description?: string;
  type?: string;
  model?: string;
  prompt: string;
  temperature?: number;
  voice?: string;
  greeting?: string;
  language?: string;
  maxDuration?: number;
  tools?: {
    endCall?: boolean;
    detectLanguage?: boolean;
    transferToHuman?: boolean;
  };
  dataCollection?: {
    enabled?: boolean;
    types?: string[];
  };
}

export interface ApiConfigList {
  configs: ApiConfig[];
}

export interface ApiConfigActivate {
  id: string;
}

export interface ConversationMessage {
  role: string;
  content: string;
  timestamp: string;
}

export interface ConversationLog {
  id: string;
  call_id: string;
  config_name: string;
  config_id: string;
  start_time: string;
  end_time: string | null;
  messages: ConversationMessage[];
  duration_seconds: number | null;
}

export interface ConversationLogsList {
  logs: ConversationLog[];
}
