/* FRM Part II · Operational Risk and Resilience · Case Study: Investor Protection and Compliance
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizReg(root) {
    caseLab(root, 'MiFID II or Dodd–Frank?', 'EU and US, similar aims, different ways.', [
      ['Clients are divided into retail, professional and eligible counterparty.', 0, 'MiFID II', 'Protection decreases with experience.'],
      ['Banks may not trade for their own account as a rule and only hold small stakes in hedge funds.', 1, 'Dodd–Frank', 'Volcker rule.'],
      ['Independent advisers may not keep commissions from product providers.', 0, 'MiFID II', 'Ban on inducements for independent advice.'],
      ['An office protects borrowers of mortgages, student loans and credit cards.', 1, 'Dodd–Frank', 'Consumer Financial Protection Bureau (CFPB).'],
      ['Whistle-blowers receive 10 to 30% of the sanctions collected.', 1, 'Dodd–Frank', 'Programme of the SEC and CFTC.'],
      ['Research must be paid for separately from trading commissions.', 0, 'MiFID II', 'Relaxed again by the EU in 2024.'],
      ['Standardised over-the-counter derivatives must be cleared centrally.', 2, 'Both', 'In the EU by EMIR; trading duty in MiFIR.'],
    ], ['MiFID II', 'Dodd–Frank', 'Both']);
  }

  function vizSui(root) {
    const f = frame(root, 'Suitable for this customer?', 'Rough test of the suitability of a structured product (risk 5 of 7, term 6 years, loss of up to 60% possible).');
    const k = slider(f.ctr, { label: 'Knowledge and experience', min: 0, max: 3, step: 1, value: 1, format: v => ['none', 'basic', 'good', 'expert'][v] }, upd);
    const h = slider(f.ctr, { label: 'Investment horizon (years)', min: 1, max: 20, step: 1, value: 4, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk tolerance (1 to 7)', min: 1, max: 7, step: 1, value: 4, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Share of total assets', min: 0.01, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss the customer can bear (share of total assets)', min: 0, max: 0.6, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const T0 = [['Knowledge', 'at least good', k.value >= 2], ['Horizon', 'at least 6 years', h.value >= 6], ['Risk tolerance', 'at least 5', r.value >= 5], ['Ability to bear losses', `${p0(0.6 * s.value)} possible, ${p0(l.value)} bearable`, 0.6 * s.value <= l.value + 1e-9]], n = T0.filter(t => !t[2]).length;
      f.plot.innerHTML = table(['Criterion', 'Requirement', 'Fulfilled?'], T0.map(t => [t[0], t[1], t[2] ? 'yes' : '<b>no</b>']));
      f.out.innerHTML = `<span><b>${n ? `Not suitable: ${n} of 4 criteria violated` : 'Suitable'}</b></span><span>Largest suitable share: <b>${p0(Math.min(1, l.value / 0.6))}</b></span>`;
      explain(f.calc, [['Greatest loss against ability:', T`0.60\cdot ${F(s.value, 2)} = ${P(0.6 * s.value, 0)} \;\text{vs}\; ${P(l.value, 0)}`], ['All criteria must be met. A high risk tolerance does not compensate for lacking ability. Advice requires this suitability test; for orders without advice in complex products an appropriateness test (knowledge) is enough.', null]]);
    }
    upd();
  }

  function vizSpo(root) {
    const f = frame(root, 'Spoofing: orders meant to be cancelled', 'Real aim: to sell 10 contracts at a better price.');
    const q = slider(f.ctr, { label: 'Size of fake buy orders (contracts)', min: 0, max: 1000, step: 10, value: 400, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Genuine buy orders in the book', min: 50, max: 1000, step: 10, value: 200, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Price reaction to full imbalance (ticks)', min: 0, max: 10, step: 0.5, value: 6, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Repetitions a day', min: 1, max: 200, step: 1, value: 40, format: n0 }, upd);
    function upd() {
      const sell = 200, im = x => (x - sell) / (x + sell), d = e.value * (im(g.value + q.value) - im(g.value)), gain = 10 * d * 10 * n.value;
      f.plot.innerHTML = bars([{ label: 'Sell orders', off: 0, w: 100 * sell / (g.value + q.value + sell), color: MUTED, text: '200' }, { label: 'Genuine buy orders', off: 0, w: 100 * g.value / (g.value + q.value + sell), color: C1, text: n0(g.value) }, { label: 'Fake buy orders', off: 100 * g.value / (g.value + q.value + sell), w: 100 * q.value / (g.value + q.value + sell), color: C2, text: n0(q.value) }]);
      f.out.innerHTML = `<span>Price moves <b>${n1(d)} ticks</b></span><span>Illicit gain a day: <b>${n0(gain)}</b> (tick value 10)</span>`;
      explain(f.calc, [['Imbalance before and after:', T`\frac{${g.value} - 200}{${g.value} + 200} = ${F(im(g.value), 2)},\qquad \frac{${g.value + q.value} - 200}{${g.value + q.value} + 200} = ${F(im(g.value + q.value), 2)}`], ['Warning signs for surveillance: large orders cancelled within seconds, small executions on the opposite side, repeated pattern. Cancelling as such is legal; the intention to deceive is not.', null]]);
    }
    upd();
  }

  function vizBex(root) {
    const f = frame(root, 'Best execution: detour through one’s own venue', 'Order to buy 10,000 shares, price about 50. First 0.5 seconds in the broker’s own dark pool, then to the exchange.');
    const p = slider(f.ctr, { label: 'Probability of execution in the own pool', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Price advantage there (cents)', min: 0, max: 2, step: 0.1, value: 0.5, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Price deterioration through delay (cents)', min: 0, max: 2, step: 0.1, value: 0.3, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Such orders a year (thousand)', min: 1, max: 1000, step: 1, value: 200, format: n0 }, upd);
    function upd() {
      const v = p.value * a.value - (1 - p.value) * d.value, tot = v * 10000 / 100 * n.value * 1000 / 1e6, X = linspace(0, 1, 40), y = x => x * a.value - (1 - x) * d.value;
      draw(f.plot, { height: 170, x: { domain: [0, 1], label: 'Probability of execution in the own pool', format: p0 }, y: { domain: [-2.1, 2.1], label: 'Advantage (cents)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'hline', value: 0, color: MUTED }, { type: 'points', data: [[p.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected effect: <b>${s2(v)} cents</b> per share</span><span>For customers a year: <b>${tot < 0 ? '−' : '+'}${n1(Math.abs(tot))} million</b></span><span>Worthwhile above <b>${a.value + d.value > 0 ? p0(d.value / (a.value + d.value)) : 'any'}</b></span>`;
      explain(f.calc, [['Expected value:', T`${F(p.value, 2)}\cdot ${F(a.value, 1)} - ${F(1 - p.value, 2)}\cdot ${F(d.value, 1)} = ${F(v, 2)}`], ['The rule is violated not by the detour as such but by knowing the figures and not reviewing the routing.', null]]);
    }
    upd();
  }

  function vizFin(root) {
    const f = frame(root, 'Why fines must exceed the gain', 'Deterrence by expected value.');
    const g = slider(f.ctr, { label: 'Illicit gain (million)', min: 1, max: 500, step: 1, value: 170, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of being caught', min: 0.05, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Fine including return of the gain (million)', min: 0, max: 2000, step: 20, value: 920, format: n0 }, upd);
    function upd() {
      const X = linspace(0.05, 1, 60), v = g.value - p.value * s.value;
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Probability of being caught', format: p0 }, y: { domain: [0, 2000], label: 'Necessary fine (million)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, g.value / x]).filter(q => q[1] <= 2000), color: C1, width: 3 }, { type: 'points', data: [[p.value, s.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Necessary: more than <b>${n0(g.value / p.value)} million</b></span><span>Expected result of the offence: <b>${v < 0 ? '−' : '+'}${n0(Math.abs(v))} million</b>${v > 0 ? ': worthwhile, deterrence fails' : ''}</span>`;
      explain(f.calc, [['Threshold:', T`\frac{${g.value}}{${F(p.value, 2)}} = ${F(g.value / p.value, 0)}\ \text{million}`], ['Returning the gain alone never deters unless every offence is discovered.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/investor', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 14',
    title: 'Case Study: Investor Protection and Compliance',
    lead: 'In a shop you see the apple before you buy it. In finance you buy a promise that somebody else understands better than you do. Investor protection tries to straighten this imbalance: with duties to inform, to ask, to advise in the customer’s interest and to execute at the best price. The largest fines in financial history were paid for violating them.',
    tex: T`\htmlClass{c-prem}{\text{fine}} \gt \frac{\htmlClass{c-beta}{\text{illicit gain}}}{P(\text{caught})}`,
    legend: [['c-beta', 'what the offence brings'], ['c-prem', 'what deterrence requires']],
    story: [
      ['iv-mif', '<g fill="var(--hero-accent)"><circle cx="60" cy="10" r="4"/><circle cx="76" cy="16" r="4"/><circle cx="84" cy="32" r="4"/><circle cx="76" cy="48" r="4"/><circle cx="60" cy="54" r="4"/><circle cx="44" cy="48" r="4"/><circle cx="36" cy="32" r="4"/><circle cx="44" cy="16" r="4"/></g><path d="M52 32 L58 38 L70 24" fill="none" stroke="currentColor" stroke-width="5"/>', 'MiFID', 'Protection in the EU'],
      ['iv-dod', '<path d="M14 54 H106 M24 48 V24 M44 48 V24 M76 48 V24 M96 48 V24 M10 22 L60 6 L110 22 Z" stroke="currentColor" stroke-width="5" fill="none"/><path d="M60 26 V48" stroke="var(--hero-accent)" stroke-width="7"/>', 'Dodd–Frank', 'Protection in the US'],
      ['iv-con', '<path d="M60 8 V52 M30 16 H90 M40 52 H80" stroke="currentColor" stroke-width="5"/><path d="M16 38 H44 L30 16 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M76 38 H104 L90 16 Z" fill="var(--hero-accent)"/>', 'Conduct', 'Knowledge against trust'],
      ['iv-cas', '<path d="M12 50 L30 40 L42 46 L56 14 L62 48 L80 38 L108 42" fill="none" stroke="currentColor" stroke-width="5"/><path d="M56 14 V52" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="6 4"/>', 'Cases', 'Auctions, fake orders, detours'],
    ],
    secs: [
      ['iv-theory', '0. Theory', 'Protecting whoever knows less', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Information asymmetry</b><p>The seller knows more than the buyer.</p></div>
<div><b>Conflict of interest</b><p>Own advantage against the customer’s.</p></div>
<div><b>Suitability</b><p>Product fits knowledge, aims, finances of the customer.</p></div>
<div><b>Appropriateness</b><p>Customer understands the risks (orders without advice).</p></div>
<div><b>Best execution</b><p>Best possible result for the customer: price, cost, speed, probability of execution.</p></div>
<div><b>Inducements</b><p>Commissions from third parties.</p></div>
<div><b>Spoofing</b><p>Orders placed with the intention of cancelling them, to deceive.</p></div>
<div><b>Market abuse</b><p>Insider dealing and manipulation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Kansas passed the first “blue sky law” in 1911 against sellers who, as the saying went, would sell building plots in the blue sky. After the crash of 1929 it became federal law: whoever sells securities has to tell the truth about them. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: disclosure is not enough</h3>
<p>At first legislators trusted in information: whoever is told everything can decide. Since 2008 it has been clear that 200 pages of small print protect nobody. Newer rules therefore interfere earlier: in design, remuneration and target group.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Customers answer honestly</b> about knowledge and risk.</p>
<p><b>2. Firms calculate.</b> If fines are smaller than gains they are a business expense.</p>
<p><b>3. What is legal today was not always prohibited,</b> and vice versa: rules change.</p>
</div>`],
      ['iv-mif', '1. MiFID', 'Protection in the EU', T`
<p>The first directive applied from November 2007, MiFID II together with the regulation MiFIR since 3 January 2018. A directive must be turned into national law, a regulation applies directly.</p>
<table class="t"><thead><tr><th>Subject</th><th>Core</th></tr></thead><tbody>
<tr><td>Client classes</td><td>retail (most protection), professional, eligible counterparty</td></tr>
<tr><td>Information</td><td>fair, clear, not misleading; all costs in one figure</td></tr>
<tr><td>Advice</td><td>independent or not; suitability with written statement</td></tr>
<tr><td>Product governance</td><td>target market for each product, by manufacturer and distributor</td></tr>
<tr><td>Remuneration</td><td>no incentives against the customer’s interest</td></tr>
<tr><td>Best execution</td><td>“all sufficient steps”</td></tr>
<tr><td>Transparency</td><td>before and after trading, also bonds and derivatives; trading venues</td></tr>
<tr><td>Records</td><td>recording of calls, transaction reports</td></tr>
</tbody></table>
<viz vizSui>`],
      ['iv-dod', '2. Dodd–Frank', 'Protection in the US', T`
<table class="t"><thead><tr><th>Element (2010)</th><th>Aim</th></tr></thead><tbody>
<tr><td>Investor protection (Title IX)</td><td>advisory committee to the SEC, whistle-blower programme</td></tr>
<tr><td>Derivatives (Title VII)</td><td>SEC and CFTC; clearing, reporting, trading on platforms</td></tr>
<tr><td>Volcker rule</td><td>limits proprietary trading and fund stakes of banks</td></tr>
<tr><td>CFPB</td><td>protection of consumers of financial products</td></tr>
<tr><td>Financial Stability Oversight Council</td><td>systemic risks</td></tr>
</tbody></table>
<viz vizReg>
<p>FINRA, a self-regulatory organisation under the SEC, supervises brokers.</p>`],
      ['iv-con', '3. Conduct', 'Knowledge against trust', T`
<h3>Drivers of violations</h3>
<ul><li>information asymmetry, above all with private investors;</li><li>traders dealing for customers and the own book;</li><li>volatile markets: more transactions, more errors, better hiding places;</li><li>pressure, weak ethical culture, few controls.</li></ul>
<p>Intentional violations resemble internal fraud, unintentional ones errors: controls are the same except deterrence.</p>
<viz vizFin>
<table class="t"><thead><tr><th>Control</th><th>Example</th></tr></thead><tbody>
<tr><td>Preventive</td><td>information barriers, approval of products, training</td></tr>
<tr><td>Detective</td><td>surveillance of orders, chat and voice; mystery shopping</td></tr>
<tr><td>Culture</td><td>remuneration by customer benefit, protected reporting</td></tr>
</tbody></table>`],
      ['iv-cas', '4. Cases', 'Auctions, fake orders, detours', T`
<table class="t"><thead><tr><th>Case</th><th>What?</th><th>Consequence</th></tr></thead><tbody>
<tr><td>UBS, 2008</td><td>auction rate securities sold as cash-like although auctions were about to fail</td><td>buy-back of about 11 billion plus 150 million fine</td></tr>
<tr><td>JPMorgan, 2020</td><td>spoofing in precious metals and Treasuries for eight years, hundreds of thousands of orders</td><td>920 million (CFTC)</td></tr>
<tr><td>Deutsche Bank Securities, 2022</td><td>2014 to 2018 orders first sent through its own venue; slower, fewer executions; rebates not disclosed properly</td><td>2 million (FINRA)</td></tr>
</tbody></table>
<deal dealArs>
<viz vizSpo>
<viz vizBex>
<h3>Lessons</h3>
<p>Do not confuse liquidity in good times with safety; surveillance has to look for patterns and not single orders; whoever knows that customers are disadvantaged must act; conflicts of interest must be disclosed concretely.</p>`],
      ['iv-prac', 'In practice', 'Approving a new product for private customers', T`
<ol class="steps">
<li><b>Describe</b><span class="who">product manager</span><p>Reverse convertible on three shares, coupon 9%.</p></li>
<li><b>Target market</b><span class="who">product committee</span><p>Experienced investors, horizon two years, loss of 100% bearable for this part.</p></li>
<li><b>Negative target market</b><span class="who">compliance</span><p>Customers needing capital protection.</p></li>
<li><b>Test scenarios</b><span class="who">risk management</span><p>In 18% of cases a loss, on average 37%.</p></li>
<li><b>Costs</b><span class="who">product manager</span><p>3.1% on issue, shown in euros.</p></li>
<li><b>Train</b><span class="who">sales</span><p>Whoever fails the test may not sell it.</p></li>
<li><b>Monitor</b><span class="who">compliance</span><p>12% of sales outside the target market: stopped.</p></li>
<li><b>Review</b><span class="who">product committee</span><p>After six months: complaints, actual results.</p></li>
</ol>`],
    ],
    deals: { dealArs: { w: 740, h: 270, aria: 'Auction rate securities', nodes: { E: { x: 100, y: 65, label: 'Issuer', sub: 'borrows for 30 years', kind: 'me', w: 150 }, A: { x: 370, y: 65, label: 'Auction', sub: 'every 7 to 35 days', kind: 'mkt', w: 150 }, I: { x: 640, y: 65, label: 'Investors', sub: 'believe: like cash', kind: 'mkt', w: 150 }, B: { x: 370, y: 210, label: 'Bank', sub: 'sells and supports', kind: 'bank', w: 150 } }, edges: [{ from: 'E', to: 'A', label: '', color: 'c1', both: true }, { from: 'A', to: 'I', label: '', color: 'c1', both: true }, { from: 'B', to: 'A', label: 'supporting bids', color: 'c2' }], caption: 'As long as banks bid themselves, no auction failed. In February 2008 they stopped, and investors sat on 30-year paper.' } },
    viz: { vizReg, vizSui, vizSpo, vizBex, vizFin },
    qa: [
      ['Summarise the aims and main contents of MiFID and MiFID II.', 'MiFID (2007) harmonised conduct rules, authorisation of firms and markets, and transparency in the EU. MiFID II with MiFIR (2018) reinforced investor protection through product governance, stricter rules on advice, inducements and cost disclosure, best execution, client classification and recording duties, and extended transparency and reporting to more instruments and venues.', ['conduct and transparency', 'product governance, inducements', 'reporting']],
      ['Which elements of the Dodd–Frank Act protect investors?', 'An advisory committee and extended powers for the SEC, protection and rewards for whistle-blowers, regulation of over-the-counter derivatives with central clearing, the Volcker rule limiting proprietary trading, and the Consumer Financial Protection Bureau. It also created oversight of systemic risk.', ['whistle-blowers', 'derivatives, Volcker', 'CFPB']],
      ['What can be learned from the spoofing case?', 'Over years, traders placed orders that they intended to cancel, giving a false impression of supply and demand. The duration shows failures of surveillance and culture. Lessons: surveillance must recognise patterns across orders and accounts, warnings must be followed up, managers bear responsibility, and practices once regarded as normal can become offences.', ['fake demand', 'surveillance of patterns', 'changing standards']],
      ['What does best execution require, and how was it violated in the Deutsche Bank Securities case?', 'Firms must exercise reasonable care to obtain the most favourable terms: price, speed, probability of execution, costs. From 2014 to 2018 orders were routed first to the firm’s own venue, causing delays and lower fill rates. The firm knew this but did not change the routing, did not compare alternatives sufficiently, and disclosed rebates only vaguely.', ['price, speed, fill rate', 'own venue first', 'no review, poor disclosure']],
      ['Which controls reduce violations of investor protection?', 'Product approval with target market, suitability tests, training and certification, separation of customer and proprietary trading, surveillance of trades and communication, remuneration without sales pressure, analysis of complaints, protected reporting channels and independent compliance. Culture and tone from the top determine whether they work.', ['product approval', 'surveillance', 'remuneration, culture']],
    ],
    probs: [
      ['Suitability (3 points)', 'A customer has 200,000; can bear a loss of 20,000. A product can lose 60%. Largest suitable amount? The adviser recommended 80,000: possible loss?', [
        ['Maximum', T`$$20{,}000/0.6 = 33{,}333$$`],
        ['Possible loss', T`$$48{,}000 = 24\%\ \text{of assets: unsuitable}$$`]]],
      ['Best execution (3 points)', 'Execution probability in the own pool 10%, price advantage there 0.5 cents, otherwise 0.3 cents deterioration. Expected effect? From which probability is it worthwhile?', [
        ['Effect', T`$$0.05 - 0.27 = -0.22\ \text{cents}$$`],
        ['Threshold', T`$$0.3/0.8 = 37.5\%$$`]]],
      ['Deterrence (2 points)', 'Gain 170 million, probability of being caught 30%. Minimum fine for deterrence?', [
        ['Result', T`$$567\ \text{million}$$`]]],
      ['Order imbalance (3 points)', '200 genuine buy orders and 200 sell orders; 400 fake buy orders added. Imbalance before and after?', [
        ['Before', T`$$0$$`],
        ['After', T`$$(600 - 200)/(600 + 200) = 0.5$$`]]],
      ['Statistics of fines (2 points)', 'About 82 billion dollars in 6,612 cases from 2000 to 2022. Average? One case was 11.15 billion: share?', [
        ['Average', T`$$12.4\ \text{million}$$`],
        ['Share', T`$$13.6\%:\ \text{heavy tail again}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Seldon sells private customers a “liquidity plus” note. Its price depends on weekly auctions at which the bank itself bids whenever demand is lacking. Internal e-mails show that the bank intends to stop doing so soon. Advisers receive a bonus of 1% per note, and 45% of buyers are over 75 with a money market fund as their only experience. The bank’s own trading desk places and cancels thousands of orders in the underlying bonds.</p>',
    mcq: [
      ['Case: the description “liquidity plus” is:', ['misleading, since liquidity depends on the bank’s own bids', 'fair and clear', 'required by MiFID', 'only a matter of taste'], 0, 'It corresponds to the auction rate securities of 2008.'],
      ['Case: which conflict of interest is obvious?', ['Bonus for advisers and the bank’s knowledge of the end of its support', 'Customers earn too much', 'The issuer pays interest', 'The supervisor is informed'], 0, 'Both work against the customers’ interest.'],
      ['Case: for the older buyers what was probably missing?', ['A proper suitability assessment', 'Best execution', 'Central clearing', 'A transaction report'], 0, 'Knowledge, horizon and ability to bear losses had to be examined.'],
      ['Case: cancelling thousands of orders is:', ['suspicious; intention to deceive would make it spoofing', 'always illegal', 'never relevant', 'proof of best execution'], 0, 'Market makers cancel often; what matters is intention and pattern.'],
      ['Which client group enjoys the strongest protection under MiFID II?', ['Retail clients', 'Professional clients', 'Eligible counterparties', 'All the same'], 0, 'Protection decreases with experience and size.'],
      ['The Volcker rule primarily restricts:', ['proprietary trading by banks', 'mortgages for private customers', 'insurance sales', 'interest rates'], 0, 'As well as stakes in hedge funds and private equity funds.'],
      ['Best execution refers to:', ['the best overall result: price, costs, speed, probability', 'only the lowest commission', 'execution at the bank’s own venue', 'the fastest computer'], 0, 'Routing must be reviewed regularly.'],
      ['An EU regulation such as MiFIR differs from a directive in that it:', ['applies directly in all member states', 'must be transposed first', 'is only a recommendation', 'applies only to banks'], 0, 'Directives leave the choice of form to member states.'],
      ['The record fine for spoofing (920 million) was imposed on:', ['JPMorgan', 'UBS', 'Deutsche Bank Securities', 'Knight Capital'], 0, 'It concerned precious metals and Treasury markets.'],
      ['Under MiFID II independent advisers:', ['may not keep commissions from product providers', 'may accept any commission', 'need not disclose costs', 'may only recommend own products'], 0, 'Their income should come from the customer alone.'],
      ['Compliance breaches are in the Basel taxonomy mainly part of:', ['clients, products and business practices', 'damage to physical assets', 'external fraud', 'business disruption'], 0, 'Subcategories suitability and improper market practices.'],
      ['Why does returning illicit gains not suffice as deterrence?', ['Because not every offence is discovered', 'Because gains are small', 'Because it is illegal', 'Because the customer benefits'], 0, 'The expected value of the offence would remain positive.'],
    ],
    sum: {
      formulas: [['largest suitable amount', 'bearable loss / possible loss rate', ''], ['deterrence', 'fine > gain / P(caught)', ''], ['imbalance', T`$(B-S)/(B+S)$`, 'buy and sell orders'], ['routing', T`$p\,a-(1-p)\,d$`, 'advantage a, delay d']],
      mistakes: [['Disclosed = suitable.', 'Examine.'], ['High risk tolerance is enough.', 'Ability too.'], ['Every cancellation is spoofing.', 'Intention.'], ['Liquid today = liquid.', 'Auctions 2008.']],
      terms: [['MiFIR', 'regulation accompanying MiFID II'], ['FINRA', 'self-regulator of US brokers'], ['CFTC', 'US supervisor of derivatives'], ['dark pool', 'trading venue without visible orders'], ['fill rate', 'share of orders executed']],
      goals: [['Regulations', '<a href="#iv-mif">Parts 1</a> and <a href="#iv-dod">2</a>, T1, T2, P1'], ['Cases and lessons', '<a href="#iv-con">Parts 3</a> and <a href="#iv-cas">4</a>, T3 to T5, P2 to P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/thirdparty">Case Study: Third-Party Risk Management</a>. Next: <a href="#/frm2or/modelguidance">Supervisory Guidance on Model Risk Management</a>.',
    },
    defs: { p: ['Probability of execution in the own venue', ''], a: ['Price advantage there', ''], d: ['Deterioration through delay', ''], B: ['Volume of buy orders', ''], S: ['Volume of sell orders', ''] },
    symbols: [['p', 'p'], ['a', 'a'], ['d', 'd'], ['B', 'B'], ['S', 'S']],
    terms: [['reverse convertible', 'High coupon, but repayment in shares if they fall.'], ['ticks', 'Smallest price steps.'], ['structured product', 'Security combined with derivatives.']],
  });
})();
