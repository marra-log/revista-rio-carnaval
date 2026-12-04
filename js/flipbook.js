/* =========================================================
   CAPAS + LEITOR FLIPBOOK
   - Edições "web": páginas montadas em HTML a partir de data.js
   - Edições "pdf": páginas renderizadas com PDF.js
   ========================================================= */

/* ---------- Arte da capa (gerada, sem fotos) ---------- */
function plumeSVG(c1, c2, c3, seed) {
  // leque de plumas, como um esplendor de destaque de escola de samba
  const n = 13, cx = 100, cy = 150, parts = [];
  for (let i = 0; i < n; i++) {
    const a = -78 + (156 / (n - 1)) * i;
    const len = 112 + ((i * 37 + seed * 11) % 5) * 6;
    const fill = i % 2 ? c1 : c2;
    parts.push(`<g transform="rotate(${a} ${cx} ${cy})"><path d="M${cx} ${cy} C ${cx - 15} ${cy - len * .55}, ${cx - 10} ${cy - len}, ${cx} ${cy - len} C ${cx + 10} ${cy - len}, ${cx + 15} ${cy - len * .55}, ${cx} ${cy} Z" fill="${fill}"/><path d="M${cx} ${cy} L${cx} ${cy - len + 6}" stroke="${c3}" stroke-width="1.2" opacity=".55"/></g>`);
  }
  let seq = "";
  for (let i = 0; i < 18; i++) {
    const a = (-80 + i * 9.4) * Math.PI / 180, r = 46 + (i % 3) * 7;
    seq += `<circle cx="${(cx + Math.sin(a) * r).toFixed(1)}" cy="${(cy - Math.cos(a) * r).toFixed(1)}" r="${i % 3 ? 2.2 : 3.4}" fill="${c3}"/>`;
  }
  return `<svg viewBox="0 0 200 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${parts.join("")}${seq}</svg>`;
}

