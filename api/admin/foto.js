import { put } from "@vercel/blob";
import { json } from "../_lib/db.js";
import { guard } from "../_lib/auth.js";

/* Envio de foto pelo próprio site (mesmo domínio): o painel já reduz a foto no navegador,
   então ela chega aqui pequena. Mais confiável no celular do que o envio direto ao armazenamento. */
const MAX = 4 * 1024 * 1024;
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

export async function POST(request) {
  const g = guard(request, { mutation: true }); if (g) return g;
  const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!TYPES[type]) return json({ error: "Tipo de imagem não permitido." }, 400);
  const folder = (request.headers.get("x-folder") || "geral").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40) || "geral";
  const base = decodeURIComponent(request.headers.get("x-filename") || "foto").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/\.[a-z0-9]{2,5}$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "foto";
  const buf = Buffer.from(await request.arrayBuffer());
  if (!buf.length) return json({ error: "Arquivo vazio." }, 400);
  if (buf.length > MAX) return json({ error: "Foto grande demais." }, 413);
  try {
    const r = await put(`${folder}/${base}.${TYPES[type]}`, buf, { access: "public", contentType: type, addRandomSuffix: true });
    return json({ url: r.url });
  } catch (e) {
    console.error("foto", e.message);
    return json({ error: "Falha ao gravar a foto. Tente de novo." }, 500);
  }
}
