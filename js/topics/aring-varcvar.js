/* Áringadozások · 7. fejezet: VaR és CVaR. Koherens kockázati mértékek, a VaR szubadditivitásának hiánya,
   VaR-becslés (empirikus és súlyozott kvantilis), CVaR-definíciók és a Rockafellar–Uryasev-alak, modellfüggés
   (normális és t), időben változó kockázat (GARCH, extremális index), CVaR-optimális portfólió.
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
  const t4q = p => { const a = 4 * p * (1 - p), q = Math.cos(Math.acos(Math.sqrt(a)) / 3) / Math.sqrt(a); return Math.sign(p - 0.5) * 2 * Math.sqrt(Math.max(0, q - 1)); };
  const tq = (p, nu) => nu === 4 ? t4q(p) : tInv(p, nu);
  const tSample = (g, nu) => { const z = normal(g); let w = 0; for (let k = 0; k < nu; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / nu); };
  const srt = a => Float64Array.from(a).sort();
  // VaR és CVaR zárt alakban: normális és (szórásra skálázott) t-eloszlás, veszteségre
  function riskNorm(a, s) { const z = normInv(a); return { v: s * z, e: s * normPdf(z) / (1 - a) }; }
  function riskT(a, s, nu) { const k = s * Math.sqrt((nu - 2) / nu), q = tq(a, nu), f = Math.exp(tPdfLog(q, nu)); return { v: k * q, e: k * (nu + q * q) / (nu - 1) * f / (1 - a), q, f, k }; }
  // általános (Acerbi-féle) CVaR diszkrét eloszlásra: VaR + E(X − VaR)⁺/(1 − α)
  function discRisk(xs, ps, a) { const idx = xs.map((x, i) => i).sort((i, j) => xs[i] - xs[j]); let c = 0, v = xs[idx[idx.length - 1]];
    for (const i of idx) { c += ps[i]; if (c >= a - 1e-12) { v = xs[i]; break; } }
    let ex = 0; xs.forEach((x, i) => { if (x > v) ex += ps[i] * (x - v); }); return { v, e: v + ex / (1 - a) }; }
  // empirikus VaR és CVaR rendezett mintából
  const empVaR = (s, a) => s[Math.min(s.length - 1, Math.ceil(a * s.length) - 1)];
  function empES(s, a) { const n = s.length, k = Math.min(n - 1, Math.ceil(a * n) - 1); let t = 0; for (let i = k; i < n; i++) t += s[i]; return t / (n - k); }
  const DEALS = {
    bondcf: { type: 'cf', n: 1, w: 760, rowH: 118, left: 250, right: 90, ticks: ['ma', '1 év múlva'],
      rows: [{ name: 'Egy kötvény, nincs csőd', sub: 'valószínűség 96%', flows: [{ t: 0, v: -100, text: '−100 (vételár)', color: 'c2' }, { t: 1, v: 106, text: '+106 (tőke + kamat)', color: 'c3' }] },
        { name: 'Egy kötvény, csőd', sub: 'valószínűség 4%: semmi sem jön vissza', flows: [{ t: 0, v: -100, text: '−100 (vételár)', color: 'c2' }] },
        { name: 'Fele-fele két kötvényben,', sub: 'pontosan egy csőd: 7,68%', flows: [{ t: 0, v: -100, text: '−50 − 50', color: 'c2' }, { t: 1, v: 53, text: '+53 (csak a túlélő fizet)', color: 'c4' }] }],
      caption: 'Egy egyéves, csődkockázatos kötvény pénzáramai. Egyetlen kötvénynél a csőd valószínűsége (4%) kisebb, mint 5%, ezért a 95%-os VaR „nem látja” a csődöt: VaR = −6, vagyis nyereség. Ha a pénzt két független kötvény között osztjuk meg, annak a valószínűsége, hogy legalább az egyik csődbe megy, 1 − 0,96² = 7,84% &gt; 5%, és a VaR 47-re ugrik. A VaR szerint tehát a diverzifikáció növeli a kockázatot; a CVaR szerint (helyesen) csökkenti.' },
    putwrite: { w: 960, h: 320, aria: 'Eladási opció kiírásának szereplői',
      nodes: { W: party(160, 80, 'Opcióíró', 'eladja a put opciót', 'me', 220), B: party(800, 80, 'Opcióvevő', 'védelmet vesz zuhanás ellen', 'cp', 220), K: party(480, 250, 'Elszámolóház', 'fedezet, napi elszámolás', 'bank', 240) },
      edges: [{ from: 'B', to: 'W', label: 'opciós díj (prémium) ma', color: 'c1', lane: -1 }, { from: 'W', to: 'B', label: 'lejáratkor max(K − S, 0)', color: 'c2', lane: -1 },
        { from: 'W', to: 'K', label: 'letét (margin)', color: 'muted', lane: 0, dash: '4 3' }, { from: 'B', to: 'K', label: 'prémium kifizetése', color: 'muted', lane: 0, dash: '4 3' }],
      caption: 'Az opcióírás tipikus „aszimmetrikus” kockázat: az opcióíró szinte mindig megtartja a prémiumot (kis, biztosnak látszó nyereség), de ritkán, egy nagy esésnél sokat fizet. A szórás és a 95%-os VaR ezt a ritka nagy veszteséget alig vagy egyáltalán nem érzékeli, ha a valószínűsége 5% alatt van; a CVaR a farok átlagaként igen.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Áringadozások · 7. fejezet</p>
  <h1>VaR és CVaR: mennyi pénzt tegyünk félre a rossz napokra?</h1>
  <p class="hero-lead">A bankok és a szabályozók egyetlen számmal szeretnék kifejezni egy portfólió kockázatát: mekkora veszteség fordulhat elő egy rossz napon. A VaR egy kvantilis („a napok 99%-ában ennél kevesebbet veszítünk”), a CVaR a kvantilisen túli veszteségek átlaga („ha már rossz a nap, átlagosan ennyit”). A fejezet arról szól, miért nem mindegy, melyiket használjuk: a VaR büntetheti a diverzifikációt, a CVaR nem; a becslésük és a modellválasztás pedig sokszor nagyobb hatású, mint maga a definíció.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\mathrm{VaR}_\alpha(X) = \inf\{x : P(X \le x) \ge \alpha\}} \qquad \htmlClass{c-prem}{\mathrm{CVaR}_\alpha(X) = \min_C\Big\{C + \frac{E(X - C)^+}{1 - \alpha}\Big\}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a veszteség α-kvantilise: ennél nagyobb veszteség legfeljebb 1 − α valószínűséggel fordul elő</span><span><i class="c-prem-bg"></i>a kvantilis fölötti farok átlaga, Rockafellar és Uryasev minimumalakjában</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-koherencia"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="30" width="20" height="28" fill="currentColor" opacity=".5"/><rect x="40" y="38" width="20" height="20" fill="currentColor" opacity=".5"/><rect x="80" y="14" width="26" height="44" fill="var(--hero-accent)"/><path d="M66 36 H76" stroke="currentColor" stroke-width="2"/></svg><b>1. Koherencia</b><span>mikor jó egy mérték?</span></a></li>
    <li><a href="#c-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 8, 60 8 S 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".7"/><path d="M84 6 V60" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="4 3"/></svg><b>2. VaR</b><span>kvantilis és becslése</span></a></li>
    <li><a href="#c-cvar"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 8, 60 8 S 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".7"/><path d="M84 40 C 92 50, 100 56, 112 58 L84 58 Z" fill="var(--hero-accent)"/></svg><b>3. CVaR</b><span>a farok átlaga</span></a></li>
    <li><a href="#c-modell"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 34 58, 44 6, 60 6 S 86 58, 112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M8 56 C 40 54, 46 14, 60 14 S 80 54, 112 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Modell</b><span>normális vagy t?</span></a></li>
    <li><a href="#c-garch"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 32 l6 -3 l6 5 l6 -4 l6 3 l6 -2 l4 -14 l4 26 l4 -20 l4 16 l4 -10 l6 4 l6 -2 l6 2 l6 -1 l6 1 l6 -1 l6 1 l6 -1" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>5. GARCH</b><span>időben változó kockázat</span></a></li>
    <li><a href="#c-portfolio"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 14 C 40 60, 80 60, 110 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="60" cy="49" r="4.5" fill="currentColor"/></svg><b>6. Portfólió</b><span>minimum-CVaR</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-koherencia">Koherencia</a><a href="#c-var">VaR</a><a href="#c-cvar">CVaR</a><a href="#c-modell">Modellfüggés</a><a href="#c-garch">GARCH</a><a href="#c-portfolio">Portfólió</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A VaR számításának gyakorlati módszerei (historikus, paraméteres, Monte-Carlo) a <a href="#/pkk/t02">Pénzügyi kockázatok kezelése</a> tárgy VaR-fejezetében, a vastag farkak és az extrémérték-elmélet az <a href="#/aring/evt">Extrémérték-elmélet</a> fejezetben, a portfólióoptimalizálás becslési hibája a <a href="#/aring/randommatrix">Véletlen mátrixok</a> fejezetben van.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Veszteségváltozó és előjel-konvenció</b><i>loss variable, sign convention</i><p>Ebben a fejezetben X mindig <em>veszteséget</em> jelöl: a pozitív érték rossz, a negatív érték nyereség. Ha a portfólió értéke $V_0$-ról $V_1$-re változik, a veszteség $X = V_0 - V_1$ (vagy hozamokban $X = -r$). Két konvenció él egymás mellett: a kockázatkezelők és az előadás a veszteséget teszik a jobb oldalra (ekkor a VaR egy felső kvantilis), sok tankönyv és az R csomagok egy része a hozamot (ekkor a VaR egy alsó kvantilis negatívja). A képletek ugyanazok, csak az előjelek fordulnak meg, ezért egy feladatnál mindig először azt érdemes tisztázni, melyik oldalon van a veszteség.</p></div>
  <div><b>Megbízhatósági szint (α)</b><i>confidence level</i><p>Az előadás konvenciója szerint α közel van 1-hez (0,95, 0,99), és a VaR az a szint, amelyet a veszteség α valószínűséggel nem halad meg. Más források (például Acerbi és Tasche, vagy egyes R függvények) α-val a farok valószínűségét jelölik (0,05, 0,01), és $\mathrm{VaR}_{1\%}$-ot írnak ugyanarra. A szabályozás „99%-os VaR”-t mond; amikor egy képletben $1 - \alpha$ szerepel, az mindig a farok valószínűsége.</p></div>
  <div><b>Kvantilis és általánosított inverz</b><i>quantile, generalized inverse</i><p>Ha az F eloszlásfüggvény folytonos és szigorúan nő, az α-kvantilis egyszerűen $F^{-1}(\alpha)$. Diszkrét eloszlásnál F lépcsős, és nincs inverze, ezért az általánosított inverzt használjuk: $F^{\leftarrow}(\alpha) = \inf\{x : F(x) \ge \alpha\}$, vagyis a legkisebb x, ahol az eloszlásfüggvény eléri α-t. Ez mindig létezik, és a lépcsőfüggvény „bal szélső” megfelelő pontját adja.</p></div>
  <div><b>Kockázati mérték</b><i>risk measure</i><p>Egy függvény, amely minden (veszteség típusú) valószínűségi változóhoz egy valós számot rendel: $R(X)$. A legfontosabb értelmezés: R(X) annyi tőke, amennyit félre kell tenni ahhoz, hogy a pozíció „elfogadható” legyen. A szórás is kockázati mérték, de nem ebben az értelemben: nem pénzösszeg, és a nyereséget ugyanúgy bünteti, mint a veszteséget.</p></div>
  <div><b>Koherens kockázati mérték</b><i>coherent risk measure</i><p>Artzner, Delbaen, Eber és Heath (1999) négy axiómája: eltolás-invariancia, pozitív homogenitás, monotonitás és szubadditivitás. Ezek azt fogalmazzák meg, mit várunk el józan ésszel egy tőkekövetelménytől. A koherencia nem garantálja, hogy egy mérték „jó”, csak azt, hogy nem mond ellent ezeknek az elvárásoknak.</p></div>
  <div><b>Szubadditivitás és diverzifikáció</b><i>subadditivity, diversification</i><p>$R(X + Y) \le R(X) + R(Y)$: két pozíció együtt nem lehet kockázatosabb, mint külön-külön. Ha ez sérül, egy bank a tőkekövetelményt csökkentheti azzal, hogy a portfólióját papíron részekre bontja, és egy összevont portfólió kockázatát nem lehet felülről becsülni a részek kockázatának összegével.</p></div>
  <div><b>Value at Risk (VaR)</b><i>kockáztatott érték</i><p>A veszteség α-kvantilise: $\mathrm{VaR}_\alpha(X) = F_X^{\leftarrow}(\alpha)$. Szöveggel: egy adott időtávon (1 vagy 10 nap) α valószínűséggel ennél nem veszítünk többet. Arról semmit sem mond, mekkora a veszteség, ha a maradék $1 - \alpha$ eset bekövetkezik.</p></div>
  <div><b>Conditional VaR / Expected Shortfall</b><i>CVaR, ES, feltételes VaR, várható hiány</i><p>A VaR fölötti farok átlaga: folytonos esetben $E(X \mid X \ge \mathrm{VaR}_\alpha)$. A két név ugyanazt jelöli (a CVaR inkább az optimalizálásban, az ES a szabályozásban terjedt el). Diszkrét eloszlásnál a „feltételes várható érték” többféleképpen érthető; a koherens változat az $\frac{1}{1 - \alpha}\int_{\alpha}^{1} \mathrm{VaR}_\beta\,d\beta$ integrál.</p></div>
  <div><b>Elliptikus eloszlás</b><i>elliptical distribution</i><p>Olyan többdimenziós eloszlás, amelynek a sűrűsége (ha van) ellipszisek mentén állandó: $f(x) = g((x - \mu)^T\Sigma^{-1}(x - \mu))$. Ilyen a többdimenziós normális és a többdimenziós t-eloszlás. Fontos tulajdonsága, hogy minden lineáris kombináció ugyanannak a típusnak egy eltolt, átskálázott változata, ezért egy portfólió kockázatát a várható érték és a szórás teljesen meghatározza.</p></div>
  <div><b>Komonoton változók</b><i>comonotonic</i><p>X és Y komonoton, ha mindkettő ugyanannak a változónak nem csökkenő függvénye (például egy részvény és a rá szóló vételi opció). Ilyenkor nincs diverzifikáció: a VaR és a CVaR is pontosan összeadódik.</p></div>
  <div><b>Feltételes szórás és volatilitás</b><i>conditional volatility</i><p>$\sigma_t$ a holnapi hozam szórása a mai információk ismeretében. A pénzügyi idősorokban ez időben változik: nyugodt és viharos időszakok váltják egymást. A VaR-t ezért feltételesen érdemes számolni ($\mathrm{VaR}_t = z_\alpha\sigma_t$), nem a teljes múlt egyetlen eloszlásából.</p></div>
  <div><b>Extremális index</b><i>extremal index</i><p>Stacionárius sorban a maximum eloszlása $P(\max_{t \le n} X_t \le u_n) \approx F(u_n)^{n\theta}$, ahol $0 \lt \theta \le 1$. Független sorra θ = 1; ha a nagy értékek csoportosan jönnek, θ &lt; 1, és $1/\theta$ az egy csoportba (klaszterbe) tartozó szélsőséges értékek átlagos száma.</p></div>
  <div><b>Visszatesztelés</b><i>backtesting</i><p>Annak ellenőrzése, hogy a VaR-modell a valóságban is tartja-e a megígért szintet: 99%-os VaR-nál a napok kb. 1%-ában szabad túllépést látni. A túllépések száma független napoknál binomiális eloszlású, ez adja a statisztikai próbát (Kupiec-teszt), és a túllépések időbeli csomósodása is a modell hibájára utal.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A VaR a nyolcvanas évek végén, a nagy befektetési bankok belső kockázatkezeléséből nőtt ki. Dennis Weatherstone, a J.P. Morgan elnöke azt kérte, hogy minden nap 4 óra 15 perckor egyetlen számban lássa, mennyit veszíthet a bank a következő napon; ebből lett a „4:15-ös jelentés”, és 1994-ben a bank nyilvánossá tette a módszertant RiskMetrics néven. A Bázeli Bankfelügyeleti Bizottság 1996-ban a piaci kockázat tőkekövetelményét a 10 napos, 99%-os VaR-ra építette, a belső modellek ellenőrzésére pedig a túllépések számán alapuló „közlekedési lámpa” rendszert vezette be.</p>
<p>A VaR elméleti gyengeségét Philippe Artzner, Freddy Delbaen, Jean-Marc Eber és David Heath mutatta meg 1999-ben: bevezették a koherens kockázati mérték fogalmát, és megmutatták, hogy a VaR nem szubadditív. A javasolt helyettesítő a farok átlaga lett. Rockafellar és Uryasev 2000-ben észrevette, hogy a CVaR egy egyváltozós minimalizálási feladat értékeként is felírható, amiből portfólióoptimalizálásnál lineáris programozási feladat lesz; Acerbi és Tasche 2002-ben tisztázta a diszkrét eloszlások körüli definíciós zavart. A Bázeli Bizottság 2016-ban (véglegesítve 2019-ben) a piaci kockázat új szabályozásában (FRTB) a 99%-os VaR helyett a 97,5%-os expected shortfallt tette a tőkekövetelmény alapjává.</p>
<p>Párhuzamosan alakult ki a volatilitás modellezése: Robert Engle 1982-ben vezette be az ARCH-modellt (ezért 2003-ban közgazdasági Nobel-díjat kapott), Tim Bollerslev 1986-ban általánosította GARCH-modellé. Ezekkel a VaR „feltételessé” válik: a holnapi kockázat a mai piaci helyzettől függ.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A VaR egyetlen pont az eloszláson</strong><p>A VaR csak azt mondja meg, hol kezdődik a rossz $1 - \alpha$ valószínűségű tartomány, azt nem, hogy ott mekkorák a veszteségek. Két portfólió azonos VaR mellett nagyon eltérő farokkal rendelkezhet; ezt a CVaR már megkülönbözteti.</p></div>
  <div class="tile t2"><strong>A diverzifikációnak nem szabad büntetést kapnia</strong><p>A koherencia négy axiómája közül a VaR a szubadditivitást sértheti meg: ritka, nagy veszteségeknél (csőd, opcióírás) a megosztott portfólió VaR-ja nagyobb lehet, mint a részeké összesen. A CVaR mindig szubadditív.</p></div>
  <div class="tile t3"><strong>A modell és az idő többet számít, mint a képlet</strong><p>Ugyanazokból az adatokból a normális és a t-eloszlás akár 40%-kal eltérő CVaR-t ad, és a feltétel nélküli VaR a nyugodt napokon túl óvatos, a válságban túl kevés. A becslési hiba, a modellválasztás és a volatilitás időbeli változása a gyakorlatban nagyobb tétel, mint VaR és CVaR különbsége.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A veszteség eloszlása ismert vagy jól becsülhető.</b> A VaR és a CVaR az eloszlás függvénye, a valóságban azonban csak egy mintánk van. Ha az eloszlás farkát rosszul ismerjük (kevés extrém megfigyelés), a 99%-os vagy 99,9%-os kvantilis becslése nagyon pontatlan, a CVaR-é pedig még pontatlanabb, mert a farok átlagához a legritkább megfigyelések is kellenek.</p>
<p><b>2. A választott időtávon a portfólió összetétele nem változik.</b> A 10 napos VaR azt feltételezi, hogy a pozíciókat a 10 nap alatt nem zárjuk le és nem fedezzük. Ha a pozíció gyorsan likvidálható, a valódi kockázat kisebb; ha a piac likviditása a válságban eltűnik, nagyobb. Ezért kapott a FRTB-ben minden kockázati tényező saját likviditási horizontot.</p>
<p><b>3. A veszteségek (feltételesen) stacionáriusak.</b> A múltbeli adatok csak akkor mondanak valamit a jövőről, ha az eloszlás nem változik, vagy legalábbis ismert módon változik (például GARCH-modell szerint). A feltétel nélküli, hosszú ablakból becsült VaR a volatilitás változását átlagolja ki, és ezért a túllépések csomósodnak.</p>
<p><b>4. Az időskálázás √h szabálya csak független, azonos eloszlású hozamoknál pontos.</b> A szabályozás megengedte, hogy a 10 napos VaR-t az egynaposból $\sqrt{10}$-szel szorozva kapjuk. Ez normális, független hozamoknál pontos; vastag farkú vagy autokorrelált hozamoknál torzít, és GARCH-típusú volatilitás mellett a több napos kvantilis eloszlása is más.</p>
<p><b>5. A kockázat egy számmal leírható.</b> Ez inkább kompromisszum, mint feltevés: egyetlen szám összevethető, limitbe foglalható és jelenthető. Az ára, hogy elvész az információ a farok alakjáról; ezért érdemes a VaR mellett a CVaR-t, stresszteszteket és forgatókönyveket is nézni.</p>
</div>
</section>

<section class="sec" id="c-koherencia">
<h2><span class="num">1</span>Koherens kockázati mértékek</h2>
<p>Mit várunk egy tőkekövetelménytől? Az előadás négy tulajdonságot sorol fel, X és Y veszteségváltozók, c valós szám, a &gt; 0. Mindegyik mögött egy józan pénzügyi elvárás áll.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Eltolás-invariancia (additivitás)</span>$$R(X + c) = R(X) + c$$<p>Ha a veszteséghez egy biztos c összeget adunk, a szükséges tőke pontosan c-vel nő. Következmény: $R(X - R(X)) = 0$, vagyis ha R(X) tőkét félreteszünk, a pozíció éppen elfogadható.</p></div>
  <div class="fcard"><span class="flabel">2. Pozitív homogenitás</span>$$R(aX) = aR(X), \quad a \gt 0$$<p>A pozíció megduplázása a kockázatot is megduplázza. Ez kis pozíciókra ésszerű; nagyon nagy pozícióknál a likviditási kockázat miatt a kockázat gyorsabban nőhet, ezért léteznek csak konvex (nem homogén) kockázati mértékek is.</p></div>
  <div class="fcard"><span class="flabel">3. Monotonitás</span>$$X \le Y \text{ (majdnem biztosan)} \Rightarrow R(X) \le R(Y)$$<p>Ha egy pozíció minden kimenetben legfeljebb annyit veszít, mint egy másik, a kockázata sem lehet nagyobb. A szórás ezt nem teljesíti: egy biztos nyereség nulla szórású, egy esetenként nagyobb nyereség nem.</p></div>
  <div class="fcard"><span class="flabel">4. Szubadditivitás (konvexitás)</span>$$R(wX + (1 - w)Y) \le wR(X) + (1 - w)R(Y)$$<p>Az előadás ezt a konvex alakot írja. Homogenitás mellett ez ekvivalens a $R(X + Y) \le R(X) + R(Y)$ szubadditivitással. Jelentése: a diverzifikáció nem növelheti a kockázatot.</p></div>
</div>
<details class="derive"><summary>Miért ekvivalens a konvexitás és a szubadditivitás homogén mértékre?</summary>
<p><b>Szubadditívból konvex.</b> Ha R szubadditív és pozitívan homogén, akkor $R(wX + (1 - w)Y) \le R(wX) + R((1 - w)Y) = wR(X) + (1 - w)R(Y)$, ha $0 \lt w \lt 1$.</p>
<p><b>Konvexből szubadditív.</b> Ha R konvex és homogén, a $w = 1/2$ választással $R(X + Y) = 2R\big(\tfrac12X + \tfrac12Y\big) \le 2\big(\tfrac12R(X) + \tfrac12R(Y)\big) = R(X) + R(Y)$.</p>
<p><b>Homogenitás nélkül.</b> A két fogalom elválik: a konvex kockázati mértékek (Föllmer és Schied, 2002) a homogenitást elhagyják, de a konvexitást megtartják, mert a „nagy pozíció aránytalanul kockázatos” elvárás összefér a diverzifikáció jutalmazásával.</p>
</details>

<h3>A VaR az első hármat teljesíti</h3>
<p>A VaR kvantilis, és a kvantilis egy szigorúan monoton, folytonos függvény után is kvantilis marad. Ezért $\mathrm{VaR}_\alpha(X + c) = \mathrm{VaR}_\alpha(X) + c$ és $\mathrm{VaR}_\alpha(aX) = a\,\mathrm{VaR}_\alpha(X)$ ($a \gt 0$). Ha $X \le Y$, akkor $P(X \le x) \ge P(Y \le x)$ minden x-re, így az α szintet X eloszlásfüggvénye legkésőbb ott éri el, ahol Y-é: $\mathrm{VaR}_\alpha(X) \le \mathrm{VaR}_\alpha(Y)$. A gond a negyedikkel van.</p>

<h3>Az előadás ellenpéldája</h3>
<p>Legyen Z veszteség eloszlása: $P(Z = 1) = 0{,}91$, $P(Z = 90) = 0{,}04$, $P(Z = 100) = 0{,}01$, $P(Z = 200) = 0{,}04$. Bontsuk két részre: X a kis veszteségek része ($X = Z$, ha $Z \lt 100$, különben 0), Y a nagyoké ($Y = Z$, ha $Z \ge 100$, különben 0). Ekkor minden kimenetben $Z = X + Y$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">X eloszlása</span>$$P(X = 0) = 0{,}05,\ P(X = 1) = 0{,}91,\ P(X = 90) = 0{,}04$$<p>$P(X \le 1) = 0{,}96 \ge 0{,}95$, de $P(X \le 0) = 0{,}05$, így $\mathrm{VaR}_{0{,}95}(X) = 1$.</p></div>
  <div class="fcard"><span class="flabel">Y eloszlása</span>$$P(Y = 0) = 0{,}95,\ P(Y = 100) = 0{,}01,\ P(Y = 200) = 0{,}04$$<p>$P(Y \le 0) = 0{,}95$ már eléri α-t, így $\mathrm{VaR}_{0{,}95}(Y) = 0$: a nagy veszteségek összesen 5% valószínűségűek, és ez éppen „befér” a farokba.</p></div>
  <div class="fcard"><span class="flabel">Z = X + Y eloszlása</span>$$P(Z \le 1) = 0{,}91 \lt 0{,}95 \le P(Z \le 90) = 0{,}95$$<p>$\mathrm{VaR}_{0{,}95}(Z) = 90 \gt 1 + 0 = \mathrm{VaR}(X) + \mathrm{VaR}(Y)$. Az összevont pozíció kockázata a VaR szerint 90-szerese a részek összegének.</p></div>
</div>
<p>Mi történt? Külön-külön mindkét részben a rossz kimenetek valószínűsége legfeljebb 5%, ezért a VaR mindkettőben „átsiklik” felettük. Együtt a rossz kimenetek valószínűsége 9%, és a kvantilis belecsúszik a 90-es veszteségbe. A CVaR ugyanebben a példában $\mathrm{CVaR}(X) = 72{,}2$, $\mathrm{CVaR}(Y) = 180$, $\mathrm{CVaR}(Z) = 180 \le 252{,}2$: a farok átlaga nem tud átsiklani a ritka veszteségeken.</p>
<details class="derive"><summary>A CVaR-értékek kiszámítása lépésről lépésre</summary>
<p><b>Képlet.</b> $\mathrm{CVaR}_\alpha = \mathrm{VaR}_\alpha + E(X - \mathrm{VaR}_\alpha)^+/(1 - \alpha)$, $1 - \alpha = 0{,}05$.</p>
<p><b>X.</b> $E(X - 1)^+ = 0{,}04 \cdot 89 = 3{,}56$, így $\mathrm{CVaR}(X) = 1 + 3{,}56/0{,}05 = 72{,}2$.</p>
<p><b>Y.</b> $E(Y - 0)^+ = 0{,}01 \cdot 100 + 0{,}04 \cdot 200 = 9$, így $\mathrm{CVaR}(Y) = 0 + 9/0{,}05 = 180$.</p>
<p><b>Z.</b> $E(Z - 90)^+ = 0{,}01 \cdot 10 + 0{,}04 \cdot 110 = 4{,}5$, így $\mathrm{CVaR}(Z) = 90 + 4{,}5/0{,}05 = 180$. Itt $P(Z \gt 90) = 0{,}05$ pontosan, ezért ez egyben $E(Z \mid Z \gt 90) = (0{,}01 \cdot 100 + 0{,}04 \cdot 200)/0{,}05 = 180$.</p>
</details>

<h3>Mikor szubadditív mégis a VaR?</h3>
<p>Az előadás szerint ha a veszteségek együttes eloszlása elliptikus, a VaR már konvex. Az ok: egy elliptikus vektor bármely lineáris kombinációja $w^T\mu + \sqrt{w^T\Sigma w}\,Y_0$ alakú, ahol $Y_0$ egy rögzített, a súlyoktól független eloszlás. Így $\mathrm{VaR}_\alpha(w^TX) = w^T\mu + \sqrt{w^T\Sigma w}\,q_\alpha(Y_0)$. A $\sqrt{w^T\Sigma w}$ egy norma (a Σ által definiált hossz), és a normák teljesítik a háromszög-egyenlőtlenséget, ezért $\alpha \gt 0{,}5$ esetén ($q_\alpha(Y_0) \gt 0$) a VaR szubadditív. A gond tehát a nem elliptikus, ferde, diszkrét vagy nagyon vastag farkú veszteségekkel van: hitelkockázat, opciós pozíciók, működési kockázat. Nagyon vastag farkú, nem elliptikus esetben (például független Pareto-veszteségek $\alpha_{\text{farok}} \lt 1$ kitevővel) a VaR rendszeresen „szuperadditív”.</p>
<div class="viz" id="viz-sub"></div>
</section>

<section class="sec" id="c-var">
<h2><span class="num">2</span>Value at Risk: definíció és becslés</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Definíció</span>$$\mathrm{VaR}_\alpha(X) = \inf\{x : F_X(x) \ge \alpha\}$$<p>A legkisebb szint, amelyet a veszteség legalább α valószínűséggel nem halad meg. Folytonos, szigorúan növő F-re $F^{-1}(\alpha)$.</p></div>
  <div class="fcard"><span class="flabel">Normális veszteségre</span>$$\mathrm{VaR}_\alpha = \mu + z_\alpha\sigma, \quad z_{0{,}95} = 1{,}645,\ z_{0{,}99} = 2{,}326$$<p>Ez a „paraméteres” vagy variancia–kovariancia módszer. Ha a portfólió értéke V, és a hozam szórása σ, a pénzben kifejezett VaR $V z_\alpha\sigma$ (a várható hozamot rövid távon gyakran elhanyagolják).</p></div>
  <div class="fcard"><span class="flabel">Időskálázás (független hozamoknál)</span>$$\mathrm{VaR}^{(h\ \text{nap})}_\alpha \approx \sqrt h\;\mathrm{VaR}^{(1\ \text{nap})}_\alpha$$<p>h nap független, azonos szórású hozamainak összege $\sqrt h$-szoros szórású. Vastag farknál és volatilitás-csoportosulásnál ez csak közelítés.</p></div>
</div>

<h3>Hogyan becsüljük a VaR-t a mintából?</h3>
<p>Az előadás két nemparaméteres módszert említ. Legyen $X_{(1)} \le \dots \le X_{(n)}$ a rendezett minta.</p>
<p><b>Empirikus kvantilis (historikus szimuláció).</b> $\widehat{\mathrm{VaR}}_\alpha = X_{(\lceil n\alpha\rceil)}$: 250 napos mintánál a 99%-os VaR a harmadik legnagyobb veszteség. Előnye, hogy semmilyen eloszlást nem kell feltenni. Hátránya, hogy egyetlen megfigyelésen múlik: ha egy nagy veszteség kiesik az ablakból, a VaR ugrásszerűen változik. Az előadás ezt úgy mondja: <em>nem robusztus</em>.</p>
<p><b>Súlyozott kvantilisek átlaga.</b> Egyetlen rendezett elem helyett a kvantilis környékének több elemét átlagoljuk. A legismertebb a Harrell–Davis-becslő: $\widehat{\mathrm{VaR}}_\alpha = \sum_i W_i X_{(i)}$, ahol $W_i = I_{i/n}(a, b) - I_{(i-1)/n}(a, b)$ egy Béta-eloszlás valószínűségei, $a = (n + 1)\alpha$, $b = (n + 1)(1 - \alpha)$. A súlyok a $\lceil n\alpha\rceil$-edik elem körül koncentrálódnak, de a szomszédok is számítanak, így a becslés simább és kisebb szórású.</p>
<p><b>Paraméteres becslés.</b> Egy eloszláscsaládot illesztünk (normális, t, stabilis, GPD a farokra), és annak kvantilisét számoljuk. Ha a modell jó, sokkal pontosabb, mint a nemparaméteres; ha rossz (például normálist illesztünk vastag farkú adatra), a becslés torzított, és a torzítás nem csökken a mintamérettel.</p>
<p>Az előadás hangsúlyozza: <em>fontos, hogy a felügyeleti hatóság elfogadja a választott módszert</em>. Egy bank belső modellje csak akkor használható a tőkekövetelményhez, ha a felügyelet jóváhagyta, és a visszatesztelés eredménye megfelelő.</p>
<div class="viz" id="viz-est"></div>

<h3>Hogyan működik a VaR egy bank napi gyakorlatában?</h3>
<ol class="steps">
  <li><span class="who">Front office</span><b>Pozíciók lezárása.</b> A nap végén a kereskedési rendszer összegyűjti a bank összes nyitott pozícióját: kötvények, részvények, devizák, swapok, opciók.</li>
  <li><span class="who">Kockázatkezelés</span><b>Kockázati tényezők.</b> Minden pozíciót kockázati tényezőkre bontanak (hozamgörbe-pontok, árfolyamok, volatilitások), és ezek elmúlt 1–2 évének napi változásaiból forgatókönyveket készítenek (historikus szimuláció), vagy egy modellből szimulálnak.</li>
  <li><span class="who">Kockázatkezelés</span><b>Újraárazás és VaR/ES.</b> Minden forgatókönyvben újraárazzák a portfóliót; a kapott veszteségek empirikus 99%-os kvantilise a VaR, a 97,5% fölötti átlag az ES. Ezt összevetik a kereskedési limitekkel.</li>
  <li><span class="who">Kockázatkezelés</span><b>Visszatesztelés.</b> Másnap összevetik a tényleges eredményt az előző napi VaR-ral. 250 kereskedési nap alatt 99%-os VaR-nál a várható túllépésszám 2,5; a bázeli „közlekedési lámpa” szerint 0–4 túllépés zöld, 5–9 sárga, 10 vagy több piros zóna.</li>
  <li><span class="who">Felügyelet</span><b>Tőkekövetelmény.</b> A régi bázeli szabály szerint a tőke a tegnapi VaR és az elmúlt 60 nap átlagos VaR-ja szorozva (legalább) 3-mal közül a nagyobb; a sárga zónában a szorzó 3-nál nagyobb. A FRTB-ben ugyanezt a szerepet a 97,5%-os ES tölti be, likviditási horizontokkal és stresszidőszakra kalibrálva.</li>
</ol>
</section>

<section class="sec" id="c-cvar">
<h2><span class="num">3</span>Conditional VaR: a farok átlaga</h2>
<p>A VaR azt mondja meg, hol kezdődik a farok; a CVaR azt, mekkora benne az átlagos veszteség. Az előadás két feltételes definícióval kezd:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Alsó és felső feltételes VaR</span>$$C^-_\alpha = E(X \mid X \ge \mathrm{VaR}_\alpha), \qquad C^+_\alpha = E(X \mid X \gt \mathrm{VaR}_\alpha)$$<p>Folytonos eloszlásnál $P(X = \mathrm{VaR}_\alpha) = 0$, ezért a kettő azonos. Diszkrét eloszlásnál eltérhetnek, és egyik sem feltétlenül koherens.</p></div>
  <div class="fcard"><span class="flabel">Integrálalak</span>$$\mathrm{CVaR}_\alpha = \frac{1}{1 - \alpha}\int_{\alpha}^{1} \mathrm{VaR}_\beta\,d\beta$$<p>A VaR-ok átlaga az összes α-nál szigorúbb szinten. Ez a „helyes” általános definíció (Acerbi és Tasche, 2002): mindig koherens, és folytonos esetben megegyezik $C^\pm_\alpha$-val.</p></div>
  <div class="fcard"><span class="flabel">Minimumalak (Rockafellar és Uryasev)</span>$$\mathrm{CVaR}_\alpha = \min_C\Big\{C + \frac{1}{1 - \alpha}E(X - C)^+\Big\}$$<p>A minimum a $C = \mathrm{VaR}_\alpha$ helyen van. Az előadás diáján a nevezőben α áll; az előadás konvenciójában (α közel 1) a helyes nevező $1 - \alpha$, ezt a lenti levezetés és az ábra is mutatja.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért a VaR a minimumhely, és miért a CVaR a minimum?</summary>
<p><b>1. Konvexitás.</b> $F(C) = C + \frac{1}{1 - \alpha}E(X - C)^+$. A $C \mapsto (x - C)^+$ függvény minden x-re konvex, a várható érték megőrzi a konvexitást, így F konvex: minden lokális minimum globális.</p>
<p><b>2. Derivált.</b> $\frac{d}{dC}E(X - C)^+ = -P(X \gt C)$ (folytonos esetben; diszkrétnél ez a jobb oldali derivált). Így $F'(C) = 1 - \frac{P(X \gt C)}{1 - \alpha}$, ami negatív, amíg $P(X \gt C) \gt 1 - \alpha$, és pozitív, ha $P(X \gt C) \lt 1 - \alpha$. Az előjelváltás helye $P(X \le C) = \alpha$, vagyis $C = \mathrm{VaR}_\alpha$.</p>
<p><b>3. A minimum értéke.</b> $F(\mathrm{VaR}_\alpha) = \mathrm{VaR}_\alpha + \frac{1}{1 - \alpha}E(X - \mathrm{VaR}_\alpha)^+$. Folytonos esetben $E(X - v)^+ = E[(X - v)\mathbf 1_{X \gt v}] = (1 - \alpha)\big(E(X \mid X \gt v) - v\big)$, ha $v = \mathrm{VaR}_\alpha$, így $F(\mathrm{VaR}_\alpha) = E(X \mid X \gt \mathrm{VaR}_\alpha) = C^+_\alpha$.</p>
<p><b>4. Integrálalak.</b> Ha U egyenletes eloszlású [0, 1]-en, akkor $X \overset{d}{=} \mathrm{VaR}_U(X)$ (kvantilis-transzformáció). Így $E(X - v)^+ = \int_0^1(\mathrm{VaR}_\beta - v)^+d\beta = \int_{\alpha}^{1}(\mathrm{VaR}_\beta - v)\,d\beta$, ha $v = \mathrm{VaR}_\alpha$, mert $\beta \lt \alpha$-ra a tag nulla. Behelyettesítve $F(v) = v + \frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta - v$, ami az integrálalak. Ez a levezetés diszkrét eloszlásra is működik, ezért a min- és az integrálalak általánosan egyezik.</p>
<p><b>5. Koherencia.</b> Belátható, hogy $\mathrm{CVaR}_\alpha(X) = \sup\{E(XD) : 0 \le D \le \frac{1}{1 - \alpha}, E D = 1\}$: a veszteség várható értéke a „legrosszabb” olyan súlyozás mellett, amely egy kimenetet legfeljebb $1/(1 - \alpha)$-szorosra súlyoz. Lineáris függvények szuprémuma szubadditív, homogén és monoton, és $E((X + c)D) = E(XD) + c$, így a CVaR koherens.</p>
</details>
<p><b>További tulajdonságok az előadásból.</b> A CVaR <em>zárt</em>: ha $X_n \to X$ és $R(X_n) \le 0$ (minden $X_n$ elfogadható pozíció), akkor X is elfogadható, $R(X) \le 0$. Ez technikai, de fontos tulajdonság: az elfogadható pozíciók halmaza zárt, határátmenetben nem „csúszhatunk ki” belőle. A gyakorlati hátrány: a CVaR-t <em>nehéz becsülni megbízható paraméteres modell nélkül</em>. Az empirikus becslés a legnagyobb $n(1 - \alpha)$ megfigyelés átlaga; 250 napnál 97,5%-on ez mindössze 6 adat, és ezek a legritkább, legkevésbé ismert értékek. Ráadásul a CVaR (a VaR-ral szemben) nem „elicitálható” (Gneiting, 2011): nincs olyan pontozófüggvény, amelynek várható értékét éppen a valódi CVaR minimalizálja, ezért a visszatesztelése is nehezebb.</p>
<div class="viz" id="viz-ru"></div>
</section>

<section class="sec" id="c-modell">
<h2><span class="num">4</span>Modellfüggés: normális vagy t-eloszlás?</h2>
<p>Az előadás példája: egy 10 000 egységnyi részvénypozíció napi loghozamának kockázata, ha az éves volatilitás 20%. A napi szórás $\sigma_d = 0{,}2/\sqrt{250} = 1{,}265\%$, pénzben $126{,}5$. A normális és a 4 szabadságfokú t-eloszlást úgy skálázzuk, hogy a szórásuk azonos legyen; a különbség csak a farok alakja.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Normális eloszlás</span>$$\mathrm{VaR}_\alpha = V\sigma_d z_\alpha, \qquad \mathrm{CVaR}_\alpha = V\sigma_d\frac{\varphi(z_\alpha)}{1 - \alpha}$$<p>φ a standard normális sűrűség. A CVaR-képlet abból jön, hogy $\int_z^\infty x\varphi(x)\,dx = \varphi(z)$.</p></div>
  <div class="fcard"><span class="flabel">t-eloszlás azonos szórással</span>$$k = V\sigma_d\sqrt{\frac{\nu - 2}{\nu}}, \quad \mathrm{VaR}_\alpha = k\,q, \quad \mathrm{CVaR}_\alpha = k\,\frac{\nu + q^2}{\nu - 1}\cdot\frac{f_\nu(q)}{1 - \alpha}$$<p>q a $t_\nu$-eloszlás α-kvantilise, $f_\nu$ a sűrűsége. A $t_\nu$ szórása $\sqrt{\nu/(\nu - 2)}$, ezért kell a k skálázás; ν &gt; 2 kell a véges szóráshoz.</p></div>
</div>
<p>Az előadás táblázata ($V = 10\,000$, éves volatilitás 20%):</p>
<table class="t">
<thead><tr><th>α</th><th>0,9</th><th>0,95</th><th>0,975</th><th>0,99</th><th>0,995</th></tr></thead>
<tbody>
<tr><td>VaR (normális)</td><td>162,1</td><td>208,1</td><td>247,9</td><td>294,3</td><td>325,8</td></tr>
<tr><td>VaR ($t_4$)</td><td>137,1</td><td>190,7</td><td>248,3</td><td>335,1</td><td>411,8</td></tr>
<tr><td>CVaR (normális)</td><td>222,0</td><td>260,9</td><td>295,7</td><td>337,2</td><td>365,8</td></tr>
<tr><td>CVaR ($t_4$)</td><td>223,4</td><td>286,3</td><td>356,7</td><td>465,8</td><td>563,5</td></tr>
</tbody></table>
<p>Három dolgot érdemes leolvasni. Először: alacsony α-n (0,9, 0,95) a t-eloszlás VaR-ja <em>kisebb</em>, mint a normálisé. Azonos szórás mellett a t-eloszlásnak több tömege van a közép közelében és a nagyon távoli farokban, és kevesebb a „vállakon”; a 90%-os kvantilis éppen a vállra esik. Másodszor: 0,975 körül a két VaR megegyezik, fölötte a t már jóval nagyobb, 99,5%-on 26%-kal. Harmadszor: a CVaR minden szinten nagyobb a t-eloszlásnál, mert a farok átlagát a távoli, vastag farok húzza fel; 99,5%-on 54%-kal. A választott modell tehát könnyen nagyobb hatású, mint az, hogy VaR-t vagy CVaR-t használunk. (A zárt képletekből számolva a $t_4$ CVaR-sor 223,5; 286,5; 357,2; 466,9; 565,7, a dián szereplő értékek 0,1–0,4%-kal kisebbek, valószínűleg numerikus közelítés miatt.)</p>
<div class="viz" id="viz-model"></div>
</section>

<section class="sec" id="c-garch">
<h2><span class="num">5</span>Időben változó kockázat: ARCH és GARCH</h2>
<p>Az 1980-as évekre világossá vált, hogy a lineáris ARMA-modellek nem írják le a pénzügyi idősorok jellegzetes viselkedését. Az előadás „stilizált tényei”:</p>
<div class="tiles">
  <div class="tile t1"><strong>A hozamok nem autokorreláltak</strong><p>A tegnapi hozamból gyakorlatilag nem jósolható a mai hozam iránya (különben könnyű volna pénzt keresni).</p></div>
  <div class="tile t2"><strong>A négyzetes hozamok autokorreláltak</strong><p>A tegnapi nagy mozgás után ma is nagy mozgás valószínű, az iránya viszont bizonytalan: a volatilitás csoportosul (volatility clustering).</p></div>
  <div class="tile t3"><strong>Vastag farkú eloszlás</strong><p>A nagy napi mozgások sokkal gyakoribbak, mint a normális eloszlás alapján várnánk; a csúcsosság jóval 3 fölött van.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">ARCH(q) (Engle, 1982)</span>$$X_t = \sigma_t\varepsilon_t, \qquad \sigma_t^2 = \omega + \sum_{i=1}^q\alpha_iX_{t-i}^2$$<p>$\omega \gt 0$, $\alpha_i \ge 0$, $\alpha_q \gt 0$; $\varepsilon_t$ 0 várható értékű, 1 szórású innováció; $\sigma_t^2$ a feltételes variancia az $\Omega_t = \sigma\{X_s : s \le t\}$ természetes filtrációra nézve.</p></div>
  <div class="fcard"><span class="flabel">GARCH(p, q) (Bollerslev, 1986)</span>$$\sigma_t^2 = \omega + \sum_{i=1}^q\alpha_iX_{t-i}^2 + \sum_{j=1}^p\beta_j\sigma_{t-j}^2$$<p>Az ARCH-hoz a gyakorlatban nagy q kellett; a múltbeli feltételes varianciák szerepeltetésével néhány paraméter elég. $\varepsilon_t$ független, azonos eloszlású, szimmetrikus, egységnyi szórású, és általában $\kappa_\varepsilon = E\varepsilon_t^4 \lt \infty$.</p></div>
  <div class="fcard"><span class="flabel">Stacionaritás</span>$$\sum_{i=1}^q\alpha_i + \sum_{j=1}^p\beta_j \lt 1 \ \Rightarrow\ E X_t^2 = \frac{\omega}{1 - \sum\alpha_i - \sum\beta_j}$$<p>A folyamat ekkor másodrendben stacionárius. A legtöbbet használt változat a GARCH(1,1).</p></div>
</div>
<p>Ha $\varepsilon_t$ standard normális, a folyamat <em>feltételesen normális</em>: $X_t \mid \Omega_{t-1} \sim N(0, \sigma_t^2)$. A feltételes variancia a beérkező információ szerint változik, a hirtelen piaci sokkok kiugrást okoznak $\sigma_t^2$-ben. Ebből adódik a <em>feltételes VaR</em>: $\mathrm{VaR}_{t,\alpha} = z_\alpha\sigma_t$, amely nyugodt időszakban kicsi, válságban nagy. A feltétel nélküli eloszlás ennek ellenére vastag farkú, hiszen kis és nagy szórású normálisok keveréke; GARCH(1,1)-re a csúcsosság $3(1 - (\alpha_1 + \beta_1)^2)/(1 - (\alpha_1 + \beta_1)^2 - 2\alpha_1^2) \gt 3$, ha a nevező pozitív (különben a negyedik momentum végtelen).</p>

<h3>Becslés: kvázi-maximum likelihood</h3>
<p>A legmegbízhatóbb és legelterjedtebb módszer a QML. Feltételes normalitást feltéve a log-likelihood</p>
<div class="fcard">$$\log L(\theta; x_1, \dots, x_n) = -\frac n2\log 2\pi - \frac12\sum_{t=1}^n\log\sigma_t^2(\theta) - \sum_{t=1}^n\frac{x_t^2}{2\sigma_t^2(\theta)}, \qquad \theta = (\omega, \alpha_1, \dots, \alpha_q, \beta_1, \dots, \beta_p)^T$$<p>$\sigma_t^2(\theta)$-t rekurzívan számoljuk; a kezdőértékek: $x_{1-q}^2 = \dots = x_0^2 = x_1^2$ és $\tilde\sigma_0^2 = \dots = \tilde\sigma_{1-p}^2 = x_1^2$. A maximumhelyet numerikusan, iteratívan keressük (például Newton–Raphson-módszerrel). A „kvázi” szó azt jelzi, hogy a normalitást csak a célfüggvény felírásához használjuk; a becslés akkor is jó, ha az innovációk valójában nem normálisak.</p></div>
<details class="derive"><summary>A QML-becslés aszimptotikus tulajdonságai (az előadás két tétele)</summary>
<p><b>Konzisztencia.</b> Ha a QML-becslő reguláris, és a kezdőértékek a fentiek, akkor $\hat\theta_n \to \theta_0$ majdnem biztosan, ahol $\theta_0$ a valódi paramétervektor.</p>
<p><b>Aszimptotikus normalitás.</b> További regularitási feltételek mellett (például $\kappa_\varepsilon \lt \infty$) $\sqrt n(\hat\theta_n - \theta_0) \to N\big(0, (\kappa_\varepsilon - 1)J^{-1}\big)$ eloszlásban, ahol $J = E_{\theta_0}\Big[\frac{\partial^2\ell_t(\theta_0)}{\partial\theta\partial\theta^T}\Big] = E_{\theta_0}\Big[\frac{1}{\sigma_t^4(\theta_0)}\frac{\partial\sigma_t^2(\theta_0)}{\partial\theta}\frac{\partial\sigma_t^2(\theta_0)}{\partial\theta^T}\Big]$. Normális innovációknál $\kappa_\varepsilon = 3$, így a szorzó 2; vastagabb farkú innovációknál a becslés pontatlanabb.</p>
<p><b>További tulajdonságok.</b> Ha ε eloszlása szimmetrikus, J blokkdiagonális, ezért a megfelelő paraméterek becslései aszimptotikusan függetlenek. Ha csak a $2 \lt j \lt 4$ rendű momentumok végesek, a konvergencia lassabb. A határeloszlás függ a paraméterektől (például ha egy valódi paraméter 0, a paramétertér határán vagyunk), ezért a szokásos konfidenciaintervallumok nem mindig adhatók meg. Az előadás megjegyzése szerint a becslés stabilitása a gyakorlatban kérdéses: a paraméterek ablakról ablakra érezhetően mozognak.</p>
</details>

<h3>Szélsőérték-tulajdonságok és az extremális index</h3>
<p>A GARCH-folyamatok vastag farkúak akkor is, ha $\varepsilon_t$ normális: a peremeloszlás farka polinomiális és reguláris, így a maximum határeloszlása Fréchet. Az extremális index létezik, és GARCH esetén kisebb 1-nél, vagyis a szélsőséges értékek csoportosan jönnek (ugyanez igaz σ-ra és |X|-re). Ez a VaR szempontjából azt jelenti, hogy a túllépések sem függetlenek: egy rossz napot nagyobb eséllyel követ újabb rossz nap. θ = 1 csak független sorra teljesül (például ha a GARCH reakcióparamétere 0). Az előadás egy szimulációs táblázatot is mutat GARCH(1,1)-re standard normális zajjal, $\alpha_1 = 0{,}1$ mellett: $\beta_1 = 0{,}9;\ 0{,}8;\ 0{,}7;\ 0{,}6$ esetén $1/\theta = 2;\ 12;\ 16;\ 19$. Az ilyen becslések a küszöbtől és a módszertől erősen függnek, ezért vizsgán a minőségi állítás a fontos: θ &lt; 1, klaszterek, Fréchet-típusú maximum.</p>
<p>A mintavizsga blokkbecslője: a sort $n/cl$ darab $cl$ hosszú blokkra bontjuk, nn a küszöb fölötti megfigyelések, zn a küszöb fölötti maximumú blokkok száma. Független sorban egy blokk maximuma $(1 - nn/n)^{cl}$ valószínűséggel marad a küszöb alatt, függő sorban ennek θ-adik hatványával; az empirikus egyenletből $\hat\theta = \frac{\log(1 - zn/(n/cl))}{cl\cdot\log(1 - nn/n)}$.</p>
<div class="viz" id="viz-garch"></div>
</section>

<section class="sec" id="c-portfolio">
<h2><span class="num">6</span>CVaR-optimális portfólió</h2>
<p>Ha a kockázatot a szórás helyett CVaR-ral mérjük, a portfólióválasztás is megváltozik. A házi feladat és a mintavizsga is ezt kéri: minimum-variancia és minimum-CVaR portfólió összevetése. Elliptikus (például normális) hozamoknál a kettő ugyanaz, hiszen ott minden mérték a $w^T\Sigma w$ monoton függvénye; ferde vagy diszkrét veszteségeknél (csőd, opciós pozíciók) eltérnek.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Rockafellar–Uryasev lineáris program</span>$$\min_{w,\,C,\,u}\ C + \frac{1}{(1 - \alpha)S}\sum_{s=1}^S u_s \quad \text{f.h.}\quad u_s \ge L_s(w) - C,\ u_s \ge 0,\ \sum_i w_i = 1$$<p>$L_s(w) = -\sum_i w_ir_{is}$ a portfólió vesztesége az s-edik forgatókönyvben (historikus nap vagy szimuláció). A célfüggvény és a feltételek is lineárisak w, C és u szerint, ezért a feladat lineáris programozással gyorsan megoldható, több ezer forgatókönyvre is.</p></div>
  <div class="fcard"><span class="flabel">Miért nem minimalizálunk VaR-t?</span>$$w \mapsto \mathrm{VaR}_\alpha(w^TX) \ \text{nem konvex}$$<p>A VaR nem szubadditív, így a súlyok függvényeként sem konvex: több lokális minimuma lehet, és a numerikus optimalizálás könnyen rossz helyen áll meg. A CVaR konvex, ezért a minimuma egyértelműen megtalálható; mellékesen a minimumhelynél a C változó a VaR becslését is megadja.</p></div>
</div>
<h3>Csődkockázatos kötvények pénzáramai</h3>
<div class="deal" data-deal="bondcf"></div>
<h3>Ritka, nagy veszteség: az opcióírás</h3>
<div class="deal" data-deal="putwrite"></div>
<h3>Hogyan jön létre egy opcióírási pozíció?</h3>
<ol class="steps">
  <li><span class="who">Opcióíró</span><b>Ajánlat.</b> Egy alap vagy bank (az „opcióíró”) eladási opciót kínál például egy részvényindexre: a vevő a lejáratkor K kötési áron eladhatja neki az indexet. A tipikus ügylet a jelenlegi árnál 10–20%-kal alacsonyabb kötési árral szól, ezért ritkán lehívható.</li>
  <li><span class="who">Opcióvevő</span><b>Prémiumfizetés.</b> A vevő (jellemzően egy fedezni kívánó intézményi befektető) ma kifizeti az opciós díjat; ez az opcióíró biztos bevétele, az ügylet „kis, rendszeres nyereség” oldala.</li>
  <li><span class="who">Elszámolóház</span><b>Letét.</b> Tőzsdei opciónál az elszámolóház a kiírótól fedezetet kér, és naponta újraszámolja: ha az index esik, és az opció értéke nő, pótbefizetést (margin call) kér.</li>
  <li><span class="who">Mindkét fél</span><b>Lejárat.</b> Ha az index K fölött van, az opció értéktelenül jár le, a kiíró megtartja a prémiumot. Ha az index egy válságban K alá esik, a kiíró $K - S$-t fizet, ami a prémium sokszorosa lehet.</li>
  <li><span class="who">Kockázatkezelés</span><b>Mérés.</b> Ha a lehívás valószínűsége 5% alatt van, a 95%-os VaR ezt a pozíciót nyereségesnek mutatja; a CVaR a farok átlagaként a ritka, nagy kifizetést is beszámítja. Ezért érdemes az ilyen stratégiákat CVaR-ral (vagy stresszteszttel) korlátozni.</li>
</ol>
<div class="viz" id="viz-port"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A 99%-os VaR a legnagyobb veszteség, ami előfordulhat.</b><p class="ok">✓ A VaR csak a farok kezdete: a napok 1%-ában nagyobb a veszteség, és arról, hogy mennyivel, a VaR semmit sem mond. Erre való a CVaR és a stresszteszt.</p></div>
  <div class="bad"><b>✗ A VaR mindig szubadditív, csak elméleti példákban nem.</b><p class="ok">✓ Csődkockázatos kötvényeknél, opcióírásnál és nagyon vastag farkú (nem elliptikus) veszteségeknél a gyakorlatban is előfordul, hogy a megosztott portfólió VaR-ja nagyobb a részekénél. Elliptikus eloszlásnál viszont valóban szubadditív.</p></div>
  <div class="bad"><b>✗ $C^-_\alpha$ és $C^+_\alpha$ mindig egyenlők, és mindkettő koherens.</b><p class="ok">✓ Csak folytonos eloszlásnál egyeznek. Diszkrét esetben eltérhetnek, és általában egyik sem koherens; a koherens általános definíció az $\frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta$ integrál (vagy a Rockafellar–Uryasev-minimum).</p></div>
  <div class="bad"><b>✗ A CVaR-t ugyanolyan pontosan becsüljük, mint a VaR-t.</b><p class="ok">✓ A CVaR a farok átlaga, ezért a legritkább megfigyelésektől függ; vastag faroknál a relatív hibája nagyobb, mint a VaR-é. Megbízható paraméteres (például GPD-) farokmodell nélkül nehéz becsülni.</p></div>
  <div class="bad"><b>✗ A t-eloszlás minden szinten nagyobb VaR-t ad, mint az azonos szórású normális.</b><p class="ok">✓ 90–95%-on kisebbet ad, mert a t-eloszlás „vállán” kevesebb a tömeg; csak a nagyon magas szinteken (kb. 97,5% fölött) nagyobb. A CVaR viszont jellemzően mindenhol nagyobb.</p></div>
  <div class="bad"><b>✗ A feltétel nélküli VaR, ha jól becsültük, a túllépések számát is jól adja.</b><p class="ok">✓ Hosszú távon a darabszám rendben lehet, de a túllépések csomósodnak: nyugodt időszakban alig van, válságban sok egymás után. A feltételes (GARCH-) VaR a túllépéseket egyenletesebbé teszi.</p></div>
  <div class="bad"><b>✗ Normális innovációjú GARCH-modell normális eloszlású hozamokat ad.</b><p class="ok">✓ Csak feltételesen normális. A feltétel nélküli eloszlás normálisok keveréke, vastag farkú, a farka polinomiális.</p></div>
  <div class="bad"><b>✗ A Rockafellar–Uryasev-képletben $1/\alpha$ a szorzó.</b><p class="ok">✓ Ha α közel van 1-hez (az előadás konvenciója), a szorzó $1/(1 - \alpha)$, a farok valószínűségének reciproka. $1/\alpha$ csak akkor helyes, ha α magát a farok valószínűségét jelöli (0,05, 0,01).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Sorold fel a koherens kockázati mértékek tulajdonságait! Melyiket nem teljesíti a VaR?</summary>
<div class="ans">Eltolás-invariancia $R(X + c) = R(X) + c$, pozitív homogenitás $R(aX) = aR(X)$, monotonitás ($X \le Y \Rightarrow R(X) \le R(Y)$) és szubadditivitás (konvexitás) $R(wX + (1 - w)Y) \le wR(X) + (1 - w)R(Y)$. A VaR a szubadditivitást sértheti meg; elliptikus eloszlásnál viszont teljesíti.</div></details>
<details><summary>Mutasd meg példával, hogy a VaR nem szubadditív!</summary>
<div class="ans">$P(Z = 1) = 0{,}91$, $P(Z = 90) = 0{,}04$, $P(Z = 100) = 0{,}01$, $P(Z = 200) = 0{,}04$; $X = Z\mathbf 1_{Z \lt 100}$, $Y = Z\mathbf 1_{Z \ge 100}$. Ekkor $\mathrm{VaR}_{0{,}95}(X) = 1$, $\mathrm{VaR}_{0{,}95}(Y) = 0$, de $\mathrm{VaR}_{0{,}95}(X + Y) = 90$. Egyszerűbb példa: két független, 4% csődvalószínűségű kötvény; egyenként a 95%-os VaR nem látja a csődöt, együtt (7,84% eséllyel legalább egy csőd) igen.</div></details>
<details><summary>Írd fel a CVaR lehetséges definícióit! Mikor egyeznek?</summary>
<div class="ans">$C^-_\alpha = E(X \mid X \ge \mathrm{VaR}_\alpha)$, $C^+_\alpha = E(X \mid X \gt \mathrm{VaR}_\alpha)$; folytonos eloszlásnál egyenlők. Általánosan $\mathrm{CVaR}_\alpha = \frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta = \min_C\{C + E(X - C)^+/(1 - \alpha)\}$, ez mindig koherens. Diszkrét esetben $C^-_\alpha \le \mathrm{CVaR}_\alpha \le C^+_\alpha$, és az egyenlőség általában nem áll fenn (az előadás Z-jére 0,95-ön $C^- = 140$, CVaR $= C^+ = 180$).</div></details>
<details><summary>Miért a VaR a Rockafellar–Uryasev-függvény minimumhelye?</summary>
<div class="ans">$F(C) = C + E(X - C)^+/(1 - \alpha)$ konvex, a deriváltja $1 - P(X \gt C)/(1 - \alpha)$, ami ott vált előjelet, ahol $P(X \le C) = \alpha$, vagyis $C = \mathrm{VaR}_\alpha$-nál. A minimumérték $\mathrm{VaR}_\alpha + E(X - \mathrm{VaR}_\alpha)^+/(1 - \alpha)$, ami a CVaR.</div></details>
<details><summary>Milyen tulajdonságai vannak a CVaR-nak, és mi a fő hátránya?</summary>
<div class="ans">Koherens, zárt ($X_n \to X$, $R(X_n) \le 0 \Rightarrow R(X) \le 0$), konvex a portfóliósúlyokban, és lineáris programmal optimalizálható. Hátránya, hogy megbízható paraméteres modell nélkül nehéz becsülni (a legritkább megfigyelésektől függ), és nem elicitálható, így nehezebb visszatesztelni.</div></details>
<details><summary>Hogyan becsülhető a VaR nemparaméteresen? Mi a gond az empirikus kvantilissel?</summary>
<div class="ans">Empirikus kvantilissel ($X_{(\lceil n\alpha\rceil)}$) vagy súlyozott kvantilisek átlagával (például Harrell–Davis-becslő). Az empirikus kvantilis egyetlen rendezett mintaelemtől függ, ezért nem robusztus, ugrál; a súlyozott változat simább, kisebb szórású. A választott módszert a felügyeleti hatóságnak el kell fogadnia.</div></details>
<details><summary>Miért ad 90%-on kisebb VaR-t a t₄-eloszlás, mint az azonos szórású normális, 99%-on pedig nagyobbat?</summary>
<div class="ans">Azonos szórás mellett a t-eloszlás tömege a középen és a távoli farokban nagyobb, a „vállakon” (kb. 1–2 szórásnyira) kisebb. A 90%-os kvantilis a vállra esik, ezért ott a t kisebb; 97,5% fölött a távoli farok dominál, ott nagyobb. A CVaR-ba a teljes farok beleszámít, ezért a t-é jellemzően mindenhol nagyobb.</div></details>
<details><summary>Írd fel a GARCH(p, q) modellt és a stacionaritás feltételét! Mely stilizált tényeket valósítja meg?</summary>
<div class="ans">$X_t = \sigma_t\varepsilon_t$, $\sigma_t^2 = \omega + \sum_{i=1}^q\alpha_iX_{t-i}^2 + \sum_{j=1}^p\beta_j\sigma_{t-j}^2$, $\omega \gt 0$, $\alpha_i, \beta_j \ge 0$; másodrendben stacionárius, ha $\sum\alpha_i + \sum\beta_j \lt 1$. Megvalósítja: a hozamok korrelálatlanok, a négyzeteik pozitívan autokorreláltak, volatilitás-csoportosulás, vastag farok (normális ε mellett is).</div></details>
<details><summary>Hogyan becsüljük a GARCH paramétereit, és milyen az aszimptotikus eloszlás?</summary>
<div class="ans">Kvázi-maximum likelihooddal: a feltételes normalitás alapján felírt $-\frac12\sum(\log\sigma_t^2(\theta) + x_t^2/\sigma_t^2(\theta))$ maximalizálása. A becslő konzisztens, és $\sqrt n(\hat\theta_n - \theta_0) \to N(0, (\kappa_\varepsilon - 1)J^{-1})$, ahol $J = E[\sigma_t^{-4}\,\partial_\theta\sigma_t^2\,\partial_\theta\sigma_t^{2\,T}]$. Szimmetrikus ε esetén J blokkdiagonális.</div></details>
<details><summary>Mi az extremális index, és mit mond a GARCH-folyamatokról? Hogyan becsülhető blokkokkal?</summary>
<div class="ans">$P(\max_{t \le n}X_t \le u_n) \approx F(u_n)^{n\theta}$, $0 \lt \theta \le 1$; $1/\theta$ az átlagos klaszterméret. GARCH-folyamatokra θ &lt; 1: a szélsőségek csoportosan jönnek. Blokkbecslés: $\hat\theta = \log(1 - zn/(n/cl))/(cl\cdot\log(1 - nn/n))$, ahol nn a küszöb fölötti megfigyelések, zn a küszöb fölötti maximumú cl hosszú blokkok száma.</div></details>
</div>
</section>
`;


  // ---------- 1. A VaR nem szubadditív: az előadás példája ----------
  function vizSub(root) {
    const f = frame(root, 'Az előadás ellenpéldája: VaR(X + Y) > VaR(X) + VaR(Y)', 'Z veszteség eloszlása: 1 (valószínűség 0,95 − p), 90 (0,04), 100 (0,01), 200 (p). X a kis veszteségek része (Z, ha Z < 100, különben 0), Y a nagyoké (Z, ha Z ≥ 100, különben 0), így Z = X + Y. Bal oldalon Z eloszlásfüggvénye és az α-szint; jobb oldalon a VaR és a CVaR a részekre és az egészre.');
    const sA = slider(f.ctr, { label: 'α (megbízhatósági szint)', min: 0.9, max: 0.99, step: 0.005, value: 0.95, format: v => num(3)(v) }, upd);
    const sP = slider(f.ctr, { label: 'P(Z = 200) = p', min: 0.005, max: 0.045, step: 0.005, value: 0.04, format: v => num(3)(v) }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const a = sA.value, p = sP.value, Zx = [1, 90, 100, 200], Zp = [0.95 - p, 0.04, 0.01, p];
      const X = discRisk([1, 90, 0], [0.95 - p, 0.04, 0.01 + p], a), Y = discRisk([0, 100, 200], [0.99 - p, 0.01, p], a), Z = discRisk(Zx, Zp, a);
      const cdf = [[-10, 0]]; let c = 0; Zx.forEach((x, i) => { cdf.push([x, c]); c += Zp[i]; cdf.push([x, c]); }); cdf.push([215, 1]);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-10, 215], label: 'Z veszteség', format: n0, ticks: 5 }, y: { domain: [0.85, 1.005], label: 'P(Z ≤ z)', format: v => num(2)(v) },
        legend: [{ label: 'Z eloszlásfüggvénye', color: C1 }, { label: `α = ${num(3)(a)}`, color: C2 }, { label: 'VaR(Z)', color: C4 }],
        series: [{ type: 'line', data: cdf, color: C1, width: 2.4, name: 'F(z)' }, { type: 'hline', value: a, color: C2, dash: '6 4', width: 1.5 }, { type: 'vline', value: Z.v, color: C4, dash: '3 3', width: 2 }],
        tooltip: p2 => `z = ${n0(p2[0])}<br>F(z) = ${num(3)(p2[1])}` });
      const mx = Math.max(X.e + Y.e, Z.e, X.v + Y.v, Z.v, 1);
      Rp.innerHTML = hbarsHTML(`VaR<sub>${num(3)(a)}</sub>`, [['VaR(X)', Math.max(0, X.v), C1, n0(X.v)], ['VaR(Y)', Math.max(0, Y.v), C3, n0(Y.v)], ['VaR(X) + VaR(Y)', Math.max(0, X.v + Y.v), MUTED, n0(X.v + Y.v)], ['VaR(X + Y)', Math.max(0, Z.v), Z.v > X.v + Y.v ? C2 : C4, n0(Z.v)]], mx)
        + hbarsHTML(`CVaR<sub>${num(3)(a)}</sub>`, [['CVaR(X)', X.e, C1, n1(X.e)], ['CVaR(Y)', Y.e, C3, n1(Y.e)], ['CVaR(X) + CVaR(Y)', X.e + Y.e, MUTED, n1(X.e + Y.e)], ['CVaR(X + Y)', Z.e, C4, n1(Z.e)]], mx);
      const bad = Z.v > X.v + Y.v + 1e-9;
      f.out.innerHTML = `<span>VaR: ${n0(X.v)} + ${n0(Y.v)} = <b>${n0(X.v + Y.v)}</b> vs. <b>${n0(Z.v)}</b> ${bad ? '(nem szubadditív!)' : '(most teljesül)'}</span><span>CVaR: ${n1(X.e)} + ${n1(Y.e)} = <b>${n1(X.e + Y.e)}</b> ≥ <b>${n1(Z.e)}</b></span>`;
      const pz = (k) => F(Zp.slice(0, k + 1).reduce((s, v) => s + v, 0), 3);
      explain(f.calc, null, [
        ['A VaR az α-kvantilis: a legkisebb z, amelyre P(Z ≤ z) ≥ α. Z eloszlásfüggvénye a lépcsőknél:', String.raw`P(Z \le 1) = ${pz(0)}, \quad P(Z \le 90) = ${pz(1)}, \quad P(Z \le 100) = ${pz(2)}, \quad P(Z \le 200) = 1 \ \Rightarrow\ \mathrm{VaR}_{${F(a, 3)}}(Z) = ${Z.v}`],
        [`X-nél a 0 és az 1 együtt (bármely p mellett) 0,96 valószínűségű, a 90-es veszteség csak 0,04. Y-nál a 0 valószínűsége 0,99 − p = ${n3(0.99 - p)}, a nagy veszteségeké együtt csak 0,01 + p = ${n3(0.01 + p)}:`, String.raw`\mathrm{VaR}_{${F(a, 3)}}(X) = ${X.v}, \qquad \mathrm{VaR}_{${F(a, 3)}}(Y) = ${Y.v}`],
        [bad ? 'A két rész külön-külön „biztonságosnak” látszik, mert mindkettőben a rossz kimenetelek valószínűsége legfeljebb 1 − α. Összeadva viszont a rossz kimenetelek valószínűségei összeadódnak, és már átlépik az 1 − α szintet: a VaR a diverzifikációt bünteti.' : 'Ezen az α-n és p-n most teljesül az egyenlőtlenség. Állítsd vissza α = 0,95-re és p = 0,04-re: ott sérül.', String.raw`\mathrm{VaR}(X + Y) = ${Z.v} ${bad ? '\\gt' : '\\le'} ${X.v + Y.v} = \mathrm{VaR}(X) + \mathrm{VaR}(Y)`],
        ['A CVaR (általános, Acerbi-féle alakban) a VaR fölötti átlagos többletveszteséget is hozzáadja. Z-re:', String.raw`\mathrm{CVaR}_\alpha(Z) = \mathrm{VaR}_\alpha + \frac{E(Z - \mathrm{VaR}_\alpha)^+}{1 - \alpha} = ${Z.v} + \frac{${F(Zx.reduce((s, x, i) => s + Zp[i] * Math.max(0, x - Z.v), 0), 3)}}{${F(1 - a, 3)}} = ${F(Z.e, 2)}`],
        ['A CVaR koherens, ezért mindig szubadditív:', String.raw`\mathrm{CVaR}(X) + \mathrm{CVaR}(Y) = ${F(X.e, 2)} + ${F(Y.e, 2)} = ${F(X.e + Y.e, 2)} \ \ge\ ${F(Z.e, 2)} = \mathrm{CVaR}(X + Y)`],
      ]);
    }
    upd();
  }

  // ---------- 2. VaR-becslők ----------
  // névelő számok elé: az 1., 5., 50., 1000. elé „az”, a többi elé „a”
  const art = v => { const t = String(v); return t === '1' || t[0] === '5' || (t.length === 4 && t[0] === '1') ? 'az' : 'a'; };
  const DST = {
    norm: { name: 'normális', gen: g => normal(g), q: a => normInv(a) },
    t4: { name: 't₄ (vastag farkú)', gen: g => tSample(g, 4) / Math.SQRT2, q: a => t4q(a) / Math.SQRT2 },
    t3: { name: 't₃ (nagyon vastag farkú)', gen: g => tSample(g, 3) / Math.sqrt(3), q: a => tInv(a, 3) / Math.sqrt(3) },
  };
  const hdCache = {};
  function hdW(n, p) { const k = n + '|' + p; if (hdCache[k]) return hdCache[k]; const a = p * (n + 1), b = (1 - p) * (n + 1), w = new Float64Array(n); let prev = 0;
    for (let i = 1; i <= n; i++) { const c = ibeta(i / n, a, b); w[i - 1] = c - prev; prev = c; } hdCache[k] = w; return w; }
  function vizEst(root) {
    const f = frame(root, 'Hogyan becsüljük a VaR-t? Empirikus kvantilis, súlyozott kvantilis, normális modell', 'Egységnyi szórású veszteségekből n elemű mintát veszünk, és háromféleképpen becsüljük a VaR-t: az empirikus kvantilissel (egyetlen rendezett mintaelem), a Harrell–Davis-féle súlyozott kvantilisátlaggal (az összes rendezett elem béta-súlyokkal), és a normális modellel (átlag + z·szórás). 400 ismételt minta alapján: bal oldalon a becslések eloszlása és a valódi érték, jobb oldalon a torzítás és az átlagos négyzetes hiba gyöke.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'minta mérete n', min: 50, max: 1000, step: 50, value: 250, format: n0 }, go);
    const getA = choice(f, [['0.95', 'α = 0,95'], ['0.99', 'α = 0,99']], '0.95', upd);
    const getD = choice(f, Object.keys(DST).map(k => [k, DST[k].name]), 't4', upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const n = sN.value, a = +getA(), D = DST[getD()], tv = D.q(a), R = 400, g = rng(71 + n), w = hdW(n, a), z = normInv(a);
      const E = { emp: [], hd: [], nor: [] }, ES = []; let first = null;
      for (let r = 0; r < R; r++) {
        const x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = D.gen(g); const s = x.slice().sort();
        let hd = 0; for (let i = 0; i < n; i++) hd += w[i] * s[i]; const m = mean(s), sd = sdev(Array.from(s));
        E.emp.push(empVaR(s, a)); E.hd.push(hd); E.nor.push(m + z * sd); ES.push(empES(s, a));
        if (!r) first = { s, m, sd, hd, k: Math.ceil(a * n) };
      }
      const all = [...E.emp, ...E.hd, ...E.nor].sort((p, q) => p - q), lo = Math.min(all[Math.floor(0.005 * all.length)], tv), hi = Math.max(all[Math.floor(0.995 * all.length)], tv), pd = (hi - lo) * 0.06;
      const H = k => hist(E[k], lo - pd, hi + pd, 30, R), hs = { emp: H('emp'), hd: H('hd'), nor: H('nor') }, ym = Math.max(hs.emp.max, hs.hd.max, hs.nor.max) * 1.12;
      const COL = { emp: C1, hd: C3, nor: C2 }, NAME = { emp: 'empirikus kvantilis', hd: 'Harrell–Davis', nor: 'normális modell' };
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [lo - pd, hi + pd], label: 'becsült VaR (szórásegységben)', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'sűrűség', format: fa },
        legend: ['emp', 'hd', 'nor'].map(k => ({ label: NAME[k], color: COL[k] })).concat([{ label: `valódi VaR = ${n3(tv)}`, color: C4 }]),
        series: ['emp', 'hd', 'nor'].map(k => ({ type: 'line', data: hs[k].pts, color: COL[k], width: 2, hover: false })).concat([{ type: 'vline', value: tv, color: C4, dash: '1 0', width: 2 }]) });
      const st = k => { const b = mean(E[k]) - tv, rm = Math.sqrt(mean(E[k].map(v => (v - tv) ** 2))); return { b, rm }; }, S = { emp: st('emp'), hd: st('hd'), nor: st('nor') };
      const tES = getD() === 'norm' ? riskNorm(a, 1).e : riskT(a, 1, getD() === 't4' ? 4 : 3).e, esRm = Math.sqrt(mean(ES.map(v => (v - tES) ** 2)));
      const mx = Math.max(...Object.values(S).map(s => s.rm));
      Rp.innerHTML = hbarsHTML('Átlagos négyzetes hiba gyöke (RMSE)', ['emp', 'hd', 'nor'].map(k => [NAME[k], S[k].rm, COL[k], n3(S[k].rm)]), mx)
        + hbarsHTML('Torzítás (átlagos becslés − valódi)', ['emp', 'hd', 'nor'].map(k => [NAME[k], Math.abs(S[k].b), COL[k], (S[k].b < 0 ? '−' : '+') + n3(Math.abs(S[k].b))]), mx)
        + hbarsHTML('Relatív RMSE: VaR és CVaR empirikus becslése', [['VaR (empirikus)', S.emp.rm / tv, C1, n0(100 * S.emp.rm / tv) + '%'], ['CVaR (empirikus)', esRm / tES, C2, n0(100 * esRm / tES) + '%']], Math.max(S.emp.rm / tv, esRm / tES));
      f.out.innerHTML = `<span>valódi VaR: <b>${n3(tv)}</b></span><span>RMSE: empirikus <b>${n3(S.emp.rm)}</b>, Harrell–Davis <b>${n3(S.hd.rm)}</b>, normális <b>${n3(S.nor.rm)}</b></span>`;
      const k = first.k, top = w.reduce((s2, v, i) => v > s2.v ? { v, i } : s2, { v: 0, i: 0 });
      explain(f.calc, null, [
        [`A valódi VaR a(z) ${D.name} eloszlás ${n2(a)}-kvantilise (egységnyi szórásra skálázva):`, String.raw`\mathrm{VaR}_{${F(a, 2)}} = F^{-1}(${F(a, 2)}) = ${F(tv, 4)}`],
        [`Empirikus kvantilis: a rendezett minta ⌈nα⌉-edik eleme. Az első mintában ez ${art(k)} ${k}. legkisebb (vagyis ${art(n - k + 1)} ${n - k + 1}. legnagyobb) veszteség; csak 1–2 mintaelemen múlik, ezért ingadozik:`, String.raw`\widehat{\mathrm{VaR}} = X_{(\lceil n\alpha\rceil)} = X_{(${k})} = ${F(first.s[k - 1], 4)}`],
        ['Harrell–Davis: az összes rendezett elem súlyozott átlaga; a súlyok egy Béta(α(n + 1), (1 − α)(n + 1)) eloszlás valószínűségei az [(i − 1)/n, i/n] szakaszokon. A legnagyobb súlyt a kvantilis körüli elemek kapják:', String.raw`\widehat{\mathrm{VaR}}_{\text{HD}} = \sum_i W_iX_{(i)} = ${F(first.hd, 4)}, \qquad \max_i W_i = W_{${top.i + 1}} = ${F(top.v, 3)}`],
        ['Normális modell: a minta átlagából és szórásából. Kis szórású, de vastag farkú eloszlásnál torzít, mert a kvantilist a normális eloszlás z-értékével számolja:', String.raw`\widehat{\mathrm{VaR}}_{N} = \bar X + z_\alpha s = ${F(first.m, 3)} + ${F(z, 3)}\cdot ${F(first.sd, 3)} = ${F(first.m + z * first.sd, 4)}`],
        [S.hd.rm <= S.emp.rm ? `A Harrell–Davis-becslő most ${n0(100 * (1 - S.hd.rm / S.emp.rm))}%-kal kisebb hibájú, mint az empirikus kvantilis: több mintaelemet átlagol, ezért kevésbé ugrál. Ezt érti az előadás a súlyozott kvantilisek „jobb lefedésén”.` : `Itt a Harrell–Davis-becslő rosszabb: magas szinten (α = ${n2(a)}) kis mintánál a béta-súlyok a legnagyobb néhány elemre, a mintamaximumra is érdemi súlyt tesznek (${'\\(W_n = '}${F(w[n - 1], 3)}${'\\)'}), vastag farknál pedig ezek nagyon szórnak, és a kvantilisfüggvény konvexitása miatt felfelé is torzítanak. Közepes szinten (α = 0,95), nagyobb mintán vagy vékonyabb farknál a súlyozás előnyös.`, String.raw`\frac{\mathrm{RMSE}_{\text{HD}}}{\mathrm{RMSE}_{\text{emp}}} = \frac{${F(S.hd.rm, 3)}}{${F(S.emp.rm, 3)}} = ${F(S.hd.rm / S.emp.rm, 3)}, \qquad \text{torzítás}_{\text{HD}} = ${F(S.hd.b, 3)}`],
        ['400 ismételt mintán az átlagos négyzetes hiba gyöke (a torzítás és a szórás együttes hatása):', String.raw`\mathrm{RMSE}:\ \text{emp. } ${F(S.emp.rm, 3)}, \ \ \text{HD } ${F(S.hd.rm, 3)}, \ \ \text{norm. } ${F(S.nor.rm, 3)} \qquad (\text{torzítás norm.: } ${F(S.nor.b, 3)})`],
        ['A CVaR empirikus becslése (a VaR fölötti veszteségek átlaga) relatívan pontatlanabb, mert még kevesebb, és a legszélsőbb megfigyelésekre épül; vastag farknál a különbség nagy. Ezért mondja az előadás, hogy megbízható paraméteres modell nélkül nehéz becsülni:', String.raw`\frac{\mathrm{RMSE}(\widehat{\mathrm{VaR}})}{\mathrm{VaR}} = ${F(100 * S.emp.rm / tv, 1)}\%, \qquad \frac{\mathrm{RMSE}(\widehat{\mathrm{CVaR}})}{\mathrm{CVaR}} = ${F(100 * esRm / tES, 1)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 3. CVaR: a Rockafellar–Uryasev-függvény ----------
  function vizRU(root) {
    const f = frame(root, 'A CVaR mint minimum: F(C) = C + E(X − C)⁺ / (1 − α)', 'Bal oldalon a veszteség eloszlása, a VaR (szaggatott) és a VaR fölötti farok (kiemelve), amelynek átlaga a CVaR. Jobb oldalon a Rockafellar–Uryasev-függvény: a minimumhelye a VaR, a minimumértéke a CVaR. Diszkrét eloszlásnál a minimum egy egész szakaszon felvett lehet (a minimumhely nem egyértelmű).');
    const sA = slider(f.ctr, { label: 'α', min: 0.8, max: 0.995, step: 0.005, value: 0.95, format: v => num(3)(v) }, upd);
    const getD = choice(f, [['norm', 'normális'], ['t4', 't₄'], ['disc', 'diszkrét (az előadás Z-je)']], 't4', upd);
    const [Lp, Rp] = twin(f);
    const M = 4000;
    function upd() {
      const a = sA.value, d = getD(); let qs, VaR, ES, dens = null, disc = null;
      if (d === 'disc') { disc = { x: [1, 90, 100, 200], p: [0.91, 0.04, 0.01, 0.04] }; const r = discRisk(disc.x, disc.p, a); VaR = r.v; ES = r.e; }
      else { const Q = d === 'norm' ? (u => normInv(u)) : (u => t4q(u) / Math.SQRT2); qs = new Float64Array(M); for (let i = 0; i < M; i++) qs[i] = Q((i + 0.5) / M);
        const r = d === 'norm' ? riskNorm(a, 1) : riskT(a, 1, 4); VaR = r.v; ES = r.e;
        dens = []; for (let k = 0; k <= 240; k++) { const x = -4 + 9 * k / 240; dens.push([x, d === 'norm' ? normPdf(x) : Math.SQRT2 * Math.exp(tPdfLog(x * Math.SQRT2, 4))]); } }
      const Ex = C => disc ? disc.x.reduce((s, x, i) => s + disc.p[i] * Math.max(0, x - C), 0) : qs.reduce((s, q) => s + Math.max(0, q - C), 0) / M;
      const Fc = C => C + Ex(C) / (1 - a);
      if (disc) {
        draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-10, 215], label: 'veszteség', format: n0, ticks: 5 }, y: { domain: [0, 1], label: 'valószínűség', format: fa },
          legend: [{ label: 'P(Z = z)', color: C1 }, { label: 'VaR', color: C4 }, { label: 'CVaR', color: C2 }],
          series: disc.x.map((x, i) => ({ type: 'segment', from: [x, 0], to: [x, disc.p[i]], color: x > VaR ? C2 : C1, width: 8 })).concat([{ type: 'vline', value: VaR, color: C4, dash: '4 4', width: 2 }, { type: 'vline', value: ES, color: C2, dash: '1 0', width: 2 }]) });
      } else {
        const tail = dens.filter(p => p[0] >= VaR);
        draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-4, 5], label: 'veszteség (szórásegységben)', format: n0, ticks: 5 }, y: { domain: [0, 0.6], label: 'sűrűség', format: fa },
          legend: [{ label: 'sűrűség', color: C1 }, { label: `VaR = ${n3(VaR)}`, color: C4 }, { label: `CVaR = ${n3(ES)}`, color: C2 }],
          series: [{ type: 'area', data: tail, color: C2, opacity: 0.35 }, { type: 'line', data: dens, color: C1, width: 2.2, name: 'sűrűség' }, { type: 'vline', value: VaR, color: C4, dash: '4 4', width: 2 }, { type: 'vline', value: ES, color: C2, dash: '1 0', width: 2 }],
          tooltip: p => `x = ${n2(p[0])}<br>f(x) = ${n3(p[1])}` });
      }
      const c0 = disc ? -10 : VaR - 3, c1 = disc ? 215 : VaR + 3, cs = []; for (let k = 0; k <= 160; k++) { const C = c0 + (c1 - c0) * k / 160; cs.push([C, Fc(C)]); }
      const ymin = Math.min(...cs.map(p => p[1])), ymax = Math.max(...cs.map(p => p[1])), yr = ymax - ymin;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [c0, c1], label: 'C', format: disc ? n0 : n1, ticks: 5 }, y: { domain: [ymin - 0.08 * yr, ymax + 0.05 * yr], label: 'F(C)', format: disc ? n0 : fa },
        legend: [{ label: 'F(C) = C + E(X − C)⁺/(1 − α)', color: C1 }, { label: 'minimum: (VaR, CVaR)', color: C2, point: true }],
        series: [{ type: 'line', data: cs, color: C1, width: 2.4, name: 'F(C)' }, { type: 'hline', value: ES, color: C2, dash: '4 4', width: 1.2 }, { type: 'points', data: [[VaR, ES]], color: C2, r: 6.5, name: 'minimum' }],
        tooltip: p => `C = ${n2(p[0])}<br>F(C) = ${n3(p[1])}` });
      f.out.innerHTML = `<span>VaR<sub>α</sub> = <b>${disc ? n0(VaR) : n3(VaR)}</b></span><span>CVaR<sub>α</sub> = <b>${disc ? n1(ES) : n3(ES)}</b></span>${disc ? `<span>C⁻ = E(Z | Z ≥ VaR) = <b>${n1(condMean(disc, VaR, true))}</b>, C⁺ = E(Z | Z > VaR) = <b>${isFinite(condMean(disc, VaR, false)) ? n1(condMean(disc, VaR, false)) : '–'}</b></span>` : ''}`;
      const steps = [
        ['A Rockafellar–Uryasev-függvény deriváltja C szerint 1 − P(X > C)/(1 − α). Ez ott vált előjelet, ahol P(X > C) = 1 − α, vagyis a VaR-nál:', String.raw`F'(C) = 1 - \frac{P(X \gt C)}{1 - \alpha} = 0 \iff P(X \le C) = \alpha \iff C = \mathrm{VaR}_\alpha = ${disc ? VaR : F(VaR, 4)}`],
        ['A minimum értéke a CVaR: a VaR plusz a VaR fölötti többlet várható értéke, 1 − α-val osztva (ez folytonos esetben a farok átlaga):', String.raw`\min_C F(C) = \mathrm{VaR}_\alpha + \frac{E(X - \mathrm{VaR}_\alpha)^+}{1 - \alpha} = ${disc ? VaR : F(VaR, 4)} + \frac{${F(Ex(VaR), 4)}}{${F(1 - a, 3)}} = ${F(ES, 4)}`],
      ];
      if (disc) {
        const cmn = condMean(disc, VaR, true), cpl = condMean(disc, VaR, false);
        steps.push(['Diszkrét eloszlásnál a két feltételes definíció eltérhet: C⁻ a VaR-t is beleszámolja a farokba (nagyobb valószínűséggel, mint 1 − α), C⁺ nem. Az általános CVaR e kettő között van, és csak az koherens:', String.raw`C^-_\alpha = E(Z \mid Z \ge ${VaR}) = ${F(cmn, 2)}, \qquad C^+_\alpha = E(Z \mid Z \gt ${VaR}) = ${isFinite(cpl) ? F(cpl, 2) : '\\text{nem értelmezett}'}, \qquad \mathrm{CVaR}_\alpha = ${F(ES, 2)}`]);
        steps.push(['Ha α éppen egy lépcső szintjére esik (például α = 0,95), F(C) egy szakaszon vízszintes: minden ottani C minimumhely, a VaR a szakasz bal vége. A minimumérték (a CVaR) ettől még egyértelmű.', String.raw`F'(C) = 1 - \frac{P(Z \gt C)}{1 - \alpha}`]);
      } else {
        const rN = riskNorm(a, 1), rT = riskT(a, 1, 4);
        steps.push([d === 'norm' ? 'Normális eloszlásra zárt alak: a farok átlaga a sűrűségfüggvény értéke a kvantilisben, osztva 1 − α-val:' : 't-eloszlásra (ν = 4, egységnyi szórásra skálázva) a zárt alak:', d === 'norm' ? String.raw`\mathrm{CVaR}_\alpha = \frac{\varphi(z_\alpha)}{1 - \alpha} = \frac{${F(normPdf(normInv(a)), 4)}}{${F(1 - a, 3)}} = ${F(rN.e, 4)}` : String.raw`\mathrm{CVaR}_\alpha = k\,\frac{\nu + q^2}{\nu - 1}\cdot\frac{f_\nu(q)}{1 - \alpha} = \frac{1}{\sqrt2}\cdot\frac{4 + ${F(rT.q, 3)}^2}{3}\cdot\frac{${F(rT.f, 4)}}{${F(1 - a, 3)}} = ${F(rT.e, 4)}`]);
        steps.push(['Az integrálos alak ugyanezt adja: a CVaR a \\(\\mathrm{VaR}_\\beta\\) értékek átlaga \\(\\beta \\in [\\alpha, 1]\\) fölött (itt numerikus integrállal, a \\(\\beta = 1 - (1 - \\alpha)s^2\\) helyettesítéssel, amely az 1 közelében végtelenhez tartó kvantilist kisimítja):', String.raw`\frac{1}{1 - \alpha}\int_{\alpha}^{1}\mathrm{VaR}_\beta\,d\beta \approx ${F(intVaR(d, a), 4)}`]);
      }
      explain(f.calc, null, steps);
    }
    function intVaR(d, a) { const Q = d === 'norm' ? (u => normInv(u)) : (u => t4q(u) / Math.SQRT2), K = 4000; let sum = 0; for (let i = 0; i < K; i++) { const t = (i + 0.5) / K; sum += Q(1 - (1 - a) * t * t) * 2 * t; } return sum / K; }
    function condMean(D, v, incl) { let s = 0, p = 0; D.x.forEach((x, i) => { if (incl ? x >= v : x > v) { s += x * D.p[i]; p += D.p[i]; } }); return p ? s / p : NaN; }
    upd();
  }

  // ---------- 4. Modellfüggés: normális és t ----------
  function vizModel(root) {
    const f = frame(root, 'Ugyanaz a szórás, más modell: VaR és CVaR normális és t-eloszlással', 'Az előadás példája: 10 000 egységnyi részvénypozíció, a napi loghozam szórása az éves volatilitásból (√250-nel osztva). A normális és a t-eloszlás szórása azonos, csak a farkuk más. Bal oldalon a VaR és a CVaR α függvényében, jobb oldalon a kiválasztott α-n.');
    const sS = slider(f.ctr, { label: 'éves volatilitás', min: 0.1, max: 0.6, step: 0.05, value: 0.2, format: v => n0(100 * v) + '%' }, upd);
    const sN = slider(f.ctr, { label: 'a t-eloszlás szabadságfoka ν', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const sA = slider(f.ctr, { label: 'α', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: v => num(3)(v) }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const V = 10000, s = V * sS.value / Math.sqrt(250), nu = sN.value, a = sA.value, as = []; for (let k = 0; k <= 60; k++) as.push(0.9 + 0.099 * k / 60);
      const N = as.map(x => riskNorm(x, s)), T = as.map(x => riskT(x, s, nu)), ym = Math.max(...T.map(r => r.e), ...N.map(r => r.e)) * 1.05;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0.9, 1], label: 'α', format: v => num(2)(v), ticks: 5 }, y: { domain: [0, ym], label: 'veszteség (egység)', format: n0 },
        legend: [{ label: 'VaR, normális', color: C1 }, { label: `VaR, t${nu}`, color: C2 }, { label: 'CVaR, normális (szaggatott)', color: C1 }, { label: `CVaR, t${nu} (szaggatott)`, color: C2 }],
        series: [{ type: 'line', data: as.map((x, i) => [x, N[i].v]), color: C1, width: 2.2, name: 'VaR normális' }, { type: 'line', data: as.map((x, i) => [x, T[i].v]), color: C2, width: 2.2, name: `VaR t${nu}` },
          { type: 'line', data: as.map((x, i) => [x, N[i].e]), color: C1, width: 2, dash: '6 4', name: 'CVaR normális' }, { type: 'line', data: as.map((x, i) => [x, T[i].e]), color: C2, width: 2, dash: '6 4', name: `CVaR t${nu}` },
          { type: 'vline', value: a, color: MUTED, dash: '2 4', width: 1 }],
        tooltip: (p, se) => `<b>${se.name}</b><br>α = ${num(3)(p[0])}<br>${n1(p[1])}` });
      const rn = riskNorm(a, s), rt = riskT(a, s, nu), mx = Math.max(rn.e, rt.e);
      Rp.innerHTML = hbarsHTML(`α = ${num(3)(a)}, 10 000 egység, napi szórás ${n1(s)}`, [['VaR, normális', rn.v, C1, n1(rn.v)], [`VaR, t${nu}`, rt.v, C2, n1(rt.v)], ['CVaR, normális', rn.e, C1, n1(rn.e)], [`CVaR, t${nu}`, rt.e, C2, n1(rt.e)]], mx);
      const cross = as.find((x, i) => T[i].v >= N[i].v);
      f.out.innerHTML = `<span>napi szórás: <b>${n1(s)}</b></span><span>VaR arány t/normális: <b>${n3(rt.v / rn.v)}</b></span><span>CVaR arány: <b>${n3(rt.e / rn.e)}</b></span>${cross ? `<span>a két VaR görbe α ≈ <b>${num(3)(cross)}</b>-nél metszi egymást</span>` : ''}`;
      const z = normInv(a);
      explain(f.calc, null, [
        ['A napi szórás az éves volatilitásból (évi 250 kereskedési nappal), egységekben:', String.raw`\sigma = 10\,000\cdot\frac{${F(sS.value, 2)}}{\sqrt{250}} = ${F(s, 2)}`],
        ['Normális modellben a VaR a standard normális kvantilis szorozva a szórással, a CVaR pedig a sűrűségfüggvény értéke osztva 1 − α-val:', String.raw`\mathrm{VaR} = z_\alpha\sigma = ${F(z, 4)}\cdot ${F(s, 2)} = ${F(rn.v, 1)}, \qquad \mathrm{CVaR} = \sigma\frac{\varphi(z_\alpha)}{1 - \alpha} = ${F(s, 2)}\cdot\frac{${F(normPdf(z), 4)}}{${F(1 - a, 3)}} = ${F(rn.e, 1)}`],
        [`A t${nu}-eloszlás szórása √(ν/(ν − 2)), ezért azonos szóráshoz k = σ√((ν − 2)/ν) skálával szorzunk:`, String.raw`k = ${F(s, 2)}\cdot\sqrt{\tfrac{${nu - 2}}{${nu}}} = ${F(rt.k, 2)}, \qquad \mathrm{VaR} = k\,t_{${nu}}^{-1}(\alpha) = ${F(rt.k, 2)}\cdot ${F(rt.q, 4)} = ${F(rt.v, 1)}`],
        ['A t-eloszlás CVaR-ja zárt alakban:', String.raw`\mathrm{CVaR} = k\,\frac{\nu + q^2}{\nu - 1}\cdot\frac{f_\nu(q)}{1 - \alpha} = ${F(rt.k, 2)}\cdot\frac{${nu} + ${F(rt.q, 3)}^2}{${nu - 1}}\cdot\frac{${F(rt.f, 4)}}{${F(1 - a, 3)}} = ${F(rt.e, 1)}`],
        [`Azonos szórás mellett a vastag farkú t-eloszlás tömege jobban koncentrálódik középen, ezért alacsony α-n (${cross ? `kb. ${num(3)(cross)} alatt` : 'itt mindenhol'}) a t-VaR a kisebb, magas α-n a nagyobb. A CVaR a teljes farkat nézi, ezért a t-modellnél szinte mindig nagyobb. Az előadás táblázata (ν = 4, 20%) ugyanezt mutatja: 0,9-nél 162,1 vs. 137,1, 0,995-nél 325,8 vs. 411,8.`, String.raw`\frac{\mathrm{VaR}^{t}}{\mathrm{VaR}^{N}} = ${F(rt.v / rn.v, 3)}, \qquad \frac{\mathrm{CVaR}^{t}}{\mathrm{CVaR}^{N}} = ${F(rt.e / rn.e, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. GARCH és időben változó VaR ----------
  function acf(x, L) { const m = mean(x), v = x.reduce((s, y) => s + (y - m) ** 2, 0); const out = []; for (let k = 1; k <= L; k++) { let s = 0; for (let t = k; t < x.length; t++) s += (x[t] - m) * (x[t - k] - m); out.push([k, s / v]); } return out; }
  function garchSim(g, n, om, al, be) { let s2 = om / Math.max(1e-6, 1 - al - be), x = 0; const X = new Float64Array(n), S = new Float64Array(n);
    for (let t = -500; t < n; t++) { s2 = om + al * x * x + be * s2; x = Math.sqrt(s2) * normal(g); if (t >= 0) { X[t] = x; S[t] = Math.sqrt(s2); } } return { X, S }; }
  function vizGarch(root) {
    const f = frame(root, 'GARCH(1,1): volatilitás-csoportosulás és időben változó VaR', '1000 napos szimulált loghozam-sor (feltétel nélküli napi szórás 1%, normális innovációk). Bal oldalon a veszteségek, a GARCH feltételes 99%-os VaR-ja (kék sáv) és a teljes mintából számolt állandó VaR (szaggatott); a túllépések kiemelve. Jobb oldalon a hozamok és a négyzetes hozamok autokorrelációja: a hozamok nem korreláltak, a négyzeteik igen.');
    const go = later(upd);
    const sA = slider(f.ctr, { label: 'α₁ (reakció a sokkra)', min: 0, max: 0.3, step: 0.01, value: 0.1, format: n2 }, go);
    const sB = slider(f.ctr, { label: 'β₁ (a volatilitás emlékezete)', min: 0, max: 0.95, step: 0.01, value: 0.85, format: n2 }, go);
    let seed = 1; buttons(f, [['Új pálya', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const n = 1000, z = normInv(0.99);
    function upd() {
      let al = sA.value, be = sB.value; const capped = al + be > 0.995; if (capped) be = 0.995 - al;
      const om = 1e-4 * (1 - al - be), g = rng(19 + seed * 83), { X, S } = garchSim(g, n, om, al, be), L = Array.from(X, x => -100 * x);
      const sL = srt(L), cV = empVaR(sL, 0.99), gV = Array.from(S, s => 100 * z * s);
      const exG = [], exC = []; L.forEach((l, t) => { if (l > gV[t]) exG.push([t, l]); if (l > cV) exC.push([t, l]); });
      const clus = e => { let c = 0, last = -99; e.forEach(([t]) => { if (t - last > 10) c++; last = t; }); return c; };
      const ym = Math.max(...L.map(Math.abs), ...gV) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, n], label: 'nap', format: n0, ticks: 5 }, y: { domain: [-ym, ym], label: 'veszteség (%)', format: fa },
        legend: [{ label: 'napi veszteség', color: MUTED }, { label: 'GARCH VaR 99%', color: C1 }, { label: 'állandó VaR 99%', color: C2 }, { label: 'túllépés (GARCH VaR)', color: C4, point: true }],
        series: [{ type: 'area', data: gV.map((v, t) => [t, v]), base: 0, color: C1, opacity: 0.18 }, { type: 'line', data: L.map((l, t) => [t, l]), color: MUTED, width: 0.8, hover: false },
          { type: 'line', data: gV.map((v, t) => [t, v]), color: C1, width: 1.3, hover: false }, { type: 'hline', value: cV, color: C2, dash: '6 4', width: 1.5 }, { type: 'points', data: exG, color: C4, r: 3.5, name: 'túllépés' }],
        tooltip: p => `${p[0]}. nap<br>veszteség ${n2(p[1])}%` });
      const a1 = acf(Array.from(X), 20), a2 = acf(Array.from(X, x => x * x), 20), band = 1.96 / Math.sqrt(n);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 21], label: 'késleltetés (nap)', format: n0, ticks: 5 }, y: { domain: [-0.15, Math.max(0.4, ...a2.map(p => p[1])) * 1.1], label: 'autokorreláció', format: fa },
        legend: [{ label: 'hozamok', color: C3, point: true }, { label: 'négyzetes hozamok', color: C2, point: true }, { label: '±1,96/√n sáv', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'hline', value: band, color: MUTED, dash: '3 3', width: 1 }, { type: 'hline', value: -band, color: MUTED, dash: '3 3', width: 1 },
          { type: 'points', data: a1, color: C3, r: 4, name: 'hozam' }, { type: 'points', data: a2, color: C2, r: 4, name: 'négyzetes hozam' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${p[0]}. késleltetés: ${n3(p[1])}` });
      const m = mean(Array.from(X)), v2 = mean(Array.from(X, x => (x - m) ** 2)), kurt = mean(Array.from(X, x => (x - m) ** 4)) / (v2 * v2), ab = al + be, den = 1 - ab * ab - 2 * al * al, kth = den > 0 ? 3 * (1 - ab * ab) / den : Infinity;
      const u95 = empVaR(sL, 0.95), nn = L.filter(l => l > u95).length; let zn = 0; for (let b = 0; b < n / 10; b++) if (Math.max(...L.slice(10 * b, 10 * b + 10)) > u95) zn++;
      const thB = Math.min(1, Math.log(1 - zn / (n / 10)) / (10 * Math.log(1 - nn / n)));
      const pBin = k => { let p = 0, c = 1; for (let i = 0; i <= k; i++) { if (i) c *= (n - i + 1) / i; p += c * 0.01 ** i * 0.99 ** (n - i); } return p; };
      f.out.innerHTML = `<span>túllépések: GARCH <b>${exG.length}</b>, állandó <b>${exC.length}</b> (várható 10)</span><span>extremális index (blokkbecslés): <b>${n2(thB)}</b></span><span>csúcsosság: <b>${n2(kurt)}</b>${capped ? ' (α₁ + β₁ 0,995-re korlátozva)' : ''}</span>`;
      explain(f.calc, null, [
        ['A GARCH(1,1) modell: a mai feltételes variancia a tegnapi négyzetes hozamból és a tegnapi varianciából áll. Gyengén stacionárius, ha α₁ + β₁ < 1, és ekkor a feltétel nélküli variancia ω/(1 − α₁ − β₁); itt ω-t úgy választjuk, hogy ez (1%)² legyen:', String.raw`\sigma_t^2 = \omega + \alpha_1X_{t-1}^2 + \beta_1\sigma_{t-1}^2, \qquad \omega = 10^{-4}(1 - ${F(al, 2)} - ${F(be, 2)}) = ${F(1e4 * om, 3)}\cdot 10^{-4}`],
        [al > 0 ? 'Egy sokk hatása a feltételes varianciára naponta (α₁ + β₁)-szeresére csökken; a felezési idő napokban:' : 'α₁ = 0-nál a hozamok nem hatnak a varianciára: σ_t az első naptól állandó, a képlet szerinti felezési idő csak a kezdőérték eltűnését írja le:', String.raw`\text{felezési idő} = \frac{\ln 0{,}5}{\ln(\alpha_1 + \beta_1)} = \frac{\ln 0{,}5}{\ln ${F(ab, 3)}} = ${ab > 0 ? F(Math.log(0.5) / Math.log(ab), 1) : '0'}`],
        ['Normális innovációk mellett is vastag farkú a feltétel nélküli eloszlás: a negyedik momentum (ha létezik) a normálisnál nagyobb. Elméleti és mintabeli csúcsosság:', String.raw`\kappa = \frac{3(1 - (\alpha_1 + \beta_1)^2)}{1 - (\alpha_1 + \beta_1)^2 - 2\alpha_1^2} = ${isFinite(kth) ? F(kth, 2) : '\\infty'}, \qquad \hat\kappa = ${F(kurt, 2)}`],
        [`A 99%-os VaR-t 1000 napon várhatóan 10-szer lépjük túl. A teljes mintából számolt állandó VaR-t ${exC.length}-szor, a GARCH feltételes VaR-ját ${exG.length}-szor léptük túl. ${al > 0 ? `Az állandó VaR túllépései csomósodnak (a nyugodt időszakban túl nagy, a viharosban túl kicsi a VaR); ${exC.length} túllépés ${clus(exC)} klaszterben jött (10 napnál rövidebb szünetekkel egy klaszternek számolva).` : 'α₁ = 0-nál a volatilitás állandó, a két VaR lényegében egybeesik, és a túllépések függetlenek.'}`, String.raw`P(\text{legfeljebb } ${exG.length} \text{ túllépés} \mid p = 0{,}01) = ${F(pBin(exG.length), 3)}, \qquad \mathrm{VaR}_t = z_{0{,}99}\,\sigma_t = 2{,}326\,\sigma_t`],
        [`A szélsőségek csomósodását az extremális index (θ) méri: 1/θ az átlagos klaszterméret. Független sorra θ = 1, GARCH-ra θ < 1. A mintavizsga blokkbecslése: a küszöb a veszteségek 95%-os empirikus kvantilise (${n2(u95)}%), nn = ${nn} megfigyelés van fölötte, a 100 darab 10 napos blokkból zn = ${zn} blokk maximuma lépi át. Független sorban a blokkmaximum eloszlásfüggvénye a küszöbnél (1 − nn/n)¹⁰ volna, függő sorban ennek θ-adik hatványa:`, String.raw`\hat\theta = \frac{\ln(1 - \text{zn}/(n/10))}{10\,\ln(1 - \text{nn}/n)} = \frac{\ln(1 - ${zn}/100)}{10\ln(1 - ${nn}/1000)} = ${F(thB, 3)}, \qquad \frac{1}{\hat\theta} = ${thB > 0 ? F(1 / thB, 2) : "\\infty"}`],
        [al > 0 ? 'A hozamok és a négyzeteik autokorrelációja: a hozamok gyakorlatilag korrelálatlanok (a sávon belül), a négyzeteik autokorrelációja viszont pozitív. Ez a volatilitás-csoportosulás, az előadás „stilizált tényeinek” egyike:' : 'α₁ = 0-nál a sor független, azonos eloszlású normális, ezért a négyzetes hozamok sem autokorreláltak: a pontok a sávon belül szóródnak.', String.raw`\hat\rho_X(1) = ${F(a1[0][1], 3)}, \qquad \hat\rho_{X^2}(1) = ${F(a2[0][1], 3)}, \qquad \pm\frac{1{,}96}{\sqrt n} = \pm ${F(band, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Diverzifikáció: minimum-variancia és minimum-CVaR ----------
  function vizPort(root) {
    const f = frame(root, 'Diverzifikáció a három mérték szerint: szórás, VaR és CVaR', 'Két eszközt keverünk w és 1 − w arányban. „Kötvények”: két független, 4% csődvalószínűségű kötvény (csőd esetén 100 a veszteség, egyébként 6 a hozam). „Részvény + opcióírás”: egy t₄-eloszlású részvény és egy kis, biztos hozamú, de ritkán nagyot veszítő stratégia (3% eséllyel −8%). Bal oldalon a mértékek w függvényében és a minimumhelyek; jobb oldalon a konvexitási egyenlőtlenség a kiválasztott w-nél.');
    const getS = choice(f, [['bond', 'két csődképes kötvény'], ['eq', 'részvény + opcióírás']], 'bond', upd);
    const sA = slider(f.ctr, { label: 'α', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: n2 }, upd);
    const sW = slider(f.ctr, { label: 'súly az 1. eszközben w', min: 0, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const [Lp, Rp] = twin(f); const NS = 20000, g0 = rng(2025), A = new Float64Array(NS), B = new Float64Array(NS);
    for (let i = 0; i < NS; i++) { A[i] = 2 * tSample(g0, 4) / Math.SQRT2; B[i] = g0() < 0.03 ? 8 : -0.3; }
    function risk(sc, w, a) {
      if (sc === 'bond') { const xs = [], ps = []; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([d1, d2]) => { xs.push(w * (d1 ? 100 : -6) + (1 - w) * (d2 ? 100 : -6)); ps.push((d1 ? 0.04 : 0.96) * (d2 ? 0.04 : 0.96)); });
        const r = discRisk(xs, ps, a), m = xs.reduce((s, x, i) => s + x * ps[i], 0), sd = Math.sqrt(xs.reduce((s, x, i) => s + ps[i] * (x - m) ** 2, 0)); return { v: r.v, e: r.e, sd }; }
      const L = new Float64Array(NS); for (let i = 0; i < NS; i++) L[i] = w * A[i] + (1 - w) * B[i]; const s = L.slice().sort(); return { v: empVaR(s, a), e: empES(s, a), sd: sdev(Array.from(L)) };
    }
    function upd() {
      const sc = getS(), a = sA.value, w = sW.value, ws = []; for (let k = 0; k <= 40; k++) ws.push(k / 40);
      const R = ws.map(x => risk(sc, x, a)), arg = key => { const m = Math.min(...R.map(r => r[key])); return ws[R.findIndex(r => r[key] <= m + 1e-7)]; }, flat = key => Math.max(...R.map(r => r[key])) - Math.min(...R.map(r => r[key])) < 1e-7, argT = key => flat(key) ? 'bármely' : n2(arg(key));
      const all = R.flatMap(r => [r.v, r.e, r.sd]), y0 = Math.min(0, ...all), y1 = Math.max(...all), pad = (y1 - y0) * 0.08;
      const unit = sc === 'bond' ? '' : '%';
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'w (súly az 1. eszközben)', format: fa, ticks: 5 }, y: { domain: [y0 - pad, y1 + pad], label: sc === 'bond' ? 'kockázat (egység)' : 'kockázat (%)', format: (y1 - y0) > 20 ? n0 : fa },
        legend: [{ label: 'szórás', color: C3 }, { label: `VaR ${n2(a)}`, color: C1 }, { label: `CVaR ${n2(a)}`, color: C2 }, { label: 'minimumhelyek', color: C4, point: true }],
        series: [{ type: 'line', data: ws.map((x, i) => [x, R[i].sd]), color: C3, width: 2, name: 'szórás' }, { type: 'line', data: ws.map((x, i) => [x, R[i].v]), color: C1, width: 2.2, name: 'VaR' }, { type: 'line', data: ws.map((x, i) => [x, R[i].e]), color: C2, width: 2.2, name: 'CVaR' },
          { type: 'vline', value: w, color: MUTED, dash: '2 4', width: 1 }, { type: 'points', data: ['sd', 'v', 'e'].filter(k => !flat(k)).map(k => { const x = arg(k); return [x, R[Math.round(x * 40)][k]]; }), color: C4, r: 5.5, name: 'minimum' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>w = ${n2(p[0])}<br>${n2(p[1])}${unit}` });
      const r1 = risk(sc, 1, a), r0 = risk(sc, 0, a), rw = risk(sc, w, a);
      const cV = w * r1.v + (1 - w) * r0.v, cE = w * r1.e + (1 - w) * r0.e, mx = Math.max(Math.abs(cV), Math.abs(rw.v), cE, rw.e, 1);
      const fmt = v => (v < 0 ? '−' : '') + n2(Math.abs(v)) + unit;
      Rp.innerHTML = hbarsHTML(`VaR: w·R(1) + (1 − w)·R(2) vs. R(keverék), w = ${n2(w)}`, [['súlyozott összeg', Math.abs(cV), MUTED, fmt(cV)], ['keverék', Math.abs(rw.v), rw.v > cV + 1e-9 ? C2 : C1, fmt(rw.v)]], mx)
        + hbarsHTML('CVaR: ugyanez', [['súlyozott összeg', cE, MUTED, fmt(cE)], ['keverék', rw.e, C1, fmt(rw.e)]], mx);
      f.out.innerHTML = `<span>minimum-szórás: <b>w = ${argT('sd')}</b></span><span>minimum-VaR: <b>w = ${argT('v')}</b></span><span>minimum-CVaR: <b>w = ${argT('e')}</b></span>`;
      const one = a <= 0.96 + 1e-9, hv = risk('bond', 0.5, a).v, flatV = Math.max(...R.map(r => r.v)) - Math.min(...R.map(r => r.v)) < 1e-9;
      const steps = sc === 'bond' ? [
        [`Egy kötvény vesztesége: 100, ha csődbe megy (4%), egyébként −6 (nyereség). ${one ? 'Mivel 0,04 ≤ 1 − α, a csőd a VaR-ba nem számít bele:' : 'Mivel 0,04 > 1 − α, a csőd már a VaR-ba esik:'}`, String.raw`P(L \gt -6) = 0{,}04 ${one ? '\\le' : '\\gt'} ${F(1 - a, 2)} \ \Rightarrow\ \mathrm{VaR}_{${F(a, 2)}}(L_1) = ${one ? '-6' : '100'}`],
        [`A fele-fele portfólióban annak a valószínűsége számít, hogy legalább az egyik kötvény csődbe megy (ekkor a veszteség 50 − 3 = 47), illetve hogy mindkettő (100). ${hv > 40 && hv < 60 ? 'Az első már átlépi az 1 − α szintet, ezért a VaR 47.' : hv < 0 ? 'Ezen az α-n egyik sem lépi át az 1 − α szintet, ezért a VaR −6.' : 'Ezen az α-n mindkettő számít, a VaR 100.'}`, String.raw`P(\text{legalább egy csőd}) = 1 - 0{,}96^2 = 0{,}0784, \quad P(\text{két csőd}) = 0{,}0016 \ \Rightarrow\ \mathrm{VaR}_{${F(a, 2)}}\big(\tfrac12L_1 + \tfrac12L_2\big) = ${F(hv, 0)}`],
        [`A kiválasztott w = ${n2(w)} súlynál és α = ${n2(a)}-nél az előadás konvexitási axiómája (R(wX + (1 − w)Y) ≤ wR(X) + (1 − w)R(Y)) a VaR-ra ${rw.v > cV + 1e-9 ? 'sérül' : 'most teljesül'}, a CVaR-ra mindig teljesül:`, String.raw`\mathrm{VaR}: ${F(rw.v, 2)} ${rw.v > cV + 1e-9 ? '\\gt' : '\\le'} ${F(cV, 2)}, \qquad \mathrm{CVaR}: ${F(rw.e, 2)} \le ${F(cE, 2)}`],
        [flatV ? 'Ezen az α-n (α ≤ 0,92) a VaR minden w-re −6: egyik portfólióban sem esik a csőd a VaR-ba, így a VaR semmilyen kockázatot nem lát. A CVaR itt minden w-re ugyanannyi: mivel a VaR a lehető legkisebb veszteség, a VaR fölötti többlet (L + 6) mindig nemnegatív, így a várható értéke lineáris w-ben, és a két végpont azonos. Ilyen alacsony szinten csak a szórás tesz különbséget, és a fele-fele portfóliót választja.' : (arg('v') === 0 || arg('v') === 1) ? 'A VaR szerint tehát a koncentrált portfólió (w = 0 vagy 1) a legjobb, holott a szórás és a CVaR szerint a fele-fele a legkisebb kockázatú. Ez a VaR-alapú limitrendszerek ismert csapdája: a kockázatot a „nem látott” farokba lehet tolni.' : 'Ezen az α-n a VaR is a fele-fele portfóliót tartja a legjobbnak, mert az egyedi csőd vagy már egy kötvénynél is a VaR-ba esik (α > 0,96), vagy a diverzifikált portfólióban sem (α ≤ 0,92). A probléma tehát α egy tartományában jelentkezik (itt 0,92 < α ≤ 0,96), és a minimumhely α-ban ugrásszerűen változik; a CVaR-é nem.', String.raw`\arg\min_w\mathrm{VaR} = ${flat('v') ? '\\text{bármely } w' : n2(arg('v'))}, \quad \arg\min_w\mathrm{CVaR} = ${flat('e') ? '\\text{bármely } w' : n2(arg('e'))}, \quad \arg\min_w\sigma = ${n2(arg('sd'))}`],
      ] : [
        ['A részvény napi vesztesége t₄-eloszlású, 2% szórással; az opcióíró stratégia minden nap 0,3%-ot keres, de 3% eséllyel 8%-ot veszít (mint egy eladott, mélyen pénzen kívüli opció). A szórásuk:', String.raw`\sigma_1 = ${F(r1.sd, 2)}\%, \qquad \sigma_2 = ${F(r0.sd, 2)}\%`],
        ['A szórás szerint a második eszköz biztonságosabb, és a minimum-variancia keverék ezt nagy súllyal tartalmazza. A CVaR viszont látja a ritka nagy veszteséget is:', String.raw`\arg\min_w\sigma = ${n2(arg('sd'))}, \qquad \arg\min_w\mathrm{CVaR}_{${F(a, 2)}} = ${n2(arg('e'))}`],
        [`α = ${n2(a)}-nél a 3%-os rossz kimenet a VaR-ba ${r0.v > 0 ? 'beleesik (0,03 > 1 − α)' : 'nem esik bele (0,03 ≤ 1 − α)'}. A második eszköz VaR-ja ezért ${r0.v > 0 ? 'a 8%-os veszteség' : 'a −0,3%-os nyereség, vagyis a VaR nem látja a kockázatot'}:`, String.raw`\mathrm{VaR}_{${F(a, 2)}}(L_2) = ${F(r0.v, 2)}\%, \qquad \mathrm{CVaR}_{${F(a, 2)}}(L_2) = ${F(r0.e, 2)}\%`],
        ['A minimum-CVaR portfólió a gyakorlatban lineáris programozással számolható (Rockafellar–Uryasev): S szcenárióra a feltételek lineárisak w-ben és C-ben. Itt 20 000 szimulált napon, rácson kerestük meg:', String.raw`\min_{w, C, u}\ C + \frac{1}{(1 - \alpha)S}\sum_{s=1}^Su_s, \quad u_s \ge L_s(w) - C, \ \ u_s \ge 0`],
      ];
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topics['aring/varcvar'] = {
    glossary: {
      defs: {
        al: ['α (megbízhatósági szint)', 'Az előadás konvenciója szerint 1-hez közeli szám (0,95, 0,99): a veszteség α valószínűséggel nem haladja meg a VaR-t. 1 − α a farok valószínűsége.'],
        atail: ['Farokindex', 'A Pareto-típusú farok kitevője: P(X > x) ≈ c·x^(−α). Ha 1-nél kisebb, a várható érték is végtelen, és a VaR szuperadditív lehet.'],
        bl: ['β (integrálási szint)', 'Egy α-nál szigorúbb megbízhatósági szint; a CVaR a VaR_β értékek átlaga β ∈ [α, 1] fölött.'],
        ga: ['αᵢ (ARCH-együttható)', 'A múltbeli négyzetes hozamok súlya a feltételes varianciában: mennyire reagál a volatilitás egy friss sokkra. Nem negatív.'],
        gb: ['βⱼ (GARCH-együttható)', 'A múltbeli feltételes varianciák súlya: a volatilitás „emlékezete”. Ha α₁ + β₁ közel van 1-hez, a sokkok hatása lassan cseng le.'],
        om: ['ω', 'A feltételes variancia konstans tagja (ω > 0). Stacionárius esetben a feltétel nélküli variancia ω/(1 − Σαᵢ − Σβⱼ).'],
        eps: ['ε (innováció)', 'Független, azonos eloszlású, 0 várható értékű, 1 szórású, szimmetrikus zaj; X_t = σ_t·ε_t. Gyakran standard normális.'],
        kap: ['κ (csúcsosság)', 'A negyedik standardizált momentum, E(X − μ)⁴/σ⁴. Normális eloszlásra 3; ennél nagyobb érték vastag farkra utal. κ_ε az innováció negyedik momentuma.'],
        kaph: ['Becsült csúcsosság', 'A minta negyedik centrális momentuma osztva a variancia négyzetével.'],
        st: ['σ_t (feltételes szórás)', 'A t-edik napi hozam szórása a megelőző napok ismeretében. GARCH-ban rekurzívan frissül; σ_t² a feltételes variancia.'],
        s0: ['Kezdőérték', 'A QML-rekurzió induló feltételes varianciái; az előadás szerint x₁²-tel egyenlőnek vesszük őket.'],
        sd: ['σ_d (napi szórás)', 'A napi hozam szórása: az éves volatilitás osztva √250-nel (kb. 250 kereskedési nap egy évben).'],
        sig: ['σ (szórás)', 'A veszteség (vagy hozam) szórása.'],
        sigalg: ['σ-algebra', 'Az Ω_t = σ{X_s : s ≤ t} jelölés a t-ig megfigyelt értékek által generált információt (filtrációt) jelenti, nem szórást.'],
        Om: ['Ω_t (információ)', 'A t időpontig ismert információ: az addigi megfigyelések által generált σ-algebra (természetes filtráció).'],
        VaR: ['VaR (Value at Risk)', 'A veszteség α-kvantilise: inf{x : P(X ≤ x) ≥ α}. Ennél nagyobb veszteség legfeljebb 1 − α valószínűséggel fordul elő.'],
        VaRh: ['Becsült VaR', 'A VaR mintából számolt értéke (empirikus kvantilis, súlyozott kvantilis vagy paraméteres modell alapján).'],
        CVaR: ['CVaR (Expected Shortfall)', 'A VaR fölötti farok átlaga: (1/(1 − α))∫VaR_β dβ = min_C {C + E(X − C)⁺/(1 − α)}. Koherens kockázati mérték.'],
        Cm: ['C⁻ (alsó feltételes VaR)', 'E(X | X ≥ VaR_α): a VaR-ral egyenlő veszteséget is a farokba számítja. Diszkrét eloszlásnál kisebb lehet a CVaR-nál, és nem mindig koherens.'],
        Cp: ['C⁺ (felső feltételes VaR)', 'E(X | X > VaR_α): csak a VaR-nál szigorúan nagyobb veszteségeket átlagolja. Diszkrét esetben nagyobb lehet a CVaR-nál.'],
        Cpm: ['C± (feltételes VaR-ok)', 'A két feltételes definíció, C⁻ = E(X | X ≥ VaR) és C⁺ = E(X | X > VaR); folytonos eloszlásnál egyenlők.'],
        C: ['C (segédváltozó)', 'A Rockafellar–Uryasev-függvény változója; a minimumhelye a VaR, a minimumértéke a CVaR.'],
        FC: ['F(C)', 'A Rockafellar–Uryasev-függvény: C + E(X − C)⁺/(1 − α). Konvex C-ben.'],
        cdf: ['Eloszlásfüggvény', 'F_X(x) = P(X ≤ x). Az általánosított inverz F←(α) = inf{x : F(x) ≥ α} a kvantilis.'],
        z: ['z_α', 'A standard normális eloszlás α-kvantilise: z₀,₉₅ = 1,645, z₀,₉₉ = 2,326.'],
        phi: ['φ', 'A standard normális sűrűségfüggvény: φ(x) = e^(−x²/2)/√(2π).'],
        fnu: ['f_ν', 'A ν szabadságfokú t-eloszlás sűrűségfüggvénye.'],
        nu: ['ν (szabadságfok)', 'A t-eloszlás paramétere: minél kisebb, annál vastagabb a farok. A szórás csak ν > 2-re véges: √(ν/(ν − 2)).'],
        k: ['k (skálázás)', 'A t-eloszlás szorzója, amellyel a szórása a normáliséval egyenlő lesz: Vσ_d·√((ν − 2)/ν).'],
        V: ['V (pozíció értéke)', 'A portfólió piaci értéke; a VaR pénzben kifejezve V-szerese a hozamokban mért VaR-nak.'],
        q: ['q (t-kvantilis)', 'A t_ν-eloszlás α-kvantilise.'],
        J: ['J (információs mátrix)', 'A (negatív) log-likelihood második deriváltjának várható értéke a valódi paraméternél; a QML-becslő aszimptotikus kovarianciája (κ_ε − 1)J⁻¹/n.'],
        ell: ['ℓ_t', 'A t-edik megfigyelés (negatív) log-likelihood-hozzájárulása: ½(log σ_t² + x_t²/σ_t²).'],
        thp: ['θ (GARCH-paramétervektor)', 'θ = (ω, α₁, …, α_q, β₁, …, β_p)ᵀ. θ₀ a valódi érték, a kalapos a QML-becslés.'],
        the: ['θ (extremális index)', '0 < θ ≤ 1; P(max X_t ≤ u_n) ≈ F(u_n)^{nθ}. 1/θ az átlagos klaszterméret: független sorra θ = 1, GARCH-ra θ < 1.'],
        un: ['u_n', 'Az n-től függő küszöbsorozat, amelyhez képest a maximum eloszlását vizsgáljuk.'],
        us: ['u_s (segédváltozó)', 'Az LP-ben a C fölötti veszteségtöbblet az s-edik forgatókönyvben: u_s ≥ L_s(w) − C, u_s ≥ 0. Az optimumban u_s = (L_s − C)⁺.'],
        Ls: ['L_s(w)', 'A portfólió vesztesége az s-edik forgatókönyvben a w súlyok mellett: −Σ w_i r_is.'],
        Sn: ['S', 'A forgatókönyvek (historikus napok vagy szimulációk) száma.'],
        Xord: ['Rendezett minta', 'X_(1) ≤ … ≤ X_(n): a megfigyelések nagyság szerint sorba rendezve; X_(i) az i-edik legkisebb.'],
        W: ['Wᵢ (Harrell–Davis-súly)', 'Annak a valószínűsége, hogy egy Béta((n + 1)α, (n + 1)(1 − α)) eloszlású változó az ((i − 1)/n, i/n] intervallumba esik.'],
        Ib: ['I_x(a, b)', 'A regularizált nem teljes béta-függvény, a Béta(a, b) eloszlás eloszlásfüggvénye x-ben.'],
        Dw: ['D (súlyozás)', 'Egy nemnegatív, 1 várható értékű valószínűségi változó, amely a kimeneteket legfeljebb 1/(1 − α)-szorosra súlyozza. A CVaR a veszteség várható értéke a legrosszabb ilyen súlyozásnál.'],
        Y0: ['Y₀', 'Az elliptikus eloszlás egydimenziós „alaptípusa”: minden lineáris kombináció ennek eltolt, átskálázott változata.'],
        acf: ['Mintabeli autokorreláció', 'A sor és saját késleltetett értékeinek korrelációja; a hozamokra közel 0, a négyzetes hozamokra GARCH-ban pozitív.'],
        Sig: ['Σ', 'Kovarianciamátrix (elliptikus eloszlásnál a szóródási mátrix).'],
        mu: ['μ', 'Várható érték (elliptikus eloszlásnál a középpont).'],
      },
      symbols: [
        [String.raw`\\widehat\{\\mathrm\{VaR\}\}(?:_\\alpha)?`, 'VaRh'],
        [String.raw`\\mathrm\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\[a-z]+|_[A-Za-z0-9])?`, 'VaR'],
        [String.raw`\\mathrm\{CVaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\[a-z]+|_[A-Za-z0-9])?`, 'CVaR'],
        [String.raw`C\^-(?:_\\alpha)?`, 'Cm'], [String.raw`C\^\+(?:_\\alpha)?`, 'Cp'], [String.raw`C\^\\pm(?:_\\alpha)?`, 'Cpm'],
        [String.raw`\\alpha_\{\\text\{farok\}\}`, 'atail'], [String.raw`\\alpha_(?:1|i|q)(?![0-9])`, 'ga'], [String.raw`\\alpha(?![A-Za-z_])`, 'al'],
        [String.raw`\\beta_(?:1|j|p)(?![0-9])`, 'gb'], [String.raw`\\beta(?![A-Za-z_])`, 'bl'],
        [String.raw`\\sigma(?=\\\{)`, 'sigalg'], [String.raw`\\tilde\\sigma_(?:0|\{1-p\})`, 's0'], [String.raw`\\sigma_(?:t|\{t-[1j]\})(?![A-Za-z])`, 'st'], [String.raw`\\sigma_d`, 'sd'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'],
        [String.raw`\\Omega_(?:t|\{t-1\})`, 'Om'], [String.raw`\\omega(?![A-Za-z])`, 'om'], [String.raw`\\varepsilon(?:_t)?(?![A-Za-z])`, 'eps'],
        [String.raw`\\hat\\kappa`, 'kaph'], [String.raw`\\kappa(?:_\\varepsilon)?`, 'kap'],
        [String.raw`\\theta_0|\\hat\\theta_n|\\theta(?=\)|;)|\\theta(?= = \(\\omega)`, 'thp'], [String.raw`\\hat\\theta|\\theta(?![A-Za-z])`, 'the'],
        [String.raw`z_\\alpha|z_\{0\{,\}\d+\}`, 'z'], [String.raw`\\varphi`, 'phi'], [String.raw`f_\\nu`, 'fnu'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`(?<![A-Za-z\\{_^])k(?= = V|\\,q|\\,\\frac)`, 'k'], [String.raw`(?<![A-Za-z\\{_])V(?=\\sigma| = 10)`, 'V'],
        [String.raw`(?<![A-Za-z\\{_])J(?=\^\{-1\}| = E|\))`, 'J'], [String.raw`\\ell_t`, 'ell'], [String.raw`u_n`, 'un'], [String.raw`u_s`, 'us'], [String.raw`L_s(?:\(w\))?`, 'Ls'], [String.raw`(?<=\))S(?=\})`, 'Sn'],
        [String.raw`F\(C\)`, 'FC'], [String.raw`F_X|F\^\{\\leftarrow\}`, 'cdf'],
        [String.raw`X_\{\((?:i|1|n|\\lceil n\\alpha\\rceil)\)\}`, 'Xord'], [String.raw`(?<![A-Za-z\\{_])W_i`, 'W'], [String.raw`I_\{\(?i(?:-1)?\)?/n\}`, 'Ib'],
        [String.raw`(?<![A-Za-z\\{_])D(?= \\le|\)|$| = 1)`, 'Dw'], [String.raw`Y_0`, 'Y0'], [String.raw`\\hat\\rho_(?:X|\{X\^2\})`, 'acf'],
        [String.raw`\\Sigma(?![A-Za-z])`, 'Sig'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'],
      ],
      terms: [
        ['Value at Risk', 'Value at Risk (VaR)', 'Kockáztatott érték: a veszteség α-kvantilise egy adott időtávon. Ennél nagyobb veszteség legfeljebb 1 − α valószínűséggel fordul elő.'],
        ['Conditional VaR', 'Conditional VaR (CVaR)', 'A VaR fölötti farok átlaga; más néven expected shortfall. Koherens kockázati mérték.'],
        ['expected shortfall', 'Expected shortfall (ES)', 'A CVaR szabályozási neve: a legrosszabb 1 − α valószínűségű kimenetek átlagos vesztesége. A FRTB 97,5%-os szinten használja.'],
        ['konvex kockázati mérték', 'Konvex kockázati mérték', 'A koherens mértékek általánosítása (Föllmer–Schied): a homogenitás helyett csak konvexitást követel.'],
        ['koheren', 'Koherens kockázati mérték', 'Artzner–Delbaen–Eber–Heath (1999): eltolás-invariáns, pozitívan homogén, monoton és szubadditív kockázati mérték.'],
        ['szubadditív', 'Szubadditivitás', 'R(X + Y) ≤ R(X) + R(Y): az összevont pozíció kockázata nem nagyobb a részekénél. A diverzifikáció elvének matematikai alakja.'],
        ['szuperadditív', 'Szuperadditivitás', 'R(X + Y) > R(X) + R(Y): az összevonás növeli a mért kockázatot. A VaR ritka, nagy veszteségeknél ilyen lehet.'],
        ['eltolás-invariancia', 'Eltolás-invariancia', 'R(X + c) = R(X) + c: egy biztos veszteség pontosan ennyivel növeli a szükséges tőkét.'],
        ['pozitív homogenitás', 'Pozitív homogenitás', 'R(aX) = aR(X), a > 0: a pozíció méretével arányosan nő a kockázat.'],
        ['monotonitás', 'Monotonitás', 'Ha X ≤ Y minden kimenetben, akkor R(X) ≤ R(Y).'],
        ['elliptikus', 'Elliptikus eloszlás', 'Ellipszisek mentén állandó sűrűségű eloszlás (normális, t). Minden lineáris kombinációja ugyanolyan típusú; rá a VaR szubadditív.'],
        ['komonoton', 'Komonoton változók', 'Ugyanannak a változónak nem csökkenő függvényei: együtt mozognak, nincs diverzifikáció; VaR és CVaR összeadódik.'],
        ['általánosított inverz', 'Általánosított inverz', 'F←(α) = inf{x : F(x) ≥ α}: lépcsős eloszlásfüggvényre is értelmes kvantilis.'],
        ['Harrell–Davis', 'Harrell–Davis-becslő', 'Súlyozott kvantilisbecslő: a rendezett minta összes elemének béta-eloszlásból származó súlyokkal vett átlaga. Simább, kisebb szórású, mint az empirikus kvantilis.'],
        ['Rockafellar–Uryasev', 'Rockafellar–Uryasev-alak', 'CVaR = min_C {C + E(X − C)⁺/(1 − α)}; portfólióra lineáris programmá alakítható (2000).'],
        ['Acerbi', 'Acerbi és Tasche (2002)', 'Megmutatták, hogy a CVaR integrálalakja diszkrét eloszlásokra is koherens, a feltételes várható értékes definíciók viszont nem mindig.'],
        ['historikus szimuláció', 'Historikus szimuláció', 'A VaR becslése a múltbeli napi változásokból képzett forgatókönyvek empirikus kvantilisével.'],
        ['visszatesztel', 'Visszatesztelés (backtesting)', 'A VaR-túllépések számának és időbeli eloszlásának ellenőrzése: 99%-os VaR-nál a napok kb. 1%-ában szabad túllépni.'],
        ['közlekedési lámpa', 'Bázeli közlekedési lámpa', '250 nap, 99%-os VaR: 0–4 túllépés zöld, 5–9 sárga (nagyobb tőkeszorzó), 10 vagy több piros zóna.'],
        ['Kupiec', 'Kupiec-teszt', 'A túllépések számán alapuló likelihood-hányados próba (1995): binomiális eloszlást feltételez a megadott 1 − α valószínűséggel.'],
        ['FRTB', 'FRTB', 'Fundamental Review of the Trading Book: a Bázeli Bizottság 2016-os (2019-ben véglegesített) piaci kockázati szabályozása, 97,5%-os expected shortfall-lal.'],
        ['RiskMetrics', 'RiskMetrics', 'A J.P. Morgan 1994-ben nyilvánossá tett VaR-módszertana (exponenciálisan súlyozott volatilitás, normális eloszlás).'],
        ['stilizált tény', 'Stilizált tények', 'A pénzügyi hozamsorok általános tapasztalati jellemzői: nincs autokorreláció, a négyzetek autokorreláltak, volatilitás-csoportosulás, vastag farok.'],
        ['volatilitás-csoportosul', 'Volatilitás-csoportosulás', 'A nagy mozgásokat nagy, a kicsiket kicsi mozgások követik (iránytól függetlenül); a négyzetes hozamok autokorrelációja pozitív.'],
        ['GARCH', 'GARCH-modell', 'Általánosított ARCH (Bollerslev, 1986): a feltételes variancia a múltbeli négyzetes hozamok és a múltbeli feltételes varianciák lineáris függvénye.'],
        ['ARCH-modell', 'ARCH-modell', 'Autoregresszív feltételesen heteroszkedasztikus modell (Engle, 1982): σ_t² = ω + Σαᵢ X²_{t−i}.'],
        ['kvázi-maximum', 'Kvázi-maximum likelihood (QML)', 'Becslés a normális feltételes likelihood maximalizálásával akkor is, ha az innovációk nem normálisak; konzisztens és aszimptotikusan normális.'],
        ['QML', 'Kvázi-maximum likelihood (QML)', 'Becslés a normális feltételes likelihood maximalizálásával akkor is, ha az innovációk nem normálisak.'],
        ['extremális index', 'Extremális index', '0 < θ ≤ 1; a szélsőséges értékek csomósodását méri, 1/θ az átlagos klaszterméret.'],
        ['blokkbecsl', 'Blokkbecslő', 'Az extremális index becslése a küszöb fölötti megfigyelések és a küszöb fölötti maximumú blokkok számából.'],
        ['Fréchet', 'Fréchet-eloszlás', 'A polinomiális farkú eloszlások maximumának határeloszlása (az extrémérték-eloszlások egyike).'],
        ['elicitál', 'Elicitálhatóság', 'Egy statisztika elicitálható, ha van olyan pontozófüggvény, amelynek várható értékét éppen ő minimalizálja. A VaR (kvantilis) ilyen, a CVaR egymagában nem (Gneiting, 2011).'],
        ['lineáris program', 'Lineáris programozás', 'Lineáris célfüggvény optimalizálása lineáris egyenlőtlenségek mellett; nagy méretben is gyorsan megoldható (szimplex, belsőpontos módszerek).'],
        ['opcióír', 'Opcióírás', 'Opció eladása (kiírása): azonnali prémium bevétel, cserébe ritkán nagy kifizetési kötelezettség.'],
        ['margin call', 'Margin call (pótlólagos fedezet)', 'Felszólítás a fedezet feltöltésére, ha a pozíció vesztesége meghaladja a szintet.'],
        ['Newton–Raphson', 'Newton–Raphson-módszer', 'Iteratív gyökkereső és optimalizáló eljárás a gradiens és a második deriváltak (Hesse-mátrix) felhasználásával.'],
        ['csúcsosság', 'Csúcsosság (kurtózis)', 'A negyedik standardizált momentum; normálisra 3. Nagyobb érték vastagabb farkat jelez.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizSub(c.querySelector('#viz-sub')); vizEst(c.querySelector('#viz-est')); vizRU(c.querySelector('#viz-ru'));
      vizModel(c.querySelector('#viz-model')); vizGarch(c.querySelector('#viz-garch')); vizPort(c.querySelector('#viz-port'));
      wireJumps(c);
    },
  };
})();
