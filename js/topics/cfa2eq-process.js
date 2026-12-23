/* CFA Level II · Equity Valuation · Applications and Processes
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, normCdf } = KT.tools;

  function vizMis(root) {
    const f = frame(root, 'Where does the difference come from?', 'The market price is 40. The analyst says one number, reality (which nobody sees) another.');
    const a = slider(f.ctr, { label: 'Value by the analyst', min: 20, max: 70, step: 1, value: 52, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'True intrinsic value (hidden)', min: 20, max: 70, step: 1, value: 45, format: n0 }, upd);
    function upd() {
      const z = x => x / 75 * 100, lo = Math.min(40, v.value), l2 = Math.min(a.value, v.value), m = v.value - 40, e = a.value - v.value;
      f.plot.innerHTML = bars([{ label: 'Market price', w: z(40), color: MUTED, text: '40' }, { label: 'True mispricing', off: z(lo), w: z(Math.abs(m)), color: C3, text: n0(m) }, { label: 'Error of the analyst', off: z(l2), w: z(Math.abs(e)), color: C2, text: n0(e) }, { label: 'Value by the analyst', w: z(a.value), color: C1, text: n0(a.value) }]);
      const buy = a.value > 40;
      f.out.innerHTML = `<span>Advice: <b>${a.value === 40 ? 'hold' : buy ? 'buy' : 'sell'}</b></span><span>Gain if the price goes to the true value: <b>${n0(a.value === 40 ? 0 : buy ? m : -m)}</b></span><span>${a.value !== 40 && Math.sign(m) !== 0 && Math.sign(m) !== Math.sign(a.value - 40) ? '<b>Wrong direction!</b>' : ''}</span>`;
      explain(f.calc, [
        ['What the analyst sees:', T`${a.value} - 40 = ${F(a.value - 40, 0)}`],
        ['In this there are two things:', T`\underbrace{(${v.value} - 40)}_{${F(m, 0)}} + \underbrace{(${a.value} - ${v.value})}_{${F(e, 0)}} = ${F(a.value - 40, 0)}`],
        ['Only the first part earns money. If someone finds a 50% mispricing in a large, closely followed company, the second part is more likely.', null],
      ]);
    }
    upd();
  }

  const O = ['Intrinsic value', 'Fair market value', 'Investment value', 'Liquidation value'];
  const vizDef = root => caseLab(root, 'Which value is needed?', 'The same company has several values. The purpose decides.', [
    ['A pension fund wonders whether to buy shares of a listed food company.', 0, '', 'The value of the share by its fundamentals, compared with the market price.'],
    ['Two partners part, and by contract one buys out the other at a price at which an informed, unforced buyer and seller would agree.', 1, '', 'This is exactly its definition.'],
    ['A brewery calculates how much a competitor is worth to it, together with the savings in transport.', 2, '', 'Synergies belong only to this buyer.'],
    ['The bank wants to know how much it would get if the insolvent factory were sold by machines and buildings.', 3, '', 'There is no going concern any more.'],
    ['The tax authority assesses inheritance tax on a family company.', 1, '', 'A legal standard: hypothetical buyer and seller.'],
    ['A software giant offers 40% more for a small company than anybody else, because it can sell the program to its own customers.', 2, '', 'Investment value to a specific buyer.'],
    ['An analyst writes: “the share is worth 62, the price is 51.”', 0, '', ''],
  ], O);

  const O2 = ['Dividend discount', 'Free cash flow', 'Residual income', 'Multiples', 'Asset-based'];
  const vizPick = root => caseLab(root, 'Which model fits?', 'Three questions: does it fit the company, is there data, does it suit the purpose?', [
    ['A power distributor has been paying 65% of profit for 20 years; we want to buy 500 shares.', 0, '', 'Regular dividend connected with profit, minority view.'],
    ['A software company pays no dividend, generates a lot of cash, and a fund wants to buy the whole of it.', 1, '', 'Control perspective: the owner may decide on the cash.'],
    ['A bank pays irregular dividends, its free cash flow can hardly be interpreted, but book value is close to reality.', 2, '', 'Book value + profit above the required return.'],
    ['We want a quick comparison of eight very similar retail chains with each other.', 3, '', 'Relative valuation.'],
    ['A closed-end real estate holding with no activity of its own.', 4, '', 'The value is given by the assets.'],
    ['A fast-growing factory: no dividend, free cash flow negative for another ten years, transparent accounting.', 2, '', 'Residual income does not leave all the value to the terminal value.'],
    ['A mine that will be exhausted in 12 years.', 4, '', 'The value is the ore reserve (its net asset value).'],
  ], O2);

  function vizSotp(root) {
    const f = frame(root, 'Sum of the parts', 'A family group: supermarkets, a pharmacy chain, real estate. Net debt 800 million, 200 million shares, market price 11.');
    const a = slider(f.ctr, { label: 'Supermarkets: EV/EBITDA (EBITDA 220)', min: 3, max: 10, step: 0.25, value: 6, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Pharmacies: EV/EBITDA (EBITDA 110)', min: 6, max: 18, step: 0.5, value: 12, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Real estate: yield (rent 60)', min: 0.04, max: 0.1, step: 0.0025, value: 0.06, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Yearly cost of the headquarters', min: 0, max: 60, step: 5, value: 20, format: n0 }, upd);
    function upd() {
      const A = 220 * a.value, B = 110 * b.value, C = 60 / c.value, H = h.value * 8, V = A + B + C - H, sp = (V - 800) / 200, M = A + B + C, z = x => x / M * 100;
      f.plot.innerHTML = bars([{ label: 'Supermarkets', w: z(A), color: C1, text: n0(A) }, { label: 'Pharmacies', off: z(A), w: z(B), color: C3, text: n0(B) }, { label: 'Real estate', off: z(A + B), w: z(C), color: C4, text: n0(C) }, { label: 'Headquarters (8 times)', off: z(M - H), w: z(H), color: C2, text: n0(-H) }, { label: 'Net debt', off: z(M - H - 800), w: z(800), color: C2, text: '−800' }, { label: 'Equity', w: z(V - 800), color: C5, text: n0(V - 800) }]);
      f.out.innerHTML = `<span>Value per share: <b>${n2(sp)}</b></span><span>Market price: <b>11.00</b></span><span>${sp > 11 ? 'Conglomerate discount' : 'No discount'}: <b>${p0(1 - 11 / sp)}</b></span>`;
      explain(f.calc, [
        ['Each part with the method of its own industry:', T`220\cdot ${F(a.value, 2)} = ${F(A, 0)};\quad 110\cdot ${F(b.value, 1)} = ${F(B, 0)};\quad \frac{60}{${F(c.value, 4)}} = ${F(C, 0)}`],
        ['Minus the headquarters and net debt:', T`${F(M, 0)} - ${F(H, 0)} - 800 = ${F(V - 800, 0)}`],
        ['Per share, and compared with the price:', T`\frac{${F(V - 800, 0)}}{200} = ${F(sp, 2)},\qquad 1 - \frac{11}{${F(sp, 2)}} = ${P(1 - 11 / sp, 0)}`],
        ['Explanations of the discount: money is moved from good divisions to bad ones; companies that diversify are often weak to begin with; or we have simply calculated badly.', null],
      ]);
    }
    upd();
  }

  function vizQual(root) {
    const f = frame(root, 'What does one accounting trick do to the value?', 'Reported earnings per share 4.00, the industry is valued at 15 times. How much of the profit is not repeatable?');
    const a = slider(f.ctr, { label: 'Revenue recognised early', min: 0, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Gain on selling a building, shown as operating', min: 0, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Capitalised costs that should be expenses', min: 0, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Depreciation too slow', min: 0, max: 1, step: 0.05, value: 0.15, format: n2 }, upd);
    function upd() {
      const s = a.value + b.value + c.value + d.value, e = 4 - s, z = x => x / 4 * 100; let off = 4;
      const R = [['Early revenue', a.value], ['One-off gain', b.value], ['Capitalised costs', c.value], ['Slow depreciation', d.value]].map(r => { off -= r[1]; return { label: r[0], off: z(Math.max(0, off)), w: z(r[1]), color: C2, text: n2(-r[1]) }; });
      f.plot.innerHTML = bars([{ label: 'Reported', w: 100, color: MUTED, text: '4.00' }, ...R, { label: 'Repeatable', w: Math.max(0, z(e)), color: C3, text: n2(e) }]);
      f.out.innerHTML = `<span>Value by the reported figure: <b>60.0</b></span><span>By the corrected one: <b>${n1(e * 15)}</b></span><span>If the price is 60, the true P/E: <b>${n1(60 / Math.max(0.01, e))}</b></span>`;
      explain(f.calc, [
        ['Corrected earnings:', T`4.00 - ${F(a.value, 2)} - ${F(b.value, 2)} - ${F(c.value, 2)} - ${F(d.value, 2)} = ${F(e, 2)}`],
        ['Value at 15 times:', T`15\cdot ${F(e, 2)} = ${F(e * 15, 1)}`],
        ['The multiplier multiplies the error too. Therefore the first hour of valuation goes on footnotes, not on formulas.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2eq/process', level: 'II',
    kicker: 'CFA Level II · Equity Valuation',
    title: 'Equity Valuation: Applications and Processes',
    lead: 'Two people look at the same company. One says it is worth 45, the other 70, and both are right, because they are answering different questions. This chapter clarifies what we mean by value, where the difference between value and price comes from, and in what order an analyst proceeds before writing down the first formula.',
    tex: T`IV_{\text{analyst}} - P = \htmlClass{c-beta}{(IV_{\text{true}} - P)} + \htmlClass{c-prem}{(IV_{\text{analyst}} - IV_{\text{true}})}`,
    legend: [['c-beta', 'true mispricing: this earns money'], ['c-prem', 'our own error: this loses it']],
    story: [
      ['ep-val', '<path d="M60 8 V54 M40 54 H80 M24 18 H96" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 38 L24 18 L34 38 Z" fill="var(--hero-accent)"/><path d="M86 38 L96 18 L106 38 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'What is value?', 'Four definitions'],
      ['ep-proc', '<circle cx="22" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="98" cy="32" r="8" fill="var(--hero-accent)"/><path d="M30 32 H52 M68 32 H90" stroke="currentColor" stroke-width="3"/>', 'Five steps', 'From industry to decision'],
      ['ep-model', '<rect x="16" y="12" width="38" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 26 H46 M24 36 H46" stroke="currentColor" stroke-width="3"/><path d="M68 50 V34 M84 50 V22 M100 50 V28" stroke="var(--hero-accent)" stroke-width="8"/>', 'Kinds of model', 'Absolute and relative'],
      ['ep-sotp', '<rect x="16" y="14" width="24" height="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="48" y="14" width="24" height="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="80" y="14" width="24" height="16" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 48 H100" stroke="var(--hero-accent)" stroke-width="10"/>', 'Sum of the parts', 'Conglomerate discount'],
    ],
    secs: [
      ['ep-theory', 'Theory', 'Theory: price is what you pay, value is what you get', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Intrinsic value</b><p>Value of the share by someone who knows everything there is to know about it.</p></div>
<div><b>Market price</b><p>At which the last transaction took place.</p></div>
<div><b>Mispricing</b><p>Difference of the two, if there is any.</p></div>
<div><b>Alpha</b><p>Return above that justified by risk: the reward of good analysis.</p></div>
<div><b>Going concern</b><p>We assume that the company goes on operating.</p></div>
<div><b>Absolute model</b><p>Value from the company’s own cash flows.</p></div>
<div><b>Relative model</b><p>Value compared with similar companies.</p></div>
<div><b>Catalyst</b><p>An event that makes the market notice the mistake.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Benjamin Graham</b> lost almost everything in the crash of 1929, and then, with David Dodd, wrote “Security Analysis” in 1934. Its message: a share is not a lottery ticket but a part of a company, and this part has a value that can be calculated. In his other book he personified the market: <b>Mr. Market</b> knocks every day, offers a price depending on his mood, and does not mind if we say no. In 1980 <b>Grossman and Stiglitz</b> added why the market cannot be perfect: if prices contained everything, no one would pay for analysis, and then who would put the information in the price? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: first doubt yourself</h3>
<p>If our number differs from the price, either the market is wrong, or we are. The price is made by thousands of people with money at stake. So whoever sees a great opportunity should first ask: what do I know that they do not?</p>
<viz mis>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The market makes mistakes, but corrects them.</b> If it never made them, analysis would be useless; if it never corrected them, just as much.</p>
<p><b>2. The company goes on.</b> If not, the liquidation value applies, usually much lower.</p>
<p><b>3. The model fits the company.</b> A perfect calculation with the wrong model is still wrong.</p>
<p><b>4. The data describe reality.</b> This is why quality of earnings is part of valuation.</p>
</div>`],
      ['ep-val', 'What is value?', 'Four definitions of value', T`
<table class="t"><tr><th>Value</th><th>Meaning</th><th>When?</th></tr>
<tr><td><b>Intrinsic value</b></td><td>from fundamentals, with full knowledge</td><td>investment decision on listed shares</td></tr>
<tr><td><b>Fair market value</b></td><td>price between a willing, informed, unforced buyer and seller</td><td>tax, buy-out, contracts</td></tr>
<tr><td><b>Investment value</b></td><td>for a specific buyer, with synergies</td><td>acquisition</td></tr>
<tr><td><b>Liquidation value</b></td><td>assets sold separately, minus liabilities</td><td>if the company does not go on</td></tr></table>
<viz def>
<p><b>Uses of valuation:</b> selecting shares; reading market expectations from the price; estimating the effect of corporate actions; fairness opinions; evaluating strategies; communication with investors; valuing private companies and share-based pay; portfolio management.</p>`],
      ['ep-proc', 'Five steps', 'The process of valuation', T`
<ol class="steps">
<li><b>Understand the business</b><p>Industry (Porter’s five forces: new entrants, substitutes, bargaining power of buyers and of suppliers, rivalry), strategy (cost leadership, differentiation, focus), execution, quality of the reports.</p></li>
<li><b>Forecast performance</b><p>From above (economy → industry → company) or from below (stores, products).</p></li>
<li><b>Choose the model</b><p>Absolute, relative, or both.</p></li>
<li><b>Convert the forecast into value</b><p>Sensitivity analysis, situational adjustments: control premium, lack of marketability, illiquidity.</p></li>
<li><b>Apply the conclusion</b><p>Recommendation, price of a transaction, project.</p></li>
</ol>
<h3>Quality of earnings</h3>
<viz qual>
<table class="t"><tr><th>Area</th><th>What to look for</th></tr>
<tr><td>Revenue and gains</td><td>early recognition, delivery without an order, one-off gains as operating income</td></tr>
<tr><td>Expenses and losses</td><td>capitalised costs, reserves released, too few bad debts</td></tr>
<tr><td>Estimates</td><td>long useful lives, high discount rate and return in pension plans</td></tr>
<tr><td>Off-balance-sheet items</td><td>special purpose entities, guarantees</td></tr></table>
<p><b>Warning signs:</b> aggressive accounting on several points, frequent restatements, change of auditor or its large consulting fees, transactions with related parties, manager’s pay tied to the share price, lawsuits, a manager who controls everything.</p>`],
      ['ep-model', 'Kinds of model', 'Kinds of model, and how to choose', T`
<div class="compare">
<div><h4>Absolute models</h4><p><b>Present value:</b> dividends, free cash flow, residual income.<br><b>Asset-based:</b> value of assets and natural resources.<br>Answer: what is it worth?</p></div>
<div><h4>Relative models</h4><p>P/E, P/B, EV/EBITDA against similar companies. Special version: <b>pairs trading</b>, buying the cheaper of two similar ones and selling the dearer.<br>Answer: compared with what is it cheap?</p></div>
</div>
<viz pick>
<div class="box key"><b>Three criteria of choice:</b> does it suit the characteristics of the company, is there reliable data, does it suit the purpose (e.g. minority or controlling view)? It is worth using several methods: if they differ greatly, that is information.</div>`],
      ['ep-sotp', 'Sum of the parts', 'Sum of the parts and the conglomerate discount', T`
<viz sotp>
<p><b>When useful:</b> several different activities (therefore one multiple does not suit all of them), before a spin-off, or if a division has its own listed peers. Also called <b>breakup value</b> or private market value.</p>
<table class="t"><tr><th>Explanation of the discount</th><th>Substance</th></tr>
<tr><td>Inefficient internal capital market</td><td>good divisions finance the bad ones</td></tr>
<tr><td>Endogenous (internal) factors</td><td>a company with bad results starts to diversify: this is a symptom, not the cause</td></tr>
<tr><td>Measurement error</td><td>wrong peers, wrong data</td></tr></table>`],
      ['ep-prac', 'In practice', 'How is it done in practice? The first note of a new analyst', T`
<ol class="steps">
<li><b>Task</b><span class="who">head of research</span><p>“Cover the airport operator.”</p></li>
<li><b>Business</b><p>Concession until 2061. Two sources: airlines (regulated fee) and shops (unregulated).</p></li>
<li><b>Reports</b><p>Footnotes first: the runway is depreciated over 60 years, though the concession lasts for 35.</p></li>
<li><b>Forecast</b><p>Passengers: from GDP. Spending per passenger: from below, shop by shop.</p></li>
<li><b>Model</b><p>Free cash flow until the end of the concession, without a terminal value. Not a going concern for ever!</p></li>
<li><b>Check</b><p>Own value 31, price 24. What do others not know? The regulator has just published a draft.</p></li>
<li><b>Note</b><span class="who">compliance</span><p>Purchase, target price 30, with the risks and the bank’s own interest disclosed.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { mis: vizMis, def: vizDef, qual: vizQual, pick: vizPick, sotp: vizSotp },
    qa: [
      ['What are the two sources of perceived mispricing?', 'The difference between the analyst’s estimate and the market price equals the true mispricing (true intrinsic value minus price) plus the analyst’s own error (estimate minus true intrinsic value). Only the first can lead to an abnormal return. A good analyst therefore examines why the market would be wrong, and whether their own estimate relies on better information or a better model.', ['two components', 'market error', 'own error']],
      ['Which definition of value is relevant, and when?', 'For investment in listed shares intrinsic value. For tax purposes, buy-outs and legal matters fair market value: a price between willing, informed, unforced parties. For an acquirer investment value, which contains its own synergies. If the going concern assumption does not hold, liquidation value.', ['purpose decides', 'FMV', 'investment value', 'liquidation']],
      ['List the steps of the valuation process.', 'Understanding the business (industry, strategy, financial statements), forecasting performance, choosing the valuation model, converting forecasts into a valuation with sensitivity analysis and situational adjustments, and applying the conclusion to a recommendation or decision.', ['five steps', 'sensitivity', 'application']],
      ['What is the difference between absolute and relative models?', 'An absolute model gives an intrinsic value from the characteristics of the company itself, for example from present value of dividends, free cash flow or residual income, or from asset values. A relative model compares the price multiple with that of similar companies: it only says that a share is cheap or expensive compared with others, and assumes that the peers are priced fairly on average.', ['own fundamentals', 'peers', 'peers fairly priced']],
      ['What is the conglomerate discount, and what explains it?', 'The market price of a group with several activities is lower than the sum of the values of its parts. Explanations: inefficient allocation of capital within the group, poorly performing companies tend to diversify, and errors of measurement. It gives a reason for sum-of-the-parts valuation, and for spin-offs.', ['price below the sum', 'three explanations', 'spin-off']],
    ],
    probs: [
      ['Splitting the mispricing', 'Price 80. Analyst’s value 96. Later it turned out that the true value was 86. How much was true mispricing, and how much error? What return did buying give, if the price reached the true value?', [
        ['True', T`$$86 - 80 = 6$$`],
        ['Error', T`$$96 - 86 = 10$$`],
        ['Return', T`$$6/80 = 7.5\%$$ instead of the expected 20%.`]]],
      ['Sum of the parts', 'Group: medicine (EBIT 300, 14 times), chemicals (EBIT 200, 8 times), 25% stake in a listed company worth 2,400. Net debt 1,300; 150 million shares; price 32. Discount?', [
        ['Parts', T`$$4200 + 1600 + 600 = 6400$$`],
        ['Equity', T`$$6400 - 1300 = 5100 \Rightarrow 34.0\ \text{a share}$$`],
        ['Discount', T`$$1 - \frac{32}{34} = 5.9\%$$`]]],
      ['Going concern or liquidation?', 'A printing house brings 6 a year for owners, forever, required return 15%. The land and machines could be sold for 75, debts are 22. Which is the value?', [
        ['Going concern', T`$$\frac{6}{0.15} = 40$$`],
        ['Liquidation', T`$$75 - 22 = 53$$`],
        ['Conclusion', 'It is worth more closed than working. The rational owner sells the land: value 53.']]],
      ['Quality of earnings', 'Reported EPS 5.20. Within it: 0.60 from a tax refund, 0.35 from lengthening useful lives, and research of 0.45 (after tax) was capitalised contrary to earlier practice. Price 78. P/E before and after?', [
        ['Before', T`$$78/5.20 = 15.0$$`],
        ['Correction', T`$$5.20 - 0.60 - 0.35 - 0.45 = 3.80$$`],
        ['After', T`$$78/3.80 = 20.5$$ Not a cheap share.`]]],
    ],
    vignette: '<p><b>Case.</b> Rosa Lindqvist has to value Tessera, a listed group with two divisions: glass (EBITDA 150 million) and laboratory equipment (EBITDA 90 million). Similar glass companies are valued at 6 times EBITDA, laboratory companies at 13 times. Net debt is 420 million, there are 60 million shares, the price is 22.50. The company pays no dividend; a private equity fund, Rosa’s client, wants to buy the whole group. Reported operating profit includes a gain on the sale of an office building. A competitor of the glass division is also interested, and expects large savings in transport from the purchase.</p>',
    mcq: [
      ['Value per share by the sum of the parts:', ['27.5', '34.5', '20.0'], 0, '(900 + 1170 − 420)/60.'],
      ['Conglomerate discount in terms of share price:', ['18%', '22%', '12%'], 0, '1 − 22.5/27.5.'],
      ['For the client the most suitable absolute model:', ['dividend discount', 'free cash flow', 'P/E'], 1, 'No dividend, control perspective.'],
      ['The competitor should calculate:', ['investment value', 'fair market value', 'liquidation value'], 0, 'Transport savings exist only for this particular buyer. Investment value includes such synergies, fair market value does not.'],
      ['The gain on the building in operating profit is an example of:', ['reclassifying non-operating gains', 'off-balance-sheet financing', 'early recognition of revenue'], 0, 'Selling an office building is not part of ordinary business. Placing it in operating profit makes the core business look stronger.'],
      ['Rosa’s estimate is 27.5; if the true value is 25, her own error is:', ['2.5', '5.0', '−2.5'], 0, '27.5 − 25.'],
      ['And true mispricing:', ['2.5', '5.0', '0'], 0, '25 − 22.5.'],
      ['The least likely explanation of the conglomerate discount:', ['inefficient internal capital allocation', 'higher synergies than expected', 'measurement error'], 1, 'Synergies would make a group worth more than its parts. The discount arises from poor allocation of capital, lack of transparency or errors in measuring the parts.'],
      ['Which is not one of Porter’s forces?', ['threat of substitutes', 'government regulation', 'bargaining power of suppliers'], 1, 'Porter names rivalry, new entrants, substitutes, suppliers and customers. The state affects these forces, but is not one of its own.'],
      ['Buying one of two similar companies and shorting the other uses:', ['relative valuation', 'liquidation value', 'asset-based valuation'], 0, 'The pair trade bets that the ratio of the two prices will return to normal, whatever the absolute value of either.'],
      ['A higher price than its going concern value may be obtained by:', ['liquidation, if assets are worth more separately', 'never', 'changing the auditor'], 0, 'If the business earns too little on its assets, their individual sale brings more than continuing.'],
      ['Which question comes first in the process?', ['which model?', 'how does the company earn money?', 'what should the target price be?'], 1, 'Understanding the business comes first. Forecasts, choice of model and target price build on it.'],
    ],
    sum: {
      formulas: [['perceived mispricing', T`$(IV_{\text{true}} - P) + (IV_{\text{analyst}} - IV_{\text{true}})$`, ''], ['sum of the parts', T`$\sum V_i - \text{net debt}$`, 'own method for each part'], ['conglomerate discount', T`$1 - \dfrac{P}{\text{value of parts}}$`, ''], ['liquidation value', 'assets separately − liabilities', 'without going concern']],
      mistakes: [['A large difference = a large opportunity.', 'It may be our own error.'], ['Fair market value = market price.', 'It is a hypothetical, legal concept.'], ['Synergy in intrinsic value.', 'It belongs to investment value.'], ['Relative model gives true value.', 'Only compared with peers.']],
      terms: [['intrinsic value', 'value with full knowledge'], ['going concern', 'operates on'], ['fairness opinion', 'expert statement on the price of a transaction'], ['sum of the parts', 'breakup value'], ['pairs trading', 'long and short in similar shares'], ['quality of earnings', 'how true and repeatable']],
      goals: [['Sources of mispricing, going concern, definitions', '<a href="#ep-theory">Theory</a>, <a href="#ep-val">Part 1</a>, T1–T2, P1, P3'], ['Industry analysis, quality of earnings', '<a href="#ep-proc">Part 2</a>, T3, P4'], ['Absolute and relative models, choice', '<a href="#ep-model">Part 3</a>, T4'], ['Sum of the parts, conglomerate discount', '<a href="#ep-sotp">Part 4</a>, T5, P2']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa2eq/ddm">Discounted Dividend Valuation</a>.',
    },
    defs: { IV: ['Intrinsic value', 'By the analyst, or the true, unknown one.'], P: ['Market price', ''] },
    symbols: [[/IV_\{\\text\{\w+\}\}/, 'IV'], ['P', 'P']],
    terms: [['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['EBIT', 'Earnings before interest and taxes.'], ['Porter’s five forces', 'Framework for the profitability of an industry.'], ['control premium', 'Extra price for the right to decide.'], ['special purpose entities', 'Separate companies set up for one task.'], ['Free cash flow', 'Cash left after necessary investment.'], ['residual income', 'Profit above the required return on equity.']],
  });
})();
