/* English version of js/topics/oko-panel.js. Same sections, ids and calculations as the Hungarian original. */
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
function dag(el, spec) { el.innerHTML = '<div data-deal="g"></div>'; KTPlot.enc.deals(el, { g: spec }); }
  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Econometrics · Chapter 3</p>
  <h1>Panel data and the fixed effect model</h1>
  <p class="hero-lead">If we observe the same companies, bank branches or countries at several points in time, we can compare a subject with itself too. This is the greatest strength of panel data: the fixed effect model filters out everything that is specific to a subject and does not change in time, even if we cannot measure it. The chapter shows why the sign of a relationship can reverse because of pooling (Simpson's paradox), what the fixed effect filters out and what it does not, and why clustered standard errors have to be used in panels.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{y_{it} = \alpha_i + \theta_t + \beta x_{it} + \varepsilon_{it}} \qquad \htmlClass{c-prem}{\hat\beta_{FE} = \frac{\sum_{i,t}(x_{it} - \bar x_i)(y_{it} - \bar y_i)}{\sum_{i,t}(x_{it} - \bar x_i)^2}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the panel regression: individual intercept (fixed effect), period intercept and the common slope</span><span><i class="c-prem-bg"></i>the fixed effect estimate: it uses only the deviations within the subjects</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-simpson"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 52 L110 12" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/><path d="M12 30 L40 44 M46 22 L74 36 M80 14 L108 28" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>1. Simpson's paradox</b><span>pooling can reverse the sign</span></a></li>
    <li><a href="#c-fe"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="20" r="5" fill="var(--hero-accent)"/><circle cx="60" cy="34" r="5" fill="var(--hero-accent)"/><circle cx="90" cy="46" r="5" fill="var(--hero-accent)"/><path d="M10 32 H110 M60 6 V58" stroke="currentColor" opacity=".5"/></svg><b>2. Fixed effect</b><span>within transformation</span></a></li>
    <li><a href="#c-trend"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 30 10, 50 60, 70 30 S 100 20, 112 26" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Time dummies, FD</b><span>what do they filter out and what not?</span></a></li>
    <li><a href="#c-cluster"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="28" height="36" rx="6" fill="none" stroke="var(--hero-accent)" stroke-width="2"/><rect x="46" y="14" width="28" height="36" rx="6" fill="none" stroke="currentColor" opacity=".6" stroke-width="2"/><rect x="82" y="14" width="28" height="36" rx="6" fill="none" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>4. Clustered SE</b><span>serially correlated errors</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-simpson">Simpson's paradox</a><a href="#c-fe">Fixed effect</a><a href="#c-trend">Time dummies, first difference</a><a href="#c-cluster">Clustered SE</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The concepts of the confounder and of omitted variable bias are in the <a href="#/oko/kauzalitas">Causal analysis</a> chapter; cluster randomisation and the design effect (DEFF) are in the <a href="#/oko/kiserlet">Design of experiments</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Panel data</b><i>also: xt data</i><p>We observe the same units (companies, customers, countries) at several points in time. The units are indexed by i, the points in time by t, so every variable gets two indices: $x_{it}$ is the value of unit i in period t. The “xt” notation refers to the cross-section (x) and the time (t) dimension.</p></div>
  <div><b>Balanced and unbalanced panel</b><i>is every unit there in every period?</i><p>In a balanced panel we observe every unit in every period (N units × T periods = NT rows). If some units are missing from certain periods (new company, bankruptcy, missing data), the panel is unbalanced; this can be handled without a problem if the missingness does not depend on the outcome.</p></div>
  <div><b>Long format</b><i>one row = one unit in one period</i><p>For panel regression we arrange the data so that every row is one (i, t) pair: identifier, period, x, y. We calculate the averages by unit ($\bar x_i$, $\bar y_i$) from this with a grouping. In the “wide” format one unit is one row, and the years are columns.</p></div>
  <div><b>Pooled OLS</b><i>one regression for all rows</i><p>We run a single regression on all (i, t) observations, with a common intercept, as if it were cross-sectional data. It ignores that the same unit appears several times; if there are unmeasured differences between the units, it is biased.</p></div>
  <div><b>Fixed effect (individual effect)</b><i>αᵢ, cross-sectional fixed effect</i><p>A separate intercept for every unit in the regression. It sums up every factor that is specific to the given unit and does not change in time: the traffic of a bank branch, the quality of the management of a company, the institutions of a country. It does not have to be measured, because the estimation filters it out.</p></div>
  <div><b>Within transformation</b><i>demeaning, deviation from the average</i><p>We subtract from every variable the average over time of the given unit: $x_{it} - \bar x_i$. For whatever is constant within a unit the deviation is zero, so the fixed effect disappears. The FE estimate is OLS run on the transformed variables.</p></div>
  <div><b>Within and between variation</b><i>inside a unit and across units</i><p>The total variation of x splits into two parts: the fluctuation within the units (how much $x_{it}$ differs from its own average) and the difference between the units (how much the unit averages differ from each other). The FE uses only the first, the “between” estimate only the second.</p></div>
  <div><b>LSDV</b><i>least squares dummy variables</i><p>Another way of writing the fixed effect model: we put one binary (dummy) variable per unit into the regression. It gives the same β as the within transformation, but its R² also contains the explanatory power of the dummies, so it is misleadingly high.</p></div>
  <div><b>Time dummies</b><i>θₜ, time fixed effects</i><p>One binary variable per period (except for a reference period). They absorb every effect over time that is common to all units (business cycle, interest rate environment, regulation), whatever the shape of this aggregate trend.</p></div>
  <div><b>First difference (FD)</b><i>change from the previous period</i><p>The change of the variables compared with the previous period: $\Delta x_{it} = x_{it} - x_{i,t-1}$. The FD regression is OLS run on these; it filters out the individual effect constant in time just as the FE does, because the change of the constant part is zero.</p></div>
  <div><b>Simpson's paradox</b><i>aggregation paradox</i><p>The direction of a relationship is one thing by group and its opposite when pooled. It occurs if the composition (or the level) of the groups is related to the variable examined: the difference between the groups “overrides” the relationship within the group.</p></div>
  <div><b>Serially correlated error term</b><i>serial correlation, autocorrelation</i><p>The error terms of the same unit are correlated in time: after a good year another good year comes with a larger chance. In this case the T observations are not T independent pieces of information, and the usual standard error underestimates the uncertainty.</p></div>
  <div><b>Heteroscedasticity</b><i>non-constant standard deviation</i><p>The standard deviation of the error term differs by observation (for example it is larger for large companies). The usual OLS standard error assumes a constant standard deviation; the robust and the clustered versions do not.</p></div>
  <div><b>Clustered standard error</b><i>cluster-robust standard error</i><p>A standard error that allows the error terms within a cluster (here: a unit) to be correlated in any way and their standard deviation to differ; it only requires independence between the clusters. In a panel we cluster at the level of the unit.</p></div>
</div>
<p>A panel data set in long format (with invented numbers), with the columns of the within transformation:</p>
<table class="t"><thead><tr><th>branch (i)</th><th>week (t)</th><th>clerks (x)</th><th>waiting time (y)</th><th>branch average (x)</th><th>x − branch average</th><th>y − branch average</th></tr></thead><tbody>
<tr><td>small branch</td><td>1</td><td>3</td><td>16</td><td>4</td><td>−1</td><td>+2</td></tr>
<tr><td>small branch</td><td>2</td><td>5</td><td>12</td><td>4</td><td>+1</td><td>−2</td></tr>
<tr><td>main branch</td><td>1</td><td>11</td><td>31</td><td>12</td><td>−1</td><td>+2</td></tr>
<tr><td>main branch</td><td>2</td><td>13</td><td>27</td><td>12</td><td>+1</td><td>−2</td></tr>
</tbody></table>
<p>In the raw numbers more clerks go together with a longer waiting time (both are larger in the main branch), but in the deviations from the average it is the reverse in every branch: if one more clerk works in a week, the queue is 2 minutes shorter. The fixed effect estimate uses the last two columns.</p>

<h3>A little history</h3>
<p>The paradox of pooling was described by George Udny Yule in 1903 and formulated in general by Edward Simpson in 1951; the name comes from Colin Blyth (1972). Its most famous example is the analysis of the 1973 admission data of the University of California, Berkeley (Bickel, Hammel and O’Connell, 1975): in total the admission rate of women was much lower, but by department it was not in most places, because women applied more often to the departments that were harder to get into. In economics Yair Mundlak (1961) was the first to use the idea of the fixed effect: in estimating agricultural production functions he filtered out the unmeasured “management ability” of the farmers with an individual intercept. Balestra and Nerlove (1966) introduced the random effects model, and Jerry Hausman (1978) gave a test for choosing between the two.</p>
<p>The clustered standard error grew out of the generalised estimating equations of Kung-Yee Liang and Scott Zeger (1986) and of the heteroscedasticity-robust estimator of Halbert White (1980); it was applied to panels by Manuel Arellano (1987). Brent Moulton (1990) showed how much standard errors can be underestimated if we ignore the correlation within the group, and Bertrand, Duflo and Mullainathan (2004) that in serially correlated panels the naive t-test often rejects a true null hypothesis in 40–50% of the cases. The chapter follows Chapter 23 of the Békés–Kézdi textbook and the syllabus of the course.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The unit is its own control</strong><p>The fixed effect estimate compares every unit only with its own average. Whatever is specific to a unit and does not change cannot bias the estimate, whether we measured it or not.</p></div>
  <div class="tile t2"><strong>Pooling can be deceptive</strong><p>If the levels of the units are related to x, the pooled regression attributes the difference between the groups to the effect too, and even the sign can reverse.</p></div>
  <div class="tile t3"><strong>T years are not T independent observations</strong><p>The error terms of a unit are correlated in time, so the standard error has to be clustered at unit level; without this the significance may be an illusion.</p></div>
</div>

<h3>The assumptions of the fixed effect estimate, and why they are needed</h3>
<div class="assume">
<p><b>1. The unmeasured confounders are constant in time, and affect only the level of the variables.</b> The FE filters out only the part that is constant by unit. If an unmeasured factor changes in time (for example demand), or influences the rate of change of the variables (different individual trends), the estimate is still biased; the figure of section 3 shows this.</p>
<p><b>2. Strict exogeneity: the error term of any period does not depend on the value of x in any period.</b> Formally: $$E(\varepsilon_{it} \mid x_{i1}, \dots, x_{iT}, \alpha_i) = 0.$$ The within transformation uses the average of all periods, so if a shock of today influences future x (feedback, for example after a bad year the company increases R&amp;D), the estimate is biased. For this reason a lagged dependent variable causes bias in an FE regression in a short panel (Nickell bias).</p>
<p><b>3. x also varies within the unit.</b> If a variable is constant within a unit (for example the registered office of the company), it becomes zero after the within transformation, so its effect cannot be estimated with FE. The price of FE is therefore that it says nothing about the effect of explanatory variables constant in time, and if x hardly varies within the unit, the estimate is inaccurate.</p>
<p><b>4. The units are independent of each other, and there are enough of them.</b> The clustered standard error rests on the independence of the units and on the large number of clusters (rule of thumb: at least 30–50). If shocks common to every unit are at work, time dummies are needed; if there are few clusters, the clustered standard error is an underestimate too.</p>
<p><b>5. The slope is the same for every unit (or we are interested in its average).</b> The model estimates a single β. If the effect differs by unit, the FE estimate gives an average weighted by the variance of x within the unit, which does not necessarily agree with the simple average.</p>
</div>
</section>

<section class="sec" id="c-simpson">
<h2><span class="num">1</span>Simpson's paradox</h2>
<p>Before turning to panel regression, let us look at the problem in its simplest form. An aggregate rate (or a pooled regression) mixes two things: the relationship within the groups and the composition of the groups. If the composition is related to what we are comparing, the aggregate result can show even the opposite direction to every single group.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Aggregate rate</span>$$r_A = (1 - w_A)\,g_A + w_A\,b_A$$<p>The weighted average of the rates by category (good borrowers: g, weak borrowers: b); the weight is the proportion of weak borrowers, w.</p></div>
  <div class="fcard"><span class="flabel">The condition of the paradox</span>$$g_A \lt g_B,\ b_A \lt b_B, \ \text{but}\ r_A \gt r_B$$<p>It is possible if $w_A$ is much larger than $w_B$, and the rates of the two categories differ a lot.</p></div>
  <div class="fcard"><span class="flabel">The solution: common weights</span>$$\tilde r_A = (1 - \bar w)\,g_A + \bar w\,b_A$$<p>Direct standardisation: comparing with the same composition, the difference within the category is visible. This is controlling for the category.</p></div>
</div>
<p>In the Berkeley example the “category” was the department, and the “composition” was which sex applied to which department. Financial examples: the returns of two fund managers (which asset class they invested in), the default rates of two lenders (what customers they have), the customer satisfaction of two branches (what customers go there). On the chart set the portfolio composition of the two banks, and watch when the aggregate order reverses.</p>
<div class="viz" id="viz-agg"></div>
<p>The lesson: the grouping variable (here the risk category) is a confounder, because it is related both to the factor examined (which bank) and to the outcome (default). With panel data the groups are the units themselves, and the fixed effect carries out the same control automatically, even if we do not know the factors characterising the group.</p>
</section>

<section class="sec" id="c-fe">
<h2><span class="num">2</span>The fixed effect model</h2>
<p>Suppose that every unit has a level of its own, constant in time, which affects y and is related to x too. If we do not measure this, in the pooled regression it gets into the error term and causes bias as an omitted variable. The fixed effect model gives every unit its own intercept:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pooled model</span>$$y_{it} = \alpha + \beta x_{it} + \underbrace{(\alpha_i - \alpha) + \varepsilon_{it}}_{\text{error term}}$$<p>If $\alpha_i$ is correlated with x, $\hat\beta_{\text{pooled}}$ is biased.</p></div>
  <div class="fcard"><span class="flabel">Fixed effect model</span>$$y_{it} = \alpha_i + \beta x_{it} + \varepsilon_{it}$$<p>A separate intercept by unit: this is the total effect of the factors (measured and unmeasured) specific to the unit and constant in time.</p></div>
  <div class="fcard"><span class="flabel">Within transformation</span>$$y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + (\varepsilon_{it} - \bar\varepsilon_i)$$<p>Subtracting the average over time of the unit, $\alpha_i$ drops out. Interpretation of β: if x is larger by one than its own average, y is on average larger by β than its own average.</p></div>
</div>
<details class="derive"><summary>Derivation: why are the within estimate and the regression with dummy variables (LSDV) the same?</summary>
<p><b>1. The LSDV regression.</b> Let us write the FE model with N dummy variables: $y_{it} = \sum_j \alpha_j d_{j,it} + \beta x_{it} + \varepsilon_{it}$, where $d_{j,it} = 1$ if $i = j$.</p>
<p><b>2. The Frisch–Waugh–Lovell theorem.</b> In a multiple regression the estimate of β agrees with what we get if we “clean” both y and x of the other regressors (we regress them on those and take the residual), and regress the two residuals on each other.</p>
<p><b>3. The residual of regressing on the dummies.</b> If we regress a variable on the unit dummies, the fitted value is the average of the unit ($\bar x_i$), and the residual $x_{it} - \bar x_i$. The same for y.</p>
<p><b>4. Consequence.</b> The β of the LSDV is the regression of the demeaned variables, that is, the within estimate: $\hat\beta_{FE} = \sum(x_{it} - \bar x_i)(y_{it} - \bar y_i)/\sum(x_{it} - \bar x_i)^2$. The estimate of the individual intercepts afterwards is $\hat\alpha_i = \bar y_i - \hat\beta\bar x_i$.</p>
<p><b>5. The decomposition.</b> The total variation is $\sum(x_{it} - \bar x)^2 = \sum(x_{it} - \bar x_i)^2 + T\sum_i(\bar x_i - \bar x)^2$ (within + between), and the same holds for the cross products. It follows that the pooled estimate is the weighted average of the within and the between estimates, with the weight $w$, where $w$ is the proportion of the within variation of x. Simpson's paradox appears if the two slopes have opposite signs and the between part dominates.</p>
</details>
<p>The chart shows the weekly data of four bank branches. In the busier branches there are more clerks, and because of the traffic the queue is longer too, so in the pooled data more clerks go together with a longer waiting time. Within a branch, however, every additional clerk shortens the queue. Switch to the “deviations” view: after the within transformation every branch gets around the origin, and the common slope is visible.</p>
<div class="viz" id="viz-branch"></div>
<p>Two technical remarks. The R² of the FE regression can be calculated in two ways: the within R² is the explanatory power measured on the demeaned variables, while the LSDV R² also contains the effect of the dummies. Statistical programs often report the latter, which is misleading; the textbook suggests reporting the within R². Moreover, the FE regression has no single intercept: if a program reports one all the same, it is the average of the individual intercepts.</p>
<p>Besides the fixed effect model there is also the random effects model, which regards $\alpha_i$ as part of the error term and assumes that it is not correlated with x. If this is true, random effects is more accurate; if not, it is biased. The difference of the two estimates is tested by the Hausman test. In causal analysis we typically use a panel precisely because the individual effect may be correlated with x, so the fixed effect is the default.</p>
</section>

<section class="sec" id="c-trend">
<h2><span class="num">3</span>Time dummies, first difference, and the limits of FE</h2>
<p>The fixed effect filters out the constant differences specific to the units. In a panel, however, there is another dimension too: time. If shocks common to every unit are at work (business cycle, interest rate environment, regulation), and these move both x and y, the joint movement in time creates a spurious relationship. We filter this out with time dummies:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Two-way fixed effect</span>$$y_{it} = \alpha_i + \theta_t + \beta x_{it} + \varepsilon_{it}$$<p>$\theta_t$ are the coefficients of the period dummies (a reference period is left out). They absorb a common trend of any shape, cycles too.</p></div>
  <div class="fcard"><span class="flabel">First-difference (FD) model</span>$$\Delta y_{it} = \alpha + \beta\Delta x_{it} + \Delta\varepsilon_{it}$$<p>$\alpha_i$, constant in time, drops out with the differencing; the intercept filters out the common linear trend. Time dummies can be put into this model too.</p></div>
  <div class="fcard"><span class="flabel">FD with an individual intercept</span>$$\Delta y_{it} = \alpha_i + \theta_t + \beta\Delta x_{it} + \Delta\varepsilon_{it}$$<p>An individual intercept put into the FD means an individual linear trend in the levels: in this way growth paths that differ by unit can be filtered out.</p></div>
</div>
<p><b>FE or FD?</b> Both filter out the confounders that are constant in time and affect the levels. The advantage of FD is that it shows transparently how y changes when x changes, and with lagged terms ($\Delta x_{i,t-1}, \dots$) the course of the effect over time can be estimated too; its disadvantage is that without lags it sees only the immediate effect. FE simply gives an average of the short-term and long-term effects. With two periods the two are the same. If the error term is like a random walk, FD is more efficient; if it is independent, FE.</p>
<p>The fixed effect is not a miracle cure. It does not filter out unmeasured confounders that change in time, nor those constant factors that influence the change (growth rate) of the variables; the latter is a violation of the parallel trends assumption, which plays a key role in the difference-in-differences method too. On the chart you can compare four scenarios.</p>
<div class="viz" id="viz-scen"></div>
<h3>How is a panel regression analysis made?</h3>
<ol class="steps">
  <li><span class="who">Data</span><b>Long format and identifiers.</b> We arrange the data into (unit, period) pairs, and check that every pair appears only once and whether the panel is balanced. If it is not, we look at why observations are missing (bankruptcy, merger, missing data), because non-random attrition can cause bias.</li>
  <li><span class="who">Analyst</span><b>Causal map.</b> We think through what confounders there may be: which are constant within a unit (the FE filters these out), which are common to every unit (time dummies), which are individual trends (FD with an individual intercept), and which change in time individually (these have to be measured and included as controls).</li>
  <li><span class="who">Analyst</span><b>Estimation.</b> We run the pooled, the FE and the FD estimates with time dummies; with lagged terms we also look at the course of the effect over time. The difference of the pooled and the FE estimate is information in itself: how large the role of the unmeasured individual differences is.</li>
  <li><span class="who">Analyst</span><b>Standard errors.</b> We calculate standard errors clustered at unit level (or along several dimensions, if there are common shocks too), and check whether the number of clusters is large enough.</li>
  <li><span class="who">Analyst</span><b>Robustness and interpretation.</b> We check how the lagged x values and the “future” x values (leads) behave: if y moves already before x changes, this points to reverse causality or different trends. We report the within R², and state against what confounders the chosen model protects and against what it does not.</li>
</ol>
</section>

<section class="sec" id="c-cluster">
<h2><span class="num">4</span>Clustered standard errors</h2>
<p>In a panel we observe the same unit several times, and the error terms of the unit are typically correlated in time: a company for which one year “went well” will perform well in the next year too with a larger chance than x would justify. The usual OLS standard error treats the T observations as if all were independent, so it underestimates the uncertainty of the estimate. The t-statistic will be too large, and we reject the null hypothesis much more often than the significance level promises.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Naive (OLS) variance</span>$$\widehat{\mathrm{Var}}(\hat\beta) = \frac{s^2}{\sum_{i,t}\tilde x_{it}^2}$$<p>It assumes independent errors with the same standard deviation.</p></div>
  <div class="fcard"><span class="flabel">Clustered (sandwich) variance</span>$$\widehat{\mathrm{Var}}_{\text{cl}}(\hat\beta) = \frac{\sum_{i}\big(\sum_t \tilde x_{it}\hat u_{it}\big)^2}{\big(\sum_{i,t}\tilde x_{it}^2\big)^2}$$<p>The “bread” is the denominator, the “meat” the sum of squares of the sums by unit; within a unit any correlation and standard deviation is allowed. In practice we multiply it by a small-sample correction $G/(G - 1)$.</p></div>
  <div class="fcard"><span class="flabel">How wrong is the naive SE?</span>$$\frac{\mathrm{Var}_{\text{true}}}{\mathrm{Var}_{\text{naive}}} \approx \frac{1 + \rho_x\rho_e}{1 - \rho_x\rho_e}$$<p>For a long time series, if both x and the error term are AR(1) processes. With $\rho_x = \rho_e = 0.8$ the variance is 4.6 times, the standard error 2.1 times as large.</p></div>
</div>
<p>The clustered standard error is robust in two respects: it is correct with serially correlated and uncorrelated errors, and with heteroscedasticity and constant standard deviation too. Its price is that many clusters are needed, because it estimates the pattern of the errors within the unit from the repetitions across the units; the rule of thumb is at least 30 clusters. In one example of the textbook the clustered standard error was more than five times the naive one. The logic is the same in an experiment: if we randomise clusters, we have to cluster at the level of the clusters.</p>
<div class="viz" id="viz-clust"></div>
<p>At which level should we cluster? At the level within which the errors may be correlated, and between which they can be regarded as independent; in a panel this is the unit. If in the same period a common shock hits every unit, time dummies are needed, or we cluster along two dimensions (unit and time). If the treatment was assigned at a higher level (for example by region), we have to cluster at the level of the region. In case of doubt the higher level is safer, provided that enough clusters remain.</p>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">5</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The aggregate (pooled) relationship shows what happens within a unit.</b><p class="ok">✓ The pooled regression is a mixture of the within and the between relationship. If the levels of the units are related to x, even the sign can reverse (Simpson's paradox).</p></div>
  <div class="bad"><b>✗ The fixed effect filters out every unmeasured confounder.</b><p class="ok">✓ Only those which are constant in time within the unit and affect the level of the variables. Not the confounders changing in time and the different individual trends.</p></div>
  <div class="bad"><b>✗ The high R² of the FE regression shows that x explains a lot.</b><p class="ok">✓ The LSDV R² also contains the explanatory power of the dummies. The within R² shows how much x explains of the fluctuation within the unit.</p></div>
  <div class="bad"><b>✗ With an FE regression the effect of the registered office or the year of foundation can be estimated too.</b><p class="ok">✓ Variables constant within the unit become zero after the within transformation, so their effect cannot be identified (they merge into the fixed effect).</p></div>
  <div class="bad"><b>✗ In a panel the usual (or the heteroscedasticity-robust) standard error is enough.</b><p class="ok">✓ With serially correlated errors these are underestimates. A standard error clustered at the level of the unit is needed; the heteroscedasticity-robust (White) version does not handle serial correlation.</p></div>
  <div class="bad"><b>✗ The clustered standard error is always correct.</b><p class="ok">✓ With few clusters (5–20) it is an underestimate itself. At least 30 clusters are needed; with fewer, further corrections (for example the wild cluster bootstrap) are necessary.</p></div>
  <div class="bad"><b>✗ Time dummies are unnecessary if there is a fixed effect.</b><p class="ok">✓ The fixed effect filters out the constant differences between the units, the time dummies the shocks over time common to every unit. The two effects are different, and both may be needed.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">6</span>Practice</h2>
<div class="quiz">
<details><summary>What is panel data, and how does it differ from cross-sectional data?</summary>
<div class="ans">We observe the same units (i) at several points in time (t). So we can compare a unit with itself too, which makes it possible to filter out unmeasured individual differences constant in time. In cross-sectional data every unit appears once, and the individual differences and the effect examined cannot be separated.</div></details>
<details><summary>Write down the fixed effect model! How do we estimate it, and what does β mean?</summary>
<div class="ans">$y_{it} = \alpha_i + \beta x_{it} + \varepsilon_{it}$, with an intercept for each unit. Estimation: within transformation (we subtract from the variables the average over time of the unit) and OLS on the demeaned variables, or equivalently LSDV (unit dummies). β: if x is larger by one than its own unit average, y is on average larger by β than its own unit average.</div></details>
<details><summary>What is Simpson's paradox? Give a financial example, and explain the role of the fixed effect!</summary>
<div class="ans">The direction of a relationship is one thing in every group and the opposite when pooled, because the composition or the level of the groups is related to the variable examined. Example: bank A lends with a lower default rate than B in every risk category, but in total it is worse, because it has many more weak borrowers. In a panel: in busy branches there are more clerks and a longer queue, but within a branch more clerks mean a shorter queue. The fixed effect estimates the relationship within the groups (units), so the paradox does not arise.</div></details>
<details><summary>What confounders are filtered out by FE, by FE with time dummies, and by FD with an individual intercept? What is filtered out by none of them?</summary>
<div class="ans">FE (and FD): the confounders constant in time by unit that affect the levels. Time dummies: shocks over time of any shape common to every unit. FD with an individual intercept: linear trends that differ by unit. None of them filters out unmeasured confounders that change both in time and by unit; these have to be measured.</div></details>
<details><summary>Why and when does a clustered standard error have to be used? What is its condition?</summary>
<div class="ans">If the error terms of a unit are correlated in time (or the error terms of the members of a group with each other), the naive standard error is an underestimate, and the t-test rejects too often. The clustered SE allows any correlation and heteroscedasticity within the cluster. Its condition is that the clusters should be independent of each other, and there should be enough of them (at least about 30). In a panel we cluster at the level of the unit, always if there are several periods.</div></details>
<details><summary>What is the difference between the within and the LSDV R²? Which is worth reporting?</summary>
<div class="ans">The within R² is the explanatory power measured on the demeaned variables: how much x explains of the fluctuation within the unit. The LSDV R² also contains the effect of the dummies, so it is typically much larger and can be misleading. Reporting the within R² is recommended.</div></details>
<details><summary>When would we choose FD instead of FE?</summary>
<div class="ans">If we are interested in the course of the effect over time (with lagged Δx terms), if we want to filter out individual trends (FD with an individual intercept), or if the error term is strongly persistent (like a random walk). FE gives an average of the long-term and short-term effects more simply; with two periods the two coincide.</div></details>
</div>
</section>
`;

  const sgn = (v, f = n3) => (v < 0 ? '−' : '+') + f(Math.abs(v));
  const pc = (v, d = 1) => num(d)(100 * v) + '%';
  // panel segédfüggvények: a megfigyelések sorrendje i*T + t (kiegyensúlyozott panel)
  const slope = (x, y) => { const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0; for (let k = 0; k < x.length; k++) { sxy += (x[k] - mx) * (y[k] - my); sxx += (x[k] - mx) ** 2; } return sxy / sxx; };
  function demean(a, N, T, mode) {
    const r = a.slice(), mi = new Array(N).fill(0), mt = new Array(T).fill(0); let m = 0;
    for (let i = 0; i < N; i++) for (let t = 0; t < T; t++) { const v = a[i * T + t]; mi[i] += v / T; mt[t] += v / N; m += v / (N * T); }
    for (let i = 0; i < N; i++) for (let t = 0; t < T; t++) { const k = i * T + t; r[k] = a[k] - (mode !== 'time' ? mi[i] : 0) - (mode !== 'unit' ? mt[t] : 0) + (mode === 'two' ? m : 0); }
    return r;
  }
  const diff = (a, N, T) => { const r = []; for (let i = 0; i < N; i++) for (let t = 1; t < T; t++) r.push(a[i * T + t] - a[i * T + t - 1]); return r; };

  // ---------- 1. Simpson-paradoxon: két bank csődrátája ----------
  function vizAgg(root) {
    const f = frame(root, 'Simpson\'s paradox: which bank lends better?', 'The loan portfolio of two banks consists of two risk categories: good and weak borrowers. Bank A produces fewer defaults than bank B within every category. Still, A may look worse in total if there are many more weak borrowers in its portfolio. On the left the total default rate as a function of the proportion of weak borrowers, on the right the rates by category and in total.');
    const sA = slider(f.ctr, { label: 'proportion of weak borrowers, bank A', min: 0, max: 1, step: 0.05, value: 0.7, format: pc0 }, upd);
    const sB = slider(f.ctr, { label: 'proportion of weak borrowers, bank B', min: 0, max: 1, step: 0.05, value: 0.2, format: pc0 }, upd);
    const sE = slider(f.ctr, { label: 'bank A\'s rate within the category (as a proportion of B\'s rate)', min: 0.5, max: 1.2, step: 0.05, value: 0.7, format: n2 }, upd);
    function pc0(v) { return num(0)(100 * v) + '%'; }
    const [Lp, Rp] = twin(f), GB = 0.015, WB = 0.10;
    function upd() {
      const wA = sA.value, wB = sB.value, k = sE.value, GA = GB * k, WA = WB * k;
      const tot = (w, g, b) => (1 - w) * g + w * b, rA = tot(wA, GA, WA), rB = tot(wB, GB, WB), wS = (wA + wB) / 2, sAstd = tot(wS, GA, WA), sBstd = tot(wS, GB, WB);
      const lineA = [[0, GA], [1, WA]], lineB = [[0, GB], [1, WB]], ymax = Math.max(WA, WB) * 1.1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'the proportion of weak borrowers in the portfolio', format: v => num(0)(100 * v) + '%', ticks: 5 }, y: { domain: [0, ymax], label: 'total default rate', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'A bank', color: C1 }, { label: 'B bank', color: C2 }, { label: 'common composition', color: MUTED }],
        series: [{ type: 'line', data: lineA, color: C1, width: 2.4, name: 'A bank' }, { type: 'line', data: lineB, color: C2, width: 2.4, name: 'B bank' }, { type: 'vline', value: wS, color: MUTED, dash: '3 3', width: 1 },
          { type: 'points', data: [[wA, rA]], color: C1, r: 7, name: 'A actual' }, { type: 'points', data: [[wB, rB]], color: C2, r: 7, name: 'B actual' }],
        tooltip: q => `weak proportion ${num(0)(100 * q[0])}%<br>default rate ${pc(q[1], 2)}` });
      const mx = Math.max(WA, WB, rA, rB);
      Rp.innerHTML = hbarsHTML('Default rate by category', [['good borrowers: A', GA, C1, pc(GA, 2)], ['good borrowers: B', GB, C2, pc(GB, 2)], ['weak borrowers: A', WA, C1, pc(WA, 2)], ['weak borrowers: B', WB, C2, pc(WB, 2)]], mx)
        + hbarsHTML('In total (with its own portfolio)', [['A bank', rA, C1, pc(rA, 2)], ['B bank', rB, C2, pc(rB, 2)]], mx)
        + hbarsHTML(`With common composition (${num(0)(100 * wS)}% weak)`, [['A bank', sAstd, C1, pc(sAstd, 2)], ['B bank', sBstd, C2, pc(sBstd, 2)]], mx);
      const paradox = (k < 1 && rA > rB) || (k > 1 && rA < rB);
      f.out.innerHTML = `<span>in total: A <b>${pc(rA, 2)}</b>, B <b>${pc(rB, 2)}</b></span><span>with common composition: A <b>${pc(sAstd, 2)}</b>, B <b>${pc(sBstd, 2)}</b></span><span>${paradox ? '<b>Simpson\'s paradox</b>: the aggregate order is reversed' : 'there is no reversal now'}</span>`;
      explain(f.calc, null, [
        ['The total default rate is the average of the rates by category with the portfolio weights. Bank A:', String.raw`r_A = (1 - w_A)\,g_A + w_A\,b_A = ${F(1 - wA, 2)}\cdot ${F(GA * 100, 2)}\% + ${F(wA, 2)}\cdot ${F(WA * 100, 2)}\% = ${F(rA * 100, 2)}\%`],
        ['Bank B in the same way:', String.raw`r_B = (1 - w_B)\,g_B + w_B\,b_B = ${F(1 - wB, 2)}\cdot ${F(GB * 100, 2)}\% + ${F(wB, 2)}\cdot ${F(WB * 100, 2)}\% = ${F(rB * 100, 2)}\%`],
        [k < 1 ? `Within the category A is always better (${n2(k)} times the rate of B). ${paradox ? 'Still, in the aggregate rate A is worse, because its portfolio contains many more weak borrowers: the difference comes from the composition, not from the quality of the lending.' : 'Now the aggregate rate also shows A as better, because the compositions do not differ enough to reverse the order.'}` : k > 1 ? `Now B is better within the category. ${paradox ? 'Still, in total A looks better, because it has more good borrowers.' : 'In total B is better too.'}` : 'Now the two banks are the same within the category; the aggregate difference comes entirely from the composition.', String.raw`r_A - r_B = \underbrace{(1 - w_A)(g_A - g_B) + w_A(b_A - b_B)}_{\text{lending quality}} + \underbrace{(w_A - w_B)(b_B - g_B)}_{\text{composition}} = ${F((1 - wA) * (GA - GB) * 100 + wA * (WA - WB) * 100, 2)}\% + ${sg((wA - wB) * (WB - GB) * 100, 2)}\%`],
        ['The fair comparison calculates with a common composition (direct standardisation): we average the rates by category of both banks with the same weights. This is controlling for the category; in a panel the fixed effect does the same with the groups:', String.raw`\tilde r_A = ${F(1 - wS, 3)}\cdot ${F(GA * 100, 2)}\% + ${F(wS, 3)}\cdot ${F(WA * 100, 2)}\% = ${F(sAstd * 100, 2)}\%, \qquad \tilde r_B = ${F(sBstd * 100, 2)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 2. Simpson-paradoxon panelben: bankfiókok, fixed effect ----------
  function vizBranch(root) {
    const f = frame(root, 'Fixed effect: four bank branches, many weeks', 'We observe four bank branches for T weeks. x is the average number of clerks assigned to a day, y the average waiting time (minutes). In the busier branches there are more clerks, but because of the traffic the queue is longer too. Within a branch, however, every additional clerk shortens the waiting time by β minutes. The colours denote the branches; the white line is the pooled OLS, the coloured lines the fixed effect estimate.');
    const sB = slider(f.ctr, { label: 'true effect within the branch β', min: -3, max: 1, step: 0.1, value: -1.5, format: n1 }, go);
    const sC = slider(f.ctr, { label: 'the effect of traffic on the queue (between branches) c', min: 0, max: 6, step: 0.5, value: 4, format: n1 }, go);
    const sT = slider(f.ctr, { label: 'number of weeks T', min: 3, max: 30, step: 1, value: 10, format: n0 }, go);
    const sS = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 0.5, max: 5, step: 0.5, value: 2, format: n1 }, go);
    let seed = 1, view = 'raw';
    const getV = choice(f, [['raw', 'original data'], ['dm', 'deviations from the branch average']], 'raw', v => { view = v; upd(); });
    buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const N = 4, XB = [4, 6.5, 9, 11.5], COL = [C1, C2, C3, C4], NAME = ['small branch', 'medium branch', 'large branch', 'main branch'];
    function go() { upd(); }
    function upd() {
      const beta = sB.value, c = sC.value, T = sT.value, s = sS.value, g = rng(11 + seed * 31);
      const x = [], y = [], al = XB.map(v => 5 + c * (v - 4));
      for (let i = 0; i < N; i++) for (let t = 0; t < T; t++) { const xv = Math.max(1, XB[i] + 1.3 * normal(g)); x.push(xv); y.push(al[i] + beta * (xv - 7.75) + 20 + s * normal(g)); }
      const bP = slope(x, y), xd = demean(x, N, T, 'unit'), yd = demean(y, N, T, 'unit'), bW = xd.reduce((a, v, k) => a + v * yd[k], 0) / xd.reduce((a, v) => a + v * v, 0);
      const xm = [], ym = []; for (let i = 0; i < N; i++) { xm.push(mean(x.slice(i * T, i * T + T))); ym.push(mean(y.slice(i * T, i * T + T))); }
      const bB = slope(xm, ym), mx = mean(x), my = mean(y);
      const SW = xd.reduce((a, v) => a + v * v, 0), ST = x.reduce((a, v) => a + (v - mx) ** 2, 0), w = SW / ST;
      const res = yd.map((v, k) => v - bW * xd[k]), SSR = res.reduce((a, v) => a + v * v, 0), SSTw = yd.reduce((a, v) => a + v * v, 0), SSTt = y.reduce((a, v) => a + (v - my) ** 2, 0);
      const R2w = 1 - SSR / SSTw, R2l = 1 - SSR / SSTt;
      const ser = [], leg = NAME.map((nm, i) => ({ label: nm, color: COL[i], point: true }));
      if (getV() === 'raw') {
        const xs = x.slice().sort((a, b) => a - b), x0 = Math.min(0, xs[0]), x1 = xs[xs.length - 1] + 0.5;
        for (let i = 0; i < N; i++) {
          ser.push({ type: 'points', data: x.slice(i * T, i * T + T).map((v, k) => [v, y[i * T + k]]), color: COL[i], r: 4, name: NAME[i] });
          const lo = Math.min(...x.slice(i * T, i * T + T)) - 0.3, hi = Math.max(...x.slice(i * T, i * T + T)) + 0.3;
          ser.push({ type: 'line', data: [[lo, ym[i] + bW * (lo - xm[i])], [hi, ym[i] + bW * (hi - xm[i])]], color: COL[i], width: 2.2 });
        }
        ser.push({ type: 'line', data: [[xs[0] - 0.3, my + bP * (xs[0] - 0.3 - mx)], [x1, my + bP * (x1 - mx)]], color: 'var(--text-primary)', width: 2.4, name: 'pooled OLS' });
        ser.push({ type: 'points', data: xm.map((v, i) => [v, ym[i]]), color: 'var(--text-primary)', r: 5, ring: false, name: 'branch average' });
        leg.push({ label: `pooled: ${n2(bP)}`, color: 'var(--text-primary)' }, { label: `FE (coloured lines): ${n2(bW)}`, color: MUTED });
        const allY = y.concat(ser.filter(q => q.type === 'line').flatMap(q => q.data.map(p => p[1]))), yl = Math.min(...allY), yh = Math.max(...allY), pad = (yh - yl) * 0.06;
        draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [Math.max(0, xs[0] - 0.6), x1], label: 'number of clerks x', format: n0, ticks: 8 }, y: { domain: [yl - pad, yh + pad], label: 'waiting time y (minutes)', format: n0 }, legend: leg, series: ser,
          tooltip: q => `x = ${n2(q[0])}<br>y = ${n1(q[1])}` });
      } else {
        for (let i = 0; i < N; i++) ser.push({ type: 'points', data: xd.slice(i * T, i * T + T).map((v, k) => [v, yd[i * T + k]]), color: COL[i], r: 4, name: NAME[i] });
        const xa = Math.max(...xd.map(Math.abs)) * 1.1, ya = Math.max(...yd.map(Math.abs), Math.abs(bW * xa)) * 1.1;
        ser.push({ type: 'line', data: [[-xa, -bW * xa], [xa, bW * xa]], color: 'var(--text-primary)', width: 2.4, name: 'FE' });
        leg.push({ label: `common slope (FE): ${n2(bW)}`, color: 'var(--text-primary)' });
        draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-xa, xa], label: 'x − branch average', format: n1, ticks: 8 }, y: { domain: [-ya, ya], label: 'y − branch average', format: n0 }, legend: leg, series: ser,
          tooltip: q => `x − x̄ = ${n2(q[0])}<br>y − ȳ = ${n2(q[1])}` });
      }
      f.out.innerHTML = `<span>pooled OLS: <b>${n2(bP)}</b></span><span>fixed effect: <b>${n2(bW)}</b> (true ${n1(beta)})</span><span>between branches: <b>${n2(bB)}</b></span><span>within R²: <b>${n2(R2w)}</b>, LSDV R²: <b>${n2(R2l)}</b></span>`;
      explain(f.calc, null, [
        ['The true model: every branch has its own intercept (αᵢ, depending on the traffic), and the slope is common. In the busier branches the average staff is larger too, so αᵢ is correlated with x:', String.raw`y_{it} = \alpha_i + \beta x_{it} + \varepsilon_{it}, \qquad \alpha_i = \text{const.} + c\,(\bar x_i - 4) \ \Rightarrow\ \mathrm{Cov}(\alpha_i, x_{it}) \gt 0 \ \text{if } c \gt 0`],
        ['Pooled OLS estimates a single intercept; αᵢ gets into the error term and causes bias as an omitted variable. The result:', String.raw`\hat\beta_{\text{pooled}} = ${F(bP, 3)} \quad (\text{true } \beta = ${F(beta, 1)})`],
        ['The fixed effect estimate subtracts from every variable its own branch average (within transformation). αᵢ disappears from this, because it is constant in time, and OLS run on the demeaned data gives the estimate of β:', String.raw`y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + (\varepsilon_{it} - \bar\varepsilon_i), \qquad \hat\beta_{FE} = \frac{\sum_{i,t}(x_{it} - \bar x_i)(y_{it} - \bar y_i)}{\sum_{i,t}(x_{it} - \bar x_i)^2} = ${F(bW, 3)}`],
        ['The pooled estimate is the weighted average of the slopes within the branch and between the branches; the weight is the proportion of the variation of x within the branch. If the two slopes have opposite signs and the variation between the branches dominates, the sign of the pooled estimate reverses: this is Simpson\'s paradox.', String.raw`\hat\beta_{\text{pooled}} = w\,\hat\beta_{FE} + (1 - w)\,\hat\beta_{B} = ${F(w, 3)}\cdot ${sg(bW, 3)} + ${F(1 - w, 3)}\cdot ${sg(bB, 3)} = ${F(bP, 3)}`],
        ['We would get the same if we put one dummy variable per branch into the regression (LSDV, least squares dummy variables). But there are two kinds of R²: the within R² measures how much x explains of the fluctuation within the branch, while the LSDV R² also contains the explanatory power of the branch dummies, so it can be misleadingly large:', String.raw`R^2_{\text{within}} = 1 - \frac{\text{SSR}}{\sum(y_{it} - \bar y_i)^2} = ${F(R2w, 3)}, \qquad R^2_{\text{LSDV}} = 1 - \frac{\text{SSR}}{\sum(y_{it} - \bar y)^2} = ${F(R2l, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Mit szűr ki a fixed effect, és mit nem? ----------
  function vizScen(root) {
    const f = frame(root, 'Pooled, FE, time dummies, first differences: when is which unbiased?', 'Simulated panel: 200 companies, 8 years. The true effect is β = 1. With the buttons you can choose what confounder biases the relationship; the slider sets the strength of the confounder. On the left the various estimates (the green band is within 0.1 of the true value), on the right the assumed causal map.');
    const sK = slider(f.ctr, { label: 'strength of the confounder k', min: 0, max: 3, step: 0.25, value: 2, format: n2 }, upd);
    let sc = 'fix', seed = 2;
    const getS = choice(f, [['fix', 'constant confounder'], ['trend', '+ common cycle'], ['tv', 'confounder changing in time'], ['indt', 'different individual trends']], 'fix', v => { sc = v; upd(); });
    buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), N = 200, T = 8, BETA = 1;
    const DG = {
      fix: { nodes: { Z: party(235, 45, 'zᵢ: management quality', 'unmeasured, constant in time', 'cp', 230), X: party(95, 200, 'x: R&D spending', '', 'me', 150), Y: party(375, 200, 'y: profit', '', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k', color: 'c2' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
      trend: { nodes: { Z: party(130, 45, 'zᵢ: constant', 'unmeasured', 'cp', 150), G: party(360, 45, 'θₜ: business cycle', 'common to every company', 'cp', 180), X: party(95, 200, 'x: R&D spending', '', 'me', 150), Y: party(375, 200, 'y: profit', '', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k', color: 'c2' }, { from: 'G', to: 'X', label: 'k', color: 'c1' }, { from: 'G', to: 'Y', label: 'k', color: 'c1' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
      tv: { nodes: { Z: party(235, 45, 'wᵢₜ: demand', 'unmeasured, changes from year to year', 'cp', 250), X: party(95, 200, 'x: R&D spending', '', 'me', 150), Y: party(375, 200, 'y: profit', '', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k', color: 'c2' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
      indt: { nodes: { Z: party(235, 45, 'zᵢ: growth path', 'constant, but influences the change', 'cp', 270), X: party(95, 200, 'x: R&D spending', 'zᵢ·t trend', 'me', 150), Y: party(375, 200, 'y: profit', 'zᵢ·t trend', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k·t', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k·t', color: 'c2' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
    };
    function upd() {
      const k = sK.value, g = rng(5 + seed * 101), x = [], y = [], ctl = [];
      const th = Array.from({ length: T }, (_, t) => 1.2 * Math.sin(1.3 * t) + 0.15 * t);
      for (let i = 0; i < N; i++) {
        const z = normal(g); let w = normal(g);
        for (let t = 0; t < T; t++) {
          if (t > 0) w = 0.5 * w + Math.sqrt(0.75) * normal(g);
          let xv = normal(g), yv = normal(g);
          if (sc === 'fix' || sc === 'trend') { xv += k * z; yv += k * z; }
          if (sc === 'trend') { xv += k * th[t]; yv += k * th[t]; }
          if (sc === 'tv') { xv += 0.5 * k * z + k * w; yv += 0.5 * k * z + k * w; }
          if (sc === 'indt') { xv += z + 0.5 * k * z * t; yv += z + 0.5 * k * z * t; }
          x.push(xv); y.push(BETA * xv + yv); ctl.push(sc === 'trend' ? [z, th[t]] : sc === 'tv' ? [z, w] : sc === 'indt' ? [z, z * t] : [z]);
        }
      }
      // becslések
      const fe = (a, b) => a.reduce((s, v, q) => s + v * b[q], 0) / a.reduce((s, v) => s + v * v, 0);
      const bP = slope(x, y), bFE = fe(demean(x, N, T, 'unit'), demean(y, N, T, 'unit')), bTW = fe(demean(x, N, T, 'two'), demean(y, N, T, 'two'));
      const dx = diff(x, N, T), dy = diff(y, N, T), bFD = slope(dx, dy), bFDT = fe(demean(dx, N, T - 1, 'time'), demean(dy, N, T - 1, 'time')), bFDI = fe(demean(dx, N, T - 1, 'two'), demean(dy, N, T - 1, 'two'));
      // ha a confoundert ismernénk: y = b x + c z (pooled, két regresszor)
      const o = ols(x.map((v, q) => [v].concat(ctl[q])), y), bZ = o.b[1];
      const E = [['pooled OLS', bP], ['pooled OLS + the confounders (if we measured them)', bZ], ['fixed effect (FE)', bFE], ['FE + time dummies', bTW], ['first difference (FD)', bFD], ['FD + time dummies', bFDT], ['FD + individual intercept + time dummies (individual trend)', bFDI]];
      const mx = Math.max(2, ...E.map(e => Math.abs(e[1])));
      Lp.innerHTML = hbarsHTML(`Estimated β (true value: 1; the length of the bar is the absolute value)`, E.map(([l, v]) => [l, Math.abs(v), Math.abs(v - BETA) < 0.1 ? C3 : C2, sgn(v, n3)]), mx);
      dag(Rp, Object.assign({ w: 470, h: 255, minScale: 0.7, aria: 'The causal map of the scenario' }, DG[sc]));
      const ok = E.filter(e => Math.abs(e[1] - BETA) < 0.1).map(e => e[0]);
      f.out.innerHTML = `<span>unbiased (±0.1): <b>${ok.length ? ok.join('; ') : 'none'}</b></span>`;
      const st = {
        fix: ['An unmeasured characteristic of the company constant in time (zᵢ, for example the quality of management) increases both R&D spending and profit. Pooled OLS attributes this to the effect of x. FE and FD look at the changes within the company, so zᵢ drops out:', String.raw`y_{it} = \beta x_{it} + k z_i + \varepsilon_{it} \ \Rightarrow\ y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + \underbrace{k(z_i - \bar z_i)}_{=\,0} + \dots`],
        trend: ['Now a cycle common to every company (θₜ, the business cycle) moves the two variables too. FE does not filter this out, because it is not constant by company; the time dummies, however, absorb a common trend of any shape. FD with an intercept filters out only the linear part, not the cycle:', String.raw`y_{it} = \alpha_i + \theta_t + \beta x_{it} + \varepsilon_{it}: \quad \text{time dummies} \Rightarrow \theta_t \text{ drops out}`],
        tv: ['Against an unmeasured confounder changing in time (wᵢₜ, for example demand) neither FE nor FD protects: these filter out only the constant part. Such a confounder has to be measured and put into the regression as a control, or a different identification strategy is needed.', String.raw`y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + k(w_{it} - \bar w_i) + \dots, \qquad w_{it} - \bar w_i \ne 0`],
        indt: ['Here zᵢ influences not the level but the rate of change (a trend that differs by company). This violates the assumption of parallel trends: both FE and FD are biased. An individual intercept put into the FD regression, however, filters out exactly the trend by company, because the differenced trend is constant:', String.raw`\Delta y_{it} = \beta\Delta x_{it} + \underbrace{0.5k z_i}_{\text{constant by company}} + \Delta\varepsilon_{it}`],
      }[sc];
      explain(f.calc, null, [
        st,
        ['The estimates now:', String.raw`\hat\beta_{\text{pooled}} = ${F(bP, 3)}, \quad \hat\beta_{FE} = ${F(bFE, 3)}, \quad \hat\beta_{FE+\theta} = ${F(bTW, 3)}, \quad \hat\beta_{FD} = ${F(bFD, 3)}, \quad \hat\beta_{FD+\alpha+\theta} = ${F(bFDI, 3)}`],
        ['The FE and FD estimates are technically OLS run on a transformed variable each. FE: the deviation from the individual average, with time dummies also from the period average; FD: the change compared with the previous year:', String.raw`\tilde x_{it} = x_{it} - \bar x_i - \bar x_t + \bar x, \qquad \Delta x_{it} = x_{it} - x_{i,t-1}`],
        [k === 0 ? 'With k = 0 there is no confounder, and every estimate is unbiased; the differences come only from the sampling noise.' : 'Rule: FE and FD filter out the unmeasured confounders that are constant in time and affect only the levels. The time dummies filter out the common shocks over time, and an individual intercept put into the FD the individual linear trends. A confounder changing in time can only be measured.', String.raw`k = ${F(k, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Klaszterezett standard hiba ----------
  function vizClust(root) {
    const f = frame(root, 'Clustered standard error: how far can we trust the t-test?', 'Monte Carlo simulation: 400 times we generate a panel of G companies and T years, in which x has no effect (β = 0), but both x and the error term are serially correlated (AR(1), ρₓ and ρₑ). On every sample we run the FE estimate and calculate two kinds of standard error. On the left the distribution of the 400 estimates and the normal distribution following from the two kinds of standard error, on the right the average standard errors and how often we reject the (true) hypothesis H₀: β = 0 at the 5% level.');
    const go = later(() => upd());
    const sRe = slider(f.ctr, { label: 'autocorrelation of the error term ρₑ', min: 0, max: 0.95, step: 0.05, value: 0.7, format: n2 }, () => go());
    const sRx = slider(f.ctr, { label: 'autocorrelation of x ρₓ', min: 0, max: 0.95, step: 0.05, value: 0.7, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'number of clusters (companies) G', min: 5, max: 100, step: 5, value: 50, format: n0 }, () => go());
    const sT = slider(f.ctr, { label: 'number of years T', min: 2, max: 30, step: 1, value: 10, format: n0 }, () => go());
    let seed = 1; buttons(f, [['New simulation', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), R = 400;
    const ar = (g, T, rho) => { const a = []; let v = normal(g); for (let t = 0; t < T; t++) { if (t > 0) v = rho * v + Math.sqrt(1 - rho * rho) * normal(g); a.push(v); } return a; };
    function upd() {
      const re = sRe.value, rx = sRx.value, G = sG.value, T = sT.value, g = rng(77 + seed * 13), B = [], SN = [], SC = [];
      let rejN = 0, rejC = 0;
      for (let r = 0; r < R; r++) {
        const xd = [], ed = [];
        for (let i = 0; i < G; i++) { const xi = ar(g, T, rx), ei = ar(g, T, re), mxi = mean(xi), mei = mean(ei); for (let t = 0; t < T; t++) { xd.push(xi[t] - mxi); ed.push(ei[t] - mei); } }
        let sxx = 0, sxe = 0; for (let k = 0; k < xd.length; k++) { sxx += xd[k] * xd[k]; sxe += xd[k] * ed[k]; }
        const b = sxe / sxx; let ssr = 0, meat = 0;
        for (let i = 0; i < G; i++) { let sc = 0; for (let t = 0; t < T; t++) { const k = i * T + t, u = ed[k] - b * xd[k]; ssr += u * u; sc += xd[k] * u; } meat += sc * sc; }
        const NT = G * T, seN = Math.sqrt(ssr / (NT - G - 1) / sxx), seC = Math.sqrt(G / (G - 1) * (NT - 1) / (NT - 2) * meat) / sxx;
        B.push(b); SN.push(seN); SC.push(seC); if (Math.abs(b / seN) > 1.96) rejN++; if (Math.abs(b / seC) > 1.96) rejC++;
      }
      const sdB = sdev(B), mN = Math.sqrt(mean(SN.map(v => v * v))), mC = Math.sqrt(mean(SC.map(v => v * v))), lim = Math.max(4 * sdB, 3.5 * mN);
      const H = hist(B, -lim, lim, 30, R), dens = s => { const p = []; for (let q = 0; q <= 120; q++) { const v = -lim + 2 * lim * q / 120; p.push([v, normPdf(v / s) / s]); } return p; };
      const ymax = Math.max(H.max, normPdf(0) / mN, normPdf(0) / mC) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-lim, lim], label: 'the 400 FE estimates (true β = 0)', format: fa, ticks: 5 }, y: { domain: [0, ymax], label: 'density', format: () => '' },
        legend: [{ label: 'simulated distribution', color: C1 }, { label: 'according to the naive SE', color: C2 }, { label: 'according to the clustered SE', color: C3 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.35, base: 0 }, { type: 'line', data: H.pts, color: C1, width: 1.4 }, { type: 'line', data: dens(mN), color: C2, width: 2.2, name: 'naive' }, { type: 'line', data: dens(mC), color: C3, width: 2.2, dash: '6 4', name: 'clustered' }],
        tooltip: q => `estimated β = ${n3(q[0])}` });
      const mx = Math.max(sdB, mN, mC);
      Rp.innerHTML = hbarsHTML('The standard deviation of the estimate and the average standard errors', [['true standard deviation (from the 400 estimates)', sdB, C1, n3(sdB)], ['average naive SE', mN, C2, n3(mN)], ['average clustered SE', mC, C3, n3(mC)]], mx)
        + hbarsHTML('Rejection rate at the 5% level (with a true H₀)', [['with the naive SE', rejN / R, C2, pc(rejN / R)], ['with the clustered SE', rejC / R, C3, pc(rejC / R)], ['expected', 0.05, MUTED, '5.0%']], Math.max(0.3, rejN / R, rejC / R));
      const appx = (1 + rx * re) / (1 - rx * re);
      f.out.innerHTML = `<span>true std. dev. <b>${n3(sdB)}</b>, naive SE <b>${n3(mN)}</b>, clustered SE <b>${n3(mC)}</b></span><span>rejection: naive <b>${pc(rejN / R)}</b>, clustered <b>${pc(rejC / R)}</b></span>`;
      explain(f.calc, null, [
        ['The naive (usual OLS) standard error assumes that the error terms are independent and have the same standard deviation. The variance of the FE estimate is then:', String.raw`\widehat{\mathrm{Var}}_{\text{naive}}(\hat\beta) = \frac{s^2}{\sum_{i,t}\tilde x_{it}^2}, \qquad s^2 = \frac{\sum_{i,t}\hat u_{it}^2}{GT - G - 1}`],
        ['The clustered (sandwich) estimator allows the error terms within a company to be correlated in any way (and their standard deviation to differ); it assumes only independence between the companies. The “meat” is the square of the sums by company:', String.raw`\widehat{\mathrm{Var}}_{\text{cl}}(\hat\beta) = \frac{G}{G - 1}\cdot\frac{GT - 1}{GT - 2}\cdot\frac{\sum_{i=1}^{G}\big(\sum_{t}\tilde x_{it}\hat u_{it}\big)^2}{\big(\sum_{i,t}\tilde x_{it}^2\big)^2}`],
        [`In the simulation the true standard deviation of the estimates is ${n3(sdB)}, the naive SE is on average ${n3(mN)}, the clustered one ${n3(mC)}. If both x and the error term are positively autocorrelated, the naive SE is an underestimate, so the t-test rejects too often. For a long time series the approximate multiplier of the bias of the variance is the following; for a short panel (small T) the actual multiplier is smaller than this because of the within transformation:`, String.raw`\frac{\mathrm{Var}_{\text{true}}}{\mathrm{Var}_{\text{naive}}} \approx \frac{1 + \rho_x\rho_e}{1 - \rho_x\rho_e} = \frac{1 + ${F(rx * re, 3)}}{1 - ${F(rx * re, 3)}} = ${F(appx, 2)}, \qquad \text{simulated: } \Big(\frac{${F(sdB, 3)}}{${F(mN, 3)}}\Big)^2 = ${F((sdB / mN) ** 2, 2)}`],
        [`Rejection rate at the 5% level: ${pc(rejN / R)} with the naive SE, ${pc(rejC / R)} with the clustered SE. ${G < 30 ? `With few (${G}) clusters the clustered SE itself is very uncertain (we estimate it from few clusters, and it is typically an underestimate), so with a limit of ±1.96 the test rejects too often. Rule of thumb: at least 30 clusters; with fewer, a critical value from the t(G − 1) distribution or the wild cluster bootstrap has to be used.` : 'With enough clusters the clustered SE gives a nearly correct rejection rate.'} ${rx === 0 || re === 0 ? 'If x or the error term is not autocorrelated, the naive SE is roughly all right too.' : ''}`, String.raw`\frac{${rejN}}{${R}} = ${F(rejN / R, 3)}, \qquad \frac{${rejC}}{${R}} = ${F(rejC / R, 3)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['oko/panel'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        y: ['yᵢₜ (outcome)', 'The outcome of unit i in period t (for example the waiting time of a branch in a given week).'],
        x: ['xᵢₜ (explanatory variable)', 'The explanatory variable of unit i in period t; we are looking for its effect (β).'],
        alphai: ['αᵢ (fixed effect, individual intercept)', 'The own intercept of unit i: the joint effect of every factor that is specific to the unit and does not change in time.'],
        alpha: ['α (common intercept)', 'The single intercept of the pooled or the FD regression.'],
        theta: ['θₜ (period effect)', 'The coefficient of the time dummies: the effect hitting every unit equally in period t (business cycle, interest rate environment).'],
        beta: ['β (the effect sought)', 'How much y changes if x grows by one unit, within the unit, everything else unchanged.'],
        betahat: ['estimated β', 'The result of the various estimators: pooled, FE (fixed effect, within), B (between, on unit averages), FD (first difference).'],
        eps: ['ε (error term)', 'The other effects on unit i in period t that are not in the model.'],
        xbar: ['x̄ᵢ, x̄ₜ, x̄ (averages)', 'x̄ᵢ is the average over time of unit i, x̄ₜ the average across the units in period t, x̄ the total average.'],
        ybar: ['ȳᵢ, ȳ (averages)', 'ȳᵢ is the average over time of unit i, ȳ the total average.'],
        epsbar: ['ε̄ᵢ', 'The average over time of the error term in unit i.'],
        xt: ['x̃ᵢₜ (transformed x)', 'x demeaned with the within transformation (and with time dummies also from the period average): the FE regression runs on this.'],
        uhat: ['ûᵢₜ (residual)', 'The residual of the FE regression: the difference of the demeaned y and the estimated β·x̃.'],
        ssq: ['s² (estimate of the error variance)', 'The sum of squares of the residuals divided by the degrees of freedom (GT − G − 1).'],
        G: ['G (number of clusters)', 'The number of clusters (here: companies, units) regarded as independent of each other.'],
        rho: ['ρₓ, ρₑ (autocorrelation)', 'The first-order autocorrelation of x and of the error term respectively within a unit (AR(1) process).'],
        dx: ['Δxᵢₜ (first difference)', 'xᵢₜ − xᵢ,ₜ₋₁: the change compared with the previous period.'],
        dy: ['Δyᵢₜ (first difference)', 'yᵢₜ − yᵢ,ₜ₋₁: the change of the outcome compared with the previous period.'],
        r: ['r_A, r_B (aggregate default rate)', 'The default rate of the total portfolio of the bank: the weighted average of the rates by category.'],
        rt: ['standardised rate', 'The rate of the bank calculated with a common portfolio composition (direct standardisation).'],
        g: ['g_A, g_B (default rate of the good borrowers)', 'The default rate of the borrowers belonging to the good risk category at the given bank.'],
        b: ['b_A, b_B (default rate of the weak borrowers)', 'The default rate of the borrowers belonging to the weak risk category at the given bank.'],
        wA: ['w_A, w_B (portfolio composition)', 'The proportion of weak borrowers in the portfolio of the bank.'],
        wbar: ['w̄ (common composition)', 'The average of the compositions of the two banks; we standardise with this common weight.'],
        w: ['w (within weight)', 'The proportion of the total variation of x that is within the units: Σ(xᵢₜ − x̄ᵢ)² / Σ(xᵢₜ − x̄)².'],
        wit: ['wᵢₜ (confounder changing in time)', 'An unmeasured factor changing both by unit and by period (for example demand); FE does not filter it out.'],
        z: ['zᵢ (constant confounder)', 'An unmeasured factor differing by unit but constant in time (for example the quality of management).'],
        k: ['k (strength of the confounder)', 'In the simulation the effect of the confounder on x and y.'],
        c: ['c (the effect of traffic)', 'In the simulation: how much longer the average waiting time of a branch is if its average staff is larger by one person (because it is busier).'],
        d: ['d_{j,it} (unit dummy)', '1 if the observation (i, t) belongs to unit j, otherwise 0.'],
        r2w: ['R² within / LSDV', 'Within: the part explained of the variation of the demeaned y. LSDV: of the variation of the total y, together with the effect of the unit dummies.'],
        ssr: ['SSR', 'The sum of squares of the residuals.'],
        var: ['Variance', 'The variance of the estimate.'],
        cov: ['Covariance', 'A measure of the joint movement of two variables.'],
      },
      symbols: [
        [String.raw`\\hat\\beta(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_B)?`, 'betahat'], [String.raw`\\beta(?![A-Za-z])`, 'beta'], [String.raw`\\alpha_[ij]`, 'alphai'], [String.raw`\\alpha(?![A-Za-z_])`, 'alpha'], [String.raw`\\theta_t`, 'theta'],
        [String.raw`\\bar\\varepsilon_i`, 'epsbar'], [String.raw`\\Delta\\varepsilon_\{it\}|\\varepsilon(?:_\{it\})?`, 'eps'], [String.raw`\\bar x(?:_[it])?`, 'xbar'], [String.raw`\\bar y(?:_i)?`, 'ybar'], [String.raw`\\tilde x_\{it\}`, 'xt'], [String.raw`\\hat u_\{it\}`, 'uhat'],
        [String.raw`\\Delta x_\{i[^{}]*\}`, 'dx'], [String.raw`\\Delta y_\{i[^{}]*\}`, 'dy'], [String.raw`(?<![A-Za-z\\])x_\{i[^{}]*\}`, 'x'], [String.raw`(?<![A-Za-z\\])y_\{i[^{}]*\}`, 'y'],
        [String.raw`(?<![A-Za-z\\])s(?=\^2)`, 'ssq'], [String.raw`(?<![A-Za-z\\{_^])G(?![A-Za-z])`, 'G'], [String.raw`\\rho_[xe]`, 'rho'],
        [String.raw`\\tilde r_[AB]`, 'rt'], [String.raw`(?<![A-Za-z\\])r_[AB]`, 'r'], [String.raw`(?<![A-Za-z\\])g_[AB]`, 'g'], [String.raw`(?<![A-Za-z\\])b_[AB]`, 'b'], [String.raw`(?<![A-Za-z\\])w_[AB]`, 'wA'],
        [String.raw`\\bar w_i|(?<![A-Za-z\\])w_\{it\}`, 'wit'], [String.raw`\\bar w`, 'wbar'], [String.raw`(?<![A-Za-z\\{_^])w(?![A-Za-z_])`, 'w'], [String.raw`(?<![A-Za-z\\])z_i`, 'z'], [String.raw`(?<![A-Za-z\\{_^])k(?![A-Za-z_])`, 'k'], [String.raw`(?<![A-Za-z\\{_^])c(?![A-Za-z_])`, 'c'],
        [String.raw`(?<![A-Za-z\\])d_\{j,it\}`, 'd'], [String.raw`R\^2_\{\\text\{(?:within|LSDV)\}\}`, 'r2w'], [String.raw`\\text\{SSR\}`, 'ssr'], [String.raw`\\mathrm\{Var\}(?:_\{\\text\{[^{}]*\}\})?`, 'var'], [String.raw`\\mathrm\{Cov\}`, 'cov'],
      ],
      terms: [
        ['panel data', 'Panel data', 'The observation of the same units (companies, branches, countries) at several points in time; its notation is xᵢₜ.'],
        ['fixed effect', 'Fixed effect (individual effect)', 'An intercept for each unit in the regression; it filters out the total effect of the factors specific to the unit and constant in time.'],
        ['within transformation', 'Within transformation', 'We subtract from the variables the average over time of the unit; in this way the fixed effect disappears.'],
        ['pooled', 'Pooled OLS', 'A single regression on all (i, t) observations, with a common intercept; it does not deal with the individual differences.'],
        ['LSDV', 'LSDV (least squares dummy variables)', 'The FE model written with unit dummies; it gives the same β as the within estimate.'],
        ['time dumm', 'Time dummies', 'Binary variables for each period; they absorb the effect over time common to every unit.'],
        ['first difference', 'First difference (FD)', 'The change of the variable compared with the previous period; the individual effect constant in time drops out of it.'],
        ['Simpson\'s paradox', 'Simpson\'s paradox', 'The direction of a relationship is one thing in every group and the opposite when pooled, because the composition of the groups is related to the variable examined.'],
        ['clustered', 'Clustered standard error', 'It allows any correlation and heteroscedasticity within the cluster; it needs many independent clusters.'],
        ['heteroscedasticity', 'Heteroscedasticity', 'The standard deviation of the error term differs by observation.'],
        ['serially correlated', 'Serial correlation (autocorrelation)', 'The error terms of the same unit are correlated in time.'],
        ['autocorrel', 'Autocorrelation', 'The correlation of a time series with its own lagged values.'],
        ['random effects', 'Random effects model', 'It regards the individual effect as part of the error term, and assumes that it is not correlated with x; if this is not true, it is biased.'],
        ['Hausman', 'Hausman test', 'A test of the difference between the fixed and the random effects estimates; if the difference is significant, FE is the reliable one.'],
        ['balanced', 'Balanced panel', 'Every unit is observed in every period.'],
        ['parallel trend', 'Parallel trends assumption', 'Apart from the effect of x, y would change in the same way in every unit; if not, both FE and FD are biased.'],
        ['strict exogeneity', 'Strict exogeneity', 'The error term of any period does not depend on the value of x in any period; the condition of the unbiasedness of the FE estimate.'],
        ['Nickell', 'Nickell bias', 'The bias of the coefficient of the lagged dependent variable in an FE regression with a short panel (approximately −(1 + ρ)/(T − 1)).'],
        ['Frisch–Waugh', 'Frisch–Waugh–Lovell theorem', 'The coefficient of a regressor can also be obtained by cleaning both y and the regressor of the other regressors, and regressing the residuals on each other.'],
        ['standardisation', 'Direct standardisation', 'Comparing the rates of groups weighted with a common composition, so that the difference of the composition does not cause bias.'],
        ['between', 'Between estimate', 'Regression on the unit averages (ȳᵢ on x̄ᵢ): it uses only the differences between the units.'],
        ['confounder', 'Confounder', 'A variable that affects both x and y, and so causes a spurious relationship.'],
        ['omitted variable', 'Omitted variable bias', 'If a confounder is left out of the regression, its effect gets into the coefficient of x.'],
        ['aggregate trend', 'Aggregate trend', 'Movement over time common to every unit (trend, cycle); time dummies filter it out.'],
        ['difference-in-differences', 'Difference-in-differences (DiD)', 'The difference between the changes of the treated and the control group; it rests on the assumption of parallel trends.'],
        ['wild cluster bootstrap', 'Wild cluster bootstrap', 'A bootstrap procedure for the case of few clusters, which switches the sign of the residuals by cluster.'],
        ['sandwich', 'Sandwich estimator', 'The form of the robust variance estimator: (X′X)⁻¹ · (the “meat” from the errors) · (X′X)⁻¹.'],
        ['Monte Carlo', 'Monte Carlo simulation', 'Examining the properties of a procedure on many samples generated from a known model.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizAgg(c.querySelector('#viz-agg')); vizBranch(c.querySelector('#viz-branch')); vizScen(c.querySelector('#viz-scen')); vizClust(c.querySelector('#viz-clust'));
      wireJumps(c);
    },
  };
})();
