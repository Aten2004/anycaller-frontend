import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';

export function useApi<T>(url: string, options?: {
  immediate?: boolean;
  dependencies?: any[];
}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { immediate = true, dependencies = [] } = options || {};

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<ApiResponse<T>>(url);
      setData(response.data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [url, immediate, ...dependencies]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}