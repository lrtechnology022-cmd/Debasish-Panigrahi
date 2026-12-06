import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { handle, HttpError, readJson, requireAdmin } from "@/lib/auth";
import { listApps, listCards, updateApps, updateCards } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

/** action: "done" | "new" | "hide" | "card" (issue volunteer card) | "revoke" */
export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const { action } = await readJson<{ action?: string }>(req);
  const app = (await listApps()).find((a) => a.id === id);
  if (!app) throw new HttpError(404, "Application not found.");
  if (action === "done" || action === "new" || action === "hide") {
    const status = action === "hide" ? "hidden" : action;
    await updateApps((l) => l.map((a) => (a.id === id ? { ...a, status } : a)));
  } else if (action === "card") {
    await updateCards((l) => {
      if (l.some((c) => c.id === id)) return l;
      let no = "";
      do no = `TKF-${randomInt(100000, 1000000)}`; while (l.some((c) => c.no === no));
      const issued = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
      return [{ id, no, name: app.name, role: app.role, area: app.place, phone: app.phone, issued, ts: Date.now() }, ...l];
    });
  } else if (action === "revoke") {
    await updateCards((l) => l.filter((c) => c.id !== id));
  } else throw new HttpError(400, "Unknown action.");
  const [apps, cards] = await Promise.all([listApps(), listCards()]);
  return NextResponse.json({ apps: apps.filter((a) => a.status !== "hidden"), cards });
});
