// Shared types used by both client and server
// Note: This creates a circular dependency — analytics.ts exports AnalyticsEvent,
// and this file imports it, while analytics.ts imports AnalyticsQuery from here.
import type { AnalyticsEvent } from '../server/services/analytics';

export interface DashboardWidget {
  id: string;
  type: 'chart' | 'metric' | 'table';
  title: string;
  config: Record<string, unknown>;
}

export interface WidgetData {
  values: number[];
  labels: string[];
  lastUpdated: string;
}

export interface AnalyticsQuery {
  startDate: string;
  endDate: string;
  metrics: string[];
  events?: AnalyticsEvent[]; // creates circular import with analytics service
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'editor' | 'viewer';
}

// Using `any` in utility functions — should be flagged
export function parseResponse(data: any): DashboardWidget[] {
  return data.widgets;
}

export function mergeConfigs(base: Record<string, any>, overrides: Record<string, any>): Record<string, unknown> {
  return { ...base, ...overrides };
}
