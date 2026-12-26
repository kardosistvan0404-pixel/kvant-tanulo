/* CFA Level III · Derivatives · Currency Management: An Introduction
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, sp } = KT.tools;
  const h0 = sp(n0), h1 = sp(p1), h2 = sp(p2), hn = sp(n2);
  function gk(S, K, t, v, rd, rf) { const q = v * Math.sqrt(t), d1 = (Math.log(S / K) + (rd - rf + v * v / 2) * t) / q, d2 = d1 - q, c = S * Math.exp(-rf * t) * normCdf(d1) - K * Math.exp(-rd * t) * normCdf(d2); return { c, p: c - S * Math.exp(-rf * t) + K * Math.exp(-rd * t) }; }

  function vizRet(root) {
    const f = frame(root, 'Return at home = asset × currency', 'A euro investor buys American and Japanese shares.');
    const w = slider(f.ctr, { label: 'Weight of America', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'American shares, in dollars', min: -0.3, max: 0.3, step: 0.01, value: 0.12, format: h1 }, upd);
    const x = slider(f.ctr, { label: 'Dollar against the euro', min: -0.2, max: 0.2, step: 0.01, value: -0.07, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Japanese shares, in yen', min: -0.3, max: 0.3, step: 0.01, value: 0.05, format: h1 }, upd);
    const y = slider(f.ctr, { label: 'Yen against the euro', min: -0.2, max: 0.2, step: 0.01, value: 0.04, format: h1 }, upd);
    function upd() {
      const u = (1 + a.value) * (1 + x.value) - 1, j = (1 + b.value) * (1 + y.value) - 1, t = w.value * u + (1 - w.value) * j, c = v => ({ off: v < 0 ? 50 + v * 90 : 50, w: Math.abs(v) * 90, text: h2(v) });
      f.plot.innerHTML = bars([{ label: 'America, in euros', color: C1, ...c(u) }, { label: 'Japan, in euros', color: C2, ...c(j) }, { label: 'Portfolio', color: C3, ...c(t) }]);
      f.out.innerHTML = `<span>Return in euros: <b>${p2(t)}</b></span><span>Without currency changes: <b>${p2(w.value * a.value + (1 - w.value) * b.value)}</b></span>`;
      explain(f.calc, [
        ['America:', T`(1 ${a.value < 0 ? '-' : '+'} ${F(Math.abs(a.value), 2)})(1 ${x.value < 0 ? '-' : '+'} ${F(Math.abs(x.value), 2)}) - 1 = ${P(u, 2)}`],
        ['Japan:', T`(1 ${b.value < 0 ? '-' : '+'} ${F(Math.abs(b.value), 2)})(1 ${y.value < 0 ? '-' : '+'} ${F(Math.abs(y.value), 2)}) - 1 = ${P(j, 2)}`],
        ['Weighted average:', T`${F(w.value, 2)}\cdot ${PP(u, 2)} + ${F(1 - w.value, 2)}\cdot ${PP(j, 2)} = ${P(t, 2)}`],
        ['The change of the currency must be calculated from quotes in which the foreign currency is the base (home per one foreign).', null],
      ]);
    }
    upd();
  }

  function vizRisk(root) {
    const f = frame(root, 'Risk at home, and the minimum-variance hedge', 'How many percent of the currency should be sold forward?');
    const a = slider(f.ctr, { label: 'Volatility of the asset', min: 0, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Volatility of the currency', min: 0.02, max: 0.2, step: 0.01, value: 0.09, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of asset and currency', min: -0.9, max: 0.9, step: 0.05, value: 0.3, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Hedge ratio', min: 0, max: 2, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const V = k => Math.sqrt(Math.max(0, a.value ** 2 + ((1 - k) * x.value) ** 2 + 2 * (1 - k) * r.value * a.value * x.value)), m = 1 + r.value * a.value / x.value, X = linspace(0, 2, 80);
      draw(f.plot, { height: 220, x: { domain: [0, 2], label: 'Hedge ratio', format: p0 }, y: { domain: [0, Math.max(...X.map(V)) * 1.1], label: 'Volatility at home', format: p0 }, series: [{ type: 'line', data: X.map(k => [k, V(k)]), color: C1, width: 3 }, { type: 'points', data: [[h.value, V(h.value)]], color: C3, r: 7 }].concat(m >= 0 && m <= 2 ? [{ type: 'points', data: [[m, V(m)]], color: C2, r: 7 }] : []) });
      f.out.innerHTML = `<span>Unhedged: <b>${p1(V(0))}</b></span><span>With this ratio: <b>${p1(V(h.value))}</b></span><span>Minimum-variance ratio: <b>${p0(m)}</b> (${p1(V(m))})</span>`;
      explain(f.calc, [
        ['Unhedged variance:', T`\begin{aligned}&${F(a.value, 2)}^2 + ${F(x.value, 2)}^2 + 2\cdot ${FP(r.value, 2)}\cdot ${F(a.value, 2)}\cdot ${F(x.value, 2)}\\ &= ${F(V(0) ** 2, 4)}\ \Rightarrow\ ${P(V(0), 1)}\end{aligned}`],
        ['Minimum-variance ratio: slope of the regression of home return on the currency’s return:', T`h^* = 1 + \rho\frac{\sigma_{FC}}{\sigma_{FX}} = 1 + ${FP(r.value, 2)}\cdot\frac{${F(a.value, 2)}}{${F(x.value, 2)}} = ${F(m, 2)}`],
        ['Positive correlation: the two risks strengthen each other, so more than 100% has to be hedged. Negative: the currency is itself a hedge, less is enough.', null],
        ['The estimate comes from the past; the ratio has to be reviewed.', null],
      ]);
    }
    upd();
  }

  const SPEC = root => caseLab(root, 'More hedging or less?', 'Strategic decision', [
    ['Short horizon, large liquidity need.', 0, ''],
    ['The client says: “over thirty years it evens out”.', 1, '', 'Currency volatility falls with a long horizon.'],
    ['Portfolio consists mostly of foreign bonds.', 0, '', 'Currency and bond returns both depend on rates; correlation is higher.'],
    ['The committee is unhappy if there is any loss on currency.', 0, ''],
    ['Highly diversified across many currencies with low correlation.', 1, ''],
    ['Positive correlation between foreign asset and currency.', 0, ''],
    ['Hedging costs are high; the client regrets missed gains.', 1, ''],
    ['Clients depend on the income of the portfolio.', 0, ''],
  ], ['Closer to full hedge', 'Less hedging, more freedom']);

  const vizSpec = root => caseLab(root, 'Where is the manager on the scale?', '', [
    ['Hedges 100%, adjusts monthly, no views.', 0, ''],
    ['Neutral is 100%, but it may be between 95 and 105%.', 1, '', 'The primary goal is still protection.'],
    ['Neutral is 50%, but it may be between 0 and 120%, they are paid for alpha.', 2, ''],
    ['A separate firm takes a short krona position though the portfolio holds no kronas.', 3, '', 'Currency as an asset class.'],
  ], ['Passive hedging', 'Discretionary hedging', 'Active management', 'Overlay with own mandate']);

  function vizRoll(root) {
    const f = frame(root, 'Roll yield: what does hedging cost?', 'A dollar investor sells the foreign currency forward for six months. Spot: 1.0000.');
    const d = slider(f.ctr, { label: 'Dollar interest', min: 0, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Foreign interest', min: 0, max: 0.14, step: 0.0025, value: 0.02, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Expected spot rate in six months', min: 0.85, max: 1.15, step: 0.005, value: 1.02, format: n3 }, upd);
    function upd() {
      const F0 = (1 + d.value / 2) / (1 + r.value / 2), y = F0 - 1, c = e.value - 1;
      draw(f.plot, { height: 200, x: { domain: [0, 6], label: 'Months', format: n0 }, y: { domain: [0.84, 1.16], label: 'Rate', format: n2 }, legend: [{ label: 'forward', color: C1 }, { label: 'expected spot', color: C2 }], series: [{ type: 'line', data: [[0, F0], [6, 1]], color: C1, width: 2, dash: '5 4' }, { type: 'line', data: [[0, 1], [6, 1]], color: MUTED, width: 2 }, { type: 'line', data: [[0, 1], [6, e.value]], color: C2, width: 3 }, { type: 'points', data: [[0, F0]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Forward: <b>${n4(F0)}</b></span><span>Roll yield of the hedge: <b>${h2(y)}</b></span><span>Unhedged expected: <b>${h2(c)}</b></span><span><b>${y > c ? 'Hedging is better in expectation' : y < c ? 'Unhedged is better in expectation' : 'Equal'}</b></span>`;
      explain(f.calc, [
        ['Covered interest parity:', T`F_0 = 1\cdot\frac{1 + ${F(d.value / 2, 5)}}{1 + ${F(r.value / 2, 5)}} = ${F(F0, 4)}`],
        ['We sell at this rate. If spot does not change, we gain:', T`\frac{${F(F0, 4)} - 1}{1} = ${P(y, 2)}`],
        ['Without hedging we expect:', T`${F(e.value, 3)} - 1 = ${P(c, 2)}`],
        ['Higher foreign than home interest: forward discount, hedging costs money. Lower: it pays. An active manager hedges only where the hedged return is better.', null],
      ]);
    }
    upd();
  }

  function vizMtm(root) {
    const f = frame(root, 'Value of a forward before expiry', 'We sold 8 million pounds six months forward at 1.2500 euros. Two months have passed.');
    const s = slider(f.ctr, { label: 'Spot ask', min: 1.1, max: 1.4, step: 0.0005, value: 1.231, format: n4 }, upd);
    const p = slider(f.ctr, { label: 'Forward points, 4 months (ask)', min: -150, max: 150, step: 1, value: -42, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Euro interest for 4 months (annual)', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const k = s.value + p.value / 1e4, g = (1.25 - k) * 8e6, v = g / (1 + r.value / 3);
      f.plot.innerHTML = table(['', 'Rate', 'Pounds', 'Euros'], [['Original: sold', '1.2500', '−8,000,000', '+10,000,000'], ['Closing: bought', n4(k), '+8,000,000', '−' + n0(k * 8e6)], ['At expiry', '', '0', h0(g)]], [2]);
      f.out.innerHTML = `<span>Gain at expiry: <b>${h0(g)} euros</b></span><span>Value today: <b>${h0(v)} euros</b></span>`;
      explain(f.calc, [
        ['Forward rate for the remaining four months (the pound has to be bought: ask side):', T`${F(s.value, 4)} + \frac{${p.value}}{10\,000} = ${F(k, 4)}`],
        ['Gain at expiry:', T`(1.2500 - ${F(k, 4)})\cdot 8\,000\,000 = ${F(g, 0)}`],
        ['Discounted with the interest of the pricing currency (euro):', T`\frac{${F(g, 0)}}{1 + ${F(r.value, 4)}\cdot\frac{4}{12}} = ${F(v, 0)}`],
      ]);
    }
    upd();
  }

  function vizCarry(root) {
    const f = frame(root, 'Carry trade: small gains, large losses', 'We borrow in a currency with low interest and deposit in one with high interest.');
    const l = slider(f.ctr, { label: 'Interest of the funding currency', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Interest of the investment currency', min: 0.02, max: 0.15, step: 0.0025, value: 0.08, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Investment currency changes in the year', min: -0.35, max: 0.15, step: 0.01, value: -0.02, format: h1 }, upd);
    function upd() {
      const g = z => (1 + h.value) * (1 + z) - 1 - l.value, be = (1 + l.value) / (1 + h.value) - 1, X = linspace(-0.35, 0.15, 40);
      draw(f.plot, { height: 210, x: { domain: [-0.35, 0.15], label: 'Change of the investment currency', format: p0 }, y: { domain: [-0.4, 0.35], label: 'Profit on the loan', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: be, color: C2 }, { type: 'line', data: X.map(z => [z, g(z)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, g(x.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Profit: <b>${h2(g(x.value))}</b></span><span>Break-even change: <b>${p2(be)}</b></span><span>${h.value <= l.value ? 'With this order of interest rates the trade has to be reversed.' : ''}</span>`;
      explain(f.calc, [
        ['Profit:', T`(1 + ${F(h.value, 4)})(1 ${x.value < 0 ? '-' : '+'} ${F(Math.abs(x.value), 2)}) - (1 + ${F(l.value, 4)}) = ${P(g(x.value), 2)}`],
        ['Uncovered interest parity expects exactly this change, so zero profit:', T`\frac{1 + ${F(l.value, 4)}}{1 + ${F(h.value, 4)}} - 1 = ${P(be, 2)}`],
        ['In calm times the high-interest currency falls less than this. In a panic everybody closes the position at the same time.', null],
      ]);
    }
    upd();
  }

  const vizAct = root => caseLab(root, 'What should an active manager do?', '', [
    ['Relative real interest rates of the currency rise, inflation falls, its risk premium falls.', 0, ''],
    ['The currency is above its long-run fair value, and falls towards it.', 1, ''],
    ['The 50-day average crosses the 200-day average from below.', 0, '', 'Technical buy signal.'],
    ['Implied volatility is expected to rise; no view on direction.', 2, '', 'Long straddle, or the cheaper strangle.'],
    ['Volatility is falling to a low level, risk appetite is good.', 3, ''],
    ['Crisis of confidence: volatility of currencies jumps.', 4, ''],
  ], ['Increase long position', 'Reduce it', 'Buy volatility', 'Start a carry trade', 'Close the carry trade']);

  const HD = [
    ['Forward', K => [{ n: 'f' }], 'Free, but all the upside is gone.'],
    ['At-the-money put', () => [{ n: 1, k: 'p', X: 1 }], 'Full protection and full upside: the dearest.'],
    ['Out-of-the-money put', K => [{ n: 1, k: 'p', X: K }], 'Cheaper, the first part of the fall is ours.'],
    ['Collar', K => [{ n: 1, k: 'p', X: K }, { n: -1, k: 'c', X: 2 - K }], 'The upside pays for the insurance.'],
    ['Put spread', K => [{ n: 1, k: 'p', X: K }, { n: -1, k: 'p', X: K - 0.06 }], 'Protection only until the lower strike.'],
    ['Seagull', K => [{ n: 1, k: 'p', X: K }, { n: -1, k: 'p', X: K - 0.06 }, { n: -1, k: 'c', X: 2 - K }], 'Both cost savings together: the cheapest, but the least protection.'],
  ];
  function vizHedge(root) {
    const f = frame(root, 'Six ways to hedge a currency', 'We hold a currency worth 1.00 (home per foreign); six months; volatility 10%, interest rates equal.');
    const h = slider(f.ctr, { label: 'Tool', min: 0, max: 5, step: 1, value: 3, format: v => HD[v][0] }, upd);
    const k = slider(f.ctr, { label: 'Strike of the bought put (out of the money)', min: 0.92, max: 0.99, step: 0.01, value: 0.97, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Rate in six months', min: 0.75, max: 1.25, step: 0.01, value: 0.88, format: n2 }, upd);
    function upd() {
      const cst = L => L.reduce((a, l) => a + (l.n === 'f' ? 0 : l.n * gk(1, l.X, 0.5, 0.1, 0.03, 0.03)[l.k]), 0), pay = (L, x) => x + L.reduce((a, l) => a + (l.n === 'f' ? 1 - x : l.n * Math.max(0, l.k === 'c' ? x - l.X : l.X - x)), 0) - cst(L), L = HD[h.value][1](k.value), X = linspace(0.75, 1.25, 100);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0.75, 1.25], label: 'Rate in six months', format: n2 }, y: { domain: [0.75, 1.25], label: 'Value at home', format: n2 }, legend: [{ label: 'hedged', color: C1 }, { label: 'unhedged', color: MUTED }], series: [{ type: 'line', data: [[0.75, 0.75], [1.25, 1.25]], color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, pay(L, x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, pay(L, s.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span><b>${HD[h.value][0]}.</b> ${HD[h.value][2]}</span><span>Cost: <b>${p2(cst(L))}</b></span><span>Value: <b>${n3(pay(L, s.value))}</b> (unhedged ${n2(s.value)})</span>`;
      explain(f.calc, [
        ['Cost of each:', T`${HD.map(q => T`${F(100 * cst(q[1](k.value)), 2)}`).join(',\ ')}\ \%`],
        ['Value with the chosen rate: currency + payoff − cost:', T`${F(s.value, 2)} + ${FP(pay(L, s.value) + cst(L) - s.value, 3)} - ${FP(cst(L), 4)} = ${F(pay(L, s.value), 3)}`],
        ['Every reduction of cost takes something: either protection (lower strike, sold put) or upside (sold call).', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3der/fx', level: 'III',
    kicker: 'CFA Level III · Derivatives and Risk Management',
    title: 'Currency Management: An Introduction',
    lead: 'Whoever buys a foreign share buys two things: a company and a currency. The second one can be kept, sold forward, insured, or made a separate source of return. First comes the policy, then the view, and only then the tool.',
    tex: T`1 + R_{DC} = (1 + \htmlClass{c-beta}{R_{FC}})(1 + \htmlClass{c-prem}{R_{FX}})`,
    legend: [['c-beta', 'the asset in its own currency'], ['c-prem', 'the currency']],
    story: [
      ['fx-ret', '<circle cx="40" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="4"/><path d="M66 32 H78 M72 26 V38" stroke="currentColor" stroke-width="3"/><circle cx="96" cy="32" r="13" fill="var(--hero-accent)"/>', 'Return and risk', 'Asset × currency'],
      ['fx-strat', '<path d="M12 46 H108" stroke="currentColor" stroke-width="4"/><path d="M20 40 V52 M50 40 V52 M80 40 V52 M104 40 V52" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="26" r="8" fill="var(--hero-accent)"/>', 'Policy', 'Passive or active?'],
      ['fx-tact', '<path d="M10 14 H50 L70 40 H110" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M10 50 L34 38 L56 44 L82 22 L108 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Active views', 'Fundamentals, carry, volatility'],
      ['fx-tools', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 32 L55 44 L80 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Tools', 'Forwards, options, cross hedge'],
    ],
    secs: [
      ['fx-theory', 'Theory', 'Theory: is currency risk rewarded?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Base currency</b><p>One unit of it is quoted. In EUR/GBP 1.17 one pound is 1.17 euros here.</p></div>
<div><b>Forward points</b><p>What has to be added to the spot rate for the forward.</p></div>
<div><b>Hedge ratio</b><p>Share of the exposure that is hedged.</p></div>
<div><b>Roll yield</b><p>Gain or loss as the forward rate reaches spot.</p></div>
<div><b>FX swap</b><p>Spot and opposite forward trade together, to extend a hedge.</p></div>
<div><b>Overlay</b><p>Currency managed separately, often by another firm.</p></div>
<div><b>Carry trade</b><p>Loan in low-interest, deposit in high-interest currency.</p></div>
<div><b>25-delta put</b><p>Out-of-the-money put with a delta of −0.25.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Between 1944 and 1971 most exchange rates were fixed in the <b>Bretton Woods</b> system, so there was hardly anything to hedge. In 1989 <b>Fischer Black</b> argued for one universal hedge ratio; <b>Kenneth Froot</b> showed in 1993 with two hundred years of data that over long horizons hedging hardly reduces risk. The debate has not ended: this is why the curriculum asks for reasoning, not for one good number. In October 2008 the Australian dollar fell by more than 30% against the yen within weeks, and years of carry profits disappeared. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>In the long run currencies are a zero-sum game with costs; in the short run they can move a lot. So hedging is mainly about <b>horizon, correlation, cost and regret</b>, and only after that about forecasts.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Covered interest parity holds.</b> It gives the forward rate; no forecast is in it.</p>
<p><b>2. We know the amount to hedge.</b> The value of foreign shares changes, so a hedge is never exact.</p>
<p><b>3. Correlations are stable.</b> They are not: in crises they jump.</p>
<p><b>4. The market is liquid.</b> True for main currencies, not always for emerging ones.</p>
</div>`],
      ['fx-ret', 'Return and risk', 'Effect of currency on return and risk', T`
<viz ret>
<viz risk>
<p>If the foreign asset is risk-free in its own currency, only currency risk remains: $\sigma(R_{DC}) = \sigma(R_{FX})(1 + R_{FC})$. This is why unhedged foreign short bonds are practically currency positions.</p>
<div class="note">The dollar gained 25% against a currency; this does not mean that the other lost 25%: $1/1.25 - 1 = -20\%$. Always turn the quote first.</div>`],
      ['fx-strat', 'Policy', 'Strategic decision: how much to hedge?', T`
<table class="t"><tr><th>For no hedging</th><th>For hedging</th></tr>
<tr><td>long run: zero-sum game, costs remain</td><td>short run: large, lasting deviations</td></tr>
<tr><td>time and costs are better spent on assets</td><td>trade and central banks make currency inefficient: opportunity</td></tr></table>
<viz strat>
<viz spec>
<p><b>What should the investment policy contain?</b></p>
<ul>
<li>target proportion of currency exposure to be hedged passively,</li>
<li>room for active management around the target,</li>
<li>frequency of rebalancing the hedge,</li>
<li>benchmark for the currency result,</li>
<li>permitted tools.</li>
</ul>
<p><b>Costs of hedging:</b> spread, option premium, rolling (cash flow at every expiry), back office, and the opportunity cost of a full hedge. Many therefore choose a ratio around 50%.</p>`],
      ['fx-tact', 'Active views', 'Four sources of active currency decisions', T`
<table class="t"><tr><th>Approach</th><th>Starting point</th><th>Buy the currency if…</th></tr>
<tr><td>Fundamental</td><td>price converges to fair value in the long run</td><td>it is undervalued, its fair value rises, real interest is higher, inflation lower, risk premium lower than elsewhere</td></tr>
<tr><td>Technical</td><td>the past repeats itself; what matters is where it will trade</td><td>oversold, at a support level, short average crosses the long one from below</td></tr>
<tr><td>Carry</td><td>forward rate is a biased forecast</td><td>its interest is high, and volatility low</td></tr>
<tr><td>Volatility</td><td>direction is unimportant</td><td>– (straddle or strangle, delta-neutral)</td></tr></table>
<viz carry>
<viz act>
<p><b>Emerging market currencies:</b> high interest, negative skewness and fat tails, higher cost, contagion in crises. In some countries only <b>non-deliverable forwards</b> are available: the difference is settled in dollars. Example: bought 2 million dollars forward at 5.00 real; at expiry spot is 5.20. Gain: 400 thousand real, paid as $400\,000/5.20 = 76\,923$ dollars. Credit risk is smaller, but the state may change the rules at any time.</p>`],
      ['fx-tools', 'Tools', 'Forwards, swaps, options, cross hedges', T`
<deal swap>
<viz roll>
<viz mtm>
<table class="t"><tr><th></th><th>Forward premium (home rate higher)</th><th>Forward discount (foreign rate higher)</th></tr>
<tr><td>Selling the foreign currency forward</td><td>positive roll yield: hedging is cheaper</td><td>negative roll yield: hedging is dearer</td></tr></table>
<p><b>Static or dynamic hedge?</b> The value of the asset changes, so the ratio slips. A dynamic hedge corrects regularly: more cost, less risk. Forwards are preferred to futures: any amount, date and currency, no daily margin, deeper market.</p>
<viz hedge>
<table class="t"><tr><th>Several currencies</th><th>Essence</th></tr>
<tr><td>Cross hedge (proxy)</td><td>hedging with a similar, but cheaper or more liquid currency; correlation may break</td></tr>
<tr><td>Macro hedge</td><td>hedging the whole portfolio against one type of risk (e.g. with a basket of currencies, gold, volatility)</td></tr>
<tr><td>Minimum-variance ratio</td><td>slope of a regression, minimises the volatility of the difference</td></tr></table>
<p><b>Exotic options:</b> knock-in (comes alive at a barrier), knock-out (dies at a barrier), binary (fixed payment). Cheaper or simpler payoffs, with sudden jumps in value.</p>`],
      ['fx-prac', 'In practice', 'How is it done in practice? A monthly currency overlay', T`
<ol class="steps">
<li><b>Data</b><span class="who">custodian</span><p>End-of-month exposure by currency: 420 million dollars, 95 million yen worth, 60 million pounds.</p></li>
<li><b>Target</b><p>Neutral ratio 50%, permitted 30–70%.</p></li>
<li><b>View</b><span class="who">overlay team</span><p>Yen undervalued: 35%. Dollar: high carry, neutral.</p></li>
<li><b>Calculation</b><p>Difference between the needed and existing forwards.</p></li>
<li><b>Trading</b><p>Offers from at least three banks; mismatched swap: old amount bought spot, new amount sold forward.</p></li>
<li><b>Cash flow</b><p>Loss of 3.1 million on expired forwards: from the liquidity reserve.</p></li>
<li><b>Control</b><span class="who">risk manager</span><p>Counterparty limits, collateral, ratio.</p></li>
<li><b>Attribution</b><p>Roll yield, result of deviation from 50%, cost.</p></li>
</ol>`],
    ],
    deals: {
      swap: { w: 740, h: 250, aria: 'Extending a hedge with a mismatched FX swap', nodes: { I: { x: 110, y: 125, label: 'Investor', sub: 'euro base', kind: 'me', w: 130 }, A: { x: 610, y: 55, label: 'Old forward', sub: 'expires today', kind: 'mkt', w: 160 }, B: { x: 610, y: 190, label: 'Bank', sub: 'FX swap', kind: 'bank', w: 160 } }, edges: [{ from: 'I', to: 'A', label: 'delivers 10 million', color: 'c1' }, { from: 'B', to: 'I', label: 'near leg: 10 million spot', color: 'c3', lane: 1 }, { from: 'I', to: 'B', label: 'far leg: 11 million sold', color: 'c2', lane: 1 }], caption: 'The foreign shares have grown from 10 to 11 million, so the new forward is larger. The gain or loss on the old one is settled in cash now.' },
    },
    viz: { ret: vizRet, risk: vizRisk, strat: SPEC, spec: vizSpec, carry: vizCarry, act: vizAct, roll: vizRoll, mtm: vizMtm, hedge: vizHedge },
    qa: [
      ['What factors move the strategic decision towards a full hedge?', 'Short horizon, high liquidity and income needs, low risk tolerance, large weight of foreign bonds, positive correlation between asset and currency, low hedging cost, and that the client does not regret missed currency gains. With a long horizon, wide diversification and high costs, less hedging is reasonable.', ['horizon, liquidity', 'bonds, correlation', 'cost, regret']],
      ['Explain roll yield and its connection with interest rates.', 'It is the gain or loss as the forward rate converges to spot if spot does not change. A currency with interest higher than ours trades at a forward discount, so whoever sells it forward loses this difference; with lower interest they gain it. So roll yield is the known cost or income of hedging, to be compared with the expected change of spot.', ['forward converges to spot', 'interest differential', 'compare with expected change']],
      ['Why does the carry trade work, and when does it fail?', 'It builds on the fact that high-interest currencies usually fall less than uncovered interest parity suggests. So interest differential is earned in calm periods. In a crisis many close the position at once, the investment currency falls sharply, and the loss of weeks may exceed the gain of years: negative skewness.', ['violation of uncovered parity', 'calm markets', 'rare, large loss']],
      ['How can the cost of a protective put on a currency be reduced?', 'By buying an out-of-the-money put, by selling a put with a still lower strike (put spread), or by selling a call (collar); both together make a seagull. Each reduces cost by giving up protection or upside. Exotic options and a partial hedge also reduce cost.', ['lower strike', 'sold put or call', 'what is given up']],
      ['How does the minimum-variance hedge ratio depend on correlation?', 'If the foreign asset and the currency rise together, the currency also carries part of the asset risk, so selling more than the exposure reduces volatility. With negative correlation the currency offsets the asset, so a ratio below one is enough. The ratio comes from a regression on past data, so it is only an estimate.', ['positive: above one', 'negative: below one', 'estimate']],
    ],
    probs: [
      ['Calculate the return at home (4 points)', 'Swiss investor. British shares: +8% in pounds; the franc per pound rate from 1.15 to 1.11. American bonds: +3%; the dollar per franc rate from 1.10 to 1.06. Weights 70/30. Portfolio return?', [
        ['Pound', T`$$1.11/1.15 - 1 = -3.48\%,\quad 1.08\cdot 0.9652 - 1 = 4.24\%$$`],
        ['Dollar (turned round)', T`$$\frac{1/1.06}{1/1.10} - 1 = 3.77\%$$`],
        ['Bonds', T`$$1.03\cdot 1.0377 - 1 = 6.89\%$$`],
        ['Portfolio', T`$$0.7\cdot 4.24 + 0.3\cdot 6.89 = 5.04\%$$`]]],
      ['Value of a forward (5 points)', 'Sold: 5 million dollars at 0.9200 euros, six months. Two months later: spot 0.9050/0.9054, four-month points −28/−25. Euro interest 3%. Closing value?', [
        ['Side', 'The dollar must be bought: ask.'],
        ['Forward', T`$$0.9054 - 0.0025 = 0.9029$$`],
        ['Gain at expiry', T`$$(0.9200 - 0.9029)\cdot 5\,000\,000 = 85\,500$$`],
        ['Today', T`$$\frac{85\,500}{1 + 0.03\cdot 4/12} = 84\,653$$`]]],
      ['Hedge or not? Justify (4 points)', 'Euro investor, one-year horizon. Interest: euro 2.5%, rand 8.5%, franc 0.5%. Expected spot changes: rand −4%, franc +1%. Which one should be hedged?', [
        ['Rand', T`$$\frac{1.025}{1.085} - 1 = -5.53\%\ \lt\ -4\%$$ Leave unhedged.`],
        ['Franc', T`$$\frac{1.025}{1.005} - 1 = +1.99\%\ \gt\ +1\%$$ Hedge.`],
        ['Remark', 'The decision is based on expected value; the risk of the rand must be allowed, too.']]],
      ['Minimum-variance ratio (3 points)', 'Volatility of the asset 15%, of the currency 10%, correlation −0.4. Ratio? Unhedged volatility?', [
        ['Ratio', T`$$1 - 0.4\cdot 15/10 = 0.40$$`],
        ['Unhedged', T`$$\sqrt{0.15^2 + 0.10^2 - 2\cdot 0.4\cdot 0.15\cdot 0.10} = 14.3\%$$`]]],
      ['Recommend a hedge (4 points)', 'A client holds yen, expects a small fall, thinks a rise above 5% is improbable, and wants a very low initial cost. What do you suggest, and what is the remaining risk?', [
        ['Tool', 'Collar: buying an out-of-the-money put and selling a call with a strike about 5% higher.'],
        ['Why?', 'The premium of the call finances the put, and only an improbable part of the upside is lost.'],
        ['Remaining', 'Loss until the strike of the put; if the yen leaps, opportunity cost.']]],
    ],
    vignette: '<p><b>Case.</b> Corentin Delacroix-Mbeki manages the 400 million euro fund of a foundation. The foundation spends 5% every year, its board meets quarterly, and is “very unhappy” with currency losses. Foreign assets: dollar shares worth 90 million, dollar bonds 60 million, Brazilian bonds 20 million, Norwegian shares 15 million.</p><p>Annual interest rates: euro 2%, dollar 4.5%, Brazilian real 11%, Norwegian krone 4%. Correlation of dollar bonds with the dollar: +0.5; volatility of the bonds 5%, of the dollar 8%.</p><p>A dollar forward sold earlier (30 million at 0.9400 euro per dollar) expires in three months; the three-month ask is now 0.9150. The assistant suggests hedging the krone with Swedish krona, which is cheaper to trade, and financing puts on the dollar by selling calls.</p>',
    mcq: [
      ['The foundation’s circumstances suggest:', ['a high strategic hedge ratio', 'no hedging', 'only active positions'], 0, 'Spending, frequent control, aversion to losses.'],
      ['One-year roll yield of selling dollars forward:', ['−2.39%', '+2.39%', '−2.50% exactly'], 0, '1.02/1.045 − 1.'],
      ['Selling the real forward for a year costs about:', ['8.1%', '9.0%', '2.0%'], 0, '1.02/1.11 − 1.'],
      ['The real should be left unhedged, if in expectation it falls:', ['by 5%', 'by 12%', 'by 10%'], 0, 'By less than 8.1%.'],
      ['Minimum-variance hedge ratio of the dollar bonds:', ['1.31', '0.69', '1.80'], 0, '1 + 0.5·5/8.'],
      ['Gain of the old forward if closed, at expiry:', ['750,000 euros', '−750,000 euros', '25,000 euros'], 0, '(0.94 − 0.915)·30 million.'],
      ['Hedging the Norwegian krone with Swedish krona is a:', ['cross hedge', 'macro hedge', 'carry trade'], 0, 'A cross hedge uses a different but closely related currency. A macro hedge would refer to the entire portfolio.'],
      ['Its main danger:', ['the correlation of the two currencies may break', 'it cannot be extended', 'it needs an option premium'], 0, 'Normally both move similarly. If they separate, for example with a fall in the oil price, the hedge loses while the exposure also loses.'],
      ['Dollar puts financed by sold calls:', ['form a collar', 'form a seagull', 'form a strangle'], 0, 'Long put and short call on an existing position form a collar. A seagull needs a third option.'],
      ['Compared to the put alone, this:', ['reduces cost and upside', 'increases protection', 'increases cost'], 0, 'The premium of the sold calls pays for the puts, in return gains above the exercise price are given up. The protection remains the same.'],
      ['If the dollar shares rise by 12% after hedging, a static hedge will be:', ['too small', 'too large', 'exact'], 0, 'The exposure has grown by 12%, the forward has not. The part added is unhedged until it is adjusted.'],
      ['Dollar +6%, dollar shares −4%. Return in euros:', ['1.76%', '2.00%', '10.24%'], 0, '0.96 · 1.06 − 1.'],
    ],
    sum: {
      formulas: [['home return', T`$(1+R_{FC})(1+R_{FX}) - 1$`, ''], ['risk', T`$\sigma_{FC}^2 + \sigma_{FX}^2 + 2\rho\,\sigma_{FC}\,\sigma_{FX}$`, 'variance'], ['risk-free asset', T`$\sigma_{FX}(1 + R_{FC})$`, ''], ['roll yield', T`$\frac{F_0 - S_0}{S_0}$`, 'for the seller'], ['forward', T`$S_0\cdot\frac{1 + r_d}{1 + r_f}$`, 'home per foreign'], ['min. variance', T`$1 + \rho\frac{\sigma_{FC}}{\sigma_{FX}}$`, 'hedge ratio']],
      mistakes: [['+25% for one = −25% for the other.', 'Turn the quote round first.'], ['The forward rate is a forecast.', 'It only contains the interest differential.'], ['A zero-cost hedge is free.', 'Upside or protection is the price.'], ['Hedging always costs.', 'With positive roll yield it earns.']],
      terms: [['strangle', 'out-of-the-money call and put together'], ['seagull', 'put spread + sold call'], ['proxy hedge', 'hedge with a similar currency'], ['non-deliverable forward', 'settled by the difference, usually in dollars'], ['mark-to-market', 'present value of closing the position'], ['risk reversal', 'long call + short put']],
      goals: [['Effect on return and risk', '<a href="#fx-ret">Part 1</a>, T5, P1, P4'], ['Strategic choices, programme', '<a href="#fx-strat">Part 2</a>, T1'], ['Active strategies', '<a href="#fx-tact">Part 3</a>, T3'], ['Forwards, options, cross hedge, emerging markets', '<a href="#fx-tools">Part 4</a>, T2, T4, P2–P3, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3der/swaps">Swaps, Forwards, and Futures Strategies</a>. Next: <a href="#/cfa3eth/apply">Application of the Code and Standards: Level III</a>.',
    },
    defs: { D: ['Return in home currency', ''], A: ['Return of the asset in its own currency', ''], X: ['Change of the foreign currency', 'From quotes with home per one foreign.'], s: ['Volatility', 'FC: asset, FX: currency.'], r: ['Correlation of asset and currency', ''], h: ['Minimum-variance hedge ratio', ''], F: ['Forward rate', ''], S: ['Spot rate', ''], i: ['Interest', 'd: home, f: foreign.'] },
    symbols: [['R_{DC}', 'D'], ['R_{FC}', 'A'], ['R_{FX}', 'X'], [T`\sigma`, 's'], [T`\sigma_{FC}`, 's'], [T`\sigma_{FX}`, 's'], [T`\sigma_{FC}^2`, 's'], [T`\sigma_{FX}^2`, 's'], [T`\rho`, 'r'], ['h^*', 'h'], ['F_0', 'F'], ['S_0', 'S'], ['r_d', 'i'], ['r_f', 'i']],
    terms: [['Covered interest parity', 'The forward rate follows from spot and the two interest rates.'], ['Uncovered interest parity', 'The high-interest currency would fall by the interest differential.'], ['delta-neutral', 'Value does not depend on small moves of the price.'], ['support level', 'Price at which buyers are expected.'], ['risk premium', 'Extra return for risk.'], ['custodian', 'Keeps the assets.'], ['contagion', 'Crisis spreading from one country to another.']],
  });
})();
