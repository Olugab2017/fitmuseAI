import { put, get } from "@vercel/blob"
import { nanoid } from "nanoid"

/**
 * Uploads an image to the PRIVATE blob store and returns its pathname.
 * Private blobs are not publicly accessible — serve them via /api/file.
 */
export async function uploadImage(
  data: Buffer | File,
  opts: { prefix: string; contentType?: string },
): Promise<string> {
  const ext = opts.contentType?.includes("png") ? "png" : "jpg"
  const key = `${opts.prefix}/${nanoid(16)}.${ext}`
  const blob = await put(key, data, {
    access: "private",
    contentType: opts.contentType ?? "image/jpeg",
    addRandomSuffix: false,
  })
  return blob.pathname
}

export async function uploadDataUrl(dataUrl: string, prefix: string): Promise<string> {
  const match = dataUrl.match(/^data:(.+?);base64,(.*)$/)
  if (!match) throw new Error("Invalid data URL")
  const contentType = match[1]
  const buffer = Buffer.from(match[2], "base64")
  return uploadImage(buffer, { prefix, contentType })
}

/**
 * Reads a private blob by pathname and returns its raw bytes + content type.
 * Used for feeding image data to AI models (which cannot fetch private blob URLs).
 */
export async function readBlobBytes(pathname: string): Promise<{ data: Uint8Array; contentType: string }> {
  const result = await get(pathname, { access: "private" })
  if (!result || result.statusCode !== 200) throw new Error(`Blob not found: ${pathname}`)
  const buf = new Uint8Array(await new Response(result.stream).arrayBuffer())
  return { data: buf, contentType: result.blob.contentType ?? "image/jpeg" }
}

/**
 * Resolves an image reference to raw bytes for feeding to AI models.
 * Handles: private blob pathnames, absolute http(s) URLs, and local /public paths.
 */
export async function readImageInput(
  ref: string,
  origin?: string,
): Promise<{ data: Uint8Array; mediaType: string }> {
  // Absolute URL (e.g. seeded product image hosted publicly, or a local /public path)
  if (ref.startsWith("http://") || ref.startsWith("https://") || ref.startsWith("/")) {
    const url = ref.startsWith("/") && origin ? new URL(ref, origin).toString() : ref
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Failed to fetch image: ${ref}`)
    const data = new Uint8Array(await res.arrayBuffer())
    const mediaType = res.headers.get("content-type") ?? "image/jpeg"
    return { data, mediaType }
  }
  // Private blob pathname
  const { data, contentType } = await readBlobBytes(ref)
  return { data, mediaType: contentType }
}

/**
 * Returns the readable stream + metadata for a private blob, for serving to
 * authenticated users via a delivery route. Returns null when not found.
 */
export async function getBlobStream(pathname: string, ifNoneMatch?: string) {
  return get(pathname, { access: "private", ifNoneMatch })
}

