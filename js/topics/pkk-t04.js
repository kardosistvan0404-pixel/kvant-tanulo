/* PKK · 4. tétel: a kötvényárfolyamra ható kockázati faktorok; a kötvények kockáztatott értékének számítása
   a hozamgörbe elmozdulásának különböző modelljei mellett (duration, cash-flow leképezés, kulcsidőpontok, főkomponensek).
   Források: PKK szóbeli tételsor (2024), PKK 3. előadás (kötvények leképezése, duration alapú VaR, Hull cash-flow mapping),
   PKK képletgyűjtemény, 1. házi feladat (állampapír-portfólió VaR-ja, limit), Hull: Risk Management and Financial Institutions,
   9. fejezet (duration, konvexitás, 9.3 táblázat) és 14. fejezet (kamatkockázat, 14.1–14.5 táblázat, főkomponensek). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normInv } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  const bp = v => n0(v * 10000) + ' bp';

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // Kötvény árazása. cm: 0 = folytonos kamatozás (féléves kupon, mint Hull 9.3), 1 = éves, 2 = féléves kamatozás és kupon.
  function bond(c, T, y, cm) {
    const fr = cm === 1 ? 1 : 2, n = Math.max(1, Math.round(T * fr)), flows = [];
    let P = 0, D = 0, Cx = 0;
    for (let k = 1; k <= n; k++) {
      const t = k / fr, cf = 100 * c / fr + (k === n ? 100 : 0);
      const df = cm === 0 ? Math.exp(-y * t) : Math.pow(1 + y / fr, -fr * t), pv = cf * df;
      flows.push({ t, cf, pv }); P += pv; D += t * pv; Cx += (cm === 0 ? t * t : t * (t + 1 / fr)) * pv;
    }
    D /= P; Cx = cm === 0 ? Cx / P : Cx / (P * Math.pow(1 + y / fr, 2));
    const Dm = cm === 0 ? D : D / (1 + y / fr);
    return { P, D, Dm, C: Cx, flows, fr };
  }
  const price = (c, T, y, cm) => bond(c, T, y, cm).P;

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const H93 = [[0.5, 5, 4.709], [1, 5, 4.435], [1.5, 5, 4.176], [2, 5, 3.933], [2.5, 5, 3.704], [3, 105, 73.256]];
  const DEALS = {
    factors: { w: 900, h: 300, aria: 'A kötvényárfolyamra ható kockázati faktorok',
      nodes: { G: party(120, 55, 'Kockázatmentes hozamgörbe', 'szint, meredekség, görbület', 'mkt', 220), S: party(120, 145, 'Hitelkockázati felár', 'a kibocsátó csődkockázata', 'bank', 220),
        L: party(120, 235, 'Likviditási felár', 'mennyire könnyű eladni', '', 220), Y: party(460, 145, 'Diszkontráta', 'r(t) + s + l', 'ccp', 170),
        P: party(780, 145, 'Kötvényárfolyam', 'P = Σ c·(1 + r)^(−t)', 'me', 190), I: party(780, 255, 'Infláció, deviza', 'inflációkövető, devizakötvény', '', 210) },
      edges: [{ from: 'G', to: 'Y', label: 'Δr(t)', color: 'c1' }, { from: 'S', to: 'Y', label: 'Δs', color: 'c2' }, { from: 'L', to: 'Y', label: 'Δl', color: 'c4' },
        { from: 'I', to: 'P', label: 'pénzáram', color: 'c5', dash: '6 4', side: -1 }, { from: 'Y', to: 'P', label: 'duration × Δhozam', color: 'c3' }],
      caption: 'A hozamgörbe, a felárak és a likviditás a diszkontrátán keresztül hatnak, az infláció és a deviza közvetlenül a pénzáramlásokon. Beágyazott opció (például visszahívhatóság) esetén maga a pénzáram is a kamatszinttől függ.' },
    hull93: { type: 'cf', n: 3, w: 720, rowH: 130, left: 150, rows: [
      { name: 'Pénzáramlás', sub: '10% kupon, félévente', flows: H93.map(([t, c]) => ({ t, v: c, text: c === 105 ? '+105' : '+5' })) },
      { name: 'Jelenérték', sub: 'y = 12%, folytonos', flows: H93.map(([t, , pv]) => ({ t, v: pv, text: String(pv).replace('.', ','), color: 'c1' })) }],
      ticks: ['ma', '1 év', '2 év', '3 év'], caption: 'Hull 9.3. táblázata: a jelenértékek összege B = 94,213; a jelenértékkel súlyozott átlagos idő D = 2,653 év. A súlyok közül a 3. évi 105 dolláré 0,778, ezért van a duration a lejárathoz ilyen közel.' },
    map: { type: 'cf', n: 7, w: 720, rowH: 130, left: 160, rows: [
      { name: 'Eredeti pénzáram', sub: '6,5 év múlva', flows: [{ t: 6.5, v: 6540, text: '10 000 $ (PV 6 540)', color: 'c4' }] },
      { name: 'Leképezve', sub: 'a sztenderd pontokra', flows: [{ t: 5, v: 484, text: 'PV 484 (α = 0,074)', color: 'c1' }, { t: 7, v: 6056, text: 'PV 6 056', color: 'c2' }] }],
      ticks: ['ma', '1', '2', '3', '4', '5 év', '6', '7 év'], caption: 'Hull példája: a 6,5 éves pénzáramot a két szomszédos sztenderd lejáratra (5 és 7 év) osztjuk úgy, hogy a jelenérték és a szórás is megmaradjon. A kapott két elemi zérókupon pozíció már olyan kockázati tényezőkön van, amelyeknek ismerjük a volatilitását és a korrelációját.' },
    hedge: { w: 820, h: 250, aria: 'A kötvényportfólió VaR-jának csökkentése',
      nodes: { A: party(410, 70, 'Alapkezelő', 'állampapír-portfólió', 'me', 180), M: party(110, 190, 'Másodlagos piac', 'elsődleges forgalmazók', 'mkt', 180), B: party(710, 190, 'Swapbank', 'kamatcsere-partner', 'bank', 160) },
      edges: [{ from: 'A', to: 'M', label: 'kötvény egy része', color: 'muted', lane: 1 }, { from: 'M', to: 'A', label: 'pénz', color: 'c3', lane: 1 },
        { from: 'A', to: 'B', label: 'fix kamat', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR', color: 'c3', lane: 1 }],
      caption: 'Két út a kamatkockázat csökkentésére: (a) eladjuk a portfólió egy részét, vagy (b) fix fizető (payer) kamatcserét kötünk. A swapban fizetett fix kamat egy „short kötvény”, a kapott BUBOR egy rövid durationű „long változó kamatozású kötvény”, így a swap a portfólió durationjét csökkenti, a kötvényeket nem kell eladni.' },
    'hedge-cf': { type: 'cf', n: 5, w: 720, rowH: 105, left: 160, rows: [
      { name: 'Kötvény (long)', sub: '6% kupon', flows: [1, 2, 3, 4].map(t => ({ t, v: 6, text: '+6' })).concat([{ t: 5, v: 106, text: '+106' }]) },
      { name: 'Swap fix láb', sub: 'az alap fizeti', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: -6, text: '−6' })) },
      { name: 'Swap változó láb', sub: 'az alap kapja', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: 5.5, text: 'BUBOR', color: 'c1' })) },
      { name: 'Együtt', sub: 'változó kamatozású', flows: [1, 2, 3, 4].map(t => ({ t, v: 5.5, text: 'BUBOR', color: 'c1' })).concat([{ t: 5, v: 105.5, text: '100 + BUBOR', color: 'c1' }]) }],
      ticks: ['ma', '1. év', '2. év', '3. év', '4. év', '5. év'], caption: 'Százas névértékre, ha a swap névértéke a kötvényével azonos és a fix swapráta a kuponnal egyezik. A fix kuponok kiesnek, marad egy változó kamatozású pozíció, amelynek a durationje csak a következő kamatfixálásig tart (legfeljebb fél–egy év). Kisebb swap-névértékkel a duration csak részben csökken.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 4. tétel</p>
  <h1>Kötvények kockáztatott értéke és a hozamgörbe mozgásai</h1>
  <p class="hero-lead">Egy kötvény árát nem egyetlen szám, hanem egy egész görbe mozgatja: a különböző lejáratú hozamok, a kibocsátó felára, a likviditás. A tétel végigveszi ezeket a kockázati faktorokat, majd megmutatja, hogyan számolható a kötvény VaR-ja, ha a hozamgörbe (1) csak párhuzamosan tolódik (duration), (2) pontonként mozog (cash-flow leképezés, kulcsidőpontok), vagy (3) néhány tipikus alakzatban mozdul el (főkomponensek).</p>
  <div class="hero-formula">$$\text{VaR}_{\text{kötvény}} = \text{szorzó}\cdot\htmlClass{c-beta}{D^{*}}\cdot P\cdot\htmlClass{c-prem}{\sigma(\Delta y)} \qquad D^{*} = \frac{D}{1 + y}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>módosított duration: az ár érzékenysége</span><span><i class="c-prem-bg"></i>a hozamváltozás szórása: a piaci kockázat</span></div>
  </div>
  <ol class="story">
    <li><a href="#t4-faktorok"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="14" r="7" fill="currentColor"/><circle cx="20" cy="34" r="7" fill="currentColor"/><circle cx="20" cy="54" r="7" fill="currentColor"/><path d="M28 14 L92 34 M28 34 L92 34 M28 54 L92 34" stroke="currentColor" stroke-width="2"/><circle cx="100" cy="34" r="10" fill="var(--hero-accent)"/></svg><b>1. Faktorok</b><span>Mi mozgatja az árat?</span></a></li>
    <li><a href="#t4-duration"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 112 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 18 L112 62" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>2. Duration-VaR</b><span>Párhuzamos eltolódás</span></a></li>
    <li><a href="#t4-cfmap"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="60" y="10" width="10" height="46" fill="currentColor"/><rect x="24" y="44" width="10" height="12" fill="var(--hero-accent)"/><rect x="94" y="16" width="10" height="40" fill="var(--hero-accent)"/></svg><b>3. Leképezés</b><span>Sztenderd lejáratokra</span></a></li>
    <li><a href="#t4-pca"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 20 H112" stroke="currentColor" stroke-width="2.5"/><path d="M8 50 L112 18" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 50 Q60 0 112 50" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="5 4"/></svg><b>4. Főkomponensek</b><span>Szint, meredekség, görbület</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t4-hatter">Elmélet</a><a href="#t4-faktorok">Kockázati faktorok</a><a href="#t4-duration">Duration és konvexitás</a><a href="#t4-dvar">Duration-VaR</a>
  <a href="#t4-cfmap">Cash-flow leképezés</a><a href="#t4-gorbe">Nem párhuzamos eltolódás</a><a href="#t4-pca">Főkomponensek</a><a href="#t4-modszerek">Összevetés</a>
  <a href="#t4-fedezes">VaR-csökkentés</a><a href="#t4-hibak">Hibák</a><a href="#t4-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t4-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Kötvény és pénzáramlás</b><i>bond, cash flow</i><p>A kötvény előre rögzített kifizetések sorozata: kamatszelvények (kuponok) és a lejáratkor a névérték. Az ára ezeknek a kifizetéseknek a jelenértéke. A kockázat abból ered, hogy a diszkontálásnál használt hozamok változnak.</p></div>
  <div><b>Hozam és lejárati hozam</b><i>yield, YTM</i><p>A lejárati hozam (YTM, $y$) az az egyetlen kamatláb, amellyel diszkontálva a pénzáramok jelenértéke éppen a piaci ár. Kényelmes, de egy kötvény minden kifizetését ugyanazzal a rátával diszkontálja, ami nem pontos, ha a hozamgörbe nem vízszintes.</p></div>
  <div><b>Zérókupon hozamgörbe</b><i>zero curve, term structure</i><p>Minden $t$ lejárathoz tartozik egy saját zérókupon hozam $r_t$: ennyit hoz egy olyan befektetés, amely csak $t$ időpontban fizet. A kötvény arbitrázsmentes ára $P = \sum_t c_t (1 + r_t)^{-t}$. A görbe pontjai a valódi kockázati tényezők, csak éppen nagyon sok van belőlük.</p></div>
  <div><b>Bázispont</b><i>basis point, bp</i><p>A kamatok változásának szokásos egysége: 1 bp = 0,01 százalékpont = 0,0001. Ha a hozam 6,00%-ról 6,25%-ra nő, az 25 bázispontos emelkedés. Azért ezt használják, mert a „százalékos változás” kétértelmű lenne (6% 25%-a vagy 0,25 százalékpont?).</p></div>
  <div><b>Duration</b><i>Macaulay duration, D</i><p>A pénzáramok időpontjainak jelenértékkel súlyozott átlaga, években. Kétféleképpen értelmezhető: a kötvény „átlagos lejárata”, és egyben a kamatérzékenysége is. Zérókupon kötvénynél pontosan a lejárat.</p></div>
  <div><b>Módosított duration</b><i>modified duration, D*</i><p>$D^{*} = D/(1 + y)$ éves kamatozásnál (általában $D/(1 + y/m)$, folytonos kamatozásnál $D^{*} = D$). Ez az ár százalékos változása 1 egységnyi (100 százalékpontnyi) hozamváltozásra: $\Delta P/P \approx -D^{*}\Delta y$.</p></div>
  <div><b>Konvexitás</b><i>convexity, C</i><p>Az árfolyam–hozam görbe görbülete: $C = \frac{1}{P}\frac{d^2P}{dy^2}$. A duration egyenes vonallal közelíti a görbét, a konvexitás ezt korrigálja. Hagyományos kötvénynél pozitív: a hozam emelkedésekor kisebb a veszteség, csökkenésekor nagyobb a nyereség, mint amit a duration mond.</p></div>
  <div><b>DV01, PV01, BPV</b><i>dollar value of a basis point</i><p>Az árfolyam forintban mért változása 1 bázispontos hozamemelkedésre: $\text{DV01} = D^{*}\cdot P\cdot 0{,}0001$. Három név, ugyanaz a fogalom. Egy 100 millió Ft-os, 3-as módosított durationű portfólió DV01-je 30 000 Ft.</p></div>
  <div><b>Leképezés (mapping)</b><i>risk mapping</i><p>Egy pozíció felbontása olyan kockázati tényezőkre, amelyeknek ismerjük a szórását és a korrelációit. Kötvénynél kérdés, hogy mire képezzük: egyetlen hozamra (YTM), vagy a hozamgörbe néhány sztenderd pontjára.</p></div>
  <div><b>Sztenderd lejárat, csúcspont</b><i>vertex</i><p>A hozamgörbe kiválasztott pontjai (például 1 hó, 3 hó, 6 hó, 1, 2, 3, 5, 7, 10, 15, 20, 30 év), amelyek hozamait a kockázatkezelés naponta követi. A többi lejárat hozamát ezekből interpolálják.</p></div>
  <div><b>Hitelkockázati felár</b><i>credit spread</i><p>A kockázatos kibocsátó (vállalat, bank, kevésbé megbízható állam) hozamának többlete a kockázatmentes hozam felett. Ha a kibocsátó csődvalószínűsége nő, a felár nő és a kötvény ára esik, a kockázatmentes kamatoktól függetlenül.</p></div>
  <div><b>Főkomponens-elemzés</b><i>principal components analysis, PCA</i><p>Statisztikai módszer, amely sok, erősen korreláló változó (például 8 lejárat hozamváltozásai) mozgását kevés, egymással korrelálatlan „alapmozgásra” bontja. A hozamgörbénél az első három: szint, meredekség, görbület.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A durationt <b>Frederick Macaulay</b> vezette be 1938-ban, amikor az amerikai kötvényhozamok történetét vizsgálta: kellett egy mérőszám, amely a kuponos kötvények „valódi” lejáratát méri. Hogy ugyanez a szám az árérzékenység is, azt <b>John Hicks</b> (1939) és a brit biztosítási matematikus <b>Frank Redington</b> (1952) ismerte fel; Redington ebből építette fel az immunizáció elvét (BNP Kötvények fejezet). <b>Fisher és Weil</b> 1971-ben a duration-t a teljes zérókupon görbére általánosította.</p>
<p>A 80-as évek végén a bankok rájöttek, hogy a duration nem elég: a hozamgörbe nem csak párhuzamosan mozog. <b>Robert Litterman és José Scheinkman</b> 1991-es tanulmánya (Goldman Sachs) főkomponens-elemzéssel kimutatta, hogy az amerikai állampapírhozamok változásait három faktor írja le szinte teljesen: a szint, a meredekség és a görbület. <b>Thomas Ho</b> 1992-ben vezette be a kulcsidőpont-duration (key rate duration) fogalmát. A <b>J.P. Morgan RiskMetrics</b> (1994, 1996-os műszaki dokumentáció) pedig szabvánnyá tette, hogy minden pénzáramot sztenderd lejáratokra képeznek le úgy, hogy a jelenérték és a kockázat (variancia) is megmaradjon. Ezt a módszert mutatja be Hull is, és erre épül az előadás.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A kockázati tényező a hozam, nem az ár</strong><p>Egy kötvény árfolyama a hozamgörbe függvénye. A VaR-hoz a hozamváltozások eloszlásából indulunk ki, és ezt a duration (és konvexitás) „fordítja le” árváltozásra.</p></div>
  <div class="tile t2"><strong>A görbe mozgásának modellje a döntő</strong><p>Ha csak párhuzamos eltolódást feltételezünk, egy durationsemleges (fedezett) portfólió kockázata nullának tűnik. Ha a görbe csavarodhat is, ugyanez a portfólió jelentős kockázatot hordozhat.</p></div>
  <div class="tile t3"><strong>Kevés faktor is elég, ha jól választjuk</strong><p>A hozamgörbe pontjai erősen korrelálnak, ezért 2–3 főkomponens a mozgások 95–98%-át leírja. Fedezett portfóliónál viszont épp a kimaradt faktorok számíthatnak.</p></div>
</div>

<details class="derive"><summary>Levezetés: Taylor-sor, duration, konvexitás és a duration alapú VaR</summary>
<p>A kötvény ára a hozam függvénye: $P(y) = \sum_t c_t (1 + y)^{-t}$. Egy kis $\Delta y$ hozamváltozásra a Taylor-sor (az előadás jelölésével $V = f(x_0 + \Delta x) - f(x_0)$):</p>
$$\Delta P = \frac{dP}{dy}\,\Delta y + \frac12\,\frac{d^2P}{dy^2}\,(\Delta y)^2 + \dots$$
<p><b>Az első derivált.</b> Tagonként deriválva:</p>
$$\frac{dP}{dy} = \sum_t (-t)\,c_t (1 + y)^{-t-1} = -\frac{1}{1 + y}\sum_t t\,c_t(1 + y)^{-t} = -\frac{D}{1 + y}\,P = -D^{*}P$$
<p>ahol $D = \sum_t t\,\frac{c_t(1 + y)^{-t}}{P}$ éppen a jelenértékkel súlyozott átlagos idő (Macaulay-duration). <b>A második derivált</b> hasonlóan: $\frac{d^2P}{dy^2} = \sum_t t(t + 1)\,c_t(1 + y)^{-t-2} = C\cdot P$. Behelyettesítve:</p>
$$\frac{\Delta P}{P} \approx -D^{*}\,\Delta y + \frac12\,C\,(\Delta y)^2$$
<p><b>A duration alapú VaR.</b> Ha csak az első tagot tartjuk meg, az árváltozás a hozamváltozás lineáris függvénye: $\Delta P = -D^{*}P\,\Delta y$. Ha $\Delta y \sim N(0, \sigma^2(\Delta y))$, akkor $\Delta P$ is normális, $\sigma(\Delta P) = D^{*}P\,\sigma(\Delta y)$, így</p>
$$\text{VaR}_{\text{kötvény}} = z_\alpha\cdot D^{*}\cdot P\cdot\sigma(\Delta y) = D^{*}\cdot P\cdot \text{VaR}(\Delta y)$$
<p>Ez a képletgyűjtemény képlete: $\sigma_{\text{kötvény}} = (-D^{*})\,\sigma(\Delta r)$, $\text{VaR}_{\text{kötvény}} = \text{szorzó}\cdot(-D^{*})\cdot\sigma(\Delta r)$ (százalékban; forintban még $P$-vel szorzunk). A negatív előjel csak azt jelzi, hogy hozamemelkedéskor esik az ár; a VaR-t pozitív számként adjuk meg.</p>
<p><b>Folytonos kamatozásnál</b> (Hull) $P = \sum c_t e^{-yt}$, és $dP/dy = -\sum t\,c_t e^{-yt} = -D\,P$, tehát ott $D^{*} = D$, a konvexitás pedig $C = \sum t^2 c_t e^{-yt}/P$. Évi $m$-szeri kamatozásnál $D^{*} = D/(1 + y/m)$.</p>
</details>

<h3>A módszerek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kötvény pénzáramai előre ismertek.</b> Fix kamatozású, opciómentes kötvénynél ez igaz, ezért az ár csak a diszkontrátán keresztül változik. Visszahívható vagy visszaváltható kötvénynél, illetve jelzáloglevél-szerű, előtörleszthető papíroknál a pénzáram maga is függ a kamatszinttől, a duration ilyenkor félrevezető (negatív konvexitás is előfordulhat).</p>
<p><b>2. A hozamváltozások (közelítőleg) normális eloszlásúak és nulla várható értékűek.</b> Ez kell ahhoz, hogy a VaR a szórás egyszerű többszöröse legyen. Napi távon a várható hozamváltozás valóban elhanyagolható, a vastag farok viszont a kamatoknál is jelen van, ezért a delta-normál VaR alábecsülhet.</p>
<p><b>3. A duration modell szerint a hozamgörbe párhuzamosan tolódik el.</b> Csak ekkor jellemezhető egyetlen $\Delta y$ számmal az összes lejárat változása. Ha a rövid és a hosszú hozamok eltérően mozognak (meredekedés, laposodás), az egy számmal leírt kockázat pontatlan, fedezett portfóliónál akár teljesen hamis.</p>
<p><b>4. A hozamváltozás kicsi.</b> A Taylor-közelítés csak kis $\Delta y$-ra pontos. 10 napos, 99%-os horizonton, hosszú lejáratnál a hozamváltozás már akkora, hogy a konvexitást is figyelembe kell venni, vagy teljes újraértékeléssel kell számolni.</p>
<p><b>5. A cash-flow leképezésnél a volatilitások és korrelációk a sztenderd lejáratokon becsülhetők, közöttük interpolálhatók.</b> Ez teszi lehetővé, hogy tetszőleges időpontú pénzáramot két szomszédos pontra osszunk. Ha a görbe két pont között „furcsán” viselkedik, a leképezés pontatlan.</p>
<p><b>6. A főkomponensek időben stabilak.</b> A faktorterhelések becslése múltbeli adatokból történik; ha a görbe viselkedése megváltozik (például nulla közeli kamatoknál a rövid vég „befagy”), a régi faktorok rosszul írják le az új mozgásokat.</p>
</div>
</section>

<section class="sec" id="t4-faktorok">
<h2><span class="num">1</span>A kötvényárfolyamra ható kockázati faktorok</h2>
<p>A kötvény ára a pénzáramlások jelenértéke. Minden, ami a pénzáramlásokat vagy a diszkontálásukhoz használt hozamot megváltoztatja, kockázati faktor. Az előadás megfogalmazásában: a kockázati tényezők az $r_t$ hozamok, vagyis a hozamgörbe pontjai, és a probléma az, hogy túl sok van belőlük.</p>
<div class="deal" data-deal="factors"></div>
<div class="tiles">
  <div class="tile t1"><strong>Kamatszint (párhuzamos eltolódás)</strong><p>Az egész hozamgörbe együtt emelkedik vagy süllyed, például jegybanki kamatemelés után. Ez a legnagyobb kockázat: a hozamváltozások varianciájának 80–90%-a.</p></div>
  <div class="tile t2"><strong>Meredekség (csavarodás)</strong><p>A rövid és a hosszú hozamok eltérően mozognak: a görbe meredekebbé vagy laposabbá válik. Érinti azokat a portfóliókat, amelyekben rövid és hosszú papírok is vannak.</p></div>
  <div class="tile t3"><strong>Görbület (púp)</strong><p>A középső lejáratok a két véghez képest mozdulnak el. A súlyzó- (barbell) és a golyó- (bullet) portfólió közötti különbség forrása.</p></div>
  <div class="tile t1"><strong>Hitelkockázati felár</strong><p>Vállalati és banki kötvényeknél, de az állampapíroknál is (a magyar állampapírok hozama tartalmaz országkockázati felárat a német hozam felett). Felár-durationnel mérjük: $\Delta P/P \approx -D^{*}_s\,\Delta s$.</p></div>
  <div class="tile t2"><strong>Likviditás</strong><p>Kevésbé likvid papírt csak árengedménnyel lehet gyorsan eladni (szélesebb vételi–eladási árrés). Válságban a likviditási felár hirtelen nő, ami a sima VaR-ban nem jelenik meg.</p></div>
  <div class="tile t3"><strong>Devizaárfolyam, infláció</strong><p>Devizakötvénynél a forintérték az árfolyammal együtt mozog (a deviza külön kockázati tényező). Inflációkövető kötvénynél a kifizetés az inflációval változik, ezért a reálhozam a kockázati tényező.</p></div>
  <div class="tile t1"><strong>Beágyazott opciók</strong><p>Visszahívható kötvénynél a kibocsátó alacsony kamatoknál visszaváltja a papírt, ezért az ár nem nőhet a visszahívási ár fölé: a konvexitás negatívvá válik. A duration itt opcióárazó modellből számolható (effektív duration).</p></div>
  <div class="tile t2"><strong>Az idő múlása</strong><p>Nem véletlen kockázat, de az árat mozgatja: lejárathoz közeledve az ár a névértékhez húz (pull to par), és a hozamgörbén „lecsúszva” (roll-down) a hozam is változik. A VaR ezt általában figyelmen kívül hagyja, mert napi távon kicsi.</p></div>
</div>
<p>A kockázatkezelő feladata, hogy ezeket a tényezőket kezelhető számú, mérhető változóra képezze le. Kötvényeknél a leképezésnek két alapvető útja van (az előadás ábrája szerint):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Egyetlen kamatlábra: duration</span>$$\Delta P \approx -D^{*}P\,\Delta y$$<p>Az „$r$” a kötvény lejárati hozama (YTM). Egy kockázati tényező, de párhuzamos eltolódást feltételez.</p></div>
  <div class="fcard"><span class="flabel">2. Kamatláb-sorozatra: a hozamgörbe pontjai</span>$$\Delta P \approx \sum_i \delta_i\,\Delta r_i$$<p>$r_1, r_2, \dots$ a sztenderd lejáratok hozamai; $\delta_i$ a kulcsidőpont-érzékenység. Sok tényező, korrelációkkal.</p></div>
  <div class="fcard"><span class="flabel">3. Néhány faktorra: főkomponensek</span>$$\Delta P \approx \sum_{k=1}^{K} e_k f_k$$<p>$f_k$ a $k$-adik főkomponens pontszáma (score), $e_k$ a portfólió kitettsége rá. 2–3 független faktor.</p></div>
</div>
</section>

<section class="sec" id="t4-duration">
<h2><span class="num">2</span>Duration és konvexitás: hogyan reagál az ár a hozamra?</h2>
<p>A Hull-féle mintapélda (9.3 táblázat): 3 éves, 10%-os kuponú kötvény, a kuponokat félévente fizeti (5–5 dollár), a hozam 12% folytonos kamatozással. Az ár a jelenértékek összege, a duration a jelenértékkel súlyozott átlagos idő:</p>
<div class="deal" data-deal="hull93"></div>
<table class="t"><tr><th>Idő (év)</th><th>Pénzáram ($)</th><th>Jelenérték ($)</th><th>Súly</th><th>Idő × súly</th></tr>
<tr><td>0,5</td><td>5</td><td>4,709</td><td>0,050</td><td>0,025</td></tr><tr><td>1,0</td><td>5</td><td>4,435</td><td>0,047</td><td>0,047</td></tr>
<tr><td>1,5</td><td>5</td><td>4,176</td><td>0,044</td><td>0,066</td></tr><tr><td>2,0</td><td>5</td><td>3,933</td><td>0,042</td><td>0,083</td></tr>
<tr><td>2,5</td><td>5</td><td>3,704</td><td>0,039</td><td>0,098</td></tr><tr><td>3,0</td><td>105</td><td>73,256</td><td>0,778</td><td>2,333</td></tr>
<tr><td><b>Összesen</b></td><td>130</td><td><b>94,213</b></td><td>1,000</td><td><b>2,653</b></td></tr></table>
<p>Folytonos kamatozásnál $\Delta B/B = -D\,\Delta y$: 10 bázispontos hozamemelkedésre az ár $94{,}213\cdot 2{,}653\cdot 0{,}001 = 0{,}250$ dollárral csökken (pontos újraárazással 0,2496). Az alábbi ábrán ezt a példát bármilyen kötvényre kipróbálhatod, és láthatod, mikor romlik el a lineáris közelítés:</p>
<div class="viz" id="viz-dur"></div>
<div class="tiles">
  <div class="tile t1"><strong>Mitől nagy a duration?</strong><p>Hosszabb lejárat → nagyobb. Kisebb kupon → nagyobb (a súly a végső törlesztésre kerül; zérókuponnál $D$ = lejárat). Alacsonyabb hozam → nagyobb (a távoli pénzáramok kevésbé vannak lediszkontálva).</p></div>
  <div class="tile t2"><strong>Mitől nagy a konvexitás?</strong><p>Nagyjából a duration négyzetével nő, ezért hosszú lejáratnál válik fontossá. Azonos durationnél a szétszórt pénzáramú (barbell) portfólió konvexebb, mint a koncentrált (bullet).</p></div>
  <div class="tile t3"><strong>Miért „jó” a pozitív konvexitás?</strong><p>Long pozícióban mindkét irányban a tulajdonos javára téved a duration: emelkedő hozamnál kevesebbet veszít, csökkenőnél többet nyer. Short pozícióban fordítva.</p></div>
</div>
</section>

<section class="sec" id="t4-dvar">
<h2><span class="num">3</span>Duration alapú VaR: egyetlen kockázati tényező</h2>
<p>Az előadás képlete delta-normál esetben: $\text{VaR}_{\text{kötvény}} = D_{\text{mod}}\cdot P\cdot\text{VaR}(\%)_{\text{hozamváltozás}}$. A lépések:</p>
<ol class="steps">
  <li><span class="who">1. lépés</span><b>A hozamváltozás szórása.</b> A kötvény lejárati hozamának (vagy a hozzá legközelebbi referenciahozamnak) a napi változásaiból becsüljük, bázispontban, például EWMA-val (3. tétel). A változást abszolút értékben mérjük, nem százalékosan: a kamatoknál a „hozam hozama” értelmetlen lenne.</li>
  <li><span class="who">2. lépés</span><b>A hozamváltozás VaR-ja.</b> $\text{VaR}(\Delta y) = z_\alpha\,\sigma(\Delta y)\sqrt{T}$: az a hozamemelkedés, amelyet a megadott valószínűséggel nem lép túl a piac.</li>
  <li><span class="who">3. lépés</span><b>Átfordítás árra.</b> A módosított durationnel és az árfolyammal szorzunk: $\text{VaR} = D^{*}\cdot P\cdot\text{VaR}(\Delta y)$. Portfóliónál a portfólió módosított durationje a kötvények durationjeinek piaci értékkel súlyozott átlaga.</li>
  <li><span class="who">4. lépés</span><b>Ellenőrzés teljes újraértékeléssel.</b> Ha a hozamváltozás nagy (hosszú horizont, hosszú lejárat), kiszámoljuk a pontos árat a sokkolt hozamon: $\text{VaR} = P(y) - P(y + \text{VaR}(\Delta y))$. A kettő különbsége a konvexitás hatása.</li>
</ol>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Számpélda</span><p>100 millió Ft-os állampapír-portfólió, $D^{*} = 3$, a hozam napi szórása 8 bp. A DV01 = $3\cdot 100\,000\,000\cdot 0{,}0001 = 30\,000$ Ft/bp. Az 1 napos 99%-os VaR: $2{,}326\cdot 8\cdot 30\,000 = 558\,240$ Ft; a 10 napos: $558\,240\cdot\sqrt{10} = 1\,765\,300$ Ft.</p></div>
  <div class="fcard"><span class="flabel">Mi az a „bond price volatility”?</span><p>Az előadás kérdése. Egy zérókupon kötvény árának napi százalékos szórása: $\sigma(\Delta P/P) \approx D^{*}\sigma(\Delta y)$. Egy 5 éves zérókupon kötvénynél 6%-os hozam mellett $D^{*} = 5/1{,}06 = 4{,}72$; ha a hozam napi szórása 10,6 bp, akkor az ár szórása $4{,}72\cdot 0{,}106\% = 0{,}50\%$, ez éppen Hull példájának 5 éves értéke.</p></div>
</div>
<p>Az alábbi ábra azt mutatja, hogyan nő a VaR a futamidővel, és mekkora a hiba, ha a konvexitást elhanyagoljuk. Figyeld meg: long pozícióban a duration felülbecsüli a veszteséget (óvatos), short pozícióban alábecsüli (veszélyes).</p>
<div class="viz" id="viz-dvar"></div>
</section>

<section class="sec" id="t4-cfmap">
<h2><span class="num">4</span>Cash-flow leképezés: a hozamgörbe pontjaira</h2>
<p>Ha nem akarjuk feltételezni, hogy a görbe párhuzamosan mozog, minden pénzáramot külön kockázati tényezőnek kellene tekinteni. Ez lehetetlen: minden nap minden lejáratra kellene volatilitás és korreláció. A megoldás (RiskMetrics, Hull): kiválasztunk kb. 10 <b>sztenderd lejáratot</b> (1 hó, 3 hó, 6 hó, 1, 2, 5, 7, 10, 30 év), ezek zérókupon kötvényárai lesznek a piaci változók, és minden pénzáramot a két szomszédos sztenderd lejáratra osztunk szét.</p>
<p>Az előadás ábrája szerint: egy kötvényt először elemi (zérókupon) kötvényekre bontunk (például 8, 20, 32, 44 hónapos kifizetések), majd az elemi kötvényeket lebontjuk sztenderd pozíciókra (12, 24 hónapos stb.) úgy, hogy <b>az új pénzáramlások jelenértéke és kockázata (szórásnégyzete) se változzon</b>.</p>
<div class="deal" data-deal="map"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Interpoláljuk a hozamot és a volatilitást</span>$$r_{6,5} = 6\% + \tfrac{1{,}5}{2}(7\% - 6\%) = 6{,}75\%, \quad \sigma_{6,5} = 0{,}56\%$$</div>
  <div class="fcard"><span class="flabel">2. A jelenérték</span>$$PV = \frac{10\,000}{1{,}0675^{6,5}} = 6\,540$$</div>
  <div class="fcard"><span class="flabel">3. A variancia egyezése</span>$$\sigma_{6,5}^2 = \alpha^2\sigma_5^2 + (1 - \alpha)^2\sigma_7^2 + 2\rho\,\alpha(1 - \alpha)\,\sigma_5\sigma_7$$</div>
</div>
<p>A 3. egyenlet $\alpha$-ra másodfokú. Hull számaival ($\sigma_5 = 0{,}50\%$, $\sigma_7 = 0{,}58\%$, $\rho = 0{,}6$) a két gyök 0,074 és 1,288; csak a $[0, 1]$ közötti értelmes, mert a jelenértéket nem akarjuk negatív és 100%-nál nagyobb részekre bontani. Így $6\,540\cdot 0{,}074 = 484$ dollár kerül az 5 éves és $6\,540\cdot 0{,}926 = 6\,056$ dollár a 7 éves pontra. Próbáld ki más időpontokkal és korrelációval:</p>
<div class="viz" id="viz-cfmap"></div>
<h3>Egy egyszerűbb változat: kulcsidőpont-érzékenységek</h3>
<p>Hull a 14. fejezetben egy másik, a gyakorlatban elterjedt utat is bemutat (ez a modellépítő, delta alapú megközelítés). A kockázati tényezők itt nem a zérókupon árak, hanem a sztenderd lejáratok <b>hozamai</b>, és minden ponthoz kiszámoljuk a portfólió érzékenységét (deltáját): $\delta_i = \Delta P/\Delta r_i$, ha csak az $i$-edik pont hozamát mozdítjuk el 1 bp-tel, a köztes lejáratokat lineárisan interpolálva. Egy 3,5 éves pénzáramra vonatkozó $X$ kitettség így $0{,}75X$ a 3 éves és $0{,}25X$ az 5 éves hozamra. Ezeknek a deltáknak az összege éppen a párhuzamos eltolódásra vonatkozó DV01, a portfólió szórása pedig</p>
$$\sigma_P = \sqrt{\sum_{i=1}^{n}\sum_{j=1}^{n}\rho_{ij}\,\delta_i\,\delta_j\,\sigma_i\,\sigma_j}$$
<p>ahol $\sigma_i$ az $i$-edik hozam napi változásának szórása bázispontban, $\rho_{ij}$ a korreláció. Ez pontosan a 3. tétel portfólióképlete, csak részvények helyett a hozamgörbe pontjaival.</p>
</section>

<section class="sec" id="t4-gorbe">
<h2><span class="num">5</span>Ha a görbe nem párhuzamosan mozog</h2>
<p>A duration modell gyenge pontja a legjobban két azonos durationű portfólión látszik. A <b>golyóportfólió</b> (bullet) egyetlen, 5 éves zérókupon kötvény; a <b>súlyzóportfólió</b> (barbell) 2 és 10 éves zérókupon kötvények keveréke, a jelenérték 62,5%-a a 2 éves, 37,5%-a a 10 éves papírban. A durationjük azonos: $0{,}625\cdot 2 + 0{,}375\cdot 10 = 5$ év. A duration modell szerint tehát ugyanakkora a kockázatuk.</p>
<p>A hozamgörbe alakját itt a <b>Nelson–Siegel-modellel</b> írjuk le (1987), amelyet sok jegybank, köztük az EKB is használ a görbe illesztésére. A modell három paramétere pont a három tipikus mozgásnak felel meg:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Nelson–Siegel görbe</span>$$y(t) = \beta_0 + \beta_1\,\frac{1 - e^{-t/\tau}}{t/\tau} + \beta_2\left(\frac{1 - e^{-t/\tau}}{t/\tau} - e^{-t/\tau}\right)$$</div>
  <div class="fcard"><span class="flabel">A paraméterek jelentése</span><p>$\beta_0$: a hosszú távú szint (minden lejáratot egyformán mozgat). $\beta_1$: a rövid vég eltérése; a hatása a lejárattal elhal, ezért meredekséget szabályoz. $\beta_2$: púp a középső lejáratokon (görbület). $\tau$: hol van a púp (itt 2 év).</p></div>
</div>
<div class="viz" id="viz-shift"></div>
<p>A tanulság: egy portfólió kamatkockázatát egyetlen szám (duration) csak párhuzamos eltolódásra írja le. A <b>kulcsidőpont-durationök</b> (key rate durations) halmaza viszont minden görbeváltozást kezel: a golyóportfóliónak minden érzékenysége az 5 éves ponton van, a súlyzóportfólióé a 2 és a 10 éves ponton.</p>
</section>

<section class="sec" id="t4-pca">
<h2><span class="num">6</span>Főkomponens-elemzés: a görbe tipikus mozgásai</h2>
<p>A sztenderd lejáratok hozamváltozásai erősen korrelálnak (Hull 14.2 táblázatában a 10 és 15 éves hozam korrelációja 0,98). Sok, erősen korreláló változó helyett elég néhány független „alapmozgással” dolgozni. A főkomponens-elemzés ezeket keresi meg:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A felbontás</span>$$\Delta r_j = \sum_{k=1}^{n} L_{jk}\,f_k$$<p>$\Delta r_j$ a $j$-edik lejárat hozamváltozása, $L_{jk}$ a faktorterhelés (factor loading), $f_k$ a faktorpontszám (factor score) az adott napon.</p></div>
  <div class="fcard"><span class="flabel">A tulajdonságok</span>$$\operatorname{Cov}(f_k, f_l) = 0,\quad \sum_j L_{jk}^2 = 1$$<p>A faktorok korrelálatlanok, a terhelések egységnyi hosszúak. A faktorok varianciáinak összege a hozamok teljes varianciája.</p></div>
  <div class="fcard"><span class="flabel">A magyarázott hányad</span>$$\frac{s_1^2}{\sum_k s_k^2} = \frac{11{,}54^2}{152{,}5} = 87{,}3\%$$<p>$s_k$ a $k$-adik faktorpontszám szórása (bp). Az első kettő 95,6%-ot, az első három 97,7%-ot magyaráz.</p></div>
</div>
<p>Hull az amerikai állampapírhozamok 2010–2020 közötti napi változásain végezte el az elemzést (8 lejárat: 1, 2, 3, 5, 7, 10, 20, 30 év). Az első faktor (PC1) mindenhol azonos előjelű: <b>szinteltolódás</b>. A második (PC2) a rövid lejáratokat (1–7 év) az egyik, a hosszúakat (10–30 év) a másik irányba mozdítja: <b>csavarodás, meredekségváltozás</b>. A harmadik (PC3) a két véget az egyik, a közepét a másik irányba: <b>görbület</b>. Az előjelek önkényesek: egy faktor összes terhelését megfordítva ugyanazt a modellt kapjuk.</p>
<div class="viz" id="viz-pca"></div>
<h3>A VaR főkomponensekkel</h3>
<p>Ha a portfólió kulcsidőpont-érzékenységei $\delta_j$ (millió dollár per bázispont, Hull 14.5 táblázata), akkor a $k$-adik faktorra vonatkozó kitettség $e_k = \sum_j \delta_j L_{jk}$, és mivel a faktorok korrelálatlanok, a portfólió értékváltozásának szórása egyszerűen</p>
$$\Delta P = \sum_{k} e_k f_k \quad\Rightarrow\quad \sigma_P = \sqrt{\sum_{k=1}^{K} e_k^2\,s_k^2}, \qquad \text{VaR} = z_\alpha\,\sigma_P$$
<p>Ez a korrelációs mátrixos képlet egyszerűsített változata: a főkomponensek „elforgatják” a koordináta-rendszert úgy, hogy a mátrix átlós legyen. Hull két faktorral számol: $e_1 = -1{,}99$, $e_2 = -3{,}06$, $\sigma_P = 25{,}45$, az 1 napos 99%-os VaR 59,2 millió dollár, az ES 67,9 millió dollár (a pontos, kerekítés nélküli terhelésekkel 59,3 és 68,0).</p>
<div class="viz" id="viz-pcavar"></div>
</section>

<section class="sec" id="t4-modszerek">
<h2><span class="num">7</span>A módszerek összevetése</h2>
<table class="t"><tr><th>A görbe mozgásának modellje</th><th>Kockázati tényezők</th><th>Előny</th><th>Hátrány</th></tr>
<tr><td><b>Párhuzamos eltolódás</b> (duration)</td><td>1: a lejárati hozam</td><td>Egyszerű, egy szám (DV01) a kockázat, könnyű limitálni és fedezni.</td><td>A meredekség és görbület kockázatát nem látja; fedezett portfóliónál nullát mutat.</td></tr>
<tr><td><b>Duration + konvexitás</b></td><td>1, másodrendben</td><td>Nagy hozamváltozásnál is pontos (párhuzamos eltolódásra).</td><td>A hozamváltozás már nem normális → a VaR nem a szórás egyszerű többszöröse.</td></tr>
<tr><td><b>Cash-flow leképezés</b> (RiskMetrics)</td><td>~10 zérókupon ár</td><td>Minden görbemozgást kezel; jelenértéket és varianciát megőriz.</td><td>Sok volatilitás és korreláció; a leképezés lineáris, opcióknál nem elég.</td></tr>
<tr><td><b>Kulcsidőpont-delták</b> (Hull 14.2)</td><td>~10 hozam</td><td>A deltákból a DV01 felbontása; könnyen értelmezhető kockázati jelentés.</td><td>Ugyanúgy nagy korrelációs mátrix kell; a mátrix becslése zajos.</td></tr>
<tr><td><b>Főkomponensek</b></td><td>2–3 független faktor</td><td>Kevés paraméter, diagonális kovariancia, gazdasági értelmezés (szint, meredekség, görbület).</td><td>A kimaradt faktorok kockázata elvész; a terhelések időben változhatnak.</td></tr>
<tr><td><b>Historikus szimuláció</b></td><td>a teljes görbe múltbeli napi változásai</td><td>Nincs eloszlásfeltevés, a görbe valódi mozgásait használja, teljes újraértékelés.</td><td>Lassú, sok adat kell; a múltbeli időszak meghatározza az eredményt.</td></tr>
<tr><td><b>Monte Carlo kamatlábmodellel</b></td><td>a rövid kamat vagy a teljes görbe (Vasicek, CIR, HJM)</td><td>Opciós termékekre, hosszú horizontra is; arbitrázsmentes görbék.</td><td>Modellkockázat; kalibrálás kell. (Kamatlábmodellek tárgy.)</td></tr>
</table>
<ol class="steps">
  <li><span class="who">Back office</span><b>Pénzáramlások felírása.</b> Minden kötvényre és kamatpozícióra (swap, FRA, betét) felírják a jövőbeli kifizetéseket és időpontjukat; változó kamatozású lábnál csak a következő fixálásig ismert a kifizetés.</li>
  <li><span class="who">Piaci adatok</span><b>Hozamgörbe építése.</b> Az aznapi állampapír-árakból (ÁKK referenciahozamok), bankközi kamatokból (BUBOR) és swaprátákból felépítik a zérókupon görbét a sztenderd lejáratokra.</li>
  <li><span class="who">Kockázatkezelés</span><b>Leképezés.</b> A választott modell szerint: duration (portfólió $D^{*}$ és DV01), kulcsidőpont-delták, vagy a pénzáramok sztenderd pontokra osztása (RiskMetrics).</li>
  <li><span class="who">Kockázatkezelés</span><b>Volatilitás és korreláció.</b> A sztenderd pontok hozamváltozásaiból EWMA-val vagy GARCH-csal becsülik a szórásokat és a korrelációkat, illetve a főkomponenseket.</li>
  <li><span class="who">Kockázatkezelés</span><b>VaR és ES.</b> Kiszámolják a portfólió VaR-ját (például 99%, 10 nap, ahogy a belső modell szabályozás előírja), és összevetik a limittel.</li>
  <li><span class="who">Kontroll</span><b>Visszatesztelés.</b> A tényleges napi eredményeket összevetik az előző napi VaR-ral (2. tétel, közlekedési lámpa). Sok túllépés esetén a modellt, például a görbemozgás modelljét, felül kell vizsgálni.</li>
</ol>
</section>

<section class="sec" id="t4-fedezes">
<h2><span class="num">8</span>Ha a VaR túllépi a limitet: a kockázat csökkentése</h2>
<p>Az 1. házi feladat 4. kérdése: a kockázatkezelési rendszer jelzi, hogy a kiszámolt VaR 20%-kal meghaladja a limitet. Milyen ügyletet kell kötni, és mekkora összegben? Duration-modellben a VaR arányos a DV01-gyel, így a DV01-et kell a limit arányában csökkenteni:</p>
$$\frac{\text{VaR}_{\text{új}}}{\text{VaR}} = \frac{1}{1{,}2} \;\Rightarrow\; \text{DV01}_{\text{új}} = \frac{\text{DV01}}{1{,}2}, \qquad \Delta\text{DV01} = \text{DV01}\left(1 - \frac{1}{1{,}2}\right) = 16{,}7\%\cdot\text{DV01}$$
<div class="deal" data-deal="hedge"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">(a) Eladás</span><p>A fenti 100 millió Ft-os, $D^{*} = 3$ portfólió (DV01 = 30 000 Ft) esetén 5 000 Ft/bp DV01-et kell leépíteni. Ha arányosan adunk el minden papírból, az a portfólió 16,7%-a, kb. 16,7 millió Ft. Ha csak a leghosszabb durationű papírból adunk el, kevesebb is elég.</p></div>
  <div class="fcard"><span class="flabel">(b) Kamatcsere (payer swap)</span><p>Egy 5 éves, fix fizető swap DV01-je 1 millió Ft névértékre kb. 410 Ft/bp (a fix láb $D^{*} \approx 4{,}3$, ebből levonva a változó láb rövid durationjét). A szükséges névérték: $5\,000/410 \approx 12{,}2$ millió Ft. A kötvények megmaradnak, a kamatkockázat csökken.</p></div>
  <div class="fcard"><span class="flabel">(c) Határidős eladás, short pozíció</span><p>Kötvény-határidős eladásával vagy repóban kölcsönvett kötvény eladásával (short) is csökkenthető a duration. Ezt a házi feladat is elfogadja, ha az összeg a DV01-ből helyesen van kiszámolva.</p></div>
</div>
<div class="deal" data-deal="hedge-cf"></div>
<h3>Hogyan jön létre a fedező kamatcsere?</h3>
<ol class="steps">
  <li><span class="who">Előfeltétel</span><b>Keretszerződés.</b> Az alapkezelő és a bank ISDA (vagy hazai, Bankszövetségi) keretszerződést köt, a hozzá tartozó biztosítéki melléklettel (CSA), amely előírja a napi letétcserét.</li>
  <li><span class="who">Front office</span><b>Ajánlatkérés.</b> Az üzletkötő megadja a lejáratot (5 év), a névértéket (12 millió Ft) és az irányt (fixet fizet). A bank árajánlata a fix swapráta, például 6,00%.</li>
  <li><span class="who">Front office</span><b>Kötés.</b> Telefonon (rögzített vonalon) vagy elektronikus platformon; a kötés pillanatától a bank és az alap is kitett a kamatváltozásnak, ellentétes irányban.</li>
  <li><span class="who">Back office</span><b>Visszaigazolás.</b> Mindkét fél írásban megerősíti az ügylet adatait (confirmation); az EMIR szerint a kereskedési adattárnak is jelenteni kell.</li>
  <li><span class="who">Kockázatkezelés</span><b>Beépítés a VaR-ba.</b> A swap fix lábát a sztenderd lejáratokra képezik (negatív jelenértékkel), a változó lábat a következő fixálás időpontjára. A portfólió DV01-je és VaR-ja másnaptól a limit alatt van.</li>
</ol>
</section>

<section class="sec" id="t4-hibak">
<h2><span class="num">9</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A hozamváltozást százalékos (relatív) változásként kezelni.</b><p class="ok">✓ A kamatoknál abszolút változással (bázisponttal) számolunk: $\Delta y = y_t - y_{t-1}$. Így $\text{VaR} = D^{*}P\,z\,\sigma(\Delta y)$.</p></div>
  <div class="bad"><b>✗ A Macaulay-durationnel szorozni a módosított helyett.</b><p class="ok">✓ Diszkrét kamatozásnál $D^{*} = D/(1 + y/m)$; csak folytonos kamatozásnál egyezik a kettő.</p></div>
  <div class="bad"><b>✗ „Ha a portfólió durationje nulla, nincs kamatkockázata.”</b><p class="ok">✓ Csak párhuzamos eltolódásra immunis. Meredekség- vagy görbületváltozásra veszíthet (lásd Hull 14.5 példáját: DV01 = 1, VaR mégis 59 millió dollár).</p></div>
  <div class="bad"><b>✗ A cash-flow leképezésben a jelenértéket a lejáratok távolsága szerint lineárisan osztani.</b><p class="ok">✓ A RiskMetrics-módszer az α-t a variancia megőrzéséből számolja (másodfokú egyenlet); a lineáris felosztás csak a kulcsidőpont-delták szokásos konvenciója.</p></div>
  <div class="bad"><b>✗ Short kötvénypozíciónál a konvexitást „kedvezőnek” venni.</b><p class="ok">✓ Short pozíciónál a pozitív konvexitás a veszteséget növeli; a duration-VaR ilyenkor alábecsül.</p></div>
  <div class="bad"><b>✗ A főkomponensek számát a magyarázott variancia alapján gépiesen választani.</b><p class="ok">✓ A választás a portfóliótól függ: fedezett (durationsemleges) portfóliónál a 3. és további faktorok is lényegesek lehetnek.</p></div>
</div>
</section>

<section class="sec" id="t4-quiz">
<h2><span class="num">10</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy 10 éves zérókupon kötvény hozama 5% (éves kamatozás). Mennyi a módosított duration és a konvexitás? Mennyit változik az ár 100 bp hozamemelkedésre a közelítésekkel és pontosan?</summary>
<div class="ans">$D = 10$, $D^{*} = 10/1{,}05 = 9{,}524$, $C = \frac{t(t + 1)}{(1 + y)^2} = \frac{110}{1{,}1025} = 99{,}77$. Duration: $-9{,}52\%$; konvexitással: $-9{,}524\% + \tfrac12\cdot 99{,}77\cdot 0{,}01^2 = -9{,}524\% + 0{,}499\% = -9{,}03\%$; pontosan: $(1{,}05/1{,}06)^{10} - 1 = -9{,}04\%$.</div></details>
<details><summary>50 millió Ft-os kötvényportfólió, D* = 4,5, a hozam napi szórása 6 bp. Mennyi a DV01 és a 10 napos 99%-os VaR?</summary>
<div class="ans">$\text{DV01} = 4{,}5\cdot 50\,000\,000\cdot 0{,}0001 = 22\,500$ Ft/bp. $\text{VaR} = 2{,}326\cdot 6\cdot\sqrt{10}\cdot 22\,500 = 2{,}326\cdot 18{,}97\cdot 22\,500 = 993\,000$ Ft (kb. 1 millió Ft, a portfólió 2%-a).</div></details>
<details><summary>A cash-flow leképezésnél mit kell megőrizni, és miért nem elég csak a jelenértéket?</summary>
<div class="ans">A jelenértéket és a kockázatot (varianciát). Ha csak a jelenérték egyezne, bármilyen felosztás jó lenne, de a két sztenderd pont volatilitása és korrelációja miatt a felosztástól függ a szórás. A RiskMetrics-módszer azt az α-t választja, amelyre a leképezett pozíció szórása megegyezik az eredeti (interpolált volatilitású) pénzáraméval.</div></details>
<details><summary>Hull főkomponens-táblázatában PC1 szórása 11,54 bp. Mekkora a 10 éves hozam változása egy szórásnyi PC1-mozgás esetén? És a 2 évesé?</summary>
<div class="ans">10 év: $0{,}428\cdot 11{,}54 = 4{,}94$ bp. 2 év: $0{,}210\cdot 11{,}54 = 2{,}42$ bp. A szinteltolódás tehát nem teljesen párhuzamos: a rövid vég kevésbé mozog.</div></details>
<details><summary>Miért kisebb a súlyzóportfólió vesztesége egy nagy párhuzamos hozamemelkedésnél, mint az azonos durationű golyóportfólióé?</summary>
<div class="ans">Mert a súlyzóportfólió konvexitása nagyobb: a pénzáramai szétszórtabbak (a konvexitás $\sum t^2 w_t$, ami azonos átlagidő mellett a szórással nő: $5^2 + \text{Var}(t)$). Ha viszont a görbe meredekebbé válik (a hosszú hozamok jobban emelkednek), a súlyzóportfólió veszít többet a 10 éves papír miatt.</div></details>
<details><summary>A VaR 20%-kal meghaladja a limitet. A portfólió DV01-je 40 000 Ft/bp, egy 3 éves payer swap DV01-je 1 millió Ft-ra 270 Ft/bp. Mekkora swap kell?</summary>
<div class="ans">A DV01-et $40\,000/1{,}2 = 33\,333$ Ft/bp-re kell csökkenteni, tehát $6\,667$ Ft/bp-tel. A swap névértéke $6\,667/270 \approx 24{,}7$ millió Ft. (Feltevés: párhuzamos eltolódás; ha a swap és a portfólió lejárati szerkezete eltér, maradó görbekockázat marad.)</div></details>
</div>
</section>
`;

  // ---------- 2. Duration és konvexitás ----------
  function vizDur(root) {
    const f = frame(root, 'Árfolyam–hozam görbe: pontos ár, duration és konvexitás', 'Az alapbeállítás Hull 9.3 példája. A szaggatott függőleges vonal a sokkolt hozam.');
    let cm = 0;
    modeButtons(f, ['Folytonos kamatozás (Hull)', 'Éves kamatozás', 'Féléves kamatozás'], i => { cm = i; upd(); });
    const cpn = slider(f.ctr, { label: 'Kupon (évi)', min: 0, max: 0.15, step: 0.005, value: 0.10, format: p1 }, upd);
    const mat = slider(f.ctr, { label: 'Lejárat (év)', min: 1, max: 30, step: 0.5, value: 3, format: n1 }, upd);
    const yld = slider(f.ctr, { label: 'Hozam y', min: 0.005, max: 0.15, step: 0.0025, value: 0.12, format: p2 }, upd);
    const dy = slider(f.ctr, { label: 'Hozamváltozás Δy', min: -0.03, max: 0.03, step: 0.0005, value: 0.01, format: v => (v > 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    function upd() {
      const c = cpn.value, T = cm === 1 ? Math.max(1, Math.round(mat.value)) : mat.value, y0 = yld.value, d = dy.value;
      const b = bond(c, T, y0, cm), P0 = b.P, lo = Math.max(0.0005, y0 - 0.04), hi = y0 + 0.04, ys = [];
      for (let k = 0; k <= 120; k++) ys.push(lo + (hi - lo) * k / 120);
      const exact = ys.map(y => [y, price(c, T, y, cm)]);
      const lin = ys.map(y => [y, P0 * (1 - b.Dm * (y - y0))]);
      const quad = ys.map(y => [y, P0 * (1 - b.Dm * (y - y0) + 0.5 * b.C * (y - y0) ** 2)]);
      const y1 = y0 + d, Pex = price(c, T, y1, cm), Pl = P0 * (1 - b.Dm * d), Pq = P0 * (1 - b.Dm * d + 0.5 * b.C * d * d);
      const pmin = Math.min(...exact.map(p => p[1])), pmax = Math.max(...exact.map(p => p[1]));
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [lo, hi], label: 'Hozam y', format: p1 },
        y: { domain: [Math.max(0, pmin - (pmax - pmin) * 0.1), pmax + (pmax - pmin) * 0.08], label: 'Árfolyam (100 névértékre)', format: n0 },
        legend: [{ label: 'Pontos ár', color: C1 }, { label: 'Duration (érintő)', color: C2 }, { label: 'Duration + konvexitás', color: C4 }],
        series: [{ type: 'line', data: exact, color: C1, width: 3, name: 'Pontos ár' }, { type: 'line', data: lin, color: C2, width: 2, dash: '7 4', name: 'Duration' },
          { type: 'line', data: quad, color: C4, width: 2, dash: '2 3', name: 'Duration + konvexitás' }, { type: 'vline', value: y1, color: MUTED, dash: '4 4' },
          { type: 'points', data: [[y0, P0]], color: MUTED, r: 5, name: 'Mai ár' }, { type: 'points', data: [[y1, Pex]], color: C1, r: 6, name: 'Pontos' },
          { type: 'points', data: [[y1, Pl]], color: C2, r: 5, name: 'Duration' }, { type: 'points', data: [[y1, Pq]], color: C4, r: 4, name: 'Dur. + konv.' }],
        labels: [{ x: y0, y: P0, text: 'ma', dx: 8, dy: -10, anchor: 'start' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>y = ${p2(p[0])}<br>P = ${n3(p[1])}`,
      });
      const ch = v => (v - P0) / P0;
      f.out.innerHTML = `<span>Ár: <b>${n3(P0)}</b></span><span>D = <b>${n3(b.D)}</b> év, D* = <b>${n3(b.Dm)}</b></span><span>Konvexitás C = <b>${n2(b.C)}</b></span><span>DV01 = <b>${n3(b.Dm * P0 * 1e-4)}</b> / 100 névérték</span>
        <span>Árváltozás pontosan: <b>${p2(ch(Pex))}</b></span><span>durationnel: <b>${p2(ch(Pl))}</b></span><span>+ konvexitással: <b>${p2(ch(Pq))}</b></span>`;
      const fl = b.flows, show = fl.length <= 4 ? fl : [fl[0], fl[1], null, fl[fl.length - 1]];
      const dfTex = t => cm === 0 ? String.raw`e^{-${F(y0, 4)}\cdot ${F(t, 1)}}` : String.raw`(1 + ${F(y0 / b.fr, 4)})^{-${F(t * b.fr, 0)}}`;
      explain(f.calc, null, [
        [`<b>1. Az ár</b> a pénzáramok jelenértékeinek összege (${b.fr === 2 ? 'féléves' : 'éves'} kuponfizetés, ${fl.length} kifizetés, ${cm === 0 ? 'folytonos' : cm === 1 ? 'éves' : 'féléves'} kamatozás):`,
          String.raw`P = ${show.map(x => x ? `${F(x.cf, 2)}\\cdot ${dfTex(x.t)}` : '\\dots').join(' + ')} = ${F(P0, 3)}`],
        ['<b>2. A Macaulay-duration</b>: minden időpontot a jelenértékének a teljes árhoz viszonyított arányával (\\(w_t = PV_t/P\\)) súlyozunk:',
          String.raw`D = \sum_t t\,w_t = ${show.map(x => x ? `${F(x.t, 1)}\\cdot ${F(x.pv / P0, 3)}` : '\\dots').join(' + ')} = ${F(b.D, 3)} \text{ év}`],
        [cm === 0 ? '<b>3. A módosított duration</b> folytonos kamatozásnál megegyezik a Macaulay-durationnel:' : `<b>3. A módosított duration</b>: a Macaulay-durationt osztjuk \\((1 + y/m)\\)-mel, ahol \\(m = ${b.fr}\\):`,
          cm === 0 ? String.raw`D^{*} = D = ${F(b.Dm, 3)}` : String.raw`D^{*} = \frac{${F(b.D, 3)}}{1 + ${F(y0, 4)}/${b.fr}} = ${F(b.Dm, 3)}`],
        ['<b>4. A konvexitás</b>: az idő négyzetével (diszkrét esetben \\(t(t + 1/m)\\)-mel) súlyozott átlag, osztva a hozamtényező négyzetével:',
          cm === 0 ? String.raw`C = \sum_t t^2 w_t = ${F(b.C, 3)}` : String.raw`C = \frac{\sum_t t\,(t + 1/${b.fr})\,w_t}{(1 + ${F(y0, 4)}/${b.fr})^2} = ${F(b.C, 3)}`],
        [`<b>5. Az árváltozás ${(d >= 0 ? '+' : '') + n0(d * 10000)} bp hozamváltozásra.</b> A duration a görbe érintője (lineáris), a konvexitás egy másodfokú korrekció:`,
          String.raw`\frac{\Delta P}{P} \approx -${F(b.Dm, 3)}\cdot ${FP(d, 4)} + \tfrac12\cdot ${F(b.C, 2)}\cdot ${FP(d, 4)}^2 = ${Pc(-b.Dm * d, 3)} + ${Pc(0.5 * b.C * d * d, 3)} = ${Pc(ch(Pq), 3)}`],
        ['<b>6. Pontos újraárazás</b> a sokkolt hozammal, és a közelítések hibája:',
          String.raw`\frac{P(y + \Delta y) - P}{P} = \frac{${F(Pex, 3)} - ${F(P0, 3)}}{${F(P0, 3)}} = ${Pc(ch(Pex), 3)}; \quad \text{hiba: } ${Pc(ch(Pl) - ch(Pex), 3)} \text{ (duration)}, \; ${Pc(ch(Pq) - ch(Pex), 4)} \text{ (konvexitással)}`],
        ['A duration-hiba mindig azonos előjelű: az érintő a görbe alatt fut, mert a görbe konvex. A hiba nagyjából \\(\\tfrac12 C(\\Delta y)^2\\), tehát a hozamváltozás négyzetével nő: kis sokknál elhanyagolható, nagynál (hosszú lejárat, 10 napos 99%-os horizont) nem.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Duration-VaR a futamidő függvényében ----------
  function vizDVaR(root) {
    const f = frame(root, 'Kötvény VaR a lejárat függvényében: duration, duration + konvexitás, teljes újraértékelés', 'Egy kötvény 100 millió Ft piaci értékben, éves kamatozás és kuponfizetés. A VaR a pozíció értékének százalékában.');
    let conf = 0.99, T = 10, side = 1;
    const box = document.createElement('div'); box.className = 'controls';
    [['95%, 1 nap', 0.95, 1], ['99%, 1 nap', 0.99, 1], ['99%, 10 nap', 0.99, 10]].forEach(([l, a, t], i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 2 ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { conf = a; T = t; [...box.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); box.appendChild(b); });
    f.ctr.before(box);
    modeButtons(f, ['Long (birtokolja)', 'Short (eladta)'], i => { side = i === 0 ? 1 : -1; upd(); });
    const sig = slider(f.ctr, { label: 'A hozam napi szórása σ(Δy)', min: 0.0002, max: 0.0025, step: 0.0001, value: 0.0008, format: v => n0(v * 10000) + ' bp' }, upd);
    const cpn = slider(f.ctr, { label: 'Kupon', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const yld = slider(f.ctr, { label: 'Hozam y', min: 0.01, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const sel = slider(f.ctr, { label: 'Kiemelt lejárat (a számításhoz)', min: 1, max: 30, step: 1, value: 10, format: v => n0(v) + ' év' }, upd);
    const V = 100e6;
    function upd() {
      const z = -normInv(1 - conf), s = sig.value, c = cpn.value, y = yld.value, dY = z * s * Math.sqrt(T);
      const row = M => { const b = bond(c, M, y, 1), Pw = price(c, M, y + side * dY, 1);
        return { b, dur: b.Dm * dY, dc: b.Dm * dY - side * 0.5 * b.C * dY * dY, full: -side * (Pw - b.P) / b.P }; };
      const Ms = Array.from({ length: 30 }, (_, i) => i + 1), R = Ms.map(row), K = row(sel.value);
      const ymax = Math.max(...R.map(r => Math.max(r.dur, r.dc, r.full)));
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [1, 30], label: 'Lejárat (év)', format: n0 },
        y: { domain: [0, ymax * 1.08], label: 'VaR a pozíció %-ában', format: p0 },
        legend: [{ label: 'Duration (delta-normál)', color: C2 }, { label: 'Duration + konvexitás', color: C4 }, { label: 'Teljes újraértékelés', color: C1 }],
        series: [{ type: 'line', data: Ms.map((M, i) => [M, R[i].dur]), color: C2, width: 2.5, dash: '7 4', name: 'Duration' },
          { type: 'line', data: Ms.map((M, i) => [M, R[i].dc]), color: C4, width: 2, dash: '2 3', name: 'Duration + konvexitás' },
          { type: 'line', data: Ms.map((M, i) => [M, R[i].full]), color: C1, width: 3, name: 'Teljes újraértékelés' }, { type: 'vline', value: sel.value, color: MUTED, dash: '3 3' },
          { type: 'points', data: [[sel.value, K.full]], color: C1, r: 5, name: 'Kiemelt' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])} év<br>VaR = ${p2(p[1])}`,
      });
      const err = (K.dur - K.full) / K.full;
      f.out.innerHTML = `<span>Hozamsokk: <b>${side > 0 ? '+' : '−'}${n1(dY * 10000)} bp</b></span><span>${n0(sel.value)} éves: D* = <b>${n2(K.b.Dm)}</b>, C = <b>${n1(K.b.C)}</b></span><span>VaR durationnel: <b>${ft(K.dur * V)} Ft</b></span><span>teljes újraértékeléssel: <b>${ft(K.full * V)} Ft</b></span><span>A duration ${err > 0 ? 'felül' : 'alá'}becsül: <b>${p1(Math.abs(err))}</b></span>`;
      explain(f.calc, null, [
        ['<b>1. A hozamváltozás VaR-ja</b>: a szorzó, a napi szórás és az idő gyöke. Ennyivel ' + (side > 0 ? 'emelkedik' : 'csökken') + ' legfeljebb a hozam a megadott valószínűséggel (' + (side > 0 ? 'long pozíció az emelkedéstől veszít' : 'short pozíció a csökkenéstől veszít') + '):',
          String.raw`\text{VaR}(\Delta y) = ${F(z, 3)}\cdot ${F(s * 10000, 0)}\text{ bp}\cdot\sqrt{${T}} = ${F(dY * 10000, 1)}\text{ bp}`],
        [`<b>2. A ${n0(sel.value)} éves kötvény</b> (kupon ${p1(c)}, hozam ${p2(y)}) módosított durationje és konvexitása:`,
          String.raw`D = ${F(K.b.D, 3)}, \quad D^{*} = \frac{${F(K.b.D, 3)}}{1 + ${F(y, 4)}} = ${F(K.b.Dm, 3)}, \quad C = ${F(K.b.C, 2)}`],
        ['<b>3. Duration alapú (delta-normál) VaR</b>, az előadás képlete szerint:',
          String.raw`\text{VaR} = D^{*}\cdot P\cdot\text{VaR}(\Delta y) = ${F(K.b.Dm, 3)}\cdot 100\,000\,000\cdot ${F(dY, 5)} = ${FT(K.dur * V)} \text{ Ft}`],
        ['<b>4. Konvexitással korrigálva.</b> Long pozíciónál a konvexitás csökkenti a veszteséget, shortnál növeli:',
          String.raw`\text{VaR} \approx \Big(D^{*}\,\Delta y ${side > 0 ? '-' : '+'} \tfrac12 C\,\Delta y^2\Big) P = \big(${Pc(K.b.Dm * dY, 3)} ${side > 0 ? '-' : '+'} ${Pc(0.5 * K.b.C * dY * dY, 3)}\big)\cdot P = ${FT(K.dc * V)} \text{ Ft}`],
        ['<b>5. Teljes újraértékelés</b>: a kötvényt a sokkolt hozammal újraárazzuk. Ez a „pontos” érték, ha a hozamváltozás valóban ekkora:',
          String.raw`\text{VaR} = \frac{|P(y ${side > 0 ? '+' : '-'} ${F(dY, 5)}) - P(y)|}{P(y)}\cdot V = ${Pc(K.full, 3)}\cdot 100\,000\,000 = ${FT(K.full * V)} \text{ Ft}`],
        ['A lejárattal a duration közel lineárisan nő (kuponos kötvénynél egy határ felé tart), ezért a VaR is. A konvexitás hatása a sokk négyzetével arányos: 10 napos, 99%-os horizonton és 15–30 éves lejáratnál már néhány százalékos eltérés.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Cash-flow leképezés ----------
  function vizCF(root) {
    const f = frame(root, 'Cash-flow leképezés (RiskMetrics): a jelenérték és a variancia megőrzése', 'A 5 és 7 éves hozam és volatilitás Hull példájából való; a többi sztenderd pont adatai szemléltetők.');
    const VX = [1, 2, 3, 5, 7, 10], RT = [0.040, 0.046, 0.051, 0.060, 0.070, 0.074], VOL = [0.0012, 0.0022, 0.0032, 0.0050, 0.0058, 0.0075];
    const tt = slider(f.ctr, { label: 'A pénzáram időpontja t (év)', min: 1, max: 10, step: 0.25, value: 6.5, format: n2 }, upd);
    const rho = slider(f.ctr, { label: 'A két szomszédos pont árainak korrelációja ρ', min: -0.5, max: 1, step: 0.01, value: 0.6, format: n2 }, upd);
    const amt = 10000;
    const g1 = document.createElement('div'), g2 = document.createElement('div');
    function upd() {
      const t = tt.value, r = rho.value;
      let i = VX.findIndex(v => v >= t); if (i <= 0) i = 1;
      const a = VX[i - 1], b = VX[i], h = (t - a) / (b - a);
      const rt = RT[i - 1] + h * (RT[i] - RT[i - 1]), st = VOL[i - 1] + h * (VOL[i] - VOL[i - 1]), s1 = VOL[i - 1], s2 = VOL[i];
      const PV = amt / Math.pow(1 + rt, t);
      const A = s1 * s1 + s2 * s2 - 2 * r * s1 * s2, B = -2 * s2 * s2 + 2 * r * s1 * s2, Cq = s2 * s2 - st * st, disc = B * B - 4 * A * Cq;
      const roots = disc >= 0 && A > 1e-14 ? [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)] : [];
      const ok = roots.filter(x => x >= -1e-9 && x <= 1 + 1e-9), al = ok.length ? Math.min(1, Math.max(0, ok[0])) : NaN;
      const sm = x => Math.sqrt(Math.max(0, x * x * s1 * s1 + (1 - x) ** 2 * s2 * s2 + 2 * r * x * (1 - x) * s1 * s2));
      f.plot.innerHTML = ''; f.plot.className = 'plot twin'; f.plot.append(g1, g2);
      const segs = [{ type: 'segment', from: [t, 0], to: [t, PV], color: C4, width: 10 }];
      if (isFinite(al)) segs.push({ type: 'segment', from: [a, 0], to: [a, al * PV], color: C1, width: 10 }, { type: 'segment', from: [b, 0], to: [b, (1 - al) * PV], color: C2, width: 10 });
      draw(g1, {
        width: 420, height: 300, autoFit: false,
        x: { domain: [0, 10.5], label: 'Lejárat (év)', format: n0 }, y: { domain: [0, 10000], label: 'Jelenérték ($)', format: n0 },
        legend: [{ label: 'Eredeti PV', color: C4 }, { label: `${a} éves pont`, color: C1 }, { label: `${b} éves pont`, color: C2 }],
        series: segs.concat([{ type: 'points', data: VX.map(v => [v, 0]), color: MUTED, r: 3, ring: false, name: 'Sztenderd lejárat' }]),
        labels: [{ x: t, y: PV, text: n0(PV), dy: -10 }].concat(isFinite(al) ? [{ x: a, y: al * PV, text: n0(al * PV), dy: -10 }, { x: b, y: (1 - al) * PV, text: n0((1 - al) * PV), dy: -10 }] : []),
        tooltip: (p, s) => `${s.name}: ${n0(p[0])} év`,
      });
      const xs = Array.from({ length: 81 }, (_, k) => -0.2 + 1.6 * k / 80);
      draw(g2, {
        width: 420, height: 300,
        x: { domain: [-0.2, 1.4], label: 'α (az alsó pontra jutó hányad)', format: n1 }, y: { domain: [0, Math.max(s1, s2, st) * 100 * 1.25], label: 'A leképezett pozíció szórása (%)', format: n2 },
        legend: [{ label: 'σ(α)', color: C1 }, { label: `cél: σ(${n2(t)}) = ${n3(st * 100)}%`, color: C4 }],
        series: [{ type: 'line', data: xs.map(x => [x, sm(x) * 100]), color: C1, width: 2.5, name: 'σ(α)' },
          { type: 'hline', value: st * 100, color: C4, dash: '6 4' }, { type: 'vline', value: 0, color: MUTED, dash: '2 4' }, { type: 'vline', value: 1, color: MUTED, dash: '2 4' },
          { type: 'points', data: roots.filter(x => x > -0.2 && x < 1.4).map(x => [x, st * 100]), color: C4, r: 5, name: 'Gyök' }],
        tooltip: (p, s) => `${s.name}<br>α = ${n3(p[0])}<br>σ = ${n3(p[1])}%`,
      });
      const z = 2.326;
      const linA = (b - t) / (b - a);
      f.out.innerHTML = isFinite(al) ? `<span>Interpolált hozam: <b>${p2(rt)}</b>, volatilitás: <b>${n3(st * 100)}%</b></span><span>PV = <b>${n0(PV)} $</b></span><span>α = <b>${n3(al)}</b>: ${a} évre <b>${n0(al * PV)} $</b>, ${b} évre <b>${n0((1 - al) * PV)} $</b></span><span>1 napos 99% VaR: <b>${n0(z * st * PV)} $</b></span><span>Lineáris (kulcsidőpont) felosztás: ${n0(linA * 100)}% / ${n0(100 - linA * 100)}%</span>`
        : `<span>Ezzel a korrelációval nincs 0 és 1 közötti megoldás: a két pont együtt nem tudja visszaadni a célvolatilitást. Válassz nagyobb ρ-t!</span>`;
      explain(f.calc, null, [
        [`<b>1. A szomszédos sztenderd pontok</b> a ${n2(t)} éves pénzáramhoz: ${a} és ${b} év. A hozamot és az ár volatilitását lineárisan interpoláljuk (a súly \\(h = (t - ${a})/(${b} - ${a}) = ${F(h, 3)}\\)):`,
          String.raw`r_{t} = ${Pc(RT[i - 1], 2)} + ${F(h, 3)}\cdot(${Pc(RT[i], 2)} - ${Pc(RT[i - 1], 2)}) = ${Pc(rt, 3)}, \qquad \sigma_{t} = ${F(s1 * 100, 2)}\% + ${F(h, 3)}\cdot(${F(s2 * 100, 2)}\% - ${F(s1 * 100, 2)}\%) = ${F(st * 100, 3)}\%`],
        ['<b>2. A jelenérték</b> az interpolált hozammal:', String.raw`PV = \frac{10\,000}{(1 + ${F(rt, 4)})^{${F(t, 2)}}} = ${F(PV, 1)}`],
        ['<b>3. A variancia egyezése.</b> Ha \\(\\alpha\\) hányadot teszünk az alsó, \\(1 - \\alpha\\) hányadot a felső pontra, a leképezett pozíció varianciája egyenlő legyen az eredetiével:',
          String.raw`${F(st * 100, 3)}^2 = ${F(s1 * 100, 2)}^2\alpha^2 + ${F(s2 * 100, 2)}^2(1 - \alpha)^2 + 2\cdot ${FP(r, 2)}\cdot ${F(s1 * 100, 2)}\cdot ${F(s2 * 100, 2)}\,\alpha(1 - \alpha)`],
        ['<b>4. Rendezve másodfokú egyenlet</b> \\(\\alpha\\)-ra (\\(a\\alpha^2 + b\\alpha + c = 0\\), a számok %²-ben):',
          String.raw`${F(A * 1e4, 4)}\,\alpha^2 ${B < 0 ? '-' : '+'} ${F(Math.abs(B) * 1e4, 4)}\,\alpha ${Cq < 0 ? '-' : '+'} ${F(Math.abs(Cq) * 1e4, 4)} = 0 \;\Rightarrow\; \alpha = ${roots.length ? roots.map(x => F(x, 4)).join('\\text{ vagy }') : '\\text{nincs valós gyök}'}`],
        [isFinite(al) ? '<b>5. A 0 és 1 közötti gyököt választjuk</b>, és a jelenértéket ennek arányában osztjuk szét. A kapott két zérókupon pozíció jelenértéke együtt az eredeti, a varianciája is az eredeti:' : '<b>5. Nincs 0 és 1 közötti gyök.</b> A RiskMetrics ilyenkor az egész jelenértéket a közelebbi pontra teszi.',
          isFinite(al) ? String.raw`${F(PV, 1)}\cdot ${F(al, 4)} = ${F(al * PV, 1)} \;\; (${a}\text{ év}), \qquad ${F(PV, 1)}\cdot ${F(1 - al, 4)} = ${F((1 - al) * PV, 1)} \;\; (${b}\text{ év})` : null],
        ['<b>6. A VaR</b> ebből egyszerű: a leképezett pozíció napi szórása dollárban \\(PV\\cdot\\sigma_t\\), a 99%-os 1 napos VaR ennek 2,326-szorosa. Egy teljes kötvénynél minden pénzáramot így képezünk le, a sztenderd pontokon összeadjuk, és a 3. tétel mátrixos képletével számolunk.',
          String.raw`\text{VaR}_{99\%} = 2{,}326\cdot ${F(PV, 1)}\cdot ${F(st * 100, 3)}\% = ${F(z * st * PV, 1)} \text{ \$}`],
        [`Összevetés: a kulcsidőpont-delták szokásos lineáris felosztása a ${n2(t)} éves kitettséget ${n3(linA)} : ${n3(1 - linA)} arányban osztaná, ami az α-tól eltér: a RiskMetrics a varianciát őrzi meg, a lineáris szabály a hozamérzékenységet.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Nem párhuzamos eltolódás: golyó vs. súlyzó ----------
  function vizShift(root) {
    const f = frame(root, 'Golyó- és súlyzóportfólió: azonos duration, eltérő görbekockázat', 'Mindkét portfólió jelenértéke 100, durationje 5 év (folytonos kamatozás, zérókupon kötvények). A görbe a Nelson–Siegel-modell szerint mozog (τ = 2 év).');
    const tau = 2, B0 = 0.065, B1 = -0.025, B2 = 0.015;
    const L1 = t => t <= 1e-9 ? 1 : (1 - Math.exp(-t / tau)) / (t / tau), L2 = t => L1(t) - Math.exp(-t / tau);
    const curve = (b0, b1, b2) => t => b0 + b1 * L1(t) + b2 * L2(t);
    const box = document.createElement('div'); box.className = 'controls';
    const d0 = slider(f.ctr, { label: 'Δβ₀ szint', min: -0.02, max: 0.02, step: 0.0005, value: 0.01, format: v => (v > 0 ? '+' : '') + bp(v) }, upd);
    const d1 = slider(f.ctr, { label: 'Δβ₁ rövid vég (meredekség)', min: -0.02, max: 0.02, step: 0.0005, value: 0, format: v => (v > 0 ? '+' : '') + bp(v) }, upd);
    const d2 = slider(f.ctr, { label: 'Δβ₂ görbület (púp)', min: -0.03, max: 0.03, step: 0.0005, value: 0, format: v => (v > 0 ? '+' : '') + bp(v) }, upd);
    [['Párhuzamos +100 bp', 0.01, 0, 0], ['Meredekedés', 0, -0.015, 0], ['Laposodás', 0, 0.015, 0], ['Púp +150 bp', 0, 0, 0.015], ['Alaphelyzet', 0, 0, 0]].forEach(([l, a, b, c]) => {
      const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = l;
      bt.addEventListener('click', () => { d0.value = a; d1.value = b; d2.value = c; upd(); }); box.appendChild(bt); });
    f.ctr.before(box);
    const PF = { bullet: [[5, 100]], barbell: [[2, 62.5], [10, 37.5]] };
    const g1 = document.createElement('div'), g2 = document.createElement('div');
    function upd() {
      const base = curve(B0, B1, B2), sh = curve(B0 + d0.value, B1 + d1.value, B2 + d2.value), dy = t => sh(t) - base(t);
      const dP = pf => pf.reduce((s, [t, pv]) => s + pv * (Math.exp(-dy(t) * t) - 1), 0);
      const durEst = pf => -5 * 100 * dy(5); // a duration-modell: mindkét portfólió D = 5, a görbe 5 éves pontjának változását látja
      const Ts = Array.from({ length: 61 }, (_, k) => k * 0.5);
      f.plot.innerHTML = ''; f.plot.className = 'plot twin'; f.plot.append(g1, g2);
      draw(g1, {
        width: 420, height: 300,
        x: { domain: [0, 30], label: 'Lejárat (év)', format: n0 }, y: { domain: [0.03, 0.1], label: 'Zérókupon hozam', format: p1 },
        legend: [{ label: 'Mai görbe', color: MUTED }, { label: 'Sokkolt görbe', color: C1 }],
        series: [{ type: 'line', data: Ts.map(t => [t, base(t)]), color: MUTED, width: 2, dash: '6 4', name: 'Mai' }, { type: 'line', data: Ts.map(t => [t, sh(t)]), color: C1, width: 2.5, name: 'Sokkolt' },
          { type: 'points', data: [[5, sh(5)]], color: C4, r: 6, name: 'Golyó (5 év)' }, { type: 'points', data: [[2, sh(2)], [10, sh(10)]], color: C2, r: 6, name: 'Súlyzó (2 és 10 év)' }],
        labels: [{ x: 5, y: sh(5), text: 'golyó', dy: -12 }, { x: 10, y: sh(10), text: 'súlyzó', dy: 16 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n1(p[0])} év: ${p2(p[1])}<br>változás: ${n0(dy(p[0]) * 1e4)} bp`,
      });
      const bu = dP(PF.bullet), ba = dP(PF.barbell), de = durEst(), mx = Math.max(Math.abs(bu), Math.abs(ba), Math.abs(de), 0.5) * 1.05;
      g2.innerHTML = `<div class="dbars">${dbar('Golyó (5 éves zérókupon)', bu, mx, n3(bu))}${dbar('Súlyzó (2 + 10 éves)', ba, mx, n3(ba))}${dbar('Duration-modell (mindkettőre)', de, mx, n3(de))}${dbar('Súlyzó − golyó', ba - bu, mx, n3(ba - bu), true)}</div>
        <p class="small">Az értékváltozás 100-as jelenértékre. Kulcsidőpont-érzékenység (DV01 a ponton, 1 bp-re): golyó: 5 év → ${n3(100 * 5 * 1e-4)}; súlyzó: 2 év → ${n3(62.5 * 2 * 1e-4)}, 10 év → ${n3(37.5 * 10 * 1e-4)}.</p>`;
      f.out.innerHTML = `<span>Hozamváltozás: 2 év <b>${n0(dy(2) * 1e4)} bp</b>, 5 év <b>${n0(dy(5) * 1e4)} bp</b>, 10 év <b>${n0(dy(10) * 1e4)} bp</b></span><span>Golyó: <b>${n3(bu)}</b></span><span>Súlyzó: <b>${n3(ba)}</b></span>`;
      explain(f.calc, null, [
        ['<b>1. A hozamváltozás lejáratonként</b> a Nelson–Siegel-terhelésekkel: a szint minden lejáratot egyformán, a \\(\\beta_1\\) főleg a rövid véget, a \\(\\beta_2\\) a középső lejáratokat mozgatja:',
          String.raw`\Delta y(t) = \Delta\beta_0 + \Delta\beta_1 L_1(t) + \Delta\beta_2 L_2(t): \quad \Delta y(2) = ${F(dy(2) * 1e4, 1)}, \; \Delta y(5) = ${F(dy(5) * 1e4, 1)}, \; \Delta y(10) = ${F(dy(10) * 1e4, 1)} \text{ bp}`],
        ['<b>2. A golyóportfólió</b> pontos újraárazása (folytonos kamatozás, a zérókupon ár \\(e^{-y t}\\)):',
          String.raw`\Delta P_{\text{golyó}} = 100\left(e^{-${FP(dy(5), 5)}\cdot 5} - 1\right) = ${F(bu, 3)}`],
        ['<b>3. A súlyzóportfólió</b> két pozíciója külön mozog:',
          String.raw`\Delta P_{\text{súlyzó}} = 62{,}5\left(e^{-${FP(dy(2), 5)}\cdot 2} - 1\right) + 37{,}5\left(e^{-${FP(dy(10), 5)}\cdot 10} - 1\right) = ${F(ba, 3)}`],
        ['<b>4. A duration-modell</b> mindkét portfóliót egyetlen számmal jellemzi (\\(D = 5\\), \\(P = 100\\)), és egy párhuzamos eltolódást feltételez. Ha a 5 éves hozam változását vesszük alapul:',
          String.raw`\Delta P \approx -D\cdot P\cdot\Delta y = -5\cdot 100\cdot ${FP(dy(5), 5)} = ${F(de, 3)}`],
        ['Párhuzamos eltolódásnál a két portfólió szinte egyformán mozog (a súlyzó kicsit jobban jár a nagyobb konvexitása miatt). Meredekedésnél (a rövid hozam csökken, a hosszú alig változik) vagy púpnál viszont a különbség nagyságrendekkel nagyobb, mint a konvexitás hatása: ezt a kockázatot a duration egyáltalán nem méri.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Főkomponensek ----------
  const PCM = [1, 2, 3, 5, 7, 10, 20, 30];
  const PCL = [[0.083, -0.242, 0.685, -0.682, -0.006, -0.025, -0.021, -0.004], [0.210, -0.465, 0.376, 0.574, -0.517, -0.031, 0.011, -0.008], [0.286, -0.467, 0.006, 0.185, 0.728, 0.347, 0.106, -0.074],
    [0.386, -0.315, -0.332, -0.145, 0.061, -0.604, -0.348, 0.361], [0.430, -0.099, -0.349, -0.265, -0.266, -0.008, 0.263, -0.688], [0.428, 0.119, -0.153, -0.172, -0.269, 0.515, 0.254, 0.589],
    [0.426, 0.394, 0.172, 0.099, 0.027, 0.244, -0.722, -0.205], [0.411, 0.478, 0.323, 0.204, 0.234, -0.434, 0.461, 0.036]];
  const PCS = [11.54, 3.55, 1.78, 1.25, 0.91, 0.69, 0.62, 0.57];

  function vizPCA(root) {
    const f = frame(root, 'Az amerikai állampapírhozamok első három főkomponense (Hull 14.3–14.4)', 'Bal: a faktorterhelések a lejárat függvényében. Jobb: a görbe változása, ha a faktorok a megadott számú szórással mozdulnak el.');
    const s1 = slider(f.ctr, { label: 'PC1 (szint), szórásban', min: -3, max: 3, step: 0.1, value: 1, format: v => n1(v) + ' σ' }, upd);
    const s2 = slider(f.ctr, { label: 'PC2 (meredekség), szórásban', min: -3, max: 3, step: 0.1, value: 0, format: v => n1(v) + ' σ' }, upd);
    const s3 = slider(f.ctr, { label: 'PC3 (görbület), szórásban', min: -3, max: 3, step: 0.1, value: 0, format: v => n1(v) + ' σ' }, upd);
    const g1 = document.createElement('div'), g2 = document.createElement('div'), g3 = document.createElement('div');
    function upd() {
      const sc = [s1.value, s2.value, s3.value];
      const dr = PCM.map((m, j) => [m, sc.reduce((a, s, k) => a + s * PCS[k] * PCL[j][k], 0)]);
      f.plot.innerHTML = ''; f.plot.className = 'plot';
      const tw = document.createElement('div'); tw.className = 'twin'; tw.append(g1, g2); f.plot.append(tw, g3);
      const cols = [C1, C2, C4], nm = ['PC1: szint', 'PC2: meredekség', 'PC3: görbület'];
      draw(g1, {
        width: 420, height: 300,
        x: { domain: [0, 30], label: 'Lejárat (év)', format: n0 }, y: { domain: [-0.6, 0.8], label: 'Faktorterhelés', format: n1 },
        legend: nm.map((l, k) => ({ label: l, color: cols[k] })),
        series: [0, 1, 2].map(k => ({ type: 'line', data: PCM.map((m, j) => [m, PCL[j][k]]), color: cols[k], width: 2.5, name: nm[k] }))
          .concat([0, 1, 2].map(k => ({ type: 'points', data: PCM.map((m, j) => [m, PCL[j][k]]), color: cols[k], r: 3.5, name: nm[k] })), [{ type: 'hline', value: 0, color: MUTED, dash: '2 4' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])} év: ${n3(p[1])}`,
      });
      const mx = Math.max(6, ...dr.map(p => Math.abs(p[1]))) * 1.15;
      draw(g2, {
        width: 420, height: 300,
        x: { domain: [0, 30], label: 'Lejárat (év)', format: n0 }, y: { domain: [-mx, mx], label: 'Hozamváltozás (bp)', format: n0 },
        legend: [{ label: 'A görbe változása', color: C1 }],
        series: [{ type: 'area', data: dr, color: C1, opacity: 0.18, base: 0 }, { type: 'line', data: dr, color: C1, width: 2.5, name: 'Δr' }, { type: 'points', data: dr, color: C1, r: 4, name: 'Δr' }, { type: 'hline', value: 0, color: MUTED, dash: '2 4' }],
        tooltip: (p, s) => `${n0(p[0])} év: ${n2(p[1])} bp`,
      });
      const tot = PCS.reduce((a, s) => a + s * s, 0);
      let cum = 0;
      g3.innerHTML = `<div class="dbars">${PCS.map((s, k) => { cum += s * s; return dbar(`PC${k + 1}: ${n1(s * s / tot * 100)}%`, s * s / tot, 1, `Σ ${n1(cum / tot * 100)}%`, k < 3); }).join('')}</div>`;
      f.out.innerHTML = `<span>Teljes variancia: <b>${n1(tot)} bp²</b></span><span>Az első három faktor: <b>${p1((PCS[0] ** 2 + PCS[1] ** 2 + PCS[2] ** 2) / tot)}</b></span><span>1 év: <b>${n2(dr[0][1])} bp</b>, 10 év: <b>${n2(dr[5][1])} bp</b>, 30 év: <b>${n2(dr[7][1])} bp</b></span>`;
      explain(f.calc, null, [
        ['<b>1. A görbe változása</b> a faktorok összege: minden lejárat változása a faktorpontszámok és a terhelések szorzatösszege. A pontszám itt \\(f_k = (\\text{szórások száma})\\cdot s_k\\):',
          String.raw`\Delta r_j = \sum_{k=1}^{3} L_{jk} f_k, \qquad f = (${sc.map((s, k) => F(s * PCS[k], 2)).join(';\ ')}) \text{ bp}`],
        ['<b>2. Például a 10 éves hozam</b> (a terhelések a 10 éves sorból: 0,428; 0,119; −0,153):',
          String.raw`\Delta r_{10} = 0{,}428\cdot ${FP(sc[0] * PCS[0], 2)} + 0{,}119\cdot ${FP(sc[1] * PCS[1], 2)} - 0{,}153\cdot ${FP(sc[2] * PCS[2], 2)} = ${F(dr[5][1], 2)} \text{ bp}`],
        ['<b>3. A faktorok fontossága</b> a pontszámok szórásával mérhető. A varianciák összege a 8 hozam varianciáinak összege, ezért az arányuk a magyarázott hányad:',
          String.raw`\sum_k s_k^2 = 11{,}54^2 + 3{,}55^2 + \dots + 0{,}57^2 = ${F(tot, 1)}, \qquad \frac{11{,}54^2}{${F(tot, 1)}} = ${Pc(PCS[0] ** 2 / tot, 1)}`],
        ['A terhelések négyzetösszege minden faktorra 1 (egységvektorok), és a faktorok korrelálatlanok. Ezért egy szórásnyi PC1-mozgás az 1 éves hozamot csak 0,96 bp-tel, a 10 évest 4,94 bp-tel mozdítja: a „szinteltolódás” sem tökéletesen párhuzamos.', null],
      ]);
    }
    upd();
  }

  function vizPCAVaR(root) {
    const f = frame(root, 'A kötvényportfólió VaR-ja különböző görbemodellekkel (Hull 14.5 portfóliója)', 'A kitettségek millió dollárban, 1 bázispontos hozamváltozásra (kulcsidőpont-delták). A faktorok Hull 14.3–14.4 táblázatából.');
    const lab = ['2 év', '3 év', '5 év', '7 év', '10 év'], idx = [1, 2, 3, 4, 5], def = [10, 4, -8, -7, 2];
    const sl = lab.map((l, i) => slider(f.ctr, { label: `δ ${l}`, min: -15, max: 15, step: 1, value: def[i], format: v => (v > 0 ? '+' : '') + n0(v) }, upd));
    function upd() {
      const del = Array(8).fill(0); idx.forEach((j, i) => { del[j] = sl[i].value; });
      const e = PCS.map((s, k) => del.reduce((a, d, j) => a + d * PCL[j][k], 0));
      const sdK = K => Math.sqrt(e.slice(0, K).reduce((a, x, k) => a + x * x * PCS[k] * PCS[k], 0));
      const z = 2.326, es = sd => sd * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) / 0.01;
      const rsd = PCL.map(row => Math.sqrt(row.reduce((a, l, k) => a + l * l * PCS[k] * PCS[k], 0))), avg = rsd.reduce((a, b) => a + b, 0) / 8;
      const dv01 = del.reduce((a, b) => a + b, 0), vPar = z * Math.abs(dv01) * avg;
      const v = [1, 2, 3, 8].map(K => z * sdK(K)), mx = Math.max(vPar, ...v) * 1.05;
      f.plot.innerHTML = `<div class="dbars">${dbar('Párhuzamos eltolódás (duration, DV01 = ' + n0(dv01) + ')', vPar, mx, n1(vPar))}${dbar('1 főkomponens (szint)', v[0], mx, n1(v[0]))}${dbar('2 főkomponens (Hull)', v[1], mx, n1(v[1]), true)}${dbar('3 főkomponens', v[2], mx, n1(v[2]))}${dbar('Mind a 8 faktor (teljes kovariancia)', v[3], mx, n1(v[3]), true)}</div>`;
      f.out.innerHTML = `<span>Kitettség PC1-re: <b>${n2(e[0])}</b>, PC2-re: <b>${n2(e[1])}</b>, PC3-ra: <b>${n2(e[2])}</b></span><span>99% 1 napos VaR (2 faktor): <b>${n1(v[1])} M$</b>, ES: <b>${n1(es(sdK(2)))} M$</b></span><span>teljes modellel: <b>${n1(v[3])} M$</b></span>`;
      explain(f.calc, null, [
        ['<b>1. Kitettség az első faktorra</b>: a kulcsidőpont-delták a PC1 terheléseivel súlyozva (2, 3, 5, 7, 10 év):',
          String.raw`e_1 = ${idx.map((j, i) => `${FP(del[j], 0)}\\cdot ${F(PCL[j][0], 3)}`).join(' + ')} = ${F(e[0], 3)}`],
        ['<b>2. Kitettség a második faktorra</b>, ugyanígy a PC2 terheléseivel:',
          String.raw`e_2 = ${idx.map((j, i) => `${FP(del[j], 0)}\\cdot ${FP(PCL[j][1], 3)}`).join(' + ')} = ${F(e[1], 3)}`],
        ['<b>3. A portfólió szórása két faktorral.</b> A faktorok korrelálatlanok, ezért a varianciák egyszerűen összeadódnak:',
          String.raw`\sigma_P = \sqrt{e_1^2 s_1^2 + e_2^2 s_2^2} = \sqrt{${FP(e[0], 3)}^2\cdot 11{,}54^2 + ${FP(e[1], 3)}^2\cdot 3{,}55^2} = ${F(sdK(2), 2)}`],
        ['<b>4. VaR és ES</b> (normális eloszlás, 99%, 1 nap). Az ES képlete: \\(\\sigma\\,\\varphi(z)/(1 - \\alpha)\\):',
          String.raw`\text{VaR} = 2{,}326\cdot ${F(sdK(2), 2)} = ${F(v[1], 1)}, \qquad \text{ES} = ${F(sdK(2), 2)}\cdot\frac{e^{-2{,}326^2/2}}{\sqrt{2\pi}\cdot 0{,}01} = ${F(es(sdK(2)), 1)} \text{ M\$}`],
        ['<b>5. Több faktorral</b> a VaR nő, mert a 3. faktorra (görbület) is nagy a kitettség. Mind a 8 faktorral ugyanazt kapjuk, mintha a 8 hozam teljes kovarianciamátrixával számolnánk (a felbontás csak elforgatás):',
          String.raw`e_3 = ${F(e[2], 3)}, \quad \text{VaR}_{3} = ${F(v[2], 1)}, \qquad \text{VaR}_{8} = 2{,}326\sqrt{\textstyle\sum_{k=1}^{8} e_k^2 s_k^2} = ${F(v[3], 1)}`],
        ['<b>6. A duration-modell</b> csak a deltákat összegzi (DV01), és egy párhuzamos eltolódást feltételez, amelynek szórása itt a 8 hozam szórásának átlaga (' + n2(avg) + ' bp):',
          String.raw`\text{VaR}_{\text{párh.}} = 2{,}326\cdot|${F(dv01, 0)}|\cdot ${F(avg, 2)} = ${F(vPar, 1)}`],
        ['Ez a portfólió „durationsemleges”: a long és short pozíciók szinte kioltják egymást, a DV01 csak 1. A duration-modell ezért kis kockázatot mutat, holott a portfólió érzékeny a meredekségre és a görbületre. Ilyen fedezett portfóliónál a főkomponensek számát nem a magyarázott variancia, hanem a portfólió szerkezete alapján kell megválasztani.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t04'] = {
    glossary: {
      defs: {
        D: ['Macaulay-duration (D)', 'A pénzáramok időpontjainak jelenértékkel súlyozott átlaga, években. Zérókupon kötvénynél a lejárat.'],
        Dm: ['Módosított duration (D*)', 'D/(1 + y/m); az ár százalékos változása egységnyi hozamváltozásra: ΔP/P ≈ −D*·Δy.'],
        C: ['Konvexitás (C)', 'Az árfolyam–hozam görbe görbülete: (1/P)·d²P/dy². A duration-közelítés másodrendű korrekciója.'],
        P: ['Kötvényárfolyam (P)', 'A pénzáramok jelenértéke; forintban a pozíció piaci értéke.'],
        y: ['Hozam (y)', 'A kötvény lejárati hozama (YTM): az a kamatláb, amellyel diszkontálva a pénzáramok jelenértéke az ár.'],
        dy: ['Hozamváltozás (Δy)', 'A hozam abszolút változása, általában bázispontban (1 bp = 0,01%).'],
        rt: ['Zérókupon hozam (r_t)', 'A t időpontban esedékes egyetlen kifizetés diszkontálásához használt hozam; a hozamgörbe egy pontja.'],
        al: ['α (leképezési hányad)', 'A pénzáram jelenértékének az alsó sztenderd lejáratra jutó része a RiskMetrics-leképezésben.'],
        del: ['Kulcsidőpont-delta (δ)', 'Az értékváltozás, ha csak egy sztenderd lejárat hozama mozdul 1 bp-tel.'],
        L: ['Faktorterhelés (L)', 'L_jk: a j-edik lejárat hozamváltozása a k-adik főkomponens egységnyi mozgására.'],
        fk: ['Faktorpontszám (f)', 'Egy adott napon a k-adik főkomponens nagysága (bp); a faktorok korrelálatlanok.'],
        ek: ['Faktorkitettség (e)', 'A portfólió értékváltozása a k-adik faktor 1 bp-es mozgására: e_k = Σ δ_j·L_jk.'],
        sk: ['Faktorszórás (s)', 'A k-adik faktorpontszám szórása bázispontban (Hull: 11,54; 3,55; 1,78; …).'],
        nsb: ['Nelson–Siegel-paraméter (β)', 'β₀: hosszú távú szint, β₁: rövid vég (meredekség), β₂: görbület.'],
        tau: ['τ (Nelson–Siegel)', 'Időállandó: hol van a görbület púpja (itt 2 év).'],
        z: ['Szorzó (z)', '|N⁻¹(1 − α)|: 1,645 (95%) vagy 2,326 (99%).'],
      },
      symbols: [
        [String.raw`D\^\{\*\}`, 'Dm'], [String.raw`D_\{\\text\{mod\}\}`, 'Dm'], [String.raw`D\^\{\*\}_s`, 'Dm'], [String.raw`(?<![A-Za-z\\{])D(?![A-Za-z_^])`, 'D'],
        [String.raw`\\Delta y`, 'dy'], [String.raw`\\Delta r(?![A-Za-z])`, 'dy'],
        [String.raw`(?<![A-Za-z\\{])P(?![A-Za-z_(])`, 'P'], [String.raw`(?<![A-Za-z\\{])C(?![A-Za-z_FV])`, 'C'],
        [String.raw`(?<![A-Za-z\\{])y(?![A-Za-z(])`, 'y'], [String.raw`(?<![A-Za-z\\{])r_(?:\{[^}]*\}|[A-Za-z0-9])`, 'rt'],
        [String.raw`\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\delta_(?:\{[^}]*\}|[A-Za-z0-9])`, 'del'], [String.raw`(?<![A-Za-z\\{])L_\{?jk\}?`, 'L'],
        [String.raw`(?<![A-Za-z\\{])f_(?:\{[^}]*\}|[A-Za-z0-9])`, 'fk'], [String.raw`(?<![A-Za-z\\{])e_(?:\{[^}]*\}|[A-Za-z0-9])`, 'ek'], [String.raw`(?<![A-Za-z\\{])s_(?:\{[^}]*\}|[A-Za-z0-9])`, 'sk'],
        [String.raw`\\beta_(?:[0-2])`, 'nsb'], [String.raw`\\tau(?![A-Za-z])`, 'tau'],
      ],
      terms: [
        ['módosított duration', 'Módosított duration', 'D* = D/(1 + y/m): az ár százalékos változása egységnyi hozamváltozásra.'], ['duration', 'Duration (átlagidő)', 'A pénzáramok jelenértékkel súlyozott átlagos időpontja; egyben a kamatérzékenység mértéke.'],
        ['konvexitás', 'Konvexitás', 'Az árfolyam–hozam görbe görbülete; a duration-közelítés másodrendű korrekciója.'], ['DV01', 'DV01 (PV01, BPV)', 'Az árfolyam forintban mért változása 1 bp hozamemelkedésre: D*·P·0,0001.'],
        ['bázispont', 'Bázispont (bp)', '0,01 százalékpont = 0,0001.'], ['hozamgörbe', 'Hozamgörbe', 'A zérókupon hozamok a lejárat függvényében.'],
        ['leképez', 'Leképezés (mapping)', 'Egy pozíció felbontása ismert szórású és korrelációjú kockázati tényezőkre.'], ['sztenderd lejárat', 'Sztenderd lejárat (vertex)', 'A hozamgörbe kiválasztott, naponta követett pontjai.'],
        ['főkomponens', 'Főkomponens (PCA)', 'Korrelálatlan „alapmozgás”, amelyből a hozamváltozások lineárisan felépülnek; az első három: szint, meredekség, görbület.'],
        ['faktorterhelés', 'Faktorterhelés', 'Egy lejárat hozamváltozása a faktor egységnyi mozgására.'], ['kulcsidőpont', 'Kulcsidőpont-duration (key rate)', 'Az érzékenység egyetlen sztenderd lejárat hozamának változására.'],
        ['hitelkockázati felár', 'Hitelkockázati felár (spread)', 'A kockázatos kibocsátó hozamának többlete a kockázatmentes felett.'], ['Nelson–Siegel', 'Nelson–Siegel-modell', 'Háromparaméteres hozamgörbe-modell (szint, meredekség, görbület).'],
        ['golyóportfólió', 'Golyóportfólió (bullet)', 'Egy lejáratra koncentrált kötvényportfólió.'], ['súlyzóportfólió', 'Súlyzóportfólió (barbell)', 'Rövid és hosszú lejáratú papírok keveréke, középső lejárat nélkül.'],
        ['RiskMetrics', 'RiskMetrics', 'A J.P. Morgan 1994-es VaR-módszertana; a pénzáramokat sztenderd lejáratokra képezi le.'], ['payer swap', 'Payer swap', 'Fix fizető, változót kapó kamatcsere; a portfólió durationjét csökkenti.'],
        ['teljes újraértékelés', 'Teljes újraértékelés', 'A pozíció pontos újraárazása a sokkolt kockázati tényezőkkel, közelítés nélkül.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizDur(c.querySelector('#viz-dur')); vizDVaR(c.querySelector('#viz-dvar')); vizCF(c.querySelector('#viz-cfmap'));
      vizShift(c.querySelector('#viz-shift')); vizPCA(c.querySelector('#viz-pca')); vizPCAVaR(c.querySelector('#viz-pcavar'));
      wireJumps(c);
    },
  };
})();
