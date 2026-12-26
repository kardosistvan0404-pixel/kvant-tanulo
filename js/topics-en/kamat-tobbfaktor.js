/* English version of js/topics/kamat-tobbfaktor.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal } = KTPlot.enc;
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
    cms: { w: 920, h: 290, aria: 'CMS spread option: client, bank and the hedge',
      nodes: { K: party(140, 75, 'Client', 'pension fund, takes a view on the slope', 'cp', 240), B: party(620, 75, 'Bank (structuring desk)', 'sells the option', 'me', 250), M: party(620, 230, 'Interbank market', 'swaptions, CMS swaps', 'mkt', 230) },
      edges: [{ from: 'K', to: 'B', label: 'option premium today', color: 'c2', lane: -1 }, { from: 'B', to: 'K', label: 'yearly max(S10 − S2 − K, 0)·N', color: 'c3', lane: -1 },
        { from: 'B', to: 'M', label: 'hedge: vega, correlation', color: 'muted', dash: '4 4' }],
      caption: `A CMS spread option: every year it pays the part of the difference between the 10-year and the 2-year swap rate (S10 − S2) above the strike K. Its value depends on the volatility of the difference, and that on the correlation of the two rates. In a one-factor model the correlation is 1, the difference hardly moves, and the option is almost free; with the base parameters of the two-factor model below the chart the volatility of the difference is ${n1(SPR.sv * 1e4)} bp per year, and the price of a one-year at-the-money (ATM) option with the Bachelier formula is ${n1(SPR.atm * 1e4)} bp of the notional.` },
    cmscf: { type: 'cf', n: 5, w: 900, rowH: 110, left: 210, right: 60, ticks: ['0', '1', '2', '3', '4', '5'],
      rows: [{ name: 'Premium (paid)', sub: 'once, at the trade', flows: [{ t: 0, v: -3, text: 'option premium', color: 'c2' }] },
        { name: 'Payout (received)', sub: 'max(S10 − S2 − K, 0)·N', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: 2, text: t === 1 ? 'if S10 − S2 > K' : '?', color: 'c3' })) }],
      caption: 'From the client\'s point of view: the client pays once today, then for five years receives a payment on every anniversary on which the section of the yield curve between 2 and 10 years is steeper than K. The size of the payments is unknown today (the question marks); their value is determined by the distribution of the slope of the curve, and this is why at least a two-factor model is needed.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Interest Rate Models · Chapter 4</p>
  <h1>Multi-factor interest rate models</h1>
  <p class="hero-lead">In one-factor models the interest rates of all maturities move with the same random shock, so the yield curve can only shift in parallel and bend slightly. The level, slope and curvature of the real curve move partly independently of one another. This can be captured with several factors, and if the factors have an affine or quadratic structure, pricing still leads to (matrix) Riccati equations. This is the material of lecture 10 of the course: multi-dimensional CIR, the independence lemma, curve fitting and the quadratic Gaussian model.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{r(t) = x(t) + y(t) + \varphi(t)} \qquad \htmlClass{c-prem}{p(t,T) = e^{-\int_t^T\varphi(s)ds}\;p_x(t,T)\;p_y(t,T)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>two independent factors and a deterministic shift</span><span><i class="c-prem-bg"></i>with independence the bond price splits into a product</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-miert"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 44 C 40 36, 70 30, 112 26" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 52 C 40 34, 70 22, 112 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 36 C 40 38, 70 38, 112 38" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Why several factors?</b><span>level, slope</span></a></li>
    <li><a href="#c-cir2"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 30 30, 50 46, 70 36 S 100 30, 112 34" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 52 C 30 50, 50 54, 70 50 S 100 48, 112 50" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>2. Two-factor CIR</b><span>independence, fitting</span></a></li>
    <li><a href="#c-dk"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="40" height="36" rx="4" stroke="currentColor" fill="none" opacity=".6"/><rect x="66" y="14" width="40" height="36" rx="4" stroke="var(--hero-accent)" fill="none" stroke-width="2"/></svg><b>3. Affin modellek</b><span>Duffie–Kan</span></a></li>
    <li><a href="#c-quad"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 14 C 40 60, 80 60, 106 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Quadratic Gaussian</b><span>matrix Riccati</span></a></li>
    <li><a href="#c-cms"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 L50 50 L110 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>5. CMS spread option</b><span>the price of correlation</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-miert">Why several factors?</a><a href="#c-cir2">Two-factor CIR</a><a href="#c-dk">Duffie–Kan</a><a href="#c-quad">Quadratic Gaussian</a><a href="#c-cms">CMS spread</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The one-factor building blocks are <a href="#/kamat/vasicek">Vasicek (Chapter 2)</a> and <a href="#/kamat/cir">CIR (Chapter 3)</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Factor</b><i>state variable</i><p>An unobserved random state variable (for example $x(t)$) from whose value the whole yield curve can be calculated. In a one-factor model this is the short rate itself; in a multi-factor model the short rate is a function of the factors.</p></div>
  <div><b>Level, slope, curvature</b><i>the three main movements</i><p>According to the principal component analysis of Litterman and Scheinkman (1991) about 90% of the daily changes of the yield curve is a parallel shift (level), 5–8% is a change in the tilt of the curve (slope), and most of the remainder is bending (curvature). This is why 2–3 factors are needed.</p></div>
  <div><b>Principal component analysis</b><i>PCA</i><p>A statistical method that breaks down the joint movement of correlated variables (here yields of different maturities) into a few uncorrelated directions, in the order of the variance explained.</p></div>
  <div><b>Loading (factor weight)</b><i>sensitivity to a factor</i><p>How much the yield of maturity T moves if the factor increases by one unit. In an affine model $B_i(T)/T$. A slowly mean-reverting factor moves every maturity equally (level), a quickly mean-reverting one mainly the short end (slope).</p></div>
  <div><b>Independent factors</b><i>products of prices</i><p>If the Wiener processes driving the factors are independent, so are the factors; expected values split into products, so the bond price is the product of the bond prices of the individual factors.</p></div>
  <div><b>σ-algebra, generated σ-algebra</b><i>σ(F, G)</i><p>The mathematical description of information: the set of events of which we know whether they have occurred. $\sigma(\mathcal{F}, \mathcal{G})$ is the smallest σ-algebra that contains both, that is, the two sources of information together.</p></div>
  <div><b>Affine factor model</b><i>affine term structure model</i><p>The drift and the covariance matrix are affine functions of the factors. Duffie and Kan (1996) showed that (under regularity conditions) it is exactly then that the log bond price is an affine function of the factors.</p></div>
  <div><b>Quadratic Gaussian model</b><i>positive rates without a square root</i><p>The factors are Gaussian (normal) processes, and the short rate is a quadratic function of the factors. The interest rate can thus be non-negative without a Feller condition, and the bond price still has a closed form.</p></div>
  <div><b>Matrix Riccati equation</b><i>matrix Riccati ODE</i><p>An equation of the type $D' = DA + A^\top D + DBD + Q$ for a matrix D. The substitution $D = GH^{-1}$ reduces it to a system of linear equations, which can be solved with the matrix exponential.</p></div>
  <div><b>CMS rate, CMS spread</b><i>constant maturity swap</i><p>The CMS rate is the par swap rate of a given term (for example 10 years) as it stands in the market on the individual fixing days. The CMS spread is the difference of two such rates, for example 10-year minus 2-year: a measure of the slope of the yield curve.</p></div>
</div>

<h3>A little history</h3>
<p>Robert Litterman and José Scheinkman published at Goldman Sachs in 1991 that the changes of US government bond yields are described by three principal components. In 1992 Francis Longstaff and Eduardo Schwartz gave a two-factor equilibrium model (the short rate and its volatility), and in 1996 Darrell Duffie and Rui Kan the general theory of affine factor models. Qiang Dai and Kenneth Singleton (2000) classified which affine models are “admissible”, that is, when the variance remains positive. In 2002 Dong-Hyun Ahn, Robert Dittmar and Ronald Gallant introduced the quadratic Gaussian model, which achieves positivity by squaring. In practice the two-factor Gaussian model (Brigo–Mercurio's “G2++”) is the most widespread: it is simple, has closed formulas, and besides swaptions products sensitive to correlation can also be priced with it.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>One factor: perfect correlation</strong><p>In a one-factor model the correlation between the changes of the 2-year and the 10-year yield is 1. In reality it is 0.7–0.9, and this difference is the whole value of products on the slope of the curve.</p></div>
  <div class="tile t2"><strong>Independence: a product</strong><p>If $r = x + y + \varphi$ and x, y are independent, then $\mathbb{E}[e^{-\int(x + y)}] = \mathbb{E}[e^{-\int x}]\cdot\mathbb{E}[e^{-\int y}]$. The one-factor formulas can be used unchanged.</p></div>
  <div class="tile t3"><strong>Still Riccati, only in matrices</strong><p>The exponential ansatz breaks the term structure equation down into ordinary differential equations. In a quadratic model the quadratic term gives a matrix Riccati equation, which is solved by a linear system.</p></div>
</div>

<h3>The assumptions of the models, and why they are needed</h3>
<div class="assume">
<p><b>1. The factors are Markov processes, and the interest rate is a deterministic function of them.</b> This makes the price a function of today's values of the factors, and this makes it possible to write down a parabolic partial differential equation. If the factors were path-dependent, the state space would have to be extended.</p>
<p><b>2. The factors are independent (in the multi-dimensional CIR model).</b> The independence of x and y follows from the independence of $W_x$ and $W_y$; this is why the bond price splits into a product. Correlation cannot simply be introduced between CIR factors, because owing to the square-root volatility the model would not remain affine; Gaussian factors (G2++) allow it.</p>
<p><b>3. The drift and the variance are affine (Duffie–Kan).</b> If this holds, the exponential-affine ansatz is exact, and A and B come from ordinary differential equations. The expression under the square root ($\gamma x + \delta y + \varepsilon$) has to remain non-negative on the whole state space, otherwise the model is not well defined.</p>
<p><b>4. In the quadratic model the factors are Gaussian processes.</b> Because of the linear drift and the constant Σ x is normal, and the form $e^{A + C^\top x + x^\top Dx}$ is exact. The matrix d(t) is positive definite; this makes the interest rate non-negative (if the linear term and φ are suitable).</p>
<p><b>5. φ(t) is deterministic.</b> Today's curve can thus be fitted exactly, and the price can still be expressed with the closed formulas of the factors. We calibrate the parameters of the factors not to the shape of the curve but to volatility and correlation products (swaptions, spread options).</p>
</div>
</section>

<section class="sec" id="c-miert">
<h2><span class="num">1</span>Why are several factors needed? Level and slope</h2>
<p>Let us take two Gaussian factors: a slowly mean-reverting one (y, small $\theta_y$) and a quickly mean-reverting one (x, large $\theta_x$), with correlation. The random part of the change of the T-year yield is $dy(T) = \frac{B_x(T)}{T}\sigma_x dW_1 + \frac{B_y(T)}{T}\sigma_y dW_2$. The loading of the slow factor is around 1 at almost every maturity: a parallel shift. The fast factor moves only the short maturities: this changes the slope of the curve. The ratio of the two loadings differs from maturity to maturity, so the correlation of yields is below 1.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Loadings</span>$$\frac{B_i(T)}{T} = \frac{1 - e^{-\theta_iT}}{\theta_iT}, \quad i = x, y$$<p>Small θ: ≈ 1 for every T. Large θ: it decays quickly.</p></div>
  <div class="fcard"><span class="flabel">Covariance of yields</span>$$\mathrm{Cov}(T_1,T_2) = L_xL_x'\sigma_x^2 + L_yL_y'\sigma_y^2 + \rho\sigma_x\sigma_y(L_xL_y' + L_yL_x')$$<p>$L_i = B_i(T_1)/T_1$, $L_i' = B_i(T_2)/T_2$.</p></div>
  <div class="fcard"><span class="flabel">Standard deviation of the difference (spread)</span>$$\sigma_{10-2}^2 = \sigma_{10}^2 + \sigma_2^2 - 2\,\mathrm{Cov}(2,10)$$<p>With one factor almost 0; with two factors considerable.</p></div>
</div>
<div class="viz" id="viz-factors"></div>
</section>

<section class="sec" id="c-cir2">
<h2><span class="num">2</span>The multi-dimensional CIR model and the independence lemma</h2>
<p>The model of lecture 10: two independent CIR factors and a deterministic shift.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The model</span>$$\begin{aligned}dx &= (\alpha_x - \beta_xx)\,dt + \sigma_x\sqrt{x}\,dW_x^*\\ dy &= (\alpha_y - \beta_yy)\,dt + \sigma_y\sqrt{y}\,dW_y^*\\ r &= x + y + \varphi(t)\end{aligned}$$<p>$W_x^*$ and $W_y^*$ are independent, so x and y are independent too.</p></div>
  <div class="fcard"><span class="flabel">The bond price splits into a product</span>$$p(t,T) = e^{-\int_t^T\varphi}\,\underbrace{\mathbb{E}^*\big[e^{-\int_t^Tx}\,\big|\,\mathcal{F}^x_t\big]}_{p_x(t,T)}\,\underbrace{\mathbb{E}^*\big[e^{-\int_t^Ty}\,\big|\,\mathcal{F}^y_t\big]}_{p_y(t,T)}$$<p>$p_x$, $p_y$ are the one-factor CIR formulas (Chapter 3).</p></div>
  <div class="fcard"><span class="flabel">Fitting the curve</span>$$\varphi(T) = f^M(0,T) - f_x(0,T) - f_y(0,T)$$<p>Since $f = -\partial_T\ln p$, and the log price is a sum: the shift is the market forward curve minus the forward curves of the two factors.</p></div>
</div>
<details class="derive" open><summary>The independence lemma and its proof (lecture 10)</summary>
<p><b>Statement.</b> Let $(\xi, \mathcal{F})$ be independent of $(\eta, \mathcal{G})$, that is, the σ-algebra generated by ξ and $\mathcal{F}$ is independent of the one generated by η and $\mathcal{G}$, and let ξ, η be integrable. Then</p>
$$\mathbb{E}\big(\xi\eta\,\big|\,\sigma(\mathcal{F},\mathcal{G})\big) = \mathbb{E}(\xi\,|\,\mathcal{F})\,\mathbb{E}(\eta\,|\,\mathcal{G})$$
<p><b>Proof, step 1: what has to be shown.</b> The right side is $\sigma(\mathcal{F},\mathcal{G})$-measurable (a product of two measurable functions). By the definition of conditional expectation it has to be verified that for every event $A \in \sigma(\mathcal{F},\mathcal{G})$ $\int_A\xi\eta\,dP = \int_A\mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})\,dP$.</p>
<p><b>Step 2: “rectangles”.</b> First for events of the form $A = B\cap C$, where $B \in \mathcal{F}$, $C \in \mathcal{G}$. Then $\chi_A = \chi_B\chi_C$, and because of independence the expected value splits into a product:</p>
$$\int_{B\cap C}\xi\eta\,dP = \mathbb{E}(\chi_B\xi\cdot\chi_C\eta) = \mathbb{E}(\chi_B\xi)\,\mathbb{E}(\chi_C\eta) = \mathbb{E}\big(\chi_B\mathbb{E}(\xi|\mathcal{F})\big)\,\mathbb{E}\big(\chi_C\mathbb{E}(\eta|\mathcal{G})\big) = \int_{B\cap C}\mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})\,dP$$
<p>The third equality is the definition of conditional expectation ($B \in \mathcal{F}$, $C \in \mathcal{G}$), and the last one is again independence, because $\mathbb{E}(\xi|\mathcal{F})$ is $\mathcal{F}$-measurable and $\mathbb{E}(\eta|\mathcal{G})$ is $\mathcal{G}$-measurable.</p>
<p><b>Step 3: disjoint unions.</b> If $A = \bigcup_{i=1}^n(B_i\cap C_i)$, where $C_1, \dots, C_n$ are disjoint and belong to $\mathcal{G}$, and $B_i \in \mathcal{F}$, then because of the additivity of the integral the equality holds for A too. The family $\mathcal{C}$ of such sets A is closed under complements and finite intersections (the intersection has the form $\bigcup_{i,j}(B_i\cap B_j')\cap(C_i\cap C_j')$), so it is an algebra.</p>
<p><b>Step 4: extension.</b> Both sides, $A \mapsto \int_A\xi\eta\,dP$ and $A \mapsto \int_A\mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})dP$, are (signed) measures, and they agree on the algebra. By the uniqueness of measure extension (Carathéodory, or the monotone class theorem) they also agree on the σ-algebra generated by the algebra, $\sigma(\mathcal{F},\mathcal{G})$. ∎</p>
<p><b>Application.</b> $\xi = e^{-\int_t^Tx}$, $\eta = e^{-\int_t^Ty}$, $\mathcal{F} = \mathcal{F}^x_t$, $\mathcal{G} = \mathcal{F}^y_t$. By the lemma, given the joint information of the two factors, the expected value of the discount factor is $p_x(t,T)\,p_y(t,T)$.</p>
</details>
<div class="viz" id="viz-cir2"></div>
</section>

<section class="sec" id="c-dk">
<h2><span class="num">3</span>General affine models: Duffie–Kan</h2>
<p>Independence is convenient but a strong condition. Duffie and Kan asked: for which dynamics does the log bond price remain an affine function of the factors? The answer: if the drift is affine, and the elements of the covariance matrix (<b>ΣΣ<sup>⊤</sup></b>) are also affine in the factors. The example of lecture 10 is a two-factor model in which the common volatility depends on both factors:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Duffie–Kan type volatility</span>$$dx = (\alpha_x - \beta_xx)dt + \sqrt{\gamma x + \delta y + \varepsilon}\;dW_x^*$$<p>Under the square root there is an affine combination of the factors; it makes sense only where this is non-negative.</p></div>
  <div class="fcard"><span class="flabel">Exponential-affine price</span>$$p(t,T) = e^{A(\tau) - B_x(\tau)x - B_y(\tau)y}$$<p>Substituted into the term structure equation, the coefficients of x and y vanish separately.</p></div>
  <div class="fcard"><span class="flabel">Riccati system</span>$$B_i' = \frac{\partial r}{\partial x_i} - \sum_j\beta_{ji}B_j - \frac{1}{2}\sum_{j,k}B_jB_k\,\frac{\partial(\Sigma\Sigma^\top)_{jk}}{\partial x_i}$$<p>Coupled Riccati equations; in general we solve them numerically (Runge–Kutta).</p></div>
</div>
<p>Why precisely affine? With the ansatz $F = e^{A - B^\top x}$ the term $\frac{1}{2}\mathrm{tr}(\Sigma\Sigma^\top\nabla^2F)$ of the term structure equation is $\frac{1}{2}B^\top\Sigma\Sigma^\top B\cdot F$. If $\Sigma\Sigma^\top$ is affine in x, this term is affine in x too, and after comparing the coefficients ordinary differential equations remain. If $\Sigma\Sigma^\top$ were, for example, quadratic in x, $x^2$ terms would appear, which the linear $B^\top x$ cannot cancel: the ansatz fails. The Vasicek model (constant Σ) and the CIR model (Σ² ∝ x) are the two simplest members of the affine class.</p>
</section>

<section class="sec" id="c-quad">
<h2><span class="num">4</span>The quadratic Gaussian model (Ahn–Dittmar–Gallant)</h2>
<p>Another way to a positive interest rate: the factors are Gaussian processes, but the interest rate is a quadratic function of the factors. The n-dimensional factor x has a linear drift (matrix $\Theta$) and a constant diffusion matrix Σ; the interest rate is $r = c(t)^\top x + x^\top d(t)x + \varphi(t)$, where $d(t)$ is positive definite. In one dimension, with $c = 0$ and $\varphi = 0$, $r = d\,x^2 \ge 0$ always.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Dynamics and interest rate</span>$$dx = \big(k(t) - \Theta(t)x\big)dt + \Sigma\,dW^*, \qquad r = c^\top x + x^\top dx + \varphi$$<p>The conditional distribution of x is normal, and its expected value and covariance have a closed form.</p></div>
  <div class="fcard"><span class="flabel">Ansatz</span>$$V(x,t,T) = \exp\big\{A(t) + C(t)^\top x + x^\top D(t)x\big\}$$<p>A, C, D: scalar, vector, symmetric matrix; $A(T) = 0$, $C(T) = 0$, $D(T) = 0$.</p></div>
  <div class="fcard"><span class="flabel">The three equations</span>$$\begin{aligned}D_t - D\Theta - \Theta^\top D + 2D\Sigma\Sigma^\top D - d &= 0\\ C_t - \Theta^\top C + 2Dk + 2D\Sigma\Sigma^\top C - c &= 0\\ A_t + C^\top k + \tfrac{1}{2}\mathrm{tr}\big(\Sigma\Sigma^\top(2D + CC^\top)\big) - \varphi &= 0\end{aligned}$$<p>For D a matrix Riccati equation, for C a linear one, for A an integration.</p></div>
</div>
<details class="derive"><summary>Derivation: the term structure equation and the comparison of coefficients</summary>
<p><b>1. The partial differential equation.</b> $V(x(t),t,T) = \mathbb{E}^*[e^{-\int_t^Tr}|x(t)]$, and $V/B(t)$ (divided by the bank account) is a martingale. The drift term of the Itô formula is 0, so</p>
$$V_t + \nabla_xV^\top(k - \Theta x) + \tfrac{1}{2}\mathrm{tr}\big(\Sigma\Sigma^\top\nabla_x^2V\big) - r\,V = 0, \qquad V(x,T,T) = 1$$
<p><b>2. Derivatives.</b> D is symmetric, so $\nabla_xV = (C + 2Dx)V$, $\nabla^2_xV = \big(2D + (C + 2Dx)(C + 2Dx)^\top\big)V$.</p>
<p><b>3. Substitution and division by V.</b></p>
$$A_t + C_t^\top x + x^\top D_tx + (C + 2Dx)^\top(k - \Theta x) + \tfrac{1}{2}\mathrm{tr}\big(\Sigma\Sigma^\top(2D + (C + 2Dx)(C + 2Dx)^\top)\big) - c^\top x - x^\top dx - \varphi = 0$$
<p><b>4. It has to be 0 for every x.</b> A quadratic polynomial ($x^\top Qx + \ell^\top x + m$) is identically 0 only if all three parts are 0. In the quadratic part only the symmetric part of the term $2x^\top D\Theta x$ counts: $x^\top(D\Theta + \Theta^\top D)x$ (in the lecture: “in the form x Q x only the symmetric part of Q counts”, because $x^\top Ex = 0$ for every x if E is antisymmetric). The term $\frac{1}{2}\mathrm{tr}(\Sigma\Sigma^\top 4Dxx^\top D) = 2x^\top D\Sigma\Sigma^\top Dx$ gives the quadratic D term. This is how we get the three equations above.</p>
</details>
<h3>Solving the matrix Riccati equation by linearisation</h3>
<p>The equation for D is non-linear (DΣΣ<sup>⊤</sup>D), but with a classical trick it can be made linear. We look for D in the form $D = GH^{-1}$, where G and H are matrix functions. If $(G, H)$ follows a linear system,</p>
$$\frac{d}{dt}\begin{pmatrix}G\\ H\end{pmatrix} = \begin{pmatrix}X & Y\\ Z & U\end{pmatrix}\begin{pmatrix}G\\ H\end{pmatrix},$$
<p>then by the rules for differentiating a product and an inverse ($\frac{d}{dt}H^{-1} = -H^{-1}H'H^{-1}$):</p>
$$D' = G'H^{-1} - GH^{-1}H'H^{-1} = (XG + YH)H^{-1} - GH^{-1}(ZG + UH)H^{-1} = XD + Y - DZD - DU.$$
<p>This has a Riccati form. Comparing the coefficients with the equation $D_t = \Theta^\top D + D\Theta - 2D\Sigma\Sigma^\top D + d$: $X = \Theta^\top$, $Y = d$, $Z = 2\Sigma\Sigma^\top$, $U = -\Theta$, and the terminal condition is $G(T) = 0$, $H(T) = I$. The solution of the linear system is the exponential of a $2n \times 2n$ matrix (with constant coefficients): $\begin{pmatrix}G\\ H\end{pmatrix}(t) = e^{-M(T - t)}\begin{pmatrix}0\\ I\end{pmatrix}$. In one dimension this gives a closed formula, with the same sinh–cosh structure as the function B of the CIR model. This is no coincidence: the square of a one-dimensional Ornstein–Uhlenbeck process is a CIR process (for $dx = -\theta x\,dt + s\,dW$, $r = x^2$ satisfies $dr = (s^2 - 2\theta r)dt + 2s\sqrt{r}\,dW$, with Feller ratio ν = 1/2).</p>
<div class="viz" id="viz-quad"></div>
</section>

<section class="sec" id="c-cms">
<h2><span class="num">5</span>Where the second factor is worth money: the CMS spread option</h2>
<p>Most interest rate products (swap, cap, European swaption) are determined by a single maturity or a connected section, and can be priced acceptably with a one-factor model too. There are, however, products whose value depends on the difference of two rates, that is, on their correlation. The best known is the CMS spread option, and the “steepener” note built on it, which pays high interest if the yield curve is steep.</p>
<div class="deal" data-deal="cms"></div>
<div class="deal" data-deal="cmscf"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Payoff</span>$$N\cdot\max\big(S_{10}(T_i) - S_2(T_i) - K,\ 0\big)$$<p>$S_{10}$, $S_2$: the 10-year and the 2-year swap rate fixed on day $T_i$.</p></div>
  <div class="fcard"><span class="flabel">Bachelier approximation</span>$$\text{ATM price} \approx D(0,T)\,\frac{\sigma_{10-2}\sqrt{T}}{\sqrt{2\pi}}$$<p>With the normal (absolute) volatility of the difference; this is given by the two-factor model.</p></div>
</div>
<h3>How is it concluded, and how does the bank hedge it?</h3>
<ol class="steps">
  <li><span class="who">Sales</span><b>Need.</b> An institutional investor (for example a pension fund) expects the yield curve to become steeper; or buys a structured note (“steepener note”) whose interest is linked to the CMS spread.</li>
  <li><span class="who">Structuring desk</span><b>Quote.</b> The desk prices it with a two-factor (or stochastic volatility) model: it calibrates the volatility of the two CMS rates from the swaption matrix, and the correlation from the spread options quoted in the market or from historical data.</li>
  <li><span class="who">Legal framework</span><b>Contract.</b> An ISDA Master Agreement and a confirmation lay down the notional, the fixing days, the source of the CMS rates (for example the ICE Swap Rate) and the strike; the premium is paid two business days after the trade.</li>
  <li><span class="who">Risk management</span><b>Hedging.</b> The bank hedges the vega risk with swaptions and the delta with swaps; the correlation risk, however, is difficult to hedge with market instruments, so a reserve is set aside for it and it is limited.</li>
  <li><span class="who">Settlement</span><b>Fixing and payment.</b> On every anniversary the two swap rates are fixed, and if the difference is above K, the bank pays $N\cdot(S_{10} - S_2 - K)$.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Several factors are needed only for fitting the curve.</b><p class="ok">✓ A single factor also fits today's curve exactly with φ. The multi-factor model gives the structure of the future movement of the curve (correlations, volatility of the slope).</p></div>
  <div class="bad"><b>✗ Any correlation can be introduced between two CIR factors.</b><p class="ok">✓ Because of the square-root volatility the model does not remain affine with correlated Wiener processes. In the model of lecture 10 the factors are independent; for correlation Gaussian factors (G2++) are needed.</p></div>
  <div class="bad"><b>✗ $\mathbb{E}(\xi\eta|\sigma(\mathcal{F},\mathcal{G})) = \mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})$ always holds.</b><p class="ok">✓ It is guaranteed only if $(\xi, \mathcal{F})$ is independent of $(\eta, \mathcal{G})$. It is not enough that ξ and η are independent.</p></div>
  <div class="bad"><b>✗ In the quadratic model Q in $x^\top Qx$ can be any matrix.</b><p class="ok">✓ Only the symmetric part of Q counts; this is why we choose D to be symmetric, and replace the term $2D\Theta$ with $D\Theta + \Theta^\top D$.</p></div>
  <div class="bad"><b>✗ The Riccati equation can be solved only numerically.</b><p class="ok">✓ With constant coefficients the linearisation $D = GH^{-1}$ and the matrix exponential give an exact solution; in one dimension a closed formula.</p></div>
  <div class="bad"><b>✗ In the multi-factor model the fitted φ compensates the curve of a single factor.</b><p class="ok">✓ $\varphi = f^M - f_x - f_y$: the forward curves of both factors have to be subtracted.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Write down the two-dimensional CIR model and the bond price!</summary>
<div class="ans">$dx = (\alpha_x - \beta_xx)dt + \sigma_x\sqrt{x}dW_x$, $dy$ similarly, with independent Ws, $r = x + y + \varphi$. $p(t,T) = e^{-\int_t^T\varphi}p_x(t,T)p_y(t,T)$, where $p_x$, $p_y$ are one-factor CIR prices.</div></details>
<details><summary>State and prove the independence lemma!</summary>
<div class="ans">If $(\xi,\mathcal{F})$ is independent of $(\eta,\mathcal{G})$: $\mathbb{E}(\xi\eta|\sigma(\mathcal{F},\mathcal{G})) = \mathbb{E}(\xi|\mathcal{F})\mathbb{E}(\eta|\mathcal{G})$. Proof: on sets of the form $B\cap C$ from independence, then for disjoint unions (algebra), and finally with measure extension for $\sigma(\mathcal{F},\mathcal{G})$.</div></details>
<details><summary>How do you fit the two-dimensional CIR model to today's yield curve?</summary>
<div class="ans">$f(0,T) = \varphi(T) + f_x(0,T) + f_y(0,T)$, where $f = -\partial_T\ln p$. So $\varphi(T) = f(0,T) - f_x(0,T) - f_y(0,T)$.</div></details>
<details><summary>What is the essence of the Duffie–Kan model?</summary>
<div class="ans">If the drift and $\Sigma\Sigma^\top$ are affine in the factors (for example a volatility of $\sqrt{\gamma x + \delta y + \varepsilon}$), then the log bond price is an affine function of the factors, and the coefficients come from Riccati equations.</div></details>
<details><summary>Write down the Ahn–Dittmar–Gallant model and the equation for D!</summary>
<div class="ans">$dx = (k - \Theta x)dt + \Sigma dW$, $r = c^\top x + x^\top dx + \varphi$. Ansatz $e^{A + C^\top x + x^\top Dx}$; $D_t - D\Theta - \Theta^\top D + 2D\Sigma\Sigma^\top D - d = 0$, $D(T) = 0$.</div></details>
<details><summary>How do you solve the matrix Riccati equation?</summary>
<div class="ans">$D = GH^{-1}$, where $(G,H)' = \begin{pmatrix}\Theta^\top & d\\ 2\Sigma\Sigma^\top & -\Theta\end{pmatrix}(G,H)$, $G(T) = 0$, $H(T) = I$. Then $D' = XD + Y - DZD - DU$ is exactly the Riccati equation.</div></details>
<details><summary>Why are at least two factors needed to price a CMS spread option?</summary>
<div class="ans">Its price depends on the volatility of the difference of the two swap rates, which depends on their correlation. In a one-factor model the correlation is 1 and the volatility of the difference is almost 0, so it would greatly underprice the option.</div></details>
</div>
</section>
`;

  // ---------- 1. Tényezők: terhelések és korrelációk ----------
  function vizFactors(root) {
    const f = frame(root, 'Two Gaussian factors: loadings, correlation, slope', 'On the left the contribution of the individual factors to the volatility of the T-year yield (basis points/year): the slow factor (y, blue) moves every maturity, the fast one (x, pink) mainly the short end. On the right the correlation of the yield of the chosen reference maturity with the other maturities: in a two-factor model it falls below 1, in a one-factor model (dashed) it is 1 everywhere.');
    const sTx = slider(f.ctr, { label: 'θx (fast factor)', min: 0.2, max: 3, step: 0.05, value: G0.tx, format: n2 }, upd);
    const sTy = slider(f.ctr, { label: 'θy (slow factor)', min: 0.005, max: 0.3, step: 0.005, value: G0.ty, format: n3 }, upd);
    const sSx = slider(f.ctr, { label: 'σx', min: 0.002, max: 0.03, step: 0.001, value: G0.sx, format: p1 }, upd);
    const sSy = slider(f.ctr, { label: 'σy', min: 0.002, max: 0.03, step: 0.001, value: G0.sy, format: p1 }, upd);
    const sRho = slider(f.ctr, { label: 'ρ (correlation)', min: -0.99, max: 0.99, step: 0.01, value: G0.rho, format: n2 }, upd);
    const sRef = slider(f.ctr, { label: 'Reference maturity', min: 1, max: 30, step: 1, value: 2, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const p = { tx: sTx.value, ty: sTy.value, sx: sSx.value, sy: sSy.value, rho: sRho.value }, ref = sRef.value, m = g2(p);
      const lx = [], ly = [], vt = [], cr = []; for (let T = 0.25; T <= 30.001; T += 0.25) { lx.push([T, m.Lx(T) * 1e4]); ly.push([T, m.Ly(T) * 1e4]); vt.push([T, m.vol(T) * 1e4]); cr.push([T, m.corr(ref, T)]); }
      const ymax = Math.max(...lx.map(q => q[1]), ...ly.map(q => q[1]), ...vt.map(q => q[1])) * 1.15;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'maturity T (years)', format: n0, ticks: 6 }, y: { domain: [0, ymax], label: 'yield volatility (bp/year)', format: n0 },
        legend: [{ label: 'y: σy·By/T', color: C1 }, { label: 'x: σx·Bx/T', color: C2 }, { label: 'total', color: C3 }],
        series: [{ type: 'line', data: vt, color: C3, width: 2.4 }, { type: 'line', data: ly, color: C1, width: 2, dash: '6 4' }, { type: 'line', data: lx, color: C2, width: 2, dash: '6 4' }],
        tooltip: q => `T = ${n2(q[0])}: ${n1(q[1])} bp` });
      const cmin = Math.min(...cr.map(q => q[1]), 0.5);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'maturity T (years)', format: n0, ticks: 6 }, y: { domain: [Math.max(-1, cmin - 0.1), 1.08], label: `correlation with the ${ref}-year yield`, format: n1 },
        legend: [{ label: 'two-factor', color: C1 }, { label: 'one-factor', color: MUTED }, { label: '10 years', color: C4 }],
        series: [{ type: 'hline', value: 1, color: MUTED, dash: '6 4' }, { type: 'line', data: cr, color: C1, width: 2.4 }, { type: 'points', data: [[10, m.corr(ref, 10)]], color: C4, r: 6 }],
        tooltip: q => `T = ${n2(q[0])}: ${n3(q[1])}` });
      const v2 = m.vol(2), v10 = m.vol(10), c210 = m.cov(2, 10), sv = spreadVol(m, 10, 2), atm = sv / Math.sqrt(2 * Math.PI);
      f.out.innerHTML = `<span>σ(2 years) = <b>${n1(v2 * 1e4)} bp</b></span><span>σ(10 years) = <b>${n1(v10 * 1e4)} bp</b></span><span>corr(2, 10) = <b>${n3(m.corr(2, 10))}</b></span><span>σ(S10 − S2) = <b>${n1(sv * 1e4)} bp</b></span><span>1-year ATM spread option ≈ <b>${n1(atm * 1e4)} bp</b></span>`;
      const Lx2 = L(p.tx, 2), Lx10 = L(p.tx, 10), Ly2 = L(p.ty, 2), Ly10 = L(p.ty, 10);
      explain(f.calc, null, [
        ['The loadings (B(T)/T) for the 2-year and the 10-year yield. The loading of the slow factor is close to 1 for both, that of the fast one is small at the long maturity:', String.raw`L_x(2) = ${F(Lx2, 4)},\; L_x(10) = ${F(Lx10, 4)}, \qquad L_y(2) = ${F(Ly2, 4)},\; L_y(10) = ${F(Ly10, 4)}`],
        ['The volatility of the yields (the product of the loading and the factor volatility, with the correlation term):', String.raw`\sigma(T) = \sqrt{L_x^2\sigma_x^2 + L_y^2\sigma_y^2 + 2\rho L_xL_y\sigma_x\sigma_y}: \quad \sigma(2) = ${F(v2 * 1e4, 1)}\text{ bp}, \;\; \sigma(10) = ${F(v10 * 1e4, 1)}\text{ bp}`],
        ['The covariance and the correlation:', String.raw`\mathrm{Cov}(2,10) = ${F(c210 * 1e8, 2)}\text{ bp}^2, \qquad \rho_{2,10} = \frac{${F(c210 * 1e8, 2)}}{${F(v2 * 1e4, 1)}\cdot ${F(v10 * 1e4, 1)}} = ${F(m.corr(2, 10), 3)}`],
        [`The volatility of the slope (10 years − 2 years). In a one-factor model this would be only |σ(10) − σ(2)| = ${n1(Math.abs(v10 - v2) * 1e4)} bp because of the correlation of 1. The price of the ATM option with the Bachelier formula (1 year, without discounting):`, String.raw`\sigma_{10-2} = \sqrt{${F(v10 * 1e4, 1)}^2 + ${F(v2 * 1e4, 1)}^2 - 2\cdot ${F(c210 * 1e8, 2)}} = ${F(sv * 1e4, 1)}\text{ bp}, \qquad \frac{\sigma_{10-2}\sqrt{1}}{\sqrt{2\pi}} = ${F(atm * 1e4, 1)}\text{ bp}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Kétfaktoros CIR: illesztés és felbontás ----------
  function vizCir2(root) {
    const f = frame(root, 'Two-factor CIR: forward curves, fitting and one path', 'On the left the market forward curve of the homework (blue steps), the own forward curves of the two CIR factors (f_x pink, f_y green) and their sum (orange). The shift φ = f^M − f_x − f_y is the difference. On the right one simulated path: x(t), y(t), φ(t) and the short rate r = x + y + φ. The long-run mean of the factors is their starting value (α = β·x₀).');
    const sX0 = slider(f.ctr, { label: 'x₀ (fast factor)', min: 0.0025, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const sBx = slider(f.ctr, { label: 'βx', min: 0.1, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    const sSx = slider(f.ctr, { label: 'σx', min: 0.01, max: 0.2, step: 0.005, value: 0.05, format: p1 }, upd);
    const sY0 = slider(f.ctr, { label: 'y₀ (slow factor)', min: 0.0025, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const sBy = slider(f.ctr, { label: 'βy', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: n2 }, upd);
    const sSy = slider(f.ctr, { label: 'σy', min: 0.005, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const sT = slider(f.ctr, { label: 'Time examined t', min: 0.25, max: 7.25, step: 0.5, value: 3.25, format: n2 }, upd);
    let seed = 2; actionButton(f, 'New path', () => { seed++; upd(); });
    const [Lp, Rp] = twin(f);
    function upd() {
      const x0 = sX0.value, bx = sBx.value, sx = sSx.value, y0 = sY0.value, by = sBy.value, sy = sSy.value, T = sT.value, ax = bx * x0, ay = by * y0;
      const mk = [], fx = [], fy = [], fs = [], ph = [];
      for (let t = 0; t <= 7.5 + 1e-9; t += 0.05) { const a = R.fwd(ax, bx, sx, x0, t), b = R.fwd(ay, by, sy, y0, t), m = mktF(Math.min(t, 7.49)); mk.push([t, m]); fx.push([t, a]); fy.push([t, b]); fs.push([t, a + b]); ph.push([t, m - a - b]); }
      const all = mk.concat(fx, fy, fs).map(q => q[1]), hi = Math.max(...all);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (years)', format: n0, ticks: 8 }, y: { domain: [0, hi * 1.15], label: 'forward rate', format: p1 },
        legend: [{ label: 'f^M', color: C1 }, { label: 'f_x', color: C2 }, { label: 'f_y', color: C3 }, { label: 'f_x + f_y', color: C4 }],
        series: [{ type: 'line', data: fx, color: C2, width: 1.8, dash: '6 4' }, { type: 'line', data: fy, color: C3, width: 1.8, dash: '6 4' }, { type: 'line', data: fs, color: C4, width: 2.2 }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'vline', value: T, color: MUTED, dash: '3 4' }],
        tooltip: q => `t = ${n2(q[0])}: ${p2(q[1])}` });
      const g = rng(13 + seed * 7), dt = 1 / 250, px = [], py = [], pr = [], pp = []; let x = x0, y = y0;
      for (let i = 0; i <= 7.5 * 250; i++) { const t = i * dt; if (i % 5 === 0) { const phi = mktF(Math.min(t, 7.49)) - R.fwd(ax, bx, sx, x0, t) - R.fwd(ay, by, sy, y0, t); px.push([t, x]); py.push([t, y]); pp.push([t, phi]); pr.push([t, x + y + phi]); }
        const xp = Math.max(x, 0), yp = Math.max(y, 0); x = Math.max(0, x + (ax - bx * xp) * dt + sx * Math.sqrt(xp * dt) * normal(g)); y = Math.max(0, y + (ay - by * yp) * dt + sy * Math.sqrt(yp * dt) * normal(g)); }
      const allp = px.concat(py, pr, pp).map(q => q[1]), plo = Math.min(...allp, 0), phi = Math.max(...allp);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (years)', format: n0, ticks: 8 }, y: { domain: [plo - 0.003, phi * 1.1 + 0.002], label: 'interest rate, factors', format: p1 },
        legend: [{ label: 'r = x + y + φ', color: C1 }, { label: 'x', color: C2 }, { label: 'y', color: C3 }, { label: 'φ', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: pp, color: C4, width: 1.6 }, { type: 'line', data: px, color: C2, width: 1.4 }, { type: 'line', data: py, color: C3, width: 1.4 }, { type: 'line', data: pr, color: C1, width: 2.2 }],
        tooltip: q => `t = ${n2(q[0])}: ${p2(q[1])}` });
      const fxT = R.fwd(ax, bx, sx, x0, T), fyT = R.fwd(ay, by, sy, y0, T), fmT = mktF(T), phT = fmT - fxT - fyT;
      const lpx = R.lnP(ax, bx, sx, x0, T), lpy = R.lnP(ay, by, sy, y0, T), lpm = mktLnP(T), intPhi = lpx + lpy - lpm;
      const nux = 2 * ax / (sx * sx), nuy = 2 * ay / (sy * sy), minphi = Math.min(...ph.map(q => q[1]));
      f.out.innerHTML = `<span>f_x = <b>${p3(fxT)}</b>, f_y = <b>${p3(fyT)}</b></span><span>φ(${n2(T)}) = <b>${p3(phT)}</b></span><span>min φ = <b>${p3(minphi)}</b></span><span>Feller: ν_x = <b>${n2(nux)}</b>, ν_y = <b>${n2(nuy)}</b></span>`;
      explain(f.calc, null, [
        [`The own forward rates of the two factors from the CIR formula (\\(f = -\\partial_T\\ln p\\)), at t = ${n2(T)}:`, String.raw`f_x(0,${F(T, 2)}) = ${pTex(fxT, 3)}, \qquad f_y(0,${F(T, 2)}) = ${pTex(fyT, 3)}`],
        ['The shift from the market forward rate:', String.raw`\varphi(${F(T, 2)}) = f^M - f_x - f_y = ${pTex(fmT, 2)} - ${pTex(fxT, 3)} - ${pTex(fyT, 3)} = ${pTex(phT, 3)}`],
        ['Check on the bond prices: because of independence the log price is a sum, so the integral of the shift is the difference of the log prices.', String.raw`\int_0^{${F(T, 2)}}\varphi = \ln p_x + \ln p_y - \ln p^M = ${F(lpx, 5)} + (${F(lpy, 5)}) - (${F(lpm, 5)}) = ${F(intPhi, 5)}`],
        [minphi < 0 ? `The shift is negative somewhere (min ${p3(minphi)}), so the short rate can be negative there if x + y is small enough. It is worth choosing the factors so that f_x + f_y remains below the market curve.` : 'The shift is non-negative everywhere, so r = x + y + φ ≥ 0. The Feller ratios:', String.raw`\nu_x = \frac{2\alpha_x}{\sigma_x^2} = ${F(nux, 2)}, \qquad \nu_y = \frac{2\alpha_y}{\sigma_y^2} = ${F(nuy, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Kvadratikus Gauss: Riccati, GH⁻¹, hozamgörbe ----------
  function vizQuad(root) {
    const f = frame(root, 'Quadratic Gaussian model in one dimension: r = x²', 'The factor x is an Ornstein–Uhlenbeck process (θ mean reversion, μ mean, σ volatility), and the interest rate is r = x², which is never negative. On the left the coefficient D(τ): the closed formula of the GH⁻¹ linearisation (line) and a Runge–Kutta solution (points), as well as C(τ). On the right the yield curve of the model and the short rate x₀².');
    const sTh = slider(f.ctr, { label: 'θ', min: 0.05, max: 2, step: 0.05, value: 0.3, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'σ (volatility of x)', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: n3 }, upd);
    const sMu = slider(f.ctr, { label: 'μ (long-run mean of x)', min: 0, max: 0.3, step: 0.01, value: 0.2, format: n2 }, upd);
    const sX0 = slider(f.ctr, { label: 'x₀', min: -0.3, max: 0.3, step: 0.01, value: 0.15, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'Maturity examined T', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const th = sTh.value, s = sS.value, mu = sMu.value, x0 = sX0.value, T = sT.value, d = 1;
      const sol = quadRK(th, s, d, mu, 30, 600), cl = [], pts = [], cc = [];
      for (let i = 0; i <= 300; i++) { const tau = i * 0.1; cl.push([tau, quadClosedD(th, s, d, tau)]); }
      sol.forEach((q, i) => { if (i % 40 === 0) pts.push([q[0], q[1]]); cc.push([q[0], q[2]]); });
      const w = Math.sqrt(th * th + 2 * s * s * d), Dinf = -d / (w + th), all = cl.concat(cc).map(q => q[1]), lo = Math.min(...all), hi = Math.max(...all, 0);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'τ = T − t (years)', format: n0, ticks: 6 }, y: { domain: [lo - (hi - lo) * 0.1, hi + (hi - lo) * 0.1 + 0.01], label: 'coefficient', format: n2 },
        legend: [{ label: 'D: GH⁻¹ closed', color: C1 }, { label: 'D: Runge–Kutta', color: C4 }, { label: 'C(τ)', color: C2 }, { label: 'D∞', color: MUTED }],
        series: [{ type: 'hline', value: Dinf, color: MUTED, dash: '3 4' }, { type: 'line', data: cc, color: C2, width: 2, dash: '6 4' }, { type: 'line', data: cl, color: C1, width: 2.4 }, { type: 'points', data: pts, color: C4, r: 4 }],
        tooltip: q => `τ = ${n1(q[0])}: ${n4(q[1])}` });
      const ys = []; let yT = 0, AT = 0, CT = 0, DT_ = 0;
      sol.forEach(q => { if (q[0] > 0) { const y = -(q[3] + q[2] * x0 + q[1] * x0 * x0) / q[0]; ys.push([q[0], y]); if (Math.abs(q[0] - T) < 1e-9) { yT = y; AT = q[3]; CT = q[2]; DT_ = q[1]; } } });
      const yall = ys.map(q => q[1]).concat([x0 * x0]), ylo = Math.min(...yall), yhi = Math.max(...yall), pad = (yhi - ylo) * 0.15 + 0.002;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'maturity T (years)', format: n0, ticks: 6 }, y: { domain: [Math.min(0, ylo - pad), yhi + pad], label: 'yield', format: p1 },
        legend: [{ label: 'y(0, T)', color: C1 }, { label: 'r₀ = x₀²', color: C2 }, { label: 'μ² + σ²/(2θ)', color: MUTED }],
        series: [{ type: 'hline', value: mu * mu + s * s / (2 * th), color: MUTED, dash: '3 4' }, { type: 'hline', value: x0 * x0, color: C2, dash: '6 4' }, { type: 'line', data: ys, color: C1, width: 2.4 }, { type: 'points', data: [[T, yT]], color: C4, r: 6 }],
        tooltip: q => `T = ${n1(q[0])}: ${p3(q[1])}` });
      const Dc = quadClosedD(th, s, d, T), sh = Math.sinh(w * T), ch = Math.cosh(w * T), P = Math.exp(AT + CT * x0 + DT_ * x0 * x0);
      f.out.innerHTML = `<span>r₀ = x₀² = <b>${p2(x0 * x0)}</b></span><span>D(${T}) = <b>${n4(Dc)}</b></span><span>C(${T}) = <b>${n4(CT)}</b></span><span>p(0, ${T}) = <b>${n4(P)}</b></span><span>y(0, ${T}) = <b>${p3(yT)}</b></span>`;
      explain(f.calc, null, [
        ['The linearised system in τ (in one dimension Θ = θ, ΣΣᵀ = σ², d = 1). The eigenvalues of the matrix are ±ω:', String.raw`\frac{d}{d\tau}\begin{pmatrix}G\\ H\end{pmatrix} = \begin{pmatrix}-\theta & -d\\ -2\sigma^2 & \theta\end{pmatrix}\begin{pmatrix}G\\ H\end{pmatrix}, \quad \omega = \sqrt{\theta^2 + 2\sigma^2d} = \sqrt{${F(th, 2)}^2 + 2\cdot ${F(s, 3)}^2} = ${F(w, 5)}`],
        ['The matrix exponential for the initial values G(0) = 0, H(0) = 1 (sinh, cosh), and D = G/H:', String.raw`\begin{gathered}G = -\frac{d\,\sinh\omega\tau}{\omega}, \qquad H = \cosh\omega\tau + \frac{\theta}{\omega}\sinh\omega\tau \\[3pt] D(${T}) = \frac{-\sinh(${F(w * T, 3)})}{${F(w, 4)}\cosh(${F(w * T, 3)}) + ${F(th, 2)}\sinh(${F(w * T, 3)})} = \frac{${F(-sh, 3)}}{${F(w * ch + th * sh, 3)}} = ${F(Dc, 5)}\end{gathered}`],
        [`The Runge–Kutta solution gives the same (${n4(DT_)}). C and A from the linear equations (k = θμ = ${n3(th * mu)}), numerically:`, String.raw`C(${T}) = ${F(CT, 5)}, \qquad A(${T}) = ${F(AT, 5)}`],
        ['The bond price and the yield from the exponential-quadratic formula:', String.raw`p(0,${T}) = e^{A + Cx_0 + Dx_0^2} = e^{${F(AT, 4)} + (${F(CT, 4)})\cdot ${F(x0, 2)} + (${F(DT_, 4)})\cdot ${F(x0, 2)}^2} = ${F(P, 5)}, \quad y = ${pTex(yT, 3)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['kamat/tobbfaktor'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        x: ['x(t)', 'First factor (quickly mean-reverting, or CIR factor).'], y: ['y(t)', 'Second factor (slowly mean-reverting).'], phi: ['φ(t)', 'Deterministic shift for fitting today\'s curve.'], r: ['r(t)', 'Short rate.'],
        px: ['p_x(t, T)', 'The one-factor bond price of factor x: 𝔼*[e^{−∫x}].'], py: ['p_y(t, T)', 'The one-factor bond price of the factor y.'], fx: ['f_x', 'The own forward curve of the factor x.'], fy: ['f_y', 'The own forward curve of the factor y.'], fM: ['f^M', 'The forward curve of the market.'],
        al: ['α', 'The constant term of the CIR drift.'], be: ['β', 'Speed of mean reversion (CIR).'], sig: ['σ', 'Factor volatility.'], th: ['θ', 'Speed of mean reversion (Gaussian factor).'], rho: ['ρ', 'The correlation of the Wiener processes driving the factors.'],
        Th: ['Θ', 'Mean reversion matrix in the quadratic model.'], Sig: ['Σ', 'Diffusion matrix; ΣΣᵀ is the covariance matrix.'], D: ['D(t)', 'The coefficient matrix of the quadratic term (symmetric).'], C: ['C(t)', 'The coefficient vector of the linear term.'], A: ['A(t)', 'The constant term.'],
        G: ['G, H', 'The auxiliary matrices of the linearisation of the Riccati equation: D = GH⁻¹.'], dm: ['d(t)', 'The quadratic coefficient of the interest rate (positive definite).'], cv: ['c(t)', 'The linear coefficient vector of the interest rate.'], kv: ['k(t)', 'The constant part of the drift of the factor.'],
        F: ['𝓕', 'σ-algebra: the available information.'], E: ['𝔼', 'Expected value.'], xi: ['ξ', 'Integrable random variable (in the lemma).'], eta: ['η', 'Integrable random variable (in the lemma).'],
        gam: ['γ, δ, ε', 'The coefficients of the Duffie–Kan volatility: √(γx + δy + ε).'], om: ['ω', '√(θ² + 2σ²d): the eigenvalue of the linearised system.'], nu: ['ν', 'Feller ratio: 2α/σ².'], L: ['L(T)', 'Loading: B(T)/T.'], S: ['S_n', 'n-year swap rate (CMS rate).'],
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
        ['factor', 'Factor', 'An unobserved state variable from which the yield curve can be calculated.'], ['principal component', 'Principal component analysis', 'Breaking down the joint movement of correlated variables into uncorrelated directions.'], ['loading', 'Loading', 'The sensitivity of the yield to the factor: B(T)/T.'],
        ['slope', 'Slope', 'The difference between the long and the short yield; the tilt of the curve.'], ['curvature', 'Curvature', 'The deviation of the middle maturities from the average of the short and the long end.'], ['affin', 'Affine model', 'The log bond price is an affine function of the factors.'],
        ['Duffie–Kan', 'Duffie–Kan model', 'General affine factor model: affine drift and affine covariance matrix.'], ['quadratic Gaussian', 'Quadratic Gaussian model', 'Gaussian factors, the interest rate is a quadratic function of the factors (Ahn–Dittmar–Gallant).'], ['Riccati', 'Riccati equation', 'A differential equation with a quadratic term; it is linearised by D = GH⁻¹.'],
        ['independence lemma', 'Independence lemma', '𝔼(ξη | σ(𝓕, 𝓖)) = 𝔼(ξ|𝓕)𝔼(η|𝓖) if (ξ, 𝓕) is independent of (η, 𝓖).'], ['G2++', 'G2++', 'A two-factor, correlated Gaussian model with a deterministic shift (Brigo–Mercurio).'], ['CMS', 'CMS rate', 'The par swap rate of a given term as it stands in the market on the fixing day.'],
        ['Bachelier', 'Bachelier formula', 'An option price with normal (absolute) volatility: at the money σ√T/√(2π).'], ['ISDA', 'ISDA', 'International Swaps and Derivatives Association: the standard of derivatives master agreements.'], ['steepener', 'Steepener', 'A position or note betting on the yield curve becoming steeper.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizFactors(c.querySelector('#viz-factors')); vizCir2(c.querySelector('#viz-cir2')); vizQuad(c.querySelector('#viz-quad'));
      wireJumps(c);
    },
  };
})();
