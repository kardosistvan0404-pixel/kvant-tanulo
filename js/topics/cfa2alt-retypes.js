/* CFA Level II · Alternative Investments · Types of Real Estate Investment (2027 reading)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, rng, normal, sdev, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  const vizQuad = root => caseLab(root, 'Which quadrant?', 'Equity or debt, private or public?', [
    ['A family buys a block of flats and lets it.', 0, '', 'Private equity: direct ownership.'],
    ['A pension fund buys shares of a listed company that owns warehouses.', 1, '', 'Public equity.'],
    ['An insurer lends 30 million against the mortgage of a hotel and keeps the loan.', 2, '', 'Private debt.'],
    ['A bond fund buys the senior tranche of pooled office mortgages.', 3, '', 'Public debt: CMBS.'],
    ['Two investors found a joint venture, one contributes the land, the other the money.', 0, '', 'Private equity.'],
    ['A fund gives a developer a mezzanine loan, subordinated to the bank.', 2, '', 'Private debt, with higher risk and return.'],
  ], ['Private equity', 'Public equity', 'Private debt', 'Public debt']);

  function vizWale(root) {
    const f = frame(root, 'How long is the rent secure? The WALE', 'Building with three tenants, yearly rents 3, 2 and 1 million. In which year does whose lease expire?');
    const a = slider(f.ctr, { label: 'Large tenant, years left', min: 0.5, max: 15, step: 0.5, value: 2, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Middle tenant', min: 0.5, max: 15, step: 0.5, value: 7, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Small tenant', min: 0.5, max: 15, step: 0.5, value: 10, format: n1 }, upd);
    function upd() {
      const X = [[3, a.value], [2, b.value], [1, c.value]], w = X.reduce((s, x) => s + x[0] * x[1], 0) / 6, s = (a.value + b.value + c.value) / 3, S = t => X.reduce((z, x) => z + (x[1] >= t ? x[0] : 0), 0);
      f.plot.innerHTML = bars(['Large, 3 million', 'Middle, 2 million', 'Small, 1 million'].map((l, i) => ({ label: l, w: X[i][1] / 15 * 100, color: [C1, C3, C4][i], text: n1(X[i][1]) + ' y' })));
      f.out.innerHTML = `<span>WALE: <b>${n1(w)} years</b></span><span>Simple average: ${n1(s)}</span><span>Rent still secured in 5 years: <b>${p0(S(5) / 6)}</b></span>`;
      explain(f.calc, [
        ['Remaining terms weighted by rent:', T`WALE = \frac{3\cdot ${F(a.value, 1)} + 2\cdot ${F(b.value, 1)} + 1\cdot ${F(c.value, 1)}}{6} = ${F(w, 2)}`],
        ['A short WALE is a danger in a falling market, and a chance in a rising one: rents can be adjusted earlier.', null],
      ]);
    }
    upd();
  }

  function vizStab(root) {
    const f = frame(root, 'A building that is not full yet', 'Market rent at full occupancy 8 million, expenses 2.4 million, cap rate 6%. In millions.');
    const o = slider(f.ctr, { label: 'Occupancy today', min: 0.3, max: 0.95, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Stabilized occupancy', min: 0.85, max: 0.97, step: 0.01, value: 0.93, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Fit-out and commissions', min: 0, max: 15, step: 0.5, value: 5, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Years until it is let', min: 0, max: 4, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      const n0_ = 8 * o.value - 2.4, n1_ = 8 * s.value - 2.4, A = n0_ / 0.06, B = n1_ / 0.06, lost = Math.max(0, 8 * (s.value - o.value)) * y.value / 2, V = B - lost - c.value, M = Math.max(B, 1);
      f.plot.innerHTML = bars([{ label: 'Wrong: NOI of today / cap rate', w: Math.max(0, A / M * 100), color: C2, text: n1(A) }, { label: 'Value when stabilized', w: 100, color: MUTED, text: n1(B) }, { label: 'Rent lost until then', off: (B - lost) / M * 100, w: lost / M * 100, color: C4, text: '−' + n1(lost) }, { label: 'Fit-out, commissions', off: Math.max(0, V / M * 100), w: c.value / M * 100, color: C4, text: '−' + n1(c.value) }, { label: 'Value today', w: Math.max(0, V / M * 100), color: C3, text: n1(V) }]);
      f.out.innerHTML = `<span>Value today: <b>${n1(V)} million</b></span><span>Naive formula: <b>${n1(A)}</b></span>`;
      explain(f.calc, [
        ['Stabilized NOI and value:', T`\frac{8\cdot ${P(s.value, 0)} - 2.4}{6\%} = \frac{${F(n1_, 2)}}{0.06} = ${F(B, 1)}`],
        ['Rent lost, if the gap closes evenly (without discounting):', T`8\cdot(${P(s.value, 0)} - ${P(o.value, 0)})\cdot\frac{${F(y.value, 1)}}{2} = ${F(lost, 1)}`],
        ['Value today:', T`${F(B, 1)} - ${F(lost, 1)} - ${F(c.value, 1)} = ${F(V, 1)}`],
      ]);
    }
    upd();
  }

  function vizLoan(root) {
    const f = frame(root, 'How large may the loan be?', 'NOI 6.6 million, value 101.5 million. The bank has three limits, the strictest decides.');
    const l = slider(f.ctr, { label: 'Maximum LTV', min: 0.4, max: 0.8, step: 0.05, value: 0.65, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Minimum DSCR', min: 1.1, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Minimum debt yield', min: 0.07, max: 0.14, step: 0.005, value: 0.1, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate, interest-only', min: 0.03, max: 0.09, step: 0.0025, value: 0.06, format: p2 }, upd);
    function upd() {
      const X = [['LTV', 101.5 * l.value], ['DSCR', 6.6 / d.value / i.value], ['Debt yield', 6.6 / y.value]], m = Math.min(...X.map(x => x[1])), k = X.findIndex(x => x[1] === m), M = Math.max(...X.map(x => x[1]));
      f.plot.innerHTML = bars(X.map((x, j) => ({ label: 'Limit by ' + x[0], w: x[1] / M * 100, color: j === k ? C4 : MUTED, text: n1(x[1]) })));
      f.out.innerHTML = `<span>Largest loan: <b>${n1(m)} million</b></span><span>Binding limit: <b>${X[k][0]}</b></span><span>Equity needed: <b>${n1(101.5 - m)}</b></span>`;
      explain(f.calc, [
        ['By value:', T`${P(l.value, 0)}\cdot 101.5 = ${F(X[0][1], 1)}`],
        ['By coverage of interest:', T`\frac{6.6}{${F(d.value, 2)}\cdot ${P(i.value, 2)}} = ${F(X[1][1], 1)}`],
        ['By debt yield, which depends neither on the appraisal nor on the interest rate:', T`\frac{6.6}{${P(y.value, 1)}} = ${F(X[2][1], 1)}`],
        ['When rates are low, LTV and debt yield bind; when rates rise, DSCR takes over.', null],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'Take the smoothing out of the index', 'Quarterly returns. Pink: as published on the basis of appraisals. Blue: what may have happened in reality.');
    const p = slider(f.ctr, { label: 'Weight of the old value, φ', min: 0, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'True quarterly volatility', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    let seed = 5; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), t = [], m = [0.015]; for (let i = 0; i < 40; i++) { const x = 0.015 + v.value * normal(R); t.push(x); m.push((1 - p.value) * x + p.value * m[i]); }
      const M = m.slice(1), a = sdev(M), b = sdev(t), u = (M[9] - p.value * M[8]) / (1 - p.value), h = Math.max(...t.map(Math.abs)) * 1.1;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [1, 40], label: 'Quarter', format: n0 }, y: { domain: [-h, h], label: 'Return', format: p0 }, legend: [{ label: 'published', color: C2 }, { label: 'unsmoothed', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: t.map((x, i) => [i + 1, x]), color: C1, width: 2 }, { type: 'line', data: M.map((x, i) => [i + 1, x]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Standard deviation, published: <b>${p1(a)}</b></span><span>unsmoothed: <b>${p1(b)}</b></span><span>Real risk is <b>${n1(b / a)}</b> times as large</span>`;
      explain(f.calc, [
        ['The appraiser starts from the old value, therefore the published return is a mixture:', T`r^m_t = (1 - \varphi)\,r_t + \varphi\,r^m_{t-1}`],
        ['Solved for the real return, for example quarter 10:', T`r_{10} = \frac{${P(M[9], 2)} - ${F(p.value, 2)}\cdot(${P(M[8], 2)})}{1 - ${F(p.value, 2)}} = ${P(u, 2)}`],
        ['In theory, over a long period:', T`\frac{\sigma_{\text{published}}}{\sigma} = \sqrt{\frac{1 - \varphi}{1 + \varphi}} = ${F(Math.sqrt((1 - p.value) / (1 + p.value)), 2)}`],
      ]);
    }
    upd();
  }

  function vizIndex(root) {
    const f = frame(root, 'Two transaction-based indexes', 'Repeat sale: the same house sold twice. Hedonic: the price is a sum of features.');
    const b = slider(f.ctr, { label: 'First price', min: 80, max: 200, step: 5, value: 120, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Second price', min: 80, max: 300, step: 5, value: 160, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Years between', min: 1, max: 12, step: 1, value: 4, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Extension built meanwhile, price effect', min: 0, max: 40, step: 5, value: 10, format: n0 }, upd);
    function upd() {
      const r = (s.value / b.value) ** (1 / n.value) - 1, q = ((s.value - e.value) / b.value) ** (1 / n.value) - 1;
      f.plot.innerHTML = table(['Method', 'What it does', 'Yearly price change'], [['Repeat sales', 'compares the two prices as they are', `<b>${p2(r)}</b>`], ['Hedonic', 'removes the effect of features that changed', `<b>${p2(q)}</b>`]]);
      f.out.innerHTML = `<span>Difference: <b>${p2(r - q)}</b> a year</span>`;
      explain(f.calc, [
        ['Repeat sales:', T`\left(\frac{${s.value}}{${b.value}}\right)^{1/${n.value}} - 1 = ${P(r, 2)}`],
        ['Hedonic: regression told us that the extension is worth so much.', T`\left(\frac{${s.value} - ${e.value}}{${b.value}}\right)^{1/${n.value}} - 1 = ${P(q, 2)}`],
        ['Repeat sales use only properties that were sold twice; a hedonic index depends on whether the regression knows all important features.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2alt/retypes', level: 'II',
    kicker: 'CFA Level II · Alternative Investments · 2027 reading',
    title: 'Types of Real Estate Investment',
    lead: 'Do you want to own the building, or lend on it? Hold it yourself, or buy a security? Real estate can be held in four ways, and all four behave differently. Common to them is one difficulty: a building is hardly ever sold, so its price is an opinion. This chapter also shows how much such an opinion hides.',
    tex: T`r_t = \frac{\htmlClass{c-beta}{r^m_t} - \htmlClass{c-prem}{\varphi\, r^m_{t-1}}}{1 - \varphi}`,
    legend: [['c-beta', 'published, appraisal-based return'], ['c-prem', 'the part that comes from the past']],
    story: [
      ['ry-quad', '<path d="M60 8 V56 M18 32 H102" stroke="currentColor" stroke-width="3"/><rect x="24" y="12" width="28" height="14" fill="var(--hero-accent)"/><rect x="68" y="12" width="28" height="14" fill="currentColor" opacity=".6"/><rect x="24" y="38" width="28" height="14" fill="currentColor" opacity=".6"/><rect x="68" y="38" width="28" height="14" fill="var(--hero-accent)"/>', 'Four quadrants', 'Equity, debt, private, public'],
      ['ry-prop', '<path d="M16 54 V20 H44 V54 Z M56 54 V34 H106 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 28 H36 M24 38 H36 M66 44 H96" stroke="var(--hero-accent)" stroke-width="4"/>', 'Property and lease', 'Who pays, for how long'],
      ['ry-dd', '<path d="M18 50 L42 50 V26 H18 Z M50 50 H74 V14 H50 Z M82 50 H106 V36 H82 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 32 H110" stroke="var(--hero-accent)" stroke-width="4"/>', 'Value and loan', 'Stabilized NOI, limits'],
      ['ry-index', '<path d="M12 36 L26 14 L40 50 L54 18 L68 46 L82 12 L104 40" fill="none" stroke="currentColor" stroke-width="3" opacity=".7"/><path d="M12 34 C40 28 70 36 104 30" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Indexes', 'Smooth and real'],
    ],
    secs: [
      ['ry-theory', 'Theory', 'Theory: what makes real estate special', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>NOI</b><p>Rent collected minus operating costs, before interest, tax and depreciation.</p></div>
<div><b>Gross lease</b><p>The owner pays operating costs out of the rent.</p></div>
<div><b>Net lease</b><p>The tenant pays them. Triple-net: property tax, insurance and maintenance.</p></div>
<div><b>WALE</b><p>Average remaining lease term, weighted by rent.</p></div>
<div><b>Stabilized</b><p>At normal, long-run occupancy.</p></div>
<div><b>Debt yield</b><p>NOI divided by the loan.</p></div>
<div><b>Mezzanine</b><p>Loan ranking behind the bank, ahead of equity.</p></div>
<div><b>Smoothing</b><p>Published returns change more slowly than reality.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>American pension funds started to buy real estate in the 1970s, and wanted to compare it with shares. Since buildings were rarely sold, an index was calculated from appraisals from 1978 on: the forerunner of today’s <b>NCREIF</b> index. It looked wonderful: a return near that of shares, with a fraction of the volatility. In the 1980s <b>David Geltner</b> and others pointed out that much of this calm comes from the measuring instrument, and gave a method for reversing the effect. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Seven features explain everything else: each property is <b>unique</b>, <b>indivisible</b> and expensive, needs <b>management</b>, costs a lot to <b>buy and sell</b>, <b>ages</b>, depends on <b>credit</b>, and is <b>rarely sold</b>. From the last follows that its price is always estimated.</p>
<deal quad>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The cap rate formula needs stable NOI.</b> For a half-empty building we first have to estimate the stabilized state, and deduct the cost of getting there.</p>
<p><b>2. Comparables were sold voluntarily and recently.</b> In a falling market old prices overestimate.</p>
<p><b>3. The degree of smoothing is constant.</b> In reality appraisers are even slower in a crisis.</p>
<p><b>4. This is a 2027 reading.</b> We built the chapter from the official learning outcomes and general professional knowledge.</p>
</div>`],
      ['ry-quad', 'Four quadrants', 'The four quadrants and why investors want them', T`
<table class="t"><tr><th></th><th>Private</th><th>Public</th></tr>
<tr><td><b>Equity</b></td><td>direct ownership, joint venture, fund</td><td>shares of REITs and property companies</td></tr>
<tr><td><b>Debt</b></td><td>mortgage loan, mezzanine</td><td>CMBS, RMBS, mortgage REIT, bonds</td></tr></table>
<viz quad>
<div class="compare"><div><h4>Equity</h4><p>Receives what is left: rent growth, appreciation, but vacancy too. Needs management.</p></div><div><h4>Debt</h4><p>Fixed payments with priority, mortgage as security. No share in rising values.</p></div></div>
<h3>Value drivers and the role in a portfolio</h3>
<p>GDP, employment, number of households, retail sales and wages move demand; interest rates and credit both demand and value; new construction the supply. In a portfolio: current income, partial inflation protection (indexed leases, rising replacement cost), diversification.</p>
<div class="box warn"><b>Watch out for “low correlation”.</b> Part of it is real, another part is only slow measuring. See part 4.</div>`],
      ['ry-prop', 'Property and lease', 'Property types and leases', T`
<table class="t"><tr><th>Type</th><th>Driver</th><th>Lease</th><th>What to watch</th></tr>
<tr><td>Office</td><td>office jobs</td><td>long</td><td>working from home, expensive conversion</td></tr>
<tr><td>Logistics</td><td>flow of goods, e-commerce</td><td>medium to long, net</td><td>ceiling height, motorway</td></tr>
<tr><td>Retail</td><td>consumption</td><td>base rent + turnover rent</td><td>anchor tenant</td></tr>
<tr><td>Residential</td><td>population, income, interest rates</td><td>short, repriced quickly</td><td>many tenants, rent regulation</td></tr>
<tr><td>Hotel</td><td>travel</td><td>daily</td><td>most cyclical</td></tr>
<tr><td>Data centre, health care</td><td>digitalisation, ageing</td><td>long</td><td>special building, few users</td></tr></table>
<viz wale>
<p><b>Lease and inflation.</b> The shorter the lease, the faster the rent follows prices: hotel first, then flats, offices last, unless rents are indexed. With a net lease the rise of costs is borne by the tenant.</p>
<p><b>Turnover rent:</b> above an agreed threshold (natural breakpoint = base rent / percentage) the tenant pays a percentage of sales.</p>`],
      ['ry-dd', 'Value and loan', 'Due diligence, valuation, loan limits', T`
<viz stab>
<div class="fgrid">
<div class="fcard"><span class="flabel">Under-rented property</span>$$\footnotesize V = \frac{\text{rent now}}{R_1} + \frac{\text{extra rent}/R_2}{(1 + r)^{n}}$$</div>
<div class="fcard"><span class="flabel">Debt yield</span>$$\text{debt yield} = \frac{NOI}{L}$$</div>
</div>
<p>If the lease is below the market rent, the present rent is capitalized as secure income, and the extra after the lease ends (in n years) separately, with a higher rate R₂.</p>
<viz loan>
<h3>Due diligence in the order in which problems turn up</h3>
<ol class="steps">
<li><b>Leases and tenants</b><p>Expiry, extension options, ability to pay.</p></li>
<li><b>Real costs</b><p>Statements of three years, one-off items removed.</p></li>
<li><b>Law</b><p>Title, encumbrances, zoning, permits.</p></li>
<li><b>Technology and environment</b><p>Structure, energy performance, soil.</p></li>
<li><b>Market</b><p>Market rent, vacancy, projects under construction.</p></li>
</ol>
<p>The three valuation approaches (income, cost, comparison) are detailed in <a href="#/cfa2alt/realestate">Real Estate Investments</a>.</p>`],
      ['ry-index', 'Indexes', 'Indexes: appraisal, repeat sales, hedonic, listed', T`
<table class="t"><tr><th>Index</th><th>Method</th><th>Distortion</th></tr>
<tr><td>Appraisal-based</td><td>quarterly estimates</td><td>late, smoothed: too low volatility and correlation</td></tr>
<tr><td>Repeat sales</td><td>two prices of the same property</td><td>only what is sold; improvements hidden</td></tr>
<tr><td>Hedonic</td><td>regression of price on features</td><td>errors of the model</td></tr>
<tr><td>Listed (REIT)</td><td>stock exchange prices</td><td>noise of the stock market, leverage</td></tr></table>
<viz smooth>
<viz index>`],
      ['ry-prac', 'In practice', 'How is it done in practice? A foundation reconsiders its allocation', T`
<ol class="steps">
<li><b>Proposal</b><span class="who">optimiser</span><p>45% real estate. “Return 7%, volatility 3%, correlation with shares 0.1.”</p></li>
<li><b>Suspicion</b><span class="who">chief investment officer</span><p>Data come from an appraisal index.</p></li>
<li><b>Autocorrelation</b><span class="who">analyst</span><p>Quarterly returns follow the previous ones with 0.7: a sign of smoothing.</p></li>
<li><b>Unsmoothing with φ = 0.7</b><p>Volatility rises from 3% to 7%, since √(1.7/0.3) = 2.4. Correlation is 0.35.</p></li>
<li><b>New optimisation</b><p>14% real estate.</p></li>
<li><b>Choice of quadrants</b><p>8% private equity fund, 3% listed, 3% private debt.</p></li>
<li><b>Liquidity test</b><p>If shares fell by 40%, the illiquid share would rise to 17%: still acceptable.</p></li>
</ol>`],
    ],
    deals: {
      quad: { w: 740, h: 215, aria: 'Four ways to a building', nodes: { A: { x: 370, y: 105, label: 'Building', sub: 'rent and value', kind: 'mkt', w: 150 }, B: { x: 110, y: 50, label: 'Private equity', sub: 'owner', kind: 'me', w: 160 }, C: { x: 630, y: 50, label: 'Public equity', sub: 'REIT share', kind: 'me', w: 160 }, D: { x: 110, y: 160, label: 'Private debt', sub: 'mortgage loan', kind: 'bank', w: 160 }, E: { x: 630, y: 160, label: 'Public debt', sub: 'CMBS', kind: 'bank', w: 160 } }, edges: [{ from: 'A', to: 'B', label: 'remainder', color: 'c1' }, { from: 'A', to: 'C', label: 'dividend', color: 'c1' }, { from: 'A', to: 'D', label: 'interest', color: 'c4' }, { from: 'A', to: 'E', label: 'tranches', color: 'c4' }], caption: 'The same rent reaches four kinds of investors, with different priority and liquidity.' },
    },
    viz: { quad: vizQuad, wale: vizWale, stab: vizStab, loan: vizLoan, smooth: vizSmooth, index: vizIndex },
    qa: [
      ['What characteristics distinguish real estate from other assets?', 'Each property is unique, indivisible and of high value; it requires management, has high transaction costs, depreciates, depends on the availability of credit and is illiquid. As it is rarely sold, its value must be estimated, and that is why valuation combines individual analysis with market comparison.', ['heterogeneous', 'illiquid, high costs', 'estimated price']],
      ['How does the type of lease influence risk and inflation protection?', 'With a gross lease the owner bears operating costs, with a net lease the tenant does. Long leases give secure income but late adjustment; short ones follow the market quickly, in both directions. Indexing links rent to inflation. The weighted average lease term shows how long income is secured.', ['gross and net', 'long and short', 'indexing, WALE']],
      ['A client says real estate is ideal because it “hardly fluctuates and does not move with shares”. What do you answer?', 'Measured data are partly a product of the measurement. Appraisers start from previous values, so changes appear slowly; volatility and correlation are underestimated. After unsmoothing, volatility may be more than twice as high. Diversification benefits exist but are smaller, and illiquidity in a crisis is an additional risk. Adjusted data should be used in optimisation.', ['appraisal smoothing', 'unsmoothing', 'illiquidity']],
      ['How do repeat-sales and hedonic indexes work?', 'A repeat-sales index measures price change from properties sold at least twice, so quality is held constant if nothing has been rebuilt; few observations, and those sold may not be typical. A hedonic index regresses price on size, location, age and other features, so every sale can be used, but it depends on the correctness of the model.', ['same property twice', 'regression on features', 'biases']],
      ['Which limits determine the size of a loan?', 'Loan-to-value, debt service coverage and debt yield. The bank computes the largest loan by each and grants the smallest. At low interest rates usually LTV or debt yield is binding, at high rates coverage. Debt yield depends neither on the appraised value nor on the interest rate, thus it is hard to embellish.', ['LTV', 'DSCR', 'debt yield, the strictest counts']],
    ],
    probs: [
      ['Loan limits', 'NOI 4.2 million, value 70 million, rate 6.5% interest-only. LTV ≤ 60%, DSCR ≥ 1.4, debt yield ≥ 10.5%. Largest loan?', [
        ['LTV', T`$$0.60\cdot 70 = 42.0$$`],
        ['DSCR', T`$$\frac{4.2}{1.4\cdot 0.065} = 46.2$$`],
        ['Debt yield', T`$$4.2/0.105 = 40.0$$`],
        ['Result', T`$40.0$ million; debt yield is binding.`]]],
      ['Not yet let', 'Potential rent 5 million, expenses 1.5 million, stabilized occupancy 94%, cap rate 6.4%. Today 70%, the gap closes evenly in one and a half years, fit-out costs 2.2 million. Value without discounting?', [
        ['Stabilized', T`$$\frac{5\cdot 0.94 - 1.5}{0.064} = \frac{3.2}{0.064} = 50.0$$`],
        ['Rent lost', T`$$5\cdot 0.24\cdot 1.5/2 = 0.9$$`],
        ['Value', T`$$50.0 - 0.9 - 2.2 = 46.9$$`]]],
      ['Unsmoothing', 'Published quarterly returns: 2.0%; 2.6%; 1.1%. φ = 0.5. Real returns in quarters 2 and 3?', [
        ['Quarter 2', T`$$\frac{2.6 - 0.5\cdot 2.0}{0.5} = 3.2\%$$`],
        ['Quarter 3', T`$$\frac{1.1 - 0.5\cdot 2.6}{0.5} = -0.4\%$$ A loss hides behind the positive number.`]]],
      ['Turnover rent', 'Base rent 240,000 a year plus 6% of sales above the natural breakpoint. Sales 5.2 million. Rent?', [
        ['Breakpoint', T`$$240\,000/0.06 = 4\,000\,000$$`],
        ['Rent', T`$$240\,000 + 0.06\cdot 1\,200\,000 = 312\,000$$`]]],
      ['Under-rented building', 'Rent 2.0 million for another 3 years, market rent 2.5 million. Present rent capitalized at 6%, extra rent at 7%, discounted at 7%.', [
        ['Present rent', T`$$2.0/0.06 = 33.33$$`],
        ['Extra', T`$$\frac{0.5/0.07}{1.07^3} = \frac{7.143}{1.225} = 5.83$$`],
        ['Value', T`$$39.2\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Mirela Osei advises a university endowment. It is offered: (1) a stake in a private fund of residential buildings, (2) a senior tranche of a CMBS, (3) an office building with a WALE of 1.8 years, let on gross leases. NOI of the office building 5.0 million, value 80 million; the bank requires LTV of at most 65% and DSCR of at least 1.6, at an interest rate of 6.25% (interest-only). An appraisal-based index is given as the benchmark: published returns were 1.5% and 2.1% in the last two quarters; Mirela estimates φ = 0.6.</p>',
    mcq: [
      ['Offer (2) belongs to the quadrant:', ['public debt', 'private debt', 'public equity'], 0, 'A mortgage-backed security is debt, and it is traded in the capital market. Private debt would be a direct mortgage loan.'],
      ['Largest loan by LTV:', ['52 million', '50 million', '65 million'], 0, '0.65·80.'],
      ['Largest loan by DSCR:', ['50 million', '52 million', '80 million'], 0, '5/(1.6·0.0625).'],
      ['The bank will lend at most:', ['50 million', '52 million', '102 million'], 0, 'The smaller.'],
      ['The unsmoothed return of the last quarter:', ['3.0%', '2.1%', '0.6%'], 0, '(2.1 − 0.6·1.5)/0.4.'],
      ['The greatest risk of the office building:', ['leases expire soon', 'rent cannot be adjusted for long', 'costs are borne by the tenant'], 0, 'WALE 1.8 years.'],
      ['With gross leases rising energy prices are borne by:', ['the owner', 'the tenant', 'the bank'], 0, 'In a gross lease the tenant pays a fixed amount and the owner pays the running costs. In a net lease the tenant would bear them.'],
      ['Which adjusts to inflation fastest?', ['hotel', 'office with a ten-year lease', 'warehouse with a fixed rent'], 0, 'Hotels set their price anew every day. Fixed long-term rents only follow when the lease expires.'],
      ['The volatility of an appraisal-based index, compared with the true one, is:', ['lower', 'higher', 'the same'], 0, 'Appraisals combine new information with old values. This smoothing reduces the measured fluctuations.'],
      ['A repeat-sales index is distorted if:', ['buildings were extended between the two sales', 'the regression omits a feature', 'appraisers are cautious'], 0, 'The index assumes that the same building is sold twice. After an extension part of the price increase comes from the work, not from the market.'],
      ['Debt yield is:', ['NOI / loan', 'interest / loan', 'NOI / value'], 0, 'Debt yield shows what the lender would earn on its loan if it had to take over the property today. It depends neither on interest rate nor on appraised value.'],
      ['The cap rate formula with today’s NOI gives for a half-empty building:', ['too low a value', 'too high a value', 'the right value'], 0, 'Unless it stays empty.'],
    ],
    sum: {
      formulas: [['WALE', T`$\dfrac{\sum \text{rent}_i\cdot\text{term}_i}{\sum \text{rent}_i}$`, 'weighted by rent'], ['value before stabilization', 'stabilized value − lost rent − cost of letting', ''], ['largest loan', T`$\min\left(LTV\cdot V;\ \dfrac{NOI}{DSCR\cdot i};\ \dfrac{NOI}{\text{debt yield}}\right)$`, 'interest-only'], ['unsmoothing', T`$r_t = \dfrac{r^m_t - \varphi r^m_{t-1}}{1-\varphi}$`, ''], ['natural breakpoint', 'base rent / percentage', ''], ['repeat sales', T`$(P_2/P_1)^{1/n} - 1$`, '']],
      mistakes: [['Simple average for WALE.', 'Weighted by rent.'], ['Capitalizing NOI of a half-empty building.', 'Stabilize first.'], ['Low volatility of the index taken at face value.', 'Unsmooth.'], ['Calculating only LTV.', 'The strictest of three.']],
      terms: [['WALE', 'weighted average lease expiry'], ['triple-net', 'tenant pays tax, insurance, maintenance'], ['debt yield', 'NOI / loan'], ['mezzanine', 'between bank and equity'], ['smoothing', 'late, dampened returns'], ['hedonic', 'by features']],
      goals: [['Characteristics important for valuation', '<a href="#ry-theory">Part 0</a>, T1'], ['Drivers, role in a portfolio', '<a href="#ry-quad">Part 1</a>, T3'], ['Property types', '<a href="#ry-prop">Part 2</a>, T2, P4'], ['Due diligence, valuation', '<a href="#ry-dd">Part 3</a>, T5, P1–P2, P5'], ['Indexes', '<a href="#ry-index">Part 4</a>, T3–T4, P3']],
      note: 'New reading in the 2027 list. The 2026 version: <a href="#/cfa2alt/realestate">Real Estate Investments</a>. Next: <a href="#/cfa2alt/relisted">Listed Real Estate Securities</a>.',
    },
    defs: { r: ['Real return', 'The index is the period.'], m: ['Published return', 'Based on appraisals.'], p: ['Degree of smoothing', 'How strongly the appraiser holds on to the previous value, between 0 and 1.'], N: ['Net operating income', ''], L: ['Loan', ''], V: ['Value of the property', ''], a: ['Capitalization rates', 'R₁ for secure rent, R₂ for the uncertain extra rent.'], i: ['Interest rate of the loan', ''], s: ['Volatility of the real return', ''], n: ['Years', ''] },
    symbols: [['r^m_t', 'm'], ['r^m_{t-1}', 'm'], ['r_t', 'r'], [T`\varphi`, 'p'], ['NOI', 'N'], ['L', 'L'], ['V', 'V'], ['R_1', 'a'], ['R_2', 'a'], ['i', 'i'], [T`\sigma`, 's'], ['n', 'n']],
    terms: [['CMBS', 'Commercial mortgage-backed security.'], ['RMBS', 'Residential mortgage-backed security.'], ['tranche', 'Slice of a security with its own seniority.'], ['cap rate', 'NOI of the next year divided by value.'], ['DSCR', 'Debt service coverage: NOI divided by debt service.'], ['LTV', 'Loan divided by value.'], ['anchor tenant', 'Large shop which attracts visitors.'], ['encumbrances', 'Rights of others registered on the property.'], ['autocorrelation', 'Correlation of a series with its own past.'], ['joint venture', 'Common enterprise of two or more partners.']],
  });
})();
