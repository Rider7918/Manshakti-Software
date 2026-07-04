import { NextRequest, NextResponse } from "next/server"
import { verifyAuthToken, TOKEN_COOKIE } from "@/lib/auth"

const PUBLIC_PATHS = ["/login", "/api/login", "/api/logout"]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (PUBLIC_PATHS.some((path) => pathname === path)) {
    return NextResponse.next()
  }

  const token = request.cookies.get(TOKEN_COOKIE)?.value
  const user = token ? await verifyAuthToken(token) : null

  if (!user) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("from", pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
