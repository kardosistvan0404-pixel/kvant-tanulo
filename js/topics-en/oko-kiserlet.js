/* English version of js/topics/oko-kiserlet.js. Same sections, ids and calculations as the Hungarian original. */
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
  const DEALS = {
    exp: { w: 960, h: 330, aria: 'The course of a randomised experiment', minScale: 0.6,
      nodes: { K: party(120, 70, 'Researcher / bank', 'pre-registered plan', 'me', 200), P: party(120, 250, 'Subjects (n)', 'applicants or customers', 'bank', 200),
        R: party(430, 160, 'Randomisation', 'in proportion p, by stratum', 'ccp', 190), T: party(760, 70, 'Treated group', 'pn subjects: get the treatment', 'cp', 230), C: party(760, 250, 'Control group', '(1 − p)n subjects: do not get it', 'mkt', 230) },
      edges: [{ from: 'K', to: 'R', label: 'sample size, proportion, strata', color: 'c2', at: 0.38 }, { from: 'P', to: 'R', label: 'measuring the covariates', color: 'muted', dash: '3 3', at: 0.38 },
        { from: 'R', to: 'T', label: 'x = 1', color: 'c1' }, { from: 'R', to: 'C', label: 'x = 0', color: 'c4' }, { from: 'T', to: 'C', label: 'spillover?', color: 'muted', dash: '5 4' }],
      caption: 'The participants of a randomised experiment. The researcher fixes the plan in advance (what is measured, how many subjects are included, in what proportion they are assigned) and measures the covariates of the subjects before the randomisation; then the randomisation decides who gets into the treated and who into the control group. The dashed arrow marks what the plan has to exclude or measure: that the treatment spreads to the control group too.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Econometrics · Chapter 2</p>
  <h1>Design of experiments: how many subjects are needed, how should we randomise, and what can spoil it?</h1>
  <p class="hero-lead">According to the previous chapter random assignment is the clearest way to a causal effect. A good experiment, however, does not consist only of a lottery: we have to decide in advance how many subjects to include, in what proportion they should get the treatment, how to check that the randomisation succeeded, and what to do if the treatment spreads to the control group, if subjects drop out, or if the observation itself changes their behaviour.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{n = \frac{\sigma^2\big(z_{1-\alpha/2} + z_{1-\beta}\big)^2}{p(1 - p)\,\Delta^2}} \qquad \htmlClass{c-prem}{\frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the total number of subjects needed to detect the effect Δ</span><span><i class="c-prem-bg"></i>the optimal ratio of treated and control subjects if the costs and the standard deviations differ</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-power"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 40 56, 50 10, 112 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 18 H112" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>1. Sample size</b><span>power, significance, effect size</span></a></li>
    <li><a href="#c-arany"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="34" height="40" fill="var(--hero-accent)"/><rect x="50" y="30" width="60" height="24" fill="currentColor" opacity=".45"/></svg><b>2. Treatment proportion</b><span>optimal proportion and stratification</span></a></li>
    <li><a href="#c-balance"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 10 V54 M20 24 H100" stroke="currentColor" stroke-width="2" opacity=".7"/><circle cx="24" cy="38" r="12" fill="var(--hero-accent)"/><circle cx="96" cy="38" r="12" fill="currentColor" opacity=".5"/></svg><b>3. Covariate balance</b><span>did the randomisation succeed?</span></a></li>
    <li><a href="#c-spillover"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="34" cy="32" r="14" fill="var(--hero-accent)"/><circle cx="34" cy="32" r="24" fill="none" stroke="var(--hero-accent)" stroke-dasharray="3 4" opacity=".7"/><circle cx="92" cy="32" r="14" fill="currentColor" opacity=".5"/><path d="M58 32 H76" stroke="currentColor" stroke-width="2"/></svg><b>4. Spillover, missing data</b><span>the pitfalls of the experiment</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-menet">The course of the experiment</a><a href="#c-power">Sample size</a><a href="#c-arany">Treatment proportion, stratification</a><a href="#c-balance">Covariate balance</a><a href="#c-spillover">Spillover</a><a href="#c-hiany">Missing data</a><a href="#c-hatasok">Hawthorne, placebo, John Henry</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The model of potential outcomes and the concepts of ATE and ATET are in the <a href="#/oko/kauzalitas">Causal analysis</a> chapter; the problem of many parallel tests (why one of 20 variables will be “significant”) continues in the <a href="#/oko/phacking">p-hacking</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Experiment</b><i>also: randomised controlled trial</i><p>A study in which the researcher (or the company, the authority) decides who gets the treatment, and does this randomly. Its kinds: laboratory experiment (in an artificial environment, for example a decision game), field experiment (in a real environment, for example on the real customers of a bank), and the A/B test established at online companies, in which two versions of the website (A and B) are shown to the visitors at random.</p></div>
  <div><b>Treated and control group</b><i>who gets it and who does not</i><p>The treated group gets the intervention ($x = 1$), the control group does not ($x = 0$); the control group shows what would have happened to the treated without treatment. The proportion of the treated is denoted by p, the group sizes by $n_1 = pn$ and $n_0 = (1 - p)n$.</p></div>
  <div><b>Hypothesis test at the end of the experiment</b><i>H₀: there is no effect</i><p>After the experiment we test whether the averages of the two groups differ. The null hypothesis (H₀) is that the effect is zero; if the data contradict this strongly, we reject it. We can make two errors: we reject H₀ although it is true (type I error, false positive), or we do not reject it although it is false (type II error, false negative).</p></div>
  <div><b>Significance level</b><i>α</i><p>The permitted probability of the type I error: if there is no effect, we say with a chance of at most α that there is one all the same. The usual choice is 5% or 1%. Because the test is two-sided the critical value is $z_{1-\alpha/2}$, for 5% it is 1.96.</p></div>
  <div><b>Statistical power</b><i>1 − β</i><p>The probability that the experiment does detect (rejects H₀ for) an effect of size Δ that really exists. β is the probability of the type II error. The usual target is 80% or 90%; the corresponding $z_{1-\beta}$ is 0.84 and 1.28 respectively.</p></div>
  <div><b>Minimum detectable effect</b><i>Δ, our own decision</i><p>The smallest effect that we still want to find with the experiment. It is not the true effect (we do not know that) but our decision: what size of effect would have a business or policy significance. A smaller Δ needs more subjects.</p></div>
  <div><b>Standard error</b><i>SE</i><p>The standard deviation of the estimate: how much the estimated effect would fluctuate if we repeated the experiment many times with new subjects. For the difference of two group averages $\mathrm{SE} = \sqrt{\sigma_1^2/n_1 + \sigma_0^2/n_0}$. Planning the sample size and the proportion is the minimisation of this.</p></div>
  <div><b>Covariate</b><i>measured before the treatment</i><p>A characteristic of the subject measured before the treatment (age, income, length of customer relationship, earlier outcome). The treatment cannot affect it, because we measured it before; so it can be used for checking the randomisation (covariate balance) and for stratification.</p></div>
  <div><b>Stratification, blocking</b><i>randomising within groups</i><p>We divide the subjects into groups (strata, blocks) by an important covariate, and randomise separately within every stratum. In this way the two groups will certainly be similar in that variable, and the estimate of the effect is more accurate too.</p></div>
  <div><b>Compliance, intent-to-treat (ITT)</b><i>the effect of the offer</i><p>Compliance: whether the subject really gets what the randomisation assigned (whether those assigned to the training attend it). If not everybody complies, comparing the groups according to the randomisation measures the intent-to-treat effect (AITTE): what the offer of the treatment is worth.</p></div>
  <div><b>Spillover</b><i>also: extraneous effect</i><p>The treatment affects other subjects too, not only the treated one: a vaccination also protects the surroundings, participants tell their neighbours what they learnt at a training. It violates the SUTVA assumption of the previous chapter, because the outcome of the subject depends on the treatment of others too.</p></div>
  <div><b>Cluster, cluster randomisation</b><i>randomising whole groups</i><p>A cluster is a natural group of subjects (village, bank branch, school class). In cluster randomisation we assign whole clusters to treatment. The intra-cluster correlation (ICC, denoted by ρ) measures what part of the variance of the outcome comes from the differences between the clusters.</p></div>
  <div><b>Attrition, missing data</b><i>subjects we lose</i><p>We cannot measure the outcome of some subjects: they moved, did not answer the questionnaire, or left the programme. The types of missingness: completely random (MCAR: related to nothing), random conditional on the observed variables (MAR), and not random (MNAR: the outcome itself influences whether it is missing).</p></div>
  <div><b>Experimental effects</b><i>Hawthorne, placebo, John Henry</i><p>Changes of behaviour caused not by the treatment but by the awareness of taking part in the experiment. Placebo: the treated know that they get treatment; John Henry: the controls know that they do not; Hawthorne: everybody knows that they are being observed.</p></div>
</div>

<h3>A little history</h3>
<p>The methodology of the randomised experiment was founded by Ronald Fisher in the book “The Design of Experiments” (1935). Its famous example is a lady who claimed to be able to tell whether the tea or the milk had been poured into the cup first. Fisher prepared eight cups (four one way, four the other), in random order, and showed that the randomisation makes it possible to calculate how likely the lady's result is by mere guessing. A year earlier (1934) Jerzy Neyman described how the size of a stratified sample has to be divided between the strata: this is the Neyman allocation, the optimal stratification rule of the chapter.</p>
<p>The “Hawthorne effect” got its name from the studies carried out between 1924 and 1932 in the Hawthorne works of Western Electric near Chicago, where the performance of the workers was said to improve after every change of the lighting (even after dimming it); the expression was coined by Henry Landsberger in 1958. The “John Henry effect” is connected with the name of Gary Saretsky (1972): according to the legend the railway worker John Henry competed with the steam hammer to prove himself the better. Planning statistical power was made a routine in the social sciences by Jacob Cohen (1988). In economics field experiments spread after the turn of the millennium: Abhijit Banerjee, Esther Duflo and Michael Kremer received the Nobel Memorial Prize in Economics in 2019 for the experimental study of interventions against poverty; randomisation by village (cluster) and the measurement of spillovers are known from their works. Online companies run several thousand A/B tests a year today. The chapter follows Chapter 20 of the Békés–Kézdi textbook and the syllabus of the course.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>An experiment has to be planned from its end</strong><p>First it has to be decided how large an effect we want to detect and with what certainty, and the sample size follows from this. An experiment that is too small gives the result “no effect” with a large probability even if there is an effect, and this is a waste of money and time.</p></div>
  <div class="tile t2"><strong>50–50% is only the basic case</strong><p>With equal costs and standard deviations the half-and-half proportion is the most accurate. If the treatment is expensive, or the outcome of the treated is more scattered, the optimum shifts; the same logic also divides the sample between the strata.</p></div>
  <div class="tile t3"><strong>Randomisation is only the beginning</strong><p>Random assignment is worth something if the groups remain comparable until the end of the experiment. Spillover, attrition and the “I am observed, so I behave differently” effects all spoil this, and we have to prepare for them at the planning stage.</p></div>
</div>

<h3>The assumptions of the experimental estimate, and why they are needed</h3>
<div class="assume">
<p><b>1. The assignment is really random, and nobody can influence it.</b> If the administrator can decide whom to put into the treated group (for example the “promising” customers), selection bias returns. So we randomise with a computer random number generator, according to a rule fixed in advance, and document the assignment.</p>
<p><b>2. There is no spillover: the outcome of a subject depends only on its own treatment.</b> If the treatment affects the controls too, the control group does not show what would have happened without treatment, and the estimated difference deviates from the true effect. Where spillover is likely, the design has to exclude it (cluster randomisation) or make it measurable (two-stage design).</p>
<p><b>3. Compliance is complete, or if not, we estimate the intent-to-treat effect.</b> If not everybody gets what they were assigned to, comparing those actually treated and untreated no longer compares random groups, because compliance is a voluntary decision. Comparing the groups according to the randomisation is unbiased even then, but it measures the effect of offering the treatment.</p>
<p><b>4. The outcome can be measured for every subject, or the missingness is independent of the potential outcomes.</b> If the missing subjects are different (for example those drop out of the control group who are doing worse), the remaining groups are no longer random subsets, and the estimate is biased. We check this by examining the rate and the composition of the missingness.</p>
<p><b>5. Taking part in the experiment does not in itself change behaviour.</b> If the treated are better because they know they get treatment, or the controls because they want to prove themselves, the difference is not the effect of the intervention. This can be reduced with blinding (the subjects do not know which group they are in) and with a placebo treatment.</p>
<p><b>6. The assumptions of the sample size calculation (normality, known standard deviation) hold approximately.</b> The formula is based on the central limit theorem: with sufficiently large groups the difference of the group averages is approximately normal. We estimate the standard deviation from earlier data or a smaller pilot study; if we underestimate it, the experiment will be weaker than planned.</p>
</div>
</section>

<section class="sec" id="c-menet">
<h2><span class="num">1</span>How does an experiment proceed?</h2>
<p>The topics of the chapter follow the steps of an experiment. The diagram shows the participants, the list of steps the actual course; at every step we indicate which section deals with it.</p>
<div class="deal" data-deal="exp"></div>
<h3>The steps of a randomised experiment</h3>
<ol class="steps">
  <li><span class="who">Researcher</span><b>Fixing the question and the outcome.</b> We define exactly the intervention (what the treated group gets and what the control), the outcome (what, when and how we measure), and the size of effect that already matters. A bank asks, for example: does a new app function increase monthly card spending, and it considers an increase of HUF 5 thousand worthwhile.</li>
  <li><span class="who">Researcher</span><b>Sample size and treatment proportion.</b> With the standard deviation estimated from earlier data, the chosen α and power we calculate the number of subjects needed (section 2), and on the basis of the costs and standard deviations the optimal treatment proportion and the allocation by stratum (section 3).</li>
  <li><span class="who">Researcher</span><b>Pre-registration.</b> We record the plan (hypotheses, outcomes, method of analysis) publicly or internally before the experiment. This prevents us from choosing the outcome that “comes out best” afterwards, knowing the results; the p-hacking chapter is about this.</li>
  <li><span class="who">Subjects</span><b>Recruitment and measuring the covariates.</b> The subjects consent to taking part (if necessary), and we measure their covariates before the randomisation: we will check the randomisation with these and stratify by them.</li>
  <li><span class="who">Randomisation</span><b>Random assignment.</b> We randomise by stratum (block), with computer random numbers; if spillover is expected, we randomise whole clusters (villages, branches) (section 5).</li>
  <li><span class="who">Researcher</span><b>Checking the covariate balance.</b> We compare the averages of the covariates of the two groups. A few “significant” differences are natural with many variables; many or large differences point to an error of the randomisation (section 4).</li>
  <li><span class="who">Treated group</span><b>Carrying out the intervention.</b> The treated group gets the treatment, the control does not (or gets a placebo). We record who actually received it (compliance), and if possible the participants do not know which group they are in (sections 6 and 7).</li>
  <li><span class="who">Researcher</span><b>Measuring the outcome, dealing with missing data.</b> We measure the outcome, look at the rate of missingness in the two groups, and if it is considerable, calculate bounds (section 6).</li>
  <li><span class="who">Researcher</span><b>Analysis according to the plan fixed in advance.</b> We compare the averages of the groups according to the randomisation (if necessary with clustered standard errors, see the Panel data chapter); including covariates in the regression can improve accuracy, but it must not change the estimate substantially.</li>
</ol>
</section>

<section class="sec" id="c-power">
<h2><span class="num">2</span>The sample size needed</h2>
<p>At the end of the experiment we estimate the effect with the difference of the averages of the two groups, and decide with a t-test whether it differs from zero. The estimate fluctuates: if we carried out the experiment again with other subjects, we would get a slightly different difference. The sample size calculation (power calculation) tells how many subjects are needed for a true effect of size Δ to be detected with a sufficiently large chance.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The standard error of the effect estimate</span>$$\mathrm{SE} = \sqrt{\frac{\sigma^2}{pn} + \frac{\sigma^2}{(1 - p)n}} = \frac{\sigma}{\sqrt{np(1 - p)}}$$<p>Assuming the same standard deviation σ in both groups; pn is the number of the treated, (1 − p)n that of the controls.</p></div>
  <div class="fcard"><span class="flabel">The total number of subjects needed</span>$$n = \frac{\sigma^2\big(z_{1-\alpha/2} + z_{1-\beta}\big)^2}{p(1 - p)\Delta^2}$$<p>With p = 0.5, α = 5% and 80% power this is $n = 4\sigma^2(1.96 + 0.84)^2/\Delta^2 \approx 31.4\,\sigma^2/\Delta^2$.</p></div>
  <div class="fcard"><span class="flabel">For a binary outcome</span>$$\sigma^2 = \bar r(1 - \bar r)$$<p>If the outcome is 0 or 1 (did they buy, do they have a job), the variance can be calculated from $\bar r$, the average of the expected proportions of the two groups. For a rare event (small $\bar r$) very many subjects are needed.</p></div>
</div>
<p>It can be read from the formula which parameters increase the sample needed: a smaller effect to be detected (quadratically: four times as many subjects for half the effect), a larger standard deviation (also quadratically), a stricter significance level, a larger required power, and a treatment proportion different from 50%. On the chart you can look at each separately.</p>
<details class="derive"><summary>Derivation: where does the sample size formula come from?</summary>
<p><b>1. The test.</b> The estimated effect is $\hat\tau = \bar y_1 - \bar y_0$, the t-statistic $\hat\tau/\mathrm{SE}$. For a large sample this is approximately normal; with a two-sided test we reject H₀ if $|\hat\tau| \gt z_{1-\alpha/2}\,\mathrm{SE}$.</p>
<p><b>2. The power.</b> If the true effect is Δ, then $\hat\tau \sim N(\Delta, \mathrm{SE}^2)$. The probability of rejection (leaving out the negligible term of the other side) is $P(\hat\tau \gt z_{1-\alpha/2}\mathrm{SE}) = \Phi\big(\Delta/\mathrm{SE} - z_{1-\alpha/2}\big)$.</p>
<p><b>3. The power condition.</b> We want this to be at least $1 - \beta$: $\Delta/\mathrm{SE} - z_{1-\alpha/2} \ge z_{1-\beta}$, that is, $\Delta \ge (z_{1-\alpha/2} + z_{1-\beta})\,\mathrm{SE}$.</p>
<p><b>4. Expressing n.</b> Inserting $\mathrm{SE} = \sigma/\sqrt{np(1 - p)}$ and squaring, $np(1 - p)\Delta^2 \ge \sigma^2(z_{1-\alpha/2} + z_{1-\beta})^2$, from which the formula follows. Since n is a whole number, we round up.</p>
<p><b>5. The reverse question.</b> If n is given (for example because of the budget), from the same relation the minimum detectable effect is: $\Delta_{\min} = (z_{1-\alpha/2} + z_{1-\beta})\,\sigma/\sqrt{np(1 - p)}$. This is a useful check in practice: if $\Delta_{\min}$ is unrealistically large, the experiment is not worth starting.</p>
</details>
<div class="viz" id="viz-power"></div>
</section>

<section class="sec" id="c-arany">
<h2><span class="num">3</span>Optimal treatment proportion and optimal stratification</h2>
<p>According to the basic textbook case the half-and-half proportion gives the most accurate estimate: if we increase one group at the expense of the other, one average becomes more accurate and the other less, and overall the variance of the difference grows. This is true if a treated and a control subject cost the same, and the standard deviation of the outcome is the same in the two groups. In reality neither is necessary: personal financial advice is much more expensive than observing a control subject, and the treatment can also increase the standard deviation of the outcome (if it helps some a lot and others not at all).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The problem</span>$$\frac{\sigma_1^2}{n_1} + \frac{\sigma_0^2}{n_0} \to \min \quad \text{f.h.}\quad c_1n_1 + c_0n_0 = B$$<p>We minimise the variance of the effect estimate from a given budget B.</p></div>
  <div class="fcard"><span class="flabel">The optimal ratio</span>$$\frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}}$$<p>We take more from the group with the larger standard deviation and fewer from the more expensive one; the cost acts through its square root.</p></div>
  <div class="fcard"><span class="flabel">Special case</span>$$c_1 = c_0,\ \sigma_1 = \sigma_0 \ \Rightarrow\ p^* = 0.5$$<p>If the treatment is four times as expensive but the standard deviations are equal, $n_1/n_0 = 1/2$, that is, the proportion of the treated is 1/3.</p></div>
</div>
<details class="derive"><summary>Derivation with the Lagrange method</summary>
<p><b>1. The Lagrangian.</b> $L = \sigma_1^2/n_1 + \sigma_0^2/n_0 + \lambda(c_1n_1 + c_0n_0 - B)$.</p>
<p><b>2. First-order conditions.</b> $\partial L/\partial n_1 = -\sigma_1^2/n_1^2 + \lambda c_1 = 0$ and $\partial L/\partial n_0 = -\sigma_0^2/n_0^2 + \lambda c_0 = 0$, so $n_1 = \sigma_1/\sqrt{\lambda c_1}$ and $n_0 = \sigma_0/\sqrt{\lambda c_0}$.</p>
<p><b>3. The ratio.</b> $n_1/n_0 = (\sigma_1/\sigma_0)\sqrt{c_0/c_1}$; λ cancels. We get the group sizes from the budget constraint.</p>
<p><b>4. Without a cost constraint.</b> If not the budget but the total number is given ($n_1 + n_0 = n$, that is, $c_1 = c_0$), the ratio is $\sigma_1/\sigma_0$: the size of each group is proportional to its standard deviation.</p>
</details>
<div class="viz" id="viz-alloc"></div>

<h3>The generalisation: optimal stratification</h3>
<p>The same idea applies to stratified sampling. If the population consists of strata (segments) with weights $W_h$, and the standard deviation of the outcome in each stratum is $\sigma_h$, then the estimate of the total average is the most accurate if we take a sample from every stratum in proportion to its weight and its standard deviation. This is the Neyman allocation. The optimal ratio between the treated and the control group is a special case of this, where the two “strata” are the two groups.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Stratified estimate</span>$$\bar y_{\text{str}} = \sum_h W_h\bar y_h, \quad \mathrm{Var} = \sum_h\frac{W_h^2\sigma_h^2}{n_h}$$<p>The difference of the averages between the strata does not enter the variance, so stratification with proportional allocation is always at least as good as a simple random sample.</p></div>
  <div class="fcard"><span class="flabel">Neyman allocation</span>$$n_h = n\,\frac{W_h\sigma_h}{\sum_k W_k\sigma_k}$$<p>We take more from the large and heterogeneous strata. With costs: $n_h \propto W_h\sigma_h/\sqrt{c_h}$.</p></div>
  <div class="fcard"><span class="flabel">Proportional allocation</span>$$n_h = W_h\,n$$<p>It is optimal if the standard deviations of the strata are the same. Simple and robust if we do not know the standard deviations in advance.</p></div>
</div>
<p>In an experiment stratification has a double benefit: randomising separately within the strata, the composition of the groups is guaranteed to agree in the stratifying variable, and the scatter between the strata drops out of the variance of the estimate. The exam question of the course asks for the pair “optimal treatment proportion and its generalisation: optimal stratification”; the two formulas are two forms of the same Lagrange problem.</p>
<div class="viz" id="viz-strat"></div>
</section>

<section class="sec" id="c-balance">
<h2><span class="num">4</span>Covariate balance: did the randomisation succeed?</h2>
<p>Random assignment makes the two groups alike only in expected value; in a particular randomisation the groups can differ by chance. So after the randomisation we compare the averages of the covariates in the two groups. This is checking the covariate balance, and the first table of experimental papers is almost always this.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Test by test</span>$$t_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{s_{k,1}^2/n_1 + s_{k,0}^2/n_0}}$$<p>A two-sample t-test for every covariate. With a successful randomisation H₀ is true, so the p-values have a uniform distribution.</p></div>
  <div class="fcard"><span class="flabel">With many variables</span>$$P(\ge 1\ \text{significant}) = 1 - 0.95^{K}$$<p>With 20 independent variables we find at least one difference significant at 5% with a chance of 64%, even if the randomisation was perfect.</p></div>
  <div class="fcard"><span class="flabel">Standardised difference</span>$$d_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{(s_{k,1}^2 + s_{k,0}^2)/2}}$$<p>A measure of size independent of the sample size; if |d| &lt; 0.1, we regard the difference as negligible.</p></div>
