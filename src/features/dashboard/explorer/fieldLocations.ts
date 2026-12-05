export const MAX_LOCATION_BYTES = 512 * 1024;
const MAX_PAGES = 64;
const MAX_PAGE_NUMBER = 10_000;
const MAX_DIMENSION = 32_768;
const MAX_REGIONS_PER_PAGE = 200;
const MAX_REGIONS = 2_000;
const digest = /^[a-f0-9]{64}$/;

export interface PageLocations {
  page: number;
  width: number;
  height: number;
  imageSha256: string;
  regions: {
    path: string;
    rect: { x: number; y: number; width: number; height: number };
  }[];
}

interface ExpectedSource {
  id: string;
  sourceSha256: string;
  pdf: boolean;
  fields: readonly { path: string }[];
}

function invalid(): never {
  throw new Error("invalidFieldLocations");
}

function objectWithKeys(value: unknown, keys: string[]): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return invalid();
  if (Object.keys(value).length !== keys.length || !keys.every((key) => Object.hasOwn(value, key))) {
    return invalid();
  }
  return value as Record<string, unknown>;
}

function integer(value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max) return invalid();
  return value;
}

function readPage(value: unknown, fields: Set<string>): PageLocations {
  const page = objectWithKeys(value, ["page", "width", "height", "imageSha256", "regions"]);
  const number = integer(page.page, 1, MAX_PAGE_NUMBER);
  const width = integer(page.width, 1, MAX_DIMENSION);
  const height = integer(page.height, 1, MAX_DIMENSION);
  const imageSha256 = page.imageSha256;
  if (typeof imageSha256 !== "string" || !digest.test(imageSha256)) return invalid();
  if (!Array.isArray(page.regions) || !page.regions.length || page.regions.length > MAX_REGIONS_PER_PAGE) {
    return invalid();
  }
  const paths = new Set<string>();
  const regions = page.regions.map((entry: unknown) => {
    const { path, rect } = objectWithKeys(entry, ["path", "rect"]);
    if (typeof path !== "string" || !fields.has(path) || paths.has(path)) return invalid();
    paths.add(path);
    const box = objectWithKeys(rect, ["x", "y", "width", "height"]);
    const x = integer(box.x, 0, width - 1);
    const y = integer(box.y, 0, height - 1);
    return { path, rect: { x, y, width: integer(box.width, 1, width - x), height: integer(box.height, 1, height - y) } };
  });
  return { page: number, width, height, imageSha256, regions };
}

export function parseFieldLocations(text: string, expected: ExpectedSource): PageLocations[] {
  if (text.length > MAX_LOCATION_BYTES || new TextEncoder().encode(text).byteLength > MAX_LOCATION_BYTES) return invalid();
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return invalid(); }
  const manifest = objectWithKeys(parsed, ["version", "invoiceId", "sourceSha256", "pages"]);
  if (manifest.version !== 1 || typeof manifest.invoiceId !== "string" || !manifest.invoiceId ||
      typeof manifest.sourceSha256 !== "string" || !digest.test(manifest.sourceSha256) ||
      !digest.test(expected.sourceSha256)) return invalid();
  if (!Array.isArray(manifest.pages) || !manifest.pages.length || manifest.pages.length > MAX_PAGES) return invalid();
  if (manifest.invoiceId !== expected.id || manifest.sourceSha256 !== expected.sourceSha256) throw new Error("mismatch");
  if (!expected.pdf && manifest.pages.length !== 1) return invalid();

  // Paths are opaque labels from the current extraction. Never use them to traverse an object.
  const fields = new Set(expected.fields.map((field) => field.path));
  const pageNumbers = new Set<number>();
  const pages = [];
  let regionCount = 0;
  for (const input of manifest.pages) {
    const page = readPage(input, fields);
    regionCount += page.regions.length;
    if (regionCount > MAX_REGIONS || pageNumbers.has(page.page)) return invalid();
    if (!expected.pdf && page.page !== 1) return invalid();
    if (!expected.pdf && page.imageSha256 !== expected.sourceSha256) throw new Error("mismatch");
    pageNumbers.add(page.page);
    pages.push(page);
  }
  return pages.sort((a, b) => a.page - b.page);
}
