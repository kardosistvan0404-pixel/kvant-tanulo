/* FRM Part II · Liquidity and Treasury Risk · Illiquid Assets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTyp(root) {
    caseLab(root, 'Which market imperfection causes illiquidity?', 'Six sources.', [
      ['To buy a forest one needs lawyers, experts and a licence.', 0, 'Clientele and participation costs', 'Only few can take part at all.'],
      ['Sale of a house costs 5% for brokers and taxes.', 1, 'Transaction costs', 'Every change is considered carefully.'],
      ['The owner of a structured bond needs months to find somebody who understands it.', 2, 'Search frictions', 'The right counterparty has to be found.'],
      ['A buyer of a private company fears that the seller knows more.', 3, 'Asymmetric information', 'Akerlof’s used cars.'],
      ['A block of 8% of all shares would push the price down.', 4, 'Price impact', 'One’s own trade moves the market.'],
      ['The buyer finds no bank that will finance the purchase.', 5, 'Funding constraints', 'Leverage is part of the market.'],
    ], ['Participation', 'Transaction costs', 'Search', 'Information', 'Price impact', 'Funding']);
  }

  function vizUns(root) {
    const f = frame(root, 'Unsmoothing returns', 'Simulated true quarterly returns (volatility 9%); reported: partly the old appraisal.');
    let sd = 7; const p = slider(f.ctr, { label: 'Smoothing φ', min: 0, max: 0.9, step: 0.05, value: 0.7, format: n2 }, upd), q = slider(f.ctr, { label: 'Assumed φ for unsmoothing', min: 0, max: 0.9, step: 0.05, value: 0.7, format: n2 }, upd); button(f, 'New history', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), t0 = Array.from({ length: 80 }, () => 0.02 + 0.09 * normal(R)), o = [t0[0]]; for (let i = 1; i < 80; i++) o.push((1 - p.value) * t0[i] + p.value * o[i - 1]); const u = [t0[0]]; for (let i = 1; i < 80; i++) u.push((o[i] - q.value * o[i - 1]) / (1 - q.value));
      const lo = Math.min(...t0, ...u), hi = Math.max(...t0, ...u);
      draw(f.plot, { height: 210, x: { domain: [0, 80], label: 'Quarter', format: n0 }, y: { domain: [Math.max(lo, -0.8) - 0.02, Math.min(hi, 0.8) + 0.02], label: 'Return', format: p0 }, legend: [{ label: 'reported', color: C2 }, { label: 'unsmoothed', color: C1 }], series: [{ type: 'line', data: u.map((x, i) => [i, Math.max(-0.8, Math.min(0.8, x))]), color: C1, width: 1.5 }, { type: 'line', data: o.map((x, i) => [i, x]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Mean: ${p1(mean(o))} reported, ${p1(mean(u))} unsmoothed</span><span>Volatility: <b>${p1(sdev(o))}</b> reported, <b>${p1(sdev(u))}</b> unsmoothed, ${p1(sdev(t0))} true</span>`;
      explain(f.calc, [['', T`r_t = \frac{r^{obs}_t - ${F(q.value, 2)}\,r^{obs}_{t-1}}{1 - ${F(q.value, 2)}}`], ['Theory for independent returns: volatility is understated by the factor', T`\sqrt{\frac{1-\varphi}{1+\varphi}} = ${F(Math.sqrt((1 - p.value) / (1 + p.value)), 2)}`], ['The mean hardly changes, risk does.', null]]);
    }
    upd();
  }

  function vizSel(root) {
    const f = frame(root, 'Selection bias', 'Only sales at good prices are recorded. Market return on the horizontal axis; true alpha −1%, beta 1.3.');
    const c = slider(f.ctr, { label: 'Recorded only if return is above', min: -0.6, max: 0.2, step: 0.02, value: 0, format: h0 }, upd); let sd = 5; button(f, 'New sample', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), P0 = Array.from({ length: 260 }, () => { const m = 0.05 + 0.16 * normal(R); return [m, -0.01 + 1.3 * m + 0.2 * normal(R)]; }), S = P0.filter(x => x[1] > c.value), a = mols(P0.map(x => [x[0]]), P0.map(x => x[1])), b = mols(S.map(x => [x[0]]), S.map(x => x[1]));
      draw(f.plot, { height: 210, x: { domain: [-0.5, 0.6], label: 'Market', format: p0 }, y: { domain: [-1, 1.1], label: 'Asset', format: p0 }, legend: [{ label: 'recorded', color: C1 }, { label: 'not recorded', color: MUTED }], series: [{ type: 'points', data: P0.filter(x => x[1] <= c.value).map(x => [Math.max(-0.5, Math.min(0.6, x[0])), Math.max(-1, Math.min(1.1, x[1]))]), color: MUTED, r: 2.5 }, { type: 'points', data: S.map(x => [Math.max(-0.5, Math.min(0.6, x[0])), Math.max(-1, Math.min(1.1, x[1]))]), color: C1, r: 3 }, { type: 'line', data: [[-0.5, a.b[0] - 0.5 * a.b[1]], [0.6, a.b[0] + 0.6 * a.b[1]]], color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: [[-0.5, b.b[0] - 0.5 * b.b[1]], [0.6, b.b[0] + 0.6 * b.b[1]]], color: C1, width: 3 }] });
      f.out.innerHTML = `<span>All: alpha ${h1(a.b[0])}, beta ${n2(a.b[1])}, volatility ${p0(sdev(P0.map(x => x[1])))}</span><span>Recorded: alpha <b>${h1(b.b[0])}</b>, beta <b>${n2(b.b[1])}</b>, volatility <b>${p0(sdev(S.map(x => x[1])))}</b></span>`;
      explain(f.calc, [[`${S.length} of 260 observations are recorded. Alpha too high, beta and volatility too low: three errors, all in favour of the seller.`, null]]);
    }
    upd();
  }

  function vizTrade(root) {
    const f = frame(root, 'How much of an illiquid asset?', 'Share of the risky asset if it can only be traded every so often (Ang, Papanikolaou and Westerfield; values rounded).');
    const X = [0, 0.5, 1, 2, 5, 10], W = [0.59, 0.44, 0.37, 0.24, 0.11, 0.05], H = [0, 0.007, 0.009, 0.02, 0.043, 0.06], i = (V, t) => { let k = 0; while (k < 4 && t > X[k + 1]) k++; return V[k] + (V[k + 1] - V[k]) * (t - X[k]) / (X[k + 1] - X[k]); };
    const t0 = slider(f.ctr, { label: 'Average time between trading opportunities (years)', min: 0, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 140, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, 0.65], label: 'Optimal share', format: p0 }, series: [{ type: 'line', data: linspace(0, 10, 100).map(t => [t, i(W, t)]), color: C1, width: 3 }, { type: 'points', data: [[t0.value, i(W, t0.value)]], color: C1, r: 7 }] });
      draw(f.plot.querySelector('.b'), { height: 140, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, 0.07], label: 'Premium required', format: p0 }, series: [{ type: 'line', data: linspace(0, 10, 100).map(t => [t, i(H, t)]), color: C2, width: 3 }, { type: 'points', data: [[t0.value, i(H, t0.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Share <b>${p0(i(W, t0.value))}</b> instead of 59%</span><span>Required additional return <b>${p1(i(H, t0.value))}</b> a year</span>`;
      explain(f.calc, [['A fund that ties up money for ten years would have to earn 6% more a year than a liquid asset of the same risk. Hardly any asset class demonstrably does so.', null]]);
    }
    upd();
  }

  function vizReb(root) {
    const f = frame(root, 'Rebalancing as a source of return', 'Two assets, no trend: price alternates between up and down. Half and half, or simply held.');
    const v = slider(f.ctr, { label: 'Up move', min: 0.05, max: 1, step: 0.05, value: 0.5, format: h0 }, upd);
    const w = slider(f.ctr, { label: 'Share of the risky asset', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const u = v.value, d = 1 / (1 + u) - 1, A = [1], B = [1]; let pr = 1, r = 1; for (let i = 1; i <= 12; i++) { const m = i % 2 ? u : d; pr *= 1 + m; r *= 1 + w.value * m; A.push(1 - w.value + w.value * pr); B.push(r); }
      draw(f.plot, { height: 190, x: { domain: [0, 12], label: 'Period', format: n0 }, y: { domain: [Math.min(...A, ...B) * 0.95, Math.max(...A, ...B) * 1.05], label: 'Wealth', format: n1 }, legend: [{ label: 'rebalanced', color: C1 }, { label: 'held', color: C4 }], series: [{ type: 'line', data: A.map((y, i) => [i, y]), color: C4, width: 2 }, { type: 'line', data: B.map((y, i) => [i, y]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>After 12 periods: held <b>${n3(A[12])}</b>, rebalanced <b>${n3(B[12])}</b></span>`;
      explain(f.calc, [['Two periods:', T`(1 + ${F(w.value, 2)}\cdot ${F(u, 2)})(1 - ${F(w.value, 2)}\cdot ${F(-d, 3)}) = ${F((1 + w.value * u) * (1 + w.value * d), 4)}`], ['Rebalancing buys from those who must sell. With a persistent trend it would lose: it is an insurance sold to others.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/illiquid', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 19',
    title: 'Illiquid Assets',
    lead: 'In 2008 the richest university in the world had 37 billion dollars and could not pay its bills. It borrowed 2.5 billion, offered shares in private equity funds at half price, stopped a building site and laid off staff. The model endowment had overlooked only one thing: that you cannot pay salaries with forests, funds and promises.',
    tex: T`r_t = \frac{r^{obs}_t - \htmlClass{c-prem}{\varphi}\,r^{obs}_{t-1}}{1-\htmlClass{c-prem}{\varphi}}`,
    legend: [['c-prem', 'share of the old value'], ['c-beta', 'true return on the left']],
    story: [
      ['iq-mkt', '<rect x="14" y="26" width="28" height="30" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 28 L28 12 L46 28" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="84" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M84 20 V32 L94 40" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Illiquid markets', 'Months instead of seconds'],
      ['iq-bia', '<path d="M12 40 L26 20 L40 50 L54 12 L68 48 L82 18 L106 44" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 36 C40 28 70 36 106 32" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Biases', 'Too good to be true'],
      ['iq-pre', '<path d="M14 54 H106" stroke="currentColor" stroke-width="5"/><path d="M26 54 V44 M46 54 V30 M66 54 V40 M86 54 V26" stroke="currentColor" stroke-width="10"/><path d="M14 20 L106 10" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="6 5"/>', 'Premiums', 'Expected, hardly found'],
      ['iq-por', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 32 V8 A24 24 0 0 1 84 32 Z" fill="var(--hero-accent)"/>', 'Portfolio choice', 'How much, if one cannot leave?'],
    ],
    secs: [
      ['iq-theory', '0. Theory', 'Most wealth is illiquid', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Illiquid asset</b><p>Rarely traded, in small amounts, with high costs.</p></div>
<div><b>Turnover</b><p>Share of holdings traded in a year.</p></div>
<div><b>Survivorship bias</b><p>Failures disappear from the data.</p></div>
<div><b>Smoothing</b><p>Reported values follow true ones slowly.</p></div>
<div><b>Selection bias</b><p>Transactions occur mainly at high prices.</p></div>
<div><b>Illiquidity premium</b><p>Additional return for the lack of tradability.</p></div>
<div><b>Secondary market</b><p>Trade in existing fund shares.</p></div>
<div><b>Rebalancing</b><p>Return to target weights.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The “endowment model” of Yale (David Swensen): those with a long horizon should earn a premium for patience. Many copied it. The question whether the premium exists at all was asked after 2008. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a long horizon is not the same as no need for cash</h3>
<p>The endowment lives for ever, the university pays salaries monthly. Illiquid assets suit those whose needs are low and certain, not simply those who are old and rich.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Reported data are correct.</b> They are not; and all errors point in the same direction.</p>
<p><b>2. Illiquid can be separated from risky.</b> Private equity also is leveraged equity: the return may be a reward for that.</p>
<p><b>3. The investor has access to good managers.</b> Differences among managers are much larger than among asset classes.</p>
</div>`],
      ['iq-mkt', '1. Illiquid markets', 'Months instead of seconds', T`
<viz vizTyp>
<table class="t"><thead><tr><th>Asset</th><th>Time between trades (typical)</th><th>Turnover a year</th></tr></thead><tbody>
<tr><td>Shares</td><td>seconds</td><td>over 100%</td></tr>
<tr><td>Corporate bonds</td><td>a day, many never</td><td>about 25 to 35%</td></tr>
<tr><td>Municipal bonds</td><td>half a year</td><td>below 10%</td></tr>
<tr><td>Private equity</td><td>three to five years per company, funds ten</td><td>below 10%</td></tr>
<tr><td>Commercial property</td><td>8 to 11 years</td><td>around 7%</td></tr>
<tr><td>Homes</td><td>4 to 5 years, up to decades</td><td>around 5%</td></tr>
<tr><td>Infrastructure, art</td><td>decades</td><td>almost 0</td></tr>
</tbody></table>
<p>Characteristics: most asset classes are illiquid; illiquid markets are large (homes and companies exceed the stock exchange); investors’ holdings are largely illiquid (a private person’s house and human capital); and <b>liquidity dries up</b>: 1987, 1998, 2008, 2020, even in formerly liquid markets.</p>`],
      ['iq-bia', '2. Biases', 'Too good to be true', T`
<viz vizUns>
<div class="fgrid">
<div class="fcard"><span class="flabel">What is reported</span>$$r^{obs}_t = (1-\varphi)\,r_t + \varphi\,r^{obs}_{t-1}$$</div>
<div class="fcard"><span class="flabel">Volatility</span>$$\sigma = \sigma^{obs}\sqrt{\frac{1+\varphi}{1-\varphi}}$$</div>
</div>
<p>Properties of unsmoothing: the mean remains nearly unchanged, volatility rises, and correlations and betas with other markets rise as well; no effect if observed returns are uncorrelated over time. It is a filter with one parameter from the autocorrelation; appraisals once a year require lag four. The method needs an assumption about the true process.</p>
<viz vizSel>
<table class="t"><thead><tr><th>Bias</th><th>Cause</th><th>Return</th><th>Risk</th></tr></thead><tbody>
<tr><td>Survivorship, reporting</td><td>unsuccessful funds stop reporting</td><td>too high (equity funds 1 to 2% or more a year)</td><td>too low</td></tr>
<tr><td>Infrequent trading</td><td>smoothing</td><td>nearly right</td><td>too low</td></tr>
<tr><td>Selection</td><td>sold when price is high</td><td>too high</td><td>too low, alpha too high</td></tr>
</tbody></table>
<p>For venture capital, one correction for selection lowered alpha by 2 to 5% per month (arithmetic).</p>`],
      ['iq-pre', '3. Premiums', 'Expected, hardly found', T`
<h3>Between asset classes</h3>
<p>The common picture: the less liquid, the higher the return. Objections: data biases; risks other than liquidity (leverage, credit); indices nobody can buy; and factor risk not separated from management skill. After corrections evidence is weak. Possible reasons: overpaying investors with a preference for smooth values, and managers who earn from it.</p>
<h3>Within asset classes: clear</h3>
<ul><li>US Treasuries: older bonds yield more than new ones; in crises over 5% price difference between equal cash flows;</li><li>corporate bonds: illiquidity explains 7% of yield differences with investment grade, 22% with high yield;</li><li>shares: less liquid ones have higher returns, although the premium declines;</li><li>hedge funds with lock-up, and discounts in secondary markets for private equity (30 to 50% in the early 2000s and 2008; below 20% in normal times).</li></ul>
<h3>Ways to earn it</h3>
<ol><li>passive allocation to illiquid classes;</li><li>less liquid securities within a class;</li><li>market making;</li><li><b>dynamic rebalancing</b>: buying when others have to sell. The simplest, and possible for everyone.</li></ol>
<viz vizReb>`],
      ['iq-por', '4. Portfolio choice', 'How much, if one cannot leave?', T`
<viz vizTrade>
<p>Lessons of the model:</p>
<ul><li>illiquidity greatly reduces the optimal share;</li><li>rebalance to <b>below</b> the long-term average, because the share drifts upwards between trades;</li><li>consume less, since illiquid wealth cannot be eaten;</li><li>there are no illiquidity arbitrages: high correlation with a liquid asset does not justify large opposite positions, as they cannot be closed at the same time.</li></ul>
<deal dealIll>
<h3>Who should invest?</h3>
<table class="t"><thead><tr><th>Arguments for</th><th>Conditions</th></tr></thead><tbody>
<tr><td>less efficient markets, more information advantage</td><td>own skill or access to first-class managers</td></tr>
<tr><td>long horizon</td><td>low and predictable cash needs, including capital calls</td></tr>
<tr><td>diversification</td><td>after correction for smoothing</td></tr>
</tbody></table>
<p>Average investors with average managers do better in public markets. More: <a href="#/caia2rm/liquidity">CAIA: liquidity</a>, <a href="#/caia2et/liqpremium">Liquidity premium</a>, <a href="#/cfa3aa/principles">Asset allocation</a>.</p>`],
      ['iq-prac', 'In practice', 'An endowment decides', T`
<ol class="steps">
<li><b>Need</b><span class="who">finance</span><p>5% a year for the budget, 35% of which depends on it.</p></li>
<li><b>Commitments</b><span class="who">CIO</span><p>Open capital calls 14% of assets.</p></li>
<li><b>Stress</b><span class="who">risk</span><p>Shares −40%, distributions zero, calls 6%: share of illiquid assets rises from 40 to 54%.</p></li>
<li><b>Correct data</b><span class="who">risk</span><p>Property index unsmoothed: volatility 13 instead of 5%.</p></li>
<li><b>Hurdle</b><span class="who">CIO</span><p>At least 4% above listed shares with the same leverage.</p></li>
<li><b>Limit</b><span class="who">board</span><p>Illiquid assets target 25%, maximum 32%.</p></li>
<li><b>Reserve</b><span class="who">treasury</span><p>18 months of expenditure in short bonds, credit line.</p></li>
<li><b>Rebalance</b><span class="who">CIO</span><p>Rule for liquid part: quarterly, ±3 points.</p></li>
</ol>`],
    ],
    deals: { dealIll: { w: 740, h: 270, aria: 'Endowment squeezed by illiquid investments', nodes: { U: { x: 100, y: 60, label: 'University', sub: 'salaries', kind: 'mkt', w: 130 }, E: { x: 370, y: 60, label: 'Endowment', sub: '55% illiquid', kind: 'me', w: 140 }, P: { x: 640, y: 60, label: 'Private funds', sub: 'ten years', kind: 'mkt', w: 140 }, B: { x: 240, y: 210, label: 'Bond market', sub: 'emergency loan', kind: 'bank', w: 150 }, S: { x: 510, y: 210, label: 'Secondary buyer', sub: 'at half price', kind: 'mkt', w: 160 } }, edges: [{ from: 'E', to: 'U', label: 'payout', color: 'c2' }, { from: 'E', to: 'P', label: 'calls', color: 'c2' }, { from: 'B', to: 'E', label: '', color: 'c1' }, { from: 'S', to: 'E', label: '', color: 'c1' }], caption: 'In the crisis both red arrows continue, while distributions from the funds stop. What remains is expensive: debt and sales at a discount.' } },
    viz: { vizTyp, vizUns, vizSel, vizTrade, vizReb },
    qa: [
      ['What characterises illiquid markets, and what causes illiquidity?', 'They trade infrequently, in small amounts and with low turnover; most asset classes and most private wealth are illiquid, and even liquid markets dry up periodically. Causes are participation costs, transaction costs, search frictions, asymmetric information, price impact and funding constraints.', ['characteristics', 'six imperfections', 'drying up']],
      ['Which biases distort reported returns?', 'Survivorship and reporting bias remove failures and raise returns; infrequent trading smooths returns and understates volatility, correlation and beta; selection bias records transactions when values are high, overstating alpha and understating risk. All make illiquid assets look better than they are.', ['three biases', 'direction on return and risk']],
      ['Explain unsmoothing and its properties.', 'If observed returns are weighted averages of the current true return and the previous observed return, the true return can be recovered as (observed − φ × previous) / (1 − φ). The mean is almost unaffected, volatility rises, as do correlations; it has no effect if observed returns are not autocorrelated. The form of smoothing has to be assumed.', ['formula', 'mean equal', 'risk higher']],
      ['Is there an illiquidity premium across and within asset classes?', 'Across classes evidence is weak once data biases, other risks and lack of investable indices are considered. Within classes, less liquid securities have higher expected returns: off-the-run Treasuries, rarely traded corporate bonds, illiquid shares, funds with lock-ups. Reasons for the difference may be limited integration of markets.', ['across: weak', 'within: clear', 'reasons']],
      ['How should illiquid assets be included in a portfolio?', 'The optimal share falls sharply with the time between trades, from 59% with continuous trading to 5% with ten years in the example, and required premiums rise up to 6%. Investors must consider cash needs, capital calls, manager selection and drift of weights. A long horizon alone is not sufficient.', ['time between trades', 'required premium', 'cash needs, managers']],
    ],
    probs: [
      ['Unsmoothing (3 points)', 'Reported returns 2.0% and then −3.0%, φ = 0.7. True second return?', [
        ['Result', T`$$\frac{-3.0 - 0.7\cdot 2.0}{0.3} = -14.7\%$$`]]],
      ['Volatility (3 points)', 'Reported volatility 5%, φ = 0.7. True one? Sharpe ratio with an excess return of 4%: reported and true?', [
        ['Volatility', T`$$5\%\cdot\sqrt{1.7/0.3} = 11.9\%$$`],
        ['Sharpe', T`$$0.80 \to 0.34$$`]]],
      ['Denominator effect (3 points)', 'Portfolio: 60 liquid, 40 illiquid. Liquid assets −40%, payout 5, capital calls 6 (from liquid into illiquid), illiquid value unchanged. New share?', [
        ['Liquid', T`$$36 - 5 - 6 = 25$$`],
        ['Illiquid', T`$$46$$`],
        ['Share', T`$$46/71 = 65\%$$`]]],
      ['Rebalancing (2 points)', 'Asset goes up 50%, then down 33.3%. 50/50, rebalanced. Wealth after two periods? Held?', [
        ['Rebalanced', T`$$1.25\cdot 0.8333 = 1.0417$$`],
        ['Held', T`$$1.00$$`]]],
      ['Required premium (2 points)', 'Fund with ten years’ lock-up expects 9%; liquid shares with the same risk 6%. Sufficient according to the model?', [
        ['Answer', T`$$3\% \lt 6\%:\ \text{no}$$`]]],
    ],
    vignette: '<p><b>Case.</b> The Birch Foundation spends 6% a year. A consultant proposes 60% in private equity, forests and property: “You have eternal life. The property index shows a volatility of 4% and correlation with shares of 0.1. Illiquid asset classes historically yielded 4% more.” The index is based on annual appraisals; the autocorrelation of its returns is 0.7. The database of private equity funds contains only funds that currently report.</p>',
    mcq: [
      ['Case: true volatility of property is roughly:', ['9.5%', '4%', '2%', '28%'], 0, '4% × √(1.7/0.3) = 9.5%.'],
      ['Case: the correlation of 0.1 is probably:', ['too low, since smoothing hides common movement', 'too high', 'exact', 'irrelevant to allocation'], 0, 'After unsmoothing correlations and betas rise.'],
      ['Case: the 4% are overstated by:', ['survivorship and reporting bias', 'transaction taxes', 'too many failures in the data', 'exchange rates'], 0, 'Funds without success no longer report.'],
      ['Case: the most important objection to 60% is:', ['annual cash needs of 6% plus capital calls in a crisis', 'the age of the foundation', 'too much liquidity', 'missing dividends on shares'], 0, 'An eternal horizon does not pay salaries.'],
      ['Selection bias in recorded transactions leads to:', ['alpha too high, beta and volatility too low', 'alpha too low, beta too high', 'only a wrong mean', 'no distortion'], 0, 'Bad outcomes are missing at the lower end.'],
      ['Unsmoothing primarily changes:', ['volatility and correlation, hardly the mean', 'the mean, not volatility', 'neither', 'only the number of observations'], 0, 'In the long run smoothing only shifts returns in time.'],
      ['Where is the illiquidity premium best documented?', ['Within asset classes, for example off-the-run bonds', 'Between asset classes', 'Only with cash', 'With index futures'], 0, 'Between classes data biases and other risks blur it.'],
      ['Akerlof’s market for lemons illustrates:', ['asymmetric information', 'price impact', 'search frictions', 'transaction taxes'], 0, 'Fear of bad quality can cause the market to dry up.'],
      ['According to the model, an investor should rebalance an illiquid asset at a trading opportunity to:', ['a share below its long-term average', 'the average', 'above it', 'zero'], 0, 'Its share tends to rise until the next opportunity.'],
      ['The simplest way to earn a liquidity premium for a large investor is:', ['disciplined rebalancing', 'high-frequency trading', 'buying art', 'leverage'], 0, 'It buys when others sell under pressure.'],
      ['Why are there no “illiquidity arbitrages”?', ['Positions cannot be closed at the same time, so differences remain a risk', 'They are illegal', 'Illiquid assets have no return', 'Correlations are always zero'], 0, 'Even perfect correlation does not justify extreme positions.'],
      ['With trading opportunities every ten years on average, the model requires an additional return of about:', ['6% a year', '0.7% a year', '2% a year', '0%'], 0, 'For half a year it is 0.7%, for two years 2%.'],
    ],
    sum: {
      formulas: [['smoothing', T`$r^{obs}_t=(1-\varphi)r_t+\varphi r^{obs}_{t-1}$`, ''], ['unsmoothing', T`$r_t=\frac{r^{obs}_t-\varphi r^{obs}_{t-1}}{1-\varphi}$`, ''], ['volatility', T`$\sigma=\sigma^{obs}\sqrt{\frac{1+\varphi}{1-\varphi}}$`, ''], ['required premium', '0.7% (½ year) to 6% (10 years)', '']],
      mistakes: [['Low volatility.', 'Appraised.'], ['Long horizon = illiquid.', 'Cash needs.'], ['Index = my return.', 'Not investable.'], ['Premium guaranteed.', 'Weak across classes.']],
      terms: [['endowment', 'assets of a foundation or university'], ['capital call', 'demand for committed money'], ['lock-up', 'period without withdrawal'], ['denominator effect', 'share rises because the rest falls'], ['NCREIF', 'US property index']],
      goals: [['Markets, imperfections', '<a href="#iq-mkt">Part 1</a>, T1'], ['Biases, unsmoothing', '<a href="#iq-bia">Part 2</a>, T2, T3, P1, P2'], ['Premiums', '<a href="#iq-pre">Part 3</a>, T4, P4'], ['Portfolio choice', '<a href="#iq-por">Part 4</a>, T5, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/alm">Risk Management for Changing Interest Rates</a>. Next: <a href="#/frm2im/factortheory">Factor Theory</a>.',
    },
    defs: { r: ['True return', ''], o: ['Reported return', ''], f: ['Smoothing parameter', ''], s: ['True volatility', ''], t: ['Reported volatility', ''] },
    symbols: [['r^{obs}_t', 'o'], ['r^{obs}_{t-1}', 'o'], ['\\sigma^{obs}', 't'], ['\\sigma', 's'], ['\\varphi', 'f'], ['r_t', 'r']],
    terms: [['autocorrelation', 'Correlation of a series with its own past.'], ['Sharpe ratio', 'Excess return divided by volatility.'], ['human capital', 'Present value of future wages.']],
  });
})();
