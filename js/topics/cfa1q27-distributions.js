/* CFA Level I 2027 · Quantitative Methods · Module 6: Statistical Distributions for Financial Asset Prices and Returns
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, table, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, normPdf, tCdf } = KT.tools;
  const comb = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };

  function vizLattice(root) {
    const f = frame(root, 'Where can the price get in a few steps?', 'The price is 50, and in each step it rises or falls by the same percentage. The final price depends only on the number of rises, not on their order.');
    const n = slider(f.ctr, { label: 'Number of steps', min: 1, max: 8, step: 1, value: 3, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Size of a step', min: 0.02, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a rise', min: 0.05, max: 0.95, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const N = n.value, u = 1 + h.value, d = 1 - h.value, S = (t, k) => 50 * u ** k * d ** (t - k), pr = k => comb(N, k) * p.value ** k * (1 - p.value) ** (N - k), seg = [];
      for (let t = 0; t < N; t++) for (let k = 0; k <= t; k++) { seg.push({ type: 'segment', from: [t, S(t, k)], to: [t + 1, S(t + 1, k + 1)], color: MUTED, width: 1.2 }, { type: 'segment', from: [t, S(t, k)], to: [t + 1, S(t + 1, k)], color: MUTED, width: 1.2 }); }
      const K = Array.from({ length: N + 1 }, (_, k) => k), E = K.reduce((s, k) => s + pr(k) * S(N, k), 0), best = K.reduce((a, k) => pr(k) > pr(a) + 1e-12 ? k : a, 0);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [-0.2, N + 0.3], label: 'Step', format: n0, ticks: K }, y: { domain: [S(N, 0) * 0.94, S(N, N) * 1.05], label: 'Price', format: n0 }, legend: [{ label: 'final price; the size of the dot is its probability', color: C1 }], series: [...seg, ...K.map(k => ({ type: 'points', data: [[N, S(N, k)]], color: k === best ? C2 : C1, r: 3 + 13 * Math.sqrt(pr(k)) }))] });
      f.plot.insertAdjacentHTML('beforeend', table(['Number of rises', 'Orders', 'Probability', 'Price'], [...K].reverse().map(k => [k, n0(comb(N, k)), p1(pr(k)), n2(S(N, k))]), [N - best]));
      f.out.innerHTML = `<span>Expected price: <b>${n2(E)}</b></span><span>Expected number of rises: <b>${n2(N * p.value)}</b>, variance <b>${n2(N * p.value * (1 - p.value))}</b></span>`;
      explain(f.calc, [
        [`The most probable case, ${best} rise${best === 1 ? '' : 's'} (${n0(comb(N, best))} possible order${comb(N, best) === 1 ? '' : 's'}):`, T`\binom{${N}}{${best}}\cdot ${F(p.value, 2)}^{${best}}\cdot ${F(1 - p.value, 2)}^{${N - best}} = ${P(pr(best), 1)}`],
        ['The price there:', T`50\cdot ${F(u, 2)}^{${best}}\cdot ${F(d, 2)}^{${N - best}} = ${F(S(N, best))}`],
        ['Expected growth of a step, and the expected price from it:', T`${F(p.value, 2)}\cdot ${F(h.value, 2)} - ${F(1 - p.value, 2)}\cdot ${F(h.value, 2)} = ${P((2 * p.value - 1) * h.value, 2)},\qquad 50\cdot ${F(1 + (2 * p.value - 1) * h.value, 4)}^{${N}} = ${F(E)}`],
      ]);
    }
    upd();
  }

  function vizPoisson(root) {
    const f = frame(root, 'How many breakdowns should we be prepared for?', 'The payment system of a bank breaks down a few times a year, at random. How many repair teams should be on contract?');
    const l = slider(f.ctr, { label: 'Average number a year, λ', min: 0.1, max: 8, step: 0.1, value: 1.5, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Period, years', min: 0.25, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'We are prepared for', min: 0, max: 12, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const L = l.value * t.value, q = []; let x = Math.exp(-L); for (let k = 0; k <= 45; k++) { q.push(x); x = x * L / (k + 1); }
      const M = Math.max(8, Math.min(40, Math.ceil(L + 4 * Math.sqrt(L)))), ok = q.slice(0, c.value + 1).reduce((a, b) => a + b, 0), W = Math.max(6, Math.min(26, 420 / (M + 1)));
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [-0.7, M + 0.7], label: 'Number of breakdowns', format: n0 }, y: { domain: [0, Math.max(...q) * 1.12], label: 'Probability', format: p0 }, legend: [{ label: 'we are prepared', color: C1 }, { label: 'more than expected', color: C2 }], series: q.slice(0, M + 1).map((v, k) => ({ type: 'segment', from: [k, 0], to: [k, v], color: k <= c.value ? C1 : C2, width: W })) });
      f.out.innerHTML = `<span>No breakdown: <b>${p1(q[0])}</b></span><span>We are sufficiently prepared: <b>${p1(ok)}</b></span><span>Not prepared: <b>${p1(1 - ok)}</b></span>`;
      explain(f.calc, [
        ['Expected number for the whole period:', T`\lambda t = ${F(l.value, 1)}\cdot ${F(t.value, 2)} = ${F(L, 2)}`],
        ['No event at all:', T`e^{-${F(L, 2)}} = ${P(q[0], 1)}`],
        ['The next probabilities always from the previous one:', T`P(k) = P(k-1)\cdot\frac{\lambda t}{k}:\quad P(1) = ${P(q[1], 1)},\ P(2) = ${P(q[2], 1)},\ P(3) = ${P(q[3], 1)}`],
        [`At most ${c.value}:`, T`\sum_{k=0}^{${c.value}}P(k) = ${P(ok, 1)}`],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'How rare is a very bad day?', 'We compare the bell curve with a distribution of the same volatility, but fatter tails (Student’s t). One year is 252 trading days.');
    const k = slider(f.ctr, { label: 'Fall, in standard deviations', min: 1, max: 6, step: 0.25, value: 4, format: n2 }, upd);
    const nu = slider(f.ctr, { label: 'Degrees of freedom (fewer: fatter tail)', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Daily standard deviation', min: 0.005, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    const yrs = q => { const y = 1 / (q * 252); return y < 1 ? n1(1 / (q)) + ' days' : y < 100 ? n1(y) + ' years' : n0(y) + ' years'; };
    function upd() {
      const v = nu.value, sc = Math.sqrt((v - 2) / v), N = x => normCdf(-x), S = x => tCdf(-x / sc, v), a = N(k.value), b = S(k.value), lg = z => Math.log10(z);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [1, 6], label: 'Fall, in standard deviations', format: n0, ticks: [1, 2, 3, 4, 5, 6] }, y: { domain: [-9, 0], label: 'Chance on a given day', format: z => z === 0 ? '1' : z >= -2 ? p0(10 ** z) : '1 in 10' + ['', '', '', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'][-Math.round(z)], ticks: [0, -1, -2, -3, -4, -5, -6, -7, -8, -9] }, legend: [{ label: 'normal', color: C1 }, { label: 'fat-tailed', color: C2 }], series: [{ type: 'line', data: linspace(1, 6, 80).map(x => [x, lg(N(x))]).filter(z => z[1] > -9.01), color: C1, width: 3 }, { type: 'line', data: linspace(1, 6, 80).map(x => [x, lg(S(x))]), color: C2, width: 3 }, { type: 'vline', value: k.value, color: MUTED }, { type: 'points', data: [[k.value, lg(b)]], color: C2, r: 6 }, { type: 'points', data: [[k.value, Math.max(-9, lg(a))]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>A fall of <b>${p1(k.value * s.value)}</b> or more</span><span>Normal: once in <b>${yrs(a)}</b></span><span>Fat-tailed: once in <b>${yrs(b)}</b></span>`;
      explain(f.calc, [
        ['Standardization: how many standard deviations from the average (here zero)?', T`z = \frac{-${P(k.value * s.value, 2)} - 0}{${P(s.value, 1)}} = -${F(k.value, 2)}`],
        ['Probability with the bell curve:', T`N(-${F(k.value, 2)}) = ${a.toExponential(2).replace(/e([+-])(\d+)/, (_, q, r) => T`\cdot 10^{${q === '-' ? '-' : ''}${r}}`)}`],
        ['With the fat-tailed distribution:', T`${b.toExponential(2).replace(/e([+-])(\d+)/, (_, q, r) => T`\cdot 10^{${q === '-' ? '-' : ''}${r}}`)},\quad\text{that is }${F(b / a, b / a > 10 ? 0 : 1)}\text{ times as often}`],
        ['Near the centre the two hardly differ. The mistake is made exactly where it hurts most.', null],
      ]);
    }
    upd();
  }

  function vizMedian(root) {
    const f = frame(root, 'The average investor and the typical one', 'Everybody invests 100 in the same risky fund, but each lives through a different future.');
    const m = slider(f.ctr, { label: 'Expected growth, μ', min: 0, max: 0.15, step: 0.01, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility, σ', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const a = m.value - s.value ** 2 / 2, me = 100 * Math.exp(m.value * t.value), md = 100 * Math.exp(a * t.value), sd = s.value * Math.sqrt(t.value), pl = normCdf(-a * t.value / sd), ab = normCdf(-sd / 2), G = linspace(0, 30, 60), hi = Math.min(3000, Math.max(200, 100 * Math.exp(m.value * 30) * 1.05));
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [0, hi], label: 'Wealth', format: n0 }, legend: [{ label: 'average wealth', color: C1 }, { label: 'median wealth', color: C2 }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: G.map(x => [x, 100 * Math.exp(m.value * x)]), color: C1, width: 3 }, { type: 'line', data: G.map(x => [x, 100 * Math.exp(a * x)]), color: C2, width: 3 }, { type: 'points', data: [[t.value, me]], color: C1, r: 6 }, { type: 'points', data: [[t.value, md]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Average: <b>${n1(me)}</b></span><span>Median: <b>${n1(md)}</b></span><span>Chance of a loss: <b>${p1(pl)}</b></span><span>Share of investors above the average: <b>${p0(ab)}</b></span>`;
      explain(f.calc, [
        ['Average of the log return for the whole period:', T`\Big(${F(m.value, 2)} - \frac{${F(s.value, 2)}^2}{2}\Big)\cdot ${t.value} = ${F(a * t.value, 4)}`],
        ['Median and expected value:', T`100\,e^{${F(a * t.value, 4)}} = ${F(md, 1)},\qquad 100\,e^{${F(m.value * t.value, 2)}} = ${F(me, 1)}`],
        ['Loss, if the log return is negative:', T`N\!\left(\frac{-${F(a * t.value, 4) < 0 ? `(${F(a * t.value, 4)})` : F(a * t.value, 4)}}{${F(s.value, 2)}\sqrt{${t.value}}}\right) = ${P(pl, 1)}`],
        [a < 0 ? 'The average grows, yet most investors lose: a few enormous winners pull the average up.' : 'A few very lucky investors pull the average above the typical result.', null],
      ]);
    }
    upd();
  }

  function vizRegime(root) {
    const f = frame(root, 'Two worlds mixed', 'In an expansion the average return is 10%, the standard deviation 8%. A recession is different. What do we see if we do not know which one is coming?');
    const q = slider(f.ctr, { label: 'Probability of a recession', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Average in a recession', min: -0.3, max: 0.1, step: 0.01, value: -0.05, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation in a recession', min: 0.05, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const a = 1 - q.value, b = q.value, E = a * 0.1 + b * m.value, wi = a * 0.0064 + b * s.value ** 2, be = a * (0.1 - E) ** 2 + b * (m.value - E) ** 2, sd = Math.sqrt(wi + be), g = linspace(-0.7, 0.5, 160), d = (x, mu, si) => normPdf((x - mu) / si) / si;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [-0.7, 0.5], label: 'Return', format: p0 }, y: { domain: [0, 8.4], label: 'Density', format: () => '' }, legend: [{ label: 'expansion', color: C3 }, { label: 'recession', color: C2 }, { label: 'mixture', color: C1 }], series: [{ type: 'line', data: g.map(x => [x, a * d(x, 0.1, 0.08)]), color: C3, width: 2, dash: '5 4' }, { type: 'line', data: g.map(x => [x, b * d(x, m.value, s.value)]), color: C2, width: 2, dash: '5 4' }, { type: 'line', data: g.map(x => [x, a * d(x, 0.1, 0.08) + b * d(x, m.value, s.value)]), color: C1, width: 3 }, { type: 'vline', value: E, color: MUTED }] });
      f.out.innerHTML = `<span>Mean: <b>${p2(E)}</b></span><span>Standard deviation: <b>${p2(sd)}</b></span><span>Part due to not knowing the state: <b>${p0(be / (wi + be))}</b> of the variance</span>`;
      explain(f.calc, [
        ['Total expected value:', T`${F(a, 2)}\cdot 10\% + ${F(b, 2)}\cdot(${P(m.value, 0)}) = ${P(E, 2)}`],
        ['Average of the variances within the states (in squared percent):', T`${F(a, 2)}\cdot 8^2 + ${F(b, 2)}\cdot ${F(100 * s.value, 0)}^2 = ${F(1e4 * wi, 1)}`],
        ['Variance between the state averages:', T`${F(a, 2)}\cdot(${F(10 - 100 * E, 2)})^2 + ${F(b, 2)}\cdot(${F(100 * (m.value - E), 2)})^2 = ${F(1e4 * be, 1)}`],
        ['The two together, square root:', T`\sqrt{${F(1e4 * (wi + be), 1)}} = ${F(100 * sd, 2)}\%`],
      ]);
    }
    upd();
  }

  function vizTwice(root) {
    const f = frame(root, 'What is a second opinion worth?', 'A model gives warning of firms in trouble. Now several models give warning at the same time.');
    const a = slider(f.ctr, { label: 'Firms in trouble', min: 0.01, max: 0.5, step: 0.01, value: 0.05, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'A troubled firm gets a warning', min: 0.5, max: 0.99, step: 0.01, value: 0.8, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'A healthy firm gets a warning', min: 0.01, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Number of independent warnings', min: 1, max: 5, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const lr = s.value / e.value, od = a.value / (1 - a.value), po = k => { const o = od * lr ** k; return o / (1 + o); }, K = [0, 1, 2, 3, 4, 5], v = po(n.value);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [-0.5, 5.5], label: 'Number of warnings', format: n0, ticks: K }, y: { domain: [0, 1.05], label: 'Probability of trouble', format: p0 }, series: K.map(k => ({ type: 'segment', from: [k, 0], to: [k, po(k)], color: k === n.value ? C2 : C1, width: 30 })) });
      f.out.innerHTML = `<span>After ${n.value} warning${n.value > 1 ? 's' : ''}: <b>${p1(v)}</b></span><span>After one: <b>${p1(po(1))}</b></span><span>One warning multiplies the odds by <b>${n1(lr)}</b></span>`;
      explain(f.calc, [
        ['Opinion before the warning, as odds:', T`\frac{${F(a.value, 2)}}{${F(1 - a.value, 2)}} = ${F(od, 4)}`],
        ['A warning is this many times as frequent among troubled firms:', T`\frac{${F(s.value, 2)}}{${F(e.value, 2)}} = ${F(lr, 2)}`],
        ['New odds, turned back into probability:', T`${F(od, 4)}\cdot ${F(lr, 2)}^{${n.value}} = ${F(od * lr ** n.value, 3)}\ \Rightarrow\ \frac{${F(od * lr ** n.value, 3)}}{1 + ${F(od * lr ** n.value, 3)}} = ${P(v, 1)}`],
        ['This is only true if the models err independently. Two models built on the same data are almost one single opinion.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/distributions',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 6',
    title: 'Statistical Distributions for Prices and Returns',
    lead: 'What is the chance that the price will be lower in two years than today? How many breakdowns should a bank expect? If a model gives warning of bankruptcy, how much should we believe it? The answer to all of these starts with choosing the shape of chance. In this module we get to know the most important shapes, and also where they deceive us.',
    tex: T`\ln\frac{S_T}{S_0}\sim N\!\Big(\big(\htmlClass{c-beta}{\mu} - \tfrac{1}{2}\htmlClass{c-prem}{\sigma}^2\big)T,\ \htmlClass{c-prem}{\sigma}^2T\Big)`,
    legend: [['c-beta', 'expected growth'], ['c-prem', 'volatility']],
    story: [
      ['ds-disc', '<path d="M8 54 H112" stroke="currentColor" stroke-width="3"/><g stroke="currentColor" stroke-width="10"><path d="M22 54 V44"/><path d="M40 54 V26"/><path d="M78 54 V32"/><path d="M96 54 V46"/></g><path d="M59 54 V12" stroke="var(--hero-accent)" stroke-width="10"/>', 'Counting', 'Binomial, Poisson'],
      ['ds-norm', '<path d="M6 54 C36 54 40 10 60 10 C80 10 84 54 114 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 54 C20 54 28 50 34 42 V54 Z" fill="var(--hero-accent)"/>', 'Normal', 'And its thin tails'],
      ['ds-log', '<path d="M10 54 C18 54 22 8 34 10 C46 12 54 48 112 53" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 6 V56" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/><path d="M52 6 V56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Lognormal', 'Median and mean of prices'],
      ['ds-bayes', '<rect x="10" y="8" width="100" height="46" fill="none" stroke="currentColor" stroke-width="3"/><rect x="10" y="8" width="18" height="46" fill="currentColor" opacity=".45"/><path d="M10 20 H28 M28 42 H110" stroke="currentColor" stroke-width="3"/><rect x="28" y="42" width="82" height="12" fill="var(--hero-accent)"/>', 'Conditions', 'What do we know already?'],
    ],
    secs: [
      ['ds-theory', 'Theory', 'Theory: the shape of chance', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Random variable</b><p>A number whose value depends on chance, for example next year’s return.</p></div>
<div><b>Distribution</b><p>The possible values and their probabilities.</p></div>
<div><b>Discrete</b><p>Its values can be counted: the number of defaults.</p></div>
<div><b>Continuous</b><p>It can take any value in an interval: a return.</p></div>
<div><b>Cumulative distribution function</b><p>$F(x) = P(X\le x)$: probability of at most x.</p></div>
<div><b>Expected value</b><p>Average weighted by probability.</p></div>
<div><b>Conditional</b><p>With certain information already known.</p></div>
<div><b>Unconditional</b><p>On the average of all cases.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1898 <b>Ladislaus Bortkiewicz</b> published a strange table: how many Prussian cavalry soldiers were kicked to death by horses, by army corps and year. The average was 0.61. The number of years with zero, one, two, three deaths agreed almost exactly with a formula which <b>Siméon Poisson</b> had written down sixty years before. The accidents seemed cruel and arbitrary, but together they formed a regular pattern. Banks today describe their operational losses with the same formula. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: choose by the mechanism</h3>
<p>A distribution should not be chosen by its beauty, but by <b>how the number comes about</b>. Yes or no many times: binomial. Rare events in time: Poisson. The <i>sum</i> of many small effects: normal. The <i>product</i> of many small effects: lognormal.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Events are independent.</b> The binomial and Poisson formulas need this. Bankruptcies, however, come in clusters in a recession, so the true tail is fatter.</p>
<p><b>2. Returns are normal.</b> It is a tolerable approximation for a year, a dangerous one for a day.</p>
<p><b>3. Volatility and expected growth are constant.</b> If the market has calm and stormy states, a mixture gives a better description.</p>
<p><b>4. Signals are independent in Bayesian updating.</b> If they come from the same source, we count the same news twice.</p>
</div>`],
      ['ds-scen', 'Scenarios', 'Moments from scenarios', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Expected value</span>$$E[X] = \sum p_i x_i$$</div>
<div class="fcard"><span class="flabel">Variance</span>$$\footnotesize Var(X) = \sum p_i(x_i - E[X])^2$$</div>
</div>
<p>There is no $n - 1$ here, because we are not estimating from a sample: the probabilities are taken as known. For the covariance of two assets the product of their deviations stands in place of the square.</p>
<h3>If the state itself is uncertain</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Total expected value</span>$$\footnotesize E[X] = \sum P(S_i)\,E[X\mid S_i]$$</div>
<div class="fcard"><span class="flabel">Total variance</span>$$\footnotesize E\big[Var(X\mid S)\big] + Var\big(E[X\mid S]\big)$$</div>
</div>
<p>The first term is the uncertainty <b>within</b> the states, the second the uncertainty <b>between</b> them. If tomorrow somebody told us the state of the economy, the second term would disappear.</p>
<viz regime>`],
      ['ds-disc', 'Counting', 'Counting: binomial and Poisson', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Binomial: k successes out of n</span>$$\footnotesize P(k) = \binom{n}{k}p^k(1 - p)^{n - k}$$</div>
<div class="fcard"><span class="flabel">Poisson: k events</span>$$P(k) = \frac{\lambda^k e^{-\lambda}}{k!}$$</div>
</div>
<p>$\binom{n}{k}$ counts in how many orders $k$ successes may occur. The expected value of a binomial variable is $np$, its variance $np(1 - p)$. For the Poisson distribution both are $\lambda$: this can also be used for checking. If the variance of the data is much larger than their mean, then events come in clusters.</p>
<viz lattice>
<viz poisson>
<div class="box key"><p>The chance that <b>nothing</b> happens in t years: $e^{-\lambda t}$. This is the probability that a company survives, if $\lambda$ is its yearly default intensity.</p></div>`],
      ['ds-norm', 'Normal', 'The normal distribution and its relatives', T`
<table class="t"><tr><th>Distribution</th><th>Where from?</th><th>What for?</th></tr>
<tr><td><b>Uniform</b></td><td>every value is equally probable</td><td>raw material of random numbers</td></tr>
<tr><td><b>Normal</b></td><td>sum of many small independent effects</td><td>returns over longer periods, sample means</td></tr>
<tr><td><b>Logistic</b></td><td>similar bell with fatter tails</td><td>yes or no models, such as default</td></tr>
<tr><td><b>Student’s t</b></td><td>the normal, if the standard deviation is also only estimated</td><td>small samples, fat-tailed returns</td></tr></table>
<div class="fgrid"><div class="fcard"><span class="flabel">Standardization</span>$$Z = \frac{X - \mu}{\sigma}$$</div></div>
<p>About 68% of the values are within 1, 95% within 2, and 99.7% within 3 standard deviations. More exactly 95% belongs to 1.96, 99% to 2.58.</p>
<viz tail>`],
      ['ds-log', 'Lognormal', 'Why is the price not normal?', T`
<ol class="steps">
<li><b>It cannot be negative</b><p>The normal distribution would allow it.</p></li>
<li><b>It is skewed to the right</b><p>It can fall by 100% at most, but may rise by 500%.</p></li>
<li><b>Changes are proportional</b><p>A share of 200 moves twice as much in euros as one of 100, but the same in percent.</p></li>
<li><b>It is a product</b><p>Price = opening price × many daily factors. The logarithm of a product is a sum, and that approaches the normal distribution.</p></li>
</ol>
<div class="fgrid">
<div class="fcard"><span class="flabel">Median</span>$$S_0\,e^{(\mu - \sigma^2/2)T}$$</div>
<div class="fcard"><span class="flabel">Expected value</span>$$S_0\,e^{\mu T}$$</div>
</div>
<viz median>
<details class="derive"><summary>Where does $-\sigma^2/2$ come from?</summary><p>The exponential function is convex: a swing upwards adds more than an equal swing downwards takes away. So $E[e^X] = e^{m + \sigma^2/2}$, where $m$ is the average of the log return. For the expected price to be exactly $S_0 e^{\mu T}$, the average of the log return must be lower than $\mu$, precisely by $\sigma^2/2$.</p></details>
<div class="box warn"><p><b>Read what the question gives.</b> If $\mu$ is the expected growth of the price, subtract $\sigma^2/2$. If the average of the log return is given, there is nothing to subtract.</p></div>`],
      ['ds-bayes', 'Bayes', 'Bayes: updating an opinion', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Bayes’ formula</span>$$\footnotesize P(A\mid B) = \frac{P(B\mid A)\,P(A)}{P(B\mid A)\,P(A) + P(B\mid \bar A)\,P(\bar A)}$$</div></div>
<p>$P(A)$ is the <b>prior</b> opinion, before the news $B$, and $P(A\mid B)$ is the <b>posterior</b>. The denominator is the total probability of the news.</p>
<details class="derive"><summary>Derivation in two lines</summary><p>The joint probability can be written in two ways: $P(A\mid B)P(B) = P(B\mid A)P(A)$. We divide by $P(B)$, and that is all.</p></details>
<viz twice>
<div class="box key"><p>If the base rate is low, even a good test gives mostly false alarms. Think in <b>a thousand cases</b>, not in percentages.</p></div>`],
      ['ds-prac', 'In practice', 'How is it done in practice? How much reserve does a bank need for breakdowns?', T`
<ol class="steps">
<li><b>Collecting data</b><span class="who">operational risk</span><p>Ten years, 15 serious breakdowns: 1.5 a year on average.</p></li>
<li><b>Choosing the distribution</b><p>Rare, random in time: Poisson. Check: mean and variance of the yearly numbers are close to each other.</p></li>
<li><b>Size of losses</b><p>They cannot be negative, and a few are huge: lognormal. The two are combined by simulation.</p></li>
<li><b>Question</b><p>What is the annual loss that is exceeded only once in a thousand years?</p></li>
<li><b>Doubt</b><span class="who">validator</span><p>“Three of the breakdowns happened in the same month, after the same software update. Is this really independent?”</p></li>
<li><b>Answer</b><p>An extra scenario is made with clustered events, and the reserve is raised.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { regime: vizRegime, lattice: vizLattice, poisson: vizPoisson, tail: vizTail, median: vizMedian, twice: vizTwice },
    qa: [
      ['A model with 80% accuracy gives warning of bankruptcy. Why is the probability of bankruptcy not 80%?', 'Because the base rate is low. Out of 1,000 firms 50 are in trouble, and 40 of them get a warning. Out of the 950 healthy ones 95 get a false warning. So only 40 of 135 warnings are true, about 30%. The 80% is P(warning | trouble), while the question is P(trouble | warning). Swapping the two is called neglecting the base rate.', ['low base rate', '40 out of 135', 'two different conditional probabilities']],
      ['Why is the lognormal distribution used for prices?', 'Because a price cannot be negative, changes are proportional, and the price is the product of many small factors. The logarithm of the product is a sum, which approaches the normal distribution, so the price is lognormal. It is skewed to the right, so its mean is above its median.', ['non-negative', 'product of factors', 'log is normal', 'mean > median']],
      ['Why is the median lower than the expected value, and what does this mean for an investor?', 'The expected value is raised by a few very large results, while the median is the middle result. The ratio of the two is e^(σ²T/2), so it grows with volatility and time. The typical investor therefore gets less than the average. With large volatility the average may grow while most investors lose.', ['skewness', 'ratio e^(σ²T/2)', 'typical result below average']],
      ['What are the two components of the total variance?', 'The first is the average of the conditional variances: how uncertain we are within a given state. The second is the variance of the conditional means: how much the states differ from each other. If the state becomes known, the second disappears. Therefore good economic forecasts reduce, but do not eliminate, uncertainty.', ['within states', 'between states', 'value of information']],
      ['When does the Poisson distribution lead to a mistake in modelling defaults?', 'The Poisson distribution assumes independent events and a constant rate. In a recession many companies fail at the same time, and one bankruptcy may cause another. The variance of the actual number is then greater than its mean, and years with many defaults are more frequent than in the model. Capital calculated from the model will be too low.', ['independence', 'clustering in recessions', 'variance > mean', 'too little capital']],
    ],
    probs: [
      ['Two assets, three states', 'Probabilities 0.3, 0.5, 0.2. Returns of A: 14, 7, −10; of B: 2, 4, 6 (%). Expected values, covariance, correlation?', [
        ['Expected values', T`$$E[A] = 4.2 + 3.5 - 2.0 = 5.7,\qquad E[B] = 0.6 + 2.0 + 1.2 = 3.8$$`],
        ['Covariance', T`$$0.3(8.3)(-1.8) + 0.5(1.3)(0.2) + 0.2(-15.7)(2.2) = -11.26$$`],
        ['Standard deviations', T`$$8.41\quad\text{and}\quad 1.40$$`],
        ['Correlation', T`$$\frac{-11.26}{8.41\cdot 1.40} = -0.956$$ B is almost a perfect counterweight.`]]],
      ['Binomial', 'A fund beats its benchmark in a quarter with a probability of 55%, independently. What is the chance that it wins at least three of five quarters?', [
        ['Three', T`$$10\cdot 0.55^3\cdot 0.45^2 = 0.3369$$`],
        ['Four and five', T`$$5\cdot 0.55^4\cdot 0.45 = 0.2059,\qquad 0.55^5 = 0.0503$$`],
        ['Total', T`$$59.3\%$$ A fund without any skill would do it with a probability of 50%: five quarters prove nothing.`]]],
      ['Lognormal price', 'S₀ = 100, expected growth 10%, volatility 20%, two years. Median, expected value, probability of a loss?', [
        ['Log return', T`$$(0.10 - 0.02)\cdot 2 = 0.16,\qquad 0.2\sqrt 2 = 0.2828$$`],
        ['Median, expected value', T`$$100e^{0.16} = 117.4,\qquad 100e^{0.20} = 122.1$$`],
        ['Loss', T`$$N\!\left(-\frac{0.16}{0.2828}\right) = N(-0.566) = 28.6\%$$`]]],
      ['Poisson and survival', '1.5 breakdowns a year on average: chance of none, and of at least two? A company has a default intensity of 2% a year: chance of default within 5 years?', [
        ['None', T`$$e^{-1.5} = 22.3\%$$`],
        ['At least two', T`$$1 - 0.2231 - 1.5\cdot 0.2231 = 44.2\%$$`],
        ['Default', T`$$1 - e^{-0.02\cdot 5} = 9.52\%$$`]]],
      ['Total variance', 'Expansion 60%: mean 10%, standard deviation 8%. Recession 40%: mean −5%, standard deviation 12%. Total standard deviation?', [
        ['Mean', T`$$0.6\cdot 10 - 0.4\cdot 5 = 4\%$$`],
        ['Within', T`$$0.6\cdot 64 + 0.4\cdot 144 = 96$$`],
        ['Between', T`$$0.6\cdot 6^2 + 0.4\cdot 9^2 = 54$$`],
        ['Together', T`$$\sqrt{96 + 54} = 12.2\%$$`]]],
      ['Bayes', '5% of firms get into trouble. A warning is given for 80% of these and for 10% of healthy ones. What is the chance of trouble after a warning, and after two independent ones?', [
        ['One', T`$$\frac{0.8\cdot 0.05}{0.8\cdot 0.05 + 0.1\cdot 0.95} = \frac{0.04}{0.135} = 29.6\%$$`],
        ['Two', T`$$\frac{0.64\cdot 0.05}{0.64\cdot 0.05 + 0.01\cdot 0.95} = \frac{0.032}{0.0415} = 77.1\%$$`]]],
    ],
    mcq: [
      ['For a lognormal distribution:', ['mean = median', 'mean > median', 'mean < median'], 1, 'Skewed to the right.'],
      ['Binomial, n = 10, p = 0.4. Variance:', ['2.4', '4.0', '6.0'], 0, 'np(1 − p).'],
      ['Mean of the log return 5%, standard deviation 20%. ln(E[S]/S₀):', ['3%', '5%', '7%'], 2, '0.05 + 0.04/2.'],
      ['Probability of an event within t years, with intensity λ:', ['λt', '1 − e^(−λt)', 'e^(−λt)'], 1, 'The complement of survival.'],
      ['The mean and the variance are equal in the case of the:', ['binomial distribution', 'Poisson distribution', 'uniform distribution'], 1, 'Both are λ.'],
      ['Return 8%, standard deviation 15%. Chance of a loss (normal):', ['about 16%', 'about 30%', 'about 47%'], 1, 'N(−0.533) = 29.7%.'],
      ['Within 1.96 standard deviations of the mean:', ['90%', '95%', '99%'], 1, 'Normal distribution.'],
      ['The number of possible orders of 2 rises in 4 steps:', ['4', '6', '8'], 1, '4!/(2!·2!).'],
      ['With fat tails, the normal distribution mostly errs in:', ['the frequency of extreme losses', 'the mean', 'the median'], 0, 'It underestimates them.'],
      ['The signal is equally frequent among good and bad firms. The posterior:', ['equals the prior', 'is 50%', 'is higher than the prior'], 0, 'It contains no information.'],
      ['The state becomes known. Which component of the variance disappears?', ['within states', 'between states', 'both'], 1, 'Var(E[X|S]) disappears.'],
      ['The number of defaults has a variance much larger than its mean. This points to:', ['clustering', 'independence', 'a uniform distribution'], 0, 'The Poisson assumption fails.'],
    ],
    sum: {
      formulas: [['k successes of n', T`$\binom nk p^k(1-p)^{n-k}$`, 'independent trials'], ['rare events in time', T`$\lambda^ke^{-\lambda}/k!$`, 'λ for the given period'], ['no event until t', T`$e^{-\lambda t}$`, 'constant intensity'], ['chance below a limit', T`$N\big(\tfrac{x - \mu}{\sigma}\big)$`, 'normal'], ['median of the price', T`$S_0e^{(\mu - \sigma^2/2)T}$`, 'μ: growth of the price'], ['updating an opinion', T`$\dfrac{P(B|A)P(A)}{P(B)}$`, 'total probability below']],
      mistakes: [['Subtracting σ²/2 when the mean of the log return is given.', 'It has already been subtracted.'], ['Leaving λ unchanged for a different period.', 'Multiply it by the length.'], ['Swapping P(A|B) and P(B|A).', 'Calculate with 1,000 cases.'], ['Leaving out the variance between states.', 'Total variance has two parts.']],
      terms: [['random variable', 'number depending on chance'], ['intensity', 'expected number of events per unit of time'], ['lognormal', 'its logarithm is normal'], ['prior, posterior', 'opinion before and after the news'], ['base rate', 'frequency without any signal'], ['regime', 'lasting state of the market']],
      goals: [['Unconditional moments', '<a href="#ds-scen">Part 1</a>, P1'], ['Discrete and continuous distributions', '<a href="#ds-disc">Part 2</a>, <a href="#ds-norm">Part 3</a>, <a href="#ds-log">Part 4</a>, T2–T3, T5, P2–P4'], ['Conditional moments, Bayes', '<a href="#ds-scen">Part 1</a>, <a href="#ds-bayes">Part 5</a>, T1, T4, P5–P6']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. In 2026 this material is spread over <a href="#/cfa1/trees">Probability Trees and Conditional Expectations</a> and <a href="#/cfa1/simulation">Simulation Methods</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { S: ['Share price', 'S₀ today, S_T at time T.'], mu: ['Expected growth', 'For the normal distribution: the mean.'], sig: ['Volatility', 'Standard deviation.'], T: ['Time in years', ''], lam: ['Intensity', 'Expected number of events in the period.'], p: ['Probability of success', ''], k: ['Number of successes or events', ''], n: ['Number of trials', ''], E: ['Expected value', ''], V: ['Variance', ''], Z: ['Standard normal variable', 'Mean 0, standard deviation 1.'], Si: ['State of the world', 'For example expansion or recession.'], pA: ['Prior probability', ''], pAB: ['Posterior probability', 'After the news B.'], pBA: ['Probability of the news if A is true', ''] },
    symbols: [[/P\(A\\mid B\)/, 'pAB'], [/P\(B\\mid A\)/, 'pBA'], [/(?<![A-Za-z\\])S_[0T]/, 'S'], ['S_i', 'Si'], [T`\mu`, 'mu'], [T`\sigma`, 'sig'], [T`\lambda`, 'lam'], [/(?<![A-Za-z\\])Var/, 'V'], ['Z', 'Z']],
    terms: [['odds', 'Probability divided by its complement: 20% means odds of 0.25.'], ['trading days', 'Days when the stock exchange is open, about 252 a year.'], ['default intensity', 'Expected number of defaults per year for a company that is still alive.'], ['convex', 'Curved upwards: the average of its values is above the value of the average.'], ['base rate', 'How frequent something is before any signal.'], ['validator', 'An independent expert who checks the models of others.']],
  });
})();
