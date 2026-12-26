/* CFA Level I · Equity Investments · Reading 40: Security Market Indexes
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace } = KT.tools;

  function vizW(root) {
    const f = frame(root, 'One market, four indexes', 'Three companies: Alpha (price 120, 10 million shares), Beta (40, 50 million, of which the founder holds 60%), Gamma (10, 300 million). All indexes start from 100.');
    const S = [['Alpha', 0.2], ['Beta', 0], ['Gamma', -0.1]].map(q => slider(f.ctr, { label: q[0] + ' price change', min: -0.5, max: 1, step: 0.01, value: q[1], format: p0 }, upd));
    function upd() {
      const pr = [120, 40, 10], sh = [10, 50, 300], fl = [10, 20, 300], r = S.map(s => s.value), sum = a => a.reduce((x, y) => x + y, 0), W = w => sum(w.map((x, i) => x / sum(w) * r[i]));
      const w1 = pr, w3 = pr.map((p, i) => p * sh[i]), w4 = pr.map((p, i) => p * fl[i]), R = [['Price-weighted', W(w1), w1], ['Equal-weighted', sum(r) / 3, [1, 1, 1]], ['Capitalization-weighted', W(w3), w3], ['Float-adjusted', W(w4), w4]], hi = Math.max(100, ...R.map(q => 100 + 100 * q[1]));
      f.plot.innerHTML = bars(R.map((q, i) => ({ label: q[0], w: (100 + 100 * q[1]) / hi * 100, color: [C4, C3, C1, C5][i], text: n1(100 + 100 * q[1]) }))) + table(['Weight of…', 'Alpha', 'Beta', 'Gamma'], R.map(q => [q[0], ...q[2].map(x => p1(x / sum(q[2])))]));
      f.out.innerHTML = `<span>The same day: between <b>${p1(Math.min(...R.map(q => q[1])))}</b> and <b>${p1(Math.max(...R.map(q => q[1])))}</b></span>`;
      const np = pr.map((p, i) => p * (1 + r[i]));
      explain(f.calc, [
        ['Price-weighted: the average of prices, then and now.', T`\frac{120 + 40 + 10}{3} = 56.67,\qquad \frac{${F(np[0], 1)} + ${F(np[1], 1)} + ${F(np[2], 1)}}{3} = ${F(sum(np) / 3)}`],
        ['Equal-weighted: simple average of returns.', T`\frac{${FP(r[0])} + ${FP(r[1])} + ${FP(r[2])}}{3} = ${P(sum(r) / 3, 1)}`],
        ['Capitalization-weighted: total value then and now (millions).', T`\frac{${F(sum(np.map((p, i) => p * sh[i])), 0)}}{${F(sum(w3), 0)}} - 1 = ${P(W(w3), 1)}`],
        ['Float-adjusted: for Beta we count only 20 million shares.', T`\frac{${F(sum(np.map((p, i) => p * fl[i])), 0)}}{${F(sum(w4), 0)}} - 1 = ${P(W(w4), 1)}`],
        ['Alpha is the smallest company, but because of its high price it dominates the price-weighted index.', null],
      ]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'A share split in a price-weighted index', 'Prices are 120, 40 and 10. Alpha splits its shares. The value of the company does not change, so the index must not move either.');
    const k = slider(f.ctr, { label: 'New shares for one old share', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Alpha’s price change afterwards', min: -0.3, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const I = 170 / 3, a = 120 / k.value, s = a + 50, d = s / I, n = a * (1 + g.value) + 50, J = n / d, w = a / s, o = (120 * (1 + g.value) + 50) / 3, m = 100 / Math.max(I, J, o, 80);
      f.plot.innerHTML = bars([{ label: 'Index before the split', w: I * m, color: MUTED, text: n2(I) }, { label: 'After the split, new divisor', w: s / d * m, color: C1, text: n2(s / d) }, { label: 'After the price change', w: J * m, color: C4, text: n2(J) }, { label: 'What it would be without a split', w: o * m, color: MUTED, text: n2(o) }]);
      f.out.innerHTML = `<span>New divisor: <b>${KT.tools.n4(d)}</b> instead of 3</span><span>Weight of Alpha: <b>${p1(w)}</b> instead of ${p1(120 / 170)}</span>`;
      explain(f.calc, [
        ['Alpha’s price after the split:', T`\frac{120}{${k.value}} = ${F(a)}`],
        ['The index must stay at 56.67, so the divisor changes:', T`d = \frac{${F(a)} + 40 + 10}{56.67} = ${F(d, 4)}`],
        ['After the price change:', T`\frac{${F(a * (1 + g.value))} + 40 + 10}{${F(d, 4)}} = ${F(J)}`],
        [k.value > 1 ? 'The same company with the same news now moves the index less, although nothing has happened to it. This is the arbitrary side of price weighting.' : 'With one for one nothing happens.', null],
      ]);
    }
    upd();
  }

  function vizTot(root) {
    const f = frame(root, 'Price index and total return index', 'Both start from 100. In the total return index dividends are reinvested.');
    const g = slider(f.ctr, { label: 'Yearly price increase', min: -0.03, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const N = n.value, A = t => 100 * (1 + g.value) ** t, B = t => 100 * (1 + g.value + d.value) ** t, X = linspace(0, N, 60), a = A(N), b = B(N);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, N], label: 'Year', format: an }, y: { domain: [0, Math.max(120, b) * 1.06], label: 'Index', format: an }, legend: [{ label: 'Total return', color: C3 }, { label: 'Price only', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, B(t)]), color: C3, width: 3 }, { type: 'line', data: X.map(t => [t, A(t)]), color: C1, width: 3 }, { type: 'points', data: [[N, a], [N, b]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Price index: <b>${n0(a)}</b></span><span>Total return index: <b>${n0(b)}</b></span><span>Share of dividends in final wealth: <b>${p0(1 - a / b)}</b></span>`;
      explain(f.calc, [
        ['Price index:', T`100\cdot ${F(1 + g.value, 3)}^{${N}} = ${F(a, 0)}`],
        ['Yearly total return: price increase + dividend yield.', T`${P(g.value, 1)} + ${P(d.value, 2)} = ${P(g.value + d.value, 2)}`],
        ['Total return index:', T`100\cdot ${F(1 + g.value + d.value, 4)}^{${N}} = ${F(b, 0)}`],
        ['A fund manager who also receives dividends must not be compared with a price index: that would be an easy win.', null],
      ]);
    }
    upd();
  }

  function vizReb(root) {
    const f = frame(root, 'Equal weights do not stay equal', 'We invest 100 in each of two shares. Each year Star and Snail grow at the given rates. Once a year we may restore the weights.');
    const a = slider(f.ctr, { label: 'Star per year', min: -0.2, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Snail per year', min: -0.2, max: 0.5, step: 0.01, value: -0.02, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const N = n.value, A = 100 * (1 + a.value) ** N, B = 100 * (1 + b.value) ** N, w = A / (A + B), m = (a.value + b.value) / 2, R = 200 * (1 + m) ** N, t1 = Math.abs(100 * (a.value - b.value) / 2), k = 95 / Math.max(A + B, R);
      f.plot.innerHTML = bars([{ label: 'Untouched: Star', w: A * k, color: C4, text: n0(A) }, { label: 'Untouched: Snail', off: A * k, w: B * k, color: C1, text: n0(B) }, { label: 'Untouched, together', w: (A + B) * k, color: MUTED, text: n0(A + B) }, { label: 'Rebalanced yearly', w: R * k, color: C3, text: n0(R) }]);
      f.out.innerHTML = `<span>Weight of Star without rebalancing: <b>${p0(w)}</b></span><span>To be sold after the first year: <b>${n1(t1)}</b></span>`;
      explain(f.calc, [
        ['Without rebalancing the weight drifts:', T`\frac{${F(A, 0)}}{${F(A, 0)} + ${F(B, 0)}} = ${P(w, 0)}`],
        ['After the first year, to restore 50 to 50, half of the difference has to be moved over:', T`\frac{|${F(100 * (1 + a.value), 0)} - ${F(100 * (1 + b.value), 0)}|}{2} = ${F(t1, 1)}`],
        ['The rebalanced portfolio grows by the average return every year:', T`200\cdot ${F(1 + m, 3)}^{${N}} = ${F(R, 0)}`],
        ['With steady trends rebalancing sells the winner, so it lags. If winners and losers alternate, it gains. Its trading costs are certain in both cases.', null],
      ]);
    }
    upd();
  }

  function vizHf(root) {
    const f = frame(root, 'Why does the hedge fund index look so good?', 'Of 100 funds the true average return is 5%, the returns are normally distributed. The worst ones simply do not report.');
    const c = slider(f.ctr, { label: 'Do not report (the worst)', min: 0, max: 0.6, step: 0.02, value: 0.24, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Dispersion among funds', min: 0.02, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const { normPdf, normInv } = KT.tools, z = c.value > 0 ? normInv(c.value) : -5, m = 0.05 + s.value * normPdf(z) / (1 - c.value), xs = linspace(-0.45, 0.55, 220), pd = x => normPdf((x - 0.05) / s.value) / s.value, cut = 0.05 + z * s.value, top = pd(0.05) * 1.12;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.45, 0.55], label: 'Yearly return', format: p0 }, y: { domain: [0, top], label: 'Frequency', format: () => '' }, legend: [{ label: 'Silent funds', color: C2 }, { label: 'Funds in the index', color: C3 }], series: [{ type: 'area', data: xs.filter(x => x <= cut).map(x => [x, pd(x)]), color: C2, base: 0 }, { type: 'area', data: xs.filter(x => x >= cut).map(x => [x, pd(x)]), color: C3, base: 0 }, { type: 'line', data: xs.map(x => [x, pd(x)]), color: MUTED, width: 2 }, { type: 'vline', value: 0.05, color: C1 }, { type: 'vline', value: m, color: C4 }] });
      f.out.innerHTML = `<span>True average: <b>5.0%</b></span><span>Shown by the index: <b>${p1(m)}</b></span>`;
      explain(f.calc, [
        ['Funds below this return are silent:', c.value > 0 ? T`5\% + (${F(z)})\cdot ${P(s.value, 0)} = ${P(cut, 1)}` : T`\text{all report}`],
        ['Average of those that remain (truncated normal distribution):', T`5\% + ${P(s.value, 0)}\cdot\frac{\varphi(${F(z)})}{1 - ${F(c.value)}} = ${P(m, 1)}`],
        ['Upward bias:', T`${P(m, 1)} - 5\% = ${P(m - 0.05, 1)}`],
        ['No fund has lied. The index is still wrong, because reporting is voluntary.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/indexes',
    kicker: 'CFA Level I · Equity Investments · Reading 40',
    title: 'Security Market Indexes',
    lead: '“The market rose by 1.2% today.” But which market, and who is “the market”? An index is a recipe: which shares go into it, how much of each, and how often we stir it. This chapter shows that two honest indexes can report opposite signs on the same day.',
    tex: T`I_1 = I_0\cdot\big(1 + \htmlClass{c-beta}{w_1}\htmlClass{c-prem}{r_1} + \htmlClass{c-beta}{w_2}\htmlClass{c-prem}{r_2} + \dots\big)`,
    legend: [['c-beta', 'weights, by the recipe'], ['c-prem', 'returns']],
    story: [
      ['ix-ret', '<path d="M10 52 C40 48 70 30 110 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 52 C40 50 70 42 110 28" fill="none" stroke="currentColor" stroke-width="3"/>', 'Returns', 'With or without dividends'],
      ['ix-w', '<rect x="12" y="10" width="14" height="46" fill="var(--hero-accent)"/><rect x="34" y="30" width="14" height="26" fill="currentColor"/><rect x="56" y="42" width="14" height="14" fill="currentColor"/><rect x="78" y="24" width="14" height="32" fill="currentColor"/><path d="M8 58 H112" stroke="currentColor" stroke-width="3"/>', 'Weighting', 'Who counts for how much?'],
      ['ix-man', '<circle cx="60" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="90 36"/><path d="M74 10 L84 20 L70 24 Z" fill="var(--hero-accent)"/><path d="M50 32 L58 40 L72 24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Maintenance', 'Rebalancing, reconstitution'],
      ['ix-type', '<circle cx="30" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="54" y="16" width="26" height="32" fill="none" stroke="currentColor" stroke-width="3"/><path d="M92 48 L104 16 L116 48 Z" fill="var(--hero-accent)"/>', 'Types', 'Shares, bonds, the rest'],
    ],
    secs: [
      ['ix-theory', 'Theory', 'Theory: an index is an imaginary portfolio', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Index</b><p>A number showing the value of a chosen group of securities.</p></div>
<div><b>Constituent</b><p>A security belonging to the index.</p></div>
<div><b>Price return</b><p>Contains only the change in prices.</p></div>
<div><b>Total return</b><p>Contains reinvested dividends and interest as well.</p></div>
<div><b>Market capitalization</b><p>Price times number of shares: what the company costs on the market.</p></div>
<div><b>Float</b><p>Shares that can really be bought, without those of founders and the state.</p></div>
<div><b>Divisor</b><p>The number by which we divide the sum of prices.</p></div>
<div><b>Benchmark</b><p>What we compare a fund manager’s performance with.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1896 the journalist <b>Charles Dow</b> added up the prices of twelve industrial shares and divided by twelve. Everything had to be done by hand, so he chose the simplest method. The index named after him is price-weighted to this day, although nobody would design it like that now. Such is the power of habit and of a long data series. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every weighting method is a portfolio</h3>
<p>To understand an index, ask: <b>what would I have to buy in order to earn just this?</b></p>
<table class="t"><tr><th>Index</th><th>The matching portfolio</th></tr>
<tr><td>price-weighted</td><td>one share of each</td></tr><tr><td>equal-weighted</td><td>the same amount of money in each, continually restored</td></tr><tr><td>capitalization-weighted</td><td>the same percentage of every company</td></tr><tr><td>fundamental-weighted</td><td>money in proportion to earnings, dividends or book value</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Prices are known.</b> True for listed shares. For bonds and real estate they are often only estimates, so the index looks calmer than the market.</p>
<p><b>2. The constituents represent the target market.</b> Thirty companies do not represent the whole economy.</p>
<p><b>3. Trading is free.</b> An index pays no commission. This is why index funds lag a little behind.</p>
<p><b>4. Everybody is in it who should be.</b> With voluntary reporting (hedge funds) this is not true.</p>
</div>`],
      ['ix-ret', 'Value and return', 'The value, price return and total return of an index', T`
<viz tot>
<div class="fgrid">
<div class="fcard"><span class="flabel">Price return</span>$$\small\frac{V_1 - V_0}{V_0}$$</div>
<div class="fcard"><span class="flabel">Total return</span>$$\small\frac{V_1 - V_0 + \text{income}}{V_0}$$</div>
<div class="fcard"><span class="flabel">Several periods</span>$$\small V_0(1+R_1)(1+R_2)\cdots$$<p>Returns are linked by multiplication.</p></div>
</div>
<p>On the first day the two indexes are equal. Then the total return index is higher in every period in which there was income.</p>
<h3>Decisions when designing an index</h3>
<ol class="steps">
<li><b>Target market</b><p>Which market should it represent? Country, size, industry, style.</p></li>
<li><b>Selection</b><p>All securities or a sample? By rule or by a committee?</p></li>
<li><b>Weighting</b><p>See the next section.</p></li>
<li><b>Rebalancing</b><p>How often should weights be restored?</p></li>
<li><b>Reconstitution</b><p>When should the list and the weights be reviewed?</p></li>
</ol>`],
      ['ix-w', 'Weighting', 'Weighting methods', T`
<viz weights>
<table class="t"><tr><th>Method</th><th>Weight</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>Price</b></td><td>price / sum of prices</td><td>very simple</td><td>arbitrary: a high price is not a large company; a split changes weights</td></tr>
<tr><td><b>Equal</b></td><td>1/n</td><td>simple, diversified</td><td>small companies are overweighted; needs constant rebalancing</td></tr>
<tr><td><b>Capitalization</b></td><td>value of the company / total</td><td>corresponds to investors’ total wealth; needs no adjustment for splits</td><td>what has risen gets more weight: overvalued shares are overweighted, momentum effect</td></tr>
<tr><td><b>Float-adjusted</b></td><td>as before, with tradable shares</td><td>can really be bought</td><td>same as before; more data needed</td></tr>
<tr><td><b>Fundamental</b></td><td>by earnings, dividends, cash flow</td><td>independent of price; value tilt, contrarian effect</td><td>depends on the chosen measure</td></tr></table>
<viz split>
<p><b>Fundamental weighting</b> in one example: company A has 20% of total earnings, but because of its high P/E 30% of capitalization. In a fundamental index its weight is 20%. High P/E shares lose weight, low P/E shares gain it: this is the value tilt.</p>`],
      ['ix-man', 'Maintenance', 'Rebalancing and reconstitution', T`
<viz reb>
<div class="compare">
<div><b>Rebalancing</b><p>The list does not change, only the <b>weights</b> are restored, usually quarterly. Important mainly for equal-weighted indexes. Price and capitalization weights adjust themselves with prices.</p></div>
<div><b>Reconstitution</b><p>The <b>list</b> changes: a company disappears, goes bankrupt, no longer meets the criteria, another takes its place.</p></div>
</div>
<deal recon>
<p><b>Index effect:</b> the price of an added share usually rises, because index funds have to buy it. That of a deleted one falls. Whoever guesses the change in advance earns at the expense of index funds.</p>
<h3>What do we use indexes for?</h3>
<ul><li>To express <b>market sentiment</b>.</li><li>As a <b>benchmark</b> for active managers. The style must match: a value manager is to be compared with a value index.</li><li>To estimate the <b>return and risk</b> of asset classes for asset allocation.</li><li>To measure <b>beta</b> and risk-adjusted return, as a proxy for the market portfolio.</li><li>As a <b>model portfolio</b> for index funds and ETFs.</li></ul>`],
      ['ix-type', 'Types', 'Types of equity indexes', T`
<table class="t"><tr><th>Type</th><th>What does it measure?</th></tr>
<tr><td><b>Broad market</b></td><td>a whole market, usually more than 90% of its value</td></tr>
<tr><td><b>Multi-market</b></td><td>several countries: a region, a stage of development, the world</td></tr>
<tr><td><b>Multi-market with fundamental weights</b></td><td>within countries by capitalization, among countries for example by GDP, so that a country that has risen a lot does not get too much weight</td></tr>
<tr><td><b>Sector</b></td><td>one industry; useful in analysing the business cycle</td></tr>
<tr><td><b>Style</b></td><td>by size (large, mid, small) and by value or growth. High turnover, because companies migrate from one category to another</td></tr></table>
<p>The best-known price-weighted indexes are the Dow Jones Industrial Average (30 shares) and the Nikkei (225 shares). Most of the others (S&amp;P 500, the MSCI family, FTSE indexes, TOPIX) are weighted by capitalization, usually float-adjusted.</p>`],
      ['ix-alt', 'Bonds and alternatives', 'Bond indexes and indexes of alternative investments', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Bonds: too many of them</span><p>One company has one share but perhaps fifty bonds. States and municipalities also issue them. Two bond indexes may be very different.</p></div>
<div class="fcard"><span class="flabel">Bonds: they expire</span><p>What matures has to be replaced: high turnover.</p></div>
<div class="fcard"><span class="flabel">Bonds: few trades</span><p>Dealer market, rare transactions. The index provider often estimates the price from similar bonds.</p></div>
</div>
<p>Therefore replicating a bond index is difficult and expensive: usually only a sample is bought.</p>
<table class="t"><tr><th>Alternative index</th><th>Based on</th><th>What to look out for</th></tr>
<tr><td><b>Commodities</b></td><td>futures contracts, not the goods themselves</td><td>the return contains the risk-free rate, the change in futures price and the <b>roll yield</b>. Weighting varies: one index is mostly oil, another mostly wheat</td></tr>
<tr><td><b>Real estate</b></td><td>appraisals, repeat sales, or prices of listed trusts (REITs)</td><td>the first two are smoothed, the third moves together with shares</td></tr>
<tr><td><b>Hedge funds</b></td><td>voluntary reports, mostly equal-weighted</td><td>the successful ones report, the unsuccessful fall silent: <b>upward bias</b></td></tr></table>
<viz hedge>`],
      ['ix-prac', 'In practice', 'Choosing a benchmark for a small-company fund', T`
<ol class="steps">
<li><b>The complaint</b><span class="who">investment committee</span><p>“The fund earned 9%, the large index 14%. Should we dismiss the manager?”</p></li>
<li><b>What does the manager buy?</b><span class="who">analyst</span><p>European small companies with a low price-to-book ratio.</p></li>
<li><b>Is the benchmark right?</b><span class="who">analyst</span><p>No: the large index consists of large companies of the whole world. The manager could not even have bought them.</p></li>
<li><b>A better one</b><span class="who">index provider’s methodology</span><p>European small-cap value index, float-adjusted, net dividends reinvested. Return: 6.5%.</p></li>
<li><b>Control</b><span class="who">data of four years</span><p>70% of the fund’s shares are also in this index, and the tracking of movements is close.</p></li>
<li><b>Conclusion</b><span class="who">committee</span><p>The manager was 2.5 points better than what they were hired for. That small companies had a weaker year was the consequence of the committee’s own decision.</p></li>
</ol>`],
    ],
    deals: {
      recon: { w: 720, h: 200, aria: 'What happens when the composition of an index changes', nodes: { I: { x: 110, y: 90, label: 'Index provider', sub: 'announces the change', kind: 'bank', w: 170 }, F: { x: 360, y: 90, label: 'Index funds', sub: 'must follow it', kind: 'me', w: 150 }, N: { x: 610, y: 45, label: 'Share added', sub: 'price ↑', w: 140 }, O: { x: 610, y: 150, label: 'Share deleted', sub: 'price ↓', w: 140 } },
        edges: [{ from: 'I', to: 'F', label: 'new list', color: 'c1' }, { from: 'F', to: 'N', label: 'buys', color: 'c3' }, { from: 'F', to: 'O', label: 'sells', color: 'c2' }],
        caption: 'Index funds all have to trade on the same day, in the same direction. The price of this is paid by their investors, but it does not appear anywhere as a cost.' },
    },
    viz: { weights: vizW, split: vizDiv, tot: vizTot, reb: vizReb, hedge: vizHf },
    qa: [
      ['Compare price, equal and capitalization weighting.', 'With price weighting the weight is proportional to the share price; it is simple, but the price says nothing about size, and a split changes the weights. With equal weighting every return counts equally; this overweights small companies and requires frequent rebalancing. With capitalization weighting the weight corresponds to the company’s share of total market value, so it reflects investors’ total wealth and does not have to be adjusted for splits. Its disadvantage is that shares which have risen in price get ever more weight.', ['price arbitrary', 'small-cap tilt', 'total wealth', 'overvaluation risk']],
      ['Why are float-adjusted weights used?', 'Because the shares of founders, governments and strategic owners are practically not for sale. If they were counted, index funds would have to buy more of the company than is available, which would raise its price. Float-adjusted weights show the market accessible to investors. Free float in the narrower sense also excludes shares that foreigners may not buy.', ['closely held shares', 'investable', 'foreign restrictions']],
      ['What is the difference between rebalancing and reconstitution?', 'Rebalancing restores target weights with unchanged constituents, and is important mainly for equal-weighted indexes, because their weights drift with prices. Reconstitution changes the constituents themselves: securities that no longer meet the criteria are removed and new ones added. In the case of the latter the price of the added share usually rises and that of the deleted one falls, because index funds have to trade.', ['weights', 'constituents', 'equal weighting', 'price effect']],
      ['Why is it harder to construct and replicate bond indexes than equity indexes?', 'There are many more bonds than shares, and they are of many kinds by issuer, maturity, rating and option. They mature, so turnover is high. They are traded by dealers, often rarely, so the index provider has to rely on dealers’ quotes or estimates. Because of illiquidity and trading costs, buying the whole index is expensive or impossible; managers use samples.', ['large universe', 'turnover', 'dealer market', 'illiquidity']],
      ['What should an investor know about hedge fund and commodity indexes?', 'Hedge funds report voluntarily. Successful ones do so willingly, unsuccessful ones stop, therefore the index is biased upwards, and different indexes may differ considerably. Commodity indexes are based on futures: their return deviates from the change in the spot price because of the risk-free return and the roll yield. In addition weighting is not uniform, so one index may actually be a bet on energy.', ['voluntary reporting', 'upward bias', 'futures not spot', 'different weights']],
    ],
    probs: [
      ['Three indexes for three shares', 'Prices at the beginning: 50, 25, 5; numbers of shares: 2, 10, 100 million. At the end: 55, 20, 6. Starting value 1,000. Calculate the three indexes.', [
        ['Price-weighted', T`$$\frac{81/3}{80/3}\cdot 1000 = \frac{27.00}{26.67}\cdot 1000 = 1012.5$$`],
        ['Equal-weighted', T`$$\frac{10\% - 20\% + 20\%}{3} = 3.33\%\ \Rightarrow\ 1033.3$$`],
        ['Capitalization-weighted', T`$$\frac{110 + 200 + 600}{100 + 250 + 500} = \frac{910}{850} = 1.0706\ \Rightarrow\ 1070.6$$`],
        ['Interpretation', 'The third share is the largest company, though its price is the lowest.']]],
      ['Divisor after a split', 'A price-weighted index contains three shares: 90, 30, 60; the divisor is 3. The first one is split 2 for 1. What is the new divisor? The next day prices are 48, 30, 57: what is the index?', [
        ['Index before', T`$$\frac{180}{3} = 60$$`],
        ['New divisor', T`$$\frac{45 + 30 + 60}{d} = 60\ \Rightarrow\ d = 2.25$$`],
        ['Next day', T`$$\frac{48 + 30 + 57}{2.25} = 60.0$$`],
        ['Interpretation', '+3 for one share and −3 for another cancel each other.']]],
      ['Total return', 'An index portfolio starts at 4,000 (million), ends at 4,180, and has paid 90 in dividends. What are the two returns? What is the value of the total return index if it was 250?', [
        ['Price return', T`$$\frac{180}{4000} = 4.50\%$$`],
        ['Total return', T`$$\frac{180 + 90}{4000} = 6.75\%$$`],
        ['Index', T`$$250\cdot 1.0675 = 266.9$$`]]],
      ['Fundamental weighting', 'Two companies: A with earnings 40, P/E 30; B with earnings 60, P/E 10. What are their weights by capitalization and by earnings? A falls by 20%, B rises by 10%: what are the two index returns?', [
        ['Capitalization', T`$$A: 1200,\quad B: 600\ \Rightarrow\ 66.7\%,\ 33.3\%$$`],
        ['By earnings', T`$$40\%,\ 60\%$$`],
        ['Return', T`$$0.667\cdot(-20\%) + 0.333\cdot 10\% = -10.0\%$$ $$0.4\cdot(-20\%) + 0.6\cdot 10\% = -2.0\%$$`],
        ['Interpretation', 'If expensive shares fall, fundamental weighting gains. If they go on rising, it lags.']]],
    ],
    mcq: [
      ['Which index can be matched by buying one share of each company?', ['Price-weighted', 'Equal-weighted', 'Capitalization-weighted'], 0, 'The value of the portfolio is the sum of prices.'],
      ['Which index needs the most frequent rebalancing?', ['Price-weighted', 'Equal-weighted', 'Capitalization-weighted'], 1, 'Weights shift with every price movement.'],
      ['A 3-for-1 split changes the weight of the share in an index weighted by:', ['price', 'capitalization', 'float-adjusted capitalization'], 0, 'Capitalization is not affected by a split.'],
      ['The total return index compared with the price index of the same constituents, if there are dividends:', ['is always higher after the start', 'is always lower', 'may be either'], 0, 'Income is added.'],
      ['The risk of capitalization weighting is that:', ['overvalued shares get more weight', 'small companies get too much weight', 'it has to be adjusted for splits'], 0, 'The weight grows with price.'],
      ['Fundamental weighting compared with capitalization weighting has:', ['a value tilt', 'a growth tilt', 'a momentum effect'], 0, 'Shares with a low P/E get greater weight.'],
      ['Shares held by the founding family are left out of the weight in:', ['float-adjusted weighting', 'equal weighting', 'price weighting'], 0, 'They are not on the market.'],
      ['Replacing a bankrupt company in the index is:', ['rebalancing', 'reconstitution', 'adjustment of the divisor'], 1, 'The list changes.'],
      ['Index returns in three periods: 2%, −1%, 3%. Total:', ['4.00%', '4.01%', '4.10%'], 1, T`$1.02\cdot 0.99\cdot 1.03 = 1.0401$.`],
      ['Which is typical of bond indexes?', ['Low turnover', 'Prices often estimated', 'Fewer constituents than in equity indexes'], 1, 'Many bonds are hardly traded.'],
      ['Commodity indexes follow:', ['spot prices', 'futures contracts', 'shares of mining companies'], 1, 'Hence the roll yield.'],
      ['The return of hedge fund indexes is usually biased:', ['upwards', 'downwards', 'not at all'], 0, 'Losers do not report.'],
    ],
    sum: {
      formulas: [
        ['price-weighted index', T`$\dfrac{\sum P_i}{\text{divisor}}$`, 'the divisor is adjusted at a split'],
        ['equal-weighted return', T`$\dfrac1n\sum R_i$`, 'simple average'],
        ['capitalization-weighted index', T`$\dfrac{\sum P_{i,1}Q_i}{\sum P_{i,0}Q_i}\cdot I_0$`, 'with float: tradable shares in place of Q'],
        ['total return', T`$\dfrac{V_1 - V_0 + \text{income}}{V_0}$`, 'income means dividend and interest'],
        ['linking', T`$V_0\prod(1 + R_t)$`, 'multiply, do not add'],
      ],
      mistakes: [['Adjusting a capitalization-weighted index for a split.', 'It needs no adjustment.'], ['Calculating equal weighting from the average of prices.', 'The average of returns is needed.'], ['Confusing rebalancing with reconstitution.', 'Weights or list.'], ['Comparing a fund with a price index.', 'The total return index is right.'], ['Adding returns of periods.', 'They have to be linked by multiplication.']],
      terms: [['constituent', 'member of an index'], ['divisor', 'ensures continuity'], ['float', 'shares that can be bought'], ['value tilt', 'cheap shares get more weight'], ['style index', 'by size, value or growth'], ['roll yield', 'return from replacing expiring futures'], ['survivorship bias', 'only survivors are counted'], ['benchmark', 'standard of comparison']],
      goals: [['Describing an index; value, price and total return', '<a href="#ix-ret">Part 1</a>, P3'], ['Choices in construction and management', '<a href="#ix-ret">Part 1</a>'], ['Weighting methods, their value and return', '<a href="#ix-w">Part 2</a>, T1, T2, P1, P2, P4'], ['Rebalancing and reconstitution', '<a href="#ix-man">Part 3</a>, T3'], ['Uses of indexes', '<a href="#ix-man">Part 3</a>, <a href="#ix-prac">Practice</a>'], ['Types of equity indexes', '<a href="#ix-type">Part 4</a>'], ['Bond and alternative indexes', '<a href="#ix-alt">Part 5</a>, T4, T5']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The Equity topic of 2027 has been rebuilt; its new modules are in separate chapters.',
    },
    defs: { V0: ['Starting value', ''], I0: ['Starting index value', ''], phi: ['Density of the standard normal distribution', ''] },
    symbols: [['V_0', 'V0'], ['I_0', 'I0'], [T`\varphi`, 'phi']],
    terms: [['P/E', 'Price divided by earnings per share.'], ['beta', 'Sensitivity to the movement of the market.'], ['asset allocation', 'Dividing money among asset classes.'], ['roll yield', 'Gain or loss when an expiring futures contract is replaced by the next one.'], ['contrarian', 'Buys what has fallen, sells what has risen.'], ['momentum effect', 'What has risen gets more weight.'], ['tilt', 'Greater weight than in the market.'], ['Repeat sales', 'Successive selling prices of the same property.'], ['appraisals', 'Estimates by experts.']],
  });
})();
