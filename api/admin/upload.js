import { handleUpload } from "@vercel/blob/client";
import { json } from "../_lib/db.js";
import { guard } from "../_lib/auth.js";

const MB = 1024 * 1024;
const RULES = [
  { ext: /\.(jpe?g)$/i, types: ["image/jpeg"], max: 15 * MB },
  { ext: /\.png$/i, types: ["image/png"], max: 15 * MB },
  { ext: /\.webp$/i, types: ["image/webp"], max: 15 * MB },
  { ext: /\.gif$/i, types: ["image/gif"], max: 15 * MB },
  { ext: /\.pdf$/i, types: ["application/pdf"], max: 500 * MB },
  { ext: /\.mp4$/i, types: ["video/mp4"], max: 300 * MB }
];

export async function POST(request) {
  let body; try { body = await request.json(); } catch { return json({ error: "json" }, 400); }
  // Só o pedido de token vem do navegador (com sessão); não usamos o callback de conclusão.
  if (body?.type !== "blob.generate-client-token") return json({ error: "type" }, 400);
  const g = guard(request, { mutation: true }); if (g) return g;
  try {
    const result = await handleUpload({
      request, body,
      onBeforeGenerateToken: async pathname => {
        if (!/^[a-z0-9][a-z0-9._\/-]{0,180}$/i.test(pathname) || pathname.includes("..")) throw new Error("Nome de arquivo inválido.");
        const rule = RULES.find(r => r.ext.test(pathname));
        if (!rule) throw new Error("Tipo de arquivo não permitido (use JPG, PNG, WebP, GIF, PDF ou MP4).");
        return { allowedContentTypes: rule.types, maximumSizeInBytes: rule.max, addRandomSuffix: true };
      }
    });
    return json(result);
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
