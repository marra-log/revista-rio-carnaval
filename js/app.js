/* =========================================================
   APP — monta as seções a partir de data.js
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const state = {
  newsCat: "all",
  archMag: "all",
  agendaType: "all",
  spGroup: "all",
  routeKey: "antes",
  mapCats: new Set(Object.keys(PLACE_CATS)),
  cart: store.get("cart", {})
};

const currentEdition = () => EDITIONS.find(e => e.soon) || EDITIONS[0];
const MEDIA_KIT_ID = "midia-kit-2027";

/* ---------- utilidades de interface ---------- */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function shareLink(title, url) {
  if (navigator.share) { navigator.share({ title, url }).catch(() => {}); return; }
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast(t("reader.copy"))).catch(() => prompt(title, url));
}

function openModal(html, cls = "") {
  const m = $("#modal");
  m.className = "modal " + cls;
  $("#modalBody").innerHTML = html;
  if (!m.open) m.showModal();
  return m;
}
function closeModal() { const m = $("#modal"); if (m.open) m.close(); }

function isMember() { return !!store.get("member", false); }

let pdfBusy = false;
async function downloadEdition(ed) {
  if (!ed || !(ed.pdf || ed.pages)) { toast(t("reader.noPdf")); return; }
  if (ed.premium && !isMember()) {
    openModal(`<div class="m-pad m-center"><svg class="ic ic-big"><use href="#i-lock"/></svg>
      <h2 id="modalTitle">${t("paywall.title")}</h2><p>${t("paywall.text")}</p>
      <a class="btn btn-primary" href="/midia-kit#assine" data-close-go>${t("paywall.cta")}</a></div>`);
    if ($("#reader").open) $("#reader").close();
    return;
  }
  const save = (href, name) => { const a = document.createElement("a"); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
  if (ed.pdf) { save(ed.pdf, ed.pdf.split("/").pop()); return; }
  if (pdfBusy) return;
  pdfBusy = true;
  try {
    const blob = await buildPdf(ed, (i, n) => toast(`${t("reader.pdfBuilding")} ${i}/${n}`));
    const url = URL.createObjectURL(blob);
    save(url, `${ed.id}.pdf`);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast(t("reader.pdfReady"));
  } catch (e) { console.warn(e); toast(t("reader.error")); }
  pdfBusy = false;
}

/* ---------- textos fixos ---------- */
function applyStrings() {
  document.documentElement.lang = LANG === "pt" ? "pt-BR" : "en";
  $$("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  $$("[data-i18n-ph]").forEach(el => el.placeholder = t(el.dataset.i18nPh));
  $$("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
}

/* ---------- HERO ---------- */
function renderHero() {
  if (!$("#heroSky").innerHTML) $("#heroSky").innerHTML = ART.skyline();
  $("#heroCoverArt").innerHTML = coverHTML(currentEdition());
  $("#heroCover").setAttribute("aria-label", t("hero.coverHint"));
  const days = Math.ceil((new Date(CONFIG.carnavalStart) - new Date()) / 86400000);
  $("#countdown").innerHTML = days > 0
    ? `<b>${days}</b> <span>${t("hero.countdown")}</span>`
    : `<span>${t("hero.countdownNow")}</span>`;
}

/* ---------- NOTÍCIAS ---------- */
function chips(el, items, active, onPick) {
  el.innerHTML = items.map(([k, label]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === active}">${esc(label)}</button>`).join("");
  $$(".chip", el).forEach(b => b.onclick = () => onPick(b.dataset.k));
}

/* ---------- fotos reais e créditos (js/fotos.js) ---------- */
const photoOf = item => item && item.photo ? PHOTOS[item.photo] : null;
function creditText(p) {
  const who = p && p.by ? p.by : "Rio Carnaval";
  return p && p.by ? `${t("photo.by")}: ${who} / Rio Carnaval (Flickr)` : `${t("photo.by")}: Rio Carnaval / Flickr`;
}
/* legenda de crédito: link para a página da foto no Flickr */
function creditHTML(p, cls = "") {
  return `<a class="credit ${cls}" href="${esc(p.url)}" target="_blank" rel="noopener" title="${esc(creditText(p))}">${esc(creditText(p))}</a>`;
}
/* foto real; sem foto, a ilustração */
function mediaHTML(item, alt = "", { eager = false } = {}) {
  const p = photoOf(item);
  if (p) return `<img src="${esc(p.thumb)}" width="${p.mw}" height="${p.mh}" style="object-position:${esc(p.pos)}" alt="${esc(alt)}" ${eager ? "" : 'loading="lazy" '}decoding="async">`;
  // foto enviada pelo painel: aparece inteira (sem corte), com a própria foto desfocada preenchendo o fundo
  return item.img ? `<img class="img-bg" src="${esc(item.img)}" alt="" aria-hidden="true" loading="lazy" decoding="async"><img class="img-full" src="${esc(item.img)}" alt="${esc(alt)}" ${eager ? "" : 'loading="lazy" '}decoding="async">` : ART.scene(item.art);
}

function renderNews() {
  const cats = [...new Set(ARTICLES.map(a => a.category))];
  chips($("#newsFilters"), [["all", t("news.all")], ...cats.map(c => [c, tx(CATEGORIES[c])])], state.newsCat, k => { state.newsCat = k; renderNews(); });
  const list = ARTICLES.filter(a => state.newsCat === "all" || a.category === state.newsCat);
  $("#newsList").innerHTML = list.map((a, i) => `
    <article class="story${i === 0 ? " story-lead" : ""}" style="--tone:${a.color}">
      <a href="#materia/${a.slug}" class="story-link">
        <div class="story-art">${mediaHTML(a, tx(a.title))}${photoOf(a) ? `<span class="credit credit-flat">${esc(creditText(photoOf(a)))}</span>` : ""}<span class="story-pill">${esc(tx(CATEGORIES[a.category]))}</span></div>
        <div class="story-text">
          <h3>${esc(tx(a.title))}</h3>
          <p class="story-sum">${esc(tx(a.summary))}</p>
          <p class="story-meta">${fmtDate(a.date)}, ${a.readMin} ${t("news.min")}</p>
        </div>
      </a>
    </article>`).join("");
}

function openArticle(slug) {
  const a = ARTICLES.find(x => x.slug === slug); if (!a) return;
  const comments = store.get("comments", {})[slug] || [];
  const rating = store.get("ratings", {})[slug] || 0;
  openModal(`
    <article class="read" style="--tone:${a.color}">
      <div class="read-art">${mediaHTML(a, tx(a.title), { eager: true })}${photoOf(a) ? creditHTML(photoOf(a)) : ""}</div>
      <header class="read-head">
        <p class="story-cat">${esc(tx(CATEGORIES[a.category]))}</p>
        <h2 id="modalTitle">${esc(tx(a.title))}</h2>
        <p class="read-lead">${esc(tx(a.summary))}</p>
        <p class="story-meta">${t("article.by")} ${esc(a.author)}, ${fmtDate(a.date)}</p>
      </header>
      <div class="read-body">${tx(a.body).map(p => `<p>${esc(p)}</p>`).join("")}</div>
      ${Array.isArray(a.fotos) && a.fotos.filter(Boolean).length ? `<div class="read-fotos">${a.fotos.filter(Boolean).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener" class="read-foto"><img src="${esc(u)}" alt="${esc(tx(a.title))} — foto ${i + 1}" loading="lazy" decoding="async"></a>`).join("")}</div>` : ""}
      <div class="read-actions">
        <button class="btn btn-ghost-dark" type="button" id="artShare"><svg class="ic"><use href="#i-share"/></svg>${t("article.share")}</button>
      </div>
      <section class="rate" aria-labelledby="rateT">
        <h3 id="rateT">${t("article.rate")}</h3>
        <div class="stars" role="radiogroup" aria-labelledby="rateT">
          ${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="${n === rating}" aria-label="${n}" data-star="${n}" class="${n <= rating ? "on" : ""}"><svg><use href="#i-star"/></svg></button>`).join("")}
        </div>
      </section>
      <section class="comments" aria-labelledby="comT">
        <h3 id="comT">${t("article.comments")} <span>(${comments.length})</span></h3>
        <ul id="comList">${comments.length ? comments.map(c => `<li><b>${esc(c.n)}</b><p>${esc(c.m)}</p></li>`).join("") : `<li class="muted">${t("article.noComments")}</li>`}</ul>
        <form id="comForm">
          <input name="n" required maxlength="60" placeholder="${t("article.name")}" aria-label="${t("article.name")}">
          <textarea name="m" required maxlength="800" rows="3" placeholder="${t("article.comment")}" aria-label="${t("article.comment")}"></textarea>
          <button class="btn btn-primary" type="submit">${t("article.post")}</button>
        </form>
      </section>
    </article>`, "modal-wide");
  $("#artShare").onclick = () => shareLink(tx(a.title), `${location.origin}${location.pathname}#materia/${slug}`);
  $$("[data-star]").forEach(b => b.onclick = () => {
    const r = store.get("ratings", {}); r[slug] = +b.dataset.star; store.set("ratings", r);
    $$("[data-star]").forEach(x => { const on = +x.dataset.star <= r[slug]; x.classList.toggle("on", on); x.setAttribute("aria-checked", +x.dataset.star === r[slug]); });
    toast(t("article.rated"));
  });
  $("#comForm").onsubmit = e => {
    e.preventDefault();
    const f = e.target, all = store.get("comments", {});
    (all[slug] = all[slug] || []).push({ n: f.n.value.trim(), m: f.m.value.trim() });
    store.set("comments", all);
    openArticle(slug);
  };
}

/* ---------- AGENDA ---------- */
function icsFor(ev) {
  const d = ev.date.replace(/-/g, ""), tm = ev.time.replace(":", "") + "00";
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Revista Rio Carnaval//PT", "BEGIN:VEVENT",
    `UID:${d}-${tm}-${Math.random().toString(36).slice(2)}@revistariocarnaval`,
    `DTSTART;TZID=America/Sao_Paulo:${d}T${tm}`, "DURATION:PT3H",
    `SUMMARY:${tx(ev.title)}`, `LOCATION:${ev.place}, Rio de Janeiro`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
}

function renderAgenda() {
  chips($("#agendaFilters"), [["all", t("agenda.all")], ...Object.keys(EVENT_TYPES).map(k => [k, tx(EVENT_TYPES[k])])], state.agendaType, k => { state.agendaType = k; renderAgenda(); });
  const list = EVENTS.filter(e => state.agendaType === "all" || e.type === state.agendaType).sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
  if (!list.length) { $("#agendaList").innerHTML = `<li class="empty">${t("agenda.empty")}</li>`; return; }
  $("#agendaList").innerHTML = list.map((ev, i) => {
    const d = new Date((normDate(ev.date) || "2000-01-01") + "T12:00:00");
    return `<li class="ev ev-${ev.type}">
      <time class="ev-date" datetime="${ev.date}T${ev.time}">
        <b>${d.getDate()}</b><span>${new Intl.DateTimeFormat(locale(), { month: "short" }).format(d).replace(".", "")}</span>
      </time>
      <div class="ev-main">
        <p class="ev-type">${esc(tx(EVENT_TYPES[ev.type]))}${ev.confirmed ? "" : ` <span class="tbc">${t("agenda.tbc")}</span>`}</p>
        <h3>${esc(tx(ev.title))}</h3>
        <p class="ev-where"><svg class="ic"><use href="#i-pin"/></svg>${esc(ev.place)}, ${new Intl.DateTimeFormat(locale(), { weekday: "long" }).format(d)}, ${ev.time}</p>
      </div>
      <button type="button" class="icon-btn ev-add" data-ev="${EVENTS.indexOf(ev)}" aria-label="${t("agenda.add")}: ${esc(tx(ev.title))}" title="${t("agenda.add")}"><svg><use href="#i-cal"/></svg></button>
    </li>`;
  }).join("");
  $$("[data-ev]").forEach(b => b.onclick = () => {
    const a = document.createElement("a"); a.href = icsFor(EVENTS[+b.dataset.ev]); a.download = "evento-carnaval.ics"; a.click();
  });
}

/* ---------- EDIÇÕES (abas por revista) ---------- */
const shelfEditions = () => EDITIONS.filter(e => e.mag !== "kit");

function renderArchive(keepFilters) {
  const tabs = $("#magTabs");
  const tabList = [{ id: "all", name: t("arch.all") }, ...MAGAZINES];
  tabs.innerHTML = tabList.map(m => {
    const n = shelfEditions().filter(e => (m.id === "all" || e.mag === m.id) && !e.soon).length;
    const on = m.id === state.archMag;
    return `<button type="button" role="tab" id="mag-${m.id}" aria-selected="${on}" aria-controls="archList" tabindex="${on ? 0 : -1}" data-mag="${m.id}">${esc(m.name)}<span>${n ? n + " " + (n === 1 ? t("arch.issue") : t("arch.issues")) : t("arch.soon")}</span></button>`;
  }).join("");
  const ids = tabList.map(m => m.id);
  $$("[data-mag]", tabs).forEach(b => {
    b.onclick = () => { state.archMag = b.dataset.mag; renderArchive(true); };
    b.onkeydown = e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = ids.indexOf(state.archMag); state.archMag = ids[(i + (e.key === "ArrowRight" ? 1 : -1) + ids.length) % ids.length];
      renderArchive(true); $(`#mag-${state.archMag}`).focus();
    };
  });
  $("#archList").setAttribute("aria-labelledby", `mag-${state.archMag}`);
  const yearSel = $("#archYear");
  const y = keepFilters ? yearSel.value : "";
  const years = [...new Set(shelfEditions().filter(e => state.archMag === "all" || e.mag === state.archMag).map(e => e.year))].sort((a, b) => a - b);
  yearSel.innerHTML = `<option value="">${t("arch.anyYear")}</option>` + years.map(v => `<option>${v}</option>`).join("");
  yearSel.value = years.includes(+y) ? y : "";
  filterArchive();
}

function issueCard(e) {
  const tags = (e.soon ? `<span class="tag tag-gold">${t("arch.soon")}</span>` : "") + (e.premium ? `<span class="tag"><svg class="ic"><use href="#i-lock"/></svg>${t("arch.premium")}</span>` : "");
  if (e.soon) return `
    <article class="issue issue-soon">
      <div class="issue-cover issue-cover-static">${coverHTML(e)}</div>
      <div class="issue-info">
        <p class="issue-tags">${tags}</p>
        <h3>${esc(tx(e.title))}</h3>
        <p>${esc(tx(e.note))}</p>
        <p class="issue-release">${esc(tx(e.release))}${e.coverName ? `. ${t("arch.onCover")} ${esc(e.coverName)}` : ""}</p>
        <div class="issue-actions">
          <a class="btn btn-small btn-primary" href="#comunidade">${t("arch.notify")}</a>
          <a class="btn btn-small btn-ghost-light" href="/midia-kit">${t("arch.kit")}</a>
        </div>
      </div>
    </article>`;
  return `
    <article class="issue">
      <button type="button" class="issue-cover" data-read="${e.id}" aria-label="${t("arch.read")}: ${esc(tx(e.title))}">${coverHTML(e)}</button>
      <div class="issue-info">
        <p class="issue-tags">${tags}</p>
        <h3>${esc(tx(e.title))}</h3>
        <p>${esc(tx(e.subtitle))}${e.coverName ? `<br>${t("arch.cover")} ${esc(e.coverName)}` : ""}</p>
        <div class="issue-actions">
          <button type="button" class="btn btn-small btn-primary" data-read="${e.id}">${t("arch.read")}</button>
          <button type="button" class="btn btn-small btn-ghost-light" data-dl="${e.id}" aria-label="${t("reader.download")}: ${esc(tx(e.title))}"><svg class="ic"><use href="#i-download"/></svg>${t("reader.download")}</button>
        </div>
        <p class="issue-pages">${e.pages} ${t("arch.pages")}</p>
        <div hidden>
        </div>
      </div>
    </article>`;
}

function filterArchive() {
  const q = $("#archQ").value.trim().toLowerCase(), y = $("#archYear").value;
  const list = shelfEditions().filter(e => {
    const hay = [tx(e.title), tx(e.subtitle), e.year, e.coverName || "", MAGAZINES.find(m => m.id === e.mag).name].join(" ").toLowerCase();
    return (state.archMag === "all" || e.mag === state.archMag) && (!q || hay.includes(q)) && (!y || String(e.year) === y);
  }).sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));   // ordem crescente: da mais antiga para a mais nova
  if (!list.length) {
    $("#archList").innerHTML = `<div class="empty"><p>${t("arch.empty")}</p><button class="btn btn-ghost-light" type="button" id="archClear">${t("arch.clear")}</button></div>`;
    $("#archClear").onclick = () => { $("#archForm").reset(); filterArchive(); };
    return;
  }
  if (state.archMag === "all") {
    // todas as revistas, agrupadas na ordem das abas
    $("#archList").innerHTML = MAGAZINES.map(m => {
      const group = list.filter(e => e.mag === m.id);
      return group.length ? `<h3 class="shelf-head">${esc(m.name)}</h3>` + group.map(issueCard).join("") : "";
    }).join("");
  } else {
    $("#archList").innerHTML = list.map(issueCard).join("");
  }
  $$("[data-read]", $("#archList")).forEach(b => b.onclick = () => { location.hash = `ler/${b.dataset.read}`; });
  $$("[data-dl]").forEach(b => b.onclick = () => downloadEdition(EDITIONS.find(e => e.id === b.dataset.dl)));
}

/* ---------- GALERIA ---------- */
function renderGallery() {
  $("#galleryList").innerHTML = GALLERY.map((g, i) => `
    <button type="button" class="g-tile${i % 8 === 0 ? " g-big" : i % 8 === 5 ? " g-wide" : ""}" data-g="${i}">
      ${mediaHTML(g, tx(g.caption))}
      ${g.type === "video" ? `<span class="g-play"><svg><use href="#i-play"/></svg><span class="sr">${t("gallery.video")}</span></span>` : ""}
      ${photoOf(g) || g.img ? "" : `<span class="g-tag">${t("gallery.illustration")}</span>`}
      <span class="g-cap">${esc(tx(g.caption))}${photoOf(g) ? `<small class="g-credit">${esc(creditText(photoOf(g)))}</small>` : ""}</span>
    </button>`).join("");
  $$("[data-g]").forEach(b => b.onclick = () => {
    const g = GALLERY[+b.dataset.g];
    let media;
    if (g.type === "video" && g.youtube) media = `<div class="lb-video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(g.youtube)}?autoplay=1" title="${esc(tx(g.caption))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
    else if (photoOf(g)) media = `<img class="lb-img" src="${esc(photoOf(g).img)}" width="${photoOf(g).w}" height="${photoOf(g).h}" alt="${esc(tx(g.caption))}">`;
    else if (g.img) media = `<img class="lb-img" src="${esc(g.img)}" alt="${esc(tx(g.caption))}">`;
    else media = `<div class="lb-art">${ART.scene(g.art)}</div>`;
    const gp = photoOf(g);
    openModal(`${media}<p class="lb-cap" id="modalTitle">${esc(tx(g.caption))}${gp || g.img ? "" : ` <span class="muted-light">(${t("gallery.illustration").toLowerCase()})</span>`}${gp ? `<span class="lb-credit">${creditHTML(gp, "credit-lb")}</span>` : ""}</p>`, "modal-lightbox");
  });
}

/* ---------- QUEM APOIA ---------- */
function renderSupporters() {
  $("#apoioGrid").innerHTML = SUPPORTERS.map(s => {
    const img = `<img src="${esc(s.logo)}" alt="${esc(s.name)}" width="240" height="170" loading="lazy" decoding="async">`;
    return `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${img}</a>` : img}</li>`;
  }).join("");
}

/* ---------- ESCOLAS DE SAMBA (js/escolas.js) ---------- */
const SCHOOL_FIELDS = ["founded", "colors", "president", "enredo", "carnavalesco", "interprete", "mestreBateria", "rainha", "casal", "comissao", "quadra"];
function schoolDesc(s) {
  if (s.desc) return tx(s.desc);
  const parts = [];
  if (s.founded) parts.push(`${t("schools.since")} ${String(s.founded).slice(-4)}`);
  if (s.colors) parts.push(s.colors);
  return parts.join(" · ");
}
function schoolCard(s, list, i) {
  const p = s.photo ? PHOTOS[s.photo] : null;
  const top = p
    ? `<div class="sc-photo"><img src="${esc(p.thumb)}" width="${p.mw}" height="${p.mh}" style="object-position:${esc(p.pos)}" alt="" loading="lazy" decoding="async"><span class="credit credit-flat credit-mini">${esc(p.by || "Rio Carnaval")}</span>${s.logo ? `<img class="sc-flag" src="${esc(s.logo)}" alt="" loading="lazy" decoding="async">` : ""}</div>`
    : `<div class="sc-logo">${s.logo ? `<img src="${esc(s.logo)}" alt="" loading="lazy" decoding="async">` : ""}</div>`;
  return `<article class="school-card">
    <button type="button" class="sc-btn" data-school="${list}:${i}">
      ${top}
      <div class="sc-text">
        <p class="sc-group">${esc([s.group, s.league].filter(Boolean).join(" · "))}</p>
        <h3>${esc(s.name)}</h3>
        ${schoolDesc(s) ? `<p class="sc-desc">${esc(schoolDesc(s))}</p>` : ""}
        ${s.enredo ? `<p class="sc-enredo"><b>${t("schools.enredo")}:</b> ${esc(s.enredo)}</p>` : ""}
        <span class="sc-more">${t("schools.more")} →</span>
      </div>
    </button>
  </article>`;
}
function renderSchools() {
  $("#schoolsRio").innerHTML = SCHOOLS_RIO.map((s, i) => schoolCard(s, "rio", i)).join("");
  const groups = [...new Set(SCHOOLS_SP.map(s => s.group).filter(Boolean))];
  if (state.spGroup !== "all" && !groups.includes(state.spGroup)) state.spGroup = "all";
  chips($("#schoolsSpFilters"), [["all", t("schools.all")], ...groups.map(g => [g, g])], state.spGroup, k => { state.spGroup = k; renderSchools(); });
  $("#schoolsSp").innerHTML = SCHOOLS_SP.map((s, i) => state.spGroup === "all" || s.group === state.spGroup ? schoolCard(s, "sp", i) : "").join("");
  $("#schoolsRioSrc").innerHTML = `${esc(t("schools.sourceRio"))} <a href="https://liesa.org.br/" target="_blank" rel="noopener">liesa.org.br</a>`;
  $("#schoolsSpSrc").innerHTML = `${esc(t("schools.sourceSp"))} <a href="https://ligasp.com.br/" target="_blank" rel="noopener">ligasp.com.br</a>`;
  $$("[data-school]").forEach(b => b.onclick = () => { const [l, i] = b.dataset.school.split(":"); openSchool((l === "rio" ? SCHOOLS_RIO : SCHOOLS_SP)[+i]); });
}
function openSchool(s) {
  if (!s) return;
  const p = s.photo ? PHOTOS[s.photo] : null;
  const rows = SCHOOL_FIELDS.filter(k => s[k]).map(k => `<div><dt>${t("schools." + k)}</dt><dd>${esc(s[k])}</dd></div>`).join("");
  const link = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const ig = s.instagram ? s.instagram.replace(/^@/, "") : "";
  openModal(`${p ? `<figure class="sm-photo"><img src="${esc(p.img)}" width="${p.w}" height="${p.h}" alt="${esc(s.name)}">${creditHTML(p, "credit-lb")}</figure>` : ""}
    <div class="m-pad school-modal">
      <div class="sm-head">${s.logo ? `<img class="sm-logo" src="${esc(s.logo)}" alt="${esc(t("schools.source"))}: ${esc(s.logoCredit || "")}">` : ""}
        <div><p class="sc-group">${esc([s.group, s.league].filter(Boolean).join(" · "))}</p><h2 id="modalTitle">${esc(s.name)}</h2>${s.fullname ? `<p class="muted">${esc(s.fullname)}</p>` : ""}</div></div>
      ${s.desc ? `<p>${esc(tx(s.desc))}</p>` : ""}
      ${s.parade ? `<p class="sm-parade">${esc(s.parade)}</p>` : ""}
      ${rows ? `<dl class="sm-facts">${rows}</dl>` : ""}
      <p class="sm-links">${s.site ? link(s.site, t("schools.site")) : ""}${ig ? link("https://www.instagram.com/" + ig, "@" + ig) : ""}</p>
      <p class="sm-src">${t("schools.source")}: ${link(s.source, s.sourceName || s.source)}${s.logoCredit ? ` · ${esc(s.logoCredit)}` : ""}</p>
    </div>`, "modal-school");
}

/* ---------- TURISMO ---------- */
function renderRoutes() {
  const keys = Object.keys(ROUTES);
  $("#routeTabs").innerHTML = keys.map(k => `<button type="button" role="tab" id="tab-${k}" aria-selected="${k === state.routeKey}" aria-controls="routePanel" tabindex="${k === state.routeKey ? 0 : -1}" data-route="${k}">${esc(tx(ROUTES[k].label))}</button>`).join("");
  $$("[data-route]").forEach(b => {
    b.onclick = () => { state.routeKey = b.dataset.route; renderRoutes(); $(`#tab-${state.routeKey}`).focus(); };
    b.onkeydown = e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = keys.indexOf(state.routeKey), n = keys[(i + (e.key === "ArrowRight" ? 1 : -1) + keys.length) % keys.length];
      state.routeKey = n; renderRoutes(); $(`#tab-${n}`).focus();
    };
  });
  const r = ROUTES[state.routeKey];
  const p = $("#routePanel"); p.setAttribute("aria-labelledby", `tab-${state.routeKey}`);
  p.innerHTML = `<p class="route-when">${esc(tx(r.when))}</p><ol class="route-steps">${r.stops.map(s => `<li>${esc(tx(s))}</li>`).join("")}</ol>`;
}

let map, mapLayers = {};
function initMap() {
  const el = $("#map");
  if (map || !window.L) { if (!window.L) el.innerHTML = `<p class="map-off">${t("tour.mapOffline")}</p>`; return; }
  map = window.L.map(el, { scrollWheelZoom: false, tap: true }).setView([-22.93, -43.19], 12);
  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" }).addTo(map);
  drawMarkers();
}
function drawMarkers() {
  if (!map) return;
  Object.values(mapLayers).forEach(l => l.remove()); mapLayers = {};
  Object.keys(PLACE_CATS).forEach(cat => {
    mapLayers[cat] = window.L.layerGroup(PLACES.filter(p => p.cat === cat).map(p =>
      window.L.circleMarker([p.lat, p.lng], { radius: 9, color: "#0D285C", weight: 2, fillColor: PLACE_CATS[cat].color, fillOpacity: 1 })
        .bindPopup(`<b>${esc(p.name)}</b><br>${esc(tx(p.note))}`)));
    if (state.mapCats.has(cat)) mapLayers[cat].addTo(map);
  });
}
function renderMapFilters() {
  const el = $("#mapFilters");
  el.innerHTML = Object.entries(PLACE_CATS).map(([k, c]) => `<button type="button" class="chip" data-mc="${k}" aria-pressed="${state.mapCats.has(k)}"><i style="background:${c.color}"></i>${esc(tx(c))}</button>`).join("");
  $$("[data-mc]", el).forEach(b => b.onclick = () => {
    const k = b.dataset.mc; state.mapCats.has(k) ? state.mapCats.delete(k) : state.mapCats.add(k);
    renderMapFilters(); drawMarkers();
  });
}

function renderTips() {
  $("#tipsList").innerHTML = TIPS.map(tp => `<div class="tip tip-${tp.key}"><h4>${esc(tx(tp.title))}</h4><ul>${tp.items.map(i => `<li>${esc(tx(i))}</li>`).join("")}</ul></div>`).join("");
  $("#partnerList").innerHTML = PARTNER_SLOTS.map(p => `<li><b>${esc(tx(p))}</b><span>${t("tour.partnerSlot")}</span></li>`).join("");
  $("#partnerCta").href = whatsLink(LANG === "pt" ? "Olá! Quero ser parceiro da Revista Rio Carnaval e Turismo." : "Hi! I'd like to partner with Revista Rio Carnaval e Turismo.");
  $("#partnerCta").target = "_blank";
}

/* ---------- COMUNIDADE ---------- */
function renderPoll() {
  const voted = store.get("poll", {})[POLL.id];
  const el = $("#poll");
  el.innerHTML = `<h3>${t("comm.poll")}</h3><p class="poll-q">${esc(tx(POLL.question))}</p>
    <form id="pollForm"><fieldset ${voted ? "disabled" : ""}><legend class="sr">${esc(tx(POLL.question))}</legend>
      ${POLL.options.map(o => `<label class="opt${voted === o ? " opt-on" : ""}"><input type="radio" name="o" value="${esc(o)}" ${voted === o ? "checked" : ""} required><span>${esc(o)}</span></label>`).join("")}
    </fieldset>
    ${voted ? `<p class="form-msg ok">${t("comm.voted")}</p><button type="button" class="btn btn-ghost-dark" id="pollReset">${t("comm.change")}</button>` : `<button class="btn btn-primary" type="submit">${t("comm.vote")}</button>`}
    </form>`;
  $("#pollForm").onsubmit = e => {
    e.preventDefault();
    const v = new FormData(e.target).get("o"); if (!v) return;
    const all = store.get("poll", {}); all[POLL.id] = v; store.set("poll", all); renderPoll(); toast(t("comm.voted"));
  };
  const r = $("#pollReset"); if (r) r.onclick = () => { const all = store.get("poll", {}); delete all[POLL.id]; store.set("poll", all); renderPoll(); };
}

/* ---------- CRÉDITOS DAS FOTOS (rodapé) ---------- */
function renderCredits() {
  if (!$("#creditsList")) return;
  const rows = [];
  GALLERY.forEach(g => { const p = photoOf(g); if (p) rows.push([t("credits.in.gallery"), tx(g.caption), p]); });
  ARTICLES.forEach(a => { const p = photoOf(a); if (p) rows.push([t("credits.in.news"), tx(a.title), p]); });
  INSTA_PHOTOS.forEach(k => rows.push([t("credits.in.insta"), "", PHOTOS[k]]));
  Object.values(BANNERS).forEach(b => { const p = photoOf(b); if (p) rows.push([t("credits.in.banner"), tx(b.title), p]); });
  SCHOOLS_RIO.forEach(s => { const p = s.photo && PHOTOS[s.photo]; if (p) rows.push([t("nav.escolasRio"), s.name, p]); });
  $("#creditsList").innerHTML = rows.map(([where, what, p]) =>
    `<li><span class="cr-where">${esc(where)}${what ? `: ${esc(what)}` : ""}</span> <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(creditText(p))}</a></li>`).join("");
}

function renderInsta() {
  $("#instaGrid").innerHTML = INSTA_PHOTOS.map(k => { const p = PHOTOS[k]; return `<a class="insta-tile" href="${esc(p.url)}" target="_blank" rel="noopener" title="${esc(creditText(p))}"><img src="${esc(p.thumb)}" width="${p.mw}" height="${p.mh}" style="object-position:${esc(p.pos)}" alt="${esc(creditText(p))}" loading="lazy" decoding="async"><span class="credit credit-flat credit-mini">${esc(p.by || "Rio Carnaval")}</span></a>`; }).join("");
  const url = `https://www.instagram.com/${CONFIG.instagram}`;
  $("#instaLink").href = url; $("#footInsta").href = url;
}

async function sendForm(kind, data) {
  // Se CONFIG.formEndpoint estiver preenchido (Formspree, Supabase, etc.), envia de verdade.
  if (CONFIG.formEndpoint) {
    const r = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ tipo: kind, ...data }) });
    if (!r.ok) throw new Error("form");
  } else {
    const list = store.get("inbox", []); list.push({ kind, ...data, at: new Date().toISOString() }); store.set("inbox", list);
  }
}

