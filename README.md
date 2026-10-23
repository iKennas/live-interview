# live-interview

A lightweight pair-programming room for technical interviews. Share a code editor
and notes pad in real time over WebSocket. Copy the invite link to bring in a
candidate. WebRTC signaling is stubbed so you can extend it with real A/V later.

## Run

```bash
npm install
npm run dev:server   # port 4300
npm run dev:client   # port 5174
```

Visit `http://localhost:5174/?room=abc123` and share that URL.

## Features

- Shared code editor (textarea with line numbers)
- Private notes pad per participant
- Room presence list
- WebRTC stub: `offer` / `answer` / `ice` messages relayed through the server

## Test

```bash
npm test
```

## License

MIT
