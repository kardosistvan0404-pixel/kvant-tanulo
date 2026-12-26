/* CAIA Level II · Ethics, Regulation, ESG · Global Regulation Today (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), s1 = sp(n1);

  function vizLev(root) {
    const f = frame(root, 'Leverage limit of loan-originating funds (AIFMD II)', 'Exposure measured by the commitment method, compared with net assets.');
    const n = slider(f.ctr, { label: 'Net assets (million euros)', min: 50, max: 1000, step: 10, value: 200, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Borrowed money (million)', min: 0, max: 2000, step: 10, value: 180, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Fund (1: closed-end, 2: open-ended)', min: 1, max: 2, step: 1, value: 2, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loss on the loans', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const lim = o.value === 1 ? 3 : 1.75, x = (n.value + b.value) / n.value, max = (lim - 1) * n.value, loss = (n.value + b.value) * l.value / n.value;
      f.plot.innerHTML = bars([['Exposure / net assets', x, x > lim ? C2 : C1], ['Limit', lim, MUTED]].map(([a, v, c]) => ({ label: a, off: 0, w: Math.min(100, 25 * v), color: c, text: p0(v) })));
      f.out.innerHTML = `<span><b>${x > lim ? 'Limit exceeded' : 'Within the limit'}</b></span><span>Largest amount of borrowing: <b>${n0(max)} million</b></span><span>Loss of investors: <b>${p0(Math.min(1, loss))}</b></span>`;
      explain(f.calc, [
        ['Exposure:', T`\frac{${n.value} + ${b.value}}{${n.value}} = ${P(x, 0)}`],
        ['Largest borrowing:', T`(${F(lim, 2)} - 1)\cdot ${n.value} = ${F(max, 0)}`],
        ['A loss on the loans is multiplied by leverage:', T`${P(l.value, 0)}\cdot ${F(x, 2)} = ${P(loss, 0)}`],
        ['The limit is stricter for open-ended funds: redemption and leverage together force sales.', null],
      ]);
    }
    upd();
  }

  function vizSwing(root) {
    const f = frame(root, 'Swing pricing: who pays for the exit?', 'Net asset value 100 per unit, fund of 500 million. Large redemptions force sales.');
    const r = slider(f.ctr, { label: 'Net redemptions (million)', min: 0, max: 250, step: 5, value: 40, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of forced sale', min: 0, max: 0.1, step: 0.0025, value: 0.015, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Swing factor', min: 0, max: 0.1, step: 0.0025, value: 0.015, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Gate: at most this share may leave', min: 0.02, max: 1, step: 0.02, value: 1, format: p0 }, upd);
    function upd() {
      const q = Math.min(r.value, 500 * g.value), cost = q * c.value, lv = q * s.value, st = lv - cost, stay = 500 - q;
      const M = Math.max(0.5, cost, lv), bar = x => x < 0 ? { off: 50 + 48 * x / M, w: -48 * x / M } : { off: 50, w: 48 * x / M };
      f.plot.innerHTML = bars([['Those who leave', -lv, C1], ['Those who stay', st, C2]].map(([x, v, k]) => ({ label: x, ...bar(v), color: k, text: sp(n2)(v) })));
      f.out.innerHTML = `<span>Paid out: <b>${n0(q)} million</b> at <b>${n2(100 * (1 - s.value))}</b> per unit</span><span>Effect on the value of those who stay: <b>${sp(p2)(st / stay)}</b></span>`;
      explain(f.calc, [
        ['Cost of selling:', T`${F(q, 0)}\cdot ${P(c.value, 2)} = ${F(cost, 2)}\ \text{million}`],
        ['Borne by those who leave because of the lower price:', T`${F(q, 0)}\cdot ${P(s.value, 2)} = ${F(lv, 2)}`],
        ['If the swing factor equals the true cost, nobody has a reason to run first.', T`${F(lv, 2)} - ${F(cost, 2)} = ${F(st, 2)}`],
        ['The gate does not distribute the cost, it buys time.', null],
      ]);
    }
    upd();
  }

  function vizRun(root) {
    const f = frame(root, 'Why do investors run?', 'Open-ended fund with illiquid assets. Value received if the given share of the others leave.');
    const l = slider(f.ctr, { label: 'Liquid assets', min: 0.02, max: 0.6, step: 0.02, value: 0.15, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Discount on forced sale', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Early withdrawal penalty (fee, swing)', min: 0, max: 0.3, step: 0.01, value: 0, format: p0 }, upd);
    function upd() {
      const val = x => { const need = x * (1 - e.value), sold = Math.max(0, need - l.value) / Math.max(0.01, 1 - d.value), rest = 1 - Math.min(need, l.value) - sold; return rest <= 0 ? 0 : rest / (1 - x); }, X = linspace(0, 0.95, 95), run = X.find(x => val(x) < 1 - e.value);
      draw(f.plot, { height: 200, x: { domain: [0, 0.95], label: 'Share of investors who leave', format: p0 }, y: { domain: [0, 1.3], label: 'Value received per unit', format: p0 }, legend: [{ label: 'if I stay', color: C2 }, { label: 'if I leave', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(1.3, val(x))]), color: C2, width: 3 }, { type: 'hline', value: 1 - e.value, color: C1 }] });
      f.out.innerHTML = `<span>From this share of leavers it is better to run: <b>${run === undefined ? 'never' : p0(run)}</b></span>`;
      explain(f.calc, [
        ['Those who leave receive:', T`1 - ${F(e.value, 2)} = ${P(1 - e.value, 0)}`],
        ['Example with 30% leaving: assets to be sold:', T`\frac{\max(0.3\cdot ${F(1 - e.value, 2)} - ${F(l.value, 2)},\,0)}{1 - ${F(d.value, 2)}} = ${P(Math.max(0, 0.3 * (1 - e.value) - l.value) / (1 - d.value), 1)}`],
        ['Those who stay then have:', T`${P(val(0.3), 1)}`],
        ['The same logic as a bank run. Liquidity management tools remove the first-mover advantage: raise the penalty and look at the intersection.', null],
      ]);
    }
    upd();
  }

  function vizBank(root) {
    const f = frame(root, 'What does a bank need for a crypto position?', 'Basel rule: unhedgeable crypto assets (group 2b) carry a risk weight of 1,250%.');
    const x = slider(f.ctr, { label: 'Exposure (million)', min: 0, max: 200, step: 5, value: 50, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Risk weight', min: 0, max: 12.5, step: 0.25, value: 12.5, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Capital requirement', min: 0.08, max: 0.16, step: 0.005, value: 0.08, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tier 1 capital (billion)', min: 1, max: 50, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const rwa = x.value * w.value, c = rwa * k.value, lim = 10 * t.value;
      f.plot.innerHTML = bars([['Exposure', x.value, C4], ['Capital needed', c, C2], ['1% limit', lim, MUTED]].map(([a, v, q]) => ({ label: a, off: 0, w: Math.min(100, 100 * v / Math.max(x.value, c, lim, 1)), color: q, text: n0(v) + ' m' })));
      f.out.innerHTML = `<span>Capital per unit of exposure: <b>${p0(w.value * k.value)}</b></span><span>${x.value > lim ? '<b>Above the 1% limit</b>' : 'Within the 1% limit'}</span>`;
      explain(f.calc, [
        ['Risk-weighted asset:', T`${x.value}\cdot ${P(w.value, 0)} = ${F(rwa, 0)}\ \text{million}`],
        ['Capital:', T`${F(rwa, 0)}\cdot ${P(k.value, 1)} = ${F(c, 0)}\ \text{million}`],
        ['With 1,250% and 8%:', T`12.5\cdot 0.08 = 1`],
        ['So each unit is financed by the bank’s own capital: not a ban, but it amounts to one.', null],
      ]);
    }
    upd();
  }

  function vizRet(root) {
    const f = frame(root, 'Retention: skin in the game', 'The fund originates loans and sells them. It must keep at least 5% (AIFMD II).');
    const v = slider(f.ctr, { label: 'Loans originated (million)', min: 50, max: 2000, step: 50, value: 500, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Retained part', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Default rate', min: 0, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Origination fee', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const L = v.value * d.value * (1 - r.value), own = L * k.value, fee = v.value * g.value, bad = v.value * 0.02 * (1 - r.value) * k.value, M = Math.max(fee, own, 0.1);
      f.plot.innerHTML = bars([['Origination fee', fee, C3], ['Own loss', own, C2]].map(([a, x, q]) => ({ label: a, off: 0, w: 100 * x / M, color: q, text: n2(x) + ' m' })));
      f.out.innerHTML = `<span>Retained: <b>${n0(v.value * k.value)} million</b></span><span>${k.value >= 0.05 ? 'Meets the 5% rule' : '<b>Below the 5% rule</b>'}</span>`;
      explain(f.calc, [
        ['Loss on all loans:', T`${v.value}\cdot ${P(d.value, 0)}\cdot(1 - ${F(r.value, 2)}) = ${F(L, 1)}`],
        ['Borne by the originator:', T`${F(L, 1)}\cdot ${P(k.value, 0)} = ${F(own, 2)}`],
        ['Cost of careless lending (2 points more defaults):', T`${v.value}\cdot 2\%\cdot ${F(1 - r.value, 2)}\cdot ${P(k.value, 0)} = ${F(bad, 2)}`],
        ['Compare it with the fee: with a small retained part the fee is still a stronger incentive than the loss.', null],
      ]);
    }
    upd();
  }

  const vizState = root => caseLab(root, 'What is its status?', 'State of affairs on 22 December 2026, according to our sources.', [
    ['Private Fund Adviser Rules of the SEC (2023): quarterly statements, ban on preferential treatment.', 3, '', 'Vacated in full by the Fifth Circuit in June 2024.'],
    ['Raising the Form PF threshold from 150 million to 1 billion (April 2026).', 1, '', 'A proposal only: the present rule applies until it is adopted.'],
    ['GENIUS Act: framework for payment stablecoins in the United States.', 0, '', 'Enacted; the implementing rules are delayed.'],
    ['CLARITY Act: market structure of digital assets.', 2, '', 'Not a law: the procedural vote in the Senate failed in September 2026.'],
    ['AIFMD II: leverage limit for loan-originating funds.', 0, '', 'In force; the transposition deadline was 16 April 2026.'],
    ['MiCA: uniform licence for crypto service providers in the European Union.', 0, '', 'Applies; the transitional period ended in July 2026.'],
  ], ['In force', 'Proposal', 'Rejected or stalled', 'Annulled']);

  const vizFail = root => caseLab(root, 'Which market failure does it treat?', '', [
    ['Uniform disclosure of fees and risks.', 0, '', 'Information asymmetry.'],
    ['Leverage limit, capital for systemically important institutions.', 1, '', 'Externality: others also pay for a failure.'],
    ['Ban on market manipulation and insider trading.', 2, '', 'Abuse of power.'],
    ['Swing pricing.', 1, '', 'Those who leave impose the cost on the others.'],
    ['Labels for sustainable funds.', 0, '', 'Against greenwashing: information.'],
    ['Compulsory independent custodian for crypto assets.', 0, '', 'The client cannot check whether the assets exist.'],
  ], ['Information asymmetry', 'Externality', 'Market power, abuse']);

  KT.chapter({
    id: 'caia2reg/regulation27', level: 'C2',
    kicker: 'CAIA Level II · Ethics, Regulation, ESG · New chapter',
    title: 'Global Regulation Today',
    lead: 'Rules around private funds have moved: an annulled American package, a European leverage limit for loan funds, retail investors at the door of private markets, and crypto between two legal worlds. We separate what is law from what is only a proposal, and calculate how the new tools work.',
    tex: T`\frac{\text{assets}}{\text{net assets}} \le \htmlClass{c-beta}{300\%}\ \text{closed},\quad \htmlClass{c-prem}{175\%}\ \text{open}`,
    legend: [['c-beta', 'capital cannot leave'], ['c-prem', 'capital can leave']],
    story: [
      ['r7-pf', '<rect x="30" y="6" width="60" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 20 H78 M42 32 H78 M42 44 H62" stroke="var(--hero-accent)" stroke-width="5"/>', 'Private funds, Form PF', 'Law, proposal, annulled'],
      ['r7-eu', '<path d="M10 52 H110" stroke="currentColor" stroke-width="4"/><rect x="26" y="14" width="24" height="38" fill="currentColor"/><rect x="70" y="28" width="24" height="24" fill="var(--hero-accent)"/>', 'AIFMD II and UCITS', 'Leverage, liquidity tools'],
      ['r7-sus', '<path d="M60 56 V30 M60 34 Q34 34 30 10 Q58 8 60 34 M60 40 Q84 40 92 18 Q66 16 60 40" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M36 58 H84" stroke="currentColor" stroke-width="5"/>', 'Sustainability rules', 'Labels and reports'],
      ['r7-dig', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="78" cy="32" r="22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Digital assets', 'MiCA, GENIUS, Basel'],
    ],
    secs: [
      ['r7-theory', 'Theory', 'Theory: when is a rule justified?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Law, proposal, agreement</b><p>Three different states; only the first is binding.</p></div>
<div><b>Commitment method</b><p>Leverage after netting and hedging.</p></div>
<div><b>Swing pricing</b><p>The price is adjusted so that those who leave pay the trading cost.</p></div>
<div><b>Redemption gate</b><p>Upper limit on redemptions in a period.</p></div>
<div><b>Risk retention</b><p>The originator keeps a part of the loans.</p></div>
<div><b>Risk weight</b><p>Multiplier of the exposure in the capital requirement.</p></div>
<div><b>Greenwashing</b><p>Appearing more sustainable than in reality.</p></div>
<div><b>Regulatory arbitrage</b><p>Moving an activity to where rules are lighter.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In December 2022 a large American private property fund limited withdrawals: more investors wanted to leave than the 5% a quarter written into its terms. Nothing illegal happened; the gate worked as described. Yet it became front-page news, because the buyers were no longer pension funds but doctors and teachers. The case showed the question of this decade: what happens to the old bargain (“few rules, expert investors”) when retail investors arrive at private markets? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>For every rule ask <b>which market failure it treats</b>: information asymmetry (disclosure), externality (capital, leverage and liquidity rules), or abuse of power (fair trading). If none, the rule probably protects somebody’s position. The recurring trade-off: <b>retail access is widening while the asset remains illiquid</b>; hence the emphasis on liquidity management and valuation.</p>
<viz fail>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Investors process what is disclosed.</b> With too much data they do not.</p>
<p><b>2. Leverage measures risk.</b> A well-hedged strategy can show a high ratio, an unhedged one a low ratio.</p>
<p><b>3. Countries cooperate.</b> Otherwise the activity moves to where it is cheaper.</p>
<p><b>4. This is a snapshot.</b> Legal status as of 22 December 2026, from official and law firm sources, partly secondary. For the exam the curriculum’s state counts, for decisions the current law.</p>
</div>`],
      ['r7-pf', 'Private funds', 'United States: Form PF and private funds', T`
<viz state>
<table class="t"><tr><th>Area</th><th>State</th></tr>
<tr><td>Private Fund Adviser Rules (2023)</td><td><b>annulled</b> in full by the Fifth Circuit, June 2024</td></tr>
<tr><td>Form PF, amendments of 2024</td><td>compliance postponed to 1 July 2027</td></tr>
<tr><td>Form PF, proposal of April 2026</td><td>threshold from 150 million to 1 billion; large hedge fund adviser from 1.5 to 10 billion: <b>only a proposal</b></td></tr>
<tr><td>Alternatives in retirement plans, 401(k)</td><td>according to a secondary source a final rule was published in December 2026: procedural protection for a trustee who selects carefully</td></tr></table>
<p><b>Why does the threshold matter?</b> The aim of Form PF is to map systemic risk. If the threshold is raised, fewer firms report, but most of the assets remain covered, because assets are concentrated. The question is the same as in every reporting duty: how much additional information does the last small firm supply, and at what cost?</p>
<viz run>`],
      ['r7-eu', 'AIFMD, UCITS', 'Europe: AIFMD II and UCITS', T`
<viz lev>
<table class="t"><tr><th>AIFMD II</th><th>Rule</th></tr>
<tr><td>loan-originating fund, leverage</td><td>closed-end at most 300%, open-ended 175%</td></tr>
<tr><td>retention</td><td>at least 5% of the nominal value of the loans transferred</td></tr>
<tr><td>open-ended funds</td><td>at least two liquidity management tools from a common list</td></tr>
<tr><td>local presence</td><td>at least two full-time managers resident in the Union</td></tr>
<tr><td>transposition</td><td>16 April 2026; some secondary rules only after October 2027</td></tr></table>
<viz swing>
<viz ret>
<div class="fgrid"><div class="fcard"><span class="flabel">Largest borrowing</span>$$B_{max} = (L - 1)\cdot N$$</div><div class="fcard"><span class="flabel">Loss of investors</span>$$\frac{\Delta N}{N} = \ell\cdot\frac{N + B}{N}$$</div></div>
<p>The rules on liquidity tools were introduced for <b>UCITS</b> funds at the same time. The United Kingdom goes its own way since leaving the Union: it plans size categories based on net assets.</p>`],
      ['r7-sus', 'Sustainability', 'Sustainability rules', T`
<table class="t"><tr><th>Rule (EU)</th><th>Addressed to</th><th>Essence</th></tr>
<tr><td>Disclosure regulation (SFDR)</td><td>fund managers</td><td>Article 6: no claim; Article 8: promotes such characteristics; Article 9: sustainable investment is the objective. On the revision (SFDR 2.0: transition, ESG and sustainable categories, at least 70% in line with the goal) a provisional agreement was reached in November 2026; application around 2029 at the earliest</td></tr>
<tr><td>Taxonomy</td><td>companies, funds</td><td>which activity counts as environmentally sustainable</td></tr>
<tr><td>Corporate reporting (CSRD)</td><td>large companies</td><td>double materiality; after the simplification only above 1,000 employees and 450 million euros of revenue</td></tr>
<tr><td>Guidelines on fund names</td><td>fund managers</td><td>with “sustainable” in the name at least 80% must meet the objective</td></tr></table>
<p><b>Different directions:</b> in the United States the federal climate disclosure rule of 2024 never took effect, and in May 2026 its withdrawal was proposed; meanwhile 35 jurisdictions have adopted the international (ISSB) standards; states, companies and European clients continue to demand data. A global manager therefore needs a data system that can serve several regimes at once.</p>
<p><b>Which failure does it treat?</b> Mostly information asymmetry: the investor cannot check what “green” means. Labels do not themselves reduce emissions; for that a price or a limit is needed (externality).</p>
<p>The content of ESG analysis: <a href="#/caia2reg/esg">ESG Analysis and Application</a>, <a href="#/caia2reg/sustain">Sustainability in Practice</a>.</p>`],
      ['r7-dig', 'Digital assets', 'Digital assets', T`
<table class="t"><tr><th>Where</th><th>What?</th></tr>
<tr><td>European Union, MiCA</td><td>uniform licence for issuers and service providers; reserves for stablecoins</td></tr>
<tr><td>United States, GENIUS Act</td><td>law, but only on payment stablecoins; implementing rules are delayed</td></tr>
<tr><td>United States, CLARITY Act</td><td>not a law; the division of powers between SEC and CFTC remains partly unsettled</td></tr>
<tr><td>Basel standard for banks</td><td>group 2 exposure: typically 1%, at most 2% of Tier 1 capital; group 2b: 1,250% risk weight; under review</td></tr></table>
<viz bank>
<div class="fgrid"><div class="fcard"><span class="flabel">Capital requirement</span>$$K = E\cdot RW\cdot k$$</div><div class="fcard"><span class="flabel">Special case</span>$$1250\%\cdot 8\% = 100\%$$</div></div>
<p><b>Is a token a security?</b> In American law the Howey test asks: investment of money, in a common enterprise, with an expectation of profit from the efforts of others. If all are met, securities law applies whatever the token is called.</p>`],
      ['r7-prac', 'In practice', 'How is it done in practice? A credit fund adapts to AIFMD II', T`
<ol class="steps">
<li><b>Starting point</b><span class="who">manager, Luxembourg</span><p>Open-ended loan fund, net assets 300 million, borrowed 260 million: 187%.</p></li>
<li><b>Reading the law</b><span class="who">counsel</span><p>Limit 175%: borrowing at most 225 million. Transitional relief for existing funds must be checked separately.</p></li>
<li><b>Choice</b><p>Repay 35 million, or convert into a closed-end fund (300%)? Investors want redemption: repayment.</p></li>
<li><b>Liquidity tools</b><p>Two are chosen: notice of 90 days and swing pricing. Written into the prospectus, with the conditions of use.</p></li>
<li><b>Stress test</b><p>Redemption of 20% in a quarter + 5% loss: exposure ratio 205%. Buffer needed: target 150%.</p></li>
<li><b>Retention</b><p>System records for every loan sold that 5% remains until maturity or for the required period.</p></li>
<li><b>Investors</b><p>Letter with the changes two months in advance; right to leave without a fee.</p></li>
<li><b>Calendar</b><p>Quarterly check of the status of proposals: three columns (law, adopted but not yet applicable, proposal).</p></li>
</ol>`],
    ],
    viz: { fail: vizFail, state: vizState, run: vizRun, lev: vizLev, swing: vizSwing, ret: vizRet, bank: vizBank },
    qa: [
      ['Why does the European Union limit the leverage of open-ended loan funds more strictly than that of closed-end ones?', 'Investors of an open-ended fund can leave, while loans are illiquid. Redemptions force sales, which leverage magnifies, and lenders may also call their loans. In a closed-end fund capital stays, so greater leverage is manageable.', ['redemption + illiquid', 'leverage magnifies', 'capital stays']],
      ['Why is disclosure not enough to regulate retail access to private markets?', 'Disclosure presumes that investors understand and use the data. Retail investors are less able to judge illiquidity, model-based values and several layers of fees. Product rules are therefore needed as well: redemption limits, valuation procedure, concentration limits, and responsibility of distributors.', ['understanding', 'illiquidity, valuation, fees', 'product rules']],
      ['Explain how swing pricing removes the incentive to run.', 'Without it those who leave receive the full net asset value while the cost of forced sales is borne by those who remain, so leaving first pays. With swing pricing the price is lowered by the expected cost of trading, so the leaver pays it. If the factor equals the true cost, staying and leaving are equivalent.', ['first-mover advantage', 'cost to the leaver', 'factor = cost']],
      ['How does a proposal differ from a final rule, and why does it matter to a manager?', 'A proposal is open to comment, may change or be withdrawn, and does not bind; a final rule binds from its compliance date, unless a court annuls it. Managers should prepare for proposals by scenario, but invest in systems in proportion to the probability and date of adoption. The annulled private fund rules of 2023 show that even adopted rules may disappear.', ['binding force', 'compliance date', 'annulled example']],
      ['Evaluate the 1,250% risk weight on crypto assets.', 'With an 8% requirement it demands capital equal to the exposure, so a total loss can be absorbed: prudent for assets without cash flow and with extreme volatility. It also keeps banks away, so custody and trading move to less regulated firms, and the treatment ignores hedges and diversification. Hence the review under way.', ['100% capital', 'absorbs total loss', 'moves activity elsewhere']],
    ],
    probs: [
      ['Leverage limit (4 points)', 'Open-ended loan fund, net assets 240 million, borrowing 150 million. (a) Within the limit? (b) After a loss of 10% on assets?', [
        ['(a)', T`$$390/240 = 162.5\% \lt 175\%$$`],
        ['(b) Net assets', T`$$240 - 39 = 201;\quad \text{assets } 351$$`],
        ['Ratio', T`$$351/201 = 174.6\%:\ \text{just within}$$`]]],
      ['Swing pricing (3 points)', 'Fund of 800 million, net redemption 60 million, cost of sale 2%. Loss of those who stay without and with a swing factor of 1.5%?', [
        ['Without', T`$$60\cdot 2\% = 1.2\ \text{million};\ 1.2/740 = 0.16\%$$`],
        ['With', T`$$1.2 - 60\cdot 1.5\% = 0.3\ \text{million};\ 0.04\%$$`]]],
      ['Bank capital (3 points)', 'Tier 1 capital 25 billion, planned group 2b exposure 180 million, capital requirement 10.5%. Limit (1%) and capital?', [
        ['Limit', T`$$250\ \text{million}:\ \text{in order}$$`],
        ['Risk-weighted', T`$$180\cdot 12.5 = 2{,}250$$`],
        ['Capital', T`$$2{,}250\cdot 10.5\% = 236\ \text{million}$$`]]],
      ['Retention (3 points)', 'Loans of 900 million originated and sold, 5% retained, default 6%, recovery 40%. Own loss of the originator? Compare it with an origination fee of 0.8%.', [
        ['Loss', T`$$900\cdot 6\%\cdot 0.6 = 32.4$$`],
        ['Own part', T`$$32.4\cdot 5\% = 1.62\ \text{million}$$`],
        ['Fee', T`$$900\cdot 0.8\% = 7.2\ \text{million}$$`],
        ['Conclusion', 'The fee outweighs the loss: retention alone gives a weak incentive.']]],
      ['Classify (4 points)', 'Which market failure, which tool? (a) Retail investors do not see the fees of the funds within a fund. (b) A leveraged fund’s failure spreads to its lenders.', [
        ['(a)', 'Information asymmetry: uniform cost disclosure including the underlying funds.'],
        ['(b)', 'Externality: leverage limit, margin rules, reporting to the authority (Form PF).']]],
    ],
    vignette: '<p><b>Case.</b> Tessaly Credit, a manager in Dublin, runs an open-ended loan-originating fund: net assets 400 million euros, borrowings 320 million, quarterly redemption without further tools. A second, closed-end fund has 250 million of net assets and 450 million of borrowings. The firm sells most of the loans it originates, and keeps 3%.</p><p>Its American subsidiary advises private funds of 170 million dollars. A colleague there says: “Form PF is no longer our business: the threshold is 1 billion.” Another adds: “We must also send the quarterly statements required by the Private Fund Adviser Rules.” The parent considers a tokenised fund for retail investors, and asks its bank to hold 80 million of group 2b crypto assets on its own balance sheet.</p>',
    mcq: [
      ['Leverage of the open-ended fund:', ['180%, above the limit', '180%, within the limit', '80%, within the limit', '125%, within the limit'], 0, '720/400; limit 175%.'],
      ['The least repayment needed:', ['20 million', '80 million', '320 million', '0'], 0, 'At most 300 million of borrowing.'],
      ['Leverage of the closed-end fund:', ['280%, within the limit', '180%, above the limit', '450%, above the limit', '280%, above the limit'], 0, '700/250; limit 300%.'],
      ['How many liquidity management tools must the open-ended fund select at least?', ['two', 'none', 'one', 'five'], 0, 'AIFMD II requires open-ended funds to select at least two suitable tools from the list, for example notice periods and swing pricing.'],
      ['The retained part of 3%:', ['is not enough: at least 5% is required', 'is enough', 'is not regulated', 'must be 50%'], 0, 'Whoever sells loans has to retain 5% of each, so as to keep an interest in good quality. In addition, a fund may not lend only in order to sell.'],
      ['The first statement of the American subsidiary:', ['is wrong: the higher threshold is only a proposal', 'is right', 'is right for hedge funds only', 'is wrong: the threshold is 25 million'], 0, 'At present 150 million.'],
      ['The second statement:', ['is wrong: the rules were annulled in 2024', 'is right', 'is right from 2027', 'concerns only Europe'], 0, 'A court of appeal annulled them as a whole in June 2024. Form PF, by contrast, still applies from 150 million.'],
      ['Capital required of the bank for 80 million of group 2b assets at 8%:', ['80 million', '6.4 million', '1,000 million', '8 million'], 0, '80 · 12.5 · 8%.'],
      ['Which market failure does swing pricing treat?', ['an externality among investors', 'lack of competition', 'insider trading', 'greenwashing'], 0, 'Whoever leaves causes trading costs which the others would bear. The adjusted price charges them to those who cause them.'],
      ['Crypto services in the European Union are regulated uniformly by:', ['MiCA', 'the GENIUS Act', 'UCITS', 'Form PF'], 0, 'The Markets in Crypto-Assets Regulation applies throughout the EU. The GENIUS Act concerns stablecoins in the USA.'],
      ['A fund whose objective is sustainable investment falls under SFDR:', ['Article 9', 'Article 6', 'Article 8', 'Article 63'], 0, 'Article 8 funds only promote environmental or social characteristics, Article 6 funds do neither.'],
      ['The main regulatory concern about retail access to private funds:', ['illiquid assets and hard-to-understand valuation and fees', 'too low returns', 'lack of foreign investors', 'too frequent pricing'], 0, 'Private investors might want their money back when it is tied up, and can hardly check whether price and costs are appropriate.'],
    ],
    sum: {
      formTitle: 'Numbers to remember', formHead: ['Topic', 'Rule', 'Note'],
      formulas: [['Loan fund leverage', '300% / 175%', 'closed-end / open-ended'], ['Retention', '5%', 'of the loans transferred'], ['Liquidity tools', 'at least 2', 'open-ended funds'], ['Form PF', '150 million USD', '1 billion is only a proposal'], ['Bank, group 2b', '1,250%', 'capital = exposure'], ['Bank limit', '1% (2%)', 'of Tier 1 capital']],
      mistakes: [['A proposal is treated as law.', 'Check its status and date.'], ['A gate is a sign of fraud.', 'It is a tool described in advance.'], ['Leverage = debt / net assets.', 'Here total exposure / net assets.'], ['A label reduces emissions.', 'It informs.']],
      terms: [['transposition', 'enacting a directive in national law'], ['Howey test', 'when is something an investment contract?'], ['double materiality', 'effect on the company and of the company'], ['Tier 1 capital', 'core capital of a bank'], ['vacated', 'annulled by a court'], ['notice period', 'time between the request and redemption']],
      goals: [['Form PF and private funds', '<a href="#r7-pf">Part 1</a>, T2, T4'], ['AIFMD and UCITS', '<a href="#r7-eu">Part 2</a>, T1, T3, P1–P2, P4'], ['Sustainability rules', '<a href="#r7-sus">Part 3</a>'], ['Digital assets', '<a href="#r7-dig">Part 4</a>, T5, P3']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources (state on 22 December 2026) and general literature; the official text may differ in emphasis and may describe an earlier state. Not legal advice. The basic system: <a href="#/caia2reg/regulation">Global Regulation</a>. Next: <a href="#/caia2reg/sustain">Sustainability in Practice</a>.',
    },
    defs: { Bm: ['Largest borrowing', ''], L: ['Leverage limit', 'Exposure / net assets.'], N: ['Net assets', ''], B: ['Borrowed money', ''], dN: ['Loss of net assets', ''], l: ['Loss on the assets', ''], K: ['Capital needed', ''], E: ['Exposure', ''], RW: ['Risk weight', ''], k: ['Capital requirement', 'At least 8%.'] },
    symbols: [['B_{max}', 'Bm'], ['L', 'L'], ['N', 'N'], ['B', 'B'], [T`\Delta N`, 'dN'], [T`\ell`, 'l'], ['K', 'K'], ['E', 'E'], ['RW', 'RW'], ['k', 'k']],
    terms: [['first-mover advantage', 'Whoever acts first gains at the expense of the others.'], ['Tier 1', 'Core capital of a bank.'], ['double materiality', 'Both the effect on the company and the effect of the company count.'], ['stablecoins', 'Tokens aiming at a fixed value.'], ['transposition', 'Enacting a directive in national law.'], ['prospectus', 'Official description of the fund.']],
  });
})();
