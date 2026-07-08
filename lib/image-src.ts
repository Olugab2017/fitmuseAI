/**
 * Converts a stored image reference into a renderable URL.
 *
 * Private blob pathnames are served through the authenticated /api/file route.
 * Public assets (product images under /public) and absolute URLs pass through.
 */
export function imageSrc(ref: string | null | undefined): string {
  if (!ref) return "/placeholder.svg"
  if (ref.startsWith("http") || ref.startsWith("/") || ref.startsWith("data:")) {
    return ref
  }
  return `/api/file?pathname=${encodeURIComponent(ref)}`
}
