/* CFA Level III · Portfolio Construction · Case Study in Portfolio Management: Institutional (SWF)
   The fund, the countries, the companies and all numbers are invented for this chapter. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const irr = cf => { let a = -0.95, b = 1; const v = r => cf.reduce((s, c, t) => s + c / (1 + r) ** t, 0); if (v(a) < 0) return -0.95; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (v(m) > 0) a = m; else b = m; } return (a + b) / 2; };

  function vizCri(root) {
    const f = frame(root, 'Is there enough cash in a crisis?', 'Fund of 100. Payments to the state 4 a year. In a crisis shares fall by the given amount, private values stay for the time being, distributions stop.');
    const i = slider(f.ctr, { label: 'Illiquid assets', min: 0, max: 80, step: 5, value: 45, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Uncalled commitments', min: 0, max: 50, step: 1, value: 20, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Fall of shares', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Payments grow to … times', min: 1, max: 4, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const L = 100 - i.value, safe = L * 0.4, eq = L * 0.6 * (1 - s.value), call = u.value * 0.5, pay = 4 * x.value, need = 2 * pay + call, W = safe + eq + i.value, after = safe + eq - need, il = (i.value + call) / (W - 2 * pay), M = Math.max(safe + eq, need, 1);
      f.plot.innerHTML = bars([{ label: 'Safe liquid assets', w: safe / M * 100, color: C3, text: n1(safe) }, { label: 'Shares after the fall', w: eq / M * 100, color: C1, text: n1(eq) }, { label: 'Payments, 2 years', w: 2 * pay / M * 100, color: C2, text: n1(2 * pay) }, { label: 'Capital calls, 2 years', w: call / M * 100, color: C4, text: n1(call) }]);
      f.out.innerHTML = `<span>${need <= safe ? 'Safe assets alone are enough' : after >= 0 ? `<b>${n1(need - safe)}</b> of shares must be sold near the bottom` : `<b>${n1(-after)}</b> is missing: private assets would have to be sold at a discount`}</span><span>Illiquid share afterwards: <b>${after >= 0 ? p0(il) : 'about 100%'}</b></span>`;
      explain(f.calc, [
        ['Liquid part: 40% safe bonds and cash, 60% shares:', T`${F(L * 0.4, 1)} + ${F(L * 0.6, 1)}\cdot(1 - ${F(s.value, 2)}) = ${F(safe + eq, 1)}`],
        ['Need in two years: payments and half of the commitments:', T`2\cdot 4\cdot ${F(x.value, 2)} + 0.5\cdot ${u.value} = ${F(need, 1)}`],
        ['Three things happen at once: markets fall, needs grow, sources dry up. This is the main risk of long-term investors.', null],
      ]);
    }
    upd();
  }

  function vizDir(root) {
    const f = frame(root, 'Fund, co-investment or direct investment?', 'Gross return the same, 12% a year for ten years. Fund: 2% a year and 20% of the profit.');
    const s = slider(f.ctr, { label: 'Amount invested, million', min: 50, max: 5000, step: 50, value: 800, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Cost of an own team a year, million', min: 1, max: 60, step: 1, value: 12, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Gross return the own team gives up', min: 0, max: 0.04, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const G = 1.12 ** 10, a = 1.10 ** 10, fund = 1 + (a - 1) * 0.8, rF = fund ** 0.1 - 1, rD = 0.12 - g.value - t.value / s.value, X = linspace(50, 5000, 100), rC = (1 + (1.11 ** 10 - 1) * 0.9) ** 0.1 - 1, be = 0.12 - g.value - rF > 0 ? t.value / (0.12 - g.value - rF) : Infinity;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [50, 5000], label: 'Amount, million', format: n0 }, y: { domain: [0, 0.13], label: 'Net return', format: p0 }, legend: [{ label: 'fund', color: C2 }, { label: 'co-investment (1% and 10%)', color: C4 }, { label: 'own team', color: C1 }], series: [{ type: 'line', data: [[50, rF], [5000, rF]], color: C2, width: 2 }, { type: 'line', data: [[50, rC], [5000, rC]], color: C4, width: 2 }, { type: 'line', data: X.map(x => [x, Math.max(0, 0.12 - g.value - t.value / x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, Math.max(0, rD)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Fund: <b>${p1(rF)}</b></span><span>Own team: <b>${p1(rD)}</b></span><span>The own team is worth it above <b>${isFinite(be) ? n0(be) + ' million' : 'no amount'}</b></span>`;
      explain(f.calc, [
        ['Fund: 10% remains after the management fee, and 80% of the profit is ours:', T`\left[1 + 0.8\cdot(1.10^{10} - 1)\right]^{1/10} - 1 = ${P(rF, 1)}`],
        ['Own team:', T`12\% - ${P(g.value, 2)} - \frac{${t.value}}{${s.value}} = ${P(rD, 1)}`],
        ['Not in the calculation: concentration, talent hard to pay in a public institution, and that we may be offered the weaker deals (adverse selection).', null],
      ]);
    }
    upd();
  }

  const vizEs = root => caseLab(root, 'What kind of climate risk or opportunity?', '', [
    ['The harbour warehouse is flooded more and more often.', 0, '', 'Acute or chronic damage by nature.'],
    ['Carbon tax makes the cement plant unprofitable.', 1, '', 'Consequence of the transition: regulation, technology, demand.'],
    ['Insurance of coastal hotels becomes unaffordable.', 0, ''],
    ['Buyers switch to electric cars, and an engine supplier loses its market.', 1, ''],
    ['Building of solar parks and energy storage.', 2, '', 'Mitigation.'],
    ['Drought-resistant seeds, flood protection.', 2, '', 'Adaptation.'],
    ['Wages and working conditions at a supplier lead to a boycott.', 3, '', 'Social externality: labour, health and safety, communities.'],
  ], ['Physical risk', 'Transition risk', 'Opportunity', 'Social risk']);

  function vizProj(root) {
    const f = frame(root, 'Case, investment 1: desalination plant with a concession', 'Cost 400 million in two years, 60% debt at 6.5% for 15 years. Operating result 45 million in the first year, growing by 3%. Handed over in year 25.');
    const d = slider(f.ctr, { label: 'Demand compared with the plan', min: 0.6, max: 1.3, step: 0.05, value: 1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost overrun', min: 0, max: 0.4, step: 0.05, value: 0, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Delay, years', min: 0, max: 3, step: 1, value: 0, format: n0 }, upd);
    const sh = slider(f.ctr, { label: 'Loss of revenue in a crisis (years 8 and 9)', min: 0, max: 1, step: 0.1, value: 0, format: p0 }, upd);
    const flows = (D, C, W, S) => { const E = 160 + 400 * C, A = 240 * 0.065 / (1 - 1.065 ** -15), o = [0, -E / 2, -E / 2]; for (let t = 3; t <= 25; t++) { let e = t < 3 + W ? 0 : 45 * D * 1.03 ** (t - 3); if (t === 8 || t === 9) e *= 1 - S; o.push(e - (t <= 17 ? A : 0)); } return { o: o.slice(1), A, E }; };
    function upd() {
      const { o, A, E } = flows(d.value, c.value, w.value, sh.value), r = irr(o), base = irr(flows(1, 0, 0, 0).o), min = Math.min(...o.slice(2).map((x, i) => i < 15 ? (x + A) / A : 9));
      draw(f.plot, { height: 220, x: { domain: [1, 25], label: 'Year', format: n0 }, y: { domain: [Math.min(...o) * 1.1, Math.max(...o) * 1.1], label: 'To the owners', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: o.map((x, i) => [i + 1, x]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Internal rate of return for owners: <b>${p1(r)}</b> (plan: ${p1(base)})</span><span>Weakest debt cover: <b>${n2(min)}</b></span>`;
      explain(f.calc, [
        ['Yearly debt service (240 million, 15 years):', T`\frac{240\cdot 0.065}{1 - 1.065^{-15}} = ${F(A, 1)}`],
        ['Owners pay:', T`160 + 400\cdot ${F(c.value, 2)} = ${F(E, 0)}`],
        ['First full year of operation, on plan:', T`45\cdot ${F(d.value, 2)}${w.value ? T`\cdot 1.03^{${w.value}}` : ''} - ${F(A, 1)} = ${F(45 * d.value * 1.03 ** w.value - A, 1)}`],
        [min < 1 ? 'Debt cover below 1: the owners must add money, or the debt has to be renegotiated.' : 'The operating result covers debt service every year.', null],
        ['Demand hurts most, because it lasts for the whole term. The cost overrun can be passed on to the builder with a fixed-price contract.', null],
      ]);
    }
    upd();
  }

  function vizPe(root) {
    const f = frame(root, 'Case, investment 2: 35% of a cocoa processor', 'We pay 21 million. Revenue 40 million, margin 15%, six years, sale at the same multiple.');
    const g = slider(f.ctr, { label: 'Growth of revenue', min: -0.1, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Margin at sale (EBITDA)', min: 0.04, max: 0.25, step: 0.01, value: 0.19, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Yearly fall of the local currency', min: 0, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Share of revenue in dollars', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const mult = 60 / 6, R = 40 * (1 + g.value) ** 6, fx = (1 - x.value) ** 6, adj = e.value + (1 - e.value) * fx, V = R * m.value * mult * adj, our = V * 0.35, r = our > 0 ? (our / 21) ** (1 / 6) - 1 : -1, no = R * m.value * mult * 0.35, M = Math.max(no, 21);
      f.plot.innerHTML = bars([{ label: 'We paid', w: 21 / M * 100, color: MUTED, text: '21.0' }, { label: 'Value of our part without currency effect', w: no / M * 100, color: C1, text: n1(no) }, { label: 'With currency effect', w: our / M * 100, color: C3, text: n1(our) }]);
      f.out.innerHTML = `<span>Multiple: <b>${n2(our / 21)}</b></span><span>Yearly return: <b>${p1(r)}</b></span>`;
      explain(f.calc, [
        ['Value of the company at entry, and the multiple:', T`\frac{21}{0.35} = 60,\qquad \frac{60}{40\cdot 0.15} = 10`],
        ['Value at sale:', T`40\cdot ${F(1 + g.value, 2)}^6\cdot ${F(m.value, 2)}\cdot 10 = ${F(R * m.value * mult, 1)}`],
        ['Currency factor (costs move in the same proportion):', T`${F(e.value, 2)} + ${F(1 - e.value, 2)}\cdot ${F(1 - x.value, 2)}^6 = ${F(adj, 3)}`],
        ['Our 35%, and yearly return:', T`${F(our, 1)},\qquad \left(\frac{${F(our, 1)}}{21}\right)^{1/6} - 1 = ${P(r, 1)}`],
        ['If the import tariff is abolished: growth 0%, margin 8%. Try it.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'The committee debates: which risk is it about?', 'Both investments are in small, developing countries.', [
    ['“If the opposition wins, tariffs on foreign chocolate will be abolished.”', 0, '', 'It hits investment 2: its margin rests on protection.'],
    ['“One hundred and twenty people will be dismissed after the modernisation.”', 1, '', 'Also a reputational risk. Retraining, community programme.'],
    ['“The plant stands two metres above sea level, and the contract runs for 25 years.”', 2, '', 'Scenario analysis with 2, 3 and 4 degrees of warming; dams, insurance.'],
    ['“We are a minority; the founder decides on everything.”', 3, '', 'Two board seats, veto rights, incentives tied to growth.'],
    ['“The builder may be two years late.”', 4, '', 'Fixed price, penalties passed on, experienced operator as partner.'],
    ['“Water is paid for in the local currency, the loan is in dollars.”', 5, '', 'Indexed tariffs, or a loan in the local currency; hedging is expensive.'],
  ], ['Political, regulatory', 'Social', 'Environmental', 'Governance', 'Construction', 'Currency']);

  const vizMit = root => caseLab(root, 'Which treatment fits best?', '', [
    ['Demand for water in the concession is uncertain.', 0, '', 'Minimum purchase guarantee by the state: the risk goes where it can be controlled.'],
    ['Cost overrun of the builder.', 1, ''],
    ['The founder could take too much money out.', 2, ''],
    ['We do not know the industry well enough.', 3, ''],
    ['A crisis stops revenue for two years.', 4, ''],
  ], ['Minimum purchase agreement', 'Fixed-price contract with penalty', 'Board seats, shareholder agreement', 'Experienced partner with own money', 'Debt service reserve']);

  KT.chapter({
    id: 'cfa3pc/swf', level: 'III',
    kicker: 'CFA Level III · Portfolio Construction',
    title: 'Case Study in Portfolio Management: Institutional (SWF)',
    lead: 'A sovereign wealth fund is considering two direct investments: a desalination plant on an island and a cocoa processor in a frontier market. Both look good in the spreadsheet. We sit in the room of the investment committee, and ask what the spreadsheet does not contain.',
    tex: T`\begin{gathered}\htmlClass{c-beta}{\text{payments} + \text{calls} + \text{rebalancing}}\\ \le\ \htmlClass{c-prem}{\text{liquid assets after the fall}}\end{gathered}`,
    legend: [['c-beta', 'everything that needs cash'], ['c-prem', 'what can really be sold']],
    story: [
      ['sf-fin', '<path d="M20 50 H100 V30 H20 Z" fill="currentColor" opacity=".5"/><path d="M20 30 C34 24 46 36 60 30 C74 24 86 36 100 30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M78 12 V44" stroke="var(--hero-accent)" stroke-width="5"/><path d="M70 36 L78 46 L86 36" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Financial risks', 'Liquidity above all'],
      ['sf-es', '<path d="M10 50 C24 42 36 58 50 50 C64 42 76 58 90 50 C98 46 104 48 110 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M40 42 V20 H62 V42 M46 20 V10 H56 V20" fill="currentColor" stroke="currentColor"/><circle cx="92" cy="18" r="8" fill="currentColor"/>', 'Environment, society', 'Physical and transition risk'],
      ['sf-case', '<ellipse cx="60" cy="38" rx="40" ry="12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="18" r="6" fill="currentColor"/><circle cx="60" cy="12" r="6" fill="var(--hero-accent)"/><circle cx="88" cy="18" r="6" fill="currentColor"/>', 'The two investments', 'Concession, minority stake'],
      ['sf-man', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 32 L56 44 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Managing the risks', 'Who bears what?'],
    ],
    secs: [
      ['sf-theory', 'Theory', 'Theory: which risk threatens the existence of a fund?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Existential risk</b><p>After which the institution can no longer fulfil its task.</p></div>
<div><b>Top-down, bottom-up</b><p>Limits set by the board for the whole; analysis of each investment.</p></div>
<div><b>Return-based, holdings-based system</b><p>Estimates risk from past returns of the fund; or from what is in it now.</p></div>
<div><b>Direct investment</b><p>Bought without a fund, with our own team.</p></div>
<div><b>Co-investment</b><p>Investing beside a fund manager, in one deal.</p></div>
<div><b>Concession (build, operate, transfer)</b><p>We build and operate it, then hand it over to the state.</p></div>
<div><b>Externality</b><p>Cost that falls on somebody else.</p></div>
<div><b>Universal owner</b><p>Owns a little of everything, so it cannot escape externalities.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2009 the New Zealand state fund, after a year of losses, continued to buy shares according to its policy, while others were selling. It could do so because it had agreed in advance with the board and the government on what it would do in a crash. In the same period several American universities had to issue bonds or sell private equity stakes at a deep discount to pay their commitments. The difference was not in the assets, but in the plan. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Long-term investors can bear a temporary loss of value. What they cannot bear is having no cash at the time of the loss, and losing the trust of their owner. Everything else is a matter of price.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The model’s basic case is realistic.</b> It was usually prepared by the one who proposes the deal.</p>
<p><b>2. The contract will be kept.</b> With a state as partner the rules may change, too.</p>
<p><b>3. A small amount is a small risk.</b> A 0.2% stake can fill the front page of the newspapers.</p>
<p><b>4. Private values are up to date.</b> They follow the market late, so the loss is only later visible.</p>
</div>`],
      ['sf-fin', 'Financial risks', 'Financial risks of long-term investors', T`
<viz cri>
<table class="t"><tr><th>In a crisis</th><th>What happens?</th></tr>
<tr><td>Needs grow</td><td>higher payments, faster capital calls, rebalancing into shares</td></tr>
<tr><td>Sources shrink</td><td>fewer contributions and gifts, no distributions, gates at hedge funds, falling prices</td></tr>
<tr><td>Illiquid part</td><td>its weight rises, it can be sold only at a discount</td></tr></table>
<p><b>Managing liquidity in five steps:</b> 1. limits (for example at least 10% saleable within a day, commitments + private assets at most 60%); 2. measurement: what can be sold in a day, week, month, quarter, year; 3. cash flow model; 4. stress test; 5. emergency plan approved in advance by the board: what do we sell, in what order.</p>
<table class="t"><tr><th>View of risk</th><th>Example</th></tr>
<tr><td>absolute</td><td>volatility, CVaR, largest fall</td></tr>
<tr><td>relative</td><td>tracking error against the policy benchmark</td></tr>
<tr><td>long-term</td><td>probability that real wealth halves in 20 years</td></tr>
<tr><td>before investing</td><td>due diligence, with attention to people</td></tr></table>
<viz dir>
<table class="t"><tr><th>Direct investment: for</th><th>Against</th></tr>
<tr><td>lower fees</td><td>expensive, hard-to-keep team</td></tr>
<tr><td>no uncalled commitment, own exit date</td><td>concentration</td></tr>
<tr><td>control over environmental and social matters</td><td>weaker deals may reach us (adverse selection)</td></tr></table>`],
      ['sf-es', 'Environment, society', 'Environmental and social risks', T`
<p>A fund that owns a little of everything pays for the damage caused by its own companies: the saving of one becomes the cost, insurance premium or tax of another. This is why a universal owner supports common rules, and engages with companies instead of simply selling.</p>
<viz es>
<table class="t"><tr><th>Asset</th><th>Why is it especially exposed?</th></tr>
<tr><td>Infrastructure, real estate</td><td>cannot be moved, and lasts for decades</td></tr>
<tr><td>Private equity</td><td>cannot be sold quickly when the rules change</td></tr>
<tr><td>Listed shares</td><td>reprice quickly, but the whole market may be affected</td></tr></table>
<p><b>Scenario analysis:</b> how does the investment do in a world warmer by 2, 3 and 4 degrees, with fast or late regulation? <b>Social risk:</b> relations with workers, the community and customers; without a “social licence” even a legal project may be stopped.</p>`],
      ['sf-case', 'The two investments', 'The case: Generations Fund', T`
<div class="box"><b>The fund.</b> The Generations Fund of the (invented) state of Vestrand has assets of 40 billion dollars. It was founded from fishing and shipping revenues, and has no fixed payment before 2045. Portfolio: 40% listed shares, 12% bonds and cash, 48% alternatives. Direct investments are only 2% so far: the board would like to raise it to 8%.</div>
<table class="t"><tr><th></th><th>1. Desalination plant, Isla Caldera</th><th>2. Cocoa processor, Mbeya Gold, Tarumbe</th></tr>
<tr><td>Form</td><td>concession, 25 years, with an experienced operator</td><td>35% minority stake beside the founder</td></tr>
<tr><td>Our money</td><td>80 million (half of the equity)</td><td>21 million</td></tr>
<tr><td>Debt</td><td>240 million, recourse only to the project</td><td>none new</td></tr>
<tr><td>Return in the plan</td><td>about 17%</td><td>about 12% before currency effects</td></tr>
<tr><td>What makes it good?</td><td>no other drinking water on the island</td><td>local brand, import tariff of 60%</td></tr>
<tr><td>What makes it risky?</td><td>sea level, demand from tourism, the state as customer</td><td>election, layoffs, founder</td></tr></table>
<deal bot>
<viz proj>
<viz pe>`],
      ['sf-man', 'Managing the risks', 'Evaluating and managing the risks', T`
<viz case>
<viz mit>
<table class="t"><tr><th>Principle</th><th>Application</th></tr>
<tr><td>Risk to the one who can control it</td><td>construction: builder; demand: state (minimum purchase); operation: operator</td></tr>
<tr><td>Own money for everybody</td><td>the operator and the founder should also have something to lose</td></tr>
<tr><td>Rights in the contract</td><td>board seats, veto on debt and on related-party deals, right of exit</td></tr>
<tr><td>Currency matched</td><td>revenue in dollars for dollar debt; tariff indexed to the exchange rate</td></tr>
<tr><td>Political insurance</td><td>development bank as co-lender, investment protection treaty, insurance</td></tr>
<tr><td>Environment</td><td>design for a once-in-100-years flood, with a margin for rising sea level; insurance; monitoring</td></tr>
<tr><td>Society</td><td>survey before the start, training, redundancy payment, community programme</td></tr></table>
<h3>A possible conclusion</h3>
<p><b>Plant:</b> yes, with conditions: purchase guarantee, fixed-price construction, independent climate study. <b>Mbeya Gold:</b> only at a lower price or in instalments; the value rests on a tariff that a single election can abolish, so the case without a tariff must also give an acceptable result. Liquidity is not the main risk of either: together they are a quarter of a percent of the fund.</p>
<div class="box warn"><b>The trap of the case:</b> the presenter likes the product, visited the place, and calls those who agree “people in the know”. Enthusiasm is no substitute for an independent check. See the biases in <a href="#/cfa3aa/constraints">Asset Allocation with Real-World Constraints</a>.</div>`],
      ['sf-prac', 'In practice', 'How is it done in practice? The path of a direct investment', T`
<ol class="steps">
<li><b>Screening</b><span class="who">deal team</span><p>Does it fit the policy, size, sector and country limits?</p></li>
<li><b>Preliminary paper</b><p>Three pages: thesis, plan, five most serious risks.</p></li>
<li><b>Due diligence</b><p>Financial, legal, technical, environmental, social, tax; background check of partners.</p></li>
<li><b>Model</b><p>Base, low and combined stress: low demand + delay + expensive debt together.</p></li>
<li><b>Risk opinion</b><span class="who">risk function</span><p>Independent of the deal team, with its own view on valuation.</p></li>
<li><b>Committee</b><p>Decision with conditions; the arguments against are also recorded.</p></li>
<li><b>First 100 days</b><p>Board members, reporting, community programme.</p></li>
<li><b>Yearly review</b><p>Does the original thesis still hold? What is the way out?</p></li>
</ol>`],
    ],
    deals: {
      bot: { w: 740, h: 320, aria: 'Structure of the concession', nodes: { G: { x: 370, y: 45, label: 'State of Caldera', sub: 'concession, buyer', kind: 'mkt', w: 160 }, P: { x: 370, y: 160, label: 'Project company', sub: 'desalination plant', kind: 'bank', w: 170 }, F: { x: 100, y: 160, label: 'Owners', sub: 'fund 80, operator 80', kind: 'me', w: 150 }, B: { x: 640, y: 160, label: 'Banks', sub: 'loan 240', kind: 'mkt', w: 130 }, C: { x: 370, y: 270, label: 'Builder', sub: 'fixed price', kind: 'mkt', w: 130 } }, edges: [{ from: 'F', to: 'P', label: '160', color: 'c1', lane: 1 }, { from: 'P', to: 'F', label: 'dividend', color: 'c3', lane: 1 }, { from: 'B', to: 'P', label: '240', color: 'c1', lane: 1 }, { from: 'P', to: 'B', label: 'service', color: 'c2', lane: 1 }, { from: 'G', to: 'P', label: 'price of water', color: 'c3' }, { from: 'P', to: 'C', label: '400', color: 'c4' }], caption: 'The banks can turn only to the project, not to the owners. After 25 years the plant passes to the state without payment.' },
    },
    viz: { cri: vizCri, dir: vizDir, es: vizEs, proj: vizProj, pe: vizPe, case: vizCase, mit: vizMit },
    qa: [
      ['Why is liquidity the main financial risk of long-term institutional investors?', 'Because in a crisis needs and sources worsen at the same time: payments and capital calls grow, while distributions stop, contributions fall and markets decline. If cash runs out, assets must be sold at the bottom or commitments cannot be met. This threatens the task of the institution, while a temporary fall in value does not.', ['needs grow', 'sources dry up', 'forced sale']],
      ['What are the advantages and disadvantages of direct investment compared with funds?', 'Lower fees, no uncalled commitments, a free choice of exit date and more influence are the advantages. The disadvantages are the need for an experienced team, higher concentration, more difficult access to good deals and possible adverse selection, and more direct reputational risk.', ['fees, control', 'team, concentration', 'adverse selection']],
      ['Explain the difference between physical and transition risks.', 'Physical risks are damages caused by the climate itself: storms, floods, heat, rising sea level. Transition risks arise from the way to a low-carbon economy: regulation, carbon prices, new technology and changing demand. Real assets and private equity are especially exposed, because they cannot be sold quickly.', ['damage by nature', 'regulation, technology', 'illiquid assets']],
      ['Why is a universal owner interested in externalities?', 'It holds a small part of almost the whole economy, so the cost that one of its companies shifts to others comes back through another company, taxes or insurance. Diversification does not help against this. It is therefore worth engaging with companies and supporting common standards.', ['owns the whole market', 'cost returns', 'engagement']],
      ['How would you treat political risk in a frontier market investment?', 'Calculate the result without the favourable regulation, and pay a price which is acceptable even so. Involve partners whose presence restrains the state, such as development banks; use investment protection and insurance; spread the payment over time; and keep good relations with several political sides and with the community.', ['scenario without protection', 'partners, insurance', 'price, instalments']],
    ],
    probs: [
      ['Calculate the crisis liquidity (4 points)', 'Fund: 30 billion, of which 6 in cash and bonds, 11 in shares, 13 in private assets. Uncalled commitments 7. In a crisis shares fall by 40%, 60% of commitments are called, payments are 2 billion. Are the bonds and cash enough?', [
        ['Need', T`$$2 + 0.6\cdot 7 = 6.2$$`],
        ['Safe assets', T`$$6 \lt 6.2$$`],
        ['Verdict', 'Just not enough: 0.2 billion of shares would have to be sold at a low price, and rebalancing is not possible at all.'],
        ['Total liquid after the fall', T`$$6 + 6.6 = 12.6\ \text{billion}$$`]]],
      ['Evaluate the company deal (4 points)', '20 million for 25% of a company. Revenue 50, EBITDA margin 16%. What is the multiple paid? If the tariff is abolished the margin falls to 9% and the multiple to 8: how much is our part worth?', [
        ['Total value', T`$$20/0.25 = 80$$`],
        ['Multiple', T`$$80/(50\cdot 0.16) = 10$$`],
        ['Without tariff', T`$$0.25\cdot 50\cdot 0.09\cdot 8 = 9.0$$`],
        ['Loss', T`$$55\%$$`]]],
      ['Identify and justify (4 points)', 'Name two risks that are more important than liquidity in the desalination plant, and justify them.', [
        ['Demand / the state as buyer', 'Revenue depends for 25 years on a single customer and on tourism; low demand reduces return the most.'],
        ['Climate', 'The plant is near the sea and cannot be moved; the term is long enough for damage to occur.']]],
      ['Recommend (4 points)', 'A colleague: “It is only 21 million out of 40 billion, let’s not waste time on risk.” Respond.', [
        ['Size', 'The financial loss is indeed negligible.'],
        ['Reputation', 'Layoffs or corruption at a state fund can become an international matter, regardless of size.'],
        ['Precedent', 'The direct programme is just starting: this is where the process and discipline are formed.']]],
    ],
    vignette: '<p><b>Case.</b> A year has passed at the Generations Fund. The state asks for an extra payment of 1.5 billion because of a fishing crisis, while listed shares (16 billion before) have fallen by 30%. Bonds and cash amount to 4.8 billion, uncalled commitments to 6 billion, of which half is expected to be called this year.</p><p>The demand for water of Isla Caldera is 20% below the plan, since fewer tourists arrive. The builder was one year late, but the penalty was passed on by contract. In Tarumbe the new government has announced the abolition of the import tariff. Mbeya Gold is starting to dismiss 120 people; the local union protests.</p><p>The equity team proposes investing 500 million with its own team in American software companies. The team has five members, and none of them has worked in this sector.</p>',
    mcq: [
      ['The cash need of the fund this year:', ['4.5 billion', '7.5 billion', '1.5 billion'], 0, '1.5 + 0.5·6.'],
      ['The bonds and cash:', ['are just enough, but hardly leave any reserve', 'are not enough', 'are enough even for rebalancing into shares'], 0, '4.8 against 4.5.'],
      ['The value of listed shares now:', ['11.2 billion', '12.8 billion', '4.8 billion'], 0, '16·0.7.'],
      ['The weight of private assets in the fund:', ['has risen', 'has fallen', 'has not changed'], 0, 'The denominator has fallen.'],
      ['Lower water demand is best treated by:', ['a minimum purchase agreement', 'a fixed-price construction contract', 'currency hedging'], 0, 'It assures payment even if less water is needed, and so transfers demand risk to the purchaser. A construction contract only concerns building costs.'],
      ['The passing on of the penalty shows that construction risk was borne by:', ['the builder', 'the fund', 'the island’s population'], 0, 'The party that can control it.'],
      ['The abolition of the tariff is an example of:', ['political and regulatory risk', 'physical climate risk', 'liquidity risk'], 0, 'A decision of the state removes the basis of the income. Neither weather nor lack of buyers is the cause.'],
      ['The union’s protest is primarily a:', ['social and reputational risk', 'market risk', 'model risk'], 0, 'What is endangered is the relationship with employees and the public, and with it the licence to operate.'],
      ['The flood risk of the plant is a:', ['physical risk', 'transition risk', 'credit risk'], 0, 'The damage arises directly from an event of nature. Transition risk would come from new laws, technology or customer behaviour.'],
      ['The main problem with the software proposal:', ['lack of expertise and concentration', 'too low a fee', 'too many uncalled commitments'], 0, 'Nobody on the team knows the sector, and 500 million would be tied to a few companies in a single one.'],
      ['Direct investment differs from a fund in that:', ['there is no uncalled commitment', 'there is no reputational risk', 'it needs no team'], 0, 'The money is invested at once, and the investor decides itself. This is why it needs more expertise, not less.'],
      ['The best time to approve the emergency liquidity plan:', ['before the crisis, with the board', 'during the crisis, by the trader', 'after the crisis'], 0, 'Under pressure decisions are bad and slow. If the order of sales has been approved in advance, action can be taken immediately.'],
    ],
    sum: {
      formulas: [['need in a crisis', 'payments + calls + rebalancing', ''], ['liquidity cover', 'liquid assets after the fall / need', 'above 1'], ['multiple paid', T`$\frac{\text{price}/\text{stake}}{EBITDA}$`, ''], ['debt cover', 'operating result / debt service', 'above 1'], ['yearly return from multiple', T`$M^{1/n} - 1$`, 'n: years']],
      mistakes: [['The largest risk is always market risk.', 'For long-term funds rather liquidity.'], ['Small stake, small risk.', 'Reputation does not depend on size.'], ['Universal owner = diversified against climate.', 'It is exposed to it as a whole.'], ['Direct is cheaper, so it is better.', 'Only with size and expertise.']],
      terms: [['frontier market', 'small, less developed capital market'], ['non-recourse', 'lender can turn only to the project'], ['policy benchmark', 'benchmark of the strategic allocation'], ['adverse selection', 'we are offered what others did not want'], ['social licence', 'acceptance by the community'], ['engagement', 'dialogue with the company as an owner']],
      goals: [['Financial risks', '<a href="#sf-fin">Part 1</a>, T1–T2, P1'], ['Environmental and social risks', '<a href="#sf-es">Part 2</a>, T3–T4'], ['Evaluating risk exposures in the case', '<a href="#sf-case">Part 3</a>, P2–P3'], ['Managing the risks of direct investments', '<a href="#sf-man">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pc/trading">Trading Costs and Electronic Markets</a>. Next subject: <a href="#/cfa3perf/evaluation">Portfolio Performance Evaluation</a>.',
    },
    defs: { M: ['Multiple of money', 'Money received / money invested.'], n: ['Years', ''], E: ['Operating result before depreciation', ''] },
    symbols: [['M^{1/n}', 'M'], ['M', 'M'], ['EBITDA', 'E']],
    terms: [['CVaR', 'Average loss in the worst cases.'], ['tracking error', 'Volatility of the difference from the benchmark.'], ['gates', 'Limit on redemptions from a fund.'], ['related-party', 'With a company connected to the owner.'], ['commitments', 'Money promised to private funds.'], ['rebalancing', 'Return to the target weights.']],
  });
})();
