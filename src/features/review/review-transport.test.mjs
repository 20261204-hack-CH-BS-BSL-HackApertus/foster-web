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
      const cursor = Number(parsed.searchParams.get("after"));
      gets.push(cursor);
      if (overrides.get) return overrides.get(cursor);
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
  let release;
  const response = new Promise(resolve => { release = resolve; });
  await fixture([], async h => {
    await until(() => h.gets.length === 1);
    const priorCount = h.views.length;
    h.transport.stop();
    release(Response.json({ events: [row(1)] }));
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(h.sockets.length, 0);
    assert.equal(h.views.length, priorCount);
    assert.equal(await h.transport.write({ action }), false);
  }, { get: () => response });
});
