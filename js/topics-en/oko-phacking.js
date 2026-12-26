/* English version of js/topics/oko-phacking.js. Same sections, ids and calculations as the Hungarian original. */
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
  <p class="hero-kicker">Financial Econometrics · Chapter 4</p>
  <h1>Statistical illusions, p-hacking and multiple hypothesis testing</h1>
  <p class="hero-lead">With a single hypothesis test the 5% level promises that without an effect we see a “significant” result only in every twentieth case. But if we test many hypotheses, try many versions, or choose the best of many fund managers, this promise loses its validity: chance will almost certainly produce something that looks like an effect. The chapter shows how large this problem is, how we can correct for it (Bonferroni, Holm, Benjamini–Hochberg), and in what hidden forms it turns up (p-hacking, spurious correlation).</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{FWER} = 1 - (1 - \alpha)^K} \qquad \htmlClass{c-prem}{p_{(m)} \le \frac{\alpha}{K - m + 1}\ \text{(Holm)}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the probability of at least one false rejection among K independent, true null hypotheses</span><span><i class="c-prem-bg"></i>the stepwise threshold of the Holm method for the p-values ordered by size</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-pertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 H112" stroke="currentColor" opacity=".5"/><path d="M8 56 C 40 54, 50 10, 60 10 S 80 54, 112 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".7"/><path d="M92 54 L112 56 L112 46 Z" fill="var(--hero-accent)"/></svg><b>1. The p-value</b><span>what it means and what it does not</span></a></li>
    <li><a href="#c-fwer"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 20, 60 12, 112 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 50 H112" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>2. Many tests</b><span>FWER, lucky fund managers</span></a></li>
    <li><a href="#c-korrekciok"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H40 V40 H70 V28 H100 V12" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Corrections</b><span>Bonferroni, Holm, BH</span></a></li>
    <li><a href="#c-hacking"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 H40 M40 32 L70 12 M40 32 L70 32 M40 32 L70 52 M70 12 L100 6 M70 12 L100 20" stroke="currentColor" stroke-width="2" opacity=".6"/><circle cx="100" cy="20" r="6" fill="var(--hero-accent)"/></svg><b>4. p-hacking, illusions</b><span>the garden of forking paths</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-pertek">p-value</a><a href="#c-fwer">Many tests</a><a href="#c-korrekciok">Bonferroni, Holm, BH</a><a href="#c-hacking">p-hacking</a><a href="#c-illuzio">Statistical illusions</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. Statistical power and sample size are in the <a href="#/oko/kiserlet">Design of experiments</a> chapter, and the regression of autocorrelated time series continues in the <a href="#/oko/granger">Granger causality</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Hypothesis testing</b><i>H₀ and H₁</i><p>On the basis of the data we either reject a statement (the null hypothesis, H₀: for example “the effect is zero”) or we do not. We make the decision on the basis of a test statistic (for example t): if its value is very improbable under H₀, we reject H₀ in favour of the alternative (H₁).</p></div>
  <div><b>p-value</b><i>how badly the data fit H₀</i><p>The probability that, if H₀ is true, we would get a test statistic at least as extreme as the one observed. A small p-value indicates that the data fit H₀ badly. It is not the probability that H₀ is true, and it does not measure the size of the effect.</p></div>
  <div><b>Type I and type II error</b><i>false positive, false negative</i><p>Type I error: we reject H₀ although it is true (false discovery); its probability for one test is α, the significance level. Type II error: we do not reject H₀ although it is false (missed effect); its probability is β, and 1 − β is the power of the test.</p></div>
  <div><b>Multiple hypothesis testing</b><i>many questions, one data set</i><p>We test several hypotheses on the same data (or in the same research): several outcomes, several subgroups, several regressors, several fund managers, several investment strategies. The set of the hypotheses is called a family.</p></div>
  <div><b>FWER</b><i>family-wise error rate</i><p>The probability that of the hypotheses of the family we wrongly reject at least one true null hypothesis. Strict control: FWER ≤ α. This is ensured by the Bonferroni and the Holm method.</p></div>
  <div><b>FDR</b><i>false discovery rate</i><p>The expected proportion of false discoveries among all discoveries (rejected H₀). It is a more lenient aim than the FWER: it allows a small part of the discoveries to be false, and in exchange finds more true effects. This is controlled by the Benjamini–Hochberg method.</p></div>
  <div><b>Correction methods</b><i>Bonferroni, Holm, BH</i><p>Procedures that tighten the threshold of significance because of the many tests. Bonferroni carries out every test at the level α/K; Holm uses a stepwise threshold for the ordered p-values; Benjamini–Hochberg keeps the FDR below α.</p></div>
  <div><b>p-hacking</b><i>researcher degrees of freedom</i><p>Shaping the analysis (other variables, other sample, other specification, stopping on the way) until a “significant” result comes out, and reporting only this. In a narrower sense, presenting only the significant ones of the many versions tried.</p></div>
  <div><b>The garden of forking paths</b><i>choices made after seeing the data</i><p>The expression of Gelman and Loken: even without deliberate cheating the researcher makes many decisions knowing the data (which observations to leave out, what transformation to use), and each of these is a fork. The reported p-value does not take account of the paths not chosen.</p></div>
  <div><b>Publication bias</b><i>file drawer problem</i><p>Journals and researchers publish significant results with a larger chance, and the “no effect” results stay in the drawer. The published literature therefore overestimates the size and the frequency of the effects.</p></div>
  <div><b>Pre-registration</b><i>the plan comes first</i><p>Fixing the hypotheses, the outcomes and the plan of the analysis before getting to know the data. In this way it can be seen afterwards what was planned in advance (confirmatory) and what was done afterwards (exploratory analysis).</p></div>
  <div><b>Statistical illusion</b><i>an apparent pattern in chance</i><p>A pattern that looks like a real relationship in the data, although chance or the way of collecting the data creates it. The correlation of independent but trending time series, regression to the mean and survivorship bias belong here.</p></div>
</div>

<h3>A little history</h3>
<p>Carlo Emilio Bonferroni published in 1936 the inequality from which the simplest correction got its name; Zbyněk Šidák gave the exact version for independent tests in 1967, and Sture Holm the stepwise improvement in 1979. The 1995 paper of Yoav Benjamini and Yosef Hochberg introduced a new aim: the control of the proportion of false discoveries, which quickly became a standard in genetics (where several thousand genes are examined at once).</p>
<p>The “replication crisis” of the 2010s showed how widespread the problem is. The 2005 paper of John Ioannidis (“Why most published research findings are false”) argued that with low power and many tested hypotheses most published results may be false. Simmons, Nelson and Simonsohn showed with a simulation in 2011 that a few innocent-looking decisions of the researcher raise the false positive rate above 60%; in the large psychological replication project of 2015 only about a third of the results examined could be repeated. In 2016 the American Statistical Association (ASA) issued a statement on the correct interpretation of p-values. In finance Harvey, Liu and Zhu (2016) counted that several hundred “priced risk factors” had been published, and concluded that because of the many tests t &gt; 3 would be needed for a new factor instead of the usual 2; Harvey, Liu and Saretto (2020) gave a survey of the methods, which is included in the material of the course too. Spurious correlation was described by Udny Yule in 1926 (“nonsense correlations”), and for regression by Granger and Newbold in 1974.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>If you search long enough, you will find something</strong><p>Every true null hypothesis gives a false positive with a chance of 5%. With twenty tests the chance that at least one will be “significant” is already 64%. The question is not whether we have found something, but in how many places we looked for it.</p></div>
  <div class="tile t2"><strong>The correction is a raising of the bar</strong><p>Bonferroni and Holm keep the chance of a false discovery below α, Benjamini–Hochberg the proportion of false discoveries. The more we test, the larger the t-value needed for the same certainty.</p></div>
  <div class="tile t3"><strong>Hidden tests are tests too</strong><p>The specifications tried but not reported, the interim looks and the subgroups are all further tests. The p-value means what it promises only if we fixed the analysis in advance.</p></div>
</div>

<h3>The assumptions of the correction methods, and why they are needed</h3>
<div class="assume">
<p><b>1. The individual p-values are correct: with a true H₀ they have a uniform distribution.</b> The corrections start from the p-values of the individual tests. If the individual p-value itself is wrong (for example we calculated it on autocorrelated data with the usual standard error), the correction does not help either; first the test has to be put right.</p>
<p><b>2. We fix the family of the hypotheses in advance.</b> The FWER and the FDR refer to a given family. If we pick the members of the family afterwards, knowing the results (for example we count only those hypotheses that “came out well”), the correction is meaningless. The definition of the family follows from the research question.</p>
<p><b>3. Bonferroni and Holm are valid with any dependence, but conservative.</b> Both rest on Boole's inequality, which requires no independence. If the tests are strongly correlated (for example outcomes measuring the same thing), the actual FWER stays far below α, that is, we lose many true effects unnecessarily.</p>
<p><b>4. The Benjamini–Hochberg method assumes independence or positive dependence.</b> With independent or positively related test statistics the FDR is at most α. For arbitrary dependence the stricter Benjamini–Yekutieli version is needed, which divides the threshold by a further factor.</p>
<p><b>5. The Šidák correction assumes independent tests.</b> The exact threshold $1 - (1 - \alpha)^{1/K}$ gives an FWER of exactly α only with independence; with positive dependence it is conservative, with negative dependence it can be too lenient.</p>
</div>
</section>

<section class="sec" id="c-pertek">
<h2><span class="num">1</span>What does the p-value mean, and what does it not mean?</h2>
<p>The p-value is a conditional probability: if H₀ is true, with what chance would we get a result at least as extreme as this. In practice, however, we are almost always interested in the reverse: with what chance our discovery is true. The two can be very different, and this difference is the root of the problem of multiple testing.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The definition of the p-value</span>$$p = P\big(|T| \ge |t_{\text{obs.}}| \mid H_0\big)$$<p>For a two-sided test. With a true H₀ the p-value has a uniform distribution on the interval [0, 1], so $P(p \le \alpha \mid H_0) = \alpha$.</p></div>
  <div class="fcard"><span class="flabel">What we would really like to know</span>$$P(\text{true effect} \mid p \le \alpha) = \frac{(1 - \beta)\pi}{(1 - \beta)\pi + \alpha(1 - \pi)}$$<p>π is the proportion of true effects among the hypotheses tested. With π = 10%, 80% power and α = 5% it is 64%; with 20% power only 31%.</p></div>
  <div class="fcard"><span class="flabel">What the p-value does not measure</span>$$p \ne P(H_0 \mid \text{data}), \qquad p \ne \text{effect size}$$<p>On a large sample even an insignificantly small effect gives a small p-value, and on a small sample even a large effect a large one. So the size of the effect and its confidence interval have to be reported too.</p></div>
</div>
<p>The essence of the 2016 statement of the ASA: the p-value shows how compatible the data are with a given model; it is not the probability that the hypothesis is true; a scientific or business decision must not be based only on whether it crosses a threshold; correct inference needs full transparency (reporting every analysis carried out); and the p-value in itself is not good evidence for a model or hypothesis.</p>
</section>

<section class="sec" id="c-fwer">
<h2><span class="num">2</span>Many tests, one significance level</h2>
<p>If we test K hypotheses, and all are true, we get on average αK false positives. With 20 tests at the 5% level this is one: if we single out one of the 20 as a “significant result”, it is probably the work of chance. In the example of the textbook the online and in-store prices of 16 retailers were compared; if there were no real difference, roughly one of the 16 tests would be significant at 5%. The seminar example of the course: comparing the IQ of 1000 people in pairs by their star signs (66 pairs), we almost certainly find a “significant” difference between two star signs.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">FWER with independent tests</span>$$\text{FWER} = 1 - (1 - \alpha)^K$$<p>K = 20, α = 5%: 64%; K = 66 (pairs of star signs): 97%.</p></div>
  <div class="fcard"><span class="flabel">Bonferroni correction</span>$$p_k \le \frac{\alpha}{K} \ \Rightarrow\ \text{FWER} \le \alpha$$<p>From Boole's inequality: $P(\cup_k A_k) \le \sum_k P(A_k)$. It is valid with any dependence.</p></div>
  <div class="fcard"><span class="flabel">Šidák correction</span>$$\alpha_{\text{Šidák}} = 1 - (1 - \alpha)^{1/K}$$<p>With independent tests the FWER is exactly α. It is only slightly more lenient than Bonferroni: for K = 20 0.00256 instead of 0.0025.</p></div>
</div>
<div class="viz" id="viz-fwer"></div>
<p>In finance its best-known form is the evaluation of investment funds. If somebody beat the market in every year for ten years, then examined as a single fund manager this would have a probability of $0.5^{10} \approx 0.001$ by mere luck. But there are several tens of thousands of fund managers, and we choose the best of them afterwards. The example of Harvey, Liu and Saretto: of 10,000 fund managers without skill nearly ten are expected to have a perfect ten-year run.</p>
<div class="viz" id="viz-fund"></div>
</section>

<section class="sec" id="c-korrekciok">
<h2><span class="num">3</span>Bonferroni, Holm and Benjamini–Hochberg</h2>
<p>The three methods start from the same p-values, but follow different aims and use different thresholds. Let us order the K p-values by size: $p_{(1)} \le p_{(2)} \le \dots \le p_{(K)}$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bonferroni (single-step)</span>$$p_{(m)} \le \frac{\alpha}{K}$$<p>A single, common threshold. It controls the FWER, with any dependence. The most conservative.</p></div>
  <div class="fcard"><span class="flabel">Holm (step-down)</span>$$p_{(m)} \le \frac{\alpha}{K - m + 1}$$<p>We proceed starting from the smallest, and stop at the first hypothesis not rejected; from there on we accept everything. It controls the FWER in the same way, but rejects at least as many as Bonferroni.</p></div>
  <div class="fcard"><span class="flabel">Benjamini–Hochberg (step-up)</span>$$p_{(m)} \le \frac{m}{K}\,\alpha$$<p>We reject everything up to the largest such m. It keeps the FDR (the expected proportion of false discoveries) below α, with independence or positive dependence.</p></div>
</div>
<p>A worked example with K = 10 p-values and α = 5%. The Holm thresholds agree with the table of the Harvey–Liu–Saretto study (0.50%, 0.56%, 0.62%, 0.71%, ..., 5.00%):</p>
<table class="t"><thead><tr><th>rank m</th><th>p-value</th><th>Bonferroni threshold</th><th>Holm threshold</th><th>BH threshold</th><th>without correction</th><th>Bonferroni</th><th>Holm</th><th>BH</th></tr></thead><tbody>
<tr><td>1</td><td>0.001</td><td>0.0050</td><td>0.0050</td><td>0.005</td><td>elvet</td><td>elvet</td><td>elvet</td><td>elvet</td></tr>
<tr><td>2</td><td>0.004</td><td>0.0050</td><td>0.0056</td><td>0.010</td><td>elvet</td><td>elvet</td><td>elvet</td><td>elvet</td></tr>
<tr><td>3</td><td>0.006</td><td>0.0050</td><td>0.0063</td><td>0.015</td><td>elvet</td><td>–</td><td>elvet</td><td>elvet</td></tr>
<tr><td>4</td><td>0.012</td><td>0.0050</td><td>0.0071</td><td>0.020</td><td>elvet</td><td>–</td><td>– (stops here)</td><td>elvet</td></tr>
<tr><td>5</td><td>0.020</td><td>0.0050</td><td>0.0083</td><td>0.025</td><td>elvet</td><td>–</td><td>–</td><td>elvet</td></tr>
<tr><td>6</td><td>0.031</td><td>0.0050</td><td>0.0100</td><td>0.030</td><td>elvet</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>7</td><td>0.042</td><td>0.0050</td><td>0.0125</td><td>0.035</td><td>elvet</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>8</td><td>0.060</td><td>0.0050</td><td>0.0167</td><td>0.040</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>9</td><td>0.240</td><td>0.0050</td><td>0.0250</td><td>0.045</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>
<tr><td>10</td><td>0.700</td><td>0.0050</td><td>0.0500</td><td>0.050</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>
</tbody></table>
<p>Without correction we reject 7 hypotheses, with Bonferroni 2, with the Holm method 3, with Benjamini–Hochberg 5. For BH the 5th rank is the largest where the p-value is below the threshold (0.020 ≤ 0.025); the 6th (0.031 &gt; 0.030) is not. Holm stops at the 4th rank (0.012 &gt; 0.0071), and although the threshold of the 10th p-value is 0.05, it never gets there.</p>
<details class="derive"><summary>Proof: why does the Holm method keep the FWER below α?</summary>
<p><b>1. Notation.</b> Let $K_0$ be the number of true null hypotheses, and suppose that the Holm method rejects at least one true H₀. Let the first such rejected true H₀ be in the m-th place of the ordered list.</p>
<p><b>2. How many precede it?</b> The $m - 1$ hypotheses standing before the m-th place are all rejected; since this is the first true H₀ among them, they are all false null hypotheses. There are at most $K - K_0$ false ones, so $m - 1 \le K - K_0$, that is, $K - m + 1 \ge K_0$.</p>
<p><b>3. The threshold.</b> The rejection requires $p_{(m)} \le \alpha/(K - m + 1) \le \alpha/K_0$. So if Holm rejects falsely, the p-value of one of the true H₀ is below $\alpha/K_0$.</p>
<p><b>4. Boole's inequality.</b> The chance that one of the $K_0$ true H₀ has a p-value below $\alpha/K_0$ is at most $K_0\cdot\alpha/K_0 = \alpha$. So FWER ≤ α, with any dependence.</p>
<p><b>5. Why is it stronger than Bonferroni?</b> Bonferroni measures every hypothesis against α/K, Holm only the smallest; the other thresholds are larger. Everything that Bonferroni rejects is rejected by Holm too.</p>
</details>
<div class="viz" id="viz-holm"></div>
<p>Which should we choose? If even a single false discovery causes serious damage (for example the licensing of a medicine, or going live with a trading strategy with large capital), the FWER has to be controlled, and Holm is always better than Bonferroni. If we screen many candidates, and it is acceptable that a small part of those chosen is wrong (pre-screening of factors, genes, many fund managers), FDR control (BH) goes with much larger power. The seminar problem shows this too: in comparing the 66 pairs of star signs, with the Holm correction the chance of a false “discovery” falls from 97% to below 5%.</p>
</section>

<section class="sec" id="c-hacking">
<h2><span class="num">4</span>p-hacking: hidden multiple testing</h2>
<p>Multiple testing is the most dangerous when it is not even visible. A published paper reports a single p-value, but there can be many versions tried behind it. The example of the textbook: if we think that the companies of younger managers grow differently, and get a p-value of 0.04, we are inclined to accept it; if we think the opposite, we regard the same 0.04 as “not convincing enough”. The fixed conventional level (5% or 1%) takes away precisely this freedom of consideration. The typical forms of p-hacking:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Several outcomes, one report</span><p>We measure several variables (spending, number of transactions, satisfaction), and report the one that became significant. A related form is replacing the outcome afterwards (outcome switching).</p></div>
  <div class="fcard"><span class="flabel">Stopping on the way</span><p>We look at the data several times, and as soon as p &lt; 0.05 we stop collecting data. If it does not come out, we collect more. With enough looks we will certainly be significant even without an effect.</p></div>
  <div class="fcard"><span class="flabel">Subgroups, specifications</span><p>We look at it by sex, by age group and by region too; we try different control variables, treatments of outliers and transformations. Every version is another test.</p></div>
  <div class="fcard"><span class="flabel">HARKing</span><p>Hypothesising After the Results are Known: we formulate the hypothesis knowing the result, and present it as if we had wanted to test it from the start.</p></div>
</div>
<div class="viz" id="viz-hack"></div>
<h3>What does a protected, confirmatory analysis look like?</h3>
<ol class="steps">
  <li><span class="who">Researcher</span><b>Pre-registration.</b> Before getting to know the data we fix the hypotheses, the primary outcome, the sample size and the stopping rule, the control variables and the exclusion rules (for example what we regard as an outlier).</li>
  <li><span class="who">Researcher</span><b>Defining the family of hypotheses.</b> We name how many hypotheses we test, and with which correction (Holm for the FWER, BH for the FDR). If there will be an interim analysis too, it is done with stricter thresholds fixed in advance (alpha-spending rule).</li>
  <li><span class="who">Researcher</span><b>Analysis according to the plan.</b> We calculate the main result exactly in the registered way; we mark every further analysis as exploratory, and report it with corrected p-values.</li>
  <li><span class="who">Researcher</span><b>Full reporting.</b> We report every test carried out (the non-significant ones too), the effect sizes and the confidence intervals, the code and if possible the data.</li>
  <li><span class="who">Community</span><b>Replication.</b> A study repeated on a new sample is the strongest protection: an “effect” created by chance does not appear again on a new sample. For financial strategies the equivalent of this is out-of-sample testing.</li>
</ol>
</section>

<section class="sec" id="c-illuzio">
<h2><span class="num">5</span>Statistical illusions</h2>
<p>Besides multiple testing there are situations where even a single test deceives, because the assumptions of the test do not hold, or the selection of the data itself creates the pattern. Three classical examples:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Spurious correlation</span>$$\mathrm{Var}(r) \approx \frac{1}{n}\cdot\frac{1 + \rho^2}{1 - \rho^2}$$<p>The correlation of two independent but autocorrelated time series scatters much more than with independent observations; the usual test finds a “relationship” too often. The seminar problem shows this with four-year monthly AR(1) series (ρ = 0.8).</p></div>
  <div class="fcard"><span class="flabel">Regression to the mean</span>$$E(Y_2 \mid Y_1) = \mu + \rho\,(Y_1 - \mu)$$<p>If a quantity is measured with noise (ρ &lt; 1), an outstandingly good (or bad) first measurement is followed on average by a second one closer to the mean. The best funds of the previous year are on average weaker in the next year: this is not “complacency” but statistics.</p></div>
  <div class="fcard"><span class="flabel">Survivorship bias</span>$$E(r \mid \text{survived}) \gt E(r)$$<p>If we examine only the funds, companies or strategies that exist today, the units that ceased to exist (typically performing weakly) are left out, and the average performance looks too good.</p></div>
</div>
<div class="viz" id="viz-spur"></div>
<p>Protection against spurious correlation: with time series we examine the changes (differences) instead of the levels, use a standard error that takes autocorrelation into account (Newey–West), and become suspicious if two trending series move together “surprisingly” well. The same phenomenon in regression is spurious regression, to which we return in the Granger causality chapter.</p>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ p = 0.03 means that the chance that there is no effect is 3%.</b><p class="ok">✓ The p-value is P(data at least this extreme | H₀), not P(H₀ | data). The chance that the discovery is real also depends on the prior probability and on the power.</p></div>
  <div class="bad"><b>✗ One of 20 tests became significant, so we found an effect.</b><p class="ok">✓ With 20 true H₀ on average exactly one false positive is expected. Without a correction (Holm, BH) this is not evidence.</p></div>
  <div class="bad"><b>✗ Bonferroni and Holm give the same, Holm is only more complicated.</b><p class="ok">✓ Both keep the FWER below α, but Holm always rejects at least as many hypotheses, often more. There is no reason to choose Bonferroni instead of it.</p></div>
  <div class="bad"><b>✗ BH protects the FWER in the same way as Holm.</b><p class="ok">✓ BH controls the FDR, the proportion of false discoveries. If there are true effects, its FWER can be above α; in exchange its power is larger.</p></div>
  <div class="bad"><b>✗ If I did not cheat, I did not p-hack.</b><p class="ok">✓ The garden of forking paths works without intention too: every decision of the analysis made knowing the data increases the chance of a false positive. Pre-registration protects against this.</p></div>
  <div class="bad"><b>✗ If it is not significant yet, I collect more data and test again.</b><p class="ok">✓ The interim looks are all further tests. A stopping rule fixed in advance and stricter interim thresholds are needed.</p></div>
  <div class="bad"><b>✗ The correlation of two time series is 0.6, so there is a close relationship between them.</b><p class="ok">✓ Between strongly autocorrelated (trending) series a large correlation is frequent even if they are independent. It has to be examined on differenced series or with an autocorrelation-robust test.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice</h2>
<div class="quiz">
<details><summary>What is the FWER? How large is it for 20 independent, true null hypotheses at the 5% level?</summary>
<div class="ans">Family-wise error rate: the probability that in the family of hypotheses we wrongly reject at least one true H₀. For 20 independent tests $1 - 0.95^{20} \approx 0.64$.</div></details>
<details><summary>How does the Bonferroni method work, and why does it control the FWER?</summary>
<div class="ans">We test every hypothesis at the level α/K. According to Boole's inequality $P(\cup A_k) \le \sum P(A_k) = K\cdot\alpha/K = \alpha$, with any dependence. Its disadvantage is that it is conservative: it loses many true effects.</div></details>
<details><summary>Describe the Holm method! Why is it at least as powerful as Bonferroni?</summary>
<div class="ans">We arrange the p-values in increasing order. We compare the m-th smallest with $\alpha/(K - m + 1)$, starting from the smallest; at the first hypothesis not rejected we stop, and from there on accept everything. Except for the smallest one the thresholds are larger than α/K, so every rejection of Bonferroni is rejected by Holm too. FWER ≤ α with any dependence.</div></details>
<details><summary>Given 5 p-values: 0.004; 0.009; 0.02; 0.03; 0.4. What do Bonferroni, Holm and BH reject at α = 5%?</summary>
<div class="ans">Bonferroni (threshold 0.01): 0.004 and 0.009, so 2. Holm (thresholds 0.01; 0.0125; 0.0167; 0.025; 0.05): 0.004 ≤ 0.01 yes, 0.009 ≤ 0.0125 yes, 0.02 ≤ 0.0167 no: it stops, 2 rejections. BH (thresholds 0.01; 0.02; 0.03; 0.04; 0.05): the largest m for which $p_{(m)} \le m\cdot 0.01$ is m = 4 (0.03 ≤ 0.04), so 4 rejections.</div></details>
<details><summary>What is p-hacking? List at least three of its forms!</summary>
<div class="ans">Shaping the analysis until a significant result comes out, and reporting only this. Its forms: reporting the best of several outcomes, optional stopping, subgroup analyses, trying different control variables and specifications, the selective exclusion of outliers, HARKing (hypothesis after the result). Protection: pre-registration, correction, full reporting, replication.</div></details>
<details><summary>Why can two independent time series be “significantly” correlated?</summary>
<div class="ans">If the series are autocorrelated (trending), the observations are not independent, and the standard deviation of the correlation is much larger than $1/\sqrt n$ (for two AR(1) series the variance is approximately $(1 + \rho^2)/(1 - \rho^2)$ times as large). So the usual t-test rejects too often. With random walks this is spurious regression (Granger–Newbold).</div></details>
<details><summary>How many of 10,000 fund managers will have a perfect 10-year run by mere luck, if each beats the market with a chance of 50%? What follows from this?</summary>
<div class="ans">$10{,}000\cdot 0.5^{10} \approx 9.8$. So a perfect run does not prove talent in itself, because we choose it afterwards out of many fund managers. The p-value of the best fund manager has to be corrected for multiple testing (Bonferroni: $10{,}000\cdot 0.5^{10} \gt 1$, that is, not significant).</div></details>
</div>
</section>
`;

  const pc = (v, d = 1) => num(d)(100 * v) + '%';
  const hu = v => Math.round(v).toLocaleString('en-US');
  // Student-t eloszlás: kétoldali p-érték a regularizált nem teljes béta-függvénnyel
  function lgam(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) {
    const FP = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
      aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break; }
    return h;
  }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const pT = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));
  const tInv = (p2, df) => { let lo = 0, hi = 50; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (pT(m, df) > p2) lo = m; else hi = m; } return (lo + hi) / 2; };
  const pZ = z => 2 * (1 - normCdf(Math.abs(z)));

  // ---------- 1. Sok próba, egy szint: FWER ----------
  function vizFWER(root) {
    const f = frame(root, 'How many “significant” results come out of nothing?', 'We test K hypotheses independent of each other, and every null hypothesis is true (there is no effect). On the left the probability that at least one test will be significant (FWER), as a function of the number of tests: without correction and with the Bonferroni correction. On the right the important numbers for the chosen K.');
    const sK = slider(f.ctr, { label: 'number of tests K', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const sA = slider(f.ctr, { label: 'significance level α', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: n2 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const K = sK.value, a = sA.value, naive = [], bonf = [];
      for (let k = 1; k <= 100; k++) { naive.push([k, 1 - (1 - a) ** k]); bonf.push([k, 1 - (1 - a / k) ** k]); }
      const fw = 1 - (1 - a) ** K, fb = 1 - (1 - a / K) ** K, zc = normInv(1 - a / 2), zb = normInv(1 - a / (2 * K)), sid = 1 - (1 - a) ** (1 / K);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 100], label: 'number of tests K', format: n0, ticks: 5 }, y: { domain: [0, 1.02], label: 'P(at least one false positive)', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'without correction', color: C2 }, { label: 'Bonferroni (α/K)', color: C3 }, { label: `α = ${n2(a)}`, color: MUTED }],
        series: [{ type: 'line', data: naive, color: C2, width: 2.4, name: 'without correction' }, { type: 'line', data: bonf, color: C3, width: 2.4, name: 'Bonferroni' }, { type: 'hline', value: a, color: MUTED, dash: '4 4', width: 1.2 },
          { type: 'points', data: [[K, fw]], color: C2, r: 6, name: 'current K' }, { type: 'points', data: [[K, fb]], color: C3, r: 6, name: 'current K, Bonferroni' }],
        tooltip: q => `K = ${q[0]}<br>${pc(q[1])}` });
      Rp.innerHTML = hbarsHTML(`With K = ${K} tests`, [['P(≥ 1 false positive), without correction', fw, C2, pc(fw)], ['P(≥ 1 false positive), Bonferroni', fb, C3, pc(fb)]], 1)
        + hbarsHTML('Critical value (two-sided z-test)', [['one test: z₁₋α/₂', zc, MUTED, n2(zc)], ['Bonferroni: z₁₋α/(2K)', zb, C3, n2(zb)]], Math.max(zb, 4));
      f.out.innerHTML = `<span>FWER without correction: <b>${pc(fw)}</b></span><span>expected false positives: <b>${n2(a * K)}</b></span><span>Bonferroni threshold: <b>p ≤ ${num(4)(a / K)}</b></span><span>|z| > <b>${n2(zb)}</b> is needed</span>`;
      explain(f.calc, null, [
        ['With a true H₀ one test gives a false positive with probability α. With K independent tests the probability that none is a false positive is (1 − α) to the power K, so:', String.raw`\text{FWER} = P(V \ge 1) = 1 - (1 - \alpha)^K = 1 - (1 - ${F(a, 2)})^{${K}} = ${F(fw, 4)}`],
        ['The expected number of false positives is αK (independence is not needed for this):', String.raw`E(V) = K\alpha = ${K}\cdot ${F(a, 2)} = ${F(a * K, 2)}`],
        ['Bonferroni correction: we carry out every test at the level α/K. According to Boole\'s inequality the FWER is then at most α even with any dependence:', String.raw`\text{FWER} \le \sum_{k=1}^{K}P(p_k \le \alpha/K) = K\cdot\frac{\alpha}{K} = \alpha, \qquad \text{here } 1 - \Big(1 - \frac{${F(a, 2)}}{${K}}\Big)^{${K}} = ${F(fb, 4)}`],
        ['With independent tests the exact threshold is that of Šidák, only slightly more lenient than Bonferroni. With Bonferroni the critical value of the z-test gets far above 1.96; this is why Harvey, Liu and Zhu (2016) say that because of the many factors tested t > 3 would be needed in financial research:', String.raw`\alpha_{\text{Šidák}} = 1 - (1 - \alpha)^{1/K} = ${F(sid, 5)}, \qquad \frac{\alpha}{K} = ${F(a / K, 5)}, \qquad z_{1-\alpha/(2K)} = ${F(zb, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Szerencsés alapkezelők ----------
  function vizFund(root) {
    const f = frame(root, 'Luck or skill? Fund managers who beat the market in a run', 'Each of N fund managers beats the market in every year with a chance of 50% (as if tossing a coin decided it), except for a small “skilled” group, who do so with a chance of 65%. On the left: how many fund managers beat the market in exactly k years (on a logarithmic scale), on the right the perfect runs and the p-values belonging to them.');
    const go = later(() => upd());
    const sN = slider(f.ctr, { label: 'number of fund managers N', min: 100, max: 20000, step: 100, value: 10000, format: hu }, () => go());
    const sY = slider(f.ctr, { label: 'number of years', min: 5, max: 15, step: 1, value: 10, format: n0 }, () => go());
    const sS = slider(f.ctr, { label: 'proportion of skilled fund managers', min: 0, max: 0.1, step: 0.01, value: 0.01, format: v => num(0)(100 * v) + '%' }, () => go());
    let seed = 1; buttons(f, [['New simulation', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, Y = sY.value, s = sS.value, g = rng(17 + seed * 7), cnt = new Array(Y + 1).fill(0); let perfL = 0, perfS = 0;
      const nS = Math.round(N * s);
      for (let m = 0; m < N; m++) { const q = m < nS ? 0.65 : 0.5; let w = 0; for (let y = 0; y < Y; y++) if (g() < q) w++; cnt[w]++; if (w === Y) { if (m < nS) perfS++; else perfL++; } }
      const ser = [], top = Math.log10(Math.max(...cnt, 10)) + 0.3;
      cnt.forEach((c, k) => { if (c > 0) ser.push({ type: 'segment', from: [k, 0], to: [k, Math.log10(c) + (c === 1 ? 0.06 : 0)], color: k === Y ? C4 : C1, width: Math.max(6, 160 / (Y + 1)) }); });
      const expL = (N - nS) * 0.5 ** Y, p1 = 0.5 ** Y, pB = Math.min(1, N * p1);
      ser.push({ type: 'points', data: cnt.map((c, k) => [k, c > 0 ? Math.log10(c) : 0]).filter((q, k) => cnt[k] > 0), color: 'transparent', r: 6, ring: false, name: 'fund managers' });
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-0.7, Y + 0.7], label: 'in how many years they beat the market', format: v => (Number.isInteger(v) ? n0(v) : ''), ticks: 6 }, y: { domain: [0, top], label: 'number of fund managers (log scale)', format: v => n0(10 ** v) },
        legend: [{ label: 'fund managers', color: C1 }, { label: 'beat it in every year', color: C4 }], series: ser,
        tooltip: q => `${q[0]} years: ${n0(Math.round(10 ** q[1]))} fund managers` });
      Rp.innerHTML = hbarsHTML(`Perfect runs of ${Y} years`, [['expected lucky (not skilled)', expL, MUTED, n1(expL)], ['simulated: lucky', perfL, C1, n0(perfL)], ['simulated: skilled', perfS, C3, n0(perfS)]], Math.max(expL, perfL, perfS, 1))
        + hbarsHTML('p-value for the best fund manager', [['as a single test', p1, C2, p1 < 0.001 ? num(5)(p1) : n3(p1)], ['Bonferroni-corrected (times N)', pB, C3, pB >= 1 ? '1' : n3(pB)]], 1);
      const share = perfL + perfS > 0 ? perfS / (perfL + perfS) : 0;
      f.out.innerHTML = `<span>perfect run: <b>${perfL + perfS}</b> fund managers, of whom skilled <b>${perfS}</b> (${num(0)(100 * share)}%)</span><span>expected lucky: <b>${n1(expL)}</b></span>`;
      explain(f.calc, null, [
        [`A fund manager without skill wins in all of ${Y} years with probability 0.5 to the power ${Y}. Examining a single fund manager, this is a very small p-value:`, String.raw`P(\text{${Y} years of winning} \mid H_0) = 0.5^{${Y}} = ${F(p1, 6)}`],
        [`But we are choosing from ${hu(N)} fund managers. The expected number of lucky ones with a perfect run:`, String.raw`E(\#\text{lucky}) = (N - N_{\text{skilled}})\cdot 0.5^{${Y}} = ${n0(N - nS)}\cdot ${F(p1, 6)} = ${F(expL, 2)}`],
        ['If we choose the best one, the right question is: what is the chance that at least one of N fund managers without skill has such a run? The Bonferroni correction estimates this from above:', String.raw`P(\text{at least one}) = 1 - (1 - 0.5^{${Y}})^{${N}} = ${F(1 - (1 - p1) ** N, 4)} \le N\cdot 0.5^{${Y}} = ${F(N * p1, 3)}`],
        [perfL + perfS > 0 ? `In the simulation ${perfL + perfS} fund managers are perfect, of whom ${perfS} are really skilled. So the perfect run is ${share < 0.5 ? 'mostly luck' : 'here to a large extent a sign of skill, because the proportion and the advantage of the skilled are large enough'}. This is the financial form of survivorship bias and multiple testing: the advertisements of the successful funds are silent about the many unsuccessful ones.` : 'In the simulation nobody had a perfect run now; increase N or decrease the number of years.', String.raw`\frac{\text{skilled}}{\text{perfect}} = \frac{${perfS}}{${perfL + perfS}}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Bonferroni, Holm, Benjamini–Hochberg ----------
  function vizHolm(root) {
    const f = frame(root, 'Bonferroni, Holm and Benjamini–Hochberg on one sample', 'M = 20 hypotheses, behind m₁ of which there is a true effect (the expected value of the z-statistic is μ), while for the others there is no effect. On the left the p-values ordered by size, on the −log₁₀ p scale (2 = 0.01, 3 = 0.001), with the thresholds of the three methods: a point is rejected if it is above the threshold. On the right the averages of 2000 repeated simulations.');
    const go = later(() => upd());
    const sM1 = slider(f.ctr, { label: 'number of true effects m₁', min: 0, max: 20, step: 1, value: 5, format: n0 }, () => go());
    const sMu = slider(f.ctr, { label: 'the size of the effect μ (the expected value of z)', min: 0, max: 5, step: 0.25, value: 3, format: n2 }, () => go());
    const sA = slider(f.ctr, { label: 'level α', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: n2 }, () => go());
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), M = 20, R = 2000;
    function decide(ps, a) {
      const o = ps.map((p, i) => [p, i]).sort((u, v) => u[0] - v[0]), r = { naive: ps.map(p => p <= a), bonf: ps.map(p => p <= a / M), holm: new Array(M).fill(false), bh: new Array(M).fill(false) };
      for (let m = 0; m < M; m++) { if (o[m][0] <= a / (M - m)) r.holm[o[m][1]] = true; else break; }
      let kmax = -1; for (let m = 0; m < M; m++) if (o[m][0] <= a * (m + 1) / M) kmax = m; for (let m = 0; m <= kmax; m++) r.bh[o[m][1]] = true;
      return r;
    }
    const draws = (g, m1, mu) => Array.from({ length: M }, (_, i) => pZ((i < m1 ? mu : 0) + normal(g)));
    function upd() {
      const m1 = sM1.value, mu = sMu.value, a = sA.value, g = rng(23 + seed * 29), ps = draws(g, m1, mu), d = decide(ps, a);
      const ord = ps.map((p, i) => [p, i]).sort((u, v) => u[0] - v[0]), L = p => -Math.log10(Math.max(p, 1e-12));
      const ymax = Math.max(4, ...ord.map(q => L(q[0]))) * 1.08;
      const holmL = [], bhL = []; for (let m = 0; m < M; m++) { holmL.push([m + 0.5, L(a / (M - m))], [m + 1.5, L(a / (M - m))]); bhL.push([m + 1, L(a * (m + 1) / M)]); }
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, M + 1], label: 'rank (from the smallest p-value)', format: n0, ticks: 5 }, y: { domain: [0, ymax], label: '−log₁₀ p', format: n1 },
        legend: [{ label: 'true effect', color: C3, point: true }, { label: 'no effect', color: C2, point: true }, { label: `α = ${n2(a)}`, color: MUTED }, { label: 'Bonferroni α/M', color: C1 }, { label: 'Holm', color: C4 }, { label: 'BH', color: 'var(--text-primary)' }],
        series: [{ type: 'hline', value: L(a), color: MUTED, dash: '4 4', width: 1.2 }, { type: 'hline', value: L(a / M), color: C1, dash: '1 0', width: 1.6 }, { type: 'line', data: holmL, color: C4, width: 1.8 }, { type: 'line', data: bhL, color: 'var(--text-primary)', width: 1.6, dash: '5 4' },
          { type: 'points', data: ord.map((q, m) => [m + 1, L(q[0])]).filter((q, m) => ord[m][1] < m1), color: C3, r: 5.5, name: 'true effect' }, { type: 'points', data: ord.map((q, m) => [m + 1, L(q[0])]).filter((q, m) => ord[m][1] >= m1), color: C2, r: 5.5, name: 'no effect' }],
        tooltip: q => `rank ${q[0]}<br>p = ${num(4)(10 ** -q[1])}` });
      // ismételt szimuláció
      const S = { naive: [0, 0, 0], bonf: [0, 0, 0], holm: [0, 0, 0], bh: [0, 0, 0] }, g2 = rng(991 + seed);
      for (let r = 0; r < R; r++) { const dd = decide(draws(g2, m1, mu), a); for (const k in S) { let V = 0, T = 0; dd[k].forEach((x, i) => { if (x) { if (i < m1) T++; else V++; } }); if (V > 0) S[k][0]++; S[k][1] += V / Math.max(1, V + T); S[k][2] += m1 ? T / m1 : 0; } }
      const NM = { naive: 'without correction', bonf: 'Bonferroni', holm: 'Holm', bh: 'Benjamini–Hochberg' }, CL = { naive: C2, bonf: C1, holm: C4, bh: MUTED };
      const cnt = k => d[k].filter(x => x).length, fal = k => d[k].filter((x, i) => x && i >= m1).length;
      Rp.innerHTML = hbarsHTML('FWER: P(at least one false discovery)', Object.keys(S).map(k => [NM[k], S[k][0] / R, CL[k], pc(S[k][0] / R)]), Math.max(0.2, ...Object.values(S).map(v => v[0] / R)))
        + hbarsHTML('FDR: the expected proportion of false discoveries', Object.keys(S).map(k => [NM[k], S[k][1] / R, CL[k], pc(S[k][1] / R)]), Math.max(0.2, ...Object.values(S).map(v => v[1] / R)))
        + (m1 ? hbarsHTML('Power: what % of the true effects we find', Object.keys(S).map(k => [NM[k], S[k][2] / R, CL[k], pc(S[k][2] / R)]), 1) : '');
      f.out.innerHTML = `<span>rejected on this sample (of which false): ${Object.keys(NM).map(k => `${NM[k]} <b>${cnt(k)}</b> (${fal(k)})`).join(', ')}</span>`;
      const p1 = ord[0][0], p2 = ord[1][0], ptx = p => (p < 1e-4 ? String.raw`\lt 0.0001` : '= ' + F(p, 4));
      explain(f.calc, null, [
        ['Bonferroni: we measure every p-value against the same strict threshold. It keeps the FWER below α with any dependence, but loses many true effects:', String.raw`p_k \le \frac{\alpha}{M} = \frac{${F(a, 2)}}{${M}} = ${F(a / M, 4)} \quad\Rightarrow\quad ${cnt('bonf')}\ \text{rejection}`],
        ['Holm (step-down method): we order the p-values; we compare the smallest with α/M, the second with α/(M − 1), and so on, until one fails; from there on every further one is accepted. It keeps the FWER below α in the same way, but rejects at least as many as Bonferroni:', String.raw`p_{(1)} ${ptx(p1)} \ \text{vs.}\ \frac{\alpha}{${M}} = ${F(a / M, 4)}, \qquad p_{(2)} ${ptx(p2)} \ \text{vs.}\ \frac{\alpha}{${M - 1}} = ${F(a / (M - 1), 4)}, \ \dots \Rightarrow ${cnt('holm')}\ \text{rejection}`],
        ['Benjamini–Hochberg: it keeps not the FWER but the expected proportion of false discoveries (FDR) below α. We look for the largest rank m for which p₍ₘ₎ ≤ mα/M, and reject all of the first m hypotheses. It is more lenient, so its power is larger:', String.raw`p_{(m)} \le \frac{m}{M}\,\alpha \quad\Rightarrow\quad ${cnt('bh')}\ \text{rejection}, \qquad \text{FDR} = E\Big(\frac{V}{\max(R, 1)}\Big)`],
        [`The FWER in 2000 repetitions: without correction ${pc(S.naive[0] / R)}, Bonferroni ${pc(S.bonf[0] / R)}, Holm ${pc(S.holm[0] / R)}, BH ${pc(S.bh[0] / R)}. ${m1 === 0 ? 'If every null hypothesis is true, BH also keeps the FWER at α (then FDR = FWER).' : 'If there are true effects, the FWER of BH can go above α, but only a small part of its discoveries is false, and it finds more true effects.'}`, String.raw`\text{Bonferroni} \subseteq \text{Holm} \subseteq \text{BH} \quad (\text{the set of the rejected hypotheses})`],
      ]);
    }
    upd();
  }

  // ---------- 4. p-hacking szimuláció ----------
  function vizHack(root) {
    const f = frame(root, 'p-hacking: how does an effect come out of nothing?', 'A researcher carries out an experiment (at most 100 treated and 100 control subjects), in which there is in fact no effect. The “researcher degrees of freedom”: they can measure several outcome variables and report the best, can look at the data several times on the way and stop as soon as p < 0.05, and can look at the effect in subgroups (by sex) too. On the left the distribution of the reported significant p-values, on the right the false positive rate in 2000 simulated studies.');
    const go = later(() => upd());
    const sK = slider(f.ctr, { label: 'number of outcome variables', min: 1, max: 10, step: 1, value: 3, format: n0 }, () => go());
    const sR = slider(f.ctr, { label: 'the correlation of the outcomes', min: 0, max: 0.9, step: 0.1, value: 0.5, format: n1 }, () => go());
    const sL = slider(f.ctr, { label: 'number of looks at the data (interim analyses)', min: 1, max: 10, step: 1, value: 5, format: n0 }, () => go());
    let sub = true; const getS = choice(f, [['1', 'subgroups too'], ['0', 'only the full sample']], '1', v => { sub = v === '1'; upd(); });
    let seed = 1; buttons(f, [['New simulation', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), NMAX = 200;
    // egy kutatás: visszaadja a közölt p-értéket és hogy szignifikáns-e
    function study(g, K, rho, L, useSub, eff = 0) {
      const cs = []; // cs[j][grp][sex] = [n, sum, sq] prefixek ellenőrzési pontokban
      const chk = Array.from({ length: L }, (_, j) => Math.round(NMAX * (j + 1) / L));
      const acc = Array.from({ length: K }, () => [[[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]]]);
      let ci = 0;
      for (let i = 0; i < NMAX; i++) {
        const grp = i % 2, sex = g() < 0.5 ? 1 : 0, fct = normal(g);
        for (let j = 0; j < K; j++) { const y = Math.sqrt(rho) * fct + Math.sqrt(1 - rho) * normal(g) + (grp ? eff : 0), a = acc[j][grp][sex]; a[0]++; a[1] += y; a[2] += y * y; }
        if (i + 1 === chk[ci]) {
          let best = 1;
          for (let j = 0; j < K; j++) {
            const cells = useSub ? [[0], [1], [0, 1]] : [[0, 1]];
            for (const S of cells) {
              let n1 = 0, s1 = 0, q1 = 0, n0 = 0, s0 = 0, q0 = 0;
              S.forEach(x => { const a = acc[j][1][x], b = acc[j][0][x]; n1 += a[0]; s1 += a[1]; q1 += a[2]; n0 += b[0]; s0 += b[1]; q0 += b[2]; });
              if (n1 < 3 || n0 < 3) continue;
              const m1 = s1 / n1, m0 = s0 / n0, v = ((q1 - n1 * m1 * m1) + (q0 - n0 * m0 * m0)) / (n1 + n0 - 2), t = (m1 - m0) / Math.sqrt(v * (1 / n1 + 1 / n0));
              if (Math.abs(t) > 1.6) { const p = pT(t, n1 + n0 - 2); if (p < best) best = p; }
            }
          }
          if (best < 0.05) return [best, true];
          ci++;
        }
      }
      return [1, false];
    }
    const run = (R, K, rho, L, useSub, sd, eff = 0) => { const g = rng(sd), ps = []; let hit = 0; for (let r = 0; r < R; r++) { const [p, s] = study(g, K, rho, L, useSub, eff); if (s) { hit++; ps.push(p); } } return { fpr: hit / R, ps }; };
    function upd() {
      const K = sK.value, rho = sR.value, L = sL.value, R = 2000, sd = 3 + seed * 41;
      const all = run(R, K, rho, L, sub, sd), hon = run(R, 1, 0, 1, false, sd + 1);
      const tru = run(1000, 1, 0, 1, false, sd + 5, 0.3), oK = run(1000, K, rho, 1, false, sd + 2), oL = run(1000, 1, 0, L, false, sd + 3), oS = run(1000, 1, 0, 1, true, sd + 4);
      const H1 = hist(all.ps, 0, 0.05, 10, Math.max(1, all.ps.length)), H0 = hist(tru.ps, 0, 0.05, 10, Math.max(1, tru.ps.length));
      const ymax = Math.max(H1.max, H0.max, 30) * 1.1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 0.05], label: 'the reported significant p-value', format: fa, ticks: 5 }, y: { domain: [0, ymax], label: 'density', format: () => '' },
        legend: [{ label: 'true effect, honest analysis', color: C3 }, { label: 'no effect, p-hacking researcher', color: C2 }, { label: 'no effect, honest (uniform)', color: MUTED }],
        series: [{ type: 'area', data: H0.pts, color: C3, opacity: 0.2, base: 0 }, { type: 'line', data: H0.pts, color: C3, width: 1.8 }, { type: 'line', data: H1.pts, color: C2, width: 2.4, name: 'p-hacking' }, { type: 'hline', value: 20, color: MUTED, dash: '4 4', width: 1.2 }],
        tooltip: q => `p ≈ ${num(3)(q[0])}` });
      const mx = Math.max(0.3, all.fpr);
      Rp.innerHTML = hbarsHTML('False positive rate (no true effect)', [['honest: 1 outcome, 1 analysis', hon.fpr, C1, pc(hon.fpr)], [`only the best of ${K} outcomes`, oK.fpr, MUTED, pc(oK.fpr)], [`only looking ${L} times`, oL.fpr, MUTED, pc(oL.fpr)], ['only subgroups', oS.fpr, MUTED, pc(oS.fpr)], ['all together (as set)', all.fpr, C2, pc(all.fpr)]], mx);
      const near = all.ps.filter(p => p > 0.04).length / Math.max(1, all.ps.length), smallT = tru.ps.filter(p => p < 0.01).length / Math.max(1, tru.ps.length), smallH = all.ps.filter(p => p < 0.01).length / Math.max(1, all.ps.length);
      f.out.innerHTML = `<span>false positive rate: honest <b>${pc(hon.fpr)}</b>, p-hacking <b>${pc(all.fpr)}</b></span><span>p &lt; 0.01 among the significant: with a true effect <b>${num(0)(100 * smallT)}%</b>, p-hacked <b>${num(0)(100 * smallH)}%</b> (20% if uniform)</span>`;
      explain(f.calc, null, [
        ['The honest researcher carries out a single test, fixed in advance, on the full sample. With a true H₀ the p-value has a uniform distribution, so it will be significant with a chance of 5%, and the significant p-values are spread evenly between 0 and 0.05:', String.raw`P(p \le 0.05 \mid H_0) = 0.05, \qquad \text{simulated: } ${F(hon.fpr, 3)}`],
        [`Reporting the best of several outcomes: with K = ${K} independent outcomes the false positive rate would be 1 − 0.95 to the power K; the correlation of the outcomes (now ${n1(rho)}) decreases this, but does not eliminate it:`, String.raw`1 - 0.95^{${K}} = ${F(1 - 0.95 ** K, 3)} \ (\text{independent case}), \qquad \text{simulated } (\rho = ${F(rho, 1)}): ${F(oK.fpr, 3)}`],
        [`Interim analyses (“optional stopping”): if we look at the data ${L} times, and stop as soon as p < 0.05, every look is a new chance for a false positive. Infinitely many looks would lead to significance with probability 1. With subgroups (women, men, together) the number of tests grows further:`, String.raw`\text{looks: } ${F(oL.fpr, 3)}, \qquad \text{subgroups: } ${F(oS.fpr, 3)}, \qquad \text{together: } ${F(all.fpr, 3)}`],
        [`The distribution of the significant p-values (the p-curve) is revealing. With a true effect (here a difference of 0.3 standard deviations) the very small p-values dominate: ${num(0)(100 * smallT)}% of the significant ones are below 0.01. If there is no effect, the significant p-values are at best spread evenly between 0 and 0.05 (20% would fall into every band of 0.01), and with p-hacking they often even shift towards the threshold (now ${num(0)(100 * near)}% fall into the 0.04–0.05 band). P-curve analysis (Simonsohn, Nelson and Simmons, 2014) infers from the shape of the significant p-values of a literature whether there is a true effect behind them.`, String.raw`P(p \lt 0.01 \mid \text{sign.}): \ ${F(smallT, 3)} \ (\text{true effect}), \quad ${F(smallH, 3)} \ (\text{p-hacking}), \quad 0.2 \ (\text{uniform})`],
      ]);
    }
    upd();
  }

  // ---------- 5. Látszólagos korreláció autokorrelált idősorok között ----------
  function vizSpur(root) {
    const f = frame(root, 'Statistical illusion: correlated but independent time series', 'We generate K AR(1) time series completely independent of each other (for example monthly macro data for four years), and calculate their correlation in pairs. The usual t-test assumes independent observations; with autocorrelated series this does not hold. On the left the distribution of the pairwise correlations from 400 simulations, with the usual 5% critical values; on the right how often we find a “significant” relationship.');
    const go = later(() => upd());
    const sRho = slider(f.ctr, { label: 'autocorrelation ρ', min: 0, max: 0.99, step: 0.01, value: 0.8, format: n2 }, () => go());
    const sN = slider(f.ctr, { label: 'number of observations n', min: 20, max: 240, step: 4, value: 48, format: n0 }, () => go());
    const sK = slider(f.ctr, { label: 'number of time series K', min: 2, max: 15, step: 1, value: 6, format: n0 }, () => go());
    let seed = 1; buttons(f, [['New simulation', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), R = 400;
    function upd() {
      const rho = sRho.value, n = sN.value, K = sK.value, g = rng(61 + seed * 3), rs = [], mx = [];
      const tc = tInv(0.05, n - 2), rc = tc / Math.sqrt(n - 2 + tc * tc), infl = Math.sqrt((1 + rho * rho) / (1 - rho * rho)), rcB = Math.min(0.999, rc * infl);
      let sig = 0, sigB = 0, anyR = 0;
      for (let r = 0; r < R; r++) {
        const S = [];
        for (let k = 0; k < K; k++) { const a = new Float64Array(n); let v = normal(g); for (let t = 0; t < n; t++) { if (t > 0) v = rho * v + Math.sqrt(1 - rho * rho) * normal(g); a[t] = v; } const m = a.reduce((s, x) => s + x, 0) / n; let ss = 0; for (let t = 0; t < n; t++) { a[t] -= m; ss += a[t] * a[t]; } const sd = Math.sqrt(ss); for (let t = 0; t < n; t++) a[t] /= sd; S.push(a); }
        let best = 0, any = false;
        for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) { let c = 0; for (let t = 0; t < n; t++) c += S[i][t] * S[j][t]; rs.push(c); if (Math.abs(c) > rc) { sig++; any = true; } if (Math.abs(c) > rcB) sigB++; if (Math.abs(c) > best) best = Math.abs(c); }
        if (any) anyR++; mx.push(best);
      }
      const P = rs.length, H = hist(rs, -1, 1, 40, P), ref = []; for (let q = 0; q <= 100; q++) { const v = -1 + q / 50; ref.push([v, Math.sqrt(n) * normPdf(v * Math.sqrt(n))]); }
      const ymax = Math.max(H.max, Math.sqrt(n) * normPdf(0)) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 1], label: 'pairwise correlation r', format: fa, ticks: 5 }, y: { domain: [0, ymax], label: 'density', format: () => '' },
        legend: [{ label: 'simulated (independent series)', color: C1 }, { label: 'if the observations are independent', color: C3 }, { label: `±${n2(rc)} critical value`, color: C2 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.35, base: 0 }, { type: 'line', data: H.pts, color: C1, width: 1.4 }, { type: 'line', data: ref, color: C3, width: 2, dash: '6 4', name: 'independent case' }, { type: 'vline', value: rc, color: C2, dash: '4 4', width: 1.4 }, { type: 'vline', value: -rc, color: C2, dash: '4 4', width: 1.4 }],
        tooltip: q => `r = ${n2(q[0])}` });
      Rp.innerHTML = hbarsHTML('Proportion of “significant” pairs (5% t-test)', [['with the usual t-test', sig / P, C2, pc(sig / P)], ['with the Bartlett correction', sigB / P, C3, pc(sigB / P)], ['expected', 0.05, MUTED, '5.0%']], Math.max(0.3, sig / P))
        + hbarsHTML(`At least one “significant” pair out of the ${K * (K - 1) / 2}`, [['with the usual t-test', anyR / R, C2, pc(anyR / R)]], 1)
        + hbarsHTML('The average of the largest |r|', [['simulated', mean(mx), C1, n2(mean(mx))]], 1);
      f.out.innerHTML = `<span>“significant” pairs: <b>${pc(sig / P)}</b> (expected 5%)</span><span>at least one of the ${K * (K - 1) / 2} pairs: <b>${pc(anyR / R)}</b></span>`;
      explain(f.calc, null, [
        ['The usual test of correlation assumes independent, identically distributed observations; then under H₀ r has approximately the distribution N(0, 1/n), and the critical value is:', String.raw`t = \frac{r\sqrt{n - 2}}{\sqrt{1 - r^2}} \sim t_{n-2}, \qquad r_c = \frac{t_c}{\sqrt{n - 2 + t_c^2}} = \frac{${F(tc, 3)}}{\sqrt{${n - 2} + ${F(tc * tc, 3)}}} = ${F(rc, 3)}`],
        ['The correlation of two independent but autocorrelated series scatters much more: the observations are not independent, and the effective sample size is smaller. Bartlett\'s approximation for two AR(1) series (with the same ρ):', String.raw`\mathrm{Var}(r) \approx \frac{1}{n}\cdot\frac{1 + \rho^2}{1 - \rho^2} = \frac{1}{${n}}\cdot ${F(infl * infl, 3)}, \qquad n_{\text{eff}} \approx ${F(n / (infl * infl), 1)}`],
        [`So the usual test finds a “significant” correlation for ${pc(sig / P)} of the pairs instead of 5%, and among the ${K * (K - 1) / 2} pairs of ${K} series with a chance of ${pc(anyR / R)} for at least one. ${n / (infl * infl) < 4 ? 'The Bartlett approximation can no longer be used here: the effective sample size shrinks to a few observations, and the corrected critical value gets close to 1. With such strong autocorrelation a correlation calculated on the levels proves nothing, and the changes have to be examined.' : `The critical value scaled up with the Bartlett correction restores this${sigB / P < 0.03 ? ' (on a small sample it is even slightly too strict, because |r| ≤ 1 makes the tail of the distribution shorter than that of the normal)' : ''}:`}`, String.raw`r_c^{\text{B}} = r_c\sqrt{\frac{1 + \rho^2}{1 - \rho^2}} = ${F(rcB, 3)} \ \Rightarrow\ ${F(sigB / P, 3)}`],
        [rho > 0.95 ? 'As ρ → 1 (random walk) the series wander as if they had a trend, and almost any two series are “correlated”: this is the spurious regression described by Granger and Newbold (1974). In this case the differenced series have to be examined (see the Granger causality chapter).' : 'The larger ρ is, the stronger the illusion; as ρ → 1 (random walk) this is the spurious regression of Granger and Newbold. The usual protection: differencing, or a standard error that takes autocorrelation into account (Newey–West).', String.raw`\rho = ${F(rho, 2)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['oko/phacking'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        alpha: ['α (significance level)', 'For one test the permitted probability of the type I error; with multiple testing the target level of the FWER or the FDR.'],
        beta: ['β (type II error)', 'The probability of not detecting a true effect; 1 − β is the power of the test.'],
        K: ['K (number of tests)', 'The size of the family of hypotheses: how many hypotheses we test together.'],
        pm: ['p₍ₘ₎ (ordered p-value)', 'The p-values ordered by size: p₍₁₎ is the smallest, p₍ₖ₎ the largest.'],
        pk: ['pₖ', 'The p-value of hypothesis k.'],
        m: ['m (rank)', 'The position among the ordered p-values.'],
        fwer: ['FWER', 'Family-wise error rate: P(false rejection of at least one true H₀).'],
        fdr: ['FDR', 'False discovery rate: the expected proportion of false discoveries among all discoveries, E(V / max(R, 1)).'],
        V: ['V (false discoveries)', 'The number of true null hypotheses wrongly rejected.'],
        R: ['R (discoveries)', 'The number of all rejected null hypotheses.'],
        H0: ['H₀ (null hypothesis)', 'The statement tested, typically “there is no effect”.'],
        pi: ['π (proportion of true effects)', 'Behind what percentage of the hypotheses tested there is really an effect (prior probability).'],
        T: ['T (test statistic)', 'The test statistic as a random variable; t_obs. is its observed value.'],
        rho: ['ρ (autocorrelation or correlation)', 'The first-order autocorrelation of the time series; in the formula of regression to the mean the correlation of two measurements.'],
        r: ['r (sample correlation)', 'The sample correlation coefficient of two time series.'],
        rc: ['r_c (critical value)', 'If |r| is larger than this, the usual test calls the correlation significant at 5%.'],
        tc: ['t_c', 'The two-sided 5% critical value of the t-distribution with n − 2 degrees of freedom.'],
        n: ['n (number of observations)', 'The length of the time series.'],
        neff: ['n_eff (effective sample size)', 'This many independent observations would give a correlation with the same scatter as the autocorrelated series.'],
        Y: ['Y₁, Y₂ (two measurements)', 'Two noisy measurements of the same quantity (for example the return of a fund in two consecutive years).'],
        mu: ['μ (population mean)', 'The mean of the measured quantity; the second measurement is expected to be closer to this.'],
        zc: ['critical z-value', 'The quantile of the standard normal distribution: |z| above this is significant.'],
        sid: ['Šidák threshold', 'With independent tests the individual level with which the FWER is exactly α: 1 − (1 − α)^(1/K).'],
        N: ['N (number of fund managers)', 'We choose the best afterwards out of this many fund managers.'],
      },
      symbols: [
        [String.raw`z_\{1-\\alpha/\(2K\)\}|z_\{1-\\alpha/2\}`, 'zc'], [String.raw`\\alpha_\{\\text\{Šidák\}\}`, 'sid'], [String.raw`\\alpha(?![A-Za-z])`, 'alpha'], [String.raw`\\beta(?![A-Za-z])`, 'beta'],
        [String.raw`p_\{\(m\)\}|p_\{\([0-9K]\)\}`, 'pm'], [String.raw`(?<![A-Za-z\\])p_k`, 'pk'], [String.raw`\\text\{FWER\}`, 'fwer'], [String.raw`\\text\{FDR\}`, 'fdr'], [String.raw`(?<![A-Za-z\\])H_0`, 'H0'],
        [String.raw`(?<![A-Za-z\\{_^])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_^(])m(?![A-Za-z_)])`, 'm'], [String.raw`(?<![A-Za-z\\{_^])V(?![A-Za-z_])`, 'V'], [String.raw`(?<=\()R(?=, 1\))|(?<=\max\()R`, 'R'], [String.raw`\\pi(?![A-Za-z])`, 'pi'],
        [String.raw`(?<![A-Za-z\\{_^])T(?![A-Za-z_])`, 'T'], [String.raw`\\rho(?![A-Za-z])`, 'rho'], [String.raw`(?<![A-Za-z\\])r_c(?:\^\{\\text\{B\}\})?`, 'rc'], [String.raw`(?<![A-Za-z\\])t_c`, 'tc'], [String.raw`(?<![A-Za-z\\{_^])r(?![A-Za-z_^])`, 'r'],
        [String.raw`n_\{\\text\{eff\}\}`, 'neff'], [String.raw`(?<![A-Za-z\\{_^])n(?![A-Za-z_{])`, 'n'], [String.raw`(?<![A-Za-z\\])Y_[12]`, 'Y'], [String.raw`\\mu(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{_^])N(?![A-Za-z_])`, 'N'],
      ],
      terms: [
        ['p-value', 'p-value', 'P(a test statistic at least as extreme as the one observed | H₀). Not the probability that H₀ is true.'],
        ['type I error', 'Type I error', 'False positive: rejecting a true H₀; its probability for one test is α.'],
        ['type II error', 'Type II error', 'False negative: not rejecting a false H₀; its probability is β.'],
        ['multiple', 'Multiple hypothesis testing', 'Testing several hypotheses on the same data or in the same research; the chance of false positives grows with the number of tests.'],
        ['FWER', 'FWER (family-wise error rate)', 'P(false rejection of at least one true H₀ in the family).'],
        ['Bonferroni', 'Bonferroni correction', 'Every test at the level α/K; FWER ≤ α with any dependence.'],
        ['Holm', 'Holm method', 'Stepwise FWER control: the threshold of the ordered p-values is α/(K − m + 1); more powerful than Bonferroni.'],
        ['Benjamini–Hochberg', 'Benjamini–Hochberg method', 'FDR control: we reject up to the largest m for which p₍ₘ₎ ≤ mα/K.'],
        ['Šidák', 'Šidák correction', 'The exact threshold for independent tests: 1 − (1 − α)^(1/K).'],
        ['false discover', 'False discovery', 'The rejection of a true null hypothesis; FDR: the expected proportion of these among the discoveries.'],
        ['p-hacking', 'p-hacking', 'Shaping the analysis until a significant result comes out, and reporting only this.'],
        ['forking paths', 'The garden of forking paths', 'Gelman and Loken: decisions of the analysis made knowing the data mean hidden multiple testing, even without deliberate cheating.'],
        ['HARKing', 'HARKing', 'Hypothesising After the Results are Known: formulating the hypothesis knowing the result.'],
        ['optional stopping', 'Optional stopping', 'Stopping the collection of data as soon as p < 0.05; it increases the false positive rate.'],
        ['publication bias', 'Publication bias', 'Significant results are published with a larger chance; the published effects are therefore overestimated.'],
        ['pre-registration', 'Pre-registration', 'Fixing the hypotheses and the plan of the analysis before getting to know the data.'],
        ['replication', 'Replication', 'Repeating a result on a new sample; an effect created by chance typically disappears then.'],
        ['p-curve', 'p-curve', 'The distribution of the significant p-values; with p-hacking they pile up below 0.05, with a true effect the small ones are frequent.'],
        ['spurious correlation', 'Spurious correlation', 'A large sample correlation between independent but autocorrelated (trending) time series.'],
        ['spurious regression', 'Spurious regression', 'Granger–Newbold (1974): the regression of two independent random walks is often significant, with a high R².'],
        ['regression to the mean', 'Regression to the mean', 'With a noisy measurement an extreme first value is followed on average by a second one closer to the mean.'],
        ['survivorship bias', 'Survivorship bias', 'Examining only the units that exist today; because those that ceased to exist are left out, the performance looks too good.'],
        ['Bartlett', 'Bartlett correction', 'The variance of the correlation of autocorrelated series: (1/n)·Σ ρₓ(k)ρᵧ(k); for AR(1) (1 + ρ²)/(1 − ρ²)/n.'],
        ['Newey–West', 'Newey–West standard error', 'A heteroscedasticity- and autocorrelation-robust standard error for time series.'],
        ['Boole\'s inequality', 'Boole\'s inequality', 'The probability of the union of events is at most the sum of the probabilities.'],
        ['Monte Carlo', 'Monte Carlo simulation', 'Examining the properties of a procedure on many samples generated from a known model.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizFWER(c.querySelector('#viz-fwer')); vizFund(c.querySelector('#viz-fund')); vizHolm(c.querySelector('#viz-holm')); vizHack(c.querySelector('#viz-hack')); vizSpur(c.querySelector('#viz-spur'));
      wireJumps(c);
    },
  };
})();
