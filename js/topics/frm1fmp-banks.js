/* FRM Part I · Financial Markets and Products · Banks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizLoss(root) {
    const f = frame(root, 'How much loss can a small bank bear?', 'Balance sheet of 1,000 million. Net interest income, other income and costs before loan losses.');
    const m = slider(f.ctr, { label: 'Net interest margin', min: 0.01, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Costs minus other income (share of assets)', min: 0.005, max: 0.04, step: 0.0025, value: 0.015, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Loan losses (share of assets)', min: 0, max: 0.12, step: 0.0025, value: 0.01, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Equity', min: 20, max: 150, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const r = 1000 * (m.value - c.value - l.value), E = e.value + r, w = v => Math.min(100, Math.abs(v) / 1.6);
      f.plot.innerHTML = bars([{ label: 'Net interest income', w: w(1000 * m.value), color: C1, text: n0(1000 * m.value) }, { label: 'Net costs', w: w(1000 * c.value), color: MUTED, text: n0(-1000 * c.value) }, { label: 'Loan losses', w: w(1000 * l.value), color: C2, text: n0(-1000 * l.value) }, { label: 'Equity before', w: w(e.value), color: C4, text: n0(e.value) }, { label: 'Equity after', w: w(Math.max(0, E)), color: E > 0 ? C4 : C2, text: n0(E) }]);
      f.out.innerHTML = `<span>Result before tax: <b>${s0(r)}</b> million</span><span>Loss rate that wipes out the equity: <b>${p1(m.value - c.value + e.value / 1000)}</b></span><span>${E <= 0 ? '<b>Insolvent: depositors depend on the deposit insurance</b>' : r < -1e-9 ? 'Loss, but the equity absorbs it' : 'Profitable'}</span>`;
      explain(f.calc, [
        ['Result:', T`${F(1000 * m.value, 1)} - ${F(1000 * c.value, 1)} - ${F(1000 * l.value, 1)} = ${F(r, 1)}`],
        ['Critical loss rate:', T`${P(m.value, 2)} - ${P(c.value, 2)} + \frac{${n0(e.value)}}{1000} = ${P(m.value - c.value + e.value / 1000, 2)}`],
        ['The expected loss belongs in the interest rate, the unexpected loss in the equity.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Regulatory against economic capital', 'Portfolio of 100. The regulator prescribes a formula, the bank asks: how much do I need in order to survive with my target rating?');
    const w = slider(f.ctr, { label: 'Risk weight of the loans', min: 0.2, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Required ratio (with buffers)', min: 0.08, max: 0.15, step: 0.005, value: 0.105, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Loss volatility of the portfolio', min: 0.003, max: 0.02, step: 0.0005, value: 0.011, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Survival probability', min: 0.99, max: 0.9998, step: 0.0002, value: 0.9996, format: p2 }, upd);
    function upd() {
      const R = 100 * w.value * r.value, mu = Math.log(0.01) - Math.log(1 + (s.value / 0.01) ** 2) / 2, sg = Math.sqrt(Math.log(1 + (s.value / 0.01) ** 2)), q = Math.min(100, 100 * Math.exp(mu + sg * normInv(c.value))), E = q - 1, X = linspace(0.01, 25, 140), g = x => normPdf((Math.log(x / 100) - mu) / sg) / (x * sg), top = Math.max(...X.map(g));
      draw(f.plot, { height: 210, x: { domain: [0, 25], label: 'Loss in a year', format: n0 }, y: { domain: [0, Math.min(1, top) * 1.05], label: 'Density', format: n1 }, legend: [{ label: 'regulatory capital', color: C4 }, { label: 'economic capital + expected loss', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(1, g(x))]), color: C1, width: 3 }, { type: 'vline', value: Math.min(24.9, R), color: C4 }, { type: 'vline', value: Math.min(24.9, q), color: C2 }] });
      f.out.innerHTML = `<span>Regulatory: <b>${n1(R)}</b></span><span>Economic: <b>${n1(E)}</b></span><span>${E > R ? 'The internal requirement is binding' : 'The rule is binding'}</span>`;
      explain(f.calc, [
        ['Regulatory:', T`100\cdot ${P(w.value, 0)}\cdot ${P(r.value, 1)} = ${F(R, 1)}`],
        ['Economic: quantile minus expected loss of 1 (lognormal loss):', T`${F(q, 1)} - 1.0 = ${F(E, 1)}`],
        ['99.96% corresponds roughly to the survival probability of an AA company over one year: 4 out of 10,000 fail.', null],
      ]);
    }
    upd();
  }

  function vizMh(root) {
    const f = frame(root, 'Deposit insurance and moral hazard', 'Owners invested 5, depositors 95. The bank chooses between a safe and a daring investment.');
    const p = slider(f.ctr, { label: 'Probability of success of the daring one', min: 0.1, max: 0.95, step: 0.05, value: 0.5, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Return if successful', min: 0.05, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Loss if it fails', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Equity out of 100', min: 2, max: 50, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const D = 100 - e.value, A = 100 * (1 + u.value), B = 100 * (1 - d.value), Eo = p.value * Math.max(0, A - D) + (1 - p.value) * Math.max(0, B - D), pr = p.value * A + (1 - p.value) * B, ins = (1 - p.value) * Math.max(0, D - B), safe = 103 - D;
      f.plot.innerHTML = table(['', 'Safe (+3%)', 'Daring'], [['Expected value of the assets', '103.0', n1(pr)], ['Expected value for the owners', n1(safe), n1(Eo)], ['Expected cost to the deposit insurance', '0.0', n1(ins)]], [1]);
      f.out.innerHTML = `<span>Best for society: <b>${pr > 103 ? 'daring' : 'safe'}</b></span><span>Best for the owners: <b>${Eo > safe ? 'daring' : 'safe'}</b></span><span>${Eo > safe && pr <= 103 ? '<b>Moral hazard</b>' : 'Interests agree'}</span>`;
      explain(f.calc, [
        ['Owners with the daring investment:', T`${F(p.value, 2)}\cdot(${F(A, 0)} - ${D}) + ${F(1 - p.value, 2)}\cdot\max(${F(B, 0)} - ${D},\,0) = ${F(Eo, 1)}`],
        ['The insurance bears:', T`${F(1 - p.value, 2)}\cdot\max(${D} - ${F(B, 0)},\,0) = ${F(ins, 1)}`],
        ['With uninsured depositors the interest rate would rise with the risk. With insurance nobody watches. Remedies: more equity, premiums according to risk, supervision.', null],
      ]);
    }
    upd();
  }

  function vizIpo(root) {
    const f = frame(root, 'Three ways of going public', '10 million new shares. The bank estimates that investors will pay the price on the first slider.');
    const v = slider(f.ctr, { label: 'Price that investors really pay', min: 20, max: 40, step: 0.5, value: 32, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Price guaranteed by the bank', min: 20, max: 36, step: 0.5, value: 28, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Issue price', min: 20, max: 40, step: 0.5, value: 30, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Commission for best efforts', min: 0, max: 2, step: 0.1, value: 0.4, format: n1 }, upd);
    function upd() {
      const sold = v.value >= o.value ? 1 : Math.max(0, 1 - (o.value - v.value) / 5), firm = 10 * g.value, bk = 10 * (Math.min(o.value, v.value) - g.value), be = 10 * sold * (o.value - c.value);
      f.plot.innerHTML = table(['Million', 'Company receives', 'Bank earns', 'Who bears the price risk'], [['Best efforts', n1(be), n1(10 * sold * c.value), 'company'], ['Firm commitment', n1(firm), s1(bk), 'bank'], ['Dutch auction', n1(10 * v.value * 0.98), n1(10 * v.value * 0.02), 'nobody: market price']], []);
      f.out.innerHTML = `<span>First-day jump at the issue price: <b>${h1(v.value / o.value - 1)}</b></span><span>Money left on the table: <b>${n0(Math.max(0, 10 * (v.value - o.value)))}</b> million</span>`;
      explain(f.calc, [
        ['Firm commitment: the bank buys everything and resells it:', T`10\cdot(\min(${F(o.value, 1)};\,${F(v.value, 1)}) - ${F(g.value, 1)}) = ${F(bk, 1)}`],
        ['Best efforts: assumption here that demand falls by one fifth per euro above the market price:', T`${P(sold, 0)}\ \text{sold}`],
        ['A low issue price makes the bank’s job easier and pleases its investors; the issuing company pays for it.', null],
      ]);
    }
    upd();
  }

  function vizDutch(root) {
    const f = frame(root, 'Dutch auction', 'Bids for shares, sorted by price. How many shares are to be sold?');
    const n = slider(f.ctr, { label: 'Shares offered (thousand)', min: 10, max: 300, step: 10, value: 150, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Bid of Fund C', min: 20, max: 45, step: 1, value: 34, format: n0 }, upd);
    function upd() {
      const B = [['A', 40, 30], ['B', 37, 50], ['C', k.value, 60], ['D', 32, 40], ['E', 30, 70], ['F', 27, 80]].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); let r = n.value, pr = 0; const O = B.map(b => { const q = Math.min(r, b[2]); r -= q; if (q > 0) pr = b[1]; return [...b, q]; });
      f.plot.innerHTML = table(['Fund', 'Bid', 'Wants (thousand)', 'Receives (thousand)'], O.map(b => [b[0], n0(b[1]), n0(b[2]), n0(b[3])]), O.map((b, i) => (b[1] === pr ? i : -1)).filter(i => i >= 0));
      f.out.innerHTML = `<span>Price for everybody: <b>${pr}</b></span><span>Proceeds: <b>${n1(pr * n.value / 1000)}</b> million</span>`;
      explain(f.calc, [
        ['Serve from the top until all shares are gone. The last bid served determines the uniform price.', T`${O.filter(b => b[3]).map(b => b[3]).join(' + ')} = ${n.value}`],
        ['Whoever bid more pays only this price and is therefore less afraid of bidding honestly.', null],
      ]);
    }
    upd();
  }

  const vizBook = root => caseLab(root, 'Banking book or trading book?', 'Where does the position belong?', [
    ['Mortgage loan that the bank intends to keep for 25 years.', 0, 'Part 2', ''],
    ['Government bonds bought in order to profit from price movements within days.', 1, 'Part 2', ''],
    ['Interest rate swap with a customer, hedged with another dealer.', 1, 'Part 2', ''],
    ['Bond held to maturity as a liquidity reserve.', 0, 'Part 2', ''],
    ['Overdraft of a small company.', 0, 'Part 2', ''],
    ['Inventory of corporate bonds of the market-making desk.', 1, 'Part 2', ''],
  ], ['Banking book', 'Trading book']);

  KT.chapter({
    id: 'frm1fmp/banks', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 1',
    title: 'Banks',
    lead: 'A bank borrows from people who may want their money back tomorrow, and lends to people who repay in twenty years. It lives from this contradiction, and occasionally dies from it. This chapter shows which risks arise, who keeps them in check, and what investment banks do.',
    tex: T`\text{equity} \ge \htmlClass{c-beta}{\text{risk weight}}\cdot\text{loan}\cdot\htmlClass{c-prem}{\text{ratio}}`,
    legend: [['c-beta', 'how risky?'], ['c-prem', 'what the regulator demands']],
    story: [
      ['bk-risk', '<path d="M20 26 L60 8 L100 26 Z" fill="currentColor"/><path d="M30 30 V50 M50 30 V50 M70 30 V50 M90 30 V50" stroke="currentColor" stroke-width="6"/><path d="M18 56 H102" stroke="var(--hero-accent)" stroke-width="6"/>', 'Risks of banks', 'Credit, market, operations'],
      ['bk-cap', '<rect x="20" y="8" width="34" height="48" fill="currentColor" opacity=".5"/><rect x="66" y="8" width="34" height="38" fill="currentColor"/><rect x="66" y="46" width="34" height="10" fill="var(--hero-accent)"/>', 'Capital', 'The cushion'],
      ['bk-ins', '<path d="M60 6 C80 14 96 14 96 14 C96 40 80 54 60 60 C40 54 24 40 24 14 C24 14 40 14 60 6 Z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/>', 'Deposit insurance', 'Calm with side effects'],
      ['bk-ib', '<path d="M12 52 L40 34 L60 42 L106 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><rect x="16" y="54" width="90" height="5" fill="currentColor"/><path d="M92 8 L108 8 L106 24" fill="none" stroke="currentColor" stroke-width="4"/>', 'Investment banking', 'Raising capital for others'],
    ],
    secs: [
      ['bk-theory', '0. Theory', 'What is a bank for?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Commercial bank</b><p>Takes deposits and grants loans; retail or wholesale.</p></div>
<div><b>Investment bank</b><p>Helps companies issue securities, advises and trades.</p></div>
<div><b>Net interest margin</b><p>Interest income minus interest expense, per unit of assets.</p></div>
<div><b>Regulatory capital</b><p>Equity required by the supervisor.</p></div>
<div><b>Economic capital</b><p>Equity the bank itself considers necessary.</p></div>
<div><b>Risk-weighted assets</b><p>Assets multiplied by their risk weights.</p></div>
<div><b>Moral hazard</b><p>Behaving more riskily because somebody else bears the loss.</p></div>
<div><b>IPO</b><p>Initial public offering of shares.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>“Banco” was the bench of the money changers in Italian cities; if a changer became insolvent, his bench was broken: “banca rotta”. In 1933 about 4,000 American banks closed; the answer was deposit insurance, and the separation of commercial and investment banks by the Glass–Steagall Act, repealed in 1999. The failure of the small Herstatt bank in Cologne in 1974 led to the foundation of the Basel Committee. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three transformations</h3>
<p>A bank transforms small deposits into large loans (size), short-term into long-term money (maturity), and risky loans into safe deposits (risk). Each is a service to the economy and at the same time a source of danger. Equity is the price of the third, liquidity reserves are the price of the second.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Depositors do not all come at once.</b> A bank run turns a solvent bank into an insolvent one within days.</p>
<p><b>2. Losses are partly independent.</b> In a recession they are not: that is why capital is calculated for bad years.</p>
<p><b>3. Risk weights reflect the risk.</b> If not, business moves to where the weight is too low.</p>
<p><b>4. Chinese walls hold.</b> Departments of the same bank must not share certain information.</p>
</div>`],
      ['bk-risk', '1. Risks of banks', 'Credit, market, operations', T`
<table class="t"><thead><tr><th>Risk</th><th>How it arises</th></tr></thead><tbody>
<tr><td>Credit risk</td><td>borrowers and counterparties in derivatives do not pay; traditionally the greatest</td></tr>
<tr><td>Market risk</td><td>prices of trading positions change</td></tr>
<tr><td>Operational risk</td><td>errors, fraud, cyber attacks, lawsuits; growing in importance</td></tr>
<tr><td>Liquidity risk</td><td>payment obligations without cash, although assets are sound</td></tr>
</tbody></table>
<viz vizLoss>
<p>Large banks combine many businesses: lending, payments, securities trading, asset management, foreign exchange. How banks are analysed from outside: <a href="#/cfa2fsa/banks">Analysis of Financial Institutions</a>.</p>`],
      ['bk-cap', '2. Capital', 'The cushion', T`
<p>The Basel Committee sets international minimum standards, countries turn them into law. In brief:</p>
<ul>
<li><b>Basel I (1988):</b> capital for credit risk, at least 8% of risk-weighted assets; market risk added in 1996.</li>
<li><b>Basel II (2004):</b> more refined weights, own models, operational risk, supervisory review and disclosure.</li>
<li><b>Basel III (since 2010):</b> more and better equity, buffers, limits on leverage, two liquidity ratios.</li>
</ul>
<viz vizCap>
<p>Capital consists of <b>equity</b> (going concern: absorbs losses while the bank lives) and <b>subordinated long-term debt</b> (gone concern: protects depositors after failure). Details: <a href="#/frm2or/basel">Basel I and II</a>, <a href="#/frm2or/basel3">Basel III</a>.</p>
<viz vizBook>
<p>The <b>banking book</b> contains assets held until maturity, mainly loans; the <b>trading book</b> what is to be sold again, valued daily. Before 2008 credit products were shifted into the trading book because less capital was required there: regulatory arbitrage.</p>`],
      ['bk-ins', '3. Deposit insurance', 'Calm with side effects', T`
<p>In the EU 100,000 euros per customer and bank are covered, in the USA 250,000 dollars. It prevents runs, but takes away depositors’ incentive to choose a cautious bank.</p>
<viz vizMh>
<deal dio>
<p><b>Originate-to-distribute:</b> the bank grants loans, bundles them and sells them to investors. Advantages: frees capital, spreads risk, makes funding easier. Disadvantage before 2007: whoever does not keep the risk checks less carefully. More: <a href="#/frm1fd/crisis">Anatomy of the Great Financial Crisis</a>.</p>`],
      ['bk-ib', '4. Investment banking', 'Raising capital for others', T`
<table class="t"><thead><tr><th>Form</th><th>Characteristics</th></tr></thead><tbody>
<tr><td>Private placement</td><td>sale to a few large investors; quick, little disclosure</td></tr>
<tr><td>Public offering, best efforts</td><td>bank sells as much as possible, earns a commission</td></tr>
<tr><td>Public offering, firm commitment</td><td>bank buys everything at a fixed price and resells it</td></tr>
<tr><td>Dutch auction</td><td>bidders determine a uniform price</td></tr>
</tbody></table>
<viz vizIpo>
<viz vizDutch>
<p>Further business: advice on mergers and acquisitions (including defence: poison pill, staggered board, white knight), trading and market making.</p>
<h3>Conflicts of interest</h3>
<ul>
<li>Asset managers are asked to buy shares which the investment bank cannot sell.</li>
<li>Analysts recommend the shares of clients.</li>
<li>Confidential information from lending would be valuable to the merger department.</li>
<li>A bank gets a company with a poor loan to issue bonds and repay the loan with the proceeds.</li>
</ul>
<p>Solutions: information barriers, disclosure, separate remuneration, and in some countries legal separation.</p>`],
      ['bk-prac', 'In practice', 'A firm commitment IPO', T`
<ol class="steps">
<li><b>Choose the bank</b><span class="who">company</span><p>Several present themselves with an estimate of the price; the highest is not necessarily the most honest.</p></li>
<li><b>Examine</b><span class="who">bank, lawyers</span><p>Accounts, contracts, risks; all go into the prospectus.</p></li>
<li><b>Prospectus</b><span class="who">supervisor</span><p>Approval before publication.</p></li>
<li><b>Roadshow</b><span class="who">management, bank</span><p>Large investors state how much they would buy at what price.</p></li>
<li><b>Set the price</b><span class="who">company, bank</span><p>On the evening before the first day of trading.</p></li>
<li><b>Take over</b><span class="who">syndicate</span><p>Several banks share the risk.</p></li>
<li><b>First day</b><span class="who">bank</span><p>Supports the price if necessary; average jump historically well above 10%.</p></li>
<li><b>Afterwards</b><span class="who">company</span><p>Quarterly reports, lock-up period for old owners.</p></li>
</ol>`],
    ],
    deals: {
      dio: { w: 740, h: 170, aria: 'Originate-to-distribute', nodes: { H: { x: 85, y: 70, label: 'Borrower', sub: 'needs a loan', kind: 'mkt', w: 120 }, B: { x: 275, y: 70, label: 'Bank', sub: 'grants, bundles', kind: 'me', w: 120 }, S: { x: 465, y: 70, label: 'Vehicle', sub: 'holds the pool', kind: 'bank', w: 120 }, I: { x: 655, y: 70, label: 'Investors', sub: 'bear the risk', kind: 'mkt', w: 120 } }, edges: [{ from: 'B', to: 'H', label: '', color: 'c1' }, { from: 'B', to: 'S', label: '', color: 'c2' }, { from: 'S', to: 'I', label: '', color: 'c2' }], caption: 'The loan wanders to the right, money to the left. The bank earns fees and needs little equity; whoever checked the loan no longer bears the consequences.' },
    },
    viz: { vizLoss, vizCap, vizBook, vizMh, vizIpo, vizDutch },
    qa: [
      ['Describe the main risks of a commercial bank.', 'Credit risk: borrowers or derivatives counterparties fail; expected losses are priced into the interest rate, unexpected ones have to be borne by equity. Market risk: price changes, mainly in the trading book. Operational risk: losses from people, processes, systems and external events, including legal and cyber risk. In addition liquidity risk, since long-term assets are financed with short-term deposits.', ['credit', 'market', 'operational, liquidity']],
      ['Compare regulatory and economic capital.', 'Regulatory capital is what the supervisor requires according to uniform rules, in order to protect depositors and the financial system. Economic capital is the bank’s own estimate of the capital needed to survive a year with a high probability, for example 99.96% for an AA rating. It is used to compare business areas and set prices. A bank needs the higher of the two.', ['rule, uniform', 'own model, target rating', 'allocation']],
      ['How does deposit insurance create moral hazard, and what is done against it?', 'Insured depositors need not worry about the riskiness of the bank and do not demand higher interest. The owners receive the profits of risky business, while the insurance bears large losses. With little equity it pays them to gamble. Countermeasures: capital requirements, risk-based premiums, supervision, a cap on the insured amount, and early closure of weak banks.', ['no watching', 'asymmetrical payoff', 'capital, premiums, supervision']],
      ['Explain the originate-to-distribute model with benefits and drawbacks.', 'The bank grants loans and sells them in bundles to investors through a vehicle. Benefits: equity and funding become available for new loans, risk is distributed, borrowers gain access to the capital market. Drawbacks: the incentive to check creditworthiness weakens, investors know less about the loans, and structures become opaque. Since the crisis the originator generally has to retain a share of 5%.', ['sell instead of keep', 'capital, spreading', 'weaker checks, retention']],
      ['Compare best efforts, firm commitment and Dutch auction.', 'In best efforts the bank sells what it can for a commission; the company bears the risk that shares remain unsold. In a firm commitment the bank buys everything at a fixed price and bears the risk; for this it earns the difference. In a Dutch auction investors bid, and the lowest price at which all shares are placed applies to everybody; the bank influences the price less and money left on the table is reduced.', ['commission, risk with the company', 'risk with the bank', 'uniform price']],
    ],
    probs: [
      ['Loss capacity (3 points)', 'Assets 2,000; equity 90; net interest margin 2.8%; net costs 1.9%. Loan losses of 1.2%: result? From what loss rate is the bank insolvent?', [
        ['Result', T`$$2000(2.8 - 1.9 - 1.2)\% = -6$$`],
        ['Limit', T`$$0.9\% + 4.5\% = 5.4\%$$`]]],
      ['Capital (3 points)', 'Corporate loans 400 (weight 100%), mortgages 500 (35%), government bonds 300 (0%). Risk-weighted assets and capital at 10.5%? Economic capital is 62: which is binding?', [
        ['Weighted', T`$$400 + 175 + 0 = 575$$`],
        ['Capital', T`$$60.4 \lt 62:\ \text{the economic one}$$`]]],
      ['Moral hazard (3 points)', 'Equity 5, deposits 95. Daring: 50% chance of 125, 50% chance of 70. Expected value for owners, insurance, in total?', [
        ['Owners', T`$$0.5\cdot 30 + 0 = 15$$`],
        ['Insurance', T`$$0.5\cdot 25 = 12.5$$`],
        ['Total', T`$$97.5 \lt 100:\ \text{harmful, yet tempting}$$`]]],
      ['Dutch auction (3 points)', '100,000 shares. Bids: A 20,000 at 54; B 30,000 at 52; C 40,000 at 50; D 30,000 at 47. Price and allocation?', [
        ['Allocation', 'A 20,000; B 30,000; C 40,000; D 10,000.'],
        ['Price', 'Everybody pays 47.']]],
      ['Firm commitment (2 points)', 'The bank guarantees 28 per share for 10 million and sells at 30. Profit? If only 26 can be obtained?', [
        ['Success', T`$$+20\ \text{million}$$`],
        ['Failure', T`$$-20\ \text{million}$$`]]],
    ],
    mcq: [
      ['Losses expected in lending should primarily be covered by:', ['the interest rate charged', 'economic capital', 'deposit insurance', 'subordinated debt'], 0, 'They are a predictable cost, like shrinkage in a shop. Capital is there for the unexpected.'],
      ['Economic capital is:', ['the bank’s own estimate of the capital it needs', 'the capital required by the supervisor', 'the market value of equity', 'the sum of all deposits'], 0, 'It results from the bank’s own models and target rating. Regulatory capital follows the rules of the supervisor.'],
      ['An AA-rated bank’s target survival probability over one year is about:', ['99.96%', '95%', '90%', '99%'], 0, 'Companies with an AA rating fail in about 0.04% of years. The confidence level is chosen accordingly.'],
      ['Which capital absorbs losses while the bank continues to operate?', ['equity', 'subordinated debt', 'deposits', 'senior bonds'], 0, 'Going concern.'],
      ['Moral hazard from deposit insurance means that:', ['banks may take more risk because depositors do not react', 'depositors withdraw money too early', 'banks lend too little', 'premiums are too high'], 0, 'Whoever is insured does not ask what the bank does with the money. Risk-based premiums and capital rules are to counter this.'],
      ['Loans held to maturity belong in the:', ['banking book', 'trading book', 'order book', 'prospectus'], 0, 'The trading book contains positions intended for resale, which are valued daily.'],
      ['In a best efforts offering the risk of unsold shares is borne by:', ['the issuing company', 'the investment bank', 'the exchange', 'the supervisor'], 0, 'The bank only promises to try. With a firm commitment it would buy the shares itself and bear the risk.'],
      ['In a Dutch auction the successful bidders pay:', ['the lowest accepted bid', 'their own bid', 'the highest bid', 'the average of the bids'], 0, 'All pay the same price, at which the entire quantity is just sold. This makes high bids less dangerous.'],
      ['An information barrier within a bank serves to:', ['prevent conflicts of interest', 'save costs', 'reduce credit risk', 'speed up trading'], 0, 'The lending department knows secrets that the trading department must not use.'],
      ['A drawback of originate-to-distribute is:', ['weaker incentives for credit checks', 'higher capital requirements', 'less lending', 'loss of all fees'], 0, 'Whoever sells the loan passes on the consequences of a careless check. Fees and lending volume increased.'],
      ['Risk-weighted assets are 800, capital 72. The ratio is:', ['9.0%', '11.1%', '8.0%', '7.2%'], 0, '72/800 = 9.0%, above the minimum of 8% for total capital.'],
      ['A private placement differs from a public offering by:', ['sale to a small number of large investors', 'a uniform auction price', 'mandatory listing', 'a prospectus for the general public'], 0, 'Professional buyers need less protection, so the extensive prospectus and registration are omitted.'],
    ],
    sum: {
      formulas: [['capital requirement', T`$\sum w_iA_i\cdot 8\%$`, 'plus buffers'], ['economic capital', T`$Q_{99.96\%} - EL$`, 'target rating'], ['critical loss rate', T`$\text{margin} - \text{costs} + E/A$`, 'before insolvency'], ['firm commitment', T`$n(P_{sale} - P_{guarantee})$`, 'risk of the bank']],
      mistakes: [['Equity covers expected losses.', 'The interest rate does; equity covers the unexpected.'], ['Deposits are capital.', 'They are debt.'], ['Best efforts guarantees the proceeds.', 'Only firm commitment does.'], ['Every bidder pays the own bid in a Dutch auction.', 'A uniform price applies.']],
      terms: [['wholesale bank', 'business with large customers'], ['banking / trading book', 'hold / resell'], ['going / gone concern', 'before / after failure'], ['poison pill', 'defence against a takeover'], ['originate-to-distribute', 'grant and pass on']],
      goals: [['Major risks', '<a href="#bk-risk">Part 1</a>, T1, P1'], ['Economic and regulatory capital, Basel', '<a href="#bk-cap">Part 2</a>, T2, P2'], ['Deposit insurance, moral hazard, originate-to-distribute', '<a href="#bk-ins">Part 3</a>, T3, T4, P3'], ['Investment banking, conflicts', '<a href="#bk-ib">Part 4</a>, T5, P4, P5'], ['Banking and trading book', 'Part 2']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/mlprediction">Machine Learning and Prediction</a>. Next: <a href="#/frm1fmp/insurance">Insurance Companies and Pension Plans</a>.',
    },
    defs: { w: ['Risk weight', ''], A: ['Asset', ''], EL: ['Expected loss', ''], Q: ['Loss quantile', '']},
    symbols: [['w_i', 'w'], ['A_i', 'A'], ['EL', 'EL'], ['Q_{99.96\\%}', 'Q']],
    terms: [['bank run', 'Many depositors withdraw their money at the same time.'], ['regulatory arbitrage', 'Shifting business to where rules demand less capital.'], ['prospectus', 'Legally required description of a security and its risks.'], ['syndicate', 'Group of banks that jointly places an issue.']],
  });
})();
