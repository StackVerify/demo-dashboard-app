import React from 'react';
import type { WidgetData } from '../../shared/types';

// Good pattern: discriminated union for widget states
type WidgetState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: WidgetData };

interface WidgetProps {
  id: string;
  title: string;
  type: 'chart' | 'metric' | 'table';
  state: WidgetState;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}

function WidgetContent({ state, type }: { state: WidgetState; type: string }) {
  switch (state.status) {
    case 'loading':
      return (
        <div className="widget-loading">
          <div className="spinner" />
          <span>Loading data...</span>
        </div>
      );

    case 'error':
      return (
        <div className="widget-error">
          <span className="error-icon">!</span>
          <p>{state.message}</p>
        </div>
      );

    case 'ready':
      return (
        <div className="widget-data">
          {type === 'metric' && (
            <div className="metric-value">
              {state.data.values[0]?.toLocaleString() ?? '—'}
            </div>
          )}
          {type === 'chart' && (
            <div className="chart-placeholder">
              {state.data.labels.length} data points
            </div>
          )}
          {type === 'table' && (
            <div className="table-summary">
              {state.data.values.length} rows
            </div>
          )}
          <time className="last-updated">
            Updated {new Date(state.data.lastUpdated).toLocaleTimeString()}
          </time>
        </div>
      );
  }
}

export function Widget({ id, title, type, state, isSelected, onSelect, onRemove }: WidgetProps) {
  return (
    <div
      className={`widget widget-${type} ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(id)}
    >
      <header className="widget-header">
        <h3>{title}</h3>
        <button
          className="widget-remove"
          onClick={(e) => { e.stopPropagation(); onRemove(id); }}
          aria-label={`Remove ${title}`}
        >
          &times;
        </button>
      </header>
      <WidgetContent state={state} type={type} />
    </div>
  );
}
