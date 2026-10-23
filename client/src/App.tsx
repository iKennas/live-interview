import { useCallback, useEffect, useRef, useState } from 'react';
import { createWebRtcStub } from './webrtc-stub';
import './App.css';

interface PeerInfo {
  peerId: string;
  name: string;
}

interface Props {
  roomId: string;
}

export default function App({ roomId }: Props) {
  const [code, setCode] = useState('');
  const [notes, setNotes] = useState('');
  const [name, setName] = useState('Interviewer');
  const [joined, setJoined] = useState(false);
  const [peerList, setPeerList] = useState<PeerInfo[]>([]);
  const [webrtcStatus, setWebrtcStatus] = useState('idle');
  const wsRef = useRef<WebSocket | null>(null);
  const peerIdRef = useRef('');

  const inviteUrl = `${location.origin}${location.pathname}?room=${roomId}`;

  const connect = useCallback(() => {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/ws`);
    wsRef.current = ws;

    const webrtc = createWebRtcStub((type, payload) => {
      ws.send(JSON.stringify({ type, ...payload, to: 'all' }));
      setWebrtcStatus(type);
    });

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'join',
        roomId,
        peerId: peerIdRef.current || crypto.randomUUID(),
        name,
      }));
    };

    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data as string);
      if (msg.type === 'sync') {
        peerIdRef.current = msg.peerId;
        setCode(msg.code ?? '');
        setNotes(msg.notes ?? '');
        setJoined(true);
        return;
      }
      if (msg.type === 'code-update') setCode(msg.code);
      if (msg.type === 'presence') setPeerList(msg.peers ?? []);
      if (msg.type === 'webrtc-offer') setWebrtcStatus('offer-received');
      if (msg.type === 'webrtc-answer') setWebrtcStatus('connected-stub');
    };

  void webrtc;
    return () => ws.close();
  }, [roomId, name]);

  useEffect(() => {
    if (!joined) return;
    const cleanup = connect();
    return cleanup;
  }, [joined, connect]);

  const sendCode = (next: string) => {
    setCode(next);
    wsRef.current?.send(JSON.stringify({ type: 'code-update', code: next }));
  };

  const sendNotes = (text: string) => {
    setNotes(text);
    wsRef.current?.send(JSON.stringify({ type: 'notes-update', text }));
  };

  const lineCount = Math.max(code.split('\n').length, 1);

  if (!joined) {
    return (
      <div className="lobby">
        <h1>live-interview</h1>
        <label>
          Your name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="button" onClick={() => setJoined(true)}>Join room</button>
        <p className="hint">Room: {roomId}</p>
      </div>
    );
  }

  return (
    <div className="layout">
      <header>
        <h1>live-interview</h1>
        <div className="invite">
          <input readOnly value={inviteUrl} onFocus={(e) => e.target.select()} />
          <button type="button" onClick={() => navigator.clipboard.writeText(inviteUrl)}>
            Copy invite
          </button>
        </div>
        <span className="webrtc-badge">WebRTC: {webrtcStatus}</span>
      </header>
      <aside className="sidebar">
        <h2>Participants</h2>
        <ul>
          {peerList.map((p) => (
            <li key={p.peerId}>{p.name}{p.peerId === peerIdRef.current ? ' (you)' : ''}</li>
          ))}
        </ul>
        <h2>Your notes</h2>
        <textarea
          className="notes"
          value={notes}
          onChange={(e) => sendNotes(e.target.value)}
          placeholder="Private notes — only you see these locally until saved..."
        />
      </aside>
      <main className="editor-pane">
        <div className="editor-wrap">
          <pre className="gutter" aria-hidden>
            {Array.from({ length: lineCount }, (_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </pre>
          <textarea
            className="editor"
            value={code}
            onChange={(e) => sendCode(e.target.value)}
            spellCheck={false}
          />
        </div>
      </main>
    </div>
  );
}
