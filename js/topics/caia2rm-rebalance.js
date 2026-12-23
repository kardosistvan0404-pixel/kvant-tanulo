/* CAIA Level II · Risk and Risk Management · Rebalancing Strategies (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizStrat(root) {
    const f = frame(root, 'Three strategies on one market', 'Start: 100, of which 60 in shares; the rest earns nothing. CPPI: floor 80, multiplier 3. 40 periods.');
    const t = slider(f.ctr, { label: 'Trend over the whole period', min: -0.5, max: 0.8, step: 0.05, value: 0, format: h0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility per period', min: 0, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Persistence (−: swings back, +: trends)', min: -0.8, max: 0.8, step: 0.1, value: -0.5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Path number', min: 1, max: 30, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const R = rng(100 + s.value); let e = 0; const r0 = []; for (let i = 0; i < 40; i++) { e = a.value * e + Math.sqrt(1 - a.value ** 2) * v.value * normal(R); r0.push(e); }
      const m = mean(r0), g = Math.log(1 + t.value) / 40, r = r0.map(x => Math.exp(x - m + g) - 1);
      let bh = [60, 40], cm = 100, cp = 100, S = 1; const D = [[0, 100, 100, 100, 1]];
      r.forEach((x, i) => { bh[0] *= 1 + x; cm *= 1 + 0.6 * x; const E = Math.max(0, Math.min(cp, 3 * (cp - 80))); cp += E * x; S *= 1 + x; D.push([i + 1, bh[0] + bh[1], cm, cp, S]); });
      const all = D.flatMap(d => d.slice(1, 4)), L = D[40];
      draw(f.plot, { height: 210, x: { domain: [0, 40], label: 'Period', format: n0 }, y: { domain: [Math.min(...all, 78) - 2, Math.max(...all) + 2], label: 'Value', format: n0 }, legend: [{ label: 'buy and hold', color: MUTED }, { label: 'constant mix', color: C1 }, { label: 'CPPI', color: C2 }], series: [{ type: 'hline', value: 80, color: MUTED, dash: true }, { type: 'line', data: D.map(d => [d[0], d[1]]), color: MUTED, width: 2.6 }, { type: 'line', data: D.map(d => [d[0], d[2]]), color: C1, width: 3 }, { type: 'line', data: D.map(d => [d[0], d[3]]), color: C2, width: 3 }] });
      const N = ['Buy and hold', 'Constant mix', 'CPPI'], V = L.slice(1, 4), b = V.indexOf(Math.max(...V));
      f.out.innerHTML = `<span>Shares: <b>${h0(L[4] - 1)}</b></span><span>Buy and hold <b>${n1(V[0])}</b>, constant mix <b>${n1(V[1])}</b>, CPPI <b>${n1(V[2])}</b></span><span>Best: <b>${N[b]}</b></span>`;
      explain(f.calc, [
        ['Buy and hold depends only on the final price:', T`60\cdot ${F(L[4], 3)} + 40 = ${F(V[0], 1)}`],
        ['The other two depend on the path. Constant mix buys after falls and gains when the market swings back. CPPI sells after falls and gains when the direction persists. Try persistence +0.7 with a trend, then −0.7 without.', null],
      ]);
    }
    upd();
  }

  function vizRange(root) {
    const f = frame(root, 'Calendar or range?', '60/40 portfolio, 30 simulated years by month; costs apply to each amount traded.');
    const b = slider(f.ctr, { label: 'Width of the range (± points; 0: every month)', min: 0, max: 0.12, step: 0.01, value: 0.05, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Return towards the target (100% = fully)', min: 0.25, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost per trade', min: 0, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of shares', min: 0.08, max: 0.35, step: 0.01, value: 0.17, format: p0 }, upd);
    function sim(B) {
      const R = rng(8); let w = 0.6, to = 0, n = 0, te = 0, mx = 0; const D = [[0, 0.6]];
      for (let i = 1; i <= 360; i++) { const x = 0.07 / 12 + v.value / Math.sqrt(12) * normal(R), y = 0.03 / 12 + 0.05 / Math.sqrt(12) * normal(R); w = w * (1 + x) / (w * (1 + x) + (1 - w) * (1 + y)); mx = Math.max(mx, Math.abs(w - 0.6)); if (Math.abs(w - 0.6) > B) { const d = (w - 0.6) * h.value; to += Math.abs(d); n++; w -= d; } te += ((w - 0.6) * v.value) ** 2; if (i % 3 === 0) D.push([i / 12, w]); }
      return { D, to: to / 30, n, te: Math.sqrt(te / 360), mx };
    }
    function upd() {
      const S = sim(b.value), Z = sim(0), all = S.D.map(d => d[1]);
      draw(f.plot, { height: 190, x: { domain: [0, 30], label: 'Year', format: n0 }, y: { domain: [Math.min(...all, 0.6 - b.value) - 0.02, Math.max(...all, 0.6 + b.value) + 0.02], label: 'Weight of shares', format: p0 }, series: [{ type: 'hline', value: 0.6, color: MUTED }, { type: 'hline', value: 0.6 + b.value, color: C2, dash: true }, { type: 'hline', value: 0.6 - b.value, color: C2, dash: true }, { type: 'line', data: S.D, color: C1, width: 2.4 }] });
      f.out.innerHTML = `<span>Trades in 30 years: <b>${S.n}</b> (monthly: ${Z.n})</span><span>Turnover: <b>${p1(S.to)}</b> a year (monthly: ${p1(Z.to)})</span><span>Cost: <b>${p2(2 * S.to * c.value)}</b> a year</span><span>Tracking error to the target: <b>${p2(S.te)}</b></span>`;
      explain(f.calc, [
        ['Cost: shares and bonds are traded each time:', T`2\cdot ${P(S.to, 1)}\cdot ${P(c.value, 1)} = ${P(2 * S.to * c.value, 2)}`],
        ['With ranges one trades only when drift is important. Returning just part of the way saves further turnover, but more often touches the limit again. The deviation in return from the target portfolio is the price.', null],
      ]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'What two periods decide', 'Difference between rebalancing and holding for a two-asset portfolio.');
    const w = slider(f.ctr, { label: 'Weight of shares', min: 0.1, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Shares minus bonds, period 1', min: -0.4, max: 0.4, step: 0.01, value: -0.25, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Shares minus bonds, period 2', min: -0.4, max: 0.4, step: 0.01, value: -0.25, format: h0 }, upd);
    function upd() {
      const k = w.value * (1 - w.value), d = -k * a.value * b.value, X = linspace(-0.4, 0.4, 40), lim = k * 0.17;
      draw(f.plot, { height: 200, x: { domain: [-0.4, 0.4], label: 'Relative return in period 2', format: h0 }, y: { domain: [-lim, lim], label: 'Rebalanced minus held', format: p1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, -k * a.value * x]), color: C1, width: 3 }, { type: 'points', data: [[b.value, d]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Rebalancing: <b>${h2(d)}</b></span><span>${a.value * b.value > 0 ? 'trend: holding wins' : a.value * b.value < 0 ? 'reversal: rebalancing wins' : 'no difference'}</span>`;
      explain(f.calc, [
        ['Approximation:', T`-w_S w_B\,\kappa_1\kappa_2 = -${F(w.value, 2)}\cdot ${F(1 - w.value, 2)}\cdot ${br(a.value, 0)}\cdot ${br(b.value, 0)} = ${P(d, 2)}`],
        ['Like a seller of options: small gains when the market oscillates, large losses when it runs far in one direction, whichever it is.', null],
      ]);
    }
    upd();
  }

  function vizCppi(root) {
    const f = frame(root, 'CPPI step by step', 'Portfolio value 100. The risky amount is a multiple of the cushion.');
    const F0 = slider(f.ctr, { label: 'Floor', min: 50, max: 98, step: 1, value: 80, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Multiplier', min: 1, max: 8, step: 0.5, value: 3, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Move of shares in one step', min: -0.5, max: 0.3, step: 0.01, value: -0.1, format: h0 }, upd);
    function upd() {
      const E = Math.min(100, m.value * (100 - F0.value)), V = 100 + E * x.value, E1 = E * (1 + x.value), N = Math.max(0, Math.min(V, m.value * (V - F0.value))), t = N - E1, X = linspace(-0.5, 0.3, 40), Y = X.map(z => 100 + E * z);
      draw(f.plot, { height: 180, x: { domain: [-0.5, 0.3], label: 'Move before one can trade', format: h0 }, y: { domain: [Math.min(...Y, F0.value) - 3, Math.max(...Y) + 3], label: 'Value', format: n0 }, series: [{ type: 'hline', value: F0.value, color: C2, dash: true }, { type: 'line', data: X.map((z, i) => [z, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[x.value, V]], color: V < F0.value ? C2 : C3, r: 7 }] });
      f.out.innerHTML = `<span>In shares: <b>${n0(E)}</b></span><span>Value then: <b>${n1(V)}</b></span><span>${V < F0.value ? '<b>Floor broken</b>' : t < 0 ? `Sell <b>${n1(-t)}</b>` : t > 0 ? `Buy <b>${n1(t)}</b>` : 'No trade'}</span><span>Jump that breaks the floor: <b>${p0((100 - F0.value) / E)}</b></span>`;
      explain(f.calc, [
        ['Exposure:', T`m\,(V - F) = ${F(m.value, 1)}\cdot(100 - ${F0.value}) = ${F(m.value * (100 - F0.value), 0)}${m.value * (100 - F0.value) > 100 ? T`\ \rightarrow 100\ \text{(no debt)}` : ''}`],
        ['After the move:', T`V = ${F(V, 1)},\quad \text{target } ${F(N, 1)},\quad \text{held } ${F(E1, 1)}`],
        ['The multiplier must not exceed 1 divided by the largest jump imaginable: m = 4 survives 25% overnight. Once at the floor the strategy is stuck in cash and misses any recovery.', null],
      ]);
    }
    upd();
  }

  function vizBonus(root) {
    const f = frame(root, 'Is there a “rebalancing bonus”?', 'Two assets with equal expected return and volatility, half each. Growth rate after volatility drag.');
    const v = slider(f.ctr, { label: 'Volatility of each', min: 0, max: 0.6, step: 0.02, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.9, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Difference in expected return', min: 0, max: 0.1, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const g1 = 0.07 + d.value / 2 - v.value ** 2 / 2, g2 = 0.07 - d.value / 2 - v.value ** 2 / 2, gp = 0.07 - v.value ** 2 * (1 + r.value) / 4, B = v.value ** 2 * (1 - r.value) / 4, lo = Math.min(0, g2);
      f.plot.innerHTML = bars([['Asset 1 alone', g1, C4], ['Asset 2 alone', g2, C4], ['Average of the two', (g1 + g2) / 2, MUTED], ['Rebalanced portfolio', gp, C1]].map(([l, x, c]) => ({ label: l, off: (Math.min(0, x) - lo) * 300, w: Math.abs(x) * 300, color: c, text: h1(x) })));
      f.out.innerHTML = `<span>Above the average: <b>${h2(B)}</b></span><span>Compared with the better asset: <b>${h2(gp - g1)}</b></span>`;
      explain(f.calc, [
        ['Saved volatility drag:', T`\frac{\sigma^2(1 - \rho)}{4} = \frac{${F(v.value ** 2, 3)}\cdot ${F(1 - r.value, 2)}}{4} = ${P(B, 2)}`],
        ['This comes from lower variance, i.e. from diversification. It is no free extra return: if one asset grows much faster for a long time, the portfolio never rebalanced ends up richer (and riskier).', null],
      ]);
    }
    upd();
  }

  function vizDen(root) {
    const f = frame(root, 'Denominator effect', 'Assets of 100. Private funds cannot be sold; the liquid part can.');
    const w = slider(f.ctr, { label: 'Share of private funds', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Liquid part changes by', min: -0.5, max: 0.3, step: 0.01, value: -0.25, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Private funds’ reported value changes by', min: -0.5, max: 0.3, step: 0.01, value: -0.05, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Permitted range (± points)', min: 0, max: 0.1, step: 0.01, value: 0.03, format: p0 }, upd);
    function upd() {
      const p = 100 * w.value * (1 + b.value), l = 100 * (1 - w.value) * (1 + a.value), n = p / (p + l), ex = p - (w.value + r.value) * (p + l);
      f.plot.innerHTML = bars([['Private before', 100 * w.value, C4], ['Liquid before', 100 * (1 - w.value), C1], ['Private after', p, C4], ['Liquid after', l, C1]].map(([q, x, c]) => ({ label: q, off: 0, w: x * 0.65, color: c, text: n1(x) })));
      f.out.innerHTML = `<span>New share: <b>${p1(n)}</b> (target ${p0(w.value)})</span><span>${ex > 0 ? `<b>${n1(ex)}</b> too much: sell at a discount, slow commitments, or widen the range` : 'Within the range or below it'}</span>`;
      explain(f.calc, [
        ['Share:', T`\frac{${F(p, 1)}}{${F(p, 1)} + ${F(l, 1)}} = ${P(n, 1)}`],
        ['Private funds appear overweight although nothing has been bought. In part it is an illusion of slow valuations: next quarter their values follow. Whoever stops commitments now misses the vintages after the crash.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which way of rebalancing?', '', [
    ['We always return to the target on the last trading day of March.', 0, '', 'Simple, but blind to what happens in between.'],
    ['Only when shares leave 55–65% do we trade.', 1, '', 'Reacts to drift, needs monitoring.'],
    ['As assets fall we reduce risk, in proportion to the distance from our obligations.', 2, '', 'Insurance, convex.'],
    ['We correct the deviation with new contributions and the coupons received.', 3, '', 'Cheapest where possible.'],
    ['The private share is steered by the size of next year’s commitments.', 3, '', 'With illiquid assets hardly anything else is possible.'],
    ['We do not trade: the weights go where the market takes them.', 4, '', 'Buy and hold.'],
  ], ['Calendar', 'Range', 'CPPI', 'By cash flows', 'None']);

  KT.chapter({
    id: 'caia2rm/rebalance', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management · New chapter',
    title: 'Rebalancing Strategies',
    lead: 'Sell what has risen, buy what has fallen: it sounds like prudent housekeeping. But whoever buys all the way down a long fall is making a bet. Rebalancing is an active strategy with its own payoff, whether we notice it or not.',
    tex: T`\Delta R \approx -\,\htmlClass{c-beta}{w_S w_B}\;\htmlClass{c-prem}{\kappa_1 \kappa_2}`,
    legend: [['c-beta', 'mix of the portfolio'], ['c-prem', 'relative returns of two periods']],
    story: [
      ['rb-rule', '<path d="M8 32 H112" stroke="currentColor" stroke-width="3"/><path d="M8 14 H112 M8 50 H112" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M8 32 L26 24 L42 36 L60 20 L74 14 V32 L92 40 L112 28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Calendar and range', 'When do we act?'],
      ['rb-cost', '<path d="M12 10 Q22 48 60 52 T110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 56 L110 14" stroke="var(--hero-accent)" stroke-width="5"/>', 'Cost and drift', 'What does accuracy cost?'],
      ['rb-ret', '<path d="M10 14 Q60 74 110 14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 50 Q60 -10 110 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Return effect', 'Concave and convex'],
      ['rb-ill', '<rect x="16" y="20" width="26" height="36" fill="var(--hero-accent)"/><rect x="48" y="8" width="56" height="48" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><rect x="48" y="28" width="56" height="28" fill="currentColor"/>', 'Illiquid assets', 'The denominator effect'],
    ],
    secs: [
      ['rb-theory', 'Theory', 'Theory: housekeeping as a bet', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Drift</b><p>Weights move away from the target through price changes.</p></div>
<div><b>Buy and hold</b><p>No trades after the start.</p></div>
<div><b>Constant mix</b><p>Regular return to fixed weights.</p></div>
<div><b>CPPI</b><p>Constant proportion portfolio insurance: risky amount = multiplier · cushion.</p></div>
<div><b>Floor</b><p>Value below which the portfolio must not fall.</p></div>
<div><b>Cushion</b><p>Value minus floor.</p></div>
<div><b>Straddle</b><p>Call and put with equal strike; its seller earns in calm markets.</p></div>
<div><b>Gap risk</b><p>A jump too fast to trade in between.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>On Monday, 19 October 1987 the Dow Jones lost 22.6% in one day. In the preceding years portfolios worth many billions had been covered by “portfolio insurance”: computers sold futures after each fall in order to protect a floor. The idea works as long as somebody buys. That Monday all insured portfolios wanted to sell at once, and nobody had asked who was selling the insurance. A few months later André Perold and William Sharpe published an article showing the reverse side: for each strategy that sells in falls there must be one that buys. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the rule determines the shape of the payoff</h3>
<p>Buying after falls means betting <i>against</i> trends: concave payoff, like a sold option. Selling after falls means betting <i>on</i> trends: convex, like a purchased one. Doing nothing is linear. None is better in general; they suit different markets and different investors.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Trading is continuous (CPPI).</b> Not at night, not in a crash.</p>
<p><b>2. Risk tolerance does not depend on wealth (constant mix).</b> Not so for investors with fixed obligations.</p>
<p><b>3. The target is still right.</b> If expectations have changed, the target must first be reviewed.</p>
<p><b>4. All assets can be traded.</b> Not private ones.</p>
</div>`],
      ['rb-rule', 'Rules', 'Calendar and range', T`
<table class="t"><tr><th>Rule</th><th>Advantage</th><th>Drawback</th></tr>
<tr><td>Calendar (monthly, yearly)</td><td>simple, no monitoring</td><td>trades with tiny deviations, does nothing between dates</td></tr>
<tr><td>Range (corridor)</td><td>reacts to real drift</td><td>daily monitoring</td></tr>
<tr><td>Combined</td><td>check monthly, trade only outside the range</td><td>more rules</td></tr>
<tr><td>With cash flows</td><td>almost free</td><td>often not enough</td></tr></table>
<viz range>
<p><b>How wide?</b> Wider with high trading costs, high risk tolerance and high correlation with the rest of the portfolio (drift then changes little). Narrower with high volatility. Same reasoning: <a href="#/cfa3aa/principles">Principles of Asset Allocation</a>.</p>
<viz cas>`],
      ['rb-cost', 'Cost and drift', 'Cost and drift', T`
<p>With frequent rebalancing one stays close to the target but pays; with rare rebalancing the portfolio becomes one of shares after good years, exactly before the bad ones. Two savings: <b>partial return</b> (e.g. half way), and <b>futures</b> instead of selling funds (<i>overlay</i>).</p>
<p>Costs include not only fees and spreads but taxes and the influence on price. On the other side: rebalancers often provide liquidity and may even be paid for it.</p>
<p><b>Discipline</b> is the most underestimated advantage: buying shares in March 2009 was easy only for those bound by a written rule.</p>`],
      ['rb-ret', 'Return effect', 'Return effect: concave and convex', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Risky amount</span>$$E_t = m\,(V_t - F_t)$$</div>
<div class="fcard"><span class="flabel">Two periods</span>$$R_{reb} - R_{BH} \approx -\,w_S w_B\,\kappa_1\kappa_2$$</div></div>
<table class="t"><tr><th>Strategy</th><th>Parameters</th><th>Payoff</th><th>After a fall</th><th>Good in</th></tr>
<tr><td>Buy and hold</td><td>m = 1, F &gt; 0</td><td>linear</td><td>nothing</td><td>–</td></tr>
<tr><td>Constant mix</td><td>m &lt; 1, F = 0</td><td>concave</td><td>buy</td><td>oscillating markets</td></tr>
<tr><td>CPPI</td><td>m &gt; 1, F &gt; 0</td><td>convex</td><td>sell</td><td>trending markets</td></tr></table>
<viz strat>
<viz two>
<viz cppi>
<p><b>CPPI or purchased put?</b> The dynamic strategy needs no counterparty and pays no premium for implied volatility; it can protect assets without options. Its price: trading costs, gap risk, unknown final cost.</p>
<viz bonus>
<p><b>Reducing the bet against trends:</b> wider ranges, partial return, a <i>trend rule</i> (while the relative trend is negative, wait), or a small allocation to trend followers, whose convex payoff complements the concave one of rebalancing. Studies for 1960–2017 found that monthly rebalancing deepened the largest drawdown of a 60/40 portfolio by about 5 percentage points, and that such rules won back a large part.</p>`],
      ['rb-ill', 'Illiquid assets', 'Portfolios with illiquid assets', T`
<viz den>
<p>What can be done?</p>
<ul>
<li><b>Wide ranges</b> for private assets, or a joint range for private and listed shares.</li>
<li><b>Correct with a substitute:</b> too much private equity? Sell listed shares, so that total equity risk stays as planned.</li>
<li><b>Steer by commitments</b> for coming years (<a href="#/caia2rm/pacing">pacing</a>), not by stopping them.</li>
<li><b>Secondary sale</b> as the last means.</li>
<li><b>Compare honest values:</b> estimate the current value of private funds before acting.</li></ul>
<p>The liquid part must perform the balancing for the entire portfolio. With 50% illiquid assets, a 25% fall requires twice as large a movement in the liquid part.</p>`],
      ['rb-prac', 'In practice', 'How is it done in practice? Rule of a foundation', T`
<ol class="steps">
<li><b>Target</b><span class="who">trustees</span><p>Shares 45%, bonds 20%, hedge funds 15%, private 20%.</p></li>
<li><b>Ranges</b><p>Shares ±4, bonds ±3, private ±7 points.</p></li>
<li><b>Check</b><span class="who">office</span><p>Monthly, on the tenth; private values adjusted by listed comparison.</p></li>
<li><b>Order</b><p>First incoming money and payouts, then futures, only then sale of funds.</p></li>
<li><b>Amount</b><p>Half way back to the target.</p></li>
<li><b>Waiting rule</b><p>If shares have lagged bonds over 12 months: buy in three monthly parts instead of at once.</p></li>
<li><b>Test</b><p>In the spring: shares 39.8%. Purchase of 2.6% of assets in three parts, though two trustees object. The rule prevails.</p></li>
<li><b>Review</b><p>Yearly: cost 0.04%, deviation from target 0.6%. The rule is altered only in calm times.</p></li>
</ol>`],
    ],
    viz: { strat: vizStrat, range: vizRange, two: vizTwo, cppi: vizCppi, bonus: vizBonus, den: vizDen, cas: vizCase },
    qa: [
      ['Compare buy and hold, constant mix and CPPI in terms of trading rule and payoff.', 'Buy and hold does not trade: the payoff is linear in the market. Constant mix buys after falls and sells after rises: concave, good in oscillating markets. CPPI holds a multiple of the cushion above a floor, so it sells after falls and buys after rises: convex, good in trends. The last two are the two sides of the same insurance contract.', ['rule', 'concave, convex', 'market environment']],
      ['In what sense is rebalancing similar to selling a straddle?', 'Relative to buy and hold it earns small amounts if prices oscillate and return, and loses when one asset runs far away from the other in either direction. For two periods the difference is about −w_S·w_B·κ₁·κ₂: negative in case of trends, positive with reversals. As with options sold, rare large losses occur in long falls.', ['small gains', 'large trends', 'sign of the product']],
      ['Which investor does CPPI suit, and what are its risks?', 'Those with a minimum value to protect, e.g. from obligations, whose risk tolerance rises with the cushion. Risks: gap risk if the market falls by more than 1/m before trading; being stuck in cash at the floor; buying high and selling low in oscillating markets; and that many use the strategy at the same time.', ['floor', 'gap 1/m', 'cash lock']],
      ['What determines the optimal width of a rebalancing range?', 'Higher trading costs and higher risk tolerance widen it. High correlation with the rest of the portfolio also widens it, since drift matters less. High volatility of the asset or of the rest narrows it. Illiquid assets get wide ranges since they cannot be traded at a reasonable price.', ['costs, tolerance', 'correlation', 'volatility']],
      ['Explain the denominator effect, and how an investor should react.', 'If liquid assets fall faster than the reported values of private ones, the private share rises above the target without any purchase. Reaction: check whether values are up to date; use wide ranges; adjust the liquid part; reduce commitments moderately rather than stop them, since vintages after crises were often good; sell only if liquidity requires it.', ['slow valuation', 'apparent overweight', 'moderate reaction']],
    ],
    probs: [
      ['CPPI (4 points)', 'V = 200, floor 170, m = 4. (a) Amount in shares? (b) Shares fall 8%: value, new target, trade? (c) What jump breaks the floor?', [
        ['a', T`$$4\cdot 30 = 120$$`],
        ['b, value', T`$$200 - 9.6 = 190.4;\quad \text{target } 4\cdot 20.4 = 81.6$$`],
        ['b, trade', T`$$120 - 9.6 = 110.4\ \Rightarrow\ \text{sell } 28.8$$`],
        ['c', T`$$1/4 = 25\%$$`]]],
      ['Two paths (4 points)', '60/40; (a) shares −20%, −20%, bonds +5%, +5%; (b) shares −20%, +25%, bonds +5%, 0%. Results of holding and of rebalancing after the first period?', [
        ['First period', T`$$0.6\cdot(-20) + 0.4\cdot 5 = -10\%$$`],
        ['a, holding', T`$$60\cdot 0.64 + 40\cdot 1.1025 = 82.5$$`],
        ['a, rebalancing', T`$$0.9\cdot 0.9 = 81.0$$`],
        ['b', T`$$\text{hold: } 60 + 42 = 102.0;\quad \text{rebalance: } 0.9\cdot 1.15 = 103.5$$`]]],
      ['Range (3 points)', 'Portfolio 60/40 with a range of ±5 points; bonds unchanged. At what rise and fall in shares does one trade?', [
        ['Rise', T`$$\frac{60x}{60x + 40} = 0.65\ \Rightarrow\ x = 1.238:\ +23.8\%$$`],
        ['Fall', T`$$\frac{60x}{60x + 40} = 0.55\ \Rightarrow\ x = 0.815:\ -18.5\%$$`]]],
      ['Denominator effect (3 points)', 'Private 30, liquid 70. Liquid −30%, private −8% as reported. New share? By how much would private values have to be reduced for the share to be 30%?', [
        ['Share', T`$$\frac{27.6}{27.6 + 49} = 36.0\%$$`],
        ['Value', T`$$x = 0.3/0.7\cdot 49 = 21:\ -30\%$$`],
        ['Meaning', 'If true values had fallen equally, there would be no deviation.']]],
      ['Recommend (3 points)', 'An insurer must have assets of at least 900 against obligations; it has 1,000. The board wants “monthly return to 50/50, as always”. Recommend.', [
        ['Problem', 'Constant mix buys in falls: the surplus of 100 could disappear.'],
        ['Proposal', T`$$\text{risky amount} = m\,(V - 900),\ \text{e.g. } m = 4:\ 400$$`],
        ['Supplement', 'Purchased puts against jumps; range against excessive trading.']]],
    ],
    vignette: '<p><b>Case.</b> The Calloway Trust holds 60% shares and 40% bonds, and returns to the target each month. Trustee Ilse Marchetti: “Rebalancing always adds return.” In the last two half-years shares lost 15% each relative to bonds. Analyst Teo Nakagawa suggests ranges of ±5 points, half-way return, and 5% in trend followers.</p><p>A sister fund of the trust (value 50 million) must not fall below 42 million; its manager uses CPPI with m = 5. A third fund has 25% in private equity (target 25%, range ±3): liquid assets have fallen by 22%, reported private values by 2%.</p>',
    mcq: [
      ['Effect of rebalancing after the first half-year compared with holding (approximation):', ['−0.54%', '+0.54%', '−2.25%', '+3.6%'], 0, '−0.6 · 0.4 · 0.15².'],
      ['Marchetti’s statement is wrong because in trending markets:', ['rebalancing lags behind holding', 'no trades take place', 'costs are zero', 'correlation is one'], 0, 'It buys what continues to fall and sells what continues to rise. The addition only comes with reversal.'],
      ['Payoff of constant mix relative to buy and hold is:', ['concave', 'convex', 'linear', 'riskless'], 0, 'It buys after falls and sells after rises. In large movements in one direction, it lies below the straight line.'],
      ['Why do trend followers complement rebalancing?', ['their payoff is convex', 'they buy after falls', 'they have no costs', 'they hold only bonds'], 0, 'They earn from large movements in both directions, exactly where rebalancing loses.'],
      ['Half-way return primarily reduces:', ['turnover', 'the target weight', 'gap risk', 'the floor'], 0, 'One trades less if one stops in the middle of the range. The target itself remains the same.'],
      ['Risky amount of the sister fund:', ['40 million', '8 million', '42 million', '50 million'], 0, '5 · 8.'],
      ['After a 10% fall in shares it should hold in shares:', ['20 million', '36 million', '40 million', '46 million'], 0, 'Value 46; 5 · (46 − 42).'],
      ['The sister fund’s floor breaks at a jump of more than:', ['20%', '16%', '5%', '50%'], 0, '1/5.'],
      ['New private equity share of the third fund:', ['29.5%', '25%', '27.0%', '31.4%'], 0, '24.5 / (24.5 + 58.5).'],
      ['Which reaction to this is least sensible?', ['stopping all commitments for years', 'checking the values', 'selling some listed shares', 'slightly smaller commitments'], 0, 'The share is too high because shares fell, not because too much was committed. A gap of years would damage the programme for a decade.'],
      ['The optimal range widens when:', ['trading costs rise', 'volatility rises', 'risk tolerance falls', 'correlation with the rest falls'], 0, 'Every trade must earn its cost. The other changes make deviations more dangerous and speak for a narrower range.'],
      ['The “rebalancing bonus” arises from:', ['reduced volatility drag through diversification', 'an arbitrage', 'leverage', 'fees returned'], 0, 'With lower variance the compound return comes closer to the arithmetic one. This requires neither forecast nor arbitrage.'],
    ],
    sum: {
      formulas: [['CPPI', '$E = m(V-F)$', ''], ['maximum multiplier', T`$m \le 1/\text{largest jump}$`, ''], ['rebalanced − held', T`$-w_S w_B\kappa_1\kappa_2$`, 'two periods'], ['bonus', T`$\sigma^2(1-\rho)/4$`, 'two equal assets, half each']],
      mistakes: [['Rebalancing always adds return.', 'It loses in trends.'], ['The CPPI floor is guaranteed.', 'Not in case of jumps.'], ['Private share too high: stop.', 'Often only the denominator.'], ['The rule is changed in the crisis.', 'Fix it beforehand in writing.']],
      terms: [['corridor', 'permitted range of a weight'], ['overlay', 'adjustment using derivatives'], ['turnover', 'traded share of the portfolio'], ['volatility drag', 'growth lost through fluctuation: σ²/2'], ['portfolio insurance', 'strategy protecting a floor'], ['drawdown', 'fall from the last peak']],
      goals: [['Calendar and range', '<a href="#rb-rule">Part 1</a>, T4, P3'], ['Cost and drift', '<a href="#rb-cost">Part 2</a>'], ['Return effect', '<a href="#rb-ret">Part 3</a>, T1–T3, P1–P2, P5'], ['Illiquid assets', '<a href="#rb-ill">Part 4</a>, T5, P4']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2rm/peliq">Private Equity Liquidity Management</a>. Next: <a href="#/caia2rm/benchapp">Choosing a Benchmark in Practice</a>.',
    },
    defs: { E: ['Amount in the risky asset', ''], m: ['Multiplier', ''], V: ['Portfolio value', ''], F: ['Floor', ''], wS: ['Weight of shares', ''], wB: ['Weight of bonds', ''], k1: ['Shares minus bonds, first period', ''], k2: ['Shares minus bonds, second period', ''], Rr: ['Return with rebalancing', ''], Rb: ['Return of buy and hold', ''], s: ['Volatility', ''], rho: ['Correlation', ''], dR: ['Rebalanced minus held', ''] },
    symbols: [['E_t', 'E'], ['m', 'm'], ['V_t', 'V'], ['V', 'V'], ['F_t', 'F'], ['F', 'F'], ['w_S', 'wS'], ['w_B', 'wB'], [T`\kappa_1`, 'k1'], [T`\kappa_2`, 'k2'], ['R_{reb}', 'Rr'], ['R_{BH}', 'Rb'], [T`\sigma`, 's'], [T`\sigma^2`, 's'], [T`\rho`, 'rho'], [T`\Delta R`, 'dR']],
    terms: [['implied volatility', 'Volatility contained in option prices.'], ['trend followers', 'Funds that buy what has risen and sell what has fallen.'], ['vintages', 'Years in which funds start investing.'], ['overlay', 'Adjustment of exposure with derivatives on top of the portfolio.'], ['concave', 'Payoff that flattens at both ends relative to a line.'], ['convex', 'Payoff that steepens in favourable directions.'], ['tracking error', 'Volatility of the difference from the benchmark.']],
  });
})();
