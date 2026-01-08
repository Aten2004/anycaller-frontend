'use client';

import { useState, useEffect } from 'react';
import { CallLog } from '@/types/call';
import { fetchCallLogs } from '@/lib/api';

export function useCallLogs(limit = 10, offset = 0) {
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function loadCallLogs() {
      try {
        setLoading(true);
        const data = await fetchCallLogs(limit, offset);
        setCallLogs(data.data);
        setTotal(data.total);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    loadCallLogs();
  }, [limit, offset]);

  return { callLogs, total, loading, error };
}