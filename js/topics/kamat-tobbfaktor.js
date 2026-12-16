/* Kamatlábmodellek · 4. fejezet: többfaktoros modellek. A tárgy 10. előadásának anyaga (többdimenziós CIR, Duffie–Kan,
   a függetlenségi lemma és bizonyítása, görbeillesztés φ(T) = f(0,T) − f_x − f_y, Ahn–Dittmar–Gallant kvadratikus
   Gauss-modell, mátrix-Riccati-egyenlet és megoldása D = GH⁻¹ linearizálással), kiegészítve a hozamgörbe tényezős
   szerkezetével (szint, meredekség), a kétfaktoros Gauss-modellel és a CMS-spread opcióval. A kifejtés, a példák és az ábrák sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';

  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- kétfaktoros Gauss-modell: r = x + y + φ, dx = −θx x dt + σx dW1, dy = −θy y dt + σy dW2, dW1 dW2 = ρ dt ----------
  const L = (th, T) => (1 - Math.exp(-th * T)) / (th * T); // hozam-terhelés B(T)/T
  function g2(p) {
    const Lx = T => L(p.tx, T) * p.sx, Ly = T => L(p.ty, T) * p.sy;
    const cov = (a, b) => Lx(a) * Lx(b) + Ly(a) * Ly(b) + p.rho * (Lx(a) * Ly(b) + Ly(a) * Lx(b));
    return { Lx, Ly, cov, vol: T => Math.sqrt(cov(T, T)), corr: (a, b) => cov(a, b) / Math.sqrt(cov(a, a) * cov(b, b)) };
  }
  const spreadVol = (m, a, b) => Math.sqrt(Math.max(0, m.cov(a, a) + m.cov(b, b) - 2 * m.cov(a, b)));
  const G0 = { tx: 0.8, ty: 0.05, sx: 0.015, sy: 0.01, rho: -0.7 };
  const SPR = (() => { const m = g2(G0), sv = spreadVol(m, 10, 2); return { sv, atm: sv / Math.sqrt(2 * Math.PI) }; })();

  // ---------- CIR-faktor (a tárgy jelölése: dx = (α − βx)dt + σ√x dW) ----------
  const R = {
    g: (b, s) => Math.sqrt(b * b + 2 * s * s),
    B: (b, s, t) => { const g = R.g(b, s), e = Math.exp(g * t) - 1; return 2 * e / ((g + b) * e + 2 * g); },
    lnA: (a, b, s, t) => { const g = R.g(b, s), e = Math.exp(g * t) - 1; return 2 * a / (s * s) * (Math.log(2 * g) + (b + g) * t / 2 - Math.log((g + b) * e + 2 * g)); },
    lnP: (a, b, s, x, t) => R.lnA(a, b, s, t) - R.B(b, s, t) * x,
    fwd: (a, b, s, x, t) => { const h = 1e-4; return t < h ? x : (R.lnP(a, b, s, x, t - h) - R.lnP(a, b, s, x, t + h)) / (2 * h); },
  };
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100), DT = 0.5;
  const mktF = t => FWD[Math.min(FWD.length - 1, Math.floor(t / DT + 1e-9))];
  function mktLnP(t) { let s = 0; for (let i = 0; i < FWD.length; i++) { const a = i * DT; if (t <= a) break; s += FWD[i] * (Math.min(t, a + DT) - a); } return -s; }

  // ---------- kvadratikus Gauss (egy dimenzió): dx = θ(μ − x)dt + σ dW, r = d·x² ----------
  function quadClosedD(th, s, d, tau) { const w = Math.sqrt(th * th + 2 * s * s * d), sh = Math.sinh(w * tau), ch = Math.cosh(w * tau); return -d * sh / (w * ch + th * sh); }
  function quadRK(th, s, d, mu, T, n) { // (D, C, A) a τ = T − t változóban
    const k = th * mu, rhs = ([D, C]) => [-2 * th * D + 2 * s * s * D * D - d, 2 * D * k - th * C + 2 * s * s * D * C, C * k + s * s * D + 0.5 * s * s * C * C];
    let y = [0, 0, 0]; const h = T / n, out = [[0, ...y]];
    for (let i = 0; i < n; i++) { const k1 = rhs(y), k2 = rhs(y.map((v, j) => v + h / 2 * k1[j])), k3 = rhs(y.map((v, j) => v + h / 2 * k2[j])), k4 = rhs(y.map((v, j) => v + h * k3[j])); y = y.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); out.push([(i + 1) * h, ...y]); }
    return out;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    cms: { w: 920, h: 290, aria: 'CMS-spread opció: ügyfél, bank és a fedezés',
      nodes: { K: party(140, 75, 'Ügyfél', 'nyugdíjpénztár, meredekségre fogad', 'cp', 240), B: party(620, 75, 'Bank (strukturáló desk)', 'eladja az opciót', 'me', 250), M: party(620, 230, 'Bankközi piac', 'swaptionök, CMS-swapok', 'mkt', 230) },
      edges: [{ from: 'K', to: 'B', label: 'opciós díj ma', color: 'c2', lane: -1 }, { from: 'B', to: 'K', label: 'évente max(S10 − S2 − K, 0)·N', color: 'c3', lane: -1 },
        { from: 'B', to: 'M', label: 'fedezés: vega, korreláció', color: 'muted', dash: '4 4' }],
      caption: `Egy CMS-spread opció: évente a 10 és a 2 éves swapráta különbségének (S10 − S2) a K kötési szint fölötti részét fizeti. Értéke a különbség volatilitásán múlik, az pedig a két ráta korrelációján. Egyfaktoros modellben a korreláció 1, a különbség alig mozog, az opció majdnem ingyen van; az ábra alatti kétfaktoros modell alapparamétereivel a különbség volatilitása ${n1(SPR.sv * 1e4)} bp évente, egy egyéves, pénzen lévő (ATM) opció ára a Bachelier-képlettel ${n1(SPR.atm * 1e4)} bp a névértékre.` },
    cmscf: { type: 'cf', n: 5, w: 900, rowH: 110, left: 210, right: 60, ticks: ['0', '1', '2', '3', '4', '5'],
      rows: [{ name: 'Díj (fizeti)', sub: 'egyszer, a kötéskor', flows: [{ t: 0, v: -3, text: 'opciós díj', color: 'c2' }] },
        { name: 'Kifizetés (kapja)', sub: 'max(S10 − S2 − K, 0)·N', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: 2, text: t === 1 ? 'ha S10 − S2 > K' : '?', color: 'c3' })) }],
      caption: 'Az ügyfél szemszögéből: ma egyszer fizet, utána öt éven át minden évfordulón kap, ha a hozamgörbe 2 és 10 év közötti szakasza meredekebb, mint K. A kifizetések nagysága ma ismeretlen (a kérdőjelek); a görbe meredekségének eloszlása határozza meg az értéküket, ezért kell legalább kéttényezős modell.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Kamatlábmodellek · 4. fejezet</p>
  <h1>Többfaktoros kamatlábmodellek</h1>
  <p class="hero-lead">Az egyfaktoros modellekben minden lejárat kamata ugyanarra a véletlen lökésre mozdul, ezért a hozamgörbe csak párhuzamosan tolódhat és kissé hajolhat. A valódi görbe szintje, meredeksége és görbülete egymástól részben függetlenül mozog. Több tényezővel ez megfogható, és ha a tényezők affin vagy kvadratikus szerkezetűek, az árazás továbbra is (mátrix-) Riccati-egyenletekre vezet. A tárgy 10. előadásának anyaga: többdimenziós CIR, a függetlenségi lemma, görbeillesztés és a kvadratikus Gauss-modell.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{r(t) = x(t) + y(t) + \varphi(t)} \qquad \htmlClass{c-prem}{p(t,T) = e^{-\int_t^T\varphi(s)ds}\;p_x(t,T)\;p_y(t,T)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>két független tényező és egy determinisztikus eltolás</span><span><i class="c-prem-bg"></i>függetlenség esetén a kötvényár szorzattá bomlik</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-miert"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 44 C 40 36, 70 30, 112 26" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 52 C 40 34, 70 22, 112 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 36 C 40 38, 70 38, 112 38" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Miért több tényező?</b><span>szint, meredekség</span></a></li>
    <li><a href="#c-cir2"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 30 30, 50 46, 70 36 S 100 30, 112 34" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 52 C 30 50, 50 54, 70 50 S 100 48, 112 50" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>2. Kétfaktoros CIR</b><span>függetlenség, illesztés</span></a></li>
    <li><a href="#c-dk"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="40" height="36" rx="4" stroke="currentColor" fill="none" opacity=".6"/><rect x="66" y="14" width="40" height="36" rx="4" stroke="var(--hero-accent)" fill="none" stroke-width="2"/></svg><b>3. Affin modellek</b><span>Duffie–Kan</span></a></li>
    <li><a href="#c-quad"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 14 C 40 60, 80 60, 106 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Kvadratikus Gauss</b><span>mátrix-Riccati</span></a></li>
    <li><a href="#c-cms"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 L50 50 L110 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>5. CMS-spread opció</b><span>korreláció ára</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-miert">Miért több tényező?</a><a href="#c-cir2">Kétfaktoros CIR</a><a href="#c-dk">Duffie–Kan</a><a href="#c-quad">Kvadratikus Gauss</a><a href="#c-cms">CMS-spread</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. Az egyfaktoros építőkövek: <a href="#/kamat/vasicek">Vasicek (2. fejezet)</a> és <a href="#/kamat/cir">CIR (3. fejezet)</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Tényező (faktor)</b><i>factor</i><p>Egy nem megfigyelt véletlen állapotváltozó (például $x(t)$), amelynek az értékéből a teljes hozamgörbe kiszámolható. Egyfaktoros modellben ez maga a rövid kamat; többfaktorosban a rövid kamat a tényezők függvénye.</p></div>
  <div><b>Szint, meredekség, görbület</b><i>level, slope, curvature</i><p>Litterman és Scheinkman (1991) főkomponens-elemzése szerint a hozamgörbe napi változásainak kb. 90%-a párhuzamos eltolódás (szint), 5–8%-a a görbe dőlésének változása (meredekség), a maradék nagy része görbülés. Ezért kell 2–3 tényező.</p></div>
  <div><b>Főkomponens-elemzés</b><i>PCA</i><p>Statisztikai módszer, amely korrelált változók (itt különböző lejáratú hozamok) együttmozgását néhány egymással korrelálatlan irányra bontja, a magyarázott szórás sorrendjében.</p></div>
  <div><b>Terhelés (faktorsúly)</b><i>loading</i><p>Mennyivel mozdul a T lejáratú hozam, ha a tényező egy egységgel nő. Affin modellben $B_i(T)/T$. Lassan visszahúzó tényező minden lejáratot egyformán mozgat (szint), gyorsan visszahúzó főleg a rövid végét (meredekség).</p></div>
  <div><b>Független tényezők</b><i>independent factors</i><p>Ha a tényezőket hajtó Wiener-folyamatok függetlenek, a tényezők is azok; a várható értékek szorzattá bomlanak, így a kötvényár az egyes tényezők kötvényárainak szorzata.</p></div>
  <div><b>σ-algebra, generált σ-algebra</b><i>σ(F, G)</i><p>Az információ matematikai leírása: azon események halmaza, amelyekről tudjuk, bekövetkeztek-e. $\sigma(\mathcal{F}, \mathcal{G})$ a legkisebb σ-algebra, amely mindkettőt tartalmazza, vagyis mindkét információforrás együtt.</p></div>
  <div><b>Affin tényezőmodell</b><i>affine term structure model</i><p>A sodrás és a szórásnégyzet-mátrix a tényezők lineáris függvénye. Duffie és Kan (1996) megmutatta, hogy pontosan ekkor lesz a log-kötvényár a tényezők lineáris függvénye.</p></div>
  <div><b>Kvadratikus Gauss-modell</b><i>quadratic Gaussian model</i><p>A tényezők Gauss-folyamatok (normálisak), a rövid kamat a tényezők másodfokú függvénye. Így a kamat nemnegatív lehet Feller-feltétel nélkül, és a kötvényár mégis zárt alakú.</p></div>
  <div><b>Mátrix-Riccati-egyenlet</b><i>matrix Riccati ODE</i><p>$D' = DA + A^\top D + DBD + Q$ típusú egyenlet egy D mátrixra. A $D = GH^{-1}$ helyettesítés lineáris egyenletrendszerre vezeti vissza, ami mátrixexponenssel megoldható.</p></div>
  <div><b>CMS-ráta, CMS-spread</b><i>constant maturity swap</i><p>A CMS-ráta egy adott futamidejű (például 10 éves) par swapráta, ahogy az egyes fixálási napokon a piacon áll. A CMS-spread két ilyen ráta különbsége, például 10 éves mínusz 2 éves: a hozamgörbe meredekségének mérőszáma.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Robert Litterman és José Scheinkman 1991-ben a Goldman Sachsnál publikálták, hogy az amerikai állampapír-hozamok változásait három főkomponens írja le. Francis Longstaff és Eduardo Schwartz 1992-ben két tényezős egyensúlyi modellt adott (a rövid kamat és a volatilitása), Darrell Duffie és Rui Kan 1996-ban pedig az affin tényezőmodellek általános elméletét. Qiang Dai és Kenneth Singleton (2000) osztályozta, hogy melyik affin modell „megengedett”, vagyis mikor marad pozitív a szórásnégyzet. Dong-Hyun Ahn, Robert Dittmar és Ronald Gallant 2002-ben vezette be a kvadratikus Gauss-modellt, amely a pozitivitást egy négyzetre emeléssel oldja meg. A gyakorlatban a kétfaktoros Gauss-modell (Brigo–Mercurio „G2++”) a legelterjedtebb: egyszerű, zárt képletű, és a swaptionök mellett a korrelációra érzékeny termékek is árazhatók vele.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Egy tényező: tökéletes korreláció</strong><p>Egyfaktoros modellben a 2 és a 10 éves hozam változásainak korrelációja 1. A valóságban ez 0,7–0,9, és ez a különbség a görbe meredekségére szóló termékek teljes értéke.</p></div>
  <div class="tile t2"><strong>Függetlenség: szorzat</strong><p>Ha $r = x + y + \varphi$ és x, y független, akkor $\mathbb{E}[e^{-\int(x + y)}] = \mathbb{E}[e^{-\int x}]\cdot\mathbb{E}[e^{-\int y}]$. Az egyfaktoros képletek változatlanul használhatók.</p></div>
  <div class="tile t3"><strong>Riccati marad, csak mátrixban</strong><p>Az exponenciális ansatz a hozamgörbe-egyenletet közönséges differenciálegyenletekre bontja. Kvadratikus modellben a négyzetes tag mátrix-Riccati-egyenletet ad, amelyet egy lineáris rendszer old meg.</p></div>
</div>

<h3>A modellek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A tényezők Markov-folyamatok, és a kamat ezek determinisztikus függvénye.</b> Ettől lesz az ár a tényezők mai értékének függvénye, és ettől írható fel parabolikus parciális differenciálegyenlet. Ha a tényezők pályafüggők lennének, az állapotteret ki kellene bővíteni.</p>
<p><b>2. A tényezők függetlenek (a többdimenziós CIR-modellben).</b> A $W_x$ és $W_y$ függetlenségéből jön, hogy x és y független; ettől bomlik a kötvényár szorzattá. CIR-tényezők között korrelációt nem lehet egyszerűen bevinni, mert a gyökös volatilitás miatt a modell nem maradna affin; a Gauss-tényezők (G2++) ezt megengedik.</p>
<p><b>3. A sodrás és a szórásnégyzet affin (Duffie–Kan).</b> Ha teljesül, az exponenciális-affin ansatz pontos, és A, B közönséges differenciálegyenletekből jön. A gyök alatti kifejezésnek ($\gamma x + \delta y + \varepsilon$) a teljes állapottéren nemnegatívnak kell maradnia, különben a modell nincs jól definiálva.</p>
<p><b>4. A kvadratikus modellben a tényezők Gauss-folyamatok.</b> A lineáris sodrás és az állandó Σ miatt x normális, és az $e^{A + C^\top x + x^\top Dx}$ alak pontos. A d(t) mátrix pozitív definit; ettől nemnegatív a kamat (ha a lineáris tag és φ megfelelő).</p>
<p><b>5. φ(t) determinisztikus.</b> Így a mai görbe pontosan illeszthető, és az ár a tényezők zárt képletével marad kifejezhető. A tényezők paramétereit a görbe alakja helyett a volatilitás- és korrelációs termékekhez (swaptionök, spread opciók) kalibráljuk.</p>
</div>
</section>

<section class="sec" id="c-miert">
<h2><span class="num">1</span>Miért kell több tényező? Szint és meredekség</h2>
<p>Vegyünk két Gauss-tényezőt: egy lassan visszahúzót (y, kis $\theta_y$) és egy gyorsan visszahúzót (x, nagy $\theta_x$), korrelációval. A T éves hozam változása $dy(T) = \frac{B_x(T)}{T}\sigma_x dW_1 + \frac{B_y(T)}{T}\sigma_y dW_2$. A lassú tényező terhelése szinte minden lejáraton 1 körüli: párhuzamos eltolás. A gyors tényező csak a rövid lejáratokat mozgatja: ez változtatja a görbe meredekségét. A két terhelés aránya lejáratonként más, ezért a hozamok korrelációja 1-nél kisebb.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Terhelések</span>$$\frac{B_i(T)}{T} = \frac{1 - e^{-\theta_iT}}{\theta_iT}, \quad i = x, y$$<p>Kis θ: ≈ 1 minden T-re. Nagy θ: gyorsan lecseng.</p></div>
  <div class="fcard"><span class="flabel">Hozamok kovarianciája</span>$$\mathrm{Cov}(T_1,T_2) = L_xL_x'\sigma_x^2 + L_yL_y'\sigma_y^2 + \rho\sigma_x\sigma_y(L_xL_y' + L_yL_x')$$<p>$L_i = B_i(T_1)/T_1$, $L_i' = B_i(T_2)/T_2$.</p></div>
  <div class="fcard"><span class="flabel">A különbség (spread) szórása</span>$$\sigma_{10-2}^2 = \sigma_{10}^2 + \sigma_2^2 - 2\,\mathrm{Cov}(2,10)$$<p>Egy faktornál majdnem 0; két faktornál jelentős.</p></div>
</div>
<div class="viz" id="viz-factors"></div>
</section>

<section class="sec" id="c-cir2">
<h2><span class="num">2</span>Többdimenziós CIR-modell és a függetlenségi lemma</h2>
<p>A 10. előadás modellje: két független CIR-tényező és egy determinisztikus eltolás.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A modell</span>$$\begin{aligned}dx &= (\alpha_x - \beta_xx)\,dt + \sigma_x\sqrt{x}\,dW_x^*\\ dy &= (\alpha_y - \beta_yy)\,dt + \sigma_y\sqrt{y}\,dW_y^*\\ r &= x + y + \varphi(t)\end{aligned}$$<p>$W_x^*$ és $W_y^*$ független, ezért x és y is az.</p></div>
  <div class="fcard"><span class="flabel">A kötvényár szorzattá bomlik</span>$$p(t,T) = e^{-\int_t^T\varphi}\,\underbrace{\mathbb{E}^*\big[e^{-\int_t^Tx}\,\big|\,\mathcal{F}^x_t\big]}_{p_x(t,T)}\,\underbrace{\mathbb{E}^*\big[e^{-\int_t^Ty}\,\big|\,\mathcal{F}^y_t\big]}_{p_y(t,T)}$$<p>$p_x$, $p_y$ az egyfaktoros CIR-képletek (3. fejezet).</p></div>
  <div class="fcard"><span class="flabel">Görbeillesztés</span>$$\varphi(T) = f^M(0,T) - f_x(0,T) - f_y(0,T)$$<p>Mivel $f = -\partial_T\ln p$, és a log-ár összeg: az eltolás a piaci és a két tényező határidős görbéjének különbsége.</p></div>
</div>
<details class="derive" open><summary>A függetlenségi lemma és bizonyítása (10. előadás)</summary>
<p><b>Állítás.</b> Legyen $(\xi, \mathcal{F})$ független $(\eta, \mathcal{G})$-től, vagyis a ξ és $\mathcal{F}$ által generált σ-algebra független az η és $\mathcal{G}$ által generálttól, és legyenek ξ, η integrálhatók. Ekkor</p>
$$\mathbb{E}\big(\xi\eta\,\big|\,\sigma(\mathcal{F},\mathcal{G})\big) = \mathbb{E}(\xi\,|\,\mathcal{F})\,\mathbb{E}(\eta\,|\,\mathcal{G})$$
<p><b>Bizonyítás, 1. lépés: mit kell belátni.</b> A jobb oldal $\sigma(\mathcal{F},\mathcal{G})$-mérhető (két mérhető függvény szorzata). A feltételes várható érték definíciója szerint azt kell igazolni, hogy minden $A \in \sigma(\mathcal{F},\mathcal{G})$ eseményre $\int_A\xi\eta\,dP = \int_A\mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})\,dP$.</p>
<p><b>2. lépés: „téglalapok”.</b> Először $A = B\cap C$ alakú eseményekre, ahol $B \in \mathcal{F}$, $C \in \mathcal{G}$. Ekkor $\chi_A = \chi_B\chi_C$, és a függetlenség miatt a várható érték szorzattá bomlik:</p>
$$\int_{B\cap C}\xi\eta\,dP = \mathbb{E}(\chi_B\xi\cdot\chi_C\eta) = \mathbb{E}(\chi_B\xi)\,\mathbb{E}(\chi_C\eta) = \mathbb{E}\big(\chi_B\mathbb{E}(\xi|\mathcal{F})\big)\,\mathbb{E}\big(\chi_C\mathbb{E}(\eta|\mathcal{G})\big) = \int_{B\cap C}\mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})\,dP$$
<p>A harmadik egyenlőség a feltételes várható érték definíciója ($B \in \mathcal{F}$, $C \in \mathcal{G}$), az utolsó pedig megint a függetlenség, mert $\mathbb{E}(\xi|\mathcal{F})$ $\mathcal{F}$-mérhető, $\mathbb{E}(\eta|\mathcal{G})$ pedig $\mathcal{G}$-mérhető.</p>
<p><b>3. lépés: diszjunkt uniók.</b> Ha $A = \bigcup_{i=1}^n(B_i\cap C_i)$, ahol $C_1, \dots, C_n$ diszjunktak és $\mathcal{G}$-beliek, $B_i \in \mathcal{F}$, akkor az integrál additivitása miatt az egyenlőség A-ra is teljesül. Az ilyen A-k $\mathcal{C}$ családja zárt a komplementerre és a véges metszetre (a metszet $\bigcup_{i,j}(B_i\cap B_j')\cap(C_i\cap C_j')$ alakú), tehát algebra.</p>
<p><b>4. lépés: kiterjesztés.</b> Mindkét oldal, $A \mapsto \int_A\xi\eta\,dP$ és $A \mapsto \int_A\mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})dP$, (előjeles) mérték, és ezek az algebrán egyeznek. A mértékkiterjesztés egyértelműsége (Carathéodory, illetve monoton osztály tétel) szerint az algebra által generált σ-algebrán, $\sigma(\mathcal{F},\mathcal{G})$-n is egyeznek. ∎</p>
<p><b>Alkalmazás.</b> $\xi = e^{-\int_t^Tx}$, $\eta = e^{-\int_t^Ty}$, $\mathcal{F} = \mathcal{F}^x_t$, $\mathcal{G} = \mathcal{F}^y_t$. A lemma szerint a két tényező együttes információja mellett a diszkontfaktor várható értéke $p_x(t,T)\,p_y(t,T)$.</p>
</details>
<div class="viz" id="viz-cir2"></div>
</section>

<section class="sec" id="c-dk">
<h2><span class="num">3</span>Általános affin modellek: Duffie–Kan</h2>
<p>A függetlenség kényelmes, de erős feltétel. Duffie és Kan azt kérdezte: milyen dinamikánál marad a log-kötvényár a tényezők lineáris függvénye? A válasz: ha a sodrás affin, és a diffúziós mátrix elemeinek négyzete is affin a tényezőkben. A 10. előadás példája egy kétfaktoros modell, amelyben a közös volatilitás mindkét tényezőtől függ:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Duffie–Kan-típusú volatilitás</span>$$dx = (\alpha_x - \beta_xx)dt + \sqrt{\gamma x + \delta y + \varepsilon}\;dW_x^*$$<p>A gyök alatt a tényezők affin kombinációja áll; csak ott értelmes, ahol ez nemnegatív.</p></div>
  <div class="fcard"><span class="flabel">Exponenciális-affin ár</span>$$p(t,T) = e^{A(\tau) - B_x(\tau)x - B_y(\tau)y}$$<p>A hozamgörbe-egyenletbe helyettesítve az x és y együtthatói külön-külön eltűnnek.</p></div>
  <div class="fcard"><span class="flabel">Riccati-rendszer</span>$$B_i' = \frac{\partial r}{\partial x_i} - \sum_j\beta_{ji}B_j - \frac{1}{2}\sum_{j,k}B_jB_k\,\frac{\partial(\Sigma\Sigma^\top)_{jk}}{\partial x_i}$$<p>Csatolt Riccati-egyenletek; általában numerikusan (Runge–Kutta) oldjuk meg.</p></div>
</div>
<p>Miért pont affin? A hozamgörbe-egyenlet $\frac{1}{2}\mathrm{tr}(\Sigma\Sigma^\top\nabla^2F)$ tagja az $F = e^{A - B^\top x}$ ansatz mellett $\frac{1}{2}B^\top\Sigma\Sigma^\top B\cdot F$. Ha $\Sigma\Sigma^\top$ x-ben affin, ez a tag is affin x-ben, és az együtthatók összevetése után közönséges differenciálegyenletek maradnak. Ha $\Sigma\Sigma^\top$ x-ben például négyzetes lenne, $x^2$-es tagok jelennének meg, amelyeket a lineáris $B^\top x$ nem tud kioltani: az ansatz megbukik. A Vasicek- (Σ állandó) és a CIR-modell (Σ² ∝ x) az affin osztály két legegyszerűbb tagja.</p>
</section>

<section class="sec" id="c-quad">
<h2><span class="num">4</span>A kvadratikus Gauss-modell (Ahn–Dittmar–Gallant)</h2>
<p>Másik út a pozitív kamathoz: a tényezők Gauss-folyamatok, de a kamat a tényezők másodfokú függvénye. Az n-dimenziós x tényező lineáris sodrású ($\Theta$ mátrix), állandó Σ diffúziós mátrixszal; a kamat $r = c(t)^\top x + x^\top d(t)x + \varphi(t)$, ahol $d(t)$ pozitív definit. Egy dimenzióban, $c = 0$, $\varphi = 0$ mellett $r = d\,x^2 \ge 0$ mindig.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Dinamika és kamat</span>$$dx = \big(k(t) - \Theta(t)x\big)dt + \Sigma\,dW^*, \qquad r = c^\top x + x^\top dx + \varphi$$<p>x feltételes eloszlása normális, várható értéke és kovarianciája zárt alakú.</p></div>
  <div class="fcard"><span class="flabel">Ansatz</span>$$V(x,t,T) = \exp\big\{A(t) + C(t)^\top x + x^\top D(t)x\big\}$$<p>A, C, D: skalár, vektor, szimmetrikus mátrix; $A(T) = 0$, $C(T) = 0$, $D(T) = 0$.</p></div>
  <div class="fcard"><span class="flabel">A három egyenlet</span>$$\begin{aligned}D_t - D\Theta - \Theta^\top D + 2D\Sigma\Sigma^\top D - d &= 0\\ C_t - \Theta^\top C + 2Dk + 2D\Sigma\Sigma^\top C - c &= 0\\ A_t + C^\top k + \tfrac{1}{2}\mathrm{tr}\big(\Sigma\Sigma^\top(2D + CC^\top)\big) - \varphi &= 0\end{aligned}$$<p>D-re mátrix-Riccati, C-re lineáris, A-ra integrálás.</p></div>
</div>
<details class="derive"><summary>Levezetés: a hozamgörbe-egyenlet és az együtthatók összevetése</summary>
<p><b>1. A parciális differenciálegyenlet.</b> $V(x(t),t,T) = \mathbb{E}^*[e^{-\int_t^Tr}|x(t)]$, és $V/B(t)$ (a pénzpiaci számlával osztva) martingál. Az Itô-formula sodrástagja 0, tehát</p>
$$V_t + \nabla_xV^\top(k - \Theta x) + \tfrac{1}{2}\mathrm{tr}\big(\Sigma\Sigma^\top\nabla_x^2V\big) - r\,V = 0, \qquad V(x,T,T) = 1$$
<p><b>2. Deriváltak.</b> D szimmetrikus, ezért $\nabla_xV = (C + 2Dx)V$, $\nabla^2_xV = \big(2D + (C + 2Dx)(C + 2Dx)^\top\big)V$.</p>
<p><b>3. Behelyettesítés és V-vel osztás.</b></p>
$$A_t + C_t^\top x + x^\top D_tx + (C + 2Dx)^\top(k - \Theta x) + \tfrac{1}{2}\mathrm{tr}\big(\Sigma\Sigma^\top(2D + (C + 2Dx)(C + 2Dx)^\top)\big) - c^\top x - x^\top dx - \varphi = 0$$
<p><b>4. Minden x-re 0 kell legyen.</b> Egy másodfokú polinom ($x^\top Qx + \ell^\top x + m$) csak akkor azonosan 0, ha mindhárom rész 0. A négyzetes részben a $2x^\top D\Theta x$ tag csak a szimmetrikus részével számít: $x^\top(D\Theta + \Theta^\top D)x$ (az előadásban: „x Q x alakban csak Q szimmetrikus része számít”, mert $x^\top Ex = 0$ minden x-re, ha E antiszimmetrikus). A $\frac{1}{2}\mathrm{tr}(\Sigma\Sigma^\top 4Dxx^\top D) = 2x^\top D\Sigma\Sigma^\top Dx$ tag adja a négyzetes D-tagot. Így kapjuk a fenti három egyenletet.</p>
</details>
<h3>A mátrix-Riccati-egyenlet megoldása linearizálással</h3>
<p>A D-re vonatkozó egyenlet nemlineáris (DΣΣ<sup>⊤</sup>D), de egy klasszikus trükkel lineárissá tehető. Keressük D-t $D = GH^{-1}$ alakban, ahol G és H mátrixfüggvények. Ha $(G, H)$ egy lineáris rendszert követ,</p>
$$\frac{d}{dt}\begin{pmatrix}G\\ H\end{pmatrix} = \begin{pmatrix}X & Y\\ Z & U\end{pmatrix}\begin{pmatrix}G\\ H\end{pmatrix},$$
<p>akkor a szorzat- és az inverz-deriválás szabálya szerint ($\frac{d}{dt}H^{-1} = -H^{-1}H'H^{-1}$):</p>
$$D' = G'H^{-1} - GH^{-1}H'H^{-1} = (XG + YH)H^{-1} - GH^{-1}(ZG + UH)H^{-1} = XD + Y - DZD - DU.$$
<p>Ez Riccati-alakú. Az együtthatókat összevetve a $D_t = \Theta^\top D + D\Theta - 2D\Sigma\Sigma^\top D + d$ egyenlettel: $X = \Theta^\top$, $Y = d$, $Z = 2\Sigma\Sigma^\top$, $U = -\Theta$, a végfeltétel $G(T) = 0$, $H(T) = I$. A lineáris rendszer megoldása egy $2n \times 2n$-es mátrix exponense (állandó együtthatóknál): $\begin{pmatrix}G\\ H\end{pmatrix}(t) = e^{-M(T - t)}\begin{pmatrix}0\\ I\end{pmatrix}$. Egy dimenzióban ez zárt képletet ad, ugyanazzal a sinh–cosh szerkezettel, mint a CIR-modell B függvénye. Nem véletlen: egy egydimenziós Ornstein–Uhlenbeck-folyamat négyzete CIR-folyamat ($dx = -\theta x\,dt + s\,dW$ esetén $r = x^2$-re $dr = (s^2 - 2\theta r)dt + 2s\sqrt{r}\,dW$, ν = 1/2 Feller-aránnyal).</p>
<div class="viz" id="viz-quad"></div>
</section>

<section class="sec" id="c-cms">
<h2><span class="num">5</span>Ahol a második tényező pénzt ér: a CMS-spread opció</h2>
<p>A legtöbb kamatterméket (swap, cap, európai swaption) egyetlen lejárat vagy egy összefüggő szakasz határoz meg, és egyfaktoros modellel is elfogadhatóan árazható. Vannak azonban termékek, amelyeknek az értéke két ráta különbségén, tehát a korrelációjukon múlik. A legismertebb a CMS-spread opció, és a rá épülő „steepener” kötvény, amely akkor fizet magas kamatot, ha a hozamgörbe meredek.</p>
<div class="deal" data-deal="cms"></div>
<div class="deal" data-deal="cmscf"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kifizetés</span>$$N\cdot\max\big(S_{10}(T_i) - S_2(T_i) - K,\ 0\big)$$<p>$S_{10}$, $S_2$: a $T_i$ napon fixált 10 és 2 éves swapráta.</p></div>
  <div class="fcard"><span class="flabel">Bachelier-közelítés</span>$$\text{ATM ár} \approx D(0,T)\,\frac{\sigma_{10-2}\sqrt{T}}{\sqrt{2\pi}}$$<p>A különbség normális (abszolút) volatilitásával; ezt adja a kétfaktoros modell.</p></div>
</div>
<h3>Hogyan köttetik meg, és hogyan fedezi a bank?</h3>
<ol class="steps">
  <li><span class="who">Értékesítés</span><b>Igény.</b> Egy intézményi befektető (például nyugdíjpénztár) arra számít, hogy a hozamgörbe meredekebb lesz; vagy egy strukturált kötvényt („steepener note”) vesz, amelynek kamata a CMS-spreadhez kötött.</li>
  <li><span class="who">Strukturáló desk</span><b>Árajánlat.</b> A desk kétfaktoros (vagy sztochasztikus volatilitású) modellel árazza: a két CMS-ráta volatilitását a swaption-mátrixból, a korrelációt a piacon jegyzett spread opciókból vagy történeti adatokból kalibrálja.</li>
  <li><span class="who">Jogi keret</span><b>Szerződés.</b> ISDA Master Agreement és egy visszaigazolás (confirmation) rögzíti a névértéket, a fixálási napokat, a CMS-ráták forrását (például ICE Swap Rate) és a kötési szintet; a díjat a kötés után két munkanappal fizetik.</li>
  <li><span class="who">Kockázatkezelés</span><b>Fedezés.</b> A bank a vega kockázatot swaptionökkel fedezi, a deltát swapokkal; a korrelációs kockázat viszont piaci eszközzel nehezen fedezhető, ezért tartalékot képeznek rá és limitálják.</li>
  <li><span class="who">Elszámolás</span><b>Fixálás és kifizetés.</b> Minden évfordulón rögzítik a két swaprátát, és ha a különbség K fölött van, a bank kifizeti $N\cdot(S_{10} - S_2 - K)$-t.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Több tényező csak a görbeillesztéshez kell.</b><p class="ok">✓ A mai görbét egy tényező is pontosan illeszti φ-vel. A többfaktoros modell a görbe jövőbeli mozgásának szerkezetét (korrelációk, meredekség-volatilitás) adja.</p></div>
  <div class="bad"><b>✗ Két CIR-tényező között tetszőleges korreláció adható.</b><p class="ok">✓ A gyökös volatilitás miatt korrelált Wiener-folyamatokkal a modell nem marad affin. A 10. előadás modelljében a tényezők függetlenek; korrelációhoz Gauss-tényezők (G2++) kellenek.</p></div>
  <div class="bad"><b>✗ $\mathbb{E}(\xi\eta|\sigma(\mathcal{F},\mathcal{G})) = \mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})$ mindig igaz.</b><p class="ok">✓ Csak ha $(\xi, \mathcal{F})$ független $(\eta, \mathcal{G})$-től. Nem elég, hogy ξ és η független.</p></div>
  <div class="bad"><b>✗ A kvadratikus modellben $x^\top Qx$-ben Q bármilyen mátrix lehet.</b><p class="ok">✓ Csak Q szimmetrikus része számít; ezért D-t szimmetrikusnak választjuk, és a $2D\Theta$ tagot $D\Theta + \Theta^\top D$-re cseréljük.</p></div>
  <div class="bad"><b>✗ A Riccati-egyenletet csak numerikusan lehet megoldani.</b><p class="ok">✓ Állandó együtthatóknál a $D = GH^{-1}$ linearizálás és a mátrixexponens pontos megoldást ad; egy dimenzióban zárt képletet.</p></div>
  <div class="bad"><b>✗ Az illesztett φ a többfaktoros modellben egyetlen tényező görbéjét kompenzálja.</b><p class="ok">✓ $\varphi = f^M - f_x - f_y$: mindkét tényező határidős görbéjét le kell vonni.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Írd fel a kétdimenziós CIR-modellt és a kötvényárat!</summary>
<div class="ans">$dx = (\alpha_x - \beta_xx)dt + \sigma_x\sqrt{x}dW_x$, $dy$ hasonlóan, független W-kkel, $r = x + y + \varphi$. $p(t,T) = e^{-\int_t^T\varphi}p_x(t,T)p_y(t,T)$, ahol $p_x$, $p_y$ egyfaktoros CIR-árak.</div></details>
<details><summary>Mondd ki és bizonyítsd a függetlenségi lemmát!</summary>
<div class="ans">Ha $(\xi,\mathcal{F})$ független $(\eta,\mathcal{G})$-től: $\mathbb{E}(\xi\eta|\sigma(\mathcal{F},\mathcal{G})) = \mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})$. Bizonyítás: $B\cap C$ alakú halmazokon a függetlenségből, majd diszjunkt uniókra (algebra), végül mértékkiterjesztéssel $\sigma(\mathcal{F},\mathcal{G})$-re.</div></details>
<details><summary>Hogyan illeszted a kétdimenziós CIR-modellt a mai hozamgörbéhez?</summary>
<div class="ans">$f(0,T) = \varphi(T) + f_x(0,T) + f_y(0,T)$, ahol $f = -\partial_T\ln p$. Tehát $\varphi(T) = f(0,T) - f_x(0,T) - f_y(0,T)$.</div></details>
<details><summary>Mi a Duffie–Kan-modell lényege?</summary>
<div class="ans">Ha a sodrás és a $\Sigma\Sigma^\top$ affin a tényezőkben (például $\sqrt{\gamma x + \delta y + \varepsilon}$ volatilitás), akkor a log-kötvényár a tényezők lineáris függvénye, és az együtthatók Riccati-egyenletekből jönnek.</div></details>
<details><summary>Írd fel az Ahn–Dittmar–Gallant-modellt és a D-re vonatkozó egyenletet!</summary>
<div class="ans">$dx = (k - \Theta x)dt + \Sigma dW$, $r = c^\top x + x^\top dx + \varphi$. Ansatz $e^{A + C^\top x + x^\top Dx}$; $D_t - D\Theta - \Theta^\top D + 2D\Sigma\Sigma^\top D - d = 0$, $D(T) = 0$.</div></details>
<details><summary>Hogyan oldod meg a mátrix-Riccati-egyenletet?</summary>
<div class="ans">$D = GH^{-1}$, ahol $(G,H)' = \begin{pmatrix}\Theta^\top & d\\ 2\Sigma\Sigma^\top & -\Theta\end{pmatrix}(G,H)$, $G(T) = 0$, $H(T) = I$. Ekkor $D' = XD + Y - DZD - DU$ éppen a Riccati-egyenlet.</div></details>
<details><summary>Miért kell legalább két tényező egy CMS-spread opció árazásához?</summary>
<div class="ans">Az ára a két swapráta különbségének volatilitásán múlik, ami a korrelációjuktól függ. Egyfaktoros modellben a korreláció 1, a különbség volatilitása majdnem 0, így az opciót nagyon alulárazná.</div></details>
</div>
</section>
`;

  // ---------- 1. Tényezők: terhelések és korrelációk ----------
  function vizFactors(root) {
    const f = frame(root, 'Két Gauss-tényező: terhelések, korreláció, meredekség', 'Bal oldalon az egyes tényezők hozzájárulása a T éves hozam volatilitásához (bázispont/év): a lassú tényező (y, kék) minden lejáratot mozgat, a gyors (x, rózsaszín) főleg a rövid végét. Jobb oldalon a választott referencia-lejáratú hozam korrelációja a többi lejárattal: kétfaktoros modellben 1 alá esik, egyfaktorosban (szaggatott) mindenhol 1.');
    const sTx = slider(f.ctr, { label: 'θx (gyors tényező)', min: 0.2, max: 3, step: 0.05, value: G0.tx, format: n2 }, upd);
    const sTy = slider(f.ctr, { label: 'θy (lassú tényező)', min: 0.005, max: 0.3, step: 0.005, value: G0.ty, format: n3 }, upd);
    const sSx = slider(f.ctr, { label: 'σx', min: 0.002, max: 0.03, step: 0.001, value: G0.sx, format: p1 }, upd);
    const sSy = slider(f.ctr, { label: 'σy', min: 0.002, max: 0.03, step: 0.001, value: G0.sy, format: p1 }, upd);
    const sRho = slider(f.ctr, { label: 'ρ (korreláció)', min: -0.99, max: 0.99, step: 0.01, value: G0.rho, format: n2 }, upd);
    const sRef = slider(f.ctr, { label: 'Referencia-lejárat', min: 1, max: 30, step: 1, value: 2, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const p = { tx: sTx.value, ty: sTy.value, sx: sSx.value, sy: sSy.value, rho: sRho.value }, ref = sRef.value, m = g2(p);
      const lx = [], ly = [], vt = [], cr = []; for (let T = 0.25; T <= 30.001; T += 0.25) { lx.push([T, m.Lx(T) * 1e4]); ly.push([T, m.Ly(T) * 1e4]); vt.push([T, m.vol(T) * 1e4]); cr.push([T, m.corr(ref, T)]); }
      const ymax = Math.max(...lx.map(q => q[1]), ...ly.map(q => q[1]), ...vt.map(q => q[1])) * 1.15;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'lejárat T (év)', format: n0, ticks: 6 }, y: { domain: [0, ymax], label: 'hozamvolatilitás (bp/év)', format: n0 },
        legend: [{ label: 'y: σy·By/T', color: C1 }, { label: 'x: σx·Bx/T', color: C2 }, { label: 'teljes', color: C3 }],
        series: [{ type: 'line', data: vt, color: C3, width: 2.4 }, { type: 'line', data: ly, color: C1, width: 2, dash: '6 4' }, { type: 'line', data: lx, color: C2, width: 2, dash: '6 4' }],
        tooltip: q => `T = ${n2(q[0])}: ${n1(q[1])} bp` });
      const cmin = Math.min(...cr.map(q => q[1]), 0.5);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'lejárat T (év)', format: n0, ticks: 6 }, y: { domain: [Math.max(-1, cmin - 0.1), 1.08], label: `korreláció a ${ref} éves hozammal`, format: n1 },
        legend: [{ label: 'kétfaktoros', color: C1 }, { label: 'egyfaktoros', color: MUTED }, { label: '10 év', color: C4 }],
        series: [{ type: 'hline', value: 1, color: MUTED, dash: '6 4' }, { type: 'line', data: cr, color: C1, width: 2.4 }, { type: 'points', data: [[10, m.corr(ref, 10)]], color: C4, r: 6 }],
        tooltip: q => `T = ${n2(q[0])}: ${n3(q[1])}` });
      const v2 = m.vol(2), v10 = m.vol(10), c210 = m.cov(2, 10), sv = spreadVol(m, 10, 2), atm = sv / Math.sqrt(2 * Math.PI);
      f.out.innerHTML = `<span>σ(2 év) = <b>${n1(v2 * 1e4)} bp</b></span><span>σ(10 év) = <b>${n1(v10 * 1e4)} bp</b></span><span>corr(2, 10) = <b>${n3(m.corr(2, 10))}</b></span><span>σ(S10 − S2) = <b>${n1(sv * 1e4)} bp</b></span><span>1 éves ATM spread opció ≈ <b>${n1(atm * 1e4)} bp</b></span>`;
      const Lx2 = L(p.tx, 2), Lx10 = L(p.tx, 10), Ly2 = L(p.ty, 2), Ly10 = L(p.ty, 10);
      explain(f.calc, null, [
        ['A terhelések (B(T)/T) a 2 és a 10 éves hozamra. A lassú tényező terhelése mindkettőn közel 1, a gyorsé a hosszú lejáraton kicsi:', String.raw`L_x(2) = ${F(Lx2, 4)},\; L_x(10) = ${F(Lx10, 4)}, \qquad L_y(2) = ${F(Ly2, 4)},\; L_y(10) = ${F(Ly10, 4)}`],
        ['A hozamok volatilitása (a terhelés és a tényező-volatilitás szorzata, a korrelációs taggal):', String.raw`\sigma(T) = \sqrt{L_x^2\sigma_x^2 + L_y^2\sigma_y^2 + 2\rho L_xL_y\sigma_x\sigma_y}: \quad \sigma(2) = ${F(v2 * 1e4, 1)}\text{ bp}, \;\; \sigma(10) = ${F(v10 * 1e4, 1)}\text{ bp}`],
        ['A kovariancia és a korreláció:', String.raw`\mathrm{Cov}(2,10) = ${F(c210 * 1e8, 2)}\text{ bp}^2, \qquad \rho_{2,10} = \frac{${F(c210 * 1e8, 2)}}{${F(v2 * 1e4, 1)}\cdot ${F(v10 * 1e4, 1)}} = ${F(m.corr(2, 10), 3)}`],
        [`A meredekség (10 év − 2 év) volatilitása. Egyfaktoros modellben ez csak |σ(10) − σ(2)| = ${n1(Math.abs(v10 - v2) * 1e4)} bp lenne, a korreláció 1 miatt. Az ATM opció ára a Bachelier-képlettel (1 év, diszkontálás nélkül):`, String.raw`\sigma_{10-2} = \sqrt{${F(v10 * 1e4, 1)}^2 + ${F(v2 * 1e4, 1)}^2 - 2\cdot ${F(c210 * 1e8, 2)}} = ${F(sv * 1e4, 1)}\text{ bp}, \qquad \frac{\sigma_{10-2}\sqrt{1}}{\sqrt{2\pi}} = ${F(atm * 1e4, 1)}\text{ bp}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Kétfaktoros CIR: illesztés és felbontás ----------
  function vizCir2(root) {
    const f = frame(root, 'Kétfaktoros CIR: határidős görbék, illesztés és egy pálya', 'Bal oldalon a házi feladat piaci határidős görbéje (kék lépcső), a két CIR-tényező saját határidős görbéje (f_x rózsaszín, f_y zöld) és az összegük (narancs). Az eltolás φ = f^M − f_x − f_y a különbség. Jobb oldalon egy szimulált pálya: x(t), y(t), φ(t) és a rövid kamat r = x + y + φ. A tényezők hosszú távú átlaga a kezdőértékük (α = β·x₀).');
    const sX0 = slider(f.ctr, { label: 'x₀ (gyors tényező)', min: 0.0025, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const sBx = slider(f.ctr, { label: 'βx', min: 0.1, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    const sSx = slider(f.ctr, { label: 'σx', min: 0.01, max: 0.2, step: 0.005, value: 0.05, format: p1 }, upd);
    const sY0 = slider(f.ctr, { label: 'y₀ (lassú tényező)', min: 0.0025, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const sBy = slider(f.ctr, { label: 'βy', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: n2 }, upd);
    const sSy = slider(f.ctr, { label: 'σy', min: 0.005, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált időpont t', min: 0.25, max: 7.25, step: 0.5, value: 3.25, format: n2 }, upd);
    let seed = 2; actionButton(f, 'Új pálya', () => { seed++; upd(); });
    const [Lp, Rp] = twin(f);
    function upd() {
      const x0 = sX0.value, bx = sBx.value, sx = sSx.value, y0 = sY0.value, by = sBy.value, sy = sSy.value, T = sT.value, ax = bx * x0, ay = by * y0;
      const mk = [], fx = [], fy = [], fs = [], ph = [];
      for (let t = 0; t <= 7.5 + 1e-9; t += 0.05) { const a = R.fwd(ax, bx, sx, x0, t), b = R.fwd(ay, by, sy, y0, t), m = mktF(Math.min(t, 7.49)); mk.push([t, m]); fx.push([t, a]); fy.push([t, b]); fs.push([t, a + b]); ph.push([t, m - a - b]); }
      const all = mk.concat(fx, fy, fs).map(q => q[1]), hi = Math.max(...all);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (év)', format: n0, ticks: 8 }, y: { domain: [0, hi * 1.15], label: 'határidős kamat', format: p1 },
        legend: [{ label: 'f^M', color: C1 }, { label: 'f_x', color: C2 }, { label: 'f_y', color: C3 }, { label: 'f_x + f_y', color: C4 }],
        series: [{ type: 'line', data: fx, color: C2, width: 1.8, dash: '6 4' }, { type: 'line', data: fy, color: C3, width: 1.8, dash: '6 4' }, { type: 'line', data: fs, color: C4, width: 2.2 }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'vline', value: T, color: MUTED, dash: '3 4' }],
        tooltip: q => `t = ${n2(q[0])}: ${p2(q[1])}` });
      const g = rng(13 + seed * 7), dt = 1 / 250, px = [], py = [], pr = [], pp = []; let x = x0, y = y0;
      for (let i = 0; i <= 7.5 * 250; i++) { const t = i * dt; if (i % 5 === 0) { const phi = mktF(Math.min(t, 7.49)) - R.fwd(ax, bx, sx, x0, t) - R.fwd(ay, by, sy, y0, t); px.push([t, x]); py.push([t, y]); pp.push([t, phi]); pr.push([t, x + y + phi]); }
        const xp = Math.max(x, 0), yp = Math.max(y, 0); x = Math.max(0, x + (ax - bx * xp) * dt + sx * Math.sqrt(xp * dt) * normal(g)); y = Math.max(0, y + (ay - by * yp) * dt + sy * Math.sqrt(yp * dt) * normal(g)); }
      const allp = px.concat(py, pr, pp).map(q => q[1]), plo = Math.min(...allp, 0), phi = Math.max(...allp);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (év)', format: n0, ticks: 8 }, y: { domain: [plo - 0.003, phi * 1.1 + 0.002], label: 'kamat, tényezők', format: p1 },
        legend: [{ label: 'r = x + y + φ', color: C1 }, { label: 'x', color: C2 }, { label: 'y', color: C3 }, { label: 'φ', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: pp, color: C4, width: 1.6 }, { type: 'line', data: px, color: C2, width: 1.4 }, { type: 'line', data: py, color: C3, width: 1.4 }, { type: 'line', data: pr, color: C1, width: 2.2 }],
        tooltip: q => `t = ${n2(q[0])}: ${p2(q[1])}` });
      const fxT = R.fwd(ax, bx, sx, x0, T), fyT = R.fwd(ay, by, sy, y0, T), fmT = mktF(T), phT = fmT - fxT - fyT;
      const lpx = R.lnP(ax, bx, sx, x0, T), lpy = R.lnP(ay, by, sy, y0, T), lpm = mktLnP(T), intPhi = lpx + lpy - lpm;
      const nux = 2 * ax / (sx * sx), nuy = 2 * ay / (sy * sy), minphi = Math.min(...ph.map(q => q[1]));
      f.out.innerHTML = `<span>f_x = <b>${p3(fxT)}</b>, f_y = <b>${p3(fyT)}</b></span><span>φ(${n2(T)}) = <b>${p3(phT)}</b></span><span>min φ = <b>${p3(minphi)}</b></span><span>Feller: ν_x = <b>${n2(nux)}</b>, ν_y = <b>${n2(nuy)}</b></span>`;
      explain(f.calc, null, [
        [`A két tényező saját határidős kamata a CIR-képletből (\\(f = -\\partial_T\\ln p\\)), t = ${n2(T)}-ben:`, String.raw`f_x(0,${F(T, 2)}) = ${pTex(fxT, 3)}, \qquad f_y(0,${F(T, 2)}) = ${pTex(fyT, 3)}`],
        ['Az eltolás a piaci határidős kamatból:', String.raw`\varphi(${F(T, 2)}) = f^M - f_x - f_y = ${pTex(fmT, 2)} - ${pTex(fxT, 3)} - ${pTex(fyT, 3)} = ${pTex(phT, 3)}`],
        ['Ellenőrzés a kötvényárakon: a függetlenség miatt a log-ár összeg, így az eltolás integrálja a log-árak különbsége.', String.raw`\int_0^{${F(T, 2)}}\varphi = \ln p_x + \ln p_y - \ln p^M = ${F(lpx, 5)} + (${F(lpy, 5)}) - (${F(lpm, 5)}) = ${F(intPhi, 5)}`],
        [minphi < 0 ? `Az eltolás valahol negatív (min ${p3(minphi)}), ezért ott a rövid kamat negatív lehet, ha x + y elég kicsi. A tényezőket úgy érdemes választani, hogy f_x + f_y a piaci görbe alatt maradjon.` : 'Az eltolás mindenhol nemnegatív, ezért r = x + y + φ > 0. A Feller-arányok:', String.raw`\nu_x = \frac{2\alpha_x}{\sigma_x^2} = ${F(nux, 2)}, \qquad \nu_y = \frac{2\alpha_y}{\sigma_y^2} = ${F(nuy, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Kvadratikus Gauss: Riccati, GH⁻¹, hozamgörbe ----------
  function vizQuad(root) {
    const f = frame(root, 'Kvadratikus Gauss-modell egy dimenzióban: r = x²', 'A tényező x Ornstein–Uhlenbeck-folyamat (θ visszahúzás, μ átlag, σ volatilitás), a kamat r = x², ami sosem negatív. Bal oldalon a D(τ) együttható: a GH⁻¹ linearizálás zárt képlete (vonal) és egy Runge–Kutta-megoldás (pontok), valamint C(τ). Jobb oldalon a modell hozamgörbéje és a rövid kamat x₀².');
    const sTh = slider(f.ctr, { label: 'θ', min: 0.05, max: 2, step: 0.05, value: 0.3, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'σ (x volatilitása)', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: n3 }, upd);
    const sMu = slider(f.ctr, { label: 'μ (x hosszú távú átlaga)', min: 0, max: 0.3, step: 0.01, value: 0.2, format: n2 }, upd);
    const sX0 = slider(f.ctr, { label: 'x₀', min: -0.3, max: 0.3, step: 0.01, value: 0.15, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált lejárat T', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const th = sTh.value, s = sS.value, mu = sMu.value, x0 = sX0.value, T = sT.value, d = 1;
      const sol = quadRK(th, s, d, mu, 30, 600), cl = [], pts = [], cc = [];
      for (let i = 0; i <= 300; i++) { const tau = i * 0.1; cl.push([tau, quadClosedD(th, s, d, tau)]); }
      sol.forEach((q, i) => { if (i % 40 === 0) pts.push([q[0], q[1]]); cc.push([q[0], q[2]]); });
      const w = Math.sqrt(th * th + 2 * s * s * d), Dinf = -d / (w + th), all = cl.concat(cc).map(q => q[1]), lo = Math.min(...all), hi = Math.max(...all, 0);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'τ = T − t (év)', format: n0, ticks: 6 }, y: { domain: [lo - (hi - lo) * 0.1, hi + (hi - lo) * 0.1 + 0.01], label: 'együttható', format: n2 },
        legend: [{ label: 'D: GH⁻¹ zárt', color: C1 }, { label: 'D: Runge–Kutta', color: C4 }, { label: 'C(τ)', color: C2 }, { label: 'D∞', color: MUTED }],
        series: [{ type: 'hline', value: Dinf, color: MUTED, dash: '3 4' }, { type: 'line', data: cc, color: C2, width: 2, dash: '6 4' }, { type: 'line', data: cl, color: C1, width: 2.4 }, { type: 'points', data: pts, color: C4, r: 4 }],
        tooltip: q => `τ = ${n1(q[0])}: ${n4(q[1])}` });
      const ys = []; let yT = 0, AT = 0, CT = 0, DT_ = 0;
      sol.forEach(q => { if (q[0] > 0) { const y = -(q[3] + q[2] * x0 + q[1] * x0 * x0) / q[0]; ys.push([q[0], y]); if (Math.abs(q[0] - T) < 1e-9) { yT = y; AT = q[3]; CT = q[2]; DT_ = q[1]; } } });
      const yall = ys.map(q => q[1]).concat([x0 * x0]), ylo = Math.min(...yall), yhi = Math.max(...yall), pad = (yhi - ylo) * 0.15 + 0.002;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'lejárat T (év)', format: n0, ticks: 6 }, y: { domain: [Math.min(0, ylo - pad), yhi + pad], label: 'hozam', format: p1 },
        legend: [{ label: 'y(0, T)', color: C1 }, { label: 'r₀ = x₀²', color: C2 }, { label: 'μ² + σ²/(2θ)', color: MUTED }],
        series: [{ type: 'hline', value: mu * mu + s * s / (2 * th), color: MUTED, dash: '3 4' }, { type: 'hline', value: x0 * x0, color: C2, dash: '6 4' }, { type: 'line', data: ys, color: C1, width: 2.4 }, { type: 'points', data: [[T, yT]], color: C4, r: 6 }],
        tooltip: q => `T = ${n1(q[0])}: ${p3(q[1])}` });
      const Dc = quadClosedD(th, s, d, T), sh = Math.sinh(w * T), ch = Math.cosh(w * T), P = Math.exp(AT + CT * x0 + DT_ * x0 * x0);
      f.out.innerHTML = `<span>r₀ = x₀² = <b>${p2(x0 * x0)}</b></span><span>D(${T}) = <b>${n4(Dc)}</b></span><span>C(${T}) = <b>${n4(CT)}</b></span><span>p(0, ${T}) = <b>${n4(P)}</b></span><span>y(0, ${T}) = <b>${p3(yT)}</b></span>`;
      explain(f.calc, null, [
        ['A linearizált rendszer τ-ban (egy dimenzióban Θ = θ, ΣΣᵀ = σ², d = 1). A mátrix sajátértékei ±ω:', String.raw`\frac{d}{d\tau}\begin{pmatrix}G\\ H\end{pmatrix} = \begin{pmatrix}-\theta & -d\\ -2\sigma^2 & \theta\end{pmatrix}\begin{pmatrix}G\\ H\end{pmatrix}, \quad \omega = \sqrt{\theta^2 + 2\sigma^2d} = \sqrt{${F(th, 2)}^2 + 2\cdot ${F(s, 3)}^2} = ${F(w, 5)}`],
        ['A mátrixexponens a G(0) = 0, H(0) = 1 kezdőértékre (sinh, cosh), és D = G/H:', String.raw`\begin{gathered}G = -\frac{d\,\sinh\omega\tau}{\omega}, \qquad H = \cosh\omega\tau + \frac{\theta}{\omega}\sinh\omega\tau \\[3pt] D(${T}) = \frac{-\sinh(${F(w * T, 3)})}{${F(w, 4)}\cosh(${F(w * T, 3)}) + ${F(th, 2)}\sinh(${F(w * T, 3)})} = \frac{${F(-sh, 3)}}{${F(w * ch + th * sh, 3)}} = ${F(Dc, 5)}\end{gathered}`],
        [`A Runge–Kutta-megoldás ugyanezt adja (${n4(DT_)}). C és A a lineáris egyenletekből (k = θμ = ${n3(th * mu)}), numerikusan:`, String.raw`C(${T}) = ${F(CT, 5)}, \qquad A(${T}) = ${F(AT, 5)}`],
        ['A kötvényár és a hozam az exponenciális-kvadratikus képletből:', String.raw`p(0,${T}) = e^{A + Cx_0 + Dx_0^2} = e^{${F(AT, 4)} + (${F(CT, 4)})\cdot ${F(x0, 2)} + (${F(DT_, 4)})\cdot ${F(x0, 2)}^2} = ${F(P, 5)}, \quad y = ${pTex(yT, 3)}`],
      ]);
    }
    upd();
  }

  KT.topics['kamat/tobbfaktor'] = {
    glossary: {
      defs: {
        x: ['x(t)', 'Első tényező (gyorsan visszahúzó, illetve CIR-tényező).'], y: ['y(t)', 'Második tényező (lassan visszahúzó).'], phi: ['φ(t)', 'Determinisztikus eltolás a mai görbéhez illesztéshez.'], r: ['r(t)', 'Rövid kamat.'],
        px: ['p_x(t, T)', 'Az x tényező egyfaktoros kötvényára: 𝔼*[e^{−∫x}].'], py: ['p_y(t, T)', 'Az y tényező egyfaktoros kötvényára.'], fx: ['f_x', 'Az x tényező saját határidős görbéje.'], fy: ['f_y', 'Az y tényező saját határidős görbéje.'], fM: ['f^M', 'Piaci határidős görbe.'],
        al: ['α', 'A CIR-sodrás konstans tagja.'], be: ['β', 'Visszahúzási sebesség (CIR).'], sig: ['σ', 'Tényező-volatilitás.'], th: ['θ', 'Visszahúzási sebesség (Gauss-tényező).'], rho: ['ρ', 'A tényezőket hajtó Wiener-folyamatok korrelációja.'],
        Th: ['Θ', 'Visszahúzási mátrix a kvadratikus modellben.'], Sig: ['Σ', 'Diffúziós mátrix; ΣΣᵀ a kovarianciamátrix.'], D: ['D(t)', 'A kvadratikus tag együtthatómátrixa (szimmetrikus).'], C: ['C(t)', 'A lineáris tag együtthatóvektora.'], A: ['A(t)', 'A konstans tag.'],
        G: ['G, H', 'A Riccati-egyenlet linearizálásának segédmátrixai: D = GH⁻¹.'], dm: ['d(t)', 'A kamat kvadratikus együtthatója (pozitív definit).'], cv: ['c(t)', 'A kamat lineáris együtthatóvektora.'], kv: ['k(t)', 'A tényező sodrásának konstans része.'],
        F: ['𝓕', 'σ-algebra: az elérhető információ.'], E: ['𝔼', 'Várható érték.'], xi: ['ξ', 'Integrálható valószínűségi változó (a lemmában).'], eta: ['η', 'Integrálható valószínűségi változó (a lemmában).'],
        gam: ['γ, δ, ε', 'A Duffie–Kan-volatilitás együtthatói: √(γx + δy + ε).'], om: ['ω', '√(θ² + 2σ²d): a linearizált rendszer sajátértéke.'], nu: ['ν', 'Feller-arány: 2α/σ².'], L: ['L(T)', 'Terhelés: B(T)/T.'], S: ['S_n', 'n éves swapráta (CMS-ráta).'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])x\(t\)`, 'x'], [String.raw`(?<![A-Za-z\\{_])y\(t\)`, 'y'], [String.raw`\\varphi(?:\((?:t|T|s)\))?`, 'phi'], [String.raw`(?<![A-Za-z\\{_])r\(t\)`, 'r'],
        [String.raw`p_x(?:\(t,T\))?`, 'px'], [String.raw`p_y(?:\(t,T\))?`, 'py'], [String.raw`f_x(?:\(0,T\))?`, 'fx'], [String.raw`f_y(?:\(0,T\))?`, 'fy'], [String.raw`f\^M(?:\(0,T\))?`, 'fM'],
        [String.raw`\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\beta(?![A-Za-z])`, 'be'], [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`\\theta(?![A-Za-z])`, 'th'], [String.raw`\\rho(?![A-Za-z])`, 'rho'],
        [String.raw`\\Theta(?![A-Za-z])`, 'Th'], [String.raw`\\Sigma\\Sigma\^\\top`, 'Sig'], [String.raw`(?<![A-Za-z\\{_])D\((?:t|T|\\tau)\)`, 'D'], [String.raw`(?<![A-Za-z\\{_])C\((?:t|T|\\tau)\)`, 'C'], [String.raw`(?<![A-Za-z\\{_])A\((?:t|T|\\tau)\)`, 'A'],
        [String.raw`GH\^\{-1\}`, 'G'], [String.raw`(?<![A-Za-z\\{_])d\(t\)`, 'dm'], [String.raw`(?<![A-Za-z\\{_])c\(t\)`, 'cv'], [String.raw`(?<![A-Za-z\\{_])k\(t\)`, 'kv'],
        [String.raw`\\mathcal\{[FG]\}(?:\^[xy]_t)?`, 'F'], [String.raw`\\mathbb\{E\}(?:\^\{?\*\}?)?`, 'E'], [String.raw`\\xi(?![A-Za-z])`, 'xi'], [String.raw`\\eta(?![A-Za-z])`, 'eta'],
        [String.raw`\\varepsilon(?![A-Za-z])`, 'gam'], [String.raw`\\omega(?![A-Za-z])`, 'om'], [String.raw`\\nu(?![A-Za-z])`, 'nu'], [String.raw`(?<![A-Za-z\\{_])S_\{?(?:10|2)\}?`, 'S'],
      ],
      terms: [
        ['tényező', 'Tényező (faktor)', 'Nem megfigyelt állapotváltozó, amelyből a hozamgörbe kiszámolható.'], ['főkomponens', 'Főkomponens-elemzés', 'Korrelált változók együttmozgásának felbontása korrelálatlan irányokra.'], ['terhelés', 'Terhelés (loading)', 'A hozam érzékenysége a tényezőre: B(T)/T.'],
        ['meredekség', 'Meredekség (slope)', 'A hosszú és a rövid hozam különbsége; a görbe dőlése.'], ['görbület', 'Görbület (curvature)', 'A középső lejáratok eltérése a rövid és hosszú vég átlagától.'], ['affin', 'Affin modell', 'A log-kötvényár a tényezők lineáris függvénye.'],
        ['Duffie–Kan', 'Duffie–Kan-modell', 'Általános affin tényezőmodell: affin sodrás és affin szórásnégyzet-mátrix.'], ['kvadratikus Gauss', 'Kvadratikus Gauss-modell', 'Gauss-tényezők, a kamat a tényezők másodfokú függvénye (Ahn–Dittmar–Gallant).'], ['Riccati', 'Riccati-egyenlet', 'Négyzetes tagot tartalmazó differenciálegyenlet; D = GH⁻¹ linearizálja.'],
        ['függetlenségi lemma', 'Függetlenségi lemma', '𝔼(ξη | σ(𝓕, 𝓖)) = 𝔼(ξ|𝓕)𝔼(η|𝓖), ha (ξ, 𝓕) független (η, 𝓖)-től.'], ['G2++', 'G2++', 'Kétfaktoros, korrelált Gauss-modell determinisztikus eltolással (Brigo–Mercurio).'], ['CMS', 'CMS-ráta', 'Adott futamidejű par swapráta, ahogy a fixálási napon a piacon áll.'],
        ['Bachelier', 'Bachelier-képlet', 'Opcióár normális (abszolút) volatilitással: ATM-ben σ√T/√(2π).'], ['ISDA', 'ISDA', 'International Swaps and Derivatives Association: a származékos keretszerződések szabványa.'], ['steepener', 'Steepener', 'A hozamgörbe meredekebbé válására fogadó pozíció vagy kötvény.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizFactors(c.querySelector('#viz-factors')); vizCir2(c.querySelector('#viz-cir2')); vizQuad(c.querySelector('#viz-quad'));
      wireJumps(c);
    },
  };
})();
