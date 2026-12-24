/* FRM Part II · Risk Management and Investment Management · Hedge Fund Investment Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizFam(root) {
    caseLab(root, 'Who pays, and why?', 'Assign the source of return to the strategy.', [
      ['Shareholders of the target who do not want to wait for the closing.', 1, 'Merger arbitrage (event-driven)', 'They sell certainty; the arbitrageur insures the deal.'],
      ['Issuers who need money quickly and sell an option too cheaply.', 2, 'Convertible arbitrage (relative value)', 'Provision of liquidity.'],
      ['Investors who overrate one company and underrate another in the same industry.', 0, 'Equity long/short', 'Selection on both sides.'],
      ['Hedgers and slow investors who create trends.', 3, 'CTA (macro and trend)', 'Trend following on futures.'],
      ['Banks that must sell bad loans for regulatory reasons.', 1, 'Distressed (event-driven)', 'Forced sellers.'],
    ], ['Equity', 'Event-driven', 'Relative value', 'Macro and CTA']);
  }

  function vizPair(root) {
    const f = frame(root, 'Long/short: what remains of the market?', 'Capital 100. Long shares beat the market by the alpha shown, short ones lag behind.');
    const l = slider(f.ctr, { label: 'Long', min: 0, max: 200, step: 5, value: 110, format: n0 }, upd), s = slider(f.ctr, { label: 'Short', min: 0, max: 200, step: 5, value: 60, format: n0 }, upd), a = slider(f.ctr, { label: 'Alpha on each side', min: -0.1, max: 0.1, step: 0.005, value: 0.03, format: h1 }, upd), m = slider(f.ctr, { label: 'Market return', min: -0.5, max: 0.4, step: 0.01, value: -0.2, format: h0 }, upd);
    function upd() {
      const L = l.value * (m.value + a.value), S = -s.value * (m.value - a.value), g = l.value + s.value, n = l.value - s.value;
      f.plot.innerHTML = table(['', 'Position', 'Result'], [['Long', n0(l.value), s1(L)], ['Short', '−' + n0(s.value), s1(S)], ['<b>Fund</b>', `gross ${n0(g)}%, net ${s0(n)}%`, `<b>${s1(L + S)}</b>`], ['Market', '100', s1(100 * m.value)]], [2]);
      f.out.innerHTML = `<span>From the market <b>${s1(n * m.value)}</b></span><span>From selection <b>${s1(g * a.value)}</b></span>`;
      explain(f.calc, [['Net exposure times market plus gross exposure times alpha:', T`${n0(n).replace('-', '−')}\%\cdot ${P(m.value, 0)} + ${n0(g)}\%\cdot ${P(a.value, 1)} = ${F(L + S, 1)}`], ['Net exposure is what one can buy cheaply. Gross exposure is what fees should be paid for, and what a squeeze threatens.', null]]);
    }
    upd();
  }

  function vizMa(root) {
    const f = frame(root, 'Merger arbitrage: what must one believe?', 'Offer in shares of the bidder.');
    const o = slider(f.ctr, { label: 'Value of the offer', min: 30, max: 60, step: 0.5, value: 40, format: n1 }, upd), p = slider(f.ctr, { label: 'Price of the target', min: 20, max: 60, step: 0.25, value: 37.5, format: n2 }, upd), d = slider(f.ctr, { label: 'Price if the deal fails', min: 10, max: 50, step: 0.5, value: 30, format: n1 }, upd), t0 = slider(f.ctr, { label: 'Months to closing', min: 1, max: 24, step: 1, value: 5, format: n0 }, upd), q = slider(f.ctr, { label: 'Your probability of success', min: 0, max: 1, step: 0.01, value: 0.85, format: p0 }, upd);
    function upd() {
      const G = o.value - p.value, L = p.value - d.value, ok = G > 0 && L > 0, c = ok ? L / (G + L) : null, e = (q.value * G - (1 - q.value) * L) / p.value, y = t0.value / 12;
      f.plot.innerHTML = bars([{ label: 'Gain on success', off: 0, w: 100 * Math.max(0, G) / 50, color: C1, text: s2(G) }, { label: 'Loss on failure', off: 0, w: 100 * Math.max(0, L) / 50, color: C2, text: s2(-L) }]);
      f.out.innerHTML = `<span>Break-even probability <b>${ok ? p0(c) : 'price outside the range'}</b></span><span>Expected return a year <b>${h1(e / y)}</b></span><span>On success ${h1(G / p.value / y)}</span>`;
      explain(f.calc, [['', T`\frac{${F(q.value, 2)}\cdot ${FP(G, 2)} - ${F(1 - q.value, 2)}\cdot ${FP(L, 2)}}{${F(p.value, 2)}}\cdot\frac{12}{${t0.value}} = ${P(e / y, 1)}`], ['Delay is a hidden failure: twice the time, half the annual return. Hedge with an exchange offer: sell short the bidder’s shares according to the ratio.', null]]);
    }
    upd();
  }

  function vizCb(root) {
    const f = frame(root, 'Convertible arbitrage: gamma, carry, credit', 'Bond convertible into 20 shares at 48; 12 shares sold short (delta 0.6). One period.');
    const s = slider(f.ctr, { label: 'Move of the share', min: -0.4, max: 0.4, step: 0.01, value: -0.15, format: h0 }, upd), g = slider(f.ctr, { label: 'Gamma per share', min: 0, max: 0.05, step: 0.005, value: 0.02, format: n3 }, upd), c = slider(f.ctr, { label: 'Coupon and interest on short sale minus costs', min: -5, max: 15, step: 1, value: 3, format: s0 }, upd), w = slider(f.ctr, { label: 'Widening of the credit spread (basis points)', min: -100, max: 600, step: 25, value: 0, format: s0 }, upd);
    function upd() {
      const h = x => { const D = 48 * x; return 10 * g.value * D * D; }, K = -0.0004 * 1000 * w.value, T0 = h(s.value) + c.value + K, X = linspace(-0.4, 0.4, 80).map(x => [x, h(x) + c.value + K]);
      draw(f.plot, { height: 190, x: { domain: [-0.4, 0.4], label: 'Share', format: p0 }, y: { domain: [Math.min(-10, ...X.map(x => x[1])) * 1.1, Math.max(20, ...X.map(x => x[1])) * 1.05], label: 'Result per bond of 1,000', format: n0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: 0, color: MUTED }, { type: 'points', data: [[s.value, T0]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Gamma ${s1(h(s.value))}</span><span>Carry ${s1(c.value)}</span><span>Credit <b>${s1(K)}</b></span><span>Total <b>${s1(T0)}</b></span>`;
      explain(f.calc, [['', T`20\cdot\tfrac12\cdot ${F(g.value, 3)}\cdot(48\cdot ${FP(s.value, 2)})^2 ${c.value < 0 ? '-' : '+'} ${F(Math.abs(c.value), 0)} ${K < 0 ? '-' : '+'} ${F(Math.abs(K), 0)} = ${F(T0, 1)}`], ['Credit: duration of 4 assumed. In 2008 shares, spreads and financing moved against the strategy at once: gamma did not suffice.', null]]);
    }
    upd();
  }

  function vizFi(root) {
    const f = frame(root, 'Fixed income arbitrage: small spread, large leverage', 'Buy a cheap bond, sell an expensive one of duration 6.');
    const s = slider(f.ctr, { label: 'Yield difference (basis points)', min: 1, max: 60, step: 1, value: 15, format: n0 }, upd), l = slider(f.ctr, { label: 'Leverage', min: 1, max: 40, step: 1, value: 25, format: n0 }, upd), w = slider(f.ctr, { label: 'Difference widens by (basis points)', min: -15, max: 100, step: 1, value: 40, format: s0 }, upd);
    function upd() {
      const c = l.value * s.value / 1e4, x = -l.value * 6 * w.value / 1e4, r = s.value / 6;
      f.plot.innerHTML = bars([{ label: 'Carry a year', off: 0, w: Math.min(100, 100 * c), color: C1, text: h1(c) }, { label: 'Loss (gain) from widening', off: 0, w: Math.min(100, 100 * Math.abs(x)), color: x < 0 ? C2 : C1, text: h1(x) }]);
      f.out.innerHTML = `<span>Result <b>${h1(Math.max(-1, c + x))}</b>${c + x <= -1 ? ' (capital lost)' : ''}</span><span>A widening of only <b>${n1(r)} bp</b> consumes the annual carry</span>`;
      explain(f.calc, [['', T`${l.value}\cdot(${F(s.value, 0)} - 6\cdot ${FP(w.value, 0)})\,{\small\text{bp}} = ${P(c + x, 1)}`], ['One may be right in the end and be bankrupt before. That is the “limit of arbitrage”.', null]]);
    }
    upd();
  }

  function vizFul(root) {
    const f = frame(root, 'Distressed: find the fulcrum security', 'Claims: senior secured 60, senior unsecured 50, subordinated 40, equity.');
    const v = slider(f.ctr, { label: 'Value of the company', min: 0, max: 220, step: 5, value: 85, format: n0 }, upd), p = slider(f.ctr, { label: 'Purchase price of the unsecured bond (per 100)', min: 5, max: 100, step: 1, value: 35, format: n0 }, upd), y = slider(f.ctr, { label: 'Years until reorganisation', min: 0.5, max: 6, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      let r = v.value; const C = [['Senior secured', 60], ['Senior unsecured', 50], ['Subordinated', 40]], R = C.map(c => { const g = Math.min(c[1], r); r -= g; return g / c[1]; }), k = R.findIndex(x => x < 1), u = 100 * R[1], irr = u > 0 ? Math.pow(u / p.value, 1 / y.value) - 1 : -1;
      f.plot.innerHTML = bars(C.map((c, i) => ({ label: `${c[0]} (${c[1]})`, off: 0, w: 100 * R[i], color: i === k ? C2 : C1, text: p0(R[i]) })).concat([{ label: 'Equity', off: 0, w: Math.min(100, r), color: MUTED, text: n0(r) }]));
      f.out.innerHTML = `<span>Fulcrum: <b>${k < 0 ? 'none, all debts are covered' : C[k][0].toLowerCase()}</b></span><span>Unsecured bond: ${n0(u)} for ${n0(p.value)}, <b>${h0(irr)} a year</b></span>`;
      explain(f.calc, [['', T`\frac{\min(50,\ ${v.value}-60)}{50} = ${P(Math.max(0, R[1]), 0)},\quad \left(\frac{${F(u, 0)}}{${p.value}}\right)^{1/${F(y.value, 1)}} - 1`], ['Red: the class in which value runs out. It receives the new shares and therefore control.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/hfstrategies', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'Hedge Fund Investment Strategies',
    lead: 'Before every trade a good hedge fund manager asks one question: who pays me, and why? Someone in a hurry, someone who has to, someone who is wrong? If no answer can be found, the usual one applies: nobody pays, and the profit is the premium for a risk that has not yet shown itself.',
    tex: T`C^* = \frac{\htmlClass{c-prem}{L}}{\htmlClass{c-beta}{G} + L}`,
    legend: [['c-beta', 'gain if the deal succeeds'], ['c-prem', 'loss if it fails; C*: break-even probability']],
    story: [
      ['hs-equ', '<path d="M20 54 V20" stroke="var(--hero-accent)" stroke-width="16"/><path d="M52 54 V36" stroke="currentColor" stroke-width="16"/><path d="M74 14 L104 48" stroke="currentColor" stroke-width="5"/><path d="M10 56 H66" stroke="currentColor" stroke-width="4"/>', 'Equity', 'Long, short, or both'],
      ['hs-eve', '<circle cx="42" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="74" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Event-driven', 'Mergers and distress'],
      ['hs-rel', '<path d="M12 18 C40 10 70 26 108 16 M12 46 C40 54 70 38 108 48" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 22 V42" stroke="var(--hero-accent)" stroke-width="6"/>', 'Relative value', 'Small differences, large leverage'],
      ['hs-mac', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 32 H84 M60 8 C44 24 44 40 60 56 M60 8 C76 24 76 40 60 56" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Macro and CTA', 'The world as a market'],
    ],
    secs: [
      ['hs-theory', '0. Theory', 'Alpha, beta, hidden beta', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Gross exposure</b><p>Long plus short.</p></div>
<div><b>Net exposure</b><p>Long minus short.</p></div>
<div><b>Alternative beta</b><p>Reward for factors such as credit, volatility, illiquidity.</p></div>
<div><b>Merger spread</b><p>Difference between offer and price.</p></div>
<div><b>Delta hedge</b><p>Short sale that cancels small share movements.</p></div>
<div><b>Gamma</b><p>Gain from large movements in either direction.</p></div>
<div><b>Fulcrum security</b><p>Debt class in which company value runs out.</p></div>
<div><b>CTA</b><p>Commodity trading adviser; trades futures, mostly trends.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Benjamin Graham bought bonds convertible into shares and sold the shares short in the 1920s already; at Salomon and Goldman Sachs risk arbitrage became a department in the 1950s. The strategies are older than the word hedge fund. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every return has a payer</h3>
<p>$R-r_f=\alpha+\sum\beta_kF_k+\varepsilon$. Much “alpha” is alternative beta: sold volatility, credit, illiquidity. In quiet times it looks like skill.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Prices converge in time.</b> They may diverge first; financing and investors have less patience.</p>
<p><b>2. Short sales are possible.</b> Lenders can recall shares; fees can explode.</p>
<p><b>3. Correlations between strategies remain low.</b> In crises they do not.</p>
</div>`],
      ['hs-equ', '1. Equity', 'Long, short, or both', T`
<viz vizFam>
<viz vizPair>
<table class="t"><thead><tr><th>Strategy</th><th>Net exposure</th><th>Risk</th></tr></thead><tbody>
<tr><td>Long/short</td><td>typically 20 to 60%</td><td>market, small companies, squeeze</td></tr>
<tr><td>Market neutral</td><td>about 0</td><td>crowded factors, model</td></tr>
<tr><td>Long only, concentrated</td><td>100% and more</td><td>full market risk</td></tr>
<tr><td>Dedicated short</td><td>negative</td><td>unlimited loss, rising markets</td></tr>
</tbody></table>
<p><b>Short squeeze:</b> rising prices force short sellers to buy, which raises prices further. GameStop in January 2021 rose from below 20 to intraday prices above 400 dollars.</p>`],
      ['hs-eve', '2. Event-driven', 'Mergers and distress', T`
<viz vizMa>
<div class="fgrid">
<div class="fcard"><span class="flabel">Expected annual return</span>$$\frac{C\,G-(1-C)\,L}{Y\,P}$$</div>
<div class="fcard"><span class="flabel">Break-even probability</span>$$C^*=\frac{L}{G+L}$$</div>
</div>
<h3>Distressed securities</h3>
<viz vizFul>
<p>Forced sellers (funds that may only hold investment grade, banks) push prices below value. Risks: lengthy proceedings, legal ranking, valuation. The buyer of the fulcrum class obtains control. In detail: <a href="#/frm2im/distress">Distress: symptoms and remedies</a>.</p>
<h3>Activists</h3>
<p>They do not wait for price convergence but bring it about: payout, spin-off, sale, new management. Other shareholders benefit for free; it is therefore only worthwhile with a large, concentrated position.</p>`],
      ['hs-rel', '3. Relative value', 'Small differences, large leverage', T`
<viz vizCb>
<p>Three legs: <b>gamma</b> (profit if actual volatility exceeds the one paid for), <b>carry</b> (coupon plus interest on proceeds of the short sale minus borrowing fee and dividends), <b>credit</b> (loss if the spread widens; hedge with CDS).</p>
<viz vizFi>
<p>Statistical arbitrage: pairs or hundreds of shares that return to their mean; holding days, high turnover. Danger: many have the same model (August 2007).</p>
<h3>Why does arbitrage not disappear?</h3>
<ul><li>the difference may widen first (Shleifer and Vishny);</li><li>short sales are expensive or can be recalled;</li><li>lenders raise margins when it hurts most;</li><li>investors withdraw after losses, just when the opportunity is greatest.</li></ul>`],
      ['hs-mac', '4. Macro and CTA', 'The world as a market', T`
<deal dealHs>
<table class="t"><thead><tr><th></th><th>Global macro</th><th>CTA / managed futures</th></tr></thead><tbody>
<tr><td>Basis</td><td>economic analysis, judgement</td><td>rules, mostly trends</td></tr>
<tr><td>Instruments</td><td>interest rates, currencies, shares, commodities</td><td>exchange-traded futures</td></tr>
<tr><td>Profile</td><td>irregular; large successes and errors</td><td>like a long straddle</td></tr>
<tr><td>In crises</td><td>mixed</td><td>good in long ones, poor at sharp reversals</td></tr>
</tbody></table>
<p>Emerging markets: less efficient, but political, currency and liquidity risks; short sales often impossible, hence mostly long.</p>
<p>In more detail with strategies calculated through: <a href="#/caia1hf/macro">CAIA macro</a>, <a href="#/caia1hf/event">event-driven</a>, <a href="#/caia1hf/relval">relative value</a>, <a href="#/caia1hf/equity">equity</a>. Data and biases: <a href="#/frm2im/hedgefunds">Hedge funds</a>.</p>`],
      ['hs-prac', 'In practice', 'Checking a merger position', T`
<ol class="steps">
<li><b>Offer</b><span class="who">analyst</span><p>0.8 shares of the bidder (50) = 40; target 37.50.</p></li>
<li><b>Payer</b><span class="who">analyst</span><p>Index funds and private investors sell after the announcement.</p></li>
<li><b>Fallback</b><span class="who">analyst</span><p>Price before the offer, adjusted for the market: 30.</p></li>
<li><b>Market’s view</b><span class="who">analyst</span><p>(37.5 − 30)/10 = 75%.</p></li>
<li><b>Own view</b><span class="who">lawyer</span><p>Competition authority: 85%, five months.</p></li>
<li><b>Hedge</b><span class="who">trader</span><p>Sell 0.8 bidder shares short per share.</p></li>
<li><b>Size</b><span class="who">risk</span><p>Failure must cost less than 1% of the fund.</p></li>
<li><b>Sum</b><span class="who">risk</span><p>25 deals fail together in a crash: limit for all together.</p></li>
</ol>`],
    ],
    deals: { dealHs: { w: 740, h: 270, aria: 'Four families and their hidden factors', nodes: { E: { x: 105, y: 45, label: 'Equity', kind: 'me', w: 140 }, V: { x: 105, y: 105, label: 'Event-driven', kind: 'me', w: 140 }, R: { x: 105, y: 165, label: 'Relative value', kind: 'me', w: 140 }, C: { x: 105, y: 225, label: 'Macro and CTA', kind: 'me', w: 140 }, B: { x: 600, y: 60, label: 'Market falls sharply', sub: 'loss', kind: 'mkt', w: 180 }, L: { x: 600, y: 140, label: 'Liquidity disappears', sub: 'loss', kind: 'mkt', w: 180 }, T: { x: 600, y: 225, label: 'Long trends', sub: 'gain', kind: 'bank', w: 180 } }, edges: [{ from: 'E', to: 'B', label: '', color: 'c2' }, { from: 'V', to: 'B', label: '', color: 'c2' }, { from: 'R', to: 'L', label: '', color: 'c2' }, { from: 'V', to: 'L', label: '', color: 'c2' }, { from: 'C', to: 'T', label: '', color: 'c3' }], caption: 'Three families lose in similar events; only the fourth usually gains then.' } },
    viz: { vizFam, vizPair, vizMa, vizFul, vizCb, vizFi },
    qa: [
      ['Why does merger arbitrage resemble a sold put?', 'It earns many small, limited gains (the spread) and rarely suffers large losses when deals fail; and deals fail mostly when markets fall sharply. The payoff is flat upwards and falls downwards, as with a short put on the market.', ['limited gain', 'rare large loss', 'market dependence']],
      ['Explain the three sources of return of convertible arbitrage.', 'Gamma: with a delta-neutral position large movements in either direction are profitable. Carry: coupon and interest on short sale proceeds minus borrowing costs and dividends. Credit and cheapness: the bond is bought below its theoretical value, but widening spreads and withdrawal of funding cause losses.', ['gamma', 'carry', 'credit']],
      ['What limits arbitrage in reality?', 'Differences may widen before they close; short sales are costly and recallable; lenders increase margins; investors redeem after losses. An arbitrageur with limited capital can therefore be correct and yet be forced out.', ['divergence', 'short sale', 'capital']],
      ['What is the significance of the fulcrum security?', 'It is the class of claims in which the value of the company runs out. Classes above are repaid, those below receive nothing; the fulcrum class usually receives the new equity and thus control. Distressed investors look for it because gains and influence are greatest.', ['definition', 'control']],
      ['Distinguish alpha from alternative beta and explain why this matters.', 'Alpha is the return that cannot be explained by risk factors. Alternative beta is compensation for factors such as sold volatility, credit or illiquidity. In calm samples both look alike; in crises alternative beta produces losses at the same time everywhere. It can also be bought more cheaply through rules.', ['definition', 'crisis', 'fees']],
    ],
    probs: [
      ['Merger arbitrage (4 points)', 'Ratio 0.8, bidder 50, target 37.5, fallback 30, five months. Spread, annualised? Implied probability? Expected annual return at 85%?', [
        ['Spread', T`$$2.5 = 6.67\%;\ \times 12/5 = 16\%$$`],
        ['Implied', T`$$75\%$$`],
        ['Expected', T`$$\frac{0.85\cdot 2.5 - 0.15\cdot 7.5}{37.5}\cdot 2.4 = 6.4\%$$`]]],
      ['Convertible (4 points)', 'Ratio 20, share 48, delta 0.6, gamma 0.02. Short position? Result at +5% and −15%? With spread +200 bp, duration 4 in the second case?', [
        ['Short', T`$$12\ \text{shares}$$`],
        ['Gamma', T`$$10\cdot 0.02\cdot 2.4^2 = 1.15;\quad 10\cdot 0.02\cdot 7.2^2 = 10.37$$`],
        ['Credit', T`$$-80 + 10.4 = -69.6$$`]]],
      ['Leverage (2 points)', '15 bp, leverage 25, duration 6, widening 40 bp. Carry, loss?', [
        ['Carry', T`$$3.75\%$$`],
        ['Loss', T`$$25\cdot 6\cdot 0.4\% = 60\%$$`]]],
      ['Exposure (3 points)', 'Long 110, short 60, alpha 3% on each side, market −20%. Result, broken down?', [
        ['Market', T`$$50\%\cdot(-20\%) = -10$$`],
        ['Selection', T`$$170\%\cdot 3\% = 5.1$$`],
        ['Total', T`$$-4.9$$`]]],
      ['Fulcrum (3 points)', 'Value 85; secured 60, unsecured 50, subordinated 40. Recoveries? Bond bought at 35, two years: annual return?', [
        ['Recoveries', T`$$100\%, 50\%, 0$$`],
        ['Return', T`$$\sqrt{50/35} - 1 = 19.5\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Multi-strategy fund Weasel: 30% merger arbitrage (40 deals), 30% convertible arbitrage with leverage 4, 20% fixed income arbitrage with leverage 20, 20% equity long/short (net 50%). It describes itself as market neutral with volatility of 4% over the last four calm years. One target trades at 48 with an offer of 50 in cash; without the offer it would be at 40. Closing in six months.</p>',
    mcq: [
      ['Case: break-even probability of the merger:', ['80%', '20%', '96%', '50%'], 0, 'L/(G + L) = 8/10.'],
      ['Case: in a crash with drying up liquidity one should expect:', ['simultaneous losses in all four strategies', 'gains from gamma that offset everything', '4% volatility', 'losses only in equities'], 0, 'Failed deals, wider spreads, margin calls and net exposure coincide.'],
      ['Case: the best diversifying addition would be:', ['a trend-following CTA', 'distressed bonds', 'a second merger fund', 'more leverage in bonds'], 0, 'It tends to gain in long crises.'],
      ['Case: the fund’s claim to be market neutral is doubtful because:', ['net long shares and short options on market and liquidity are contained', 'it has 40 deals', 'volatility is 4%', 'it holds bonds'], 0, 'Four calm years do not show the hidden beta.'],
      ['A long/short fund with long 130 and short 70 has gross and net exposure of:', ['200% and 60%', '60% and 200%', '130% and 70%', '200% and 200%'], 0, 'Sum and difference.'],
      ['In a share exchange merger one hedges by:', ['selling the bidder’s shares short at the exchange ratio', 'buying the bidder’s shares', 'selling the target short', 'buying government bonds'], 0, 'Otherwise the value of the offer fluctuates with the bidder.'],
      ['Convertible arbitrage is profitable when:', ['actual volatility exceeds that paid for in the bond', 'share prices stand still', 'credit spreads widen', 'dividends rise'], 0, 'It is long gamma; dividends must be paid on the short position.'],
      ['Which risk remains after the delta hedge of a convertible?', ['Credit spread and liquidity', 'Small share movements', 'None', 'Only currency'], 0, 'It is the main cause of the 2008 losses.'],
      ['The fulcrum security is:', ['the class in which company value runs out', 'the safest class', 'the common share always', 'the largest bond'], 0, 'It is only partly covered and usually becomes the owner.'],
      ['A short squeeze arises when:', ['rising prices force short sellers to buy', 'a dividend is cut', 'interest rates fall', 'a merger fails'], 0, 'Purchases to limit losses drive the price further.'],
      ['Compared with CTAs global macro is:', ['more discretionary and based on economic analysis', 'always rule-based', 'restricted to shares', 'without leverage'], 0, 'CTAs mostly follow trends mechanically.'],
      ['Why do activists hold concentrated positions?', ['Because other shareholders share the gains without bearing costs', 'Because of diversification rules', 'To remain anonymous', 'To reduce volatility'], 0, 'Only a large holding pays for the effort.'],
    ],
    sum: {
      formulas: [['merger return', T`$\frac{CG-(1-C)L}{YP}$`, ''], ['break-even', T`$C^*=\frac{L}{G+L}$`, ''], ['hedge', T`$\Delta\cdot CR$`, 'shares sold per convertible'], ['long/short', T`$N\cdot r_M+B\cdot\alpha$`, 'net and gross exposure']],
      mistakes: [['Low volatility = safe.', 'Sold options.'], ['Delta-neutral = riskless.', 'Credit remains.'], ['Being right suffices.', 'Capital must last.'], ['Four strategies diversify.', 'Same crises.']],
      terms: [['exchange ratio', 'bidder shares per target share'], ['proceeds', 'money received from a short sale'], ['recall', 'lender demands the shares back'], ['spin-off', 'separation of a division'], ['carry', 'current income minus costs']],
      goals: [['Families, equity', '<a href="#hs-equ">Part 1</a>, P4'], ['Merger, distressed, activists', '<a href="#hs-eve">Part 2</a>, T1, T4, P1, P5'], ['Convertible, bonds, limits', '<a href="#hs-rel">Part 3</a>, T2, T3, P2, P3'], ['Macro, CTA, alpha and beta', '<a href="#hs-mac">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/fraud">Predicting Fraud by Investment Managers</a>. Next: <a href="#/frm2im/hfrisk">Hedge Funds: Risk, Regulation and Organisation</a>.',
    },
    defs: { C: ['Probability of success', ''], G: ['Gain on success', ''], L: ['Loss on failure', ''], Y: ['Time in years', ''], P: ['Price paid', ''], d: ['Delta: change of the option per change of the share', ''], q: ['Conversion ratio: shares per bond', ''], N: ['Net exposure', ''], B: ['Gross exposure', ''], a: ['Alpha', ''], r: ['Return', ''], b: ['Exposure to factor k', ''], F: ['Risk factor k', ''] },
    symbols: [['C^*', 'C'], ['CR', 'q'], ['r_M', 'r'], ['\\Delta', 'd'], ['\\alpha', 'a'], ['\\beta_k', 'b'], ['F_k', 'F'], ['C', 'C'], ['G', 'G'], ['L', 'L'], ['Y', 'Y'], ['P', 'P'], ['N', 'N'], ['B', 'B']],
    terms: [['basis points', 'Hundredths of a per cent.'], ['CDS', 'Insurance against default.'], ['Margin calls', 'Demands for additional collateral.']],
  });
})();
