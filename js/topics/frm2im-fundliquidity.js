/* FRM Part II · Risk Management and Investment Management · Liquidity Risk Management of Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDil(root) {
    const f = frame(root, 'Who pays for the exit?', 'Fund of 100 units at 1.00; sales cost money. With and without swing pricing.');
    const w = slider(f.ctr, { label: 'Redemptions', min: 0, max: 0.8, step: 0.01, value: 0.2, format: p0 }, upd), c = slider(f.ctr, { label: 'Costs of selling (market impact, spreads)', min: 0, max: 0.1, step: 0.0025, value: 0.015, format: p2 }, upd), s = slider(f.ctr, { label: 'Swing factor applied', min: 0, max: 0.1, step: 0.0025, value: 0, format: p2 }, upd);
    function upd() {
      const W = 100 * w.value, R0 = (100 - W * (1 - s.value) - W * c.value) / (100 - W);
      f.plot.innerHTML = table(['', 'Receives / remains with per unit', 'Compared with 1.00'], [['Leaves today', n4(1 - s.value), h2(-s.value)], ['Stays', `<b>${n4(R0)}</b>`, `<b>${h2(R0 - 1)}</b>`]], []);
      f.out.innerHTML = `<span>Costs of the sale: ${n2(W * c.value)}</span><span>${Math.abs(R0 - 1 + s.value) < 1e-9 ? '' : s.value < c.value - 1e-9 ? 'Leaving first pays: <b>incentive to run</b>' : s.value > c.value + 1e-9 ? 'Those who stay gain' : 'Those who cause the cost bear it'}</span>`;
      explain(f.calc, [['', T`\frac{100 - ${F(W, 0)}\,(1-${F(s.value, 4)}) - ${F(W, 0)}\cdot ${F(c.value, 4)}}{${F(100 - W, 0)}} = ${F(R0, 4)}`], ['The one who leaves receives today’s value; the costs arise tomorrow. Set the swing factor equal to the costs.', null]]);
    }
    upd();
  }

  function vizRar(root) {
    const f = frame(root, 'Redemption at risk', 'Net outflow over several days, 99%. Redemptions cluster.');
    const m = slider(f.ctr, { label: 'Average net outflow a day', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd), s = slider(f.ctr, { label: 'Daily volatility', min: 0.0025, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd), d = slider(f.ctr, { label: 'Days', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd), a = slider(f.ctr, { label: 'Autocorrelation', min: 0, max: 0.9, step: 0.05, value: 0, format: n2 }, upd), q = slider(f.ctr, { label: 'Liquid assets', min: 0, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const n = d.value, v = k => { let z = k; for (let j = 1; j < k; j++) z += 2 * (k - j) * a.value ** j; return Math.sqrt(z); }, g = k => Math.min(1, k * m.value + 2.326 * s.value * v(k)), X = linspace(1, 20, 19).map(k => [k, g(Math.round(k))]);
      draw(f.plot, { height: 180, x: { domain: [1, 20], label: 'Days', format: n0 }, y: { domain: [0, Math.min(1, Math.max(0.3, X[X.length - 1][1] * 1.05, q.value * 1.1))], label: '99% outflow', format: p0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: q.value, color: C2 }, { type: 'points', data: [[n, g(n)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>99% outflow in ${n} days: <b>${p1(g(n))}</b></span><span>Coverage by liquid assets <b>${n2(q.value / g(n))}</b></span>`;
      explain(f.calc, [['', T`${n}\cdot ${P(m.value, 2)} + 2.326\cdot ${P(s.value, 2)}\cdot ${F(v(n), 2)} = ${P(g(n), 1)}`], ['Independent days: √5 = 2.24. Those who read about outflows leave too: with autocorrelation the factor grows towards 5.', null]]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'Fast is expensive, slow is risky', 'Sale of 30 million; daily volume 20 million; volatility 1.2% a day.');
    const q = slider(f.ctr, { label: 'Position (million)', min: 5, max: 200, step: 5, value: 30, format: n0 }, upd), v = slider(f.ctr, { label: 'Daily volume (million)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd), t0 = slider(f.ctr, { label: 'Days', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd), s = slider(f.ctr, { label: 'Daily volatility', min: 0.002, max: 0.04, step: 0.001, value: 0.012, format: p1 }, upd);
    function upd() {
      const c = t => 5 + 18 * Math.sqrt(q.value / t / v.value) * s.value / 0.012, r = t => 1e4 * s.value * Math.sqrt(t / 3), X = linspace(1, 60, 59), tot = t => c(t) + 0.1 * r(t), b = X.reduce((p, z) => tot(z) < tot(p) ? z : p);
      draw(f.plot, { height: 190, x: { domain: [1, 60], label: 'Days', format: n0 }, y: { domain: [0, Math.max(c(1), tot(60)) * 1.08], label: 'Basis points', format: n0 }, legend: [{ label: 'costs', color: C1 }, { label: 'costs + 10% of risk', color: C2 }], series: [{ type: 'line', data: X.map(t => [t, c(t)]), color: C1, width: 3 }, { type: 'line', data: X.map(t => [t, tot(t)]), color: C2, width: 2.5 }, { type: 'vline', value: t0.value, color: MUTED }] });
      f.out.innerHTML = `<span>Share of daily volume <b>${p0(q.value / t0.value / v.value)}</b>${q.value / t0.value / v.value > 1 ? ' (impossible)' : ''}</span><span>Costs <b>${n0(c(t0.value))} bp</b></span><span>Risk (one standard deviation) ${n0(r(t0.value))} bp</span><span>Cheapest in total: ${n0(b)} days</span>`;
      explain(f.calc, [['', T`TC = 5 + 18\sqrt{\frac{${F(q.value / t0.value, 1)}}{${v.value}}}${s.value === 0.012 ? '' : '\\cdot\\tfrac{\\sigma}{1.2\\%}'} = ${F(c(t0.value), 0)}\,{\small\text{bp}};\quad \sigma\sqrt{T/3} = ${F(r(t0.value), 0)}\,{\small\text{bp}}`], ['With steady selling exposure falls linearly: ten days correspond to the risk of 3.3 days.', null]]);
    }
    upd();
  }

  function vizMix(root) {
    const f = frame(root, 'Sell the liquid part or a slice of everything?', 'Portfolio before: 20 cash and government bonds, 50 good bonds, 30 illiquid loans.');
    const w = slider(f.ctr, { label: 'Redemptions', min: 0, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd), k = slider(f.ctr, { label: 'Share met by proportional sale', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const W = 100 * w.value, A = [20, 50, 30], pr = W * k.value; let r = W - pr; const L = A.map(a => a - pr * a / 100), B = L.map(a => { const x = Math.min(a, r); r -= x; return a - x; }), S = Math.max(1e-9, B[0] + B[1] + B[2]), C = [C4, C1, C2], N = ['Liquid', 'Good bonds', 'Illiquid loans'];
      f.plot.innerHTML = bars(N.map((n, i) => ({ label: `${n}: before`, off: 0, w: A[i], color: MUTED, text: p0(A[i] / 100) })).concat(N.map((n, i) => ({ label: `${n}: after`, off: 0, w: 100 * B[i] / S, color: C[i], text: p0(B[i] / S) }))));
      f.out.innerHTML = `<span>Illiquid share for those who stay: 30% → <b>${p0(B[2] / S)}</b></span><span>${B[2] / S > 0.35 ? 'The next one to leave has even more reason' : ''}</span>`;
      explain(f.calc, [['', T`\frac{${F(B[2], 1)}}{${F(S, 0)}} = ${P(B[2] / S, 0)}`], ['Cash first is cheap today and unfair tomorrow. In practice: mixture, with cash rebuilt promptly.', null]]);
    }
    upd();
  }

  function vizBuck(root) {
    caseLab(root, 'Which SEC bucket?', 'Rule 22e-4 for US open-end funds.', [
      ['Government bond with daily volume in the hundreds of billions.', 0, 'Highly liquid', 'Cash within three business days without affecting value.'],
      ['Corporate bond that can be sold in five days, settlement included, without a discount.', 1, 'Moderately liquid', 'Converted to cash in more than three, up to seven days.'],
      ['Loan: sale possible within a week, settlement takes three weeks.', 2, 'Less liquid', 'Sale within seven days, settlement later.'],
      ['Shares in an unlisted start-up.', 3, 'Illiquid', 'Cannot be sold within seven days without a significant change of value; at most 15% of net assets.'],
      ['Large position in a small company: ten days at 15% of daily volume.', 3, 'Illiquid', 'Size of one’s own position matters, not only the security.'],
    ], ['Highly', 'Moderately', 'Less', 'Illiquid']);
  }

  KT.chapter({
    id: 'frm2im/fundliquidity', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'Liquidity Risk Management of Funds',
    lead: 'An open-end bond fund promises: your money tomorrow, any amount. It holds loans whose sale takes three weeks. This promise is good as long as not everybody relies on it at once, and with this it has the same construction as a bank, only without equity, without a central bank and without anyone calling it so.',
    tex: T`DTL = \frac{\htmlClass{c-beta}{Q}}{\htmlClass{c-prem}{r}\cdot ADV}`,
    legend: [['c-beta', 'position'], ['c-prem', 'share of daily volume one may take']],
    story: [
      ['fl-red', '<path d="M30 8 H90 V56 H30 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M52 32 H112 M100 20 L112 32 L100 44" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Redemptions', 'Whoever leaves first'],
      ['fl-buc', '<path d="M12 18 H34 L30 56 H16 Z M44 26 H66 L62 56 H48 Z M76 36 H98 L94 56 H80 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M16 36 H32 L30 54 H18 Z" fill="var(--hero-accent)"/>', 'Buckets', 'How fast to money?'],
      ['fl-swi', '<path d="M60 8 V40" stroke="currentColor" stroke-width="5"/><path d="M24 20 L96 12" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="36" r="12" fill="var(--hero-accent)"/><circle cx="96" cy="28" r="9" fill="currentColor"/><path d="M42 54 H78" stroke="currentColor" stroke-width="6"/>', 'Swing pricing', 'The causer pays'],
      ['fl-gov', '<path d="M20 54 H100 M28 54 V26 M50 54 V26 M70 54 V26 M92 54 V26" stroke="currentColor" stroke-width="6"/><path d="M16 22 L60 6 L104 22 Z" fill="var(--hero-accent)"/>', 'Governance', 'Limits, tests, tools'],
    ],
    secs: [
      ['fl-theory', '0. Theory', 'A bank without a name', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Open-end fund</b><p>Issues and redeems shares daily at net asset value.</p></div>
<div><b>Net asset value (NAV)</b><p>Assets minus debts per share.</p></div>
<div><b>Dilution</b><p>Remaining investors bear costs of those leaving.</p></div>
<div><b>First-mover advantage</b><p>Whoever leaves earlier receives more.</p></div>
<div><b>DTL</b><p>Days to liquidate.</p></div>
<div><b>Market impact</b><p>Own sale lowers the price.</p></div>
<div><b>Redemption at risk</b><p>High percentile of outflows.</p></div>
<div><b>Swing pricing</b><p>NAV is adjusted by the costs of net flows.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In December 2015 Third Avenue suspended redemption of a high-yield fund with 800 million of assets; in 2019 Woodford’s British fund (3.7 billion) with unlisted shares; in March 2020 bond funds lost 5% within weeks, until the Fed announced it would buy corporate bonds. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: exit is paid by those who remain</h3>
<p>The departing investor receives today’s value; the fund sells tomorrow and bears the costs. The more illiquid the assets, the more this resembles a bank run: fear alone suffices.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Volumes remain as usual.</b> In stress they shrink; for many bonds there is no trade on most days.</p>
<p><b>2. Investors act independently.</b> They read the same news and use the same platforms.</p>
<p><b>3. Assets and outflows are independent.</b> The same event worsens both.</p>
</div>`],
      ['fl-red', '1. Redemptions', 'Whoever leaves first', T`
<viz vizDil>
<viz vizRar>
<p>Outflows depend on: performance, type of investors (private investors are slower, institutions and model portfolios move large amounts at once), concentration (what if the largest investor leaves?), interest rates, redemption terms.</p>
<table class="t"><thead><tr><th>Stress assumption for outflows</th><th>Basis</th></tr></thead><tbody>
<tr><td>Own history</td><td>worst week, extended with similar funds</td></tr>
<tr><td>Concentration</td><td>two largest investors leave</td></tr>
<tr><td>Behaviour</td><td>outflow after a 5% loss, by investor type</td></tr>
</tbody></table>`],
      ['fl-buc', '2. Buckets', 'How fast to money?', T`
<viz vizBuck>
<div class="fgrid">
<div class="fcard"><span class="flabel">Days to liquidate</span>$$DTL=\frac{Q}{r\cdot ADV}$$</div>
<div class="fcard" style="grid-column:1/-1"><span class="flabel">Rarely traded: expected volume</span>$$E[V]=P(\text{trade})\cdot E[V\mid\text{trade}]$$</div>
<div class="fcard"><span class="flabel">Transaction costs</span>$$TC=a+b\left(\frac{Q}{ADV}\right)^{\gamma}$$</div>
<div class="fcard"><span class="flabel">Risk of steady selling</span>$$\sigma\sqrt{T/3}$$</div>
</div>
<viz vizCost>
<p>Rule of thumb: impact ≈ daily volatility × √(Q/ADV). Double size costs 1.41 times as much per unit. Bonds are harder than shares: most do not trade daily, dealers hold less inventory than before 2008, and the size of large trades is published only with a cap.</p>`],
      ['fl-swi', '3. Swing pricing', 'The causer pays', T`
<viz vizMix>
<table class="t"><thead><tr><th>Tool</th><th>Effect</th><th>Side effect</th></tr></thead><tbody>
<tr><td>Swing pricing</td><td>leaving investor bears trading costs; removes first-mover advantage</td><td>NAV fluctuates; estimate of costs necessary</td></tr>
<tr><td>Redemption fee, anti-dilution levy</td><td>the same with a fixed amount</td><td>rigid</td></tr>
<tr><td>Gate</td><td>spreads payments over time</td><td>expected gates accelerate exit</td></tr>
<tr><td>Redemption in kind</td><td>securities instead of money</td><td>only for institutions</td></tr>
<tr><td>Side pocket</td><td>separates illiquid assets</td><td>complicated</td></tr>
<tr><td>Suspension</td><td>last resort</td><td>reputation; contagion of similar funds</td></tr>
<tr><td>Credit line, inter-fund lending</td><td>bridge</td><td>leverage for those who stay</td></tr>
</tbody></table>
<p>Full swing: every day with net flow; partial swing: only above a threshold. In Europe widespread; in the USA permitted since 2018, hardly used so far.</p>`],
      ['fl-gov', '4. Governance', 'Limits, tests, tools', T`
<deal dealFl>
<ul>
<li><b>Before launch:</b> do redemption terms fit the assets?</li>
<li><b>Limits:</b> highly liquid minimum; at most 15% illiquid (SEC); concentration of investors.</li>
<li><b>Stress test:</b> outflows and market liquidity together; ESMA requires this of European funds since 2020.</li>
<li><b>Escalation:</b> portfolio manager → risk committee → board, with time limits.</li>
<li><b>Tools rehearsed:</b> whoever wants to use swing pricing in a crisis must have it in the prospectus.</li>
<li><b>Independence:</b> risk function measures, not the portfolio manager.</li>
</ul>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Coverage ratio</span>$$RCR=\frac{\text{assets that can be turned into money in the period}}{\text{stressed redemptions}}$$</div></div>
<p>Whose risk is it? The investors’, not the manager’s balance sheet. But fees and reputation depend on it, and authorities fear forced sales by many funds at once. FSB (2023) and IOSCO therefore demand that funds with illiquid assets do not offer daily redemption without anti-dilution tools.</p>
<p>Basis: <a href="#/frm2lq/liquidity">Liquidity risk</a>, <a href="#/frm2lq/illiquid">Illiquid assets</a>; fair prices: <a href="#/frm2im/privatecredit">Private credit</a>.</p>`],
      ['fl-prac', 'In practice', 'One bad week of a bond fund', T`
<ol class="steps">
<li><b>Monday</b><span class="who">distribution</span><p>Largest investor announces redemption of 9%.</p></li>
<li><b>Monday</b><span class="who">risk</span><p>Outflow scenario 15% in five days; coverage 1.6.</p></li>
<li><b>Tuesday</b><span class="who">pricing committee</span><p>Swing factor from 0.4 to 1.2%: spreads have doubled.</p></li>
<li><b>Tuesday</b><span class="who">trader</span><p>One third cash, two thirds slice of the portfolio.</p></li>
<li><b>Wednesday</b><span class="who">risk</span><p>Illiquid share 13.8%: escalation level 2.</p></li>
<li><b>Thursday</b><span class="who">manager</span><p>Credit line drawn for three days, not longer.</p></li>
<li><b>Friday</b><span class="who">communication</span><p>Letter to all: what, why, for how long.</p></li>
<li><b>Afterwards</b><span class="who">board</span><p>Notice period for investors with more than 5%.</p></li>
</ol>`],
    ],
    deals: { dealFl: { w: 740, h: 270, aria: 'Liquidity management of a fund', nodes: { I: { x: 100, y: 60, label: 'Investors', sub: 'redeem', kind: 'mkt', w: 130 }, F: { x: 370, y: 60, label: 'Fund', sub: 'pays tomorrow', kind: 'me', w: 130 }, M: { x: 640, y: 60, label: 'Market', sub: 'buys at a discount', kind: 'mkt', w: 150 }, R: { x: 240, y: 210, label: 'Risk function', sub: 'measures both sides', kind: 'bank', w: 170 }, B: { x: 510, y: 210, label: 'Board', sub: 'swing, gate, stop', kind: 'bank', w: 160 } }, edges: [{ from: 'I', to: 'F', label: 'shares', color: 'c1' }, { from: 'F', to: 'M', label: 'securities', color: 'c1' }, { from: 'R', to: 'F', label: '', color: 'c3' }, { from: 'R', to: 'B', label: '', color: 'c3' }, { from: 'B', to: 'F', label: '', color: 'c2' }], caption: 'The costs arise on the right, the request on the left. Without the lower half the investors who have done nothing pay.' } },
    viz: { vizDil, vizRar, vizCost, vizBuck, vizMix },
    qa: [
      ['Explain first-mover advantage and its relation to a bank run.', 'Those who redeem receive current net asset value while the costs of subsequent sales and the remaining illiquid assets burden those who stay. Hence it pays to leave first, and expectation of redemptions by others is sufficient reason. This is the same strategic situation as in Diamond–Dybvig; illiquidity strengthens it.', ['mechanism', 'self-fulfilling']],
      ['How does swing pricing work?', 'With net outflows above a threshold NAV is reduced by estimated costs of selling; with inflows raised. Those who cause costs bear them, remaining investors are not diluted, and the incentive to leave first disappears. It does not prevent redemption.', ['adjustment', 'fairness', 'no prevention']],
      ['Why is proportional selling fairer than using cash first?', 'Remaining investors keep a portfolio of unchanged composition. If only liquid assets are used, they inherit a larger illiquid share, bear more risk, and have more reason to leave. The cost is higher immediate transaction cost.', ['composition', 'trade-off']],
      ['Which difficulties arise in measuring the liquidity of bonds?', 'Many bonds trade rarely, so volume must be estimated with a probability of trading; dealers’ inventories are smaller; reported sizes are capped; volumes and costs change in stress; one’s own position relative to volume counts.', ['rare trading', 'data', 'stress']],
      ['What does sound liquidity governance of a fund include?', 'Matching redemption terms and assets before launch, classification and limits (e.g. 15% illiquid), independent measurement of assets and flows, joint stress tests, escalation, prepared and disclosed tools, and communication with investors.', ['design', 'limits', 'stress', 'tools']],
    ],
    probs: [
      ['Dilution (3 points)', '100 units, 20% redemption, costs 1.5%. Value for those who stay without and with a 1.5% swing?', [
        ['Without', T`$$\frac{100 - 20 - 0.3}{80} = 0.99625$$`],
        ['With', T`$$\frac{100 - 19.7 - 0.3}{80} = 1.000$$`]]],
      ['Redemption at risk (2 points)', '1% a day, volatility 2%, five days, 99%?', [
        ['Calculation', T`$$5 + 2.326\cdot 2\cdot\sqrt 5 = 15.4\%$$`]]],
      ['Days and costs (4 points)', '30 million, volume 20 million, 15%. Days? Costs with TC = 5 + 18√(q/ADV) for ten days and one day?', [
        ['Days', T`$$\frac{30}{3} = 10$$`],
        ['Ten days', T`$$5 + 18\sqrt{0.15} = 12\ \text{bp}$$`],
        ['One day', T`$$5 + 18\sqrt{1.5} = 27\ \text{bp}$$`]]],
      ['Rare trading (2 points)', 'Trade on 25% of days, then 8 million. Position 18 million, share 20%. Days?', [
        ['Volume', T`$$2\ \text{million}$$`],
        ['Days', T`$$45$$`]]],
      ['Coverage (4 points)', '10% cash; 30% government bonds (85% immediately usable); 35% good bonds (40%); 25% others (0). Coverage of 15% outflow? VaR of selling 50 million evenly over five days (1.2% a day, 99%)?', [
        ['Coverage', T`$$\frac{10 + 25.5 + 14}{15} = 3.3$$`],
        ['One day', T`$$50\cdot 1.2\%\cdot 2.326 = 1.40$$`],
        ['Selling', T`$$1.40\sqrt{5/3} = 1.80$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund Woodpecker: 2 billion, daily redemption; 6% cash, 34% shares of large companies, 47% small companies (average DTL 35 days), 13% unlisted. One pension fund holds 18%. Performance has been weak for two years; outflows 1% a month. Cash has been used first so far. The prospectus contains no swing pricing. In one week redemptions of 9% arrive, and a newspaper reports about it.</p>',
    mcq: [
      ['Case: the fundamental mistake is:', ['daily redemption with largely illiquid assets', 'too much cash', 'too many investors', 'too little leverage'], 0, 'The terms do not fit the portfolio.'],
      ['Case: after 9% of redemption met by cash and large companies the unlisted share is:', ['14.3%', '13.0%', '11.8%', '22%'], 0, '13/91, close to the 15% limit without any purchase.'],
      ['Case: why does the newspaper article accelerate outflows?', ['Expectation that others leave makes early exit advantageous', 'Because returns increase', 'Because the NAV rises', 'Because swing pricing is applied'], 0, 'First-mover advantage makes fear self-fulfilling.'],
      ['Case: swing pricing cannot be used now because:', ['it must be provided for in the prospectus and be prepared', 'it applies to inflows only', 'it requires leverage', 'it needs a central bank'], 0, 'Tools must be set up before the crisis.'],
      ['Swing pricing mainly has the effect that:', ['trading costs are borne by those who trade', 'redemption is prohibited', 'NAV never changes', 'fees rise for all'], 0, 'It removes the dilution of remaining investors.'],
      ['SEC rule 22e-4 limits illiquid investments to:', ['15% of net assets', '5% of net assets', '30% of net assets', 'no limit'], 0, 'If exceeded, board and SEC must be informed.'],
      ['Doubling the size of a trade raises unit impact according to the square-root rule by:', ['about 41%', '100%', '0%', '200%'], 0, '√2 = 1.41.'],
      ['Selling evenly over T days has the risk of:', ['σ√(T/3)', 'σ√T', 'σT', 'σ/T'], 0, 'Exposure falls linearly.'],
      ['The side effect of an expected gate is:', ['earlier and larger redemptions', 'lower costs', 'more inflows', 'higher NAV'], 0, 'Everyone wants to be out before it closes.'],
      ['Which assumption in stress tests is dangerous?', ['Outflows and market liquidity are independent', 'Both worsen simultaneously', 'Largest investor leaves', 'Volumes fall'], 0, 'The same event triggers both.'],
      ['A credit line used for redemptions:', ['creates leverage borne by remaining investors', 'has no risk', 'reduces the illiquid share', 'replaces governance'], 0, 'It should only bridge settlement periods.'],
      ['Redemption in kind means:', ['paying with securities instead of money', 'paying friendly investors first', 'paying in foreign currency', 'payment after one year'], 0, 'It is possible mainly for institutions.'],
    ],
    sum: {
      formulas: [['days to liquidate', T`$\frac{Q}{r\cdot ADV}$`, ''], ['costs', T`$a+b(Q/ADV)^\gamma$`, 'γ ≈ 0.5'], ['redemption at risk', T`$n\mu+z\sigma\sqrt n$`, 'lower limit'], ['steady selling', T`$\sigma\sqrt{T/3}$`, '']],
      mistakes: [['Cash first is fair.', 'Not for those who stay.'], ['Gate calms.', 'If expected: the opposite.'], ['Average volume.', 'In stress less.'], ['Tools when needed.', 'In the prospectus before.']],
      terms: [['ADV', 'average daily volume'], ['TRACE', 'US report system for bond trades'], ['anti-dilution levy', 'fee in favour of the fund'], ['ESMA', 'European securities supervisor'], ['settlement', 'delivery against payment']],
      goals: [['Flows, dilution', '<a href="#fl-red">Part 1</a>, T1, P1, P2'], ['Assets, costs', '<a href="#fl-buc">Part 2</a>, T4, P3, P4'], ['Tools', '<a href="#fl-swi">Part 3</a>, T2, T3'], ['Governance, stress', '<a href="#fl-gov">Part 4</a>, T5, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/scenarios">Market-Driven Scenarios</a>. Next: <a href="#/frm2ci/ai">Artificial Intelligence in Financial Markets</a>.',
    },
    defs: { D: ['Days to liquidate', ''], Q: ['Position (amount to be sold)', ''], r: ['Permitted share of daily volume', ''], A: ['Average daily volume', ''], V: ['Daily volume traded', ''], T: ['Transaction costs (TC); T: days of selling', ''], a: ['Fixed part of costs (half spread)', ''], b: ['Strength of market impact', ''], g: ['Exponent of market impact', ''], s: ['Daily volatility', ''], m: ['Average daily net outflow', ''], n: ['Number of days', ''], z: ['Quantile of the normal distribution', ''], C: ['Redemption coverage ratio', ''] },
    symbols: [['DTL', 'D'], ['ADV', 'A'], ['RCR', 'C'], ['TC', 'T'], ['E[V]', 'V'], ['\\gamma', 'g'], ['\\sigma', 's'], ['\\mu', 'm'], ['Q', 'Q'], ['T', 'T'], ['r', 'r'], ['a', 'a'], ['b', 'b'], ['n', 'n'], ['z', 'z']],
    terms: [['prospectus', 'Legal sales document of a fund.'], ['basis points', 'Hundredths of a per cent.'], ['stress tests', 'Calculations for adverse situations.']],
  });
})();
