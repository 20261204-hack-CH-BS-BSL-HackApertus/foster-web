export const MAX_SOURCE_BYTES = 16 * 1024 * 1024;

type SourceType = "application/pdf" | "image/png" | "image/jpeg";

const SIGNATURES = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46, 0x2d],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  "image/jpeg": [0xff, 0xd8, 0xff],
} satisfies Record<SourceType, number[]>;

function matchesSignature(type: SourceType, bytes: Uint8Array) {
  return SIGNATURES[type].every((byte, index) => bytes[index] === byte);
}

export function rasterType(bytes: Uint8Array) {
  if (matchesSignature("image/png", bytes)) return "image/png";
  if (matchesSignature("image/jpeg", bytes)) return "image/jpeg";
  return null;
}

export function validateSource(id: string, name: string, size: number, signature: Uint8Array): SourceType {
  const dot = name.lastIndexOf(".");
  if (dot < 1 || !id || name.slice(0, dot) !== id) throw new Error("sourceName");
  if (!Number.isSafeInteger(size) || size <= 0 || size > MAX_SOURCE_BYTES) throw new Error("sourceSize");
  const extension = name.slice(dot + 1).toLowerCase();
  let type: SourceType;
  switch (extension) {
    case "pdf": type = "application/pdf"; break;
    case "png": type = "image/png"; break;
    case "jpg":
    case "jpeg": type = "image/jpeg"; break;
    default: throw new Error("sourceType");
  }
  const prefix = SIGNATURES[type];
  if (size < prefix.length || !matchesSignature(type, signature)) {
    throw new Error("sourceType");
  }
  return type;
}
