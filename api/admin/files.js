import { list, del } from "@vercel/blob";
import { json } from "../_lib/db.js";
import { guard } from "../_lib/auth.js";

export async function GET(request) {
  const g = guard(request); if (g) return g;
  const u = new URL(request.url);
  const r = await list({ limit: 1000, cursor: u.searchParams.get("cursor") || undefined, prefix: u.searchParams.get("prefix") || undefined });
  return json({ blobs: r.blobs.map(b => ({ url: b.url, downloadUrl: b.downloadUrl, pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt })), cursor: r.cursor, hasMore: r.hasMore });
}

export async function DELETE(request) {
  const g = guard(request, { mutation: true }); if (g) return g;
  let url = ""; try { url = String((await request.json()).url || ""); } catch {}
  let host = ""; try { host = new URL(url).hostname; } catch {}
  if (!host.endsWith(".blob.vercel-storage.com")) return json({ error: "url" }, 400);
  await del(url);
  return json({ ok: true });
}
