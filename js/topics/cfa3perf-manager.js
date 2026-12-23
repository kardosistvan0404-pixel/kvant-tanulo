/* CFA Level III · Performance Measurement · Investment Manager Selection
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, normPdf, normCdf } = KT.tools;
  const sp = (x, d = 1) => x < 0 ? `(${P(x, d)})` : P(x, d);

  function vizErr(root) {
    const f = frame(root, 'Two kinds of mistake', 'Unskilled managers: average active return 0. We hire everybody whose measured result is above the threshold.');
    const s = slider(f.ctr, { label: 'True active return of skilled managers', min: 0, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Yearly tracking risk', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years of track record', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Threshold', min: -0.03, max: 0.06, step: 0.0025, value: 0.0125, format: p2 }, upd);
    function upd() {
      const se = e.value / Math.sqrt(n.value), a = 1 - normCdf(h.value / se), b = normCdf((h.value - s.value) / se), X = linspace(-0.09, 0.11, 160), g = m => X.map(x => [x, normPdf((x - m) / se) / se]);
      draw(f.plot, { height: 230, x: { domain: [-0.09, 0.11], label: 'Measured active return', format: p0 }, y: { domain: [0, normPdf(0) / se * 1.1], label: 'Density', format: n0 }, legend: [{ label: 'unskilled', color: C2 }, { label: 'skilled', color: C1 }], series: [{ type: 'area', data: g(0).filter(q => q[0] >= h.value), color: C2, opacity: 0.35 }, { type: 'area', data: g(s.value).filter(q => q[0] <= h.value), color: C1, opacity: 0.35 }, { type: 'line', data: g(0), color: C2, width: 3 }, { type: 'line', data: g(s.value), color: C1, width: 3 }, { type: 'vline', value: h.value, color: C3 }] });
      f.out.innerHTML = `<span>Type I (unskilled hired): <b>${p0(a)}</b></span><span>Type II (skilled rejected): <b>${p0(b)}</b></span>`;
      explain(f.calc, [
        ['Uncertainty of the average result:', T`\frac{${P(e.value, 1)}}{\sqrt{${n.value}}} = ${P(se, 2)}`],
        ['Type I: an unskilled one gets over the threshold by luck:', T`1 - \Phi\!\left(\frac{${F(h.value * 100, 2)}}{${F(se * 100, 2)}}\right) = ${P(a, 0)}`],
        ['Type II: a skilled one stays below it by bad luck:', T`\Phi\!\left(\frac{${F(h.value * 100, 2)} - ${F(s.value * 100, 2)}}{${F(se * 100, 2)}}\right) = ${P(b, 0)}`],
        ['A higher threshold reduces one, and increases the other. Both are reduced only by more data, or by other information (process, people).', null],
      ]);
    }
    upd();
  }

  const vizErr2 = root => caseLab(root, 'Which mistake was it?', 'Null hypothesis: the manager has no skill.', [
    ['We hired a manager with three excellent years, and they have been below the benchmark ever since.', 0, '', 'We rejected a true null hypothesis.'],
    ['We fired a manager after two bad years, and they have been excellent since.', 1, '', 'Hidden: rarely anybody follows it.'],
    ['We keep a manager who has no skill.', 0, '', 'Continuing with an unskilled one counts, too.'],
    ['We did not hire a small firm because of its short history; since then it has become the best.', 1, '', 'Omission: less painful, but it costs money.'],
    ['We rejected a manager who has indeed performed poorly.', 2, ''],
  ], ['Type I', 'Type II', 'Good decision']);

  function vizMap(root) {
    const f = frame(root, 'Active share and tracking risk', 'Where is the manager on the map?');
    const a = slider(f.ctr, { label: 'Active share', min: 0, max: 1, step: 0.05, value: 0.45, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Tracking risk', min: 0, max: 0.12, step: 0.005, value: 0.02, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Fee', min: 0, max: 0.02, step: 0.0005, value: 0.009, format: p2 }, upd);
    function upd() {
      const k = a.value < 0.05 && t.value < 0.01 ? ['Index fund', 'A fee above 0.1–0.2% is hard to justify.'] : a.value < 0.6 && t.value < 0.04 ? ['Closet indexer', 'Almost the index for an active fee.'] : a.value >= 0.6 && t.value < 0.045 ? ['Diversified stock picker', 'Many small positions, factor risks are controlled.'] : a.value < 0.6 ? ['Factor or sector bets', 'Few shares differ, but in the same direction.'] : ['Concentrated stock picker', 'Few, large, own opinions.'];
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 0.12], label: 'Tracking risk', format: p0 }, y: { domain: [0, 1], label: 'Active share', format: p0 }, series: [{ type: 'hline', value: 0.6, color: MUTED }, { type: 'vline', value: 0.042, color: MUTED }, { type: 'points', data: [[t.value, a.value]], color: C3, r: 9 }] });
      f.out.innerHTML = `<span><b>${k[0]}.</b> ${k[1]}</span><span>Fee on the active part: <b>${a.value ? p2(c.value / a.value) : '–'}</b></span>`;
      explain(f.calc, [
        ['Active share: half of the sum of absolute weight differences:', T`AS = \frac{1}{2}\sum_i |w_i - W_i| = ${P(a.value, 0)}`],
        ['The passive part could be bought almost for free. So the active part really costs:', a.value ? T`\frac{${P(c.value, 2)}}{${F(a.value, 2)}} = ${P(c.value / a.value, 2)}` : null],
        ['The limits on the map are only illustrative.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Four return profiles', 'Share weight in rising and falling months. Six months of each a year.');
    const u = slider(f.ctr, { label: 'Average rise of the market in a good month', min: 0.01, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Average fall in a bad month', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const K = [['Long only', 1, 1], ['Low beta', 0.5, 0.5], ['Positive asymmetry', 0.75, 0.25], ['Negative asymmetry', 0.25, 0.75]], y = (a, b) => (1 + a * u.value) ** 6 * (1 - b * d.value) ** 6 - 1;
      f.plot.innerHTML = table(['Profile', 'Upside capture', 'Downside capture', 'Ratio', 'Yearly return'], K.map(([n, a, b]) => [n, p0(a), p0(b), n2(a / b), p1(y(a, b))]));
      f.out.innerHTML = `<span>Market: <b>${p1(y(1, 1))}</b></span>`;
      explain(f.calc, [
        ['Positive asymmetry: 75% in shares in good months, 25% in bad ones:', T`(1 + 0.75\cdot ${F(u.value, 4)})^6\cdot(1 - 0.25\cdot ${F(d.value, 4)})^6 - 1 = ${P(y(0.75, 0.25), 1)}`],
        ['The ratio of capture is above 1: convex profile. Below 1: concave.', null],
        ['Question for due diligence: is it skill, or does the strategy (for example buying options) produce it automatically?', null],
      ]);
    }
    upd();
  }

  const vizIneff = root => caseLab(root, 'Which inefficiency does the manager live on?', '', [
    ['“Investors overreact to bad news, and shares later recover.”', 0, '', 'Lasts until others recognise it.'],
    ['“Funds must sell bonds that fall below investment grade.”', 1, '', 'Follows from a rule, so it can last long.'],
    ['“When shares are added to an index, index funds have to buy.”', 1, ''],
    ['“Analysts adjust their estimates too slowly.”', 0, ''],
    ['“We work harder than others.”', 2, '', 'Not a source of advantage: everybody says it.'],
  ], ['Behavioural', 'Structural', 'Not an answer']);

  const vizBias = root => caseLab(root, 'What spoils the decisions of the team?', '', [
    ['Nobody contradicts, because the atmosphere is so good.', 0, '', 'Secret vote, devil’s advocate.'],
    ['The founder speaks first, and the others agree.', 1, '', 'The most senior should speak last.'],
    ['Forty minutes about the coffee machine, five about the derivative position.', 2, '', 'People talk about what they understand. Agenda by importance.'],
    ['The analyst’s warning is not mentioned in the minutes, so as not to spoil the agreement.', 0, ''],
  ], ['Groupthink', 'Authority bias', 'Aversion to complexity']);

  const vizFlag = root => caseLab(root, 'Red flag or normal?', '', [
    ['Positive result in 95% of the months, and the manager does not explain how.', 0, '', 'The result must be derivable from the strategy.'],
    ['The auditor of a fund of 5 billion is an office with two employees.', 0, ''],
    ['Trading, valuation and settlement are done by the same person.', 0, '', 'Functions have to be separated.'],
    ['The manager was below the benchmark last year, in accordance with their style.', 1, '', 'Bad performance is not by itself a red flag.'],
    ['There is no independent administrator and custodian.', 0, ''],
    ['A third of the manager’s own wealth is in the fund.', 1, '', 'Alignment of interests; if everything were in it, that would be another kind of risk.'],
    ['70% of assets come from a single client.', 0, '', 'If they leave, the firm may fail.'],
  ], ['Red flag', 'Normal']);

  function vizVeh(root) {
    const f = frame(root, 'Pooled fund or separately managed account?', 'Fund: percentage only. Own account: lower percentage + fixed cost of operation.');
    const m = slider(f.ctr, { label: 'Amount, million', min: 1, max: 200, step: 1, value: 40, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Cost of the fund', min: 0.002, max: 0.015, step: 0.0005, value: 0.0075, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Fee of the own account', min: 0.001, max: 0.012, step: 0.0005, value: 0.0045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Fixed cost of the own account, thousand a year', min: 0, max: 400, step: 10, value: 80, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tax saving of the own account', min: 0, max: 0.01, step: 0.0005, value: 0.001, format: p2 }, upd);
    function upd() {
      const A = a.value, B = x => b.value + c.value / 1000 / x - t.value, X = linspace(1, 200, 120), den = A - b.value + t.value, be = den > 0 ? c.value / 1000 / den : Infinity;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [1, 200], label: 'Amount, million', format: n0 }, y: { domain: [0, 0.02], label: 'Cost a year', format: p1 }, legend: [{ label: 'fund', color: C2 }, { label: 'own account', color: C1 }], series: [{ type: 'line', data: [[1, A], [200, A]], color: C2, width: 2 }, { type: 'line', data: X.map(x => [x, B(x)]).filter(q => q[1] <= 0.02), color: C1, width: 3 }, { type: 'points', data: [[m.value, Math.min(0.02, B(m.value))]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Fund: <b>${p2(A)}</b>, own account: <b>${p2(B(m.value))}</b></span><span>Own account is cheaper above <b>${isFinite(be) ? n0(be) + ' million' : 'no amount'}</b></span>`;
      explain(f.calc, [
        ['Own account with this amount:', T`${P(b.value, 2)} + \frac{${F(c.value / 1000, 2)}}{${m.value}} - ${P(t.value, 2)} = ${P(B(m.value), 2)}`],
        ['Break-even amount:', isFinite(be) ? T`\frac{${F(c.value / 1000, 2)}}{${P(A, 2)} - ${P(b.value, 2)} + ${P(t.value, 2)}} = ${F(be, 1)}\ \text{million}` : null],
        ['For it: own title to the assets, own rules, transparency, tax. Against it: cost, operation, tracking risk due to the client’s own wishes, and the temptation to interfere.', null],
      ]);
    }
    upd();
  }

  function vizFee(root) {
    const f = frame(root, 'Three performance-based fees', 'Benchmark 5%. Symmetric: base fee ± share. Bonus: only upwards. Capped: bonus, but with a maximum of 1.25%.');
    const r = slider(f.ctr, { label: 'Gross return', min: -0.1, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Base fee', min: 0, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Share of active return', min: 0, max: 0.4, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const A = [x => Math.max(0, b.value + s.value * (x - 0.05)), x => b.value + s.value * Math.max(0, x - 0.05), x => Math.min(0.0125, b.value + s.value * Math.max(0, x - 0.05))], X = linspace(-0.1, 0.2, 120), N = ['symmetric', 'bonus', 'bonus with a cap'], col = [C1, C2, C3];
      draw(f.plot, { height: 230, x: { domain: [-0.1, 0.2], label: 'Gross return', format: p0 }, y: { domain: [0, Math.max(0.014, A[1](0.2) * 1.08)], label: 'Fee', format: p1 }, legend: N.map((l, i) => ({ label: l, color: col[i] })), series: [1, 2, 0].map(i => ({ type: 'line', data: X.map(x => [x, A[i](x)]), color: col[i], width: i === 0 ? 3 : 2.5 })).concat([{ type: 'vline', value: r.value, color: MUTED }]) });
      f.out.innerHTML = N.map((l, i) => `<span>${l}: <b>${p2(A[i](r.value))}</b>, net ${p2(r.value - A[i](r.value))}</span>`).join('');
      explain(f.calc, [
        ['Active return:', T`${P(r.value, 1)} - 5\% = ${P(r.value - 0.05, 1)}`],
        ['Symmetric (at least 0):', T`${P(b.value, 2)} + ${F(s.value, 2)}\cdot ${sp(r.value - 0.05)} = ${P(b.value + s.value * (r.value - 0.05), 2)}`],
        ['Bonus:', T`${P(b.value, 2)} + ${F(s.value, 2)}\cdot\max(0,\ ${P(r.value - 0.05, 1)}) = ${P(A[1](r.value), 2)}`],
        ['The bonus works as a call option of the manager: it is worth more, the more risk is taken. The symmetric one aligns interests better; the cap limits risk appetite, too.', null],
        ['Performance fees also make the measured volatility of net returns smaller upwards, but not downwards.', null],
      ]);
    }
    upd();
  }

  const vizLiq = root => caseLab(root, 'Which vehicle has such liquidity?', '', [
    ['Can be sold any minute on the exchange.', 0, ''],
    ['Redeemable every day at the net asset value.', 1, ''],
    ['Quarterly, with 60 days’ notice, in the first year not at all; a gate may apply.', 2, ''],
    ['Ten to twelve years, the manager calls capital.', 3, ''],
    ['As liquid as the securities in it, since they are ours.', 4, ''],
  ], ['ETF, closed-end fund', 'Open-end fund', 'Hedge fund', 'Private equity fund', 'Separately managed account']);

  KT.chapter({
    id: 'cfa3perf/manager', level: 'III',
    kicker: 'CFA Level III · Performance Measurement',
    title: 'Investment Manager Selection',
    lead: 'Every presentation begins with a rising chart. The task is to find out what is behind it: a repeatable process, or luck that has just run out. Numbers narrow the field, people and process decide, and operations have a right of veto.',
    tex: T`\text{fee} = \htmlClass{c-beta}{\text{base}} + \htmlClass{c-prem}{\text{share}\cdot\max(0,\ R - B)}`,
    legend: [['c-beta', 'for the assets managed'], ['c-prem', 'bonus: an option in the hands of the manager']],
    story: [
      ['ms-univ', '<path d="M14 8 H106 L72 34 V56 L48 48 V34 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="18" r="5" fill="var(--hero-accent)"/>', 'Universe and errors', 'Type I and Type II'],
      ['ms-quant', '<path d="M14 54 V8 M14 54 H108" stroke="currentColor" stroke-width="3"/><circle cx="40" cy="38" r="5" fill="currentColor"/><circle cx="58" cy="26" r="5" fill="currentColor"/><circle cx="84" cy="16" r="7" fill="var(--hero-accent)"/>', 'Numbers', 'Style, capture, active share'],
      ['ms-dd', '<circle cx="50" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M63 41 L84 58" stroke="currentColor" stroke-width="6"/><path d="M42 28 L48 34 L60 22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Due diligence', 'Philosophy, people, operation'],
      ['ms-terms', '<path d="M12 48 H56 L104 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 48 L104 26" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>', 'Vehicle and fee', 'Who shares what?'],
    ],
    secs: [
      ['ms-theory', 'Theory', 'Theory: what do we buy when we buy a manager?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Manager universe</b><p>Everybody who may be suitable for the task.</p></div>
<div><b>Investment due diligence</b><p>Examination of philosophy, process, people, portfolio.</p></div>
<div><b>Operational due diligence</b><p>Examination of the firm, back office, valuation, contracts.</p></div>
<div><b>Type I error</b><p>Hiring or keeping an unskilled manager.</p></div>
<div><b>Type II error</b><p>Rejecting or firing a skilled one.</p></div>
<div><b>Style analysis</b><p>What risks does the manager really take?</p></div>
<div><b>Active share</b><p>How much do the holdings differ from the benchmark?</p></div>
<div><b>High-water mark</b><p>No performance fee until the old peak is passed.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1999 the American analyst <b>Harry Markopolos</b> tried to reproduce the returns of <b>Bernard Madoff</b> from the described strategy, and could not. He wrote to the authority several times, in vain; the fraud, the largest pyramid scheme in history, collapsed only in December 2008. The signs were all there: too even returns, a tiny auditor, no independent custodian. In 2008 <b>Amit Goyal</b> and <b>Sunil Wahal</b> also showed that the managers fired by thousands of pension plans were afterwards on average no worse than the ones hired in their place. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>We do not buy past return, but a process which can be repeated. Past return is only evidence for it, weak evidence at that.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A stable process gives a stable distribution.</b> Not if the market, the team or the size changes.</p>
<p><b>2. The data are complete.</b> Universes contain self-reported and surviving managers.</p>
<p><b>3. Reported holdings are typical.</b> They may be polished before reporting (window dressing).</p>
<p><b>4. We are rational, too.</b> Committees chase returns: they hire at the top and fire at the bottom.</p>
</div>`],
      ['ms-univ', 'Universe and errors', 'The selection process, the universe, and the two errors', T`
<table class="t"><tr><th>Step</th><th>Question</th></tr>
<tr><td>Universe</td><td>who suits the task? (benchmark, style, client’s constraints)</td></tr>
<tr><td>Quantitative</td><td>what does the past say? (attribution, appraisal, capture, drawdown)</td></tr>
<tr><td>Investment due diligence</td><td>is the process good and repeatable?</td></tr>
<tr><td>Operational due diligence</td><td>is the firm safe, and are the terms fair?</td></tr></table>
<p><b>How do we classify managers?</b> By third-party categories (cheap, not always exact), returns-based or holdings-based style analysis, or experience.</p>
<viz err>
<viz err2>
<table class="t"><tr><th></th><th>Type I</th><th>Type II</th></tr>
<tr><td>What is it?</td><td>act of commission</td><td>act of omission</td></tr>
<tr><td>Visible?</td><td>yes, appears in the results</td><td>rarely</td></tr>
<tr><td>Feeling</td><td>regret, has to be explained</td><td>unnoticed opportunity cost</td></tr>
<tr><td>So</td><td colspan="2">committees usually fear Type I errors more</td></tr></table>
<p>The costs depend on how different the skilled and the unskilled are, how efficient the market is, how large the sample is, and how expensive a change is. If performance returns to the average, both errors are made by those who fire after bad years and hire after good ones.</p>`],
      ['ms-quant', 'Numbers', 'Style analysis, capture ratio, drawdown', T`
<table class="t"><tr><th></th><th>Returns-based</th><th>Holdings-based</th></tr>
<tr><td>Method</td><td>regression on style indexes</td><td>from holdings, from the bottom up</td></tr>
<tr><td>Advantage</td><td>quick, only returns are needed, comparable, not affected by window dressing</td><td>current, exact, shows every position</td></tr>
<tr><td>Disadvantage</td><td>average of the period, imprecise; stale prices distort it</td><td>much data; a snapshot, does not see trades</td></tr></table>
<p><b>Good style analysis:</b> meaningful, accurate, consistent, timely. If the result differs from what the manager says, that is where the questions begin.</p>
<viz map>
<viz cap>
<p><b>Drawdown as a stress test:</b> did the manager stick to the process? What did they learn from it? A client close to retirement feels it more than someone young. A manager far below the high-water mark may be tempted to take larger risks, or to close the fund.</p>`],
      ['ms-dd', 'Due diligence', 'Philosophy, process, people, operation', T`
<viz ineff>
<table class="t"><tr><th>Part</th><th>Questions</th></tr>
<tr><td>Philosophy</td><td>What is the source of the advantage? How large, how often, how long? How much money can it bear?</td></tr>
<tr><td>People</td><td>Experience, depth, key persons, turnover, incentives, agreements</td></tr>
<tr><td>Signal</td><td>Is the information unique, timely, interpreted differently?</td></tr>
<tr><td>Portfolio construction</td><td>Position sizes by conviction, stop-losses, hedges, liquidity</td></tr>
<tr><td>Monitoring</td><td>When do they sell? What do they do if the thesis does not come true?</td></tr></table>
<viz bias>
<h3>Operational due diligence</h3>
<viz flag>
<ul>
<li><b>Firm:</b> ownership, profitability, break-even assets, how much growth is wanted?</li>
<li><b>Process:</b> separated front and back office, checked trades and valuation, cybersecurity, business continuity.</li>
<li><b>Third parties:</b> independent administrator, custodian, auditor.</li>
<li><b>Risk management:</b> independent, with its own handbook and limits.</li>
<li><b>Law and compliance:</b> proceedings, conflicts of interest, own trades of employees.</li>
</ul>`],
      ['ms-terms', 'Vehicle and fee', 'Vehicles, liquidity, fees', T`
<viz veh>
<viz liq>
<viz fee>
<table class="t"><tr><th>Fee</th><th>What does it encourage?</th></tr>
<tr><td>percentage of assets</td><td>keeping and collecting assets; low cost and turnover; but also hugging the index</td></tr>
<tr><td>symmetric performance fee</td><td>shared loss and gain: closest to the client’s interest</td></tr>
<tr><td>bonus</td><td>more risk, since the bad side is not shared</td></tr></table>
<p><b>Protection for the client:</b> hurdle rate, high-water mark, clawback, cap. <b>Other terms:</b> lock-up, notice, gates, key person clause, most-favoured-nation clause in side letters.</p>
<deal ag>`],
      ['ms-prac', 'In practice', 'How is it done in practice? Choosing a small-company manager', T`
<ol class="steps">
<li><b>Task</b><span class="who">committee</span><p>50 million, small European companies, benchmark given, tracking risk 4 to 7%.</p></li>
<li><b>Universe</b><p>140 managers; after size, style and history: 22.</p></li>
<li><b>Numbers</b><span class="who">consultant</span><p>Rolling five-year results, capture, style stability: 8 remain.</p></li>
<li><b>Questionnaire</b><p>60 questions; 5 remain.</p></li>
<li><b>Visit</b><p>The analysts are also questioned, without the manager. Three past decisions in detail: one good, one bad, one missed.</p></li>
<li><b>Operational check</b><span class="who">separate team</span><p>One is excluded: valuation is approved by the portfolio manager.</p></li>
<li><b>Terms</b><p>0.55% + 10% above the benchmark with a high-water mark, key person clause.</p></li>
<li><b>Written thesis</b><p>Why do we hire them, and what would make us leave? Not “if it falls”.</p></li>
</ol>`],
    ],
    deals: {
      ag: { w: 740, h: 250, aria: 'Relations between client, manager and third parties', nodes: { C: { x: 110, y: 60, label: 'Client', sub: 'principal', kind: 'me', w: 130 }, M: { x: 630, y: 60, label: 'Manager', sub: 'agent', kind: 'bank', w: 130 }, K: { x: 370, y: 185, label: 'Custodian', sub: 'keeps the assets', kind: 'mkt', w: 150 } }, edges: [{ from: 'C', to: 'M', label: 'mandate, fee', color: 'c2', lane: 1 }, { from: 'M', to: 'C', label: 'decisions, reports', color: 'c3', lane: 1 }, { from: 'C', to: 'K', label: 'assets', color: 'c1' }, { from: 'M', to: 'K', label: 'orders only', color: 'c4' }], caption: 'The manager gives instructions, but does not touch the money. When the custodian was not independent, frauds could go on for decades.' },
    },
    viz: { err: vizErr, err2: vizErr2, map: vizMap, cap: vizCap, ineff: vizIneff, bias: vizBias, flag: vizFlag, veh: vizVeh, liq: vizLiq, fee: vizFee },
    qa: [
      ['Compare Type I and Type II errors in choosing managers.', 'Type I means hiring or keeping a manager without skill; Type II means rejecting or firing one with skill. The first is an act of commission, appears in the results and causes regret, so committees fear it more. The second is an opportunity cost which hardly anybody measures. Tracking fired managers makes it visible.', ['commission, omission', 'visibility', 'follow the fired']],
      ['Compare returns-based and holdings-based style analysis.', 'The returns-based one explains the fund’s return with style indexes in a regression; it is quick and needs little data, but shows only the average of the period. The holdings-based one calculates current exposures from the holdings; it is more exact, but data-intensive, and a snapshot may be distorted by window dressing and turnover.', ['regression, average', 'holdings, current', 'limits of both']],
      ['What do you look for in an investment philosophy?', 'A credible assumption about why the market is wrong. Behavioural inefficiencies come from the mistakes of others and may vanish; structural ones come from rules and last longer. It is important how often the opportunity comes, whether it covers costs, how much capital it bears, and whether the process is consistent with it.', ['source of advantage', 'frequency, size, capacity', 'consistency']],
      ['How does a bonus-type fee influence the manager?', 'The manager shares in gains but not in losses, so the fee works as a call option, whose value grows with volatility. This may encourage greater risk, especially below the threshold. A symmetric fee, a high-water mark, clawback, a cap and the manager’s own money in the fund bring interests closer.', ['call option', 'risk appetite', 'protection']],
      ['When is a separately managed account worthwhile?', 'For larger amounts, when the client has own rules, needs transparency or wants to manage tax through own title to the securities. Its disadvantages are higher operating cost, tracking risk caused by the client’s wishes, and that the client may interfere.', ['own title, rules, tax', 'cost, size', 'interference']],
    ],
    probs: [
      ['Calculate the fees (4 points)', 'Gross return 12%, benchmark 7%. Base fee 0.5%, share 15%. What is the fee and the net return if (a) bonus, (b) bonus capped at 1%? And with a gross return of 3% if (c) symmetric (at least 0)?', [
        ['(a)', T`$$0.5 + 0.15\cdot 5 = 1.25\%,\quad\text{net }10.75\%$$`],
        ['(b)', T`$$1.00\%,\quad\text{net }11.00\%$$`],
        ['(c)', T`$$0.5 + 0.15\cdot(-4) = -0.1 \to 0\%$$`]]],
      ['Error probabilities (4 points)', 'Tracking risk 6%, nine years, threshold 2%. The skilled manager’s true active return is 3%. Calculate the probabilities of both errors. (Φ(1) = 0.84, Φ(0.5) = 0.69)', [
        ['Standard error', T`$$6/\sqrt 9 = 2\%$$`],
        ['Type I', T`$$1 - \Phi(1) = 16\%$$`],
        ['Type II', T`$$\Phi((2-3)/2) = 1 - 0.69 = 31\%$$`]]],
      ['Real cost (3 points)', 'A fund with an active share of 40% costs 0.80%; an index fund costs 0.10%. How much does the active part cost?', [
        ['Passive part', T`$$0.6\cdot 0.10 = 0.06\%$$`],
        ['Active part', T`$$\frac{0.80 - 0.06}{0.40} = 1.85\%$$`],
        ['Interpretation', 'The active 40% has to beat the index by 1.85% to break even with zero.']]],
      ['Recommend keeping or firing (5 points)', 'A value manager has been 3% a year below the broad market for three years, and 0.5% above the value index. The process, the team and the size are unchanged. The committee wants to fire them. Your view, with three arguments?', [
        ['Recommendation', 'Keep.'],
        ['Argument 1', 'Against the right benchmark the manager is good: the loss comes from style.'],
        ['Argument 2', 'Process and team have not changed, so the reason for hiring still holds.'],
        ['Argument 3', 'Three years are noise; firing after bad years causes Type II errors, and change also costs.']]],
      ['Identify the signs (4 points)', 'A fund: 118 rising months out of 120; “proprietary secret strategy”; the brother of the founder is the auditor; own brokerage keeps the assets. Name three problems.', [
        ['1', 'Returns too even, impossible to derive from any strategy.'],
        ['2', 'Auditor not independent.'],
        ['3', 'No independent custodian; besides, refusal of information.']]],
    ],
    vignette: '<p><b>Case.</b> Aurelio Whitcombe advises the pension plan of a city. They are looking for a manager of global shares for 60 million. Candidate Basalt: active share 92%, tracking risk 8%, upside capture 105%, downside capture 85%. Candidate Linden: active share 35%, tracking risk 1.8%, fee 0.75%; an index fund costs 0.05%.</p><p>Basalt’s philosophy: investors overreact to profit warnings. Its three founders own the firm; two of them always vote with the third, the most senior, who speaks first. Assets have grown from 0.4 to 6 billion in three years; they buy small companies.</p><p>Offered fee: 0.4% + 20% of the return above the benchmark, without a cap or high-water mark. The committee has just fired a manager after two weak years; since then the manager has been in the best tenth. Linden’s holdings-based analysis at year-end shows large growth companies, while the returns-based one shows a value fund.</p>',
    mcq: [
      ['Linden is most probably a:', ['closet indexer', 'concentrated stock picker', 'pure index fund'], 0, 'An active share of 35% and a tracking risk of 1.8% are barely above an index, but the fee is fifteen times as high.'],
      ['The cost of Linden’s active part is about:', ['2.05%', '0.75%', '0.26%'], 0, '(0.75 − 0.65·0.05)/0.35.'],
      ['Basalt’s capture ratio:', ['1.24, convex profile', '0.81, concave profile', '1.05, neutral profile'], 0, '105/85.'],
      ['Basalt builds on an inefficiency which is:', ['behavioural', 'structural', 'regulatory'], 0, 'Overreacting to bad news is a systematic error of human judgement. A structural inefficiency would arise from rules, such as forced sales after a downgrade.'],
      ['The decisions of Basalt’s founders are endangered by:', ['authority bias', 'aversion to complexity', 'survivorship bias'], 0, 'If the most senior person speaks first and the rest follow, their opinions are no longer independent.'],
      ['The most serious question about the growth of Basalt’s assets:', ['does the strategy bear so much money?', 'is the fee too low?', 'is there enough office space?'], 0, 'Capacity in small companies.'],
      ['Benchmark 6%, Basalt’s gross return 11%. The fee:', ['1.4%', '1.0%', '2.6%'], 0, '0.4 + 0.2·5.'],
      ['The offered fee encourages primarily:', ['taking more risk', 'hugging the index', 'closing the fund'], 0, 'Bonus without shared loss.'],
      ['What would protect the plan best after a loss?', ['a high-water mark', 'a higher base fee', 'a shorter report'], 0, 'A performance fee is then only due again after the loss has been recovered. Without it the plan would pay twice for the same increase.'],
      ['The firing of the earlier manager was a:', ['Type II error', 'Type I error', 'correct decision'], 0, 'A skilled manager was wrongly dismissed. This is the failure to recognise skill, while a Type I error is hiring or keeping one without skill.'],
      ['The contradiction in Linden’s style analysis may be caused by:', ['window dressing at the end of the year', 'too low active share', 'a low fee'], 0, 'Holdings are a snapshot at year-end, returns show the whole year. If the portfolio is embellished shortly before the reporting date, the two disagree.'],
      ['An independent custodian primarily reduces:', ['the risk of fraud', 'tracking risk', 'market risk'], 0, 'If assets are held by another party, the manager can neither divert them nor invent holdings.'],
    ],
    sum: {
      formulas: [['active share', T`$\frac{1}{2}\sum|w_i - W_i|$`, ''], ['fee, symmetric', T`$b + s(R - B)$`, ''], ['fee, bonus', T`$b + s\max(0, R-B)$`, ''], ['Type I', T`$1 - \Phi\left(\frac{h}{\sigma/\sqrt n}\right)$`, 'h: threshold'], ['Type II', T`$\Phi\left(\frac{h - \mu}{\sigma/\sqrt n}\right)$`, 'μ: true skill'], ['capture ratio', 'upside / downside', 'above 1: convex']],
      mistakes: [['The best past = the best choice.', 'Often luck, and return to the average.'], ['Holdings-based analysis is always better.', 'Snapshot, can be polished.'], ['A performance fee always serves the client.', 'Without shared loss it encourages risk.'], ['Good numbers excuse poor operations.', 'Operational check has a veto.']],
      terms: [['window dressing', 'polishing the holdings before reporting'], ['closet indexer', 'index-like portfolio for an active fee'], ['hurdle rate', 'return above which there is a performance fee'], ['clawback', 'repayment of performance fee after later losses'], ['key person clause', 'right to leave if an important person goes'], ['capacity', 'amount the strategy can bear']],
      goals: [['Process, universe, Type I and II', '<a href="#ms-univ">Part 1</a>, T1, P2, P4'], ['Style analysis, capture, drawdown', '<a href="#ms-quant">Part 2</a>, T2, P3'], ['Philosophy, team, operation', '<a href="#ms-dd">Part 3</a>, T3, P5'], ['Vehicles, contracts, fees', '<a href="#ms-terms">Part 4</a>, T4–T5, P1']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3perf/evaluation">Portfolio Performance Evaluation</a>. Next: <a href="#/cfa3perf/gips">Overview of the Global Investment Performance Standards</a>.',
    },
    defs: { w: ['Weight in the fund', ''], W: ['Weight in the benchmark', ''], A: ['Active share', '0: index, 1: nothing in common.'], b: ['Base fee', ''], s: ['Share of active return', ''], R: ['Gross return', ''], B: ['Benchmark', ''], h: ['Threshold', ''], g: ['Tracking risk', ''], n: ['Years', ''], m: ['True active return', ''], F: ['Normal distribution function', ''] },
    symbols: [['w_i', 'w'], ['W_i', 'W'], ['AS', 'A'], ['b', 'b'], ['s', 's'], ['R', 'R'], ['B', 'B'], ['h', 'h'], [T`\sigma`, 'g'], [T`\sqrt n`, 'n'], [T`\mu`, 'm'], [T`\Phi`, 'F']],
    terms: [['tracking risk', 'Volatility of the difference from the benchmark.'], ['gate', 'Limit on redemptions.'], ['lock-up', 'Period without redemption.'], ['stop-losses', 'Automatic sale at a given loss.'], ['net asset value', 'Value of assets per share of the fund.'], ['side letters', 'Separate agreements with single investors.'], ['call option', 'Right to a gain without the duty of a loss.']],
  });
})();
