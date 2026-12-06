import "server-only";
import { randomBytes } from "node:crypto";
import { storage } from "./storage";
import { DEFAULT_ABOUT } from "./texts";
import type { Application, Collection, Content, Settings, VolunteerCard } from "./types";

const K = {
  content: "db/content.json",
  apps: "db/applications.json",
  cards: "db/cards.json",
};

export const rid = () => Date.now().toString(36) + randomBytes(4).toString("hex");

/** Serialises read-modify-write updates of one document inside this server instance (Cloud Run runs max 1). */
const gl = globalThis as unknown as { __dpLocks?: Map<string, Promise<unknown>> };
const locks = (gl.__dpLocks ??= new Map<string, Promise<unknown>>());
function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const run = (locks.get(key) ?? Promise.resolve()).then(fn, fn);
  locks.set(key, run.catch(() => undefined));
  return run;
}

export const DEFAULT_SETTINGS: Settings = {
  about: DEFAULT_ABOUT,
  wa: "",
  email: "",
  phone: "",
  fb: "",
  ig: "",
  yt: "",
  logo: "",
  hideBanner: false,
};

/* ---------- content (small, read on every page view, cached in memory) ---------- */
// Shared on globalThis: Next bundles pages and route handlers separately, and they must see the same cache.
const g = globalThis as unknown as { __dpContent?: { at: number; data: Content } | null };
const cacheGet = () => g.__dpContent ?? null;
const cacheSet = (v: { at: number; data: Content } | null) => (g.__dpContent = v);

export async function getContent(): Promise<Content> {
  const cache = cacheGet();
  if (cache && Date.now() - cache.at < 30_000) return cache.data;
  const c = (await storage().getJSON<Partial<Content>>(K.content)) ?? {};
  const data: Content = {
    settings: { ...DEFAULT_SETTINGS, ...(c.settings ?? {}) },
    texts: c.texts ?? {},
    press: c.press ?? [],
    slides: c.slides ?? [],
    gallery: c.gallery ?? [],
    timeline: c.timeline ?? [],
  };
  cacheSet({ at: Date.now(), data });
  return data;
}

export function updateContent(fn: (c: Content) => Content | void): Promise<Content> {
  return withLock(K.content, async () => {
    cacheSet(null);
    const cur = structuredClone(await getContent());
    const next = fn(cur) ?? cur;
    await storage().setJSON(K.content, next);
    cacheSet({ at: Date.now(), data: next });
    return next;
  });
}

export const COLLECTIONS: Collection[] = ["press", "slides", "gallery", "timeline"];

/* ---------- applications and volunteer cards ---------- */
export async function listApps() {
  return (await storage().getJSON<Application[]>(K.apps)) ?? [];
}
export function updateApps(fn: (a: Application[]) => Application[]) {
  return withLock(K.apps, async () => {
    const next = fn(await listApps());
    await storage().setJSON(K.apps, next);
    return next;
  });
}
export async function listCards() {
  return (await storage().getJSON<VolunteerCard[]>(K.cards)) ?? [];
}
export function updateCards(fn: (a: VolunteerCard[]) => VolunteerCard[]) {
  return withLock(K.cards, async () => {
    const next = fn(await listCards());
    await storage().setJSON(K.cards, next);
    return next;
  });
}

/* ---------- media ---------- */
export async function saveMedia(key: string, data: ArrayBuffer) {
  await storage().setBytes(`media/${key}`, data);
}
export async function getMedia(key: string) {
  return storage().getBytes(`media/${key}`);
}
export async function deleteMedia(key: string) {
  if (key) await storage().delete(`media/${key}`).catch(() => undefined);
}
