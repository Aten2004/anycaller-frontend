'use client';

import { useState, useEffect } from 'react';
import { Order } from '@/types/order';
import { externalAPI } from '@/lib/api';

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        const data = await externalAPI.getOrders();
        setOrders(data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  return { orders, loading, error };
}