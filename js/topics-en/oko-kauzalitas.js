/* English version of js/topics/oko-kauzalitas.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv, normPdf } = KTPlot.enc;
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
  // okozati térkép (DAG) a party-diagram rajzolóval
  function dag(el, spec) { el.innerHTML = '<div data-deal="g"></div>'; KTPlot.enc.deals(el, { g: spec }); }
  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Econometrics · Chapter 1</p>
  <h1>Causal analysis: an effect, or just moving together?</h1>
  <p class="hero-lead">If those who see the advertisement buy more, treated patients recover more often, or employees who took part in a training earn more, this does not yet prove that the advertisement, the treatment or the training caused the difference. Perhaps different people got into the two groups to begin with. The chapter presents the framework with which it can be stated exactly what the effect of an intervention means, when it can be estimated without bias, and what we have to (and what we must not) control for.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{ATE} = E\big(y^1 - y^0\big)} \qquad \htmlClass{c-prem}{\underbrace{E(y \mid x = 1) - E(y \mid x = 0)}_{\text{what we see}} = \text{ATET} + \underbrace{E(y^0 \mid x = 1) - E(y^0 \mid x = 0)}_{\text{selection bias}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the average effect: the average of the difference of the two potential outcomes</span><span><i class="c-prem-bg"></i>the difference between the groups is the sum of the effect and of the difference that existed between the groups to begin with</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-po"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="34" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><circle cx="86" cy="32" r="16" fill="var(--hero-accent)"/><text x="34" y="37" font-size="14" text-anchor="middle" fill="currentColor">y⁰</text><text x="86" y="37" font-size="14" text-anchor="middle" fill="#000">y¹</text></svg><b>1. Potential outcomes</b><span>ITE, ATE, ATET</span></a></li>
    <li><a href="#c-terkep"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="50" r="8" fill="currentColor" opacity=".6"/><circle cx="100" cy="50" r="8" fill="currentColor" opacity=".6"/><circle cx="60" cy="12" r="8" fill="var(--hero-accent)"/><path d="M54 18 L26 44 M66 18 L94 44 M30 50 H90" stroke="currentColor" stroke-width="2" opacity=".7"/></svg><b>2. Causal map</b><span>confounder or bad control?</span></a></li>
    <li><a href="#c-ovb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 50 L110 24" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/></svg><b>3. Omitted variable</b><span>the formula of the bias</span></a></li>
    <li><a href="#c-modszerek"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="10" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="45" y="10" width="30" height="20" fill="var(--hero-accent)"/><rect x="80" y="10" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="10" y="36" width="30" height="20" fill="var(--hero-accent)"/><rect x="45" y="36" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="80" y="36" width="30" height="20" fill="var(--hero-accent)"/></svg><b>4. Controlling</b><span>matching, propensity score</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-po">Potential outcomes</a><a href="#c-terkep">Causal map</a><a href="#c-ovb">Omitted variable</a><a href="#c-modszerek">Controlling</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The design of experiments (sample size, spillover, missing data) continues in the <a href="#/oko/kiserlet">Design of experiments</a> chapter, panel data and the fixed effect model in the <a href="#/oko/panel">Panel data</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Intervention, treatment, causal variable</b><i>whose effect we are looking for</i><p>The decision or event whose effect we are interested in: a medicine, an advertisement, an interest rate rise, a training. Its symbol is x. If it has only two values (treated or not), we speak of a binary treatment: $x = 1$ is the treated, $x = 0$ the control (untreated) group.</p></div>
  <div><b>Subject and outcome</b><i>on whom, and measured in what?</i><p>The subject is the unit of observation on which the intervention takes place (person, company, bank branch, country). The outcome (y) is the variable on which we measure the effect of the intervention: recovery, purchase, profit, price.</p></div>
  <div><b>Potential outcomes</b><i>what would happen if…</i><p>$y^1_i$: what the outcome of subject i would be with treatment; $y^0_i$: what it would be without it. Both exist (in thought), but for one subject we can observe only one of them at a time: the one belonging to the treatment actually received. The other is the “counterfactual” outcome.</p></div>
  <div><b>Individual and average effect</b><i>ITE, ATE, ATET</i><p>The individual treatment effect is $\text{ITE}_i = y^1_i - y^0_i$. The average treatment effect (ATE) is the average of this in the whole population, the average treatment effect on the treated (ATET) only among the treated. If the effect differs from subject to subject (heterogeneous effect), these can differ from each other.</p></div>
  <div><b>Observational and experimental data</b><i>who decides about the treatment?</i><p>With experimental data the researcher decides who gets the treatment (and does this randomly). With observational data the treatment came about “by itself”: according to the decision of the subjects or of others. Financial data are almost always observational data.</p></div>
  <div><b>Exogenous and endogenous variation</b><i>good and bad sources of variation</i><p>The values of the causal variable differ between the observations for various reasons. A reason is exogenous if it is not related to the potential outcomes (for example a lottery); endogenous if it is (for example if the sicker ones ask for treatment). For estimating the effect only the exogenous variation may be used.</p></div>
  <div><b>Random assignment</b><i>independent of the potential outcomes</i><p>The treatment is independent of the potential outcomes: $(y^0, y^1) \perp x$. The treated and the control group are then the same on average, and differ only in the treatment. It does not necessarily mean throwing dice: anything unrelated to the potential outcomes achieves the same.</p></div>
  <div><b>Ceteris paribus</b><i>all else being equal</i><p>“With everything else unchanged”: the causal effect measures what changes in y if only x changes. With observational data we approximate this by comparing observations that agree in the other important variables (confounders).</p></div>
  <div><b>Causal map</b><i>also: DAG</i><p>A diagram in which the variables are nodes and the arrows are the assumed causal relations (A → B: A affects B). It does not come from the data but records our assumptions; it shows what we have to control for and what we must not.</p></div>
  <div><b>Confounder</b><i>it confuses the comparison</i><p>The source of the endogenous variation of the causal variable: a variable because of which x and y move together even if x has no effect on y. With observational data these are what we have to control for (condition on).</p></div>
  <div><b>Controlling, conditioning</b><i>comparing like with like</i><p>Comparing only observations with the same (or similar) value of z: in strata of z, with matching, or by including z in the regression. “The effect of x controlling for z” means: the relation of x and y with z fixed.</p></div>
  <div><b>Propensity score</b><i>the probability of treatment</i><p>$p(z) = P(x = 1 \mid z)$: the probability that a subject with characteristics z receives treatment. It condenses into a single number everything that matching needs, so it can be used with many confounders too.</p></div>
</div>

<h3>A little history</h3>
<p>The idea of potential outcomes comes from Jerzy Neyman (1923, agricultural experiments), and the methodology of random assignment was worked out by Ronald Fisher (1935, “The Design of Experiments”). The general framework, applicable to observational data too, was formulated by Donald Rubin in the 1970s; Paul Holland named it the Rubin causal model in 1986, and described “the fundamental problem of causal inference”: on one subject we can never observe both potential outcomes. Rosenbaum and Rubin introduced the propensity score in 1983.</p>
<p>In parallel Judea Pearl's approach based on causal graphs developed (1990s), from which the exact rules of confounders, mechanism variables and colliders come. In economics the “credibility revolution” brought natural experiments to the fore: David Card, Joshua Angrist and Guido Imbens received the Nobel Memorial Prize in Economics in 2021 for estimating causal effects from observational data. The concepts of the chapter (causal map, “bad conditioner”) follow the textbook of Gábor Békés and Gábor Kézdi.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The effect is the difference of two potential outcomes</strong><p>The causal effect is not the difference of two groups but the difference between two possible states of the same subject. Of these only one can be observed, so the effect always has to be estimated with some comparison, under assumptions.</p></div>
  <div class="tile t2"><strong>Group difference = effect + selection</strong><p>The difference between the treated and the untreated contains, beyond the effect of the treatment, how different they were to begin with. With random assignment the second term is zero; with observational data it is not.</p></div>
  <div class="tile t3"><strong>Not every control is a good control</strong><p>We have to control for the confounders, but not for exogenous sources, for variables of the mechanism we are looking for, or for common consequences (colliders). The causal map decides which is which, not the data.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. Stable unit treatment value (SUTVA): the outcome of a subject depends only on its own treatment.</b> If the treatment of one subject affects the outcome of another too (for example a vaccination also protects the surroundings, or friends also hear about an advertisement), then $y^0_i$ and $y^1_i$ are not well defined, because they depend on who else received treatment. This is the phenomenon of “spillover”, detailed in the Design of experiments chapter.</p>
<p><b>2. The treatment is of one kind, and the outcome can be measured unambiguously.</b> If the “treatment” in fact covers various doses or versions, $y^1$ is not a single number either. The model of potential outcomes therefore requires an exactly defined intervention; without this the estimated “effect” is a mixture of different things.</p>
<p><b>3. Conditional independence: with the confounders fixed the treatment is random.</b> With observational data this is the key assumption: if we have measured and controlled for every confounder, the remaining variation in x is exogenous. This cannot be checked from the data; it has to be supported with the causal map and with knowledge of the field. If a confounder is left out, the estimate is biased.</p>
<p><b>4. Overlap (common support): at every value of the confounders there are both treated and untreated subjects.</b> If subjects with certain characteristics always (or never) get the treatment, there is nobody to compare them with. The effect can then be estimated only with model assumptions (extrapolation), or only for the overlapping part.</p>
<p><b>5. The confounders are measured accurately.</b> Confounders are often latent variables that we measure only imperfectly (for example the “state of health” with a few questions). Controlling for an imperfect measure the bias decreases, but does not disappear completely.</p>
</div>
</section>

<section class="sec" id="c-po">
<h2><span class="num">1</span>The model of potential outcomes</h2>
<p>The elements of the model: subjects ($i = 1, \dots, N$), a binary treatment ($x_i \in \{0, 1\}$), and for every subject two potential outcomes, $y^0_i$ and $y^1_i$. The observed outcome is the potential outcome belonging to the treatment actually received:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Observed outcome</span>$$y_i = x_iy^1_i + (1 - x_i)y^0_i$$<p>The fundamental problem of causal inference: of $y^1_i$ and $y^0_i$ only one is ever known, so the individual effect cannot be calculated for a single subject.</p></div>
  <div class="fcard"><span class="flabel">Individual and average effect</span>$$\text{ITE}_i = y^1_i - y^0_i, \qquad \text{ATE} = E\big(y^1 - y^0\big)$$<p>The ATE refers to a population; in a sample we estimate it with the average of the sample. The individual effect cannot be observed, but the average one can be estimated under suitable conditions.</p></div>
  <div class="fcard"><span class="flabel">Effects on subgroups</span>$$\text{ATET} = E\big(y^1 - y^0 \mid x = 1\big), \qquad \text{ATU} = E\big(y^1 - y^0 \mid x = 0\big)$$<p>With a heterogeneous effect these can differ: if those get the treatment for whom it is more useful, then ATET &gt; ATE. The ATE is the weighted average of the two.</p></div>
</div>
<p>With a quantitative causal variable (for example the amount of advertising spending) the logic is the same: a potential outcome belongs to every possible value of x, and the effect is the consequence of a change in x. The chapter concentrates on the binary case, because that is the clearest.</p>

<h3>When is the difference of the groups unbiased?</h3>
<p>From the data we can compare the average outcome of the treated and of the controls. This difference splits into two parts:</p>
<div class="fcard">$$E(y \mid x = 1) - E(y \mid x = 0) = \underbrace{E(y^1 \mid x = 1) - E(y^0 \mid x = 1)}_{\text{ATET}} + \underbrace{E(y^0 \mid x = 1) - E(y^0 \mid x = 0)}_{\text{selection bias}}$$<p>We added and subtracted the middle term $E(y^0 \mid x = 1)$, which cannot be observed. The selection bias measures how much the outcomes of the two groups would differ if neither received treatment.</p></div>
<details class="derive"><summary>Sufficient condition: with random assignment the difference is an unbiased estimate of the ATE</summary>
<p><b>1. The condition.</b> Let us assume that the treatment is independent of the potential outcomes: $(y^0, y^1) \perp x$. Then $E(y^1 \mid x = 1) = E(y^1)$ and $E(y^0 \mid x = 0) = E(y^0)$, and the same is true with the opposite condition.</p>
<p><b>2. The selection bias is zero.</b> $E(y^0 \mid x = 1) - E(y^0 \mid x = 0) = E(y^0) - E(y^0) = 0$.</p>
<p><b>3. ATET = ATE.</b> $E(y^1 - y^0 \mid x = 1) = E(y^1) - E(y^0) = \text{ATE}$.</p>
<p><b>4. Unbiasedness in the sample.</b> The difference in the sample is $\bar y_{x=1} - \bar y_{x=0}$; the expected value of the average of the treated is $E(y^1 \mid x = 1) = E(y^1)$, that of the controls $E(y^0)$. The expected value of the difference is therefore $E(y^1) - E(y^0) = \text{ATE}$. (The SUTVA assumption is needed for $y_i = x_iy^1_i + (1 - x_i)y^0_i$ really to hold.)</p>
<p><b>5. Conditional version.</b> If independence holds only with the confounders z fixed, $(y^0, y^1) \perp x \mid z$, then the reasoning above works within every stratum of z, and the ATE is the average of the differences in the strata weighted by the distribution of z: $\text{ATE} = \sum_z P(z)\big(E(y \mid x = 1, z) - E(y \mid x = 0, z)\big)$. For this there must be treated and control subjects in every stratum (overlap).</p>
</details>
<div class="viz" id="viz-po"></div>
</section>

<section class="sec" id="c-terkep">
<h2><span class="num">2</span>Causal map: confounders and bad control variables</h2>
<p>There are two ways to estimate the effect. In an <b>experiment</b> the researcher produces the variation of x (randomly), so all the variation is exogenous. With <b>observational data</b> the variation of x has several sources, and some of these are endogenous; we then condition on the endogenous sources so that only the exogenous variation remains. Between the two is the <b>natural experiment</b>: there is no experimenter, but an external event (an earthquake, a change of law, a lottery) assigns the treatment as if it were random.</p>
<h3>The three types of confounders</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Common cause</span>$$z \to x, \qquad z \to y$$<p>The most frequent case. Example: because of an interest in running somebody reads running sites (and so sees the shoe advertisement) and also buys running shoes. The two would go together even without the effect of the advertisement.</p></div>
  <div class="fcard"><span class="flabel">2. Mechanism of reverse causality</span>$$y \to z \to x$$<p>The outcome affects a variable that affects the causal variable in turn. Example: bank branches with weaker results get more marketing support; so support “goes together” with weak results.</p></div>
  <div class="fcard"><span class="flabel">3. Unwanted mechanism</span>$$x \to z \to y$$<p>x affects y through this channel too, but we do not want to count this in the effect. Example: if we observe house prices only on houses sold, the intervention may also change the composition of the houses sold.</p></div>
</div>
<p>Confounders come most often from <b>selection</b>: the subjects themselves decide about the treatment (self-selection), or others decide about them, and this decision is related to the outcome.</p>
<h3>Bad control variables (bad conditioners): what we must not control for</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Exogenous source of variation</span>$$z \to x \ \ (\text{and } z \not\to y)$$<p>If we control for this, we take away exactly the “good”, random variation. It causes no bias, but the estimate becomes less accurate (larger standard error).</p></div>
  <div class="fcard"><span class="flabel">2. A variable of the mechanism we are looking for</span>$$x \to m \to y$$<p>If we are interested in the total effect, controlling for the mediating variable makes part of the effect disappear. Example: for the effect of an advertisement we do not control for whether the customer noticed the advertisement.</p></div>
  <div class="fcard"><span class="flabel">3. Common consequence (collider)</span>$$x \to c \leftarrow y$$<p>If both x and y affect c, controlling for c creates a spurious relation between x and y. Example: if we examine only the successful (surviving) companies, survival is the collider.</p></div>
</div>
<p>In our thinking confounders are latent variables; in the data there is often only an imperfect measure of them, or none at all. If a confounder is left out, the estimate contains <b>omitted variable bias</b>. It can happen that the same variable is a confounder and a bad control at the same time (for example a satisfaction index that both x and y affect, but which also affects x); it is then worth doing both estimates, and if they are close to each other, the conclusion is more reliable.</p>
<div class="viz" id="viz-dag"></div>
</section>

<section class="sec" id="c-ovb">
<h2><span class="num">3</span>Omitted variable bias</h2>
<p>Let us assume that the “true” model is $y = \beta_0 + \beta_1x + \beta_2z + \varepsilon$, but we leave out z and regress y on x only. The coefficient of the short regression then estimates not $\beta_1$ but a mixture of $\beta_1$ and the effect of z.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The formula of the bias</span>$$\text{plim}\,\hat b_{\text{short}} = \beta_1 + \beta_2\delta, \qquad \delta = \frac{\mathrm{Cov}(x, z)}{\mathrm{Var}(x)}$$<p>δ is the slope of the regression of z on x. The bias is zero if z does not affect y ($\beta_2 = 0$), or if z is not related to x ($\delta = 0$).</p></div>
  <div class="fcard"><span class="flabel">The direction of the bias</span>$$\mathrm{sgn}(\text{bias}) = \mathrm{sgn}(\beta_2)\cdot\mathrm{sgn}(\delta)$$<p>If z affects y positively and is positively correlated with x, the short regression overestimates. If one of them is negative, it underestimates. This is useful even if we cannot measure z: we can infer the direction of the bias.</p></div>
  <div class="fcard"><span class="flabel">Identity in the sample</span>$$\hat b_{\text{short}} = \hat b_1 + \hat b_2\hat\delta$$<p>Because of the algebra of OLS this holds exactly in the sample too: the difference between the coefficients of x in the short and the long regression is the coefficient of z in the long regression times the slope of the regression of z on x.</p></div>
</div>
<details class="derive"><summary>Derivation</summary>
<p><b>1.</b> The slope of the short regression is $\hat b_{\text{short}} = \widehat{\mathrm{Cov}}(x, y)/\widehat{\mathrm{Var}}(x)$.</p>
<p><b>2.</b> Substituting $y = \beta_0 + \beta_1x + \beta_2z + \varepsilon$: $\mathrm{Cov}(x, y) = \beta_1\mathrm{Var}(x) + \beta_2\mathrm{Cov}(x, z) + \mathrm{Cov}(x, \varepsilon)$.</p>
<p><b>3.</b> If $\mathrm{Cov}(x, \varepsilon) = 0$ (in the true model x is exogenous), then dividing by $\mathrm{Var}(x)$: $\text{plim}\,\hat b_{\text{short}} = \beta_1 + \beta_2\,\mathrm{Cov}(x, z)/\mathrm{Var}(x) = \beta_1 + \beta_2\delta$.</p>
<p><b>4. Version in the sample.</b> For the residual of the long regression $y = \hat b_0 + \hat b_1x + \hat b_2z + e$, where e is uncorrelated with x. Doing the same step with the sample covariances we get the exact identity $\hat b_{\text{short}} = \hat b_1 + \hat b_2\hat\delta$.</p>
</details>
<p>The seminar problem asks the same question: if we leave a variable out of a regression, why and by how much does the coefficient of x change? The answer is always the formula above; and which equation is the “right” one is decided not by the fit but by the causal map (the confounder has to be kept in, the bad control has to be left out).</p>
<div class="viz" id="viz-ovb"></div>
</section>

<section class="sec" id="c-modszerek">
<h2><span class="num">4</span>Methods of filtering out the confounders</h2>
<p>If the confounders are measured and conditional independence holds, the bias can be filtered out in several ways. Each carries out the same principle: we compare only subjects with a similar z.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Exact (perfect) matching</span>$$\widehat{\text{ATE}} = \sum_c\frac{n_c}{N}\big(\bar y_{c,1} - \bar y_{c,0}\big)$$<p>The cells c are all combinations of the values of the confounders. Exact, but the number of cells grows exponentially with the number of variables (curse of dimensionality), and with continuous variables there is a single observation in almost every cell.</p></div>
  <div class="fcard"><span class="flabel">Imperfect matching</span>$$z \mapsto \text{categories (e.g. age: 2, income: 3, sex: 2)}$$<p>We form coarser categories (2 · 3 · 2 = 12 cells). Some difference between the groups may remain within the cell, so the bias decreases but does not necessarily disappear.</p></div>
  <div class="fcard"><span class="flabel">Regression with control variables</span>$$y = b_0 + b_1x + \gamma^Tz + e$$<p>Instead of matching we assume a functional form. It works with many variables too, but if the true relation is not linear, or the effect is heterogeneous, some bias may remain.</p></div>
  <div class="fcard"><span class="flabel">Propensity score (Rosenbaum–Rubin)</span>$$(y^0, y^1) \perp x \mid z \ \Rightarrow\ (y^0, y^1) \perp x \mid p(z)$$<p>It is enough to match or stratify by the one-dimensional $p(z) = P(x = 1 \mid z)$. We typically estimate p(z) with logistic regression.</p></div>
  <div class="fcard"><span class="flabel">Inverse probability weighting (IPW)</span>$$E(y^1) = E\Big(\frac{xy}{p(z)}\Big), \quad E(y^0) = E\Big(\frac{(1 - x)y}{1 - p(z)}\Big)$$<p>Treated subjects of a rarely treated type get a large weight, so the composition of the weighted treated group imitates that of the whole population.</p></div>
</div>
<h3>How is a causal analysis built up?</h3>
<ol class="steps">
  <li><span class="who">Question</span><b>The exact definition of the intervention and the outcome.</b> What is the treatment, who are the subjects, what is the outcome, over what horizon? Which effect are we interested in: ATE, ATET, or the effect on a subgroup?</li>
  <li><span class="who">Map</span><b>Drawing a causal map.</b> Every variable (even if not measured) that affects x or y. From this can be read which are the confounders and which the bad controls.</li>
  <li><span class="who">Data</span><b>Measuring the confounders.</b> We look at which latent variable has an observed counterpart, and how accurate its measurement is. For what is missing we estimate the direction of the bias with the omitted variable formula.</li>
  <li><span class="who">Overlap</span><b>Covariate balance and common support.</b> We compare the composition of the two groups (age, sex, income) and the distribution of the propensity score: is there overlap everywhere?</li>
  <li><span class="who">Estimation</span><b>Several methods.</b> Stratification or matching, regression, propensity score. If the various methods give similar results, this strengthens the conclusion.</li>
  <li><span class="who">Criticism</span><b>Sensitivity analysis.</b> How much would the result change if there were an unmeasured confounder too? Besides internal validity (is the effect right in this sample) we also weigh external validity: is it true for another population too?</li>
</ol>
<div class="viz" id="viz-match"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">5</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ If the treated recover more often, the treatment is effective.</b><p class="ok">✓ The difference = ATET + selection bias. If subjects with better chances to begin with received the treatment, the difference can be positive without any effect.</p></div>
  <div class="bad"><b>✗ The individual effect can be estimated if we have enough data.</b><p class="ok">✓ For one subject only one of the two potential outcomes can ever be observed. The average effect can be estimated, the individual one only with further (strong) assumptions.</p></div>
  <div class="bad"><b>✗ The more variables we control for, the better.</b><p class="ok">✓ Controlling for mechanism variables and colliders we create bias, controlling for exogenous sources we lose accuracy. The choice has to be based on the causal map.</p></div>
  <div class="bad"><b>✗ If an omitted variable is correlated with x, it causes bias in any case.</b><p class="ok">✓ Only if it affects y too ($\beta_2 \ne 0$). The bias is $\beta_2\delta$: both factors have to be non-zero.</p></div>
  <div class="bad"><b>✗ Random assignment = the treatment is handed out by throwing dice.</b><p class="ok">✓ The condition is independence of the potential outcomes. Throwing dice ensures this, but a natural experiment can satisfy it too; on the other hand throwing dice is not enough in itself if, for example, the participants then choose for themselves.</p></div>
  <div class="bad"><b>✗ The ATE and the ATET are the same.</b><p class="ok">✓ Only with a homogeneous effect, or if the assignment is random. If those choose the treatment for whom it is more useful, ATET &gt; ATE.</p></div>
  <div class="bad"><b>✗ The propensity score solves the problem of unmeasured confounders.</b><p class="ok">✓ The propensity score balances only the (measured) variables put into it. The bias of the unmeasured confounders remains, just as with regression.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">6</span>Practice</h2>
<div class="quiz">
<details><summary>What are the elements and assumptions of the model of potential outcomes? What is a sufficient condition for the unbiased estimation of the ATE?</summary>
<div class="ans">Elements: subjects, treatment (x), outcome (y), two potential outcomes ($y^0$, $y^1$), individual effect ($y^1 - y^0$), average effects (ATE, ATET). Assumptions: SUTVA (the outcome of the subject depends only on its own treatment, and the treatment is unambiguous), the observed outcome is $y = xy^1 + (1 - x)y^0$. Sufficient condition: random assignment, $(y^0, y^1) \perp x$; then the difference of the averages of the treated and of the controls is an unbiased estimate of the ATE.</div></details>
<details><summary>Decompose the difference of the average outcomes of the treated and the untreated!</summary>
<div class="ans">$E(y \mid x = 1) - E(y \mid x = 0) = \text{ATET} + \big(E(y^0 \mid x = 1) - E(y^0 \mid x = 0)\big)$. The first term is the effect on the treated, the second the selection bias.</div></details>
<details><summary>List the types of confounders with an example of each!</summary>
<div class="ans">Common cause (z affects x and y: an interest in running affects seeing the advertisement and buying shoes), mechanism of reverse causality (y affects z, z affects x: the weak branch gets more support), unwanted mechanism (x affects z, z affects y, but we do not want to count this channel).</div></details>
<details><summary>Which are the bad control variables (bad conditioners)?</summary>
<div class="ans">The exogenous source of variation of the causal variable (we lose accuracy), the mediating variable of the mechanism we are looking for (we take out part of the effect), and the common consequence of x and y, the collider (we create a spurious relation).</div></details>
<details><summary>A study looks at the relation of salary and further training; the size of the company affects both further training and salary. What is this, and what should we do with it?</summary>
<div class="ans">A confounder of the common cause type. We have to control for it (stratification by company size, or including it in the regression), otherwise the higher salary of the large companies looks like the effect of further training.</div></details>
<details><summary>What is the formula of the omitted variable bias, and when is it zero?</summary>
<div class="ans">$\text{plim}\,\hat b_{\text{short}} = \beta_1 + \beta_2\,\mathrm{Cov}(x, z)/\mathrm{Var}(x)$. It is zero if the omitted z does not affect y ($\beta_2 = 0$), or if it is not correlated with x. The sign of the bias is the product of the signs of $\beta_2$ and $\mathrm{Cov}(x, z)$.</div></details>
<details><summary>What is the difference between exact and imperfect matching? Why is exact matching hard?</summary>
<div class="ans">With exact matching every combination of the values of the confounders is a separate cell; with imperfect matching we form coarser categories. With exact matching the number of cells is multiplied by each variable (for example 2 sexes × 51 ages × continuous income), so in most of the cells there are not both treated and control subjects; with imperfect matching the remaining differences within the cell can cause bias.</div></details>
<details><summary>What is the propensity score, and why is it enough to match on it?</summary>
<div class="ans">$p(z) = P(x = 1 \mid z)$, the probability of treatment given the confounders. According to the theorem of Rosenbaum and Rubin, if the treatment is independent of the potential outcomes conditional on z, then it is also independent conditional on p(z). So instead of many-dimensional matching we can match or stratify by a single number.</div></details>
</div>
</section>
`;


  // ---------- 1. Potenciális kimenetek: ITE, ATE, ATET, szelekciós torzítás ----------
  function vizPO(root) {
    const f = frame(root, 'Potential outcomes: what do we measure, and what would we like to measure?', '2000 simulated patients. Everybody has two potential outcomes: y⁰ (whether they recover without treatment) and y¹ (whether they recover with treatment). Women recover more often even without treatment (55% as opposed to 30% of the men). The selection slider sets how much more often women get treatment. On the left the first 10 subjects (the value in faint type cannot be observed in reality), on the right the true and the estimated average effects.');
    const sS = slider(f.ctr, { label: 'selection: P(treatment | woman) − P(treatment | man)', min: 0, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'average effect τ (change of the chance of recovery)', min: -0.2, max: 0.4, step: 0.05, value: 0.1, format: n2 }, upd);
    const sH = slider(f.ctr, { label: 'heterogeneity h (τ + h for men, τ − h for women)', min: 0, max: 0.2, step: 0.05, value: 0.05, format: n2 }, upd);
    const [Lp, Rp] = twin(f); const N = 2000, g = rng(1923);
    const P = Array.from({ length: N }, () => ({ fem: g() < 0.5 ? 1 : 0, u0: g(), u1: g(), ux: g() }));
    const cl = v => Math.max(0.01, Math.min(0.99, v));
    function upd() {
      const sel = sS.value, tau = sT.value, h = sH.value;
      const D = P.map(p => { const p0 = p.fem ? 0.55 : 0.3, p1 = cl(p0 + tau + (p.fem ? -h : h)), px = p.fem ? 0.5 + sel / 2 : 0.5 - sel / 2;
        const y0 = p.u0 < p0 ? 1 : 0, y1 = p.u1 < p1 ? 1 : 0, x = p.ux < px ? 1 : 0; return { fem: p.fem, y0, y1, x, y: x ? y1 : y0 }; });
      const avg = (arr, fn) => arr.length ? arr.reduce((s, d) => s + fn(d), 0) / arr.length : NaN;
      const T = D.filter(d => d.x), C = D.filter(d => !d.x);
      const ATE = avg(D, d => d.y1 - d.y0), ATET = avg(T, d => d.y1 - d.y0), ATU = avg(C, d => d.y1 - d.y0);
      const naive = avg(T, d => d.y) - avg(C, d => d.y), selB = avg(T, d => d.y0) - avg(C, d => d.y0);
      const strat = [1, 0].map(s => { const G = D.filter(d => d.fem === s), t = G.filter(d => d.x), c = G.filter(d => !d.x); return { n: G.length, nt: t.length, nc: c.length, d: avg(t, d => d.y) - avg(c, d => d.y) }; });
      const est = strat.every(s => s.nt && s.nc) ? strat.reduce((s, r) => s + r.n * r.d, 0) / N : NaN;
      const rows = D.slice(0, 10).map((d, i) => {
        const c0 = d.x ? 'style="opacity:.35"' : 'style="font-weight:700"', c1 = d.x ? 'style="font-weight:700"' : 'style="opacity:.35"';
        return `<tr><td>${i + 1}.</td><td>${d.fem ? 'woman' : 'man'}</td><td>${d.x ? 'treated' : 'control'}</td><td ${c0}>${d.y0}</td><td ${c1}>${d.y1}</td><td style="opacity:.6">${d.y1 - d.y0 > 0 ? '+1' : d.y1 - d.y0}</td><td><b>${d.y}</b></td></tr>`; }).join('');
      Lp.innerHTML = `<div style="font-size:13px;color:var(--text-secondary);margin:4px 0 6px">The first 10 subjects (bold: observed, faint: cannot be observed)</div><table class="t" style="font-size:13px"><thead><tr><th>subject</th><th>sex</th><th>x</th><th>y⁰</th><th>y¹</th><th>ITE</th><th>y</th></tr></thead><tbody>${rows}</tbody></table>`;
      const mx = Math.max(...[ATE, ATET, ATU, naive, est, selB].filter(isFinite).map(Math.abs), 0.05);
      const sgn = v => (v < 0 ? '−' : '+') + n3(Math.abs(v));
      Rp.innerHTML = hbarsHTML('True average effects (known only in the simulation)', [['ATE', Math.abs(ATE), C4, sgn(ATE)], ['ATET (treated)', Math.abs(ATET), C3, sgn(ATET)], ['ATU (untreated)', Math.abs(ATU), MUTED, sgn(ATU)]], mx)
        + hbarsHTML('Estimates that can be calculated from the data', [['naive difference', Math.abs(naive), C2, sgn(naive)], ['stratified by sex', Math.abs(est), C1, isFinite(est) ? sgn(est) : '–']], mx)
        + hbarsHTML('Selection bias: E(y⁰ | x = 1) − E(y⁰ | x = 0)', [['bias', Math.abs(selB), C2, sgn(selB)]], mx);
      f.out.innerHTML = `<span>ATE: <b>${sgn(ATE)}</b></span><span>naive estimate: <b>${sgn(naive)}</b></span><span>stratified estimate: <b>${isFinite(est) ? sgn(est) : '–'}</b></span><span>proportion of the treated: <b>${n0(100 * T.length / N)}%</b></span>`;
      const d1 = D[0];
      explain(f.calc, null, [
        [`Every subject has two potential outcomes, but we see only one of them. Subject 1 is ${d1.fem ? 'woman' : 'man'}, ${d1.x ? 'treated' : 'untreated'}; the individual effect (ITE) is the difference of the two potential outcomes, and the observed outcome is the one belonging to the actual treatment:`, String.raw`\text{ITE}_1 = y^1_1 - y^0_1 = ${d1.y1} - ${d1.y0} = ${d1.y1 - d1.y0}, \qquad y_1 = x_1y^1_1 + (1 - x_1)y^0_1 = ${d1.y}`],
        ['The average effects are the averages of the individual effects: for everybody (ATE), for the treated (ATET) and for the untreated (ATU). If the effect differs by sex and there are more women among the treated, the three numbers differ:', String.raw`\text{ATE} = \frac{1}{N}\sum_i(y^1_i - y^0_i) = ${F(ATE, 3)}, \quad \text{ATET} = ${F(ATET, 3)}, \quad \text{ATU} = ${F(ATU, 3)}`],
        [`From the observed data we can compare the recovery rates of the treated and of the control group (${T.length} treated, ${C.length} controls):`, String.raw`\bar y_{x=1} - \bar y_{x=0} = ${F(avg(T, d => d.y), 3)} - ${F(avg(C, d => d.y), 3)} = ${F(naive, 3)}`],
        ['This naive difference splits exactly into two parts: the effect on the treated and the selection bias. The bias measures how much the two groups would differ even if nobody received treatment:', String.raw`\underbrace{${F(naive, 3)}}_{\text{naive}} = \underbrace{${F(ATET, 3)}}_{\text{ATET}} + \underbrace{${sg(selB, 3)}}_{E(y^0 \mid x = 1) - E(y^0 \mid x = 0)}`],
        [isFinite(est) ? `Sex is the only confounder here, so comparing within each sex (stratification) the treatment is random. We weight the differences in the two strata by the size of the strata.${Math.min(strat[0].nc, strat[1].nt) < 150 ? ` With strong selection the overlap is weak: there are only ${strat[0].nc} untreated women and only ${strat[1].nt} treated men, so the stratified estimate is unbiased but noisy (here two standard errors are about ±${n2(2 * Math.sqrt(0.25 * (strat[0].n ** 2 * (1 / strat[0].nt + 1 / strat[0].nc) + strat[1].n ** 2 * (1 / strat[1].nt + 1 / strat[1].nc))) / N)}).` : ''}` : ' Stratification needs both treated and control subjects in every stratum; with this setting one of the groups is missing from one of the strata (missing overlap).', isFinite(est) ? String.raw`\widehat{\text{ATE}} = \frac{${strat[0].n}}{${N}}\cdot ${sg(strat[0].d, 3)} + \frac{${strat[1].n}}{${N}}\cdot ${sg(strat[1].d, 3)} = ${F(est, 3)}` : String.raw`\text{no overlap}`],
        [sel === 0 ? 'Selection is now 0: the treatment comes with the same probability for everybody, that is, random assignment. The selection bias is then only sampling noise, and the naive difference is an unbiased estimate of the ATE too.' : 'Set the selection to 0: with random assignment the potential outcomes of the two groups have the same distribution, the selection bias disappears (only sampling noise remains), and ATET = ATE, so the naive difference is unbiased too.', String.raw`(y^0, y^1) \perp x \ \Rightarrow\ E(y \mid x = 1) - E(y \mid x = 0) = E(y^1) - E(y^0) = \text{ATE}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Okozati térkép: confounderek és rossz kontrollváltozók ----------
  const SCEN = {
    cc: { name: 'common cause', good: true, z: 'z: common cause', zsub: 'confounder', target: 'b',
      edges: [['z', 'x', 'c2'], ['z', 'y', 'c2'], ['x', 'y', 'c1']], zy: 40,
      text: 'z affects both x and y (for example the customer\'s interest affects both seeing the advertisement and buying). If we do not control for it, x and y move together even if x has no effect. We have to control for z.' },
    rev: { name: 'reverse causality', good: true, z: 'z: mediator', zsub: 'y affects it, it affects x', target: 'b',
      edges: [['y', 'z', 'c2'], ['z', 'x', 'c2'], ['x', 'y', 'c1']], zy: 40,
      text: 'The part of y of its own (independent of x) affects z, and z affects x: the mechanism of reverse causality. This is a confounder too, and we have to control for it.' },
    unw: { name: 'unwanted mechanism', good: true, z: 'z: unwanted channel', zsub: 'x affects it, it affects y', target: 'b',
      edges: [['x', 'z', 'c2'], ['z', 'y', 'c2'], ['x', 'y', 'c1']], zy: 40,
      text: 'x affects y through z too, but we do not want to count this channel in the effect (for example a change in the composition of the sample). The effect we are looking for is the direct effect, so we control for z.' },
    exo: { name: 'exogenous source', good: false, z: 'z: exogenous source', zsub: 'affects only x', target: 'b',
      edges: [['z', 'x', 'c4'], ['x', 'y', 'c1']], zy: 40,
      text: 'z is related to y only through x: it is the source of the exogenous variation of x. Controlling for it causes no bias, but takes away part of the variation of x, so the estimate becomes less accurate.' },
    mech: { name: 'mechanism looked for', good: false, z: 'm: mechanism', zsub: 'part of the effect', target: 'tot',
      edges: [['x', 'z', 'c1'], ['z', 'y', 'c1'], ['x', 'y', 'c1']], zy: 40,
      text: 'x affects y partly through m, and we are interested in the total effect. If we control for m, we take out part of the effect: the estimate measures only the direct effect.' },
    col: { name: 'collider', good: false, z: 'c: common consequence', zsub: 'both x and y affect it', target: 'b',
      edges: [['x', 'z', 'c4'], ['y', 'z', 'c4'], ['x', 'y', 'c1']], zy: 245,
      text: 'Both x and y affect c. If we control for c (for example we look only at the observations with a high c), a spurious relation arises between x and y: given c, a smaller y belongs to a large x.' },
  };
  function vizDag(root) {
    const f = frame(root, 'Causal map: should we control for z?', 'Six typical situations. In each we are looking for the effect of x on y; z is a third variable. On a simulated sample of 1000 elements we run two regressions: y ~ x (without z) and y ~ x + z. The bands show the effect looked for and the two estimates (with ±1.96 standard errors).');
    let cur = 'cc'; const keys = Object.keys(SCEN);
    const allBtn = buttons(f, keys.slice(0, 3).map(k => [SCEN[k].name, () => { cur = k; upd(); }])).concat(buttons(f, keys.slice(3).map(k => [SCEN[k].name, () => { cur = k; upd(); }])));
    const mark = () => allBtn.forEach((b, i) => b.classList.toggle('on', keys[i] === cur));
    const sB = slider(f.ctr, { label: 'true effect of x β', min: 0, max: 1, step: 0.1, value: 0.5, format: n1 }, upd);
    const sG = slider(f.ctr, { label: 'strength of the arrows connected with z γ', min: 0, max: 1.5, step: 0.1, value: 1, format: n1 }, upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      mark();
      const S = SCEN[cur], b = sB.value, gm = sG.value, n = 1000, g = rng(500 + seed * 37), X = [], Y = [], Z = [];
      for (let i = 0; i < n; i++) {
        const e1 = normal(g), e2 = normal(g), e3 = normal(g); let x, y, z;
        if (cur === 'cc') { z = e3; x = gm * z + e1; y = b * x + gm * z + e2; }
        else if (cur === 'rev') { const u = e2; z = gm * u + e3; x = gm * z + e1; y = b * x + u; }
        else if (cur === 'unw') { x = e1; z = gm * x + e3; y = b * x + gm * z + e2; }
        else if (cur === 'exo') { z = e3; x = gm * z + e1; y = b * x + e2; }
        else if (cur === 'mech') { x = e1; z = gm * x + e3; y = b * x + gm * z + e2; }
        else { x = e1; y = b * x + e2; z = gm * x + gm * y + e3; }
        X.push(x); Y.push(y); Z.push(z);
      }
      const r1 = ols(X.map(v => [v]), Y), r2 = ols(X.map((v, i) => [v, Z[i]]), Y);
      const tgt = S.target === 'tot' ? b + gm * gm : b;
      const nodes = { x: party(75, 140, 'x', 'cause (treatment)', 'me', 120), y: party(395, 140, 'y', 'outcome', 'cp', 120), z: party(235, S.zy, S.z.split(':')[0], S.z.split(': ')[1], 'bank', 170) };
      dag(Lp, { w: 470, h: 285, minScale: 0.7, aria: 'Causal map', nodes, edges: S.edges.map(([a, c, col]) => ({ from: a, to: c, color: col, label: a === 'x' && c === 'y' ? (S.target === 'tot' ? 'direct β' : 'β ?') : 'γ', lane: 0 })), caption: S.text });
      const e1 = r1.b[1], e2 = r2.b[1], mx = Math.max(Math.abs(tgt), Math.abs(e1) + 1.96 * r1.se[1], Math.abs(e2) + 1.96 * r2.se[1], 0.2);
      const sgn = v => (v < 0 ? '−' : '') + n2(Math.abs(v));
      const ok = v => Math.abs(v - tgt) < 2.5 * Math.max(r1.se[1], r2.se[1]);
      Rp.innerHTML = hbarsHTML('Effect looked for and estimated effect', [[S.target === 'tot' ? '(total) effect looked for' : 'effect looked for', Math.abs(tgt), C4, sgn(tgt)], ['estimate without z', Math.abs(e1), ok(e1) ? C1 : C2, `${sgn(e1)} ± ${n2(1.96 * r1.se[1])}`], ['estimate with z', Math.abs(e2), ok(e2) ? C1 : C2, `${sgn(e2)} ± ${n2(1.96 * r2.se[1])}`]], mx)
        + `<p style="font-size:13px;color:var(--text-secondary);margin-top:10px">${S.good ? '<b>Right decision:</b> we have to control for z (confounder).' : '<b>Right decision:</b> we must not control for z (bad control variable).'} Blue band: the estimate is consistent with the effect looked for; pink: biased.</p>`;
      f.out.innerHTML = `<span>looked for: <b>${sgn(tgt)}</b></span><span>without z: <b>${sgn(e1)}</b> (SE ${n3(r1.se[1])})</span><span>with z: <b>${sgn(e2)}</b> (SE ${n3(r2.se[1])})</span>`;
      const steps = [
        ['The two estimates: the coefficient of x in the simple regression, and in the multiple regression that contains z too. The multiple regression coefficient measures how y changes with x if z is fixed:', String.raw`y = a + b_1x + e: \ \hat b_1 = ${F(e1, 3)}, \qquad y = a + b_1x + b_2z + e: \ \hat b_1 = ${F(e2, 3)}, \ \hat b_2 = ${F(r2.b[2], 3)}`],
      ];
      if (cur === 'cc') steps.push(['With a common cause the regression without z also measures the “back-door” path through z. In theory because of x = γz + e₁, Cov(x, z) = γ, Var(x) = γ² + 1, so the bias is:', String.raw`\text{plim}\,\hat b_1 = \beta + \gamma\cdot\frac{\gamma}{\gamma^2 + 1} = ${F(b, 2)} + \frac{${F(gm * gm, 2)}}{${F(gm * gm + 1, 2)}} = ${F(b + gm * gm / (gm * gm + 1), 3)}`]);
      if (cur === 'rev') steps.push(['Here the own shock of y (u) affects x in turn through z, so x and u are correlated. Fixing z closes this path. In theory the limit of the estimate without z:', String.raw`\text{plim}\,\hat b_1 = \beta + \frac{\mathrm{Cov}(x, u)}{\mathrm{Var}(x)} = ${F(b, 2)} + \frac{\gamma^2}{\gamma^2(\gamma^2 + 1) + 1} = ${F(b + gm * gm / (gm * gm * (gm * gm + 1) + 1), 3)}`]);
      if (cur === 'unw') steps.push(['The regression without z measures the total effect: the direct effect and the unwanted z channel (γ · γ). Since only the direct effect is needed, we control for z:', String.raw`\text{total} = \beta + \gamma^2 = ${F(b, 2)} + ${F(gm * gm, 2)} = ${F(b + gm * gm, 2)}, \qquad \text{direct} = \beta = ${F(b, 2)}`]);
      if (cur === 'exo') steps.push(['With an exogenous source both estimates are unbiased, but with z the standard error is larger, because only the part of x independent of z (e₁) remains for the estimation. The ratio of the standard errors in theory:', String.raw`\frac{\mathrm{SE}(\hat b_1 \mid z)}{\mathrm{SE}(\hat b_1)} \approx \sqrt{\frac{\mathrm{Var}(x)}{\mathrm{Var}(x \mid z)}} = \sqrt{\gamma^2 + 1} = ${F(Math.sqrt(gm * gm + 1), 3)}, \qquad \text{measured: } ${F(r2.se[1] / r1.se[1], 3)}`]);
      if (cur === 'mech') steps.push(['The effect looked for is the total effect, which consists of the direct part and the part through m. Controlling for m only the direct part remains:', String.raw`\text{total} = \beta + \gamma\cdot\gamma = ${F(b, 2)} + ${F(gm * gm, 2)} = ${F(b + gm * gm, 2)}, \qquad \hat b_1(\text{with m}) \approx \beta = ${F(b, 2)}`]);
      if (cur === 'col') steps.push(['With a collider there is no bias without z. If we fix c, x and y become related: given c, if x is large, y “has to” be smaller. The limit of the coefficient together with c (calculated for normal variables):', String.raw`\text{plim}\,\hat b_1(c\text{ included}) = ${F(colPlim(b, gm), 3)} \ne \beta = ${F(b, 2)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }
  // a collideres regresszió határértéke: y ~ x + c, ahol c = γx + γy + e3 (populációs kovarianciákból)
  function colPlim(b, gm) {
    const vx = 1, vy = b * b + 1, cxy = b, cxc = gm + gm * b, cyc = gm * b + gm * vy, vc = gm * gm * vx + gm * gm * vy + 2 * gm * gm * cxy + 1;
    const det = vx * vc - cxc * cxc; return (vc * cxy - cxc * cyc) / det;
  }

  // ---------- 3. Kihagyott változó torzítása ----------
  function vizOVB(root) {
    const f = frame(root, 'Omitted variable bias: why does the coefficient change?', 'Data generating process: y = 1 + 1·x + β₂·z + ε, where the correlation of z and x is ρ. The short regression (y ~ x) leaves out z, the long one (y ~ x + z) contains it. 300 observations; the colour of the points shows the value of z.');
    const sB = slider(f.ctr, { label: 'effect of z on y (β₂)', min: -2, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const sR = slider(f.ctr, { label: 'correlation ρ of x and z', min: -0.9, max: 0.9, step: 0.1, value: 0.6, format: n1 }, upd);
    const n = 300, g = rng(777), E1 = [], E2 = [], E3 = []; for (let i = 0; i < n; i++) { E1.push(normal(g)); E2.push(normal(g)); E3.push(normal(g)); }
    const [Lp, Rp] = twin(f);
    function upd() {
      const b2 = sB.value, rho = sR.value, X = E1, Z = E1.map((x, i) => rho * x + Math.sqrt(1 - rho * rho) * E2[i]), Y = X.map((x, i) => 1 + x + b2 * Z[i] + E3[i]);
      const rs = ols(X.map(v => [v]), Y), rl = ols(X.map((v, i) => [v, Z[i]]), Y), rz = ols(X.map(v => [v]), Z);
      const hi = Z.filter(z => z > 0.5).length;
      const ys = [...Y].sort((a, c) => a - c), y0 = Math.min(ys[2], -4), y1 = Math.max(ys[n - 3], 6);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-3.2, 3.2], label: 'x', format: n0, ticks: 6 }, y: { domain: [y0, y1], label: 'y', format: n0 },
        legend: [{ label: 'z > 0.5', color: C2, point: true }, { label: 'z < −0.5', color: C3, point: true }, { label: 'short regression', color: C4 }, { label: 'true effect (z fixed)', color: C1 }],
        series: [{ type: 'points', data: X.map((x, i) => [x, Y[i], Z[i]]).filter(p => p[2] > 0.5).map(p => [p[0], p[1]]), color: C2, r: 2.6, opacity: 0.6, ring: false, name: 'z > 0.5' },
          { type: 'points', data: X.map((x, i) => [x, Y[i], Z[i]]).filter(p => p[2] < -0.5).map(p => [p[0], p[1]]), color: C3, r: 2.6, opacity: 0.6, ring: false, name: 'z < −0.5' },
          { type: 'points', data: X.map((x, i) => [x, Y[i], Z[i]]).filter(p => Math.abs(p[2]) <= 0.5).map(p => [p[0], p[1]]), color: MUTED, r: 2.2, opacity: 0.45, ring: false, name: '|z| ≤ 0.5' },
          { type: 'line', data: [[-3.2, rs.b[0] - 3.2 * rs.b[1]], [3.2, rs.b[0] + 3.2 * rs.b[1]]], color: C4, width: 2.6, hover: false },
          { type: 'line', data: [[-3.2, 1 - 3.2], [3.2, 1 + 3.2]], color: C1, width: 2.2, dash: '6 4', hover: false }],
        tooltip: (p, s) => `<b>${s.name}</b><br>x = ${n2(p[0])}<br>y = ${n2(p[1])}` });
      const mx = Math.max(Math.abs(rs.b[1]), Math.abs(rl.b[1]), Math.abs(1 + b2 * rho), 1);
      const sgn = v => (v < 0 ? '−' : '') + n3(Math.abs(v));
      Rp.innerHTML = hbarsHTML('coefficient of x', [['true effect', 1, C1, '1.000'], ['long regression (y ~ x + z)', Math.abs(rl.b[1]), C3, sgn(rl.b[1])], ['short regression (y ~ x)', Math.abs(rs.b[1]), C4, sgn(rs.b[1])], ['theory: 1 + β₂ρ', Math.abs(1 + b2 * rho), MUTED, sgn(1 + b2 * rho)]], mx)
        + hbarsHTML('The two factors of the bias', [['β₂ (effect of z on y)', Math.abs(b2), C2, sgn(b2)], ['δ (regression of z on x)', Math.abs(rz.b[1]), C2, sgn(rz.b[1])]], Math.max(Math.abs(b2), Math.abs(rz.b[1]), 1));
      f.out.innerHTML = `<span>short: <b>${sgn(rs.b[1])}</b></span><span>long: <b>${sgn(rl.b[1])}</b></span><span>bias: <b>${sgn(rs.b[1] - rl.b[1])}</b></span>`;
      explain(f.calc, null, [
        ['The coefficients of the long regression (with z) are close to the true values (1 and β₂):', String.raw`\hat y = ${F(rl.b[0], 3)} + ${F(rl.b[1], 3)}\,x ${rl.b[2] < 0 ? '-' : '+'} ${F(Math.abs(rl.b[2]), 3)}\,z`],
        ['We regress the omitted z on x: δ shows how much larger z is on average if x is larger by one unit (for standard variables this is the correlation):', String.raw`\hat z = ${F(rz.b[0], 3)} + ${F(rz.b[1], 3)}\,x, \qquad \hat\delta = ${F(rz.b[1], 3)}`],
        ['The omitted variable formula: the coefficient of the short regression is the long coefficient plus the coefficient of z times δ. Because of the algebra of OLS this holds exactly in the sample:', String.raw`\hat b_{\text{short}} = \hat b_1 + \hat b_2\hat\delta = ${F(rl.b[1], 3)} + ${sg(rl.b[2], 3)}\cdot ${sg(rz.b[1], 3)} = ${F(rl.b[1] + rl.b[2] * rz.b[1], 3)} \quad (\text{measured: } ${F(rs.b[1], 3)})`],
        [Math.abs(b2 * rho) < 0.05 ? 'Now the bias is small, because z either does not affect y (β₂ ≈ 0) or is not correlated with x (ρ ≈ 0). An omitted variable causes bias only if both hold: this is the definition of the confounder in the language of regression.' : `The sign of the bias is the product of the signs of β₂ and ρ: now it is ${b2 * rho > 0 ? 'positive, that is, the short regression overestimates' : 'negative, that is, the short regression underestimates'} the effect. If either is zero, there is no bias.`, String.raw`\text{plim}\,\hat b_{\text{short}} = \beta_1 + \beta_2\frac{\mathrm{Cov}(x, z)}{\mathrm{Var}(x)} = 1 + ${sg(b2, 1)}\cdot ${sg(rho, 1)} = ${F(1 + b2 * rho, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Kontrollálási módszerek: rétegzés, párosítás, regresszió, propensity score ----------
  function vizMatch(root) {
    const f = frame(root, 'How do we filter out the effect of the confounders? Five methods on one sample', 'Simulated observational data (following the seminar problem): age, sex and income influence who gets the treatment, and also who recovers. The treatment increases the odds of recovery in the same proportion for everybody. On the left the distribution of the propensity score in the two groups (the overlap), on the right the estimates compared with the true ATE.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'sample size N', min: 500, max: 5000, step: 500, value: 2000, format: n0 }, go);
    const sS = slider(f.ctr, { label: 'strength of the selection', min: 0, max: 2, step: 0.25, value: 1, format: n2 }, go);
    let seed = 7; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, s = sS.value, g = rng(31 + seed * 101), D = [];
      for (let i = 0; i < N; i++) {
        const age = 20 + Math.floor(51 * g()), fem = g() < 0.5 ? 1 : 0, li = 1.2 + 0.015 * (age - 45) + 0.5 * normal(g);
        const px = logistic(-0.3 + s * (0.05 * (age - 45) + 0.9 * fem + 1.0 * (li - 1.2)));
        const l0 = 0.2 - 0.05 * (age - 45) + 0.7 * fem + 0.6 * (li - 1.2), p0 = logistic(l0), p1 = logistic(l0 + 0.7);
        const x = g() < px ? 1 : 0, y0 = g() < p0 ? 1 : 0, y1 = g() < p1 ? 1 : 0;
        D.push({ age, fem, li, x, y: x ? y1 : y0, te: p1 - p0 });
      }
      const ATE = mean(D.map(d => d.te));
      const diff = A => { const t = A.filter(d => d.x), c = A.filter(d => !d.x); return t.length && c.length ? mean(t.map(d => d.y)) - mean(c.map(d => d.y)) : NaN; };
      const naive = diff(D);
      const cellEst = keyf => { const M = {}; D.forEach(d => { const k = keyf(d); (M[k] = M[k] || []).push(d); }); let sw = 0, se = 0, used = 0, drop = 0; const cells = Object.keys(M).length;
        Object.values(M).forEach(A => { const v = diff(A); if (isFinite(v)) { sw += A.length; se += A.length * v; used++; } else drop += A.length; }); return { v: se / sw, cells, used, drop }; };
      const exSex = cellEst(d => d.fem);
      const ageM = mean(D.map(d => d.age)), qs = D.map(d => d.li).sort((a, c) => a - c), q1 = qs[Math.floor(N / 3)], q2 = qs[Math.floor(2 * N / 3)];
      const coarse = cellEst(d => `${d.age > ageM ? 1 : 0}|${d.li < q1 ? 0 : d.li < q2 ? 1 : 2}|${d.fem}`);
      const exact = cellEst(d => `${d.age}|${d.fem}`);
      const reg = ols(D.map(d => [d.x, d.age, d.fem, d.li]), D.map(d => d.y)).b[1];
      const bl = logit(D.map(d => [d.age, d.fem, d.li]), D.map(d => d.x)); D.forEach(d => { d.ps = logistic(bl[0] + bl[1] * d.age + bl[2] * d.fem + bl[3] * d.li); });
      const pss = D.map(d => d.ps).sort((a, c) => a - c), qq = [1, 2, 3, 4].map(k => pss[Math.floor(k * N / 5)]);
      const psE = cellEst(d => qq.filter(q => d.ps >= q).length);
      let a1 = 0, w1 = 0, a0 = 0, w0 = 0; D.forEach(d => { const p = Math.min(0.99, Math.max(0.01, d.ps)); if (d.x) { a1 += d.y / p; w1 += 1 / p; } else { a0 += d.y / (1 - p); w0 += 1 / (1 - p); } });
      const ipw = a1 / w1 - a0 / w0;
      const T = D.filter(d => d.x).map(d => d.ps), C = D.filter(d => !d.x).map(d => d.ps), hT = hist(T, 0, 1, 25, T.length || 1), hC = hist(C, 0, 1, 25, C.length || 1), ym = Math.max(hT.max, hC.max) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'estimated propensity score P(x = 1 | z)', format: fa, ticks: 5 }, y: { domain: [0, ym || 1], label: 'density', format: fa },
        legend: [{ label: `treated (${T.length})`, color: C2 }, { label: `control (${C.length})`, color: C1 }],
        series: [{ type: 'area', data: hC.pts, base: 0, color: C1, opacity: 0.25 }, { type: 'line', data: hC.pts, color: C1, width: 2, hover: false }, { type: 'area', data: hT.pts, base: 0, color: C2, opacity: 0.25 }, { type: 'line', data: hT.pts, color: C2, width: 2, hover: false }] });
      const M = [['naive difference', naive], ['stratification by sex', exSex.v], ['imperfect matching (12 cells)', coarse.v], ['regression with controls', reg], ['propensity score, 5 strata', psE.v], ['inverse probability weighting', ipw]];
      const mx = Math.max(ATE, ...M.map(m => Math.abs(m[1]))) * 1.05, sgn = v => (v < 0 ? '−' : '+') + n3(Math.abs(v)), se2 = 2 * Math.sqrt(0.25 * (1 / Math.max(1, T.length) + 1 / Math.max(1, C.length))), col = v => Math.abs(v - ATE) < se2 ? C1 : C2;
      Rp.innerHTML = hbarsHTML('True ATE (from the simulation)', [['ATE', ATE, C4, sgn(ATE)]], mx) + hbarsHTML(`Estimates (blue: within the sampling error, ±${n3(se2)}; pink: further away)`, M.map(([l, v]) => [l, Math.abs(v), col(v), sgn(v)]), mx);
      f.out.innerHTML = `<span>true ATE: <b>${sgn(ATE)}</b></span><span>naive: <b>${sgn(naive)}</b></span><span>propensity score: <b>${sgn(psE.v)}</b></span><span>exact matching (age × sex): <b>${exact.cells}</b> cells, ${n1(N / exact.cells)} subjects/cell</span>`;
      explain(f.calc, null, [
        ['In the simulation we know the true ATE: for every subject it can be calculated how much larger the probability of recovery is with treatment than without it, and we average this:', String.raw`\text{ATE} = \frac1N\sum_i\big(P(y^1_i = 1) - P(y^0_i = 1)\big) = ${F(ATE, 3)}`],
        [`The naive difference is the difference of the recovery rates of the treated and the controls. ${naive < ATE ? 'It underestimates, because among the treated there are more elderly people, who have a worse chance of recovery to begin with.' : 'It overestimates, because among the treated there are more women and people with a higher income, who have a better chance of recovery to begin with.'}`, String.raw`\bar y_{x=1} - \bar y_{x=0} = ${F(naive, 3)} \quad (\text{bias } ${sg(naive - ATE, 3)})`],
        [`Exact (perfect) matching: we compare the treated and the controls separately in every combination of the confounders. With continuous income this is impossible; age (in years) and sex alone already give ${exact.cells} cells, with ${n1(N / exact.cells)} subjects on average. With imperfect matching we form coarser categories: age (below / above the average) × income (thirds) × sex = 12 cells, of which ${coarse.used} can be used; the estimate is the average of the differences in the cells weighted by size:`, String.raw`\widehat{\text{ATE}} = \sum_c\frac{n_c}{N}\big(\bar y_{c,x=1} - \bar y_{c,x=0}\big) = ${F(coarse.v, 3)}`],
        ['Regression: in the linear probability model the coefficient of x is the effect, with the other variables fixed. If the effect or the role of the confounders is not linear, a small bias may remain:', String.raw`y = b_0 + b_1x + b_2\,\text{age} + b_3\,\text{woman} + b_4\ln\text{inc} + e, \qquad \hat b_1 = ${F(reg, 3)}`],
        ['Propensity score: with logistic regression we estimate the probability of treatment from the confounders, and match on this single number (here in five strata of equal size). According to the theorem of Rosenbaum and Rubin, if the treatment is random controlling for the confounders, then it is also random controlling for the propensity score:', String.raw`\hat p(z) = \Lambda(${F(bl[0], 2)} ${bl[1] < 0 ? '-' : '+'} ${F(Math.abs(bl[1]), 3)}\,\text{age} ${bl[2] < 0 ? '-' : '+'} ${F(Math.abs(bl[2]), 2)}\,\text{woman} ${bl[3] < 0 ? '-' : '+'} ${F(Math.abs(bl[3]), 2)}\ln\text{inc}), \qquad \widehat{\text{ATE}}_{\text{PS}} = ${F(psE.v, 3)}`],
        [`The estimate from a single sample differs from the true value because of sampling noise too; the order of magnitude of this is two standard errors, ${'\\(\\approx 2\\sqrt{0.25(1/n_1 + 1/n_0)}\\)'}. With the “New sample” button it can be seen that the unbiased methods fluctuate around the true value, while the naive estimate always errs in the same direction.`, String.raw`2\,\mathrm{SE} \approx 2\sqrt{0.25\Big(\frac{1}{${T.length}} + \frac{1}{${C.length}}\Big)} = ${F(se2, 3)}`],
        ['Inverse probability weighting: we take every treated subject with the weight 1/p and every control with 1/(1 − p), so the composition of the weighted groups imitates that of the whole population. If p is close to 0 or 1 (weak overlap), the weights explode:', String.raw`\widehat{\text{ATE}}_{\text{IPW}} = \frac{\sum x_iy_i/\hat p_i}{\sum x_i/\hat p_i} - \frac{\sum(1 - x_i)y_i/(1 - \hat p_i)}{\sum(1 - x_i)/(1 - \hat p_i)} = ${F(ipw, 3)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['oko/kauzalitas'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        y1: ['y¹ (potential outcome with treatment)', 'The outcome of the subject in the case of receiving treatment. If in reality it did not receive it, this is the counterfactual (unobservable) value.'],
        y0: ['y⁰ (potential outcome without treatment)', 'The outcome of the subject in the case of not receiving treatment. For a treated subject it cannot be observed.'],
        y: ['y (observed outcome)', 'The potential outcome belonging to the treatment actually received: y = x·y¹ + (1 − x)·y⁰.'],
        x: ['x (treatment, causal variable)', 'In the binary case 1 if the subject received treatment, 0 if not (control group). We are looking for the effect of this.'],
        z: ['z (third variable)', 'A further variable (or vector of variables) that can be a confounder or a bad control variable; the causal map decides which.'],
        ite: ['ITE (individual treatment effect)', 'y¹ − y⁰ for one subject. It can never be observed, because we see only one of the two potential outcomes.'],
        ate: ['ATE (average treatment effect)', 'E(y¹ − y⁰): the average of the individual effects in the whole population.'],
        atet: ['ATET (average treatment effect on the treated)', 'E(y¹ − y⁰ | x = 1): the average of the individual effects among those who actually received treatment.'],
        atu: ['ATU (average treatment effect on the untreated)', 'E(y¹ − y⁰ | x = 0): how much the outcome would change on average in the control group if they too received treatment.'],
        beta: ['β (the coefficients of the true model)', 'β₁: the effect of x on y with z fixed; β₂: the effect of z on y; β₀: constant.'],
        beff: ['β (true effect of x)', 'The causal effect set in the simulation: how much y grows if x grows by one unit, with everything else unchanged.'],
        gm: ['γ', 'The strength of the causal arrows connected with z in the simulation (or the coefficient vector of the control variables in the regression).'],
        delta: ['δ', 'The slope of the regression of the omitted z on x: Cov(x, z)/Var(x).'],
        b: ['Estimated coefficient', 'The estimated coefficient of the OLS regression; in the “short” regression without z, in the “long” one with z.'],
        eps: ['ε (error term)', 'The sum of all other effects not in the model and independent of x.'],
        ps: ['p(z) (propensity score)', 'P(x = 1 | z): the probability of treatment given the confounders; we typically estimate it with logistic regression.'],
        Lam: ['Λ (logistic function)', 'Λ(v) = 1/(1 + e^(−v)); this is how logistic regression links the probability to the linear index.'],
        nc: ['n_c', 'The number of observations in cell c (a combination of confounders); the weight of the difference in the cell.'],
        cov: ['Covariance', 'The measure of two variables moving together; the numerator of the regression slope.'],
        var: ['Variance', 'The scatter of the variable; the denominator of the regression slope.'],
      },
      symbols: [
        [String.raw`\\text\{ITE\}(?:_[i1])?`, 'ite'], [String.raw`\\text\{ATET\}`, 'atet'], [String.raw`\\text\{ATU\}`, 'atu'], [String.raw`\\widehat\{\\text\{ATE\}\}(?:_\{\\text\{(?:PS|IPW)\}\})?|\\text\{ATE\}`, 'ate'],
        [String.raw`y\^1(?:_[i1])?`, 'y1'], [String.raw`y\^0(?:_[i1])?`, 'y0'], [String.raw`(?<![A-Za-z\\{_^])y(?:_[i1])?(?![A-Za-z^])`, 'y'],
        [String.raw`(?<![A-Za-z\\{_^(])x(?:_[i1])?(?![A-Za-z^])|(?<=\()x(?=[,)| ])`, 'x'], [String.raw`(?<![A-Za-z\\{_^])z(?![A-Za-z^])`, 'z'],
        [String.raw`\\beta_[0-2]`, 'beta'], [String.raw`\\beta(?![A-Za-z_])`, 'beff'], [String.raw`\\gamma(?![A-Za-z])`, 'gm'], [String.raw`\\hat\\delta|\\delta(?![A-Za-z])`, 'delta'],
        [String.raw`\\hat b_(?:\{\\text\{short\}\}|[0-4])`, 'b'], [String.raw`\\varepsilon`, 'eps'], [String.raw`\\hat p(?:_i)?(?:\(z\))?|(?<![A-Za-z\\])p\(z\)`, 'ps'], [String.raw`\\Lambda`, 'Lam'], [String.raw`n_c`, 'nc'],
        [String.raw`\\mathrm\{Cov\}`, 'cov'], [String.raw`\\mathrm\{Var\}`, 'var'],
      ],
      terms: [
        ['potential outcome', 'Potential outcome', 'The outcome of the subject in a given (perhaps not realised) state of treatment: y¹ with treatment, y⁰ without it.'],
        ['counterfactual', 'Counterfactual', 'The outcome belonging to the state not realised: what would have happened if the subject had got into the other group.'],
        ['selection bias', 'Selection bias', 'E(y⁰ | x = 1) − E(y⁰ | x = 0): how much the two groups would differ even without treatment. The naive group difference deviates from the ATET by this much.'],
        ['heterogeneous effect', 'Heterogeneous effect', 'The effect of the treatment differs from subject to subject; the ATE, the ATET and the ATU can then differ.'],
        ['random assignment', 'Random assignment', 'The treatment is independent of the potential outcomes. A sufficient condition for the difference of the group averages to be an unbiased estimate of the ATE.'],
        ['natural experiment', 'Natural experiment', 'Observational data in which an external event assigns the treatment as if it were random.'],
        ['SUTVA', 'SUTVA (stable unit treatment value assumption)', 'Stable Unit Treatment Value Assumption: the outcome of the subject depends only on its own treatment (there is no spillover), and the treatment is of one kind.'],
        ['ceteris paribus', 'Ceteris paribus', 'With everything else unchanged: the causal effect is the consequence of the change of x only.'],
        ['causal map', 'Causal map', 'A diagram of the variables and the assumed causal arrows (a directed acyclic graph). From this can be read what we have to control for.'],
        ['confounder', 'Confounder', 'The source of the endogenous variation of the causal variable: a common cause, a mechanism of reverse causality or an unwanted mechanism. We have to control for it.'],
        ['bad control', 'Bad control variable (bad conditioner)', 'What we must not control for: an exogenous source of variation, a variable of the mechanism looked for, or a common consequence (collider).'],
        ['bad conditioner', 'Bad conditioner', 'Bad control variable: an exogenous source, the mechanism looked for or a collider.'],
        ['collider', 'Collider', 'The common consequence of x and y. If we control for it, a spurious relation arises between x and y.'],
        ['self-selection', 'Self-selection', 'The subjects themselves decide whether they get treatment, and this decision is related to their outcome.'],
        ['exogenous', 'Exogenous', 'Variation or a variable unrelated to the potential outcomes (coming from outside the model).'],
        ['endogenous', 'Endogenous', 'Variation or a variable related to the potential outcomes; it biases the estimate if we do not control for it.'],
        ['omitted variable', 'Omitted variable bias', 'If we leave a confounder out of the regression, the coefficient of x tends to β₁ + β₂·Cov(x, z)/Var(x).'],
        ['propensity score', 'Propensity score', 'The probability of treatment given the confounders: p(z) = P(x = 1 | z). According to Rosenbaum and Rubin (1983) it is enough to match on this.'],
        ['inverse probability', 'Inverse probability weighting (IPW)', 'Taking the treated with the weight 1/p(z) and the controls with 1/(1 − p(z)), the composition of the weighted groups imitates that of the whole population.'],
        ['imperfect matching', 'Imperfect matching', 'Matching by coarser categories of the confounders; fewer cells, but a difference may remain within the cell.'],
        ['exact (perfect) matching', 'Exact matching', 'Comparison within every combination of the values of the confounders; it cannot be carried out with continuous or many variables.'],
        ['curse of dimensionality', 'The curse of dimensionality', 'The number of cells grows exponentially with the number of variables, so most of the cells will be empty or have a single element.'],
        ['overlap', 'Overlap (common support)', 'At every value of the confounders there are both treated and control subjects; without this the comparison is possible only with extrapolation.'],
        ['covariate balance', 'Covariate balance', 'The similar composition of the treated and the control group by the observed characteristics.'],
        ['internal validity', 'Internal validity', 'Whether the estimated effect is right for the sample and situation examined.'],
        ['external validity', 'External validity', 'Whether the estimated effect can be generalised to another population, period or situation.'],
        ['linear probability model', 'Linear probability model', 'OLS regression for a binary dependent variable; the coefficients can be interpreted as changes of probability.'],
        ['logistic regression', 'Logistic regression', 'The model of a binary outcome: P(x = 1 | z) = Λ(γ₀ + γᵀz). The usual estimate of the propensity score.'],
        ['Rubin', 'Rubin causal model', 'The framework of potential outcomes (Neyman 1923, Rubin 1974, Holland 1986).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizPO(c.querySelector('#viz-po')); vizDag(c.querySelector('#viz-dag')); vizOVB(c.querySelector('#viz-ovb')); vizMatch(c.querySelector('#viz-match'));
      wireJumps(c);
    },
  };
})();
