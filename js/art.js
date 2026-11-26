/* =========================================================
   ILUSTRAÇÕES DA REVISTA (SVG gerado, sem fotos)
   Usadas enquanto não há fotos reais. Para trocar por foto,
   preencha o campo "img" do item em data.js.
   ========================================================= */
const ART = (() => {
  const C = { anil: "#1B1F5E", deep: "#12154A", soft: "#2A2F7E", mid: "#3A40A0", rosa: "#F04E8C", ouro: "#F6B819", verde: "#0E8A5F", sol: "#FFEFC2", luz: "#FFE9A8", papel: "#F5F4FA" };
  let uid = 0;
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const wrap = (body, defs = "") => `<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>${defs}</defs>${body}</svg>`;
  const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const confetti = (r, n, colors, area = [0, 0, 400, 260]) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = area[0] + r() * area[2], y = area[1] + r() * area[3], c = colors[i % colors.length], a = Math.round(r() * 180);
      s += i % 3 ? `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="7" height="3.4" rx="1" fill="${c}" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${c}"/>`;
    }
    return s;
  };
  const plume = (cx, cy, len, n, spread, colors, w = 0.14) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = -spread / 2 + (spread / (n - 1)) * i, l = len * (0.86 + 0.14 * Math.cos(i * 1.7));
      s += `<g transform="rotate(${a.toFixed(1)} ${cx} ${cy})"><path d="M${cx} ${cy} C${cx - l * w} ${cy - l * .55} ${cx - l * w * .7} ${cy - l} ${cx} ${cy - l} C${cx + l * w * .7} ${cy - l} ${cx + l * w} ${cy - l * .55} ${cx} ${cy}Z" fill="${colors[i % colors.length]}"/><path d="M${cx} ${cy} L${cx} ${cy - l + 5}" stroke="${C.luz}" stroke-width="1" opacity=".5"/></g>`;
    }
    return s;
  };
  const stars = (r, n, h) => { let s = ""; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 400).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(r() * 1.2 + .4).toFixed(1)}" fill="#fff" opacity="${(r() * .6 + .3).toFixed(2)}"/>`; return s; };

  /* Rio: Corcovado, Pão de Açúcar e mar */
  function rio(night) {
    const id = "g" + (++uid), r = rnd(7);
    const sky = night ? [[0, C.deep], [1, C.mid]] : [[0, C.rosa], [.65, "#F98A6A"], [1, C.ouro]];
    return wrap(`
      <rect width="400" height="260" fill="url(#${id})"/>
      ${night ? stars(r, 40, 150) + `<circle cx="300" cy="50" r="16" fill="${C.luz}"/>` : `<circle cx="215" cy="168" r="50" fill="${C.luz}" opacity=".95"/>`}
      <path d="M0 260 L0 132 Q32 116 58 84 L76 58 L90 78 Q122 128 168 168 L214 260Z" fill="${night ? C.deep : C.anil}" opacity="${night ? 1 : .92}"/>
      <g fill="${C.luz}"><rect x="74.5" y="40" width="3.5" height="19"/><rect x="66" y="44.5" width="20.5" height="3"/></g>
      <path d="M232 260 Q248 196 290 188 Q324 192 336 260Z" fill="${night ? C.soft : C.soft}"/>
      <path d="M306 260 Q312 128 346 98 Q372 84 384 128 Q396 196 402 260Z" fill="${night ? C.deep : C.anil}"/>
      <path d="M292 188 L350 96" stroke="${C.luz}" stroke-width="1"/><rect x="316" y="146" width="8" height="6" rx="1" fill="${C.rosa}" transform="rotate(-58 320 149)"/>
      <rect y="212" width="400" height="48" fill="${night ? C.anil : C.soft}"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${190 - i * 6}" y="${218 + i * 8}" width="${50 + i * 12}" height="2.4" rx="1.2" fill="${C.ouro}" opacity="${.75 - i * .1}"/>`).join("")}
      ${night ? confetti(r, 30, [C.ouro, C.luz], [0, 200, 400, 14]) : `<path d="M120 70 q6 -6 12 0 q6 -6 12 0" stroke="${C.anil}" stroke-width="2" fill="none"/><path d="M160 52 q5 -5 10 0 q5 -5 10 0" stroke="${C.anil}" stroke-width="2" fill="none"/>`}
      <path d="M0 252 Q200 236 400 252 L400 260 L0 260Z" fill="${C.luz}"/>`,
      grad(id, sky));
  }

  /* Sambódromo: arco da Apoteose, arquibancadas e carro alegórico */
  function sambodromo() {
    const id = "g" + (++uid), r = rnd(21);
    let crowd = "";
    const cols = [C.rosa, C.ouro, C.verde, C.papel, C.luz];
    for (let i = 0; i < 260; i++) {
      const side = i % 2, t = r(), y0 = 140 + t * 30, y1 = 262 - t * 40;
      const x = side ? 250 + t * 150 : 150 - t * 150;
      const y = y0 + r() * (y1 - y0 - 6);
      crowd += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.3 + (1 - t) * .2 + t * 1.6).toFixed(1)}" fill="${cols[i % 5]}" opacity=".9"/>`;
    }
    return wrap(`
      <rect width="400" height="260" fill="url(#${id})"/>
      ${stars(r, 30, 90)}
      <path d="M40 260 L150 40 L170 40 L90 260Z" fill="#fff" opacity=".06"/><path d="M360 260 L250 40 L230 40 L310 260Z" fill="#fff" opacity=".06"/>
      <path d="M128 182 Q164 52 200 122 Q236 52 272 182" stroke="${C.papel}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M200 122 L200 186" stroke="${C.papel}" stroke-width="7"/>
      <path d="M0 128 L150 168 L150 214 L0 262Z" fill="${C.soft}"/><path d="M400 128 L250 168 L250 214 L400 262Z" fill="${C.soft}"/>
      ${crowd}
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${12 + i * 18}" cy="${131 + i * 4.8}" r="2" fill="${C.ouro}"/><circle cx="${388 - i * 18}" cy="${131 + i * 4.8}" r="2" fill="${C.ouro}"/>`).join("")}
      <path d="M150 214 L250 214 L400 262 L0 262Z" fill="${C.mid}"/>
      <path d="M200 216 L200 260" stroke="${C.luz}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>
      <g transform="translate(0 6)">${plume(200, 214, 58, 11, 150, [C.rosa, C.ouro])}<rect x="168" y="208" width="64" height="16" rx="3" fill="${C.ouro}"/><rect x="168" y="220" width="64" height="5" fill="${C.rosa}"/></g>`,
      grad(id, [[0, C.deep], [1, C.soft]]));
  }

  /* Bateria: surdos, caixas e baquetas */
  function bateria() {
    const r = rnd(5);
    const drum = (x, y, w, h, body) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${body}"/>${[.2, .5, .8].map(f => `<path d="M${x + w * f} ${y} L${x + w * f} ${y + h}" stroke="${C.ouro}" stroke-width="2"/>`).join("")}<path d="M${x} ${y} L${x + w * .2} ${y + h} M${x + w} ${y} L${x + w * .8} ${y + h}" stroke="${C.ouro}" stroke-width="1.5" opacity=".7"/><ellipse cx="${x + w / 2}" cy="${y + h}" rx="${w / 2}" ry="${w * .16}" fill="${body}"/><ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="${w * .16}" fill="${C.papel}" stroke="${C.ouro}" stroke-width="3"/></g>`;
    return wrap(`
      <rect width="400" height="260" fill="${C.rosa}"/>
      <g opacity=".22">${Array.from({ length: 12 }, (_, i) => `<path d="M${-60 + i * 44} 0 L${40 + i * 44} 260" stroke="#fff" stroke-width="14"/>`).join("")}</g>
      ${drum(36, 70, 70, 64, C.verde)}${drum(166, 54, 70, 64, C.anil)}${drum(296, 70, 70, 64, C.verde)}
      ${drum(78, 150, 104, 92, C.anil)}${drum(222, 150, 104, 92, C.anil)}
      <circle cx="200" cy="140" r="22" fill="${C.ouro}"/><circle cx="200" cy="140" r="16" fill="${C.papel}"/>
      <path d="M150 26 L206 120 M250 26 L194 120" stroke="${C.luz}" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="26" r="6" fill="${C.ouro}"/><circle cx="250" cy="26" r="6" fill="${C.ouro}"/>
      ${confetti(r, 40, [C.ouro, C.papel, C.verde])}`);
  }

  /* Bloco de rua: sobrados, bandeirinhas e serpentina */
  function bloco() {
    const r = rnd(11);
    const fac = [C.verde, C.rosa, C.ouro, C.anil, "#4FA3D9"];
    let houses = "";
    fac.forEach((c, i) => {
      const x = i * 82 - 6, h = 120 + (i % 2) * 18, y = 260 - h;
      houses += `<rect x="${x}" y="${y}" width="84" height="${h}" fill="${c}"/><rect x="${x - 3}" y="${y - 6}" width="90" height="8" fill="${C.papel}"/>`;
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) {
        const wx = x + 14 + j * 36, wy = y + 18 + k * 46;
        houses += `<path d="M${wx} ${wy + 30} L${wx} ${wy + 9} A10 9 0 0 1 ${wx + 20} ${wy + 9} L${wx + 20} ${wy + 30}Z" fill="${C.papel}"/><path d="M${wx + 3} ${wy + 30} L${wx + 3} ${wy + 10} A7 6.5 0 0 1 ${wx + 17} ${wy + 10} L${wx + 17} ${wy + 30}Z" fill="${C.deep}" opacity=".75"/>${k === 0 ? `<rect x="${wx - 4}" y="${wy + 30}" width="28" height="3" fill="${C.papel}"/>` : ""}`;
      }
    });
    const flags = (y0, sag, off) => { let s = `<path d="M-10 ${y0} Q200 ${y0 + sag} 410 ${y0}" stroke="${C.anil}" stroke-width="1.4" fill="none"/>`; for (let i = 0; i < 17; i++) { const x = -4 + i * 25 + off, t = (x + 10) / 420, y = y0 + 4 * sag * t * (1 - t) * .5; s += `<path d="M${x} ${y} L${x + 16} ${y} L${x + 8} ${y + 16}Z" fill="${[C.rosa, C.ouro, C.verde, C.papel][i % 4]}"/>`; } return s; };
    return wrap(`
      <rect width="400" height="260" fill="${C.sol}"/>
      <circle cx="330" cy="40" r="26" fill="${C.ouro}"/>
      ${houses}
      <rect y="246" width="400" height="14" fill="#E2CB86"/>
      ${flags(30, 50, 0)}${flags(78, 40, 12)}
      <path d="M40 120 C60 100 80 140 100 120 S140 100 160 122" stroke="${C.rosa}" stroke-width="3" fill="none"/>
      <path d="M240 140 C260 118 280 160 300 136 S340 116 362 140" stroke="${C.verde}" stroke-width="3" fill="none"/>
      ${confetti(r, 55, [C.rosa, C.verde, C.anil, C.ouro], [0, 90, 400, 170])}`);
  }

  /* Barracão: escultura sendo pintada, andaime e faíscas */
  function barracao() {
    const id = "g" + (++uid);
    let truss = ""; for (let i = 0; i < 9; i++) truss += `<path d="M${i * 50} 0 L${i * 50 + 25} 34 L${i * 50 + 50} 0" stroke="${C.mid}" stroke-width="3" fill="none"/>`;
    let scaf = ""; for (let i = 0; i < 4; i++) scaf += `<path d="M${88 + i * 34} 60 L${88 + i * 34} 236" stroke="${C.ouro}" stroke-width="2.5"/>`; for (let j = 0; j < 5; j++) scaf += `<path d="M84 ${76 + j * 38} L196 ${76 + j * 38}" stroke="${C.ouro}" stroke-width="2.5"/><path d="M88 ${76 + j * 38} L122 ${114 + j * 38}" stroke="${C.ouro}" stroke-width="1.4" opacity=".7"/>`;
    return wrap(`
      <rect width="400" height="260" fill="url(#${id})"/>
      <rect width="400" height="34" fill="${C.deep}"/>${truss}
      <path d="M200 236 L200 70" stroke="${C.deep}" stroke-width="2"/>
      <clipPath id="${id}l"><rect x="0" y="0" width="200" height="260"/></clipPath><clipPath id="${id}r"><rect x="200" y="0" width="200" height="260"/></clipPath>
      <g clip-path="url(#${id}l)"><ellipse cx="200" cy="146" rx="78" ry="92" fill="#9A9DC4"/><path d="M122 70 L140 22 L160 62 L180 12 L200 58 L220 12 L240 62 L260 22 L278 70Z" fill="#B8BAD8"/><ellipse cx="170" cy="134" rx="16" ry="9" fill="#6E7199"/><path d="M168 186 Q200 206 232 186" stroke="#6E7199" stroke-width="7" fill="none" stroke-linecap="round"/></g>
      <g clip-path="url(#${id}r)"><ellipse cx="200" cy="146" rx="78" ry="92" fill="${C.ouro}"/><path d="M122 70 L140 22 L160 62 L180 12 L200 58 L220 12 L240 62 L260 22 L278 70Z" fill="${C.rosa}"/><ellipse cx="230" cy="134" rx="16" ry="9" fill="${C.anil}"/><path d="M168 186 Q200 206 232 186" stroke="${C.rosa}" stroke-width="7" fill="none" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${214 + i * 11}" cy="${100 - (i % 2) * 6}" r="3" fill="${C.papel}"/>`).join("")}</g>
      ${scaf}
      <rect x="96" y="232" width="208" height="16" rx="3" fill="${C.soft}"/><circle cx="126" cy="250" r="8" fill="${C.deep}"/><circle cx="274" cy="250" r="8" fill="${C.deep}"/>
      <g stroke="${C.ouro}" stroke-width="2" stroke-linecap="round">${[0, 30, 60, 100, 140, 170, 210].map(a => `<path d="M330 110 L${(330 + Math.cos(a * Math.PI / 180) * 26).toFixed(1)} ${(110 - Math.sin(a * Math.PI / 180) * 26).toFixed(1)}"/>`).join("")}</g><circle cx="330" cy="110" r="5" fill="${C.luz}"/>
      <path d="M330 110 L372 200" stroke="${C.papel}" stroke-width="4" stroke-linecap="round"/>`,
      grad(id, [[0, C.anil], [1, C.deep]]));
  }

  /* Plumas e paetês */
  function plumas() {
    const r = rnd(3);
    let seq = ""; for (let i = 0; i < 70; i++) { const x = r() * 400, y = 150 + r() * 110; seq += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 + r() * 3).toFixed(1)}" fill="${[C.ouro, C.luz, C.rosa, C.papel][i % 4]}" opacity=".9"/>`; }
    return wrap(`
      <rect width="400" height="260" fill="${C.anil}"/>
      ${plume(200, 300, 280, 17, 170, [C.rosa, C.ouro, C.verde, C.ouro], .12)}
      ${plume(200, 300, 170, 11, 150, [C.ouro, C.rosa], .16)}
      ${seq}<circle cx="200" cy="262" r="58" fill="${C.ouro}"/><circle cx="200" cy="262" r="40" fill="${C.rosa}"/>`);
  }

  /* Porta-bandeira (figura estilizada) */
  function bandeira() {
    const r = rnd(9);
    return wrap(`
      <rect width="400" height="260" fill="${C.verde}"/>
      <g opacity=".18">${Array.from({ length: 9 }, (_, i) => `<circle cx="160" cy="200" r="${40 + i * 34}" fill="none" stroke="#fff" stroke-width="10"/>`).join("")}</g>
      <path d="M262 22 L250 250" stroke="${C.ouro}" stroke-width="4" stroke-linecap="round"/>
      <path d="M262 26 Q300 12 334 32 Q366 50 396 34 L394 98 Q364 114 332 94 Q298 74 258 88Z" fill="${C.papel}"/>
      <circle cx="326" cy="62" r="16" fill="${C.rosa}"/><path d="M326 50 L329 59 L338 59 L331 65 L334 74 L326 68 L318 74 L321 65 L314 59 L323 59Z" fill="${C.ouro}"/>
      <path d="M60 252 C82 196 130 150 162 140 C196 150 244 196 266 252 Q162 276 60 252Z" fill="${C.rosa}"/>
      <path d="M86 250 C104 206 136 170 162 162 C190 170 222 206 240 250 Q162 266 86 250Z" fill="${C.ouro}"/>
      <path d="M112 246 C126 214 144 190 162 184 C182 190 200 214 214 246 Q162 256 112 246Z" fill="${C.papel}"/>
      <path d="M150 142 L174 142 L168 100 L156 100Z" fill="${C.anil}"/>
      <circle cx="162" cy="86" r="12" fill="${C.anil}"/>
      ${plume(162, 78, 46, 9, 120, [C.ouro, C.papel], .16)}
      <path d="M170 106 L252 60" stroke="${C.anil}" stroke-width="6" stroke-linecap="round"/>
      <path d="M154 108 L120 132" stroke="${C.anil}" stroke-width="6" stroke-linecap="round"/>
      ${confetti(r, 24, [C.ouro, C.papel], [0, 0, 220, 120])}`);
  }

  /* Pôr do sol no Arpoador com o Dois Irmãos */
  function arpoador() {
    const id = "g" + (++uid);
    return wrap(`
      <rect width="400" height="260" fill="url(#${id})"/>
      <circle cx="170" cy="176" r="56" fill="${C.luz}"/>
      <path d="M-10 190 Q30 120 62 108 Q80 104 92 92 Q110 74 128 104 Q150 140 196 190Z" fill="${C.soft}" opacity=".85"/>
      <rect y="186" width="400" height="74" fill="${C.anil}"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${140 - i * 4}" y="${194 + i * 10}" width="${60 + i * 8}" height="3" rx="1.5" fill="${C.ouro}" opacity="${.85 - i * .12}"/>`).join("")}
      <path d="M250 262 Q262 176 318 160 Q366 150 392 186 L404 262Z" fill="${C.deep}"/>
      ${[[300, 158], [312, 156], [338, 154]].map(([x, y]) => `<rect x="${x}" y="${y - 14}" width="4" height="12" rx="2" fill="${C.deep}"/><circle cx="${x + 2}" cy="${y - 17}" r="3" fill="${C.deep}"/>`).join("")}`,
      grad(id, [[0, C.rosa], [.6, "#FA8C5E"], [1, C.ouro]]));
  }

  /* Máscara de comissão de frente */
  function mascara() {
    const r = rnd(17);
    return wrap(`
      <rect width="400" height="260" fill="${C.deep}"/>
      ${stars(r, 40, 260)}
      ${plume(200, 120, 120, 13, 140, [C.verde, C.ouro, C.rosa], .13)}
      <path d="M84 120 Q120 82 172 104 Q200 116 228 104 Q280 82 316 120 Q300 178 248 176 Q214 174 200 150 Q186 174 152 176 Q100 178 84 120Z" fill="${C.ouro}"/>
      <path d="M118 128 Q140 108 170 124 Q156 146 132 144Z" fill="${C.deep}"/><path d="M282 128 Q260 108 230 124 Q244 146 268 144Z" fill="${C.deep}"/>
      <path d="M96 124 Q110 160 150 166 M304 124 Q290 160 250 166" stroke="${C.rosa}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${140 + i * 20}" cy="${96 + Math.abs(3 - i) * 3}" r="3.4" fill="${C.papel}"/>`).join("")}
      <path d="M316 120 Q352 150 340 210" stroke="${C.papel}" stroke-width="3" fill="none"/>
      <path d="M200 176 Q194 210 200 240" stroke="${C.rosa}" stroke-width="3" fill="none"/>`);
  }

  const scenes = { rio: () => rio(false), "rio-noite": () => rio(true), sambodromo, bateria, bloco, barracao, plumas, bandeira, arpoador, mascara };
  function scene(name) { return (scenes[name] || scenes.plumas)(); }

  /* Silhueta noturna do Rio para o rodapé do hero */
  function skyline() {
    return `<svg class="skyline" viewBox="0 0 1200 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path d="M0 110 L0 92 Q160 84 300 88 Q420 90 500 74 Q540 60 566 40 L580 32 L594 42 Q640 74 720 86 Q820 96 900 90 Q930 70 960 66 Q990 68 1004 88 Q1030 34 1072 26 Q1104 22 1118 62 Q1140 96 1200 98 L1200 110Z" fill="#232877"/>
      <g fill="#F6B819" opacity=".9"><rect x="577.5" y="14" width="4.5" height="19"/><rect x="569" y="18.5" width="21.5" height="3.5"/></g>
      <path d="M960 66 L1072 26" stroke="#FFE9A8" stroke-width="1.2" opacity=".5"/>
      ${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 17.3 + 7) % 1200}" cy="${96 + (i * 7) % 12}" r="1.2" fill="#FFE9A8" opacity="${.3 + (i % 4) * .15}"/>`).join("")}
    </svg>`;
  }

  /* Produtos da loja */
  function product(kind, tone) {
    const base = (body) => `<svg class="art" viewBox="0 0 200 200" aria-hidden="true" focusable="false">${body}</svg>`;
    const mini = (cx, cy, s, cols) => plume(cx, cy, s, 9, 140, cols, .16);
    switch (kind) {
      case "shirt": return base(`<ellipse cx="100" cy="182" rx="62" ry="8" fill="#000" opacity=".12"/><path d="M58 40 L82 28 Q100 42 118 28 L142 40 L170 72 L148 86 L146 172 L54 172 L52 86 L30 72Z" fill="${C.anil}"/><path d="M82 28 Q100 42 118 28" stroke="${C.ouro}" stroke-width="4" fill="none"/>${mini(100, 120, 34, [C.rosa, C.ouro])}<text x="100" y="146" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="800" font-size="13" fill="${C.ouro}">RIO 2027</text>`);
      case "cap": return base(`<ellipse cx="100" cy="160" rx="70" ry="9" fill="#000" opacity=".12"/><path d="M46 128 Q44 62 100 58 Q156 62 154 128Z" fill="${C.verde}"/><path d="M100 58 L100 128" stroke="#0A6B49" stroke-width="2"/><path d="M60 126 Q120 118 180 138 Q160 152 100 146 Q70 144 60 126Z" fill="#0A6B49"/><circle cx="100" cy="58" r="5" fill="${C.ouro}"/>${mini(82, 112, 26, [C.ouro, C.papel])}`);
      case "fan": return base(`<ellipse cx="100" cy="186" rx="40" ry="6" fill="#000" opacity=".12"/>${plume(100, 150, 96, 11, 140, [C.rosa, C.ouro], .2)}<path d="M100 150 L100 186" stroke="${C.anil}" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="150" r="10" fill="${C.anil}"/>`);
      case "mug": return base(`<ellipse cx="94" cy="176" rx="56" ry="8" fill="#000" opacity=".12"/><path d="M140 76 Q176 76 176 110 Q176 144 140 144" stroke="${C.papel}" stroke-width="12" fill="none"/><rect x="44" y="52" width="100" height="122" rx="10" fill="${C.papel}"/><rect x="44" y="70" width="100" height="16" fill="${C.rosa}"/>${mini(94, 150, 40, [C.rosa, C.ouro])}<ellipse cx="94" cy="52" rx="50" ry="6" fill="#DDDCEA"/>`);
      default: return base("");
    }
  }

  return { scene, skyline, product };
})();
