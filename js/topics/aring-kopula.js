/* Áringadozások · 5. fejezet: Kopulák és vine kopulák. Sklar tétele, a peremek és a függés szétválasztása,
   kopulacsaládok (Gauss, t, Clayton, Gumbel) azonos Kendall-τ mellett, rangkorrelációk, farokfüggés, illesztés
   pszeudo-megfigyelésekkel és illeszkedésvizsgálat a K-függvénnyel, a modellválasztás hatása a kockázatra
   (CDO és a Gauss-kopula), valamint páros kopulákból épített vine-szerkezetek.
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

  // ---------- numerika: t-eloszlás, mintavételezők, kopulasűrűségek ----------
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cc of c) s += cc / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break; }
    return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  function tCdf(x, nu) { const p = 0.5 * ibeta(nu / (nu + x * x), nu / 2, 0.5); return x > 0 ? 1 - p : p; }
  const tPdfLog = (x, nu) => lgamma((nu + 1) / 2) - lgamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - (nu + 1) / 2 * Math.log(1 + x * x / nu);
  function tInv(p, nu) { let x = normInv(p); for (let it = 0; it < 30; it++) { const d = (tCdf(x, nu) - p) / Math.exp(tPdfLog(x, nu)); x -= Math.max(-2, Math.min(2, d)); if (Math.abs(d) < 1e-10) break; } return x; }
  function gammaSample(g, a) { if (a < 1) { const u = Math.max(g(), 1e-300); return gammaSample(g, a + 1) * Math.pow(u, 1 / a); }
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
  const clampU = u => Math.min(1 - 1e-12, Math.max(1e-12, u));
  // Kendall-τ ↔ paraméter
  const FAM = {
    gauss: { name: 'Gauss', par: tau => Math.sin(Math.PI * tau / 2) },
    t: { name: 't', par: tau => Math.sin(Math.PI * tau / 2) },
    clayton: { name: 'Clayton', par: tau => 2 * tau / (1 - tau) },
    gumbel: { name: 'Gumbel', par: tau => 1 / (1 - tau) },
  };
  // egy kopulapár mintavétele (u, v)
  function sampler(fam, th, nu) {
    if (fam === 'gauss') { const s = Math.sqrt(1 - th * th); return g => { const z1 = normal(g), z2 = th * z1 + s * normal(g); return [normCdf(z1), normCdf(z2)]; }; }
    if (fam === 't') { const s = Math.sqrt(1 - th * th); return g => { const z1 = normal(g), z2 = th * z1 + s * normal(g), w = Math.sqrt(2 * gammaSample(g, nu / 2) / nu); return [tCdf(z1 / w, nu), tCdf(z2 / w, nu)]; }; }
    if (fam === 'clayton') return g => { const u = clampU(g()), w = clampU(g()); if (th < 1e-6) return [u, w]; return [u, Math.pow(Math.pow(u, -th) * (Math.pow(w, -th / (1 + th)) - 1) + 1, -1 / th)]; };
    // Gumbel: Marshall–Olkin, pozitív stabilis keverőváltozóval (Kanter-előállítás)
    return g => { const a = 1 / th, U = Math.PI * clampU(g()), E = -Math.log(clampU(g()));
      const S = Math.sin(a * U) / Math.pow(Math.sin(U), 1 / a) * Math.pow(Math.sin((1 - a) * U) / E, (1 - a) / a);
      const e1 = -Math.log(clampU(g())), e2 = -Math.log(clampU(g())); return [Math.exp(-Math.pow(e1 / S, a)), Math.exp(-Math.pow(e2 / S, a))]; };
  }
  // log-sűrűségek (u, v ∈ (0, 1)); a t-hez és a Gausshoz az előre kiszámolt kvantiliseket (x, y) is elfogadja
  function logc(fam, th, nu, u, v, x, y) {
    if (fam === 'gauss') { const r = th, q = 1 - r * r; return -0.5 * Math.log(q) - (r * r * (x * x + y * y) - 2 * r * x * y) / (2 * q); }
    if (fam === 't') { const r = th, q = 1 - r * r; return lgamma((nu + 2) / 2) - lgamma(nu / 2) - Math.log(nu * Math.PI) - 0.5 * Math.log(q) - (nu + 2) / 2 * Math.log(1 + (x * x - 2 * r * x * y + y * y) / (nu * q)) - tPdfLog(x, nu) - tPdfLog(y, nu); }
    if (fam === 'clayton') { const t = th; return Math.log(1 + t) - (1 + t) * (Math.log(u) + Math.log(v)) - (2 + 1 / t) * Math.log(Math.pow(u, -t) + Math.pow(v, -t) - 1); }
    const t = th, a = -Math.log(u), b = -Math.log(v), A = Math.pow(a, t) + Math.pow(b, t), A1 = Math.pow(A, 1 / t);
    return -A1 + a + b + (t - 1) * (Math.log(a) + Math.log(b)) + (1 / t - 2) * Math.log(A) + Math.log(A1 + t - 1);
  }
  // Kendall-τ (O(n²)) és Spearman-ρ
  function kendall(x, y) { const n = x.length; let c = 0, d = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = (x[i] - x[j]) * (y[i] - y[j]); if (s > 0) c++; else if (s < 0) d++; } return { tau: (c - d) / (n * (n - 1) / 2), c, d }; }
  function ranks(a) { const idx = a.map((v, i) => i).sort((i, j) => a[i] - a[j]), r = new Array(a.length); idx.forEach((i, k) => r[i] = k + 1); return r; }
  function pearson(x, y) { const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < x.length; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; } return sxy / Math.sqrt(sxx * syy); }
  const spearman = (x, y) => pearson(ranks(x), ranks(y));
  const pseudo = a => { const r = ranks(a), n = a.length; return r.map(k => k / (n + 1)); };
  function golden(fn, a, b, it = 60) { const gr = (Math.sqrt(5) - 1) / 2; let c = b - gr * (b - a), d = a + gr * (b - a), fc = fn(c), fd = fn(d);
    for (let k = 0; k < it; k++) { if (fc > fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = fn(c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = fn(d); } } return (a + b) / 2; }

  const DEALS = {
    cdo: { w: 960, h: 360, aria: 'Szintetikus CDO szereplői',
      nodes: { B: party(150, 80, 'Bank (szponzor)', 'hitelportfólió a mérlegben', 'me', 220), R: party(150, 270, 'Referencia-portfólió', '100 vállalati hitel, 1 Mrd €', 'bank', 230), V: party(480, 80, 'SPV', 'különcélú társaság', 'cp', 200),
        S: party(820, 50, 'Szenior tranche', 'veszteség 15–100% között', 'mkt', 230), M: party(820, 170, 'Mezzanine tranche', 'veszteség 3–15% között', 'mkt', 230), E: party(820, 290, 'Equity tranche', 'első 3% veszteség', 'mkt', 230) },
      edges: [{ from: 'B', to: 'V', label: 'CDS-díj a portfólió hitelkockázatáért', color: 'c2', lane: -1 }, { from: 'V', to: 'B', label: 'a csődveszteségek térítése', color: 'c4', lane: -1, dash: '5 4' },
        { from: 'B', to: 'R', label: 'a hitelek a bank mérlegében maradnak', color: 'muted', lane: 0, dash: '3 3' },
        { from: 'V', to: 'S', label: 'alacsony felár (AAA)', color: 'c1', lane: 0 }, { from: 'V', to: 'M', label: 'közepes felár', color: 'c1', lane: 0 }, { from: 'V', to: 'E', label: 'magas felár', color: 'c1', lane: 0 }],
      caption: 'Egy szintetikus CDO a hitelportfólió csődkockázatát szeletekben (tranche-okban) adja tovább. A bank díjat fizet, és cserébe az SPV megtéríti a portfólió csődveszteségeit. A veszteség először az equity tranche-ot éri (az első 3%), ha ez elfogyott, a mezzanine-t, végül a szeniort. Hogy egy tranche mennyit ér, azon múlik, mennyire jönnek együtt a csődök: ezt a csődidők kopulája írja le. A számok szemléltetők.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Áringadozások · 5. fejezet</p>
  <h1>Kopulák: a függés önálló leírása</h1>
  <p class="hero-lead">Egy portfólió kockázata nemcsak az egyes eszközök eloszlásán múlik, hanem azon is, hogyan mozognak együtt, különösen a rossz napokon. A korreláció ezt csak egyetlen számmal és csak lineáris értelemben méri. A kopula a teljes függési szerkezetet leírja, a peremeloszlásoktól elválasztva: a peremeket (az egyes hozamok eloszlását) és az együttmozgást külön lehet modellezni és becsülni. Ebben a fejezetben a kopulák elméletét, a fontos családokat, a függési mutatókat, az illesztést és a magas dimenziós vine-szerkezeteket nézzük meg.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{F(x_1, \dots, x_d) = C\big(F_1(x_1), \dots, F_d(x_d)\big)} \qquad \htmlClass{c-prem}{f(x_1, \dots, x_d) = c\big(F_1(x_1), \dots, F_d(x_d)\big)\prod_{i=1}^df_i(x_i)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>Sklar tétele: együttes eloszlás = kopula a peremeloszlásokon</span><span><i class="c-prem-bg"></i>sűrűségre: kopulasűrűség × peremsűrűségek</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-sklar"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="40" y="6" width="52" height="52" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 58 C 20 58, 24 10, 32 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>1. Sklar tétele</b><span>peremek és függés</span></a></li>
    <li><a href="#c-csalad"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="40" r="3" fill="var(--hero-accent)"/><circle cx="40" cy="30" r="3" fill="var(--hero-accent)"/><circle cx="20" cy="50" r="3" fill="var(--hero-accent)"/><circle cx="16" cy="54" r="3" fill="var(--hero-accent)"/><circle cx="80" cy="20" r="3" fill="currentColor" opacity=".6"/><circle cx="100" cy="12" r="3" fill="currentColor" opacity=".6"/><circle cx="70" cy="44" r="3" fill="currentColor" opacity=".6"/></svg><b>2. Családok</b><span>Gauss, t, Clayton, Gumbel</span></a></li>
    <li><a href="#c-mertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 56 C 60 56, 80 40, 110 8" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>3. Függési mutatók</b><span>τ, ρ, farokfüggés</span></a></li>
    <li><a href="#c-illesztes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 20, 70 16, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 L30 34 L50 30 L70 20 L90 16 L110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".6" stroke-dasharray="4 3"/></svg><b>4. Illesztés</b><span>pszeudo-likelihood, K-függvény</span></a></li>
    <li><a href="#c-kockazat"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="40" width="20" height="18" fill="currentColor" opacity=".5"/><rect x="44" y="28" width="20" height="30" fill="var(--hero-accent)"/><rect x="74" y="16" width="20" height="42" fill="var(--hero-accent)"/></svg><b>5. Kockázat</b><span>CDO, közös összeomlás</span></a></li>
    <li><a href="#c-vine"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="20" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="20" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="20" r="6" fill="var(--hero-accent)"/><path d="M26 20 H 54 M66 20 H 94" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="48" r="5" fill="currentColor" opacity=".6"/><circle cx="80" cy="48" r="5" fill="currentColor" opacity=".6"/><path d="M45 48 H 75" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>6. Vine kopulák</b><span>páros építőelemek</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-sklar">Sklar tétele</a><a href="#c-csalad">Családok</a><a href="#c-mertek">Függési mutatók</a><a href="#c-illesztes">Illesztés</a><a href="#c-kockazat">Kockázat és CDO</a><a href="#c-vine">Vine kopulák</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A kétdimenziós extrémérték-eloszlások és a Pickands-függvény az <a href="#/aring/evt">extrémérték-elmélet</a> fejezetben, a vad bootstrap a <a href="#/aring/bootstrap">bootstrap</a> fejezetben, a VaR és a CVaR a <a href="#/aring/varcvar">VaR és CVaR</a> fejezetben van.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Együttes és peremeloszlás</b><i>joint, marginal distribution</i><p>Az együttes eloszlásfüggvény $F(x_1, \dots, x_d) = P(X_1 \le x_1, \dots, X_d \le x_d)$ mindent leír a változókról. Az egyes változók saját eloszlásai ($F_1, \dots, F_d$) a peremeloszlások. A peremekből az együttes eloszlás nem rakható össze: hiányzik a függés.</p></div>
  <div><b>Valószínűségi integráltranszformáció</b><i>probability integral transform</i><p>Ha X folytonos, F eloszlásfüggvénnyel, akkor $U = F(X)$ egyenletes eloszlású [0, 1]-en. Fordítva, $F^{-1}(U)$ eloszlása F. Így bármely folytonos változó „egyenletessé” alakítható, és vissza.</p></div>
  <div><b>Kopula</b><i>copula</i><p>Olyan többdimenziós eloszlásfüggvény a $[0, 1]^d$ egységkockán, amelynek minden pereme egyenletes. A latin „copula” kapcsolót jelent: a kopula kapcsolja össze a peremeket az együttes eloszlássá.</p></div>
  <div><b>Pszeudo-megfigyelés</b><i>pseudo-observation</i><p>A peremeloszlás helyett a rangokkal transzformált adat: $\hat U_i = \mathrm{rang}(X_i)/(n + 1)$. Ez nem pontosan egyenletes és nem is független, de a kopula becsléséhez a gyakorlatban ezt használjuk.</p></div>
  <div><b>Rangkorreláció</b><i>rank correlation</i><p>Olyan függési mutató, amely csak a megfigyelések sorrendjétől függ (Kendall-τ, Spearman-ρ). Monoton transzformációra nem változik, ezért csak a kopulától függ, a peremektől nem.</p></div>
  <div><b>Farokfüggés</b><i>tail dependence</i><p>Annak a határvalószínűsége, hogy az egyik változó szélsőséges, ha a másik az: $\chi = \lim_{u\to1}P(V \gt u \mid U \gt u)$. Pénzügyben a közös összeomlás valószínűségét méri.</p></div>
  <div><b>Elliptikus eloszlás</b><i>elliptical distribution</i><p>Olyan eloszlás, amelynek sűrűsége ellipszis (ellipszoid) alakú szintvonalakon állandó; ilyen a többdimenziós normális és t. A belőlük származó kopulák radiálisan szimmetrikusak: a két farok egyformán függ.</p></div>
  <div><b>Generátorfüggvény</b><i>generator</i><p>Az arkhimédeszi kopulák építőköve: egy konvex, szigorúan csökkenő $\varphi : [0, 1] \to [0, \infty]$ függvény, $\varphi(1) = 0$. Egyetlen függvényből (egy-két paraméterrel) adódik az egész kopula.</p></div>
  <div><b>Feltételes eloszlás és h-függvény</b><i>conditional distribution, h-function</i><p>$h(u \mid v) = P(U \le u \mid V = v) = \partial C(u, v)/\partial v$. A kopula szimulálásának és a vine-szerkezeteknek az alapja.</p></div>
  <div><b>Kopula pénzügyi kontextusban</b><i>default correlation</i><p>Hitelkockázatban a csődidők függését írja le: ha egy cég csődbe megy, mennyivel valószínűbb, hogy a másik is. A CDO-k árazása erre épült (David Li Gauss-kopulás modellje).</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Az ötlet Wassily Hoeffding (1940) és Maurice Fréchet (1951) munkáiban jelent meg: ők vizsgálták, milyen együttes eloszlások tartoznak adott peremekhez, és megadták a legszélsőségesebb eseteket (Fréchet–Hoeffding-korlátok). A „kopula” szót és az alaptételt Abe Sklar adta 1959-ben, Párizsban. Az eredmény évtizedekig a valószínűségszámítás perifériáján maradt. Az 1990-es években „fedezték fel újra”: Paul Embrechts, Alexander McNeil és Daniel Straumann (1999) cikke („Correlation and dependence in risk management: properties and pitfalls”) megmutatta, hogy a korreláció félrevezető lehet, és a kopula a helyes eszköz. Roger Nelsen (1999) tankönyve és Harry Joe (1997) monográfiája rendszerezte az elméletet.</p>
<p>A pénzügyi áttörés David X. Li 2000-es cikke volt: a csődidők Gauss-kopulájával egyszerűen lehetett CDO-tranche-okat árazni, és a módszer piaci szabvánnyá vált. A 2007–2008-as válságban kiderült, hogy a Gauss-kopula nem ismeri a közös szélsőséges eseményeket (nincs farokfüggése), és a „biztonságos” szenior tranche-ok tömegesen veszítettek. Felix Salmon 2009-es cikke „a képletnek, amely tönkretette a Wall Streetet” nevezte. A tanulság nem a kopulák elvetése, hanem a modellválasztás fontossága. A magas dimenziós rugalmas modellekhez Harry Joe (1996), Tim Bedford és Roger Cooke (2001–2002) vine-szerkezetei, majd Kjersti Aas és társai (2009) páros kopulás konstrukciója vezettek; Claudia Czado iskolája tette ezeket gyakorlati eszközzé.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Peremek és függés külön</strong><p>Sklar tétele szerint az együttes eloszlás szétbontható: a peremeket (például vastag farkú t-eloszlások) és a függést (kopula) külön lehet választani, becsülni és ellenőrizni.</p></div>
  <div class="tile t2"><strong>Azonos korreláció, más kockázat</strong><p>Ugyanakkora Kendall-τ mellett a Gauss-kopula a szélsőségekben közel függetlenséget mond, a t- vagy a Clayton-kopula erős közös összeomlást. A közös extrém veszteség valószínűsége többszörösére változhat.</p></div>
  <div class="tile t3"><strong>Magas dimenzióban páros építőelemek</strong><p>Egyetlen paraméteres kopula sok eszközre túl merev. A vine-kopula a függést fákba rendezett kétdimenziós kopulákból rakja össze, mindegyik pár a saját családjával.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A peremeloszlások folytonosak.</b> Sklar tétele szerint ekkor a kopula egyértelmű. Diszkrét (vagy sok azonos értéket tartalmazó) adatnál a kopula nem egyértelmű, a rangok holtversenyesek, és a szokásos becslők torzítanak. Napi hozamoknál ez ritkán gond, de nulla hozamú napoknál (illikvid papír) figyelni kell.</p>
<p><b>2. A megfigyelések függetlenek és azonos eloszlásúak (időben).</b> A kopulát egy rögzített függési szerkezetnek tekintjük. Hozamoknál ez nem igaz: a volatilitás csoportosul, és a függés válságban erősödik (az előadás ábrája szerint a Gumbel-paraméter 2008-ban megugrott). Ezért gyakran előbb GARCH-modellt illesztünk a peremekre, és a standardizált reziduumok kopuláját vizsgáljuk, illetve gördülő ablakkal ellenőrizzük a paraméter stabilitását.</p>
<p><b>3. A kopulacsalád helyes.</b> Az egyparaméteres családok erős megszorítást tesznek (például a Clayton csak alsó, a Gumbel csak felső farokfüggést enged). Rossz család választása mellett a közös szélsőséges kockázat becslése rendszeresen hibás, akkor is, ha a Kendall-τ jó. Ezért illeszkedésvizsgálat és modellválasztás (AIC) kell.</p>
<p><b>4. A peremek becslése nem rontja el a kopulát.</b> A pszeudo-megfigyelések a rangokból jönnek, így a kopulabecslés nem függ a peremek (esetleg rossz) paraméteres modelljétől. Ennek ára, hogy a pszeudo-megfigyelések nem függetlenek; magas dimenzióban az előadás szerint emiatt a konfidenciaintervallumok lefedése romlik.</p>
<p><b>5. Vine-kopuláknál: az egyszerűsítő feltevés.</b> A feltételes páros kopulákról feltesszük, hogy nem függenek a feltételben szereplő változók értékétől (csak a feltételes eloszlásokon keresztül). Ez teszi a becslést kezelhetővé; ha nem igaz, a modell torzít.</p>
</div>
</section>

<section class="sec" id="c-sklar">
<h2><span class="num">1</span>Sklar tétele: a peremek és a függés szétválasztása</h2>
<p>A kopula a függés „tiszta” formája: ha minden változót a saját eloszlásfüggvényével egyenletessé transzformálunk, az eredmény együttes eloszlása a kopula. Minden többdimenziós eloszlás felbontható peremekre és kopulára, és fordítva: tetszőleges peremek és tetszőleges kopula együttes eloszlást ad.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Sklar tétele (1959)</span>$$F(x_1, \dots, x_d) = C_F\big(F_1(x_1), \dots, F_d(x_d)\big)$$<p>Minden F-hez van ilyen $C_F$ kopula. Ha F folytonos, egyértelmű: $C_F(u_1, \dots, u_d) = F\big(F_1^{-1}(u_1), \dots, F_d^{-1}(u_d)\big)$.</p></div>
  <div class="fcard"><span class="flabel">Fréchet–Hoeffding-korlátok</span>$$\max(u + v - 1, 0) \le C(u, v) \le \min(u, v)$$<p>Felső korlát: teljes pozitív függés (komonoton, V = U). Alsó korlát: teljes negatív függés (V = 1 − U). Függetlenség: $C(u, v) = uv$.</p></div>
  <div class="fcard"><span class="flabel">Sűrűség</span>$$f(x_1, \dots, x_d) = c_F\big(F_1(x_1), \dots, F_d(x_d)\big)f_1(x_1)\cdots f_d(x_d)$$<p>$c_F = \partial^dC/\partial u_1\cdots\partial u_d$ a kopulasűrűség. A log-likelihood így két részre bomlik: peremek + kopula.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért egyenletes F(X), és honnan jön a Sklar-felbontás?</summary>
<p><b>1. Valószínűségi integráltranszformáció.</b> Ha F folytonos és szigorúan nő, $P(F(X) \le u) = P(X \le F^{-1}(u)) = F(F^{-1}(u)) = u$, vagyis $U = F(X)$ egyenletes. (Általános folytonos F-re ugyanez igaz az általánosított inverzzel.)</p>
<p><b>2. A felbontás.</b> Legyen $U_i = F_i(X_i)$, és C az $(U_1, \dots, U_d)$ együttes eloszlásfüggvénye. Mivel $F_i$ monoton, $\{X_i \le x_i\} = \{U_i \le F_i(x_i)\}$, így $F(x) = P(U_1 \le F_1(x_1), \dots) = C(F_1(x_1), \dots, F_d(x_d))$. C peremei egyenletesek, tehát kopula.</p>
<p><b>3. Fordítva.</b> Ha (U, V) egy C kopula szerinti, akkor $(F_1^{-1}(U), F_2^{-1}(V))$ együttes eloszlása $C(F_1(x), F_2(y))$, a peremei pedig $F_1$ és $F_2$. Így bármilyen peremet bármilyen függéssel össze lehet kapcsolni: ezt használja a szimuláció.</p>
<p><b>4. A sűrűség.</b> A láncszabály szerint $\partial^2F/\partial x\partial y = c(F_1(x), F_2(y))\cdot f_1(x)f_2(y)$, mert $\partial F_1(x)/\partial x = f_1(x)$.</p>
<p><b>5. Invariancia.</b> Ha $g_1, \dots, g_d$ szigorúan növekvő függvények, $(g_1(X_1), \dots, g_d(X_d))$ kopulája ugyanaz, mint $(X_1, \dots, X_d)$-é. Ezért a kopula (és minden belőle számolt mutató) nem függ a mértékegységtől, a logaritmálástól vagy a peremek alakjától.</p>
</details>
<div class="viz" id="viz-sklar"></div>
</section>

<section class="sec" id="c-csalad">
<h2><span class="num">2</span>Kopulacsaládok: elliptikus és arkhimédeszi kopulák</h2>
<p>A gyakorlatban két nagy családot használunk. Az elliptikus kopulák (Gauss, t) elliptikus eloszlásokból jönnek, sok dimenzióra természetesen általánosíthatók (egy korrelációs mátrix adja a függést), de szimmetrikusak. Az arkhimédeszi kopulák (Clayton, Gumbel, Frank) egy generátorfüggvényből épülnek, aszimmetrikus farokfüggést is tudnak, de kevés paraméterük van.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Gauss-kopula</span>$$C_R(u) = \Phi_{R,d}\big(\Phi^{-1}(u_1), \dots, \Phi^{-1}(u_d)\big)$$<p>$\Phi_{R,d}$ a d-dimenziós standard normális eloszlásfüggvény R korrelációs mátrixszal. Nincs farokfüggése.</p></div>
  <div class="fcard"><span class="flabel">t-kopula</span>$$C_{R,\nu}(u) = t_{R,\nu,d}\big(t_\nu^{-1}(u_1), \dots, t_\nu^{-1}(u_d)\big)$$<p>ν szabadságfok. Szimmetrikus farokfüggése van, negatív korreláció mellett is. ν → ∞: Gauss.</p></div>
  <div class="fcard"><span class="flabel">Gauss-kopula sűrűsége</span>$$c_R(u) = \frac{\varphi_{R,d}\big(\Phi^{-1}(u_1), \dots, \Phi^{-1}(u_d)\big)}{\prod_{i=1}^d\varphi\big(\Phi^{-1}(u_i)\big)}$$<p>A t-kopuláé ugyanígy, a t-sűrűségekkel.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Arkhimédeszi kopula</span>$$C_\varphi(u) = \varphi^{-1}\Big(\sum_{i=1}^d\varphi(u_i)\Big)$$<p>φ konvex, szigorúan csökkenő, φ(1) = 0 (d &gt; 2-ben teljesen monoton). Minden s &lt; d dimenziós pereme ugyanaz: ez a hátránya. Beágyazott (nested) változatok javítanak rajta.</p></div>
  <div class="fcard"><span class="flabel">Gumbel-kopula</span>$$\varphi_\vartheta(u) = (-\ln u)^\vartheta, \quad C(u) = e^{-\left(\sum_i(-\ln u_i)^\vartheta\right)^{1/\vartheta}}$$<p>$\vartheta \ge 1$. Felső farokfüggés. Az egyetlen kopula, amely egyszerre arkhimédeszi és extrémérték-kopula ($C(u^t) = C^t(u)$); kétdimenzióban a logisztikus extrémérték-modell.</p></div>
  <div class="fcard"><span class="flabel">Clayton-kopula</span>$$\varphi_\vartheta(u) = \tfrac{1}{\vartheta}(u^{-\vartheta} - 1), \quad C(u) = \Big(\sum_iu_i^{-\vartheta} - d + 1\Big)^{-1/\vartheta}$$<p>ϑ &gt; 0 (kétdimenzióban −1 &lt; ϑ &lt; 0 is, ekkor a max(·, 0) kell). Alsó farokfüggés: a közös összeomlások modellje. ϑ → 0: függetlenség.</p></div>
</div>
<details class="derive"><summary>Elliptikus tulajdonságok, radiális szimmetria és az elliptikusság tesztje</summary>
<p><b>1. Elliptikus eloszlás.</b> Karakterisztikus függvénye $\varphi(t) = \exp\{it^T\mu\}\Psi(t^T\Sigma t)$ alakú. Azonos típusú és azonos korrelációs mátrixú, független elliptikus változók összege is elliptikus, és a komponensek minden lineáris kombinációja is az (ezért kényelmes a portfóliókra).</p>
<p><b>2. Radiális szimmetria.</b> Az elliptikus kopulákra $C(u, v) = u + v - 1 + C(1 - u, 1 - v)$: a „mindkettő nagy” és a „mindkettő kicsi” esemény ugyanúgy viselkedik. A portfóliók hozamaira ez tipikusan nem igaz: a szélsőséges veszteségek erősebben függenek, mint a szélsőséges nyereségek.</p>
<p><b>3. Teszt.</b> Standardizálás (a becsült kovarianciamátrix inverz gyökével) után egy elliptikus vektor $R = \|Y\|$ hossza és $S = Y/\|Y\|$ iránya független, és S egyenletes az egységkörön. Az irányszög eloszlását például $\chi^2$-próbával vizsgáljuk; az előadás Nasdaq–Dow Jones napi hozamain ezt a próba elvetette.</p>
<p><b>4. Arkhimédeszi kopula szimulálása (Marshall–Olkin).</b> Ha V pozitív valószínűségi változó $\psi$ Laplace-transzformálttal, és $E_i$ független exponenciálisok, akkor $U_i = \psi(E_i/V)$ kopulája arkhimédeszi, generátora $\psi^{-1}$. Gumbelnél V pozitív stabilis ($\psi(s) = e^{-s^{1/\vartheta}}$), Claytonnál gamma-eloszlású.</p>
</details>
<div class="viz" id="viz-fam"></div>
</section>

<section class="sec" id="c-mertek">
<h2><span class="num">3</span>Függési mutatók: korreláció, Kendall-τ, Spearman-ρ, farokfüggés</h2>
<p>A lineáris (Pearson-) korreláció a legismertebb mutató, de kopulák mellett két komoly hibája van: érzékeny a kiugró értékekre, és megváltozik, ha a peremeket (monoton módon) transzformáljuk, például hozam helyett árat vagy logaritmust nézünk. A rangkorrelációk ezektől mentesek, és közvetlenül a kopulából számolhatók.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kendall-τ</span>$$\tau = P\big((X - \tilde X)(Y - \tilde Y) \gt 0\big) - P\big((X - \tilde X)(Y - \tilde Y) \lt 0\big)$$<p>$(\tilde X, \tilde Y)$ független másolat. Az egyező irányú (konkordáns) és ellentétes (diszkordáns) párok valószínűségének különbsége.</p></div>
  <div class="fcard"><span class="flabel">Spearman-ρ</span>$$\rho_S = 3P\big((X - \tilde X)(Y - Y') \gt 0\big) - 3P\big((X - \tilde X)(Y - Y') \lt 0\big)$$<p>$(\tilde X, \tilde Y)$ és $(X', Y')$ független másolatok. Másképp: a rangok (illetve $F_1(X)$ és $F_2(Y)$) Pearson-korrelációja.</p></div>
  <div class="fcard"><span class="flabel">A kopulából</span>$$\tau = 4\int_0^1\!\!\int_0^1C\,dC - 1, \qquad \rho_S = 12\int_0^1\!\!\int_0^1\big(C(u, v) - uv\big)\,du\,dv$$<p>Arkhimédeszi kopulára $\tau = 1 + 4\int_0^1\varphi(t)/\varphi'(t)\,dt$.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">τ és a paraméter</span>$$\text{Gauss, t: } R = \sin\frac{\pi\tau}{2}, \quad \text{Gumbel: } \tau = 1 - \frac{1}{\vartheta}, \quad \text{Clayton: } \tau = \frac{\vartheta}{\vartheta + 2}$$<p>Ezekből „inverz-τ” becslés kapható: a mintabeli τ-ból a paraméter.</p></div>
  <div class="fcard"><span class="flabel">Farokfüggés</span>$$\chi = \lim_{u\to1}P\big(X_2 \gt F_2^{-1}(u) \mid X_1 \gt F_1^{-1}(u)\big)$$<p>Gauss (ρ &lt; 1): χ = 0, aszimptotikus függetlenség. Gumbel: $\chi = 2 - 2^{1/\vartheta}$. Clayton alsó farok: $\chi_L = 2^{-1/\vartheta}$.</p></div>
  <div class="fcard"><span class="flabel">t-kopula és χ(u)</span>$$\chi = 2t_{\nu+1}\Big(-\sqrt{\nu + 1}\sqrt{\tfrac{1 - R_{12}}{1 + R_{12}}}\Big), \quad \chi(u) = 2 - \frac{\ln C(u, u)}{\ln u}$$<p>A t-kopulának negatív korreláció mellett is van farokfüggése. χ(u) → χ, ha u → 1: ez becslésre is használható.</p></div>
</div>
<details class="derive"><summary>Levezetések: a τ-képlet kopulára (mintavizsga), a Clayton-kopula τ-ja (gyakorlat), és a negyedkör példája</summary>
<p><b>1. τ kopulára.</b> $P((X - X')(Y - Y') \gt 0) = P(X \gt X', Y \gt Y') + P(X \lt X', Y \lt Y')$; a két tag a szimmetria miatt egyenlő. A diszkordáns valószínűség $1 - $ a konkordáns (folytonos esetben), ezért $\tau = 2P_c - 1 = 4P(X \gt X', Y \gt Y') - 1$. Rögzített $(X, Y) = (x, y)$ mellett $P(X' \lt x, Y' \lt y) = C(F_1(x), F_2(y))$, így a kopula szerint kiintegrálva $P(X \gt X', Y \gt Y') = \int\!\!\int C\,dC$, és $\tau = 4\int\!\!\int C\,dC - 1$.</p>
<p><b>2. Clayton.</b> $\varphi(t) = (t^{-\vartheta} - 1)/\vartheta$, $\varphi'(t) = -t^{-\vartheta - 1}$, így $\varphi/\varphi' = (t^{\vartheta + 1} - t)/\vartheta$. Ekkor $\tau = 1 + \frac{4}{\vartheta}\int_0^1(t^{\vartheta + 1} - t)\,dt = 1 + \frac{4}{\vartheta}\Big(\frac{1}{\vartheta + 2} - \frac{1}{2}\Big) = 1 - \frac{2}{\vartheta + 2} = \frac{\vartheta}{\vartheta + 2}$.</p>
<p><b>3. Gumbel.</b> $\varphi(t) = (-\ln t)^\vartheta$, $\varphi/\varphi' = t\ln t/\vartheta$, $\int_0^1t\ln t\,dt = -1/4$, így $\tau = 1 - 1/\vartheta$.</p>
<p><b>4. A mintavizsga példája: egyenletes eloszlás a negyed körlapon</b> (x &gt; 0, y &gt; 0, a sűrűség $4/\pi$). Itt $P(X \gt X', Y \gt Y' \mid X = x, Y = y) = \frac{4}{\pi}xy$ (a bal alsó téglalap negyedkörbe eső része éppen a téglalap, mert az a körön belül van). Kiintegrálva: $P = \frac{16}{\pi^2}\int_0^1\!\!\int_0^{\sqrt{1 - y^2}}xy\,dx\,dy = \frac{16}{\pi^2}\int_0^1\frac{y - y^3}{2}dy = \frac{2}{\pi^2}$, ezért $\tau = \frac{8}{\pi^2} - 1 \approx -0{,}189$. A negatív érték érthető: ha az egyik koordináta nagy, a kör miatt a másik csak kicsi lehet.</p>
<p><b>5. χ(u) képlete.</b> $P(U \gt u, V \gt u) = 1 - 2u + C(u, u)$, így $P(V \gt u \mid U \gt u) = (1 - 2u + C(u, u))/(1 - u)$. Az előadás χ(u)-ja ennek egy változata, amely ugyanahhoz a határhoz tart, de minden u-ra jól definiált.</p>
</details>
<div class="viz" id="viz-tau"></div>
</section>

<section class="sec" id="c-illesztes">
<h2><span class="num">4</span>Illesztés és illeszkedésvizsgálat</h2>
<p>A kopulamodell illesztése két lépés: a peremek, majd a kopula. A peremekre lehet paraméteres modellt (például t-eloszlást vagy GARCH-ot) illeszteni, de gyakran a nemparaméteres pszeudo-megfigyeléseket használjuk: így a kopulabecslést nem rontja el egy rossz peremmodell.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Maximum pszeudo-likelihood</span>$$\hat\vartheta = \arg\max_\vartheta\sum_{i=1}^n\ln c_\vartheta\big(\hat U_{i1}, \dots, \hat U_{id}\big)$$<p>$\hat U_{ij} = \mathrm{rang}(X_{ij})/(n + 1)$. Az előadás tapasztalata szerint általában ez a legjobb becslő.</p></div>
  <div class="fcard"><span class="flabel">Inverz-τ (momentumszerű) becslés</span>$$\hat\vartheta = g^{-1}(\hat\tau), \quad \hat R_{ij} = \sin\big(\pi\hat\tau_{ij}/2\big)$$<p>Gyors és robusztus; a Gauss-kopula korrelációs mátrixa így páronként becsülhető.</p></div>
  <div class="fcard"><span class="flabel">Magfüggvényes (kernel) becslés</span>$$\hat F_n(u) = \frac{1}{n}\sum_{i=1}^n\prod_{j=1}^dK\Big(\frac{u_j - \hat F_j(X_{ij})}{h_n}\Big)$$<p>K a szimmetrikus magsűrűség integrálfüggvénye, $h_n$ a sávszélesség. Konzisztens, ha $h_n = o(n^{-1/3})$; a sarkokban gyengébb, ott kisebb sávszélesség kell.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">K-függvény (Genest–Rivest)</span>$$K(\vartheta, t) = P\big(C_\vartheta(U_1, \dots, U_d) \le t\big), \quad \tau = 3 - 4\int_0^1K(t)\,dt$$<p>Arkhimédeszi kopulára $K(t) = t - \varphi(t)/\varphi'(t)$.</p></div>
  <div class="fcard"><span class="flabel">Empirikus K és Kendall-folyamat</span>$$K_n(t) = \frac{1}{n}\sum_j\mathbb{1}(E_j \le t), \quad E_j = \frac{1}{n}\sum_i\mathbb{1}(U_{i1} \lt U_{j1}, \dots, U_{id} \lt U_{jd})$$<p>$\kappa_n(t) = \sqrt{n}(K(\hat\vartheta_n, t) - K_n(t))$; a Cramér–von Mises-statisztika $S_n = \int_0^1\kappa_n^2(t)\,dt$.</p></div>
  <div class="fcard"><span class="flabel">Rosenblatt-transzformáció</span>$$e_1 = u_1, \quad e_i = \frac{\partial^{i-1}C(u_1, \dots, u_i, 1, \dots)}{\partial u_1\cdots\partial u_{i-1}}\Big/\frac{\partial^{i-1}C(u_1, \dots, u_{i-1}, 1, \dots)}{\partial u_1\cdots\partial u_{i-1}}$$<p>U pontosan akkor C-eloszlású, ha R(U) független egyenletes. Breymann-teszt: $\sum_i\Phi^{-1}(e_i)^2 \sim \chi^2_d$.</p></div>
</div>
<details class="derive"><summary>Hogyan kapunk p-értéket, és miért gyors a súlyozott bootstrap?</summary>
<p><b>1. A probléma.</b> Az $S_n$ (vagy a $\sum(C_n - C_{\hat\vartheta})^2$) statisztika aszimptotikus eloszlása csak ismert kopulára számolható ki. Becsült paraméternél a kritikus értéket szimulációval kapjuk.</p>
<p><b>2. Paraméteres bootstrap.</b> Az illesztett kopulából szimulálunk, minden mintára újraillesztünk, és újraszámoljuk a statisztikát. Ez helyes, de lassú, mert minden bootstrap-mintán optimalizálni kell; magas dimenzióban nagyon lassú.</p>
<p><b>3. Súlyozott (multiplier) bootstrap.</b> A határeloszlás $\sqrt{n}(C_n - C_{\vartheta_n}) \to C_\vartheta - C^{*}_\vartheta$ alakú, és a súlyozott bootstrap határtétele miatt ez a paraméter újrabecslése nélkül közelíthető. Sokkal gyorsabb; 3–5 dimenzióban jól használható (az R copula csomagjában megvan).</p>
<p><b>4. Időbeli stabilitás.</b> Gördülő ablakkal (például 251 nap) újrabecsülve a paramétert, és a kezdeti ablak bootstrap-kvantiliseivel összevetve látszik, ha a függés megváltozott. Az előadás Nasdaq–Dow Jones példájában a válság idején a Gumbel-paraméter kilépett a sávból.</p>
</details>
<div class="viz" id="viz-fit"></div>
</section>

<section class="sec" id="c-kockazat">
<h2><span class="num">5</span>Miért számít a kopula? Közös összeomlás, VaR és a CDO</h2>
<p>A kopulaválasztás nem technikai részlet: ugyanazokkal a peremekkel és ugyanakkora Kendall-τ-val a közös szélsőséges veszteség valószínűsége többszörösére változhat. Az előadás megfogalmazásában: a különböző modellek a valószínűségek becslésében lényeges eltérést okozhatnak, és a portfóliók szélsőséges veszteségei a tapasztalat szerint egyszerre jönnek (tőzsdei esés), ami farokfüggésre utal.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Közös összeomlás</span>$$P\big(X_1 \le q_1(p),\ X_2 \le q_2(p)\big) = C(p, p)$$<p>$q_i(p)$ a p-kvantilis (például 1%-os rossz nap). Független esetben $p^2$, Gauss-kopulánál (pozitív korreláció mellett) ennél nagyobb, de $p \to 0$-ra a feltételes valószínűség nullához tart; t- és Clayton-kopulánál nem.</p></div>
  <div class="fcard"><span class="flabel">Li-modell (egyfaktoros Gauss-kopula)</span>$$X_i = \sqrt{\rho}\,M + \sqrt{1 - \rho}\,\varepsilon_i, \quad \text{csőd, ha } X_i \le \Phi^{-1}(p_i)$$<p>M a közös (gazdasági) faktor. Feltéve M-et a csődök függetlenek; a csődarány eloszlása (Vasicek) zárt alakú.</p></div>
  <div class="fcard"><span class="flabel">Tranche-veszteség</span>$$L_{[a,b]} = \frac{\min\big(\max(L - a, 0),\ b - a\big)}{b - a}$$<p>L a portfólió vesztesége, [a, b] a tranche határai (például 3–15%). A szenior tranche csak akkor veszít, ha sok csőd egyszerre jön: ez a farokfüggés tartománya.</p></div>
</div>
<div class="deal" data-deal="cdo"></div>
<h3>Hogyan jön létre egy szintetikus CDO, és hol jön be a kopula?</h3>
<ol class="steps">
  <li><span class="who">Bank</span><b>A cél.</b> A bank csökkenteni akarja a hitelportfóliója tőkekövetelményét, de a hiteleket nem akarja eladni (ügyfélkapcsolat, adminisztráció). Ezért csak a kockázatot adja tovább, hitel-nemteljesítési csereügylettel (CDS).</li>
  <li><span class="who">Arrangeur</span><b>A szerkezet.</b> Létrehoznak egy SPV-t, amely a bankkal CDS-t köt a referencia-portfólióra, és tranche-okra osztott kötvényeket bocsát ki. A tranche-határokat (például 0–3%, 3–15%, 15–100%) úgy választják, hogy a szenior rész AAA minősítést kapjon.</li>
  <li><span class="who">Modellező</span><b>Árazás kopulával.</b> Az egyes hitelek csődvalószínűsége a CDS-árakból vagy minősítésekből adódik (peremek). A csődök együttes eloszlását egy kopula adja: a piaci szabvány a Gauss-kopula egyetlen „csődkorrelációval”. Ebből szimulálják a portfólióveszteség eloszlását és az egyes tranche-ok várható veszteségét.</li>
  <li><span class="who">Hitelminősítő</span><b>Minősítés.</b> A minősítő saját modelljével ellenőrzi, mekkora a szenior tranche veszteségének valószínűsége. Ez a farokfüggésen múlik: Gauss-kopulával nagyon kicsi, farokfüggő kopulával sokkal nagyobb.</li>
  <li><span class="who">Befektetők</span><b>Értékesítés.</b> Az equity tranche magas felárat kap (gyakran a bank vagy fedezeti alapok veszik), a szenior alacsonyat (biztosítók, nyugdíjalapok, bankok). A befektetők pénze biztonságos fedezeti eszközökbe kerül.</li>
  <li><span class="who">Mindenki</span><b>Futamidő alatt.</b> A csődveszteségeket az SPV a tranche-ok sorrendjében viseli. 2007–2008-ban a csődök és leminősítések egyszerre jöttek (közös faktor, farokfüggés), és a Gauss-kopulával „szinte biztonságos” szenior tranche-ok is jelentős veszteséget szenvedtek.</li>
</ol>
<div class="viz" id="viz-risk"></div>
</section>

<section class="sec" id="c-vine">
<h2><span class="num">6</span>Vine kopulák: magas dimenzió páros építőelemekből</h2>
<p>Magas dimenzióban az egyparaméteres arkhimédeszi kopula túl merev (minden pár ugyanúgy függ), a Gauss- vagy t-kopula pedig minden párra ugyanazt a fajta (szimmetrikus) függést írja elő. A vine-kopula a sűrűséget kétdimenziós (feltételes) kopulák szorzatára bontja: minden párhoz saját család és paraméter választható.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kétdimenziós alapok</span>$$c_{12}(x, y) = \frac{\partial^2C(x, y)}{\partial x\partial y}, \qquad f(x \mid y) = c_{12}\big(F_1(x), F_2(y)\big)f_1(x)$$<p>A feltételes sűrűség a kopulasűrűség és a perem szorzata.</p></div>
  <div class="fcard"><span class="flabel">Páros kopulás felbontás (3 dimenzió)</span>$$f(x_1, x_2, x_3) = c_{12|3}\big(F_{1|3}, F_{2|3}\big)\,c_{13}\,c_{23}\,f_1f_2f_3$$<p>$F_{1|3} = F_{1|3}(x_1 \mid x_3)$. Az egyszerűsítő feltevés: $c_{12|3}$ nem függ közvetlenül $x_3$-tól.</p></div>
  <div class="fcard"><span class="flabel">Feltételes eloszlás (h-függvény)</span>$$F_{1|3}(x_1 \mid x_3) = h_{1|3}\big(F_1(x_1) \mid F_3(x_3)\big) = \frac{\partial C_{13}(u_1, u_3)}{\partial u_3}$$<p>A magasabb fák bemenetei ezekből a h-függvényekből számolt pszeudo-megfigyelések.</p></div>
</div>
<div class="vinefig" role="img" aria-label="C-vine és D-vine fái négy változóra">
<svg viewBox="0 0 900 250" style="width:100%;max-width:900px;display:block;margin:0 auto" aria-hidden="true">
  <g font-size="14" fill="currentColor" text-anchor="middle">
    <text x="215" y="22" font-weight="700">D-vine: a fák utak</text>
    <text x="40" y="62" opacity=".7">T₁</text><text x="40" y="142" opacity=".7">T₂</text><text x="40" y="222" opacity=".7">T₃</text>
    <g stroke="var(--series-1)" stroke-width="2.5"><line x1="80" y1="58" x2="360" y2="58"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-1)" stroke-width="2"><circle cx="90" cy="58" r="16"/><circle cx="180" cy="58" r="16"/><circle cx="270" cy="58" r="16"/><circle cx="360" cy="58" r="16"/></g>
    <text x="90" y="63">1</text><text x="180" y="63">2</text><text x="270" y="63">3</text><text x="360" y="63">4</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="135" y="48">12</text><text x="225" y="48">23</text><text x="315" y="48">34</text></g>
    <g stroke="var(--series-2)" stroke-width="2.5"><line x1="135" y1="138" x2="315" y2="138"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-2)" stroke-width="2"><rect x="113" y="124" width="44" height="28" rx="8"/><rect x="203" y="124" width="44" height="28" rx="8"/><rect x="293" y="124" width="44" height="28" rx="8"/></g>
    <text x="135" y="143">12</text><text x="225" y="143">23</text><text x="315" y="143">34</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="180" y="128">13|2</text><text x="270" y="128">24|3</text></g>
    <g stroke="var(--series-3)" stroke-width="2.5"><line x1="180" y1="218" x2="270" y2="218"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-3)" stroke-width="2"><rect x="150" y="204" width="60" height="28" rx="8"/><rect x="240" y="204" width="60" height="28" rx="8"/></g>
    <text x="180" y="223">13|2</text><text x="270" y="223">24|3</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="225" y="208">14|23</text></g>
    <text x="665" y="22" font-weight="700">C-vine: a fák csillagok</text>
    <g stroke="var(--series-1)" stroke-width="2.5"><line x1="560" y1="58" x2="650" y2="58"/><line x1="560" y1="58" x2="740" y2="40"/><line x1="560" y1="58" x2="830" y2="70"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-1)" stroke-width="2"><circle cx="560" cy="58" r="16"/><circle cx="650" cy="58" r="16"/><circle cx="740" cy="40" r="16"/><circle cx="830" cy="70" r="16"/></g>
    <text x="560" y="63">1</text><text x="650" y="63">2</text><text x="740" y="45">3</text><text x="830" y="75">4</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="605" y="50">12</text><text x="690" y="38">13</text><text x="760" y="80">14</text></g>
    <g stroke="var(--series-2)" stroke-width="2.5"><line x1="590" y1="138" x2="700" y2="138"/><line x1="590" y1="138" x2="810" y2="138"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-2)" stroke-width="2"><rect x="568" y="124" width="44" height="28" rx="8"/><rect x="678" y="124" width="44" height="28" rx="8"/><rect x="788" y="124" width="44" height="28" rx="8"/></g>
    <text x="590" y="143">12</text><text x="700" y="143">13</text><text x="810" y="143">14</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="645" y="128">23|1</text><text x="755" y="112">24|1</text></g>
    <g stroke="var(--series-3)" stroke-width="2.5"><line x1="630" y1="218" x2="740" y2="218"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-3)" stroke-width="2"><rect x="600" y="204" width="60" height="28" rx="8"/><rect x="710" y="204" width="60" height="28" rx="8"/></g>
    <text x="630" y="223">23|1</text><text x="740" y="223">24|1</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="685" y="208">34|12</text></g>
  </g>
</svg>
<p class="hint">Négy változó, három fa. Minden él egy (feltételes) páros kopula; a következő fa csúcsai az előző fa élei. A D-vine sorrendet követ (például lejárati sor, egymás melletti piacok), a C-vine egy központi változó köré szerveződik (például egy piaci index és az egyes részvények).</p>
</div>
<details class="derive"><summary>A reguláris vine szabályai, a becslés lépései és a modellválasztás</summary>
<p><b>1. A fák.</b> d változóhoz d − 1 fa tartozik. $T_1$ feszítőfa az 1, …, d csúcsokon; $T_{j+1}$ csúcsai $T_j$ élei; két csúcs $T_{j+1}$-ben csak akkor köthető össze, ha a megfelelő élek $T_j$-ben közös csúcsban találkoznak (közelségi feltétel). $T_j$-nek $d + 1 - j$ csúcsa és $d - j$ éle van; összesen $d(d - 1)/2$ páros kopula.</p>
<p><b>2. A felbontás nem egyértelmű.</b> Három dimenzióban 3 lehetséges felbontás van, az előadás szerint 5 dimenzióban már 240: a szerkezet kiválasztása maga is modellválasztás.</p>
<p><b>3. Szerkezetválasztás (Dißmann-algoritmus).</b> Az első fa az a feszítőfa, amelyben az élek |Kendall-τ| összege maximális (a legerősebb függések kerülnek a modell aljára). Minden élre a családot AIC alapján választjuk (az előadás szerint ez a legmegbízhatóbb szempont), a paramétert ML-lel becsüljük.</p>
<p><b>4. Szintenként.</b> Az első fa kopuláinak becslése után a h-függvényekkel pszeudo-megfigyeléseket számolunk a feltételes eloszlásokra ($F_{1|2}$, $F_{3|2}$ stb.), és ezeken illesztjük a következő fát. Végül a teljes likelihood együttes maximalizálásával finomíthatunk.</p>
<p><b>5. Csonkolás és egyszerűsítés.</b> Egy adott szint felett minden kopulát függetlennek vehetünk (csonkolás), vagy mindet azonos családúnak (egyszerűsítés). Így 16 vagy több dimenzió is kezelhető.</p>
<p><b>6. Kapcsolatok és tesztek.</b> Ha minden páros kopula t-kopula, a vine speciális esetként tartalmazza a többdimenziós t-kopulát. Beágyazott modelleket log-likelihooddal, nem beágyazottakat AIC-vel vagy Vuong-teszttel hasonlítunk össze (R: VineCopula). Illeszkedésre a K-függvényes és Rosenblatt-tesztek általánosíthatók, a kritikus értékek súlyozott bootstrappel kaphatók.</p>
<p><b>7. Alkalmazások.</b> Vine-autoregresszív modellek (a peremek AR vagy GARCH-folyamatok, a keresztmetszeti függés vine), faktormodellek, kockázatkezelés sok eszközre.</p>
</details>
<div class="viz" id="viz-vine"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A Pearson-korreláció leírja a függést.</b><p class="ok">✓ Csak a lineáris kapcsolatot méri, monoton transzformációra változik, és ugyanazokkal a peremekkel nem minden értéket vehet fel −1 és 1 között. Ugyanakkora korreláció mellett a közös szélsőséges kockázat teljesen eltérő lehet.</p></div>
  <div class="bad"><b>✗ A Gauss-kopula megfelel, mert a korrelációt jól becsüli.</b><p class="ok">✓ A Gauss-kopulának nincs farokfüggése: a nagyon rossz napokon a közös esés valószínűségét alábecsüli. Hozamokra a t-kopula vagy aszimmetrikus (Clayton, forgatott Gumbel) kopula általában jobb.</p></div>
  <div class="bad"><b>✗ A kopulát a nyers hozamokra illesztjük, időbeli szűrés nélkül.</b><p class="ok">✓ A volatilitás-csoportosulás a peremek közös mozgásaként hamis függést mutat. Előbb GARCH-modell a peremekre, majd a standardizált reziduumok kopulája.</p></div>
  <div class="bad"><b>✗ A paraméteres peremek hibája nem számít.</b><p class="ok">✓ Rossz peremmodell a kopulabecslést is torzítja (IFM-módszer). Pszeudo-megfigyelésekkel (rangokkal) ez elkerülhető.</p></div>
  <div class="bad"><b>✗ A kopulaparaméter időben állandó.</b><p class="ok">✓ Válságban a függés erősödik. Gördülő ablakos becsléssel és bootstrap-sávval ellenőrizni kell, vagy dinamikus kopulamodellt kell használni.</p></div>
  <div class="bad"><b>✗ Egyparaméteres arkhimédeszi kopula sok eszközre.</b><p class="ok">✓ Minden pár ugyanúgy függene. Magas dimenzióban beágyazott arkhimédeszi vagy vine-kopula, illetve t-kopula kell.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Mondd ki Sklar tételét, és add meg a kopulát az F eloszlásból!</summary>
<div class="ans">Minden d-dimenziós F-hez van olyan $C_F$ kopula, hogy $F(x_1, \dots, x_d) = C_F(F_1(x_1), \dots, F_d(x_d))$. Ha F folytonos, egyértelmű: $C_F(u) = F(F_1^{-1}(u_1), \dots, F_d^{-1}(u_d))$.</div></details>
<details><summary>Definiáld a Kendall-τ-t, és vezesd le a kopulás képletét! Mennyi a τ a negyed körlapon egyenletes eloszlásra? (mintavizsga)</summary>
<div class="ans">$\tau = P((X - X')(Y - Y') \gt 0) - P((X - X')(Y - Y') \lt 0) = 4P(X \gt X', Y \gt Y') - 1 = 4\int\!\!\int C\,dC - 1$. A negyed körlapon $P(X \gt X', Y \gt Y') = \frac{16}{\pi^2}\int_0^1\!\int_0^{\sqrt{1 - y^2}}xy\,dx\,dy = 2/\pi^2$, így $\tau = 8/\pi^2 - 1 \approx -0{,}189$.</div></details>
<details><summary>Számold ki a Clayton-kopula Kendall-τ-ját! (gyakorlat)</summary>
<div class="ans">$\varphi(t) = (t^{-\vartheta} - 1)/\vartheta$, $\varphi/\varphi' = (t^{\vartheta + 1} - t)/\vartheta$, $\tau = 1 + 4\int_0^1\varphi/\varphi' = 1 + \frac{4}{\vartheta}\big(\frac{1}{\vartheta + 2} - \frac{1}{2}\big) = \frac{\vartheta}{\vartheta + 2}$.</div></details>
<details><summary>Mi a farokfüggési együttható, és mennyi a Gauss-, t-, Gumbel- és Clayton-kopulára?</summary>
<div class="ans">$\chi = \lim_{u\to1}P(V \gt u \mid U \gt u)$. Gauss (ρ &lt; 1): 0. t: $2t_{\nu+1}(-\sqrt{\nu + 1}\sqrt{(1 - R)/(1 + R)})$, mindkét farokban, negatív R-nél is pozitív. Gumbel: $2 - 2^{1/\vartheta}$ (felső). Clayton: felső 0, alsó $2^{-1/\vartheta}$.</div></details>
<details><summary>Mi az arkhimédeszi kopula, és mik az előnyei, hátrányai?</summary>
<div class="ans">$C(u) = \varphi^{-1}(\sum\varphi(u_i))$ egy konvex, szigorúan csökkenő, φ(1) = 0 generátorral. Egyszerű konstrukció, aszimmetrikus farkak is lehetnek; de kevés paraméter, és minden s &lt; d dimenziós pereme azonos. Javítás: beágyazott arkhimédeszi kopulák.</div></details>
<details><summary>Hogyan illesztenél kopulát két részvényindex napi hozamára, és hogyan ellenőriznéd?</summary>
<div class="ans">Peremek: GARCH-szűrés, majd rangokból pszeudo-megfigyelések. Kopula: több család (Gauss, t, Clayton, Gumbel, forgatottak) maximum pszeudo-likelihooddal; választás AIC-vel. Ellenőrzés: grafikusan (szóródási diagram, χ(u)), K-függvényes Cramér–von Mises-teszt vagy Rosenblatt-transzformáció, p-érték paraméteres vagy súlyozott bootstrappel; stabilitás gördülő ablakkal. Elliptikusság tesztje az irányszög eloszlásával.</div></details>
<details><summary>Mi a vine-kopula, és mit jelent az egyszerűsítő feltevés?</summary>
<div class="ans">A d-dimenziós sűrűség felbontása d(d − 1)/2 kétdimenziós (feltételes) kopulára, egy fasorozat (reguláris vine) szerint; C-vine (csillag) és D-vine (út) a két speciális eset. Egyszerűsítő feltevés: a feltételes kopulák nem függenek a feltételben szereplő változók értékétől, csak a feltételes eloszlásfüggvényeken keresztül.</div></details>
<details><summary>Miért volt veszélyes a Gauss-kopula a CDO-k árazásában?</summary>
<div class="ans">Mert nincs farokfüggése: a nagyon sok egyidejű csőd valószínűségét (ami a szenior tranche-ot érinti) erősen alábecsüli, és egyetlen korrelációs paraméterrel írja le a teljes függést. Válságban a közös faktor és a farokfüggés miatt a csődök együtt jöttek, és a „biztonságos” tranche-ok is veszítettek.</div></details>
</div>
</section>
`;

  // ---------- közös segédek az ábrákhoz ----------
  const FAMC = { gauss: C3, t: C1, clayton: C4, gumbel: C2, sgumbel: C2 };
  const later = fn => { let tm = 0; return () => { clearTimeout(tm); tm = setTimeout(fn, 50); }; };
  const scat = (data, color, r = 1.8, op = 0.5) => ({ type: 'points', data, color, r, ring: false, opacity: op, hover: false });
  // t-kvantilis: zárt alak ν = 2-re és ν = 4-re, egyébként Newton
  const t4q = p => { const a = 4 * p * (1 - p), q = Math.cos(Math.acos(Math.sqrt(a)) / 3) / Math.sqrt(a); return Math.sign(p - 0.5) * 2 * Math.sqrt(Math.max(0, q - 1)); };
  const tInvC = (p, nu) => nu === 2 ? (2 * p - 1) / Math.sqrt(2 * p * (1 - p)) : nu === 4 ? t4q(p) : tInv(p, nu);
  // a paraméter kiszámítása Kendall-τ-ból, TeX-ben
  function parTex(fam, tau, hat) {
    const th = FAM[fam === 'sgumbel' ? 'gumbel' : fam].par(tau), h = hat ? '\\hat' : '', tt = hat ? '\\hat\\tau' : '\\tau';
    if (fam === 'gauss' || fam === 't') return String.raw`${h}\rho = \sin\Big(\frac{\pi}{2}${tt}\Big) = \sin\Big(\frac{\pi}{2}\cdot ${sg(tau, 3)}\Big) = ${F(th, 3)}`;
    if (fam === 'clayton') return String.raw`${h}\vartheta = \frac{2${tt}}{1 - ${tt}} = \frac{2\cdot ${F(tau, 3)}}{1 - ${F(tau, 3)}} = ${F(th, 3)}`;
    return String.raw`${h}\vartheta = \frac{1}{1 - ${tt}} = \frac{1}{1 - ${F(tau, 3)}} = ${F(th, 3)}`;
  }
  function hbarsHTML(caption, rows, max) {
    return `<div style="font-size:13px;color:var(--text-secondary);margin-top:6px">${caption}</div><div class="hbars">` + rows.map(([l, v, col, txt]) =>
      `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1))).toFixed(1)}%;background:${col}"></i></span><span class="hb-v">${txt}</span></div>`).join('') + '</div>';
  }
  const pct = (v, d = 2) => num(d)(100 * v) + '%';
  const pv = v => n2(v) + '%'; // már százalékban mért érték
  // tengelyfelirat annyi tizedessel, amennyi a pontos értékhez kell (0,25-ös vagy 0,025-ös osztásnál se kerekítsen félre)
  const fa = v => { for (let d = 1; d <= 4; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7) return num(d)(v); return n3(v); };
  const fu = fa;

  // ---------- 1. Sklar tétele ----------
  const MARG = {
    nn: { name: 'normális–normális', q: [u => normInv(u), u => normInv(u)], tex: ['\\Phi^{-1}(u)', '\\Phi^{-1}(v)'] },
    en: { name: 'exponenciális–normális', q: [u => -Math.log(1 - u), u => normInv(u)], tex: ['-\\ln(1 - u)', '\\Phi^{-1}(v)'] },
    tt: { name: 't₃–t₃', q: [u => tInv(u, 3), u => tInv(u, 3)], tex: ['t_3^{-1}(u)', 't_3^{-1}(v)'] },
    le: { name: 'lognormális–exponenciális', q: [u => Math.exp(normInv(u)), u => -Math.log(1 - u)], tex: ['e^{\\Phi^{-1}(u)}', '-\\ln(1 - v)'] },
  };
  function vizSklar(root) {
    const f = frame(root, 'Sklar tétele: ugyanaz a kopula, más peremek', 'A kiválasztott kopulából 800 (U, V) párt húzunk, majd a peremeloszlások kvantilisfüggvényével X = F₁⁻¹(U), Y = F₂⁻¹(V) értékeket készítünk (bal oldal; a legszélső néhány pontot a tengely levágja). Jobb oldalon a rangokból visszaszámolt pszeudo-megfigyelések: a peremek cseréjekor a bal kép teljesen átalakul, a jobb változatlan, mert a rangok nem változnak. A Kendall-τ és a Spearman-ρ ezért nem függ a peremektől, a Pearson-korreláció igen.');
    const sT = slider(f.ctr, { label: 'Kendall-τ', min: 0.05, max: 0.85, step: 0.05, value: 0.5, format: n2 }, upd);
    const getF = choice(f, [['gauss', 'Gauss-kopula'], ['clayton', 'Clayton-kopula'], ['gumbel', 'Gumbel-kopula']], 'clayton', upd);
    const getM = choice(f, Object.keys(MARG).map(k => [k, MARG[k].name]), 'en', upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const fam = getF(), M = MARG[getM()], tau = sT.value, th = FAM[fam].par(tau), n = 800, g = rng(31 + seed * 57), smp = sampler(fam, th, 4);
      const U = [], V = [];
      for (let i = 0; i < n; i++) { const [u, v] = smp(g); U.push(clampU(u)); V.push(clampU(v)); }
      const X = U.map(M.q[0]), Y = V.map(M.q[1]), Uh = pseudo(X), Vh = pseudo(Y), rX = ranks(X);
      const sx = X.slice().sort((a, b) => a - b), sy = Y.slice().sort((a, b) => a - b);
      const lim = s => { const lo = s[Math.floor(0.004 * n)], hi = s[Math.ceil(0.996 * n) - 1], p = (hi - lo) * 0.05; return [lo - p, hi + p]; };
      const dx = lim(sx), dy = lim(sy), cut = X.filter((x, i) => x < dx[0] || x > dx[1] || Y[i] < dy[0] || Y[i] > dy[1]).length;
      const fm = d => (d[1] - d[0]) > 20 ? n0 : n1;
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: dx, label: 'X = F₁⁻¹(U)', format: fm(dx), ticks: 5 }, y: { domain: dy, label: 'Y = F₂⁻¹(V)', format: fm(dy) },
        legend: [{ label: `minta (${M.name} peremek)`, color: FAMC[fam], point: true }], series: [scat(X.map((x, i) => [x, Y[i]]), FAMC[fam], 2, 0.55)] });
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'rang(X)/(n + 1)', format: fu, ticks: 5 }, y: { domain: [0, 1], label: 'rang(Y)/(n + 1)', format: fu },
        legend: [{ label: 'pszeudo-megfigyelések', color: FAMC[fam], point: true }], series: [scat(Uh.map((u, i) => [u, Vh[i]]), FAMC[fam], 2, 0.55)] });
      const K = kendall(X, Y), rXY = pearson(X, Y), rS = spearman(X, Y), rNS = pearson(Uh.map(normInv), Vh.map(normInv)), pairs = n * (n - 1) / 2;
      f.out.innerHTML = `<span>Pearson r(X, Y): <b>${n3(rXY)}</b></span><span>Kendall-τ (X, Y és a rangok): <b>${n3(K.tau)}</b></span><span>Spearman-ρ: <b>${n3(rS)}</b></span><span>elméleti τ: <b>${n2(tau)}</b></span>${cut ? `<span>a bal ábrán kívül: ${cut} pont</span>` : ''}`;
      explain(f.calc, null, [
        [`A(z) ${FAM[fam].name}-kopula paramétere a választott Kendall-τ-ból. Minden családnak saját, egyértelmű τ–paraméter kapcsolata van, ezért a τ csúszkával a családok azonos „erősségű” függéssel hasonlíthatók össze:`, parTex(fam, tau)],
        ['Az első pár a kopulából (mindkét koordináta egyenletes eloszlású [0, 1]-en, a függésük a kopula):', String.raw`(U_1, V_1) = (${F(U[0], 4)},\ ${F(V[0], 4)})`],
        ['Sklar tételének konstruktív iránya: a peremek kvantilisfüggvényét a kopula koordinátáira alkalmazva a kívánt peremű, de ugyanilyen függésű párt kapjuk (inverz valószínűségi integráltranszformáció):', String.raw`X_1 = F_1^{-1}(U_1) = ${M.tex[0].replace('u', F(U[0], 4))} = ${F(X[0], 4)}, \qquad Y_1 = F_2^{-1}(V_1) = ${M.tex[1].replace('v', F(V[0], 4))} = ${F(Y[0], 4)}`],
        ['Visszafelé a peremeket nem ismerjük, ezért a rangokból becsüljük: az első megfigyelés a rangja szerint ennyiedik a mintában, és a pszeudo-megfigyelés közel van a valódi U-hoz:', String.raw`\hat U_1 = \frac{\mathrm{rang}(X_1)}{n + 1} = \frac{${rX[0]}}{${n + 1}} = ${F(Uh[0], 4)} \qquad (U_1 = ${F(U[0], 4)})`],
        ['A Kendall-τ a konkordáns (C, mindkét koordinátában azonos irányú) és a diszkordáns (D) párok különbsége. Egy szigorúan növekvő transzformáció egyik pár irányát sem fordítja meg, ezért az (X, Y) mintán és a pszeudo-megfigyeléseken pontosan ugyanannyi:', String.raw`\hat\tau = \frac{C - D}{n(n - 1)/2} = \frac{${K.c} - ${K.d}}{${pairs}} = ${F(K.tau, 4)} \qquad (\tau = ${F(tau)})`],
        ['A Pearson-korreláció viszont a peremektől is függ: ugyanazon a mintán a nyers értékekből és a rangokból normálissá alakított (normal score) értékekből mást ad. Csak a második jellemzi a kopulát:', String.raw`r(X, Y) = ${F(rXY, 3)}, \qquad r\big(\Phi^{-1}(\hat U), \Phi^{-1}(\hat V)\big) = ${F(rNS, 3)}`],
        ['Inverz-τ becslés: a mintából számolt τ-ból a család képletével kapjuk a kopula paraméterének becslését (a peremek becslése nélkül):', parTex(fam, K.tau, true)],
      ]);
    }
    upd();
  }

  // ---------- 2. Kopulacsaládok és farokfüggés ----------
  function chiLim(fam, th, nu) {
    if (fam === 'gauss') return [0, 0];
    if (fam === 't') { const v = 2 * tCdf(-Math.sqrt((nu + 1) * (1 - th) / (1 + th)), nu + 1); return [v, v]; }
    if (fam === 'clayton') return [0, Math.pow(2, -1 / th)];
    return [2 - Math.pow(2, 1 / th), 0];
  }
  function vizFam(root) {
    const f = frame(root, 'Négy kopulacsalád azonos Kendall-τ mellett', 'Bal oldalon 1500 pont a kopulából, normális skálára alakítva (Φ⁻¹(U), Φ⁻¹(V)): így a peremek mind standard normálisak, és csak a függés különbözik. Jobb oldalon a feltételes valószínűség, hogy az egyik változó is szélső, ha a másik az: felső farok P(V > u | U > u), alsó farok P(V < 1 − u | U < 1 − u), 30 000 szimulált pontból. A szaggatott vonalak az u → 1 határértékek, a farokfüggési együtthatók.');
    const go = later(upd);
    const sT = slider(f.ctr, { label: 'Kendall-τ', min: 0.05, max: 0.9, step: 0.05, value: 0.5, format: n2 }, go);
    const sN = slider(f.ctr, { label: 'szabadságfok ν (csak a t-kopulánál)', min: 2, max: 30, step: 1, value: 4, format: n0 }, go);
    const getF = choice(f, [['gauss', 'Gauss'], ['t', 't'], ['clayton', 'Clayton'], ['gumbel', 'Gumbel']], 't', upd);
    const [Lp, Rp] = twin(f); let cache = null; const N = 30000;
    function upd() {
      const fam = getF(), tau = sT.value, nu = sN.value, th = FAM[fam].par(tau), key = [fam, tau, nu].join('|');
      if (!cache || cache.key !== key) { const g = rng(77), smp = sampler(fam, th, nu), U = new Float64Array(N), V = new Float64Array(N); for (let i = 0; i < N; i++) { const [u, v] = smp(g); U[i] = clampU(u); V[i] = clampU(v); } cache = { key, U, V }; }
      const { U, V } = cache, us = [], up = [], lo = [], cnt = {};
      for (let k = 0; k <= 39; k++) {
        const u = 0.8 + k * 0.005; let a = 0, b = 0, c = 0, d = 0;
        for (let i = 0; i < N; i++) { if (U[i] > u) { a++; if (V[i] > u) b++; } if (U[i] < 1 - u) { c++; if (V[i] < 1 - u) d++; } }
        us.push(u); up.push([u, b / a]); lo.push([u, d / c]); cnt[k] = [a, b, c, d];
      }
      const [cu, cl] = chiLim(fam, th, nu), col = FAMC[fam];
      const pts = []; for (let i = 0; i < 1500; i++) pts.push([normInv(U[i]), normInv(V[i])]);
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [-3.8, 3.8], label: 'Φ⁻¹(U)', format: n0, ticks: 5 }, y: { domain: [-3.8, 3.8], label: 'Φ⁻¹(V)', format: n0 },
        legend: [{ label: `${FAM[fam].name}-kopula, τ = ${n2(tau)}`, color: col, point: true }], series: [scat(pts, col, 2, 0.5)] });
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0.8, 1], label: 'küszöb u', format: n2, ticks: 4 }, y: { domain: [0, 1], label: 'feltételes valószínűség', format: fu },
        legend: [{ label: 'felső farok: P(V > u | U > u)', color: C2 }, { label: 'alsó farok: P(V < 1 − u | U < 1 − u)', color: C1 }, { label: 'határérték u → 1 (szaggatott)', color: MUTED }],
        series: [{ type: 'line', data: up, color: C2, width: 2, name: 'felső' }, { type: 'line', data: lo, color: C1, width: 2, name: 'alsó' },
          { type: 'hline', value: cu, color: C2, dash: '6 4', width: 1.5 }, { type: 'hline', value: cl, color: C1, dash: '6 4', width: 1.5 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>u = ${n3(p[0])}<br>${n3(p[1])}` });
      const k95 = 30, k99 = 38, [a, b, c, d] = cnt[k95];
      f.out.innerHTML = `<span>paraméter: <b>${fam === 'gauss' || fam === 't' ? 'ρ' : 'ϑ'} = ${n3(th)}</b></span><span>felső farokfüggés χ<sub>U</sub>: <b>${n3(cu)}</b></span><span>alsó χ<sub>L</sub>: <b>${n3(cl)}</b></span><span>u = 0,99-nél mért: felső <b>${n3(up[k99][1])}</b>, alsó <b>${n3(lo[k99][1])}</b></span>`;
      const steps = [[`A(z) ${FAM[fam].name}-kopula paramétere τ = ${n2(tau)} mellett${fam === 't' ? ` (a t-kopulánál a szabadságfok külön paraméter: ν = ${nu})` : ''}:`, parTex(fam, tau)],
        [`A felső farok empirikus mérése u = 0,95-nél: ${a} pontban (a ${N}-ből) U > 0,95, és ezek közül ${b}-ben V is 0,95 fölött van. Függetlenségnél ez az arány 1 − u = 0,05 lenne:`, String.raw`P(V \gt 0{,}95 \mid U \gt 0{,}95) \approx \frac{${b}}{${a}} = ${F(b / a, 3)}`],
        [`Ugyanez az alsó farokban (${c} pont, ahol U < 0,05, ebből ${d}-ben V is):`, String.raw`P(V \lt 0{,}05 \mid U \lt 0{,}05) \approx \frac{${d}}{${c}} = ${F(d / c, 3)}`]];
      if (fam === 'gauss') steps.push(['A Gauss-kopulának |ρ| < 1 esetén nincs farokfüggése: a görbék u → 1-re nullához tartanak. A határérték azonban lassan jön el, ezért u = 0,99-nél még pozitív értéket mérünk. A kockázatkezelés szempontjából a lényeg: a legszélsőbb napokon a Gauss-kopula szerint a közös esés majdnem olyan valószínűtlen, mintha az eszközök függetlenek volnának.', String.raw`\chi_U = \chi_L = \lim_{u \to 1}P(V \gt u \mid U \gt u) = 0`]);
      else if (fam === 't') { const arg = Math.sqrt((nu + 1) * (1 - th) / (1 + th)); steps.push(['A t-kopula szimmetrikus: a két farok együtthatója azonos és pozitív. Kisebb ν (vastagabb farok) vagy nagyobb ρ nagyobb farokfüggést ad:', String.raw`\chi = 2\,t_{\nu + 1}\Big(-\sqrt{\frac{(\nu + 1)(1 - \rho)}{1 + \rho}}\Big) = 2\,t_{${nu + 1}}\big(-${F(arg, 3)}\big) = ${F(cu, 3)}`]); }
      else if (fam === 'clayton') steps.push(['A Clayton-kopulának csak alsó farokfüggése van: a közös nagy esések gyakoriak, a közös nagy emelkedések nem. A felső farok görbéje csak lassan tart a nullához: erős függésnél u = 0,99-nél még messze van tőle, ezért véges mintából a farokfüggés hiányát nehéz kimutatni.', String.raw`\chi_L = 2^{-1/\vartheta} = 2^{-1/${F(th, 3)}} = ${F(cl, 3)}, \qquad \chi_U = 0`]);
      else steps.push(['A Gumbel-kopulának csak felső farokfüggése van (extrémérték-kopula): a nagy értékek jönnek együtt. Az alsó farok görbéje csak lassan tart a nullához: erős függésnél u = 0,99-nél még messze van tőle, ezért véges mintából a farokfüggés hiányát nehéz kimutatni.', String.raw`\chi_U = 2 - 2^{1/\vartheta} = 2 - 2^{1/${F(th, 3)}} = ${F(cu, 3)}, \qquad \chi_L = 0`]);
      const all = ['gauss', 't', 'clayton', 'gumbel'].map(k => [k, chiLim(k, FAM[k].par(tau), nu)]);
      steps.push([`Ugyanilyen τ = ${n2(tau)} mellett a négy család farokfüggése nagyon különböző, pedig a „szokásos” függési mutató mindegyiknél azonos. Ezért nem elég a korreláció a közös szélsőséges mozgások leírására:`,
        String.raw`\begin{gathered}\chi_L:\ \text{Gauss } 0, \ \ t_{${nu}}\ ${F(all[1][1][1], 3)}, \ \ \text{Clayton } ${F(all[2][1][1], 3)}, \ \ \text{Gumbel } 0 \\[3pt] \chi_U:\ \text{Gauss } 0, \ \ t_{${nu}}\ ${F(all[1][1][0], 3)}, \ \ \text{Clayton } 0, \ \ \text{Gumbel } ${F(all[3][1][0], 3)}\end{gathered}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Rangkorrelációk ----------
  function vizTau(root) {
    const f = frame(root, 'Pearson, Spearman és Kendall: melyik mit bír ki?', 'Normális (X, Y) minta (n = 100, Gauss-kopula ρ paraméterrel). A k csúszka az Y-ra egy szigorúan növekvő torzítást alkalmaz: g(y) = (exp(k·y) − 1)/k. A kiugró pont gomb egy (5, −5) pontot ad a mintához (torzítás előtt). Jobb oldalon a három mutató, a szaggatott vízszintes jelek az elméleti értékek torzítás nélküli normális peremekre.');
    const sR = slider(f.ctr, { label: 'ρ (a Gauss-kopula paramétere)', min: -0.95, max: 0.95, step: 0.05, value: 0.6, format: n2 }, upd);
    const sK = slider(f.ctr, { label: 'monoton torzítás k', min: 0, max: 2, step: 0.1, value: 0, format: n1 }, upd);
    let out = false, seed = 1;
    const [bO] = buttons(f, [['Kiugró pont be/ki', () => { out = !out; bO.classList.toggle('on', out); upd(); }], ['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const rho = sR.value, k = sK.value, n = 100, g = rng(5 + seed * 71), s = Math.sqrt(1 - rho * rho), gk = y => k < 1e-9 ? y : (Math.exp(k * y) - 1) / k;
      const X = [], Z = []; for (let i = 0; i < n; i++) { const z1 = normal(g); X.push(z1); Z.push(rho * z1 + s * normal(g)); }
      if (out) { X.push(5); Z.push(-5); }
      const Y = Z.map(gk), m = X.length;
      const K = kendall(X, Y), rS = spearman(X, Y), rP = pearson(X, Y), r0 = pearson(X, Z), tauT = 2 / Math.PI * Math.asin(rho), rsT = 6 / Math.PI * Math.asin(rho / 2);
      const rx = ranks(X), ry = ranks(Y); let d2 = 0; for (let i = 0; i < m; i++) d2 += (rx[i] - ry[i]) ** 2;
      const sy = Y.slice().sort((a, b) => a - b), y0 = sy[0], y1 = sy[m - 1], py = (y1 - y0) * 0.06;
      const xs = X.slice().sort((a, b) => a - b), px = (xs[m - 1] - xs[0]) * 0.06;
      const main = X.slice(0, n).map((x, i) => [x, Y[i]]);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [xs[0] - px, xs[m - 1] + px], label: 'X', format: n1, ticks: 5 }, y: { domain: [y0 - py, y1 + py], label: k > 0 ? `Y = g(Z), k = ${n1(k)}` : 'Y', format: (y1 - y0) > 20 ? n0 : n1 },
        legend: out ? [{ label: 'minta', color: C1, point: true }, { label: 'kiugró pont', color: C2, point: true }] : [{ label: 'minta', color: C1, point: true }],
        series: [{ type: 'points', data: main, color: C1, r: 3, ring: false, opacity: 0.75 }].concat(out ? [{ type: 'points', data: [[X[n], Y[n]]], color: C2, r: 6 }] : []),
        tooltip: p => `X = ${n2(p[0])}<br>Y = ${n2(p[1])}` });
      const bar = (x, v, c) => ({ type: 'segment', from: [x, 0], to: [x, v], color: c, width: 26 });
      const th = (x, v) => ({ type: 'segment', from: [x - 0.32, v], to: [x + 0.32, v], color: MUTED, width: 2, dash: '5 3' });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.3, 3.7], label: 'Pearson · Spearman · Kendall', format: () => '', ticks: 1 }, y: { domain: [-1, 1], label: 'érték', format: n1 },
        legend: [{ label: `Pearson ${n2(rP)}`, color: C3 }, { label: `Spearman ${n2(rS)}`, color: C1 }, { label: `Kendall ${n2(K.tau)}`, color: C2 }, { label: 'elméleti (normális peremek)', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, bar(1, rP, C3), bar(2, rS, C1), bar(3, K.tau, C2), th(1, rho), th(2, rsT), th(3, tauT)] });
      f.out.innerHTML = `<span>Pearson: <b>${n3(rP)}</b></span><span>Spearman: <b>${n3(rS)}</b></span><span>Kendall: <b>${n3(K.tau)}</b></span><span>elméleti τ = <b>${n3(tauT)}</b>, ρ<sub>S</sub> = <b>${n3(rsT)}</b></span>`;
      const pairs = m * (m - 1) / 2, steps = [
        [`Kendall-τ: mind a ${pairs} pár közül azok, amelyek mindkét koordinátában azonos irányba térnek el (konkordáns, C), mínusz az ellentétesek (diszkordáns, D), a párok számával osztva:`, String.raw`\hat\tau = \frac{C - D}{\binom{n}{2}} = \frac{${K.c} - ${K.d}}{${pairs}} = ${F(K.tau, 4)}`],
        ['Spearman-ρ: a rangok Pearson-korrelációja. Kötések nélkül a rangkülönbségek (\\(d_i\\)) négyzetösszegéből is számolható:', String.raw`\hat\rho_S = 1 - \frac{6\sum_i d_i^2}{n(n^2 - 1)} = 1 - \frac{6\cdot ${d2}}{${m}\cdot(${m}^2 - 1)} = ${F(1 - 6 * d2 / (m * (m * m - 1)), 4)}`],
        ['Normális peremek mellett (Gauss-kopula) mindkét rangmutató a ρ paraméter függvénye. Ezekhez közel van a mért érték, ha nincs kiugró pont:', String.raw`\tau = \frac{2}{\pi}\arcsin\rho = \frac{2}{\pi}\arcsin(${F(rho)}) = ${F(tauT, 3)}, \qquad \rho_S = \frac{6}{\pi}\arcsin\frac{\rho}{2} = ${F(rsT, 3)}`],
      ];
      if (k > 0) steps.push([`A \\(g_k\\) torzítás szigorúan növekvő, ezért egyetlen pár irányát sem változtatja meg: a két rangmutató pontosan ugyanaz, mint torzítás nélkül. A Pearson-korreláció viszont megváltozik, mert a lineáris kapcsolatot méri, a torzított Y pedig már nem lineáris függvénye a közös komponensnek:`, String.raw`r(X, Z) = ${F(r0, 3)} \;\longrightarrow\; r\big(X, g_{${F(k, 1)}}(Z)\big) = ${F(rP, 3)}`]);
      else steps.push(['Állítsd a k csúszkát 0 fölé: a monoton torzítás után a Pearson-korreláció megváltozik, a két rangmutató viszont egyáltalán nem (ez az invariancia a kopula definíciójából következik).', String.raw`g_0(y) = y \quad\Rightarrow\quad r(X, Y) = ${F(rP, 3)}`]);
      if (out) {
        const X0 = X.slice(0, n), Y0 = Y.slice(0, n), p0 = pearson(X0, Y0), t0 = kendall(X0, Y0).tau;
        steps.push(['Egyetlen kiugró pont hatása: a Pearson-korreláció a négyzetes eltérések miatt nagyon érzékeny, a Kendall-τ-ban viszont a pont csak n páron keresztül számít, mindegyikben legfeljebb ±1 szavazattal:', String.raw`r: ${F(p0, 3)} \to ${F(rP, 3)}, \qquad \hat\tau: ${F(t0, 3)} \to ${F(K.tau, 3)}`]);
      } else steps.push(['Kapcsold be a kiugró pontot: a Pearson-korreláció nagyot változik, a Kendall-τ alig.', String.raw`\text{kiugró pont nélkül: } r = ${F(rP, 3)}, \ \hat\tau = ${F(K.tau, 3)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. Illesztés és K-függvény ----------
  const NUG = [2, 3, 4, 6, 8, 12, 20, 30];
  function eStat(U, V) { const n = U.length, E = new Float64Array(n); for (let j = 0; j < n; j++) { let c = 0; const a = U[j], b = V[j]; for (let i = 0; i < n; i++) if (U[i] < a && V[i] < b) c++; E[j] = c / n; } return E; }
  const TG = Array.from({ length: 101 }, (_, k) => k / 100);
  const Kcurve = E => { const s = Float64Array.from(E).sort(), n = s.length; let j = 0; return TG.map(t => { while (j < n && s[j] <= t + 1e-12) j++; return j / n; }); };
  function vizFit(root) {
    const f = frame(root, 'Pszeudo-likelihood, AIC és a Kendall-féle K-függvény', 'Egy választott „valódi” kopulából n pontot szimulálunk, és csak a rangjaikat (pszeudo-megfigyeléseket) használjuk. Mind a négy családot maximum pszeudo-likelihooddal illesztjük (a t-kopulánál ν-t rácson profilozzuk). Bal oldalon K(t) − t: a szürke vonal az empirikus K-függvény, a színesek az illesztett családoké (Claytonnál és Gumbelnél zárt alakban, Gaussnál és t-nél 1500 szimulált pontból). Jobb oldalon az AIC különbsége a legjobbtól és a Cramér–von Mises-távolság a K-függvények között.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'minta mérete n', min: 200, max: 2000, step: 50, value: 750, format: n0 }, go);
    const sT = slider(f.ctr, { label: 'valódi Kendall-τ', min: 0.2, max: 0.8, step: 0.05, value: 0.5, format: n2 }, go);
    const getF = choice(f, [['t', 'valódi: t₄'], ['gauss', 'valódi: Gauss'], ['clayton', 'valódi: Clayton'], ['gumbel', 'valódi: Gumbel']], 't', upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const tq = {};
    const qtab = (n, nu) => { const k = n + '|' + nu; if (!tq[k]) { const a = new Float64Array(n + 1); for (let r = 1; r <= n; r++) a[r] = nu ? tInvC(r / (n + 1), nu) : normInv(r / (n + 1)); tq[k] = a; } return tq[k]; };
    function upd() {
      const fam0 = getF(), tau = sT.value, n = sN.value, g = rng(17 + seed * 131), smp = sampler(fam0, FAM[fam0].par(tau), 4);
      const U0 = [], V0 = []; for (let i = 0; i < n; i++) { const [u, v] = smp(g); U0.push(u); V0.push(v); }
      const RU = ranks(U0), RV = ranks(V0), U = RU.map(r => r / (n + 1)), V = RV.map(r => r / (n + 1));
            // Gauss
      const zq = qtab(n, 0), zx = RU.map(r => zq[r]), zy = RV.map(r => zq[r]);
      const llG = r => { const q = 1 - r * r; let s = 0; for (let i = 0; i < n; i++) s += -(r * r * (zx[i] * zx[i] + zy[i] * zy[i]) - 2 * r * zx[i] * zy[i]) / (2 * q); return s - 0.5 * n * Math.log(q); };
      const rG = golden(llG, -0.98, 0.98, 45), res = { gauss: { th: rG, ll: llG(rG), k: 1 } };
      // t: ν rácson profilozva
      let bt = null; const tll = {};
      for (const nu of NUG) {
        const q = qtab(n, nu), x = RU.map(r => q[r]), y = RV.map(r => q[r]); let marg = 0; for (let i = 0; i < n; i++) marg += tPdfLog(x[i], nu) + tPdfLog(y[i], nu);
        const c0 = lgamma((nu + 2) / 2) - lgamma(nu / 2) - Math.log(nu * Math.PI);
        const ll = r => { const qq = 1 - r * r; let s = 0; for (let i = 0; i < n; i++) s -= (nu + 2) / 2 * Math.log(1 + (x[i] * x[i] - 2 * r * x[i] * y[i] + y[i] * y[i]) / (nu * qq)); return s + n * (c0 - 0.5 * Math.log(qq)) - marg; };
        const r = golden(ll, -0.98, 0.98, 40), l = ll(r); tll[nu] = l; if (!bt || l > bt.ll) bt = { th: r, nu, ll: l, k: 2 };
      }
      res.t = bt;
      // Clayton és Gumbel (log-paraméteren)
      const llC = lt => { const t = Math.exp(lt); let s = 0; for (let i = 0; i < n; i++) s += logc('clayton', t, 0, U[i], V[i]); return s; };
      const lc = golden(llC, Math.log(0.01), Math.log(30), 45); res.clayton = { th: Math.exp(lc), ll: llC(lc), k: 1 };
      const llU = lt => { const t = 1 + Math.exp(lt); let s = 0; for (let i = 0; i < n; i++) s += logc('gumbel', t, 0, U[i], V[i]); return s; };
      const lu = golden(llU, Math.log(1e-3), Math.log(20), 45); res.gumbel = { th: 1 + Math.exp(lu), ll: llU(lu), k: 1 };
      const fams = ['gauss', 't', 'clayton', 'gumbel'];
      fams.forEach(k => { res[k].aic = -2 * res[k].ll + 2 * res[k].k; });
      const best = fams.reduce((a, k) => res[k].aic < res[a].aic ? k : a, 'gauss'), amin = res[best].aic;
      // K-függvények
      const Kn = Kcurve(eStat(U, V)), Kf = {};
      Kf.clayton = TG.map(t => t <= 0 ? 0 : t + (t - Math.pow(t, res.clayton.th + 1)) / res.clayton.th);
      Kf.gumbel = TG.map(t => t <= 0 ? 0 : t - t * Math.log(t) / res.gumbel.th);
      ['gauss', 't'].forEach(k => { const gs = rng(999), sm = sampler(k, res[k].th, res[k].nu || 4), a = [], b = []; for (let i = 0; i < 1500; i++) { const [u, v] = sm(gs); a.push(u); b.push(v); } Kf[k] = Kcurve(eStat(a, b)); });
      const cvm = {}; fams.forEach(k => { let s = 0; for (let j = 0; j < TG.length; j++) s += (Kf[k][j] - Kn[j]) ** 2 * (j === 0 || j === TG.length - 1 ? 0.5 : 1); cvm[k] = n * s / (TG.length - 1); });
      const ymax = Math.max(...Kn.map((v, j) => v - TG[j]), ...fams.flatMap(k => Kf[k].map((v, j) => v - TG[j]))) * 1.15;
      const lab = { gauss: 'Gauss', t: `t (ν = ${res.t.nu})`, clayton: 'Clayton', gumbel: 'Gumbel' };
      const tl = k => k === 't' ? String.raw`t\ (\nu = ${res.t.nu})` : String.raw`\text{${lab[k]}}`;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 't', format: fu, ticks: 5 }, y: { domain: [0, ymax], label: 'K(t) − t', format: fa },
        legend: [{ label: 'empirikus', color: MUTED }].concat(fams.map(k => ({ label: lab[k], color: FAMC[k] }))),
        series: [{ type: 'line', data: TG.map((t, j) => [t, Kn[j] - t]), color: MUTED, width: 4, name: 'empirikus' }].concat(fams.map(k => ({ type: 'line', data: TG.map((t, j) => [t, Kf[k][j] - t]), color: FAMC[k], width: 1.8, name: lab[k] }))),
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n2(p[0])}<br>K(t) − t = ${n3(p[1])}` });
      const dmax = Math.max(...fams.map(k => res[k].aic - amin)), cmax = Math.max(...fams.map(k => cvm[k]));
      Rp.innerHTML = hbarsHTML('ΔAIC = AIC − legkisebb AIC (0 = a választott modell)', fams.map(k => [lab[k], res[k].aic - amin, FAMC[k], k === best ? 'legjobb' : n1(res[k].aic - amin)]), dmax)
        + hbarsHTML('Cramér–von Mises-távolság a K-függvények között (kisebb = jobb illeszkedés)', fams.map(k => [lab[k], cvm[k], FAMC[k], n3(cvm[k])]), cmax);
      const K = kendall(U, V);
      f.out.innerHTML = `<span>empirikus τ: <b>${n3(K.tau)}</b></span><span>Gauss ρ: <b>${n3(res.gauss.th)}</b></span><span>t: ρ = <b>${n3(res.t.th)}</b>, ν = <b>${res.t.nu}</b></span><span>Clayton ϑ: <b>${n3(res.clayton.th)}</b></span><span>Gumbel ϑ: <b>${n3(res.gumbel.th)}</b></span><span>AIC szerint: <b>${lab[best]}</b></span>`;
      const j2 = 20, rU1 = RU[0], rV1 = RV[0];
      const aicRow = k => String.raw`${tl(k)}: &\ {-2}\cdot(${F(res[k].ll, 1)}) + 2\cdot ${res[k].k} = ${F(res[k].aic, 1)}`;
      const steps = [
        ['A peremeket nem modellezzük: az első megfigyelés pszeudo-megfigyelése a rangjaiból (a valódi peremek helyett az empirikus eloszlásfüggvény):', String.raw`(\hat U_1, \hat V_1) = \Big(\frac{${rU1}}{${n + 1}}, \frac{${rV1}}{${n + 1}}\Big) = (${F(U[0], 4)},\ ${F(V[0], 4)})`],
        [`Pszeudo-log-likelihood: a kopulasűrűség logaritmusának összege a pszeudo-megfigyeléseken. A paramétert ennek maximuma adja (aranymetszéses kereséssel). Például a Claytonnál:`, String.raw`\ell(\vartheta) = \sum_{i=1}^{n}\ln c_\vartheta(\hat U_i, \hat V_i), \qquad \max_\vartheta \ell = \ell(${F(res.clayton.th, 3)}) = ${F(res.clayton.ll, 1)}`],
        ['A t-kopulánál két paraméter van: minden ν-re a ρ szerinti maximumot keressük (profil-likelihood), majd a legjobb ν-t választjuk:', String.raw`\ell_{\max}(\nu):\ ${NUG.map(v => `${v} \\mapsto ${F(tll[v], 1)}`).join(',\\ ')} \;\Rightarrow\; \nu = ${res.t.nu}`],
        ['Akaike-kritérium: a log-likelihoodot a paraméterek számával (k) büntetjük, a kisebb a jobb. A t-kopula egy plusz paraméterért csak akkor jobb, ha legalább 1-gyel nagyobb a log-likelihoodja:', String.raw`\begin{aligned}${fams.map(aicRow).join(' \\\\ ')}\end{aligned}`],
        ['Illeszkedésvizsgálat a K-függvénnyel: \\(E_j\\) azt méri, a minta hányad része van a j-edik pont „bal alsó” negyedében; \\(K_n\\) ezek empirikus eloszlásfüggvénye. Függetlenségnél K(t) = t − t ln t, erősebb pozitív függésnél K(t) − t kisebb. Egy pontban összevetve:', String.raw`K_n(0{,}2) = ${F(Kn[j2], 3)}, \qquad K_{${tl(best)}}(0{,}2) = ${F(Kf[best][j2], 3)}`],
        ['A Cramér–von Mises-statisztika a két K-függvény négyzetes eltérésének integrálja (trapézszabállyal, 100 részintervallumon). A p-értékhez paraméteres vagy súlyozott bootstrap kell, mert a becsült paraméter miatt az eloszlása nem standard:', String.raw`S_n = n\int_0^1\big(K_n(t) - K_{\hat\vartheta}(t)\big)^2dt:\quad ${fams.map(k => `${tl(k)} \\ ${F(cvm[k], 3)}`).join(',\\ \\ ')}`],
      ];
      steps.push([best === fam0 ? `Az AIC a valódi családot (${FAM[fam0].name}) választotta. Kis mintánál vagy kis τ-nál a családok nehezen különböztethetők meg; próbáld n = 200-zal és több új mintával.` : `Most az AIC nem a valódi családot (${FAM[fam0].name}) választotta, hanem ezt: ${lab[best]}. Ez kis mintánál vagy hasonló alakú családoknál előfordul (például a t₄ és a Gauss közepes τ-nál csak a farokban tér el); nagyobb n-nel ritkább.`, String.raw`\Delta\mathrm{AIC}_{\text{valódi}} = ${F(res[fam0].aic - amin, 1)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Kockázat: közös összeomlás és VaR ----------
  const RF = [['gauss', 'Gauss', C3], ['t', 't₄', C1], ['clayton', 'Clayton', C4], ['sgumbel', 'forgatott Gumbel', C2]];
  function Cpp(fam, th, p) {
    if (fam === 'clayton') return Math.pow(2 * Math.pow(p, -th) - 1, -1 / th);
    if (fam === 'sgumbel') return 2 * p + Math.expm1(Math.pow(2, 1 / th) * Math.log1p(-p));
    // Gauss és t: C(p, p) = ∫₀ᵖ P(V ≤ p | U = u) du, felezőpont-szabály u = p·w helyettesítéssel
    const M = 400, r = th, s = Math.sqrt(1 - r * r); let sum = 0;
    if (fam === 'gauss') { const a = normInv(p); for (let k = 0; k < M; k++) { const x = normInv(p * (k + 0.5) / M); sum += normCdf((a - r * x) / s); } }
    else { const nu = 4, a = t4q(p); for (let k = 0; k < M; k++) { const x = t4q(p * (k + 0.5) / M); sum += tCdf((a - r * x) / Math.sqrt((nu + x * x) * (1 - r * r) / (nu + 1)), nu + 1); } }
    return p * sum / M;
  }
  function vizRisk(root) {
    const f = frame(root, 'Ugyanaz a τ, más kopula: közös összeomlás és portfólió-VaR', 'Két eszköz napi hozama, mindkettő t₄ peremű, 1% szórással. A négy kopulát ugyanarra a Kendall-τ-ra állítjuk. A forgatott (túlélő) Gumbel-kopula az (1 − U, 1 − V) pár kopulája: a Gumbel felső farokfüggését az alsó farokba fordítja. Bal oldalon λ(p) = P(V ≤ p | U ≤ p): ha az egyik eszköz a legrosszabb p-ed részbe esik, mekkora eséllyel esik oda a másik is (pontos számítás). Jobb oldalon az egyenlő súlyú portfólió 99%-os VaR-ja, kopulánként 50 000 szimulált napból.');
    const go = later(upd);
    const sT = slider(f.ctr, { label: 'Kendall-τ', min: 0.1, max: 0.8, step: 0.05, value: 0.4, format: n2 }, go);
    const [Lp, Rp] = twin(f); let cache = null; const N = 50000, sc = 1 / Math.SQRT2;
    const lp = []; for (let k = 0; k <= 24; k++) lp.push(-3 + 2 * k / 24);
    const ptick = v => { const p = Math.pow(10, v); return p >= 0.0095 ? n0(100 * p) + '%' : n1(100 * p) + '%'; };
    function upd() {
      const tau = sT.value, pars = {}; RF.forEach(([k]) => { pars[k] = FAM[k === 'sgumbel' ? 'gumbel' : k].par(tau); });
      if (!cache || cache.tau !== tau) {
        const v = {}, g0 = rng(4242), ind = new Float64Array(N); for (let i = 0; i < N; i++) ind[i] = 0.5 * sc * (t4q(clampU(g0())) + t4q(clampU(g0())));
        v.ind = ind.sort();
        RF.forEach(([k]) => { const g = rng(4242), sm = sampler(k === 'sgumbel' ? 'gumbel' : k, pars[k], 4), a = new Float64Array(N);
          for (let i = 0; i < N; i++) { let [u, w] = sm(g); if (k === 'sgumbel') { u = 1 - u; w = 1 - w; } a[i] = 0.5 * sc * (t4q(clampU(u)) + t4q(clampU(w))); } v[k] = a.sort(); });
        cache = { tau, v };
      }
      const q01 = a => -a[Math.floor(0.01 * N)], VaR = {}; Object.keys(cache.v).forEach(k => VaR[k] = q01(cache.v[k]));
      const lam = {}; RF.forEach(([k]) => lam[k] = lp.map(v => [v, Cpp(k, pars[k], Math.pow(10, v)) / Math.pow(10, v)]));
      const ym = Math.min(1, Math.max(...RF.flatMap(([k]) => lam[k].map(p => p[1]))) * 1.12);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-3, -1], label: 'p (logaritmikus skála)', format: ptick, ticks: 3 }, y: { domain: [0, ym], label: 'λ(p) = P(V ≤ p | U ≤ p)', format: fa },
        legend: RF.map(([k, nm, c]) => ({ label: nm, color: c })).concat([{ label: 'függetlenség: λ = p', color: MUTED }]),
        series: RF.map(([k, nm, c]) => ({ type: 'line', data: lam[k], color: c, width: 2, name: nm })).concat([{ type: 'line', data: lp.map(v => [v, Math.pow(10, v)]), color: MUTED, width: 1.5, dash: '4 4', name: 'független' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>p = ${pct(Math.pow(10, p[0]), 2)}<br>λ = ${n3(p[1])}` });
      const vmax = Math.max(...Object.values(VaR));
      Rp.innerHTML = hbarsHTML('Az egyenlő súlyú portfólió 99%-os egynapos VaR-ja', [['független', VaR.ind, MUTED, pv(VaR.ind)]].concat(RF.map(([k, nm, c]) => [nm, VaR[k], c, pv(VaR[k])])), vmax)
        + hbarsHTML('Mindkét eszköz a legrosszabb 1%-ban: C(0,01; 0,01)', [['független', 1e-4, MUTED, pct(1e-4, 2)]].concat(RF.map(([k, nm, c]) => { const v = Cpp(k, pars[k], 0.01); return [nm, v, c, pct(v, 2)]; })), Math.max(...RF.map(([k]) => Cpp(k, pars[k], 0.01))));
      const c01 = {}; RF.forEach(([k]) => c01[k] = Cpp(k, pars[k], 0.01));
      f.out.innerHTML = `<span>99% VaR: Gauss <b>${pv(VaR.gauss)}</b>, t₄ <b>${pv(VaR.t)}</b>, Clayton <b>${pv(VaR.clayton)}</b>, forgatott Gumbel <b>${pv(VaR.sgumbel)}</b></span><span>független: <b>${pv(VaR.ind)}</b></span>`;
      const thC = pars.clayton, thG = pars.sgumbel, chiT = 2 * tCdf(-Math.sqrt(5 * (1 - pars.t) / (1 + pars.t)), 5);
      explain(f.calc, null, [
        [`A négy kopula paramétere ugyanabból a τ = ${n2(tau)}-ből:`, String.raw`\rho_{\text{Gauss}} = \rho_{\text{t}} = \sin\Big(\frac{\pi}{2}\tau\Big) = ${F(pars.gauss, 3)}, \qquad \vartheta_{\text{Clayton}} = \frac{2\tau}{1 - \tau} = ${F(thC, 3)}, \qquad \vartheta_{\text{Gumbel}} = \frac{1}{1 - \tau} = ${F(thG, 3)}`],
        ['Annak valószínűsége, hogy mindkét eszköz a saját legrosszabb 1%-ába esik, csak a kopulán múlik: C(p, p). A Claytonnál ez zárt alakú:', String.raw`C(0{,}01;\ 0{,}01) = \big(2\cdot 0{,}01^{-\vartheta} - 1\big)^{-1/\vartheta} = \big(2\cdot 0{,}01^{-${F(thC, 3)}} - 1\big)^{-1/${F(thC, 3)}} = ${F(c01.clayton, 5)}`],
        ['A forgatott Gumbelnél a túlélő kopula képletét használjuk; a Gauss- és a t-kopulánál a feltételes eloszlást (h-függvényt) integráljuk numerikusan:', String.raw`C^{\text{forg}}(p, p) = 2p - 1 + C_{\text{Gumbel}}(1 - p, 1 - p) = 2p - 1 + (1 - p)^{2^{1/\vartheta}} = ${F(c01.sgumbel, 5)}`],
        ['Feltételes valószínűséggé alakítva (osztva p = 0,01-dal): függetlenségnél 0,01 lenne. A négy kopula ugyanazon τ mellett nagyon különböző „együttes összeomlást” jósol:', String.raw`\lambda(0{,}01):\ \text{Gauss } ${F(c01.gauss / 0.01, 3)}, \ \ t_4\ ${F(c01.t / 0.01, 3)}, \ \ \text{Clayton } ${F(c01.clayton / 0.01, 3)}, \ \ \text{forg. Gumbel } ${F(c01.sgumbel / 0.01, 3)}`],
        ['A p → 0 határérték az alsó farokfüggési együttható. A Gauss-görbe a bal oldali ábrán lassan nullához tart, a többi pozitív szinthez:', String.raw`\chi_L:\ \text{Gauss } 0, \ \ t_4\ ${F(chiT, 3)}, \ \ \text{Clayton } 2^{-1/\vartheta} = ${F(Math.pow(2, -1 / thC), 3)}, \ \ \text{forg. Gumbel } 2 - 2^{1/\vartheta} = ${F(2 - Math.pow(2, 1 / thG), 3)}`],
        [`A VaR-hoz szimulálunk: minden napra egy (U, V) párt húzunk a kopulából, a peremeket a t₄-kvantilissel állítjuk elő (a t₄ szórása √2, ezért osztunk vele), és a portfólióhozam 1%-os kvantilisének ellentettje a VaR:`, String.raw`R_i = 1\%\cdot\frac{t_4^{-1}(U_i)}{\sqrt{2}}, \quad R_p = \frac{R_1 + R_2}{2}, \quad \mathrm{VaR}_{99\%} = -q_{0{,}01}(R_p):\ \ \text{Gauss } ${F(VaR.gauss, 2)}\%,\ \ t_4\ ${F(VaR.t, 2)}\%`],
        [`A peremek és a τ ugyanaz, a VaR mégis ${pv(Math.min(VaR.gauss, VaR.t, VaR.clayton, VaR.sgumbel))} és ${pv(Math.max(VaR.gauss, VaR.t, VaR.clayton, VaR.sgumbel))} között mozog, csak a kopula választása miatt. Egy CDO szenior tranche-ánál ez a hatás sokszorosan felnagyítódik, mert ott éppen a nagyon sok egyidejű csőd valószínűsége számít.`, String.raw`\frac{\mathrm{VaR}^{t_4}}{\mathrm{VaR}^{\text{Gauss}}} = \frac{${F(VaR.t, 2)}}{${F(VaR.gauss, 2)}} = ${F(VaR.t / VaR.gauss, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Vine: háromdimenziós D-vine ----------
  const hClay = (u, v, th) => Math.pow(v, -th - 1) * Math.pow(Math.pow(u, -th) + Math.pow(v, -th) - 1, -1 / th - 1); // P(U ≤ u | V = v)
  const hClayInv = (w, v, th) => Math.pow(Math.pow(v, -th) * (Math.pow(w, -th / (1 + th)) - 1) + 1, -1 / th);
  function hGum(u, v, th) { const a = -Math.log(u), b = -Math.log(v), A = Math.pow(a, th) + Math.pow(b, th), C = Math.exp(-Math.pow(A, 1 / th)); return C * Math.pow(A, 1 / th - 1) * Math.pow(b, th - 1) / v; }
  function hGumInv(w, v, th) { let lo = 1e-12, hi = 1 - 1e-12; for (let k = 0; k < 60; k++) { const m = 0.5 * (lo + hi); if (hGum(m, v, th) < w) lo = m; else hi = m; } return 0.5 * (lo + hi); }
  const hGau = (u, v, r) => normCdf((normInv(u) - r * normInv(v)) / Math.sqrt(1 - r * r));
  const hGauInv = (w, v, r) => normCdf(r * normInv(v) + Math.sqrt(1 - r * r) * normInv(w));
  function vizVine(root) {
    const f = frame(root, 'Háromdimenziós D-vine: három páros kopulából egy együttes eloszlás', 'Az 1–2–3 sorrendű D-vine első fáján (1, 2) Clayton-, (2, 3) Gumbel-kopula, a második fán a 2-re feltételes (1, 3) pár Gauss-kopula. A mintavétel h-függvényekkel (feltételes eloszlásfüggvényekkel) és inverzeikkel történik, 1000 pontra. Bal oldalon a választott pár, jobb oldalon az (U₁, U₃) pár, amelyet nem adtunk meg közvetlenül: a szerkezetből következik.');
    const s12 = slider(f.ctr, { label: 'τ₁₂ (Clayton)', min: 0.05, max: 0.85, step: 0.05, value: 0.5, format: n2 }, upd);
    const s23 = slider(f.ctr, { label: 'τ₂₃ (Gumbel)', min: 0.05, max: 0.85, step: 0.05, value: 0.5, format: n2 }, upd);
    const s13 = slider(f.ctr, { label: 'τ₁₃|₂ (Gauss, feltételes)', min: -0.8, max: 0.8, step: 0.05, value: 0, format: n2 }, upd);
    const getP = choice(f, [['12', '(U₁, U₂): Clayton'], ['23', '(U₂, U₃): Gumbel'], ['c', 'feltételes pár: Gauss']], '12', upd);
    const [Lp, Rp] = twin(f); const n = 1000, g = rng(2024), W = []; for (let i = 0; i < n; i++) W.push([clampU(g()), clampU(g()), clampU(g())]);
    function upd() {
      const t12 = s12.value, t23 = s23.value, t13 = s13.value, th12 = FAM.clayton.par(t12), th23 = FAM.gumbel.par(t23), r = FAM.gauss.par(t13);
      const U1 = [], U2 = [], U3 = [], A = [], B = [];
      W.forEach(([w1, w2, w3]) => { const u1 = w1, u2 = clampU(hClayInv(w2, u1, th12)), a = clampU(hClay(u1, u2, th12)), b = clampU(hGauInv(w3, a, r)), u3 = hGumInv(b, u2, th23);
        U1.push(u1); U2.push(u2); U3.push(u3); A.push(a); B.push(b); });
      const P = getP(), L = P === '12' ? [U1, U2, 'U₁', 'U₂', C4] : P === '23' ? [U2, U3, 'U₂', 'U₃', C2] : [A, B, 'F(u₁ | u₂)', 'F(u₃ | u₂)', C3];
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: L[2], format: fu, ticks: 5 }, y: { domain: [0, 1], label: L[3], format: fu },
        legend: [{ label: P === 'c' ? 'a 2-re feltételes pár' : 'első fa, páros kopula', color: L[4], point: true }], series: [scat(L[0].map((u, i) => [u, L[1][i]]), L[4], 2, 0.55)] });
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'U₁', format: fu, ticks: 5 }, y: { domain: [0, 1], label: 'U₃', format: fu },
        legend: [{ label: '(U₁, U₃): a szerkezetből következik', color: C1, point: true }], series: [scat(U1.map((u, i) => [u, U3[i]]), C1, 2, 0.55)] });
      const k12 = kendall(U1, U2).tau, k23 = kendall(U2, U3).tau, k13 = kendall(U1, U3).tau, kc = kendall(A, B).tau;
      f.out.innerHTML = `<span>mért τ₁₂: <b>${n3(k12)}</b></span><span>mért τ₂₃: <b>${n3(k23)}</b></span><span>feltételes pár mért τ-ja: <b>${n3(kc)}</b></span><span>τ₁₃ (következmény): <b>${n3(k13)}</b></span>`;
      const [w1, w2, w3] = W[0];
      explain(f.calc, null, [
        ['A paraméterek a τ-kból (Clayton, Gumbel, Gauss):', String.raw`\vartheta_{12} = \frac{2\cdot ${F(t12)}}{1 - ${F(t12)}} = ${F(th12, 3)}, \quad \vartheta_{23} = \frac{1}{1 - ${F(t23)}} = ${F(th23, 3)}, \quad \rho_{13|2} = \sin\Big(\frac{\pi}{2}\cdot ${sg(t13, 2)}\Big) = ${F(r, 3)}`],
        ['Az első ponthoz három független egyenletes számot húzunk; az első koordináta maga az első:', String.raw`(w_1, w_2, w_3) = (${F(w1, 4)},\ ${F(w2, 4)},\ ${F(w3, 4)}), \qquad u_1 = w_1 = ${F(w1, 4)}`],
        ['A második koordináta: a Clayton-kopula h-függvényét (U₂ feltételes eloszlását U₁ = u₁ mellett) invertáljuk w₂-ben. Claytonnál ez zárt alakú:', String.raw`u_2 = h_{12}^{-1}(w_2 \mid u_1) = \Big(u_1^{-\vartheta}\big(w_2^{-\vartheta/(1+\vartheta)} - 1\big) + 1\Big)^{-1/\vartheta} = ${F(U2[0], 4)}`],
        ['A második fához a feltételes eloszlásfüggvény értéke: hol tart u₁ a 2-re feltételes eloszlásában (a Clayton h-függvénye):', String.raw`a = F(u_1 \mid u_2) = h_{12}(u_1 \mid u_2) = u_2^{-\vartheta - 1}\big(u_1^{-\vartheta} + u_2^{-\vartheta} - 1\big)^{-1/\vartheta - 1} = ${F(A[0], 4)}`],
        ['A második fán a Gauss-kopula inverz h-függvénye adja u₃ feltételes eloszlásfüggvény-értékét (a 2-re feltételes világban):', String.raw`b = F(u_3 \mid u_2) = h_{13|2}^{-1}(w_3 \mid a) = \Phi\Big(\rho\,\Phi^{-1}(a) + \sqrt{1 - \rho^2}\,\Phi^{-1}(w_3)\Big) = ${F(B[0], 4)}`],
        ['Végül a Gumbel-kopula h-függvényét invertáljuk (felezéses kereséssel, mert nincs zárt alakja): az a u₃, amelyre a 2-re feltételes eloszlásfüggvény értéke b:', String.raw`u_3 = h_{23}^{-1}(b \mid u_2), \qquad h_{23}(u_3 \mid u_2) = C(u_2, u_3)\frac{\big((-\ln u_2)^\vartheta + (-\ln u_3)^\vartheta\big)^{1/\vartheta - 1}(-\ln u_2)^{\vartheta - 1}}{u_2} = b \;\Rightarrow\; u_3 = ${F(U3[0], 4)}`],
        [`Ellenőrzés: a mért τ-k közel vannak a beállítottakhoz. Az (1, 3) pár τ-ja (${n3(k13)}) nem paraméter, hanem következmény: τ₁₃|₂ = 0 mellett is pozitív, mert 1 és 3 a közös 2-esen keresztül függ össze.`, String.raw`\hat\tau_{12} = ${F(k12, 3)}\ (${F(t12)}), \quad \hat\tau_{23} = ${F(k23, 3)}\ (${F(t23)}), \quad \hat\tau_{13|2} = ${F(kc, 3)}\ (${sg(t13, 2)}), \quad \hat\tau_{13} = ${F(k13, 3)}`],
      ]);
    }
    upd();
  }

  KT.topics['aring/kopula'] = {
    glossary: {
      defs: {
        C: ['C', 'Kopula: [0, 1]ᵈ-n értelmezett eloszlásfüggvény egyenletes peremekkel; az együttes eloszlás függési része.'],
        CF: ['C_F', 'Az F együttes eloszlás kopulája (Sklar tétele szerint folytonos peremeknél egyértelmű).'],
        cd: ['c', 'Kopulasűrűség: a kopula vegyes parciális deriváltja; az együttes sűrűség és a peremsűrűségek szorzatának hányadosa.'],
        Fi: ['Fᵢ', 'Az i-edik változó peremeloszlás-függvénye.'],
        Phi: ['Φ', 'A standard normális eloszlásfüggvény; Φ⁻¹ a kvantilisfüggvénye.'],
        phi: ['φ', 'Arkhimédeszi kopula generátora: szigorúan csökkenő, konvex, φ(1) = 0; C(u) = φ⁻¹(Σφ(uᵢ)).'],
        th: ['ϑ', 'A kopula paramétere (Clayton, Gumbel); nagyobb érték erősebb függést jelent.'],
        nu: ['ν', 'A t-eloszlás és a t-kopula szabadságfoka: kisebb ν vastagabb farkat és erősebb farokfüggést ad.'],
        tau: ['τ', 'Kendall-τ: a konkordáns és diszkordáns párok valószínűségének különbsége; csak a kopulától függ.'],
        rs: ['ρ_S', 'Spearman-ρ: a rangok (az F₁(X), F₂(Y) értékek) Pearson-korrelációja.'],
        chi: ['χ', 'Farokfüggési együttható: lim P(V > u | U > u), ha u → 1 (felső), illetve az alsó farokban; χ(u) ennek véges u-ra számolt változata.'],
        K: ['K(t)', 'Kendall-féle K-függvény: P(C(U₁, …, U_d) ≤ t); arkhimédeszi kopulára t − φ(t)/φ′(t).'],
        Kn: ['Kₙ', 'Az empirikus K-függvény: az E_j értékek empirikus eloszlásfüggvénye.'],
        Ej: ['E_j', 'Az j-edik megfigyelésnél minden koordinátában kisebb megfigyelések aránya (az empirikus kopula értéke ebben a pontban).'],
        kap: ['κₙ', 'Kendall-folyamat: √n-szer az illesztett és az empirikus K-függvény különbsége.'],
        Sn: ['Sₙ', 'Cramér–von Mises-statisztika: a Kendall-folyamat négyzetének integrálja; nagy érték rossz illeszkedést jelez.'],
        Uh: ['Pszeudo-megfigyelés', 'A rangokból számolt rang/(n + 1) érték: a valódi Uᵢ = Fᵢ(Xᵢ) becslése ismeretlen peremek mellett.'],
        psi: ['ψ', 'Laplace-transzformált (Marshall–Olkin-előállítás); ψ⁻¹ az arkhimédeszi kopula generátora.'],
        h: ['h', 'h-függvény: páros kopula feltételes eloszlásfüggvénye, h(u | v) = ∂C(u, v)/∂v.'],
        ell: ['ℓ', 'Pszeudo-log-likelihood: a kopulasűrűség logaritmusainak összege a pszeudo-megfigyeléseken.'],
        lam: ['λ(p)', 'P(V ≤ p | U ≤ p) = C(p, p)/p: az együttes összeomlás feltételes valószínűsége a p-szinten.'],
        aic: ['AIC', 'Akaike-kritérium: −2ℓ + 2k; a kisebb érték a jobb modell.'],
        Ei: ['Eᵢ', 'Független standard exponenciális változók (Marshall–Olkin-mintavétel).'],
        gk: ['g_k', 'Szigorúan növekvő torzítás: (e^{ky} − 1)/k; a rangokat nem változtatja.'],
      },
      symbols: [
        [String.raw`C_F`, 'CF'], [String.raw`(?<![A-Za-z\\{_])C(?=\()`, 'C'], [String.raw`(?<![A-Za-z\\{_])C_\\vartheta`, 'C'],
        [String.raw`(?<![A-Za-z\\{_])c(?=\()|(?<![A-Za-z\\{_])c_\\vartheta`, 'cd'], [String.raw`(?<![A-Za-z\\{_])F_[12id](?![0-9])`, 'Fi'],
        [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`\\varphi(?![A-Za-z])`, 'phi'], [String.raw`\\vartheta`, 'th'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`\\hat\\tau|\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\hat\\rho_S|\\rho_S`, 'rs'], [String.raw`\\chi_U|\\chi_L|\\chi(?![A-Za-z^])`, 'chi'],
        [String.raw`K_n`, 'Kn'], [String.raw`(?<![A-Za-z\\{_])K(?=\()`, 'K'], [String.raw`E_j`, 'Ej'], [String.raw`(?<![A-Za-z\\{_])E_i`, 'Ei'], [String.raw`\\kappa_n`, 'kap'], [String.raw`(?<![A-Za-z\\{_])S_n`, 'Sn'],
        [String.raw`\\hat U(?:_[1i])?|\\hat V(?:_[1i])?`, 'Uh'], [String.raw`\\psi(?![A-Za-z])`, 'psi'], [String.raw`(?<![A-Za-z\\{_])h_\{(?:12|23|13\|2)\}(?:\^\{-1\})?`, 'h'],
        [String.raw`\\ell(?![A-Za-z])`, 'ell'], [String.raw`\\lambda`, 'lam'], [String.raw`\\mathrm\{AIC\}`, 'aic'], [String.raw`g_k`, 'gk'],
      ],
      terms: [
        ['Sklar', 'Sklar tétele (1959)', 'Minden együttes eloszlás felírható a peremeloszlások és egy kopula összetételeként; folytonos peremeknél a kopula egyértelmű.'],
        ['Fréchet–Hoeffding', 'Fréchet–Hoeffding-korlátok', 'Minden kopula a max(u + v − 1, 0) (ellentétes mozgás) és a min(u, v) (komonoton mozgás) kopula közé esik.'],
        ['pszeudo-megfigyelés', 'Pszeudo-megfigyelés', 'rang/(n + 1): a peremeloszlás-értékek becslése a rangokból, a peremek modellezése nélkül.'],
        ['pszeudo-likelihood', 'Pszeudo-likelihood', 'A kopulasűrűség logaritmusainak összege a pszeudo-megfigyeléseken; a maximuma a kopulaparaméter becslése.'],
        ['farokfüggés', 'Farokfüggés', 'Annak határvalószínűsége, hogy az egyik változó szélső, ha a másik az: P(V > u | U > u), ha u → 1.'],
        ['elliptikus', 'Elliptikus eloszlás', 'Sűrűségének szintvonalai ellipszisek (normális, t); a kopulája elliptikus kopula.'],
        ['arkhimédeszi', 'Arkhimédeszi kopula', 'C(u) = φ⁻¹(Σφ(uᵢ)) alakú kopula egy φ generátorral (Clayton, Gumbel, Frank).'],
        ['generátor', 'Generátor', 'Az arkhimédeszi kopulát meghatározó csökkenő, konvex φ függvény, φ(1) = 0.'],
        ['Gauss-kopula', 'Gauss-kopula', 'A többdimenziós normális eloszlás kopulája; farokfüggése nincs (|ρ| < 1).'],
        ['t-kopula', 't-kopula', 'A többdimenziós t-eloszlás kopulája; szimmetrikus, pozitív farokfüggésű.'],
        ['Clayton', 'Clayton-kopula', 'Arkhimédeszi kopula alsó farokfüggéssel: a közös esések erősebben függnek.'],
        ['Gumbel', 'Gumbel-kopula', 'Arkhimédeszi és extrémérték-kopula felső farokfüggéssel; forgatva alsó farokfüggést ad.'],
        ['forgatott', 'Forgatott (túlélő) kopula', 'Az (1 − U, 1 − V) pár kopulája: a felső és az alsó farok szerepét felcseréli.'],
        ['C-vine', 'C-vine', 'Csillag szerkezetű vine: minden fán egy központi változóhoz kapcsolódik a többi.'],
        ['D-vine', 'D-vine', 'Út szerkezetű vine: a változók egy sorban, szomszédos párok kapcsolódnak.'],
        ['vine', 'Vine kopula', 'Páros kopulákból fák sorozatán felépített többdimenziós kopula (pair-copula construction).'],
        ['h-függvény', 'h-függvény', 'Páros kopula feltételes eloszlásfüggvénye: h(u | v) = ∂C(u, v)/∂v; a vine-ok mintavételének és sűrűségének építőköve.'],
        ['Rosenblatt', 'Rosenblatt-transzformáció', 'Egymás utáni feltételes eloszlásfüggvényekkel a függő vektort független egyenletesekké alakítja; illeszkedésvizsgálatra használjuk.'],
        ['Kendall-folyamat', 'Kendall-folyamat', '√n(K_illesztett − Kₙ): a K-függvényes illeszkedésvizsgálat alapja.'],
        ['Marshall–Olkin', 'Marshall–Olkin-előállítás', 'Arkhimédeszi kopula szimulálása közös pozitív keverőváltozóval: Uᵢ = ψ(Eᵢ/V).'],
        ['extrémérték-kopula', 'Extrémérték-kopula', 'Max-stabil kopula: C(uᵗ) = Cᵗ(u); a maximumok együttes határeloszlásainak kopulái (pl. Gumbel).'],
        ['egyszerűsítő feltevés', 'Egyszerűsítő feltevés', 'A vine feltételes páros kopulái nem függenek a feltétel értékétől, csak a feltételes eloszlásfüggvény-értékeken keresztül.'],
        ['Vuong', 'Vuong-teszt', 'Nem beágyazott modellek összevetése a pontonkénti log-likelihood-különbségek átlagával.'],
        ['CDO', 'CDO (collateralized debt obligation)', 'Hitelportfólió kockázatát szeletekre (tranche-okra) bontó értékpapír.'],
        ['tranche', 'Tranche', 'A portfólióveszteség egy szelete adott alsó és felső határpont között; a veszteség alulról felfelé éri őket.'],
        ['CDS', 'Hitel-nemteljesítési csereügylet (CDS)', 'Díj fejében védelem egy adós csődje ellen; a szintetikus CDO ezeket használja.'],
        ['SPV', 'SPV (különcélú társaság)', 'Csak az ügylet céljára létrehozott jogi személy; elválasztja a kockázatot a szponzor mérlegétől.'],
        ['konkordáns', 'Konkordáns pár', 'Két megfigyelés, amely mindkét koordinátában azonos irányban tér el egymástól.'],
        ['diszkordáns', 'Diszkordáns pár', 'Két megfigyelés, amely a két koordinátában ellentétes irányban tér el egymástól.'],
        ['komonoton', 'Komonoton', 'Az összes változó ugyanannak a véletlennek növekvő függvénye; kopulája min(u₁, …, u_d).'],
        ['profil-likelihood', 'Profil-likelihood', 'Egy paraméter minden értékére a többi szerinti maximumot vesszük, és ezt maximalizáljuk.'],
        ['AIC', 'Akaike-féle információs kritérium', '−2ℓ + 2k: a jobb illeszkedést a paraméterek számával bünteti; a kisebb a jobb.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizSklar(c.querySelector('#viz-sklar')); vizFam(c.querySelector('#viz-fam')); vizTau(c.querySelector('#viz-tau'));
      vizFit(c.querySelector('#viz-fit')); vizRisk(c.querySelector('#viz-risk')); vizVine(c.querySelector('#viz-vine'));
      wireJumps(c);
    },
  };
})();
