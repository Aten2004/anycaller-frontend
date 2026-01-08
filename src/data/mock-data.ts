export interface CallLog {
  id: string;
  customerName: string;
  phoneNumber: string;
  type: 'inbound' | 'outbound';
  status: 'completed' | 'missed' | 'voicemail';
  duration: number; 
  cost: number;
  timestamp: string;
  transcript: string;
  audioUrl?: string;
}

export const MOCK_CALLS: CallLog[] = [
  {
    id: '1',
    customerName: 'Alice Smith',
    phoneNumber: '+66 81 234 5678',
    type: 'inbound',
    status: 'completed',
    duration: 345, // 5m 45s
    cost: 15.50,
    timestamp: '2024-01-04T10:30:00',
    transcript: "Customer asked about the pricing plan. AI Agent explained the pro tier benefits.",
    audioUrl: "#"
  },
  {
    id: '2',
    customerName: 'John Doe',
    phoneNumber: '+66 89 999 8888',
    type: 'outbound',
    status: 'missed',
    duration: 0,
    cost: 0,
    timestamp: '2024-01-04T11:15:00',
    transcript: "No answer.",
  },
  {
    id: '3',
    customerName: 'Charlie Brown',
    phoneNumber: '+66 90 777 6666',
    type: 'inbound',
    status: 'completed',
    duration: 120,
    cost: 5.00,
    timestamp: '2024-01-03T16:45:00',
    transcript: "Customer reported an issue with login. Ticket #404 created.",
    audioUrl: "#"
  },

];

export const MOCK_STATS = [
  { title: "Total Calls", value: "124", icon: "phone-call" },
  { title: "Total Minutes", value: "840m", icon: "clock" }, 
  { title: "Active Agents", value: "3", icon: "users" },
  { title: "Total Expenses", value: "฿1,250", icon: "bar-chart" }, 
];