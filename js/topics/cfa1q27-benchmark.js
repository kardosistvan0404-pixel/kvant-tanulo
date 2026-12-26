/* CFA Level I 2027 · Quantitative Methods · Module 3: Benchmarking Returns
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, root: solve } = KT.tools;

  function vizTime(root) {
    const f = frame(root, 'When did the client pay in?', 'A fund earns +20%, −10%, +15% and +3% in four years. The client starts with 100, and pays in once more, at the end of one of the years.');
    const D = slider(f.ctr, { label: 'Second payment', min: 0, max: 400, step: 10, value: 200, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'At the end of year', min: 1, max: 3, step: 1, value: 1, format: n0 }, upd);
    const R = [0.2, -0.1, 0.15, 0.03];
    function upd() {
      const V = [[0, 100]]; let v = 100; R.forEach((r, i) => { v *= 1 + r; V.push([i + 1, v]); if (i + 1 === k.value && D.value) { v += D.value; V.push([i + 1, v]); } });
      const g = R.reduce((p, r) => p * (1 + r), 1), tw = g ** 0.25 - 1, npv = r => -100 - D.value / (1 + r) ** k.value + v / (1 + r) ** 4, mw = solve(npv, -0.5, 1);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 4], label: 'Year', format: n0, ticks: 4 }, y: { domain: [0, Math.max(...V.map(p => p[1])) * 1.1], label: 'Value of the account', format: n0 }, series: [{ type: 'line', data: V, color: C1, width: 3 }, { type: 'points', data: V, color: C1, r: 5 }, ...(D.value ? [{ type: 'vline', value: k.value, color: C4 }] : [])] });
      f.out.innerHTML = `<span>Time-weighted: <b>${p2(tw)}</b> a year</span><span>Money-weighted: <b>${p2(mw)}</b> a year</span><span>Effect of timing: <b>${(mw - tw >= 0 ? '+' : '') + p2(mw - tw)}</b></span>`;
      explain(f.calc, [
        ['Time-weighted: the yearly returns chained, regardless of the size of the account:', T`(1.20\cdot 0.90\cdot 1.15\cdot 1.03)^{1/4} - 1 = ${F(g, 4)}^{1/4} - 1 = ${P(tw, 2)}`],
        ['Value of the account at the end:', T`${F(v, 1)}`],
        ['Money-weighted: the rate at which the present value of all payments is zero:', T`-100 - \frac{${D.value}}{(1 + r)^{${k.value}}} + \frac{${F(v, 1)}}{(1 + r)^4} = 0\ \Rightarrow\ r = ${P(mw, 2)}`],
        [Math.abs(mw - tw) < 5e-5 ? 'Without a payment in between, the two are equal.' : mw < tw ? 'Much money arrived before a weak period, so the client did worse than the fund.' : 'Much money arrived before a good period, so the client did better than the fund.', null],
      ]);
    }
    upd();
  }

  function vizWeight(root) {
    const f = frame(root, 'Three shares, three indexes', 'Opening prices 80, 40 and 20. Number of shares 10, 50 and 40. How much did “the market” earn?');
    const N = ['A (price 80)', 'B (price 40)', 'C (price 20)'], S = [0.1, -0.05, 0.15].map((v, i) => slider(f.ctr, { label: N[i], min: -0.3, max: 0.3, step: 0.01, value: v, format: p0 }, upd));
    function upd() {
      const p = [80, 40, 20], q = [10, 50, 40], r = S.map(s => s.value), P1 = p.map((x, i) => x * (1 + r[i])), pw = P1.reduce((a, b) => a + b) / 140 - 1, cap = P1.reduce((a, x, i) => a + x * q[i], 0) / 3600 - 1, ew = (r[0] + r[1] + r[2]) / 3, k = 45 / 0.3, row = (l, v, c) => ({ label: l, off: 50 + Math.min(v, 0) * k, w: Math.abs(v) * k, color: c, text: p2(v) });
      f.plot.innerHTML = table(['Share', 'Weight by price', 'Weight by market value', 'Equal weight'], ['A', 'B', 'C'].map((n, i) => [n, p1(p[i] / 140), p1(p[i] * q[i] / 3600), '33.3%'])) + bars([row('Price-weighted', pw, C4), row('Market-cap', cap, C1), row('Equal-weighted', ew, C3)]);
      f.out.innerHTML = `<span>Difference between the largest and the smallest: <b>${n2(100 * (Math.max(pw, cap, ew) - Math.min(pw, cap, ew)))}</b> percentage points</span>`;
      explain(f.calc, [
        ['Price-weighted: sum of the prices after and before:', T`\frac{${P1.map(x => F(x, 1)).join(' + ')}}{140} - 1 = ${P(pw, 2)}`],
        ['Market capitalization: price times number of shares:', T`\frac{${P1.map((x, i) => F(x * q[i], 0)).join(' + ')}}{3600} - 1 = ${P(cap, 2)}`],
        ['Equal weight: simple average of the returns:', T`\frac{${r.map(x => PP(x, 0)).join(' + ')}}{3} = ${P(ew, 2)}`],
      ]);
    }
    upd();
  }

  function vizReb(root) {
    const f = frame(root, 'When does rebalancing pay?', 'Two shares, 50 invested in each. One investor restores equal weights every year, the other does not touch them.');
    const m = slider(f.ctr, { label: 'Market', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'trend: A always better' : 'reversal: they take turns' }, upd);
    const x = slider(f.ctr, { label: 'Yearly difference from the average', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of rebalancing', min: 0, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    function upd() {
      const mu = 0.06; let a = 50, b = 50, r = 100; const H = [[0, 100]], E = [[0, 100]];
      for (let t = 1; t <= 10; t++) { const s = m.value ? 1 : t % 2 ? 1 : -1, ra = mu + s * x.value, rb = mu - s * x.value; a *= 1 + ra; b *= 1 + rb; r *= (1 + (ra + rb) / 2) * (1 - c.value); H.push([t, a + b]); E.push([t, r]); }
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [60, Math.max(a + b, r, 200) * 1.05], label: 'Wealth', format: n0 }, legend: [{ label: 'rebalanced yearly', color: C3 }, { label: 'left alone', color: C1 }], series: [{ type: 'line', data: E, color: C3, width: 3 }, { type: 'line', data: H, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Rebalanced: <b>${n1(r)}</b></span><span>Left alone: <b>${n1(a + b)}</b></span><span>Weight of A at the end, if left alone: <b>${p0(a / (a + b))}</b></span>`;
      explain(f.calc, [
        ['With equal weights the return is the average every year, minus the cost:', T`100\cdot\left[1.06\cdot(1 - ${F(c.value, 3)})\right]^{10} = ${F(r, 1)}`],
        ['Left alone, each share grows separately:', T`${F(a, 1)} + ${F(b, 1)} = ${F(a + b, 1)}`],
        [m.value ? 'In a lasting trend rebalancing always sells the better one: it falls behind. A capitalization-weighted index follows the winner by itself.' : 'If they take turns, rebalancing sells the expensive and buys the cheap one: this is where the extra comes from.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/benchmark',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 3',
    title: 'Benchmarking Returns',
    lead: '“My manager is bad: the fund earned 8%, and I am at zero.” Is the client right? It turns out that the money came at the wrong time, and it was not the manager who decided that. This module is about fair comparison: how to separate the manager’s merit from the client’s timing, and what kind of yardstick to hold beside it.',
    tex: T`1 + \htmlClass{c-beta}{TWR} = \prod_i(1 + r_i),\qquad \sum_t\frac{CF_t}{(1 + \htmlClass{c-prem}{MWR})^t} = 0`,
    legend: [['c-beta', 'result of the manager'], ['c-prem', 'result of the client']],
    story: [
      ['bm-two', '<path d="M12 50 L36 26 L58 40 L82 16 L108 24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M58 40 V8 M50 16 L58 6 L66 16" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Two returns', 'Manager and client'],
      ['bm-index', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="12" y="34" width="14" height="20"/><rect x="32" y="22" width="14" height="32"/><rect x="52" y="40" width="14" height="14"/></g><path d="M74 38 H88" stroke="currentColor" stroke-width="3"/><circle cx="102" cy="38" r="11" fill="var(--hero-accent)"/>', 'Index', 'A market in one number'],
      ['bm-weight', '<path d="M60 10 V56 M20 18 H100" stroke="currentColor" stroke-width="3"/><path d="M8 40 L20 18 L32 40 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M80 46 L100 18 L118 46 Z" fill="var(--hero-accent)"/>', 'Weighting', 'An investment decision'],
      ['bm-keep', '<path d="M34 20 A28 24 0 0 1 90 26 M86 44 A28 24 0 0 1 30 38" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M92 12 V28 H76 M28 52 V36 H44" fill="none" stroke="currentColor" stroke-width="3"/>', 'Maintenance', 'Divisor, rebalancing'],
    ],
    secs: [
      ['bm-theory', 'Theory', 'Theory: what is a fair comparison?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>External cash flow</b><p>What the client pays in or takes out. A dividend reinvested in the fund is not one.</p></div>
<div><b>Benchmark</b><p>A basis of comparison chosen in advance, measurable and investable.</p></div>
<div><b>Index</b><p>A single number that condenses the value of a market segment.</p></div>
<div><b>Divisor</b><p>A number that keeps the index from jumping because of technical changes.</p></div>
<div><b>Free float</b><p>Shares that are really traded, without the founders’ holding.</p></div>
<div><b>Price index</b><p>Only price changes.</p></div>
<div><b>Total return index</b><p>Income reinvested as well.</p></div>
<div><b>Rebalancing, reconstitution</b><p>Restoring weights, and changing the list of members.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In <b>1884</b> the journalist Charles Dow added up the prices of eleven shares, nine of them railways, on a piece of paper, and divided the sum by eleven. This was the first share index. There was no computer, so simplicity was important: this is why the price-weighted method survived. The time-weighted return comes from a different world: in the 1960s American pension funds began to ask which of their managers were good. Since they themselves decided when to give them money, a measure had to be found from which this disappeared. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: who is responsible for what?</h3>
<p>A return is the result of two decisions: <b>what</b> the money was invested in, and <b>when</b> it was there. If the manager decided only the first, the second must not be charged to them.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. For the time-weighted return we know the market value at every cash flow.</b> On private markets there is no daily price, so only an estimate can be given.</p>
<p><b>2. The money-weighted return uses one constant rate.</b> If the cash flows change sign several times, there may be more than one solution, or none.</p>
<p><b>3. An index trades without costs and taxes.</b> A real index fund therefore usually falls slightly behind.</p>
<p><b>4. The benchmark resembles the strategy.</b> A fund of small companies must not be compared with an index of large ones, even if this flatters it.</p>
</div>`],
      ['bm-two', 'Two returns', 'Time-weighted and money-weighted return', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Time-weighted (TWR)</span>$$\footnotesize 1 + TWR = \prod_i\frac{V_i^{before}}{V_{i-1}^{after}}$$</div>
<div class="fcard"><span class="flabel">Money-weighted (MWR)</span>$$\footnotesize\sum_{t=0}^{n}\frac{CF_t}{(1 + MWR)^t} = 0$$</div>
</div>
<p>$V$ is the value of the portfolio before and after a cash flow. At every external cash flow we close a sub-period, and then multiply the sub-periods. The amount paid in drops out. The money-weighted return is an internal rate of return (IRR): the period with more money has a larger weight.</p>
<deal flows>
<viz time>
<table class="t"><tr><th></th><th>Time-weighted</th><th>Money-weighted</th></tr>
<tr><td>What does it measure?</td><td>decisions of the manager</td><td>result of the investor</td></tr>
<tr><td>Does the time of payments matter?</td><td>no</td><td>yes</td></tr>
<tr><td>Data needed</td><td>value at every cash flow</td><td>cash flows, opening and closing value</td></tr>
<tr><td>When to use for a manager?</td><td>listed funds, mandates</td><td>if the manager decides when to call the money: private equity, private debt, real estate development</td></tr></table>
<div class="box key"><p>Large payment <b>before a good</b> period: MWR &gt; TWR. <b>Before a bad</b> one: MWR &lt; TWR. No payment: they are equal.</p></div>`],
      ['bm-index', 'Index', 'How is an index built?', T`
<ol class="steps">
<li><b>Goal</b><p>Which market should it show? Country, size, industry, style.</p></li>
<li><b>Members</b><p>Which securities, and how many? All of them, or a representative sample.</p></li>
<li><b>Weighting</b><p>How much should each count?</p></li>
<li><b>Calculation</b><p>Price or total return, with a divisor.</p></li>
<li><b>Maintenance</b><p>Rebalancing and reconstitution, at fixed times.</p></li>
</ol>
<div class="fgrid">
<div class="fcard"><span class="flabel">Value of a price index</span>$$\footnotesize I_t = \frac{\sum_i Q_i P_{i,t}}{D}$$</div>
<div class="fcard"><span class="flabel">Total return</span>$$\footnotesize R = \frac{I_1 - I_0 + Inc}{I_0}$$</div>
</div>
<p>$Q_i$ is the number of shares counted, $P_{i,t}$ is the price, $D$ is the divisor, $Inc$ is the income expressed in index points.</p>
<div class="box warn"><p>Never compare the total return of a fund with a <b>price</b> index. Over decades reinvested dividends make up a huge part, so practically everyone would beat the price index.</p></div>`],
      ['bm-weight', 'Weighting', 'Weighting is an investment decision', T`
<viz weight>
<table class="t"><tr><th>Method</th><th>What does it embody?</th><th>Bias</th></tr>
<tr><td><b>Price</b></td><td>one of every share</td><td>towards a high price, which means nothing</td></tr>
<tr><td><b>Market capitalization</b></td><td>owning the market as a whole; usually based on free float</td><td>towards large companies and those that have risen</td></tr>
<tr><td><b>Equal</b></td><td>the same money in every share</td><td>towards small companies; much trading</td></tr>
<tr><td><b>Fundamental</b></td><td>by economic size: revenue, profit, book value</td><td>towards cheap (value) shares</td></tr></table>
<p>Capitalization weighting is <b>self-maintaining</b>: if a price rises, its weight rises by itself, and there is nothing to trade. The price for this is concentration.</p>`],
      ['bm-keep', 'Maintenance', 'Divisor, rebalancing, reconstitution', T`
<div class="fgrid"><div class="fcard"><span class="flabel">New divisor</span>$$D' = D\cdot\frac{\sum\text{new values}}{\sum\text{old values}}$$</div></div>
<p>The only task of the divisor is that an event which does not change investors’ wealth should not move the index either. Such events are a share split (in a price-weighted index) and a change of members. In a capitalization-weighted index a split causes no problem: the price is halved, the number of shares is doubled, the product is the same.</p>
<viz reb>
<div class="compare">
<div><b>Rebalancing</b><p>The members stay, the weights are restored. With equal weights we sell those that performed above average.</p></div>
<div><b>Reconstitution</b><p>The members change. The price of new entrants often rises even before the date of change, because index funds have to buy.</p></div>
</div>`],
      ['bm-prac', 'In practice', 'How is it done in practice? A complaint is examined', T`
<p>Mr. Olsen writes to his bank: “Your fund has earned 8% in two years according to the website. I got back exactly what I had put in. Where is my money?”</p>
<ol class="steps">
<li><b>Collecting the data</b><span class="who">complaints officer</span><p>Start: 100 thousand. First year +20%. At the end of the year he paid in 80 thousand. Second year −10%. Final value: 180 thousand.</p></li>
<li><b>Return of the fund</b><p>$1.2\cdot 0.9 - 1 = 8\%$ in two years, 3.92% a year. The website is right.</p></li>
<li><b>Return of the client</b><p>Paid in: 180, got back: 180. Money-weighted return: 0%. The client is also right.</p></li>
<li><b>The reason</b><p>He had 100 thousand in the good year, but 200 thousand in the bad one.</p></li>
<li><b>Comparison of the fund</b><p>The total return index of the category earned 6.5% in the same two years. The manager did well.</p></li>
<li><b>Answer</b><p>With both numbers, a chart, and a proposal: regular monthly payments, so that a single date should not decide.</p></li>
</ol>`],
    ],
    deals: {
      flows: { type: 'cf', n: 2, ticks: ['start', 'year 1', 'year 2'], rowH: 84, left: 180, right: 80, aria: 'Cash flows of the client and value of the fund', rows: [{ name: 'Client', sub: 'pays and receives', flows: [{ t: 0, v: -100, text: '−100', color: 'c2' }, { t: 1, v: -80, text: '−80', color: 'c2' }, { t: 2, v: 180, text: '+180', color: 'c3' }] }, { name: 'One unit of the fund', sub: '+20%, then −10%', flows: [{ t: 0, v: 100, text: '100', color: 'c1' }, { t: 1, v: 120, text: '120', color: 'c1' }, { t: 2, v: 108, text: '108', color: 'c1' }] }], caption: 'The unit of the fund has gained 8%, the client has gained nothing. Both are true.' },
    },
    viz: { time: vizTime, weight: vizWeight, reb: vizReb },
    qa: [
      ['A client says the manager is bad, because they are at zero, although the fund earned 8%. Are they right?', 'Not necessarily. The 8% is time-weighted, it measures the manager’s decisions. The zero is money-weighted, and shows that the client increased their investment after a good and before a bad year. Since the client decided on the payment, the difference is the price of their own timing. The manager should be judged by the time-weighted return, compared with a suitable total return benchmark.', ['time-weighted: manager', 'money-weighted: client', 'timing', 'suitable benchmark']],
      ['When is the money-weighted return suitable for judging a manager?', 'When the manager decides on the timing of the cash flows. In private equity and private debt funds the general partner calls the capital and distributes the proceeds, so timing is a part of their performance. For a listed fund the investors decide, so there the time-weighted return is right.', ['who decides on timing', 'private equity', 'listed funds']],
      ['Compare price, capitalization and equal weighting.', 'A price-weighted index holds one of each share, so an expensive share has a larger effect without economic reason. Capitalization weighting represents owning the entire market, maintains itself, but gives a large weight to large and risen companies. Equal weighting gives everybody the same role, so it leans towards small companies, and needs frequent, costly rebalancing.', ['price: arbitrary', 'capitalization: self-maintaining, concentrated', 'equal: small companies, trading']],
      ['What is the divisor for?', 'It keeps the index value continuous when a change occurs that does not affect the wealth of investors, such as a share split in a price-weighted index, or the replacement of a member. The new divisor is the old one times the ratio of the sum of values after and before the change. The index is then the same immediately before and after.', ['continuity', 'split, replacement', 'ratio of sums']],
      ['Why should a fund be compared with a total return index?', 'The fund receives dividends and interest, and these are part of its return. A price index does not contain them, so it is lower, especially in the long run. Comparison with it would make the fund look better than it is. A proper benchmark is chosen in advance, measurable, investable, and similar in strategy.', ['income is included', 'long-run difference', 'chosen in advance', 'similar strategy']],
    ],
    probs: [
      ['Time-weighted return', 'Sub-period returns are +5%, −4% and +8% in one year. What is the time-weighted return?', [
        ['Chaining', T`$$1.05\cdot 0.96\cdot 1.08 - 1 = 8.86\%$$`],
        ['Note', 'This is for one year, so there is nothing to annualize. The amounts paid in do not matter.']]],
      ['Money-weighted return', 'Start 200, another 50 paid in at the end of year 1, 30 taken out at the end of year 2, closing value 260 at the end of year 3. What is the MWR?', [
        ['Equation', T`$$-200 - \frac{50}{1 + r} + \frac{30}{(1 + r)^2} + \frac{260}{(1 + r)^3} = 0$$`],
        ['Trial', T`$$r = 5\%:\ +4.2,\qquad r = 6\%:\ -2.2$$`],
        ['Result', T`$$r\approx 5.65\%$$ With a financial calculator: CF0 = −200, CF1 = −50, CF2 = 30, CF3 = 260, IRR.`]]],
      ['Three indexes', 'Prices 80, 40, 20 become 88, 38, 23. Number of shares 10, 50, 40. Return of the price-, capitalization- and equal-weighted index?', [
        ['Price', T`$$\frac{149}{140} - 1 = 6.43\%$$`],
        ['Capitalization', T`$$\frac{880 + 1900 + 920}{800 + 2000 + 800} - 1 = \frac{3700}{3600} - 1 = 2.78\%$$`],
        ['Equal', T`$$\frac{10 - 5 + 15}{3} = 6.67\%$$`]]],
      ['Share split', 'After this the share with a price of 88 is split in two. The divisor of the price-weighted index was 3. What should it be?', [
        ['Index before', T`$$\frac{149}{3} = 49.67$$`],
        ['New sum', T`$$44 + 38 + 23 = 105$$`],
        ['New divisor', T`$$3\cdot\frac{105}{149} = 2.114,\qquad \frac{105}{2.114} = 49.67$$`]]],
      ['Rebalancing', 'Equal weights, 100 in each of three shares. Returns +20%, 0%, −10%. What has to be traded?', [
        ['Values', T`$$120,\ 100,\ 90\ \text{; total } 310,\ \text{target } 103.33$$`],
        ['Trades', T`$$-16.67,\quad +3.33,\quad +13.33$$`],
        ['Meaning', 'We sell the winner, and buy the loser.']]],
    ],
    mcq: [
      ['Large payment before a bad year. Which one is true?', ['MWR < TWR', 'MWR = TWR', 'MWR > TWR'], 0, 'The bad year has a larger weight.'],
      ['Which weighting needs the most trading?', ['Price', 'Capitalization', 'Equal'], 2, 'Every price movement pushes it away from equality.'],
      ['Which is better for judging a venture capital fund?', ['Money-weighted return', 'Price index', 'Time-weighted return'], 0, 'The manager decides on the timing of cash flows.'],
      ['Which one is an external cash flow?', ['Dividend reinvested by the fund', 'Additional payment of the client', 'Interest received by the fund'], 1, 'Only what crosses the border of the account.'],
      ['An index rises from 1,000 to 1,040, income is 20 points. Total return:', ['4%', '6%', '2%'], 1, '(40 + 20)/1000.'],
      ['Which index needs a new divisor at a share split?', ['Price-weighted', 'Capitalization-weighted', 'Neither'], 0, 'The product of price and number does not change.'],
      ['A company has 100 million shares, 40% belongs to the founder. A free-float index counts:', ['100 million', '60 million', '40 million'], 1, 'Only freely traded ones.'],
      ['A capitalization-weighted index is biased towards:', ['small companies', 'shares that have risen in value', 'shares with a high price'], 1, 'Its weight increases with the price.'],
      ['Equal weighting beats a buy-and-hold strategy when:', ['one share keeps rising', 'relative performance keeps reversing', 'nothing changes'], 1, 'It sells expensive and buys cheap.'],
      ['Changing the members of an index is called:', ['rebalancing', 'reconstitution', 'splitting'], 1, 'Rebalancing only restores weights.'],
      ['Fundamental weighting leans towards:', ['value shares', 'growth shares', 'shares with a high price'], 0, 'Weight is independent of the market price, so cheap shares get more.'],
      ['If there is no cash flow in between, then:', ['TWR = MWR', 'TWR > MWR', 'TWR < MWR'], 0, 'There is no timing effect.'],
    ],
    sum: {
      formulas: [['judging the manager', T`$\prod(1 + r_i) - 1$`, 'new sub-period at every cash flow'], ['the client’s own result', T`$\sum\dfrac{CF_t}{(1 + r)^t} = 0$`, 'payments in are negative'], ['price-weighted index', T`$\sum P/D$`, 'split: new divisor'], ['capitalization weight', T`$\dfrac{P_iQ_i}{\sum P_jQ_j}$`, 'free float'], ['total return', T`$\dfrac{I_1 - I_0 + Inc}{I_0}$`, 'income too']],
      mistakes: [['Judging a listed fund’s manager by the MWR.', 'The client decided on the timing.'], ['Comparing with a price index.', 'A total return index is needed.'], ['Correcting the divisor of a cap-weighted index at a split.', 'It is not necessary.'], ['Treating reinvested dividends as a cash flow.', 'They stay within the account.']],
      terms: [['time-weighted return', 'chained returns of sub-periods'], ['money-weighted return', 'IRR of the client’s cash flows'], ['divisor', 'keeps the index continuous'], ['free float', 'shares really traded'], ['rebalancing', 'restoring weights'], ['reconstitution', 'changing members']],
      goals: [['Money- and time-weighted returns', '<a href="#bm-two">Part 1</a>, T1–T2, P1–P2'], ['Weighting methods, index values and returns', '<a href="#bm-index">Part 2</a>, <a href="#bm-weight">Part 3</a>, <a href="#bm-keep">Part 4</a>, T3–T5, P3–P5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. In 2026 indexes belong to equities (<a href="#/cfa1eq/indexes">Security Market Indexes</a>), and the two returns to <a href="#/cfa1/rates">Rates and Returns</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { tw: ['Time-weighted return', 'Independent of payments.'], mw: ['Money-weighted return', 'Internal rate of return.'], cf: ['Cash flow', 'In: negative, out: positive.'], V: ['Value of the portfolio', ''], D: ['Divisor', ''], Q: ['Number of shares counted', ''], P: ['Price', ''], I: ['Value of the index', ''], inc: ['Income', 'In index points.'] },
    symbols: [[/(?<![A-Za-z\\])TWR/, 'tw'], [/(?<![A-Za-z\\])MWR/, 'mw'], [/CF_t/, 'cf'], [/V_\{?i(-1)?\}?/, 'V'], [/Q_[ij]/, 'Q'], [/P_\{i,t\}|P_[ij]/, 'P'], [/(?<![A-Za-z\\])I_[t01]/, 'I'], [/(?<![A-Za-z\\])Inc/, 'inc'], ['D', 'D']],
    terms: [['share split', 'Several new shares in place of one, at a proportionally lower price.'], ['general partner', 'The manager of a private fund.'], ['mandate', 'The agreed rules of managing a portfolio.'], ['internal rate of return', 'The rate at which the present value of all cash flows is zero.']],
  });
})();
