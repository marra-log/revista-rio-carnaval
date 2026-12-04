/* Página /midia-kit — kit, formatos, preços e planos (sem o restante da home). */
const $ = (s, el = document) => el.querySelector(s);
const MEDIA_KIT_ID = "midia-kit-2027";

function applyStrings() {
  document.documentElement.lang = LANG === "pt" ? "pt-BR" : "en";
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
}

function renderAds() {
  const brl = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(v);
  const fl = $("#formatList"), fa = $("#factList"), wa = $("#adsWhats");
  if (fl) fl.innerHTML = AD_FORMATS.map(f => `<li><div><h4>${esc(tx(f.title))}</h4>${f.spec ? `<p>${esc(tx(f.spec))}</p>` : ""}</div><b>${brl(f.price)}</b></li>`).join("");
  if (fa) fa.innerHTML = AD_FACTS.map(f => `<li><b>${esc(f.big)}</b><span>${esc(tx(f.label))}</span></li>`).join("");
  if (wa) {
    const msg = LANG === "pt"
      ? "Olá! Quero anunciar na edição especial Carnaval 2027 da Rio Carnaval & Turismo."
      : "Hi! I'd like to advertise in the Rio Carnaval & Turismo Carnival 2027 special issue.";
    wa.href = whatsLink(msg);
  }
}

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
        : `<a class="btn btn-ghost-light" href="/#edicoes">${t("plans.current")}</a>`}
    </div>`).join("");
}

async function downloadEdition(ed) {
  if (!ed || !ed.pdf) return;
  const a = document.createElement("a");
  a.href = ed.pdf;
  a.download = (ed.pdf.split("/").pop() || "edicao.pdf").split("?")[0];
  a.rel = "noopener";
  a.target = "_blank";
  document.body.appendChild(a); a.click(); a.remove();
}

async function sendForm(kind, data) {
  if (CONFIG.formEndpoint) {
    const r = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ tipo: kind, ...data }) });
    if (!r.ok) throw new Error("form");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadContent();
  Reader.init();
  applyStrings();
  renderAds();
  renderPlans();
  const kit = EDITIONS.find(e => e.id === MEDIA_KIT_ID);
  const read = $("#adsKitRead"), down = $("#adsKitDown");
  if (read) read.onclick = () => kit && Reader.open(kit.id, 0);
  if (down) down.onclick = () => kit && downloadEdition(kit);
  const mail = $("#footMail"); if (mail) { mail.href = "mailto:" + CONFIG.email; mail.textContent = CONFIG.email; }
  const phone = $("#footPhone"); if (phone) phone.textContent = CONFIG.phone;
  const addr = $("#footAddress"); if (addr) addr.textContent = CONFIG.address;
  const fw = $("#footWhats"), fl = $("#whatsFloat");
  if (fw) fw.href = whatsLink();
  if (fl) fl.href = whatsLink();
  const year = $("#year"); if (year) year.textContent = new Date().getFullYear();
  const insta = $("#footInsta"); if (insta) insta.href = "https://www.instagram.com/" + CONFIG.instagram;

  document.querySelectorAll(".lang button").forEach(b => b.onclick = () => {
    LANG = b.dataset.lang; store.set("lang", LANG);
    applyStrings(); renderAds(); renderPlans();
    document.querySelectorAll(".lang button").forEach(x => x.setAttribute("aria-pressed", x.dataset.lang === LANG));
  });
  document.querySelectorAll(".lang button").forEach(x => x.setAttribute("aria-pressed", x.dataset.lang === LANG));

  const drawer = $("#drawer"), menuBtn = $("#menuBtn");
  const setMenu = open => {
    if (!drawer || !menuBtn) return;
    drawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    document.body.classList.toggle("menu-open", open);
  };
  if (menuBtn) menuBtn.onclick = () => setMenu(drawer.hidden);
  if (drawer) drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));

  const contrast = $("#contrastBtn");
  const applyA11y = () => {
    const fs = store.get("fs", 100), hc = store.get("hc", false);
    document.documentElement.style.fontSize = fs + "%";
    document.documentElement.classList.toggle("hc", hc);
    if (contrast) contrast.setAttribute("aria-pressed", hc);
  };
  const fontUp = $("#fontUp"), fontDown = $("#fontDown");
  if (fontUp) fontUp.onclick = () => { store.set("fs", Math.min(130, store.get("fs", 100) + 10)); applyA11y(); };
  if (fontDown) fontDown.onclick = () => { store.set("fs", Math.max(90, store.get("fs", 100) - 10)); applyA11y(); };
  if (contrast) contrast.onclick = () => { store.set("hc", !store.get("hc", false)); applyA11y(); };
  applyA11y();

  const form = $("#contactForm");
  if (form) form.onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target, msg = $("#contactMsg");
    try {
      await sendForm("contato", { nome: f.nome.value, email: f.email.value, mensagem: f.msg.value });
      msg.textContent = t("footer.sent"); msg.className = "form-msg ok"; f.reset();
    } catch (err) { msg.textContent = t("reader.error"); msg.className = "form-msg err"; }
  };
});
