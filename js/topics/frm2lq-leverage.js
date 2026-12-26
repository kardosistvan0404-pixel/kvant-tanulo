/* FRM Part II · Liquidity and Treasury Risk · Liquidity and Leverage
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSrc(root) {
    caseLab(root, 'Which liquidity risk?', 'Funding, transaction or systemic?', [
      ['A fund must sell a bond, and its own order depresses the price by 2%.', 1, 'Transaction liquidity risk', 'Price impact of one’s own trade.'],
      ['A bank cannot renew its commercial paper.', 0, 'Funding liquidity risk', 'Rollover risk.'],
      ['Payment systems stop, no bank lends to any other.', 2, 'Systemic risk', 'Impairment of the financial system as a whole.'],
      ['The prime broker raises the haircut from 10 to 25%.', 0, 'Funding liquidity risk', 'Same collateral, less money.'],
      ['During the sale the price falls because buyers suspect the seller knows more.', 1, 'Transaction liquidity risk', 'Adverse selection, part of slippage.'],
    ], ['Funding', 'Transaction', 'Systemic']);
  }

  function vizRun(root) {
    const f = frame(root, 'Fractional reserve bank', 'Deposits 100, equity 10. Part is kept in cash, the rest in loans that bring only a part of their value if sold quickly.');
    const c = slider(f.ctr, { label: 'Cash and very liquid assets', min: 0, max: 60, step: 1, value: 15, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Discount on emergency sale of loans', min: 0, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Share of depositors withdrawing', min: 0, max: 1, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const L = 110 - c.value, need = Math.max(0, 100 * w.value - c.value), sold = need / (1 - h.value), ok = sold <= L, loss = Math.min(sold, L) * h.value, E = 10 - loss, X = linspace(0, 1, 100).map(x => [x, 10 - Math.min(L, Math.max(0, 100 * x - c.value) / (1 - h.value)) * h.value]), wx = Math.min(1, (c.value + (h.value > 0 ? 10 / h.value * (1 - h.value) : 1000)) / 100);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Share withdrawn', format: p0 }, y: { domain: [Math.min(-5, ...X.map(x => x[1])), 12], label: 'Equity', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[w.value, E]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Equity after the sale: <b>${n1(E)}</b></span><span>${!ok ? '<b>Not all depositors can be paid</b>' : E < 0 ? '<b>Insolvent through the run itself</b>' : 'Survives'}</span><span>${wx < 1 ? `Critical from ${p0(wx)}` : 'Safe even if all withdraw'}</span>`;
      explain(f.calc, [['Loans to be sold:', T`\frac{${F(100 * w.value, 0)} - ${c.value}}{1 - ${F(h.value, 2)}} = ${F(sold, 1)};\quad \text{loss}\ ${F(loss, 1)}`], ['Whoever believes that others withdraw does well to withdraw first. That makes a run self-fulfilling.', null]]);
    }
    upd();
  }

  function vizHc(root) {
    const f = frame(root, 'Haircut determines maximum leverage', 'A hedge fund buys securities by repo.');
    const h = slider(f.ctr, { label: 'Haircut before', min: 0.01, max: 0.5, step: 0.01, value: 0.05, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Haircut in the crisis', min: 0.01, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Equity of the fund (million)', min: 10, max: 500, step: 10, value: 100, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Price fall meanwhile', min: 0, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const A = e.value / h.value, E = e.value - A * d.value, B = Math.max(0, E / g.value), m = A;
      f.plot.innerHTML = bars([{ label: 'Position before', off: 0, w: 100, color: C1, text: n0(A) }, { label: 'After the price fall', off: 0, w: 100 * A * (1 - d.value) / m, color: MUTED, text: n0(A * (1 - d.value)) }, { label: 'Still permitted', off: 0, w: Math.min(100, 100 * B / m), color: C2, text: n0(B) }]);
      f.out.innerHTML = `<span>Leverage ${n1(1 / h.value)} becomes ${n1(1 / g.value)}</span><span>To be sold: <b>${n0(Math.max(0, A * (1 - d.value) - B))} million</b> ${E <= 0 ? '<b>(equity used up)</b>' : ''}</span>`;
      explain(f.calc, [['Maximum position = equity / haircut:', T`\frac{${e.value}}{${F(h.value, 2)}} = ${F(A, 0)};\quad \frac{${e.value} - ${F(A * d.value, 0)}}{${F(g.value, 2)}} = ${F(B, 0)}`], ['The rise in the haircut has a much stronger effect than the price loss.', null]]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'The leverage effect', 'Return on equity depending on leverage.');
    const a = slider(f.ctr, { label: 'Return on assets', min: -0.1, max: 0.2, step: 0.005, value: 0.08, format: h1 }, upd);
    const d = slider(f.ctr, { label: 'Cost of debt', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Leverage (assets / equity)', min: 1, max: 30, step: 0.5, value: 6, format: n1 }, upd);
    function upd() {
      const g = (x, r) => x * r - (x - 1) * d.value, R = g(l.value, a.value), Y = [g(30, a.value), a.value, g(30, a.value - 0.03), 0];
      draw(f.plot, { height: 190, x: { domain: [1, 30], label: 'Leverage', format: n0 }, y: { domain: [Math.max(-3, Math.min(...Y) - 0.05), Math.max(...Y) + 0.05], label: 'Return on equity', format: p0 }, legend: [{ label: 'chosen return on assets', color: C1 }, { label: '3 points lower', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[1, a.value], [30, g(30, a.value)]], color: C1, width: 3 }, { type: 'line', data: [[1, a.value - 0.03], [30, g(30, a.value - 0.03)]], color: C2, width: 3 }, { type: 'points', data: [[l.value, R]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Return on equity <b>${h1(R)}</b></span><span>Equity is lost if assets fall by ${p1(1 / l.value)}</span>`;
      explain(f.calc, [['', T`${F(l.value, 1)}\cdot ${PP(a.value, 1)} - ${F(l.value - 1, 1)}\cdot ${P(d.value, 1)} = ${P(R, 1)}`], ['Each additional turn of leverage adds the difference between the two rates, positive or negative:', T`${PP(a.value, 1)} - ${P(d.value, 1)} = ${P(a.value - d.value, 1)}`]]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'VaR when selling over several days', 'Equal amounts are sold each day; the risk falls step by step.');
    const v = slider(f.ctr, { label: 'One-day VaR of the whole position (million)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const t0 = slider(f.ctr, { label: 'Days needed', min: 1, max: 30, step: 1, value: 5, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Mean spread', min: 0, max: 0.05, step: 0.001, value: 0.01, format: p1 }, upd);
    const z = slider(f.ctr, { label: 'Standard deviation of the spread', min: 0, max: 0.05, step: 0.001, value: 0.004, format: p1 }, upd);
    function upd() {
      const k = t => Math.sqrt((1 + t) * (1 + 2 * t) / (6 * t)), P0 = 400, tc = 0.5 * P0 * s.value, sr = 0.5 * P0 * (s.value + 2.33 * z.value), X = Array.from({ length: 30 }, (_, i) => [i + 1, k(i + 1)]);
      draw(f.plot, { height: 170, x: { domain: [1, 30], label: 'Days', format: n0 }, y: { domain: [0, 6], label: 'Factor on one-day VaR', format: n0 }, legend: [{ label: 'gradual sale', color: C1 }, { label: 'full position until the end: √T', color: MUTED }], series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'line', data: X.map(x => [x[0], Math.sqrt(x[0])]), color: MUTED, width: 2, dash: '6 4' }, { type: 'points', data: [[t0.value, k(t0.value)]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Adjusted VaR: <b>${n1(v.value * k(t0.value))}</b></span><span>Spread costs for 400 million: ${n1(tc)} expected, <b>${n1(sr)}</b> at 99%</span>`;
      explain(f.calc, [['', T`${v.value}\sqrt{\frac{(1+${t0.value})(1+2\cdot ${t0.value})}{6\cdot ${t0.value}}} = ${v.value}\cdot ${F(k(t0.value), 3)} = ${F(v.value * k(t0.value), 1)}`], ['Spread risk factor:', T`\tfrac12\,(${F(s.value, 3)} + 2.33\cdot ${F(z.value, 3)}) = ${F(sr / P0, 4)}`]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/leverage', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 2',
    title: 'Liquidity and Leverage',
    lead: 'Banks turn deposits payable today into loans repaid in thirty years. That is not a defect of the system, it is its purpose. But the same transformation also takes place where no central bank stands by: in money market funds, investment vehicles, hedge funds. Its fuel is leverage, its lubricant is collateral. In 2008 it was found out what happens when both vanish on the same day.',
    tex: T`r^e = L\,\htmlClass{c-beta}{r^a} - (L-1)\,\htmlClass{c-prem}{r^d}`,
    legend: [['c-beta', 'return on assets'], ['c-prem', 'cost of debt']],
    story: [
      ['ll-src', '<path d="M60 8 V30 M60 30 L28 56 M60 30 L92 56" stroke="currentColor" stroke-width="6" fill="none"/><circle cx="60" cy="30" r="9" fill="var(--hero-accent)"/>', 'Sources of liquidity risk', 'Transformation and rollover'],
      ['ll-col', '<rect x="14" y="20" width="36" height="26" fill="none" stroke="currentColor" stroke-width="5"/><rect x="70" y="20" width="36" height="26" fill="var(--hero-accent)"/><path d="M50 26 H70 M70 40 H50" stroke="currentColor" stroke-width="4"/>', 'Collateral markets', 'Margin, repo, lending'],
      ['ll-lev', '<path d="M12 50 L108 22" stroke="currentColor" stroke-width="7"/><path d="M28 60 L36 44 L44 60 Z" fill="currentColor"/><circle cx="100" cy="12" r="8" fill="var(--hero-accent)"/>', 'Leverage', 'Multiplies in both directions'],
      ['ll-sys', '<circle cx="24" cy="18" r="8" fill="currentColor"/><circle cx="96" cy="18" r="8" fill="currentColor"/><circle cx="24" cy="48" r="8" fill="currentColor"/><circle cx="96" cy="48" r="8" fill="currentColor"/><circle cx="60" cy="33" r="10" fill="var(--hero-accent)"/><path d="M32 21 L51 30 M88 21 L69 30 M32 45 L51 37 M88 45 L69 37" stroke="currentColor" stroke-width="3"/>', 'Systemic risk', 'From one to all'],
    ],
    secs: [
      ['ll-theory', '0. Theory', 'Who may be liquid when all want to be?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Maturity transformation</b><p>Borrowing short, lending long.</p></div>
<div><b>Liquidity transformation</b><p>Turning illiquid assets into liquid claims.</p></div>
<div><b>Rollover risk</b><p>Short-term debt cannot be renewed, or only at a higher price.</p></div>
<div><b>Matched funding</b><p>Equal maturities of assets and debt.</p></div>
<div><b>Shadow banking</b><p>Bank-like activities outside regulated banks.</p></div>
<div><b>Rehypothecation</b><p>Pledged collateral is pledged again by the lender.</p></div>
<div><b>Haircut</b><p>Difference between the value of collateral and the loan.</p></div>
<div><b>Economic leverage</b><p>Leverage including derivatives and off-balance-sheet positions.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Keynes called the wish to hold money “liquidity preference”. In 1983 Diamond and Dybvig showed that a sound bank can have two equilibria: all remain calm, or all run. In 2022 they received the Nobel prize for it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a property of the whole</h3>
<p>An individual can always become liquid by selling. All together cannot: somebody has to hold the assets. This is why liquidity vanishes for all at once.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Debt can be renewed.</b> The basis of the whole model, and the first thing to fail.</p>
<p><b>2. Collateral keeps its value.</b> The lender’s haircut protects him, but not the borrower.</p>
<p><b>3. Spreads are normally distributed.</b> The 99% factor is a rule of thumb; in crises spreads jump.</p>
</div>`],
      ['ll-src', '1. Sources of liquidity risk', 'Transformation and rollover', T`
<viz vizSrc>
<viz vizRun>
<table class="t"><thead><tr><th>Institution</th><th>Special challenge</th></tr></thead><tbody>
<tr><td>Commercial bank</td><td>deposits payable at any time; asset-liability management, cash, central bank</td></tr>
<tr><td>Securities firm</td><td>repo and commercial paper; no deposits (Bear Stearns, Lehman)</td></tr>
<tr><td>Off-balance-sheet vehicles</td><td>conduits and SIVs financed long assets by short paper; banks had guaranteed</td></tr>
<tr><td>Money market fund</td><td>shares redeemable at 1.00; if value falls below 0.995 it “breaks the buck” (Reserve Primary Fund, September 2008)</td></tr>
<tr><td>Hedge fund</td><td>prime broker can raise margin, investors redeem; protection by lock-ups and gates</td></tr>
</tbody></table>
<p>Funding risk also hides in trades: merger arbitrage (deal financing fails), convertible arbitrage (2005 and 2008: many leveraged funds with the same position), mortgages with short fixed rates that must be refinanced.</p>`],
      ['ll-col', '2. Collateral markets', 'Margin, repo, lending', T`
<table class="t"><thead><tr><th>Transaction</th><th>Structure</th><th>Purpose</th></tr></thead><tbody>
<tr><td>Margin loan</td><td>broker lends money for the purchase of securities, which are held by him as collateral</td><td>leveraged purchase</td></tr>
<tr><td>Repo</td><td>sale with an agreement to repurchase; difference in price = interest</td><td>cash against securities, or obtaining a certain security</td></tr>
<tr><td>Securities lending</td><td>loan of a share or bond against cash; fee or rebate</td><td>short selling</td></tr>
<tr><td>Total return swap</td><td>economic exposure without ownership</td><td>hidden leverage, avoiding stock loan costs</td></tr>
</tbody></table>
<deal dealReh>
<viz vizHc>
<p>Risks: haircuts and rates change; the lender in a securities loan invests the cash collateral in longer, riskier paper (AIG, 2008); a failing prime broker holds clients’ securities that have been pledged on. More: <a href="#/frm2lq/repo">Repo</a>.</p>`],
      ['ll-lev', '3. Leverage', 'Multiplies in both directions', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Leverage</span>$$L = \frac{A}{E} = 1 + \frac{D}{E}$$</div><div class="fcard"><span class="flabel">Return on equity</span>$$r^e = L\,r^a - (L-1)\,r^d$$</div></div>
<viz vizLev>
<h3>What different trades do to the balance sheet</h3>
<table class="t"><thead><tr><th>Trade</th><th>Effect on a fund with 100 of cash and equity</th></tr></thead><tbody>
<tr><td>Purchase for 100 with 50% margin</td><td>assets 150 (50 cash, 100 shares), debt 50: L = 1.5</td></tr>
<tr><td>Short sale of 100, 50% margin</td><td>assets 200 (50 cash, 150 at the broker), liability 100: L = 2</td></tr>
<tr><td>Derivatives: forward or swap on 100</td><td>value 0; economically an asset and a liability of 100 each: L = 2</td></tr>
<tr><td>Option</td><td>count delta times value of the underlying; changes with the price</td></tr>
<tr><td>Long 100 and short 100</td><td>gross leverage high, market risk low</td></tr>
</tbody></table>
<p>A short position lengthens the balance sheet although it may reduce risk. Hence give leverage as gross and net, and never alone without the risk of the assets.</p>`],
      ['ll-sys', '4. Systemic risk', 'From one to all', T`
<h3>Transaction liquidity</h3>
<p>Good markets are <b>tight</b> (small spread), <b>deep</b> (large order with little effect) and <b>resilient</b> (price recovers quickly). Costs: trade processing, inventory, adverse selection, differences of opinion.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Expected transaction cost</span>$$\tfrac12\,P\,\bar s$$</div><div class="fcard"><span class="flabel">99% spread risk factor</span>$$\tfrac12(\bar s + 2.33\,\sigma_s)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">VaR over T days of liquidation</span>$$VaR_1\cdot\sqrt{\frac{(1+T)(1+2T)}{6T}}$$</div></div>
<viz vizLiq>
<p>Slippage: the price moves between decision and execution. Difference to the previous chapter: here risk falls evenly every day; there amounts are optimised.</p>
<h3>How one becomes all</h3>
<ul><li>fire sales depress prices for all holders;</li><li>higher haircuts reduce leverage in the whole market;</li><li>lenders cannot tell sound from unsound and lend to nobody;</li><li>payment and collateral chains stop.</li></ul>
<p>Measures of the crisis: Libor-OIS spread (from 10 to 365 basis points in 2008), basis between swap and Treasury, haircuts. More: <a href="#/frm2lq/liquidity">Liquidity risk</a>, <a href="#/frm2lq/dealer">Failure of dealer banks</a>.</p>`],
      ['ll-prac', 'In practice', 'Liquidity plan of a hedge fund', T`
<ol class="steps">
<li><b>List</b><span class="who">CFO</span><p>Three prime brokers, 4.2 billion of positions, 700 million equity.</p></li>
<li><b>Contracts</b><span class="who">lawyer</span><p>Two brokers may change margin overnight; one only with 90 days’ notice.</p></li>
<li><b>Free cash</b><span class="who">CFO</span><p>260 million in Treasury bills outside the brokers.</p></li>
<li><b>Investors</b><span class="who">CFO</span><p>Redemption quarterly, 60 days’ notice, gate of 20%.</p></li>
<li><b>Days until sold</b><span class="who">risk</span><p>70% in five days, 12% longer than a month.</p></li>
<li><b>Stress</b><span class="who">risk</span><p>Haircuts doubled, prices −5%, redemptions 20%.</p></li>
<li><b>Gap</b><span class="who">committee</span><p>90 million short.</p></li>
<li><b>Act</b><span class="who">portfolio manager</span><p>Halve convertible bonds, longer margin commitment for a fee.</p></li>
</ol>`],
    ],
    deals: { dealReh: { w: 740, h: 180, aria: 'Rehypothecation chain', nodes: { H: { x: 95, y: 80, label: 'Hedge fund', sub: 'pledges bond', kind: 'me', w: 130 }, P: { x: 280, y: 80, label: 'Prime broker', sub: 'pledges it again', kind: 'bank', w: 140 }, D: { x: 465, y: 80, label: 'Dealer', sub: 'and again', kind: 'bank', w: 130 }, M: { x: 650, y: 80, label: 'Money fund', sub: 'lends cash', kind: 'mkt', w: 130 } }, edges: [{ from: 'H', to: 'P', label: '', color: 'c1' }, { from: 'P', to: 'D', label: '', color: 'c1' }, { from: 'D', to: 'M', label: '', color: 'c1' }], caption: 'The arrows show the bond; cash flows the other way. One bond supports three loans. If a link fails, the hedge fund has to look for its bond.' } },
    viz: { vizSrc, vizRun, vizHc, vizLev, vizLiq },
    qa: [
      ['Differentiate transaction, funding and systemic liquidity risk.', 'Transaction liquidity risk is that trading moves the price adversely. Funding liquidity risk arises when creditors withdraw credit or change terms, so that positions must be unwound; it stems from short-term financing of longer assets. Systemic risk is a general impairment of the financial system, in which credit and payments no longer function. The types reinforce one another.', ['price impact', 'rollover', 'system']],
      ['How do banks transform liquidity, and why are they fragile?', 'They finance long-term illiquid loans by deposits redeemable at par at any time, holding only a fraction in reserves. Asset-liability management matches expected needs, but a general loss of confidence exceeds any reserve, since loans can be sold only at a discount. As early withdrawers are paid in full, a run may be self-fulfilling. Deposit insurance and central banks reduce this danger.', ['fractional reserves', 'run', 'insurance']],
      ['Compare transactions in collateral markets and their risks.', 'Margin loans, repos and securities lending are all secured loans, by legal form pledges or sales with repurchase; total return swaps provide the same exposure synthetically. They enable leverage and short selling. Risks are changes in haircuts and rates, reinvestment of cash collateral, counterparty default and rehypothecation.', ['economically similar', 'leverage, shorting', 'haircut, rehypothecation']],
      ['Explain the leverage effect and the impact of trades on leverage.', 'Return on equity equals leverage times return on assets minus leverage less one times the cost of debt. Leverage raises return if assets earn more than debt costs and increases losses otherwise. Margin purchases, short positions and derivatives all increase economic leverage; derivatives have to be translated into equivalent positions. Leverage must be judged together with the riskiness of assets.', ['formula', 'both directions', 'economic balance sheet']],
      ['How is VaR adjusted for liquidation over several days?', 'If equal parts are sold daily, the remaining position and its risk decline. The daily variances sum to the one-day variance times (1+T)(1+2T)/(6T); its root multiplies the one-day VaR. In addition one considers expected transaction cost, half the mean spread, and a 99% spread risk factor of half the mean plus 2.33 standard deviations.', ['declining position', 'factor', 'spread risk']],
    ],
    probs: [
      ['Leverage effect (3 points)', 'Return on assets 8%, cost of debt 5%. Return on equity at leverage 6? If assets return 3%? Leverage needed for 15%?', [
        ['8%', T`$$48 - 25 = 23\%$$`],
        ['3%', T`$$18 - 25 = -7\%$$`],
        ['Required', T`$$8 + 3(L-1) = 15:\ L = 3.33$$`]]],
      ['Liquidation (3 points)', 'One-day VaR 20 million, sale over 5 days. Adjusted VaR? With √5?', [
        ['Factor', T`$$\sqrt{6\cdot 11/30} = 1.483$$`],
        ['VaR', T`$$29.7$$`],
        ['√5', T`$$44.7$$`]]],
      ['Spread (3 points)', '400 million position; mean spread 1%, standard deviation 0.4%. Expected cost and 99% cost?', [
        ['Expected', T`$$2.0$$`],
        ['99%', T`$$\tfrac12\cdot 400\cdot (0.01 + 0.00932) = 3.86$$`]]],
      ['Haircut spiral (3 points)', 'Equity 100, haircut 5%, position 2,000. Prices −2%, haircut to 20%. Sales?', [
        ['Equity', T`$$100 - 40 = 60$$`],
        ['Permitted', T`$$60/0.2 = 300$$`],
        ['Sale', T`$$1{,}960 - 300 = 1{,}660$$`]]],
      ['Short position (2 points)', 'Fund with 100 cash sells shares of 100 short, 50% margin. Balance sheet and leverage?', [
        ['Assets', T`$$50\ \text{cash} + 150\ \text{at the broker} = 200$$`],
        ['Leverage', T`$$200/100 = 2$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund Halden has equity of 200 million and holds convertible bonds of 1,000 million financed by repo with a haircut of 15% (cash needed 150). Hedge: shares sold short for 500 million. The remaining 50 million are in Treasury bills. Bonds yield 6%, repo costs 4.5%. In a crisis bonds fall by 5% without any movement in the shares, and the haircut rises to 25%. The bonds have a mean spread of 1.5% with a standard deviation of 1%; selling takes ten days.</p>',
    mcq: [
      ['Case: cash required by the haircut after the crisis movement is about:', ['238 million', '150 million', '50 million', '1,000 million'], 0, '25% of 950.'],
      ['Case: remaining equity and conclusion:', ['150 million: not enough for 238, bonds must be sold', '200 million: sufficient', '0', '250 million'], 0, 'Loss of 50 on the bonds.'],
      ['Case: 99% spread risk factor of the bonds:', ['1.92%', '0.75%', '3.83%', '2.5%'], 0, '½ (1.5 + 2.33 × 1).'],
      ['Case: factor on one-day VaR for ten days:', ['1.96', '3.16', '1', '10'], 0, '√(11 × 21/60) = √3.85.'],
      ['Rollover risk is:', ['the risk that short-term debt cannot be renewed on acceptable terms', 'price risk of bonds', 'the risk of fraud', 'exchange rate risk'], 0, 'It arises from maturity transformation.'],
      ['A money market fund “breaks the buck” if:', ['its value per share falls below 0.995', 'it raises fees', 'interest rates rise', 'it buys Treasury bills'], 0, 'Then investors can no longer be paid 1.00.'],
      ['If return on assets is lower than the cost of debt, higher leverage:', ['reduces return on equity', 'raises it', 'has no effect', 'reduces the cost of debt'], 0, 'Each turn adds the (negative) difference.'],
      ['Which statement on derivatives and leverage is correct?', ['They create economic leverage although their value may be zero at the start', 'They never create leverage', 'They only count if exchange-traded', 'They reduce assets'], 0, 'A forward equals a purchase on credit.'],
      ['Rehypothecation means:', ['pledged collateral is used by the recipient for his own borrowing', 'collateral is returned early', 'a haircut is applied twice', 'collateral is destroyed'], 0, 'After Lehman’s failure clients had to wait years for their securities.'],
      ['A market is resilient if:', ['prices recover quickly after a large order', 'spreads are small', 'large orders are prohibited', 'prices never move'], 0, 'Small spread means tightness; the capacity for large orders is depth.'],
      ['Why is the factor for gradual liquidation lower than √T?', ['The position falls every day', 'Volatility falls', 'Spread is included', 'Correlation is negative'], 0, 'Only the remaining part bears risk.'],
      ['Which institution has access to a lender of last resort in normal times?', ['Commercial bank', 'Hedge fund', 'Structured investment vehicle', 'Convertible bond fund'], 0, 'This is a main difference between banks and shadow banks.'],
    ],
    sum: {
      formulas: [['return on equity', T`$L r^a-(L-1)r^d$`, ''], ['maximum leverage', T`$1/h$`, 'h haircut'], ['gradual sale', T`$VaR_1\sqrt{\tfrac{(1+T)(1+2T)}{6T}}$`, ''], ['spread factor', T`$\tfrac12(\bar s+2.33\sigma_s)$`, '99%']],
      mistakes: [['Leverage = debt / equity.', 'Assets / equity.'], ['Factor √T.', 'Position falls.'], ['Short sale reduces the balance sheet.', 'Increases.'], ['Repo is a purchase.', 'A secured loan.']],
      terms: [['SIV', 'structured investment vehicle'], ['conduit', 'vehicle issuing asset-backed commercial paper'], ['gate', 'limit on redemptions'], ['slippage', 'price movement until execution'], ['prime broker', 'bank serving hedge funds']],
      goals: [['Sources, institutions', '<a href="#ll-src">Part 1</a>, T1, T2'], ['Collateral markets', '<a href="#ll-col">Part 2</a>, T3, P4'], ['Leverage', '<a href="#ll-lev">Part 3</a>, T4, P1, P5'], ['Transaction liquidity, systemic risk', '<a href="#ll-sys">Part 4</a>, T5, P2, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/liquidity">Liquidity Risk</a>. Next: <a href="#/frm2lq/indicators">Early Warning Indicators</a>.',
    },
    defs: { re: ['Return on equity', ''], ra: ['Return on assets', ''], rd: ['Cost of debt', ''], L: ['Leverage: assets divided by equity', ''], A: ['Assets', ''], E: ['Equity', ''], D: ['Debt', ''], s: ['Mean proportional spread', ''], S: ['Standard deviation of the spread', ''], T: ['Days needed for liquidation', ''], P: ['Mid price of the position', ''], h: ['Haircut', ''] },
    symbols: [['r^e', 're'], ['r^a', 'ra'], ['r^d', 'rd'], [T`\bar s`, 's'], [T`\sigma_s`, 'S'], ['L', 'L'], ['A', 'A'], ['E', 'E'], ['D', 'D'], ['T', 'T'], ['P', 'P'], ['h', 'h']],
    terms: [['Libor-OIS spread', 'Difference between interbank and overnight index swap rates: price of bank risk.'], ['lock-ups', 'Period in which investors may not withdraw.'], ['commercial paper', 'Short-term debt of companies.']],
  });
})();
