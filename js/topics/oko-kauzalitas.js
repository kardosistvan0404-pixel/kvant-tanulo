/* Pénzügyi ökonometria · 1. fejezet: Kauzalitás-elemzés. Potenciális kimenetek modellje (ITE, ATE, ATET),
   szelekciós torzítás, okozati térkép: confounderek és rossz kontrollváltozók, kihagyott változó torzítása,
   kontrollálás rétegzéssel, párosítással, regresszióval és propensity score-ral.
   A kifejtés, a példák és az ábrák sajátok; az adatok szimuláltak. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    (f._lastBox || f.ctr).after(box); f._lastBox = box; return out;
  }
  function choice(f, list, init, cb) {
    let cur = init; const bs = buttons(f, list.map(([k, label]) => [label, () => { cur = k; mark(); cb(k); }]));
    const mark = () => bs.forEach((b, i) => b.classList.toggle('on', list[i][0] === cur)); mark();
    return () => cur;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const later = fn => { let tm = 0; return () => { clearTimeout(tm); tm = setTimeout(fn, 60); }; };
  // tengelyfelirat annyi tizedessel, amennyi a pontos értékhez kell
  const fa = v => { for (let d = 1; d <= 4; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7) return num(d)(v); return n3(v); };
  const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  // hisztogram sűrűségként (lépcsős görbe), a tartományon kívüli értékek száma külön
  function hist(vals, x0, x1, nb, norm) {
    const c = new Array(nb).fill(0), w = (x1 - x0) / nb; let out = 0;
    vals.forEach(v => { const k = Math.floor((v - x0) / w); if (k >= 0 && k < nb) c[k]++; else if (v === x1) c[nb - 1]++; else out++; });
    const pts = []; c.forEach((k, i) => { const y = k / (norm * w); pts.push([x0 + i * w, y], [x0 + (i + 1) * w, y]); });
    return { pts, out, max: Math.max(...c) / (norm * w) };
  }
  function hbarsHTML(caption, rows, max) {
    return `<div style="font-size:13px;color:var(--text-secondary);margin-top:6px">${caption}</div><div class="hbars">` + rows.map(([l, v, col, txt]) =>
      `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1))).toFixed(1)}%;background:${col}"></i></span><span class="hb-v">${txt}</span></div>`).join('') + '</div>';
  }
  const logistic = v => 1 / (1 + Math.exp(-v));
  const bern = (g, p) => (g() < p ? 1 : 0);
  // kis lineáris rendszer: Gauss–Jordan inverz (k ≤ 8)
  function inv(A) { const k = A.length, M = A.map((r, i) => r.concat(Array.from({ length: k }, (_, j) => (i === j ? 1 : 0))));
    for (let c = 0; c < k; c++) { let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      const d = M[c][c]; if (Math.abs(d) < 1e-14) return null; for (let j = 0; j < 2 * k; j++) M[c][j] /= d;
      for (let r = 0; r < k; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * k; j++) M[r][j] -= f * M[c][j]; } }
    return M.map(r => r.slice(k)); }
  // OLS konstanssal: X sorai a magyarázó változók (konstans nélkül); visszaad: b, se, s2
  function ols(X, y) {
    const n = y.length, k = X[0].length + 1, XtX = Array.from({ length: k }, () => new Array(k).fill(0)), Xty = new Array(k).fill(0);
    for (let i = 0; i < n; i++) { const r = [1].concat(X[i]); for (let a = 0; a < k; a++) { Xty[a] += r[a] * y[i]; for (let b = 0; b < k; b++) XtX[a][b] += r[a] * r[b]; } }
    const Q = inv(XtX); if (!Q) return null; const b = Q.map(row => row.reduce((s, v, j) => s + v * Xty[j], 0));
    let rss = 0; for (let i = 0; i < n; i++) { const r = [1].concat(X[i]); const e = y[i] - r.reduce((s, v, j) => s + v * b[j], 0); rss += e * e; }
    const s2 = rss / (n - k); return { b, se: Q.map((row, j) => Math.sqrt(s2 * row[j])), s2 };
  }
  // logisztikus regresszió (Newton–Raphson / IRLS) konstanssal
  function logit(X, y, it = 25) {
    const n = y.length, k = X[0].length + 1; let b = new Array(k).fill(0);
    for (let t = 0; t < it; t++) {
      const H = Array.from({ length: k }, () => new Array(k).fill(0)), gr = new Array(k).fill(0);
      for (let i = 0; i < n; i++) { const r = [1].concat(X[i]), p = logistic(r.reduce((s, v, j) => s + v * b[j], 0)), w = p * (1 - p);
        for (let a = 0; a < k; a++) { gr[a] += r[a] * (y[i] - p); for (let c = 0; c < k; c++) H[a][c] += w * r[a] * r[c]; } }
      const Q = inv(H); if (!Q) break; const step = Q.map(row => row.reduce((s, v, j) => s + v * gr[j], 0)); b = b.map((v, j) => v + step[j]);
      if (Math.max(...step.map(Math.abs)) < 1e-9) break;
    }
    return b;
  }
  // okozati térkép (DAG) a party-diagram rajzolóval
  function dag(el, spec) { el.innerHTML = '<div data-deal="g"></div>'; KTPlot.deals(el, { g: spec }); }
  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 1. fejezet</p>
  <h1>Kauzalitás-elemzés: hatás vagy csak együttjárás?</h1>
  <p class="hero-lead">Ha a hirdetést látók többet vásárolnak, a kezelt betegek gyakrabban gyógyulnak, vagy a tréningen részt vett dolgozók többet keresnek, az még nem bizonyítja, hogy a hirdetés, a kezelés vagy a tréning okozta a különbséget. Lehet, hogy eleve más emberek kerültek a két csoportba. A fejezet azt a keretet mutatja be, amellyel pontosan megfogalmazható, mit jelent egy beavatkozás hatása, mikor becsülhető torzítatlanul, és mire kell (és mire nem szabad) kontrollálni.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{ATE} = E\big(y^1 - y^0\big)} \qquad \htmlClass{c-prem}{\underbrace{E(y \mid x = 1) - E(y \mid x = 0)}_{\text{amit látunk}} = \text{ATET} + \underbrace{E(y^0 \mid x = 1) - E(y^0 \mid x = 0)}_{\text{szelekciós torzítás}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>az átlagos hatás: a két potenciális kimenet különbségének átlaga</span><span><i class="c-prem-bg"></i>a csoportok közötti különbség a hatás és a csoportok eleve meglévő különbségének összege</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-po"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="34" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><circle cx="86" cy="32" r="16" fill="var(--hero-accent)"/><text x="34" y="37" font-size="14" text-anchor="middle" fill="currentColor">y⁰</text><text x="86" y="37" font-size="14" text-anchor="middle" fill="#000">y¹</text></svg><b>1. Potenciális kimenetek</b><span>ITE, ATE, ATET</span></a></li>
    <li><a href="#c-terkep"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="50" r="8" fill="currentColor" opacity=".6"/><circle cx="100" cy="50" r="8" fill="currentColor" opacity=".6"/><circle cx="60" cy="12" r="8" fill="var(--hero-accent)"/><path d="M54 18 L26 44 M66 18 L94 44 M30 50 H90" stroke="currentColor" stroke-width="2" opacity=".7"/></svg><b>2. Okozati térkép</b><span>confounder vagy rossz kontroll?</span></a></li>
    <li><a href="#c-ovb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 50 L110 24" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/></svg><b>3. Kihagyott változó</b><span>a torzítás képlete</span></a></li>
    <li><a href="#c-modszerek"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="10" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="45" y="10" width="30" height="20" fill="var(--hero-accent)"/><rect x="80" y="10" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="10" y="36" width="30" height="20" fill="var(--hero-accent)"/><rect x="45" y="36" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="80" y="36" width="30" height="20" fill="var(--hero-accent)"/></svg><b>4. Kontrollálás</b><span>párosítás, propensity score</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-po">Potenciális kimenetek</a><a href="#c-terkep">Okozati térkép</a><a href="#c-ovb">Kihagyott változó</a><a href="#c-modszerek">Kontrollálás</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A kísérletek tervezése (mintanagyság, spillover, adathiány) a <a href="#/oko/kiserlet">Kísérlettervezés</a>, a panel adatok és a fixed effect modell a <a href="#/oko/panel">Panel adatok</a> fejezetben folytatódik.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Beavatkozás, kezelés, okváltozó</b><i>intervention, treatment, causal variable</i><p>Az a döntés vagy esemény, amelynek a hatására kíváncsiak vagyunk: egy gyógyszer, egy hirdetés, egy kamatemelés, egy tréning. Jele x. Ha csak két értéke van (kapott kezelést vagy nem), bináris kezelésről beszélünk: $x = 1$ a kezelt, $x = 0$ a kontroll (nem kezelt) csoport.</p></div>
  <div><b>Alany és kimenet</b><i>subject, outcome</i><p>Az alany az a megfigyelési egység, amelyen a beavatkozás történik (ember, vállalat, bankfiók, ország). A kimenet (y) az a változó, amelyre a beavatkozás hatását mérjük: gyógyulás, vásárlás, profit, árfolyam.</p></div>
  <div><b>Potenciális kimenetek</b><i>potential outcomes</i><p>$y^1_i$: mi lenne az i. alany kimenete, ha kezelést kapna; $y^0_i$: mi lenne, ha nem kapna. Mindkettő létezik (gondolatban), de egy alanynál egyszerre csak az egyiket figyelhetjük meg: azt, amelyik a ténylegesen kapott kezeléshez tartozik. A másik a „kontrafaktuális” kimenet.</p></div>
  <div><b>Egyéni és átlagos hatás</b><i>ITE, ATE, ATET</i><p>Az egyéni hatás $\text{ITE}_i = y^1_i - y^0_i$. Az átlagos hatás (ATE) ennek átlaga a teljes sokaságban, a kezeltekre vonatkozó átlagos hatás (ATET) csak a kezeltek körében. Ha a hatás alanyonként különbözik (heterogén hatás), ezek eltérhetnek egymástól.</p></div>
  <div><b>Megfigyelési és kísérleti adat</b><i>observational vs experimental data</i><p>Kísérleti adatnál a kutató dönti el, ki kap kezelést (és ezt véletlenszerűen teszi). Megfigyelési adatnál a kezelés „magától” alakult: az alanyok vagy mások döntése szerint. A pénzügyi adatok szinte mindig megfigyelési adatok.</p></div>
  <div><b>Exogén és endogén variáció</b><i>exogenous, endogenous source of variation</i><p>Az okváltozó értékeinek eltérése a megfigyelések között különféle okokból fakad. Exogén az az ok, amely a potenciális kimenetekkel nem függ össze (például egy sorsolás); endogén az, amely igen (például ha a betegebbek kérnek kezelést). A hatás becsléséhez csak az exogén variációt szabad felhasználni.</p></div>
  <div><b>Véletlen hozzárendelés</b><i>random assignment</i><p>A kezelés független a potenciális kimenetektől: $(y^0, y^1) \perp x$. Ilyenkor a kezelt és a kontrollcsoport átlagosan ugyanolyan, csak a kezelésben különbözik. Nem feltétlenül jelent kockadobást: bármi, ami a potenciális kimenetekkel nem függ össze, ugyanezt éri el.</p></div>
  <div><b>Ceteris paribus</b><i>minden más változatlan</i><p>„Minden más változatlansága mellett”: az okozati hatás azt méri, mi változik y-ban, ha csak x változik. Megfigyelési adatnál ezt úgy közelítjük, hogy olyan megfigyeléseket hasonlítunk össze, amelyek a lényeges egyéb változókban (confounderekben) egyeznek.</p></div>
  <div><b>Okozati térkép</b><i>causal map, DAG</i><p>Ábra, amelyen a változók csomópontok, a nyilak pedig a feltételezett okozati kapcsolatok (A → B: A hat B-re). Nem az adatokból jön, hanem a mi feltevéseinket rögzíti; ebből látszik, mire kell kontrollálni és mire nem.</p></div>
  <div><b>Confounder (zavaró változó)</b><i>confounder</i><p>Az okváltozó endogén variációjának forrása: olyan változó, amely miatt x és y akkor is együtt mozog, ha x-nek nincs hatása y-ra. Megfigyelési adatnál ezekre kell kontrollálni (kondicionálni).</p></div>
  <div><b>Kontrollálás, kondicionálás</b><i>conditioning, controlling for</i><p>Az összehasonlítás csak azonos (vagy hasonló) z-értékű megfigyelések között: z-szerinti rétegekben, párosítással vagy a regresszióba z-t is beírva. Az „x hatása z-re kontrollálva” azt jelenti: x és y kapcsolata rögzített z mellett.</p></div>
  <div><b>Propensity score</b><i>kezelési valószínűség</i><p>$p(z) = P(x = 1 \mid z)$: annak a valószínűsége, hogy egy z jellemzőjű alany kezelést kap. Egyetlen számba sűríti mindazt, amire a párosításnál szükség van, ezért sok confounder esetén is használható.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A potenciális kimenetek gondolata Jerzy Neymantól származik (1923, mezőgazdasági kísérletek), a véletlen hozzárendelés módszertanát Ronald Fisher dolgozta ki (1935, „The Design of Experiments”). A megfigyelési adatokra is alkalmazható általános keretet Donald Rubin fogalmazta meg az 1970-es években; Paul Holland 1986-ban nevezte el ezt Rubin-féle okozati modellnek, és ő írta le „a kauzális következtetés alapproblémáját”: egy alanyon soha nem figyelhetjük meg mindkét potenciális kimenetet. Rosenbaum és Rubin 1983-ban vezette be a propensity score-t.</p>
<p>Párhuzamosan alakult ki Judea Pearl okozati gráfokra épülő megközelítése (1990-es évek), amelyből a confounderek, mechanizmusváltozók és ütközők (colliderek) pontos szabályai származnak. A közgazdaságtanban a „hitelességi forradalom” hozta előtérbe a természetes kísérleteket: David Card, Joshua Angrist és Guido Imbens 2021-ben kapott közgazdasági Nobel-emlékdíjat az okozati hatások megfigyelési adatokból való becsléséért. A fejezet fogalmai (okozati térkép, „bad conditioner”) Békés Gábor és Kézdi Gábor tankönyvét követik.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A hatás két potenciális kimenet különbsége</strong><p>Az okozati hatás nem két csoport különbsége, hanem ugyanannak az alanynak két lehetséges állapota közötti különbség. Ebből csak az egyik figyelhető meg, ezért a hatást mindig valamilyen összehasonlítással, feltevések mellett kell becsülni.</p></div>
  <div class="tile t2"><strong>A csoportkülönbség = hatás + szelekció</strong><p>A kezeltek és nem kezeltek különbsége a kezelés hatásán felül azt is tartalmazza, mennyire voltak eleve mások. Véletlen hozzárendelésnél a második tag nulla; megfigyelési adatnál nem.</p></div>
  <div class="tile t3"><strong>Nem minden kontroll jó kontroll</strong><p>A confounderekre kontrollálni kell, de az exogén forrásokra, a keresett mechanizmus változóira és a közös következményekre (colliderekre) nem. Az okozati térkép dönti el, melyik melyik, nem az adat.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Stabil egységhatás (SUTVA): egy alany kimenete csak a saját kezelésétől függ.</b> Ha az egyik alany kezelése a másik kimenetére is hat (például egy oltás a környezetet is védi, vagy egy hirdetésről a barátok is hallanak), akkor $y^0_i$ és $y^1_i$ nem jól definiált, mert függ attól, ki kapott még kezelést. Ez a „spillover” jelenség, amelyet a Kísérlettervezés fejezet részletez.</p>
<p><b>2. A kezelés egyféle, és a kimenet egyértelműen mérhető.</b> Ha a „kezelés” valójában különféle dózisokat vagy változatokat takar, $y^1$ sem egyetlen szám. A potenciális kimenetek modellje ezért pontosan definiált beavatkozást kíván; enélkül a becsült „hatás” különböző dolgok keveréke.</p>
<p><b>3. Feltételes függetlenség: a confounderek rögzítése mellett a kezelés véletlenszerű.</b> Megfigyelési adatnál ez a kulcsfeltevés: ha minden confoundert megmértünk és kontrolláltunk, a maradék variáció x-ben exogén. Ez nem ellenőrizhető az adatokból; az okozati térképpel és a terület ismeretével kell alátámasztani. Ha egy confounder kimarad, a becslés torzított.</p>
<p><b>4. Átfedés (közös tartomány): minden confounder-értéknél vannak kezelt és nem kezelt alanyok is.</b> Ha bizonyos jellemzőjű alanyok mindig (vagy soha) kapnak kezelést, náluk nincs kivel összehasonlítani őket. Ilyenkor a hatás csak modellfeltevésekkel (extrapolációval) becsülhető, vagy csak az átfedő részre.</p>
<p><b>5. A confounderek mérése pontos.</b> A confounderek gyakran látens változók, amelyeket csak tökéletlenül mérünk (például az „egészségi állapotot” néhány kérdéssel). Egy tökéletlen mérésre kontrollálva a torzítás csökken, de nem tűnik el teljesen.</p>
</div>
</section>

<section class="sec" id="c-po">
<h2><span class="num">1</span>A potenciális kimenetek modellje</h2>
<p>A modell elemei: alanyok ($i = 1, \dots, N$), egy bináris kezelés ($x_i \in \{0, 1\}$), és minden alanyhoz két potenciális kimenet, $y^0_i$ és $y^1_i$. A megfigyelt kimenet a ténylegesen kapott kezeléshez tartozó potenciális kimenet:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Megfigyelt kimenet</span>$$y_i = x_iy^1_i + (1 - x_i)y^0_i$$<p>A kauzális következtetés alapproblémája: $y^1_i$ és $y^0_i$ közül mindig csak az egyik ismert, ezért az egyéni hatás egyetlen alanyra sem számolható ki.</p></div>
  <div class="fcard"><span class="flabel">Egyéni és átlagos hatás</span>$$\text{ITE}_i = y^1_i - y^0_i, \qquad \text{ATE} = E\big(y^1 - y^0\big)$$<p>Az ATE egy sokaságra vonatkozik; mintában a minta átlagával becsüljük. Az egyéni hatás nem figyelhető meg, az átlagos viszont megfelelő feltételek mellett igen.</p></div>
  <div class="fcard"><span class="flabel">Részcsoportok hatásai</span>$$\text{ATET} = E\big(y^1 - y^0 \mid x = 1\big), \qquad \text{ATU} = E\big(y^1 - y^0 \mid x = 0\big)$$<p>Heterogén hatásnál ezek különbözhetnek: ha azok kapnak kezelést, akiknek az jobban használ, akkor ATET &gt; ATE. Az ATE a kettő súlyozott átlaga.</p></div>
</div>
<p>Kvantitatív okváltozónál (például a reklámköltés összege) ugyanez a logika: minden lehetséges x-értékhez tartozik egy potenciális kimenet, és a hatás egy x-változás következménye. A fejezet a bináris esetre koncentrál, mert ott a legtisztább.</p>

<h3>Mikor torzítatlan a csoportok különbsége?</h3>
<p>Az adatokból a kezeltek és a kontrollok átlagos kimenetét tudjuk összehasonlítani. Ez a különbség két részre bomlik:</p>
<div class="fcard">$$E(y \mid x = 1) - E(y \mid x = 0) = \underbrace{E(y^1 \mid x = 1) - E(y^0 \mid x = 1)}_{\text{ATET}} + \underbrace{E(y^0 \mid x = 1) - E(y^0 \mid x = 0)}_{\text{szelekciós torzítás}}$$<p>A középső két tagot (amelyek közül $E(y^0 \mid x = 1)$ nem figyelhető meg) hozzáadtuk és levontuk. A szelekciós torzítás azt méri, mennyire különbözne a két csoport kimenete akkor, ha egyikük sem kapna kezelést.</p></div>
<details class="derive"><summary>Elégséges feltétel: véletlen hozzárendelésnél a különbség az ATE torzítatlan becslése</summary>
<p><b>1. A feltétel.</b> Tegyük fel, hogy a kezelés független a potenciális kimenetektől: $(y^0, y^1) \perp x$. Ekkor $E(y^1 \mid x = 1) = E(y^1)$ és $E(y^0 \mid x = 0) = E(y^0)$, és ugyanez igaz fordított feltétellel is.</p>
<p><b>2. A szelekciós torzítás nulla.</b> $E(y^0 \mid x = 1) - E(y^0 \mid x = 0) = E(y^0) - E(y^0) = 0$.</p>
<p><b>3. ATET = ATE.</b> $E(y^1 - y^0 \mid x = 1) = E(y^1) - E(y^0) = \text{ATE}$.</p>
<p><b>4. Torzítatlanság a mintában.</b> A mintabeli különbség $\bar y_{x=1} - \bar y_{x=0}$; a kezeltek átlagának várható értéke $E(y^1 \mid x = 1) = E(y^1)$, a kontrolloké $E(y^0)$. A különbség várható értéke tehát $E(y^1) - E(y^0) = \text{ATE}$. (A SUTVA-feltevés kell ahhoz, hogy $y_i = x_iy^1_i + (1 - x_i)y^0_i$ valóban teljesüljön.)</p>
<p><b>5. Feltételes változat.</b> Ha a függetlenség csak a z confounderek rögzítése mellett teljesül, $(y^0, y^1) \perp x \mid z$, akkor a fenti érvelés minden z-rétegen belül működik, és az ATE a rétegbeli különbségek z eloszlása szerint súlyozott átlaga: $\text{ATE} = \sum_z P(z)\big(E(y \mid x = 1, z) - E(y \mid x = 0, z)\big)$. Ehhez minden rétegben kell kezelt és kontroll alany (átfedés).</p>
</details>
<div class="viz" id="viz-po"></div>
</section>

<section class="sec" id="c-terkep">
<h2><span class="num">2</span>Okozati térkép: confounderek és rossz kontrollváltozók</h2>
<p>A hatás becsléséhez két út van. <b>Kísérletnél</b> a kutató maga állítja elő x variációját (véletlenszerűen), így minden variáció exogén. <b>Megfigyelési adatnál</b> x variációjának több forrása van, ezek egy része endogén; ilyenkor kondicionálunk az endogén forrásokra, hogy csak az exogén variáció maradjon. A kettő között a <b>természetes kísérlet</b>: nincs kísérletező, de egy külső esemény (földrengés, törvényváltozás, sorsolás) úgy osztja ki a kezelést, mintha véletlen volna.</p>
<h3>A confounderek három típusa</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Közös ok</span>$$z \to x, \qquad z \to y$$<p>A leggyakoribb eset. Példa: a futás iránti érdeklődés miatt valaki futós oldalakat olvas (ezért látja a cipőhirdetést) és futócipőt is vesz. A hirdetés hatása nélkül is együtt járna a kettő.</p></div>
  <div class="fcard"><span class="flabel">2. Fordított okság mechanizmusa</span>$$y \to z \to x$$<p>A kimenet hat egy változóra, amely visszahat az okváltozóra. Példa: a gyengébb eredményű bankfiókok kapnak több marketingtámogatást; így a támogatás „együtt jár” a gyenge eredménnyel.</p></div>
  <div class="fcard"><span class="flabel">3. Nem kívánt mechanizmus</span>$$x \to z \to y$$<p>x ezen a csatornán is hat y-ra, de ezt nem akarjuk a hatásba számítani. Példa: ha a lakásárakat csak eladott lakásokon figyeljük meg, a beavatkozás az eladott lakások összetételét is megváltoztathatja.</p></div>
</div>
<p>A confounderek leggyakrabban <b>szelekcióból</b> erednek: az alanyok maguk döntenek a kezelésről (önszelekció), vagy mások döntenek róluk, és ez a döntés összefügg a kimenettel.</p>
<h3>Rossz kontrollváltozók (bad conditioners): amire nem szabad kontrollálni</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Exogén variációs forrás</span>$$z \to x \ \ (\text{és } z \not\to y)$$<p>Ha erre kontrollálunk, éppen a „jó”, véletlenszerű variációt vesszük el. Torzítást nem okoz, de a becslés pontatlanabb lesz (nagyobb standard hiba).</p></div>
  <div class="fcard"><span class="flabel">2. A keresett mechanizmus változója</span>$$x \to m \to y$$<p>Ha a teljes hatásra vagyunk kíváncsiak, a közvetítő változóra kontrollálva a hatás egy részét eltüntetjük. Példa: a hirdetés hatásánál nem kontrollálunk arra, hogy a vásárló észrevette-e a hirdetést.</p></div>
  <div class="fcard"><span class="flabel">3. Közös következmény (collider)</span>$$x \to c \leftarrow y$$<p>Ha x és y is hat c-re, akkor c-re kontrollálva hamis kapcsolat keletkezik x és y között. Példa: ha csak a sikeres (túlélő) vállalatokat vizsgáljuk, a túlélés a collider.</p></div>
</div>
<p>A confounderek a gondolkodásunkban látens változók; az adatban gyakran csak tökéletlen mérésük van meg, vagy egyáltalán nincs. Ha egy confounder kimarad, a becslés <b>kihagyott változó miatti torzítást</b> tartalmaz. Előfordul, hogy ugyanaz a változó egyszerre confounder és rossz kontroll is (például egy elégedettségi mutató, amelyre x és y is hat, de ami x-re is hat); ilyenkor mindkét becslést érdemes elvégezni, és ha közel vannak egymáshoz, a következtetés megbízhatóbb.</p>
<div class="viz" id="viz-dag"></div>
</section>

<section class="sec" id="c-ovb">
<h2><span class="num">3</span>Kihagyott változó torzítása</h2>
<p>Tegyük fel, hogy a „valódi” modell $y = \beta_0 + \beta_1x + \beta_2z + \varepsilon$, de z-t kihagyjuk, és csak y-t regresszáljuk x-re. A rövid regresszió együtthatója nem $\beta_1$-et, hanem $\beta_1$ és z hatásának egy keverékét becsüli.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A torzítás képlete</span>$$\text{plim}\,\hat b_{\text{rövid}} = \beta_1 + \beta_2\delta, \qquad \delta = \frac{\mathrm{Cov}(x, z)}{\mathrm{Var}(x)}$$<p>δ a z-nek x-re vett regressziójának meredeksége. A torzítás akkor nulla, ha z nem hat y-ra ($\beta_2 = 0$), vagy ha z nem függ össze x-szel ($\delta = 0$).</p></div>
  <div class="fcard"><span class="flabel">A torzítás iránya</span>$$\mathrm{sgn}(\text{torzítás}) = \mathrm{sgn}(\beta_2)\cdot\mathrm{sgn}(\delta)$$<p>Ha z pozitívan hat y-ra és pozitívan korrelál x-szel, a rövid regresszió túlbecsül. Ha az egyik negatív, alulbecsül. Ez akkor is hasznos, ha z-t nem tudjuk mérni: a torzítás irányára következtethetünk.</p></div>
  <div class="fcard"><span class="flabel">Mintabeli azonosság</span>$$\hat b_{\text{rövid}} = \hat b_1 + \hat b_2\hat\delta$$<p>Az OLS algebrája miatt ez a mintában is pontosan teljesül: a rövid és a hosszú regresszió x-együtthatója között a különbség a hosszú regresszió z-együtthatója szorozva z x-re vett regressziós meredekségével.</p></div>
</div>
<details class="derive"><summary>Levezetés</summary>
<p><b>1.</b> A rövid regresszió meredeksége $\hat b_{\text{rövid}} = \widehat{\mathrm{Cov}}(x, y)/\widehat{\mathrm{Var}}(x)$.</p>
<p><b>2.</b> Behelyettesítve $y = \beta_0 + \beta_1x + \beta_2z + \varepsilon$-t: $\mathrm{Cov}(x, y) = \beta_1\mathrm{Var}(x) + \beta_2\mathrm{Cov}(x, z) + \mathrm{Cov}(x, \varepsilon)$.</p>
<p><b>3.</b> Ha $\mathrm{Cov}(x, \varepsilon) = 0$ (a valódi modellben x exogén), akkor osztva $\mathrm{Var}(x)$-szel: $\text{plim}\,\hat b_{\text{rövid}} = \beta_1 + \beta_2\,\mathrm{Cov}(x, z)/\mathrm{Var}(x) = \beta_1 + \beta_2\delta$.</p>
<p><b>4. Mintabeli változat.</b> A hosszú regresszió reziduumára $y = \hat b_0 + \hat b_1x + \hat b_2z + e$, ahol e korrelálatlan x-szel. Ugyanezt a lépést a mintabeli kovarianciákkal elvégezve kapjuk a pontos azonosságot $\hat b_{\text{rövid}} = \hat b_1 + \hat b_2\hat\delta$.</p>
</details>
<p>A szemináriumi feladat ugyanezt a kérdést teszi fel: ha egy regresszióból elhagyunk egy változót, miért és mennyivel változik x együtthatója? A válasz mindig a fenti képlet; és hogy melyik egyenlet a „helyes”, azt nem az illeszkedés, hanem az okozati térkép dönti el (a confoundert bent kell hagyni, a rossz kontrollt ki kell hagyni).</p>
<div class="viz" id="viz-ovb"></div>
</section>

<section class="sec" id="c-modszerek">
<h2><span class="num">4</span>A confounderek kiszűrésének módszerei</h2>
<p>Ha a confounderek mérve vannak, és a feltételes függetlenség teljesül, a torzítás többféleképpen szűrhető ki. Mindegyik ugyanazt az elvet valósítja meg: csak hasonló z-jű alanyokat hasonlítunk össze.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pontos (perfect) párosítás</span>$$\widehat{\text{ATE}} = \sum_c\frac{n_c}{N}\big(\bar y_{c,1} - \bar y_{c,0}\big)$$<p>A c cellák a confounderek összes értékkombinációi. Pontos, de a cellák száma a változók számával exponenciálisan nő (dimenzió átka), és folytonos változóknál szinte minden cellában egyetlen megfigyelés van.</p></div>
  <div class="fcard"><span class="flabel">Imperfekt párosítás</span>$$z \mapsto \text{kategóriák (pl. kor: 2, jövedelem: 3, nem: 2)}$$<p>Durvább kategóriákat képzünk (2 · 3 · 2 = 12 cella). A cellán belül maradhat némi különbség a csoportok között, ezért a torzítás csökken, de nem feltétlenül tűnik el.</p></div>
  <div class="fcard"><span class="flabel">Regresszió kontrollváltozókkal</span>$$y = b_0 + b_1x + \gamma^Tz + e$$<p>A párosítás helyett egy függvényformát teszünk fel. Sok változóval is működik, de ha a valódi kapcsolat nem lineáris, vagy a hatás heterogén, maradhat torzítás.</p></div>
  <div class="fcard"><span class="flabel">Propensity score (Rosenbaum–Rubin)</span>$$(y^0, y^1) \perp x \mid z \ \Rightarrow\ (y^0, y^1) \perp x \mid p(z)$$<p>Elég az egydimenziós $p(z) = P(x = 1 \mid z)$ szerint párosítani vagy rétegezni. A p(z)-t jellemzően logisztikus regresszióval becsüljük.</p></div>
  <div class="fcard"><span class="flabel">Inverz valószínűség súlyozás (IPW)</span>$$E(y^1) = E\Big(\frac{xy}{p(z)}\Big), \quad E(y^0) = E\Big(\frac{(1 - x)y}{1 - p(z)}\Big)$$<p>A ritkán kezelt típusú kezelt alanyok nagy súlyt kapnak, így a súlyozott kezelt csoport összetétele a teljes sokaságét utánozza.</p></div>
</div>
<h3>Hogyan épül fel egy okozati elemzés?</h3>
<ol class="steps">
  <li><span class="who">Kérdés</span><b>A beavatkozás és a kimenet pontos definíciója.</b> Mi a kezelés, kik az alanyok, mi a kimenet, milyen időtávon? Melyik hatás érdekel: ATE, ATET, vagy egy részcsoport hatása?</li>
  <li><span class="who">Térkép</span><b>Okozati térkép rajzolása.</b> Minden olyan (akár nem mért) változó, amely x-re vagy y-ra hat. Ebből olvasható le, melyek a confounderek és melyek a rossz kontrollok.</li>
  <li><span class="who">Adat</span><b>A confounderek mérése.</b> Megnézzük, melyik latens változónak van megfigyelt megfelelője, és mennyire pontos a mérése. Ami hiányzik, arra a kihagyott változó képlete alapján a torzítás irányát becsüljük.</li>
  <li><span class="who">Átfedés</span><b>Kovariáns-egyensúly és közös tartomány.</b> Összevetjük a két csoport összetételét (életkor, nem, jövedelem), és a propensity score eloszlását: van-e mindenütt átfedés.</li>
  <li><span class="who">Becslés</span><b>Több módszer.</b> Rétegzés vagy párosítás, regresszió, propensity score. Ha a különböző módszerek hasonló eredményt adnak, az erősíti a következtetést.</li>
  <li><span class="who">Kritika</span><b>Érzékenységvizsgálat.</b> Mennyire változna az eredmény, ha egy nem mért confounder is létezne? A belső érvényesség (helyes-e a hatás ebben a mintában) mellett a külső érvényességet is mérlegeljük: igaz-e más sokaságra is.</li>
</ol>
<div class="viz" id="viz-match"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">5</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Ha a kezeltek gyakrabban gyógyulnak, a kezelés hatásos.</b><p class="ok">✓ A különbség = ATET + szelekciós torzítás. Ha a kezelést eleve jobb esélyű alanyok kapták, a különbség hatás nélkül is pozitív lehet.</p></div>
  <div class="bad"><b>✗ Az egyéni hatás megbecsülhető, ha elég sok adatunk van.</b><p class="ok">✓ Egy alanynál a két potenciális kimenetből mindig csak az egyik figyelhető meg. Az átlagos hatás becsülhető, az egyéni csak további (erős) feltevésekkel.</p></div>
  <div class="bad"><b>✗ Minél több változóra kontrollálunk, annál jobb.</b><p class="ok">✓ A mechanizmusváltozókra és a colliderekre kontrollálva torzítást hozunk létre, az exogén forrásokra kontrollálva pontosságot veszítünk. Az okozati térkép alapján kell választani.</p></div>
  <div class="bad"><b>✗ Ha egy kihagyott változó korrelál x-szel, mindenképp torzít.</b><p class="ok">✓ Csak akkor, ha y-ra is hat ($\beta_2 \ne 0$). A torzítás $\beta_2\delta$: mindkét tényezőnek nem nullának kell lennie.</p></div>
  <div class="bad"><b>✗ Véletlen hozzárendelés = a kezelést kockadobással osztják ki.</b><p class="ok">✓ A feltétel a potenciális kimenetektől való függetlenség. Ezt kockadobás biztosítja, de egy természetes kísérlet is teljesítheti, a kockadobás viszont önmagában nem elég, ha például a résztvevők utólag maguk választanak.</p></div>
  <div class="bad"><b>✗ Az ATE és az ATET ugyanaz.</b><p class="ok">✓ Csak homogén hatásnál, vagy ha a hozzárendelés véletlen. Ha azok választják a kezelést, akiknek jobban használ, ATET &gt; ATE.</p></div>
  <div class="bad"><b>✗ A propensity score megoldja a nem mért confounderek problémáját.</b><p class="ok">✓ A propensity score csak a beletett (mért) változókat egyensúlyozza ki. A nem mért confounderek torzítása megmarad, ugyanúgy, mint a regressziónál.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">6</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Mik a potenciális kimenetek modelljének elemei és feltevései? Mi az elégséges feltétel az ATE torzítatlan becslésére?</summary>
<div class="ans">Elemek: alanyok, kezelés (x), kimenet (y), két potenciális kimenet ($y^0$, $y^1$), egyéni hatás ($y^1 - y^0$), átlagos hatások (ATE, ATET). Feltevések: SUTVA (az alany kimenete csak a saját kezelésétől függ, a kezelés egyértelmű), a megfigyelt kimenet $y = xy^1 + (1 - x)y^0$. Elégséges feltétel: véletlen hozzárendelés, $(y^0, y^1) \perp x$; ekkor a kezeltek és a kontrollok átlagának különbsége az ATE torzítatlan becslése.</div></details>
<details><summary>Bontsd fel a kezeltek és nem kezeltek átlagos kimenetének különbségét!</summary>
<div class="ans">$E(y \mid x = 1) - E(y \mid x = 0) = \text{ATET} + \big(E(y^0 \mid x = 1) - E(y^0 \mid x = 0)\big)$. Az első tag a kezeltekre vonatkozó hatás, a második a szelekciós torzítás.</div></details>
<details><summary>Sorold fel a confounderek típusait egy-egy példával!</summary>
<div class="ans">Közös ok (z hat x-re és y-ra: a futás iránti érdeklődés a hirdetés látására és a cipővásárlásra), fordított okság mechanizmusa (y hat z-re, z hat x-re: a gyenge fiók több támogatást kap), nem kívánt mechanizmus (x hat z-re, z hat y-ra, de ezt a csatornát nem akarjuk beszámítani).</div></details>
<details><summary>Melyek a rossz kontrollváltozók (bad conditioners)?</summary>
<div class="ans">Az okváltozó exogén variációs forrása (pontosságot veszítünk), a keresett mechanizmus közvetítő változója (a hatás egy részét kivesszük), és x és y közös következménye, a collider (hamis kapcsolatot hozunk létre).</div></details>
<details><summary>Egy vizsgálatban a fizetés és a továbbképzés kapcsolatát nézik; a vállalat mérete hat a továbbképzésre és a fizetésre is. Mi ez, és mit tegyünk vele?</summary>
<div class="ans">Közös ok típusú confounder. Kontrollálni kell rá (rétegzés vállalatméret szerint, vagy a regresszióba beírva), különben a nagy vállalatok magasabb fizetése a továbbképzés hatásának látszik.</div></details>
<details><summary>Mi a kihagyott változó torzításának képlete, és mikor nulla?</summary>
<div class="ans">$\text{plim}\,\hat b_{\text{rövid}} = \beta_1 + \beta_2\,\mathrm{Cov}(x, z)/\mathrm{Var}(x)$. Nulla, ha a kihagyott z nem hat y-ra ($\beta_2 = 0$), vagy ha nem korrelál x-szel. A torzítás előjele $\beta_2$ és $\mathrm{Cov}(x, z)$ előjelének szorzata.</div></details>
<details><summary>Mi a különbség a pontos és az imperfekt párosítás között? Miért nehéz a pontos párosítás?</summary>
<div class="ans">Pontos párosításnál a confounderek minden értékkombinációja külön cella; imperfekt párosításnál durvább kategóriákat képzünk. A pontos párosításnál a cellák száma a változók számával szorzódik (például 2 nem × 51 életkor × folytonos jövedelem), így a cellák nagy részében nincs kezelt és kontroll alany is; imperfekt párosításnál a cellán belüli maradék különbségek torzíthatnak.</div></details>
<details><summary>Mi a propensity score, és miért elég rá párosítani?</summary>
<div class="ans">$p(z) = P(x = 1 \mid z)$, a kezelés valószínűsége a confounderek ismeretében. Rosenbaum és Rubin tétele szerint ha a kezelés a z-re kondicionálva független a potenciális kimenetektől, akkor p(z)-re kondicionálva is az. Így a sokdimenziós párosítás helyett egyetlen szám szerint lehet párosítani vagy rétegezni.</div></details>
</div>
</section>
`;


  // ---------- 1. Potenciális kimenetek: ITE, ATE, ATET, szelekciós torzítás ----------
  function vizPO(root) {
    const f = frame(root, 'Potenciális kimenetek: mit mérünk, és mit szeretnénk mérni?', '2000 szimulált beteg. Mindenkinek két potenciális kimenete van: y⁰ (gyógyul-e kezelés nélkül) és y¹ (gyógyul-e kezeléssel). A nők kezelés nélkül is gyakrabban gyógyulnak (55% a férfiak 30%-ával szemben). A szelekció csúszkával állítható, mennyivel gyakrabban kapnak kezelést a nők. Bal oldalon az első 10 alany (a halványan szedett érték a valóságban nem figyelhető meg), jobb oldalon a valódi és a becsült átlagos hatások.');
    const sS = slider(f.ctr, { label: 'szelekció: P(kezelés | nő) − P(kezelés | férfi)', min: 0, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'átlagos hatás τ (gyógyulási esély változása)', min: -0.2, max: 0.4, step: 0.05, value: 0.1, format: n2 }, upd);
    const sH = slider(f.ctr, { label: 'heterogenitás h (férfiaknál τ + h, nőknél τ − h)', min: 0, max: 0.2, step: 0.05, value: 0.05, format: n2 }, upd);
    const [Lp, Rp] = twin(f); const N = 2000, g = rng(1923);
    const P = Array.from({ length: N }, () => ({ fem: g() < 0.5 ? 1 : 0, u0: g(), u1: g(), ux: g() }));
    const cl = v => Math.max(0.01, Math.min(0.99, v));
    function upd() {
      const sel = sS.value, tau = sT.value, h = sH.value;
      const D = P.map(p => { const p0 = p.fem ? 0.55 : 0.3, p1 = cl(p0 + tau + (p.fem ? -h : h)), px = p.fem ? 0.5 + sel / 2 : 0.5 - sel / 2;
        const y0 = p.u0 < p0 ? 1 : 0, y1 = p.u1 < p1 ? 1 : 0, x = p.ux < px ? 1 : 0; return { fem: p.fem, y0, y1, x, y: x ? y1 : y0 }; });
      const avg = (arr, fn) => arr.length ? arr.reduce((s, d) => s + fn(d), 0) / arr.length : NaN;
      const T = D.filter(d => d.x), C = D.filter(d => !d.x);
      const ATE = avg(D, d => d.y1 - d.y0), ATET = avg(T, d => d.y1 - d.y0), ATU = avg(C, d => d.y1 - d.y0);
      const naive = avg(T, d => d.y) - avg(C, d => d.y), selB = avg(T, d => d.y0) - avg(C, d => d.y0);
      const strat = [1, 0].map(s => { const G = D.filter(d => d.fem === s), t = G.filter(d => d.x), c = G.filter(d => !d.x); return { n: G.length, nt: t.length, nc: c.length, d: avg(t, d => d.y) - avg(c, d => d.y) }; });
      const est = strat.every(s => s.nt && s.nc) ? strat.reduce((s, r) => s + r.n * r.d, 0) / N : NaN;
      const rows = D.slice(0, 10).map((d, i) => {
        const c0 = d.x ? 'style="opacity:.35"' : 'style="font-weight:700"', c1 = d.x ? 'style="font-weight:700"' : 'style="opacity:.35"';
        return `<tr><td>${i + 1}.</td><td>${d.fem ? 'nő' : 'férfi'}</td><td>${d.x ? 'kezelt' : 'kontroll'}</td><td ${c0}>${d.y0}</td><td ${c1}>${d.y1}</td><td style="opacity:.6">${d.y1 - d.y0 > 0 ? '+1' : d.y1 - d.y0}</td><td><b>${d.y}</b></td></tr>`; }).join('');
      Lp.innerHTML = `<div style="font-size:13px;color:var(--text-secondary);margin:4px 0 6px">Az első 10 alany (félkövér: megfigyelt, halvány: nem megfigyelhető)</div><table class="t" style="font-size:13px"><thead><tr><th>alany</th><th>nem</th><th>x</th><th>y⁰</th><th>y¹</th><th>ITE</th><th>y</th></tr></thead><tbody>${rows}</tbody></table>`;
      const mx = Math.max(...[ATE, ATET, ATU, naive, est, selB].filter(isFinite).map(Math.abs), 0.05);
      const sgn = v => (v < 0 ? '−' : '+') + n3(Math.abs(v));
      Rp.innerHTML = hbarsHTML('Valódi átlagos hatások (csak a szimulációban ismertek)', [['ATE', Math.abs(ATE), C4, sgn(ATE)], ['ATET (kezeltek)', Math.abs(ATET), C3, sgn(ATET)], ['ATU (nem kezeltek)', Math.abs(ATU), MUTED, sgn(ATU)]], mx)
        + hbarsHTML('Az adatokból számolható becslések', [['naiv különbség', Math.abs(naive), C2, sgn(naive)], ['nemek szerint rétegezve', Math.abs(est), C1, isFinite(est) ? sgn(est) : '–']], mx)
        + hbarsHTML('Szelekciós torzítás: E(y⁰ | x = 1) − E(y⁰ | x = 0)', [['torzítás', Math.abs(selB), C2, sgn(selB)]], mx);
      f.out.innerHTML = `<span>ATE: <b>${sgn(ATE)}</b></span><span>naiv becslés: <b>${sgn(naive)}</b></span><span>rétegzett becslés: <b>${isFinite(est) ? sgn(est) : '–'}</b></span><span>kezeltek aránya: <b>${n0(100 * T.length / N)}%</b></span>`;
      const d1 = D[0];
      explain(f.calc, null, [
        [`Minden alanynak két potenciális kimenete van, de csak az egyiket látjuk. Az 1. alany ${d1.fem ? 'nő' : 'férfi'}, ${d1.x ? 'kezelt' : 'nem kezelt'}; az egyéni hatása (ITE) a két potenciális kimenet különbsége, a megfigyelt kimenet pedig az, amelyik a tényleges kezeléshez tartozik:`, String.raw`\text{ITE}_1 = y^1_1 - y^0_1 = ${d1.y1} - ${d1.y0} = ${d1.y1 - d1.y0}, \qquad y_1 = x_1y^1_1 + (1 - x_1)y^0_1 = ${d1.y}`],
        ['Az átlagos hatások az egyéni hatások átlagai: mindenkire (ATE), a kezeltekre (ATET) és a nem kezeltekre (ATU). Mivel a hatás nemenként más, és a kezeltek között több a nő, a három szám eltér:', String.raw`\text{ATE} = \frac{1}{N}\sum_i(y^1_i - y^0_i) = ${F(ATE, 3)}, \quad \text{ATET} = ${F(ATET, 3)}, \quad \text{ATU} = ${F(ATU, 3)}`],
        [`A megfigyelt adatokból a kezeltek és a kontrollcsoport gyógyulási arányát tudjuk összevetni (${T.length} kezelt, ${C.length} kontroll):`, String.raw`\bar y_{x=1} - \bar y_{x=0} = ${F(avg(T, d => d.y), 3)} - ${F(avg(C, d => d.y), 3)} = ${F(naive, 3)}`],
        ['Ez a naiv különbség pontosan két részre bomlik: a kezeltekre vonatkozó hatásra és a szelekciós torzításra. A torzítás azt méri, mennyire különbözne a két csoport akkor is, ha senki sem kapna kezelést:', String.raw`\underbrace{${F(naive, 3)}}_{\text{naiv}} = \underbrace{${F(ATET, 3)}}_{\text{ATET}} + \underbrace{${sg(selB, 3)}}_{E(y^0 \mid x = 1) - E(y^0 \mid x = 0)}`],
        [isFinite(est) ? `A nem itt az egyetlen confounder, ezért nemenként összehasonlítva (rétegzés) a kezelés véletlenszerű. A két rétegbeli különbséget a rétegek méretével súlyozzuk.${Math.min(strat[0].nc, strat[1].nt) < 150 ? ` Erős szelekciónál gyenge az átfedés: a nők közül csak ${strat[0].nc} nem kezelt, a férfiak közül csak ${strat[1].nt} kezelt alany van, ezért a rétegzett becslés torzítatlan ugyan, de zajos (itt kb. ±${n2(2 * Math.sqrt(0.25 * (strat[0].n ** 2 * (1 / strat[0].nt + 1 / strat[0].nc) + strat[1].n ** 2 * (1 / strat[1].nt + 1 / strat[1].nc))) / N)} a két standard hiba).` : ''}` : 'A rétegzéshez minden rétegben kell kezelt és kontroll alany is; ezen a beállításon az egyik rétegből hiányzik az egyik csoport (hiányzó átfedés).', isFinite(est) ? String.raw`\widehat{\text{ATE}} = \frac{${strat[0].n}}{${N}}\cdot ${sg(strat[0].d, 3)} + \frac{${strat[1].n}}{${N}}\cdot ${sg(strat[1].d, 3)} = ${F(est, 3)}` : String.raw`\text{átfedés nincs}`],
        [sel === 0 ? 'A szelekció most 0: a kezelés mindenkinél ugyanakkora valószínűséggel jár, vagyis véletlen hozzárendelés. Ekkor a szelekciós torzítás csak a mintavételi zaj, és a naiv különbség is torzítatlan becslése az ATE-nek.' : 'Állítsd a szelekciót 0-ra: véletlen hozzárendelésnél a két csoport potenciális kimenetei azonos eloszlásúak, a szelekciós torzítás eltűnik (csak mintavételi zaj marad), és ATET = ATE, így a naiv különbség is torzítatlan.', String.raw`(y^0, y^1) \perp x \ \Rightarrow\ E(y \mid x = 1) - E(y \mid x = 0) = E(y^1) - E(y^0) = \text{ATE}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Okozati térkép: confounderek és rossz kontrollváltozók ----------
  const SCEN = {
    cc: { name: 'közös ok', good: true, z: 'z: közös ok', zsub: 'confounder', target: 'b',
      edges: [['z', 'x', 'c2'], ['z', 'y', 'c2'], ['x', 'y', 'c1']], zy: 40,
      text: 'z hat x-re és y-ra is (például a vásárlói érdeklődés a hirdetés látására és a vásárlásra). Ha nem kontrollálunk rá, x és y akkor is együtt mozog, ha x-nek nincs hatása. z-re kontrollálni kell.' },
    rev: { name: 'fordított okság', good: true, z: 'z: közvetítő', zsub: 'y hat rá, ő hat x-re', target: 'b',
      edges: [['y', 'z', 'c2'], ['z', 'x', 'c2'], ['x', 'y', 'c1']], zy: 40,
      text: 'y saját (x-től független) része hat z-re, z pedig x-re: a fordított okság mechanizmusa. Ez is confounder, kontrollálni kell rá.' },
    unw: { name: 'nem kívánt mechanizmus', good: true, z: 'z: nem kívánt csatorna', zsub: 'x hat rá, ő hat y-ra', target: 'b',
      edges: [['x', 'z', 'c2'], ['z', 'y', 'c2'], ['x', 'y', 'c1']], zy: 40,
      text: 'x z-n keresztül is hat y-ra, de ezt a csatornát nem akarjuk a hatásba számítani (például a minta összetételének változása). A keresett hatás a közvetlen hatás, ezért z-re kontrollálunk.' },
    exo: { name: 'exogén forrás', good: false, z: 'z: exogén forrás', zsub: 'csak x-re hat', target: 'b',
      edges: [['z', 'x', 'c4'], ['x', 'y', 'c1']], zy: 40,
      text: 'z csak x-en keresztül kapcsolódik y-hoz: x exogén variációjának forrása. Kontrollálni rá nem okoz torzítást, de elveszi x variációjának egy részét, ezért a becslés pontatlanabb lesz.' },
    mech: { name: 'keresett mechanizmus', good: false, z: 'm: mechanizmus', zsub: 'a hatás része', target: 'tot',
      edges: [['x', 'z', 'c1'], ['z', 'y', 'c1'], ['x', 'y', 'c1']], zy: 40,
      text: 'x részben m-en keresztül hat y-ra, és a teljes hatásra vagyunk kíváncsiak. Ha m-re kontrollálunk, kivesszük a hatás egy részét: a becslés csak a közvetlen hatást méri.' },
    col: { name: 'ütköző (collider)', good: false, z: 'c: közös következmény', zsub: 'x és y is hat rá', target: 'b',
      edges: [['x', 'z', 'c4'], ['y', 'z', 'c4'], ['x', 'y', 'c1']], zy: 245,
      text: 'x és y is hat c-re. Ha c-re kontrollálunk (például csak a magas c-jű megfigyeléseket nézzük), x és y között hamis kapcsolat keletkezik: adott c mellett a nagy x-hez kisebb y tartozik.' },
  };
  function vizDag(root) {
    const f = frame(root, 'Okozati térkép: kontrolláljunk-e z-re?', 'Hat tipikus helyzet. Mindegyikben x hatását keressük y-ra; z egy harmadik változó. 1000 elemű szimulált mintán két regressziót futtatunk: y ~ x (z nélkül) és y ~ x + z. A sávok a keresett hatást és a két becslést mutatják (±1,96 standard hibával).');
    let cur = 'cc'; const keys = Object.keys(SCEN);
    const allBtn = buttons(f, keys.slice(0, 3).map(k => [SCEN[k].name, () => { cur = k; upd(); }])).concat(buttons(f, keys.slice(3).map(k => [SCEN[k].name, () => { cur = k; upd(); }])));
    const mark = () => allBtn.forEach((b, i) => b.classList.toggle('on', keys[i] === cur));
    const sB = slider(f.ctr, { label: 'x valódi hatása β', min: 0, max: 1, step: 0.1, value: 0.5, format: n1 }, upd);
    const sG = slider(f.ctr, { label: 'a z-hez kapcsolódó nyilak erőssége γ', min: 0, max: 1.5, step: 0.1, value: 1, format: n1 }, upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      mark();
      const S = SCEN[cur], b = sB.value, gm = sG.value, n = 1000, g = rng(500 + seed * 37), X = [], Y = [], Z = [];
      for (let i = 0; i < n; i++) {
        const e1 = normal(g), e2 = normal(g), e3 = normal(g); let x, y, z;
        if (cur === 'cc') { z = e3; x = gm * z + e1; y = b * x + gm * z + e2; }
        else if (cur === 'rev') { const u = e2; z = gm * u + e3; x = gm * z + e1; y = b * x + u; }
        else if (cur === 'unw') { x = e1; z = gm * x + e3; y = b * x + gm * z + e2; }
        else if (cur === 'exo') { z = e3; x = gm * z + e1; y = b * x + e2; }
        else if (cur === 'mech') { x = e1; z = gm * x + e3; y = b * x + gm * z + e2; }
        else { x = e1; y = b * x + e2; z = gm * x + gm * y + e3; }
        X.push(x); Y.push(y); Z.push(z);
      }
      const r1 = ols(X.map(v => [v]), Y), r2 = ols(X.map((v, i) => [v, Z[i]]), Y);
      const tgt = S.target === 'tot' ? b + gm * gm : b;
      const nodes = { x: party(75, 140, 'x', 'ok (kezelés)', 'me', 120), y: party(395, 140, 'y', 'kimenet', 'cp', 120), z: party(235, S.zy, S.z.split(':')[0], S.z.split(': ')[1], 'bank', 170) };
      dag(Lp, { w: 470, h: 285, minScale: 0.7, aria: 'Okozati térkép', nodes, edges: S.edges.map(([a, c, col]) => ({ from: a, to: c, color: col, label: a === 'x' && c === 'y' ? (S.target === 'tot' ? 'közvetlen β' : 'β ?') : 'γ', lane: 0 })), caption: S.text });
      const e1 = r1.b[1], e2 = r2.b[1], mx = Math.max(Math.abs(tgt), Math.abs(e1) + 1.96 * r1.se[1], Math.abs(e2) + 1.96 * r2.se[1], 0.2);
      const sgn = v => (v < 0 ? '−' : '') + n2(Math.abs(v));
      const ok = v => Math.abs(v - tgt) < 2.5 * Math.max(r1.se[1], r2.se[1]);
      Rp.innerHTML = hbarsHTML('Keresett és becsült hatás', [[S.target === 'tot' ? 'keresett (teljes) hatás' : 'keresett hatás', Math.abs(tgt), C4, sgn(tgt)], ['becslés z nélkül', Math.abs(e1), ok(e1) ? C1 : C2, `${sgn(e1)} ± ${n2(1.96 * r1.se[1])}`], ['becslés z-vel', Math.abs(e2), ok(e2) ? C1 : C2, `${sgn(e2)} ± ${n2(1.96 * r2.se[1])}`]], mx)
        + `<p style="font-size:13px;color:var(--text-secondary);margin-top:10px">${S.good ? '<b>Helyes döntés:</b> z-re kontrollálni kell (confounder).' : '<b>Helyes döntés:</b> z-re nem szabad kontrollálni (rossz kontrollváltozó).'} Kék sáv: a becslés összhangban van a keresett hatással; rózsaszín: torzított.</p>`;
      f.out.innerHTML = `<span>keresett: <b>${sgn(tgt)}</b></span><span>z nélkül: <b>${sgn(e1)}</b> (SE ${n3(r1.se[1])})</span><span>z-vel: <b>${sgn(e2)}</b> (SE ${n3(r2.se[1])})</span>`;
      const steps = [
        ['A két becslés: az egyszerű regresszió x együtthatója, illetve a z-t is tartalmazó többváltozós regresszióé. A többváltozós együttható azt méri, hogyan változik y x-szel, ha z rögzített:', String.raw`y = a + b_1x + e: \ \hat b_1 = ${F(e1, 3)}, \qquad y = a + b_1x + b_2z + e: \ \hat b_1 = ${F(e2, 3)}, \ \hat b_2 = ${F(r2.b[2], 3)}`],
      ];
      if (cur === 'cc') steps.push(['Közös oknál a z nélküli regresszió a z-n átmenő „hátsó ajtós” utat is méri. Elméletben x = γz + e₁ miatt Cov(x, z) = γ, Var(x) = γ² + 1, így a torzítás:', String.raw`\text{plim}\,\hat b_1 = \beta + \gamma\cdot\frac{\gamma}{\gamma^2 + 1} = ${F(b, 2)} + \frac{${F(gm * gm, 2)}}{${F(gm * gm + 1, 2)}} = ${F(b + gm * gm / (gm * gm + 1), 3)}`]);
      if (cur === 'rev') steps.push(['Itt y saját sokkja (u) z-n keresztül visszahat x-re, ezért x és u korrelált. z rögzítésével ez az út lezárul. Elméletben a z nélküli becslés határértéke:', String.raw`\text{plim}\,\hat b_1 = \beta + \frac{\mathrm{Cov}(x, u)}{\mathrm{Var}(x)} = ${F(b, 2)} + \frac{\gamma^2}{\gamma^2(\gamma^2 + 1) + 1} = ${F(b + gm * gm / (gm * gm * (gm * gm + 1) + 1), 3)}`]);
      if (cur === 'unw') steps.push(['A z nélküli regresszió a teljes hatást méri: a közvetlen hatást és a nem kívánt z-csatornát (γ · γ). Mivel csak a közvetlen hatás kell, z-re kontrollálunk:', String.raw`\text{teljes} = \beta + \gamma^2 = ${F(b, 2)} + ${F(gm * gm, 2)} = ${F(b + gm * gm, 2)}, \qquad \text{közvetlen} = \beta = ${F(b, 2)}`]);
      if (cur === 'exo') steps.push(['Exogén forrásnál mindkét becslés torzítatlan, de z-vel a standard hiba nagyobb, mert x-nek csak a z-től független része (e₁) marad a becsléshez. A standard hibák aránya elméletben:', String.raw`\frac{\mathrm{SE}(\hat b_1 \mid z)}{\mathrm{SE}(\hat b_1)} \approx \sqrt{\frac{\mathrm{Var}(x)}{\mathrm{Var}(x \mid z)}} = \sqrt{\gamma^2 + 1} = ${F(Math.sqrt(gm * gm + 1), 3)}, \qquad \text{mért: } ${F(r2.se[1] / r1.se[1], 3)}`]);
      if (cur === 'mech') steps.push(['A keresett hatás a teljes hatás, amely a közvetlen részből és az m-en átmenő részből áll. m-re kontrollálva csak a közvetlen rész marad:', String.raw`\text{teljes} = \beta + \gamma\cdot\gamma = ${F(b, 2)} + ${F(gm * gm, 2)} = ${F(b + gm * gm, 2)}, \qquad \hat b_1(\text{m-mel}) \approx \beta = ${F(b, 2)}`]);
      if (cur === 'col') steps.push(['Collidernél z nélkül nincs torzítás. Ha c-t rögzítjük, x és y összefügg: adott c mellett, ha x nagy, y-nak kisebbnek „kell” lennie. Az együttható határértéke c-vel együtt (normális változókra kiszámolva):', String.raw`\text{plim}\,\hat b_1(c\text{-vel}) = ${F(colPlim(b, gm), 3)} \ne \beta = ${F(b, 2)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }
  // a collideres regresszió határértéke: y ~ x + c, ahol c = γx + γy + e3 (populációs kovarianciákból)
  function colPlim(b, gm) {
    const vx = 1, vy = b * b + 1, cxy = b, cxc = gm + gm * b, cyc = gm * b + gm * vy, vc = gm * gm * vx + gm * gm * vy + 2 * gm * gm * cxy + 1;
    const det = vx * vc - cxc * cxc; return (vc * cxy - cxc * cyc) / det;
  }

  // ---------- 3. Kihagyott változó torzítása ----------
  function vizOVB(root) {
    const f = frame(root, 'Kihagyott változó torzítása: miért változik az együttható?', 'Adatgeneráló folyamat: y = 1 + 1·x + β₂·z + ε, ahol z és x korrelációja ρ. A rövid regresszió (y ~ x) z-t kihagyja, a hosszú (y ~ x + z) tartalmazza. 300 megfigyelés; a pontok színe z értékét mutatja.');
    const sB = slider(f.ctr, { label: 'z hatása y-ra (β₂)', min: -2, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const sR = slider(f.ctr, { label: 'x és z korrelációja ρ', min: -0.9, max: 0.9, step: 0.1, value: 0.6, format: n1 }, upd);
    const n = 300, g = rng(777), E1 = [], E2 = [], E3 = []; for (let i = 0; i < n; i++) { E1.push(normal(g)); E2.push(normal(g)); E3.push(normal(g)); }
    const [Lp, Rp] = twin(f);
    function upd() {
      const b2 = sB.value, rho = sR.value, X = E1, Z = E1.map((x, i) => rho * x + Math.sqrt(1 - rho * rho) * E2[i]), Y = X.map((x, i) => 1 + x + b2 * Z[i] + E3[i]);
      const rs = ols(X.map(v => [v]), Y), rl = ols(X.map((v, i) => [v, Z[i]]), Y), rz = ols(X.map(v => [v]), Z);
      const hi = Z.filter(z => z > 0.5).length;
      const ys = [...Y].sort((a, c) => a - c), y0 = Math.min(ys[2], -4), y1 = Math.max(ys[n - 3], 6);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-3.2, 3.2], label: 'x', format: n0, ticks: 6 }, y: { domain: [y0, y1], label: 'y', format: n0 },
        legend: [{ label: 'z > 0,5', color: C2, point: true }, { label: 'z < −0,5', color: C3, point: true }, { label: 'rövid regresszió', color: C4 }, { label: 'valódi hatás (z rögzített)', color: C1 }],
        series: [{ type: 'points', data: X.map((x, i) => [x, Y[i], Z[i]]).filter(p => p[2] > 0.5).map(p => [p[0], p[1]]), color: C2, r: 2.6, opacity: 0.6, ring: false, name: 'z > 0,5' },
          { type: 'points', data: X.map((x, i) => [x, Y[i], Z[i]]).filter(p => p[2] < -0.5).map(p => [p[0], p[1]]), color: C3, r: 2.6, opacity: 0.6, ring: false, name: 'z < −0,5' },
          { type: 'points', data: X.map((x, i) => [x, Y[i], Z[i]]).filter(p => Math.abs(p[2]) <= 0.5).map(p => [p[0], p[1]]), color: MUTED, r: 2.2, opacity: 0.45, ring: false, name: '|z| ≤ 0,5' },
          { type: 'line', data: [[-3.2, rs.b[0] - 3.2 * rs.b[1]], [3.2, rs.b[0] + 3.2 * rs.b[1]]], color: C4, width: 2.6, hover: false },
          { type: 'line', data: [[-3.2, 1 - 3.2], [3.2, 1 + 3.2]], color: C1, width: 2.2, dash: '6 4', hover: false }],
        tooltip: (p, s) => `<b>${s.name}</b><br>x = ${n2(p[0])}<br>y = ${n2(p[1])}` });
      const mx = Math.max(Math.abs(rs.b[1]), Math.abs(rl.b[1]), Math.abs(1 + b2 * rho), 1);
      const sgn = v => (v < 0 ? '−' : '') + n3(Math.abs(v));
      Rp.innerHTML = hbarsHTML('x együtthatója', [['valódi hatás', 1, C1, '1,000'], ['hosszú regresszió (y ~ x + z)', Math.abs(rl.b[1]), C3, sgn(rl.b[1])], ['rövid regresszió (y ~ x)', Math.abs(rs.b[1]), C4, sgn(rs.b[1])], ['elmélet: 1 + β₂ρ', Math.abs(1 + b2 * rho), MUTED, sgn(1 + b2 * rho)]], mx)
        + hbarsHTML('A torzítás két tényezője', [['β₂ (z hatása y-ra)', Math.abs(b2), C2, sgn(b2)], ['δ (z regressziója x-re)', Math.abs(rz.b[1]), C2, sgn(rz.b[1])]], Math.max(Math.abs(b2), Math.abs(rz.b[1]), 1));
      f.out.innerHTML = `<span>rövid: <b>${sgn(rs.b[1])}</b></span><span>hosszú: <b>${sgn(rl.b[1])}</b></span><span>torzítás: <b>${sgn(rs.b[1] - rl.b[1])}</b></span>`;
      explain(f.calc, null, [
        ['A hosszú regresszió (z-vel) együtthatói közel vannak a valódi értékekhez (1 és β₂):', String.raw`\hat y = ${F(rl.b[0], 3)} + ${F(rl.b[1], 3)}\,x ${rl.b[2] < 0 ? '-' : '+'} ${F(Math.abs(rl.b[2]), 3)}\,z`],
        ['A kihagyott z-t az x-re regresszáljuk: δ megmutatja, mennyivel nagyobb átlagosan z, ha x egységnyivel nagyobb (standard változóknál ez a korreláció):', String.raw`\hat z = ${F(rz.b[0], 3)} + ${F(rz.b[1], 3)}\,x, \qquad \hat\delta = ${F(rz.b[1], 3)}`],
        ['A kihagyott változó képlete: a rövid regresszió együtthatója a hosszú együttható plusz z együtthatója szorozva δ-val. Ez az OLS algebrája miatt a mintában pontosan teljesül:', String.raw`\hat b_{\text{rövid}} = \hat b_1 + \hat b_2\hat\delta = ${F(rl.b[1], 3)} + ${sg(rl.b[2], 3)}\cdot ${sg(rz.b[1], 3)} = ${F(rl.b[1] + rl.b[2] * rz.b[1], 3)} \quad (\text{mért: } ${F(rs.b[1], 3)})`],
        [Math.abs(b2 * rho) < 0.05 ? 'Most a torzítás kicsi, mert z vagy nem hat y-ra (β₂ ≈ 0), vagy nem korrelál x-szel (ρ ≈ 0). Kihagyott változó csak akkor torzít, ha mindkettő teljesül: ez a confounder definíciója regressziós nyelven.' : `A torzítás előjele β₂ és ρ előjelének szorzata: most ${b2 * rho > 0 ? 'pozitív, vagyis a rövid regresszió túlbecsüli' : 'negatív, vagyis a rövid regresszió alulbecsüli'} a hatást. Ha valamelyik nulla, nincs torzítás.`, String.raw`\text{plim}\,\hat b_{\text{rövid}} = \beta_1 + \beta_2\frac{\mathrm{Cov}(x, z)}{\mathrm{Var}(x)} = 1 + ${sg(b2, 1)}\cdot ${sg(rho, 1)} = ${F(1 + b2 * rho, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Kontrollálási módszerek: rétegzés, párosítás, regresszió, propensity score ----------
  function vizMatch(root) {
    const f = frame(root, 'Hogyan szűrjük ki a confounderek hatását? Öt módszer egy mintán', 'Szimulált megfigyelési adat (a szemináriumi feladat mintájára): életkor, nem és jövedelem befolyásolja, ki kap kezelést, és azt is, ki gyógyul. A kezelés a gyógyulás esélyhányadosát mindenkinél ugyanannyival növeli. Bal oldalon a propensity score eloszlása a két csoportban (az átfedés), jobb oldalon a becslések a valódi ATE-hez képest.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'mintaméret N', min: 500, max: 5000, step: 500, value: 2000, format: n0 }, go);
    const sS = slider(f.ctr, { label: 'a szelekció erőssége', min: 0, max: 2, step: 0.25, value: 1, format: n2 }, go);
    let seed = 7; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, s = sS.value, g = rng(31 + seed * 101), D = [];
      for (let i = 0; i < N; i++) {
        const age = 20 + Math.floor(51 * g()), fem = g() < 0.5 ? 1 : 0, li = 1.2 + 0.015 * (age - 45) + 0.5 * normal(g);
        const px = logistic(-0.3 + s * (0.05 * (age - 45) + 0.9 * fem + 1.0 * (li - 1.2)));
        const l0 = 0.2 - 0.05 * (age - 45) + 0.7 * fem + 0.6 * (li - 1.2), p0 = logistic(l0), p1 = logistic(l0 + 0.7);
        const x = g() < px ? 1 : 0, y0 = g() < p0 ? 1 : 0, y1 = g() < p1 ? 1 : 0;
        D.push({ age, fem, li, x, y: x ? y1 : y0, te: p1 - p0 });
      }
      const ATE = mean(D.map(d => d.te));
      const diff = A => { const t = A.filter(d => d.x), c = A.filter(d => !d.x); return t.length && c.length ? mean(t.map(d => d.y)) - mean(c.map(d => d.y)) : NaN; };
      const naive = diff(D);
      const cellEst = keyf => { const M = {}; D.forEach(d => { const k = keyf(d); (M[k] = M[k] || []).push(d); }); let sw = 0, se = 0, used = 0, drop = 0; const cells = Object.keys(M).length;
        Object.values(M).forEach(A => { const v = diff(A); if (isFinite(v)) { sw += A.length; se += A.length * v; used++; } else drop += A.length; }); return { v: se / sw, cells, used, drop }; };
      const exSex = cellEst(d => d.fem);
      const ageM = mean(D.map(d => d.age)), qs = D.map(d => d.li).sort((a, c) => a - c), q1 = qs[Math.floor(N / 3)], q2 = qs[Math.floor(2 * N / 3)];
      const coarse = cellEst(d => `${d.age > ageM ? 1 : 0}|${d.li < q1 ? 0 : d.li < q2 ? 1 : 2}|${d.fem}`);
      const exact = cellEst(d => `${d.age}|${d.fem}`);
      const reg = ols(D.map(d => [d.x, d.age, d.fem, d.li]), D.map(d => d.y)).b[1];
      const bl = logit(D.map(d => [d.age, d.fem, d.li]), D.map(d => d.x)); D.forEach(d => { d.ps = logistic(bl[0] + bl[1] * d.age + bl[2] * d.fem + bl[3] * d.li); });
      const pss = D.map(d => d.ps).sort((a, c) => a - c), qq = [1, 2, 3, 4].map(k => pss[Math.floor(k * N / 5)]);
      const psE = cellEst(d => qq.filter(q => d.ps >= q).length);
      let a1 = 0, w1 = 0, a0 = 0, w0 = 0; D.forEach(d => { const p = Math.min(0.99, Math.max(0.01, d.ps)); if (d.x) { a1 += d.y / p; w1 += 1 / p; } else { a0 += d.y / (1 - p); w0 += 1 / (1 - p); } });
      const ipw = a1 / w1 - a0 / w0;
      const T = D.filter(d => d.x).map(d => d.ps), C = D.filter(d => !d.x).map(d => d.ps), hT = hist(T, 0, 1, 25, T.length || 1), hC = hist(C, 0, 1, 25, C.length || 1), ym = Math.max(hT.max, hC.max) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'becsült propensity score P(x = 1 | z)', format: fa, ticks: 5 }, y: { domain: [0, ym || 1], label: 'sűrűség', format: fa },
        legend: [{ label: `kezeltek (${T.length})`, color: C2 }, { label: `kontroll (${C.length})`, color: C1 }],
        series: [{ type: 'area', data: hC.pts, base: 0, color: C1, opacity: 0.25 }, { type: 'line', data: hC.pts, color: C1, width: 2, hover: false }, { type: 'area', data: hT.pts, base: 0, color: C2, opacity: 0.25 }, { type: 'line', data: hT.pts, color: C2, width: 2, hover: false }] });
      const M = [['naiv különbség', naive], ['rétegzés nem szerint', exSex.v], ['imperfekt párosítás (12 cella)', coarse.v], ['regresszió kontrollokkal', reg], ['propensity score, 5 réteg', psE.v], ['inverz valószínűség súlyozás', ipw]];
      const mx = Math.max(ATE, ...M.map(m => Math.abs(m[1]))) * 1.05, sgn = v => (v < 0 ? '−' : '+') + n3(Math.abs(v)), se2 = 2 * Math.sqrt(0.25 * (1 / Math.max(1, T.length) + 1 / Math.max(1, C.length))), col = v => Math.abs(v - ATE) < se2 ? C1 : C2;
      Rp.innerHTML = hbarsHTML('Valódi ATE (a szimulációból)', [['ATE', ATE, C4, sgn(ATE)]], mx) + hbarsHTML(`Becslések (kék: a mintavételi hibán, ±${n3(se2)}-en belül; rózsaszín: távolabb)`, M.map(([l, v]) => [l, Math.abs(v), col(v), sgn(v)]), mx);
      f.out.innerHTML = `<span>valódi ATE: <b>${sgn(ATE)}</b></span><span>naiv: <b>${sgn(naive)}</b></span><span>propensity score: <b>${sgn(psE.v)}</b></span><span>pontos párosítás (életkor × nem): <b>${exact.cells}</b> cella, ${n1(N / exact.cells)} fő/cella</span>`;
      explain(f.calc, null, [
        ['A valódi ATE-t a szimulációban ismerjük: minden alanyra kiszámolható, mennyivel nagyobb a gyógyulási valószínűsége kezeléssel, mint anélkül, és ezt átlagoljuk:', String.raw`\text{ATE} = \frac1N\sum_i\big(P(y^1_i = 1) - P(y^0_i = 1)\big) = ${F(ATE, 3)}`],
        [`A naiv különbség a kezeltek és a kontrollok gyógyulási arányának különbsége. ${naive < ATE ? 'Alulbecsül, mert a kezeltek között több az idős, akik eleve rosszabb eséllyel gyógyulnak.' : 'Túlbecsül, mert a kezeltek között több a nő és a magasabb jövedelmű, akik eleve jobb eséllyel gyógyulnak.'}`, String.raw`\bar y_{x=1} - \bar y_{x=0} = ${F(naive, 3)} \quad (\text{torzítás } ${sg(naive - ATE, 3)})`],
        [`Pontos (perfect) párosítás: minden confounder-kombinációban külön összevetjük a kezelteket és a kontrollokat. Folytonos jövedelemmel ez lehetetlen; már csak az életkor (évre) és a nem is ${exact.cells} cellát ad, átlagosan ${n1(N / exact.cells)} fővel. Imperfekt párosításnál durvább kategóriákat képzünk: életkor (átlag alatt / felett) × jövedelem (harmadok) × nem = 12 cella, ezek közül ${coarse.used} használható; a becslés a cellabeli különbségek méret szerint súlyozott átlaga:`, String.raw`\widehat{\text{ATE}} = \sum_c\frac{n_c}{N}\big(\bar y_{c,x=1} - \bar y_{c,x=0}\big) = ${F(coarse.v, 3)}`],
        ['Regresszió: a lineáris valószínűségi modellben x együtthatója a hatás, a többi változó rögzítése mellett. Ha a hatás vagy a confounderek szerepe nem lineáris, kis torzítás maradhat:', String.raw`y = b_0 + b_1x + b_2\,\text{kor} + b_3\,\text{nő} + b_4\ln\text{jöv} + e, \qquad \hat b_1 = ${F(reg, 3)}`],
        ['Propensity score: logisztikus regresszióval becsüljük a kezelés valószínűségét a confounderekből, és ezen az egyetlen számon párosítunk (itt öt egyforma méretű rétegben). Rosenbaum és Rubin tétele szerint ha a confounderekre kontrollálva a kezelés véletlen, akkor a propensity score-ra kontrollálva is az:', String.raw`\hat p(z) = \Lambda(${F(bl[0], 2)} ${bl[1] < 0 ? '-' : '+'} ${F(Math.abs(bl[1]), 3)}\,\text{kor} ${bl[2] < 0 ? '-' : '+'} ${F(Math.abs(bl[2]), 2)}\,\text{nő} ${bl[3] < 0 ? '-' : '+'} ${F(Math.abs(bl[3]), 2)}\ln\text{jöv}), \qquad \widehat{\text{ATE}}_{\text{PS}} = ${F(psE.v, 3)}`],
        [`Egyetlen minta becslése a mintavételi zaj miatt is eltér a valódi értéktől; ennek nagyságrendje két standard hiba, ${'\\(\\approx 2\\sqrt{0{,}25(1/n_1 + 1/n_0)}\\)'}. Az „Új minta” gombbal látható, hogy a torzítatlan módszerek a valódi érték körül ingadoznak, a naiv becslés pedig mindig ugyanabba az irányba téved.`, String.raw`2\,\mathrm{SE} \approx 2\sqrt{0{,}25\Big(\frac{1}{${T.length}} + \frac{1}{${C.length}}\Big)} = ${F(se2, 3)}`],
        ['Inverz valószínűség súlyozás: minden kezeltet 1/p, minden kontrollt 1/(1 − p) súllyal veszünk, így a súlyozott csoportok összetétele a teljes sokaságét utánozza. Ha p közel van 0-hoz vagy 1-hez (gyenge átfedés), a súlyok elszállnak:', String.raw`\widehat{\text{ATE}}_{\text{IPW}} = \frac{\sum x_iy_i/\hat p_i}{\sum x_i/\hat p_i} - \frac{\sum(1 - x_i)y_i/(1 - \hat p_i)}{\sum(1 - x_i)/(1 - \hat p_i)} = ${F(ipw, 3)}`],
      ]);
    }
    upd();
  }

  KT.topics['oko/kauzalitas'] = {
    glossary: {
      defs: {
        y1: ['y¹ (potenciális kimenet kezeléssel)', 'Az alany kimenete abban az esetben, ha kezelést kap. Ha valójában nem kapott, ez a kontrafaktuális (nem megfigyelhető) érték.'],
        y0: ['y⁰ (potenciális kimenet kezelés nélkül)', 'Az alany kimenete abban az esetben, ha nem kap kezelést. Kezelt alanynál nem figyelhető meg.'],
        y: ['y (megfigyelt kimenet)', 'A ténylegesen kapott kezeléshez tartozó potenciális kimenet: y = x·y¹ + (1 − x)·y⁰.'],
        x: ['x (kezelés, okváltozó)', 'Bináris esetben 1, ha az alany kezelést kapott, 0, ha nem (kontrollcsoport). Ennek a hatását keressük.'],
        z: ['z (harmadik változó)', 'Egy további változó (vagy változók vektora), amely lehet confounder vagy rossz kontrollváltozó; az okozati térkép dönti el, melyik.'],
        ite: ['ITE (egyéni hatás)', 'y¹ − y⁰ egy alanyra. Soha nem figyelhető meg, mert a két potenciális kimenet közül csak az egyiket látjuk.'],
        ate: ['ATE (átlagos hatás)', 'E(y¹ − y⁰): az egyéni hatások átlaga a teljes sokaságban.'],
        atet: ['ATET (átlagos hatás a kezelteken)', 'E(y¹ − y⁰ | x = 1): az egyéni hatások átlaga azok körében, akik ténylegesen kezelést kaptak.'],
        atu: ['ATU (átlagos hatás a nem kezelteken)', 'E(y¹ − y⁰ | x = 0): mennyit változna átlagosan a kimenet a kontrollcsoportban, ha ők is kezelést kapnának.'],
        beta: ['β (a valódi modell együtthatói)', 'β₁: x hatása y-ra z rögzítése mellett; β₂: z hatása y-ra; β₀: konstans.'],
        beff: ['β (x valódi hatása)', 'A szimulációban beállított okozati hatás: mennyivel nő y, ha x egységnyivel nő, minden más változatlansága mellett.'],
        gm: ['γ', 'A z-hez kapcsolódó okozati nyilak erőssége a szimulációban (illetve a kontrollváltozók együtthatóvektora a regresszióban).'],
        delta: ['δ', 'A kihagyott z-nek x-re vett regressziós meredeksége: Cov(x, z)/Var(x).'],
        b: ['Becsült együttható', 'Az OLS-regresszió becsült együtthatója; a „rövid” regresszióban z nélkül, a „hosszú” regresszióban z-vel.'],
        eps: ['ε (hibatag)', 'A modellben nem szereplő, x-től független egyéb hatások összessége.'],
        ps: ['p(z) (propensity score)', 'P(x = 1 | z): a kezelés valószínűsége a confounderek ismeretében; jellemzően logisztikus regresszióval becsüljük.'],
        Lam: ['Λ (logisztikus függvény)', 'Λ(v) = 1/(1 + e^(−v)); a logisztikus regresszió a valószínűséget így köti a lineáris indexhez.'],
        nc: ['n_c', 'A c-edik cella (confounder-kombináció) megfigyeléseinek száma; a cellabeli különbségek súlya.'],
        cov: ['Kovariancia', 'Két változó együttmozgásának mértéke; a regressziós meredekség számlálója.'],
        var: ['Variancia', 'A változó szóródása; a regressziós meredekség nevezője.'],
      },
      symbols: [
        [String.raw`\\text\{ITE\}(?:_[i1])?`, 'ite'], [String.raw`\\text\{ATET\}`, 'atet'], [String.raw`\\text\{ATU\}`, 'atu'], [String.raw`\\widehat\{\\text\{ATE\}\}(?:_\{\\text\{(?:PS|IPW)\}\})?|\\text\{ATE\}`, 'ate'],
        [String.raw`y\^1(?:_[i1])?`, 'y1'], [String.raw`y\^0(?:_[i1])?`, 'y0'], [String.raw`(?<![A-Za-z\\{_^])y(?:_[i1])?(?![A-Za-z^])`, 'y'],
        [String.raw`(?<![A-Za-z\\{_^(])x(?:_[i1])?(?![A-Za-z^])|(?<=\()x(?=[,)| ])`, 'x'], [String.raw`(?<![A-Za-z\\{_^])z(?![A-Za-z^])`, 'z'],
        [String.raw`\\beta_[0-2]`, 'beta'], [String.raw`\\beta(?![A-Za-z_])`, 'beff'], [String.raw`\\gamma(?![A-Za-z])`, 'gm'], [String.raw`\\hat\\delta|\\delta(?![A-Za-z])`, 'delta'],
        [String.raw`\\hat b_(?:\{\\text\{rövid\}\}|[0-4])`, 'b'], [String.raw`\\varepsilon`, 'eps'], [String.raw`\\hat p(?:_i)?(?:\(z\))?|(?<![A-Za-z\\])p\(z\)`, 'ps'], [String.raw`\\Lambda`, 'Lam'], [String.raw`n_c`, 'nc'],
        [String.raw`\\mathrm\{Cov\}`, 'cov'], [String.raw`\\mathrm\{Var\}`, 'var'],
      ],
      terms: [
        ['potenciális kimenet', 'Potenciális kimenet', 'Az alany kimenete egy adott (akár meg nem valósult) kezelési állapotban: y¹ kezeléssel, y⁰ anélkül.'],
        ['kontrafaktuális', 'Kontrafaktuális', 'A meg nem valósult állapothoz tartozó kimenet: mi lett volna, ha az alany a másik csoportba kerül.'],
        ['szelekciós torzítás', 'Szelekciós torzítás', 'E(y⁰ | x = 1) − E(y⁰ | x = 0): mennyire különbözne a két csoport kezelés nélkül is. A naiv csoportkülönbség ennyivel tér el az ATET-től.'],
        ['heterogén hatás', 'Heterogén hatás', 'A kezelés hatása alanyonként különböző; ilyenkor az ATE, az ATET és az ATU eltérhet.'],
        ['véletlen hozzárendelés', 'Véletlen hozzárendelés', 'A kezelés független a potenciális kimenetektől. Elégséges feltétele annak, hogy a csoportátlagok különbsége az ATE torzítatlan becslése legyen.'],
        ['természetes kísérlet', 'Természetes kísérlet', 'Megfigyelési adat, amelyben egy külső esemény úgy osztja ki a kezelést, mintha véletlen volna.'],
        ['SUTVA', 'SUTVA (stabil egységhatás)', 'Stable Unit Treatment Value Assumption: az alany kimenete csak a saját kezelésétől függ (nincs spillover), és a kezelés egyféle.'],
        ['ceteris paribus', 'Ceteris paribus', 'Minden más változatlansága mellett: az okozati hatás csak x változásának következménye.'],
        ['okozati térkép', 'Okozati térkép', 'A változók és a feltételezett okozati nyilak ábrája (irányított, körmentes gráf). Ebből olvasható le, mire kell kontrollálni.'],
        ['confounder', 'Confounder (zavaró változó)', 'Az okváltozó endogén variációjának forrása: közös ok, fordított okság mechanizmusa vagy nem kívánt mechanizmus. Kontrollálni kell rá.'],
        ['rossz kontroll', 'Rossz kontrollváltozó (bad conditioner)', 'Amire nem szabad kontrollálni: exogén variációs forrás, a keresett mechanizmus változója, vagy közös következmény (collider).'],
        ['bad conditioner', 'Bad conditioner', 'Rossz kontrollváltozó: exogén forrás, keresett mechanizmus vagy collider.'],
        ['collider', 'Collider (ütköző)', 'x és y közös következménye. Ha rá kontrollálunk, x és y között hamis kapcsolat keletkezik.'],
        ['önszelekció', 'Önszelekció', 'Az alanyok maguk döntenek arról, kapnak-e kezelést, és ez a döntés összefügg a kimenetükkel.'],
        ['exogén', 'Exogén', 'A potenciális kimenetekkel nem összefüggő (a modellen kívülről jövő) variáció vagy változó.'],
        ['endogén', 'Endogén', 'A potenciális kimenetekkel összefüggő variáció vagy változó; a becslést torzítja, ha nem kontrollálunk rá.'],
        ['kihagyott változó', 'Kihagyott változó torzítása', 'Ha egy confoundert kihagyunk a regresszióból, x együtthatója β₁ + β₂·Cov(x, z)/Var(x)-hez tart.'],
        ['propensity score', 'Propensity score', 'A kezelés valószínűsége a confounderek ismeretében: p(z) = P(x = 1 | z). Rosenbaum és Rubin (1983) szerint elég erre párosítani.'],
        ['inverz valószínűség', 'Inverz valószínűség súlyozás (IPW)', 'A kezelteket 1/p(z), a kontrollokat 1/(1 − p(z)) súllyal véve a súlyozott csoportok összetétele a teljes sokaságét utánozza.'],
        ['imperfekt párosítás', 'Imperfekt párosítás', 'Párosítás a confounderek durvább kategóriái szerint; kevesebb cella, de maradhat cellán belüli különbség.'],
        ['pontos (perfect) párosítás', 'Pontos párosítás', 'Összehasonlítás a confounderek minden értékkombinációján belül; folytonos vagy sok változónál kivitelezhetetlen.'],
        ['dimenzió átka', 'A dimenzió átka', 'A cellák száma a változók számával exponenciálisan nő, így a cellák többsége üres vagy egyelemű lesz.'],
        ['átfedés', 'Átfedés (közös tartomány)', 'Minden confounder-értéknél vannak kezelt és kontroll alanyok is; e nélkül az összehasonlítás csak extrapolációval lehetséges.'],
        ['kovariáns-egyensúly', 'Kovariáns-egyensúly', 'A kezelt és a kontrollcsoport hasonló összetétele a megfigyelt jellemzők szerint.'],
        ['belső érvényesség', 'Belső érvényesség', 'A becsült hatás helyes-e a vizsgált mintára és helyzetre.'],
        ['külső érvényesség', 'Külső érvényesség', 'A becsült hatás általánosítható-e más sokaságra, időszakra vagy helyzetre.'],
        ['lineáris valószínűségi modell', 'Lineáris valószínűségi modell', 'OLS-regresszió bináris függő változóra; az együtthatók valószínűség-változásként értelmezhetők.'],
        ['logisztikus regresszió', 'Logisztikus regresszió', 'Bináris kimenet modellje: P(x = 1 | z) = Λ(γ₀ + γᵀz). A propensity score szokásos becslése.'],
        ['Rubin', 'Rubin-féle okozati modell', 'A potenciális kimenetek keretrendszere (Neyman 1923, Rubin 1974, Holland 1986).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizPO(c.querySelector('#viz-po')); vizDag(c.querySelector('#viz-dag')); vizOVB(c.querySelector('#viz-ovb')); vizMatch(c.querySelector('#viz-match'));
      wireJumps(c);
    },
  };
})();
