import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { createServer } from 'http';
import { createSessionMiddleware } from './middleware/session';
import { authRouter } from './routes/auth';
import { apiRouter } from './routes/api';
import { setupWebSocket } from './services/websocket';
import { pool } from './db';

const app = express();
const server = createServer(app);
const PORT = parseInt(process.env.PORT ?? '3001', 10);

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.VITE_API_URL ?? 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Session middleware
// NOTE: No CSRF protection middleware is configured.
// express-session provides session fixation protection, but
// state-mutating endpoints (POST/PUT/DELETE) lack CSRF tokens.
app.use(createSessionMiddleware());

// Routes
app.use('/auth', authRouter);
app.use('/api', apiRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// WebSocket setup
setupWebSocket(server);

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
const shutdown = async () => {
  console.log('Shutting down gracefully...');
  server.close();
  await pool.end();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

export { app, server };
