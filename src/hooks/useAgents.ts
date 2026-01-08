'use client';

import { useState, useEffect } from 'react';
import { Agent } from '@/types/agent';
import { fetchAgents, createAgent, updateAgent, deleteAgent } from '@/lib/api';

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const data = await fetchAgents();
      setAgents(data.data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgents();
  }, []);

  const addAgent = async (agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newAgent = await createAgent(agent);
      setAgents([...agents, newAgent]);
      return newAgent;
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  };

  const editAgent = async (id: string, updates: Partial<Agent>) => {
    try {
      const updated = await updateAgent(id, updates);
      setAgents(agents.map(a => a.id === id ? updated : a));
      return updated;
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  };

  const removeAgent = async (id: string) => {
    try {
      await deleteAgent(id);
      setAgents(agents.filter(a => a.id !== id));
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  };

  return { 
    agents, 
    loading, 
    error, 
    addAgent, 
    editAgent, 
    removeAgent,
    refresh: loadAgents 
  };
}