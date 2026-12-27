import { UploadError, uploadImage } from "#lib/server/cdn.ts";
import { MAX_IMAGE_BYTES } from "#lib/server/images.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request, url }) => {
  try {
    // Checked before reading the body, so a huge file isn't held in memory.
    if (Number(request.headers.get("Content-Length")) > MAX_IMAGE_BYTES) {
      throw new UploadError(413, "Images can be up to 10 MB.");
    }
    const bytes = new Uint8Array(await request.arrayBuffer());
    const filename = url.searchParams.get("filename") || "image";
    return Response.json({ url: await uploadImage(bytes, filename) });
  } catch (cause) {
    if (cause instanceof UploadError) {
      return Response.json({ message: cause.message }, { status: cause.status });
    }
    throw cause;
  }
};
