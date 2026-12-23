/* CAIA Level II · Risk and Risk Management · Private Equity Portfolio Design (topic of the earlier edition)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2);

  const vizApp = root => caseLab(root, 'Bottom-up or top-down?', '', [
    ['We meet 200 managers a year and take the best eight, wherever they are.', 0, '', 'Ranking of funds decides.'],
    ['First we determine: 40% US buyout, 25% Europe, 15% Asia, 20% venture; then we look for funds.', 1, '', 'Macro view and segments first.'],
    ['We take the best, but no more than 30% in one sector or vintage year.', 2, '', 'Selection within limits: mixed.'],
    ['In the end two thirds of the portfolio was in Californian software.', 0, '', 'Typical danger of pure selection.'],
    ['The segment is on the plan, but its only good fund is not raising money for two years.', 1, '', 'Typical problem of a strict plan.'],
    ['A new programme starts with the best funds and balances only from the fourth year.', 2, '', 'Practical development.'],
  ], ['Bottom-up', 'Top-down', 'Mixed']);

  function vizNum(root) {
    const f = frame(root, 'How many funds are enough?', 'Simulated fund multiples (skewed, with a common market part); 3,000 portfolios for each number.');
    const s = slider(f.ctr, { label: 'Dispersion of single funds', min: 0.2, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Common part (correlation)', min: 0, max: 0.6, step: 0.05, value: 0.1, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Number of funds', min: 1, max: 40, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const G = [1, 2, 3, 5, 8, 12, 20, 30, 40], sim = k => { const R = rng(17), Q = []; for (let i = 0; i < 1500; i++) { const z = normal(R); let w = 0; for (let j = 0; j < k; j++) w += 1.6 * Math.exp(s.value * (Math.sqrt(c.value) * z + Math.sqrt(1 - c.value) * normal(R)) - s.value ** 2 / 2); Q.push(w / k); } const m = mean(Q), d = sdev(Q); return [d, mean(Q.map(x => ((x - m) / d) ** 3)), Q.filter(x => x < 1).length / Q.length]; }, D = G.map(sim), S = D[0], me = sim(n.value);
      draw(f.plot, { height: 210, x: { domain: [1, 40], label: 'Number of funds', format: n0 }, y: { domain: [0, 1.15], label: 'Relative to one fund', format: p0 }, legend: [{ label: 'standard deviation', color: C1 }, { label: 'skewness', color: C2 }], series: [{ type: 'line', data: G.map((g, i) => [g, D[i][0] / S[0]]), color: C1, width: 3 }, { type: 'line', data: G.map((g, i) => [g, Math.max(0, Math.min(1.15, D[i][1] / S[1]))]), color: C2, width: 3 }, { type: 'vline', value: n.value, color: C3 }] });
      f.out.innerHTML = `<span>Standard deviation of the multiple: <b>${n2(me[0])}</b> instead of ${n2(S[0])}</span><span>Probability of losing money: <b>${p0(me[2])}</b> instead of ${p0(S[2])}</span>`;
      explain(f.calc, [
        ['Without a common part the standard deviation would fall like:', T`\frac{1}{\sqrt{${n.value}}} = ${P(1 / Math.sqrt(n.value), 0)}`],
        ['With it, it has a floor of about:', T`\sqrt{${F(c.value, 2)}} = ${P(Math.sqrt(c.value), 0)}`],
        ['Most of the dispersion has gone by 20 funds. But the positive skewness, i.e. the chance of a big winner deciding the result, disappears too: exactly what one buys venture funds for.', null],
      ]);
    }
    upd();
  }

  function vizFade(root) {
    const f = frame(root, 'Quality fades', 'Selection from the best downwards; costs per fund are fixed.');
    const q = slider(f.ctr, { label: 'Expected excess of the best fund', min: 0, max: 0.12, step: 0.005, value: 0.07, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Decline from fund to fund', min: 0, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Yearly cost per fund (thousand)', min: 0, max: 300, step: 10, value: 80, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Size of the programme (million)', min: 20, max: 1000, step: 20, value: 200, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Aversion to risk', min: 0, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const ex = n => q.value - d.value * (n - 1) / 2, co = n => n * k.value / 1000 / a.value, ri = n => l.value / 2 * (0.02 + 0.12 / n), u = n => ex(n) - co(n) - ri(n), X = Array.from({ length: 40 }, (_, i) => i + 1), Y = X.map(x => [x, u(x)]), b = Y.reduce((p, c) => c[1] > p[1] ? c : p), all = Y.map(y => y[1]).concat(X.map(ex));
      draw(f.plot, { height: 200, x: { domain: [1, 40], label: 'Number of funds', format: n0 }, y: { domain: [Math.max(-0.25, Math.min(...all)) - 0.01, Math.max(...all) + 0.01], label: '', format: p0 }, legend: [{ label: 'expected excess', color: C3 }, { label: 'after cost and risk', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, ex(x)]), color: C3, width: 2.4 }, { type: 'line', data: Y.filter(y => y[1] > -0.25), color: C1, width: 3 }, { type: 'points', data: [b], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Best number: <b>${b[0]}</b></span><span>Expected excess: <b>${p1(ex(b[0]))}</b>, cost ${p2(co(b[0]))}</span>`;
      explain(f.calc, [
        ['Average excess of the first n funds:', T`${P(q.value, 1)} - \frac{${b[0] - 1}}{2}\cdot ${P(d.value, 2)} = ${P(ex(b[0]), 2)}`],
        ['Cost:', T`\frac{${b[0]}\cdot ${F(k.value / 1000, 3)}}{${a.value}} = ${P(co(b[0]), 2)}`],
        ['Contracts, due diligence, monitoring depend on the number of funds, not on the amount. Small programmes are therefore better off with few funds or a fund of funds.', null],
      ]);
    }
    upd();
  }

  function vizCore(root) {
    const f = frame(root, 'Core and satellites', 'Core: established managers with a 14% return. Satellites: ten small commitments to new managers; the successful ones may be followed by large ones.');
    const w = slider(f.ctr, { label: 'Share of satellites', min: 0, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Probability that a new manager becomes excellent', min: 0, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Return of excellent ones', min: 0.1, max: 0.4, step: 0.01, value: 0.26, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Return of the others', min: -0.1, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const s1_ = p.value * g.value + (1 - p.value) * b.value, r1 = (1 - w.value) * 0.14 + w.value * s1_, m = p.value > 0 ? 1 - (1 - p.value) ** 10 : 0, r2 = (1 - w.value) * 0.14 + w.value * (m * g.value + (1 - m) * s1_), v = [['Core only', 0.14, MUTED], ['First round with satellites', r1, C4], ['Second round: only the good ones continued', r2, C3]];
      f.plot.innerHTML = bars(v.map(([l, x, c]) => ({ label: l, off: 0, w: Math.max(0, x) * 260, color: c, text: p1(x) })));
      f.out.innerHTML = `<span>First round costs: <b>${h1(r1 - 0.14)}</b></span><span>Later gain per round: <b>${h1(r2 - 0.14)}</b></span>`;
      explain(f.calc, [
        ['Satellites on average:', T`${F(p.value, 2)}\cdot ${P(g.value, 0)} + ${F(1 - p.value, 2)}\cdot ${P(b.value, 0)} = ${P(s1_, 1)}`],
        ['At least one of ten is excellent:', T`1 - ${F(1 - p.value, 2)}^{10} = ${P(m, 0)}`],
        ['A small commitment to an unknown team is an option: its value lies in the right to commit a large amount to the next fund. Whoever never exercises it has just collected mediocre funds.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Steady commitments or market timing?', 'Ten vintage years. Returns are lower after years of record fundraising. The timer commits more when things look good.');
    const a = slider(f.ctr, { label: 'Skill of the timer (−1: always late, 1: perfect)', min: -1, max: 1, step: 0.1, value: -0.3, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'How much the timer varies commitments', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = [0.19, 0.15, 0.08, 0.05, 0.12, 0.21, 0.24, 0.14, 0.07, 0.1], m = mean(r), d = sdev(r), z = r.map(x => (x - m) / d), o = [0.6, -1.1, 0.9, 0.4, -1.3, 0.2, -0.5, 1.4, 0.3, -0.9];
    function upd() {
      const sig = z.map((x, i) => a.value * x + Math.sqrt(1 - a.value ** 2) * o[i]), W = sig.map(x => Math.max(0, 1 + s.value * x)), t = W.reduce((x, y) => x + y, 0), R = W.reduce((x, w, i) => x + w * r[i], 0) / t;
      draw(f.plot, { height: 190, x: { domain: [0.5, 10.5], label: 'Vintage year', format: n0 }, y: { domain: [0, Math.max(...W, 1) * 1.1], label: 'Commitment (steady = 1)', format: n1 }, legend: [{ label: 'timer’s commitment', color: C4 }, { label: 'return · 10', color: C1 }], series: [{ type: 'hline', value: 1, color: MUTED, dash: true }, { type: 'line', data: W.map((w, i) => [i + 1, w]), color: C4, width: 3 }, { type: 'points', data: r.map((x, i) => [i + 1, Math.min(x * 10, Math.max(...W, 1) * 1.1)]), color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Steady: <b>${p1(m)}</b></span><span>Timer: <b>${p1(R)}</b> (${h1(R - m)})</span><span>Largest vintage: <b>${p0(Math.max(...W) / t)}</b> of the portfolio</span>`;
      explain(f.calc, [
        ['Return weighted with commitments:', T`\frac{\sum w_i r_i}{\sum w_i} = ${P(R, 1)}`],
        ['The date of investment is not even known at the time of the commitment: money flows out over the next 3–5 years. For this reason most programmes commit steadily, and at most adjust a little.', null],
      ]);
    }
    upd();
  }

  function vizMpt(root) {
    const f = frame(root, 'Why the optimiser wants 80% private equity', 'Shares: 6% excess return, 17% volatility. Optimal weights with risk aversion 3; the rest in shares.');
    const v = slider(f.ctr, { label: 'Volatility of private equity used', min: 0.06, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Its expected excess return', min: 0.03, max: 0.14, step: 0.005, value: 0.09, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Correlation with shares', min: 0, max: 0.95, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const w = (x, k) => { const cv = k * x * 0.17, D = x * x + 0.17 ** 2 - 2 * cv; return Math.max(0, Math.min(1, ((r.value - 0.06) / 3 + 0.17 ** 2 - cv) / D)); }, X = linspace(0.06, 0.4, 60);
      draw(f.plot, { height: 190, x: { domain: [0.06, 0.4], label: 'Volatility assumed for private equity', format: p0 }, y: { domain: [0, 1.02], label: 'Optimal weight', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, w(x, c.value)]), color: C1, width: 3 }, { type: 'points', data: [[v.value, w(v.value, c.value)]], color: C3, r: 7 }, { type: 'points', data: [[0.28, w(0.28, 0.75)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>With the values set: <b>${p0(w(v.value, c.value))}</b></span><span>With 28% volatility and correlation of 0.75 (red): <b>${p0(w(0.28, 0.75))}</b></span>`;
      explain(f.calc, [
        ['Weight:', T`w = \frac{(\mu_{PE} - \mu_S)/3 + \sigma_S^2 - \rho\,\sigma_{PE}\sigma_S}{\sigma_{PE}^2 + \sigma_S^2 - 2\rho\,\sigma_{PE}\sigma_S}`],
        ['The reported volatility is smoothed, the return depends on access to good funds, and the distribution is not normal. The result of the calculation follows from the assumption, not from the market.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2rm/pepf', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management · Earlier edition',
    title: 'Private Equity Portfolio Design',
    lead: 'A portfolio of private funds cannot be bought in an afternoon, nor corrected in one. Whoever commits today will know in ten years whether it was right. So the design has to be good in advance: which funds, how many, from which years, and how much for unknown managers?',
    tex: T`\text{portfolio} = \htmlClass{c-beta}{\text{core}} + \htmlClass{c-prem}{\text{satellites}}`,
    legend: [['c-beta', 'proven relationships'], ['c-prem', 'options on new ones']],
    story: [
      ['pf-app', '<path d="M30 56 V20 M20 30 L30 18 L40 30" fill="none" stroke="currentColor" stroke-width="5"/><path d="M90 8 V44 M80 34 L90 46 L100 34" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Bottom-up and top-down', 'And the mixed way'],
      ['pf-core', '<circle cx="60" cy="32" r="15" fill="currentColor"/><ellipse cx="60" cy="32" rx="46" ry="22" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="26" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="22" r="6" fill="var(--hero-accent)"/><circle cx="82" cy="51" r="6" fill="var(--hero-accent)"/>', 'Core–satellite', 'Exploit and explore'],
      ['pf-div', '<path d="M12 10 Q26 46 54 50 T110 52" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 56 H112" stroke="currentColor" stroke-width="3"/>', 'Diversification', '20 funds or 5?'],
      ['pf-risk', '<path d="M10 54 Q30 54 40 22 Q48 4 58 26 Q70 50 112 52" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="102" cy="44" r="7" fill="var(--hero-accent)"/>', 'Risk and return', 'Limits of theory'],
    ],
    secs: [
      ['pf-theory', 'Theory', 'Theory: a plan instead of trading', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Limited partner (LP)</b><p>Investor in the fund.</p></div>
<div><b>General partner (GP)</b><p>Manager of the fund.</p></div>
<div><b>Commitment</b><p>Amount promised, called over years.</p></div>
<div><b>Vintage year</b><p>Year in which a fund starts investing.</p></div>
<div><b>TVPI</b><p>Value and distributions / money paid in.</p></div>
<div><b>Re-up</b><p>Commitment to the same manager’s next fund.</p></div>
<div><b>Naive diversification</b><p>Equal distribution over managers, years, sectors.</p></div>
<div><b>Top quartile</b><p>Best quarter of comparable funds.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The dilemma between exploiting what is known and exploring what is new was formulated by the organisational researcher James March in 1991 for companies: those that only exploit become efficient and are one day overtaken; those that only explore never earn anything. Mathematically it had been known earlier as the “one-armed bandit” problem: how many coins should one put into an unknown machine when one already has a good one? An investor choosing between a proven and a new manager is standing in the same casino. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: design instead of correction</h3>
<p>With listed shares mistakes can be corrected any day. With private funds the main decisions are made <i>before</i> investing: how much, into which segments, how many managers, spread over which years. Three things then determine the result: <b>selection and monitoring of managers, management of liquidity, and design of the portfolio</b>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The quality of managers persists.</b> For venture still fairly well supported; for buyout much weaker since 2000.</p>
<p><b>2. We have access.</b> The best funds are full; an invitation is needed.</p>
<p><b>3. Data describe the market.</b> Short series, voluntary reporting, smoothed values.</p>
<p><b>4. The programme is continued.</b> One good vintage alone is luck.</p>
</div>`],
      ['pf-app', 'Approach', 'Bottom-up, top-down, mixed', T`
<table class="t"><tr><th></th><th>Bottom-up (screening)</th><th>Top-down</th></tr>
<tr><td>Starting point</td><td>managers, ranked by quality</td><td>economy, segments, target weights</td></tr>
<tr><td>Advantage</td><td>simple, robust; takes what matters most: the team</td><td>controlled risks, balanced</td></tr>
<tr><td>Drawback</td><td>unbalanced; dependent on opportunities</td><td>good funds are missing in some segments; weights cannot be reached exactly</td></tr></table>
<viz app>
<p>Most use the <b>mixed approach</b>: selecting managers within limits for sector, region, stage and vintage. In the beginning quality counts more than balance; in a mature programme the opposite is true. In both cases one has to look actively: the best funds do not advertise.</p>
<p><b>Six steps of the process:</b> objectives and allocation → portfolio design → search and due diligence → liquidity planning → monitoring → corrective actions (which are rare and expensive).</p>`],
      ['pf-core', 'Core–satellite', 'Core and satellites', T`
<table class="t"><tr><th></th><th>Core</th><th>Satellites</th></tr>
<tr><td>Purpose</td><td>exploit proven relationships; predictable base return</td><td>explore new managers, countries, strategies</td></tr>
<tr><td>Commitments</td><td>few and large, well diversified</td><td>many and small, or few with high risk</td></tr>
<tr><td>Measured by</td><td>benchmark, reliability</td><td>how many get into the core later</td></tr></table>
<viz core>
<p><b>How large should the satellites be?</b> Larger, if the horizon is long (more time to exercise the option), if there are reserves, and if the market is changing. Smaller at the beginning of a programme and in stable times.</p>
<p>Behavioural finance knows similar layers: a lower one protecting against poverty, an upper one for hope. The construction is not optimal in Markowitz’s sense, as correlations between layers are neglected, but it is understandable and lasts.</p>`],
      ['pf-div', 'Diversification', 'How much diversification?', T`
<viz num>
<p>Simulations in the literature show: with 20–30 funds about 80% of the standard deviation and skewness is gone; of excess kurtosis more than 80% already with five. Beyond that, mainly costs are added.</p>
<viz fade>
<table class="t"><tr><th>More funds, if…</th><th>Fewer funds, if…</th></tr>
<tr><td>venture capital with extreme dispersion</td><td>buyout, more homogeneous</td></tr>
<tr><td>no superior selection skill</td><td>proven access to the best</td></tr>
<tr><td>low tolerance for risk, regulated investor</td><td>small programme, high cost per fund</td></tr>
<tr><td>securitised portfolio of funds</td><td>upside wanted</td></tr></table>
<p><b>Naive diversification (1/N)</b> spreads evenly over managers, vintages, sectors, countries, stages. It needs no estimates, and prevents extreme concentration. A further purpose of an additional fund: a ticket for its successor.</p>
<viz time>`],
      ['pf-risk', 'Risk and return', 'Why does portfolio theory work only to a limited extent?', T`
<viz mpt>
<ul>
<li><b>Few, biased data:</b> voluntary reports, survivors, short series; innovations have no past.</li>
<li><b>Smoothed valuations</b> understate risk and correlation (<a href="#/caia2rm/liquidity">unsmoothing</a>).</li>
<li><b>No normal distribution:</b> many small losses, few huge gains.</li>
<li><b>No market portfolio:</b> one cannot hold “private equity as a whole”; one gets the funds one chose.</li>
<li><b>No rebalancing:</b> weights result from calls and distributions.</li>
<li><b>Vintage years</b> differ, and earlier ones say little about later ones: after record fundraising returns tended to be lower.</li></ul>
<p>The consequence is not to give up thinking, but simple robust rules, scenarios, and minimum and maximum allocations. How the risk can nevertheless be put into figures: <a href="#/caia2rm/perisk">next chapter</a>. On selection: <a href="#/caia2dd/manager">Manager Selection</a>.</p>`],
      ['pf-prac', 'In practice', 'How is it done in practice? A programme of 240 million', T`
<ol class="steps">
<li><b>Objective</b><span class="who">insurance company</span><p>4% of assets within seven years; shares + 3%.</p></li>
<li><b>Resources</b><p>Two employees, 0.9 million a year: enough for 12–14 funds.</p></li>
<li><b>Design</b><p>Core 75%: six managers of 25–35 million; satellites 25%: seven of 6–10.</p></li>
<li><b>Limits</b><p>No manager above 15%, no vintage above 25%, no sector above 30%.</p></li>
<li><b>Year one</b><span class="who">team</span><p>84 talks, 11 examinations, 3 commitments. Two desired funds are closed.</p></li>
<li><b>Year three</b><p>Asia is on the plan with 15%; reached: 4%. They do not fill it with second-rate funds.</p></li>
<li><b>Year five</b><p>Of the satellites two move into the core, three are not continued.</p></li>
<li><b>Year eight</b><p>Net PME difference +2.1%; almost all of it from two managers, one of them a former satellite.</p></li>
</ol>`],
    ],
    viz: { app: vizApp, num: vizNum, fade: vizFade, core: vizCore, time: vizTime, mpt: vizMpt },
    qa: [
      ['Compare the bottom-up and top-down approach.', 'Bottom-up ranks managers and picks the best: simple, robust, concentrated on quality, but the portfolio may become unbalanced and dependent on chance. Top-down determines segments and weights by the economic outlook and then looks for funds: it controls risk, but good funds are not available everywhere at the desired time. The mixed approach selects within limits.', ['quality first', 'weights first', 'mixed']],
      ['Explain the core–satellite approach in private equity.', 'The core consists of established managers with larger commitments and predictable return. Satellites are smaller commitments to new managers or strategies; they act like options, as successful ones can be followed by large commitments. Their share should grow with horizon, reserves and change in the market.', ['proven, large', 'option on the next fund', 'determinants of size']],
      ['Why does it make little sense to hold more than 20–30 funds?', 'By then about 80% of the standard deviation has been diversified away; the common market part remains. Further funds bring mainly costs, are of lower expected quality, and remove the desired positive skewness. Exceptions are securitised portfolios or extremely dispersed venture strategies.', ['little further reduction', 'cost, quality', 'skewness lost']],
      ['Give reasons why mean–variance optimisation is hardly suitable for private equity.', 'Returns are smoothed and biased; series are short; the distribution is skewed; correlations and premiums are uncertain; the market portfolio cannot be bought; and weights cannot be adjusted. Small changes in the assumed volatility alter the optimal weight from almost everything to a fraction.', ['data', 'distribution', 'no trading']],
      ['Compare cost averaging and market timing for commitments.', 'With cost averaging the same amount is committed every year, giving automatic vintage diversification. Timing attempts to commit more before good years. It is difficult, since money is invested years later, returns are known even later, and high optimism with much capital has rather been followed by poor returns.', ['steady', 'delay', 'fundraising cycle']],
    ],
    probs: [
      ['Dispersion (3 points)', 'The TVPI of single funds has a standard deviation of 0.9; pairwise correlation 0.15. Standard deviation of a portfolio of 1, 10, 30 equal funds? Lower limit?', [
        ['Formula', T`$$0.9\sqrt{\frac{1 - 0.15}{n} + 0.15}$$`],
        ['10; 30', T`$$0.9\sqrt{0.235} = 0.436;\quad 0.9\sqrt{0.1783} = 0.380$$`],
        ['Limit', T`$$0.9\sqrt{0.15} = 0.349$$`]]],
      ['Cost per fund (3 points)', 'Fixed cost 70,000 per fund a year. Programme of 40 million: cost with 5 and with 20 funds? What size of programme keeps 20 funds below 0.4%?', [
        ['5; 20', T`$$0.35/40 = 0.88\%;\quad 1.4/40 = 3.5\%$$`],
        ['Size', T`$$1.4/0.004 = 350\ \text{million}$$`]]],
      ['Satellite as an option (4 points)', 'Eight satellites of 5 million each; probability of 20% for excellent (25% return a year), otherwise 6%; core 13%. Expected return of the first round? Probability of finding at least one excellent manager?', [
        ['Average', T`$$0.2\cdot 25 + 0.8\cdot 6 = 9.8\%:\ -3.2\%\ \text{against the core}$$`],
        ['At least one', T`$$1 - 0.8^8 = 83\%$$`],
        ['Use', 'Each later 30 million with this manager brings 12 points more than the core a year: 3.6 million.'],
        ['Price', T`$$40\cdot 3.2\% = 1.28\ \text{million a year}$$`]]],
      ['Vintages (3 points)', 'Returns of four vintages: 18%, 6%, 9%, 21%. Commitments of the timer: 60, 140, 130, 70; steady: 100 each. Returns?', [
        ['Steady', T`$$13.5\%$$`],
        ['Timer', T`$$\frac{60\cdot 18 + 140\cdot 6 + 130\cdot 9 + 70\cdot 21}{400} = 11.4\%$$`],
        ['Reason', 'More money was committed in the years which turned out weak.']]],
      ['Recommend (3 points)', 'A programme of 60 million holds 34 funds, 22 of which are from the vintages of the past two years; 45% of companies are in software. Recommend.', [
        ['Number', 'Too many for the size: concentrate on 8–12 managers.'],
        ['Vintages', 'Commit steadily, less in the next few years, perhaps acquire older stakes on the secondary market.'],
        ['Sector', 'Look through to companies; limit for software in new commitments.']]],
    ],
    vignette: '<p><b>Case.</b> Tindalos Mutual starts a private equity programme of 180 million with a team of three. Head Marguerite Oyelaran wants “the best funds, whatever they are”. Her colleague Bastian Krol prefers fixed weights: 50% buyout, 30% venture, 20% growth, each half in Europe and America. The CFO’s optimiser recommends 70% of all assets in private equity: it used a volatility of 9% from quarterly fund values.</p><p>Costs are 90,000 per fund a year. The plan provides for 25% in seven new managers. The board would like to double commitments next year, “since fundraising is breaking all records”.</p>',
    mcq: [
      ['Oyelaran’s approach is:', ['bottom-up', 'top-down', 'market timing', 'naive diversification'], 0, 'It starts with individual funds, and the allocation results from these. Top-down would begin with weights.'],
      ['Its main danger:', ['an unbalanced portfolio', 'excessive cost of data', 'too much cash', 'too low expected quality'], 0, 'If the best are all in the same region or strategy, everything depends on one development.'],
      ['The main problem with Krol’s approach:', ['good funds are not available in each segment when needed', 'risk is ignored', 'it needs no plan', 'it produces only one vintage'], 0, 'Fixed weights force one to take second-rate funds, or to leave gaps, if no good one is raising money.'],
      ['The compromise usual in practice:', ['selection within limits for segments', 'random selection', 'only funds of funds', 'yearly change of approach'], 0, 'Quality decides, but nobody may exceed the limits. This combines the advantages of both.'],
      ['The optimiser’s 70% result mainly from:', ['smoothed volatility', 'high correlation', 'low expected return', 'costs'], 0, 'Quarterly appraised values make 9% out of what is probably 25% or more. The optimiser believes in a miracle.'],
      ['Yearly cost with 30 funds as a share of the programme:', ['1.5%', '0.5%', '2.7%', '0.05%'], 0, '2.7 / 180.'],
      ['The seven new managers are:', ['satellites with an option on later commitments', 'the core', 'a hedge', 'index replication'], 0, 'They are small, risky and give the right to be invited again on success.'],
      ['The success of this part should be judged mainly by:', ['how many of them deserve larger commitments later', 'the return in the first year', 'the number of meetings', 'their size'], 0, 'Most will be ordinary. The purpose is to discover early the few with whom one would like to grow.'],
      ['On the board’s wish: after record fundraising returns tended to be', ['lower', 'higher', 'unaffected', 'riskless'], 0, 'When money is abundant, prices rise. The best years often followed weak fundraising.'],
      ['Beyond about 20–30 funds additional ones mainly bring:', ['costs and mediocre quality', 'much less risk', 'higher skewness', 'more liquidity'], 0, 'Most of the specific risk has already disappeared, and really good managers are rare.'],
      ['Diversification reduces positive skewness, which is:', ['a disadvantage for those seeking rare big winners', 'always an advantage', 'impossible', 'a measure of cost'], 0, 'Great winners disappear in the average. Whoever hopes for them pays for safety with the chance.'],
      ['A larger satellite share is justified by:', ['a long horizon and a changing market', 'the first year of the programme', 'lack of reserves', 'a stable, transparent market'], 0, 'The new relationships bear fruit only after years, and in a changing market today’s leaders may be overtaken.'],
    ],
    sum: {
      formulas: [['dispersion with n funds', T`$\sigma\sqrt{\frac{1-\rho}{n}+\rho}$`, 'equal weights'], ['cost', 'number of funds · cost per fund / programme', ''], ['find at least one', '$1-(1-p)^n$', '']],
      mistakes: [['More funds = better portfolio.', 'Up to about 20, then mainly costs.'], ['Fill the plan at any price.', 'Better a gap than a poor fund.'], ['Satellites judged by their first return.', 'By the option value.'], ['Reported volatility in the optimiser.', 'Unsmooth first.']],
      terms: [['screening', 'search and ranking of funds'], ['cost averaging', 'equal amounts at regular intervals'], ['fund of funds', 'fund investing in funds'], ['growth capital', 'minority stakes in growing firms'], ['real option', 'right to a later investment'], ['1/N', 'equal weighting']],
      goals: [['Bottom-up and top-down', '<a href="#pf-app">Part 1</a>, T1'], ['Core–satellite', '<a href="#pf-core">Part 2</a>, T2, P3'], ['Diversification', '<a href="#pf-div">Part 3</a>, T3, T5, P1–P2, P4'], ['Risk and return', '<a href="#pf-risk">Part 4</a>, T4, P5']],
      note: 'This topic had its own chapter in the 3rd edition; in the 4th it is divided among several. Previous: <a href="#/caia2rm/systems">Risk Measurement and Systems</a>. Next: <a href="#/caia2rm/perisk">Measuring Private Equity Risk</a>.',
    },
    defs: { s: ['Dispersion of a single fund', ''], rho: ['Correlation', ''], n: ['Number of funds', ''], p: ['Probability of an excellent manager', ''], w: ['Weight of private equity', ''], mP: ['Expected return of private equity', ''], mS: ['Expected return of shares', ''], sP: ['Volatility of private equity', ''], sS: ['Volatility of shares', ''] },
    symbols: [[T`\sigma`, 's'], [T`\rho`, 'rho'], ['n', 'n'], ['p', 'p'], ['w', 'w'], [T`\mu_{PE}`, 'mP'], [T`\mu_S`, 'mS'], [T`\sigma_{PE}`, 'sP'], [T`\sigma_S`, 'sS'], [T`\sigma_{PE}^2`, 'sP'], [T`\sigma_S^2`, 'sS']],
    terms: [['due diligence', 'Thorough examination before investing.'], ['vintages', 'Years in which funds start investing.'], ['buyout', 'Purchase of whole companies, usually with debt.'], ['skewness', 'Asymmetry of a distribution.'], ['kurtosis', 'Weight of the tails of a distribution.'], ['secondary market', 'Market for existing fund stakes.'], ['PME', 'Public market equivalent: comparison with an index with the same payments.']],
  });
})();
