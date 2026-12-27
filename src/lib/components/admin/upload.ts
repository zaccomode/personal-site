export const IMAGE_ACCEPT = "image/png,image/jpeg,image/gif,image/webp";

/** Uploads an image to the CDN through the signed-in area. Returns its URL. */
export async function uploadImage(file: File): Promise<string> {
  const response = await fetch(`/admin/api/images?filename=${encodeURIComponent(file.name)}`, {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? "The image couldn't be uploaded. Try again.");
  }
  return ((await response.json()) as { url: string }).url;
}
