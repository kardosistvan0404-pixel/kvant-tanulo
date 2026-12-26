/* CFA Level I · Quantitative Methods · Reading 6: Simulation Methods
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, n3, big, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, normPdf, normCdf, rng, normal } = KT.tools;
  const button = (f, text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = text; b.style.cssText = 'font:inherit;font-size:14px;padding:6px 14px;border-radius:8px;border:1px solid var(--accent);background:var(--surface-2);color:var(--text-primary);cursor:pointer'; b.addEventListener('click', fn); f.ctr.appendChild(b); };
  // histogram as filled steps
  const hist = (vals, lo, hi, k) => { const w = (hi - lo) / k, c = Array(k).fill(0); vals.forEach(v => { const i = Math.floor((v - lo) / w); if (i >= 0 && i < k) c[i]++; }); const pts = [[lo, 0]]; c.forEach((x, i) => pts.push([lo + i * w, x / vals.length], [lo + (i + 1) * w, x / vals.length])); pts.push([hi, 0]); return { pts, max: Math.max(...c) / vals.length }; };

  function vizLog(root) {
    const f = frame(root, 'From a bell curve of returns to a skewed curve of prices', 'Top: the continuously compounded return, normally distributed. Below: the price it leads to, starting from 100.');
    const m = slider(f.ctr, { label: 'Mean log return', min: -0.1, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const M = m.value, S = s.value, a = document.createElement('div'), b = document.createElement('div'); f.plot.innerHTML = ''; f.plot.append(a, b);
      const xs = linspace(-1.5, 1.7, 220), med = 100 * Math.exp(M), mean = 100 * Math.exp(M + S * S / 2), hi = Math.min(400, 100 * Math.exp(M + 2.6 * S)), ps = linspace(1, hi, 260), g = x => normPdf((Math.log(x / 100) - M) / S) / (S * x), mx = Math.max(...ps.map(g));
      draw(a, { height: 220, autoFit: false, x: { domain: [-1.5, 1.7], label: 'Continuously compounded return', format: ap, ticks: 8 }, y: { domain: [0, normPdf(0) / S * 1.1], label: 'Density', format: () => '' }, series: [{ type: 'line', data: xs.map(x => [x, normPdf((x - M) / S) / S]), color: C1, width: 3, name: 'Normal' }, { type: 'vline', value: M, color: C2 }] });
      draw(b, { height: 280, autoFit: false, x: { domain: [0, hi], label: 'Price after one year', format: an, ticks: 8 }, y: { domain: [0, mx * 1.12], label: 'Density', format: () => '' }, legend: [{ label: 'Lognormal price', color: C3 }, { label: 'Median', color: C2 }, { label: 'Mean', color: C4 }],
        series: [{ type: 'line', data: ps.map(x => [x, g(x)]), color: C3, width: 3, name: 'Lognormal' }, { type: 'segment', from: [med, 0], to: [med, g(med)], color: C2, width: 2.5 }, { type: 'segment', from: [mean, 0], to: [mean, g(mean)], color: C4, width: 2.5 }] });
      f.out.innerHTML = `<span>Median price: <b>${n1(med)}</b></span><span>Mean price: <b>${n1(mean)}</b></span><span>Chance of a loss: <b>${p1(normCdf(-M / S))}</b></span>`;
      explain(f.calc, [
        ['Half of the outcomes are above the mean log return, so the median price is:', T`100\cdot e^{${F(M)}} = ${F(med, 1)}`],
        ['The mean price is higher, because large gains weigh more than losses, which are limited:', T`100\cdot e^{${F(M)} + ${F(S)}^2/2} = ${F(mean, 1)}`],
        ['A loss means that the log return is below zero:', T`N\Big(\frac{0 - ${FP(M)}}{${F(S)}}\Big) = N(${F(-M / S)}) = ${P(normCdf(-M / S), 1)}`],
        ['However large the standard deviation is, the price curve never crosses zero. A normal distribution of prices would.', null],
      ]);
    }
    upd();
  }

  function vizPaths(root) {
    const f = frame(root, 'Two hundred possible years', 'Each line is one simulated price path of 250 trading days. The next run draws new random numbers.');
    const m = slider(f.ctr, { label: 'Mean log return per year', min: -0.1, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility per year', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    let seed = 7; button(f, 'New run', () => { seed += 101; upd(); });
    function upd() {
      const g = rng(seed), N = 200, end = [], show = [], md = m.value / 250, sd = s.value / Math.sqrt(250);
      for (let k = 0; k < N; k++) { let l = 0; const p = [[0, 100]]; for (let t = 1; t <= 250; t++) { l += md + sd * normal(g); if (k < 40 && t % 5 === 0) p.push([t, 100 * Math.exp(l)]); } end.push(100 * Math.exp(l)); if (k < 40) show.push(p); }
      const so = [...end].sort((a, b) => a - b), hi = Math.max(150, ...show.flat().map(p => p[1])) * 1.03, lo = Math.min(60, ...show.flat().map(p => p[1])) * 0.95;
      draw(f.plot, { height: 360, autoFit: false, x: { domain: [0, 250], label: 'Trading day (40 of the 200 paths are drawn)', format: n0, ticks: 6 }, y: { domain: [lo, hi], label: 'Price', format: an },
        series: [...show.map((d, i) => ({ type: 'line', data: d, color: [C1, C2, C3, C4, C5][i % 5], width: 1.1, hover: false })), { type: 'hline', value: 100 }] });
      const mean = end.reduce((a, b) => a + b, 0) / N, th = 100 * Math.exp(m.value + s.value ** 2 / 2), q = so[9], thq = 100 * Math.exp(m.value - 1.645 * s.value);
      f.out.innerHTML = `<span>Average final price: <b>${n1(mean)}</b> (theory ${n1(th)})</span><span>5% worst price: <b>${n1(q)}</b> (theory ${n1(thq)})</span>`;
      explain(f.calc, [
        ['Yearly numbers are turned into daily ones. The mean is divided by the number of days, the standard deviation by its square root:', T`\frac{${P(m.value, 0)}}{250} = ${P(md, 3)}, \qquad \frac{${P(s.value, 0)}}{\sqrt{250}} = ${P(sd)}`],
        ['Each day a random number \\(z\\) from the standard normal distribution moves the price:', T`P_{t+1} = P_t\,e^{${F(md, 5)} + ${F(sd, 4)}z}`],
        ['After 200 repetitions we sort the final prices. The 10th smallest is the 5% quantile:', T`${F(q, 1)}\ \text{against the exact value } 100\cdot e^{${F(m.value)} - 1.645\cdot ${F(s.value)}} = ${F(thq, 1)}`],
        ['Press “New run” a few times. The results jump around the theoretical values, because 200 paths are few. The next chart shows how the error shrinks.', null],
      ]);
    }
    upd();
  }

  function vizMc(root) {
    const f = frame(root, 'Pricing a call option by simulation', 'Share price 100, exercise price 105, risk-free rate 3%, one year. The dashed line is the exact price from the Black–Scholes–Merton formula.');
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Number of trials', min: 1, max: 4, step: 0.25, value: 3, format: v => big(Math.round(10 ** v)) }, upd);
    let seed = 3; button(f, 'New run', () => { seed += 77; upd(); });
    function upd() {
      const S = s.value, N = Math.round(10 ** e.value), g = rng(seed), d1 = (Math.log(100 / 105) + 0.03 + S * S / 2) / S, bs = 100 * normCdf(d1) - 105 * Math.exp(-0.03) * normCdf(d1 - S), pts = []; let sum = 0, sq = 0, itm = 0;
      const marks = new Set(linspace(0, 1, 80).map(u => Math.round(N ** u)));
      for (let i = 1; i <= N; i++) { const x = Math.exp(-0.03) * Math.max(100 * Math.exp(0.03 - S * S / 2 + S * normal(g)) - 105, 0); sum += x; sq += x * x; if (x > 0) itm++; if (marks.has(i)) pts.push([Math.log10(i), sum / i]); }
      const m = sum / N, sd = Math.sqrt(Math.max(0, (sq - N * m * m) / (N - 1))), se = sd / Math.sqrt(N), hi = Math.max(bs * 2, ...pts.map(p => p[1])) * 1.08;
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, Math.max(1, e.value) * 1.02], label: 'Number of trials (each step is ten times more)', format: v => Math.abs(v - Math.round(v)) < 1e-6 ? big(10 ** v) : '', ticks: 5 }, y: { domain: [0, hi], label: 'Estimated option price', format: an },
        legend: [{ label: 'Average so far', color: C1 }, { label: 'Exact price', color: C2 }], series: [{ type: 'hline', value: bs, color: C2, width: 2 }, { type: 'line', data: pts, color: C1, width: 2.5, name: 'Average so far' }, { type: 'points', data: [[e.value, m]], color: C4, r: 6, name: 'Final estimate' }], tooltip: p => `Trials: ${big(10 ** p[0])}<br>Estimate: ${n2(p[1])}` });
      f.out.innerHTML = `<span>Simulated price: <b>${n2(m)}</b></span><span>Exact price: <b>${n2(bs)}</b></span><span>Standard error: <b>${n2(se)}</b></span>`;
      explain(f.calc, [
        ['In each trial we draw a final share price, calculate the option’s payment and discount it. With this many trials:', T`${KT.tools.bigTex(N)}\ \text{trials}, \quad ${P(itm / N, 0)}\ \text{of them in the money}`],
        ['The estimate is the average of the discounted payments:', T`c_0 \approx ${F(m)}`],
        ['Its uncertainty falls with the square root of the number of trials:', T`\frac{${F(sd)}}{\sqrt{${KT.tools.bigTex(N)}}} = ${F(se, 3)}`],
        ['To halve the error we need four times as many trials. More trials make the average more precise, but they do not correct a wrong volatility.', null],
      ]);
    }
    upd();
  }

  const DATA = [2.1, -1.4, 3.0, 0.8, 2.1, -6.2, 1.5, 4.4, -0.6, 2.3];
  function vizBoot(root) {
    const f = frame(root, 'Ten months, thousands of samples', 'We draw ten months from the ten real ones, with replacement, and note the average. Then we repeat.');
    const b = slider(f.ctr, { label: 'Number of resamples', min: 100, max: 5000, step: 100, value: 2000, format: v => big(v) }, upd);
    let seed = 21; button(f, 'New run', () => { seed += 13; upd(); });
    function upd() {
      const g = rng(seed), B = b.value, ms = []; let first = null;
      for (let k = 0; k < B; k++) { const x = Array.from({ length: 10 }, () => DATA[Math.min(9, Math.floor(g() * 10))]); if (!first) first = x; ms.push(x.reduce((s, v) => s + v, 0) / 10); }
      const m = ms.reduce((s, v) => s + v, 0) / B, se = Math.sqrt(ms.reduce((s, v) => s + (v - m) ** 2, 0) / (B - 1)), so = [...ms].sort((x, y) => x - y), lo = so[Math.floor(B * 0.05)], hi = so[Math.floor(B * 0.95)], h = hist(ms, -3.5, 4, 30), cnt = DATA.map((x, i) => first.filter(y => y === x).length);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [-3.5, 4], label: 'Average monthly return of a resample (%)', format: an, ticks: 8 }, y: { domain: [0, h.max * 1.15], label: 'Share of resamples', format: ap },
        legend: [{ label: 'Resampled averages', color: C1 }, { label: 'Average of the real data', color: C2 }, { label: '5% and 95% quantiles', color: C4 }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.35, base: 0 }, { type: 'line', data: h.pts, color: C1, width: 1.5, hover: false }, { type: 'vline', value: 0.8, color: C2, width: 2.5 }, { type: 'vline', value: lo, color: C4, width: 2 }, { type: 'vline', value: hi, color: C4, width: 2 }] });
      f.out.innerHTML = `<span>Bootstrap standard error: <b>${n2(se)}</b></span><span>Middle 90%: <b>${n2(lo)}% to ${n2(hi)}%</b></span>`;
      explain(f.calc, [
        ['The first resample. Some months appear more than once, others are missing:', T`${first.map(x => F(x, 1)).join(',\\ ')}`],
        ['Its average is one point of the histogram:', T`${F(first.reduce((s, v) => s + v, 0) / 10)}\%`],
        ['The standard deviation of all resampled averages is the estimate of the standard error:', T`${F(se)}\% \quad \text{(formula: } \tfrac{2.98}{\sqrt{10}} = 0.94\text{)}`],
        ['The two agree closely. The bootstrap is a little smaller, because its variance divides by n and not n − 1. Its real use is where no formula exists, such as the median or the worst loss.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/simulation',
    kicker: 'CFA Level I · Quantitative Methods · Reading 6',
    title: 'Simulation Methods',
    lead: 'Some questions have no formula. What is a complicated option worth? Will the pension fund still have money in 30 years? The answer is to let a computer live through thousands of possible futures and count. First we need a sensible way to generate prices, which leads to the lognormal distribution. Then come two methods: Monte Carlo and the bootstrap.',
    tex: T`P_T = P_0\,e^{\htmlClass{c-beta}{r_{0,T}}}, \qquad \htmlClass{c-beta}{r_{0,T}} \sim \text{normal} \;\Rightarrow\; \htmlClass{c-prem}{P_T} \sim \text{lognormal}`,
    legend: [['c-beta', 'return: can be negative'], ['c-prem', 'price: cannot']],
    story: [
      ['sm-log', '<path d="M8 56 C20 56 22 8 38 10 C58 14 62 52 114 55" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 4 V58" stroke="var(--hero-accent)" stroke-width="3"/>', 'Lognormal prices', 'Never below zero'],
      ['sm-mc', '<path d="M8 34 L28 26 L48 32 L70 16 L112 8 M8 34 L30 40 L52 30 L76 36 L112 28 M8 34 L28 44 L54 42 L80 54 L112 50" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="8" cy="34" r="5" fill="var(--hero-accent)"/>', 'Monte Carlo', 'Thousands of futures'],
      ['sm-boot', '<rect x="10" y="24" width="44" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="40" r="5" fill="currentColor"/><circle cx="40" cy="40" r="5" fill="var(--hero-accent)"/><path d="M54 30 C74 6 92 12 100 26" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="102" cy="36" r="6" fill="var(--hero-accent)"/>', 'Bootstrap', 'The past drawn again'],
      ['sm-prac', '<path d="M12 48 H108" stroke="currentColor" stroke-width="3"/><path d="M60 48 V14 M34 18 L86 10" stroke="currentColor" stroke-width="3"/><circle cx="34" cy="28" r="8" fill="var(--hero-accent)"/><circle cx="86" cy="20" r="8" fill="currentColor"/>', 'Choosing', 'Which method, and when?'],
    ],
    secs: [
      ['sm-theory', 'Theory', 'Theory: why experiment with random numbers?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Simulation</b><p>Imitating an uncertain process many times on a computer and studying the results as if they were observations.</p></div>
<div><b>Risk factor</b><p>An uncertain quantity that the value depends on: a share price, an interest rate, an exchange rate.</p></div>
<div><b>Trial</b><p>One complete run: one random value for every risk factor and one resulting value.</p></div>
<div><b>Continuously compounded return</b><p>The logarithm of the price ratio, $\ln(P_1/P_0)$. Its great advantage is that it adds up over time.</p></div>
<div><b>Lognormal distribution</b><p>The distribution of a quantity whose <i>logarithm</i> is normal.</p></div>
<div><b>Independently and identically distributed</b><i>i.i.d.</i><p>Independent: yesterday’s return tells nothing about today’s. Identically: the mean and the variance do not change over time.</p></div>
<div><b>Analytic method</b><p>A solution by formula, such as the Black–Scholes–Merton price. It is exact within the model and shows how the result depends on each input.</p></div>
<div><b>Resampling</b><p>Drawing new samples from the sample we already have.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1946 <b>Stanislaw Ulam</b>, recovering from an illness, wondered how likely it is that a game of solitaire can be won. The calculation was hopeless, but one could play a hundred games and count. With <b>John von Neumann</b> the idea was applied to neutron physics at Los Alamos, and the code name came from the casino in Monte Carlo. <b>Phelim Boyle</b> first used it to price options in 1977. The bootstrap was invented by <b>Bradley Efron</b> in 1979. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: an average replaces a formula</h3>
<p>The value we look for is almost always an expected value. If we can generate outcomes with the right probabilities, the average of many outcomes comes closer and closer to it. So instead of solving an equation we describe the process and count.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The chosen distribution is right.</b> A simulation cannot discover fat tails if we gave it a normal distribution. A million trials with a wrong input give a very precise wrong answer.</p>
<p><b>2. Returns are independent and identically distributed.</b> In reality calm and turbulent periods follow each other. The simple model spreads bad days evenly and so underestimates long bad periods.</p>
<p><b>3. The pricing model is right.</b> Simulation supplies the inputs. The value in each trial still comes from a model.</p>
<p><b>4. The past contains what matters (bootstrap).</b> A resample can combine old months in new ways, but it can never contain a month worse than the worst one observed.</p>
</div>`],
      ['sm-log', 'Lognormal prices', 'Normal returns, lognormal prices', T`
<p>We want to generate future share prices. The simplest idea, a normal distribution of the <i>price</i>, fails at once: the bell curve reaches below zero, and a share cannot cost −5 euros. Let us model the <i>return</i> instead.</p>
$$P_T = P_0\,e^{r_{0,T}}$$
<p>Whatever value the exponent takes, the price stays positive. The exponent is the continuously compounded return for the whole period, and it is the sum of the daily ones:</p>
$$r_{0,T} = r_{0,1} + r_{1,2} + \cdots + r_{T-1,T}$$
<ol class="steps">
<li><b>If every daily log return is normal</b><p>then their sum is normal too.</p></li>
<li><b>If they are not normal</b><p>but independent and identically distributed, the <b>central limit theorem</b> says that the sum of many of them is still approximately normal.</p></li>
<li><b>Either way</b><p>the logarithm of the final price is (nearly) normal, so the price itself is <b>lognormal</b>.</p></li>
</ol>
<table class="t"><tr><th></th><th>Normal</th><th>Lognormal</th></tr>
<tr><td>Lowest possible value</td><td>none</td><td>zero</td></tr><tr><td>Shape</td><td>symmetric</td><td>skewed to the right</td></tr><tr><td>Mean and median</td><td>equal</td><td>mean &gt; median</td></tr><tr><td>Good model for</td><td>log returns, sums</td><td>prices, products</td></tr></table>
<p><b>Example.</b> A share costs 100. The yearly log return has a mean of 5% and a standard deviation of 20%. The median price in one year is $100e^{0.05} = 105.1$. A bad price, reached or missed only once in twenty cases, is</p>
$$100\cdot e^{0.05 - 1.645\cdot 0.20} = 75.7$$
<viz log>
<details class="derive"><summary>Why is the mean of the price higher than the median?</summary>
<p>For a normal variable $X$ with mean $\mu$ and variance $\sigma^2$,</p>
$$E(e^X) = e^{\mu + \sigma^2/2}$$
<p>The reason is the curvature of the exponential function. A log return of +20% turns 100 into 122.1, one of −20% turns it into 81.9. The average of the two is 102.0, not 100. Moves up are larger in money than moves down. The extra $\sigma^2/2$ is the same volatility correction that separates the arithmetic and geometric means in <a href="#/cfa1/rates">Reading 1</a>.</p></details>
<div class="box key"><p><b>Scaling in time.</b> For i.i.d. returns the mean grows with the length of the period, the standard deviation with its square root: $\mu_T = \mu T$ and $\sigma_T = \sigma\sqrt T$. If the daily volatility is 1.2%, the yearly one is $1.2\%\cdot\sqrt{250} = 19\%$.</p></div>`],
      ['sm-mc', 'Monte Carlo', 'Monte Carlo simulation', T`
<deal mc>
<ol class="steps">
<li><b>Specify</b><p>Which quantity do we want to value? Which risk factors drive it? What distribution and parameters does each have, and how are they correlated?</p></li>
<li><b>Generate</b><p>The computer draws a random value for every risk factor from its distribution.</p></li>
<li><b>Value</b><p>With these values the pricing model gives one value for the security.</p></li>
<li><b>Repeat</b><p>Thousands of times.</p></li>
<li><b>Summarize</b><p>The mean is the estimate of the value. The whole distribution is a bonus: standard deviation, quantiles, probability of a loss.</p></li>
</ol>
<viz paths>
<h3>A small example by hand</h3>
<p>We price a call option with ten trials. The payments at expiry are 0, 14.2, 0, 31.5, 3.3, 0, 0, 22.0, 0 and 9.0. The risk-free rate is 3% (continuous), and the option expires in one year.</p>
$$\text{average payment} = \frac{80}{10} = 8.0, \qquad c_0 \approx 8.0\cdot e^{-0.03} = 7.76$$
<p>The standard deviation of the payments is 11.2, so the uncertainty of the average is $11.2/\sqrt{10} = 3.5$. The estimate says little more than “somewhere between 1 and 15”. With 10,000 trials the uncertainty would be about 0.11.</p>
<viz mc>
<div class="compare">
<div><b>What is it used for?</b><p>Valuing complex securities, testing a trading strategy, estimating value at risk, projecting pension assets and liabilities, and portfolios whose returns are not normal.</p></div>
<div><b>Strengths</b><p>It is not limited to what has already happened. We can ask “what if” questions and change any assumption.</p></div>
<div><b>Weaknesses</b><p>It is complex, and the result is never better than the distributions and the pricing model we put in. It is a <b>statistical</b> method: it gives an estimate with an error, not an exact solution, and it does not explain <i>why</i> the result is what it is.</p></div>
</div>`],
      ['sm-boot', 'Bootstrap', 'Bootstrap: let the data speak', T`
<p>Monte Carlo needs a distribution. What if we do not want to assume one? We do have a sample of observed returns. The bootstrap treats this sample <b>as if it were the population</b>.</p>
<ol class="steps">
<li><b>Start with the observed sample</b><p>Say $n$ monthly returns.</p></li>
<li><b>Draw one at random, note it, and put it back</b><p>This is <b>sampling with replacement</b>, so the same month can come up again.</p></li>
<li><b>Repeat until there are $n$ values</b><p>The new sample is as large as the original. Some months appear twice or more, others not at all.</p></li>
<li><b>Calculate the statistic</b><p>The mean, the median, the final value of a portfolio, whatever we are interested in.</p></li>
<li><b>Repeat thousands of times</b><p>The spread of the results shows how uncertain the statistic is. The standard deviation of the resampled means estimates the <b>standard error</b> of the mean.</p></li>
</ol>
<div class="box warn"><p><b>Why must we put it back?</b> Without replacement, $n$ draws from $n$ values would always give the same sample in a different order, and the mean would never change.</p></div>
<viz boot>
<p>Used in a simulation, the bootstrap works like Monte Carlo with one difference: in the second step the values do not come from an assumed distribution but from history. If on every drawn day we take the returns of all assets <i>together</i>, their real correlation is preserved without having to estimate it.</p>`],
      ['sm-prac', 'Choosing a method', 'Which method, and when?', T`
<table class="t"><tr><th></th><th>Analytic formula</th><th>Monte Carlo</th><th>Bootstrap</th></tr>
<tr><td><b>Inputs from</b></td><td>model parameters</td><td>assumed distributions</td><td>observed data</td></tr>
<tr><td><b>Result</b></td><td>exact within the model</td><td>estimate with an error</td><td>estimate with an error</td></tr>
<tr><td><b>Beyond past data?</b></td><td>yes</td><td>yes, what-if questions</td><td>no</td></tr>
<tr><td><b>Fat tails, skewness</b></td><td>rarely</td><td>only if we build them in</td><td>automatically, as far as history shows them</td></tr>
<tr><td><b>Main danger</b></td><td>assumptions too simple</td><td>wrong distribution</td><td>short or untypical history</td></tr></table>
<h3>How does a pension fund use it?</h3>
<ol class="steps">
<li><b>The question</b><span class="who">trustees</span><p>What is the probability that the assets will not cover the pensions within 30 years?</p></li>
<li><b>The risk factors</b><span class="who">actuary, analyst</span><p>Share returns, interest rates, inflation, wage growth, life expectancy, and how they are related.</p></li>
<li><b>The simulation</b><span class="who">analyst</span><p>10,000 possible 30-year histories. In each, assets and liabilities are followed year by year.</p></li>
<li><b>The check</b><span class="who">independent model validation</span><p>Are the results sensible for simple cases that can also be solved by formula? How do they change if volatility is 20% higher?</p></li>
<li><b>The decision</b><span class="who">trustees</span><p>If the money runs out in 12% of the histories, is that acceptable? The simulation answers how often, not what is acceptable.</p></li>
</ol>
<div class="box key"><p><b>A good habit:</b> report the inputs together with the result. “12% risk” means nothing without “assuming a 6% share return and 17% volatility”.</p></div>`],
    ],
    deals: { mc: { w: 760, h: 175, aria: 'Steps of a Monte Carlo simulation', nodes: { A: { x: 95, y: 62, label: 'Distributions', sub: 'set by the analyst', w: 160 }, B: { x: 290, y: 62, label: 'Random values', sub: 'one per factor', kind: 'mkt', w: 145 }, C: { x: 475, y: 62, label: 'Pricing model', sub: 'one value', kind: 'bank', w: 145 }, D: { x: 665, y: 62, label: 'Distribution', sub: 'mean, quantiles', kind: 'me', w: 155 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c1' }, { from: 'C', to: 'D', color: 'c3' }], notes: [{ x: 382, y: 128, text: '↺ the two steps in the middle are repeated thousands of times' }], caption: 'Only the first box contains human judgement about the future. All the repetitions afterwards merely work out its consequences.' } },
    viz: { log: vizLog, paths: vizPaths, mc: vizMc, boot: vizBoot },
    qa: [
      ['Why are share prices modelled with a lognormal and not a normal distribution?', T`Because a price cannot be negative, while a normal variable can. If the continuously compounded return $r$ is normal, the price $P_0e^{r}$ is always positive and has a lognormal distribution. The choice also has a deeper reason: log returns add up over time, and by the central limit theorem the sum of many independent returns is approximately normal, even if the single returns are not. The lognormal is skewed to the right, which fits the fact that a share can lose at most 100% but can gain much more. Its limitation: real returns have fatter tails and changing volatility.`, ['no negative prices', 'additive log returns', 'central limit theorem', 'fat tails remain']],
      ['What does “independently and identically distributed” mean, and what follows from it?', T`<b>Independent</b>: past returns are of no use in predicting future ones. <b>Identical</b>: the mean and the variance stay the same over time, a property called stationarity. If both hold, the mean of a $T$-period log return is $T$ times and its standard deviation $\sqrt T$ times the one-period value. This makes scaling from daily to yearly volatility simple. Real markets violate the second part clearly: turbulent days come in clusters, so the simple scaling can mislead after a calm or a stormy period.`, ['no prediction from the past', 'constant parameters', 'square root of time', 'volatility clusters']],
      ['Describe the steps of a Monte Carlo simulation using the example of an option.', T`First specify the risk factor (the final share price), its distribution (lognormal) and the parameters (volatility, risk-free rate). Second, draw a random final price. Third, calculate the payment, for a call $\max(S_T - X, 0)$, and discount it. Fourth, repeat this thousands of times. Fifth, average the discounted payments: this is the estimate of the option’s value. The standard deviation divided by the square root of the number of trials shows how precise it is. The method is worthwhile when no formula exists, for example if the payment depends on the average price during the year.`, ['specification', 'random draw', 'valuation', 'average and standard error']],
      ['“We ran a million trials, so the result is reliable.” Do you agree?', 'Only partly. A large number of trials reduces the <b>sampling error</b>: with a million trials the average is very close to the expected value <i>of the model</i>. It does nothing about the <b>model error</b>. If the volatility was estimated from a calm period or the correlations are wrong, the simulation gives a precise answer to the wrong question. The right check is to change the inputs and see how the result responds, and to test the simulation on a case with a known solution.', ['sampling error', 'model error', 'garbage in, garbage out', 'sensitivity test']],
      ['What is the difference between Monte Carlo simulation and bootstrap resampling?', 'The source of the random values. In <b>Monte Carlo</b> the analyst assumes a distribution, so values that have never occurred are possible, and “what if” questions can be asked. In the <b>bootstrap</b> the values are drawn with replacement from observed data, so no distribution has to be assumed, and skewness, fat tails and correlations come from the data themselves. The price is that nothing worse or better than the past can appear. The rest of the procedure is the same: value, repeat, summarize. Both give statistical estimates and not exact results.', ['assumed against observed', 'what-if questions', 'limits of history', 'both are estimates']],
      ['When is an analytic solution better than a simulation, and when not?', 'If a formula exists and its assumptions fit, it is better: exact, immediate, and it shows directly how the value depends on each input. A simulation gives an estimate with an error and only numbers, without this insight. It wins where a formula does not exist: payments that depend on the path, many risk factors, unusual distributions, or decisions made along the way. In practice they are used together: the simulation is first tested on a simple case with a known formula.', ['exact and transparent', 'path-dependent payments', 'many risk factors', 'mutual checking']],
    ],
    probs: [
      ['Lognormal price', T`A share costs 80. The yearly log return is normal with a mean of 4% and a standard deviation of 30%. Find the median and mean price after one year, and the probability that the price will be below 70. ($N(-0.58) = 0.281$)`, [
        ['Median', T`$$80\cdot e^{0.04} = 83.26$$`],
        ['Mean', T`$$80\cdot e^{0.04 + 0.09/2} = 80\cdot e^{0.085} = 87.10$$`],
        ['Probability', T`$$\ln\frac{70}{80} = -0.1335$$$$z = \frac{-0.1335 - 0.04}{0.30} = -0.58$$$$N(-0.58) = 28.1\%$$`],
        ['Interpretation', 'The mean is higher than the median by almost 4, because of the long right tail. More than half of the years end below the mean price.']]],
      ['Scaling volatility', 'The daily log return of a fund has a mean of 0.03% and a standard deviation of 1.1%. Assuming i.i.d. returns and 250 days, find the yearly values and the standard deviation for 10 days.', [
        ['Yearly mean', T`$$0.03\%\cdot 250 = 7.5\%$$`],
        ['Yearly standard deviation', T`$$1.1\%\cdot\sqrt{250} = 17.4\%$$`],
        ['Ten days', T`$$1.1\%\cdot\sqrt{10} = 3.48\%$$`],
        ['Interpretation', 'Over one day the mean is negligible next to the variation (1 to 37). Over a year the ratio is 1 to 2.3. This is why the short run looks like pure noise.']]],
      ['Simulation by hand', T`A share is at 50, the mean daily log return is 0 and the daily volatility 2%. The random numbers for three days are $z = 0.5,\ -1.2,\ 0.8$. What is the simulated price after three days?`, [
        ['Daily log returns', T`$$0.02\cdot 0.5 = 0.010$$$$0.02\cdot(-1.2) = -0.024$$$$0.02\cdot 0.8 = 0.016$$`],
        ['Sum', T`$$0.010 - 0.024 + 0.016 = 0.002$$`],
        ['Final price', T`$$50\cdot e^{0.002} = 50.10$$`],
        ['Interpretation', 'This is one trial out of thousands. Because log returns add up, only their sum matters for the final price. For an option on the average price we would need every daily price.']]],
      ['Precision', 'A simulation with 2,500 trials gives an option price of 6.40. The standard deviation of the discounted payments is 10. How precise is the estimate? How many trials are needed for a standard error of 0.05?', [
        ['Standard error', T`$$\frac{10}{\sqrt{2500}} = 0.20$$`],
        ['An approximate 95% range', T`$$6.40 \pm 1.96\cdot 0.20 = 6.01\ \text{to}\ 6.79$$`],
        ['Trials needed', T`$$n = \Big(\frac{10}{0.05}\Big)^2 = 40{,}000$$`],
        ['Interpretation', 'Four times better precision costs sixteen times more trials.']]],
      ['Bootstrap probabilities', 'A sample has 10 months. In a bootstrap resample of 10 draws, what is the probability that the worst month does not appear at all?', [
        ['One draw', T`$$1 - \frac{1}{10} = 0.9$$`],
        ['Ten independent draws', T`$$0.9^{10} = 34.9\%$$`],
        ['Interpretation', T`<p>In about one third of the resamples the crash month is missing, in others it appears two or three times. This is why the resampled averages vary so much. For long samples the probability approaches $1/e = 36.8\%$.</p>`]]],
    ],
    mcq: [
      ['A variable with a lognormal distribution:', ['can take negative values', 'is symmetric', 'has a logarithm that is normally distributed'], 2, 'This is its definition. It is never negative and is skewed to the right.'],
      ['For a lognormal distribution the mean is:', ['equal to the median', 'greater than the median', 'less than the median'], 1, 'The long right tail pulls the mean upwards.'],
      ['Log returns are independent but not normal. The return over 250 days is approximately normal because of:', ['the central limit theorem', 'Bayes’ formula', 'the bootstrap'], 0, 'The sum of many independent, identically distributed variables is approximately normal.'],
      ['If returns are identically distributed over time:', ['past returns predict future returns', 'their mean and variance do not change', 'they are normally distributed'], 1, 'This is stationarity. The type of distribution is a separate question.'],
      ['The daily volatility is 1%. With i.i.d. returns the 25-day volatility is:', ['2.5%', '5%', '25%'], 1, T`$1\%\cdot\sqrt{25} = 5\%$.`],
      ['The first step of a Monte Carlo simulation is to:', ['generate random numbers', 'specify the distributions of the risk factors', 'calculate the mean of the results'], 1, 'Without a distribution there is nothing to draw from.'],
      ['Which is an advantage of Monte Carlo simulation over the bootstrap?', ['It needs no distributional assumption.', 'It can include events that have never been observed.', 'It gives exact results.'], 1, 'The bootstrap is limited to past data. Neither method gives an exact result.'],
      ['Which is a limitation of Monte Carlo simulation?', ['It cannot answer “what if” questions.', 'It works only with normal distributions.', 'Its results depend on the assumed distributions and pricing model.'], 2, 'What-if questions are its strength, and any distribution may be used.'],
      ['Bootstrap resampling draws observations:', ['with replacement', 'without replacement', 'only from the tails'], 0, 'Without replacement every full-size resample would contain the same values.'],
      ['A sample has 60 returns. Each bootstrap resample should contain:', ['30 returns', '59 returns', '60 returns'], 2, 'Resamples have the same size as the original sample.'],
      ['To cut the standard error of a simulation to one third, the number of trials must be multiplied by:', ['3', '6', '9'], 2, 'The error falls with the square root of the number of trials.'],
      ['An analytic method, compared with a simulation:', ['gives more insight into cause and effect', 'needs more computing time', 'can value any security'], 0, 'A formula shows how each input affects the result. But a formula does not exist for every security.'],
    ],
    sum: {
      formulas: [
        ['price from a log return', T`$P_T = P_0e^{r_{0,T}}$`, 'only with continuously compounded returns'],
        ['median and mean price', T`$P_0e^{\mu}$ and $P_0e^{\mu + \sigma^2/2}$`, 'the mean is always higher'],
        ['bad outcome, 5%', T`$P_0e^{\mu - 1.645\sigma}$`, 'one-sided quantile'],
        ['longer period, i.i.d. returns', T`$\mu T$ and $\sigma\sqrt T$`, 'the standard deviation grows with the square root'],
        ['precision of a simulation', T`$s/\sqrt n$`, 'four times the trials for half the error'],
      ],
      mistakes: [['“Lognormal returns.”', 'The price is lognormal, the log return is normal.'], ['“More trials make the model better.”', 'They reduce only the sampling error.'], ['“The bootstrap needs a normal distribution.”', 'It needs no distribution, only a representative sample.'], ['“The bootstrap can show worse days than the past.”', 'Single values never go beyond the observed ones.']],
      terms: [['lognormal distribution', 'the distribution of a variable whose logarithm is normal'], ['stationarity', 'mean and variance do not change over time'], ['risk factor', 'an uncertain input that drives the value'], ['Monte Carlo simulation', 'repeated random draws from assumed distributions'], ['trial', 'one complete run of the simulation'], ['resampling', 'drawing new samples from the observed sample'], ['bootstrap', 'resampling with replacement, same sample size'], ['standard error', 'the standard deviation of an estimate']],
      goals: [['Explain the relationship between normal and lognormal distributions and why prices are modelled as lognormal', '<a href="#sm-log">Part 1</a>, T1, T2, P1, P2'], ['Describe Monte Carlo simulation and its use in investments', '<a href="#sm-mc">Part 2</a>, T3, T4, T6, P3, P4'], ['Describe bootstrap resampling and its use in simulation', '<a href="#sm-boot">Part 3</a>, T5, P5']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In 2027 the closest modules are <i>Statistical Distributions of Financial Asset Prices and Returns</i> and <i>Simulation of Asset Prices and Returns</i>, which get their own chapters.',
    },
    defs: { PT: ['Future price (P_T)', 'The price at the end of the period.'], P0: ['Price today (P₀)', 'The starting price.'], r: ['Continuously compounded return', 'From the first to the second time in the subscript. Adds up over time.'], mu: ['Mean of the log return (μ)', 'For one year unless stated otherwise.'], s2: ['Variance of the log return (σ²)', 'The square of the standard deviation.'], sg: ['Standard deviation of the log return (σ)', 'Also called volatility.'], z: ['Standard normal random number (z)', 'Drawn from a normal distribution with mean 0 and standard deviation 1.'], c0: ['Call price today', 'The value we want to estimate.'], ST: ['Final share price', 'The price at the expiry of the option.'], Xk: ['Exercise price (X)', 'The price at which the share may be bought.'] },
    symbols: [['P_T', 'PT'], ['P_0', 'P0'], [/(?<![A-Za-z\\])r_\{[^{}]+\}/, 'r'], [T`\mu`, 'mu'], [T`\sigma^2`, 's2'], [T`\sigma`, 'sg'], ['c_0', 'c0'], ['S_T', 'ST']],
    terms: [['central limit theorem', 'The sum or average of many independent, identically distributed variables is approximately normal.'], ['standard error', 'The standard deviation of an estimate: how much it would vary from sample to sample.'], ['value at risk', 'Value at risk (VaR)', 'A loss that is exceeded only with a small given probability.'], ['with replacement', 'Sampling with replacement', 'The drawn value is put back, so it can be drawn again.'], ['continuously compounded return', 'The natural logarithm of the price ratio.'], ['quantile', 'A value that a given share of the outcomes does not exceed.'], ['risk factor', 'An uncertain input that drives the value of a security.'], ['volatility', 'The standard deviation of returns, usually per year.'], ['fat tails', 'Extreme values occur more often than the normal distribution predicts.'], ['i.i.d.', 'Independently and identically distributed: no memory, constant mean and variance.'], ['Black–Scholes–Merton', 'The best-known formula for the price of an option.'], ['stationarity', 'The mean and the variance stay constant over time.'], ['actuary', 'A specialist who calculates the obligations of insurers and pension funds.']],
  });
})();
