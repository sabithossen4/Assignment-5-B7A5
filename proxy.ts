import { NextRequest, NextResponse } from "next/server";
import { session, upstream } from "./lib/server";
export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname,
    token = req.cookies.get(session)?.value;
  function login() {
    const url = new URL("/auth/login", req.url);
    url.searchParams.set("next", path);
    const r = NextResponse.redirect(url);
    r.cookies.delete(session);
    return r;
  }
  if (!token) return login();
  try {
    const r = await upstream("auth/me", token);
    if ([401, 403].includes(r.status)) return login();
    if (!r.ok) throw Error();
    const role = (await r.json()).data.role.toLowerCase();
    if (
      path.startsWith("/payment")
        ? role !== "customer"
        : path.split("/")[2] !== role
    )
      return NextResponse.redirect(new URL("/dashboard/" + role, req.url));
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/unavailable", req.url));
  }
}
export const config = { matcher: ["/dashboard/:path*", "/payment/:path*"] };
