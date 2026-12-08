/* Painel administrativo — edita as seções do site (gravadas no banco) e os arquivos (Vercel Blob). */
(() => {
const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v); else if (k === "text") el.textContent = v; else el.setAttribute(k, v === true ? "" : v);
  }
  kids.flat(4).forEach(c => c != null && el.append(c.nodeType ? c : document.createTextNode(c)));
  return el;
};
let toastT; const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200); };
const api = async (url, opts = {}) => {
  const r = await fetch(url, { credentials: "same-origin", ...opts, headers: { "content-type": "application/json", ...(opts.headers || {}) } });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && !url.endsWith("/session")) { showLogin(); throw new Error("Sessão expirada. Entre de novo."); }
  if (!r.ok) throw new Error(d.message || d.error || `Erro ${r.status}`);
  return d;
};

const SECTIONS = [
  ["Revistas", [["EDITIONS", "Edições (revistas)", "Cada edição pode ter um PDF (envie em “PDF”) e uma capa (“Capa”). O leitor do site folheia o PDF e oferece o download."], ["MAGAZINES", "Títulos de revista", "As abas da hemeroteca."]]],
  ["Conteúdo", [["ARTICLES", "Notícias", ""], ["CATEGORIES", "Categorias de notícias", ""], ["GALLERY", "Galeria (fotos e vídeos)", "Escolha uma foto do acervo em “Foto” ou envie uma imagem em “Imagem”. Para vídeo, ponha o código do YouTube."], ["EVENTS", "Agenda", ""], ["EVENT_TYPES", "Tipos de evento", ""]]],
  ["Escolas", [["SCHOOLS_RIO", "Escolas Rio", "Fonte: LIESA. Deixe vazio o que não souber."], ["SCHOOLS_SP", "Escolas São Paulo", "Fonte: Liga-SP. Deixe vazio o que não souber."]]],
  ["Parceiros e anúncios", [["SUPPORTERS", "Quem apoia (logos)", "Logo em PNG transparente, 960×680."], ["PARTNER_SLOTS", "Parceiros do turismo", ""], ["PARTNER_BANNERS", "Banners de parceiros", "Slides do carrossel de publicidade na home. Envie a arte (ideal 1200×300), um link opcional, e use “ativo” para ligar ou desligar. A ordem da lista é a ordem do carrossel."], ["BANNERS", "Banners (legado)", ""], ["AD_FORMATS", "Formatos de anúncio", ""], ["AD_FACTS", "Números do mídia kit", ""]]],
  ["Loja e assinatura", [["PRODUCTS", "Loja (produtos)", ""], ["PLANS", "Planos de assinatura", ""]]],
  ["Turismo e comunidade", [["ROUTES", "Roteiros", ""], ["PLACES", "Lugares do mapa", ""], ["PLACE_CATS", "Categorias do mapa", ""], ["TIPS", "Dicas", ""], ["POLL", "Enquete", ""], ["INSTA_PHOTOS", "Fotos do Instagram", "Chaves de fotos do acervo, uma por linha."]]],
  ["Site", [["PHOTOS", "Acervo de fotos (créditos)", "Cada foto tem autor e link do Flickr para o crédito."], ["CONFIG", "Configurações e contato", ""], ["__FILES", "Arquivos enviados", "Tudo o que foi enviado ao armazenamento: baixar, copiar link ou apagar."]]]
];
const LABELS = { name: "Nome", fullname: "Nome completo", title: "Título", subtitle: "Subtítulo", caption: "Legenda", summary: "Resumo", body: "Texto", desc: "Descrição", description: "Descrição", text: "Texto", date: "Data", year: "Ano", img: "Imagem", image: "Imagem", logo: "Logo", cover: "Capa", pdf: "PDF", photo: "Foto do acervo", url: "Link", active: "Ativo", alt: "Texto alternativo", imgMobile: "Imagem (celular)", price: "Preço", group: "Grupo", league: "Liga", founded: "Fundação", colors: "Cores", president: "Presidente", enredo: "Enredo 2027", carnavalesco: "Carnavalesco", interprete: "Intérprete", mestreBateria: "Mestre de bateria", rainha: "Rainha de bateria", casal: "Mestre-sala e porta-bandeira", comissao: "Comissão de frente", quadra: "Quadra", site: "Site", instagram: "Instagram", source: "Fonte (link)", sourceName: "Fonte (nome)", logoCredit: "Crédito do pavilhão", parade: "Ordem de desfile", coverName: "Nome da capa", premium: "Só assinantes", soon: "Em breve", pages: "Nº de páginas (imagens)", category: "Categoria", author: "Autor", by: "Autor da foto", album: "Álbum", thumb: "Miniatura", pos: "Enquadramento", youtube: "Código do YouTube", type: "Tipo", id: "ID (sem espaços)", slug: "Endereço (slug)", color: "Cor", note: "Observação", release: "Lançamento", mag: "Revista", place: "Local", time: "Horário", address: "Endereço", phone: "Telefone", email: "E-mail", whatsapp: "WhatsApp (só números)", link: "Link", featured: "Destaque na página inicial" };
const FILE_KEY = /^(img|image|logo|cover|thumb|pdf|file|banner|src|video)$/i;
const FILE_VAL = /\.(png|jpe?g|webp|gif|pdf|mp4)(\?.*)?$/i;
const LONG_KEY = /^(body|summary|desc|description|text|note|lead|quadra|enredo)$/i;
const MB = 1024 * 1024;

