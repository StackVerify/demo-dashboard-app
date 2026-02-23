import React, { useEffect } from 'react';
import { useDashboardStore } from '../store/dashboard';
import { Widget } from './Widget';

interface DashboardProps {
  userId: string;
}

export function Dashboard({ userId }: DashboardProps) {
  const {
    widgets,
    selectedWidgetId,
    isEditing,
    setWidgets,
    removeWidget,
    selectWidget,
    toggleEditing,
  } = useDashboardStore();

  useEffect(() => {
    async function loadWidgets() {
      try {
        const res = await fetch('/api/widgets', { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to load widgets');
        const { widgets: data } = await res.json();
        setWidgets(data);
      } catch (err) {
        console.error('Widget load error:', err);
      }
    }
    loadWidgets();
  }, [userId, setWidgets]);

  const handleRemove = async (id: string) => {
    try {
      const res = await fetch(`/api/widgets/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        removeWidget(id);
      }
    } catch (err) {
      console.error('Widget removal failed:', err);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="dashboard-actions">
          <button onClick={toggleEditing}>
            {isEditing ? 'Done' : 'Edit'}
          </button>
        </div>
      </header>

      {widgets.length === 0 ? (
        <div className="empty-state">
          <p>No widgets configured. Add a widget to get started.</p>
        </div>
      ) : (
        <div className="widget-grid">
          {widgets.map((widget) => (
            <Widget
              key={widget.id}
              id={widget.id}
              title={widget.title}
              type={widget.type}
              state={
                widget.loading
                  ? { status: 'loading' as const }
                  : widget.error
                    ? { status: 'error' as const, message: widget.error }
                    : widget.data
                      ? { status: 'ready' as const, data: widget.data }
                      : { status: 'loading' as const }
              }
              isSelected={selectedWidgetId === widget.id}
              onSelect={selectWidget}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
