/* CAIA Level II · Institutional Investors · Sovereign Wealth Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s0 = sp(n0);
  const par = x => (x < 0 ? `(${F(x, 0)})` : F(x, 0));

  function vizRes(root) {
    const f = frame(root, 'Where do the reserves come from?', 'Yearly figures in billions.');
    const g = slider(f.ctr, { label: 'Trade in goods and services', min: -100, max: 100, step: 5, value: 45, format: s0 }, upd);
    const i = slider(f.ctr, { label: 'Investment income, transfers', min: -50, max: 50, step: 5, value: -10, format: s0 }, upd);
    const k = slider(f.ctr, { label: 'Capital account (net inflow)', min: -100, max: 100, step: 5, value: -15, format: s0 }, upd);
    const r = slider(f.ctr, { label: 'Reserves at the start', min: 0, max: 300, step: 10, value: 80, format: n0 }, upd);
    function upd() {
      const ca = g.value + i.value, d = ca + k.value, z = 50, q = 0.23;
      f.plot.innerHTML = bars([['Current account', ca, C1], ['Capital account', k.value, C4], ['Change of reserves', d, C3]].map(([l, v, c]) => ({ label: l, off: v < 0 ? Math.max(0, z + v * q) : z, w: Math.min(50, Math.abs(v) * q), color: c, text: s0(v) })));
      f.out.innerHTML = `<span>Reserves: <b>${n0(r.value)} → ${n0(r.value + d)}</b></span>${d < 0 ? `<span>At this rate they last: <b>${n1(r.value / -d)} years</b></span>` : ''}`;
      explain(f.calc, [
        ['Current account:', T`${par(g.value)} + ${par(i.value)} = ${F(ca, 0)}`],
        ['Change of reserves:', T`${par(ca)} + ${par(k.value)} = ${F(d, 0)}`],
        ['With a freely floating currency the exchange rate would bring the sum close to zero. Reserves accumulate where the central bank holds the rate, and disappear where it defends one that is too high (Thailand, 1997).', null],
      ]);
    }
    upd();
  }

  const vizType = root => caseLab(root, 'Which of the four types is it?', '', [
    ['It receives all oil revenue above 60 a barrel, and pays into the budget below that.', 0, '', 'Stabilisation: countercyclical, short, liquid.'],
    ['It pays 3% of its value into the budget each year; 70% of it is in foreign shares.', 1, '', 'Savings: depletable oil becomes a lasting portfolio.'],
    ['It was set up so that by 2045 there is money for the pensions of an ageing population.', 2, '', 'Pension reserve: the liability is known in advance.'],
    ['Part of the currency reserves is invested in shares and property, as government bonds pay too little.', 2, '', 'Reserve investment: reduces the opportunity cost of reserves.'],
    ['It buys stakes in a domestic airline, a port and technology start-ups.', 3, '', 'Development: transforms the economy.'],
    ['Its portfolio: 90% short government bonds of three countries.', 0, '', 'Typical of a stabilisation fund.'],
  ], ['Stabilisation fund', 'Savings fund', 'Pension reserve / reserve investment', 'Development fund']);

  function vizStab(root) {
    const f = frame(root, 'Smoothing the budget', 'Oil revenue = price; the budget may spend the average price of the last years (rule); the difference goes into or out of the fund.');
    const v = slider(f.ctr, { label: 'Volatility of the oil price', min: 0.05, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Averaging period (years)', min: 1, max: 15, step: 1, value: 7, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Fund at the start', min: 0, max: 200, step: 10, value: 80, format: n0 }, upd);
    let seed = 5; button(f, 'New price path', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), p = [70]; for (let t = 1; t < 45; t++) p.push(Math.min(200, Math.max(12, p[t - 1] * Math.exp(0.25 * Math.log(70 / p[t - 1]) + v.value * normal(R)))));
      let W = s.value, dry = 0; const A = [], B = [], Q = []; for (let t = 15; t < 45; t++) { const a = mean(p.slice(t - m.value + 1, t + 1)); W = W * 1.01 + p[t] - a; let sp = a; if (W < 0) { sp += W; W = 0; dry++; } A.push([t - 14, p[t]]); B.push([t - 14, sp]); Q.push([t - 14, W]); }
      const all = A.concat(B, Q).map(d => d[1]), ch = X => sdev(X.slice(1).map((d, i) => Math.log(d[1] / X[i][1])));
      draw(f.plot, { height: 220, x: { domain: [1, 30], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...all) * 1.08], label: '', format: n0 }, legend: [{ label: 'oil revenue', color: C2 }, { label: 'spent by the budget', color: C1 }, { label: 'size of the fund', color: C3 }], series: [{ type: 'line', data: A, color: C2, width: 2 }, { type: 'line', data: B, color: C1, width: 3 }, { type: 'line', data: Q, color: C3, width: 2.4 }] });
      f.out.innerHTML = `<span>Yearly fluctuation: revenue <b>${p0(ch(A))}</b>, budget <b>${p0(ch(B))}</b></span><span>Years in which the fund ran dry: <b>${dry}</b></span>`;
      explain(f.calc, [
        ['Each year:', T`\text{fund}_t = 1.01\cdot\text{fund}_{t-1} + \text{revenue} - \text{average}`],
        ['A longer average gives a smoother budget and needs a larger fund. If it is empty, the budget must be cut at the worst time: so the size of the reserve is a question of the volatility and length of price cycles.', null],
      ]);
    }
    upd();
  }

  function vizTier(root) {
    const f = frame(root, 'How much is enough, and what does more of it cost?', 'Reserves of 400 billion. Need: imports plus short-term foreign debt; the rest may seek return.');
    const m = slider(f.ctr, { label: 'Months of imports to cover', min: 0, max: 18, step: 1, value: 6, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Monthly imports', min: 2, max: 30, step: 1, value: 14, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Short-term foreign debt', min: 0, max: 200, step: 10, value: 70, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Extra return of a balanced portfolio', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const need = m.value * i.value + d.value, x = Math.max(0, 400 - need);
      f.plot.innerHTML = bars([{ label: 'Imports', off: 0, w: Math.min(100, m.value * i.value / 6), color: C1, text: n0(m.value * i.value) }, { label: 'Short-term debt', off: Math.min(100, m.value * i.value / 6), w: Math.min(100 - Math.min(100, m.value * i.value / 6), d.value / 6), color: C4, text: n0(d.value) }, { label: 'Reserves', off: 0, w: 400 / 6, color: MUTED, text: '400' }, { label: 'Excess', off: Math.min(400, need) / 6, w: x / 6, color: C3, text: n0(x) }]);
      f.out.innerHTML = need > 400 ? `<span>Not adequate: <b>${n0(need - 400)}</b> missing</span>` : `<span>May go to a savings or reserve investment fund: <b>${n0(x)}</b></span><span>Forgone if left in bills: <b>${n1(x * e.value)} billion a year</b></span>`;
      explain(f.calc, [
        ['Need:', T`${m.value}\cdot ${i.value} + ${d.value} = ${F(need, 0)}`],
        ['Opportunity cost:', T`${F(x, 0)}\cdot ${P(e.value, 2)} = ${F(x * e.value, 1)}`],
        ['First safety, then return: only after an adequate reserve has been built up does risk make sense.', null],
      ]);
    }
    upd();
  }

  function vizDep(root) {
    const f = frame(root, 'Oil in the ground, wealth in the fund', 'Oil lasts for 25 years with revenue of 100 a year (real terms).');
    const s = slider(f.ctr, { label: 'Share of oil revenue saved', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Real return', min: 0, max: 0.07, step: 0.005, value: 0.035, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Yearly payout of the fund', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      let W = 0; const B = [], Q = []; for (let t = 1; t <= 80; t++) { const oil = t <= 25 ? 100 : 0, pay = W * w.value; B.push([t, oil * (1 - s.value) + pay]); W = (W - pay + oil * s.value) * (1 + r.value); Q.push([t, W / 20]); }
      const hi = Math.max(105, ...B.map(d => d[1]), ...Q.map(d => d[1])) * 1.05;
      draw(f.plot, { height: 210, x: { domain: [1, 80], label: 'Year', format: n0 }, y: { domain: [0, hi], label: '', format: n0 }, legend: [{ label: 'available for the budget', color: C1 }, { label: 'fund / 20', color: C3 }], series: [{ type: 'vline', value: 25, color: MUTED, dash: true }, { type: 'line', data: B, color: C1, width: 3 }, { type: 'line', data: Q, color: C3, width: 2.4 }] });
      f.out.innerHTML = `<span>Budget in year 25: <b>${n0(B[24][1])}</b></span><span>Year 26: <b>${n0(B[25][1])}</b></span><span>Year 80: <b>${n0(B[79][1])}</b></span>`;
      explain(f.calc, [
        ['Fund at the end of extraction:', T`${F(Q[24][1] * 20, 0)}`],
        ['Its payout in the first year without oil:', T`${P(w.value, 1)}\cdot ${F(Q[24][1] * 20, 0)} = ${F(B[25][1], 0)}`],
        [w.value <= r.value ? 'The payout does not exceed the real return: the income lasts for ever, and the grandchildren share in the oil.' : 'The payout exceeds the real return: the fund melts away, and today’s generation consumes the grandchildren’s share.', null],
      ]);
    }
    upd();
  }

  function vizDutch(root) {
    const f = frame(root, 'Dutch disease', 'A resource boom brings foreign currency into the country. Stylised: each 1% of GDP converted strengthens the real exchange rate by 2%.');
    const b = slider(f.ctr, { label: 'Resource revenue (% of GDP)', min: 0, max: 30, step: 1, value: 12, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Share kept abroad by the fund', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Price elasticity of industrial exports', min: 0.2, max: 3, step: 0.1, value: 1.2, format: n1 }, upd);
    function upd() {
      const q = (x, y) => 0.02 * x * (1 - y), ex = y => 20 * (1 - Math.min(0.95, e.value * q(b.value, y))), X = linspace(0, 1, 50), a = q(b.value, s.value), k = ex(s.value);
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Share of revenue kept abroad', format: p0 }, y: { domain: [0, 21], label: 'Industrial exports (% of GDP)', format: n0 }, series: [{ type: 'hline', value: 20, color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, ex(x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, k]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Real appreciation: <b>${h0(a)}</b></span><span>Industrial exports: <b>20 → ${n1(k)}</b></span>`;
      explain(f.calc, [
        ['Appreciation:', T`2\%\cdot ${b.value}\cdot(1 - ${F(s.value, 2)}) = ${P(a, 1)}`],
        ['Loss of exports:', T`20\cdot ${F(e.value, 1)}\cdot ${P(a, 1)} = ${F(20 - k, 1)}`],
        ['When the boom is over, factories and knowledge do not return by themselves. If the revenue is invested abroad, no local currency is bought, so there is no appreciation either: this is why many funds may not buy domestic assets.', null],
      ]);
    }
    upd();
  }

  const vizGov = root => caseLab(root, 'Good governance or a warning sign?', '', [
    ['The fund publishes audited annual reports, all its holdings and its managers’ pay.', 0, '', 'Transparency: several points of the Linaburg–Maduell index.'],
    ['The finance minister phones the fund to have it buy shares of a bank in trouble.', 1, '', 'Political interference; domestic, badly motivated investment.'],
    ['It votes at general meetings according to published principles.', 0, '', 'Exercise of ownership rights consistently with its policy (Santiago).'],
    ['It takes over a foreign telecom operator without disclosing who owns it.', 1, '', 'Raises suspicion of strategic aims: the host country may block it.'],
    ['The board appoints experts for fixed terms; the owner sets only the limits of risk.', 0, '', 'Separation of owner, supervisor and manager.'],
    ['Its goal is “the highest risk-adjusted return and support for the governing party’s regions”.', 1, '', 'Second goal other than return, without separation.'],
  ], ['Good governance', 'Warning sign']);

  KT.chapter({
    id: 'caia2in/swf', level: 'C2',
    kicker: 'CAIA Level II · Institutional Investors',
    title: 'Sovereign Wealth Funds',
    lead: 'What should a country do that suddenly becomes rich, for instance because oil is found in its waters? If it spends the money, it ruins its industry and leaves nothing for its grandchildren. If it saves it, it becomes one of the largest investors in the world, whom not everyone is glad to see buying.',
    tex: T`\Delta\text{reserves} = \htmlClass{c-beta}{\text{current account}} + \htmlClass{c-prem}{\text{capital account}}`,
    legend: [['c-beta', 'goods, services, income'], ['c-prem', 'investment flows']],
    story: [
      ['sw-src', '<path d="M30 56 L44 18 L58 56 M36 40 H52" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 18 Q60 2 76 18" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="94" cy="44" r="13" fill="var(--hero-accent)"/>', 'Sources of wealth', 'Exports and reserves'],
      ['sw-type', '<rect x="16" y="8" width="38" height="22" fill="currentColor"/><rect x="66" y="8" width="38" height="22" fill="var(--hero-accent)"/><rect x="16" y="36" width="38" height="22" fill="var(--hero-accent)" opacity=".6"/><rect x="66" y="36" width="38" height="22" fill="currentColor" opacity=".5"/>', 'Four types', 'Goal decides portfolio'],
      ['sw-dutch', '<path d="M10 52 L40 40 L60 18 L110 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 14 L50 20 L74 42 L110 54" fill="none" stroke="currentColor" stroke-width="4"/>', 'Dutch disease', 'And sterilisation'],
      ['sw-gov', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M48 32 L57 42 L76 20" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Governance', 'Transparency, three models'],
    ],
    secs: [
      ['sw-theory', 'Theory', 'Theory: the savings of a nation', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Sovereign wealth fund (SWF)</b><p>State-owned investment fund, mostly with foreign assets, separate from everyday budget and pensions.</p></div>
<div><b>Current account</b><p>Goods, services, investment income, transfers with abroad.</p></div>
<div><b>Capital account</b><p>Investment flows (in newer statistics: financial account).</p></div>
<div><b>Currency reserves</b><p>Foreign assets of the central bank.</p></div>
<div><b>Depletion</b><p>Using up a natural resource.</p></div>
<div><b>Dutch disease</b><p>Resource revenue drives the currency up and harms other industries.</p></div>
<div><b>Sterilisation</b><p>Central bank action offsetting the effect of inflows on money and prices.</p></div>
<div><b>Countercyclical</b><p>Saves in good times, spends in bad.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first modern sovereign fund lives on bird droppings: in 1956 the British administration of the Gilbert Islands levied a tax on phosphate from guano. The phosphate ran out in 1979; the fund of Kiribati, as the country is called today, was at times worth many times the yearly output of the islands. Three years earlier, in 1953, Kuwait had founded a board for investing its oil revenue, the predecessor of today’s authority. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: one asset is converted into another</h3>
<p>Whoever sells oil does not earn income but exchanges one asset for another: wealth in the ground for money. If it is consumed, the nation becomes poorer. A fund turns a depletable, volatile, concentrated asset into a lasting, diversified one. For this reason it is sensible for an oil country to hold <i>no</i> oil shares: it already has plenty of oil risk.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The surplus is temporary.</b> If it lasted for ever, there would be no need to save.</p>
<p><b>2. The state is patient.</b> Elections are held every four years, the fund thinks in decades: rules must bind.</p>
<p><b>3. Reserves are adequate first.</b> Risk may be taken only beyond the safety stock.</p>
<p><b>4. Investment is guided by return.</b> Where politics decides, theories of portfolio say little.</p>
</div>`],
      ['sw-src', 'Sources', 'Where does the wealth come from?', T`
<viz res>
<p><b>Two sources:</b> natural resources (Norway, the Gulf states, Chile), where state revenue is directly tied to prices; and lasting <b>export surpluses</b> with managed exchange rates (China, Singapore, Hong Kong), where the central bank buys foreign currency.</p>
<p>A currency tends to appreciate if the country has lower inflation, higher real rates, policies that attract capital, slower income growth than its partners (fewer imports), and competitive export industries.</p>
<h3>Three worries of a commodity exporter</h3>
<ol><li><b>Volatility</b> of revenue: the budget cannot jump with the oil price.</li><li><b>Depletion:</b> what will happen when it is gone?</li><li><b>One-sidedness:</b> the entire economy depends on one product.</li></ol>
<viz dep>`],
      ['sw-type', 'Four types', 'Four types of fund', T`
<viz type>
<table class="t"><tr><th>Type</th><th>Goal</th><th>Horizon</th><th>Typical portfolio</th></tr>
<tr><td><b>Stabilisation</b></td><td>smooth budget and exchange rate</td><td>short</td><td>cash, government bonds</td></tr>
<tr><td><b>Savings</b></td><td>wealth for later generations</td><td>very long</td><td>global shares, property, alternatives</td></tr>
<tr><td><b>Reserve</b> (pension reserve, reserve investment)</td><td>future pensions; lower opportunity cost of reserves</td><td>long</td><td>highest share of equity and alternatives</td></tr>
<tr><td><b>Development</b></td><td>new industries, infrastructure, jobs</td><td>long</td><td>concentrated domestic stakes, like private equity</td></tr></table>
<viz stab>
<viz tier>
<p>Many countries have several funds, as each goal needs a different portfolio. A stabilisation fund that buys illiquid assets will fail when it is needed; a savings fund sitting in bills gives the nation’s money away.</p>`],
      ['sw-dutch', 'Dutch disease', 'Dutch disease and sterilisation', T`
<p>The name comes from the 1960s: after gas had been discovered at Groningen, the guilder strengthened, and Dutch industry lost its markets.</p>
<deal chain>
<viz dutch>
<h3>Two occasions for sterilisation</h3>
<ol><li>The central bank <b>intervenes</b> against appreciation: it buys foreign currency for newly created local money. To avoid inflation, it withdraws this money by selling bonds (or raising reserve requirements).</li>
<li>Foreign currency comes in as <b>resource revenue</b>: if the state converts it and spends it at home, the money supply rises. If it leaves it abroad in a fund, there is nothing to sterilise.</li></ol>
<p>Sterilisation has a cost: the central bank pays interest at home that is usually higher than what it earns on foreign government bonds.</p>`],
      ['sw-gov', 'Governance', 'Governance and three examples', T`
<viz gov>
<table class="t"><tr><th>Linaburg–Maduell index (10 points)</th><th>Santiago principles (2008)</th></tr>
<tr><td>history, reason, owner; audited reports; holdings; value, return, pay; ethical guidelines; strategy; subsidiaries; external managers; website; address. At least 8 is recommended.</td><td>24 voluntary principles: legal framework, separation of owner and manager, goal of financial return only (exceptions disclosed), risk management, no use of privileged information, voting policy</td></tr></table>
<table class="t"><tr><th></th><th>Norway: Government Pension Fund Global</th><th>China: CIC and SAFE</th><th>Singapore: GIC and Temasek</th></tr>
<tr><td>Source</td><td>oil and gas</td><td>currency reserves from exports</td><td>reserves and state companies</td></tr>
<tr><td>Type</td><td>savings (named pension fund, without liabilities)</td><td>reserve investment; partly holding of state banks</td><td>GIC: reserve; Temasek: development, holding</td></tr>
<tr><td>Style</td><td>index-like, listed, very cheap; exclusions by ethics council</td><td>more concentrated, external managers, private equity</td><td>GIC: diversified, active; Temasek: large direct stakes</td></tr></table>
<p>The <b>Norway model</b> is the counterpart of the <a href="#/caia2in/endowment">endowment model</a>: at that size alpha is hardly available, but costs of a few hundredths of a percent and rebalancing are. The spending rule: at first 4%, since 2017 3% of the value, the expected real return.</p>
<p><b>Effect on companies:</b> on announcement prices tend to rise; long-term evidence is mixed. Most funds avoid appearing as controlling owners. Host countries examine purchases for reasons of national security: see <a href="#/caia2reg/geopolitics">Geopolitics</a>.</p>`],
      ['sw-prac', 'In practice', 'How is it done in practice? A small country finds gas', T`
<ol class="steps">
<li><b>Discovery</b><span class="who">government</span><p>Expected revenue 1.4 billion a year for 22 years; GDP 9 billion.</p></li>
<li><b>Law before money</b><p>Two years before the first gas: every cent goes into the fund, transfers only under a rule. Later it would be impossible to pass.</p></li>
<li><b>Fund 1: stabilisation</b><p>Target 1.8 billion (18 months of gas revenue at half price), in dollar and euro bills.</p></li>
<li><b>Fund 2: savings</b><p>What exceeds this: 60% shares, 30% bonds, 10% property, all abroad.</p></li>
<li><b>Budget rule</b><p>Seven-year average price for planning, plus 3% of the savings fund.</p></li>
<li><b>Managers</b><p>Central bank as operator; index mandates by tender; cost 0.12%.</p></li>
<li><b>Pressure</b><p>Election year: 400 million wanted for a stadium. The rule requires a two-thirds majority, and it fails by five votes.</p></li>
<li><b>Year ten</b><p>Gas price −55%: the budget shrinks by 4% only; the fund pays out 610 million.</p></li>
</ol>`],
    ],
    deals: {
      chain: { w: 740, h: 270, aria: 'The mechanism of Dutch disease', nodes: { G: { x: 95, y: 65, label: 'Gas revenue', sub: 'in foreign currency', kind: 'mkt', w: 140 }, X: { x: 370, y: 65, label: 'Exchange rate', sub: 'appreciates', kind: 'bank', w: 140 }, I: { x: 645, y: 65, label: 'Other exports', sub: 'too expensive', kind: 'me', w: 140 }, F: { x: 95, y: 200, label: 'Sovereign fund', sub: 'invests abroad', kind: 'bank', w: 140 }, W: { x: 370, y: 200, label: 'Wages, services', sub: 'rise', kind: 'mkt', w: 140 } }, edges: [{ from: 'G', to: 'X', label: 'converted', color: 'c2' }, { from: 'X', to: 'I', label: 'lost sales', color: 'c2' }, { from: 'G', to: 'F', label: 'kept abroad', color: 'c3' }, { from: 'X', to: 'W', label: 'spent at home', color: 'c2' }, { from: 'W', to: 'I', label: 'costs', color: 'c2' }], caption: 'The path through the fund avoids the chain above: what is not converted does not drive up the currency.' },
    },
    viz: { res: vizRes, type: vizType, stab: vizStab, tier: vizTier, dep: vizDep, dutch: vizDutch, gov: vizGov },
    qa: [
      ['Name the four types of sovereign wealth fund, with goal and typical portfolio.', 'Stabilisation funds smooth budget and currency, holding cash and short bonds. Savings funds convert depletable wealth into a lasting global portfolio with much equity. Reserve funds (pension reserve, reserve investment) prepare for later pensions or lower the opportunity cost of reserves, with equity and alternatives. Development funds hold concentrated stakes that change the domestic economy.', ['stabilisation', 'savings', 'reserve', 'development']],
      ['Explain Dutch disease and how a fund helps against it.', 'Large resource revenue is converted into local currency, which appreciates, while spending raises wages and prices. Other exporters lose their competitiveness, and industry shrinks; when the resource is exhausted, it does not return by itself. A fund that keeps the money abroad prevents conversion, and releases it gradually by a rule.', ['appreciation', 'industry shrinks', 'money stays abroad']],
      ['What is sterilisation, and what does it cost?', 'The central bank offsets the effect of buying foreign currency on the money supply, typically by selling domestic bonds. The cost is the difference between the interest paid at home and earned on foreign reserves, as well as the risk of exchange rate losses.', ['offsets money creation', 'bond sales', 'interest difference']],
      ['Compare the Norway model with the endowment model.', 'Norway: size, almost only listed assets, index-like management, very low costs, rebalancing, transparency, ethical exclusions. Endowment: large share of illiquid alternatives, external managers, alpha and illiquidity premium. The first can be scaled and copied; the second depends on access and skill.', ['listed, cheap, transparent', 'illiquid, alpha', 'scale']],
      ['Why is good governance especially important for sovereign funds?', 'Large sums are managed on behalf of citizens who cannot withdraw them; politicians may be tempted to use them for their own purposes or for corruption; and host countries suspect political motives. Independence, clear rules, separated roles and publication reduce these risks, and make access to foreign markets easier.', ['political temptation', 'suspicion abroad', 'independence, transparency']],
    ],
    probs: [
      ['Reserves (2 points)', 'A country’s reserves fell by 35 billion, with a current account of −60 billion. Capital account?', [
        ['Rearranged', T`$$-35 - (-60) = +25\ \text{billion}$$`],
        ['Meaning', 'Capital flowed in, but did not cover the deficit in full.']]],
      ['Two tiers (3 points)', 'Reserves 260. Monthly imports 11, seven months to be covered; short-term debt 45. Excess? Opportunity cost at 3.2% extra return?', [
        ['Need', T`$$7\cdot 11 + 45 = 122$$`],
        ['Excess', T`$$260 - 122 = 138$$`],
        ['Cost', T`$$138\cdot 3.2\% = 4.4\ \text{a year}$$`]]],
      ['Lasting income (4 points)', 'Revenue of 20 a year for 15 years, all of it saved at the end of each year; real return 4%. Size of the fund at the end? Lasting yearly income at a 4% payout? How many years would the fund last if 40 a year were taken out? (ln(40/(40 − 0.04·400.5)) = 0.512)', [
        ['Fund', T`$$20\cdot\frac{1.04^{15} - 1}{0.04} = 400.5$$`],
        ['Lasting', T`$$4\%\cdot 400.5 = 16.0$$`],
        ['At 40 a year', T`$$\frac{0.512}{\ln 1.04} = 13.0\ \text{years}$$`]]],
      ['Choice of type (3 points)', 'A copper country’s budget depends 45% on copper; reserves cover two months of imports; copper lasts another 80 years. Which fund should it set up first? Recommend a portfolio.', [
        ['First', 'Stabilisation fund: volatility is the most pressing problem, and reserves are not adequate.'],
        ['Portfolio', 'Short foreign government bonds, no commodity shares, no domestic assets.'],
        ['Later', 'When it is full, a savings or development fund.']]],
      ['Evaluate (3 points)', 'A development fund invests 40% in companies the president’s relatives own; no reports are published. Which principles are violated, and what are the consequences?', [
        ['Principles', 'Independence, goal of return, audited reports, publication of holdings.'],
        ['Consequences', 'Bad investments, corruption, distrust of partners, blocked purchases abroad.'],
        ['Remedy', 'Independent board, external co-investors, audit, publication.']]],
    ],
    vignette: '<p><b>Case.</b> The island republic of Tesmar has been exporting gas for four years: revenue amounts to 18% of GDP. The Tesmar dollar has strengthened by 25% in real terms, and two of the four shipyards have closed. Currency reserves: 30 billion; imports 3 billion a month; short-term foreign debt 6 billion. The gas will last 20 years.</p><p>Minister Aldous Prynne proposes a single fund, which would buy domestic companies in need of help and hold shares of gas producers “since we know this sector”. Central banker Iseult Marrin would like to set up two funds, keep all assets abroad and use a budget rule.</p>',
    mcq: [
      ['What happens to the shipyards is called:', ['Dutch disease', 'sterilisation', 'capital flight', 'denominator effect'], 0, 'Gas money makes the currency strong, and other exporters become too expensive. Exactly this happened in the Netherlands in the 1960s.'],
      ['Reserves necessary with six months of imports plus short-term debt:', ['24 billion', '18 billion', '30 billion', '36 billion'], 0, '6 · 3 + 6.'],
      ['The excess is:', ['6 billion', '12 billion', '0', '24 billion'], 0, 'Reserves should cover import and debt needs, together 24 billion here. 30 − 24 = 6 billion may be invested for longer.'],
      ['The weakness of holding gas producers’ shares:', ['it increases the risk the country already has', 'they pay no dividends', 'they are not liquid', 'it is prohibited by the Santiago principles'], 0, 'If the gas price falls, state revenue and fund lose at the same time. A fund should offset the risk.'],
      ['Marrin’s first fund would most probably be:', ['a stabilisation fund with short bonds', 'a development fund', 'a pension reserve', 'a private equity fund'], 0, 'It is meant to help the budget when the price falls. For this money must be safe and quickly available.'],
      ['The second:', ['a savings fund with global shares', 'a money market fund', 'a fund for domestic companies', 'a fund for gold only'], 0, 'It turns gas into wealth for the time after. With a horizon of decades, shares can be held.'],
      ['Keeping assets abroad helps, because:', ['local currency is not bought', 'foreign returns are always higher', 'no reports are needed', 'imports become more expensive'], 0, 'Otherwise the gas money would be exchanged into Tesmar dollars and would push the currency up further.'],
      ['Prynne’s idea mainly endangers:', ['independence from politics', 'liquidity of the bond market', 'the price of gas', 'the duration of liabilities'], 0, 'Helping domestic companies is a political decision. Whoever has good connections gets money, not whoever earns it.'],
      ['If reserves rise by 8 billion with a capital account of −5 billion, the current account is:', ['+13 billion', '+3 billion', '−13 billion', '−3 billion'], 0, '8 − (−5).'],
      ['For the income to last for ever after gas is exhausted, the payout may be at most:', ['the expected real return', 'the nominal return', 'the growth of GDP', 'the interest on short bonds plus inflation'], 0, 'Then purchasing power is preserved. Spending the nominal return would let inflation eat up the fund.'],
      ['The Linaburg–Maduell index measures:', ['transparency', 'return', 'risk', 'size'], 0, 'It gives points for published reports, holdings, structure and objectives. Good performance is not rated.'],
      ['The Norway model is characterised by:', ['listed assets, low costs, publicity', 'high private equity share', 'domestic industrial policy', 'secret holdings'], 0, 'It mainly holds listed shares and bonds, publishes every holding and costs only a few hundredths of a percent.'],
    ],
    sum: {
      formulas: [['reserves', T`$\Delta$ reserves = current + capital account`, ''], ['adequate reserve', 'months · imports + short-term debt', ''], ['lasting payout', 'at most the real return', ''], ['cost of sterilisation', 'domestic rate − foreign rate', 'on the amount']],
      mistakes: [['Resource revenue is income.', 'It is exchange of an asset.'], ['One fund for every goal.', 'Goals need different portfolios.'], ['Investing at home helps in a boom.', 'It aggravates overheating and the appreciation.'], ['The Norwegian fund has pension liabilities.', 'Only its name suggests it.']],
      terms: [['Santiago principles', 'voluntary code of sovereign funds'], ['GAPP', 'generally accepted principles and practices'], ['reserve adequacy', 'safety stock of foreign currency'], ['windfall', 'unexpected one-off revenue'], ['peg', 'fixed exchange rate'], ['CFIUS', 'American committee screening foreign purchases']],
      goals: [['Sources of wealth', '<a href="#sw-src">Part 1</a>, P1, P3'], ['Four types', '<a href="#sw-type">Part 2</a>, T1, P2, P4'], ['Dutch disease', '<a href="#sw-dutch">Part 3</a>, T2–T3'], ['Governance', '<a href="#sw-gov">Part 4</a>, T4–T5, P5']],
      note: 'See also: <a href="#/cfa3pc/swf">Sovereign Wealth Funds (CFA)</a>. Previous: <a href="#/caia2in/pension">Pension Fund Portfolio Management</a>. Next: <a href="#/caia2in/family">The Family Office Model</a>.',
    },
    terms: [['guilder', 'Dutch currency before the euro.'], ['appreciation', 'Strengthening of a currency.'], ['opportunity cost', 'Return forgone by not choosing the better alternative.'], ['guano', 'Bird droppings, formerly a sought-after fertiliser.'], ['reserve requirements', 'Share of deposits banks must keep at the central bank.'], ['tender', 'Public competition for a contract.']],
  });
})();
