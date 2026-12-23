/* CFA Level I · Alternative Investments · Reading 81: Hedge Funds
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, rng, normal, button, hist, mean, sdev } = KT.tools;

  function vizLS(root) {
    const f = frame(root, 'Long and short: what is left of the market?', 'Own money: 100. We buy good shares, and sell bad ones short. Both have a beta of 1.');
    const l = slider(f.ctr, { label: 'Long position', min: 0, max: 200, step: 10, value: 130, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Short position', min: 0, max: 200, step: 10, value: 70, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Outperformance of our longs', min: -0.1, max: 0.1, step: 0.01, value: 0.04, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Underperformance of our shorts', min: -0.1, max: 0.1, step: 0.01, value: 0.03, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Market return', min: -0.3, max: 0.3, step: 0.01, value: -0.1, format: p0 }, upd);
    function upd() {
      const R = x => (l.value * (x + a.value) - s.value * (x - b.value)) / 100, X = [-0.3, 0.3], net = l.value - s.value, gross = l.value + s.value, all = [...X.map(R), -0.3, 0.3], str = net > 90 ? 'like an ordinary share fund' : net > 5 ? 'net long' : net >= -5 ? 'market neutral' : 'short bias';
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.3, 0.3], label: 'Market return', format: p0 }, y: { domain: [Math.min(...all) * 1.08, Math.max(...all) * 1.08], label: 'Return of the fund', format: p0 }, legend: [{ label: 'fund', color: C1 }, { label: 'market', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, x]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, R(x)]), color: C1, width: 3 }, { type: 'points', data: [[m.value, R(m.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Return: <b>${p1(R(m.value))}</b></span><span>Net exposure: <b>${net}%</b></span><span>Gross: <b>${gross}%</b></span><span>Type: <b>${str}</b></span>`;
      explain(f.calc, [
        ['Long side:', T`${l.value}\cdot(${P(m.value, 0)} + ${PP(a.value, 0)}) = ${F(l.value * (m.value + a.value))}`],
        ['Short side: we gain if the price falls.', T`-${s.value}\cdot(${P(m.value, 0)} - ${PP(b.value, 0)}) = ${F(-s.value * (m.value - b.value))}`],
        ['Beta of the fund, that is its net exposure:', T`\frac{${l.value} - ${s.value}}{100} = ${F(net / 100)}`],
        ['The rest is selection, independent of the market:', T`\frac{${l.value}\cdot ${PP(a.value, 0)} + ${s.value}\cdot ${PP(b.value, 0)}}{100} = ${P((l.value * a.value + s.value * b.value) / 100, 1)}`],
      ]);
    }
    upd();
  }

  function vizMerger(root) {
    const f = frame(root, 'Merger arbitrage', 'Offer: one share of the target for a fixed number of shares of the acquirer (now 50). The target now costs less than the offer. We buy the target, and sell the acquirer short.');
    const q = slider(f.ctr, { label: 'Exchange ratio', min: 0.5, max: 1.2, step: 0.05, value: 0.8, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Price of the target now', min: 25, max: 58, step: 0.5, value: 37.5, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Probability that the deal closes', min: 0.5, max: 1, step: 0.01, value: 0.92, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Price of the target if it fails', min: 15, max: 50, step: 1, value: 28, format: n0 }, upd);
    function upd() {
      const off = q.value * 50, g = off - p.value, L = l.value - p.value, E = w.value * g + (1 - w.value) * L, k = 75 / Math.max(Math.abs(g), Math.abs(L), Math.abs(E), 1), be = g > 0 && L < 0 ? -L / (g - L) : NaN;
      f.plot.innerHTML = bars([{ label: 'If it closes', w: Math.abs(g) * k, color: g >= 0 ? C3 : C2, text: n2(g) }, { label: 'If it fails', w: Math.abs(L) * k, color: L >= 0 ? C3 : C2, text: n2(L) }, { label: 'Expected', w: Math.abs(E) * k, color: E >= 0 ? C1 : C2, text: n2(E) }]);
      f.out.innerHTML = `<span>Expected return: <b>${p1(E / p.value)}</b></span><span>Break-even probability: <b>${isFinite(be) ? p0(be) : 'n/a'}</b></span>`;
      explain(f.calc, [
        ['Value of the offer:', T`${F(q.value)}\cdot 50 = ${F(off)}`],
        ['If it closes, we deliver the shares received to close the short position. The spread is our profit, whatever the share price is by then:', T`${F(off)} - ${F(p.value)} = ${F(g)}`],
        ['If it fails (and the price of the acquirer does not change):', T`${l.value} - ${F(p.value)} = ${F(L)}`],
        ['Expected profit:', T`${P(w.value, 0)}\cdot ${F(g)} + ${P(1 - w.value, 0)}\cdot(${F(L)}) = ${F(E)}`],
        ['Often a little, rarely a lot of loss. In spite of its name it is not riskless arbitrage.', null],
      ]);
    }
    upd();
  }

  function vizBias(root) {
    const f = frame(root, 'Survivorship bias in an index', '200 funds, 8 years. Those that lose too much close down. What does the database show at the end?');
    const mu = slider(f.ctr, { label: 'True average return', min: -0.02, max: 0.12, step: 0.01, value: 0.05, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of a fund', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Closes after this fall from the peak', min: 0.1, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const R = rng(11), S = [], D = [];
      for (let i = 0; i < 200; i++) { let v = 1, m = 1, sum = 0, n = 0, dead = false; for (let t = 0; t < 8; t++) { const r = mu.value + s.value * normal(R); v *= Math.max(0.05, 1 + r); sum += r; n++; m = Math.max(m, v); if (v < m * (1 - c.value)) { dead = true; break; } } (dead ? D : S).push([sum, n]); }
      const av = A => { const n = A.reduce((a, x) => a + x[1], 0); return n ? A.reduce((a, x) => a + x[0], 0) / n : 0; }, a = av(S), b = av(D), all = av([...S, ...D]), k = 75 / Math.max(Math.abs(a), Math.abs(b), Math.abs(all), 0.02);
      f.plot.innerHTML = bars([{ label: 'Survivors only', w: Math.abs(a) * k, color: a >= 0 ? C3 : C2, text: p1(a) }, { label: 'Closed funds', w: Math.abs(b) * k, color: b >= 0 ? C3 : C2, text: D.length ? p1(b) : 'none' }, { label: 'All funds', w: Math.abs(all) * k, color: C1, text: p1(all) }]);
      f.out.innerHTML = `<span>Survived: <b>${S.length}</b> of 200</span><span>Bias: <b>${p1(a - all)}</b> a year</span>`;
      explain(f.calc, [
        ['What the index shows, if it contains only the survivors:', T`${P(a, 1)}`],
        ['What an investor choosing at random really got on average:', T`${P(all, 1)}`],
        ['Difference:', T`${P(a, 1)} - ${PP(all, 1)} = ${P(a - all, 1)}`],
        ['The index lies upwards, although each figure in it is true.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1alt/hedge',
    kicker: 'CFA Level I · Alternative Investments · Reading 81',
    title: 'Hedge Funds',
    lead: 'A traditional share fund is good if it falls 18% in a year when the market falls 20%. A hedge fund has no such excuse: it promises a profit in all weathers. It buys and sells short, borrows, uses derivatives, and there is hardly any rule on what it may do. In return it charges a lot, tells little, and does not give your money back at any time.',
    story: [
      ['ah-what', '<path d="M12 54 H108" stroke="currentColor" stroke-width="2.5"/><path d="M34 50 V22 M26 30 L34 20 L42 30" stroke="var(--hero-accent)" stroke-width="5" fill="none"/><path d="M84 14 V42 M76 34 L84 44 L92 34" stroke="currentColor" stroke-width="5" fill="none"/>', 'What is it?', 'Long, short, leverage'],
      ['ah-str', '<circle cx="34" cy="20" r="9" fill="var(--hero-accent)"/><circle cx="86" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="34" cy="46" r="9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="46" r="9" fill="currentColor"/>', 'Strategies', 'Four families'],
      ['ah-form', '<path d="M30 14 H48 V28 H30 Z M72 14 H90 V28 H72 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M39 28 L54 40 M81 28 L66 40" stroke="currentColor" stroke-width="3"/><rect x="46" y="40" width="28" height="16" fill="var(--hero-accent)"/>', 'Forms', 'Master-feeder, SMA'],
      ['ah-risk', '<path d="M16 54 V42 H34 V54 M40 54 V30 H58 V54 M64 54 V18 H82 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M64 18 H82 V28 H64 Z" fill="var(--hero-accent)"/>', 'Return', 'Beta, strategy, alpha'],
    ],
    secs: [
      ['ah-theory', 'Theory', 'Theory: freedom as a strategy', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hedge fund</b><p>Private pooled fund with a free hand, for wealthy or professional investors.</p></div>
<div><b>Short position</b><p>We borrow and sell a security: we profit if the price falls.</p></div>
<div><b>Net exposure</b><p>Long minus short, as a share of own capital.</p></div>
<div><b>Gross exposure</b><p>Long plus short: how large are the positions altogether?</p></div>
<div><b>Alpha</b><p>Return due to the skill of the manager.</p></div>
<div><b>Prime broker</b><p>Bank that lends money and securities to the fund.</p></div>
<div><b>Master-feeder</b><p>Several funds collecting money, one fund investing it.</p></div>
<div><b>Fund of funds</b><p>A fund investing in hedge funds.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>On 28 October 2008 <b>Volkswagen</b> became the most valuable company in the world for some hours. Many hedge funds had sold its shares short, thinking them overpriced. Then Porsche announced that together with its options it controlled 74% of the shares. Since another 20% belonged to the state of Lower Saxony, there were not enough shares left in the market for short sellers to buy back. The price rose fivefold in two days. The logic of the funds was right: later the share really fell a lot. Only by then they had lost billions. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separate selection from the market</h3>
<p>Whoever buys a good share buys the market along with it. If beside it they sell a bad share short, the effect of the market falls out, and only the <b>difference</b> between the two remains. This difference is usually small, therefore leverage is added. The return comes from the inefficiency and the movement of prices, not from general growth.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Prices return to where they should be.</b> Eventually perhaps. But the fund has to survive until then.</p>
<p><b>2. There is always credit.</b> In a crisis the prime broker asks for more collateral just when everyone would like to sell.</p>
<p><b>3. The market is liquid enough.</b> If many funds hold the same position, they cannot all get out at once.</p>
<p><b>4. The past shows the truth.</b> The database is filled voluntarily, so it is distorted upwards.</p>
</div>`],
      ['ah-what', 'What is it?', 'Features and comparison', T`
<table class="t"><tr><th></th><th>Hedge fund</th><th>Traditional fund, ETF, REIT</th><th>Private equity</th></tr>
<tr><td>Regulation</td><td>light</td><td>strict</td><td>light</td></tr>
<tr><td>Tools</td><td>long, short, leverage, derivatives</td><td>mostly long</td><td>control over the company</td></tr>
<tr><td>Assets</td><td>mostly liquid</td><td>liquid</td><td>illiquid</td></tr>
<tr><td>Horizon</td><td>short, medium</td><td>any</td><td>5–10 years</td></tr>
<tr><td>Redemption</td><td>periodic, after the lockup, with notice</td><td>daily</td><td>none</td></tr>
<tr><td>Fees</td><td>management + performance, high-water mark</td><td>low, mostly management only</td><td>management + carried interest</td></tr>
<tr><td>Yardstick</td><td>total or risk-adjusted return</td><td>benchmark index</td><td>IRR, MOIC</td></tr></table>
<viz ls>
<div class="box warn"><p><b>Redemption spiral.</b> A bad year, many investors want to leave. The fund has to sell, at a cost, at bad prices. This makes the result of those remaining even worse, so they leave too. This is why there is a <b>lockup, notice period and gate</b>. A soft lockup allows leaving early, for a fee. A gate only limits redemptions, it does not suspend them entirely.</p></div>
<p>Transparency is low: the fund does not reveal its strategy, so that it cannot be copied. This is understandable, but makes it difficult to verify the value of positions.</p>`],
      ['ah-str', 'Strategies', 'Four families of strategies', T`
<h3>1. Equity hedge</h3>
<table class="t"><tr><th>Strategy</th><th>What does it do?</th><th>Net exposure</th></tr>
<tr><td>Fundamental long/short</td><td>buys undervalued shares, sells overvalued ones or an index short</td><td>mostly long</td></tr>
<tr><td>Fundamental growth</td><td>buys fast growers, sells those without growth</td><td>long</td></tr>
<tr><td>Fundamental value</td><td>buys cheap, sells expensive ones on the basis of analysis</td><td>varies</td></tr>
<tr><td>Market neutral</td><td>long and short in about equal amounts, often with leverage</td><td>about zero</td></tr>
<tr><td>Short bias</td><td>looks for bad companies and accounting tricks</td><td>short</td></tr></table>
<h3>2. Event-driven</h3>
<table class="t"><tr><th>Strategy</th><th>What does it do?</th></tr>
<tr><td>Merger arbitrage</td><td>buys the target, sells the acquirer short</td></tr>
<tr><td>Distressed, restructuring</td><td>buys the securities of troubled companies, if a rescue is likely</td></tr>
<tr><td>Activist</td><td>buys a stake, and presses the management to make changes</td></tr>
<tr><td>Special situations</td><td>spin-offs, buybacks, sale of divisions</td></tr></table>
<deal merger>
<viz merger>
<h3>3. Relative value</h3>
<table class="t"><tr><th>Strategy</th><th>What does it do?</th></tr>
<tr><td>Convertible arbitrage</td><td>mispricing between convertible bonds and the shares and options of the same company</td></tr>
<tr><td>Specific fixed income</td><td>ABS, MBS, high yield: differences of price and quality</td></tr>
<tr><td>General fixed income</td><td>differences between bonds of various issuers and types</td></tr>
<tr><td>Multistrategy</td><td>across several asset classes and markets</td></tr></table>
<h3>4. Opportunistic</h3>
<table class="t"><tr><th>Strategy</th><th>What does it do?</th></tr>
<tr><td>Macro</td><td>bets on economic trends and events in shares, bonds, currencies, commodities; likes volatility</td></tr>
<tr><td>Managed futures (CTA)</td><td>futures of commodities, and possibly of financial assets</td></tr></table>`],
      ['ah-form', 'Forms', 'Legal forms and vehicles', T`
<deal master>
<div class="compare">
<div><b>Commingled fund</b><p>Money of many investors together, often in a master-feeder structure. Tax efficient, economies of scale, investors from all over the world. The manager usually has own money in it.</p></div>
<div><b>Separately managed account (SMA)</b><p>For a single large investor, tailored, with lower fees. But the manager has no money of their own in it, it requires more supervision, and often gets only the most liquid trades.</p></div>
</div>
<p>Legally mostly limited partnerships or companies, in principle for an unlimited time, though many close after some years. Terms are in the partnership agreement and the private placement memorandum.</p>
<h3>Fees nowadays</h3>
<p>The classic “2 and 20” is under pressure. Some newer funds charge <b>1% and 30%</b>, but the 30% applies only to the return <b>above a benchmark</b>, so to true outperformance.</p>
<h3>Fund of funds</h3>
<table class="t"><tr><th>For</th><th>Against</th></tr>
<tr><td>several strategies at once</td><td>second layer of fees, traditionally 1% + 10%</td></tr>
<tr><td>expert selection of managers</td><td>so the net return may fall considerably</td></tr>
<tr><td>accessible with less money, better liquidity</td><td></td></tr></table>`],
      ['ah-risk', 'Return', 'Sources of return and distorted indexes', T`
<div class="compare">
<div><b>1. Market beta</b><p>What an index fund would have brought too. For this 2 and 20 is expensive.</p></div>
<div><b>2. Strategy beta</b><p>Return of the chosen area, for example high-yield bonds.</p></div>
<div><b>3. Alpha</b><p>Added by the manager through selection. This is worth paying for.</p></div>
</div>
<p>Leverage magnifies the last two, fees reduce the total.</p>
<viz bias>
<table class="t"><tr><th>Bias</th><th>Reason</th></tr>
<tr><td><b>Survivorship</b></td><td>failed funds, or those that did not reach a minimum age or size, are not in the index</td></tr>
<tr><td><b>Selection</b></td><td>index providers classify and admit funds by different criteria</td></tr>
<tr><td><b>Backfill</b></td><td>when a fund is admitted, its (good) past is also included</td></tr></table>
<p>As a group hedge funds improve the diversification of a traditional portfolio. Their link with shares is closer than with bonds, and their performance depends strongly on the period examined.</p>`],
      ['ah-prac', 'In practice', 'How is it done in practice? Choosing a hedge fund', T`
<p>A university foundation (300 million) would like to put 5% into a hedge fund. The candidate: “Merlin Market Neutral”.</p>
<ol class="steps">
<li><b>Presentation</b><span class="who">manager</span><p>9% a year in the last six years, with a volatility of 6%.</p></li>
<li><b>Where does the return come from?</b><span class="who">analyst</span><p>Regression against the index: beta 0.35. A truly market-neutral fund would have about 0. From the 9%, 2.5 comes from the market.</p></li>
<li><b>Full past</b><p>It turns out that the same manager had another fund, which closed in 2019 with a loss of 30%. It is not in the presentation. Survivorship bias.</p></li>
<li><b>Operational checks</b><p>Independent administrator and custodian: yes. Auditor: well known. Valuation: 95% level 1.</p></li>
<li><b>Terms</b><p>1.5% and 20%, high-water mark, one-year soft lockup with a 3% fee, quarterly redemption with 60 days’ notice, 25% gate.</p></li>
<li><b>Worst case</b><p>If everyone wants to leave, because of the gate it takes at least a year to get back the money. The foundation can bear this.</p></li>
<li><b>Decision</b><p>Only 2% instead of 5%, and conditional on lowering the net exposure below 10%.</p></li>
</ol>`],
    ],
    deals: {
      merger: { w: 720, h: 165, aria: 'Merger arbitrage', nodes: { T: { x: 105, y: 60, label: 'Target', sub: 'below the offer price', kind: 'mkt', w: 160 }, F: { x: 360, y: 60, label: 'Hedge fund', sub: 'earns the spread', kind: 'me', w: 140 }, A: { x: 615, y: 60, label: 'Acquirer', sub: 'often falls', kind: 'bank', w: 150 } }, edges: [{ from: 'F', to: 'T', label: 'buys', color: 'c3' }, { from: 'F', to: 'A', label: 'sells short', color: 'c2' }], caption: 'When the deal closes, target shares turn into acquirer shares, and with these the short position is closed.' },
      master: { w: 720, h: 290, aria: 'Master-feeder structure', nodes: { A: { x: 130, y: 45, label: 'Domestic investors', sub: 'taxed at home', kind: 'mkt', w: 160 }, B: { x: 590, y: 45, label: 'Foreign investors', sub: 'also tax-exempt ones', kind: 'mkt', w: 170 }, C: { x: 130, y: 145, label: 'Onshore feeder', sub: '', kind: 'bank', w: 150 }, D: { x: 590, y: 145, label: 'Offshore feeder', sub: 'tax haven', kind: 'bank', w: 150 }, M: { x: 360, y: 225, label: 'Master fund', sub: 'invests', kind: 'me', w: 140 } }, edges: [{ from: 'A', to: 'C', color: 'c1' }, { from: 'B', to: 'D', color: 'c1' }, { from: 'C', to: 'M', label: 'capital', color: 'c1' }, { from: 'D', to: 'M', label: 'capital', color: 'c1' }], caption: 'Two entrances for different investors, one shared portfolio inside. The positions have to be managed only once.' },
    },
    viz: { ls: vizLS, merger: vizMerger, bias: vizBias },
    qa: [
      ['How do hedge funds differ from traditional funds?', 'Hedge funds are private, available only to qualified investors, and lightly regulated. They may take long and short positions, use leverage and derivatives, and choose from a wide range of assets. They charge management and performance fees, limit redemptions by lockups, notice periods and gates, and are less transparent. They aim at a positive total or risk-adjusted return, not at following a benchmark.', ['private, light regulation', 'short, leverage, derivatives', 'higher fees', 'low liquidity, transparency']],
      ['Describe the four groups of hedge fund strategies.', 'Equity hedge funds take long and short positions in shares, for example long/short, market neutral or short bias. Event-driven funds exploit corporate events such as mergers, restructurings and activist campaigns. Relative value funds buy and sell related securities that seem mispriced, such as convertible bonds and shares. Opportunistic funds bet on macroeconomic trends or trade futures.', ['equity hedge', 'event-driven', 'relative value', 'opportunistic']],
      ['Why is merger arbitrage not riskless?', 'The fund buys the target and sells the acquirer short, and earns the spread if the merger is completed on the announced terms. But the deal may fail because of regulators, financing or shareholders, or its terms may change. Then the price of the target falls back, and the loss is usually many times the possible gain. The return resembles selling insurance: many small gains, rare large losses.', ['long target, short acquirer', 'deal may fail', 'terms may change', 'asymmetric payoff']],
      ['Compare a commingled fund, a separately managed account and a fund of funds.', 'In a commingled fund the money of many investors is managed together, often in a master-feeder structure, with economies of scale. A separately managed account serves one large investor with a tailored portfolio and lower fees, but the manager has no own money in it, and it needs more oversight. A fund of funds invests in several hedge funds, so it gives diversification, expertise, and access with less money, but charges a second layer of fees.', ['pooled, master-feeder', 'tailored, alignment problem', 'diversification', 'double fees']],
      ['What are the three sources of hedge fund return, and why does the distinction matter?', 'Market beta is the return of the general market, available cheaply through index funds. Strategy beta is the return of the sector in which the fund operates. Alpha is the value added by the manager through security selection. High fees are justified only by alpha, and perhaps by hard-to-reach strategy beta. So before investing we have to find out what the return is made of.', ['market beta', 'strategy beta', 'alpha', 'fees justified by alpha']],
      ['Which biases distort hedge fund indexes?', 'Reporting is voluntary, so poor performers tend to stay silent. Survivorship bias: funds that failed or did not reach a minimum age or size are missing. Selection bias: providers use different criteria for classification and admission. Backfill bias: when a fund is added, its earlier good results are included too. All tend to overstate returns, and understate risk.', ['voluntary reporting', 'survivorship', 'selection', 'backfill']],
    ],
    probs: [
      ['Long/short return', 'Own capital 50 million. Long 60, short 45 million. The market falls 8%. Our longs fall only 5%, our shorts fall 12%. How much are the return, the net and the gross exposure?', [
        ['Result', T`$$60\cdot(-5\%) + 45\cdot 12\% = -3.0 + 5.4 = 2.4$$`],
        ['Return', T`$$\frac{2.4}{50} = 4.8\%$$`],
        ['Net', T`$$\frac{60 - 45}{50} = 30\%$$`],
        ['Gross', T`$$\frac{60 + 45}{50} = 210\%$$`]]],
      ['Merger arbitrage', 'Offer: 0.6 acquirer shares for one target share. The acquirer costs 90, the target 51. If the deal fails, the target falls to 38. How much is the spread? From what probability of success is it worth it?', [
        ['Value of the offer', T`$$0.6\cdot 90 = 54$$`],
        ['Spread', T`$$54 - 51 = 3,\qquad \frac{3}{51} = 5.9\%$$`],
        ['Loss on failure', T`$$38 - 51 = -13$$`],
        ['Break-even', T`$$p\cdot 3 = (1 - p)\cdot 13\ \Rightarrow\ p = \frac{13}{16} = 81\%$$`]]],
      ['Sources of return', 'A fund brought 11%. Its beta against the market is 0.4, the market earned 12%, the risk-free rate is 3%. Its strategy sector brought another 2 percentage points. How much is the alpha?', [
        ['Market part', T`$$3\% + 0.4\cdot(12\% - 3\%) = 6.6\%$$`],
        ['Strategy part', T`$$2\%$$`],
        ['Alpha', T`$$11\% - 6.6\% - 2\% = 2.4\%$$`]]],
      ['Double fees', 'Hedge funds earn 10% gross on 100. They charge 2% on the beginning value and 20% of the gain (independently). The fund of funds charges 1% on the beginning value and 10% of the gain that reaches it. How much is left?', [
        ['After hedge fund fees', T`$$10 - 2 - 20\%\cdot 10 = 6$$`],
        ['After the fund of funds', T`$$6 - 1 - 10\%\cdot 6 = 4.4$$`],
        ['Share', 'From the 10 only 4.4 reaches the investor: more than half goes to fees.']]],
    ],
    mcq: [
      ['Hedge funds are generally available to:', ['everyone', 'qualified investors', 'banks only'], 1, 'Because of their risk and light regulation.'],
      ['Compared with private equity funds, hedge funds invest mostly in:', ['more liquid assets', 'unlisted companies', 'real estate'], 0, 'And their horizon is shorter.'],
      ['Long 100, short 100, own capital 50. Net and gross exposure:', ['0% and 400%', '0% and 200%', '200% and 400%'], 0, 'Net: 0/50. Gross: 200/50.'],
      ['Which strategy has the most negative market exposure?', ['Market neutral', 'Short bias', 'Fundamental growth'], 1, 'It sells mostly short.'],
      ['In merger arbitrage the fund usually:', ['buys the acquirer, shorts the target', 'buys the target, shorts the acquirer', 'buys both'], 1, 'It earns the spread.'],
      ['Convertible arbitrage belongs to:', ['relative value', 'event-driven', 'opportunistic'], 0, 'Two related securities.'],
      ['Macro funds usually prefer:', ['calm markets', 'volatility around large events', 'constant interest rates'], 1, 'Smoothing by central banks is bad for them.'],
      ['In a master-feeder structure the investments are made by:', ['the feeder funds', 'the master fund', 'the investors'], 1, 'Feeders only collect the money.'],
      ['A drawback of an SMA:', ['the manager has no own money in it', 'it cannot be tailored', 'its fees are higher'], 0, 'Interests are less aligned.'],
      ['Partial restriction of redemptions:', ['gate', 'high-water mark', 'hurdle'], 0, 'Not a complete suspension.'],
      ['The part of the return available cheaply from index funds:', ['alpha', 'strategy beta', 'market beta'], 2, 'It is not worth paying 2 and 20 for it.'],
      ['Adding the good past of a newly admitted fund to the index:', ['selection bias', 'backfill bias', 'survivorship bias'], 1, 'Raises past index returns.'],
    ],
    sum: {
      formulas: [
        ['net exposure', T`$\dfrac{L - S}{E}$`, 'long minus short'],
        ['gross exposure', T`$\dfrac{L + S}{E}$`, 'long plus short'],
        ['merger spread', T`$\text{offer} - \text{price of the target}$`, ''],
        ['break-even probability', T`$\dfrac{\text{loss}}{\text{gain} + \text{loss}}$`, ''],
        ['alpha', T`$r - [r_f + \beta(r_m - r_f)] - \text{strategy beta}$`, ''],
      ],
      mistakes: [['Thinking a hedge fund is always hedged.', 'Many have a net long position and leverage.'], ['Buying the acquirer in merger arbitrage.', 'The target is bought.'], ['Mixing up a gate and a lockup.', 'Lockup: at the beginning. Gate: a limit at any time.'], ['Taking hedge fund indexes at face value.', 'Three biases distort them upwards.']],
      terms: [['equity hedge', 'long and short in shares'], ['event-driven', 'corporate events'], ['relative value', 'mispricing of related securities'], ['macro', 'economic trends'], ['master-feeder', 'joint portfolio, several entrances'], ['SMA', 'separately managed account'], ['fund of funds', 'fund of hedge funds'], ['net exposure', 'long minus short']],
      goals: [['Investment features, contrast with others', '<a href="#ah-what">Part 1</a>, <a href="#ah-str">Part 2</a>, T1, T2, T3, P1, P2'], ['Forms and vehicles', '<a href="#ah-form">Part 3</a>, T4, P4'], ['Risk, return, diversification', '<a href="#ah-risk">Part 4</a>, T5, T6, P3']],
      note: '<b>Which year is your exam?</b> The Alternative Investments readings are the same in 2026 and 2027.',
    },
    defs: { L: ['Value of long positions', ''], S: ['Value of short positions', ''], E: ['Own capital of the fund', ''], b: ['Beta', 'How much the fund moves with the market.'], rf: ['Risk-free rate', ''], rm: ['Market return', ''] },
    symbols: [['r_f', 'rf'], ['r_m', 'rm'], ['\\beta', 'b'], [/(?<![A-Za-z\\])L(?![A-Za-z])/, 'L'], [/(?<![A-Za-z\\])S(?![A-Za-z])/, 'S'], [/(?<![A-Za-z\\])E(?![A-Za-z])/, 'E']],
    terms: [['lockup', 'Initial period without redemption.'], ['notice period', 'Time between the request and the payment.'], ['custodian', 'Institution that keeps the securities.'], ['administrator', 'Independent firm calculating the value of the fund.'], ['spin-offs', 'Separation of a division as an independent company.'], ['overvalued', 'Costs more than it is worth.'], ['private placement memorandum', 'Document describing a private offer.']],
  });
})();
