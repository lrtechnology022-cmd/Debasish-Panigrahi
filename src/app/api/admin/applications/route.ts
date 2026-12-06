import { NextResponse } from "next/server";
import { handle, requireAdmin } from "@/lib/auth";
import { listApps, listCards } from "@/lib/db";

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  const [apps, cards] = await Promise.all([listApps(), listCards()]);
  return NextResponse.json({ apps: apps.filter((a) => a.status !== "hidden"), cards });
});
