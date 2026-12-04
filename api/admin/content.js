import { sql, json, SECTIONS } from "../_lib/db.js";
import { guard } from "../_lib/auth.js";

const MAX_BYTES = 3 * 1024 * 1024;

export async function GET(request) {
  const g = guard(request); if (g) return g;
  const rows = await sql`select section, data, updated_at from site_content`;
  return json({ sections: Object.fromEntries(rows.map(r => [r.section, r.data])), updated: Object.fromEntries(rows.map(r => [r.section, r.updated_at])), allowed: SECTIONS });
}

export async function PUT(request) {
  const g = guard(request, { mutation: true }); if (g) return g;
  const text = await request.text();
  if (text.length > MAX_BYTES) return json({ error: "too_big" }, 413);
  let body; try { body = JSON.parse(text); } catch { return json({ error: "json" }, 400); }
  const { section, data } = body || {};
  if (!SECTIONS.includes(section)) return json({ error: "section" }, 400);
  if (data == null || typeof data !== "object") return json({ error: "data" }, 400);
  const r = await sql`insert into site_content (section, data, updated_at) values (${section}, ${JSON.stringify(data)}::jsonb, now())
    on conflict (section) do update set data = excluded.data, updated_at = now() returning updated_at`;
  return json({ ok: true, updated_at: r[0].updated_at });
}
