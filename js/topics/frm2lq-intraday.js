/* FRM Part II · Liquidity and Treasury Risk · Intraday Liquidity Risk Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDay(root) {
    const f = frame(root, 'One day in the central bank account', 'Balance through the day, in millions. Incoming payments arrive in the afternoon, outgoing ones start in the morning.');
    const b = slider(f.ctr, { label: 'Balance at the start', min: 0, max: 500, step: 10, value: 150, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Total payments per day', min: 200, max: 2000, step: 50, value: 1000, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Outgoing before incoming by (hours)', min: 0, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Credit line of the central bank', min: 0, max: 800, step: 10, value: 300, format: n0 }, upd);
    function upd() {
      const S = (t, m) => 1 / (1 + Math.exp(-(t - m) * 1.1)), n = (t, m) => (S(t, m) - S(8, m)) / (S(18, m) - S(8, m)), X = linspace(8, 18, 100).map(t => [t, b.value + p.value * (n(t, 13 + d.value / 2) - n(t, 13 - d.value / 2))]), lo = Math.min(...X.map(x => x[1])), t0 = X.find(x => x[1] === lo)[0], use = Math.max(0, -lo), hi = Math.max(...X.map(x => x[1]));
      draw(f.plot, { height: 190, x: { domain: [8, 18], label: 'Time of day', format: n0 }, y: { domain: [Math.min(-c.value, lo) * 1.1 - 20, hi + 60], label: 'Balance', format: n0 }, legend: [{ label: 'balance', color: C1 }, { label: 'limit of the credit line', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: -c.value, color: C2 }, { type: 'line', data: X, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Lowest: <b>${n0(lo)}</b> at ${n1(t0)} h</span><span>Greatest use: <b>${n0(use)}</b> (${c.value > 0 ? p0(use / c.value) + ' of the line' : 'no line'})</span>${use > c.value ? '<span><b>Payments are stopped</b></span>' : ''}`;
      explain(f.calc, [['At the end of the day everything is balanced again, so end-of-day reports show nothing of this.', T`${b.value}\ \rightarrow\ ${F(lo, 0)}\ \rightarrow\ ${b.value}`]]);
    }
    upd();
  }

  function vizUse(root) {
    caseLab(root, 'Use or source of intraday liquidity?', 'Classify from the viewpoint of the bank.', [
      ['Payment to the clearing house for margin at 10:00', 0, 'Use', 'Settlement at a payment, clearing or settlement system.'],
      ['Payments received from customers of other banks', 1, 'Source', 'Largest source at most banks, but not under one’s control.'],
      ['Balance at a correspondent bank abroad is replenished', 0, 'Use', 'Funding of a nostro account.'],
      ['Unused daylight overdraft at the central bank', 1, 'Source', 'Available credit.'],
      ['Collateral transferred to a system operator', 0, 'Use', 'The securities are then no longer available elsewhere.'],
    ], ['Use', 'Source']);
  }

  function vizThr(root) {
    const f = frame(root, 'Throughput: who pays early?', 'Share of the day’s payments made up to a certain time.');
    const a = slider(f.ctr, { label: 'Hour in which half has been paid', min: 9, max: 17, step: 0.25, value: 15, format: n2 }, upd);
    const g = slider(f.ctr, { label: 'System rule: at least 50% by', min: 11, max: 16, step: 0.5, value: 14, format: n1 }, upd);
    function upd() {
      const S = (t, m) => 1 / (1 + Math.exp(-(t - m) * 1.2)), n = (t, m) => (S(t, m) - S(8, m)) / (S(18, m) - S(8, m)), X = linspace(8, 18, 80), sh = n(g.value, a.value);
      draw(f.plot, { height: 180, x: { domain: [8, 18], label: 'Time of day', format: n0 }, y: { domain: [0, 1.03], label: 'Share paid', format: p0 }, legend: [{ label: 'this bank', color: C2 }, { label: 'average of all', color: MUTED }], series: [{ type: 'line', data: X.map(t => [t, n(t, 12.5)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(t => [t, n(t, a.value)]), color: C2, width: 3 }, { type: 'vline', value: g.value, color: C1 }] });
      f.out.innerHTML = `<span>Paid by ${n1(g.value)} h: <b>${p0(sh)}</b> ${sh >= 0.5 ? '' : '<b>(rule violated)</b>'}</span>`;
      explain(f.calc, [['Whoever waits for others’ money saves credit, but if everybody waits, nobody pays (gridlock). In 2008 banks delayed payments to weak institutions: a slowing throughput curve is a warning.', null]]);
    }
    upd();
  }

  function vizMes(root) {
    const f = frame(root, 'Three ratios', 'Values of a day in millions.');
    const u = slider(f.ctr, { label: 'Largest net negative position in the day', min: 0, max: 5000, step: 50, value: 1800, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Committed or accepted credit line', min: 200, max: 6000, step: 50, value: 3000, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Tier 1 capital', min: 500, max: 20000, step: 100, value: 6000, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Largest unsecured credit granted to customers in the day', min: 0, max: 10000, step: 100, value: 2400, format: n0 }, upd);
    function upd() {
      const D = [['Maximum use / credit line', u.value / c.value, 0.75], ['Use / tier 1 capital', u.value / k.value, 0.5], ['Credit to customers / tier 1 capital', s.value / k.value, 0.5]];
      f.plot.innerHTML = bars(D.map(d => ({ label: d[0], off: 0, w: Math.min(100, 60 * d[1] / Math.max(1, ...D.map(x => x[1])) + 0), color: d[1] > d[2] ? C2 : C1, text: p0(d[1]) })));
      f.out.innerHTML = D.map(d => `<span>${d[0]}: ${d[1] > d[2] ? '<b>above the limit</b>' : 'fine'} (${p0(d[2])})</span>`).join('');
      explain(f.calc, [['', T`\frac{${u.value}}{${c.value}} = ${P(D[0][1], 0)};\quad \frac{${u.value}}{${k.value}} = ${P(D[1][1], 0)};\quad \frac{${s.value}}{${k.value}} = ${P(D[2][1], 0)}`], ['Credits granted during the day hardly ever appear in reports, although at noon they are often larger than the largest loan. Limits are own examples.', null]]);
    }
    upd();
  }

  function vizStr(root) {
    const f = frame(root, 'Four stress scenarios of the Basel monitoring tools', 'Normal day: peak use 1,800; own credit line 3,000 (millions).');
    let k = 0; const N = ['Own stress', 'Counterparty stress', 'Customer bank stress', 'Market stress']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    const s = slider(f.ctr, { label: 'Severity', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const E = [[900, -1800, 'Others hold back payments and cut credit lines.'], [1600, 0, 'A large bank cannot pay: expected incoming payments fail to arrive.'], [1100, -300, 'A customer bank loses its other lines and uses ours in full.'], [500, -1300, 'Collateral for credit lines loses value.']], u = E.map(e => 1800 + e[0] * s.value), c = E.map(e => 3000 + e[1] * s.value), m = 3600;
      f.plot.innerHTML = table(['Scenario', 'Peak use', 'Line available', 'Left'], N.map((x, i) => [x, n0(u[i]), n0(c[i]), c[i] - u[i] < 0 ? `<b>${s0(c[i] - u[i])}</b>` : n0(c[i] - u[i])]), [k]);
      f.out.innerHTML = `<span><b>${N[k]}</b>: ${E[k][2]}</span><span>${c[k] - u[k] < 0 ? '<b>Payments cannot be made on time</b>' : `Reserve ${n0(c[k] - u[k])}`}</span>`;
      explain(f.calc, [['', T`${F(c[k], 0)} - ${F(u[k], 0)} = ${F(c[k] - u[k], 0)}`], ['Effects are own assumptions; what matters is that the two quantities move in opposite directions.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/intraday', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 6',
    title: 'Intraday Liquidity Risk Management',
    lead: 'A large bank sends payments in the course of a week that correspond to the annual output of its country. In the evening the account is balanced, and all reports show a boring number. But at eleven in the morning it was three billion short. Only since 2008 have supervisors looked at what happens between opening and closing, because a bank that cannot pay at noon does not reach the evening.',
    tex: T`U = \max_{t}\left(\htmlClass{c-prem}{\text{out}_{0,t}} - \htmlClass{c-beta}{\text{in}_{0,t}}\right)^{+}`,
    legend: [['c-beta', 'payments received so far'], ['c-prem', 'payments made so far']],
    story: [
      ['id-use', '<path d="M12 22 H108 M96 12 L108 22 L96 32" fill="none" stroke="currentColor" stroke-width="5"/><path d="M108 46 H12 M24 36 L12 46 L24 56" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Uses and sources', 'Who needs money at 10 a.m.?'],
      ['id-mea', '<path d="M12 22 H30 C44 22 44 54 58 54 C72 54 74 16 88 16 H108" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 34 H108" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'Measures', 'Peak, not closing balance'],
      ['id-lim', '<circle cx="60" cy="34" r="24" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 18 V34 L72 42" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Limits', 'Credit within hours'],
      ['id-gov', '<rect x="14" y="40" width="26" height="16" fill="currentColor"/><rect x="47" y="40" width="26" height="16" fill="currentColor"/><rect x="80" y="40" width="26" height="16" fill="currentColor"/><rect x="36" y="10" width="48" height="16" fill="var(--hero-accent)"/><path d="M60 26 V40 M27 40 V33 H93 V40" stroke="currentColor" stroke-width="4" fill="none"/>', 'Governance', 'Three lines, one screen'],
    ],
    secs: [
      ['id-theory', '0. Theory', 'Money moves faster than reports', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Intraday liquidity</b><p>Funds available during the day for payments due at a certain time.</p></div>
<div><b>RTGS</b><p>Real-time gross settlement: each payment is final at once (Fedwire, T2, CHAPS).</p></div>
<div><b>Net settlement</b><p>Payments are collected and only differences are paid.</p></div>
<div><b>PCS systems</b><p>Payment, clearing and settlement systems (financial market utilities).</p></div>
<div><b>Daylight overdraft</b><p>Negative balance within the day.</p></div>
<div><b>Nostro account</b><p>Our account at another bank, often in a foreign currency.</p></div>
<div><b>Correspondent bank</b><p>Makes payments for other banks.</p></div>
<div><b>Time-critical payment</b><p>Has to be made by a certain hour, for example to CLS or a clearing house.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1985 a software error at Bank of New York prevented the bank from passing on government bonds. In the evening it was 23.6 billion dollars short and received the largest loan by the Fed until then, for one night. In 1986 the Fed introduced limits for daylight overdrafts, from 1994 also a fee. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: peak instead of evening</h3>
<p>Two banks with the same closing balance may differ by billions at noon. What counts is the deepest point of the day and the time at which it is reached.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Others pay as usual.</b> Incoming payments are the most important source and the least controllable.</p>
<p><b>2. Credit lines hold.</b> Many are uncommitted and may be cancelled without notice.</p>
<p><b>3. The end of the day is a natural limit.</b> Less and less: instant payments run around the clock, clearing days are being extended.</p>
</div>`],
      ['id-use', '1. Uses and sources', 'Who needs money at 10 a.m.?', T`
<viz vizUse>
<table class="t"><thead><tr><th>Uses</th><th>Sources</th></tr></thead><tbody>
<tr><td>outgoing wire transfers, own and for customers</td><td>cash balances at the central bank and correspondents</td></tr>
<tr><td>settlement at PCS systems</td><td>incoming payments</td></tr>
<tr><td>funding of nostro accounts</td><td>intraday credit from central bank, correspondents, systems</td></tr>
<tr><td>collateral pledging</td><td>liquid assets that can be sold or repoed the same day</td></tr>
<tr><td>purchases of assets, funding of loans</td><td>overnight borrowing; term funding</td></tr>
</tbody></table>
<viz vizDay>
<p>Why do banks run overdrafts at all? Customs from times when they were free; investors demand their cash back in the morning (repo) and lend it again in the afternoon; time zones; the wish to pay only when money has come in.</p>`],
      ['id-mea', '2. Measures', 'Peak, not closing balance', T`
<viz vizMes>
<table class="t"><thead><tr><th>Purpose</th><th>Measures</th></tr></thead><tbody>
<tr><td>Understanding flows</td><td>total payments sent and received by customer type and system; settlement positions; time-critical obligations; intraday credit lines granted; value of own lines and collateral</td></tr>
<tr><td>Monitoring risk</td><td>daily maximum use relative to line; use relative to tier 1 capital; credit use by customers; payment throughput</td></tr>
</tbody></table>
<h3>Basel monitoring tools (2013)</h3>
<p>For all: daily maximum use, available liquidity at the start, total payments, time-specific obligations. For correspondent banks in addition: payments made for customers and lines granted. For direct participants: throughput.</p>
<viz vizThr>`],
      ['id-lim', '3. Limits', 'Credit within hours', T`
<deal dealPay>
<ul><li><b>From others:</b> caps set by central bank and systems; the Fed charges for unsecured overdrafts, secured ones are free.</li><li><b>To customers:</b> each line should be approved like a loan; in case of failure at noon it becomes a real one. Usually uncommitted and not disclosed.</li><li><b>Throttling:</b> hold back outgoing payments until money has come in; permissible, but not at others’ expense.</li><li><b>Priority:</b> list of time-critical payments to be made in any case.</li></ul>
<viz vizStr>`],
      ['id-gov', '4. Governance', 'Three lines, one screen', T`
<table class="t"><thead><tr><th>Element</th><th>Expectation</th></tr></thead><tbody>
<tr><td>Strategy</td><td>board states tolerance: for example never more than 60% of the credit line</td></tr>
<tr><td>First line</td><td>treasury, payment operations, business units with their customers</td></tr>
<tr><td>Second line</td><td>independent risk function: limits, methods, stress tests, reports</td></tr>
<tr><td>Third line</td><td>audit</td></tr>
<tr><td>Integration</td><td>part of liquidity and credit risk management, linked with contingency plan and resolution planning</td></tr>
<tr><td>Data</td><td>time-stamped, all accounts, all currencies: the most expensive part</td></tr>
<tr><td>Prices</td><td>pass on intraday costs to those causing them</td></tr>
</tbody></table>
<p>Related: <a href="#/frm2lq/ltp">Liquidity transfer pricing</a>, <a href="#/frm2lq/dealer">Clearing banks in a crisis</a>, <a href="#/frm1fmp/fx">Settlement of currencies</a>.</p>`],
      ['id-prac', 'In practice', 'Quarter-end at a correspondent bank', T`
<ol class="steps">
<li><b>07:00</b><span class="who">treasury</span><p>Balance 2.1 billion, line 3.0; volumes 1.8 times normal expected.</p></li>
<li><b>08:30</b><span class="who">payments</span><p>Time-critical: CLS 640 by 9:00, clearing house 310 by 10:00.</p></li>
<li><b>10:40</b><span class="who">screen</span><p>Use at 71% of the line: amber.</p></li>
<li><b>10:45</b><span class="who">treasury</span><p>Large non-urgent payments moved to the afternoon.</p></li>
<li><b>11:30</b><span class="who">credit</span><p>Customer bank Ostra uses 95% of its line; call.</p></li>
<li><b>12:15</b><span class="who">risk</span><p>Further payments for Ostra only after cover has arrived.</p></li>
<li><b>14:00</b><span class="who">screen</span><p>Incoming payments; use at 22%.</p></li>
<li><b>Evening</b><span class="who">risk</span><p>Peak 2.13 billion at 10:52, second highest of the year.</p></li>
</ol>`],
    ],
    deals: { dealPay: { w: 740, h: 180, aria: 'Payment chain in the course of a day', nodes: { C: { x: 95, y: 80, label: 'Customer bank', sub: 'orders 400', kind: 'mkt', w: 140 }, B: { x: 285, y: 80, label: 'Our bank', sub: 'pays in advance', kind: 'me', w: 140 }, Z: { x: 470, y: 80, label: 'Central bank', sub: 'account −250', kind: 'bank', w: 140 }, R: { x: 655, y: 80, label: 'Recipient', sub: 'has the money', kind: 'mkt', w: 130 } }, edges: [{ from: 'C', to: 'B', label: '', color: 'c1', dash: true }, { from: 'B', to: 'Z', label: '', color: 'c2' }, { from: 'Z', to: 'R', label: '', color: 'c2' }], caption: 'Dashed: cover promised for the afternoon. Until then our bank has granted a loan of 400, unsecured and without a contract for exactly these hours.' } },
    viz: { vizDay, vizUse, vizThr, vizMes, vizStr },
    qa: [
      ['Name uses and sources of intraday liquidity.', 'Uses: outgoing wire transfers, settlements at payment, clearing and settlement systems, funding of nostro accounts, pledging of collateral, asset purchases and lending. Sources: cash balances, incoming payments, intraday credit, liquid assets, overnight borrowings and other term funding. Sources differ in controllability; incoming payments are large but depend on others.', ['five uses', 'six sources', 'control']],
      ['How are intraday flows tracked and risks monitored?', 'Flows: total payments by type and system, settlement positions, time-specific obligations, credit lines granted and received. Risk levels: daily maximum intraday usage relative to committed lines, usage relative to tier 1 capital, clients’ use of lines, and payment throughput. Data must be time-stamped so that peaks can be reconstructed.', ['volumes', 'maximum use', 'throughput']],
      ['Why does the end-of-day position not suffice?', 'Incoming and outgoing payments balance out by evening, but peaks during the day may exceed balances and credit lines. Failure to settle a time-critical payment damages reputation and can spread to others immediately. Since 2008 supervisors demand monitoring of the peak and stress tests.', ['peak', 'time-critical', 'contagion']],
      ['Describe the governance of intraday liquidity risk.', 'The board sets tolerance; roles are clearly divided into three lines; intraday risk is integrated in overall liquidity and credit risk management; risks are assessed regularly, measured by metrics, limited, reported and subject to stress tests. Policies cover provision of credit lines to customers, prioritisation and escalation. The greatest obstacle is consolidated real-time data.', ['tolerance', 'three lines', 'integration', 'data']],
      ['Which stress scenarios are relevant?', 'Own financial stress, in which counterparties defer payments and withdraw lines; stress of a major counterparty whose payments do not arrive; stress of a customer bank that draws fully on its line; and market-wide stress that reduces the value of collateral. The bank examines peak use and available liquidity under each and prepares measures.', ['four scenarios', 'use up, line down']],
    ],
    probs: [
      ['Peak (3 points)', 'Start 150. Up to 11:00 payments out 620, in 260. Up to 13:00 out 800, in 690. Lowest balance? Use of a line of 300?', [
        ['11:00', T`$$150 - 360 = -210$$`],
        ['13:00', T`$$150 - 110 = +40$$`],
        ['Use', T`$$210/300 = 70\%$$`]]],
      ['Cost of overdraft (2 points)', 'Average overdraft of 400 million over 6 of 24 hours; fee 0.5% a year (360 days). Cost per day?', [
        ['Result', T`$$400\ \text{million}\cdot 0.005\cdot \tfrac{6}{24}/360 = 1{,}389$$`]]],
      ['Throughput (2 points)', 'Payments by 12:00: 240 of 1,200; by 15:00: 720. Shares? Does the bank fulfil “50% by 14:30” if payments are even between 12 and 15?', [
        ['Shares', T`$$20\%;\quad 60\%$$`],
        ['14:30', T`$$20 + 40\cdot \tfrac{2.5}{3} = 53\%:\ \text{yes}$$`]]],
      ['Customer credit (2 points)', 'Tier 1 capital 6 billion. At noon unsecured intraday credit to one customer bank 1.7 billion. Share? Compare with the limit for large exposures of 25%.', [
        ['Share', T`$$28.3\%$$`],
        ['Reading', 'Would exceed the limit if still there in the evening.']]],
      ['Stress (3 points)', 'Peak 1,800, line 3,000. A counterparty fails to pay 900 expected before the peak; collateral value falls so that the line drops by 20%. Reserve?', [
        ['Peak', T`$$2{,}700$$`],
        ['Line', T`$$2{,}400$$`],
        ['Gap', T`$$-300$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Korall settles payments for 60 smaller banks. Balance at the start 0.8 billion, credit line of the central bank 2 billion, secured by corporate bonds. Peak use on average days 1.2 billion, last quarter-end 1.9. The daily report shows only closing balances. Lines to customer banks are uncommitted and have never been approved by the credit department. One customer bank regularly uses 0.6 billion at noon; Korall’s tier 1 capital is 2 billion.</p>',
    mcq: [
      ['Case: maximum use at quarter-end relative to the line was:', ['95%', '60%', '40%', '190%'], 0, '1.9 of 2.0: hardly any reserve.'],
      ['Case: the daily report is insufficient because:', ['the peak during the day does not appear', 'it is too detailed', 'closing balances are secret', 'it is prepared daily'], 0, 'Only time-stamped data show it.'],
      ['Case: the credit to the one customer bank corresponds to:', ['30% of tier 1 capital', '3%', '75%', '60%'], 0, '0.6/2: a concentration nobody approved.'],
      ['Case: in market stress the line would:', ['shrink, since corporate bonds lose value as collateral', 'grow', 'remain the same', 'become committed'], 0, 'At the same time use tends to increase.'],
      ['Which is generally the largest but least controllable source?', ['Incoming payments', 'Balance at the central bank', 'Term funding', 'Own bonds'], 0, 'They depend on other banks’ timing.'],
      ['In a real-time gross settlement system:', ['each payment is settled individually and finally', 'only differences are paid in the evening', 'no liquidity is needed', 'payments can be recalled'], 0, 'Therefore it needs more intraday liquidity than netting.'],
      ['Payment throughput measures:', ['the share of the day’s payments made by certain times', 'the number of failed payments', 'fees', 'the closing balance'], 0, 'Delays point to hoarding or a lack of liquidity.'],
      ['Which payment has priority?', ['Time-critical payment to a clearing house', 'Rent for a branch', 'Transfer between own accounts', 'Payment due tomorrow'], 0, 'Missing it may count as a default.'],
      ['If all banks wait for incoming payments, the result is:', ['gridlock', 'higher throughput', 'lower risk', 'netting'], 0, 'Systems therefore have rules or algorithms for offsetting queues.'],
      ['A nostro account is:', ['an account of our bank at another bank', 'an account of another bank with us', 'a central bank account of the state', 'a savings account'], 0, 'The counterpart is called a vostro account.'],
      ['Uncommitted intraday credit lines:', ['can be withdrawn at any time without notice', 'are guaranteed', 'are always secured', 'count as capital'], 0, 'They are not reliable in a crisis.'],
      ['The second line of defence is responsible for:', ['limits, methods and independent monitoring', 'sending payments', 'customer care', 'annual accounts'], 0, 'Operating the payments is the task of the first line.'],
    ],
    sum: {
      formulas: [['maximum use', T`$\max_t(\text{out}-\text{in})^+$`, 'before own balance; after deducting it, use of credit'], ['utilisation', 'use / line', ''], ['relative to capital', 'use / tier 1', ''], ['fee', T`$O\cdot f\cdot h/24/360$`, 'overdraft, rate, hours']],
      mistakes: [['Evening balance is enough.', 'Peak.'], ['Intraday credit is no credit.', 'It is, for hours.'], ['Uncommitted = available.', 'Revocable.'], ['Waiting is free.', 'Gridlock.']],
      terms: [['CLS', 'system settling both sides of currency trades'], ['FMU', 'financial market utility'], ['T2', 'payment system of the Eurosystem'], ['throttling', 'slowing outgoing payments'], ['vostro', 'another bank’s account with us']],
      goals: [['Uses and sources', '<a href="#id-use">Part 1</a>, T1, P1'], ['Tracking and monitoring', '<a href="#id-mea">Part 2</a>, T2, T3, P3'], ['Limits, stress', '<a href="#id-lim">Part 3</a>, T5, P2, P4, P5'], ['Governance', '<a href="#id-gov">Part 4</a>, T4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/reserves">Liquidity and Reserve Management</a>. Next: <a href="#/frm2lq/monitoring">Monitoring Liquidity</a>.',
    },
    defs: { U: ['Maximum intraday use of liquidity', ''], t: ['Time of day', ''], O: ['Average overdraft', ''], f: ['Annual fee rate', ''], h: ['Hours of overdraft', ''] },
    symbols: [['U', 'U'], ['O', 'O'], ['f', 'f'], ['h', 'h'], ['t', 't']],
    terms: [['tier 1 capital', 'Core capital of a bank.'], ['clearing house', 'Central counterparty of trades.'], ['resolution planning', 'Preparation for winding up a bank.']],
  });
})();
