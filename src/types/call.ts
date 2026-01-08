export type CallStatus = 'Completed' | 'Missed' | 'In Progress' | 'Failed';

export interface CallLog {
  id: string;
  phoneNumber: string;
  callerName?: string | null; 
  type: string;
  status: string;
  duration: number | string;
  createdAt: string | Date; 
  audioUrl?: string | null;   
  transcript?: string | null;
  from?: string;
  to?: string;
  time?: string;
  recordingUrl?: string;
}