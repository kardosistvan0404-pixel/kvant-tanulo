/* Pénzügyi ökonometria · 4. fejezet: Statisztikai illúziók, p-hacking és többszörös hipotézisvizsgálat. FWER, Bonferroni,
   Holm, Benjamini–Hochberg, szerencsés alapkezelők, látszólagos korreláció.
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
function dag(el, spec) { el.innerHTML = '<div data-deal="g"></div>'; KTPlot.deals(el, { g: spec }); }
  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 4. fejezet</p>
  <h1>Statisztikai illúziók, p-hacking és többszörös hipotézisvizsgálat</h1>
  <p class="hero-lead">Egyetlen hipotézispróbánál az 5%-os szint azt ígéri, hogy hatás nélkül csak minden huszadik esetben látunk „szignifikáns” eredményt. Ha viszont sok hipotézist tesztelünk, sok változatot próbálunk ki, vagy sok alapkezelő közül választjuk ki a legjobbat, ez az ígéret érvényét veszti: a véletlen szinte biztosan produkál valamit, ami hatásnak látszik. A fejezet megmutatja, mekkora ez a probléma, hogyan korrigálhatunk rá (Bonferroni, Holm, Benjamini–Hochberg), és milyen formában bukkan fel rejtetten (p-hacking, látszólagos korreláció).</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{FWER} = 1 - (1 - \alpha)^K} \qquad \htmlClass{c-prem}{p_{(m)} \le \frac{\alpha}{K - m + 1}\ \text{(Holm)}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>K független, igaz nullhipotézis közül legalább egy hamis elutasításának valószínűsége</span><span><i class="c-prem-bg"></i>a Holm-módszer lépcsőzetes küszöbe a nagyság szerint rendezett p-értékekre</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-pertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 H112" stroke="currentColor" opacity=".5"/><path d="M8 56 C 40 54, 50 10, 60 10 S 80 54, 112 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".7"/><path d="M92 54 L112 56 L112 46 Z" fill="var(--hero-accent)"/></svg><b>1. A p-érték</b><span>mit jelent és mit nem</span></a></li>
    <li><a href="#c-fwer"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 20, 60 12, 112 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 50 H112" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>2. Sok próba</b><span>FWER, szerencsés alapkezelők</span></a></li>
    <li><a href="#c-korrekciok"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H40 V40 H70 V28 H100 V12" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Korrekciók</b><span>Bonferroni, Holm, BH</span></a></li>
    <li><a href="#c-hacking"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 H40 M40 32 L70 12 M40 32 L70 32 M40 32 L70 52 M70 12 L100 6 M70 12 L100 20" stroke="currentColor" stroke-width="2" opacity=".6"/><circle cx="100" cy="20" r="6" fill="var(--hero-accent)"/></svg><b>4. p-hacking, illúziók</b><span>az elágazó utak kertje</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-pertek">p-érték</a><a href="#c-fwer">Sok próba</a><a href="#c-korrekciok">Bonferroni, Holm, BH</a><a href="#c-hacking">p-hacking</a><a href="#c-illuzio">Statisztikai illúziók</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A statisztikai erő és a mintanagyság a <a href="#/oko/kiserlet">Kísérlettervezés</a> fejezetben, az autokorrelált idősorok regressziója a <a href="#/oko/granger">Granger-okság</a> fejezetben folytatódik.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Hipotézisvizsgálat</b><i>H₀ és H₁</i><p>Egy állítást (nullhipotézis, H₀: például „a hatás nulla”) az adatok alapján vagy elvetünk, vagy nem. A döntést egy próbastatisztika (például t) alapján hozzuk: ha az értéke H₀ mellett nagyon valószínűtlen, H₀-t elvetjük az alternatíva (H₁) javára.</p></div>
  <div><b>p-érték</b><i>p-value</i><p>Annak a valószínűsége, hogy H₀ igaz volta esetén a megfigyeltnél legalább ennyire szélsőséges próbastatisztikát kapnánk. Kicsi p-érték azt jelzi, hogy az adat rosszul illik H₀-hoz. Nem annak a valószínűsége, hogy H₀ igaz, és nem a hatás nagyságát méri.</p></div>
  <div><b>Első és másodfajú hiba</b><i>hamis pozitív, hamis negatív</i><p>Első fajú hiba: H₀-t elvetjük, pedig igaz (hamis felfedezés); valószínűsége egy próbánál α, a szignifikanciaszint. Másodfajú hiba: H₀-t nem vetjük el, pedig hamis (elszalasztott hatás); valószínűsége β, az 1 − β a próba ereje.</p></div>
  <div><b>Többszörös hipotézisvizsgálat</b><i>multiple hypothesis testing</i><p>Ugyanazon az adaton (vagy ugyanabban a kutatásban) több hipotézist tesztelünk: több kimenetet, több részcsoportot, több regresszort, több alapkezelőt, több befektetési stratégiát. A hipotézisek összességét családnak (family) nevezzük.</p></div>
  <div><b>FWER</b><i>family-wise error rate</i><p>Annak a valószínűsége, hogy a család hipotézisei közül legalább egy igaz nullhipotézist tévesen elvetünk. A szigorú kontroll: FWER ≤ α. Ezt biztosítja a Bonferroni- és a Holm-módszer.</p></div>
  <div><b>FDR</b><i>false discovery rate</i><p>A hamis felfedezések várható aránya az összes felfedezés (elvetett H₀) között. Engedékenyebb cél, mint a FWER: megengedi, hogy a felfedezések kis része hamis legyen, cserébe több valódi hatást talál meg. Ezt kontrollálja a Benjamini–Hochberg-módszer.</p></div>
  <div><b>Korrekciós módszerek</b><i>Bonferroni, Holm, BH</i><p>Eljárások, amelyek a sok próba miatt szigorítják a szignifikancia küszöbét. A Bonferroni minden próbát α/K szinten végez; a Holm sorba rendezett p-értékekre lépcsőzetes küszöböt használ; a Benjamini–Hochberg az FDR-t tartja α alatt.</p></div>
  <div><b>p-hacking</b><i>kutatói szabadságfokok</i><p>Az elemzés olyan alakítása (más változók, más minta, más specifikáció, menet közbeni megállás), amíg „szignifikáns” eredmény nem jön ki, és csak ennek a közlése. Szűkebb értelemben a sok kipróbált változatból csak a szignifikánsak bemutatása.</p></div>
  <div><b>Az elágazó utak kertje</b><i>garden of forking paths</i><p>Gelman és Loken kifejezése: a kutató szándékos csalás nélkül is sok döntést hoz az adat ismeretében (mely megfigyeléseket hagyja ki, milyen transzformációt használ), és ezek mindegyike egy-egy elágazás. A közölt p-érték nem számol a nem választott utakkal.</p></div>
  <div><b>Publikációs torzítás</b><i>publication bias, file drawer</i><p>A folyóiratok és a kutatók a szignifikáns eredményeket nagyobb eséllyel közlik, a „nincs hatás” eredmények a fiókban maradnak. A publikált irodalom így felülbecsüli a hatások nagyságát és gyakoriságát.</p></div>
  <div><b>Előzetes regisztráció</b><i>pre-registration</i><p>A hipotézisek, a kimenetek és az elemzési terv rögzítése az adatok megismerése előtt. Így utólag látszik, mi volt előre tervezett (megerősítő) és mi utólagos (feltáró) elemzés.</p></div>
  <div><b>Statisztikai illúzió</b><i>látszólagos minta a véletlenben</i><p>Olyan mintázat, amely az adatokban valódi összefüggésnek látszik, pedig a véletlen vagy az adatgyűjtés módja hozza létre. Ide tartozik a független, de trendelő idősorok korrelációja, a regresszió a középhez és a túlélési torzítás.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Carlo Emilio Bonferroni 1936-ban közölte az egyenlőtlenséget, amelyről a legegyszerűbb korrekció a nevét kapta; Zbyněk Šidák 1967-ben adta meg független próbákra a pontos változatot, Sture Holm 1979-ben a lépcsőzetes javítást. Yoav Benjamini és Yosef Hochberg 1995-ös cikke új célt vezetett be: a hamis felfedezések arányának kontrollját, ami a genetikában (ahol egyszerre több ezer gént vizsgálnak) gyorsan szabvánnyá vált.</p>
<p>A 2010-es évek „replikációs válsága” mutatta meg, mennyire elterjedt a probléma. John Ioannidis 2005-ös cikke („Why most published research findings are false”) érvelt amellett, hogy kis erő és sok tesztelt hipotézis mellett a publikált eredmények többsége hamis lehet. Simmons, Nelson és Simonsohn 2011-ben szimulációval mutatta meg, hogy néhány ártatlannak tűnő kutatói döntés 60% fölé emeli a hamis pozitív arányt; a 2015-ös nagy pszichológiai replikációs projektben a vizsgált eredményeknek csak mintegy harmada ismétlődött meg. 2016-ban az Amerikai Statisztikai Társaság (ASA) állásfoglalást adott ki a p-értékek helyes értelmezéséről. A pénzügyben Harvey, Liu és Zhu (2016) megszámolta, hogy több száz „árazott kockázati faktort” publikáltak, és arra jutott, hogy a sok próba miatt új faktornál t &gt; 3 kellene a szokásos 2 helyett; Harvey, Liu és Saretto (2020) a kurzus anyagában is szereplő áttekintést adott a módszerekről. A látszólagos korrelációt Udny Yule írta le 1926-ban („nonsense correlations”), Granger és Newbold 1974-ben a regresszióra.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Ha elég sokat keresel, találni fogsz</strong><p>Minden igaz nullhipotézis 5% eséllyel ad hamis pozitívat. Húsz próbánál már 64% az esélye, hogy legalább egy „szignifikáns” lesz. A kérdés nem az, hogy találtunk-e valamit, hanem hogy hány helyen kerestük.</p></div>
  <div class="tile t2"><strong>A korrekció a küszöb emelése</strong><p>A Bonferroni és a Holm a hamis felfedezés esélyét tartja α alatt, a Benjamini–Hochberg a hamis felfedezések arányát. Minél többet tesztelünk, annál nagyobb t-érték kell ugyanahhoz a bizonyossághoz.</p></div>
  <div class="tile t3"><strong>A rejtett próbák is próbák</strong><p>A kipróbált, de nem közölt specifikációk, a köztes ránézések és a részcsoportok mind újabb próbák. A p-érték csak akkor jelenti azt, amit ígér, ha az elemzést előre rögzítettük.</p></div>
</div>

<h3>A korrekciós módszerek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az egyes p-értékek helyesek: igaz H₀ mellett egyenletes eloszlásúak.</b> A korrekciók az egyes próbák p-értékeiből indulnak ki. Ha már az egyedi p-érték is hibás (például autokorrelált adaton a szokásos standard hibával számoltuk), a korrekció sem segít; először a próbát kell rendbe tenni.</p>
<p><b>2. A hipotézisek családját előre rögzítjük.</b> A FWER és az FDR egy adott családra vonatkozik. Ha a család tagjait utólag, az eredmények ismeretében válogatjuk (például csak azokat a hipotéziseket számoljuk, amelyek „jól jöttek ki”), a korrekció értelmetlen. A család meghatározása a kutatási kérdésből következik.</p>
<p><b>3. A Bonferroni és a Holm tetszőleges függőség mellett is érvényes, de konzervatív.</b> Mindkettő a Boole-egyenlőtlenségre épül, amely semmilyen függetlenséget nem kíván. Ha a próbák erősen korreláltak (például ugyanazt a dolgot mérő kimenetek), a tényleges FWER jóval α alatt marad, vagyis feleslegesen sok valódi hatást veszítünk el.</p>
<p><b>4. A Benjamini–Hochberg-módszer függetlenséget vagy pozitív függőséget feltételez.</b> Független vagy pozitívan összefüggő próbastatisztikák esetén az FDR legfeljebb α. Tetszőleges függőségre a szigorúbb Benjamini–Yekutieli-változat kell, amely a küszöböt további tényezővel osztja.</p>
<p><b>5. A Šidák-korrekció független próbákat feltételez.</b> A pontos $1 - (1 - \alpha)^{1/K}$ küszöb csak függetlenségnél adja a pontosan α nagyságú FWER-t; pozitív függőségnél konzervatív, negatívnál túl engedékeny lehet.</p>
</div>
</section>

<section class="sec" id="c-pertek">
<h2><span class="num">1</span>Mit jelent és mit nem jelent a p-érték?</h2>
<p>A p-érték egy feltételes valószínűség: ha H₀ igaz, mekkora eséllyel kapnánk legalább ennyire szélsőséges eredményt. A gyakorlatban viszont szinte mindig a fordítottjára vagyunk kíváncsiak: mekkora eséllyel igaz a felfedezésünk. A kettő nagyon különbözhet, és ez a különbség a többszörös tesztelés problémájának a gyökere.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A p-érték definíciója</span>$$p = P\big(|T| \ge |t_{\text{megf.}}| \mid H_0\big)$$<p>Kétoldali próbánál. Igaz H₀ mellett a p-érték egyenletes eloszlású a [0, 1] intervallumon, ezért $P(p \le \alpha \mid H_0) = \alpha$.</p></div>
  <div class="fcard"><span class="flabel">Amit valójában tudni szeretnénk</span>$$P(\text{valódi hatás} \mid p \le \alpha) = \frac{(1 - \beta)\pi}{(1 - \beta)\pi + \alpha(1 - \pi)}$$<p>π a tesztelt hipotézisek közül a valóban igaz hatások aránya. π = 10%, 80% erő és α = 5% mellett 64%; 20% erővel már csak 31%.</p></div>
  <div class="fcard"><span class="flabel">Amit a p-érték nem mér</span>$$p \ne P(H_0 \mid \text{adat}), \qquad p \ne \text{hatásnagyság}$$<p>Nagy mintán egy jelentéktelenül kicsi hatás is kis p-értéket ad, kis mintán egy nagy hatás is nagyot. Ezért a hatás nagyságát és konfidenciaintervallumát is közölni kell.</p></div>
</div>
<p>Az ASA 2016-os állásfoglalásának lényege: a p-érték azt mutatja, mennyire összeegyeztethető az adat egy adott modellel; nem a hipotézis igazságának valószínűsége; tudományos vagy üzleti döntés nem alapulhat csak azon, hogy átlép-e egy küszöböt; a helyes következtetéshez teljes átláthatóság kell (minden elvégzett elemzés közlése); és a p-érték önmagában nem jó bizonyíték egy modell vagy hipotézis mellett.</p>
</section>

<section class="sec" id="c-fwer">
<h2><span class="num">2</span>Sok próba, egy szignifikanciaszint</h2>
<p>Ha K hipotézist tesztelünk, és mind igaz, akkor átlagosan αK hamis pozitívot kapunk. 20 próbánál 5%-os szinten ez egy darab: ha a 20 közül egyet kiemelünk mint „szignifikáns eredményt”, az valószínűleg a véletlen műve. A tankönyv példájában 16 kiskereskedő online és bolti árát hasonlították össze; ha nem volna valódi különbség, 16 próbából nagyjából egy lenne 5%-on szignifikáns. A kurzus szemináriumi példája: 1000 ember IQ-ját a csillagjegyük szerint páronként összevetve (66 pár) szinte biztosan találunk „szignifikáns” különbséget két csillagjegy között.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">FWER független próbáknál</span>$$\text{FWER} = 1 - (1 - \alpha)^K$$<p>K = 20, α = 5%: 64%; K = 66 (csillagjegypárok): 97%.</p></div>
  <div class="fcard"><span class="flabel">Bonferroni-korrekció</span>$$p_k \le \frac{\alpha}{K} \ \Rightarrow\ \text{FWER} \le \alpha$$<p>A Boole-egyenlőtlenségből: $P(\cup_k A_k) \le \sum_k P(A_k)$. Bármilyen függőség mellett érvényes.</p></div>
  <div class="fcard"><span class="flabel">Šidák-korrekció</span>$$\alpha_{\text{Šidák}} = 1 - (1 - \alpha)^{1/K}$$<p>Független próbáknál pontosan α a FWER. Alig enyhébb a Bonferroninál: K = 20-nál 0,00256 a 0,0025 helyett.</p></div>
</div>
<div class="viz" id="viz-fwer"></div>
<p>A pénzügyben a legismertebb formája a befektetési alapok értékelése. Ha valaki tíz évig minden évben megverte a piacot, egyetlen alapkezelőként vizsgálva ez $0{,}5^{10} \approx 0{,}001$ valószínűségű volna puszta szerencsével. Csakhogy több tízezer alapkezelő van, és közülük utólag választjuk ki a legjobbakat. Harvey, Liu és Saretto példája: 10 000 képességek nélküli alapkezelő közül várhatóan közel tíznek lesz tízéves hibátlan sorozata.</p>
<div class="viz" id="viz-fund"></div>
</section>

<section class="sec" id="c-korrekciok">
<h2><span class="num">3</span>Bonferroni, Holm és Benjamini–Hochberg</h2>
<p>A három módszer ugyanazokból a p-értékekből indul, de különböző célt követ és különböző küszöböt használ. Rendezzük a K p-értéket nagyság szerint: $p_{(1)} \le p_{(2)} \le \dots \le p_{(K)}$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bonferroni (egylépéses)</span>$$p_{(m)} \le \frac{\alpha}{K}$$<p>Egyetlen, közös küszöb. Kontrollálja a FWER-t, tetszőleges függőség mellett. A legkonzervatívabb.</p></div>
  <div class="fcard"><span class="flabel">Holm (lefelé lépő)</span>$$p_{(m)} \le \frac{\alpha}{K - m + 1}$$<p>A legkisebbtől indulva haladunk, és az első el nem vetett hipotézisnél megállunk; onnan mindent elfogadunk. Ugyanúgy kontrollálja a FWER-t, de legalább annyit elvet, mint a Bonferroni.</p></div>
  <div class="fcard"><span class="flabel">Benjamini–Hochberg (felfelé lépő)</span>$$p_{(m)} \le \frac{m}{K}\,\alpha$$<p>A legnagyobb ilyen m-ig mindent elvetünk. Az FDR-t (a hamis felfedezések várható arányát) tartja α alatt, függetlenség vagy pozitív függőség mellett.</p></div>
</div>
<p>Egy kidolgozott példa K = 10 p-értékkel és α = 5%-kal. A Holm-küszöbök a Harvey–Liu–Saretto-tanulmány táblázatával egyeznek (0,50%, 0,56%, 0,62%, 0,71%, ..., 5,00%):</p>
<table class="t"><thead><tr><th>rang m</th><th>p-érték</th><th>Bonferroni-küszöb</th><th>Holm-küszöb</th><th>BH-küszöb</th><th>korrekció nélkül</th><th>Bonferroni</th><th>Holm</th><th>BH</th></tr></thead><tbody>
<tr><td>1</td><td>0,001</td><td>0,0050</td><td>0,0050</td><td>0,005</td><td>elvet</td><td>elvet</td><td>elvet</td><td>elvet</td></tr>
<tr><td>2</td><td>0,004</td><td>0,0050</td><td>0,0056</td><td>0,010</td><td>elvet</td><td>elvet</td><td>elvet</td><td>elvet</td></tr>
<tr><td>3</td><td>0,006</td><td>0,0050</td><td>0,0063</td><td>0,015</td><td>elvet</td><td>–</td><td>elvet</td><td>elvet</td></tr>
<tr><td>4</td><td>0,012</td><td>0,0050</td><td>0,0071</td><td>0,020</td><td>elvet</td><td>–</td><td>– (itt megáll)</td><td>elvet</td></tr>
<tr><td>5</td><td>0,020</td><td>0,0050</td><td>0,0083</td><td>0,025</td><td>elvet</td><td>–</td><td>–</td><td>elvet</td></tr>
<tr><td>6</td><td>0,031</td><td>0,0050</td><td>0,0100</td><td>0,030</td><td>elvet</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>7</td><td>0,042</td><td>0,0050</td><td>0,0125</td><td>0,035</td><td>elvet</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>8</td><td>0,060</td><td>0,0050</td><td>0,0167</td><td>0,040</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>9</td><td>0,240</td><td>0,0050</td><td>0,0250</td><td>0,045</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>10</td><td>0,700</td><td>0,0050</td><td>0,0500</td><td>0,050</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>
</tbody></table>
<p>Korrekció nélkül 7, Bonferronival 2, Holm-módszerrel 3, Benjamini–Hochberggel 5 hipotézist vetünk el. A BH-nál az 5. rang a legnagyobb, ahol a p-érték a küszöb alatt van (0,020 ≤ 0,025); a 6. (0,031 &gt; 0,030) már nem. A Holm a 4. rangnál megáll (0,012 &gt; 0,0071), és bár a 10. p-érték-küszöb 0,05, oda már nem jut el.</p>
<details class="derive"><summary>Bizonyítás: miért tartja a Holm-módszer a FWER-t α alatt?</summary>
<p><b>1. Jelölés.</b> Legyen $K_0$ az igaz nullhipotézisek száma, és tegyük fel, hogy a Holm-módszer legalább egy igaz H₀-t elvet. Legyen az első ilyen elvetett igaz H₀ a rendezett sorban az m-edik helyen.</p>
<p><b>2. Hányan előzik meg?</b> Az m-edik hely előtt álló $m - 1$ hipotézis mind elvetett; mivel ez az első igaz H₀ közöttük, ezek mind hamis nullhipotézisek. Hamisból legfeljebb $K - K_0$ van, így $m - 1 \le K - K_0$, vagyis $K - m + 1 \ge K_0$.</p>
<p><b>3. A küszöb.</b> Az elvetéshez $p_{(m)} \le \alpha/(K - m + 1) \le \alpha/K_0$ kell. Tehát ha a Holm hamisan elvet, akkor valamelyik igaz H₀ p-értéke $\alpha/K_0$ alatt van.</p>
<p><b>4. Boole-egyenlőtlenség.</b> Annak az esélye, hogy a $K_0$ igaz H₀ közül valamelyiknek a p-értéke $\alpha/K_0$ alatt van, legfeljebb $K_0\cdot\alpha/K_0 = \alpha$. Így FWER ≤ α, tetszőleges függőség mellett.</p>
<p><b>5. Miért erősebb a Bonferroninál?</b> A Bonferroni minden hipotézist α/K-hoz mér, a Holm csak a legkisebbet; a többi küszöb nagyobb. Minden, amit a Bonferroni elvet, azt a Holm is elveti.</p>
</details>
<div class="viz" id="viz-holm"></div>
<p>Melyiket válasszuk? Ha egyetlen hamis felfedezés is komoly kár (például egy gyógyszer engedélyezése, vagy egy kereskedési stratégia élesítése nagy tőkével), a FWER-t kell kontrollálni, és a Holm mindig jobb a Bonferroninál. Ha sok jelölt közül szűrünk, és elfogadható, hogy a kiválasztottak kis része téves (faktorok előszűrése, gének, sok alapkezelő), az FDR-kontroll (BH) sokkal nagyobb erővel jár. A szemináriumi feladat is ezt mutatja: a 66 csillagjegypár összevetésénél Holm-korrekcióval a hamis „felfedezés” esélye 97%-ról 5% alá esik.</p>
</section>

<section class="sec" id="c-hacking">
<h2><span class="num">4</span>p-hacking: a rejtett többszörös tesztelés</h2>
<p>A többszörös tesztelés akkor a legveszélyesebb, amikor nem is látszik. Egy publikált cikk egyetlen p-értéket közöl, de mögötte sok kipróbált változat lehet. A tankönyv példája: ha azt gondoljuk, hogy a fiatalabb vezetők cégei másképp nőnek, és 0,04-es p-értéket kapunk, hajlamosak vagyunk elfogadni; ha az ellenkezőjét gondoljuk, ugyanezt a 0,04-et „nem elég meggyőzőnek” tartjuk. A rögzített konvencionális szint (5% vagy 1%) éppen ezt a mérlegelési szabadságot veszi el. A p-hacking tipikus formái:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Több kimenet, egy közlés</span><p>Több változót mérünk (költés, tranzakciószám, elégedettség), és azt közöljük, amelyik szignifikáns lett. Rokon formája a kimenet utólagos lecserélése (outcome switching).</p></div>
  <div class="fcard"><span class="flabel">Menet közbeni megállás</span><p>Többször ránézünk az adatokra, és amint p &lt; 0,05, leállítjuk az adatgyűjtést. Ha nem jön ki, gyűjtünk még. Elég sok ránézéssel hatás nélkül is biztosan szignifikánsak leszünk.</p></div>
  <div class="fcard"><span class="flabel">Részcsoportok, specifikációk</span><p>Nemenként, korcsoportonként, régiónként is megnézzük; különböző kontrollváltozókat, kiugró érték-kezelést, transzformációt próbálunk. Minden változat egy újabb próba.</p></div>
  <div class="fcard"><span class="flabel">HARKing</span><p>Hypothesizing After the Results are Known: az eredmény ismeretében fogalmazzuk meg a hipotézist, és úgy mutatjuk be, mintha előre azt akartuk volna tesztelni.</p></div>
</div>
<div class="viz" id="viz-hack"></div>
<h3>Hogyan néz ki egy védett, megerősítő elemzés?</h3>
<ol class="steps">
  <li><span class="who">Kutató</span><b>Előzetes regisztráció.</b> Az adatok megismerése előtt rögzítjük a hipotéziseket, az elsődleges kimenetet, a mintanagyságot és a leállási szabályt, a kontrollváltozókat és a kizárási szabályokat (például mit tekintünk kiugró értéknek).</li>
  <li><span class="who">Kutató</span><b>A hipotéziscsalád meghatározása.</b> Megnevezzük, hány hipotézist tesztelünk, és melyik korrekcióval (Holm a FWER-hez, BH az FDR-hez). Ha köztes elemzés is lesz, előre rögzített, szigorított küszöbökkel (alfa-elköltési szabály) történik.</li>
  <li><span class="who">Kutató</span><b>Elemzés a terv szerint.</b> A fő eredményt pontosan a regisztrált módon számoljuk; minden további elemzést feltáró jellegűként jelölünk, és korrigált p-értékekkel közlünk.</li>
  <li><span class="who">Kutató</span><b>Teljes közlés.</b> Közöljük az összes elvégzett próbát (a nem szignifikánsakat is), a hatásnagyságokat és a konfidenciaintervallumokat, a kódot és lehetőség szerint az adatot.</li>
  <li><span class="who">Közösség</span><b>Replikáció.</b> Egy új mintán megismételt vizsgálat a legerősebb védelem: a véletlen által létrehozott „hatás” egy új mintán nem jelenik meg újra. Pénzügyi stratégiáknál ennek megfelelője a mintán kívüli (out-of-sample) tesztelés.</li>
</ol>
</section>

<section class="sec" id="c-illuzio">
<h2><span class="num">5</span>Statisztikai illúziók</h2>
<p>A többszörös tesztelés mellett vannak olyan helyzetek, ahol egyetlen próba is megtéveszt, mert a próba feltevései nem teljesülnek, vagy az adatok kiválasztása maga hozza létre a mintázatot. Három klasszikus példa:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Látszólagos korreláció</span>$$\mathrm{Var}(r) \approx \frac{1}{n}\cdot\frac{1 + \rho^2}{1 - \rho^2}$$<p>Két független, de autokorrelált idősor korrelációja sokkal jobban szóródik, mint független megfigyeléseknél; a szokásos próba túl gyakran talál „kapcsolatot”. Ezt a szemináriumi feladat négyéves havi AR(1) sorokkal (ρ = 0,8) mutatja.</p></div>
  <div class="fcard"><span class="flabel">Regresszió a középhez</span>$$E(Y_2 \mid Y_1) = \mu + \rho\,(Y_1 - \mu)$$<p>Ha egy mennyiség zajjal mért (ρ &lt; 1), a kiugróan jó (vagy rossz) első mérést átlagosan egy átlaghoz közelebbi második követi. Az előző év legjobb alapjai a következő évben átlagosan gyengébbek: ez nem „elkényelmesedés”, hanem statisztika.</p></div>
  <div class="fcard"><span class="flabel">Túlélési torzítás</span>$$E(r \mid \text{túlélt}) \gt E(r)$$<p>Ha csak a ma is létező alapokat, cégeket vagy stratégiákat vizsgáljuk, a megszűnt (jellemzően gyengén teljesítő) egységek kimaradnak, és az átlagos teljesítmény túl jónak látszik.</p></div>
</div>
<div class="viz" id="viz-spur"></div>
<p>A látszólagos korreláció elleni védekezés: idősoroknál a szintek helyett a változásokat (differenciákat) vizsgáljuk, az autokorrelációt figyelembe vevő standard hibát használunk (Newey–West), és gyanakodunk, ha két trendelő sor „meglepően” jól együtt mozog. Ugyanez a jelenség a regresszióban a látszólagos regresszió, amelyre a Granger-okság fejezetben visszatérünk.</p>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A p = 0,03 azt jelenti, hogy 3% az esélye, hogy nincs hatás.</b><p class="ok">✓ A p-érték P(legalább ilyen szélsőséges adat | H₀), nem P(H₀ | adat). Hogy a felfedezés mekkora eséllyel valódi, az az előzetes valószínűségtől és az erőtől is függ.</p></div>
  <div class="bad"><b>✗ 20 próbából egy szignifikáns lett, tehát találtunk egy hatást.</b><p class="ok">✓ 20 igaz H₀ mellett átlagosan pont egy hamis pozitív várható. Korrekció (Holm, BH) nélkül ez nem bizonyíték.</p></div>
  <div class="bad"><b>✗ A Bonferroni és a Holm ugyanazt adja, a Holm csak bonyolultabb.</b><p class="ok">✓ Mindkettő α alatt tartja a FWER-t, de a Holm mindig legalább annyi hipotézist vet el, gyakran többet. Nincs ok a Bonferronit választani helyette.</p></div>
  <div class="bad"><b>✗ A BH ugyanúgy védi a FWER-t, mint a Holm.</b><p class="ok">✓ A BH az FDR-t, a hamis felfedezések arányát kontrollálja. Ha vannak valódi hatások, a FWER-je α fölött lehet; cserébe nagyobb az ereje.</p></div>
  <div class="bad"><b>✗ Ha nem csaltam, nem p-hackeltem.</b><p class="ok">✓ Az elágazó utak kertje szándék nélkül is működik: minden, az adat ismeretében hozott elemzési döntés növeli a hamis pozitív esélyét. Az előzetes regisztráció ez ellen véd.</p></div>
  <div class="bad"><b>✗ Ha még nem szignifikáns, gyűjtök még adatot, és újra tesztelek.</b><p class="ok">✓ A köztes ránézések mind újabb próbák. Előre rögzített leállási szabály és szigorított köztes küszöbök kellenek.</p></div>
  <div class="bad"><b>✗ Két idősor korrelációja 0,6, tehát szoros kapcsolat van köztük.</b><p class="ok">✓ Erősen autokorrelált (trendelő) sorok között független esetben is gyakori a nagy korreláció. Differenciált sorokon vagy autokorreláció-robusztus próbával kell vizsgálni.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Mi a FWER? Mekkora 20 független, igaz nullhipotézis esetén 5%-os szinten?</summary>
<div class="ans">Family-wise error rate: annak a valószínűsége, hogy a hipotéziscsaládban legalább egy igaz H₀-t tévesen elvetünk. 20 független próbánál $1 - 0{,}95^{20} \approx 0{,}64$.</div></details>
<details><summary>Hogyan működik a Bonferroni-módszer, és miért kontrollálja a FWER-t?</summary>
<div class="ans">Minden hipotézist α/K szinten tesztelünk. A Boole-egyenlőtlenség szerint $P(\cup A_k) \le \sum P(A_k) = K\cdot\alpha/K = \alpha$, tetszőleges függőség mellett. Hátránya, hogy konzervatív: sok valódi hatást elveszít.</div></details>
<details><summary>Írd le a Holm-módszert! Miért legalább olyan erős, mint a Bonferroni?</summary>
<div class="ans">A p-értékeket növekvő sorba rendezzük. Az m-edik legkisebbet $\alpha/(K - m + 1)$-hez hasonlítjuk, a legkisebbtől indulva; az első el nem vetett hipotézisnél megállunk, onnan mindent elfogadunk. A küszöbök a legkisebb kivételével nagyobbak α/K-nál, így minden Bonferroni-elvetést a Holm is elvet. FWER ≤ α tetszőleges függőség mellett.</div></details>
<details><summary>Adott 5 p-érték: 0,004; 0,009; 0,02; 0,03; 0,4. Mit vet el α = 5% mellett a Bonferroni, a Holm és a BH?</summary>
<div class="ans">Bonferroni (küszöb 0,01): 0,004 és 0,009, tehát 2. Holm (küszöbök 0,01; 0,0125; 0,0167; 0,025; 0,05): 0,004 ≤ 0,01 igen, 0,009 ≤ 0,0125 igen, 0,02 ≤ 0,0167 nem: megáll, 2 elvetés. BH (küszöbök 0,01; 0,02; 0,03; 0,04; 0,05): a legnagyobb m, ahol $p_{(m)} \le m\cdot 0{,}01$, az m = 4 (0,03 ≤ 0,04), tehát 4 elvetés.</div></details>
<details><summary>Mi a p-hacking? Sorolj fel legalább három formáját!</summary>
<div class="ans">Az elemzés alakítása, amíg szignifikáns eredmény nem jön ki, és csak ennek közlése. Formái: több kimenet közül a legjobb közlése, menet közbeni megállás (optional stopping), részcsoport-elemzések, különböző kontrollváltozók és specifikációk kipróbálása, kiugró értékek szelektív kizárása, HARKing (hipotézis az eredmény után). Védekezés: előzetes regisztráció, korrekció, teljes közlés, replikáció.</div></details>
<details><summary>Miért korrelálhat két független idősor „szignifikánsan”?</summary>
<div class="ans">Ha a sorok autokorreláltak (trendelnek), a megfigyelések nem függetlenek, a korreláció szórása jóval nagyobb, mint $1/\sqrt n$ (két AR(1) sornál kb. $(1 + \rho^2)/(1 - \rho^2)$-szeres variancia). A szokásos t-próba ezért túl gyakran utasít el. Véletlen bolyongásoknál ez a látszólagos regresszió (Granger–Newbold).</div></details>
<details><summary>10 000 alapkezelő közül hánynak lesz pusztán szerencséből 10 éves hibátlan sorozata, ha mindegyik 50% eséllyel veri a piacot? Mi következik ebből?</summary>
<div class="ans">$10\,000\cdot 0{,}5^{10} \approx 9{,}8$. Egy hibátlan sorozat tehát önmagában nem bizonyítja a tehetséget, mert sok alapkezelő közül utólag választjuk ki. A legjobb alapkezelő p-értékét a többszörös tesztelésre korrigálni kell (Bonferroni: $10\,000\cdot 0{,}5^{10} \gt 1$, vagyis nem szignifikáns).</div></details>
</div>
</section>
`;

  const pc = (v, d = 1) => num(d)(100 * v) + '%';
  const hu = v => Math.round(v).toLocaleString('hu-HU');
  // Student-t eloszlás: kétoldali p-érték a regularizált nem teljes béta-függvénnyel
  function lgam(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) {
    const FP = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
      aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break; }
    return h;
  }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const pT = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));
  const tInv = (p2, df) => { let lo = 0, hi = 50; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (pT(m, df) > p2) lo = m; else hi = m; } return (lo + hi) / 2; };
  const pZ = z => 2 * (1 - normCdf(Math.abs(z)));

  // ---------- 1. Sok próba, egy szint: FWER ----------
  function vizFWER(root) {
    const f = frame(root, 'Hány „szignifikáns” eredmény jön ki a semmiből?', 'K egymástól független hipotézist tesztelünk, és mindegyik nullhipotézis igaz (nincs hatás). Bal oldalon annak valószínűsége, hogy legalább egy próba szignifikáns lesz (FWER), a próbák számának függvényében: korrekció nélkül, illetve Bonferroni-korrekcióval. Jobb oldalon a választott K mellett a fontos számok.');
    const sK = slider(f.ctr, { label: 'próbák száma K', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const sA = slider(f.ctr, { label: 'szignifikanciaszint α', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: n2 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const K = sK.value, a = sA.value, naive = [], bonf = [];
      for (let k = 1; k <= 100; k++) { naive.push([k, 1 - (1 - a) ** k]); bonf.push([k, 1 - (1 - a / k) ** k]); }
      const fw = 1 - (1 - a) ** K, fb = 1 - (1 - a / K) ** K, zc = normInv(1 - a / 2), zb = normInv(1 - a / (2 * K)), sid = 1 - (1 - a) ** (1 / K);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 100], label: 'próbák száma K', format: n0, ticks: 5 }, y: { domain: [0, 1.02], label: 'P(legalább egy hamis pozitív)', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'korrekció nélkül', color: C2 }, { label: 'Bonferroni (α/K)', color: C3 }, { label: `α = ${n2(a)}`, color: MUTED }],
        series: [{ type: 'line', data: naive, color: C2, width: 2.4, name: 'korrekció nélkül' }, { type: 'line', data: bonf, color: C3, width: 2.4, name: 'Bonferroni' }, { type: 'hline', value: a, color: MUTED, dash: '4 4', width: 1.2 },
          { type: 'points', data: [[K, fw]], color: C2, r: 6, name: 'jelenlegi K' }, { type: 'points', data: [[K, fb]], color: C3, r: 6, name: 'jelenlegi K, Bonferroni' }],
        tooltip: q => `K = ${q[0]}<br>${pc(q[1])}` });
      Rp.innerHTML = hbarsHTML(`K = ${K} próbánál`, [['P(≥ 1 hamis pozitív), korrekció nélkül', fw, C2, pc(fw)], ['P(≥ 1 hamis pozitív), Bonferroni', fb, C3, pc(fb)]], 1)
        + hbarsHTML('Kritikus érték (kétoldali z-próba)', [['egy próba: z₁₋α/₂', zc, MUTED, n2(zc)], ['Bonferroni: z₁₋α/(2K)', zb, C3, n2(zb)]], Math.max(zb, 4));
      f.out.innerHTML = `<span>FWER korrekció nélkül: <b>${pc(fw)}</b></span><span>várható hamis pozitív: <b>${n2(a * K)}</b></span><span>Bonferroni-küszöb: <b>p ≤ ${num(4)(a / K)}</b></span><span>|z| > <b>${n2(zb)}</b> kell</span>`;
      explain(f.calc, null, [
        ['Egy próba igaz H₀ mellett α valószínűséggel ad hamis pozitívat. K független próbánál annak a valószínűsége, hogy egyik sem hamis pozitív, (1 − α) a K-adik hatványon, így:', String.raw`\text{FWER} = P(V \ge 1) = 1 - (1 - \alpha)^K = 1 - (1 - ${F(a, 2)})^{${K}} = ${F(fw, 4)}`],
        ['A hamis pozitívok számának várható értéke (függetlenségtől függetlenül) αK:', String.raw`E(V) = K\alpha = ${K}\cdot ${F(a, 2)} = ${F(a * K, 2)}`],
        ['Bonferroni-korrekció: minden próbát α/K szinten végzünk. A Boole-egyenlőtlenség szerint így a FWER tetszőleges függőség mellett is legfeljebb α:', String.raw`\text{FWER} \le \sum_{k=1}^{K}P(p_k \le \alpha/K) = K\cdot\frac{\alpha}{K} = \alpha, \qquad \text{itt } 1 - \Big(1 - \frac{${F(a, 2)}}{${K}}\Big)^{${K}} = ${F(fb, 4)}`],
        ['Független próbáknál a pontos küszöb a Šidák-féle, alig enyhébb a Bonferroninál. A z-próba kritikus értéke Bonferroni mellett jóval 1,96 fölé kerül; ezért mondja Harvey, Liu és Zhu (2016), hogy a sok tesztelt faktor miatt a pénzügyi kutatásban t > 3 kellene:', String.raw`\alpha_{\text{Šidák}} = 1 - (1 - \alpha)^{1/K} = ${F(sid, 5)}, \qquad \frac{\alpha}{K} = ${F(a / K, 5)}, \qquad z_{1-\alpha/(2K)} = ${F(zb, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Szerencsés alapkezelők ----------
  function vizFund(root) {
    const f = frame(root, 'Szerencse vagy tehetség? Alapkezelők, akik sorozatban verik a piacot', 'N alapkezelő mindegyike minden évben 50% eséllyel veri a piacot (mintha pénzfeldobás döntené el), kivéve egy kis „ügyes” csoportot, amely 65% eséllyel. Bal oldalon: hány alapkezelő verte a piacot pontosan k évben (logaritmikus skálán), jobb oldalon a hibátlan sorozatok és a hozzájuk tartozó p-értékek.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'alapkezelők száma N', min: 100, max: 20000, step: 100, value: 10000, format: hu }, () => go());
    const sY = slider(f.ctr, { label: 'évek száma', min: 5, max: 15, step: 1, value: 10, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'ügyes alapkezelők aránya', min: 0, max: 0.1, step: 0.01, value: 0.01, format: v => num(0)(100 * v) + '%' }, () => go());
    let seed = 1; buttons(f, [['Új szimuláció', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, Y = sY.value, s = sS.value, g = rng(17 + seed * 7), cnt = new Array(Y + 1).fill(0); let perfL = 0, perfS = 0;
      const nS = Math.round(N * s);
      for (let m = 0; m < N; m++) { const q = m < nS ? 0.65 : 0.5; let w = 0; for (let y = 0; y < Y; y++) if (g() < q) w++; cnt[w]++; if (w === Y) { if (m < nS) perfS++; else perfL++; } }
      const ser = [], top = Math.log10(Math.max(...cnt, 10)) + 0.3;
      cnt.forEach((c, k) => { if (c > 0) ser.push({ type: 'segment', from: [k, 0], to: [k, Math.log10(c) + (c === 1 ? 0.06 : 0)], color: k === Y ? C4 : C1, width: Math.max(6, 160 / (Y + 1)) }); });
      const expL = (N - nS) * 0.5 ** Y, p1 = 0.5 ** Y, pB = Math.min(1, N * p1);
      ser.push({ type: 'points', data: cnt.map((c, k) => [k, c > 0 ? Math.log10(c) : 0]).filter((q, k) => cnt[k] > 0), color: 'transparent', r: 6, ring: false, name: 'alapkezelők' });
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-0.7, Y + 0.7], label: 'hány évben verte a piacot', format: v => (Number.isInteger(v) ? n0(v) : ''), ticks: 6 }, y: { domain: [0, top], label: 'alapkezelők száma (log skála)', format: v => n0(10 ** v) },
        legend: [{ label: 'alapkezelők', color: C1 }, { label: 'minden évben verte', color: C4 }], series: ser,
        tooltip: q => `${q[0]} év: ${n0(Math.round(10 ** q[1]))} alapkezelő` });
      Rp.innerHTML = hbarsHTML(`Hibátlan, ${Y} éves sorozatok`, [['várható szerencsés (nem ügyes)', expL, MUTED, n1(expL)], ['szimulált: szerencsés', perfL, C1, n0(perfL)], ['szimulált: ügyes', perfS, C3, n0(perfS)]], Math.max(expL, perfL, perfS, 1))
        + hbarsHTML('p-érték a legjobb alapkezelőre', [['egyetlen próbaként', p1, C2, p1 < 0.001 ? num(5)(p1) : n3(p1)], ['Bonferroni-korrigált (N-szeres)', pB, C3, pB >= 1 ? '1' : n3(pB)]], 1);
      const share = perfL + perfS > 0 ? perfS / (perfL + perfS) : 0;
      f.out.innerHTML = `<span>hibátlan sorozat: <b>${perfL + perfS}</b> alapkezelő, ebből ügyes <b>${perfS}</b> (${num(0)(100 * share)}%)</span><span>várható szerencsés: <b>${n1(expL)}</b></span>`;
      explain(f.calc, null, [
        [`Egy képességek nélküli alapkezelő ${Y} évből mindet 0,5 a ${Y}. hatványon valószínűséggel nyeri meg. Egyetlen alapkezelőt vizsgálva ez nagyon kicsi p-érték:`, String.raw`P(\text{${Y} év nyerés} \mid H_0) = 0{,}5^{${Y}} = ${F(p1, 6)}`],
        [`Csakhogy ${hu(N)} alapkezelő közül válogatunk. A hibátlan sorozatú szerencsések várható száma:`, String.raw`E(\#\text{szerencsés}) = (N - N_{\text{ügyes}})\cdot 0{,}5^{${Y}} = ${n0(N - nS)}\cdot ${F(p1, 6)} = ${F(expL, 2)}`],
        ['Ha a legjobbat választjuk ki, a helyes kérdés: mekkora az esélye, hogy N képességek nélküli alapkezelő közül legalább egy ilyen sorozatot fut? A Bonferroni-korrekció ezt felülről becsüli:', String.raw`P(\text{legalább egy}) = 1 - (1 - 0{,}5^{${Y}})^{${N}} = ${F(1 - (1 - p1) ** N, 4)} \le N\cdot 0{,}5^{${Y}} = ${F(N * p1, 3)}`],
        [perfL + perfS > 0 ? `A szimulációban ${perfL + perfS} alapkezelő hibátlan, közülük ${perfS} valóban ügyes. A hibátlan sorozat tehát ${share < 0.5 ? 'többnyire szerencse' : 'itt nagyrészt tehetséget jelez, mert az ügyesek aránya és előnye elég nagy'}. Ez a túlélési torzítás és a többszörös tesztelés pénzügyi formája: a sikeres alapok reklámjai a sok sikertelen alapról hallgatnak.` : 'A szimulációban most senki nem futott hibátlan sorozatot; növeld N-t vagy csökkentsd az évek számát.', String.raw`\frac{\text{ügyes}}{\text{hibátlan}} = \frac{${perfS}}{${perfL + perfS}}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Bonferroni, Holm, Benjamini–Hochberg ----------
  function vizHolm(root) {
    const f = frame(root, 'Bonferroni, Holm és Benjamini–Hochberg egy mintán', 'M = 20 hipotézis, ebből m₁ mögött valódi hatás áll (a z-statisztika várható értéke μ), a többinél nincs hatás. Bal oldalon a p-értékek nagyság szerint sorba rendezve, −log₁₀ p skálán (2 = 0,01, 3 = 0,001), a három módszer küszöbeivel: egy pont akkor elutasított, ha a küszöb fölött van. Jobb oldalon 2000 ismételt szimuláció átlagai.');
    const go = later(() => upd());
    const sM1 = slider(f.ctr, { label: 'valódi hatások száma m₁', min: 0, max: 20, step: 1, value: 5, format: n0 }, () => go());
    const sMu = slider(f.ctr, { label: 'a hatás nagysága μ (a z várható értéke)', min: 0, max: 5, step: 0.25, value: 3, format: n2 }, () => go());
    const sA = slider(f.ctr, { label: 'szint α', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: n2 }, () => go());
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), M = 20, R = 2000;
    function decide(ps, a) {
      const o = ps.map((p, i) => [p, i]).sort((u, v) => u[0] - v[0]), r = { naive: ps.map(p => p <= a), bonf: ps.map(p => p <= a / M), holm: new Array(M).fill(false), bh: new Array(M).fill(false) };
      for (let m = 0; m < M; m++) { if (o[m][0] <= a / (M - m)) r.holm[o[m][1]] = true; else break; }
      let kmax = -1; for (let m = 0; m < M; m++) if (o[m][0] <= a * (m + 1) / M) kmax = m; for (let m = 0; m <= kmax; m++) r.bh[o[m][1]] = true;
      return r;
    }
    const draws = (g, m1, mu) => Array.from({ length: M }, (_, i) => pZ((i < m1 ? mu : 0) + normal(g)));
    function upd() {
      const m1 = sM1.value, mu = sMu.value, a = sA.value, g = rng(23 + seed * 29), ps = draws(g, m1, mu), d = decide(ps, a);
      const ord = ps.map((p, i) => [p, i]).sort((u, v) => u[0] - v[0]), L = p => -Math.log10(Math.max(p, 1e-12));
      const ymax = Math.max(4, ...ord.map(q => L(q[0]))) * 1.08;
      const holmL = [], bhL = []; for (let m = 0; m < M; m++) { holmL.push([m + 0.5, L(a / (M - m))], [m + 1.5, L(a / (M - m))]); bhL.push([m + 1, L(a * (m + 1) / M)]); }
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, M + 1], label: 'rang (a legkisebb p-értéktől)', format: n0, ticks: 5 }, y: { domain: [0, ymax], label: '−log₁₀ p', format: n1 },
        legend: [{ label: 'valódi hatás', color: C3, point: true }, { label: 'nincs hatás', color: C2, point: true }, { label: `α = ${n2(a)}`, color: MUTED }, { label: 'Bonferroni α/M', color: C1 }, { label: 'Holm', color: C4 }, { label: 'BH', color: 'var(--text-primary)' }],
        series: [{ type: 'hline', value: L(a), color: MUTED, dash: '4 4', width: 1.2 }, { type: 'hline', value: L(a / M), color: C1, dash: '1 0', width: 1.6 }, { type: 'line', data: holmL, color: C4, width: 1.8 }, { type: 'line', data: bhL, color: 'var(--text-primary)', width: 1.6, dash: '5 4' },
          { type: 'points', data: ord.map((q, m) => [m + 1, L(q[0])]).filter((q, m) => ord[m][1] < m1), color: C3, r: 5.5, name: 'valódi hatás' }, { type: 'points', data: ord.map((q, m) => [m + 1, L(q[0])]).filter((q, m) => ord[m][1] >= m1), color: C2, r: 5.5, name: 'nincs hatás' }],
        tooltip: q => `${q[0]}. legkisebb<br>p = ${num(4)(10 ** -q[1])}` });
      // ismételt szimuláció
      const S = { naive: [0, 0, 0], bonf: [0, 0, 0], holm: [0, 0, 0], bh: [0, 0, 0] }, g2 = rng(991 + seed);
      for (let r = 0; r < R; r++) { const dd = decide(draws(g2, m1, mu), a); for (const k in S) { let V = 0, T = 0; dd[k].forEach((x, i) => { if (x) { if (i < m1) T++; else V++; } }); if (V > 0) S[k][0]++; S[k][1] += V / Math.max(1, V + T); S[k][2] += m1 ? T / m1 : 0; } }
      const NM = { naive: 'korrekció nélkül', bonf: 'Bonferroni', holm: 'Holm', bh: 'Benjamini–Hochberg' }, CL = { naive: C2, bonf: C1, holm: C4, bh: MUTED };
      const cnt = k => d[k].filter(x => x).length, fal = k => d[k].filter((x, i) => x && i >= m1).length;
      Rp.innerHTML = hbarsHTML('FWER: P(legalább egy hamis felfedezés)', Object.keys(S).map(k => [NM[k], S[k][0] / R, CL[k], pc(S[k][0] / R)]), Math.max(0.2, ...Object.values(S).map(v => v[0] / R)))
        + hbarsHTML('FDR: a hamis felfedezések várható aránya', Object.keys(S).map(k => [NM[k], S[k][1] / R, CL[k], pc(S[k][1] / R)]), Math.max(0.2, ...Object.values(S).map(v => v[1] / R)))
        + (m1 ? hbarsHTML('Erő: a valódi hatások hány %-át találjuk meg', Object.keys(S).map(k => [NM[k], S[k][2] / R, CL[k], pc(S[k][2] / R)]), 1) : '');
      f.out.innerHTML = `<span>ezen a mintán elutasított (ebből hamis): ${Object.keys(NM).map(k => `${NM[k]} <b>${cnt(k)}</b> (${fal(k)})`).join(', ')}</span>`;
      const p1 = ord[0][0], p2 = ord[1][0], ptx = p => (p < 1e-4 ? String.raw`\lt 0{,}0001` : '= ' + F(p, 4));
      explain(f.calc, null, [
        ['Bonferroni: minden p-értéket ugyanahhoz a szigorú küszöbhöz mérünk. A FWER-t tetszőleges függőség mellett α alatt tartja, de sok valódi hatást elveszít:', String.raw`p_k \le \frac{\alpha}{M} = \frac{${F(a, 2)}}{${M}} = ${F(a / M, 4)} \quad\Rightarrow\quad ${cnt('bonf')}\ \text{elutasítás}`],
        ['Holm (lépcsőzetesen lefelé haladó módszer): sorba rendezzük a p-értékeket; a legkisebbet α/M-hez, a másodikat α/(M − 1)-hez hasonlítjuk, és így tovább, amíg egy nem bukik el; onnan minden további elfogadott. Ugyanúgy α alatt tartja a FWER-t, de legalább annyit utasít el, mint a Bonferroni:', String.raw`p_{(1)} ${ptx(p1)} \ \text{vs.}\ \frac{\alpha}{${M}} = ${F(a / M, 4)}, \qquad p_{(2)} ${ptx(p2)} \ \text{vs.}\ \frac{\alpha}{${M - 1}} = ${F(a / (M - 1), 4)}, \ \dots \Rightarrow ${cnt('holm')}\ \text{elutasítás}`],
        ['Benjamini–Hochberg: nem a FWER-t, hanem a hamis felfedezések várható arányát (FDR) tartja α alatt. A legnagyobb olyan m rangot keressük, amelyre p₍ₘ₎ ≤ mα/M, és az első m hipotézist mind elutasítjuk. Engedékenyebb, ezért nagyobb az ereje:', String.raw`p_{(m)} \le \frac{m}{M}\,\alpha \quad\Rightarrow\quad ${cnt('bh')}\ \text{elutasítás}, \qquad \text{FDR} = E\Big(\frac{V}{\max(R, 1)}\Big)`],
        [`2000 ismétlésben a FWER: korrekció nélkül ${pc(S.naive[0] / R)}, Bonferroni ${pc(S.bonf[0] / R)}, Holm ${pc(S.holm[0] / R)}, BH ${pc(S.bh[0] / R)}. ${m1 === 0 ? 'Ha minden nullhipotézis igaz, a BH is α-n tartja a FWER-t (ekkor FDR = FWER).' : 'Ha vannak valódi hatások, a BH FWER-je α fölé mehet, de a felfedezéseinek csak kis része hamis, és több valódi hatást talál meg.'}`, String.raw`\text{Bonferroni} \subseteq \text{Holm} \subseteq \text{BH} \quad (\text{az elutasított hipotézisek halmaza})`],
      ]);
    }
    upd();
  }

  // ---------- 4. p-hacking szimuláció ----------
  function vizHack(root) {
    const f = frame(root, 'p-hacking: hogyan lesz hatás a semmiből?', 'Egy kutató kísérletet végez (legfeljebb 100 kezelt és 100 kontroll alany), amelyben valójában nincs hatás. A „kutatói szabadságfokok”: több kimeneti változót is mérhet és a legjobbat közli, menet közben többször is ránézhet az adatokra és megállhat, amint p < 0,05, és a hatást részcsoportokban (nemenként) is megnézheti. Bal oldalon a közölt szignifikáns p-értékek eloszlása, jobb oldalon a hamis pozitív arány 2000 szimulált kutatásban.');
    const go = later(() => upd());
    const sK = slider(f.ctr, { label: 'kimeneti változók száma', min: 1, max: 10, step: 1, value: 3, format: n0 }, () => go());
    const sR = slider(f.ctr, { label: 'a kimenetek korrelációja', min: 0, max: 0.9, step: 0.1, value: 0.5, format: n1 }, () => go());
    const sL = slider(f.ctr, { label: 'adatokra nézések száma (köztes elemzések)', min: 1, max: 10, step: 1, value: 5, format: n0 }, () => go());
    let sub = true; const getS = choice(f, [['1', 'részcsoportok is'], ['0', 'csak a teljes minta']], '1', v => { sub = v === '1'; upd(); });
    let seed = 1; buttons(f, [['Új szimuláció', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), NMAX = 200;
    // egy kutatás: visszaadja a közölt p-értéket és hogy szignifikáns-e
    function study(g, K, rho, L, useSub, eff = 0) {
      const cs = []; // cs[j][grp][sex] = [n, sum, sq] prefixek ellenőrzési pontokban
      const chk = Array.from({ length: L }, (_, j) => Math.round(NMAX * (j + 1) / L));
      const acc = Array.from({ length: K }, () => [[[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]]]);
      let ci = 0;
      for (let i = 0; i < NMAX; i++) {
        const grp = i % 2, sex = g() < 0.5 ? 1 : 0, fct = normal(g);
        for (let j = 0; j < K; j++) { const y = Math.sqrt(rho) * fct + Math.sqrt(1 - rho) * normal(g) + (grp ? eff : 0), a = acc[j][grp][sex]; a[0]++; a[1] += y; a[2] += y * y; }
        if (i + 1 === chk[ci]) {
          let best = 1;
          for (let j = 0; j < K; j++) {
            const cells = useSub ? [[0], [1], [0, 1]] : [[0, 1]];
            for (const S of cells) {
              let n1 = 0, s1 = 0, q1 = 0, n0 = 0, s0 = 0, q0 = 0;
              S.forEach(x => { const a = acc[j][1][x], b = acc[j][0][x]; n1 += a[0]; s1 += a[1]; q1 += a[2]; n0 += b[0]; s0 += b[1]; q0 += b[2]; });
              if (n1 < 3 || n0 < 3) continue;
              const m1 = s1 / n1, m0 = s0 / n0, v = ((q1 - n1 * m1 * m1) + (q0 - n0 * m0 * m0)) / (n1 + n0 - 2), t = (m1 - m0) / Math.sqrt(v * (1 / n1 + 1 / n0));
              if (Math.abs(t) > 1.6) { const p = pT(t, n1 + n0 - 2); if (p < best) best = p; }
            }
          }
          if (best < 0.05) return [best, true];
          ci++;
        }
      }
      return [1, false];
    }
    const run = (R, K, rho, L, useSub, sd, eff = 0) => { const g = rng(sd), ps = []; let hit = 0; for (let r = 0; r < R; r++) { const [p, s] = study(g, K, rho, L, useSub, eff); if (s) { hit++; ps.push(p); } } return { fpr: hit / R, ps }; };
    function upd() {
      const K = sK.value, rho = sR.value, L = sL.value, R = 2000, sd = 3 + seed * 41;
      const all = run(R, K, rho, L, sub, sd), hon = run(R, 1, 0, 1, false, sd + 1);
      const tru = run(1000, 1, 0, 1, false, sd + 5, 0.3), oK = run(1000, K, rho, 1, false, sd + 2), oL = run(1000, 1, 0, L, false, sd + 3), oS = run(1000, 1, 0, 1, true, sd + 4);
      const H1 = hist(all.ps, 0, 0.05, 10, Math.max(1, all.ps.length)), H0 = hist(tru.ps, 0, 0.05, 10, Math.max(1, tru.ps.length));
      const ymax = Math.max(H1.max, H0.max, 30) * 1.1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 0.05], label: 'a közölt szignifikáns p-érték', format: fa, ticks: 5 }, y: { domain: [0, ymax], label: 'sűrűség', format: () => '' },
        legend: [{ label: 'valódi hatás, őszinte elemzés', color: C3 }, { label: 'nincs hatás, p-hackelő kutató', color: C2 }, { label: 'nincs hatás, őszinte (egyenletes)', color: MUTED }],
        series: [{ type: 'area', data: H0.pts, color: C3, opacity: 0.2, base: 0 }, { type: 'line', data: H0.pts, color: C3, width: 1.8 }, { type: 'line', data: H1.pts, color: C2, width: 2.4, name: 'p-hackelő' }, { type: 'hline', value: 20, color: MUTED, dash: '4 4', width: 1.2 }],
        tooltip: q => `p ≈ ${num(3)(q[0])}` });
      const mx = Math.max(0.3, all.fpr);
      Rp.innerHTML = hbarsHTML('Hamis pozitív arány (nincs valódi hatás)', [['őszinte: 1 kimenet, 1 elemzés', hon.fpr, C1, pc(hon.fpr)], [`csak ${K} kimenet közül a legjobb`, oK.fpr, MUTED, pc(oK.fpr)], [`csak ${L}-szeri ránézés`, oL.fpr, MUTED, pc(oL.fpr)], ['csak részcsoportok', oS.fpr, MUTED, pc(oS.fpr)], ['mind együtt (a beállítás szerint)', all.fpr, C2, pc(all.fpr)]], mx);
      const near = all.ps.filter(p => p > 0.04).length / Math.max(1, all.ps.length), smallT = tru.ps.filter(p => p < 0.01).length / Math.max(1, tru.ps.length), smallH = all.ps.filter(p => p < 0.01).length / Math.max(1, all.ps.length);
      f.out.innerHTML = `<span>hamis pozitív arány: őszinte <b>${pc(hon.fpr)}</b>, p-hackelő <b>${pc(all.fpr)}</b></span><span>p &lt; 0,01 a szignifikánsak közül: valódi hatásnál <b>${num(0)(100 * smallT)}%</b>, p-hackelve <b>${num(0)(100 * smallH)}%</b> (egyenletesnél 20%)</span>`;
      explain(f.calc, null, [
        ['Az őszinte kutató egyetlen, előre rögzített próbát végez a teljes mintán. Igaz H₀ mellett a p-érték egyenletes eloszlású, így 5% eséllyel lesz szignifikáns, és a szignifikáns p-értékek egyenletesen oszlanak el 0 és 0,05 között:', String.raw`P(p \le 0{,}05 \mid H_0) = 0{,}05, \qquad \text{szimulált: } ${F(hon.fpr, 3)}`],
        [`Több kimenet közül a legjobbat közölve: K = ${K} független kimenetnél a hamis pozitív arány 1 − 0,95 a K-adikon lenne; a kimenetek korrelációja (most ${n1(rho)}) ezt csökkenti, de nem szünteti meg:`, String.raw`1 - 0{,}95^{${K}} = ${F(1 - 0.95 ** K, 3)} \ (\text{független eset}), \qquad \text{szimulált } (\rho = ${F(rho, 1)}): ${F(oK.fpr, 3)}`],
        [`Köztes elemzések („optional stopping”): ha ${L}-szer nézünk rá az adatokra, és megállunk, amint p < 0,05, minden ránézés újabb esély a hamis pozitívra. A végtelen sok ránézés 1 valószínűséggel szignifikanciához vezetne. Részcsoportokkal (nő, férfi, együtt) a próbák száma tovább nő:`, String.raw`\text{ránézés: } ${F(oL.fpr, 3)}, \qquad \text{részcsoportok: } ${F(oS.fpr, 3)}, \qquad \text{együtt: } ${F(all.fpr, 3)}`],
        [`A szignifikáns p-értékek eloszlása (p-görbe) árulkodó. Valódi hatásnál (itt 0,3 szórásnyi különbség) a nagyon kicsi p-értékek dominálnak: a szignifikánsak ${num(0)(100 * smallT)}%-a 0,01 alatti. Ha nincs hatás, a szignifikáns p-értékek legfeljebb egyenletesen oszlanak el 0 és 0,05 között (20% jutna minden 0,01-es sávra), p-hackingnél gyakran még a küszöb felé is tolódnak (most a 0,04–0,05 sávba ${num(0)(100 * near)}% esik). A p-görbe elemzés (Simonsohn, Nelson és Simmons, 2014) egy irodalom szignifikáns p-értékeinek alakjából következtet arra, van-e mögöttük valódi hatás.`, String.raw`P(p \lt 0{,}01 \mid \text{szign.}): \ ${F(smallT, 3)} \ (\text{valódi hatás}), \quad ${F(smallH, 3)} \ (\text{p-hacking}), \quad 0{,}2 \ (\text{egyenletes})`],
      ]);
    }
    upd();
  }

  // ---------- 5. Látszólagos korreláció autokorrelált idősorok között ----------
  function vizSpur(root) {
    const f = frame(root, 'Statisztikai illúzió: korreláló, de független idősorok', 'K egymástól teljesen független, AR(1) idősort generálunk (például havi makroadatok négy évre), és páronként kiszámoljuk a korrelációjukat. A szokásos t-próba független megfigyeléseket feltételez; autokorrelált sorok esetén ez nem teljesül. Bal oldalon a páronkénti korrelációk eloszlása 400 szimulációból, a szokásos 5%-os kritikus értékekkel; jobb oldalon, milyen gyakran találunk „szignifikáns” kapcsolatot.');
    const go = later(() => upd());
    const sRho = slider(f.ctr, { label: 'autokorreláció ρ', min: 0, max: 0.99, step: 0.01, value: 0.8, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'megfigyelések száma n', min: 20, max: 240, step: 4, value: 48, format: n0 }, () => go());
    const sK = slider(f.ctr, { label: 'idősorok száma K', min: 2, max: 15, step: 1, value: 6, format: n0 }, () => go());
    let seed = 1; buttons(f, [['Új szimuláció', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), R = 400;
    function upd() {
      const rho = sRho.value, n = sN.value, K = sK.value, g = rng(61 + seed * 3), rs = [], mx = [];
      const tc = tInv(0.05, n - 2), rc = tc / Math.sqrt(n - 2 + tc * tc), infl = Math.sqrt((1 + rho * rho) / (1 - rho * rho)), rcB = Math.min(0.999, rc * infl);
      let sig = 0, sigB = 0, anyR = 0;
      for (let r = 0; r < R; r++) {
        const S = [];
        for (let k = 0; k < K; k++) { const a = new Float64Array(n); let v = normal(g); for (let t = 0; t < n; t++) { if (t > 0) v = rho * v + Math.sqrt(1 - rho * rho) * normal(g); a[t] = v; } const m = a.reduce((s, x) => s + x, 0) / n; let ss = 0; for (let t = 0; t < n; t++) { a[t] -= m; ss += a[t] * a[t]; } const sd = Math.sqrt(ss); for (let t = 0; t < n; t++) a[t] /= sd; S.push(a); }
        let best = 0, any = false;
        for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) { let c = 0; for (let t = 0; t < n; t++) c += S[i][t] * S[j][t]; rs.push(c); if (Math.abs(c) > rc) { sig++; any = true; } if (Math.abs(c) > rcB) sigB++; if (Math.abs(c) > best) best = Math.abs(c); }
        if (any) anyR++; mx.push(best);
      }
      const P = rs.length, H = hist(rs, -1, 1, 40, P), ref = []; for (let q = 0; q <= 100; q++) { const v = -1 + q / 50; ref.push([v, Math.sqrt(n) * normPdf(v * Math.sqrt(n))]); }
      const ymax = Math.max(H.max, Math.sqrt(n) * normPdf(0)) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 1], label: 'páronkénti korreláció r', format: fa, ticks: 5 }, y: { domain: [0, ymax], label: 'sűrűség', format: () => '' },
        legend: [{ label: 'szimulált (független sorok)', color: C1 }, { label: 'ha a megfigyelések függetlenek', color: C3 }, { label: `±${n2(rc)} kritikus érték`, color: C2 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.35, base: 0 }, { type: 'line', data: H.pts, color: C1, width: 1.4 }, { type: 'line', data: ref, color: C3, width: 2, dash: '6 4', name: 'független eset' }, { type: 'vline', value: rc, color: C2, dash: '4 4', width: 1.4 }, { type: 'vline', value: -rc, color: C2, dash: '4 4', width: 1.4 }],
        tooltip: q => `r = ${n2(q[0])}` });
      Rp.innerHTML = hbarsHTML('„Szignifikáns” párok aránya (5%-os t-próba)', [['szokásos t-próbával', sig / P, C2, pc(sig / P)], ['Bartlett-korrekcióval', sigB / P, C3, pc(sigB / P)], ['elvárt', 0.05, MUTED, '5,0%']], Math.max(0.3, sig / P))
        + hbarsHTML(`Legalább egy „szignifikáns” pár a ${K * (K - 1) / 2} közül`, [['szokásos t-próbával', anyR / R, C2, pc(anyR / R)]], 1)
        + hbarsHTML('A legnagyobb |r| átlaga', [['szimulált', mean(mx), C1, n2(mean(mx))]], 1);
      f.out.innerHTML = `<span>„szignifikáns” párok: <b>${pc(sig / P)}</b> (elvárt 5%)</span><span>legalább egy a ${K * (K - 1) / 2} párból: <b>${pc(anyR / R)}</b></span>`;
      explain(f.calc, null, [
        ['A korreláció szokásos próbája független, azonos eloszlású megfigyeléseket feltételez; ekkor H₀ mellett r közelítőleg N(0, 1/n) eloszlású, és a kritikus érték:', String.raw`t = \frac{r\sqrt{n - 2}}{\sqrt{1 - r^2}} \sim t_{n-2}, \qquad r_c = \frac{t_c}{\sqrt{n - 2 + t_c^2}} = \frac{${F(tc, 3)}}{\sqrt{${n - 2} + ${F(tc * tc, 3)}}} = ${F(rc, 3)}`],
        ['Két független, de autokorrelált sor korrelációja sokkal jobban szóródik: a megfigyelések nem függetlenek, a tényleges mintaméret kisebb. Bartlett közelítése két AR(1) sorra (azonos ρ):', String.raw`\mathrm{Var}(r) \approx \frac{1}{n}\cdot\frac{1 + \rho^2}{1 - \rho^2} = \frac{1}{${n}}\cdot ${F(infl * infl, 3)}, \qquad n_{\text{eff}} \approx ${F(n / (infl * infl), 1)}`],
        [`Ezért a szokásos próba a párok ${pc(sig / P)}-ánál talál „szignifikáns” korrelációt 5% helyett, és ${K} sor ${K * (K - 1) / 2} párja közül ${pc(anyR / R)} eséllyel legalább egynél. ${n / (infl * infl) < 4 ? 'A Bartlett-közelítés itt már nem használható: az effektív mintaméret néhány megfigyelésre zsugorodik, a korrigált kritikus érték 1 közelébe kerül. Ilyen erős autokorrelációnál a szinteken számolt korreláció semmit nem bizonyít, a változásokat kell vizsgálni.' : `A Bartlett-korrekcióval felskálázott kritikus érték ezt helyreállítja${sigB / P < 0.03 ? ' (kis mintán kissé túl is szigorít, mert |r| ≤ 1 miatt az eloszlás farka rövidebb a normálisnál)' : ''}:`}`, String.raw`r_c^{\text{B}} = r_c\sqrt{\frac{1 + \rho^2}{1 - \rho^2}} = ${F(rcB, 3)} \ \Rightarrow\ ${F(sigB / P, 3)}`],
        [rho > 0.95 ? 'ρ → 1 esetén (véletlen bolyongás) a sorok trendszerűen vándorolnak, és szinte bármely két sor „korrelál”: ez a Granger és Newbold (1974) által leírt látszólagos regresszió. Ilyenkor a differenciált sorokat kell vizsgálni (lásd a Granger-okság fejezetet).' : 'Minél nagyobb ρ, annál erősebb az illúzió; ρ → 1 esetén (véletlen bolyongás) ez a Granger–Newbold-féle látszólagos regresszió. A szokásos védekezés: differenciálás, vagy az autokorrelációt figyelembe vevő standard hiba (Newey–West).', String.raw`\rho = ${F(rho, 2)}`],
      ]);
    }
    upd();
  }

  KT.topics['oko/phacking'] = {
    glossary: {
      defs: {
        alpha: ['α (szignifikanciaszint)', 'Egy próbánál az első fajú hiba megengedett valószínűsége; többszörös tesztelésnél a FWER vagy az FDR célszintje.'],
        beta: ['β (másodfajú hiba)', 'Egy valódi hatás ki nem mutatásának valószínűsége; 1 − β a próba ereje.'],
        K: ['K (a próbák száma)', 'A hipotéziscsalád mérete: hány hipotézist tesztelünk együtt.'],
        pm: ['p₍ₘ₎ (rendezett p-érték)', 'A p-értékek nagyság szerint rendezve: p₍₁₎ a legkisebb, p₍ₖ₎ a legnagyobb.'],
        pk: ['pₖ', 'A k. hipotézis p-értéke.'],
        m: ['m (rang)', 'A rendezett p-értékek közötti sorszám.'],
        fwer: ['FWER', 'Family-wise error rate: P(legalább egy igaz H₀ hamis elvetése).'],
        fdr: ['FDR', 'False discovery rate: a hamis felfedezések várható aránya az összes felfedezés között, E(V / max(R, 1)).'],
        V: ['V (hamis felfedezések)', 'A tévesen elvetett igaz nullhipotézisek száma.'],
        R: ['R (felfedezések)', 'Az összes elvetett nullhipotézis száma.'],
        H0: ['H₀ (nullhipotézis)', 'A tesztelt állítás, jellemzően „nincs hatás”.'],
        pi: ['π (a valódi hatások aránya)', 'A tesztelt hipotézisek közül hány százalék mögött áll valóban hatás (előzetes valószínűség).'],
        T: ['T (próbastatisztika)', 'A próbastatisztika mint valószínűségi változó; t_megf. a megfigyelt értéke.'],
        rho: ['ρ (autokorreláció vagy korreláció)', 'Az idősorok elsőrendű autokorrelációja; a regresszió a középhez képletben két mérés korrelációja.'],
        r: ['r (mintabeli korreláció)', 'Két idősor mintabeli korrelációs együtthatója.'],
        rc: ['r_c (kritikus érték)', 'Ennél nagyobb |r| esetén a szokásos próba 5%-on szignifikánsnak mondja a korrelációt.'],
        tc: ['t_c', 'A t-eloszlás kétoldali 5%-os kritikus értéke n − 2 szabadságfokkal.'],
        n: ['n (megfigyelések száma)', 'Az idősorok hossza.'],
        neff: ['n_eff (effektív mintaméret)', 'Ennyi független megfigyelés adna ugyanakkora szóródású korrelációt, mint az autokorrelált sorok.'],
        Y: ['Y₁, Y₂ (két mérés)', 'Ugyanannak a mennyiségnek két, zajjal terhelt mérése (például egy alap hozama két egymást követő évben).'],
        mu: ['μ (sokasági átlag)', 'A mért mennyiség átlaga; a második mérés várhatóan ehhez közelebb van.'],
        zc: ['kritikus z-érték', 'A standard normális eloszlás kvantilise: |z| e fölött szignifikáns.'],
        sid: ['Šidák-küszöb', 'Független próbáknál az egyedi szint, amellyel a FWER pontosan α: 1 − (1 − α)^(1/K).'],
        N: ['N (alapkezelők száma)', 'Ennyi alapkezelő közül választjuk ki utólag a legjobbat.'],
      },
      symbols: [
        [String.raw`z_\{1-\\alpha/\(2K\)\}|z_\{1-\\alpha/2\}`, 'zc'], [String.raw`\\alpha_\{\\text\{Šidák\}\}`, 'sid'], [String.raw`\\alpha(?![A-Za-z])`, 'alpha'], [String.raw`\\beta(?![A-Za-z])`, 'beta'],
        [String.raw`p_\{\(m\)\}|p_\{\([0-9K]\)\}`, 'pm'], [String.raw`(?<![A-Za-z\\])p_k`, 'pk'], [String.raw`\\text\{FWER\}`, 'fwer'], [String.raw`\\text\{FDR\}`, 'fdr'], [String.raw`(?<![A-Za-z\\])H_0`, 'H0'],
        [String.raw`(?<![A-Za-z\\{_^])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_^(])m(?![A-Za-z_)])`, 'm'], [String.raw`(?<![A-Za-z\\{_^])V(?![A-Za-z_])`, 'V'], [String.raw`(?<=\()R(?=, 1\))|(?<=\max\()R`, 'R'], [String.raw`\\pi(?![A-Za-z])`, 'pi'],
        [String.raw`(?<![A-Za-z\\{_^])T(?![A-Za-z_])`, 'T'], [String.raw`\\rho(?![A-Za-z])`, 'rho'], [String.raw`(?<![A-Za-z\\])r_c(?:\^\{\\text\{B\}\})?`, 'rc'], [String.raw`(?<![A-Za-z\\])t_c`, 'tc'], [String.raw`(?<![A-Za-z\\{_^])r(?![A-Za-z_^])`, 'r'],
        [String.raw`n_\{\\text\{eff\}\}`, 'neff'], [String.raw`(?<![A-Za-z\\{_^])n(?![A-Za-z_{])`, 'n'], [String.raw`(?<![A-Za-z\\])Y_[12]`, 'Y'], [String.raw`\\mu(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{_^])N(?![A-Za-z_])`, 'N'],
      ],
      terms: [
        ['p-érték', 'p-érték', 'P(a megfigyeltnél legalább ennyire szélsőséges próbastatisztika | H₀). Nem a H₀ igazságának valószínűsége.'],
        ['első fajú hiba', 'Első fajú hiba', 'Hamis pozitív: igaz H₀ elvetése; valószínűsége egy próbánál α.'],
        ['másodfajú hiba', 'Másodfajú hiba', 'Hamis negatív: hamis H₀ el nem vetése; valószínűsége β.'],
        ['többszörös', 'Többszörös hipotézisvizsgálat', 'Több hipotézis tesztelése ugyanazon adaton vagy kutatásban; a hamis pozitívok esélye a próbák számával nő.'],
        ['FWER', 'FWER (family-wise error rate)', 'P(legalább egy igaz H₀ hamis elvetése a családban).'],
        ['Bonferroni', 'Bonferroni-korrekció', 'Minden próba α/K szinten; FWER ≤ α tetszőleges függőség mellett.'],
        ['Holm', 'Holm-módszer', 'Lépcsőzetes FWER-kontroll: a rendezett p-értékek küszöbe α/(K − m + 1); erősebb a Bonferroninál.'],
        ['Benjamini–Hochberg', 'Benjamini–Hochberg-módszer', 'FDR-kontroll: a legnagyobb m-ig vetünk el, amelyre p₍ₘ₎ ≤ mα/K.'],
        ['Šidák', 'Šidák-korrekció', 'Független próbákra pontos küszöb: 1 − (1 − α)^(1/K).'],
        ['hamis felfedezés', 'Hamis felfedezés', 'Egy igaz nullhipotézis elvetése; FDR: ezek várható aránya a felfedezések között.'],
        ['p-hacking', 'p-hacking', 'Az elemzés alakítása, amíg szignifikáns eredmény nem jön ki, és csak ennek közlése.'],
        ['elágazó utak', 'Az elágazó utak kertje', 'Gelman és Loken: az adat ismeretében hozott elemzési döntések rejtett többszörös tesztelést jelentenek, szándékos csalás nélkül is.'],
        ['HARKing', 'HARKing', 'Hypothesizing After the Results are Known: a hipotézis megfogalmazása az eredmény ismeretében.'],
        ['optional stopping', 'Optional stopping (menet közbeni megállás)', 'Az adatgyűjtés leállítása, amint p < 0,05; növeli a hamis pozitív arányt.'],
        ['publikációs torzítás', 'Publikációs torzítás', 'A szignifikáns eredmények nagyobb eséllyel jelennek meg; a publikált hatások így felülbecsültek.'],
        ['előzetes regisztráció', 'Előzetes regisztráció', 'A hipotézisek és az elemzési terv rögzítése az adatok megismerése előtt.'],
        ['replikáci', 'Replikáció', 'Egy eredmény megismétlése új mintán; a véletlen által létrehozott hatás ilyenkor jellemzően eltűnik.'],
        ['p-görbe', 'p-görbe (p-curve)', 'A szignifikáns p-értékek eloszlása; p-hacking esetén a 0,05 alatt torlódnak, valódi hatásnál a kicsik a gyakoriak.'],
        ['látszólagos korreláció', 'Látszólagos korreláció', 'Független, de autokorrelált (trendelő) idősorok közötti nagy mintabeli korreláció.'],
        ['látszólagos regresszió', 'Látszólagos regresszió', 'Granger–Newbold (1974): két független véletlen bolyongás regressziója gyakran szignifikáns, magas R²-tel.'],
        ['regresszió a középhez', 'Regresszió a középhez', 'Zajos mérésnél a szélsőséges első értéket átlagosan egy átlaghoz közelebbi második követi.'],
        ['túlélési torzítás', 'Túlélési torzítás', 'Csak a ma is létező egységek vizsgálata; a megszűntek kimaradása miatt a teljesítmény túl jónak látszik.'],
        ['Bartlett', 'Bartlett-korrekció', 'Autokorrelált sorok korrelációjának varianciája: (1/n)·Σ ρₓ(k)ρᵧ(k); AR(1)-nél (1 + ρ²)/(1 − ρ²)/n.'],
        ['Newey–West', 'Newey–West standard hiba', 'Heteroszkedaszticitás- és autokorreláció-robusztus standard hiba idősorokra.'],
        ['Boole-egyenlőtlenség', 'Boole-egyenlőtlenség', 'Események uniójának valószínűsége legfeljebb a valószínűségek összege.'],
        ['Monte Carlo', 'Monte Carlo-szimuláció', 'Egy eljárás tulajdonságainak vizsgálata sok, ismert modellből generált mintán.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizFWER(c.querySelector('#viz-fwer')); vizFund(c.querySelector('#viz-fund')); vizHolm(c.querySelector('#viz-holm')); vizHack(c.querySelector('#viz-hack')); vizSpur(c.querySelector('#viz-spur'));
      wireJumps(c);
    },
  };
})();