let SERVER = {}, cur = null, work = null, dirty = false;
const clone = v => JSON.parse(JSON.stringify(v));
const isObj = v => v && typeof v === "object" && !Array.isArray(v);
const isI18n = v => isObj(v) && Object.keys(v).length > 0 && Object.keys(v).every(k => k === "pt" || k === "en");
const label = k => LABELS[k] || String(k);
const setDirty = (on = true) => { dirty = on; const d = $("#dirty"); if (d) d.hidden = !on; };
const absUrl = u => !u ? "" : /^(https?:|data:|blob:)/.test(u) ? u : "/" + String(u).replace(/^\.?\//, "");
const blank = v => typeof v === "string" ? "" : typeof v === "number" ? 0 : typeof v === "boolean" ? false : Array.isArray(v) ? [] : isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : "";
const summaryOf = (v, i) => {
  if (!isObj(v)) return `Item ${i + 1}`;
  const t = v.name || v.title || v.caption || v.label || v.id || v.slug || v.text;
  const s = isI18n(t) ? (t.pt || t.en) : t;
  return (typeof s === "string" && s) ? s : `Item ${i + 1}`;
};
const thumbOf = v => {
  if (!isObj(v)) return "";
  const P = SERVER.PHOTOS || {};
  if (v.photo && P[v.photo]) return absUrl(P[v.photo].thumb || P[v.photo].img);
  const f = ["thumb", "logo", "img", "image", "cover"].find(k => typeof v[k] === "string" && /\.(png|jpe?g|webp|gif)/i.test(v[k]));
  return f ? absUrl(v[f]) : "";
};

/* ---------- upload para o Blob ---------- */
const slugName = n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "") || "arquivo";
function pickFile(accept, multiple = false) {
  return new Promise(res => { const i = $("#filePick"); i.value = ""; i.accept = accept || ""; i.multiple = multiple; i.onchange = () => res(multiple ? [...i.files] : (i.files[0] || null)); i.click(); });
}
/* Fotos do celular: aceita qualquer imagem da galeria (HEIC, sem extensão, muito grande)
   e converte no próprio navegador para JPG/WebP antes de enviar. */
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "application/pdf": "pdf", "video/mp4": "mp4" };
const guessType = f => {
  if (f.type && f.type !== "application/octet-stream") return f.type.toLowerCase();
  const m = /\.([a-z0-9]+)$/i.exec(f.name || ""); const e = m ? m[1].toLowerCase() : "";
  return { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", heif: "image/heif", pdf: "application/pdf", mp4: "video/mp4" }[e] || "";
};
const withExt = (name, type) => {
  const base = (name || "foto").replace(/\.[a-z0-9]{2,5}$/i, "") || "foto";
  return `${base}.${EXT[type] || "bin"}`;
};
function loadImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("decode")); };
    img.src = url;
  });
}
async function decodeImage(file) {
  // 1) decodifica com a orientação da câmera; 2) se a foto for enorme, já decodifica reduzida; 3) <img>
  try { return await createImageBitmap(file, { imageOrientation: "from-image" }); } catch {}
  try { return await createImageBitmap(file, { imageOrientation: "from-image", resizeWidth: 2000, resizeQuality: "high" }); } catch {}
  return await loadImage(file);
}
async function toWebImage(file, type) {
  const MAXPX = 2000;
  const src = await decodeImage(file);
  const w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight;
  if (!w0 || !h0) throw new Error("decode");
  const k = Math.min(1, MAXPX / Math.max(w0, h0));
  const c = document.createElement("canvas"); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
  const ctx = c.getContext("2d");
  const keepAlpha = type === "image/png" || type === "image/webp";
  if (!keepAlpha) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(src, 0, 0, c.width, c.height);
  if (src.close) src.close();
  const outType = keepAlpha ? "image/webp" : "image/jpeg";
  const blob = await new Promise(r => c.toBlob(r, outType, 0.85));
  if (!blob) throw new Error("decode");
  return new File([blob], withExt(file.name, outType), { type: outType });
}
let heicLib;
function loadHeicLib() {
  return heicLib ||= new Promise((res, rej) => {
    if (window.heic2any) return res();
    const s = document.createElement("script"); s.src = "/vendor/heic2any.min.js?v=1";
    s.onload = res; s.onerror = () => { heicLib = null; rej(new Error("lib")); }; document.head.append(s);
  });
}
async function prepareFile(file) {
  const type = guessType(file);
  const web = /^image\/(jpeg|png|webp|gif)$/.test(type);
  if (type.startsWith("image/") || !type) {
    // Imagem comum e leve: envia como está (só garante a extensão certa).
    if (web && (type === "image/gif" ? file.size <= 4 * MB : file.size <= 1.5 * MB)) return new File([file], withExt(file.name, type), { type });
    // Foto pesada: reduz no navegador.
    try { return await toWebImage(file, type || "image/jpeg"); } catch {}
    // HEIC/HEIF (iPhone, Samsung "alta eficiência"): converte com a biblioteca.
    if (!web) {
      try {
        toast("Convertendo a foto (HEIC)...");
        await loadHeicLib();
        const out = await window.heic2any({ blob: file, toType: "image/jpeg", quality: 0.85 });
        const jf = new File([Array.isArray(out) ? out[0] : out], withExt(file.name, "image/jpeg"), { type: "image/jpeg" });
        try { return await toWebImage(jf, "image/jpeg"); } catch { return jf; }
      } catch {}
    }
    // Último recurso: manda o original, se for um formato que o site aceita.
    if (web && file.size <= 15 * MB) return new File([file], withExt(file.name, type), { type });
    throw new Error(`Não consegui ler essa foto (${type || "formato desconhecido"}, ${(file.size / MB).toFixed(1)} MB). Tente outra foto ou tire um print dela e envie o print.`);
  }
  if (type === "application/pdf" || type === "video/mp4") return new File([file], withExt(file.name, type), { type });
  throw new Error("Tipo não permitido. Use foto (JPG, PNG, WebP, GIF, HEIC), PDF ou MP4.");
}

