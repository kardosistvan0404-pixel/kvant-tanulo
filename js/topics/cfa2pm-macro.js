/* CFA Level II · Portfolio Management · Economics and Investment Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizM(root) {
    const f = frame(root, 'What is one euro worth next year?', 'Two equally likely states: good and bad year. We consume 100 today. Value of an extra euro (marginal utility) falls as consumption rises.');
    const g = slider(f.ctr, { label: 'Consumption in the good year', min: 100, max: 115, step: 1, value: 106, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Consumption in the bad year', min: 85, max: 104, step: 1, value: 97, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Risk aversion', min: 1, max: 8, step: 0.5, value: 3, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Payment of the risky asset, good year', min: 0.8, max: 1.6, step: 0.05, value: 1.3, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Payment of the risky asset, bad year', min: 0.4, max: 1.6, step: 0.05, value: 0.8, format: n2 }, upd);
    function upd() {
      const m = c => 0.99 * (c / 100) ** -a.value, mg = m(g.value), mb = m(b.value), P0 = (mg + mb) / 2, R = 1 / P0 - 1, E = (p.value + q.value) / 2, V = (p.value * mg + q.value * mb) / 2, cv = V - E * P0, r = E / V - 1;
      f.plot.innerHTML = table(['', 'Good year', 'Bad year', 'Price today', 'Expected return'], [['Consumption', n0(g.value), n0(b.value), '', ''], ['Value of 1 euro then, in today’s euros (m)', n3(mg), n3(mb), '', ''], ['Riskless bond pays', '1.00', '1.00', n3(P0), `<b>${p2(R)}</b>`], ['Risky asset pays', n2(p.value), n2(q.value), n3(V), `<b>${p2(r)}</b>`]]);
      f.out.innerHTML = `<span>Real riskless rate: <b>${p2(R)}</b></span><span>Risk premium: <b>${p2(r - R)}</b></span><span>${cv < -0.0005 ? 'Pays little when we need it: premium required' : cv > 0.0005 ? 'Pays when we need it: insurance, negative premium' : 'No risk premium'}</span>`;
      explain(f.calc, [
        ['Riskless rate from the expected rate of substitution:', T`P_0 = E(m) = \frac{${F(mg, 3)} + ${F(mb, 3)}}{2} = ${F(P0, 3)},\qquad R = \frac{1}{${F(P0, 3)}} - 1 = ${P(R, 2)}`],
        ['Risky asset, with the same m:', T`P_0 = \frac{${F(p.value, 2)}\cdot ${F(mg, 3)} + ${F(q.value, 2)}\cdot ${F(mb, 3)}}{2} = ${F(V, 3)}`],
        ['Split up: discounted expected value + covariance.', T`\frac{${F(E, 3)}}{1 + ${P(R, 2)}} + \mathrm{Cov}(P_1, m) = ${F(E * P0, 3)} ${cv < 0 ? '-' : '+'} ${F(Math.abs(cv), 3)} = ${F(V, 3)}`],
        ['Raise consumption in both years: money of the future becomes less valuable, fewer want to save, the interest rate rises. This is why faster growth goes with higher real rates.', null],
      ]);
    }
    upd();
  }

  function vizStack(root) {
    const f = frame(root, 'What is a yield made of?', 'Choose the instrument. Which premiums are added?');
    const N = ['Treasury bill', 'Inflation-indexed bond', 'Government bond, 10 years', 'Corporate bond', 'Share', 'Commercial property'];
    const i = slider(f.ctr, { label: 'Instrument', min: 0, max: 5, step: 1, value: 3, format: v => N[v] }, upd);
    const r = slider(f.ctr, { label: 'Real riskless rate', min: 0.0025, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Expected inflation', min: 0, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Economy', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'recession' : 'calm' }, upd);
    function upd() {
      const k = i.value, x = c.value ? 1.8 : 1, L = [['Real riskless rate R', r.value, C1, 1], ['Expected inflation π', e.value, C4, k !== 1], ['Uncertainty of inflation θ', 0.004, C5, k > 1], ['Credit risk γ', 0.015 * x, C2, k > 2], ['Equity risk above credit κ', 0.025 * x, C3, k > 3], ['Illiquidity φ', 0.01 * x, MUTED, k > 4]].filter(z => z[3]), t = L.reduce((s, z) => s + z[1], 0); let o = 0;
      f.plot.innerHTML = bars([...L.map(z => { const u = { label: z[0], off: o / t * 100, w: z[1] / t * 100, color: z[2], text: p2(z[1]) }; o += z[1]; return u; }), { label: 'Required return', w: 100, color: C1, text: p2(t) }]);
      f.out.innerHTML = `<span>${N[k]}: <b>${p2(t)}</b></span>`;
      explain(f.calc, [
        ['Sum of the elements:', L.map(z => P(z[1], 2)).join(' + ') + ' = ' + P(t, 2)],
        [['Short maturity: uncertainty of inflation is negligible.', 'Payments grow with inflation, therefore only the real rate remains.', 'Over ten years inflation may surprise us: θ is added.', 'It may default: γ, which widens in a recession.', 'Shareholders come last: γ + κ is the equity risk premium over government bonds.', 'Part bond (rent), part share (value at the end), and hard to sell: φ.'][k], null],
      ]);
    }
    upd();
  }

  function vizTaylor(root) {
    const f = frame(root, 'Taylor rule: what rate would be justified?', 'Neutral real rate and inflation target as chosen. Weights one half each.');
    const n = slider(f.ctr, { label: 'Neutral real rate', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: -0.01, max: 0.1, step: 0.0025, value: 0.035, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Target', min: 0.01, max: 0.04, step: 0.005, value: 0.02, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Output gap', min: -0.06, max: 0.04, step: 0.0025, value: -0.01, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Actual policy rate', min: 0, max: 0.1, step: 0.0025, value: 0.0325, format: p2 }, upd);
    function upd() {
      const r = n.value + i.value + 0.5 * (i.value - t.value) + 0.5 * y.value, X = [['Neutral + inflation', n.value + i.value], ['Inflation gap', 0.5 * (i.value - t.value)], ['Output gap', 0.5 * y.value], ['Rule', r], ['Actual', a.value]], M = Math.max(...X.map(x => Math.abs(x[1])));
      f.plot.innerHTML = bars(X.map(([l, x], k) => ({ label: l, off: x < 0 ? 50 - Math.abs(x) / M * 50 : 50, w: Math.abs(x) / M * 50, color: k === 3 ? C1 : k === 4 ? C4 : x < 0 ? C2 : C3, text: p2(x) })));
      f.out.innerHTML = `<span>Rate by the rule: <b>${p2(r)}</b></span><span>Policy is <b>${Math.abs(a.value - r) < 0.0025 ? 'neutral' : a.value < r ? 'loose' : 'tight'}</b></span>`;
      explain(f.calc, [
        ['Taylor rule:', T`${P(n.value, 2)} + ${P(i.value, 2)} + 0.5\cdot(${P(i.value, 2)} - ${P(t.value, 1)}) + 0.5\cdot(${P(y.value, 2)}) = ${P(r, 2)}`],
        [r < 0 ? 'The rule asks for a negative rate: cutting is no longer enough, other tools come (buying bonds).' : 'The central bank raises when inflation is above target or the economy is overheated.', null],
      ]);
    }
    upd();
  }

  function vizCycle(root) {
    const f = frame(root, 'The cycle, the yield curve and the spreads', 'Move through the phases.');
    const N = ['recession', 'recovery', 'expansion', 'late, overheated'], A = [[0.01, 0.028, 0.035, 0.09, 'Short rates low, curve steep: markets expect a recovery.'], [0.015, 0.035, 0.022, 0.065, 'Spreads narrow: weaker bonds do best, cyclical shares rise.'], [0.03, 0.04, 0.013, 0.04, 'Profits high, valuation high, spreads narrow.'], [0.05, 0.042, 0.014, 0.045, 'The central bank has raised; the curve is inverted: warning of a recession.']];
    const s = slider(f.ctr, { label: 'Phase', min: 0, max: 3, step: 1, value: 0, format: v => N[v] }, upd);
    function upd() {
      const [a, b, ig, hy, t] = A[s.value], y = m => b + (a - b) * Math.exp(-m / 2.5), X = linspace(0, 30, 60);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 30], label: 'Maturity, years', format: n0 }, y: { domain: [0, 0.13], label: 'Yield', format: p0 }, legend: [{ label: 'government', color: C1 }, { label: 'investment grade', color: C4 }, { label: 'high yield', color: C2 }], series: [{ type: 'line', data: X.map(m => [m, y(m)]), color: C1, width: 3 }, { type: 'line', data: X.map(m => [m, y(m) + ig]), color: C4, width: 2 }, { type: 'line', data: X.map(m => [m, y(m) + hy]), color: C2, width: 2 }] });
      f.out.innerHTML = `<span>Slope, long − short: <b>${p1(b - a)}</b></span><span>High-yield spread: <b>${p1(hy)}</b></span>`;
      explain(f.calc, [[t, null], ['Difference between weak and good credit quality:', T`${P(hy, 1)} - ${P(ig, 1)} = ${P(hy - ig, 1)}`], ['In a recession defaults become more frequent and recovery rates fall as well: both widen the spread. (Levels are illustrative.)', null]]);
    }
    upd();
  }

  function vizBei(root) {
    const f = frame(root, 'Break-even inflation: what is the market telling us?', 'Ten-year government bonds.');
    const a = slider(f.ctr, { label: 'Yield, ordinary bond', min: 0.005, max: 0.08, step: 0.0025, value: 0.0425, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Yield, indexed bond', min: -0.01, max: 0.04, step: 0.0025, value: 0.0175, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Of this risk premium θ', min: -0.005, max: 0.015, step: 0.001, value: 0.004, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Actual inflation later', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const B = a.value - b.value, d = b.value + x.value - a.value;
      f.plot.innerHTML = table(['', 'Ordinary bond', 'Indexed bond'], [['Nominal yearly return', p2(a.value), p2(b.value + x.value)], ['Real yearly return', p2(a.value - x.value), p2(b.value)]]);
      f.out.innerHTML = `<span>Break-even inflation: <b>${p2(B)}</b></span><span>Expected inflation in it: <b>${p2(B - t.value)}</b></span><span>Better choice afterwards: <b>${Math.abs(d) < 1e-9 ? 'equal' : d > 0 ? 'indexed bond' : 'ordinary bond'}</b></span>`;
      explain(f.calc, [
        ['Difference of the yields:', T`BEI = ${P(a.value, 2)} - ${P(b.value, 2)} = ${P(B, 2)}`],
        ['Not equal to expected inflation, since it contains the premium for uncertainty:', T`\pi = ${P(B, 2)} - ${P(t.value, 1)} = ${P(B - t.value, 2)}`],
        ['In crises the indexed bond is harder to sell; then the difference shrinks for reasons of liquidity as well.', null],
      ]);
    }
    upd();
  }

  const vizSec = root => caseLab(root, 'Which does better?', 'Choose the better investment for the given phase.', [
    ['The economy is falling into recession. BBB or B rated bonds?', 0, '', 'The better quality: weak credit spreads widen more.'],
    ['The recovery begins. Carmaker or drugmaker shares?', 1, '', 'Cyclical company: its profit rises fastest, its valuation too.'],
    ['Late expansion, the curve inverts, a recession is expected. Ten-year government bonds or short bonds of weak companies?', 0, '', 'Long government bonds: when the central bank cuts, their prices rise most, while weak credit loses on widening spreads.'],
    ['Recession, spreads are at their widest, first good news. High yield or government bonds?', 1, '', 'High yield: narrowing of spreads brings a gain in price.'],
    ['Profits collapse in the deepest recession, trailing P/E is 45. Is the share dear?', 2, '', 'Not necessarily: earnings are temporarily low. Use normalised profit.'],
  ], ['The defensive, high-quality one', 'The cyclical, riskier one', 'The question is misleading']);

  KT.chapter({
    id: 'cfa2pm/macro', level: 'II',
    kicker: 'CFA Level II · Portfolio Management',
    title: 'Economics and Investment Markets',
    lead: 'Why do interest rates rise when the economy grows? Why does a share have to earn more than a bond, and why do weak companies pay so much more for credit in a recession? The answers all come from one sentence: a euro is worth most when we need it most.',
    tex: T`P_0 = \frac{E(P_1)}{1 + R} + \htmlClass{c-beta}{\mathrm{Cov}(P_1, \htmlClass{c-prem}{m})}`,
    legend: [['c-beta', 'risk premium: negative if it pays little in bad times'], ['c-prem', 'value of a future euro in today’s euros']],
    story: [
      ['em-rate', '<circle cx="34" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 22 V32 L42 38" stroke="currentColor" stroke-width="3" fill="none"/><path d="M58 32 H78 M72 26 L79 32 L72 38" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="98" cy="32" r="10" fill="var(--hero-accent)"/>', 'Real interest rates', 'Consumption and saving'],
      ['em-nom', '<path d="M14 50 C40 22 70 18 106 16" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M14 24 C40 26 70 32 106 36" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Policy and inflation', 'Curve, break-even'],
      ['em-cred', '<path d="M12 46 C34 44 44 14 60 14 S86 44 108 46" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 52 C34 51 44 40 60 40 S86 51 108 52" fill="none" stroke="currentColor" stroke-width="3"/>', 'Credit spreads', 'Good and bad times'],
      ['em-eq', '<path d="M12 50 L36 26 L54 40 L74 16 L88 28 L108 8" fill="none" stroke="currentColor" stroke-width="3"/><rect x="82" y="38" width="22" height="18" fill="var(--hero-accent)"/>', 'Shares and property', 'Premium, multiples'],
    ],
    secs: [
      ['em-theory', 'Theory', 'Theory: a price for time and a price for risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Marginal utility</b><p>Value of one more euro. The more we have, the smaller.</p></div>
<div><b>Rate of substitution, m</b><p>Marginal utility in the future divided by that of today.</p></div>
<div><b>Real riskless rate, R</b><p>Reward for waiting, without inflation and risk.</p></div>
<div><b>Policy rate</b><p>Short-term rate set by the central bank.</p></div>
<div><b>Output gap</b><p>Actual output compared with potential output.</p></div>
<div><b>Break-even inflation</b><p>Yield of ordinary minus indexed bond.</p></div>
<div><b>Credit spread</b><p>Extra yield above a government bond.</p></div>
<div><b>Consumption hedge</b><p>Asset that pays in bad times.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1978 <b>Robert Lucas</b>, and beside him Douglas Breeden, connected asset prices directly with consumption. In 1985 <b>Rajnish Mehra</b> and <b>Edward Prescott</b> then calculated: on this basis American shares should have brought hardly one percent more than government securities, but they brought six. This is the “equity premium puzzle”, which has been debated ever since. The Taylor rule is younger, from 1993: <b>John Taylor</b> showed with one line how the American central bank in fact behaved. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Value of everything = present value of expected cash flows. The economy acts on both the numerator (profits, defaults, rents) and the denominator (real rate, inflation, premiums). And prices already contain what is expected: only a <b>change in expectations</b> moves them.</p>
<deal channels>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Decreasing marginal utility.</b> From this follow both risk aversion and saving for bad times.</p>
<p><b>2. Investors are rational and similar.</b> In reality moods and constraints also move prices.</p>
<p><b>3. The central bank follows its target.</b> Policy errors can intensify the cycle.</p>
<p><b>4. Phases can be recognised.</b> Usually only afterwards.</p>
</div>`],
      ['em-rate', 'Real interest rates', 'Where does the real interest rate come from?', T`
<viz m>
<div class="fgrid">
<div class="fcard"><span class="flabel">Riskless real rate</span>$$R = \frac{1}{E(m)} - 1$$</div>
<div class="fcard"><span class="flabel">Risky asset</span>$$\footnotesize P_0 = \frac{E(P_1)}{1 + R} + \mathrm{Cov}(P_1, m)$$</div>
</div>
<div class="box key"><b>For the exam:</b> real rates are higher if expected GDP growth is higher, and also if growth is more volatile (higher risk premium). In countries with faster trend growth higher real rates are normal.</div>
<p class="small">(Extra background: in a simple model precautionary saving pushes the one-period riskless rate the other way when uncertainty grows; try it with the two consumption sliders. The rule for the exam is about average rates including the premium.)</p>`],
      ['em-nom', 'Policy and inflation', 'Policy rate, yield curve, inflation', T`
<viz taylor>
<div class="fgrid">
<div class="fcard"><span class="flabel">Short-term nominal rate</span>$$r = R + \pi$$</div>
<div class="fcard"><span class="flabel">Long-term nominal yield</span>$$r = R + \pi + \theta$$</div>
</div>
<viz cycle>
<viz bei>`],
      ['em-cred', 'Credit spreads', 'Credit spreads in the cycle', T`
<viz stack>
<div class="compare"><div><h4>Quality</h4><p>In a downturn spreads widen, those of weak issuers more. Then good quality does better. In recovery the opposite.</p></div><div><h4>Sector</h4><p>Consumer cyclicals (cars, travel) react strongly, consumer staples hardly. The reason: products and leverage.</p></div></div>
<p><b>Expected credit loss = probability of default × (1 − recovery rate).</b> Both parts get worse in a recession. Spreads usually turn before the economy does.</p>
<p><b>Governments:</b> countries can also default; if they borrow in their own currency they can print money, but then inflation and exchange rate carry the risk.</p>`],
      ['em-eq', 'Shares and property', 'Shares, multiples, commercial property', T`
<viz sec>
<div class="fcard"><span class="flabel">Discount rate of shares</span>$$R + \pi + \theta + \gamma + \kappa$$</div>
<p><b>Why is the equity premium positive?</b> Shares fall when jobs are lost as well. They are bad consumption hedges, so we only hold them for a premium.</p>
<table class="t"><tr><th></th><th>Expansion</th><th>Recession</th></tr>
<tr><td>Profit, cyclical companies</td><td>rises fast</td><td>falls sharply</td></tr>
<tr><td>Profit, defensive companies</td><td>steady</td><td>steady</td></tr>
<tr><td>P/E</td><td>rises (growth expected, lower premium)</td><td>falls (but trailing P/E may jump because of low earnings)</td></tr>
<tr><td>Styles</td><td>growth in late, value in early expansion often better</td><td>large, defensive, profitable</td></tr></table>
<h3>Commercial property</h3>
<div class="compare"><div><h4>Like a bond</h4><p>Rent from leases; its safety depends on the tenants.</p></div><div><h4>Like a share</h4><p>Value at the end of the lease is uncertain and follows the cycle. In addition illiquid.</p></div></div>
<div class="fcard"><span class="flabel">Discount rate of property</span>$$R + \pi + \theta + \gamma + \kappa + \phi$$</div>
<p>Property is therefore a poor consumption hedge, too: rents and values fall in a recession.</p>`],
      ['em-prac', 'In practice', 'How is it done in practice? A quarterly asset allocation meeting', T`
<ol class="steps">
<li><b>Picture</b><span class="who">economist</span><p>Growth slowing, inflation 3.2%, policy rate 4.75%, ten-year yield 4.1%: inverted curve.</p></li>
<li><b>Taylor rule</b><p>0.75 + 3.2 + 0.5 · 1.2 + 0.5 · (−0.5) = 4.3%. Policy is a little tight.</p></li>
<li><b>What does the market know?</b><p>Futures already show three cuts. Betting on that alone brings nothing.</p></li>
<li><b>Spreads</b><span class="who">credit analyst</span><p>High yield 3.1%, near historical lows. A recession is not priced in.</p></li>
<li><b>Break-even inflation</b><p>2.35%. Our forecast: 2.6%. Indexed bonds are slightly attractive.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>High yield reduced by 4 points, longer government bonds +2, indexed +2; within shares from cyclical to defensive.</p></li>
<li><b>Written down</b><p>What would prove us wrong? “Two quarters of growth above 2% with falling inflation.”</p></li>
</ol>`],
    ],
    deals: {
      channels: { w: 740, h: 205, aria: 'How the economy acts on prices', nodes: { A: { x: 110, y: 105, label: 'Economy', sub: 'growth, inflation', kind: 'mkt', w: 150 }, B: { x: 370, y: 50, label: 'Cash flows', sub: 'profit, default, rent', kind: 'bank', w: 170 }, C: { x: 370, y: 160, label: 'Discount rate', sub: 'R, π, θ, γ, κ, φ', kind: 'bank', w: 170 }, D: { x: 640, y: 105, label: 'Price', sub: 'of every asset', kind: 'me', w: 140 } }, edges: [{ from: 'A', to: 'B', color: 'c3' }, { from: 'A', to: 'C', color: 'c2' }, { from: 'B', to: 'D', color: 'c3' }, { from: 'C', to: 'D', color: 'c2' }], caption: 'Good news raises cash flows but often the interest rate as well: therefore the share price may even fall.' },
    },
    viz: { m: vizM, stack: vizStack, taylor: vizTaylor, cycle: vizCycle, bei: vizBei, sec: vizSec },
    qa: [
      ['Explain how the real riskless rate follows from the rate of substitution.', 'Investors give up consumption today for consumption tomorrow. The price of a riskless real bond paying one is the expected ratio of future to present marginal utility, and the interest rate follows from its reciprocal. If higher growth is expected, future money is worth less, people want to save less, so the rate must rise.', ['m = ratio of marginal utilities', 'R = 1/E(m) − 1', 'growth raises R']],
      ['How do policy rate and yield curve move during the cycle?', 'In recession the central bank cuts, short rates are low, long ones contain expectations of recovery: the curve is steep. In late expansion short rates have risen, markets expect cuts, the curve flattens or inverts, which is often regarded as a predictor of recession. The Taylor rule links the policy rate with the inflation and output gaps.', ['recession: steep', 'late expansion: inverted', 'Taylor rule']],
      ['What does break-even inflation contain?', 'The difference in yield between ordinary and indexed government bonds of equal maturity. It contains expected inflation and a risk premium for the uncertainty of inflation, and differences in liquidity can distort it. So it is not a pure forecast of inflation.', ['π', 'θ', 'liquidity']],
      ['Why is the equity risk premium positive?', 'Share prices are procyclical: they bring little when consumption is low and marginal utility high. Covariance with the rate of substitution is negative, so they are poor consumption hedges, and investors demand a discount in price, that is higher expected return. An asset that pays in bad times would have a small or negative premium.', ['procyclical', 'negative covariance', 'poor hedge']],
      ['Why is commercial property considered part bond, part share?', 'Rents fixed in leases resemble coupons, and their safety depends on the credit quality of tenants. The value at the end of the lease depends on economic conditions, like a share price. The discount rate therefore contains credit and equity-like premiums and also one for illiquidity.', ['leases = coupons', 'terminal value', 'illiquidity premium']],
    ],
    probs: [
      ['Rate of substitution', 'A riskless real one-year bond paying 1 costs 0.97. Real rate? A risky asset has an expected payment of 1.08 and covariance with m of −0.045. Price, expected return, premium?', [
        ['Rate', T`$$1/0.97 - 1 = 3.09\%$$`],
        ['Price', T`$$1.08\cdot 0.97 - 0.045 = 1.0026$$`],
        ['Expected return', T`$$1.08/1.0026 - 1 = 7.72\%;\ \text{premium } 4.63\%$$`]]],
      ['Taylor rule', 'Neutral real rate 1.5%, inflation 4%, target 2%, output gap +1%. Rate? Actual rate 4.5%: tight or loose?', [
        ['Rule', T`$$1.5 + 4 + 0.5\cdot 2 + 0.5\cdot 1 = 7.0\%$$`],
        ['Judgement', T`$4.5\%$ is well below it: loose.`]]],
      ['Break-even inflation', 'Ordinary bond 3.9%, indexed 1.3%; expected inflation according to a survey 2.2%. BEI, θ?', [
        ['BEI', T`$$3.9 - 1.3 = 2.6\%$$`],
        ['Premium', T`$$2.6 - 2.2 = 0.4\%$$`]]],
      ['Building up discount rates', 'R = 0.8%, π = 2.5%, θ = 0.5%, γ = 1.7%, κ = 2.6%, φ = 1.1%. Yields of the government bond, corporate bond, share and property?', [
        ['Government', T`$$0.8 + 2.5 + 0.5 = 3.8\%$$`],
        ['Corporate', T`$$3.8 + 1.7 = 5.5\%$$`],
        ['Share', T`$$5.5 + 2.6 = 8.1\%$$`],
        ['Property', T`$$8.1 + 1.1 = 9.2\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Noor Fitzwilliam prepares a market review. In the country the real neutral rate is 1.0%, inflation 3.0%, the target 2.0%, the output gap −2.0%, the policy rate 4.0%. The ten-year government bond yields 4.4%, the indexed one 1.7%. The spread of BB bonds is 3.0%, of A bonds 1.0%. A riskless real one-year zero-coupon bond paying 1 is priced at 0.98. Noor expects a recession that the market has not yet priced in. Her colleague says: “Growth of 2% this year was forecast by everyone, and came true: therefore share prices should jump on publication.”</p>',
    mcq: [
      ['Policy rate by the Taylor rule:', ['3.5%', '4.0%', '5.5%'], 0, '1 + 3 + 0.5 − 1.'],
      ['Policy is therefore:', ['tight', 'loose', 'neutral'], 0, '4.0 above 3.5.'],
      ['Break-even inflation:', ['2.7%', '1.7%', '3.0%'], 0, '4.4 − 1.7.'],
      ['One-year real riskless rate:', ['2.04%', '2.00%', '0.98%'], 0, '1/0.98 − 1.'],
      ['If the recession comes, the spread of BB bonds will probably:', ['widen more than that of A bonds', 'widen less than that of A bonds', 'narrow'], 0, 'Lower-rated companies have less reserve in a downturn, so their default probability rises more.'],
      ['The statement of the colleague is:', ['wrong: what is expected is already in the price', 'right', 'right only for cyclical shares'], 0, 'Prices react to surprises only. A growth rate that was generally expected brings nothing new on publication.'],
      ['Before the recession Noor should prefer among shares:', ['consumer staples', 'carmakers', 'machine builders'], 0, 'Food and household goods are bought in recessions too. Cars and machines are the first purchases to be postponed.'],
      ['Covariance of share payoffs with the rate of substitution is usually:', ['negative', 'positive', 'zero'], 0, 'Shares pay well when times are good and additional consumption is worth little. This negative covariance is the reason for the equity premium.'],
      ['Expected growth of the economy rises. Real interest rates:', ['rise', 'fall', 'do not change'], 0, 'Whoever expects a higher income wants to consume more today and saves less. Real interest rates have to rise to balance this.'],
      ['An inverted yield curve is typical:', ['before a recession', 'at the bottom of a recession', 'at the beginning of an expansion'], 0, 'Investors expect cuts in interest rates because of an approaching downturn, so long rates fall below short ones.'],
      ['Which premium is contained in the discount rate of property but not in that of listed shares?', ['illiquidity', 'credit risk', 'uncertainty of inflation'], 0, 'Selling a building takes months, listed shares can be sold in seconds. Credit risk and inflation concern both.'],
      ['An asset that pays most in bad times has:', ['a low or negative risk premium', 'a high risk premium', 'zero price'], 0, 'It works like insurance, for which one is willing to pay. Its price is therefore high and its expected return low.'],
    ],
    sum: {
      formulas: [['riskless rate', T`$R = \dfrac{1}{E(m)} - 1$`, 'real, one period'], ['risky asset', T`$P_0 = \dfrac{E(P_1)}{1+R} + \mathrm{Cov}(P_1, m)$`, ''], ['Taylor rule', T`$r = R_n + \pi + 0.5(\pi - \pi^*) + 0.5(y - y^*)$`, ''], ['break-even inflation', T`$\pi + \theta$`, ''], ['corporate bond', T`$R + \pi + \theta + \gamma$`, ''], ['share; property', T`$\dots + \kappa;\quad \dots + \kappa + \phi$`, '']],
      mistakes: [['BEI = expected inflation.', 'There is a premium in it.'], ['Good news = rising price.', 'Only if better than expected.'], ['High trailing P/E in a recession = expensive.', 'Earnings are temporarily low.'], ['Positive covariance with m: risk.', 'On the contrary: insurance.']],
      terms: [['θ', 'premium for uncertain inflation'], ['γ', 'credit premium'], ['κ', 'equity premium above credit'], ['φ', 'illiquidity premium'], ['output gap', 'actual minus potential output'], ['consumption hedge', 'pays in bad times']],
      goals: [['Cash flows, expectations', '<a href="#em-theory">Part 0</a>'], ['Real rates, growth', '<a href="#em-rate">Part 1</a>, T1, P1'], ['Policy, curve, break-even inflation', '<a href="#em-nom">Part 2</a>, T2–T3, P2–P3'], ['Credit spreads', '<a href="#em-cred">Part 3</a>, P4'], ['Shares, multiples, property', '<a href="#em-eq">Part 4</a>, T4–T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2pm/backtest">Backtesting and Simulation</a>. Next: <a href="#/cfa2pm/active">Analysis of Active Portfolio Management</a>.',
    },
    defs: { m: ['Inter-temporal rate of substitution', 'Marginal utility in the future divided by that of today.'], P: ['Price', '0: today, 1: in one period.'], R: ['Real riskless rate', ''], E: ['Expected value', ''], i: ['Expected inflation', ''], t: ['Premium for the uncertainty of inflation', ''], g: ['Credit premium', ''], k: ['Equity premium above the credit premium', ''], f: ['Illiquidity premium', ''], r: ['Nominal interest rate', ''], n: ['Neutral real rate', ''], y: ['Logarithm of output', 'With a star: potential output.'], s: ['Inflation target', ''], b: ['Break-even inflation', ''] },
    symbols: [['m', 'm'], ['P_0', 'P'], ['P_1', 'P'], ['R', 'R'], ['E(m)', 'E'], ['E(P_1)', 'E'], [T`\pi`, 'i'], [T`\theta`, 't'], [T`\gamma`, 'g'], [T`\kappa`, 'k'], [T`\phi`, 'f'], ['r', 'r'], ['R_n', 'n'], [T`\pi^*`, 's'], ['BEI', 'b']],
    terms: [['procyclical', 'Moving together with the economy.'], ['recovery rate', 'Part of the claim that creditors get back.'], ['inverted', 'Short yields are higher than long ones.'], ['trailing P/E', 'Price divided by the profit of the past year.'], ['indexed bond', 'Bond whose payments follow inflation.'], ['leverage', 'Use of borrowed money.'], ['consumer staples', 'Food, household goods: needed always.']],
  });
})();
