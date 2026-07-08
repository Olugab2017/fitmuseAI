import { type NextRequest, NextResponse } from "next/server"
import { getBlobStream } from "@/lib/blob"
import { getCurrentUser } from "@/lib/auth"

// Serves private blob images to authenticated users.
export async function GET(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const pathname = req.nextUrl.searchParams.get("pathname")
  if (!pathname) return NextResponse.json({ error: "Missing pathname" }, { status: 400 })

  // Private blobs are stored as "<type>/<userId>/<file>". Only the owner may read them.
  if (!pathname.split("/").includes(String(user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const result = await getBlobStream(pathname, req.headers.get("if-none-match") ?? undefined)
    if (!result) return new NextResponse("Not found", { status: 404 })

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: { ETag: result.blob.etag, "Cache-Control": "private, no-cache" },
      })
    }

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType ?? "image/jpeg",
        ETag: result.blob.etag,
        "Cache-Control": "private, no-cache",
      },
    })
  } catch (err) {
    console.log("[v0] file serve error:", (err as Error).message)
    return NextResponse.json({ error: "Failed to serve file" }, { status: 500 })
  }
}
