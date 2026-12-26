/* CAIA Level I · Hedge Funds · Funds of Hedge Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normPdf, normCdf, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const br = (x, d = 0) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizN(root) {
    const f = frame(root, 'How many hedge funds are enough?', 'Equally weighted funds with equal volatility and equal pairwise correlation.');
    const n = slider(f.ctr, { label: 'Number of funds', min: 1, max: 60, step: 1, value: 16, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of one fund', min: 0.04, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.9, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const g = (k, q) => s.value * Math.sqrt(1 / k + (1 - 1 / k) * q), X = linspace(1, 60, 59), v = g(n.value, r.value), z = g(n.value, 0), lim = s.value * Math.sqrt(r.value);
      draw(f.plot, { height: 220, x: { domain: [1, 60], label: 'Number of funds', format: n0 }, y: { domain: [0, s.value * 1.08], label: 'Volatility of the portfolio', format: p0 }, legend: [{ label: 'with the given correlation', color: C1 }, { label: 'uncorrelated', color: C4 }, { label: 'limit', color: C2 }], series: [{ type: 'hline', value: lim, color: C2, dash: true }, { type: 'line', data: X.map(k => [k, g(k, 0)]), color: C4, width: 2, dash: true }, { type: 'line', data: X.map(k => [k, g(k, r.value)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Portfolio: <b>${p1(v)}</b></span><span>If uncorrelated: ${p1(z)}</span><span>Cannot fall below: <b>${p1(lim)}</b></span><span>One more fund: ${h2(g(n.value + 1, r.value) - v)}</span>`;
      explain(f.calc, [
        ['Simple rule (zero correlation):', T`\frac{${P(s.value, 0)}}{\sqrt{${n.value}}} = ${P(z, 1)}`],
        ['With correlation:', T`${P(s.value, 0)}\cdot\sqrt{\tfrac{1}{${n.value}} + \left(1 - \tfrac{1}{${n.value}}\right)\cdot ${F(r.value, 2)}} = ${P(v, 1)}`],
        ['However many funds we have:', T`${P(s.value, 0)}\cdot\sqrt{${F(r.value, 2)}} = ${P(lim, 1)}`],
        ['In practice 15 to 20 funds bring most of the benefit; above that, only costs and attention are divided, and the effect of good selection fades away.', null],
      ]);
    }
    upd();
  }

  function vizFee(root) {
    const f = frame(root, 'Two layers of fees', 'All underlying funds earn the same return before fees. The fund of funds charges its fee on what arrives from them.');
    const g = slider(f.ctr, { label: 'Return before fees', min: -0.1, max: 0.3, step: 0.01, value: 0.12, format: h0 }, upd);
    const m = slider(f.ctr, { label: 'Fund: management fee', min: 0, max: 0.025, step: 0.0025, value: 0.015, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Fund: incentive fee', min: 0, max: 0.3, step: 0.025, value: 0.175, format: p1 }, upd);
    const M = slider(f.ctr, { label: 'Fund of funds: management fee', min: 0, max: 0.02, step: 0.001, value: 0.008, format: p2 }, upd);
    const I = slider(f.ctr, { label: 'Fund of funds: incentive fee', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const a = g.value - m.value, x = i.value * Math.max(a, 0), n = a - x, b = n - M.value, y = I.value * Math.max(b, 0), N = b - y;
      f.plot.innerHTML = bars([['Before fees', g.value, C1], ['Fees of the funds', -(m.value + x), C2], ['Arrives at fund of funds', n, C4], ['Its own fees', -(M.value + y), C2], ['Investor', N, C3]].map(([t, v, c]) => ({ label: t, ...mid(v, 150), color: c, text: h2(v) })));
      f.out.innerHTML = `<span>Investor’s return: <b>${h2(N)}</b></span><span>All fees: <b>${p2(g.value - N)}</b></span><span>Direct investing would give ${h2(n)}</span>`;
      explain(f.calc, [
        ['Underlying funds:', T`${br(g.value)} - ${P(m.value, 2)} - ${P(i.value, 1)}\cdot\max(${P(a, 2)}, 0) = ${P(n, 2)}`],
        ['Fund of funds:', T`${br(n, 2)} - ${P(M.value, 2)} - ${P(I.value, 0)}\cdot\max(${P(b, 2)}, 0) = ${P(N, 2)}`],
        ['The second layer is worth its price if the manager’s selection adds more, or avoids at least that much loss: access, diversification, due diligence.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'Fee netting', 'Half of the capital is in strategy A, half in B; incentive fee 20% (returns after management fee). Fund of funds: two separate fees. Multistrategy fund: one fee on the net result.');
    const a = slider(f.ctr, { label: 'Return of A', min: -0.3, max: 0.3, step: 0.01, value: 0.15, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Return of B', min: -0.3, max: 0.3, step: 0.01, value: -0.11, format: h0 }, upd);
    function upd() {
      const x = 0.1 * Math.max(a.value, 0) + 0.1 * Math.max(b.value, 0), g = (a.value + b.value) / 2, y = 0.2 * Math.max(g, 0);
      f.plot.innerHTML = bars([['Joint result before fee', g, C1], ['Fund of funds: fee', -x, C2], ['Fund of funds: net', g - x, C4], ['Multistrategy: fee', -y, C2], ['Multistrategy: net', g - y, C3]].map(([t, v, c]) => ({ label: t, ...mid(v, 160), color: c, text: h2(v) })));
      f.out.innerHTML = `<span>Advantage of netting: <b>${p2(x - y)}</b></span>${g > 0 ? `<span>Effective fee in the fund of funds: <b>${p0(x / g)}</b> of the profit</span>` : x > 0 ? '<span>Incentive fee is paid although there is no profit</span>' : ''}`;
      explain(f.calc, [
        ['Separately:', T`20\%\cdot\left[0.5\cdot\max(${P(a.value, 0)}, 0) + 0.5\cdot\max(${P(b.value, 0)}, 0)\right] = ${P(x, 2)}`],
        ['Netted:', T`20\%\cdot\max(${P(g, 1)}, 0) = ${P(y, 2)}`],
        ['Option view: the investor of a fund of funds has sold <b>a portfolio of options</b>, that of a multistrategy fund <b>one option on a portfolio</b>. The latter is cheaper, because a portfolio is less volatile.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Expected cost of not netting', 'N equally weighted funds, normally distributed returns with equal mean, volatility and correlation; incentive fee 20%, no hurdle.');
    const n = slider(f.ctr, { label: 'Number of funds', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Expected return after management fee', min: 0, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.03, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.95, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const E = v => 0.2 * (m.value * normCdf(m.value / v) + v * normPdf(m.value / v)), sg = k => s.value * Math.sqrt(1 / k + (1 - 1 / k) * r.value), a = E(s.value), b = E(sg(n.value)), X = linspace(1, 40, 39);
      draw(f.plot, { height: 200, x: { domain: [1, 40], label: 'Number of funds', format: n0 }, y: { domain: [0, a * 1.15], label: 'Expected incentive fee', format: p1 }, legend: [{ label: 'separate fees', color: C2 }, { label: 'one netted fee', color: C3 }], series: [{ type: 'hline', value: a, color: C2 }, { type: 'line', data: X.map(k => [k, E(sg(k))]), color: C3, width: 3 }, { type: 'points', data: [[n.value, b]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Separately: <b>${p2(a)}</b></span><span>Netted: <b>${p2(b)}</b></span><span>Difference a year: <b>${p2(a - b)}</b></span>`;
      explain(f.calc, [
        ['Expected value of the positive part of a normal variable:', T`E[\max(R,0)] = \mu\,\Phi(\mu/\sigma) + \sigma\,\varphi(\mu/\sigma)`],
        ['One fund:', T`20\%\cdot E[\max(R,0)] = ${P(a, 2)}\quad(\sigma = ${P(s.value, 0)})`],
        ['Portfolio:', T`20\%\cdot E[\max(R_p,0)] = ${P(b, 2)}\quad(\sigma_p = ${P(sg(n.value), 1)})`],
        ['The less correlated the funds are, the better they diversify, and the more expensive it is that fees are not netted.', null],
      ]);
    }
    upd();
  }

  function vizBuild(root) {
    const f = frame(root, 'Buy or build?', 'An own team costs a fixed amount a year; a fund of funds charges in proportion to the assets.');
    const c = slider(f.ctr, { label: 'Cost of the own team (million a year)', min: 0.3, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Management fee of the fund of funds', min: 0, max: 0.015, step: 0.0005, value: 0.01, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Its incentive fee', min: 0, max: 0.15, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Expected return arriving', min: 0.01, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Allocation (million)', min: 5, max: 300, step: 5, value: 100, format: n0 }, upd);
    function upd() {
      const k = m.value + i.value * Math.max(r.value - m.value, 0), be = k > 0 ? c.value / k : NaN;
      draw(f.plot, { height: 200, x: { domain: [0, 300], label: 'Allocation (million)', format: n0 }, y: { domain: [0, Math.max(300 * k, c.value) * 1.1], label: 'Yearly cost (million)', format: n1 }, legend: [{ label: 'fund of funds', color: C2 }, { label: 'own team', color: C1 }], series: [{ type: 'line', data: [[0, 0], [300, 300 * k]], color: C2, width: 3 }, { type: 'hline', value: c.value, color: C1 }, { type: 'points', data: [[a.value, a.value * k]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Fund of funds: <b>${n2(a.value * k)} million</b></span><span>Own team: <b>${n1(c.value)}</b></span><span>Break-even: <b>${be <= 5000 ? n0(be) + ' million' : 'practically never'}</b></span>`;
      explain(f.calc, [
        ['Fee of the fund of funds in proportion to assets:', T`${P(m.value, 2)} + ${P(i.value, 0)}\cdot(${P(r.value, 1)} - ${P(m.value, 2)}) = ${P(k, 2)}`],
        ['Break-even allocation:', T`\frac{${F(c.value, 1)}}{${P(k, 2)}} = ${be <= 5000 ? F(be, 0) : T`\infty`}\text{ million}`],
        ['The minimum investments set another limit: 20 funds at 0.5 to 5 million each already require 10 to 100 million.', null],
      ]);
    }
    upd();
  }

  function vizLever(root) {
    const f = frame(root, 'Sub-strategies under one regulated roof', 'Under the US 1940 Act borrowing may be at most 33% of assets (300% coverage). In a multialternative fund the limit applies to the whole.');
    const w = slider(f.ctr, { label: 'Share of fixed-income arbitrage', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Its borrowing / its assets', min: 0, max: 0.9, step: 0.05, value: 0.8, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Borrowing of the rest / its assets', min: 0, max: 0.4, step: 0.05, value: 0.15, format: p0 }, upd);
    function upd() {
      const t = w.value * l.value + (1 - w.value) * e.value;
      f.plot.innerHTML = bars([['Arbitrage by itself', l.value, l.value > 1 / 3 ? C2 : C3], ['The rest by itself', e.value, e.value > 1 / 3 ? C2 : C3], ['Whole fund', t, t > 1 / 3 ? C2 : C3], ['Limit', 1 / 3, MUTED]].map(([a, v, c]) => ({ label: a, off: 0, w: 100 * v, color: c, text: p0(v) })));
      f.out.innerHTML = `<span>The whole fund <b>${t > 1 / 3 ? 'exceeds the limit' : 'complies'}</b></span><span>Asset coverage: <b>${t > 0 ? p0(1 / t) : 'no debt'}</b></span>`;
      explain(f.calc, [
        ['Weighted borrowing (assets shares):', T`${F(w.value, 2)}\cdot ${P(l.value, 0)} + ${F(1 - w.value, 2)}\cdot ${P(e.value, 0)} = ${P(t, 1)}`],
        ['Condition:', T`${P(t, 1)} ${t > 1 / 3 ? '>' : T`\leq`} 33.3\%`],
        ['This is why managers who could not offer their strategy alone in a regulated form become <b>sub-advisers</b> of a multialternative fund.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which solution suits them?', '', [
    ['A family with 4 million to allocate, without any staff.', 0, '', 'A small amount: only a pooled solution diversifies it.'],
    ['A university with 600 million for hedge funds and six analysts.', 1, '', 'Above the break-even size, direct investing is cheaper and controllable.'],
    ['An investor who needs daily redemption with a minimum of 1,000.', 2, '', 'Regulated, liquid fund.'],
    ['A pension fund wants one manager to shift capital quickly among strategies, with a netted fee.', 3, '', 'Real-time view, single layer of fees.'],
    ['An insurance company wants to learn: later it will invest directly.', 0, '', 'Educational role of funds of funds.'],
    ['An investor afraid above all of the operational failure of one single organisation, and has 10 million.', 0, '', 'In a multistrategy fund the operational risk is concentrated.'],
  ], ['Fund of funds', 'Own portfolio of funds', 'Liquid alternatives', 'Multistrategy fund']);

  KT.chapter({
    id: 'caia1hf/funds', level: 'C1',
    kicker: 'CAIA Level I · Hedge Funds',
    title: 'Funds of Hedge Funds',
    lead: 'Instead of one hedge fund, twenty: somebody chooses, watches and combines them for us, for a second fee. When is it worth it, when is it better to build our own portfolio, to buy a multistrategy fund, or a regulated, liquid variant? We put numbers to each.',
    tex: T`\sigma_p = \sigma_f\sqrt{\htmlClass{c-prem}{\tfrac1n} + \left(1 - \tfrac1n\right)\htmlClass{c-beta}{\rho}}`,
    legend: [['c-prem', 'disappears with more funds'], ['c-beta', 'remains: common risk']],
    story: [
      ['ff-what', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><path d="M60 24 L20 46 M60 24 L46 46 M60 24 L74 46 M60 24 L100 46" stroke="currentColor" stroke-width="3"/><path d="M12 50 H28 M38 50 H54 M66 50 H82 M92 50 H108" stroke="currentColor" stroke-width="10"/>', 'What does it do?', 'Four functions, how many funds'],
      ['ff-fee', '<path d="M10 14 H110 M20 30 H100 M34 46 H86" stroke="currentColor" stroke-width="8"/><path d="M34 46 H86" stroke="var(--hero-accent)" stroke-width="8"/>', 'Fees', 'Two layers, no netting'],
      ['ff-alt', '<path d="M10 32 H48 M48 32 L80 12 H112 M48 32 L80 52 H112" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="48" cy="32" r="7" fill="var(--hero-accent)"/>', 'Alternatives', 'Multistrategy, own portfolio'],
      ['ff-liq', '<path d="M60 6 C76 28 88 38 88 46 A28 14 0 0 1 32 46 C32 38 44 28 60 6 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Liquid alternatives', 'UCITS, 1940 Act, multialternatives'],
    ],
    secs: [
      ['ff-theory', 'Theory', 'Theory: paying for the choice', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Fund of funds</b><p>A fund investing in other funds.</p></div>
<div><b>Double layer of fees</b><p>Fees of the underlying funds plus those of the fund of funds.</p></div>
<div><b>Fee netting</b><p>Incentive fee only on the joint net profit.</p></div>
<div><b>Due diligence</b><p>Thorough examination of manager and operations.</p></div>
<div><b>Capacity</b><p>Right to invest in a manager closed to others.</p></div>
<div><b>Seeding</b><p>Giving starting capital to a new manager for a share.</p></div>
<div><b>Liquid alternatives</b><p>Hedge fund strategies in regulated, redeemable form.</p></div>
<div><b>Multialternative</b><p>Regulated fund with several alternative strategies.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first fund of hedge funds is usually regarded as Leveraged Capital Holdings, established in Geneva in 1969 by Georges Karlweis for European clients of the Rothschild bank: they could reach American managers they had never heard of. The model flourished until 2008. Then it turned out that some of the largest had put their clients’ money into the pyramid scheme of Bernard Madoff, whose returns were suspiciously smooth. “Due diligence” was precisely what they had been charging for. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>You can choose a wine at random from the shelf, take a sommelier’s advice, or take a course and buy it yourself. The sommelier’s advice is worth it if they know something that is not written on the label, or they can get what is not on the shelf. <b>With a hundred bottles a year, however, the course is cheaper. So the question is not whether a fund of funds is good, but for whom, and for how much money.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Funds are not perfectly correlated.</b> In crises, correlations rise and diversification weakens.</p>
<p><b>2. Good managers can be recognised in advance.</b> Without this, selection is only a cost.</p>
<p><b>3. Due diligence reveals fraud.</b> Often, but not always.</p>
<p><b>4. Liquidity is consistent.</b> A fund of funds promising monthly redemption from quarterly funds takes on a risk.</p>
</div>`],
      ['ff-what', 'What does it do?', 'What does a fund of funds do?', T`
<deal st>
<p><b>Four functions:</b> (1) selection of strategies and managers; (2) portfolio construction; (3) risk management and monitoring; (4) due diligence.</p>
<viz num>
<table class="t"><tr><th>Eleven benefits</th><th>Six disadvantages</th></tr>
<tr><td>diversification · low minimum · economies of scale · information · better liquidity · access to closed managers · negotiated fees · regulated forms · currency hedging · leverage · learning</td><td>two layers of fees · incentive fees are not netted · tax · little transparency · cash flows of other investors · no control</td></tr></table>
<p><b>Three ways to add value:</b> strategic allocation among styles; tactical shifts (limited by lock-ups and notice periods, so new money is mainly used for it); and selecting managers. Not all collections of good managers are diversified: they may all hold the same positions.</p>
<h3>The funnel</h3>
<p>Thousands of funds → quantitative filters (length of track record, risk, size) → 100–200 candidates → interview → questionnaire, on-site visit, references, checking service providers → about 20 funds.</p>`],
      ['ff-fee', 'Fees', 'What does it cost?', T`
<viz fee>
<viz net>
<viz opt>
<p>Typical fees at the time of the textbook: 1.5% and 17.5% for funds; 0.5–1% and 5–10% for funds of funds, with a falling tendency.</p>
<p><b>Is it worth it?</b> The average fund of funds underperformed the average of hedge fund indices. The comparison is, however, unfair: the past of funds of funds also contains funds which have died since then, and their returns begin on the day of actual investment; so <b>survivorship and backfill bias are smaller</b>. Their results show more realistically what an investor really earned. According to studies, larger funds of funds achieved better risk-adjusted returns, presumably because of better resources for due diligence.</p>`],
      ['ff-alt', 'Alternatives', 'Multistrategy fund or own portfolio?', T`
<viz who>
<table class="t"><tr><th></th><th>Fund of funds</th><th>Multistrategy fund</th></tr>
<tr><td>Fees</td><td>two layers, not netted</td><td>one layer, usually netted</td></tr>
<tr><td>Reallocation</td><td>slow, limited by terms</td><td>immediate</td></tr>
<tr><td>Transparency to the manager</td><td>partial, delayed</td><td>complete, real time</td></tr>
<tr><td>Quality of managers</td><td>the best can be chosen for each strategy</td><td>one house: not equally strong everywhere</td></tr>
<tr><td>Operational risk</td><td>spread over many organisations</td><td>concentrated: if the firm falls, everything falls</td></tr></table>
<viz build>
<p><b>Types of funds of funds:</b> <i>conservative</i> (relative value, low volatility), <i>diversified</i>, <i>strategic</i> (more directional, higher return), <i>market defensive</i> (macro, managed futures, short bias; low correlation with shares); in addition, specialists in one strategy, region, or new managers.</p>
<p><b>Seeding:</b> the fund of funds gives, say, 20 million and infrastructure to a new manager; in return it gets lower fees, guaranteed capacity, transparency, and a share of the management company’s income. Higher potential return, but a beginner may fail.</p>`],
      ['ff-liq', 'Liquid alternatives', 'Liquid alternatives', T`
<table class="t"><tr><th></th><th>UCITS (EU)</th><th>1940 Act (US)</th><th>NI 81-102 (Canada)</th></tr>
<tr><td>Leverage</td><td>exposure at most about 200%</td><td>300% asset coverage: debt at most 33% of assets</td><td>borrowing 50% of NAV, gross exposure 3×</td></tr>
<tr><td>Concentration</td><td>10% per corporate issuer</td><td>for 75% of assets: 5% per issuer</td><td>20% per issuer</td></tr>
<tr><td>Illiquid assets</td><td>at most 10%</td><td>at most 15%</td><td>limited</td></tr>
<tr><td>Incentive fee</td><td>asymmetric allowed</td><td>for securities, only symmetric (fulcrum fee)</td><td>asymmetric allowed</td></tr>
<tr><td>Redemption</td><td>at least twice a month</td><td>paid within 7 days</td><td>regular</td></tr></table>
<p class="small">Main rules as in the 2020 textbook edition; details of regulations change, so check the current text before applying them.</p>
<table class="t"><tr><th>Strategy</th><th>In liquid form?</th></tr>
<tr><td>Macro, managed futures</td><td>easily: underlying markets are liquid</td></tr>
<tr><td>Equity long/short, neutral</td><td>easily: the most widespread</td></tr>
<tr><td>Merger arbitrage</td><td>possible</td></tr>
<tr><td>Distressed</td><td>hardly: illiquid</td></tr>
<tr><td>Fixed-income arbitrage</td><td>hardly by itself: too much leverage</td></tr></table>
<viz lev>
<p><b>Return:</b> the same strategy has usually earned less in liquid form, because leverage, concentration and illiquidity premiums are missing, and the best managers are not attracted by fees without performance participation. The difference was the smallest for equity long/short and managed futures, the largest for event-driven and relative value. In return, investors receive liquidity, transparency, a low minimum, and often lower fees.</p>
<p>See also: <a href="#/caia1hf/industry">Structure of the Hedge Fund Industry</a>.</p>`],
      ['ff-prac', 'In practice', 'How is it done in practice? Choosing a manager at a fund of funds', T`
<ol class="steps">
<li><b>Need</b><span class="who">portfolio manager</span><p>Too much equity beta: a volatility or macro manager is missing. Place: 4% of the portfolio, 25 million.</p></li>
<li><b>Filter</b><span class="who">analyst</span><p>Database: 640 macro funds. Track record over 3 years, assets over 100 million, correlation with the present portfolio under 0.3: 41 remain.</p></li>
<li><b>Interviews</b><p>12 conversations. Main question: “Tell us about your worst month.”</p></li>
<li><b>Investment due diligence</b><p>Four finalists. Trades are recalculated from sample statements: does the return come from what they say?</p></li>
<li><b>Operational due diligence</b><span class="who">independent team</span><p>Administrator, auditor, custodian called directly, on numbers not given by the manager. One candidate values its own positions: rejected. This team has a right of veto.</p></li>
<li><b>Terms</b><span class="who">lawyer</span><p>1.25 and 15, quarterly redemption with 45 days’ notice, monthly risk report.</p></li>
<li><b>Entry</b><p>15 million at first, another 10 after half a year.</p></li>
<li><b>Monitoring</b><p>Monthly report, quarterly call, yearly visit. Signals for exit: style drift, departure of key person, doubling of assets.</p></li>
</ol>`],
    ],
    deals: {
      st: { w: 740, h: 300, aria: 'Structure of a fund of funds', nodes: { I: { x: 95, y: 150, label: 'Investors', kind: 'mkt', w: 120 }, F: { x: 340, y: 150, label: 'Fund of funds', sub: 'fee: 1 and 5–10', kind: 'me', w: 160 }, A: { x: 640, y: 40, label: 'Equity fund', sub: 'fee: 1.5 and 17.5', kind: 'bank', w: 160 }, B: { x: 640, y: 150, label: 'Macro fund', sub: 'fee: 1.5 and 17.5', kind: 'bank', w: 160 }, C: { x: 640, y: 255, label: '… 18 more', kind: 'bank', w: 160 } }, edges: [{ from: 'I', to: 'F', label: 'capital', color: 'c1' }, { from: 'F', to: 'A', label: '5%', color: 'c1' }, { from: 'F', to: 'B', label: '5%', color: 'c1' }, { from: 'F', to: 'C', label: '90%', color: 'c1' }], caption: 'Fees are deducted at both levels before the investor gets the return.' },
    },
    viz: { num: vizN, fee: vizFee, net: vizNet, opt: vizOpt, who: vizCase, build: vizBuild, lev: vizLever },
    qa: [
      ['Name the four functions of a fund of funds manager, and the three ways of adding value.', 'Functions: strategy and manager selection, portfolio construction, risk management and monitoring, and due diligence. Value may be added by strategic allocation among hedge fund styles, by tactical shifts among them, which is limited by liquidity terms, and by selecting individual managers.', ['selection', 'construction', 'monitoring', 'due diligence', 'strategic, tactical, manager']],
      ['Why may investors of a fund of funds pay incentive fees in a year without profit?', 'Each underlying fund calculates its fee on its own result. Profitable ones charge, while losing ones do not pay anything back, so the fees are not netted. In a multistrategy fund the fee is usually based on the joint net result. In option terms, a portfolio of calls is worth more than a call on the portfolio.', ['no netting', 'winners charge', 'portfolio of options']],
      ['Compare the operational risk of funds of funds and multistrategy funds.', 'A fund of funds spreads its money among many independent organisations, so the fraud or collapse of one causes a limited loss. In a multistrategy fund, financing, valuation, compliance and management are common, therefore a serious problem endangers all of the capital, even if the strategies are diversified.', ['many organisations', 'one organisation', 'diversified strategies are not enough']],
      ['Why is the performance of funds of funds a more realistic picture of the hedge fund industry than databases?', 'Their track record contains the returns of underlying funds that later closed, and only from the day of investment, so survivorship and instant history biases are smaller. Moreover, weights reflect real investments. Their returns are, however, lower by the second layer of fees.', ['dead funds included', 'from investment date', 'actual weights', 'second fee']],
      ['Which hedge fund strategies are suitable for liquid alternatives, and why do they usually return less?', 'Suitable are those with liquid underlying markets and moderate leverage: equity long/short, market neutral, macro and managed futures. Distressed debt and highly leveraged fixed-income arbitrage are unsuitable. Returns are lower because of limits on leverage, concentration and illiquid assets, and because talented managers may prefer private funds with incentive fees.', ['liquid underlying', 'leverage limits', 'no illiquidity premium']],
    ],
    probs: [
      ['Number of funds', 'Volatility of one fund is 12%. Portfolio volatility with 9 uncorrelated funds? And with a correlation of 0.25? Limit?', [
        ['Uncorrelated', T`$$12\%/\sqrt{9} = 4\%$$`],
        ['With correlation', T`$$12\%\cdot\sqrt{\tfrac19 + \tfrac89\cdot 0.25} = 12\%\cdot\sqrt{0.3333} = 6.9\%$$`],
        ['Limit', T`$$12\%\cdot\sqrt{0.25} = 6\%$$`]]],
      ['Two layers', 'Return before fees 16%. Funds: 2 and 20; fund of funds: 1 and 10 (on profit after its management fee). Net return?', [
        ['After the funds', T`$$16\% - 2\% - 20\%\cdot 14\% = 11.2\%$$`],
        ['After the fund of funds', T`$$11.2\% - 1\% - 10\%\cdot 10.2\% = 9.18\%$$`],
        ['Fees altogether', T`$$6.82\% = 43\%\text{ of the return}$$`]]],
      ['Netting', 'Three funds with 100 million each: +18, −12, +6 million (after management fee). Incentive fee 20%. How much is paid in a fund of funds, and how much in a multistrategy fund?', [
        ['Separately', T`$$0.2\cdot(18 + 6) = 4.8\text{ million}$$`],
        ['Netted', T`$$0.2\cdot(18 - 12 + 6) = 2.4\text{ million}$$`],
        ['Effective rate', T`$$4.8/12 = 40\%$$`]]],
      ['Buy or build', 'Own programme costs 1.8 million a year. Fund of funds: 0.8% and 5% on returns above the management fee; expected return arriving 7%. Break-even allocation?', [
        ['Proportional fee', T`$$0.8\% + 5\%\cdot(7\% - 0.8\%) = 1.11\%$$`],
        ['Break-even', T`$$1.8/0.0111 = 162\text{ million}$$`]]],
      ['Leverage limit', 'A multialternative fund of 200 million total assets: 30 million in arbitrage with borrowings of 24 million, 170 million elsewhere with borrowings of 34 million. Does it comply with 300% coverage?', [
        ['Debt', T`$$24 + 34 = 58\text{ million}$$`],
        ['Coverage', T`$$200/58 = 345\% > 300\%$$ so it complies.`],
        ['Alone', T`$$30/24 = 125\%$$: the arbitrage strategy could not do so by itself.`]]],
    ],
    mcq: [
      ['Volatility of an equally weighted portfolio of 25 uncorrelated funds, each with 15%:', ['3.0%', '0.6%', '15%', '5.0%'], 0, 'With uncorrelated funds, volatility falls with the root of the number: 15%/√25 = 3%.'],
      ['If correlations are positive, more and more funds:', ['reduce volatility only to a positive limit', 'eliminate volatility', 'increase volatility', 'do not change volatility at all'], 0, 'What the funds have in common cannot be diversified away. The limit is σ√ρ.'],
      ['Fee netting is typical of:', ['multistrategy funds', 'funds of funds', 'both', 'neither'], 0, 'There, one management company calculates the fee on the total result. In a fund of funds each manager charges for itself.'],
      ['Two funds with equal capital: +10% and −10% before a 20% incentive fee. Investor’s result in a fund of funds, ignoring other fees:', ['−1%', '0%', '−2%', '+1%'], 0, 'The winner keeps 8%, the loser brings −10%: the average is −1%, although before fees the result was zero.'],
      ['An advantage of funds of funds over multistrategy funds:', ['operational risk is spread', 'single layer of fees', 'faster reallocation', 'real-time view of positions'], 0, 'If one manager is fraudulent or fails, only a part is lost. The multistrategy fund stands or falls with one organisation.'],
      ['Tactical allocation of a fund of funds is hindered mainly by:', ['lock-ups and notice periods', 'too much transparency', 'high-water marks', 'low minimum investment'], 0, 'The manager wants to move, but the money may be withdrawn only on certain dates and after notice.'],
      ['What does a seeder receive in return for starting capital?', ['capacity and a share of the manager’s income', 'guaranteed return', 'voting right in the regulator', 'exemption from loss'], 0, 'The seeder bears the risk of the beginning and in return receives a share of revenue and access that others do not get later.'],
      ['A market-defensive fund of funds overweights:', ['macro and managed futures', 'event-driven and relative value', 'emerging market equity', 'distressed'], 0, 'These strategies tend to gain in long crises. Event-driven and relative value lose together with the market then.'],
      ['Survivorship bias in the returns of funds of funds, compared with databases of single funds, is:', ['smaller', 'larger', 'the same', 'always zero'], 0, 'If a single fund disappears from a database, its loss is still contained in the results of the funds of funds that held it.'],
      ['Which strategy fits least into a liquid form?', ['distressed debt', 'managed futures', 'equity long/short', 'global macro'], 0, 'Its securities can hardly be sold within a few days, as daily redemption would require.'],
      ['The 300% asset coverage rule means debt can be at most:', ['a third of assets', 'three times assets', 'half of assets', '30% of net assets only'], 0, 'Assets of at least three times the debt mean a debt of at most one third of assets.'],
      ['Symmetric (fulcrum) performance fee:', ['falls with underperformance as much as it rises with outperformance', 'is an option', 'has a high-water mark', 'is allowed only for hedge funds'], 0, 'Gain and loss of the fee mirror each other, so there is no free option for the manager.'],
    ],
    sum: {
      formulas: [['simple diversification', T`$\sigma_f/\sqrt{n}$`, 'zero correlation'], ['with correlation', T`$\sigma_f\sqrt{1/n + (1-1/n)\rho}$`, T`limit: $\sigma_f\sqrt{\rho}$`], ['two layers', 'fees applied one after the other', ''], ['break-even', 'cost of own team / proportional fee', '']],
      mistakes: [['More funds are always better.', 'Above 15–20 benefits hardly grow.'], ['The fund of funds’ fee is the only cost.', 'Underlying fees and lack of netting.'], ['Multistrategy = diversified in every respect.', 'One organisation.'], ['Liquid version = same return.', 'Usually lower.']],
      terms: [['access', 'possibility to invest in a sought-after manager'], ['managed account', 'investor keeps custody, manager trades'], ['sub-adviser', 'manager of a part of a larger fund'], ['UCITS', 'EU framework for regulated retail funds'], ['1940 Act', 'US law on investment companies'], ['NI 81-102', 'Canadian rules for investment funds']],
      goals: [['Functions, benefits, drawbacks', '<a href="#ff-what">Part 1</a>, T1, P1'], ['Fees and performance', '<a href="#ff-fee">Part 2</a>, T2, T4, P2–P3'], ['Multistrategy, own portfolio', '<a href="#ff-alt">Part 3</a>, T3, P4'], ['Liquid alternatives', '<a href="#ff-liq">Part 4</a>, T5, P5']],
      note: 'Status: this topic is in the Level I curriculum of 2026; according to the published 2027 list it moves out of Level I and is covered at Level II. Previous: <a href="#/caia1hf/equity">Equity Hedge Funds</a>. Next: <a href="#/caia1pe/assets">Private Equity Assets</a>.',
    },
    defs: { sp: ['Volatility of the portfolio', ''], sf: ['Volatility of one fund', ''], n: ['Number of funds', ''], r: ['Correlation between funds', ''] },
    symbols: [['\\sigma_p', 'sp'], ['\\sigma_f', 'sf'], ['n', 'n'], ['\\rho', 'r']],
    terms: [['on-site visit', 'Personal visit to the manager’s office.'], ['administrator', 'Independent firm calculating net asset value.'], ['custodian', 'Bank keeping the assets.'], ['style drift', 'Departure from the declared strategy.'], ['pyramid scheme', 'Old investors are paid from the money of new ones.'], ['notice', 'Announcement of redemption in advance.']],
  });
})();
