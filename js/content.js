/* =========================================================
   CONTEÚDO DINÂMICO — o painel /admin grava as seções no banco;
   aqui o site lê /api/content e substitui os dados estáticos
   (data.js, escolas.js). Sem resposta, fica o conteúdo estático.
   ========================================================= */
const CONTENT_SECTIONS = {
  CONFIG: () => CONFIG, MAGAZINES: () => MAGAZINES, EDITIONS: () => EDITIONS, ARTICLES: () => ARTICLES,
  CATEGORIES: () => CATEGORIES, EVENTS: () => EVENTS, EVENT_TYPES: () => EVENT_TYPES, GALLERY: () => GALLERY,
  ROUTES: () => ROUTES, PLACES: () => PLACES, PLACE_CATS: () => PLACE_CATS, TIPS: () => TIPS,
  SUPPORTERS: () => SUPPORTERS, PARTNER_SLOTS: () => PARTNER_SLOTS, POLL: () => POLL, PLANS: () => PLANS,
  PRODUCTS: () => PRODUCTS, INSTA_PHOTOS: () => INSTA_PHOTOS, PARTNER_BANNERS: () => PARTNER_BANNERS, BANNERS: () => BANNERS, AD_FORMATS: () => AD_FORMATS,
  AD_FACTS: () => AD_FACTS, SCHOOLS_RIO: () => SCHOOLS_RIO, SCHOOLS_SP: () => SCHOOLS_SP, PHOTOS: () => PHOTOS
};
function applyContent(data) {
  if (!data || typeof data !== "object") return;
  for (const [k, v] of Object.entries(data)) {
    const get = CONTENT_SECTIONS[k]; if (!get || v == null) continue;
    const target = get();
    if (Array.isArray(target) && Array.isArray(v)) {
      if (k === "ARTICLES" || k === "EVENTS") v.forEach(it => { if (it && typeof it === "object" && "date" in it) it.date = normDate(it.date) || it.date || ""; });
      if (k === "ARTICLES") fixArticles(v);
      target.splice(0, target.length, ...v);
    }
    else if (target && typeof target === "object" && !Array.isArray(target) && typeof v === "object" && !Array.isArray(v)) {
      Object.keys(target).forEach(x => delete target[x]); Object.assign(target, v);
    }
  }
}
async function loadContent(timeoutMs = 2500) {
  if (location.protocol === "file:") return;
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch("/api/content", { signal: ctl.signal, headers: { accept: "application/json" } });
    if (r.ok && (r.headers.get("content-type") || "").includes("json")) applyContent((await r.json()).sections);
  } catch (e) { /* sem banco: segue com o conteúdo estático */ }
  clearTimeout(tm);
}
