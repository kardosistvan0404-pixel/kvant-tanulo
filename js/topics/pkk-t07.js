/* PKK · 7. tétel: a piaci kockázatok tőkekövetelményének sztenderd módszer szerinti meghatározása. Pozíciókockázat,
   a kockázati tényezőkre bontás szabályai, kötvények és részvények pozíciókockázata, deviza- és árukockázat,
   opciókra vonatkozó további (nem delta) tőkekövetelmény.
   Források: PKK szóbeli tételsor (2024), PKK 5. előadás (Radnai M.: A kereskedési könyvi tőkekövetelmény a gyakorlatban,
   pozíciókockázat 1. példa: 100 OTP, 100 db 2026/D, 1000 EUR, 1000 EUR határidős eladás; FRTB 2. példa: jelenlegi
   tőkekövetelmény 315 198 Ft), Dömötör B. – Miskó J. A.: A piaci kockázat tőkekövetelményének szabályozása (sztenderd módszer),
   575/2013/EU rendelet (CRR) 325–361. cikk (339. cikk 2. táblázat, 340. cikk), 528/2014/EU felhatalmazáson alapuló
   rendelet (opciók nem delta kockázata: egyszerűsített, delta-plusz és forgatókönyvmódszer). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);
  const M1 = v => n1(v / 1e6) + ' M', M2 = v => n2(v / 1e6) + ' M';

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  // előjeles sáv (a nulla középen) és csak pozitív sáv (a nulla bal oldalon)
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function bs(S, K, r, T, s) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r + s * s / 2) * T) / sq, d2 = d1 - sq, DK = K * Math.exp(-r * T);
    return { c: S * normCdf(d1) - DK * normCdf(d2), p: DK * normCdf(-d2) - S * normCdf(-d1), dc: normCdf(d1), dp: normCdf(d1) - 1, g: normPdf(d1) / (S * sq), v: S * normPdf(d1) * Math.sqrt(T) };
  }

  // ---------- A CRR 339. cikk 2. táblázata: lejárati sávok, súlyok, feltételezett hozamváltozás ----------
  const W = [0, 0.2, 0.4, 0.7, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75, 4.5, 5.25, 6, 8, 12.5].map(x => x / 100);
  const DY = [0, 1, 1, 1, 0.9, 0.8, 0.75, 0.75, 0.7, 0.65, 0.6, 0.6, 0.6, 0.6, 0.6];
  const UB_HI = [1 / 12, 0.25, 0.5, 1, 2, 3, 4, 5, 7, 10, 15, 20, Infinity];
  const UB_LO = [1 / 12, 0.25, 0.5, 1, 1.9, 2.8, 3.6, 4.3, 5.7, 7.3, 9.3, 10.6, 12, 20, Infinity];
  const LAB_HI = ['≤1 hó', '1–3 hó', '3–6 hó', '6–12 hó', '1–2 év', '2–3 év', '3–4 év', '4–5 év', '5–7 év', '7–10 év', '10–15 év', '15–20 év', '20 év felett'];
  const LAB_LO = ['≤1 hó', '1–3 hó', '3–6 hó', '6–12 hó', '1–1,9 év', '1,9–2,8 év', '2,8–3,6 év', '3,6–4,3 év', '4,3–5,7 év', '5,7–7,3 év', '7,3–9,3 év', '9,3–10,6 év', '10,6–12 év', '12–20 év', '20 év felett'];
  const SH_HI = ['1h', '3h', '6h', '1é', '2', '3', '4', '5', '7', '10', '15', '20', '20+'];
  const SH_LO = ['1h', '3h', '6h', '1é', '1,9', '2,8', '3,6', '4,3', '5,7', '7,3', '9,3', '10,6', '12', '20', '20+'];
  const band = (t, low) => (low ? UB_LO : UB_HI).findIndex(u => t <= u + 1e-12);
  const zone = i => i <= 3 ? 1 : i <= 6 ? 2 : 3;
  // beszámítás (matching) a 339. cikk szerint; a futamidő-alapú változat a 340. cikk szerint (csak zónák)
  function zoneMatch(zn) {
    const n = zn.slice(), mt = (i, j) => { if (n[i] * n[j] >= 0) return 0; const m = Math.min(Math.abs(n[i]), Math.abs(n[j])); n[i] -= Math.sign(n[i]) * m; n[j] -= Math.sign(n[j]) * m; return m; };
    const m12 = mt(0, 1), m23 = mt(1, 2), m13 = mt(0, 2);
    return { m12, m23, m13, res: Math.abs(n[0] + n[1] + n[2]), after: n };
  }
  function ladder(pos) {
    const L = Array(15).fill(0), S = Array(15).fill(0);
    pos.forEach(p => { const b = band(p.t, p.low), w = p.mv * W[b]; p.b = b; p.w = w; if (w >= 0) L[b] += w; else S[b] -= w; });
    let vm = 0; const net = L.map((l, i) => { vm += Math.min(l, S[i]); return l - S[i]; });
    const zm = [0, 0, 0], zn = [0, 0, 0];
    [1, 2, 3].forEach(z => { let a = 0, b = 0; net.forEach((v, i) => { if (zone(i) === z) { if (v > 0) a += v; else b -= v; } }); zm[z - 1] = Math.min(a, b); zn[z - 1] = a - b; });
    const m = zoneMatch(zn);
    const ch = { vert: 0.1 * vm, z1: 0.4 * zm[0], z2: 0.3 * zm[1], z3: 0.3 * zm[2], a12: 0.4 * m.m12, a23: 0.4 * m.m23, a13: 1.5 * m.m13, res: m.res };
    ch.tot = Object.values(ch).reduce((a, b) => a + b, 0);
    return { L, S, net, vm, zm, zn, m, ch };
  }
  function dmod(T, c, y) { // évente kuponfizető, T éves kötvény módosított átlagideje (a T, T−1, ... időpontokban fizet)
    let pv = 0, tp = 0; for (let t = T; t > 1e-9; t -= 1) { const cf = c + (t === T ? 1 : 0), d = Math.pow(1 + y, -t); pv += cf * d; tp += t * cf * d; }
    return tp / pv / (1 + y);
  }
  const dmodPar = (T, y) => (1 - Math.pow(1 + y, -T)) / y; // névértéken lévő (kupon = hozam) kötvény, folytonosan a lejáratban
  const DZ = [0.01, 0.0085, 0.007], dzone = d => d <= 1 ? 0 : d <= 3.6 ? 1 : 2;
  function durLadder(pos) {
    const L = [0, 0, 0], S = [0, 0, 0];
    pos.forEach(p => { p.z = dzone(p.dm); p.w = p.mv * p.dm * DZ[p.z]; if (p.w >= 0) L[p.z] += p.w; else S[p.z] -= p.w; });
    const zm = L.map((l, i) => Math.min(l, S[i])), zn = L.map((l, i) => l - S[i]), m = zoneMatch(zn);
    const ch = { zin: 0.02 * (zm[0] + zm[1] + zm[2]), a12: 0.4 * m.m12, a23: 0.4 * m.m23, a13: 1.5 * m.m13, res: m.res };
    ch.tot = Object.values(ch).reduce((a, b) => a + b, 0);
    return { L, S, zm, zn, m, ch };
  }

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    bb: { w: 900, h: 410, aria: 'Az építőkocka-elv: lebontás, kategóriák, összeadás',
      nodes: { P: party(100, 205, 'Pozíciók', 'könyv + deviza, áru', 'me', 185), D: party(330, 205, 'Lebontás', 'derivatíva → alaptermék', 'ccp', 180),
        I: party(600, 45, 'Kamatkockázat', 'egyedi + általános (létra)', 'mkt', 250), E: party(600, 125, 'Részvénykockázat', 'bruttó 8% + nettó 8%', 'mkt', 250), X: party(600, 205, 'Devizakockázat', '8%, ha > 2% szav. tőke', 'mkt', 250),
        A: party(600, 285, 'Árukockázat', '15% nettó + 3% bruttó', 'mkt', 250), O: party(600, 365, 'Opciók nem delta kockázata', 'gamma + vega', 'bank', 250), K: party(830, 205, 'Összes tőke', 'egyszerű összeg', 'me', 120) },
      edges: [{ from: 'P', to: 'D', color: 'c4' }, { from: 'D', to: 'I', color: 'c1' }, { from: 'D', to: 'E', color: 'c1' }, { from: 'D', to: 'X', color: 'c1' }, { from: 'D', to: 'A', color: 'c1' }, { from: 'D', to: 'O', color: 'c5' },
        { from: 'I', to: 'K', color: 'c3' }, { from: 'E', to: 'K', color: 'c3' }, { from: 'X', to: 'K', color: 'c3' }, { from: 'A', to: 'K', color: 'c3' }, { from: 'O', to: 'K', color: 'c3' }],
      caption: 'Az építőkocka-elv (building block approach): minden pozíciót alaptermék-pozíciókra bontunk, kockázati kategóriánként (és kamatnál pénznemenként) nettósítunk, fix százalékokkal szorzunk, végül a részeredményeket egyszerűen összeadjuk. A kategóriák között nincs diverzifikációs kedvezmény.' },
    fwd: { type: 'cf', n: 1, w: 760, rowH: 104, left: 210, right: 140, rows: [
      { name: 'Határidős eladás', sub: '1000 EUR HUF-ért, 405-ön', flows: [{ t: 1, v: -60, text: '−1000 EUR', color: 'c2' }, { t: 1, v: 70, text: '+405 000 Ft', color: 'c3' }] },
      { name: '= HUF-kötvény (long)', sub: 'kamat, HUF létra, 1–3 hó', flows: [{ t: 1, v: 70, text: '+405 000 Ft', color: 'c3' }] },
      { name: '+ EUR-kötvény (short)', sub: 'kamat, EUR létra, 1–3 hó', flows: [{ t: 1, v: -60, text: '−1000 EUR', color: 'c2' }] },
      { name: '+ EUR/HUF deviza (short)', sub: 'devizapozíció: −1000 EUR', flows: [{ t: 0, v: -45, text: '−1000 EUR', color: 'c4' }] }],
      ticks: ['2024.10.04 (ma)', '2024.12.31 (lejárat)'], caption: 'Az előadás lebontása: a határidős devizaeladás egy hosszú forint-zérókupon, egy rövid euró-zérókupon és egy rövid euró devizapozíció összege. A kamatpozíciók a saját pénznemük lejárati létrájára kerülnek (88 nap: 1–3 hónapos sáv), a devizapozíció a nyitott devizapozícióba, ahol kioltja a long 1000 EUR készpénzt.' },
    bond: { type: 'cf', n: 3, w: 760, rowH: 96, left: 210, right: 60, rows: [
      { name: '100 db 2026/D', sub: '2,75% kupon, 10 000 Ft névérték', flows: [{ t: 1, v: 18, text: '+27 500' }, { t: 2, v: 18, text: '+27 500' }, { t: 3, v: 100, text: '+1 027 500' }] },
      { name: '1. zérókupon', sub: '79 nap: 1–3 hó sáv', flows: [{ t: 1, v: 18, text: '+27 500', color: 'c1' }] },
      { name: '2. zérókupon', sub: '1,22 év: 1–1,9 év sáv', flows: [{ t: 2, v: 18, text: '+27 500', color: 'c1' }] },
      { name: '3. zérókupon', sub: '2,22 év: 1,9–2,8 év sáv', flows: [{ t: 3, v: 100, text: '+1 027 500', color: 'c1' }] }],
      ticks: ['2024.10.04', '2024.12.22', '2025.12.22', '2026.12.22'], caption: 'Az előadás lebontása: a kötvény minden pénzárama külön zérókuponos kötvény, a jelenértékével, a saját lejárati sávjában. Mivel a zérókupon kupon nélküli (0% < 3%), a 2. táblázat „3% alatti kupon” oszlopa érvényes. Egyszerűbb, ha a teljes kötvényt egyben soroljuk be a lejárata és kuponja szerint; mindkét megoldás megengedett.' },
    irs: { type: 'cf', n: 4, w: 760, rowH: 100, left: 210, right: 70, rows: [
      { name: 'Fizető (payer) swap', sub: 'fixet fizet, BUBOR-t kap', flows: [1, 2, 3, 4].map(t => ({ t, v: -30, text: '−fix', color: 'c2' })).concat([0.5, 1.5, 2.5, 3.5].map(t => ({ t, v: 26, text: 'BUBOR', color: 'c1' }))) },
      { name: '= Short fix kötvény', sub: '4 év, a fix kupon', flows: [1, 2, 3].map(t => ({ t, v: -30, text: '−fix', color: 'c2' })).concat([{ t: 4, v: -100, text: '−(100 + fix)', color: 'c2' }]) },
      { name: '+ Long változó kötvény', sub: 'csak a következő fixálásig', flows: [{ t: 0.5, v: 100, text: '+(100 + BUBOR)', color: 'c1' }] }],
      ticks: ['ma', '1. év', '2. év', '3. év', '4. év'], caption: 'Kamatcsereügylet lebontása: a fizető fél rövid pozícióban van egy fix kamatozású, a swap lejáratával egyező kötvényben, és hosszú pozícióban egy változó kamatozású kötvényben. A változó láb a következő kamatfixáláskor (itt fél év múlva) újraárazódik, ezért kamatkockázat szempontjából olyan, mint egy ekkor lejáró zérókupon. A névérték a két lábon kiesik, csak a lejárati különbség marad.' },
    opt: { w: 860, h: 230, aria: 'Az opció leképezése a sztenderd módszerben',
      nodes: { O: party(120, 115, 'Opció', 'vett vagy kiírt', 'me', 150), D: party(420, 50, 'Delta-ekvivalens (lineáris rész)', 'Δ · alaptermék piaci értéke', 'mkt', 260), G: party(420, 180, 'Nem delta kockázat', 'görbület (gamma), volatilitás (vega)', 'bank', 260),
        L: party(730, 50, 'Részvény / kamat / deviza', 'a többi pozícióval nettósítva', 'ccp', 220), K: party(730, 180, 'Külön tőkekövetelmény', 'opciós többlet', 'ccp', 200) },
      edges: [{ from: 'O', to: 'D', color: 'c1' }, { from: 'O', to: 'G', color: 'c5' }, { from: 'D', to: 'L', color: 'c1' }, { from: 'G', to: 'K', color: 'c5' }],
      caption: 'Az opció két részre bomlik: a delta-ekvivalens úgy viselkedik, mint az alaptermék, ezért a többi pozícióval együtt kerül a megfelelő kategóriába (részvény, kamatlétra, deviza). A deltával nem megragadott gamma- és vegakockázatra külön tőke jár (528/2014/EU rendelet).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 7. tétel</p>
  <h1>A piaci kockázat tőkekövetelménye sztenderd módszerrel</h1>
  <p class="hero-lead">A legtöbb bank, Magyarországon szinte mindegyik, ezzel a módszerrel számolja a kereskedési könyv tőkekövetelményét. A logika egyszerű: a pozíciókat (a derivatívákat is) alaptermékekre bontjuk, nettósítjuk, majd a szabályozó által előírt súlyokkal szorozzuk. A tétel végigveszi a részvények, kötvények, devizák, áruk és opciók szabályait, és kiszámolja az előadás példáját.</p>
  <div class="hero-formula">$$K_{\text{piaci}} = \htmlClass{c-beta}{K_{\text{kamat}} + K_{\text{részvény}}} + K_{\text{deviza}} + K_{\text{áru}} + \htmlClass{c-prem}{K_{\text{opció}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>pozíciókockázat: egyedi + általános</span><span><i class="c-prem-bg"></i>opciók nem delta (gamma, vega) kockázata</span></div>
  </div>
  <ol class="story">
    <li><a href="#t7-lebontas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="22" width="30" height="20" rx="4" fill="currentColor"/><path d="M40 32 H56" stroke="currentColor" stroke-width="2"/><rect x="60" y="6" width="22" height="14" rx="3" fill="var(--hero-accent)"/><rect x="60" y="25" width="22" height="14" rx="3" fill="var(--hero-accent)"/><rect x="60" y="44" width="22" height="14" rx="3" fill="var(--hero-accent)"/><path d="M86 32 H112" stroke="currentColor" stroke-width="2"/></svg><b>1. Lebontás</b><span>derivatíva → alaptermék</span></a></li>
    <li><a href="#t7-reszveny"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="16" height="40" fill="currentColor"/><rect x="36" y="30" width="16" height="24" fill="currentColor"/><rect x="70" y="20" width="16" height="34" fill="var(--hero-accent)"/><rect x="92" y="40" width="16" height="14" fill="var(--hero-accent)"/></svg><b>2. Részvény</b><span>bruttó és nettó 8%</span></a></li>
    <li><a href="#t7-altalanos"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 34 H114" stroke="currentColor" stroke-width="1.5"/><rect x="10" y="22" width="9" height="12" fill="currentColor"/><rect x="24" y="14" width="9" height="20" fill="currentColor"/><rect x="38" y="34" width="9" height="14" fill="var(--hero-accent)"/><rect x="58" y="10" width="9" height="24" fill="currentColor"/><rect x="72" y="34" width="9" height="20" fill="var(--hero-accent)"/><rect x="92" y="18" width="9" height="16" fill="currentColor"/></svg><b>3. Kamatlétra</b><span>sávok, zónák, beszámítás</span></a></li>
    <li><a href="#t7-opciok"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 L60 54 L112 10" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 54 C 50 54, 70 40, 112 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Opciók</b><span>delta + gamma + vega</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t7-hatter">Elmélet</a><a href="#t7-menet">A számítás menete</a><a href="#t7-lebontas">Lebontás</a><a href="#t7-reszveny">Részvények</a><a href="#t7-egyedi">Kötvények: egyedi</a>
  <a href="#t7-altalanos">Kötvények: általános</a><a href="#t7-duration">Futamidő-alapú</a><a href="#t7-deviza">Deviza</a><a href="#t7-aru">Áru</a><a href="#t7-opciok">Opciók</a><a href="#t7-pelda">Az előadás példája</a>
  <a href="#t7-folyamat">Napi folyamat</a><a href="#t7-hibak">Hibák</a><a href="#t7-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t7-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Sztenderd módszer</b><i>standardised approach</i><p>A tőkekövetelmény szabályozó által előírt kiszámítási módja: mely pozíciót hogyan kell felbontani, milyen súllyal szorozni és mit szabad egymással szemben beszámítani. A bank semmit nem becsül, ezért minden bank ugyanarra a portfólióra ugyanazt a számot kapja.</p></div>
  <div><b>Pozíció</b><i>long / short</i><p>Hosszú (long) pozíció: a bank birtokolja az eszközt, vagy olyan szerződése van, amelyből az eszköz árának emelkedése nyereséget hoz. Rövid (short) pozíció: az áresés hoz nyereséget (eladta, shortolta, határidőre eladta). Előjellel írjuk: long +, short −.</p></div>
  <div><b>Bruttó és nettó pozíció</b><i>gross / net</i><p>Bruttó: a long és short pozíciók abszolút értékének összege (+100 és −40 bruttója 140). Nettó: az előjeles összeg (+100 és −40 nettója +60). A bruttó a kibocsátónkénti, a nettó a piac egészét érintő kockázatot közelíti.</p></div>
  <div><b>Egyedi kockázat</b><i>specific risk</i><p>Az az árváltozás, amely a kibocsátó saját helyzetéből fakad (rossz negyedéves jelentés, leminősítés). Egy OTP-long és egy MOL-short ezt nem oltja ki, ezért bruttó alapon számít.</p></div>
  <div><b>Általános kockázat</b><i>general market risk</i><p>A piac egészének mozgásából fakadó árváltozás (a teljes részvénypiac esése, a hozamgörbe emelkedése). Ezt a long és short pozíciók kioltják, ezért nettó alapon számít.</p></div>
  <div><b>Lebontás</b><i>decomposition</i><p>A derivatíváknak nincs „saját” súlya: alaptermék-pozíciókra kell bontani őket. Egy határidős devizaeladás például egy hosszú forint-zérókupon, egy rövid deviza-zérókupon és egy rövid devizapozíció (2. szakasz).</p></div>
  <div><b>Lejárati sáv és zóna</b><i>maturity band, zone</i><p>A kamatkockázatnál a pozíciókat a lejáratig (változó kamatnál a következő kamatfixálásig) hátralévő idő szerint 13 vagy 15 sávba soroljuk; a sávok három zónát alkotnak: rövid (1 év alatt), közép (1–4 év) és hosszú (4 év felett).</p></div>
  <div><b>Beszámítás</b><i>matching, offsetting</i><p>Egy long és egy short kamatpozíció részben kioltja egymást. Mivel a hozamgörbe nem párhuzamosan mozog, a kioltás nem teljes: a kiegyenlített részből egy kis százalékot mégis tőkével kell fedezni (vertikális és horizontális „el nem ismert” rész).</p></div>
  <div><b>Delta-ekvivalens</b><i>delta equivalent</i><p>Az opció „lineáris megfelelője”: delta × az alaptermék piaci értéke. Kis árváltozásra az opció úgy viselkedik, mint ennyi alaptermék, ezért ez kerül a részvény-, kamat- vagy devizapozícióba (5. tétel).</p></div>
  <div><b>Nyitott devizapozíció</b><i>net open FX position</i><p>Devizánként a követelések és kötelezettségek (a határidős ügyleteket is beleértve) különbsége, forintban. A bank teljes, nem csak kereskedési könyvi pozíciója számít.</p></div>
  <div><b>Szavatoló tőke</b><i>own funds</i><p>A bank veszteségviselő saját forrása (CET1 + AT1 + Tier 2, 6. tétel). A devizakockázatnál küszöb is: ha a nyitott pozíció ennek 2%-a alatt van, nincs tőkekövetelmény.</p></div>
  <div><b>COREP</b><i>common reporting</i><p>Az EBA egységes uniós felügyeleti jelentési táblái. A sztenderd módszer eredményét a bankok ezekben jelentik a felügyeletnek (MNB): külön tábla van a kamat-, részvény-, deviza- és árukockázatra.</p></div>
</div>

<h3>Egy kis történet: az építőkocka-elv</h3>
<p>A Bázeli Bizottság 1993-as konzultációs anyaga, majd az <b>1996-os piaci kockázati módosítás</b> egy egyszerű, minden bank által számolható módszert írt elő a kereskedési könyvre. A neve „építőkocka-elv” (building block approach): a portfóliót kockázati kategóriákra bontjuk, mindegyikre külön számolunk tőkét, és a végén összeadjuk. Az Európai Unióban a tőkemegfelelési irányelv (CAD, 93/6/EGK) vezette be, Magyarországon a 244/2000. kormányrendelet, ma a <b>CRR</b> harmadik része (325–361. cikk) tartalmazza, közvetlenül alkalmazandó formában.</p>
<p>A súlyok nem a semmiből jöttek. A kamatkockázat súlya egy 8%-os kuponú kötvény módosított átlagidejének és egy „tipikus” hozamváltozásnak a szorzata, a 8%-os részvénysúly nagyjából egy kéthetes, rossz piaci elmozdulás mértéke. Az előadó szerint a magyar gyakorlatban a belső modellt nem alkalmazzák, mert nem éri meg, ezért ez a tétel a hazai bankok mindennapjait írja le. Az FRTB alternatív sztenderd módszere (6. tétel) érzékenységalapú lesz, és 2027-től váltja fel a nagyobb kereskedési könyvű bankoknál.</p>
<div class="deal" data-deal="bb"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Bonts, nettósíts, szorozz</strong><p>Minden derivatíva alaptermék-pozíciókra bomlik, azokat kategóriánként nettósítjuk, majd a szabályozói súlyokkal szorozzuk. A számítás átlátható és ellenőrizhető.</p></div>
  <div class="tile t2"><strong>Egyedi bruttó, általános nettó</strong><p>A kibocsátó saját kockázatát egy másik kibocsátó ellentétes pozíciója nem fedezi, ezért bruttó; a piaci kockázatot igen, ezért nettó alapon számít.</p></div>
  <div class="tile t3"><strong>Óvatos diverzifikáció</strong><p>Kategóriák között nincs beszámítás, a kamatlétrán is csak részleges. Ezért a sztenderd tőke általában magasabb, mint egy jól diverzifikált portfólió VaR-ja, de a 3-as szorzóval számolt belső modellnél nem feltétlenül.</p></div>
</div>

<details class="derive"><summary>Levezetés: honnan jönnek a kamatsúlyok, és miért nem teljes a beszámítás?</summary>
<p><b>A súly = átlagidő × hozamváltozás.</b> Egy kötvény árának relatív változása kis hozamváltozásra $\Delta P/P \approx -D^*\,\Delta y$ (4. tétel). A 2. táblázat minden sávhoz megad egy feltételezett hozamváltozást ($\Delta y$: 1 év alatt 1 százalékpont, hosszú lejáraton 0,6 százalékpont, mert a hosszú hozamok kevésbé ingadoznak), és egy súlyt. A súly a sáv közepén lévő, 8%-os kuponú kötvény $D^*$-ának és a $\Delta y$-nak a szorzata. Például a 4–5 éves sávban $\Delta y = 0{,}75\%$, egy 4,5 éves, 8%-os kötvény $D^* \approx 3{,}7$, és $3{,}7 \cdot 0{,}75\% \approx 2{,}75\%$, ami pontosan a sáv súlya. A súlyozott pozíció tehát a feltételezett hozamsokk okozta veszteség: $\text{súlyozott} = \text{MV}\cdot D^*\cdot\Delta y$. Az 5. szakasz ábrája ezt sávonként megmutatja.</p>
<p><b>Miért van két oszlop?</b> Ugyanazon lejárat mellett a kis kuponú kötvény átlagideje hosszabb (a pénz nagyobb része a végén jön). A 3% alatti kuponoknak ezért rövidebb lejárati határok tartoznak: például a 3,6–4,3 éves alacsony kuponú kötvény ugyanabba a súlyba (2,75%) kerül, mint a 4–5 éves magas kuponú.</p>
<p><b>Miért nem teljes a beszámítás?</b> Egy 7 éves long és egy 9 éves short kötvény csak akkor fedezi egymást teljesen, ha a 7 és 9 éves hozam pontosan ugyanannyit mozdul. A valóságban a görbe meredeksége és alakja is változik (4. tétel, főkomponensek: szint, meredekség, görbület). Minél távolabb van a két lejárat, annál kevésbé korrelál a két hozam, ezért annál nagyobb az el nem ismert rész: ugyanazon sávban 10%, ugyanazon zónában 30–40%, szomszédos zónák között 40%, a rövid és hosszú zóna között 150% (ennél a kioltás valójában további kockázatot jelent: a meredekség fordulására tett fogadás).</p>
<p><b>Miért 8% a részvénysúly?</b> Ha egy részvényindex éves volatilitása kb. 25%, a 10 napos volatilitás $25\%\cdot\sqrt{10/250} = 5\%$, a 99%-os 10 napos VaR $2{,}33\cdot 5\% \approx 11{,}6\%$. A 8% általános + 8% egyedi = 16% egy egyedi részvényre ennek nagyságrendje (az egyedi részvény volatilitása nagyobb, mint az indexé). A súlyok tehát a 99%-os, 10 napos belső modellel nagyjából összemérhető tőkét adnak, szorzó nélkül.</p>
</details>

<h3>A sztenderd módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Minden derivatíva felbontható alaptermék-pozíciók összegére.</b> Ez teszi lehetővé, hogy egy határidős ügylet, swap vagy opció ugyanazokba a kategóriákba kerüljön, mint a kötvények és részvények. Lineáris termékeknél (forward, futures, swap) a lebontás pontos; opcióknál csak a delta szerinti közelítés, ezért kell az opciókra külön gamma- és vegatőke.</p>
<p><b>2. Egy kibocsátó saját kockázata csak saját magával szemben nettósítható.</b> Az OTP-long és az OTP-short (például egy OTP-határidős eladás) kioltja egymást, ezért a kibocsátónkénti nettó pozíció számít; különböző kibocsátók között viszont nincs beszámítás. Ha nem így lenne, a bank egy rossz minőségű kötvényt egy jó minőségű shortolásával „fedezhetne”, miközben a csődkockázat megmarad.</p>
<p><b>3. A piaci (általános) kockázat azonos piacon belül teljesen nettósítható.</b> Egy hazai részvénylong és egy hazai részvényshort együtt kevésbé érzékeny a piac egészére. Ez a feltevés a részvények közötti tökéletes korrelációt jelenti a piaci tényezőn keresztül; a valóságban a béta eltérése miatt marad kockázat, ezért fedezi azt az egyedi tőke.</p>
<p><b>4. Kamatpozíciók csak pénznemen belül nettósíthatók, és ott is csak részben.</b> A forint- és az euróhozamgörbe nem együtt mozog, ezért pénznemenként külön létra kell. Pénznemen belül a görbe alakjának változása miatt (meredekség, görbület) a beszámítás részleges, egyre kisebb a lejáratok távolodásával.</p>
<p><b>5. A kockázati kategóriák között nincs diverzifikáció.</b> A kamat-, részvény-, deviza- és árutőkét egyszerűen összeadjuk, mintha a legrosszabb esetek egyszerre következnének be. Ez óvatos (és egyszerű) feltevés: a korrelációk válságban megváltoznak, és a szabályozó nem akarja, hogy a bank kedvező korrelációkra építve tartson kevesebb tőkét.</p>
<p><b>6. A súlyok minden bankra és piacra ugyanazok.</b> Egy forint- és egy svájcifrank-kötvény ugyanakkora súlyt kap, holott a volatilitásuk eltér. Ez a módszer legnagyobb gyengesége (kockázatérzéketlenség), és ezért vezette be az FRTB a kosaranként és lejáratonként eltérő kockázati súlyokat és korrelációkat.</p>
</div>
</section>

<section class="sec" id="t7-menet">
<h2><span class="num">1</span>A számítás menete és a tőkekövetelmény elemei</h2>
<p>Az előadás szerint a kereskedési könyv tőkekövetelményének elemei: <b>pozíciókockázat</b> (általános: részvény, kamat, deviza, áru; egyedi: csak részvény és kötvény), <b>opciós kockázat</b> (vega és gamma), <b>partnerkockázatok</b> (elszámolási, értékpapír-finanszírozó és OTC derivatív ügyletek, 12. tétel), <b>CVA tőkekövetelmény</b> és a nagykockázatok pótlólagos követelménye. Ez a tétel a piaci részt (pozíció-, deviza-, áru- és opciós kockázat) tárgyalja. Fontos különbség: a pozíciókockázatot csak a kereskedési könyv tételeire kell számolni, a deviza- és árukockázatot viszont a bank <b>teljes</b> pozíciójára (a banki könyvben tartott devizahitel is nyitott devizapozíciót okoz).</p>
<table class="t"><tr><th>Kategória</th><th>Egyedi kockázat</th><th>Általános kockázat</th><th>Mire vonatkozik</th></tr>
<tr><td>Részvény</td><td>8% × bruttó pozíció</td><td>8% × nettó pozíció (piaconként)</td><td>kereskedési könyv</td></tr>
<tr><td>Hitelviszonyt megtestesítő (kötvény)</td><td>0–12% a kibocsátó és a hátralévő lejárat szerint</td><td>lejárati vagy futamidő-alapú létra, pénznemenként</td><td>kereskedési könyv</td></tr>
<tr><td>Deviza (és arany)</td><td colspan="2">8% × teljes nettó devizapozíció, ha meghaladja a szavatoló tőke 2%-át</td><td>teljes mérleg</td></tr>
<tr><td>Áru</td><td colspan="2">15% × nettó + 3% × bruttó (egyszerűsített), vagy lejárati létra</td><td>teljes mérleg</td></tr>
<tr><td>Opciók nem delta kockázata</td><td colspan="2">egyszerűsített, delta-plusz (gamma + vega) vagy forgatókönyvmódszer</td><td>ahol opció van</td></tr>
<tr><td>Befektetési jegyek</td><td colspan="2">az előadás szerint lebontás nélkül 40%; ha a portfólió ismert, a lebontott portfólió szerint</td><td>kereskedési könyv</td></tr>
</table>
<ol class="steps">
  <li><span class="who">Front office rendszerek</span><b>Pozíciógyűjtés.</b> Minden ügylet a nap végi állapotban: értékpapírok, határidős ügyletek, swapok, opciók, devizaszámlák, a banki könyv devizás tételei.</li>
  <li><span class="who">Kockázatkezelés</span><b>Lebontás.</b> Derivatívák alaptermék-pozíciókra; kötvények (igény szerint) pénzáramokra; opciók delta-ekvivalensre; befektetési jegyek a portfóliójukra.</li>
  <li><span class="who">Kockázatkezelés</span><b>Besorolás és nettósítás.</b> Részvény kibocsátónként és piaconként, kamat pénznemenként és sávonként, deviza devizánként, áru árufajtánként.</li>
  <li><span class="who">Kockázatkezelés</span><b>Súlyozás és beszámítás.</b> Egyedi és általános súlyok, a kamatlétra vertikális és horizontális beszámítása, devizaküszöb, opciós többlet.</li>
  <li><span class="who">Pénzügy, jelentés</span><b>Összegzés és jelentés.</b> A részeredmények összege a piaci kockázati tőkekövetelmény; ×12,5 adja a piaci RWA-t. Negyedévente COREP-táblákban jelentik az MNB-nek.</li>
</ol>
</section>

<section class="sec" id="t7-lebontas">
<h2><span class="num">2</span>A kockázati tényezőkre bontás szabályai</h2>
<p>Az előadás fő elve: <b>„a derivatív pozíciókat alaptermék-pozíciókba kell bontani, nettósítani, ezeket a pozíciókat kell utána szorozni. Opcióknak nincs kamatkockázata.”</b> Az utolsó mondat azt jelenti, hogy a sztenderd módszerben egy részvényopció csak delta-ekvivalens részvénypozíciót ad, a prémium finanszírozásából eredő kamatérzékenységét (ró) nem kell figyelembe venni. A lebontás logikája ugyanaz, mint a 3–5. tételben a VaR-hoz használt leképezésé: egy ügylet értéke annyi alaptermék értékének összege, amennyi pénzáramot és árfolyamkitettséget tartalmaz.</p>
<table class="t"><tr><th>Ügylet</th><th>Lebontás alaptermék-pozíciókra</th><th>Hová kerül</th></tr>
<tr><td>Részvény-határidős vétel (forward, futures)</td><td>long részvény + short zérókupon a lejáratig (a kifizetendő ár)</td><td>részvény (egyedi és általános), kamatlétra</td></tr>
<tr><td>Határidős devizaeladás</td><td>long forint-zérókupon + short deviza-zérókupon + short devizapozíció</td><td>két kamatlétra, devizapozíció</td></tr>
<tr><td>Kamatcsere (payer swap)</td><td>short fix kötvény (swap lejárat) + long változó kötvény (következő fixálásig)</td><td>kamatlétra</td></tr>
<tr><td>FRA (vett)</td><td>long zérókupon az időszak kezdetéig + short zérókupon a végéig</td><td>kamatlétra</td></tr>
<tr><td>Kötvény-határidős (futures)</td><td>long alaptermék-kötvény + short zérókupon a szállításig</td><td>kamat egyedi + általános</td></tr>
<tr><td>Opció</td><td>delta × alaptermék (+ külön gamma- és vegatőke)</td><td>az alaptermék kategóriája + opciós többlet</td></tr>
<tr><td>Kötvény</td><td>egyben a lejárata és kuponja szerint, vagy pénzáramonként zérókuponokra</td><td>kamatlétra, egyedi kockázat</td></tr>
</table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Határidős ügylet</span>$$f = S - \text{PV}(K)$$<p>A forward értéke a „részvényt kapok, $K$-t fizetek” ígéret: long alaptermék és short zérókupon (5. tétel). Mindkét láb külön kockázati kategóriába kerül.</p></div>
  <div class="fcard"><span class="flabel">Kamatcsere</span>$$V_{\text{payer}} = B_{\text{vált}} - B_{\text{fix}}$$<p>A fizető fél egy változó kamatozású kötvényt „tart” és egy fixet „bocsátott ki”. A névérték kiesik, csak a két láb lejárati különbsége okoz kamatkockázatot.</p></div>
  <div class="fcard"><span class="flabel">Opció</span>$$\text{delta-ekv.} = \Delta\cdot N\cdot S$$<p>Kis árváltozásra az opció $\Delta$ darab alaptermékként viselkedik; ez a delta-ekvivalens kerül a többi pozíció mellé.</p></div>
</div>
<div class="deal" data-deal="fwd"></div>
<div class="deal" data-deal="irs"></div>
<div class="deal" data-deal="bond"></div>
</section>

<section class="sec" id="t7-reszveny">
<h2><span class="num">3</span>Részvények pozíciókockázata</h2>
<p>A részvénykockázat tőkekövetelménye két részből áll. Az <b>egyedi</b> (specifikus) kockázat a kibocsátó saját sorsát fedezi: a bruttó pozíció 8%-a. Az <b>általános</b> kockázat a piac egészének mozgását: a nettó pozíció 8%-a, nemzeti piaconként külön. Egy kibocsátón belül előbb nettósítunk (a long OTP-részvény és az OTP-határidős eladás kioltja egymást), a bruttó tehát a kibocsátónkénti nettó pozíciók abszolút értékeinek összege. A Dömötör–Miskó cikk szerint a régebbi magyar szabály az egyedi kockázatra még 4%-ot írt elő (jól diverzifikált, likvid portfóliónál), a 2012-es módosítás óta 8%.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egyedi kockázat</span>$$K_{\text{egyedi}} = 8\%\cdot\sum_i \left|x_i\right|$$<p>$x_i$: az $i$-edik kibocsátó nettó pozíciója (piaci értéken). Long és short egyaránt növeli.</p></div>
  <div class="fcard"><span class="flabel">Általános kockázat</span>$$K_{\text{ált}} = 8\%\cdot\left|\sum_i x_i\right|$$<p>Piaconként (például a BÉT pozíciói együtt). A long és short pozíciók kioltják egymást.</p></div>
  <div class="fcard"><span class="flabel">Együtt</span>$$K_{\text{részvény}} = 8\%\left(\sum_i|x_i| + \left|\sum_i x_i\right|\right)$$<p>Egyetlen long pozícióra ez 16%; tökéletesen kiegyensúlyozott long–short könyvre csak a bruttó 8%-a.</p></div>
</div>
<p>Próbáld ki: állítsd a MOL-pozíciót negatívra, és figyeld, hogy az általános rész csökken, az egyedi viszont nő. Ha a három pozíció nettója nulla, csak az egyedi kockázat marad.</p>
<div class="viz" id="viz-eq"></div>
</section>

<section class="sec" id="t7-egyedi">
<h2><span class="num">4</span>Kötvények: egyedi kockázat</h2>
<p>A hitelviszonyt megtestesítő értékpapírok egyedi kockázata a kibocsátó csődjének és leminősítésének kockázata. A tőke a nettó pozíció (kibocsátónként, kibocsátásonként) és a kibocsátó minősége, valamint a hátralévő lejárat szerinti súly szorzata (CRR 336. cikk). A hátralévő lejárat azért számít, mert hosszabb idő alatt nagyobb az esélye a minőségromlásnak. Az előadás „egyedi 0–8%”-a a leggyakoribb tartomány; a legrosszabb minősítési kategóriában 12% is lehet.</p>
<table class="t"><tr><th>Kibocsátó, minősítés</th><th>≤ 6 hónap</th><th>6–24 hónap</th><th>&gt; 24 hónap</th></tr>
<tr><td>Központi kormányzat, legjobb kategória (1. hitelminőségi besorolás), vagy saját pénznemű hazai állampapír</td><td colspan="3">0%</td></tr>
<tr><td>Központi kormányzat 2–3. kategória, illetve „minősített” (befektetési kategóriájú) tétel</td><td>0,25%</td><td>1,00%</td><td>1,60%</td></tr>
<tr><td>Központi kormányzat 4–5. kategória, egyéb (nem minősített) tétel</td><td colspan="3">8%</td></tr>
<tr><td>6. kategória (spekulatív, nemteljesítéshez közeli)</td><td colspan="3">12%</td></tr>
</table>
<p>A forintban kibocsátott és forintból finanszírozott magyar állampapír egyedi súlya 0%, ezért az előadás példájában a 2026/D kötvény csak általános kamatkockázatot okoz. Egy vállalati kötvénynél viszont az egyedi rész gyakran ugyanakkora nagyságrendű, mint az általános: egy 3 éves, befektetési kategóriájú vállalati kötvény 100 millió forintjára 1,6 millió forint egyedi tőke jár, az általános kamatkockázat (1,75% súly, ha egyedül van) 1,75 millió forint.</p>
</section>

<section class="sec" id="t7-altalanos">
<h2><span class="num">5</span>Kötvények: általános kamatkockázat, lejárati módszer</h2>
<p>Az általános kamatkockázat a hozamgörbe elmozdulásának kockázata. Két módszer közül lehet választani: a <b>lejárati</b> (maturity-based, CRR 339. cikk) és a <b>futamidő-alapú</b> (duration-based, 340. cikk). Mindkettő pénznemenként külön „létrát” használ; a pénznemek között nincs beszámítás. A lejárati módszernél a pozíciókat a hátralévő lejárat (változó kamatozásnál a következő kamatfixálásig hátralévő idő) és a kupon szerint sávokba soroljuk, és a sáv súlyával szorozzuk.</p>
<table class="t"><tr><th>Zóna</th><th>Kupon ≥ 3%</th><th>Kupon &lt; 3%</th><th>Súly</th><th>Feltételezett hozamváltozás</th></tr>
<tr><td rowspan="4">1. (rövid)</td><td>0–1 hónap</td><td>0–1 hónap</td><td>0,00%</td><td>–</td></tr>
<tr><td>1–3 hónap</td><td>1–3 hónap</td><td>0,20%</td><td>1,00</td></tr>
<tr><td>3–6 hónap</td><td>3–6 hónap</td><td>0,40%</td><td>1,00</td></tr>
<tr><td>6–12 hónap</td><td>6–12 hónap</td><td>0,70%</td><td>1,00</td></tr>
<tr><td rowspan="3">2. (közép)</td><td>1–2 év</td><td>1,0–1,9 év</td><td>1,25%</td><td>0,90</td></tr>
<tr><td>2–3 év</td><td>1,9–2,8 év</td><td>1,75%</td><td>0,80</td></tr>
<tr><td>3–4 év</td><td>2,8–3,6 év</td><td>2,25%</td><td>0,75</td></tr>
<tr><td rowspan="8">3. (hosszú)</td><td>4–5 év</td><td>3,6–4,3 év</td><td>2,75%</td><td>0,75</td></tr>
<tr><td>5–7 év</td><td>4,3–5,7 év</td><td>3,25%</td><td>0,70</td></tr>
<tr><td>7–10 év</td><td>5,7–7,3 év</td><td>3,75%</td><td>0,65</td></tr>
<tr><td>10–15 év</td><td>7,3–9,3 év</td><td>4,50%</td><td>0,60</td></tr>
<tr><td>15–20 év</td><td>9,3–10,6 év</td><td>5,25%</td><td>0,60</td></tr>
<tr><td>20 év felett</td><td>10,6–12 év</td><td>6,00%</td><td>0,60</td></tr>
<tr><td></td><td>12–20 év</td><td>8,00%</td><td>0,60</td></tr>
<tr><td></td><td>20 év felett</td><td>12,50%</td><td>0,60</td></tr>
</table>
<p>A súlyozott pozíciókat ezután lépcsőzetesen beszámítjuk egymással szemben. Minden lépésben a kiegyenlített (matched) részből egy százalékot tőkével kell fedezni, mert a két pozíció hozama nem mozog pontosan együtt; a végén a ki nem egyenlített maradék teljes egészében tőkekövetelmény.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Sávon belül (vertikális)</span>$$10\%\cdot\sum_{\text{sáv}}\min(L_s, S_s)$$<p>Ugyanabban a sávban lévő long ($L_s$) és short ($S_s$) súlyozott pozíció kiegyenlített része. Az ok: a sávon belüli eltérő lejárat és a bázis (eltérő instrumentum).</p></div>
  <div class="fcard"><span class="flabel">2. Zónán belül (horizontális)</span>$$40\%,\ 30\%,\ 30\%$$<p>A sávok nettó pozícióit zónánként beszámítjuk; a kiegyenlített rész 40%-a (1. zóna), illetve 30%-a (2. és 3. zóna). A rövid zóna hozamai mozognak a legkevésbé együtt.</p></div>
  <div class="fcard"><span class="flabel">3. Zónák között</span>$$40\%\ (1\text{–}2,\ 2\text{–}3), \quad 150\%\ (1\text{–}3)$$<p>A zónák nettó pozícióit előbb a szomszédos zónák között, majd az 1. és 3. zóna között. Az utóbbi 150%: a rövid–hosszú „fedezés” valójában a görbe meredekségére tett fogadás.</p></div>
  <div class="fcard"><span class="flabel">4. Maradék</span>$$100\%\cdot\left|\sum_{\text{zóna}} \text{nettó}\right|$$<p>Ami a beszámítások után nyitva marad, az teljes egészében tőkekövetelmény. Egyetlen pozíciónál csak ez a tag van.</p></div>
</div>
<p>Az alábbi ábrán egy 100 millió forintos long kötvényt fedezel egy rövid pozícióval (például egy fizető swap fix lábával vagy egy shortolt állampapírral). Húzd a fedező pozíció lejáratát: ha azonos sávba esik, csak 10% marad; ha a zónán belül, 30–40%; ha szomszédos zónába, 40%; ha a rövid zónába, a beszámítás 150%-os „büntetést” kap. A létrán felfelé a long, lefelé a short súlyozott pozíciók láthatók, zónánként színezve.</p>
<div class="viz" id="viz-ladder"></div>
<h3>Miért éppen ezek a súlyok?</h3>
<p>A súly és a feltételezett hozamváltozás hányadosa egy „beépített” módosított átlagidő: $D^*_{\text{implicit}} = \text{súly}/\Delta y$. Az ábra ezt mutatja a sávok közepén, összevetve egy 8%-os kuponú, névértéken lévő kötvény és egy zérókupon valódi módosított átlagidejével. A „kupon ≥ 3%” oszlop pontjai a 8%-os kötvény görbéjén ülnek, a „kupon &lt; 3%” oszlop pontjai pedig közelebb vannak a zérókuponhoz; ez a két oszlop létezésének oka.</p>
<div class="viz" id="viz-implied"></div>
</section>

<section class="sec" id="t7-duration">
<h2><span class="num">6</span>Futamidő-alapú (duration) módszer</h2>
<p>A futamidő-alapú módszer pontosabb: a súlyt nem táblázatból vesszük, hanem minden kötvényre kiszámítjuk a módosított átlagidőt ($D^*$, a lejáratig számított hozamból), és ezt szorozzuk a zónához tartozó feltételezett hozamváltozással. A pozíciókat a <b>módosított átlagidő</b> (nem a lejárat) szerint soroljuk három zónába. A módszert a bank választhatja, de akkor következetesen kell alkalmaznia.</p>
<table class="t"><tr><th>Zóna</th><th>Módosított átlagidő</th><th>Feltételezett hozamváltozás</th></tr>
<tr><td>1.</td><td>0–1,0 év</td><td>1,00 százalékpont</td></tr><tr><td>2.</td><td>1,0–3,6 év</td><td>0,85 százalékpont</td></tr><tr><td>3.</td><td>3,6 év felett</td><td>0,70 százalékpont</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Súlyozott pozíció</span>$$\text{MV}\cdot D^*\cdot\Delta y_{\text{zóna}}$$<p>A hozamsokk okozta becsült árváltozás (4. tétel, duration-VaR). $D^* = D/(1 + y)$.</p></div>
  <div class="fcard"><span class="flabel">Beszámítás</span>$$2\%,\ 40\%,\ 150\%,\ 100\%$$<p>Zónán belül a kiegyenlített rész 2%-a; szomszédos zónák között 40%; 1. és 3. zóna között 150%; a maradék 100%.</p></div>
  <div class="fcard"><span class="flabel">Mikor kedvezőbb?</span><p>Jól fedezett könyvnél: a zónán belüli beszámítás csak 2%-ot hagy (a lejárati módszer 10% + 30–40%-ához képest), mert a pontos átlagidő jobban méri, mennyire fedezi az egyik pozíció a másikat.</p></div>
</div>
<p>A fenti létrán a „Futamidő-alapú” gombbal válthatsz erre a módszerre: ugyanaz a két pozíció, de a $D^*$ alapján besorolva (5%-os hozammal, éves kuponnal számolva).</p>
</section>

<section class="sec" id="t7-deviza">
<h2><span class="num">7</span>Devizakockázat</h2>
<p>A devizakockázat tőkekövetelménye a bank <b>teljes</b> (nem csak kereskedési könyvi) nyitott devizapozíciójára vonatkozik. Devizánként kiszámítjuk a nettó pozíciót (azonnali eszközök és források, határidős ügyletek, opciók delta-ekvivalense, garanciák), forintra átszámítva. A teljes nettó devizapozíció a nettó long pozíciók összege és a nettó short pozíciók összege közül a nagyobb (ez a „rövidített módszer”), plusz az arany nettó pozíciója abszolút értékben.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Teljes nettó devizapozíció</span>$$\text{NyDP} = \max\Big(\sum_{\text{long}} x_j,\ \sum_{\text{short}} |x_j|\Big) + |x_{\text{arany}}|$$<p>A long és short devizák nem oltják ki egymást teljesen: csak a nagyobbik oldal számít.</p></div>
  <div class="fcard"><span class="flabel">Tőkekövetelmény</span>$$K_{\text{deviza}} = \begin{cases} 8\%\cdot\text{NyDP}, & \text{ha NyDP} > 2\%\cdot\text{szav. tőke}\\ 0, & \text{különben}\end{cases}$$<p>A küszöb felett a <b>teljes</b> pozíció után kell tőke (az előadás szavaival: „az egészet”), nem csak a 2% feletti rész után. Ezért ugrás van a küszöbnél.</p></div>
  <div class="fcard"><span class="flabel">Miért a nagyobbik oldal?</span><p>Ha a forint gyengül, a long devizák nyernek, a short devizák vesztenek; a legrosszabb eset az, ha a nagyobbik oldal mozog kedvezőtlenül. A szabály tehát feltételezi, hogy a devizák egymás között nem korrelálnak tökéletesen.</p></div>
</div>
<div class="viz" id="viz-fx"></div>
</section>

<section class="sec" id="t7-aru">
<h2><span class="num">8</span>Árukockázat</h2>
<p>Az árukockázat (olaj, gáz, fémek, mezőgazdasági termékek, áramkvóta) szintén a teljes mérlegre vonatkozik. Árufajtánként nettósítunk; a CRR két egyszerű és egy belső módszert enged. Az árak volatilisebbek, mint a részvényeké, és a fizikai tárolás, szállítás miatt a különböző lejáratú határidős árak között is nagy a bázis, ezért magasabbak a súlyok.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egyszerűsített módszer</span>$$K = 15\%\cdot|\text{nettó}| + 3\%\cdot\text{bruttó}$$<p>Árufajtánként; a 3% a bázis- és lejárati kockázatot fedezi, a 15% az árszint változását.</p></div>
  <div class="fcard"><span class="flabel">Lejárati létra</span>$$1{,}5\%\ \text{(sávon belül)},\ 0{,}6\%\ \text{(sávok közötti átvitel)},\ 15\%\ \text{(maradék)}$$<p>A pozíciók lejárati sávokba kerülnek; a kiegyenlített rész után 1,5% (felár-kockázat), az átvitt pozíció után sávonként 0,6% (tartási költség), a nyitva maradó rész után 15%.</p></div>
  <div class="fcard"><span class="flabel">Az FRTB-ben</span><p>Az egyszerűsített sztenderd módszer (CRR3) a jelenlegi árutőkét 1,9-del szorozza; az érzékenységalapú módszer pedig árukosaronként saját súlyt és korrelációt használ (6. tétel).</p></div>
</div>
</section>

<section class="sec" id="t7-opciok">
<h2><span class="num">9</span>Opciók: delta-ekvivalens és további tőkekövetelmény</h2>
<p>Az opciót a sztenderd módszer kétféleképpen kezeli. A <b>delta-ekvivalens</b> (delta × az alaptermék piaci értéke) bekerül az alaptermék kategóriájába, és ott a többi pozícióval nettósul (részvényopció a részvénypozícióba, kamatopció a kamatlétrára, devizaopció a nyitott devizapozícióba). A deltával nem megragadott kockázatra, a görbületre (gamma) és a volatilitás változására (vega), <b>külön tőke</b> jár. Ezt az 528/2014/EU felhatalmazáson alapuló rendelet szabályozza, három, egyre összetettebb módszerrel.</p>
<div class="deal" data-deal="opt"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Egyszerűsített módszer</span>$$\max\big(0;\ \min(\text{MV}_{\text{alap}}\cdot 16\%;\ \text{MV}_{\text{opció}}) - |\text{delta-ekv.}|\cdot 16\%\big)$$<p>Csak az alkalmazhatja, aki kizárólag vásárol opciókat. A vett opció vesztesége legfeljebb a prémium, ezért a tőke sosem több az opció értékénél. (A 16% itt az egyedi + általános részvénysúly.)</p></div>
  <div class="fcard"><span class="flabel">2. Delta-plusz: gamma</span>$$\text{gamma hatás} = \tfrac12\,\Gamma\cdot \text{VU}^2$$<p>$\text{VU}$ az alaptermék feltételezett elmozdulása: részvénynél a piaci érték 8%-a, devizánál a 8%, kamatnál a létra hozamváltozása. Alaptermékenként összeadjuk; csak a <b>negatív</b> összeg (nettó kiírt opció) után kell tőke.</p></div>
  <div class="fcard"><span class="flabel">2. Delta-plusz: vega</span>$$\left|\sum \mathcal{V}\cdot 25\%\cdot\sigma\right|$$<p>A vegát az implikált volatilitás ±25%-os relatív eltolódásával szorozzuk, alaptermékenként összeadjuk, és az abszolút értékek összege a tőke.</p></div>
  <div class="fcard"><span class="flabel">3. Forgatókönyvmódszer</span>$$K = -\min(0;\ \text{PC} - \text{DE})$$<p>Legalább 7 árponton (±8% részvénynél) és 3 volatilitásponton (−25%, 0, +25%) teljes újraértékelés. A legrosszabb forgatókönyv árváltozásából ($\text{PC}$) levonjuk a delta által már lefedett részt ($\text{DE}$, a delta-ekvivalens és a forgatókönyv százalékos árváltozásának szorzata).</p></div>
</div>
<p>A gamma képlete a másodrendű Taylor-közelítés (5. tétel, delta-gamma módszer): $\Delta V \approx \Delta\cdot\Delta S + \tfrac12\Gamma\,\Delta S^2$. Az első tag a delta-ekvivalensben már benne van, a második a görbület. Kiírt opciónál a gamma negatív, ezért mindkét irányú nagy elmozdulás veszteséget okoz: ezt fedezi a gammatőke. Az alábbi ábra egy OTP-részvényre szóló opciós pozícióra számolja ki mindhárom módszert. A bal oldali grafikon a teljes újraértékelést és a delta, illetve delta-gamma közelítést mutatja; a rács a forgatókönyvmátrix.</p>
<div class="viz" id="viz-opt"></div>
</section>

<section class="sec" id="t7-pelda">
<h2><span class="num">10</span>Az előadás példája: 100 OTP, 2026/D, euró és határidős eladás</h2>
<p>Az előadás 1. pozíciókockázati példája (2024. október 4.): <b>100 db OTP-részvény</b>, <b>100 db 2026/D államkötvény</b> (2,75%-os kupon, 2026. december 22-i lejárat), <b>1000 EUR</b> készpénz és egy <b>1000 EUR-s határidős eladás forintért 405-ös árfolyamon</b>, 2024. december 31-i lejárattal. Az előadás a lebontott pozíciókat mutatja (lásd a 2. szakasz pénzáram-ábráit); a jelenlegi (CRR szerinti) tőkekövetelményt az FRTB-példánál 315 198 forintban adja meg. Az ábra ezt végigszámolja: a hozamok és az árfolyam a számítás feltevései, ezeket állíthatod.</p>
<div class="viz" id="viz-pelda"></div>
<p>Mit tanulunk belőle? A tőke 94%-a a részvényből jön (100 OTP: egyedi 8% + általános 8%), pedig a kötvény is jelentős pozíció (nagyjából a részvény értékének a fele). A forint állampapírnak nincs egyedi kockázata, és az általános kamatkockázata is kicsi, mert a 2,2 éves lejáratra 1,75% a súly. A devizapozíció nulla, mert a határidős eladás pontosan fedezi az 1000 eurót; csak egy kis euró-kamatpozíció marad (a határidős ügylet euró lába). Az FRTB alternatív sztenderd módszerével ugyanez a portfólió 1 606 795 forint lenne (6. tétel), főleg mert az OTP-re 70%-os részvénysúly jutna.</p>
</section>

<section class="sec" id="t7-folyamat">
<h2><span class="num">11</span>Hogyan működik ez egy bankban nap mint nap?</h2>
<ol class="steps">
  <li><span class="who">Kereskedő</span><b>Ügyletkötés.</b> Például egy ügyfél 1 millió eurós fedezeti határidős vételt köt; a bank ezt az ügyfél felé eladásként rögzíti a front office rendszerben (ügyfél, összeg, árfolyam, lejárat).</li>
  <li><span class="who">Back office</span><b>Visszaigazolás, rögzítés.</b> Az ügylet bekerül a könyvelésbe és a kockázatkezelési adatbázisba; a nap végén minden pozíció piaci értéken (mark-to-market) szerepel.</li>
  <li><span class="who">Kockázatkezelés</span><b>Limitfigyelés.</b> A nyitott devizapozíció, a kamatérzékenység (BPV) és a részvénypozíció limitjeit napközben és nap végén is figyelik; a tőkekövetelmény számítása ugyanerre az adatbázisra épül.</li>
  <li><span class="who">Kockázatkezelés</span><b>Sztenderd számítás.</b> Egy szoftver (az előadó cége, a Ramasoft például ilyen rendszereket fejleszt) lebontja az ügyleteket, létrákat épít, beszámít, és megadja a kategóriánkénti tőkét.</li>
  <li><span class="who">Pénzügy, vezetés</span><b>Tőketervezés.</b> A piaci RWA a hitel- és működési RWA-val együtt adja a tőkemegfelelési mutatót; a vezetés ennek alapján dönt a kereskedési limitekről.</li>
  <li><span class="who">MNB</span><b>Jelentés és felügyelet.</b> Negyedévente COREP-táblákban (kamat-, részvény-, deviza-, árukockázat) jelentik; a felügyelet a 2. pillérben (SREP) további tőkét írhat elő, ha a sztenderd módszer valamely kockázatot alábecsül.</li>
</ol>
</section>

<section class="sec" id="t7-hibak">
<h2><span class="num">12</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Az egyedi és az általános részvénykockázatot is nettó pozícióra számolni.</b><p class="ok">✓ Egyedi: bruttó (kibocsátónként nettósított pozíciók abszolút értékének összege) × 8%; általános: nettó × 8%.</p></div>
  <div class="bad"><b>✗ A devizatőkét csak a 2% feletti részre számolni.</b><p class="ok">✓ Ha a teljes nettó devizapozíció meghaladja a szavatoló tőke 2%-át, a teljes pozíció 8%-a a tőkekövetelmény.</p></div>
  <div class="bad"><b>✗ A határidős ügyletet egyetlen pozícióként kezelni.</b><p class="ok">✓ Lebontani: például a határidős devizaeladás = long HUF-zérókupon + short EUR-zérókupon + short EUR-devizapozíció.</p></div>
  <div class="bad"><b>✗ A forint- és euró-kamatpozíciókat egy létrán beszámítani.</b><p class="ok">✓ Pénznemenként külön létra; a pénznemek között nincs beszámítás.</p></div>
  <div class="bad"><b>✗ Az 1. és 3. zóna közötti beszámításra kisebb súlyt várni, mint a szomszédosra.</b><p class="ok">✓ 150%: a rövid és hosszú pozíció „fedezése” valójában a görbe meredekségére tett fogadás, ezért erre jut a legnagyobb el nem ismert rész.</p></div>
  <div class="bad"><b>✗ Az opciót a teljes névértékével beszámítani a részvénypozícióba.</b><p class="ok">✓ Csak a delta-ekvivalens kerül oda; a gamma- és vegakockázatra külön tőke jár (vagy forgatókönyvmódszer).</p></div>
  <div class="bad"><b>✗ Pozitív gamma után is gammatőkét számolni.</b><p class="ok">✓ Csak a nettó negatív gamma hatás (kiírt opciók) után kell tőke; a vett opció görbülete kedvező.</p></div>
</div>
</section>

<section class="sec" id="t7-quiz">
<h2><span class="num">13</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy bank részvénypozíciói: +300 millió Ft OTP, −120 millió Ft Richter, +50 millió Ft Magyar Telekom. Mennyi a részvénykockázat tőkekövetelménye?</summary>
<div class="ans">Bruttó: $300 + 120 + 50 = 470$, egyedi: $8\%\cdot 470 = 37{,}6$ millió. Nettó: $300 - 120 + 50 = 230$, általános: $8\%\cdot 230 = 18{,}4$ millió. Összesen 56 millió Ft.</div></details>
<details><summary>Egy bank szavatoló tőkéje 50 milliárd Ft. Nettó pozíciói: EUR +800 millió, USD −500 millió, CHF +150 millió Ft. Kell-e devizatőke, és mennyi?</summary>
<div class="ans">Long összeg: 950, short összeg: 500 millió; NyDP = 950 millió. A küszöb $2\%\cdot 50\,000 = 1\,000$ millió, ennél kisebb, ezért nincs devizatőke. Ha az EUR-pozíció 900 millió lenne, NyDP = 1 050 > 1 000, és a tőke $8\%\cdot 1\,050 = 84$ millió Ft lenne (a teljes pozíció után).</div></details>
<details><summary>Long 100 millió Ft 6 éves, 5%-os kuponú kötvény és short 100 millió Ft 3,5 éves, 5%-os kuponú kötvény. Mennyi az általános kamatkockázat a lejárati módszerrel?</summary>
<div class="ans">Súlyozott: $+100\cdot 3{,}25\% = 3{,}25$ (3. zóna) és $-100\cdot 2{,}25\% = -2{,}25$ (2. zóna). Szomszédos zónák beszámítása: $40\%\cdot 2{,}25 = 0{,}9$. Maradék: $|3{,}25 - 2{,}25| = 1{,}0$. Összesen 1,9 millió Ft (beszámítás nélkül 5,5 lenne).</div></details>
<details><summary>Hogyan bontanád le egy 3 éves, 1 milliárd forintos kapó (receiver) kamatcsere-ügyletet, ha a változó láb félévente fixál?</summary>
<div class="ans">Long 3 éves fix kamatozású kötvény (1 milliárd, a swapráta kuponjával) + short változó kamatozású kötvény, amely kamatkockázat szempontjából a következő fixálásig (legfeljebb 6 hónap) tart. A long a 2–3 éves (3% alatti kuponnál a 2,8–3,6 éves) sávba, a short a 3–6 hónapos sávba kerül.</div></details>
<details><summary>Kiírtunk 1000 db OTP-vételi opciót (S = 18 550 Ft, Γ = 0,00010 darabonként). Mennyi a delta-plusz módszer gammatőkéje?</summary>
<div class="ans">$\text{VU} = 8\%\cdot 18\,550 = 1\,484$ Ft. Gamma hatás $= \tfrac12\cdot(-1000\cdot 0{,}0001)\cdot 1\,484^2 = -0{,}05\cdot 2\,202\,256 = -110\,113$ Ft. Mivel negatív, a gammatőke 110 113 Ft.</div></details>
<details><summary>Miért 150% az 1. és 3. zóna közötti beszámítás el nem ismert része, ha a teljesen nyitott pozíció is csak 100%?</summary>
<div class="ans">Mert a rövid és hosszú lejárat hozamai gyengén korrelálnak, és a meredekség változhat: egy rövid long és egy hosszú short pozíció együtt egy görbemeredekségi fogadás, amely mindkét lábán veszíthet. A szabály azt is megakadályozza, hogy a bank rövid lejáratú pozíciókkal „olcsón” fedezze a hosszú kamatkockázatot.</div></details>
<details><summary>Mennyi az előadás példájának tőkekövetelménye, és miből adódik a legnagyobb része?</summary>
<div class="ans">Kb. 315 ezer Ft (az előadás: 315 198 Ft). Ebből 296 800 Ft a 100 OTP (1 855 000 Ft × 16%), kb. 17–18 ezer Ft a forint- és euró-kamatkockázat; a devizapozíció nulla, mert a határidős eladás fedezi az 1000 eurót.</div></details>
</div>
</section>
`;

  // ---------- 3. Részvények ----------
  function vizEq(root) {
    const f = frame(root, 'Részvénykockázat: egyedi (bruttó) és általános (nettó) tőke', 'Három kibocsátó nettó pozíciója millió forintban (piaci érték); a negatív érték short pozíció (például határidős eladás).');
    const a = slider(f.ctr, { label: 'OTP', min: -200, max: 200, step: 5, value: 100, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'MOL', min: -200, max: 200, step: 5, value: -40, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Richter', min: -200, max: 200, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const x = [a.value, b.value, c.value], nm = ['OTP', 'MOL', 'Richter'], g = x.reduce((s, v) => s + Math.abs(v), 0), n = x.reduce((s, v) => s + v, 0);
      const ks = 0.08 * g, kg = 0.08 * Math.abs(n), mx = 200;
      f.plot.innerHTML = `<div class="dbars">${x.map((v, i) => dbar(nm[i] + (v < 0 ? ' (short)' : v > 0 ? ' (long)' : ''), v, mx, n0(v) + ' M')).join('')}${dbar('Nettó pozíció', n, Math.max(mx, Math.abs(n)), n0(n) + ' M', true)}</div>
        <div class="dbars pos">${pbar('Egyedi: 8% × bruttó', ks, 0.08 * 600, n1(ks) + ' M')}${pbar('Általános: 8% × |nettó|', kg, 0.08 * 600, n1(kg) + ' M', false, 'neg')}${pbar('Részvénykockázat összesen', ks + kg, 0.08 * 600, n1(ks + kg) + ' M', true)}</div>`;
      f.out.innerHTML = `<span>Bruttó: <b>${n0(g)} M Ft</b></span><span>Nettó: <b>${n0(n)} M Ft</b></span><span>Tőkekövetelmény: <b>${n2(ks + kg)} M Ft</b></span><span>A bruttó pozíció ${g ? p1((ks + kg) / g) : '–'}-a</span>`;
      explain(f.calc, null, [
        ['<b>Kibocsátónkénti nettó pozíciók.</b> Egy kibocsátón belül a long és short (például részvény és határidős eladás) már nettósítva van; ezek a csúszkák értékei:', String.raw`x_{\text{OTP}} = ${F(x[0], 0)},\quad x_{\text{MOL}} = ${F(x[1], 0)},\quad x_{\text{Richter}} = ${F(x[2], 0)} \text{ M Ft}`],
        ['<b>Egyedi kockázat</b>: a bruttó pozíció (abszolút értékek összege) 8%-a, mert egy kibocsátó saját kockázatát a másik kibocsátó ellentétes pozíciója nem fedezi:', String.raw`K_{\text{egyedi}} = 8\%\cdot(${F(Math.abs(x[0]), 0)} + ${F(Math.abs(x[1]), 0)} + ${F(Math.abs(x[2]), 0)}) = 8\%\cdot ${F(g, 0)} = ${F(ks, 2)}`],
        ['<b>Általános kockázat</b>: a nettó pozíció abszolút értékének 8%-a, mert a piac egészének mozgását a long és short pozíciók kioltják:', String.raw`K_{\text{ált}} = 8\%\cdot\left|${F(x[0], 0)} ${x[1] < 0 ? '-' : '+'} ${F(Math.abs(x[1]), 0)} ${x[2] < 0 ? '-' : '+'} ${F(Math.abs(x[2]), 0)}\right| = 8\%\cdot ${F(Math.abs(n), 0)} = ${F(kg, 2)}`],
        ['<b>Összesen</b> (millió Ft):', String.raw`K_{\text{részvény}} = ${F(ks, 2)} + ${F(kg, 2)} = ${F(ks + kg, 2)}`],
        [Math.abs(n) < 1e-9 ? 'A nettó pozíció nulla: a portfólió piacsemleges, ezért csak az egyedi kockázat marad. Ez a long–short fedezeti alapok helyzete.' : `A tőke a bruttó pozíció ${p1((ks + kg) / g)}-a. Ha minden pozíció azonos irányú, ez 16%; minél inkább kiegyensúlyozott a könyv, annál közelebb kerül 8%-hoz.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5–6. Kamatlétra ----------
  function vizLadder(root) {
    const f = frame(root, 'Általános kamatkockázat: lejárati létra és beszámítás', 'Long 100 millió Ft kötvény és egy rövid fedező pozíció ugyanabban a pénznemben. Felfelé a long, lefelé a short súlyozott pozíció (millió Ft); a sáv alatti színcsík a zónát jelöli.');
    let meth = 0, low = 0;
    modeButtons(f, ['Lejárati módszer', 'Futamidő-alapú módszer'], i => { meth = i; upd(); });
    const cb = modeButtons(f, ['Kupon ≥ 3% (5%)', 'Kupon < 3% (2%)'], i => { low = i; upd(); });
    cb[0].parentNode.style.marginTop = '-6px';
    const t1 = slider(f.ctr, { label: 'Long kötvény lejárata (év)', min: 0.1, max: 25, step: 0.1, value: 6, format: n1 }, upd);
    const t2 = slider(f.ctr, { label: 'Fedező (short) pozíció lejárata (év)', min: 0.1, max: 25, step: 0.1, value: 5.5, format: n1 }, upd);
    const a2 = slider(f.ctr, { label: 'Fedező pozíció nagysága (M Ft)', min: 0, max: 150, step: 5, value: 100, format: n0 }, upd);
    const ZC = ['z1', 'z2', 'z3'], ZN = ['1. zóna', '2. zóna', '3. zóna'];
    function upd() {
      const c = low ? 0.02 : 0.05, P = [{ t: t1.value, mv: 100e6, low, nm: 'Long kötvény' }, { t: t2.value, mv: -a2.value * 1e6, low, nm: 'Short fedezés' }].filter(p => p.mv !== 0);
      let html = '', out = '', steps = [];
      if (meth === 0) {
        const r = ladder(P), nb = low ? 15 : 13, lab = low ? SH_LO : SH_HI, full = low ? LAB_LO : LAB_HI, mx = Math.max(...r.L, ...r.S, 1);
        html = `<div class="ladder" style="--n:${nb}">${Array.from({ length: nb }, (_, i) => {
          const l = r.L[i], s = r.S[i], m = Math.min(l, s);
          return `<div class="lcol" title="${full[i]} · súly ${p2(W[i])}\nlong: ${M2(l)} · short: ${M2(s)}"><div class="up"><i style="height:${(l / mx * 100).toFixed(1)}%">${m > 0 ? `<b style="height:${(m / l * 100).toFixed(1)}%"></b>` : ''}</i></div><div class="dn"><i style="height:${(s / mx * 100).toFixed(1)}%"></i></div><span class="lz ${ZC[zone(i) - 1]}"></span><span class="lb">${lab[i]}</span></div>`;
        }).join('')}</div><p class="lad-leg"><span><i class="z1"></i>1. zóna</span><span><i class="z2"></i>2. zóna</span><span><i class="z3"></i>3. zóna</span><span><i class="mt"></i>sávon belül kiegyenlített</span></p>`;
        const ch = r.ch, mxc = Math.max(ch.tot, Math.abs(P[0].w) + (P[1] ? Math.abs(P[1].w) : 0), 1);
        const gross = P.reduce((s, p) => s + Math.abs(p.w), 0);
        html += `<div class="dbars pos">${pbar('Sávon belül (10%)', ch.vert, mxc, M2(ch.vert))}${pbar('Zónán belül (40/30/30%)', ch.z1 + ch.z2 + ch.z3, mxc, M2(ch.z1 + ch.z2 + ch.z3))}${pbar('Szomszédos zónák (40%)', ch.a12 + ch.a23, mxc, M2(ch.a12 + ch.a23))}${pbar('1. és 3. zóna (150%)', ch.a13, mxc, M2(ch.a13), false, 'neg')}${pbar('Nyitott maradék (100%)', ch.res, mxc, M2(ch.res))}${pbar('Általános kamatkockázat', ch.tot, mxc, M2(ch.tot), true)}${pbar('Beszámítás nélkül (bruttó)', gross, mxc, M2(gross), false, 'mut')}</div>`;
        out = `<span>Tőkekövetelmény: <b>${M2(ch.tot)} Ft</b></span><span>Beszámítás nélkül: ${M2(gross)} Ft</span><span>Long: ${full[P[0].b]}, ${ZN[zone(P[0].b) - 1]}</span>${P[1] ? `<span>Short: ${full[P[1].b]}, ${ZN[zone(P[1].b) - 1]}</span>` : ''}`;
        steps.push(['<b>Besorolás és súlyozás.</b> Mindkét pozíció a lejárata és kuponja szerinti sávba kerül, a piaci érték × a sáv súlya:',
          P.map(p => String.raw`\text{${p.nm}: } ${F(p.mv / 1e6, 0)}\cdot ${Pc(W[p.b], 2)} = ${F(p.w / 1e6, 3)}`).join(String.raw`\\ `)]);
        if (P.length < 2) steps.push(['Nincs fedező pozíció: a súlyozott pozíció teljes egészében nyitott maradék, 100%-os súllyal.', String.raw`K = ${F(ch.tot / 1e6, 3)} \text{ M Ft}`]);
        else {
          const w1 = P[0].w / 1e6, w2 = -P[1].w / 1e6, sameB = P[0].b === P[1].b, z1 = zone(P[0].b), z2 = zone(P[1].b), m = Math.min(w1, w2) ;
          if (sameB) steps.push(['<b>Vertikális beszámítás.</b> Azonos sávban vannak, a kiegyenlített rész 10%-a tőkekövetelmény:', String.raw`10\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F(ch.vert / 1e6, 3)}`]);
          else if (z1 === z2) steps.push([`<b>Horizontális beszámítás zónán belül.</b> Különböző sávban, de ugyanabban a zónában (${ZN[z1 - 1]}) vannak; a kiegyenlített rész ${z1 === 1 ? '40' : '30'}%-a tőke:`, String.raw`${z1 === 1 ? 40 : 30}\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F((ch.z1 + ch.z2 + ch.z3) / 1e6, 3)}`]);
          else if (Math.abs(z1 - z2) === 1) steps.push([`<b>Szomszédos zónák beszámítása.</b> A long a ${z1}., a short a ${z2}. zónában van; a kiegyenlített rész 40%-a tőke:`, String.raw`40\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F((ch.a12 + ch.a23) / 1e6, 3)}`]);
          else steps.push(['<b>Az 1. és 3. zóna beszámítása.</b> A rövid és a hosszú zóna között a kiegyenlített rész 150%-a tőke:', String.raw`150\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F(ch.a13 / 1e6, 3)}`]);
          steps.push(['<b>Nyitott maradék</b>: ami nincs kiegyenlítve, 100%-ban tőkekövetelmény:', String.raw`|${F(w1, 3)} - ${F(w2, 3)}| = ${F(ch.res / 1e6, 3)}`]);
          steps.push(['<b>Összesen</b> (millió Ft):', String.raw`K = ${F(ch.tot / 1e6, 3)} \quad\text{(beszámítás nélkül } ${F(gross / 1e6, 3)}\text{)}`]);
          steps.push([m > 0 ? `A fedezés a beszámítás nélküli tőke ${p0(1 - ch.tot / gross)}-át takarítja meg. Minél közelebb van a két lejárat, annál nagyobb a megtakarítás; ha a fedezést a rövid zónába teszed, a 150%-os szabály miatt a tőke a long pozíció egyedüli tőkéjénél is nagyobb lehet.` : 'Nincs kiegyenlíthető rész.', null]);
        }
      } else {
        P.forEach(p => { p.dm = dmod(p.t, c, 0.05); });
        const r = durLadder(P), mx = Math.max(...r.L, ...r.S, 1);
        html = `<div class="ladder dur" style="--n:3">${[0, 1, 2].map(i => `<div class="lcol" title="${ZN[i]} · Δy = ${n2(DZ[i] * 100)} sz.pont\nlong: ${M2(r.L[i])} · short: ${M2(r.S[i])}"><div class="up"><i style="height:${(r.L[i] / mx * 100).toFixed(1)}%">${r.zm[i] > 0 ? `<b style="height:${(r.zm[i] / r.L[i] * 100).toFixed(1)}%"></b>` : ''}</i></div><div class="dn"><i style="height:${(r.S[i] / mx * 100).toFixed(1)}%"></i></div><span class="lz ${ZC[i]}"></span><span class="lb">${['D* ≤ 1', '1–3,6', '3,6 <'][i]}</span></div>`).join('')}</div><p class="lad-leg"><span><i class="z1"></i>1. zóna</span><span><i class="z2"></i>2. zóna</span><span><i class="z3"></i>3. zóna</span><span><i class="mt"></i>zónán belül kiegyenlített</span></p>`;
        const ch = r.ch, gross = P.reduce((s, p) => s + Math.abs(p.w), 0), mxc = Math.max(ch.tot, gross, 1);
        html += `<div class="dbars pos">${pbar('Zónán belül (2%)', ch.zin, mxc, M2(ch.zin))}${pbar('Szomszédos zónák (40%)', ch.a12 + ch.a23, mxc, M2(ch.a12 + ch.a23))}${pbar('1. és 3. zóna (150%)', ch.a13, mxc, M2(ch.a13), false, 'neg')}${pbar('Nyitott maradék (100%)', ch.res, mxc, M2(ch.res))}${pbar('Általános kamatkockázat', ch.tot, mxc, M2(ch.tot), true)}${pbar('Beszámítás nélkül (bruttó)', gross, mxc, M2(gross), false, 'mut')}</div>`;
        out = `<span>Tőkekövetelmény: <b>${M2(ch.tot)} Ft</b></span><span>Long D* = ${n2(P[0].dm)} (${ZN[P[0].z]})</span>${P[1] ? `<span>Short D* = ${n2(P[1].dm)} (${ZN[P[1].z]})</span>` : ''}`;
        steps.push([`<b>Módosított átlagidő.</b> ${n0(c * 100)}%-os éves kupon, 5%-os hozam mellett \\(D^* = D/(1 + y)\\):`, P.map(p => String.raw`\text{${p.nm}: } T = ${F(p.t, 1)} \Rightarrow D^* = ${F(p.dm, 3)}`).join(String.raw`\\ `)]);
        steps.push(['<b>Súlyozott pozíció</b> = piaci érték × \\(D^*\\) × a zóna hozamváltozása:', P.map(p => String.raw`${F(p.mv / 1e6, 0)}\cdot ${F(p.dm, 3)}\cdot ${Pc(DZ[p.z], 2)} = ${F(p.w / 1e6, 3)}`).join(String.raw`\\ `)]);
        steps.push(['<b>Beszámítás</b>: zónán belül 2%, szomszédos zónák 40%, 1–3. zóna 150%, maradék 100%:', String.raw`K = ${F(ch.zin / 1e6, 3)} + ${F((ch.a12 + ch.a23) / 1e6, 3)} + ${F(ch.a13 / 1e6, 3)} + ${F(ch.res / 1e6, 3)} = ${F(ch.tot / 1e6, 3)} \text{ M Ft}`]);
        const lad = ladder(P.map(p => ({ t: p.t, mv: p.mv, low }))).ch.tot;
        steps.push([`Ugyanerre a két pozícióra a lejárati módszer ${M2(lad)} Ft-ot ad. A futamidő-alapú módszer akkor kedvezőbb, ha a pozíciók átlagideje közel van egymáshoz (zónán belül csak 2% vész el); nyitott pozíciónál a két módszer nagyjából ugyanazt adja, mert a súlyokat is \\(D^*\\cdot\\Delta y\\) alapján kalibrálták.`, null]);
      }
      f.plot.innerHTML = html; f.out.innerHTML = out; explain(f.calc, null, steps);
    }
    upd();
  }

  function vizImplied(root) {
    const f = frame(root, 'A súlyok „beépített” átlagideje', 'Súly / feltételezett hozamváltozás a sávok közepén, összevetve egy 8%-os kuponú (névértéken lévő) kötvény és egy zérókupon módosított átlagidejével, 8%-os hozam mellett.');
    const mid = (ub, i) => i === 0 ? 1 / 24 : ub[i] === Infinity ? 25 : (ub[i - 1] + ub[i]) / 2;
    const hi = UB_HI.map((u, i) => [mid(UB_HI, i), i ? W[i] / (DY[i] / 100) : 0, i]).slice(1);
    const lo = UB_LO.map((u, i) => [mid(UB_LO, i), i ? W[i] / (DY[i] / 100) : 0, i]).slice(1);
    const T = []; for (let t = 0.05; t <= 25.001; t += 0.05) T.push(t);
    const par = T.map(t => [t, dmodPar(t, 0.08)]), zc = T.map(t => [t, t / 1.08]);
    draw(f.plot, {
      width: 760, height: 330,
      x: { domain: [0, 26], label: 'Lejárat (év)', format: n0 }, y: { domain: [0, 24], label: 'Módosított átlagidő (év)', format: n0 },
      legend: [{ label: 'Kupon ≥ 3% oszlop', color: C1, point: true }, { label: 'Kupon < 3% oszlop', color: C3, point: true }, { label: '8%-os kötvény D*', color: C4 }, { label: 'Zérókupon D*', color: MUTED }],
      series: [{ type: 'line', data: zc, color: MUTED, width: 1.6, dash: '6 4', name: 'Zérókupon' }, { type: 'line', data: par, color: C4, width: 2.4, name: '8%-os kötvény' },
        { type: 'points', data: hi, color: C1, r: 5.5, name: 'Kupon ≥ 3%' }, { type: 'points', data: lo, color: C3, r: 4.5, name: 'Kupon < 3%' }],
      tooltip: (p, s) => p.length > 2 ? `<b>${s.name}</b><br>${(s.name.includes('<') ? LAB_LO : LAB_HI)[p[2]]}<br>súly ${p2(W[p[2]])} / Δy ${n2(DY[p[2]])} = <b>${n2(p[1])}</b>` : `<b>${s.name}</b><br>T = ${n1(p[0])} év: D* = ${n2(p[1])}`,
    });
    f.out.innerHTML = `<span>4–5 év: 2,75% / 0,75 = <b>3,67</b> (8%-os kötvény: ${n2(dmodPar(4.5, 0.08))})</span><span>20 év felett (3% alatt): 12,5% / 0,6 = <b>20,8</b></span>`;
    explain(f.calc, null, [
      ['<b>A súly felbontása.</b> A súlyozott pozíció a feltételezett hozamsokk okozta veszteség, így a súly egy átlagidő és egy hozamváltozás szorzata:', String.raw`\text{súly} = D^*_{\text{implicit}}\cdot\Delta y \quad\Rightarrow\quad D^*_{\text{implicit}} = \frac{\text{súly}}{\Delta y}`],
      ['<b>Példa: 4–5 éves sáv.</b> Súly 2,75%, hozamváltozás 0,75 százalékpont; a sáv közepén (4,5 év) a 8%-os kötvény valódi \\(D^*\\)-a:', String.raw`\frac{2{,}75\%}{0{,}75\%} = 3{,}67, \qquad D^*_{8\%}(4{,}5) = \frac{1 - 1{,}08^{-4{,}5}}{0{,}08} = ${F(dmodPar(4.5, 0.08), 2)}`],
      ['<b>Alacsony kupon.</b> A 3% alatti oszlopban ugyanaz a súly rövidebb lejárathoz tartozik, mert a kis kuponú kötvény átlagideje közelebb van a lejáratához (zérókuponnál egyenlő vele). A 12–20 és 20 év feletti sáv csak itt létezik, 8% és 12,5% súllyal:', String.raw`\frac{8\%}{0{,}6\%} = 13{,}3, \qquad \frac{12{,}5\%}{0{,}6\%} = 20{,}8`],
      ['A rövid lejáratokon a pontok szinte pontosan a görbéken ülnek. Hosszú lejáratokon a 8%-os kötvény átlagideje „elfárad”: a lejárat növelésével sem nő \\(1/y = 12{,}5\\) év fölé, ezért a kupon ≥ 3% oszlop súlya csak 6%-ig nő, míg a zérókupon-szerű pozíciók súlya 12,5%-ig.', null],
    ]);
  }

  // ---------- 7. Deviza ----------
  function vizFX(root) {
    const f = frame(root, 'Devizakockázat: nettó devizapozíció és a 2%-os küszöb', 'Nettó devizapozíciók millió forintban (long +, short −); a bank teljes mérlegére. A grafikon a tőkekövetelményt mutatja a teljes nettó devizapozíció függvényében.');
    const e = slider(f.ctr, { label: 'EUR', min: -800, max: 800, step: 10, value: 400, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'USD', min: -800, max: 800, step: 10, value: -250, format: n0 }, upd);
    const ch = slider(f.ctr, { label: 'CHF', min: -800, max: 800, step: 10, value: 50, format: n0 }, upd);
    const gd = slider(f.ctr, { label: 'Arany', min: -200, max: 200, step: 5, value: 0, format: n0 }, upd);
    const of = slider(f.ctr, { label: 'Szavatoló tőke (milliárd Ft)', min: 5, max: 60, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const x = [e.value, u.value, ch.value], L = x.filter(v => v > 0).reduce((s, v) => s + v, 0), S = -x.filter(v => v < 0).reduce((s, v) => s + v, 0);
      const ny = Math.max(L, S) + Math.abs(gd.value), thr = 0.02 * of.value * 1000, K = ny > thr ? 0.08 * ny : 0, xm = Math.max(thr * 1.6, ny * 1.25, 200);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [0, xm], label: 'Teljes nettó devizapozíció (M Ft)', format: n0 }, y: { domain: [0, 0.08 * xm * 1.05], label: 'Tőkekövetelmény (M Ft)', format: n0 },
        legend: [{ label: 'Tőkekövetelmény', color: C1 }, { label: '2%-os küszöb', color: C4 }, { label: 'A bank pozíciója', color: C2, point: true }],
        series: [{ type: 'line', data: [[0, 0], [thr, 0]], color: C1, width: 2.6, name: 'Küszöb alatt' }, { type: 'line', data: [[thr, 0.08 * thr], [xm, 0.08 * xm]], color: C1, width: 2.6, name: 'Küszöb felett' },
          { type: 'line', data: [[thr, 0], [thr, 0.08 * thr]], color: C1, width: 1.2, dash: '3 3' }, { type: 'vline', value: thr, color: C4, dash: '6 4' },
          { type: 'points', data: [[ny, K]], color: C2, r: 6, name: 'A bank pozíciója' }],
        labels: [{ x: thr, y: 0.08 * xm * 0.98, text: '2% × szav. tőke = ' + n0(thr) + ' M', anchor: 'start', dx: 6, color: C4 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>NyDP = ${n0(p[0])} M Ft<br>K = ${n1(p[1])} M Ft`,
      });
      f.out.innerHTML = `<span>Long összeg: <b>${n0(L)}</b></span><span>Short összeg: <b>${n0(S)}</b></span><span>NyDP: <b>${n0(ny)} M Ft</b></span><span>Küszöb: ${n0(thr)} M Ft</span><span>Tőkekövetelmény: <b>${n1(K)} M Ft</b></span>`;
      explain(f.calc, null, [
        ['<b>A long és a short devizák összege</b> (millió Ft):', String.raw`\sum_{\text{long}} = ${F(L, 0)}, \qquad \sum_{\text{short}} = ${F(S, 0)}`],
        ['<b>Teljes nettó devizapozíció</b>: a nagyobbik oldal plusz az arany abszolút értéke:', String.raw`\text{NyDP} = \max(${F(L, 0)};\ ${F(S, 0)}) + ${F(Math.abs(gd.value), 0)} = ${F(ny, 0)}`],
        ['<b>Küszöb</b>: a szavatoló tőke 2%-a:', String.raw`2\%\cdot ${FT(of.value * 1000)} = ${FT(thr)} \quad\Rightarrow\quad ${F(ny, 0)} ${ny > thr ? '>' : '\\le'} ${F(thr, 0)}`],
        [ny > thr ? '<b>A küszöb felett</b> a teljes pozíció 8%-a a tőkekövetelmény:' : '<b>A küszöb alatt</b> nincs devizatőke:', ny > thr ? String.raw`K_{\text{deviza}} = 8\%\cdot ${F(ny, 0)} = ${F(K, 1)} \text{ M Ft}` : String.raw`K_{\text{deviza}} = 0`],
        [`A küszöbnél a tőke 0-ról ${n1(0.08 * thr)} millióra ugrik. Ezért a kis nyitott pozíciójú bankok gyakran pont a küszöb alatt tartják a devizapozíciót (a nap végén fedezik).`, null],
      ]);
    }
    upd();
  }

  // ---------- 9. Opciók ----------
  function vizOpt(root) {
    const f = frame(root, 'Opciók nem delta kockázata: delta-plusz és forgatókönyvmódszer', 'OTP-részvényre szóló európai opciók, 1000 db (darabonként egy részvényre), S = 18 550 Ft, r = 6,5%. A forgatókönyvmátrix: 7 árpont (±8%) × 3 volatilitáspont (±25%).');
    const S0 = 18550, r = 0.065, N = 1000;
    const POS = [['Long call', [1, 0]], ['Short call', [-1, 0]], ['Long put', [0, 1]], ['Short put', [0, -1]], ['Short terpesz', [-1, -1]]];
    let pi = 1;
    modeButtons(f, POS.map(p => p[0]), i => { pi = i; upd(); }, 1);
    const kk = slider(f.ctr, { label: 'Kötési ár K (Ft)', min: 15000, max: 22000, step: 50, value: 18500, format: n0 }, upd);
    const sg = slider(f.ctr, { label: 'Implikált volatilitás σ', min: 0.12, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const tt = slider(f.ctr, { label: 'Hátralévő futamidő T (év)', min: 0.04, max: 2, step: 0.01, value: 0.25, format: n2 }, upd);
    function upd() {
      const [qc, qp] = POS[pi][1], K = kk.value, s = sg.value, T = tt.value;
      const val = (S, sig) => { const o = bs(S, K, r, T, sig); return N * (qc * o.c + qp * o.p); };
      const o = bs(S0, K, r, T, s), V0 = val(S0, s);
      const delta = N * (qc * o.dc + qp * o.dp), gam = N * (qc + qp) * o.g, vega = N * (qc + qp) * o.v;
      const deq = delta * S0, VU = 0.08 * S0, gEff = 0.5 * gam * VU * VU, kG = Math.max(0, -gEff), kV = Math.abs(vega * 0.25 * s), kDP = kG + kV;
      const PP = [-8, -16 / 3, -8 / 3, 0, 8 / 3, 16 / 3, 8].map(x => x / 100), VV = [-0.25, 0, 0.25];
      const grid = VV.map(dv => PP.map(dp => val(S0 * (1 + dp), s * (1 + dv)) - V0));
      let wi = 0, wj = 0; grid.forEach((row, i) => row.forEach((v, j) => { if (v < grid[wi][wj]) { wi = i; wj = j; } }));
      const PC = grid[wi][wj], DE = deq * PP[wj], kSc = -Math.min(0, PC - DE);
      const longOnly = qc >= 0 && qp >= 0, mvU = N * S0 * (Math.abs(qc) + Math.abs(qp)), kSimp = longOnly ? Math.max(0, Math.min(mvU * 0.16, V0) - Math.abs(deq) * 0.16) : null;
      // grafikon: teljes újraértékelés vs közelítések
      const xs = []; for (let x = S0 * 0.86; x <= S0 * 1.14; x += S0 * 0.0025) xs.push(x);
      const full = xs.map(x => [x, val(x, s) - V0]), lin = xs.map(x => [x, delta * (x - S0)]), dg = xs.map(x => [x, delta * (x - S0) + 0.5 * gam * (x - S0) ** 2]);
      const ys = full.map(p => p[1]).concat(lin.map(p => p[1]), dg.map(p => p[1])), yl = Math.min(...ys), yh = Math.max(...ys), pad = (yh - yl) * 0.08 + 1;
      f.plot.className = 'plot';
      f.plot.innerHTML = '<div class="opt-ch"></div><div class="scen"></div>';
      draw(f.plot.querySelector('.opt-ch'), {
        width: 760, height: 300,
        x: { domain: [S0 * 0.86, S0 * 1.14], label: 'OTP árfolyama (Ft)', format: n0 }, y: { domain: [yl - pad, yh + pad], label: 'Eredmény (ezer Ft)', format: v => n0(v / 1000) },
        legend: [{ label: 'Teljes újraértékelés', color: C1 }, { label: 'Delta-ekvivalens', color: MUTED }, { label: 'Delta + gamma', color: C4 }, { label: '±8% (VU)', color: C3 }],
        series: [{ type: 'line', data: lin, color: MUTED, width: 1.6, dash: '6 4', name: 'Delta-ekvivalens' }, { type: 'line', data: dg, color: C4, width: 2, dash: '2 3', name: 'Delta + gamma' },
          { type: 'line', data: full, color: C1, width: 2.6, name: 'Teljes újraértékelés' }, { type: 'vline', value: S0 * 0.92, color: C3, dash: '4 4' }, { type: 'vline', value: S0 * 1.08, color: C3, dash: '4 4' },
          { type: 'points', data: PP.map((dp, j) => [S0 * (1 + dp), grid[1][j]]), color: C1, r: 4, name: 'Forgatókönyv (σ változatlan)' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>S = ${ft(p[0])} Ft<br>${ft(p[1])} Ft`,
      });
      const amax = Math.max(...grid.flat().map(Math.abs), 1);
      f.plot.querySelector('.scen').innerHTML = `<div class="scgw"><table class="scg"><tr><th>σ \\ S</th>${PP.map(dp => `<th>${dp > 0 ? '+' : ''}${n1(dp * 100)}%</th>`).join('')}</tr>${grid.map((row, i) => `<tr><th>${['−25%', '0', '+25%'][i]}</th>${row.map((v, j) => {
        const a = Math.min(1, Math.abs(v) / amax), bg = v < 0 ? `color-mix(in srgb, var(--series-2) ${Math.round(a * 55)}%, transparent)` : `color-mix(in srgb, var(--series-3) ${Math.round(a * 40)}%, transparent)`;
        return `<td class="${i === wi && j === wj ? 'worst' : ''}" style="background:${bg}">${n0(v / 1000)}</td>`; }).join('')}</tr>`).join('')}</table></div><p class="scap">Az opciós pozíció értékváltozása ezer forintban, teljes újraértékeléssel; keretezve a legrosszabb forgatókönyv.</p>`;
      const mx = Math.max(kG, kV, kSc, kSimp || 0, 0.16 * Math.abs(deq), 1);
      f.out.innerHTML = `<span>Opció(k) értéke: <b>${ft(V0)} Ft</b></span><span>Delta-ekvivalens: <b>${ft(deq)} Ft</b></span><span>Γ (pozíció): ${n3(gam)}</span><span>Vega (pozíció): ${ft(vega)}</span>`;
      const bars = `<div class="dbars pos">${pbar('Delta: 16% × |delta-ekv.| (ha egyedül van)', 0.16 * Math.abs(deq), mx, ft(0.16 * Math.abs(deq)))}${pbar('Gamma (delta-plusz)', kG, mx, ft(kG), false, 'neg')}${pbar('Vega (delta-plusz)', kV, mx, ft(kV))}${pbar('Delta-plusz nem delta összesen', kDP, mx, ft(kDP), true)}${pbar('Forgatókönyvmódszer', kSc, mx, ft(kSc), true)}${pbar('Egyszerűsített módszer', kSimp || 0, mx, longOnly ? ft(kSimp) : 'csak vett opcióra', false, 'mut')}</div>`;
      f.plot.querySelector('.scen').insertAdjacentHTML('beforeend', bars);
      explain(f.calc, null, [
        [`<b>Black–Scholes-érték és görögök</b> darabonként (K = ${ft(K)}, σ = ${p0(s)}, T = ${n2(T)} év):`, String.raw`c = ${F(o.c, 1)},\ p = ${F(o.p, 1)},\ \Delta_c = ${F(o.dc, 4)},\ \Gamma = ${F(o.g * 1e4, 4)}\cdot 10^{-4},\ \mathcal{V} = ${F(o.v, 1)}`],
        ['<b>Delta-ekvivalens</b>: a pozíció deltája × az alaptermék ára; ez a részvénypozícióba kerül (egyedi és általános 8–8%):', String.raw`${F(delta, 1)}\cdot ${FT(S0)} = ${FT(deq)} \text{ Ft}`],
        ['<b>Gamma hatás</b>: \\(\\text{VU} = 8\\% \\cdot S\\), és csak a negatív összeg után kell tőke:', String.raw`\tfrac12\cdot ${par(F(gam, 4))}\cdot ${FT(VU)}^2 = ${FT(gEff)} \;\Rightarrow\; K_\Gamma = ${FT(kG)}`],
        ['<b>Vega</b>: a pozíció vegája × 25% × σ (abszolút érték):', String.raw`|${par(FT(vega))}\cdot 0{,}25\cdot ${F(s, 2)}| = ${FT(kV)}`],
        [`<b>Forgatókönyvmódszer.</b> A legrosszabb cella: ár ${PP[wj] > 0 ? '+' : ''}${n1(PP[wj] * 100)}%, volatilitás ${['−25%', 'változatlan', '+25%'][wi]}. A delta által már lefedett rész \\(\\text{DE}\\) = delta-ekvivalens × százalékos árváltozás:`,
          String.raw`\text{PC} = ${FT(PC)},\quad \text{DE} = ${FT(deq)}\cdot ${par(F(PP[wj] * 100, 2) + '\\%')} = ${FT(DE)},\quad K = -\min(0;\ \text{PC} - \text{DE}) = ${FT(kSc)}`],
        [longOnly ? `<b>Egyszerűsített módszer</b> (csak vett opciókra): \\(\\max(0;\\ \\min(16\\%\\cdot ${FT(mvU)};\\ ${FT(V0)}) - 16\\%\\cdot ${FT(Math.abs(deq))}) = ${FT(kSimp)}\\) Ft. Vett opciónál a gamma pozitív, ezért a delta-plusz gammatőkéje nulla; a forgatókönyvben a legrosszabb eset általában a volatilitás csökkenése.`
          : `Kiírt opciónál a gamma negatív: mindkét irányú nagy elmozdulás veszteséget okoz, és a teljes újraértékelés görbéje a delta-egyenes alatt halad. A delta-plusz (${ft(kDP)} Ft) és a forgatókönyvmódszer (${ft(kSc)} Ft) ezt a görbületet és a volatilitás emelkedését fedezi.`, null],
      ]);
    }
    upd();
  }

  // ---------- 10. Az előadás példája ----------
  function vizPelda(root) {
    const f = frame(root, 'Az előadás példája: sztenderd tőkekövetelmény (2024. 10. 04.)', 'A hozamok és az árfolyam a számítás feltevései (az előadás nem közli őket). A kötvény pénzáramonként, zérókuponokra bontva; a határidős eladás három lábra.');
    const yh = slider(f.ctr, { label: 'Forinthozam (lapos, éves)', min: 0.03, max: 0.1, step: 0.001, value: 0.063, format: p1 }, upd);
    const ye = slider(f.ctr, { label: 'Euróhozam (lapos, éves)', min: 0.0, max: 0.06, step: 0.001, value: 0.033, format: p1 }, upd);
    const fx = slider(f.ctr, { label: 'EUR/HUF árfolyam', min: 380, max: 420, step: 0.5, value: 401, format: n1 }, upd);
    const so = slider(f.ctr, { label: 'OTP árfolyam (Ft)', min: 15000, max: 22000, step: 50, value: 18550, format: n0 }, upd);
    function upd() {
      const df = (y, d) => Math.pow(1 + y, -d / 365);
      const H = [['2026/D kupon', 79, 27500], ['2026/D kupon', 444, 27500], ['2026/D kupon + tőke', 809, 1027500], ['Forward forint láb', 88, 405000]].map(([nm, d, cf]) => ({ nm, d, cf, t: d / 365, mv: cf * df(yh.value, d), low: 1 }));
      const E = [{ nm: 'Forward euró láb', d: 88, cf: -1000, t: 88 / 365, mv: -1000 * fx.value * df(ye.value, 88), low: 1 }];
      const rh = ladder(H), re = ladder(E), eq = 100 * so.value, kS = 0.08 * eq, kG = 0.08 * eq, kfx = 0, tot = kS + kG + rh.ch.tot + re.ch.tot;
      const rows = H.concat(E).map(p => `<tr><td>${p.nm}</td><td>${p === E[0] ? 'EUR' : 'HUF'}</td><td>${p.d}</td><td>${ft(p.mv)}</td><td>${LAB_LO[p.b]}</td><td>${p2(W[p.b])}</td><td>${ft(p.w)}</td></tr>`).join('');
      const mx = Math.max(kS, 1);
      f.plot.innerHTML = `<table class="t pel"><tr><th>Kamatpozíció</th><th>Deviza</th><th>Nap</th><th>Jelenérték (Ft)</th><th>Sáv (kupon &lt; 3%)</th><th>Súly</th><th>Súlyozott (Ft)</th></tr>${rows}</table>
        <div class="dbars pos">${pbar('Részvény egyedi: 8% × 100 OTP', kS, mx, ft(kS))}${pbar('Részvény általános: 8% × nettó', kG, mx, ft(kG))}${pbar('HUF kamatkockázat (létra)', rh.ch.tot, mx, ft(rh.ch.tot), false, 'neg')}${pbar('EUR kamatkockázat (létra)', re.ch.tot, mx, ft(re.ch.tot), false, 'neg')}${pbar('Devizakockázat (nettó EUR = 0)', kfx, mx, '0')}${pbar('Kötvény egyedi (HUF állampapír 0%)', 0, mx, '0')}${pbar('Összesen', tot, tot, ft(tot), true)}</div>`;
      f.out.innerHTML = `<span>Tőkekövetelmény: <b>${ft(tot)} Ft</b></span><span>Előadás: 315 198 Ft (eltérés ${p1(tot / 315198 - 1)})</span><span>RWA: ${ft(12.5 * tot)} Ft</span>`;
      explain(f.calc, null, [
        ['<b>Részvény.</b> 100 OTP piaci értéke; egyetlen long pozíció, ezért bruttó = nettó, és mindkét 8% érvényes:', String.raw`100\cdot ${FT(so.value)} = ${FT(eq)}, \qquad K_{\text{részvény}} = 8\%\cdot ${FT(eq)} + 8\%\cdot ${FT(eq)} = ${FT(kS + kG)}`],
        ['<b>A kötvény zérókuponokra bontva</b>, jelenérték \\(CF\\cdot(1 + y)^{-d/365}\\), majd sáv szerinti súly (a zérókupon kupon nélküli, ezért a 3% alatti oszlop):',
          H.slice(0, 3).map(p => String.raw`${FT(p.cf)}\cdot ${F(df(yh.value, p.d), 4)} = ${FT(p.mv)} \;\to\; ${Pc(W[p.b], 2)}: ${FT(p.w)}`).join(String.raw`\\ `)],
        ['<b>A határidős eladás lábai.</b> Forint long (405 000 Ft, 88 nap) a forintlétrára, euró short (1000 EUR) az eurólétrára, mindkettő az 1–3 hónapos sávba; a devizaláb −1000 EUR, ami a készpénz +1000 EUR-jával nettó nulla:',
          String.raw`\text{HUF: } ${FT(H[3].mv)}\cdot 0{,}20\% = ${FT(H[3].w)}, \qquad \text{EUR: } ${FT(E[0].mv)}\cdot 0{,}20\% = ${FT(E[0].w)}`],
        ['<b>Beszámítás.</b> A forintlétrán minden pozíció long, ezért nincs mit kiegyenlíteni: a súlyozott pozíciók összege 100%-ban tőke. Az eurólétrán egyetlen short pozíció van. A két pénznem között nincs beszámítás:', String.raw`K_{\text{HUF}} = ${FT(rh.ch.tot)}, \qquad K_{\text{EUR}} = ${FT(re.ch.tot)}`],
        ['<b>Összesen</b> (a deviza- és a kötvény egyedi kockázata 0):', String.raw`K = ${FT(kS + kG)} + ${FT(rh.ch.tot)} + ${FT(re.ch.tot)} = ${FT(tot)} \text{ Ft}`],
        [`Az előadás 315 198 forintot közöl. Az eltérés (${ft(tot - 315198)} Ft) a kamatkockázatból jön, és a feltételezett hozamoktól, illetve attól függ, hogy a kötvényt egyben vagy pénzáramonként sorolják be; a részvényrész (${ft(kS + kG)} Ft) pontosan egyezik.`, null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t07'] = {
    glossary: {
      defs: {
        K: ['Tőkekövetelmény (K)', 'A szabályozás szerint az adott kockázatra tartandó minimális szavatoló tőke (forintban).'], x: ['Nettó pozíció (x_i)', 'Az i-edik kibocsátó (vagy deviza) nettó pozíciója piaci értéken; long +, short −.'],
        MV: ['Piaci érték (MV)', 'A pozíció piaci (jelen)értéke forintban.'], Dm: ['Módosított átlagidő (D*)', 'D/(1 + y): a kötvény árának relatív érzékenysége a hozamra (4. tétel).'],
        dy: ['Feltételezett hozamváltozás (Δy)', 'A lejárati sávhoz vagy zónához rendelt szabályozói hozamsokk, százalékpontban.'], Ls: ['L_s, S_s', 'Az s-edik sáv long, illetve short súlyozott pozíciója.'],
        Gam: ['Gamma (Γ)', 'A delta változása az alaptermék árának egységnyi változására; kiírt opciónál negatív.'], Veg: ['Vega', 'Az opció értékének változása a volatilitás egységnyi (100 százalékpontos) változására.'],
        VU: ['VU', 'Az alaptermék feltételezett elmozdulása a gammaképletben: részvénynél a piaci érték 8%-a.'], PC: ['PC', 'A legrosszabb forgatókönyvben az opciók értékváltozása (teljes újraértékelés).'],
        DE: ['DE', 'Delta hatás: a delta-ekvivalens × a forgatókönyv százalékos árváltozása.'], sig: ['Implikált volatilitás (σ)', 'Az a volatilitás, amellyel a Black–Scholes-ár egyezik a piaci árral.'],
        S: ['Alaptermék ára (S)', 'Itt az OTP-részvény árfolyama.'], N: ['Darabszám (N)', 'Az opciós szerződések alaptermék-darabszáma.'], Del: ['Delta (Δ)', 'Az opció értékének érzékenysége az alaptermék árára.'],
        PVK: ['PV(K)', 'A kötési (határidős) ár jelenértéke.'], f: ['Forward értéke (f)', 'A határidős ügylet mai értéke: S − PV(K).'], B: ['Kötvényérték (B)', 'A fix, illetve változó kamatozású láb értéke.'],
        NyDP: ['Teljes nettó devizapozíció', 'max(long devizák összege, short devizák összege) + |arany|.'],
      },
      symbols: [
        [String.raw`K_\{\\text\{[^}]*\}\}`, 'K'], [String.raw`(?<![A-Za-z\\{_(])K(?![A-Za-z_])`, 'K'], [String.raw`x_(?:i|j|\{\\text\{[^}]*\}\})`, 'x'], [String.raw`\\text\{MV\}(?:_\{\\text\{[^}]*\}\})?`, 'MV'],
        [String.raw`D\^\*(?:_\{[^}]*\})?`, 'Dm'], [String.raw`\\Delta y(?:_\{\\text\{[^}]*\}\})?`, 'dy'], [String.raw`(?:L|S)_s`, 'Ls'], [String.raw`\\Gamma`, 'Gam'], [String.raw`\\mathcal\{V\}`, 'Veg'],
        [String.raw`\\text\{VU\}`, 'VU'], [String.raw`\\text\{PC\}`, 'PC'], [String.raw`\\text\{DE\}`, 'DE'], [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`\\text\{PV\}\(K\)`, 'PVK'],
        [String.raw`\\Delta(?=_|\s*[,=)\\]|\\cdot)`, 'Del'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_])`, 'S'], [String.raw`(?<![A-Za-z\\{_])N(?![A-Za-z_])`, 'N'], [String.raw`(?<![A-Za-z\\{_])f(?![A-Za-z_(])`, 'f'],
        [String.raw`B_\{\\text\{[^}]*\}\}`, 'B'], [String.raw`\\text\{NyDP\}`, 'NyDP'],
      ],
      terms: [
        ['sztenderd módszer', 'Sztenderd módszer', 'A szabályozó által előírt súlyokkal és beszámítási szabályokkal számolt tőkekövetelmény.'], ['építőkocka', 'Építőkocka-elv', 'Kategóriánként külön számolt tőke, amelyeket egyszerűen összeadunk.'],
        ['egyedi kockázat', 'Egyedi kockázat', 'A kibocsátó saját helyzetéből fakadó árváltozás kockázata; bruttó alapon.'], ['általános kockázat', 'Általános kockázat', 'A piac egészének mozgásából fakadó kockázat; nettó alapon.'],
        ['bruttó pozíció', 'Bruttó pozíció', 'A long és short pozíciók abszolút értékének összege.'], ['nettó pozíció', 'Nettó pozíció', 'A long és short pozíciók előjeles összege.'],
        ['lejárati sáv', 'Lejárati sáv', 'A kamatlétra 13 (kupon ≥ 3%) vagy 15 (kupon < 3%) lejárati intervalluma, saját súllyal.'], ['zóná', 'Zóna', 'A lejárati sávok csoportja: 1. (1 év alatt), 2. (1–4 év), 3. (4 év felett).'],
        ['beszámítás', 'Beszámítás (matching)', 'Ellentétes kamatpozíciók részleges kiegyenlítése; a kiegyenlített rész egy százaléka tőkekövetelmény marad.'], ['lebont', 'Lebontás', 'Derivatíva felbontása alaptermék-pozíciókra (részvény, zérókupon, deviza).'],
        ['delta-ekvivalens', 'Delta-ekvivalens', 'Delta × az alaptermék piaci értéke: az opció lineáris megfelelője.'], ['gamma hatás', 'Gamma hatás', '½ · Γ · VU²; csak a negatív összeg után kell tőke.'],
        ['forgatókönyvmátrix', 'Forgatókönyvmátrix', 'Legalább 7 árpont × 3 volatilitáspont, teljes újraértékeléssel.'], ['delta-plusz', 'Delta-plusz módszer', 'Az opciók nem delta kockázata gamma- és vegatőkeként.'],
        ['nyitott devizapozíció', 'Nyitott devizapozíció', 'Devizánkénti nettó követelés és kötelezettség, határidős ügyletekkel együtt.'], ['futamidő-alapú', 'Futamidő-alapú módszer', 'A súlyozás a kötvény módosított átlagideje és a zóna hozamváltozása alapján (CRR 340. cikk).'],
        ['COREP', 'COREP', 'Az EBA egységes uniós felügyeleti jelentési táblái.'], ['szavatoló tőke', 'Szavatoló tőke', 'CET1 + AT1 + Tier 2: a veszteségek fedezésére szolgáló saját forrás.'],
        ['kereskedési könyv', 'Kereskedési könyv', 'Kereskedési szándékkal tartott pozíciók; pozíciókockázati tőke vonatkozik rájuk.'], ['CRR', 'CRR', '575/2013/EU rendelet; a sztenderd módszer a harmadik rész IV. címében (325–361. cikk).'],
        ['zérókupon', 'Zérókuponos kötvény', 'Egyetlen, lejáratkori kifizetésű kötvény; a lebontás építőköve.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizEq(c.querySelector('#viz-eq')); vizLadder(c.querySelector('#viz-ladder')); vizImplied(c.querySelector('#viz-implied'));
      vizFX(c.querySelector('#viz-fx')); vizOpt(c.querySelector('#viz-opt')); vizPelda(c.querySelector('#viz-pelda'));
      wireJumps(c);
    },
  };
})();
