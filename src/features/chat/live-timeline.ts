import type { SpeakerFrames } from "./live-transport";

export interface SpeakerInterval {
  slot: number;
  start: number;
  end: number;
}
export interface SpeakerTimeline {
  confirmed: number;
  turns: SpeakerInterval[];
}

/** Slots come from one recurrent model stream. A slot can overlap another one. */
export function appendConfirmedFrames(current: SpeakerTimeline, packet: SpeakerFrames): SpeakerTimeline {
  if (packet.start_ms !== current.confirmed || packet.frame_ms !== 10) {
    throw new Error("Speaker frame discontinuity");
  }
  const turns = current.turns.map((turn) => ({ ...turn }));
  const active: (SpeakerInterval | undefined)[] = Array(8).fill(undefined);
  for (const turn of turns) {
    if (turn.end === current.confirmed) active[turn.slot] = turn;
  }
  let cursor = current.confirmed;
  for (const frame of packet.activity) {
    frame.forEach((probability, slot) => {
      if (probability < 0.5) { active[slot] = undefined; return; }
      const previous = active[slot];
      if (previous) { previous.end = cursor + packet.frame_ms; return; }
      const next = { slot, start: cursor, end: cursor + packet.frame_ms };
      turns.push(next);
      active[slot] = next;
    });
    cursor += packet.frame_ms;
  }
  return { confirmed: cursor, turns };
}
