import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const roomId = new URLSearchParams(location.search).get('room') ?? crypto.randomUUID().slice(0, 8);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App roomId={roomId} />
  </StrictMode>,
);
