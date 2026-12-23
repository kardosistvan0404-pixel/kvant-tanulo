/* CFA Level I · Equity Investments · Reading 44: Industry and Competitive Analysis
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace } = KT.tools;

  function vizHhi(root) {
    const f = frame(root, 'How concentrated is the market? The HHI', 'Set the market shares of the four largest companies. The rest of the market belongs to small ones with 2% each. What happens if the third and fourth merge?');
    const S = [30, 20, 14, 10].map((v, i) => slider(f.ctr, { label: `Company ${'ABCD'[i]}`, min: 2, max: i ? 25 : 40, step: 1, value: v, format: q => q + '%' }, upd));
    function upd() {
      const s = S.map(x => x.value), sum = s.reduce((a, b) => a + b, 0), rest = Math.max(0, 100 - sum), k = 100 / Math.max(sum, 100), t = s.map(x => x * k), sm = Math.floor(rest / 2), rem = rest - 2 * sm, base = sm * 4 + rem * rem, h = t.reduce((a, b) => a + b * b, 0) + base, m = h + 2 * t[2] * t[3], lab = x => x < 1500 ? 'low concentration' : x <= 2500 ? 'moderate concentration' : 'high concentration', c = x => x < 1500 ? C3 : x <= 2500 ? C4 : C2;
      f.plot.innerHTML = bars([...t.map((x, i) => ({ label: `Company ${'ABCD'[i]}`, w: x * 2, color: C1, text: n0(x) + '%' })), { label: 'Small ones together', w: rest * 2, color: MUTED, text: n0(rest) + '%' }, { label: 'HHI now', w: h / 45, color: c(h), text: n0(h) }, { label: 'HHI after C and D merge', w: m / 45, color: c(m), text: n0(m) }]);
      f.out.innerHTML = `<span>Now: <b>${lab(h)}</b></span><span>After the merger: <b>${lab(m)}</b></span>`;
      explain(f.calc, [
        ['Squares of market shares, for the four large ones:', T`${t.map(x => `${F(x, 0)}^2`).join(' + ')} = ${F(h - base, 0)}`],
        ['The small ones together (2% each):', T`${sm}\cdot 2^2${rem ? ` + ${rem}^2` : ''} = ${base}`],
        ['HHI:', T`${F(h - base, 0)} + ${base} = ${F(h, 0)}`],
        ['After the merger, instead of two squares there is the square of the sum, so HHI grows by twice the product:', T`2\cdot ${F(t[2], 0)}\cdot ${F(t[3], 0)} = ${F(m - h, 0)}`],
      ]);
    }
    upd();
  }

  function vizCls(root) {
    const f = frame(root, 'Which industry does it belong to?', 'A company makes washing machines, lends to customers, and leases warehouses. Set how much of revenue comes from each.');
    const a = slider(f.ctr, { label: 'Washing machines', min: 0, max: 100, step: 5, value: 45, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Lending', min: 0, max: 100, step: 5, value: 25, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Warehouses', min: 0, max: 100, step: 5, value: 15, format: n0 }, upd);
    const pr = slider(f.ctr, { label: 'Lending’s share of profit', min: 0, max: 1, step: 0.05, value: 0.55, format: p0 }, upd);
    function upd() {
      const R = [a.value, b.value, c.value], N = ['household appliances (consumer discretionary)', 'financials', 'real estate'], s = R.reduce((x, y) => x + y, 0) || 1, w = R.map(x => x / s), j = w.indexOf(Math.max(...w)); let res, why;
      if (w[j] > 0.6) { res = N[j]; why = 'one line brings more than 60% of revenue'; } else if (w[j] > 0.5) { res = N[j]; why = 'no line reaches 60%, but one exceeds 50% of revenue'; } else if (pr.value > 0.5) { res = N[1]; why = 'none has 50% of revenue, but lending brings more than 50% of profit'; } else { res = 'judgement, or conglomerate'; why = 'no line reaches 50% in anything'; }
      f.plot.innerHTML = bars(['Washing machines', 'Lending', 'Warehouses'].map((q, i) => ({ label: q + ', revenue', w: w[i] * 100, color: w[i] > 0.6 ? C3 : w[i] > 0.5 ? C4 : C1, text: p0(w[i]) })).concat([{ label: 'Lending, profit', w: pr.value * 100, color: pr.value > 0.5 ? C4 : MUTED, text: p0(pr.value) }]));
      f.out.innerHTML = `<span>Classification: <b>${res}</b></span>`;
      explain(f.calc, [
        ['Largest share of revenue:', T`\frac{${R[j]}}{${s}} = ${P(w[j], 0)}`],
        [`Reason: ${why}.`, null],
        ['Notice that a small shift in revenue puts the same company into another industry, and with this into other analysts’ hands and other index funds.', null],
      ]);
    }
    upd();
  }

  function vizLife(root) {
    const f = frame(root, 'Growth and mature industry', 'Sales of a new product follow an S-curve. Set how large the market may become, how fast it spreads, and look at the growth rate.');
    const m = slider(f.ctr, { label: 'Final size of the market', min: 50, max: 200, step: 5, value: 120, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Speed of spread', min: 0.2, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Today (year)', min: 1, max: 19, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const y = x => m.value / (1 + Math.exp(-s.value * (x - 9))), X = linspace(0, 20, 120), g = y(t.value) / y(t.value - 1) - 1, g5 = (y(t.value + 5) / y(t.value)) ** 0.2 - 1, naive = y(t.value) * (1 + g) ** 5;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 20], label: 'Year', format: an }, y: { domain: [0, m.value * 1.15], label: 'Industry sales', format: an }, legend: [{ label: 'Industry sales', color: C1 }, { label: 'If today’s growth continued', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'line', data: linspace(t.value, Math.min(20, t.value + 5), 30).map(x => [x, y(t.value) * (1 + g) ** (x - t.value)]).filter(q => q[1] < m.value * 1.15), color: C2, width: 2.5, dash: '6 4' }, { type: 'points', data: [[t.value, y(t.value)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Growth this year: <b>${p0(g)}</b></span><span>Average of the next five years: <b>${p0(g5)}</b></span><span>${g > 0.1 ? 'growth industry' : g > 0.03 ? 'slowing down' : 'mature industry'}</span>`;
      explain(f.calc, [
        ['Growth this year:', T`\frac{${F(y(t.value), 1)}}{${F(y(t.value - 1), 1)}} - 1 = ${P(g, 0)}`],
        ['If someone simply prolonged this for five years:', T`${F(y(t.value), 1)}\cdot ${F(1 + g, 3)}^5 = ${F(naive, 0)}`],
        ['On the S-curve it would really be:', T`${F(y(t.value + 5), 0)}`],
        ['The most expensive error in growth industries is to see the slowdown too late.', null],
      ]);
    }
    upd();
  }

  function vizStr(root) {
    const f = frame(root, 'Cheaper or better?', 'An average competitor sells at 100, its unit cost is 90. Set the cost and price of our company.');
    const c = slider(f.ctr, { label: 'Our unit cost', min: 60, max: 130, step: 1, value: 108, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Our price', min: 70, max: 160, step: 1, value: 130, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Premium accepted by customers', min: 0, max: 50, step: 1, value: 34, format: n0 }, upd);
    function upd() {
      const M = p.value - c.value, val = 100 + w.value, sells = p.value <= val, k = 60, st = c.value < 90 && p.value <= 100 ? 'cost leadership' : p.value > 100 && w.value > 0 && sells ? 'differentiation' : !sells ? 'too expensive: customers go elsewhere' : 'stuck in the middle';
      f.plot.innerHTML = bars([{ label: 'Average competitor: cost', w: 90 / 1.7, color: MUTED, text: '90' }, { label: 'Average competitor: margin', off: 90 / 1.7, w: 10 / 1.7, color: C1, text: '10' }, { label: 'Our cost', w: c.value / 1.7, color: C2, text: n0(c.value) }, { label: 'Our margin', off: Math.min(c.value, p.value) / 1.7, w: Math.abs(M) / 1.7, color: M >= 0 ? C3 : C2, text: n0(M) }, { label: 'Highest acceptable price', w: val / 1.7, color: C5, text: n0(val) }]);
      f.out.innerHTML = `<span>Position: <b>${st}</b></span><span>Margin per unit: <b>${n0(M)}</b></span>`;
      explain(f.calc, [
        ['Extra cost and extra price compared with the average:', T`${c.value} - 90 = ${c.value - 90},\qquad ${p.value} - 100 = ${p.value - 100}`],
        ['Our margin:', T`${p.value} - ${c.value} = ${M}`],
        ['Is the price below what customers would pay for the difference?', T`${p.value} ${sells ? T`\le` : T`\gt`} 100 + ${w.value} = ${val}`],
        [M > 10 && sells ? 'It earns more than the average, so there is a competitive advantage. The question is how long it can be kept.' : 'There is no advantage over the average competitor.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/industry',
    kicker: 'CFA Level I · Equity Investments · Reading 44',
    title: 'Industry and Competitive Analysis',
    lead: 'Two excellent managers start companies: one an airline, the other makes software for hospitals. Twenty years later one is still struggling, the other is rich. The difference was mostly decided on the first day, when they chose an industry. This chapter teaches you to see it in advance.',
    tex: T`\text{HHI} = \htmlClass{c-beta}{s_1^2} + s_2^2 + \dots + \htmlClass{c-prem}{s_n^2}`,
    legend: [['c-beta', 'large companies count much'], ['c-prem', 'small ones hardly at all']],
    story: [
      ['in-class', '<rect x="46" y="6" width="28" height="14" fill="var(--hero-accent)"/><path d="M60 20 V30 M24 30 H96 M24 30 V38 M60 30 V38 M96 30 V38" stroke="currentColor" stroke-width="3" fill="none"/><rect x="10" y="38" width="28" height="16" fill="currentColor"/><rect x="46" y="38" width="28" height="16" fill="currentColor"/><rect x="82" y="38" width="28" height="16" fill="currentColor"/>', 'Classification', 'Who are the relatives?'],
      ['in-surv', '<path d="M10 54 C40 54 44 12 74 12 H110" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 58 H112" stroke="currentColor" stroke-width="3"/>', 'Survey', 'Size, growth, profit'],
      ['in-force', '<circle cx="60" cy="32" r="11" fill="var(--hero-accent)"/><path d="M60 4 V16 M60 60 V48 M14 32 H44 M106 32 H76" stroke="currentColor" stroke-width="4"/><path d="M54 12 L60 18 L66 12 M54 52 L60 46 L66 52 M40 26 L46 32 L40 38 M80 26 L74 32 L80 38" fill="none" stroke="currentColor" stroke-width="3"/>', 'Forces', 'Five inside, six outside'],
      ['in-str', '<path d="M60 8 V58 M10 33 H110" stroke="currentColor" stroke-width="2"/><rect x="18" y="12" width="34" height="16" fill="currentColor"/><rect x="68" y="12" width="34" height="16" fill="var(--hero-accent)"/><rect x="18" y="38" width="34" height="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="68" y="38" width="34" height="16" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Strategy', 'Cheaper, different, narrower'],
    ],
    secs: [
      ['in-theory', 'Theory', 'Theory: the pool and the swimmer', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Industry</b><p>Companies selling similar products or services.</p></div>
<div><b>Sector</b><p>Group of related industries.</p></div>
<div><b>Base rate</b><p>Usual profitability in the industry, towards which companies are drawn.</p></div>
<div><b>Market size</b><p>Yearly sales of the product by all sellers.</p></div>
<div><b>Concentration</b><p>How much of the market is in how few hands.</p></div>
<div><b>Barriers to entry</b><p>What stops a newcomer: capital, patent, licence, brand.</p></div>
<div><b>Cyclical and defensive</b><p>Moves with the economy, or hardly notices it.</p></div>
<div><b>Disruptive innovation</b><p>Not a better product but a new way, making the old one unnecessary.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1979 <b>Michael Porter</b>, a young economist at Harvard, turned the economics of monopolies upside down. Economists studied how to increase competition. He asked: if you were a manager, how could you <i>avoid</i> it? This gave the five forces, and later the three generic strategies. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the industry sets the average, the company the deviation</h3>
<p>Competition draws profitability towards the industry’s base rate. A company can be above it for a long time only if it has something that others cannot copy. When a company lags behind its industry, the reason on the other hand is usually its own.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The boundaries of the industry can be drawn.</b> Is a taxi service in the same industry as a scooter rental? Conclusions depend on this.</p>
<p><b>2. Participants behave rationally.</b> In an industry with much prestige (airlines, newspapers, football clubs) owners often do not demand a return.</p>
<p><b>3. Structure changes slowly.</b> This is why it is worth analysing. But a new technology may overturn it in a few years.</p>
<p><b>4. Data cover the whole market.</b> Private companies often do not disclose figures, so market shares are only estimates.</p>
</div>`],
      ['in-why', 'Purpose and steps', 'The purpose and five steps of industry analysis', T`
<ol class="steps">
<li><b>Define the industry</b><p>By product and region. Third-party classifications help.</p></li>
<li><b>Survey it</b><p>Size, growth, profitability, trends in market share.</p></li>
<li><b>Analyze its structure</b><p>Five forces: which one determines profitability?</p></li>
<li><b>Examine outside influences</b><p>PESTLE: politics, economy, society, technology, law, environment.</p></li>
<li><b>Analyze competitive strategies</b><p>How does each company fit in, and what is its advantage?</p></li>
</ol>
<p><b>What is it good for?</b> Better forecasts, finding investments we would not have thought of, and portfolio construction: whoever believes in an industry but not in one company buys small positions in several of them.</p>`],
      ['in-class', 'Classification', 'How do we group companies?', T`
<viz cls>
<table class="t"><tr><th>System</th><th>Levels, from top to bottom</th></tr>
<tr><td><b>GICS</b> (S&amp;P, MSCI)</td><td>sector, industry group, industry, sub-industry</td></tr>
<tr><td><b>ICB</b> (FTSE Russell)</td><td>industry, supersector, sector, subsector</td></tr>
<tr><td><b>TRBC</b> (Refinitiv)</td><td>economic sector, business sector, industry group, industry, activity; includes private companies and governments too</td></tr></table>
<p>Eleven groups at the top: energy, basic materials, industrials, consumer discretionary (cyclical), consumer staples (non-cyclical), health care, financials, information technology, telecommunications, utilities, real estate.</p>
<h3>Limits</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Too wide or narrow</span><p>“Software” includes games and accounting programs. Real rivals may be in different groups.</p></div>
<div class="fcard"><span class="flabel">One company, one group</span><p>A web shop earning mainly from cloud services is still a retailer.</p></div>
<div class="fcard"><span class="flabel">Geography</span><p>Health care is local, media global.</p></div>
<div class="fcard"><span class="flabel">Changes</span><p>Groups are rearranged, so long data series are broken; survivorship bias.</p></div>
</div>
<h3>Other ways of grouping</h3>
<ul><li><b>Geography:</b> developed, emerging, frontier. By headquarters or listing, although revenue may come from elsewhere.</li>
<li><b>Sensitivity to the cycle:</b> defensive (health care, utilities, telecommunications, staples), cyclical (basic materials, energy, finance, durable goods, technology).</li>
<li><b>Financial data:</b> size, value or growth. Frequent changes.</li>
<li><b>Statistical (cluster analysis):</b> what moves together belongs together.</li>
<li><b>ESG scores.</b></li></ul>`],
      ['in-surv', 'Survey', 'Size, growth, profitability, market shares', T`
<viz life>
<table class="t"><tr><th></th><th>Defensive</th><th>Cyclical</th></tr>
<tr><td><b>Growth</b></td><td>biotechnology</td><td>digital advertising</td></tr>
<tr><td><b>Mature</b></td><td>utilities</td><td>crude oil production</td></tr></table>
<ul><li><b>Size:</b> sales of the product, not all sales of the companies. For private firms estimated from official statistics.</li>
<li><b>Profitability:</b> preferably with <b>ROIC</b>, because it is independent of capital structure. Look at its trend and its spread between the best and the weakest.</li>
<li><b>Market share:</b> revenue / market size. Separate what was gained from customers and what was bought by acquisition.</li></ul>
<viz hhi>
<p>Usual limits: below 1,500 low, 1,500 to 2,500 moderate, above 2,500 high concentration. Low or falling concentration usually means stronger price competition. High and stable concentration favours pricing power, though not always: with two large firms selling the same product there may be a price war too.</p>`],
      ['in-force', 'Five forces, PESTLE', 'Forces inside and outside the industry', T`
<deal five>
<table class="t"><tr><th>Force</th><th>It is strong if…</th></tr>
<tr><td><b>New entrants</b></td><td>little capital is needed, no licence or patent, no brand loyalty, distribution is accessible</td></tr>
<tr><td><b>Substitutes</b></td><td>something else meets the same need cheaply. Not the competitor’s product but another solution: train instead of plane</td></tr>
<tr><td><b>Customers</b></td><td>they are few and large, the product is uniform, switching is cheap, they could make it themselves</td></tr>
<tr><td><b>Suppliers</b></td><td>they are few, their product cannot be replaced, they could enter our business</td></tr>
<tr><td><b>Rivalry</b></td><td>there are many equal firms, slow growth, high fixed costs, uniform product, expensive exit</td></tr></table>
<h3>PESTLE: what comes from outside?</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Political</span><p>Taxes, subsidies, state orders. Strongest in energy, health care, defence.</p></div>
<div class="fcard"><span class="flabel">Economic</span><p>Growth, interest rates, credit, inflation. Decisive for cyclical industries.</p></div>
<div class="fcard"><span class="flabel">Social</span><p>How do we live, work, spend? Important for consumer goods.</p></div>
<div class="fcard"><span class="flabel">Technological</span><p>Sustaining innovation improves the old, disruptive innovation replaces it. The latter mostly comes from newcomers.</p></div>
<div class="fcard"><span class="flabel">Legal</span><p>A ban or permission: tobacco shrinks, cannabis appears.</p></div>
<div class="fcard"><span class="flabel">Environmental</span><p>Climate, emissions, expectations of sustainability.</p></div>
</div>
<p>PESTLE factors change slowly, so it is enough to review them less often than the five forces. Do not list everything: only what really moves the given industry.</p>
<div class="box warn"><p><b>The dilemma of the incumbent:</b> whoever takes part in a disruptive innovation eats up its own old business. Whoever does not is eaten by someone else.</p></div>`],
      ['in-str', 'Competitive strategy', 'Three ways to compete', T`
<viz str>
<table class="t"><tr><th>Strategy</th><th>Essence</th><th>Condition</th></tr>
<tr><td><b>Cost leadership</b></td><td>lowest cost, low price, large volume</td><td>efficiency in everything, incentives for saving. May be defensive (protecting market share) or offensive (gaining it)</td></tr>
<tr><td><b>Differentiation</b></td><td>distinctive in type, quality, delivery; premium price</td><td>the premium must exceed the extra cost, and has to be lasting. Good market research and marketing</td></tr>
<tr><td><b>Focus</b></td><td>a narrow segment, with either of the former</td><td>the segment is large enough for us, too small for the giants</td></tr></table>
<p>By Porter one must <b>choose</b>. Whoever is neither cheap nor special is “stuck in the middle”.</p>
<h3>How do we judge a strategy?</h3>
<ul><li>In hindsight: is there lasting economic profit?</li><li>Looking ahead: does it answer the strongest of the five forces? Is it helped or hindered by outside trends? Can the company carry it out?</li></ul>
<p>Not every strategy is intentional. Some companies simply follow habit. Usually this is not optimal, though there are exceptions, for example in small pharmaceutical companies.</p>`],
      ['in-prac', 'In practice', 'Is it worth investing in charging stations?', T`
<ol class="steps">
<li><b>Define the industry</b><span class="who">fund analyst</span><p>Public fast chargers for cars in Europe. Home charging is not part of it, but is a substitute.</p></li>
<li><b>Survey</b><span class="who">official statistics</span><p>The market grows by 45% a year. HHI is about 600: more than a hundred operators.</p></li>
<li><b>Profitability</b><span class="who">reports of 9 listed firms</span><p>ROIC between −12% and +4%.</p></li>
<li><b>Five forces</b><span class="who">workshop</span><p>Entry: easy with money. Substitute: home charging, cheaper by half. Supplier: electricity networks, a monopoly everywhere. Rivalry: price war at motorways.</p></li>
<li><b>PESTLE</b><span class="who">workshop</span><p>Politics and law: strongly supportive. Subsidies, however, bring even more entrants.</p></li>
<li><b>Strategies</b><span class="who">comparison</span><p>One company is different: 15-year exclusive contracts with supermarkets.</p></li>
<li><b>Conclusion</b><span class="who">two sentences</span><p>“A fast-growing industry with weak structure. We invest only in the company whose locations cannot be copied.”</p></li>
</ol>
<p>The lesson: <b>growth and profitability are two different things.</b></p>`],
    ],
    deals: {
      five: { w: 720, h: 330, aria: 'The five forces', nodes: { R: { x: 360, y: 165, label: 'Rivalry', sub: 'in the industry', kind: 'me', w: 150 }, N: { x: 360, y: 45, label: 'New entrants', sub: 'price ↓', kind: 'bank', w: 150 }, S: { x: 100, y: 165, label: 'Suppliers', sub: 'cost ↑', kind: 'bank', w: 140 }, C: { x: 620, y: 165, label: 'Customers', sub: 'price ↓', kind: 'bank', w: 140 }, U: { x: 360, y: 285, label: 'Substitutes', sub: 'ceiling on the price', kind: 'bank', w: 170 } },
        edges: [{ from: 'N', to: 'R', label: 'threat', color: 'c2' }, { from: 'S', to: 'R', label: 'bargaining power', color: 'c4' }, { from: 'C', to: 'R', label: 'bargaining power', color: 'c4' }, { from: 'U', to: 'R', label: 'threat', color: 'c2' }],
        caption: 'Each arrow takes something away from the industry’s profit. If all five are weak, high returns can last. If even one is very strong, that alone may be enough to consume it.' },
    },
    viz: { hhi: vizHhi, cls: vizCls, life: vizLife, str: vizStr },
    qa: [
      ['Why does an analyst need industry analysis, and what are its steps?', 'Because the long-term profitability of a company is largely determined by its industry: competition draws it towards a base rate. Industry analysis therefore improves forecasts, reveals investment ideas and helps in portfolio construction. Its steps: defining the industry; surveying size, growth, profitability and market shares; analysing structure with the five forces; examining outside influences by PESTLE; and finally evaluating the competitive strategies of companies.', ['base rate', 'better forecasts', 'five steps']],
      ['What are the limits of third-party industry classifications?', 'They put each company into one group by its main activity, so a company with several divisions is misrepresented. Groups may be too wide or too narrow: true rivals may be in different ones, and strangers in the same one. Local and global industries need different treatment. Finally, the systems are changed from time to time, therefore historical series are not continuous. An analyst should form the comparison group individually, using the classification only as a starting point.', ['one group per firm', 'too wide or narrow', 'geography', 'changes over time']],
      ['What does the HHI show, and how would you use it?', 'The Herfindahl–Hirschman index is the sum of the squares of market shares. Because of squaring, large companies weigh much. Below 1,500 concentration is low, above 2,500 high. With low concentration price competition is usually strong, with high concentration there is more room for pricing power. Its trend and the effect of mergers can be examined as well: a merger raises it by twice the product of the two shares. It does not say anything about the substitutes or newcomers, so it is not sufficient in itself.', ['sum of squares', 'limits', 'merger effect', 'not enough alone']],
      ['Explain the difference between rivalry, new entrants and substitutes with one example.', 'Take a cinema chain. Rivals are other cinemas: they compete with prices, films and comfort. New entrants are those who could open cinemas; the threat is moderate, since much capital is needed. Substitutes meet the same need, evening entertainment, in another way: streaming at home, theatre, restaurants. The substitute sets the ceiling on price: if a ticket is too expensive, people stay at home. Here this is the strongest force, though it is not in the industry’s statistics.', ['same product', 'potential new sellers', 'other solution', 'price ceiling']],
      ['What is the difference between sustaining and disruptive innovation?', 'Sustaining innovation improves an existing product without changing its essence, for example a better battery in a phone. It usually strengthens the present leaders. Disruptive innovation creates a new market or serves the old one in a new way, making the previous product superfluous, as digital photography did with film. It mostly comes from newcomers, because incumbents would destroy their own business with it. For an analyst this means that good present profitability does not protect against it.', ['improves', 'replaces', 'newcomers', 'cannibalization']],
      ['Compare cost leadership, differentiation and focus strategies.', 'The cost leader produces at the lowest cost in the industry, and earns with low prices and large volume; it needs strict efficiency. The differentiator offers something special for which customers pay a premium exceeding the extra cost; it needs marketing, quality and research. The focus strategy serves a narrow segment with one of these two approaches. According to Porter a choice is necessary, because the organizations required differ. The question for all of them is whether the advantage can be copied.', ['lowest cost', 'premium exceeds extra cost', 'niche', 'must choose']],
    ],
    probs: [
      ['HHI and merger', 'Market shares: 28, 22, 18, 12, 10, 10. What is the HHI? The third and fifth merge: what is it then?', [
        ['Before', T`$$784 + 484 + 324 + 144 + 100 + 100 = 1936$$`],
        ['Change', T`$$2\cdot 18\cdot 10 = 360$$`],
        ['After', T`$$2296$$ Still moderate concentration, but close to the limit.`]]],
      ['Industry size', 'Three listed companies sell electric bicycles: A 900 million (40% of its revenue from this), B 300 million (100%), C 1,200 million (15%). Private firms sell another 260 million. How large is the industry, and what is the share of A?', [
        ['Relevant sales', T`$$360 + 300 + 180 = 840$$`],
        ['Industry', T`$$840 + 260 = 1100\ \text{million}$$`],
        ['Share of A', T`$$\frac{360}{1100} = 32.7\%$$`],
        ['Typical mistake', 'Adding total revenues (2,400) would more than double the market.']]],
      ['Growth without acquisitions', 'A company’s revenue has risen from 500 to 640. In the meantime it bought a rival with a revenue of 90. The market has grown by 12%. Has it gained market share by itself?', [
        ['Total growth', T`$$\frac{640}{500} - 1 = 28\%$$`],
        ['Organic', T`$$\frac{640 - 90}{500} - 1 = 10\%$$`],
        ['Conclusion', 'Less than the market’s 12%: without the acquisition its share would have fallen.']]],
      ['Is differentiation worth it?', 'A premium coffee brand has a unit cost higher by 1.10, and a price higher by 1.60 than the average. Average margin: 0.40. By how much may the premium fall for the strategy to be still better than the average?', [
        ['Present margin', T`$$0.40 + 1.60 - 1.10 = 0.90$$`],
        ['Condition', T`$$\text{premium} \ge 1.10$$`],
        ['Room', T`$$1.60 - 1.10 = 0.50$$ If the premium falls by more than 0.50, it was not worth being different.`]]],
    ],
    mcq: [
      ['The first step of industry analysis:', ['five forces', 'defining the industry', 'PESTLE'], 1, 'First we have to know whom we are examining.'],
      ['A company has 65% of its revenue from insurance and 35% from software. Its classification:', ['financials', 'information technology', 'conglomerate'], 0, 'One line exceeds 60%.'],
      ['Which classification also includes private companies and governments?', ['GICS', 'ICB', 'TRBC'], 2, 'The first two are for listed companies.'],
      ['Which industry is defensive and mature?', ['Biotechnology', 'Utilities', 'Steel'], 1, 'Stable demand, little growth.'],
      ['The HHI of a market of ten equal companies:', ['100', '1,000', '10,000'], 1, T`$10\cdot 10^2$.`],
      ['Best measure for comparing the profitability of industries:', ['ROIC', 'net income', 'ROE'], 0, 'Independent of size and leverage.'],
      ['For an airline a high-speed train is:', ['a rival', 'a new entrant', 'a substitute'], 2, 'The same need, another solution.'],
      ['Rivalry is stronger if:', ['the industry grows quickly', 'fixed costs and exit barriers are high', 'products differ strongly'], 1, 'Capacity has to be utilized at any price.'],
      ['Prohibiting smoking in restaurants is which PESTLE factor?', ['Economic', 'Legal', 'Technological'], 1, 'A change in regulation.'],
      ['Digital cameras for film makers were:', ['sustaining innovation', 'disruptive innovation', 'commoditization'], 1, 'They replaced the whole product.'],
      ['Differentiation pays if:', ['the extra price exceeds the extra cost', 'unit cost is the lowest', 'market share is the largest'], 0, 'And lasts.'],
      ['A manufacturer makes only wheelchairs for racing. Its strategy:', ['cost leadership', 'focus', 'unintentional'], 1, 'A narrow segment.'],
    ],
    sum: {
      formulas: [
        ['HHI', T`$\sum s_i^2$`, 'shares in percent; maximum 10,000'],
        ['effect of a merger', T`$\Delta HHI = 2 s_a s_b$`, ''],
        ['market share', T`$\dfrac{\text{revenue from the product}}{\text{industry sales}}$`, 'only the relevant revenue'],
        ['compound growth', T`$\Big(\dfrac{V_n}{V_0}\Big)^{1/n} - 1$`, 'for several years'],
      ],
      mistakes: [['“Fast-growing industry, so a good investment.”', 'Growth attracts competitors.'], ['Calling a competitor’s product a substitute.', 'A substitute is a different solution.'], ['Counting the whole revenue of a multi-product company.', 'Only what belongs to the industry.'], ['Listing all PESTLE factors with equal weight.', 'Only the key ones matter.'], ['Accepting market share bought by acquisition as success.', 'Look at organic growth.']],
      terms: [['base rate', 'usual profitability of the industry'], ['concentration', 'size distribution of companies'], ['barriers to entry', 'what protects those inside'], ['PESTLE', 'six outside influences'], ['disruptive innovation', 'makes the old unnecessary'], ['cost leadership', 'lowest cost'], ['stuck in the middle', 'neither cheap nor special'], ['organic growth', 'without acquisitions']],
      goals: [['Purposes and steps', '<a href="#in-why">Part 1</a>, T1'], ['Classification methods', '<a href="#in-class">Part 2</a>, T2'], ['Size, growth, profitability, market share', '<a href="#in-surv">Part 3</a>, T3, P1, P2, P3'], ['Five forces and PESTLE', '<a href="#in-force">Part 4</a>, T4, T5'], ['Competitive strategy and position', '<a href="#in-str">Part 5</a>, T6, P4']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The Equity topic of 2027 has been rebuilt; its industry analysis module is in a separate chapter.',
    },
    defs: { s: ['Market share', 'In percent.'], HHI: ['Herfindahl–Hirschman index', 'Measure of market concentration.'] },
    symbols: [[/(?<![A-Za-z\\])s_[1ainb]/,'s'], ['HHI', 'HHI'], [T`\text{HHI}`, 'HHI']],
    terms: [['ROIC', 'Operating profit after tax divided by all invested capital.'], ['survivorship bias', 'Those that have disappeared are missing from the data.'], ['cluster analysis', 'Statistical grouping by similarity.'], ['patent', 'Exclusive right to an invention for a limited time.'], ['incumbent', 'Company already established in the market.'], ['economic profit', 'Profit above the cost of capital.'], ['subsidies', 'State support.'], ['exit barriers', 'What makes leaving the industry expensive.']],
  });
})();
