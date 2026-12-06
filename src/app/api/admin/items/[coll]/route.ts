import { NextResponse } from "next/server";
import { handle, HttpError, readJson, requireAdmin } from "@/lib/auth";
import { COLLECTIONS, rid, updateContent } from "@/lib/db";
import { clean } from "@/lib/items";
import type { Collection } from "@/lib/types";

/** Adds an item to press, slides, gallery or timeline. */
export const POST = handle(async (req: Request, { params }: { params: Promise<{ coll: string }> }) => {
  await requireAdmin(req);
  const coll = (await params).coll as Collection;
  if (!COLLECTIONS.includes(coll)) throw new HttpError(404, "Unknown list.");
  const body = await readJson<Record<string, unknown>>(req);
  const c = await updateContent((c) => {
    if (coll === "slides" && c.slides.length >= 5) throw new HttpError(400, "The slider holds 5 photos. Delete one first.");
    const item = { ...clean(coll, body), id: rid(), ts: Date.now() };
    (c[coll] as unknown[]).unshift(item);
  });
  return NextResponse.json(c);
});
