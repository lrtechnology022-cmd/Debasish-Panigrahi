import "server-only";
import { HttpError, str, url } from "./auth";
import type { Collection } from "./types";

const asset = (v: unknown) => {
  const a = str(v, 80);
  if (a && !/^[a-z0-9]+\.(jpg|png|webp)$/.test(a)) throw new HttpError(400, "Bad photo.");
  return a;
};

/** Validates the fields of a press, slide, gallery or journey item. */
export function clean(coll: Collection, b: Record<string, unknown>) {
  if (coll === "press") {
    const kind = b.kind === "clip" ? "clip" : "video";
    const out = { kind, title: str(b.title, 200), outlet: str(b.outlet, 100), date: str(b.date, 40), url: url(b.url), asset: asset(b.asset) };
    if (!out.title) throw new HttpError(400, "Add a title.");
    if (!out.url && !out.asset) throw new HttpError(400, "Add a link or a clipping photo.");
    return out;
  }
  if (coll === "timeline") {
    const out = { year: str(b.year, 30), title: str(b.title, 150), text: str(b.text, 1200), asset: asset(b.asset) };
    if (!out.year || !out.title) throw new HttpError(400, "Add a year and a title.");
    return out;
  }
  const out = { caption: str(b.caption, 200), asset: asset(b.asset) };
  if (!out.asset) throw new HttpError(400, "Add a photo.");
  return out;
}
