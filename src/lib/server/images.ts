// Kept in step with packages/core in the cdn project, which checks uploads the same way.

/**
 * The only file types the host stores. A type is decided from the file's first
 * bytes, never from its name or a declared Content-Type. SVG is deliberately
 * absent: it can carry script.
 */
export const IMAGE_TYPES = {
  png: { contentType: "image/png" },
  jpg: { contentType: "image/jpeg" },
  gif: { contentType: "image/gif" },
  webp: { contentType: "image/webp" },
} as const;

export type ImageExt = keyof typeof IMAGE_TYPES;
export type ImageContentType = (typeof IMAGE_TYPES)[ImageExt]["contentType"];

export const IMAGE_EXTS = Object.keys(IMAGE_TYPES) as ImageExt[];

/** Upload cap per file, in bytes. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function startsWith(bytes: Uint8Array, signature: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((byte, i) => bytes[offset + i] === byte);
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff];
const GIF87A = [0x47, 0x49, 0x46, 0x38, 0x37, 0x61];
const GIF89A = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61];
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

/**
 * Detects an allowed image type from a file's leading bytes. Returns `null`
 * for anything else, including SVG, HTML and truncated input.
 */
export function detectImageType(bytes: Uint8Array): ImageExt | null {
  if (startsWith(bytes, PNG)) return "png";
  if (startsWith(bytes, JPEG)) return "jpg";
  if (startsWith(bytes, GIF87A) || startsWith(bytes, GIF89A)) return "gif";
  if (startsWith(bytes, RIFF) && startsWith(bytes, WEBP, 8)) return "webp";
  return null;
}

export function contentTypeFor(ext: ImageExt): ImageContentType {
  return IMAGE_TYPES[ext].contentType;
}

/**
 * Removes photo metadata (EXIF, XMP, IPTC, text chunks and comments) without
 * re-encoding the image, so the pixels are untouched. A JPEG's orientation is
 * kept, in a minimal EXIF block holding nothing else, so phone photos still
 * display the right way up. GIFs are returned as they are.
 *
 * Run it before hashing: an image's URL on the CDN is the hash of its bytes.
 */
export function stripMetadata(bytes: Uint8Array, ext: ImageExt): Uint8Array {
  switch (ext) {
    case "jpg":
      return stripJpeg(bytes);
    case "png":
      return stripPng(bytes);
    case "webp":
      return stripWebp(bytes);
    case "gif":
      return bytes;
  }
}

const concat = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
};
const ascii = (b: Uint8Array, i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n));

// --- JPEG -------------------------------------------------------------------

const APP0 = 0xe0;
const APP1 = 0xe1; // EXIF, XMP
const APP13 = 0xed; // Photoshop / IPTC
const COM = 0xfe;
const SOS = 0xda;

function stripJpeg(b: Uint8Array): Uint8Array {
  if (b[0] !== 0xff || b[1] !== 0xd8) return b;
  const kept: Uint8Array[] = [b.subarray(0, 2)];
  let orientation: number | null = null;
  let afterApp0 = 1; // where to put the new EXIF block: after SOI, or after APP0
  let removed = false;
  let i = 2;

  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return b; // not understood: leave the file alone
    const marker = b[i + 1]!;
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    if (marker === SOS) {
      kept.push(b.subarray(i)); // the image data, through to the end
      break;
    }
    const length = (b[i + 2]! << 8) | b[i + 3]!;
    const segment = b.subarray(i, i + 2 + length);
    if (marker === APP1 && ascii(b, i + 4, 6) === "Exif\0\0") {
      orientation ??= readOrientation(b.subarray(i + 10, i + 2 + length));
      removed = true;
    } else if (marker === APP1 || marker === APP13 || marker === COM) {
      removed = true;
    } else {
      kept.push(segment);
      if (marker === APP0 && kept.length === 2) afterApp0 = 2;
    }
    i += 2 + length;
  }

  if (!removed) return b;
  if (orientation !== null && orientation !== 1)
    kept.splice(afterApp0, 0, exifWithOrientation(orientation));
  return concat(kept);
}

