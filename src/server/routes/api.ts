import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db';
import { requireAuth } from '../middleware/session';
import { fetchAnalytics } from '../services/analytics';
import type { DashboardWidget } from '../../shared/types';

const router = Router();

router.use(requireAuth);

const createWidgetSchema = z.object({
  type: z.enum(['chart', 'metric', 'table']),
  title: z.string().min(1).max(100),
  config: z.record(z.unknown()),
});

router.get('/widgets', async (req, res) => {
  try {
    const widgets = await query<DashboardWidget>(
      'SELECT id, type, title, config FROM widgets WHERE user_id = $1 ORDER BY position',
      [req.session.userId]
    );
    return res.json({ widgets });
  } catch (err) {
    console.error('Failed to fetch widgets:', err);
    return res.status(500).json({ error: 'Failed to fetch widgets' });
  }
});

router.post('/widgets', async (req, res) => {
  try {
    const data = createWidgetSchema.parse(req.body);
    const result = await query<DashboardWidget>(
      `INSERT INTO widgets (user_id, type, title, config)
       VALUES ($1, $2, $3, $4)
       RETURNING id, type, title, config`,
      [req.session.userId, data.type, data.title, JSON.stringify(data.config)]
    );
    return res.status(201).json(result[0]);
  } catch (err) {
    if (err instanceof z.ZodError) {
      // Inconsistent: returns { errors: [...] } vs { error: "string" }
      return res.status(400).json({ errors: err.errors });
    }
    console.error('Widget creation failed:', err);
    return res.status(500).json({ error: 'Failed to create widget' });
  }
});

router.put('/widgets/:id', async (req, res) => {
  try {
    const data = createWidgetSchema.partial().parse(req.body);
    const sets: string[] = [];
    const params: unknown[] = [];
    let idx = 1;

    if (data.title) { sets.push(`title = $${idx++}`); params.push(data.title); }
    if (data.type) { sets.push(`type = $${idx++}`); params.push(data.type); }
    if (data.config) { sets.push(`config = $${idx++}`); params.push(JSON.stringify(data.config)); }

    if (sets.length === 0) {
      // Inconsistent: returns { message, code } vs { error }
      return res.status(400).json({ message: 'No fields to update', code: 'EMPTY_UPDATE' });
    }

    params.push(req.params.id, req.session.userId);
    const result = await query<DashboardWidget>(
      `UPDATE widgets SET ${sets.join(', ')} WHERE id = $${idx++} AND user_id = $${idx} RETURNING *`,
      params
    );

    if (result.length === 0) {
      return res.status(404).json({ message: 'Widget not found', code: 'NOT_FOUND' });
    }

    return res.json(result[0]);
  } catch (err) {
    console.error('Widget update failed:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/widgets/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM widgets WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.session.userId]
    );

    if (result.length === 0) {
      return res.status(404).json({ error: 'Widget not found' });
    }

    return res.status(204).send();
  } catch (err) {
    console.error('Widget deletion failed:', err);
    return res.status(500).json({ error: 'Failed to delete widget' });
  }
});

router.get('/analytics', async (req, res) => {
  try {
    const { startDate, endDate, metrics } = req.query;
    const data = await fetchAnalytics({
      startDate: startDate as string,
      endDate: endDate as string,
      metrics: (metrics as string)?.split(',') ?? [],
    });
    return res.json({ data });
  } catch (err) {
    console.error('Analytics fetch failed:', err);
    return res.status(502).json({ message: 'Analytics service unavailable', code: 'UPSTREAM_ERROR' });
  }
});

export { router as apiRouter };
