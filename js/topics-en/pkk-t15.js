/* English version of js/topics/pkk-t15.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normInv } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const N = normCdf;

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  // Black–Scholes vételi opció
  function call(S, K, T, r, s) { const d1 = (Math.log(S / K) + (r + s * s / 2) * T) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T); return S * N(d1) - K * Math.exp(-r * T) * N(d2); }
  // regularizált nem teljes béta-függvény (Numerical Recipes), a Student-t farokvalószínűséghez
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break; }
    return h; }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const tTwoTail = (t, nu) => ibeta(nu / 2, 0.5, nu / (nu + t * t)); // P(|T| > t)
  const normTwoTail = k => 2 * (1 - N(k));
  const sci = v => { if (v === 0) return '0'; const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); return e >= -3 ? fmtTex(v, 6) : `${fmtTex(m, 3)}\\cdot 10^{${e}}`; };
  const yrs = v => (v >= 1e6 ? n0(v / 1e6) + ' million' : v >= 1e4 ? n0(v) : v >= 10 ? n0(v) : n1(v));

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    ltcm: { w: 900, h: 340, aria: 'LTCM\'s convergence arbitrage and the collateral chain reaction',
      nodes: { L: party(450, 45, 'LTCM hedge fund', 'very high leverage', 'me', 230), X: party(140, 165, 'Bond X', 'less liquid: buys it', 'mkt', 200),
        Y: party(760, 165, 'Bond Y', 'liquid: sells it (short)', 'mkt', 200), B: party(450, 255, 'Partnerbankok', 'repo, collateral agreement', 'bank', 250) },
      edges: [{ from: 'L', to: 'X', label: 'purchase (long)', color: 'c1' }, { from: 'L', to: 'Y', label: 'short', color: 'c3' },
        { from: 'B', to: 'L', label: 'additional margin', color: 'c2', lane: -1 }, { from: 'L', to: 'B', label: 'collateral', color: 'c4', lane: -1 }],
      notes: [{ x: 450, y: 325, text: '1998: Russia\'s default → flight to liquidity: price of X ↓, price of Y ↑ → margin calls on both legs' }],
      caption: 'Hull\'s Business Snapshot 16.1. Of two bonds with the same payoff, LTCM bought the less liquid (cheaper) X, sold the liquid Y, and waited for the prices to converge. When interest rates changed, the collateral needs of the two legs would have cancelled each other. After the Russian default of August 1998, however, investors fled into liquid securities: the price of X fell and that of Y rose, so collateral had to be posted on both legs. LTCM had stress tested earlier “flight to quality” episodes, but not the knock-on effect: many funds held similar positions and closed them at the same time, which amplified the shock. The loss was about 4 billion dollars.' },
    traffic: { w: 900, h: 240, aria: 'Traffic light options',
      nodes: { I: party(190, 115, 'Life insurer, pension fund', 'aim: “green light” status', 'mkt', 240), D: party(710, 115, 'Derivative dealer', 'writer of the option', 'bank', 200) },
      edges: [{ from: 'I', to: 'D', label: 'option premium (cheap)', color: 'c2', lane: -1 }, { from: 'D', to: 'I', label: 'payoff in the regulatory scenario', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 222, text: 'red scenario (DFSA, 2001): interest rate −70 bp, shares −12%, real estate −8%; yellow: −100 bp, −30%, −12%' }],
      caption: 'Hull\'s Business Snapshot 16.2: in 2001 the Danish supervisor (DFSA) tested insurers and pension funds with scenarios fixed in advance. Dealers offered them cheap options that pay exactly in these scenarios, so the institution passed the test without becoming safer against similar but not exactly identical shocks. The lesson: every scenario represents a whole family of possible outcomes, and the test can be gamed.' },
    icaap: { w: 900, h: 300, aria: 'The ICAAP–SREP dialogue and the supervisory stress test',
      nodes: { E: party(450, 45, 'EBA, EKB', 'common scenario, methodology', 'mkt', 250), B: party(160, 170, 'Bank', 'ICAAP, ILAAP, internal stress test', 'bank', 240), F: party(740, 170, 'Supervisor', 'MNB / EKB: SREP', 'ccp', 210), Pb: party(450, 270, 'Public', 'Pillar 3, publication of results', 'mkt', 270) },
      edges: [{ from: 'E', to: 'B', label: 'scenario', color: 'c4' }, { from: 'B', to: 'F', label: 'ICAAP documentation, results', color: 'c1', lane: -1 }, { from: 'F', to: 'B', label: 'P2R, P2G, measures', color: 'c2', lane: -1 },
        { from: 'E', to: 'F', label: 'quality assurance', color: 'c4', dash: '5 4' }, { from: 'F', to: 'Pb', color: 'muted', dash: '4 4' }],
      caption: 'In Pillar 2 the stress test works from two directions. In its own ICAAP (internal capital adequacy assessment) the bank prepares scenarios itself and shows that it has enough capital for these too. In the SREP (supervisory review) the supervisor evaluates this, and on the basis of the common, supervisory stress test (EBA/ECB) sets a Pillar 2 capital guidance (P2G). According to PKK lecture 12 this is a continuous dialogue: the bank must be able to defend its methods.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 15</p>
  <h1>Stress testing: scenarios, reverse stress tests and regulation</h1>
  <p class="hero-lead">VaR and ES learn from the past: they do not see what the observation period does not contain. The stress test fills this gap: it asks what happens to the bank in extreme but conceivable events. This topic presents the ways of producing scenarios, the reverse stress test, the use of the results (including their combination with VaR), the principles of stress testing, and the regulatory application from the ICAAP through the EBA stress test to stressed VaR.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\Delta V = V(x_0 + \Delta x^{\text{stress}}) - V(x_0)}, \qquad \htmlClass{c-prem}{\max_{\Delta x}\ \big[-\Delta V(\Delta x)\big] \ \text{ subject to } \ \Delta x \in \text{plausible range}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>scenario analysis: given shock → loss</span><span><i class="c-prem-bg"></i>reverse stress test: given loss (failure) → what shock causes it?</span></div>
  </div>
  <ol class="story">
    <li><a href="#t15-miert"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 40 8, 60 8 C 80 8, 90 56, 112 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 54 C 30 52, 40 14, 60 14 C 80 14, 90 50, 112 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M100 30 V56" stroke="var(--hero-accent)" stroke-dasharray="3 3"/></svg><b>1. Why?</b><span>fat tails, limits of VaR</span></a></li>
    <li><a href="#t15-forg"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="14" y="12" width="20" height="44"/></g><g fill="currentColor" opacity=".45"><rect x="44" y="30" width="20" height="26"/><rect x="74" y="24" width="20" height="32"/></g></svg><b>2. Scenarios</b><span>one and several variables</span></a></li>
    <li><a href="#t15-ford"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M100 32 H24" stroke="var(--hero-accent)" stroke-width="3"/><path d="M34 22 L22 32 L34 42" stroke="var(--hero-accent)" stroke-width="3" fill="none"/><circle cx="104" cy="32" r="8" fill="currentColor" opacity=".5"/></svg><b>3. Reverse</b><span>what would bring us down?</span></a></li>
    <li><a href="#t15-szab"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 14 L40 20 L70 40 L110 46" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 52 H110" stroke="currentColor" stroke-dasharray="4 4"/></svg><b>4. Regulation</b><span>ICAAP, EBA, SVaR</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t15-hatter">Theory</a><a href="#t15-miert">Why is it needed?</a><a href="#t15-tipus">Types</a><a href="#t15-forg">Scenarios</a><a href="#t15-teljes">Complete, dynamic</a> <a href="#t15-ford">Reverse stress test</a><a href="#t15-eredm">Results</a><a href="#t15-elvek">Principles</a><a href="#t15-szab">Regulation</a><a href="#t15-makro">Macro stress test</a><a href="#t15-folyamat">Process</a><a href="#t15-hibak">Mistakes</a><a href="#t15-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t15-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Stress test</b><i>stress testing</i><p>Estimating how a portfolio or a whole institution would perform in extreme but plausible market or economic circumstances. The question is not “how much can we lose with a probability of 99%” but “what happens if…”.</p></div>
  <div><b>Sensitivity analysis</b><i>one factor at a time</i><p>The simplest stress test: we move a single risk factor (for example the yield curve by 100 basis points) and leave the others unchanged. It is easy to calculate and compare, but does not take into account that in a crisis many factors move at the same time.</p></div>
  <div><b>Scenario analysis</b><i>expert estimates</i><p>Several risk factors move at the same time, consistently with each other, according to a historical (for example 2008) or a hypothetical scenario (for example “the forint weakens by 25%, interest rates rise by 300 bp”).</p></div>
  <div><b>Reverse stress test</b><i>reverse stress testing</i><p>It asks the question the other way round: it starts from a given, unacceptable outcome (failure, breach of the capital requirement) and looks for the scenarios that lead to it. It reveals hidden risks and interactions between risks.</p></div>
  <div><b>Core and peripheral variables</b><i>core vs. peripheral variables</i><p>A scenario usually prescribes only a few main variables (core variables, for example the share index). The others (peripheral variables: credit spreads, exchange rates…) are either taken as zero or estimated from the core variables: this is the conditional stress test.</p></div>
  <div><b>Knock-on effect</b><i>second-round effect</i><p>The second round after the direct loss: other institutions also react in the same way (they sell, ask for collateral, hoard liquidity), which amplifies the shock. The dynamic scenario takes this into account too.</p></div>
  <div><b>Subjective and objective probability</b><i>subjective vs. objective</i><p>Objective: from observed frequency (the 500 days of historical simulation). Subjective: a personal judgement, a “degree of belief”, not based on data. The probability of stress scenarios is subjective.</p></div>
  <div><b>Stressed VaR</b><i>sVaR</i><p>A VaR calculated with the data of a past 12-month (250-day) stress period. Since Basel 2.5 (2009), the market risk capital of banks using the internal model has been based on the sum of the normal and the stressed VaR.</p></div>
  <div><b>ICAAP, ILAAP and SREP</b><i>Pillar 2</i><p>ICAAP: the bank's internal capital adequacy assessment process; ILAAP: the same for liquidity. SREP: the supervisory review and evaluation process. The stress test is a compulsory element of all three.</p></div>
  <div><b>Baseline and stress scenario</b><i>baseline vs. adverse</i><p>In the supervisory stress test the baseline scenario is the most likely economic path, and the adverse scenario is a severe but plausible recession. The result is the change in the capital ratio along the two paths, for several years ahead.</p></div>
  <div><b>Satellite model</b><i>from macro variables to bank risk</i><p>A statistical model that translates macroeconomic variables (GDP, unemployment, interest rate) into bank risk parameters (probability of default, LGD, interest income). It is the engine of macro stress tests.</p></div>
  <div><b>Fat tail</b><i>fat tails</i><p>In true return distributions extreme moves are much more frequent than the normal distribution predicts (Topics 8 and 9). This is why it is not enough to calculate VaR from the normal distribution.</p></div>
</div>

<h3>A little history</h3>
<p>On 19 October 1987 (Black Monday) the S&amp;P 500 index fell by 22.3 standard deviations in a single day. With a normal distribution a move of this size would not occur even in the lifetime of the universe; yet it happened. Hull's Table 8.1 shows the same for exchange rates: a daily move of five standard deviations occurs on average once in five years, although with a normal distribution it should occur roughly once in seven thousand years. This is where stress testing started: banks began to ask what would happen if 1987 were repeated.</p>
<p>In 1998 the hedge fund Long-Term Capital Management (LTCM) carried out stress tests but did not model the knock-on effect of the “everyone flees at once” type, and collapsed. In 2007–2008 many saw that the American real estate bubble would burst; what they did not foresee was that many institutions would lose at the same time, which causes a flight to quality, a liquidity crisis and an explosion of credit spreads. In the spring of 2009 the American Fed (SCAP, then CCAR from 2011) and the European CEBS (the predecessor of the EBA) tested the large banks with a common scenario. The credibility of the first European tests was damaged by the fact that the Irish banks in 2010 and the Belgian–French Dexia in the summer of 2011 passed them, and then needed a state rescue within months. Since then the supervisory stress test has been stricter, and a capital requirement (P2G) also depends on it.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>It looks forward, not back</strong><p>VaR/ES is estimated from past data; the stress test also examines events that did not happen in the observation period but can happen.</p></div>
  <div class="tile t2"><strong>The quality of the scenario is what matters</strong><p>A plausible, complete (including the peripheral variables and the knock-on effect) and dynamic (the bank and the market react) scenario is needed. Without the involvement of senior management the result is not taken seriously.</p></div>
  <div class="tile t3"><strong>It has to lead to a decision</strong><p>A stress test is worth something if it has consequences: restructuring positions, hedging, raising capital, limits, a contingency plan. This is why the regulator ties the capital requirement to the result.</p></div>
</div>

<details class="derive"><summary>Derivation: conditional stress test, the plausibility of the scenario and building stress scenarios into VaR</summary>
<p><b>1. Conditional stress test.</b> Let $x$ be the core variable (for example the return of the share index) and $y$ a peripheral variable, with a joint normal distribution. If we shock the core variable by $\Delta x$, the conditional expected value of the peripheral variable is the regression:</p>
$$\mathbb{E}[\Delta y \mid \Delta x] = \beta\,\Delta x, \qquad \beta = \rho\,\frac{\sigma_y}{\sigma_x}$$
<p>For several core and peripheral variables, in vector form, $\mathbb{E}[\Delta y \mid \Delta x] = \Sigma_{yx}\Sigma_{xx}^{-1}\Delta x$ (Kupiec, 1999). The “broken arrow” method of Kim and Finger (2000) differs only in that it estimates the correlation $\rho$ and the standard deviations from a stress period, because correlations rise in a crisis. If we take the peripheral variables as zero ($\beta = 0$), the scenario is incomplete and we typically underestimate the loss.</p>
<p><b>2. Why is it not good to magnify a mild period?</b> If we magnify every move of a moderately bad past period by a factor of $\lambda$ ($\Delta x \to \lambda\Delta x$), the standard deviations grow by a factor of $\lambda$, but the correlations remain unchanged, since $\text{corr}(\lambda X, \lambda Y) = \text{corr}(X, Y)$. In a crisis, however, correlations rise too, so the magnified scenario overestimates diversification.</p>
<p><b>3. The reverse stress test as an optimisation.</b> We look for the change $\Delta x$ that causes the largest loss but is still plausible. We can measure plausibility with bounds (in Hull's Example 16.1: $40 \le S \le 60$, $10\% \le \sigma \le 30\%$) or with the Mahalanobis distance of the shock:</p>
$$\max_{\Delta x}\ \big[-\Delta V(\Delta x)\big] \quad\text{subject to}\quad \Delta x^{\top}\Sigma^{-1}\Delta x \le c^2$$
<p>If $\Delta V$ is linear ($\Delta V = \delta^{\top}\Delta x$), the solution has a closed form: the worst shock is $\Delta x^* = -c\,\Sigma\delta/\sqrt{\delta^{\top}\Sigma\delta}$, and the loss is $c\sqrt{\delta^{\top}\Sigma\delta}$, that is, $c$ times the standard deviation of the portfolio. This shows the connection with VaR: with a normal distribution and $c = z_q$, the loss of the worst plausible scenario is exactly the VaR. For a nonlinear portfolio (options) a numerical search is needed (Hull: Excel Solver), and with many variables a reduction of dimension (5–10 key variables or principal components).</p>
<p><b>4. The “multiplier” type of reverse test.</b> Magnifying the moves $\Delta x^{\text{hist}}$ of a past scenario by a factor of $\lambda$, we look for the $\lambda^*$ at which the loss reaches the capital: $-\Delta V(\lambda^*\Delta x^{\text{hist}}) = \text{equity}$. In the linear case $\lambda^* = \text{equity}/(-\delta^{\top}\Delta x^{\text{hist}})$. Hull's example: the bank would survive a repetition of 2008, but not moves 50% larger.</p>
<p><b>5. Stress scenarios in VaR (Berkowitz).</b> Let there be $n_s$ stress scenarios with a total subjective probability of $p$, and $n_v$ historical scenarios, each with a probability of $(1-p)/n_v$. We sort the losses in decreasing order and add up the probabilities starting from the worst. The VaR at level $q$ is the first loss at which the cumulative probability exceeds $1-q$; the ES is the weighted average of the worst $1-q$ probability mass:</p>
$$\text{VaR}_q = \min\Big\{L_{(m)} : \sum_{j \le m} \pi_{(j)} > 1 - q\Big\}, \qquad \text{ES}_q = \frac{1}{1-q}\sum_{j}\pi_{(j)}^{*}\,L_{(j)}$$
<p>where $\pi^*$ is the part of the probabilities cut off so that their sum is at most $1-q$.</p>
</details>

<h3>The assumptions of stress testing, and why they are needed</h3>
<div class="assume">
<p><b>1. The scenario is extreme but plausible.</b> If it is too mild, it says nothing new compared with VaR; if it is implausible (for example every market falls by 90% at the same time), the management waves it aside (“there are always one or two scenarios that sink us”). The yardstick of plausibility can be the past (something like this has already happened), expert judgement or statistical distance (Mahalanobis).</p>
<p><b>2. The portfolio is unchanged at the moment of the shock (static balance sheet).</b> When calculating the immediate effect we fix the positions; in the supervisory stress test (EBA) the structure of the balance sheet does not change for three years. This makes the result comparable, but in reality the bank would adapt (hedge, reduce the exposure) and the market would react; this is why dynamic scenarios are needed too.</p>
<p><b>3. The portfolio can be fully revalued with the shocked variables.</b> For small moves the delta (and gamma) approximation is enough, but the moves of a stress test are so large that the approximation with Greeks is unreliable (Hull). Full revaluation is therefore needed, which is computationally demanding for option books.</p>
<p><b>4. The behaviour of the peripheral variables can be estimated from the core variables.</b> This makes the conditional stress test complete. The regression, however, gives a relationship estimated in a calm period; in a crisis correlations change, so an estimate from a stress period (broken arrow) is needed.</p>
<p><b>5. The relationship between the macro variables and the bank risk parameters is stable.</b> The satellite models of macro stress tests (GDP → probability of default) are built on past data. If the crisis is of a different nature (for example the pandemic of 2020 with state support), the relationship can differ.</p>
<p><b>6. The probability of the scenarios can be given at least roughly.</b> Building the results into VaR (Berkowitz) requires subjective probabilities. People estimate rare events badly, so Hull suggests categories given in advance (0.05%, 0.2%, 0.5%).</p>
</div>
</section>

<section class="sec" id="t15-miert">
<h2><span class="num">1</span>Why is a stress test needed besides VaR?</h2>
<p>Hull lists three methods with which the VaR/ES calculation goes beyond the assumption that “the future = a random sample of the recent past”: <b>volatility scaling</b> (more extreme outcomes when volatility is high), <b>extreme value theory</b> (extending the tail of the historical distribution) and <b>stressed VaR</b> (the effect of a particularly difficult 250-day period in the past). All three remain backward-looking: they do not see what did not happen in the observation period and is substantially different from earlier events. The stress test tries to make up for this weakness.</p>
<div class="viz" id="viz-tail"></div>
</section>

<section class="sec" id="t15-tipus">
<h2><span class="num">2</span>Types of stress test</h2>
<table class="t"><tr><th>Szempont</th><th>Type</th><th>What does it do?</th></tr>
<tr><td rowspan="3">Mi a sokk?</td><td>Sensitivity analysis</td><td>one factor moves (for example a +100 bp parallel shift of the yield curve)</td></tr>
<tr><td>Scenario analysis</td><td>several factors together, according to a historical or hypothetical scenario</td></tr>
<tr><td>Reverse stress test</td><td>looks for the scenario that belongs to a given (unacceptable) outcome</td></tr>
<tr><td rowspan="2">Who calculates it?</td><td>Bottom-up</td><td>the bank with its own models and data (EBA test)</td></tr>
<tr><td>Top-down</td><td>the supervisor or central bank with a uniform model for every bank (MNB macro stress test)</td></tr>
<tr><td rowspan="2">Mire?</td><td>Solvency stress test</td><td>is the capital enough for the losses (CET1 ratio at the end of the scenario)</td></tr>
<tr><td>Liquidity stress test</td><td>do the liquid assets cover the outflow (LCR: 30-day stress, ILAAP)</td></tr>
<tr><td rowspan="2">Milyen szinten?</td><td>Microprudential</td><td>the survival of one institution</td></tr>
<tr><td>Macroprudential</td><td>the system as a whole, with second-round and contagion effects (Topic 14)</td></tr></table>
<p>According to PKK lecture 12, the regulation has the following layers: in Pillar 1 the stress test requirement is “vague” (sensitivity analysis); in Pillar 2 a separate stress testing system has to be set up for economic capital; sensitivity analysis is needed for everyone, and for larger institutions scenario analysis is a compulsory element of the ICAAP; it has to be calculated and evaluated at least once a year and reported to the management; ICAAP capital has to be held for a mild economic recession, and dealing with more severe ones is left to the bank's discretion.</p>
</section>

<section class="sec" id="t15-forg">
<h2><span class="num">3</span>Producing the scenarios</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Shocking one variable</span>$$\Delta x_k = \text{large},\quad \Delta x_{j\neq k} = 0$$<p>Hull's examples: a ±100 bp parallel shift of the yield curve; ±50% of implied volatilities; share index ±10%; exchange rate of a main currency ±6%, of a smaller currency ±20%. The move is so large that the delta–gamma approximation is already unreliable.</p></div>
  <div class="fcard"><span class="flabel">Historical scenario</span>$$\Delta x = \Delta x^{\text{hist}}\ (\text{for example } 1987.10.19.)$$<p>Every market variable receives the move of a past extreme day or period: 19 October 1987 (−22.3 standard deviations), 8 January 1988 (6.8 standard deviations), 11 September 2001, 15 September 2008 (Lehman), March 2020 (the Dow Jones −7.79%, −9.99%, −12.93% on three days). The volatilities have to be shocked too.</p></div>
  <div class="fcard"><span class="flabel">Management (hypothetical) scenario</span>$$\text{“What can go wrong?”}$$<p>A committee of senior managers and economists, who know the market, political and economic situation. According to Clemen and Winkler a good committee has 3–5 members with different backgrounds who hold a real debate. According to Hull these are the most useful scenarios, and they are what makes the management “buy into” the stress test.</p></div>
</div>
<p>A management scenario does not have to be particularly original: in 2005–2006 many saw that there was a bubble in the American housing market. A simple scenario, “house prices fall by 20–30% nationwide”, would have revealed a lot. History does not repeat itself exactly (partly because market participants learn from earlier crises), so past scenarios have to be adapted to the present situation.</p>
<h3>Core and peripheral variables: the conditional stress test</h3>
<p>A management scenario usually prescribes only a few core variables (“the stock market falls by 30%”). The values of the other variables (credit spreads, exchange rate, interest rates) can be given in three ways: we take them as zero (incomplete, underestimates), we estimate them with a regression on the core variables (conditional stress test, Kupiec), or we run the regression with correlations from a stress period (Kim–Finger “broken arrow”). In the chart you can compare the three on the treasury book of our own example bank.</p>
<div class="viz" id="viz-cond"></div>
</section>

<section class="sec" id="t15-teljes">
<h2><span class="num">4</span>Complete and dynamic scenarios</h2>
<p>Besides the direct effect the scenario also has to include the <b>knock-on effects</b>: that the shock hits many institutions in the same way, and these react in the same way. In 2007 this led to the flight to quality, the liquidity crisis and the surge in credit spreads; in 1998 it was the end of LTCM.</p>
<div class="deal" data-deal="ltcm"></div>
<p>Ideally the scenario is <b>dynamic</b>: it also includes the reaction of the institution carrying out the stress test and of the other participants. Hull's example: a bank has written call options and keeps a delta-neutral hedge. If the price of the underlying jumps, an immediate loss arises, and to stay delta neutral a lot of the underlying has to be bought at a high price. Since volatility is typically high after such a shock (with large moves up and down), further hedging will be particularly expensive too. A static scenario does not see this second round.</p>
</section>

<section class="sec" id="t15-ford">
<h2><span class="num">5</span>Reverse stress test</h2>
<p>The reverse stress test uses a computational procedure to look for the scenarios that lead to the failure of the financial institution (or to an unacceptable loss). Many supervisors now require it. Its advantage is that the scenarios examined do not depend on the imagination of the risk manager: the procedure itself shows the weak points of the portfolio, including nonlinear, “hidden” combinations.</p>
<p><b>Hull's Example 16.1.</b> An institution holds four European call option positions on the same product: the price is 50 dollars, the risk-free rate 3%, the volatility 20%, and there is no dividend. Positions (thousands), strikes and terms: +250 (50; 1 year), −125 (60; 1.5 years), −75 (40; 0.8 years), −50 (55; 0.5 years). Today's value of the position is −25.90 thousand dollars. (In the table Hull writes million dollars, but 250 thousand options at a price of 4.71 dollars are 1176.67 thousand dollars, so here we calculate in thousand dollars.) We restrict the one-day changes: the price can stay between 40 and 60, the volatility between 10% and 30%. The worst case obtained with Solver: the volatility falls to 10%, the price to 45.99, and the loss is 289.38. If the lower bound of the volatility is 20% (because it is unlikely that volatility collapses together with an 8% price fall), the worst case is a loss of 87.19 at a price of 42.86.</p>
<div class="viz" id="viz-rev"></div>
<p><b>In practice.</b> According to Hull, searching over all market variables is usually not feasible. There are three simplifications: (1) we identify 5–10 key variables and estimate the others from these (as in the conditional stress test); (2) we reduce the dimension with principal component analysis (if possible on data from a stress period) and search in the space of principal components, which gives fewer implausible scenarios; (3) we impose a fixed structure: we look for the multiplier of the moves of a bad past scenario at which a given level of loss occurs. The reverse stress test also helps the brainstorming of the stress testing committee: the analysts bring a few catastrophic scenarios in advance, and the committee rejects the implausible ones, makes the others plausible and keeps them.</p>
</section>

<section class="sec" id="t15-eredm">
<h2><span class="num">6</span>What should we do with the results?</h2>
<p>According to Hull the greatest problem of stress testing is that the results are often ignored: “there are always one or two scenarios that sink us, we cannot prepare for everything”. The right answer: “are these risks acceptable? If not, with what deals or steps can we make them acceptable?” The possible steps: hedging (for example buying an option for the worst scenario), reducing or limiting the position, raising capital or retaining dividends, building a liquidity reserve, a contingency (recovery) plan.</p>
<p>The management has two reports on what can go wrong: VaR/ES and the stress test. <b>Berkowitz (2000)</b> suggests combining the two: every stress scenario should receive a subjective probability and be placed next to the scenarios of the historical simulation. Since people estimate the probability of rare events badly, Hull suggests categories: 0.05% (“extremely unlikely, one in two thousand”), 0.2% (“very unlikely, but given the same weight as one historical day out of 500”) and 0.5% (“unlikely, but given more weight than a historical day”). Rebonato (2010) refines this with Bayesian networks: the probability of a scenario consisting of several events is the probability of the first event multiplied by the conditional probability of the second, and so on.</p>
<div class="viz" id="viz-berk"></div>
<p><b>Subjective and objective probability.</b> The probabilities of historical simulation are objective (observed frequency), those of the scenarios subjective (personal judgement). Many analysts are averse to the subjective; according to Hull there is a political reason too: if a decision is based on historical data and things go wrong, the data can be blamed, if it is based on the judgement of the committee, the committee can. With objective probabilities only, however, risk management necessarily remains backward-looking and does not use the judgement of the managers. Hull adds that the integration is an interesting idea, but neither banks nor regulators have adopted it widely.</p>
</section>

<section class="sec" id="t15-elvek">
<h2><span class="num">7</span>The principles of stress testing</h2>
<p>The Basel Committee issued the principles of stress testing in 2009, on the basis of the lessons of the crisis (it revised them in 2018). Hull summarises them as 21 recommendations; the essence, in groups:</p>
<div class="tiles">
  <div class="tile t1"><strong>Governance and culture</strong><p>The stress test is part of the bank's governance and risk management culture; the results also influence strategic decisions. The board and senior management take part in setting the objectives and scenarios, in discussing the results and in the decisions. Written policy, documentation, regular and independent review, adequate IT.</p></div>
  <div class="tile t2"><strong>Coverage and severity</strong><p>It covers the whole bank, not each area separately; it examines several kinds of risk and several degrees of severity, with forward-looking scenarios and system-wide feedback. A reverse stress test should also determine what would threaten the viability of the bank.</p></div>
  <div class="tile t3"><strong>Special considerations</strong><p>Simultaneous pressure in funding and asset markets and the deterioration of market liquidity; questioning the effectiveness of risk mitigation techniques; securitised and tailor-made products; exposures waiting to be securitised (“pipeline”); reputational risk and off-balance-sheet entities; highly leveraged counterparties and wrong-way risk.</p></div>
</div>
<p><b>Recommendations for supervisors:</b> they should evaluate the stress testing programmes of banks regularly and comprehensively; in case of deficiencies they should oblige the management to correct them; if necessary they should challenge the range and severity of the scenarios, and ask for sensitivity analysis, given scenarios or a reverse stress test; in Pillar 2 (SREP) they should use the results to assess the adequacy of capital and liquidity; they should run tests based on a common scenario; and in cooperation with other authorities they should look for system-wide vulnerabilities.</p>
<h3>Who writes the scenario?</h3>
<div class="compare">
  <div class="bad"><b>If the bank writes it</b><p>It is in the interest of the bank that its regulatory capital should be low, so it has no interest in scenarios after which the supervisor would ask for more capital: the scenarios tend to be “watered down”.</p></div>
  <div class="bad"><b>If the supervisor writes it</b><p>It can direct attention to the recession that worries it, and it receives comparable results. The drawback is that banks deal only with these, and can also game them (the Danish traffic light). The ideal: both.</p></div>
</div>
<div class="deal" data-deal="traffic"></div>
</section>

<section class="sec" id="t15-szab">
<h2><span class="num">8</span>Regulatory application</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pillar 1: stressed VaR (Basel 2.5)</span>$$K = \max(\text{VaR}_{t-1},\ m_c\,\overline{\text{VaR}}_{60}) + \max(\text{sVaR}_{t-1},\ m_s\,\overline{\text{sVaR}}_{60})$$<p>The market risk capital of banks using the internal model is the sum of the normal and the stressed VaR (calculated with the data of a 12-month stress period); the multipliers are between 3 and 4, depending on backtesting. According to the calculation of Dömötör and Miskó, in the Hungarian stock market this roughly tripled the capital under the internal model. In the FRTB (Basel IV) it is replaced by the 97.5% ES calibrated to the stress period.</p></div>
  <div class="fcard"><span class="flabel">Pillar 1: IRB credit risk stress test</span>$$\text{CRR Article 177}$$<p>Banks using the internal ratings-based approach have to stress the credit risk capital requirement regularly with “severe but plausible recession scenarios”, evaluating rating migrations, for the overwhelming part of the portfolio (PKK lecture 12).</p></div>
  <div class="fcard"><span class="flabel">Pillar 2: ICAAP, ILAAP, SREP</span>$$\text{P2R} + \text{P2G}$$<p>The bank's own stress tests in the ICAAP (capital planning for 3–5 years) and in the ILAAP; the supervisor evaluates them in the SREP. The P2R is compulsory capital for the risks outside the model, the P2G is a capital reserve expected on the basis of the supervisory stress test (not a compulsory minimum, but the bank has to take it into account in its planning).</p></div>
</div>
<div class="deal" data-deal="icaap"></div>
<h3>Supervisory stress tests</h3>
<table class="t"><tr><th>Test</th><th>Who, for whom</th><th>Essence</th></tr>
<tr><td>CCAR (from 2011; its predecessor was the SCAP of 2009)</td><td>Fed, the large American banks</td><td>Recession scenarios (such as 1973–75, 1981–82, 2007–09) with about 25 variables (GDP, unemployment, share and house price indices). The bank submits a capital plan, including dividends.</td></tr>
<tr><td>DFAST</td><td>Fed, banks above 10 billion dollars</td><td>Similar scenarios, but without a capital plan, with uniform assumptions on capital management. Both involve several thousand pages of model justification.</td></tr>
<tr><td>EBA EU-wide stress test (every two years)</td><td>EBA, ECB, national authorities, the largest EU banks</td><td>Bottom-up, with a static balance sheet, over a 3-year horizon. 2025: 64 banks from 17 countries (about 75% of EU bank assets); in the adverse scenario EU GDP falls by 6.3% and unemployment rises by 5.8 percentage points. Result: the CET1 ratio falls by 370 bp from 16% to about 12%; the losses are 547 billion euros (credit: 394, market: 98, operational: 55).</td></tr>
<tr><td>MNB macro stress test</td><td>MNB, the domestic banking system</td><td>Top-down, with its own satellite models; the results of the capital and liquidity stress tests are published in the financial stability report.</td></tr></table>
<p>The stress test of <b>liquidity</b> has also been built into the regulation: the LCR (liquidity coverage ratio) requires high-quality liquid assets to cover the net outflow of a 30-day stress situation defined by the regulator (in Hungary at least 100% since 2017).</p>
</section>

<section class="sec" id="t15-makro">
<h2><span class="num">9</span>How a macro stress test works</h2>
<p>The steps of the supervisory stress test: (1) a macro scenario (GDP, unemployment, interest rates, exchange rate, real estate prices) with a baseline and an adverse path; (2) satellite models, which translate the macro variables into bank parameters (PD, LGD, interest income, fee income); (3) calculating the losses and income year by year, with a static balance sheet; (4) the change in risk-weighted assets (RWA), because a higher PD ties up more capital in the IRB formula; (5) the path of the capital ratio and its comparison with the requirement. The chart follows this through for a simple model bank of our own.</p>
<div class="viz" id="viz-macro"></div>
</section>

<section class="sec" id="t15-folyamat">
<h2><span class="num">10</span>How does a stress test take place in the bank?</h2>
<ol class="steps">
  <li><span class="who">Board, senior management</span><b>Objectives and risk appetite.</b> What the test is for (ICAAP capital, limits, strategy, recovery plan), which risks are material, and what the unacceptable outcome is.</li>
  <li><span class="who">Stress testing committee, economists</span><b>Developing the scenarios.</b> Historical, management and regulatory scenarios; the analysts bring suggestions with a reverse stress test, and the committee (3–5 members with different backgrounds) rejects the implausible ones and refines the others.</li>
  <li><span class="who">Risk management, economic analysis</span><b>Completing them.</b> Estimating the peripheral variables (conditional stress test, stress period correlations), shocking the volatilities, adding the knock-on and liquidity effects.</li>
  <li><span class="who">Risk management, controlling</span><b>Calculation.</b> Full revaluation in the trading book; PD, LGD and migration models in the banking book; interest income, fees, operational losses, RWA and the path of the capital ratio.</li>
  <li><span class="who">Management, board</span><b>Evaluation and decision.</b> Are the risks acceptable? Hedging, reducing positions, changing limits, capital and liquidity plan, dividend policy, updating the recovery plan. Optionally, building the results into VaR (Berkowitz).</li>
  <li><span class="who">Internal audit, supervisor</span><b>Documentation and review.</b> It is documented in the ICAAP, and the supervisor evaluates and discusses it in the SREP; at least once a year, more often in a crisis.</li>
</ol>
</section>

<section class="sec" id="t15-hibak">
<h2><span class="num">11</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ A stress test is a VaR with a very high confidence level.</b><p class="ok">✓ VaR is a quantile of a distribution from past data; a stress test is the effect of specific, forward-looking scenarios, without a probability (or with a subjective one).</p></div>
  <div class="bad"><b>✗ It is enough to shock the core variable, the others are unchanged.</b><p class="ok">✓ This is an incomplete scenario: the peripheral variables have to be estimated from the core variables, if possible with stress period correlations.</p></div>
  <div class="bad"><b>✗ Magnifying the moves of a mild period threefold gives a good stress scenario.</b><p class="ok">✓ Magnifying does not raise the correlations, but in a crisis they rise too; we overestimate diversification.</p></div>
  <div class="bad"><b>✗ The reverse stress test is the worst conceivable scenario.</b><p class="ok">✓ It looks for the scenario leading to failure within the plausible range; without plausibility bounds it is meaningless (Hull: a volatility of 10% together with a price fall of 8% is unlikely).</p></div>
  <div class="bad"><b>✗ The delta–gamma approximation is enough for large moves too.</b><p class="ok">✓ The moves of a stress test are so large that full revaluation is needed.</p></div>
  <div class="bad"><b>✗ If the bank has passed the supervisory test, it is safe.</b><p class="ok">✓ The test looks at one scenario and can be gamed (Danish traffic light); the Irish banks in 2010 and Dexia in 2011 passed, and then needed a rescue.</p></div>
  <div class="bad"><b>✗ In the ICAAP capital has to be held for every stress scenario.</b><p class="ok">✓ According to PKK lecture 12, ICAAP capital is compulsory for a mild recession, and the bank decides about more severe ones; on the basis of the supervisory test the supervisor sets the P2G.</p></div>
</div>
</section>

<section class="sec" id="t15-quiz">
<h2><span class="num">12</span>Practice questions</h2>
<div class="quiz">
<details><summary>In what three ways can scenarios be produced for a stress test (Hull 16.1)?</summary>
<div class="ans">A large move of one variable with the others unchanged; the joint move of several variables as in a past extreme period (possibly magnified); hypothetical scenarios developed by senior management and economists.</div></details>
<details><summary>What is a reverse stress test, and what is it used for?</summary>
<div class="ans">A computational procedure that looks for the scenarios leading to failure (an unacceptable loss), within plausibility bounds. It reveals hidden risks and interactions, and helps the brainstorming of the stress testing committee; many supervisors require it.</div></details>
<details><summary>Why can the regulatory environment lead the bank to underestimate stress scenarios?</summary>
<div class="ans">Because it is in the interest of the bank to have low regulatory capital, and it has no interest in scenarios that would make the supervisor prescribe more capital; so its own scenarios tend to be watered down. This is why supervisors prescribe common scenarios.</div></details>
<details><summary>What are traffic light options, and what is their drawback?</summary>
<div class="ans">Cheap options that pay exactly at moves close to the red or yellow scenario of the regulator (the Danish DFSA), so the institution stays “green”. Drawback: it passes the test but does not become safer against similar, not exactly identical shocks.</div></details>
<details><summary>Hull 16.2: the losses of five stress scenarios are 400, 700, 900, 1050 and 1200 thousand dollars, their probabilities 0.5%, 0.2%, 0.2%, 0.05% and 0.05%. What is the weight of the historical scenarios, and what is the 99% VaR?</summary>
<div class="ans">The stress scenarios receive 1% in total, so each of the 500 historical scenarios receives $0.99/500 = 0.00198$. With the losses sorted, the cumulative probability first exceeds 0.01 at scenario v424 (653.542), and this is the 99% VaR: 653,542 dollars.</div></details>
<details><summary>Hull 16.1: what is the worst one-day loss if the price can move between 40 and 60 and the volatility between 10% and 30%? And if the volatility cannot fall below 20%?</summary>
<div class="ans">S = 45.99, σ = 10%: a loss of 289.38. If σ ≥ 20%: S = 42.86, σ = 20%: a loss of 87.19 (calculated in thousand dollars). The portfolio is sensitive to a fall in volatility accompanied by a small price fall.</div></details>
<details><summary>The share index falls by 30%. In normal times the correlation between the index and a bond spread is −0.5, the monthly standard deviation of the index is 5%, that of the spread 15 bp. What spread increase does the conditional stress test assume?</summary>
<div class="ans">$\beta = \rho\sigma_y/\sigma_x = -0.5\cdot 15/5 = -1.5$ bp per percentage point, so $\Delta y = -1.5\cdot(-30) = +45$ bp. With a stress period correlation (for example −0.85) it is 76.5 bp.</div></details>
<details><summary>What is the difference between CCAR and DFAST?</summary>
<div class="ans">Both are built on the recession scenarios of the Fed. In CCAR (large banks) the bank submits a capital plan, including a dividend plan; in DFAST (banks above 10 billion dollars) there is no capital plan, and uniform assumptions on capital management are used.</div></details>
<details><summary>How is the stress test related to the ICAAP and the SREP?</summary>
<div class="ans">In the ICAAP the bank determines and plans its internal capital need with its own stress tests (for a mild recession holding capital is compulsory); in the SREP the supervisor evaluates this and the result of the supervisory stress test, and from this sets the P2R and P2G requirements; it is a continuous dialogue.</div></details>
</div>
</section>
`;

  // ---------- 1. Vastag farok: milyen gyakori egy k szórásnyi napi mozgás? ----------
  function vizTail(root) {
    const f = frame(root, 'How often does a daily move of k standard deviations occur?', 'With 252 trading days a year: once in how many years a daily move of at least k standard deviations (in either direction) is expected with a normal distribution, and with a Student t distribution of ν degrees of freedom scaled to unit standard deviation. Logarithmic scale: one unit is a tenfold difference.');
    const sK = slider(f.ctr, { label: 'Size of the move k (in standard deviations)', min: 2, max: 10, step: 0.5, value: 5, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'Degrees of freedom ν of the Student t (smaller: fatter tail)', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const k = sK.value, nu = sN.value, sc = Math.sqrt(nu / (nu - 2));
      const pn = normTwoTail(k), pt = tTwoTail(k * sc, nu), yn = 1 / (pn * 252), yt = 1 / (pt * 252);
      const ks = []; for (let x = 2; x <= 10.001; x += 0.25) ks.push(x);
      const ln = ks.map(x => [x, Math.log10(1 / (normTwoTail(x) * 252))]).filter(p => isFinite(p[1]) && p[1] < 20), lt = ks.map(x => [x, Math.log10(1 / (tTwoTail(x * sc, nu) * 252))]);
      const ymax = Math.min(20, Math.max(...ln.map(p => p[1]), ...lt.map(p => p[1]))) + 0.5;
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [2, 10], label: 'Size of the daily move (in standard deviations)', format: n0 }, y: { domain: [-2, Math.ceil(ymax)], label: 'Once in how many years (log scale)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? (v >= 0 ? '10' + String(v).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : '10⁻' + String(-v).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])) : '') },
        legend: [{ label: 'Normal distribution', color: C2 }, { label: `Student-t, ν = ${nu}`, color: C1 }, { label: 'the chosen k', color: C4 }],
        series: [{ type: 'line', data: ln, color: C2, width: 2.2, name: 'Normal' }, { type: 'line', data: lt, color: C1, width: 2.2, name: 'Student-t' }, { type: 'vline', value: k, color: C4, dash: '6 4' },
          { type: 'hline', value: 0, color: MUTED, dash: '3 4' }, { type: 'points', data: [[k, Math.min(Math.log10(yn), ymax - 0.3)], [k, Math.log10(yt)]], color: C4, r: 5 }],
        labels: [{ x: 9.2, y: 0.25, text: 'once a year' }],
        tooltip: p => `${n2(p[0])} standard deviations: once in ${yrs(Math.pow(10, p[1]))} years` });
      f.out.innerHTML = `<span>Normal: once in <b>${yrs(yn)}</b> years</span><span>Student t (ν = ${nu}): once in <b>${yrs(yt)}</b> years</span><span>Ratio: <b>${n0(yn / yt)}</b> times</span>`;
      explain(f.calc, null, [
        ['<b>Normal distribution</b>: the two-sided tail probability, then the expected return period from the 252 days a year.', String.raw`P(|Z| > ${F(k, 1)}) = 2\big(1 - N(${F(k, 1)})\big) = ${sci(pn)}, \qquad \frac{1}{252\cdot P} = ${F(yn, yn < 10 ? 2 : 0)}\ \text{year}`],
        [`<b>Student t</b>: the standard deviation of the t distribution is \\(\\sqrt{\\nu/(\\nu-2)}\\), so scaled to unit standard deviation the threshold is \\(k\\sqrt{\\nu/(\\nu-2)}\\).`, String.raw`P\big(|T_{${nu}}| > ${F(k, 1)}\cdot ${F(sc, 3)}\big) = ${sci(pt)}, \qquad \frac{1}{252\cdot P} = ${F(yt, yt < 10 ? 2 : 0)}\ \text{year}`],
        ['<b>Hull\'s Table 8.1</b>: for exchange rates a daily move of five standard deviations occurs in reality about once in five years, and according to the normal distribution roughly once in seven thousand years.', String.raw`\frac{1}{252\cdot 2(1 - N(5))} = \frac{1}{252\cdot 5.73\cdot 10^{-7}} \approx 6900\ \text{year}`],
        ['Try it: set k = 5 and ν = 3 or 4: according to the fat-tailed distribution such a move occurs once in one or two years, not once in seven thousand. A VaR built on the normal distribution therefore dramatically underestimates the extreme days, and this is why the stress test is needed.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Feltételes stresszteszt ----------
  function vizCond(root) {
    const f = frame(root, 'Conditional stress test: estimating the peripheral variables from the core variable', 'The treasury book of our own example bank (million forints): share position 2000, corporate bonds (a 1 bp rise in the spread: −3), short EUR position 800 (a 1% weakening of the forint: −8), bond portfolio (a 1 bp rise in yield: −4). The core variable is the monthly return of the share index; we give the others in three ways.');
    const V = [['Credit spread (bp)', 15, -0.5, -0.85, -3], ['EUR/HUF (%)', 2.5, -0.4, -0.75, -8], ['Government bond yield (bp)', 25, -0.3, -0.6, -4]];
    const sX = slider(f.ctr, { label: 'Shock of the core variable: share index (%)', min: -45, max: 0, step: 1, value: -25, format: v => n0(v) + '%' }, upd);
    const sV = slider(f.ctr, { label: 'Stress period volatility multiplier (broken arrow)', min: 1, max: 2, step: 0.05, value: 1.3, format: n2 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function upd() {
      const x = sX.value, sx = 5, vm = sV.value;
      const mv = [V.map(() => 0), V.map(v => v[2] * v[1] / sx * x), V.map(v => v[3] * v[1] * vm / (sx * vm) * x)];
      const pnl = mv.map(m => [2000 * x / 100].concat(m.map((d, i) => V[i][4] * d)));
      const tot = pnl.map(r => Math.round(r.reduce((a, b) => a + b, 0)));
      const names = ['Core variable only', 'Conditional (normal)', 'Broken arrow (stress)'], cols = [MUTED, C1, C2];
      const ser1 = [], ser2 = [];
      V.forEach((v, i) => mv.forEach((m, j) => ser1.push({ type: 'segment', from: [i + (j - 1) * 0.25, 0], to: [i + (j - 1) * 0.25, m[i] / (v[1])], color: cols[j], width: 14 })));
      ['Share', 'Credit spread', 'Exchange rate', 'Interest rate', 'Total'].forEach((_, i) => pnl.forEach((r, j) => { const val = i < 4 ? r[i] : tot[j]; ser2.push({ type: 'segment', from: [2 * i + (j - 1) * 0.5, 0], to: [2 * i + (j - 1) * 0.5, val], color: cols[j], width: 12 }); }));
      const y1 = Math.max(1, ...mv.flat().map((d, k) => Math.abs(d) / V[k % 3][1])), y2 = Math.max(10, ...pnl.flat().map(Math.abs), ...tot.map(Math.abs));
      const pts1 = []; V.forEach((v, i) => mv.forEach((m, j) => pts1.push([i + (j - 1) * 0.25, m[i] / v[1]])));
      draw(f.plot.children[0], { width: 380, height: 300, autoFit: false, x: { domain: [-0.6, 2.6], label: '', ticks: 4, format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? ['spread', 'EUR/HUF', 'yield'][Math.round(v)] || '' : '') }, y: { domain: [-0.2, Math.ceil(y1 * 1.15 * 2) / 2], label: 'Move (in normal standard deviations)', format: n1 },
        legend: names.map((n, j) => ({ label: n, color: cols[j] })), series: ser1.concat([{ type: 'points', data: pts1, color: 'transparent', r: 6, ring: false }]), tooltip: p => `${n2(p[1])} standard deviations` });
      const pts2 = []; [0, 1, 2, 3, 4].forEach(i => pnl.forEach((r, j) => pts2.push([2 * i + (j - 1) * 0.5, i < 4 ? r[i] : tot[j]])));
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [-1, 9], label: '', format: v => (Math.abs(v / 2 - Math.round(v / 2)) < 1e-9 ? ['share', 'spread', 'exchange rate', 'interest rate', 'total'][Math.round(v / 2)] || '' : '') }, y: { domain: [-Math.ceil(y2 * 1.12 / 50) * 50, 20], label: 'Result (HUF million)', format: n0 },
        series: ser2.concat([{ type: 'hline', value: 0, color: MUTED, dash: '2 3' }, { type: 'points', data: pts2, color: 'transparent', r: 6, ring: false }]), tooltip: p => `HUF ${n1(p[1])} million` });
      f.out.innerHTML = names.map((n, j) => `<span>${n}: <b>HUF ${n0(tot[j])}</b> million</span>`).join('') + `<span>Underestimation (core variable only): <b>${p0(1 - tot[0] / tot[2])}</b></span>`;
      explain(f.calc, null, [
        ['<b>The effect of the core variable</b>: the loss of the share position is the same in all three methods.', String.raw`2000\cdot (${F(x / 100, 2)}) = ${F(2000 * x / 100, 0)}`],
        ['<b>Regression coefficients</b> in normal times (monthly standard deviations: index 5%, spread 15 bp, EUR/HUF 2.5%, yield 25 bp):', String.raw`\beta = \rho\frac{\sigma_y}{\sigma_x}: \quad ${V.map(v => `${F(v[2], 2)}\\cdot\\frac{${F(v[1], 1)}}{5} = ${F(v[2] * v[1] / sx, 2)}`).join(',\\quad ')}`],
        ['<b>Conditional moves</b> (with normal correlations) and the result:', String.raw`\Delta y = \beta\cdot(${F(x, 0)}):\ ${mv[1].map(d => F(d, 1)).join(';\\ ')} \quad\Rightarrow\quad \text{result} = ${F(tot[1], 0)}`],
        [`<b>Broken arrow</b>: stress period correlations (−0.85; −0.75; −0.6), and the standard deviations grow by a factor of ${n2(vm)}. Since the standard deviation of the index also grows by the same factor, the multiplier cancels in β, and only the higher correlation counts; the stressed standard deviation, however, shows that a fall of ${F(-x, 0)}% is fewer standard deviations in a stress period, so it is more plausible.`, String.raw`\Delta y:\ ${mv[2].map(d => F(d, 1)).join(';\\ ')} \quad\Rightarrow\quad \text{result} = ${F(tot[2], 0)}`],
        [`Try it: the “core variable only” method here underestimates the loss by ${p0(1 - tot[0] / tot[2])} compared with the broken arrow. This is Hull's warning: it is convenient to take the peripheral variables as zero, but in a crisis it is precisely the spreads, the exchange rate and interest rates that move together with the stock market.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Fordított stresszteszt (Hull 16.1) ----------
  function vizRev(root) {
    const f = frame(root, 'Reverse stress test: which change in price and volatility causes the largest loss? (Hull 16.1)', 'Left: the one-day change in value (thousand dollars) as a function of price and volatility; the redder, the larger the loss. In the cells with a yellow frame the loss reaches the threshold (“failure”), and the blue circle is the worst point in the permitted range. Right: cross-sections at three volatilities.');
    const POS = [[250, 50, 1], [-125, 60, 1.5], [-75, 40, 0.8], [-50, 55, 0.5]], r = 0.03;
    const val = (S, s) => POS.reduce((a, [q, K, T]) => a + q * call(S, K, T, r, s), 0), V0 = val(50, 0.2);
    const sMin = slider(f.ctr, { label: 'Lower bound of the volatility', min: 0.1, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const sMax = slider(f.ctr, { label: 'Upper bound of the volatility', min: 0.2, max: 0.3, step: 0.01, value: 0.3, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Loss threshold (capital), thousand dollars', min: 25, max: 300, step: 5, value: 150, format: n0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div class="adj"></div><div></div>';
    const SS = [], VV = []; for (let i = 0; i <= 40; i++) SS.push(40 + i * 0.5); for (let j = 0; j <= 20; j++) VV.push(0.10 + j * 0.01);
    const G = VV.map(s => SS.map(S => val(S, s) - V0));
    function upd() {
      const lo = sMin.value, hi = sMax.value, th = sT.value;
      let best = [50, 0.2, 0]; for (let S = 40; S <= 60.0001; S += 0.01) for (let s = lo; s <= hi + 1e-9; s += 0.0025) { const d = val(S, s) - V0; if (d < best[2]) best = [S, s, d]; }
      const mxL = Math.max(...G.flat().map(v => -v)), mxG = Math.max(...G.flat());
      const cw = 300 / 41, ch = 220 / 21, ox = 40, oy = 10; let s = `<svg viewBox="0 0 ${ox + 300 + 10} ${oy + 220 + 40}" role="img" aria-label="Heat map of the change in value">`;
      G.forEach((row, j) => row.forEach((d, i) => {
        const x = ox + i * cw, y = oy + (20 - j) * ch, inR = VV[j] >= lo - 1e-9 && VV[j] <= hi + 1e-9, op = d < 0 ? Math.min(1, -d / mxL) : Math.min(1, d / mxG);
        s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cw + 0.3).toFixed(1)}" height="${(ch + 0.3).toFixed(1)}" style="fill:${d < 0 ? C2 : C1};fill-opacity:${(0.12 + 0.85 * op).toFixed(2)};opacity:${inR ? 1 : 0.3}"><title>S = ${n1(SS[i])}, σ = ${p0(VV[j])}: ${n1(d)}</title></rect>`;
        if (inR && -d >= th) s += `<rect class="ms" x="${(x + 0.8).toFixed(1)}" y="${(y + 0.8).toFixed(1)}" width="${(cw - 1.6).toFixed(1)}" height="${(ch - 1.6).toFixed(1)}"/>`;
      }));
      const bx = ox + (best[0] - 40) / 0.5 * cw + cw / 2, by = oy + (20 - (best[1] - 0.1) / 0.01) * ch + ch / 2;
      s += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="6" style="fill:none;stroke:var(--series-1);stroke-width:3"/>`;
      [40, 45, 50, 55, 60].forEach(S => { s += `<text class="ml" x="${(ox + (S - 40) / 0.5 * cw + cw / 2).toFixed(1)}" y="${oy + 220 + 14}" text-anchor="middle">${S}</text>`; });
      [0.1, 0.15, 0.2, 0.25, 0.3].forEach(v => { s += `<text class="ml" x="${ox - 4}" y="${(oy + (20 - (v - 0.1) / 0.01) * ch + ch / 2 + 3).toFixed(1)}" text-anchor="end">${p0(v)}</text>`; });
      s += `<text class="ml" x="${ox + 150}" y="${oy + 220 + 30}" text-anchor="middle">Price of the asset (S)</text>`;
      f.plot.children[0].innerHTML = s + '</svg>';
      const cut = [lo, 0.2, hi].map(sg => Array.from({ length: 81 }, (_, i) => { const S = 40 + i * 0.25; return [S, val(S, sg) - V0]; }));
      const all = cut.flat().map(p => p[1]);
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [40, 60], label: 'Price of the asset (S)', format: n0 }, y: { domain: [Math.floor(Math.min(...all, -th) / 50) * 50 - 10, Math.ceil(Math.max(...all) / 50) * 50 + 10], label: 'Change in value (thousand dollars)', format: n0 },
        legend: [{ label: `σ = ${p0(lo)}`, color: C2 }, { label: 'σ = 20%', color: C1 }, { label: `σ = ${p0(hi)}`, color: C3 }, { label: 'threshold', color: C4 }],
        series: [{ type: 'line', data: cut[0], color: C2, width: 2 }, { type: 'line', data: cut[1], color: C1, width: 2 }, { type: 'line', data: cut[2], color: C3, width: 2 }, { type: 'hline', value: -th, color: C4, dash: '6 4' }, { type: 'hline', value: 0, color: MUTED, dash: '2 3' },
          { type: 'points', data: [[best[0], best[2]]], color: C1, r: 6 }], tooltip: p => `S = ${n2(p[0])}: ${n1(p[1])}` });
      const breaks = G.some((row, j) => VV[j] >= lo - 1e-9 && VV[j] <= hi + 1e-9 && row.some(d => -d >= th));
      f.out.innerHTML = `<span>Today's value: <b>${n2(V0)}</b></span><span>Worst: <b>S = ${n2(best[0])}, σ = ${p1(best[1])}</b></span><span>Loss: <b>${n2(-best[2])}</b></span><span>${breaks ? '<b>There is a scenario leading to failure</b>' : 'No scenario reaches the threshold'}</span>`;
      const per = POS.map(([q, K, T]) => [q, K, T, q * call(50, K, T, r, 0.2), q * call(best[0], K, T, r, best[1])]);
      explain(f.calc, null, [
        ['<b>Today\'s value</b>: the sum of the Black–Scholes values of the four positions (S = 50, σ = 20%, r = 3%).', String.raw`V_0 = ${per.map(p => F(p[3], 2)).join(' + ').replace(/\+ -/g, '- ')} = ${F(V0, 2)}`],
        ['<b>Search</b>: we revalue the portfolio for every permitted (S, σ) pair (full revaluation, not delta–gamma) and look for the smallest value.', String.raw`\min_{40 \le S \le 60,\ ${F(lo * 100, 0)}\% \le \sigma \le ${F(hi * 100, 0)}\%} V(S, \sigma) = V(${F(best[0], 2)};\ ${F(best[1] * 100, 1)}\%) = ${F(V0 + best[2], 2)}`],
        ['<b>By position at the worst point</b>:', String.raw`${per.map(p => String.raw`${p[0] > 0 ? '+' : ''}${p[0]}\cdot c_{${p[1]}}: ${F(p[4] - p[3], 2)}`).join(',\\quad ')}`],
        [`<b>Interpretation</b>: the portfolio is sensitive to low volatility and a price around 46: the 250 long call options with a strike of 50 are the main asset, and their value falls the most if the price falls slightly and volatility falls too. Hull: if the volatility cannot fall below 20% (set the lower bound to 20%), the worst case is S = 42.86 and a loss of 87.19.`, null],
        ['Try it: set the threshold to 100. The cells with a yellow frame show the range of scenarios leading to “failure”: this is the result of the reverse stress test. After that the committee decides which of them is plausible.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Berkowitz: stresszforgatókönyvek a VaR-ban (Hull 16.2) ----------
  function vizBerk(root) {
    const f = frame(root, 'Building stress scenarios into historical VaR (Hull\'s Example 16.2)', 'The worst of the 500 scenarios of the historical simulation (Hull\'s Table 16.1) and five stress scenarios, in thousand dollars. You can choose the probability of the stress scenarios from Hull\'s categories. The bars are the losses, the line is the cumulative probability from the worst.');
    const HV = [['v427', 922.484], ['v429', 858.423], ['v424', 653.542], ['v415', 490.215], ['v482', 422.291], ['v440', 362.733], ['v426', 360.532], ['v431', 353.788]];
    const ST = [['s1', 400, 0.005], ['s2', 700, 0.002], ['s3', 900, 0.002], ['s4', 1050, 0.0005], ['s5', 1200, 0.0005]];
    const cats = [0, 0.0005, 0.002, 0.005], cl = v => (v === 0 ? 'left out' : p2(v));
    const ss = ST.map(([n, L, p]) => slider(f.ctr, { label: `Probability category of ${n} (loss ${n0(L)})`, min: 0, max: 3, step: 1, value: cats.indexOf(p), format: i => cl(cats[i]) }, upd));
    const sQ = slider(f.ctr, { label: 'Confidence level', min: 0.97, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    function upd() {
      const ps = ss.map(s => cats[s.value]), P = ps.reduce((a, b) => a + b, 0), w = (1 - P) / 500, q = sQ.value, a = 1 - q;
      const rows = HV.map(([n, L]) => ({ n, L, p: w, s: false })).concat(ST.map(([n, L], i) => ({ n, L, p: ps[i], s: true })).filter(r => r.p > 0)).sort((x, y) => y.L - x.L);
      let cum = 0, vi = -1; rows.forEach((r, i) => { cum += r.p; r.c = cum; if (vi < 0 && cum > a + 1e-12) vi = i; });
      const ok = vi >= 0; let es = 0, rem = a; rows.forEach(r => { const t = Math.min(r.p, Math.max(rem, 0)); es += t * r.L; rem -= t; }); es /= a;
      const varL = ok ? rows[vi].L : NaN, plain = HV[Math.min(Math.max(Math.round(a * 500) - 1, 0), HV.length - 1)][1];
      const xs = rows.map((r, i) => i);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [-0.6, rows.length - 0.4], label: 'Scenarios (decreasing loss)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && rows[Math.round(v)] ? rows[Math.round(v)].n : '') }, y: { domain: [0, 1300], label: 'Loss (thousand dollars)', format: n0 },
        legend: [{ label: 'historical', color: C1 }, { label: 'stress', color: C2 }, { label: `VaR ${p1(q)}`, color: C4 }, { label: 'cumulative prob. (right scale: ×50,000)', color: C3 }],
        series: rows.map((r, i) => ({ type: 'segment', from: [i, 0], to: [i, r.L], color: r.s ? C2 : C1, width: 16 })).concat([
          { type: 'line', data: rows.map((r, i) => [i, r.c * 50000]), color: C3, width: 2, hover: false }, { type: 'points', data: rows.map((r, i) => [i, r.L]), color: 'transparent', r: 7, ring: false },
          { type: 'hline', value: a * 50000, color: C3, dash: '3 4' }].concat(ok ? [{ type: 'hline', value: varL, color: C4, dash: '6 4', width: 1.8 }] : [])),
        labels: [{ x: rows.length - 1.2, y: a * 50000 + 40, text: `cumulative = ${p1(a)}` }],
        tooltip: p => { const r = rows[Math.round(p[0])]; return r ? `${r.n}: ${n3(r.L)}, probability ${n3(r.p * 100)}%, cumulative ${n3(r.c * 100)}%` : ''; } });
      f.out.innerHTML = `<span>Stress scenarios in total: <b>${p2(P)}</b></span><span>Historical weight: <b>${n3(w * 100)}%</b> each</span><span>VaR: <b>${ok ? n3(varL) : '–'}</b></span><span>ES: <b>${n1(es)}</b></span><span>Without stress (worst no. ${Math.round(a * 500)} of the 500): ${n3(plain)}</span>`;
      const lst = rows.slice(0, (ok ? vi : rows.length - 1) + 1);
      explain(f.calc, null, [
        ['<b>Weights</b>: the sum of the subjective probabilities of the stress scenarios is \\(p\\), and the 500 historical days receive the remainder equally.', String.raw`p = ${ps.map(v => F(v * 100, 2) + '\\%').join(' + ')} = ${F(P * 100, 2)}\%, \qquad \frac{1 - p}{500} = ${F(w * 100, 4)}\%`],
        [`<b>Accumulating from the worst</b> until the cumulative probability first exceeds ${p1(a)}:`, String.raw`\begin{gathered}${lst.map(r => String.raw`${r.n}: ${F(r.L, 1)}\ (${F(r.c * 100, 3)}\%)`).reduce((acc, t, i) => { const k = Math.floor(i / 4); (acc[k] = acc[k] || []).push(t); return acc; }, []).map(g => g.join(',\\quad ')).join(String.raw`\\[3pt]`)}\end{gathered}`],
        [`<b>VaR</b>: ${ok ? `the first loss at which the cumulative probability is larger than ${p1(a)} (Hull: 653,542 dollars with the original probabilities).` : 'the scenarios shown do not reach the level.'}`, ok ? String.raw`\text{VaR}_{${F(q * 100, 1)}\%} = ${F(varL, 3)}` : null],
        ['<b>ES</b>: the weighted average of the worst \\(1-q\\) probability mass (only the missing part of the last scenario counts).', String.raw`\text{ES} = \frac{1}{${F(a, 3)}}\sum \pi^{*}_{(j)} L_{(j)} = ${F(es, 1)}`],
        ['Try it: set all the stress scenarios to “left out”: you then get plain historical simulation. Note: with 500 equal weights the rule “cumulative probability larger than 1%” gives the 6th worst (five days are exactly 1%), while the convention of Chapter 12 is the 5th worst; the difference comes from the discrete distribution. Then raise s3 to 0.5%: the probability of even a single scenario shifts the order and the VaR.', null],
      ]);
    }
    upd();
  }

  // ---------- 9. Makro-stresszteszt ----------
  function vizMacro(root) {
    const f = frame(root, 'Macro stress test for a model bank: the path of the CET1 ratio over three years', 'Our own simplified model bank (billion euros): loan portfolio 100, initial RWA 50, static balance sheet. The satellite model translates the GDP shock into the probability of default; losses and income reduce or increase the capital each year, and a higher PD also increases RWA.');
    const sS = slider(f.ctr, { label: 'Severity of the adverse scenario (1 = similar to EBA 2025, −6.3% GDP)', min: 0, max: 1.6, step: 0.05, value: 1, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'PD sensitivity (logit units per percentage point of GDP)', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: n2 }, upd);
    const sL = slider(f.ctr, { label: 'LGD', min: 0.2, max: 0.7, step: 0.01, value: 0.35, format: p0 }, upd);
    const sC = slider(f.ctr, { label: 'Initial CET1 ratio', min: 0.08, max: 0.2, step: 0.005, value: 0.16, format: p1 }, upd);
    const sH = slider(f.ctr, { label: 'Requirement (P1 + P2R + buffers)', min: 0.07, max: 0.14, step: 0.005, value: 0.105, format: p1 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    const lg = p => Math.log(p / (1 - p)), il = z => 1 / (1 + Math.exp(-z));
    function path(sev, b, lgd, c0) {
      const base = [1.5, 1.5, 1.5], adv = [-2.5, -2.5, -1.3], PD0 = 0.02, EAD = 100, RWA0 = 50;
      return [0, 1].map(m => { const g = m ? adv.map((a, t) => base[t] + (a - base[t]) * sev) : base; let K = c0 * RWA0; const out = [[0, c0]], parts = { ppp: 0, cr: 0, mk: 0, op: 0, div: 0 }; let rwa = RWA0, pds = [];
        g.forEach((gt, t) => { const pd = il(lg(PD0) - b * (gt - 1.5)), cr = pd * lgd * EAD, ppp = 1.4 + 0.08 * (gt - 1.5), mk = m && t === 0 ? 0.6 * sev : 0, op = 0.05 + (m ? 0.05 * sev : 0);
          const prof = ppp - cr - mk - op, dv = prof > 0 ? 0.5 * prof : 0;
          K += prof - dv; rwa = RWA0 * Math.pow(pd / PD0, 0.2); out.push([t + 1, K / rwa]); parts.ppp += ppp; parts.cr += cr; parts.mk += mk; parts.op += op; parts.div += dv; pds.push(pd); });
        return { g, out, parts, rwa, K, pds }; });
    }
    function upd() {
      const [B, A] = path(sS.value, sB.value, sL.value, sC.value), hr = sH.value;
      const lo = Math.min(hr, ...A.out.map(p => p[1]), ...B.out.map(p => p[1])), hi = Math.max(...A.out.map(p => p[1]), ...B.out.map(p => p[1]));
      draw(f.plot.children[0], { width: 380, height: 300, autoFit: false, x: { domain: [0, 3], label: 'Year', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 4 }, y: { domain: [Math.max(0, Math.floor((lo - 0.01) * 100) / 100), Math.ceil((hi + 0.01) * 100) / 100], label: 'CET1 ratio', format: p0 },
        legend: [{ label: 'Baseline scenario', color: C1 }, { label: 'Adverse', color: C2 }, { label: 'Requirement', color: C4 }],
        series: [{ type: 'line', data: B.out, color: C1, width: 2.4 }, { type: 'points', data: B.out, color: C1, r: 4 }, { type: 'line', data: A.out, color: C2, width: 2.4 }, { type: 'points', data: A.out, color: C2, r: 4 }, { type: 'hline', value: hr, color: C4, dash: '6 4', width: 1.6 }],
        tooltip: p => `Year ${n0(p[0])}: ${p2(p[1])}` });
      const K0 = sC.value * 50, endA = A.out[3][1], rwaEff = K0 / 50 - (A.K) / 50; // tőkemutató hatás bázisponton
      const bp = v => v / 50 * 10000, comps = [['Operating result (+)', bp(A.parts.ppp), ''], ['Credit loss (−)', bp(A.parts.cr), 'neg'], ['Market loss (−)', bp(A.parts.mk), 'neg'], ['Operational loss (−)', bp(A.parts.op), 'neg'], ['Dividend (−)', bp(A.parts.div), 'mut'], ['Effect of RWA growth (−)', (A.K / 50 - endA) * 10000, 'mut']];
      const mx = Math.max(...comps.map(c => c[1]), 1);
      f.plot.children[1].innerHTML = `<p class="scap">Components of the adverse path (basis points, relative to initial RWA):</p><div class="dbars pos" style="width:100%">${comps.map(c => pbar(c[0], c[1], mx, n0(c[1]) + ' bp', false, c[2])).join('')}${pbar('Net change', Math.abs((endA - sC.value) * 10000), mx, n0((endA - sC.value) * 10000) + ' bp', true, endA < sC.value ? 'neg' : '')}</div>`;
      const minA = Math.min(...A.out.map(p => p[1])), pass = minA >= hr;
      f.out.innerHTML = `<span>GDP (adverse): <b>${A.g.map(v => n1(v)).join('; ')}</b> %</span><span>CET1 at the end: baseline <b>${p1(B.out[3][1])}</b>, adverse <b>${p1(endA)}</b></span><span>Low point: <b>${p1(minA)}</b></span><span><b>${pass ? 'Megfelel' : 'Capital shortfall: ' + n2((hr - minA) * A.rwa) + ' billion'}</b></span>`;
      explain(f.calc, null, [
        ['<b>Satellite model</b>: the logit of the probability of default grows in proportion to the shortfall of GDP growth from the baseline scenario (initial PD 2%).', String.raw`\text{logit}(\text{PD}_t) = \text{logit}(2\%) - ${F(sB.value, 2)}\,(g_t - 1.5): \quad ${A.pds.map(v => F(v * 100, 2) + '\\%').join(';\\ ')}`],
        ['<b>Credit loss</b> each year is PD × LGD × exposure (static balance sheet, 100 billion):', String.raw`\sum_t \text{PD}_t\cdot ${F(sL.value, 2)}\cdot 100 = ${F(A.parts.cr, 2)}\ \text{(baseline: 2)}`],
        ['<b>The operating result</b> (interest and fee income minus costs, 1.4 a year on the baseline path) falls with GDP; there is also a market loss in the first year and an operational loss in every year. In profitable years half of the profit is paid out as a dividend.', String.raw`\text{PPP} = ${F(A.parts.ppp, 2)},\quad \text{market} = ${F(A.parts.mk, 2)},\quad \text{operational} = ${F(A.parts.op, 2)},\quad \text{dividends} = ${F(A.parts.div, 2)}`],
        ['<b>Capital and RWA at the end of the third year</b>: a higher PD ties up more capital in the IRB formula (here \\(\\text{RWA} \\propto \\text{PD}^{0.35}\\)).', String.raw`K_3 = ${F(K0, 2)} + ${F(A.parts.ppp, 2)} - ${F(A.parts.cr + A.parts.mk + A.parts.op + A.parts.div, 2)} = ${F(A.K, 2)}, \qquad \frac{K_3}{\text{RWA}_3} = \frac{${F(A.K, 2)}}{${F(A.rwa, 2)}} = ${F(endA * 100, 2)}\%`],
        [`Try it: with a severity of 1 the CET1 ratio falls by ${n0((sC.value - endA) * 10000)} bp (the EBA average for 2025 was 370 bp). Increase the PD sensitivity or the LGD: credit loss quickly becomes the main factor, as in the EBA test (437 bp of credit loss against 509 bp of net income).`, null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t15'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        V: ['V', 'The value of the portfolio; ΔV: the change in value in the scenario.'], x: ['x', 'The vector of risk factors (market variables); Δx: the shock.'], y: ['y', 'A peripheral variable, which we estimate from the core variable.'],
        beta: ['β', 'Regression coefficient: ρσ_y/σ_x.'], rho: ['ρ', 'The correlation between the core and the peripheral variable.'], sig: ['σ', 'Standard deviation (volatility).'], Sig: ['Σ', 'The covariance matrix of the risk factors.'],
        dl: ['δ', 'The vector of the sensitivities of the portfolio (linear approximation: ΔV = δᵀΔx).'], c: ['c', 'The plausibility bound (Mahalanobis radius).'], lam: ['λ', 'The magnifying multiplier of a historical scenario.'],
        VaR: ['VaR', 'Value at risk: the q-quantile of the loss.'], ES: ['ES', 'Expected shortfall: the average of the worst 1−q mass.'], sVaR: ['sVaR', 'Stressed VaR: a VaR calculated with the data of a 12-month stress period.'],
        m: ['m_c, m_s', 'A multiplier in market risk capital (between 3 and 4, depending on backtesting).'], K: ['K', 'Capital (requirement).'], pi: ['π', 'The probability of a scenario; π*: the cut-off part.'], L: ['L', 'Loss; L_(j): the j-th largest.'],
        q: ['q', 'Confidence level (for example 99%).'], p: ['p', 'The total subjective probability of the stress scenarios.'], S: ['S', 'The price of the underlying.'], PD: ['PD', 'Probability of default.'], g: ['g_t', 'GDP growth in year t (%).'],
        E: ['𝔼', 'Expected value.'], Nf: ['N(·)', 'The standard normal distribution function.'], Z: ['Z', 'Standard normal variable.'], T: ['T_ν', 'A variable with a Student t distribution with ν degrees of freedom.'], P2: ['P2R, P2G', 'Pillar 2 capital requirement (compulsory) and capital guidance (based on the stress test).'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])V(?:_0|\(x_0[^)]*\))?(?![A-Za-z_])`, 'V'], [String.raw`\\Delta x(?:\^\{(?:[^{}]|\{[^{}]*\})*\}|\^\*)?|(?<![A-Za-z\\{_])x_0`, 'x'], [String.raw`\\Delta y`, 'y'], [String.raw`\\beta`, 'beta'], [String.raw`\\rho`, 'rho'],
        [String.raw`\\sigma(?:_x|_y)?`, 'sig'], [String.raw`\\Sigma(?:_\{(?:yx|xx)\}(?:\^\{-1\})?|\^\{-1\})?`, 'Sig'], [String.raw`\\delta(?:\^\{\\top\})?`, 'dl'], [String.raw`\\lambda(?:\^\*)?`, 'lam'],
        [String.raw`\\text\{sVaR\}(?:_\{t-1\})?|\\overline\{\\text\{sVaR\}\}_\{60\}`, 'sVaR'], [String.raw`\\text\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_q)?|\\overline\{\\text\{VaR\}\}_\{60\}`, 'VaR'], [String.raw`\\text\{ES\}(?:_q)?`, 'ES'],
        [String.raw`m_c|m_s`, 'm'], [String.raw`\\pi(?:\^\{\*\})?_\{\(j\)\}|\\pi\^\*`, 'pi'], [String.raw`L_\{\((?:j|m)\)\}`, 'L'], [String.raw`\\text\{PD\}(?:_t)?`, 'PD'], [String.raw`(?<![A-Za-z\\{_])g_t`, 'g'],
        [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`(?<![A-Za-z\\{_])N(?=\()`, 'Nf'], [String.raw`\|Z\|`, 'Z'], [String.raw`T_\{\d+\}`, 'T'], [String.raw`\\text\{P2[RG]\}`, 'P2'],
      ],
      terms: [
        ['stress test', 'Stress test', 'Estimating the performance of a portfolio or an institution in extreme but plausible scenarios.'], ['sensitivity analysis', 'Sensitivity analysis', 'The effect of moving a single risk factor.'],
        ['scenario analysis', 'Scenario analysis', 'The effect of a joint, consistent move of several risk factors.'], ['reverse stress test', 'Reverse stress test', 'Looking for the scenarios that lead to failure.'],
        ['peripheral variable', 'Peripheral variable', 'A variable not prescribed in the scenario, which we estimate from the core variables.'], ['core variable', 'Core variable', 'A variable prescribed (shocked) directly in the scenario.'],
        ['conditional stress test', 'Conditional stress test', 'Estimating the peripheral variables from the shock of the core variables with a regression (Kupiec).'], ['broken arrow', 'Broken arrow', 'A conditional stress test with stress period correlations (Kim–Finger).'],
        ['knock-on', 'Knock-on effect', 'The amplifying effect of a shock that hits many institutions in the same way and of their identical reactions.'], ['stressed VaR', 'Stressed VaR', 'A VaR calculated with the data of a 12-month stress period (Basel 2.5).'],
        ['ICAAP', 'ICAAP', 'Internal capital adequacy assessment process (Pillar 2).'], ['ILAAP', 'ILAAP', 'Internal liquidity adequacy assessment process.'], ['SREP', 'SREP', 'Supervisory review and evaluation process.'],
        ['satellite model', 'Satellite model', 'A model that translates macro variables into bank risk parameters.'], ['subjective probability', 'Subjective probability', 'A probability based on personal judgement, not on observed frequency.'],
        ['CCAR', 'CCAR', 'Comprehensive Capital Analysis and Review: the annual stress test of the Fed with a capital plan.'], ['DFAST', 'DFAST', 'Dodd–Frank Act Stress Test: the stress test of the Fed without a capital plan.'],
        ['traffic light', 'Traffic light option', 'An option that pays only for moves close to the regulatory scenario.'], ['static balance sheet', 'Static balance sheet', 'An assumption of the stress test: the structure of the balance sheet does not change over the horizon.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizTail(c.querySelector('#viz-tail')); vizCond(c.querySelector('#viz-cond')); vizRev(c.querySelector('#viz-rev')); vizBerk(c.querySelector('#viz-berk')); vizMacro(c.querySelector('#viz-macro'));
      wireJumps(c);
    },
  };
})();