/* Foto: envia pelo próprio site (/api/admin/foto), com progresso e tempo-limite. */
function sendImage(file, folder, onProgress) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest();
    x.open("POST", "/api/admin/foto");
    x.withCredentials = true; x.timeout = 120000;
    x.setRequestHeader("content-type", file.type);
    x.setRequestHeader("x-folder", folder);
    x.setRequestHeader("x-filename", encodeURIComponent(file.name));
    x.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100)); };
    x.onload = () => {
      let d = {}; try { d = JSON.parse(x.responseText); } catch {}
      if (x.status === 401) return rej(new Error("Sua sessão expirou. Toque em Sair, entre de novo e envie a foto outra vez."));
      if (x.status >= 200 && x.status < 300 && d.url) return res(d.url);
      rej(new Error(d.error || `Não foi possível enviar (erro ${x.status}).`));
    };
    x.onerror = () => rej(new Error("Sem conexão. Verifique a internet e tente de novo."));
    x.ontimeout = () => rej(new Error("O envio demorou demais. Tente de novo com Wi-Fi ou com uma foto menor."));
    x.send(file);
  });
}
async function uploadFile(file, folder, onProgress) {
  toast("Preparando o arquivo...");
  file = await prepareFile(file);
  const isImg = /^image\//.test(file.type), isPdf = file.type === "application/pdf";
  if (isImg && file.size <= 4 * MB) { toast("Enviando..."); return sendImage(file, folder, onProgress); }
  const max = isImg ? 15 * MB : isPdf ? 500 * MB : 300 * MB;
  if (file.size > max) throw new Error(`Arquivo grande demais (máx. ${max / MB} MB).`);
  toast("Enviando...");
  const r = await window.BlobClient.upload(`${folder}/${slugName(file.name)}`, file, {
    access: "public", handleUploadUrl: "/api/admin/upload", multipart: file.size > 20 * MB, contentType: file.type,
    onUploadProgress: e => onProgress && onProgress(e.percentage)
  });
  return r.url;
}

