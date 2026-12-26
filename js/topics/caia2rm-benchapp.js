/* CAIA Level II · Risk and Risk Management · Choosing a Benchmark in Practice (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));
  const irr = (c, lo = -0.95, hi = 5) => { const f = r => c.reduce((s, x, i) => s + x / (1 + r) ** i, 0); if (f(lo) * f(hi) > 0) return NaN; for (let k = 0; k < 90; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };

  const vizGood = root => caseLab(root, 'Which property is violated?', '', [
    ['“We compare ourselves with the median of the peer group”, whose members nobody knows in advance.', 0, '', 'The median is known only afterwards; one could not have bought it.'],
    ['After a poor year the manager changes to another index, for the whole past as well.', 1, '', 'Must be fixed beforehand.'],
    ['A fund for small Asian firms is compared with the S&P 500.', 2, '', 'Does not suit the style.'],
    ['The benchmark is “cash + 4%” for venture capital.', 2, '', 'Says nothing about the risk taken; and one cannot buy it, either.'],
    ['An index of appraised buildings.', 0, '', 'One cannot invest in it, and values are smoothed.'],
    ['“We want to do better than the market.” Which market is not said.', 3, '', 'Names and weights must be clear.'],
  ], ['Investable', 'Specified in advance', 'Appropriate', 'Unambiguous']);

  function vizLay(root) {
    const f = frame(root, 'Whose decision was it?', 'Total return split between board, management and selection of managers.');
    const r = slider(f.ctr, { label: 'Reference portfolio (passive 70/30)', min: -0.1, max: 0.15, step: 0.005, value: 0.065, format: h1 }, upd);
    const p = slider(f.ctr, { label: 'Policy portfolio (target weights, indices)', min: -0.1, max: 0.15, step: 0.005, value: 0.072, format: h1 }, upd);
    const i = slider(f.ctr, { label: 'Implementation (actual weights, indices)', min: -0.1, max: 0.15, step: 0.005, value: 0.069, format: h1 }, upd);
    const a = slider(f.ctr, { label: 'Actual return', min: -0.1, max: 0.15, step: 0.005, value: 0.08, format: h1 }, upd);
    function upd() {
      const v = [['Strategic allocation (board)', p.value - r.value], ['Deviation from weights (investment office)', i.value - p.value], ['Selection of managers', a.value - i.value], ['Total', a.value - r.value]], m = Math.max(0.01, ...v.map(x => Math.abs(x[1])));
      f.plot.innerHTML = bars(v.map(([l, x], k) => ({ label: l, off: x < 0 ? 32 - 30 * Math.abs(x) / m : 32, w: 30 * Math.abs(x) / m, color: k === 3 ? C1 : x < 0 ? C2 : C3, text: h1(x) })));
      f.out.innerHTML = `<span>Total against the reference portfolio: <b>${h1(a.value - r.value)}</b></span>`;
      explain(f.calc, [
        ['Three differences add up to the total:', T`${br(p.value - r.value)} + ${br(i.value - p.value)} + ${br(a.value - i.value)} = ${P(a.value - r.value, 1)}`],
        ['One figure, “+1.5% against the benchmark”, does not say who should be praised. The order also tells what each benchmark asks: was it worthwhile to have alternatives at all? Did we keep to the plan? Did we find good managers?', null],
      ]);
    }
    upd();
  }

  const IX = [100, 110, 99, 120, 130, 143];
  function vizPme(root) {
    const f = frame(root, 'Three PME methods with the same fund', 'Contributions: 100 (year 0), 50 (year 1). Distributions in years 3 and 5. Index: 100, 110, 99, 120, 130, 143, moved by the slider.');
    const a = slider(f.ctr, { label: 'Distribution in year 3', min: 0, max: 400, step: 10, value: 80, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Distribution in year 5', min: 0, max: 400, step: 10, value: 130, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Extra index return a year', min: -0.1, max: 0.2, step: 0.01, value: 0, format: h0 }, upd);
    function upd() {
      const I = IX.map((x, i) => x * (1 + g.value) ** i), c = [100, 50, 0, 0, 0, 0], d = [0, 0, 0, a.value, 0, b.value], k = I.map(x => I[5] / x), fc = c.reduce((s, x, i) => s + x * k[i], 0), fd = d.reduce((s, x, i) => s + x * k[i], 0), ks = fd / fc, hyp = fc - a.value * k[3], cf = c.map((x, i) => d[i] - x), r = irr(cf), rl = hyp > 0 ? irr([-100, -50, 0, a.value, 0, hyp]) : NaN, da = irr(cf.map((x, i) => x * k[i]));
      f.plot.innerHTML = table(['Method', 'Result', 'What does it say?'], [['IRR of the fund', isNaN(r) ? 'not defined' : p1(r), 'without comparison'], ['Long–Nickels: index with the same payments', isNaN(rl) ? 'not defined' : `${p1(rl)}${isNaN(r) ? '' : `, difference ${h1(r - rl)}`}`, isNaN(rl) ? 'index account overdrawn' : `the index account would have ${n0(hyp)} in the end`], ['Kaplan–Schoar', n3(ks), ks > 1 ? `${h1(ks - 1)} more wealth than with the index` : `${h1(ks - 1)} less wealth than with the index`], ['Direct alpha', isNaN(da) ? 'not defined' : h1(da), 'yearly rate of outperformance']], [2]);
      f.out.innerHTML = `<span>Kaplan–Schoar: <b>${n3(ks)}</b></span><span>Direct alpha: <b>${isNaN(da) ? 'total loss' : h1(da)}</b></span>${hyp <= 0 ? '<span><b>Long–Nickels fails</b></span>' : ''}`;
      explain(f.calc, [
        ['All payments compounded with the index to the end:', T`KS = \frac{${a.value}\cdot ${F(k[3], 3)} + ${b.value}}{100\cdot ${F(k[0], 3)} + 50\cdot ${F(k[1], 3)}} = \frac{${F(fd, 1)}}{${F(fc, 1)}} = ${F(ks, 3)}`],
        ['Long–Nickels, final value of the index account:', T`${F(fc, 1)} - ${F(a.value * k[3], 1)} = ${F(hyp, 1)}`],
        ['If the fund beats the index by far and pays out early, more is withdrawn from the index account than it ever contained: with 250 or more in year 3 this method breaks down, the other two do not.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Beating the benchmark with borrowed money', 'Core property index: 8% return without debt. The fund reports 11%.');
    const l = slider(f.ctr, { label: 'Loan / value', min: 0, max: 0.75, step: 0.05, value: 0.5, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Loan interest rate', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Premium for development, vacancy', min: 0, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Reported return', min: 0, max: 0.25, step: 0.005, value: 0.11, format: p1 }, upd);
    function upd() {
      const u = 0.08 + d.value, q = l.value / (1 - l.value), e = u + q * (u - k.value);
      f.plot.innerHTML = bars([['Core index', 0.08, MUTED], ['+ premium for style', u, C4], ['+ leverage', e, C2], ['Fund', r.value, C1]].map(([a, v, c]) => ({ label: a, off: 0, w: Math.max(0, Math.min(0.3, v)) * 210, color: c, text: p1(v) })));
      f.out.innerHTML = `<span>Against the core index: <b>${h1(r.value - 0.08)}</b></span><span>Against a fair benchmark: <b>${h1(r.value - e)}</b></span>`;
      explain(f.calc, [
        ['Levered expectation:', T`${P(u, 1)} + \frac{${F(l.value, 2)}}{${F(1 - l.value, 2)}}\,(${P(u, 1)} - ${P(k.value, 1)}) = ${P(e, 1)}`],
        ['The outperformance reported is compensation for risk. In a poor year leverage works the other way, and then the core index suddenly seems “unsuitable” to the manager.', null],
      ]);
    }
    upd();
  }

  function vizPeer(root) {
    const f = frame(root, 'Peer groups and the missing failures', '500 simulated funds, true average return 6%. Failed ones disappear from the database.');
    const v = slider(f.ctr, { label: 'Dispersion between funds', min: 0.02, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Poorest share that stops reporting', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Return of our fund', min: -0.1, max: 0.25, step: 0.01, value: 0.08, format: h0 }, upd);
    function upd() {
      const R = rng(41), Q = Array.from({ length: 500 }, () => 0.06 + v.value * normal(R)).sort((a, b) => a - b), S = Q.slice(Math.round(500 * x.value)), md = a => a[Math.floor(a.length / 2)], pc = a => a.filter(z => z < o.value).length / a.length, lo = Q[0], hi = Q[499], B = 24, C = Array(B).fill(0), D = Array(B).fill(0), ix = z => Math.min(B - 1, Math.floor((z - lo) / (hi - lo) * B)); Q.forEach(z => C[ix(z)]++); S.forEach(z => D[ix(z)]++);
      const st = A => A.flatMap((y, i) => [[lo + (hi - lo) * i / B, y], [lo + (hi - lo) * (i + 1) / B, y]]);
      draw(f.plot, { height: 180, x: { domain: [Math.min(lo, o.value), Math.max(hi, o.value)], label: 'Yearly return', format: p0 }, y: { domain: [0, Math.max(...C) * 1.1], label: 'Funds', format: n0 }, legend: [{ label: 'all funds', color: MUTED }, { label: 'still reporting', color: C1 }], series: [{ type: 'line', data: st(C), color: MUTED, width: 2 }, { type: 'area', data: st(D), color: C1, base: 0 }, { type: 'vline', value: o.value, color: C2 }] });
      f.out.innerHTML = `<span>True median: <b>${p1(md(Q))}</b>, in the database: <b>${p1(md(S))}</b></span><span>Our rank: better than <b>${p0(pc(S))}</b> in the database, <b>${p0(pc(Q))}</b> of all</span>`;
      explain(f.calc, [
        ['Survivorship bias of the median:', T`${P(md(S), 1)} - ${br(md(Q), 1)} = ${P(md(S) - md(Q), 1)}`],
        ['The peer group becomes a stricter benchmark than it should be, and the average of the industry looks better than it was. Both errors go in the same direction for someone deciding whether to invest at all.', null],
      ]);
    }
    upd();
  }

  function vizTrap(root) {
    const f = frame(root, 'Choosing the benchmark afterwards', 'A fund without skill, ten years. Eight reasonable-looking indices; which one do we show the client?');
    const s = slider(f.ctr, { label: 'Fund number', min: 1, max: 40, step: 1, value: 6, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Number of indices tried', min: 1, max: 8, step: 1, value: 8, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tracking error against each', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const al = q => { const R = rng(300 + q); return Array.from({ length: 8 }, () => t.value / Math.sqrt(10) * normal(R)).slice(0, k.value); }, A = al(s.value), b = Math.max(...A), M = t.value * 1.05; let av = 0; for (let q = 1; q <= 400; q++) av += Math.max(...al(q)) / 400;
      f.plot.innerHTML = bars(A.map((x, i) => ({ label: `Index ${i + 1}`, off: x < 0 ? Math.max(0, 34 - 32 * Math.abs(x) / M) : 34, w: Math.min(34, 32 * Math.abs(x) / M), color: x === b ? C3 : MUTED, text: h1(x) })));
      f.out.innerHTML = `<span>Shown to the client: <b>${h1(b)}</b> a year</span><span>Average best result of funds without skill: <b>${h1(av)}</b></span>`;
      explain(f.calc, [
        ['Dispersion of a ten-year average without skill:', T`\frac{${P(t.value, 1)}}{\sqrt{10}} = ${P(t.value / Math.sqrt(10), 1)}`],
        ['The best of several random numbers is nearly always positive. For this reason a benchmark has to be set in writing before the first day.', null],
      ]);
    }
    upd();
  }

  const vizWhich = root => caseLab(root, 'Which benchmark would you propose?', '', [
    ['Systematic trend-following fund.', 0, '', 'A passive, rule-based trend index scaled to the same volatility.'],
    ['Discretionary global macro manager.', 1, '', 'There is no better one; correct for biases.'],
    ['European buyout fund, 11 years old.', 2, '', 'Same cash flows in a European index of smaller companies.'],
    ['Renovation of half-empty offices with 60% debt.', 3, '', 'Core return + premiums for development and leverage.'],
    ['Decision of the trustees to hold 40% alternatives.', 4, '', 'What would have happened with shares and bonds?'],
    ['Venture fund, eighth year.', 2, '', 'PME with a technology-heavy index, plus vintage peers.'],
  ], ['Trend index', 'Peer group', 'PME', 'Risk premium approach', 'Reference portfolio']);

  KT.chapter({
    id: 'caia2rm/benchapp', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management · New chapter',
    title: 'Choosing a Benchmark in Practice',
    lead: 'Every benchmark answers a question. If the question is wrong, the most precise figure misleads. So first we must decide whose decision is to be judged: the board’s, the investment office’s, or the manager’s? Then what we could have had instead.',
    tex: T`KS = \frac{\htmlClass{c-prem}{\text{distributions, compounded}}}{\htmlClass{c-beta}{\text{contributions, compounded}}}`,
    legend: [['c-prem', 'what came back'], ['c-beta', 'what the index would have made of it']],
    story: [
      ['ba-good', '<path d="M30 34 L50 52 L96 10" fill="none" stroke="var(--hero-accent)" stroke-width="8"/><rect x="14" y="8" width="60" height="50" fill="none" stroke="currentColor" stroke-width="3"/>', 'Good benchmark', 'Six properties'],
      ['ba-pol', '<rect x="22" y="42" width="76" height="14" fill="currentColor"/><rect x="34" y="26" width="52" height="13" fill="var(--hero-accent)"/><rect x="46" y="10" width="28" height="13" fill="currentColor" opacity=".6"/>', 'Policy and reference', 'Whose decision?'],
      ['ba-prv', '<path d="M10 32 H110" stroke="currentColor" stroke-width="3"/><path d="M20 32 V54 M36 32 V46" stroke="currentColor" stroke-width="7"/><path d="M66 32 V20 M82 32 V12 M98 32 V18" stroke="var(--hero-accent)" stroke-width="7"/>', 'Private assets', 'PME and premiums'],
      ['ba-trap', '<path d="M14 56 L60 8 L106 56 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M60 24 V40" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="48" r="3.5" fill="currentColor"/>', 'Traps', 'How to flatter oneself'],
    ],
    secs: [
      ['ba-theory', 'Theory', 'Theory: the return without skill', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Benchmark</b><p>Return that could have been obtained without special skill.</p></div>
<div><b>Policy benchmark</b><p>Target weights × indices of the segments.</p></div>
<div><b>Reference portfolio</b><p>Simple, cheap mix of shares and bonds with the same risk.</p></div>
<div><b>Peer group</b><p>Funds with a similar strategy.</p></div>
<div><b>PME</b><p>Public market equivalent: same cash flows placed in an index.</p></div>
<div><b>Direct alpha</b><p>Yearly rate by which the fund beats the index, considering timing.</p></div>
<div><b>Survivorship bias</b><p>Failed funds are missing from the data.</p></div>
<div><b>Alpha</b><p>Return above that justified by risk.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>A bench mark was originally a horizontal line chiselled into stone by surveyors: an angle iron placed in it served as a “bench” for the levelling rod. All heights were measured from it. Two properties made it useful: it stood still, and everyone used the same one. In finance the word was adopted in the 20th century, but the stone is often missing: many managers bring along their own movable one. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: question first, index second</h3>
<p>“How good was the fund?” is not one question but several. Was it right to be in the segment at all? Was the time right? Was the manager good? Each needs its own yardstick. The theory of factor models and the special features of asset classes are in <a href="#/caia2rm/benchmark">Benchmarking Real and Other Alternative Assets</a>; here we choose, calculate and avoid traps.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The benchmark has the same risk.</b> Otherwise the difference is a premium, not skill.</p>
<p><b>2. It was an actual alternative.</b> With private assets hardly ever.</p>
<p><b>3. Data are complete.</b> Failed funds are missing.</p>
<p><b>4. It was fixed beforehand.</b> Afterwards there is always a suitable one.</p>
</div>`],
      ['ba-good', 'Good benchmark', 'What makes a good benchmark?', T`
<table class="t"><tr><th>Property</th><th>Question</th><th>Private assets?</th></tr>
<tr><td>Unambiguous</td><td>are names and weights known?</td><td>rarely</td></tr>
<tr><td>Investable</td><td>could one simply have bought it?</td><td>no</td></tr>
<tr><td>Measurable</td><td>is the return available regularly?</td><td>with delay</td></tr>
<tr><td>Appropriate</td><td>does it suit the style and risk?</td><td>partly</td></tr>
<tr><td>Specified in advance</td><td>fixed before the start?</td><td>possible</td></tr>
<tr><td>Accepted (owned)</td><td>does the manager accept responsibility for deviations?</td><td>possible</td></tr></table>
<viz good>
<viz which>`],
      ['ba-pol', 'Policy and reference', 'Policy, implementation, reference', T`
<table class="t"><tr><th>Benchmark</th><th>Measures the decision of</th><th>Question</th></tr>
<tr><td>Reference portfolio (opportunity cost)</td><td>the board</td><td>was complexity worth it compared with cheap index funds?</td></tr>
<tr><td>Policy</td><td>the investment office</td><td>did deviations from the plan pay off?</td></tr>
<tr><td>Implementation (strategy)</td><td>those selecting managers</td><td>were the managers better than their segment?</td></tr></table>
<viz lay>
<p>Reference portfolios are used by several large funds, above all those with the <a href="#/caia2mod/tpa">total portfolio approach</a>. Its risk should equal that of the entire portfolio: 70/30 is not a fair yardstick for a portfolio with the risk of 85/15.</p>
<p><b>Private assets within the policy benchmark:</b> while the weight is still being built up, use the <i>actual</i> weight and give the rest to shares; otherwise the slowness of commitments appears as a success or failure of the office.</p>`],
      ['ba-prv', 'Private assets', 'Private assets: PME in three variants', T`
<div class="fcard"><span class="flabel">Kaplan–Schoar</span>$$KS = \frac{\sum_t D_t\,\frac{I_T}{I_t} + NAV_T}{\sum_t C_t\,\frac{I_T}{I_t}}$$</div>
<viz pme>
<table class="t"><tr><th>Method</th><th>Idea</th><th>Weakness</th></tr>
<tr><td>Long–Nickels</td><td>place the same payments in the index; compare IRRs</td><td>the index account may become negative</td></tr>
<tr><td>Kaplan–Schoar</td><td>ratio of compounded payments</td><td>no yearly rate</td></tr>
<tr><td>Direct alpha</td><td>IRR of compounded payments</td><td>less well known</td></tr></table>
<p><b>Why not simply IRR minus index return?</b> The IRR is money-weighted, the index return time-weighted. They differ even if the manager has done nothing at all.</p>
<p><b>Non-core real estate:</b> there is hardly any index for it. Three solutions: observed cap rates (distorted by development), absolute hurdle rates (do not follow interest and inflation), or the <b>risk premium approach</b>: risk-free + property premium + premiums for development and leverage.</p>
<viz lev>`],
      ['ba-trap', 'Traps', 'Traps', T`
<viz trap>
<viz peer>
<p><b>Commodities and managed futures:</b> the index itself is a strategy. In first-generation indices the contract expiring is mechanically replaced by the next one; in contango a bit is lost every month. Second-generation ones spread rolls over the curve; third-generation ones choose actively. Comparing a trend follower with a long-only commodity index is wrong either way.</p>
<p><b>Checklist against self-deception</b></p>
<ul>
<li>Does the index include dividends, while the fund is compared after fees?</li>
<li>Same currency, same hedging?</li>
<li>Smoothed values against market prices in the same quarter?</li>
<li>PME against large firms for a fund of small ones: is the difference a size premium?</li>
<li>Was the benchmark changed, and with which effect on the past?</li></ul>`],
      ['ba-prac', 'In practice', 'How is it done in practice? New yardsticks for a pension fund', T`
<ol class="steps">
<li><b>Occasion</b><span class="who">trustee</span><p>“All 24 managers are above their benchmarks, yet the fund is below its target. How?”</p></li>
<li><b>Inventory</b><span class="who">consultant</span><p>9 benchmarks chosen by managers, 5 of “cash + x”, 4 changed at some time.</p></li>
<li><b>Levels</b><p>Reference portfolio 75/25; policy with nine indices; implementation per manager.</p></li>
<li><b>Private equity</b><p>Kaplan–Schoar and direct alpha against a small-cap index; vintage peers as a supplement.</p></li>
<li><b>Real estate</b><p>Core index, adjusted yearly for debt and development.</p></li>
<li><b>Recalculation</b><p>11 of 24 managers above the new benchmark; private equity KS 1.09 instead of “+6%”.</p></li>
<li><b>Contracts</b><p>Performance fees linked to the new benchmark from next year.</p></li>
<li><b>Rule</b><p>Change only with a reason in writing; the old series is continued for three years.</p></li>
</ol>`],
    ],
    viz: { good: vizGood, which: vizWhich, lay: vizLay, pme: vizPme, lev: vizLev, trap: vizTrap, peer: vizPeer },
    qa: [
      ['Name the properties of a good benchmark. Which of them are missing with private assets?', 'Unambiguous, investable, measurable, appropriate to style and risk, specified in advance, and accepted by the manager. For private assets above all investability is missing; measurement is delayed and smoothed. Peer medians are neither investable nor known in advance.', ['six properties', 'not investable', 'delayed']],
      ['Distinguish reference portfolio, policy benchmark and implementation benchmark.', 'The reference portfolio is a cheap mix of listed assets of equal risk; it judges the board’s decision for a complex allocation. The policy benchmark applies target weights to segment indices and judges deviations of the investment office. The implementation benchmark applies actual weights to indices, so that the rest is due to managers.', ['opportunity cost', 'target weights', 'actual weights']],
      ['Compare Long–Nickels, Kaplan–Schoar and direct alpha.', 'All three use the fund’s cash flows and an index. Long–Nickels invests them in the index and compares IRRs; it fails if the index account becomes negative. Kaplan–Schoar divides compounded distributions plus NAV by compounded contributions; above 1 the fund beats the index. Direct alpha is the IRR of the compounded flows, i.e. a yearly rate.', ['same flows', 'ratio', 'yearly rate, failure']],
      ['A CFO compares a trend-following fund with a long-only commodity index. Evaluate.', 'The fund holds long and short positions in rates, currencies and share indices too. The commodity index has other risks and loses through rolling in contango. The difference does not show skill. Better: a passive rule-based trend index at the same volatility, supplemented by a peer group corrected for biases.', ['long/short', 'other markets', 'trend index']],
      ['How can a fund with 14% IRR have a Kaplan–Schoar ratio below 1?', 'IRR is absolute. If the index rose by, say, 17% a year while the money was invested, the same payments would have yielded more there. The PME considers the market during precisely this period. Conversely, a 5% IRR may be excellent in a falling market.', ['absolute vs relative', 'same period', 'example']],
    ],
    probs: [
      ['Kaplan–Schoar (4 points)', 'Contributions: 60 (year 0), 40 (year 2). Distributions: 50 (year 3), 90 (year 5), remaining NAV 10 in year 5. Index: 100, 108, 90, 112, 125, 135. KS?', [
        ['Factors', T`$$1.350;\quad 135/90 = 1.500;\quad 135/112 = 1.205;\quad 1$$`],
        ['Distributions', T`$$50\cdot 1.205 + 90 + 10 = 160.3$$`],
        ['Contributions', T`$$60\cdot 1.35 + 40\cdot 1.5 = 141$$`],
        ['KS', T`$$160.3/141 = 1.137$$`]]],
      ['Three levels (3 points)', 'Reference +7.0%, policy +7.6%, actual weights with indices +7.1%, actual return +7.9%. Split it.', [
        ['Board', '+0.6%'], ['Office', '−0.5%'], ['Selection', T`$$+0.8\%;\quad \text{total } +0.9\%$$`]]],
      ['Leverage (3 points)', 'Unlevered expected return 7.5% + 1.5% for renovation; loan/value 60% at 6%. The fund earned 13%. Evaluate.', [
        ['Without debt', '9.0%'],
        ['With debt', T`$$9 + \frac{0.6}{0.4}(9 - 6) = 13.5\%$$`],
        ['Result', T`$$13 - 13.5 = -0.5\%\ \text{in spite of } +5.5\%\ \text{against the index}$$`]]],
      ['Rolling (3 points)', 'Near contract 80, next 81.2, each month. Loss per month and year? By how much must the spot price rise for an index holder to break even?', [
        ['Month', T`$$80/81.2 - 1 = -1.48\%$$`],
        ['Year', T`$$0.98522^{12} - 1 = -16.4\%$$`],
        ['Spot', T`$$1/0.8364 - 1 = +19.6\%$$`]]],
      ['Recommend (3 points)', 'A fund for loans to medium-sized firms has “cash + 5%” as its benchmark and performance fees above it. Recommend.', [
        ['Problem', 'Absolute hurdle: in calm years it is reached by credit premium alone; not investable.'],
        ['Better', 'Index of leveraged loans + illiquidity premium, same currency and debt level.'],
        ['Fee', 'Only above it, over several years, with clawback after losses.']]],
    ],
    vignette: '<p><b>Case.</b> Pension plan Meridian: reference portfolio +5.5%, policy benchmark +6.4%, actual weights with indices +6.0%, actual return +6.1%. CIO Anselm Rourke: “We beat the market by 0.6%.”</p><p>Private equity fund A: contribution of 100 at the start, distribution of 180 after five years; the index rose from 100 to 190. Fund B paid out so much in year two that the hypothetical index account in the Long–Nickels calculation is −35. The property fund earned 12%: core index 8%, renovation premium 1%, loan/value 50% at 5%. A macro manager uses the peer median, and changed index twice in six years.</p>',
    mcq: [
      ['Contribution of the board’s strategic allocation:', ['+0.9%', '+0.6%', '−0.4%', '+0.1%'], 0, '6.4 − 5.5.'],
      ['Contribution of the office through deviations from target weights:', ['−0.4%', '+0.4%', '+0.9%', '−0.3%'], 0, '6.0 − 6.4.'],
      ['Contribution of manager selection:', ['+0.1%', '+0.6%', '−0.3%', '+0.5%'], 0, '6.1 − 6.0.'],
      ['Fund A’s IRR:', ['12.5%', '16.0%', '80%', '18.0%'], 0, '1.8 to the power of 1/5.'],
      ['Fund A’s Kaplan–Schoar ratio:', ['0.95', '1.80', '1.06', '0.90'], 0, '180 / 190.'],
      ['Fund B’s negative index account means:', ['Long–Nickels is not usable; use KS or direct alpha', 'the fund did poorly', 'the index is wrong', 'the IRR is negative'], 0, 'The method subtracts distributions from the index account. If a fund returns much and early, it falls below zero and no IRR can be calculated.'],
      ['Fair expected return of the property fund:', ['13%', '8%', '9%', '12%'], 0, '9 + 1 · (9 − 5).'],
      ['So the property fund, compared with this:', ['lagged by 1%', 'outperformed by 4%', 'outperformed by 3%', 'was equal'], 0, 'Core 8% + renovation 1% = 9%; with 50% debt at 5%: 9% + (9% − 5%) = 13%. The fund earned 12%.'],
      ['The property a peer median lacks in any case:', ['investability', 'measurability', 'relevance', 'acceptance'], 0, 'Nobody can know in advance who will be the median, let alone buy it.'],
      ['Changing the index twice violates:', ['specification in advance', 'investability', 'measurability', 'liquidity'], 0, 'Whoever chooses the yardstick afterwards will always find one that suits them.'],
      ['Disappearance of failed macro funds makes the peer median:', ['too high', 'too low', 'unchanged', 'negative'], 0, 'The bad ones no longer report, so the average of those remaining is flattering.'],
      ['The reference portfolio should have:', ['the same risk as the total portfolio', 'the highest past return', 'only bonds', 'the same managers'], 0, 'It is intended to show what could have been achieved cheaply with the same risk. Otherwise one would compare courage, not skill.'],
    ],
    sum: {
      formulas: [['Kaplan–Schoar', T`$\frac{\sum D_t I_T/I_t + NAV_T}{\sum C_t I_T/I_t}$`, '> 1: better than the index'], ['levered benchmark', T`$r_u + \frac{L}{1-L}(r_u - k)$`, 'L: loan / value'], ['total', '(policy − reference) + (actual weights − policy) + (actual − actual weights)', '']],
      mistakes: [['IRR minus index return.', 'Use PME.'], ['Leverage taken for skill.', 'Lever the benchmark, too.'], ['Peer group as an objective yardstick.', 'Survivors.'], ['One benchmark for everything.', 'One per decision.']],
      terms: [['cap rate', 'net operating income / value'], ['contango', 'futures price above the spot price'], ['hurdle rate', 'minimum return'], ['small-cap index', 'index of smaller companies'], ['backfill bias', 'good history added later'], ['time-weighted return', 'independent of the timing of payments']],
      goals: [['Good benchmark', '<a href="#ba-good">Part 1</a>, T1'], ['Policy and reference', '<a href="#ba-pol">Part 2</a>, T2, P2'], ['Private assets', '<a href="#ba-prv">Part 3</a>, T3, T5, P1, P3'], ['Traps', '<a href="#ba-trap">Part 4</a>, T4, P4–P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2rm/rebalance">Rebalancing Strategies</a>. Next: <a href="#/caia2rm/pacing">Commitment Pacing and Cash Flows</a>.',
    },
    defs: { KS: ['Kaplan–Schoar ratio', ''], D: ['Distribution at time t', ''], C: ['Contribution at time t', ''], IT: ['Index level at the end', ''], It: ['Index level at time t', ''], N: ['Net asset value at the end', ''], ru: ['Return without debt', ''], k: ['Loan interest rate', ''], L: ['Loan / value', ''] },
    symbols: [['KS', 'KS'], ['D_t', 'D'], ['C_t', 'C'], ['I_T', 'IT'], ['I_t', 'It'], ['NAV_T', 'N'], ['r_u', 'ru'], ['k', 'k'], ['L', 'L']],
    terms: [['IRR', 'Internal rate of return: money-weighted return.'], ['contango', 'Futures price above the spot price.'], ['cap rate', 'Net operating income divided by value.'], ['clawback', 'Return of performance fees already paid.'], ['vintage', 'Year in which a fund starts investing.'], ['hurdle rates', 'Minimum returns demanded.'], ['money-weighted', 'Dependent on when how much was invested.'], ['time-weighted', 'Independent of the timing of payments.']],
  });
})();
