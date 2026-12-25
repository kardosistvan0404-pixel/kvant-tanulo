/* Áringadozások · 2. fejezet: extrémérték-elmélet. A maximum határeloszlása (Fisher–Tippett), a GEV-család és a
   visszatérési szint, a maximum likelihood és a profil-likelihood, a küszöbmódszer (POT, általánosított Pareto,
   mean excess ábra, Hill-becslő), az extrémindex függő sorozatokra, és a kétdimenziós extrémérték-eloszlások
   (Pickands-függvény, logisztikus modell). Alkalmazás: katasztrófakötvény.
   A kifejtés, a példák és az ábrák sajátok; a katasztrófakötvény számai szemléltetők. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf, normInv } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = v => Math.abs(v - Math.round(v)) < 1e-9 ? '10' + String(Math.round(v)).split('').map(ch => SUP[ch]).join('') : '';
  const sgn = v => v < 0 ? `(${F(v, 3)})` : F(v, 3);
  const sci = (v, d = 2) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return `${F(m, d)}\\cdot 10^{${e}}`; };
  const sciT = (v, d = 2) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return `${num(d)(m)}·10${String(e).split('').map(ch => SUP[ch]).join('')}`; };
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    f.ctr.after(box); return out;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });

  // ---------- numerikus segédek ----------
  function lgamma(z) { const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z); z -= 1; let a = c[0]; const t = z + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (z + i); return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a); }
  // Nelder–Mead minimalizálás
  function nm(f, x0, step, iters = 400) {
    const n = x0.length; let P = [x0.slice()]; for (let i = 0; i < n; i++) { const p = x0.slice(); p[i] += step[i]; P.push(p); }
    let V = P.map(f);
    for (let it = 0; it < iters; it++) {
      const idx = V.map((v, i) => i).sort((a, b) => V[a] - V[b]); P = idx.map(i => P[i]); V = idx.map(i => V[i]);
      if (Math.abs(V[n] - V[0]) < 1e-10 * (1 + Math.abs(V[0])) && it > 20) break;
      const c = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += P[i][j] / n;
      const pt = (t) => c.map((cj, j) => cj + t * (P[n][j] - cj));
      const xr = pt(-1), fr = f(xr);
      if (fr < V[0]) { const xe = pt(-2), fe = f(xe); if (fe < fr) { P[n] = xe; V[n] = fe; } else { P[n] = xr; V[n] = fr; } }
      else if (fr < V[n - 1]) { P[n] = xr; V[n] = fr; }
      else { const xc = fr < V[n] ? pt(-0.5) : pt(0.5), fc = f(xc);
        if (fc < Math.min(fr, V[n])) { P[n] = xc; V[n] = fc; }
        else for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, j) => P[0][j] + 0.5 * (v - P[0][j])); V[i] = f(P[i]); } }
    }
    let b = 0; for (let i = 1; i <= n; i++) if (V[i] < V[b]) b = i; return { x: P[b], f: V[b] };
  }
  // GEV
  const gevCdf = (x, mu, s, xi) => { const z = (x - mu) / s; if (Math.abs(xi) < 1e-9) return Math.exp(-Math.exp(-z)); const t = 1 + xi * z; if (t <= 0) return xi > 0 ? 0 : 1; return Math.exp(-Math.pow(t, -1 / xi)); };
  const gevPdf = (x, mu, s, xi) => { const z = (x - mu) / s; if (Math.abs(xi) < 1e-9) return Math.exp(-z - Math.exp(-z)) / s; const t = 1 + xi * z; if (t <= 0) return 0; return Math.pow(t, -1 / xi - 1) * Math.exp(-Math.pow(t, -1 / xi)) / s; };
  // z_p: az a szint, amelyet egy blokk maximuma p valószínűséggel lép túl (visszatérési szint, 1/p blokk)
  const gevRet = (p, mu, s, xi) => { const y = -Math.log(1 - p); return Math.abs(xi) < 1e-9 ? mu - s * Math.log(y) : mu - s / xi * (1 - Math.pow(y, -xi)); };
  function gevNll(d, mu, s, xi) { if (s <= 0) return 1e10; let l = d.length * Math.log(s);
    for (const x of d) { const z = (x - mu) / s; if (Math.abs(xi) < 1e-6) { l += z + Math.exp(-z); } else { const t = 1 + xi * z; if (t <= 0) return 1e10; const lt = Math.log(t); l += (1 / xi + 1) * lt + Math.exp(-lt / xi); } }
    return l; }
  function gevFit(d) {
    const n = d.length, m = d.reduce((u, v) => u + v, 0) / n, sd = Math.sqrt(d.reduce((u, v) => u + (v - m) ** 2, 0) / (n - 1)), s0 = sd * Math.sqrt(6) / Math.PI;
    let best = null;
    for (const xi0 of [-0.2, 0.1, 0.4]) { const r = nm(q => gevNll(d, q[0], Math.exp(q[1]), q[2]), [m - 0.5772 * s0, Math.log(s0), xi0], [0.3 * s0, 0.2, 0.1], 600); if (!best || r.f < best.f) best = r; }
    const r2 = nm(q => gevNll(d, q[0], Math.exp(q[1]), q[2]), best.x, [0.05 * s0, 0.05, 0.03], 600);
    return { mu: r2.x[0], s: Math.exp(r2.x[1]), xi: r2.x[2], nll: r2.f };
  }
  // GPD (túllépések y > 0)
  function gpdNll(y, s, xi) { if (s <= 0) return 1e10; let l = y.length * Math.log(s); for (const v of y) { if (Math.abs(xi) < 1e-6) l += v / s; else { const t = 1 + xi * v / s; if (t <= 0) return 1e10; l += (1 / xi + 1) * Math.log(t); } } return l; }
  function gpdFit(y) { const m = y.reduce((u, v) => u + v, 0) / y.length; let best = null;
    for (const xi0 of [-0.1, 0.2, 0.5]) { const r = nm(q => gpdNll(y, Math.exp(q[0]), q[1]), [Math.log(m * (1 - xi0)), xi0], [0.2, 0.1], 500); if (!best || r.f < best.f) best = r; }
    return { s: Math.exp(best.x[0]), xi: best.x[1], nll: best.f }; }
  // Student-t: mintavétel és eloszlásfüggvény (regularizált nem teljes béta-függvénnyel)
  function gammaSample(g, k) { if (k < 1) return gammaSample(g, k + 1) * Math.pow(Math.max(g(), 1e-300), 1 / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
  const tSample = (g, nu) => normal(g) / Math.sqrt(2 * gammaSample(g, nu / 2) / nu);
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break; } return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const tSurv = (t, nu) => t >= 0 ? 0.5 * ibeta(nu / (nu + t * t), nu / 2, 0.5) : 1 - 0.5 * ibeta(nu / (nu + t * t), nu / 2, 0.5);
  function tQuantUpper(p, nu) { let lo = 0, hi = 1; while (tSurv(hi, nu) > p) hi *= 2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (tSurv(m, nu) > p) lo = m; else hi = m; } return (lo + hi) / 2; }
  function normSurv(z) { if (z < 2.5) return 1 - normCdf(z); let cf = z; for (let k = 80; k >= 1; k--) cf = z + k / cf; return normPdf(z) / cf; }

  // ---------- katasztrófakötvény (szemléltető számok) ----------
  const CAT = { N: 100, rf: 0.04, spread: 0.065, pAtt: 0.02, pExh: 0.01, T: 3 };
  const DEALS = {
    cat: { w: 940, h: 330, aria: 'Katasztrófakötvény szereplői',
      nodes: { S: party(150, 80, 'Szponzor', 'biztosító vagy viszontbiztosító', 'me', 230), V: party(470, 80, 'SPV (Bermuda)', 'különcélú társaság, csak ez az ügylet', 'cp', 250), I: party(800, 80, 'Befektetők', 'ILS-alapok, nyugdíjpénztárak', 'mkt', 220), C: party(470, 255, 'Fedezeti alap (trust)', 'rövid állampapír / pénzpiaci alap', 'bank', 260) },
      edges: [{ from: 'S', to: 'V', label: `kockázati díj: ${n1(CAT.spread * 100)}% évente`, color: 'c2', lane: -1 }, { from: 'V', to: 'S', label: 'kifizetés, ha bekövetkezik az esemény', color: 'c4', lane: -1, dash: '5 4' },
        { from: 'I', to: 'V', label: `tőke: ${CAT.N} M$`, color: 'c3', lane: -1 }, { from: 'V', to: 'I', label: 'kamat: pénzpiaci + kockázati felár', color: 'c1', lane: -1 },
        { from: 'V', to: 'C', label: 'a tőkét befekteti', color: 'muted', lane: -1 }, { from: 'C', to: 'V', label: 'pénzpiaci hozam, lejáratkor a tőke', color: 'muted', lane: -1 }],
      caption: `A katasztrófakötvény a szélsőséges kár kockázatát viszi át a tőkepiacra. A szponzor évente kockázati díjat fizet; a befektetők pénze egy elkülönített alapba kerül. Ha a futamidő alatt nincs esemény, a befektetők a pénzpiaci hozam és a díj összegét kapják, lejáratkor a teljes tőkét. Ha bekövetkezik a szerződésben definiált esemény (például egy 100 éves visszatérési idejű vihar), a tőke egy részét vagy egészét a szponzor kapja. Az itt szereplő számok szemléltetők.` },
    catcf: { type: 'cf', n: 12, w: 900, rowH: 105, left: 210, right: 60, ticks: ['0', '', '', '', '1', '', '', '', '2', '', '', '', '3'],
      rows: [{ name: 'Nincs esemény', sub: 'a befektető pénzáramai', flows: [{ t: 0, v: -6, text: '−100', color: 'c3' }].concat(Array.from({ length: 12 }, (_, k) => ({ t: k + 1, v: 1.3, text: k === 0 ? 'negyedéves kamat' : '', color: 'c1' })), [{ t: 12, v: 6, text: '+100', color: 'c3', dx: 10 }]) },
        { name: 'Esemény a 2. évben', sub: 'teljes tőkeveszteség', flows: [{ t: 0, v: -6, text: '−100', color: 'c3' }].concat(Array.from({ length: 6 }, (_, k) => ({ t: k + 1, v: 1.3, text: k === 0 ? 'kamat' : '', color: 'c1' })), [{ t: 6.5, v: -2.2, text: 'esemény: a tőke a szponzoré', color: 'c4' }]) }],
      caption: `Felül a „jó” kimenet: 12 negyedéves kamat (pénzpiaci kamat + ${n1(CAT.spread * 100)}% felár), lejáratkor a tőke visszajár. Alul egy esemény a 2. év közepén: a kamatfizetés megáll, a tőke a szponzor kárainak fedezésére megy. A kockázati felár az éves várható veszteség (itt ${n1((CAT.pAtt + CAT.pExh) / 2 * 100)}%) többszöröse: a befektetők a ritka, nagy veszteség viseléséért prémiumot kérnek.` },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Áringadozások · 2. fejezet</p>
  <h1>Extrémérték-elmélet: a legrosszabb napok statisztikája</h1>
  <p class="hero-lead">A kockázatkezelést nem az átlagos nap érdekli, hanem a legrosszabb: mekkora veszteség jön átlagosan tízévente egyszer, és mekkora az, amit egy bank 99,9%-os biztonsággal túlél. Ezekről az eloszlás közepéből becsült modell keveset mond. Az extrémérték-elmélet a maximumok és a küszöb feletti értékek határeloszlásait adja: ugyanazt a szerepet tölti be a szélsőségekre, mint a centrális határeloszlás-tétel az átlagokra.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{G(z) = \exp\Big\{-\Big(1 + \xi\,\frac{z - \mu}{\sigma}\Big)^{-1/\xi}\Big\}} \qquad \htmlClass{c-prem}{P(X - u \le y \mid X \gt u) \approx 1 - \Big(1 + \frac{\xi y}{\tilde\sigma}\Big)^{-1/\xi}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>blokkmaximumok: általánosított extrémérték-eloszlás (GEV)</span><span><i class="c-prem-bg"></i>küszöb feletti értékek: általánosított Pareto-eloszlás (GPD)</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-max"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 L20 40 L30 46 L40 30 L50 38 L60 12 L70 36 L80 28 L90 44 L100 34 L112 40" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><circle cx="60" cy="12" r="5" fill="var(--hero-accent)"/></svg><b>1. Maximumok</b><span>Fisher–Tippett</span></a></li>
    <li><a href="#c-gev"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 40 10, 52 10 S 80 50, 112 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. GEV</b><span>visszatérési szint</span></a></li>
    <li><a href="#c-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 C 40 10, 80 10, 110 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 40 H 110" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/></svg><b>3. Becslés</b><span>ML, profil-likelihood</span></a></li>
    <li><a href="#c-pot"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 30 H 112" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 50 L20 44 L30 52 L40 22 L50 46 L60 40 L70 14 L80 48 L90 42 L100 26 L112 50" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>4. Küszöbmódszer</b><span>GPD, Hill</span></a></li>
    <li><a href="#c-fugges"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="20" r="5" fill="var(--hero-accent)"/><circle cx="38" cy="26" r="5" fill="var(--hero-accent)"/><circle cx="46" cy="22" r="5" fill="var(--hero-accent)"/><circle cx="90" cy="18" r="5" fill="var(--hero-accent)"/><circle cx="98" cy="24" r="5" fill="var(--hero-accent)"/><path d="M8 34 H 112" stroke="currentColor" stroke-width="2" opacity=".5"/></svg><b>5. Függés</b><span>extrémindex</span></a></li>
    <li><a href="#c-tobb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 10 L60 56 L106 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M14 10 C 40 40, 80 40, 106 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>6. Két dimenzió</b><span>Pickands-függvény</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-max">Maximumok</a><a href="#c-gev">GEV</a><a href="#c-becsles">Becslés</a><a href="#c-pot">Küszöbmódszer</a><a href="#c-fugges">Függés</a><a href="#c-tobb">Két dimenzió</a><a href="#c-cat">Katasztrófakötvény</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. Előzmény: <a href="#/aring/stabilis">Stabilis eloszlások</a> (összegek határeloszlása); folytatás: <a href="#/aring/varcvar">VaR és CVaR</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Blokkmaximum</b><i>block maximum</i><p>Az adatsort egyforma hosszú blokkokra (például évekre) osztjuk, és minden blokkból csak a legnagyobb értéket tartjuk meg: $M_n = \max(X_1, \dots, X_n)$. Az éves legnagyobb árvíz vagy a havi legnagyobb napi veszteség ilyen.</p></div>
  <div><b>Eloszlás felső végpontja</b><i>right endpoint</i><p>$x_F = \sup\{x : F(x) \lt 1\}$: a legnagyobb lehetséges érték (lehet végtelen). A nem normált maximum mindig ide tart, ezért kell normálni, hogy értelmes határeloszlást kapjunk.</p></div>
  <div><b>Normálás</b><i>norming constants</i><p>Az $a_n$ eltolás és a $b_n \gt 0$ skála: $(M_n - a_n)/b_n$ már nem szalad el, hanem egy nem elfajult eloszláshoz tart. Ugyanaz a szerepük, mint az átlagnál a $\sqrt{n}$-es normálásnak.</p></div>
  <div><b>Max-stabilitás</b><i>max-stability</i><p>G max-stabil, ha n független példányának maximuma ugyanolyan típusú: $G^n(x) = G(a_nx + b_n)$. A stabilis eloszlások „maximumos” megfelelője.</p></div>
  <div><b>Max-vonzáskörzet (MDA)</b><i>maximum domain of attraction</i><p>Azok az F eloszlások, amelyek normált maximuma G-hez tart. Vastag (hatványos) farok: Fréchet; véges végpont: jellemzően Weibull; exponenciálisan fogyó farok (normális, exponenciális): Gumbel.</p></div>
  <div><b>Alakparaméter</b><i>shape, ξ</i><p>A GEV- és a GPD-családban ξ dönti el a farok típusát: ξ &gt; 0 hatványos (Fréchet, farokindex $\alpha = 1/\xi$), ξ = 0 exponenciális (Gumbel), ξ &lt; 0 véges végpont (Weibull). Valódi tőzsdei veszteségekre jellemzően 0,1–0,4.</p></div>
  <div><b>Visszatérési szint és periódus</b><i>return level, return period</i><p>A T blokkos visszatérési szint az az érték, amelyet a blokkmaximum átlagosan T blokkonként egyszer lép túl: $P(M \gt z) = 1/T$. A „100 éves árvíz” éves maximumokra a T = 100 szint.</p></div>
  <div><b>Küszöbmódszer (POT)</b><i>peaks over threshold</i><p>Blokkmaximumok helyett minden olyan megfigyelést felhasználunk, amely egy magas u küszöböt túllép, és a túllépések ($X - u$) eloszlását modellezzük. Több adatot használ, de a küszöb megválasztása kényes.</p></div>
  <div><b>Mean excess függvény</b><i>mean excess</i><p>$e(u) = E(X - u \mid X \gt u)$: átlagosan mennyivel lépjük túl a küszöböt, ha túllépjük. GPD esetén u-ban lineáris, ezért a küszöbválasztás egyik eszköze.</p></div>
  <div><b>Profil-likelihood</b><i>profile likelihood</i><p>Egy minket érdeklő paraméter (például a 100 éves szint) minden értékére a többi paraméter szerint maximalizált log-likelihood. Ebből aszimmetrikus, kis mintán is megbízható konfidenciaintervallum kapható.</p></div>
  <div><b>Extrémindex</b><i>extremal index, θ</i><p>Függő idősorokban a szélsőséges értékek csoportosan (klaszterekben) jönnek. θ ∈ (0, 1] az átlagos klaszterméret reciproka; független sorozatra 1.</p></div>
  <div><b>Rendezett minta</b><i>order statistics</i><p>A minta nagyság szerint sorba rendezve: $X_{(1)} \le \dots \le X_{(n)}$. A Hill-becslő a legnagyobb k elem logaritmusait használja.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Ronald Fisher és Leonard Tippett 1928-ban mutatta meg, hogy a normált maximumnak csak három lehetséges határeloszlása van; a teljes bizonyítást Borisz Gnyegyenko adta meg 1943-ban. Emil Gumbel 1958-as könyve tette a módszert a mérnöki gyakorlat részévé, elsősorban árvizek és gátméretezés kapcsán: a holland Delta-terv gátjait (az 1953-as északi-tengeri vihardagály után) 10 000 éves visszatérési szintre tervezték. A három típust Jenkinson (1955) egyesítette a GEV-családba. A küszöb feletti értékek elméletét Balkema és de Haan (1974), valamint Pickands (1975) dolgozta ki; a Hill-becslő 1975-ös. A függő sorozatok extrémumairól Leadbetter, Lindgren és Rootzén (1983) írt alapművet. A pénzügyekbe Embrechts, Klüppelberg és Mikosch 1997-es könyve hozta át; azóta a piaci kockázat szabályozásában (Bázel, várható veszteség 97,5%-on) és a biztosításban (katasztrófakockázat, Szolvencia II) is alapeszköz.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Egyetlen család a maximumokra</strong><p>Bármilyen „szabályos” eloszlásból jön az adat, a blokkmaximumok eloszlása közel GEV. Ezért úgy extrapolálhatunk a megfigyelt adatokon túlra, hogy közben nem kell a teljes eloszlást ismernünk.</p></div>
  <div class="tile t2"><strong>ξ a legfontosabb szám</strong><p>Az alakparaméter dönti el, hogy a nagyon ritka események mennyire nagyok. Pozitív ξ mellett a 100 éves szint sokkal messzebb van a 10 évestől, mint normális esetben.</p></div>
  <div class="tile t3"><strong>Torzítás és szórás alkuja</strong><p>Nagyobb blokk vagy magasabb küszöb: jobb a határeloszlás-közelítés, de kevesebb adat marad, nagyobb a becslés szórása. Minden EVT-elemzés ennek a kompromisszumnak a megtalálása.</p></div>
</div>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A megfigyelések függetlenek és azonos eloszlásúak, vagy legfeljebb gyengén függők.</b> A Fisher–Tippett-tétel független mintára szól. Gyenge függés esetén (a D(u_n) feltétel mellett) a határ még GEV, de más paraméterekkel, és a szélsőségek csoportosulását az extrémindex méri. Erős függésnél (például volatilitás-klaszterek) előbb a függést kell kiszűrni.</p>
<p><b>2. Az eloszlás egy max-vonzáskörzetbe tartozik.</b> Ez a legtöbb folytonos eloszlásra igaz, de nem mindre: diszkrét eloszlásoknál (Poisson, geometriai) a normált maximumnak nincs határeloszlása. Ellenőrizni nem lehet, csak elfogadni; a modelldiagnosztika (Q-Q ábra, visszatérésiszint-ábra) jelzi, ha baj van.</p>
<p><b>3. A blokk elég hosszú, a küszöb elég magas.</b> A GEV és a GPD csak határeloszlás, véges blokkméretnél közelítés. Ha a blokk túl rövid vagy a küszöb túl alacsony, a becslés torzít; ha túl hosszú vagy túl magas, kevés az adat, és nagy a szórás.</p>
<p><b>4. A folyamat stacionárius.</b> A visszatérési szint értelmezése feltételezi, hogy a jövő szélsőségei ugyanabból az eloszlásból jönnek. Klímaváltozás, folyómeder-változás vagy szabályozási rezsimváltás esetén a paraméterek időfüggők; ezt mozgó ablakos becsléssel vagy kovariánsokkal kell kezelni.</p>
<p><b>5. Az extrapoláció a modellen áll vagy bukik.</b> A 100 éves szintet 20 év adatból becsüljük: a mintán túli tartományról csak a modell feltevése (a GEV-alak) mond valamit. Ezért kell mindig konfidenciaintervallumot is közölni, és az a magas szinteknél széles és aszimmetrikus.</p>
</div>
</section>

<section class="sec" id="c-max">
<h2><span class="num">1</span>A maximum határeloszlása: a Fisher–Tippett-tétel</h2>
<p>A maximum eloszlásfüggvénye egyszerű: $P(M_n \le x) = F(x)^n$. Ez azonban n → ∞-re 0-hoz tart minden $x \lt x_F$ esetén, a maximum a végponthoz szalad. Ezért kérdezzük azt, hogy van-e olyan $a_n, b_n$ normálás, amellyel $(M_n - a_n)/b_n$ eloszlása egy nem elfajult G-hez tart.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Poisson-kapcsolat</span>$$P(M_n \le u_n) \to e^{-\tau} \iff n\big(1 - F(u_n)\big) \to \tau$$<p>Az $u_n$ fölötti megfigyelések száma Binomiális$(n, 1 - F(u_n))$, ami Poisson(τ)-hoz tart; a maximum akkor van alatta, ha egy sincs fölötte.</p></div>
  <div class="fcard"><span class="flabel">Fisher–Tippett (1928)</span>$$P\Big(\frac{M_n - a_n}{b_n} \le z\Big) \to G(z)$$<p>Ha a határ létezik és nem elfajult, G szükségképpen max-stabil: Fréchet, Weibull vagy Gumbel típusú.</p></div>
  <div class="fcard"><span class="flabel">A három típus</span>$$\Phi_\alpha(x) = e^{-x^{-\alpha}},\ \ \Psi_\alpha(x) = e^{-(-x)^\alpha},\ \ \Lambda(x) = e^{-e^{-x}}$$<p>Fréchet (x &gt; 0), Weibull (x &lt; 0), Gumbel. Minimumokra ugyanez: $\min X_i = -\max(-X_i)$.</p></div>
</div>
<details class="derive"><summary>Levezetések: a Poisson-kapcsolat és a három nevezetes példa</summary>
<p><b>1. Poisson-kapcsolat.</b> Legyen $p_n = 1 - F(u_n)$. Ekkor $\ln P(M_n \le u_n) = n\ln(1 - p_n) \approx -np_n \to -\tau$, mert $p_n \to 0$. Visszafelé ugyanez: ha $F^n(u_n) \to e^{-\tau}$, akkor $np_n \to \tau$.</p>
<p><b>2. Exponenciális → Gumbel.</b> $F(x) = 1 - e^{-x}$, $a_n = \ln n$, $b_n = 1$: $F^n(\ln n + z) = \big(1 - e^{-z}/n\big)^n \to \exp(-e^{-z})$. A normálisnál is Gumbel a határ, de $a_n \approx \sqrt{2\ln n}$, $b_n = 1/\sqrt{2\ln n}$, és a konvergencia nagyon lassú.</p>
<p><b>3. Pareto → Fréchet.</b> $F(x) = 1 - x^{-\alpha}$ (x ≥ 1), $a_n = 0$, $b_n = n^{1/\alpha}$: $F^n(n^{1/\alpha}z) = \big(1 - z^{-\alpha}/n\big)^n \to \exp(-z^{-\alpha})$. Általában: ha $1 - F(x) = x^{-\alpha}L(x)$, akkor $b_n = F^{\leftarrow}(1 - 1/n)$ mellett $n(1 - F(b_nz)) = \frac{1 - F(b_nz)}{1 - F(b_n)} \to z^{-\alpha}$, ezért $F^n(b_nz) \to \Phi_\alpha(z)$.</p>
<p><b>4. Egyenletes(10, 30) → Weibull (mintavizsga).</b> $P\big(\frac{M_n - a_n}{b_n} \lt t\big) = \big(\frac{a_n + b_nt - 10}{20}\big)^n$. $a_n = 30$, $b_n = 20/n$ választással ez $\big(1 + \frac{t}{n}\big)^n \to e^{t} = e^{-(-t)}$, ha t &lt; 0 (és 1, ha t ≥ 0): Weibull(1). GEV-paraméterekben ξ = −1, μ = −1, σ = 1, mert $\big(1 - (t + 1)\big)^{1} = -t$.</p>
<p><b>5. Ahol nincs határ.</b> Ha F-nek a végpontban ugrása van (diszkrét, véges végpont), $P(M_n \le u_n)$ csak 0-hoz vagy 1-hez tarthat. Végtelen végpontú diszkrét eloszlásnál a feltétel $\lim\frac{1 - F(x)}{1 - F(x-)} = 1$; Poisson és geometriai eloszlásra ez nem teljesül, ott sincs határeloszlás.</p>
</details>
<div class="viz" id="viz-max"></div>
</section>

<section class="sec" id="c-gev">
<h2><span class="num">2</span>Az általánosított extrémérték-eloszlás és a visszatérési szint</h2>
<p>A három típus egyetlen háromparaméteres családba foglalható. A helyparaméter μ, a skála σ, az alakparaméter ξ. A gyakorlatban mindig ezt illesztjük, mert így az adat dönti el, melyik típus a megfelelő.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">GEV</span>$$G(z) = \exp\Big\{-\Big(1 + \xi\frac{z - \mu}{\sigma}\Big)^{-1/\xi}\Big\}, \quad 1 + \xi\tfrac{z - \mu}{\sigma} \gt 0$$<p>ξ → 0 határesetben Gumbel: $\exp\{-e^{-(z - \mu)/\sigma}\}$. ξ &gt; 0 Fréchet ($\alpha = 1/\xi$), ξ &lt; 0 Weibull, felső végpont $\mu - \sigma/\xi$.</p></div>
  <div class="fcard"><span class="flabel">Visszatérési szint</span>$$z_p = \mu - \frac{\sigma}{\xi}\big(1 - y_p^{-\xi}\big), \quad y_p = -\ln(1 - p)$$<p>$G(z_p) = 1 - p$: a blokkmaximum p valószínűséggel lépi túl, átlagosan 1/p blokkonként egyszer. ξ = 0-nál $z_p = \mu - \sigma\ln y_p$.</p></div>
  <div class="fcard"><span class="flabel">Visszatérésiszint-ábra</span>$$z_p \ \ (\ln y_p \approx \ln p \text{ függvényében})$$<p>ξ = 0: egyenes; ξ &lt; 0: konkáv, a végponthoz simul; ξ &gt; 0: konvex, egyre meredekebb. A modell ellenőrzésének fő grafikus eszköze.</p></div>
</div>
<details class="derive"><summary>Levezetés: max-stabilitás, a visszatérési szint képlete, és miért „hamarabb jön”, mint gondolnánk</summary>
<p><b>1. Max-stabilitás.</b> $G^n(z) = \exp\{-n(1 + \xi s)^{-1/\xi}\}$, ahol $s = (z - \mu)/\sigma$. Mivel $n(1 + \xi s)^{-1/\xi} = \big(n^{-\xi}(1 + \xi s)\big)^{-1/\xi}$, és $n^{-\xi}(1 + \xi s) = 1 + \xi s'$ egy s-ben lineáris s'-vel, $G^n$ ugyanolyan GEV, csak más μ-vel és σ-val (ξ nem változik). Ezért lehet a blokkméretet váltani: a havi maximum GEV-je és az éves maximum GEV-je ugyanazt a ξ-t adja.</p>
<p><b>2. A kvantilis.</b> $G(z_p) = 1 - p \iff \big(1 + \xi\frac{z_p - \mu}{\sigma}\big)^{-1/\xi} = -\ln(1 - p) = y_p \iff z_p = \mu + \frac{\sigma}{\xi}\big(y_p^{-\xi} - 1\big)$.</p>
<p><b>3. Görbület.</b> $dz_p/d\ln y_p = -\sigma y_p^{-\xi}$. ξ = 0-nál ez állandó (egyenes); ξ &gt; 0-nál kis p-re (nagy $1/y_p$-re) a meredekség nő: konvex; ξ &lt; 0-nál csökken: konkáv, és $z_p \to \mu - \sigma/\xi$.</p>
<p><b>4. „100 éves” ≠ 100 év múlva.</b> Annak a valószínűsége, hogy a T éves szintet T év alatt legalább egyszer túllépjük: $1 - (1 - 1/T)^T \to 1 - e^{-1} \approx 0{,}632$. Tehát nagyobb, mint 1/2: a „100 éves árvíz” valószínűbb, hogy 100 éven belül bekövetkezik, mint hogy nem.</p>
</details>
<div class="viz" id="viz-gev"></div>
</section>

<section class="sec" id="c-becsles">
<h2><span class="num">3</span>Becslés: maximum likelihood, profil-likelihood, illeszkedés</h2>
<p>A blokkmaximumokra ($z_1, \dots, z_m$) a GEV-et maximum likelihood módszerrel illesztjük. A log-likelihood zárt alakú, de a maximumot numerikusan kell megkeresni, a $1 + \xi(z_i - \mu)/\sigma \gt 0$ feltétel betartásával.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Log-likelihood (ξ ≠ 0)</span>$$\ell = -m\ln\sigma - \Big(\frac{1}{\xi} + 1\Big)\sum_i\ln\Big(1 + \xi\frac{z_i - \mu}{\sigma}\Big) - \sum_i\Big(1 + \xi\frac{z_i - \mu}{\sigma}\Big)^{-1/\xi}$$<p>Ha valamelyik zárójel nempozitív, a likelihood 0 (a log-likelihood −∞).</p></div>
  <div class="fcard"><span class="flabel">Szabályosság (Smith, 1985)</span>$$\xi \gt -0{,}5:\ \text{aszimptotikusan normális}$$<p>−1 &lt; ξ ≤ −0,5: létezik, de nem szokásos a viselkedése; ξ &lt; −1: nincs lokális maximum, a legnagyobb mintaelem a végpont becslése. Pénzügyi adatokra ξ &gt; 0 tipikus, ott minden rendben.</p></div>
  <div class="fcard"><span class="flabel">Profil-likelihood intervallum</span>$$\Big\{z : 2\big(\ell(\hat\vartheta) - \ell_p(z)\big) \le \chi^2_{1;\,0{,}95} = 3{,}84\Big\}$$<p>$\ell_p(z)$: a log-likelihood maximuma azon paraméterek közt, amelyek 100 éves szintje z. A deviancia aszimptotikusan $\chi^2_1$.</p></div>
</div>
<details class="derive"><summary>Miért jobb a profil-likelihood, mint a szokásos ± 1,96 · standard hiba?</summary>
<p><b>1. Wald-intervallum.</b> A delta-módszer szerint $\mathrm{Var}(\hat z_p) \approx \nabla z_p^T\,\hat V\,\nabla z_p$, ahol $\hat V$ a negatív log-likelihood Hesse-mátrixának inverze (a megfigyelt Fisher-információból). Az intervallum $\hat z_p \pm 1{,}96\sqrt{\mathrm{Var}}$: mindig szimmetrikus.</p>
<p><b>2. A valódi bizonytalanság aszimmetrikus.</b> A magas szint felett kevés vagy semmi adat nincs; ha ξ egy kicsit nagyobb, $z_p$ sokkal nagyobb lesz, ha kisebb, csak kicsit kisebb. A log-likelihood $z_p$-ben ezért ferde, a parabola-közelítés rossz.</p>
<p><b>3. Újraparaméterezés.</b> μ helyett $z_p$-t vesszük paraméternek: $\mu = z_p + \frac{\sigma}{\xi}(1 - y_p^{-\xi})$. Minden rögzített $z_p$-re (σ, ξ) szerint maximalizálunk: ez $\ell_p(z_p)$. A deviancia $D(z_p) = 2(\ell(\hat\vartheta) - \ell_p(z_p))$ aszimptotikusan $\chi^2_1$, így a 3,84 alatti tartomány 95%-os intervallum. Szimulációs vizsgálatok szerint lefedése kis és közepes mintán, pozitív ξ mellett jobb.</p>
<p><b>4. Illeszkedésvizsgálat.</b> A Kolmogorov–Szmirnov- és a $\chi^2$-teszt gyenge; jobb az Anderson–Darling: $A^2 = -n - \frac{1}{n}\sum_i(2i - 1)\big(\ln z_{(i)} + \ln(1 - z_{(n+1-i)})\big)$, ahol $z_{(i)} = \hat G(Z_{(i)})$, mindkét farokra érzékeny. Becsült paraméterek mellett a kritikus értékeket szimulációval kell meghatározni.</p>
</details>
<div class="viz" id="viz-mle"></div>
</section>

<section class="sec" id="c-pot">
<h2><span class="num">4</span>A küszöbmódszer: általánosított Pareto-eloszlás, mean excess, Hill-becslő</h2>
<p>A blokkmaximum-módszer pazarló: egy évből egyetlen számot tart meg, akkor is, ha abban az évben három nagy veszteség volt. A küszöbmódszer minden u feletti megfigyelést felhasznál. A túllépések határeloszlása ugyanabból a GEV-ből következik.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pickands–Balkema–de Haan</span>$$P(X - u \le y \mid X \gt u) \to 1 - \Big(1 + \frac{\xi y}{\tilde\sigma}\Big)^{-1/\xi}$$<p>$\tilde\sigma = \sigma + \xi(u - \mu)$, ha $u \to x_F$. ξ ugyanaz, mint a GEV-ben; ξ = 0-nál exponenciális.</p></div>
  <div class="fcard"><span class="flabel">Mean excess</span>$$e(u) = E(X - u \mid X \gt u) = \frac{\tilde\sigma_{u_0} + \xi(u - u_0)}{1 - \xi}$$<p>ξ &lt; 1 esetén a küszöb lineáris függvénye, meredeksége $\xi/(1 - \xi)$. Az empirikus görbe linearitása jelzi, hol kezdődhet a GPD-tartomány.</p></div>
  <div class="fcard"><span class="flabel">Kvantilis (VaR) a POT-ból</span>$$x_p = u + \frac{\tilde\sigma}{\xi}\Big(\Big(\frac{p}{\eta}\Big)^{-\xi} - 1\Big), \quad \hat\eta = \frac{n_u}{n}$$<p>η a küszöbtúllépés valószínűsége. A hozzá tartozó várható veszteség: $\mathrm{ES}_p = \frac{x_p + \tilde\sigma - \xi u}{1 - \xi}$.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Hill-becslő</span>$$H_{k,n} = \frac{1}{k}\sum_{j=1}^k\ln X_{(n-j+1)} - \ln X_{(n-k)}$$<p>A legnagyobb k elem logaritmusának átlagos túllépése; ξ = 1/α becslése hatványos farkú eloszlásra (ξ &gt; 0).</p></div>
  <div class="fcard"><span class="flabel">Hill-ábra</span>$$k \mapsto H_{k,n}$$<p>Kis k: nagy szórás; nagy k: torzítás, mert már a farok előtti rész is beszámít. Egy stabil szakaszt keresünk. Konzisztens, ha $k \to \infty$ és $k/n \to 0$.</p></div>
  <div class="fcard"><span class="flabel">Küszöbválasztás (mintavizsga)</span>$$u \text{ fölött } \hat e(u) \text{ közel lineáris}$$<p>Túl alacsony küszöb: a túllépések még nem GPD-k (torzítás). Túl magas: kevés túllépés, nagy szórás. A becsült ξ küszöbtől való függése (stabilitási ábra) is segít.</p></div>
</div>
<details class="derive"><summary>Levezetések: a GPD a GEV-ből, a mean excess linearitása, a Hill-becslő</summary>
<p><b>1. GPD a GEV-ből.</b> Ha a blokkmaximum közel GEV, akkor $n(1 - F(x)) \approx \big(1 + \xi\frac{x - \mu}{\sigma}\big)^{-1/\xi}$ a magas x-ekre (a Poisson-kapcsolat). Ezért $P(X \gt u + y \mid X \gt u) = \frac{1 - F(u + y)}{1 - F(u)} \approx \Big[\frac{1 + \xi(u + y - \mu)/\sigma}{1 + \xi(u - \mu)/\sigma}\Big]^{-1/\xi} = \Big(1 + \frac{\xi y}{\tilde\sigma}\Big)^{-1/\xi}$, $\tilde\sigma = \sigma + \xi(u - \mu)$.</p>
<p><b>2. Küszöb-stabilitás.</b> Ha a túllépés u fölött GPD(σ̃, ξ), akkor egy magasabb v fölött is GPD, ugyanazzal a ξ-vel és $\tilde\sigma_v = \tilde\sigma_u + \xi(v - u)$ skálával. Ez teszi a módszert önkonzisztenssé.</p>
<p><b>3. Mean excess.</b> A GPD várható értéke $\tilde\sigma/(1 - \xi)$ (ξ &lt; 1). A küszöb-stabilitás miatt $e(v) = \frac{\tilde\sigma_u + \xi(v - u)}{1 - \xi}$: v-ben lineáris, meredeksége $\xi/(1 - \xi)$, ami ξ &gt; 0-nál pozitív. Normális adatoknál e(u) csökkenő (ξ = 0 határesetben lassan, mint 1/u).</p>
<p><b>4. Hill-becslő.</b> Ha $P(X \gt x) = Cx^{-\alpha}$ a küszöb fölött, akkor $\ln X$ a $\ln u$ fölött exponenciális, várható túllépése $1/\alpha = \xi$. A Hill-becslő ennek mintabeli átlaga, a küszöb a (k+1)-edik legnagyobb elem. Pontosan Pareto-adatra ez a maximum likelihood becslés. A Q-Q-ábra ($\ln X_{(n-j+1)}$ a $-\ln\frac{j}{n+1}$ függvényében) meredeksége ugyanez.</p>
<p><b>5. A kvantilis.</b> $P(X \gt x) = P(X \gt u)\,P(X \gt x \mid X \gt u) = \eta\big(1 + \xi\frac{x - u}{\tilde\sigma}\big)^{-1/\xi}$. Ezt p-vel egyenlővé téve és x-re megoldva adódik a fenti $x_p$. Ha átlagosan évi $n_y$ túllépés van, a T éves szint a $p = 1/(Tn_y)$ kvantilis.</p>
</details>
<div class="viz" id="viz-pot"></div>
</section>

<section class="sec" id="c-fugges">
<h2><span class="num">5</span>Függő megfigyelések: a D(u_n) feltétel és az extrémindex</h2>
<p>A pénzügyi idősorok nem függetlenek: egy nagy veszteséget gyakran újabb nagy veszteségek követnek (volatilitás-klaszterek). Gyenge függés mellett a maximum határeloszlása még GEV, de a szélsőségek klaszterekben érkeznek, és ezt egyetlen szám, az extrémindex foglalja össze.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">D(u_n) feltétel (Leadbetter, 1974)</span>$$\big|P(\max_{A_1 \cup A_2} \le u_n) - P(\max_{A_1} \le u_n)P(\max_{A_2} \le u_n)\big| \le \alpha(n, \ell)$$<p>Ha a két indexhalmaz legalább ℓ távolságra van, a maximumok közel függetlenek; $\alpha(n, \ell_n) \to 0$. A szokásos keverési feltételnél gyengébb.</p></div>
  <div class="fcard"><span class="flabel">Extrémindex</span>$$G_2 = G_1^{\theta}, \quad 0 \lt \theta \le 1$$<p>$G_1$: az azonos peremű független sorozat maximumának határa, $G_2$: a függő sorozaté. ξ ugyanaz; θ = 1/átlagos klaszterméret.</p></div>
  <div class="fcard"><span class="flabel">Blokkbecslő</span>$$\hat\theta = \frac{\ln(1 - Z_n/k_n)}{r_n\ln(1 - N_n/n)}$$<p>$N_n$: küszöb feletti megfigyelések; $Z_n$: azon blokkok száma, ahol volt ilyen; $k_n$ blokk, egyenként $r_n$ hosszú.</p></div>
</div>
<details class="derive"><summary>Levezetés: a blokkbecslő, és miért 1/2 a mintavizsga példájában</summary>
<p><b>1. Két becslés ugyanarra.</b> Egy megfigyelés u alatt marad: $F(u) \approx 1 - N_n/n$. Egy $r_n$ hosszú blokk maximuma u alatt marad: $P(M_{r_n} \le u) \approx 1 - Z_n/k_n$. Az extrémindex definíciója szerint $P(M_{r_n} \le u) \approx F(u)^{\theta r_n}$.</p>
<p><b>2. Logaritmálva.</b> $\ln(1 - Z_n/k_n) = \theta r_n\ln(1 - N_n/n)$, amiből a fenti $\hat\theta$. Kis arányoknál $\hat\theta \approx \frac{Z_n}{N_n}$: a klaszterek száma osztva a túllépések számával, vagyis az átlagos klaszterméret reciproka.</p>
<p><b>3. A mintavizsga kódja.</b> $x_i$ független egyenletes, $y_i = \max(x_i, x_{i+1})$. Egy nagy $x_i$ két egymás utáni $y$-t is nagy értékre emel: a klaszterek átlagosan 2 hosszúak, θ = 1/2. Pontosan: $P(\max_{i \le n}y_i \le u) = P(\max_{i \le n+1}x_i \le u) = u^{n+1}$, míg az $F_Y(u) = u^2$ peremű független sorozatra $u^{2n}$ lenne. A hányados kitevője $\frac{n+1}{2n} \to \frac{1}{2}$.</p>
<p><b>4. ARMAX-példa (az ábráé).</b> $X_t = \max(aX_{t-1}, (1 - a)Z_t)$, $Z_t$ független egységnyi Fréchet. A perem is egységnyi Fréchet, és egy nagy $Z_t$ geometriai ütemben lecsengő klasztert indít; $\theta = 1 - a$. Normális sorozatra a D(u_n) feltételhez elég, hogy az autokorrelációkra $\rho_n\ln n \to 0$; ekkor θ = 1, a függés az extrémumokban eltűnik.</p>
</details>
<div class="viz" id="viz-ext"></div>
</section>

<section class="sec" id="c-tobb">
<h2><span class="num">6</span>Két dimenzió: kétdimenziós extrémérték-eloszlások</h2>
<p>Két eszköz (például két részvény vagy két folyó) együttes szélsőségeit a koordinátánkénti maximumokkal vizsgáljuk. Fontos: a két maximum nem feltétlenül ugyanazon a napon következik be. A peremeket először egységes eloszlásra, hagyományosan egységnyi Fréchetre transzformáljuk: $Y_j = -1/\ln F_j(X_j)$. Ezután csak a függési szerkezet marad.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">de Haan-előállítás</span>$$G(x) = e^{-V(x)}, \quad V(x) = \int_{S_d}\max_j\frac{\omega_j}{x_j}\,dH(\omega)$$<p>H az egységszimplexen értelmezett spektrálmérték, $\int\omega_j\,dH = 1$ minden j-re.</p></div>
  <div class="fcard"><span class="flabel">Pickands-függvény (d = 2)</span>$$G(x_1, x_2) = \exp\Big\{-\Big(\frac{1}{x_1} + \frac{1}{x_2}\Big)A\Big(\frac{x_2}{x_1 + x_2}\Big)\Big\}$$<p>A konvex, $\max(t, 1 - t) \le A(t) \le 1$. A ≡ 1: függetlenség; $A = \max(t, 1 - t)$: teljes függés.</p></div>
  <div class="fcard"><span class="flabel">Logisztikus (Gumbel) modell</span>$$G(x) = \exp\Big\{-\Big(\sum_jx_j^{-1/\alpha}\Big)^\alpha\Big\}$$<p>0 &lt; α ≤ 1: α = 1 függetlenség, α → 0 teljes függés. $A(t) = (t^{1/\alpha} + (1 - t)^{1/\alpha})^\alpha$.</p></div>
</div>
<details class="derive"><summary>Farokösszefüggés, aszimptotikus függetlenség, és az illesztés lépései</summary>
<p><b>1. Farokösszefüggési együttható.</b> $\chi = \lim_{u \to 1}P\big(F_1(X_1) \gt u \mid F_2(X_2) \gt u\big)$. Kétdimenziós extrémérték-eloszlásra $\chi = 2 - 2A(1/2)$; a logisztikus modellben $A(1/2) = 2^{\alpha - 1}$, így $\chi = 2 - 2^\alpha$. A $\theta_E = 2A(1/2) = 2^\alpha$ „extremális együttható”: $P(Y_1 \le x, Y_2 \le x) = P(Y_1 \le x)^{\theta_E}$, vagyis θ_E „ennyi független változónak felel meg” a pár (1 és 2 között).</p>
<p><b>2. Sibuya tétele.</b> Egy kétdimenziós eloszlás aszimptotikusan független (a maximumok határa a független G), ha $\chi = 0$. A kétdimenziós normális ilyen minden ρ &lt; 1-re: a korreláció ellenére a nagyon nagy kiugrások függetlenül jönnek. Vastag farkú elliptikus eloszlásoknál (például a <a href="#/aring/stabilis">stabilis fejezet</a> elliptikus modelljénél vagy a t-eloszlásnál) viszont χ &gt; 0.</p>
<p><b>3. Pozitív függés.</b> A többdimenziós extrémérték-eloszlások mindig pozitívan kvadráns-függők: $G(x) \ge G_1(x_1)\cdots G_d(x_d)$. Negatív függést a maximumok nem tudnak mutatni.</p>
<p><b>4. Illesztés lépései (mintavizsga).</b> (a) Peremenként GEV illesztése, és transzformáció egységnyi Fréchetre: $Y_j = -1/\ln\hat F_j(X_j)$. (b) A függési szerkezet becslése: nemparaméteresen (Pickands-becslő: $Z_i = \min\big(\frac{Y_{i1}}{t}, \frac{Y_{i2}}{1 - t}\big)$ exponenciális, várható értéke 1/A(t), így $\hat A(t) = n/\sum Z_i$, majd konvex minoráns) vagy paraméteresen (szimmetrikus, aszimmetrikus logisztikus modell, maximum likelihood). (c) Modellválasztás: empirikus és elméleti kvantilisek összevetése, illetve információs kritérium (AIC).</p>
</details>
<div class="viz" id="viz-biv"></div>
</section>

<section class="sec" id="c-cat">
<h2><span class="num">7</span>Alkalmazás: a katasztrófakötvény</h2>
<p>A visszatérési szint nem csak elméleti fogalom: a katasztrófakötvények (cat bondok) kifizetése közvetlenül egy szélsőséges esemény bekövetkezésén múlik. A biztosító a 100 vagy 250 éves kár kockázatát nem a saját tőkéjében tartja, hanem kötvény formájában eladja a tőkepiacnak. Az árazáshoz az esemény valószínűsége kell, és ez EVT-modellből (illetve katasztrófamodellből) jön.</p>
<div class="deal" data-deal="cat"></div>
<div class="deal" data-deal="catcf"></div>
<h3>Hogyan jön létre egy katasztrófakötvény?</h3>
<ol class="steps">
  <li><span class="who">Szponzor</span><b>A kockázat meghatározása.</b> A biztosító eldönti, milyen eseményre és milyen szinttől akar fedezetet (például floridai hurrikán, a viszontbiztosítási program 100 éves szintje fölötti rétegre), és milyen időtávra (jellemzően 3 év).</li>
  <li><span class="who">Modellező ügynök</span><b>Kockázatmodellezés.</b> Független modellező cég (katasztrófamodell, EVT-alapú farokbecslés) kiszámolja a „csatolási” valószínűséget (az első veszteség esélye), a „kimerülési” valószínűséget (teljes veszteség) és az éves várható veszteséget.</li>
  <li><span class="who">Jogász, SPV</span><b>Trigger és szerkezet.</b> Megállapodnak a triggerről: kártérítési (a szponzor tényleges kára), iparági index (a teljes piaci kár), vagy parametrikus (például szélsebesség egy adott ponton). Az SPV-t jellemzően Bermudán vagy Írországban hozzák létre, csak erre az ügyletre.</li>
  <li><span class="who">Hitelminősítő, szervező bank</span><b>Minősítés és forgalomba hozatal.</b> A kötvényt minősítik (tipikusan BB-sáv), és minősített intézményi befektetőknek értékesítik (az USA-ban a 144A szabály szerint); a felárat könyvépítéssel határozzák meg.</li>
  <li><span class="who">SPV, fedezeti alap</span><b>Futamidő.</b> A befektetők pénze rövid állampapírokba kerül, ezért a hitelkockázat minimális. Negyedévente kamatot fizetnek: a pénzpiaci hozamot és a szponzor által fizetett kockázati felárat.</li>
  <li><span class="who">Számítási ügynök</span><b>Esemény vagy lejárat.</b> Esemény esetén a számítási ügynök megállapítja a trigger teljesülését és a veszteség mértékét; a fedezeti alapból a szponzor kifizetést kap. Ha nincs esemény, lejáratkor a befektetők visszakapják a tőkét.</li>
</ol>
<p>Miért vesznek ilyet a befektetők? Mert a természeti katasztrófák kockázata gyakorlatilag független a részvény- és kötvénypiacoktól, ezért diverzifikál. A felár jellemzően az éves várható veszteség többszöröse. Ez az extrémérték-elmélet lényegét is mutatja: a farok becslése bizonytalan (széles konfidenciaintervallum), és a piac ezért a bizonytalanságért is kér prémiumot.</p>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A normális eloszlásból becsült 99,9%-os kvantilis jó becslés.</b><p class="ok">✓ A normális farok a valódi pénzügyi veszteségek farkát alulbecsli; a közép jó illeszkedése semmit nem mond a farokról. A farkat külön, GPD-vel vagy GEV-vel kell modellezni.</p></div>
  <div class="bad"><b>✗ A 100 éves esemény 100 évente jön, ezért 99 évig nyugodtak lehetünk.</b><p class="ok">✓ Minden évben 1% az esélye; 100 éven belül 63% eséllyel legalább egyszer bekövetkezik, és egymás utáni években is jöhet.</p></div>
  <div class="bad"><b>✗ Minél alacsonyabb a küszöb, annál jobb, mert több az adat.</b><p class="ok">✓ Alacsony küszöbnél a túllépések még nem GPD-k: a becslés torzít. A küszöb a torzítás és a szórás közötti kompromisszum (mean excess ábra, stabilitási ábra).</p></div>
  <div class="bad"><b>✗ A Hill-becslő bármilyen eloszlásra működik.</b><p class="ok">✓ Csak ξ &gt; 0 (hatványos farok) esetén konzisztens. Normális vagy véges végpontú adatra félrevezető, és erősen függ k-tól.</p></div>
  <div class="bad"><b>✗ A konfidenciaintervallum a magas visszatérési szintre ± 1,96 · SE.</b><p class="ok">✓ A bizonytalanság felfelé sokkal nagyobb; a profil-likelihood vagy a bootstrap aszimmetrikus intervallumot ad, ami a valóságot jobban tükrözi.</p></div>
  <div class="bad"><b>✗ Függő idősoron a túllépéseket független megfigyelésként kezeljük.</b><p class="ok">✓ A klaszterek miatt a függetlenséget feltételező szórásbecslés túl optimista. Klaszterezés (declustering) után csak a klasztermaximumokat illesztjük, és az extrémindexszel korrigálunk.</p></div>
  <div class="bad"><b>✗ Ha két eszköz korrelációja magas, a szélsőségeik is együtt jönnek.</b><p class="ok">✓ A normális eloszlás aszimptotikusan független: χ = 0 bármely ρ &lt; 1-re. A farokösszefüggést külön kell mérni (χ, Pickands-függvény, kopulák).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">9</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Az alábbi mean excess ábra alapján milyen küszöböt választanál GPD-illesztéshez? Mi a baj a túl alacsony és a túl magas küszöbbel?</summary>
<div class="ans">Azt a küszöböt, amely fölött az empirikus mean excess függvény közel lineáris (GPD-re e(u) lineáris). Túl alacsony küszöb: a túllépések még nem követik a határeloszlást, torzítás. Túl magas: kevés túllépés, nagy standard hibák. Veszteségek modellezéséhez a hozamokat −1-gyel szorozzuk, és a negatív küszöb alatti értékeket használjuk.</div></details>
<details><summary>X₁, …, Xₙ független Egyenletes(10; 30). Milyen $a_n, b_n$ mellett tart $(M_n - a_n)/b_n$ GEV-eloszláshoz, és mik a határ paraméterei?</summary>
<div class="ans">$a_n = 30$, $b_n = 20/n$: $P(\cdot \lt t) = (1 + t/n)^n \to e^t$ (t &lt; 0), ez Weibull(1). GEV-paraméterekkel ξ = −1, μ = −1, σ = 1.</div></details>
<details><summary>Magyarázd el a kódot: <code>y[i]=max(x[i],x[i+1])</code>, majd blokkonként (10) számolja a küszöb (0,95) feletti blokkokat és elemeket, végül <code>ein=log(1-zn/(n/cl))/(cl*log(1-nn/n))</code>. Mi az <code>ein</code>, és mi az elméleti értéke?</summary>
<div class="ans">Az extrémindex blokkbecslője: nn a küszöb feletti elemek száma, zn a küszöböt túllépő blokkoké, a képlet a $(1 - N/n)^{\theta r} = 1 - Z/k$ egyenlőség megoldása. Mivel minden nagy x két szomszédos y-t emel meg, az átlagos klaszterméret 2, θ = 0,5.</div></details>
<details><summary>Kétdimenziós extrémérték-modellt illesztenél. Mik a lépések, és hogyan választasz a modellek közül?</summary>
<div class="ans">Peremek GEV-illesztése és transzformáció egységnyi Fréchetre ($Y_j = -1/\ln F_j(X_j)$); a függés becslése nemparaméteresen (spektrálmérték, Pickands-függvény) vagy paraméteresen (szimmetrikus, aszimmetrikus logisztikus, ML); választás: empirikus és elméleti kvantilisek összevetése, AIC.</div></details>
<details><summary>Mi a visszatérésiszint-ábra alakja ξ &gt; 0, ξ = 0 és ξ &lt; 0 esetén?</summary>
<div class="ans">A $z_p$-t a $\ln y_p$ függvényében ábrázolva: ξ = 0 egyenes, ξ &gt; 0 konvex (a ritka szintek gyorsan nőnek), ξ &lt; 0 konkáv, a $\mu - \sigma/\xi$ végponthoz tart.</div></details>
<details><summary>Hogyan kapjuk a GPD-t a GEV-ből, és mi a kapcsolat a skálák között?</summary>
<div class="ans">$n(1 - F(x)) \approx (1 + \xi(x - \mu)/\sigma)^{-1/\xi}$, így a feltételes túlélés hányadosa $(1 + \xi y/\tilde\sigma)^{-1/\xi}$, $\tilde\sigma = \sigma + \xi(u - \mu)$; ξ közös.</div></details>
<details><summary>Miért jobb a profil-likelihood intervallum a magas kvantilisekre?</summary>
<div class="ans">A szint körüli log-likelihood ferde (kevés adat a magas tartományban), a Wald-intervallum viszont mindig szimmetrikus. A deviancia $\chi^2_1$-közelítése kis mintán is jobb lefedést ad, és az intervallum felfelé hosszabb.</div></details>
<details><summary>Mit mér a Hill-becslő, és mi a k választásának dilemmája?</summary>
<div class="ans">A legnagyobb k elem log-túllépéseinek átlaga, ξ = 1/α becslése hatványos farokra. Kis k: nagy szórás; nagy k: torzítás. Konzisztens, ha k → ∞, k/n → 0; k-t például dupla bootstrappal vagy a Pareto-illeszkedés KS-távolságának minimalizálásával választják.</div></details>
</div>
</section>
`;

  // ---------- 1. Fisher–Tippett: maximumok konvergenciája ----------
  const NSX = [2, 5, 10, 30, 100, 1000, 10000, 100000];
  const PAR = {
    exp: { name: 'Exponenciális(1)', lim: [0, 1, 0], dom: [-3, 7], a: n => Math.log(n), b: () => 1, invS: q => -Math.log(q), lnF: x => x <= 0 ? -Infinity : Math.log1p(-Math.exp(-x)), limName: 'Gumbel' },
    par: { name: 'Pareto(3)', lim: [1, 1 / 3, 1 / 3], dom: [0, 4], a: () => 0, b: n => Math.pow(n, 1 / 3), invS: q => Math.pow(q, -1 / 3), lnF: x => x <= 1 ? -Infinity : Math.log1p(-Math.pow(x, -3)), limName: 'Fréchet(3)' },
    uni: { name: 'Egyenletes(10; 30)', lim: [-1, 1, -1], dom: [-5, 0.5], a: () => 30, b: n => 20 / n, invS: q => 30 - 20 * q, lnF: x => x <= 10 ? -Infinity : x >= 30 ? 0 : Math.log((x - 10) / 20), limName: 'Weibull(1)' },
    nor: { name: 'Normális', lim: [0, 1, 0], dom: [-3, 7], a: n => { const L = Math.sqrt(2 * Math.log(n)); return L - (Math.log(Math.log(n)) + Math.log(4 * Math.PI)) / (2 * L); }, b: n => 1 / Math.sqrt(2 * Math.log(n)), invS: q => -normInv(q), lnF: x => Math.log1p(-normSurv(x)), limName: 'Gumbel' },
  };
  function ksDist(P, n) { const a = P.a(n), b = P.b(n), [m, s, xi] = P.lim; let d = 0;
    for (let k = 0; k <= 200; k++) { const x = P.dom[0] + (P.dom[1] - P.dom[0]) * k / 200, e = Math.exp(n * P.lnF(a + b * x)); d = Math.max(d, Math.abs(e - gevCdf(x, m, s, xi))); } return d; }
  function vizMax(root) {
    const f = frame(root, 'A normált maximum eloszlása és a határeloszlás', 'Négy kiinduló eloszlásból 5000-szer vesszük n független elem maximumát (pontosan: a maximum eloszlásfüggvénye Fⁿ, ebből közvetlenül mintavételezünk), és a megfelelő aₙ, bₙ normálással rajzoljuk. A narancs görbe a határ GEV-sűrűség. Jobb oldalon a pontos és a határ-eloszlásfüggvény legnagyobb eltérése n függvényében. Az első három görbe egybeesik, mert mindhárom esetben Fⁿ(aₙ + bₙx) = (1 − y/n)ⁿ alakú; a normális eloszlásé nagyon lassan csökken.');
    let key = 'exp';
    const sN = slider(f.ctr, { label: 'blokkméret n', min: 0, max: 7, step: 1, value: 2, format: v => NSX[v].toLocaleString('hu-HU') }, upd);
    const bs = buttons(f, Object.keys(PAR).map(k => [PAR[k].name, () => { key = k; upd(); }]));
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    const CUR = {}; for (const k in PAR) CUR[k] = NSX.map(n => [Math.log10(n), Math.log10(Math.max(ksDist(PAR[k], n), 1e-6))]);
    const COL = { exp: C1, par: C2, uni: C3, nor: C4 };
    function upd() {
      bs.forEach((b, i) => b.classList.toggle('on', Object.keys(PAR)[i] === key));
      const P = PAR[key], n = NSX[sN.value], a = P.a(n), b = P.b(n), [m, s, xi] = P.lim, g = rng(3 + seed * 71), R = 5000, [x0, x1] = P.dom;
      const nb = 50, w = (x1 - x0) / nb, cnt = new Array(nb).fill(0); let out = 0;
      for (let r = 0; r < R; r++) { const q = -Math.expm1(Math.log(Math.max(g(), 1e-300)) / n), M = P.invS(q), z = (M - a) / b, k = Math.floor((z - x0) / w); if (k >= 0 && k < nb) cnt[k]++; else out++; }
      const hist = cnt.map((c, i) => [x0 + (i + 0.5) * w, c / (R * w)]), dens = []; for (let k = 0; k <= 200; k++) { const x = x0 + (x1 - x0) * k / 200; dens.push([x, gevPdf(x, m, s, xi)]); }
      const ym = Math.max(...hist.map(q => q[1]), ...dens.map(q => q[1])) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [x0, x1], label: '(Mₙ − aₙ) / bₙ', format: n1, ticks: 6 }, y: { domain: [0, ym], label: 'sűrűség', format: n2 },
        legend: [{ label: `${P.name}, n = ${n.toLocaleString('hu-HU')}`, color: C3 }, { label: `határ: ${P.limName}`, color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 70), width: 5 })).concat([{ type: 'line', data: dens, color: C4, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}: ${n3(q[1])}` });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 5], label: 'blokkméret n (log skála)', format: pow10, ticks: 5 }, y: { domain: [-6, 0], label: 'sup |Fⁿ(aₙ + bₙx) − G(x)|', format: pow10 },
        legend: Object.keys(PAR).map(k => ({ label: PAR[k].name, color: COL[k] })),
        series: Object.keys(PAR).map(k => ({ type: 'line', data: CUR[k], color: COL[k], width: k === key ? 3 : 1.4, dash: k === key ? '' : '4 3' })).concat([{ type: 'points', data: [CUR[key][sN.value]], color: COL[key], r: 6 }]),
        tooltip: q => `n = ${n0(10 ** q[0])}: ${(10 ** q[1]).toExponential(1).replace('.', ',')}` });
      const ex = Math.exp(n * P.lnF(a + b)), lim = gevCdf(1, m, s, xi), dist = ksDist(P, n);
      f.out.innerHTML = `<span>aₙ = <b>${n3(a)}</b>, bₙ = <b>${b < 0.01 ? b.toExponential(2).replace('.', ',') : n3(b)}</b></span><span>legnagyobb eltérés: <b>${sciT(dist)}</b></span><span>a tartományon kívül: <b>${out}</b> / ${R}</span>`;
      const st = {
        exp: [['Exponenciális eloszlásra \\(F(x) = 1 - e^{-x}\\); a normálás \\(a_n = \\ln n\\), \\(b_n = 1\\):', String.raw`F^n(\ln n + x) = \Big(1 - \frac{e^{-x}}{n}\Big)^n \to \exp(-e^{-x})`]],
        par: [['Pareto(3)-ra \\(1 - F(x) = x^{-3}\\); a normálás \\(a_n = 0\\), \\(b_n = n^{1/3}\\) (az 1 − 1/n kvantilis):', String.raw`F^n(n^{1/3}x) = \Big(1 - \frac{x^{-3}}{n}\Big)^n \to \exp(-x^{-3}) = \Phi_3(x)`]],
        uni: [['Egyenletes(10; 30)-ra a felső végpont 30; a normálás \\(a_n = 30\\), \\(b_n = 20/n\\) (mintavizsga):', String.raw`F^n\Big(30 + \frac{20x}{n}\Big) = \Big(1 + \frac{x}{n}\Big)^n \to e^{x}\ \ (x \lt 0)`]],
        nor: [['Normálisra nincs ilyen egyszerű alak; a szokásos normálás:', String.raw`b_n = \frac{1}{\sqrt{2\ln n}} = ${F(b, 4)}, \quad a_n = \sqrt{2\ln n} - \frac{\ln\ln n + \ln 4\pi}{2\sqrt{2\ln n}} = ${F(a, 4)}`]],
      }[key];
      st.push([`A határ GEV-paraméterei: μ = ${n2(m)}, σ = ${n2(s)}, ξ = ${n2(xi)} (${P.limName}). Az x = 1 pontban a pontos és a határ-eloszlásfüggvény:`, String.raw`F^{${n}}(a_n + b_n\cdot 1) = ${F(ex, 5)}, \qquad G(1) = ${F(lim, 5)}`]);
      st.push([`A legnagyobb eltérés a teljes tartományon ${sciT(dist)}. ${key === 'nor' ? 'A normálisnál ez még n = 100 000-nél is százalékos nagyságrendű: a Gumbel-közelítés a normális maximumokra csak nagyon nagy blokkokra jó, ezért a GEV-illesztésnél a becsült ξ kis mintán gyakran negatív.' : key === 'uni' || key === 'par' ? 'Itt a konvergencia 1/n ütemű: az eltérés a blokkméret tízszerezésével tizedére esik.' : 'Az exponenciálisnál a konvergencia gyors, 1/n ütemű.'}`, String.raw`\sup_x\big|F^n(a_n + b_nx) - G(x)\big| = ${sci(dist)}`]);
      explain(f.calc, null, st);
    }
    upd();
  }

  // ---------- 2. GEV és visszatérési szint ----------
  function vizGev(root) {
    const f = frame(root, 'A GEV alakja és a visszatérésiszint-ábra', 'Bal oldalon a standard GEV-sűrűség (μ = 0, σ = 1) a választott ξ-vel, szaggatottan a Gumbel-eset (ξ = 0). Jobb oldalon a visszatérési szint a visszatérési periódus (log skála) függvényében: ξ = 0-nál egyenes, ξ > 0-nál felfelé hajlik, ξ < 0-nál a felső végponthoz simul (narancs vonal).');
    const sX = slider(f.ctr, { label: 'alakparaméter ξ', min: -0.6, max: 0.8, step: 0.05, value: 0.2, format: n2 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const xi = Math.abs(sX.value) < 1e-9 ? 0 : sX.value, xs = []; for (let k = 0; k <= 300; k++) xs.push(-3 + 11 * k / 300);
      const d = xs.map(x => [x, gevPdf(x, 0, 1, xi)]), d0 = xs.map(x => [x, gevPdf(x, 0, 1, 0)]), ym = Math.max(...d.map(q => q[1]), 0.37) * 1.12;
      const ser = [{ type: 'line', data: d0, color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'area', data: d, color: C1, opacity: 0.18 }, { type: 'line', data: d, color: C1, width: 2.4 }];
      if (xi < 0) ser.push({ type: 'vline', value: -1 / xi, color: C4, dash: '4 3' });
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-3, 8], label: 'z', format: n0, ticks: 6 }, y: { domain: [0, ym], label: 'sűrűség', format: n2 },
        legend: [{ label: `GEV, ξ = ${n2(xi)}`, color: C1 }, { label: 'Gumbel (ξ = 0)', color: MUTED }].concat(xi < 0 ? [{ label: 'felső végpont', color: C4 }] : []), series: ser, tooltip: q => `g(${n2(q[0])}) = ${n3(q[1])}` });
      const lt = []; for (let k = 0; k <= 120; k++) lt.push(0.2 + 2.8 * k / 120);
      const rl = lt.map(v => [v, gevRet(10 ** -v, 0, 1, xi)]), rl0 = lt.map(v => [v, gevRet(10 ** -v, 0, 1, 0)]);
      const all = rl.concat(rl0).map(q => q[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08;
      const s2 = [{ type: 'line', data: rl0, color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: rl, color: C1, width: 2.4 }];
      if (xi < 0) s2.push({ type: 'hline', value: -1 / xi, color: C4, dash: '4 3' });
      const marks = [10, 100].map(T => [Math.log10(T), gevRet(1 / T, 0, 1, xi)]); s2.push({ type: 'points', data: marks, color: C2, r: 5 });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 3], label: 'visszatérési periódus T (blokk, log skála)', format: pow10, ticks: 3 }, y: { domain: [lo - pad, Math.max(hi + pad, xi < 0 ? -1 / xi + pad : hi + pad)], label: 'visszatérési szint z', format: hi - lo > 40 ? n0 : n1 },
        legend: [{ label: `ξ = ${n2(xi)}`, color: C1 }, { label: 'Gumbel', color: MUTED }, { label: 'T = 10 és 100', color: C2 }], series: s2, tooltip: q => `T = ${n1(10 ** q[0])}: z = ${n2(q[1])}` });
      const z10 = gevRet(0.1, 0, 1, xi), z100 = gevRet(0.01, 0, 1, xi), z1000 = gevRet(0.001, 0, 1, xi), y100 = -Math.log(0.99);
      f.out.innerHTML = `<span>10 éves szint: <b>${n2(z10)}</b></span><span>100 éves: <b>${n2(z100)}</b></span><span>1000 éves: <b>${n2(z1000)}</b></span><span>${xi < 0 ? `felső végpont: <b>${n2(-1 / xi)}</b>` : xi > 0 ? `farokindex α = 1/ξ = <b>${n2(1 / xi)}</b>` : 'exponenciális farok'}</span>`;
      explain(f.calc, null, [
        ['A 100 blokkos (például 100 éves) szint: p = 0,01, ehhez \\(y_p = -\\ln(1 - p)\\):', xi === 0 ? String.raw`y_{0{,}01} = -\ln 0{,}99 = ${F(y100, 5)}, \qquad z_{0{,}01} = \mu - \sigma\ln y_p = -\ln ${F(y100, 5)} = ${F(z100, 3)}` : String.raw`y_{0{,}01} = ${F(y100, 5)}, \qquad z_{0{,}01} = \mu - \frac{\sigma}{\xi}\big(1 - y_p^{-\xi}\big) = -\frac{1}{${F(xi, 2)}}\big(1 - ${F(y100, 5)}^{${F(-xi, 2)}}\big) = ${F(z100, 3)}`],
        [`Mennyivel nagyobb a 100 éves szint a 10 évesnél, és az 1000 éves a 100 évesnél? Gumbel esetben a két lépés egyforma (≈ 2,30), ξ > 0-nál a második nagyobb, ξ < 0-nál kisebb:`, String.raw`z_{0{,}01} - z_{0{,}1} = ${F(z100 - z10, 3)}, \qquad z_{0{,}001} - z_{0{,}01} = ${F(z1000 - z100, 3)}`],
        xi < 0 ? ['ξ < 0: a végpont véges, minden visszatérési szint ez alatt marad:', String.raw`z_{\max} = \mu - \frac{\sigma}{\xi} = -\frac{1}{${F(xi, 2)}} = ${F(-1 / xi, 3)}`] : xi > 0 ? ['ξ > 0: a farok hatványos, \\(1 - G(z) \\approx (\\xi z)^{-1/\\xi}\\); a farokindex és a véges momentumok:', String.raw`\alpha = \frac{1}{\xi} = ${F(1 / xi, 2)}, \qquad E|Z|^r \lt \infty \iff r \lt ${F(1 / xi, 2)}`] : ['ξ = 0: Gumbel, a farok exponenciális, minden momentum véges.', String.raw`1 - G(z) \approx e^{-z}`],
        ['Annak a valószínűsége, hogy a 100 éves szintet 100 év alatt legalább egyszer túllépjük (független évekkel):', String.raw`1 - 0{,}99^{100} = ${F(1 - 0.99 ** 100, 4)} \approx 1 - e^{-1}`],
      ]);
    }
    upd();
  }

  // ---------- 3. ML, Wald és profil-likelihood ----------
  function hess(fn, x, h) { const n = x.length, H = [...Array(n)].map(() => new Array(n).fill(0)), f0 = fn(x);
    for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const e = (a, b) => { const y = x.slice(); y[i] += a * h[i]; y[j] += b * h[j]; return fn(y); };
      const v = i === j ? (e(1, 0) - 2 * f0 + e(-1, 0)) / (h[i] * h[i]) : (e(1, 1) - e(1, -1) - e(-1, 1) + e(-1, -1)) / (4 * h[i] * h[j]); H[i][j] = H[j][i] = v; } return H; }
  function inv3(M) { const [[a, b, c], [d, e, f], [g, h, i]] = M, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
    return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]]; }
  function vizMle(root) {
    const f = frame(root, 'GEV-illesztés és a 100 éves szint konfidenciaintervalluma', 'Szimulált blokkmaximumok (például m év legnagyobb napi vesztesége, %-ban) a választott valódi ξ-vel (μ = 3, σ = 1). Bal oldalon a visszatérésiszint-ábra: pontok a rendezett minta, kék az illesztett, szaggatott a valódi görbe; T = 100-nál a 95%-os Wald- (narancs) és profil-likelihood (rózsaszín) intervallum. Jobb oldalon a deviancia a 100 éves szint függvényében: a 3,84 alatti rész a profil-intervallum, a szaggatott parabola a Wald-közelítés.');
    const sX = slider(f.ctr, { label: 'valódi ξ', min: -0.3, max: 0.6, step: 0.05, value: 0.2, format: n2 }, upd);
    const sM = slider(f.ctr, { label: 'blokkok száma m', min: 15, max: 150, step: 5, value: 30, format: n0 }, upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const xiT = Math.abs(sX.value) < 1e-9 ? 0 : sX.value, m = sM.value, g = rng(17 + seed * 37), MU = 3, SG = 1, p = 0.01, yp = -Math.log(1 - p);
      const d = []; for (let i = 0; i < m; i++) { const u = Math.max(g(), 1e-12); d.push(xiT === 0 ? MU - SG * Math.log(-Math.log(u)) : MU + SG / xiT * (Math.pow(-Math.log(u), -xiT) - 1)); }
      d.sort((a, b) => a - b);
      const fit = gevFit(d), zhat = gevRet(p, fit.mu, fit.s, fit.xi), ztrue = gevRet(p, MU, SG, xiT);
      const nllv = v => gevNll(d, v[0], v[1], v[2]), x = [fit.mu, fit.s, fit.xi], H = hess(nllv, x, [1e-3 * fit.s, 1e-3 * fit.s, 1e-3]), V = inv3(H);
      const gr = [0, 1, 2].map(i => { const h = [1e-5, 1e-5, 1e-5][i], a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return (gevRet(p, a[0], a[1], a[2]) - gevRet(p, b[0], b[1], b[2])) / (2 * h); });
      let vz = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) vz += gr[i] * V[i][j] * gr[j]; const se = Math.sqrt(Math.max(vz, 1e-12)), wl = zhat - 1.96 * se, wu = zhat + 1.96 * se;
      // profil-likelihood: μ helyett z a paraméter
      const prof = z => { const obj = q => { const s = Math.exp(q[0]), xx = q[1], mu = Math.abs(xx) < 1e-7 ? z + s * Math.log(yp) : z + s / xx * (1 - Math.pow(yp, -xx)); return gevNll(d, mu, s, xx); };
        let best = null; for (const s0 of [st, [Math.log(fit.s), fit.xi], [Math.log(fit.s), fit.xi + 0.25], [Math.log(fit.s) - 0.3, Math.max(fit.xi - 0.25, -0.45)]]) { const r = nm(obj, s0, [0.1, 0.05], 300); if (!best || r.f < best.f) best = r; }
        st = best.x; return 2 * (best.f - fit.nll); };
      let st = [Math.log(fit.s), fit.xi]; const pts = [[zhat, 0]];
      for (let k = 1; k <= 40; k++) { const z = zhat + k * se / 5, D = prof(z); pts.push([z, D]); if (D > 6) break; }
      st = [Math.log(fit.s), fit.xi]; for (let k = 1; k <= 40; k++) { const z = zhat - k * se / 8, D = prof(z); pts.unshift([z, D]); if (D > 6) break; }
      const cross = side => { const arr = side > 0 ? pts.filter(q => q[0] >= zhat) : pts.filter(q => q[0] <= zhat).reverse(); for (let i = 1; i < arr.length; i++) if (arr[i][1] >= 3.841) { const [z0, d0] = arr[i - 1], [z1, d1] = arr[i]; return z0 + (3.841 - d0) / (d1 - d0) * (z1 - z0); } return NaN; };
      const pl = cross(-1), pu = cross(1);
      // bal: visszatérésiszint-ábra
      const lt = []; for (let k = 0; k <= 100; k++) lt.push(0.05 + 2.45 * k / 100);
      const curve = lt.map(v => [v, gevRet(10 ** -v, fit.mu, fit.s, fit.xi)]), tc = lt.map(v => [v, gevRet(10 ** -v, MU, SG, xiT)]), emp = d.map((z, i) => [-Math.log10(1 - (i + 1) / (m + 1)), z]);
      const yb = curve.concat(tc, emp).map(q => q[1]), lo0 = Math.min(...yb), hi0 = Math.max(...yb), ys = yb.concat([Math.max(wl, lo0 - 0.3 * (hi0 - lo0)), Math.min(isNaN(pu) ? wu : Math.max(pu, wu), hi0 + 1.5 * (hi0 - lo0))]), lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.06, cl = v => Math.max(lo - pad, Math.min(hi + pad, v));
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 2.5], label: 'visszatérési periódus (blokk, log skála)', format: pow10, ticks: 3 }, y: { domain: [lo - pad, hi + pad], label: 'visszatérési szint', format: n0 },
        legend: [{ label: 'illesztett', color: C1 }, { label: 'valódi', color: MUTED }, { label: 'Wald 95%', color: C4 }, { label: 'profil 95%', color: C2 }],
        series: [{ type: 'line', data: tc, color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: curve, color: C1, width: 2.4 }, { type: 'points', data: emp, color: fade(C3, 85), r: 3, ring: false },
          { type: 'segment', from: [1.94, cl(wl)], to: [1.94, cl(wu)], color: C4, width: 4 }, { type: 'segment', from: [2.06, cl(pl)], to: [2.06, isNaN(pu) ? hi + pad : cl(pu)], color: C2, width: 4 }],
        tooltip: q => `T = ${n1(10 ** q[0])}: ${n2(q[1])}` });
      const zmin = pts[0][0], zmax = pts[pts.length - 1][0], par = []; for (let k = 0; k <= 80; k++) { const z = zmin + (zmax - zmin) * k / 80; par.push([z, ((z - zhat) / se) ** 2]); }
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [zmin, zmax], label: '100 éves szint z', format: zmax - zmin > 20 ? n0 : n1, ticks: 5 }, y: { domain: [0, 6.5], label: 'deviancia 2(ℓ_max − ℓₚ(z))', format: n0 },
        legend: [{ label: 'profil-deviancia', color: C2 }, { label: 'Wald-parabola', color: C4 }, { label: 'χ²₁ 95%: 3,84', color: MUTED }, { label: 'valódi szint', color: C1 }],
        series: [{ type: 'hline', value: 3.841, color: MUTED, dash: '4 4' }, { type: 'line', data: par.filter(q => q[1] <= 6.5), color: C4, width: 1.8, dash: '6 4', hover: false }, { type: 'line', data: pts, color: C2, width: 2.6 }, { type: 'vline', value: ztrue, color: C1, dash: '2 3' }],
        tooltip: q => `z = ${n2(q[0])}: D = ${n2(q[1])}` });
      f.out.innerHTML = `<span>ML: μ = <b>${n2(fit.mu)}</b>, σ = <b>${n2(fit.s)}</b>, ξ = <b>${n2(fit.xi)}</b></span><span>100 éves szint: <b>${n2(zhat)}</b> (valódi ${n2(ztrue)})</span><span>Wald: <b>[${n2(wl)}; ${n2(wu)}]</b></span><span>profil: <b>[${n2(pl)}; ${isNaN(pu) ? 'nagyon nagy' : n2(pu)}]</b></span>`;
      explain(f.calc, null, [
        [`A ${m} blokkmaximum log-likelihoodját Nelder–Mead-módszerrel maximalizáljuk (több ξ-kezdőértékből indítva, a \\(1 + \\xi(z_i - \\mu)/\\sigma \\gt 0\\) feltétellel):`, String.raw`\hat\mu = ${F(fit.mu, 3)},\quad \hat\sigma = ${F(fit.s, 3)},\quad \hat\xi = ${F(fit.xi, 3)},\qquad \ell(\hat\vartheta) = ${F(-fit.nll, 2)}`],
        ['A 100 éves szint becslése a képletbe helyettesítve:', String.raw`\hat z_{0{,}01} = \hat\mu - \frac{\hat\sigma}{\hat\xi}\big(1 - ${F(yp, 5)}^{-\hat\xi}\big) = ${F(zhat, 3)} \qquad (\text{valódi: } ${F(ztrue, 3)})`],
        ['Wald-intervallum: a negatív log-likelihood numerikus Hesse-mátrixának inverze a kovariancia, a delta-módszer a szint szórását adja:', String.raw`\mathrm{se}(\hat z) = \sqrt{\nabla z^T\hat V\nabla z} = ${F(se, 3)}, \qquad ${F(zhat, 2)} \pm 1{,}96\cdot ${F(se, 3)} = [${F(wl, 2)};\ ${F(wu, 2)}]`],
        [`Profil-likelihood: minden rögzített z-re μ = z + (σ/ξ)(1 − y^{−ξ}) behelyettesítéssel (σ, ξ) szerint maximalizálunk, és ott vágjuk el, ahol a deviancia 3,84. ${isNaN(pu) ? 'A felső határ a vizsgált tartományon túl van: ennyi adatból felfelé szinte semmit nem tudunk kizárni.' : `Az intervallum aszimmetrikus: felfelé ${n2(pu - zhat)}, lefelé ${n2(zhat - pl)} egység.`}`, String.raw`\{z : 2(\ell(\hat\vartheta) - \ell_p(z)) \le 3{,}84\} = [${F(pl, 2)};\ ${isNaN(pu) ? '\\infty' : F(pu, 2)}]`],
      ]);
    }
    upd();
  }

  // ---------- 4. POT, mean excess, Hill ----------
  function vizPot(root) {
    const f = frame(root, 'Küszöbmódszer: mean excess ábra, GPD-illesztés és Hill-becslő', 'Tíz év (2500 nap) szimulált napi veszteség (%), Student-t eloszlással (ν szabadságfok, ekkor a valódi ξ = 1/ν). Bal oldalon az empirikus mean excess függvény (pontok) és a választott küszöb fölött az illesztett GPD-ből adódó egyenes. Jobb oldalon a Hill-ábra: a becsült ξ a felhasznált legnagyobb elemek k száma szerint; a narancs vonal a valódi ξ.');
    const sV = slider(f.ctr, { label: 'szabadságfok ν', min: 2.5, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const sQ = slider(f.ctr, { label: 'küszöb (kvantilis)', min: 0.8, max: 0.99, step: 0.01, value: 0.95, format: v => n0(v * 100) + '%' }, upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    let cache = null;
    function upd() {
      const nu = sV.value, q = sQ.value, N = 2500, key = nu + ':' + seed;
      if (!cache || cache.key !== key) { const g = rng(29 + seed * 53), x = []; for (let i = 0; i < N; i++) x.push(tSample(g, nu)); x.sort((a, b) => a - b); cache = { key, x }; }
      const x = cache.x, iu = Math.floor(q * N), u = x[iu], y = x.slice(iu + 1).map(v => v - u), nu_ = y.length, fit = gpdFit(y), xiT = 1 / nu;
      // mean excess
      const me = [], suf = new Array(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) suf[i] = suf[i + 1] + x[i];
      for (let i = Math.floor(0.5 * N); i <= N - 10; i += 8) me.push([x[i], suf[i + 1] / (N - i - 1) - x[i]]);
      const vmax = x[N - 10], line = fit.xi < 1 ? [[u, fit.s / (1 - fit.xi)], [vmax, (fit.s + fit.xi * (vmax - u)) / (1 - fit.xi)]] : [];
      const ymx = Math.max(...me.map(p => p[1]), ...(line.length ? line.map(p => p[1]) : [0])) * 1.1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [x[Math.floor(0.5 * N)], vmax], label: 'küszöb u (napi veszteség, %)', format: n1, ticks: 5 }, y: { domain: [0, ymx], label: 'átlagos túllépés e(u)', format: n1 },
        legend: [{ label: 'empirikus e(u)', color: C3 }, { label: 'GPD-ből', color: C1 }, { label: 'választott küszöb', color: C4 }],
        series: [{ type: 'points', data: me, color: fade(C3, 85), r: 3, ring: false }, { type: 'line', data: line, color: C1, width: 2.4, hover: false }, { type: 'vline', value: u, color: C4, dash: '4 3' }],
        tooltip: p => `u = ${n2(p[0])}: e = ${n2(p[1])}` });
      const hill = []; let sl = 0; for (let k = 1; k <= 600; k++) { sl += Math.log(x[N - k]); if (k >= 10 && x[N - k - 1] > 0) hill.push([k, sl / k - Math.log(x[N - k - 1])]); }
      const hk = hill.find(p => p[0] === Math.min(600, nu_)) || hill[hill.length - 1], yh = Math.max(1, ...hill.map(p => p[1])) * 1.05;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 600], label: 'felhasznált legnagyobb elemek száma k', format: n0, ticks: 6 }, y: { domain: [0, yh], label: 'becsült ξ', format: n2 },
        legend: [{ label: 'Hill-becslő', color: C1 }, { label: 'valódi ξ = 1/ν', color: C4 }, { label: 'GPD ML (a küszöbnél)', color: C2 }],
        series: [{ type: 'line', data: hill, color: C1, width: 2.2 }, { type: 'hline', value: xiT, color: C4, dash: '4 3' }, { type: 'points', data: [[Math.min(nu_, 600), fit.xi]], color: C2, r: 6 }],
        tooltip: p => `k = ${n0(p[0])}: ${n3(p[1])}` });
      const pp = 0.001, eta = nu_ / N, varP = u + fit.s / fit.xi * (Math.pow(pp / eta, -fit.xi) - 1), es = (varP + fit.s - fit.xi * u) / (1 - fit.xi), h = N * (1 - pp) - 1, i0 = Math.floor(h), varE = x[i0] + (h - i0) * (x[i0 + 1] - x[i0]), varT = tQuantUpper(pp, nu);
      f.out.innerHTML = `<span>küszöb u = <b>${n2(u)}</b>, túllépések: <b>${nu_}</b></span><span>GPD: skála <b>${n3(fit.s)}</b>, ξ = <b>${n3(fit.xi)}</b> (valódi ${n3(xiT)})</span><span>99,9%-os VaR: POT <b>${n2(varP)}</b>, empirikus ${n2(varE)}, valódi ${n2(varT)}</span><span>99,9%-os ES (POT): <b>${n2(es)}</b></span>`;
      explain(f.calc, null, [
        [`A küszöb a minta ${n0(q * 100)}%-os kvantilise; fölötte ${nu_} megfigyelés van, ezek túllépéseire illesztünk GPD-t maximum likelihooddal:`, String.raw`u = ${F(u, 3)}, \quad \hat\eta = \frac{n_u}{n} = \frac{${nu_}}{${N}} = ${F(eta, 4)}, \qquad \hat{\tilde\sigma} = ${F(fit.s, 3)}, \quad \hat\xi = ${F(fit.xi, 3)}`],
        ['A mean excess egyenes a GPD-ből: a küszöbnél és meredeksége:', String.raw`e(u) = \frac{\tilde\sigma}{1 - \xi} = \frac{${F(fit.s, 3)}}{1 - ${sgn(fit.xi)}} = ${F(fit.s / (1 - fit.xi), 3)}, \qquad \text{meredekség } \frac{\xi}{1 - \xi} = ${F(fit.xi / (1 - fit.xi), 3)}`],
        ['A 99,9%-os VaR (p = 0,001, átlagosan négyévente egyszer túllépett napi veszteség) a POT-kvantilisből, és a hozzá tartozó várható veszteség:', String.raw`x_{0{,}001} = ${F(u, 3)} + \frac{${F(fit.s, 3)}}{${sgn(fit.xi)}}\Big(\Big(\frac{0{,}001}{${F(eta, 4)}}\Big)^{-${sgn(fit.xi)}} - 1\Big) = ${F(varP, 3)}, \qquad \mathrm{ES} = \frac{${F(varP, 3)} + ${F(fit.s, 3)} - ${sgn(fit.xi)}\cdot ${F(u, 3)}}{1 - ${sgn(fit.xi)}} = ${F(es, 3)}`],
        [`Összevetés: a valódi t-eloszlás 99,9%-os kvantilise ${n2(varT)}, az empirikus kvantilis (a 2–3. legnagyobb elem között) ${n2(varE)}. A Hill-becslő ugyanennyi (k = ${hk[0]}) elemből:`, String.raw`H_{k,n} = \frac{1}{k}\sum_{j=1}^{k}\ln X_{(n-j+1)} - \ln X_{(n-k)} = ${F(hk[1], 3)} \qquad (\text{valódi } \xi = 1/${F(nu, 1)} = ${F(xiT, 3)})`],
      ]);
    }
    upd();
  }

  // ---------- 5. extrémindex: ARMAX ----------
  function vizExt(root) {
    const f = frame(root, 'Szélsőségek klaszterekben: az extrémindex becslése', 'ARMAX-folyamat: Xₜ = max(a·Xₜ₋₁, (1 − a)·Zₜ), Zₜ független egységnyi Fréchet. Egy nagy sokk utána még néhány napig magasan tartja a folyamatot, ezért a küszöbtúllépések csoportosan jönnek; a valódi extrémindex θ = 1 − a. Bal oldalon a folyamat utolsó 250 értéke (log skála) a küszöbbel; jobb oldalon a blokkbecslő a küszöb függvényében.');
    const sA = slider(f.ctr, { label: 'függés a', min: 0, max: 0.9, step: 0.1, value: 0.5, format: n1 }, upd);
    const sQ = slider(f.ctr, { label: 'küszöb (kvantilis)', min: 0.9, max: 0.995, step: 0.005, value: 0.98, format: v => n1(v * 100) + '%' }, upd);
    const sR = slider(f.ctr, { label: 'blokkhossz r', min: 5, max: 50, step: 5, value: 10, format: n0 }, upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    const N = 10000;
    const est = (X, s, q, r) => { const u = s[Math.floor(q * N)], k = Math.floor(N / r); let Nn = 0, Z = 0; for (let b = 0; b < k; b++) { let hit = false; for (let i = b * r; i < (b + 1) * r; i++) if (X[i] > u) { Nn++; hit = true; } if (hit) Z++; } return { u, Nn, Z, k, th: Math.log(1 - Z / k) / (r * Math.log(1 - Nn / (k * r))) }; };
    function upd() {
      const a = Math.round(sA.value * 10) / 10, q = sQ.value, r = sR.value, g = rng(7 + seed * 41), X = []; let x = -1 / Math.log(Math.max(g(), 1e-12));
      for (let i = 0; i < N; i++) { x = Math.max(a * x, (1 - a) * (-1 / Math.log(Math.max(g(), 1e-12)))); X.push(x); }
      const s = X.slice().sort((p, q2) => p - q2), e = est(X, s, q, r), th = 1 - a;
      const tail = X.slice(N - 250).map((v, i) => [i, Math.log10(v)]), ex = tail.filter(p => p[1] > Math.log10(e.u)), ymx = Math.max(...tail.map(p => p[1]), Math.log10(e.u)) + 0.3;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 250], label: 'idő (az utolsó 250 megfigyelés)', format: n0, ticks: 5 }, y: { domain: [-1, ymx], label: 'Xₜ (log skála)', format: pow10 },
        legend: [{ label: 'folyamat', color: C1 }, { label: 'küszöb', color: C4 }, { label: 'túllépés', color: C2 }],
        series: [{ type: 'line', data: tail, color: C1, width: 1.4 }, { type: 'hline', value: Math.log10(e.u), color: C4, dash: '4 3' }, { type: 'points', data: ex, color: C2, r: 4 }],
        tooltip: p => `t = ${p[0]}: ${n2(10 ** p[1])}` });
      const qs = []; for (let v = 0.9; v <= 0.9951; v += 0.005) qs.push(v);
      const thB = qs.map(v => { const z = est(X, s, v, r); return [v * 100, z.th]; }), thS = qs.map(v => { const z = est(X, s, v, r); return [v * 100, z.Z / z.Nn]; });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [90, 99.5], label: 'küszöb kvantilise (%)', format: n1, ticks: 5 }, y: { domain: [0, 1.15], label: 'becsült θ', format: n1 },
        legend: [{ label: 'blokkbecslő', color: C1 }, { label: 'Z / N (klaszterek / túllépések)', color: C3 }, { label: 'valódi θ = 1 − a', color: C4 }],
        series: [{ type: 'hline', value: th, color: C4, dash: '4 3' }, { type: 'line', data: thS, color: C3, width: 1.6, dash: '5 3' }, { type: 'line', data: thB, color: C1, width: 2.4 }, { type: 'vline', value: q * 100, color: MUTED, dash: '2 3' }],
        tooltip: p => `${n1(p[0])}%: ${n3(p[1])}` });
      f.out.innerHTML = `<span>túllépések N = <b>${e.Nn}</b>, ilyen blokkok Z = <b>${e.Z}</b> / ${e.k}</span><span>becsült θ = <b>${n3(e.th)}</b> (valódi ${n2(th)})</span><span>átlagos klaszterméret ≈ <b>${n2(1 / e.th)}</b></span>`;
      explain(f.calc, null, [
        [`A küszöb a ${n1(q * 100)}%-os kvantilis. A ${N} megfigyelést ${e.k} darab ${r} hosszú blokkra bontjuk, és megszámoljuk a túllépéseket és a túllépést tartalmazó blokkokat:`, String.raw`u = ${F(e.u, 2)}, \qquad N_n = ${e.Nn}, \qquad Z_n = ${e.Z}, \qquad k_n = ${e.k}, \quad r_n = ${r}`],
        ['A blokkbecslő: egy blokk maximuma \\(F^{\\theta r}\\) szerint marad a küszöb alatt, ezt vetjük össze a tapasztalt aránnyal:', String.raw`\hat\theta = \frac{\ln(1 - ${e.Z}/${e.k})}{${r}\cdot\ln(1 - ${e.Nn}/${e.k * r})} = \frac{${F(Math.log(1 - e.Z / e.k), 4)}}{${F(r * Math.log(1 - e.Nn / (e.k * r)), 4)}} = ${F(e.th, 3)}`],
        [`Értelmezés: θ az átlagos klaszterméret reciproka. Egy nagy sokk után a folyamat \\(a^j\\) ütemben cseng le, ezért egy klaszter átlagosan \\(1/(1 - a) = ${F(1 / th, 2)}\\) túllépésből áll (magas küszöbnél).`, String.raw`\theta = 1 - a = ${F(th, 2)}, \qquad \frac{Z_n}{N_n} = ${F(e.Z / e.Nn, 3)}`],
        [`Következmény: a blokkmaximum eloszlása \\(G^\\theta\\), ugyanazzal a ξ-vel. Az n hosszú szakasz maximumára úgy számolhatunk, mintha csak \\(\\theta n\\) független megfigyelés lenne. ${a >= 0.7 ? 'Erős függésnél a becslő a küszöbtől és a blokkhossztól is erősen függ: a klaszterek hosszabbak lehetnek, mint egy blokk.' : ''}`, String.raw`P(M_n \le u_n) \approx F(u_n)^{\theta n}`],
      ]);
    }
    upd();
  }

  // ---------- 6. kétdimenziós logisztikus modell ----------
  function posStab(al, g) { const V = Math.PI * (g() - 0.5), W = -Math.log(1 - g()); return Math.sin(al * (V + Math.PI / 2)) / Math.pow(Math.cos(V), 1 / al) * Math.pow(Math.cos(Math.PI * al / 2 + (al - 1) * V) / W, (1 - al) / al); }
  function vizBiv(root) {
    const f = frame(root, 'Logisztikus kétdimenziós extrémérték-modell', 'Bal oldalon a Pickands-függvény: a narancs háromszög alja (max(t, 1 − t)) a teljes függés, a felső vonal (1) a függetlenség, a kék görbe a logisztikus modell; a pontok a szimulált mintából becsült Â(t). Jobb oldalon 1000 mintaelem egyenletes (kopula-) skálán: kis α mellett a szélsőségek együtt jönnek, a jobb felső sarok besűrűsödik.');
    const sA = slider(f.ctr, { label: 'függési paraméter α', min: 0.1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, g = rng(13 + seed * 29), M = 1000, Y = [];
      for (let i = 0; i < M; i++) { const S = al >= 1 - 1e-9 ? 1 : posStab(al, g), e1 = -Math.log(1 - g()), e2 = -Math.log(1 - g()); Y.push([Math.pow(S / e1, al), Math.pow(S / e2, al)]); }
      const A = t => Math.pow(Math.pow(t, 1 / al) + Math.pow(1 - t, 1 / al), al), tt = []; for (let k = 0; k <= 100; k++) tt.push(k / 100);
      const Ahat = []; for (let k = 1; k < 20; k++) { const t = k / 20; let sZ = 0; for (const [y1, y2] of Y) sZ += Math.min(1 / y1 / t, 1 / y2 / (1 - t)); Ahat.push([t, M / sZ]); }
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 't', format: n1, ticks: 5 }, y: { domain: [0.45, 1.05], label: 'A(t)', format: n1 },
        legend: [{ label: `logisztikus, α = ${n2(al)}`, color: C1 }, { label: 'becsült Â(t)', color: C3 }, { label: 'korlátok', color: C4 }],
        series: [{ type: 'line', data: [[0, 1], [0.5, 0.5], [1, 1]], color: C4, width: 1.4, dash: '4 3', hover: false }, { type: 'hline', value: 1, color: C4, dash: '4 3' }, { type: 'line', data: tt.map(t => [t, A(t)]), color: C1, width: 2.6 }, { type: 'points', data: Ahat, color: C3, r: 4 }],
        tooltip: p => `A(${n2(p[0])}) = ${n3(p[1])}` });
      const U = Y.map(([a, b]) => [Math.exp(-1 / a), Math.exp(-1 / b)]);
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'U₁ = exp(−1/Y₁)', format: n1, ticks: 5 }, y: { domain: [0, 1], label: 'U₂ = exp(−1/Y₂)', format: n1 },
        legend: [{ label: '1000 mintaelem', color: C1 }], series: [{ type: 'points', data: U, color: fade(C1, 60), r: 2.2, ring: false }], tooltip: p => `(${n3(p[0])}; ${n3(p[1])})` });
      const chi = 2 - Math.pow(2, al), q = 0.95, nb = U.filter(p => p[1] > q).length, both = U.filter(p => p[0] > q && p[1] > q).length, A5 = Ahat[9][1];
      f.out.innerHTML = `<span>χ = 2 − 2<sup>α</sup> = <b>${n3(chi)}</b></span><span>extremális együttható θ<sub>E</sub> = 2<sup>α</sup> = <b>${n3(2 ** al)}</b></span><span>Kendall-τ = 1 − α = <b>${n2(1 - al)}</b></span><span>mintában: P(U₁ > 0,95 | U₂ > 0,95) ≈ <b>${nb ? n2(both / nb) : '–'}</b></span>`;
      explain(f.calc, null, [
        ['A logisztikus modell eloszlásfüggvénye egységnyi Fréchet-peremekkel, és a hozzá tartozó Pickands-függvény a t = 1/2 pontban:', String.raw`G(x_1, x_2) = \exp\Big\{-\big(x_1^{-1/\alpha} + x_2^{-1/\alpha}\big)^{\alpha}\Big\}, \qquad A(\tfrac{1}{2}) = 2^{\alpha - 1} = 2^{${F(al - 1, 2)}} = ${F(A(0.5), 4)}`],
        ['Farokösszefüggés és extremális együttható:', String.raw`\chi = 2 - 2A(\tfrac{1}{2}) = 2 - 2^{${F(al, 2)}} = ${F(chi, 4)}, \qquad \theta_E = 2^{${F(al, 2)}} = ${F(2 ** al, 4)}`],
        ['Nemparaméteres Pickands-becslő a mintából: \\(Z_i = \\min\\big(\\frac{1/Y_{i1}}{t}, \\frac{1/Y_{i2}}{1 - t}\\big)\\) exponenciális, várható értéke \\(1/A(t)\\):', String.raw`\hat A(\tfrac{1}{2}) = \frac{n}{\sum_i Z_i} = ${F(A5, 4)} \qquad (\text{elméleti: } ${F(A(0.5), 4)})`],
        [`A szimuláció módja: S pozitív α-stabilis változó (\\(E\\,e^{-sS} = e^{-s^\\alpha}\\)), \\(E_1, E_2\\) független exponenciálisak, és \\(Y_j = (S/E_j)^\\alpha\\). A közös S miatt a két koordináta együtt nagy; ez ugyanaz a „közös skálázó” gondolat, mint a stabilis fejezet elliptikus modelljében.`, String.raw`P(Y_1 \le x_1, Y_2 \le x_2) = E\,e^{-S(x_1^{-1/\alpha} + x_2^{-1/\alpha})} = e^{-(x_1^{-1/\alpha} + x_2^{-1/\alpha})^\alpha}`],
      ]);
    }
    upd();
  }

  KT.topics['aring/evt'] = {
    glossary: {
      defs: {
        xi: ['ξ', 'Alakparaméter: ξ > 0 hatványos (Fréchet) farok, farokindex 1/ξ; ξ = 0 exponenciális (Gumbel); ξ < 0 véges végpont (Weibull).'],
        mu: ['μ', 'A GEV helyparamétere.'], sig: ['σ', 'A GEV skálaparamétere.'], st: ['σ̃', 'A GPD skálaparamétere a küszöbnél: σ + ξ(u − μ).'],
        Mn: ['Mₙ', 'n megfigyelés maximuma (blokkmaximum).'], an: ['aₙ', 'Normáló eltolás a maximumhoz.'], bn: ['bₙ', 'Normáló skála a maximumhoz (bₙ > 0).'],
        G: ['G', 'A normált maximum határeloszlás-függvénye (GEV).'], zp: ['z_p', 'Visszatérési szint: a blokkmaximum p valószínűséggel lépi túl, átlagosan 1/p blokkonként egyszer.'],
        yp: ['y_p', '−ln(1 − p) ≈ p.'], u: ['u', 'Küszöb a POT-módszerben.'], eta: ['η', 'A küszöbtúllépés valószínűsége, P(X > u); becslése n_u/n.'],
        e: ['e(u)', 'Mean excess: E(X − u | X > u).'], H: ['H_{k,n}', 'Hill-becslő: a legnagyobb k elem log-túllépéseinek átlaga.'], th: ['θ', 'Extrémindex: az átlagos klaszterméret reciproka, 0 < θ ≤ 1.'],
        Nn: ['N_n', 'A küszöb feletti megfigyelések száma.'], Zn: ['Z_n', 'Azon blokkok száma, amelyekben volt küszöbtúllépés.'], kn: ['k_n', 'A blokkok száma.'], rn: ['r_n', 'A blokkok hossza.'],
        A: ['A(t)', 'Pickands-féle függvény: a kétdimenziós extrémérték-eloszlás függési szerkezete; max(t, 1 − t) ≤ A(t) ≤ 1.'], chi: ['χ', 'Farokösszefüggési együttható: P(U₁ > u | U₂ > u) határértéke, ha u → 1.'],
        al: ['α', 'Itt: a logisztikus modell függési paramétere (α = 1 független, α → 0 teljes függés); a Fréchet-típusnál a farokindex.'],
        tau: ['τ', 'A Poisson-kapcsolatban az n(1 − F(uₙ)) határértéke: a küszöb feletti megfigyelések várható száma.'], ell: ['ℓ', 'Log-likelihood; ℓₚ a profil-log-likelihood.'],
        Phi: ['Φ_α', 'Fréchet-eloszlásfüggvény: exp(−x^(−α)), x > 0.'], Psi: ['Ψ_α', 'Weibull-típusú (fordított) eloszlásfüggvény: exp(−(−x)^α), x < 0.'], Lam: ['Λ', 'Gumbel-eloszlásfüggvény: exp(−e^(−x)).'],
        xF: ['x_F', 'Az eloszlás felső végpontja: sup{x : F(x) < 1}.'], V: ['V(x)', 'Az exponens-mérték: G = exp(−V).'],
      },
      symbols: [
        [String.raw`\\hat\\xi|\\xi(?![A-Za-z])`, 'xi'], [String.raw`\\hat\\mu|\\mu(?![A-Za-z])`, 'mu'], [String.raw`\\hat\{\\tilde\\sigma\}|\\tilde\\sigma(?:_\{?[uv0]+\}?)?`, 'st'], [String.raw`\\hat\\sigma|\\sigma(?![A-Za-z_])`, 'sig'],
        [String.raw`M_n|M_\{r_n\}`, 'Mn'], [String.raw`(?<![A-Za-z\\{_])a_n`, 'an'], [String.raw`(?<![A-Za-z\\{_])b_n`, 'bn'], [String.raw`\\hat z_\{0\{,\}0?0?1\}|(?<![A-Za-z\\{_])z_p|(?<![A-Za-z\\{_])z_\{0\{,\}0?0?1\}`, 'zp'], [String.raw`(?<![A-Za-z\\{_])y_p`, 'yp'],
        [String.raw`\\hat\\eta|\\eta(?![A-Za-z])`, 'eta'], [String.raw`(?<![A-Za-z\\{_])e\(u\)`, 'e'], [String.raw`H_\{k,n\}`, 'H'], [String.raw`\\hat\\theta|\\theta(?![A-Za-z_])`, 'th'],
        [String.raw`N_n`, 'Nn'], [String.raw`Z_n`, 'Zn'], [String.raw`(?<![A-Za-z\\{_])k_n`, 'kn'], [String.raw`(?<![A-Za-z\\{_])r_n`, 'rn'], [String.raw`(?<![A-Za-z\\{_])A\(t\)`, 'A'], [String.raw`\\chi(?![A-Za-z^_])`, 'chi'],
        [String.raw`\\Phi_\\alpha`, 'Phi'], [String.raw`\\Psi_\\alpha`, 'Psi'], [String.raw`\\Lambda(?![A-Za-z])`, 'Lam'], [String.raw`x_F`, 'xF'], [String.raw`(?<![A-Za-z\\{_])V\(x\)`, 'V'],
      ],
      terms: [
        ['blokkmaximum', 'Blokkmaximum', 'Egy rögzített hosszú időszak (blokk) legnagyobb megfigyelése.'],
        ['Fisher–Tippett', 'Fisher–Tippett-tétel', 'A normált maximum lehetséges nem elfajult határeloszlásai: Fréchet, Weibull, Gumbel (együtt: GEV).'],
        ['max-stabil', 'Max-stabilitás', 'Gⁿ(x) = G(aₙx + bₙ): a maximum ugyanolyan típusú.'], ['vonzáskörzet', 'Max-vonzáskörzet', 'Azok az eloszlások, amelyek normált maximuma egy adott G-hez tart.'],
        ['GEV', 'Általánosított extrémérték-eloszlás (GEV)', 'exp{−(1 + ξ(z − μ)/σ)^(−1/ξ)}: a három típus egy családban.'], ['GPD', 'Általánosított Pareto-eloszlás (GPD)', 'A küszöbtúllépések határeloszlása: 1 − (1 + ξy/σ̃)^(−1/ξ).'],
        ['visszatérési szint', 'Visszatérési szint', 'Az a szint, amelyet a blokkmaximum átlagosan T blokkonként egyszer lép túl.'], ['visszatérési periódus', 'Visszatérési periódus', 'T = 1/p: átlagosan ennyi blokkonként egy túllépés.'],
        ['mean excess', 'Mean excess függvény', 'E(X − u | X > u); GPD esetén a küszöb lineáris függvénye.'], ['Hill-', 'Hill-becslő', 'A legnagyobb k elem log-túllépéseinek átlaga: a ξ = 1/α farokparaméter becslése.'],
        ['profil-likelihood', 'Profil-likelihood', 'Egy paraméter rögzített értékeire a többi szerint maximalizált likelihood; ebből aszimmetrikus konfidenciaintervallum.'], ['deviancia', 'Deviancia', '2(ℓ_max − ℓₚ): aszimptotikusan χ²-eloszlású.'],
        ['extrémindex', 'Extrémindex', 'θ ∈ (0, 1]: az átlagos klaszterméret reciproka függő sorozatokban.'], ['Pickands', 'Pickands-függvény', 'A(t): a kétdimenziós extrémérték-eloszlás függési szerkezete.'],
        ['farokösszefügg', 'Farokösszefüggés', 'Annak a határvalószínűsége, hogy az egyik változó szélsőséges, ha a másik az.'], ['aszimptotikusan független', 'Aszimptotikus függetlenség', 'χ = 0: a nagyon nagy értékek függetlenül jönnek (például normális eloszlás, ρ < 1).'],
        ['katasztrófakötvény', 'Katasztrófakötvény', 'Kötvény, amelynek tőkéje egy definiált katasztrófaesemény esetén a kibocsátó biztosítóé lesz.'], ['SPV', 'SPV', 'Különcélú társaság: csak az adott ügylet lebonyolítására jön létre, csődtávoli.'],
        ['Anderson–Darling', 'Anderson–Darling-teszt', 'Az eloszlásfüggvények súlyozott négyzetes eltérésén alapuló illeszkedésvizsgálat, mindkét farokra érzékeny.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizMax(c.querySelector('#viz-max')); vizGev(c.querySelector('#viz-gev')); vizMle(c.querySelector('#viz-mle')); vizPot(c.querySelector('#viz-pot')); vizExt(c.querySelector('#viz-ext')); vizBiv(c.querySelector('#viz-biv'));
      wireJumps(c);
    },
  };
})();
