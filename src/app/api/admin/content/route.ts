import { NextResponse } from "next/server";
import { getCred, handle, hashPassword, HttpError, readJson, requireAdmin, saveCred, str, url, verifyPassword } from "@/lib/auth";
import { deleteMedia, getContent, updateContent } from "@/lib/db";
import { TEXT_DEFAULTS } from "@/lib/texts";

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  return NextResponse.json(await getContent());
});

/** Saves site details, logo, banner switch, website text, or the admin password. */
export const PUT = handle(async (req: Request) => {
  await requireAdmin(req);
  const b = await readJson<Record<string, unknown>>(req);
  if (b.password) {
    const cred = (await getCred())!;
    if (!(await verifyPassword(String(b.current ?? ""), cred.hash))) throw new HttpError(400, "Current password is wrong.");
    const pw = String(b.password);
    if (pw.length < 8 || pw.length > 100) throw new HttpError(400, "New password needs at least 8 characters.");
    await saveCred({ ...cred, hash: await hashPassword(pw), v: cred.v + 1 });
    return NextResponse.json({ ok: true, relogin: true });
  }
  let oldLogo = "";
  const c = await updateContent((c) => {
    const s = b.settings as Record<string, unknown> | undefined;
    if (s) {
      if ("about" in s) c.settings.about = str(s.about, 4000);
      for (const k of ["wa", "fb", "ig", "yt"] as const) if (k in s) c.settings[k] = url(s[k]);
      if ("email" in s) c.settings.email = str(s.email, 120);
      if ("phone" in s) c.settings.phone = str(s.phone, 30);
      if ("hideBanner" in s) c.settings.hideBanner = !!s.hideBanner;
      if ("logo" in s) {
        const l = str(s.logo, 80);
        if (l && !/^[a-z0-9]+\.(jpg|png|webp)$/.test(l)) throw new HttpError(400, "Bad logo.");
        oldLogo = c.settings.logo !== l ? c.settings.logo : "";
        c.settings.logo = l;
      }
    }
    if (b.texts && typeof b.texts === "object") {
      const t: Record<string, string> = {};
      for (const [k, v] of Object.entries(b.texts as Record<string, unknown>)) {
        if (k in TEXT_DEFAULTS && typeof v === "string" && v.trim() && v !== TEXT_DEFAULTS[k]) t[k] = v.slice(0, 600);
      }
      c.texts = t;
    }
  });
  if (oldLogo) await deleteMedia(oldLogo);
  return NextResponse.json(c);
});
