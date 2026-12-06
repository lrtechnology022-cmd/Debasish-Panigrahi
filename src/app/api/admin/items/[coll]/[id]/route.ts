import { NextResponse } from "next/server";
import { handle, HttpError, readJson, requireAdmin } from "@/lib/auth";
import { COLLECTIONS, deleteMedia, updateContent } from "@/lib/db";
import { clean } from "@/lib/items";
import type { Collection } from "@/lib/types";

type Ctx = { params: Promise<{ coll: string; id: string }> };
type Item = { id: string; asset?: string; ts: number };

async function target(ctx: Ctx) {
  const { coll, id } = await ctx.params;
  if (!COLLECTIONS.includes(coll as Collection)) throw new HttpError(404, "Unknown list.");
  return { coll: coll as Collection, id };
}

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  await requireAdmin(req);
  const { coll, id } = await target(ctx);
  const body = await readJson<Record<string, unknown>>(req);
  let old = "";
  const c = await updateContent((c) => {
    const list = c[coll] as Item[];
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) throw new HttpError(404, "Item not found.");
    const next = { ...clean(coll, { ...body, asset: body.asset || list[i].asset }), id, ts: list[i].ts } as Item;
    if (list[i].asset && list[i].asset !== next.asset) old = list[i].asset!;
    list[i] = next;
  });
  if (old) await deleteMedia(old);
  return NextResponse.json(c);
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  await requireAdmin(req);
  const { coll, id } = await target(ctx);
  let old = "";
  const c = await updateContent((c) => {
    const list = c[coll] as Item[];
    old = list.find((x) => x.id === id)?.asset ?? "";
    (c as unknown as Record<string, Item[]>)[coll] = list.filter((x) => x.id !== id);
  });
  if (old) await deleteMedia(old);
  return NextResponse.json(c);
});
