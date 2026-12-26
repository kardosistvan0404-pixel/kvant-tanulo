/* FRM Part II · Risk Management and Investment Management · Hedge Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizBia(root) {
    const f = frame(root, 'From database return to investor return', 'Annual average of a hedge fund database; deductions are typical estimates.');
    const r = slider(f.ctr, { label: 'Reported average', min: 0, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd), s = slider(f.ctr, { label: 'Survivorship bias', min: 0, max: 0.06, step: 0.005, value: 0.025, format: p1 }, upd), b = slider(f.ctr, { label: 'Backfill (instant history) bias', min: 0, max: 0.06, step: 0.005, value: 0.015, format: p1 }, upd), l = slider(f.ctr, { label: 'Liquidation: loss after the last report', min: 0, max: 0.03, step: 0.0025, value: 0.005, format: p2 }, upd);
    function upd() {
      const n = r.value - s.value - b.value - l.value, M = Math.max(r.value, 0.01), w = x => 100 * Math.max(0, x) / M;
      f.plot.innerHTML = bars([{ label: 'Reported', off: 0, w: w(r.value), color: MUTED, text: p1(r.value) }, { label: '− survivors only', off: w(r.value - s.value), w: w(Math.min(s.value, r.value)), color: C2, text: p1(s.value) }, { label: '− backfill', off: w(r.value - s.value - b.value), w: w(Math.min(b.value, Math.max(0, r.value - s.value))), color: C2, text: p1(b.value) }, { label: '− liquidation', off: w(n), w: w(Math.min(l.value, Math.max(0, r.value - s.value - b.value))), color: C2, text: p2(l.value) }, { label: 'More realistic', off: 0, w: w(n), color: C1, text: p1(n).replace('-', '−') }]);
      f.out.innerHTML = `<span>Overstated by <b>${p1(r.value - n)}</b> a year</span><span>In ten years: 100 grow to ${n0(100 * (1 + n) ** 10)} instead of ${n0(100 * (1 + r.value) ** 10)}</span>`;
      explain(f.calc, [['', T`${P(r.value, 1)} - ${P(s.value, 1)} - ${P(b.value, 1)} - ${P(l.value, 2)} = ${P(n, 2)}`], ['Selection bias works in both directions: poor funds do not report, but neither do the very best, as they are closed. Funds of hedge funds have fewer biases, because their returns contain the failures.', null]]);
    }
    upd();
  }

  function vizTrend(root) {
    const f = frame(root, 'Trend followers: a lookback straddle', 'Quarterly return as a function of the market move. Option on the maximum and minimum.');
    const p = slider(f.ctr, { label: 'Cost of changing direction (“premium”)', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd), g = slider(f.ctr, { label: 'Participation in the trend', min: 0.2, max: 1.2, step: 0.05, value: 0.7, format: n2 }, upd), m = slider(f.ctr, { label: 'Market move in the quarter', min: -0.4, max: 0.4, step: 0.01, value: -0.25, format: h0 }, upd);
    function upd() {
      const h = x => g.value * Math.abs(x) - p.value;
      draw(f.plot, { height: 200, x: { domain: [-0.4, 0.4], label: 'Market', format: p0 }, y: { domain: [-0.42, 0.45], label: 'Return', format: p0 }, legend: [{ label: 'trend follower', color: C1 }, { label: 'buy and hold', color: MUTED }], series: [{ type: 'line', data: linspace(-0.4, 0.4, 100).map(x => [x, h(x)]), color: C1, width: 3 }, { type: 'line', data: [[-0.4, -0.4], [0.4, 0.4]], color: MUTED, width: 2 }, { type: 'points', data: [[m.value, h(m.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Trend follower <b>${h1(h(m.value))}</b>, market ${h0(m.value)}</span><span>Gains from moves of more than ${g.value > 0 ? p1(p.value / g.value) : '–'}</span>`;
      explain(f.calc, [['', T`${F(g.value, 2)}\cdot|${P(m.value, 0)}| - ${P(p.value, 1)} = ${P(h(m.value), 1)}`], ['Linear regression on the market gives a beta of about zero, although the strategy depends entirely on market moves. Hence factors with option character.', null]]);
    }
    upd();
  }

  function vizMer(root) {
    const f = frame(root, 'Merger arbitrage: short put', 'Target trades at a discount to the offer; if markets crash, deals fail.');
    const s = slider(f.ctr, { label: 'Spread a year if completed', min: 0.02, max: 0.3, step: 0.005, value: 0.1, format: p1 }, upd), q = slider(f.ctr, { label: 'Failure rate in calm markets', min: 0, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd), k = slider(f.ctr, { label: 'Loss on failure', min: 0.05, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    function upd() {
      const z = x => Math.min(1, q.value + Math.max(0, -0.05 - x) * 1.6), g = x => s.value * (1 - z(x)) - k.value * z(x), X = linspace(-0.4, 0.4, 100).map(x => [x, g(x)]);
      draw(f.plot, { height: 190, x: { domain: [-0.4, 0.4], label: 'Market', format: p0 }, y: { domain: [Math.min(...X.map(x => x[1])) - 0.03, Math.max(...X.map(x => x[1]), 0) + 0.05], label: 'Strategy', format: p0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>Calm or rising: <b>${h1(g(0.1))}</b></span><span>Market −20%: <b>${h1(g(-0.2))}</b></span><span>Market −40%: <b>${h1(g(-0.4))}</b></span>`;
      explain(f.calc, [['At −20%: failure rate', T`${P(q.value, 0)} + 1.6\cdot 15\% = ${P(z(-0.2), 0)};\quad ${P(s.value, 1)}\cdot ${F(1 - z(-0.2), 2)} - ${P(k.value, 0)}\cdot ${F(z(-0.2), 2)} = ${P(g(-0.2), 1)}`], ['Flat above, steep below: like an insurer against failure of deals. The slope of failure rates is assumed.', null]]);
    }
    upd();
  }

  function vizStr(root) {
    caseLab(root, 'Which strategy?', 'Return characteristics.', [
      ['Holds currency, bond and commodity futures in the direction of the last months.', 0, 'Managed futures (trend followers)', 'Like a long lookback straddle.'],
      ['Bets on devaluation of a currency on the basis of economic analysis.', 1, 'Global macro', 'Similar to trend followers, but discretionary.'],
      ['Buys the target of a takeover and sells shares of the bidder.', 2, 'Risk (merger) arbitrage', 'Short put on the market.'],
      ['Buys convertible bonds and sells the share short.', 3, 'Relative value: convertible arbitrage', 'Provides liquidity to issuers; risk of credit and funding.'],
      ['Buys good and sells bad small companies, net 40% long.', 4, 'Long/short equity', 'Largest group; exposure to the market and to small companies.'],
    ], ['Managed futures', 'Global macro', 'Event-driven', 'Relative value', 'Equity long/short']);
  }

  function vizCov(root) {
    const f = frame(root, 'When strategies converge', 'Eight hedge fund strategies with 7% volatility each, equally weighted.');
    const a = slider(f.ctr, { label: 'Correlation in normal times', min: 0, max: 0.8, step: 0.05, value: 0.15, format: n2 }, upd), b = slider(f.ctr, { label: 'Correlation in the crisis', min: 0, max: 1, step: 0.05, value: 0.75, format: n2 }, upd), v = slider(f.ctr, { label: 'Volatility in the crisis (multiple)', min: 1, max: 5, step: 0.1, value: 2.5, format: n1 }, upd);
    function upd() {
      const g = (c, s) => s * Math.sqrt(1 / 8 + 7 / 8 * c), A = g(a.value, 0.07), B = g(b.value, 0.07 * v.value);
      f.plot.innerHTML = bars([{ label: 'Single strategy', off: 0, w: 100 * 0.07 / Math.max(B, 0.07), color: MUTED, text: '7.0%' }, { label: 'Portfolio, normal', off: 0, w: 100 * A / Math.max(B, 0.07), color: C1, text: p1(A) }, { label: 'Portfolio, crisis', off: 0, w: 100 * B / Math.max(B, 0.07), color: C2, text: p1(B) }]);
      f.out.innerHTML = `<span>Risk rises <b>${n1(B / A)}</b>-fold</span><span>Diversification reduces risk by ${p0(1 - A / 0.07)} in normal times, ${p0(1 - B / (0.07 * v.value))} in the crisis</span>`;
      explain(f.calc, [['', T`7\%\cdot ${F(v.value, 1)}\sqrt{\tfrac18 + \tfrac78\cdot ${F(b.value, 2)}} = ${P(B, 1)}`], ['1994, 1998, 2007, 2008: funds with different names had the same financing banks, the same leverage and, in part, the same positions.', null]]);
    }
    upd();
  }

  function vizAsy(root) {
    const f = frame(root, 'Asymmetric sharing of risk', 'Fee 2 and 20 with a high-water mark. Manager’s income by gross return.');
    const a = slider(f.ctr, { label: 'Assets (million)', min: 10, max: 5000, step: 10, value: 1000, format: n0 }, upd), g = slider(f.ctr, { label: 'Gross return', min: -0.4, max: 0.6, step: 0.01, value: 0.15, format: h0 }, upd), o = slider(f.ctr, { label: 'Manager’s own money in the fund', min: 0, max: 0.3, step: 0.01, value: 0.02, format: p0 }, upd);
    function upd() {
      const F0 = x => a.value * (0.02 + 0.2 * Math.max(0, x - 0.02)), I = x => F0(x) + o.value * a.value * (x - F0(x) / a.value), X = linspace(-0.4, 0.6, 100).map(x => [x, I(x)]);
      draw(f.plot, { height: 180, x: { domain: [-0.4, 0.6], label: 'Gross return', format: p0 }, y: { domain: [Math.min(0, ...X.map(x => x[1])) - 1, Math.max(...X.map(x => x[1])) * 1.05 + 1], label: 'Manager (million)', format: n0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: 0, color: MUTED }, { type: 'points', data: [[g.value, I(g.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Fees <b>${n1(F0(g.value))}</b> million</span><span>Investors: ${h1(g.value - F0(g.value) / a.value)}</span><span>Manager in total <b>${s1(I(g.value))}</b></span>`;
      explain(f.calc, [['', T`${n0(a.value)}\,(2\% + 20\%\cdot\max(0, ${P(g.value, 0)} - 2\%)) = ${F(F0(g.value), 1)}`], ['Without own money the manager owns a free call on the fund. High volatility raises its value. Own money makes the left branch fall.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/hedgefunds', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 9',
    title: 'Hedge Funds',
    lead: 'A database of hedge funds is like a hall of portraits of old generals: all of them won, since those who lost were not painted. In fact this industry has been declared dead three times, has always returned larger, and manages trillions today. The question is not whether hedge funds are good, but what one buys: alpha, or rare risks with a beautiful name.',
    tex: T`r = \htmlClass{c-beta}{\alpha} + \sum_k \beta_k\,\htmlClass{c-prem}{F_k} + \varepsilon`,
    legend: [['c-beta', 'skill, shrinking'], ['c-prem', 'risk factors, partly like options']],
    story: [
      ['hf-ind', '<path d="M12 54 V46 M28 54 V42 M44 54 V34 M60 54 V38 M76 54 V22 M92 54 V28 M108 54 V8" stroke="currentColor" stroke-width="8"/><path d="M60 8 V28" stroke="var(--hero-accent)" stroke-width="6"/>', 'Industry', 'Three turning points'],
      ['hf-bia', '<rect x="16" y="12" width="24" height="32" fill="none" stroke="currentColor" stroke-width="5"/><rect x="48" y="12" width="24" height="32" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="5 4"/><rect x="80" y="12" width="24" height="32" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 56 H110" stroke="currentColor" stroke-width="5"/>', 'Data biases', 'Who is missing?'],
      ['hf-str', '<path d="M12 12 L36 46 L60 12" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M68 54 L84 22 H110" fill="none" stroke="currentColor" stroke-width="7"/>', 'Strategies', 'Straddles and puts'],
      ['hf-con', '<path d="M10 10 L60 32 M10 32 H60 M10 54 L60 32" stroke="currentColor" stroke-width="5"/><path d="M60 32 L106 52" stroke="var(--hero-accent)" stroke-width="8"/>', 'Convergence', 'All fall together'],
    ],
    secs: [
      ['hf-theory', '0. Theory', 'Private, flexible, opaque', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hedge fund</b><p>Private investment vehicle with few restrictions, leverage, short sales and performance fees.</p></div>
<div><b>General / limited partner</b><p>Manager / investor.</p></div>
<div><b>Survivorship bias</b><p>Only living funds are contained.</p></div>
<div><b>Backfill bias</b><p>Good history is added on joining the database.</p></div>
<div><b>Lookback straddle</b><p>Pays the difference between the highest and lowest price.</p></div>
<div><b>Asset-based style factor</b><p>Rule-based copy of a strategy.</p></div>
<div><b>High-water mark</b><p>Performance fees only on new highs.</p></div>
<div><b>Fund of funds</b><p>Invests in other hedge funds.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Alfred Winslow Jones, a sociologist and journalist, founded a fund in 1949 that bought and sold shares short. He took 20% of profits, referring to Phoenician captains who kept a fifth of what they brought home. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: strategies are options in disguise</h3>
<p>Fung and Hsieh showed that hedge funds can hardly be explained by asset class returns, but well by simple options on them. Trend followers buy volatility; arbitrageurs sell it.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Voluntary data.</b> Whoever reports wants customers.</p>
<p><b>2. Factor exposures are stable.</b> In fact they change with fashions, leverage and crises.</p>
<p><b>3. Past correlations continue.</b> The failure of this assumption is the main lesson.</p>
</div>`],
      ['hf-ind', '1. Industry', 'Three turning points', T`
<table class="t"><thead><tr><th>Time</th><th>Event</th><th>Consequence</th></tr></thead><tbody>
<tr><td>until 1993</td><td>few famous macro managers, wealthy private investors</td><td>myth of high returns; Quantum fund against the pound, 1992</td></tr>
<tr><td>1994</td><td>Fed raises rates; global bond crash</td><td>different funds lose together: first convergence</td></tr>
<tr><td>1998</td><td>Russia, LTCM</td><td>leverage, liquidity, systemic risk recognised</td></tr>
<tr><td>2000–2002</td><td>dot-com crash; hedge funds hold up</td><td>institutional investors enter; assets grow several times</td></tr>
<tr><td>2007–2008</td><td>quant crisis, Lehman, Madoff</td><td>−19%, gates, outflows; demand for transparency and due diligence</td></tr>
<tr><td>since</td><td>Dodd-Frank, registration, Form PF</td><td>concentration on large firms; today over 4 to 5 trillion dollars</td></tr>
</tbody></table>
<p><b>Institutional investors</b> want stability, processes, large amounts, low correlation, not 30% a year. They therefore choose large firms: assets concentrate, though small funds performed better on average. Returns have come closer to a moderately risky bond-like profile; alpha has declined with size of the industry.</p>
<viz vizAsy>`],
      ['hf-bia', '2. Data biases', 'Who is missing?', T`
<viz vizBia>
<table class="t"><thead><tr><th>Bias</th><th>Cause</th><th>Size a year</th></tr></thead><tbody>
<tr><td>Selection</td><td>reporting is voluntary</td><td>unknown, both directions</td></tr>
<tr><td>Survivorship</td><td>dead funds removed; databases before 1994 are incomplete</td><td>2 to 3%</td></tr>
<tr><td>Backfill (instant history)</td><td>incubated funds added with their past if good</td><td>around 1.4% and more</td></tr>
<tr><td>Liquidation</td><td>funds stop reporting before the end</td><td>0.5% or more</td></tr>
</tbody></table>
<p>In addition stale prices: autocorrelation, volatility too low. Of thousands of funds each year around 10% disappear.</p>`],
      ['hf-str', '3. Strategies', 'Straddles and puts', T`
<viz vizStr>
<viz vizTrend>
<viz vizMer>
<table class="t"><thead><tr><th>Strategy</th><th>What it does</th><th>Return profile, main risk</th></tr></thead><tbody>
<tr><td>Managed futures</td><td>follows trends in liquid futures</td><td>long lookback straddle; loses in sideways markets</td></tr>
<tr><td>Global macro</td><td>opinions about countries, currencies, rates</td><td>similar, more asset allocation</td></tr>
<tr><td>Merger arbitrage</td><td>takeover spreads</td><td>short put; deals fail in falling markets</td></tr>
<tr><td>Distressed</td><td>securities of failing companies</td><td>like high-yield bonds, illiquid; loses in recessions</td></tr>
<tr><td>Fixed income arbitrage</td><td>spreads, yield curve, mortgages</td><td>short volatility and liquidity</td></tr>
<tr><td>Convertible arbitrage</td><td>convertible bond against share</td><td>supply of new issues, credit and funding</td></tr>
<tr><td>Equity long/short</td><td>selection of shares</td><td>market and size exposure</td></tr>
<tr><td>Short bias, market neutral</td><td>mainly short / beta zero</td><td>short squeeze / crowded factors</td></tr>
</tbody></table>
<p>Seven-factor model (Fung and Hsieh): share market, size, ten-year yield, credit spread, trend following in bonds, currencies and commodities. It explains up to 80% of returns of diversified portfolios.</p>`],
      ['hf-con', '4. Convergence', 'All fall together', T`
<viz vizCov>
<deal dealHf>
<p>Reasons: common risk factors with leverage (bonds in 1994, liquidity in 1998), common financing by a few prime brokers, common investors (funds of funds redeem everywhere), same models (August 2007).</p>
<h3>Consequences for construction</h3>
<ul><li>diversify by risk factors and not by names of strategies;</li><li>include trend followers: they gained in 1998, 2002 and 2008;</li><li>do not trust Sharpe ratios of strategies that sell options;</li><li>pay for alpha, buy beta cheaply: replication by rules costs less.</li></ul>
<h3>Principal and agent</h3>
<p>The manager shares in gains, not in losses. After large losses (high-water mark far away) closing the fund and starting afresh is attractive. Remedies: own money of the manager (but how much of total wealth?), hurdle rates, clawback, longer periods of settlement. Conversely investors may withdraw at the worst time and harm those who remain.</p>
<p>Related: <a href="#/frm2im/hfstrategies">Hedge fund strategies</a>, <a href="#/frm2im/hfrisk">Risk, regulation, organisation</a>, <a href="#/caia1hf/industry">CAIA: industry</a>.</p>`],
      ['hf-prac', 'In practice', 'Building a hedge fund portfolio', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">CIO</span><p>Lower losses in share crashes, not a second share portfolio.</p></li>
<li><b>Data</b><span class="who">analyst</span><p>Three databases, dead funds included, first 24 months deleted.</p></li>
<li><b>Factors</b><span class="who">quant</span><p>Seven-factor regression for each candidate.</p></li>
<li><b>Sort out</b><span class="who">quant</span><p>19 of 40 are shares and small companies in disguise.</p></li>
<li><b>Mix</b><span class="who">CIO</span><p>40% trend and macro, 60% others.</p></li>
<li><b>Stress</b><span class="who">risk</span><p>1998, 2007, 2008: −9% instead of −19%.</p></li>
<li><b>Common points</b><span class="who">risk</span><p>Five of eight have the same prime broker.</p></li>
<li><b>Conditions</b><span class="who">legal</span><p>High-water mark, manager’s own share, redemption quarterly.</p></li>
</ol>`],
    ],
    deals: { dealHf: { w: 740, h: 270, aria: 'Common dependencies of hedge funds', nodes: { A: { x: 105, y: 45, label: 'Merger fund', kind: 'me', w: 150 }, B: { x: 105, y: 135, label: 'Convertible fund', kind: 'me', w: 150 }, C: { x: 105, y: 225, label: 'Equity fund', kind: 'me', w: 150 }, P: { x: 385, y: 90, label: 'Prime broker', sub: 'raises margins', kind: 'bank', w: 150 }, I: { x: 385, y: 210, label: 'Fund of funds', sub: 'redeems everywhere', kind: 'mkt', w: 170 }, M: { x: 640, y: 135, label: 'Forced sales', sub: 'the most liquid first', kind: 'mkt', w: 160 } }, edges: [{ from: 'P', to: 'A', label: '', color: 'c2' }, { from: 'P', to: 'B', label: '', color: 'c2' }, { from: 'I', to: 'C', label: '', color: 'c2' }, { from: 'I', to: 'B', label: '', color: 'c2' }, { from: 'P', to: 'M', label: '', color: 'muted' }, { from: 'I', to: 'M', label: '', color: 'muted' }], caption: 'Three strategies without economic connection. They are connected through those who finance them.' } },
    viz: { vizBia, vizTrend, vizMer, vizStr, vizCov, vizAsy },
    qa: [
      ['Which biases are common in hedge fund databases?', 'Selection bias, since reporting is voluntary; survivorship bias, since failed funds are removed; backfill or instant history bias, since good past returns are added on entry; and liquidation bias, since funds stop reporting before their end. Together they overstate returns by several per cent a year and understate risk. Funds of funds data are less affected.', ['four biases', 'direction', 'size']],
      ['Which events shaped the industry?', 'The 1994 bond crash and the 1998 LTCM crisis showed convergence and leverage; the dot-com crash brought institutional investors because hedge funds held up; 2008 with losses, gates and the Madoff fraud led to regulation, registration and more intensive due diligence. Assets grew and concentrated in large firms.', ['1994, 1998', '2000–2002', '2008']],
      ['How do institutional investors influence the industry?', 'They need stable, diversifying returns, processes, transparency and capacity for large sums, and therefore choose large established managers; assets concentrate. Returns become steadier and lower, alpha declines as capital chases opportunities, and operational quality rises.', ['requirements', 'concentration', 'lower alpha']],
      ['Compare return characteristics of trend followers and merger arbitrageurs.', 'Trend followers profit from large moves in either direction and lose in sideways markets: a long lookback straddle. Merger arbitrageurs earn small spreads in normal and rising markets, but suffer when markets fall sharply and deals fail: a short put. Linear betas do not reveal either.', ['long straddle', 'short put', 'nonlinear']],
      ['What is convergence risk, and what follows for portfolio construction?', 'In crises funds with different labels suffer from common factors, leverage, financing and investors, so that correlations rise. Diversification by strategy names fails. One should diversify by factors, include strategies long volatility, check common prime brokers and test with crises.', ['causes', 'consequences']],
      ],
    probs: [
      ['Biases (2 points)', 'Reported 12%; survivorship 2.5%, backfill 1.5%, liquidation 0.5%. More realistic? Value of 100 after ten years?', [
        ['Return', T`$$7.5\%$$`],
        ['Value', T`$$206\ \text{instead of } 311$$`]]],
      ['Fees (3 points)', '1,000 million, gross 15%, 2 and 20 (after management fee). Fees? Net return? With gross −20%?', [
        ['Fees', T`$$1000\,(0.02 + 0.2\cdot 0.13) = 46$$`],
        ['Net', T`$$10.4\%$$`],
        ['Loss', T`$$20\ \text{fees};\ -22\%$$`]]],
      ['Convergence (3 points)', 'Eight strategies, 7% volatility, correlation 0.15; crisis: 2.5-fold volatility, correlation 0.75. Portfolio risk?', [
        ['Normal', T`$$7\%\sqrt{0.125 + 0.875\cdot 0.15} = 3.5\%$$`],
        ['Crisis', T`$$17.5\%\sqrt{0.125 + 0.656} = 15.5\%$$`]]],
      ['Merger arbitrage (3 points)', 'Offer 50 in cash, price 47.50, completion in six months; price without a deal 35. Simple annual return? Implied probability of failure (interest rate 0)?', [
        ['Return', T`$$\frac{2.5}{47.5}\cdot 2 = 10.5\%$$`],
        ['Probability', T`$$\frac{2.5}{15} = 16.7\%$$`]]],
      ['High-water mark (3 points)', 'Fund falls from 100 to 70. Gain needed for performance fees? With 10% a year: how many years?', [
        ['Gain', T`$$42.9\%$$`],
        ['Years', T`$$\frac{\ln 1.429}{\ln 1.1} = 3.7$$`]]],
    ],
    vignette: '<p><b>Case.</b> The Swift pension fund chooses ten hedge funds from a database: average return 14%, volatility 4%, correlation with shares 0.2. Six are event-driven, credit and convertible funds; none follows trends. All ten have joined the database in the last two years with histories of five years. Seven use the same prime broker. Fees are 2 and 20; the managers have 0.5% of assets in their own funds.</p>',
    mcq: [
      ['Case: the 14% are especially distorted by:', ['backfill bias', 'currency', 'trend following', 'too many failures in the sample'], 0, 'Recent entry with long history: only good ones were added.'],
      ['Case: in a crisis like 2008 one should expect:', ['simultaneous losses of the six funds, far beyond the 4% volatility', 'gains through short sales', 'correlation of 0.2 as before', 'no effect'], 0, 'They all are short of options on credit and liquidity.'],
      ['Case: the best addition would be:', ['trend followers', 'another credit fund', 'a share index fund', 'more leverage'], 0, 'They have historically gained in long crises.'],
      ['Case: the managers’ own share of 0.5% means:', ['they hardly take part in losses', 'strong alignment', 'they pay no fees', 'lower risk'], 0, 'Fees resemble a free call on the fund.'],
      ['Trend-following strategies behave like:', ['a long lookback straddle', 'a short put', 'a covered call', 'a bond'], 0, 'They gain from large moves in both directions.'],
      ['Merger arbitrage resembles:', ['a short put on the share market', 'a long straddle', 'a long put', 'government bonds'], 0, 'Losses occur if markets fall sharply and deals break.'],
      ['Institutional demand after 2002 led to:', ['growth and concentration in large funds', 'falling assets', 'higher returns', 'fewer controls'], 0, 'Institutions prefer established organisations.'],
      ['Which event first showed that different funds may have the same exposure?', ['Bond crash of 1994', 'Dot-com crash', 'Madoff', 'Brexit'], 0, 'Many had leveraged bonds financed short-term.'],
      ['Selection bias in hedge fund data:', ['may work in both directions, as closed top funds do not report either', 'always lowers returns', 'does not exist', 'only concerns mutual funds'], 0, 'Its net size is unknown.'],
      ['The Fung–Hsieh model differs from the usual factor models by:', ['option-like trend-following factors', 'the absence of shares', 'macro variables only', 'using daily weather data'], 0, 'These capture nonlinear returns.'],
      ['Convertible arbitrage earns mainly from:', ['providing liquidity to issuers and exploiting cheap options', 'currency trends', 'dividends', 'takeovers'], 0, 'It suffers when funding is withdrawn, as in 2005 and 2008.'],
      ['A high-water mark far above present value may tempt managers to:', ['take high risks or close the fund and start afresh', 'reduce fees', 'invest more own money', 'report daily'], 0, 'The option is out of the money.'],
    ],
    sum: {
      formulas: [['factor model', T`$r=\alpha+\sum\beta_kF_k+\varepsilon$`, 'partly option factors'], ['fees', T`$2\%+20\%\max(0,g-2\%)$`, ''], ['strategy portfolio', T`$\sigma\sqrt{\frac1n+\frac{n-1}{n}\rho}$`, ''], ['failure probability', T`$\frac{O-P}{O-D}$`, 'offer, price, fallback']],
      mistakes: [['Database = reality.', 'Biases of 4% or more.'], ['Low beta = low risk.', 'Nonlinear.'], ['Eight strategies = diversified.', 'Common factors.'], ['20% of profits aligns interests.', 'Not of losses.']],
      terms: [['gate', 'limits redemptions'], ['prime broker', 'finances and settles for hedge funds'], ['2 and 20', 'management and performance fee'], ['clawback', 'repayment of fees'], ['AUM', 'assets under management']],
      goals: [['Biases', '<a href="#hf-bia">Part 2</a>, T1, P1'], ['Development, institutions', '<a href="#hf-ind">Part 1</a>, T2, T3'], ['Strategies, risk and alpha', '<a href="#hf-str">Part 3</a>, T4, P4'], ['Convergence, risk sharing', '<a href="#hf-con">Part 4</a>, T5, P2, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/evaluation">Portfolio Performance Evaluation</a>. Next: <a href="#/frm2im/duediligence">Performing Due Diligence on Managers and Funds</a>.',
    },
    defs: { r: ['Return of the fund', ''], a: ['Alpha', ''], b: ['Exposure to factor k', ''], F: ['Risk factor k', ''], e: ['Residual', ''], s: ['Volatility of a strategy', ''], n: ['Number of strategies', ''], c: ['Correlation', ''], g: ['Gross return', ''], O: ['Offer price', ''], P: ['Current price', ''], D: ['Price if the deal fails', ''] },
    symbols: [['\\alpha', 'a'], ['\\beta_k', 'b'], ['F_k', 'F'], ['\\varepsilon', 'e'], ['\\sigma', 's'], ['\\rho', 'c'], ['r', 'r'], ['n', 'n'], ['g', 'g'], ['O', 'O'], ['P', 'P'], ['D', 'D']],
    terms: [['convertible bonds', 'Bonds that can be exchanged for shares.'], ['short squeeze', 'Rising prices force short sellers to buy.'], ['LTCM', 'Hedge fund that collapsed in 1998.']],
  });
})();
