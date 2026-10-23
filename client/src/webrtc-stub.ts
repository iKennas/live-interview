/** WebRTC stub: logs signaling and returns a mock connection handle. */
export interface WebRtcStub {
  sendOffer: (sdp: string) => void;
  sendAnswer: (sdp: string) => void;
  sendIce: (candidate: string) => void;
  status: string;
}

export function createWebRtcStub(
  onSignal: (type: string, payload: Record<string, unknown>) => void,
): WebRtcStub {
  let status = 'idle';

  return {
    get status() {
      return status;
    },
    sendOffer(sdp: string) {
      status = 'offer-sent';
      onSignal('webrtc-offer', { sdp });
    },
    sendAnswer(sdp: string) {
      status = 'answer-sent';
      onSignal('webrtc-answer', { sdp });
    },
    sendIce(candidate: string) {
      onSignal('webrtc-ice', { candidate });
    },
  };
}
