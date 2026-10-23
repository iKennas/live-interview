import { describe, expect, it, vi } from 'vitest';
import { createWebRtcStub } from './webrtc-stub.js';

describe('createWebRtcStub', () => {
  it('emits offer signal', () => {
    const fn = vi.fn();
    const stub = createWebRtcStub((type, payload) => fn(type, payload));
    stub.sendOffer('fake-sdp');
    expect(fn).toHaveBeenCalledWith('webrtc-offer', { sdp: 'fake-sdp' });
    expect(stub.status).toBe('offer-sent');
  });
});
