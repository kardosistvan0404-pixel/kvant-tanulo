/* FRM Part I · Foundations of Risk Management · The Governance of Risk Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizOpt(root) {
    const f = frame(root, 'Options in the manager’s pocket', 'Share price today 100. The chief executive holds options with a strike of 100 and may choose the project.');
    const s = slider(f.ctr, { label: 'Safe project: price moves by', min: 0, max: 20, step: 1, value: 5, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risky project: price moves by', min: 20, max: 90, step: 5, value: 50, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Average loss of the risky project', min: 0, max: 20, step: 1, value: 6, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Options (million)', min: 0.1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const A = 0.5 * s.value, up = 100 - m.value + r.value, dn = 100 - m.value - r.value, B = 0.5 * Math.max(0, up - 100), X = linspace(0, 200, 40);
      draw(f.plot, { height: 200, x: { domain: [0, 200], label: 'Share price in three years', format: n0 }, y: { domain: [-5, 105], label: 'Per option', format: n0 }, legend: [{ label: 'option', color: C1 }, { label: 'safe project', color: C4 }, { label: 'risky project', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, Math.max(0, x - 100)]), color: C1, width: 3 }, { type: 'points', data: [[100 + s.value, s.value], [100 - s.value, 0]], color: C4, r: 7 }, { type: 'points', data: [[Math.max(0, up), Math.max(0, up - 100)], [Math.max(0, dn), 0]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Shareholders: safe <b>0</b>, risky <b>${s0(-m.value)}</b> per share</span><span>Executive: safe <b>${n1(A * n.value)}</b>, risky <b>${n1(B * n.value)}</b> million</span>`;
      explain(f.calc, [
        ['Safe project, value of an option on average:', T`\tfrac12\cdot ${s.value} + \tfrac12\cdot 0 = ${F(A, 1)}`],
        ['Risky project:', T`\tfrac12\cdot\max(0,\ ${F(up, 0)} - 100) + \tfrac12\cdot 0 = ${F(B, 1)}`],
        ['The risky project costs the shareholders money, yet the executive prefers it: an option participates in success only. Long holding periods, actual shares and clawback reduce this incentive.', null],
      ]);
    }
    upd();
  }

  function vizStack(root) {
    const f = frame(root, 'Layers of the Basel III capital requirement', 'Common equity Tier 1 (CET1) in percent of risk-weighted assets.');
    const a = slider(f.ctr, { label: 'CET1 ratio of the bank', min: 0.04, max: 0.18, step: 0.0025, value: 0.0975, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Countercyclical buffer', min: 0, max: 0.025, step: 0.005, value: 0.01, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Surcharge for global systemic importance', min: 0, max: 0.035, step: 0.005, value: 0.015, format: p1 }, upd);
    function upd() {
      const buf = 0.025 + c.value + g.value, tot = 0.045 + buf, q = (a.value - 0.045) / buf, pay = q < 0 ? 0 : q < 0.25 ? 0 : q < 0.5 ? 0.2 : q < 0.75 ? 0.4 : q < 1 ? 0.6 : 1, m = Math.max(tot, a.value);
      f.plot.innerHTML = bars([{ label: 'Minimum', off: 0, w: 4.5 / m, color: C2, text: '4.5%' }, { label: 'Conservation buffer', off: 4.5 / m, w: 2.5 / m, color: C4, text: '2.5%' }, { label: 'Countercyclical', off: 7 / m, w: 100 * c.value / m, color: C5, text: p1(c.value) }, { label: 'Systemic surcharge', off: (7 + 100 * c.value) / m, w: 100 * g.value / m, color: C3, text: p1(g.value) }, { label: 'The bank has', w: 100 * a.value / m, color: C1, text: p2(a.value) }]);
      f.out.innerHTML = `<span>Required including buffers: <b>${p1(tot)}</b></span><span>${q < 0 ? '<b>Minimum breached</b>' : q >= 1 ? 'All buffers full: free to distribute' : `In the buffer: at most <b>${p0(pay)}</b> of earnings may be distributed`}</span>`;
      explain(f.calc, [
        ['Sum:', T`4.5\% + 2.5\% + ${P(c.value, 1)} + ${P(g.value, 1)} = ${P(tot, 1)}`],
        ['Part of the buffer that is filled:', T`\frac{${P(a.value, 2)} - 4.5\%}{${P(buf, 1)}} = ${P(q, 0)}`],
        ['A buffer may be used, unlike the minimum. The price: the less of it is left, the smaller the share of earnings available for dividends and bonuses (0%, 20%, 40% or 60%, depending on the quarter of the buffer reached). Thus losses hit owners and employees first, before the bank has to cut lending.', null],
      ]);
    }
    upd();
  }

  function vizCcar(root) {
    const f = frame(root, 'Capital under stress over nine quarters', 'Risk-weighted assets of 500 billion. Supervisors ask: does the ratio remain above 4.5% in every quarter?');
    const s = slider(f.ctr, { label: 'CET1 ratio at the start', min: 0.06, max: 0.16, step: 0.005, value: 0.115, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Total losses in the scenario (billion)', min: 0, max: 80, step: 2, value: 46, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Earnings before losses per quarter (billion)', min: 0, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Dividends and buybacks per quarter (billion)', min: 0, max: 4, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const w = [0.06, 0.12, 0.18, 0.2, 0.16, 0.12, 0.08, 0.05, 0.03], C = [500 * s.value]; w.forEach(x => C.push(C[C.length - 1] + e.value - d.value - x * l.value)); const R = C.map(x => x / 500), mn = Math.min(...R), q = R.indexOf(mn);
      draw(f.plot, { height: 210, x: { domain: [0, 9], label: 'Quarter', format: n0 }, y: { domain: [Math.min(0, mn - 0.005), Math.max(...R) + 0.015], label: 'CET1 ratio', format: p0 }, series: [{ type: 'line', data: R.map((y, i) => [i, y]), color: C1, width: 3 }, { type: 'points', data: [[q, mn]], color: C2, r: 7 }, { type: 'hline', value: 0.045, color: C2 }] });
      f.out.innerHTML = `<span>Lowest ratio: <b>${p1(mn)}</b> in quarter ${q}</span><span>${mn < 0.045 ? '<b>Fails:</b> raise capital or cancel distributions' : 'Passes'}</span>`;
      explain(f.calc, [
        ['Capital at the start:', T`500\cdot ${P(s.value, 1)} = ${F(500 * s.value, 1)}`],
        [`Up to the low in quarter ${q}:`, T`${F(500 * s.value, 1)} + ${q}\cdot(${F(e.value, 2)} - ${F(d.value, 2)}) - ${F(w.slice(0, q).reduce((u, x) => u + x, 0) * l.value, 1)} = ${F(500 * mn, 1)}`],
        ['The essential point is not only the final result but the lowest point on the way. A capital plan contains dividends, buybacks and acquisitions; that is why the test links risk management with strategy.', null],
      ]);
    }
    upd();
  }

  function vizLimit(root) {
    const f = frame(root, 'How high should a limit be?', 'Daily exposure of a desk fluctuates around its usual level. 250 trading days.');
    const u = slider(f.ctr, { label: 'Usual use of the limit', min: 0.4, max: 0.95, step: 0.05, value: 0.65, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Fluctuation from day to day (% of the limit)', min: 0.02, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Early warning at', min: 0.7, max: 1, step: 0.05, value: 0.85, format: p0 }, upd);
    function upd() {
      const R = rng(17); let z = 0; const Y = Array.from({ length: 250 }, (_, i) => { z = 0.8 * z + 0.6 * normal(R); return [i + 1, Math.max(0, u.value + v.value * z)]; }), nw = Y.filter(y => y[1] > w.value && y[1] <= 1).length, nb = Y.filter(y => y[1] > 1).length;
      draw(f.plot, { height: 210, x: { domain: [1, 250], label: 'Day', format: n0 }, y: { domain: [0, Math.max(1.1, ...Y.map(y => y[1])) * 1.03], label: 'Use of the limit', format: p0 }, legend: [{ label: 'limit', color: C2 }, { label: 'early warning', color: C4 }], series: [{ type: 'line', data: Y, color: C1, width: 1.8 }, { type: 'hline', value: 1, color: C2 }, { type: 'hline', value: w.value, color: C4 }] });
      f.out.innerHTML = `<span>Days with a warning: <b>${nw}</b></span><span>Breaches: <b>${nb}</b></span>`;
      explain(f.calc, [
        ['Probability of a breach on any day (normal approximation):', T`1 - N\left(\frac{1 - ${F(u.value, 2)}}{${F(v.value, 2)}}\right) = ${P(1 - normCdf((1 - u.value) / v.value), 2)}`],
        ['A limit that is never approached does not steer anything; one that is breached weekly is no longer taken seriously. A rule of thumb is that normal business uses clearly less than the whole limit and peaks come to about 75 to 85%.', null],
      ]);
    }
    upd();
  }

  function vizMark(root) {
    const f = frame(root, 'Who sets the price?', 'A desk values an illiquid position itself. Independent price verification compares.');
    const q = slider(f.ctr, { label: 'Position (million)', min: 50, max: 1000, step: 50, value: 400, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Price according to the desk', min: 80, max: 105, step: 0.5, value: 98, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Average of external quotes', min: 60, max: 105, step: 0.5, value: 93, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Half of the bid–ask spread', min: 0, max: 5, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const g = q.value * (a.value - b.value) / 100, r = q.value * s.value / 100, bo = Math.max(0, 0.08 * (g + r));
      f.plot.innerHTML = table(['', 'Price', 'Value (million)'], [['Desk', n1(a.value), n1(q.value * a.value / 100)], ['External average', n1(b.value), n1(q.value * b.value / 100)], ['Realisable (bid)', n1(b.value - s.value), n1(q.value * (b.value - s.value) / 100)]], [2]);
      f.out.innerHTML = `<span>Adjustment to external quotes: <b>${s1(-g)}</b></span><span>Reserve for closing out: <b>${s1(-r)}</b></span><span>Bonus (8%) that would have been paid on air: <b>${n1(bo)}</b> million</span>`;
      explain(f.calc, [
        ['Difference:', T`${q.value}\cdot\frac{${F(a.value, 1)} - ${F(b.value, 1)}}{100} = ${F(g, 1)}`],
        ['Reserve:', T`${q.value}\cdot\frac{${F(s.value, 2)}}{100} = ${F(r, 1)}`],
        ['Profit and loss, limits, VaR and bonus are all built on the price. That is why it must come from people whose pay does not depend on it.', null],
      ]);
    }
    upd();
  }

  function vizRas(root) {
    const f = frame(root, 'A risk appetite statement as a dashboard', 'Set the present values of four key figures; appetite and tolerance are given.');
    const D = [['CET1 ratio', 0.13, 0.115, 0.08, 0.18, 0.122, 0.002, p1, 1], ['Loss in a severe stress (% of capital)', 0.2, 0.28, 0, 0.5, 0.23, 0.01, p0, 0], ['Liquidity coverage ratio', 1.3, 1.1, 0.8, 2, 1.42, 0.02, p0, 1], ['Largest borrower (% of capital)', 0.1, 0.15, 0, 0.3, 0.16, 0.01, p0, 0]];
    const S = D.map(d => slider(f.ctr, { label: d[0], min: d[3], max: d[4], step: d[6], value: d[5], format: d[7] }, upd));
    function upd() {
      const st = D.map((d, i) => { const x = S[i].value; return d[8] ? (x >= d[1] ? 0 : x >= d[2] ? 1 : 2) : (x <= d[1] ? 0 : x <= d[2] ? 1 : 2); });
      f.plot.innerHTML = table(['Key figure', 'Appetite', 'Tolerance', 'Now', 'State'], D.map((d, i) => [d[0], `${d[8] ? '≥' : '≤'} ${d[7](d[1])}`, `${d[8] ? '≥' : '≤'} ${d[7](d[2])}`, d[7](S[i].value), ['green', 'amber', 'red'][st[i]]]), st.map((x, i) => x === 2 ? i : -1).filter(i => i >= 0));
      const r = st.filter(x => x === 2).length, a = st.filter(x => x === 1).length;
      f.out.innerHTML = `<span>Red: <b>${r}</b>, amber: <b>${a}</b></span><span>${r ? 'To the board immediately, with a plan and a date' : a ? 'To the senior risk committee: explain the trend' : 'Routine report'}</span>`;
      explain(f.calc, [
        ['Appetite is the desired range, tolerance the permitted deviation. Between them there is time to steer; beyond tolerance there is an obligation to act.', null],
        ['The capital ratio and liquidity ratio must not fall below their thresholds; stress loss and concentration must not exceed theirs.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'Whose task is it?', 'Assign each task to the right body.', [
    ['Approve the risk appetite statement every year.', 0, 'Part 2', ''],
    ['Approve a temporary limit excess within delegated authority.', 1, 'Part 2', ''],
    ['Bear the losses and gains of a loan and own its risk.', 2, 'Part 2', 'First line.'],
    ['Verify independently that the risk function follows its own rules.', 3, 'Part 2', 'Third line, reports to the audit committee.'],
    ['Produce the daily report on limit breaches.', 1, 'Part 3', ''],
    ['Decide whether a large acquisition fits the strategy and appetite.', 0, 'Part 2', ''],
    ['Report a planned excess in advance.', 2, 'Part 3', ''],
    ['Assess the reliability of the models and data used in risk reports.', 3, 'Part 2', 'Validation belongs to the risk function; audit examines whether it works.'],
  ], ['Board and its committees', 'Chief risk officer', 'Business unit', 'Internal audit']);

  const vizReg = root => caseLab(root, 'Which reform is this?', 'Match the rule with its source.', [
    ['Banks may not trade for their own account and may hardly own hedge funds.', 0, 'Part 1', 'Volcker rule.'],
    ['A liquidity coverage ratio and a net stable funding ratio.', 1, 'Part 1', ''],
    ['A bank must submit a living will for its own orderly resolution.', 0, 'Part 1', ''],
    ['Supervisors examine every year whether the business model is sustainable, and the bank supplies ICAAP and ILAAP.', 2, 'Part 1', ''],
    ['Countercyclical capital buffer of up to 2.5%.', 1, 'Part 1', ''],
    ['A new authority to protect consumers of financial products in the United States.', 0, 'Part 1', ''],
    ['Bonuses should be deferred and recoverable.', 3, 'Part 4', 'Principles of the Financial Stability Board, backed by the G20.'],
  ], ['Dodd–Frank Act', 'Basel III', 'European supervisory review', 'G20 and FSB']);

  KT.chapter({
    id: 'frm1fd/governance', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 3',
    title: 'The Governance of Risk Management',
    lead: 'In 2008 many failed banks had excellent risk models and a risk department. What they lacked was somebody who could say no and be heard. Governance answers a simple question: who may take which risk, who watches, and what happens when the watcher warns?',
    tex: T`\htmlClass{c-beta}{\text{profile}} \lt \text{appetite} \lt \htmlClass{c-prem}{\text{capacity}}`,
    legend: [['c-beta', 'what we bear today'], ['c-prem', 'what we could just survive']],
    story: [
      ['go-reg', '<path d="M14 52 H106 M20 48 V26 M42 48 V26 M78 48 V26 M100 48 V26 M12 24 L60 6 L108 24 Z" fill="none" stroke="currentColor" stroke-width="4"/><rect x="52" y="30" width="16" height="18" fill="var(--hero-accent)"/>', 'After the crisis', 'Basel III, Dodd–Frank, SREP'],
      ['go-board', '<rect x="42" y="6" width="36" height="14" rx="3" fill="var(--hero-accent)"/><path d="M60 20 V30 M24 42 V30 H96 V42 M60 30 V42" stroke="currentColor" stroke-width="3" fill="none"/><rect x="8" y="42" width="32" height="14" rx="3" fill="currentColor"/><rect x="44" y="42" width="32" height="14" rx="3" fill="currentColor"/><rect x="80" y="42" width="32" height="14" rx="3" fill="currentColor"/>', 'Board and committees', 'Who decides, who watches?'],
      ['go-lim', '<path d="M8 16 H112" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 48 L28 36 L44 44 L62 26 L80 34 L96 22 L112 30" fill="none" stroke="currentColor" stroke-width="4"/>', 'Appetite and limits', 'From sentence to number'],
      ['go-inc', '<circle cx="38" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 20 V44 M31 26 H45 M31 38 H45" stroke="currentColor" stroke-width="3"/><path d="M66 32 H104 M92 20 L106 32 L92 44" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Incentives and audit', 'Paid for what?'],
    ],
    secs: [
      ['go-theory', '0. Theory', 'Who may say no?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Governance</b><p>The rules by which a firm is directed and controlled.</p></div>
<div><b>Board of directors</b><p>Elected by the owners; appoints and supervises management.</p></div>
<div><b>Agency problem</b><p>Those who act for others also pursue their own interests.</p></div>
<div><b>Chief risk officer (CRO)</b><p>Head of the independent risk function.</p></div>
<div><b>Limit</b><p>Highest permitted exposure for a unit.</p></div>
<div><b>CET1</b><p>Common equity Tier 1: ordinary shares and retained earnings, the best form of bank capital.</p></div>
<div><b>Risk-weighted assets</b><p>Assets multiplied by weights that reflect their risk.</p></div>
<div><b>Systemic risk</b><p>Risk that the failure of one institution brings down the system.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1776 Adam Smith already doubted that directors of a company would guard “other people’s money” with the same vigilance as their own. Berle and Means described in 1932 how the owners of large firms had lost control to managers. Enron (2001) led to stricter rules on audits, the crisis of 2007 to 2009 to stricter rules on risks: the first wave asked “are the figures true?”, the second “do you know what you are doing?”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three lines, one appetite</h3>
<deal gl>
<p>The board says how much risk is desired. Management translates it into limits. The business bears the risks within them. The risk function measures independently, audit examines whether all this really works. Each line may report to the board <b>without permission</b> of the line it supervises.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The board understands the business.</b> Otherwise it approves everything that is presented with enough confidence.</p>
<p><b>2. The risk function is independent.</b> If the business determines its budget and bonuses, its “no” will be rare.</p>
<p><b>3. Bad news travels upwards.</b> Where messengers are punished, reports become green shortly before the catastrophe.</p>
<p><b>4. Pay supports the rules.</b> When a rule and a bonus contradict each other, the bonus usually wins.</p>
</div>`],
      ['go-reg', '1. After the crisis', 'Basel III, Dodd–Frank and European supervision', T`
<table class="t"><thead><tr><th>Weakness revealed</th><th>Answer</th></tr></thead><tbody>
<tr><td>too little capital of poor quality</td><td><b>Basel III:</b> 4.5% CET1 minimum plus buffers; only shares and retained earnings count fully</td></tr>
<tr><td>long-term assets financed overnight</td><td>liquidity coverage ratio (30 days), net stable funding ratio (one year)</td></tr>
<tr><td>models underestimated risks</td><td>leverage ratio, which ignores risk weights; new rules for the trading book</td></tr>
<tr><td>banks too big to fail</td><td>systemic surcharge, total loss-absorbing capacity (TLAC), living wills</td></tr>
<tr><td>chains of over-the-counter derivatives</td><td>central clearing, margins, reporting</td></tr>
<tr><td>cycle amplified</td><td>countercyclical buffer</td></tr>
</tbody></table>
<viz vizStack>
<h3>United States: Dodd–Frank Act (2010)</h3>
<ul>
<li>stricter supervision of systemically important institutions by the Federal Reserve; the threshold of total assets was raised in 2018 from 50 to 250 billion US dollars;</li>
<li>orderly liquidation instead of a bail-out, and resolution plans;</li>
<li>transparency and clearing for derivatives, protection of consumers, Volcker rule against proprietary trading;</li>
<li>annual stress tests, including the capital plan.</li>
</ul>
<viz vizCcar>
<h3>Europe: SREP</h3>
<p>The supervisory review and evaluation process looks ahead: is the business model sustainable? Are governance, capital (ICAAP) and liquidity (ILAAP) sufficient? In addition the European Banking Authority carries out stress tests with a common scenario; unlike the American version they assume a static balance sheet.</p>
<viz vizReg>`],
      ['go-board', '2. Board and committees', 'Who decides, who watches?', T`
<table class="t"><thead><tr><th>Body</th><th>Task</th><th>Must be</th></tr></thead><tbody>
<tr><td><b>Board</b></td><td>strategy, risk appetite, appointment and dismissal of management, supervision</td><td>mostly independent; chair separated from chief executive</td></tr>
<tr><td><b>Risk committee</b></td><td>prepares appetite, reviews all material risks and important limits</td><td>expert; meets the CRO also without management</td></tr>
<tr><td><b>Audit committee</b></td><td>truth of the figures, compliance, quality of control systems and of the audit itself</td><td>financially literate, independent, persistent</td></tr>
<tr><td><b>Remuneration committee</b></td><td>pay that fits risk and time horizon</td><td>independent of management</td></tr>
<tr><td><b>Senior risk committee</b></td><td>management level: breaks appetite down into limits</td><td>chief executive, CFO, CRO, treasurer, compliance, business heads</td></tr>
<tr><td><b>CRO</b></td><td>measures, monitors, may demand reductions, link to the board</td><td>equal in rank to the business heads</td></tr>
</tbody></table>
<viz vizWho>
<p>A <b>risk advisory director</b> is an independent expert who helps the board ask the right questions: accounting policies, risk methods, comparison with competitors. The danger that directors nod through what they do not understand is thereby reduced.</p>
<h3>A lesson: MF Global (2011)</h3>
<p>A broker wanted to become an investment bank. A dominant chief executive, who was also chairman, built up a position of several billion in European government bonds, financed by repurchase agreements until maturity. The chief risk officer who warned lost influence and left. When lenders demanded more margin, liquidity was exhausted within days, and customers’ money was used that should never have been touched. The trade itself did not default: governance did.</p>`],
      ['go-lim', '3. Appetite and limits', 'From sentence to number', T`
<viz vizRas>
<p>A useful risk appetite statement is linked with strategy, capital and pay; covers risks that are difficult to measure too; contains figures that can be broken down to units; and names consequences.</p>
<table class="t"><thead><tr><th></th><th>Tier 1 limits</th><th>Tier 2 limits</th></tr></thead><tbody>
<tr><td>Scope</td><td>essential: overall limit per asset class, stress loss, cumulative loss</td><td>finer: by rating, industry, maturity, region</td></tr>
<tr><td>Breach</td><td>correct at once</td><td>within a few days</td></tr>
<tr><td>Approval of exceptions</td><td>senior risk committee or board</td><td>CRO or business risk committee</td></tr>
</tbody></table>
<viz vizLimit>
<h3>Monitoring needs independent data</h3>
<viz vizMark>
<p>Best practice: positions and prices come from systems that the desk cannot alter; daily profit is explained by market movements; what remains unexplained is examined; and every breach is in the daily report, with no exceptions, not even for the chief executive.</p>`],
      ['go-inc', '4. Incentives and audit', 'Paid for what?', T`
<viz vizOpt>
<table class="t"><thead><tr><th>Instrument</th><th>Effect</th></tr></thead><tbody>
<tr><td>Deferral over several years</td><td>risks have time to become visible</td></tr>
<tr><td>Clawback</td><td>money already paid is reclaimed</td></tr>
<tr><td>Payment in shares or in bonds that absorb losses</td><td>shares the owners’ or even the creditors’ view</td></tr>
<tr><td>Risk-adjusted measure (RAROC, economic profit)</td><td>rewards profit after the cost of capital</td></tr>
<tr><td>No guaranteed bonus for several years</td><td>no payment without performance</td></tr>
<tr><td>Independent pay for risk and audit</td><td>the controller does not earn from the controlled business</td></tr>
</tbody></table>
<h3>How the units work together</h3>
<p>Trading takes positions; operations confirm and settle; finance determines profit and values; risk measures and proposes limits; treasury provides liquidity; all supply data to one another. The most dangerous places are the interfaces: an unconfirmed transaction, a price without a source.</p>
<h3>Internal audit</h3>
<p>Audit does not manage risks, but examines whether risk management is reliable: completeness of positions, reliability of data and models, documentation, compliance with limits, quality of reports to the board, independence of the risk function. It must not examine anything it has designed itself.</p>`],
      ['go-prac', 'In practice', 'A day with a limit breach', T`
<ol class="steps">
<li><b>7:00: Report</b><span class="who">risk control</span><p>Overnight a market movement has pushed the interest rate desk to 104% of its VaR limit.</p></li>
<li><b>7:30: Check</b><span class="who">risk control</span><p>Data error or genuine? Prices and positions are compared with the back office.</p></li>
<li><b>8:00: Conversation</b><span class="who">desk, risk</span><p>Passive breach (the market moved) or active (somebody bought)?</p></li>
<li><b>8:30: Daily risk meeting</b><span class="who">CRO</span><p>The breach is on the list, whoever is responsible for it.</p></li>
<li><b>9:00: Proposal</b><span class="who">desk</span><p>Reduce at once, or apply for a temporary increase with reason, amount and end date.</p></li>
<li><b>10:00: Decision</b><span class="who">CRO, or senior risk committee</span><p>Costs of reduction against risk. In writing.</p></li>
<li><b>Evening: Follow-up</b><span class="who">risk control</span><p>Has the position been reduced? Stress test of the remaining part.</p></li>
<li><b>End of quarter: Pattern</b><span class="who">risk committee, audit</span><p>Third breach of the same desk: limit too low, or discipline too weak?</p></li>
</ol>`],
    ],
    deals: {
      gl: { w: 740, h: 270, aria: 'Three lines and the board', nodes: { B: { x: 370, y: 65, label: 'Board', sub: 'risk and audit committees', kind: 'me', w: 170 }, U: { x: 100, y: 205, label: 'Business', sub: '1st line: owns risk', kind: 'mkt', w: 150 }, R: { x: 370, y: 205, label: 'Risk function', sub: '2nd line: monitors', kind: 'bank', w: 150 }, A: { x: 640, y: 205, label: 'Internal audit', sub: '3rd line: examines', kind: 'bank', w: 150 } }, edges: [{ from: 'B', to: 'U', label: 'appetite, limits', color: 'c1' }, { from: 'R', to: 'B', label: 'reports', color: 'c2' }, { from: 'A', to: 'B', label: 'audit findings', color: 'c4' }, { from: 'R', to: 'U', label: 'monitors', color: 'muted', dash: true }, { from: 'A', to: 'R', label: 'examines', color: 'muted', dash: true }], caption: 'Risk and audit have a direct line to the board, past the business.' },
    },
    viz: { vizStack, vizCcar, vizReg, vizWho, vizRas, vizLimit, vizMark, vizOpt },
    qa: [
      ['Which weaknesses did the crisis of 2007 to 2009 reveal, and how did Basel III respond?', 'Banks had too little and too weak capital, financed long-term assets with very short-term money, and amplified each other’s problems. Basel III raises the minimum of common equity, adds conservation, countercyclical and systemic buffers, introduces a leverage ratio, and prescribes two liquidity ratios. For global systemically important banks there are surcharges and loss-absorbing capacity, so that creditors instead of taxpayers bear losses.', ['quality and quantity of capital', 'liquidity', 'systemic risk']],
      ['Describe the tasks of the board and of the CRO in risk management.', 'The board approves risk appetite and strategy, makes sure that the organisation and resources suit them, and supervises management. The CRO designs the risk programme, measures and monitors all risks independently, proposes limits, decides on exceptions within delegated authority and informs the board regularly and in emergencies. To do so the CRO needs rank, direct access and protection against dismissal by the business.', ['board: appetite', 'CRO: measure and warn', 'independence']],
      ['How does an abstract risk appetite become a limit for a single desk?', 'The board expresses appetite in a few measures, for example loss in stress as a share of capital. The senior risk committee distributes them among business lines; these receive authorisations by risk type. The risk function converts them into desk limits such as VaR, sensitivities or volume. Use of the limits is measured daily, and planned excesses must be applied for in advance.', ['cascade', 'measures', 'daily monitoring']],
      ['Why can a stock-option package be harmful for owners and creditors?', 'An option gains when the price rises but loses nothing below the strike. Its value rises with volatility. The executive therefore prefers risky projects even if they have a negative expected value. Creditors suffer even more because they do not participate in gains at all. Deferral, real shares, clawback and risk-adjusted measures align interests better.', ['asymmetric payoff', 'value rises with volatility', 'remedies']],
      ['What distinguishes internal audit from the risk function?', 'The risk function works within the daily process: it measures, monitors and approves. Audit stands outside and examines from time to time whether this process is appropriate and followed, including the models, data and independence of the risk function. It reports to the audit committee. If audit took part in designing the process, it would later examine itself.', ['daily / periodic', 'examines the second line', 'reports to the audit committee']],
    ],
    probs: [
      ['Capital layers (3 points)', 'Minimum 4.5%, conservation buffer 2.5%, countercyclical 1%, systemic surcharge 1.5%. CET1 ratio 9.0%. Requirement? How much of the buffer is filled?', [
        ['Requirement', T`$$4.5 + 2.5 + 1 + 1.5 = 9.5\%$$`],
        ['Buffer', T`$$\frac{9.0 - 4.5}{5} = 90\%\ \Rightarrow\ \text{distributions restricted}$$`]]],
      ['Stress test (3 points)', 'Risk-weighted assets 500 billion, CET1 ratio 11.5%. In five quarters losses are 33, earnings 10 and dividends 5 billion. Ratio at the end? Would omitting dividends matter?', [
        ['Capital', T`$$57.5 - 33 + 10 - 5 = 29.5$$`],
        ['Ratio', T`$$29.5/500 = 5.9\% \gt 4.5\%$$`],
        ['Without dividends', T`$$34.5/500 = 6.9\%$$`]]],
      ['Options (3 points)', 'Strike 100. The safe project leads to 105 or 95, the risky one to 144 or 44, with equal probability. Value for shareholders and for a holder of one option?', [
        ['Shareholders', T`$$100 \quad\text{and}\quad 94$$`],
        ['Option', T`$$2.5 \quad\text{and}\quad 22$$`],
        ['Conclusion', 'The executive prefers the project that costs owners 6 per share.']]],
      ['Independent prices (2 points)', 'A position of 400 million is valued at 98 by the desk, external quotes average 93, half spread 1. Total adjustment?', [
        ['Quotes', T`$$400\cdot 5\% = 20$$`],
        ['Reserve', T`$$400\cdot 1\% = 4\ \Rightarrow\ \text{total } 24\ \text{million}$$`]]],
      ['Limit (2 points)', 'A desk usually uses 65% of its limit; daily fluctuation is 10% of the limit (normal). Probability of a breach on a day? With usual use of 80%?', [
        ['65%', T`$$1 - N(3.5) = 0.02\%$$`],
        ['80%', T`$$1 - N(2) = 2.3\%\ (\text{about six days a year})$$`]]],
    ],
    mcq: [
      ['Which body bears final responsibility for approving risk appetite?', ['the board of directors', 'the chief risk officer', 'internal audit', 'the trading desks'], 0, 'The board represents shareholders and bears final responsibility. The CRO proposes and monitors.'],
      ['A CRO’s independence is weakened most by:', ['bonuses that depend on trading profits', 'regular meetings with the risk committee', 'the right to demand reductions of positions', 'membership of the senior risk committee'], 0, 'Whoever earns from the profits of those being monitored will hesitate to stop them. The other points strengthen the position.'],
      ['The Volcker rule primarily restricts:', ['proprietary trading by banks', 'mortgage lending', 'the size of deposits', 'central clearing'], 0, 'Banks with insured deposits should not speculate for their own account. Market making and hedging remain permitted.'],
      ['The liquidity coverage ratio requires sufficient liquid assets for a stress of:', ['30 days', 'one year', 'one day', 'five years'], 0, 'One year is the horizon of the net stable funding ratio.'],
      ['The countercyclical buffer is built up when:', ['credit grows excessively', 'a recession begins', 'a single bank gets into difficulties', 'interest rates fall below zero'], 0, 'Danger arises in the boom. The buffer built up then may be used in the downturn.'],
      ['The third line of defence is:', ['internal audit', 'the risk function', 'the business units', 'the external auditor alone'], 0, 'The business units bear risks (first), the risk function monitors (second), audit examines both independently (third).'],
      ['A limit breach is caused by the chief executive’s favourite desk. The daily report should:', ['contain it like any other', 'omit it if it is corrected by evening', 'be sent only to the desk', 'be delayed until approved by the chief executive'], 0, 'A report that makes exceptions for the powerful is worthless. Correction by evening may be mentioned, but does not cancel the breach.'],
      ['Which statement about risk tolerance is correct?', ['It is a tactical range around objectives, narrower than overall appetite.', 'It equals risk capacity.', 'It is set after losses have occurred.', 'It applies only to market risk.'], 0, 'Appetite describes the whole, tolerance the permitted deviation for individual objectives.'],
      ['A clawback clause:', ['allows bonuses already paid to be reclaimed', 'guarantees a bonus for several years', 'caps the base salary', 'converts options into shares'], 0, 'If losses appear later, the employee has to pay back. This directs attention beyond the end of the year.'],
      ['ICAAP is:', ['a bank’s own assessment of its capital adequacy', 'a liquidity ratio', 'an American stress test', 'a kind of derivative'], 0, 'Internal Capital Adequacy Assessment Process: the bank judges itself, and the supervisor reviews the result.'],
      ['The main lesson of MF Global for governance:', ['a dominant leader without an effective counterweight is a risk itself', 'government bonds never cause losses', 'brokers do not need liquidity', 'options must be prohibited'], 0, 'Jon Corzine pushed through the position in European government bonds against the warnings of the risk manager.'],
      ['Internal audit should NOT:', ['design the limit system it later examines', 'review the documentation of models', 'check the completeness of position data', 'report to the audit committee'], 0, 'Nobody examines their own work without bias. Independence is the entire value of the third line.'],
    ],
    sum: {
      formulas: [['CET1 ratio', 'CET1 / risk-weighted assets', 'minimum 4.5% plus buffers'], ['order', T`$\text{profile} \lt \text{appetite} \lt \text{capacity}$`, ''], ['adjustment', 'position · (own price − external price)', 'independent valuation'], ['option', T`$\max(0,\ S - K)$`, 'rewards risk']],
      mistakes: [['The CRO decides on risk appetite.', 'The board does.'], ['Audit is part of risk management.', 'It examines risk management.'], ['A buffer must never be used.', 'It may, but distributions are restricted.'], ['Few breaches prove good limits.', 'Perhaps they are too high.']],
      terms: [['CRO', 'chief risk officer'], ['risk appetite statement', 'approved amount and kinds of risk'], ['Tier 1 / Tier 2 limit', 'essential / finer limits'], ['Volcker rule', 'ban on proprietary trading'], ['SREP', 'European supervisory review'], ['TLAC', 'loss-absorbing capacity'], ['clawback', 'recovery of bonuses']],
      goals: [['Changes in regulation after the crisis', '<a href="#go-reg">Part 1</a>, T1, P1, P2'], ['Best practices of risk governance', '<a href="#go-board">Part 2</a>'], ['Role of the board', '<a href="#go-board">Part 2</a>, T2'], ['Risk appetite, strategy and incentives', 'Parts 3 and 4, T3, T4, P3'], ['Interdependence of functions', '<a href="#go-inc">Part 4</a>, P4'], ['Audit committee and internal audit', 'Parts 2 and 4, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/firms">How Do Firms Manage Financial Risk?</a>. Next: <a href="#/frm1fd/transfer">Credit Risk Transfer Mechanisms</a>.',
    },
    defs: { S: ['Share price', ''], K: ['Strike price of the option', ''], N: ['Standard normal distribution', ''] },
    symbols: [['S', 'S'], ['K', 'K'], ['N', 'N']],
    terms: [['living wills', 'Plans describing how a bank can be wound up in an orderly manner.'], ['repurchase agreements', 'Sale of securities with an agreement to buy them back: a secured loan.'], ['leverage ratio', 'Tier 1 capital divided by total exposure without risk weights.'], ['proprietary trading', 'Trading at one’s own account and risk.'], ['compliance', 'Function that ensures adherence to laws and rules.']],
  });
})();
