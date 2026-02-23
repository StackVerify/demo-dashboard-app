import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import { query } from '../db';

interface WsMessage {
  type: 'subscribe' | 'unsubscribe' | 'ping';
  channel?: string;
}

interface ClientState {
  userId: string | null;
  channels: Set<string>;
}

const clients = new Map<WebSocket, ClientState>();

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req) => {
    const userId = new URL(req.url ?? '', 'http://localhost').searchParams.get('userId');

    clients.set(ws, {
      userId,
      channels: new Set(),
    });

    ws.on('message', async (data) => {
      // BUG: async handler without try/catch — unhandled promise rejection
      // if JSON.parse fails or handleMessage throws, this crashes silently
      const parsed: WsMessage = JSON.parse(data.toString());
      await handleMessage(ws, parsed);
    });

    ws.on('close', () => {
      clients.delete(ws);
    });

    ws.on('error', (err) => {
      console.error('WebSocket client error:', err);
      clients.delete(ws);
    });
  });

  // Heartbeat interval to clean up stale connections
  const heartbeat = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(heartbeat);
  });

  return wss;
}

async function handleMessage(ws: WebSocket, message: WsMessage) {
  const state = clients.get(ws);
  if (!state) return;

  switch (message.type) {
    case 'subscribe':
      if (message.channel) {
        state.channels.add(message.channel);
        // Fetch initial data for the channel
        const data = await query(
          'SELECT * FROM widget_updates WHERE channel = $1 ORDER BY created_at DESC LIMIT 50',
          [message.channel]
        );
        ws.send(JSON.stringify({ type: 'initial', channel: message.channel, data }));
      }
      break;

    case 'unsubscribe':
      if (message.channel) {
        state.channels.delete(message.channel);
      }
      break;

    case 'ping':
      ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
      break;
  }
}

export function broadcast(channel: string, payload: unknown) {
  clients.forEach((state, ws) => {
    if (state.channels.has(channel) && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'update', channel, data: payload }));
    }
  });
}
