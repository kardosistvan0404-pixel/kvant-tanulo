/* CAIA Level I · Real Assets · Other Real Assets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normCdf, mean, sdev, hist, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s2 = sp(n2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizGold(root) {
    const f = frame(root, 'Gold rises, the mine’s share falls: how?', 'Share price = earnings per share × P/E. The mine extracts at 1,400 per ounce, gold costs 2,000 today, P/E is 15.');
    const g = slider(f.ctr, { label: 'Change in the gold price', min: -0.25, max: 0.5, step: 0.01, value: 0.05, format: h0 }, upd);
    const c = slider(f.ctr, { label: 'Change in extraction cost', min: -0.1, max: 0.4, step: 0.01, value: 0.04, format: h0 }, upd);
    const p = slider(f.ctr, { label: 'Change in the P/E of the market', min: -0.6, max: 0.4, step: 0.01, value: -0.3, format: h0 }, upd);
    const h = slider(f.ctr, { label: 'Share of production sold forward', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const G = 2000 * (1 + g.value), eff = h.value * 2000 + (1 - h.value) * G, C = 1400 * (1 + c.value), e = eff - C, R = Math.max(e, 0) / 600 * (1 + p.value) - 1, x = e / 600 - 1;
      f.plot.innerHTML = bars([['Gold', g.value, C4], ['Profit of the mine', x, C1], ['P/E of the market', p.value, C2], ['Share price', R, C3]].map(([t, v, k]) => ({ label: t, ...mid(v, 45), color: k, text: h0(v) })));
      f.out.innerHTML = `<span>Gold: <b>${h0(g.value)}</b></span><span>Share of the mine: <b>${h0(R)}</b></span>`;
      explain(f.calc, [
        ['Average selling price:', T`${F(h.value, 2)}\cdot 2000 + ${F(1 - h.value, 2)}\cdot ${F(G, 0)} = ${F(eff, 0)}`],
        ['Profit per ounce (it was 600):', T`${F(eff, 0)} - ${F(C, 0)} = ${F(e, 0)}\quad(${P(x, 0)})`],
        ['Share price:', T`\frac{${F(Math.max(e, 0), 0)}}{600}\cdot(1 ${p.value < 0 ? '-' : '+'} ${F(Math.abs(p.value), 2)}) - 1 = ${P(R, 0)}`],
        ['Operating leverage enlarges the change of gold, hedging reduces it, and the mood of the share market may overwrite all of it. In autumn 2008 gold-mining shares fell strongly while gold itself stayed roughly in place.', null],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'Who pays tax on 100 of profit?', 'Three legal forms. Everything is distributed. Simplified rates, not tax advice.');
    const c = slider(f.ctr, { label: 'Corporate tax', min: 0.1, max: 0.35, step: 0.01, value: 0.21, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Tax on dividends', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Tax on ordinary income', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Income sheltered by depreciation (MLP)', min: 0, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const A = 100 * (1 - c.value) * (1 - d.value), B = 100 * (1 - i.value), M = 100 - 100 * (1 - s.value) * i.value;
      f.plot.innerHTML = table(['', 'Tax in the entity', 'Tax of the investor now', 'In hand'], [['Ordinary company', n1(100 * c.value), n1(100 * (1 - c.value) * d.value), '<b>' + n1(A) + '</b>'], ['Investment company, REIT', '0.0', n1(100 * i.value), '<b>' + n1(B) + '</b>'], ['Partnership (MLP)', '0.0', n1(100 * (1 - s.value) * i.value), '<b>' + n1(M) + '</b>']]);
      f.out.innerHTML = `<span>Double taxation takes <b>${n1(100 - A)}</b></span><span>Tax postponed in the MLP: <b>${n1(100 * s.value * i.value)}</b></span>`;
      explain(f.calc, [
        ['Company, taxed twice:', T`100\cdot(1 - ${F(c.value, 2)})(1 - ${F(d.value, 2)}) = ${F(A, 1)}`],
        ['REIT, taxed once, at the investor:', T`100\cdot(1 - ${F(i.value, 2)}) = ${F(B, 1)}`],
        ['MLP: income, not distribution is taxed', T`100 - 100\cdot(1 - ${F(s.value, 2)})\cdot ${F(i.value, 2)} = ${F(M, 1)}`],
        ['The sheltered part counts as return of capital: it reduces the tax cost of the unit, and the tax falls due at sale. Postponed, not forgiven.', null],
      ]);
    }
    upd();
  }

  function vizDist(root) {
    const f = frame(root, 'Is the distribution sustainable?', 'A partnership pays 8 a year on a unit worth 100. Whatever it does not earn comes from issuing new units.');
    const e = slider(f.ctr, { label: 'Distributable cash flow per 100', min: 3, max: 12, step: 0.5, value: 5.5, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'New units can be sold until year', min: 0, max: 15, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const D = [], U = []; let u = 1; for (let t = 1; t <= 15; t++) { const need = 8 * u - e.value; const ok = t <= g.value || need <= 0; D.push([t, ok ? 8 : e.value / u]); if (ok && need > 0) u += need / 100; U.push(u); }
      draw(f.plot, { height: 200, x: { domain: [1, 15], label: 'Year', format: n0 }, y: { domain: [0, 9], label: 'Distribution per unit', format: n0 }, legend: [{ label: 'paid', color: C1 }, { label: 'earned per unit', color: C4 }], series: [{ type: 'line', data: U.map((v, i) => [i + 1, Math.min(9, e.value / v)]), color: C4, dash: true, width: 2.5 }, { type: 'line', data: D, color: C1, width: 3 }] });
      const last = D[14][1];
      f.out.innerHTML = `<span>Coverage today: <b>${n2(e.value / 8)}</b></span><span>Units by year 15: <b>${n2(U[14])}×</b></span><span>Distribution in year 15: <b>${n2(last)}</b></span>`;
      explain(f.calc, [
        ['Coverage ratio:', T`\frac{${F(e.value, 1)}}{8} = ${F(e.value / 8, 2)}`],
        [e.value >= 8 ? 'The distribution is covered by cash flow.' : 'Missing amount in the first year, financed from new investors:', e.value >= 8 ? null : T`8 - ${F(e.value, 1)} = ${F(8 - e.value, 1)}`],
        ['If money of newcomers finances the old ones, and it does not bring new cash flow, a cut must come sooner or later. If acquisitions are truly profitable, coverage improves. This is the subject of the debate.', null],
      ]);
    }
    upd();
  }

  const vizInv = root => caseLab(root, 'Which infrastructure is it?', 'Three questions in one game: greenfield or brownfield, economic or social?', [
    ['A motorway operating for twenty years, paid for by drivers.', 1, '', 'It already operates: brownfield. Drivers pay: economic.', ['Greenfield, economic', 'Brownfield, economic', 'Greenfield, social', 'Brownfield, social']],
    ['A hospital to be built, for which the state will pay an availability fee.', 2, '', 'Not yet built, and the state pays for its availability.', ['Greenfield, economic', 'Brownfield, economic', 'Greenfield, social', 'Brownfield, social']],
    ['An offshore wind farm under design.', 0, '', 'New, with revenue from users of electricity.', ['Greenfield, economic', 'Brownfield, economic', 'Greenfield, social', 'Brownfield, social']],
    ['A school building built five years ago, leased to a town.', 3, '', 'Operating, public service.', ['Greenfield, economic', 'Brownfield, economic', 'Greenfield, social', 'Brownfield, social']],
    ['The state sells its electricity grid to a private company.', 0, '', 'Final sale: privatisation. In a PPP the asset usually returns at the end of the concession.', ['Privatisation', 'Public-private partnership', 'Neither']],
    ['A company designs, builds and operates a tunnel for 30 years, then hands it back.', 1, '', 'A concession contract with a finite life.', ['Privatisation', 'Public-private partnership', 'Neither']],
  ], ['', '', '']);

  function vizReg(root) {
    const f = frame(root, 'What does regulation do?', 'A water company: regulated asset base 1,000. The authority allows revenue that covers expected costs and a fair return.');
    const a = slider(f.ctr, { label: 'Allowed return', min: 0.02, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    const o = slider(f.ctr, { label: 'Expected operating cost', min: 20, max: 120, step: 5, value: 60, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Actual operating cost', min: 20, max: 160, step: 5, value: 55, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Debt share, at 4% interest', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const rev = 1000 * a.value + 40 + o.value, op = rev - 40 - x.value, eq = 1000 * (1 - d.value), ni = op - 1000 * d.value * 0.04;
      f.plot.innerHTML = bars([['Return', 1000 * a.value, C1], ['Depreciation', 40, C4], ['Operating cost', o.value, C2], ['Allowed revenue', rev, C3]].map(([t, v, c]) => ({ label: t, off: 0, w: 100 * v / 270, color: c, text: n1(v) })));
      f.out.innerHTML = `<span>Actual return on assets: <b>${p2(op / 1000)}</b></span><span>Return on equity: <b>${p1(ni / eq)}</b></span>`;
      explain(f.calc, [
        ['Allowed revenue:', T`1000\cdot ${P(a.value, 2)} + 40 + ${o.value} = ${F(rev, 1)}`],
        ['Operating profit:', T`${F(rev, 1)} - 40 - ${x.value} = ${F(op, 1)}`],
        ['Return on equity:', T`\frac{${F(op, 1)} - ${F(1000 * d.value, 0)}\cdot 4\%}{${F(eq, 0)}} = ${P(ni / eq, 1)}`],
        ['Whoever works more cheaply than the regulator expected keeps the difference, at least until the next review. The largest risk is that the regulator reduces the allowed return.', null],
      ]);
    }
    upd();
  }

  function vizIP(root) {
    const f = frame(root, 'What is an unborn film or patent worth?', 'With probability p it is a success and pays CF₁ in the first year, then cash flow changes by g every year; otherwise nothing.');
    const p = slider(f.ctr, { label: 'Probability of success', min: 0.01, max: 1, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'First-year cash flow if successful (million)', min: 1, max: 200, step: 1, value: 100, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly change of cash flow', min: -0.4, max: 0.04, step: 0.01, value: -0.1, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.05, max: 0.25, step: 0.01, value: 0.14, format: p0 }, upd);
    function upd() {
      const v = p.value * c.value / (r.value - g.value), W = c.value / (r.value - g.value), X = linspace(1, 20, 40), y = t => c.value * (1 + g.value) ** (t - 1);
      draw(f.plot, { height: 200, x: { domain: [1, 20], label: 'Year', format: n0 }, y: { domain: [0, Math.max(y(1), y(20)) * 1.1], label: 'Cash flow', format: n0 }, legend: [{ label: 'if successful', color: C4 }, { label: 'expected', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, y(t)]), color: C4, dash: true, width: 2 }, { type: 'line', data: X.map(t => [t, p.value * y(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Value today: <b>${n1(v)}</b></span><span>If success were certain: <b>${n0(W)}</b></span><span>Return if successful: ${n1(W / v)}× </span>`;
      explain(f.calc, [
        ['Value:', T`V_0 = \frac{p\,CF_1}{r - g} = \frac{${F(p.value, 2)}\cdot ${c.value}}{${F(r.value, 2)} - (${F(g.value, 2)})} = ${F(v, 1)}`],
        ['The other way round, the return:', T`r = \frac{p\,CF_1}{V_0} + g = \frac{${F(p.value * c.value, 1)}}{${F(v, 1)}} + (${P(g.value, 0)}) = ${P(r.value, 0)}`],
        ['It resembles a far out-of-the-money call: small chance, large gain. Copyright fades with time, so g is usually negative.', null],
      ]);
    }
    upd();
  }

  function vizFilm(root) {
    const f = frame(root, 'One film or a slate?', 'Simulation: result of a film as a multiple of its cost is lognormal, on average 1.1×. Distribution of the average of the slate.');
    const n = slider(f.ctr, { label: 'Number of films in the slate', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Uncertainty of one film (σ of log)', min: 0.4, max: 1.6, step: 0.1, value: 1.1, format: n1 }, upd);
    let seed = 11; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), m = Math.log(1.1) - s.value ** 2 / 2, A = Array.from({ length: 1500 }, () => { let t = 0; for (let i = 0; i < n.value; i++) t += Math.exp(m + s.value * normal(R)); return t / n.value; }), S = [...A].sort((a, b) => a - b), B = Array.from({ length: 16 }, (_, i) => A.filter(x => x >= i * 0.25 && (i === 15 || x < (i + 1) * 0.25)).length / 1500), M = Math.max(...B);
      f.plot.innerHTML = bars(B.map((v, i) => ({ label: i === 15 ? 'over 3.75×' : n2(i * 0.25) + '–' + n2(i * 0.25 + 0.25), off: 0, w: 100 * v / M, color: i < 4 ? C2 : C3, text: p0(v) })));
      f.out.innerHTML = `<span>Loss with probability <b>${p0(A.filter(x => x < 1).length / 1500)}</b></span><span>Median: <b>${n2(S[750])}×</b></span><span>Average: <b>${n2(mean(A))}×</b></span>`;
      explain(f.calc, [
        ['Median of a single film:', T`1.1\,e^{-${F(s.value, 1)}^2/2} = ${F(1.1 * Math.exp(-(s.value ** 2) / 2), 2)}`],
        ['Probability of loss for a single film:', T`N\!\left(\frac{-\ln ${F(1.1 * Math.exp(-(s.value ** 2) / 2), 3)}}{${F(s.value, 1)}}\right) = ${P(normCdf(-m / s.value), 0)}`],
        ['One giant success pays for many failures: that is why slates are financed, not single films. This is the logic of venture capital, too.', null],
      ]);
    }
    upd();
  }

  function vizArt(root) {
    const f = frame(root, 'What remains of a picture?', 'Bought for 1 million, sold at auction. Hammer price grows in real terms; fees and insurance are deducted.');
    const g = slider(f.ctr, { label: 'Real yearly rise of hammer price', min: -0.03, max: 0.08, step: 0.0025, value: 0.022, format: h2 }, upd);
    const c = slider(f.ctr, { label: 'Buyer’s + seller’s fees', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Insurance, storage a year', min: 0, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years held', min: 1, max: 40, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const net = t => (((1 + g.value) * (1 - i.value)) ** t * (1 - c.value)) ** (1 / t) - 1, X = linspace(1, 40, 80), lo = Math.max(-0.3, net(1));
      draw(f.plot, { height: 210, x: { domain: [1, 40], label: 'Years held', format: n0 }, y: { domain: [Math.min(lo, g.value) - 0.01, Math.max(g.value, 0) + 0.02], label: 'Real return after costs', format: p0 }, legend: [{ label: 'after costs', color: C1 }, { label: 'according to hammer prices', color: C4 }], series: [{ type: 'hline', value: g.value, color: C4 }, { type: 'line', data: X.map(t => [t, Math.max(lo, net(t))]), color: C1, width: 3 }, { type: 'points', data: [[n.value, net(n.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>According to the index: <b>${h2(g.value)}</b></span><span>In the hand: <b>${h2(net(n.value))}</b></span>`;
      explain(f.calc, [
        ['Final amount per 1 invested:', T`(1 ${g.value < 0 ? '-' : '+'} ${F(Math.abs(g.value), 4)})^{${n.value}}\,(1 - ${F(i.value, 3)})^{${n.value}}\,(1 - ${F(c.value, 2)}) = ${F((1 + net(n.value)) ** n.value, 3)}`],
        ['Per year:', T`${F((1 + net(n.value)) ** n.value, 3)}^{1/${n.value}} - 1 = ${P(net(n.value), 2)}`],
        ['The rest of the return is the joy of having it on the wall. Whoever does not enjoy it, but only invests, pays for it all the same.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1ra/other', level: 'C1',
    kicker: 'CAIA Level I · Real Assets',
    title: 'Other Real Assets',
    lead: 'A gold mine, a pipeline partnership, a toll road, a film studio’s slate and a painting. What do they share? They are all real assets, and each hides a trap: a share that does not follow gold, a distribution paid from new money, or a return that hangs on the wall.',
    tex: T`V_0 = \frac{\htmlClass{c-prem}{p}\,CF_1}{r - \htmlClass{c-beta}{g}}`,
    legend: [['c-prem', 'probability of success'], ['c-beta', 'fading of cash flow (negative)']],
    story: [
      ['ot-prod', '<path d="M20 56 L36 10 L52 56 M27 36 H45" fill="none" stroke="currentColor" stroke-width="4"/><path d="M64 50 L80 30 L92 38 L110 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Producers and MLPs', 'Shares are not raw materials'],
      ['ot-infra', '<path d="M6 48 C30 10 90 10 114 48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M6 50 H114 M36 28 V50 M60 20 V50 M84 28 V50" stroke="currentColor" stroke-width="4"/>', 'Infrastructure', 'PPP, regulation, stages'],
      ['ot-ip', '<path d="M60 8 C38 8 38 34 50 40 V48 H70 V40 C82 34 82 8 60 8 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M52 56 H68" stroke="currentColor" stroke-width="5"/>', 'Intellectual property', 'Valuation, films, patents'],
      ['ot-art', '<rect x="22" y="10" width="76" height="46" fill="none" stroke="currentColor" stroke-width="5"/><path d="M30 48 L52 26 L66 40 L76 30 L90 48 Z" fill="var(--hero-accent)"/>', 'Art', 'Return for the eye'],
    ],
    secs: [
      ['ot-theory', 'Theory', 'Theory: from the raw material to the idea', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Pure play</b><p>Exposure only to the desired asset.</p></div>
<div><b>MLP</b><p>Exchange-listed limited partnership, mostly in energy.</p></div>
<div><b>Double taxation</b><p>Tax on the profit of the company, then on the dividend.</p></div>
<div><b>Investable infrastructure</b><p>Cash-generating asset of public use that can be owned privately.</p></div>
<div><b>PPP</b><p>Public-private partnership with a finite concession.</p></div>
<div><b>Regulatory risk</b><p>Uncertainty of the decisions of authorities.</p></div>
<div><b>Intellectual property</b><p>Intangible asset protected by law: patent, copyright, brand.</p></div>
<div><b>Negative cost</b><p>Cost of producing a film, up to the finished copy.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1997 the singer <b>David Bowie</b> issued bonds backed by the future royalties of his earlier albums: about 55 million dollars at a coupon of 7.9%. For the first time, the general public saw that songs can also be securitised. A few years later file sharing halved music income, and the bonds were downgraded: a lesson in what “fading of cash flow” means. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Between a lump of ore and a computer program there is a scale. At one end the asset itself is valuable, at the other what people make with it. <b>The farther we get from the raw material, the more we buy the skill of a company and the mood of the share market, and the less the thing that we originally wanted.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The company passes on the price of the raw material.</b> With hedging, rising costs or inelastic demand it does not.</p>
<p><b>2. The state keeps its word.</b> Infrastructure cannot be carried away if the rules change.</p>
<p><b>3. Property rights can be enforced.</b> Without them an idea is a public good, not an investment.</p>
<p><b>4. Past prices are representative.</b> With art we see only pieces that got to auction again.</p>
</div>`],
      ['ot-prod', 'Producers, MLPs', 'Commodity producers and listed partnerships', T`
<viz gold>
<p>How closely a producer follows its product depends on three things: the price elasticity of <b>demand</b> for the good, the elasticity of its <b>supply</b>, and whether the company’s <b>costs</b> move together with it. In addition: how much it hedges. Monthly data show that shares of oil companies are about as strongly correlated with the share market as with oil. For diversification, therefore, they are weaker than the commodity.</p>
<h3>Master limited partnerships</h3>
<table class="t"><tr><th>Upstream</th><th>Midstream</th><th>Downstream</th></tr><tr><td>exploration, extraction</td><td>pipelines, storage: fee income, least sensitive to prices</td><td>refining, distribution</td></tr></table>
<viz tax>
<p>Tax benefits are paid for with inconveniences: complicated tax forms, filing in several states, and taxable income even for otherwise tax-exempt endowments. An MLP must earn at least 90% of its income from qualifying (typically energy) activities.</p>
<viz dist>`],
      ['ot-infra', 'Infrastructure', 'Infrastructure', T`
<h3>Seven identifying marks</h3>
<p>Public use · monopolistic power · connection with government · essential service with inelastic demand · direct generation of cash · suitability for private management · capital-intensive, long-lived assets. None is necessary or sufficient alone.</p>
<viz inv>
<deal ppp>
<viz reg>
<h3>Risk by stage</h3>
<p>Design and construction (highest) → ramp-up: how many will use it? → operation (lowest). <b>Greenfield</b> projects therefore promise growth, <b>brownfield</b> ones income.</p>
<table class="t"><tr><th></th><th>Direct</th><th>Unlisted fund</th><th>Listed</th></tr>
<tr><td>Access</td><td>slow, difficult</td><td>medium</td><td>immediate</td></tr>
<tr><td>Diversification</td><td>weak</td><td>medium</td><td>good</td></tr>
<tr><td>Fee</td><td>low, but own team</td><td>high</td><td>low</td></tr>
<tr><td>Correlation with shares</td><td>low</td><td>low (appraisals!)</td><td>high</td></tr>
<tr><td>Typical leverage</td><td>depends on project</td><td>60–90%</td><td>30–40%</td></tr></table>
<p><b>Why defensive?</b> Essential services, high barriers to entry, regulated prices, low operating costs, stable cash flow, resistance to downturns and to obsolescence, long life, inflation link, high current yield, low correlation, low idiosyncratic risk. Each “usually”: Spain cut the promised subsidies of its solar farms, Norway the tariffs of its gas pipelines, and the operator of the Indiana toll road went bankrupt because of too much debt and too optimistic traffic forecasts.</p>
<p>The subject has its own, deeper chapter: <a href="#/caia1ra/infra">Infrastructure and Infrastructure Debt</a>.</p>`],
      ['ot-ip', 'Intellectual property', 'Intellectual property, films, patents', T`
<p>Most intellectual property is <b>bundled</b>: a part of a company’s value (brand, know-how). <b>Unbundled</b> IP can be bought alone: patents, film rights, music catalogues. Knowledge by nature is a public good; the law makes it excludable, and thereby investable. It resembles other real assets in that it is long-lived, essential to the economy and brings cash flow; it differs in being intangible, and therefore depends on law.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Value</span>$$V_0 = \frac{p\,CF_1}{r - g}$$</div><div class="fcard"><span class="flabel">Return</span>$$r = \frac{p\,CF_1}{V_0} + g$$</div></div>
<viz ip>
<h3>Films</h3>
<viz film>
<table class="t"><tr><th>Financing</th><th>What is it?</th></tr>
<tr><td>Slate equity</td><td>an outside investor finances a package of films of a studio</td></tr>
<tr><td>Coproduction</td><td>studios share costs and results</td></tr>
<tr><td>Senior secured debt</td><td>secured by a distributor’s fixed-price purchase (negative pickup), foreign presales or tax credits</td></tr>
<tr><td>Gap, super gap</td><td>riskier debt covering the rest of the budget, against unsold rights</td></tr></table>
<p>Costs: production (negative cost), prints and advertising, distribution fee, participations of the talent. Revenues arrive in a fixed order: cinema, home video and streaming, television.</p>
<h3>Patents: five ways of making money</h3>
<ol><li><b>Acquisition and licensing</b> (minimum royalty, field of use, exclusivity, improvements, audit).</li>
<li><b>Enforcement</b>: most lawsuits end in a settlement, but may last for years.</li>
<li><b>Sale and license-back</b>: the owner gets money at once, and goes on using it.</li>
<li><b>Lending</b>: securitisation or mezzanine with warrants.</li>
<li><b>Sale</b> to strategic buyers, or a <b>patent pool</b> with a joint licence.</li></ol>
<p>Risks: illiquidity, technology and operation, obsolescence, economic cycle, regulation, law, and expiry (typically 20 years).</p>`],
      ['ot-art', 'Art', 'Art and the return for the eye', T`
<viz art>
<p>Studies looking back over centuries put the real return of art at around <b>2%</b> a year, with a volatility of about 17% for diversified indices: a poor ratio compared with shares. And this is still flattering: the data are hammer prices without fees, and only pieces worth reselling return to auction.</p>
<p>The explanation is economic: part of the return is an <b>aesthetic benefit</b>. As those who enjoy it are willing to pay for it, the financial return is driven down. For wealthy families it may still make sense, for example to preserve wealth and to move it across borders; for a pension fund hardly.</p>
<p>Exactly the same logic applies to the convenience yield of <a href="#/caia1ra/commodities">commodities</a>: whoever does not enjoy it should not pay for it.</p>`],
      ['ot-prac', 'In practice', 'How is it done in practice? Buying a music catalogue', T`
<ol class="steps">
<li><b>Offer</b><span class="who">artist’s manager</span><p>Rights to 180 songs, last year’s royalty 3.0 million; asking price 48 million, a multiple of 16.</p></li>
<li><b>Law</b><span class="who">lawyers</span><p>Are the rights really transferable? 12 songs have disputed co-authors: they are left out.</p></li>
<li><b>Data</b><p>Monthly streaming of every song. Songs older than ten years fade by 2% a year, newer ones by 15%.</p></li>
<li><b>Valuation</b><p>2.8 million cash flow, r = 8%, g = 1% (streaming market growth minus fading): 2.8 / 0.07 = 40 million.</p></li>
<li><b>Agreement</b><p>39 million, plus 3 million if royalties reach 3.2 million in three years.</p></li>
<li><b>Financing</b><span class="who">bank</span><p>40% debt secured by the catalogue.</p></li>
<li><b>Management</b><p>Placement in films and advertisements; audit of the payments of streaming services.</p></li>
<li><b>Risk</b><p>New regulation of royalties, change in fashion, music generated by artificial intelligence.</p></li>
</ol>`],
    ],
    deals: {
      ppp: { w: 740, h: 300, aria: 'Structure of a public-private partnership', nodes: { S: { x: 370, y: 45, label: 'State', sub: 'concession for 30 years', kind: 'mkt', w: 180 }, V: { x: 370, y: 145, label: 'Project company (SPV)', sub: 'designs, builds, operates', kind: 'me', w: 190 }, E: { x: 105, y: 145, label: 'Investors', sub: 'equity 10–40%', kind: 'bank', w: 150 }, L: { x: 635, y: 145, label: 'Lenders', sub: 'debt 60–90%', kind: 'bank', w: 150 }, C: { x: 220, y: 245, label: 'Builder', sub: 'fixed-price contract', kind: 'mkt', w: 160 }, O: { x: 520, y: 245, label: 'Operator', sub: 'maintenance', kind: 'mkt', w: 160 } }, edges: [{ from: 'S', to: 'V', label: 'right', color: 'c4' }, { from: 'E', to: 'V', label: 'equity', color: 'c1' }, { from: 'L', to: 'V', label: 'loan', color: 'c2' }, { from: 'V', to: 'C', label: 'cost', color: 'muted' }, { from: 'V', to: 'O', label: 'fee', color: 'muted' }], caption: 'Lenders can look only to the project’s cash flow. At the end of the concession the asset returns to the state.' },
    },
    viz: { gold: vizGold, tax: vizTax, dist: vizDist, inv: vizInv, reg: vizReg, ip: vizIP, film: vizFilm, art: vizArt },
    qa: [
      ['Why is the share of a gold-mining company not a pure play on gold?', 'Its value depends also on extraction cost, the skill of management, hedging, and operational risks, and its price-earnings ratio follows the share market. In the short run the share market may dominate: in late 2008 mining shares fell sharply although gold kept its value. Theory names three factors: elasticity of demand, elasticity of supply, and how the costs of the company move with the price of the product.', ['costs, hedging', 'share market', 'three factors']],
      ['What is the tax advantage of an MLP, and why is a high distribution not necessarily a sign of high return?', 'A partnership pays no income tax itself; income flows to the partners, who are taxed on income rather than on distributions, and depreciation often shelters a large part of it, so tax is postponed. Distributions, however, may exceed what has been earned, and be financed from issuing new units. Such a distribution is return of capital, and is not sustainable.', ['no entity-level tax', 'income, not distribution', 'new units']],
      ['Distinguish greenfield and brownfield, and also economic and social infrastructure.', 'Greenfield: a new project with construction, permission and demand risk, without current income. Brownfield: an operating asset with a history of revenue and lower risk. Economic infrastructure earns from its users (toll road, utility); social infrastructure provides a public service (school, hospital), typically paid by the government.', ['construction risk', 'operating history', 'who pays?']],
      ['Interpret the simplified model of intellectual property. Why is g usually negative?', 'Value is the present value of expected cash flow: probability of success times first-year cash flow, divided by the difference between required return and growth. As popularity fades, technology ages and protection expires, cash flow declines, so g is negative, and the denominator is larger than r. The position resembles an out-of-the-money call: small probability, large payoff.', ['p · CF', 'r − g', 'fading', 'call option']],
      ['Why has art had a modest financial return, and for whom may it still make sense?', 'Its owner also gets an aesthetic benefit, and competition of those who value it raises prices, thereby lowering financial return. Long studies show about 2% real return with considerable volatility, before fees. For wealthy private persons it may serve preservation and mobility of wealth, and pleasure; an institution that cannot enjoy it pays for something it does not use.', ['aesthetic benefit', 'about 2% real', 'fees', 'wealth preservation']],
    ],
    probs: [
      ['Value of intellectual property', 'Probability of success 10%, first-year cash flow 40 million, fading 8% a year, required return 12%. Value? What would it be with 5% probability?', [
        ['Value', T`$$\frac{0.10\cdot 40}{0.12 + 0.08} = 20\text{ million}$$`],
        ['With 5%', T`$$\frac{0.05\cdot 40}{0.20} = 10\text{ million}$$`]]],
      ['Implied return', 'A patent package can be bought for 6 million. Its first-year cash flow is 9 million with a probability of 15%, and then falls by 7% a year. Expected return?', [
        ['Current yield', T`$$\frac{0.15\cdot 9}{6} = 22.5\%$$`],
        ['Return', T`$$22.5\% - 7\% = 15.5\%$$`]]],
      ['Double taxation', 'Profit 80; corporate tax 25%, tax on dividends 15%, on ordinary income 30%. How much remains for the investor from a company, and from a partnership with half of the income sheltered by depreciation?', [
        ['Company', T`$$80\cdot 0.75\cdot 0.85 = 51.0$$`],
        ['Partnership', T`$$80 - 40\cdot 0.30 = 68.0$$`],
        ['Note', 'The tax on the sheltered 40 falls due later.']]],
      ['Regulated company', 'Asset base 800, allowed return 6%, depreciation 32, expected operating cost 45. Actual operating cost 40. 50% debt at 4%. Allowed revenue and return on equity?', [
        ['Revenue', T`$$48 + 32 + 45 = 125$$`],
        ['Operating profit', T`$$125 - 32 - 40 = 53$$`],
        ['Return on equity', T`$$\frac{53 - 16}{400} = 9.25\%$$`]]],
      ['Painting', 'Hammer price: 500 thousand at purchase, 800 thousand after 10 years. Buyer’s fee 20%, seller’s fee 8%, inflation 2% a year. Real return after costs?', [
        ['Paid and received', T`$$500\cdot 1.20 = 600,\qquad 800\cdot 0.92 = 736$$`],
        ['Nominal', T`$$(736/600)^{1/10} - 1 = 2.06\%$$`],
        ['Real', T`$$1.0206/1.02 - 1 \approx 0.06\%$$`],
        ['Compare', T`$$(800/500)^{1/10} - 1 = 4.8\%\ \text{by hammer prices}$$`]]],
    ],
    mcq: [
      ['Which one follows the price of natural gas least directly?', ['a pipeline partnership with fixed transport fees', 'an exploration company', 'gas stored in a tank', 'a long gas futures position'], 0, 'Midstream lives on fees.'],
      ['A mine sells its entire production forward for five years. The correlation of its share with the raw material:', ['falls', 'rises', 'becomes 1', 'does not change'], 0, 'Fluctuations in the price of the raw material no longer reach the profit for five years.'],
      ['Double taxation is typical of:', ['the ordinary (C) corporation', 'the MLP', 'the REIT', 'the mutual fund'], 0, 'First the company pays tax on profit, then the shareholder on the dividend. The other forms avoid the first level.'],
      ['MLP investors are taxed on:', ['their share of income, even if it is not distributed', 'distributions only', 'nothing', 'the market value of the units'], 0, 'The partnership itself pays no tax, but profit is attributed to the unit holders, distributed or not.'],
      ['Which one is social infrastructure?', ['prison', 'airport', 'toll road', 'electricity grid'], 0, 'Social infrastructure serves public services such as schools, hospitals and prisons. The others are economic infrastructure.'],
      ['Which stage of infrastructure is generally the least risky?', ['long-operating asset', 'design', 'construction', 'ramp-up'], 0, 'Construction is finished and demand is known. In the ramp-up phase one does not yet know how many will use it.'],
      ['A government cuts the tariff earlier promised to a solar farm. This is:', ['regulatory risk', 'construction risk', 'currency risk', 'liquidity risk'], 0, 'The state changes the rules after money has been invested. This happened in Spain, for example.'],
      ['Listed infrastructure, compared with unlisted funds, typically shows:', ['higher reported volatility and higher correlation with shares', 'lower liquidity', 'higher leverage', 'slower access'], 0, 'The exchange sets a new price every second and passes on the mood of the stock market. Liquidity is in fact higher.'],
      ['p = 20%, CF₁ = 5, r = 15%, g = −10%. Value:', ['4.0', '20.0', '6.7', '10.0'], 0, '1 / 0.25.'],
      ['A distributor undertakes to buy a finished film at a fixed price, and with this the producer gets a loan:', ['negative pickup', 'super gap financing', 'slate equity', 'coproduction'], 0, 'With the contract the producer goes to the bank, which now only bears the risk of the film being completed.'],
      ['A company sells its patent, then uses it under a licence:', ['sale and license-back', 'patent pool', 'minimum royalty', 'field-of-use provision'], 0, 'The company receives money at once and continues to use the patent for a fee, as in sale and leaseback of a building.'],
      ['Long-term real return of art according to most studies:', ['around 2%', 'around 7%', 'around 12%', 'clearly negative'], 0, 'Studies differ, but usually find little above inflation, before costs of storage, insurance and auction.'],
    ],
    sum: {
      formulas: [['value of IP', T`$V_0 = \frac{p\,CF_1}{r - g}$`, 'g usually negative'], ['return of IP', T`$r = \frac{p\,CF_1}{V_0} + g$`, ''], ['allowed revenue', 'asset base · allowed return + depreciation + cost', ''], ['coverage of distribution', 'distributable cash flow / distribution', 'below 1: not sustainable']],
      mistakes: [['Gold mine = gold.', 'It is also a share and a company.'], ['High distribution = high return.', 'It may be your own money coming back.'], ['Infrastructure is safe.', 'With much debt and optimistic forecasts it is not.'], ['Hammer price = return.', 'Fees, insurance and selection are missing.']],
      terms: [['privatisation', 'sale of a state asset to a private owner'], ['ramp-up', 'initial period of operation'], ['evergreen fund', 'open-end fund without a fixed end'], ['excludable good', 'others can be kept from using it'], ['slate', 'package of films'], ['patent pool', 'joint licensing of related patents'], ['K-1', 'US tax form of partners']],
      goals: [['Producers, MLPs', '<a href="#ot-prod">Part 1</a>, T1–T2, P3'], ['Infrastructure', '<a href="#ot-infra">Part 2</a>, T3, P4'], ['Intellectual property', '<a href="#ot-ip">Part 3</a>, T4, P1–P2'], ['Art', '<a href="#ot-art">Part 4</a>, T5, P5']],
      note: 'Core reading of CAIA Level I in 2026. According to the information available, intellectual property leaves the 2027 curriculum, while infrastructure is extended (see its own chapter). Previous: <a href="#/caia1ra/commodities">Commodities</a>. Next: <a href="#/caia1ra/mortgages">Real Estate Assets and Debt</a>.',
    },
    defs: { V: ['Value of the intellectual property today', ''], p: ['Probability of success', ''], CF: ['First-year cash flow if successful', ''], r: ['Required (or implied) return', ''], g: ['Yearly change of cash flow', 'Usually negative.'], N: ['Normal distribution function', ''] },
    symbols: [['V_0', 'V'], ['p', 'p'], ['CF_1', 'CF'], ['r', 'r'], ['g', 'g'], ['N', 'N']],
    terms: [['operating leverage', 'Operating leverage', 'Large fixed cost: profit changes more than revenue.'], ['SPV', 'Special purpose vehicle: separate company for one project.'], ['availability fee', 'Payment for the asset being usable, regardless of traffic.'], ['royalties', 'Fees for the use of a right.'], ['warrants', 'Right to buy shares issued by the company.'], ['hammer price', 'Hammer price', 'Final bid at an auction, without fees.'], ['mezzanine', 'Capital between senior debt and equity.']],
  });
})();
