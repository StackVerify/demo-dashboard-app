import axios from 'axios';
import type { AnalyticsQuery } from '../../shared/types';

export interface AnalyticsEvent {
  name: string;
  timestamp: string;
  properties: Record<string, string | number | boolean>;
}

export interface AnalyticsResult {
  metrics: Record<string, number[]>;
  events: AnalyticsEvent[];
  period: { start: string; end: string };
}

const ANALYTICS_API_URL = process.env.ANALYTICS_API_URL ?? 'https://analytics.internal.example.com';

export async function fetchAnalytics(params: AnalyticsQuery): Promise<AnalyticsResult> {
  try {
    const response = await axios.get<AnalyticsResult>(`${ANALYTICS_API_URL}/v1/query`, {
      params: {
        start: params.startDate,
        end: params.endDate,
        metrics: params.metrics.join(','),
      },
      timeout: 10000,
      headers: {
        'Accept': 'application/json',
      },
    });

    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      if (status === 429) {
        throw new Error('Analytics rate limit exceeded');
      }
      if (status && status >= 500) {
        throw new Error('Analytics provider is experiencing issues');
      }
    }
    throw new Error(`Analytics fetch failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
  }
}

export function buildTimeSeriesQuery(
  metric: string,
  startDate: Date,
  endDate: Date,
  granularity: 'hour' | 'day' | 'week' = 'day'
): AnalyticsQuery {
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    metrics: [metric],
  };
}
