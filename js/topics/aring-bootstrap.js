/* Áringadozások · 4. fejezet: Bootstrap. Az i.i.d. bootstrap és Efron tétele, konfidenciaintervallumok (percentilis, BCa),
   amikor a bootstrap nem működik (Singh ellenpéldája, szélsőértékek) és az m-out-of-n bootstrap, függő adatok
   (körkörös blokkos bootstrap, Politis–White blokkméret, AR-szita), paraméteres és vad bootstrap, valamint a bootstrap
   modellértékelésre (.632, .632+) a keresztvalidációval összevetve. A kifejtés, a példák és az ábrák sajátok; az adatok szimuláltak. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    (f._lastBox || f.ctr).after(box); f._lastBox = box; return out;
  }
  // kiválasztó gombsor: az aktív gomb kiemelve
  function choice(f, list, init, cb) {
    let cur = init; const bs = buttons(f, list.map(([k, label]) => [label, () => { cur = k; mark(); cb(k); }]));
    const mark = () => bs.forEach((b, i) => b.classList.toggle('on', list[i][0] === cur)); mark();
    return () => cur;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  // hisztogram lépcsős vonalként: [bal, magasság], [jobb, magasság] párok
  function histo(vals, x0, x1, nb) {
    const w = (x1 - x0) / nb, cnt = new Array(nb).fill(0); let n = 0;
    vals.forEach(v => { if (!isFinite(v)) return; n++; const k = Math.floor((v - x0) / w); if (k >= 0 && k < nb) cnt[k]++; });
    const out = [[x0, 0]]; cnt.forEach((c, k) => { const h = c / (n * w); out.push([x0 + k * w, h], [x0 + (k + 1) * w, h]); }); out.push([x1, 0]);
    return out;
  }
  const hmax = h => Math.max(...h.map(q => q[1]));
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sdev = (a, d = 1) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - d)); };
  function quant(sorted, p) { const h = (sorted.length - 1) * p, i = Math.floor(h), f = h - i; return i + 1 < sorted.length ? sorted[i] + f * (sorted[i + 1] - sorted[i]) : sorted[i]; }
  const ecdf = (sorted, x) => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] <= x) lo = m + 1; else hi = m; } return lo / sorted.length; };
  function ksDist(a, b) { // két rendezett minta Kolmogorov–Szmirnov-távolsága
    let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { const v = Math.min(a[i], b[j]); while (i < a.length && a[i] <= v) i++; while (j < b.length && b[j] <= v) j++; d = Math.max(d, Math.abs(i / a.length - j / b.length)); } return d; }
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cc of c) s += cc / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function digamma(x) { let r = 0; while (x < 6) { r -= 1 / x; x++; } const f = 1 / (x * x); return r + Math.log(x) - 0.5 / x - f * (1 / 12 - f * (1 / 120 - f * (1 / 252 - f * (1 / 240 - f / 132)))); }
  function trigamma(x) { let r = 0; while (x < 6) { r += 1 / (x * x); x++; } const f = 1 / (x * x); return r + 1 / x + f / 2 + f / x * (1 / 6 - f * (1 / 30 - f * (1 / 42 - f / 30))); }
  // gamma-eloszlás alakparaméterének ML-becslése: ln k − ψ(k) = ln x̄ − átlag(ln x), Newton-módszerrel
  function gammaShape(x) {
    const m = mean(x), lm = mean(x.map(Math.log)), s = Math.log(m) - lm; let k = (3 - s + Math.sqrt((s - 3) ** 2 + 24 * s)) / (12 * s);
    for (let it = 0; it < 30; it++) { const fk = Math.log(k) - digamma(k) - s, d = 1 / k - trigamma(k), nk = k - fk / d; k = nk > 0 ? nk : k / 2; if (Math.abs(fk) < 1e-12) break; }
    return { k, s, m, lm };
  }
  function gammaSample(g, a) { // Marsaglia–Tsang
    if (a < 1) { const u = Math.max(g(), 1e-300); return gammaSample(g, a + 1) * Math.pow(u, 1 / a); }
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
  }
  const gammaPdf = (x, k, th) => x <= 0 ? 0 : Math.exp((k - 1) * Math.log(x) - x / th - lgamma(k) - k * Math.log(th));

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Áringadozások · 4. fejezet</p>
  <h1>Bootstrap: a minta önmagából tanul</h1>
  <p class="hero-lead">Egy becslés önmagában keveset ér: tudni kell, mennyire bízhatunk benne. A klasszikus statisztika ehhez képleteket ad, de azok csak egyszerű statisztikákra és erős feltevésekkel (normalitás, nagy minta) működnek. A bootstrap ehelyett a számítógéppel újramintavételez: a meglévő mintát úgy kezeli, mintha ő lenne a sokaság, és belőle sok új mintát húzva megnézi, mennyire ingadozik a becslés. Ebben a fejezetben megnézzük, miért működik, mikor nem, és hogyan kell idősorokra, szélsőértékekre és modellértékelésre alkalmazni.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\hat\vartheta^{*}_b = t\big(X^{*}_{1,b}, \dots, X^{*}_{n,b}\big),\quad X^{*}_{i,b} \sim \hat F_n} \qquad \htmlClass{c-prem}{\widehat{\mathrm{se}}_{\text{boot}} = \sqrt{\tfrac{1}{B - 1}\textstyle\sum_{b=1}^B\big(\hat\vartheta^{*}_b - \bar\vartheta^{*}\big)^2}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>bootstrap-replikátumok: a becslés újraszámolva visszatevéses mintákon</span><span><i class="c-prem-bg"></i>a replikátumok szórása: a becslés standard hibájának becslése</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-iid"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="40" cy="32" r="6" fill="currentColor" opacity=".5"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="18" r="6" fill="var(--hero-accent)"/><circle cx="80" cy="32" r="6" fill="currentColor" opacity=".5"/><circle cx="100" cy="32" r="6" fill="var(--hero-accent)"/></svg><b>1. Az alapötlet</b><span>visszatevéses minták</span></a></li>
    <li><a href="#c-ci"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 56, 45 10, 60 10 S 80 56, 110 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M34 40 H 92" stroke="var(--hero-accent)" stroke-width="4"/></svg><b>2. Intervallumok</b><span>percentilis, BCa</span></a></li>
    <li><a href="#c-mn"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 H 40 V 20 L 110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M10 56 C 40 30, 70 14, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Ha nem működik</b><span>m-out-of-n</span></a></li>
    <li><a href="#c-fuggo"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="22" width="30" height="20" fill="var(--hero-accent)" opacity=".8"/><rect x="45" y="22" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="80" y="22" width="30" height="20" fill="var(--hero-accent)" opacity=".8"/></svg><b>4. Idősorok</b><span>blokkos bootstrap</span></a></li>
    <li><a href="#c-par"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 30 0, 50 0, 110 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M70 10 V 56" stroke="currentColor" stroke-width="2" opacity=".6" stroke-dasharray="4 3"/></svg><b>5. Paraméteres</b><span>modellből szimulálva</span></a></li>
    <li><a href="#c-eval"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 C 40 20, 70 12, 110 8" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 40 C 40 24, 60 22, 110 46" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>6. Modellértékelés</b><span>.632 és CV</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-iid">Alapötlet</a><a href="#c-ci">Intervallumok</a><a href="#c-mn">m-out-of-n</a><a href="#c-fuggo">Függő adatok</a><a href="#c-par">Paraméteres</a><a href="#c-eval">Modellértékelés</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A keresztvalidáció részletei a <a href="#/aring/lasso">LASSO</a> fejezetben, a szélsőérték-modellek az <a href="#/aring/evt">extrémérték-elmélet</a> fejezetben, a vastag farkú eloszlások a <a href="#/aring/stabilis">stabilis eloszlások</a> fejezetben vannak.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Mintavételi eloszlás</b><i>sampling distribution</i><p>Egy becslés (például az átlag) értéke mintáról mintára változik. Ha sok független mintát vehetnénk ugyanabból a sokaságból, a becslések eloszlása lenne a mintavételi eloszlás. Ebből jön a standard hiba és a konfidenciaintervallum. A gond: csak egy mintánk van.</p></div>
  <div><b>Standard hiba</b><i>standard error</i><p>A becslés mintavételi eloszlásának szórása. Az átlagra $\sigma/\sqrt{n}$, de a mediánra, egy kvantilisre vagy egy korrelációra nincs ilyen egyszerű képlet.</p></div>
  <div><b>Empirikus eloszlásfüggvény</b><i>empirical distribution function</i><p>$\hat F_n(x) = \frac{1}{n}\#\{i : X_i \le x\}$: minden megfigyelésre 1/n valószínűséget tesz. Glivenko és Cantelli tétele szerint egyenletesen tart a valódi F-hez. A bootstrap ezt használja a sokaság helyett.</p></div>
  <div><b>Visszatevéses mintavétel</b><i>sampling with replacement</i><p>Az n elemű mintából n-szer húzunk úgy, hogy a kihúzott elemet visszatesszük. Így egy elem többször is szerepelhet, egy másik egyszer sem: ez pontosan egy n elemű minta $\hat F_n$-ből.</p></div>
  <div><b>Bootstrap-minta és -replikátum</b><i>bootstrap sample, replicate</i><p>A visszatevéssel kapott $X^{*}_1, \dots, X^{*}_n$ a bootstrap-minta; a rajta kiszámolt becslés, $\hat\vartheta^{*}$, a replikátum. B ilyen replikátum eloszlása (a bootstrap-eloszlás) közelíti a mintavételi eloszlást.</p></div>
  <div><b>Plug-in elv</b><i>plug-in principle</i><p>Ha egy mennyiség a sokaság F eloszlásától függ, becsüljük úgy, hogy F helyére $\hat F_n$-et teszünk. A bootstrap a plug-in elv alkalmazása a becslés mintavételi eloszlására.</p></div>
  <div><b>Konfidenciaintervallum és lefedés</b><i>confidence interval, coverage</i><p>Olyan, adatokból számolt intervallum, amely ismételt mintavételnél az esetek (például) 95%-ában tartalmazza a valódi paramétert. A tényleges lefedési valószínűség eltérhet a névlegestől: ezt szimulációval mérjük.</p></div>
  <div><b>Konzisztens bootstrap</b><i>bootstrap consistency</i><p>A bootstrap akkor „működik”, ha a bootstrap-eloszlás és a valódi mintavételi eloszlás távolsága n növelésével nullához tart. Ez nem mindig igaz: a fejezet 3. és 4. része éppen a kivételekről szól.</p></div>
  <div><b>Stacionárius idősor, autokorreláció</b><i>stationarity, autocorrelation</i><p>Stacionárius a folyamat, ha valószínűségi viselkedése időben nem változik. Az autokorreláció $\rho(k)$ a k lépés távolságú értékek korrelációja. Ha nem nulla, a megfigyelések nem függetlenek, és ezt a bootstrapnek meg kell őriznie.</p></div>
  <div><b>Paraméteres és nemparaméteres</b><i>parametric, nonparametric</i><p>Nemparaméteres bootstrap: az adatokból mintavételezünk. Paraméteres bootstrap: illesztünk egy modellt (például gamma, AR, GEV), és abból szimulálunk új mintákat. Az első kevesebbet feltételez, a második kis mintán pontosabb, ha a modell jó.</p></div>
  <div><b>Monte Carlo-hiba</b><i>Monte Carlo error</i><p>A bootstrap-eloszlást B véges ismétlésből közelítjük, ez is ad egy (csökkenthető) hibát. Standard hibához B = 200–1000, kvantilisekhez és intervallumokhoz B = 1000–10 000 szokásos.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Az újramintavételezés első módszere a jackknife volt: Maurice Quenouille (1949) a torzítás csökkentésére, John Tukey (1958) a szórás becslésére használta, egyenként kihagyva a megfigyeléseket. Bradley Efron 1979-es cikke („Bootstrap methods: another look at the jackknife”) általánosította az ötletet: ne kihagyjunk, hanem húzzunk visszatevéssel. A név a „saját csizmahúzójánál fogva kihúzza magát” kifejezésből jön (Münchhausen báró a hajánál fogva húzta ki magát a mocsárból): a minta önmagából becsli a saját bizonytalanságát. A módszer a számítógépek elterjedésével lett gyakorlati: Efron és Tibshirani 1993-as könyve tette általánossá.</p>
<p>Hamar kiderült, hol vannak a határai. Kesar Singh (1981) megmutatta, hogy függő adatokon a naiv bootstrap hibás eredményt ad; Krishna Athreya (1987) azt, hogy végtelen varianciájú (stabilis) eloszlásokra az átlag bootstrapje nem konzisztens. A javítások: Hans Künsch (1989) blokkos bootstrapje, Politis és Romano (1992) körkörös változata, Politis és White (2004) automatikus blokkméret-választása, Peter Bühlmann (1997) AR-szita bootstrapje, a regresszióra Chien-Fu Jeff Wu (1986) vad bootstrapje, a szélső statisztikákra Bickel, Götze és van Zwet (1997) m-out-of-n bootstrapje, amelynek m-jét Bickel és Sakov (2008) adatvezérelten választja. Az intervallumok pontosítására Efron (1987) dolgozta ki a BCa-módszert, a modellértékelésre (1983, 1997) a .632 és .632+ becslőket.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A minta a sokaság helyett</strong><p>A valódi világban: F-ből jön a minta, abból a becslés. A bootstrap-világban: $\hat F_n$-ből jön a bootstrap-minta, abból a replikátum. Ha $\hat F_n$ közel van F-hez, a két világ ingadozása is hasonló.</p></div>
  <div class="tile t2"><strong>Képlet helyett számítás</strong><p>Bármilyen bonyolult statisztikára (medián, kvantilis, korreláció, VaR, illesztett modell paramétere) ugyanaz az algoritmus: újramintavételezés, újraszámolás, a replikátumok szórása vagy kvantilisei.</p></div>
  <div class="tile t3"><strong>Ami az adatban struktúra, azt meg kell őrizni</strong><p>Függő adatnál blokkokat, regressziónál reziduumokat, szélsőértékeknél kisebb mintákat vagy modellt kell mintavételezni. Ha a mintavétel a struktúrát elrontja, az eredmény hibás.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A megfigyelések függetlenek és azonos eloszlásúak (az i.i.d. bootstrapnél).</b> A visszatevéses húzás minden sorrendi információt eldob: ha a megfigyelések korreláltak, a bootstrap-minták függetlenek lesznek, és a becslés szórását rosszul (pozitív autokorrelációnál alul-) becsüljük. Ezt Singh ellenpéldája mutatja; ilyenkor blokkos vagy modellalapú bootstrap kell.</p>
<p><b>2. A minta jól reprezentálja a sokaságot.</b> A bootstrap csak azt tudja újra felhasználni, ami a mintában benne van. Kis mintában a farok (a ritka nagy értékek) általában hiányzik, ezért a bootstrap a szélsőséges kvantilisek bizonytalanságát alábecsüli.</p>
<p><b>3. A statisztika „sima” függvénye az eloszlásnak.</b> Az átlag, a variancia, a korreláció ilyen; az elmélet szerint ekkor a bootstrap konzisztens, sőt gyakran pontosabb a normális közelítésnél. A maximum, a végpont vagy egy szélső kvantilis nem sima: itt a bootstrap-eloszlásnak atomja lehet, és nem konvergál a helyes határeloszláshoz. Ilyenkor m-out-of-n vagy paraméteres bootstrap kell.</p>
<p><b>4. Az átlaghoz véges variancia kell.</b> Efron tétele a standardizált átlagra véges $\sigma^2$-tel szól. Ha a hozamok farokindexe 2-nél kisebb (stabilis eloszlás), az átlag bootstrapje nem konzisztens (Athreya); ilyenkor is az m-out-of-n segít.</p>
<p><b>5. Elég sok ismétlés.</b> A bootstrap-eloszlást B replikátumból közelítjük. A Monte Carlo-hiba B növelésével tetszőlegesen csökkenthető, de a mintából eredő hiba (a $\hat F_n$ és F különbsége) nem: több ismétlés nem pótol több adatot.</p>
</div>
</section>

<section class="sec" id="c-iid">
<h2><span class="num">1</span>Az i.i.d. bootstrap és Efron tétele</h2>
<p>A cél egy $T_n = t_n(X_1, \dots, X_n; F)$ statisztika $G_n$ eloszlásának becslése (például a becslés hibájáé). Az F eloszlást nem ismerjük, ezért az empirikus eloszlással helyettesítjük, és a szükséges mennyiséget szimulációval számoljuk ki.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bootstrap-minta</span>$$X^{*}_1, \dots, X^{*}_m \sim \hat F_n = \frac{1}{n}\sum_{i=1}^n\delta_{X_i}$$<p>Visszatevéses húzás az eredeti mintából; általában m = n. $\delta_{X_i}$ az $X_i$ pontba tett egységnyi tömeg.</p></div>
  <div class="fcard"><span class="flabel">Replikátum és bootstrap-eloszlás</span>$$T^{*}_{m,n} = t_m(X^{*}_1, \dots, X^{*}_m;\ \hat F_n) \ \Rightarrow\ \hat G_{m,n}$$<p>B ismétlésből a $T^{*}$ értékek empirikus eloszlása becsli a $G_n$ mintavételi eloszlást.</p></div>
  <div class="fcard"><span class="flabel">Standard hiba és torzítás</span>$$\widehat{\mathrm{se}} = \mathrm{sd}(\hat\vartheta^{*}_1, \dots, \hat\vartheta^{*}_B), \quad \widehat{\mathrm{bias}} = \bar\vartheta^{*} - \hat\vartheta$$<p>A torzításbecslésben a $\hat\vartheta$ játssza a „valódi” paraméter szerepét a bootstrap-világban.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Efron alaptétele</span>$$\lim_{n\to\infty}\sup_x\big|P^{*}(T^{*}_{n,n} \le x) - \Phi(x)\big| = 0 \ \text{ m.b.}$$<p>Ha $\sigma^2 = \mathrm{Var}(X_i)$ véges, és $T_n = \sqrt{n}(\bar X_n - \mu)/\sigma$ a standardizált átlag. $P^{*}$ a bootstrap-valószínűség (az adott minta mellett).</p></div>
  <div class="fcard"><span class="flabel">Mennyire pontos?</span>$$\sup_x|\hat G_{n,n}(x) - G_n(x)| = o\big(n^{-1/2}\big)$$<p>A Berry–Esseen-tétel szerint a normális közelítés hibája $n^{-1/2}$ rendű. Standardizált (pivotális) statisztikára a bootstrap ennél gyorsabban konvergál, mert a ferdeséget is visszaadja.</p></div>
  <div class="fcard"><span class="flabel">Hány elem marad ki?</span>$$P(X_i \notin X^{*}) = \Big(1 - \frac{1}{n}\Big)^n \to e^{-1} \approx 0{,}368$$<p>Egy bootstrap-mintában az eredeti elemek kb. 63,2%-a szerepel (néhány többször is). Ez lesz a .632 becslő alapja.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért működik a bootstrap az átlagra, és honnan a „gyorsabb” konvergencia?</summary>
<p><b>1. A bootstrap-világ momentumai.</b> Az $X^{*}_i$ értékek függetlenek, eloszlásuk $\hat F_n$, ezért $E^{*}X^{*}_i = \bar X_n$ és $\mathrm{Var}^{*}X^{*}_i = \hat\sigma^2 = \frac{1}{n}\sum(X_i - \bar X_n)^2$. Így $E^{*}\bar X^{*}_n = \bar X_n$ és $\mathrm{Var}^{*}\bar X^{*}_n = \hat\sigma^2/n$: az átlag bootstrap-szórása pontosan $\hat\sigma/\sqrt{n}$ (szimuláció nélkül is).</p>
<p><b>2. Centrális határeloszlás-tétel a bootstrap-világban.</b> Rögzített minta mellett $\sqrt{n}(\bar X^{*}_n - \bar X_n)/\hat\sigma$ független, azonos eloszlású tagok standardizált összege. A Berry–Esseen-tétel hibakorlátja $C\cdot E^{*}|X^{*} - \bar X_n|^3/(\hat\sigma^3\sqrt{n})$; a nagy számok törvénye miatt a harmadik momentum becslése korlátos marad, így a korlát nullához tart majdnem biztosan.</p>
<p><b>3. Miért pontosabb a normálisnál?</b> Az Edgeworth-sorfejtés szerint $P(T_n \le x) = \Phi(x) + n^{-1/2}p(x)\varphi(x) + O(n^{-1})$, ahol p a ferdeségtől függ. A bootstrap-eloszlás sorfejtésében ugyanez a tag szerepel, csak a ferdeség becslésével: a különbség $O_P(n^{-1})$. A normális közelítés a második tagot teljesen elhagyja, ezért csak $O(n^{-1/2})$ pontosságú.</p>
<p><b>4. A kimaradó elemek aránya.</b> Egy adott elemet egy húzás $1 - 1/n$ valószínűséggel nem választ, n független húzás $(1 - 1/n)^n$ valószínűséggel egyszer sem; ez $n \to \infty$ esetén $e^{-1}$.</p>
</details>
<div class="viz" id="viz-boot"></div>
</section>

<section class="sec" id="c-ci">
<h2><span class="num">2</span>Konfidenciaintervallumok: percentilis és BCa</h2>
<p>A legegyszerűbb ötlet a bootstrap-replikátumok empirikus kvantiliseinek használata. Ez akkor jó, ha a becslés eloszlása közel szimmetrikus és torzítatlan. Ha nem (például egy 1-hez közeli korrelációnál, amely nem lehet 1-nél nagyobb), az intervallumot korrigálni kell: erre szolgál a BCa (bias-corrected and accelerated) módszer.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Percentilis intervallum</span>$$\big[\hat F^{-1}(\alpha/2),\ \hat F^{-1}(1 - \alpha/2)\big]$$<p>$\hat F^{-1}$ a B replikátum empirikus kvantilisfüggvénye. Transzformációinvariáns, de torzítást nem korrigál.</p></div>
  <div class="fcard"><span class="flabel">BCa-határ</span>$$\hat F^{-1}\Big(\Phi\Big(z_0 + \frac{z_\alpha + z_0}{1 - a(z_\alpha + z_0)}\Big)\Big)$$<p>$z_\alpha$ a standard normális α-kvantilise, $z_0$ a torzításkorrekció, a a „gyorsítás” (a standard hiba változási sebessége). Ha $z_0 = a = 0$, a percentilis határt kapjuk.</p></div>
  <div class="fcard"><span class="flabel">A két korrekció becslése</span>$$z_0 = \Phi^{-1}\Big(\frac{\#\{\hat\vartheta^{*}_b \lt \hat\vartheta\}}{B}\Big), \quad a = \frac{\sum_i(\bar\vartheta_{(\cdot)} - \hat\vartheta_{(i)})^3}{6\big(\sum_i(\bar\vartheta_{(\cdot)} - \hat\vartheta_{(i)})^2\big)^{3/2}}$$<p>$\hat\vartheta_{(i)}$ az i. megfigyelés kihagyásával kapott (jackknife) becslés.</p></div>
</div>
<details class="derive"><summary>Honnan jön a BCa-képlet?</summary>
<p><b>1. A feltevés (az előadás szerint).</b> Létezik egy monoton m transzformáció, amely után a becslés normális: $m(\hat\vartheta) \sim N\big(m(\vartheta) - z_0(1 + a\,m(\vartheta)),\ (1 + a\,m(\vartheta))^2\big)$. Két hibát enged meg: $z_0$ eltolást (torzítás) és a paramétertől lineárisan függő szórást (a gyorsítás).</p>
<p><b>2. A torzítás.</b> A monotonitás miatt $P(\hat\vartheta \lt \vartheta) = \Phi(z_0)$. A bootstrap-világban $\vartheta$ szerepét $\hat\vartheta$ játssza, így $z_0$ a $\hat\vartheta$ alatti replikátumok arányából becsülhető. Ha a becslés mediánra torzítatlan, ez az arány 1/2, és $z_0 = 0$.</p>
<p><b>3. A gyorsítás.</b> A elméletileg a log-likelihood deriváltjának (a score-nak) ferdeségével arányos; a gyakorlatban a jackknife-becslések ferdeségéből számoljuk (a fenti képlet). Kettős bootstrappel (a bootstrap-mintákból további kisebb mintákat véve) is stabilizálható a variancia.</p>
<p><b>4. Az eredmény.</b> A normális modellben kiszámolva a $\vartheta$-ra vonatkozó intervallumot, majd visszatranszformálva kapjuk, hogy a percentilis módszer α szintje helyett a korrigált $\alpha_1 = \Phi\big(z_0 + (z_0 + z_\alpha)/(1 - a(z_0 + z_\alpha))\big)$ szintű bootstrap-kvantilist kell venni. Az m transzformációt nem kell ismerni.</p>
<p><b>5. Pontosság.</b> Az egyoldali percentilis határ lefedési hibája általában $O(n^{-1/2})$, a BCa-é $O(n^{-1})$ („másodrendben pontos”).</p>
</details>
<div class="viz" id="viz-ci"></div>
</section>

<section class="sec" id="c-mn">
<h2><span class="num">3</span>Amikor a bootstrap nem működik: m-out-of-n</h2>
<p>A szélső statisztikák (maximum, végpont, nagyon magas kvantilis) bootstrapje nem konzisztens: a bootstrap-eloszlásnak atomja van, és a határérték véletlen marad. Az intervallumok tipikusan túl szűkek. A javítás meglepően egyszerű: kisebb, m &lt; n elemű bootstrap-mintákat veszünk.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A probléma: atom a nullában</span>$$P^{*}\big(\max X^{*} = \max X\big) = 1 - \Big(1 - \frac{1}{n}\Big)^n \to 1 - e^{-1} \approx 0{,}632$$<p>A bootstrap-maximum az esetek 63%-ában pontosan a mintamaximum, pedig a valódi mintavételi eloszlás folytonos.</p></div>
  <div class="fcard"><span class="flabel">m-out-of-n bootstrap</span>$$T^{*}_{m,n} = t_m(X^{*}_1, \dots, X^{*}_m;\ \hat F_n), \quad m \to \infty,\ \frac{m}{n} \to 0$$<p>Kis m mellett az atom súlya $1 - (1 - 1/n)^m \approx m/n \to 0$. Visszatevés nélküli húzás (szubmintavétel) is lehetséges.</p></div>
  <div class="fcard"><span class="flabel">m választása (Bickel–Sakov)</span>$$m_j = \lceil q^jn\rceil, \quad \hat m = \arg\min_j\rho\big(T^{*}_{m_j,n},\ T^{*}_{m_{j+1},n}\big)$$<p>0 &lt; q &lt; 1; ρ például a Kolmogorov–Szmirnov-távolság. Ahol az eloszlás alig változik m-mel, ott vagyunk jó helyen.</p></div>
</div>
<details class="derive"><summary>Levezetés: az előadás példája az átlagra, és miért kell m/n → 0</summary>
<p><b>1. A teszt.</b> $H_0: \mu = 0$ ellenőrzése a $\sqrt{n}\bar X_n$ statisztikával. A helyes bootstrap a „reziduumokból”, $X_i - \bar X_n$-ből mintavételez (így a bootstrap-világban a nullhipotézis igaz).</p>
<p><b>2. A naiv változat hibája.</b> Ha magát $\sqrt{m}\bar X^{*}_m$-ot bootstrapeljük: $\sqrt{m}(\bar X^{*}_m - \bar X_n) \to N(0, \sigma)$, ezért $\sqrt{m}\bar X^{*}_m \approx N(\sqrt{m}\bar X_n, \sigma)$. Itt $\sqrt{m}\bar X_n = \sqrt{m/n}\cdot\sqrt{n}\bar X_n \to N(0, \lambda\sigma)$, ahol $\lambda = \lim\sqrt{m/n}$.</p>
<p><b>3. Következmény.</b> Ha m = n, a bootstrap-eloszlás középpontja egy véletlen, $N(0, \sigma)$ eloszlású érték: a kvantilisek nem konzisztensek. Ha $m/n \to 0$, a véletlen eltolás eltűnik, és a helyes $N(0, \sigma)$ határt kapjuk. Rögzített m-re a határeloszlás m-től függ (kivéve normális eloszlásnál).</p>
<p><b>4. A maximum.</b> Egyenletes $U(0, \vartheta)$ mintánál $n(\vartheta - \max X)/\vartheta \to \mathrm{Exp}(1)$. A bootstrap-megfelelő $n(\max X - \max X^{*})$ a valószínűség 63%-ával nulla, tehát nem tart Exp(1)-hez. Az $m(\max X - \max X^{*}_m)$ viszont $m/n \to 0$ esetén igen.</p>
<p><b>5. Ár.</b> Kisebb m nagyobb varianciájú becslést ad; az m választása torzítás–variancia kompromisszum. Ha az n elemű bootstrap is jó, a Bickel–Sakov-algoritmus $\hat m \sim n$-et ad.</p>
</details>
<div class="viz" id="viz-mn"></div>
</section>

<section class="sec" id="c-fuggo">
<h2><span class="num">4</span>Függő adatok: blokkos és AR-szita bootstrap</h2>
<p>Pénzügyi idősorokban a megfigyelések ritkán függetlenek: a volatilitás csoportosul, a kamatok és a spreadek autokorreláltak. Singh tétele szerint ilyenkor a naiv bootstrap még az átlag szórását is rosszul becsli. Két megoldás van: a függést blokkokban megőrizni, vagy egy modellel (AR) leírni és a független reziduumokat bootstrapelni.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Singh ellenpéldája (1981)</span>$$\lim_{n\to\infty}\sup_x\big|P^{*}(T^{*}_{n,n} \le x) - P(T_n \le x)\big| \ne 0$$<p>Ha $\{X_n\}$ stacionárius, m-függő, és $\sum_{i=1}^{m-1}\mathrm{Cov}(X_1, X_{1+i}) \ne 0$. A $T_n = \sqrt{n}(\bar X_n - \mu)$ valódi varianciája $\sigma_m^2 = \mathrm{Var}(X_1) + 2\sum\mathrm{Cov}$, a bootstrap csak $\mathrm{Var}(X_1)$-et látja.</p></div>
  <div class="fcard"><span class="flabel">Körkörös blokkos bootstrap (CBB)</span>$$Y^{*}_{(k-1)b+j} = Y_{i_k + j - 1},\quad j = 1..b,\ k = 1..m$$<p>$Y_t = X_{t \bmod n}$ (a sor a végén elölről folytatódik), $i_1, \dots, i_m$ egyenletes véletlen kezdőpontok, b a blokkméret, $n' = mb \approx n$.</p></div>
  <div class="fcard"><span class="flabel">Optimális blokkméret (Politis–White)</span>$$b_{\text{opt}} = \Big(\frac{2G^2}{D}n\Big)^{1/3}, \quad G = \sum_k|k|R(k),\ D = \tfrac{4}{3}g^2(0)$$<p>R az autokovariancia, g(0) a spektrálsűrűség a nullában (itt $\sum_kR(k)$). A becslésnél „lapos tetejű” λ súlyozás.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Erős keveredés</span>$$\alpha_X(k) = \sup\big|P(A \cap B) - P(A)P(B)\big| \to 0$$<p>A ∈ múlt (n ≤ 0), B ∈ jövő (n ≥ k). A távoli múlt és jövő egyre függetlenebb. A Politis–White-tétel ezt és $E|X_t|^{6+\delta} \lt \infty$-t tesz fel.</p></div>
  <div class="fcard"><span class="flabel">A blokkos variancia hibája</span>$$\mathrm{MSE}\big(\hat\sigma^2_{b}\big) = \frac{G^2}{b^2} + D\frac{b}{n} + o(b^{-2}) + o\Big(\frac{b}{n}\Big)$$<p>Kis b: a blokkok szétvágják a függést (torzítás $\sim 1/b$). Nagy b: kevés független blokk (variancia $\sim b/n$). Ennek minimuma adja $b_{\text{opt}}$-ot.</p></div>
  <div class="fcard"><span class="flabel">AR-szita bootstrap</span>$$X^{*}_t = \hat\mu + \sum_{j=1}^{\hat p}\hat\varphi_j\big(X^{*}_{t-j} - \hat\mu\big) + \varepsilon^{*}_t$$<p>$\hat p$ AIC-vel, $\hat\varphi_j$ Yule–Walker-egyenletekkel; $\varepsilon^{*}_t$ a centrált reziduumokból húzva, hosszú „bemelegítő” szakasszal $\hat\mu$-ből indítva.</p></div>
</div>
<details class="derive"><summary>Levezetések: miért alulbecsül az i.i.d. bootstrap, és honnan jön a b<sub>opt</sub> képlete?</summary>
<p><b>1. Az átlag varianciája függő adatoknál.</b> $\mathrm{Var}(\bar X_n) = \frac{1}{n}\Big(R(0) + 2\sum_{k=1}^{n-1}\big(1 - \tfrac{k}{n}\big)R(k)\Big) \approx \frac{1}{n}\sum_{k=-\infty}^\infty R(k) = \frac{2\pi f(0)}{n}$. AR(1)-re ($R(k) = \varphi^kR(0)$) a zárójel $R(0)(1 + \varphi)/(1 - \varphi)$.</p>
<p><b>2. Az i.i.d. bootstrap ennek csak az első tagját látja:</b> $\mathrm{Var}^{*}(\bar X^{*}) = \hat R(0)/n$. Pozitív autokorrelációnál ($\varphi = 0{,}6$-nál négyszeres a különbség) a szórást a felére becsüli: a konfidenciaintervallum túl szűk, a szignifikancia hamis.</p>
<p><b>3. A blokkos bootstrap varianciája.</b> A CBB-átlag m független blokkátlag átlaga, ezért $\mathrm{Var}^{*}(\bar Y^{*}) = \mathrm{Var}(\text{blokkátlag})/m$. Egy b hosszú blokk átlaga a $|k| \lt b$ autokovarianciákat $(1 - |k|/b)$ súllyal tartalmazza: a hiányzó rész $\frac{1}{b}\sum|k|R(k) = G/b$ (ez a torzítás). A blokkátlagok számának korlátozottsága a $b/n$ rendű variancia.</p>
<p><b>4. Optimalizálás.</b> $\frac{d}{db}\big(G^2/b^2 + Db/n\big) = -2G^2/b^3 + D/n = 0$, amiből $b^3 = 2G^2n/D$. A becslésben $\hat R(k) = \frac{1}{N}\sum_{i}(X_i - \bar X)(X_{i+|k|} - \bar X)$, $\hat G = \sum_{|k| \le M}\lambda(k/M)|k|\hat R(k)$, $\hat g(0) = \sum_{|k| \le M}\lambda(k/M)\hat R(k)$, ahol λ(t) = 1 ha |t| ≤ 1/2, 2(1 − |t|) ha 1/2 &lt; |t| ≤ 1, egyébként 0, és $M = 2\hat m$: $\hat m$ az a késleltetés, ahonnan a korrelogram „lényegében” 0.</p>
</details>
<div class="viz" id="viz-block"></div>
<h3>Hogyan becsüli meg egy kockázatkezelő bootstrappel a VaR bizonytalanságát?</h3>
<ol class="steps">
  <li><span class="who">Kockázatkezelés</span><b>A kérdés.</b> A belső modell napi 99%-os VaR-t számol 500 nap historikus hozamából. A validáció azt kérdezi: mekkora ennek a becslésnek a bizonytalansága, és mennyire stabil a tőkekövetelmény?</li>
  <li><span class="who">Modellvalidáció</span><b>A struktúra feltérképezése.</b> Autokorreláció a hozamokban és a négyzetes hozamokban (volatilitás-csoportosulás), farokvastagság (Hill-becslő). Ha a négyzetes hozamok autokorreláltak, az i.i.d. bootstrap nem elég.</li>
  <li><span class="who">Kvant elemző</span><b>A módszer kiválasztása.</b> Blokkos bootstrap (blokkméret Politis–White szerint), vagy szűrt bootstrap: GARCH-modell illesztése, a standardizált reziduumok i.i.d. bootstrapje, majd az új pályák visszaszimulálása. A 99%-os kvantilishez a farok miatt paraméteres (GPD) vagy m-out-of-n változat is szóba jön.</li>
  <li><span class="who">Kvant elemző</span><b>Számítás.</b> B = 2000–10 000 bootstrap-minta, mindegyiken a VaR újraszámolása; a replikátumokból standard hiba, percentilis vagy BCa-intervallum. A Monte Carlo-hibát két független futtatás összevetésével ellenőrzik.</li>
  <li><span class="who">Modellvalidáció</span><b>Értékelés.</b> Ha az intervallum túl széles (például ±30%), a modellbe több adat, paraméteres farok vagy konzervatív puffer kerül. Az eredmény a validációs jelentésbe kerül.</li>
  <li><span class="who">Felügyelet, vezetés</span><b>Felhasználás.</b> A bizonytalanság számszerűsítése a modellkockázati tőke vagy a modelltartalék alapja lehet; a visszamérés (backtesting) eredményeit ehhez viszonyítják.</li>
</ol>
</section>

<section class="sec" id="c-par">
<h2><span class="num">5</span>Paraméteres és vad bootstrap, bootstrap a szélsőérték-modellekben</h2>
<p>Eddig az adatokból mintavételeztünk, modell nélkül. Ha megbízható modellünk van, azt érdemes a bootstrapben is használni: az illesztett modellből szimulálunk új mintákat, és azokon számoljuk újra a statisztikát. Kis mintán ez gyakran pontosabb, és hipotézisvizsgálatra is alkalmas: a nullhipotézis szerinti modellből szimulálva a statisztika nulleloszlását kapjuk.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Paraméteres bootstrap</span>$$X^{*}_1, \dots, X^{*}_n \sim F_{\hat\vartheta}, \qquad \hat\vartheta^{*} = \hat\vartheta(X^{*})$$<p>Az illesztett modellből szimulálunk. Lineáris modellnél: a reziduumokat szimuláljuk, és az illesztett értékekhez adjuk.</p></div>
  <div class="fcard"><span class="flabel">Bootstrap p-érték</span>$$p^{*} = \frac{\#\{b : |\hat k^{*}_b - 1| \ge |\hat k - 1|\}}{B}$$<p>Az előadás példája: lehet-e a gamma-eloszlás alakparamétere 1 (exponenciális)? A mintákat a $H_0$ szerinti exponenciális modellből szimuláljuk.</p></div>
  <div class="fcard"><span class="flabel">Vad (súlyozott) bootstrap</span>$$\hat y^{*}_i = \hat y_i + Z_i\hat\varepsilon_i, \quad E Z_i = 0,\ \mathrm{Var}\,Z_i = 1$$<p>Nem húzunk, hanem súlyozzuk a reziduumokat; minden megfigyelés a saját reziduumát tartja meg, ezért heteroszkedasztikus adatnál is helyes. (A klasszikus bootstrap multinomiális súlyozásnak felel meg.)</p></div>
</div>
<p>Melyiket mikor? Az előadás ökölszabálya: <b>modellválasztásra a nemparaméteres</b> bootstrap (ne a vizsgált modellből szimuláljunk, amikor éppen azt kérdezzük, jó-e), <b>a modell megbízhatóságára (paraméterek bizonytalansága) a paraméteres</b>. A szélsőérték-modelleknél a nemparaméteres bootstrap gyakran alábecsüli a bizonytalanságot (a minta legnagyobb értékei korlátozzák), ezért ott a paraméteres a legnépszerűbb; egy még óvatosabb változat a bootstrap-mintákon számolt profil-likelihood-intervallumok mediánja. Magas kvantilisekhez Hall és Weissman módszere m ≪ n mintákon becsüli a hibát, és ezzel választ küszöböt.</p>
<details class="derive"><summary>Levezetés: az alakparaméter ML-becslése és a likelihood-hányados próba, amelyhez a bootstrapet hasonlítjuk</summary>
<p><b>1. Log-likelihood.</b> A Γ(k, θ) sűrűség $x^{k-1}e^{-x/\theta}/(\Gamma(k)\theta^k)$, így $\ell(k, \theta) = (k - 1)\sum\ln x_i - \sum x_i/\theta - n\ln\Gamma(k) - nk\ln\theta$.</p>
<p><b>2. θ kiküszöbölése.</b> $\partial\ell/\partial\theta = 0$-ból $\hat\theta = \bar x/k$. Visszahelyettesítve k-ra: $\ln k - \psi(k) = \ln\bar x - \overline{\ln x} =: s$, ahol ψ a digamma-függvény. A bal oldal szigorúan csökken, ezért egyértelmű megoldás van; Newton-módszerrel néhány lépés.</p>
<p><b>3. Likelihood-hányados.</b> $H_0: k = 1$ mellett (exponenciális) $\hat\theta_0 = \bar x$. $\mathrm{LR} = 2(\ell(\hat k, \hat\theta) - \ell(1, \bar x))$ aszimptotikusan $\chi^2_1$ eloszlású. Kis mintán ez a közelítés pontatlan lehet: a paraméteres bootstrap a pontos (szimulált) nulleloszlást adja.</p>
<p><b>4. Miért nem függ a nulleloszlás a skálától?</b> $\hat k$ skálainvariáns (s nem változik, ha minden x-et c-vel szorzunk), ezért a $H_0$ alatti eloszlása nem függ a θ-tól: a bootstrap-p-érték pontosan érvényes (csak a Monte Carlo-hiba marad).</p>
</details>
<div class="viz" id="viz-par"></div>
</section>

<section class="sec" id="c-eval">
<h2><span class="num">6</span>A bootstrap modellértékelésre: .632, .632+ és a keresztvalidáció</h2>
<p>Egy illesztett modell hibáját a tanítómintán mérve (újrabehelyettesítési hiba) túl optimista eredményt kapunk. A bootstrappel úgy mérhetünk „nem látott” adaton, hogy minden megfigyelést csak azokkal a modellekkel jelzünk előre, amelyek bootstrap-mintájában nem szerepelt (out-of-bag, OoB). Ez viszont pesszimista, mert egy bootstrap-minta csak az eredeti adatok 63,2%-át tartalmazza.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Out-of-bag (leave-one-out bootstrap) hiba</span>$$e_b = \frac{1}{n}\sum_{i=1}^n\frac{1}{|C_i|}\sum_{b \in C_i}L\big(y_i, \hat f^{*b}(x_i)\big)$$<p>$C_i$ azon bootstrap-minták halmaza, amelyekben az i. megfigyelés nem szerepel; L a veszteség (itt négyzetes hiba).</p></div>
  <div class="fcard"><span class="flabel">.632 becslő (Efron, 1983)</span>$$e_{632} = e_{\text{resub}} + 0{,}632(e_b - e_{\text{resub}}) = 0{,}368e_{\text{resub}} + 0{,}632e_b$$<p>A túl optimista és a túl pesszimista hiba súlyozott átlaga. Erős túlillesztésnél túl alacsony.</p></div>
  <div class="fcard"><span class="flabel">.632+ becslő (Efron–Tibshirani, 1997)</span>$$e_{632+} = (1 - \omega)e_{\text{resub}} + \omega e_b, \quad \omega = \frac{0{,}632}{1 - 0{,}368R}$$<p>$R = (e_b - e_{\text{resub}})/(\gamma - e_{\text{resub}})$ a relatív túlillesztés, γ az „információ nélküli” hiba. $0{,}632 \le \omega \le 1$.</p></div>
</div>
<details class="derive"><summary>Miért pont 0,632, és mit mér a γ „információ nélküli” hiba?</summary>
<p><b>1. A súly eredete.</b> Egy OoB-előrejelzés olyan modellből jön, amely átlagosan $0{,}632n$ különböző pontból tanult: távolabb van a tesztponttól, mint egy n pontból tanult modell. Efron érvelése szerint a valódi hiba az $e_b$ és az $e_{\text{resub}}$ között van, és a távolságok aránya alapján 0,632-es súllyal közelíthető.</p>
<p><b>2. Az információ nélküli hiba.</b> $\gamma = \frac{1}{n^2}\sum_i\sum_jL(y_i, \hat f(x_j))$: ennyi lenne a hiba, ha a magyarázó változók és a célváltozó függetlenek lennének (minden $y_i$-t minden $x_j$-vel párosítva). Ez a „semmit nem tanult” modell hibája.</p>
<p><b>3. A relatív túlillesztés.</b> R = 0, ha nincs túlillesztés ($e_b = e_{\text{resub}}$): ekkor ω = 0,632, a .632 becslőt kapjuk. R = 1, ha a modell OoB-hibája eléri az információ nélküli szintet (teljes túlillesztés): ekkor ω = 1, és $e_{632+} = e_b$.</p>
<p><b>4. Összevetés (az előadás szerint).</b> A 10-szeres keresztvalidáció közel torzítatlan, varianciája ismétléssel csökkenthető; a hold-out érzékeny a felosztásra. Az eljárásokat a valódi hibától való átlagos négyzetes eltérésükkel (RMSE) érdemes összevetni, ahol a valódi hiba szimulációval pontosan becsülhető, a számítási időt kiegyenlítve.</p>
</details>
<div class="viz" id="viz-632"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Idősort i.i.d. bootstrappel mintavételezünk.</b><p class="ok">✓ A visszatevéses húzás eldobja a függést; pozitív autokorrelációnál a standard hiba túl kicsi lesz. Blokkos (CBB, stacionárius) vagy modellalapú (AR-szita, szűrt GARCH) bootstrap kell.</p></div>
  <div class="bad"><b>✗ A maximumot vagy a 99,9%-os kvantilist a szokásos bootstrappel vizsgáljuk.</b><p class="ok">✓ A bootstrap-eloszlásnak atomja van a mintamaximumnál, az intervallum túl szűk. m-out-of-n vagy paraméteres (GEV, GPD) bootstrap kell.</p></div>
  <div class="bad"><b>✗ Több bootstrap-ismétlés pótolja a kevés adatot.</b><p class="ok">✓ B növelése csak a Monte Carlo-hibát csökkenti. A mintából eredő bizonytalanság (a $\hat F_n$ és F különbsége) ugyanakkora marad.</p></div>
  <div class="bad"><b>✗ Hipotézisvizsgálatnál az eredeti adatokból mintavételezünk.</b><p class="ok">✓ A bootstrap-világban a nullhipotézisnek kell teljesülnie: centrált adatokból (például $X_i - \bar X_n$) vagy a $H_0$ szerinti modellből kell szimulálni.</p></div>
  <div class="bad"><b>✗ A percentilis intervallum mindig jó.</b><p class="ok">✓ Torzított vagy ferde eloszlású becslésnél (korreláció 1 közelében, variancia, kvantilisek) a lefedés a névleges alatt lehet. BCa vagy studentizált (bootstrap-t) intervallum pontosabb.</p></div>
  <div class="bad"><b>✗ A modell hibáját a tanítómintán mérjük.</b><p class="ok">✓ Az újrabehelyettesítési hiba túl optimista. OoB-bootstrap (.632+) vagy K-szoros keresztvalidáció kell.</p></div>
  <div class="bad"><b>✗ Vastag farkú hozamok átlagára bootstrap-intervallum.</b><p class="ok">✓ Ha a farokindex 2 alatt van (végtelen variancia), az átlag bootstrapje nem konzisztens. Robusztus statisztika (medián) vagy m-out-of-n kell.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Írd le az i.i.d. bootstrap algoritmusát egy tetszőleges statisztika standard hibájára!</summary>
<div class="ans">Adott $X_1, \dots, X_n$ és $\hat\vartheta = t(X)$. B-szer: visszatevéssel n elemet húzunk ($X^{*}$), kiszámoljuk $\hat\vartheta^{*}_b = t(X^{*})$-ot. A standard hiba becslése a $\hat\vartheta^{*}_1, \dots, \hat\vartheta^{*}_B$ szórása; a torzításé $\bar\vartheta^{*} - \hat\vartheta$.</div></details>
<details><summary>Mit mond Efron alaptétele, és mi a feltétele?</summary>
<div class="ans">Ha $\mathrm{Var}(X_i) = \sigma^2$ véges, a standardizált átlag bootstrap-eloszlása majdnem biztosan egyenletesen tart Φ-hez: $\sup_x|P^{*}(T^{*}_{n,n} \le x) - \Phi(x)| \to 0$. A bizonyítás a Berry–Esseen-tételen alapul; a bootstrap-közelítés gyorsabb is lehet a normálisnál.</div></details>
<details><summary>Mi Singh ellenpéldája?</summary>
<div class="ans">Stacionárius, m-függő sorozatra, ha $\sum_{i=1}^{m-1}\mathrm{Cov}(X_1, X_{1+i}) \ne 0$, a $\sqrt{n}(\bar X_n - \mu)$ bootstrap-eloszlása nem tart a valódihoz: a bootstrap a $\mathrm{Var}(X_1)$-et becsli a $\sigma_m^2 = \mathrm{Var}(X_1) + 2\sum\mathrm{Cov}$ helyett.</div></details>
<details><summary>Írd fel a BCa-intervallum határát, és magyarázd meg a tagokat!</summary>
<div class="ans">$\hat F^{-1}\big(\Phi(z_0 + (z_\alpha + z_0)/(1 - a(z_\alpha + z_0)))\big)$: $\hat F^{-1}$ a bootstrap-statisztika empirikus kvantilisfüggvénye, $z_\alpha$ a standard normális kvantilis, $z_0$ a torzításkorrekció ($\Phi(z_0) = P(\hat\vartheta \lt \vartheta)$), a a gyorsítás (a standard hiba paraméterfüggése, jackknife-fal becsülve). $z_0 = a = 0$ esetén a percentilis határ.</div></details>
<details><summary>Miért nem működik a bootstrap a maximumra, és mit tesz az m-out-of-n?</summary>
<div class="ans">A bootstrap-maximum $1 - (1 - 1/n)^n \to 0{,}632$ valószínűséggel egyenlő a mintamaximummal (atom), a valódi eloszlás folytonos. m &lt; n elemű mintákkal az atom súlya kb. m/n, ami $m/n \to 0$ esetén eltűnik. m-et a Bickel–Sakov-algoritmus választja: $m_j = q^jn$, és az a $m_j$, amelyre az egymást követő bootstrap-eloszlások KS-távolsága minimális.</div></details>
<details><summary>Milyen bootstrap-eljárást javasolnál, ha egy idősorra ARMA-modellt illesztettünk? (mintavizsga)</summary>
<div class="ans">Paraméteres: AR-szita bootstrap (AIC-vel választott rend, Yule–Walker-becslés, a reziduumok újramintavételezése). Nemparaméteres: körkörös blokkos bootstrap (Politis–White blokkmérettel). Ha a modell jó, az AR-szita pontosabb, főleg kis mintán; ha a modellt (rendet) rosszul azonosítottuk, vagy nagy a paraméterbecslés hibája, a nemparaméteres blokkos módszer megbízhatóbb.</div></details>
<details><summary>Hogyan választja a Politis–White-módszer a blokkméretet?</summary>
<div class="ans">A blokkos varianciabecslő MSE-je $G^2/b^2 + Db/n$; ennek minimuma $b_{\text{opt}} = (2G^2n/D)^{1/3}$, ahol $G = \sum|k|R(k)$, $D = \frac{4}{3}g^2(0)$. G-t és g(0)-t lapos tetejű súlyozással, a korrelogramból választott $M = 2\hat m$ késleltetésig becsüljük.</div></details>
<details><summary>Mi a .632 és a .632+ becslő, és miért kell a második?</summary>
<div class="ans">$e_{632} = 0{,}368e_{\text{resub}} + 0{,}632e_b$, mert a bootstrap-minták az adatok 63,2%-át tartalmazzák, így az OoB-hiba pesszimista, a tanítóhiba optimista. Erős túlillesztésnél ez túl alacsony, ezért a .632+ a súlyt a relatív túlillesztés (R) szerint 0,632 és 1 között növeli: $\omega = 0{,}632/(1 - 0{,}368R)$.</div></details>
<details><summary>Mikor érdemes paraméteres bootstrapet használni, és mikor nemparaméterest?</summary>
<div class="ans">Paraméterest, ha megbízható modellünk van, kicsi a minta, vagy a modell megbízhatóságát (a paraméterek bizonytalanságát) vizsgáljuk, illetve szélsőérték-modelleknél. Nemparaméterest modellválasztáshoz és ha nem akarunk eloszlást feltételezni. A paraméteres általában óvatosabb (szélesebb) intervallumot ad.</div></details>
</div>
</section>
`;

  // ---------- 1. Az i.i.d. bootstrap ----------
  const t3 = g => { const z = normal(g); let w = 0; for (let k = 0; k < 3; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / 3); };
  const DISTS = {
    norm: { name: 'normális', gen: g => normal(g), th: { mean: 0, med: 0, sd: 1, q95: 1.644854 } },
    exp: { name: 'exponenciális', gen: g => -Math.log(1 - g()), th: { mean: 1, med: Math.LN2, sd: 1, q95: -Math.log(0.05) } },
    t3: { name: 't₃ (vastag farkú)', gen: t3, th: { mean: 0, med: 0, sd: Math.sqrt(3), q95: 2.353363 } },
    lnorm: { name: 'lognormális', gen: g => Math.exp(normal(g)), th: { mean: Math.exp(0.5), med: 1, sd: Math.sqrt((Math.E - 1) * Math.E), q95: Math.exp(1.644854) } },
  };
  const srt = a => Float64Array.from(a).sort();
  const STATS = {
    mean: { name: 'átlag', tex: '\\bar X_n', f: s => mean(s) },
    med: { name: 'medián', tex: '\\mathrm{med}(X)', f: s => quant(srt(s), 0.5) },
    sd: { name: 'szórás', tex: 's', f: s => sdev(s) },
    q95: { name: '95%-os kvantilis', tex: '\\hat q_{0{,}95}', f: s => quant(srt(s), 0.95) },
  };
  function vizBoot(root) {
    const f = frame(root, 'A bootstrap-eloszlás és a valódi mintavételi eloszlás', 'Egyetlen n elemű mintából B bootstrap-mintát húzunk, és mindegyiken újraszámoljuk a statisztikát. Bal oldalon a becslési hiba bootstrap-eloszlása (replikátum mínusz becslés, kék terület) és a valódi mintavételi eloszlás (becslés mínusz valódi θ, rózsaszín vonal; ezt csak szimulációban ismerjük: 3000 friss mintából a sokaságból). Jobb oldalon egy bootstrap-minta: a szürke pontok az eredeti megfigyelések, a kék oszlopok azt mutatják, melyiket hányszor húztuk ki. A kimaradó pontok aránya kb. 36,8%.');
    const sN = slider(f.ctr, { label: 'minta mérete n', min: 10, max: 200, step: 10, value: 30, format: n0 }, upd);
    const sB = slider(f.ctr, { label: 'bootstrap-ismétlések B', min: 200, max: 5000, step: 200, value: 2000, format: n0 }, upd);
    const getD = choice(f, Object.keys(DISTS).map(k => [k, DISTS[k].name]), 'exp', upd);
    const getS = choice(f, Object.keys(STATS).map(k => [k, STATS[k].name]), 'med', upd);
    let seed = 1, tcache = null; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const D = DISTS[getD()], S = STATS[getS()], n = sN.value, B = sB.value, th = D.th[getS()];
      const g = rng(13 + seed * 101), x = []; for (let i = 0; i < n; i++) x.push(D.gen(g));
      const est = S.f(x), gb = rng(7 + seed * 17), reps = new Float64Array(B), cnt = new Array(n).fill(0), xs = new Array(n);
      for (let b = 0; b < B; b++) { for (let i = 0; i < n; i++) { const k = Math.floor(gb() * n); xs[i] = x[k]; if (b === 0) cnt[k]++; } reps[b] = S.f(xs); }
      const key = [getD(), getS(), n].join('|');
      if (!tcache || tcache.key !== key) { const gt = rng(4242 + n), tr = new Float64Array(3000), y = new Array(n); for (let r = 0; r < 3000; r++) { for (let i = 0; i < n; i++) y[i] = D.gen(gt); tr[r] = S.f(y); } tcache = { key, tr }; }
      const tr = tcache.tr, errB = Array.from(reps, v => v - est), errT = Array.from(tr, v => v - th), sb = srt(errB), st = srt(errT);
      const lo = Math.min(quant(sb, 0.003), quant(st, 0.003)), hi = Math.max(quant(sb, 0.997), quant(st, 0.997)), pd = (hi - lo) * 0.05, x0 = lo - pd, x1 = hi + pd;
      const hb = histo(errB, x0, x1, 40), ht = histo(errT, x0, x1, 40), ym = Math.max(hmax(hb), hmax(ht)) * 1.12;
      const fx = (x1 - x0) > 20 ? n0 : (x1 - x0) > 2 ? n1 : n2;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [x0, x1], label: 'becslési hiba', format: fx, ticks: 5 }, y: { domain: [0, ym], label: 'sűrűség', format: ym > 10 ? n0 : n1 },
        legend: [{ label: 'bootstrap: replikátum − becslés', color: C1 }, { label: 'valódi: becslés − θ', color: C2 }],
        series: [{ type: 'area', data: hb, color: C1, opacity: 0.3 }, { type: 'line', data: hb, color: C1, width: 1.4, hover: false }, { type: 'line', data: ht, color: C2, width: 2.2, hover: false }, { type: 'vline', value: 0, color: MUTED, dash: '2 4', width: 1 }] });
      const pts0 = x.map(v => [v, 0]), pts = []; x.forEach((v, i) => { for (let c = 1; c <= cnt[i]; c++) pts.push([v, c]); });
      const xl = Math.min(...x), xh = Math.max(...x), xp = (xh - xl) * 0.05 || 1, cmax = Math.max(...cnt);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [xl - xp, xh + xp], label: 'megfigyelés értéke', format: (xh - xl) > 10 ? n0 : n1, ticks: 5 }, y: { domain: [-0.6, cmax + 0.9], label: 'hányszor húztuk ki', format: v => Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 ? n0(v) : '' },
        legend: [{ label: 'eredeti minta', color: MUTED }, { label: 'az 1. bootstrap-minta', color: C1 }],
        series: x.map((v, i) => cnt[i] ? { type: 'segment', from: [v, 0], to: [v, cnt[i]], color: fade(C1, 60), width: 2 } : null).filter(Boolean).concat([{ type: 'points', data: pts0, color: MUTED, r: 3, ring: false }, { type: 'points', data: pts, color: C1, r: 3.5, ring: false }]),
        tooltip: q => `x = ${n2(q[0])}` });
      const seB = sdev(Array.from(reps)), seT = sdev(Array.from(tr)), biasB = mean(Array.from(reps)) - est, biasT = mean(Array.from(tr)) - th, miss = cnt.filter(c => c === 0).length, distinct = new Set(Array.from(reps)).size;
      f.out.innerHTML = `<span>becslés: <b>${n3(est)}</b> (θ = ${n3(th)})</span><span>bootstrap-szórás: <b>${n3(seB)}</b></span><span>valódi standard hiba: <b>${n3(seT)}</b></span><span>torzítás: bootstrap <b>${n3(biasB)}</b>, valódi <b>${n3(biasT)}</b></span>`;
      const steps = [
        [`A ${n} elemű mintán a(z) ${S.name} értéke (ez a becslés; a valódi érték a sokaságban θ = ${n3(th)}, de ezt a gyakorlatban nem ismerjük):`, String.raw`\hat\vartheta = ${S.tex} = ${F(est, 4)}`],
        [`Egy bootstrap-minta: n-szer húzunk visszatevéssel. A jobb oldali minta ${n} elemből ${miss}-et nem tartalmaz (${n0(100 * miss / n)}%), egyes elemeket viszont többször is. Egy adott elem kimaradásának valószínűsége:`, String.raw`P(X_i \notin X^{*}) = \Big(1 - \frac{1}{${n}}\Big)^{${n}} = ${F((1 - 1 / n) ** n, 4)} \approx e^{-1} = 0{,}3679`],
        [`B = ${B} bootstrap-replikátum szórása a standard hiba becslése. Összevetésül a valódi standard hiba (a 3000 friss mintából):`, String.raw`\widehat{\mathrm{se}}_{\text{boot}} = \sqrt{\tfrac{1}{B - 1}\textstyle\sum_b\big(\hat\vartheta^{*}_b - \bar\vartheta^{*}\big)^2} = ${F(seB, 4)}, \qquad \mathrm{se}_{\text{valódi}} = ${F(seT, 4)}`],
      ];
      if (getS() === 'mean') { const sp = Math.sqrt(x.reduce((a, v) => a + (v - est) ** 2, 0) / n); steps.push(['Az átlagnál a bootstrap-szórás szimuláció nélkül is kiszámolható: a bootstrap-világ varianciája a plug-in variancia (n-nel osztva), és az átlagé ennek n-ed része. A szimulált érték ettől csak a Monte Carlo-hibával tér el:', String.raw`\mathrm{sd}^{*}(\bar X^{*}) = \frac{\hat\sigma}{\sqrt{n}} = \frac{${F(sp, 4)}}{\sqrt{${n}}} = ${F(sp / Math.sqrt(n), 4)}, \qquad \frac{s}{\sqrt n} = ${F(sdev(x) / Math.sqrt(n), 4)}`]); }
      steps.push(['A torzítás becslése: a bootstrap-világban \\(\\hat\\vartheta\\) a „valódi” érték, ezért a replikátumok átlagának eltérése tőle a torzítás becslése:', String.raw`\widehat{\mathrm{bias}} = \bar\vartheta^{*} - \hat\vartheta = ${F(mean(Array.from(reps)), 4)} - ${sg(est, 4)} = ${F(biasB, 4)} \qquad (\text{valódi: } ${F(biasT, 4)})`]);
      if (getS() === 'med' || getS() === 'q95') steps.push([`A ${S.name} a minta egy-két rendezett elemétől függ, ezért a replikátumok csak kevés különböző értéket vesznek fel (itt ${distinct} különböző érték ${B} replikátumból): a bootstrap-eloszlás „darabos”. Kis mintánál ez pontatlanabb standard hibát ad, mint az átlagnál.`, String.raw`\#\{\hat\vartheta^{*}_1, \dots, \hat\vartheta^{*}_{${B}}\} = ${distinct}`]);
      else if (getD() === 't3' || getD() === 'lnorm') steps.push([`Vastag farkú (${D.name}) eloszlásnál a minta ritkán tartalmazza a farok nagy értékeit, ezért egyetlen mintából a bootstrap a szórást mintáról mintára nagyon eltérően becsli. Nyomd meg többször az „Új minta” gombot, és figyeld a bootstrap-szórás ingadozását a valódihoz képest.`, String.raw`\frac{\widehat{\mathrm{se}}_{\text{boot}}}{\mathrm{se}_{\text{valódi}}} = ${F(seB / seT, 3)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Konfidenciaintervallum a korrelációra ----------
  function corrIdx(X, Y, idx) { const n = idx.length; let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (let k = 0; k < n; k++) { const i = idx[k], a = X[i], b = Y[i]; sx += a; sy += b; sxx += a * a; syy += b * b; sxy += a * b; }
    const cx = sxx - sx * sx / n, cy = syy - sy * sy / n; return (sxy - sx * sy / n) / Math.sqrt(cx * cy); }
  function genPair(g, n, rho, heavy) { const X = [], Y = [];
    for (let i = 0; i < n; i++) { const z1 = normal(g), z2 = normal(g), w = heavy ? Math.sqrt((normal(g) ** 2 + normal(g) ** 2 + normal(g) ** 2) / 3) : 1; X.push(z1 / w); Y.push((rho * z1 + Math.sqrt(1 - rho * rho) * z2) / w); }
    return { X, Y }; }
  function ciAll(X, Y, B, g) {
    const n = X.length, all = [...Array(n).keys()], r = corrIdx(X, Y, all), idx = new Array(n), bs = new Float64Array(B);
    for (let b = 0; b < B; b++) { for (let i = 0; i < n; i++) idx[i] = Math.floor(g() * n); const v = corrIdx(X, Y, idx); bs[b] = isFinite(v) ? v : r; }
    const s = Float64Array.from(bs).sort(), se = sdev(Array.from(bs)), below = bs.filter(v => v < r).length;
    const z0 = normInv(Math.min(1 - 0.5 / B, Math.max(0.5 / B, below / B)));
    const jk = all.map(i => corrIdx(X, Y, all.filter(j => j !== i))), jm = mean(jk), num3 = jk.reduce((a, v) => a + (jm - v) ** 3, 0), den = jk.reduce((a, v) => a + (jm - v) ** 2, 0), acc = den > 0 ? num3 / (6 * den ** 1.5) : 0;
    const adj = z => normCdf(z0 + (z0 + z) / (1 - acc * (z0 + z))), a1 = adj(-1.959964), a2 = adj(1.959964);
    const rc = Math.max(-0.999999, Math.min(0.999999, r)), zf = 0.5 * Math.log((1 + rc) / (1 - rc)), hw = 1.959964 / Math.sqrt(Math.max(n - 3, 1));
    return { r, s, se, below, z0, acc, a1, a2, perc: [quant(s, 0.025), quant(s, 0.975)], bca: [quant(s, a1), quant(s, a2)], fisher: [Math.tanh(zf - hw), Math.tanh(zf + hw)], norm: [r - 1.959964 * se, r + 1.959964 * se], zf, hw };
  }
  function vizCI(root) {
    const f = frame(root, 'Konfidenciaintervallum a korrelációs együtthatóra', 'Bal oldalon egy minta korrelációjának bootstrap-eloszlása (B = 1000) és négy 95%-os intervallum: a normalitásra épülő Fisher-féle, a bootstrap-szórással számolt normális (becsült r ± 1,96·se), a percentilis és a BCa. Jobb oldalon a lefedési arány: 300 független mintán megismételve, hányszor tartalmazta az intervallum a valódi ρ-t (a cél 95%). Vastag farkú adaton a Fisher-intervallum rossz lesz, mert a normalitásra épül.');
    const sR = slider(f.ctr, { label: 'valódi korreláció ρ', min: 0, max: 0.95, step: 0.05, value: 0.7, format: n2 }, upd);
    const sN = slider(f.ctr, { label: 'minta mérete n', min: 10, max: 100, step: 5, value: 20, format: n0 }, upd);
    const getH = choice(f, [['norm', 'normális adat'], ['t', 'vastag farkú adat (t₃)']], 'norm', upd);
    let seed = 1, cov = null; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const rho = Math.round(sR.value * 100) / 100, n = sN.value, heavy = getH() === 't', key = [rho, n, heavy].join('|');
      const D = genPair(rng(31 + seed * 7), n, rho, heavy), c = ciAll(D.X, D.Y, 1000, rng(55 + seed));
      if (!cov || cov.key !== key) { const g = rng(999 + n * 3), hit = { fisher: 0, norm: 0, perc: 0, bca: 0 }, R = 300;
        for (let r = 0; r < R; r++) { const d = genPair(g, n, rho, heavy), q = ciAll(d.X, d.Y, 400, g); for (const k in hit) if (q[k][0] <= rho && rho <= q[k][1]) hit[k]++; }
        cov = { key, hit, R }; }
      const xs = [c.s[0], c.s[c.s.length - 1], c.fisher[0], c.norm[0], rho], x0 = Math.max(-1, Math.min(...xs) - 0.05), x1 = Math.min(1.02, Math.max(...xs, c.norm[1]) + 0.05);
      const h = histo(Array.from(c.s), x0, x1, 40), ym = hmax(h) * 1.45, lv = [0.97, 0.91, 0.85, 0.79].map(k => k * ym);
      const ivs = [['fisher', 'Fisher-z', C3], ['norm', 'normális (bootstrap-se)', MUTED], ['perc', 'percentilis', C4], ['bca', 'BCa', C2]];
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [x0, x1], label: 'korrelációs együttható', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'sűrűség', format: n0 },
        legend: [{ label: 'r* bootstrap-eloszlása', color: C1 }].concat(ivs.map(q => ({ label: q[1], color: q[2] }))),
        series: [{ type: 'area', data: h, color: C1, opacity: 0.3 }, { type: 'line', data: h, color: C1, width: 1.4, hover: false }, { type: 'vline', value: rho, color: MUTED, dash: '6 4' }, { type: 'vline', value: c.r, color: C1, dash: '2 3' }]
          .concat(ivs.map((q, i) => ({ type: 'segment', from: [Math.max(x0, c[q[0]][0]), lv[i]], to: [Math.min(x1, c[q[0]][1]), lv[i]], color: q[2], width: 5 }))),
        tooltip: q => n3(q[0]) });
      const covs = ivs.map(q => 100 * cov.hit[q[0]] / cov.R), cmin = Math.min(...covs, 88);
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [1, 9], label: 'módszer', format: v => ['', 'Fisher', '', 'normális', '', 'percentilis', '', 'BCa', ''][Math.round(v) - 1] || '', ticks: 4 }, y: { domain: [Math.floor(cmin - 4), 100], label: 'lefedési arány (%)', format: n0 },
        legend: [{ label: 'névleges 95%', color: MUTED }], series: [{ type: 'hline', value: 95, color: MUTED, dash: '6 4' }].concat(ivs.map((q, i) => ({ type: 'segment', from: [2 + 2 * i, Math.floor(cmin - 4)], to: [2 + 2 * i, covs[i]], color: q[2], width: 22 })), [{ type: 'points', data: covs.map((v, i) => [2 + 2 * i, v]), color: C1, r: 0.1, ring: false }]),
        tooltip: q => `${n1(q[1])}%` });
      const iv = a => `[${n3(a[0])}; ${n3(a[1])}]`;
      f.out.innerHTML = `<span>becsült r: <b>${n3(c.r)}</b> (ρ = ${n2(rho)})</span><span>Fisher: <b>${iv(c.fisher)}</b></span><span>percentilis: <b>${iv(c.perc)}</b></span><span>BCa: <b>${iv(c.bca)}</b></span>`;
      const mce = Math.sqrt(0.95 * 0.05 / cov.R) * 100;
      explain(f.calc, null, [
        [`A ${n} elemű minta korrelációja, és a normalitásra épülő Fisher-intervallum: a \\(z = \\tfrac{1}{2}\\ln\\frac{1 + r}{1 - r}\\) transzformált normális eloszlású, \\(1/\\sqrt{n - 3}\\) szórással.`, String.raw`\hat r = ${F(c.r, 4)}, \quad z = ${F(c.zf, 4)}, \quad \tanh\big(z \mp 1{,}96/\sqrt{${n - 3}}\big) = [${F(c.fisher[0], 3)};\ ${F(c.fisher[1], 3)}]`],
        ['A bootstrap-szórással számolt normális intervallum szimmetrikus, és 1 fölé is nyúlhat (a korreláció legfeljebb 1):', String.raw`\hat r \pm 1{,}96\cdot\widehat{\mathrm{se}}_{\text{boot}} = ${F(c.r, 3)} \pm 1{,}96\cdot ${F(c.se, 4)} = [${F(c.norm[0], 3)};\ ${F(c.norm[1], 3)}]`],
        ['A percentilis intervallum a rendezett 1000 replikátum 2,5%-os és 97,5%-os kvantilise:', String.raw`\big[r^{*}_{(25)},\ r^{*}_{(975)}\big] = [${F(c.perc[0], 3)};\ ${F(c.perc[1], 3)}]`],
        [`A BCa torzításkorrekciója: a replikátumok közül ${c.below} kisebb \\(\\hat r\\)-nál. A gyorsítás a ${n} jackknife-becslés ferdeségéből:`, String.raw`z_0 = \Phi^{-1}\Big(\frac{${c.below}}{1000}\Big) = ${F(c.z0, 4)}, \qquad a = \frac{\sum(\bar r_{(\cdot)} - r_{(i)})^3}{6\big(\sum(\bar r_{(\cdot)} - r_{(i)})^2\big)^{3/2}} = ${F(c.acc, 4)}`],
        ['A 2,5% és 97,5% helyett korrigált szintű kvantiliseket veszünk:', String.raw`\alpha_1 = \Phi\Big(z_0 + \frac{z_0 - 1{,}96}{1 - a(z_0 - 1{,}96)}\Big) = ${F(c.a1, 4)}, \quad \alpha_2 = ${F(c.a2, 4)} \ \Rightarrow\ [${F(c.bca[0], 3)};\ ${F(c.bca[1], 3)}]`],
        [`Lefedés 300 független mintán (a szimuláció Monte Carlo-hibája kb. ±${n1(mce)} százalékpont): ${covs[3] >= covs[2] - 0.5 ? 'a BCa legalább olyan közel van a 95%-hoz, mint a percentilis' : 'itt most a percentilis volt közelebb a 95%-hoz'}${heavy ? '; vastag farkú adaton a Fisher-intervallum lefedése messze a névleges alatt van, mert a normalitásra épül. A bootstrap-intervallumok jobbak, de ezek is 95% alatt maradnak: t₃-nál a negyedik momentum végtelen, ezért a korreláció mintavételi ingadozását a minta (és így a bootstrap) is alábecsüli' : ''}.`, String.raw`\text{Fisher } ${F(covs[0], 1)}\%, \quad \text{normális } ${F(covs[1], 1)}\%, \quad \text{percentilis } ${F(covs[2], 1)}\%, \quad \text{BCa } ${F(covs[3], 1)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 3. m-out-of-n bootstrap a maximumra ----------
  function vizMN(root) {
    const f = frame(root, 'A maximum bootstrapje: n-ből n és n-ből m', 'Egyenletes U(0, 1) minta, a végpontot (θ = 1) a mintamaximummal becsüljük. A valódi n(θ − max)/θ eloszlása közel Exp(1) (rózsaszín). Bal oldalon az eloszlásfüggvények: a szokásos bootstrap (zöld) a nullában 63%-os ugrással indul, az m elemű bootstrap (kék) közel van a valódihoz. Jobb oldalon a Bickel–Sakov-algoritmus: az egymást követő mⱼ = ⌈0,7ʲn⌉ méretekhez tartozó bootstrap-eloszlások KS-távolsága (kék), és összevetésül a valódi eloszlástól mért távolság (szürke). A narancs vonal a Bickel–Sakov-algoritmus által választott m.');
    const sN = slider(f.ctr, { label: 'minta mérete n', min: 50, max: 2000, step: 50, value: 500, format: n0 }, upd);
    const sM = slider(f.ctr, { label: 'm/n (log₁₀)', min: -2.5, max: 0, step: 0.05, value: -1, format: n2 }, upd);
    let seed = 1, cache = null; buttons(f, [['Új minta', () => { seed++; upd(); }], ['m beállítása az optimálisra', () => { if (cache) { sM.value = Math.log10(cache.ms[cache.jh] / cache.n); upd(); } }]]);
    const [Lp, Rp] = twin(f);
    const BB = 3000;
    function bootMax(x, M, m, g) { const n = x.length, out = new Float64Array(BB); for (let b = 0; b < BB; b++) { let mx = -Infinity; for (let i = 0; i < m; i++) { const v = x[Math.floor(g() * n)]; if (v > mx) mx = v; } out[b] = m * (M - mx) / M; } return out.sort(); }
    const ksExp = s => { let d = 0; for (let i = 0; i < s.length; i++) { const F0 = 1 - Math.exp(-s[i]); d = Math.max(d, Math.abs((i + 1) / s.length - F0), Math.abs(i / s.length - F0)); } return d; };
    function build(n) {
      const g = rng(71 + seed * 13), x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = g(); const M = Math.max(...x);
      const ms = []; for (let j = 0; ; j++) { const m = Math.ceil(0.7 ** j * n); if (m < 5) break; if (!ms.length || m < ms[ms.length - 1]) ms.push(m); }
      const gb = rng(5 + seed * 3), dists = ms.map(m => bootMax(x, M, m, gb)), ks = ms.slice(0, -1).map((m, j) => ksDist(dists[j], dists[j + 1])), kt = dists.map(ksExp);
      let jh = 0; for (let j = 1; j < ks.length; j++) if (ks[j] < ks[jh]) jh = j;
      return { key: [n, seed].join('|'), n, x, M, ms, dists, ks, kt, jh, g: gb };
    }
    function upd() {
      const n = sN.value, key = [n, seed].join('|'); if (!cache || cache.key !== key) cache = build(n);
      const c = cache, m = Math.max(5, Math.min(n, Math.round(n * 10 ** sM.value))), dm = bootMax(c.x, c.M, m, rng(3 + m + seed)), dn = c.dists[0];
      const grid = [-1e-4]; for (let k = 0; k <= 250; k++) grid.push(5 * k / 250);
      const ec = s => grid.map(v => [v, ecdf(s, v)]);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 5], label: 'n(θ − max) / θ, illetve bootstrap-megfelelője', format: n0, ticks: 5 }, y: { domain: [0, 1.02], label: 'eloszlásfüggvény', format: n1 },
        legend: [{ label: 'valódi (≈ Exp(1))', color: C2 }, { label: `bootstrap, m = n = ${n}`, color: C3 }, { label: `bootstrap, m = ${m}`, color: C1 }],
        series: [{ type: 'line', data: grid.map(v => [v, v < 0 ? 0 : 1 - Math.exp(-v)]), color: C2, width: 2.4, hover: false }, { type: 'line', data: ec(dn), color: C3, width: 2 }, { type: 'line', data: ec(dm), color: C1, width: 2.2 }],
        tooltip: q => `F(${n2(q[0])}) = ${n3(q[1])}` });
      const lm = c.ms.map(Math.log10), kmax = Math.max(...c.ks, ...c.kt) * 1.12;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [Math.log10(4), Math.log10(n) + 0.05], label: 'm (log skála)', format: v => { const p = 10 ** v; return Math.abs(v - Math.round(v)) < 0.03 ? n0(p) : ''; }, ticks: 4 }, y: { domain: [0, kmax], label: 'KS-távolság', format: n2 },
        legend: [{ label: 'mⱼ és mⱼ₊₁ között', color: C1 }, { label: 'a valóditól', color: MUTED }, { label: 'Bickel–Sakov-optimum', color: C4 }, { label: 'választott m', color: C3 }],
        series: [{ type: 'line', data: lm.map((v, j) => [v, c.kt[j]]), color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: lm.slice(0, -1).map((v, j) => [v, c.ks[j]]), color: C1, width: 2.2 }, { type: 'points', data: lm.slice(0, -1).map((v, j) => [v, c.ks[j]]), color: C1, r: 3.5 },
          { type: 'vline', value: lm[c.jh], color: C4, dash: '4 3', width: 1.6 }, { type: 'vline', value: Math.log10(m), color: C3, dash: '2 3', width: 1.4 }],
        tooltip: q => `m = ${n0(10 ** q[0])}: ${n3(q[1])}` });
      const atomN = dn.filter(v => v === 0).length / BB, atomM = dm.filter(v => v === 0).length / BB, ktM = ksExp(dm), q95 = s => quant(s, 0.95), mh = c.ms[c.jh];
      f.out.innerHTML = `<span>max = <b>${c.M.toFixed(5).replace('.', ',')}</b></span><span>atom a nullában: m = n: <b>${n0(100 * atomN)}%</b>, m = ${m}: <b>${n1(100 * atomM)}%</b></span><span>KS a valóditól: <b>${n3(c.kt[0])}</b> → <b>${n3(ktM)}</b></span><span>optimális m: <b>${mh}</b></span>`;
      const upN = c.M / (1 - q95(dn) / n), upM = c.M / (1 - q95(dm) / n), upT = c.M / (1 - Math.log(20) / n);
      explain(f.calc, null, [
        [`A szokásos (m = n) bootstrapnél a bootstrap-maximum akkor egyenlő a mintamaximummal, ha azt legalább egyszer kihúzzuk. Ennek valószínűsége, és a ${BB} replikátumban megfigyelt arány:`, String.raw`P^{*}(\max X^{*} = \max X) = 1 - \Big(1 - \frac{1}{${n}}\Big)^{${n}} = ${F(1 - (1 - 1 / n) ** n, 4)}, \qquad \text{megfigyelt: } ${F(atomN, 4)}`],
        [`m = ${m} elemű bootstrap-mintánál az atom súlya kb. m/n, tehát kicsi m-re eltűnik:`, String.raw`1 - \Big(1 - \frac{1}{${n}}\Big)^{${m}} = ${F(1 - (1 - 1 / n) ** m, 4)} \approx \frac{m}{n} = ${F(m / n, 4)}, \qquad \text{megfigyelt: } ${F(atomM, 4)}`],
        [`Bickel–Sakov: a ${c.ms.length} méretre (mⱼ = ⌈0,7ʲ·${n}⌉) kiszámoljuk a bootstrap-eloszlást, és azt az m-et választjuk, ahol két szomszédos eloszlás a legközelebb van egymáshoz (KS-távolság):`, String.raw`\hat m = \arg\min_j\rho_{KS}\big(T^{*}_{m_j},\ T^{*}_{m_{j+1}}\big) = ${mh}, \qquad \rho_{KS} = ${F(c.ks[c.jh], 4)}`],
        ['A valódi eloszlástól (Exp(1)) mért KS-távolság a szokásos és a választott m-es bootstrapre:', String.raw`m = n:\ ${F(c.kt[0], 4)}, \qquad m = ${m}:\ ${F(ktM, 4)}`],
        ['A végpont 95%-os felső konfidenciakorlátja: \\(\\theta \\le \\max X/(1 - q_{0{,}95}/n)\\), ahol \\(q_{0{,}95}\\) a statisztika 95%-os kvantilise. A szokásos bootstrap túl szűk korlátot ad:', String.raw`m = n:\ ${F(upN, 5)}, \qquad m = ${m}:\ ${F(upM, 5)}, \qquad \text{valódi } (q = \ln 20):\ ${F(upT, 5)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Függő adatok: CBB, Politis–White, AR-szita ----------
  function acvf(x, K) { const n = x.length, m = mean(x), R = []; for (let k = 0; k <= K; k++) { let s = 0; for (let i = 0; i + k < n; i++) s += (x[i] - m) * (x[i + k] - m); R.push(s / n); } return R; }
  function levinson(R, P) { // Yule–Walker minden p ≤ P rendre: együtthatók és innovációs variancia
    const res = [{ phi: [], s2: R[0] }]; let phi = [], s2 = R[0];
    for (let p = 1; p <= P; p++) { let acc = R[p]; for (let j = 1; j < p; j++) acc -= phi[j - 1] * R[p - j]; const k = acc / s2, nphi = phi.map((v, j) => v - k * phi[p - 2 - j]); nphi.push(k); phi = nphi; s2 *= (1 - k * k); res.push({ phi: phi.slice(), s2 }); }
    return res; }
  function vizBlock(root) {
    const f = frame(root, 'Az átlag szórása idősoron: i.i.d., blokkos és AR-szita bootstrap', 'Szimulált AR(1) vagy MA(1) idősor. Bal oldalon a minta autokorrelációi (kék oszlopok), az elméletiek (rózsaszín pontok) és a ±2/√n sáv; a narancs vonal a Politis–White-módszer küszöbkésleltetése, ahonnan a korrelogram lényegében nulla. Jobb oldalon az átlag szórásának becslései: a körkörös blokkos bootstrap (kék) a blokkméret függvényében, az i.i.d. bootstrap (szürke), az AR-szita (zöld) és a valódi érték (rózsaszín). A blokkos bootstrap varianciáját itt pontosan számoljuk (B → ∞ határeset).');
    const getM = choice(f, [['ar', 'AR(1)'], ['ma', 'MA(1)']], 'ar', upd);
    const sP = slider(f.ctr, { label: 'paraméter (φ, illetve θ)', min: -0.6, max: 0.9, step: 0.1, value: 0.6, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'idősor hossza n', min: 100, max: 1000, step: 50, value: 300, format: n0 }, upd);
    const sB = slider(f.ctr, { label: 'blokkméret b', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    let seed = 1, cache = null; buttons(f, [['Új adat', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build(model, ph, n) {
      const g = rng(101 + seed * 89), x = []; let prev = 0, pe = 0;
      for (let t = -200; t < n; t++) { const e = normal(g), v = model === 'ar' ? ph * prev + e : e + ph * pe; pe = e; prev = v; if (t >= 0) x.push(v); }
      const Rt = k => model === 'ar' ? ph ** k / (1 - ph * ph) : k === 0 ? 1 + ph * ph : k === 1 ? ph : 0;
      let vt = Rt(0); for (let k = 1; k < n; k++) vt += 2 * (1 - k / n) * Rt(k); vt /= n;
      const K = Math.min(80, Math.floor(n / 3)), R = acvf(x, K), rh = R.map(v => v / R[0]), xm = mean(x);
      // körkörös blokkos bootstrap: Var*(átlag) = Var(blokkátlagok)/m, minden b-re
      const cbb = []; for (let b = 1; b <= 60; b++) { const m = Math.max(1, Math.round(n / b)); let s = 0, bmv = []; for (let i = 0; i < b; i++) s += x[i % n];
        for (let i = 0; i < n; i++) { bmv.push(s / b); s += x[(i + b) % n] - x[i]; } const bmm = mean(bmv); cbb.push(Math.sqrt(bmv.reduce((a, v) => a + (v - bmm) ** 2, 0) / n / m * (m * b / n))); }
      // Politis–White
      const KN = Math.max(5, Math.ceil(Math.sqrt(Math.log10(n)))), thr = 2 * Math.sqrt(Math.log10(n) / n);
      let mh = 0; for (let mm = 0; mm + KN <= K; mm++) { let ok = true; for (let k = 1; k <= KN; k++) if (Math.abs(rh[mm + k]) >= thr) { ok = false; break; } if (ok) { mh = mm; break; } }
      const Mx = Math.min(2 * Math.max(mh, 1), K), lam = t => { t = Math.abs(t); return t <= 0.5 ? 1 : t <= 1 ? 2 * (1 - t) : 0; };
      let G = 0, g0 = R[0]; for (let k = 1; k <= Mx; k++) { const w = lam(k / Mx); G += 2 * w * k * R[k]; g0 += 2 * w * R[k]; }
      const Dh = 4 / 3 * g0 * g0, bopt = Math.max(1, Math.min(60, Math.pow(2 * G * G / Dh * n, 1 / 3)));
      // AR-szita: AIC-vel választott rend, Yule–Walker, reziduumok újramintavételezése
      const lv = levinson(R, 8), aic = lv.map((q, p) => n * Math.log(q.s2) + 2 * p); let ph_ = 0; aic.forEach((v, p) => { if (v < aic[ph_]) ph_ = p; });
      const phi = lv[ph_].phi, res = []; for (let t = ph_; t < n; t++) { let r = x[t] - xm; for (let j = 1; j <= ph_; j++) r -= phi[j - 1] * (x[t - j] - xm); res.push(r); } const rm = mean(res), eps = res.map(v => v - rm);
      const gs = rng(3 + seed * 5), means = []; for (let b = 0; b < 300; b++) { const buf = new Array(ph_).fill(0); let s = 0;
        for (let t = -100; t < n; t++) { let v = eps[Math.floor(gs() * eps.length)]; for (let j = 1; j <= ph_; j++) v += phi[j - 1] * buf[buf.length - j]; if (ph_) { buf.push(v); buf.shift(); } if (t >= 0) s += v; } means.push(xm + s / n); }
      return { key: [model, ph, n, seed].join('|'), x, vt, R, rh, K, cbb, mh, Mx, G, g0, Dh, bopt, ph_, phi, sieve: sdev(means), iid: Math.sqrt(R[0] / n), Rt, n };
    }
    function upd() {
      const model = getM(), ph = Math.round(sP.value * 10) / 10, n = sN.value, key = [model, ph, n, seed].join('|'); if (!cache || cache.key !== key) cache = build(model, ph, n);
      const c = cache, b = sB.value, K = Math.min(30, c.K), band = 2 / Math.sqrt(n);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, K + 1], label: 'késleltetés k', format: n0, ticks: 6 }, y: { domain: [Math.min(-0.3, ...c.rh.slice(1, K + 1)) - 0.05, 1.05], label: 'autokorreláció', format: n1 },
        legend: [{ label: 'minta-ACF', color: C1 }, { label: 'elméleti', color: C2 }, { label: '±2/√n', color: MUTED }, { label: 'PW-küszöbkésleltetés', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }, { type: 'hline', value: band, color: MUTED, dash: '4 4' }, { type: 'hline', value: -band, color: MUTED, dash: '4 4' }]
          .concat(c.rh.slice(0, K + 1).map((v, k) => ({ type: 'segment', from: [k, 0], to: [k, v], color: C1, width: 4 })), [{ type: 'points', data: [...Array(K + 1).keys()].map(k => [k, c.Rt(k) / c.Rt(0)]), color: C2, r: 3.5, ring: false }, { type: 'vline', value: c.mh, color: C4, dash: '4 3', width: 1.6 }]),
        tooltip: q => `ρ(${q[0]}) = ${n3(q[1])}` });
      const sdT = Math.sqrt(c.vt), ys = c.cbb.concat([sdT, c.iid, c.sieve]), ym = Math.max(...ys) * 1.15, bx = [...Array(60).keys()].map(i => i + 1);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 61], label: 'blokkméret b', format: n0, ticks: 6 }, y: { domain: [0, ym], label: 'az átlag szórásának becslése', format: n2 },
        legend: [{ label: 'körkörös blokkos', color: C1 }, { label: 'valódi', color: C2 }, { label: 'i.i.d. bootstrap', color: MUTED }, { label: `AR-szita (p = ${c.ph_})`, color: C3 }, { label: 'b_opt', color: C4 }],
        series: [{ type: 'hline', value: sdT, color: C2, dash: '1 0', width: 2 }, { type: 'hline', value: c.iid, color: MUTED, dash: '6 4', width: 1.6 }, { type: 'hline', value: c.sieve, color: C3, dash: '6 4', width: 1.8 },
          { type: 'line', data: bx.map((v, i) => [v, c.cbb[i]]), color: C1, width: 2.4 }, { type: 'vline', value: c.bopt, color: C4, dash: '4 3', width: 1.6 }, { type: 'points', data: [[b, c.cbb[b - 1]]], color: C1, r: 5.5 }],
        tooltip: q => `b = ${q[0]}: ${n3(q[1])}` });
      const bo = Math.round(c.bopt);
      f.out.innerHTML = `<span>valódi szórás: <b>${n3(sdT)}</b></span><span>i.i.d.: <b>${n3(c.iid)}</b></span><span>blokkos (b = ${b}): <b>${n3(c.cbb[b - 1])}</b>, b_opt ≈ ${bo}: <b>${n3(c.cbb[bo - 1])}</b></span><span>AR-szita: <b>${n3(c.sieve)}</b></span>`;
      const phiTex = c.phi.length ? c.phi.map(v => F(v, 3)).join(';\\ ') : '-';
      explain(f.calc, null, [
        [`A valódi variancia az elméleti autokovarianciákból (${model === 'ar' ? `AR(1): \\(R(k) = \\varphi^k/(1 - \\varphi^2)\\)` : 'MA(1): \\(R(0) = 1 + \\theta^2\\), \\(R(1) = \\theta\\), a többi 0'}):`, String.raw`\mathrm{Var}(\bar X_n) = \frac{1}{n}\Big(R(0) + 2\sum_{k=1}^{n-1}\big(1 - \tfrac{k}{n}\big)R(k)\Big) = ${F(c.vt, 6)}, \qquad \mathrm{sd} = ${F(sdT, 4)}`],
        [`Az i.i.d. bootstrap csak a \\(\\hat R(0)\\) varianciát látja (a sorrendet eldobja). ${ph > 0 ? 'Pozitív autokorrelációnál ez túl kicsi (túl szűk intervallum, hamis szignifikancia):' : ph < 0 ? 'Negatív autokorrelációnál fordítva: túl nagy (az egymást követő értékek részben kioltják egymást, az átlag stabilabb, mint független adatnál):' : 'Ha nincs autokorreláció, ez helyes:'}`, String.raw`\mathrm{sd}^{*}_{\text{iid}} = \sqrt{\hat R(0)/n} = \sqrt{${F(c.R[0], 4)}/${n}} = ${F(c.iid, 4)}, \qquad \frac{\mathrm{sd}^{*}_{\text{iid}}}{\mathrm{sd}} = ${F(c.iid / sdT, 3)}`],
        [`A körkörös blokkos bootstrap b = ${b} hosszú blokkokkal: m = ${Math.max(1, Math.round(n / b))} blokk; a pszeudo-minta átlaga m független blokkátlag átlaga, ezért a varianciája a blokkátlagok (mind az n körkörös kezdőpontra számolt) varianciája osztva m-mel. Mivel a pszeudo-minta hossza n′ = mb, nem pontosan n, a varianciát n′/n-nel átskálázzuk (n elemű átlagra vonatkozóan):`, String.raw`\mathrm{sd}^{*}_{\text{CBB}}(b = ${b}) = \sqrt{\frac{\mathrm{Var}(\text{blokkátlag})}{m}\cdot\frac{mb}{n}} = ${F(c.cbb[b - 1], 4)}`],
        [`Politis–White: a korrelogram \\(\\hat m = ${c.mh}\\) után lényegében nulla (\\(|\\hat\\rho(k)|\\) < 2√(log₁₀n/n) = ${n3(2 * Math.sqrt(Math.log10(n) / n))} legalább ${Math.max(5, Math.ceil(Math.sqrt(Math.log10(n))))} egymás utáni késleltetésen), M = ${c.Mx}. A lapos tetejű súlyokkal:`, String.raw`\hat G = ${F(c.G, 4)},\quad \hat g(0) = ${F(c.g0, 4)},\quad \hat D = \tfrac{4}{3}\hat g(0)^2 = ${F(c.Dh, 4)} \ \Rightarrow\ b_{\text{opt}} = \Big(\frac{2\hat G^2}{\hat D}n\Big)^{1/3} = ${F(c.bopt, 2)}`],
        [`AR-szita: az AIC a \\(\\hat p = ${c.ph_}\\) rendet választja (legfeljebb 8-ig vizsgálva), a Yule–Walker-együtthatók \\(\\hat\\varphi\\) = (${c.phi.length ? c.phi.map(v => n3(v)).join('; ') : 'nincs'}). 300 új pályát szimulálunk a centrált reziduumok visszatevéses húzásával:`, String.raw`\hat\varphi = (${phiTex}), \qquad \mathrm{sd}^{*}_{\text{szita}} = ${F(c.sieve, 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Paraméteres bootstrap: gamma alakparaméter ----------
  function vizPar(root) {
    const f = frame(root, 'Paraméteres bootstrap-próba: lehet-e a gamma alakparamétere 1?', 'Gamma-eloszlású minta (például kárnagyságok vagy várakozási idők) a választott valódi alakparaméterrel. H₀: k = 1, vagyis az adat exponenciális. Bal oldalon az alakparaméter becslésének nulleloszlása: 1000 minta a H₀ szerinti, illesztett exponenciális eloszlásból, mindegyiken ML-becslés. A rózsaszín vonal a megfigyelt mintából kapott becslés; a sötétebb rész azokat a szimulációkat jelöli, amelyek 1-től legalább ennyire távol estek (ez a p-érték). Jobb oldalon az adatok hisztogramja az illesztett gamma- (kék) és exponenciális (zöld) sűrűséggel.');
    const sK = slider(f.ctr, { label: 'valódi alakparaméter k', min: 0.5, max: 3, step: 0.1, value: 1.4, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'minta mérete n', min: 10, max: 200, step: 10, value: 30, format: n0 }, upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const k = Math.round(sK.value * 10) / 10, n = sN.value, g = rng(61 + seed * 29), x = []; for (let i = 0; i < n; i++) x.push(gammaSample(g, k));
      const fit = gammaShape(x), kh = fit.k, thh = fit.m / kh, B = 1000, gb = rng(8 + seed), ks = new Float64Array(B), xs = new Array(n);
      for (let b = 0; b < B; b++) { for (let i = 0; i < n; i++) xs[i] = -fit.m * Math.log(1 - gb()); ks[b] = gammaShape(xs).k; }
      const dist = Math.abs(kh - 1), ext = Array.from(ks).filter(v => Math.abs(v - 1) >= dist), pB = ext.length / B;
      const ll = (kk, tt) => (kk - 1) * n * fit.lm - n * fit.m / tt - n * lgamma(kk) - n * kk * Math.log(tt), LR = Math.max(0, 2 * (ll(kh, thh) - ll(1, fit.m))), pLR = 2 * (1 - normCdf(Math.sqrt(LR)));
      const sk = srt(Array.from(ks)), x1 = Math.max(quant(sk, 0.995), kh) * 1.08, h = histo(Array.from(ks), 0, x1, 50), he = histo(ext, 0, x1, 50).map(q => [q[0], q[1] * ext.length / B]), ym = hmax(h) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, x1], label: 'becsült k a H₀ szerinti szimulációkban', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'sűrűség', format: n1 },
        legend: [{ label: 'nulleloszlás', color: C1 }, { label: 'legalább ilyen szélső', color: C4 }, { label: 'megfigyelt becslés', color: C2 }],
        series: [{ type: 'area', data: h, color: C1, opacity: 0.25 }, { type: 'line', data: h, color: C1, width: 1.4, hover: false }, { type: 'area', data: he, color: C4, opacity: 0.45 }, { type: 'vline', value: 1, color: MUTED, dash: '2 4' }, { type: 'vline', value: kh, color: C2, dash: '1 0', width: 2.2 }] });
      const xmx = quant(srt(x), 0.98) * 1.15, hd = histo(x, 0, xmx, Math.max(8, Math.min(25, Math.round(Math.sqrt(n) * 1.6)))), dg = [], de = [], dt = [];
      for (let i = 1; i <= 200; i++) { const v = xmx * i / 200; dg.push([v, gammaPdf(v, kh, thh)]); de.push([v, Math.exp(-v / fit.m) / fit.m]); dt.push([v, gammaPdf(v, k, 1)]); }
      const ym2 = Math.min(Math.max(hmax(hd), ...dg.map(q => q[1]).slice(3), ...de.map(q => q[1])) * 1.12, 4);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, xmx], label: 'megfigyelt érték', format: xmx > 10 ? n0 : n1, ticks: 5 }, y: { domain: [0, ym2], label: 'sűrűség', format: n1 },
        legend: [{ label: 'adatok', color: MUTED }, { label: `gamma, becsült k = ${n2(kh)}`, color: C1 }, { label: 'exponenciális (H₀)', color: C3 }, { label: 'valódi', color: C2 }],
        series: [{ type: 'area', data: hd, color: MUTED, opacity: 0.25 }, { type: 'line', data: hd, color: MUTED, width: 1.2, hover: false }, { type: 'line', data: dt, color: C2, width: 1.4, dash: '3 3', hover: false }, { type: 'line', data: de, color: C3, width: 2, dash: '6 4' }, { type: 'line', data: dg, color: C1, width: 2.4 }],
        tooltip: q => `f(${n2(q[0])}) = ${n3(q[1])}` });
      const rej = pB < 0.05;
      f.out.innerHTML = `<span>becsült k: <b>${n3(kh)}</b></span><span>bootstrap p-érték: <b>${n3(pB)}</b></span><span>LR-próba p-értéke: <b>${n3(pLR)}</b></span><span>5%-on: <b>${rej ? 'H₀ elvetve' : 'H₀ nem vethető el'}</b></span>`;
      explain(f.calc, null, [
        ['Az ML-becsléshez először a mintából két átlagot számolunk; ezek különbsége csak az alaktól függ, a skálától nem:', String.raw`\bar x = ${F(fit.m, 4)}, \quad \overline{\ln x} = ${sg(fit.lm, 4)}, \quad s = \ln\bar x - \overline{\ln x} = ${F(fit.s, 4)}`],
        ['A \\(\\ln k - \\psi(k) = s\\) egyenletet Newton-módszerrel oldjuk meg (ψ a digamma-függvény), a skála pedig \\(\\hat\\theta = \\bar x/\\hat k\\):', String.raw`\hat k = ${F(kh, 4)}, \qquad \hat\theta = ${F(thh, 4)}`],
        [`Paraméteres bootstrap a H₀ szerint: ${B}-szer ${n} elemet szimulálunk az illesztett exponenciális eloszlásból (várható érték \\(\\bar x\\)), és mindegyikre kiszámoljuk \\(\\hat k^{*}\\)-ot. A p-érték azon szimulációk aránya, amelyek 1-től legalább annyira távol esnek, mint a megfigyelt \\(\\hat k\\):`, String.raw`p^{*} = \frac{\#\{b : |\hat k^{*}_b - 1| \ge ${F(dist, 4)}\}}{${B}} = \frac{${ext.length}}{${B}} = ${F(pB, 3)}`],
        ['Összevetésül a likelihood-hányados próba, amely a \\(\\chi^2_1\\) aszimptotikus eloszlásra épül:', String.raw`\mathrm{LR} = 2\big(\ell(\hat k, \hat\theta) - \ell(1, \bar x)\big) = ${F(LR, 3)}, \qquad p_{\mathrm{LR}} = P(\chi^2_1 \ge ${F(LR, 3)}) = ${F(pLR, 3)}`],
        [`Döntés 5%-os szinten: ${rej ? 'elvetjük, hogy az adat exponenciális' : 'nem vetjük el, hogy az adat exponenciális'}${(k === 1) === rej ? (k === 1 ? ' (ez most elsőfajú hiba: a valódi k = 1)' : ' (ez most másodfajú hiba: a valódi k ≠ 1, de az adat ezt nem mutatja ki elég erősen)') : ''}. ${Math.abs(pB - pLR) > 0.02 ? 'A két p-érték eltér: kis mintánál az aszimptotikus közelítés pontatlanabb, a bootstrap a pontos nulleloszlást szimulálja.' : 'A két p-érték közel van egymáshoz: ekkora mintánál az aszimptotika már jól működik.'}`, String.raw`p^{*} = ${F(pB, 3)}\ ${pB < 0.05 ? '\\lt' : '\\ge'}\ 0{,}05`],
      ]);
    }
    upd();
  }

  // ---------- 6. Modellértékelés: .632, .632+, CV ----------
  const DMAX = 10;
  function polyBasis(x, d) { const t = 2 * x - 1, out = [1, t]; for (let k = 2; k <= d; k++) out.push(((2 * k - 1) * t * out[k - 1] - (k - 1) * out[k - 2]) / k); return out.slice(0, d + 1); }
  function solveSym(A, b) { const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / r[i]); }
  function polyFit(X, y, idx, d) { const p = d + 1, A = [...Array(p)].map(() => new Array(p).fill(0)), c = new Array(p).fill(0);
    idx.forEach(i => { const ph = X[i][d]; for (let j = 0; j < p; j++) { c[j] += ph[j] * y[i]; for (let k = 0; k < p; k++) A[j][k] += ph[j] * ph[k]; } });
    for (let j = 0; j < p; j++) A[j][j] += 1e-8 * idx.length; return solveSym(A, c); }
  const polyPred = (b, ph) => b.reduce((s, v, j) => s + v * ph[j], 0);
  function viz632(root) {
    const f = frame(root, 'A predikciós hiba becslése: tanítóhiba, out-of-bag, .632, .632+ és 10-szeres CV', 'Szimulált adat: y = sin(2πx) + zaj, x egyenletes [0, 1]-en; a modell d-ed fokú polinom. Minden fokszámra kiszámoljuk a tanítóhibát (szürke), az out-of-bag bootstrap-hibát (zöld, B = 100), a .632 (kék, szaggatott) és a .632+ (kék) becslőt, a 10-szeres keresztvalidációt (narancs), és a valódi előrejelzési hibát egy 2000 elemű független tesztmintán (rózsaszín). A függőleges tengely logaritmikus. Kis fokszámnál a modell túl egyszerű, nagynál túlillesztett.');
    const sN = slider(f.ctr, { label: 'minta mérete n', min: 20, max: 100, step: 10, value: 30, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'zaj szórása', min: 0.1, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const sD = slider(f.ctr, { label: 'vizsgált fokszám d', min: 1, max: DMAX, step: 1, value: 3, format: n0 }, upd);
    let seed = 1, cache = null; buttons(f, [['Új adat', () => { seed++; upd(); }]]);
    function build(n, sig) {
      const g = rng(17 + seed * 37), tf = x => Math.sin(2 * Math.PI * x), xs = [], y = [];
      for (let i = 0; i < n; i++) { const x = g(); xs.push(x); y.push(tf(x) + sig * normal(g)); }
      const X = xs.map(x => { const ph = polyBasis(x, DMAX); return [...Array(DMAX + 1)].map((_, d) => ph.slice(0, d + 1)); });
      const gt = rng(4711), Tx = [], Ty = []; for (let i = 0; i < 2000; i++) { const x = gt(); Tx.push(polyBasis(x, DMAX)); Ty.push(tf(x) + sig * normal(gt)); }
      const gb = rng(9 + seed * 11), BS = [...Array(100)].map(() => { const idx = []; for (let i = 0; i < n; i++) idx.push(Math.floor(gb() * n)); return idx; });
      const perm = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(gb() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const all = [...Array(n).keys()], out = [];
      for (let d = 1; d <= DMAX; d++) {
        const b = polyFit(X, y, all, d), yh = all.map(i => polyPred(b, X[i][d])), eres = mean(all.map(i => (y[i] - yh[i]) ** 2));
        const sy = y.reduce((a, v) => a + v, 0), syy = y.reduce((a, v) => a + v * v, 0), sh = yh.reduce((a, v) => a + v, 0), shh = yh.reduce((a, v) => a + v * v, 0), gam = (n * syy - 2 * sy * sh + n * shh) / (n * n);
        const test = mean(Tx.map((ph, i) => (Ty[i] - polyPred(b, ph.slice(0, d + 1))) ** 2));
        const sL = new Array(n).fill(0), cL = new Array(n).fill(0); let incl = 0;
        BS.forEach(idx => { const inb = new Uint8Array(n); idx.forEach(i => inb[i] = 1); incl += inb.reduce((a, v) => a + v, 0) / n; const bb = polyFit(X, y, idx, d); for (let i = 0; i < n; i++) if (!inb[i]) { sL[i] += (y[i] - polyPred(bb, X[i][d])) ** 2; cL[i]++; } });
        const used = all.filter(i => cL[i] > 0), eb = mean(used.map(i => sL[i] / cL[i]));
        let cv = 0; for (let k = 0; k < 10; k++) { const tr = perm.filter((_, i) => i % 10 !== k), te = perm.filter((_, i) => i % 10 === k), bb = polyFit(X, y, tr, d); te.forEach(i => { cv += (y[i] - polyPred(bb, X[i][d])) ** 2; }); } cv /= n;
        const e632 = 0.368 * eres + 0.632 * eb, ebp = Math.min(eb, gam), R = (ebp > eres && gam > eres) ? Math.min(1, (ebp - eres) / (gam - eres)) : 0, om = 0.632 / (1 - 0.368 * R), e632p = (1 - om) * eres + om * ebp;
        out.push({ d, eres, eb, e632, e632p, cv, test, gam, R, om, ebp, incl: incl / BS.length });
      }
      return { key: [n, sig, seed].join('|'), out };
    }
    function upd() {
      const n = sN.value, sig = Math.round(sS.value * 100) / 100, key = [n, sig, seed].join('|'); if (!cache || cache.key !== key) cache = build(n, sig);
      const c = cache.out, d = sD.value, r = c[d - 1], L = v => Math.log10(Math.max(v, 1e-6));
      const lo = Math.min(...c.map(q => Math.min(q.eres, q.test))), hi = Math.min(Math.max(...c.map(q => Math.max(q.eb, q.cv, q.test, q.e632p))), 30 * Math.max(...c.map(q => q.test)));
      const y0 = L(lo) - 0.15, y1 = L(hi) + 0.15, fm = v => { const x = 10 ** v; return x < 0.1 ? n3(x) : x < 10 ? n2(x) : n0(x); };
      const ln = (k, col, w, dash) => ({ type: 'line', data: c.map(q => [q.d, L(q[k])]), color: col, width: w, dash: dash || '' });
      draw(f.plot, { width: 760, height: 380, autoFit: false, x: { domain: [0.6, DMAX + 0.4], label: 'polinom fokszáma d', format: n0, ticks: 10 }, y: { domain: [y0, y1], label: 'átlagos négyzetes hiba (log skála)', format: fm },
        legend: [{ label: 'valódi (tesztminta)', color: C2 }, { label: '.632+', color: C1 }, { label: '.632', color: C1 }, { label: 'out-of-bag', color: C3 }, { label: '10-szeres CV', color: C4 }, { label: 'tanítóhiba', color: MUTED }],
        series: [{ type: 'hline', value: L(sig * sig), color: fade(MUTED, 60), dash: '2 4', width: 1 }, ln('eres', MUTED, 1.8, '6 4'), ln('cv', C4, 2), ln('eb', C3, 2), ln('e632', C1, 1.8, '6 4'), ln('e632p', C1, 2.6), ln('test', C2, 2.8),
          { type: 'vline', value: d, color: MUTED, dash: '2 3' }, { type: 'points', data: [[d, L(r.test)]], color: C2, r: 5 }],
        tooltip: q => `d = ${q[0]}: ${fm(q[1])}` });
      const best = (k) => c.reduce((a, q) => q[k] < a[k] ? q : a, c[0]).d;
      f.out.innerHTML = `<span>d = ${d}: valódi <b>${n3(r.test)}</b></span><span>.632+ <b>${n3(r.e632p)}</b>, CV <b>${n3(r.cv)}</b></span><span>tanítóhiba <b>${n3(r.eres)}</b></span><span>legjobb fok: valódi <b>${best('test')}</b>, .632+ <b>${best('e632p')}</b>, CV <b>${best('cv')}</b></span>`;
      explain(f.calc, null, [
        [`Egy bootstrap-minta az eredeti ${n} megfigyelés átlagosan ennyi részét tartalmazza (a 100 mintán mérve ${n3(r.incl)}); a többi az out-of-bag (OoB) rész, ezen mérjük a hibát:`, String.raw`1 - \Big(1 - \frac{1}{${n}}\Big)^{${n}} = ${F(1 - (1 - 1 / n) ** n, 4)} \approx 0{,}632`],
        [`d = ${d}-ed fokú polinomra a tanítóhiba (optimista) és az OoB-hiba (pesszimista, mert minden modell csak kb. 63% különböző pontból tanult):`, String.raw`e_{\text{resub}} = ${F(r.eres, 4)}, \qquad e_b = ${F(r.eb, 4)}`],
        ['A .632 becslő a kettő súlyozott átlaga:', String.raw`e_{632} = 0{,}368\cdot ${F(r.eres, 4)} + 0{,}632\cdot ${F(Math.min(r.eb, 1e6), 4)} = ${F(r.e632, 4)}`],
        ['A .632+ becslőhöz az információ nélküli hiba (minden y-t minden előrejelzéssel párosítva), a relatív túlillesztés és a súly:', String.raw`\gamma = ${F(r.gam, 4)}, \quad R = \frac{${F(r.ebp, 4)} - ${F(r.eres, 4)}}{${F(r.gam, 4)} - ${F(r.eres, 4)}} = ${F(r.R, 3)}, \quad \omega = \frac{0{,}632}{1 - 0{,}368R} = ${F(r.om, 3)} \ \Rightarrow\ e_{632+} = ${F(r.e632p, 4)}`],
        [`Összevetés a 10-szeres keresztvalidációval és a független tesztmintán mért valódi hibával (ennek alsó korlátja a zaj varianciája, ${n3(sig * sig)}): ${Math.abs(r.e632p - r.test) < Math.abs(r.cv - r.test) ? 'itt a .632+ van közelebb' : 'itt a CV van közelebb'} a valódi értékhez. Egyetlen adatsorból ez véletlen is lehet; az előadás szerint az eljárásokat sok szimuláción átlagolt RMSE-vel kell összevetni.`, String.raw`\mathrm{CV}_{10} = ${F(r.cv, 4)}, \qquad e_{\text{valódi}} = ${F(r.test, 4)}, \qquad e_{632+} = ${F(r.e632p, 4)}`],
      ]);
    }
    upd();
  }

  KT.topics['aring/bootstrap'] = {
    glossary: {
      defs: {
        th: ['ϑ', 'A becsülendő paraméter (a sokaság jellemzője, például várható érték, medián, korreláció).'],
        thh: ['Becslés', 'A paraméter becslése az eredeti mintából.'], ths: ['Bootstrap-replikátum', 'Bootstrap-replikátum: a becslés egy bootstrap-mintán újraszámolva.'], thb: ['Replikátumok átlaga', 'A B bootstrap-replikátum átlaga.'],
        Fn: ['Empirikus eloszlásfüggvény', 'Empirikus eloszlásfüggvény: minden megfigyelésre 1/n valószínűség.'], Finv: ['Empirikus kvantilisfüggvény', 'A bootstrap-replikátumok empirikus kvantilisfüggvénye.'],
        Xs: ['X*', 'Bootstrap-minta: visszatevéssel húzott elemek az eredeti mintából.'], Ps: ['P*', 'Bootstrap-valószínűség: valószínűség a visszatevéses húzás szerint, rögzített minta mellett.'],
        Es: ['E*', 'Várható érték a bootstrap-világban (rögzített minta mellett).'], Ts: ['T*', 'A statisztika bootstrap-megfelelője.'], Tn: ['Tₙ', 'A vizsgált statisztika (például a standardizált átlag).'],
        Gn: ['Gₙ', 'Tₙ mintavételi eloszlása; ezt becsli a bootstrap.'], Gh: ['Ĝ', 'A bootstrap-eloszlás: Gₙ becslése.'],
        z0: ['z₀', 'BCa-torzításkorrekció: Φ(z₀) = P(becslés < ϑ), a becslés alatti replikátumok arányából becsülve.'], za: ['z_α', 'A standard normális eloszlás α-kvantilise.'],
        Phi: ['Φ', 'A standard normális eloszlásfüggvény.'], bopt: ['b_opt', 'Optimális blokkméret (Politis–White): (2G²n/D)^(1/3).'],
        Rk: ['R(k)', 'Autokovariancia-függvény: Cov(X_t, X_{t+k}).'], g0: ['g(0)', 'A spektrálsűrűség a nullában (itt Σ R(k)): az átlag hosszú távú varianciája.'],
        sm: ['σ_m²', 'm-függő sorozat átlagának aszimptotikus varianciája: Var(X₁) + 2ΣCov(X₁, X₁₊ᵢ).'], sig: ['σ', 'Szórás; a kalapos változat a plug-in (n-nel osztott) becslése.'], mu: ['μ', 'Várható érték.'],
        mix: ['α_X(k)', 'Erős keveredési együttható: a k lépésre lévő múlt és jövő függésének mértéke.'],
        phi: ['φ', 'Autoregressziós együttható (AR-modell).'], ph: ['Becsült AR-rend', 'Az AR-szita választott rendje (AIC alapján).'], eps: ['ε', 'Innováció (hibatag); ε* a centrált reziduumokból húzva.'],
        eb: ['e_b', 'Out-of-bag bootstrap-hiba: minden pontot csak olyan modellekkel jelzünk előre, amelyek tanítómintájában nem szerepelt.'],
        eres: ['e_resub', 'Újrabehelyettesítési (tanító-) hiba: túl optimista.'], e632: ['e₆₃₂', '0,368·e_resub + 0,632·e_b (Efron, 1983).'], e632p: ['e₆₃₂₊', 'A túlillesztéshez igazított .632 becslő (Efron–Tibshirani, 1997).'],
        om: ['ω', 'A .632+ súlya: 0,632/(1 − 0,368R), 0,632 és 1 között.'], gam: ['γ', 'Információ nélküli hiba: minden yᵢ-t minden ŷⱼ-vel párosítva.'], Ci: ['Cᵢ', 'Azok a bootstrap-minták, amelyekben az i. megfigyelés nem szerepel.'],
        psi: ['ψ', 'Digamma-függvény: Γ′/Γ.'], kh: ['Becsült alakparaméter', 'A gamma-eloszlás alakparaméterének ML-becslése.'], ks: ['Szimulált becslés', 'Az alakparaméter becslése egy szimulált (bootstrap-) mintán.'],
        lr: ['LR', 'Likelihood-hányados statisztika: 2(ℓ_max − ℓ_H₀).'], delta: ['δ_x', 'Az x pontba tett egységnyi valószínűség (Dirac-mérték).'], ell: ['ℓ', 'Log-likelihood függvény.'],
      },
      symbols: [
        [String.raw`\\hat\\vartheta\^\{\*\}`, 'ths'], [String.raw`\\bar\\vartheta\^\{\*\}`, 'thb'], [String.raw`\\hat\\vartheta`, 'thh'], [String.raw`\\vartheta`, 'th'],
        [String.raw`\\hat F\^\{-1\}`, 'Finv'], [String.raw`\\hat F_n`, 'Fn'], [String.raw`X\^\{\*\}`, 'Xs'], [String.raw`P\^\{\*\}`, 'Ps'], [String.raw`E\^\{\*\}`, 'Es'], [String.raw`T\^\{\*\}`, 'Ts'], [String.raw`(?<![A-Za-z\\{_])T_n`, 'Tn'],
        [String.raw`(?<![A-Za-z\\{_])G_n`, 'Gn'], [String.raw`\\hat G`, 'Gh'], [String.raw`z_0`, 'z0'], [String.raw`z_\\alpha`, 'za'], [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`b_\{\\text\{opt\}\}`, 'bopt'],
        [String.raw`\\hat R\(k\)|(?<![A-Za-z\\{_])R\(k\)`, 'Rk'], [String.raw`\\hat g\(0\)|(?<![A-Za-z\\{_])g\(0\)|g\^2\(0\)`, 'g0'], [String.raw`\\sigma_m`, 'sm'], [String.raw`\\hat\\sigma|\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\hat\\mu|\\mu(?![A-Za-z])`, 'mu'],
        [String.raw`\\alpha_X\(k\)`, 'mix'], [String.raw`\\hat\\varphi(?:_j)?|\\varphi(?:_j)?`, 'phi'], [String.raw`\\hat p`, 'ph'], [String.raw`\\hat\\varepsilon|\\varepsilon`, 'eps'],
        [String.raw`e_b`, 'eb'], [String.raw`e_\{\\text\{resub\}\}`, 'eres'], [String.raw`e_\{632\+\}`, 'e632p'], [String.raw`e_\{632\}`, 'e632'], [String.raw`\\omega`, 'om'], [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`C_i`, 'Ci'],
        [String.raw`\\psi`, 'psi'], [String.raw`\\hat k\^\{\*\}`, 'ks'], [String.raw`\\hat k`, 'kh'], [String.raw`\\mathrm\{LR\}`, 'lr'], [String.raw`\\delta_\{X_i\}`, 'delta'], [String.raw`\\ell(?![A-Za-z])`, 'ell'],
      ],
      terms: [
        ['visszatevéses', 'Visszatevéses mintavétel', 'Húzás után az elemet visszatesszük, így többször is kihúzható.'],
        ['jackknife', 'Jackknife', 'Újramintavételezés egy-egy megfigyelés kihagyásával (Quenouille, Tukey); a BCa gyorsításának becslésére is használjuk.'],
        ['percentilis', 'Percentilis intervallum', 'A bootstrap-replikátumok α/2 és 1 − α/2 empirikus kvantilise.'],
        ['BCa', 'BCa-intervallum', 'Torzításkorrigált és gyorsított bootstrap-intervallum: a kvantilisszinteket z₀ és a alapján igazítja.'],
        ['m-out-of-n', 'm-out-of-n bootstrap', 'n elemű mintából m < n elemű bootstrap-minták; szélső statisztikákra is konzisztens, ha m → ∞ és m/n → 0.'],
        ['blokkos bootstrap', 'Blokkos bootstrap', 'Egymás utáni megfigyelések blokkjait húzzuk, így a blokkon belüli függés megmarad.'],
        ['körkörös', 'Körkörös blokkos bootstrap (CBB)', 'Blokkos bootstrap, amelyben a sor vége után elölről folytatódik, így minden megfigyelés ugyanannyi blokkban szerepel.'],
        ['AR-szita', 'AR-szita bootstrap', 'AR(p) modell illesztése (AIC, Yule–Walker), majd a reziduumok újramintavételezése és új pályák szimulálása.'],
        ['vad bootstrap', 'Vad (wild) bootstrap', 'A reziduumokat 0 várható értékű, 1 szórású véletlen súlyokkal szorozzuk; heteroszkedaszticitás mellett is érvényes.'],
        ['paraméteres bootstrap', 'Paraméteres bootstrap', 'Az illesztett (vagy a nullhipotézis szerinti) modellből szimulált mintákon számolunk.'],
        ['Politis–White', 'Politis–White-módszer', 'Automatikus blokkméret-választás a blokkos varianciabecslő MSE-jének minimalizálásával.'],
        ['lefedés', 'Lefedési valószínűség', 'Ismételt mintavételnél az intervallumok hány százaléka tartalmazza a valódi paramétert.'],
        ['out-of-bag', 'Out-of-bag (OoB)', 'Azok a megfigyelések, amelyek egy adott bootstrap-mintába nem kerültek be; rajtuk mérhető az előrejelzési hiba.'],
        ['Yule–Walker', 'Yule–Walker-egyenletek', 'Az AR-együtthatók és az autokovarianciák lineáris kapcsolata; ebből becsüljük az együtthatókat.'],
        ['AIC', 'Akaike-féle információs kritérium (AIC)', 'n·ln(becsült σ²) + 2p: a jobb illeszkedést a paraméterek számával bünteti.'],
        ['keveredő', 'Erősen keveredő folyamat', 'A távoli múlt és jövő függése (α_X(k)) nullához tart.'],
        ['Edgeworth', 'Edgeworth-sorfejtés', 'A normális közelítés korrekciója a ferdeséggel és csúcsossággal; ebből látszik a bootstrap pontossága.'],
        ['Berry–Esseen', 'Berry–Esseen-tétel', 'A centrális határeloszlás-tétel konvergenciasebessége: a hiba legfeljebb C·E|X|³/(σ³√n).'],
        ['Glivenko', 'Glivenko–Cantelli-tétel', 'Az empirikus eloszlásfüggvény majdnem biztosan egyenletesen tart a valódihoz.'],
        ['m-függő', 'm-függő sorozat', 'A legalább m + 1 lépésre lévő megfigyelések függetlenek.'],
        ['szubmintavétel', 'Szubmintavétel', 'Visszatevés nélkül húzott m < n elemű részminták.'],
        ['Kolmogorov–Szmirnov', 'Kolmogorov–Szmirnov-távolság', 'Két eloszlásfüggvény legnagyobb abszolút eltérése.'],
        ['Monte Carlo-hiba', 'Monte Carlo-hiba', 'A véges számú szimulációból (B) eredő hiba; B növelésével csökkenthető.'],
        ['empirikus eloszlásfüggvény', 'Empirikus eloszlásfüggvény', '#{i : Xᵢ ≤ x}/n: a megfigyelések x alatti aránya.'],
        ['digamma', 'Digamma-függvény', 'ψ(k) = Γ′(k)/Γ(k), a gamma-függvény logaritmusának deriváltja.'],
        ['heteroszkedaszt', 'Heteroszkedaszticitás', 'A hibatag varianciája megfigyelésenként eltér.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizBoot(c.querySelector('#viz-boot')); vizCI(c.querySelector('#viz-ci')); vizMN(c.querySelector('#viz-mn')); vizBlock(c.querySelector('#viz-block')); vizPar(c.querySelector('#viz-par')); viz632(c.querySelector('#viz-632'));
      wireJumps(c);
    },
  };
})();
