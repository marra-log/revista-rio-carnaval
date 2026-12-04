import { neon } from "@neondatabase/serverless";

let _sql;
export function sql(strings, ...vals) {
  if (!_sql) _sql = neon(process.env.DATABASE_URL);
  return _sql(strings, ...vals);
}

/* Seções que o painel pode gravar (nomes das constantes do site) */
export const SECTIONS = [
  "CONFIG", "MAGAZINES", "EDITIONS", "ARTICLES", "CATEGORIES", "EVENTS", "EVENT_TYPES", "GALLERY",
  "ROUTES", "PLACES", "PLACE_CATS", "TIPS", "SUPPORTERS", "PARTNER_SLOTS", "POLL", "PLANS", "PRODUCTS",
  "INSTA_PHOTOS", "PARTNER_BANNERS", "BANNERS", "AD_FORMATS", "AD_FACTS", "SCHOOLS_RIO", "SCHOOLS_SP", "PHOTOS"
];

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
