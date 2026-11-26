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

function coverHTML(ed) {
  const [c1, c2, c3] = ed.palette;
  const lines = (tx(ed.coverLines) || []).map(l => `<li>${esc(l)}</li>`).join("");
  return `<div class="cv${isLight(c1) ? " cv-light" : ""}" style="--c1:${c1};--c2:${c2};--c3:${c3}">
    <div class="cv-mast"><span>Revista</span><b>Rio Carnaval</b><span>e Turismo</span></div>
    <div class="cv-meta">${t("arch.number")} ${ed.number} <i></i> ${esc(tx(ed.month))}</div>
    <div class="cv-art">${plumeSVG(c1 === "#FFFFFF" ? c2 : c1, c2 === "#FFFFFF" ? c3 : c2, "#FFE9A8", ed.number)}</div>
    <div class="cv-foot">
      <p class="cv-sub">${esc(tx(ed.subtitle))}</p>
      <p class="cv-title">${esc(tx(ed.title))}</p>
      <ul class="cv-lines">${lines}</ul>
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
      out.push({ html: `<div class="pg-in pg-art" style="--tone:${a.color}"><div class="pg-img">${a.img ? `<img src="${esc(a.img)}" alt="">` : ART.scene(a.art)}</div><p class="pg-sec">${esc(tx(CATEGORIES[a.category]))}</p><h2>${esc(tx(a.title))}</h2><p class="pg-lead">${esc(tx(a.summary))}</p><div class="pg-body">${body}</div><p class="pg-n">${num}</p></div>`, label: tx(a.title) });
    } else if (p.kind === "ad") {
      out.push({ html: `<div class="pg-in pg-ad"><p class="pg-sec">${t("ad.label")}</p><div class="pg-ad-box">${plumeSVG("#F6B819", "#F04E8C", "#FFE9A8", 3)}<h2>${t("reader.adPage")}</h2><p>${t("reader.adPageText")}</p></div><p class="pg-n">${num}</p></div>`, label: t("reader.adPage") });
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

/* ---------- PDF.js sob demanda ---------- */
let pdfjsReady = null;
function loadPdfJs() {
  if (pdfjsReady) return pdfjsReady;
  pdfjsReady = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "vendor/pdf.min.js";
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdf.worker.min.js"; res(window.pdfjsLib); };
    s.onerror = () => { pdfjsReady = null; rej(new Error("pdfjs")); };
    document.head.appendChild(s);
  });
  return pdfjsReady;
}

async function pdfToImages(url, onProgress) {
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument(url).promise;
  const imgs = [];
  let ratio = 1.414;
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    if (i === 1) ratio = base.height / base.width;
    const scale = Math.min(2.2, 1100 / base.width);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = vp.width; canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    imgs.push(canvas.toDataURL("image/jpeg", 0.86));
    onProgress && onProgress(i, doc.numPages);
  }
  return { imgs, ratio };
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
    document.getElementById("readerTitle").textContent = `${tx(ed.title)}, ${tx(ed.subtitle).toLowerCase()}`;
    document.getElementById("rDown").hidden = !ed.pdf;
    this.panel.hidden = true;
    this.loading.textContent = t("reader.loading");
    this.loading.hidden = false;
    if (!this.dlg.open) this.dlg.showModal();
    this.teardown();
    const book = document.createElement("div");
    book.className = "book"; book.id = "book";
    this.stage.appendChild(book);

    let ratio = 1.414;
    const portrait = window.innerWidth < 820;
    try {
      if (ed.type === "pdf" && ed.pdf) {
        const r = await pdfToImages(ed.pdf, (i, n) => { this.loading.textContent = `${t("reader.loading")} ${i}/${n}`; });
        ratio = r.ratio;
        this.labels = r.imgs.map((_, i) => `${t("reader.page")} ${i + 1}`);
        this.flip = this.makeFlip(book, ratio, portrait);
        this.flip.loadFromImages(r.imgs);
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
    this.flip.on("flip", () => this.sync());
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
      const urls = [location.pathname];
      if (this.ed.pdf) urls.push(this.ed.pdf);
      await c.addAll(urls);
      toast(t("reader.offlineDone"));
    } catch (e) { toast(t("reader.error")); }
  }
};