/* ---------- conferência antes de salvar ----------
   Preenche sozinho o que é técnico (endereço da matéria, tempo de leitura, data)
   e avisa o que falta, em vez de deixar o site quebrar. */
const slugify = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
function prepareSection(k, list) {
  if (!Array.isArray(list)) return "";
  if (k === "ARTICLES") {
    const seen = new Set();
    for (const [i, a] of list.entries()) {
      if (!a || typeof a !== "object") continue;
      a.title = a.title && typeof a.title === "object" ? a.title : { pt: String(a.title || ""), en: "" };
      const tpt = String(a.title.pt || "").trim();
      if (!tpt) return `A notícia nº ${i + 1} está sem título. Preencha o título em Português.`;
      let sl = slugify(a.slug) || slugify(tpt);
      if (seen.has(sl)) { let n = 2; while (seen.has(`${sl}-${n}`)) n++; sl = `${sl}-${n}`; }
      seen.add(sl); a.slug = sl;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date || "")) a.date = new Date().toISOString().slice(0, 10);
      const words = [].concat((a.body && a.body.pt) || []).join(" ").split(/\s+/).filter(Boolean).length;
      if (!(+a.readMin > 0)) a.readMin = Math.max(1, Math.round(words / 200));
      { const cats = Object.keys(SERVER.CATEGORIES || {}); if (!cats.includes(a.category)) a.category = cats.includes("bastidores") ? "bastidores" : (cats[0] || ""); }
    }
  }
  if (k === "EVENTS") {
    for (const [i, e] of list.entries()) {
      if (!e || typeof e !== "object") continue;
      if (e.date && !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return `O evento nº ${i + 1} está com a data em formato errado. Use o calendário.`;
    }
  }
  return "";
}

