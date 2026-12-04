import { NextResponse, type NextRequest } from "next/server";

/** Sends people who never signed in straight to the sign-in screen. The session itself is checked in lib/session.ts. */
export function proxy(request: NextRequest) {
  if (!request.cookies.has("session")) return NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: "/((?!login|_next/static|_next/image|favicon.ico).*)" };
