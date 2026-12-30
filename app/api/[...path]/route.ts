import { NextRequest, NextResponse } from "next/server";
import { session, upstream } from "@/lib/server";
async function handle(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const segments = (await params).path;
  const path = segments.join("/");
  const fail = (message: string, status = 400) =>
    NextResponse.json({ success: false, message }, { status });
  if (segments.some((p) => !/^[\w-]+$/.test(p))) return fail("Invalid request");
  if (
    req.method !== "GET" &&
    ((req.headers.get("origin") !==
      req.nextUrl.protocol + "//" + req.headers.get("host") &&
      req.headers.get("origin") !== "https://" + req.headers.get("host")) ||
      req.headers.get("x-fixit") !== "1")
  )
    return fail("Request origin rejected", 403);
  try {
    if (path === "logout" && req.method === "POST") {
      const res = NextResponse.json({ success: true });
      res.cookies.delete(session);
      return res;
    }
    const token = req.cookies.get(session)?.value;
    if (path === "auth/me" && !token)
      return NextResponse.json({ success: true, data: null });
    const r = await upstream(
      path + req.nextUrl.search,
      token,
      req.method,
      req.method === "GET" ? undefined : await req.text(),
    );
    const json = await r.json();
    if (r.status >= 500)
      return fail(
        "The service is temporarily unavailable. Please try again.",
        r.status,
      );
    const login = path.toLowerCase() === "auth/login" && json.success;
    const res = NextResponse.json(
      login ? { success: true, data: { role: json.data.role } } : json,
      { status: r.status, headers: { "Cache-Control": "no-store" } },
    );
    if (login)
      res.cookies.set(session, json.data.token, {
        httpOnly: true,
        sameSite: "lax",
        secure:
          req.nextUrl.protocol === "https:" ||
          req.headers.get("origin")?.startsWith("https:"),
        path: "/",
        maxAge: 7200,
      });
    else if (path === "auth/me" && [401, 403].includes(r.status))
      res.cookies.delete(session);
    return res;
  } catch {
    return fail("Unable to reach FixItNow. Try again shortly.", 503);
  }
}
export { handle as GET, handle as POST, handle as PATCH, handle as PUT };
