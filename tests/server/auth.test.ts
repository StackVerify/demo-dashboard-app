import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

// Heavy mocking — every dependency is mocked, so these tests
// don't actually verify real behavior against the database
vi.mock('../../src/server/db', () => ({
  query: vi.fn(),
  pool: { connect: vi.fn() },
}));

vi.mock('bcrypt', () => ({
  default: { compare: vi.fn() },
}));

vi.mock('express-session', () => ({
  default: () => (req: any, _res: any, next: any) => {
    req.session = { destroy: vi.fn((cb: Function) => cb()) };
    next();
  },
}));

import { authRouter } from '../../src/server/routes/auth';
import { query } from '../../src/server/db';
import bcrypt from 'bcrypt';

function createApp() {
  const app = express();
  app.use(express.json());
  app.use((req: any, _res, next) => {
    req.session = { destroy: vi.fn((cb: Function) => cb()), userId: null, role: null };
    next();
  });
  app.use('/auth', authRouter);
  return app;
}

describe('Auth routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 for invalid credentials', async () => {
    (query as any).mockResolvedValue([]);

    const app = createApp();
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });

  it('returns 400 for invalid email format', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'not-an-email', password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('returns user data on successful login', async () => {
    (query as any).mockResolvedValue([
      { id: '1', email: 'test@example.com', password_hash: 'hashed', display_name: 'Test', role: 'admin' },
    ]);
    (bcrypt.compare as any).mockResolvedValue(true);

    const app = createApp();
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.email).toBe('test@example.com');
  });

  it('handles logout', async () => {
    const app = createApp();
    const res = await request(app).post('/auth/logout');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
