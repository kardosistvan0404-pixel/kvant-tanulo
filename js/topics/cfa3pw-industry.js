/* CFA Level III pathway · Private Wealth · The Private Wealth Management Industry
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g1 = sp(n1), mln = v => n1(v) + ' million', th = v => n0(v) + ' thousand', bp = v => n0(v) + ' bp';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizSeg = root => caseLab(root, 'Which client segment?', 'Investable assets in dollars; limits are guidelines and differ by firm.', [
    ['Nurse, 40,000 in a savings account and an index fund.', 0, ''],
    ['Dentist, 700,000 in mutual funds, asks about pension and tax.', 1, ''],
    ['Founder who sold a clinic for 9 million; wants a tailor-made portfolio and estate plan.', 2, ''],
    ['Family with 180 million in several countries, own foundation and family office.', 3, ''],
    ['Engineer, 220,000, buys exchange-traded funds online.', 0, ''],
    ['Couple with 2.5 million, asks for discretionary management.', 2, ''],
  ], ['Retail', 'Affluent', 'High net worth', 'Ultra-high net worth']);

  const TIER = [[1, 0.011], [4, 0.008], [10, 0.006], [1e9, 0.004]];
  const tier = a => { let r = a, s = 0; for (const [w, f] of TIER) { const x = Math.min(r, w); s += x * f; r -= x; if (r <= 0) break; } return s; };
  function vizFee(root) {
    const f = frame(root, 'Which form of fee is cheapest for the client?', 'Tiered: 1.1% on the first million, 0.8% on the next four, 0.6% on the next ten, 0.4% above.');
    const a = slider(f.ctr, { label: 'Assets', min: 0.2, max: 30, step: 0.2, value: 6, format: mln }, upd);
    const h = slider(f.ctr, { label: 'Hours of work a year', min: 5, max: 200, step: 5, value: 90, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Return of the portfolio', min: -0.2, max: 0.25, step: 0.01, value: 0.08, format: h1 }, upd);
    function upd() {
      const A = a.value * 1000, R = [['Tiered fee on assets', tier(a.value) * 1000, C1], ['Hourly fee, 320', h.value * 0.32, C4], ['Fixed yearly fee', 36, C5], ['0.4% + 10% of gain above 4%', A * 0.004 + 0.1 * Math.max(0, p.value - 0.04) * A, C2]], M = Math.max(...R.map(r => r[1])), best = R.reduce((x, y) => y[1] < x[1] ? y : x);
      f.plot.innerHTML = bars(R.map(([l, v, c]) => ({ label: l, off: 0, w: v / M * 100, color: c, text: n1(v) + ' k' })));
      f.out.innerHTML = `<span>Cheapest: <b>${best[0]}</b></span><span>Tiered fee in % of assets: <b>${p2(tier(a.value) / a.value)}</b></span>`;
      const v = a.value;
      explain(f.calc, [
        ['Tiered fee: each part of the assets at its own rate (thousand):', v <= 1 ? T`${F(A, 0)}\cdot 1.1\% = ${F(tier(v) * 1000, 1)}` : v <= 5 ? T`1{,}000\cdot 1.1\% + ${F(A - 1000, 0)}\cdot 0.8\% = ${F(tier(v) * 1000, 1)}` : v <= 15 ? T`11 + 32 + ${F(A - 5000, 0)}\cdot 0.6\% = ${F(tier(v) * 1000, 1)}` : T`11 + 32 + 60 + ${F(A - 15000, 0)}\cdot 0.4\% = ${F(tier(v) * 1000, 1)}`],
        ['Performance-based:', T`${F(A, 0)}\cdot(0.4\% + 10\%\cdot\max(0;\ ${P(p.value, 0)} - 4\%)) = ${F(R[3][1], 1)}`],
        ['The form of the fee is an incentive: by assets, to gather assets; by hours, to work slowly; by transactions, to trade; by performance, to take risk.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Where does a wealth manager’s growth come from?', 'Assets at the start of the year: 2,000 million; average fee 0.75%.');
    const m = slider(f.ctr, { label: 'Market return', min: -0.25, max: 0.25, step: 0.01, value: -0.08, format: h1 }, upd);
    const n = slider(f.ctr, { label: 'New clients bring', min: 0, max: 400, step: 10, value: 120, format: v => n0(v) + ' million' }, upd);
    const e = slider(f.ctr, { label: 'Existing clients add', min: 0, max: 300, step: 10, value: 60, format: v => n0(v) + ' million' }, upd);
    const l = slider(f.ctr, { label: 'Leaving clients take', min: 0, max: 400, step: 10, value: 50, format: v => n0(v) + ' million' }, upd);
    function upd() {
      const M = 2000 * m.value, E = 2000 + M + n.value + e.value - l.value, k = 100 / 3400; let s = 2000;
      const B = [['Start', 2000, C1, 1], ['Market', M, C4], ['New clients', n.value, C3], ['Existing clients', e.value, C3], ['Departures', -l.value, C2]].map(([a, v, c, z]) => { if (z) return { label: a, off: 0, w: v * k, color: c, text: n0(v) }; const o = Math.min(s, s + v); s += v; return { label: a, off: o * k, w: Math.abs(v) * k, color: v < 0 ? C2 : c, text: sp(n0)(v) }; });
      f.plot.innerHTML = bars([...B, { label: 'End', off: 0, w: E * k, color: C1, text: n0(E) }]);
      f.out.innerHTML = `<span>Yearly revenue at the end: <b>${n1(E * 0.0075)} million</b> (start: 15.0)</span><span>Growth without the market: <b>${h1((n.value + e.value - l.value) / 2000)}</b></span><span>From new clients: <b>${n0(n.value)} million</b>, all new business after departures: <b>${n0(n.value + e.value - l.value)} million</b></span>`;
      explain(f.calc, [
        ['Assets at the end:', T`2{,}000 ${M < 0 ? '-' : '+'} ${F(Math.abs(M), 0)} + ${n.value} + ${e.value} - ${l.value} = ${F(E, 0)}`],
        ['Yearly revenue:', T`${F(E, 0)}\cdot 0.75\% = ${F(E * 0.0075, 1)}`],
        ['Market growth is not merit, and turns around in a crisis: fee revenue is pro-cyclical, while salaries are fixed. This is why firms watch net new money and net new business volume.', null],
      ]);
    }
    upd();
  }

  function vizMix(root) {
    const f = frame(root, 'More clients in discretionary mandates', 'Client assets: 5,000 million.');
    const d = slider(f.ctr, { label: 'Discretionary', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Of the rest, advisory', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Advisory clients trade', min: 0, max: 1.5, step: 0.1, value: 0.4, format: v => p0(v) + ' of assets a year' }, upd);
    function upd() {
      const D = 5000 * d.value, A = (5000 - D) * a.value, E = 5000 - D - A, r = [D * 0.0095, A * (0.0045 + x.value * 0.002), E * (0.0006 + 0.0008)], S = r[0] + r[1] + r[2], c = [D * 0.0040, A * 0.0042, E * 0.0008], C = c[0] + c[1] + c[2];
      f.plot.innerHTML = table(['Mandate', 'Who decides?', 'Assets', 'Revenue', 'Cost', 'Profit'], [['Discretionary', 'manager', n0(D), n1(r[0]), n1(c[0]), g1(r[0] - c[0])], ['Advisory', 'client, on advice', n0(A), n1(r[1]), n1(c[1]), g1(r[1] - c[1])], ['Execution only', 'client', n0(E), n1(r[2]), n1(c[2]), g1(r[2] - c[2])], ['Together', '', '5,000', n1(S), n1(C), g1(S - C)]], [3]);
      f.out.innerHTML = `<span>Revenue: <b>${n0(S / 5000 * 1e4)} basis points</b> of assets</span><span>Profit margin: <b>${p0((S - C) / S)}</b></span>`;
      explain(f.calc, [
        ['Revenue from discretionary mandates (0.95%):', T`${F(D, 0)}\cdot 0.95\% = ${F(r[0], 1)}`],
        ['Advisory: 0.45% + 0.20% of the value traded:', T`${F(A, 0)}\cdot(0.45\% + ${F(x.value, 1)}\cdot 0.20\%) = ${F(r[1], 1)}`],
        ['A discretionary mandate can be served with a common model portfolio, so it is cheaper per client. The firm’s interest is clear; whether it is also the client’s has to be examined one by one.', null],
      ]);
    }
    upd();
  }

  function vizLoad(root) {
    const f = frame(root, 'What do hidden costs take away?', '1 million invested; 6% yearly return before costs.');
    const v = slider(f.ctr, { label: 'Visible advisory fee', min: 0, max: 0.015, step: 0.001, value: 0.007, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Retrocession within product costs', min: 0, max: 0.012, step: 0.001, value: 0.006, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Turnover of the portfolio', min: 0, max: 3, step: 0.1, value: 0.8, format: v => p0(v) + ' a year' }, upd);
    const y = slider(f.ctr, { label: 'Years', min: 5, max: 35, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const c = v.value + r.value + t.value * 0.004, g = x => (1.06 * (1 - x)) ** y.value, X = linspace(0, y.value, 60);
      draw(f.plot, { height: 200, x: { domain: [0, y.value], label: 'Years', format: n0 }, y: { domain: [0, 1.06 ** y.value * 1.05], label: 'Million', format: n1 }, legend: [{ label: 'without costs', color: MUTED }, { label: 'visible fee only', color: C4 }, { label: 'all costs', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, 1.06 ** x]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, (1.06 * (1 - v.value)) ** x]), color: C4, width: 2.5 }, { type: 'line', data: X.map(x => [x, (1.06 * (1 - c)) ** x]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>All costs: <b>${p2(c)}</b> a year</span><span>Final wealth: <b>${n2(g(c))} million</b> instead of ${n2(g(0))}</span><span>Costs took <b>${p0((g(0) - g(c)) / (g(0) - 1))}</b> of the gain</span>`;
      explain(f.calc, [
        ['All costs (a full turnover costs 0.4%):', T`${P(v.value, 1)} + ${P(r.value, 1)} + ${F(t.value, 1)}\cdot 0.4\% = ${P(c, 2)}`],
        ['Final wealth:', T`\big(1.06\cdot(1 - ${F(c, 4)})\big)^{${y.value}} = ${F(g(c), 2)}`],
        ['Of these three the client usually sees only the first. That is why regulators require all costs to be disclosed, and in several countries retrocessions for advice are banned.', null],
      ]);
    }
    upd();
  }

  function vizPay(root) {
    const f = frame(root, 'Pay package of a relationship manager', 'Total target pay: 200 thousand a year. Bonus depends on results; share award vests after four years.');
    const x = slider(f.ctr, { label: 'Fixed salary', min: 0.3, max: 0.9, step: 0.05, value: 0.6, format: v => p0(v) + ' of target pay' }, upd);
    const s = slider(f.ctr, { label: 'Of the variable part, in deferred shares', min: 0, max: 0.8, step: 0.1, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Result against the target', min: 0, max: 2, step: 0.1, value: 1.3, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Leaves after', min: 1, max: 6, step: 1, value: 3, format: v => n0(v) + ' years' }, upd);
    function upd() {
      const B = 200 * x.value, V = 200 * (1 - x.value) * r.value, sh = V * s.value, c = V - sh, vest = Math.max(0, k.value - 4) , lost = sh * Math.min(k.value, 4), w = 100 / 480;
      f.plot.innerHTML = bars([{ label: 'Fixed salary', off: 0, w: B * w, color: C1, text: n0(B) + ' k' }, { label: 'Cash bonus', off: B * w, w: c * w, color: C4, text: n0(c) + ' k' }, { label: 'Deferred shares', off: (B + c) * w, w: sh * w, color: C5, text: n0(sh) + ' k' }]);
      f.out.innerHTML = `<span>Pay for the year: <b>${n0(B + V)} thousand</b></span><span>Lost by leaving after ${k.value} year${k.value > 1 ? 's' : ''}: <b>${n0(lost)} thousand</b></span><span>Ratio of variable to fixed: <b>${n2(V / B)}</b></span>`;
      explain(f.calc, [
        ['Variable pay:', T`200\cdot(1 - ${F(x.value, 2)})\cdot ${F(r.value, 1)} = ${F(V, 0)}`],
        ['Deferred part each year:', T`${F(V, 0)}\cdot ${F(s.value, 1)} = ${F(sh, 0)}`],
        ['Awards not yet vested (each needs four years, same result each year assumed):', T`${F(sh, 0)}\cdot ${Math.min(k.value, 4)} = ${F(lost, 0)}`],
        ['High variable pay: hunger for growth, and also temptation. Deferral and clawback make the manager think in years. EU banks may not pay more variable than fixed (twice with shareholders’ approval).', null],
      ]);
    }
    upd();
  }

  function vizBe(root) {
    const f = frame(root, 'Three strategies, three break-even points', 'Yearly profit of one adviser’s client book.');
    const n = slider(f.ctr, { label: 'Clients per adviser', min: 20, max: 1200, step: 20, value: 100, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Average assets of a client', min: 0.05, max: 20, step: 0.05, value: 3, format: v => n2(v) + ' million' }, upd);
    const S = [['Cost leadership', 0.0035, 120, 0.15, C1], ['Differentiation', 0.0085, 350, 6, C4], ['Niche', 0.0105, 450, 9, C5]];
    function upd() {
      const g = (s, N) => N * w.value * 1000 * s[1] - s[2] - N * s[3], X = linspace(20, 1200, 60), Y = S.flatMap(s => [g(s, 20), g(s, 1200)]);
      draw(f.plot, { height: 210, x: { domain: [20, 1200], label: 'Clients per adviser', format: n0 }, y: { domain: [Math.min(-500, ...Y) * 1.05, Math.max(500, ...Y) * 1.05], label: 'Profit, thousand', format: n0 }, legend: S.map(s => ({ label: s[0], color: s[4] })), series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: n.value, color: MUTED }, ...S.map(s => ({ type: 'line', data: X.map(x => [x, g(s, x)]), color: s[4], width: 2.5 }))] });
      f.out.innerHTML = S.map(s => { const u = w.value * 1000 * s[1] - s[3]; return `<span>${s[0]}: <b>${sp(n0)(g(s, n.value))} k</b>, ${u > 0 ? 'break-even at ' + n0(Math.ceil(s[2] / u)) + ' clients' : 'loss on every client'}</span>`; }).join('');
      explain(f.calc, [
        ['Differentiation: fee 0.85%, fixed cost 350, work 6 thousand per client:', T`${n.value}\cdot(${F(w.value * 1000, 0)}\cdot 0.85\% - 6) - 350 = ${F(g(S[1], n.value), 0)}`],
        ['An adviser cannot serve hundreds of demanding clients personally: with small assets only automation is profitable, with large ones, the personal service.', null],
      ]);
    }
    upd();
  }

  const vizAml = root => caseLab(root, 'What should the adviser notice?', '', [
    ['New client: company registered on an island; the lawyer refuses to name the owners.', 0, '', '', ['Beneficial owner unknown', 'Conflict of interest', 'Best execution']],
    ['The brother-in-law of a minister opens an account with 6 million.', 1, '', 'Politically exposed person: enhanced due diligence.', ['Soft dollars', 'Politically exposed person', 'Insider information']],
    ['An adviser sells and buys similar funds four times a year, each time for commission.', 2, '', '', ['Money laundering', 'Tax reporting', 'Churning']],
    ['A fund company pays 0.5% a year to the adviser for recommended funds.', 1, '', '', ['Front-running', 'Retrocession', 'Clawback']],
    ['The manager buys a share for its own account before executing the clients’ large order.', 0, '', '', ['Front-running', 'Payment for order flow', 'Referral fee']],
    ['A US citizen living in Vienna opens an account; which regime requires reporting to the US?', 2, '', '', ['CRS', 'MiFID II', 'FATCA']],
    ['A client repeatedly pays in 9,500 in cash, from different branches.', 1, '', 'Structuring under the reporting limit.', ['Normal saving', 'Suspicion of money laundering', 'Best execution']],
  ], ['', '', '']);

  function vizPf(root) {
    const f = frame(root, 'Payment for order flow: is “free” trading free?', 'Order for shares at a mid price of 40; the best quote in the market: half-spread 0.02.');
    const q = slider(f.ctr, { label: 'Shares', min: 50, max: 5000, step: 50, value: 800, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Market maker’s half-spread', min: 0, max: 0.06, step: 0.0025, value: 0.0275, format: v => v.toFixed(4) }, upd);
    const c = slider(f.ctr, { label: 'Commission of the other broker', min: 0, max: 15, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const a = q.value * w.value, b = q.value * 0.02 + c.value, M = Math.max(a, b, 1);
      f.plot.innerHTML = bars([{ label: 'Commission-free, sold order', off: 0, w: a / M * 100, color: C2, text: n1(a) }, { label: 'Best quote + commission', off: 0, w: b / M * 100, color: C1, text: n1(b) }]);
      f.out.innerHTML = `<span>Cheaper: <b>${a < b ? 'commission-free' : 'best quote with commission'}</b></span>${w.value > 0.02 ? `<span>They are equal at <b>${n0(c.value / (w.value - 0.02))}</b> shares</span>` : ''}`;
      explain(f.calc, [
        ['Commission-free: cost is hidden in the price.', T`${q.value}\cdot ${F(w.value, 4)} = ${F(a, 1)}`],
        ['Other broker:', T`${q.value}\cdot 0.02 + ${F(c.value, 1)} = ${F(b, 1)}`],
        ['For small orders it may be cheaper; for large ones the worse price costs more. The broker’s duty is best execution, whoever pays for the order.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pw/industry', level: 'III',
    kicker: 'CFA Level III pathway · Private Wealth',
    title: 'The Private Wealth Management Industry',
    lead: 'Who manages the money of the wealthy, what do they live on, and whose interest do they serve? This chapter is the map of the industry: clients, firms, fees, pay, specialists, and the rules written after each scandal.',
    tex: T`Fee = \htmlClass{c-beta}{A}\cdot \htmlClass{c-prem}{f}`,
    legend: [['c-beta', 'assets under management'], ['c-prem', 'fee rate']],
    story: [
      ['wi-model', '<path d="M60 6 L112 56 H8 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 22 H76 M28 38 H92" stroke="var(--hero-accent)" stroke-width="4"/>', 'Business models', 'Segments, firms, strategies'],
      ['wi-fee', '<path d="M14 54 V40 H36 V54 M46 54 V28 H68 V54 M78 54 V14 H100 V54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 58 H112" stroke="var(--hero-accent)" stroke-width="4"/>', 'Fees and pay', 'Revenue, conflicts, bonus'],
      ['wi-exp', '<circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/><circle cx="20" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="100" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="20" cy="50" r="6" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="100" cy="50" r="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M26 17 L52 28 M94 17 L68 28 M26 47 L52 36 M94 47 L68 36" stroke="currentColor" stroke-width="3"/>', 'Specialists', 'Lawyer, tax adviser, custodian'],
      ['wi-reg', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 32 L56 42 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Rules', 'Money laundering, codes, crises'],
    ],
    secs: [
      ['wi-theory', 'Theory', 'Theory: an industry built on trust', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Assets under management (AUM)</b><p>Client money managed by the firm.</p></div>
<div><b>Discretionary mandate</b><p>The manager decides within the agreed limits.</p></div>
<div><b>Advisory mandate</b><p>The adviser recommends, the client decides.</p></div>
<div><b>Execution only</b><p>The client decides without advice.</p></div>
<div><b>Family office</b><p>Own office for one or several very rich families.</p></div>
<div><b>Net new money</b><p>Money brought by new clients. With existing clients’ additions: net new business volume.</p></div>
<div><b>Retrocession</b><p>Payment from the product provider to the adviser.</p></div>
<div><b>Know your client</b><p>Obligatory identification of client and origin of money.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Private banks of Geneva and London have served aristocrats since the 18th century, with discretion as their main product. The first family offices were founded by the <b>Morgan</b> and <b>Rockefeller</b> families in the 19th century. The past two decades reversed the direction: secrecy gave way to transparency, commissions to fees, and paper to applications. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The client cannot judge the quality of advice in time: this is known only years later. Two things replace proof: <b>trust</b> and <b>rules</b>. Every question in this chapter (who pays, for what, who controls) is really about how the adviser’s interest can be brought close to the client’s.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Wealth describes need.</b> A simple segmentation; complexity may matter more.</p>
<p><b>2. The client understands the costs.</b> Only if they are disclosed clearly.</p>
<p><b>3. The adviser stays.</b> Clients often follow the person, not the firm.</p>
<p><b>4. Rules are the same everywhere.</b> They are not: the client’s and the firm’s country both matter.</p>
</div>`],
      ['wi-model', 'Business models', 'Clients, firms and strategies', T`
<table class="t"><tr><th>Segment</th><th>Investable assets (guideline, dollars)</th><th>What do they need?</th></tr>
<tr><td>Retail</td><td>up to 250 thousand</td><td>savings account, index funds</td></tr>
<tr><td>Affluent</td><td>up to 1 million</td><td>financial plan, tax, funds</td></tr>
<tr><td>High net worth (HNW)</td><td>1–30 million</td><td>tailor-made portfolio, estate plan</td></tr>
<tr><td>Ultra-high net worth (UHNW)</td><td>above 30 million</td><td>everything: illiquid assets, several countries, family governance</td></tr></table>
<viz seg>
<table class="t"><tr><th>Provider</th><th>Typical feature</th></tr>
<tr><td>Universal and investment banks</td><td>wide range, large client base</td></tr>
<tr><td>Private banks, trust companies</td><td>personal service, custody, estate</td></tr>
<tr><td>Brokers</td><td>trading, and more and more advice</td></tr>
<tr><td>Independent advisers</td><td>plan, own strategy, small team</td></tr>
<tr><td>Single and multi-family offices</td><td>investment, tax, administration for UHNW families</td></tr>
<tr><td>Robo-advisers</td><td>automated, cheap portfolio</td></tr></table>
<h3>Porter’s five forces in the industry</h3>
<table class="t"><tr><th>Force</th><th>Strength</th></tr>
<tr><td>Rivalry</td><td>high: banks, boutiques, technology firms</td></tr>
<tr><td>New entrants</td><td>medium: licences and trust are barriers, technology is not</td></tr>
<tr><td>Buyers</td><td>weak for a single retail client, strong for a UHNW one</td></tr>
<tr><td>Suppliers</td><td>good relationship managers, data and fund firms</td></tr>
<tr><td>Substitutes</td><td>rising: robo-adviser, do-it-yourself investing</td></tr></table>
<viz be>
<p><b>Range of products:</b> own and third-party funds, bonds, shares, structured products, alternatives, credit against securities, insurance, estate and philanthropy advice. What the firm cannot do well or may not do, it buys in.</p>`],
      ['wi-fee', 'Fees and pay', 'Fees, revenue and compensation', T`
<table class="t"><tr><th>Fee</th><th>Kind</th><th>Incentive</th></tr>
<tr><td>Percentage of assets</td><td>recurring, variable</td><td>grow assets, but advise against repaying a mortgage?</td></tr>
<tr><td>Fixed yearly, hourly</td><td>recurring or occasional</td><td>independent of products</td></tr>
<tr><td>Commission by transaction</td><td>occasional</td><td>trading</td></tr>
<tr><td>Performance-based</td><td>variable</td><td>risk</td></tr>
<tr><td>Custody, administration</td><td>recurring</td><td>–</td></tr></table>
<viz fee>
<viz rev>
<viz mix>
<p><b>Four ways to grow revenue:</b> returns on clients’ assets (pro-cyclical, passive); higher fees (needs special products or more discretionary mandates); new clients; keeping existing ones, which also brings referrals.</p>
<viz load>
<viz pf>
<h3>Compensation of advisers</h3>
<p>Four elements: fixed salary, variable bonus, long-term incentive, fringe benefits. A cautious firm pays more fixed; a growth-oriented one, more variable.</p>
<viz pay>`],
      ['wi-exp', 'Specialists', 'Specialists around the client', T`
<deal net>
<table class="t"><tr><th>Specialist</th><th>When?</th></tr>
<tr><td>Lawyer</td><td>will, trust, marriage contract, dispute</td></tr>
<tr><td>Tax adviser</td><td>several countries, trust, donations</td></tr>
<tr><td>Accountant</td><td>records, budget, cash flow forecast</td></tr>
<tr><td>Relocation adviser</td><td>moving, residence by investment (“golden visa”)</td></tr>
<tr><td>Commercial and investment banker</td><td>property loan, sale of company, raising capital</td></tr>
<tr><td>Custodian</td><td>safekeeping, independent records, reports</td></tr>
<tr><td>Insurance specialist</td><td>life, liability, kidnap and ransom cover</td></tr>
<tr><td>Others</td><td>art, health, security, education</td></tr></table>
<p>The wealth manager is the <b>conductor</b>: knows every plan, notices contradictions (the tax adviser’s trust and the lawyer’s will), and says when they do not know something. If a client bears a risk instead of insuring it, more liquidity is needed in the portfolio.</p>`],
      ['wi-reg', 'Rules', 'Regulation, compliance and the Asset Manager Code', T`
<h3>Why is wealth management exposed to money laundering?</h3>
<p>Close personal relationship; powerful clients, politically exposed persons; a culture of secrecy, shell companies; competition for profitable clients.</p>
<viz aml>
<table class="t"><tr><th>What went wrong?</th><th>Answer</th></tr>
<tr><td>Accounting scandals (2001–2002)</td><td>stricter audit and internal control (Sarbanes–Oxley)</td></tr>
<tr><td>Financial crisis (2008)</td><td>capital, derivatives, consumer protection (Dodd–Frank, Basel III, MiFID II)</td></tr>
<tr><td>Ponzi scheme of Madoff (2008)</td><td>independent custody, inspections</td></tr>
<tr><td>Hidden offshore accounts</td><td>FATCA, Common Reporting Standard</td></tr>
<tr><td>Mis-selling, commissions</td><td>UK Retail Distribution Review (2013), ban of inducements</td></tr></table>
<table class="t"><tr><th>Organisation</th><th>Task</th></tr>
<tr><td>OECD</td><td>exchange of tax information (CRS)</td></tr>
<tr><td>FATF</td><td>standards against money laundering and terrorist financing</td></tr>
<tr><td>IOSCO</td><td>cooperation of securities regulators</td></tr>
<tr><td>Basel Committee</td><td>banking rules</td></tr></table>
<h3>The Asset Manager Code beside the law</h3>
<table class="t"><tr><th>Area of the Code</th><th>Essence</th><th>Example of a law</th></tr>
<tr><td>Loyalty to clients</td><td>their interest first, confidentiality, no influencing gifts</td><td>US Advisers Act 1940, MiFID II, GDPR</td></tr>
<tr><td>Investment process</td><td>diligence, no manipulation, fair dealing, suitability</td><td>EU Market Abuse Regulation, US Regulation Best Interest</td></tr>
<tr><td>Trading</td><td>no inside information, clients first, best execution, fair allocation</td><td>MiFID II, insider dealing laws</td></tr>
<tr><td>Risk management, compliance</td><td>policies, compliance officer, records, continuity plan</td><td>Advisers Act rules, Singapore’s Securities and Futures Act</td></tr>
<tr><td>Performance and valuation</td><td>fair, complete, fair-market prices</td><td>SEC Marketing Rule</td></tr>
<tr><td>Disclosure</td><td>conflicts, fees, risks, sanctions</td><td>Form ADV, MiFID II cost report</td></tr></table>
<p>The Code is voluntary, the law is not; where the two differ, the stricter one applies to a firm which has adopted the Code.</p>`],
      ['wi-prac', 'In practice', 'How is it done in practice? Taking on a new client', T`
<ol class="steps">
<li><b>First meeting</b><span class="who">relationship manager</span><p>Restaurant owner, sold the business for 7 million; former adviser recommended only the bank’s own funds.</p></li>
<li><b>Identification</b><span class="who">compliance</span><p>Identity, sale contract, tax status, politically exposed person check.</p></li>
<li><b>Needs</b><p>140,000 a year for living, daughter’s house in two years, will is 15 years old.</p></li>
<li><b>Mandate</b><p>Discretionary for 5.5 million; the rest in deposits for the house.</p></li>
<li><b>Fee schedule</b><p>Tiered, 0.85% on average, plus fund costs of 0.2%; no retrocessions. In writing.</p></li>
<li><b>Specialists</b><p>Lawyer for the will, tax adviser on the sale.</p></li>
<li><b>Investment policy</b><p>Goals, risk, limits, benchmark; signed.</p></li>
<li><b>Follow-up</b><p>Meeting twice a year, full cost report once a year.</p></li>
</ol>`],
    ],
    deals: {
      net: { w: 740, h: 330, aria: 'The wealth manager coordinates specialists', nodes: { K: { x: 370, y: 45, label: 'Client and family', kind: 'me', w: 160 }, W: { x: 370, y: 165, label: 'Wealth manager', sub: 'coordinates', kind: 'me', w: 160 }, L: { x: 105, y: 90, label: 'Lawyer, tax adviser', kind: 'bank', w: 170 }, B: { x: 105, y: 245, label: 'Bankers, insurer', kind: 'bank', w: 160 }, C: { x: 640, y: 90, label: 'Custodian', sub: 'holds the assets', kind: 'mkt', w: 140 }, M: { x: 640, y: 245, label: 'Fund managers', kind: 'mkt', w: 140 } }, edges: [{ from: 'K', to: 'W', label: 'mandate, fee', color: 'c1' }, { from: 'L', to: 'W', label: 'plans', color: 'c4' }, { from: 'B', to: 'W', label: 'offers', color: 'c4' }, { from: 'C', to: 'W', label: 'reports', color: 'c3' }, { from: 'W', to: 'M', label: 'selection', color: 'c2' }], caption: 'The client pays the wealth manager; the assets are held by an independent custodian. This separation is the best protection against fraud.' },
    },
    viz: { seg: vizSeg, fee: vizFee, rev: vizRev, mix: vizMix, load: vizLoad, pay: vizPay, be: vizBe, aml: vizAml, pf: vizPf },
    qa: [
      ['Compare the three generic strategies of wealth management firms.', 'Cost leadership serves many clients with standard products and automation, and lives on scale. Differentiation offers special service or products, mostly to HNW and UHNW clients, for higher fees. A focus strategy concentrates on a narrow segment, for example doctors or a region, with personal service and premium prices.', ['scale', 'uniqueness', 'narrow segment']],
      ['What are the advantages and disadvantages of a fee based on assets?', 'It is simple, and partly aligns interests: if wealth grows, so does the fee. But revenue is pro-cyclical, a large part of growth is from the market, and it gives an incentive to collect assets: the adviser may argue against repaying debt, giving gifts or buying a house. Small clients may pay more than the service is worth, and large ones, too.', ['alignment', 'pro-cyclical', 'incentive to gather assets']],
      ['Which conflicts of interest arise from fees, and how can they be handled?', 'Churning is unnecessary trading for commission, and is illegal. Retrocessions and referral fees may distort recommendations; some countries ban them, others require disclosure. Payment for order flow endangers best execution. The remedies are fee-only advice, full disclosure, independent control, and passing payments on to the client.', ['churning', 'retrocession', 'disclosure or ban']],
      ['What is the role of specialists and of the wealth manager who coordinates them?', 'Lawyers, tax advisers, accountants, custodians, bankers and insurance experts solve parts of a complex situation. The wealth manager sees the whole: goals, cash flow and family, brings the right expert in at the right time, and makes sure that plans fit together. The manager must recognise the limits of their own competence.', ['part solutions', 'whole picture', 'limits of competence']],
      ['Why does the industry pay special attention to money laundering?', 'Large sums, cross-border structures, confidentiality and close relationships make abuse easier. Firms have to identify the client and the beneficial owner, examine the origin of money, monitor transactions and report suspicion. With politically exposed persons enhanced due diligence is needed. The loss of reputation far exceeds the profit from one client.', ['vulnerability', 'beneficial owner', 'reporting, reputation']],
    ],
    probs: [
      ['Tiered fee (3 points)', 'Fee: 1% on the first million, 0.75% on the next 4, 0.5% above. Client with 8 million. Fee and effective rate? What does a loss of 25% change?', [
        ['Fee', T`$$10 + 30 + 15 = 55\ \text{thousand};\quad 0.69\%$$`],
        ['After the loss', T`$$6\ \text{million}:\ 10 + 30 + 5 = 45\ \text{thousand};\quad 0.75\%$$`],
        ['Meaning', 'The fee falls less than the assets.']]],
      ['Growth of assets (4 points)', 'Assets at start 800 million, at end 850. Market return +4%. Existing clients added 15 million, 20 million left with departing clients. How much did new clients bring? Organic growth?', [
        ['Market', T`$$800\cdot 4\% = 32$$`],
        ['New clients', T`$$850 - 800 - 32 - 15 + 20 = 23\ \text{million}$$`],
        ['Organic', T`$$(23 + 15 - 20)/800 = 2.25\%$$`]]],
      ['Costs in the long run (4 points)', '2 million, 5.5% gross return, 15 years. Offer A: 1.0% all-in. Offer B: 0.6% fee + 0.9% fund costs, of which 0.4% retrocession. Final wealth (cost deducted from return)? Difference?', [
        ['A', T`$$2\cdot 1.045^{15} = 3.87\ \text{million}$$`],
        ['B', T`$$2\cdot 1.040^{15} = 3.60\ \text{million}$$`],
        ['Difference', 'About 270 thousand, though B’s advertised fee is lower.']]],
      ['Evaluate pay (4 points)', 'A firm changes to 30% fixed and 70% bonus based on quarterly commission. Three dangers and two corrections.', [
        ['Dangers', 'Churning; unsuitable products; short-term thinking, loss of clients and reputation.'],
        ['Corrections', 'Bonus based on client retention, compliance and yearly results; deferral of a part with clawback.']]],
      ['Recommend a provider (4 points)', '(1) Teacher, 60 thousand; (2) surgeon couple, 3 million, little time; (3) family with 120 million, two companies and four countries.', [
        ['Teacher', 'Robo-adviser or index funds: low cost.'],
        ['Surgeons', 'Discretionary mandate at a private bank or independent adviser, with financial and estate plan.'],
        ['Family', 'Multi-family office (a single one only above a much larger wealth because of fixed costs), with coordinated tax and legal advisers.']]],
    ],
    vignette: '<p><b>Case.</b> <b>Lindqvist Partners</b> manages 1,200 million. Its fee: 1.0% on the first million, 0.7% above. The market fell by 10% this year; new clients brought 90 million, existing clients added 30 million, departing ones took 40 million.</p><p>The firm examines three plans: (1) to persuade advisory clients to choose discretionary mandates, (2) to accept 0.5% a year from a fund company for recommended funds, without informing clients, (3) to pay 70% of advisers’ income as a commission on transactions.</p><p>A new client is a company with an unknown owner; its representative is the son of a foreign minister.</p>',
    mcq: [
      ['Assets of Lindqvist at the end of the year:', ['1,160 million', '1,280 million', '1,080 million'], 0, '1,200 − 120 + 90 + 30 − 40.'],
      ['Growth without the market:', ['6.7%', '−3.3%', '10.0%'], 0, '80/1,200.'],
      ['Yearly fee of a client with 5 million:', ['38 thousand', '35 thousand', '50 thousand'], 0, '10 + 28.'],
      ['Income from fees on assets is:', ['pro-cyclical', 'independent of the market', 'non-recurring'], 0, 'Fees are a percentage of assets, so they rise and fall with the market. They are nevertheless recurring.'],
      ['Plan 1 increases primarily:', ['mandate penetration and the average fee', 'the number of clients', 'market return'], 0, 'The same clients pay more for the more comprehensive service. No new client or rise in the market is required.'],
      ['The payment in Plan 2 is a:', ['retrocession', 'clawback', 'custody fee'], 0, 'It is a payment from the product provider to the distributor for the recommendation. In some countries this is forbidden.'],
      ['The main problem with Plan 2 is:', ['undisclosed conflict of interest', 'too low revenue', 'lack of diversification'], 0, 'The adviser earns from recommending certain funds and the clients do not know it. This destroys the objectivity of the advice.'],
      ['Plan 3 increases the danger of:', ['churning', 'smoothing', 'tracking error'], 0, 'If every transaction brings income, it is tempting to trade more often than benefits the client.'],
      ['The representative of the new client is:', ['a politically exposed person', 'an accredited investor by definition', 'a custodian'], 0, 'Close relatives of senior officials are included. The risk of corruption requires enhanced checks.'],
      ['The first step with the new client:', ['to identify the beneficial owner and the origin of money', 'to open the account and check later', 'to refuse without examination'], 0, 'Without knowing the owner and the origin of the money no account may be opened. Rejection without examination, on the other hand, is not required.'],
      ['Safekeeping of client assets should be done by:', ['an independent custodian', 'the portfolio manager', 'the compliance officer'], 0, 'Whoever decides on transactions should not hold the assets at the same time, so that fraud is made more difficult.'],
      ['A client with 45 million of investable assets belongs to the segment:', ['ultra-high net worth', 'high net worth', 'affluent'], 0, 'The boundary usually lies at 30 million of investable assets.'],
    ],
    sum: {
      formulas: [['tiered fee', T`$\sum f_i\cdot A_i$`, 'by tiers'], ['assets at the end', T`$A_1 = A_0(1 + r) + N$`, 'N: net new business'], ['organic growth', T`$N/A_0$`, 'without the market'], ['final wealth after costs', T`$W_0(1 + r - c)^n$`, 'approximately']],
      mistakes: [['One rate for the whole wealth.', 'Tiers are calculated separately.'], ['Growth of assets = success.', 'Separate the market’s share.'], ['Commission-free = free.', 'The cost may be in the price.'], ['Obeying the law is always enough.', 'The Code may be stricter.']],
      terms: [['churning', 'unnecessary trading for commission'], ['clawback', 'recovery of paid bonus'], ['vesting', 'waiting period of an award'], ['soft dollars', 'research paid with clients’ commissions'], ['CRS / FATCA', 'automatic exchange of tax information / US rule'], ['shell company', 'company without real activity']],
      goals: [['Business models, segments', '<a href="#wi-model">Part 1</a>, T1, P5'], ['Fees, revenue, compensation', '<a href="#wi-fee">Part 2</a>, T2–T3, P1–P4'], ['Role of specialists', '<a href="#wi-exp">Part 3</a>, T4'], ['Regulation and compliance', '<a href="#wi-reg">Part 4</a>, T5']],
      note: 'The same in 2026 and in 2027. Previous pathway: <a href="#/cfa3mp/infra">Infrastructure</a>. Next: <a href="#/cfa3pw/wealthy">Working with the Wealthy</a>.',
    },
    defs: { Fe: ['Yearly fee', ''], A: ['Assets under management', 'With an index: by tier, or at the start (0) and end (1).'], f: ['Fee rate', 'With an index: rate of the tier.'], r: ['Return', ''], N: ['Net new business', 'New and existing clients’ inflow − outflow, without market movements.'], W: ['Initial wealth', ''], c: ['Yearly cost rate', ''], n: ['Years', ''] },
    symbols: [['Fee', 'Fe'], ['A', 'A'], ['A_i', 'A'], ['A_0', 'A'], ['A_1', 'A'], ['f', 'f'], ['f_i', 'f'], ['r', 'r'], ['N', 'N'], ['W_0', 'W'], ['c', 'c'], ['n', 'n']],
    terms: [['MiFID II', 'EU directive on markets in financial instruments.'], ['GDPR', 'EU data protection regulation.'], ['Robo-advisers', 'Automated portfolio services on the internet.'], ['beneficial owner', 'The natural person who really owns the assets.'], ['Ponzi scheme', 'Fraud: returns are paid from the money of new investors.'], ['best execution', 'Duty to seek the most favourable total result for the client’s order.'], ['trust', 'Legal arrangement: a trustee manages assets for beneficiaries.'], ['Front-running', 'Trading for own account before a client’s order.']],
  });
})();
