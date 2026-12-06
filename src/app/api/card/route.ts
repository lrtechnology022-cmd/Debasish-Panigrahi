import { NextResponse } from "next/server";
import { handle, HttpError, rateLimit, str } from "@/lib/auth";
import { listCards } from "@/lib/db";

/** Volunteer looks up their own card with card number + registered phone. */
export const GET = handle(async (req: Request) => {
  rateLimit(req, "card", 20, 15 * 60e3);
  const u = new URL(req.url);
  const no = str(u.searchParams.get("no"), 30).toUpperCase().replace(/\s/g, "");
  const ph = str(u.searchParams.get("phone"), 20).replace(/\D/g, "").slice(-10);
  if (!no || ph.length !== 10) throw new HttpError(400, "Enter your card number and 10-digit phone number.");
  const card = (await listCards()).find((c) => c.no === no && c.phone.replace(/\D/g, "").slice(-10) === ph);
  if (!card) throw new HttpError(404, "No card found with these details.");
  const { phone: _p, id: _i, ...pub } = card;
  return NextResponse.json(pub);
});
