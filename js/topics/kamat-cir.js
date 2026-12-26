/* Kamatlábmodellek · 3. fejezet: a Cox–Ingersoll–Ross- (CIR-) modell. A tárgy jelölése: dr = (α − βr)dt + σ√r dW
   (α/β a hosszú távú átlag, β a visszahúzás sebessége), ahogy a házi feladat sablonja (Kamatlab_CIR.xlsm) is használja.
   A nem centrális χ²-eloszlás, a Feller-feltétel, a zárt kötvényár (Riccati-egyenlet), a szintfüggő volatilitás,
   a √r transzformáció (a házi feladat fájának alapja), a CIR++ illesztés és a hitelintenzitás-alkalmazás (CDS).
   Az alapértelmezett paraméterek a házi feladat paraméterlapjáról valók. A kifejtés, a példák és az ábrák sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';

  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- speciális függvények ----------
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5; for (let i = 0; i < 8; i++) a += LG[i] / (x + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  // regularizált alsó nem teljes gamma P(a, x)
  function gammaP(a, x) {
    if (x <= 0) return 0;
    if (x < a + 1) { let sum = 1 / a, term = sum; for (let n = 1; n < 500; n++) { term *= x / (a + n); sum += term; if (term < sum * 1e-14) break; } return Math.min(1, sum * Math.exp(-x + a * Math.log(x) - lgamma(a))); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break; }
    return Math.max(0, 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h);
  }
  function gammaSample(g, k) { // Marsaglia–Tsang, skála 1
    if (k < 1) return gammaSample(g, k + 1) * Math.pow(Math.max(g(), 1e-300), 1 / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
  }
  function poisson(g, mu) {
    if (mu > 600) return Math.max(0, Math.round(mu + Math.sqrt(mu) * normal(g)));
    let p = Math.exp(-mu), Fc = p, k = 0; const u = g(); while (u > Fc && k < 5000) { k++; p *= mu / k; Fc += p; } return k;
  }

  // ---------- CIR: dr = (α − βr)dt + σ√r dW ----------
  const R = {
    g: (b, s) => Math.sqrt(b * b + 2 * s * s),
    B: (b, s, t) => { const g = R.g(b, s), e = Math.exp(g * t) - 1; return 2 * e / ((g + b) * e + 2 * g); },
    lnA: (a, b, s, t) => { const g = R.g(b, s), e = Math.exp(g * t) - 1; return 2 * a / (s * s) * (Math.log(2 * g) + (b + g) * t / 2 - Math.log((g + b) * e + 2 * g)); },
    P: (a, b, s, r, t) => Math.exp(R.lnA(a, b, s, t) - R.B(b, s, t) * r),
    y: (a, b, s, r, t) => -Math.log(R.P(a, b, s, r, t)) / t,
    fwd: (a, b, s, r, t) => { const h = 1e-4, t1 = Math.max(t, h); return (Math.log(R.P(a, b, s, r, t1 - h + (t < h ? h : 0))) - Math.log(R.P(a, b, s, r, t1 + h))) / (t < h ? h : 2 * h); },
    mean: (a, b, r, t) => r * Math.exp(-b * t) + a / b * (1 - Math.exp(-b * t)),
    vari: (a, b, s, r, t) => { const e = Math.exp(-b * t); return r * s * s / b * (e - e * e) + a * s * s / (2 * b * b) * (1 - e) ** 2; },
    kap: (b, s, t) => 2 * b / (s * s * (1 - Math.exp(-b * t))),
    // a nem centrális χ² sűrűsége r-re: 2κ r ~ χ²(2ν, η), η = 2κ r₀ e^{−βt}
    dens(a, b, s, r0, t, x) {
      if (x <= 0) return 0;
      const k = R.kap(b, s, t), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * t), mu = eta / 2, y = 2 * k * x, sd = Math.sqrt(mu);
      let sum = 0; const j0 = Math.max(0, Math.floor(mu - 12 * sd - 5)), j1 = Math.ceil(mu + 12 * sd + 25);
      for (let j = j0; j <= j1; j++) { const df = 2 * nu + 2 * j, lw = -mu + j * Math.log(Math.max(mu, 1e-300)) - lgamma(j + 1), lc = (df / 2 - 1) * Math.log(y) - y / 2 - df / 2 * Math.LN2 - lgamma(df / 2); sum += Math.exp(lw + lc); }
      return 2 * k * sum;
    },
    cdf(a, b, s, r0, t, x) {
      if (x <= 0) return 0;
      const k = R.kap(b, s, t), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * t), mu = eta / 2, y = 2 * k * x, sd = Math.sqrt(mu);
      let sum = 0; const j0 = Math.max(0, Math.floor(mu - 12 * sd - 5)), j1 = Math.ceil(mu + 12 * sd + 25);
      for (let j = j0; j <= j1; j++) { const lw = -mu + j * Math.log(Math.max(mu, 1e-300)) - lgamma(j + 1); sum += Math.exp(lw) * gammaP(nu + j, y / 2); }
      return Math.min(1, sum);
    },
    sample(g, a, b, s, r0, t) { const k = R.kap(b, s, t), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * t), N = poisson(g, eta / 2); return 2 * gammaSample(g, nu + N) / (2 * k); },
    statPdf: (a, b, s, x) => { const nu = 2 * a / (s * s), w = 2 * b / (s * s); return x <= 0 ? 0 : Math.exp(nu * Math.log(w) + (nu - 1) * Math.log(x) - w * x - lgamma(nu)); },
    statCdf: (a, b, s, x) => gammaP(2 * a / (s * s), 2 * b / (s * s) * x),
  };
  const Vb = (th, t) => (1 - Math.exp(-th * t)) / th; // Vasicek B
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100), DT = 0.5;
  const mktF = t => FWD[Math.min(FWD.length - 1, Math.floor(t / DT + 1e-9))];

  const D0 = { a: 0.004, b: 0.09, s: 0.0475, r: 0.045 };
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  // CDS példa: a csődintenzitás CIR-folyamat
  const CDSP = { a: 0.002, b: 0.2, s: 0.06, l0: 0.015, R: 0.4, r: 0.04 };
  const CDS = (() => {
    const Q = t => R.P(CDSP.a, CDSP.b, CDSP.s, CDSP.l0, t); let prem = 0, prot = 0;
    for (let i = 1; i <= 20; i++) { const t = i * 0.25, D = Math.exp(-CDSP.r * t); prem += 0.25 * D * Q(t); prot += (1 - CDSP.R) * D * (Q(t - 0.25) - Q(t)); }
    return { Q5: Q(5), spread: prot / prem, annuity: prem, prot };
  })();
  const CDSCF = (() => {
    const q = 100 * CDS.spread * 0.25, fl = []; for (let i = 1; i <= 13; i++) fl.push({ t: i, v: -q, text: i === 1 ? `−${n2(q)}` : '', color: 'c2' });
    fl.push({ t: 13.6, v: -q * 0.6, text: 'arányos díj', color: 'c2' });
    return { fl, q };
  })();
  const DEALS = {
    cds: { w: 920, h: 300, aria: 'Hitelnemteljesítési csereügylet (CDS) szereplői és pénzáramai',
      nodes: { B: party(150, 75, 'Védelemvásárló', 'pl. kötvénybefektető bank', 'me', 220), S: party(770, 75, 'Védelemeladó', 'pl. biztosító, dealer', 'cp', 210), E: party(460, 235, 'Referenciaentitás', 'a vállalat, amelynek csődjére szól', 'mkt', 260) },
      edges: [{ from: 'B', to: 'S', label: `díj: ${n0(CDS.spread * 1e4)} bp/év, negyedévente`, color: 'c2', lane: -1 }, { from: 'S', to: 'B', label: 'csődeseménykor: 100 − R', color: 'c3', lane: -1 },
        { from: 'E', to: 'S', label: 'csődesemény → aukció', color: 'muted', dash: '4 4' }],
      caption: `Egy 5 éves, 100 névértékű CDS. A vásárló negyedévente fizeti a díjat, amíg nincs csőd; csődeseménykor az eladó kifizeti a veszteséget (1 − R)·100-at, ahol R a megtérülési ráta. A csőd valószínűségét itt egy CIR-intenzitás adja (λ₀ = 1,5%, hosszú távú átlag 1%, β = 20%, σ = 6%, R = 40%). Ekkor az 5 éves túlélési valószínűség ${p2(CDS.Q5)}, a méltányos díj ${n1(CDS.spread * 1e4)} bázispont évente (4%-os diszkontkamattal).` },
    cdscf: { type: 'cf', n: 20, w: 900, rowH: 120, left: 210, right: 60, ticks: ['0', '', '', '', '1', '', '', '', '2', '', '', '', '3', '', '', '', '4', '', '', '', '5'],
      rows: [{ name: 'Díjláb (fizeti)', sub: `${n2(CDSCF.q)} negyedévente`, flows: CDSCF.fl }, { name: 'Védelmi láb (kapja)', sub: '(1 − R)·100 csődkor', flows: [{ t: 13.6, v: 60, text: '+60 (csőd, R = 40%)', color: 'c3' }] }],
      caption: `Egy lehetséges forgatókönyv a vásárló szemszögéből: a referenciaentitás 3,4 év után csődbe megy. Addig 13 negyedéves díjat fizetett (${n2(CDSCF.q)}-et), a csőd napján még az utolsó díjfizetés óta eltelt időre járó arányos díjat, és cserébe megkapja a 60-as veszteségtérítést. Ha nincs csőd, mind a 20 díjat kifizeti, és nem kap semmit. A díjat úgy választják, hogy a két láb várható jelenértéke ma egyenlő legyen.` },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Kamatlábmodellek · 3. fejezet</p>
  <h1>A Cox–Ingersoll–Ross-modell</h1>
  <p class="hero-lead">A CIR-modell a Vasicek-modell rugóját tartja meg, de a véletlen lökéseket a kamatszint gyökével skálázza. Ettől két dolog változik: a kamat nem lehet negatív, és magas kamatnál nagyobb az ingadozás, alacsonynál kisebb. Az ár ennek ellenére zárt képlettel számolható, mert a modell affin. Ugyanez a folyamat a hitelkockázati modellek kedvenc csődintenzitása is.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{dr = (\alpha - \beta r)\,dt + \sigma\sqrt{r}\,dW^*} \qquad \htmlClass{c-prem}{p(t,T) = A(\tau)\,e^{-B(\tau)\,r(t)}} \qquad 2\alpha \ge \sigma^2$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>gyökös volatilitású, átlaghoz visszahúzó rövid kamat</span><span><i class="c-prem-bg"></i>affin kötvényár, τ = T − t</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-dinamika"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 H112" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M8 40 C 22 20, 34 50, 46 30 S 70 46, 84 24 S 104 36, 112 30" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. Dinamika</b><span>nem centrális χ²</span></a></li>
    <li><a href="#c-feller"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 H112" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M8 30 C 30 40, 40 54, 52 54 S 70 34, 112 26" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Feller-feltétel</b><span>eléri-e a nullát?</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 24, 112 20" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 50 C 40 36, 70 30, 112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>3. Kötvényár</b><span>Riccati-egyenlet</span></a></li>
    <li><a href="#c-cirpp"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/></svg><b>4. CIR++</b><span>illesztés, pozitivitás</span></a></li>
    <li><a href="#c-cds"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="18" width="34" height="26" rx="4" stroke="currentColor" fill="none" opacity=".6"/><rect x="76" y="18" width="34" height="26" rx="4" stroke="var(--hero-accent)" fill="none" stroke-width="2"/><path d="M46 26 H74 M74 36 H46" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>5. Hitelintenzitás</b><span>CDS-árazás</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-dinamika">Dinamika</a><a href="#c-feller">Feller</a><a href="#c-arazas">Kötvényár</a><a href="#c-gyok">√r és a fa</a><a href="#c-cirpp">CIR++</a><a href="#c-cds">CDS</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A Vasicek-modellel (<a href="#/kamat/vasicek">2. fejezet</a>) sokszor összevetjük; a hozamgörbe-egyenlet az <a href="#/kamat/alapok">1. fejezetben</a> van.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Szintfüggő volatilitás</b><i>level-dependent volatility</i><p>A kamat abszolút ingadozása (kamatpontban) a kamatszinttől függ: CIR-ben $\sigma\sqrt{r}$. 8%-os kamatnál kétszer akkora, mint 2%-osnál. A tapasztalat szerint magas kamatkörnyezetben a kamatok valóban jobban mozognak.</p></div>
  <div><b>Négyzetgyök-diffúzió</b><i>square-root diffusion</i><p>Olyan folyamat, amelynek szórásnégyzete a szintjével arányos. Feller 1951-ben populációk méretére vizsgálta; nulla közelében a véletlen tag eltűnik, és a pozitív sodrás felfelé tolja a folyamatot.</p></div>
  <div><b>Hosszú távú átlag</b><i>long-run mean</i><p>$\alpha/\beta$: ahol a sodrás 0. A házi feladat paramétereivel 0,4%/9% = 4,44%, ugyanannyi, mint a Vasicek-feladatban.</p></div>
  <div><b>Feller-feltétel</b><i>Feller condition</i><p>$2\alpha \ge \sigma^2$. Ha teljesül, a kamat soha nem éri el a 0-t; ha nem, megérinti, de azonnal visszapattan (sosem lesz negatív). A $\nu = 2\alpha/\sigma^2$ arány 1 fölött kell legyen.</p></div>
  <div><b>Nem centrális χ²-eloszlás</b><i>noncentral chi-squared</i><p>Normális valószínűségi változók eltolt négyzetösszegének eloszlása. A CIR-kamat a jövőben (egy skálázással) ilyen eloszlású: jobbra ferde, csak pozitív értékeket vesz fel.</p></div>
  <div><b>Gamma-eloszlás</b><i>gamma distribution</i><p>Pozitív, jobbra ferde eloszlás alak- (ν) és rátaparaméterrel. A CIR-kamat hosszú távú (stacionárius) eloszlása $\text{Gamma}(2\alpha/\sigma^2,\; 2\beta/\sigma^2)$.</p></div>
  <div><b>Riccati-egyenlet</b><i>Riccati ODE</i><p>Olyan közönséges differenciálegyenlet, amelyben az ismeretlen függvény négyzete is szerepel: $B' = 1 - \beta B - \tfrac{1}{2}\sigma^2B^2$. Zárt alakban megoldható; ebből jön a CIR-kötvényár.</p></div>
  <div><b>Eltolt modell (CIR++)</b><i>shifted CIR</i><p>$r = x + \varphi(t)$, ahol x CIR-folyamat, φ determinisztikus. A mai görbét pontosan visszaadja, de a kamat pozitivitását csak akkor őrzi meg, ha $\varphi \ge 0$.</p></div>
  <div><b>Csődintenzitás</b><i>default intensity, hazard rate</i><p>A csőd pillanatnyi valószínűsége időegységenként, feltéve, hogy eddig nem volt csőd: λ. A túlélési valószínűség $\mathbb{E}[e^{-\int\lambda}]$, ugyanaz a képlet, mint a kötvényáré, csak r helyett λ áll benne.</p></div>
  <div><b>CDS</b><i>credit default swap</i><p>Hitelnemteljesítési csereügylet: a vásárló rendszeres díjat fizet, cserébe az eladó megtéríti a veszteséget, ha a referenciaentitás csődbe megy. Gyakorlatilag egy biztosítás egy vállalat csődje ellen.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>William Feller 1951-ben egy biológiai növekedési modell kapcsán vizsgálta a $dX = (a - bX)dt + \sigma\sqrt{X}dW$ alakú folyamatot, és megadta, mikor éri el a nullát. John Cox, Jonathan Ingersoll és Stephen Ross 1985-ben ezt a folyamatot nem egyszerűen feltették, hanem levezették: egy általános egyensúlyi gazdaságban, ahol a befektetők optimálisan fogyasztanak és termelnek, a rövid kamat éppen ilyen dinamikát követ („A theory of the term structure of interest rates”, Econometrica). A modell népszerűségét az adta, hogy pozitív kamatot és mégis zárt árazóképletet kínált.</p>
<p>A 2000-es években Darrell Duffie és Kenneth Singleton a csődintenzitás modellezésére vették át, mert ott a pozitivitás elengedhetetlen; azóta a hitelderivatívák és a Heston-féle sztochasztikus volatilitás (amely szintén négyzetgyök-diffúzió) alapmodellje. Brigo és Mercurio a „CIR++” eltolással illesztették a piaci görbéhez, a tárgy házi feladata ezt valósítja meg trinomiális fán.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A nulla taszító fal</strong><p>Ha a kamat 0-hoz közelít, a $\sigma\sqrt{r}$ zaj eltűnik, a sodrás ($\alpha \gt 0$) viszont felfelé mutat. Ezért nem lesz negatív a kamat; a Feller-feltétel azt mondja meg, elég erős-e ez a lökés ahhoz, hogy a 0-t meg se érintse.</p></div>
  <div class="tile t2"><strong>Ugyanaz a görbe, más eloszlás</strong><p>A házi feladat CIR-paraméterei ($\sigma = 4{,}75\%$) olyanok, hogy a mai kamatnál $\sigma\sqrt{r_0} = 4{,}75\%\cdot\sqrt{4{,}5\%} \approx 1\%$, mint a Vasicek σ. A két modell kötvényárai ezért szinte azonosak; az eltérés a farokban és az opciókban jelenik meg.</p></div>
  <div class="tile t3"><strong>Affin marad</strong><p>A sodrás és a szórásnégyzet ($\sigma^2r$) is lineáris r-ben, ezért a log-kötvényár r-ben lineáris. A B függvényre azonban Riccati-egyenlet adódik, mert a $B^2$ tag együtthatója most r-től függ.</p></div>
</div>

<details class="derive"><summary>Levezetés: feltételes várható érték és szórásnégyzet</summary>
<p><b>1. Várható érték.</b> Az Itô-integrál várható értéke 0, ezért $m(t) = \mathbb{E}[r(t)]$-re $m' = \alpha - \beta m$, ugyanaz az egyenlet, mint Vasiceknél: $m(t) = r_0e^{-\beta t} + \frac{\alpha}{\beta}(1 - e^{-\beta t})$.</p>
<p><b>2. Második momentum.</b> Itô-formula $r^2$-re: $d(r^2) = 2r\,dr + \sigma^2r\,dt = \big(2\alpha r - 2\beta r^2 + \sigma^2r\big)dt + 2\sigma r^{3/2}dW$. Várható értéket véve $s(t) = \mathbb{E}[r^2]$-re $s' = (2\alpha + \sigma^2)m - 2\beta s$, ami lineáris, és $m$ ismeretében megoldható.</p>
<p><b>3. Eredmény.</b></p>
$$\mathrm{Var}[r(t)\mid r_0] = r_0\frac{\sigma^2}{\beta}\big(e^{-\beta t} - e^{-2\beta t}\big) + \frac{\alpha\sigma^2}{2\beta^2}\big(1 - e^{-\beta t}\big)^2$$
<p>Az első tag a kezdeti szinttől függ: magasabb $r_0$, nagyobb ingadozás. Ez a szintfüggő volatilitás nyoma. $t \to \infty$ mellett a stacionárius szórásnégyzet $\alpha\sigma^2/(2\beta^2)$; a házi feladat paramétereivel $\sqrt{0{,}004\cdot 0{,}0475^2/(2\cdot 0{,}09^2)} = 2{,}36\%$, megint ugyanannyi, mint a Vasicek-feladatban.</p>
<p><b>4. A teljes eloszlás.</b> Legyen $\kappa = \frac{2\beta}{\sigma^2(1 - e^{-\beta t})}$. Ekkor $2\kappa\,r(t)$ nem centrális χ²-eloszlású $2\nu = 4\alpha/\sigma^2$ szabadságfokkal és $\eta = 2\kappa r_0e^{-\beta t}$ nemcentralitási paraméterrel. Ennek várható értéke $2\nu + \eta$; 2κ-val visszaosztva éppen $m(t)$ jön ki. A bizonyítás a momentumgeneráló függvényen át megy: $\mathbb{E}[e^{-ur(t)}]$ is affin-exponenciális, és egyezik a nem centrális χ²-ével.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A rövid kamat egyetlen Wiener-folyamattól függ.</b> Mint a Vasicek-modellben, minden lejárat kamata tökéletesen korrelált, és egyetlen kötvénnyel bármely másik fedezhető. A görbe meredekségének és görbületének önálló mozgását a 4. fejezet többfaktoros modelljei kezelik.</p>
<p><b>2. A szórásnégyzet a kamatszinttel arányos ($\sigma^2r$).</b> Ez adja a pozitivitást és a szintfüggő volatilitást, és ettől marad a modell affin. Ha a volatilitás r egy más hatványával nőne (például $\sigma r^{\gamma}$, a CKLS-modell), a zárt képlet elveszne.</p>
<p><b>3. α és β pozitív.</b> β > 0 nélkül nincs visszahúzás, és a kamat eloszlása nem stabilizálódik; α > 0 nélkül a 0 elnyelő állapot lenne, ahonnan a kamat sosem jön vissza. A Feller-feltétel ($2\alpha \ge \sigma^2$) ennél erősebb: azt biztosítja, hogy a 0-t el se érje.</p>
<p><b>4. A kockázat piaci ára $\lambda\sqrt{r}$ alakú.</b> Csak ilyenkor marad a kockázatsemleges dinamika is CIR-típusú ($\beta^* = \beta + \lambda\sigma$). A CIR-cikk ezt az egyensúlyi modellből levezeti; az árazáshoz egyébként is a $P^*$-paramétereket kalibráljuk a piaci árakhoz.</p>
<p><b>5. A kamat nem lehet negatív.</b> 2014 előtt ez a modell fő előnye volt. A negatív euró- és frankkamatok idején hátránnyá vált, ezért ott eltolt változatot (r = x + φ, φ akár negatív) használnak, feladva a pozitivitást.</p>
<p><b>6. Az illesztésnél (CIR++) az eltolás determinisztikus.</b> Így megmarad a zárt képlet, a modell pontosan visszaadja a mai görbét, de ha $\varphi(t)$ valahol negatív, a kamat ott negatív is lehet. A pozitivitás és a pontos illesztés közötti feszültséget kell kezelni.</p>
</div>
</section>

<section class="sec" id="c-dinamika">
<h2><span class="num">1</span>A kamat dinamikája és eloszlása</h2>
<p>A várható érték pontosan ugyanúgy halad az $\alpha/\beta$ átlag felé, mint Vasiceknél. A különbség az eloszlás alakjában van: a CIR-kamat jobbra ferde, a 0 alatt nincs valószínűség, és a szórás a szinttel együtt mozog. Az ábrán a pontos nem centrális χ²-sűrűséget egy azonos várható értékű és szórású normális eloszlással vetjük össze: ez lenne a „Vasicek-közelítés”.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Feltételes várható érték</span>$$m(t) = r_0e^{-\beta t} + \frac{\alpha}{\beta}\big(1 - e^{-\beta t}\big)$$<p>Ugyanaz, mint Vasiceknél (k → α, θ → β).</p></div>
  <div class="fcard"><span class="flabel">Feltételes szórásnégyzet</span>$$v(t) = r_0\frac{\sigma^2}{\beta}\big(e^{-\beta t} - e^{-2\beta t}\big) + \frac{\alpha\sigma^2}{2\beta^2}\big(1 - e^{-\beta t}\big)^2$$<p>Függ $r_0$-tól: magasabb kamat, nagyobb ingadozás.</p></div>
  <div class="fcard"><span class="flabel">Eloszlás</span>$$2\kappa\,r(t) \sim \chi^2\big(2\nu,\ \eta\big), \quad \kappa = \frac{2\beta}{\sigma^2(1 - e^{-\beta t})}$$<p>$\nu = 2\alpha/\sigma^2$, $\eta = 2\kappa r_0e^{-\beta t}$: nem centrális χ².</p></div>
</div>
<div class="viz" id="viz-paths"></div>
</section>

<section class="sec" id="c-feller">
<h2><span class="num">2</span>A Feller-feltétel: eléri-e a kamat a nullát?</h2>
<p>A 0 közelében két erő hat: a sodrás $\alpha - \beta r \approx \alpha$ felfelé tol, a zaj $\sigma\sqrt{r}$ pedig egyre kisebb, de még mindig lefelé is lökhet. Ha a sodrás „nyer”, a kamat sosem éri el a nullát. A pontos határ $2\alpha = \sigma^2$. A stacionárius gamma-eloszlás alakja ugyanezt mutatja: ha $\nu = 2\alpha/\sigma^2 \lt 1$, a sűrűség a 0-nál végtelenbe megy, vagyis a kamat sok időt tölt a nulla közelében.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Feller-feltétel</span>$$2\alpha \ge \sigma^2 \iff \nu = \frac{2\alpha}{\sigma^2} \ge 1$$<p>A házi feladatban $\nu = 0{,}008/0{,}00226 = 3{,}55$: bőven teljesül.</p></div>
  <div class="fcard"><span class="flabel">Stacionárius eloszlás</span>$$r(\infty) \sim \text{Gamma}\Big(\nu,\ \omega = \frac{2\beta}{\sigma^2}\Big), \quad f(x) = \frac{\omega^\nu x^{\nu - 1}e^{-\omega x}}{\Gamma(\nu)}$$<p>Várható érték $\nu/\omega = \alpha/\beta$.</p></div>
  <div class="fcard"><span class="flabel">Miért éppen 2α = σ²?</span>$$\delta = \frac{4\alpha}{\sigma^2} = 2\nu$$<p>A CIR-folyamat időátskálázott négyzetes Bessel-folyamat δ „dimenzióval”; az δ ≥ 2 dimenziós Brown-mozgás sosem tér vissza az origóba.</p></div>
</div>
<details class="derive"><summary>Vázlat: a Feller-feltétel a skálafüggvényből</summary>
<p><b>1. Skálafüggvény.</b> Egy $dX = \mu(X)dt + s(X)dW$ diffúzióra az $S(x) = \int^x\exp\big(-\int^y\frac{2\mu(z)}{s(z)^2}dz\big)dy$ függvénnyel $S(X)$ martingál (Itô-formulával ellenőrizhető: $S'\mu + \frac{1}{2}S''s^2 = 0$). CIR-re $\frac{2\mu(z)}{s(z)^2} = \frac{2(\alpha - \beta z)}{\sigma^2z} = \frac{\nu}{z} - \omega$, ahol $\nu = 2\alpha/\sigma^2$ és $\omega = 2\beta/\sigma^2$.</p>
<p><b>2. Integrálás.</b> $\exp\big(-\int^y(\frac{\nu}{z} - \omega)dz\big) = y^{-\nu}e^{\omega y}$, így 0 közelében $S'(y) \approx y^{-\nu}$.</p>
<p><b>3. Elérhető-e a 0?</b> Ha $S(0^+) = -\infty$, a folyamat a 0-t nem érheti el: a martingál $S(X)$ ehhez végtelen messzire kellene menjen, ami véges idő alatt nem történik meg. $\int_0y^{-\nu}dy = \infty$ pontosan akkor, ha $\nu \ge 1$, azaz $2\alpha \ge \sigma^2$. Ha $\nu \lt 1$, $S(0^+)$ véges, és a 0 pozitív valószínűséggel elérhető; mivel ott a sodrás $\alpha \gt 0$, a folyamat azonnal visszapattan.</p>
</details>
<div class="viz" id="viz-feller"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">3</span>Zárt kötvényár: a Riccati-egyenlet</h2>
<p>A hozamgörbe-egyenletbe (1. fejezet) $F = A(\tau)e^{-B(\tau)r}$ alakot helyettesítve most a $\frac{1}{2}\sigma^2rF_{rr}$ tag is r-rel arányos, ezért a B-re vonatkozó egyenletbe bekerül a $B^2$. Ez egy Riccati-egyenlet; állandó együtthatókkal zárt alakban megoldható.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">B(τ)</span>$$B(\tau) = \frac{2\big(e^{\gamma\tau} - 1\big)}{(\gamma + \beta)\big(e^{\gamma\tau} - 1\big) + 2\gamma}, \quad \gamma = \sqrt{\beta^2 + 2\sigma^2}$$<p>Kis τ-ra ≈ τ, nagy τ-ra $2/(\gamma + \beta)$-hoz tart.</p></div>
  <div class="fcard"><span class="flabel">A(τ)</span>$$A(\tau) = \left(\frac{2\gamma\,e^{(\beta + \gamma)\tau/2}}{(\gamma + \beta)\big(e^{\gamma\tau} - 1\big) + 2\gamma}\right)^{2\alpha/\sigma^2}$$<p>A kitevő megint ν: az átlag felé húzás és a konvexitás együtt.</p></div>
  <div class="fcard"><span class="flabel">Hosszú hozam</span>$$y_\infty = \frac{2\alpha}{\beta + \gamma}$$<p>Mindig az $\alpha/\beta$ átlag alatt, mert $\gamma \gt \beta$: a konvexitás itt is lejjebb húzza.</p></div>
  <div class="fcard"><span class="flabel">Hozamvolatilitás</span>$$\sigma_y(T) = \frac{B(T)}{T}\,\sigma\sqrt{r}$$<p>A T éves hozam abszolút ingadozása a rövid kamat gyökével arányos.</p></div>
</div>
<details class="derive"><summary>Levezetés: a Riccati-egyenlet és megoldása</summary>
<p><b>1. Behelyettesítés.</b> τ-ban a PDE $-F_\tau + (\alpha - \beta r)F_r + \tfrac{1}{2}\sigma^2rF_{rr} - rF = 0$. $F = Ae^{-Br}$ esetén $F_r = -BF$, $F_{rr} = B^2F$, $F_\tau = (A'/A - B'r)F$. F-fel osztva:</p>
$$-\frac{A'}{A} + B'r - (\alpha - \beta r)B + \tfrac{1}{2}\sigma^2rB^2 - r = 0$$
<p><b>2. Az r együtthatója:</b> $B' = 1 - \beta B - \tfrac{1}{2}\sigma^2B^2$, $B(0) = 0$. <b>A konstans tag:</b> $(\ln A)' = -\alpha B$, $A(0) = 1$.</p>
<p><b>3. A Riccati-egyenlet megoldása.</b> A jobb oldal másodfokú polinom B-ben, gyökei $B_\pm = \frac{-\beta \pm \gamma}{\sigma^2}$, ahol $\gamma = \sqrt{\beta^2 + 2\sigma^2}$. Szétválasztva $\int\frac{dB}{-\frac{\sigma^2}{2}(B - B_+)(B - B_-)} = \tau$, parciális törtekkel $\ln\frac{B_+ - B}{B - B_-}\cdot\frac{B_-}{B_+} = -\gamma\tau$. B-re rendezve a fenti képlet jön ki. Ellenőrzés: $\tau \to \infty$ mellett $B \to B_+ = \frac{\gamma - \beta}{\sigma^2} = \frac{2}{\gamma + \beta}$.</p>
<p><b>4. A tag.</b> $\ln A = -\alpha\int_0^\tau B$, és az integrál zárt alakban: $\int_0^\tau B = -\frac{2}{\sigma^2}\ln\frac{2\gamma e^{(\beta + \gamma)\tau/2}}{(\gamma + \beta)(e^{\gamma\tau} - 1) + 2\gamma}$. Innen a $2\alpha/\sigma^2$ kitevő.</p>
<p><b>5. A Vasicek-határeset.</b> $\sigma \to 0$ mellett $\gamma \to \beta$, és $B \to \frac{1 - e^{-\beta\tau}}{\beta}$: visszakapjuk a Vasicek-B-t. A CIR-ben a B kicsit kisebb, mert a $B^2$ tag fékez.</p>
</details>
<div class="viz" id="viz-yield"></div>
</section>

<section class="sec" id="c-gyok">
<h2><span class="num">4</span>A √r transzformáció: így lesz belőle fa</h2>
<p>Egy rekombináló trinomiális fához (5. fejezet) állandó volatilitás kell: különben a csomópontok távolsága szintenként más lenne, és a fa ágai nem találkoznának. A CIR-kamat volatilitása $\sigma\sqrt{r}$, nem állandó. A trükk: ne r-et, hanem $x = \sqrt{r}$-et modellezzük. Az Itô-formula szerint x volatilitása már állandó, $\sigma/2$; cserébe a sodrás bonyolultabb lesz. A házi feladat CIR-fája pontosan erre épül: a lépésköz $\sqrt{3}\cdot\frac{\sigma}{2}\sqrt{\Delta t}$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Itô-formula x = √r-re</span>$$dx = \Big[\Big(\frac{\alpha}{2} - \frac{\sigma^2}{8}\Big)\frac{1}{x} - \frac{\beta}{2}x\Big]dt + \frac{\sigma}{2}\,dW$$<p>$\partial_r\sqrt{r} = \frac{1}{2\sqrt{r}}$, $\partial_{rr}\sqrt{r} = -\frac{1}{4r^{3/2}}$; a σ√r-rel szorozva a zaj $\sigma/2$ lesz.</p></div>
  <div class="fcard"><span class="flabel">A fa egy lépése</span>$$V = \frac{\sigma}{2}\sqrt{\Delta t}, \quad \Delta x = \sqrt{3}\,V$$<p>A középső ág a feltételes várható értékbe mutat; a valószínűségek a 2. momentumot illesztik.</p></div>
  <div class="fcard"><span class="flabel">A gond: 1/x a sodrásban</span>$$x \to 0 \;\Rightarrow\; \Big(\frac{\alpha}{2} - \frac{\sigma^2}{8}\Big)\frac{1}{x} \to \infty$$<p>Nulla közelében a sodrás felrobban: a fa itt durván levágja vagy korlátozza x-et.</p></div>
</div>
<p>A $\frac{\alpha}{2} - \frac{\sigma^2}{8}$ együttható éppen akkor pozitív, ha $4\alpha \gt \sigma^2$, vagyis $\nu \gt 1/2$: a Feller-feltételhez hasonló, de gyengébb feltétel. A házi feladat paramétereivel $0{,}002 - 0{,}000282 = 0{,}00172 \gt 0$, a sodrás a nulla közelében erősen felfelé mutat. A fa szélén, ahol x kicsi, a sodrás akkora, hogy a feltételes várható érték messze kerül a csomóponttól, és a trinomiális valószínűségek (5. fejezet) negatívvá válhatnak. Ezért szokás x-et egy kis küszöb alatt rögzíteni (a feladat megoldásai 0,07 körüli küszöböt használnak), illetve a fa szélén módosított elágazást alkalmazni. Ennek a hatása az árban csekély, mert ezekbe a csomópontokba nagyon kicsi valószínűséggel jutunk el.</p>
</section>

<section class="sec" id="c-cirpp">
<h2><span class="num">5</span>CIR++: illesztés a mai görbéhez</h2>
<p>Ahogy a Vasicek-modellnél, egy determinisztikus eltolással a CIR-modell is pontosan illeszthető bármely mai hozamgörbéhez: $r(t) = x(t) + \varphi(t)$, ahol x CIR-folyamat, és $\varphi(t) = f^M(0,t) - f^x(0,t)$. Az ár zárt képlete megmarad: $p(t,T) = \frac{p^M(0,T)}{p^M(0,t)}\cdot\frac{p^x(0,t)}{p^x(0,T)}\cdot p^x(t,T)$. A különbség a Vasicek-esethez képest: az eltolás után a kamat már nem feltétlenül pozitív. Ha $\varphi(t) \lt 0$, akkor $r(t) = x(t) + \varphi(t)$ negatív, amint $x(t) \lt -\varphi(t)$, és ennek az esélyét a nem centrális χ²-eloszlásból ki lehet számolni.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Az illesztett eltolás</span>$$\varphi(t) = f^M(0,t) - f^x(0,t)$$<p>$f^x$ a CIR-folyamat saját határidős görbéje: $f^x = -\partial_T\ln A + \partial_TB\cdot x_0$.</p></div>
  <div class="fcard"><span class="flabel">Pozitivitás</span>$$\varphi(t) \ge 0 \;\;\forall t \;\Rightarrow\; r(t) \gt 0$$<p>Brigo–Mercurio: x paramétereit úgy érdemes választani, hogy φ ne legyen negatív, ez a kalibráció egyik feltétele.</p></div>
  <div class="fcard"><span class="flabel">A negatív kamat esélye</span>$$P^*\big(r(t) \lt 0\big) = P^*\big(x(t) \lt -\varphi(t)\big)$$<p>Csak ott pozitív, ahol $\varphi(t) \lt 0$.</p></div>
</div>
<div class="viz" id="viz-cirpp"></div>
</section>

<section class="sec" id="c-cds">
<h2><span class="num">6</span>Hitelintenzitás: a CIR a CDS-árazásban</h2>
<p>A redukált formájú hitelkockázati modellekben a csőd egy véletlen időpontban, „meglepetésszerűen” következik be, pillanatnyi valószínűsége (intenzitása) λ(t). Annak a valószínűsége, hogy T-ig nincs csőd, $\mathbb{E}\big[e^{-\int_0^T\lambda(s)ds}\big]$: formálisan ugyanaz, mint egy zérókupon-kötvény ára, csak r helyett λ áll benne. Ha λ CIR-folyamat, a túlélési valószínűség ugyanazzal az $A(T)e^{-B(T)\lambda_0}$ képlettel számolható; a pozitivitás itt elengedhetetlen, mert egy negatív intenzitás 1-nél nagyobb túlélési valószínűséget adna.</p>
<div class="deal" data-deal="cds"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Túlélési valószínűség</span>$$Q(T) = \mathbb{E}\Big[e^{-\int_0^T\lambda(s)ds}\Big] = A(T)\,e^{-B(T)\lambda_0}$$<p>A, B a CIR-képletek, (α, β, σ) az intenzitás paraméterei.</p></div>
  <div class="fcard"><span class="flabel">Díjláb és védelmi láb</span>$$s\sum_i\Delta_iD(t_i)Q(t_i) = (1 - R)\sum_iD(t_i)\big(Q(t_{i-1}) - Q(t_i)\big)$$<p>A méltányos díj s, amely mellett a két láb jelenértéke egyenlő.</p></div>
  <div class="fcard"><span class="flabel">Ökölszabály</span>$$s \approx (1 - R)\,\bar\lambda$$<p>A példában $(1 - 0{,}4)\cdot$ kb. 1,3% ≈ 79 bp: a díj nagyjából a várható veszteségráta.</p></div>
</div>
<div class="deal" data-deal="cdscf"></div>
<h3>Hogyan köttetik meg egy CDS?</h3>
<ol class="steps">
  <li><span class="who">Jogi keret</span><b>ISDA-szerződés.</b> A felek között ISDA Master Agreement és a 2014-es ISDA Credit Derivatives Definitions érvényes: ez rögzíti, mi számít csődeseménynek (fizetésképtelenség, nemfizetés, egyes piacokon átstrukturálás) és hogyan zajlik a kifizetés.</li>
  <li><span class="who">Kereskedés</span><b>Szabványos feltételek.</b> A 2009-es „Big Bang” óta a díj szabványos (például 100 vagy 500 bp évente), a lejáratok és a díjfizetések az IMM-napokra (márc. 20., jún. 20., szept. 20., dec. 20.) esnek. A méltányos díj és a szabványos díj különbségét egy azonnali egyszeri összeg (upfront) egyenlíti ki; ezt a fenti árazással számolják.</li>
  <li><span class="who">Elszámolás</span><b>Központi elszámolás és fedezet.</b> A szabványos index- és egyedi CDS-eket többnyire központi szerződő félen (például ICE Clear Credit) keresztül számolják el; mindkét fél napi változó letétet fizet a piaci érték változása szerint.</li>
  <li><span class="who">Csődesemény</span><b>Döntőbizottság.</b> Ha a referenciaentitásnál csődesemény gyanúja merül fel, a Credit Derivatives Determinations Committee dönt arról, hogy az ISDA-definíciók szerint bekövetkezett-e.</li>
  <li><span class="who">Kifizetés</span><b>Aukció és pénzbeli elszámolás.</b> Egy szabványos aukción meghatározzák a csődbe ment cég kötvényeinek árát; ez a megtérülési ráta R. A védelemeladó (1 − R)·névértéket fizet, a vásárló pedig a csőd napjáig járó arányos díjat.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A CIR-kamat a Feller-feltétel nélkül negatív lehet.</b><p class="ok">✓ Soha nem negatív (ha α ≥ 0). A Feller-feltétel csak azt dönti el, hogy a 0-t megérinti-e.</p></div>
  <div class="bad"><b>✗ A CIR σ ugyanaz a szám, mint a Vasicek σ.</b><p class="ok">✓ A CIR σ a $\sqrt{r}$-rel szorzódik: $\sigma_{\text{CIR}}\sqrt{r} \approx \sigma_{\text{Vasicek}}$. A házi feladatban 4,75% · √4,5% ≈ 1%.</p></div>
  <div class="bad"><b>✗ A CIR-ben B ugyanaz, mint Vasiceknél.</b><p class="ok">✓ A Riccati-egyenlet miatt $B$ kisebb, és $2/(\gamma + \beta)$-hoz tart, nem $1/\beta$-hoz.</p></div>
  <div class="bad"><b>✗ A CIR++ is mindig pozitív kamatot ad.</b><p class="ok">✓ Csak ha $\varphi(t) \ge 0$ minden t-re. Negatív φ mellett pozitív a negatív kamat valószínűsége.</p></div>
  <div class="bad"><b>✗ A CIR-fát közvetlenül r-re építjük, állandó lépésközzel.</b><p class="ok">✓ A volatilitás nem állandó, ezért $x = \sqrt{r}$-re építjük, ahol $\sigma/2$; utána $r = x^2$.</p></div>
  <div class="bad"><b>✗ A szabadságfok $\nu$.</b><p class="ok">✓ $2\kappa r(t)$ szabadságfoka $4\alpha/\sigma^2 = 2\nu$; a stacionárius gamma alakparamétere ν.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Írd fel a CIR-modellt, és mondd meg, miben különbözik a Vasicektől!</summary>
<div class="ans">$dr = (\alpha - \beta r)dt + \sigma\sqrt{r}dW$. A sodrás ugyanaz, a volatilitás $\sigma\sqrt{r}$: a kamat nem negatív, és ingadozása a szinttel nő. Az eloszlás nem centrális χ², nem normális.</div></details>
<details><summary>Mi a Feller-feltétel, és mit jelent?</summary>
<div class="ans">$2\alpha \ge \sigma^2$. Ha teljesül, a kamat sosem éri el a 0-t; ha nem, eléri, de visszapattan. A házi feladatban $0{,}008 \ge 0{,}00226$, teljesül.</div></details>
<details><summary>Vezesd le a CIR-kötvényár A és B függvényére vonatkozó egyenleteket!</summary>
<div class="ans">$F = Ae^{-Br}$ a PDE-be: $B' = 1 - \beta B - \tfrac{1}{2}\sigma^2B^2$, $(\ln A)' = -\alpha B$, $B(0) = 0$, $A(0) = 1$. B Riccati-egyenlet; megoldása $\gamma = \sqrt{\beta^2 + 2\sigma^2}$-tel a fenti zárt képlet.</div></details>
<details><summary>Mi a CIR-kamat feltételes várható értéke és szórásnégyzete?</summary>
<div class="ans">$m = r_0e^{-\beta t} + \frac{\alpha}{\beta}(1 - e^{-\beta t})$; $v = r_0\frac{\sigma^2}{\beta}(e^{-\beta t} - e^{-2\beta t}) + \frac{\alpha\sigma^2}{2\beta^2}(1 - e^{-\beta t})^2$.</div></details>
<details><summary>Miért $\sqrt{r}$-re építjük a CIR-fát, és mi a dinamikája?</summary>
<div class="ans">Mert a fához állandó volatilitás kell. Itô: $dx = [(\frac{\alpha}{2} - \frac{\sigma^2}{8})\frac{1}{x} - \frac{\beta}{2}x]dt + \frac{\sigma}{2}dW$, a volatilitás $\sigma/2$, állandó.</div></details>
<details><summary>Mi a hosszú lejáratú hozam a CIR-modellben?</summary>
<div class="ans">$y_\infty = 2\alpha/(\beta + \gamma)$, $\gamma = \sqrt{\beta^2 + 2\sigma^2}$. A házi feladat paramétereivel 3,95%.</div></details>
<details><summary>Hogyan számolod a CDS-díjat CIR-intenzitással?</summary>
<div class="ans">A túlélési valószínűség $Q(T) = A(T)e^{-B(T)\lambda_0}$ (CIR-képlet), majd a díj $s = \frac{(1 - R)\sum D_i(Q_{i-1} - Q_i)}{\sum\Delta_iD_iQ_i}$.</div></details>
</div>
</section>
`;

  // ---------- 1. Pályák és eloszlás ----------
  function vizPaths(root) {
    const f = frame(root, 'CIR-pályák és a nem centrális χ²-eloszlás', 'Bal oldalon 30 szimulált pálya (Euler-séma heti lépéssel, a negatív értékeket 0-ra vágva a gyök alatt), a várható érték (narancs) és a pontos 5%-os és 95%-os kvantilis (rózsaszín). Jobb oldalon a kamat eloszlása t-ben: 3000 pontos (nem centrális χ²) minta hisztogramja, a pontos sűrűség (kék) és egy azonos várható értékű és szórású normális eloszlás (szaggatott), ami a Vasicek-modell alakja lenne.');
    const sA = slider(f.ctr, { label: 'α (konstans tag)', min: 0.0005, max: 0.01, step: 0.0005, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β (visszahúzás)', min: 0.02, max: 1, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.2, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.0025, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált időpont t (év)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    let seed = 5; actionButton(f, 'Új pályák', () => { seed++; upd(); });
    const [L, Rr] = twin(f);
    const qInv = (a, b, s, r0, t, q, hi) => { let lo = 0, h = hi; for (let i = 0; i < 50; i++) { const m = (lo + h) / 2; if (R.cdf(a, b, s, r0, t, m) < q) lo = m; else h = m; } return (lo + h) / 2; };
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r0 = sR.value, T = sT.value, H = 30, dt = 1 / 52, g = rng(31 + seed * 17);
      const paths = []; for (let m = 0; m < 30; m++) { let r = r0; const p = [[0, r]]; for (let i = 1; i <= H * 52; i++) { const rp = Math.max(r, 0); r = r + (a - b * rp) * dt + s * Math.sqrt(rp * dt) * normal(g); if (i % 4 === 0) p.push([i * dt, Math.max(r, 0)]); } paths.push(p); }
      const mline = [], q5 = [], q95 = [];
      for (let t = 0.5; t <= H + 1e-9; t += 0.5) { const m = R.mean(a, b, r0, t), sdv = Math.sqrt(R.vari(a, b, s, r0, t)), hi = m + 10 * sdv + 0.01; mline.push([t, m]); q5.push([t, qInv(a, b, s, r0, t, 0.05, hi)]); q95.push([t, qInv(a, b, s, r0, t, 0.95, hi)]); }
      mline.unshift([0, r0]); q5.unshift([0, r0]); q95.unshift([0, r0]);
      const allv = paths.flatMap(p => p.map(q => q[1])).concat(q95.map(q => q[1])), hiv = Math.max(...allv);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, H], label: 't (év)', format: n0, ticks: 6 }, y: { domain: [0, hiv * 1.05 + 0.002], label: 'r(t)', format: p1 },
        legend: [{ label: 'pályák', color: C1 }, { label: 'm(t)', color: C4 }, { label: '5% / 95%', color: C2 }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 40), width: 1, hover: false })).concat([{ type: 'hline', value: a / b, color: MUTED, dash: '3 4' },
          { type: 'line', data: q95, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: q5, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: mline, color: C4, width: 2.4 }, { type: 'vline', value: T, color: MUTED, dash: '2 4' }]),
        tooltip: p => `t = ${n1(p[0])}: ${p2(p[1])}` });
      const m = R.mean(a, b, r0, T), v = R.vari(a, b, s, r0, T), sd = Math.sqrt(v), M = 3000, g2 = rng(700 + seed), xs = new Float64Array(M);
      for (let i = 0; i < M; i++) xs[i] = R.sample(g2, a, b, s, r0, T);
      const xhi = Math.max(qInv(a, b, s, r0, T, 0.999, m + 12 * sd + 0.01), m + 3.2 * sd), xlo = Math.min(0, m - 3.2 * sd), nb = 36, w = (xhi - Math.max(0, xlo)) / nb, x0 = Math.max(0, xlo), cnt = new Array(nb).fill(0);
      xs.forEach(x => { const k = Math.floor((x - x0) / w); if (k >= 0 && k < nb) cnt[k]++; });
      const pdf = [], npdf = []; for (let i = 0; i <= 160; i++) { const x = xlo + (xhi - xlo) * i / 160; if (x > 0) pdf.push([x, R.dens(a, b, s, r0, T, x)]); npdf.push([x, normPdf((x - m) / sd) / sd]); }
      const capd = Math.max(...npdf.map(q => q[1]), ...cnt.map(c => c / (M * w))) * 1.6, ymax = Math.min(Math.max(...pdf.map(q => q[1]), ...npdf.map(q => q[1]), ...cnt.map(c => c / (M * w))) * 1.12, capd);
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [xlo, xhi], label: `r(${T})`, format: p1, ticks: 5 }, y: { domain: [0, ymax], label: 'sűrűség', format: n0 },
        legend: [{ label: 'minta', color: C3 }, { label: 'χ² sűrűség', color: C1 }, { label: 'normális', color: C4 }],
        series: cnt.map((c, i) => ({ type: 'segment', from: [x0 + (i + 0.5) * w, 0], to: [x0 + (i + 0.5) * w, Math.min(c / (M * w), ymax)], color: fade(C3, 70), width: 6 })).concat([
          { type: 'line', data: npdf.map(q => [q[0], Math.min(q[1], ymax)]), color: C4, width: 1.8, dash: '6 4' }, { type: 'line', data: pdf.map(q => [q[0], Math.min(q[1], ymax)]), color: C1, width: 2.4 }, { type: 'vline', value: 0, color: MUTED, dash: '2 4' }]),
        tooltip: p => `r = ${p2(p[0])}` });
      const k = R.kap(b, s, T), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * T), pnN = normCdf(-m / sd), mc = xs.reduce((u, x) => u + x, 0) / M;
      const skew = xs.reduce((u, x) => u + ((x - mc) / sd) ** 3, 0) / M;
      f.out.innerHTML = `<span>m(${T}) = <b>${p2(m)}</b>, szórás <b>${p2(sd)}</b></span><span>ν = 2α/σ² = <b>${n2(nu)}</b></span><span>ferdeség: <b>${n2(skew)}</b></span><span>P(r < 0): CIR <b>0</b>, normális <b>${p2(pnN)}</b></span>`;
      explain(f.calc, null, [
        [`A várható érték ugyanaz a képlet, mint Vasiceknél (α/β = ${p2(a / b)}):`, String.raw`m(${T}) = ${F(r0, 4)}\,e^{-${F(b, 2)}\cdot ${T}} + ${F(a / b, 4)}\big(1 - e^{-${F(b, 2)}\cdot ${T}}\big) = ${pTex(m, 3)}`],
        ['A szórásnégyzet két tagja: az első a kezdeti szinttől függ (szintfüggő volatilitás), a második a hosszú távú rész.', String.raw`v(${T}) = ${F(r0, 4)}\cdot\frac{${F(s, 4)}^2}{${F(b, 2)}}\big(e^{-${F(b * T, 2)}} - e^{-${F(2 * b * T, 2)}}\big) + \frac{${F(a, 4)}\cdot ${F(s, 4)}^2}{2\cdot ${F(b, 2)}^2}\big(1 - e^{-${F(b * T, 2)}}\big)^2 = ${F(v * 1e4, 4)}\cdot 10^{-4}`],
        [`A skálázás és a χ²-paraméterek: \\(2\\kappa\\, r(${T})\\) nem centrális χ²-eloszlású.`, String.raw`\kappa = \frac{2\cdot ${F(b, 2)}}{${F(s, 4)}^2\big(1 - e^{-${F(b * T, 2)}}\big)} = ${F(k, 1)}, \quad 2\nu = \frac{4\alpha}{\sigma^2} = ${F(2 * nu, 2)}, \quad \eta = 2\kappa r_0e^{-\beta t} = ${F(eta, 2)}`],
        [`Ellenőrzés: a χ²(2ν, η) várható értéke 2ν + η, ezt 2κ-val visszaosztva m(t)-t kapjuk. A normális közelítés ${p2(pnN)} valószínűséget adna negatív kamatra; a CIR-ben ez pontosan 0, a minta ferdesége ${n2(skew)} (normálisnál 0).`, String.raw`\frac{2\nu + \eta}{2\kappa} = \frac{${F(2 * nu, 2)} + ${F(eta, 2)}}{${F(2 * k, 1)}} = ${pTex((2 * nu + eta) / (2 * k), 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Feller-feltétel ----------
  function vizFeller(root) {
    const f = frame(root, 'Feller-feltétel: pályák a nulla közelében és a stacionárius eloszlás', 'Bal oldalon 12 pálya napi lépéssel, alacsony kamatról indulva (Euler-séma, a gyök alatt 0-ra vágva). Jobb oldalon a hosszú távú gamma-sűrűség és a ν = 2α/σ² arány. Csökkentsd α-t vagy növeld σ-t, amíg ν 1 alá megy: a pályák rendszeresen leérnek a nullára, a sűrűség a 0-nál felszökik.');
    const sA = slider(f.ctr, { label: 'α', min: 0.0002, max: 0.01, step: 0.0002, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: 0.02, max: 0.5, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.25, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.0025, max: 0.06, step: 0.0025, value: 0.01, format: p2 }, upd);
    let seed = 3; actionButton(f, 'Új pályák', () => { seed++; upd(); });
    const [L, Rr] = twin(f);
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r0 = sR.value, H = 5, dt = 1 / 250, g = rng(97 + seed * 13), nu = 2 * a / (s * s), om = 2 * b / (s * s);
      let low = 0, tot = 0, hits = 0; const paths = [];
      for (let m = 0; m < 12; m++) { let r = r0, hit = false; const p = [[0, r]]; for (let i = 1; i <= H * 250; i++) { const rp = Math.max(r, 0); r = r + (a - b * rp) * dt + s * Math.sqrt(rp * dt) * normal(g); if (r <= 0) hit = true; tot++; if (r < 0.001) low++; if (i % 5 === 0) p.push([i * dt, Math.max(r, 0)]); } if (hit) hits++; paths.push(p); }
      const hiv = Math.max(...paths.flatMap(p => p.map(q => q[1])));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, H], label: 't (év)', format: n0, ticks: 5 }, y: { domain: [0, hiv * 1.08 + 0.001], label: 'r(t)', format: p1 },
        legend: [{ label: 'pályák', color: C1 }, { label: 'α/β', color: MUTED }, { label: '0,1%', color: C2 }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 55), width: 1.1, hover: false })).concat([{ type: 'hline', value: a / b, color: MUTED, dash: '3 4' }, { type: 'hline', value: 0.001, color: C2, dash: '2 3' }]),
        tooltip: p => `t = ${n2(p[0])}: ${p3(p[1])}` });
      const mean = a / b, sdv = Math.sqrt(a * s * s / (2 * b * b)), xhi = Math.max(mean + 4 * sdv, 0.02), pdf = [];
      for (let i = 1; i <= 200; i++) { const x = xhi * i / 200; pdf.push([x, R.statPdf(a, b, s, x)]); }
      const fin = pdf.filter(q => q[0] > xhi * 0.04).map(q => q[1]), ymax = Math.max(...fin) * 1.5, npdf = pdf.map(q => [q[0], Math.min(normPdf((q[0] - mean) / sdv) / sdv, ymax)]);
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [0, xhi], label: 'r (hosszú távon)', format: p1, ticks: 5 }, y: { domain: [0, ymax], label: 'sűrűség', format: n0 },
        legend: [{ label: `Gamma(ν = ${n2(nu)})`, color: C3 }, { label: 'normális (Vasicek)', color: C4 }, { label: 'α/β', color: MUTED }],
        series: [{ type: 'line', data: npdf, color: C4, width: 1.6, dash: '6 4' }, { type: 'line', data: pdf.map(q => [q[0], Math.min(q[1], ymax)]), color: C3, width: 2.4 }, { type: 'vline', value: mean, color: MUTED, dash: '3 4' }],
        tooltip: p => `r = ${p2(p[0])}` });
      const pl = R.statCdf(a, b, s, 0.005), ok = nu >= 1;
      f.out.innerHTML = `<span>2α = <b>${p2(2 * a)}</b> vs σ² = <b>${p3(s * s)}</b></span><span>ν = <b>${n2(nu)}</b> ${ok ? '(Feller teljesül)' : '(Feller sérül)'}</span><span>0-t elérő pálya: <b>${hits}/12</b></span><span>idő 0,1% alatt: <b>${p1(low / tot)}</b></span>`;
      explain(f.calc, null, [
        ['A Feller-arány: a 0 közelében felfelé toló sodrás és a zaj erősségének viszonya.', String.raw`\nu = \frac{2\alpha}{\sigma^2} = \frac{2\cdot ${F(a, 4)}}{${F(s, 4)}^2} = \frac{${F(2 * a, 4)}}{${F(s * s, 5)}} = ${F(nu, 3)} ${ok ? String.raw`\ge 1` : String.raw`\lt 1`}`],
        [ok ? 'Mivel ν ≥ 1, az elméleti folyamat sosem éri el a 0-t. Ha a szimulációban mégis van 0-t elérő pálya, az a diszkrét (napi) lépés hibája: egy nagy lefelé lépés átugorhatja a nullát, amit a folytonos folyamat nem tenne meg.' : 'Mivel ν < 1, a folyamat pozitív valószínűséggel eléri a 0-t, de ott nem marad: a pozitív α azonnal visszalöki. Negatív sosem lesz; a 0 „visszaverő” határ.', String.raw`\nu ${ok ? String.raw`\ge` : String.raw`\lt`} 1 \iff 2\alpha ${ok ? String.raw`\ge` : String.raw`\lt`} \sigma^2`],
        ['A stacionárius gamma-eloszlás paraméterei: alak ν, ráta ω. A várható érték és a szórás:', String.raw`\omega = \frac{2\beta}{\sigma^2} = ${F(om, 1)}, \quad \frac{\nu}{\omega} = ${pTex(mean, 2)}, \quad \frac{\sqrt{\nu}}{\omega} = ${pTex(sdv, 2)}`],
        [`Hosszú távon annak a valószínűsége, hogy a kamat 0,5% alatt van, a regularizált nem teljes gamma-függvényből:${ok ? '' : ' a ν < 1 miatt a sűrűség a 0-nál végtelen, ez a valószínűség nagy.'}`, String.raw`P(r \lt 0{,}5\%) = P\big(\nu,\ \omega\cdot 0{,}005\big) = P\big(${F(nu, 2)},\ ${F(om * 0.005, 3)}\big) = ${pTex(pl, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Hozamgörbe és szintfüggő volatilitás ----------
  function vizYield(root) {
    const f = frame(root, 'CIR-hozamgörbe és szintfüggő hozamvolatilitás', 'Bal oldalon a CIR-hozamgörbe (kék), a határidős görbe (rózsaszín) és egy Vasicek-görbe (szaggatott narancs) azonos α = k, β = θ paraméterrel és a mai kamatnál azonos volatilitással (σ_V = σ√r₀). Jobb oldalon a vizsgált lejáratú hozam abszolút volatilitása a rövid kamat szintjének függvényében: CIR-ben gyökösen nő, Vasiceknél állandó.');
    const sA = slider(f.ctr, { label: 'α', min: 0.0005, max: 0.01, step: 0.0005, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: 0.02, max: 1, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.2, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.0025, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált lejárat T', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [L, Rr] = twin(f);
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r0 = sR.value, T = sT.value, sV = s * Math.sqrt(r0);
      const ys = [], fs = [], vs = []; for (let t = 0.1; t <= 30.001; t += 0.1) { ys.push([t, R.y(a, b, s, r0, t)]); fs.push([t, R.fwd(a, b, s, r0, t)]); const B = Vb(b, t), A = (B - t) * (a / b - sV * sV / (2 * b * b)) - sV * sV * B * B / (4 * b); vs.push([t, (B * r0 - A) / t]); }
      const g = R.g(b, s), yinf = 2 * a / (b + g), all = ys.concat(fs, vs).map(p => p[1]).concat([yinf, r0]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.15 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'lejárat T (év)', format: n0, ticks: 6 }, y: { domain: [lo - pad, hi + pad], label: 'kamatláb', format: p2 },
        legend: [{ label: 'y CIR', color: C1 }, { label: 'f CIR', color: C2 }, { label: 'y Vasicek', color: C4 }, { label: 'y∞', color: MUTED }],
        series: [{ type: 'hline', value: yinf, color: MUTED, dash: '4 4' }, { type: 'line', data: vs, color: C4, width: 1.6, dash: '6 4' }, { type: 'line', data: fs, color: C2, width: 2, dash: '6 3' }, { type: 'line', data: ys, color: C1, width: 2.4 }, { type: 'points', data: [[T, R.y(a, b, s, r0, T)]], color: C4, r: 6 }],
        tooltip: p => `T = ${n1(p[0])}: ${p3(p[1])}` });
      const BT = R.B(b, s, T), BV = Vb(b, T), vc = [], vv = []; for (let x = 0; x <= 0.12 + 1e-9; x += 0.001) { vc.push([x, BT / T * s * Math.sqrt(x) * 1e4]); vv.push([x, BV / T * sV * 1e4]); }
      const vmax = Math.max(...vc.map(p => p[1]), ...vv.map(p => p[1])) * 1.15;
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [0, 0.12], label: 'rövid kamat szintje r', format: p1, ticks: 6 }, y: { domain: [0, vmax], label: `${T} éves hozam szórása (bp/év)`, format: n0 },
        legend: [{ label: 'CIR', color: C1 }, { label: 'Vasicek', color: C4 }, { label: 'mai r₀', color: MUTED }],
        series: [{ type: 'line', data: vv, color: C4, width: 1.8, dash: '6 4' }, { type: 'line', data: vc, color: C1, width: 2.4 }, { type: 'vline', value: r0, color: MUTED, dash: '3 4' }, { type: 'points', data: [[r0, BT / T * s * Math.sqrt(r0) * 1e4]], color: C1, r: 6 }],
        tooltip: p => `r = ${p2(p[0])}: ${n1(p[1])} bp` });
      const lnA = R.lnA(a, b, s, T), P = Math.exp(lnA - BT * r0), y = -Math.log(P) / T, e = Math.exp(g * T) - 1, den = (g + b) * e + 2 * g;
      f.out.innerHTML = `<span>γ = <b>${p2(g)}</b></span><span>p(0, ${T}) = <b>${n4(P)}</b></span><span>y(0, ${T}) = <b>${p3(y)}</b></span><span>y∞ = <b>${p2(yinf)}</b></span><span>hozamvol.: <b>${n1(BT / T * s * Math.sqrt(r0) * 1e4)} bp</b></span>`;
      explain(f.calc, null, [
        ['A Riccati-megoldás segédmennyisége:', String.raw`\gamma = \sqrt{\beta^2 + 2\sigma^2} = \sqrt{${F(b, 2)}^2 + 2\cdot ${F(s, 4)}^2} = ${F(g, 5)}`],
        ['A kamatérzékenység B és a nevező (közös A-val):', String.raw`B(${T}) = \frac{2(e^{${F(g * T, 4)}} - 1)}{${F(g + b, 5)}\cdot(e^{${F(g * T, 4)}} - 1) + 2\cdot ${F(g, 5)}} = \frac{${F(2 * e, 4)}}{${F(den, 5)}} = ${F(BT, 4)} \quad (\text{Vasicek: } ${F(BV, 4)})`],
        [`Az A tag logaritmusa (a ν = 2α/σ² = ${n3(2 * a / (s * s))} kitevővel):`, String.raw`\ln A(${T}) = ${F(2 * a / (s * s), 3)}\cdot\ln\frac{2\cdot ${F(g, 5)}\,e^{${F((b + g) * T / 2, 4)}}}{${F(den, 5)}} = ${F(lnA, 5)}`],
        ['A kötvényár, a hozam és a hozam volatilitása:', String.raw`p = e^{${F(lnA, 5)} - ${F(BT, 4)}\cdot ${F(r0, 4)}} = ${F(P, 5)}, \quad y = ${pTex(y, 3)}, \quad \sigma_y = \frac{${F(BT, 3)}}{${T}}\cdot ${F(s, 4)}\sqrt{${F(r0, 4)}} = ${F(BT / T * s * Math.sqrt(r0) * 1e4, 1)}\text{ bp}`],
      ]);
    }
    upd();
  }

  // ---------- 4. CIR++ ----------
  function vizCirpp(root) {
    const f = frame(root, 'CIR++: eltolás a házi feladat görbéjére és a pozitivitás', 'Bal oldalon a piaci határidős görbe (kék lépcső) és a CIR-folyamat saját határidős görbéje (rózsaszín). Jobb oldalon az eltolás φ(t) = f^M − f^x. Ahol φ negatív (piros sáv a nulla alatt), ott a kamat negatív lehet; ennek valószínűségét a kiírás mutatja a vizsgált időpontra. Emeld x₀-t vagy α-t, hogy φ negatív legyen.');
    const sA = slider(f.ctr, { label: 'α', min: 0.0005, max: 0.01, step: 0.0005, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: 0.02, max: 0.5, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.2, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'x₀ (a CIR-rész kezdőértéke)', min: 0.0025, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált időpont t', min: 0.25, max: 7.25, step: 0.5, value: 3.25, format: n2 }, upd);
    const [L, Rr] = twin(f);
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, x0 = sR.value, T = sT.value;
      const mk = [], fx = []; for (let t = 0; t <= 7.5 + 1e-9; t += 0.05) { mk.push([t, mktF(Math.min(t, 7.49))]); fx.push([t, R.fwd(a, b, s, x0, t)]); }
      const all = mk.concat(fx).map(p => p[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.2 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (év)', format: n0, ticks: 8 }, y: { domain: [Math.min(0, lo - pad), hi + pad], label: 'határidős kamat', format: p2 },
        legend: [{ label: 'piaci f^M(0, t)', color: C1 }, { label: 'CIR f^x(0, t)', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: fx, color: C2, width: 2.2 }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'vline', value: T, color: C4, dash: '3 4' }],
        tooltip: p => `t = ${n2(p[0])}: ${p2(p[1])}` });
      const ph = mk.map((p, i) => [p[0], p[1] - fx[i][1]]), plo = Math.min(...ph.map(p => p[1]), 0), phi = Math.max(...ph.map(p => p[1]), 0), pp = (phi - plo) * 0.2 + 0.001;
      const negSeg = ph.filter(p => p[1] < 0);
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (év)', format: n0, ticks: 8 }, y: { domain: [plo - pp, phi + pp], label: 'φ(t) eltolás', format: p1 },
        legend: [{ label: 'φ(t)', color: C4 }, { label: 'φ < 0: r negatív lehet', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }].concat(negSeg.map(p => ({ type: 'segment', from: [p[0], 0], to: [p[0], p[1]], color: fade(C2, 45), width: 3 })),
          [{ type: 'line', data: ph, color: C4, width: 2.4 }, { type: 'points', data: [[T, mktF(T) - R.fwd(a, b, s, x0, T)]], color: C4, r: 6 }]),
        tooltip: p => `t = ${n2(p[0])}: ${p3(p[1])}` });
      const fxT = R.fwd(a, b, s, x0, T), fmT = mktF(T), phT = fmT - fxT, pneg = phT < 0 ? R.cdf(a, b, s, x0, T, -phT) : 0, minph = Math.min(...ph.map(p => p[1]));
      const m = R.mean(a, b, x0, T);
      f.out.innerHTML = `<span>f^M = <b>${p2(fmT)}</b></span><span>f^x = <b>${p3(fxT)}</b></span><span>φ(${n2(T)}) = <b>${p3(phT)}</b></span><span>min φ = <b>${p3(minph)}</b></span><span>P(r(${n2(T)}) < 0) = <b>${p2(pneg)}</b></span>`;
      explain(f.calc, null, [
        ['A CIR-folyamat saját határidős kamata a log-kötvényár deriváltja (itt numerikusan, a zárt A, B képletből):', String.raw`f^x(0,${F(T, 2)}) = -\frac{\partial}{\partial T}\Big(\ln A(T) - B(T)\,x_0\Big)\Big|_{T = ${F(T, 2)}} = ${pTex(fxT, 3)}`],
        ['Összevetés a folyamat várható értékével: a különbség a konvexitás (CIR-ben ez is függ x₀-tól).', String.raw`m(${F(T, 2)}) = ${pTex(m, 3)}, \qquad m - f^x = ${F((m - fxT) * 1e4, 2)}\text{ bp}`],
        ['Az eltolás, amely a piaci görbét pontosan visszaadja:', String.raw`\varphi(${F(T, 2)}) = f^M - f^x = ${pTex(fmT, 2)} - ${pTex(fxT, 3)} = ${pTex(phT, 3)}`],
        [phT < 0 ? `Mivel φ < 0, a kamat negatív, ha x(t) < ${p3(-phT)}. Ennek esélye a nem centrális χ²-eloszlásfüggvényből:` : 'Mivel φ ≥ 0 ebben az időpontban, r = x + φ > 0 biztosan (x nem negatív). Ha φ máshol negatív, ott a negatív kamat esélye pozitív.', phT < 0 ? String.raw`P^*\big(x(${F(T, 2)}) \lt ${pTex(-phT, 3)}\big) = ${pTex(pneg, 2)}` : String.raw`r(${F(T, 2)}) = x(${F(T, 2)}) + ${pTex(phT, 3)} \gt 0`],
      ]);
    }
    upd();
  }

  KT.topics['kamat/cir'] = {
    glossary: {
      defs: {
        al: ['α', 'A sodrás konstans tagja; α/β a hosszú távú átlag.'], be: ['β', 'Visszahúzási sebesség.'], sig: ['σ', 'Volatilitás-paraméter; a kamat abszolút volatilitása σ√r.'], r: ['r(t)', 'Rövid kamat.'], W: ['W*', 'Wiener-folyamat a P* mérték alatt.'],
        B: ['B(τ)', 'A log-kötvényár érzékenysége a rövid kamatra (Riccati-megoldás).'], A: ['A(τ)', 'A kötvényár szorzótényezője.'], p: ['p(t, T)', 'Zérókupon-kötvény ára.'], tau: ['τ', 'Hátralévő futamidő: T − t.'], gam: ['γ', '√(β² + 2σ²): a Riccati-egyenlet megoldásának segédmennyisége.'],
        nu: ['ν', '2α/σ²: Feller-arány, a stacionárius gamma-eloszlás alakparamétere.'], kap: ['κ', '2β/(σ²(1 − e^{−βt})): a nem centrális χ²-eloszlás skálázója.'], eta: ['η', 'Nemcentralitási paraméter: 2κ r₀ e^{−βt}.'], om: ['ω', '2β/σ²: a stacionárius gamma-eloszlás rátaparamétere.'],
        m: ['m(t)', 'A rövid kamat feltételes várható értéke.'], v: ['v(t)', 'A rövid kamat feltételes szórásnégyzete.'], yinf: ['y∞', 'Hosszú lejáratú hozam: 2α/(β + γ).'], fM: ['f^M', 'Piaci határidős görbe.'], fx: ['f^x', 'A CIR-folyamat saját határidős görbéje.'],
        phi: ['φ(t)', 'Determinisztikus eltolás (CIR++).'], x: ['x', 'A √r transzformált (4. rész) vagy az eltolás nélküli CIR-folyamat (5. rész).'], lam: ['λ', 'Csődintenzitás: a csőd pillanatnyi valószínűsége időegységenként.'], Q: ['Q(T)', 'Túlélési valószínűség T-ig.'], Rr: ['R', 'Megtérülési ráta (recovery) csődkor.'],
        Gam: ['Γ', 'Gamma-függvény.'], E: ['𝔼', 'Várható érték.'], Pst: ['P*', 'Kockázatsemleges mérték.'], del: ['δ', 'A négyzetes Bessel-folyamat dimenziója: 4α/σ².'],
      },
      symbols: [
        [String.raw`\\alpha(?![A-Za-z_])`, 'al'], [String.raw`\\beta(?![A-Za-z_])`, 'be'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])r(?:\((?:t|s)\)|_0)`, 'r'], [String.raw`W\^\{?\*\}?`, 'W'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:\\tau|T|t)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])A\((?:\\tau|T)\)`, 'A'], [String.raw`(?<![A-Za-z\\{_])p\((?:t|0),\s*T\)`, 'p'], [String.raw`\\tau(?![A-Za-z_])`, 'tau'], [String.raw`\\gamma(?![A-Za-z_])`, 'gam'],
        [String.raw`\\nu(?![A-Za-z_])`, 'nu'], [String.raw`\\kappa(?![A-Za-z_])`, 'kap'], [String.raw`\\eta(?![A-Za-z_])`, 'eta'], [String.raw`\\omega(?![A-Za-z_])`, 'om'],
        [String.raw`(?<![A-Za-z\\{_])m\(t\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])v\(t\)`, 'v'], [String.raw`y_\\infty`, 'yinf'], [String.raw`f\^M(?:\(0,t\))?`, 'fM'], [String.raw`f\^x(?:\(0,t\))?`, 'fx'], [String.raw`\\varphi(?:\(t\))?`, 'phi'],
        [String.raw`\\lambda(?:_0)?(?![A-Za-z_])`, 'lam'], [String.raw`(?<![A-Za-z\\{_])Q\((?:T|t_i|t_\{i-1\})\)`, 'Q'], [String.raw`\\Gamma(?![A-Za-z_])`, 'Gam'], [String.raw`\\mathbb\{E\}(?:\^\{?\*\}?)?`, 'E'], [String.raw`P\^\{?\*\}?`, 'Pst'], [String.raw`\\delta(?![A-Za-z_])`, 'del'],
      ],
      terms: [
        ['szintfüggő volatilitás', 'Szintfüggő volatilitás', 'A kamat ingadozása a kamatszinttel nő: CIR-ben σ√r.'], ['négyzetgyök-diffúzió', 'Négyzetgyök-diffúzió', 'Olyan diffúzió, amelynek szórásnégyzete a szintjével arányos.'], ['Feller-feltétel', 'Feller-feltétel', '2α ≥ σ²: ekkor a CIR-kamat sosem éri el a 0-t.'],
        ['nem centrális χ²', 'Nem centrális χ²-eloszlás', 'Eltolt normálisok négyzetösszegének eloszlása; a CIR-kamat feltételes eloszlása (skálázva).'], ['Riccati', 'Riccati-egyenlet', 'Négyzetes tagot tartalmazó közönséges differenciálegyenlet; a CIR B(τ) függvényét adja.'], ['gamma-eloszlás', 'Gamma-eloszlás', 'Pozitív, jobbra ferde eloszlás; a CIR-kamat stacionárius eloszlása.'],
        ['affin', 'Affin modell', 'A log-kötvényár a rövid kamat lineáris függvénye.'], ['CIR++', 'CIR++', 'Determinisztikusan eltolt CIR-modell (r = x + φ), amely a mai görbét pontosan visszaadja.'], ['csődintenzitás', 'Csődintenzitás', 'A csőd pillanatnyi valószínűsége időegységenként.'],
        ['túlélési valószínűség', 'Túlélési valószínűség', 'Annak valószínűsége, hogy T-ig nincs csőd: 𝔼[e^{−∫λ}].'], ['megtérülési ráta', 'Megtérülési ráta (recovery)', 'A névérték csődkor visszakapott része; aukción állapítják meg.'], ['Bessel', 'Négyzetes Bessel-folyamat', 'A δ dimenziós Brown-mozgás origótól mért távolságának négyzete.'],
        ['ISDA', 'ISDA', 'International Swaps and Derivatives Association: a származékos keretszerződések szabványát adja.'], ['upfront', 'Upfront', 'Egyszeri azonnali kifizetés, amely a szabványos és a méltányos díj különbségét egyenlíti ki.'], ['IMM-nap', 'IMM-napok', 'Szabványos negyedéves fordulónapok (márc., jún., szept., dec. 20.).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizPaths(c.querySelector('#viz-paths')); vizFeller(c.querySelector('#viz-feller')); vizYield(c.querySelector('#viz-yield')); vizCirpp(c.querySelector('#viz-cirpp'));
      wireJumps(c);
    },
  };
})();
