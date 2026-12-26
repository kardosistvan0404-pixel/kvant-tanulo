/* FRM Part II · Risk Management and Investment Management · Risk Monitoring and Performance Measurement
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizLeg(root) {
    caseLab(root, 'Which leg of the stool is it?', 'Plan, budget, monitoring.', [
      ['The board decides: tracking error between 3 and 5%, information ratio of at least 0.4 over three years.', 0, 'Risk plan', 'Sets targets and points at which to intervene.'],
      ['One quarter of tracking error may come from country selection.', 1, 'Risk budget', 'Distributes risk among activities.'],
      ['Report: tracking error 6.1% for the fifth day.', 2, 'Monitoring', 'Detects deviations from the budget.'],
      ['Which losses would be a catastrophe, which merely an annoyance?', 0, 'Risk plan', 'Part of strategic planning.'],
      ['Return on risk capital must be at least 12% for each unit.', 1, 'Risk budget', 'Return on risk capital (RORC).'],
    ], ['Plan', 'Budget', 'Monitoring']);
  }

  function vizTe(root) {
    const f = frame(root, 'Green, yellow, red: tracking error bands', 'Forecast tracking error of 5% a year; 20-day tracking error of actual returns.');
    const z = slider(f.ctr, { label: 'True tracking error today', min: 0.01, max: 0.12, step: 0.0025, value: 0.05, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Gradual change from day 120 to', min: 0.01, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd); let sd = 8; button(f, 'New path', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), x = []; for (let i = 0; i < 270; i++) { const v = i < 140 ? z.value : z.value + (d.value - z.value) * Math.min(1, (i - 140) / 60); x.push(v / Math.sqrt(252) * normal(R)); }
      const T0 = []; for (let i = 20; i <= 270; i++) T0.push([i - 20, sdev(x.slice(i - 20, i)) * Math.sqrt(252)]);
      const g = q => 0.05 * Math.sqrt(chiInv(q, 19) / 19), lo = g(0.05), hi = g(0.95), hh = g(0.99), k = T0.filter(t => t[1] > hh).length, y = T0.filter(t => t[1] > hi && t[1] <= hh || t[1] < lo).length;
      draw(f.plot, { height: 210, x: { domain: [0, 250], label: 'Day', format: n0 }, y: { domain: [0, Math.max(0.1, ...T0.map(t => t[1])) * 1.05], label: '20-day tracking error', format: p0 }, series: [{ type: 'area', data: band([0, 250], () => lo, () => hi, C1).data || [[0, hi], [250, hi]], color: C1 }, { type: 'line', data: T0, color: C1, width: 2.5 }, { type: 'hline', value: hi, color: C4 }, { type: 'hline', value: hh, color: C2 }] });
      f.out.innerHTML = `<span>Green: ${p1(lo)} to ${p1(hi)}</span><span>Yellow days: <b>${y}</b></span><span>Red days (above ${p1(hh)}): <b>${k}</b></span>`;
      explain(f.calc, [['Upper limit for 95% with 19 degrees of freedom:', T`5\%\sqrt{\frac{${F(chiInv(0.95, 19), 1)}}{19}} = ${P(hi, 1)}`], ['Short windows fluctuate widely even if nothing happens: a single yellow day is a question, not an accusation. Too low is also conspicuous: does the manager still do what he or she is paid for?', null]]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Liquidity duration', 'How long would liquidation take without exceeding a share of daily trading?');
    const S = [['Large company', 400, 20], ['Medium company', 300, 1.5], ['Small company', 200, 0.12]], p = slider(f.ctr, { label: 'Maximum share of daily volume', min: 0.02, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd), v = slider(f.ctr, { label: 'Daily volume in relation to normal', min: 0.1, max: 2, step: 0.05, value: 1, format: p0 }, upd), k = slider(f.ctr, { label: 'Size of the fund (multiple)', min: 0.2, max: 10, step: 0.2, value: 1, format: n1 }, upd);
    function upd() {
      const D = S.map(s => s[1] * k.value * 1000 / (p.value * s[2] * 1e6 * v.value)), W = [0.6, 0.3, 0.1], m = Math.max(...D), t0 = D.reduce((a, d, i) => a + d * W[i], 0);
      f.plot.innerHTML = bars(S.map((s, i) => ({ label: `${s[0]} (${p0(W[i])})`, off: 0, w: 100 * D[i] / m, color: D[i] > 5 ? C2 : C1, text: `${n1(D[i])} days` })));
      f.out.innerHTML = `<span>Weighted average <b>${n1(t0)} days</b></span><span>Longest: ${n0(m)} days</span>`;
      explain(f.calc, [['Small company: number of shares held divided by what can be sold a day:', T`\frac{${F(S[2][1] * k.value, 0)}{\small\text{k}}}{${P(p.value, 0)}\cdot ${F(120 * v.value, 0)}{\small\text{k}}} = ${F(D[2], 1)}`], ['The average deceives: the last 10% decide how long a fund is really bound.', null]]);
    }
    upd();
  }

  function vizMod(root) {
    const f = frame(root, 'Is the risk model right?', 'One year of daily excess returns divided by forecast tracking error. If right: standard normal.');
    const s = slider(f.ctr, { label: 'True risk / forecast', min: 0.4, max: 2.5, step: 0.05, value: 1, format: n2 }, upd), t0 = slider(f.ctr, { label: 'Fat tails (degrees of freedom)', min: 3, max: 30, step: 1, value: 30, format: n0 }, upd); let sd = 5; button(f, 'New year', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), X = Array.from({ length: 250 }, () => { let q = 0; for (let j = 0; j < t0.value; j++) q += normal(R) ** 2; return s.value * normal(R) / Math.sqrt(q / t0.value) * Math.sqrt((t0.value - 2) / t0.value); }), h = hist(X.map(x => Math.max(-4.99, Math.min(4.99, x))), -5, 5, 25), n = X.filter(x => Math.abs(x) > 1.96).length, z = sdev(X);
      draw(f.plot, { height: 190, x: { domain: [-5, 5], label: 'Excess return / forecast risk', format: n0 }, y: { domain: [0, Math.max(h.max, 45) * 1.1], label: 'Days', format: n0 }, series: [{ type: 'area', data: h.pts, color: C1 }, { type: 'line', data: linspace(-5, 5, 100).map(x => [x, 250 * 0.4 * Math.exp(-x * x / 2) / 2.5066]), color: C2, width: 2.5 }] });
      f.out.innerHTML = `<span>Bias statistic (should be 1): <b>${n2(z)}</b></span><span>Outside ±1.96: <b>${n}</b> days, expected 12.5</span><span>${z > 1.09 ? '<b>Model underestimates</b>' : z < 0.91 ? '<b>Model overestimates</b>' : 'No objection'}</span>`;
      explain(f.calc, [['95% band for the bias statistic with 250 days:', T`1 \pm \frac{1.96}{\sqrt{500}} = 0.91\ \text{to}\ 1.09`], ['Number of exceedances: tolerance of 6 to 19 days (binomial distribution, 5%).', null]]);
    }
    upd();
  }

  function vizAtt(root) {
    const f = frame(root, 'Where did the performance come from?', 'Manager’s excess return and alpha against peers.');
    const a = slider(f.ctr, { label: 'Excess return over the benchmark', min: -0.05, max: 0.08, step: 0.0025, value: 0.03, format: h2 }, upd), t0 = slider(f.ctr, { label: 'Tracking error', min: 0.01, max: 0.12, step: 0.0025, value: 0.05, format: p1 }, upd), b = slider(f.ctr, { label: 'Average excess return of peers', min: -0.05, max: 0.08, step: 0.0025, value: 0.02, format: h2 }, upd), y = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const i = a.value / t0.value, t = i * Math.sqrt(y.value);
      f.plot.innerHTML = bars([{ label: 'All peers earned this', off: 0, w: Math.max(0, 100 * Math.min(a.value, b.value) / 0.08), color: MUTED, text: h2(b.value) }, { label: 'Own contribution', off: 0, w: Math.max(0, 100 * (a.value - b.value) / 0.08), color: C1, text: h2(a.value - b.value) }]);
      f.out.innerHTML = `<span>Information ratio <b>${s2(i)}</b></span><span>t-value <b>${s2(t)}</b> ${t > 1.96 ? '(significant)' : '(can be luck)'}</span><span>Years necessary for t = 2: <b>${i > 0 ? n0((2 / i) ** 2) : 'never'}</b></span>`;
      explain(f.calc, [['', T`t = IR\sqrt{n} = ${F(i, 2)}\sqrt{${y.value}} = ${F(t, 2)}`], ['If all peers gained as much, it was the style, not the manager. Conversely peer groups contain survivors only.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/monitoring', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 7',
    title: 'Risk Monitoring and Performance Measurement',
    lead: 'A stool with two legs falls over. An asset manager with a beautiful risk plan and a detailed budget, but nobody who looks every day whether it is being kept, does too. It just takes longer to notice. The third leg is called monitoring, is unpopular, and must not be paid by those it watches.',
    tex: T`t = \frac{\htmlClass{c-beta}{\alpha}}{\htmlClass{c-prem}{TE}}\sqrt{n}`,
    legend: [['c-beta', 'average excess return'], ['c-prem', 'tracking error; n: years']],
    story: [
      ['mo-leg', '<path d="M24 22 H96 M34 22 L24 58 M60 22 V58 M86 22 L96 58" stroke="currentColor" stroke-width="7"/><path d="M20 18 H100" stroke="var(--hero-accent)" stroke-width="9"/>', 'Three legs', 'Plan, budget, control'],
      ['mo-pla', '<path d="M20 8 H84 L100 24 V58 H20 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 26 L42 34 L56 18 M34 46 H84" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Risk plan', 'What may go wrong?'],
      ['mo-trk', '<path d="M12 14 H108 M12 50 H108" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/><path d="M12 36 L30 26 L46 40 L62 24 L78 34 L92 10 L108 6" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Tracking error', 'Green, yellow, red'],
      ['mo-liq', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 16 V32 L74 42" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Liquidity duration', 'How long to get out?'],
    ],
    secs: [
      ['mo-theory', '0. Theory', 'Risk consciousness', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>VaR</b><p>Loss exceeded only with a small probability.</p></div>
<div><b>Tracking error</b><p>Volatility of excess return over the benchmark.</p></div>
<div><b>Risk plan</b><p>Goals, tolerances and responses in writing.</p></div>
<div><b>RORC</b><p>Return on risk capital.</p></div>
<div><b>RMU</b><p>Independent risk management unit.</p></div>
<div><b>Style drift</b><p>Leaving the agreed style.</p></div>
<div><b>Liquidity duration</b><p>Days needed to sell a position.</p></div>
<div><b>Peer group</b><p>Managers with similar mandate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The chapter is by the risk managers of Goldman Sachs Asset Management. Their motto: a good risk system regards every deviation as a question. An answer can be “the manager is right”; no answer cannot. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: financial control, applied to risk</h3>
<p>Companies have a business plan, a budget and a comparison of the two. Exactly the same should exist for risk: planned risk, distributed risk, used risk. Losses within the plan are cost; unplanned ones are warnings, even if they are gains.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. VaR and tracking error describe normal times.</b> Hence scenarios as a supplement.</p>
<p><b>2. Correlations are stable.</b> In crises they are not: the plan has to say what then.</p>
<p><b>3. Those who watch are independent.</b> Reporting line and pay not dependent on portfolio managers.</p>
</div>`],
      ['mo-leg', '1. Three legs', 'Plan, budget, control', T`
<viz vizLeg>
<h3>Who demands risk consciousness?</h3>
<ul><li>banks that lend to investors;</li><li>boards and trustees, after public disasters;</li><li>customers and their consultants;</li><li>asset owners asking for independent measurement;</li><li>supervisors.</li></ul>
<h3>Budget</h3>
<p>Quantitative methods translate the plan into figures: expected return, volatility and correlations; optimisation of weights; simulation of downside; sensitivity to assumptions. RORC by activity; capital goes to where it earns most. Attention: more risk capital may be required over long periods than √time suggests, because the path matters.</p>`],
      ['mo-pla', '2. Risk plan', 'What may go wrong?', T`
<table class="t"><thead><tr><th>Five elements of a risk plan</th><th>Example</th></tr></thead><tbody>
<tr><td>Expected return and volatility with milestones</td><td>tracking error 4 to 6%, IR 0.5; review below −8% cumulative</td></tr>
<tr><td>Definition of success and failure</td><td>return on capital 15% good, below 8% bad</td></tr>
<tr><td>Contribution of each activity</td><td>shares, bonds, currencies</td></tr>
<tr><td>Distinguish damages: acceptable, unpleasant, ruinous</td><td>insure the last ones</td></tr>
<tr><td>Dependencies</td><td>which events come together? who depends on whom?</td></tr>
</tbody></table>
<p>The plan is part of strategic planning; top management takes part. It must be updated if markets or strategy change.</p>
<deal dealMon>`],
      ['mo-trk', '3. Tracking error', 'Green, yellow, red', T`
<viz vizTe>
<p>Questions of monitoring:</p>
<ol><li>Is the forecast tracking error consistent with the target?</li><li>Is it consistent for each sub-activity: where does the risk come from (industries, single shares, countries)?</li><li>Is the risk model right?</li></ol>
<viz vizMod>
<table class="t"><thead><tr><th>Observation</th><th>Possible reasons</th></tr></thead><tbody>
<tr><td>Actual above forecast</td><td>model outdated, new correlations, unrecorded positions</td></tr>
<tr><td>Largest contributions from positions the manager has no opinion on</td><td>accidental bets</td></tr>
<tr><td>Far below target</td><td>closet index fund at full price</td></tr>
<tr><td>Sources change</td><td>style drift</td></tr>
</tbody></table>
<h3>Risk management unit</h3>
<p>Aims: collect, examine, analyse and distribute data to managers, customers and top management; develop measurement; warn, promote discussion; watch trends and exceptions; measure compliance. It does not decide on investments. It must be independent and yet close enough to be asked.</p>`],
      ['mo-liq', '4. Liquidity duration', 'How long to get out?', T`
<viz vizLiq>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Liquidity duration</span>$$LD = \frac{Q}{p\cdot V}$$</div></div>
<p>Q: number of shares held, V: daily trading volume, p: maximum share of the volume. In stress V shrinks and everybody sells at the same time. Credit risk is watched too: counterparties, issuers, tracking error in case of default.</p>
<h3>Performance measurement</h3>
<viz vizAtt>
<p>Aims: did the manager earn excess return? Out of skill or luck? With what risk? Better than peers? Tools: attribution, Sharpe and information ratios, alpha against benchmark (regression), alpha against peers. With peer groups: survivorship, differing amounts and styles.</p>
<p>In detail: <a href="#/frm2im/evaluation">Performance evaluation</a>.</p>`],
      ['mo-prac', 'In practice', 'An exception report', T`
<ol class="steps">
<li><b>Monday</b><span class="who">RMU</span><p>Fund Europe: 20-day tracking error 8.2%, forecast 5.0, red above 6.9.</p></li>
<li><b>Data</b><span class="who">RMU</span><p>Prices and positions correct.</p></li>
<li><b>Source</b><span class="who">RMU</span><p>61% of risk from bank shares, last quarter 20%.</p></li>
<li><b>Conversation</b><span class="who">manager</span><p>No new purchases; banks fluctuate twice as much.</p></li>
<li><b>Model</b><span class="who">quant</span><p>Shorter window: forecast would be 7.6%.</p></li>
<li><b>Choice</b><span class="who">CIO</span><p>Accept with reasons or cut by a third.</p></li>
<li><b>Decision</b><span class="who">CIO</span><p>Cut within ten days; liquidity duration four.</p></li>
<li><b>Record</b><span class="who">RMU</span><p>Date, reason, signature. The client is informed.</p></li>
</ol>`],
    ],
    deals: { dealMon: { w: 740, h: 270, aria: 'Risk plan, budget and monitoring', nodes: { P: { x: 110, y: 60, label: 'Risk plan', sub: 'top management', kind: 'bank', w: 150 }, B: { x: 370, y: 60, label: 'Risk budget', sub: 'by activity', kind: 'me', w: 150 }, M: { x: 630, y: 60, label: 'Portfolio managers', sub: 'take risk', kind: 'mkt', w: 160 }, R: { x: 370, y: 210, label: 'Risk management unit', sub: 'independent', kind: 'me', w: 190 } }, edges: [{ from: 'P', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'M', label: 'limits', color: 'c1' }, { from: 'M', to: 'R', label: 'positions', color: 'c3' }, { from: 'R', to: 'P', label: 'deviations', color: 'c2' }], caption: 'A circle. Without the lower half the plan never learns whether it was right.' } },
    viz: { vizLeg, vizTe, vizMod, vizLiq, vizAtt },
    qa: [
      ['Describe the three dimensions of risk management and their relation to VaR and tracking error.', 'Planning defines goals, tolerances and responses; budgeting allocates the planned risk to activities; monitoring compares actual with planned risk. VaR measures potential loss of total capital, tracking error loss against a benchmark; both serve as units for plan, budget and monitoring.', ['three legs', 'units']],
      ['What should a risk plan contain, and who takes part?', 'Expected returns and volatilities with milestones, definition of success and failure, how activities contribute to objectives, distinction between bearable and ruinous losses with corresponding insurance, and critical dependencies inside and outside the organisation. Top management must be actively involved, supported by finance and risk.', ['five elements', 'participants']],
      ['What are the tasks of a risk management unit?', 'To gather, check, analyse and distribute risk data, develop measures, support an understanding of risk, monitor trends and exceptions, and watch compliance with limits, with an independent reporting line. It does not take investment decisions, but confirms whether activities are authorised, scaled properly and consistent with expectations.', ['tasks', 'independence', 'no decisions']],
      ['How does one check whether tracking error is consistent with expectations?', 'Compare forecast tracking error with target and with realised rolling values within statistical bands (green, yellow, red); decompose it by source to see whether risks come from intended bets; and backtest the model with standardised returns. Deviations lead to questions about market changes, style drift and model error.', ['target', 'sources', 'model test']],
      ['What does the liquidity duration measure, and what are its limits?', 'It estimates how many days liquidation of a position takes when only a given share of the daily volume is traded: Q / (p·V). It helps to evaluate liquidity of single positions and the fund. Volumes shrink in stress, sales by others are ignored, and averages hide illiquid remainders.', ['formula', 'limits']],
    ],
    probs: [
      ['Liquidity duration (3 points)', 'Fund holds 200,000 shares; daily volume 120,000; at most 15%. Days? With half the volume?', [
        ['Normal', T`$$\frac{200}{18} = 11.1$$`],
        ['Stress', T`$$22.2$$`]]],
      ['Bands (3 points)', 'Forecast 5%, 20 days, χ² quantiles (19): 95% 30.1; 5% 10.1. Green region?', [
        ['Upper', T`$$5\sqrt{30.1/19} = 6.3\%$$`],
        ['Lower', T`$$5\sqrt{10.1/19} = 3.6\%$$`]]],
      ['Significance (3 points)', 'Excess return 3%, tracking error 5%, three years. IR, t? Years for t = 2?', [
        ['IR', T`$$0.6$$`],
        ['t', T`$$1.04$$`],
        ['Years', T`$$(2/0.6)^2 = 11.1$$`]]],
      ['Return on risk capital (3 points)', 'Unit A: profit 6 with VaR of 40; unit B: 5 with 25. RORC? Joint VaR 48: total? What is the diversification benefit?', [
        ['A, B', T`$$15\%;\ 20\%$$`],
        ['Together', T`$$11/48 = 22.9\%$$`],
        ['Benefit', T`$$65 - 48 = 17$$`]]],
      ['Model test (2 points)', 'Standardised daily returns over 250 days have a standard deviation of 1.21. Conclusion?', [
        ['Band', T`$$0.91\ldots 1.09$$`],
        ['Answer', 'Model underestimates risk by about 21%; forecasts should be raised or the model changed.']]],
    ],
    vignette: '<p><b>Case.</b> Manager Heron has a mandate “European small companies”, target tracking error 6%, IR 0.5. Report: forecast tracking error 6.1%, realised over 20 days 2.4%. The three largest risk contributions are large US technology shares. Weighted liquidity duration 3 days, but for 12% of the fund 45 days. The risk unit reports to the head of portfolio management, whose bonus depends on performance.</p>',
    mcq: [
      ['Case: US technology shares signal:', ['style drift', 'a data error only', 'normal small-cap risk', 'insufficient liquidity'], 0, 'The largest contributions do not belong to the mandate.'],
      ['Case: realised 2.4% against forecast 6.1% (lower limit 5% about 4.4%) means:', ['model or positions should be examined, although risk is “too low”', 'all is well', 'the manager should be praised', 'tracking error should be raised at once'], 0, 'Deviations in either direction are questions.'],
      ['Case: which liquidity figure deserves attention?', ['12% of the fund needs 45 days', 'average of 3 days', 'daily volume of the US shares', 'none'], 0, 'The tail determines what remains after redemptions.'],
      ['Case: the reporting line of the risk unit:', ['endangers its independence', 'is ideal', 'reduces tracking error', 'is prescribed by law'], 0, 'It should report to top management independent of investment results.'],
      ['Which is part of a risk plan?', ['Defining which losses would be ruinous', 'Daily list of trades', 'Settlement instructions', 'The coupon calendar'], 0, 'Such losses must be prevented or insured.'],
      ['The risk budget differs from the plan in that it:', ['distributes risk quantitatively to activities', 'is written by the auditors', 'contains no figures', 'is only for disasters'], 0, 'The plan states goals and tolerances.'],
      ['Tracking error is:', ['standard deviation of return differences from the benchmark', 'average excess return', 'loss at 95%', 'beta minus one'], 0, 'The mean is alpha.'],
      ['Which task does the RMU not have?', ['Making investment decisions', 'Collecting risk data', 'Reporting exceptions', 'Developing measures'], 0, 'Responsibility for positions remains with managers.'],
      ['If the volume traded falls by half, liquidity duration:', ['doubles', 'halves', 'stays the same', 'quadruples'], 0, 'It is inversely proportional to volume.'],
      ['Peer group comparison may mislead because:', ['peers may have other styles, and failed funds are missing', 'it uses a benchmark', 'it needs positions', 'it is prohibited'], 0, 'Survivorship raises the average.'],
      ['An unexpected large gain should:', ['be examined just like an unexpected loss', 'be ignored', 'lead to higher limits', 'be hidden'], 0, 'It shows risk that was not planned.'],
      ['A bias statistic of 0.7 over 250 days means:', ['the model overestimates risk', 'the model underestimates risk', 'alpha is negative', 'the fund is illiquid'], 0, 'Actual deviations are smaller than forecast.'],
    ],
    sum: {
      formulas: [['significance', T`$t=IR\sqrt n$`, ''], ['liquidity duration', T`$LD=\frac{Q}{pV}$`, ''], ['band', T`$TE\sqrt{\chi^2_q/(n-1)}$`, ''], ['RORC', T`$\text{profit}/\text{VaR}$`, '']],
      mistakes: [['Low risk = good.', 'Off the plan.'], ['RMU decides.', 'It reports.'], ['One yellow day = guilt.', 'A question.'], ['Average liquidity.', 'Tail.']],
      terms: [['milestone', 'point at which one reviews'], ['trustee', 'person managing for others'], ['exception report', 'list of breaches'], ['closet indexing', 'hidden copy of the index'], ['attribution', 'splitting performance by source']],
      goals: [['Three dimensions, sources', '<a href="#mo-leg">Part 1</a>, T1'], ['Plan, budget', '<a href="#mo-pla">Part 2</a>, T2, P4'], ['Monitoring, RMU', '<a href="#mo-trk">Part 3</a>, T3, T4, P2, P5'], ['Liquidity, performance', '<a href="#mo-liq">Part 4</a>, T5, P1, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/budgeting">VaR and Risk Budgeting in Investment Management</a>. Next: <a href="#/frm2im/evaluation">Portfolio Performance Evaluation</a>.',
    },
    defs: { a: ['Average excess return', ''], T: ['Tracking error', ''], n: ['Number of years or observations', ''], L: ['Liquidity duration in days', ''], Q: ['Number of shares held', ''], p: ['Maximum share of daily volume', ''], V: ['Daily trading volume', ''], I: ['Information ratio', ''], c: ['Quantile of the chi-square distribution', ''] },
    symbols: [['TE', 'T'], ['LD', 'L'], ['IR', 'I'], ['\\chi^2_q', 'c'], ['\\alpha', 'a'], ['n', 'n'], ['Q', 'Q'], ['p', 'p'], ['V', 'V']],
    terms: [['benchmark', 'Portfolio used for comparison.'], ['backtest', 'Comparing forecasts with results.'], ['redemptions', 'Return of fund shares by investors.']],
  });
})();
