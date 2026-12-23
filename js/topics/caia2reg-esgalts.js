/* CAIA Level II · Ethics, Regulation, ESG · 4. ESG and Alternative Investments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), s1 = sp(n1), s2 = sp(n2);
  const br = (x, d = 0) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizClose(root) {
    const f = frame(root, 'Mine closure: the cost nobody shows in the first slide', 'The mine produces for years, then has to be closed and the land restored.');
    const c = slider(f.ctr, { label: 'Yearly cash flow (million)', min: 5, max: 60, step: 1, value: 30, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Life (years)', min: 5, max: 30, step: 1, value: 15, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Cost of closure (million)', min: 0, max: 200, step: 5, value: 80, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.04, max: 0.16, step: 0.005, value: 0.1, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Discount rate of the liability', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const A = c.value * (1 - (1 + r.value) ** -n.value) / r.value, a = d.value / (1 + r.value) ** n.value, b = d.value / (1 + g.value) ** n.value;
      f.plot.innerHTML = bars([['Value of production', A, C1], ['Closure at the project’s rate', a, MUTED], ['Closure at the liability’s rate', b, C2]].map(([x, v, k]) => ({ label: x, off: 0, w: Math.min(100, 100 * v / A), color: k, text: n1(v) })));
      f.out.innerHTML = `<span>Value with a properly discounted closure: <b>${n1(A - b)} million</b></span><span>Hidden by the high rate: <b>${n1(b - a)} million</b></span>`;
      explain(f.calc, [
        ['Value of production:', T`${c.value}\cdot\frac{1 - ${F(1 + r.value, 3)}^{-${n.value}}}{${F(r.value, 3)}} = ${F(A, 1)}`],
        ['Closure discounted as a risky income:', T`\frac{${d.value}}{${F(1 + r.value, 3)}^{${n.value}}} = ${F(a, 1)}`],
        ['As an almost certain liability:', T`\frac{${d.value}}{${F(1 + g.value, 3)}^{${n.value}}} = ${F(b, 1)}`],
        ['A certain outflow should not be discounted at a high rate: this makes it look small. Good practice: money set aside year by year in a separate account.', null],
      ]);
    }
    upd();
  }

  function vizRetro(root) {
    const f = frame(root, 'Energy retrofit of an office building', 'Income from saving energy, higher rent, and a better valuation. All amounts in millions.');
    const c = slider(f.ctr, { label: 'Cost of the retrofit', min: 0.5, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Energy saved per year', min: 0, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const g = slider(f.ctr, { label: 'Rent premium per year', min: 0, max: 1, step: 0.05, value: 0.1, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Share of the saving received by the owner', min: 0, max: 1, step: 0.1, value: 0.5, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Capitalisation rate afterwards (before: 5.0%)', min: 0.04, max: 0.055, step: 0.0005, value: 0.048, format: p2 }, upd);
    function upd() {
      const N = 5, V0 = N / 0.05, N1 = N + s.value * w.value + g.value, V1 = N1 / k.value, net = V1 - V0 - c.value, only = N1 / 0.05 - V0 - c.value, M = Math.max(10, Math.abs(net), Math.abs(only)), bar = x => x < 0 ? { off: 50 + 48 * x / M, w: -48 * x / M } : { off: 50, w: 48 * x / M };
      f.plot.innerHTML = bars([['Gain in total', net, C1], ['With unchanged capitalisation rate', only, C4]].map(([l, x, q]) => ({ label: l, ...bar(x), color: q, text: s1(x) })));
      f.out.innerHTML = `<span>Value: 100.0 → <b>${n1(V1)}</b></span><span>${net > 0 ? 'Worth it' : '<b>Not worth it</b>'}${net > 0 && only < 0 ? ', but only thanks to the better valuation' : ''}</span>`;
      explain(f.calc, [
        ['New net operating income:', T`5.0 + ${F(s.value, 2)}\cdot ${F(w.value, 1)} + ${F(g.value, 2)} = ${F(N1, 2)}`],
        ['New value:', T`\frac{${F(N1, 2)}}{${P(k.value, 2)}} = ${F(V1, 1)}`],
        ['Net gain:', T`${F(V1, 1)} - 100.0 - ${F(c.value, 1)} = ${F(net, 1)}`],
        ['Split incentive: the owner pays, the tenant saves on the bill. A “green lease” divides the saving.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'ESG as risk management: one fewer scandal', 'Portfolio of private companies. A scandal destroys a part of the value; screening reduces its frequency.');
    const n = slider(f.ctr, { label: 'Number of companies', min: 5, max: 40, step: 1, value: 12, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a scandal in 5 years', min: 0.01, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss of value', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Reduction of the probability', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cost (share of value)', min: 0, max: 0.02, step: 0.0005, value: 0.002, format: p2 }, upd);
    function upd() {
      const p2_ = p.value * (1 - q.value), any = x => 1 - (1 - x) ** n.value, sav = (p.value - p2_) * l.value, cost = 5 * c.value;
      f.plot.innerHTML = bars([['At least one scandal, before', any(p.value), C2], ['after', any(p2_), C1], ['Expected loss, before', p.value * l.value, C2], ['after', p2_ * l.value, C1]].map(([x, v, k]) => ({ label: x, off: 0, w: 100 * v, color: k, text: p1(v) })));
      f.out.innerHTML = `<span>Benefit in 5 years: <b>${p1(sav)}</b> of value, cost: <b>${p1(cost)}</b></span><span>${sav > cost ? 'Worth it in expected value' : '<b>Costs more than it saves</b>'}</span>`;
      explain(f.calc, [
        ['Probability of at least one scandal:', T`1 - (1 - ${F(p.value, 2)})^{${n.value}} = ${P(any(p.value), 0)}`],
        ['Expected loss avoided:', T`(${P(p.value, 0)} - ${P(p2_, 1)})\cdot ${P(l.value, 0)} = ${P(sav, 1)}`],
        ['Cost:', T`5\cdot ${P(c.value, 2)} = ${P(cost, 1)}`],
        ['This reasoning needs no values, only numbers: here ESG is a part of due diligence. The estimates themselves are uncertain.', null],
      ]);
    }
    upd();
  }

  function vizSpec(root) {
    const f = frame(root, 'Do speculators raise food prices?', 'Physical market and storage: a price above the fundamental one lasts only if somebody takes the surplus off the market.');
    const d = slider(f.ctr, { label: 'Buying pressure (% of price)', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Elasticity of demand', min: 0.05, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Elasticity of supply', min: 0, max: 1, step: 0.05, value: 0.1, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Storage and financing per year', min: 0.02, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const x = d.value * (e.value + s.value);
      f.plot.innerHTML = bars([['Price above fundamentals', d.value, C2], ['Yearly surplus to be stored (share of consumption)', x, C4], ['Cost of holding it for a year', c.value, MUTED]].map(([l, v, k]) => ({ label: l, off: 0, w: Math.min(100, 300 * v), color: k, text: p1(v) })));
      f.out.innerHTML = `<span>Surplus: <b>${p1(x)}</b> of yearly consumption</span><span>To keep the price there, stocks must grow by this amount year after year.</span>`;
      explain(f.calc, [
        ['Less demand and more supply at the higher price:', T`${P(d.value, 0)}\cdot(${F(e.value, 2)} + ${F(s.value, 2)}) = ${P(x, 1)}`],
        ['A futures position in itself does not take a single tonne off the market: for each buyer there is a seller. Buying the physical commodity does.', null],
        ['But if elasticities are very small, even small hoarding causes a large price movement: hence the caution of ESG investors with food. Empirical evidence on the effect of financial investors is mixed.', null],
      ]);
    }
    upd();
  }

  function vizLS(root) {
    const f = frame(root, 'Carbon footprint of a long-short fund', 'How should a short position be counted? Three answers for the same portfolio.');
    const l = slider(f.ctr, { label: 'Long exposure (% of capital)', min: 50, max: 200, step: 5, value: 130, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Short exposure', min: 0, max: 150, step: 5, value: 70, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Intensity of long positions (t/million)', min: 10, max: 400, step: 10, value: 90, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Intensity of short positions', min: 10, max: 800, step: 10, value: 320, format: n0 }, upd);
    function upd() {
      const L = l.value * a.value / 100, S = s.value * b.value / 100, R = [['Long only', L, C1], ['Gross (long + short)', L + S, C4], ['Net (long − short)', L - S, C2]], M = Math.max(...R.map(q => Math.abs(q[1])), 1), bar = x => x < 0 ? { off: 50 + 48 * x / M, w: -48 * x / M } : { off: 50, w: 48 * x / M };
      f.plot.innerHTML = bars(R.map(([x, v, k]) => ({ label: x, ...bar(v), color: k, text: s1(v) })));
      f.out.innerHTML = `<span>Net figure: <b>${L - S < 0 ? 'negative, “the fund removes carbon”?' : 'positive'}</b></span>`;
      explain(f.calc, [
        ['Long:', T`${F(l.value / 100, 2)}\cdot ${a.value} = ${F(L, 1)}\ \text{t per million of capital}`],
        ['Short:', T`${F(s.value / 100, 2)}\cdot ${b.value} = ${F(S, 1)}`],
        ['Net:', T`${F(L, 1)} - ${F(S, 1)} = ${F(L - S, 1)}`],
        ['A short position does not remove a gram of emissions from the air. For financial risk (carbon price) the net figure is informative; for responsibility long and short should be reported separately.', null],
      ]);
    }
    upd();
  }

  const vizNat = root => caseLab(root, 'E, S or G?', 'Natural resources and property.', [
    ['Methane leakage at gas wells is measured and stopped.', 0, '', 'Greenhouse gases: environment.'],
    ['The people who worked the land before the plantation receive no compensation.', 1, '', 'Indigenous and community rights: social.'],
    ['Licence for the quarry was obtained through a “consultant” paid in cash.', 2, '', 'Anti-corruption: governance.'],
    ['After the end of extraction the site is replanted.', 0, '', 'Decommissioning: environment.'],
    ['Subcontractors’ workers have no safety training.', 1, '', 'Labour, safety: social.'],
    ['Construction contracts are awarded by sealed bids.', 2, '', 'Transparency: governance.'],
    ['Tenants with children are systematically rejected.', 1, '', 'Discrimination: social.'],
  ], ['Environment', 'Social', 'Governance']);

  const vizHF = root => caseLab(root, 'How well does ESG fit the strategy?', '', [
    ['Fundamental long-short equity', 0, '', 'The underlying company is analysed: data can be built in, also in the short leg.'],
    ['Activist fund', 0, '', 'Ownership influence: pay, board, strategy.'],
    ['Trading of government bond futures', 2, '', 'No company, hardly any influence; at most country-level governance scores.'],
    ['Distressed debt, creditors’ committee', 0, '', 'Influence on restructuring, on jobs, on governance.'],
    ['Quantitative relative value with thousands of shares', 1, '', 'As a factor in the model, as data quality allows.'],
    ['High-frequency market making', 2, '', 'Holding period of seconds; the debate is about the stability of the market itself.'],
  ], ['Directly', 'Partly, as a data factor', 'Hardly']);

  KT.chapter({
    id: 'caia2reg/esgalts', level: 'C2',
    kicker: 'CAIA Level II · Ethics, Regulation, ESG',
    title: 'ESG and Alternative Investments',
    lead: 'A forest, a cotton futures contract, an office building, a short position and a buyout: ESG means something different in each. We go through the asset classes, calculate mine closure, retrofit and the value of avoided scandals, and ask how the owner’s control can be used.',
    tex: T`\text{benefit} = \htmlClass{c-beta}{\Delta p}\cdot\htmlClass{c-prem}{\text{loss of value}} - \text{cost}`,
    legend: [['c-beta', 'reduced probability of trouble'], ['c-prem', 'how much it would destroy']],
    story: [
      ['ea-nat', '<path d="M30 54 V38 L14 38 L30 12 L46 38 H30" fill="currentColor"/><path d="M64 54 V30 H108 V54 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M64 30 L86 14 L108 30" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Natural resources', 'Water, soil, people, licences'],
      ['ea-real', '<rect x="20" y="16" width="30" height="42" fill="currentColor"/><rect x="62" y="6" width="38" height="52" fill="none" stroke="currentColor" stroke-width="4"/><path d="M72 40 Q72 22 92 18 Q94 38 72 40" fill="var(--hero-accent)"/>', 'Commodities, property', 'Hoarding, energy, tenants'],
      ['ea-hf', '<path d="M12 40 L40 20 L68 32 L108 10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 46 L40 52 L68 44 L108 56" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Hedge funds', 'Transparency, short selling'],
      ['ea-pe', '<circle cx="60" cy="32" r="12" fill="var(--hero-accent)"/><path d="M60 4 V16 M60 48 V60 M24 32 H44 M76 32 H96 M34 8 L50 22 M86 8 L70 22 M34 56 L50 42 M86 56 L70 42" stroke="currentColor" stroke-width="5"/>', 'Private equity', 'Control over the whole process'],
    ],
    secs: [
      ['ea-theory', 'Theory', 'Theory: why is it different in alternatives?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>ESG</b><p>Environmental, social and governance factors in decisions.</p></div>
<div><b>Screening</b><p>Selecting or excluding by criteria.</p></div>
<div><b>Stakeholder</b><p>Everybody affected: employees, tenants, community, investors.</p></div>
<div><b>Reputational risk</b><p>Loss caused by a scandal.</p></div>
<div><b>Decommissioning</b><p>Closing a site and restoring the land.</p></div>
<div><b>Green lease</b><p>Lease that shares the cost and benefit of saving energy.</p></div>
<div><b>Stewardship</b><p>Responsible exercise of ownership.</p></div>
<div><b>Open Protocol</b><p>Uniform template for hedge funds’ risk reporting.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1758 the Quakers of Philadelphia decided that members must not take part in the slave trade: one of the first known exclusions for investment purposes. John Wesley’s sermon on money (1760) warned against earning at the expense of one’s neighbour’s health. For two centuries this was a question of conscience. In 2004, in a report called <i>Who Cares Wins</i>, banks and the United Nations turned the argument round: these factors belong to analysis because they influence value. Both reasons are alive today, and most disputes arise from mixing the two. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Two features distinguish alternatives from listed shares. <b>Less data:</b> private companies and funds are not obliged to publish. <b>More control:</b> a forest, a building or a 100% stake is really run by the owner, who can change things rather than just sell. So the question is not “what is the rating?” but “<b>what can we find out, and what can we change?</b>”</p>
<table class="t"><tr><th>Four goals of institutional investors</th><th>Type of argument</th></tr>
<tr><td>better risk-adjusted return</td><td>financial; evidence is mixed, best supported for lower company-specific risk</td></tr>
<tr><td>reducing reputational risk</td><td>financial</td></tr>
<tr><td>meeting stakeholders’ concerns</td><td>organisational (students, members)</td></tr>
<tr><td>doing the right thing</td><td>values</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The chapter is an advocate.</b> The curriculum itself says it presents ESG from a supportive viewpoint; the counter-arguments are in the next chapter.</p>
<p><b>2. Data are reliable.</b> No uniform standard, own questionnaires, few audits.</p>
<p><b>3. Cost pays back.</b> Data collection burdens small managers more.</p>
<p><b>4. What is important depends on place and asset.</b> For an American office building it is energy, for infrastructure in an emerging country governance and corruption.</p>
</div>`],
      ['ea-nat', 'Natural resources', 'Natural resources', T`
<viz nat>
<table class="t"><tr><th>Environment</th><th>Social</th><th>Governance</th></tr>
<tr><td>saving water, clean effluent</td><td>health and safety</td><td>compliance, subcontractors too</td></tr>
<tr><td>biodiversity, protected species</td><td>labour law, no child labour</td><td>cooperation with authorities and NGOs</td></tr>
<tr><td>preventing soil erosion</td><td>training for dangerous work</td><td>certificates (e.g. FSC for wood)</td></tr>
<tr><td>fewer greenhouse gases, safe chemicals</td><td>rights of employees and indigenous people</td><td>anti-corruption, anti-money-laundering</td></tr>
<tr><td>permits; plan for closure</td><td>ties with the community</td><td>audited, transparent reports</td></tr></table>
<viz close>`],
      ['ea-real', 'Commodities, property', 'Commodities and real estate', T`
<p><b>Commodity futures:</b> no ownership, no influence on production. Principles for a careful investor: never take delivery; only liquid contracts; avoid food if possible; expect hedge funds to disclose their strategy. <b>Physical commodity:</b> origin (conflict diamonds, gold), hoarding of scarce productive materials, money laundering. An alternative: owning the source (mine, field), where production can be supervised.</p>
<viz spec>
<h3>Property: the whole life cycle</h3>
<table class="t"><tr><th>Phase</th><th>Main issues</th></tr>
<tr><td>Land purchase, development</td><td>impact assessment, consultation, market-price compensation, avoiding forced resettlement; sealed bids; safety of construction workers; design for climate and earthquakes</td></tr>
<tr><td>Use</td><td>energy, water, waste (metering); fair treatment of tenants; healthy indoor environment; workers of suppliers</td></tr>
<tr><td>End of life</td><td>renovate, convert or demolish? effect on affordability; pre-demolition audit, hazardous materials, recycling, restoring the land</td></tr></table>
<p>Buildings and construction account for over a third of the world’s energy use and nearly 40% of its carbon dioxide emissions, so the weight here is on E.</p>
<viz retro>
<div class="fgrid"><div class="fcard"><span class="flabel">Gain of a retrofit</span>$$\frac{NOI_1}{c_1} - \frac{NOI_0}{c_0} - C$$</div><div class="fcard"><span class="flabel">Value of prevention</span>$$(p_0 - p_1)\cdot L - C$$</div></div>`],
      ['ea-hf', 'Hedge funds', 'Hedge funds', T`
<viz hf>
<table class="t"><tr><th>Technique</th><th>Objection</th><th>Counter-argument</th></tr>
<tr><td>Short selling</td><td>profits from others’ loss, may worsen a decline</td><td>reveals fraud, improves price discovery; most research supports it</td></tr>
<tr><td>Leverage</td><td>systemic risk</td><td>with limits, an instrument of low-risk strategies</td></tr>
<tr><td>Derivatives</td><td>opaque</td><td>hedging</td></tr>
<tr><td>High-frequency trading</td><td>short-termism, instability</td><td>liquidity, smaller spreads</td></tr></table>
<viz ls>
<p><b>Governance of the fund itself</b> is the most important ESG question for hedge funds: independent directors, valuation, conflicts of interest, treatment of investors. <b>Transparency:</b> investors need risk data, the manager protects positions; the compromise is a uniform aggregate report (Open Protocol: exposures, leverage, liquidity, counterparties). Institutional investors expect more here than most managers offered for a long time: this gap is itself a business opportunity.</p>`],
      ['ea-pe', 'Private equity', 'Private equity', T`
<deal pe>
<table class="t"><tr><th>Within the management firm</th><th>Content</th></tr>
<tr><td>1. Formal commitment</td><td>from the top; money, people, training; written in the fund documents</td></tr>
<tr><td>2. Goals and measures</td><td>concrete, achievable, tied to incentives</td></tr>
<tr><td>3. Dialogue</td><td>with investors, portfolio companies, other stakeholders, early and regularly</td></tr></table>
<table class="t"><tr><th>Investment process</th><th>What happens?</th></tr>
<tr><td>Due diligence</td><td>checklist, exclusions; deeper examination of material issues; own expert or consultant</td></tr>
<tr><td>Decision and contract</td><td>on the agenda of the investment committee; conditions, action plan and reporting duty in the contract</td></tr>
<tr><td>Ownership</td><td>regular item of the board, uniform measures, yearly evaluation; at exit it is part of the story</td></tr></table>
<viz tail>
<p><b>What do investors ask most often?</b> Is there an ESG policy and a person responsible, a code of ethics, litigation, diversity, workforce data, environmental policy, carbon footprint, data protection incidents, accidents at work.</p>
<p>Value creation in portfolio companies: <a href="#/caia1pe/buyout">Leveraged Buyouts</a>.</p>`],
      ['ea-prac', 'In practice', 'How is it done in practice? ESG due diligence of a food company', T`
<ol class="steps">
<li><b>The target</b><span class="who">buyout fund</span><p>Producer of frozen vegetables, 900 employees, offer price 140 million.</p></li>
<li><b>Material issues</b><span class="who">ESG officer</span><p>Not forty, only five: water, refrigerants, seasonal workers, food safety, soil contamination on the old site.</p></li>
<li><b>Data</b><p>Three years of bills, accident log, laboratory reports; no uniform system: site visit.</p></li>
<li><b>Findings</b><p>The coolant will be banned in four years: replacement costs 6 million. Contaminated soil: 2 to 5 million. Overtime unpaid.</p></li>
<li><b>Into the price</b><p>5.2 million (present value) deducted; seller’s guarantee for the soil up to 5 million; overtime is settled before closing.</p></li>
<li><b>Plan for the first 100 days</b><p>Heat recovery: costs 1.8 million, saves 0.5 million a year. Accident target: half in two years.</p></li>
<li><b>Board</b><p>Five measures quarterly, one page. A tenth of the management’s bonus depends on them.</p></li>
<li><b>Exit</b><p>The buyer, a listed company, receives four years of audited data: due diligence is faster by three weeks.</p></li>
</ol>`],
    ],
    deals: { pe: { w: 740, h: 170, aria: 'ESG in the private equity process', nodes: { D: { x: 95, y: 65, label: 'Due diligence', sub: 'risks, costs', kind: 'mkt', w: 140 }, K: { x: 370, y: 65, label: 'Contract', sub: 'conditions, plan', kind: 'bank', w: 150 }, O: { x: 645, y: 65, label: 'Ownership', sub: 'board, measures', kind: 'me', w: 140 } }, edges: [{ from: 'D', to: 'K', label: 'price, guarantee', color: 'c1' }, { from: 'K', to: 'O', label: 'targets', color: 'c3' }], caption: 'A problem discovered in due diligence becomes a price reduction, one written in the contract becomes a duty, and one left to ownership becomes our cost.' } },
    viz: { nat: vizNat, close: vizClose, spec: vizSpec, retro: vizRetro, hf: vizHF, ls: vizLS, tail: vizTail },
    qa: [
      ['Explain why ESG integration differs between private equity and commodity futures.', 'In private equity the fund controls the company: it can examine issues in due diligence, write them into the contract and follow them on the board. A futures contract gives no ownership and no influence on production; the investor can only choose liquid contracts, avoid delivery and exclude sensitive commodities. Where control is missing, exclusion remains.', ['control', 'three phases', 'no influence through futures']],
      ['Discuss the arguments on short selling from an ESG point of view.', 'Against: it profits from the decline of a company, may strengthen panic, and some investors are not allowed to do it. For: it reveals overvaluation and fraud, supports price discovery and liquidity, and can be used against companies with poor governance. Most research supports the latter. In reports long and short positions should be shown separately, since a short does not reduce emissions.', ['against', 'for', 'separate reporting']],
      ['Describe the challenges of ESG in alternative investments.', 'Adoption: managers lag behind the demand of institutions. Lack of standards: ratings and frameworks were made for large listed companies, and private data are missing or not comparable. Cost: own data collection, experts and reports, which burden small managers more.', ['adoption', 'standards, data', 'cost']],
      ['What is the split incentive in real estate, and how can it be resolved?', 'The owner pays for the energy investment while the tenant enjoys lower bills, so neither has a reason to act. Solutions: a green lease sharing cost and savings, rent including energy, metering and publishing consumption, or a higher valuation and rent premium that reward the owner.', ['owner pays, tenant saves', 'green lease', 'metering']],
      ['How should the ESG culture of a private equity firm be built up?', 'Formal commitment of the leadership with resources; concrete goals and measures linked to incentives; communication with investors, portfolio companies and others. Then the investment process: due diligence, contract, ownership. Without the first, the rest becomes a box-ticking exercise.', ['leadership', 'measures', 'communication']],
    ],
    probs: [
      ['Closure cost (3 points)', 'Closing a mine costs 120 million in 20 years. Present value at 11% and at 3%? Which one do you recommend?', [
        ['11%', T`$$120/1.11^{20} = 14.9$$`],
        ['3%', T`$$120/1.03^{20} = 66.4$$`],
        ['Recommendation', 'The low rate: this is a nearly certain liability, not a risky income.']]],
      ['Retrofit (4 points)', 'Net operating income 8.0 million, capitalisation rate 6.0%. A retrofit of 9 million raises income to 8.3 million, and the rate falls to 5.8%. Net gain? And with an unchanged rate?', [
        ['Before', T`$$8.0/0.06 = 133.3$$`],
        ['After', T`$$8.3/0.058 = 143.1;\quad 143.1 - 133.3 - 9 = +0.8$$`],
        ['Unchanged rate', T`$$8.3/0.06 = 138.3;\quad 138.3 - 133.3 - 9 = -4.0$$`]]],
      ['Prevention (3 points)', 'Portfolio of 300 million in 10 companies; probability of a serious incident 8% per company in five years, average loss 50%. A programme of 0.6 million a year reduces the probability to 5%. Is it worth it?', [
        ['Avoided loss', T`$$300\cdot(8\% - 5\%)\cdot 50\% = 4.5\ \text{million}$$`],
        ['Cost', T`$$5\cdot 0.6 = 3.0\ \text{million}$$`],
        ['Decision', 'Worth it in expected value (undiscounted); the tail also becomes thinner.']]],
      ['Long-short footprint (3 points)', 'Long 140% with intensity 60, short 60% with intensity 250. Long, gross and net figures? Which claim is misleading?', [
        ['Long, short', T`$$84;\quad 150$$`],
        ['Gross, net', T`$$234;\quad -66$$`],
        ['Misleading', '“Our fund has negative emissions”: shorting removes no carbon.']]],
      ['Recommend (4 points)', 'A foundation wants wheat exposure and has an ESG policy. Physical storage, futures, or a stake in a farm? Give two arguments for each side.', [
        ['Storage', 'Takes grain off the market, may cause scarcity; origin is uncertain. Not recommended.'],
        ['Futures', 'Liquid, no delivery; but no influence, and the effect on food prices is disputed.'],
        ['Farm', 'Supervision over soil, water and labour; but illiquid, and it demands expertise.'],
        ['Recommendation', 'Farm for the long term if the size allows it; otherwise liquid futures, without delivery.']]],
    ],
    vignette: '<p><b>Case.</b> The Ostrava Foundation reviews four alternative holdings according to its new ESG policy. Adviser Bronagh Tyrell reports.</p><p>(1) <b>Copper mine</b>: closure in 12 years, estimated cost 60 million; the manager discounts it at 12%. (2) <b>Office building</b>: net income 6 million, capitalisation rate 6%. A retrofit of 5 million would raise income by 0.12 million and lower the rate to 5.7%. Tenants pay the energy bills. (3) <b>Long-short equity fund</b>: long 120% (intensity 100), short 50% (intensity 300); its brochure says “carbon-negative portfolio”. (4) <b>Buyout fund</b>: ESG policy of one page, nobody responsible, no measures.</p><p>A board member proposes selling the mine “so as to have nothing to do with it”, and buying physical cocoa as an inflation hedge.</p>',
    mcq: [
      ['Present value of the closure cost at 3% is about:', ['42 million', '15 million', '60 million', '84 million'], 0, '60/1.03¹² = 42.1; at 12% only 15.4.'],
      ['The manager’s discount rate of 12%:', ['understates the liability', 'overstates it', 'is right because mining is risky', 'has no effect'], 0, '60 million in 12 years are 15 million at 12%, but 42 million at 3%. The obligation is certain and therefore should be discounted at a low rate.'],
      ['Net gain of the retrofit:', ['about +2.4 million', 'about −3.0 million', 'about +7.4 million', '0'], 0, '6.12/0.057 = 107.4; less 100 and 5.'],
      ['The most important obstacle to the retrofit in the building:', ['split incentive between owner and tenants', 'lack of a carbon tax only', 'too low capitalisation rate', 'short selling'], 0, 'The owner pays for the conversion, while tenants save the energy. Each would benefit from the other acting.'],
      ['Net intensity of the long-short fund:', ['−30', '270', '120', '+30'], 0, '120 − 150.'],
      ['The claim “carbon-negative” is:', ['misleading, as a short removes no emissions', 'correct', 'correct if audited', 'required by law'], 0, 'Short selling a share does not close a chimney. Gross emissions financed remain.'],
      ['The first step for the buyout fund:', ['formal commitment and a person responsible', 'selling all companies', 'publishing a rating', 'a new logo'], 0, 'Without someone responsible, a page of paper has no effect. Measures and figures build on this.'],
      ['Selling the mine:', ['ends the foundation’s influence, while the damage may continue', 'reduces the mine’s emissions', 'is required by fiduciary duty', 'reduces the closure cost'], 0, 'The mine will continue under another owner, perhaps with less care. For the environment nothing has been gained.'],
      ['Buying physical cocoa raises the concern of:', ['hoarding a food product and its origin', 'high-frequency trading', 'leverage of the seller', 'lease contracts'], 0, 'Storing food can drive up prices, and with cocoa child labour is an issue. Futures would not tie up any goods.'],
      ['Which hedge fund strategy is the least suitable for company-level ESG analysis?', ['government bond futures', 'activist', 'long-short equity', 'distressed debt'], 0, 'There is no company to be examined. Only the state as a whole can be judged.'],
      ['The Open Protocol serves:', ['uniform aggregate risk reporting of hedge funds', 'publishing every position daily', 'rating of buildings', 'emission trading'], 0, 'It lets investors add up exposures of several funds without individual positions becoming visible.'],
      ['For infrastructure in an emerging country the emphasis is usually on:', ['governance and social issues', 'rent premium', 'short selling', 'indoor air quality only'], 0, 'Permits, corruption, resettlement and working conditions decide on success there more often than technology.'],
    ],
    sum: {
      formTitle: 'ESG by asset class', formHead: ['Asset', 'Main issue', 'Investor’s tool'],
      formulas: [['Natural resources', 'water, soil, community, closure', 'ownership, certificates'], ['Commodity futures', 'food prices, volatility', 'choice of contract, exclusion'], ['Physical commodities', 'origin, hoarding, money laundering', 'traceability'], ['Property', 'energy, tenants, demolition', 'retrofit, green lease'], ['Hedge fund', 'governance, transparency', 'due diligence, reporting'], ['Private equity', 'whole operation', 'contract, board']],
      mistakes: [['One checklist for everything.', 'Material issues differ by asset.'], ['Selling = solving.', 'The new owner may be worse.'], ['Closure is far away, so it costs little.', 'Only at a wrong discount rate.'], ['A short position is green.', 'It does not remove emissions.']],
      terms: [['effluent', 'liquid waste discharged'], ['gentrification', 'improvement that displaces poorer residents'], ['graywater', 'lightly used water that can be reused'], ['sin stocks', 'tobacco, alcohol, gambling, weapons'], ['FSC', 'certificate of sustainable forestry'], ['divestment', 'selling for ethical reasons']],
      goals: [['Natural resources', '<a href="#ea-nat">Part 1</a>, P1'], ['Commodities and property', '<a href="#ea-real">Part 2</a>, T4, P2, P5'], ['Hedge funds', '<a href="#ea-hf">Part 3</a>, T2, P4'], ['Private equity', '<a href="#ea-pe">Part 4</a>, T1, T5, P3']],
      note: 'Previous: <a href="#/caia2reg/regulation">Global Regulation</a>. Next: <a href="#/caia2reg/esg">ESG Analysis and Application</a>. Related: <a href="#/cfa2corp/esg">ESG and governance (CFA)</a>.',
    },
    defs: { N0: ['Net operating income before', ''], N1: ['Net operating income after', ''], c0: ['Capitalisation rate before', ''], c1: ['Capitalisation rate after', ''], C: ['Cost', ''], p0: ['Probability of trouble before', ''], p1: ['Probability after', ''], L: ['Loss of value', ''] },
    symbols: [['NOI_0', 'N0'], ['NOI_1', 'N1'], ['c_0', 'c0'], ['c_1', 'c1'], ['C', 'C'], ['p_0', 'p0'], ['p_1', 'p1'], ['L', 'L']],
    terms: [['capitalisation rate', 'Net operating income / value of the property.'], ['price discovery', 'Process by which prices absorb information.'], ['effluent', 'Liquid waste discharged.'], ['impact assessment', 'Examination of consequences before the decision.'], ['investment committee', 'Body deciding on purchases.'], ['hazardous materials', 'E.g. asbestos, lead.']],
  });
})();