</div>
<p>What should we do if there is a large difference in an important variable? If we are still before the treatment, we can randomise again (this has to be done according to a rule fixed in advance). If it is too late, we include the variable in the regression as a control: with experimental data this causes no bias, it only takes out the effect of the random difference. The best prevention is stratified (blocked) randomisation: we form pairs or blocks by the most important variables, and randomise within them.</p>
<h3>If not everybody gets what they were assigned to: compliance and ITT</h3>
<p>In a field experiment it is frequent that some of those assigned to treatment do not take it up (do not come to the training), or some of the controls get it after all. Two kinds of grouping are then possible: by the randomisation (z) and by the treatment actually received (x). Only the first is random.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Intent-to-treat effect (AITTE)</span>$$\text{AITTE} = E(y \mid z = 1) - E(y \mid z = 0)$$<p>The effect of offering the treatment. With random assignment it can be estimated without bias, and for policy this is often the relevant one, because in a future programme not everybody will take it up either.</p></div>
  <div class="fcard"><span class="flabel">Local average treatment effect (LATE)</span>$$\text{LATE} = \frac{E(y \mid z = 1) - E(y \mid z = 0)}{E(x \mid z = 1) - E(x \mid z = 0)}$$<p>The effect on those who received treatment because of the randomisation (compliers). If 60% of those assigned attend, and none of the controls, the LATE is 1/0.6 times the AITTE.</p></div>
  <div class="fcard"><span class="flabel">What we must not do</span>$$E(y \mid x = 1) - E(y \mid x = 0)$$<p>Comparing those actually treated and untreated: compliance is a voluntary decision, so this contains selection bias again.</p></div>
