import { create } from 'zustand';
import type { DashboardWidget, WidgetData } from '../../shared/types';

interface WidgetWithData extends DashboardWidget {
  data?: WidgetData;
  loading: boolean;
  error?: string;
}

interface DashboardState {
  widgets: WidgetWithData[];
  selectedWidgetId: string | null;
  isEditing: boolean;

  // Actions
  setWidgets: (widgets: DashboardWidget[]) => void;
  addWidget: (widget: DashboardWidget) => void;
  removeWidget: (id: string) => void;
  updateWidgetData: (id: string, data: WidgetData) => void;
  setWidgetError: (id: string, error: string) => void;
  setWidgetLoading: (id: string, loading: boolean) => void;
  selectWidget: (id: string | null) => void;
  toggleEditing: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  widgets: [],
  selectedWidgetId: null,
  isEditing: false,

  setWidgets: (widgets) =>
    set({
      widgets: widgets.map((w) => ({ ...w, loading: false })),
    }),

  addWidget: (widget) =>
    set((state) => ({
      widgets: [...state.widgets, { ...widget, loading: false }],
    })),

  removeWidget: (id) =>
    set((state) => ({
      widgets: state.widgets.filter((w) => w.id !== id),
      selectedWidgetId: state.selectedWidgetId === id ? null : state.selectedWidgetId,
    })),

  updateWidgetData: (id, data) =>
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.id === id ? { ...w, data, loading: false, error: undefined } : w
      ),
    })),

  setWidgetError: (id, error) =>
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.id === id ? { ...w, error, loading: false } : w
      ),
    })),

  setWidgetLoading: (id, loading) =>
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.id === id ? { ...w, loading } : w
      ),
    })),

  selectWidget: (id) => set({ selectedWidgetId: id }),

  toggleEditing: () => set((state) => ({ isEditing: !state.isEditing })),
}));

// Selectors
export const selectWidgetById = (id: string) => (state: DashboardState) =>
  state.widgets.find((w) => w.id === id);

export const selectLoadingWidgets = (state: DashboardState) =>
  state.widgets.filter((w) => w.loading);
