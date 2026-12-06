import { getMedia } from "@/lib/db";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!/^[a-z0-9]+\.(jpg|png|webp)$/.test(key)) return new Response("Not found", { status: 404 });
  const data = await getMedia(key);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(data, {
    headers: { "Content-Type": TYPES[key.split(".").pop()!], "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
