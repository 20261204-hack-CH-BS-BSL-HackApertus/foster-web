import assert from "node:assert/strict";
import { test } from "node:test";
import { CorpusError, parseCorpus } from "./corpus.ts";

const header = "id,extraction,disposition\r\n";
const csvString = (text) => '"' + text.replaceAll('"', '""') + '"';
const errorIs = (issue) => (e) => e instanceof CorpusError && e.issue === issue;

test("reads BOM, CRLF, escaped quotes, reordered columns, nulls and nested values", () => {
  const json = JSON.stringify({ issuer: { name: 'Test, "Company"' }, tags: ["FR"], total: null }, null, 2);
  const input = '\uFEFFdisposition,id,extraction\r\npay,test-1,' + csvString(json) + '\r\n';
  assert.deepEqual(parseCorpus(input), [{
    id: "test-1", disposition: "pay", rawExtraction: json, fields: [
      { path: "issuer.name", value: '"Test, \\"Company\\""' },
      { path: "tags[0]", value: '"FR"' },
      { path: "total", value: "null" },
    ],
  }]);
});

test("reads empty template cells and ignores blank lines", () => {
  assert.deepEqual(parseCorpus(header + "\r\ntest-2,,"), [{ id: "test-2", disposition: "", rawExtraction: "", fields: [] }]);
});

test("rejects broken quoting, missing headers, duplicate IDs and invalid values", () => {
  for (const [input, issue] of [
    ['id,extraction\n', 'columns'],
    [header + 'test-1,"{', 'invalid'],
    [header + 'test-1,"{}"oops,pay', 'invalid'],
    [header + 'test-1,{},pay\ntest-1,{},pay', 'duplicate'],
    [header + 'test-1,{},hold', 'invalidDecision'],
    [header + 'test-1,[],pay', 'json'],
  ]) assert.throws(() => parseCorpus(input), errorIs(issue));
});

test("bounds rows and nested JSON before rendering", () => {
  const rows = Array.from({ length: 10_001 }, (_, i) => 'test-' + i + ',,').join('\n');
  assert.throws(() => parseCorpus(header + rows), errorIs('rowLimit'));
  const nested = '{"x":'.repeat(18) + '1' + '}'.repeat(18);
  assert.throws(() => parseCorpus(header + 'test-1,' + csvString(nested) + ',pay'), errorIs('json'));
});
