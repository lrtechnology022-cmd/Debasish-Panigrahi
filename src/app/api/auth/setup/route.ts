import { NextResponse } from "next/server";
import { cookieOptions, createToken, getCred, handle, hashPassword, HttpError, rateLimit, readJson, saveCred, sameOrigin, SESSION_COOKIE, str } from "@/lib/auth";

/** First-time setup: creates the admin ID and password. Allowed only while none exists. */
export const POST = handle(async (req: Request) => {
  sameOrigin(req);
  rateLimit(req, "setup", 10, 15 * 60e3);
  if (await getCred()) throw new HttpError(409, "The admin login already exists. Please log in.");
  const b = await readJson<{ id?: string; password?: string; code?: string }>(req);
  const need = process.env.ADMIN_SETUP_CODE;
  if (need && b.code !== need) throw new HttpError(403, "Wrong setup code.");
  const id = str(b.id, 40).toLowerCase(), pw = typeof b.password === "string" ? b.password : "";
  if (id.length < 4) throw new HttpError(400, "Admin ID needs at least 4 characters.");
  if (pw.length < 8 || pw.length > 100) throw new HttpError(400, "Password needs at least 8 characters.");
  const cred = { id, hash: await hashPassword(pw), v: 1 };
  await saveCred(cred);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createToken(cred), cookieOptions());
  return res;
});

export const GET = handle(async () => NextResponse.json({ setup: !(await getCred()), needCode: !!process.env.ADMIN_SETUP_CODE }));
