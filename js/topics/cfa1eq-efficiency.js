/* CFA Level I · Equity Investments · Reading 41: Market Efficiency
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace, rng } = KT.tools;

  function vizNews(root) {
    const f = frame(root, 'Good news arrives: how fast does the price react?', 'The share is worth 100. On day 0 it turns out that its value has risen. Set how the market processes this.');
    const v = slider(f.ctr, { label: 'New value', min: 85, max: 125, step: 1, value: 112, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'First-day reaction, part of the news', min: 0.2, max: 1.8, step: 0.05, value: 0.5, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Speed of correction per day', min: 0.05, max: 0.6, step: 0.05, value: 0.15, format: p0 }, upd);
    function upd() {
      const D = v.value - 100, pr = t => t < 0 ? 100 : v.value + D * (k.value - 1) * (1 - h.value) ** t, X = [], P1 = pr(0), g = v.value / P1 - 1; for (let t = -5; t <= 15; t++) X.push([t, pr(t)]);
      const lo = Math.min(100, v.value, P1) - 5, hi = Math.max(100, v.value, P1) + 5;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [-5, 15], label: 'Days from the news', format: an }, y: { domain: [lo, hi], label: 'Price', format: an }, legend: [{ label: 'Price', color: C4 }, { label: 'Value', color: C3 }], series: [{ type: 'line', data: [[-5, 100], [0, 100], [0, v.value], [15, v.value]], color: C3, width: 2.5, dash: '6 4' }, { type: 'line', data: X.filter(q => q[0] < 0).concat([[-0.01, 100]], X.filter(q => q[0] >= 0)), color: C4, width: 3 }, { type: 'points', data: [[0, P1]], color: C1, r: 7 }] });
      const kind = Math.abs(k.value - 1) < 0.03 ? 'efficient: the whole news at once' : k.value < 1 ? 'underreaction, then drift' : 'overreaction, then reversal';
      f.out.innerHTML = `<span>First-day price: <b>${n1(P1)}</b></span><span><b>${kind}</b></span><span>Return for those entering at the end of day 0: <b>${p1(g)}</b></span>`;
      explain(f.calc, [
        ['First-day price:', T`100 + ${F(k.value)}\cdot ${FP(D, 0)} = ${F(P1, 1)}`],
        ['After five days:', T`${v.value} + ${FP(P1 - v.value, 1)}\cdot ${F(1 - h.value)}^5 = ${F(pr(5), 1)}`],
        ['What can still be earned after the publication of the news:', T`\frac{${v.value}}{${F(P1, 1)}} - 1 = ${P(g, 1)}`],
        [Math.abs(k.value - 1) < 0.03 ? 'In an efficient market this is zero: by the time you read the news, it is already in the price.' : 'If this happened regularly and predictably, the market would not be semi-strong efficient. In reality those who notice it eliminate it.', null],
      ]);
    }
    upd();
  }

  function vizSnoop(root) {
    const f = frame(root, 'If we search long enough, we will find something', 'Shares are random here: no variable has any connection with returns. We test many variables at the given significance level.');
    const n = slider(f.ctr, { label: 'Variables tested', min: 1, max: 200, step: 1, value: 40, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Significance level', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const r = rng(7), N = n.value, W = 25, pts = [[], []]; for (let i = 0; i < N; i++) { const hit = r() < a.value; pts[hit ? 1 : 0].push([i % W + 0.5, Math.floor(i / W) + 0.5]); }
      const e = N * a.value, q = 1 - (1 - a.value) ** N;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, W], format: () => '' }, y: { domain: [8, 0], format: () => '' }, legend: [{ label: 'No connection found', color: MUTED }, { label: '“Significant” by chance', color: C2 }], series: [{ type: 'points', data: pts[0], color: MUTED, r: 5 }, { type: 'points', data: pts[1], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Expected false discoveries: <b>${n1(e)}</b></span><span>In this sample: <b>${pts[1].length}</b></span><span>Chance of at least one: <b>${p0(q)}</b></span>`;
      explain(f.calc, [
        ['Expected number of false results:', T`${N}\cdot ${F(a.value)} = ${F(e, 1)}`],
        ['Probability of at least one, with independent tests:', T`1 - (1 - ${F(a.value)})^{${N}} = ${P(q, 1)}`],
        ['If only the red ones are published, the literature is full of “market anomalies”. The remedy: an economic explanation first, then a test on a new sample and in several periods.', null],
      ]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'How inefficient can the market remain?', 'A share is mispriced. Whoever trades it pays information and trading costs. Only what is left over is a profit.');
    const m = slider(f.ctr, { label: 'Mispricing', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Position (million)', min: 0.1, max: 20, step: 0.1, value: 5, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Trading cost, both ways together', min: 0, max: 0.03, step: 0.001, value: 0.006, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Cost of information (thousand)', min: 0, max: 200, step: 5, value: 50, format: n0 }, upd);
    function upd() {
      const g = m.value * v.value * 1000, t = c.value * v.value * 1000, r = g - t - i.value, lim = c.value + i.value / (v.value * 1000), k = 90 / Math.max(g, t + i.value, 1);
      f.plot.innerHTML = bars([{ label: 'Gross gain', w: g * k, color: C3, text: n0(g) }, { label: 'Trading', w: t * k, color: C2, text: n0(t) }, { label: 'Information', off: t * k, w: i.value * k, color: C4, text: n0(i.value) }, { label: 'Remains', w: Math.abs(r) * k, color: r >= 0 ? C1 : C2, text: n0(r) }]);
      f.out.innerHTML = `<span>Mispricing below which it is not worth it: <b>${p2(lim)}</b></span><span>${r > 0 ? 'Worth trading, so the mispricing soon disappears' : 'Nobody will correct it, it may remain'}</span>`;
      explain(f.calc, [
        ['Gross gain (thousand):', T`${P(m.value, 2)}\cdot ${F(v.value * 1000, 0)} = ${F(g, 0)}`],
        ['Costs:', T`${P(c.value, 1)}\cdot ${F(v.value * 1000, 0)} + ${i.value} = ${F(t + i.value, 0)}`],
        ['Remains:', T`${F(g, 0)} - ${F(t + i.value, 0)} = ${F(r, 0)}`],
        ['Break-even mispricing:', T`${P(c.value, 1)} + \frac{${i.value}}{${F(v.value * 1000, 0)}} = ${P(lim, 2)}`],
        ['This is why we call a market efficient if nothing is left after costs. Someone must be paid for keeping prices right.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'Good result, falling price?', 'What matters is not the result but the surprise. For simplicity here the price moves by half of the surprise.');
    const e = slider(f.ctr, { label: 'Market expectation of earnings growth', min: -0.2, max: 0.8, step: 0.01, value: 0.4, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Actual earnings growth', min: -0.2, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const s = (1 + a.value) / (1 + e.value) - 1, m = s / 2;
      f.plot.innerHTML = bars([{ label: 'Expected', w: (1 + e.value) * 50, color: MUTED, text: p0(e.value) }, { label: 'Actual', w: (1 + a.value) * 50, color: C1, text: p0(a.value) }, { label: 'Price before', w: 50, color: MUTED, text: '100.0' }, { label: 'Price after', w: 50 * (1 + m), color: m >= 0 ? C3 : C2, text: n1(100 * (1 + m)) }]);
      f.out.innerHTML = `<span>Surprise: <b>${p1(s)}</b></span><span>${Math.abs(s) < 0.005 ? 'No news at all' : s > 0 ? 'Good news' : 'Bad news'}${a.value > 0 && s < -0.005 ? ', although earnings have grown' : ''}</span>`;
      explain(f.calc, [
        ['Surprise compared with expected earnings:', T`\frac{1 + ${FP(a.value)}}{1 + ${FP(e.value)}} - 1 = ${P(s, 1)}`],
        ['Price reaction in this simplified example:', T`\frac{${P(s, 1)}}{2} = ${P(m, 1)}`],
        ['What everybody expects is already in the price.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/efficiency',
    kicker: 'CFA Level I · Equity Investments · Reading 41',
    title: 'Market Efficiency',
    lead: 'Two economists are walking along the street, and one of them notices a banknote on the ground. “Leave it,” says the other. “If it were real, someone would have picked it up by now.” This chapter is about how far the joke is true. Because if it is true, the best investment is the cheapest index fund. But who picks up the banknotes, if everybody thinks like this?',
    tex: T`\htmlClass{c-beta}{\text{actual return}} - \htmlClass{c-prem}{\text{return fair for the risk}} = \text{abnormal return}`,
    legend: [['c-beta', 'what we have earned'], ['c-prem', 'e.g. from the CAPM']],
    story: [
      ['ef-idea', '<path d="M8 46 H52 V16 H112" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M8 50 H52 C66 48 80 26 112 22" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Price and news', 'How fast?'],
      ['ef-form', '<circle cx="60" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="38" r="19" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="44" r="10" fill="var(--hero-accent)"/>', 'Three forms', 'Which information?'],
      ['ef-anom', '<path d="M8 40 L24 34 L40 42 L56 14 L72 40 L88 36 L112 42" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="56" cy="14" r="7" fill="var(--hero-accent)"/>', 'Anomalies', 'Real or by chance?'],
      ['ef-beh', '<circle cx="60" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 34 C54 40 66 40 70 34 M52 24 V26 M68 24 V26" stroke="currentColor" stroke-width="4" fill="none"/><path d="M84 12 L98 6 M86 24 H102 M84 38 L98 46" stroke="var(--hero-accent)" stroke-width="4"/>', 'Behaviour', 'Investors are human'],
    ],
    secs: [
      ['ef-theory', 'Theory', 'Theory: you cannot beat the market, or can you?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Market value</b><p>The price at which it can now be bought.</p></div>
<div><b>Intrinsic value</b><p>What someone knowing every feature of it would pay. Nobody knows it, everyone estimates.</p></div>
<div><b>Informationally efficient market</b><p>The price reflects available information fully, quickly and rationally.</p></div>
<div><b>Abnormal return</b><p>Above the return that is due for the risk.</p></div>
<div><b>Technical analysis</b><p>Forecasts from past prices and trading volumes.</p></div>
<div><b>Fundamental analysis</b><p>Estimates value from reports and the economy.</p></div>
<div><b>Active and passive management</b><p>Trying to beat the market, or buying the whole of it cheaply.</p></div>
<div><b>Anomaly</b><p>A regularity that should not exist in an efficient market.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1900 the French mathematician <b>Louis Bachelier</b> wrote in his doctoral thesis that price changes cannot be predicted. Hardly anyone noticed. In 1970 <b>Eugene Fama</b> made a system of it with the three forms. In 2013 he shared the Nobel Prize with <b>Robert Shiller</b>, who became famous for proving that markets regularly go mad. The committee honoured both, and rightly so. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: competition eats up its own profit</h3>
<p>If everyone knew that the share will rise tomorrow, everyone would buy it today, so it would rise <b>today</b>. A forecast that is known destroys itself. For this, however, some people have to do research constantly, and they do it only if they are paid. So a perfectly efficient market cannot exist: if prices were always right, nobody would check them.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Many participants compete, looking for profit.</b> Where few analysts follow a share, it may be mispriced for longer.</p>
<p><b>2. Information is accessible to all at the same time.</b> Regulations on fair disclosure and insider trading serve this purpose.</p>
<p><b>3. Trading is possible in both directions.</b> If short selling is prohibited, only optimists vote, and the price may stay too high.</p>
<p><b>4. We can measure what return is due for the risk.</b> Every test of efficiency is a test of this model too. This is the <b>joint hypothesis problem</b>: if we find an abnormal return, perhaps only the model is wrong.</p>
</div>`],
      ['ef-idea', 'The concept', 'What is efficiency, and what does it depend on?', T`
<viz news>
<p>In a very efficient market (such as currencies) the whole reaction may take place within a minute. Only <b>unexpected</b> information moves the price:</p>
<viz exp>
<h3>What makes a market more or less efficient?</h3>
<table class="t"><tr><th>Factor</th><th>More efficient, if…</th></tr>
<tr><td><b>Participants</b></td><td>there are many investors and analysts, foreigners may also trade</td></tr>
<tr><td><b>Information</b></td><td>it is plentiful and reaches everyone at the same time. Large exchanges: yes; bonds traded by dealers and emerging markets: less so</td></tr>
<tr><td><b>Limits to trading</b></td><td>there are few of them. Arbitrage and <b>short selling</b> improve prices</td></tr>
<tr><td><b>Costs</b></td><td>information and trading are cheap</td></tr></table>
<viz cost>`],
      ['ef-form', 'The three forms', 'Weak, semi-strong and strong form', T`
<table class="t"><tr><th>Form</th><th>What is in the price?</th><th>What does not work?</th><th>Evidence</th></tr>
<tr><td><b>Weak</b></td><td>all past market data: prices, volumes</td><td>technical analysis</td><td>developed markets: usually holds; some success in emerging ones</td></tr>
<tr><td><b>Semi-strong</b></td><td>the former + all public information</td><td>fundamental analysis from public data as well</td><td>developed markets: mostly holds</td></tr>
<tr><td><b>Strong</b></td><td>the former + private (insider) information</td><td>nothing brings lasting abnormal return, even inside information</td><td>does not hold</td></tr></table>
<div class="box key"><p><b>They contain one another:</b> semi-strong implies weak, because market data are public too. The reverse is not true. If someone earns regularly from past prices, <b>all three</b> forms are refuted.</p></div>
<deal nest>
<h3>Testing: event study</h3>
<ol class="steps">
<li><b>Choose an event</b><p>for example the announcement of a dividend increase, for hundreds of companies.</p></li>
<li><b>Calculate the abnormal return</b><p>actual minus expected (CAPM or multifactor model), for each day around the event.</p></li>
<li><b>Average it</b><p>across companies.</p></li>
<li><b>Look at the days after the announcement</b><p>If abnormal return is zero from the second day on, the market has reacted at once: semi-strong form is not rejected.</p></li>
</ol>
<h3>What follows for the investor?</h3>
<p>If the market is semi-strong efficient, a <b>passive</b> index portfolio is best, because active management costs more. Most actively managed funds do lag behind the index after costs. The portfolio manager still has work to do: setting risk and return objectives, diversification, asset allocation, tax planning.</p>
<p>And fundamental analysis? It is just this that <b>makes</b> the market efficient. Whoever is really better or faster than the others can earn from it.</p>`],
      ['ef-anom', 'Anomalies', 'Anomalies, and why most of them disappear', T`
<viz snoop>
<table class="t"><tr><th>Anomaly</th><th>What was observed?</th><th>Possible explanation, present state</th></tr>
<tr><td><b>January effect</b></td><td>in the first days of January especially small shares rise</td><td>tax-loss selling in December, window dressing by managers; adjusted for risk it does not seem lasting</td></tr>
<tr><td><b>Turn of month, day of week, weekend, holiday</b></td><td>different average returns on certain days</td><td>largely disappeared</td></tr>
<tr><td><b>Overreaction</b></td><td>losers of the past 3 to 5 years beat former winners</td><td>exaggerated reactions; contradicts the weak form</td></tr>
<tr><td><b>Momentum</b></td><td>what has risen in the short run goes on rising</td><td>contradicts the weak form; perhaps rational</td></tr>
<tr><td><b>Size</b></td><td>small companies had higher returns</td><td>not found in later samples</td></tr>
<tr><td><b>Value</b></td><td>low P/E and P/B, high dividend yield: higher return</td><td>probably compensation for risk that the CAPM does not see</td></tr>
<tr><td><b>Closed-end fund discount</b></td><td>fund units are cheaper than the assets in them</td><td>fees, taxes, illiquidity; not exploitable after costs</td></tr>
<tr><td><b>Earnings surprise</b></td><td>after a good report the price drifts upwards for weeks</td><td>slow reaction, or poor risk adjustment</td></tr>
<tr><td><b>IPOs</b></td><td>sharp rise on the first day, weak return afterwards</td><td>initial underpricing, then overreaction</td></tr>
<tr><td><b>Economic variables</b></td><td>dividend yield, interest rates are related to later returns</td><td>the required return changes with the economy: not necessarily inefficiency</td></tr></table>
<div class="box warn"><p><b>Three questions for every “surefire” strategy:</b> how many were tried before this one? Does it survive costs? Is it not simply a reward for risk?</p></div>
<p>Conclusion: most anomalies are the results of method, chance or risk. Basing a strategy on them without an economic reason is not advisable.</p>`],
      ['ef-beh', 'Behavioural finance', 'Behavioural finance: how do people really decide?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Loss aversion</span><p>A loss hurts more than an equal gain pleases. This is not the same as risk aversion, which is symmetric.</p></div>
<div class="fcard"><span class="flabel">Overconfidence</span><p>We overestimate our ability to judge. If many do so in the same direction, prices go wrong.</p></div>
<div class="fcard"><span class="flabel">Herding</span><p>We trade like others, not on the basis of our own information.</p></div>
<div class="fcard"><span class="flabel">Information cascade</span><p>The first ones know something, the later ones follow only them. Useful if the first are well informed; it often is so for liquid shares.</p></div>
<div class="fcard"><span class="flabel">Conservatism</span><p>We revise our opinion too slowly.</p></div>
<div class="fcard"><span class="flabel">Representativeness, mental accounting, narrow framing</span><p>Superficial similarity; money kept in separate “drawers”; decisions looked at one by one.</p></div>
</div>
<p><b>Does behaviour refute efficiency?</b> Not necessarily. If errors are random, they cancel each other out. If they are systematic but cannot be exploited after costs, the market is still efficient in the practical sense: no regular abnormal return can be earned.</p>`],
      ['ef-prac', 'In practice', 'Testing a “winning” strategy', T`
<p>A salesman offers a strategy: “We buy shares whose name begins with M in March. In 20 years it beat the market by 3% a year.”</p>
<ol class="steps">
<li><b>Reason</b><span class="who">analyst</span><p>Why should this work? There is no answer. This would be enough, but we go on.</p></li>
<li><b>How many tries?</b><span class="who">question to the salesman</span><p>“We examined all letters and all months.” 26 · 12 = 312 combinations. At a 5% level about 16 would be significant by pure chance.</p></li>
<li><b>New sample</b><span class="who">data of another market</span><p>−0.2% a year.</p></li>
<li><b>Risk</b><span class="who">regression</span><p>Beta 1.3. Two thirds of the excess return were only a reward for greater market risk.</p></li>
<li><b>Costs</b><span class="who">trader</span><p>Buying and selling once a year: 0.9%.</p></li>
<li><b>Decision</b><span class="who">investment committee</span><p>Index fund for 0.1% a year.</p></li>
</ol>`],
    ],
    deals: {
      nest: { w: 720, h: 170, aria: 'Which information belongs to which form', nodes: { A: { x: 115, y: 90, label: 'Past prices, volumes', sub: 'weak form', kind: 'me', w: 185 }, B: { x: 360, y: 90, label: '+ public information', sub: 'semi-strong form', kind: 'bank', w: 185 }, C: { x: 605, y: 90, label: '+ private information', sub: 'strong form', kind: 'mkt', w: 185 } },
        edges: [{ from: 'A', to: 'B', label: 'more', color: 'c4' }, { from: 'B', to: 'C', label: 'more', color: 'c2' }],
        caption: 'Towards the right the claim becomes stronger, and more difficult to believe. Whoever refutes a form on the left has refuted everything to its right as well.' },
    },
    viz: { news: vizNews, snoop: vizSnoop, cost: vizCost, exp: vizExp },
    qa: [
      ['What does an informationally efficient market mean, and why is it important to an investor?', 'In such a market the price reflects available information fully, quickly and rationally, so only unexpected news moves it. The expected return is just what is due for the risk. Then active management does not bring lasting excess return, and because of its costs a passive index portfolio is the better choice. If on the other hand prices deviate from value, a skilful active manager can find undervalued shares.', ['full, quick, rational', 'only surprises', 'passive vs active']],
      ['Compare the three forms of market efficiency.', 'They differ in the set of information. By the weak form prices contain all past market data, so technical analysis does not bring abnormal return. By the semi-strong form they contain all public information, therefore fundamental analysis does not either. By the strong form they contain private information too, so not even insiders can win. Every stronger form includes the weaker ones. Evidence supports the first two for developed markets and refutes the third.', ['set of information', 'technical', 'fundamental', 'insider', 'nested']],
      ['Which factors influence how efficient a market is?', 'The number and competition of participants: more analysts mean faster correction. The quantity, quality and equal availability of information. Restrictions on trading: a ban on short selling or on foreigners reduces efficiency, arbitrage increases it. Finally trading and information costs: a mispricing smaller than these remains, since correcting it does not pay. Therefore we regard a market as efficient if there is no abnormal return after costs.', ['participants', 'information', 'limits to trading', 'costs']],
      ['Why do we have to be sceptical about anomalies found in historical data?', 'First, because of data snooping: out of forty tests at a 5% level two will be significant by chance alone. Second, the return may be a reward for risk that our model does not measure. Third, trading costs may consume it. Finally, publicly known patterns are eliminated by those who exploit them. An anomaly can be taken seriously if it has an economic reason, and is present in new samples, several periods and markets.', ['data snooping', 'risk adjustment', 'costs', 'disappears once known']],
      ['How is behavioural finance related to market efficiency?', 'Behavioural finance describes how people really decide: they are loss averse, overconfident, follow the herd, and react slowly. This may explain mispricing and some anomalies. But irrational individuals do not necessarily mean an irrational market: random errors cancel out, and others trade against systematic ones. If prices cannot be used for regular abnormal profits, the market can be called efficient, though its participants are not perfectly rational.', ['biases', 'explains anomalies', 'errors can cancel', 'no exploitable profit']],
      ['Is fundamental analysis superfluous if the market is semi-strong efficient?', 'On average it does not bring abnormal profit, since public information is already in the price. But it is just the work of many analysts that puts it there: without them the market would not be efficient. Those faster or better than the average can still earn from it. The market therefore settles near a balance in which excess return is just enough to cover the cost of research.', ['on average no', 'creates efficiency', 'skilled and fast', 'cost balance']],
    ],
    probs: [
      ['Abnormal return', 'A strategy brought 14.2% in a year. Risk-free rate 3%, market return 10%, beta of the strategy 1.4. Trading costs 1.1%. Is there abnormal return?', [
        ['Return due for risk', T`$$3\% + 1.4\cdot(10\% - 3\%) = 12.8\%$$`],
        ['Gross abnormal return', T`$$14.2\% - 12.8\% = 1.4\%$$`],
        ['After costs', T`$$1.4\% - 1.1\% = 0.3\%$$`],
        ['Interpretation', 'Compared with the market it seemed to be 4.2 points better. After risk and costs hardly anything is left, and one year proves nothing.']]],
      ['Multiple testing', 'A researcher tests 60 variables at a 5% level. How many false discoveries should be expected, and what is the chance of at least one? At what level should each test be done so that the total error probability is about 5%?', [
        ['Expected number', T`$$60\cdot 0.05 = 3$$`],
        ['At least one', T`$$1 - 0.95^{60} = 95.4\%$$`],
        ['Stricter level (Bonferroni)', T`$$\frac{0.05}{60} = 0.083\%$$`]]],
      ['Event study', 'Average abnormal returns around the announcement of takeover bids: day −1: +1.8%; day 0: +19.5%; day +1: +0.1%; day +2: −0.1%. What do they say about the forms?', [
        ['Cumulative return', T`$$1.8 + 19.5 + 0.1 - 0.1 = 21.3\%$$ (simple sum)`],
        ['After the announcement', 'Practically zero: the market reacted at once. This supports the semi-strong form.'],
        ['Before it', '+1.8% on the previous day: some already knew. Private information was not in the price, which speaks against the strong form.']]],
      ['Is arbitrage worth it?', 'A closed-end fund has net assets of 25.00 per unit and a price of 22.50. Yearly fee 1.2%, cost of buying and selling 1%, the discount is expected to disappear in 5 years. What is the yearly gain approximately, compared with holding the assets directly?', [
        ['Gain from the discount', T`$$\Big(\frac{25.00}{22.50}\Big)^{1/5} - 1 = 2.13\%$$`],
        ['Costs per year', T`$$1.2\% + \frac{1\%}{5} = 1.4\%$$`],
        ['Remains', T`$$2.13\% - 1.4\% = 0.7\%$$ And even this only if the discount really disappears.`]]],
    ],
    mcq: [
      ['In an informationally efficient market the price is moved by:', ['every news item', 'unexpected news', 'past prices'], 1, 'What was expected is already in it.'],
      ['If a strategy based on past prices regularly brings abnormal return, which forms are refuted?', ['Only the weak', 'Only the strong', 'All three'], 2, 'The stronger ones contain the weak one.'],
      ['Fundamental analysis brings no abnormal return on average if the market is at least:', ['weak-form efficient', 'semi-strong-form efficient', 'strong-form efficient'], 1, 'Public information is in the price.'],
      ['Profitable insider trading contradicts:', ['the weak form', 'the semi-strong form', 'the strong form'], 2, 'Private information was not in the price.'],
      ['Which improves efficiency?', ['Ban on short selling', 'More analysts following the share', 'Higher transaction costs'], 1, 'The other two hinder correction.'],
      ['Earnings rose by 30%, the market expected 40%. In an efficient market the price:', ['rises', 'falls', 'does not change'], 1, 'The surprise is negative.'],
      ['Of 80 worthless variables how many seem significant on average at 5%?', ['0', '4', '16'], 1, T`$80\cdot 0.05 = 4$.`],
      ['Tax-loss selling is an explanation for:', ['the January effect', 'the size effect', 'the closed-end fund discount'], 0, 'Selling in December, buying back in January.'],
      ['Which anomaly contradicts the weak form?', ['Momentum', 'Value effect', 'Earnings surprise'], 0, 'It uses only past prices.'],
      ['If investors feel losses more strongly than equal gains, this is:', ['risk aversion', 'loss aversion', 'herding'], 1, 'Asymmetric feeling.'],
      ['Following the trades of others who acted first is called:', ['mental accounting', 'narrow framing', 'an information cascade'], 2, 'The later ones rely on the former.'],
      ['In a semi-strong efficient market the role of a portfolio manager is:', ['picking undervalued shares', 'none', 'diversification, asset allocation, tax planning'], 2, 'Meeting the client’s objectives still needs expertise.'],
    ],
    sum: {
      formulas: [
        ['abnormal return', T`$R - [R_f + \beta(R_m - R_f)]$`, 'the model may also be wrong'],
        ['false discoveries', T`$n\cdot\alpha$`, 'expected number'],
        ['at least one false', T`$1 - (1-\alpha)^n$`, 'for independent tests'],
        ['worth correcting, if', T`$\text{mispricing} \gt \text{trading cost} + \dfrac{\text{information cost}}{\text{position}}$`, 'smaller ones may remain'],
      ],
      mistakes: [['“Efficient market: prices are always right.”', 'They are only not wrong in a predictable way.'], ['“Weak form implies semi-strong.”', 'Just the opposite.'], ['Comparing a risky strategy with the market without adjusting for risk.', 'Abnormal return is measured from fair return.'], ['Believing a pattern because it is statistically significant.', 'How many were tried?'], ['Mixing up loss aversion and risk aversion.', 'The former is asymmetric.']],
      terms: [['intrinsic value', 'value for those who know everything about it'], ['event study', 'abnormal returns around an event'], ['data snooping', 'searching until something is found'], ['window dressing', 'beautifying the portfolio before the report'], ['momentum', 'continuation of movement'], ['information cascade', 'following those who act first'], ['joint hypothesis', 'testing the market and the model at the same time']],
      goals: [['Market efficiency and its importance', '<a href="#ef-idea">Part 1</a>, T1'], ['Market value and intrinsic value', '<a href="#ef-theory">Theory</a>'], ['Factors affecting efficiency', '<a href="#ef-idea">Part 1</a>, T3, P4'], ['Weak, semi-strong and strong forms', '<a href="#ef-form">Part 2</a>, T2, P3'], ['Implications for analysis and portfolio management', '<a href="#ef-form">Part 2</a>, T6, P1'], ['Market anomalies', '<a href="#ef-anom">Part 3</a>, T4, P2'], ['Behavioural finance', '<a href="#ef-beh">Part 4</a>, T5']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In 2027 market efficiency has no separate module of its own at Level I, but the concept is still needed everywhere, so the chapter stays.',
    },
    defs: { Rf: ['Risk-free rate', ''], Rm: ['Return of the market', ''], beta: ['Beta', 'Sensitivity to the market.'], alpha: ['Significance level', ''] },
    symbols: [['R_f', 'Rf'], ['R_m', 'Rm'], [T`\beta`, 'beta'], [T`\alpha`, 'alpha']],
    terms: [['CAPM', 'Model: fair return = risk-free rate + beta × market premium.'], ['insider trading', 'Trading on material information not yet public.'], ['significance level', 'How often we see a connection where there is none.'], ['tax-loss selling', 'Selling losers in December in order to reduce tax.'], ['window dressing', 'Managers throw out embarrassing shares before the year-end report.'], ['closed-end fund', 'Its units are traded on the exchange, the fund does not buy them back.'], ['multifactor model', 'Fair return depends on several risks, not only on the market.'], ['index fund', 'Buys the whole index, cheaply.']],
  });
})();
