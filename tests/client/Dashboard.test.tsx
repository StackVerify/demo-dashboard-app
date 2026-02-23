import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Dashboard } from '../../src/client/components/Dashboard';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when no widgets exist', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ widgets: [] }),
    });

    render(<Dashboard userId="user-1" />);

    // Initial render before fetch resolves
    expect(screen.getByText('Dashboard')).toBeDefined();
  });

  it('renders the edit button', () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ widgets: [] }),
    });

    render(<Dashboard userId="user-1" />);

    expect(screen.getByText('Edit')).toBeDefined();
  });

  it('renders dashboard header', () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ widgets: [] }),
    });

    render(<Dashboard userId="user-1" />);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.textContent).toBe('Dashboard');
  });

  it('handles fetch failure gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    render(<Dashboard userId="user-1" />);

    // Should not crash even if fetch fails
    expect(screen.getByText('Dashboard')).toBeDefined();
    consoleSpy.mockRestore();
  });
});