/** Reads the Orientation tag (0x0112) from IFD0 of a TIFF block. */
function readOrientation(tiff: Uint8Array): number | null {
  if (tiff.length < 8) return null;
  const little = ascii(tiff, 0, 2) === "II";
  const u16 = (i: number) =>
    little ? tiff[i]! | (tiff[i + 1]! << 8) : (tiff[i]! << 8) | tiff[i + 1]!;
  const u32 = (i: number) =>
    little ? u16(i) + u16(i + 2) * 0x10000 : u16(i) * 0x10000 + u16(i + 2);
  const ifd = u32(4);
  if (ifd + 2 > tiff.length) return null;
  const count = u16(ifd);
  for (let n = 0; n < count; n++) {
    const entry = ifd + 2 + n * 12;
    if (entry + 12 > tiff.length) return null;
    if (u16(entry) === 0x0112) {
      const value = u16(entry + 8);
      return value >= 1 && value <= 8 ? value : null;
    }
  }
  return null;
}

/** An APP1 EXIF segment holding only the orientation. */
function exifWithOrientation(orientation: number): Uint8Array {
  // prettier-ignore
  return new Uint8Array([
    0xff, APP1, 0x00, 34,                       // marker, length 34
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00,         // "Exif\0\0"
    0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, // big-endian TIFF, IFD0 at 8
    0x00, 0x01,                                 // one entry
    0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, // Orientation, SHORT, count 1
    0x00, orientation, 0x00, 0x00,              // value
    0x00, 0x00, 0x00, 0x00,                     // no next IFD
  ]);
}

// --- PNG --------------------------------------------------------------------

const PNG_DROP = new Set(["tEXt", "zTXt", "iTXt", "eXIf", "tIME"]);

function stripPng(b: Uint8Array): Uint8Array {
  const kept: Uint8Array[] = [b.subarray(0, 8)];
  let removed = false;
  let i = 8;
  while (i + 12 <= b.length) {
    const length = ((b[i]! << 24) >>> 0) + (b[i + 1]! << 16) + (b[i + 2]! << 8) + b[i + 3]!;
    const type = ascii(b, i + 4, 4);
    const end = i + 12 + length;
    if (end > b.length) return b;
    if (PNG_DROP.has(type)) removed = true;
    else kept.push(b.subarray(i, end));
    i = end;
    if (type === "IEND") break;
  }
  if (i < b.length) kept.push(b.subarray(i)); // anything after IEND is kept as is
  return removed ? concat(kept) : b;
}

// --- WebP -------------------------------------------------------------------

const VP8X_EXIF = 0x08;
const VP8X_XMP = 0x04;

function stripWebp(b: Uint8Array): Uint8Array {
  if (b.length < 20 || ascii(b, 12, 4) !== "VP8X") return b; // simple WebP has no metadata
  const kept: Uint8Array[] = [];
  let removed = false;
  let i = 12;
  while (i + 8 <= b.length) {
    const size = b[i + 4]! | (b[i + 5]! << 8) | (b[i + 6]! << 16) | ((b[i + 7]! << 24) >>> 0);
    const end = i + 8 + size + (size % 2); // chunks are padded to an even length
    if (end > b.length) return b;
    const type = ascii(b, i, 4);
    if (type === "EXIF" || type === "XMP ") removed = true;
    else kept.push(b.subarray(i, end));
    i = end;
  }
  if (!removed) return b;

  const body = concat(kept);
  body[8] = body[8]! & ~(VP8X_EXIF | VP8X_XMP); // VP8X flags: no EXIF, no XMP
  const header = new Uint8Array(12);
  header.set(b.subarray(0, 4)); // "RIFF"
  const riffSize = body.length + 4;
  header.set(
    [riffSize & 0xff, (riffSize >> 8) & 0xff, (riffSize >> 16) & 0xff, (riffSize >>> 24) & 0xff],
    4,
  );
  header.set(b.subarray(8, 12), 8); // "WEBP"
  return concat([header, body]);
}
