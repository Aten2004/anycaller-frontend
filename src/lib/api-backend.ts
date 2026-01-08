// API client for Next.js API routes with Prisma/Supabase

import {
  ApiConfig,
  ApiConfigCreate,
  ApiConfigList,
  ApiConfigActivate,
  ConversationLogsList,
  ConversationLog,
} from '@/types/api-backend';

// Helper function to make API requests to Next.js API routes
async function fetchNextAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // Read response text and try to parse JSON error
    const errorText = await response.text();
    let errorBody: any = null;
    try {
      errorBody = JSON.parse(errorText);
    } catch (e) {
      // not JSON
    }

    const errorMessage = errorBody?.error || errorText || 'Unknown error';

    // If authentication issues or user missing, try to log out the user and redirect to login (client-side only)
    if (typeof window !== 'undefined' && (response.status === 401 || response.status === 404)) {
      const shouldForceLogout =
        response.status === 401 ||
        (typeof errorMessage === 'string' && errorMessage.includes('User account not found'));

      if (shouldForceLogout) {
        try {
          // Trigger backend logout to clear cookies/session
          await fetch('/api/auth/logout', { method: 'POST' });
        } catch (e) {
          // ignore logout errors
          // eslint-disable-next-line no-console
          console.error('Auto logout failed', e);
        }

        // Redirect to login to force re-authentication
        window.location.href = '/login';
        // Throw to stop execution; caller won't continue due to navigation.
        throw new Error(`API Error: ${response.status} - ${errorMessage}`);
      }
    }

    throw new Error(`API Error: ${response.status} - ${errorMessage}`);
  }

  return response.json();
}

// Configuration APIs (Using Next.js API Routes with Prisma)
export const configApi = {
  getAll: () => fetchNextAPI<ApiConfigList>('/api/agents'),

  getById: (id: string) => fetchNextAPI<ApiConfig>(`/api/agents/${id}`),

  create: (data: ApiConfigCreate) =>
    fetchNextAPI<ApiConfig>('/api/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchNextAPI<{ status: string; id: string }>(`/api/agents/${id}`, {
      method: 'DELETE',
    }),

  activate: (id: string) =>
    fetchNextAPI<ApiConfig>('/api/agents/activate', {
      method: 'POST',
      body: JSON.stringify({ id }),
    }),

  getActive: () => fetchNextAPI<ApiConfig>('/api/agents/active'),

  test: (data: ApiConfigCreate) =>
    fetchNextAPI<{ ok: boolean }>('/api/test-config', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Conversation Logs APIs
export const logsApi = {
  getAll: () => fetchNextAPI<ConversationLogsList>('/api/call-logs'),

  getById: (id: string) => fetchNextAPI<ConversationLog>(`/api/call-logs/${id}`),
};

// Dashboard APIs
export const dashboardApi = {
  getStats: () => fetchNextAPI<any>('/api/dashboard/stats'),
};

// Call Logs APIs (for call logs page)
export const callLogsApi = {
  getAll: (params?: { limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.offset) query.append('offset', params.offset.toString());
    return fetchNextAPI<any>(`/api/call-logs?${query.toString()}`);
  },
};
