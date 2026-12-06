import { NextResponse } from "next/server";
import { handle, HttpError, rateLimit, readJson, sameOrigin, str } from "@/lib/auth";
import { rid, updateApps } from "@/lib/db";
import { ROLES } from "@/lib/texts";

/** Public "Join with Me" form (also used by the chat assistant's call-back request). */
export const POST = handle(async (req: Request) => {
  sameOrigin(req);
  const b = await readJson<Record<string, unknown>>(req);
  if (str(b.hp)) return NextResponse.json({ ok: true }); // bot trap
  rateLimit(req, "join", 6, 60 * 60e3);
  const phone = str(b.phone, 20).replace(/[^\d+]/g, "");
  const app = {
    id: rid(),
    name: str(b.name, 80),
    phone,
    email: str(b.email, 80),
    place: str(b.place, 80),
    role: ROLES.includes(str(b.role, 60)) ? str(b.role, 60) : str(b.role, 60) === "Call back request" ? "Call back request" : "Other",
    why: str(b.why, 600),
    ts: Date.now(),
    status: "new" as const,
  };
  if (app.name.length < 2) throw new HttpError(400, "Please enter your name.");
  if (phone.replace(/\D/g, "").length < 10) throw new HttpError(400, "Please enter a valid phone number.");
  if (app.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.email)) throw new HttpError(400, "Please check your email.");
  await updateApps((list) => [app, ...list].slice(0, 5000));
  return NextResponse.json({ ok: true });
});
