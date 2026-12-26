/* FRM Part II · Liquidity and Treasury Risk · Early Warning Indicators
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTyp(root) {
    caseLab(root, 'What kind of indicator?', 'Internal or external; leading or lagging?', [
      ['Credit default swap spread of the bank itself', 1, 'External, leading', 'Market opinion, available every minute.'],
      ['Total deposits at the end of the month', 0, 'Internal, lagging', 'When it is visible there, the money has gone.'],
      ['Early terminations of time deposits by large customers, daily', 2, 'Internal, leading, sharp', 'Exactly the customers who move first.'],
      ['Difference between interbank and overnight rates', 1, 'External, leading', 'Indicates tension in the entire system.'],
      ['Counterparties ask for additional collateral', 2, 'Internal, leading', 'Qualitative: only noticed if traders report it.'],
    ], ['Internal, lagging', 'External, leading', 'Internal, leading']);
  }

  function vizThr(root) {
    const f = frame(root, 'Where to set the threshold?', 'Indicator: weekly outflow of large deposits. Distribution in calm weeks and in the weeks before a crisis.');
    const c = slider(f.ctr, { label: 'Alarm if the outflow exceeds', min: 0, max: 0.1, step: 0.0025, value: 0.03, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Average outflow before a crisis', min: 0.01, max: 0.08, step: 0.0025, value: 0.045, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Noise in the indicator', min: 0.005, max: 0.03, step: 0.001, value: 0.013, format: p1 }, upd);
    function upd() {
      const X = linspace(-0.05, 0.14, 120), g = m => x => Math.exp(-((x - m) ** 2) / 2 / s.value ** 2), a = 1 - normCdf(c.value / s.value), b = normCdf((c.value - d.value) / s.value);
      draw(f.plot, { height: 180, x: { domain: [-0.05, 0.14], label: 'Outflow in a week', format: p0 }, y: { domain: [0, 1.08], label: 'Frequency', format: () => '' }, legend: [{ label: 'calm', color: C1 }, { label: 'before a crisis', color: C2 }], series: [{ type: 'area', data: X.map(x => [x, g(0)(x)]), color: C1 }, { type: 'area', data: X.map(x => [x, g(d.value)(x)]), color: C2 }, { type: 'vline', value: c.value, color: MUTED }] });
      f.out.innerHTML = `<span>False alarms: <b>${n1(52 * a)}</b> a year</span><span>Crisis missed with <b>${p0(b)}</b></span>`;
      explain(f.calc, [['False alarm and missed alarm:', T`1 - \Phi\!\left(\frac{${F(c.value, 4)}}{${F(s.value, 3)}}\right) = ${P(a, 1)};\quad \Phi\!\left(\frac{${F(c.value, 4)} - ${F(d.value, 4)}}{${F(s.value, 3)}}\right) = ${P(b, 1)}`], ['Lowering the threshold reduces one error and raises the other. A better, sharper indicator (less noise) reduces both.', null]]);
    }
    upd();
  }

  function vizShp(root) {
    const f = frame(root, 'Sharp or blunt?', 'Total deposits 100 billion: 80 insured retail deposits, 20 uninsured of 400 large customers. The large customers begin to leave on day 10.');
    const w = slider(f.ctr, { label: 'Withdrawal by large customers per day', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Daily fluctuation of retail deposits', min: 0.001, max: 0.01, step: 0.001, value: 0.003, format: p1 }, upd);
    const R = rng(12), Z = Array.from({ length: 41 }, () => normal(R)), Y = Array.from({ length: 41 }, () => normal(R));
    function upd() {
      const A = [], B = []; let k = 20; for (let t = 0; t <= 40; t++) { if (t >= 10) k *= 1 - w.value; const r = 80 * (1 + 2 * n.value * Z[t]); A.push([t, (r + k) / 100]); B.push([t, k * (1 + 0.01 * Y[t]) / 20]); } const lim = 0.95, d1 = A.findIndex(x => x[0] >= 10 && x[1] < lim), d2 = B.findIndex(x => x[0] >= 10 && x[1] < lim);
      draw(f.plot, { height: 180, x: { domain: [0, 40], label: 'Day', format: n0 }, y: { domain: [0, 1.1], label: 'Relative to the start', format: p0 }, legend: [{ label: 'all deposits', color: MUTED }, { label: 'large customers', color: C2 }], series: [{ type: 'line', data: A, color: MUTED, width: 3 }, { type: 'line', data: B, color: C2, width: 3 }, { type: 'hline', value: lim, color: C1 }] });
      f.out.innerHTML = `<span>Alarm at −5%: total on day <b>${d1 < 0 ? 'never' : d1}</b>, large customers on day <b>${d2 < 0 ? 'never' : d2}</b></span><span>${d2 >= 0 ? `Lead: <b>${(d1 < 0 ? 40 : d1) - d2} days</b>` : ''}</span>`;
      explain(f.calc, [['A decline of large deposits by 5% is only 1% of the total and disappears in its fluctuations. “Sharp” means: detailed enough to find the group that moves first.', T`0.05\cdot 20/100 = 1\%`]]);
    }
    upd();
  }

  function vizDash(root) {
    const f = frame(root, 'Dashboard with escalation', 'Traffic lights: green 0, amber 1, red 3 points.');
    const D = [['Bank’s own CDS spread (basis points)', 20, 500, 95, 5, 120, 200], ['Rise in funding costs against peers (basis points)', 0, 100, 12, 1, 15, 30], ['Outflow of uninsured deposits, week', 0, 0.2, 0.01, 0.005, 0.02, 0.05], ['Share of funding due within a week', 0, 0.5, 0.14, 0.01, 0.2, 0.3], ['Refused trades by counterparties, week', 0, 20, 1, 1, 2, 5]], S = D.map((d, i) => slider(f.ctr, { label: d[0], min: d[1], max: d[2], step: d[4], value: d[3], format: i === 2 ? p1 : i === 3 ? p0 : n0 }, upd));
    function upd() {
      const k = S.map((s, i) => s.value >= D[i][6] ? 3 : s.value >= D[i][5] ? 1 : 0), t = k.reduce((a, b) => a + b, 0), r = k.filter(x => x === 3).length, L = r >= 3 || t >= 10 ? 3 : r >= 2 || t >= 5 ? 2 : t >= 2 ? 1 : 0;
      f.plot.innerHTML = table(['Level', 'Trigger', 'Consequence'], [['0', 'all green or one amber', 'normal monitoring'], ['1', 'two amber or one red', 'treasurer and risk informed the same day'], ['2', 'two red or 5 points', 'committee meets; no new long loans, raise buffer'], ['3', 'three red or 10 points', 'contingency funding plan activated']], [L]);
      f.out.innerHTML = D.map((d, i) => `<span>${d[0].split(' (')[0]}: <b style="color:${k[i] === 3 ? C2 : k[i] === 1 ? C4 : C1}">${['green', 'amber', '', 'red'][k[i]]}</b></span>`).join('');
      explain(f.calc, [['Points (own scheme):', T`${k.join(' + ')} = ${t}`], ['Several weak signals together are stronger than a single one. An indicator without a consequence is decoration.', null]]);
    }
    upd();
  }

  function vizSvb(root) {
    const f = frame(root, 'Could one have known? Silicon Valley Bank', 'Approximate published figures at the ends of quarters.');
    const D = [['End of 2021', 189, 0.94, -1.3, 0.0, 16.2], ['March 2022', 198, 0.94, -7.0, 0.0, 16.4], ['June 2022', 188, 0.94, -11.2, 0.0, 16.0], ['September 2022', 177, 0.93, -15.9, 0.0, 15.8], ['December 2022', 173, 0.94, -15.2, 0.0, 16.3]]; const q = slider(f.ctr, { label: 'Quarter', min: 1, max: 5, step: 1, value: 3, format: v => D[v - 1][0] }, upd);
    function upd() {
      const d = D[q.value - 1];
      f.plot.innerHTML = table(['', 'Deposits (bn)', 'Uninsured', 'Hidden loss on held-to-maturity (bn)', 'Equity (bn)'], D.map(x => [x[0], n0(x[1]), p0(x[2]), s1(x[3]), n1(x[5])]), [q.value - 1]);
      f.out.innerHTML = `<span>Hidden loss as a share of equity: <b>${p0(-d[3] / d[5])}</b></span><span>Deposits since March 2022: ${h0(d[1] / 198 - 1)}</span>`;
      explain(f.calc, [['', T`\frac{${F(-d[3], 1)}}{${F(d[5], 1)}} = ${P(-d[3] / d[5], 0)}`], ['Three signals: strong growth before, extremely concentrated uninsured deposits, hidden losses nearly as large as equity. All in published reports, months before March 2023. Internal liquidity stress tests had also been failed; the bank changed assumptions instead of the balance sheet. Rounded figures from annual and quarterly reports.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/indicators', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 3',
    title: 'Early Warning Indicators',
    lead: 'Miners used to take a canary underground. If it fell silent, there were still a few minutes left. Banks have hundreds of figures but often no canary: nobody has laid down which figure is to trigger what. Good early warning indicators are few in number, forward-looking and sharp. And above all: somebody has to get up when they ring.',
    tex: T`\text{alarm} = \mathbf 1\{\htmlClass{c-beta}{x_t} \gt \htmlClass{c-prem}{c}\}\;\Rightarrow\;\text{action}`,
    legend: [['c-beta', 'indicator'], ['c-prem', 'threshold']],
    story: [
      ['ew-fea', '<path d="M30 46 C30 20 44 10 60 10 C76 10 90 20 90 46 Z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="54" r="6" fill="var(--hero-accent)"/>', 'Features', 'Leading and sharp'],
      ['ew-mea', '<path d="M18 50 A42 42 0 0 1 102 50" fill="none" stroke="currentColor" stroke-width="7"/><path d="M60 50 L82 24" stroke="var(--hero-accent)" stroke-width="6"/>', 'Measures', 'Inside, outside, system'],
      ['ew-esc', '<path d="M14 54 H38 V40 H62 V26 H86 V12 H106" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="96" cy="26" r="7" fill="var(--hero-accent)"/>', 'Escalation', 'Who does what when'],
      ['ew-gui', '<path d="M20 10 H76 L98 28 V56 H20 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 28 H64 M34 42 H82" stroke="var(--hero-accent)" stroke-width="5"/>', 'Guidance', 'What supervisors expect'],
    ],
    secs: [
      ['ew-theory', '0. Theory', 'Time is the raw material', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Early warning indicator (EWI)</b><p>Measure that points to an emerging liquidity problem before it is visible in the accounts.</p></div>
<div><b>Leading</b><p>Changes before the event.</p></div>
<div><b>Lagging</b><p>Changes afterwards.</p></div>
<div><b>Sharp</b><p>Granular: related to a particular product, customer group or maturity.</p></div>
<div><b>Idiosyncratic</b><p>Affects only one bank.</p></div>
<div><b>Systemic</b><p>Affects the entire market.</p></div>
<div><b>Escalation</b><p>Set order in which information and decisions move upwards.</p></div>
<div><b>CFP</b><p>Contingency funding plan.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Canaries were indeed used in British mines until 1986. The best ones were carried in a cage with an oxygen bottle: the instrument should survive the alarm. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: cheap time</h3>
<p>Holding more liquid assets costs money every day. Early warnings permit a smaller buffer in calm times, because it can be raised in time. The earlier the signal, the cheaper the measures: raise deposit rates slightly today, or sell loans at a loss next month.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Crises announce themselves.</b> Usually, but digital runs shorten the time from weeks to hours.</p>
<p><b>2. Thresholds from the past remain valid.</b> They need recalibration and back-testing.</p>
<p><b>3. The bank reacts.</b> Most failures had red figures; there was no lack of data but of consequences.</p>
</div>`],
      ['ew-fea', '1. Features', 'Leading and sharp', T`
<viz vizTyp>
<viz vizShp>
<table class="t"><thead><tr><th>Dimension</th><th>Good</th><th>Weak</th></tr></thead><tbody>
<tr><td>Time</td><td>forward-looking, several horizons</td><td>month-end figures</td></tr>
<tr><td>Granularity</td><td>by product, customer, currency, company</td><td>total only</td></tr>
<tr><td>Origin</td><td>mix of internal and external</td><td>only market prices</td></tr>
<tr><td>Condition</td><td>also under stress</td><td>only today’s position</td></tr>
<tr><td>Number</td><td>few that count, details behind</td><td>300 figures without an order</td></tr>
<tr><td>Data</td><td>automatic, same source as normal reports</td><td>typed by hand</td></tr>
</tbody></table>`],
      ['ew-mea', '2. Measures', 'Inside, outside, system', T`
<table class="t"><thead><tr><th>Group</th><th>Examples</th></tr></thead><tbody>
<tr><td>Balance sheet</td><td>rapid growth with volatile funding; growing concentration; increasing currency mismatches; shorter average maturity of liabilities</td></tr>
<tr><td>Limits and buffers</td><td>repeated approach to limits; falling LCR; survival horizon under stress</td></tr>
<tr><td>Earnings and quality</td><td>falling profit, worse loan quality, negative trend in a product line</td></tr>
<tr><td>Price of own funding</td><td>wider debt or CDS spreads, falling share price, higher deposit rates than peers</td></tr>
<tr><td>Behaviour of others</td><td>terminated credit lines; collateral demands; refusal of longer trades; retail withdrawals; negative publicity; threatened downgrade</td></tr>
<tr><td>System</td><td>interbank against overnight index rates, volatility index, currency basis, yields of peripheral states</td></tr>
<tr><td>Intraday</td><td>highest daily use, delayed payments, use of credit lines at the central bank</td></tr>
</tbody></table>
<viz vizThr>
<p>Historical data help find thresholds: how often would the alarm have gone off in 2008, 2020, 2023? Where history is missing, judgement and comparison with others. Libor has been discontinued since 2023; term rates based on overnight rates and bank bond spreads have replaced it as a signal.</p>`],
      ['ew-esc', '3. Escalation', 'Who does what when', T`
<viz vizDash>
<deal dealEsc>
<ul><li>each threshold has an owner and a time limit;</li><li>a single breach is explained, several are escalated;</li><li>persistent amber counts as red;</li><li>the plan says who is informed even if the explanation is harmless;</li><li>last stage: contingency funding plan (<a href="#/frm2lq/cfp">own chapter</a>).</li></ul>`],
      ['ew-gui', '4. Guidance', 'What supervisors expect', T`
<table class="t"><thead><tr><th>Source</th><th>Main points</th></tr></thead><tbody>
<tr><td>OCC (Comptroller’s Handbook, Liquidity)</td><td>list of warnings: negative publicity, rising funding costs, spreads, falling asset quality, larger share of wholesale funds, terminated lines, counterparties demanding collateral</td></tr>
<tr><td>BCBS (Principles, 2008; intraday, 2013)</td><td>set of indicators, qualitative or quantitative, that aid in identifying increased risk; management assessment and action when they appear; indicators also for structured vehicles</td></tr>
<tr><td>Federal Reserve (SR 10-6)</td><td>monitor events by early warnings and triggers tailored to the institution; tie to contingency plan and stress scenarios</td></tr>
</tbody></table>
<viz vizSvb>
<p>Common ground: tailored to one’s own bank, used in daily management, escalation, regular review. Supervisors look particularly at idiosyncratic indicators because these reveal whether the bank knows its own weak points.</p>`],
      ['ew-prac', 'In practice', 'Building a dashboard', T`
<ol class="steps">
<li><b>Ask</b><span class="who">treasury</span><p>How would our bank run out of money? Seven answers.</p></li>
<li><b>Derive</b><span class="who">risk</span><p>Two or three indicators each: 18 in total.</p></li>
<li><b>Data</b><span class="who">IT</span><p>Deposits by customer daily by 9:00.</p></li>
<li><b>Calibrate</b><span class="who">risk</span><p>Ten years; about four amber alarms a year.</p></li>
<li><b>Back-test</b><span class="who">validation</span><p>March 2023: red five days before the peak.</p></li>
<li><b>Assign</b><span class="who">committee</span><p>Owner, time limit, first measure for each.</p></li>
<li><b>Practise</b><span class="who">treasury</span><p>Unannounced test: from red to committee in 95 minutes.</p></li>
<li><b>Renew</b><span class="who">risk</span><p>Annually; new: mentions in social media.</p></li>
</ol>`],
    ],
    deals: { dealEsc: { w: 740, h: 180, aria: 'Escalation chain', nodes: { I: { x: 95, y: 80, label: 'Indicator', sub: 'red', kind: 'mkt', w: 125 }, T: { x: 280, y: 80, label: 'Treasury', sub: 'within an hour', kind: 'me', w: 135 }, A: { x: 465, y: 80, label: 'Committee', sub: 'the same day', kind: 'bank', w: 135 }, B: { x: 650, y: 80, label: 'Board', sub: 'activates the plan', kind: 'bank', w: 145 } }, edges: [{ from: 'I', to: 'T', label: '', color: 'c2' }, { from: 'T', to: 'A', label: '', color: 'c2' }, { from: 'A', to: 'B', label: '', color: 'c2' }], caption: 'The chain must be faster than the depositors. Times are laid down in calm weeks and practised.' } },
    viz: { vizTyp, vizThr, vizShp, vizDash, vizSvb },
    qa: [
      ['What characterises good early warning indicators?', 'They are leading rather than lagging, sharp in the sense of sufficiently granular, combine internal and external as well as idiosyncratic and systemic signals, cover several horizons and stressed conditions, are few and understandable, and are based on automated, consistent data. They must be linked to thresholds and escalation and be reviewed regularly.', ['leading, sharp', 'mix', 'linked to action']],
      ['How are indicators used in the liquidity risk management process?', 'They follow from risk identification and appetite, are monitored daily, and complement limits and stress tests. Threshold breaches trigger escalation from treasury to committee to board and, at the end, the contingency funding plan. They allow a bank to raise its buffer early instead of permanently holding a very high one.', ['risk appetite', 'escalation', 'buffer steering']],
      ['Give examples of internal and external indicators.', 'Internal: growth of assets with volatile funding, concentrations, falling maturity of liabilities, limit breaches, falling earnings or loan quality, deposit outflows, collateral demands. External: own CDS and bond spreads, share price, ratings, interbank spreads, volatility, currency basis, news. Qualitative signals such as counterparties refusing longer trades are often earliest.', ['at least three each', 'qualitative']],
      ['How should thresholds be determined?', 'From sufficiently long history including stress periods, by balancing false alarms and missed events, supplemented by judgement, peer comparison and risk appetite. They should be back-tested and recalibrated when business or market changes. Levels, such as amber and red, permit a graduated response.', ['false vs missed', 'back-test', 'levels']],
      ['Which guidance do supervisors give?', 'The OCC handbook lists warning signs; the BCBS principles demand a set of indicators to identify emergence of risk or vulnerability, together with management response; Fed SR 10-6 requires indicators and event triggers tailored to the institution’s risk profile and linked to the contingency funding plan. All stress integration rather than a fixed list.', ['OCC', 'BCBS', 'SR 10-6']],
    ],
    probs: [
      ['Threshold (3 points)', 'Outflow per week: calm N(0, 1.3%), before a crisis N(4.5%, 1.3%). Threshold 3%. False alarms per year and probability of missing?', [
        ['False', T`$$1 - \Phi(2.31) = 1.05\%:\ 0.5\ \text{a year}$$`],
        ['Missed', T`$$\Phi(-1.15) = 12.4\%$$`]]],
      ['Sharpness (2 points)', 'Deposits 100, large customers 20. They withdraw 8%, retail is constant. Change in total and in the sharp indicator?', [
        ['Total', T`$$-1.6\%$$`],
        ['Sharp', T`$$-8\%$$`]]],
      ['Combined signal (3 points)', 'Two independent indicators each give a false alarm in 5% of weeks. How often at least one, how often both? Which rule for which level?', [
        ['One', T`$$1 - 0.95^2 = 9.75\%$$`],
        ['Both', T`$$0.25\%$$`],
        ['Rule', 'One: look; both: act.']]],
      ['Value of a true alarm (3 points)', 'Crisis probability in a year 2%, loss 500 million; with early alarm 200. The indicator recognises 85% of crises; a false alarm costs 0.5 million, four a year. Benefit?', [
        ['Benefit', T`$$0.02\cdot 0.85\cdot 300 = 5.1$$`],
        ['Cost', T`$$2.0$$`],
        ['Net', T`$$+3.1\ \text{million a year}$$`]]],
      ['What does red mean? (2 points)', 'Crises occur in 0.5% of weeks; hit rate 85%, false alarm rate 1%. Probability of a crisis given an alarm?', [
        ['Bayes', T`$$\frac{0.00425}{0.00425 + 0.00995} = 30\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Merle has 240 liquidity figures in a monthly report of 90 pages. Total deposits: 60 billion, −1% in the month. Not in the report: 12 of the 30 largest customers have halved their accounts. The CDS spread has risen from 90 to 210 basis points, that of comparable banks from 85 to 95. Two counterparties now trade only overnight. The amber light for “funding costs” has been on for seven months; the comment is “known”.</p>',
    mcq: [
      ['Case: the main weakness of the deposit figure is that it is:', ['blunt: movement of large customers is hidden in the total', 'external', 'too sharp', 'leading'], 0, 'Granularity by customer group is missing.'],
      ['Case: the CDS spread indicates:', ['an idiosyncratic problem of the bank', 'a systemic crisis', 'falling credit risk', 'nothing, as CDS are derivatives'], 0, 'Comparable banks have hardly moved.'],
      ['Case: counterparties trading only overnight is:', ['a qualitative early signal that must be reported', 'normal', 'a lagging indicator', 'a violation of Basel rules'], 0, 'Shorter maturities are the first sign of lost confidence.'],
      ['Case: an amber light accepted for seven months shows:', ['missing escalation', 'a well-calibrated threshold', 'low risk', 'good practice'], 0, 'Persistent warnings should be escalated or the threshold changed with justification.'],
      ['Which is the best example of a leading indicator?', ['Increase in early terminations of time deposits', 'Annual loss', 'LCR of the last quarter', 'Number of closed branches'], 0, 'The others describe what has already happened.'],
      ['Lowering a threshold causes:', ['more false alarms and fewer missed crises', 'fewer of both', 'more of both', 'no change'], 0, 'Only a better indicator improves both.'],
      ['Early warning indicators should include:', ['internal and external, idiosyncratic and systemic signals', 'only market prices', 'only regulatory ratios', 'only internal accounts'], 0, 'Problems may originate inside or outside.'],
      ['Which is a systemic indicator?', ['Spread between interbank and overnight index rates', 'Own deposit outflows', 'Own share price relative to peers', 'Own limit breaches'], 0, 'It affects all banks in the market.'],
      ['The last stage of escalation is normally:', ['activation of the contingency funding plan', 'an email to IT', 'a new indicator', 'closing the dashboard'], 0, 'Indicators and plan must therefore be coordinated.'],
      ['According to Fed SR 10-6, indicators should be:', ['tailored to the institution’s own liquidity risk profile', 'the same for all banks', 'published daily', 'purely quantitative'], 0, 'A standard list may serve as a starting point only.'],
      ['Why do good indicators permit lower costs of liquidity?', ['The buffer can be raised in time instead of always being at the maximum', 'They replace the LCR', 'They reduce interest rates', 'They remove the need for a buffer'], 0, 'A minimum buffer always remains necessary.'],
      ['Given rare crises, a red light means that a crisis:', ['is much more probable than usual, but not certain', 'is certain', 'is impossible', 'has the same probability as before'], 0, 'Base rates matter: hence graduated measures.'],
    ],
    sum: {
      formulas: [['false alarm', T`$1-\Phi(c/\sigma)$`, 'calm: mean 0'], ['missed', T`$\Phi((c-\mu)/\sigma)$`, 'before a crisis'], ['after an alarm', T`$\tfrac{pH}{pH+(1-p)F}$`, 'Bayes']],
      mistakes: [['Many = good.', 'Few and sharp.'], ['Month-end.', 'Daily.'], ['Amber as decoration.', 'Escalation.'], ['Only own bank.', 'System too.']],
      terms: [['dashboard', 'overview of indicators'], ['peers', 'comparable banks'], ['basis points', 'hundredths of a percent'], ['survival horizon', 'days until cash is used up'], ['SR 10-6', 'US guidance on funding and liquidity']],
      goals: [['Features', '<a href="#ew-fea">Part 1</a>, T1, P2'], ['Measures, thresholds', '<a href="#ew-mea">Part 2</a>, T3, T4, P1, P3–P5'], ['Use in the process', '<a href="#ew-esc">Part 3</a>, T2'], ['Guidance', '<a href="#ew-gui">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/leverage">Liquidity and Leverage</a>. Next: <a href="#/frm2lq/investment">The Investment Function</a>.',
    },
    defs: { x: ['Value of the indicator', ''], c: ['Threshold', ''], S: ['Noise: standard deviation of the indicator', ''], m: ['Average value before a crisis', ''], p: ['Probability of a crisis', ''], H: ['Hit rate', ''], Fr: ['Rate of false alarms', ''] },
    symbols: [['x_t', 'x'], ['c', 'c'], [T`\sigma`, 'S'], [T`\mu`, 'm'], ['H', 'H'], ['F', 'Fr'], ['p', 'p']],
    terms: [['CDS spread', 'Price of insurance against default.'], ['currency basis', 'Extra cost of obtaining a currency by swap.'], ['held-to-maturity', 'Bonds shown at cost instead of market value.']],
  });
})();
