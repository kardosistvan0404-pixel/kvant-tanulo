/* CFA Level II · Alternative Investments · Hedge Fund Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, normCdf, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  const vizWhich = root => caseLab(root, 'Which strategy is speaking?', 'Assign the statement of the manager to one of the six groups.', [
    ['“We hold 130% of good shares and minus 70% of bad ones, mostly in health care.”', 0, '', 'Long/short equity: net exposure 60%.'],
    ['“We buy the target of the takeover and sell the buyer short.”', 1, '', 'Merger arbitrage, event driven.'],
    ['“We are long convertible bonds and short the share.”', 2, '', 'Convertible arbitrage: relative value.'],
    ['“The computer follows trends in eighty futures markets.”', 3, '', 'Managed futures: opportunistic.'],
    ['“We buy life insurance policies from old people for more than the insurer would pay.”', 4, '', 'Life settlements: specialist.'],
    ['“We have 25 teams under one roof and move capital between them every week.”', 5, '', 'Multi-strategy fund: multi-manager.'],
    ['“We bought the bonds of a bankrupt airline at 30 and will be its owners.”', 1, '', 'Distressed securities: event driven.'],
  ], ['Equity', 'Event driven', 'Relative value', 'Opportunistic', 'Specialist', 'Multi-manager']);

  function vizLs(root) {
    const f = frame(root, 'Long/short: how much market is left?', 'Beta of the long side 1.1, of the short side 0.9. The market returns what you set.');
    const l = slider(f.ctr, { label: 'Long', min: 0, max: 2, step: 0.05, value: 1.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Short', min: 0, max: 2, step: 0.05, value: 0.6, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Market return', min: -0.3, max: 0.3, step: 0.01, value: -0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Skill: extra return on each side', min: -0.05, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const b = 1.1 * l.value - 0.9 * s.value, sk = a.value * (l.value + s.value), r = b * m.value + sk, M = Math.max(Math.abs(b * m.value), Math.abs(sk), Math.abs(r), 0.01), z = (n, x, c) => ({ label: n, off: x < 0 ? 50 - Math.abs(x) / M * 50 : 50, w: Math.abs(x) / M * 50, color: c, text: p1(x) });
      f.plot.innerHTML = bars([z('From the market', b * m.value, C4), z('From stock picking', sk, C1), z('Total before fees', r, r < 0 ? C2 : C3)]);
      f.out.innerHTML = `<span>Net exposure: <b>${p0(l.value - s.value)}</b></span><span>Gross exposure: <b>${p0(l.value + s.value)}</b></span><span>Beta: <b>${n2(b)}</b> ${Math.abs(b) < 0.05 ? '(market neutral)' : b < 0 ? '(short biased)' : ''}</span>`;
      explain(f.calc, [
        ['Beta of the portfolio:', T`${F(l.value, 2)}\cdot 1.1 - ${F(s.value, 2)}\cdot 0.9 = ${F(b, 2)}`],
        ['Contribution of the market:', T`${F(b, 2)}\cdot ${PP(m.value, 0)} = ${P(b * m.value, 1)}`],
        ['Contribution of skill grows with gross exposure:', T`${P(l.value + s.value, 0)}\cdot ${PP(a.value, 1)} = ${P(sk, 1)}`],
        ['It is not enough for long = short: beta is neutral only if the betas also match.', null],
      ]);
    }
    upd();
  }

  function vizMerger(root) {
    const f = frame(root, 'Merger arbitrage: a premium for insurance', 'Buyer’s share 60, offers half a share for each share of the target. Before the offer the target cost 22.');
    const t = slider(f.ctr, { label: 'Price of the target now', min: 23, max: 30, step: 0.25, value: 28.5, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Probability of success', min: 0.5, max: 1, step: 0.01, value: 0.92, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Leverage', min: 1, max: 5, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const up = 30 - t.value, dn = 22 - t.value, e = p.value * up + (1 - p.value) * dn, be = -dn / (up - dn), k = g.value / t.value, M = Math.max(Math.abs(up), Math.abs(dn)) * k, z = (n, x) => ({ label: n, off: x < 0 ? 50 - Math.abs(x) * k / M * 50 : 50, w: Math.abs(x) * k / M * 50, color: x < 0 ? C2 : C3, text: p1(x * k) });
      f.plot.innerHTML = bars([z(`Deal goes through (${p0(p.value)})`, up), z(`Deal fails (${p0(1 - p.value)})`, dn), z('Expected', e)]);
      f.out.innerHTML = `<span>Spread: <b>${n2(up)}</b> per share</span><span>Break-even probability: <b>${p1(be)}</b></span><span>${p.value > be ? 'Worth it on average' : 'Not worth it'}</span>`;
      explain(f.calc, [
        ['Position: 1 target long, half a share of the buyer short. If the deal goes through, the two cancel out.', T`0.5\cdot 60 - ${F(t.value, 2)} = ${F(up, 2)}`],
        ['If it fails, the target falls back (we disregard the rise of the buyer’s share, which would be a further loss):', T`22 - ${F(t.value, 2)} = ${F(dn, 2)}`],
        ['Expected profit:', T`${F(p.value, 2)}\cdot ${F(up, 2)} + ${F(1 - p.value, 2)}\cdot(${F(dn, 2)}) = ${F(e, 2)}`],
        ['With what probability is it exactly zero?', T`\frac{${F(-dn, 2)}}{${F(up, 2)} + ${F(-dn, 2)}} = ${P(be, 1)}`],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible arbitrage', 'We buy a convertible bond and sell the share short in the amount of delta. What do we earn if the share moves?');
    const d = slider(f.ctr, { label: 'Hedge ratio, compared with delta', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    const j = slider(f.ctr, { label: 'Move of the share', min: -0.5, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Widening of the credit spread', min: 0, max: 0.08, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const opt = S => { const v = 0.3 * Math.sqrt(3), a = (Math.log(S / 25) + 0.03 * 3) / v + v / 2; return 40 * (S * normCdf(a) - 25 * Math.exp(-0.09) * normCdf(a - v)); }, v = 0.3 * Math.sqrt(3), D = 40 * normCdf((Math.log(20 / 25) + 0.09) / v + v / 2), B = 900 * Math.exp(-3 * c.value) - 900, cv = x => opt(20 * (1 + x)) - opt(20) + B, sh = x => -D * d.value * 20 * x, X = linspace(-0.5, 0.5, 60), y = cv(j.value) + sh(j.value);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [-0.5, 0.5], label: 'Move of the share', format: p0 }, y: { domain: [-300, 300], label: 'Profit per bond', format: n0 }, legend: [{ label: 'convertible', color: C4 }, { label: 'short shares', color: C2 }, { label: 'together', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, cv(x)]), color: C4, width: 2 }, { type: 'line', data: X.map(x => [x, sh(x)]), color: C2, width: 2 }, { type: 'line', data: X.map(x => [x, cv(x) + sh(x)]), color: C1, width: 3 }, { type: 'points', data: [[j.value, y]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Shares sold short per bond: <b>${n1(D * d.value)}</b></span><span>Result: <b>${n1(y)}</b></span>`;
      explain(f.calc, [
        ['Convertible = bond + 40 calls (share 20, conversion price 25). Its delta in shares:', T`40\cdot N(d_1) = ${F(D, 1)}`],
        ['Change of the convertible and of the short shares:', T`${F(cv(j.value), 1)} ${sh(j.value) < 0 ? '-' : '+'} ${F(Math.abs(sh(j.value)), 1)} = ${F(y, 1)}`],
        ['After hedging a curve open upwards is left: we gain from large moves in both directions, if the option was cheap.', null],
        [c.value > 0 ? 'But the issuer’s credit risk is not hedged: wider spreads shift the whole curve down.' : 'Move the third slider: credit risk remains.', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Variance swap: volatility bought directly', 'Agreed volatility 20%. Notional: 100,000 per volatility point at the agreed level.');
    const v = slider(f.ctr, { label: 'Realised volatility', min: 0.05, max: 0.6, step: 0.01, value: 0.32, format: p0 }, upd);
    function upd() {
      const N = 1e5 / 40, X = linspace(5, 60, 55), a = s => N * (s * s - 400), b = s => 1e5 * (s - 20), s = v.value * 100;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [5, 60], label: 'Realised volatility, %', format: n0 }, y: { domain: [-2, 8.5], label: 'Payment, million', format: n0 }, legend: [{ label: 'variance swap', color: C1 }, { label: 'volatility swap', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, b(x) / 1e6]), color: C4, width: 2 }, { type: 'line', data: X.map(x => [x, a(x) / 1e6]), color: C1, width: 3 }, { type: 'points', data: [[s, a(s) / 1e6]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Variance swap: <b>${n0(a(s))}</b></span><span>Volatility swap: <b>${n0(b(s))}</b></span>`;
      explain(f.calc, [
        ['Variance notional from the vega notional:', T`\frac{100\,000}{2\cdot 20} = 2\,500`],
        ['Payment:', T`2\,500\cdot(${F(s, 0)}^2 - 20^2) = ${F(a(s), 0)}`],
        ['The curve is convex: the buyer gains more from a panic than it loses in calm times. Therefore the agreed level is usually above expected volatility: whoever always buys, pays an insurance premium.', null],
      ]);
    }
    upd();
  }

  function vizFactor(root) {
    const f = frame(root, 'Conditional factor model: the exposure changes in a crisis', 'Merger arbitrage fund. Monthly alpha 0.3%, exposures: shares 0.15, credit 0.10; in a crisis additional 0.35 and 0.25.');
    const s = slider(f.ctr, { label: 'Shares this month', min: -0.2, max: 0.1, step: 0.01, value: -0.09, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Credit factor', min: -0.1, max: 0.05, step: 0.01, value: -0.04, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'State', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'crisis' : 'normal' }, upd);
    function upd() {
      const bs = 0.15 + 0.35 * d.value, bc = 0.1 + 0.25 * d.value, X = [['Alpha', 0.003], ['Shares', bs * s.value], ['Credit', bc * c.value]], r = X.reduce((a, x) => a + x[1], 0), M = Math.max(...X.map(x => Math.abs(x[1])), Math.abs(r)), z = x => ({ label: x[0], off: x[1] < 0 ? 50 - Math.abs(x[1]) / M * 50 : 50, w: Math.abs(x[1]) / M * 50, color: x[1] < 0 ? C2 : C3, text: p2(x[1]) });
      f.plot.innerHTML = bars([...X, ['Expected return', r]].map(z));
      f.out.innerHTML = `<span>Beta to shares: <b>${n2(bs)}</b></span><span>Credit: <b>${n2(bc)}</b></span><span>Expected return: <b>${p2(r)}</b></span>`;
      explain(f.calc, [
        ['The dummy variable D is 1 in a crisis, otherwise 0:', T`\beta_{\text{shares}} = 0.15 + ${d.value}\cdot 0.35 = ${F(bs, 2)}`],
        ['Return:', T`0.3\% + ${F(bs, 2)}\cdot ${PP(s.value, 0)} + ${F(bc, 2)}\cdot ${PP(c.value, 0)} = ${P(r, 2)}`],
        ['Whoever measures only on average sees 0.2 and is surprised by a loss which has nothing to do with bad luck.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'Hedge funds beside 60/40', 'Shares: 7%, volatility 16%. Bonds: 3.5%, 5%. Interest rate 2%. Correlation of shares and bonds 0.1, of hedge funds and bonds 0.');
    const w = slider(f.ctr, { label: 'Hedge funds', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Their return after fees', min: 0.01, max: 0.1, step: 0.005, value: 0.055, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Their volatility', min: 0.02, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation with shares', min: -0.5, max: 0.95, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const g = x => { const a = 0.6 * (1 - x), b = 0.4 * (1 - x), m = a * 0.07 + b * 0.035 + x * r.value, s = Math.sqrt((a * 0.16) ** 2 + (b * 0.05) ** 2 + (x * v.value) ** 2 + 2 * a * b * 0.1 * 0.16 * 0.05 + 2 * a * x * c.value * 0.16 * v.value); return [m, s, (m - 0.02) / s]; }, A = g(0), B = g(w.value);
      f.plot.innerHTML = table(['', '60/40', 'With hedge funds'], [['Expected return', p2(A[0]), `<b>${p2(B[0])}</b>`], ['Volatility', p2(A[1]), `<b>${p2(B[1])}</b>`], ['Sharpe ratio', n2(A[2]), `<b>${n2(B[2])}</b>`]]);
      f.out.innerHTML = `<span>Change in the Sharpe ratio: <b>${B[2] - A[2] >= 0 ? '+' : ''}${n2(B[2] - A[2])}</b></span><span>Risk is <b>${p0(Math.abs(B[1] / A[1] - 1))}</b> ${B[1] < A[1] ? 'lower' : 'higher'}</span>`;
      explain(f.calc, [
        ['Weights: hedge funds are financed in proportion from shares and bonds.', T`${P(0.6 * (1 - w.value), 0)}\ /\ ${P(0.4 * (1 - w.value), 0)}\ /\ ${P(w.value, 0)}`],
        ['Sharpe ratio:', T`\frac{${P(B[0], 2)} - 2\%}{${P(B[1], 2)}} = ${F(B[2], 2)}`],
        ['Data on hedge funds tend to be too good: funds that failed disappear from databases (survivorship bias), and prices of illiquid assets are smoothed.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'Netting risk: who pays for the losing manager?', 'Two managers with 100 million each, performance fee 20% of the gains.');
    const a = slider(f.ctr, { label: 'Return of manager A', min: -0.3, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Return of manager B', min: -0.3, max: 0.4, step: 0.01, value: -0.15, format: p0 }, upd);
    function upd() {
      const g = 100 * a.value + 100 * b.value, fo = 20 * Math.max(0, a.value) + 20 * Math.max(0, b.value), mu = 0.2 * Math.max(0, g);
      f.plot.innerHTML = table(['', 'Fund of funds', 'Multi-strategy fund'], [['Gross result, million', n1(g), n1(g)], ['Performance fee', `<b>${n1(fo)}</b>`, `<b>${n1(mu)}</b>`], ['Left for the investor (before other fees)', n1(g - fo), n1(g - mu)]]);
      f.out.innerHTML = `<span>Difference: <b>${n1(fo - mu)} million</b></span>`;
      explain(f.calc, [
        ['Fund of funds: each manager is paid separately.', T`20\%\cdot ${F(100 * Math.max(0, a.value), 0)} + 20\%\cdot ${F(100 * Math.max(0, b.value), 0)} = ${F(fo, 1)}`],
        ['Multi-strategy: gains and losses are netted first.', T`20\%\cdot\max(0;\ ${F(g, 0)}) = ${F(mu, 1)}`],
        ['In some multi-strategy funds costs are passed through to investors in full; then this advantage may disappear.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2alt/hedge', level: 'II',
    kicker: 'CFA Level II · Alternative Investments',
    title: 'Hedge Fund Strategies',
    lead: '“Hedge fund” does not say what someone does, only how they are paid. One buys the target of a takeover, another old people’s life insurance, a third follows trends in cotton. This chapter goes through them one by one: what they buy and sell, what they earn from, and in what kind of month they lose everything.',
    tex: T`R = \alpha + \htmlClass{c-beta}{\sum\beta_i F_i} + \htmlClass{c-prem}{D\sum\beta^{*}_i F_i}`,
    legend: [['c-beta', 'exposures in normal times'], ['c-prem', 'additional exposures in a crisis']],
    story: [
      ['hs-eq', '<path d="M60 10 V54 M22 22 H98" stroke="currentColor" stroke-width="3"/><path d="M22 22 L12 42 H32 Z" fill="var(--hero-accent)"/><path d="M98 22 L88 42 H108 Z" fill="currentColor" opacity=".7"/>', 'Equity, event driven', 'Long/short, merger'],
      ['hs-rel', '<path d="M16 24 C42 14 74 14 104 24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 46 C42 34 74 30 104 28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M30 24 V38 M80 20 V30" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/>', 'Relative value', 'Bonds, convertibles'],
      ['hs-opp', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 32 H82 M60 10 C48 24 48 40 60 54 M60 10 C72 24 72 40 60 54" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 52 L36 40 L58 44 L106 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Opportunistic, specialist', 'Macro, volatility'],
      ['hs-port', '<path d="M60 32 L60 8 A24 24 0 0 1 81 44 Z" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 L38 44" stroke="currentColor" stroke-width="3"/>', 'In the portfolio', 'Factors, multi-manager'],
    ],
    secs: [
      ['hs-theory', 'Theory', 'Theory: six groups, three sources of return', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hedge fund</b><p>Lightly regulated private fund which may sell short, borrow and use derivatives.</p></div>
<div><b>Net exposure</b><p>Long − short, as a percentage of capital.</p></div>
<div><b>Gross exposure</b><p>Long + short.</p></div>
<div><b>Alpha, beta</b><p>Return from skill, return from risk factors.</p></div>
<div><b>Lock-up</b><p>Time during which money cannot be withdrawn.</p></div>
<div><b>Left tail</b><p>Rare but large losses.</p></div>
<div><b>Carry</b><p>Income of a position if nothing changes.</p></div>
<div><b>Drawdown</b><p>Fall from the last peak.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1949 <b>Alfred Winslow Jones</b>, a sociologist and journalist, bought good shares on credit and sold weak ones short, and asked for 20% of the profit. His fund was discovered only in 1966 by a magazine: it had beaten all investment funds. In 1998 <b>Long-Term Capital Management</b>, with two Nobel laureates among its partners, showed the other side: small price differences, enormous leverage, and one panic was enough. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Ask three questions about every strategy. What is it long, what is it short? What does it earn from: skill, a risk premium, or insurance sold to others? And what happens to it if shares fall by 20% and everybody wants cash?</p>
<deal merger>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Shares can be borrowed for short selling.</b> In a squeeze they are recalled exactly at the worst time.</p>
<p><b>2. Loans will be extended.</b> Leverage works until the prime broker calls.</p>
<p><b>3. Reported returns are true.</b> Databases contain mostly survivors, and voluntarily reported data.</p>
<p><b>4. Exposures are stable.</b> They are not: this is why conditional models exist.</p>
</div>`],
      ['hs-eq', 'Equity, event driven', 'Equity-related and event-driven strategies', T`
<viz which>
<viz ls>
<table class="t"><tr><th>Strategy</th><th>Exposure</th><th>Leverage</th><th>What it adds</th></tr>
<tr><td>Long/short equity</td><td>net 40–60% long</td><td>variable</td><td>return near shares with about half the volatility</td></tr>
<tr><td>Dedicated short</td><td>60–120% short</td><td>little</td><td>negative correlation, low expected return</td></tr>
<tr><td>Short-biased</td><td>30–60% net short</td><td>little</td><td>similar, more moderate</td></tr>
<tr><td>Equity market neutral</td><td>beta ≈ 0</td><td>high</td><td>steady, independent of the market; mostly quantitative (pairs, statistical arbitrage)</td></tr>
<tr><td>Merger arbitrage</td><td>target long, buyer short</td><td>3–5 times</td><td>high Sharpe ratio, left tail</td></tr>
<tr><td>Distressed securities</td><td>mostly long</td><td>moderate</td><td>high but uneven returns; illiquid, long lock-up</td></tr></table>
<viz merger>
<p><b>Soft and hard catalyst.</b> Soft: position before the event is announced (more risk, more return). Hard: after the announcement. In <b>distressed</b> investing one can buy passively, or acquire a majority in a class of debt, and take control during reorganization.</p>`],
      ['hs-rel', 'Relative value', 'Relative value strategies', T`
<div class="compare"><div><h4>Fixed-income arbitrage</h4><p>Long the cheap bond, short the dear one. <b>Yield curve trades:</b> on steepening or flattening. <b>Carry trades:</b> higher-yielding, less liquid bond long, lower-yielding short. Small margins, therefore leverage of 4 to 15 times. Return profile like a sold put.</p></div><div><h4>Convertible arbitrage</h4><p>Long the convertible, short the share in the amount of delta. We buy cheap implied volatility. Typically 300% long, 200% short. Good: many new issues, moderate volatility, liquidity. Bad: credit crisis, ban on short selling.</p></div></div>
<viz conv>
<deal conv>`],
      ['hs-opp', 'Opportunistic, specialist', 'Opportunistic and specialist strategies', T`
<table class="t"><tr><th></th><th>Global macro</th><th>Managed futures</th></tr>
<tr><td>Method</td><td>mostly discretionary, on fundamentals, top-down</td><td>mostly systematic: trend, momentum, volatility</td></tr>
<tr><td>Instruments</td><td>anything: currencies, rates, shares, commodities</td><td>futures, options on them</td></tr>
<tr><td>Return</td><td>uneven, likes large moves</td><td>right skew in crises (“crisis alpha”), weak in sideways markets</td></tr>
<tr><td>Liquidity, leverage</td><td>high, high</td><td>very high, high (only margin is needed)</td></tr></table>
<p><b>Two signals.</b> Time-series momentum: every market is compared with its own past, net exposure may be long or short. Cross-sectional: the best relative to the others long, the worst short, net about zero.</p>
<h3>Specialists</h3>
<div class="compare"><div><h4>Volatility trading</h4><p>Relative value in volatility, or bought volatility as insurance. Instruments: options, VIX futures, volatility and variance swaps. VIX futures are mostly in contango: holding long volatility costs money.</p></div><div><h4>Reinsurance, life settlements</h4><p>Life insurance policies bought in a pool. A policy is good if the surrender value is low, the premiums still to be paid are low, and the insured is likely to die earlier than the insurer’s tables suggest. Also catastrophe bonds. Uncorrelated with markets.</p></div></div>
<viz var>`],
      ['hs-port', 'In the portfolio', 'Multi-manager funds, factor models, portfolio effect', T`
<table class="t"><tr><th></th><th>Fund of funds</th><th>Multi-strategy</th></tr>
<tr><td>Fees</td><td>double layer, netting risk</td><td>usually better, netting inside</td></tr>
<tr><td>Speed of reallocation</td><td>slow, monthly or quarterly</td><td>fast</td></tr>
<tr><td>Transparency</td><td>low</td><td>better for the management</td></tr>
<tr><td>Operational risk</td><td>spread among many funds</td><td>concentrated under one roof</td></tr>
<tr><td>Leverage</td><td>low</td><td>high, left tail in stress</td></tr></table>
<viz net>
<viz factor>
<div class="fcard"><span class="flabel">Conditional linear factor model</span>$$\scriptsize R_t = \alpha + \beta_1\text{SHARES} + \beta_2\text{CREDIT} + \beta_3\text{USD} + \beta_4\text{VIX} + D_t(\beta_5\text{SHARES} + \beta_6\text{CREDIT} + \dots) + \varepsilon_t$$</div>
<viz port>
<p>With 20% hedge funds added to a 60/40 portfolio, volatility and maximum drawdown typically fall, Sharpe and Sortino ratios rise. Systematic futures, equity market neutral, and global macro help risk the most; distressed and long/short equity rather the return.</p>`],
      ['hs-prac', 'In practice', 'How is it done in practice? Selecting a merger arbitrage fund', T`
<ol class="steps">
<li><b>Meeting</b><span class="who">investment consultant</span><p>“Ten years, 6.8% a year, volatility 3.1%, only seven losing months.”</p></li>
<li><b>First question</b><p>“Which months were those?” All seven in months when shares fell by more than 5%.</p></li>
<li><b>Factor model</b><span class="who">analyst</span><p>Beta to shares 0.12 in normal times, 0.46 in crises.</p></li>
<li><b>Correct benchmark</b><p>The same exposure could be put together from shares and sold puts for 4.9%. Alpha 1.9%, before the consultant’s own fee.</p></li>
<li><b>Operational examination</b><p>Independent administrator, prime brokers (2), valuation, custodian.</p></li>
<li><b>Conditions</b><p>1.5% and 20%, with high-water mark, one-year lock-up, quarterly redemption.</p></li>
<li><b>Size</b><p>2.5% of the portfolio, counted partly as shares in the risk system.</p></li>
</ol>`],
    ],
    deals: {
      merger: { w: 740, h: 130, aria: 'Merger arbitrage', nodes: { A: { x: 370, y: 60, label: 'Hedge fund', sub: 'earns the spread', kind: 'me', w: 165 }, B: { x: 100, y: 60, label: 'Target', sub: 'price 28.50', kind: 'mkt', w: 140 }, C: { x: 640, y: 60, label: 'Buyer', sub: '0.5 · 60 = 30', kind: 'mkt', w: 150 } }, edges: [{ from: 'A', to: 'B', label: 'buys', color: 'c3' }, { from: 'A', to: 'C', label: 'sells short', color: 'c2' }], caption: 'At closing the target’s share is exchanged for the share we owe. The difference of 1.50 is ours, if it closes.' },
      conv: { w: 740, h: 130, aria: 'Convertible arbitrage', nodes: { A: { x: 370, y: 60, label: 'Hedge fund', sub: '3 long, 2 short', kind: 'me', w: 165 }, B: { x: 100, y: 60, label: 'Convertible', sub: 'bond + call', kind: 'mkt', w: 145 }, C: { x: 640, y: 60, label: 'Lender of shares', sub: 'broker', kind: 'bank', w: 155 } }, edges: [{ from: 'B', to: 'A', label: 'coupon', color: 'c3' }, { from: 'C', to: 'A', label: 'borrowed', color: 'c4', lane: 1 }, { from: 'A', to: 'C', label: 'dividend, fee', color: 'c2', lane: 1 }], caption: 'We receive the coupon and pay the dividend of the borrowed shares. Beyond this we earn from volatility.' },
    },
    viz: { which: vizWhich, ls: vizLs, merger: vizMerger, conv: vizConv, var: vizVar, factor: vizFactor, port: vizPort, net: vizNet },
    qa: [
      ['Compare long/short equity with equity market-neutral strategies.', 'Long/short managers pick undervalued shares for buying and overvalued ones for selling, often in one sector, and typically stay 40 to 60 percent net long, so part of the return comes from the market. Market-neutral managers bring beta near zero, are mostly quantitative, earn small margins from short-term mispricing and need high leverage; they can also do well in falling markets.', ['net long', 'beta ≈ 0', 'leverage']],
      ['Why is merger arbitrage compared with selling insurance?', 'After the announcement the target trades below the offer because the deal may fail. The fund takes over this risk for a small, frequent gain (premium). If the deal fails, the target falls back and the loss is many times the premium. Returns are therefore steady with a high Sharpe ratio but with a left tail, and failures cluster when markets fall.', ['spread = premium', 'rare large loss', 'left tail']],
      ['How does convertible arbitrage work, and when does it fail?', 'The option in a convertible bond is often priced with too low implied volatility. The manager buys the bond and sells shares short according to delta, thus keeping cheap gamma and coupon income. It fails in credit crises, when spreads widen, liquidity disappears, or short selling is restricted. High leverage reinforces this.', ['cheap implied volatility', 'delta hedge', 'credit and liquidity']],
      ['What does a conditional factor model show about hedge funds?', 'It estimates exposures to shares, credit, currency and volatility separately for normal and crisis periods using a dummy variable. Many strategies have low exposure to shares and credit in normal times which grows in a crisis, exactly when diversification would be needed. So reported alpha is often hidden risk premium.', ['dummy variable', 'exposure grows in crisis', 'hidden beta']],
      ['Fund of funds or multi-strategy fund?', 'Funds of funds offer broad access and diversify operational risk, but have a double fee, netting risk, slower reallocation and less transparency. Multi-strategy funds net gains and losses, reallocate quickly and usually have better fees, but depend on one operation and use higher leverage, so they may suffer large losses in stress.', ['double fee, netting risk', 'fast reallocation', 'operational concentration']],
    ],
    probs: [
      ['Exposure and beta', 'Long 140% with a beta of 1.0; short 80% with a beta of 1.25. Net and gross exposure, beta?', [
        ['Exposure', T`Net $140 - 80 = 60\%$; gross $220\%$.`],
        ['Beta', T`$$1.4\cdot 1.0 - 0.8\cdot 1.25 = 0.40$$ Less than net exposure suggests.`]]],
      ['Merger arbitrage', 'Offer: 0.8 share of the buyer (price 45) for one target, whose price is 34.20. If it fails, the target falls to 27. Spread, break-even probability?', [
        ['Value of the offer', T`$$0.8\cdot 45 = 36;\qquad \text{spread } 1.80$$`],
        ['Loss', T`$$34.20 - 27 = 7.20$$`],
        ['Break-even', T`$$\frac{7.20}{1.80 + 7.20} = 80\%$$`]]],
      ['Variance swap', 'Agreed volatility 25%, vega notional 200,000. Realised volatility 31%. Payment?', [
        ['Variance notional', T`$$\frac{200\,000}{2\cdot 25} = 4\,000$$`],
        ['Payment', T`$$4\,000\cdot(31^2 - 25^2) = 4\,000\cdot 336 = 1\,344\,000$$ (a volatility swap would pay $1\,200\,000$)`]]],
      ['Netting risk', 'Fund of funds with three managers of 50 million each: +18%, +4%, −16%; performance fee 20%. What fee is paid, what would a multi-strategy fund charge?', [
        ['Results', T`$$+9;\ +2;\ -8:\ \text{together } +3\ \text{million}$$`],
        ['Fund of funds', T`$$0.2\cdot(9 + 2) = 2.2$$`],
        ['Multi-strategy', T`$$0.2\cdot 3 = 0.6$$ In the first case 73% of the gain goes to fees.`]]],
      ['Conditional model', 'Alpha 0.4%, share beta 0.20, credit beta 0.15; in a crisis additional 0.30 and 0.35. In a crisis month shares −8%, credit −3%. Expected return?', [
        ['Exposures', T`$$0.50;\quad 0.50$$`],
        ['Return', T`$$0.4 + 0.5\cdot(-8) + 0.5\cdot(-3) = -5.1\%$$ With normal exposures only $-1.65\%$ would have been expected.`]]],
    ],
    vignette: '<p><b>Case.</b> Nadia Holmqvist selects hedge funds for a pension fund with a 60/40 portfolio. Fund A is 110% long and 50% short in technology shares; the beta of both sides is 1.2. Fund B buys the target of a merger at 47.50; the buyer pays 50 in cash; if the deal fails, the price is expected to be 37.50. Fund C follows trends in futures with a computer. Fund D invests in other hedge funds. A factor model for fund B gives share beta 0.10, with an additional 0.40 in a crisis, and alpha of 0.3% per month.</p>',
    mcq: [
      ['Net exposure of fund A:', ['60%', '160%', '72%'], 0, '110 − 50.'],
      ['Beta of fund A:', ['0.72', '0.60', '1.92'], 0, '1.2·0.6.'],
      ['Break-even probability of the deal for fund B:', ['80%', '75%', '95%'], 0, '10/(2.5 + 10).'],
      ['Expected return of fund B in a crisis month if shares fall by 10%:', ['−4.7%', '−0.7%', '−5.3%'], 0, '0.3 − 0.5·10.'],
      ['Fund C is:', ['managed futures', 'global macro', 'equity market neutral'], 0, 'It trades futures by means of computer-based trend rules. Global macro is usually discretionary and starts from economic views.'],
      ['Which fund most probably brings a gain in a long market crisis?', ['fund C', 'fund B', 'fund A'], 0, 'In a long crisis trends arise from which trend followers gain, even on the short side. Fund A keeps net long exposure and fund B suffers when mergers fail.'],
      ['The specific disadvantage of fund D is:', ['netting risk', 'high leverage', 'concentrated operational risk'], 0, 'In a fund of funds each manager charges its own performance fee. Winners must be paid although losers cancel their gains.'],
      ['Distressed securities funds usually have:', ['long lock-ups', 'daily liquidity', 'net short exposure'], 0, 'Reorganisations take years and the securities can hardly be sold in between, so investors’ money must be tied up.'],
      ['Convertible arbitrage earns most typically from:', ['cheap implied volatility', 'rising credit spreads', 'falling interest rates'], 0, 'The option contained in the bond is often underpriced. The arbitrageur buys the bond, sells the share short and so holds cheap volatility.'],
      ['A good policy for a life settlement fund has:', ['low surrender value and low future premiums', 'high surrender value', 'high future premiums'], 0, 'The fund pays the surrender value (or somewhat more) and all future premiums, and receives the sum insured. The less it pays, the higher the return.'],
      ['Fixed-income arbitrage uses high leverage because:', ['price differences are small', 'risk is zero', 'bonds are illiquid'], 0, 'Differences of a few basis points only become worthwhile through many times leverage. The risk is not zero, as LTCM showed.'],
      ['Adding 20% hedge funds to a 60/40 portfolio typically:', ['raises the Sharpe ratio and lowers volatility', 'raises volatility', 'raises maximum drawdown'], 0, 'Hedge funds are not perfectly correlated with shares and fluctuate less, so in historical data risk falls more than return.'],
    ],
    sum: {
      formulas: [['net, gross exposure', 'long − short; long + short', ''], ['beta', T`$w_L\beta_L - w_S\beta_S$`, ''], ['merger spread', 'value of the offer − price of the target', ''], ['break-even probability', T`$\dfrac{\text{loss}}{\text{spread} + \text{loss}}$`, ''], ['variance swap', T`$\dfrac{\text{vega notional}}{2K}(\sigma^2 - K^2)$`, 'in volatility points'], ['conditional model', T`$\alpha + \sum\beta_iF_i + D\sum\beta^{*}_iF_i$`, 'D = 1 in a crisis']],
      mistakes: [['Net exposure = beta.', 'Only if betas are equal.'], ['High Sharpe ratio = low risk.', 'Look at the left tail.'], ['Average beta applied in a crisis.', 'It is higher then.'], ['Fund of funds nets the fees.', 'It does not: netting risk.']],
      terms: [['soft catalyst', 'position before the announcement'], ['short squeeze', 'short sellers are forced to buy back'], ['CTA', 'manager of futures strategies'], ['netting risk', 'fees to winners despite overall loss'], ['high-water mark', 'fee only above the previous peak'], ['Sortino ratio', 'excess return per downside risk']],
      goals: [['Classification', '<a href="#hs-eq">Part 1</a>'], ['Equity-related, event driven', '<a href="#hs-eq">Part 1</a>, T1–T2, P1–P2'], ['Relative value', '<a href="#hs-rel">Part 2</a>, T3'], ['Opportunistic, specialist', '<a href="#hs-opp">Part 3</a>, P3'], ['Multi-manager, factor models, portfolio effect', '<a href="#hs-port">Part 4</a>, T4–T5, P4–P5']],
      note: 'The same in 2026 and in 2027. At Level I: <a href="#/cfa1alt/hedge">Hedge Funds</a>. Next: <a href="#/cfa2pm/etf">Exchange-Traded Funds</a>.',
    },
    defs: { a: ['Alpha', 'Return that is not explained by factors.'], b: ['Exposure in normal times', 'The index is the factor.'], c: ['Additional exposure in a crisis', ''], F: ['Return of the factor', ''], D: ['Dummy variable', '1 in a crisis, otherwise 0.'], R: ['Return of the fund', ''], w: ['Weights of the long and short sides', ''], K: ['Agreed volatility', ''], s: ['Realised volatility', ''], e: ['Error term', ''] },
    symbols: [[T`\alpha`, 'a'], [T`\beta_i`, 'b'], [T`\beta_1`, 'b'], [T`\beta_2`, 'b'], [T`\beta_3`, 'b'], [T`\beta_4`, 'b'], [T`\beta_5`, 'c'], [T`\beta_6`, 'c'], [T`\beta^{*}_i`, 'c'], [T`\beta_L`, 'b'], [T`\beta_S`, 'b'], ['F_i', 'F'], ['D_t', 'D'], ['D', 'D'], ['R_t', 'R'], ['R', 'R'], ['w_L', 'w'], ['w_S', 'w'], ['K', 'K'], [T`\varepsilon_t`, 'e']],
    terms: [['prime broker', 'Bank which lends money and shares to hedge funds.'], ['prime brokers', 'Banks which lend money and shares to hedge funds.'], ['implied volatility', 'Volatility calculated back from option prices.'], ['surrender value', 'What the insurer pays if the policy is cancelled.'], ['survivorship bias', 'Only those who survived are in the data.'], ['administrator', 'Independent company that calculates the value of the fund.'], ['contango', 'Futures price above the spot price.'], ['delta', 'Change of the option when the share moves by 1.'], ['credit spread', 'Extra yield for default risk.']],
  });
})();