</div>
<div class="viz" id="viz-balance"></div>
</section>

<section class="sec" id="c-spillover">
<h2><span class="num">5</span>Spillover and its kinds</h2>
<p>There is spillover (also called an extraneous effect) if the treatment affects not only the treated subject. The outcome of a subject then also depends on who around it received treatment, and the potential outcome “without treatment” is no longer unambiguous. Its kinds:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Positive spillover</span><p>The treatment is useful to the untreated too. Vaccination: the vaccinated do not infect others, so their surroundings are better protected too. Financial literacy training: the participants tell their neighbours what they learnt. The total effect is larger than the sum of the individual effects on the treated, but the control group does better than without the experiment, so we underestimate the effect.</p></div>
  <div class="fcard"><span class="flabel">Negative spillover</span><p>The treatment works at the expense of the untreated. If a job search programme makes the participants better applicants, they take the same jobs away from the controls. The control group does worse than without the experiment, so we overestimate the effect, and the effect of a full introduction will be smaller.</p></div>
  <div class="fcard"><span class="flabel">Market (general equilibrium) spillover</span><p>If the treatment reaches sufficiently many subjects, prices, wages or interest rates change too. A small-sample microcredit experiment does not show what happens if everybody in a whole region gets access to credit. This concerns external validity.</p></div>
</div>
<p>Spillover can be handled with the design. If the treatment typically spreads within a community (village, workplace, the customers of a bank branch), we randomise not individuals but whole clusters: in this way the controls are in other clusters, where the treatment does not reach. If we are interested in the size of the spillover too, we use a two-stage design: first we randomise the clusters into treated and pure control clusters, and then also the individuals within the treated clusters. The price of cluster randomisation is lower accuracy, because the outcomes of those belonging to one cluster are correlated; this is measured by the clustered standard error (Panel data chapter) and the design effect (DEFF).</p>
<div class="fcard"><span class="flabel">Design effect</span>$$\text{DEFF} = 1 + (m - 1)\rho, \qquad n_{\text{eff}} = \frac{n}{\text{DEFF}}$$<p>m is the cluster size, ρ the intra-cluster correlation (ICC). With clusters of 20 already ρ = 0.1 nearly triples the variance: 800 subjects are worth about 276 independent observations.</p></div>
<div class="viz" id="viz-spill"></div>
</section>

<section class="sec" id="c-hiany">
<h2><span class="num">6</span>Missing data</h2>
<p>The outcome often cannot be measured for every subject. There are two main reasons for this: errors of data collection (they do not answer the questionnaire, move, contact is lost), and fundamental reasons, when the outcome exists only under a certain condition (the time spent in the new job can be measured only for those who found one). The subjects with a missing outcome do not get into the averages and the regression, so if they are systematically different, the remaining groups are no longer the comparable groups created by the randomisation.</p>
<table class="t"><thead><tr><th>Type</th><th>Mit jelent</th><th>Consequence</th></tr></thead><tbody>
<tr><td><b>MCAR</b> (missing completely at random)</td><td>Missingness is related to nothing: neither to the treatment, nor to the covariates, nor to the outcome.</td><td>The observed cases are a random subsample; the estimate is unbiased, only less accurate.</td></tr>
<tr><td><b>MAR</b> (missing at random, conditionally)</td><td>Missingness is related to the observed covariates, but with those fixed no longer to the outcome.</td><td>Controlling for the covariates (with weighting, regression) the bias can be eliminated.</td></tr>
<tr><td><b>MNAR</b> (missing not at random)</td><td>The (unobserved) outcome itself influences whether it is missing: for example the unsuccessful do not answer.</td><td>The effect calculated from the observed cases is biased; only bounds or strong model assumptions help.</td></tr>
</tbody></table>
<p>The procedure suggested by the textbook consists of three steps. First let us look at the size of the missingness: below 10%, if there is no sign of systematic missingness, we can restrict ourselves to the observed cases. Second, let us examine whether the subjects with a missing outcome resemble the others in their covariates (in the same way as with covariate balance), and whether the rate of missingness is the same in the two groups: a different rate does not prove, but strongly suggests, that missingness is related to the treatment. Third, let us understand the cause of the missingness, and think through the direction of the bias from this; if necessary, let us give a lower and an upper bound for the effect, with extreme assumptions about the missing values (Manski bounds), or by “trimming” the group with less attrition (Lee bounds).</p>
<div class="viz" id="viz-missing"></div>
</section>

<section class="sec" id="c-hatasok">
<h2><span class="num">7</span>Hawthorne, placebo and John Henry effects</h2>
<p>The experiment itself is an intervention too: the subjects know (or suspect) that they are taking part in an experiment, and this can change their behaviour. The difference of the two groups then does not measure the effect of the treatment examined. The three classical effects differ in whom they concern:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Placebo effect · concerns the treated</span><p><b>What happens:</b> the mere awareness of receiving treatment improves their outcome (or the outcome they report): medical attention, taking a pill, or in a company the feeling of the attention of the management.</p><p><b>Bias:</b> we overestimate the effect.</p><p><b>Defence:</b> a placebo treatment for the control group (a pill without an active ingredient, an “empty” training), and blinding: the subjects do not know which group they are in.</p></div>
  <div class="fcard"><span class="flabel">John Henry effect · concerns the controls</span><p><b>What happens:</b> the members of the control group know that they have been left out, and want to prove themselves: they work more than they would without the experiment. Its opposite is demoralisation: those left out are discouraged and perform worse.</p><p><b>Bias:</b> with proving themselves we underestimate the effect, with demoralisation we overestimate it.</p><p><b>Defence:</b> the control group should not know about the treatment; cluster randomisation so that the two groups do not see each other; the promise of a delayed treatment.</p></div>
  <div class="fcard"><span class="flabel">Hawthorne effect · concerns both groups</span><p><b>What happens:</b> the subjects change their behaviour because they are observed, or because their performance is measured more often.</p><p><b>Bias:</b> the outcome of both groups shifts; the difference can remain unbiased, but the effect cannot be generalised to a situation without observation.</p><p><b>Defence:</b> less conspicuous measurement (existing administrative data), a longer experiment so that the initial novelty wears off.</p></div>
