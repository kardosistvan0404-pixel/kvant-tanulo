/* CFA Level III · Performance Measurement · Overview of the GIPS Standards
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  const vizDisc = root => caseLab(root, 'Into a composite or not?', 'The client’s rules matter only if they hinder the intended strategy.', [
    ['Large-cap shares, fee-paying. The client excludes tobacco (1% of the index).', 0, '', 'Hardly affects the strategy: remains discretionary.'],
    ['The client has to approve every trade.', 1, '', 'The manager cannot decide.'],
    ['The client forbids selling the founder’s shares, 45% of the portfolio.', 1, '', 'Alternative: only the rest is included, as a separate discretionary part.'],
    ['Discretionary portfolio of a charity, the fee is waived.', 2, '', 'Non-fee-paying: may be included, with disclosure.'],
    ['Results of a strategy calculated backwards on a computer.', 1, '', 'Simulated results never go into a composite.'],
    ['Domestic mid-cap shares; the client forbids derivatives. The strategy never uses them.', 0, '', 'The restriction is irrelevant.'],
    ['The client withdraws a quarter of the assets every quarter, so much cash must be kept.', 1, '', 'Cash flows may also remove discretion.'],
  ], ['Must be included', 'Must not', 'May be included']);

  const vizFirm = root => caseLab(root, 'Allowed or not?', 'The claim of compliance', [
    ['“Our global share composite complies with the GIPS standards.”', 1, '', 'Only the whole firm can comply, not one product.'],
    ['“We comply with the standards, except for the valuation of our real estate.”', 1, '', 'There is no partial compliance.'],
    ['The institutional division of a bank, with its own team, process and market presence, claims compliance as a separate firm.', 0, '', 'It is held out to the public as a distinct business entity.'],
    ['A producer of performance software writes: “GIPS-compliant program”.', 1, '', 'Only managers of real assets and asset owners competing for business may claim.'],
    ['After a merger the firm recalculates past years so that the picture is nicer.', 1, '', 'Changes in organisation must not change past performance.'],
    ['Local law prescribes something else; the firm follows the law and discloses the conflict.', 0, ''],
  ], ['Allowed', 'Not allowed']);

  function vizTwr(root) {
    const f = frame(root, 'Three ways to a monthly return', 'Start: 100. One deposit in a month of 30 days. How exact is the estimate?');
    const c = slider(f.ctr, { label: 'Deposit', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Day of the deposit', min: 1, max: 29, step: 1, value: 12, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Return before the deposit', min: -0.2, max: 0.2, step: 0.01, value: -0.08, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Return after it', min: -0.2, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const V = 100 * (1 + a.value), E = (V + c.value) * (1 + b.value), tw = (1 + a.value) * (1 + b.value) - 1, w = (30 - d.value) / 30, md = (E - 100 - c.value) / (100 + c.value * w);
      let lo = -0.9, hi = 1.5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; 100 * (1 + m) + c.value * (1 + m) ** w > E ? hi = m : lo = m; }
      const X = linspace(0, d.value, 20).map(x => [x, 100 * (1 + a.value) ** (x / d.value)]).concat(linspace(d.value, 30, 20).map(x => [x, (V + c.value) * (1 + b.value) ** ((x - d.value) / (30 - d.value))]));
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Day', format: n0 }, y: { domain: [0, 280], label: 'Portfolio value', format: n0 }, series: [{ type: 'area', data: X, color: C1, opacity: 0.2 }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'vline', value: d.value, color: C3 }] });
      f.out.innerHTML = `<span>True time-weighted: <b>${p2(tw)}</b></span><span>Modified Dietz: <b>${p2(md)}</b></span><span>Modified IRR: <b>${p2(lo)}</b></span><span>Error of Dietz: <b>${p2(md - tw)}</b></span>`;
      explain(f.calc, [
        ['True time-weighted return: valuation on the day of the cash flow, linking:', T`${F(1 + a.value, 2)}\cdot ${F(1 + b.value, 2)} - 1 = ${P(tw, 2)}`],
        ['Weight of the deposit: how long was it there?', T`w = \frac{30 - ${d.value}}{30} = ${F(w, 2)}`],
        ['Modified Dietz: no valuation in the middle:', T`\frac{${F(E, 2)} - 100 - ${c.value}}{100 + ${F(w, 2)}\cdot ${c.value}} = ${P(md, 2)}`],
        ['Modified IRR: the rate with which the starting value and the deposit give the final value:', T`100(1+r) + ${c.value}(1+r)^{${F(w, 2)}} = ${F(E, 2)}\ \Rightarrow\ r = ${P(lo, 2)}`],
        ['If the cash flow is small, or the market is calm, the difference is negligible. For large cash flows valuation is therefore obligatory.', null],
      ]);
    }
    upd();
  }

  const vizCalc = root => caseLab(root, 'What do the calculation rules say?', '', [
    ['Four months’ return: 5%, presented as 15.8% annualised.', 1, '', 'Returns of less than a year must not be annualised.'],
    ['The return of the share part is shown without the 6% cash held.', 1, '', 'Cash belongs in total return, even if somebody else manages it.'],
    ['Portfolio of illiquid shares, valued at the last price of three months ago.', 1, '', 'Fair value on the date of measurement is needed.'],
    ['Closed-end private equity fund, the manager calls capital; money-weighted return since inception.', 0, '', 'Control over cash flows + closed end: money-weighted is allowed.'],
    ['Return calculated after actual transaction costs.', 0, ''],
    ['A bundled fee of 1.5% also includes trading; the trading part is unknown. Gross return: reduced by the whole bundled fee.', 0, '', 'If it cannot be separated, the whole has to be deducted (or the part containing it).'],
    ['The firm leaves out valuation at a large cash flow, because the market was calm.', 1, '', 'Own written policy must always be followed.'],
    ['A bond is valued without accrued interest.', 1, ''],
  ], ['Complies', 'Violation']);

  const vizFv = root => caseLab(root, 'Which level of the valuation hierarchy?', 'Always the highest available one.', [
    ['Share traded every second: today’s closing price.', 0, ''],
    ['A bond which did not trade; similar bonds of the same issuer trade actively.', 1, ''],
    ['The same bond had one trade two weeks ago in a thin market.', 2, ''],
    ['Swap: valued from observable yield curves and spreads.', 3, ''],
    ['Share of a start-up company: own cash flow model.', 4, '', 'Subjective, unobservable inputs: last resort.'],
  ], ['Quoted price, active market', 'Similar, active market', 'Inactive market', 'Observable inputs', 'Unobservable inputs']);

  function vizComp(root) {
    const f = frame(root, 'Return of a composite: three methods', 'Three portfolios, a month of 30 days. Portfolio B receives a deposit.');
    const c = slider(f.ctr, { label: 'Deposit into B, million', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Day', min: 1, max: 29, step: 1, value: 6, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Return of B', min: -0.05, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const w = (30 - d.value) / 30, V = [100, 60, 40], R = [0.02, r.value, 0.01], W = [100, 60 + w * c.value, 40], E = V.map((v, i) => v + W[i] * R[i] + (i === 1 ? c.value : 0)), s = a => a.reduce((x, y) => x + y, 0);
      const m1 = s(V.map((v, i) => v * R[i])) / s(V), m2 = s(W.map((v, i) => v * R[i])) / s(W), m3 = (s(E) - s(V) - c.value) / (s(V) + w * c.value), eq = s(R) / 3;
      f.plot.innerHTML = table(['Portfolio', 'Start', 'Weighted', 'End', 'Return'], ['A', 'B', 'C'].map((k, i) => [k, n0(V[i]), n1(W[i]), n1(E[i]), p1(R[i])]).concat([['Total', n0(s(V)), n1(s(W)), n1(s(E)), '']]), [3]);
      f.out.innerHTML = `<span>By starting value: <b>${p2(m1)}</b></span><span>With cash flows: <b>${p2(m2)}</b></span><span>Aggregate: <b>${p2(m3)}</b></span><span>Simple average (not allowed): <b>${p2(eq)}</b></span>`;
      explain(f.calc, [
        ['1. Weights from the starting value:', T`\frac{100\cdot 2\% + 60\cdot ${FP(r.value * 100, 1)}\% + 40\cdot 1\%}{200} = ${P(m1, 2)}`],
        ['2. Starting value + time-weighted cash flow:', T`\frac{100\cdot 2\% + ${F(W[1], 1)}\cdot ${FP(r.value * 100, 1)}\% + 40\cdot 1\%}{${F(s(W), 1)}} = ${P(m2, 2)}`],
        ['3. Aggregate: as if it were one portfolio:', T`\frac{${F(s(E), 2)} - 200 - ${c.value}}{${F(s(W), 1)}} = ${P(m3, 2)}`],
        ['Methods 2 and 3 agree here because each portfolio’s return is itself a Modified Dietz return.', null],
      ]);
    }
    upd();
  }

  const vizMove = root => caseLab(root, 'What happens to the portfolio?', '', [
    ['New client, money arrived on 10 March; written policy: from the next full month.', 0, '', 'April. The policy is specific to the composite and consistent.'],
    ['The client ends the contract on 20 May; from that day only liquidation. Monthly composite.', 1, '', 'Included up to the last full period under discretion: April. The history stays.'],
    ['The portfolio had a bad year, the manager would move it to another composite.', 2, '', 'Only a documented change of mandate or redefinition of the composite allows it.'],
    ['The client changes from mid-cap to large-cap shares, in writing.', 3, '', 'Its earlier history remains in the old composite.'],
    ['The value falls below the 5 million minimum of the composite.', 1, '', 'Removed from then on; its past stays. If it is suited to another composite, it goes there.'],
    ['Deposit of 60% of the value into an emerging bond portfolio.', 4, '', 'Significant cash flow: removal by policy, or a temporary new account.'],
  ], ['Enter the composite', 'Leave, history stays', 'Not allowed to move', 'Move to another one', 'Temporary removal']);

  function vizDispr(root) {
    const f = frame(root, 'Internal dispersion', 'Eight portfolios of the same composite, whole-year returns.');
    const s = slider(f.ctr, { label: 'Differences between portfolios', min: 0, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Surplus of one outlier (portfolio 8)', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const A = [120, 80, 60, 45, 30, 25, 20, 10], D = [0.002, -0.003, 0.004, -0.005, 0.001, 0.006, -0.004, -0.001];
    function upd() {
      const R = D.map((d, i) => 0.07 + d * s.value + (i === 7 ? o.value : 0)), m = R.reduce((a, b) => a + b, 0) / 8, eq = Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / 7), S = 390, ma = R.reduce((a, b, i) => a + b * A[i] / S, 0), aw = Math.sqrt(R.reduce((a, b, i) => a + A[i] / S * (b - ma) ** 2, 0)), hi = Math.max(...R), lo = Math.min(...R);
      draw(f.plot, { height: 200, autoFit: false, x: { domain: [0, 130], label: 'Size of portfolio, million', format: n0 }, y: { domain: [0.04, 0.19], label: 'Return', format: p0 }, series: [{ type: 'hline', value: ma, color: C3 }, { type: 'points', data: R.map((r, i) => [A[i], r]), color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Highest / lowest: <b>${p2(hi)} / ${p2(lo)}</b></span><span>Range: <b>${p2(hi - lo)}</b></span><span>Equal-weighted deviation: <b>${p2(eq)}</b></span><span>Asset-weighted: <b>${p2(aw)}</b></span>`;
      explain(f.calc, [
        ['Equal-weighted, dividing by n − 1:', T`\sqrt{\frac{\sum(r_i - ${P(m, 2)})^2}{7}} = ${P(eq, 2)}`],
        ['Asset-weighted, around the asset-weighted mean:', T`\sqrt{\sum w_i(r_i - ${P(ma, 2)})^2} = ${P(aw, 2)}`],
        ['A small outlier increases the range and the equal-weighted figure strongly, the asset-weighted one hardly.', null],
        ['Obligatory if there are at least six portfolios for the whole year. A large value means: the composite may be defined too broadly.', null],
      ]);
    }
    upd();
  }

  const vizPort = root => caseLab(root, 'May the past be brought along?', 'A team moves to a new firm.', [
    ['The whole team comes, the process is unchanged and independent, all records are there, no interruption.', 0, '', 'All four conditions are met: it may be linked.'],
    ['The team comes, but the records remained with the old firm.', 1, '', 'Without records nothing can be supported.'],
    ['Three of the five decision-makers stayed; the process is now led by a committee of the new firm.', 1, ''],
    ['People, process and records are fine, but there was a break of seven months.', 2, '', 'May be shown, but not linked across the break.'],
  ], ['Can be linked', 'Cannot be used', 'Shown separately, not linked']);

  KT.chapter({
    id: 'cfa3perf/gips', level: 'III',
    kicker: 'CFA Level III · Performance Measurement',
    title: 'Overview of the Global Investment Performance Standards',
    lead: 'There are many honest-looking ways to make a result nicer: the best client, the best three years, the gross return. The GIPS standards close these doors with one simple idea: everything that belongs to a strategy has to be shown, calculated in the same way.',
    tex: T`R = \frac{V_1 - V_0 - CF}{V_0 + \sum \htmlClass{c-prem}{w_i} \htmlClass{c-beta}{CF_i}}`,
    legend: [['c-beta', 'external cash flow'], ['c-prem', 'share of time in the portfolio']],
    story: [
      ['gi-basic', '<rect x="16" y="10" width="88" height="46" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 34 L52 46 L86 20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Fundamentals', 'Firm and discretion'],
      ['gi-calc', '<path d="M12 48 L46 30 V16 L106 8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M46 56 V8" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="4 4"/>', 'Calculation', 'Cash flows, cost, value'],
      ['gi-comp', '<rect x="12" y="10" width="26" height="18" fill="currentColor"/><rect x="12" y="36" width="26" height="18" fill="currentColor"/><path d="M42 19 H58 M42 45 H58" stroke="currentColor" stroke-width="3"/><rect x="62" y="14" width="46" height="36" rx="4" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Composites', 'Who enters, who leaves?'],
      ['gi-rep', '<rect x="32" y="6" width="56" height="52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 18 H78 M42 28 H78 M42 38 H66" stroke="currentColor" stroke-width="3"/><circle cx="80" cy="48" r="9" fill="var(--hero-accent)"/>', 'Report', 'Presentation, verification'],
    ],
    secs: [
      ['gi-theory', 'Theory', 'Theory: why does the past need rules?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>GIPS</b><p>Voluntary ethical standards of calculating and presenting performance.</p></div>
<div><b>Firm</b><p>Entity held out to the public as a distinct business.</p></div>
<div><b>Discretion</b><p>The manager can really carry out the strategy.</p></div>
<div><b>Composite</b><p>All portfolios managed with the same strategy, together.</p></div>
<div><b>Segregated account</b><p>Portfolio of a single client.</p></div>
<div><b>Pooled fund</b><p>Common fund of many investors.</p></div>
<div><b>External cash flow</b><p>Capital paid in or out of the portfolio.</p></div>
<div><b>Verification</b><p>Independent review of the whole firm’s policies.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1987 a committee of American analysts led by <b>Claude Rosenberg</b> proposed the first performance presentation standards, since every manager showed their results as they liked. The North American rules came into force in 1993, and the first global version was published in <b>1999</b>. In 2010 the monthly valuation, in 2020 the separate chapters for firms, asset owners and verifiers were added. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Fair representation and full disclosure. Whoever claims compliance does so for the whole firm, meets every requirement, and includes every fee-paying discretionary account in at least one composite. So the bad ones cannot be left out.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Input data are correct.</b> A perfect formula with a wrong valuation gives a wrong return.</p>
<p><b>2. The firm follows its own policies.</b> Much is left to the firm; consistency is the guarantee.</p>
<p><b>3. The reader compares.</b> Standards do not say which manager is good, only that numbers are comparable.</p>
<p><b>4. Compliance is voluntary.</b> Law always has priority; the conflict must be disclosed.</p>
</div>`],
      ['gi-basic', 'Fundamentals', 'Goals, the firm, and discretion', T`
<p><b>Who benefits?</b> Clients get comparable, complete numbers and better questions; managers get a passport to foreign markets, better internal control and credibility.</p>
<viz firm>
<p><b>Total firm assets</b> are the fair value of everything for which the firm is responsible: discretionary and non-discretionary, fee-paying or not, also assets given to sub-advisors the firm has chosen. Advice-only assets do not count.</p>
<viz disc>
<table class="t"><tr><th>Fundamental requirement</th></tr>
<tr><td>At least five years of compliant history before the claim (or since inception, if shorter)</td></tr>
<tr><td>Written policies and records supporting everything</td></tr>
<tr><td>GIPS Report for every prospective client, updated at least every twelve months</td></tr>
<tr><td>List of composites, including those terminated in the last five years, for anybody who asks</td></tr>
<tr><td>Correction of material errors, and sending the corrected report to those who received the wrong one</td></tr>
<tr><td>No false or misleading statement</td></tr></table>`],
      ['gi-calc', 'Calculation', 'How is return calculated?', T`
<viz twr>
<viz calc>
<table class="t"><tr><th></th><th>Time-weighted</th><th>Money-weighted</th></tr>
<tr><td>Whose decision is measured?</td><td>the manager’s investment decisions</td><td>also the timing of cash flows</td></tr>
<tr><td>When?</td><td>basic rule</td><td>if the firm controls cash flows, and the fund is closed-end, of fixed life or commitment, or largely illiquid</td></tr>
<tr><td>Valuation</td><td>monthly and at large cash flows (since 2010)</td><td>at least yearly, and at the end of the period</td></tr></table>
<ul>
<li><b>Gross of fees</b> = after transaction costs. <b>Net of fees</b> = management fee (and performance fee) is deducted, too.</li>
<li><b>Custody fees</b> are not transaction costs.</li>
<li>For private investments the costs of deals that were <b>not completed</b> do not belong to transaction costs.</li>
<li>Subscription line of credit: money-weighted return may look nicer, so the effect has to be made visible: returns with and without it.</li>
</ul>
<viz fv>`],
      ['gi-comp', 'Composites', 'Composites: definition, return, entry and exit', T`
<p><b>Definition:</b> by mandate, asset class, style, benchmark or risk/return target. Too few composites hide large differences; too many are confusing and may reveal clients.</p>
<viz comp>
<viz move>
<div class="note">The most frequent trap: a terminated portfolio leaves, but its <b>past stays</b>. If it were deleted, only survivors would remain, and the average would be too nice.</div>
<viz dispr>`],
      ['gi-rep', 'Report', 'GIPS Report, portability, verification', T`
<table class="t"><tr><th>Must be shown (time-weighted)</th><th>Detail</th></tr>
<tr><td>Annual returns of composite and benchmark</td><td>at least 5 years, growing to 10</td></tr>
<tr><td>Number of portfolios</td><td>if there are six or more</td></tr>
<tr><td>Assets of composite and of firm</td><td>at every year-end</td></tr>
<tr><td>Internal dispersion</td><td>if at least six portfolios were in it all year</td></tr>
<tr><td>Three-year annualised standard deviation</td><td>composite and benchmark, from monthly returns</td></tr>
<tr><td>Disclosures</td><td>definition of the firm and composite, benchmark, currency, gross/net, fee schedule, date of creation and inception, use of leverage and derivatives</td></tr></table>
<viz port>
<deal ver>
<p><b>Verification</b> is recommended, not obligatory. It is done by an independent third party, for the whole firm. It gives assurance on whether the policies on composites, calculation, presentation and distribution were designed in compliance and implemented firm-wide. It gives <b>no</b> assurance about any single report; for that there is a separate performance examination.</p>`],
      ['gi-prac', 'In practice', 'How is it done in practice? The road to the first claim', T`
<ol class="steps">
<li><b>Define the firm</b><span class="who">management</span><p>Which entity, which brand names, from when?</p></li>
<li><b>List of all portfolios</b><p>214 accounts since 2021, also those terminated.</p></li>
<li><b>Discretion</b><span class="who">performance team + lawyer</span><p>31 are non-discretionary; reason is recorded for each.</p></li>
<li><b>Composites</b><p>From the marketing material and the investment process: nine.</p></li>
<li><b>Policies</b><p>Large cash flow: 10% for shares, 5% for emerging bonds. New account: next full month.</p></li>
<li><b>Data</b><p>Monthly values, missing prices, fees: five years calculated back.</p></li>
<li><b>Reports and list</b><p>All composites, disclosures; who received what?</p></li>
<li><b>Notice, verification</b><p>The compliance notification is submitted to the CFA Institute; then an independent verifier.</p></li>
</ol>`],
    ],
    deals: {
      ver: { w: 740, h: 250, aria: 'Relations between firm, prospective client and verifier', nodes: { F: { x: 110, y: 60, label: 'Firm', sub: 'claims compliance', kind: 'me', w: 150 }, C: { x: 630, y: 60, label: 'Prospect', sub: 'compares', kind: 'mkt', w: 130 }, V: { x: 370, y: 185, label: 'Verifier', sub: 'independent', kind: 'bank', w: 140 } }, edges: [{ from: 'F', to: 'C', label: 'GIPS Report', color: 'c1' }, { from: 'F', to: 'V', label: 'policies, data', color: 'c2', lane: 1 }, { from: 'V', to: 'F', label: 'opinion', color: 'c3', lane: 1 }], caption: 'The firm itself is responsible for compliance; the verifier cannot take it over, and does not check a single number for the prospect.' },
    },
    viz: { disc: vizDisc, firm: vizFirm, twr: vizTwr, calc: vizCalc, fv: vizFv, comp: vizComp, move: vizMove, dispr: vizDispr, port: vizPort },
    qa: [
      ['Why must a terminated portfolio’s past stay in the composite?', 'Because the composite shows what clients of the strategy really achieved. If those who left were deleted, mostly the successful would remain, and survivorship bias would improve the past. So the portfolio is included up to its last full measurement period under discretion, and its history is never removed.', ['real experience', 'survivorship bias', 'last full period']],
      ['When does a client’s restriction make a portfolio non-discretionary?', 'When it hinders the manager in carrying out the intended strategy. A ban on derivatives does not matter where they are not used; the need for prior approval of each trade, a large untouchable position, or continuous large withdrawals do matter. The firm must define discretion in writing and apply it consistently.', ['hinders the strategy', 'examples', 'written, consistent']],
      ['Why is time-weighted return the basic rule, and when is money-weighted return allowed?', 'Time-weighted return removes the effect of deposits and withdrawals decided by clients, so it measures only the manager. If the manager decides about cash flows, and the vehicle is closed-end, has fixed life or commitment, or is largely illiquid, their timing is also part of performance, so the money-weighted one may be shown.', ['removes client’s cash flows', 'control of the manager', 'closed-end or illiquid']],
      ['What does verification say, and what not?', 'It says that the firm’s policies on composites, calculation, presentation and distribution have been designed in compliance with the standards and implemented on a firm-wide basis. It does not say that a given composite’s figures are exact; that is the task of a performance examination. It must be done by an independent third party.', ['policies, firm-wide', 'no single report', 'independent']],
      ['Under what conditions may past performance be brought to a new firm?', 'Substantially all decision-makers are employed by the new firm, the process remains substantially intact and independent, there are records supporting performance, and there is no break in the track record. If only the last is missing, the past may be presented, but not linked.', ['people, process, records', 'no break', 'show without linking']],
    ],
    probs: [
      ['Calculate time-weighted return and Modified Dietz (5 points)', 'Value on 31 March: 500. On 11 April a deposit of 100 arrives; the value is then 630, including it. On 30 April: 650. Calculate the monthly return in both ways.', [
        ['Before the deposit', T`$$530/500 = 1.06$$`],
        ['After it', T`$$650/630 = 1.0317$$`],
        ['Time-weighted', T`$$1.06\cdot 1.0317 - 1 = 9.37\%$$`],
        ['Weight', T`$$w = (30-11)/30 = 0.633$$`],
        ['Dietz', T`$$\frac{650 - 500 - 100}{500 + 63.3} = 8.88\%$$`]]],
      ['Calculate a composite’s return (4 points)', 'A: start 200, return 3%. B: start 50, return 6%, a deposit of 50 after 9 days of a 30-day month. Calculate it with starting values, and with cash flows, too.', [
        ['Starting values', T`$$\frac{200\cdot 3 + 50\cdot 6}{250} = 3.60\%$$`],
        ['Weighted capital of B', T`$$50 + 0.7\cdot 50 = 85$$`],
        ['With cash flows', T`$$\frac{200\cdot 3 + 85\cdot 6}{285} = 3.89\%$$`]]],
      ['Internal dispersion (4 points)', 'Six portfolios: 8, 9, 10, 10, 11, 12%. Calculate the range and the equal-weighted standard deviation. What does a high value suggest?', [
        ['Range', T`$$12 - 8 = 4\%$$`],
        ['Deviation', T`$$\sqrt{\frac{4+1+0+0+1+4}{5}} = 1.41\%$$`],
        ['High', 'The strategy is not carried out uniformly, or the composite is too broad.']]],
      ['Identify the violations (5 points)', 'A firm’s material: “Our growth composite is GIPS-compliant. The twelve clients who left are not included. Return of the first seven months, annualised: 24%. Before 2022: results of our model.” List them and correct them.', [
        ['1', 'Only the whole firm can comply.'],
        ['2', 'Terminated portfolios’ past must stay.'],
        ['3', 'A partial year must not be annualised.'],
        ['4', 'Simulated results must not be linked to real ones; at most as supplemental information, labelled.']]],
      ['Determine the periods (3 points)', 'Monthly composite; policy: a new account enters from the beginning of the next full month, a terminated one leaves after its last full month. Client K’s money arrives on 14 February, and notice arrives on 9 November, with an immediate ban on trading. First and last month?', [
        ['First', 'March.'],
        ['Last', 'October.'],
        ['Then', 'The history from March to October stays in the composite.']]],
    ],
    vignette: '<p><b>Case.</b> Perpetua Lindqvist leads the performance team of Harrow Vale, an investment firm preparing for its first claim of GIPS compliance. The firm was founded nine years ago. Its real estate team works under its own brand, with its own process and offices, but the board wants one firm.</p><p>Account 1: European shares; the client excludes arms makers (2% of the index). Account 2: the client approves every transaction. Account 3: European shares of the firm’s own pension plan, without a fee. Account 4 gave notice on 18 June and stopped trading the same day.</p><p>The European composite has five portfolios this year; last year it had eight all year. For June: composite A started with 300 and returned 2%, B with 100 and 4%; there were no cash flows. A portfolio worth 80 received 20 on day 10 (30-day month) and ended at 105. The marketing department would like to show three years, “since the first two were weak”, and write “verified, so the figures of the composite are guaranteed”.</p>',
    mcq: [
      ['Account 1:', ['has to be included in the composite', 'is non-discretionary', 'may be included optionally'], 0, 'The exclusion hardly affects the strategy.'],
      ['Account 2:', ['must not be included in any composite', 'has to be included', 'may be included with disclosure'], 0, 'Composites contain only discretionary portfolios. If the client has to approve every trade, the result does not show the ability of the firm.'],
      ['Account 3:', ['may be included', 'must not be included', 'must be the only one in its composite'], 0, 'Non-fee-paying, discretionary.'],
      ['Account 4 in a composite with monthly returns is included last in:', ['May', 'June', 'December'], 0, 'May is the last complete month under management. Portfolios are included up to the last full measurement period in which the firm had discretion.'],
      ['Assets of account 2 in total firm assets:', ['are included', 'are not included', 'are included at half value'], 0, 'Non-discretionary ones count, too.'],
      ['Internal dispersion has to be shown:', ['for last year, but not for this year', 'for both years', 'for neither year'], 0, 'At least six portfolios for the whole year.'],
      ['Return of composites A and B together in June:', ['2.5%', '3.0%', '2.0%'], 0, '(300·2 + 100·4)/400.'],
      ['Modified Dietz return of the third portfolio:', ['5.36%', '5.00%', '31.25%'], 0, '5/(80 + 20·2/3).'],
      ['How many years must the first report show at least?', ['five', 'three', 'nine'], 0, 'Five years are required at first, then one more each year up to ten. As the firm is nine years old, five are available, weak ones included.'],
      ['The statement about verification is:', ['wrong: verification gives no assurance about a single composite', 'right, if the verifier is independent', 'right, if it is repeated every year'], 0, 'Verification examines whether policies for composites and performance are suitable and implemented across the firm. A single composite would need a performance examination.'],
      ['If the real estate team is part of the firm and does not meet the valuation rules:', ['the firm cannot claim compliance', 'the firm may claim with an exception', 'only its share composites comply'], 0, 'Compliance can only be claimed for the whole firm. The solution would be to define the real estate team, which is presented separately, as its own firm.'],
      ['For real estate funds of a closed-end form where the firm calls the capital:', ['money-weighted return may be presented', 'only time-weighted return is allowed', 'no return has to be presented'], 0, 'If the manager determines when money flows in, the timing is part of its performance, and only a money-weighted return captures it.'],
    ],
    sum: {
      formulas: [['time-weighted', T`$\prod(1+r_t) - 1$`, 'valuation at each flow'], ['Modified Dietz', T`$\frac{V_1 - V_0 - CF}{V_0 + \sum w_iCF_i}$`, ''], ['weight of a flow', T`$\frac{CD - D_i}{CD}$`, 'end-of-day flow'], ['composite', T`$\frac{\sum V_{0,j}\,r_j}{\sum V_{0,j}}$`, 'or with flows'], ['equal-weighted', T`$\sqrt{\frac{\sum(r_i - \bar r)^2}{n-1}}$`, 'dispersion'], ['asset-weighted', T`$\sqrt{\sum w_i(r_i - \bar r_w)^2}$`, 'dispersion']],
      mistakes: [['One product can be compliant.', 'Only the firm as a whole.'], ['A terminated client disappears.', 'The history stays.'], ['Verification guarantees the numbers.', 'It speaks about policies.'], ['Cash managed by others can be left out.', 'It belongs in total return.']],
      terms: [['large cash flow', 'size defined by the firm, above which the portfolio has to be revalued'], ['significant cash flow', 'client’s cash flow that temporarily prevents the strategy'], ['carve-out', 'part of a portfolio, shown as an own strategy'], ['supplemental information', 'additional performance information beyond the requirements'], ['portability', 'bringing a track record to a new firm'], ['performance examination', 'detailed test of one composite or fund']],
      goals: [['Goals, firm, discretion', '<a href="#gi-basic">Part 1</a>, T2'], ['Return calculation, fees, valuation', '<a href="#gi-calc">Part 2</a>, T3, P1'], ['Composites: return, definition, entry and exit', '<a href="#gi-comp">Part 3</a>, T1, P2–P3, P5'], ['Presentation, portability, verification', '<a href="#gi-rep">Part 4</a>, T4–T5, P4']],
      note: 'The same in 2026 and in 2027. The rules follow the 2020 edition for firms. Previous: <a href="#/cfa3perf/manager">Investment Manager Selection</a>. Next: <a href="#/cfa3der/options">Options Strategies</a>.',
    },
    defs: { V: ['Value of the portfolio', '0: beginning, 1: end of the period.'], c: ['External cash flow', 'Positive: paid in.'], w: ['Weight', 'For a cash flow: share of the period; for a portfolio: share of the assets.'], r: ['Return', ''], D: ['Days', 'CD: days in the period; D: days until the cash flow.'], n: ['Number of portfolios', ''] },
    symbols: [['V_1', 'V'], ['V_0', 'V'], [T`V_{0,j}`, 'V'], ['CF', 'c'], ['CF_i', 'c'], ['w_i', 'w'], ['w', 'w'], ['r_i', 'r'], ['r_t', 'r'], ['r_j', 'r'], ['r', 'r'], ['R', 'r'], [T`\bar r`, 'r'], [T`\bar r_w`, 'r'], ['CD', 'D'], ['D_i', 'D'], ['n', 'n']],
    terms: [['fair value', 'Price in an orderly transaction between willing parties.'], ['benchmark', 'Yardstick reflecting the strategy.'], ['annualised', 'Converted to one year.'], ['survivorship bias', 'Distortion because only survivors are seen.'], ['Subscription line of credit', 'Loan of a fund, used before capital is called.'], ['bundled fee', 'One fee for several services.'], ['custody', 'Safekeeping of securities.']],
  });
})();
