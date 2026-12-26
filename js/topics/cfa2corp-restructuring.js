/* CFA Level II · Corporate Issuers · Corporate Restructuring
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  const O = ['Investment', 'Divestment', 'Restructuring'];
  const vizType = root => caseLab(root, 'What is the company doing?', 'Three families, nine kinds of action.', [
    ['A film studio buys 30% of a streaming company and gets a seat on its board.', 0, '', 'Equity investment.'],
    ['A conglomerate distributes the shares of its lighting division to its own shareholders.', 1, '', 'Spin-off: no money comes in.'],
    ['A supermarket sells its buildings and rents them back for 20 years.', 2, '', 'Balance sheet restructuring: sale and leaseback.'],
    ['An energy company and a car maker set up a jointly controlled battery factory.', 0, '', 'Joint venture.'],
    ['An airline closes its call centre and commissions an outside company.', 2, '', 'Cost restructuring: outsourcing.'],
    ['A company borrows a billion, and pays it out as a dividend the next day.', 2, '', 'Dividend recapitalisation: equity replaced by debt.'],
    ['A chemical group sells its paint factory to a competitor for cash.', 1, '', 'Sale.'],
    ['An insolvent retailer agrees with its creditors in court: their claims become shares.', 2, '', 'Reorganisation.'],
  ], O);

  function vizMat(root) {
    const f = frame(root, 'Is it worth turning on the computer?', 'First filter: size and fit. Acquirer: enterprise value 8,000 million, revenue 5,000 million.');
    const v = slider(f.ctr, { label: 'Value of the deal', min: 50, max: 4000, step: 50, value: 1200, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Yearly savings of a cost programme', min: 0, max: 1000, step: 10, value: 150, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Fall of the share price on the day', min: -0.15, max: 0.15, step: 0.01, value: 0.04, format: p0 }, upd);
    function upd() {
      const a = v.value / 8000, b = s.value / 5000, z = x => Math.min(100, x / 0.5 * 100);
      f.plot.innerHTML = bars([{ label: 'Deal / enterprise value', w: z(a), color: a >= 0.1 ? C2 : C3, text: p1(a) }, { label: 'Savings / revenue', w: z(b), color: b >= 0.1 ? C2 : C3, text: p1(b) }, { label: 'Usual limit', w: z(0.1), color: MUTED, text: '10%' }]);
      f.out.innerHTML = `<span>Deal: <b>${a >= 0.1 ? 'material' : 'not material by size'}</b></span><span>Savings: <b>${b >= 0.1 ? 'material' : 'not material by size'}</b></span><span>The market took <b>${n0(8000 * r.value)} million</b> off the company</span>`;
      explain(f.calc, [
        ['Size:', T`\frac{${v.value}}{8000} = ${P(a, 1)},\qquad \frac{${s.value}}{5000} = ${P(b, 1)}`],
        ['Fit: does it follow from the strategy so far? A small deal that points in a new direction may be more important than a large one of the usual kind.', null],
        ['The market’s first opinion, which also contains the probability of completion:', T`8000\cdot ${PP(r.value, 0)} = ${F(8000 * r.value, 0)}\ \text{million}`],
      ]);
    }
    upd();
  }

  function vizCca(root) {
    const f = frame(root, 'What is the target worth?', 'EBITDA of the target 200 million, debt 300, 50 million shares, price before the rumours 24.');
    const m = slider(f.ctr, { label: 'EV/EBITDA of similar listed companies', min: 4, max: 14, step: 0.25, value: 8, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'EV/EBITDA of past acquisitions', min: 4, max: 18, step: 0.25, value: 10.5, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Premium of past acquisitions', min: 0, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Offer per share', min: 20, max: 50, step: 0.5, value: 34, format: n1 }, upd);
    function upd() {
      const a = (200 * m.value - 300) / 50, b = a * (1 + p.value), d = (200 * c.value - 300) / 50, z = v => Math.max(0, Math.min(100, v / 60 * 100));
      f.plot.innerHTML = bars([{ label: 'Market price before', w: z(24), color: MUTED, text: '24.0' }, { label: 'Listed companies (CCA)', w: z(a), color: C1, text: n1(a) }, { label: 'CCA + premium', w: z(b), color: C4, text: n1(b) }, { label: 'Past deals (CTA)', w: z(d), color: C3, text: n1(d) }, { label: 'Offer', w: z(o.value), color: C2, text: n1(o.value) }]);
      f.out.innerHTML = `<span>Premium in the offer: <b>${p0(o.value / 24 - 1)}</b></span><span>Implied EV/EBITDA: <b>${n1((o.value * 50 + 300) / 200)}</b></span><span>${o.value > Math.max(b, d) ? 'Expensive by both methods' : o.value < Math.min(b, d) ? 'Below both estimates' : 'Between the two estimates'}</span>`;
      explain(f.calc, [
        ['Listed companies: enterprise value, minus debt, per share. No takeover premium is in this.', T`\frac{200\cdot ${F(m.value, 2)} - 300}{50} = ${F(a, 1)}`],
        ['With the premium:', T`${F(a, 1)}\cdot ${F(1 + p.value, 2)} = ${F(b, 1)}`],
        ['Past acquisitions: the premium is already in the multiple.', T`\frac{200\cdot ${F(c.value, 2)} - 300}{50} = ${F(d, 1)}`],
        ['Premium of the offer above the price before the rumours:', T`\frac{${F(o.value, 1)} - 24}{24} = ${P(o.value / 24 - 1, 1)}`],
      ]);
    }
    upd();
  }

  function vizEps(root) {
    const f = frame(root, 'What will earnings per share be?', 'Acquirer: EBITDA 800, depreciation 200, debt 1,000 at 5%, 100 million shares, price 60. Target: EBITDA 200, depreciation 50, no debt; price of the deal 1,600. Tax 25%.');
    const d = slider(f.ctr, { label: 'Part paid from debt', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest on the new debt', min: 0.03, max: 0.12, step: 0.0025, value: 0.065, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Yearly cost synergies', min: 0, max: 150, step: 5, value: 40, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Amortisation of acquired intangibles', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const nd = 1600 * d.value, ns = 1600 * (1 - d.value) / 60, e0 = (800 - 200 - 50) * 0.75 / 100, ebt = 800 - 200 - 50 + 200 - 50 + s.value - a.value - nd * r.value, e1 = ebt * 0.75 / (100 + ns), l0 = 1000 / 800, l1 = (1000 + nd) / (1000 + s.value);
      const V0 = 7000, eq = 6000 + 1600 - nd, wd = (1000 + nd) / (1000 + nd + eq), W0 = 1 / 7 * 0.05 * 0.75 + 6 / 7 * 0.1, ke = 0.05 + 0.05 * (1 + ((1000 + nd) / eq - 1 / 6) * 0.75), W1 = (1000 * 0.05 + nd * r.value) / (1000 + nd) * 0.75 * wd + (1 - wd) * ke;
      f.plot.innerHTML = table(['', 'Before', 'After'], [['EBITDA', '800', n0(1000 + s.value)], ['Pre-tax profit', '550', n0(ebt)], ['Shares, million', '100.0', n1(100 + ns)], ['<b>Earnings per share</b>', `<b>${n2(e0)}</b>`, `<b>${n2(e1)}</b>`], ['Net debt / EBITDA', n2(l0), n2(l1)], ['WACC (estimate)', p1(W0), p1(W1)]]);
      f.out.innerHTML = `<span>${e1 >= e0 ? 'Accretive' : 'Dilutive'}: <b>${p1(e1 / e0 - 1)}</b></span><span>${l1 > 2.5 ? '<b>The rating may be in danger</b>' : 'Debt is manageable'}</span>`;
      explain(f.calc, [
        ['New shares and new debt:', T`\frac{1600\cdot ${P(1 - d.value, 0)}}{60} = ${F(ns, 1)}\ \text{million},\qquad 1600\cdot ${P(d.value, 0)} = ${F(nd, 0)}`],
        ['Pre-tax profit together:', T`550 + 150 + ${s.value} - ${a.value} - ${F(nd, 0)}\cdot ${P(r.value, 2)} = ${F(ebt, 0)}`],
        ['Earnings per share:', T`\frac{${F(ebt, 0)}\cdot 0.75}{${F(100 + ns, 1)}} = ${F(e1, 2)}`],
        ['Leverage:', T`\frac{1000 + ${F(nd, 0)}}{1000 + ${s.value}} = ${F(l1, 2)}`],
        ['In the WACC cheap debt gets a larger weight, but the cost of equity rises as well. Paying entirely from debt gives the highest earnings per share, and the highest risk.', null],
      ]);
    }
    upd();
  }

  function vizSoft(root) {
    const f = frame(root, 'One group, two values', 'A conglomerate has two divisions: software (EBITDA 100) and paper (EBITDA 150). Net debt 600, 100 million shares. The whole is valued by the market at 7 times EBITDA.');
    const a = slider(f.ctr, { label: 'Multiple of software companies', min: 8, max: 25, step: 0.5, value: 15, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Multiple of paper companies', min: 3, max: 9, step: 0.25, value: 5, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Lost common services, yearly cost', min: 0, max: 40, step: 2, value: 12, format: n0 }, upd);
    function upd() {
      const now = (250 * 7 - 600) / 100, A = 100 * a.value, B = 150 * b.value, C = c.value * (A + B) / 250, sp = (A + B - C - 600) / 100, M = Math.max(A + B, 1750, 1);
      f.plot.innerHTML = bars([{ label: 'Whole group today', w: 1750 / M * 100, color: MUTED, text: '1,750' }, { label: 'Software alone', w: A / M * 100, color: C1, text: n0(A) }, { label: 'Paper alone', off: A / M * 100, w: B / M * 100, color: C3, text: n0(B) }, { label: 'Loss of common services', off: (A + B - C) / M * 100, w: C / M * 100, color: C2, text: n0(-C) }]);
      f.out.innerHTML = `<span>Value per share today <b>${n2(now)}</b>, separated <b>${n2(sp)}</b> (${p0(sp / now - 1)})</span><span>Conglomerate discount: <b>${p0(1 - 1750 / (A + B - C))}</b></span>`;
      explain(f.calc, [
        ['Sum of the parts:', T`100\cdot ${F(a.value, 1)} + 150\cdot ${F(b.value, 2)} = ${F(A + B, 0)}`],
        ['Yearly loss of common services at the average multiple:', T`${c.value}\cdot\frac{${F(A + B, 0)}}{250} = ${F(C, 0)}`],
        ['Per share, after net debt:', T`\frac{${F(A + B - C, 0)} - 600}{100} = ${F(sp, 2)}`],
        ['With a spin-off no money comes in, the old shareholders own both. With a sale cash comes in, but tax has to be paid, and future growth belongs to someone else.', null],
      ]);
    }
    upd();
  }

  function vizLbk(root) {
    const f = frame(root, 'Sale and leaseback', 'A chain sells its warehouse (book value 60) and leases it back for 15 years. EBITDA 100, depreciation 30 (of this warehouse 4), debt 350.');
    const p = slider(f.ctr, { label: 'Sale price', min: 60, max: 200, step: 5, value: 120, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Rate implicit in the lease', min: 0.03, max: 0.12, step: 0.0025, value: 0.065, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Interest rate of the debt repaid', min: 0.03, max: 0.15, step: 0.0025, value: 0.09, format: p2 }, upd);
    function upd() {
      const af = (1 - (1 + r.value) ** -15) / r.value, L = p.value / af, sv = p.value * k.value;
      f.plot.innerHTML = table(['', 'Before', 'After'], [['Cash received', '0', n0(p.value)], ['Loans', '350', n0(350 - p.value)], ['Lease liability', '0', n0(p.value)], ['Loans + lease', '350', '350'], ['Interest a year (first year)', n1(350 * k.value), n1((350 - p.value) * k.value + p.value * r.value)], ['Depreciation of the warehouse / right of use', '4.0', n1(p.value / 15)], ['Yearly rent paid', '0', n1(L)]]);
      f.out.innerHTML = `<span>Yearly rent: <b>${n1(L)}</b></span><span>Interest saved in the first year: <b>${n1(p.value * (k.value - r.value))}</b></span><span>${k.value > r.value ? 'The lessor gets money more cheaply than we do: worthwhile' : 'We exchange cheap debt for expensive'}</span>`;
      explain(f.calc, [
        ['Rent, so that the buyer gets its return:', T`${p.value}\ \Big/\ \frac{1 - ${F(1 + r.value, 4)}^{-15}}{${F(r.value, 4)}} = ${F(L, 1)}`],
        ['The money repays loans, but the lease is a debt as well: total obligations do not fall.', T`(350 - ${p.value}) + ${p.value} = 350`],
        ['Saving in the first year:', T`${p.value}\cdot(${P(k.value, 2)} - ${P(r.value, 2)}) = ${F(p.value * (k.value - r.value), 1)}`],
        ['Simplification: in accounting only part of the gain on the sale is recognised immediately, and the right-of-use asset is recorded at a proportion of book value.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2corp/restructuring', level: 'II',
    kicker: 'CFA Level II · Corporate Issuers',
    title: 'Corporate Restructuring',
    lead: 'Monday morning, 7 o’clock: “Company A buys company B for 1.6 billion.” By 9 o’clock the market opens, and until then you have to decide whether this is good news. This chapter gives an order for it: what happened, does it matter, how much is it worth, and what will earnings, debt and the cost of capital look like afterwards.',
    tex: T`EPS_{\text{new}} = \frac{\htmlClass{c-beta}{NI_A + NI_T + \text{synergy}} - \htmlClass{c-prem}{\text{cost of financing}}}{\text{shares}_A + \text{new shares}}`,
    legend: [['c-beta', 'what we get'], ['c-prem', 'what it costs']],
    story: [
      ['rs-type', '<path d="M20 32 H48 M40 24 L50 32 L40 40" fill="none" stroke="currentColor" stroke-width="4"/><rect x="54" y="16" width="26" height="32" fill="none" stroke="currentColor" stroke-width="3"/><path d="M86 32 H108 M100 24 L110 32 L100 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Kinds and motives', 'Buy, sell, transform'],
      ['rs-first', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 16 V32 L74 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'First two hours', 'What, why, is it material?'],
      ['rs-val', '<path d="M18 54 H102 M30 54 V36 M52 54 V26 M74 54 V30 M94 54 V14" stroke="currentColor" stroke-width="6"/><path d="M22 28 H102" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="5 4"/>', 'Valuation', 'Peers and past deals'],
      ['rs-mod', '<path d="M22 12 H98 V54 H22 Z M22 26 H98 M22 40 H98 M60 12 V54" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="80" cy="47" r="4" fill="var(--hero-accent)"/>', 'After the deal', 'EPS, leverage, WACC'],
    ],
    secs: [
      ['rs-theory', 'Theory', 'Theory: why do companies change shape?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Synergy</b><p>The two together are worth more than separately.</p></div>
<div><b>Takeover premium</b><p>What the buyer pays above the previous price.</p></div>
<div><b>Enterprise value (EV)</b><p>Equity + debt − cash: price of the whole business.</p></div>
<div><b>Spin-off</b><p>A division becomes an independent company, its shares are given to the old shareholders.</p></div>
<div><b>Accretive, dilutive</b><p>Earnings per share rise, or fall because of the deal.</p></div>
<div><b>Pro forma</b><p>Statement as if the deal had already happened.</p></div>
<div><b>Conglomerate discount</b><p>A mixed group is worth less than its parts.</p></div>
<div><b>Leveraged buyout (LBO)</b><p>Purchase of a company mostly from debt, which its own cash flow repays.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1960s the fashion was conglomerates: <b>ITT</b> had a telephone company, hotels, a bakery and car hire at the same time. Investors rewarded growth, until they noticed that they could diversify themselves more cheaply. In the 1980s the opposite came: financiers bought these groups from debt and sold them in parts for more. In 1988 the struggle for <b>RJR Nabisco</b> ended at 25 billion dollars. Since then companies have been growing together and falling apart in waves. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: change creates value if the business gets better by it</h3>
<p>Adding up two companies creates nothing in itself. There has to be something that is not possible separately: lower costs, more customers, better management. And even if there is, the question remains who receives it. If the premium is larger than the synergy, the sellers have received everything, and more.</p>
<deal flow>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Synergies are realised.</b> Cost savings often, revenue synergies much more rarely.</p>
<p><b>2. Similar companies have similar values.</b> This is what multiples are based on. If the whole industry is overpriced, so is our estimate.</p>
<p><b>3. The deal is completed.</b> Authorities, shareholders or lenders may say no.</p>
<p><b>4. Motives are what they say.</b> Growth for its own sake, or a manager’s pride, is never in the press release.</p>
</div>`],
      ['rs-type', 'Kinds and motives', 'Kinds and motives of corporate change', T`
<viz type>
<table class="t"><tr><th>Family</th><th>Kinds</th><th>Motives</th></tr>
<tr><td><b>Investment</b></td><td>equity investment (under 50%), joint venture, acquisition</td><td>synergies, growth, abilities and resources, cheap target</td></tr>
<tr><td><b>Divestment</b></td><td>sale, spin-off</td><td>focus on the core business, high valuation, need for money, requirement of an authority</td></tr>
<tr><td><b>Restructuring</b></td><td>cost (outsourcing, offshoring); balance sheet (sale and leaseback, dividend recapitalisation); reorganisation in court</td><td>better return on capital, or financial distress</td></tr></table>
<p><b>What sets them off?</b> From above: rising share prices, cheap credit (deals come in waves), shocks to the industry. <b>Leveraged buyout:</b> all three in turn. The fund buys from debt, sells unnecessary parts, transforms the rest, then sells it.</p>
<div class="compare">
<div><h4>Sale</h4><p>Money comes in, all risk goes away. Good if there are several bidders.</p></div>
<div><h4>Spin-off</h4><p>No money. Better focus, own share-based pay, and shareholders keep the growth.</p></div>
</div>`],
      ['rs-first', 'First two hours', 'Initial evaluation: what, why, when, is it material?', T`
<ol class="steps">
<li><b>What is happening?</b><p>Parties, price, form of payment, conditions.</p></li>
<li><b>Why?</b><p>The reasons given, and what may be behind them. Does it fit the strategy so far?</p></li>
<li><b>When?</b><p>Expected closing, approvals needed. Until then only the probability is in the price.</p></li>
<li><b>Is it material?</b><p>By size (usually above 10%) and by fit. If not, we can stop here.</p></li>
</ol>
<viz mat>`],
      ['rs-val', 'Valuation', 'Preliminary valuation', T`
<viz cca>
<table class="t"><tr><th></th><th>Listed companies (CCA)</th><th>Past transactions (CTA)</th><th>Discounted cash flow</th></tr>
<tr><td><b>Source</b></td><td>market prices</td><td>prices of acquisitions</td><td>own forecast</td></tr>
<tr><td><b>Premium</b></td><td>not included: best for a spin-off</td><td>included: best for an acquisition</td><td>synergies can be added</td></tr>
<tr><td><b>For</b></td><td>much, fresh data</td><td>real transactions, may be a defence in a lawsuit</td><td>flexible, shows the assumptions</td></tr>
<tr><td><b>Against</b></td><td>takes over the errors of the market; peers may not exist</td><td>few and old deals; conditions differed</td><td>sensitive to growth and discount rate</td></tr></table>
<viz soft>`],
      ['rs-mod', 'After the deal', 'Pro forma model: earnings, leverage, cost of capital', T`
<viz eps>
<ol class="steps">
<li><b>Revenue</b><p>together ± synergy or loss.</p></li>
<li><b>Costs</b><p>together − savings + integration costs.</p></li>
<li><b>Depreciation</b><p>of both + amortisation of newly recognised intangibles.</p></li>
<li><b>Interest</b><p>of the acquirer + of the new debt and the target’s debt taken over.</p></li>
<li><b>Tax</b><p>weighted average.</p></li>
<li><b>Number of shares</b><p>+ newly issued ones.</p></li>
</ol>
<table class="t"><tr><th>Action</th><th>In the statements</th></tr>
<tr><td>equity investment, joint venture</td><td>equity method: one line, no revenue</td></tr>
<tr><td>acquisition</td><td>full consolidation, goodwill, noncontrolling interest</td></tr>
<tr><td>divestment</td><td>revenue, costs and assets go out; gain or loss; cash (in case of a sale)</td></tr>
<tr><td>cost programme</td><td>one-off cost now, savings later: correct both in the model</td></tr>
<tr><td>sale and leaseback</td><td>cash in, lease liability in; EBITDA unchanged under IFRS 16</td></tr></table>
<viz lbk>`],
      ['rs-prac', 'In practice', 'How is it done in practice? Four hours on a Monday', T`
<ol class="steps">
<li><b>6:55</b><span class="who">industry analyst</span><p>Tool maker buys a German sensor company for 2.1 billion. Own enterprise value: 9 billion. Material.</p></li>
<li><b>7:10</b><p>Premium 38%. EV/EBITDA 14; past deals 11 to 13.</p></li>
<li><b>7:30</b><p>70% from debt. Net debt/EBITDA from 1.4 to 2.7. The rating will probably be lowered by one notch.</p></li>
<li><b>8:00</b><p>Company: “accretive by 5% from the second year.” Without the promised 60 million of synergies: dilutive by 1%.</p></li>
<li><b>8:20</b><p>Premium: 520 million. Synergies after tax, capitalised at 10 times: 450 million. The premium is larger.</p></li>
<li><b>8:45</b><p>Note: “Good company, too expensive. −4 to −6%.”</p></li>
<li><b>Closing</b><p>−5.3%. The bid falls through in autumn at the antitrust authority, and the price returns.</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 740, h: 175, aria: 'Steps of the analysis', nodes: { A: { x: 95, y: 60, label: 'Initial', sub: 'what, why, material?', kind: 'me', w: 160 }, B: { x: 285, y: 60, label: 'Preliminary', sub: 'multiples, premium', kind: 'mkt', w: 155 }, C: { x: 470, y: 60, label: 'Model', sub: 'pro forma, WACC', kind: 'mkt', w: 145 }, D: { x: 650, y: 60, label: 'Decision', sub: 'new thesis', kind: 'bank', w: 130 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c1' }, { from: 'C', to: 'D', color: 'c1' }], caption: 'After every step we may stop, if it turns out that the action is not important.' },
    },
    viz: { type: vizType, mat: vizMat, cca: vizCca, soft: vizSoft, eps: vizEps, lbk: vizLbk },
    qa: [
      ['What are the types of corporate structural change, and their motives?', 'Investment: equity investment, joint venture, acquisition; motives are synergy, growth, obtaining abilities and resources, an undervalued target. Divestment: sale and spin-off; motives are focus, liquidity, high valuation, regulatory requirement. Restructuring: of costs, of the balance sheet, or court reorganisation; the aim is a better return on capital or solving financial distress. A leveraged buyout combines all three.', ['three families', 'motives', 'LBO']],
      ['How does an analyst evaluate an announced transaction?', 'First the initial evaluation: what, why, when, and whether it is material by size (usually over 10% of enterprise value) and fit with the strategy. Then preliminary valuation with multiples and premiums. If it is justified, pro forma statements and effects on earnings per share, leverage and WACC. Finally the investment thesis is updated.', ['four steps', 'materiality', 'updating the thesis']],
      ['Compare comparable company and comparable transaction analysis.', 'The first uses multiples of listed companies, and so does not contain a takeover premium, which has to be added separately; it is mostly suitable for valuing spin-offs. The second uses prices of past acquisitions, therefore the premium is included, which suits acquisitions. Weaknesses: the first takes over the errors of the market, for the second there may be few or outdated transactions.', ['trading vs deal prices', 'premium', 'scarce data']],
      ['When does a deal increase earnings per share, and is it enough?', 'If the earnings of the target together with synergies exceed the after-tax cost of financing, measured against the newly issued shares. For example, if the P/E paid is lower than the acquirer’s own P/E, or debt is cheap. It is not enough: leverage and risk may grow, and value is only created if synergies are larger than the premium paid.', ['earnings vs financing cost', 'leverage', 'synergy > premium']],
      ['Why is a spin-off carried out instead of a sale?', 'A spin-off improves focus and transparency, allows separate share-based pay, and shareholders retain the future growth of the division; it is often tax-free. It brings no money, however. A sale brings cash that can be returned or invested, and it is favourable if several bidders are competing, but usually has tax consequences.', ['focus, no proceeds', 'shareholders keep both', 'sale: cash, tax']],
    ],
    probs: [
      ['Value of the target', 'Target: EBITDA 80, debt 150, cash 30, 40 million shares. Peers 9 times, past deals 11.5 times EBITDA; usual premium 28%. Values per share?', [
        ['Peers', T`$$\frac{720 - 150 + 30}{40} = 15.0$$`],
        ['With the premium', T`$$15.0\cdot 1.28 = 19.2$$`],
        ['Past deals', T`$$\frac{920 - 120}{40} = 20.0$$`],
        ['Offer', 'An offer between 19 and 20 seems right.']]],
      ['Earnings per share after a share deal', 'Acquirer: net income 400, 200 million shares, price 50. Target: net income 60, price 1,200 in shares. Synergies 20 before tax, tax 25%. Accretive?', [
        ['New shares', T`$$1200/50 = 24\ \text{million}$$`],
        ['New earnings per share', T`$$\frac{400 + 60 + 15}{224} = 2.12$$`],
        ['Compared', T`$$2.00\ \to\ 2.12:\ +6\%$$`],
        ['Why?', 'Own P/E is 25, the price paid only 20 times.']]],
      ['Leverage and WACC', 'Before: debt 500 (5%), equity 2,500 (9%), EBITDA 400. The deal of 1,000 is entirely from debt at 7%, target EBITDA 110. Cost of equity rises to 10%. Tax 20%. Debt/EBITDA and WACC?', [
        ['Leverage', T`$$\frac{500}{400} = 1.25\ \to\ \frac{1500}{510} = 2.94$$`],
        ['WACC before', T`$$\tfrac16\cdot 5\cdot 0.8 + \tfrac56\cdot 9 = 8.17\%$$`],
        ['WACC after', T`$$\frac{1500}{4000}\cdot 6.33\cdot 0.8 + \frac{2500}{4000}\cdot 10 = 1.90 + 6.25 = 8.15\%$$ Practically unchanged: the advantage of cheap debt is offset by dearer equity.`]]],
      ['Did they overpay?', 'Premium 35% on a market value of 900. Synergies 45 a year after tax, from the third year, discounted at 9% without growth. Integration cost 60 now.', [
        ['Premium', T`$$315$$`],
        ['Value of synergies', T`$$\frac{45}{0.09}\cdot\frac{1}{1.09^2} = 421$$`],
        ['Balance', T`$$421 - 60 - 315 = +46$$ Creates little value, and if synergies are 15% lower, nothing.`]]],
      ['Sum of the parts', 'Group: EV 3,000. Division A: EBITDA 120, peers 14; division B: EBITDA 200, peers 7.5. Common costs lost at separation 15 a year (average multiple). Is it worth separating?', [
        ['Parts', T`$$1680 + 1500 = 3180$$`],
        ['Loss', T`$$15\cdot\frac{3180}{320} = 149$$`],
        ['Balance', T`$$3031 - 3000 = +31$$ Hardly: one-off costs would take it away.`]]],
    ],
    vignette: '<p><b>Case.</b> Ingrid Falk covers Norra, a maker of kitchen appliances: enterprise value 6,000 million, EBITDA 600, depreciation 150, net debt 900 at 5%, 100 million shares at 51, tax 25%. Norra announces that it is buying Cucina for 900 million in cash, entirely from new debt at 6%. Cucina: EBITDA 90, depreciation 20, no debt, market value before the announcement 680. Expected synergies 25 a year; amortisation of acquired intangibles 15. Similar listed companies are valued at 8 times, past acquisitions at 10.5 times EBITDA.</p>',
    mcq: [
      ['By size the acquisition is:', ['material, 15% of enterprise value', 'not material', 'material only because of its fit'], 0, '900/6000.'],
      ['Takeover premium:', ['24%', '32%', '36%'], 1, '900/680 − 1.'],
      ['EV/EBITDA paid compared with past deals:', ['lower', 'higher', 'equal'], 0, '10.0 against 10.5.'],
      ['Norra’s earnings per share before:', ['3.04', '3.38', '4.05'], 0, '(600 − 150 − 45)·0.75/100.'],
      ['Earnings per share after, with synergies:', ['3.04', '3.23', '3.56'], 1, '(405 + 70 + 25 − 15 − 54)·0.75/100 = 3.23.'],
      ['Net debt / EBITDA after the deal (with synergies):', ['1.5', '2.5', '3.0'], 1, '1800/715.'],
      ['Which method gives the price of an acquisition without adding a premium?', ['comparable companies', 'comparable transactions', 'neither'], 1, 'Past acquisition prices already contain the control premium. Values of listed comparable companies do not, so a premium must be added.'],
      ['If Norra had paid with new shares instead of debt:', ['leverage would be lower', 'leverage would be higher', 'EPS would certainly be higher'], 0, 'Shares increase equity instead of debt. Whether earnings per share rise depends on the price at which the shares are issued.'],
      ['Norra later distributes the shares of its lighting division to its shareholders. This is:', ['a sale', 'a spin-off', 'a recapitalisation'], 1, 'Shareholders receive shares of the separated business in proportion to their holdings. There is no buyer, as there would be in a sale.'],
      ['In a spin-off the parent receives:', ['cash', 'nothing directly', 'debt'], 1, 'The shares go directly to shareholders, so no cash flows into the company. If it needs money, a sale or an equity carve-out is suitable.'],
      ['A dividend recapitalisation:', ['replaces equity by debt', 'replaces debt by equity', 'is a cost restructuring'], 0, 'The company borrows and distributes the money. The business remains the same, only its financing changes.'],
      ['On the day of the announcement Norra’s share fell. The most likely explanation:', ['the market considers the premium larger than the synergies', 'the deal is not material', 'EPS will fall'], 0, 'Norra pays 220 above market value. If investors value the 25 a year of synergies at less than that or doubt them, value passes to the sellers.'],
    ],
    sum: {
      formulas: [['takeover premium', T`$\dfrac{\text{offer} - \text{previous price}}{\text{previous price}}$`, 'price before the rumours'], ['CCA', T`$\dfrac{\text{EBITDA}\cdot\text{multiple} - \text{net debt}}{\text{shares}}$`, '+ premium'], ['CTA', 'the same with multiples of deals', 'premium included'], ['new EPS', T`$\dfrac{NI_A + NI_T + \text{synergy} - \text{financing}}{\text{old + new shares}}$`, 'after tax'], ['materiality', '> 10% of EV or revenue', 'or change of direction'], ['value created', 'value of synergies − premium − costs', '']],
      mistakes: [['Accretive = good deal.', 'Synergy has to exceed the premium.'], ['Premium above the price on the day of the news.', 'Before the rumours.'], ['A spin-off brings money.', 'It does not.'], ['After a leaseback debt is lower.', 'A lease is also debt.']],
      terms: [['synergy', 'extra value of being together'], ['spin-off', 'division distributed to shareholders'], ['LBO', 'purchase from debt'], ['sale and leaseback', 'sell it and rent it back'], ['accretion', 'growth of earnings per share'], ['conglomerate discount', 'whole is worth less than its parts']],
      goals: [['Types and motives', '<a href="#rs-type">Part 1</a>, T1, T5'], ['Initial evaluation, materiality', '<a href="#rs-first">Part 2</a>, T2'], ['Valuation methods', '<a href="#rs-val">Part 3</a>, T3, P1, P5'], ['Effect on EPS, leverage, WACC; evaluating actions', '<a href="#rs-mod">Part 4</a>, T4, P2–P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2corp/costcapital">Cost of Capital: Advanced Topics</a>.',
    },
    defs: { E: ['Earnings per share', ''], A: ['Net income of the acquirer', ''], T: ['Net income of the target', ''] },
    symbols: [[T`EPS_{\text{new}}`, 'E'], ['EPS', 'E'], ['NI_A', 'A'], ['NI_T', 'T']],
    terms: [['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['conglomerate', 'Group of unrelated businesses.'], ['outsourcing', 'Giving an activity to an outside company.'], ['offshoring', 'Moving an activity to a cheaper country within the company.'], ['multiple', 'Price divided by a financial figure.'], ['goodwill', 'Price paid above the fair value of net assets.'], ['WACC', 'Weighted average cost of capital.']],
  });
})();
