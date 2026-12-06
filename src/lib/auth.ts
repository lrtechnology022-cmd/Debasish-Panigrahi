import "server-only";
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { storage } from "./storage";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
export const SESSION_COOKIE = "dp_admin";
const SESSION_DAYS = 7;
const CRED_KEY = "config/admin.json";

export interface AdminCred {
  id: string;
  hash: string;
  v: number; // bumps on password change: signs out old sessions
}

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(pw, salt, 64)).toString("hex")}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [s, h] = stored.split(":");
  if (!s || !h) return false;
  const expected = Buffer.from(h, "hex");
  return timingSafeEqual(expected, await scrypt(pw, Buffer.from(s, "hex"), expected.length));
}

export const getCred = () => storage().getJSON<AdminCred>(CRED_KEY);
export const saveCred = (c: AdminCred) => storage().setJSON(CRED_KEY, c);

let secretPromise: Promise<string> | null = null;
function getSecret() {
  if (process.env.AUTH_SECRET) return Promise.resolve(process.env.AUTH_SECRET);
  secretPromise ??= (async () => {
    const key = "config/auth-secret.json";
    const saved = await storage().getJSON<{ secret: string }>(key);
    if (saved?.secret) return saved.secret;
    const secret = randomBytes(32).toString("hex");
    await storage().setJSON(key, { secret });
    return secret;
  })().catch((e) => {
    secretPromise = null;
    throw e;
  });
  return secretPromise;
}
const sign = async (d: string) => createHmac("sha256", await getSecret()).update(d).digest("base64url");

export async function createToken(c: AdminCred) {
  const data = Buffer.from(JSON.stringify({ id: c.id, v: c.v, exp: Date.now() + SESSION_DAYS * 864e5 })).toString("base64url");
  return `${data}.${await sign(data)}`;
}

export function cookieOptions() {
  return { httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86400 };
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;
  const [data, sig] = token.split(".");
  if (!data || !sig) return false;
  const a = Buffer.from(await sign(data)), b = Buffer.from(sig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const p = JSON.parse(Buffer.from(data, "base64url").toString()) as { id: string; v: number; exp: number };
    if (p.exp < Date.now()) return false;
    const c = await getCred();
    return !!c && c.id === p.id && c.v === p.v;
  } catch {
    return false;
  }
}

/* ---------- route helpers ---------- */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (new URL(origin).host !== host) throw new HttpError(403, "Cross-site request blocked.");
}

export async function requireAdmin(req: Request) {
  if (req.method !== "GET") sameOrigin(req);
  if (!(await isAdmin())) throw new HttpError(401, "Please log in again.");
}

export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Something went wrong on the server." }, { status: 500 });
    }
  };
}

export async function readJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, "Invalid request.");
  }
}

/** Very small per-IP limiter for public forms and login (single Cloud Run instance). */
const hits = ((globalThis as unknown as { __dpHits?: Map<string, number[]> }).__dpHits ??= new Map<string, number[]>());
export function rateLimit(req: Request, bucket: string, max: number, windowMs: number) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const key = bucket + ":" + ip, now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
}

export const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const url = (v: unknown) => {
  const s = str(v, 500);
  return /^https?:\/\//i.test(s) ? s : "";
};
