import assert from "node:assert/strict";
import test from "node:test";
import { startReview } from "./review-transport.ts";

const action = { type: "steer", note: "Compare the printed amount." };
const proposal = { type: "propose", disposition: "not_pay", evidence: "The account differs." };
const origin = "https://foster.example";

function row(revision, eventAction = action, id = `fixture-${revision}`) {
  return {
    revision, event_id: id, recorded_at_ms: 1_800_000_000_000 + revision,
    actor: eventAction.type === "propose" ? "agent" : "operator", action: eventAction,
  };
}

async function until(assertion) {
  for (let i = 0; i < 100; i++) {
    if (assertion()) return;
    await new Promise(resolve => setTimeout(resolve, 2));
  }
  assert.ok(assertion(), "expected asynchronous transport state");
}

async function fixture(initialRows, callback, modify = {}) {
  const originals = Object.fromEntries(["window", "WebSocket", "fetch"].map(name =>
    [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  const rows = [...initialRows], gets = [], posts = [], sockets = [], views = [];
  const overrides = { ...modify };
  class FixtureSocket {
    static OPEN = 1;
    readyState = FixtureSocket.OPEN;
    sent = [];
    constructor(url) { this.url = new URL(url); sockets.push(this); }
    send(data) { this.sent.push(JSON.parse(data)); }
    close() { this.readyState = 3; this.onclose?.({}); }
    receive(packet) { this.onmessage?.({ data: JSON.stringify(packet) }); }
    ready() { this.receive({ type: "ready", revision: Number(this.url.searchParams.get("after")) }); }
  }
  const handlers = {
    window: { location: { href: `${origin}/workspace` } },
    WebSocket: FixtureSocket,
    fetch: async (url, options) => {
      const parsed = new URL(url, origin);
      assert.equal(parsed.origin, origin);
      assert.equal(options.cache, "no-store");
      if (options.method === "POST") {
        const request = JSON.parse(options.body);
        posts.push({ path: parsed.pathname, request });
        if (overrides.post) return overrides.post(request);
        const event = rows.find(item => item.event_id === request.event_id);
        assert.ok(event, "only an already-persisted event may be replayed");
        return Response.json({ event, inserted: false });
      }
      assert.deepEqual([options.method ?? "GET", parsed.pathname], ["GET", "/api/reviews/en-account/events"]);
      const cursor = Number(parsed.searchParams.get("after"));
      gets.push(cursor);
      if (overrides.get) return overrides.get(cursor, options);
      return Response.json({ events: rows.slice(cursor, cursor + 128) });
    },
  };
  for (const [name, value] of Object.entries(handlers))
    Object.defineProperty(globalThis, name, { value, configurable: true });
  const transport = startReview("en-account", state => views.push(state));
  try {
    await callback({ transport, rows, gets, posts, sockets, views, overrides,
      get view() { return views.at(-1); },
      async live() {
        await until(() => sockets.length > 0 && sockets.at(-1).readyState === 1);
        sockets.at(-1).ready();
        assert.equal(views.at(-1).connection, "live");
        return sockets.at(-1);
      },
    });
  } finally {
    transport.stop();
    for (const [name, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
}

test("loads paginated history, resumes the socket, and deduplicates a replay", async () => {
  await fixture(Array.from({ length: 130 }, (_, i) => row(i + 1)), async h => {
    const ws = await h.live();
    assert.deepEqual(h.gets, [0, 128]);
    assert.equal(ws.url.href, "wss://foster.example/api/reviews/en-account/live?after=130");
    ws.receive({ type: "event", event: h.rows[129] });
    ws.receive({ type: "event", event: row(131) });
    assert.deepEqual(h.view.events.slice(-2).map(item => item.revision), [130, 131]);
    assert.equal(h.view.events.length, 131);
  });
});

test("sends steering and explicit proposal verification by socket, syncing once per acknowledgement", async () => {
  await fixture([row(1, proposal)], async h => {
    const verify = { type: "verify", proposal_revision: 1, outcome: "accepted", note: "Reviewed." };
    for (const desired of [action, verify]) {
      const ws = await h.live();
      const expected = h.rows.length;
      const result = h.transport.write({ action: desired });
      assert.equal(await h.transport.write({ action: desired }), false);
      assert.equal(ws.sent.length, 1);
      const request = ws.sent[0];
      assert.deepEqual(request.action, desired);
      assert.equal(request.expected_revision, expected);
      h.rows.push(row(expected + 1, desired, request.event_id));
      ws.receive({ type: "ack", event_id: request.event_id, revision: expected + 1, inserted: true });
      assert.equal(await result, true);
      assert.equal(h.view.events.at(-1).event_id, request.event_id);
    }
    assert.equal(h.posts.length, 0);
  });
});

test("replays the exact wire command by HTTP after a lost socket acknowledgement", async () => {
  await fixture([], async h => {
    const ws = await h.live();
    const result = h.transport.write({ action });
    const [request] = ws.sent;
    h.rows.push(row(1, action, request.event_id));
    ws.close();
    assert.equal(await result, true);
    assert.deepEqual(h.posts, [{ path: "/api/reviews/en-account/events", request }]);
    assert.equal(h.rows.length, 1);
    assert.equal(h.view.events.length, 1);
  });
});

test("a competing revision reloads the history without applying or retargeting verification", async () => {
  await fixture([row(1, proposal)], async h => {
    const ws = await h.live();
    h.rows.push(row(2, proposal));
    h.overrides.post = () => Response.json({ code: "revision_conflict" }, { status: 409 });
    const verify = { type: "verify", proposal_revision: 1, outcome: "accepted", note: "" };
    const result = h.transport.write({ action: verify });
    ws.close();
    assert.equal(await result, false);
    assert.equal(h.view.issue, "conflict");
    assert.deepEqual(h.view.events.map(item => item.revision), [1, 2]);
    assert.equal(h.posts.length, 1);
    assert.equal(h.posts[0].request.action.proposal_revision, 1);
  });
});

test("reconciles an ambiguous proposal response from history without resending it", async () => {
  await fixture([], async h => {
    await h.live();
    h.overrides.post = request => {
      h.rows.push(row(1, proposal, request.event_id));
      throw new Error("Connection lost after the proposal was persisted");
    };
    assert.equal(await h.transport.write({ locale: "en" }), true);
    assert.equal(h.posts.length, 1);
    assert.equal(h.posts[0].path, "/api/reviews/en-account/proposal");
    assert.equal(h.view.events[0].action.type, "propose");
  });
});

test("disposal ignores a late history response and prevents a socket or mutation", async () => {
  let release, signal;
  const response = new Promise(resolve => { release = resolve; });
  await fixture([], async h => {
    await until(() => h.gets.length === 1);
    const priorCount = h.views.length;
    h.transport.stop();
    assert.equal(signal.aborted, true);
    release(Response.json({ events: [row(1)] }));
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(h.sockets.length, 0);
    assert.equal(h.views.length, priorCount);
    assert.equal(await h.transport.write({ action }), false);
  }, { get: (_cursor, options) => { signal = options.signal; return response; } });
});

// Advance transport backoff explicitly, while letting fetch promises and fixture polling run normally.
async function clockedFixture(get, check) {
  const schedule = globalThis.setTimeout, cancel = globalThis.clearTimeout;
  const pending = new Map();
  let nextHandle = -1;
  globalThis.setTimeout = (callback, ms, ...args) => {
    if (ms < 100 || ms >= 10000) return schedule(callback, ms, ...args);
    const handle = nextHandle--;
    pending.set(handle, { ms, fire() { pending.delete(handle); callback(...args); } });
    return handle;
  };
  globalThis.clearTimeout = handle =>
    typeof handle === "number" && handle < 0 ? pending.delete(handle) : cancel(handle);
  async function nextDelay(expected) {
    await until(() => pending.size > 0);
    assert.equal(pending.size, 1);
    const [delay] = pending.values();
    assert.equal(delay.ms, expected);
    return delay;
  }
  try { await fixture([], h => check(h, nextDelay, pending), { get }); }
  finally { globalThis.setTimeout = schedule; globalThis.clearTimeout = cancel; }
}

const httpError = status => Response.json({}, { status });
const history = (events = []) => Response.json({ events });

test("502, 503 and 504 each recover automatically; a waiting history disables actions", async () => {
  for (const status of [502, 503, 504]) {
    const rows = Array.from({ length: 129 }, (_, i) => row(i + 1));
    const responses = [httpError(status), history(rows.slice(0, 128)), httpError(status), history(rows.slice(128))];
    await clockedFixture(() => responses.shift(), async (h, nextDelay) => {
      const delay = await nextDelay(1000);
      assert.deepEqual([h.view.connection, h.view.ready, h.view.issue], ["retrying", false, null]);
      assert.equal(await h.transport.write({ locale: "en" }), false);
      assert.equal(await h.transport.write({ action }), false);
      assert.deepEqual([h.sockets.length, h.posts.length, h.gets], [0, 0, [0]]);
      delay.fire();
      (await nextDelay(2000)).fire();
      await h.live();
      assert.deepEqual([h.gets, h.view.issue, h.sockets.length], [[0, 0, 128, 128], null, 1]);
      assert.deepEqual(h.view.events, rows);
    });
  }
});

test("a new attempt gets a fresh deadline; an HTTP denial wins a race with timeout", async () => {
  const timeout = AbortSignal.timeout;
  let deadline;
  AbortSignal.timeout = milliseconds => {
    assert.equal(milliseconds, 23000);
    deadline = new AbortController();
    return deadline.signal;
  };
  try {
    for (const status of [0, 401, 403]) await clockedFixture((_cursor, { signal }) =>
      new Promise((resolve, reject) => signal.addEventListener("abort", () =>
        status ? resolve(httpError(status)) : reject(signal.reason), { once: true })), async (h, nextDelay, pending) => {
      deadline.abort(new DOMException("Fixture deadline", "TimeoutError"));
      if (status) {
        await until(() => h.view.issue === "expired");
        assert.deepEqual([h.gets, pending.size, h.sockets.length], [[0], 0, 0]);
        return;
      }
      h.overrides.get = () => history();
      (await nextDelay(1000)).fire();
      await h.live();
      assert.equal(deadline.signal.aborted, false);
    });
  } finally { AbortSignal.timeout = timeout; }
});

test("three unavailable reads exhaust the budget and manual refresh starts a fresh budget", async () => {
  let reads = 0;
  await clockedFixture(() => ++reads <= 4 ? httpError(503) : history(), async (h, nextDelay, pending) => {
    (await nextDelay(1000)).fire();
    (await nextDelay(2000)).fire();
    await until(() => h.view.connection === "disconnected");
    assert.deepEqual([reads, h.view.ready, h.view.issue, h.sockets.length, pending.size], [3, false, "unavailable", 0, 0]);
    h.transport.refresh();
    (await nextDelay(1000)).fire();
    await h.live();
    assert.deepEqual([reads, h.sockets.length, h.view.issue], [5, 1, null]);
  });
});

test("a permanent HTTP status terminates immediately without queuing another GET", async () => {
  for (const [status, issue] of [[401, "expired"], [403, "expired"], [404, "failed"], [429, "unavailable"], [500, "unavailable"]]) {
    await clockedFixture(() => httpError(status), async (h, _nextDelay, pending) => {
      await until(() => h.view.connection === "disconnected");
      assert.deepEqual([h.gets, h.view.ready, h.view.issue, pending.size, h.sockets.length], [[0], false, issue, 0, 0]);
    });
  }
});

test("refresh and disposal invalidate even a callback queued by a prior retry", async () => {
  for (const operation of ["refresh", "stop"]) {
    let reads = 0;
    await clockedFixture(() => ++reads === 1 ? httpError(504) : history(), async (h, nextDelay) => {
      const stale = await nextDelay(1000);
      h.transport[operation]();
      if (operation === "refresh") await h.live();
      const views = h.views.length;
      stale.fire();
      await new Promise(resolve => setTimeout(resolve, 0));
      assert.deepEqual([reads, h.sockets.length, h.views.length], [operation === "refresh" ? 2 : 1, operation === "refresh" ? 1 : 0, views]);
    });
  }
});

test("unavailable proposal and operator POSTs can reconcile by GET without resending either command", async () => {
  for (const [operation, endpoint] of [[{ locale: "en" }, "proposal"], [{ action }, "events"]]) {
    let reads = 0;
    await clockedFixture(() => ++reads === 2 ? httpError(503) : history(), async (h, nextDelay) => {
      await until(() => h.view.ready);
      h.overrides.post = () => httpError(504);
      const result = h.transport.write(operation);
      (await nextDelay(1000)).fire();
      assert.equal(await result, false);
      assert.deepEqual(h.posts.map(post => post.path), [`/api/reviews/en-account/${endpoint}`]);
      assert.deepEqual(h.gets, [0, 0, 0]);
      assert.ok(h.sockets.every(socket => socket.sent.length === 0));
    });
  }
});
