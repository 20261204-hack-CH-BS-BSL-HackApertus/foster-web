import assert from "node:assert/strict";
import test from "node:test";
import { MAX_SOURCE_BYTES, validateSource } from "./localSource.ts";

const id = "sample.01";
const pdf = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d]);
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const jpeg = Uint8Array.from([0xff, 0xd8, 0xff]);
const issue = (code) => (error) => error instanceof Error && error.message === code;

test("matches exact source stem and all supported upper/lowercase extensions", () => {
  for (const [suffix, bytes, expected] of [
    ["PdF", pdf, "application/pdf"], ["PNG", png, "image/png"],
    ["JpG", jpeg, "image/jpeg"], ["jpeg", jpeg, "image/jpeg"],
  ]) assert.equal(validateSource(id, id + "." + suffix, MAX_SOURCE_BYTES, bytes), expected);
});

test("rejects other invoice IDs, partial matches, unsupported and mismatched formats", () => {
  assert.throws(() => validateSource(id, "Sample.01.pdf", 50, pdf), issue("sourceName"));
  assert.throws(() => validateSource(id, id + ".rev.pdf", 50, pdf), issue("sourceName"));
  assert.throws(() => validateSource(id, id + ".svg", 50, pdf), issue("sourceType"));
  assert.throws(() => validateSource(id, id + ".pdf", 50, png), issue("sourceType"));
  assert.throws(() => validateSource(id, id + ".png", 50, png.slice(0, -1)), issue("sourceType"));
  assert.throws(() => validateSource(id, id + ".jpg", 2, jpeg), issue("sourceType"));
});

test("rejects an empty, oversized or noninteger source size", () => {
  for (const size of [0, -1, 6.5, Infinity, MAX_SOURCE_BYTES + 1]) {
    assert.throws(() => validateSource(id, id + ".pdf", size, pdf), issue("sourceSize"));
  }
});