function isLight(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

const pageURL = (ed, n) => `edicoes/${ed.id}/p${String(n).padStart(3, "0")}.jpg`;

/* Capa: imagem real da edição, ou capa "em breve" com a logo oficial */
function coverHTML(ed) {
  if (ed && (ed.cover || (!ed.soon && ed.pages))) {
    return `<div class="cv cv-img"><img src="${esc(ed.cover || `edicoes/${ed.id}/capa.jpg`)}" alt="${esc(t("arch.coverOf"))} ${esc(tx(ed.title))}${ed.coverName ? ", " + esc(ed.coverName) : ""}" decoding="async"></div>`;
  }
  return `<div class="cv cv-soon">
    <img class="cv-logo" src="assets/logo/logo-rio-branco.png" alt="Rio Carnaval & Turismo">
    <div class="cv-art">${plumeSVG("#E3141B", "#E9B526", "#FFE9A8", 14)}</div>
    <div class="cv-foot">
      <p class="cv-badge">${esc(tx(ed.subtitle))}</p>
      <p class="cv-kicker">${esc(t("arch.special"))}</p>
      <p class="cv-title">Carnaval ${ed.year}</p>
      ${ed.coverName ? `<p class="cv-name">${esc(t("arch.onCover"))} ${esc(ed.coverName)}</p>` : ""}
      <p class="cv-release">${esc(tx(ed.release))}</p>
    </div>
  </div>`;
}

/* ---------- Páginas da edição web ---------- */
function editionPages(ed) {
  const out = [{ html: coverHTML(ed), hard: true, label: tx(ed.title) }];
  const arts = ed.pages.map((p, k) => p.kind === "article" ? { a: ARTICLES.find(x => x.slug === p.ref), n: k + 2 } : null).filter(x => x && x.a);
  let num = 2;
  ed.pages.forEach(p => {
    if (p.kind === "toc") {
      const items = arts.map(x => `<li><span>${esc(tx(x.a.title))}</span><b>${x.n}</b></li>`).join("");
      out.push({ html: `<div class="pg-in pg-toc"><p class="pg-sec">${t("reader.toc")}</p><h2>${esc(tx(ed.title))}</h2><p class="pg-lead">${esc(tx(ed.subtitle))}, ${esc(tx(ed.month))}</p><ol>${items}</ol><p class="pg-n">${num}</p></div>`, label: t("reader.toc") });
    } else if (p.kind === "article") {
      const a = ARTICLES.find(x => x.slug === p.ref); if (!a) { num++; return; }
      const body = tx(a.body).map(par => `<p>${esc(par)}</p>`).join("");
      out.push({ html: `<div class="pg-in pg-art" style="--tone:${a.color}"><div class="pg-img">${photoOf(a) ? mediaHTML(a, tx(a.title), { eager: true }) + `<span class="pg-credit">${esc(creditText(photoOf(a)))}</span>` : a.img ? `<img src="${esc(a.img)}" alt="">` : ART.scene(a.art)}</div><p class="pg-sec">${esc(tx(CATEGORIES[a.category]))}</p><h2>${esc(tx(a.title))}</h2><p class="pg-lead">${esc(tx(a.summary))}</p><div class="pg-body">${body}</div><p class="pg-n">${num}</p></div>`, label: tx(a.title) });
    } else if (p.kind === "ad") {
      out.push({ html: `<div class="pg-in pg-ad"><p class="pg-sec">${t("ad.label")}</p><div class="pg-ad-box">${plumeSVG("#E9B526", "#E3141B", "#FFE9A8", 3)}<h2>${t("reader.adPage")}</h2><p>${t("reader.adPageText")}</p></div><p class="pg-n">${num}</p></div>`, label: t("reader.adPage") });
    } else if (p.kind === "back") {
      out.push({ html: `<div class="pg-in pg-back"><div class="cv-mast"><span>Revista</span><b>Rio Carnaval</b><span>e Turismo</span></div><p>${t("reader.back")}</p><p class="pg-handle">@${esc(CONFIG.instagram)}</p></div>`, hard: true, label: t("reader.back") });
    }
    num++;
  });
  // número par de páginas para a contracapa fechar certinho
  if (out.length % 2) out.splice(out.length - 1, 0, { html: `<div class="pg-in pg-blank"></div>`, label: "" });
  return out;
}

/* Ajusta o tamanho do texto para cada página caber sem cortar */
function fitPages(root, w, h) {
  root.querySelectorAll(".pg").forEach(pg => {
    const inner = pg.querySelector(".pg-in");
    if (!inner) return;
    const prev = pg.style.cssText;
    pg.style.cssText += `;display:block;position:absolute;visibility:hidden;width:${w}px;height:${h}px`;
    let k = 1;
    inner.style.setProperty("--k", k);
    while (inner.scrollHeight > inner.clientHeight + 1 && k > 0.6) { k -= 0.04; inner.style.setProperty("--k", k.toFixed(2)); }
    pg.style.cssText = prev;
  });
}

/* ---------- PDF para download, montado a partir das páginas ---------- */
function jpegSize(bytes) {
  for (let i = 2; i < bytes.length;) {
    if (bytes[i] !== 0xFF) { i++; continue; }
    const m = bytes[i + 1], len = (bytes[i + 2] << 8) | bytes[i + 3];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { h: (bytes[i + 5] << 8) | bytes[i + 6], w: (bytes[i + 7] << 8) | bytes[i + 8] };
    i += 2 + len;
  }
  return null;
}

async function buildPdf(ed, onProgress) {
  const enc = new TextEncoder(), parts = [], offsets = [];
  let pos = 0;
  const push = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); pos += b.length; };
  const obj = (n, body) => { offsets[n] = pos; push(`${n} 0 obj\n`); body(); push("\nendobj\n"); };
  const n = ed.pages, [pw, ph] = ed.pt;
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const kids = [];
  for (let i = 0; i < n; i++) kids.push(`${3 + i * 3} 0 R`);
  obj(1, () => push(`<< /Type /Catalog /Pages 2 0 R >>`));
  obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${kids.join(" ")}] >>`));
  for (let i = 0; i < n; i++) {
    const res = await fetch(pageURL(ed, i + 1));
    if (!res.ok) throw new Error("page " + (i + 1));
    const img = new Uint8Array(await res.arrayBuffer());
    const d = jpegSize(img) || { w: ed.size[0], h: ed.size[1] };
    const pg = 3 + i * 3, im = pg + 1, ct = pg + 2;
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(pg, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
    obj(im, () => { push(`<< /Type /XObject /Subtype /Image /Width ${d.w} /Height ${d.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`); push(img); push("\nendstream"); });
    obj(ct, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    onProgress && onProgress(i + 1, n);
  }
  const total = 3 + n * 3;
  const xref = pos;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let k = 1; k < total; k++) x += String(offsets[k]).padStart(10, "0") + " 00000 n \n";
  push(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}

/* ---------- PDF.js sob demanda ---------- */
let pdfjsReady = null;
function loadPdfJs() {
  if (pdfjsReady) return pdfjsReady;
  pdfjsReady = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "/vendor/pdf.min.js";
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.js"; res(window.pdfjsLib); };
    s.onerror = () => { pdfjsReady = null; rej(new Error("pdfjs")); };
    document.head.appendChild(s);
  });
  return pdfjsReady;
}

async function attachPdfBook(book, url, onProgress) {
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument({ url, withCredentials: false }).promise;
  const n = doc.numPages;
  const first = await doc.getPage(1);
  const base = first.getViewport({ scale: 1 });
  const ratio = base.height / base.width;
  const scale = Math.min(1.7, 900 / base.width);
  book.innerHTML = Array.from({ length: n }, (_, i) => {
    const hard = i === 0 || i === n - 1;
    return `<div class="pg pg-photo${hard ? " pg-hard" : ""}"${hard ? ' data-density="hard"' : ""} data-pdf-page="${i + 1}"><canvas></canvas></div>`;
  }).join("");
  const rendered = new Set();
  async function render(i) {
    if (i < 1 || i > n || rendered.has(i)) return;
    rendered.add(i);
    try {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale });
      const canvas = book.querySelector(`[data-pdf-page="${i}"] canvas`);
      if (!canvas) return;
      canvas.width = vp.width; canvas.height = vp.height;
      await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    } catch (e) { rendered.delete(i); }
  }
  const firstBatch = Math.min(4, n);
  for (let i = 1; i <= firstBatch; i++) await render(i);
  onProgress && onProgress(firstBatch, n);
  return { ratio, n, render };
}

/* ---------- Leitor ---------- */
const Reader = {
  dlg: null, flip: null, ed: null, labels: [],

  init() {
    this.dlg = document.getElementById("reader");
    this.stage = document.getElementById("readerStage");
    this.loading = document.getElementById("readerLoading");
    this.count = document.getElementById("rCount");
    this.markBtn = document.getElementById("rMark");
    this.panel = document.getElementById("bmPanel");
    document.getElementById("rPrev").onclick = () => this.flip && this.flip.flipPrev();
    document.getElementById("rNext").onclick = () => this.flip && this.flip.flipNext();
    this.markBtn.onclick = () => this.toggleMark();
    document.getElementById("rMarks").onclick = (e) => this.togglePanel(e.currentTarget);
    document.getElementById("rShare").onclick = () => this.share();
    document.getElementById("rDown").onclick = () => downloadEdition(this.ed);
    document.getElementById("rOffline").onclick = () => this.saveOffline();
    document.getElementById("rZoom").onclick = () => this.openZoom();
    document.getElementById("rFull").onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen(); else this.dlg.requestFullscreen && this.dlg.requestFullscreen();
    };
    if (!("caches" in window)) document.getElementById("rOffline").hidden = true;
    this.dlg.addEventListener("close", () => this.teardown());
    this.dlg.addEventListener("keydown", e => {
      if (!this.flip) return;
      if (e.key === "ArrowRight") this.flip.flipNext();
      if (e.key === "ArrowLeft") this.flip.flipPrev();
    });
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => this.flip && this.flip.update && this.flip.update(), 200); });
  },

  async open(id, startPage) {
    const ed = EDITIONS.find(e => e.id === id); if (!ed) return;
    this.ed = ed;
    document.getElementById("readerTitle").textContent = tx(ed.title);
    document.getElementById("rDown").hidden = !(ed.pdf || ed.pages);
    document.getElementById("rZoom").hidden = !(ed.pages && !ed.pdf);
    this.closeZoom();
    this.panel.hidden = true;
    this.loading.textContent = t("reader.loading");
    this.loading.hidden = false;
    if (!this.dlg.open) this.dlg.showModal();
    this.teardown();
    const book = document.createElement("div");
    book.className = "book"; book.id = "book";
    this.stage.appendChild(book);

    let ratio = 1.414;
    let portrait = window.innerWidth < 820;
    try {
      if (ed.pdf) {
        this.pdfRender = null;
        const r = await attachPdfBook(book, ed.pdf, (i, n) => { this.loading.textContent = `${t("reader.loading")} ${i}/${n}`; });
        ratio = r.ratio;
        this.labels = Array.from({ length: r.n }, (_, i) => `${t("reader.page")} ${i + 1}`);
        this.pdfRender = r.render;
        this.flip = this.makeFlip(book, ratio, portrait);
        this.flip.loadFromHTML(book.querySelectorAll(".pg"));
      } else if (ed.pages && ed.size) {
        // páginas em imagem (geradas do PDF)
        ratio = ed.size[1] / ed.size[0];
        if (ratio < 1) portrait = true;          // páginas deitadas (mídia kit): uma por vez
        const n = ed.pages;
        this.labels = Array.from({ length: n }, (_, i) => `${t("reader.page")} ${i + 1}`);
        book.innerHTML = Array.from({ length: n }, (_, i) => {
          const hard = i === 0 || i === n - 1;
          return `<div class="pg pg-photo${hard ? " pg-hard" : ""}"${hard ? ' data-density="hard"' : ""}><img src="${pageURL(ed, i + 1)}" alt="${t("reader.page")} ${i + 1}" ${i < 4 ? "" : 'loading="lazy"'} decoding="async"></div>`;
        }).join("");
        this.flip = this.makeFlip(book, ratio, portrait);
        this.flip.loadFromHTML(book.querySelectorAll(".pg"));
      } else {
        const pages = editionPages(ed);
        this.labels = pages.map(p => p.label);
        book.innerHTML = pages.map(p => `<div class="pg${p.hard ? " pg-hard" : ""}" ${p.hard ? 'data-density="hard"' : ""}>${p.html}</div>`).join("");
        const { w, h } = this.size(ratio, portrait);
        fitPages(book, w, h);
        this.flip = this.makeFlip(book, ratio, portrait);
        this.flip.loadFromHTML(book.querySelectorAll(".pg"));
      }
    } catch (err) {
      console.warn(err);
      this.loading.textContent = t("reader.error");
      return;
    }
    this.loading.hidden = true;
    this.flip.on("flip", () => {
      this.sync();
      if (this.pdfRender) {
        const p = (this.flip.getCurrentPageIndex ? this.flip.getCurrentPageIndex() : 0) + 1;
        [p - 1, p, p + 1, p + 2, p + 3].forEach(i => this.pdfRender(i));
      }
    });
    this.flip.on("changeOrientation", () => this.sync());
    if (startPage) this.flip.turnToPage(Math.min(startPage, this.flip.getPageCount() - 1));
    this.sync();
    store.set("lastRead", { id: ed.id });
  },

  size(ratio, portrait) {
    const box = this.stage.getBoundingClientRect();
    const maxH = Math.max(320, box.height - 24);
    const maxWPage = portrait ? box.width - 24 : (box.width - 48) / 2;
    const h = Math.round(Math.min(maxH, maxWPage * ratio));
    return { w: Math.round(h / ratio), h };
  },

  makeFlip(el, ratio, portrait) {
    const { w, h } = this.size(ratio, portrait);
    return new St.PageFlip(el, {
      width: w, height: h,
      size: "fixed",
      showCover: true,
      usePortrait: true,
      maxShadowOpacity: 0.45,
      mobileScrollSupport: false,
      flippingTime: 750,
      startZIndex: 2
    });
  },

  teardown() {
    if (this.flip) { try { this.flip.destroy(); } catch (e) {} this.flip = null; }
    this.pdfRender = null;
    this.stage.querySelectorAll(".book, .stf__parent").forEach(n => n.remove());
  },

  current() { return this.flip ? this.flip.getCurrentPageIndex() : 0; },

  sync() {
    if (!this.flip) return;
    const i = this.current(), n = this.flip.getPageCount();
    const two = this.flip.getOrientation() === "landscape" && i > 0 && i < n - 1;
    const shown = two ? `${i + 1}–${Math.min(i + 2, n)}` : `${i + 1}`;
    this.count.textContent = `${shown} ${t("reader.of")} ${n}`;
    const marks = this.marks();
    const on = marks.includes(i);
    this.markBtn.setAttribute("aria-pressed", on);
    this.markBtn.querySelector("use").setAttribute("href", on ? "#i-bookmark-fill" : "#i-bookmark");
    if (!this.panel.hidden) this.renderPanel();
  },

  marks() { return (store.get("bm", {})[this.ed.id] || []); },

  toggleMark() {
    if (!this.flip) return;
    const all = store.get("bm", {}), i = this.current();
    const list = new Set(all[this.ed.id] || []);
    if (list.has(i)) list.delete(i); else { list.add(i); toast(t("reader.bookmarked")); }
    all[this.ed.id] = [...list].sort((a, b) => a - b);
    store.set("bm", all);
    this.sync();
  },

  togglePanel(btn) {
    this.panel.hidden = !this.panel.hidden;
    btn.setAttribute("aria-expanded", !this.panel.hidden);
    if (!this.panel.hidden) this.renderPanel();
  },

  renderPanel() {
    const m = this.marks();
    this.panel.innerHTML = `<h3>${t("reader.bookmarks")}</h3>` + (m.length
      ? `<ul>${m.map(i => `<li><button type="button" data-go="${i}"><b>${i + 1}</b> ${esc(this.labels[i] || "")}</button></li>`).join("")}</ul>`
      : `<p>${t("reader.noBookmarks")}</p>`);
    this.panel.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { this.flip.flip(+b.dataset.go); });
  },

  share() {
    const url = `${location.origin}${location.pathname}#ler/${this.ed.id}/${this.current() + 1}`;
    shareLink(`${tx(this.ed.title)} | Revista Rio Carnaval e Turismo`, url);
  },

  async saveOffline() {
    try {
      const c = await caches.open("rc-edicoes");
      const urls = [];
      if (this.ed.pages) for (let i = 1; i <= this.ed.pages; i++) urls.push(pageURL(this.ed, i));
      if (this.ed.pdf) urls.push(this.ed.pdf);
      let done = 0;
      for (let i = 0; i < urls.length; i += 8) {
        await c.addAll(urls.slice(i, i + 8));
        done = Math.min(urls.length, i + 8);
        toast(`${t("reader.offlineSaving")} ${done}/${urls.length}`);
      }
      toast(t("reader.offlineDone"));
    } catch (e) { toast(t("reader.error")); }
  },

  /* Ampliar a página atual (texto pequeno no celular) */
  openZoom() {
    if (!this.flip || !this.ed.pages) return;
    const i = this.current() + 1;
    const z = document.getElementById("zoomView");
    z.innerHTML = `<button type="button" class="icon-btn zoom-close" aria-label="${t("close")}"><svg><use href="#i-close"/></svg></button><img src="${pageURL(this.ed, i)}" alt="${t("reader.page")} ${i}">`;
    z.hidden = false;
    z.querySelector(".zoom-close").onclick = () => this.closeZoom();
    const img = z.querySelector("img");
    img.onclick = () => img.classList.toggle("big");
  },
  closeZoom() { const z = document.getElementById("zoomView"); if (z) { z.hidden = true; z.innerHTML = ""; } }
};
