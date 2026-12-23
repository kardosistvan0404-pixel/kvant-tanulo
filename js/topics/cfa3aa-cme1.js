/* CFA Level III · Asset Allocation · Capital Market Expectations, Part 1: Framework and Macro Considerations
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, rng, normal, mean, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizTrend(root) {
    const f = frame(root, 'From trend growth to the long-term return of shares', 'The anchor: in the long run shares cannot grow faster than the economy.');
    const l = slider(f.ctr, { label: 'Labour input growth', min: -0.01, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Productivity growth', min: 0, max: 0.05, step: 0.001, value: 0.012, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.06, step: 0.001, value: 0.021, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.06, step: 0.001, value: 0.028, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Yearly change of P/E and profit share', min: -0.03, max: 0.03, step: 0.001, value: 0, format: p1 }, upd);
    function upd() {
      const g = l.value + p.value, n = g + i.value, cap = n + v.value, t = cap + d.value, M = Math.max(Math.abs(t), n, 0.02) * 1.05, neg = x => Math.max(0, x);
      f.plot.innerHTML = bars([
        { label: 'Real trend growth', w: neg(g) / M * 100, color: C1, text: p1(g) },
        { label: 'Nominal growth', w: neg(n) / M * 100, color: C5, text: p1(n) },
        { label: 'Price growth of shares', w: neg(cap) / M * 100, color: C4, text: p1(cap) },
        { label: 'Total return', w: neg(t) / M * 100, color: C3, text: p1(t) }]);
      f.out.innerHTML = `<span>Real trend growth: <b>${p1(g)}</b></span><span>Expected return of shares: <b>${p1(t)}</b></span>`;
      explain(f.calc, [
        ['Real growth = labour input + productivity.', T`${P(l.value, 1)} + ${P(p.value, 1)} = ${P(g, 1)}`],
        ['Nominal growth = real growth + inflation.', T`${P(g, 1)} + ${P(i.value, 1)} = ${P(n, 1)}`],
        ['Price growth = nominal growth + change of the profit share + change of P/E. In the long run the last two are zero.', T`${P(n, 1)} + (${P(v.value, 1)}) = ${P(cap, 1)}`],
        ['Total return with dividends:', T`${P(cap, 1)} + ${P(d.value, 1)} = ${P(t, 1)}`],
      ]);
    }
    upd();
  }

  function vizRegime(root) {
    const f = frame(root, 'How long a past should we look at?', '40 years of returns. In year 25 the regime changed: the true mean fell.');
    const k = slider(f.ctr, { label: 'We use the last … years', min: 3, max: 40, step: 1, value: 40, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'True mean before', min: 0, max: 0.15, step: 0.01, value: 0.11, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'True mean now', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    let seed = 4; button(f, 'New history', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), D = Array.from({ length: 40 }, (_, t) => [t + 1, (t < 25 ? a.value : b.value) + 0.12 * normal(R)]), S = D.slice(40 - k.value).map(x => x[1]), m = mean(S), se = 0.12 / Math.sqrt(k.value);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 41], label: 'Year', format: n0 }, y: { domain: [-0.35, 0.45], label: 'Return', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 25.5, color: C2 }, { type: 'points', data: D.slice(0, 40 - k.value), color: MUTED, r: 4 }, { type: 'points', data: D.slice(40 - k.value), color: C1, r: 5 }, { type: 'line', data: [[41 - k.value, m], [40, m]], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Estimate: <b>${p1(m)}</b></span><span>True mean now: ${p1(b.value)}</span><span>Standard error: <b>±${p1(se)}</b></span>`;
      explain(f.calc, [
        ['Mean of the chosen years, and its uncertainty:', T`\frac{\sigma}{\sqrt{n}} = \frac{12\%}{\sqrt{${k.value}}} = ${P(se, 1)}`],
        [k.value > 15 ? `${k.value - 15} of the years used belong to the old regime, so the estimate is pulled towards ${p0(a.value)}.` : 'Only years of the new regime are used. No bias, but the estimate is very uncertain.', null],
        ['This is the dilemma: a long sample is more precise, a short one more relevant. Two questions help: is there a reason to think the regime changed, and does a test confirm it?', null],
      ]);
    }
    upd();
  }

  function vizShock(root) {
    const f = frame(root, 'Three kinds of damage after a shock', 'A shock can lower the level of output, its growth, or both.');
    const lv = slider(f.ctr, { label: 'Permanent fall in level', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const gr = slider(f.ctr, { label: 'Permanent fall in growth', min: 0, max: 0.02, step: 0.0025, value: 0, format: p2 }, upd);
    const rec = slider(f.ctr, { label: 'Temporary fall, first year', min: 0, max: 0.15, step: 0.01, value: 0.04, format: p0 }, upd);
    function upd() {
      const g = 0.025, A = t => 100 * (1 + g) ** t, B = t => t < 5 ? A(t) : A(5) * (1 - lv.value) * (1 + g - gr.value) ** (t - 5) * (1 - rec.value * Math.exp(-(t - 5) / 1.5)), X = linspace(0, 20, 200), e = B(20) / A(20) - 1, ty = gr.value > 0 ? 'the growth path changes: the worst kind' : lv.value > 0 ? 'the level is lost, growth returns' : 'full recovery';
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 20], label: 'Year', format: n0 }, y: { domain: [75, 170], label: 'Output', format: n0 }, legend: [{ label: 'old trend', color: MUTED }, { label: 'after the shock', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, A(t)]), color: MUTED, width: 2, dash: true }, { type: 'line', data: X.map(t => [t, B(t)]), color: C1, width: 3 }, { type: 'vline', value: 5, color: C2 }] });
      f.out.innerHTML = `<span>Loss after 15 years: <b>${p1(-e)}</b></span><span>Type: <b>${ty}</b></span>`;
      explain(f.calc, [
        ['The old path would give in year 20:', T`100\cdot 1.025^{20} = ${F(A(20), 1)}`],
        ['The new one:', T`${F(B(20), 1)}`],
        ['For the long-term forecast only a change of the trend matters. For the next year or two the temporary fall counts.', null],
      ]);
    }
    upd();
  }

  const PH = [
    ['Initial recovery', 'low, still falling', 'low', 'rising, steep curve', 'cyclical, small and weak companies rise'],
    ['Early expansion', 'moderate', 'rising', 'stable or slightly rising', 'shares rise'],
    ['Late expansion', 'rising', 'restrictive', 'rising, flatter curve', 'volatile, near the peak'],
    ['Slowdown', 'still high', 'at the peak', 'at the peak, then falling; inverted curve', 'falling, quality does better'],
    ['Contraction', 'falling', 'falling', 'falling, curve steepens again', 'falls first, rises towards the end'],
  ];
  function vizCycle(root) {
    const f = frame(root, 'Five phases of the business cycle', 'Where do we stand, and what follows from it for the markets?');
    const s = slider(f.ctr, { label: 'Phase', min: 1, max: 5, step: 1, value: 2, format: v => PH[v - 1][0] }, upd);
    function upd() {
      const y = x => Math.sin((x - 0.7) / 5 * 2 * Math.PI - Math.PI / 2 + 0.6), X = linspace(0, 5, 120), i = s.value - 1, c = y(i + 0.5);
      draw(f.plot, { height: 170, autoFit: false, x: { domain: [0, 5], label: 'Time', format: () => '' }, y: { domain: [-1.3, 1.3], label: 'Output gap', format: () => '' }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[i + 0.5, c]], color: C4, r: 9 }] });
      f.out.innerHTML = table(['', PH[i][0]], [['Inflation', PH[i][1]], ['Policy rate', PH[i][2]], ['Bond yields', PH[i][3]], ['Shares', PH[i][4]]]);
      explain(f.calc, [
        ['The curve shows the output gap: positive when the economy works above its trend.', null],
        ['Length and strength of the phases always differ, so the table is a starting point, not a timetable. Markets move some months before the economy.', null],
        ['For horizons longer than a full cycle the phase hardly matters: then the trend is the guide.', null],
      ]);
    }
    upd();
  }

  const INF = [
    ['Deflation', ['+', 'if the rate cannot go below zero, real return is high'], ['++', 'fixed payments are worth more (if the issuer survives)'], ['−', 'falling revenue, fixed debt'], ['−', 'rents and values fall, debt remains']],
    ['Low, as expected', ['0', 'yield follows inflation'], ['0', 'expected inflation is in the yield'], ['+', 'predictable, cheap financing'], ['0', 'rent rises with inflation']],
    ['Above expectations', ['+', 'yield is reset soon'], ['−', 'yields rise, prices fall'], ['−', 'central bank tightens; fewer can pass on costs'], ['+', 'value and rents rise']],
    ['Very high', ['0', 'usually lags behind'], ['−−', 'large real loss'], ['−−', 'uncertainty, falling multiples'], ['+', 'real asset, protects']],
  ];
  function vizInfl(root) {
    const f = frame(root, 'What does inflation do to asset classes?', 'The surprise counts, not the level: what is expected is already in the price.');
    const s = slider(f.ctr, { label: 'Inflation', min: 1, max: 4, step: 1, value: 3, format: v => INF[v - 1][0] }, upd);
    function upd() {
      const r = INF[s.value - 1];
      f.plot.innerHTML = table(['Asset class', 'Effect', 'Why'], ['Cash', 'Nominal bonds', 'Shares', 'Property'].map((n, i) => [n, `<b style="color:${r[i + 1][0].includes('+') ? C3 : r[i + 1][0] === '0' ? MUTED : C2}">${r[i + 1][0]}</b>`, r[i + 1][1]]));
      f.out.innerHTML = `<span>Case: <b>${r[0]}</b></span>`;
      explain(f.calc, [
        ['Deflation is dangerous because of debt: the debt remains, while income and collateral shrink. In addition the policy rate cannot fall much below zero.', null],
        ['Disinflation is not deflation: prices still rise, only more slowly.', null],
      ]);
    }
    upd();
  }

  function vizPolicy(root) {
    const f = frame(root, 'Monetary and fiscal policy together shape the curve', 'Target rate by the Taylor rule, and the shape of the yield curve by the mix of policies.');
    const n = slider(f.ctr, { label: 'Neutral real rate', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Expected inflation (target 2%)', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth above trend', min: -0.04, max: 0.04, step: 0.0025, value: -0.01, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Actual policy rate', min: 0, max: 0.12, step: 0.0025, value: 0.02, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Change of structural deficit, % of GDP', min: -0.03, max: 0.03, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const t = n.value + i.value + 0.5 * g.value + 0.5 * (i.value - 0.02), loose = m.value < t, fl = b.value > 0, L = Math.max(0.002, 0.01 + n.value + i.value * 0.6 + 0.008 + 0.35 * b.value + 0.3 * (m.value - n.value - i.value) * 0.5), c = x => L + (m.value - L) * Math.exp(-x / 4), sh = b.value === 0 ? 'fiscal policy is neutral' : loose && fl ? 'both stimulate: steep curve, growth ahead' : loose ? 'loose monetary, tight fiscal: moderately steep, outcome uncertain' : fl ? 'tight monetary, loose fiscal: flat, outcome uncertain' : 'both restrict: inverted, recession likely';
      draw(f.plot, { height: 200, autoFit: false, x: { domain: [0, 30], label: 'Maturity, years', format: n0 }, y: { domain: [0, Math.max(0.06, m.value, L) * 1.15], label: 'Yield', format: p0 }, legend: [{ label: 'yield curve', color: C1 }, { label: 'Taylor rule', color: C4 }], series: [{ type: 'hline', value: Math.max(0, t), color: C4 }, { type: 'line', data: linspace(0, 30, 90).map(x => [x, c(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Taylor rule: <b>${p2(t)}</b></span><span>Monetary policy: <b>${loose ? 'loose' : 'tight'}</b></span><span>${sh}</span>`;
      explain(f.calc, [
        ['Target rate:', T`${P(n.value, 2)} + ${P(i.value, 2)} + 0.5\cdot(${P(g.value, 2)}) + 0.5\cdot(${P(i.value, 2)} - 2\%) = ${P(t, 2)}`],
        ['Real target rate, if expected inflation is taken to the left:', T`${P(t, 2)} - ${P(i.value, 2)} = ${P(t - i.value, 2)}`],
        ['On the fiscal side it is not the deficit but its change by decision that counts. Deficits which grow by themselves in a recession are not stimulus.', null],
        ['The curve itself is only a sketch.', null],
      ]);
    }
    upd();
  }

  function vizLink(root) {
    const f = frame(root, 'Links between countries: whose money finances whom?', 'Percent of GDP.');
    const s = slider(f.ctr, { label: 'Private saving', min: 0.1, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Private investment', min: 0.1, max: 0.35, step: 0.01, value: 0.22, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Budget balance (T − G)', min: -0.1, max: 0.05, step: 0.01, value: -0.04, format: p0 }, upd);
    function upd() {
      const a = s.value - i.value, x = a + g.value, M = Math.max(Math.abs(a), Math.abs(g.value), Math.abs(x), 0.01), z = (l, v) => ({ label: l, off: v < 0 ? 50 - Math.abs(v) / M * 50 : 50, w: Math.abs(v) / M * 50, color: v < 0 ? C2 : C3, text: p0(v) });
      f.plot.innerHTML = bars([z('Private sector S − I', a), z('Government T − G', g.value), z('Current account X − M', x)]);
      f.out.innerHTML = `<span>${x < 0 ? `The country needs <b>${p0(-x)}</b> of GDP from abroad every year` : x > 0 ? `The country lends <b>${p0(x)}</b> of GDP abroad` : 'In balance'}</span>`;
      explain(f.calc, [
        ['Net exports = private surplus + government surplus.', T`(${P(s.value, 0)} - ${P(i.value, 0)}) + (${P(g.value, 0)}) = ${P(x, 0)}`],
        ['Current and capital account mirror each other: a deficit of one is the surplus of the other. If foreign money stops coming, spending has to fall, usually with a recession and a weaker currency.', null],
      ]);
    }
    upd();
  }

  const vizTraps = root => caseLab(root, 'Which trap has the forecaster fallen into?', 'Nine problems of forecasting in short stories.', [
    ['The forecast of output is based on figures that will be revised twice more in the coming year.', 1, '', 'Economic data arrive late, are revised, and their definitions change.', ['Data mining', 'Limits of economic data', 'Correlation taken as cause']],
    ['The average return of a hedge fund index contains only funds alive today.', 0, '', 'Survivorship bias: a data measurement error.', ['Measurement error and bias', 'Model uncertainty', 'Conditioning ignored']],
    ['Volatility is estimated from yearly appraisals of property, and is very low.', 0, '', 'Smoothed data underestimate volatility and correlation.', ['Measurement error and bias', 'Status quo bias', 'Regime change']],
    ['The 1980s and 2010s are averaged to estimate bond returns.', 2, '', 'Different inflation and monetary policy: nonstationary data.', ['Anchoring', 'Data mining', 'Regime change']],
    ['In the past, investors feared a war that did not break out. Returns were high. The analyst takes the past return as expected.', 1, '', 'Ex post is not ex ante: the fear was in the price in advance.', ['Overconfidence', 'Using ex post for ex ante', 'Rebased index']],
    ['After 300 attempts it turned out that the market follows the price of butter in one country.', 0, '', 'Without economic logic a relationship is probably chance. Test it out of sample.', ['Data mining', 'Prudence bias', 'Time period bias']],
    ['The beta of a sector is 1.2 on average; in recessions 1.6. A recession is coming, and the analyst uses 1.2.', 2, '', 'The current state is information that has to be used.', ['Availability bias', 'Survivorship bias', 'Conditioning information ignored']],
    ['Sales of ice cream and drownings rise together, so ice cream should be regulated.', 1, '', 'A third variable, summer, drives both.', ['Data mining', 'Correlation taken as cause', 'Model uncertainty']],
    ['The first speaker at the meeting mentions 4%, and everybody forecasts between 3.5% and 4.5%.', 0, '', 'Too much weight on the first number.', ['Anchoring', 'Confirmation bias', 'Status quo bias']],
    ['The forecaster is sure of a crash, but writes only “slightly lower returns”, in order not to stand out.', 2, '', 'Forecasts are too moderate, from fear of being extreme.', ['Overconfidence', 'Availability bias', 'Prudence bias']],
    ['Because of the memory of 2008, the analyst expects a banking crisis every year.', 1, '', 'What is easily remembered seems more probable.', ['Status quo bias', 'Availability bias', 'Anchoring']],
  ], ['', '', '']);

  KT.chapter({
    id: 'cfa3aa/cme1', level: 'III',
    kicker: 'CFA Level III · Asset Allocation',
    title: 'Capital Market Expectations, Part 1: Framework and Macro Considerations',
    lead: 'How much will shares, bonds and property return in the next ten years? Nobody knows, but every pension fund has to write down a number. This chapter shows how an honest number is made: by a process, from the growth of the economy, with attention to the cycle, and knowing the traps.',
    tex: T`\%\Delta V = \htmlClass{c-beta}{\%\Delta GDP} + \%\Delta S + \htmlClass{c-prem}{\%\Delta PE}`,
    legend: [['c-beta', 'nominal growth of the economy: decides in the long run'], ['c-prem', 'valuation: decides in the short run']],
    story: [
      ['c1-frame', '<path d="M14 50 H34 V38 H54 V26 H74 V14 H104" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="104" cy="14" r="6" fill="var(--hero-accent)"/>', 'Framework and traps', 'Seven steps, nine problems'],
      ['c1-trend', '<path d="M12 52 L108 14" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 48 C24 34 32 54 46 36 S66 38 76 24 S96 30 108 12" fill="none" stroke="currentColor" stroke-width="2.5"/>', 'Trend growth', 'Anchor of returns'],
      ['c1-cycle', '<path d="M10 32 C24 4 40 4 54 32 S86 60 110 26" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 32 H112" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="33" cy="11" r="6" fill="var(--hero-accent)"/>', 'Cycle and inflation', 'Five phases'],
      ['c1-policy', '<path d="M14 52 C30 24 60 18 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M14 18 C40 24 70 36 108 40" fill="none" stroke="currentColor" stroke-width="3"/>', 'Policy and the curve', 'Taylor rule, links'],
    ],
    secs: [
      ['c1-theory', 'Theory', 'Theory: why do we need expectations?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Capital market expectations</b><p>Expected return, risk and correlation of asset classes.</p></div>
<div><b>Strategic allocation</b><p>Long-term division of wealth. Its input is this forecast.</p></div>
<div><b>Trend growth</b><p>The pace the economy can sustain without rising inflation.</p></div>
<div><b>Output gap</b><p>Actual output relative to the trend.</p></div>
<div><b>Regime</b><p>A period with lasting rules: policy, technology, inflation.</p></div>
<div><b>Exogenous shock</b><p>Comes from outside, unexpected, so it was not in prices.</p></div>
<div><b>Neutral rate</b><p>Policy rate that neither slows nor stimulates.</p></div>
<div><b>Quantitative easing</b><p>Purchase of bonds on a large scale by the central bank.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1956 <b>Robert Solow</b> and <b>Trevor Swan</b> showed that lasting growth per head can come only from better technology: more machines alone bring less and less. This is why strategists look at population and productivity when they forecast a ten-year share return. The rule of <b>John Taylor</b> (1993) gave the other half: a simple formula which described quite well what the American central bank did. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The longer the horizon, the simpler the forecast. For ten years the trend is enough: growth, inflation, dividends. For one year the phase of the cycle, policy and valuation decide. Whoever mixes the two horizons makes the most common mistake of the profession.</p>
<deal flow>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The profit share is constant in the long run.</b> It may rise for decades, but cannot exceed the whole of output. Without this, shares would not be tied to the economy.</p>
<p><b>2. P/E returns to its mean.</b> True in the long run, not in the short run.</p>
<p><b>3. The past has a message for the future.</b> Only within one regime.</p>
<p><b>4. The expectations are consistent.</b> Between asset classes (the same inflation everywhere) and between horizons (one-year and ten-year forecasts do not contradict).</p>
</div>`],
      ['c1-frame', 'Framework and traps', 'The framework and nine traps', T`
<table class="t"><tr><th>Step</th><th>What to do</th></tr>
<tr><td>1. Needs</td><td>which asset classes, which horizon, from the policy statement</td></tr>
<tr><td>2. History</td><td>what drove past returns, what range is plausible</td></tr>
<tr><td>3. Method</td><td>choose a model, know its input needs</td></tr>
<tr><td>4. Data</td><td>best available source</td></tr>
<tr><td>5. Interpretation</td><td>current conditions, experience, consistent assumptions</td></tr>
<tr><td>6. Expectation</td><td>number with written reasons</td></tr>
<tr><td>7. Feedback</td><td>compare with outcomes, improve the process</td></tr></table>
<p><b>A good forecast</b> is unbiased, objective, well researched, efficient (small error) and consistent.</p>
<viz traps>
<viz regime>
<div class="box key"><b>Three kinds of uncertainty.</b> Model: is it the right model? Parameter: are its coefficients well estimated? Input: is what we put into it right? The first is the largest.</div>`],
      ['c1-trend', 'Trend growth', 'Trend growth, shocks, forecasting methods', T`
<viz trend>
<div class="fgrid">
<div class="fcard"><span class="flabel">Trend growth</span>$$\footnotesize \text{labour force} + \text{participation} + \text{capital} + \text{TFP}$$</div>
<div class="fcard"><span class="flabel">Value of shares</span>$$V = GDP\cdot S\cdot PE$$</div>
</div>
<p>Capital here means the <i>contribution</i> of additional machines per worker; labour productivity = capital deepening + total factor productivity.</p>
<p><b>Why faster-growing countries do not always have better shares:</b> growth may already be in the price; many new shares are issued; growth comes to unlisted companies or employees. High investment gives growth, not necessarily profit.</p>
<viz shock>
<div class="compare">
<div class="card"><h4>Shocks that may change the trend</h4><p>policy, politics and wars, technology, natural resources, financial crisis. A natural disaster usually only affects the short run.</p></div>
<div class="card"><h4>After a financial crisis</h4><p>Banks lend less, firms and households repay debts, so both the level and the pace often remain lower.</p></div>
</div>
<h3>Three ways to forecast the economy</h3>
<table class="t"><tr><th></th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Econometric model</td><td>many factors, consistent, quick to rerun</td><td>complex, relationships change, false precision; poor at turning points</td></tr>
<tr><td>Leading indicators</td><td>simple, focus on turning points</td><td>revised, false signals, yes or no answer</td></tr>
<tr><td>Checklist</td><td>flexible, uses judgement</td><td>subjective, slow, depends on the person</td></tr></table>`],
      ['c1-cycle', 'Cycle and inflation', 'Business cycle and inflation', T`
<viz cycle>
<viz infl>`],
      ['c1-policy', 'Policy and the curve', 'Monetary and fiscal policy, yield curve, links between countries', T`
<viz policy>
<table class="t"><tr><th></th><th>Loose fiscal</th><th>Tight fiscal</th></tr>
<tr><td>Loose monetary</td><td>steep curve, growth</td><td>moderately steep, uncertain</td></tr>
<tr><td>Tight monetary</td><td>flat, uncertain</td><td>inverted, recession</td></tr></table>
<h3>When interest rates are negative</h3>
<ul>
<li>For a long-term forecast start from the neutral rate, not from the negative one.</li>
<li>For a shorter one the path back to normal has to be forecast, in several scenarios.</li>
<li>History has few comparable periods, so statistics help less.</li>
<li>Negative rates are typical of contraction or early recovery.</li>
</ul>
<viz link>
<div class="box warn"><b>Fixed exchange rate.</b> A country that pegs its currency takes over the interest rate of the other. Its own rate is usually higher, by as much as the market doubts the peg. Without a peg, higher yields attract capital, or compensate for an expected weakening: real yields should be compared.</div>`],
      ['c1-prac', 'In practice', 'How is it done in practice? The yearly forecast', T`
<ol class="steps">
<li><b>January: request</b><span class="who">pension fund</span><p>Ten-year returns for shares, bonds and property at home.</p></li>
<li><b>Trend</b><span class="who">economist</span><p>Labour 0.1%, productivity 1.2%, inflation 2.0%: nominal growth 3.3%.</p></li>
<li><b>Shares</b><p>3.3% + 3.0% dividends = 6.3%. P/E is above its mean: −0.5% a year. 5.8%.</p></li>
<li><b>Bonds</b><p>Ten-year yield 3.1%, about the nominal growth: plausible.</p></li>
<li><b>Consistency</b><p>The property team counted with 3% inflation. It is corrected to 2%.</p></li>
<li><b>Range</b><p>Three scenarios, with probabilities.</p></li>
<li><b>Next January: comparison</b><p>Forecast and outcome side by side. The process changes only if the error has a reason.</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 740, h: 130, aria: 'From macro forecast to allocation', nodes: { A: { x: 90, y: 60, label: 'Economy', sub: 'trend, cycle', kind: 'mkt', w: 130 }, B: { x: 295, y: 60, label: 'Expectations', sub: 'return, risk', kind: 'me', w: 145 }, C: { x: 490, y: 60, label: 'Allocation', sub: 'with client goals', kind: 'bank', w: 145 }, D: { x: 670, y: 60, label: 'Portfolio', sub: 'managers', kind: 'mkt', w: 120 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c3' }, { from: 'C', to: 'D', color: 'c1' }], caption: 'A mistake at the beginning cannot be corrected at the end: allocation magnifies the errors of expected returns.' },
    },
    viz: { traps: vizTraps, regime: vizRegime, trend: vizTrend, shock: vizShock, cycle: vizCycle, infl: vizInfl, policy: vizPolicy, link: vizLink },
    qa: [
      ['Why is the trend growth of the economy an anchor for share returns?', 'The value of shares is output times the profit share times P/E. The latter two cannot rise or fall for ever, so in the long run share values grow with nominal output. Adding the dividend yield gives the expected return. In the short run changes in valuation dominate.', ['V = GDP · S · PE', 'ratios bounded', 'dividend yield added']],
      ['What are the pros and cons of a long historical sample?', 'It makes estimates statistically more precise, and is needed for covariance matrices with many assets. But it may contain regime changes, making data nonstationary. One should first ask whether there is a reason to think a part of the period is irrelevant, then whether a test confirms the break.', ['precision', 'nonstationarity', 'two questions']],
      ['Compare the three approaches to economic forecasting.', 'Econometric models are consistent and can handle many factors, but are complex, and miss turning points. Leading indicators are simple and focus on turning points, but give false signals and are revised. A checklist is flexible, but subjective and time-consuming.', ['model', 'indicators', 'checklist']],
      ['How do fiscal and monetary policy together shape the yield curve?', 'If both stimulate, the curve is steep, and growth is expected. If both restrict, it is inverted, and contraction is likely. Tight monetary with loose fiscal policy gives a flat curve, the opposite a moderately steep one, and the outlook is uncertain. On the fiscal side the change of the structural deficit matters, not its level.', ['steep', 'inverted', 'mixed uncertain']],
      ['How do negative policy rates complicate expectations?', 'The riskless rate is no longer a suitable starting point, so the long-term neutral rate is used. In the shorter run the path of return to normal has to be forecast in scenarios. Historical data are less useful, since there are few comparable periods, and it may be a new regime.', ['neutral rate', 'path', 'regime change']],
    ],
    probs: [
      ['Calculate the long-term share return (4 points)', 'Labour force +0.4%, participation −0.1%, labour productivity +1.6%, inflation 2.3%, dividend yield 2.7%. Calculate it, assuming constant profit share and P/E.', [
        ['Real growth', T`$$0.4 - 0.1 + 1.6 = 1.9\%$$`],
        ['Nominal growth', T`$$1.9 + 2.3 = 4.2\%$$`],
        ['Total return', T`$$4.2 + 2.7 = 6.9\%$$`]]],
      ['Determine the policy stance (4 points)', 'Neutral real rate 1.5%, expected inflation 4%, target 2%, expected growth 1%, trend 2%. The policy rate is 5%. Determine the rate by the Taylor rule and the stance.', [
        ['Rule', T`$$1.5 + 4 + 0.5(1 - 2) + 0.5(4 - 2) = 6.0\%$$`],
        ['Stance', 'The actual 5% is below 6%: policy is still loose.'],
        ['Real terms', T`$$6.0 - 4 = 2.0\%,\qquad 5 - 4 = 1.0\%$$`]]],
      ['Justify a choice of sample (3 points)', 'A pension fund has bond returns since 1975. The central bank introduced an inflation target in 1998. Which period should be used? Give one reason and one condition.', [
        ['Choice', 'Since 1998.'],
        ['Reason', 'The earlier period had a different monetary regime, with high and volatile inflation, so its mean and volatility are not representative.'],
        ['Condition', 'A statistical test should confirm the break around 1998. Cost: the standard error rises.']]],
      ['Discuss inconsistency (4 points)', 'A strategist forecasts for ten years: nominal growth 4%, share prices +8% a year, dividend yield 2%, government bond yield 2%. Discuss two problems.', [
        ['1. Share prices', T`$$8\% > 4\%$$ For ten years P/E or the profit share would have to rise by 4% a year: 1.04¹⁰ = 1.48, that is 48% in total. Not plausible.`],
        ['2. Bond yield', 'The yield is well below nominal growth, which it usually follows in the long run. Either growth is too optimistic, or yields will rise, and bond returns will be lower.'],
        ['Name of the error', 'Lack of cross-sectional consistency (between asset classes).']]],
    ],
    vignette: '<p><b>Case.</b> Signe Okonkwo prepares the ten-year forecast of a foundation. Labour input will fall by 0.2% a year, productivity grow by 1.5%, inflation will be 2.2%, dividend yield 3.0%. A colleague proposes that, because P/E rose by 3% a year in the past ten years, the same be added for the next ten. The central bank keeps its rate at 1.5%; the neutral real rate is 0.5%, expected inflation 3%, the target 2%, growth equals the trend. The government raises taxes and cuts spending considerably.</p><p>For property Signe uses appraisal-based data. In an emerging country examined, the private sector saves 18% and invests 24% of GDP, and the budget deficit is 3%. Its currency is pegged to the euro.</p>',
    mcq: [
      ['Real trend growth:', ['1.3%', '1.7%', '3.5%'], 0, 'Trend growth is the sum of labour input and productivity: −0.2% + 1.5% = 1.3%.'],
      ['The long-term expected return of shares:', ['6.5%', '3.5%', '9.5%'], 0, '1.3 + 2.2 + 3.0.'],
      ['The colleague’s proposal is wrong because:', ['P/E cannot rise for ever', 'dividends are already included in it', 'inflation should be subtracted'], 0, 'And it is a status quo bias.'],
      ['The rate by the Taylor rule:', ['4.0%', '3.5%', '1.5%'], 0, '0.5 + 3 + 0 + 0.5.'],
      ['The present monetary policy is:', ['loose', 'tight', 'neutral'], 0, '1.5 < 4.'],
      ['Together with fiscal policy, the curve is likely to be:', ['moderately steep', 'inverted', 'the steepest'], 0, 'Loose monetary, tight fiscal.'],
      ['Using appraisal data for property:', ['underestimates volatility', 'overestimates volatility', 'overestimates correlation with shares'], 0, 'Appraised values move slowly, so fluctuations and also correlation with shares look smaller than they are.'],
      ['The current account of the emerging country:', ['−9% of GDP', '−3%', '+3%'], 0, '(18 − 24) − 3.'],
      ['The interest rate of the pegged country compared with the euro:', ['is usually higher', 'is usually lower', 'may be set freely'], 0, 'By the doubt in the peg.'],
      ['Surprisingly high inflation is worst for:', ['nominal long-term bonds', 'cash', 'property'], 0, 'Coupon and principal are fixed amounts whose purchasing power falls, and yields rise in addition. Cash adapts quickly and rents gradually follow inflation.'],
      ['Bond prices usually rise most in:', ['contraction', 'late expansion', 'early expansion'], 0, 'Yields fall.'],
      ['Which phase of the cycle is typically best for shares of small, weak companies?', ['initial recovery', 'slowdown', 'late expansion'], 0, 'In the initial recovery the most is gained by those who were closest to failure. In a slowdown their weak balance sheets become a burden.'],
    ],
    sum: {
      formulas: [['trend growth', 'labour input + productivity', 'real'], ['price growth of shares', T`$\%\Delta GDP + \%\Delta S + \%\Delta PE$`, 'last two: zero in the long run'], ['Taylor rule', T`$r_n + \pi_e + 0.5(Y - Y^*) + 0.5(\pi_e - \pi^*)$`, 'rn: neutral real rate'], ['external balance', T`$X - M = (S - I) + (T - G)$`, 'S here: saving']],
      mistakes: [['P/E growth added for ten years.', 'Zero in the long run, or return to the mean.'], ['Large deficit = stimulus.', 'Change of the structural deficit.'], ['Disinflation = deflation.', 'Only a slower rise.'], ['Long sample always better.', 'Not across a regime change.']],
      terms: [['nonstationary', 'statistical properties change with time'], ['diffusion index', 'how many indicators point upwards'], ['peg', 'fixed exchange rate declared by a country'], ['capital deepening', 'more machines per worker'], ['TFP', 'total factor productivity: technology, organisation'], ['ex ante, ex post', 'expected, realised']],
      goals: [['Framework, problems of forecasting', '<a href="#c1-frame">Part 1</a>, T2, P3'], ['Shocks, trend growth, forecasting approaches', '<a href="#c1-trend">Part 2</a>, T1, T3, P1, P4'], ['Business cycle, inflation', '<a href="#c1-cycle">Part 3</a>'], ['Policy, yield curve, links between economies', '<a href="#c1-policy">Part 4</a>, T4–T5, P2']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa3aa/cme2">Part 2: Asset Class Returns</a>. Related: <a href="#/cfa2pm/macro">Economics and Investment Markets</a>, <a href="#/cfa2econ/growth">Economic Growth</a>.',
    },
    defs: { V: ['Value of the share market', ''], G: ['Nominal output', 'Real output times the price level.'], S: ['Profit share', 'Profits in proportion of output.'], P: ['Price/earnings ratio', ''] },
    symbols: [[T`\%\Delta GDP`, 'G'], ['GDP', 'G'], [T`\%\Delta S`, 'S'], [T`\%\Delta PE`, 'P'], ['PE', 'P'], [T`\%\Delta V`, 'V']],
    terms: [['nonstationary', 'Statistical properties change with time.'], ['policy statement', 'Written goals and constraints of the investor.'], ['structural deficit', 'Deficit without the effect of the business cycle.'], ['appraisals', 'Estimates of value by an expert, without a sale.'], ['Quantitative easing', 'Large-scale bond purchases by the central bank.'], ['total factor productivity', 'Growth from better technology and organisation.'], ['inverted', 'Short yields are higher than long ones.']],
  });
})();