</div>
<p>With a financial example: if a bank introduces a new customer service process in half of its branches, and the employees know that they are being measured now, the employees of the treated branches may be more enthusiastic (placebo), while the employees of the control branches want to prove that they are good with the old method too (John Henry). If the measurement itself is new and conspicuous too (every customer conversation is scored), both groups perform better as long as the measurement lasts (Hawthorne).</p>
<div class="fcard"><span class="flabel">The three effects in the language of potential outcomes</span>$$\hat\tau \to \underbrace{\big(\tau + h_1 + \pi\big)}_{\text{treated group}} - \underbrace{\big(h_0 + j\big)}_{\text{control group}}$$<p>τ is the true effect, π the placebo effect, j the John Henry effect, $h_1$ and $h_0$ the effect of observation (Hawthorne) in the two groups. If $h_1 = h_0$, the Hawthorne effect drops out of the difference, but the measured levels will not be valid without observation; π and j, however, cause bias directly.</p></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ If the experiment found no significant effect, there is no effect.</b><p class="ok">✓ It may be that only the power was small. An experiment with 30% power “does not find” a really existing effect with a chance of 70%. The result has to be interpreted together with the confidence interval and the minimum detectable effect.</p></div>
  <div class="bad"><b>✗ The half-and-half proportion is always optimal.</b><p class="ok">✓ Only with equal costs and standard deviations. With an expensive treatment fewer treated, with a treated group of larger standard deviation more treated give the most accurate estimate from the same budget.</p></div>
  <div class="bad"><b>✗ If there is a significant difference in the covariate balance table, the randomisation has gone wrong.</b><p class="ok">✓ With 20 variables one difference significant at 5% comes out on average by chance too. Many or large (|d| &gt; 0.1) differences are suspicious, one or two small ones are not.</p></div>
  <div class="bad"><b>✗ If not everybody took up the treatment, let us compare those who did with the others.</b><p class="ok">✓ Taking it up is a voluntary decision, so this brings in selection bias again. The groups according to the randomisation have to be compared (AITTE), or this has to be scaled up by the difference of the compliance rates (LATE).</p></div>
  <div class="bad"><b>✗ Individual randomisation is always better, because it is more accurate.</b><p class="ok">✓ If the treatment spreads to the controls, individual randomisation is biased and measures only the direct effect. With spillover a cluster or a two-stage design is needed, compensating for the loss of accuracy with the DEFF in the sample size calculation.</p></div>
  <div class="bad"><b>✗ If the rate of attrition is the same in the two groups, there is no bias.</b><p class="ok">✓ Missingness can cause bias even with the same rate if the composition of those dropping out differs (for example the successful drop out of the treated group and the unsuccessful out of the control). The same rate is a reassuring sign, but not a sufficient one.</p></div>
  <div class="bad"><b>✗ The placebo effect occurs only in medical experiments.</b><p class="ok">✓ In any experiment where the treated know about the treatment: the treated group of a new work organisation, a customer programme or a training can also perform better because it receives attention.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">9</span>Practice</h2>
