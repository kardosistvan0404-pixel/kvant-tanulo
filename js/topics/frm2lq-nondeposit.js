/* FRM Part II · Liquidity and Treasury Risk · Managing Nondeposit Liabilities
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSrc(root) {
    caseLab(root, 'Which source of nondeposit funds?', 'All are bought on a market, not collected from customers.', [
      ['Overnight loan between banks of balances at the central bank', 0, 'Federal funds', 'Fast, unsecured, for one day mostly.'],
      ['Sale of government bonds with an agreement to buy them back tomorrow', 1, 'Repurchase agreement', 'Secured, slightly cheaper.'],
      ['One-million certificate of a bank, tradable, with a term of 90 days', 2, 'Negotiable CD', 'Interest on a 360-day basis, usually a fixed maturity.'],
      ['Dollar deposits at a branch in London', 3, 'Eurocurrency deposits', 'Money from outside the US.'],
      ['Unsecured notes of the holding company with a term of up to 270 days', 4, 'Commercial paper', 'Only for well-known addresses.'],
      ['Loan of a regional mortgage loan bank against mortgages', 5, 'FHLB advance', 'Terms from overnight to over 20 years.'],
    ], ['Fed funds', 'Repo', 'Negotiable CD', 'Eurodollars', 'Commercial paper', 'FHLB']);
  }

  function vizGap(root) {
    const f = frame(root, 'Available funds gap', 'How much must be raised in the coming week? Millions.');
    const l = slider(f.ctr, { label: 'New loans', min: 0, max: 400, step: 5, value: 150, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Securities to be bought', min: 0, max: 200, step: 5, value: 75, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Expected drawing on credit lines', min: 0, max: 300, step: 5, value: 135, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Expected new deposits', min: -100, max: 400, step: 5, value: 185, format: s0 }, upd);
    const r = slider(f.ctr, { label: 'Reserve for errors in the forecast', min: 0, max: 100, step: 5, value: 10, format: n0 }, upd);
    function upd() {
      const u = l.value + s.value + c.value, g = u - d.value, m = Math.max(u, 1);
      f.plot.innerHTML = bars([{ label: 'Loans', off: 0, w: 100 * l.value / m, color: C2, text: n0(l.value) }, { label: 'Securities', off: 100 * l.value / m, w: 100 * s.value / m, color: C2, text: n0(s.value) }, { label: 'Credit lines', off: 100 * (l.value + s.value) / m, w: 100 * c.value / m, color: C2, text: n0(c.value) }, { label: 'Deposits', off: 0, w: Math.max(0, Math.min(100, 100 * d.value / m)), color: C1, text: s0(d.value) }]);
      f.out.innerHTML = `<span>Available funds gap: <b>${s0(g)}</b></span><span>To raise: <b>${n0(Math.max(0, g + r.value))}</b></span>`;
      explain(f.calc, [['', T`(${l.value} + ${s.value} + ${c.value}) - ${FP(d.value, 0)} = ${F(g, 0)};\quad + ${r.value} = ${F(g + r.value, 0)}`], ['The gap decides the amount; cost, risk, maturity and size of the bank decide the source.', null]]);
    }
    upd();
  }

  function vizHis(root) {
    const f = frame(root, 'Historical average cost', 'Millions: current accounts 100, savings 200, time deposits 500, money market 100, equity 100; earning assets 750.');
    const a = slider(f.ctr, { label: 'Rate on savings', min: 0, max: 0.08, step: 0.0025, value: 0.02, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Rate on time deposits', min: 0, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Money market rate', min: 0, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    const o = slider(f.ctr, { label: 'Other operating costs (net)', min: 0, max: 30, step: 0.5, value: 10, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Shareholders’ return before tax', min: 0, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const I = 200 * a.value + 500 * b.value + 100 * c.value, x = I / 800, y = (I + o.value) / 750, z = y + 100 * e.value / 750;
      f.plot.innerHTML = bars([{ label: 'Average interest cost', off: 0, w: 100 * x / Math.max(z, 1e-6), color: C1, text: p2(x) }, { label: 'Break-even on earning assets', off: 0, w: 100 * y / Math.max(z, 1e-6), color: C4, text: p2(y) }, { label: 'Including shareholders’ return', off: 0, w: z > 0 ? 100 : 0, color: C2, text: p2(z) }]);
      f.out.innerHTML = `<span>Loans must bring at least <b>${p2(z)}</b></span>`;
      explain(f.calc, [['Interest / interest-bearing funds:', T`\frac{${F(I, 2)}}{800} = ${P(x, 2)}`], ['Interest and costs / earning assets:', T`\frac{${F(I, 2)} + ${F(o.value, 1)}}{750} = ${P(y, 2)}`], ['Plus equity:', T`${P(y, 2)} + \frac{100\cdot ${P(e.value, 0)}}{750} = ${P(z, 2)}`]]);
    }
    upd();
  }

  function vizPool(root) {
    const f = frame(root, 'Pooled-funds cost of new money', 'New funds in millions. Column: cost including services, share that can be invested.');
    const D = [['Current accounts', 0.06, 0.85, 40], ['Time deposits', 0.045, 0.97, 60], ['Money market', 0.05, 1, 80], ['Equity', 0.13, 1, 10]], S = D.map(d => slider(f.ctr, { label: d[0], min: 0, max: 200, step: 5, value: d[3], format: n0 }, upd)), m = slider(f.ctr, { label: 'Money market rate', min: 0, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    function upd() {
      const V = S.map(s => s.value), c = D.map((d, i) => i === 2 ? m.value : d[1]), N = V.reduce((a, b) => a + b, 0), I = V.reduce((a, v, i) => a + v * D[i][2], 0), C = V.reduce((a, v, i) => a + v * c[i], 0), ok = I > 0;
      f.plot.innerHTML = table(['Source', 'Amount', 'Cost', 'Cost amount', 'Investable'], D.map((d, i) => [d[0], n0(V[i]), p2(c[i]), n2(V[i] * c[i]), n1(V[i] * d[2])]).concat([['Sum', n0(N), ok ? p2(C / N) : '–', n2(C), n1(I)]]), [4]);
      f.out.innerHTML = ok ? `<span>Pooled cost of funds: <b>${p2(C / N)}</b></span><span>Hurdle rate on investable funds: <b>${p2(C / I)}</b></span>` : '<span>Enter amounts</span>';
      explain(f.calc, [['', ok ? T`\frac{${F(C, 2)}}{${F(N, 0)}} = ${P(C / N, 2)};\qquad \frac{${F(C, 2)}}{${F(I, 1)}} = ${P(C / I, 2)}` : null], ['Forward-looking: what must the whole package of the next months bring? A loan is not judged by the single source that happens to finance it.', null]]);
    }
    upd();
  }

  function vizEff(root) {
    const f = frame(root, 'True cost of a single source', 'Current rate, additional costs and the share that can be invested.');
    const r = slider(f.ctr, { label: 'Market rate', min: 0.005, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Other costs (staff, brokers)', min: 0, max: 0.02, step: 0.0005, value: 0.0025, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Not investable (reserve, haircut, insurance)', min: 0, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const g = q => (r.value + c.value) / (1 - q), X = linspace(0, 0.2, 40).map(q => [q, g(q)]);
      draw(f.plot, { height: 170, x: { domain: [0, 0.2], label: 'Share not investable', format: p0 }, y: { domain: [0, g(0.2) * 1.1], label: 'Effective cost', format: p1 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[h.value, g(h.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Effective cost: <b>${p2(g(h.value))}</b></span><span>Premium over the market rate: ${h2(g(h.value) - r.value)}</span>`;
      explain(f.calc, [['', T`\frac{${P(r.value, 2)} + ${P(c.value, 2)}}{1 - ${F(h.value, 3)}} = ${P(g(h.value), 2)}`], ['Compare: Fed funds have few additional costs, CDs cost insurance and marketing, repo loses the haircut.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/nondeposit', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 13',
    title: 'Managing Nondeposit Liabilities',
    lead: 'In the 1960s a banker in New York had an idea that turned banking on its head: do not ask how many deposits you have and then lend. Lend, and buy the money you lack. Since then every bank has had two departments that never sleep: one that sells credit, and one that looks for cash until evening. It works until one day the market sells nothing.',
    tex: T`AFG = \htmlClass{c-prem}{\text{loans}+\text{securities}} - \htmlClass{c-beta}{\text{deposits}}`,
    legend: [['c-prem', 'expected use'], ['c-beta', 'expected inflow']],
    story: [
      ['nd-src', '<path d="M12 12 L52 32 M12 32 H52 M12 52 L52 32" stroke="currentColor" stroke-width="5"/><circle cx="74" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Sources', 'Money that can be bought'],
      ['nd-gap', '<rect x="18" y="10" width="30" height="46" fill="currentColor"/><rect x="66" y="30" width="30" height="26" fill="none" stroke="currentColor" stroke-width="5"/><rect x="66" y="10" width="30" height="18" fill="var(--hero-accent)"/>', 'Funds gap', 'How much is missing?'],
      ['nd-cos', '<path d="M16 52 H104" stroke="currentColor" stroke-width="5"/><path d="M28 52 V38 M46 52 V30 M64 52 V24 M82 52 V14" stroke="currentColor" stroke-width="8"/><path d="M16 28 H104" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Cost', 'Past and future'],
      ['nd-rsk', '<path d="M60 8 L104 56 H16 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 24 V42" stroke="var(--hero-accent)" stroke-width="8"/><circle cx="60" cy="50" r="4" fill="var(--hero-accent)"/>', 'Risk factors', 'Price is not everything'],
    ],
    secs: [
      ['nd-theory', '0. Theory', 'Liability management', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Nondeposit funds</b><p>Money borrowed on markets rather than from depositors.</p></div>
<div><b>Liability management</b><p>Loans first, then buying the funds required.</p></div>
<div><b>Federal funds</b><p>Balances at the US central bank that banks lend each other.</p></div>
<div><b>Negotiable CD</b><p>Tradable certificate for a large deposit.</p></div>
<div><b>Eurodollar</b><p>Dollar deposit outside the US.</p></div>
<div><b>Commercial paper</b><p>Short-term unsecured notes.</p></div>
<div><b>Available funds gap</b><p>Planned uses less expected deposits.</p></div>
<div><b>Pooled funds</b><p>All new sources taken together as one pool.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>First National City Bank (today Citi) issued the first negotiable CD in 1961 and at the same time persuaded a dealer to make a market in it: large companies got back what they had lacked with banks, a deposit that could be sold. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the customer relationship comes first</h3>
<p>If a good customer wants credit, the bank grants it and finds the money afterwards. This keeps customers and makes the bank dependent on the willingness of the market every morning.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Markets are open.</b> Nondeposit funds are rate-sensitive and flighty; they react to bad news first.</p>
<p><b>2. The bank is a small part of the market.</b> Large demand raises its own price.</p>
<p><b>3. The past is not the price.</b> Average cost describes old contracts.</p>
</div>`],
      ['nd-src', '1. Sources', 'Money that can be bought', T`
<viz vizSrc>
<table class="t"><thead><tr><th>Source</th><th>Term</th><th>Secured</th><th>Remarks</th></tr></thead><tbody>
<tr><td>Federal funds</td><td>overnight, term, continuing contract</td><td>no</td><td>today a small market; mortgage banks (FHLB) as the main lenders</td></tr>
<tr><td>Repo</td><td>overnight to months, open</td><td>yes</td><td>cheaper; see <a href="#/frm2lq/repo">Repo</a></td></tr>
<tr><td>Discount window</td><td>overnight, up to 90 days</td><td>yes</td><td>primary, secondary, seasonal credit; stigma</td></tr>
<tr><td>FHLB advances</td><td>overnight to 20 years or more</td><td>mortgages</td><td>stable, favourable</td></tr>
<tr><td>Negotiable CDs</td><td>7 days to years</td><td>no</td><td>domestic, Euro, Yankee, thrift CDs</td></tr>
<tr><td>Eurocurrency deposits</td><td>overnight to months</td><td>no</td><td>no reserve; rates of London, now SOFR-based</td></tr>
<tr><td>Commercial paper</td><td>up to 270 days</td><td>no (or ABCP)</td><td>issued by the holding company</td></tr>
<tr><td>Long-term</td><td>notes, subordinated debt 7 to 12 years</td><td>no</td><td>partly regulatory capital; expensive, stable</td></tr>
</tbody></table>
<deal dealFf>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Interest on Fed funds, repo, CDs (basis 360)</span>$$\text{interest} = \text{amount}\cdot r\cdot\frac{\text{days}}{360}$$</div></div>`],
      ['nd-gap', '2. Funds gap', 'How much is missing?', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Available funds gap</span>$$AFG = \text{current and projected loans and investments} - \text{current and expected deposits}$$</div></div>
<viz vizGap>
<p>Most banks add a small amount for unexpected loan demand or deposit withdrawals.</p>`],
      ['nd-cos', '3. Cost', 'Past and future', T`
<h3>Historical average cost</h3>
<viz vizHis>
<h3>Pooled-funds approach</h3>
<viz vizPool>
<table class="t"><thead><tr><th></th><th>Historical average</th><th>Pooled funds (marginal)</th></tr></thead><tbody>
<tr><td>Question</td><td>What did the money we have cost?</td><td>What must new money earn?</td></tr>
<tr><td>Data</td><td>bookkeeping</td><td>forecast</td></tr>
<tr><td>Good for</td><td>reviewing results</td><td>pricing loans</td></tr>
<tr><td>Error</td><td>if rates change</td><td>if the forecast is wrong</td></tr>
</tbody></table>`],
      ['nd-rsk', '4. Risk factors', 'Price is not everything', T`
<viz vizEff>
<p>Five factors in choosing the source:</p>
<ol><li><b>Relative cost</b>, including noninterest cost and share that can be invested. Fed funds usually have low additional costs; CDs and commercial paper more, but are longer.</li><li><b>Risk</b>: interest rate risk (short sources reprice every day) and credit availability risk (in crises lenders ration rather than ask for more).</li><li><b>Maturity</b> needed: a day (Fed funds), some weeks (CDs, Eurodollars, commercial paper), years (notes).</li><li><b>Size of the borrower</b>: standard amounts of one million or more, commercial paper only for large names.</li><li><b>Regulation</b>: reserves, insurance premiums, limits, stable funding ratio (NSFR).</li></ol>
<p>The crisis of 2007 to 2009 showed the second factor in pure form: the price in the interbank market was quoted, but there was no money at that price.</p>`],
      ['nd-prac', 'In practice', 'A treasury morning', T`
<ol class="steps">
<li><b>7:30</b><span class="who">treasury</span><p>Forecast: loans +150, lines +135, securities +75, deposits +185.</p></li>
<li><b>7:45</b><span class="who">treasury</span><p>Gap 175, reserve 10: 185 million.</p></li>
<li><b>8:00</b><span class="who">treasury</span><p>How long? 120 for months, 65 for days.</p></li>
<li><b>8:15</b><span class="who">trader</span><p>Prices: Fed funds 4.33, repo 4.30, CD three months 4.42, FHLB one year 4.25.</p></li>
<li><b>8:30</b><span class="who">trader</span><p>Add costs: CD 4.62 effectively, FHLB 4.38.</p></li>
<li><b>8:45</b><span class="who">risk</span><p>Limit: overnight funds at most 8% of the balance sheet.</p></li>
<li><b>9:00</b><span class="who">trader</span><p>FHLB 120, repo 65.</p></li>
<li><b>16:30</b><span class="who">treasury</span><p>Check: lines only drawn by 90. Surplus 45 lent overnight.</p></li>
</ol>`],
    ],
    deals: { dealFf: { w: 740, h: 270, aria: 'Federal funds loan', nodes: { S: { x: 110, y: 60, label: 'Lending bank', sub: 'surplus', kind: 'mkt', w: 150 }, B: { x: 630, y: 60, label: 'Borrowing bank', sub: 'needs funds', kind: 'me', w: 150 }, F: { x: 370, y: 210, label: 'Central bank', sub: 'moves balances', kind: 'bank', w: 160 } }, edges: [{ from: 'S', to: 'B', label: 'today 100, tomorrow back with interest', color: 'c1', both: true }, { from: 'S', to: 'F', label: '', color: 'muted' }, { from: 'F', to: 'B', label: '', color: 'muted' }], caption: 'No cash moves. The central bank debits one account and credits the other; small banks use a correspondent bank.' } },
    viz: { vizSrc, vizGap, vizHis, vizPool, vizEff },
    qa: [
      ['Distinguish the main nondeposit sources.', 'Federal funds: overnight, unsecured balances among banks; repo: secured by securities; central bank credit as a backup; FHLB advances secured by mortgages with long terms; negotiable CDs as tradable large deposits; Eurocurrency deposits from abroad; commercial paper by the holding company; long-term notes and subordinated debt. They differ in maturity, collateral, cost and access.', ['at least six', 'maturity, collateral']],
      ['What is the available funds gap and how is it used?', 'It is the difference between planned loans, investments and credit line drawings and expected deposits over a period. It indicates how much must be raised from nondeposit sources, with a reserve for forecast errors. The choice of source then depends on cost, risk, term, size and regulation.', ['definition', 'reserve', 'then choice']],
      ['Compare the historical average cost and the pooled-funds approach.', 'Historical average cost divides past interest and other costs by funds raised or earning assets, and adds the required return on equity. It is simple but backward-looking. The pooled-funds approach estimates cost and investable share of all new sources and divides expected cost by the investable amount, giving the hurdle rate for new assets.', ['past vs future', 'investable share', 'hurdle']],
      ['Which factors determine the choice of nondeposit source?', 'Relative cost including noninterest expenses; interest rate and credit availability risk; the maturity needed; the borrower’s size; and regulation. The cheapest source is not always the best: overnight funds may be refused when needed most.', ['five factors', 'availability']],
      ['What is liability management and what danger does it involve?', 'Banks grant loans first and buy the necessary funds by offering market rates. Rates are the control lever. It allows growth independent of deposits and flexible maturities, but makes the bank dependent on rate-sensitive, confidence-dependent sources. If markets close, liquidity disappears regardless of price.', ['loans first', 'rate as lever', 'dependence']],
    ],
    probs: [
      ['Funds gap (2 points)', 'New loans 150, securities 75, credit lines 135; new deposits 185; reserve 10. Amount to be raised?', [
        ['Gap', T`$$360 - 185 = 175$$`],
        ['Amount', T`$$185$$`]]],
      ['Historical cost (4 points)', 'Savings 200 at 2%, time 500 at 4%, money market 100 at 5%; current accounts 100, equity 100 (15% before tax); other costs 10; earning assets 750. Three rates?', [
        ['Interest', T`$$29/800 = 3.63\%$$`],
        ['Break-even', T`$$39/750 = 5.20\%$$`],
        ['With equity', T`$$5.20 + 2.00 = 7.20\%$$`]]],
      ['Pooled funds (4 points)', 'New: current accounts 40 (6%, 85% investable), time 60 (4.5%, 97%), money market 80 (5%, 100%), equity 10 (13%, 100%). Pooled cost and hurdle?', [
        ['Cost', T`$$2.4 + 2.7 + 4 + 1.3 = 10.4$$`],
        ['Pooled', T`$$10.4/190 = 5.47\%$$`],
        ['Hurdle', T`$$10.4/182.2 = 5.71\%$$`]]],
      ['Negotiable CD (2 points)', '100,000 for 180 days at 6% (basis 360). Amount at maturity?', [
        ['Amount', T`$$100{,}000\,(1 + 0.03) = 103{,}000$$`]]],
      ['Effective cost (3 points)', 'CD: 5% rate, 0.25% other costs, 2% not investable. Fed funds: 5.1%, 0.05%, 0. Which is cheaper?', [
        ['CD', T`$$5.25/0.98 = 5.36\%$$`],
        ['Fed funds', T`$$5.15\%$$`],
        ['Answer', 'Fed funds, but only for one day; the difference is the price of 90 days of certainty.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Alder grew by 30% a year. Deposits finance only half of its loans; 35% of the balance sheet is overnight Fed funds and commercial paper of the holding company, because these were “half a point cheaper than CDs”. Loans are priced on historical average cost of 3.1%, while new money costs 4.9% after rates have risen. In May doubts about the property portfolio arise.</p>',
    mcq: [
      ['Case: pricing loans on 3.1% is wrong because:', ['new loans are financed with new money at 4.9%', 'historical costs are always higher', 'loans need no funding', 'deposits are free'], 0, 'After a rise in rates the average cost understates the hurdle.'],
      ['Case: the saving of half a point is in truth:', ['compensation for availability and renewal risk', 'pure profit', 'a tax advantage', 'the result of better credit rating'], 0, 'In May lenders can leave within a day.'],
      ['Case: in May commercial paper will probably:', ['no longer be renewed', 'become cheaper', 'be extended automatically', 'be insured'], 0, 'Rate-sensitive investors react first to doubts.'],
      ['Case: the best preparation would have been:', ['longer maturities and several sources, although more expensive', 'even more overnight money', 'more loans', 'less capital'], 0, 'Diversification by source and term limits the need on any one day.'],
      ['The available funds gap equals:', ['projected loans and investments minus expected deposits', 'assets minus liabilities', 'LCR minus 100%', 'cash minus reserves'], 0, 'It must be covered by nondeposit funds.'],
      ['Federal funds loans are typically:', ['overnight and unsecured', 'long-term and secured', 'issued to private persons', 'traded on an exchange'], 0, 'Banks lend each other central bank balances.'],
      ['Compared with Fed funds, repo rates are usually slightly lower because:', ['the loan is secured', 'the term is longer', 'banks are larger', 'it is subsidised'], 0, 'Collateral lowers credit risk.'],
      ['Why is commercial paper issued by the holding company rather than the bank?', ['Proceeds would otherwise be treated like deposits', 'The bank is not allowed to borrow', 'It is cheaper by law', 'Holding companies are insured'], 0, 'The parent passes the money on, for example by buying loans.'],
      ['Pooled-funds cost relates expected cost to:', ['the investable part of new funds', 'total assets of last year', 'number of customers', 'equity only'], 0, 'Reserves and similar items earn little and raise the hurdle.'],
      ['Credit availability risk means that:', ['lenders ration or refuse funds in stress, regardless of price', 'interest rates rise slightly', 'collateral is lost', 'borrowers prepay'], 0, 'It weighs more than price risk for short sources.'],
      ['FHLB advances are attractive to mortgage lenders because they are:', ['stable, long-term and favourable, secured by mortgages', 'unsecured', 'free of interest', 'limited to one day'], 0, 'SVB and others also used them as a near-last resort.'],
      ['Interest on 50 million overnight at 4.5% (360) is:', ['6,250', '6,164', '62,500', '187,500'], 0, '50,000,000 × 0.045 / 360.'],
    ],
    sum: {
      formulas: [['funds gap', T`$AFG=\text{uses}-\text{deposits}$`, 'plus a reserve'], ['historical cost', T`$\frac{I+O}{EA}+\frac{r_E E}{EA}$`, ''], ['pooled hurdle', T`$\frac{\sum c_iV_i}{\sum q_iV_i}$`, 'investable share q'], ['effective cost', T`$\frac{r+o}{1-h}$`, '']],
      mistakes: [['Cheapest = best.', 'Availability.'], ['Average cost for new loans.', 'Marginal.'], ['Equity is free.', 'Dearest source.'], ['365 days.', '360 in the money market.']],
      terms: [['Yankee CD', 'CD of a foreign bank in the US'], ['earning assets', 'loans and securities'], ['hurdle rate', 'minimum return'], ['stigma', 'fear of being thought weak'], ['ABCP', 'asset-backed commercial paper']],
      goals: [['Sources', '<a href="#nd-src">Part 1</a>, T1, P4'], ['Funds gap', '<a href="#nd-gap">Part 2</a>, T2, P1'], ['Factors', '<a href="#nd-rsk">Part 4</a>, T4, T5, P5'], ['Overall cost', '<a href="#nd-cos">Part 3</a>, T3, P2, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/deposits">Managing and Pricing Deposit Services</a>. Next: <a href="#/frm2lq/repo">Repurchase Agreements and Financing</a>.',
    },
    defs: { G: ['Available funds gap', ''], r: ['Interest rate', ''], I: ['Interest cost', ''], O: ['Other operating costs', ''], A: ['Earning assets', ''], E: ['Equity', ''], e: ['Required return on equity before tax', ''], c: ['Cost of source i', ''], V: ['Amount of source i', ''], q: ['Investable share of source i', ''], h: ['Share not investable', ''], o: ['Other costs as a rate', ''] },
    symbols: [['AFG', 'G'], ['EA', 'A'], ['r_E', 'e'], ['c_i', 'c'], ['V_i', 'V'], ['q_i', 'q'], ['I', 'I'], ['O', 'O'], ['E', 'E'], ['r', 'r'], ['h', 'h'], ['o', 'o']],
    terms: [['subordinated debt', 'Debt repaid after all others.'], ['correspondent bank', 'Bank carrying out payments for other banks.'], ['SOFR', 'US overnight rate from repo with Treasuries.']],
  });
})();
