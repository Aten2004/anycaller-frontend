import { apiClient } from './axios';

const API_BASE = '/api'; // Internal Next.js API routes

// Helper for internal API (Next.js API routes)
async function fetchAPI(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message || 'API Error');
  }

  return response.json();
}

// Dashboard APIs (Internal)
export async function fetchDashboardStats() {
  return fetchAPI('/dashboard/stats');
}

// Call Logs APIs (Internal)
export async function fetchCallLogs(limit = 10, offset = 0) {
  const response = await fetch(`/api/call-logs?limit=${limit}&offset=${offset}`);
  if (!response.ok) throw new Error('Failed to fetch');
  return response.json();
}

// Agents APIs (Internal)
export async function fetchAgents() {
  return fetchAPI('/agents');
}

export async function fetchAgent(id: string) {
  return fetchAPI(`/agents/${id}`);
}

export async function createAgent(agent: any) {
  return fetchAPI('/agents', {
    method: 'POST',
    body: JSON.stringify(agent),
  });
}

export async function updateAgent(id: string, updates: any) {
  return fetchAPI(`/agents/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteAgent(id: string) {
  return fetchAPI(`/agents/${id}`, {
    method: 'DELETE',
  });
}

// External API calls (using axios)
export const externalAPI = {
  // Orders
  async getOrders() {
    const response = await apiClient.get('/orders');
    return response.data;
  },

  async getOrder(id: string) {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },

  async createOrder(data: any) {
    const response = await apiClient.post('/orders', data);
    return response.data;
  },

  async updateOrder(id: string, data: any) {
    const response = await apiClient.put(`/orders/${id}`, data);
    return response.data;
  },

  // Warehouse
  async getWarehouses() {
    const response = await apiClient.get('/warehouses');
    return response.data;
  },

  // Calls
  async logCall(data: any) {
    const response = await apiClient.post('/calls/log', data);
    return response.data;
  },
};