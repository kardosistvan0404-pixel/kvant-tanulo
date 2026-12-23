/* CAIA Level II · Risk and Risk Management · Risk Measurement, Risk Management and Risk Systems
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, normInv, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s0 = sp(n0);

  function vizAgg(root) {
    const f = frame(root, 'Returns add up, risks do not', 'Three parts of a portfolio of 100: shares 50, credit fund 30, macro fund 20. One-month VaR at 95%.');
    const a = slider(f.ctr, { label: 'Correlation of shares and credit', min: -0.2, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Correlation of macro with the others', min: -0.5, max: 0.9, step: 0.05, value: 0, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the credit fund (month)', min: 0.005, max: 0.08, step: 0.005, value: 0.025, format: p1 }, upd);
    function upd() {
      const s = [50 * 0.045, 30 * v.value, 20 * 0.03], z = 1.645, V = s.map(x => x * z), va = s.reduce((t, x) => t + x * x, 0) + 2 * a.value * s[0] * s[1] + 2 * b.value * (s[0] + s[1]) * s[2], tot = z * Math.sqrt(Math.max(0, va)), sum = V.reduce((x, y) => x + y, 0), k = 80 / sum;
      let off = 0; f.plot.innerHTML = bars(['Shares', 'Credit fund', 'Macro fund'].map((l, i) => { const o = off; off += V[i] * k; return { label: l, off: o, w: V[i] * k, color: [C1, C4, C5][i], text: n2(V[i]) }; }).concat([{ label: 'Sum', off: 0, w: 80, color: MUTED, text: n2(sum) }, { label: 'Portfolio', off: 0, w: tot * k, color: C3, text: n2(tot) }]));
      f.out.innerHTML = `<span>Diversification benefit: <b>${n2(sum - tot)}</b> = ${p0(1 - tot / sum)}</span>`;
      explain(f.calc, [
        ['Standard deviations in money:', T`${F(s[0], 2)};\ ${F(s[1], 2)};\ ${F(s[2], 2)}`],
        ['Portfolio VaR:', T`1.645\cdot\sqrt{${F(va, 2)}} = ${F(tot, 2)}`],
        ['The benefit depends on estimated correlations. In a crisis they rise: set both sliders high and see how the portfolio’s VaR approaches the sum.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'Gross, net and beta-adjusted exposure', 'Three managers with 100 each. Long and short positions of two of them.');
    const a = slider(f.ctr, { label: 'Manager A: long', min: 0, max: 250, step: 10, value: 130, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Manager A: short', min: 0, max: 250, step: 10, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Manager B: long', min: 0, max: 250, step: 10, value: 90, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Manager B: short', min: 0, max: 250, step: 10, value: 110, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Same shares: long at A, short at B', min: 0, max: 60, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const L = a.value + c.value + 95, S = b.value + d.value, x = Math.min(o.value, a.value, d.value), be = 1.2 * a.value - 0.9 * b.value + 1.0 * c.value - 1.1 * d.value + 95;
      f.plot.innerHTML = table(['', 'Long', 'Short', 'Gross', 'Net'], [['A', n0(a.value), n0(b.value), n0(a.value + b.value), s0(a.value - b.value)], ['B', n0(c.value), n0(d.value), n0(c.value + d.value), s0(c.value - d.value)], ['C (long only)', '95', '0', '95', '+95'], ['Total (300)', n0(L), n0(S), p0((L + S) / 300), p0((L - S) / 300)]], [3]);
      f.out.innerHTML = `<span>Beta-adjusted net exposure: <b>${p0(be / 300)}</b></span><span>Offsetting positions paid for twice: <b>${n0(x)}</b></span>`;
      explain(f.calc, [
        ['Gross and net:', T`\frac{${L} + ${S}}{300} = ${P((L + S) / 300, 0)};\qquad \frac{${L} - ${S}}{300} = ${P((L - S) / 300, 0)}`],
        ['Actual gross after offsetting:', T`\frac{${L + S} - 2\cdot ${x}}{300} = ${P((L + S - 2 * x) / 300, 0)}`],
        ['One manager buys what the other sells: together they hold nothing, but we pay two fees. Only someone who collects positions across all managers can see this.', null],
      ]);
    }
    upd();
  }

  const vizFreq = root => caseLab(root, 'How often?', 'Choose the frequency at which the matter normally belongs on the agenda.', [
    ['Values, returns, keyword alerts, weights against ranges.', 0, '', 'Daily, as far as prices exist.'],
    ['Gross, net and changes in exposures by sector and country.', 1, '', 'Weekly, from daily positions.'],
    ['Turnover of positions, watch list, overlapping positions, qualitative risks.', 2, '', 'Monthly.'],
    ['Telephone conference with each manager; valuations of private funds.', 3, '', 'Quarterly.'],
    ['Site visit, background check, renewal of certificates and audits.', 4, '', 'Yearly.'],
    ['Review of the investment policy statement.', 4, '', 'Yearly, or on a significant change.'],
  ], ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly']);

  function vizAlarm(root) {
    const f = frame(root, 'The exception report: where to put the threshold?', '1,000 values a day are checked. Normal deviations have a standard deviation of 1; five have a real problem.');
    const t = slider(f.ctr, { label: 'Alarm at a deviation of', min: 1, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Typical deviation of a real problem', min: 1, max: 7, step: 0.5, value: 4, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Minutes per alarm', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const fa = x => 995 * 2 * (1 - normCdf(x)), hit = x => 5 * (1 - normCdf(x - d.value)), X = linspace(1, 5, 60);
      draw(f.plot, { height: 190, x: { domain: [1, 5], label: 'Threshold', format: n1 }, y: { domain: [0, 100], label: '', format: n0 }, legend: [{ label: 'false alarms a day (up to 100)', color: C2 }, { label: 'problems found, %', color: C3 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(100, fa(x))]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, 20 * hit(x)]), color: C3, width: 3 }, { type: 'vline', value: t.value, color: MUTED, dash: true }] });
      f.out.innerHTML = `<span>False alarms: <b>${n0(fa(t.value))}</b> a day</span><span>Found: <b>${n1(hit(t.value))}</b> of 5</span><span>Work: <b>${n1((fa(t.value) + hit(t.value)) * m.value / 60)} hours</b></span>`;
      explain(f.calc, [
        ['False alarms:', T`995\cdot 2\,(1 - N(${F(t.value, 1)})) = ${F(fa(t.value), 1)}`],
        ['Found:', T`5\cdot(1 - N(${F(t.value - d.value, 1)})) = ${F(hit(t.value), 1)}`],
        ['A report that shows everything shows nothing: after two weeks nobody reads it. A good exception report has a threshold matched to the time available, and a record of what was done.', null],
      ]);
    }
    upd();
  }

  function vizDim(root) {
    const f = frame(root, 'Dimensions of risk in one number', 'Score from 1 (small) to 5 (large) for each dimension; weights chosen by the investor.');
    const N = [['Strategy', 3, 0.2], ['Liquidity', 4, 0.2], ['Leverage', 3, 0.15], ['Valuation', 4, 0.15], ['Key person', 5, 0.15], ['Operations, compliance', 2, 0.15]], S = N.map(([l, v]) => slider(f.ctr, { label: l, min: 1, max: 5, step: 1, value: v, format: n0 }, upd));
    function upd() {
      const t = S.reduce((a, s, i) => a + s.value * N[i][2], 0), hi = N.filter((x, i) => S[i].value === 5).map(x => x[0]);
      f.plot.innerHTML = bars(N.map(([l, , w], i) => ({ label: `${l} (${p0(w)})`, off: 0, w: S[i].value * 17, color: S[i].value >= 5 ? C2 : S[i].value >= 4 ? C4 : C3, text: String(S[i].value) })));
      f.out.innerHTML = `<span>Overall score: <b>${n2(t)}</b></span><span>${hi.length ? `Highest level: <b>${hi.join(', ')}</b>: must be discussed separately` : 'No dimension at the highest level'}</span>`;
      explain(f.calc, [
        ['Weighted average:', T`\small ${N.map((x, i) => F(x[2], 2) + T`\cdot ${S[i].value}`).join(' + ')} = ${F(t, 2)}`],
        ['The score is good for ranking and for noticing changes. But a five cannot be averaged away by ones: a fund whose only decision maker flies his own aeroplane has a problem that good liquidity does not solve.', null],
      ]);
    }
    upd();
  }

  function vizCyb(root) {
    const f = frame(root, 'What is protection against ransomware worth?', 'Asset manager with fee income of 60 million a year.');
    const p = slider(f.ctr, { label: 'Probability of a successful attack in a year', min: 0.01, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Days without systems', min: 1, max: 40, step: 1, value: 14, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Clients lost afterwards (share of fees)', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Risk reduction through training, tests, backups', min: 0, max: 0.95, step: 0.05, value: 0.6, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Yearly cost of the measures (million)', min: 0, max: 3, step: 0.1, value: 0.5, format: n1 }, upd);
    function upd() {
      const L = 60 * d.value / 365 + 60 * c.value * 3 + 1.5, e = p.value * L, s = e * r.value;
      f.plot.innerHTML = bars([['Damage of one attack', L, C2], ['Expected yearly damage', e, C4], ['Avoided', s, C3], ['Cost of protection', k.value, C1]].map(([l, v, q]) => ({ label: l, off: 0, w: Math.min(88, v / Math.max(L, k.value) * 88), color: q, text: n1(v) })));
      f.out.innerHTML = `<span>Net benefit: <b>${s1(s - k.value)} million a year</b></span>`;
      explain(f.calc, [
        ['Damage (outage + lost clients for three years + repair):', T`60\cdot\frac{${d.value}}{365} + 3\cdot 60\cdot ${F(c.value, 2)} + 1.5 = ${F(L, 1)}`],
        ['Avoided per year:', T`${F(p.value, 2)}\cdot ${F(L, 1)}\cdot ${F(r.value, 2)} = ${F(s, 2)}`],
        ['The largest item is usually not the outage but confidence. The estimates are rough, but they put the measures in order. Most attacks begin with an ordinary e-mail: training is among the cheapest measures.', null],
      ]);
    }
    upd();
  }

  const vizLvl = root => caseLab(root, 'Which level of the pricing matrix?', '', [
    ['A share traded in Frankfurt.', 0, '', 'Quoted price in an active market.'],
    ['An interest rate swap valued from the swap curve.', 1, '', 'Observable inputs, model price.'],
    ['A stake in an unlisted laboratory chain.', 2, '', 'Own assumptions: cash flows, multiples.'],
    ['A corporate bond for which three brokers give quotes.', 1, '', 'Observable, but no active exchange.'],
    ['An option on a share index traded on an exchange.', 0, '', 'Active market.'],
    ['Forest land in Uruguay.', 2, '', 'Appraisal.'],
  ], ['Level 1', 'Level 2', 'Level 3']);

  KT.chapter({
    id: 'caia2rm/systems', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management',
    title: 'Risk Measurement, Risk Management and Risk Systems',
    lead: 'Measuring risk is collecting data, managing it is making decisions. Between the two lies a system: who supplies what, how often, who adds it up, who gets to see it, and who may say “sell”. Boring, until a spreadsheet lacks a row or an employee opens the wrong attachment.',
    tex: T`\htmlClass{c-prem}{VaR_{total}} \le \htmlClass{c-beta}{VaR_1 + VaR_2 + VaR_3}`,
    legend: [['c-prem', 'the portfolio'], ['c-beta', 'the parts (with normal returns)']],
    story: [
      ['rs-agg', '<rect x="10" y="38" width="26" height="18" fill="currentColor"/><rect x="47" y="38" width="26" height="18" fill="currentColor"/><rect x="84" y="38" width="26" height="18" fill="currentColor"/><path d="M23 36 L60 16 L97 36 M60 36 V16" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="13" r="9" fill="var(--hero-accent)"/>', 'Aggregation', 'From position to total'],
      ['rs-freq', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 14 V32 L74 40" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Daily to yearly data', 'What, how often?'],
      ['rs-cyb', '<rect x="36" y="26" width="48" height="32" fill="currentColor"/><path d="M44 26 V18 A16 14 0 0 1 76 18 V26" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="42" r="7" fill="var(--hero-accent)"/>', 'Cyber risk', 'Data as assets'],
      ['rs-org', '<rect x="44" y="6" width="32" height="16" fill="var(--hero-accent)"/><rect x="10" y="42" width="32" height="16" fill="currentColor"/><rect x="78" y="42" width="32" height="16" fill="currentColor"/><path d="M60 22 V32 M26 42 V32 H94 V42" fill="none" stroke="currentColor" stroke-width="3"/>', 'Organisation', 'Who may say no?'],
    ],
    secs: [
      ['rs-theory', 'Theory', 'Theory: measuring is not managing', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk measurement</b><p>Collecting, calculating and reporting data on exposures.</p></div>
<div><b>Risk management</b><p>Decisions based on these: keep, hedge, reduce.</p></div>
<div><b>Aggregation</b><p>Combining risks of positions into those of the portfolio.</p></div>
<div><b>Exception report</b><p>Shows only what lies beyond a limit.</p></div>
<div><b>Pricing matrix</b><p>Table prescribing the source and method of valuation for each type of asset.</p></div>
<div><b>Exposure</b><p>Gross = long + short; net = long − short.</p></div>
<div><b>Watch list</b><p>Managers under closer observation.</p></div>
<div><b>Key person risk</b><p>Dependence on one or a few people.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>At the end of the 1980s the chairman of J.P. Morgan, Dennis Weatherstone, demanded a report of one page every day at 4:15 p.m.: how much might the bank lose in the next 24 hours, across all its trading rooms? Obtaining the number was less a question of mathematics than of organisation: for the first time all desks had to deliver positions in the same form at the same time. The “4:15 report” became the origin of value at risk as we know it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: from the top down, and back up</h3>
<p>The investment policy statement says how much risk is allowed. This is broken down into asset classes, managers and positions with their mandates. Measurement proceeds in the opposite direction: from positions up to the total. If both use the same categories, one can compare what was wanted with what is. If not, there is only a large amount of data.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Data are complete and in time.</b> For private funds they arrive with a lag of 60–90 days.</p>
<p><b>2. Correlations are known.</b> They determine the benefit of diversification, and rise in crises.</p>
<p><b>3. What matters can be counted.</b> Integrity, disputes and exhaustion do not appear in any database.</p>
<p><b>4. Somebody reads the reports.</b> And has authority to act.</p>
</div>`],
      ['rs-agg', 'Aggregation', 'Five elements and aggregation', T`
<table class="t"><tr><th>Question</th><th>Element</th><th>Content</th></tr>
<tr><td><b>Where?</b></td><td>level of positions</td><td>amount, price, currency, terms, valuation rule</td></tr>
<tr><td><b>When?</b></td><td>frequency</td><td>from daily to yearly</td></tr>
<tr><td><b>How?</b></td><td>aggregation, system</td><td>repeatable process with few errors</td></tr>
<tr><td><b>What?</b></td><td>dimensions of risk</td><td>quantitative and qualitative</td></tr>
<tr><td><b>To whom?</b></td><td>reports</td><td>as much detail as the recipient can use</td></tr></table>
<viz lvl>
<p><b>Valuation where there is no price:</b> latest statement of the fund (mostly quarterly) adjusted for payments; discounted cash flow model with fixed rules; an index adapted from listed companies between two statements. The rule is laid down in a policy, and the annual audit serves as a check.</p>
<viz agg>
<viz exp>
<table class="t"><tr><th>System</th><th>Advantage</th><th>Drawback</th></tr>
<tr><td>Spreadsheets</td><td>cheap, flexible</td><td>errors in typing and formulas, dependence on the author</td></tr>
<tr><td>Automated software</td><td>direct data feeds, controls, history</td><td>expensive, long introduction; model hidden</td></tr>
<tr><td>External provider (custodian, administrator)</td><td>independent, no own IT</td><td>less adaptable; dependence, data security</td></tr></table>
<p>Aggregated VaR alone is not enough for an investor with alternatives: options, structured products and illiquid assets have nonlinear or invisible risks. So add <b>stress tests and scenarios</b>, and several kinds of totals (by manager, sector, country, factor).</p>`],
      ['rs-freq', 'Data', 'Data from daily to yearly', T`
<viz freq>
<table class="t"><tr><th>Frequency</th><th>Quantitative</th><th>Qualitative</th></tr>
<tr><td>Daily</td><td>prices, returns, weights against ranges, exceptions</td><td>news alerts</td></tr>
<tr><td>Weekly</td><td>gross, net, changes, leverage</td><td>–</td></tr>
<tr><td>Monthly</td><td>performance against mandate, turnover, concentration, overlap, cash forecast</td><td>due diligence matrix, watch list</td></tr>
<tr><td>Quarterly</td><td>attribution, private valuations, stress tests</td><td>calls with managers; report to the committee</td></tr>
<tr><td>Yearly</td><td>audits, long-term statistics</td><td>site visits, background checks, codes of ethics, policy review</td></tr></table>
<viz alarm>
<h3>Quantitative information: seven categories</h3>
<p>Performance; risk statistics (volatility, drawdown, beta, up and down capture); allocations and balances; contribution of each part; activity (mandate, exceptions, overlaps); bond figures (duration, yield, rating); exposures of CTAs.</p>
<h3>Qualitative risks: twelve dimensions</h3>
<p>Strategy · liquidity · concentration · geography · leverage · transparency · valuation · key person · business operations · law, regulation, compliance · other · emerging risks (climate, artificial intelligence).</p>
<viz dim>
<p><b>A good call with a manager:</b> an agenda sent in advance; first assets under management and business (COO, CFO), then compliance, afterwards performance, attribution, outliers; at the end questions about the future. One person asks, another writes down, and the notes go into the file.</p>`],
      ['rs-cyb', 'Cyber risk', 'Cyber risk', T`
<p>An asset manager owns hardly anything except data: <b>methods</b> (models, research), <b>personal data</b>, <b>positions and trades</b>, <b>client contacts</b>, and <b>business plans</b>. Threats: ransomware, theft of data, false payment instructions, failure of a provider.</p>
<viz cyb>
<table class="t"><tr><th>SEC’s areas of examination</th><th>Frequent weaknesses</th><th>Good practice</th></tr>
<tr><td>governance, access rights, prevention of data loss, providers, training, incident response</td><td>policies too general; not observed; outdated software; findings of tests not remedied</td><td>inventory of data and providers; detailed instructions; regular vulnerability scans, penetration tests; patches; access by role; compulsory training; approval by senior management</td></tr></table>
<p><b>Rules:</b> in the EU the NIS directive (2016), replaced by the stricter NIS2, and for finance <b>DORA</b>, applicable since January 2025: tests, reporting of incidents, supervision of critical IT providers. In Asia each country has its own laws (Singapore, Japan, Hong Kong). Counterparties expect compliance even from those not legally obliged.</p>`],
      ['rs-org', 'Organisation', 'Who is the risk manager?', T`
<deal org>
<table class="t"><tr><th>Model</th><th>Advantage</th><th>Risk</th></tr>
<tr><td>Chief executive as risk manager</td><td>authority; suits small firms</td><td>lack of time and expertise</td></tr>
<tr><td>COO or CFO</td><td>independent of investment, close to the data</td><td>may lack market knowledge</td></tr>
<tr><td>CIO</td><td>best knowledge of the portfolio</td><td>judges their own decisions: conflict of interest</td></tr></table>
<p>Whoever fills the role needs three things: <b>knowledge</b> to understand the numbers, <b>independence</b> from those who take the risk, and <b>authority</b> to stop something. If the third is missing, we have a measurer of risk, not a manager. In larger institutions there is a chief risk officer with direct access to the board.</p>
<p>What can happen without authority: <a href="#/caia2rm/tail">Cases in Tail Risk</a>.</p>`],
      ['rs-prac', 'In practice', 'How is it done in practice? From 47 spreadsheets to one report', T`
<ol class="steps">
<li><b>Trigger</b><span class="who">university fund</span><p>A quarterly report shows 6% in one car manufacturer. Nobody knew: it was held by five managers.</p></li>
<li><b>Inventory</b><span class="who">new risk manager</span><p>38 managers, 47 spreadsheets, three definitions of “net exposure”.</p></li>
<li><b>Valuation policy</b><p>Eight pages with a pricing matrix; dispute over private funds settled: statement + cash flows + listed index.</p></li>
<li><b>Data</b><p>Custodian delivers positions daily; hedge funds monthly exposures; three refuse: decision by the committee.</p></li>
<li><b>Limits</b><p>Thirty exceptions a day at first; after adjusting, four.</p></li>
<li><b>One page</b><p>For the committee: allocation, five largest exposures, liquidity, exceptions and what was done.</p></li>
<li><b>Test</b><p>Rehearsal of a cyber attack: the backup turned out to be readable, but the list of telephone numbers was on the locked server.</p></li>
<li><b>Result</b><p>In the next crisis the first complete report is ready in four hours instead of three weeks.</p></li>
</ol>`],
    ],
    deals: {
      org: { w: 740, h: 270, aria: 'Separation of investment and risk control', nodes: { B: { x: 370, y: 65, label: 'Board', sub: 'sets the limits', kind: 'me', w: 140 }, I: { x: 110, y: 200, label: 'Investment', sub: 'CIO, managers', kind: 'mkt', w: 140 }, R: { x: 630, y: 200, label: 'Risk manager', sub: 'independent', kind: 'bank', w: 140 }, D: { x: 370, y: 200, label: 'Positions', sub: 'custodian’s data', kind: 'mkt', w: 130 } }, edges: [{ from: 'B', to: 'I', label: 'mandate', color: 'c1' }, { from: 'R', to: 'B', label: 'report', color: 'c3' }, { from: 'I', to: 'D', label: 'trades', color: 'c1' }, { from: 'D', to: 'R', label: 'data', color: 'c4' }], caption: 'The data do not come from those who are being checked, and the report does not pass through them.' },
    },
    viz: { agg: vizAgg, exp: vizExp, freq: vizFreq, alarm: vizAlarm, dim: vizDim, cyb: vizCyb, lvl: vizLvl },
    qa: [
      ['Distinguish risk measurement from risk management.', 'Measurement collects, calculates and reports data on exposures. Management uses them for decisions: accepting, limiting, hedging or closing positions, in accordance with the policy. Without authority the best measurement remains without consequence; without reliable measurement decisions are made blindly.', ['data and reports', 'decisions', 'authority']],
      ['Why can risks not simply be added up like returns?', 'The volatility or VaR of a portfolio depends on correlations. Unless these are perfect, the total is less than the sum; the difference is the diversification benefit. As correlations rise in crises, the benefit shrinks precisely when needed. In addition, derivatives have nonlinear exposures which a sum of sensitivities does not describe.', ['correlation', 'less than the sum', 'crises, nonlinearity']],
      ['What is an exception report, and what makes a good one?', 'It filters out the values that breach a limit or deviate strongly, so that attention is given to what matters. Good thresholds balance false alarms against missed problems; each exception has a person responsible, a deadline and a record; recurring exceptions lead to a review of the limit or the position.', ['filter', 'threshold', 'responsibility, record']],
      ['Compare three possible holders of the role of risk manager.', 'The chief executive has authority but often little time; suitable for small firms. The COO or CFO is independent of investment and close to the data, but may lack market expertise. The CIO knows the portfolio best, but supervises their own decisions. Larger institutions appoint an independent chief risk officer reporting to the board.', ['CEO', 'COO/CFO', 'CIO: conflict']],
      ['Which cyber risks threaten an asset manager, and which measures are most important?', 'Ransomware, theft of client data and strategies, false payment instructions, failure of providers. Measures: inventory of data and providers, access rights by role, updates, tested backups, penetration tests with follow-up, compulsory training, a response plan, and responsibility of senior management.', ['threats', 'access, updates, backups', 'training, management']],
    ],
    probs: [
      ['Aggregation (3 points)', 'Two parts: VaR 6 and 8 million; correlation 0.3. VaR of the total? With correlation of 0.9?', [
        ['0.3', T`$$\sqrt{36 + 64 + 2\cdot 0.3\cdot 48} = \sqrt{128.8} = 11.35$$`],
        ['0.9', T`$$\sqrt{100 + 86.4} = 13.65$$`],
        ['Benefit', '2.65, falling to 0.35 million.']]],
      ['Exposures (3 points)', 'Two managers with 50 million each. X: long 70, short 30; Y: long 40, short 45. X is long 12 of a share that Y is short. Gross, net exposure and overlap?', [
        ['Gross', T`$$\frac{70 + 30 + 40 + 45}{100} = 185\%$$`],
        ['Net', T`$$\frac{110 - 75}{100} = 35\%$$`],
        ['Overlap', '12 million cancel out: actual gross 161%.']]],
      ['Exception report (2 points)', '600 values are examined daily with a threshold of 2.5 standard deviations (normal: 1.24% beyond it). False alarms a day? With 3 (0.27%)?', [
        ['2.5', T`$$600\cdot 1.24\% = 7.4$$`],
        ['3', T`$$600\cdot 0.27\% = 1.6$$`],
        ['Meaning', 'Fewer alarms, but smaller problems remain hidden.']]],
      ['Cyber risk (3 points)', 'Yearly probability of an attack 15%, damage 8 million. Package A costs 0.3 million and halves the probability; package B costs 0.8 million and reduces it by 80%. Which is better by expected value?', [
        ['Without', T`$$0.15\cdot 8 = 1.2$$`],
        ['A', T`$$0.6 - 0.3 = +0.3$$`],
        ['B', T`$$0.96 - 0.8 = +0.16$$`],
        ['Remark', 'A by expected value; whoever could not survive a loss of 8 million may nevertheless choose B.']]],
      ['Recommend (3 points)', 'At a family office the CIO also signs risk reports; data come monthly from the managers themselves; no limits exist. Three recommendations.', [
        ['Separation', 'Risk control by the COO or an external provider, reporting to the family council.'],
        ['Data', 'Positions from custodians and administrators, not only from managers.'],
        ['Limits', 'Ranges, concentration, liquidity in the policy; exception report with follow-up.']]],
    ],
    vignette: '<p><b>Case.</b> The Marchmont Pension Trust (4 billion) employs 26 external managers. Risk reports are compiled by the CIO’s assistant in a spreadsheet, from the managers’ monthly e-mails. The one-month VaR of listed assets is 90 million, that of alternatives 60 million; the report shows the sum, 150 million, “to be on the safe side”. The correlation between the two is estimated at 0.4.</p><p>Consultant Sable Winthrop also finds: private funds are valued with statements up to five months old; the last penetration test revealed 14 severe weaknesses, 11 of which still exist after a year; and 900 alarms arrive each month, nobody records what happens to them.</p>',
    mcq: [
      ['VaR of the total at a correlation of 0.4 (normal returns):', ['about 127 million', '150 million', '108 million', '75 million'], 0, '√(8,100 + 3,600 + 2 · 0.4 · 5,400).'],
      ['Diversification benefit:', ['about 23 million', '0', '60 million', '42 million'], 0, '√(90² + 60² + 2 · 0.4 · 90 · 60) = 127. The sum of 150 overstates the risk by about 23 million.'],
      ['The greatest organisational problem:', ['the report is produced in the area it should control', '26 managers are too many', 'a spreadsheet is used', 'the report is monthly'], 0, 'The assistant depends on the CIO whose decisions are to be examined. Errors would hardly be reported against him or her.'],
      ['The better source of positions:', ['custodian and administrator', 'marketing documents', 'the managers’ e-mails', 'the press'], 0, 'They hold and count the assets independently. Managers might conceal or forget something.'],
      ['A private fund’s value between two statements is best estimated by:', ['last statement + cash flows + movement of comparable listed companies', 'purchase price', 'zero', 'the highest value so far'], 0, 'This way both what has been paid and what the market has done in the meantime are included.'],
      ['Assets valued on the basis of one’s own assumptions belong to:', ['Level 3', 'Level 1', 'Level 2', 'no level'], 0, 'Level 1 are quoted prices, Level 2 observable inputs. Level 3 relies on models and estimates.'],
      ['The fault in dealing with the penetration test:', ['findings were not remedied', 'the test was carried out', 'too few weaknesses were found', 'it was external'], 0, 'A test only helps if the holes are closed. 11 out of 14 have been open for a year.'],
      ['With 900 alarms the first step should be:', ['adjusting thresholds and assigning responsibility', 'switching alarms off', 'doubling the number of values', 'reporting all to the board'], 0, 'Whoever is warned constantly stops listening. Fewer, meaningful warnings with a named person are better.'],
      ['Gross exposure of 180% and net exposure of 20% imply:', ['long 100%, short 80%', 'long 90%, short 90%', 'long 180%, short 20%', 'long 160%, short 20%'], 0, '(180 + 20) / 2 and (180 − 20) / 2.'],
      ['Site visits to managers are typically due:', ['yearly', 'daily', 'weekly', 'every ten years'], 0, 'A year is long enough for something to change and short enough to notice it. Special occasions require additional visits.'],
      ['Key person risk can be reduced by:', ['redemption rights if the person leaves', 'higher leverage', 'a longer lock-up', 'less transparency'], 0, 'Then investors can decide anew if the reason for their investment has gone.'],
      ['A risk manager without authority is:', ['a measurer of risk only', 'the ideal of independence', 'required by law', 'the same as a CIO'], 0, 'Whoever can neither object nor stop something can only report the loss afterwards.'],
    ],
    sum: {
      formulas: [['total VaR (two parts)', T`$\sqrt{V_1^2+V_2^2+2\rho V_1V_2}$`, 'normal returns, zero mean'], ['gross', '(long + short) / equity', ''], ['net', '(long − short) / equity', ''], ['expected damage', 'probability · damage', '']],
      mistakes: [['More data = more control.', 'Only with filtering and responsibility.'], ['Adding VaR is prudent and correct.', 'It ignores diversification and conceals changes.'], ['Average score 2.4, so all right.', 'A single five may decide.'], ['Cyber security is a matter for IT.', 'It is a matter for management.']],
      terms: [['ODD', 'operational due diligence'], ['penetration test', 'commissioned attempt to break in'], ['ransomware', 'program that locks data for ransom'], ['DORA', 'EU regulation on digital resilience in finance'], ['up/down capture', 'share of the market’s rises and falls followed'], ['CRO', 'chief risk officer']],
      goals: [['Aggregation', '<a href="#rs-agg">Part 1</a>, T1–T2, P1–P2'], ['Daily to yearly data', '<a href="#rs-freq">Part 2</a>, T3, P3'], ['Cyber risk', '<a href="#rs-cyb">Part 3</a>, T5, P4'], ['Organisation', '<a href="#rs-org">Part 4</a>, T4, P5']],
      note: 'NIS2 and DORA are newer than the 4th edition of the textbook. Previous: <a href="#/caia2rm/hedging">Hedging, Rebalancing and Monitoring</a>. Next: <a href="#/caia2rm/pepf">Private Equity Portfolio Design</a>.',
    },
    defs: { V: ['Value at risk of the total', ''], V1: ['Value at risk of the first part', ''], V2: ['Value at risk of the second part', ''], V3: ['Value at risk of the third part', ''], rho: ['Correlation', ''] },
    symbols: [['VaR_{total}', 'V'], ['VaR_1', 'V1'], ['VaR_2', 'V2'], ['VaR_3', 'V3'], [T`\rho`, 'rho'], ['V_1', 'V1'], ['V_2', 'V2'], ['V_1^2', 'V1'], ['V_2^2', 'V2']],
    terms: [['custodian', 'Institution holding the securities.'], ['administrator', 'Firm that keeps a fund’s books and calculates its value.'], ['penetration tests', 'Commissioned attempts to break into one’s own systems.'], ['patches', 'Updates closing weaknesses in software.'], ['mandate', 'Written assignment to a manager with limits.'], ['drawdown', 'Fall from the last peak.'], ['stress tests', 'Calculation of losses in assumed extreme situations.']],
  });
})();
