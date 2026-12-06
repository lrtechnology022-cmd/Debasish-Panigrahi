import { NextResponse } from "next/server";
import { cookieOptions, createToken, getCred, handle, HttpError, rateLimit, readJson, sameOrigin, SESSION_COOKIE, str, verifyPassword } from "@/lib/auth";

export const POST = handle(async (req: Request) => {
  sameOrigin(req);
  rateLimit(req, "login", 8, 15 * 60e3);
  const b = await readJson<{ id?: string; password?: string }>(req);
  const cred = await getCred();
  const ok = !!cred && str(b.id, 40).toLowerCase() === cred.id && (await verifyPassword(String(b.password ?? ""), cred.hash));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    throw new HttpError(401, "Wrong ID or password.");
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createToken(cred!), cookieOptions());
  return res;
});