function bindForms() {
  $("#newsForm").onsubmit = async e => {
    e.preventDefault();
    const input = $("#newsEmail"), msg = $("#newsMsg");
    if (!input.checkValidity()) { msg.textContent = t("comm.emailError"); msg.className = "form-msg err"; input.focus(); return; }
    try { await sendForm("newsletter", { email: input.value }); msg.textContent = t("comm.subscribed"); msg.className = "form-msg ok"; e.target.reset(); }
    catch (err) { msg.textContent = t("reader.error"); msg.className = "form-msg err"; }
  };
  $("#contactForm").onsubmit = async e => {
    e.preventDefault();
    const f = e.target, msg = $("#contactMsg");
    try { await sendForm("contato", { nome: f.nome.value, email: f.email.value, mensagem: f.msg.value }); msg.textContent = t("footer.sent"); msg.className = "form-msg ok"; f.reset(); }
    catch (err) { msg.textContent = t("reader.error"); msg.className = "form-msg err"; }
  };
}

/* ---------- ASSINATURA ---------- */
function renderPlans() {
  const pl = $("#planList"); if (!pl) return;
  pl.innerHTML = PLANS.map(p => `
    <div class="plan${p.highlight ? " plan-hi" : ""}">
      ${p.highlight ? `<p class="plan-flag">${t("plans.popular")}</p>` : ""}
      <h3>${esc(tx(p.name))}</h3>
      <p class="plan-price">${p.price ? `<b>${money(p.price)}</b><span>${t("plans.month")}</span>` : `<b>${t("plans.free")}</b>`}</p>
      <ul>${tx(p.perks).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      ${p.price
        ? `<a class="btn ${p.highlight ? "btn-primary" : "btn-ghost-light"}" target="_blank" rel="noopener" href="${whatsLink((LANG === "pt" ? "Olá! Quero assinar o plano " : "Hi! I'd like to subscribe to the plan ") + tx(p.name) + ".")}">${t("plans.choose")}</a>`
        : `<a class="btn btn-ghost-light" href="#edicoes">${t("plans.current")}</a>`}
    </div>`).join("");
}

/* ---------- LOJA ---------- */
function productArt(p) {
  if (p.img) return `<img src="${esc(p.img)}" alt="" loading="lazy">`;
  if (p.art === "cover") return `<span class="pa-cover">${coverHTML(currentEdition())}</span>`;
  if (p.art === "poster") return `<span class="pa-poster">${coverHTML(currentEdition())}</span>`;
  return ART.product(p.art);
}
function renderShop() {
  $("#productList").innerHTML = PRODUCTS.map(p => `
    <article class="product">
      <div class="product-art" style="--tone:${p.tone}" aria-hidden="true">${productArt(p)}</div>
      <h3>${esc(tx(p.name))}</h3>
      <p class="price">${money(p.price)}</p>
      <button type="button" class="btn btn-small btn-dark" data-add="${p.id}">${t("shop.add")}</button>
    </article>`).join("");
  $$("[data-add]").forEach(b => b.onclick = () => { addToCart(b.dataset.add, 1); toast(t("shop.added")); });
}
function addToCart(id, n) {
  state.cart[id] = Math.max(0, (state.cart[id] || 0) + n);
  if (!state.cart[id]) delete state.cart[id];
  store.set("cart", state.cart); updateCartBadge();
}
function updateCartBadge() {
  const n = Object.values(state.cart).reduce((a, b) => a + b, 0), b = $("#cartCount");
  b.textContent = n; b.hidden = !n;
}
function openCart() {
  const items = Object.entries(state.cart).map(([id, q]) => ({ p: PRODUCTS.find(x => x.id === id), q })).filter(x => x.p);
  const total = items.reduce((s, x) => s + x.p.price * x.q, 0);
  openModal(`<div class="m-pad"><h2 id="modalTitle">${t("cart.title")}</h2>
    ${items.length ? `<ul class="cart">${items.map(x => `<li>
        <span class="cart-name">${esc(tx(x.p.name))}<small>${money(x.p.price)}</small></span>
        <span class="qty"><button type="button" data-q="${x.p.id}" data-d="-1" aria-label="−1">−</button><b>${x.q}</b><button type="button" data-q="${x.p.id}" data-d="1" aria-label="+1">+</button></span>
      </li>`).join("")}</ul>
      <p class="cart-total"><span>${t("cart.total")}</span><b>${money(total)}</b></p>
      <a class="btn btn-primary btn-block" id="checkout" target="_blank" rel="noopener"><svg class="ic"><use href="#i-whats"/></svg>${t("cart.checkout")}</a>`
      : `<p class="muted">${t("cart.empty")}</p><a class="btn btn-dark" href="#loja" data-close-go>${t("nav.loja")}</a>`}
  </div>`);
  $$("[data-q]").forEach(b => b.onclick = () => { addToCart(b.dataset.q, +b.dataset.d); openCart(); });
  const c = $("#checkout");
  if (c) {
    const lines = items.map(x => `${x.q}x ${tx(x.p.name)} (${money(x.p.price * x.q)})`).join("\n");
    c.href = whatsLink(`${LANG === "pt" ? "Olá! Quero fazer este pedido na loja da revista:" : "Hi! I'd like to order from the magazine shop:"}\n${lines}\n${t("cart.total")}: ${money(total)}`);
  }
}

/* ---------- BANNERS ---------- */
const _carousels = [];
function stopCarousels() { _carousels.splice(0).forEach(c => clearInterval(c.tm)); }

function renderBanners() {
  stopCarousels();
  const items = (typeof PARTNER_BANNERS !== "undefined" ? PARTNER_BANNERS : []).filter(b => b && b.active !== false && (b.img || b.imgMobile));
  ["banner-topo", "banner-meio"].forEach((id, offset) => {
    const el = document.getElementById(id); if (!el) return;
    if (!items.length) { el.innerHTML = ""; return; }
    const start = offset % items.length;
    const slides = items.slice(start).concat(items.slice(0, start));
    el.innerHTML = `<span class="adslot-label">${t("ad.label")}</span>
      <div class="ad-carousel" data-carousel>
        <div class="ad-track">${slides.map(b => {
          const href = b.link || "";
          const pic = `<picture>${b.imgMobile ? `<source media="(max-width: 640px)" srcset="${esc(b.imgMobile)}">` : ""}<img src="${esc(b.img)}" alt="${esc(b.alt || b.name || "")}" width="1200" height="300" loading="lazy" decoding="async"></picture>`;
          return href
            ? `<a class="ad-slide" href="${esc(href)}" ${href.startsWith("/") || href.startsWith("#") ? "" : 'target="_blank" rel="noopener sponsored"'}>${pic}</a>`
            : `<div class="ad-slide">${pic}</div>`;
        }).join("")}</div>
        <div class="ad-dots" role="tablist">${slides.map((_, i) => `<button type="button" aria-label="${i + 1}" aria-current="${i === 0}"></button>`).join("")}</div>
      </div>`;
    bindCarousel(el.querySelector("[data-carousel]"), slides.length);
  });
}

function bindCarousel(root, n) {
  if (!root || n < 2) return;
  const track = root.querySelector(".ad-track");
  const dots = [...root.querySelectorAll(".ad-dots button")];
  let i = 0, tm, paused = false, startX = 0, dx = 0, down = false;
  const go = k => { i = (k + n) % n; track.style.transform = `translateX(${-i * 100}%)`; dots.forEach((d, j) => d.setAttribute("aria-current", j === i)); };
  const tick = () => { if (!paused) go(i + 1); };
  const st = { tm: null };
  const play = () => { clearInterval(st.tm); st.tm = setInterval(tick, 5000); };
  dots.forEach((d, j) => d.onclick = ev => { ev.stopPropagation(); go(j); play(); });
  root.addEventListener("mouseenter", () => { paused = true; });
  root.addEventListener("mouseleave", () => { paused = false; });
  root.addEventListener("focusin", () => { paused = true; });
  root.addEventListener("focusout", () => { paused = false; });
  root.addEventListener("pointerdown", e => {
    if (e.target.closest(".ad-dots")) return;
    down = true; startX = e.clientX; dx = 0; paused = true;
  });
  root.addEventListener("pointermove", e => { if (down) dx = e.clientX - startX; });
  root.addEventListener("pointerup", () => {
    if (!down) return;
    down = false; paused = false;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    play();
  });
  play();
  _carousels.push(st);
}

/* ---------- ANUNCIE ---------- */
function renderAds() {
  const brl = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(v);
  const fl = $("#formatList"), fa = $("#factList"), wa = $("#adsWhats");
  if (fl) fl.innerHTML = AD_FORMATS.map(f => `<li><div><h4>${esc(tx(f.title))}</h4>${f.spec ? `<p>${esc(tx(f.spec))}</p>` : ""}</div><b>${brl(f.price)}</b></li>`).join("");
  if (fa) fa.innerHTML = AD_FACTS.map(f => `<li><b>${esc(f.big)}</b><span>${esc(tx(f.label))}</span></li>`).join("");
  if (wa) {
    const msg = LANG === "pt" ? "Olá! Quero anunciar na edição especial Carnaval 2027 da Rio Carnaval & Turismo." : "Hi! I'd like to advertise in the Rio Carnaval & Turismo Carnival 2027 special issue.";
    wa.href = whatsLink(msg);
  }
}

/* ---------- LOGIN e BUSCA ---------- */
function openLogin() {
  openModal(`<div class="m-pad m-center"><h2 id="modalTitle">${t("login.title")}</h2><p>${t("login.text")}</p>
    <div class="login-btns">
      <button type="button" class="btn btn-block btn-social" data-soon>Google<span class="sr">: ${t("login.google")}</span></button>
      <button type="button" class="btn btn-block btn-social" data-soon>Facebook<span class="sr">: ${t("login.facebook")}</span></button>
    </div>
    <p class="muted small">${t("login.soon")}</p></div>`);
  $$("[data-soon]").forEach((b, i) => { b.firstChild.textContent = i ? t("login.facebook") : t("login.google"); b.onclick = () => toast(t("login.soon")); });
}

function openSearch() {
  openModal(`<div class="m-pad"><h2 id="modalTitle">${t("search.title")}</h2>
    <label class="field field-light"><svg class="ic"><use href="#i-search"/></svg><input type="search" id="gq" placeholder="${t("search.placeholder")}" aria-label="${t("search.title")}" autofocus></label>
    <div id="gres" aria-live="polite"></div></div>`, "modal-search");
  const run = () => {
    const q = $("#gq").value.trim().toLowerCase();
    if (q.length < 2) { $("#gres").innerHTML = ""; return; }
    const arts = ARTICLES.filter(a => [tx(a.title), tx(a.summary), tx(CATEGORIES[a.category])].join(" ").toLowerCase().includes(q));
    const eds = shelfEditions().filter(e => !e.soon && [tx(e.title), tx(e.subtitle), e.year, e.coverName || ""].join(" ").toLowerCase().includes(q));
    const evs = EVENTS.filter(e => [tx(e.title), e.place, tx(EVENT_TYPES[e.type])].join(" ").toLowerCase().includes(q));
    const grp = (title, rows) => rows.length ? `<h3>${title}</h3><ul class="sres">${rows.join("")}</ul>` : "";
    const html = grp(t("search.articles"), arts.map(a => `<li><a href="#materia/${a.slug}">${esc(tx(a.title))}</a></li>`))
      + grp(t("search.editions"), eds.map(e => `<li><a href="#ler/${e.id}">${esc(tx(e.title))}${e.coverName ? `, ${esc(e.coverName)}` : ""}</a></li>`))
      + grp(t("search.events"), evs.map(e => `<li><a href="#agenda" data-close-go>${fmtDate(e.date, { day: "numeric", month: "short" })}: ${esc(tx(e.title))}</a></li>`));
    $("#gres").innerHTML = html || `<p class="muted">${t("search.empty")}</p>`;
  };
  $("#gq").oninput = run;
}

/* ---------- ROTAS POR HASH (links compartilháveis) ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith("ler/")) {
    const [, id, p] = h.split("/");
    closeModal();
    Reader.open(id, p ? Math.max(0, +p - 1) : 0);
  } else if (h.startsWith("materia/")) {
    if ($("#reader").open) $("#reader").close();
    openArticle(h.split("/")[1]);
  }
}
function clearRouteHash() {
  if (/^#(ler|materia)\//.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
}

/* ---------- ACESSIBILIDADE ---------- */
function applyA11y() {
  const fs = store.get("fs", 100), hc = store.get("hc", false);
  document.documentElement.style.fontSize = fs + "%";
  document.documentElement.classList.toggle("hc", hc);
  $("#contrastBtn").setAttribute("aria-pressed", hc);
}

/* ---------- PWA ---------- */
let installEvt;
function initPWA() {
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; $$(".install-btn").forEach(b => b.hidden = false); });
  $$(".install-btn").forEach(b => b.onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; b.hidden = true; });
  window.addEventListener("appinstalled", () => toast(t("install.done")));
}

/* ---------- MENU ---------- */
function setMenu(open) {
  const d = $("#drawer"), b = $("#menuBtn");
  d.hidden = !open; b.setAttribute("aria-expanded", open);
  b.setAttribute("aria-label", t(open ? "nav.close" : "nav.menu"));
  b.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  document.body.classList.toggle("menu-open", open);
}

/* ---------- RENDER GERAL ---------- */
function renderAll() {
  applyStrings();
  renderHero(); renderNews(); renderSupporters(); renderSchools(); renderAgenda(); renderArchive(true); renderGallery();
  renderRoutes(); renderMapFilters(); drawMarkers(); renderTips();
  renderPoll(); renderInsta(); renderCredits(); renderPlans(); renderShop(); renderAds(); renderBanners();
  $("#footWhats").href = whatsLink(); $("#whatsFloat").href = whatsLink();
  $("#footMail").href = "mailto:" + CONFIG.email; $("#footMail").textContent = CONFIG.email;
  $("#footPhone").textContent = CONFIG.phone; $("#footAddress").textContent = CONFIG.address;
  $("#year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadContent();
  Reader.init();
  renderAll(); updateCartBadge(); applyA11y(); bindForms(); initPWA();

  $$(".lang button").forEach(b => b.onclick = () => { LANG = b.dataset.lang; store.set("lang", LANG); renderAll(); });
  $("#menuBtn").onclick = () => setMenu($("#drawer").hidden);
  $$("#drawer a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#drawer").hidden) setMenu(false); });

  const adsDown = $("#adsKitDown");
  if (adsDown) adsDown.onclick = () => downloadEdition(EDITIONS.find(e => e.id === MEDIA_KIT_ID));
  const adsRead = $("#adsKitRead");
  if (adsRead && adsRead.tagName === "BUTTON") adsRead.onclick = () => { location.href = "/midia-kit"; };
  const openGuide = () => openModal(`<div class="lb-zoom"><img src="assets/fotos/guia-da-sapucai.jpg" alt="${esc(t("tour.guide"))}"></div><p class="lb-cap" id="modalTitle">${t("tour.guide")}</p>`, "modal-lightbox modal-guide");
  $("#guiaOpen").onclick = $("#guiaBtn").onclick = openGuide;

  $("#archQ").oninput = filterArchive;
  $("#archYear").onchange = filterArchive;
  $("#archForm").onsubmit = e => e.preventDefault();

  $("#fontUp").onclick = () => { store.set("fs", Math.min(130, store.get("fs", 100) + 10)); applyA11y(); };
  $("#fontDown").onclick = () => { store.set("fs", Math.max(90, store.get("fs", 100) - 10)); applyA11y(); };
  $("#contrastBtn").onclick = () => { store.set("hc", !store.get("hc", false)); applyA11y(); };

  // abre modais pelos botões com data-open
  document.addEventListener("click", e => {
    const op = e.target.closest("[data-open]");
    if (op) { setMenu(false); ({ search: openSearch, login: openLogin, cart: openCart })[op.dataset.open](); return; }
    if (e.target.closest("[data-close]")) { const d = e.target.closest("dialog"); d && d.close(); return; }
    if (e.target.closest("[data-close-go]")) { closeModal(); if ($("#reader").open) $("#reader").close(); }
    if (e.target.closest("#gres a")) closeModal();
  });
  // clicar fora fecha o modal
  $("#modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });
  $("#modal").addEventListener("close", () => { clearRouteHash(); $("#modalBody").innerHTML = ""; });
  $("#reader").addEventListener("close", clearRouteHash);

  // mapa só carrega quando a seção aparece
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { initMap(); io.disconnect(); } }, { rootMargin: "300px" });
  io.observe($("#map"));

  // cabeçalho muda ao rolar
  const top = $("#topo");
  const onScroll = () => top.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  window.addEventListener("hashchange", route);
  route();
});
