import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, sessionToken } from "./lib/auth";

// Next 16 "proxy" (formerly middleware). On Next 15, rename this file to
// middleware.ts and the function to `middleware`.
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/login")) return NextResponse.next();

  const token = await sessionToken();
  if (token && req.cookies.get(COOKIE)?.value === token) return NextResponse.next();

  if (req.nextUrl.pathname.startsWith("/api")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
