import { NextResponse } from "next/server";
import { handle, HttpError, requireAdmin } from "@/lib/auth";
import { rid, saveMedia } from "@/lib/db";

const MAX = 8 * 1024 * 1024;

/** Stores one image (the admin page shrinks photos before sending). Returns its media key. */
export const POST = handle(async (req: Request) => {
  await requireAdmin(req);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No file.");
  if (file.size > MAX) throw new HttpError(400, "Photo is too large (8 MB max).");
  const buf = await file.arrayBuffer();
  const b = new Uint8Array(buf.slice(0, 12));
  const ext =
    b[0] === 0xff && b[1] === 0xd8 ? "jpg"
    : b[0] === 0x89 && b[1] === 0x50 ? "png"
    : b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 ? "webp"
    : "";
  if (!ext) throw new HttpError(400, "Please upload a JPG, PNG or WebP photo.");
  const key = `${rid()}.${ext}`;
  await saveMedia(key, buf);
  return NextResponse.json({ key });
});
