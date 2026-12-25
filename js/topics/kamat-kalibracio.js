/* Kamatlábmodellek · 6. fejezet: kalibráció. Két út: a valós mérték szerinti paraméterbecslés idősorból (a Vasicek-modell
   pontos diszkretizációja AR(1), feltételes ML = OLS; CIR: súlyozott regresszió), és a kockázatsemleges kalibráció piaci
   swaptionárakhoz (Hull–White zárt swaptionképlet Jamshidian-felbontással, legkisebb négyzetek, profil-célfüggvény).
   A kalibrált paraméterekkel újraárazzuk a házi feladat bermudai swaptionjét a trinomiális fán.
   A piaci volatilitások szemléltető, kitalált számok. A kifejtés, a példák és az ábrák sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const n6 = num(6);

  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- piaci görbe (a házi feladaté) ----------
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100);
  function lnPM(t) { let s = 0; for (let i = 0; i < FWD.length; i++) { const a = i * 0.5; if (t <= a) break; s += FWD[i] * (Math.min(t, a + 0.5) - a); } return -s; }
  const PM = t => Math.exp(lnPM(t)), fM = t => FWD[Math.min(14, Math.floor(t / 0.5 + 1e-9))];
  const K0 = 0.043, TN = 7, EXP = [2, 3, 4, 5];
  // szemléltető (kitalált) piaci normális volatilitások a coterminal swaptionökre
  const MKT = [0.0082, 0.0080, 0.0078, 0.0075];

  // ---------- Hull–White európai payer swaption (Jamshidian) ----------
  function hwSwaption(th, s, T0, K = K0, Tn = TN) {
    const B = (t, T) => (1 - Math.exp(-th * (T - t))) / th;
    const lnA = (t, T) => lnPM(T) - lnPM(t) + B(t, T) * fM(t) - s * s / (4 * th) * (1 - Math.exp(-2 * th * t)) * B(t, T) ** 2;
    const pays = []; for (let T = T0 + 1; T <= Tn + 1e-9; T++) pays.push([T, T === Tn ? 1 + K : K]);
    const g = r => pays.reduce((u, [T, c]) => u + c * Math.exp(lnA(T0, T) - B(T0, T) * r), 0) - 1;
    let lo = -1, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } const rs = (lo + hi) / 2;
    let v = 0; const parts = [];
    for (const [T, c] of pays) { const X = Math.exp(lnA(T0, T) - B(T0, T) * rs), sp = s * Math.sqrt((1 - Math.exp(-2 * th * T0)) / (2 * th)) * B(T0, T), h = Math.log(PM(T) / (PM(T0) * X)) / sp + sp / 2;
      const zbp = X * PM(T0) * normCdf(-h + sp) - PM(T) * normCdf(-h); v += c * zbp; parts.push({ T, c, X, sp, h, zbp }); }
    return { v, rs, parts };
  }
  function swapInfo(T0, Tn = TN) { let A = 0; for (let T = T0 + 1; T <= Tn; T++) A += PM(T); return { A, S: (PM(T0) - PM(Tn)) / A }; }
  function bach(T0, K, sn) { const { A, S } = swapInfo(T0), d = (S - K) / (sn * Math.sqrt(T0)); return A * sn * Math.sqrt(T0) * (d * normCdf(d) + normPdf(d)); }
  function implN(T0, K, p) { let lo = 1e-5, hi = 0.05; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (bach(T0, K, m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  const MKTP = EXP.map((T0, i) => bach(T0, K0, MKT[i]));
  const sse = (th, s) => EXP.reduce((u, T0, i) => u + ((hwSwaption(th, s, T0).v - MKTP[i]) * 1e4) ** 2, 0);
  function bestSigma(th) { let a = 0.002, b = 0.08; const gr = (Math.sqrt(5) - 1) / 2; let c = b - gr * (b - a), d = a + gr * (b - a), fc = sse(th, c), fd = sse(th, d);
    for (let i = 0; i < 40; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = sse(th, c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = sse(th, d); } } const s = (a + b) / 2; return { s, f: sse(th, s) }; }
  const PROFILE = (() => { const out = []; for (let th = 0.01; th <= 0.6 + 1e-9; th += 0.01) { const b = bestSigma(th); out.push([th, b.s, b.f]); } return out; })();
  const BEST = PROFILE.reduce((a, b) => b[2] < a[2] ? b : a);

  // ---------- Vasicek-fa (5. fejezet), a bermudai újraárazáshoz ----------
  function bermTree(th, s, k = 0.004, r0 = 0.045, K = K0) {
    const dt = 0.5, N = 15, S3 = Math.sqrt(3), em = Math.exp(-th * dt), cd = k / th * (1 - em), V = Math.sqrt(s * s / (2 * th) * (1 - em * em)), dx = S3 * V;
    const c0 = [r0]; for (let i = 0; i < N; i++) c0.push(c0[i] * em + cd); const X = (i, j) => c0[i] + j * dx;
    const pr = (i, j) => { const e = X(i, j) * em + cd - X(i + 1, j), pu = 1 / 6 + e * e / (6 * V * V) + e / (2 * S3 * V), pd = 1 / 6 + e * e / (6 * V * V) - e / (2 * S3 * V); return [pu, 1 - pu - pd, pd]; };
    const P = [1]; let cs = 0; for (let i = 0; i < N; i++) { cs += FWD[i] * dt; P.push(Math.exp(-cs)); }
    let Q = { 0: 1 }; const R = [];
    for (let i = 0; i < N; i++) { let sm = 0; for (let j = -i; j <= i; j++) sm += Q[j] * Math.exp(-dt * X(i, j)); const ph = (Math.log(sm) - Math.log(P[i + 1])) / dt, ri = {}, q = {};
      for (let j = -i; j <= i; j++) ri[j] = X(i, j) + ph; R.push(ri); for (let j = -i - 1; j <= i + 1; j++) q[j] = 0;
      for (let j = -i; j <= i; j++) { const [pu, pm, pd] = pr(i, j), d = Q[j] * Math.exp(-dt * ri[j]); q[j + 1] += pu * d; q[j] += pm * d; q[j - 1] += pd * d; } Q = q; }
    const disc = (i, j, v) => { const [pu, pm, pd] = pr(i, j); return Math.exp(-dt * R[i][j]) * (pu * v[j + 1] + pm * v[j] + pd * v[j - 1]); };
    const Z = {}; for (let m = 2; m < N; m += 2) { Z[m] = []; let v = {}; for (let j = -m; j <= m; j++) v[j] = 1; Z[m][m] = v; for (let i = m - 1; i >= 0; i--) { const nv = {}; for (let j = -i; j <= i; j++) nv[j] = disc(i, j, v); Z[m][i] = nv; v = nv; } }
    const swap = (i, j) => { let v = 1 - Z[14][i][j]; for (let m = 14; m > i + 1; m -= 2) v -= K * Z[m][i][j]; return v; };
    const back = exs => { const T0 = Math.max(...exs); let v = {}; for (let j = -T0; j <= T0; j++) v[j] = Math.max(swap(T0, j), 0);
      for (let i = T0 - 1; i >= 0; i--) { const nv = {}; for (let j = -i; j <= i; j++) { const c = disc(i, j, v); nv[j] = exs.includes(i) ? Math.max(c, swap(i, j)) : c; } v = nv; } return v[0]; };
    return { berm: back([4, 6, 8, 10]), eur: back([4]) };
  }
  const BASE = bermTree(0.09, 0.01), CAL = bermTree(BEST[0], BEST[1]);

  const DEALS = {
    coterm: { type: 'cf', n: 7, w: 900, rowH: 80, left: 170, right: 50, ticks: ['0', '1', '2', '3', '4', '5', '6', '7'],
      rows: EXP.map((T0, i) => ({ name: `${T0}×${7 - T0} swaption`, sub: `piaci vol.: ${n0(MKT[i] * 1e4)} bp`, flows: [{ t: 0, v: -2, text: i === 0 ? 'díj' : '', color: 'c2' }, { t: T0, v: 2.4, text: 'lehívás', color: 'c4' }].concat(Array.from({ length: 7 - T0 }, (_, k) => ({ t: T0 + 1 + k, v: 1.2, text: '', color: 'c3' }))) })),
      caption: 'A kalibráló eszközök: négy coterminal európai payer swaption. Mindegyik a 7. évben végződő swapra szól (2×5: 2 év múlva hívható, 5 éves swap; …; 5×2). A bermudai swaption lehívási lehetőségei pontosan ezek, ezért ezekhez illesztjük a modellt. A díjakat a piac normális (Bachelier-) volatilitásban jegyzi; az itt szereplő volatilitások szemléltető, kitalált számok.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Kamatlábmodellek · 6. fejezet</p>
  <h1>Kalibráció: honnan jönnek a paraméterek?</h1>
  <p class="hero-lead">Az eddigi fejezetekben a paramétereket (k, θ, σ, α, β) adottnak vettük. A gyakorlatban két úton jutunk hozzájuk. Becsülhetjük őket a múltbeli kamatok idősorából: ez a valós (P) mérték szerinti dinamika, és kockázatkezeléshez, előrejelzéshez kell. Vagy illeszthetjük őket a ma jegyzett opciós árakhoz: ez a kockázatsemleges ($P^*$) kalibráció, és az árazáshoz ez kell. A fejezet mindkettőt végigviszi, és megmutatja, miért nehéz θ-t meghatározni, és miért könnyű σ-t.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{r_{t+\Delta} = a + b\,r_t + \varepsilon_t, \quad b = e^{-\theta\Delta}} \qquad \htmlClass{c-prem}{\min_{\theta,\sigma}\sum_i\big(V_i^{\text{modell}}(\theta,\sigma) - V_i^{\text{piac}}\big)^2}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>idősoros becslés: a Vasicek-modell AR(1)</span><span><i class="c-prem-bg"></i>kockázatsemleges kalibráció: illesztés a piaci árakhoz</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-ido"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="46" r="3" fill="currentColor"/><circle cx="36" cy="40" r="3" fill="currentColor"/><circle cx="52" cy="36" r="3" fill="currentColor"/><circle cx="70" cy="28" r="3" fill="currentColor"/><circle cx="88" cy="24" r="3" fill="currentColor"/><path d="M10 50 L110 16" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. Idősorból</b><span>AR(1), OLS = ML</span></a></li>
    <li><a href="#c-cir"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 C 30 54, 40 14, 60 14 S 90 50, 110 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. CIR becslése</b><span>súlyozott regresszió</span></a></li>
    <li><a href="#c-piac"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="30" width="14" height="24" fill="currentColor" opacity=".5"/><rect x="40" y="26" width="14" height="28" fill="currentColor" opacity=".5"/><rect x="66" y="22" width="14" height="32" fill="currentColor" opacity=".5"/><path d="M10 30 L110 18" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Piaci árakhoz</b><span>swaptionök, Jamshidian</span></a></li>
    <li><a href="#c-folyamat"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 32 H 106" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="20" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="32" r="6" fill="var(--hero-accent)"/></svg><b>4. A napi folyamat</b><span>görbe, kalibráció, árazás</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-ido">Idősorból</a><a href="#c-cir">CIR</a><a href="#c-piac">Piaci árakhoz</a><a href="#c-folyamat">A gyakorlatban</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A modellek: <a href="#/kamat/vasicek">Vasicek</a>, <a href="#/kamat/cir">CIR</a>; a fa: <a href="#/kamat/fa">5. fejezet</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Kalibráció</b><i>calibration</i><p>A modell paramétereinek megválasztása úgy, hogy a modell bizonyos megfigyelt mennyiségeket (árakat, idősort) a lehető legjobban visszaadjon. Nem „igaz” paramétert keresünk, hanem olyat, amellyel a modell a céljára használható.</p></div>
  <div><b>Valós és kockázatsemleges mérték</b><i>P és P*</i><p>A P mérték a kamatok tényleges viselkedését írja le, $P^*$ az árazáshoz használt mérték. A volatilitás (σ) mindkettőben ugyanaz (Girszanov-tétel), a sodrás a kockázat piaci árával (λ) tér el.</p></div>
  <div><b>Diszkretizáció</b><i>discretization</i><p>A folytonos modellből diszkrét idejű (például havi) modell. Vasiceknél ez pontos: a feltételes eloszlás normális, ezért a havi megfigyelések egy AR(1) folyamatot követnek, közelítés nélkül.</p></div>
  <div><b>AR(1) folyamat</b><i>autoregressive process</i><p>$y_{t+1} = a + b\,y_t + \varepsilon_{t+1}$, független normális hibákkal: a következő érték a mostani lineáris függvénye plusz zaj. $|b| \lt 1$ esetén stacionárius.</p></div>
  <div><b>Legkisebb négyzetek (OLS)</b><i>ordinary least squares</i><p>A regressziós egyenes, amely minimalizálja a hibák négyzetösszegét. Normális hibáknál az AR(1) feltételes maximum likelihood becslése éppen az OLS.</p></div>
  <div><b>Maximum likelihood (ML)</b><i>maximum likelihood</i><p>Azt a paramétert választjuk, amely mellett a megfigyelt adatsor a legvalószínűbb. A sűrűségek szorzatát (log-likelihoodot) maximalizáljuk.</p></div>
  <div><b>Torzítás</b><i>bias</i><p>A becslő várható értéke eltér a valódi paramétertől. Az AR(1) b együtthatójának OLS-becslése rövid mintán lefelé torzít, ezért θ-t felülbecsüljük: túl gyors visszahúzást látunk.</p></div>
  <div><b>Implikált volatilitás</b><i>implied volatility</i><p>Az a volatilitás, amelyet egy szabványos képletbe (itt Bachelier) írva a piaci árat kapjuk. A piac ebben a mértékegységben jegyez; a modellből számolt árat is erre váltjuk vissza az összehasonlításhoz.</p></div>
  <div><b>Coterminal swaptionök</b><i>co-terminal</i><p>Azonos végső lejáratú swaptionök: 2×5, 3×4, 4×3, 5×2 év (lehívás × swap hossza, mindegyik a 7. évben ér véget). A bermudai swaption lehetséges lehívásai éppen ezek.</p></div>
  <div><b>Identifikálhatóság</b><i>identifiability</i><p>Egy paraméter akkor határozható meg jól, ha más értéke érezhetően rosszabb illeszkedést ad. Ha a célfüggvény egy irányban lapos, a paraméter gyengén identifikált, a kalibráció instabil.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Kenneth Chan, Andrew Karolyi, Francis Longstaff és Anthony Sanders (CKLS, 1992) amerikai rövid kamatok idősorán egyszerre becsülte a Vasicek-, a CIR- és más rövidkamat-modelleket egy $dr = (\alpha + \beta r)dt + \sigma r^\gamma dW$ általános alakban, és azt találta, hogy a volatilitás a kamatszinttel erősebben nő ($\gamma \approx 1{,}5$), mint ahogy a CIR feltételezi. A gyakorlati árazásban azonban az idősoros becslés helyett a piaci árakhoz való kalibráció terjedt el: Hull és White (1990, 1994) a cap- és swaptionárakból, Farshid Jamshidian (1989) pedig megadta a swaption zárt képletét egyfaktoros modellben, ami a kalibrációt gyorssá tette. A bermudai swaptiont árazó desk ma tipikusan θ-t rögzíti, és σ-t (sokszor időfüggő σ(t)-t) a coterminal swaptionökhöz illeszti.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>σ könnyű, θ nehéz</strong><p>A volatilitás a rövid távú mozgásokból pontosan becsülhető, minél sűrűbb a mintavétel, annál jobban. A visszahúzás a hosszú távú viselkedésben látszik: évtizedes adat kell hozzá, és még úgy is nagy a hibája.</p></div>
  <div class="tile t2"><strong>Más mérték, más cél</strong><p>Árazáshoz a $P^*$-paraméterek kellenek, és azok a piaci árakban vannak benne, nem a múltbeli kamatokban. Kockázatkezeléshez (VaR, stresszteszt) viszont a valós dinamika kell.</p></div>
  <div class="tile t3"><strong>Illesszük ahhoz, amit árazunk</strong><p>Egy bermudai swaption árát a coterminal európai swaptionök határozzák meg leginkább. Ha a modell ezeket visszaadja, a bermudai ár már csak a lehívások közti korreláción múlik.</p></div>
</div>

<h3>A módszerek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az idősor a modellből származik, állandó paraméterekkel.</b> Csak ekkor értelmes egyetlen θ, σ párt becsülni. A valóságban a monetáris politika rendszerei váltakoznak (például 2008 előtt és után), és a becsült paraméterek a mintaidőszaktól függenek.</p>
<p><b>2. A megfigyelt kamat a modell rövid kamata.</b> A modell r-je pillanatnyi kamat, amely nem kereskedett; helyette egynapos vagy egyhónapos kamatot használunk. Ez mérési hibát visz be, ami főleg a visszahúzás becslését torzítja.</p>
<p><b>3. A hibák függetlenek és normálisak.</b> Ettől lesz az OLS a maximum likelihood becslő. Vastag farkú vagy ugrásos kamatváltozásoknál (jegybanki döntések) az OLS továbbra is konzisztens, de a szokásos standard hibák és próbák véges mintán félrevezethetnek.</p>
<p><b>4. A piaci árak arbitrázsmentesek és egyidejűek.</b> A kalibráló swaptionöket ugyanabban a pillanatban jegyzett árakból vesszük, ugyanazzal a hozamgörbével. Ha az árak régiek vagy a görbe más, a kalibráció a hibát a paraméterekbe tolja.</p>
<p><b>5. A modell elég rugalmas a kalibráló árakhoz, de nem túl rugalmas.</b> Két paraméterrel (θ, σ) négy árat csak közelítőleg lehet visszaadni; időfüggő σ(t)-vel pontosan, de akkor a paraméterek naponta ugrálhatnak. A kettő közti egyensúly a gyakorlat egyik fő kérdése.</p>
</div>
</section>

<section class="sec" id="c-ido">
<h2><span class="num">1</span>Becslés idősorból: a Vasicek-modell mint AR(1)</h2>
<p>A Vasicek-modell feltételes eloszlása (2. fejezet) Δ időközzel mért adatokra pontosan egy AR(1) folyamatot ad. A regresszió két együtthatójából és a reziduumok szórásából a három paraméter visszaszámolható.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pontos diszkretizáció</span>$$r_{t+\Delta} = \underbrace{\tfrac{k}{\theta}(1 - e^{-\theta\Delta})}_{a} + \underbrace{e^{-\theta\Delta}}_{b}\,r_t + \varepsilon, \quad \varepsilon \sim N(0, s^2)$$<p>$s^2 = \frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta})$.</p></div>
  <div class="fcard"><span class="flabel">Visszaszámolás</span>$$\hat\theta = -\frac{\ln\hat b}{\Delta}, \quad \hat k = \frac{\hat a\,\hat\theta}{1 - \hat b}, \quad \hat\sigma = \hat s\sqrt{\frac{2\hat\theta}{1 - \hat b^2}}$$<p>Ha $\hat b \ge 1$, a becsült folyamat nem húz vissza: $\hat\theta$ nem értelmes.</p></div>
  <div class="fcard"><span class="flabel">Miért nehéz θ?</span>$$\mathrm{sd}(\hat b) \approx \sqrt{\frac{1 - b^2}{n}}, \qquad \mathrm{sd}(\hat\theta) \approx \frac{\mathrm{sd}(\hat b)}{b\,\Delta}$$<p>Havi adatnál $\Delta = 1/12$: a b-ben lévő kis hiba 12-szeresen jelenik meg θ-ban.</p></div>
</div>
<details class="derive"><summary>Levezetés: a feltételes maximum likelihood éppen az OLS</summary>
<p><b>1. Likelihood.</b> Az első megfigyelésre feltételezve az adatsor sűrűsége a feltételes normális sűrűségek szorzata: $L = \prod_{t}\frac{1}{\sqrt{2\pi}s}\exp\big(-\frac{(r_{t+1} - a - br_t)^2}{2s^2}\big)$.</p>
<p><b>2. Log-likelihood.</b> $\ell(a, b, s) = -\frac{n}{2}\ln(2\pi s^2) - \frac{1}{2s^2}\sum_t(r_{t+1} - a - br_t)^2$. a-ban és b-ben ez a négyzetösszeg minimalizálása: pontosan az OLS-egyenes. s-re deriválva $\hat s^2 = \frac{1}{n}\sum\hat\varepsilon_t^2$.</p>
<p><b>3. Invariancia.</b> A maximum likelihood becslés invariáns az újraparaméterezésre: ha (a, b, s) ML-becslése $(\hat a, \hat b, \hat s)$, akkor $(k, \theta, \sigma)$-é a fenti visszaszámolt érték. Ezért nem kell a nemlineáris likelihoodot közvetlenül θ-ban maximalizálni.</p>
<p><b>4. Torzítás.</b> Az AR(1) együttható OLS-becslésének torzítása rövid mintán közelítőleg $-\frac{1 + 3b}{n}$ (Kendall, 1954). b közel van 1-hez, így a torzítás negatív, $\hat\theta$ felfelé torzít: a minta túl gyors visszahúzást mutat.</p>
</details>
<div class="viz" id="viz-ols"></div>
</section>

<section class="sec" id="c-cir">
<h2><span class="num">2</span>A CIR-modell becslése</h2>
<p>A CIR-modell feltételes eloszlása nem centrális χ² (3. fejezet), ezért a pontos maximum likelihood a Bessel-függvényt tartalmazó sűrűséggel számol. Egy egyszerű és gyakran elég jó módszer az Euler-diszkretizáció gyökkel súlyozott regressziója.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Euler-lépés</span>$$r_{t+\Delta} - r_t = (\alpha - \beta r_t)\Delta + \sigma\sqrt{r_t}\sqrt{\Delta}\,z$$<p>A hiba szórása $\sigma\sqrt{r_t\Delta}$: heteroszkedasztikus, a kamatszinttől függ.</p></div>
  <div class="fcard"><span class="flabel">Súlyozott regresszió</span>$$\frac{r_{t+\Delta} - r_t}{\sqrt{r_t}} = \alpha\frac{\Delta}{\sqrt{r_t}} - \beta\Delta\sqrt{r_t} + \sigma\sqrt{\Delta}\,z$$<p>$\sqrt{r_t}$-vel osztva a hiba szórása állandó: konstans nélküli OLS két magyarázó változóval.</p></div>
  <div class="fcard"><span class="flabel">Pontos ML</span>$$\ell = \sum_t\ln f_{\chi^2}\big(2\kappa\,r_{t+\Delta};\ 2\nu,\ 2\kappa r_te^{-\beta\Delta}\big) + \ln 2\kappa$$<p>Numerikus maximalizálás; a súlyozott OLS jó kezdőérték.</p></div>
</div>
<p>A becsült σ itt a $\sqrt{r}$-rel szorzott volatilitás paramétere: 4,5%-os kamatnál a $\sigma\sqrt{r}$ abszolút volatilitás a releváns, ezért a házi feladat CIR-paramétere (σ = 4,75%) egy Vasicek-σ = 1%-nak felel meg. A CKLS-típusú általánosítás ($\sigma r^\gamma$) a γ kitevőt is becsli; ha γ messze van 1/2-től, a CIR-modell szintfüggése nem illik az adatokhoz.</p>
</section>

<section class="sec" id="c-piac">
<h2><span class="num">3</span>Kockázatsemleges kalibráció swaptionárakhoz</h2>
<p>Az árazáshoz a $P^*$-paramétereket a piaci árakhoz illesztjük. A Hull–White-modellben (az illesztett Vasicek) az európai swaptionnek zárt képlete van, ezért a kalibráció gyors: minden (θ, σ) párra négy zárt képlet, és egy optimalizálás.</p>
<div class="deal" data-deal="coterm"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Jamshidian-felbontás</span>$$\Big(1 - \sum_ic_iP(T_0,T_i)\Big)^+ = \sum_ic_i\big(X_i - P(T_0,T_i)\big)^+$$<p>$c_i = K$, az utolsó $1 + K$; $X_i = P(T_0,T_i)|_{r = r^*}$, ahol $\sum c_iX_i = 1$.</p></div>
  <div class="fcard"><span class="flabel">Zérókupon-put (Hull–White)</span>$$\mathrm{ZBP} = X\,P(0,T_0)\,\Phi(-h + \sigma_p) - P(0,T_i)\,\Phi(-h)$$<p>$\sigma_p = \sigma\sqrt{\frac{1 - e^{-2\theta T_0}}{2\theta}}\,B(T_0,T_i)$, $h = \frac{1}{\sigma_p}\ln\frac{P(0,T_i)}{P(0,T_0)X} + \frac{\sigma_p}{2}$.</p></div>
  <div class="fcard"><span class="flabel">Piaci ár (Bachelier)</span>$$V^{\text{piac}} = A(0)\,\sigma_N\sqrt{T_0}\,\big(d\,\Phi(d) + \phi(d)\big), \quad d = \frac{S - K}{\sigma_N\sqrt{T_0}}$$<p>$A(0) = \sum P(0,T_k)$ az annuitás, S a határidős swapráta.</p></div>
</div>
<details class="derive"><summary>Miért bomlik fel a swaption zérókupon-opciók összegére?</summary>
<p><b>1. A payer swaption mint put.</b> $T_0$-ban a payer swap értéke $1 - \sum_ic_iP(T_0,T_i)$, ahol a fix láb egy K kupon fizető kötvény. A payer swaption tehát egy 1 kötési árú put erre a kupon kötvényre.</p>
<p><b>2. Egyfaktoros monotonitás.</b> Egyfaktoros modellben minden $P(T_0,T_i) = A_ie^{-B_ir(T_0)}$ szigorúan csökkenő r-ben, így a kupon kötvény ára is az. Létezik egy egyetlen $r^*$, amelynél a kötvény ára pontosan 1.</p>
<p><b>3. A felbontás.</b> Legyen $X_i = A_ie^{-B_ir^*}$; ekkor $\sum c_iX_i = 1$. Ha $r(T_0) \gt r^*$, minden $P(T_0,T_i) \lt X_i$, a put lehívódik, és $1 - \sum c_iP_i = \sum c_i(X_i - P_i)$, minden tag pozitív. Ha $r(T_0) \le r^*$, minden tag nempozitív, mindkét oldal 0. Így a kifizetés zérókupon-putok összege, és mindegyiknek zárt képlete van.</p>
<p><b>4. Korlát.</b> Ez csak egyfaktoros modellben működik; kétfaktoros modellben nincs egyetlen $r^*$, és közelítő (vagy numerikus) képlet kell.</p>
</details>
<div class="viz" id="viz-calib"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">4</span>A napi kalibráció egy kamatderivatív-desken</h2>
<ol class="steps">
  <li><span class="who">Piaci adatok</span><b>Görbék.</b> Reggel felépítik a diszkontgörbét (OIS, például €STR) és a projekciós görbét a jegyzett betéti, határidős és swapkamatokból.</li>
  <li><span class="who">Piaci adatok</span><b>Volatilitások.</b> A brókerek és az elszámolóházak swaption-mátrixából (lehívás × swaphossz, normális volatilitásban) kiválasztják a termékhez illő kalibráló eszközöket: bermudai swaptionhöz a coterminal sort.</li>
  <li><span class="who">Kvant</span><b>θ rögzítése.</b> A visszahúzást nem kalibrálják naponta, mert a profil-célfüggvény lapos (lásd fent): egy desk-szintű, történeti vagy korrelációs termékekből becsült értéket használnak, és ritkán módosítják.</li>
  <li><span class="who">Árazó rendszer</span><b>σ illesztése.</b> Időfüggő σ(t)-t bootstrapolnak: az első lehívásig tartó σ-t az első swaptionhöz, a következőt a másodikhoz, és így tovább, így minden kalibráló ár pontosan visszajön.</li>
  <li><span class="who">Kockázatkezelés</span><b>Ellenőrzés.</b> Figyelik a kalibrált paraméterek napi változását és a kalibrációs hibát; ha egy ár nem illeszthető, az piaci adathibát vagy a modell határát jelzi. A független árellenőrzés (IPV) a havi zárásnál a modell- és a piaci árakat veti össze.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">5</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Az idősorból becsült paraméterekkel árazunk.</b><p class="ok">✓ Árazáshoz $P^*$-paraméterek kellenek, amelyek a piaci árakból jönnek. A valós sodrás a kockázat piaci árával eltér; csak σ közös.</p></div>
  <div class="bad"><b>✗ A regressziós $\hat b$ közvetlenül a visszahúzási sebesség.</b><p class="ok">✓ $b = e^{-\theta\Delta}$, tehát $\hat\theta = -\ln\hat b/\Delta$; havi adatnál ez a b-ben lévő hibát 12-szeresére nagyítja.</p></div>
  <div class="bad"><b>✗ A reziduumok szórása maga σ.</b><p class="ok">✓ $\hat s = \sigma\sqrt{(1 - e^{-2\theta\Delta})/(2\theta)}$; kis Δ-nál $\approx \sigma\sqrt{\Delta}$, ezért évesíteni kell.</p></div>
  <div class="bad"><b>✗ A kalibráció akkor jó, ha a hiba nulla.</b><p class="ok">✓ Kevés paraméterrel nem nulla; a fontos, hogy a releváns eszközök (coterminal swaptionök) jól illeszkedjenek, és a paraméterek stabilak legyenek napról napra.</p></div>
  <div class="bad"><b>✗ θ-t is mindig szabadon kalibráljuk.</b><p class="ok">✓ A profil-célfüggvény θ-ban lapos: sok θ ugyanolyan jól illeszt (a hozzá tartozó σ-val). Szabad θ instabil paramétereket és ugráló fedezeti arányokat ad.</p></div>
  <div class="bad"><b>✗ A CIR-t ugyanazzal a sima OLS-sel becsüljük, mint a Vasiceket.</b><p class="ok">✓ A hiba szórása ezzel arányos: $\sigma\sqrt{r}$, ezért $\sqrt{r_t}$-vel súlyozott regresszió (vagy pontos ML) kell.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">6</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Hogyan becsülöd a Vasicek-modell paramétereit havi kamatadatokból?</summary>
<div class="ans">$r_{t+1} = a + br_t + \varepsilon$ OLS; $\hat\theta = -12\ln\hat b$, $\hat k = \hat a\hat\theta/(1 - \hat b)$, $\hat\sigma = \hat s\sqrt{2\hat\theta/(1 - \hat b^2)}$. Ez a feltételes ML-becslés.</div></details>
<details><summary>Miért pontatlan a θ becslése, és milyen irányba torzít?</summary>
<div class="ans">A visszahúzás a hosszú távú viselkedésben látszik, a szórása kb. $\sqrt{(1 - b^2)/n}/(b\Delta)$. A $\hat b$ lefelé torzít ($\approx -(1 + 3b)/n$), ezért $\hat\theta$ felfelé.</div></details>
<details><summary>Hogyan becsülöd a CIR-modellt egyszerűen?</summary>
<div class="ans">Az Euler-lépést $\sqrt{r_t}$-vel osztva: $(r_{t+\Delta} - r_t)/\sqrt{r_t} = \alpha\Delta/\sqrt{r_t} - \beta\Delta\sqrt{r_t} + \sigma\sqrt{\Delta}z$, konstans nélküli OLS.</div></details>
<details><summary>Mi a Jamshidian-felbontás, és miért működik?</summary>
<div class="ans">Egyfaktoros modellben a kupon kötvény ára monoton r-ben, ezért van egy $r^*$, és a kupon kötvény putja a $X_i = P_i(r^*)$ kötési árú zérókupon-putok összege.</div></details>
<details><summary>Milyen eszközökhöz kalibrálod a bermudai swaption modelljét?</summary>
<div class="ans">A coterminal európai swaptionökhöz (2×5, 3×4, 4×3, 5×2), mert ezek a bermudai lehetséges lehívásai.</div></details>
<details><summary>Mi a különbség a P és a $P^*$ szerinti paraméterek között?</summary>
<div class="ans">σ azonos, a sodrás a kockázat piaci árával tér el: Vasiceknél $k^* = k - \lambda\sigma$. P-t idősorból becsüljük, $P^*$-ot piaci árakból kalibráljuk.</div></details>
</div>
</section>
`;

  // ---------- 1. OLS-becslés szimulált adatokon ----------
  function vizOLS(root) {
    const f = frame(root, 'Vasicek-paraméterek becslése havi adatokból', 'Szimulálunk egy havi kamatidősort a választott „igazi” paraméterekkel, és OLS-sel becsüljük. Bal oldalon az r(t+1) – r(t) pontfelhő a becsült egyenessel és a 45°-os vonallal (a két vonal különbsége a visszahúzás). Jobb oldalon 400 független minta θ-becsléseinek hisztogramja: ennyire szóródik a becslés ugyanennyi adatból. A narancs vonal az igazi θ.');
    const sTh = slider(f.ctr, { label: 'igazi θ', min: 0.02, max: 1, step: 0.01, value: 0.15, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'igazi σ', min: 0.002, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    const sM = slider(f.ctr, { label: 'hosszú távú átlag k/θ', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const sY = slider(f.ctr, { label: 'adatok hossza (év)', min: 3, max: 50, step: 1, value: 15, format: n0 }, upd);
    let seed = 1; actionButton(f, 'Új minta', () => { seed++; upd(); });
    const [Lp, Rp] = twin(f);
    const D = 1 / 12;
    function sim(g, th, s, mu, n) { const b = Math.exp(-th * D), a = mu * (1 - b), sd = Math.sqrt(s * s / (2 * th) * (1 - b * b)); const r = [mu + s / Math.sqrt(2 * th) * normal(g)]; for (let i = 0; i < n; i++) r.push(a + b * r[i] + sd * normal(g)); return r; }
    function ols(r) { const n = r.length - 1; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sx += r[i]; sy += r[i + 1]; sxx += r[i] * r[i]; sxy += r[i] * r[i + 1]; }
      const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n; let ss = 0; for (let i = 0; i < n; i++) ss += (r[i + 1] - a - b * r[i]) ** 2; return { a, b, s: Math.sqrt(ss / n), n, mx: sx / n }; }
    function upd() {
      const th = sTh.value, s = sS.value, mu = sM.value, n = sY.value * 12, g = rng(5 + seed * 101);
      const r = sim(g, th, s, mu, n), e = ols(r), thH = e.b > 0 && e.b < 1 ? -Math.log(e.b) / D : NaN, kH = e.a * thH / (1 - e.b), sH = e.s * Math.sqrt(2 * thH / (1 - e.b * e.b));
      const pts = []; for (let i = 0; i < n; i++) pts.push([r[i], r[i + 1]]);
      const lo = Math.min(...r), hi = Math.max(...r), pad = (hi - lo) * 0.08 + 0.001;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [lo - pad, hi + pad], label: 'r(t)', format: p1, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'r(t + 1 hónap)', format: p1 },
        legend: [{ label: 'havi pontpárok', color: C1 }, { label: 'OLS-egyenes', color: C4 }, { label: '45° (nincs visszahúzás)', color: MUTED }],
        series: [{ type: 'line', data: [[lo - pad, lo - pad], [hi + pad, hi + pad]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'points', data: pts, color: fade(C1, 55), r: 2.5 },
          { type: 'line', data: [[lo - pad, e.a + e.b * (lo - pad)], [hi + pad, e.a + e.b * (hi + pad)]], color: C4, width: 2.4, hover: false }],
        tooltip: q => `${p2(q[0])} → ${p2(q[1])}` });
      const g2 = rng(77 + seed * 13), ths = []; let neg = 0;
      for (let m = 0; m < 400; m++) { const rr = sim(g2, th, s, mu, n), ee = ols(rr); if (ee.b > 0 && ee.b < 1) ths.push(-Math.log(ee.b) / D); else neg++; }
      const xmax = Math.max(th * 4, 0.3), nb = 30, w = xmax / nb, cnt = new Array(nb).fill(0); let over = 0; ths.forEach(v => { const b = Math.floor(v / w); if (b < nb) cnt[b]++; else over++; });
      const srt = ths.slice().sort((u, v) => u - v), med = srt[Math.floor(srt.length / 2)] || NaN, mean = ths.reduce((u, v) => u + v, 0) / Math.max(ths.length, 1), sdT = Math.sqrt(ths.reduce((u, v) => u + (v - mean) ** 2, 0) / Math.max(ths.length - 1, 1)), ym = Math.max(...cnt) * 1.15 + 1;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, xmax], label: 'becsült θ (400 mintából)', format: n2, ticks: 5 }, y: { domain: [0, ym], label: 'gyakoriság', format: n0 },
        legend: [{ label: 'becsült θ-k', color: C3 }, { label: 'igazi θ', color: C4 }, { label: 'medián', color: C2 }],
        series: cnt.map((c, i) => ({ type: 'segment', from: [(i + 0.5) * w, 0], to: [(i + 0.5) * w, c], color: fade(C3, 75), width: 7 })).concat([{ type: 'vline', value: th, color: C4, dash: '4 3' }, { type: 'vline', value: Math.min(med, xmax), color: C2, dash: '2 3' }]),
        tooltip: q => `θ ≈ ${n2(q[0])}` });
      f.out.innerHTML = `<span>becsült θ = <b>${isNaN(thH) ? 'nincs (b ≥ 1)' : n3(thH)}</b> (igazi ${n2(th)})</span><span>becsült σ = <b>${isNaN(sH) ? '–' : p2(sH)}</b> (igazi ${p2(s)})</span><span>400 becslés: medián <b>${n3(med)}</b>, átlag <b>${n3(mean)}</b>, szórás <b>${n3(sdT)}</b></span><span>becsült b ≥ 1: <b>${neg}/400</b>${over ? `; ${n2(xmax)} fölött: ${over}` : ''}</span>`;
      const b = Math.exp(-th * D), sdb = Math.sqrt((1 - b * b) / n);
      explain(f.calc, null, [
        [`A regresszió ${n} havi pontpárra (az OLS-képletek: \\(\\hat b = \\mathrm{Cov}(r_t, r_{t+1})/\\mathrm{Var}(r_t)\\), \\(\\hat a = \\bar r_{+} - \\hat b\\,\\bar r\\)):`, String.raw`\hat b = ${F(e.b, 5)}, \qquad \hat a = ${F(e.a, 6)}, \qquad \hat s = ${F(e.s, 6)}`],
        ['A paraméterek visszaszámolása (Δ = 1/12):', isNaN(thH) ? String.raw`\hat b = ${F(e.b, 5)} \ge 1 \;\Rightarrow\; \hat\theta = -12\ln\hat b \le 0:\ \text{a minta nem mutat visszahúzást}` : String.raw`\hat\theta = -12\ln ${F(e.b, 5)} = ${F(thH, 4)}, \quad \hat k = \frac{${F(e.a, 6)}\cdot ${F(thH, 4)}}{1 - ${F(e.b, 5)}} = ${F(kH, 5)}, \quad \hat\sigma = ${F(e.s, 6)}\sqrt{\frac{2\cdot ${F(thH, 4)}}{1 - ${F(e.b, 5)}^2}} = ${pTex(sH, 3)}`],
        ['Mennyire pontos? Az igazi b és a becsült b közelítő szórása, majd ugyanez θ-ra átszámolva:', String.raw`b = e^{-${F(th, 2)}/12} = ${F(b, 5)}, \quad \mathrm{sd}(\hat b) \approx \sqrt{\frac{1 - b^2}{${n}}} = ${F(sdb, 5)}, \quad \mathrm{sd}(\hat\theta) \approx \frac{${F(sdb, 5)}}{${F(b, 4)}/12} = ${F(sdb / (b * D), 3)}`],
        [`A szimuláció ezt megerősíti: 400 mintán a becsült θ mediánja ${n3(med)}, átlaga ${n3(mean)} (igazi ${n2(th)}, a torzítás felfelé mutat), szórása ${n3(sdT)}. A becsült σ ezzel szemben néhány százalékon belül pontos: a rövid távú mozgásokból jól látszik.`, String.raw`\frac{\mathrm{sd}(\hat\theta)}{\theta} \approx ${F(sdT / th * 100, 0)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 2. Kalibráció swaptionárakhoz ----------
  function vizCalib(root) {
    const f = frame(root, 'Hull–White-kalibráció a coterminal swaptionökhöz', 'A négy kalibráló swaption piaci normális volatilitása (kék, szemléltető számok) és a modellé (narancs) a csúszkák θ, σ értékével. A „Kalibrálás” gomb megkeresi a legjobb (θ, σ) párt. Jobb oldalon a profil-célfüggvény: minden θ-hoz a legjobb σ melletti négyzetes hiba. Ahol lapos, ott θ rosszul határozható meg. Alul a kalibrált paraméterekkel újraárazott bermudai swaption (5. fejezet fája).');
    const sTh = slider(f.ctr, { label: 'θ', min: 0.01, max: 0.6, step: 0.01, value: 0.09, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.02, step: 0.0001, value: 0.01, format: p2 }, upd);
    actionButton(f, 'Kalibrálás (legkisebb négyzetek)', () => { sTh.value = BEST[0]; sS.value = BEST[1]; upd(); });
    const [Lp, Rp] = twin(f);
    function upd() {
      const th = sTh.value, s = sS.value, mod = EXP.map(T0 => hwSwaption(th, s, T0)), iv = mod.map((m, i) => implN(EXP[i], K0, m.v));
      const all = MKT.concat(iv).map(v => v * 1e4), ymax = Math.max(...all) * 1.2;
      const lbl = v => ({ 0: '2×5', 2: '3×4', 4: '4×3', 6: '5×2' })[Math.round(v)] || '';
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 7], label: 'swaption (lehívás × swaphossz)', format: lbl, ticks: 4 }, y: { domain: [0, ymax], label: 'normális volatilitás (bp)', format: n0 },
        legend: [{ label: 'piac', color: C1 }, { label: 'modell', color: C4 }],
        series: MKT.map((v, i) => ({ type: 'segment', from: [2 * i - 0.35, 0], to: [2 * i - 0.35, v * 1e4], color: C1, width: 22 })).concat(iv.map((v, i) => ({ type: 'segment', from: [2 * i + 0.35, 0], to: [2 * i + 0.35, v * 1e4], color: C4, width: 22 })),
          [{ type: 'points', data: MKT.map((v, i) => [2 * i - 0.35, v * 1e4]), color: C1, r: 0.1 }, { type: 'points', data: iv.map((v, i) => [2 * i + 0.35, v * 1e4]), color: C4, r: 0.1 }]),
        tooltip: q => `${n1(q[1])} bp` });
      const prof = PROFILE.map(q => [q[0], q[2]]), cur = sse(th, s), pmax = Math.max(...prof.map(q => q[1]), cur) * 1.1;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 0.6], label: 'θ', format: n1, ticks: 6 }, y: { domain: [0, pmax], label: 'négyzetes hiba (bp²)', format: n0 },
        legend: [{ label: 'profil: min σ-ban', color: C3 }, { label: 'optimum', color: C4 }, { label: 'csúszkák', color: C2 }],
        series: [{ type: 'line', data: prof, color: C3, width: 2.4 }, { type: 'points', data: [[BEST[0], BEST[2]]], color: C4, r: 6 }, { type: 'points', data: [[th, cur]], color: C2, r: 5 }],
        tooltip: q => `θ = ${n2(q[0])}: ${n3(q[1])} bp²` });
      const tr = bermTree(th, s);
      f.out.innerHTML = `<span>hiba: <b>${n3(cur)} bp²</b></span><span>optimum: θ = <b>${n2(BEST[0])}</b>, σ = <b>${p3(BEST[1])}</b></span><span>bermudai ár (fa): <b>${n6(tr.berm)}</b></span><span>házi feladat paramétereivel: <b>${n6(BASE.berm)}</b></span>`;
      const m0 = mod[0], si = swapInfo(2), pt = m0.parts[0];
      explain(f.calc, null, [
        ['A 2×5 swaption piaci ára a Bachelier-képletből (annuitás, határidős swapráta, szemléltető 82 bp volatilitás):', String.raw`A(0) = \sum_{k=3}^{7}P(0,k) = ${F(si.A, 4)}, \quad S = \frac{P(0,2) - P(0,7)}{A(0)} = ${pTex(si.S, 3)}, \quad V^{\text{piac}} = ${F(MKTP[0], 6)}`],
        ['A modellár Jamshidian-felbontással: először a kritikus kamat, ahol a kupon kötvény pontosan 1-et ér:', String.raw`\sum_ic_i\,A(2,T_i)e^{-B(2,T_i)\,r^*} = 1 \;\Rightarrow\; r^* = ${pTex(m0.rs, 3)}`],
        ['Utána öt zérókupon-put; az első (3 éves lejárat) részletesen:', String.raw`X_1 = ${F(pt.X, 5)},\; \sigma_p = ${F(pt.sp, 5)},\; h = ${F(pt.h, 4)} \;\Rightarrow\; \mathrm{ZBP} = ${F(pt.zbp, 6)}; \quad V^{\text{modell}} = \sum_ic_i\mathrm{ZBP}_i = ${F(m0.v, 6)}`],
        [`A modellárat implikált volatilitásra váltjuk (${n1(iv[0] * 1e4)} bp), és a négy swaption hibájának négyzetösszegét minimalizáljuk (az árakat bázispontban mérve). A profil szerint a θ-irány lapos: a θ = 0,05 és 0,3 közötti értékek hibája ${n3(Math.min(...PROFILE.filter(q => q[0] >= 0.05 && q[0] <= 0.3).map(q => q[2])))} és ${n3(Math.max(...PROFILE.filter(q => q[0] >= 0.05 && q[0] <= 0.3).map(q => q[2])))} bp² között van. A kalibrált paraméterekkel a fa ára:`, String.raw`V^{\text{berm}}(\hat\theta = ${F(BEST[0], 2)},\ \hat\sigma = ${pTex(BEST[1], 3)}) = ${F(CAL.berm, 6)}, \qquad V^{\text{eur}} = ${F(CAL.eur, 6)}`],
      ]);
    }
    upd();
  }

  KT.topics['kamat/kalibracio'] = {
    glossary: {
      defs: {
        th: ['θ', 'Visszahúzási sebesség.'], sig: ['σ', 'Volatilitás-paraméter.'], k: ['k', 'A Vasicek-sodrás konstans tagja.'], a: ['a', 'Az AR(1) regresszió konstansa: (k/θ)(1 − e^{−θΔ}).'], b: ['b', 'Az AR(1) együttható: e^{−θΔ}.'], s: ['s', 'A regressziós hiba szórása.'],
        eps: ['ε', 'Regressziós hiba (normális).'], Dl: ['Δ', 'Mintavételi időköz (havi adatnál 1/12).'], al: ['α', 'A CIR-sodrás konstans tagja.'], be: ['β', 'A CIR visszahúzási sebessége.'], kap: ['κ', 'A nem centrális χ²-eloszlás skálázója.'], nu: ['ν', 'Feller-arány: 2α/σ².'],
        X: ['X_i', 'A Jamshidian-felbontás kötési árai: P(T₀, T_i) az r* kritikus kamatnál.'], rs: ['r*', 'Kritikus kamat: ahol a kupon kötvény ára pontosan 1.'], sp: ['σ_p', 'A zérókupon-kötvény log-árának szórása a lehívásig.'], Phi: ['Φ', 'Standard normális eloszlásfüggvény.'], ph: ['φ', 'Standard normális sűrűség.'],
        A0: ['A(0)', 'Annuitás: a fix kifizetési napok diszkontfaktorainak összege.'], S: ['S', 'Határidős swapráta.'], sN: ['σ_N', 'Normális (Bachelier-) implikált volatilitás.'], c: ['c_i', 'A kupon kötvény kifizetései: K, az utolsó 1 + K.'], lam: ['λ', 'A kockázat piaci ára.'], P: ['P(t, T)', 'Zérókupon-kötvény ára.'],
      },
      symbols: [
        [String.raw`\\hat\\theta|\\theta(?![A-Za-z])`, 'th'], [String.raw`\\hat\\sigma|\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\hat k|(?<![A-Za-z\\{_])k(?![A-Za-z_^*])`, 'k'], [String.raw`\\hat a`, 'a'], [String.raw`\\hat b`, 'b'], [String.raw`\\hat s`, 's'],
        [String.raw`\\varepsilon(?![A-Za-z])`, 'eps'], [String.raw`\\Delta(?![A-Za-z])`, 'Dl'], [String.raw`\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\beta(?![A-Za-z])`, 'be'], [String.raw`\\kappa(?![A-Za-z])`, 'kap'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`(?<![A-Za-z\\{_])X_(?:i|1)`, 'X'], [String.raw`r\^\*`, 'rs'], [String.raw`\\sigma_p`, 'sp'], [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`\\phi(?![A-Za-z])`, 'ph'],
        [String.raw`(?<![A-Za-z\\{_])A\(0\)`, 'A0'], [String.raw`\\sigma_N`, 'sN'], [String.raw`(?<![A-Za-z\\{_])c_i`, 'c'], [String.raw`\\lambda(?![A-Za-z])`, 'lam'], [String.raw`(?<![A-Za-z\\{_])P\((?:0|t|T_0),\s*(?:T_?[0-9i]?|[0-9]|k)\)`, 'P'],
      ],
      terms: [
        ['kalibráció', 'Kalibráció', 'A paraméterek megválasztása, hogy a modell megfigyelt árakat vagy adatokat visszaadjon.'], ['AR(1)', 'AR(1) folyamat', 'y_{t+1} = a + b y_t + ε: elsőrendű autoregresszív folyamat.'], ['OLS', 'Legkisebb négyzetek (OLS)', 'A hibák négyzetösszegét minimalizáló regresszió.'],
        ['maximum likelihood', 'Maximum likelihood', 'Azt a paramétert választja, amely mellett a megfigyelt adat a legvalószínűbb.'], ['torzít', 'Torzítás', 'A becslő várható értéke eltér a valódi paramétertől.'], ['implikált volatilitás', 'Implikált volatilitás', 'A volatilitás, amelyet a szabványos képletbe írva a piaci árat kapjuk.'],
        ['Bachelier', 'Bachelier-képlet', 'Opcióár normális (abszolút) volatilitással.'], ['Jamshidian', 'Jamshidian-felbontás', 'Egyfaktoros modellben a kupon kötvény opciója zérókupon-opciók összege.'], ['coterminal', 'Coterminal swaptionök', 'Azonos végső lejáratú swaptionök.'],
        ['identifik', 'Identifikálhatóság', 'Egy paraméter akkor határozható meg jól, ha más értéke érezhetően rosszabb illeszkedést ad.'], ['profil-célfüggvény', 'Profil-célfüggvény', 'Egy paraméter függvényében a többi paraméter szerint minimalizált célfüggvény.'], ['annuitás', 'Annuitás', 'A fix láb kifizetési napjainak diszkontfaktor-összege.'],
        ['swaption-mátrix', 'Swaption-mátrix', 'A piacon jegyzett swaption-volatilitások táblázata lehívás és swaphossz szerint.'], ['heteroszkedaszt', 'Heteroszkedaszticitás', 'A hiba szórása megfigyelésenként más (itt a kamatszinttől függ).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizOLS(c.querySelector('#viz-ols')); vizCalib(c.querySelector('#viz-calib'));
      wireJumps(c);
    },
  };
})();
