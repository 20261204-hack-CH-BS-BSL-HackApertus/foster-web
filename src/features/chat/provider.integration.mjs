import { once } from "node:events";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { generateReply, ModelError } from "./provider.ts";
import { kaggleLinks, originalPublicScoreUrl, submissionsUrl } from "./kaggle-links.ts";

const model = "apertus-v1-5-8b";
const dummy = randomBytes(16).toString("hex");
const row = (delta, finish = null, chosen = model) =>
  "data: " + JSON.stringify({ model: chosen, choices: [{ delta, finish_reason: finish }] }) + "\r\n\r\n";
const content = row({ content: "ok" });
const stop = row({}, "stop");
const done = "data: [DONE]\r\n\r\n";
const request = { locale: "fr", messages: [{ role: "user", content: "Explication du jeu synthétique ?" }] };
const evidence = { id: "synthetic", kind:"dataset", title:"Invented integration fixture", rows:[], source:{title:"Fixture",url:"/evidence/en/fixture.json"}, note:"Public invented aggregate" };
const firstSource = { title: kaggleLinks.fr.original, url: originalPublicScoreUrl };
const historySource = { title: kaggleLinks.fr.history, url: submissionsUrl };
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let observedCalls = 0;
const server = createServer(async (req, res) => {
  let payload = "";
  for await (const part of req) payload += part;
  assert.equal(req.method, "POST");
  assert.equal(req.headers.authorization, "Bearer " + dummy);
  const body = JSON.parse(payload);
  assert.equal(body.stream, true);
  assert.equal(body.model, model);
  assert.deepEqual(body.messages[1], request.messages[0]);
  assert.ok(body.messages[0].content.includes("French"));
  assert.ok(body.messages[0].content.includes(evidence.title));
  observedCalls++;
  if (req.url === "/kaggle-public" || req.url === "/kaggle-comparison") {
    const record = JSON.parse(body.messages[0].content.split("\n").at(-1));
    assert.equal(record.id, req.url.slice(1));
    assert.deepEqual(record.source, historySource);
    assert.deepEqual(record.first_submission_receipt, firstSource);
    return res.writeHead(200, {"content-type":"text/event-stream"}).end(content + stop + done);
  }
  if (req.url === "/http-error") return res.writeHead(429).end();
  if (req.url === "/wrong-type") return res.writeHead(200, {"content-type":"application/json"}).end("{}");
  res.writeHead(200, {"content-type":"text/event-stream; charset=utf-8"});
  const variants = {
    "/invalid-field": row({ content: 16 }) + stop + done,
    "/wrong-model": row({ content: "wrong" }, null, "other") + stop + done,
    "/partial": content,
    "/missing-done": content + stop,
    "/truncated-json": content + "data: {",
    "/eof-early": content + done,
    "/bad-finish": content + row({}, "length") + done,
    "/empty": row({ role: "assistant" }) + stop + done,
    "/oversize-reply": row({ content: "a".repeat(16_385) }) + stop + done,
    "/oversize-event": "data: " + "z".repeat(40_000),
    "/oversize-transfer": (":" + "z".repeat(900) + "\n").repeat(1200) + content + stop + done,
  };
  if (req.url !== "/success") return res.end(variants[req.url]);
  const unicode = Buffer.from(row({ content: "é" }));
  const split = unicode.indexOf(Buffer.from("é")) + 1;
  res.write(unicode.subarray(0, split));
  await delay(12);
  res.write(unicode.subarray(split));
  await delay(70);
  res.end(row({content:"vidence"}) + stop + done);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const { port } = server.address();
async function run(path, write, card = evidence) {
  return generateReply({ endpoint: `http://127.0.0.1:${port}/${path}`, model, token:dummy },request,card,AbortSignal.timeout(4000),write);
}
const assertions = [];
try {
  const chunks = [];
  await run("success", token => chunks.push({token, time:performance.now()}));
  assert.deepEqual(chunks.map(x=>x.token), ["é", "vidence"]);
  assert.ok(chunks[1].time - chunks[0].time >= 25);
  assertions.push("success");
  for (const id of ["kaggle-public", "kaggle-comparison"]) {
    const card = { ...evidence, id, kind:"benchmark", source:firstSource };
    await run(id, () => {}, card);
    assert.deepEqual(card.source, firstSource);
    assert.equal(Object.hasOwn(card, "first_submission_receipt"), false);
    assertions.push(id);
  }
  const failures = {
    "http-error":"provider_unavailable","wrong-type":"invalid_response","invalid-field":"invalid_response",
    "wrong-model":"invalid_response","partial":"invalid_response","truncated-json":"invalid_response",
    "eof-early":"invalid_response","bad-finish":"invalid_response","empty":"empty_answer",
    "oversize-reply":"invalid_response","oversize-event":"invalid_response","oversize-transfer":"invalid_response",
    "missing-done":"invalid_response",
  };
  for (const [path, code] of Object.entries(failures)) {
    await assert.rejects(() => run(path,()=>{}), e => e instanceof ModelError && e.code === code, path);
    assertions.push(path);
  }
  assert.equal(observedCalls, assertions.length);
  console.log("Provider fixture cases passed:", assertions.join(", "));
} finally {
  server.closeAllConnections();
  server.close();
}
