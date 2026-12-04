import { sql, json } from "./_lib/db.js";

/* Conteúdo público: seções gravadas pelo painel. O site usa os dados estáticos quando falta alguma. */
export async function GET() {
  try {
    const rows = await sql`select section, data, updated_at from site_content`;
    const sections = {}; let updated = null;
    for (const r of rows) { sections[r.section] = r.data; if (!updated || r.updated_at > updated) updated = r.updated_at; }
    return json({ sections, updated }, 200, { "cache-control": "public, max-age=0, s-maxage=15, stale-while-revalidate=300" });
  } catch (e) {
    console.error("content", e.message);
    return json({ sections: {}, error: "db" }, 200, { "cache-control": "no-store" });
  }
}
