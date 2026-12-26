/* CAIA Level II · Institutional Investors · The Family Office Model
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizCost(root) {
    const f = frame(root, 'From what size is an own office worth it?', 'Own office: fixed cost + percentage. Alternative: multi-family office or private bank for a percentage.');
    const a = slider(f.ctr, { label: 'Wealth (million)', min: 50, max: 2000, step: 25, value: 400, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Fixed yearly cost (million)', min: 0.5, max: 10, step: 0.25, value: 3.5, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Variable cost', min: 0, max: 0.005, step: 0.00025, value: 0.0015, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Fee of a multi-family office', min: 0.002, max: 0.015, step: 0.0005, value: 0.007, format: p2 }, upd);
    function upd() {
      const c = w => x.value / w + v.value, X = linspace(50, 2000, 100), be = m.value > v.value ? x.value / (m.value - v.value) : Infinity;
      draw(f.plot, { height: 200, x: { domain: [50, 2000], label: 'Wealth (million)', format: n0 }, y: { domain: [0, Math.max(0.02, Math.min(0.04, c(150)))], label: 'Yearly cost', format: p1 }, legend: [{ label: 'own office', color: C1 }, { label: 'multi-family office', color: C2 }], series: [{ type: 'line', data: X.map(w => [w, Math.min(Math.max(0.02, Math.min(0.04, c(150))), c(w))]), color: C1, width: 3 }, { type: 'hline', value: m.value, color: C2 }, { type: 'points', data: [[a.value, Math.min(Math.max(0.02, Math.min(0.04, c(150))), c(a.value))]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Own office: <b>${p2(c(a.value))}</b></span><span>Break-even wealth: <b>${isFinite(be) ? n0(be) + ' million' : 'none'}</b></span>`;
      explain(f.calc, [
        ['Own office:', T`\frac{${F(x.value, 2)}}{${a.value}} + ${P(v.value, 2)} = ${P(c(a.value), 2)}`],
        isFinite(be) ? ['Break-even:', T`\frac{${F(x.value, 2)}}{${P(m.value, 2)} - ${P(v.value, 2)}} = ${F(be, 0)}`] : ['The percentage alone exceeds the outside fee.', null],
        ['Rule of thumb: a full office pays from about one billion. Below that a joint office, or a small team that buys in most services.', null],
      ]);
    }
    upd();
  }

  function vizGen(root) {
    const f = frame(root, 'From shirtsleeves to shirtsleeves', 'Founder’s wealth of 300 million; one generation = 30 years; real figures.');
    const r = slider(f.ctr, { label: 'Real return after costs and taxes', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Yearly spending', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Children per person', min: 1, max: 5, step: 0.5, value: 2.5, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Inheritance tax and gifts per generation', min: 0, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const q = ((1 + r.value) * (1 - s.value)) ** 30, W = [300], H = [1]; for (let i = 0; i < 4; i++) { W.push(W[i] * q * (1 - t.value)); H.push(H[i] * k.value); }
      const mx = Math.max(...W);
      f.plot.innerHTML = table(['Generation', 'Family wealth', '', 'Heirs', 'Per person'], W.map((w, i) => [i + 1, n0(w), `<span style="display:inline-block;height:12px;background:${C1};width:${w / mx * 120}px"></span>`, n0(H[i]), w / H[i] >= 10 ? n0(w / H[i]) : n1(w / H[i])]));
      f.out.innerHTML = `<span>Third generation, per person: <b>${n1(W[2] / H[2])} million</b> = ${p1(W[2] / H[2] / 300)} of the founder’s</span>`;
      explain(f.calc, [
        ['Growth factor in 30 years:', T`(${F(1 + r.value, 4)}\cdot ${F(1 - s.value, 3)})^{30} = ${F(q, 2)}`],
        ['Per person from one generation to the next:', T`\frac{${F(q, 2)}\cdot ${F(1 - t.value, 2)}}{${F(k.value, 1)}} = ${F(q * (1 - t.value) / k.value, 2)}`],
        ['To keep wealth per person level, a family with 2.5 children and a tax of 25% needs about 4% a year more in real return than it spends. Hardly anyone achieves that for a hundred years.', null],
      ]);
    }
    upd();
  }

  function vizConc(root) {
    const f = frame(root, 'All in one company', 'Wealth of 100 in the founder’s shares (cost zero). Sell part and diversify? Ten years, lognormal, expected return 8% for both.');
    const x = slider(f.ctr, { label: 'Share sold and diversified', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Tax on the gain', min: 0, max: 0.4, step: 0.02, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the company’s share', min: 0.15, max: 0.8, step: 0.05, value: 0.45, format: p0 }, upd);
    function upd() {
      const run = y => { const R = rng(21), Q = []; for (let i = 0; i < 1500; i++) { const a = normal(R), b = normal(R), c = s.value, m = 0.15, z = 0.35 * a + Math.sqrt(1 - 0.35 ** 2) * b; Q.push((1 - y) * 100 * Math.exp((Math.log(1.08) - c * c / 2) * 10 + c * Math.sqrt(10) * z) + y * 100 * (1 - t.value) * Math.exp((Math.log(1.08) - m * m / 2) * 10 + m * Math.sqrt(10) * a)); } Q.sort((p, q) => p - q); return { lo: Q[75], md: Q[750], hi: Q[1425], bad: Q.filter(v => v < 50).length / 1500 }; }, A = run(0), B = run(x.value);
      f.plot.innerHTML = table(['After ten years', 'Nothing sold', `${p0(x.value)} sold`], [['Bad case (5%)', n0(A.lo), n0(B.lo)], ['Median', n0(A.md), n0(B.md)], ['Good case (95%)', n0(A.hi), n0(B.hi)], ['Probability of losing more than half', p0(A.bad), p0(B.bad)]], [3]);
      f.out.innerHTML = `<span>Tax paid today: <b>${n1(100 * x.value * t.value)}</b></span>`;
      explain(f.calc, [
        ['Median growth of a single share:', T`\ln 1.08 - \frac{${F(s.value, 2)}^2}{2} = ${P(Math.log(1.08) - s.value ** 2 / 2, 1)}\ \text{a year}`],
        ['Of a diversified portfolio:', T`\ln 1.08 - \frac{0.15^2}{2} = ${P(Math.log(1.08) - 0.01125, 1)}`],
        ['Tax is certain, ruin merely possible: this is why many founders keep everything. Alternatives: gradual sale, collar, borrowing against shares, exchange funds, donating shares.', null],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'What is left after tax?', 'The same strategy in three wrappers. Example rates: choose them yourself.');
    const o = slider(f.ctr, { label: 'Tax on short-term gains', min: 0.1, max: 0.55, step: 0.01, value: 0.4, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Tax on long-term gains', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Yearly return before tax', min: 0.02, max: 0.2, step: 0.005, value: 0.1, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const b = 0.4 * o.value + 0.6 * l.value, A = [['Short-term trading, swap', o.value], ['American futures (60/40)', b], ['Long-term, taxed yearly', l.value]].map(([q, t]) => [q, t, (1 + r.value * (1 - t)) ** n.value]), G = (1 + r.value) ** n.value, D = 1 + (G - 1) * (1 - l.value); A.push(['Long-term, taxed at the end', null, D]); A.push(['Tax-exempt endowment', 0, G]);
      f.plot.innerHTML = bars(A.map(([q, t, w], i) => ({ label: q, off: 0, w: w / G * 88, color: [C2, C5, C4, C3, C1][i], text: n2(w) })));
      f.out.innerHTML = `<span>Blended 60/40 rate: <b>${p1(b)}</b></span><span>Return needed from trading to match deferral: <b>${p1((D ** (1 / n.value) - 1) / (1 - o.value))}</b></span>`;
      explain(f.calc, [
        ['Blended rate:', T`0.4\cdot ${P(o.value, 0)} + 0.6\cdot ${P(l.value, 0)} = ${P(b, 1)}`],
        ['Trading:', T`(1 + ${P(r.value, 1)}\cdot ${F(1 - o.value, 2)})^{${n.value}} = ${F(A[0][2], 2)}`],
        ['Deferral:', T`1 + (${F(G, 2)} - 1)\cdot ${F(1 - l.value, 2)} = ${F(D, 2)}`],
        ['A hedge fund with 10% and a private equity fund with 10% are the same thing for an endowment, not for a family. Compare returns after tax and always with current local rules.', null],
      ]);
    }
    upd();
  }

  function vizLife(root) {
    const f = frame(root, 'The house, the paintings, the boat', 'The lifestyle part is given; the rest has to be built around it. Expected real return: growth assets 5.5%, safe assets 1%, lifestyle assets 0% before upkeep.');
    const l = slider(f.ctr, { label: 'Share of lifestyle assets', min: 0, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Upkeep of lifestyle assets', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Growth assets within the rest', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const a = 1 - l.value, G = a * g.value, S = a - G, e = G * 0.055 + S * 0.01 - l.value * u.value, vol = Math.sqrt((G * 0.18) ** 2 + (S * 0.05) ** 2 + (l.value * 0.12) ** 2 + 2 * 0.4 * G * 0.18 * l.value * 0.12), e0 = g.value * 0.055 + (1 - g.value) * 0.01, need = a > 0 ? (e0 + l.value * u.value - a * 0.01) / (a * 0.045) : 9;
      f.plot.innerHTML = bars([{ label: 'Lifestyle', off: 0, w: l.value * 88, color: C5, text: p0(l.value) }, { label: 'Safe', off: l.value * 88, w: S * 88, color: C3, text: p0(S) }, { label: 'Growth', off: (l.value + S) * 88, w: G * 88, color: C1, text: p0(G) }]);
      f.out.innerHTML = `<span>Expected real growth of all wealth: <b>${h2(e)}</b></span><span>Volatility: <b>${p1(vol)}</b></span>`;
      explain(f.calc, [
        ['Expected return:', T`${F(G, 2)}\cdot 5.5\% + ${F(S, 2)}\cdot 1\% - ${F(l.value, 2)}\cdot ${P(u.value, 1)} = ${P(e, 2)}`],
        [`Without lifestyle assets it would be ${p2(e0)}. To reach this, growth assets would have to make up ${need > 1 ? 'more than 100%' : p0(need)} of the rest.`, null],
        ['Therefore lifestyle assets enter the plan as a constraint: they are not sold when the market is expensive, but they cost money and are illiquid. In return they give joy, which no table shows.', null],
      ]);
    }
    upd();
  }

  function vizMac(root) {
    const f = frame(root, 'What drives the wealth?', 'Composition by four macroeconomic factors (assumed loadings, share of the return of each class).');
    const w = [['Shares', 40, [0.1, 0.1, 0.35, 0.45]], ['Private equity', 25, [0.05, 0.1, 0.4, 0.45]], ['Bonds', 20, [0.55, 0.4, 0, 0.05]], ['Real assets', 15, [0.15, 0.5, 0.2, 0.15]]].map(([l, v, b]) => [slider(f.ctr, { label: l, min: 0, max: 100, step: 5, value: v, format: x => n0(x) + '%' }, upd), b]);
    function upd() {
      const t = w.reduce((a, [s]) => a + s.value, 0), q = [0, 1, 2, 3].map(i => t ? w.reduce((a, [s, b]) => a + s.value / t * b[i], 0) : 0);
      f.plot.innerHTML = bars([['Real interest rate', q[0], C3], ['Inflation', q[1], C4], ['Growth', q[2], C1], ['Risk premium', q[3], C2]].map(([l, v, c]) => ({ label: l, off: 0, w: v * 110, color: c, text: p0(v) })));
      f.out.innerHTML = t ? `<span>Growth and risk premium together: <b>${p0(q[2] + q[3])}</b></span>` : '<span>Choose a portfolio.</span>';
      explain(f.calc, [
        ['Growth:', t ? T`\scriptsize ${w.map(([s, b]) => F(s.value / t, 2) + T`\cdot ${F(b[2], 2)}`).join(' + ')} = ${P(q[2], 0)}` : null],
        ['A family whose company is sensitive to growth already has much of this factor. “Do not lose money” as a goal implies more than half in real rates and inflation, i.e. mainly bonds.', null],
      ]);
    }
    upd();
  }

  const vizGive = root => caseLab(root, 'Charity, philanthropy or impact investing?', '', [
    ['Blankets and food after an earthquake.', 0, '', 'Immediate relief of suffering.'],
    ['A ten-year programme for teacher training so that poverty is not inherited.', 1, '', 'Aims at the cause, on a long view.'],
    ['Loans to solar entrepreneurs in Kenya; 3% interest and repayment expected.', 2, '', 'Money comes back: investment with a measured effect.'],
    ['A new hall for the concert house of the city.', 1, '', 'Lasting public institution without return.'],
    ['Paying the heating bill of families in need this winter.', 0, '', 'Relief now.'],
    ['A stake in a company producing cheap hearing aids.', 2, '', 'Return and effect together.'],
  ], ['Charity', 'Philanthropy', 'Impact investing']);

  KT.chapter({
    id: 'caia2in/family', level: 'C2',
    kicker: 'CAIA Level II · Institutional Investors',
    title: 'The Family Office Model',
    lead: 'It manages a portfolio, does accounts, settles inheritances, sells paintings and finds a school in Switzerland. There is no typical family office: “if you have seen one, you have seen one.” What they do share is a problem that is harder than getting rich: staying rich, with more and more relatives.',
    tex: T`\frac{\text{wealth per heir}_{+1}}{\text{wealth per heir}} = \frac{\htmlClass{c-prem}{\text{growth}}\cdot(1-\text{tax})}{\htmlClass{c-beta}{\text{children}}}`,
    legend: [['c-prem', 'what the portfolio can do'], ['c-beta', 'what it has to be divided by']],
    story: [
      ['fo-model', '<circle cx="60" cy="18" r="10" fill="var(--hero-accent)"/><circle cx="30" cy="48" r="9" fill="currentColor"/><circle cx="60" cy="48" r="9" fill="currentColor"/><circle cx="90" cy="48" r="9" fill="currentColor"/><path d="M60 28 V39 M54 26 L36 41 M66 26 L84 41" stroke="currentColor" stroke-width="3"/>', 'Goals and models', 'Own or joint office'],
      ['fo-gen', '<rect x="14" y="10" width="24" height="46" fill="var(--hero-accent)"/><rect x="48" y="26" width="24" height="30" fill="var(--hero-accent)" opacity=".7"/><rect x="82" y="44" width="24" height="12" fill="var(--hero-accent)" opacity=".45"/><path d="M12 58 H108" stroke="currentColor" stroke-width="3"/>', 'Generations and tax', 'What is left?'],
      ['fo-life', '<rect x="22" y="10" width="76" height="46" fill="none" stroke="currentColor" stroke-width="5"/><path d="M28 50 L50 26 L66 42 L78 32 L92 50 Z" fill="var(--hero-accent)"/>', 'Lifestyle assets', 'Art, houses, boats'],
      ['fo-gov', '<path d="M20 54 H100" stroke="currentColor" stroke-width="5"/><circle cx="34" cy="26" r="8" fill="currentColor"/><circle cx="60" cy="18" r="9" fill="var(--hero-accent)"/><circle cx="86" cy="26" r="8" fill="currentColor"/><path d="M28 44 H92" stroke="currentColor" stroke-width="6"/>', 'Governance', 'Who decides, who inherits'],
    ],
    secs: [
      ['fo-theory', 'Theory', 'Theory: an investor with feelings and taxes', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Family office</b><p>Organisation managing the wealth and affairs of a rich family.</p></div>
<div><b>Single-family office</b><p>Serves one family only.</p></div>
<div><b>Multi-family office</b><p>Serves several families, who share the costs.</p></div>
<div><b>UHNWI</b><p>Ultra high-net-worth individual: over 30 million dollars.</p></div>
<div><b>Concentrated wealth</b><p>Most of it in one, usually own company.</p></div>
<div><b>Lifestyle (passion) assets</b><p>Art, houses, wine, cars, boats, aircraft.</p></div>
<div><b>Tax efficiency</b><p>The best result after tax for a given risk.</p></div>
<div><b>Trust</b><p>Legal form: assets managed for beneficiaries by trustees.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1882 John D. Rockefeller set up his own office with a few accountants, since the letters asking for money and the investment offers had become too many for him to read. The office survived him, opened to other families in the 1980s, and today counts among the well-known multi-family offices. The opposite is the family of Cornelius Vanderbilt: he left the greatest fortune in America in 1877; at a family reunion in 1973 there was, it is said, not a single millionaire among 120 descendants. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: utility is not one number</h3>
<p>The benchmark of an endowment is spending plus inflation. A family wants several things at once: that daily life be secured, that the company remain in the family, that the children be neither poor nor spoilt, that taxes be low, and that the picture stay on the wall. Hence the allocation is not a point on the efficient frontier but a set of pools with different goals.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The family agrees on its goals.</b> Mostly it does not; bringing about agreement is part of the office’s work.</p>
<p><b>2. Tax law stays.</b> A structure must also make sense if rates change.</p>
<p><b>3. Private assets can be valued.</b> For art and family companies this is an estimate.</p>
<p><b>4. The office works in the family’s interest.</b> An advantage over banks, provided that the family supervises it.</p>
</div>`],
      ['fo-model', 'Goals and models', 'Why an office of their own?', T`
<p><b>Benefits:</b> comprehensive management of wealth; advice free of conflicts of interest, as no products are sold; confidentiality; accounts of all assets in one place; knowledge of the people concerned.</p>
<viz cost>
<table class="t"><tr><th>Variant</th><th>Investment</th><th>Typical of</th></tr>
<tr><td>Founder decides, small team</td><td>direct stakes, few managers, informal</td><td>first generation, entrepreneurs</td></tr>
<tr><td>CIO with investment committee</td><td>funds and co-investments, formal benchmarks</td><td>second generation and later</td></tr>
<tr><td>Mostly outsourced</td><td>external adviser, own office controls and does accounts</td><td>smaller wealth</td></tr>
<tr><td>Office with outside clients</td><td>shares costs, earns fees</td><td>who has a good team and accepts regulation</td></tr></table>
<p><b>Outside money?</b> Costs are shared, better staff can be kept, but registration, compliance, reports and equal treatment of clients become necessary, and privacy suffers.</p>
<p><b>Benchmarks:</b> bills + X%, inflation + X%, a mixed index, or simply: “do not lose money”.</p>`],
      ['fo-gen', 'Generations and tax', 'Generations, concentration, tax', T`
<table class="t"><tr><th></th><th>First generation</th><th>Second and later</th></tr>
<tr><td>Source of wealth</td><td>own company, still running</td><td>inherited, company often sold</td></tr>
<tr><td>Goal of the portfolio</td><td>preserve; counterweight to the company</td><td>growth ahead of taxes and number of heirs</td></tr>
<tr><td>Benchmark</td><td>bills + X%, absolute</td><td>mixed index</td></tr>
<tr><td>Private equity</td><td>small: there is enough business risk</td><td>large: long horizon, deferral of tax</td></tr></table>
<viz conc>
<viz tax>
<p><b>The American 60/40 rule (Section 1256):</b> gains on certain exchange-traded futures and index options are taxed as 60% long-term and 40% short-term, whatever the holding period. Economically identical positions in swaps or forwards can therefore yield different amounts after tax.</p>
<div class="fcard"><span class="flabel">Blended tax rate</span>$$T_{60/40} = 0.4\,T_{short} + 0.6\,T_{long}$$</div>
<p><b>Hedge funds in a taxable portfolio:</b> prefer strategies with a horizon over a year (long/short equity, event driven), managers using futures, and ask for past tax reports.</p>
<viz mac>
<p>Family portfolios often have over 80% in assets earning long-term gains, more than an endowment, and thus are less liquid: a warning rather than a merit. More: <a href="#/cfa3pc/wealth">Private Wealth Management (CFA)</a>.</p>`],
      ['fo-life', 'Lifestyle assets', 'Art, houses and boats', T`
<viz life>
<table class="t"><tr><th>Is art an asset class?</th><th></th></tr>
<tr><td><b>For</b></td><td>store of value, low measured correlation, worldwide market, price indices (repeat sales)</td></tr>
<tr><td><b>Against</b></td><td>no cash flow, so no intrinsic value; no identifiable risk premium; bought to be enjoyed, seldom sold; storage, insurance, 10–25% auction commission</td></tr>
<tr><td><b>Weaknesses of the indices</b></td><td>only works sold repeatedly at auction (survivorship); those acquired by museums disappear; dealers’ sales are not included; smoothing</td></tr></table>
<p><b>Ways of reducing cost and gaining liquidity:</b> loans secured by works of art; leasing them to companies; lending to museums (insurance and storage paid). In <b>free ports</b>, air-conditioned, tax-free warehouses, many works spend decades without ever being seen; the degree of confidentiality differs, and rules against money laundering have been tightened.</p>
<p><b>Concierge services:</b> travel, staff, aircraft, security, buying houses. They have hardly anything to do with investment, yet often take up most of the office’s time.</p>`],
      ['fo-gov', 'Governance', 'Governance, inheritance, giving', T`
<viz gen>
<p><b>Four reasons for the loss of wealth:</b> more and more heirs; lack of interest or talent in the business; lack of preparation; and deliberate giving. Add divorces, disputes, and spending above the real return (3–4% can be sustained, 6–10% cannot).</p>
<table class="t"><tr><th></th><th>Formal (board, committee)</th><th>Patriarch or matriarch</th></tr>
<tr><td>Advantage</td><td>documented, thorough, survives its founder</td><td>fast, flexible, entrepreneurial</td></tr>
<tr><td>Drawback</td><td>slow, expensive</td><td>dependent on one person; no second opinion; succession unsettled</td></tr></table>
<p><b>What helps:</b> a family constitution and regular family meetings; a trust with a spending rule instead of dividing the assets; financial education from an early age; years of work outside the family company; distribution in stages (e.g. at 30, 35, 40), so that a first mistake does not cost everything; separating ownership, management, and enjoyment.</p>
<viz give>`],
      ['fo-prac', 'In practice', 'How is it done in practice? After the sale of a packaging company', T`
<ol class="steps">
<li><b>Sale</b><span class="who">family Lindqvist-Moreau</span><p>The founder (68) sells the company: 410 million after tax. Three children, seven grandchildren.</p></li>
<li><b>First year: nothing</b><p>Money in bills and short bonds. Only: advice, a journey, conversations.</p></li>
<li><b>Own or joint?</b><p>Own full office: 4.2 million a year = 1.0%. Decision: joint office (0.55%) plus an accountant of their own.</p></li>
<li><b>Four pools</b><p>Living: 40 in safe assets. Growth: 260. Houses and art: 70. Giving: 40.</p></li>
<li><b>Tax</b><p>Private equity and shares in the pool for the grandchildren; bonds where interest is not taxed.</p></li>
<li><b>Family constitution</b><p>14 pages, two years of discussion. Spending of at most 3%; each child has one vote; two outside members.</p></li>
<li><b>Dispute</b><p>One child wants 15 million for a restaurant chain. The rule says: up to 5, with outside co-investors.</p></li>
<li><b>Next generation</b><p>Grandchildren over 18 manage 200,000 jointly, and report on it at the summer meeting.</p></li>
</ol>`],
    ],
    viz: { cost: vizCost, gen: vizGen, conc: vizConc, tax: vizTax, life: vizLife, mac: vizMac, give: vizGive },
    qa: [
      ['Why is there no single “family office model” comparable to the endowment model?', 'An endowment has one goal, similar rules, tax exemption, and an independent board. Families differ in source of wealth, generation, number of members, values, taxes, lifestyle assets and way of deciding; an office may be a founder with two assistants or a firm with a hundred staff. So goals, benchmarks and portfolios differ widely.', ['one goal vs many', 'taxes, generations', 'way of deciding']],
      ['How do the portfolios of first-generation and later wealth differ, and why?', 'In the first generation the operating company still brings large, concentrated risk, so the portfolio is a counterweight: capital preservation, absolute benchmark, little private equity. Later generations have a longer horizon and must grow ahead of taxes and an increasing number of heirs, so more goes into growth assets with deferred tax.', ['company risk', 'preserve vs grow', 'tax deferral']],
      ['Give arguments for and against treating art as an asset class.', 'For: it stores value, has a global market, and measured correlations are low. Against: no cash flow and so no intrinsic value, no identified premium, high costs, illiquidity, and indices biased by selection of repeatedly auctioned works and by smoothing. Many offices thus treat it as a constraint of the allocation.', ['store of value', 'no cash flow, premium', 'biased indices']],
      ['Name four causes of the loss of wealth over generations and a countermeasure for each.', 'More heirs: a common trust instead of division. Lack of interest: professional managers and separate roles. Lack of preparation: financial education, outside work experience, staged distribution. Overspending or disputes: spending rule and family constitution. Deliberate giving is not a loss but a goal, and should be planned.', ['dilution', 'interest, skill', 'education', 'rules']],
      ['Distinguish charity, philanthropy and impact investing.', 'Charity relieves immediate suffering. Philanthropy aims at causes and lasting change through long-term programmes and institutions. Impact investing expects the money back with a return, together with a measured social or environmental effect, so it can be used again.', ['immediate relief', 'causes', 'return plus effect']],
    ],
    probs: [
      ['Own office? (3 points)', 'Wealth 520 million. Own office: 2.8 million fixed + 0.10%. Joint office: 0.60%. Cost of each? Break-even?', [
        ['Own', T`$$2.8/520 + 0.10\% = 0.64\%$$`],
        ['Joint', '0.60%: slightly cheaper.'],
        ['Break-even', T`$$2.8/0.005 = 560\ \text{million}$$`]]],
      ['Per heir (4 points)', '200 million; real return 4%, spending 3% (at the beginning of the year), 30 years a generation, inheritance tax 30%, three children per person. Wealth per grandchild (two generations on)?', [
        ['Growth', T`$$(1.04\cdot 0.97)^{30} = 1.0088^{30} = 1.301$$`],
        ['Per generation and person', T`$$1.301\cdot 0.7/3 = 0.3035$$`],
        ['Grandchild', T`$$200\cdot 0.3035^2 = 18.4\ \text{million}$$`],
        ['Meaning', 'Though the portfolio grew, there is less than a tenth per person.']]],
      ['After tax (4 points)', 'Gain of 500,000 on an index position held for five months. Short-term rate 37%, long-term 20%. After-tax gain with a swap and with a futures contract under the 60/40 rule?', [
        ['Swap', T`$$500{,}000\cdot 0.63 = 315{,}000$$`],
        ['Rate', T`$$0.4\cdot 37 + 0.6\cdot 20 = 26.8\%$$`],
        ['Futures', T`$$500{,}000\cdot 0.732 = 366{,}000$$`],
        ['Difference', '51,000 for the same risk.']]],
      ['Lifestyle assets (3 points)', 'Wealth 80: houses and art 28 (upkeep 2.5%, no real growth), rest 52 with a real return of 4%. Real growth of the whole? What return would the rest need for 2.5% overall?', [
        ['Growth', T`$$\frac{52\cdot 4\% - 28\cdot 2.5\%}{80} = \frac{2.08 - 0.70}{80} = 1.7\%$$`],
        ['Needed', T`$$\frac{2.0 + 0.7}{52} = 5.2\%$$`]]],
      ['Recommend (3 points)', 'A founder has 90% of wealth in listed shares of the company, taxed heavily on sale. Compare a collar, a loan against shares, and gradual sale.', [
        ['Collar', 'Limits loss and gain; tax postponed (watch the rules on constructive sales); must be renewed.'],
        ['Loan', 'Cash without sale, but margin call precisely when the share falls; no protection.'],
        ['Gradual sale', 'Pays tax in portions, really diversifies; takes time; announced plan needed for insiders.']]],
    ],
    vignette: '<p><b>Case.</b> Mireille Castagner (61) still runs the medical equipment company she founded; her stake is worth 640 million. Outside it she has 160 million: 50 in houses and a collection of glass, 110 in bank accounts. She would like a family office with four employees costing 1.6 million a year. Her brother-in-law suggests investing the 110 million in private equity funds in the healthcare sector.</p><p>Of her four children one works in the company. Tax rates: short-term gains 40%, long-term 20%. One hedge fund offered to her earns 9%, all short-term; another earns 8%, all long-term.</p>',
    mcq: [
      ['Share of the company in her total wealth:', ['80%', '64%', '16%', '100%'], 0, '640 / 800.'],
      ['The brother-in-law’s proposal is bad, because:', ['it adds the same business and sector risk, illiquid', 'private equity is tax-free', 'returns are always lower', 'families may not buy funds'], 0, 'If the healthcare sector falls, the company, the funds and the ability to sell suffer at the same time.'],
      ['The more suitable role of the 110 million:', ['counterweight: liquid, diversified, preserving', 'leverage for the company', 'art purchases', 'single hedge fund'], 0, '80% of the wealth already lies in a single, risky company. The remainder should give the family security.'],
      ['Cost of the office relative to the 160 million outside the company:', ['1.0%', '0.2%', '1.6%', '0.1%'], 0, '1.6/160 = 1.0%. This is a lot for a family of this size, so a multi-family office is worth considering.'],
      ['After-tax return of the first hedge fund:', ['5.4%', '7.2%', '9.0%', '6.4%'], 0, '9 · 0.6.'],
      ['Of the second:', ['6.4%', '4.8%', '8.0%', '5.4%'], 0, '8 · 0.8: more, despite the lower return before tax.'],
      ['Gain on American futures under the 60/40 rule would be taxed at:', ['28%', '32%', '30%', '20%'], 0, '0.4 · 40 + 0.6 · 20.'],
      ['The collection of glass should be treated as:', ['a constraint in the allocation', 'cash equivalent', 'a bond', 'the benchmark'], 0, 'It is owned for pleasure, and hardly anybody would sell it for the allocation. It is taken as given and the rest is built around it.'],
      ['An index of art prices from repeat sales suffers from:', ['selection of works that were resold', 'excessive cash flows', 'daily volatility', 'tax exemption'], 0, 'Works that failed do not return to auction. The index sees only the successful ones and thus overstates the return.'],
      ['The best step for the generation change:', ['written rules, education, distribution in stages', 'waiting until the founder dies', 'dividing the company in four now', 'keeping the wealth secret from the children'], 0, 'Children learn to deal with money while the parents can still help. A sudden transfer or secrecy often leads to loss.'],
      ['A drawback of accepting outside clients:', ['regulation and compliance costs', 'lower fixed cost per head', 'fee income', 'better staff'], 0, 'Whoever manages other people’s money needs a licence. The other three points are advantages.'],
      ['“Shirtsleeves to shirtsleeves” refers to:', ['the loss of wealth within three generations', 'dress codes', 'tax returns', 'working hours of the office'], 0, 'The proverb exists in many languages: the first generation builds, the second preserves, the third squanders.'],
    ],
    sum: {
      formulas: [['own office', 'fixed cost / wealth + variable cost', ''], ['60/40 rate', '$0.4\\,T_{short} + 0.6\\,T_{long}$', 'USA'], ['after tax', '$R(1-T)$', ''], ['per heir', 'growth · (1 − tax) / children', 'per generation']],
      mistakes: [['Comparing returns before tax.', 'For a family what counts is after tax.'], ['Private equity for the founder too.', 'The company is already one.'], ['Art as a diversifier by index data.', 'Biased, smoothed, expensive.'], ['The inheritance solves itself.', 'Without rules a third generation seldom has anything left.']],
      terms: [['patriarch, matriarch', 'head of the family who decides alone'], ['free port', 'customs-free warehouse'], ['co-investment', 'direct stake beside a fund'], ['estate plan', 'plan for the distribution of an estate'], ['K-1', 'American tax statement of partnerships'], ['legacy wealth', 'inherited wealth']],
      goals: [['Goals and models', '<a href="#fo-model">Part 1</a>, T1, P1'], ['Generations and tax', '<a href="#fo-gen">Part 2</a>, T2, P3, P5'], ['Lifestyle assets', '<a href="#fo-life">Part 3</a>, T3, P4'], ['Governance', '<a href="#fo-gov">Part 4</a>, T4–T5, P2']],
      note: 'Tax rates are examples; actual rules differ by country and change often. Previous: <a href="#/caia2in/swf">Sovereign Wealth Funds</a>. Next: <a href="#/caia2rm/tail">Cases in Tail Risk</a>.',
    },
    defs: { T: ['Blended tax rate', ''], Ts: ['Tax rate on short-term gains', ''], Tl: ['Tax rate on long-term gains', ''], R: ['Return before tax', ''], T0: ['Tax rate', ''] },
    symbols: [['T_{60/40}', 'T'], ['T_{short}', 'Ts'], ['T_{long}', 'Tl'], ['R', 'R'], ['T', 'T0']],
    terms: [['compliance', 'Ensuring that rules are observed.'], ['collar', 'Buying a put and selling a call on a share held.'], ['exchange funds', 'Funds into which several founders bring their shares and receive a mixed portfolio.'], ['co-investments', 'Direct stakes acquired beside a fund.'], ['repeat sales', 'Price index made from pairs of sales of the same object.'], ['trust', 'Legal form in which trustees manage assets for beneficiaries.'], ['margin call', 'Demand for additional security.']],
  });
})();
