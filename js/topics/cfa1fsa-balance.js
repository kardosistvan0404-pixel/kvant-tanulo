/* CFA Level I · Financial Statement Analysis · Reading 29: Analyzing Balance Sheets
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace } = KT.tools;

  function vizGw(root) {
    const f = frame(root, 'How is goodwill created?', 'We buy a chain of bakeries. Its book equity is 60 million, but some of its assets are worth more than their book value, and it has a brand that does not appear in its books.');
    const p = slider(f.ctr, { label: 'Purchase price', min: 60, max: 200, step: 5, value: 140, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Extra value of real estate', min: 0, max: 40, step: 2, value: 16, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Fair value of the brand', min: 0, max: 60, step: 2, value: 24, format: n0 }, upd);
    function upd() {
      const net = 60 + r.value + b.value, g = p.value - net, k = 0.5;
      f.plot.innerHTML = bars([{ label: 'Book equity', w: 60 * k, color: MUTED, text: '60' }, { label: 'Real estate', off: 60 * k, w: r.value * k, color: C5, text: n0(r.value) }, { label: 'Brand', off: (60 + r.value) * k, w: b.value * k, color: C1, text: n0(b.value) }, { label: g >= 0 ? 'Goodwill' : 'Gain', off: Math.min(net, p.value) * k, w: Math.abs(g) * k, color: g >= 0 ? C4 : C3, text: n0(Math.abs(g)) }]);
      f.out.innerHTML = `<span>${g >= 0 ? 'Goodwill' : 'Immediate gain (bargain purchase)'}: <b>${n0(Math.abs(g))} million</b></span>`;
      explain(f.calc, [
        ['Fair value of identifiable net assets:', T`60 + ${r.value} + ${b.value} = ${net}`],
        ['What we have paid above this:', T`${p.value} - ${net} = ${g}`],
        [g >= 0 ? 'The goodwill is not amortized, but it has to be tested for impairment at least once a year.' : 'We have paid less than what the parts are worth. The difference goes into the income statement at once as a gain.', null],
        ['If the buyer gives the brand a low value, goodwill will be greater. The brand might have to be amortized, goodwill does not, so later profit looks better.', null],
      ]);
    }
    upd();
  }

  function vizSec(root) {
    const f = frame(root, 'One bond, three treatments', 'A company buys a bond at its face value of 1,000 (thousand). A year later its price has changed.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0.01, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Price after a year', min: 850, max: 1150, step: 5, value: 960, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Classification', min: 0, max: 2, step: 1, value: 1, format: q => ['amortized cost', 'fair value, OCI', 'fair value, profit'][q] }, upd);
    function upd() {
      const I = 1000 * c.value, g = v.value - 1000, k = h.value, s = x => (x > 0 ? '+' : x < 0 ? '−' : '') + n0(Math.abs(x));
      f.plot.innerHTML = table(['Treatment', 'Balance sheet', 'Net income', 'Other comprehensive income'], [['Amortized cost (held-to-maturity)', '1,000', s(I), '0'], ['Fair value through OCI (available-for-sale)', n0(v.value), s(I), s(g)], ['Fair value through profit or loss (trading)', n0(v.value), s(I + g), '0']], [k]);
      f.out.innerHTML = `<span>Effect on net income: <b>${s(k === 2 ? I + g : I)}</b></span><span>Effect on equity: <b>${s(k === 0 ? I : I + g)}</b></span>`;
      explain(f.calc, [
        ['Interest is income in all three cases:', T`1000\cdot ${P(c.value, 1)} = ${F(I, 0)}`],
        ['Unrealized change in price:', T`${v.value} - 1000 = ${g}`],
        [['Amortized cost: we ignore the change in price, since we shall keep the bond until maturity.', 'Fair value through OCI: the balance sheet shows the market price, but the change goes directly into equity, avoiding net income.', 'Fair value through profit or loss: the change appears in net income immediately.'][k], T`\text{net income: } ${k === 2 ? T`${F(I, 0)} + ${FP(g, 0)} = ${F(I + g, 0)}` : F(I, 0)}`],
        ['Taxes are ignored. The names in brackets are those of US GAAP. The bond is the same, only the intention of the owner differs.', null],
      ]);
    }
    upd();
  }

  function vizAmort(root) {
    const f = frame(root, 'How a liability creeps up to face value', 'Five-year bond, face value 1,000, annual coupon. The company issued it at the market yield of that time.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Market yield at issue', min: 0.01, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Year', min: 1, max: 5, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const C = 1000 * c.value, B = [0]; B[0] = 1000 / (1 + r.value) ** 5; for (let i = 1; i <= 5; i++) B[0] += C / (1 + r.value) ** i;
      for (let i = 1; i <= 5; i++) B[i] = B[i - 1] * (1 + r.value) - C;
      const t = y.value, I = B[t - 1] * r.value, lo = Math.min(...B, 1000), hi = Math.max(...B, 1000);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 5.2], label: 'Year', format: an, ticks: [0, 1, 2, 3, 4, 5] }, y: { domain: [lo - 40, hi + 40], label: 'Book value', format: an }, legend: [{ label: 'Book value of the liability', color: C1 }, { label: 'Face value', color: MUTED }], series: [{ type: 'hline', value: 1000, color: MUTED }, { type: 'line', data: B.map((b, i) => [i, b]), color: C1, width: 3 }, { type: 'points', data: B.map((b, i) => [i, b]), color: C1, r: 4 }, { type: 'points', data: [[t, B[t]]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Issue price: <b>${n1(B[0])}</b></span><span>Book value after year ${t}: <b>${n1(B[t])}</b></span><span>${B[0] < 999.95 ? 'issued at a discount' : B[0] > 1000.05 ? 'issued at a premium' : 'issued at par'}</span>`;
      explain(f.calc, [
        ['Interest expense: opening book value times the yield at issue.', T`${F(B[t - 1], 1)}\cdot ${P(r.value, 1)} = ${F(I, 1)}`],
        ['Of this, paid in cash:', T`1000\cdot ${P(c.value, 1)} = ${F(C, 1)}`],
        ['The difference changes the book value:', T`${F(B[t - 1], 1)} + (${F(I, 1)} - ${F(C, 1)}) = ${F(B[t], 1)}`],
        ['By maturity the book value is exactly 1,000, since this has to be repaid. Later changes in market yields do not appear here.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Balance sheet in 100 units', 'A common-size balance sheet: everything in percent of total assets. The remainder of assets is non-current, the remainder of the other side is equity.');
    const S = {}; const sl = (k, l, a, b, v) => { S[k] = slider(f.ctr, { label: l, min: a, max: b, step: 1, value: v, format: q => q + '%' }, upd); };
    sl('c', 'Cash and securities', 0, 20, 6); sl('r', 'Receivables', 0, 25, 9); sl('i', 'Inventories', 0, 35, 14); sl('l', 'Current liabilities', 5, 40, 18); sl('d', 'Long-term debt', 0, 50, 32);
    function upd() {
      const [c, r, i, l, d] = ['c', 'r', 'i', 'l', 'd'].map(k => S[k].value), ca = c + r + i, nca = 100 - ca, e = 100 - l - d;
      f.plot.innerHTML = bars([{ label: 'Cash', w: c, color: C3, text: c + '%' }, { label: 'Receivables', off: c, w: r, color: C1, text: r + '%' }, { label: 'Inventories', off: c + r, w: i, color: C5, text: i + '%' }, { label: 'Non-current assets', off: ca, w: nca, color: MUTED, text: nca + '%' }, { label: 'Current liabilities', w: l, color: C2, text: l + '%' }, { label: 'Long-term debt', off: l, w: d, color: C4, text: d + '%' }, { label: 'Equity', off: l + d, w: e, color: C3, text: e + '%' }]);
      f.out.innerHTML = `<span>Current: <b>${n2(ca / l)}</b></span><span>Quick: <b>${n2((c + r) / l)}</b></span><span>Cash: <b>${n2(c / l)}</b></span><span>Long-term debt-to-equity: <b>${n2(d / e)}</b></span><span>Financial leverage: <b>${n2(100 / e)}</b></span>`;
      explain(f.calc, [
        ['Current ratio:', T`\frac{${c} + ${r} + ${i}}{${l}} = ${F(ca / l)}`],
        ['Quick ratio, without inventories:', T`\frac{${c} + ${r}}{${l}} = ${F((c + r) / l)}`],
        ['Cash ratio, without receivables too:', T`\frac{${c}}{${l}} = ${F(c / l)}`],
        ['Equity is the remainder:', T`100 - ${l} - ${d} = ${e}`],
        ['Long-term debt-to-equity and financial leverage:', T`\frac{${d}}{${e}} = ${F(d / e)},\qquad \frac{100}{${e}} = ${F(100 / e)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/balance',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 29',
    title: 'Analyzing Balance Sheets',
    lead: 'A drinks giant built its brand over a hundred years, and it is not in its balance sheet. If somebody bought the company tomorrow, the same brand would appear in the buyer’s books at tens of billions. The balance sheet therefore does not answer the question “how much is the company worth?”, but another one: “what do we record, and at what price?”.',
    tex: T`\text{assets} = \htmlClass{c-beta}{\text{liabilities}} + \htmlClass{c-prem}{\text{equity}}`,
    legend: [['c-beta', 'what we owe to others'], ['c-prem', 'what remains for the owners']],
    story: [
      ['bs-int', '<circle cx="60" cy="24" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M52 40 V50 H68 V40 M54 56 H66 M60 24 V38" fill="none" stroke="currentColor" stroke-width="3"/>', 'Intangibles', 'Patent, brand, software'],
      ['bs-gw', '<rect x="20" y="28" width="24" height="26" fill="currentColor"/><rect x="50" y="18" width="24" height="36" fill="currentColor"/><rect x="50" y="8" width="24" height="10" fill="var(--hero-accent)"/><path d="M12 56 H108" stroke="currentColor" stroke-width="3"/>', 'Goodwill', 'Price above the parts'],
      ['bs-fin', '<path d="M10 40 L34 26 L56 34 L80 12 L110 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 50 H110" stroke="currentColor" stroke-width="3" stroke-dasharray="6 4"/>', 'Securities', 'At cost or at market price'],
      ['bs-rat', '<path d="M60 8 V54 M24 16 H96 M24 16 L14 38 H34 Z M96 16 L86 38 H106 Z M44 56 H76" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="10" r="5" fill="var(--hero-accent)"/>', 'Ratios', 'Liquidity and solvency'],
    ],
    secs: [
      ['bs-theory', 'Theory', 'Theory: what does the balance sheet show, and what does it hide?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Asset</b><p>A resource controlled by the company, from which benefits are expected.</p></div>
<div><b>Liability</b><p>A present obligation whose settlement will require resources.</p></div>
<div><b>Equity</b><p>Assets minus liabilities. The residual claim of the owners.</p></div>
<div><b>Current / non-current</b><p>Current: converted into cash or due within a year (or an operating cycle).</p></div>
<div><b>Historical cost</b><p>What we paid for it. Reliable, but it may be out of date.</p></div>
<div><b>Fair value</b><p>What we would get for it today in an orderly transaction. Relevant, but it may be an estimate.</p></div>
<div><b>Amortized cost</b><p>Issue price, corrected step by step towards face value.</p></div>
<div><b>Other comprehensive income (OCI)</b><p>Gains and losses that go directly into equity, avoiding net income.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The word “balance” comes from the two pans of a pair of scales (Latin <i>bilanx</i>). Merchants of Venice kept a list of what they had and who had claims on it, and the two sides always had to agree. For a long time the balance sheet contained mainly things one could touch. Today the greater part of the market value of large listed companies consists of ideas, brands and data, most of which accounting does not record. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: mixed measurement</h3>
<p>In a balance sheet different prices stand next to each other: the building at its cost thirty years ago, the shares at yesterday’s closing price, the brand at zero. Therefore <b>equity in the balance sheet is not the market value of the company</b>. The analyst’s first question for every line is: <i>at what price is it here?</i></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Only what can be reliably measured is an asset.</b> This is why an internally built brand is left out, even if it is the most valuable property of the company.</p>
<p><b>2. Fair value exists and can be observed.</b> For a listed share it can. For an unlisted one it is an estimate, and then the balance sheet depends on a model.</p>
<p><b>3. Management’s intention is honest.</b> The treatment of securities depends on what they were bought for. If the intention could be freely changed later, profit could be steered.</p>
<p><b>4. The day of the balance sheet is typical.</b> It is a single day. A toy shop looks different on December 31 from what it was in October.</p>
</div>`],
      ['bs-int', 'Intangible assets', 'Intangible assets', T`
<p>Non-monetary assets without physical substance. <b>Identifiable</b>: can be acquired separately or follow from a right (patent, trademark, licence, copyright). <b>Unidentifiable</b>: cannot be separated from the company (goodwill).</p>
<table class="t"><tr><th>How did we get it?</th><th>IFRS</th><th>US GAAP</th></tr>
<tr><td><b>Purchased</b></td><td>cost model, or revaluation model if there is an active market</td><td>only cost model</td></tr>
<tr><td><b>Internal, research phase</b></td><td>expense</td><td>expense</td></tr>
<tr><td><b>Internal, development phase</b></td><td>asset, if the conditions are met</td><td>expense</td></tr></table>
<h3>When may development costs be capitalized? (IFRS)</h3>
<ul><li>the project is technically feasible,</li><li>the resources to complete it are available,</li><li>there is a market for the product,</li><li>the company intends to complete it and use or sell it.</li></ul>
<div class="compare">
<div><b>Finite life</b><p>Patent, licence. Amortized over the useful life, and tested if there is a sign of impairment. Life and method have to be reviewed yearly.</p></div>
<div><b>Indefinite life</b><p>A trademark that can be renewed for ever. <b>Not</b> amortized, but tested for impairment at least yearly.</p></div>
</div>
<p><b>Always expensed immediately</b>: start-up and training costs, administration, advertising, relocation and reorganization, termination costs.</p>`],
      ['bs-gw', 'Goodwill', 'Goodwill: the price of what cannot be listed', T`
<p>$$\text{goodwill} = \text{purchase price} - \text{fair value of identifiable net assets}$$</p>
<viz gw>
<h3>Why does a buyer pay more?</h3>
<ul><li>good reputation, loyal customers, trained staff,</li><li>research that is not in the balance sheet,</li><li>expected <b>synergies</b>, for example closing double offices,</li><li>and sometimes simply because it has overpaid.</li></ul>
<ul><li>It arises only in an <b>acquisition</b>. Internally created goodwill is not recorded.</li><li>It is <b>not amortized</b>, but tested for impairment at least yearly.</li><li>An impairment loss reduces profit, but <b>no cash</b> leaves the company.</li></ul>
<div class="compare">
<div><b>Accounting goodwill</b><p>The result of past acquisitions.</p></div>
<div><b>Economic goodwill</b><p>Arises from expected future performance. It is in the share price, not in the books.</p></div>
</div>
<div class="box key"><p><b>What does an analyst do?</b> For ratios, removes goodwill from assets and its impairment from profit, so that growth by acquisition and growth from within can be compared. An impairment, however, is a message: past acquisitions did not live up to expectations.</p></div>`],
      ['bs-fin', 'Financial instruments, debt', 'Financial instruments and non-current liabilities', T`
<viz sec>
<table class="t"><tr><th>IFRS</th><th>US GAAP</th><th>For what?</th></tr>
<tr><td><b>Amortized cost</b></td><td>held-to-maturity</td><td>debt that we keep until maturity in order to collect cash flows; loans, receivables</td></tr>
<tr><td><b>FVOCI</b>: fair value through other comprehensive income</td><td>available-for-sale (<b>only debt</b>)</td><td>we collect interest, but may also sell. Under IFRS also shares, by an irrevocable choice at purchase</td></tr>
<tr><td><b>FVPL</b>: fair value through profit or loss</td><td>trading securities, and most listed <b>shares</b></td><td>everything else, derivatives. Under IFRS any financial asset may be put here by irrevocable choice</td></tr></table>
<p>Interest, dividends and <b>realized</b> gains go into the income statement under every classification. Unlisted shares whose fair value cannot be measured reliably stay at cost.</p>
<h3>Non-current liabilities</h3>
<deal bond>
<viz amort>
<p>Bank loans and bonds are usually at <b>amortized cost</b>. At <b>fair value</b>: short positions, derivatives, and liabilities hedged with derivatives.</p>
<p><b>Deferred tax liability:</b> tax to be paid later, because accounting profit is recorded earlier than taxable profit. Typical reason: faster depreciation for tax purposes. <a href="#/cfa1fsa/taxes">Details in the chapter on taxes</a>.</p>`],
      ['bs-rat', 'Common-size, ratios', 'Common-size balance sheet and ratios', T`
<viz liq>
<div class="fgrid">
<div class="fcard"><span class="flabel">Current ratio</span>$$\frac{\text{current assets}}{\text{current liabilities}}$$</div>
<div class="fcard"><span class="flabel">Quick ratio</span>$$\small\frac{\text{cash} + \text{securities} + \text{receivables}}{\text{current liabilities}}$$</div>
<div class="fcard"><span class="flabel">Cash ratio</span>$$\frac{\text{cash} + \text{securities}}{\text{current liabilities}}$$</div>
<div class="fcard"><span class="flabel">Long-term debt-to-equity</span>$$\frac{\text{long-term debt}}{\text{equity}}$$</div>
<div class="fcard"><span class="flabel">Total debt-to-equity</span>$$\frac{\text{total debt}}{\text{equity}}$$</div>
<div class="fcard"><span class="flabel">Debt ratio</span>$$\frac{\text{total debt}}{\text{total assets}}$$</div>
<div class="fcard"><span class="flabel">Financial leverage</span>$$\frac{\text{total assets}}{\text{equity}}$$</div>
</div>
<p>Here “debt” means <b>interest-bearing</b> liabilities. Financial leverage, on the other hand, takes all liabilities into account, trade payables too.</p>
<h3>What can be read from the structure?</h3>
<ul><li>High inventory: may be a sign of slow-selling goods.</li><li>Large goodwill: growth through acquisitions, often from debt.</li><li>Very high cash: safe, but earns little.</li><li>High current ratio with a low quick ratio: the difference is inventory.</li></ul>
<div class="box warn"><p><b>Limits:</b> different accounting standards and estimates, incomparable industries, need for judgement, and a balance sheet of a single day.</p></div>`],
      ['bs-prac', 'In practice', 'How does a bank read the balance sheet?', T`
<p>A wholesaler asks for a loan of 25 million euros. The credit officer has half a day.</p>
<ol class="steps">
<li><b>Tangible equity</b><span class="who">credit officer</span><p>Equity 80 million, of which 45 goodwill and 10 capitalized software. In case of bankruptcy nobody would pay for these. What remains: 25 million.</p></li>
<li><b>Quality of current assets</b><span class="who">ageing list</span><p>Receivables 60 million, of which 9 are more than 90 days late. She counts only half of the latter.</p></li>
<li><b>Inventories</b><span class="who">site visit</span><p>Two fifths of the stock is last year’s model. She applies a 40% deduction.</p></li>
<li><b>Hidden obligations</b><span class="who">notes</span><p>Guarantee for a sister company: 12 million. It is not in the balance sheet, but she counts it.</p></li>
<li><b>Year-end effect</b><span class="who">quarterly data</span><p>Bank debt on December 31 is always lower than in the autumn. She calculates with the average of four quarters.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>15 million, with receivables as collateral, and a covenant: tangible equity may not fall below 20 million.</p></li>
</ol>`],
    ],
    deals: {
      bond: { type: 'cf', n: 5, ticks: ['issue', '1', '2', '3', '4', '5'], rowH: 58, left: 150, right: 60, aria: 'Cash flows of a five-year bond issued at a discount, from the point of view of the issuer', rows: [
        { name: 'Issuer', sub: 'coupon 4%, yield 6%', flows: [{ t: 0, v: 1, text: '+915.8', color: 'c3' }, { t: 1, v: -0.3, text: '−40', color: 'c2' }, { t: 2, v: -0.3, text: '−40', color: 'c2' }, { t: 3, v: -0.3, text: '−40', color: 'c2' }, { t: 4, v: -0.3, text: '−40', color: 'c2' }, { t: 5, v: -1, text: '−1,040', color: 'c2' }] }],
        caption: 'The company receives 915.8 and pays back 1,200 in total. The difference of 284.2 is the true interest expense of the five years: 200 in coupons and 84.2 of discount, which is spread over the years.' },
    },
    viz: { gw: vizGw, sec: vizSec, amort: vizAmort, liq: vizLiq },
    qa: [
      ['How are internally created intangible assets treated under IFRS and US GAAP?', 'Under US GAAP research and development costs are generally expensed; an exception is software after technological feasibility. Under IFRS research is expensed, but development costs may be capitalized if the project is technically feasible, the resources are available, there is a market, and the company intends to complete it. Internally created brands and goodwill are not recorded under either. As a consequence a company that has grown through acquisitions shows many more assets than one that built the same thing itself.', ['research expensed', 'development under IFRS', 'conditions', 'comparability']],
      ['What is goodwill, and how is it treated after the acquisition?', 'Goodwill is the excess of the purchase price over the fair value of the identifiable net assets. The buyer pays it for reputation, synergies and unrecorded assets. It has an indefinite life, so it is not amortized, but has to be tested for impairment at least once a year. An impairment reduces assets and net income, but has no effect on cash. If the price is lower than the net assets, the difference is recognized at once as a gain. For comparison the analyst removes goodwill from ratios.', ['price above net assets', 'not amortized', 'impairment test', 'removed from ratios']],
      ['Compare the three treatments of a debt security.', 'At amortized cost (held to maturity) price changes do not appear, only interest is income. At fair value through OCI (available for sale) the balance sheet contains the market price, but the unrealized change goes into equity through other comprehensive income. At fair value through profit or loss (trading) the change is in net income immediately. Interest and realized gains are in net income in all three cases. The choice depends on the business model, so two companies holding the same bond may report different profits.', ['amortized cost', 'OCI', 'profit or loss', 'interest always in income']],
      ['What are the main differences between IFRS and US GAAP in the classification of securities?', 'Under US GAAP listed shares are measured at fair value through profit or loss, and only debt can be available for sale. Under IFRS a company may irrevocably choose at purchase to measure shares through OCI. IFRS also permits any financial asset to be irrevocably designated as at fair value through profit or loss, whereas US GAAP does not offer this choice. IFRS bases classification on the business model and on whether the cash flows are only interest and principal.', ['shares through OCI only in IFRS', 'irrevocable choice', 'business model', 'interest and principal only']],
      ['What do liquidity and solvency ratios measure, and what are their limits?', 'Liquidity ratios (current, quick, cash) measure the ability to pay short-term obligations, with ever stricter numerators. Solvency ratios (debt-to-equity, debt ratio, financial leverage) measure the ability to meet long-term obligations. They have to be viewed together: a high current ratio with a low quick ratio indicates large inventories. Limits: differences in accounting, industry features, need for judgement, and data from a single day, which management can influence.', ['short term', 'long term', 'read together', 'single point in time']],
    ],
    probs: [
      ['Goodwill', 'A buyer pays 310 million for a company. Book values: assets 260, liabilities 140. The fair value of the machines is 25 higher, that of an unrecorded patent 40, that of liabilities 5 higher. What is the goodwill?', [
        ['Fair value of assets', T`$$260 + 25 + 40 = 325$$`],
        ['Fair value of liabilities', T`$$140 + 5 = 145$$`],
        ['Net assets', T`$$325 - 145 = 180$$`],
        ['Goodwill', T`$$310 - 180 = 130\ \text{million}$$`]]],
      ['Development costs', 'A company worked on two projects. A: basic research into a new material, 12 million. B: a working prototype of a pump for which there is demand and money: materials 6, wages 9, share of general administration 2 million. What is capitalized?', [
        ['Under IFRS', T`$$6 + 9 = 15\ \text{million}$$ Project A is research, administration is never capitalized.`],
        ['Expensed under IFRS', T`$$12 + 2 = 14\ \text{million}$$`],
        ['Under US GAAP', 'Everything, 29 million, is expensed.'],
        ['Difference in pretax profit', T`$$15\ \text{million}$$`]]],
      ['Classification of a security', 'We bought bonds for 5 million at par, coupon 4%. By year-end the price has risen to 5.15 million. What are the balance sheet value, net income and OCI under the three classifications?', [
        ['Interest', T`$$5\,000\,000\cdot 4\% = 200\,000$$`],
        ['Amortized cost', '5.00 million; net income 200,000; OCI 0.'],
        ['Fair value, OCI', '5.15 million; net income 200,000; OCI 150,000.'],
        ['Fair value, profit or loss', '5.15 million; net income 350,000; OCI 0.']]],
      ['Bond issued at a discount', 'A company issues a 3-year bond, face value 10 million, coupon 3%, market yield 5%. What are the issue price, first-year interest expense and book value after a year?', [
        ['Issue price', T`$$\frac{0.3}{1.05} + \frac{0.3}{1.05^2} + \frac{10.3}{1.05^3} = 9.455\ \text{million}$$`],
        ['Interest expense', T`$$9.455\cdot 5\% = 0.473$$`],
        ['Paid interest', T`$$10\cdot 3\% = 0.300$$`],
        ['Book value', T`$$9.455 + 0.473 - 0.300 = 9.628\ \text{million}$$`]]],
      ['Two companies', 'In percent of assets. K: cash 3, receivables 10, inventory 24, current liabilities 20, long-term debt 45. L: cash 12, receivables 9, inventory 8, current liabilities 15, long-term debt 20. Compare them.', [
        ['Current ratio', T`$$K: \frac{37}{20} = 1.85,\qquad L: \frac{29}{15} = 1.93$$`],
        ['Quick ratio', T`$$K: \frac{13}{20} = 0.65,\qquad L: \frac{21}{15} = 1.40$$`],
        ['Financial leverage', T`$$K: \frac{100}{35} = 2.86,\qquad L: \frac{100}{65} = 1.54$$`],
        ['Interpretation', 'By the current ratio they are almost equal. The quick ratio shows that K’s liquidity is based on inventories. K is also much more indebted.']]],
    ],
    mcq: [
      ['Which is an identifiable intangible asset?', ['Goodwill', 'A patent', 'A government bond'], 1, 'It can be acquired separately. A bond is a financial asset.'],
      ['The revaluation model for purchased intangible assets is allowed:', ['only under US GAAP', 'under IFRS, if there is an active market', 'under both'], 1, 'US GAAP allows only the cost model.'],
      ['A trademark that can be renewed for ever:', ['is amortized over 20 years', 'is not amortized, but tested for impairment', 'is written off at once'], 1, 'It has an indefinite life.'],
      ['Purchase price 90, fair value of identifiable net assets 72. Goodwill is:', ['18', '72', '162'], 0, T`$90 - 72 = 18$.`],
      ['Goodwill impairment:', ['reduces operating cash flow', 'reduces net income but not cash', 'is recorded in OCI'], 1, 'It is a cost without payment.'],
      ['The unrealized loss on a trading bond is shown:', ['in net income', 'in other comprehensive income', 'nowhere until sale'], 0, 'Fair value through profit or loss.'],
      ['A bond with a purchase price of 100 is worth 104. It is available for sale. In the balance sheet:', ['100, and 4 in the income statement', '104, and 4 in OCI', '104, and 4 in the income statement'], 1, 'Fair value with the change in equity.'],
      ['Under US GAAP, which cannot be available for sale?', ['A government bond', 'A corporate bond', 'A listed share'], 2, 'Only debt securities may belong here.'],
      ['A bond was issued below face value. Over time the book value of the liability:', ['rises towards face value', 'falls to zero', 'follows the market price'], 0, 'The discount is amortized through interest expense.'],
      ['In a vertical common-size balance sheet each item is in percent of:', ['revenue', 'total assets', 'equity'], 1, 'Revenue is the base for the income statement.'],
      ['Company A has a higher current ratio but a lower quick ratio than B. The most likely reason:', ['A has more cash', 'A has more inventories', 'A has more long-term debt'], 1, 'The only difference between the two numerators is inventory (and prepaid items).'],
      ['Equity is 40% of total assets. Financial leverage is:', ['0.6', '1.5', '2.5'], 2, T`$100/40 = 2.5$.`],
    ],
    sum: {
      formulas: [
        ['goodwill', T`$\text{price} - \text{fair value of net assets}$`, 'fair, not book value'],
        ['interest expense on a bond', T`$\text{opening book value}\cdot \text{yield at issue}$`, 'not the coupon'],
        ['quick ratio', T`$\dfrac{\text{cash} + \text{securities} + \text{receivables}}{\text{current liabilities}}$`, 'without inventories'],
        ['debt ratio', T`$\dfrac{\text{total debt}}{\text{total assets}}$`, 'only interest-bearing debt'],
        ['financial leverage', T`$\dfrac{\text{total assets}}{\text{equity}}$`, 'contains all liabilities'],
      ],
      mistakes: [['Using book equity of the target for goodwill.', 'Fair value of the identifiable net assets is needed.'], ['Amortizing goodwill.', 'It is only tested for impairment.'], ['Mixing up trading and available for sale.', 'Trading: income statement. Available for sale: OCI.'], ['Putting listed shares into available for sale under US GAAP.', 'Only debt may go there.'], ['Recording the coupon as interest expense.', 'The amortization of the discount or premium has to be added.']],
      terms: [['intangible asset', 'asset without physical substance'], ['goodwill', 'price above the fair value of net assets'], ['impairment', 'write-down below book value'], ['amortized cost', 'issue price corrected step by step to face value'], ['other comprehensive income', 'changes in equity avoiding net income'], ['held-to-maturity', 'debt that we keep until the end'], ['available-for-sale', 'debt that we may sell'], ['trading securities', 'bought for early sale'], ['solvency', 'ability to pay in the long run']],
      goals: [['Intangible assets', '<a href="#bs-int">Part 1</a>, T1, P2'], ['Goodwill', '<a href="#bs-gw">Part 2</a>, T2, P1'], ['Financial instruments', '<a href="#bs-fin">Part 3</a>, T3, T4, P3'], ['Non-current liabilities', '<a href="#bs-fin">Part 3</a>, P4'], ['Common-size balance sheets and ratios', '<a href="#bs-rat">Part 4</a>, T5, P5']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: {},
    symbols: [],
    terms: [['synergies', 'The two companies together are worth more than separately.'], ['active market', 'A market with frequent trading, so that a price is always available.'], ['revaluation model', 'The asset is carried at fair value, updated regularly.'], ['cost model', 'Purchase price less depreciation and impairment.'], ['identifiable net assets', 'Assets that can be separated, minus liabilities.'], ['bargain purchase', 'Buying a company below the value of its net assets.'], ['derivatives', 'Contracts whose value depends on another price.'], ['short positions', 'We have sold borrowed securities, so we owe them.'], ['unrealized', 'The price has changed, but we have not sold yet.'], ['covenant', 'A condition fixed in the loan contract.'], ['prepaid items', 'Expenses paid in advance.'], ['operating cycle', 'Time from buying the material until receiving money from the customer.']],
  });
})();
