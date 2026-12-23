/* CFA Level II · Economics · Economic Growth
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace, sp } = KT.tools;

  function vizAcc(root) {
    const f = frame(root, 'What is growth made of?', 'Growth of potential GDP from three sources: more machines, more work, better technology.');
    const a = slider(f.ctr, { label: 'α: share of capital in income', min: 0.2, max: 0.5, step: 0.01, value: 0.35, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Growth of capital', min: -0.02, max: 0.12, step: 0.005, value: 0.04, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Growth of labour', min: -0.02, max: 0.04, step: 0.002, value: 0.01, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Total factor productivity', min: -0.01, max: 0.04, step: 0.002, value: 0.012, format: p1 }, upd);
    function upd() {
      const X = [a.value * k.value, (1 - a.value) * l.value, t.value], y = X[0] + X[1] + X[2], z = v => ({ off: Math.min(25, 25 + v / 0.1 * 75), w: Math.abs(v) / 0.1 * 75 });
      f.plot.innerHTML = bars([{ label: 'Capital', ...z(X[0]), color: C1, text: p2(X[0]) }, { label: 'Labour', ...z(X[1]), color: C4, text: p2(X[1]) }, { label: 'Productivity', ...z(X[2]), color: C3, text: p2(X[2]) }, { label: 'Potential GDP', ...z(y), color: C2, text: p2(y) }]);
      const lp = a.value * (k.value - l.value) + t.value;
      f.out.innerHTML = `<span>Growth of potential GDP: <b>${p2(y)}</b></span><span>Growth per worker: <b>${p2(lp)}</b></span><span>Of this from deeper capital: <b>${p2(a.value * (k.value - l.value))}</b></span>`;
      explain(f.calc, [
        ['Growth accounting equation (Solow):', T`\frac{\Delta Y}{Y} = \frac{\Delta A}{A} + \alpha\frac{\Delta K}{K} + (1 - \alpha)\frac{\Delta L}{L}`],
        ['With the numbers set:', T`${P(t.value, 1)} + ${F(a.value, 2)}\cdot ${PP(k.value, 1)} + ${F(1 - a.value, 2)}\cdot ${PP(l.value, 1)} = ${P(y, 2)}`],
        ['Per worker: only what capital grows faster than labour (deepening), and technology count.', T`${F(a.value, 2)}\cdot(${P(k.value, 1)} - ${PP(l.value, 1)}) + ${P(t.value, 1)} = ${P(lp, 2)}`],
        ['In real data technology cannot be measured directly. It is what remains after subtracting the other two: the “Solow residual”.', null],
      ]);
    }
    upd();
  }

  function vizProd(root) {
    const f = frame(root, 'The tenth computer on the desk', 'Output per worker as a function of capital per worker. Moving along the curve is capital deepening; lifting the curve is technological progress.');
    const k = slider(f.ctr, { label: 'Capital per worker, thousand', min: 10, max: 400, step: 10, value: 80, format: n0 }, upd);
    const A = slider(f.ctr, { label: 'Level of technology', min: 5, max: 20, step: 0.5, value: 10, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'α', min: 0.2, max: 0.6, step: 0.05, value: 0.35, format: n2 }, upd);
    function upd() {
      const y = (v, t = A.value) => t * v ** a.value, q = y(k.value), m = a.value * q / k.value, G = linspace(1, 400, 120), hi = Math.max(y(400), 10 * 400 ** a.value) * 1.05;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 400], label: 'Capital per worker, thousand', format: n0 }, y: { domain: [0, hi], label: 'Output per worker, thousand', format: n0 }, legend: [{ label: 'production function', color: C1 }, { label: 'with technology at 10', color: MUTED }, { label: 'marginal product of capital (slope)', color: C2 }], series: [{ type: 'line', data: G.map(v => [v, y(v, 10)]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: G.map(v => [v, y(v)]), color: C1, width: 3 }, { type: 'line', data: [-60, 60].map(d => [Math.max(0, k.value + d), q + m * (Math.max(0, k.value + d) - k.value)]), color: C2, width: 2.5 }, { type: 'points', data: [[k.value, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Output per worker: <b>${n1(q)} thousand</b></span><span>One more thousand of capital brings: <b>${n0(m * 1000)}</b></span><span>Output of a unit of capital: <b>${n2(q / k.value)}</b></span>`;
      explain(f.calc, [
        ['Cobb–Douglas production function per worker:', T`y = \frac{Y}{L} = A\,k^{\alpha} = ${F(A.value, 1)}\cdot ${k.value}^{${F(a.value, 2)}} = ${F(q, 1)}`],
        ['Marginal product of capital, which in equilibrium is equal to its cost (interest + depreciation):', T`MPK = \alpha\frac{Y}{K} = ${F(a.value, 2)}\cdot\frac{${F(q, 1)}}{${k.value}} = ${P(m, 1)}`],
        ['With twice as much capital, output grows by this much only:', T`2^{${F(a.value, 2)}} - 1 = ${P(2 ** a.value - 1, 0)}`],
        ['In poor countries, where there is little capital, a new machine helps a lot. In rich ones only better technology helps in the long run.', null],
      ]);
    }
    upd();
  }

  function vizTheo(root) {
    const f = frame(root, 'The country starts saving more: what happens?', 'From year 10 the savings rate rises. The two theories agree about the first years, and disagree about eternity.');
    const s = slider(f.ctr, { label: 'New savings rate (before: 20%)', min: 0.1, max: 0.4, step: 0.01, value: 0.3, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Technology, yearly', min: 0, max: 0.03, step: 0.002, value: 0.01, format: p1 }, upd);
    function upd() {
      const al = 0.35, d = 0.05, n = 0.01, gs = g.value / (1 - al), kap = 0.2 / (gs + n + d); let r = kap; const N = [], E = [], AK = (gs + n + d) / 0.2, lvl = []; let y = 1, y0 = 1;
      for (let t = 0; t <= 80; t++) { const sv = t < 10 ? 0.2 : s.value, gk = sv / r - d, gy = al * gk + g.value + (1 - al) * n; N.push([t, gy - n]); E.push([t, sv * AK - d - n]); lvl.push([t, y]); r *= 1 + gk - gy; y *= 1 + gy - n; y0 *= 1 + gs; }
      const all = [...N, ...E].map(q => q[1]), lo = Math.min(0, ...all) - 0.005, hi = Math.max(...all) + 0.005;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 80], label: 'Year', format: n0 }, y: { domain: [lo, hi], label: 'Growth of output per person', format: KT.tools.ap }, legend: [{ label: 'neoclassical', color: C1 }, { label: 'endogenous', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 10, color: MUTED }, { type: 'line', data: E, color: C3, width: 3 }, { type: 'line', data: N, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Before: <b>${p1(gs)}</b></span><span>Neoclassical, in the long run: <b>${p1(gs)}</b>, but the level ends up <b>${p0((s.value / 0.2) ** (al / (1 - al)) - 1)}</b> ${s.value >= 0.2 ? 'higher' : ''}</span><span>Endogenous, for ever: <b>${p1(s.value * AK - d - n)}</b></span>`;
      explain(f.calc, [
        ['Neoclassical steady state: growth per person depends only on technology.', T`g^* = \frac{\theta}{1 - \alpha} = \frac{${P(g.value, 1)}}{0.65} = ${P(gs, 2)}`],
        ['The higher savings only raise the level, by this ratio:', T`\left(\frac{${F(s.value, 2)}}{0.20}\right)^{\frac{0.35}{0.65}} = ${F((s.value / 0.2) ** (al / (1 - al)), 3)}`],
        ['Endogenous (AK) model: the return on capital does not diminish, because knowledge spreads to others too. Growth per person is lastingly:', T`s\cdot c - \delta - n = ${F(s.value, 2)}\cdot ${F(AK, 3)} - 5\% - 1\% = ${P(s.value * AK - d - n, 2)}`],
        ['The parameter c was chosen so that the two models start from the same growth.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'How long does catching up take?', 'Income per person of a poor and a rich country. Will the gap close?');
    const r = slider(f.ctr, { label: 'Poor country: income as % of the rich', min: 0.05, max: 0.9, step: 0.05, value: 0.3, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Growth of the poor country', min: 0, max: 0.09, step: 0.0025, value: 0.045, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Growth of the rich country', min: 0, max: 0.04, step: 0.0025, value: 0.015, format: p2 }, upd);
    function upd() {
      const t = a.value > b.value ? Math.log(1 / r.value) / Math.log((1 + a.value) / (1 + b.value)) : Infinity, G = linspace(0, 80, 80), pa = x => 100 * r.value * (1 + a.value) ** x, pb = x => 100 * (1 + b.value) ** x, hi = Math.min(600, Math.max(pa(80), pb(80))) * 1.05;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 80], label: 'Years', format: n0 }, y: { domain: [0, hi], label: 'Income per person (rich today = 100)', format: n0 }, legend: [{ label: 'rich country', color: C1 }, { label: 'poor country', color: C2 }], series: [{ type: 'line', data: G.map(x => [x, pb(x)]), color: C1, width: 3 }, { type: 'line', data: G.map(x => [x, pa(x)]).filter(q => q[1] <= hi), color: C2, width: 3 }, ...(t <= 80 ? [{ type: 'points', data: [[t, pb(t)]], color: C4, r: 7 }] : [])] });
      f.out.innerHTML = `<span>${isFinite(t) ? `Catches up in <b>${n0(t)} years</b>` : '<b>Never catches up</b>'}</span><span>Doubling time of the poor country: <b>${a.value ? n0(Math.log(2) / Math.log(1 + a.value)) + ' years' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Condition of catching up:', T`${P(r.value, 0)}\cdot ${F(1 + a.value, 4)}^t = ${F(1 + b.value, 4)}^t`],
        ['Solution:', isFinite(t) ? T`t = \frac{\ln(1/${F(r.value, 2)})}{\ln(${F(1 + a.value, 4)}/${F(1 + b.value, 4)})} = ${F(t, 0)}` : T`\text{there is none: the poor country does not grow faster}`],
        ['In reality growth slows down when approaching the rich one, so the last stretch is the longest. And whether growth is really faster depends on savings, population growth and institutions: conditional and club convergence.', null],
      ]);
    }
    upd();
  }

  function vizStock(root) {
    const f = frame(root, 'Why can’t shares outrun the economy for ever?', 'The total value of shares = GDP × profits as a share of GDP × price/earnings. Set the yearly change of each of them.');
    const g = slider(f.ctr, { label: 'Growth of nominal GDP', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Yearly growth of the share of profits', min: -0.04, max: 0.04, step: 0.005, value: 0.01, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Yearly growth of P/E', min: -0.04, max: 0.04, step: 0.005, value: 0.01, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 60, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const s = 0.08 * (1 + e.value) ** n.value, q = 18 * (1 + p.value) ** n.value, r = (1 + g.value) * (1 + e.value) * (1 + p.value) - 1, G = linspace(0, 60, 60), hi = Math.max((1 + r) ** 60, (1 + g.value) ** 60) * 1.05;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 60], label: 'Years', format: n0 }, y: { domain: [0, hi], label: 'Multiple of today’s value', format: n0 }, legend: [{ label: 'value of shares', color: C2 }, { label: 'GDP', color: C1 }], series: [{ type: 'line', data: G.map(t => [t, (1 + g.value) ** t]), color: C1, width: 3 }, { type: 'line', data: G.map(t => [t, (1 + r) ** t]), color: C2, width: 3 }, { type: 'vline', value: n.value, color: MUTED }] });
      f.out.innerHTML = `<span>Growth of share values: <b>${p1(r)}</b> a year</span><span>After ${n.value} years profits would be <b>${p0(s)}</b> of GDP</span><span>and P/E <b>${n0(q)}</b></span><span>${s > 0.2 || q > 40 ? '<b>Hardly possible</b>' : ''}</span>`;
      explain(f.calc, [
        ['Decomposition:', T`P = GDP\cdot\frac{E}{GDP}\cdot\frac{P}{E}`],
        ['Yearly growth:', T`${F(1 + g.value, 3)}\cdot ${F(1 + e.value, 3)}\cdot ${F(1 + p.value, 3)} - 1 = ${P(r, 2)}`],
        ['The share of profits (8% today) and P/E (18 today) cannot grow without limit:', T`8\%\cdot ${F(1 + e.value, 3)}^{${n.value}} = ${P(s, 1)},\qquad 18\cdot ${F(1 + p.value, 3)}^{${n.value}} = ${F(q, 1)}`],
        ['Therefore their long-run growth is zero, and the value of shares grows at the pace of nominal GDP. The return of a single share may differ: dividends are added, new issues dilute.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2econ/growth', level: 'II',
    kicker: 'CFA Level II · Economics',
    title: 'Economic Growth',
    lead: 'With a growth of 2% a year income doubles in 35 years, with 5% in 14. This small difference decides whether the grandchildren of a poor country will be rich. For an investor it matters as well: in the long run the profits of companies cannot grow faster than the economy in which they earn them.',
    tex: T`\frac{\Delta Y}{Y} = \htmlClass{c-prem}{\frac{\Delta A}{A}} + \htmlClass{c-beta}{\alpha\frac{\Delta K}{K} + (1 - \alpha)\frac{\Delta L}{L}}`,
    legend: [['c-prem', 'better technology'], ['c-beta', 'more capital and more labour']],
    story: [
      ['gr-inv', '<path d="M12 54 H108" stroke="currentColor" stroke-width="3"/><path d="M12 48 C50 44 80 30 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 50 L30 40 L42 48 L60 26 L72 38 L88 14 L98 22 L108 12" fill="none" stroke="currentColor" stroke-width="2"/>', 'Growth and markets', 'Shares and GDP'],
      ['gr-src', '<rect x="20" y="38" width="22" height="18" fill="currentColor"/><rect x="50" y="30" width="22" height="26" fill="currentColor"/><rect x="80" y="10" width="22" height="46" fill="var(--hero-accent)"/>', 'Sources', 'Capital, labour, technology'],
      ['gr-theo', '<path d="M60 56 V34 M60 34 C60 20 40 22 26 10 M60 34 C60 20 80 22 94 10 M60 34 V8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="94" cy="10" r="6" fill="var(--hero-accent)"/>', 'Three theories', 'Does it ever stop?'],
      ['gr-conv', '<path d="M12 14 C50 12 80 10 108 8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 56 C50 48 80 16 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Convergence', 'Do the poor catch up?'],
    ],
    secs: [
      ['gr-theory', 'Theory', 'Theory: where does wealth come from?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>GDP per person</b><p>Measure of the standard of living.</p></div>
<div><b>Potential GDP</b><p>The most that can be produced lastingly without rising inflation.</p></div>
<div><b>Production function</b><p>How much output is made from capital and labour.</p></div>
<div><b>Capital deepening</b><p>Capital per worker grows.</p></div>
<div><b>Total factor productivity (A)</b><p>What is not explained by the quantity of capital and labour: technology, organisation.</p></div>
<div><b>Human capital</b><p>Knowledge and health of people.</p></div>
<div><b>Steady state</b><p>Output and capital grow at the same pace, their ratio is constant.</p></div>
<div><b>Convergence</b><p>Poorer countries catch up with richer ones.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1798 <b>Thomas Malthus</b> predicted that every improvement is eaten up by a growing population, and people will always be poor. Until his time this was true, and from then on it no longer was. In 1957 <b>Robert Solow</b> calculated from American data what had caused growth between 1909 and 1949: only one eighth of the growth per working hour came from more machines, seven eighths from something else that he called technical change. A colleague named this residual “the measure of our ignorance”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: more, or better?</h3>
<p>We may get richer by using more, or by using it better. The first one gets tired: the second computer on a desk helps less than the first one. The second does not. All growth theories argue about where “better” comes from, and whether it can be accelerated.</p>
<h3>Preconditions of growth</h3>
<table class="t"><tr><th>Condition</th><th>Why does it matter?</th></tr>
<tr><td>Savings and investment</td><td>machines have to be made from something</td></tr>
<tr><td>Financial markets and intermediaries</td><td>channel money to the best ideas, share risk</td></tr>
<tr><td>Political stability, rule of law, property rights</td><td>nobody builds what can be taken away</td></tr>
<tr><td>Education and health</td><td>for poor countries basic education, for rich ones higher education brings the most</td></tr>
<tr><td>Tax and regulation, free trade and capital</td><td>competition, larger market, foreign technology</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Constant returns to scale.</b> Twice as much capital and labour gives twice as much output: this is why the exponents add up to 1.</p>
<p><b>2. Diminishing marginal productivity.</b> The neoclassical model stands or falls with this; endogenous theory questions it.</p>
<p><b>3. Factors receive their marginal product.</b> Therefore α can be read from the national accounts: the share of capital in income.</p>
<p><b>4. Technology is available to everyone</b> (neoclassical). Convergence follows from this. If it is not true, there is none.</p>
</div>`],
      ['gr-inv', 'Growth and markets', 'What does it matter to an investor?', T`
<viz stock>
<table class="t"><tr><th>Potential GDP compared with actual</th><th>What does it mean?</th></tr>
<tr><td>higher growth of potential</td><td>higher real interest rates (consumers expect more income, and save less); better credit quality for every bond</td></tr>
<tr><td>actual GDP above potential</td><td>inflationary pressure, the central bank tightens, nominal yields rise</td></tr>
<tr><td>actual below potential</td><td>no inflationary pressure, looser monetary and fiscal policy is expected</td></tr>
<tr><td>budget deficit in a boom</td><td>worse than in a recession: cyclical improvement hides a structural deficit</td></tr></table>`],
      ['gr-src', 'Sources', 'Sources of growth', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Cobb–Douglas</span>$$Y = A\,K^{\alpha}L^{1 - \alpha}$$</div>
<div class="fcard"><span class="flabel">Per worker</span>$$\frac{Y}{L} = A\left(\frac{K}{L}\right)^{\alpha}$$</div>
<div class="fcard"><span class="flabel">Labour productivity equation</span>$$\footnotesize g_Y = g_{\text{hours}} + g_{\text{productivity}}$$</div>
</div>
<viz prod>
<viz acc>
<h3>The factors one by one</h3>
<table class="t"><tr><th>Factor</th><th>What makes it grow?</th></tr>
<tr><td><b>Natural resources</b></td><td>access is important, ownership is not. Dutch disease: exports of raw materials strengthen the currency, and industry becomes uncompetitive. Dependence may also delay the development of institutions.</td></tr>
<tr><td><b>Labour</b></td><td>population, participation rate, immigration, average hours. Ageing reduces it.</td></tr>
<tr><td><b>Human capital</b></td><td>education and health; it also has an external effect: others learn from it</td></tr>
<tr><td><b>Physical capital: ICT</b></td><td>computers, networks: network effects, spillovers</td></tr>
<tr><td><b>Physical capital: other</b></td><td>machines, buildings: rather deepening, with diminishing returns</td></tr>
<tr><td><b>Public infrastructure</b></td><td>roads, energy: complements private capital</td></tr>
<tr><td><b>Technology</b></td><td>research and development, patents; poor countries may also import it</td></tr></table>`],
      ['gr-theo', 'Three theories', 'Three theories of growth', T`
<div class="compare">
<div><h4>Classical (Malthus)</h4><p>If income rises above subsistence, the population explodes, and because of the diminishing return on land and labour income falls back. Growth of income per person is temporary. History has refuted it: richer countries have fewer children.</p></div>
<div><h4>Neoclassical (Solow)</h4><p>Capital has diminishing returns, therefore the economy tends towards a steady state. There only (exogenous) technology raises income per person. More savings: temporary growth, higher level.</p></div>
<div><h4>Endogenous (Romer)</h4><p>Technology comes from decisions: research, education. Knowledge spreads, therefore for the whole economy the return on capital does not diminish. More savings and research: permanently faster growth.</p></div>
</div>
<div class="fgrid">
<div class="fcard"><span class="flabel">Neoclassical, per person</span>$$g^* = \frac{\theta}{1 - \alpha}$$</div>
<div class="fcard"><span class="flabel">Total output</span>$$G^* = \frac{\theta}{1 - \alpha} + \Delta L$$</div>
<div class="fcard"><span class="flabel">Steady-state output/capital ratio</span>$$\footnotesize\frac{Y}{K} = \frac{1}{s}\left(\frac{\theta}{1 - \alpha} + \delta + n\right)$$</div>
</div>
<viz theo>
<p><b>Consequence for policy:</b> a private company only receives part of the benefit of its research, the rest goes to others. Therefore by endogenous theory there is too little private research, and it is worth supporting.</p>`],
      ['gr-conv', 'Convergence', 'Convergence and open economies', T`
<viz conv>
<table class="t"><tr><th>Hypothesis</th><th>Who catches up?</th></tr>
<tr><td><b>Absolute</b></td><td>every poor country, because technology is available to all, and capital brings more where it is scarce</td></tr>
<tr><td><b>Conditional</b></td><td>only those with the same savings rate, population growth and production function</td></tr>
<tr><td><b>Club</b></td><td>only members of the “club”: those with similar institutions. The others may get stuck in poverty, but they can join by reforms.</td></tr></table>
<p>Neoclassical theory foresees convergence. By endogenous theory there is no reason for it to happen.</p>
<h3>Trade and capital flows</h3>
<p>In an open economy investment need not be financed from domestic savings, countries specialise in what they are good at, the market is larger, competition is stronger, and technology flows in. By neoclassical theory opening up speeds up convergence, but growth only rises temporarily. By endogenous theory it can raise it lastingly.</p>`],
      ['gr-prac', 'In practice', 'How is it done in practice? Thirty-year return forecast', T`
<ol class="steps">
<li><b>Request</b><span class="who">insurance company</span><p>“What return should we count on for shares in the long run?”</p></li>
<li><b>Labour</b><span class="who">economist</span><p>Working-age population: −0.3% a year. Participation: +0.1. Hours: −0.1. Together −0.3%.</p></li>
<li><b>Productivity</b><p>Average of the last twenty years 1.3%. The period before that was better, but contained the spread of computers.</p></li>
<li><b>Potential GDP</b><p>1.3 − 0.3 = 1.0% real, with 2% inflation 3.0% nominal.</p></li>
<li><b>Shares</b><p>Profits grow with GDP, P/E is not expected to change. Plus dividends 2.5%, plus net share buybacks 0.5%.</p></li>
<li><b>Result</b><p>6.0% nominal. The brochure of the previous adviser contained 8.5%.</p></li>
<li><b>The debate</b><p>“Our companies sell all over the world.” True, so the growth of the world is used with a weight of 40%: 6.8%.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { stock: vizStock, prod: vizProd, acc: vizAcc, theo: vizTheo, conv: vizConv },
    qa: [
      ['Why does growth of potential GDP matter for equity and bond investors?', 'In the long run the total value of shares can only grow at the pace of nominal GDP, since the share of profits and the P/E ratio cannot grow without limit. For bonds, a higher potential growth means higher real interest rates, but better credit quality. The gap between actual and potential GDP indicates inflationary pressure and the likely direction of monetary and fiscal policy.', ['share of profits and P/E limited', 'real rates, credit quality', 'output gap']],
      ['What is the difference between capital deepening and technological progress?', 'Capital deepening means more capital per worker: we move along the production function. Because of diminishing marginal productivity its effect weakens, and in the steady state it stops. Technological progress shifts the whole production function upwards, so output grows from the same capital and labour. In developed countries, where capital is already abundant, lasting growth can only come from this.', ['along the curve', 'shift of the curve', 'diminishing return']],
      ['Compare the effect of a higher savings rate in neoclassical and endogenous theory.', 'By neoclassical theory growth accelerates temporarily, then because of the diminishing returns on capital it returns to its steady-state rate determined by technology; only the level of income remains higher. By endogenous theory the return on capital for the whole economy does not diminish, because knowledge spreads, so higher savings raise the growth rate lastingly.', ['temporary vs lasting', 'level vs rate', 'spillover of knowledge']],
      ['Why may natural resources be a curse?', 'First, because of Dutch disease: exports of raw materials strengthen the currency, which makes the other export industries uncompetitive. Second, easy income may delay the development of institutions and education. For growth access to resources is important, but this is possible by trade as well; ownership is not necessary, as the example of several resource-poor, rich countries shows.', ['Dutch disease', 'institutions', 'access, not ownership']],
      ['What is the difference between absolute, conditional and club convergence?', 'By absolute convergence every poorer country grows faster, and all incomes per person meet. By conditional convergence this only applies to countries with the same savings rate, population growth and production function; the others have different steady states. By club convergence only those countries catch up whose institutions are similar to those of the rich; the others remain outside until they carry out reforms.', ['every country', 'same parameters', 'similar institutions']],
    ],
    probs: [
      ['Growth accounting', 'α = 0.3, capital grows by 5%, labour by 0.8%, productivity by 1.1%. Growth of potential GDP, and what part of it is due to capital?', [
        ['Growth', T`$$1.1 + 0.3\cdot 5 + 0.7\cdot 0.8 = 3.16\%$$`],
        ['Part of capital', T`$$\frac{1.5}{3.16} = 47\%$$`],
        ['Per worker', T`$$3.16 - 0.8 = 2.36\%$$`]]],
      ['The residual', 'GDP grew by 2.4%, capital by 3%, hours worked by 0.5%, share of labour in income 65%. By how much did total factor productivity grow?', [
        ['Capital and labour', T`$$0.35\cdot 3 + 0.65\cdot 0.5 = 1.375\%$$`],
        ['Residual', T`$$2.4 - 1.375 = 1.025\%$$`]]],
      ['Steady state', 'θ = 1.2%, α = 0.4, growth of labour 0.5%, depreciation 6%, savings rate 25%. Growth of output per person, of total output, and the output/capital ratio?', [
        ['Per person', T`$$\frac{1.2}{0.6} = 2.0\%$$`],
        ['Total', T`$$2.0 + 0.5 = 2.5\%$$`],
        ['Output/capital', T`$$\frac{1}{0.25}(0.02 + 0.06 + 0.005) = 0.34$$ With a higher savings rate it would be lower: more capital for one unit of output.`]]],
      ['Is this return forecast realistic?', 'Nominal GDP will grow by 4%, dividends 2%. Somebody promises a yearly return of 10% for 25 years. By how much would P/E have to rise, if the share of profits is unchanged?', [
        ['From price increase', T`$$10\% - 2\% = 8\%$$`],
        ['Yearly rise of P/E', T`$$\frac{1.08}{1.04} - 1 = 3.85\%$$`],
        ['In 25 years', T`$$1.0385^{25} = 2.57$$ From 18 to 46. Not realistic.`]]],
      ['Catching up', 'Country A: 12,000 per person, growing by 4%. Country B: 40,000, growing by 1.5%. When do they meet? And if the growth of A falls to 3% after 20 years?', [
        ['Constant growth', T`$$\frac{\ln(40/12)}{\ln(1.04/1.015)} = \frac{1.204}{0.02433} = 49.5\ \text{years}$$`],
        ['After 20 years', T`$$12\cdot 1.04^{20} = 26.3,\qquad 40\cdot 1.015^{20} = 53.9$$`],
        ['From then on', T`$$\frac{\ln(53.9/26.3)}{\ln(1.03/1.015)} = 49$$ So 69 years in all.`]]],
    ],
    vignette: '<p><b>Case.</b> Samir Haddad compares two countries for a pension fund.</p><table class="t"><tr><th></th><th>Norland</th><th>Sudia</th></tr><tr><td>Share of capital in income</td><td>0.30</td><td>0.45</td></tr><tr><td>Growth of capital</td><td>2.0%</td><td>8.0%</td></tr><tr><td>Growth of labour</td><td>0.2%</td><td>1.8%</td></tr><tr><td>Total factor productivity</td><td>1.4%</td><td>0.6%</td></tr><tr><td>GDP per person</td><td>52,000</td><td>9,000</td></tr></table><p>Sudia exports mostly copper; the rule of law is weak there. Norland raises the support for research.</p>',
    mcq: [
      ['Growth of potential GDP in Norland:', ['2.1%', '2.6%', '3.6%'], 0, '1.4 + 0.3·2 + 0.7·0.2 = 2.14.'],
      ['Growth of potential GDP in Sudia:', ['4.2%', '5.2%', '6.0%'], 1, '0.6 + 3.6 + 0.99 = 5.19.'],
      ['The main source of growth in Sudia:', ['technology', 'labour', 'capital'], 2, '3.6 of 5.2.'],
      ['Labour productivity growth in Norland:', ['1.4%', '1.9%', '2.1%'], 1, '2.14 − 0.2.'],
      ['An additional investment of the same size raises output per worker proportionally more in:', ['Norland', 'Sudia', 'equally'], 1, 'Less capital per worker.'],
      ['Because of rising copper exports Sudia’s industry becomes less competitive. This is:', ['Dutch disease', 'convergence', 'capital deepening'], 0, 'Raw material exports push up the currency and wages. Other exporters lose competitiveness through this.'],
      ['By club convergence Sudia’s chances mostly depend on:', ['its institutions', 'the price of copper', 'its population growth'], 0, 'Only countries which join the “club” by means of similar institutions converge. A weak rule of law may prevent this.'],
      ['The effect of Norland’s research support on lasting growth is positive by:', ['classical theory', 'neoclassical theory', 'endogenous theory'], 2, 'In endogenous models knowledge has no diminishing returns for the economy as a whole, so more research can raise growth permanently. In the neoclassical model it only raises the level.'],
      ['If Norland’s savings rate rises, by neoclassical theory in the long run:', ['income per person grows faster', 'income per person is higher, but its growth rate is unchanged', 'nothing changes'], 1, 'More capital per worker raises output, but with diminishing returns. In the steady state only technical progress determines growth per person.'],
      ['The sustainable growth rate of the total value of shares is the growth of:', ['nominal GDP', 'P/E', 'the share of profits'], 0, 'In the long run neither the share of profits nor the P/E can rise for ever. What remains is the growth of nominal GDP.'],
      ['Actual GDP is above potential. Most likely:', ['expansionary monetary policy', 'rising inflation', 'falling nominal yields'], 1, 'Demand exceeds sustainable capacity, so prices and wages rise. The central bank would then rather tighten.'],
      ['Which one increases the supply of labour?', ['falling participation rate', 'immigration', 'shorter working hours'], 1, 'It adds people of working age. Falling participation and shorter hours reduce the hours available.'],
    ],
    sum: {
      formulas: [['sources of growth', T`$\frac{\Delta A}{A} + \alpha\frac{\Delta K}{K} + (1-\alpha)\frac{\Delta L}{L}$`, 'α: share of capital'], ['growth of potential GDP', 'growth of labour + growth of productivity', ''], ['steady state per person', T`$\dfrac{\theta}{1-\alpha}$`, 'savings are not in it'], ['total output', T`$\dfrac{\theta}{1-\alpha} + \Delta L$`, ''], ['return on capital', T`$MPK = \alpha\,Y/K$`, 'diminishing'], ['value of shares', T`$GDP\cdot\frac{E}{GDP}\cdot\frac{P}{E}$`, 'the last two are bounded']],
      mistakes: [['More savings = faster growth for ever.', 'Only by endogenous theory.'], ['Capital deepening shifts the curve.', 'It moves along it.'], ['Resource-rich = growing fast.', 'Institutions matter more.'], ['Conditional convergence = everyone catches up.', 'Only similar countries.']],
      terms: [['potential GDP', 'sustainable output without inflationary pressure'], ['capital deepening', 'more capital per worker'], ['total factor productivity', 'growth not explained by inputs'], ['steady state', 'output/capital ratio is constant'], ['endogenous growth', 'technology is the result of decisions'], ['Dutch disease', 'raw material exports drive out industry']],
      goals: [['Conditions of growth', '<a href="#gr-theory">Theory</a>'], ['Growth, stock prices, potential GDP', '<a href="#gr-inv">Part 1</a>, T1, P4'], ['Deepening, technology, growth accounting, factors', '<a href="#gr-src">Part 2</a>, T2, T4, P1–P2'], ['Three theories', '<a href="#gr-theo">Part 3</a>, T3, P3'], ['Convergence, trade', '<a href="#gr-conv">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Related: <a href="#/cfa2pm/macro">Economics and Investment Markets</a>.',
    },
    defs: { Y: ['Output (GDP)', ''], A: ['Total factor productivity', 'Technology, organisation.'], K: ['Capital', ''], L: ['Labour', ''], al: ['Share of capital in income', 'Usually about 0.3.'], k: ['Capital per worker', ''], th: ['Growth rate of total factor productivity', ''], s: ['Savings rate', ''], de: ['Depreciation rate', ''], g: ['Steady-state growth per person', ''], G: ['Steady-state growth of output', ''], M: ['Marginal product of capital', ''] },
    symbols: [[T`\alpha`, 'al'], [T`\theta`, 'th'], [T`\delta`, 'de'], ['MPK', 'M'], ['g^*', 'g'], ['G^*', 'G'], [/(?<![A-Za-z\\])Y(?![A-Za-z}])/, 'Y'], [/(?<![A-Za-z\\])K(?![A-Za-z])/, 'K'], [/(?<![A-Za-z\\])L(?![A-Za-z])/, 'L'], [/(?<![A-Za-z\\])A(?![A-Za-z])/, 'A']],
    terms: [['participation rate', 'Part of the working-age population that works or looks for work.'], ['P/E', 'Price divided by earnings per share.'], ['network effects', 'The more people use it, the more useful it is to everyone.'], ['subsistence', 'Income just enough to stay alive.'], ['patents', 'Temporary exclusive right to an invention.'], ['structural', 'What would remain even with a normal state of the economy.']],
  });
})();
