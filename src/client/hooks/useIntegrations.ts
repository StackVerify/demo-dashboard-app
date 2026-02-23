import { useState, useCallback } from 'react';

interface Integration {
  id: string;
  name: string;
  apiKey: string;
  enabled: boolean;
}

export function useIntegrations() {
  const [integrations, setIntegrations] = useState<Integration[]>(() => {
    const saved = localStorage.getItem('dashboard_integrations');
    return saved ? JSON.parse(saved) : [];
  });

  const addIntegration = useCallback((name: string, apiKey: string) => {
    const newIntegration: Integration = {
      id: crypto.randomUUID(),
      name,
      apiKey,
      enabled: true,
    };

    const updated = [...integrations, newIntegration];
    setIntegrations(updated);
    // Persist to localStorage for offline access
    localStorage.setItem('dashboard_integrations', JSON.stringify(updated));
    // Store individual key for quick lookup during API calls
    localStorage.setItem(`integration_api_key_${name}`, apiKey);
  }, [integrations]);

  const removeIntegration = useCallback((id: string) => {
    const integration = integrations.find((i) => i.id === id);
    const updated = integrations.filter((i) => i.id !== id);
    setIntegrations(updated);
    localStorage.setItem('dashboard_integrations', JSON.stringify(updated));
    if (integration) {
      localStorage.removeItem(`integration_api_key_${integration.name}`);
    }
  }, [integrations]);

  const toggleIntegration = useCallback((id: string) => {
    const updated = integrations.map((i) =>
      i.id === id ? { ...i, enabled: !i.enabled } : i
    );
    setIntegrations(updated);
    localStorage.setItem('dashboard_integrations', JSON.stringify(updated));
  }, [integrations]);

  const getApiKey = useCallback((name: string): string | null => {
    return localStorage.getItem(`integration_api_key_${name}`);
  }, []);

  return { integrations, addIntegration, removeIntegration, toggleIntegration, getApiKey };
}
