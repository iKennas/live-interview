import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import { createRoom, updateCode, updateNotes, type RoomState } from './room.js';

const PORT = Number(process.env.PORT) || 4300;
const rooms = new Map<string, RoomState>();

function getRoom(id: string): RoomState {
  let room = rooms.get(id);
  if (!room) {
    room = createRoom();
    rooms.set(id, room);
  }
  return room;
}

interface Peer {
  roomId: string;
  peerId: string;
  name: string;
}

const peers = new Map<WebSocket, Peer>();

function broadcast(roomId: string, msg: object, except?: WebSocket): void {
  const payload = JSON.stringify(msg);
  for (const [ws, p] of peers) {
    if (p.roomId === roomId && ws !== except && ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

function presence(roomId: string): { peerId: string; name: string }[] {
  const list: { peerId: string; name: string }[] = [];
  for (const [, p] of peers) {
    if (p.roomId === roomId) list.push({ peerId: p.peerId, name: p.name });
  }
  return list;
}

const app = express();
app.use(cors());
app.get('/health', (_req, res) => res.json({ ok: true }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let msg: { type: string; [k: string]: unknown };
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'join') {
      const roomId = String(msg.roomId ?? 'default');
      const peerId = String(msg.peerId ?? crypto.randomUUID());
      const name = String(msg.name ?? 'Guest');
      peers.set(ws, { roomId, peerId, name });
      const room = getRoom(roomId);
      ws.send(JSON.stringify({
        type: 'sync',
        code: room.code,
        notes: room.notes[peerId] ?? '',
        peerId,
        inviteUrl: `?room=${roomId}`,
      }));
      broadcast(roomId, { type: 'presence', peers: presence(roomId) });
      return;
    }

    const peer = peers.get(ws);
    if (!peer) return;

    if (msg.type === 'code-update') {
      const code = String(msg.code ?? '');
      rooms.set(peer.roomId, updateCode(getRoom(peer.roomId), code));
      broadcast(peer.roomId, { type: 'code-update', code }, ws);
    }

    if (msg.type === 'notes-update') {
      const text = String(msg.text ?? '');
      rooms.set(peer.roomId, updateNotes(getRoom(peer.roomId), peer.peerId, text));
    }

    // WebRTC stub: relay signaling to other peers in room
    if (msg.type === 'webrtc-offer' || msg.type === 'webrtc-answer' || msg.type === 'webrtc-ice') {
      broadcast(peer.roomId, { ...msg, from: peer.peerId }, ws);
    }
  });

  ws.on('close', () => {
    const peer = peers.get(ws);
    peers.delete(ws);
    if (peer) {
      broadcast(peer.roomId, { type: 'presence', peers: presence(peer.roomId) });
    }
  });
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => console.log(`live-interview server on :${PORT}`));
}

export { server, rooms, getRoom };
