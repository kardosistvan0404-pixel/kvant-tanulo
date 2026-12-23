/* CFA Level I · Alternative Investments · Reading 79: Real Estate and Infrastructure
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, root: solve } = KT.tools;

  function vizProp(root) {
    const f = frame(root, 'Owner and lender of the same office building', 'Value of the building: 100. Rent after costs goes first to interest, the rest is the owner’s.');
    const l = slider(f.ctr, { label: 'Mortgage', min: 0, max: 80, step: 5, value: 60, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Net rent per year', min: 2, max: 10, step: 0.25, value: 6, format: n2 }, upd);
    const i = slider(f.ctr, { label: 'Mortgage interest', min: 0.01, max: 0.09, step: 0.0025, value: 0.04, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Change in the price of the building', min: -0.5, max: 0.4, step: 0.01, value: 0.03, format: p0 }, upd);
    function upd() {
      const eq = 100 - l.value, R = x => (n.value - l.value * i.value + Math.max(-eq, 100 * x)) / eq, U = x => n.value / 100 + x, D = x => l.value ? (100 * (1 + x) >= l.value ? i.value : i.value + (100 * (1 + x) - l.value) / l.value) : null, X = linspace(-0.5, 0.4, 181), hi = Math.max(R(0.4), 0.6);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-0.5, 0.4], label: 'Change in the price of the building', format: p0 }, y: { domain: [-1.1, hi * 1.08], label: 'Yearly return', format: p0 }, legend: [{ label: 'owner', color: C1 }, { label: 'without a loan', color: MUTED }, ...(l.value ? [{ label: 'lender', color: C4 }] : [])], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, U(x)]), color: MUTED, width: 2, dash: '5 4' }, ...(l.value ? [{ type: 'line', data: X.map(x => [x, D(x)]), color: C4, width: 3 }] : []), { type: 'line', data: X.map(x => [x, R(x)]), color: C1, width: 3 }, { type: 'points', data: [[g.value, R(g.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Own money: <b>${n0(eq)}</b></span><span>Return of the owner: <b>${p1(R(g.value))}</b></span><span>Without a loan: <b>${p1(U(g.value))}</b></span>`;
      explain(f.calc, [
        ['Rent after interest:', T`${F(n.value)} - ${P(i.value, 2)}\cdot ${l.value} = ${F(n.value - l.value * i.value)}`],
        ['Change in value (the owner cannot lose more than their own money, if the loan is secured only by the building):', T`100\cdot ${PP(g.value, 0)} = ${F(100 * g.value, 0)}`],
        ['Return on own money:', T`\frac{${F(n.value - l.value * i.value)} + ${PP(Math.max(-eq, 100 * g.value) / 100, 0).replace('\\%', '')}}{${eq}} = ${P(R(g.value), 1)}`],
        ['The lender always gets the interest until the value falls below the loan. This is why debt is safer, but it has no share in the rise.', null],
      ]);
    }
    upd();
  }

  function vizGreen(root) {
    const f = frame(root, 'Greenfield or brownfield?', 'Two toll roads. The new one has to be built first, the existing one already brings income. Cash flows per 100 invested, over 25 years.');
    const d = slider(f.ctr, { label: 'Traffic of the new road compared with the plan', min: 0.4, max: 1.4, step: 0.05, value: 1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost overrun of construction', min: 0, max: 0.6, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const G = [], B = [], N = 25; for (let t = 0; t <= N; t++) { G.push(t < 4 ? -25 * (1 + c.value) : Math.min(10, 4 + 1.5 * (t - 4)) * 2.0 * d.value * (1.02 ** (t - 4))); B.push(t === 0 ? -100 : 7.6 * 1.01 ** t); }
      const irr = X => solve(r => X.reduce((s, x, t) => s + x / (1 + r) ** t, 0), -0.3, 0.6), cum = X => { let s = 0; return X.map((x, t) => [t, s += x]); }, cg = cum(G), cb = cum(B), all = [...cg, ...cb].map(x => x[1]), a = irr(G), b = irr(B);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, N], label: 'Year', format: n0 }, y: { domain: [Math.min(...all) - 20, Math.max(...all) + 20], label: 'Cumulative cash flow', format: n0 }, legend: [{ label: 'new road (greenfield)', color: C3 }, { label: 'existing road (brownfield)', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 4, color: MUTED }, { type: 'line', data: cb, color: C1, width: 3 }, { type: 'line', data: cg, color: C3, width: 3 }], labels: [{ x: 4, y: Math.max(...all), text: 'opening', dx: 6 }] });
      f.out.innerHTML = `<span>IRR of the new road: <b>${isFinite(a) ? p1(a) : 'n/a'}</b></span><span>IRR of the existing one: <b>${p1(b)}</b></span>`;
      explain(f.calc, [
        ['Construction: four years, each time', T`25\cdot(1 + ${P(c.value, 0)}) = ${F(25 * (1 + c.value), 1)}`],
        ['First year after opening: traffic is still building up.', T`8\cdot ${P(d.value, 0)} = ${F(8 * d.value, 1)}`],
        ['The existing road brings a steady income from the first year:', T`7.6\cdot 1.01 = ${F(7.676)}`],
        [a > b ? 'According to this scenario the new road is better. But its result depends on two things we do not know in advance.' : 'In this scenario the risk was not worth it: the calm old road brought more.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1alt/realassets',
    kicker: 'CFA Level I · Alternative Investments · Reading 79',
    title: 'Real Estate and Infrastructure',
    lead: 'An office building, a logistics park, a motorway, an airport. They can be touched, they last for decades, and they bring money regularly: rent, toll, fee. You can own a whole building, a slice of a thousand through a REIT, or simply the mortgage on it. This chapter arranges the possibilities by who owns what, and how risky it is.',
    story: [
      ['ar-quad', '<path d="M60 8 V56 M20 32 H100" stroke="currentColor" stroke-width="3"/><rect x="66" y="12" width="28" height="15" fill="var(--hero-accent)"/><rect x="26" y="37" width="28" height="15" fill="none" stroke="currentColor" stroke-width="3"/>', 'Quadrants', 'Public, private, debt, equity'],
      ['ar-strat', '<path d="M14 54 H34 V44 H56 V32 H78 V20 H104 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 44 L104 10" stroke="var(--hero-accent)" stroke-width="4"/>', 'Strategies', 'Core to opportunistic'],
      ['ar-inf', '<path d="M10 44 H110" stroke="currentColor" stroke-width="5"/><path d="M34 44 V14 M86 44 V14 M10 38 Q34 14 34 14 Q60 46 86 14 Q86 14 110 38" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Infrastructure', 'Roads, networks, schools'],
      ['ar-risk', '<path d="M12 20 H52 V54 M52 20 H108" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 24 C30 60 44 58 56 46 S88 20 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'New or old?', 'Greenfield, brownfield'],
    ],
    secs: [
      ['ar-theory', 'Theory', 'Theory: money from bricks and concrete', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>REIT</b><p>Real estate investment trust: a company holding properties, usually listed, not taxed twice.</p></div>
<div><b>Mortgage</b><p>Loan secured by the property.</p></div>
<div><b>MBS, CMBS</b><p>Securities backed by residential, or commercial mortgages.</p></div>
<div><b>Core property</b><p>High quality, let, stable.</p></div>
<div><b>Infrastructure</b><p>Long-lived assets for public service.</p></div>
<div><b>Greenfield</b><p>To be built: there is nothing yet.</p></div>
<div><b>Brownfield</b><p>Already exists: to be expanded or privatized.</p></div>
<div><b>Public-private partnership</b><p>State and private investors build and operate together.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Private toll roads are not a modern idea. In England from 1706 <b>turnpike trusts</b> were allowed by Parliament to borrow money, repair a road section, and collect tolls for 21 years. By the 1830s about a thousand trusts managed over 30 thousand kilometres of road. The scheme is the ancestor of today’s build-operate-transfer. And its fate is also instructive: when the railways came, traffic disappeared, and many trusts could not repay their debts. This is what we call <b>demand risk</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: both bond and share</h3>
<p>A fully let office building with ten-year contracts behaves like a <b>bond</b>: regular, predictable payment. An empty factory hall to be converted into flats behaves like a <b>share</b>: everything depends on the future. The same asset class includes both, therefore we always have to ask where the cash flow comes from, and how certain it is.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There will be tenants, and traffic.</b> Income depends on demand, and demand depends on the economy and technology (think of home office).</p>
<p><b>2. The price is an estimate.</b> No two buildings are the same, and they rarely change hands, so the market is opaque.</p>
<p><b>3. The rules do not change.</b> In infrastructure the state sets or limits tariffs. This is regulatory risk.</p>
<p><b>4. Refinancing is possible.</b> Mortgages have to be renewed. When interest rates jump, even a good building may get into trouble.</p>
</div>`],
      ['ar-quad', 'Quadrants', 'Four quadrants of real estate', T`
<table class="t"><tr><th></th><th>Equity</th><th>Debt</th></tr>
<tr><td><b>Private</b></td><td>direct ownership of a property; joint venture; limited partnership</td><td>mortgage loan; construction loan</td></tr>
<tr><td><b>Public</b></td><td>shares of REITs and real estate companies; ETFs</td><td>MBS, CMBS; mortgage REITs; mortgage ETFs</td></tr></table>
<viz prop>
<div class="compare">
<div><b>Direct investment: for</b><p>We are in control. Diversification with shares and bonds. Tax advantage: depreciation and interest can be deducted, although the price of the building is typically rising.</p></div>
<div><b>Direct investment: against</b><p>Illiquid, opaque prices. Has to be managed. Requires local knowledge and much money. One or two buildings: concentrated risk.</p></div>
</div>
<h3>REITs</h3>
<deal reit>
<table class="t"><tr><th>Type</th><th>What does it hold?</th></tr>
<tr><td>Equity REIT</td><td>properties</td></tr>
<tr><td>Mortgage REIT</td><td>mortgages, MBS, CMBS</td></tr>
<tr><td>Hybrid REIT</td><td>both</td></tr></table>
<p>A listed REIT is not threatened by redemptions: whoever wants to leave sells the share to somebody else, and no building needs to be sold for this.</p>`],
      ['ar-strat', 'Strategies', 'Strategies and risk', T`
<table class="t"><tr><th>Strategy</th><th>What does it do?</th><th>Risk</th><th>Form</th></tr>
<tr><td><b>Senior mortgages, investment-grade CMBS</b></td><td>lending</td><td>lowest, like a bond</td><td></td></tr>
<tr><td><b>Core</b></td><td>good, let buildings, stable rent from many tenants</td><td>low, bond-like</td><td>open-end, no expiry</td></tr>
<tr><td><b>Core-plus</b></td><td>smaller refurbishment as well</td><td>moderate</td><td>mostly closed-end, fixed term</td></tr>
<tr><td><b>Value-add</b></td><td>larger redevelopment, re-letting</td><td>high</td><td>closed-end</td></tr>
<tr><td><b>Opportunistic</b></td><td>major development, change of function, distressed property, speculation</td><td>highest, share-like</td><td>closed-end</td></tr></table>
<div class="box warn"><p><b>A REIT is a property, but also a share.</b> Its return moves more closely with the stock market than that of a building owned directly, and in steep falls this link grows stronger. Even so, real estate improves the risk-return ratio of a portfolio of shares and bonds.</p></div>`],
      ['ar-inf', 'Infrastructure', 'Infrastructure', T`
<table class="t"><tr><th>Group</th><th>Examples</th></tr>
<tr><td>Transport</td><td>roads, airports, ports, railways</td></tr>
<tr><td>Utilities, energy</td><td>gas and power networks, power plants, water, waste</td></tr>
<tr><td>Information and communication</td><td>telecom towers, cables, data centres</td></tr>
<tr><td>Social</td><td>schools, hospitals, prisons</td></tr></table>
<h3>Who pays, and for what?</h3>
<div class="compare">
<div><b>Availability payment</b><p>For the fact that it is there and works, for example a hospital building. Traffic does not matter.</p></div>
<div><b>Usage-based payment</b><p>Toll, airport fee: depends on demand.</p></div>
<div><b>Take-or-pay</b><p>The buyer pays for a minimum quantity even if they do not take it, for example with a gas pipeline.</p></div>
</div>
<h3>Forms of investment</h3>
<p>Because of the large size and long life, direct investment is illiquid. More liquid: ETFs, funds, MLPs. But the listed part is a small and one-sided slice of the whole. Infrastructure debt may also be private or public.</p>`],
      ['ar-risk', 'New or old?', 'Greenfield, brownfield, secondary stage', T`
<table class="t"><tr><th></th><th>What is it?</th><th>Risk</th><th>Yield now</th><th>Growth</th></tr>
<tr><td><b>Greenfield</b></td><td>to be built, often build-operate-transfer (BOT)</td><td>highest: construction, demand</td><td>low, or none</td><td>large</td></tr>
<tr><td><b>Brownfield</b></td><td>existing, to be expanded or privatized; for example sale and leaseback by the state</td><td>medium</td><td>higher</td><td>small</td></tr>
<tr><td><b>Secondary stage</b></td><td>fully operating, no development needed</td><td>lowest</td><td>stable</td><td>minimal</td></tr></table>
<viz green>
<deal bot>
<h3>Risks and benefits</h3>
<p><b>Benefits:</b> long contracts and few competitors, therefore stable cash flow and low correlation with shares. Infrastructure debt suffers from few defaults and depends little on the cycle. In developing countries greenfield projects are risky, but with rising incomes have brought good returns.</p>
<p><b>Risks:</b> regulation, leverage, lower income than expected, construction, operation. The largest is where revenue depends on uncertain future demand.</p>
<div class="box key"><p>It suits long-term institutions best: <b>pension funds, life insurers, sovereign wealth funds</b>. Their liabilities also last for decades.</p></div>`],
      ['ar-prac', 'In practice', 'How is it done in practice? A pension fund buys real assets', T`
<p>A pension fund (2 billion) would like to raise the share of real assets from 0 to 10%, that is to 200 million.</p>
<ol class="steps">
<li><b>Purpose</b><span class="who">board</span><p>Stable income for pensions in 20 years’ time, and some protection against inflation.</p></li>
<li><b>First, fast step</b><p>50 million into REITs. It can be bought in a day, and it can be sold if a better opportunity comes.</p></li>
<li><b>Core property fund</b><p>70 million, open-end. The queue to get in is nine months long; yield 4.5% a year.</p></li>
<li><b>Infrastructure</b><p>60 million into an operating hospital with an availability payment from the state for 22 years. Secondary stage, so no construction risk.</p></li>
<li><b>Value-add</b><p>20 million: conversion of an old mill into offices. Target 13%, but in the first three years nothing.</p></li>
<li><b>Checking the risk</b><span class="who">risk manager</span><p>What if REITs fall 40% together with shares? The loss is 20 million, 1% of the fund. Acceptable.</p></li>
<li><b>Later</b><p>The REITs are gradually exchanged for direct investments.</p></li>
</ol>`],
    ],
    deals: {
      reit: { w: 720, h: 165, aria: 'REIT', nodes: { I: { x: 95, y: 60, label: 'Investors', sub: 'buy shares', kind: 'me', w: 130 }, R: { x: 360, y: 60, label: 'REIT', sub: 'professional manager', kind: 'bank', w: 160 }, P: { x: 625, y: 60, label: 'Many properties', sub: 'tenants pay rent', kind: 'mkt', w: 150 } }, edges: [{ from: 'I', to: 'R', label: 'money', color: 'c1', lane: 1 }, { from: 'R', to: 'I', label: 'dividend', color: 'c3', lane: 1 }, { from: 'R', to: 'P', label: 'purchase', color: 'c1', lane: 1 }, { from: 'P', to: 'R', label: 'rent', color: 'c3', lane: 1 }], caption: 'If it distributes most of its income, the REIT itself does not pay corporate tax. Thus there is no double taxation.' },
      bot: { type: 'cf', n: 5, ticks: ['0', '3', '10', '20', '30', '30+'], rowH: 80, left: 150, right: 70, aria: 'Build-operate-transfer', rows: [{ name: 'Private investor', sub: 'greenfield road', flows: [{ t: 0, v: -1, text: 'build', color: 'c2' }, { t: 1, v: -0.8, text: 'build', color: 'c2' }, { t: 2, v: 0.6, text: 'operate', color: 'c3' }, { t: 3, v: 0.9, text: 'operate', color: 'c3' }, { t: 4, v: 1, text: 'transfer', color: 'c4' }] }], caption: 'Build, operate, transfer. In year 30 the road goes to the state, usually free of charge or at a price agreed in advance.' },
    },
    viz: { prop: vizProp, green: vizGreen },
    qa: [
      ['Classify real estate investments along two dimensions.', 'The first dimension is private or public. Private: direct ownership, partnerships, mortgage loans; large, illiquid, but with control. Public: securities such as REIT shares, MBS and CMBS; liquid, divisible, diversified. The second dimension is equity or debt. The equity investor owns the property, decides, bears the risk and gets the increase in value. The debt investor has a prior claim to a fixed payment secured by the property.', ['private or public', 'equity or debt', 'examples', 'priority of debt']],
      ['Compare direct investment in real estate with investment through REITs.', 'Direct investment gives control, tax advantages, and lower correlation with shares, but needs much capital and expertise, is illiquid and concentrated. A REIT gives access to many properties with little money, professional management, daily liquidity, and is exempt from double taxation. The price is that its return is more correlated with the stock market, above all in falling markets, and the investor has no say in the decisions.', ['control, tax', 'capital, illiquidity', 'REIT liquidity, diversification', 'higher equity correlation']],
      ['Order real estate strategies by risk, with reasons.', 'Senior mortgages and investment-grade CMBS are the safest, because they have priority and fixed payments. Next come core strategies with well-let, high-quality properties, which are bond-like. Core-plus adds modest redevelopment. Value-add involves larger redevelopment, opportunistic large-scale development, change of function or distressed properties. The last ones depend on future prices, therefore they are share-like.', ['debt first', 'core bond-like', 'core-plus, value-add', 'opportunistic equity-like']],
      ['What is the difference between greenfield, brownfield and secondary-stage infrastructure investment?', 'Greenfield assets have yet to be built, so there is construction and demand risk, no income at first, but the growth potential is large. Brownfield means the expansion or privatization of an existing asset, with less risk and more current yield. A secondary-stage investment is a fully operating asset that needs no development: the lowest risk and return.', ['to be built', 'existing', 'fully operational', 'risk and yield']],
      ['Which investors is infrastructure suitable for, and why?', 'For institutions with a long horizon, such as pension funds, life insurers and sovereign wealth funds. The assets live for decades, cash flows are stable because of long contracts and barriers to entry, and so they match long-term liabilities. Such investors can also bear illiquidity and large minimum amounts. They must pay attention to regulatory, construction, operational and leverage risks.', ['long horizon', 'stable cash flows', 'match liabilities', 'risks']],
    ],
    probs: [
      ['Leverage in real estate', 'An office building costs 40 million, of which 26 is a mortgage at 4.5%. Net rent: 2.6 million. A year later the building is worth 41 million. How much is the return on own money, and how much would it be without a loan?', [
        ['Own money', T`$$40 - 26 = 14$$`],
        ['Rent after interest', T`$$2.6 - 4.5\%\cdot 26 = 1.43$$`],
        ['Return', T`$$\frac{1.43 + 1}{14} = 17.4\%$$`],
        ['Without a loan', T`$$\frac{2.6 + 1}{40} = 9.0\%$$`]]],
      ['Fall in price', 'By how much may the price of the previous building fall until the value of own money is zero? And until the lender is in danger?', [
        ['Own money disappears', T`$$\frac{14}{40} = 35\%\ \text{fall}$$`],
        ['Lender', 'The loan is covered until the same point. The larger the own money, the safer the lender.']]],
      ['Availability or usage?', 'A bridge costs 200 million. (a) Availability payment: 15 million a year for 25 years. (b) Toll: 20 million with 60% probability, 9 million with 40% probability, for 25 years. Expected return in the two cases?', [
        ['Expected yearly revenue of (b)', T`$$0.6\cdot 20 + 0.4\cdot 9 = 15.6$$`],
        ['(a) IRR', T`$$200 = 15\cdot\frac{1 - (1 + r)^{-25}}{r}\ \Rightarrow\ r = 5.6\%$$`],
        ['(b) IRR from expected revenue', T`$$r = 6.0\%$$ But in the bad case $r = 0.9\%$, in the good one $8.8\%$.`],
        ['Conclusion', 'The 0.4 percentage point is hardly a compensation for demand risk. A pension fund would choose (a).']]],
    ],
    mcq: [
      ['Which one is public debt investment in real estate?', ['REIT shares', 'CMBS', 'A private mortgage loan'], 1, 'A listed security backed by mortgages.'],
      ['An advantage of direct real estate investment:', ['liquidity', 'control', 'small amounts are enough'], 1, 'The owner decides.'],
      ['REITs compared with property owned directly are more correlated with:', ['shares', 'commodities', 'nothing'], 0, 'They are listed shares.'],
      ['Core real estate strategies are typically:', ['equity-like and closed-end', 'bond-like and open-end', 'speculative'], 1, 'Stable rent, indefinite life.'],
      ['Which strategy is the riskiest?', ['Core-plus', 'Value-add', 'Opportunistic'], 2, 'Large development, distressed assets.'],
      ['Value of the building 80, debt 50. If the price falls 10%, own money falls by:', ['10%', '16.0%', '26.7%'], 2, '8 / 30.'],
      ['A school is an example of:', ['economic infrastructure', 'social infrastructure', 'utility'], 1, 'Like hospitals and prisons.'],
      ['Take-or-pay means the buyer:', ['may refuse without consequences', 'pays for a minimum quantity anyway', 'pays only for what is used'], 1, 'It protects the operator against low demand.'],
      ['Building a new wind farm is:', ['greenfield', 'brownfield', 'secondary stage'], 0, 'It does not exist yet.'],
      ['The lowest risk and return in infrastructure:', ['greenfield', 'brownfield expansion', 'secondary stage'], 2, 'It already operates.'],
      ['The largest risk in infrastructure comes from:', ['availability payments', 'uncertain future demand', 'long contracts'], 1, 'For example toll traffic.'],
      ['Which investor is infrastructure most suitable for?', ['Hedge fund with monthly redemptions', 'Life insurer', 'Day trader'], 1, 'It has long-term liabilities.'],
    ],
    sum: {
      formulas: [
        ['equity value', T`$\text{property value} - \text{debt}$`, ''],
        ['return on own money', T`$\dfrac{\text{net rent} - \text{interest} + \Delta\text{value}}{\text{own money}}$`, ''],
        ['fall that wipes out equity', T`$1 - \dfrac{\text{debt}}{\text{value}}$`, ''],
      ],
      mistakes: [['Treating a REIT as if it were a building.', 'It is traded, and falls together with shares.'], ['Thinking all real estate is safe.', 'Opportunistic is share-like.'], ['Mixing up brownfield and secondary stage.', 'The latter needs no development at all.'], ['Ignoring regulatory risk in infrastructure.', 'The state sets the tariffs.']],
      terms: [['REIT', 'real estate investment trust'], ['CMBS', 'security backed by commercial mortgages'], ['core / core-plus / value-add / opportunistic', 'growing risk'], ['greenfield', 'to be built'], ['brownfield', 'existing'], ['BOT', 'build-operate-transfer'], ['availability payment', 'for being available'], ['take-or-pay', 'minimum purchase']],
      goals: [['Features of real estate', '<a href="#ar-quad">Part 1</a>, T1, T2, P1, P2'], ['Investment characteristics of real estate', '<a href="#ar-strat">Part 2</a>, T3'], ['Features of infrastructure', '<a href="#ar-inf">Part 3</a>, <a href="#ar-risk">Part 4</a>, T4'], ['Investment characteristics of infrastructure', '<a href="#ar-risk">Part 4</a>, T5, P3']],
      note: '<b>Which year is your exam?</b> The Alternative Investments readings are the same in 2026 and 2027.',
    },
    defs: { r: ['Internal rate of return', 'Yearly return at which the present value of payments equals the price.'] },
    symbols: [],
    terms: [['double taxation', 'Profit is taxed at the company, then the dividend at the shareholder.'], ['open-end', 'Shares can be bought and redeemed continuously.'], ['closed-end', 'Fixed number of shares, usually with a fixed term.'], ['privatized', 'Moved from state to private ownership.'], ['sale and leaseback', 'The owner sells the asset, and rents it back.'], ['regulatory risk', 'The state may change the rules or tariffs.'], ['MLPs', 'Master limited partnerships: listed partnerships.']],
  });
})();