/* ---------- campos ---------- */
function fileField(obj, key, lab) {
  const val = obj[key] || "";
  const inp = h("input", { type: "text", value: val, placeholder: "Envie um arquivo ou cole um link", oninput: e => { obj[key] = e.target.value; setDirty(); upd(); } });
  const prev = h("img", { class: "prev", alt: "", hidden: true });
  const open = h("a", { class: "btn btn-sm btn-ghost", target: "_blank", rel: "noopener", text: "Abrir / baixar" });
  const bar = h("div", { class: "progress", hidden: true }, h("i"));
  const upd = () => { const u = obj[key] || ""; const img = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u); prev.hidden = !img; if (img) prev.src = absUrl(u); open.hidden = !u; open.href = absUrl(u); };
  const isPdfKey = /pdf/i.test(key);
  const btn = h("button", { type: "button", class: "btn btn-sm btn-dark", text: "Enviar arquivo", onclick: async () => {
    const f = await pickFile(isPdfKey ? "application/pdf" : key === "video" ? "video/mp4" : "image/*,application/pdf");
    if (!f) return;
    btn.disabled = true; bar.hidden = false;
    try { const u = await uploadFile(f, (cur || "geral").toLowerCase(), p => bar.firstChild.style.width = p + "%"); obj[key] = u; inp.value = u; setDirty(); upd(); toast("Arquivo enviado. Clique em Salvar."); }
    catch (e) { toast(e.message); }
    btn.disabled = false; bar.hidden = true;
  } });
  const clr = h("button", { type: "button", class: "btn btn-sm btn-danger", text: "Remover", onclick: () => { obj[key] = ""; inp.value = ""; setDirty(); upd(); } });
  upd();
  return h("div", { class: "f" }, h("span", { class: "lab", text: lab }), h("div", { class: "row" }, inp), h("div", { class: "tools" }, btn, open, clr), bar, prev);
}
function photoField(obj, key, lab) {
  const P = SERVER.PHOTOS || {};
  const prev = h("img", { class: "prev", alt: "" });
  const show = () => {
    const u = obj[key] && P[obj[key]] ? absUrl(P[obj[key]].thumb) : obj.img ? absUrl(obj.img) : "";
    prev.hidden = !u; if (u) prev.src = u;
    info.textContent = obj[key] ? "Usando foto do acervo." : obj.img ? "Usando foto enviada." : "Sem foto (aparece a ilustração).";
  };
  const info = h("p", { class: "hint" });
  const sel = h("select", { onchange: e => { obj[key] = e.target.value; setDirty(); show(); } },
    h("option", { value: "", text: "(nenhuma do acervo)" }), Object.entries(P).map(([k, p]) => h("option", { value: k, selected: obj[key] === k, text: `${k} · ${p.by || ""} · ${p.album || ""}` })));
  const bar = h("div", { class: "progress", hidden: true }, h("i"));
  const up = h("button", { type: "button", class: "btn btn-sm btn-dark", text: "Enviar foto do celular / computador", onclick: async () => {
    const f = await pickFile("image/*"); if (!f) return;
    up.disabled = true; bar.hidden = false;
    try {
      up.textContent = "Preparando a foto...";
      const u = await uploadFile(f, (cur || "geral").toLowerCase(), p => { bar.firstChild.style.width = p + "%"; up.textContent = `Enviando... ${p}%`; });
      obj.img = u; obj[key] = ""; sel.value = ""; setDirty(); show(); toast("Foto enviada! Agora toque em Salvar e publicar.");
    } catch (e) { toast(e.message); alert(e.message); }
    up.disabled = false; bar.hidden = true; up.textContent = "Enviar foto do celular / computador";
  } });
  const rm = h("button", { type: "button", class: "btn btn-sm btn-danger", text: "Tirar foto", onclick: () => { obj[key] = ""; obj.img = ""; sel.value = ""; setDirty(); show(); } });
  show();
  const main = h("div", { class: "f" }, h("span", { class: "lab", text: lab }), h("div", { class: "tools" }, up, rm), bar, prev, info,
    h("details", {}, h("summary", { text: "ou escolher do acervo de fotos" }), sel));
  return cur === "ARTICLES" && !("fotos" in obj) ? [main, fotosField(obj, "fotos", "Mais fotos")] : main;
}
function fotosField(obj, key, lab) {
  if (!Array.isArray(obj[key])) obj[key] = [];
  const arr = obj[key];
  const grid = h("div", { class: "fotos-grid" });
  const draw = () => {
    grid.innerHTML = "";
    if (!arr.length) grid.append(h("p", { class: "hint", text: "Nenhuma foto extra ainda." }));
    arr.forEach((u, i) => grid.append(h("div", { class: "fotos-it" },
      h("img", { src: absUrl(u), alt: "" }),
      h("div", { class: "tools" },
        h("button", { type: "button", class: "btn btn-sm btn-ghost", text: "←", title: "Mover para antes", onclick: () => { if (i) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; setDirty(); draw(); } } }),
        h("button", { type: "button", class: "btn btn-sm btn-danger", text: "Tirar", onclick: () => { arr.splice(i, 1); setDirty(); draw(); } })))));
  };
  const bar = h("div", { class: "progress", hidden: true }, h("i"));
  const up = h("button", { type: "button", class: "btn btn-sm btn-dark", text: "+ Adicionar fotos (pode escolher várias)", onclick: async () => {
    const files = await pickFile("image/*", true); if (!files || !files.length) return;
    up.disabled = true; bar.hidden = false; let ok = 0;
    for (const [k, f] of files.entries()) {
      try {
        up.textContent = `Enviando foto ${k + 1} de ${files.length}...`;
        const u = await uploadFile(f, (cur || "geral").toLowerCase(), p => { bar.firstChild.style.width = p + "%"; up.textContent = `Enviando foto ${k + 1} de ${files.length}... ${p}%`; });
        arr.push(u); ok++; setDirty(); draw();
      } catch (e) { toast(`Foto ${k + 1}: ${e.message}`); }
    }
    up.disabled = false; bar.hidden = true; up.textContent = "+ Adicionar fotos (pode escolher várias)";
    if (ok) toast(`${ok} foto(s) enviada(s)! Agora toque em Salvar e publicar.`);
  } });
  draw();
  return h("div", { class: "f" }, h("span", { class: "lab", text: lab }), h("p", { class: "hint", text: "Aparecem no fim da matéria, em grade." }), grid, h("div", { class: "tools" }, up), bar);
}
function primField(obj, key, lab) {
  const v = obj[key];
  if (typeof v === "boolean") return h("label", { class: "chk" }, h("input", { type: "checkbox", checked: v, onchange: e => { obj[key] = e.target.checked; setDirty(); } }), lab);
  if (typeof v === "number") return h("label", {}, lab, h("input", { type: "number", step: "any", value: v, oninput: e => { obj[key] = e.target.value === "" ? 0 : +e.target.value; setDirty(); } }));
  const s = v == null ? "" : String(v);
  const long = LONG_KEY.test(key) || s.length > 90 || s.includes("\n");
  const on = e => { obj[key] = e.target.value; setDirty(); };
  return h("label", {}, lab, long ? h("textarea", { rows: Math.min(10, Math.max(2, Math.ceil(s.length / 70))), oninput: on }, s) : h("input", { type: "text", value: s, oninput: on }));
}
function linesField(obj, key, lab) {
  const arr = obj[key] || []; const nums = arr.length && arr.every(x => typeof x === "number");
  return h("label", {}, `${lab} (um por linha)`, h("textarea", { rows: Math.min(12, Math.max(3, arr.length + 1)), oninput: e => { const l = e.target.value.split("\n").map(x => x.trim()).filter(Boolean); obj[key] = nums ? l.map(Number) : l; setDirty(); } }, arr.join("\n")));
}
function field(obj, key, lab = label(key)) {
  const v = obj[key];
  if (key === "photo") return photoField(obj, key, "Foto");
  if (key === "img" && obj && "photo" in obj) return null;
  if (key === "fotos") return fotosField(obj, key, "Mais fotos");
  if (cur === "ARTICLES" && (key === "slug" || key === "readMin")) {
    return h("label", {}, key === "slug" ? "Endereço da matéria (automático)" : "Minutos de leitura (automático)",
      h("input", { type: "text", value: obj[key] || "", readOnly: true, placeholder: "Preenchido ao salvar", style: "background:#f3f4f6;color:#666" }));
  }
  if (cur === "ARTICLES" && (key === "art" || key === "color")) return null;
  if (cur === "ARTICLES" && key === "category") {
    const C = SERVER.CATEGORIES || {};
    return h("label", {}, "Categoria", h("select", { onchange: e => { obj[key] = e.target.value; setDirty(); } },
      h("option", { value: "", text: "(escolha)" }), Object.entries(C).map(([id, c]) => h("option", { value: id, selected: obj[key] === id, text: (c && (c.pt || c.en)) || id }))));
  }
  if (key === "date" && (cur === "ARTICLES" || cur === "EVENTS")) {
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : (() => { const m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})$/.exec(String(v || "").trim()); return m ? `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""; })();
    if (iso && iso !== v) obj[key] = iso;
    return h("label", {}, "Data", h("input", { type: "date", value: iso, oninput: e => { obj[key] = e.target.value; setDirty(); } }));
  }
  if ((typeof v === "string" || v == null) && (FILE_KEY.test(key) || FILE_VAL.test(v || ""))) return fileField(obj, key, lab);
  if (isI18n(v)) {
    if (!("pt" in v)) v.pt = blank(v.en); if (!("en" in v)) v.en = blank(v.pt);
    return h("div", { class: "f" }, h("span", { class: "lab", text: lab }), h("div", { class: "i18n" }, ["pt", "en"].map(L => Array.isArray(v[L]) ? linesField(v, L, L === "pt" ? "Português" : "English") : primField(v, L, L === "pt" ? "Português" : "English"))));
  }
  if (Array.isArray(v)) {
    if (v.every(x => !isObj(x) && !Array.isArray(x))) return linesField(obj, key, lab);
    return h("div", { class: "f" }, h("span", { class: "lab", text: lab }), h("div", { class: "nest" }, itemList(v)));
  }
  if (isObj(v)) return h("div", { class: "f" }, h("span", { class: "lab", text: lab }), h("div", { class: "nest" }, Object.keys(v).map(k => field(v, k))));
  return primField(obj, key, lab);
}

/* ---------- listas ---------- */
function itemList(arr, { open = false, mapKeys = null } = {}) {
  const wrap = h("div");
  const draw = () => {
    wrap.innerHTML = "";
    arr.forEach((it, i) => {
      const tools = h("div", { class: "tools" },
        h("button", { type: "button", class: "btn btn-sm btn-ghost", text: "↑", title: "Subir", onclick: () => { if (i) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; setDirty(); draw(); } } }),
        h("button", { type: "button", class: "btn btn-sm btn-ghost", text: "↓", title: "Descer", onclick: () => { if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; setDirty(); draw(); } } }),
        h("button", { type: "button", class: "btn btn-sm btn-ghost", text: "Duplicar", onclick: () => { arr.splice(i + 1, 0, clone(it)); setDirty(); draw(); } }),
        h("button", { type: "button", class: "btn btn-sm btn-danger", text: "Excluir", onclick: () => { if (confirm(`Excluir “${summaryOf(it, i)}”?`)) { arr.splice(i, 1); setDirty(); draw(); } } }));
      const body = isObj(it) ? Object.keys(it).map(k => field(it, k)) : [field(arr, i, "Valor")];
      const th = thumbOf(it);
      wrap.append(h("details", { class: "item", open: open || null }, h("summary", {}, th ? h("img", { src: th, alt: "" }) : null, h("span", { class: "sum-t", text: summaryOf(it, i) })), h("div", { class: "item-body" }, tools, body)));
    });
    wrap.append(h("button", { type: "button", class: "btn btn-sm btn-dark", text: "+ Adicionar", onclick: () => { arr.push(arr.length ? blank(arr[0]) : {}); setDirty(); draw(); wrap.querySelectorAll("details.item")[arr.length - 1].open = true; } }));
  };
  draw();
  return wrap;
}
function mapEditor(obj) {
  const wrap = h("div");
  const draw = () => {
    wrap.innerHTML = "";
    Object.keys(obj).forEach(k => {
      const v = obj[k];
      const tools = h("div", { class: "tools" }, h("button", { type: "button", class: "btn btn-sm btn-danger", text: "Excluir", onclick: () => { if (confirm(`Excluir “${k}”?`)) { delete obj[k]; setDirty(); draw(); } } }));
      const th = thumbOf(v);
      wrap.append(h("details", { class: "item" }, h("summary", {}, th ? h("img", { src: th, alt: "" }) : null, h("span", { class: "sum-t", text: `${k}${isObj(v) && summaryOf(v, 0) !== "Item 1" ? " · " + summaryOf(v, 0) : ""}` })),
        h("div", { class: "item-body" }, tools, isObj(v) && !isI18n(v) ? Object.keys(v).map(x => field(v, x)) : field(obj, k, "Valor"))));
    });
    wrap.append(h("button", { type: "button", class: "btn btn-sm btn-dark", text: "+ Adicionar", onclick: () => {
      const k = (prompt("Chave do novo item (sem espaços, ex.: minha-foto):") || "").trim().replace(/\s+/g, "-"); if (!k) return;
      if (obj[k]) { toast("Essa chave já existe."); return; }
      const first = Object.values(obj)[0]; obj[k] = first !== undefined ? blank(first) : ""; setDirty(); draw();
    } }));
  };
  draw(); return wrap;
}

/* ---------- seções ---------- */
function sectionEditor(data) {
  if (Array.isArray(data)) {
    if (data.some(isObj)) return itemList(data);
    const o = { v: data.slice() }; const el = h("div", { class: "card" }, linesField(o, "v", "Itens"));
    el.addEventListener("input", () => data.splice(0, data.length, ...o.v)); return el;
  }
  if (isObj(data) && Object.values(data).length && Object.values(data).every(v => isObj(v) && !isI18n(v))) return mapEditor(data);
  return h("div", { class: "card item-body", style: "padding:1rem" }, Object.keys(data).map(k => field(data, k)));
}
function nav() {
  const side = $("#side"); side.innerHTML = "";
  SECTIONS.forEach(([g, items]) => { side.append(h("span", { class: "grp", text: g })); items.forEach(([k, lab]) => side.append(h("button", { type: "button", "aria-current": String(cur === k), onclick: () => open(k), text: lab }))); });
}
const meta = k => SECTIONS.flatMap(x => x[1]).find(x => x[0] === k);
function open(k) {
  if (dirty && !confirm("Há alterações não salvas. Sair mesmo assim?")) return;
  cur = k; setDirty(false); nav();
  const [, lab, hint] = meta(k);
  $("#secTitle").textContent = lab; $("#secHint").textContent = hint || "";
  const acts = $("#secActions"); acts.innerHTML = ""; const ed = $("#editor"); ed.innerHTML = "";
  if (k === "__FILES") return filesView(acts, ed);
  work = clone(SERVER[k] ?? []);
  let raw = false;
  const draw = () => { ed.innerHTML = ""; if (!raw) ed.append(sectionEditor(work)); else { const ta = h("textarea", { class: "raw", spellcheck: "false", oninput: () => setDirty() }, JSON.stringify(work, null, 2)); ed.append(ta); } };
  const save = h("button", { type: "button", class: "btn", text: "Salvar e publicar", onclick: async () => {
    try {
      if (raw) work = JSON.parse(ed.querySelector("textarea").value);
      const prob = prepareSection(k, work);
      if (prob) { toast(prob); alert(prob); return; }
      if (!raw) draw();
      save.disabled = true; await api("/api/admin/content", { method: "PUT", body: JSON.stringify({ section: k, data: work }) });
      SERVER[k] = clone(work); setDirty(false); toast("Salvo. O site atualiza em até 1 minuto.");
    } catch (e) { toast(e.message.includes("JSON") ? "JSON inválido: " + e.message : e.message); }
    save.disabled = false;
  } });
  const undo = h("button", { type: "button", class: "btn btn-ghost", text: "Desfazer", onclick: () => { if (!dirty || confirm("Descartar alterações?")) { work = clone(SERVER[k] ?? []); setDirty(false); draw(); } } });
  const adv = h("button", { type: "button", class: "btn btn-ghost", text: "Modo avançado (JSON)", onclick: () => {
    if (raw) { try { work = JSON.parse(ed.querySelector("textarea").value); } catch (e) { toast("JSON inválido"); return; } }
    raw = !raw; adv.textContent = raw ? "Voltar ao formulário" : "Modo avançado (JSON)"; draw();
  } });
  const exp = h("button", { type: "button", class: "btn btn-ghost", text: "Baixar cópia", onclick: () => { const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(work, null, 2)], { type: "application/json" })), download: `${k.toLowerCase()}.json` }); a.click(); } });
  acts.append(save, undo, adv, exp, h("span", { class: "dirty", id: "dirty", hidden: true, text: "● não salvo" }));
  draw();
}

/* ---------- arquivos ---------- */
const fmtSize = b => b > MB ? (b / MB).toFixed(1) + " MB" : Math.ceil(b / 1024) + " KB";
async function filesView(acts, ed) {
  const bar = h("div", { class: "progress", hidden: true }, h("i"));
  const up = h("button", { type: "button", class: "btn", text: "Enviar arquivo", onclick: async () => {
    const f = await pickFile("image/*,application/pdf,video/mp4"); if (!f) return;
    up.disabled = true; bar.hidden = false;
    try { await uploadFile(f, "arquivos", p => bar.firstChild.style.width = p + "%"); toast("Arquivo enviado."); await load(); } catch (e) { toast(e.message); }
    up.disabled = false; bar.hidden = true;
  } });
  acts.append(up, bar);
  const list = h("div", { class: "files" }); ed.append(list);
  async function load() {
    list.innerHTML = "<p>Carregando…</p>";
    try {
      const d = await api("/api/admin/files");
      list.innerHTML = "";
      if (!d.blobs.length) list.append(h("p", { class: "hint", text: "Nenhum arquivo enviado ainda." }));
      d.blobs.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).forEach(b => {
        const img = /\.(png|jpe?g|webp|gif)$/i.test(b.pathname);
        list.append(h("div", { class: "file" }, img ? h("img", { src: b.url, alt: "", loading: "lazy" }) : h("span", { class: "ico", text: (b.pathname.split(".").pop() || "").toUpperCase() }),
          h("div", {}, h("div", { class: "nm", text: b.pathname }), h("div", { class: "meta", text: `${fmtSize(b.size)} · ${new Date(b.uploadedAt).toLocaleString("pt-BR")}` })),
          h("div", { class: "tools" },
            h("a", { class: "btn btn-sm btn-ghost", href: b.downloadUrl, text: "Baixar" }),
            h("button", { type: "button", class: "btn btn-sm btn-ghost", text: "Copiar link", onclick: () => navigator.clipboard.writeText(b.url).then(() => toast("Link copiado.")) }),
            h("button", { type: "button", class: "btn btn-sm btn-danger", text: "Apagar", onclick: async () => { if (!confirm(`Apagar ${b.pathname}? Se ele estiver em uso no site, vai sumir de lá.`)) return; try { await api("/api/admin/files", { method: "DELETE", body: JSON.stringify({ url: b.url }) }); toast("Apagado."); load(); } catch (e) { toast(e.message); } } }))));
      });
    } catch (e) { list.innerHTML = ""; list.append(h("p", { class: "msg", text: e.message })); }
  }
  load();
}

/* ---------- login ---------- */
function showLogin() { $("#panel").hidden = true; $("#login").hidden = false; $("#logout").hidden = true; setTimeout(() => $("#pw").focus(), 50); }
async function showPanel() {
  const d = await api("/api/admin/content");
  SERVER = d.sections || {};
  $("#login").hidden = true; $("#panel").hidden = false; $("#logout").hidden = false;
  open(cur && cur !== "__FILES" ? cur : "EDITIONS");
}
$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault(); $("#loginMsg").textContent = "";
  try { await api("/api/admin/session", { method: "POST", body: JSON.stringify({ password: $("#pw").value }) }); $("#pw").value = ""; await showPanel(); }
  catch (er) { $("#loginMsg").textContent = er.message; }
});
$("#logout").onclick = async () => { await api("/api/admin/session", { method: "DELETE" }).catch(() => {}); SERVER = {}; showLogin(); };
window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
api("/api/admin/session").then(d => d.authed ? showPanel() : showLogin()).catch(showLogin);
})();
