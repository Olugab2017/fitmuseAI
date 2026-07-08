/**
 * Resolves a stored image reference to a browser-displayable URL.
 * - Local public paths ("/products/x.png") and absolute URLs pass through.
 * - Private blob pathnames ("selfies/123/abc.jpg") are served via the auth'd /api/file route.
 * - Data URLs pass through unchanged.
 */
export function imageSrc(ref?: string | null): string {
  if (!ref) return "/placeholder.svg"
  if (ref.startsWith("/") || ref.startsWith("http") || ref.startsWith("data:")) return ref
  return `/api/file?pathname=${encodeURIComponent(ref)}`
}
