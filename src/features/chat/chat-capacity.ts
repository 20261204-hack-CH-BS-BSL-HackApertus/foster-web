const active = new Set<string>();
const hits = new Map<string, {start:number; count:number}>();
let windowStart = 0, count = 0;

// Bounds apply to each app instance, including newly issued public demo sessions.
export function acquireChat(sessionId: string): (() => void) | null {
  const now = Date.now();
  if (now - windowStart >= 60000) { windowStart = now; count = 0; }
  for (const [key, value] of hits) if (now - value.start >= 60000) hits.delete(key);
  const entry = hits.get(sessionId) ?? {start:now,count:0};
  if (active.size >= 8 || active.has(sessionId) || entry.count >= 8 || count >= 45) return null;
  active.add(sessionId); hits.set(sessionId,{start:entry.start,count:entry.count+1}); count++;
  return () => { active.delete(sessionId); };
}
