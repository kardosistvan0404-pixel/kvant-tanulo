/* CFA Level I 2027 · Equities · Module 9: Industry and Competitive Analysis
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng } = KT.tools;

  function vizEntry(root) {
    const f = frame(root, 'Profit attracts competitors', 'An industry earns 25% on its capital, while the cost of capital is 9%. Every year new companies enter in proportion to the excess profit. How strongly do the barriers hold them back?');
    const b = slider(f.ctr, { label: 'Height of entry barriers', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return at the start', min: 0.1, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const k = 0.4 * (1 - b.value), y = t => 0.09 + (r.value - 0.09) * (1 - k) ** t, G = Array.from({ length: 21 }, (_, t) => [t, y(t)]), half = k > 0 ? Math.log(0.5) / Math.log(1 - k) : Infinity;
      let ep = 0; for (let t = 0; t < 21; t++) ep += (y(t) - 0.09) / 1.09 ** (t + 1);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 20], label: 'Years', format: n0, ticks: [0, 5, 10, 15, 20] }, y: { domain: [0, Math.max(0.2, r.value * 1.1)], label: 'Return on capital', format: p0 }, legend: [{ label: 'return of the industry', color: C1 }, { label: 'cost of capital 9%', color: C4 }], series: [KT.tools.band(G.map(g => g[0]), () => 0.09, x => y(x), C3, 0.18), { type: 'hline', value: 0.09, color: C4 }, { type: 'line', data: G, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Return in ten years: <b>${p1(y(10))}</b></span><span>The advantage halves in: <b>${half > 200 ? 'never' : n1(half) + ' years'}</b></span><span>Value of the advantage for 100 of capital: <b>${n0(100 * ep)}</b></span>`;
      explain(f.calc, [
        ['Part of the excess competed away in a year:', T`0.4\cdot(1 - ${F(b.value, 2)}) = ${P(k, 0)}`],
        ['Return in ten years:', T`9\% + ${P(r.value - 0.09, 0)}\cdot ${F(1 - k, 2)}^{10} = ${P(y(10), 1)}`],
        ['The green area, discounted and added up for 21 years, is the value of the advantage:', T`100\cdot\sum\frac{ROIC_t - 9\%}{1.09^t} = ${F(100 * ep, 0)}`],
        ['The moat is worth not what it earns this year, but how long it holds.', null],
      ]);
    }
    upd();
  }

  function vizSplit(root) {
    const f = frame(root, 'Where did the growth come from?', 'Our company’s revenue was 100 last year. How much of this year’s growth is due to prices, to the growth of the market, and to market share won from others?');
    const c = slider(f.ctr, { label: 'Growth of our revenue', min: -0.1, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Growth of the market in value', min: -0.1, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price increase in the industry', min: -0.05, max: 0.15, step: 0.01, value: 0.04, format: p0 }, upd);
    function upd() {
      const vol = (1 + m.value) / (1 + p.value) - 1, sh = (1 + c.value) / (1 + m.value) - 1, a = 100 * p.value, b = 100 * (1 + p.value) * vol, d = 100 * (1 + m.value) * sh, X = [['Price', a], ['Volume of the market', b], ['Market share', d]], lo = Math.min(0, a, a + b, a + b + d) - 1, hi = Math.max(0, a, a + b, a + b + d) + 1, k = 100 / (hi - lo); let run = 0;
      f.plot.innerHTML = bars([...X.map(([l, v]) => { const s = Math.min(run, run + v); run += v; return { label: l, off: (s - lo) * k, w: Math.abs(v) * k, color: v >= 0 ? C3 : C2, text: (v < -0.005 ? '−' : '+') + n2(Math.abs(v)) }; }), { label: 'Total growth', off: (Math.min(0, run) - lo) * k, w: Math.abs(run) * k, color: C1, text: (run < -0.005 ? '−' : '+') + n2(Math.abs(run)) }]);
      f.out.innerHTML = `<span>Volume of the market: <b>${p2(vol)}</b></span><span>Relative change of our share: <b>${p2(sh)}</b></span><span>A share of 20% became: <b>${p2(0.2 * (1 + sh))}</b></span>`;
      explain(f.calc, [
        ['Volume of the market without the price increase:', T`\frac{${F(1 + m.value, 2)}}{${F(1 + p.value, 2)}} - 1 = ${P(vol, 2)}`],
        ['Our growth compared with the market:', T`\frac{${F(1 + c.value, 2)}}{${F(1 + m.value, 2)}} - 1 = ${P(sh, 2)}`],
        ['Three factors give the total growth:', T`${F(1 + p.value, 2)}\cdot ${F(1 + vol, 4)}\cdot ${F(1 + sh, 4)} = ${F(1 + c.value, 2)}`],
        ['Growth from price is only lasting if there is pricing power; growth from the market is available to everybody; market share has to be taken from someone, and they will answer.', null],
      ]);
    }
    upd();
  }

  function vizWar(root) {
    const f = frame(root, 'Why do airlines cut prices?', 'A flight has 180 seats, and costs 14,000 whether it is full or empty. One more passenger costs only 10. Without a price cut 126 seats would be sold at 100.');
    const c = slider(f.ctr, { label: 'Our price cut', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Reaction of passengers (elasticity)', min: 1, max: 5, step: 0.1, value: 3, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'How much of the cut do rivals follow?', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const prof = (x, q) => { const d = Math.min(180, 126 * (1 + e.value * (1 - q) * x + 0.3 * q * x)); return [d * (100 * (1 - x) - 10) - 14000, d]; }, [v, d] = prof(c.value, r.value), G = linspace(0, 0.4, 80), a = [...G.map(x => prof(x, 0)[0]), ...G.map(x => prof(x, 1)[0])];
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 0.4], label: 'Price cut', format: p0 }, y: { domain: [Math.floor(Math.min(...a) / 1000) * 1000, Math.ceil(Math.max(...a) / 1000) * 1000], label: 'Profit of a flight', format: n0 }, legend: [{ label: 'nobody follows', color: C3 }, { label: 'everybody follows', color: C2 }, { label: 'as set', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: G.map(x => [x, prof(x, 0)[0]]), color: C3, width: 2 }, { type: 'line', data: G.map(x => [x, prof(x, 1)[0]]), color: C2, width: 2 }, { type: 'line', data: G.map(x => [x, prof(x, r.value)[0]]), color: C1, width: 3 }, { type: 'points', data: [[c.value, v]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Passengers: <b>${n0(d)}</b></span><span>Occupancy: <b>${p0(d / 180)}</b></span><span>Profit of the flight: <b>${v < 0 ? '−' : ''}${n0(Math.abs(v))}</b></span><span>Without a cut: <b>−2,660</b></span>`;
      explain(f.calc, [
        ['Passengers after the cut (at most 180):', T`126\cdot(1 + ${F((1 - r.value) * e.value + 0.3 * r.value, 2)}\cdot ${F(c.value, 2)}) \to ${F(d, 0)}`],
        ['Profit:', T`${F(d, 1)}\cdot(${F(100 * (1 - c.value), 0)} - 10) - 14\,000 = ${F(v, 0)}`],
        ['If nobody follows, the cut may pay, because an empty seat brings nothing. But this is true for every airline. When all of them cut, everyone is worse off: high fixed costs and an identical product lead to a price war.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'When does one winner take all?', 'Two platforms start with 55% and 45%. Every year a part of the users chooses again. How strongly do they prefer the place where the others are?');
    const a = slider(f.ctr, { label: 'Strength of the network effect', min: 0, max: 3, step: 0.1, value: 1.8, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Part of users choosing again in a year', min: 0.05, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const ch = x => { const u = x ** a.value, w = (1 - x) ** a.value; return u / (u + w); }; let x = 0.55; const D = [[0, x]]; for (let t = 1; t <= 20; t++) { x = (1 - s.value) * x + s.value * ch(x); D.push([t, x]); }
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 20], label: 'Years', format: n0, ticks: [0, 5, 10, 15, 20] }, y: { domain: [0, 1], label: 'Market share', format: p0 }, legend: [{ label: 'larger platform', color: C1 }, { label: 'smaller platform', color: C4 }], series: [{ type: 'line', data: D, color: C1, width: 3 }, { type: 'line', data: D.map(d => [d[0], 1 - d[1]]), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Share of the larger one in 20 years: <b>${p0(x)}</b></span><span>${a.value > 1.05 ? 'The advantage strengthens itself' : a.value < 0.95 ? 'The difference disappears' : 'The shares stay where they are'}</span>`;
      explain(f.calc, [
        ['Part of those choosing now who go to the larger one:', T`\frac{0.55^{${F(a.value, 1)}}}{0.55^{${F(a.value, 1)}} + 0.45^{${F(a.value, 1)}}} = ${P(ch(0.55), 1)}`],
        ['Share after one year:', T`${F(1 - s.value, 2)}\cdot 55\% + ${F(s.value, 2)}\cdot ${P(ch(0.55), 1)} = ${P(D[1][1], 1)}`],
        ['If the strength is above 1, the larger one attracts more than its own share, and the market tips. High switching costs (few people choosing again) slow this down, and protect the smaller one as well.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'How much cheaper is the big one?', 'In many industries unit cost falls by a constant percentage each time cumulative output doubles. The small company has produced 1 unit so far, at a cost of 100.');
    const q = slider(f.ctr, { label: 'How many times larger is the leader?', min: 1, max: 32, step: 1, value: 8, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Fall of costs at each doubling', min: 0, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Market price', min: 40, max: 140, step: 5, value: 105, format: n0 }, upd);
    function upd() {
      const h = Math.log(1 - l.value) / Math.log(2), C = x => 100 * x ** h, c = C(q.value), G = linspace(1, 32, 120);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [1, 32], label: 'Cumulative output (small company = 1)', format: n0, ticks: [1, 4, 8, 16, 24, 32] }, y: { domain: [0, 145], label: 'Cost of a unit', format: n0 }, legend: [{ label: 'unit cost', color: C1 }, { label: 'market price', color: C4 }], series: [{ type: 'hline', value: p.value, color: C4 }, { type: 'line', data: G.map(x => [x, C(x)]), color: C1, width: 3 }, { type: 'points', data: [[1, 100]], color: C2, r: 7 }, { type: 'points', data: [[q.value, c]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Cost of the leader: <b>${n1(c)}</b></span><span>Margin of the leader: <b>${p0(1 - c / p.value)}</b></span><span>Margin of the small one: <b>${p0(1 - 100 / p.value)}</b></span>`;
      explain(f.calc, [
        ['How many doublings?', T`\log_2 ${q.value} = ${F(Math.log2(q.value), 2)}`],
        ['Cost of the leader:', T`100\cdot ${F(1 - l.value, 2)}^{${F(Math.log2(q.value), 2)}} = ${F(c, 1)}`],
        [p.value < 100 && p.value > c ? 'At this price the leader still earns, the small one loses on every unit. The leader may even set such a price on purpose.' : p.value <= c ? 'At this price both lose money.' : 'Both earn, but the leader earns much more from the same price, and can spend it on development.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/industry',
    kicker: 'CFA Level I 2027 · Equities · Module 9',
    title: 'Industry and Competitive Analysis',
    lead: 'There are industries in which even a mediocre management earns well, and others in which even a genius barely survives. The difference is structure: who can enter, who can ask for a lower price, and what customers can use instead. In this module we learn to read this structure, and find what protects high returns from competitors.',
    tex: T`HHI = \sum_i \htmlClass{c-beta}{s_i}^{\htmlClass{c-prem}{2}}`,
    legend: [['c-beta', 'market share of company i, in percent'], ['c-prem', 'the big ones count more']],
    story: [
      ['in-size', '<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="60" cy="32" r="24"/><path d="M60 32 V8 M60 32 L82 42 M60 32 L42 48"/></g><path d="M60 32 V8 A24 24 0 0 1 82 42 Z" fill="var(--hero-accent)"/>', 'Size and shares', 'Who are the players?'],
      ['in-forces', '<circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><path d="M60 4 V18 M60 60 V46 M14 32 H46 M106 32 H74 M24 10 L50 25" stroke="currentColor" stroke-width="3"/>', 'Five forces', 'Who takes the profit?'],
      ['in-env', '<path d="M10 44 A18 14 0 0 1 34 24 A22 20 0 0 1 76 20 A16 14 0 0 1 104 44 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M36 50 L30 60 M60 50 L54 60 M84 50 L78 60" stroke="var(--hero-accent)" stroke-width="4"/>', 'Environment, life cycle', 'PESTLE and ageing'],
      ['in-moat', '<path d="M42 44 V18 H50 V24 H56 V18 H64 V24 H70 V18 H78 V44 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 54 C24 46 36 62 50 54 S76 46 90 54 S104 58 112 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Strategy and moat', 'What protects the castle?'],
    ],
    secs: [
      ['in-theory', 'Theory', 'Theory: who may keep the profit?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Industry</b><p>Companies offering similar products, among which customers choose.</p></div>
<div><b>Barrier to entry</b><p>What keeps new competitors away.</p></div>
<div><b>Economic moat</b><p>A lasting advantage that keeps returns above the cost of capital.</p></div>
<div><b>Switching cost</b><p>What it costs a customer to go to somebody else.</p></div>
<div><b>Network effect</b><p>The product is worth more if others use it too.</p></div>
<div><b>Concentration</b><p>How large a part of the market belongs to a few companies.</p></div>
<div><b>Substitute</b><p>A different product that satisfies the same need.</p></div>
<div><b>Cyclical industry</b><p>Its demand swings with the economy.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1970s industrial economists examined how companies can limit competition, so that the authorities could prevent it. <b>Michael Porter</b>, a young teacher at Harvard, turned the question round: if this is what the authority forbids, then this is what a company should look for. His article of 1979 on the five forces became one of the most quoted works in business. The word “moat” was made popular by Warren Buffett, who looks for castles surrounded by a wide moat with crocodiles in it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: high profit is an invitation</h3>
<p>Under perfect competition excess profit attracts entrants, who push prices down until the return falls to the cost of capital. A permanently higher ROIC only exists where something prevents this. Industry analysis looks for this “something”.</p>
<viz entry>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The borders of the market are drawn well.</b> With narrow borders every company looks like a monopoly.</p>
<p><b>2. Market shares are stable.</b> Even a concentrated industry can compete fiercely if the product is identical, for example airlines.</p>
<p><b>3. The life cycle is orderly.</b> In reality stages may be left out, or begin again.</p>
<p><b>4. The past return of the industry says something about the future.</b> A new technology or regulation can redraw it in a few years.</p>
</div>`],
      ['in-size', 'Size and shares', 'Classification, size, growth, concentration', T`
<table class="t"><tr><th>Classification</th><th>Basis</th><th>For what?</th></tr>
<tr><td>Commercial (GICS, ICB)</td><td>main activity, by revenue</td><td>indexes, comparison of funds</td></tr>
<tr><td>Governmental</td><td>activity</td><td>statistics</td></tr>
<tr><td>Statistical</td><td>returns moving together</td><td>risk models; groups may be hard to explain</td></tr></table>
<p>Limits: companies with several lines, activities changing over time. Classification is a starting point, not a final peer group. By sensitivity to the business cycle: <b>cyclical</b> (cars), <b>defensive</b> (food), <b>growth</b>.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Concentration</span>$$HHI = \sum s_i^2$$</div>
<div class="fcard"><span class="flabel">Equivalent number of equal companies</span>$$N_{eq} = \frac{10\,000}{HHI}$$</div>
<div class="fcard"><span class="flabel">Average yearly growth</span>$$CAGR = \Big(\frac{V_n}{V_0}\Big)^{1/n} - 1$$</div>
</div>
<p>If two companies with shares $a$ and $b$ merge, the HHI grows by $2ab$. This is the first number competition authorities look at.</p>
<viz split>`],
      ['in-forces', 'Five forces', 'Porter’s five forces', T`
<deal five>
<table class="t"><tr><th>Force</th><th>Strong if…</th><th>Consequence</th></tr>
<tr><td><b>Rivalry</b></td><td>many similar companies, slow market, high fixed costs, exit barriers</td><td>price war</td></tr>
<tr><td><b>New entrants</b></td><td>little capital needed, no brand</td><td>short-lived profit</td></tr>
<tr><td><b>Substitutes</b></td><td>cheap, easy to change</td><td>a ceiling on the price</td></tr>
<tr><td><b>Suppliers</b></td><td>few, unique</td><td>costs grow</td></tr>
<tr><td><b>Customers</b></td><td>few, large, price-sensitive</td><td>prices fall</td></tr></table>
<div class="box key"><p>A strong force always <b>reduces</b> the profitability of the industry. High barriers to entry therefore mean a <b>weak</b> threat of new entrants. High exit barriers on the other hand increase rivalry: loss-makers stay too.</p></div>
<viz war>`],
      ['in-env', 'Environment, life cycle', 'PESTLE and the life cycle', T`
<table class="t"><tr><th></th><th>Influence</th><th>Example: electric bicycles</th></tr>
<tr><td><b>P</b></td><td>political</td><td>city subsidies</td></tr>
<tr><td><b>E</b></td><td>economic</td><td>price of fuel, consumer credit</td></tr>
<tr><td><b>S</b></td><td>social</td><td>older people also want to cycle</td></tr>
<tr><td><b>T</b></td><td>technological</td><td>cheaper batteries</td></tr>
<tr><td><b>L</b></td><td>legal</td><td>speed limit, helmets</td></tr>
<tr><td><b>E</b></td><td>environmental</td><td>recycling of batteries</td></tr></table>
<p>The point is not the list, but which item changes one of the five forces.</p>
<div class="compare">
<div><h4>Embryonic, growth</h4><p>Few customers, high prices, then fast expansion. Competition is hidden by growth.</p></div>
<div><h4>Shakeout</h4><p>Demand slows, capacity remains, prices fall. The weak ones disappear.</p></div>
<div><h4>Mature, decline</h4><p>Few large companies, replacement demand; then overcapacity and mergers.</p></div>
</div>
<p>Limit: a change of technology can restart the cycle at any time, and not every company of an industry is at the same stage.</p>`],
      ['in-moat', 'Strategy and moat', 'Strategy and sources of advantage', T`
<table class="t"><tr><th>Strategy</th><th>How does it earn?</th><th>What must it do well?</th></tr>
<tr><td><b>Cost leader</b></td><td>lowest unit cost</td><td>size, efficiency, tight control</td></tr>
<tr><td><b>Differentiation</b></td><td>a uniqueness that bears a higher price</td><td>brand, development, service</td></tr>
<tr><td><b>Focus</b></td><td>one or the other in a narrow market</td><td>knowing a group better than anyone</td></tr></table>
<p>The worst is to be stuck in the middle: neither cheap nor special.</p>
<viz exp>
<h3>Where does a lasting advantage come from?</h3>
<p>Network effect, switching cost, economies of scale, intangible rights (patent, licence, brand), favourable cost position (location, raw material).</p>
<viz net>`],
      ['in-prac', 'In practice', 'How is it done in practice? Parcel delivery', T`
<ol class="steps">
<li><b>Borders</b><span class="who">analyst</span><p>Parcels to homes and to lockers, one country. Letters and pallets are left out.</p></li>
<li><b>Size</b><p>From 500 million to 730 million in five years: 7.9% a year. Of this 4 points are price.</p></li>
<li><b>Players</b><p>Shares of 35, 25, 20, 10 and 10%: HHI is 2,450, approximately four equal companies.</p></li>
<li><b>Forces</b><p>One web shop gives 30% of parcels: strong customer. Couriers can go to another company tomorrow: strong supplier.</p></li>
<li><b>What changes?</b><p>Lockers. A locker costs a lot, but a parcel is three times cheaper to deliver there, and good places run out: a barrier is being born.</p></li>
<li><b>Discussion</b><span class="who">portfolio manager</span><p>“So we do not have to buy the fastest grower, but the one with the most lockers in good places.”</p></li>
<li><b>Sign to be watched</b><p>If the web shop starts to put out its own lockers, the thesis is over.</p></li>
</ol>`],
    ],
    deals: {
      five: { w: 740, h: 420, aria: 'Five forces around the industry', nodes: { R: { x: 370, y: 200, label: 'Rivalry', sub: 'within the industry', kind: 'me', w: 170 }, N: { x: 370, y: 45, label: 'New entrants', sub: 'weak: capital, permits', kind: 'mkt', w: 190 }, S: { x: 110, y: 200, label: 'Suppliers', sub: 'medium: chips', kind: 'bank', w: 170 }, C: { x: 630, y: 200, label: 'Customers', sub: 'small weak, large strong', kind: 'bank', w: 190 }, U: { x: 370, y: 350, label: 'Substitutes', sub: 'own servers', kind: 'mkt', w: 190 } }, edges: [{ from: 'N', to: 'R', label: 'price', color: 'c3' }, { from: 'S', to: 'R', label: 'cost', color: 'c4' }, { from: 'C', to: 'R', label: 'price', color: 'c2' }, { from: 'U', to: 'R', label: 'price ceiling', color: 'c1' }], caption: 'Example: cloud computing. Above average profitability; main risks are regulation and large customers.' },
    },
    viz: { entry: vizEntry, split: vizSplit, war: vizWar, exp: vizExp, net: vizNet },
    qa: [
      ['Why can share returns be weak in a fast-growing industry?', 'Because growth is not the same as value creation. Fast expansion attracts entrants and capital, competition takes away the margin, many new shares are issued for growth, and investors have often paid for the expectation in advance. Value is created where ROIC stays above the cost of capital, and the price does not contain this yet.', ['entrants, margin', 'dilution', 'already in the price']],
      ['Can competition be fierce in a concentrated industry?', 'Yes. Concentration only shows how few players there are. If the product is uniform, fixed costs are high, capacity cannot be stored, and leaving is expensive, even two or three companies can start a price war. Airlines are an example. In other places, such as carbonated drinks, a few companies with strong brands compete with advertising instead of price.', ['uniform product', 'fixed cost, exit barrier', 'brand vs price']],
      ['How do PESTLE and the five forces belong together?', 'PESTLE collects outside influences, the five forces show who takes away the profit. The first is useful if we translate each influence into a force: a standard charger lowers switching costs, so it strengthens customers and entrants. An item that changes no force hardly changes profitability either.', ['outside influences', 'translate into a force', 'example']],
      ['How would you decide whether an advantage is lasting?', 'We look for the source: network, switching cost, scale, intangible right or cost position. We examine whether it can be copied, how much it would cost and how long it would take. Numbers: a ROIC persistently above WACC, stable market share, price increases without a loss of customers. Finally we ask what would destroy it: new technology, expiry of a patent, regulation.', ['source of advantage', 'persistent ROIC, shares', 'what destroys it']],
      ['What are the limits of classification systems?', 'They put a company in one group based on its main activity, even if it has several lines. The groups are changed rarely, so a company that has changed may be in the wrong place. Companies in the same group can have entirely different customers or risks. So it is good for a start, but the peer group has to be selected by business model.', ['several business lines', 'slow to change', 'peer group separately']],
    ],
    probs: [
      ['Growth', 'The market grew from 500 to 730 in five years. Average growth? How large will it be in another five years at the same pace?', [
        ['CAGR', T`$$\Big(\frac{730}{500}\Big)^{1/5} - 1 = 7.86\%$$`],
        ['Continued', T`$$\frac{730^2}{500} = 1066$$`]]],
      ['Concentration', 'Shares 35, 25, 20, 10, 10%. HHI, equivalent number of companies? The two smallest merge.', [
        ['HHI', T`$$1225 + 625 + 400 + 100 + 100 = 2450$$`],
        ['Equivalent number', T`$$\frac{10\,000}{2450} = 4.1$$`],
        ['Merger', T`$$+2\cdot 10\cdot 10 = 200\ \Rightarrow\ 2650$$`]]],
      ['Market share', 'Our company grew by 8%, the market by 5%. We had a share of 20%.', [
        ['Relative change', T`$$\frac{1.08}{1.05} - 1 = 2.86\%$$`],
        ['New share', T`$$20\%\cdot 1.0286 = 20.57\%$$ Most of the growth was the growth of the market.`]]],
      ['Price and volume', 'The market grew by 6% in value, prices by 4%.', [
        ['Volume', T`$$\frac{1.06}{1.04} - 1 = 1.92\%$$ Mostly a price increase: this points to a mature market.`]]],
      ['Experience curve', 'Costs fall by 20% at each doubling. The leader has produced 8 times more than we have; our unit cost is 100. Its unit cost? How large is its margin if the price is 105?', [
        ['Cost', T`$$100\cdot 0.8^3 = 51.2$$`],
        ['Margin', T`$$\frac{105 - 51.2}{105} = 51\%$$ Ours is 4.8%.`]]],
      ['Price war', 'Fixed cost of a flight 14,000, a passenger costs 10. Price 100, 126 passengers. We cut by 10%: a) alone, demand grows by 30%; b) everyone follows, demand grows by 3%.', [
        ['Before', T`$$126\cdot 90 - 14\,000 = -2660$$`],
        ['Alone', T`$$163.8\cdot 80 - 14\,000 = -896$$ Better.`],
        ['Everyone', T`$$129.8\cdot 80 - 14\,000 = -3618$$ Worse than at the beginning.`]]],
    ],
    mcq: [
      ['Two companies with 50% each. HHI:', ['100', '2,500', '5,000'], 2, '2 · 2,500.'],
      ['High switching costs make customers:', ['weaker', 'stronger', 'unaffected'], 0, 'It is harder to leave.'],
      ['Typical of the shakeout stage:', ['no competition', 'price competition and overcapacity', 'no demand'], 1, 'Demand growth slows.'],
      ['Ten equal companies. HHI:', ['100', '1,000', '10,000'], 1, '10 · 100.'],
      ['High exit barriers:', ['increase rivalry', 'reduce rivalry', 'do not affect it'], 0, 'Loss-makers stay.'],
      ['Shares of 15% and 20% merge. HHI grows by:', ['35', '300', '600'], 2, '2 · 15 · 20.'],
      ['A universal charger standard appears. The switching cost:', ['falls', 'rises', 'does not change'], 0, 'The threat of customers and entrants grows.'],
      ['Basis of statistical classification:', ['main revenue', 'returns moving together', 'number of employees'], 1, 'Statistical grouping looks only at which shares have moved together in the past, not at what the companies sell. Grouping by main revenue is the approach of commercial systems such as GICS.'],
      ['Our revenue grew by 3%, the market by 6%. Our share:', ['grew', 'fell', 'did not change'], 1, '1.03/1.06.'],
      ['Food retail is typically:', ['cyclical', 'defensive', 'embryonic'], 1, 'Demand hardly swings.'],
      ['The product is worth more the more people use it:', ['economies of scale', 'network effect', 'switching cost'], 1, 'With a network effect every additional user raises the value for all others. Economies of scale lower the cost per unit, which is something different.'],
      ['Threat of new entrants is weak if:', ['little capital is needed', 'a licence and large capital are needed', 'the product is uniform'], 1, 'High barrier.'],
    ],
    sum: {
      formulas: [['concentration', T`$\sum s_i^2$`, 'shares in percent'], ['equivalent number of companies', T`$10\,000/HHI$`, ''], ['effect of a merger', T`$\Delta HHI = 2ab$`, 'a and b: shares'], ['yearly growth', T`$(V_n/V_0)^{1/n} - 1$`, ''], ['gain of market share', T`$\dfrac{1 + g_c}{1 + g_m} - 1$`, 'company and market']],
      mistakes: [['High barrier to entry = strong threat.', 'Weak threat.'], ['Growth industry = good investment.', 'ROIC and price decide.'], ['Few players = no competition.', 'See airlines.'], ['PESTLE as a mere list.', 'Which force does it change?']],
      terms: [['barriers to entry', 'what keeps newcomers away'], ['bargaining power', 'ability to get a better price'], ['substitute', 'another product for the same need'], ['economic moat', 'lasting protection of returns'], ['shakeout', 'stage when weak companies disappear'], ['cost leadership', 'lowest unit cost in the industry']],
      goals: [['Classification', '<a href="#in-size">Part 1</a>, T5'], ['Size, growth, shares', '<a href="#in-size">Part 1</a>, P1–P4'], ['Five forces, PESTLE', '<a href="#in-forces">Part 2</a>, <a href="#in-env">Part 3</a>, T2–T3, P6'], ['Strategy and lasting advantage', '<a href="#in-moat">Part 4</a>, T1, T4, P5']],
      note: '<b>Which year is your exam?</b> This module is in the curriculum in both years, but was rebuilt for <b>2027</b>. The 2026 chapter: <a href="#/cfa1eq/industry">Industry and Competitive Analysis</a>. This one can be studied on its own; the explanations are our own.',
    },
    defs: { hhi: ['Herfindahl–Hirschman index', 'From near 0 to 10,000.'], s: ['Market share of company i', 'In percent.'], Neq: ['Equivalent number of equal companies', ''], cagr: ['Average yearly growth', 'Compound annual growth rate.'], Vn: ['Final value', ''], V0: ['Initial value', ''], n: ['Number of years', ''], a: ['Market share of one merging company', ''], b: ['Market share of the other merging company', ''], gc: ['Growth of the company', ''], gm: ['Growth of the market', ''] },
    symbols: [[/(?<![A-Za-z\\])HHI/, 'hhi'], [/s_i/, 's'], [/N_\{eq\}/, 'Neq'], [/(?<![A-Za-z\\])CAGR/, 'cagr'], ['V_n', 'Vn'], ['V_0', 'V0'], ['g_c', 'gc'], ['g_m', 'gm']],
    terms: [['ROIC', 'After-tax operating profit divided by invested capital.'], ['cost of capital', 'Return expected by those who finance the company.'], ['exit barriers', 'What makes leaving an industry expensive, for example special machines or severance pay.'], ['economies of scale', 'Larger output, lower unit cost.'], ['elasticity', 'By how many percent demand changes if the price changes by 1%.'], ['overcapacity', 'More can be produced than sold.'], ['pricing power', 'Raising prices without losing many customers.']],
  });
})();
