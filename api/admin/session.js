import { json } from "../_lib/db.js";
import { verifyPassword, sessionCookie, clearCookie, isAuthed, sameOrigin, clientIp, tooManyAttempts, recordAttempt } from "../_lib/auth.js";

export function GET(request) { return json({ authed: isAuthed(request) }); }

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const ip = clientIp(request);
  if (await tooManyAttempts(ip)) return json({ error: "rate", message: "Muitas tentativas. Aguarde 15 minutos." }, 429, { "retry-after": "900" });
  let password = "";
  try { password = String((await request.json()).password || "").slice(0, 200); } catch {}
  const ok = verifyPassword(password);
  await recordAttempt(ip, ok);
  if (!ok) return json({ error: "invalid", message: "Senha incorreta." }, 401);
  return json({ authed: true }, 200, { "set-cookie": sessionCookie() });
}

export function DELETE(request) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  return json({ authed: false }, 200, { "set-cookie": clearCookie() });
}