<div class="quiz">
<details><summary>What is the optimal treatment proportion in the basic case, and when does it differ from this? What is its generalisation?</summary>
<div class="ans">With equal costs and standard deviations 50%, because the variance of the difference is $\sigma^2/(np(1 - p))$, which is minimal at p = 0.5. With costs and different standard deviations $n_1/n_0 = (\sigma_1/\sigma_0)\sqrt{c_0/c_1}$. The generalisation is optimal stratification (Neyman allocation): $n_h \propto W_h\sigma_h$ (with costs $/\sqrt{c_h}$); the treatment proportion is the special case of this for two strata.</div></details>
<details><summary>Write down the formula of the minimum sample size needed! Which parameters increase it?</summary>
<div class="ans">$n = \sigma^2(z_{1-\alpha/2} + z_{1-\beta})^2/(p(1 - p)\Delta^2)$. It grows if we want to detect a smaller effect (inversely with the square of Δ), if the standard deviation of the outcome is larger (in proportion to σ²), if the significance level is stricter (smaller α), if we ask for a larger power, and if the treatment proportion differs from 50%. For a binary outcome $\sigma^2 = \bar r(1 - \bar r)$, and for a rare event a very large n is needed.</div></details>
<details><summary>How many subjects are needed with 80% power at the 5% level to detect an effect of HUF 5 thousand, if the standard deviation is HUF 25 thousand and we randomise half and half?</summary>
<div class="ans">$n = 4\cdot 25^2\cdot(1.96 + 0.84)^2/5^2 = 4\cdot 625\cdot 7.84/25 \approx 784$, that is, about 392 treated and 392 control subjects. (785 with exact quantiles.)</div></details>
<details><summary>What does covariate balance mean, and how do we check it? What does it mean if one of 20 variables differs significantly?</summary>
<div class="ans">The similarity of the covariates of the treated and the control group. We compare the averages variable by variable with a t-test or a standardised difference. With 20 variables at 5% one false significant difference is expected on average ($P(\ge 1) = 1 - 0.95^{20} \approx 64\%$), so one difference does not point to an error; many or large differences do.</div></details>
<details><summary>What is spillover, what kinds does it have, and how can it be handled in the design?</summary>
<div class="ans">The effect of the treatment on other subjects. Positive (vaccination, passing on knowledge: we underestimate the effect), negative (competition of job seekers: we overestimate it), market/general equilibrium (change of prices, wages). Handling it: cluster randomisation (the controls are in other clusters), a two-stage design (the size of the spillover can be estimated too), taking the loss of accuracy into account with the DEFF and clustered standard errors.</div></details>
<details><summary>When does missing data cause bias, and what can be done?</summary>
<div class="ans">If the missingness is related to the potential outcomes (not random). What to do: assess the size of the missingness (below 10% it can generally be ignored), compare the rate of missingness between the groups, examine the covariates of the missing, understand the cause of the missingness and think through the direction of the bias, and finally calculate bounds with extreme assumptions.</div></details>
<details><summary>What is the difference between the Hawthorne, the placebo and the John Henry effect?</summary>
<div class="ans">Placebo: the behaviour of the treated changes because they know they receive treatment. John Henry: the behaviour of the controls changes because they know they have been left out (they want to prove themselves). Hawthorne: the behaviour of both groups changes because they are observed. Defence: blinding, placebo treatment, separating the groups, less conspicuous measurement.</div></details>
<details><summary>What is the difference between the AITTE and the LATE? Which can be estimated without bias with simple group averages?</summary>
<div class="ans">The AITTE is the effect of offering the treatment: the difference of the averages of the groups according to the randomisation, unbiased with random assignment. The LATE is the effect on those who actually received treatment because of the randomisation (compliers): the AITTE divided by the difference between the two assigned groups in the proportion taking up the treatment.</div></details>
</div>
</section>
`;

  const sgn = (v, f = n3) => (v < 0 ? '−' : '+') + f(Math.abs(v));
  const fmtN = v => (v >= 1e6 ? num(2)(v / 1e6) + ' million' : Math.round(v).toLocaleString('en-US'));

  // ---------- 1. Mintaelemszám és erő ----------
  function vizPower(root) {
    const f = frame(root, 'How many subjects are needed to detect a given effect?', 'Example: a bank tests a new mobile app function, and the outcome is the monthly card spending of the customers (HUF thousand). We compare the averages of the treated and the control group with a two-sided t-test. On the left the power (the probability of detecting the effect) as a function of the sample size, on the right the sample size needed and how it changes if we modify one parameter at a time.');
    const sD = slider(f.ctr, { label: 'effect to be detected Δ (HUF thousand)', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'standard deviation of the outcome σ (HUF thousand)', min: 5, max: 60, step: 5, value: 25, format: n0 }, upd);
    const sP = slider(f.ctr, { label: 'required power 1 − β', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: n2 }, upd);
    const sQ = slider(f.ctr, { label: 'proportion of the treated p', min: 0.1, max: 0.9, step: 0.05, value: 0.5, format: n2 }, upd);
    const getA = choice(f, [['0.05', 'α = 5%'], ['0.01', 'α = 1%']], '0.05', upd);
    const [Lp, Rp] = twin(f);
    const nReq = (D, s, a, pw, p) => s * s * (normInv(1 - a / 2) + normInv(pw)) ** 2 / (p * (1 - p) * D * D);
    function upd() {
      const D = sD.value, s = sS.value, pw = sP.value, p = sQ.value, a = +getA(), za = normInv(1 - a / 2), zb = normInv(pw), n = Math.ceil(nReq(D, s, a, pw, p));
      const powr = m => normCdf(D * Math.sqrt(m * p * (1 - p)) / s - za) + normCdf(-D * Math.sqrt(m * p * (1 - p)) / s - za);
      const nMax = Math.max(40, Math.ceil(n * 2.2)), pts = []; for (let k = 0; k <= 160; k++) { const m = 4 + (nMax - 4) * k / 160; pts.push([m, powr(m)]); }
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, nMax], label: 'total subjects n', format: v => fmtN(v), ticks: 5 }, y: { domain: [0, 1.02], label: 'power', format: fa },
        legend: [{ label: 'power', color: C1 }, { label: `target: ${n2(pw)}`, color: C4 }, { label: `n needed = ${fmtN(n)}`, color: C2, point: true }, { label: 'α (power if Δ = 0)', color: MUTED }],
        series: [{ type: 'line', data: pts, color: C1, width: 2.4, name: 'power' }, { type: 'hline', value: pw, color: C4, dash: '4 4', width: 1.5 }, { type: 'hline', value: a, color: MUTED, dash: '2 4', width: 1 }, { type: 'points', data: [[n, powr(n)]], color: C2, r: 6, name: 'n needed' }],
        tooltip: q => `n = ${fmtN(Math.round(q[0]))}<br>power = ${n3(q[1])}` });
      const V = [['current setting', n, C2], ['half the effect (Δ/2)', nReq(D / 2, s, a, pw, p), C1], ['double std. dev. (2σ)', nReq(D, 2 * s, a, pw, p), C1], ['stricter level (α = 1%)', nReq(D, s, 0.01, pw, p), C3], ['larger power (90%)', nReq(D, s, a, 0.9, p), C3], p === 0.5 ? ['unbalanced groups (p = 0.2)', nReq(D, s, a, pw, 0.2), MUTED] : ['half-and-half groups (p = 0.5)', nReq(D, s, a, pw, 0.5), MUTED]];
      const mx = Math.max(...V.map(v => v[1]));
      Rp.innerHTML = hbarsHTML('Total sample size needed', V.map(([l, v, c]) => [l, v, c, fmtN(Math.ceil(v))]), mx);
      f.out.innerHTML = `<span>n needed: <b>${fmtN(n)}</b> (${fmtN(Math.round(n * p))} treated, ${fmtN(n - Math.round(n * p))} control)</span><span>standard error with this: HUF <b>${n2(s / Math.sqrt(n * p * (1 - p)))}</b> thousand</span>`;
      explain(f.calc, null, [
        ['The difference of the averages of the two groups is the estimate of the effect. Its standard deviation (the standard error) depends on the group sizes; if the total number of subjects is n, of which pn are treated:', String.raw`\mathrm{SE} = \sqrt{\frac{\sigma^2}{pn} + \frac{\sigma^2}{(1 - p)n}} = \frac{\sigma}{\sqrt{np(1 - p)}}`],
        [`Two requirements: if there is no effect, we should reject H₀ with a chance of at most α = ${n2(a)} (type I error); if the effect is Δ, we should reject it with a chance of at least ${n2(pw)} (power). The estimated difference therefore has to be ${n3(za)} + ${n3(zb)} standard errors from zero:`, String.raw`\Delta = (z_{1-\alpha/2} + z_{1-\beta})\,\mathrm{SE} = (${F(za, 3)} + ${F(zb, 3)})\,\mathrm{SE}`],
        ['Expressing n from this:', String.raw`n = \frac{\sigma^2(z_{1-\alpha/2} + z_{1-\beta})^2}{p(1 - p)\Delta^2} = \frac{${F(s, 0)}^2\cdot(${F(za + zb, 3)})^2}{${F(p, 2)}\cdot ${F(1 - p, 2)}\cdot ${F(D, 0)}^2} = ${F(nReq(D, s, a, pw, p), 1)} \to ${n}`],
        ['For p = 0.5, p(1 − p) = 1/4, and we get back the textbook formula. If the outcome is binary (for example “did they buy”), r̄(1 − r̄) takes the place of σ², where r̄ is the average of the expected proportions of the two groups (m₁ and m₀), and the effect is m₁ − m₀:', String.raw`n = 4\sigma^2\Big(\frac{1.96 + 0.84}{m_1 - m_0}\Big)^2, \qquad \sigma^2 = \bar r(1 - \bar r) \ \text{(for a binary outcome)}`],
        ['The n needed is inversely proportional to Δ² and directly proportional to σ²: to detect half the effect four times as many subjects are needed. Decreasing α, increasing the power and a treatment proportion different from 50% also increase n:', String.raw`\frac{n(\Delta/2)}{n(\Delta)} = 4, \qquad \frac{n(p = 0.2)}{n(p = 0.5)} = \frac{0.25}{0.16} = 1.5625`],
      ]);
    }
    upd();
  }

  // ---------- 2. Optimális kezelési arány költségekkel ----------
  function vizAlloc(root) {
    const f = frame(root, 'Optimal treatment proportion: when should it not be 50–50%?', 'We plan an experiment from a fixed budget. A treated subject costs c₁, a control c₀ (the treatment is, for example, expensive advice), and the standard deviation of the outcome can differ in the two groups. On the left the standard error of the effect estimate as a function of the proportion of the treated; on the right the comparison of the optimum and the 50% plan.');
    const sC = slider(f.ctr, { label: 'cost ratio c₁/c₀', min: 1, max: 16, step: 1, value: 4, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'ratio of standard deviations σ₁/σ₀', min: 0.5, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const [Lp, Rp] = twin(f); const B = 100000, c0 = 10, s0 = 20;
    function upd() {
      const c1 = c0 * sC.value, s1 = s0 * sS.value, se = p => { const n = B / (p * c1 + (1 - p) * c0); return Math.sqrt(s1 * s1 / (p * n) + s0 * s0 / ((1 - p) * n)); };
      const k = (s1 / s0) * Math.sqrt(c0 / c1), pOpt = k / (1 + k), pts = []; for (let i = 1; i < 100; i++) pts.push([i / 100, se(i / 100)]);
      const ymax = Math.min(Math.max(...pts.map(q => q[1])), se(pOpt) * 3);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'proportion of the treated p', format: fa, ticks: 5 }, y: { domain: [0, ymax * 1.05], label: 'standard error', format: n1 },
        legend: [{ label: 'SE(p) with the given budget', color: C1 }, { label: `optimum p* = ${n2(pOpt)}`, color: C2, point: true }, { label: 'p = 0.5', color: C4, point: true }],
        series: [{ type: 'line', data: pts.filter(q => q[1] <= ymax * 1.05), color: C1, width: 2.4, name: 'SE' }, { type: 'points', data: [[pOpt, se(pOpt)]], color: C2, r: 6.5, name: 'optimum' }, { type: 'points', data: [[0.5, se(0.5)]], color: C4, r: 5.5, name: 'p = 0.5' }],
        tooltip: q => `p = ${n2(q[0])}<br>SE = ${n2(q[1])}` });
      const nOpt = B / (pOpt * c1 + (1 - pOpt) * c0), nH = B / (0.5 * c1 + 0.5 * c0), mx = Math.max(nOpt, nH);
      Rp.innerHTML = hbarsHTML('Number of subjects from the budget', [['optimum: treated', pOpt * nOpt, C2, n0(pOpt * nOpt)], ['optimum: control', (1 - pOpt) * nOpt, C2, n0((1 - pOpt) * nOpt)], ['50–50%: treated', 0.5 * nH, C4, n0(0.5 * nH)], ['50–50%: control', 0.5 * nH, C4, n0(0.5 * nH)]], mx)
        + hbarsHTML('Standard error', [['optimum', se(pOpt), C2, n2(se(pOpt))], ['50–50%', se(0.5), C4, n2(se(0.5))]], se(0.5));
      f.out.innerHTML = `<span>p* = <b>${n2(pOpt)}</b></span><span>SE: <b>${n2(se(pOpt))}</b> instead of <b>${n2(se(0.5))}</b> with 50%</span><span>for the same accuracy with 50–50% a budget larger by <b>${n0(100 * ((se(0.5) / se(pOpt)) ** 2 - 1))}%</b> would be needed</span>`;
      explain(f.calc, null, [
        [`The budget constraint: c₁n₁ + c₀n₀ = B. Here B = ${n0(B)}, c₀ = ${c0}, c₁ = ${n0(c1)}, σ₀ = ${s0}, σ₁ = ${n0(s1)}. The variance to be minimised:`, String.raw`\mathrm{Var}(\hat\tau) = \frac{\sigma_1^2}{n_1} + \frac{\sigma_0^2}{n_0} \to \min \quad \text{f.h. } c_1n_1 + c_0n_0 = B`],
        ['With the Lagrange method: the derivatives give σ₁²/n₁² = λc₁ and σ₀²/n₀² = λc₀, and from their ratio the ratio of the group sizes:', String.raw`\frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}} = ${F(s1 / s0, 2)}\cdot\sqrt{\frac{1}{${F(c1 / c0, 0)}}} = ${F(k, 3)}`],
        ['The optimal proportion of the treated, and the resulting group sizes:', String.raw`p^* = \frac{n_1/n_0}{1 + n_1/n_0} = ${F(pOpt, 3)}, \qquad n_1 = ${F(pOpt * nOpt, 0)}, \ n_0 = ${F((1 - pOpt) * nOpt, 0)}`],
        [c1 === c0 && s1 === s0 ? 'With equal costs and standard deviations the optimum is exactly 50%, as the textbook says.' : Math.abs(k - 1) < 1e-9 ? `Here the larger standard deviation of the treated (${n1(s1 / s0)} times) exactly offsets the more expensive treatment (${n0(c1 / c0)} times the cost), so the optimum is still 50%. In general we take fewer from the more expensive group and more from the one with the larger standard deviation.` : 'Special case: with equal costs and standard deviations (c₁ = c₀, σ₁ = σ₀) the optimum is p* = 0.5. We take fewer from the more expensive group and more from the one with the larger standard deviation; the cost acts through its square root.', String.raw`\mathrm{SE}(p^*) = ${F(se(pOpt), 3)} \quad \text{vs.} \quad \mathrm{SE}(0.5) = ${F(se(0.5), 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Optimális rétegzés (Neyman-allokáció) ----------
  function vizStrat(root) {
    const f = frame(root, 'The generalisation of the optimal proportion: optimal stratification', 'A bank carries out an experiment on three customer segments (retail, SME, large corporate), with n = 300 subjects in total. The weights of the segments in the population are 60%, 30% and 10%, and the standard deviation of the outcome can be set for each segment. How should we divide the 300 subjects? On the left the three allocations by segment, on the right the standard error of the total estimate.');
    const sS = [slider(f.ctr, { label: 'σ retail', min: 5, max: 100, step: 5, value: 10, format: n0 }, upd), slider(f.ctr, { label: 'σ SME', min: 5, max: 100, step: 5, value: 30, format: n0 }, upd), slider(f.ctr, { label: 'σ large corporate', min: 5, max: 100, step: 5, value: 90, format: n0 }, upd)];
    const [Lp, Rp] = twin(f); const W = [0.6, 0.3, 0.1], MU = [20, 60, 200], N = 300, NM = ['retail', 'SME', 'large corporate'];
    function upd() {
      const S = sS.map(s => s.value), mu = W.reduce((a, w, h) => a + w * MU[h], 0);
      const sTot2 = W.reduce((a, w, h) => a + w * S[h] * S[h], 0) + W.reduce((a, w, h) => a + w * (MU[h] - mu) ** 2, 0);
      const prop = W.map(w => w * N), ws = W.map((w, h) => w * S[h]), sw = ws.reduce((a, b) => a + b, 0), ney = ws.map(v => v / sw * N);
      const vStr = nh => W.reduce((a, w, h) => a + w * w * S[h] * S[h] / nh[h], 0);
      const seSRS = Math.sqrt(sTot2 / N), seP = Math.sqrt(vStr(prop)), seN = Math.sqrt(vStr(ney));
      const rows = []; [0, 1, 2].forEach(h => { rows.push([`${NM[h]}: proportional`, prop[h], C1, n0(prop[h])], [`${NM[h]}: Neyman`, ney[h], C2, n0(ney[h])]); });
      Lp.innerHTML = hbarsHTML('Number of subjects by segment (n = 300)', rows, N);
      Rp.innerHTML = hbarsHTML('Standard error of the estimate of the population average', [['simple random sample', seSRS, MUTED, n2(seSRS)], ['stratified, proportional allocation', seP, C1, n2(seP)], ['stratified, Neyman allocation', seN, C2, n2(seN)]], seSRS)
        + `<p style="font-size:13px;color:var(--text-secondary);margin-top:10px">The averages of the segments: ${MU.join(', ')}; stratification takes out from the start the variance coming from the differences between the segments, and the Neyman allocation adjusts to the standard deviations within the segments. In an experiment we randomise the treatment half and half within every segment.</p>`;
      f.out.innerHTML = `<span>SE: random <b>${n2(seSRS)}</b>, proportional <b>${n2(seP)}</b>, Neyman <b>${n2(seN)}</b></span><span>with the Neyman allocation <b>${n0(100 * (1 - (seN / seSRS) ** 2))}%</b> fewer subjects are enough than with a simple random sample</span>`;
      explain(f.calc, null, [
        ['With a stratified estimate the population average is the weighted sum of the segment averages, and its variance the weighted sum of the variances by stratum:', String.raw`\bar y_{\text{str}} = \sum_h W_h\bar y_h, \qquad \mathrm{Var}(\bar y_{\text{str}}) = \sum_h\frac{W_h^2\sigma_h^2}{n_h}`],
        ['We minimise this under the constraint Σnₕ = n (the same Lagrange step as for the treatment proportion): the size of the stratum sample is proportional to the product of the weight and the standard deviation. This is the Neyman allocation:', String.raw`n_h = n\cdot\frac{W_h\sigma_h}{\sum_k W_k\sigma_k}: \quad ${ney.map(v => F(v, 0)).join(',\\ ')}`],
        ['Proportional allocation (nₕ = Wₕn) is optimal only if the standard deviations are equal. Both stratified designs are better than the simple random sample, whose variance also contains the scatter between the strata:', String.raw`\sigma^2 = \sum_h W_h\sigma_h^2 + \sum_h W_h(\mu_h - \mu)^2 = ${F(sTot2, 0)}, \qquad \mathrm{SE}_{\text{SRS}} = \sqrt{\sigma^2/n} = ${F(seSRS, 2)}`],
        ['Generalised with costs (if a subject in stratum h costs cₕ) nₕ ∝ Wₕσₕ/√cₕ; the optimal treatment proportion for the two groups is a special case of this, where the “strata” are the treated and the control group:', String.raw`n_h \propto \frac{W_h\sigma_h}{\sqrt{c_h}}, \qquad \frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Covariate balance ----------
  function vizBalance(root) {
    const f = frame(root, 'Covariate balance: did the randomisation succeed?', 'We randomise n subjects into two groups, and compare the averages of K covariates (age, income, length of customer relationship etc.) with a t-test. The variables are in reality independent of the randomisation, yet there will be “significant” differences. On the left the p-values of the K tests, on the right the standardised differences. With stratified (blocked) randomisation we form pairs by the first variable, and randomise within the pairs.');
    const sN = slider(f.ctr, { label: 'number of subjects n', min: 20, max: 1000, step: 20, value: 100, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'number of covariates K', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    let seed = 2; const getB = choice(f, [['simple', 'simple randomisation'], ['block', 'stratified (blocked) randomisation']], 'simple', upd);
    buttons(f, [['New randomisation', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const n = sN.value, K = sK.value, g = rng(9 + seed * 53), X = Array.from({ length: n }, () => Array.from({ length: K }, () => normal(g)));
      let x;
      if (getB() === 'block') { const idx = X.map((r, i) => i).sort((a, b) => X[a][0] - X[b][0]); x = new Array(n).fill(0); for (let i = 0; i + 1 < n; i += 2) { const t = g() < 0.5 ? 0 : 1; x[idx[i]] = t; x[idx[i + 1]] = 1 - t; } }
      else { const perm = X.map((r, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; } x = new Array(n).fill(0); perm.slice(0, n / 2).forEach(i => { x[i] = 1; }); }
      const res = []; for (let k = 0; k < K; k++) { const a = X.filter((r, i) => x[i]).map(r => r[k]), b = X.filter((r, i) => !x[i]).map(r => r[k]);
        const d = mean(a) - mean(b), se = Math.sqrt(sdev(a) ** 2 / a.length + sdev(b) ** 2 / b.length), t = d / se, p = 2 * (1 - normCdf(Math.abs(t))), sd = d / Math.sqrt((sdev(a) ** 2 + sdev(b) ** 2) / 2); res.push({ k: k + 1, p, sd }); }
      const sig = res.filter(r => r.p < 0.05);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, K + 1], label: 'covariate', format: n0, ticks: Math.min(K, 8) }, y: { domain: [0, 1], label: 'p-value', format: fa },
        legend: [{ label: 'p ≥ 0.05', color: C1, point: true }, { label: 'p < 0.05', color: C2, point: true }, { label: '0.05', color: C4 }],
        series: [{ type: 'hline', value: 0.05, color: C4, dash: '4 4', width: 1.5 }, { type: 'points', data: res.filter(r => r.p >= 0.05).map(r => [r.k, r.p]), color: C1, r: 5, name: 'not significant' }, { type: 'points', data: sig.map(r => [r.k, r.p]), color: C2, r: 6, name: 'significant' }],
        tooltip: (q, s) => `variable ${q[0]}<br>p = ${n3(q[1])}` });
      const sdm = Math.max(0.25, ...res.map(r => Math.abs(r.sd)));
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, K + 1], label: 'covariate', format: n0, ticks: Math.min(K, 8) }, y: { domain: [-sdm * 1.1, sdm * 1.1], label: 'standardised difference', format: fa },
        legend: [{ label: 'difference / standard deviation', color: C3, point: true }, { label: '±0.1 usual limit', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'hline', value: 0.1, color: MUTED, dash: '3 3', width: 1 }, { type: 'hline', value: -0.1, color: MUTED, dash: '3 3', width: 1 },
          { type: 'segment', from: [0, 0], to: [0, 0], color: C3, width: 0 }, ...res.map(r => ({ type: 'segment', from: [r.k, 0], to: [r.k, r.sd], color: r.k === 1 && getB() === 'block' ? C4 : C3, width: 5 }))],
        tooltip: q => `variable ${q[0]}<br>${n3(q[1])}` });
      const pAny = 1 - 0.95 ** K, d1 = Math.abs(res[0].sd) < 5e-4 ? 0 : res[0].sd;
      f.out.innerHTML = `<span>significant differences: <b>${sig.length}</b> / ${K} (expected ${n1(0.05 * K)})</span><span>P(at least one) = <b>${n0(100 * pAny)}%</b></span><span>standardised difference of variable 1: <b>${n3(d1)}</b></span>`;
      explain(f.calc, null, [
        ['For every covariate we do a two-sample t-test of the equality of the group averages. Because of the randomisation H₀ is true for each, so each test is significant with a chance of 5% all the same:', String.raw`t_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{s_{k,1}^2/n_1 + s_{k,0}^2/n_0}}, \qquad P(p_k \lt 0.05 \mid H_0) = 0.05`],
        [`With K independent tests the number of significant differences is binomial, with expected value 0.05K. Now it turned out to be ${sig.length}. The probability that we find at least one “unbalanced” variable: ${pAny > 0.3 ? `it is already large for ${K} variables` : `it is still small for ${K} variables, but grows quickly with K (for 20 variables it is already 64%)`}:`, String.raw`E(\#\text{sign.}) = 0.05\cdot ${K} = ${F(0.05 * K, 2)}, \qquad P(\ge 1) = 1 - 0.95^{${K}} = ${F(pAny, 3)}`],
        ['So one or two significant differences with many variables are not a problem; many differences indicate one. The p-value also depends on the sample size, so we measure the size rather with the standardised difference (the usual rule of thumb: |d| < 0.1):', String.raw`d_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{(s_{k,1}^2 + s_{k,0}^2)/2}}`],
        [getB() === 'block' ? `With the stratified randomisation we formed neighbouring pairs by the first variable, and randomised within the pairs; so in the first variable the two groups are almost identical (d = ${n3(d1)}). This does not affect the other variables.` : 'Switch on stratified randomisation: if we form blocks (pairs) by an important variable and randomise within them, balance is guaranteed in that variable, and the estimate of the effect will be more accurate too.', String.raw`|d_1| = ${F(Math.abs(d1), 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Spillover ----------
  function vizSpill(root) {
    const f = frame(root, 'Spillover: the treatment affects the control group too', '40 villages with 20 inhabitants each. The treatment (for example a financial literacy training) affects the participant directly by τ, and spreads to the other inhabitants of the village too: the outcome of somebody living in a village where a proportion s of the inhabitants is treated changes by s·γ. Three experimental designs: individual randomisation half and half in every village, randomisation by village (cluster), and a two-stage design.');
    const sT = slider(f.ctr, { label: 'direct effect τ', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const sG = slider(f.ctr, { label: 'spillover γ (for a fully treated village)', min: -1, max: 1.5, step: 0.1, value: 0.8, format: n1 }, upd);
    const sR = slider(f.ctr, { label: 'scatter between villages (ICC)', min: 0, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const V = 40, M = 20;
    function upd() {
      const tau = sT.value, gm = sG.value, icc = sR.value, g = rng(3 + seed * 97), ve = Array.from({ length: V }, () => normal(g) * Math.sqrt(icc)), ie = Array.from({ length: V * M }, () => normal(g) * Math.sqrt(1 - icc));
      const sim = share => { const y = [], x = [], v = []; for (let j = 0; j < V; j++) { const sh = share(j); for (let i = 0; i < M; i++) { const t = i < Math.round(sh * M) ? 1 : 0; x.push(t); v.push(j); y.push(ve[j] + ie[j * M + i] + tau * t + gm * sh); } } return { y, x, v }; };
      const dm = (A, f1, f0) => { const a = [], b = []; A.y.forEach((y, i) => { if (f1(i)) a.push(y); else if (f0(i)) b.push(y); }); return mean(a) - mean(b); };
      const A = sim(() => 0.5), eA = dm(A, i => A.x[i], i => !A.x[i]);
      const B = sim(j => (j % 2 ? 1 : 0)), eB = dm(B, i => B.x[i], i => !B.x[i]);
      const Cd = sim(j => (j % 2 ? 0.5 : 0)), eCd = dm(Cd, i => Cd.x[i], i => !Cd.x[i] && Cd.v[i] % 2), eCs = dm(Cd, i => !Cd.x[i] && Cd.v[i] % 2, i => Cd.v[i] % 2 === 0);
      const deff = 1 + (M - 1) * icc;
      const vals = [['direct effect τ', tau, C4], ['total effect τ + γ (everybody treated)', tau + gm, C4], ['A: individual randomisation', eA, C1], ['B: cluster randomisation', eB, C2], ['C: treated vs. control in the treated villages', eCd, C1], ['C: control in the treated villages vs. pure control villages (γ/2)', eCs, C3]];
      const mx = Math.max(...vals.map(v => Math.abs(v[1])), 0.5);
      Lp.innerHTML = hbarsHTML('True and estimated effects (the length of the bar is the absolute value, the sign is at the number)', vals.map(([l, v, c]) => [l, Math.abs(v), c, sgn(v, n2)]), mx);
      const dg = { w: 470, h: 230, minScale: 0.7, aria: 'Spillover within the village', nodes: { T: party(90, 60, 'treated inhabitant', 'x = 1', 'me', 140), C: party(380, 60, 'control inhabitant', 'in the same village', 'cp', 170), P: party(235, 185, 'pure control village', 'no treated inhabitant', 'bank', 190) },
        edges: [{ from: 'T', to: 'C', label: `spillover: γ·s`, color: 'c4' }, { from: 'C', to: 'P', label: 'Design C: their difference is the spillover', color: 'muted', dash: '4 4' }], notes: [{ x: 100, y: 150, text: 'Designs B and C: we randomise the villages too' }] };
      dag(Rp, dg);
      f.out.innerHTML = `<span>A estimates: <b>${sgn(eA, n2)}</b></span><span>B estimates: <b>${sgn(eB, n2)}</b></span><span>C: direct <b>${sgn(eCd, n2)}</b>, spillover <b>${sgn(eCs, n2)}</b></span><span>design effect (DEFF): <b>${n2(deff)}</b></span>`;
      explain(f.calc, null, [
        ['The model: the outcome consists of the common effect of the village, the individual noise, the effect of one\'s own treatment and a spillover proportional to the proportion of the treated in the village:', String.raw`y_{ij} = u_j + e_{ij} + \tau x_{ij} + \gamma s_j, \qquad s_j = \text{the proportion of the treated in village } j.\text{}`],
        ['Design A: in every village half of the inhabitants are treated. The treated and the controls live in the same village, and both get the same spillover (γ/2), so the difference measures only the direct effect. If the decision is to treat everybody, the true effect would be τ + γ, and design A does not see this:', String.raw`E(\hat\tau_A) = (\tau + \gamma/2) - \gamma/2 = \tau = ${F(tau, 2)}, \qquad \text{estimated: } ${F(eA, 3)}`],
        ['Design B: in half of the villages everybody is treated, in the other half nobody. The difference is the total (direct + spillover) effect, which is the effect of a full introduction:', String.raw`E(\hat\tau_B) = (\tau + \gamma) - 0 = ${F(tau + gm, 2)}, \qquad \text{estimated: } ${F(eB, 3)}`],
        ['Design C (two-stage): in half of the villages half of the inhabitants are treated, and the other half are pure control villages. In this way the direct effect and the spillover can be estimated separately too:', String.raw`\hat\tau = \bar y_{\text{treated}} - \bar y_{\text{control, treated village}} = ${F(eCd, 3)}, \qquad \widehat{\gamma/2} = \bar y_{\text{control, treated village}} - \bar y_{\text{pure control}} = ${F(eCs, 3)}`],
        ['The price of cluster randomisation is accuracy: if the outcomes within the village are correlated (ICC = ρ), with clusters of size m the variance grows by the design effect, as if we had fewer independent observations:', String.raw`\text{DEFF} = 1 + (m - 1)\rho = 1 + 19\cdot ${F(icc, 2)} = ${F(deff, 2)}, \qquad n_{\text{eff}} = \frac{${V * M}}{${F(deff, 2)}} = ${F(V * M / deff, 0)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Adathiány (lemorzsolódás) ----------
  function vizMissing(root) {
    const f = frame(root, 'Missing data: when does attrition cause bias?', 'In a job search programme we randomise 2000 participants into two groups; the outcome is whether they have a job a year later (true effect: +10 percentage points). We cannot measure the outcome for everybody. The missingness can be completely random, but it can also be that in the control group those without a job drop out more often (not random missingness).');
    const sA = slider(f.ctr, { label: 'basic attrition', min: 0, max: 0.4, step: 0.05, value: 0.15, format: n2 }, upd);
    const sD = slider(f.ctr, { label: 'additional attrition: controls without a job', min: 0, max: 0.5, step: 0.05, value: 0.2, format: n2 }, upd);
    const [Lp, Rp] = twin(f); const N = 2000, g = rng(4242), U = Array.from({ length: N }, () => [g(), g(), g()]);
    function upd() {
      const a = sA.value, d = sD.value, D = U.map((u, i) => { const x = i % 2, y = u[0] < (x ? 0.55 : 0.45) ? 1 : 0, miss = u[1] < a + (!x && !y ? d : 0) ? 1 : 0; return { x, y, miss }; });
      const T = D.filter(r => r.x), C = D.filter(r => !r.x), obs = A => A.filter(r => !r.miss), rate = A => mean(A.map(r => r.y));
      const full = rate(T) - rate(C), cc = rate(obs(T)) - rate(obs(C));
      const mT = mean(T.map(r => r.miss)), mC = mean(C.map(r => r.miss));
      const lo = mean(T.map(r => (r.miss ? 0 : r.y))) - mean(C.map(r => (r.miss ? 1 : r.y))), hi = mean(T.map(r => (r.miss ? 1 : r.y))) - mean(C.map(r => (r.miss ? 0 : r.y)));
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-0.6, 0.8], label: 'estimated effect (difference of the employment rates)', format: fa, ticks: 6 }, y: { domain: [0, 4], label: '', format: () => '' },
        legend: [{ label: 'true effect (full sample)', color: C4 }, { label: 'observed only', color: C2, point: true }, { label: 'Manski bounds', color: C1 }],
        series: [{ type: 'vline', value: full, color: C4, dash: '1 0', width: 2 }, { type: 'vline', value: 0, color: MUTED, dash: '3 3', width: 1 }, { type: 'segment', from: [lo, 1.5], to: [hi, 1.5], color: C1, width: 8 }, { type: 'points', data: [[cc, 2.6]], color: C2, r: 7, name: 'observed' }, { type: 'points', data: [[lo, 1.5], [hi, 1.5]], color: C1, r: 5, name: 'bound' }],
        tooltip: q => `${n3(q[0])}` });
      Rp.innerHTML = hbarsHTML('Rate of missing outcomes', [['treated group', mT, C1, n0(100 * mT) + '%'], ['control group', mC, C2, n0(100 * mC) + '%']], Math.max(mT, mC, 0.05))
        + hbarsHTML('Estimates (the length of the bar is the absolute value)', [['true (full sample)', Math.abs(full), C4, sgn(full)], ['only the observed', Math.abs(cc), Math.abs(cc - full) > 0.03 ? C2 : C1, sgn(cc)], ['lower bound', Math.abs(lo), C1, sgn(lo)], ['upper bound', Math.abs(hi), C1, sgn(hi)]], Math.max(Math.abs(full), Math.abs(cc), Math.abs(lo), Math.abs(hi)));
      f.out.innerHTML = `<span>true: <b>${sgn(full)}</b></span><span>from the observed: <b>${sgn(cc)}</b></span><span>bounds: <b>[${n3(lo)}; ${n3(hi)}]</b></span><span>missing: treated ${n0(100 * mT)}%, control ${n0(100 * mC)}%</span>`;
      explain(f.calc, null, [
        ['The true effect on the full sample (we know this in the simulation, but not in reality):', String.raw`\bar y_{1} - \bar y_{0} = ${F(rate(T), 3)} - ${F(rate(C), 3)} = ${F(full, 3)}`],
        [d === 0 ? 'Now the missingness is completely random (MCAR): attrition is independent of the outcome and of the group. The observed are then a random subsample of the full sample, the estimate is unbiased, and we only calculate from fewer data.' : `Now in the control group those without a job drop out with a chance larger by ${n0(100 * d)} percentage points. So among the observed controls there are too many with a job, and we ${cc < full ? 'under' : 'over'}estimate the effect (not random missingness, MNAR):`, String.raw`\bar y_{1}^{\text{obs.}} - \bar y_{0}^{\text{obs.}} = ${F(rate(obs(T)), 3)} - ${F(rate(obs(C)), 3)} = ${F(cc, 3)}`],
        ['First check: is the rate of missingness the same in the two groups? If not, the missingness is probably related to the treatment or to the outcome. (There can be bias even with the same rate, if those dropping out have a different composition.)', String.raw`P(\text{missing} \mid x = 1) = ${F(mT, 3)}, \qquad P(\text{missing} \mid x = 0) = ${F(mC, 3)}`],
        ['If we can assume nothing about the missingness, for a binary outcome we can give bounds (Manski): we fill in the missing values for the worst and for the best case from the point of view of the effect. The effect on the full sample certainly falls between these two values; the more is missing, the wider the interval:', String.raw`[\text{lower}; \text{upper}] = [${F(lo, 3)};\ ${F(hi, 3)}]`],
        ['Rule of thumb: with missingness below 10% that seems random we can restrict ourselves to the observed cases. Above this the cause of the missingness has to be understood, the relation of the missingness and the covariates examined (in the same way as with covariate balance), and bounds or model-based imputation used.', String.raw`\text{MCAR} \subset \text{MAR} \subset \text{any missingness (MNAR too)}`],
      ]);
    }
    upd();
  }

  KT.topics['oko/kiserlet'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        n: ['n (total subjects)', 'The total number of subjects included in the experiment; of these pn are treated and (1 − p)n controls.'],
        ng: ['n₁, n₀, nₕ (group and stratum sizes)', 'n₁ is the size of the treated, n₀ that of the control group; nₕ is the number of subjects taken from stratum h.'],
        neff: ['n_eff (effective sample size)', 'How many independent observations would give the same accuracy as the cluster sample: n / DEFF.'],
        p: ['p (proportion of the treated)', 'The proportion of the subjects randomised into the treated group: n₁ = pn. p* is the optimal proportion.'],
        Delta: ['Δ (effect to be detected)', 'The size of effect that we want to detect with the experiment with a given power (minimum detectable effect). It is our decision, not the true effect.'],
        sigma: ['σ (standard deviation of the outcome)', 'The standard deviation of the outcome between the subjects. σ₁ in the treated, σ₀ in the control group, σₕ in stratum h.'],
        alpha: ['α (significance level)', 'The permitted probability of the type I error: if there is no effect, this is the chance with which we say there is one all the same. Usually 5% or 1%.'],
        beta: ['β (type II error)', 'The probability that we do not detect an effect Δ that really exists. 1 − β is the power.'],
        za: ['z₁₋α/₂ (critical value)', 'The 1 − α/2 quantile of the standard normal distribution: with a two-sided test we reject H₀ for |t| larger than this. For α = 5% it is 1.96.'],
        zb: ['z₁₋β', 'The 1 − β quantile of the standard normal distribution; for 80% power 0.84, for 90% 1.28.'],
        se: ['SE (standard error)', 'The sampling standard deviation of the effect estimate: √(σ₁²/n₁ + σ₀²/n₀).'],
        c: ['c₁, c₀, cₕ (unit cost)', 'The cost of including a treated (c₁), a control (c₀) subject, or one in stratum h (cₕ).'],
        B: ['B (budget)', 'The total amount that can be spent on the experiment: c₁n₁ + c₀n₀ = B.'],
        W: ['Wₕ (stratum weight)', 'The proportion of stratum (segment) h in the population; the sum of the weights is 1.'],
        mu: ['μ, μₕ (average)', 'μₕ is the average of the outcome in stratum h, μ the population average.'],
        ybar: ['ȳ (sample average)', 'The average of the outcome in the group or stratum indicated; ȳ_str is the stratified estimate Σ Wₕȳₕ.'],
        rbar: ['r̄ (average proportion)', 'For a binary outcome the average of the expected proportions of the two groups; the variance is r̄(1 − r̄).'],
        mg: ['m₁, m₀ (expected proportions)', 'For a binary outcome the expected proportion of the treated and the control group; their difference is the effect to be detected.'],
        tauhat: ['estimated effect (τ with a hat)', 'The difference of the treated and the control average; the index denotes the experimental design.'],
        tau: ['τ (direct effect)', 'The true effect of the treatment on the treated subject, without spillover.'],
        gm: ['γ (spillover)', 'The size of the spillover: this is how much the outcome of a subject changes if everybody in the village is treated (proportionally less if only a proportion s of the inhabitants is).'],
        s: ['sⱼ (proportion of the treated in the cluster)', 'The proportion of the treated among the inhabitants of village (cluster) j.'],
        u: ['uⱼ (cluster effect)', 'The common deviation of village j concerning all its inhabitants; its standard deviation gives the intra-cluster correlation.'],
        e: ['eᵢⱼ (individual noise)', 'The individual deviation of inhabitant i, independent of the others.'],
        yij: ['yᵢⱼ', 'The outcome of inhabitant i of village j.'],
        xij: ['xᵢⱼ', 'Whether inhabitant i of village j received treatment (1 or 0).'],
        rho: ['ρ (intra-cluster correlation, ICC)', 'The part of the variance of the outcome that comes from the differences between the clusters: Var(u)/(Var(u) + Var(e)).'],
        deff: ['DEFF (design effect)', 'Design effect: how many times larger the variance of the estimate becomes because of the cluster sample compared with an independent sample of the same size: 1 + (m − 1)ρ.'],
        m: ['m (cluster size)', 'The number of subjects in a cluster (village, branch).'],
        tk: ['tₖ', 'The t-statistic calculated for the difference of the group averages of covariate k.'],
        dk: ['dₖ (standardised difference)', 'The difference of the group averages of covariate k divided by the average standard deviation of the two groups; |d| < 0.1 is negligible.'],
        zbar: ['z̄ₖ,₁, z̄ₖ,₀', 'The average of covariate k in the treated (1) and in the control group (0).'],
        sk: ['sₖ,₁, sₖ,₀', 'The sample standard deviation of covariate k in the treated and in the control group.'],
        x: ['x (treatment received)', 'Whether the subject actually received treatment (1) or not (0). With incomplete compliance it can differ from the randomisation.'],
        z: ['z (randomisation)', 'Which group the subject was randomised into (1: treatment, 0: control). This is random, the treatment actually received is not necessarily so.'],
        y: ['y (outcome)', 'The outcome measured in the experiment, on which we are looking for the effect.'],
        aitte: ['AITTE (average intent-to-treat effect)', 'The difference of the averages of the groups according to the randomisation: the effect of offering the treatment. With random assignment it can be estimated without bias.'],
        late: ['LATE (local average treatment effect)', 'The effect on those who received treatment because of the randomisation: the AITTE divided by the difference of the proportions taking up the treatment.'],
        h: ['h₁, h₀ (Hawthorne effect)', 'The change of behaviour because of being observed in the treated (h₁) and in the control group (h₀).'],
        pi: ['π (placebo effect)', 'The change of the outcome of the treated merely because they know they receive treatment.'],
        j: ['j (John Henry effect)', 'The change of the outcome of the controls because they know they have been left out of the treatment.'],
        lam: ['λ (Lagrange multiplier)', 'The shadow price of the budget constraint: how much the variance would decrease from one unit of additional budget.'],
        Phi: ['Φ (standard normal distribution function)', 'Φ(v) = P(Z ≤ v), where Z is standard normal.'],
        var: ['Variance', 'The variance of the estimate; the aim of the planning is to minimise this.'],
      },
      symbols: [
        [String.raw`z_\{1-\\alpha/2\}`, 'za'], [String.raw`z_\{1-\\beta\}`, 'zb'], [String.raw`\\Delta(?:_\{\\min\})?`, 'Delta'],
        [String.raw`\\sigma(?:_[01hk])?`, 'sigma'], [String.raw`\\alpha(?![A-Za-z])`, 'alpha'], [String.raw`\\beta(?![A-Za-z])`, 'beta'],
        [String.raw`n_\{\\text\{eff\}\}`, 'neff'], [String.raw`(?<![A-Za-z\\])n_[01h]`, 'ng'], [String.raw`(?<![A-Za-z\\_^])n(?![A-Za-z{_])`, 'n'],
        [String.raw`(?<![A-Za-z\\{_^])p(?:\^\*)?(?![A-Za-z_])`, 'p'], [String.raw`(?<![A-Za-z\\])c_[01hk]`, 'c'], [String.raw`(?<![A-Za-z\\{_^])B(?![A-Za-z])`, 'B'],
        [String.raw`(?<![A-Za-z\\])W_[hk]`, 'W'], [String.raw`\\mu(?:_h)?`, 'mu'], [String.raw`\\bar y_(?:\{(?:\\text\{[^{}]*\}|[01])\}|[01h])`, 'ybar'], [String.raw`\\bar r`, 'rbar'],
        [String.raw`(?<![A-Za-z\\])m_[01]`, 'mg'], [String.raw`\\hat\\tau(?:_[AB])?`, 'tauhat'], [String.raw`\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\gamma(?![A-Za-z])`, 'gm'],
        [String.raw`(?<![A-Za-z\\])s_j`, 's'], [String.raw`(?<![A-Za-z\\])u_j`, 'u'], [String.raw`(?<![A-Za-z\\])e_\{ij\}`, 'e'], [String.raw`(?<![A-Za-z\\])y_\{ij\}`, 'yij'], [String.raw`(?<![A-Za-z\\])x_\{ij\}`, 'xij'],
        [String.raw`\\rho(?![A-Za-z])`, 'rho'], [String.raw`\\text\{DEFF\}`, 'deff'], [String.raw`(?<![A-Za-z\\{_^])m(?![A-Za-z_])`, 'm'],
        [String.raw`(?<![A-Za-z\\])t_k`, 'tk'], [String.raw`(?<![A-Za-z\\])d_[k1]`, 'dk'], [String.raw`\\bar z_\{k,[01]\}`, 'zbar'], [String.raw`(?<![A-Za-z\\])s_\{k,[01]\}`, 'sk'],
        [String.raw`\\text\{AITTE\}`, 'aitte'], [String.raw`\\text\{LATE\}`, 'late'], [String.raw`(?<![A-Za-z\\])h_[01]`, 'h'], [String.raw`\\pi(?![A-Za-z])`, 'pi'], [String.raw`(?<=\+ )j(?=\\big)`, 'j'],
        [String.raw`(?<![A-Za-z\\{_^(])x(?![A-Za-z_^])`, 'x'], [String.raw`(?<![A-Za-z\\{_^])z(?![A-Za-z_^])`, 'z'], [String.raw`(?<![A-Za-z\\{_^])y(?![A-Za-z_^])`, 'y'],
        [String.raw`\\mathrm\{SE\}(?:_\{\\text\{SRS\}\})?`, 'se'], [String.raw`\\lambda`, 'lam'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\mathrm\{Var\}`, 'var'],
      ],
      terms: [
        ['statistical power', 'Statistical power', 'The probability that the test detects (rejects H₀ for) an effect of a given size that really exists. Usual target: 80% or 90%.'],
        ['significance level', 'Significance level', 'The permitted probability of the type I error (α).'],
        ['type I error', 'Type I error', 'False positive: we reject H₀ (find an effect) although there is no effect. Its probability is α.'],
        ['type II error', 'Type II error', 'False negative: we do not reject H₀ although there is an effect. Its probability is β.'],
        ['sample size calculation', 'Sample size calculation (power calculation)', 'Calculating how many subjects are needed to detect a given effect with a given power and significance level.'],
        ['effect to be detected', 'Effect to be detected (Δ)', 'The smallest effect that we still want to find with the experiment; the input of the sample size calculation.'],
        ['minimum detectable effect', 'Minimum detectable effect', 'For a given n the smallest effect that the experiment detects with the required power: (z₁₋α/₂ + z₁₋β)·SE.'],
        ['Neyman allocation', 'Neyman allocation', 'In a stratified sample the sample size of a stratum is proportional to the weight and the standard deviation of the stratum: nₕ ∝ Wₕσₕ.'],
        ['optimal stratification', 'Optimal stratification', 'Dividing the sample between the strata so that the variance of the estimate is minimal (Neyman allocation).'],
        ['stratified', 'Stratified (blocked) randomisation', 'We divide the subjects into strata by a covariate, and randomise separately in each stratum.'],
        ['covariate balance', 'Covariate balance', 'The similarity of the covariates of the treated and the control group; a check of the success of the randomisation.'],
        ['standardised difference', 'Standardised difference', 'The difference of the group averages divided by the standard deviation; a measure independent of the sample size, |d| < 0.1 is negligible.'],
        ['covariate', 'Covariate', 'A characteristic of the subject measured before the treatment; the treatment cannot affect it.'],
        ['compliance', 'Compliance', 'Whether the subject gets the treatment to which it was randomised.'],
        ['intent-to-treat', 'Intent-to-treat effect (AITTE)', 'The difference of the groups according to the randomisation, regardless of the treatment actually received: the effect of offering the treatment.'],
        ['spillover', 'Spillover (extraneous effect)', 'The treatment affects other, untreated subjects too; it violates the SUTVA assumption.'],
        ['cluster randomisation', 'Cluster randomisation', 'We randomise whole groups (villages, branches, classes) to treatment, not individuals.'],
        ['two-stage design', 'Two-stage design', 'First we randomise clusters into treated and pure control clusters, then individuals within the treated clusters; in this way both the direct effect and the spillover can be estimated.'],
        ['design effect', 'Design effect (DEFF)', 'The increase of the variance because of the cluster sample: 1 + (m − 1)ρ.'],
        ['intra-cluster correlation', 'Intra-cluster correlation (ICC)', 'How similar the outcomes of two subjects are in the same cluster; the share of the variance between the clusters.'],
        ['attrition', 'Attrition', 'Some of the subjects drop out in the course of the experiment, so their outcome cannot be measured.'],
        ['Manski', 'Manski bounds', 'The lower and the upper bound of the effect if we fill in the missing outcomes with the worst and the best possible value (Manski 1990).'],
        ['Lee bound', 'Lee bounds', 'Bounds for the effect obtained by trimming the observations of the group with less attrition (Lee 2009).'],
        ['placebo', 'Placebo effect', 'The behaviour (or the reported outcome) of the treated changes because they know they receive treatment.'],
        ['Hawthorne', 'Hawthorne effect', 'The subjects change their behaviour because they are observed (Western Electric, 1924–1932).'],
        ['John Henry', 'John Henry effect', 'The members of the control group want to prove themselves because they know they have been left out of the treatment (Saretsky 1972).'],
        ['blinding', 'Blinding', 'The subject (with double blinding the researcher too) does not know which group they belong to.'],
        ['pre-registration', 'Pre-registration', 'Recording the hypotheses, outcomes and methods of analysis before the experiment, so that they cannot be picked and chosen afterwards.'],
        ['A/B test', 'A/B test', 'Online experiment: two versions of the website or application are shown to the users at random, and for example the purchase rates are compared.'],
        ['field experiment', 'Field experiment', 'A randomised experiment carried out in a real environment on real participants.'],
        ['Lagrange', 'Lagrange method', 'Constrained optimisation: we add the constraint to the objective function λ times, and set the derivatives to zero.'],
        ['selection bias', 'Selection bias', 'The difference between the groups that existed to begin with: E(y⁰ | x = 1) − E(y⁰ | x = 0).'],
        ['SUTVA', 'SUTVA (stable unit treatment value assumption)', 'The outcome of the subject depends only on its own treatment (there is no spillover), and the treatment is of one kind.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizPower(c.querySelector('#viz-power')); vizAlloc(c.querySelector('#viz-alloc')); vizStrat(c.querySelector('#viz-strat'));
      vizBalance(c.querySelector('#viz-balance')); vizSpill(c.querySelector('#viz-spill')); vizMissing(c.querySelector('#viz-missing'));
      wireJumps(c);
    },
  };
})();
