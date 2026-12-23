/* CFA Level I 2027 · Quantitative Methods · Module 9: Simulation of Financial Asset Prices and Returns
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, table, F, P, FP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, rng, normal, normInv, mean, sdev } = KT.tools;

  // 120 hónap: nyugodt, válságos, nyugodt szakasz
  const HIST = (() => { const r = rng(21), a = []; for (let i = 0; i < 120; i++) { const bad = i >= 44 && i < 62; a.push((bad ? -1.6 : 0.8) + (bad ? 5.2 : 1.9) * normal(r)); } return a; })();

  function vizHist(root) {
    const f = frame(root, 'What does the window see?', 'Ten years of monthly returns of a fund, with a crisis in the fourth and fifth year. We estimate the risk of the next month from the past, but from how long a past?');
    const w = slider(f.ctr, { label: 'Length of the window, months', min: 24, max: 120, step: 6, value: 48, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const N = w.value, x = HIST.slice(120 - N), s = [...x].sort((a, b) => a - b), rk = (1 - c.value) * N, k = Math.max(1, Math.floor(rk + 1e-9)), fr = rk < 1 ? 0 : rk - k, q = s[k - 1] + (fr > 1e-9 ? fr * (s[k] - s[k - 1]) : 0), m = mean(x), sd = sdev(x), z = normInv(1 - c.value), nq = m + z * sd;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 121], label: 'Month', format: n0 }, y: { domain: [-18, 10], label: 'Return, %', format: n0 }, legend: [{ label: 'inside the window', color: C1 }, { label: 'not used', color: MUTED }, { label: 'limit of the loss', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, ...HIST.map((v, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, Math.max(-18, v)], color: i >= 120 - N ? C1 : MUTED, width: i >= 120 - N ? 3.4 : 1.6 })), { type: 'segment', from: [120 - N, q], to: [121, q], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Historical VaR: <b>${n2(-q)}%</b> in a month</span><span>With a bell curve from the same data: <b>${n2(-nq)}%</b></span><span>${N > 58 ? 'The window contains the crisis' : 'The window does not contain the crisis'}</span>`;
      explain(f.calc, [
        ['How many observations belong to the worst part?', T`(1 - ${F(c.value, 2)})\cdot ${N} = ${F(rk, 2)}`],
        [rk < 1 ? 'Less than one: we can only use the very worst month.' : fr > 1e-9 ? `Between the ${k}. and the ${k + 1}. worst month:` : `The ${k}. worst month:`, rk < 1 ? T`${F(s[0])}\%` : fr > 1e-9 ? T`${F(s[k - 1])} + ${F(fr, 2)}\cdot(${F(s[k])} - ${FP(s[k - 1])}) = ${F(q)}\%` : T`${F(q)}\%`],
        ['With the bell curve, from mean and standard deviation:', T`${F(m)} ${z < 0 ? '-' : '+'} ${F(Math.abs(z), 3)}\cdot ${F(sd)} = ${F(nq)}\%`],
        ['The method assumes no distribution, but it assumes something else: that the future will resemble the window we have chosen.', null],
      ]);
    }
    upd();
  }

  function vizPath(root) {
    const f = frame(root, 'One path, three options', 'The share costs 100. We move the random numbers of three months ourselves, as the computer does a thousand times. Volatility 20%, interest rate 4%.');
    const Z = [0.4, -1.1, 0.7].map((v, i) => slider(f.ctr, { label: `Z in month ${i + 1}`, min: -3, max: 3, step: 0.1, value: v, format: n1 }, upd));
    function upd() {
      const d = 0.02 / 12, h = 0.2 / Math.sqrt(12), S = [100]; Z.forEach(z => S.push(S[S.length - 1] * Math.exp(d + h * z.value)));
      const av = (S[1] + S[2] + S[3]) / 3, eu = Math.max(0, S[3] - 100), as = Math.max(0, av - 100), out = S.some(s => s < 95), ba = out ? 0 : eu;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 3], label: 'Month', format: n0, ticks: [0, 1, 2, 3] }, y: { domain: [Math.min(80, ...S) - 2, Math.max(120, ...S) + 2], label: 'Price', format: n0 }, legend: [{ label: 'path', color: C1 }, { label: 'strike price', color: C4 }, { label: 'barrier', color: C2 }, { label: 'average', color: C3 }], series: [{ type: 'hline', value: 100, color: C4 }, { type: 'hline', value: 95, color: C2 }, { type: 'segment', from: [0.6, av], to: [3, av], color: C3, width: 2 }, { type: 'line', data: S.map((s, i) => [i, s]), color: C1, width: 3 }, { type: 'points', data: S.map((s, i) => [i, s]), color: C1, r: 5 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['Option, strike 100', 'What does it look at?', 'Payoff'], [['European call', 'only the closing price', n2(eu)], ['Asian call', 'average of the three months', n2(as)], ['Knock-out call, barrier 95', 'closing price, if it never fell below 95', n2(ba)]]));
      f.out.innerHTML = `<span>Closing price: <b>${n2(S[3])}</b></span><span>Average: <b>${n2(av)}</b></span><span>Barrier: <b>${out ? 'touched' : 'not touched'}</b></span>`;
      explain(f.calc, [
        ['Monthly drift and monthly volatility:', T`\Big(0.04 - \frac{0.2^2}{2}\Big)\frac{1}{12} = 0.00167,\qquad \frac{0.2}{\sqrt{12}} = 0.0577`],
        ['The prices one after the other:', S.slice(1).map((s, i) => T`${F(S[i])}\,e^{0.00167 + 0.0577\cdot ${Z[i].value < 0 ? `(${F(Z[i].value, 1)})` : F(Z[i].value, 1)}} = ${F(s)}`).join(T`,\quad `)],
        ['Average:', T`\frac{${S.slice(1).map(s => F(s)).join(' + ')}}{3} = ${F(av)}`],
        ['This is only one path. Its price is the average of the payoffs of many thousand such paths, discounted.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Precisely wrong', 'We estimate by simulation the 99% one-day loss limit of a portfolio of 10 million. The true volatility is 1.5%, but we do not know this.');
    const lg = slider(f.ctr, { label: 'Number of runs', min: 2, max: 5, step: 0.25, value: 3, format: v => n0(Math.round(10 ** v)) }, upd);
    const s = slider(f.ctr, { label: 'Volatility assumed in the model', min: 0.006, max: 0.024, step: 0.001, value: 0.011, format: p1 }, upd);
    function upd() {
      const z = 2.3263, true_ = z * 0.015 * 1e4, mod = z * s.value * 1e4, phi = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), se = N => Math.sqrt(0.01 * 0.99 / N) / phi * s.value * 1e4, N = Math.round(10 ** lg.value), G = Array.from({ length: 61 }, (_, i) => 2 + i * 0.05);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [2, 5], label: 'Number of runs', format: v => n0(Math.round(10 ** v)), ticks: [2, 3, 4, 5] }, y: { domain: [0, 800], label: 'Loss limit, thousand', format: n0 }, legend: [{ label: 'where the simulation result falls (95%)', color: C1 }, { label: 'truth', color: C4 }], series: [{ type: 'area', data: G.map(g => [g, Math.max(0, mod - 1.96 * se(10 ** g)), Math.min(800, mod + 1.96 * se(10 ** g))]), color: C1, opacity: 0.25 }, { type: 'line', data: [[2, mod], [5, mod]], color: C1, width: 2.5 }, { type: 'hline', value: true_, color: C4 }, { type: 'vline', value: lg.value, color: MUTED }] });
      f.out.innerHTML = `<span>Result: <b>${n0(mod)} ± ${n0(1.96 * se(N))}</b> thousand</span><span>Truth: <b>${n0(true_)}</b> thousand</span><span>Error of the model: <b>${(mod - true_ >= 0 ? '+' : '−') + n0(Math.abs(mod - true_))}</b> thousand</span>`;
      explain(f.calc, [
        ['What the model converges to:', T`2.326\cdot ${P(s.value, 1)}\cdot 10{,}000 = ${F(mod, 0)}\ \text{thousand}`],
        ['Sampling error of the 1% percentile:', T`\frac{\sqrt{0.01\cdot 0.99/${F(N, 0)}}}{\varphi(2.326)}\cdot ${P(s.value, 1)}\cdot 10{,}000 = ${F(se(N), 1)}`],
        ['A hundred times more runs reduce this to a tenth. The distance from the truth, however, does not change:', T`${F(mod, 0)} - ${F(true_, 0)} = ${F(mod - true_, 0)}`],
      ]);
    }
    upd();
  }

  function vizCorr(root) {
    const f = frame(root, 'Two factors that know about each other', 'We make two related random numbers from two independent ones: a share index (volatility 2%) and a bond index (1%). Each point is a possible day.');
    const r = slider(f.ctr, { label: 'Correlation, ρ', min: -0.95, max: 0.95, step: 0.05, value: 0.7, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Weight of shares', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    let seed = 5; button(f, 'New run', () => { seed += 1; upd(); });
    function upd() {
      const g = rng(seed), X = [], q = Math.sqrt(1 - r.value ** 2); let first; for (let i = 0; i < 500; i++) { const a = normal(g), b = normal(g); if (!i) first = [a, b]; X.push([2 * a, r.value * a + q * b]); }
      const p = X.map(z => w.value * z[0] + (1 - w.value) * z[1]), th = Math.sqrt(4 * w.value ** 2 + (1 - w.value) ** 2 + 4 * w.value * (1 - w.value) * r.value), lim = [...p].sort((a, b) => a - b)[4];
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-7, 7], label: 'Share index, %', format: n0 }, y: { domain: [-4, 4], label: 'Bond index, %', format: n0 }, legend: [{ label: 'days', color: C1 }, { label: 'the five worst for the portfolio', color: C2 }], series: [{ type: 'points', data: X.filter((_, i) => p[i] > lim).map(z => [Math.max(-7, Math.min(7, z[0])), Math.max(-4, Math.min(4, z[1]))]), color: C1, r: 2.4 }, { type: 'points', data: X.filter((_, i) => p[i] <= lim).map(z => [Math.max(-7, Math.min(7, z[0])), Math.max(-4, Math.min(4, z[1]))]), color: C2, r: 5 }] });
      f.out.innerHTML = `<span>Volatility of the portfolio, simulated: <b>${n2(sdev(p))}%</b></span><span>By formula: <b>${n2(th)}%</b></span>`;
      explain(f.calc, [
        ['The first two independent numbers:', T`Z_1 = ${F(first[0])},\qquad Z_2 = ${F(first[1])}`],
        ['Shares:', T`X_1 = 2\cdot ${FP(first[0])} = ${F(X[0][0])}\%`],
        ['Bonds: partly the same shock, partly their own:', T`X_2 = 1\cdot\big(${FP(r.value)}\cdot ${FP(first[0])} + \sqrt{1 - ${F(Math.abs(r.value))}^2}\cdot ${FP(first[1])}\big) = ${F(X[0][1])}\%`],
        ['Portfolio volatility by formula:', T`\sqrt{${F(w.value)}^2\cdot 4 + ${F(1 - w.value)}^2\cdot 1 + 2\cdot ${F(w.value)}\cdot ${F(1 - w.value)}\cdot ${FP(r.value)}\cdot 2} = ${F(th)}\%`],
      ]);
    }
    upd();
  }

  function vizBlock(root) {
    const f = frame(root, 'Why does the order matter in a bootstrap?', 'Bad months often come one after the other. If we draw months one by one, we shuffle them, and the bad series disappear. What if we draw whole blocks?');
    const L = slider(f.ctr, { label: 'Length of a block, months', min: 1, max: 12, step: 1, value: 1, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of neighbouring months', min: 0, max: 0.8, step: 0.1, value: 0.5, format: n1 }, upd);
    function sample(rho) { const g = rng(11), a = []; let x = 0; for (let i = 0; i < 360; i++) { x = i ? rho * x + Math.sqrt(1 - rho * rho) * normal(g) : normal(g); a.push(2 * x); } return a; }
    function boot(a, l) { const g = rng(100 + l), out = []; for (let b = 0; b < 1500; b++) { let s = 0, n = 0; while (n < 12) { const st = Math.floor(g() * (a.length - l + 1)); for (let k = 0; k < l && n < 12; k++, n++) s += a[st + k]; } out.push(s); } return sdev(out); }
    function upd() {
      const a = sample(r.value), K = Array.from({ length: 12 }, (_, i) => i + 1), B = K.map(l => boot(a, l)); let v = 12; for (let k = 1; k < 12; k++) v += 2 * (12 - k) * r.value ** k; const tr = 2 * Math.sqrt(v);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0.5, 12.5], label: 'Length of a block, months', format: n0, ticks: [1, 3, 6, 9, 12] }, y: { domain: [0, Math.max(tr, ...B) * 1.15], label: 'Volatility of a year, %', format: KT.tools.an }, legend: [{ label: 'bootstrap', color: C1 }, { label: 'truth', color: C4 }], series: [{ type: 'hline', value: tr, color: C4 }, { type: 'line', data: K.map((l, i) => [l, B[i]]), color: C1, width: 3 }, { type: 'points', data: [[L.value, B[L.value - 1]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Bootstrap: <b>${n1(B[L.value - 1])}%</b></span><span>Truth: <b>${n1(tr)}%</b></span><span>${B[L.value - 1] < 0.9 * tr ? `Underestimates by <b>${p0(1 - B[L.value - 1] / tr)}</b>` : 'Close to the truth'}</span>`;
      explain(f.calc, [
        [`One run: ${Math.ceil(12 / L.value)} block${L.value === 12 ? '' : 's'} drawn with replacement, until 12 months are filled. The sum is the return of one possible year. We repeat this 1,500 times, and take the standard deviation.`, null],
        ['Truth, from the known process:', T`2\%\cdot\sqrt{12 + 2\sum_{k=1}^{11}(12 - k)\cdot ${F(r.value, 1)}^k} = ${F(tr, 1)}\%`],
        ['Within a block the order is preserved, so a longer block keeps more of the relationship. Blocks that are too long, however, leave few different ones to draw from.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/simulation',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 9',
    title: 'Simulation of Asset Prices and Returns',
    lead: 'There are questions for which there is no formula: how much could a complicated portfolio lose, what is an option worth that looks at the average price, will the pension be enough? In these cases we play the future: not once, but ten thousand times. In this module we compare three ways of playing: with the past, with redrawing, and with an imagined world.',
    tex: T`S_{t+\Delta t} = S_t\,e^{(\htmlClass{c-beta}{\mu - \frac{1}{2}\sigma^2})\Delta t\,+\,\htmlClass{c-prem}{\sigma\sqrt{\Delta t}\,Z}}`,
    legend: [['c-beta', 'drift'], ['c-prem', 'chance']],
    story: [
      ['sm-hist', '<path d="M8 10 V54 H112" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 30 L28 22 L40 28 L52 48 L64 40 L78 24 L92 28 L108 16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="52" cy="48" r="6" fill="var(--hero-accent)"/>', 'Historical', 'The past plays again'],
      ['sm-boot', '<circle cx="34" cy="36" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="26" cy="38" r="5" fill="currentColor"/><circle cx="40" cy="32" r="5" fill="currentColor"/><circle cx="36" cy="46" r="5" fill="currentColor"/><path d="M54 18 C70 4 90 8 96 28 M88 22 L97 32 L104 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="96" cy="46" r="6" fill="var(--hero-accent)"/>', 'Bootstrap', 'Drawing with replacement'],
      ['sm-mc', '<path d="M8 34 L28 28 L48 36 L68 20 L88 22 L112 8 M8 34 L28 38 L48 30 L68 38 L88 32 L112 40" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 34 L28 42 L48 44 L68 50 L88 46 L112 56" fill="none" stroke="var(--hero-accent)" stroke-width="3.5"/>', 'Monte Carlo', 'An imagined world'],
      ['sm-acc', '<circle cx="60" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="3"/><g fill="var(--hero-accent)"><circle cx="80" cy="16" r="4"/><circle cx="84" cy="20" r="4"/><circle cx="78" cy="22" r="4"/></g>', 'Accuracy', 'Precise, but right?'],
    ],
    secs: [
      ['sm-theory', 'Theory', 'Theory: playing the future', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Simulation</b><p>Producing many possible futures, evaluating each, and examining the results.</p></div>
<div><b>Risk factor</b><p>What moves the value of the position: a return, an interest rate, an exchange rate.</p></div>
<div><b>Scenario</b><p>One possible set of the risk factors.</p></div>
<div><b>Path</b><p>The whole route of a price until the horizon.</p></div>
<div><b>Value at risk (VaR)</b><p>A loss that is not exceeded with a given probability.</p></div>
<div><b>Drift</b><p>The systematic part of the movement.</p></div>
<div><b>Path-dependent</b><p>The payoff depends not only on the end, but also on the route.</p></div>
<div><b>Resampling</b><p>Drawing new samples from our own sample.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1946 the mathematician <b>Stanislaw Ulam</b> was recovering from an illness, and playing solitaire. What is the chance that a game can be completed? He tried combinatorics, then realised that it would be simpler to play a hundred games and count. He told this to <b>John von Neumann</b>, and soon they were calculating the paths of neutrons in the same way on one of the first computers. The code name came from the casino of Monte Carlo, where Ulam’s uncle liked to gamble. <span class="small">(Extra background, not exam material.)</span></p>
<h3>When is it needed?</h3>
<p>When there is no closed formula: the payoff depends on the route, many factors act together, or the distribution is unusual. If there is a formula, use the formula: it is faster and exact.</p>
<h3>The key idea: the same frame three times</h3>
<ol class="steps">
<li><b>Goal and inputs</b><p>What are we asking, and what moves the result?</p></li>
<li><b>Scenarios</b><p>This is the only step where the three methods differ.</p></li>
<li><b>Valuation</b><p>What is our portfolio worth in each scenario?</p></li>
<li><b>Summary</b><p>Average, standard deviation, percentile, histogram.</p></li>
</ol>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Historical: the future resembles the window.</b> From calm years we get calm risk.</p>
<p><b>2. Bootstrap: the sample represents the population well.</b> Extreme risk cannot be learnt from eight observations.</p>
<p><b>3. Monte Carlo: the distribution and its parameters are right.</b> More runs reduce the <b>calculation</b> error, but never the <b>model</b> error.</p>
<p><b>4. The portfolio does not change during the horizon.</b> In reality it is traded, especially when there is trouble.</p>
</div>`],
      ['sm-hist', 'Historical', 'Historical simulation', T`
<p>We revalue <b>today’s</b> portfolio with the actual changes of past days. No distribution has to be assumed, and fat tails and co-movements are preserved by themselves. On the other hand, only what has happened exists for it, and yesterday counts exactly as much as a day five years ago.</p>
<viz hist>
<div class="fgrid"><div class="fcard"><span class="flabel">Rank of the percentile</span>$$\text{rank} = p\cdot n$$</div></div>
<p>With 60 months and 2.5% the rank is 1.5, so we take the average of the worst and the second worst month. Software packages may use a slightly different rule: this explains small differences.</p>`],
      ['sm-boot', 'Bootstrap', 'Bootstrap: the sample in the role of the population', T`
<ol class="steps">
<li><b>Draw</b><p>$n$ items from the sample of $n$, <b>with replacement</b>. Some occur twice, others not at all.</p></li>
<li><b>Calculate</b><p>The statistic we are interested in: mean, median, Sharpe ratio.</p></li>
<li><b>Repeat</b><p>At least a thousand times.</p></li>
<li><b>Evaluate</b><p>The standard deviation of the results is the standard error, their percentiles give a confidence interval.</p></li>
</ol>
<p>Its great advantage is that it works for statistics which have no simple formula. Without replacement every draw would be the same sample, so the standard error would be zero.</p>
<viz block>`],
      ['sm-mc', 'Monte Carlo', 'Monte Carlo: an imagined world', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">One step of the price</span>$$\footnotesize S_{t+\Delta t} = S_t\,e^{(\mu - \sigma^2/2)\Delta t + \sigma\sqrt{\Delta t}\,Z}$$</div>
<div class="fcard"><span class="flabel">Two correlated factors</span>$$\footnotesize\begin{aligned}X_1 &= \sigma_1 Z_1\\ X_2 &= \sigma_2\big(\rho Z_1 + \sqrt{1 - \rho^2}\,Z_2\big)\end{aligned}$$</div>
</div>
<p>$Z$ is a standard normal random number. <b>Why the square root of time?</b> The variances of independent steps are added, so variance is proportional to time, and volatility to its square root.</p>
<viz path>
<div class="box warn"><p><b>What should $\mu$ be?</b> For <b>pricing</b> the risk-free rate, because the option can be hedged, and the hedged position earns the risk-free rate. For <b>risk measurement and pension planning</b> the real expected return. Mixing up the two is a conceptual mistake.</p></div>
<viz corr>
<details class="derive"><summary>Does the trick with the correlation work?</summary><p>$Var(X_2) = \sigma_2^2(\rho^2 + 1 - \rho^2) = \sigma_2^2$, so the volatility is right. $Cov(X_1, X_2) = \sigma_1\sigma_2\,\rho\,Var(Z_1) = \rho\sigma_1\sigma_2$, so the correlation is as well.</p></details>`],
      ['sm-acc', 'Accuracy', 'How accurate is it, and which one should we choose?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Standard error of the average</span>$$SE = \frac{s}{\sqrt N}$$</div>
<div class="fcard"><span class="flabel">Runs needed for ±h</span>$$N = \left(\frac{1.96\,s}{h}\right)^2$$</div>
</div>
<viz conv>
<table class="t"><tr><th></th><th>Historical</th><th>Bootstrap</th><th>Monte Carlo</th></tr>
<tr><td>Assumed distribution</td><td>none</td><td>none</td><td>yes</td></tr>
<tr><td>A value never seen before</td><td>no</td><td>not in a single draw, but the sum of several may be</td><td>yes</td></tr>
<tr><td>Order of the data</td><td>remains</td><td>lost, unless blocks are drawn</td><td>according to the model</td></tr>
<tr><td>Main danger</td><td>choice of the window</td><td>small, biased sample</td><td>wrong model</td></tr></table>`],
      ['sm-prac', 'In practice', 'How is it done in practice? Will the pension be enough?', T`
<ol class="steps">
<li><b>Question</b><span class="who">client, 60</span><p>“I have 500 thousand. Can I take out 25 thousand a year for 30 years, rising with inflation?”</p></li>
<li><b>Inputs</b><span class="who">planner</span><p>Portfolio 50% shares, 50% bonds; expected real return 3%, volatility 9%. Everything in real terms.</p></li>
<li><b>Runs</b><p>10,000 paths of thirty years each. In every year: return, then withdrawal.</p></li>
<li><b>Result</b><p>Not a yes or no, but a proportion: in how many of the paths does the money last?</p></li>
<li><b>Sensitivity</b><p>What if the return is only 2%? What if there is a crash in the first three years? This matters most: early losses with withdrawals cannot be recovered.</p></li>
<li><b>Agreement</b><p>If the wealth falls below a limit, they will reduce the withdrawals by 10%. With this simple rule the chance of success rises noticeably.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { hist: vizHist, block: vizBlock, path: vizPath, corr: vizCorr, conv: vizConv },
    qa: [
      ['We have run a million paths. Is our risk estimate accurate?', 'The calculation is, the estimate not necessarily. The standard error only measures how close we have got to the result of the assumed model. If real returns have fatter tails, or volatility jumps, then a million paths give a wrong number very precisely. Therefore a historical check, a stress test and a sensitivity analysis of the inputs are needed.', ['calculation error vs model error', 'fat tails', 'backtest, stress test']],
      ['Compare historical simulation and Monte Carlo.', 'Historical simulation uses actual past changes, so it needs no distribution, and preserves fat tails and co-movements, but it knows only what happened in the window. Monte Carlo draws from an assumed distribution, so it can produce never-seen events and is flexible, but its result is only as good as the model and its parameters.', ['no distribution vs assumed', 'only the past vs new events', 'window vs model risk']],
      ['Why must a bootstrap draw with replacement?', 'The sample stands in for the population, and in the population drawing one item does not change the chance of the next. If we drew n items from n without replacement, we would get the same sample every time, only in a different order, so the statistic would not vary at all, and the standard error would be zero.', ['sample as population', 'without replacement: same sample', 'zero variation']],
      ['Which drift is used for pricing an option, and which for planning a pension?', 'For pricing the risk-free rate, because the option can be hedged by the underlying, and the hedged position is risk-free. The actual expected return is already in the share price. For planning we are interested in real outcomes, so the real expected return is needed. With the wrong drift the option will be mispriced or the plan too pessimistic.', ['risk-neutral', 'hedging', 'real-world expected return']],
      ['When does an ordinary bootstrap underestimate risk?', 'When consecutive returns are positively related, or volatility comes in clusters. Independent draws break the order, so long series of losses disappear, and risk over a longer horizon will be too low. The solution is to draw blocks of consecutive observations, in which the original order is preserved.', ['autocorrelation', 'order lost', 'block bootstrap']],
    ],
    probs: [
      ['Historical VaR', '60 monthly returns; the worst two are −4.2% and −3.1%. What is the 97.5% monthly VaR of a portfolio of 10 million? Rank = p · n.', [
        ['Rank', T`$$0.025\cdot 60 = 1.5$$ Halfway between the worst and the second worst.`],
        ['Percentile', T`$$\frac{-4.2 - 3.1}{2} = -3.65\%$$`],
        ['VaR', T`$$0.0365\cdot 10{,}000{,}000 = 365{,}000$$`]]],
      ['Comparison with the bell curve', '20 million, daily volatility 1.2%, 99% confidence, zero mean. VaR with the normal distribution? The historical one is 790 thousand. What does this show?', [
        ['Normal', T`$$2.326\cdot 0.012\cdot 20{,}000{,}000 = 558{,}000$$`],
        ['Conclusion', 'The historical value is 40% higher: the left tail is fat, so the normal distribution would underestimate risk.']]],
      ['One path of an Asian option', 'S = 100, strike 100, monthly steps, r = 4%, σ = 20%, Z = 0.4; −1.1; 0.7. Payoff of the Asian and of the European call?', [
        ['Drift and volatility', T`$$\frac{0.04 - 0.02}{12} = 0.00167,\qquad\frac{0.2}{\sqrt{12}} = 0.0577$$`],
        ['Prices', T`$$102.51,\quad 96.36,\quad 100.50$$`],
        ['Average', T`$$99.79 \lt 100\ \Rightarrow\ \text{Asian: } 0$$`],
        ['European', T`$$100.50 - 100 = 0.50$$`]]],
      ['How many runs?', 'The standard deviation of the payoffs is 8. What is the 95% error with 10,000 runs? How many are needed for ±0.05?', [
        ['Standard error', T`$$\frac{8}{\sqrt{10{,}000}} = 0.08$$`],
        ['Error', T`$$\pm 1.96\cdot 0.08 = \pm 0.157$$`],
        ['Runs needed', T`$$\left(\frac{1.96\cdot 8}{0.05}\right)^2\approx 98{,}345$$`]]],
      ['Correlated factors and revaluation', 'a) σ = 2% and 1%, ρ = 0.7, Z = 1 and −0.5. The two changes? b) Shares worth 6 million change by a log return of −3%, bonds worth 4 million by +0.5%. Result?', [
        ['First factor', T`$$2\%\cdot 1 = 2.00\%$$`],
        ['Second factor', T`$$1\%\cdot(0.7\cdot 1 + 0.714\cdot(-0.5)) = 0.34\%$$`],
        ['Revaluation', T`$$6(e^{-0.03} - 1) + 4(e^{0.005} - 1) = -0.177 + 0.020 = -0.157\ \text{million}$$`]]],
      ['Bootstrap by hand', 'Sample: 2, −1, 3, 0. Three draws: (3, 3, −1, 0), (2, 0, 0, −1), (3, 2, 2, −1). Estimate the standard error of the mean.', [
        ['Means', T`$$1.25,\quad 0.25,\quad 1.50$$`],
        ['Their standard deviation', T`$$\bar m = 1.0,\qquad\sqrt{\frac{0.0625 + 0.5625 + 0.25}{2}} = 0.66$$`],
        ['Remark', 'In real work at least a thousand draws are needed.']]],
    ],
    mcq: [
      ['The bootstrap is special in that it:', ['assumes a distribution', 'draws from the sample with replacement', 'is only good for options'], 1, 'The sample stands in for the population.'],
      ['Four times as many runs. The Monte Carlo error:', ['does not change', 'falls to a quarter', 'is halved'], 2, '1/√N.'],
      ['Drift in option pricing:', ['the risk-free rate', 'zero', 'the real expected return'], 0, 'Risk-neutral pricing.'],
      ['Main weakness of historical simulation:', ['it assumes normality', 'it only knows past events', 'it cannot handle co-movement'], 1, 'The window decides.'],
      ['An Asian option is path-dependent because it:', ['pays on the average price', 'is traded in Asia', 'can be exercised early'], 0, 'The whole route is needed.'],
      ['100 observations, 5% percentile with rank p · n:', ['the 5th worst', 'the 6th worst', 'the 95th worst'], 0, '0.05 · 100.'],
      ['Yearly volatility 24%. Weekly (52 weeks):', ['0.46%', '3.33%', '6.93%'], 1, '24%/√52.'],
      ['The aim is the standard error of a median from 40 data. Best method:', ['bootstrap', 'historical simulation', 'binomial tree'], 0, 'There is no simple formula.'],
      ['A million runs with a wrong volatility:', ['the result is right', 'precise, but wrong', 'it cannot be calculated'], 1, 'Model error does not decrease.'],
      ['Which method can produce a loss larger than any in the past in a single step?', ['Historical', 'Monte Carlo', 'Bootstrap'], 1, 'It draws from a distribution.'],
      ['ρ = 0 in the formula of the second factor. X₂ equals:', ['σ₂Z₁', 'σ₂Z₂', '0'], 1, 'Completely its own shock.'],
      ['Block bootstrap is needed because of:', ['autocorrelated returns', 'too much data', 'a normal distribution'], 0, 'It keeps the order within blocks.'],
    ],
    sum: {
      formulas: [['next price of a path', T`$S_te^{(\mu - \sigma^2/2)\Delta t + \sigma\sqrt{\Delta t}Z}$`, 'yearly μ, σ; Δt in years'], ['two related shocks', T`$\rho Z_1 + \sqrt{1 - \rho^2}Z_2$`, 'Z₁, Z₂ independent'], ['error of a simulated average', T`$s/\sqrt N$`, 'N: number of runs'], ['number of runs', T`$(1.96\,s/h)^2$`, '±h, 95%'], ['historical percentile', T`$p\cdot n$`, 'interpolate']],
      mistakes: [['Forgetting σ²/2.', 'Without it the expected price is too high.'], ['Drawing without replacement.', 'The standard error would be zero.'], ['Taking many runs for certainty.', 'The model can still be wrong.'], ['Real drift in option pricing.', 'The risk-free rate is needed.']],
      terms: [['historical simulation', 'revaluation with past changes'], ['bootstrap', 'resampling with replacement'], ['Monte Carlo', 'drawing from an assumed distribution'], ['path-dependent', 'the route matters'], ['drift', 'systematic part of the movement'], ['model error', 'the assumption itself is wrong']],
      goals: [['Historical simulation', '<a href="#sm-hist">Part 1</a>, T2, P1–P2'], ['Bootstrap', '<a href="#sm-boot">Part 2</a>, T3, T5, P6'], ['Monte Carlo', '<a href="#sm-mc">Part 3</a>, <a href="#sm-acc">Part 4</a>, T1, T4, P3–P5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. In 2026 lognormal prices, Monte Carlo and the bootstrap are in <a href="#/cfa1/simulation">Simulation Methods</a>; historical simulation is new. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { S: ['Price', 'At time t.'], mu: ['Expected growth', 'Risk-free rate for pricing.'], sig: ['Volatility', 'Yearly.'], dt: ['Length of a step', 'In years.'], Z: ['Standard normal random number', ''], rho: ['Correlation', ''], N: ['Number of runs', ''], SE: ['Standard error', ''], s: ['Standard deviation of the results', ''], h: ['Required accuracy', ''], X: ['Change of a risk factor', ''], n: ['Number of observations', ''], p: ['Probability of the tail', ''] },
    symbols: [[/(?<![A-Za-z\\])S_(\{t\+\\Delta t\}|t)/, 'S'], [T`\Delta t`, 'dt'], [T`\mu`, 'mu'], [/\\sigma(_[12])?/, 'sig'], [T`\rho`, 'rho'], [/(?<![A-Za-z\\])Z(_[12])?/, 'Z'], [/(?<![A-Za-z\\])X_[12]/, 'X'], [/(?<![A-Za-z\\])SE/, 'SE'], ['N', 'N']],
    terms: [['with replacement', 'The item drawn is put back, so it may be drawn again.'], ['knock-out', 'The option becomes worthless if the price touches the barrier.'], ['stress test', 'Calculating what the portfolio would lose in an extreme situation.'], ['hedged', 'Protected by an opposite position.'], ['real terms', 'Without the effect of inflation.'], ['closed formula', 'The result can be calculated directly, in a few steps.']],
  });
})();
