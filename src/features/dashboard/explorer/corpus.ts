export const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_ROWS = 10_000;
const MAX_COLUMNS = 64;
const MAX_FIELDS = 200;
const MAX_DEPTH = 16;

export type Disposition = "pay" | "not_pay" | "";
export interface Invoice {
  id: string;
  disposition: Disposition;
  rawExtraction: string;
  fields: { path: string; value: string }[];
}

type Issue = "invalid" | "size" | "rowLimit" | "columns" | "json" | "duplicate" | "invalidDecision";

export class CorpusError extends Error {
  readonly issue: Issue;
  readonly row?: number;

  constructor(issue: Issue, row?: number) {
    super(issue);
    this.issue = issue;
    this.row = row;
  }
}

function* csvRecords(input: string): Generator<string[]> {
  let i = 0;
  while (i < input.length) {
    const cells: string[] = [];
    const recordStart = i;
    do {
      if (cells.length >= MAX_COLUMNS) throw new CorpusError("columns");
      let field: string;
      if (input[i] === '"') {
        const start = ++i;
        while (i < input.length) {
          if (input[i] !== '"') { i++; continue; }
          if (input[i + 1] !== '"') break;
          i += 2;
        }
        if (i >= input.length) throw new CorpusError("invalid");
        field = input.slice(start, i++).replace(/""/g, '"');
      } else {
        const start = i;
        while (i < input.length && input[i] !== "," && input[i] !== "\r" && input[i] !== "\n") {
          if (input[i] === '"') throw new CorpusError("invalid");
          i++;
        }
        field = input.slice(start, i);
      }
      cells.push(field);
      if (input[i] !== ",") break;
      i++;
    } while (true);
    if (i > recordStart) yield cells;
    if (i < input.length && input[i] !== "\r" && input[i] !== "\n") throw new CorpusError("invalid");
    if (input[i] === "\r" && input[i + 1] === "\n") i++;
    i++;
  }
}

function extractionFields(raw: string, row: number): Invoice["fields"] {
  if (raw.length > 65_536) throw new CorpusError("json", row);
  if (!raw.trim()) return [];
  let root: unknown;
  try { root = JSON.parse(raw); } catch { throw new CorpusError("json", row); }
  if (root === null || typeof root !== "object" || Array.isArray(root)) throw new CorpusError("json", row);
  const fields: Invoice["fields"] = [];
  const visit = (value: unknown, path: string, depth: number): void => {
    if (depth > MAX_DEPTH || fields.length >= MAX_FIELDS) throw new CorpusError("json", row);
    if (value !== null && typeof value === "object") {
      const children = Object.entries(value);
      if (children.length > MAX_FIELDS) throw new CorpusError("json", row);
      for (const [key, child] of children) {
        if (key.length > 256) throw new CorpusError("json", row);
        const plainKey = /^[A-Za-z_][A-Za-z0-9_]*$/.test(key);
        const next = Array.isArray(value) ? path + "[" + key + "]"
          : plainKey ? (path ? path + "." + key : key) : path + "[" + JSON.stringify(key) + "]";
        visit(child, next, depth + 1);
      }
      if (children.length === 0 && path) fields.push({ path, value: Array.isArray(value) ? "[]" : "{}" });
    } else {
      if (typeof value === "string" && value.length > 16_384) throw new CorpusError("json", row);
      fields.push({ path, value: JSON.stringify(value) });
    }
  };
  visit(root, "", 0);
  return fields;
}

export function parseCorpus(input: string): Invoice[] {
  if (input.length > MAX_FILE_BYTES) throw new CorpusError("size");
  const records = csvRecords(input.replace(/^\uFEFF/, ""));
  const header: string[] | undefined = records.next().value;
  if (!header || new Set(header).size !== header.length) throw new CorpusError("columns");
  const indices = ["id", "extraction", "disposition"].map((key) => header.indexOf(key));
  if (indices.includes(-1)) throw new CorpusError("columns");
  const [idIndex, extractionIndex, decisionIndex] = indices;
  const seen = new Set<string>();
  const invoices: Invoice[] = [];
  for (const cells of records) {
    const row = invoices.length + 2;
    if (invoices.length >= MAX_ROWS) throw new CorpusError("rowLimit");
    if (cells.length !== header.length) throw new CorpusError("invalid", row);
    const id = cells[idIndex].trim();
    if (id.length > 256) throw new CorpusError("invalid", row);
    if (!id || seen.has(id)) throw new CorpusError("duplicate", row);
    const disposition = cells[decisionIndex].trim();
    if (disposition !== "" && disposition !== "pay" && disposition !== "not_pay") {
      throw new CorpusError("invalidDecision", row);
    }
    invoices.push({ id, disposition, rawExtraction: cells[extractionIndex], fields: extractionFields(cells[extractionIndex], row) });
    seen.add(id);
  }
  return invoices;
}
