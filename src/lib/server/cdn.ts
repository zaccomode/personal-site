import { env } from "cloudflare:workers";
import {
  type ImageExt,
  MAX_IMAGE_BYTES,
  contentTypeFor,
  detectImageType,
  stripMetadata,
} from "./images.ts";

/** An upload that didn't work, with a message for the owner. */
export class UploadError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * Stores an image on the CDN and returns its permanent URL, ending in
 * `#WIDTHxHEIGHT`. Photo metadata, such as where it was taken, is removed first.
 */
export async function uploadImage(original: Uint8Array, filename: string): Promise<string> {
  const token = (env as { CDN_TOKEN?: string }).CDN_TOKEN;
  if (!token) throw new UploadError(503, "Image uploads aren't set up: CDN_TOKEN is missing.");

  const ext: ImageExt | null = detectImageType(original);
  if (!ext) throw new UploadError(415, "Only PNG, JPEG, GIF and WebP images can be uploaded.");
  if (original.length > MAX_IMAGE_BYTES) {
    throw new UploadError(413, "Images can be up to 10 MB.");
  }

  const bytes = new Uint8Array(stripMetadata(original, ext));
  const sha256 = toHex(await crypto.subtle.digest("SHA-256", bytes));
  const query = new URLSearchParams({
    bucket: env.CDN_BUCKET,
    create: "true",
    filename: filename.slice(0, 255),
  });
  const response = await fetch(`${env.CDN_API}/images/${sha256}?${query}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": contentTypeFor(ext) },
    body: bytes,
  });
  if (!response.ok) {
    console.error("CDN upload failed", response.status, await response.text());
    throw new UploadError(502, `The CDN refused the image (${response.status}).`);
  }
  const { url, width, height } = await response.json<{
    url: string;
    width: number | null;
    height: number | null;
  }>();
  return width && height ? `${url}#${width}x${height}` : url;
}
