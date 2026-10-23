export interface RoomState {
  code: string;
  notes: Record<string, string>;
}

export function createRoom(): RoomState {
  return { code: '// welcome to the interview\n', notes: {} };
}

export function updateCode(room: RoomState, code: string): RoomState {
  return { ...room, code };
}

export function updateNotes(room: RoomState, peerId: string, text: string): RoomState {
  return { ...room, notes: { ...room.notes, [peerId]: text } };
}
