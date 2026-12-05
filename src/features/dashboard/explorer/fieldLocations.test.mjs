import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseCorpus } from "./corpus.ts";
import { MAX_LOCATION_BYTES, parseFieldLocations } from "./fieldLocations.ts";

const sourceSha256 = "b".repeat(64);
const expected = { id: "fictional", sourceSha256, pdf: false, fields: [{ path: "supplier" }, { path: "amount" }] };
const area = { path: "supplier", rect: { x: 0, y: 0, width: 50, height: 16 } };
const firstPage = { page: 1, width: 50, height: 16, imageSha256: sourceSha256, regions: [area] };
const manifest = { version: 1, invoiceId: expected.id, sourceSha256, pages: [firstPage] };
const parse = (doc, source = expected) => parseFieldLocations(JSON.stringify(doc), source);
const reject = (doc, source) => assert.throws(() => parse(doc, source), /invalidFieldLocations/);
const withPage = patch => ({ ...manifest, pages: [{ ...firstPage, ...patch }] });

test("binds all four published locations to their original invoice CSV fields and PNG bytes", async () => {
  const directory = new URL("../../../../public/examples/invoice-explorer/", import.meta.url);
  const [text, csv, image] = await Promise.all([
    readFile(new URL("regions.json", directory), "utf8"),
    readFile(new URL("invoice.csv", directory), "utf8"),
    readFile(new URL("invoice.png", directory)),
  ]);
  const [invoice] = parseCorpus(csv);
  const sourceSha256 = createHash("sha256").update(image).digest("hex");
  const pages = parseFieldLocations(text, { ...invoice, sourceSha256, pdf: false });
  assert.equal(pages.length, 1);
  const [page] = pages;
  assert.equal(page.page, 1);
  assert.equal(page.width, image.readUInt32BE(16));
  assert.equal(page.height, image.readUInt32BE(20));
  assert.deepEqual(page.regions.map(item => item.path).sort(), ["amount", "customer", "reference", "supplier"]);
  assert.deepEqual(page.regions.find(item => item.path === "supplier").rect, { x: 172, y: 96, width: 91, height: 22 });
  assert.deepEqual(page.regions.find(item => item.path === "customer").rect, { x: 166, y: 145, width: 89, height: 23 });
});

test("retains zero origins and exclusive right and bottom coordinates at both outer edges", () => {
  assert.deepEqual(parse(manifest), [firstPage]);
  const lastPixel = { x: 49, y: 15, width: 1, height: 1 };
  assert.deepEqual(parse(withPage({ regions: [{ ...area, rect: lastPixel }] }))[0].regions[0].rect, lastPixel);
});

test("returns PDF pages in physical order and permits repeated fields on different pages", () => {
  const page2 = { ...firstPage, page: 2, imageSha256: "c".repeat(64) };
  const page9 = { ...firstPage, page: 9, imageSha256: "d".repeat(64) };
  const pdf = { ...expected, pdf: true };
  assert.deepEqual(parse({ ...manifest, pages: [page9, page2] }, pdf), [page2, page9]);
  reject({ ...manifest, pages: [page2, page2] }, pdf);
});

test("requires the selected invoice ID, original digest and verifiable page digest", () => {
  for (const altered of [{ ...manifest, invoiceId: "different" }, { ...manifest, sourceSha256: "e".repeat(64) },
    withPage({ imageSha256: "e".repeat(64) })]) {
    assert.throws(() => parse(altered), (error) => error.message === "mismatch");
  }
  reject({ ...manifest, sourceSha256: "short" }, { ...expected, sourceSha256: "short" });
  reject({ ...manifest, sourceSha256: 0 });
  reject({ ...manifest, invoiceId: "" });
  reject(withPage({ imageSha256: "e".repeat(63) }), { ...expected, pdf: true });
  reject(withPage({ page: 2 }));
  reject({ ...manifest, pages: [firstPage, { ...firstPage, page: 2 }] });
});

test("rejects unknown fields, repeated regions, empty regions and malformed field shapes", () => {
  for (const regions of [[], [area, area], [{ ...area, path: "supplier.other" }], [null], [{ ...area, path: 7 }]]) {
    reject(withPage({ regions }));
  }
});

test("rejects fractions, zero-size rectangles, negative coordinates and overflows", () => {
  for (const changes of [
    { x: -1 }, { y: -1 }, { width: 0 }, { height: 0 }, { width: 51 }, { height: 17 },
    { x: 1 }, { y: 1 }, { x: 0.5 }, { width: 1.2 }, { y: 2 ** 53 }, { x: "1" },
  ]) reject(withPage({ regions: [{ ...area, rect: { ...area.rect, ...changes } }] }));
});

test("validates version, object shapes, dimensions and list sizes", () => {
  for (const value of [null, [], {}, { ...manifest, version: 2 }, { ...manifest, pages: [] }, { ...manifest, pages: {} }]) {
    reject(value);
  }
  for (const changes of [{ height: 0 }, { width: 32_769 }, { page: 0 }, { page: 1.5 }, { page: 10_001 }]) {
    reject(withPage(changes), { ...expected, pdf: true });
  }
  const fields = Array.from({ length: 201 }, (_, i) => ({ path: "f" + i }));
  const regions = fields.map(({ path }) => ({ ...area, path }));
  const pdf = { ...expected, pdf: true, fields };
  reject(withPage({ regions }), pdf);
  const pages = n => Array.from({ length: n }, (_, i) => ({ ...firstPage, page: i + 1, regions: regions.slice(0, 100) }));
  reject({ ...manifest, pages: pages(65) }, pdf);
  reject({ ...manifest, pages: pages(21) }, pdf);
});

test("rejects unknown object keys including prototype keys without interpreting paths as JavaScript", () => {
  const extra = JSON.parse('{"__proto__":{"malformed":true}}');
  reject({ ...manifest, ...extra });
  reject(withPage(extra));
  reject(withPage({ regions: [{ ...area, ...extra }] }));
  reject(withPage({ regions: [{ ...area, rect: { ...area.rect, ...extra } }] }));
  assert.equal(Object.prototype.malformed, undefined);
});

test("caps actual UTF-8 bytes before parsing and reports malformed JSON consistently", () => {
  const utf8 = "é".repeat(MAX_LOCATION_BYTES / 2);
  const text = JSON.stringify({ ...manifest, invoiceId: utf8 });
  assert(text.length < MAX_LOCATION_BYTES);
  assert.throws(() => parseFieldLocations(text, { ...expected, id: utf8 }), /invalidFieldLocations/);
  assert.throws(() => parseFieldLocations(" ".repeat(MAX_LOCATION_BYTES + 1), expected), /invalidFieldLocations/);
  assert.throws(() => parseFieldLocations("{", expected), /invalidFieldLocations/);
});
