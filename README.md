# Dashboard App

Full-stack TypeScript dashboard application with real-time analytics, widget management, and third-party integrations.

## Architecture

```
src/
  server/          Express API server
    routes/        Auth + API route handlers
    middleware/    Session management
    services/      Analytics, WebSocket
  client/          React SPA
    components/    Dashboard, Widget
    hooks/         Custom React hooks
    store/         Zustand state management
  shared/          Types shared between client/server
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16
- Redis 7

### Setup

```bash
# Start infrastructure
docker compose up -d

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start development
npm run dev
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start API + Vite dev server |
| `npm run build` | Production build |
| `npm test` | Run test suite |
| `npm run lint` | ESLint check |
| `npm run typecheck` | TypeScript validation |

## API Endpoints

### Authentication
- `POST /auth/login` - Authenticate user
- `POST /auth/logout` - End session
- `GET /auth/me` - Current user info

### Dashboard
- `GET /api/widgets` - List widgets
- `POST /api/widgets` - Create widget
- `PUT /api/widgets/:id` - Update widget
- `DELETE /api/widgets/:id` - Remove widget
- `GET /api/analytics` - Fetch analytics data

## Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
```

## Tech Stack

- **Backend**: Express, PostgreSQL, express-session, WebSocket
- **Frontend**: React 18, Zustand, Recharts, Vite
- **Tooling**: TypeScript 5.3, Vitest, ESLint
