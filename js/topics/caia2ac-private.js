/* CAIA Level II · Accessing Alternatives · Access through Private Structures (chapter 29)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normPdf, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizGap(root) {
    const f = frame(root, 'What must the private structure achieve?', 'Costs and benefits against a listed alternative, in % per year.');
    const c = slider(f.ctr, { label: 'Total costs of the private fund', min: 0.01, max: 0.09, step: 0.0025, value: 0.06, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Costs of the listed alternative', min: 0, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Compensation the investor demands for illiquidity', min: 0, max: 0.04, step: 0.0025, value: 0.01, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Illiquidity premium found in prices', min: 0, max: 0.04, step: 0.0025, value: 0.01, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Tax advantage of the investor', min: 0, max: 0.02, step: 0.0025, value: 0, format: p2 }, upd);
    function upd() {
      const need = c.value - l.value + i.value - p.value - t.value;
      f.plot.innerHTML = bars([['Additional costs', c.value - l.value, C2], ['Demanded for illiquidity', i.value, C4], ['Illiquidity premium', -p.value, C3], ['Tax advantage', -t.value, C3], ['Needed from skill and governance', need, C1]].map(([a, v, col]) => ({ label: a, off: 40 + Math.min(0, v) / 0.12 * 55, w: Math.abs(v) / 0.12 * 55, color: col, text: h2(v) })));
      f.out.innerHTML = `<span>The managers have to create <b>${h2(need)}</b> a year more than listed companies do</span>`;
      explain(f.calc, [
        ['Balance:', T`(${P(c.value, 2)} - ${P(l.value, 2)}) + ${P(i.value, 2)} - ${P(p.value, 2)} - ${P(t.value, 2)} = ${P(need, 2)}`],
        ['The illiquidity premium found in studies is small compared with the fees, and tax-exempt pension funds have no tax advantage. If experienced institutions nevertheless repeat the choice for decades, one explanation remains: they believe that this form of ownership creates more value, and that they can recognise managers who do it.', null],
      ]);
    }
    upd();
  }

  function vizWater(root) {
    const f = frame(root, 'Whole-fund or deal-by-deal waterfall', 'Four deals of 25 each, realised one after another. Carried interest 20%, no preferred return, for simplicity.');
    const D = [20, 15, -15, -10].map((v, i) => slider(f.ctr, { label: `Profit of deal ${i + 1}`, min: -25, max: 50, step: 1, value: v, format: s0 }, upd));
    function upd() {
      const d = D.map(x => x.value), tot = d.reduce((a, b) => a + b, 0); let am = 0, eu = 0, pro = 0; const A = [[0, 0]], E = [[0, 0]]; d.forEach((v, i) => { am += 0.2 * Math.max(0, v); pro += 25 + v; const e = 0.2 * Math.max(0, pro - 100); eu = Math.max(eu, e); A.push([i + 1, am]); E.push([i + 1, eu]); }); const due = 0.2 * Math.max(0, tot);
      draw(f.plot, { height: 190, x: { domain: [0, 4], label: 'Deals realised', format: n0 }, y: { domain: [0, Math.max(3, am) * 1.15], label: 'Carry paid so far', format: n0 }, legend: [{ label: 'deal by deal', color: C2 }, { label: 'whole fund', color: C1 }, { label: 'due at the end', color: MUTED }], series: [{ type: 'hline', value: due, color: MUTED, dash: true }, { type: 'line', data: A, color: C2, width: 3 }, { type: 'line', data: E, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Profit of the fund: <b>${s0(tot)}</b>, carry due: <b>${n1(due)}</b></span><span>Paid deal by deal: <b>${n1(am)}</b></span><span>Clawback: <b>${n1(Math.max(0, am - due))}</b></span>`;
      explain(f.calc, [
        ['Deal by deal: each profit counts, losses do not:', T`20\%\cdot(${d.map(v => Math.max(0, v)).join(' + ')}) = ${F(am, 1)}`],
        ['Whole fund: first all paid-in capital flows back:', T`20\%\cdot\max(0;\ ${tot}) = ${F(due, 1)}`],
        ['With early successes and late losses the manager has received too much. The money must be paid back years later, possibly by persons who left long ago and paid tax on it. Hence best practice: whole fund first; otherwise escrow accounts, personal liability, and clawback before tax.', null],
      ]);
    }
    upd();
  }

  function vizHurdle(root) {
    const f = frame(root, 'Hard or soft hurdle?', 'Carried interest on 100 of capital in one year.');
    const h = slider(f.ctr, { label: 'Preferred return', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Carried interest', min: 0.05, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Catch-up share of the manager (soft hurdle)', min: 0.4, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Profit of the fund', min: -5, max: 30, step: 0.5, value: 14, format: n1 }, upd);
    function upd() {
      const H = 100 * h.value, hard = x => c.value * Math.max(0, x - H), soft = x => Math.min(k.value * Math.max(0, x - H), c.value * Math.max(0, x)), X = linspace(0, 30, 60), full = k.value * H / (k.value - c.value);
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Profit of the fund', format: n0 }, y: { domain: [0, 30 * c.value * 1.05], label: 'Carried interest', format: n1 }, legend: [{ label: 'soft hurdle with catch-up', color: C2 }, { label: 'hard hurdle', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, soft(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, hard(x)]), color: C1, width: 3 }, { type: 'vline', value: Math.max(0, r.value), color: MUTED }] });
      f.out.innerHTML = `<span>Soft: <b>${n2(soft(r.value))}</b></span><span>Hard: <b>${n2(hard(r.value))}</b></span><span>Catch-up complete from a profit of <b>${n1(full)}</b></span>`;
      explain(f.calc, [
        ['Hard hurdle: only what exceeds it is shared:', T`${P(c.value, 0)}\cdot\max(0;\ ${F(r.value, 1)} - ${F(H, 0)}) = ${F(hard(r.value), 2)}`],
        ['Soft hurdle, complete catch-up reached when:', T`${F(k.value, 2)}\,(x - ${F(H, 0)}) = ${F(c.value, 2)}\,x\ \Rightarrow\ x = ${F(full, 1)}`],
        ['The difference in good years is always the same: carry times preferred return. Investors prefer the hard hurdle; the market mostly practises the soft one.', null],
      ]);
    }
    upd();
  }

  function vizCo(root) {
    const f = frame(root, 'Does co-investment pay?', '100 for private equity: part through the main fund (2% and 20%), part as co-investment without fees.');
    const s = slider(f.ctr, { label: 'Share of co-investment', min: 0, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Gross return of the main fund', min: 0.02, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Offered deals are worse than average by', min: -0.04, max: 0.12, step: 0.005, value: 0.03, format: h1 }, upd);
    const c = slider(f.ctr, { label: 'Own costs (staff, transaction fees)', min: 0, max: 0.03, step: 0.0025, value: 0.0075, format: p2 }, upd);
    function upd() {
      const m = g.value - 0.02 - 0.2 * Math.max(0, g.value - 0.02), o = g.value - d.value - c.value, t = (1 - s.value) * m + s.value * o, be = g.value - m - c.value, W = v => Math.max(0, v) / 0.36 * 100;
      f.plot.innerHTML = bars([{ label: 'Main fund, gross', off: 0, w: W(g.value), color: MUTED, text: p1(g.value) }, { label: 'Main fund, net', off: 0, w: W(m), color: C1, text: p1(m) }, { label: 'Co-investment, net', off: 0, w: W(o), color: C2, text: h1(o) }, { label: 'Together', off: 0, w: W(t), color: C3, text: p2(t) }]);
      f.out.innerHTML = `<span>Effect on the whole programme: <b>${h2(t - m)}</b></span><span>Pays as long as the offered deals are worse by less than <b>${p1(be)}</b></span>`;
      explain(f.calc, [
        ['Main fund after fees:', T`${P(g.value, 0)} - 2\% - 20\%\cdot(${P(g.value, 0)} - 2\%) = ${P(m, 1)}`],
        ['Co-investment:', T`${P(g.value, 0)} - ${br(d.value)} - ${P(c.value, 2)} = ${P(o, 2)}`],
        ['Fees saved are certain, quality is not. Why does the manager offer precisely this deal? Because it is too big for the fund (harmless), or because they want less of it (not harmless)? A well-known study found that co-investments lagged behind the funds, while deals found by the investors themselves did better. Co-invested deals were several times as large as usual, and made near market peaks.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'How much should be overcommitted?', 'Too little: idle money. Too much: forced sales. The capital needed at peak is uncertain.');
    const o = slider(f.ctr, { label: 'Yearly cost of idle money (relative to private equity)', min: 0.01, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Cost of missing money (discount in a forced sale)', min: 0.05, max: 0.8, step: 0.05, value: 0.35, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Expected peak use of commitments', min: 0.5, max: 0.95, step: 0.01, value: 0.7, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Uncertainty of peak use', min: 0.02, max: 0.2, step: 0.01, value: 0.09, format: p0 }, upd);
    function upd() {
      const idle = x => { const m = a.value * x, v = s.value * x, z = (1 - m) / v; return (1 - m) * normCdf(z) + v * normPdf(z); }, sh = x => idle(x) - (1 - a.value * x), I = x => o.value * idle(x), S = x => k.value * sh(x), X = linspace(0.9, 2, 110), tot = X.map(x => I(x) + S(x)), i = tot.indexOf(Math.min(...tot)), hi = Math.min(0.12, Math.max(...tot));
      draw(f.plot, { height: 210, x: { domain: [0.9, 2], label: 'Overcommitment ratio', format: p0 }, y: { domain: [0, hi * 1.05], label: 'Expected cost per unit of capital', format: p1 }, legend: [{ label: 'idle money', color: C1 }, { label: 'missing money', color: C2 }, { label: 'sum', color: C3 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(hi * 1.05, I(x))]), color: C1, width: 2.4 }, { type: 'line', data: X.map(x => [x, Math.min(hi * 1.05, S(x))]), color: C2, width: 2.4 }, { type: 'line', data: X.map((x, j) => [x, Math.min(hi * 1.05, tot[j])]), color: C3, width: 3.4 }, { type: 'points', data: [[X[i], tot[i]]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Optimal ratio: <b>${p0(X[i])}</b></span><span>Naive ratio (expected use only): ${p0(1 / a.value)}</span><span>Probability of a shortage at the optimum: <b>${p1(1 - normCdf((1 - a.value * X[i]) / (s.value * X[i])))}</b></span>`;
      explain(f.calc, [
        ['Without uncertainty all money would work at:', T`\frac{1}{${F(a.value, 2)}} = ${P(1 / a.value, 0)}`],
        ['At the optimum the last increase saves as much in idle money as it costs in expected shortages. As a shortage is far more expensive than an idle euro, the optimum lies below the naive ratio, the more so the greater the uncertainty. In practice 125% to 140% are reported.', null],
      ]);
    }
    upd();
  }

  function vizSec(root) {
    const f = frame(root, 'What is a stake worth to a buyer?', 'Remaining life five years; reported net asset value 24 million.');
    const g = slider(f.ctr, { label: 'Distributions compared with the plan', min: 0.4, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Capital still to be called in year 1 (million)', min: 0, max: 8, step: 0.5, value: 2, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Return demanded by the buyer', min: 0.05, max: 0.3, step: 0.01, value: 0.16, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Delay of all distributions (years)', min: 0, max: 3, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const b = [6, 8, 9, 7, 4].map(x => x * g.value), v = [-u.value / (1 + r.value), ...b.map((x, i) => x / (1 + r.value) ** (i + 1 + w.value))], p = v.reduce((a, q) => a + q, 0), pd = Math.max(0, p);
      f.plot.innerHTML = table(['Year', 'Call', 'Distribution', 'Present value'], [...Array.from({ length: 5 + w.value }, (_, i) => { const y = i - w.value; return [i + 1, i === 0 ? n1(u.value) : '–', y >= 0 ? n2(b[y]) : '–', n2((y >= 0 ? v[y + 1] : 0) + (i === 0 ? v[0] : 0))]; }), ['Value', '', '', n2(p)]], [5 + w.value]);
      f.out.innerHTML = `<span>Price: <b>${n2(pd)}</b> million</span><span>${pd <= 24 ? 'Discount' : 'Premium'}: <b>${p1(Math.abs(1 - pd / 24))}</b> of net asset value</span>`;
      explain(f.calc, [
        ['Value for the buyer:', T`P_0 = \sum_t\frac{CF_t}{(1 + ${F(r.value, 2)})^t} = ${F(p, 2)}`],
        ['Discount:', T`\frac{24 - ${F(pd, 2)}}{24} = ${P(1 - pd / 24, 1)}`],
        ['A discount therefore does not mean “cheap”: it may result from the higher return demanded, from delayed exits, or from obsolete net asset values. A buyer paying close to net asset value may still earn well if companies are valued conservatively.', null],
      ]);
    }
    upd();
  }

  const vizSide = root => caseLab(root, 'Which side-letter clause?', 'Assign the sentence.', [
    ['“If another investor receives a lower fee, it applies to us as well.”', 0, '', 'Comparison with others, often only of the same size.'],
    ['“We do not take part in investments in tobacco companies.”', 1, '', 'Legal, internal policy or ethical grounds.'],
    ['“Being a public body we may publish the fund’s name, commitment and return.”', 2, '', 'Exception from confidentiality.'],
    ['“We may transfer our interest to a successor organisation without consent.”', 3, '', ''],
    ['“We confirm to the bank that we shall honour calls unconditionally.”', 4, '', 'Requested by the manager, as security for a credit line.'],
    ['“We will be informed of any deal requiring additional equity.”', 5, '', 'No claim to participation, only to information.'],
  ], ['Most favoured nation', 'Excuse right', 'Confidentiality', 'Transfer', 'Credit facility', 'Co-investment']);

  const vizIlpa = root => caseLab(root, 'Alignment, governance or transparency?', 'Which of the three guiding principles is mainly concerned?', [
    ['The manager invests a substantial amount of own money in the fund.', 0, '', 'Same gains and losses.'],
    ['When a key person leaves, the investment period is suspended.', 1, '', 'Investors regain a decision.'],
    ['Returns are reported gross and net of accrued carry, with the method.', 2, '', ''],
    ['Fees from portfolio companies are credited in full to the management fee.', 0, '', 'Income only from success.'],
    ['Conflicts of interest are submitted to the advisory committee in advance.', 1, '', ''],
    ['Use of the subscription line is disclosed quarterly.', 2, '', 'Also shows its effect on the IRR.'],
  ], ['Alignment of interest', 'Governance', 'Transparency']);

  KT.chapter({
    id: 'caia2ac/private', level: 'C2',
    kicker: 'CAIA Level II · Accessing Alternatives · Chapter 29',
    title: 'Access through Private Structures',
    lead: 'Why do experienced institutions pay several percent a year for a structure that locks them up for ten years, when listed companies cost almost nothing? The answer lies in the contract. This chapter reads it: terms, side letters, co-investments, liquidity, and the way out.',
    tex: T`P_0 = \sum_{t}\frac{\htmlClass{c-beta}{CF_t}}{(1 + \htmlClass{c-prem}{IRR_{\text{buyer}}})^t}`,
    legend: [['c-beta', 'what the stake will still pay (net of calls)'], ['c-prem', 'what the buyer demands']],
    story: [
      ['pv-terms', '<rect x="26" y="8" width="46" height="50" rx="3" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 22 H62 M36 32 H62 M36 42 H54" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="44" r="12" fill="var(--hero-accent)"/>', 'Partnership terms', 'Who gets what, when?'],
      ['pv-side', '<rect x="14" y="10" width="40" height="46" rx="3" fill="currentColor"/><rect x="66" y="22" width="38" height="28" rx="3" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M66 24 L85 38 L104 24" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Side letters', 'Special rights, co-investment'],
      ['pv-ill', '<path d="M36 28 V18 A14 14 0 0 1 64 18 V28" fill="none" stroke="currentColor" stroke-width="5"/><rect x="28" y="28" width="44" height="28" rx="4" fill="currentColor"/><circle cx="92" cy="40" r="13" fill="var(--hero-accent)"/>', 'Illiquidity', 'Commitments without cash'],
      ['pv-sec', '<circle cx="28" cy="32" r="14" fill="currentColor"/><circle cx="92" cy="32" r="14" fill="var(--hero-accent)"/><path d="M46 24 H72 M66 18 L73 24 L66 30 M74 42 H48 M54 36 L47 42 L54 48" stroke="currentColor" stroke-width="3" fill="none"/>', 'Secondary market', 'A door in the wall'],
    ],
    secs: [
      ['pv-theory', 'Theory', 'Theory: why private at all?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>General partner (GP)</b><p>Manager with unlimited liability and decision power.</p></div>
<div><b>Limited partner (LP)</b><p>Investor; liable only with the commitment.</p></div>
<div><b>Limited partnership agreement (LPA)</b><p>The contract of the fund.</p></div>
<div><b>Blind pool</b><p>Investors commit before they know the companies.</p></div>
<div><b>Carried interest</b><p>Profit share of the manager.</p></div>
<div><b>Commitment</b><p>Promise to pay when called.</p></div>
<div><b>Market segmentation</b><p>Different groups of investors dominate different markets, and prices differ accordingly.</p></div>
<div><b>Secondary</b><p>Purchase of an existing fund interest.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first sale of a fund interest is attributed to a diplomatic appointment. Thomas J. Watson Jr., son of the IBM founder and former head of the company, was sent to Moscow as US ambassador in 1979 and had to part with a venture capital stake. A young investor, David Carr, bought it. A business with a yearly volume of well over 100 billion grew from this occasion. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: private is a form of ownership</h3>
<table class="t"><tr><th>Seven advantages of listed</th><th>Seven advantages of private</th></tr>
<tr><td>liquidity</td><td>possible illiquidity premium</td></tr>
<tr><td>low fees</td><td>strongly motivated managers</td></tr>
<tr><td>diversification with small amounts</td><td>targeted selection of assets</td></tr>
<tr><td>visible market value</td><td>seemingly stable values</td></tr>
<tr><td>regulatory supervision</td><td>stronger control by few investors</td></tr>
<tr><td>access to financing</td><td>freedom of managers</td></tr>
<tr><td>simple taxation</td><td>tax advantages passed through</td></tr></table>
<viz gap>
<p>The conclusion of many: private partnerships are a <b>superior form of governance</b> in fields such as buyouts and venture capital. Managers assemble a leadership team, select companies, replace or support management, contribute contacts, and sell at the right time. A few owners with a large stake decide quickly; there are no quarterly results to polish. The reverse applies as well: whoever cannot recognise good managers pays the fees and receives the disadvantages.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The investor can choose managers.</b> The average after fees hardly beats listed markets.</p>
<p><b>2. Contracts align interests.</b> Otherwise freedom is used for the manager’s own benefit.</p>
<p><b>3. Commitments can be met at any time.</b> Even when distributions fail to appear.</p>
<p><b>4. Reported values are honest.</b> They determine fees, new funds, and secondary prices.</p>
</div>`],
      ['pv-terms', 'Partnership terms', 'Partnership terms: what do investors demand?', T`
<p>The Institutional Limited Partners Association (ILPA) publishes recommendations with three guiding principles. They are not law, and managers accept them only partly; but they are an excellent checklist.</p>
<viz ilpa>
<viz water>
<viz hurdle>
<table class="t"><tr><th>Subject</th><th>Recommendation in brief</th></tr>
<tr><td>Waterfall</td><td>first all contributions and the preferred return, then carry; additional protection with deal by deal</td></tr>
<tr><td>Carry</td><td>on net profit, preferred return from the day of contribution (not from drawing on the credit line), preferably hard hurdle</td></tr>
<tr><td>Recycling</td><td>cap on distributions which may be called again</td></tr>
<tr><td>Clawback</td><td>disclosed at each reporting date, before tax, payable within two years, joint liability of the partners</td></tr>
<tr><td>Management fee</td><td>covers normal costs, is not a source of profit; placement agents paid by the manager</td></tr>
<tr><td>Portfolio company fees</td><td>none, or 100% credited to the fund</td></tr>
<tr><td>Own contribution</td><td>substantial, in cash, in the entire fund and not in selected deals only</td></tr>
<tr><td>Term</td><td>extensions one year at a time with consent, then liquidation</td></tr>
<tr><td>Key persons</td><td>nearly all working time; departure suspends the investment period</td></tr>
<tr><td>Removal</td><td>for cause by simple majority; without cause and changes to the contract by a qualified majority; silence counts as abstention</td></tr>
<tr><td>Conflicts</td><td>advisory committee in advance: cross-fund deals, GP-led secondaries, allocation of co-investments</td></tr>
<tr><td>Reports</td><td>quarterly results, calls, fees and credit lines; yearly audited statements, concentration, leverage, currency and ESG risks; independent auditor</td></tr></table>
<p>How a check of these terms proceeds: <a href="#/caia2dd/terms">Due Diligence of Terms and Business</a>.</p>`],
      ['pv-side', 'Side letters', 'Side letters and co-investment', T`
<p>A side letter is an additional agreement between the manager and individual investors. It creates inequality within the fund; therefore others should at least know of its existence.</p>
<viz side>
<p>Further subjects: <b>economic terms</b> (fee discount for size or for early commitment), <b>reporting</b> (tax forms, detailed company data), <b>use of the investor’s name</b>, <b>ESG</b> requirements, which may differ from investor to investor.</p>
<h4>Co-investment</h4>
<deal co>
<p>Selected investors participate directly in a company beside the main fund. A <b>top-up fund</b> does so for future deals, an <b>annex fund</b> adds money to existing ones. <b>Lock-step</b> clause: same conditions and same exit as the main fund. <b>Bridging:</b> the main fund buys everything and passes on part of it later. Instead of carry, a <b>promote</b> may be agreed: a share in profit for certain services.</p>
<viz co>
<table class="t"><tr><th>Advantages for the investor</th><th>Risks for the investor</th></tr>
<tr><td>lower fees; targeted weighting of sectors and countries</td><td>concentration in single companies</td></tr>
<tr><td>faster investment, softer J-curve</td><td>adverse selection by the manager</td></tr>
<tr><td>insight into how the manager works</td><td>needs decisions within weeks and other skills than choosing funds</td></tr>
<tr><td>closer relationship</td><td>unclear allocation of costs (e.g. of broken deals)</td></tr></table>
<p>The manager gains, too: larger deals without excessive concentration of the fund, and goodwill for the next fund. Large institutions reserve 10–20% of their programme; small ones often fail to meet the minimum amount.</p>`],
      ['pv-ill', 'Illiquidity', 'Illiquidity: managing promises', T`
<p>Two problems at the same time: <b>timing</b> of cash flows is unknown, and <b>failure</b> to pay is punished severely: loss of the stake paid in so far, exclusion from later funds.</p>
<table class="t"><tr><th>Term</th><th>Meaning</th></tr>
<tr><td>Commitment risk</td><td>distributions from old funds are insufficient for calls of new ones</td></tr>
<tr><td>Funding (default) risk</td><td>a call cannot be met</td></tr>
<tr><td>Funding test</td><td>undrawn commitments compared with resources available for them</td></tr>
<tr><td>Cash drag</td><td>low return on waiting money. In theory bills have an NPV of zero; in practice each investor has fixed costs to earn</td></tr></table>
<div class="fcard"><span class="flabel">Overcommitment ratio</span>$$\text{OCR} = \frac{\text{total commitments}}{\text{resources available for commitments}}$$</div>
<viz opt>
<p><b>Benefits of a cash flow model:</b> better return on undrawn money, justified overcommitment, a present value of the portfolio, monitoring of risk and return. <b>Lesson of 2008:</b> distributions stopped, calls continued, listed assets fell, and the ratio of private assets rose by itself. Some universities sold stakes at half price, postponed buildings, or borrowed. The technique in detail: <a href="#/caia2rm/pacing">Commitment Pacing</a>, <a href="#/caia2rm/peliq">Liquidity of Private Equity</a>.</p>`],
      ['pv-sec', 'Secondary market', 'The secondary market', T`
<div class="fcard"><span class="flabel">Secondary value and discount</span>$$P_0 = \sum_{t=1}^{T}\frac{CF_t}{(1 + IRR_{\text{buyer}})^t},\qquad \text{discount} = \frac{\text{NAV} - P_0}{\text{NAV}}$$</div>
<viz sec>
<table class="t"><tr><th>Why sell?</th><th>Why buy?</th></tr>
<tr><td>need for liquidity, danger of default</td><td>discount in distressed sales</td></tr>
<tr><td>share of private assets too high after a fall in listed ones (denominator effect)</td><td>companies are already known: no blind pool</td></tr>
<tr><td>fewer relationships with managers, change of strategy, regulation</td><td>shorter time to distribution, softer J-curve</td></tr>
<tr><td>dissatisfaction, or securing a gain</td><td>immediate spread over older vintages</td></tr></table>
<p>IRR is often high, multiples low: money works for a shorter time. An <b>early secondary</b> (“purchased primary”) of a hardly invested fund lacks most of these advantages.</p>
<h4>Procedure</h4>
<p>Single stakes are negotiated bilaterally; for large portfolios an intermediary holds an auction in two rounds, with confidential data. Buyers already invested in the same fund know more. The manager must usually approve the transfer. The projection starts with each company: exit value, time of exit, further calls; then fees and waterfall; then discounting.</p>
<h4>Market data</h4>
<p>Volume grew from about 25 billion dollars in 2011 to 74 billion in 2018, and since then beyond 100 billion. Discounts were by far the largest in 2008–2009, and are larger for venture capital than for buyouts, because companies are harder to value. Measured by all existing interests, only a few percent change hands each year, and in a crisis supply rises while buyers disappear: the door is narrow just when everybody wants to get out. Continuation funds initiated by managers: <a href="#/caia2et/continuation">Continuation Funds</a>.</p>`],
      ['pv-prac', 'In practice', 'How is it done in practice? Negotiating a commitment', T`
<ol class="steps">
<li><b>Starting point</b><span class="who">public pension fund</span><p>Commitment of 75 million to a buyout fund of 1.8 billion; second investment with this manager.</p></li>
<li><b>Reading the draft</b><span class="who">lawyer</span><p>Of 40 points on the checklist 27 fulfilled, 8 acceptable, 5 open.</p></li>
<li><b>Open points</b><p>Deal-by-deal waterfall, 80% credit of portfolio company fees, clawback after tax, credit line without limit, key person clause covers only the founder.</p></li>
<li><b>Joining forces</b><p>Four investors with 260 million raise the same three points.</p></li>
<li><b>Result</b><p>Credit 100%; escrow account with 30% of the carry; credit line at most 180 days. Waterfall unchanged.</p></li>
<li><b>Side letter</b><p>Most favoured nation among investors up to 100 million, disclosure right, excuse right for coal, information on co-investments.</p></li>
<li><b>Liquidity</b><span class="who">treasury</span><p>Undrawn commitments of all funds: 410 million; available within 30 days 520 million. Funding test passed.</p></li>
<li><b>Year four</b><p>Co-investment of 9 million offered. Rejected: no time to examine it within ten days.</p></li>
</ol>`],
    ],
    deals: {
      co: { w: 740, h: 270, aria: 'Co-investment beside the main fund', nodes: { L: { x: 95, y: 65, label: 'All investors', sub: 'LPs', kind: 'mkt', w: 130 }, M: { x: 370, y: 65, label: 'Main fund', sub: 'blind pool', kind: 'me', w: 130 }, C: { x: 645, y: 135, label: 'Company', sub: '', kind: 'mkt', w: 120 }, S: { x: 95, y: 205, label: 'Selected LPs', sub: '', kind: 'mkt', w: 130 }, V: { x: 370, y: 205, label: 'Co-invest vehicle', sub: 'run by the GP', kind: 'bank', w: 150 } }, edges: [{ from: 'L', to: 'M', label: '2% and 20%', color: 'c1' }, { from: 'M', to: 'C', label: 'majority', color: 'c1' }, { from: 'S', to: 'V', label: 'low fees', color: 'c2' }, { from: 'V', to: 'C', label: 'remainder', color: 'c2' }], caption: 'The company costs more than the main fund may invest in a single deal; the vehicle covers the remainder.' },
    },
    viz: { gap: vizGap, ilpa: vizIlpa, water: vizWater, hurdle: vizHurdle, side: vizSide, co: vizCo, opt: vizOpt, sec: vizSec },
    qa: [
      ['Why can neither the illiquidity premium nor tax explain the preference of large institutions for private equity funds? What explanation remains?', 'Measured illiquidity premia are small compared with total fees, and most large institutions are tax-exempt. What remains is the view that private partnerships are a superior form of governance: concentrated ownership, strong incentives, freedom of action and active influence create more value than listed companies. This helps only investors who can identify managers with such skills.', ['premium vs fees', 'tax-exempt', 'governance']],
      ['State ILPA’s three guiding principles and give an example of each.', 'Alignment of interest: whole-fund waterfall, clawback, substantial own contribution. Governance: key person clause, removal of the manager, advisory committee for conflicts. Transparency: disclosure of fees, credit lines, and returns gross and net of carry.', ['alignment', 'governance', 'transparency']],
      ['What are side letters? Name five typical subjects.', 'Individual agreements between the manager and single investors modifying the terms of the main contract. Subjects: most favoured nation treatment, fees, reporting, confidentiality and use of name, excuse rights, co-investment, ESG, transfer of interests, and support for credit facilities.', ['individual agreement', 'five subjects', 'MFN explained']],
      ['Discuss co-investments from the point of view of the investor and the manager, including the empirical evidence.', 'Investor: lower or no fees, targeted exposure, deeper insight; but concentration, haste, required skills, and adverse selection. Manager: larger deals without over-concentration, and better relations. A study found co-investments offered by managers underperforming funds, while deals sourced independently did better; a likely cause is the offering of very large deals at the peak of the market.', ['investor’s view', 'manager’s view', 'adverse selection']],
      ['How is a secondary stake priced, and why may a discount to net asset value mislead?', 'The buyer projects future calls and distributions of each company, applies fees and waterfall, and discounts at the required return. Discount = (NAV − price)/NAV. NAV is an estimate by the manager using other assumptions and excluding undrawn commitments, so a discount may reflect higher required returns, delay, or outdated values, not a bargain.', ['projection and discounting', 'discount formula', 'limits of NAV']],
    ],
    probs: [
      ['Waterfall and clawback (4 points)', 'Four deals of 25 million each bring 45, 40, 10 and 15 million, in this order. Carry 20%, no preferred return. Carry under deal by deal, carry due for the whole fund, clawback? What is missing if only the after-tax amount (tax 40%) is returned, at most?', [
        ['Profits', T`$$+20,\ +15,\ -15,\ -10;\quad \text{total } +10$$`],
        ['Deal by deal', T`$$0.2\cdot(20 + 15) = 7.0$$`],
        ['Due, clawback', T`$$0.2\cdot 10 = 2.0;\quad 7.0 - 2.0 = 5.0$$`],
        ['After tax', T`$$7.0\cdot 0.6 = 4.2 \lt 5.0:\ 0.8\ \text{million missing}$$`]]],
      ['Hurdle (3 points)', 'Capital 100 million for one year, profit 14 million, preferred return 8%, carry 20%. Carry with a soft hurdle and full catch-up, and with a hard hurdle?', [
        ['Soft', T`$$0.2\cdot 14 = 2.8\ \ (\text{catch-up complete from } 8/0.8 = 10)$$`],
        ['Hard', T`$$0.2\cdot(14 - 8) = 1.2$$`],
        ['Difference', T`$$1.6 = 0.2\cdot 8$$`]]],
      ['Co-investment (4 points)', 'Main fund: 40 million, gross return 18%, fees 2% and 20% (after the management fee). Co-investment: 10 million, gross 14%, costs 0.5%. Net returns, overall return? From what gross return does the co-investment pay?', [
        ['Main fund', T`$$18 - 2 - 0.2\cdot 16 = 12.8\%$$`],
        ['Co-investment', T`$$14 - 0.5 = 13.5\%$$`],
        ['Overall', T`$$(40\cdot 12.8 + 10\cdot 13.5)/50 = 12.94\%$$`],
        ['Threshold', T`$$12.8 + 0.5 = 13.3\%$$`]]],
      ['Overcommitment and funding test (4 points)', 'Resources for private equity 200 million, commitments 270 million. Undrawn 150 million; liquid 90 million, expected distributions 45 million. Ratio? Funding test? What if distributions are 60% lower?', [
        ['Ratio', T`$$270/200 = 135\%$$`],
        ['Test', T`$$150 - (90 + 45) = 15\ \text{million short}$$`],
        ['Stress', T`$$150 - (90 + 18) = 42\ \text{million short}$$`],
        ['Assessment', 'Not everything is called at once, but a credit line or slower commitments are needed.']]],
      ['Secondary price (4 points)', 'Net cash flows of a stake in millions: 4, 8, 9, 7, 4 (years 1 to 5). NAV 24. Price and discount at a required return of 16% and 12%?', [
        ['16%', T`$$3.45 + 5.95 + 5.77 + 3.87 + 1.90 = 20.93$$`],
        ['Discount', T`$$(24 - 20.93)/24 = 12.8\%$$`],
        ['12%', T`$$23.07;\quad \text{discount } 3.9\%$$`],
        ['Interpretation', 'Four points of required return change the price by a tenth.']]],
    ],
    vignette: '<p><b>Case.</b> The Arden Hospital Foundation (private equity budget 120 million) examines the fund Castlegate IV. Draft: deal-by-deal waterfall, soft hurdle 8% with full catch-up, carry 20%, 60% credit of portfolio company fees, clawback after tax. In the previous fund the first two deals gained 30 and 10 million, the last two lost 20 and 5 million (equal investments).</p><p>A larger investor has been granted a fee of 1.5% by side letter. Arden has 162 million in commitments. Castlegate also offers a co-investment without fees: a company three times as large as usual; answer within two weeks. Treasurer Ines Mballa proposes selling an old fund interest: NAV 18 million, expected net flows 3, 5, 6, 4 million in the next four years; the bidder demands 15%.</p>',
    mcq: [
      ['Carry paid in the previous fund with deal by deal:', ['8 million', '3 million', '13 million', '5 million'], 0, '20% · 40.'],
      ['Clawback before tax:', ['5 million', '8 million', '3 million', '0'], 0, 'Due: 20% · 15 = 3.'],
      ['Which waterfall would have avoided the problem?', ['the whole-fund waterfall', 'a soft hurdle', 'a higher carry', 'a longer term'], 0, 'It adds gains and losses of all deals before carry is paid. Early winners could then not lead to an overpayment.'],
      ['ILPA recommends that clawback amounts be:', ['gross of tax', 'after tax', 'waived after two years', 'borne by the fund'], 0, 'Investors should receive back the entire excess. After-tax clawback leaves them bearing the manager’s tax.'],
      ['A credit of 60% of portfolio company fees means:', ['the manager keeps 40% in addition to the management fee', 'investors receive 60% of the carry', 'the companies pay nothing', 'the fee falls by 40%'], 0, 'Best practice: 100%.'],
      ['With which clause could Arden claim the 1.5% fee?', ['most favoured nation', 'excuse right', 'lock-step', 'key person'], 0, 'Unless restricted by size.'],
      ['Arden’s overcommitment ratio:', ['135%', '74%', '42%', '162%'], 0, '162 / 120.'],
      ['The greatest warning sign of the offered co-investment:', ['an unusually large deal and a short deadline', 'the missing fees', 'the lead by a known manager', 'the direct holding'], 0, 'Adverse selection.'],
      ['Price of the old interest for the bidder:', ['12.6 million', '18.0 million', '15.7 million', '10.3 million'], 0, '3/1.15 + 5/1.15² + 6/1.15³ + 4/1.15⁴.'],
      ['Discount to NAV:', ['about 30%', 'about 15%', 'about 43%', 'about 5%'], 0, '(18 − 12.6)/18.'],
      ['The discount shows above all:', ['the buyer’s required return and expected flows', 'fraud by the manager', 'that the bidder makes no profit', 'that NAV is always too low'], 0, 'Whoever demands 15% a year pays less than the sum of the expected flows. NAV may still be correct.'],
      ['Which advantage does the buyer have over a primary investor?', ['the companies are already known', 'no fees at all', 'daily liquidity', 'a guaranteed multiple'], 0, 'No blind pool.'],
    ],
    sum: {
      formulas: [['overcommitment', 'commitments / available resources', ''], ['clawback', 'carry paid − carry due', ''], ['catch-up complete', T`$x = \dfrac{kH}{k - c}$`, 'k: catch-up share, c: carry'], ['secondary value', T`$P_0 = \sum CF_t/(1+IRR_{\text{buyer}})^t$`, ''], ['discount', T`$(NAV - P_0)/NAV$`, '']],
      mistakes: [['The illiquidity premium pays the fees.', 'Too small.'], ['Without fees = good deal.', 'Why is it offered?'], ['Discount = bargain.', 'Check the flows.'], ['The secondary market is always open.', 'Narrow in a crisis.']],
      terms: [['recycling', 'calling distributed money again'], ['key person event', 'departure of an important manager'], ['escrow account', 'blocked account as security'], ['broken-deal costs', 'costs of transactions not completed'], ['placement agent', 'paid seller of fund interests'], ['denominator effect', 'share rises because other assets fall']],
      goals: [['Partnership terms', '<a href="#pv-terms">Part 1</a>, T1–T2, P1–P2'], ['Side letters', '<a href="#pv-side">Part 2</a>, T3–T4, P3'], ['Illiquidity', '<a href="#pv-ill">Part 3</a>, P4'], ['Secondary market', '<a href="#pv-sec">Part 4</a>, T5, P5']],
      note: 'Previous: <a href="#/caia2ac/recom">Access to Real Estate and Commodities</a>. Next: <a href="#/caia2ac/listed">Private versus Listed Assets</a>. Basics of funds, J-curve and subscription lines: <a href="#/caia1pe/funds">Private Equity Funds</a>.',
    },
    defs: { P: ['Price of the stake', 'value for the buyer'], CF: ['Net cash flow in year t', 'distribution less call'], I: ['Required return of the buyer', ''], N: ['Net asset value', 'reported by the manager'], T: ['Remaining life', 'in years'], x: ['Profit from which the catch-up is complete', ''], H: ['Preferred return in money', ''], k: ['Catch-up share of the manager', ''], c: ['Carried interest rate', ''], O: ['Overcommitment ratio', ''] },
    symbols: [['P_0', 'P'], ['CF_t', 'CF'], [/IRR_\{?\\text\{buyer\}\}?/, 'I'], [T`\text{NAV}`, 'N'], ['NAV', 'N'], ['T', 'T'], ['x', 'x'], ['H', 'H'], ['k', 'k'], ['c', 'c'], [T`\text{OCR}`, 'O']],
    terms: [['clawback', 'Repayment of excess carried interest.'], ['catch-up', 'Phase in which the manager receives most of the profit until the agreed share is reached.'], ['adverse selection', 'The better informed party offers mainly the poorer goods.'], ['J-curve', 'Initially negative, later positive value development.'], ['vintage', 'Year in which a fund starts.'], ['escrow', 'Blocked account as security.'], ['credit line', 'Agreed loan that can be drawn when needed.']],
  });
})();
