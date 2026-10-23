import { describe, expect, it } from 'vitest';
import { createRoom, updateCode, updateNotes } from './room.js';

describe('room state', () => {
  it('creates default code', () => {
    const room = createRoom();
    expect(room.code).toContain('welcome');
  });

  it('updates code and notes independently', () => {
    let room = createRoom();
    room = updateCode(room, 'fn main() {}');
    room = updateNotes(room, 'peer1', 'ask about lifetimes');
    expect(room.code).toBe('fn main() {}');
    expect(room.notes.peer1).toBe('ask about lifetimes');
  });
});
