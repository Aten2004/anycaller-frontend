export type AgentType = 'inbound' | 'outbound';
export type AgentTemplate = 'customer-support' | 'appointments' | 'blank';
export type ExtractorType = 'yes-no' | 'single-choice' | 'open-question' | 'template';
export type TemperatureLevel = 'deterministic' | 'creative' | 'more-creative';

export interface Agent {
  id: string;
  name: string;
  type: AgentType;
  template?: AgentTemplate;
  language: string;
  voice: string;
  knowledgeBase: string;
  greetMessage: string;
  systemPrompt: string;
  temperature: TemperatureLevel;
  dataCollection: boolean;
  dataItems: DataCollectionItem[];
  tools: AgentTools;
  phoneNumberId?: string | null;
  phoneNumber?: PhoneNumberInfo | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PhoneNumberInfo {
  id: string;
  number: string;
  type: string;
  country: string;
  countryCode: string;
  isActive: boolean;
  isAssigned?: boolean;
  assignedAgents?: Array<{ id: string; name: string; type: string }>;
}

export interface DataCollectionItem {
  id: string;
  type: ExtractorType;
  identifier: string;
  description: string;
  choices?: string[];
  examples?: string[];
}

export interface AgentTools {
  endCall: boolean;
  detectLanguage: boolean;
  transferToHuman: boolean;
}