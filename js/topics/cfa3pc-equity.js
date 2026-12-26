/* CFA Level III · Portfolio Construction · Overview of Equity Portfolio Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizDiv(root) {
    const f = frame(root, 'Shares next to bonds: how much do they diversify?', 'Shares: return 7%, volatility 17%. Bonds: 3%, 6%.');
    const w = slider(f.ctr, { label: 'Share weight', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.6, max: 1, step: 0.05, value: 0, format: n2 }, upd);
    function upd() {
      const s = x => Math.sqrt((x * 0.17) ** 2 + ((1 - x) * 0.06) ** 2 + 2 * x * (1 - x) * r.value * 0.17 * 0.06), m = x => 0.03 + 0.04 * x, k = (0.0036 - r.value * 0.0102) / (0.0289 + 0.0036 - 2 * r.value * 0.0102), mv = Math.max(0, Math.min(1, k));
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 0.18], label: 'Volatility', format: p0 }, y: { domain: [0.025, 0.075], label: 'Expected return', format: p1 }, series: [{ type: 'line', data: linspace(0, 1, 100).map(x => [s(x), m(x)]), color: C1, width: 3 }, { type: 'points', data: [[0.06, 0.03], [0.17, 0.07]], color: MUTED, r: 5 }, { type: 'points', data: [[s(mv), m(mv)]], color: C3, r: 7 }, { type: 'points', data: [[s(w.value), m(w.value)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Portfolio: <b>${p1(m(w.value))}</b>, volatility <b>${p1(s(w.value))}</b></span><span>Lowest risk with <b>${p0(mv)}</b> shares</span>`;
      explain(f.calc, [
        ['Volatility of the mixture:', T`\sqrt{(${F(w.value, 2)}\cdot 17\%)^2 + (${F(1 - w.value, 2)}\cdot 6\%)^2 + 2\cdot ${F(w.value, 2)}\cdot ${F(1 - w.value, 2)}\cdot(${F(r.value, 2)})\cdot 17\%\cdot 6\%} = ${P(s(w.value), 1)}`],
        ['A few shares may even lower the risk of a bond portfolio. But correlation is not constant: when inflation is the danger, the two fall together.', null],
      ]);
    }
    upd();
  }

  function vizBox(root) {
    const f = frame(root, 'Size and style: into which box does the company belong?', 'Four indicators are scored against the market average, then averaged.');
    const c = slider(f.ctr, { label: 'Market value, billion', min: 0.2, max: 60, step: 0.2, value: 6, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'P/E (market: 18)', min: 5, max: 60, step: 1, value: 27, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'P/B (market: 3)', min: 0.4, max: 15, step: 0.1, value: 5, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Earnings growth (market: 7%)', min: -0.1, max: 0.5, step: 0.01, value: 0.16, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Dividend yield (market: 2.5%)', min: 0, max: 0.09, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const cl = x => Math.max(-2, Math.min(2, x)), S = [cl(Math.log(e.value / 18) / 0.45), cl(Math.log(b.value / 3) / 0.7), cl((g.value - 0.07) / 0.08), cl((0.025 - d.value) / 0.015)], s = S.reduce((x, y) => x + y, 0) / 4, st = s > 0.4 ? 2 : s < -0.4 ? 0 : 1, sz = c.value >= 10 ? 0 : c.value >= 2 ? 1 : 2, R = ['Large', 'Mid', 'Small'], K = ['Value', 'Blend', 'Growth'];
      f.plot.innerHTML = table(['', ...K], R.map((r, i) => [r, ...K.map((k, j) => i === sz && j === st ? `<b style="color:${C3}">● here</b>` : '·')]));
      f.out.innerHTML = `<span>Style score: <b>${n2(s)}</b></span><span>Box: <b>${R[sz]} ${K[st]}</b></span>`;
      explain(f.calc, [
        ['Scores from −2 (value) to +2 (growth): P/E, P/B, growth, dividend.', T`\frac{${S.map(x => F(x, 2)).join(' + ').replace(/\+ -/g, '- ')}}{4} = ${F(s, 2)}`],
        ['Below −0.4 value, above 0.4 growth, in between blend. Size limits here: 2 and 10 billion. Each index provider uses its own.', null],
        ['The company can move: after going public it is usually small and growing, decades later large and value.', null],
      ]);
    }
    upd();
  }

  const vizSeg = root => caseLab(root, 'Which segmentation, and what is its weakness?', '', [
    ['An investor wants exposure to the growth of robotics companies, whatever country they are in.', 2, '', 'By activity. Its advantage: industries can be analysed, and it gives a benchmark. Sector classifications differ from each other.', ['Size and style', 'Geography', 'Economic activity']],
    ['A pension fund in a small country wants to spread its shares beyond the home economy.', 1, '', 'By geography: developed, emerging, frontier markets.', ['Size and style', 'Geography', 'Economic activity']],
    ['A client needs regular income and low valuation.', 0, '', 'Large value companies.', ['Size and style', 'Geography', 'Economic activity']],
    ['The Swiss index is bought for the Swiss economy, but its largest companies sell 95% abroad. The weakness of which method is this?', 1, '', 'Listing is not the same as exposure. In addition there is currency risk.', ['Size and style', 'Geography', 'Economic activity']],
    ['Categories need to be updated often, because companies grow out of them.', 0, '', 'Migration between the boxes, and definitions differ by provider.', ['Size and style', 'Geography', 'Economic activity']],
    ['A conglomerate makes trains, gives loans and owns a television channel. Which method has trouble with it?', 2, '', 'It has to be put into one sector, by its largest revenue.', ['Size and style', 'Geography', 'Economic activity']],
  ], ['', '', '']);

  function vizNet(root) {
    const f = frame(root, 'What remains of the return? Income and costs', 'Fund of 100 million, 20 years.');
    const d = slider(f.ctr, { label: 'Dividends', min: 0, max: 0.05, step: 0.001, value: 0.022, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Price growth', min: -0.02, max: 0.1, step: 0.005, value: 0.045, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Part of the shares lent', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Lending fee', min: 0, max: 0.08, step: 0.001, value: 0.005, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Management and other fees', min: 0, max: 0.025, step: 0.001, value: 0.012, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Turnover a year', min: 0, max: 3, step: 0.05, value: 0.8, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of a round trip', min: 0, max: 0.02, step: 0.001, value: 0.004, format: p1 }, upd);
    function upd() {
      const L = l.value * q.value, K = t.value * c.value, G = d.value + g.value + L, N = G - m.value - K, A = 100 * (1 + G) ** 20, B = 100 * (1 + N) ** 20, M = Math.max(A, B);
      f.plot.innerHTML = bars([{ label: 'Without costs', w: A / M * 100, color: MUTED, text: `${n0(A)} m` }, { label: 'After costs', w: B / M * 100, color: C1, text: `${n0(B)} m` }]);
      f.out.innerHTML = `<span>Net return: <b>${p2(N)}</b></span><span>Costs took <b>${n0(A - B)} million</b> in 20 years</span>`;
      explain(f.calc, [
        ['Lending income:', T`${P(l.value, 0)}\cdot ${P(q.value, 1)} = ${P(L, 2)}`],
        ['Trading cost:', T`${P(t.value, 0)}\cdot ${P(c.value, 1)} = ${P(K, 2)}`],
        ['Net return:', T`${P(d.value, 1)} + (${P(g.value, 1)}) + ${P(L, 2)} - ${P(m.value, 1)} - ${P(K, 2)} = ${P(N, 2)}`],
        ['Difference after 20 years:', T`100\cdot(${F(1 + G, 4)}^{20} - ${F(1 + N, 4)}^{20}) = ${n0(A - B)}`],
      ]);
    }
    upd();
  }

  function vizHwm(root) {
    const f = frame(root, 'Performance fee with a high-water mark', '10% performance fee, only above the earlier peak. Starting value 100.');
    const a = slider(f.ctr, { label: 'Return in year 1', min: -0.3, max: 0.4, step: 0.02, value: 0.12, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Return in year 2', min: -0.3, max: 0.4, step: 0.02, value: -0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Return in year 3', min: -0.3, max: 0.4, step: 0.02, value: 0.2, format: p0 }, upd);
    function upd() {
      let v = 100, h = 100, tot = 0; const R = [];
      [a, b, c].forEach((x, i) => { const g = v * (1 + x.value), fee = Math.max(0, g - h) * 0.1; const h0 = h; v = g - fee; h = Math.max(h, v); tot += fee; R.push([`Year ${i + 1}`, p0(x.value), n2(g), n2(h0), `<b>${n2(fee)}</b>`, n2(v)]); });
      f.plot.innerHTML = table(['', 'Return', 'Value before fee', 'Earlier peak', 'Fee', 'Value after fee'], R);
      f.out.innerHTML = `<span>Fees in all: <b>${n2(tot)}</b></span><span>Final value: <b>${n2(v)}</b></span>`;
      explain(f.calc, [
        ['Fee = 10% · max(0, value − earlier peak).', T`\text{fee}_t = 10\%\cdot\max(0;\ V_t - H_{t-1})`],
        ['Without a high-water mark the investor would pay twice for the same increase: first when it rises, and again when it recovers.', null],
        ['Danger: far below the peak the manager has no hope of a fee, and may take too much risk or close the fund.', null],
      ]);
    }
    upd();
  }

  const vizEng = root => caseLab(root, 'Shareholder engagement: useful, harmful, or not permitted?', '', [
    ['A fund discusses the climate strategy with the management of five oil companies, together with other investors.', 0, '', 'Joint engagement is stronger, and the cost is shared.', ['Useful', 'Harmful', 'Not permitted']],
    ['After the conversation the finance director mentions next week’s profit warning, and the fund sells at once.', 2, '', 'Material nonpublic information.', ['Useful', 'Harmful', 'Not permitted']],
    ['A fund with a holding period of three months presses for the sale of the research department, because it raises this year’s profit.', 1, '', 'Short-term benefit at the cost of the long-term value of others.', ['Useful', 'Harmful', 'Not permitted']],
    ['An index fund that holds nearly 3,000 companies checks the pay plans of the 200 largest, and votes.', 0, '', 'It cannot sell, so its voice is its only means. The cost, however, is borne by it alone, the benefit by everybody: free riders.', ['Useful', 'Harmful', 'Not permitted']],
    ['A fund borrows shares for the day of the vote, though it has no economic interest in the company.', 1, '', 'Empty voting: decision without risk. It is legal in many places, but does harm.', ['Useful', 'Harmful', 'Not permitted']],
  ], ['', '', '']);

  function vizAct(root) {
    const f = frame(root, 'Passive or active: how much skill does the fee require?', 'The higher the active share, the more the skill counts, and the costs too.');
    const s = slider(f.ctr, { label: 'Active share', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Skill: excess return on the active part', min: -0.03, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Active fund, all costs', min: 0, max: 0.03, step: 0.001, value: 0.012, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Index fund, all costs', min: 0, max: 0.005, step: 0.0005, value: 0.001, format: p2 }, upd);
    function upd() {
      const X = linspace(0, 1, 60), g = x => x * k.value - a.value, v = g(s.value), ae = s.value > 0 ? (a.value - i.value) / s.value : 0, lo = Math.min(g(0), g(1), -i.value) - 0.003, hi = Math.max(g(0), g(1), 0) + 0.003;
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 1], label: 'Active share', format: p0 }, y: { domain: [lo, hi], label: 'Return minus benchmark', format: p1 }, legend: [{ label: 'active fund', color: C1 }, { label: 'index fund', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'hline', value: -i.value, color: C4 }, { type: 'points', data: [[s.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Active: <b>${p2(v)}</b></span><span>Index: <b>${p2(-i.value)}</b></span><span>${s.value > 0 ? `Cost of the active part: <b>${p2(ae)}</b>` : 'All of it is the index: the fee is wasted'}</span>`;
      explain(f.calc, [
        ['Net result of the active fund:', T`${P(s.value, 0)}\cdot(${P(k.value, 2)}) - ${P(a.value, 1)} = ${P(v, 2)}`],
        [s.value > 0 ? 'The extra fee is paid for the active part only, so in reality it costs:' : 'With zero active share there is nothing to pay for.', s.value > 0 ? T`\frac{${P(a.value, 1)} - ${P(i.value, 2)}}{${P(s.value, 0)}} = ${P(ae, 2)}` : null],
        ['A fund that asks an active fee with a small active share is a closet index fund: with it even good skill cannot be recovered.', null],
      ]);
    }
    upd();
  }

  function vizIdx(root) {
    const f = frame(root, 'Four ways to weight an index', 'Five companies. What happens if the price of A rises, while its business does not change?');
    const a = slider(f.ctr, { label: 'Price of A', min: 20, max: 300, step: 10, value: 100, format: n0 }, upd);
    const N = ['A', 'B', 'C', 'D', 'E'], n = [500, 800, 300, 1000, 200], pr = [100, 40, 60, 10, 30], sal = [30, 28, 20, 14, 8];
    function upd() {
      const p = pr.map((x, i) => i ? x : a.value), nr = x => { const s = x.reduce((u, v) => u + v, 0); return x.map(y => y / s); }, W = [nr(p.map((x, i) => x * n[i])), nr(p), Array(5).fill(0.2), nr(sal)], eff = w => 1 / w.reduce((s, x) => s + x * x, 0);
      f.plot.innerHTML = table(['Company', 'Market value', 'Price', 'Equal', 'By sales'], [...N.map((x, i) => [x, ...W.map(w => p1(w[i]))]), ['<b>Effective number</b>', ...W.map(w => `<b>${n1(eff(w))}</b>`)]]);
      f.out.innerHTML = `<span>Weight of A by market value: <b>${p0(W[0][0])}</b></span><span>By sales, still: <b>${p0(W[3][0])}</b></span>`;
      const h = W[0].reduce((s, x) => s + x * x, 0);
      explain(f.calc, [
        ['Effective number of shares = 1 / Herfindahl index:', T`HHI = \sum w_i^2 = ${F(h, 3)}\ \Rightarrow\ \frac{1}{${F(h, 3)}} = ${F(1 / h, 1)}`],
        ['Market value: follows the price by itself, needs hardly any trading, has large capacity, but holds more of what has become expensive. Price weighting: arbitrary, a share split changes it.', null],
        ['Equal weighting: small companies count more, needs constant rebalancing. Weighting by sales or book value: tilts towards value, sells what has risen.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pc/equity', level: 'III',
    kicker: 'CFA Level III · Portfolio Construction',
    title: 'Overview of Equity Portfolio Management',
    lead: 'Why do we hold shares at all, which ones, and how much of their return remains with us? This chapter lays out the map: the role of shares, the ways to divide the market, income and costs, the rights of owners, and the long scale between the index fund and the active manager.',
    story: [
      ['eq-role', '<path d="M12 50 L34 40 L52 44 L74 24 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 42 L108 34" stroke="currentColor" stroke-width="3"/>', 'Role and universe', 'What for, and which?'],
      ['eq-cost', '<rect x="14" y="10" width="22" height="44" fill="currentColor" opacity=".6"/><rect x="42" y="16" width="22" height="38" fill="currentColor" opacity=".5"/><rect x="70" y="26" width="22" height="28" fill="var(--hero-accent)"/>', 'Income and costs', 'From gross to net'],
      ['eq-eng', '<circle cx="34" cy="24" r="10" fill="currentColor"/><circle cx="84" cy="24" r="10" fill="var(--hero-accent)"/><path d="M46 24 H72 M16 54 C18 38 50 38 52 54 M66 54 C68 38 100 38 102 54" fill="none" stroke="currentColor" stroke-width="3"/>', 'Shareholder engagement', 'Voice and vote'],
      ['eq-act', '<path d="M14 34 H106" stroke="currentColor" stroke-width="4"/><circle cx="30" cy="34" r="6" fill="currentColor"/><circle cx="60" cy="34" r="6" fill="currentColor"/><circle cx="92" cy="34" r="9" fill="var(--hero-accent)"/>', 'From passive to active', 'And the choice of index'],
    ],
    secs: [
      ['eq-theory', 'Theory', 'Theory: what does the owner of a share own?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Share</b><p>Part ownership: a right to what remains after everybody has been paid.</p></div>
<div><b>Dividend yield</b><p>Dividend / price.</p></div>
<div><b>Market value (capitalisation)</b><p>Price × number of shares.</p></div>
<div><b>Value and growth</b><p>Cheap relative to its fundamentals, or expensive because of expected growth.</p></div>
<div><b>Securities lending</b><p>Shares lent for a fee, against collateral, often to short sellers.</p></div>
<div><b>Turnover</b><p>How much of the portfolio is exchanged in a year.</p></div>
<div><b>Active share</b><p>Part of the portfolio that differs from the benchmark.</p></div>
<div><b>Benchmark</b><p>The index to which we measure ourselves.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1976 <b>John Bogle</b> launched the first index fund for ordinary investors. He hoped for 150 million dollars, and collected 11. Competitors called it “Bogle’s folly”, and asked who wanted to be average. Then <b>William Sharpe</b> wrote down (1991) the simple arithmetic: before costs all active investors together earn the market return, therefore after costs less than that. This does not mean that nobody wins, only that the winner’s profit is somebody else’s loss. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The gross return is uncertain, the cost is certain. So every decision in share management asks: does the expected gain from it exceed its sure cost?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Past share premiums continue.</b> Measured over more than a century, but with decades in which they were missing.</p>
<p><b>2. Correlations are stable.</b> In crises most rise.</p>
<p><b>3. The share protects from inflation.</b> Only if the company can raise its prices. For the whole market and high inflation it is not true in the short run.</p>
<p><b>4. The index can be bought.</b> Small, illiquid markets can be replicated only approximately.</p>
</div>`],
      ['eq-role', 'Role and universe', 'The role of shares and the division of the market', T`
<viz div>
<table class="t"><tr><th>Role</th><th>What does it rest on?</th><th>Caution</th></tr>
<tr><td>Capital growth</td><td>earnings growth; does best in strong economies</td><td>falls in recessions</td></tr>
<tr><td>Dividend income</td><td>large, mature companies</td><td>not guaranteed</td></tr>
<tr><td>Diversification</td><td>low correlation with bonds</td><td>changes over time</td></tr>
<tr><td>Inflation protection</td><td>raising prices; raw material producers</td><td>partial</td></tr></table>
<p><b>Client considerations:</b> risk and return objective, liquidity, horizon, tax, law, special wishes. Among these, sustainability: exclusion (negative screening), choosing the best (positive screening), integration into valuation, themes (clean water), impact investing.</p>
<viz box>
<viz seg>`],
      ['eq-cost', 'Income and costs', 'Income and costs of a share portfolio', T`
<viz net>
<table class="t"><tr><th>Income</th><th>How</th><th>Risk</th></tr>
<tr><td>Dividends</td><td>regular, special, or a choice between cash and shares (this choice is an option of value)</td><td>tax</td></tr>
<tr><td>Securities lending</td><td>in developed markets 0.2 to 0.5% a year, sought-after shares 5 to 15%; plus interest on cash collateral</td><td>borrower’s default, reinvestment of collateral; the vote is lost meanwhile</td></tr>
<tr><td>Dividend capture</td><td>buy before the ex-dividend day, sell afterwards</td><td>the price falls by about the dividend, tax, market risk</td></tr>
<tr><td>Option writing</td><td>covered call, cash-covered put</td><td>gives up the rise, or has to buy in a fall</td></tr></table>
<deal lend>
<viz hwm>
<table class="t"><tr><th>Cost</th><th>Content</th></tr>
<tr><td>Management fee</td><td>percent of assets</td></tr>
<tr><td>Performance fee</td><td>part of the result above a threshold; upward only, or symmetrical (fulcrum)</td></tr>
<tr><td>Administration</td><td>custody, accounting, registry; more abroad</td></tr>
<tr><td>Marketing and distribution</td><td>advertising, platforms, advisers</td></tr>
<tr><td>Trading</td><td>explicit: commission, tax, exchange fee; implicit: spread, market impact, delay</td></tr>
<tr><td>Cost of the strategy</td><td>momentum trades much and demands liquidity; contrarian strategies supply it. An index strategy is exploited by those who know the changes in advance (“front running” of index changes).</td></tr></table>`],
      ['eq-eng', 'Shareholder engagement', 'Shareholder engagement', T`
<p>Engagement is conversation with the company as an owner: about strategy, capital, pay, boards, environment, society, governance. Its formal instrument is the vote at the general meeting; its strongest form is activism.</p>
<viz eng>
<table class="t"><tr><th></th><th>Benefits</th><th>Disadvantages</th></tr>
<tr><td>For the investor</td><td>better information, better decisions of the company, higher value</td><td>time and money; free riders</td></tr>
<tr><td>For the company</td><td>understands its owners, more stable ownership</td><td>takes up management time, pressure for the short term</td></tr>
<tr><td>For the market</td><td>better governance as a whole</td><td>selective information, conflicts of interest (for example the fund manager also serves the pension plan of the company)</td></tr></table>
<p><b>Who can influence it?</b> The vote may be separated from the economic interest: through several share classes, lending of shares, or proxy advisers whose recommendations are followed without thinking.</p>`],
      ['eq-act', 'From passive to active', 'The scale from passive to active, and the choice of index', T`
<viz act>
<table class="t"><tr><th>The closer to active, the more</th><th>The closer to passive, the more</th></tr>
<tr><td>the manager believes in their own skill</td><td>the client wants low costs</td></tr>
<tr><td>the client believes in it as well</td><td>a suitable, investable index exists</td></tr>
<tr><td>special mandate: sustainability, faith, exclusions</td><td>tax matters: low turnover, late gains</td></tr>
<tr><td>the market is less efficient</td><td>the risk of falling behind the market is unwelcome</td></tr></table>
<viz idx>
<h3>What makes an index suitable for investment?</h3>
<ul>
<li><b>Rules-based</b>: composition and dates can be known in advance.</li>
<li><b>Transparent</b>: method is public.</li>
<li><b>Investable</b>: free float, liquid shares, no closed markets.</li>
<li><b>Representative</b> of the desired risk: size, style, country, sector.</li>
</ul>
<p><b>Maintenance.</b> <i>Reconstitution</i> changes members, <i>rebalancing</i> weights. To reduce turnover: <b>buffering</b> (a company leaves only if it is well past the limit) and <b>packeting</b> (moves in parts). Many members make the index a better picture, but harder to replicate.</p>`],
      ['eq-prac', 'In practice', 'How is it done in practice? A share mandate is born', T`
<ol class="steps">
<li><b>Need</b><span class="who">pension fund</span><p>500 million in shares, for 25 years.</p></li>
<li><b>Benchmark</b><span class="who">consultant</span><p>World index by market value, free float, dividends reinvested, after withholding tax.</p></li>
<li><b>Division</b><p>70% index fund for large companies; 20% active in small ones; 10% active in emerging markets, where the market is less efficient.</p></li>
<li><b>Fees</b><p>0.05%, 0.70% and 0.80%: together 0.26%.</p></li>
<li><b>Lending</b><p>Up to 20%, against 105% collateral; 90% of the income goes to the fund.</p></li>
<li><b>Voting</b><p>Own policy; lent shares are recalled for important votes.</p></li>
<li><b>Report</b><p>Every quarter: active share, tracking error, turnover, net result.</p></li>
</ol>`],
    ],
    deals: {
      lend: { w: 740, h: 160, aria: 'Securities lending', nodes: { A: { x: 105, y: 80, label: 'Fund', sub: 'long-term owner', kind: 'me', w: 160 }, B: { x: 390, y: 80, label: 'Borrower', sub: 'hedge fund', kind: 'bank', w: 150 }, C: { x: 650, y: 80, label: 'Market', sub: 'short sale', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'B', label: 'shares, 100', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: 'collateral, fee', color: 'c3', lane: 1 }, { from: 'B', to: 'C', label: 'sells the shares', color: 'c4' }], caption: 'The borrower also pays the dividend to the lender (a manufactured dividend). At the end the shares and the collateral go back.' },
    },
    viz: { div: vizDiv, box: vizBox, seg: vizSeg, net: vizNet, hwm: vizHwm, eng: vizEng, act: vizAct, idx: vizIdx },
    qa: [
      ['What roles do shares play in a portfolio?', 'They provide capital growth, especially in strong economies, dividend income, diversification because of low correlation with bonds, and partial protection from inflation if companies can raise their prices. Their weight depends on the objectives and constraints in the policy statement.', ['growth', 'income, diversification', 'inflation: partial']],
      ['What are the advantages and weaknesses of segmentation by size and style?', 'It allows the desired risk and return profile to be built, gives diversification across industries, provides benchmarks, and reflects the maturity of a company. Its weaknesses are that categories change over time, and definitions differ between investors and index providers.', ['profile', 'benchmark', 'migration']],
      ['What are the benefits and disadvantages of shareholder engagement?', 'Engaged owners get better information and may improve strategy, governance and long-term value. It is costly, and other owners benefit without contributing. It may lead to pressure for short-term results, to selective disclosure of material information, and to conflicts of interest.', ['better governance', 'free riders', 'inside information']],
      ['On what does the choice between passive and active management depend?', 'On confidence in outperforming after costs, on the preferences of the client, on whether a suitable index exists, on special mandates such as sustainability, on the risks and costs of active management, and on taxes, since higher turnover realises gains sooner.', ['confidence', 'index, mandate', 'costs, taxes']],
      ['Which characteristics make an index a good basis for a passive portfolio?', 'It is rules-based, transparent and investable: composition can be predicted, the method is public, and shares are liquid with sufficient free float. It must represent the desired exposure. Buffering and packeting lower turnover and so replication costs.', ['rules-based', 'transparent', 'investable']],
    ],
    probs: [
      ['Calculate the net return (4 points)', 'Price growth 5%, dividends 2.4%, 30% of the shares lent at 0.4%, management fee 0.9%, turnover 120% at 0.35% for a round trip.', [
        ['Lending', T`$$0.3\cdot 0.4 = 0.12\%$$`],
        ['Trading', T`$$1.2\cdot 0.35 = 0.42\%$$`],
        ['Net', T`$$5 + 2.4 + 0.12 - 0.9 - 0.42 = 6.2\%$$`]]],
      ['Performance fee (4 points)', 'Value 200 million at the peak. It falls by 15%, then rises by 25%. Performance fee 20% above the peak. Calculate the fee in the second year with and without a high-water mark.', [
        ['Values', T`$$200\to 170\to 212.5$$`],
        ['With it', T`$$0.2\cdot(212.5 - 200) = 2.5\ \text{million}$$`],
        ['Without it', T`$$0.2\cdot(212.5 - 170) = 8.5\ \text{million}$$`]]],
      ['Justify the proposal (3 points)', 'A manager asks a fee of 1.1%, with an active share of 25%. The index fund costs 0.1%. Is it justified?', [
        ['Cost of the active part', T`$$\frac{1.1 - 0.1}{0.25} = 4\%$$`],
        ['Opinion', 'Not justified: the active part would have to earn 4% above the benchmark every year only to cover the fee. It is a closet index fund.']]],
      ['Recommend a benchmark (3 points)', 'A client wants European companies, but is interested in the European economy, not in exporters. Recommend and justify.', [
        ['Recommendation', 'Smaller and medium-sized European companies, or an index weighted by revenue earned in Europe.'],
        ['Reason', 'Large listed companies earn most of their revenue elsewhere, so an index by listing gives less exposure than expected.'],
        ['Disadvantage', 'Lower liquidity, higher cost of replication.']]],
      ['Effective number (2 points)', 'Weights 40%, 30%, 20%, 10%. Effective number of shares?', [
        ['HHI', T`$$0.16 + 0.09 + 0.04 + 0.01 = 0.30$$`],
        ['Number', T`$$1/0.30 = 3.3$$`]]],
    ],
    vignette: '<p><b>Case.</b> Amara Fennick reviews the share portfolio of the Corvin foundation. The foundation needs income, and holds 60% bonds. Fund X: management fee 1.3%, active share 20%; comparable index fund: 0.1%. Fund Y charges a performance fee of 15% above its high-water mark of 120; its value was 100 at the beginning of the year, and is 126 at the end, before the fee.</p><p>The custodian proposes to lend 25% of the shares at 0.6%. The foundation also holds an index of one country, whose five largest members earn 90% of their revenue abroad. In a conversation about governance, the chairman of a company mentions an unannounced takeover to Amara.</p><p>One candidate index is weighted equally, has 2,000 members, and changes its composition every quarter without buffering.</p>',
    mcq: [
      ['For the income need the most suitable shares are:', ['large value companies', 'small growth companies', 'frontier markets'], 0, 'Stable dividends.'],
      ['The effective extra cost of the active part of fund X:', ['6.0%', '1.2%', '1.3%'], 0, '1.2/0.20.'],
      ['Fund X is best described as:', ['a closet index fund', 'a concentrated active fund', 'a pure index fund'], 0, '80% of the portfolio is identical to the index, but the price is thirteen times as high.'],
      ['The performance fee of fund Y this year:', ['0.9', '3.9', '1.2'], 0, '0.15·(126 − 120).'],
      ['The yearly income from lending in proportion to all shares:', ['0.15%', '0.60%', '0.25%'], 0, '25% lent · 0.6% = 0.15% of the whole portfolio.'],
      ['During lending the foundation loses:', ['the right to vote', 'the economic value of dividends', 'the price gain'], 0, 'The dividend is made up by the borrower.'],
      ['The weakness of the country index is:', ['exposure differs from the place of listing', 'too many small companies', 'the lack of currency risk'], 0, 'Shares listed in the country depend on the world economy. Whoever wants exposure to the domestic economy does not get it.'],
      ['After the chairman’s remark Amara:', ['may not trade on it', 'may trade, because she learned it through engagement', 'may trade after telling the custodian'], 0, 'An unannounced takeover is material and nonpublic. In which kind of conversation one learned it makes no difference.'],
      ['Compared with weighting by market value, the equally weighted index:', ['has higher turnover', 'contains more large companies', 'has a larger capacity'], 0, 'Whenever prices change, weights must be restored to equality. With market weights they adapt by themselves.'],
      ['Buffering would:', ['reduce turnover', 'raise the number of members', 'increase tracking error to zero'], 0, 'Companies just past the threshold remain in the index, so fewer changes are needed. Some tracking error may arise from it.'],
      ['Dividend capture usually brings little because:', ['the price falls on the ex-dividend day', 'dividends are not taxed', 'lending is prohibited'], 0, 'On the ex-dividend day the share price falls by roughly the amount of the dividend, and trading costs and taxes come on top.'],
      ['The free-rider problem in engagement means:', ['others also enjoy the benefits without costs', 'the company pays the investors', 'index funds may not vote'], 0, 'Whoever pays for engagement bears the entire cost, but the rise in the share price benefits all holders.'],
    ],
    sum: {
      formulas: [['net return', 'price growth + dividends + lending − fees − turnover · cost', ''], ['performance fee', T`$q\cdot\max(0;\ V_t - H_{t-1})$`, 'H: high-water mark'], ['cost of the active part', T`$\dfrac{\text{fee} - \text{index fee}}{\text{active share}}$`, 'closet index fund'], ['effective number', T`$1/\sum w_i^2$`, 'concentration']],
      mistakes: [['Shares are a perfect protection from inflation.', 'Partial, company by company.'], ['Listing = exposure.', 'Look at where revenue comes from.'], ['Lending is free money.', 'Counterparty and collateral risk.'], ['A passive investor has no say.', 'Voting is their main instrument.']],
      terms: [['ex-dividend day', 'from this day the buyer no longer gets the dividend'], ['specials', 'shares in high demand for borrowing'], ['fulcrum fee', 'performance fee that also falls'], ['packeting', 'moving between indexes in parts'], ['proxy adviser', 'gives voting recommendations'], ['frontier market', 'less developed than emerging']],
      goals: [['Role of shares, segmentation', '<a href="#eq-role">Part 1</a>, T1–T2, P4'], ['Income and costs', '<a href="#eq-cost">Part 2</a>, P1–P2'], ['Shareholder engagement', '<a href="#eq-eng">Part 3</a>, T3'], ['Active–passive spectrum, benchmark choice', '<a href="#eq-act">Part 4</a>, T4–T5, P3, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3aa/constraints">Asset Allocation with Real-World Constraints</a>. Next: <a href="#/cfa3pc/fixed">Overview of Fixed-Income Portfolio Management</a>. In depth in the Portfolio Management pathway: <a href="#/cfa3pm/index">Index-Based Equity Strategies</a>.',
    },
    defs: { h: ['Herfindahl–Hirschman index', 'Sum of squared weights: the larger, the more concentrated.'], w: ['Weight of a share', ''], V: ['Value of the fund', 'Before the fee.'], H: ['High-water mark', 'Highest value so far after fees.'], q: ['Rate of the performance fee', ''] },
    symbols: [['HHI', 'h'], ['w_i^2', 'w'], ['V_t', 'V'], ['H_{t-1}', 'H'], ['q', 'q']],
    terms: [['short sellers', 'Sell borrowed shares, hoping for a fall.'], ['withholding tax', 'Tax deducted from dividends at the source.'], ['Closet index fund', 'Active by name, index by content.'], ['collateral', 'Security given for the loan.'], ['share split', 'More shares of smaller value; the total does not change.'], ['tracking error', 'Volatility of the difference from the benchmark.'], ['free float', 'Shares that can actually be traded.'], ['market impact', 'Our own order moves the price against us.']],
  });
})();
