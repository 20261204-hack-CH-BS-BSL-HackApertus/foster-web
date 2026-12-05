import { isReviewEvent, type Outcome, type ReviewAction, type ReviewEvent } from "./review-event";

export type { Outcome, ReviewAction, ReviewEvent } from "./review-event";
export type Connection = "connecting" | "live" | "disconnected";
export type Issue = "failed" | "conflict" | "expired" | "limit" | "actionFailed" | "unavailable";
export type ReviewLocale = "en" | "es" | "de" | "fr" | "it";
export type Operation = { locale: ReviewLocale } | { action: Exclude<ReviewAction, { type: "propose" }> };
type Request = Operation & { event_id: string; expected_revision: number };
export type View = { events: ReviewEvent[]; ready: boolean; busy: boolean; connection: Connection; issue: Issue | null };
export const initialView: View = { events: [], ready: false, busy: false, connection: "connecting", issue: null };

class ReviewError extends Error {
  readonly issue: Issue;
  constructor(issue: Issue) { super(issue); this.issue = issue; }
}

async function json(response: Response, fallback: Issue): Promise<Record<string, unknown>> {
  if (response.status === 401 || response.status === 403) throw new ReviewError("expired");
  const value: unknown = await response.json().catch(() => null);
  const object = value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
  if (response.status === 409) throw new ReviewError(object?.code === "review_history_full" ? "limit" : "conflict");
  if (response.status === 429 || response.status >= 500) throw new ReviewError("unavailable");
  if (!response.ok || !object) throw new ReviewError(fallback);
  return object;
}

// One effect owns one case. All IO, including late replies, belongs to its lifetime.
export function startReview(caseId: string, render: (view: View) => void) {
  const prefix = `/api/reviews/${encodeURIComponent(caseId)}`;
  const scope = new AbortController();
  let view = { ...initialView };
  let socket: WebSocket | null = null;
  let generation = 0;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let retries = 0;
  let uncertain: { intent: string; request: Request } | null = null;
  let awaiting: { id: string; settle: (ok: boolean) => void } | null = null;

  function update(patch: Partial<View>) {
    if (scope.signal.aborted) return;
    view = { ...view, ...patch };
    render(view);
  }

  function current(epoch: number) { return !scope.signal.aborted && generation === epoch; }

  function merge(event: unknown) {
    if (!isReviewEvent(event)) throw new ReviewError("failed");
    const previous = view.events[event.revision - 1];
    if (previous?.event_id === event.event_id) return;
    if (event.revision !== view.events.length + 1 || view.events.some(item => item.event_id === event.event_id)) {
      throw new ReviewError("failed");
    }
    update({ events: [...view.events, event], ...(event.revision === 512 ? { issue: "limit" as const } : {}) });
  }

  function resetSocket() {
    generation++;
    clearTimeout(retry);
    if (socket) {
      socket.onclose = null;
      socket.onmessage = null;
      socket.close();
      socket = null;
    }
    awaiting?.settle(false);
  }

  async function sync() {
    resetSocket();
    const epoch = generation;
    update({ connection: "connecting" });
    const options = { cache: "no-store" as const, signal: AbortSignal.any([scope.signal, AbortSignal.timeout(20000)]) };
    try {
      let cursor = view.events.length;
      while (cursor < 512) {
        const page = await json(await fetch(`${prefix}/events?after=${cursor}`, options), "failed");
        if (!current(epoch)) return;
        if (!Array.isArray(page.events) || page.events.length > 128) throw new ReviewError("failed");
        for (const event of page.events) {
          if (!isReviewEvent(event) || event.revision !== ++cursor) throw new ReviewError("failed");
          merge(event);
        }
        if (page.events.length < 128) break;
      }
      if (!current(epoch)) return;
      update({ ready: true });
      const url = new URL(`${prefix}/live?after=${view.events.length}`, window.location.href);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(url);
      socket = ws;
      const resume = view.events.length;
      ws.onmessage = event => {
        if (!current(epoch)) return;
        try {
          if (typeof event.data !== "string" || event.data.length > 32768) throw new ReviewError("failed");
          const packet = JSON.parse(event.data);
          if (packet.type === "ready" && packet.revision === resume) {
            retries = 0;
            update({ connection: "live" });
          } else if (packet.type === "event") merge(packet.event);
          else if (packet.type === "ack" && awaiting?.id === packet.event_id) awaiting?.settle(true);
          else if (packet.type === "error") awaiting?.settle(false);
          else if (packet.type !== "ack") throw new ReviewError("failed");
        } catch { ws.close(); }
      };
      ws.onclose = () => {
        if (!current(epoch)) return;
        awaiting?.settle(false);
        update({ connection: "disconnected" });
        if (retries < 5) retry = setTimeout(() => void sync(), 1000 * 2 ** retries++);
      };
    } catch (error) {
      if (!current(epoch)) return;
      const issue = error instanceof ReviewError ? error.issue : "failed";
      update({ connection: "disconnected", ready: false, issue, ...(issue === "expired" ? { events: [] } : {}) });
    }
  }

  function sendSocket(command: Request): Promise<boolean> {
    if (socket?.readyState !== WebSocket.OPEN || view.connection !== "live") return Promise.resolve(false);
    return new Promise(resolve => {
      const timer = setTimeout(() => settle(false), 4000);
      function settle(ok: boolean) {
        clearTimeout(timer);
        awaiting = null;
        resolve(ok);
      }
      awaiting = { id: command.event_id, settle };
      try { socket!.send(JSON.stringify(command)); } catch { settle(false); }
    });
  }

  async function write(operation: Operation): Promise<boolean> {
    if (!view.ready || view.busy || view.events.length >= 512 || scope.signal.aborted) return false;
    const intent = JSON.stringify(operation);
    const request: Request = uncertain?.intent === intent ? uncertain.request : {
      ...operation, event_id: crypto.randomUUID(), expected_revision: view.events.length,
    };
    const previous = view.events.find(event => event.event_id === request.event_id);
    if (previous) { uncertain = null; update({ issue: null }); return true; }
    uncertain = { intent, request };
    update({ busy: true, issue: null });
    try {
      const isProposal = "locale" in request;
      if (!isProposal && await sendSocket(request)) {
        // Acknowledgement confirms durability. Catch up before enabling another command.
        await sync();
      } else {
        if (scope.signal.aborted) return false;
        const response = await fetch(`${prefix}/${isProposal ? "proposal" : "events"}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request),
          cache: "no-store", signal: AbortSignal.any([scope.signal, AbortSignal.timeout(isProposal ? 90000 : 20000)]),
        });
        const saved = await json(response, "actionFailed");
        if (scope.signal.aborted) return false;
        if (!isReviewEvent(saved.event) || saved.event.event_id !== request.event_id) throw new ReviewError("actionFailed");
        merge(saved.event);
      }
      uncertain = null;
      return !scope.signal.aborted;
    } catch (error) {
      if (scope.signal.aborted) return false;
      const issue = error instanceof ReviewError ? error.issue : "actionFailed";
      if (issue === "conflict" || issue === "limit") uncertain = null;
      if (issue === "expired") {
        resetSocket();
        update({ issue, events: [], ready: false, connection: "disconnected" });
      } else {
        await sync();
        if (view.events.some(item => item.event_id === request.event_id)) {
          uncertain = null;
          return true;
        }
        if (view.issue !== "expired") update({ issue });
      }
      return false;
    } finally { update({ busy: false }); }
  }

  void sync();
  return {
    write,
    refresh() { if (!view.busy) { retries = 0; update({ issue: null }); void sync(); } },
    stop() { scope.abort(); resetSocket(); },
  };
}

