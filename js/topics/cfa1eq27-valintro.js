/* CFA Level I 2027 · Equities · Module 5: Introduction to Equity Valuation
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, normPdf } = KT.tools;

  function vizSafe(root) {
    const f = frame(root, 'Is it cheap enough?', 'Our model says the share is worth more than its price. But our estimate is uncertain too. What is the chance that the true value is really above the price?');
    const v = slider(f.ctr, { label: 'Our estimate of the value', min: 30, max: 70, step: 1, value: 46, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Typical error of our estimate', min: 1, max: 20, step: 1, value: 6, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'How much do we trust our model and not the market?', min: 0.1, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const mu = 40 + m.value * (v.value - 40), sd = s.value * Math.sqrt(m.value), pr = normCdf((mu - 40) / sd), x = linspace(10, 90, 160), d = z => normPdf((z - mu) / sd) / sd;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [10, 90], label: 'True value of the share', format: n0 }, y: { domain: [0, d(mu) * 1.12], label: 'Plausibility', format: () => '' }, legend: [{ label: 'where the true value may be', color: C1 }, { label: 'price: 40', color: C4 }], series: [{ type: 'area', data: [[40, 0], ...x.filter(z => z >= 40).map(z => [z, d(z)])], color: C3, opacity: 0.25 }, { type: 'line', data: x.map(z => [z, d(z)]), color: C1, width: 3 }, { type: 'vline', value: 40, color: C4 }] });
      f.out.innerHTML = `<span>Chance that it is undervalued: <b>${p0(pr)}</b></span><span>Best guess of the value: <b>${n1(mu)}</b></span><span>Upside: <b>${p1(mu / 40 - 1)}</b></span>`;
      explain(f.calc, [
        ['The market’s opinion (40) and ours are combined according to our trust:', T`40 + ${F(m.value, 2)}\cdot(${v.value} - 40) = ${F(mu, 1)}`],
        ['Uncertainty of the combined opinion:', T`${s.value}\cdot\sqrt{${F(m.value, 2)}} = ${F(sd, 2)}`],
        ['Chance that the value is above the price:', T`N\!\left(\frac{${F(mu, 1)} - 40}{${F(sd, 2)}}\right) = ${P(pr, 1)}`],
        ['An upside of 15% is a lot with an error of 2, and nothing with an error of 15. The margin of safety must be measured in units of our own error.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'How long will the market be wrong?', 'The share costs 40, and is worth 50 according to us. The value itself grows by the required return every year, and the gap closes evenly during the chosen time.');
    const n = slider(f.ctr, { label: 'Time until the gap closes, years', min: 0.5, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Value', min: 30, max: 80, step: 1, value: 50, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Chance that it never closes', min: 0, max: 0.8, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const r = 0.08, a = N => (v.value / 40 * (1 + r) ** N) ** (1 / N) - 1, e = a(n.value), ex = p.value * (1.08 ** n.value) + (1 - p.value) * (1 + e) ** n.value, y = ex ** (1 / n.value) - 1, G = linspace(0.5, 10, 100), vals = G.map(a);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0.5, 10], label: 'Years until the gap closes', format: n0, ticks: [1, 2, 4, 6, 8, 10] }, y: { domain: [Math.max(-0.5, Math.min(0, ...vals)) * 1.05, Math.min(0.9, Math.max(0.2, ...vals)) * 1.05], label: 'Return a year', format: p0 }, legend: [{ label: 'if we are right', color: C1 }, { label: 'required return 8%', color: C4 }], series: [{ type: 'hline', value: r, color: C4 }, { type: 'line', data: G.map(N => [N, a(N)]).filter(z => z[1] < 0.945), color: C1, width: 3 }, ...(e < 0.945 ? [{ type: 'points', data: [[n.value, e]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Return if the gap closes: <b>${p1(e)}</b> a year</span><span>Above the required return: <b>${p1(e - r)}</b></span><span>Also counting that it may never close: <b>${p1(y)}</b></span>`;
      explain(f.calc, [
        ['Mispricing today:', T`\frac{${v.value}}{40} - 1 = ${P(v.value / 40 - 1, 0)}`],
        ['Value at the end, and the return a year:', T`${v.value}\cdot 1.08^{${F(n.value, 1)}} = ${F(v.value * 1.08 ** n.value, 1)},\qquad\left(\frac{${F(v.value * 1.08 ** n.value, 1)}}{40}\right)^{1/${F(n.value, 1)}} - 1 = ${P(e, 1)}`],
        ['If the gap never closes, we only earn the required return. Expected wealth of 1 unit:', T`${F(p.value, 2)}\cdot ${F(1.08 ** n.value, 3)} + ${F(1 - p.value, 2)}\cdot ${F((1 + e) ** n.value, 3)} = ${F(ex, 3)}`],
        ['Therefore the most important question after “how much is it worth?” is “what will make the market notice?”: the catalyst.', null],
      ]);
    }
    upd();
  }

  function vizField(root) {
    const f = frame(root, 'The football field: several methods, one decision', 'The bars show the range of values given by each method. We choose the weights. The price is 31.');
    const M = [['DCF', 24, 30, 38, 50], ['Multiples', 22, 26, 31, 30], ['Asset value', 34, 38, 41, 20]], W = M.map(m => slider(f.ctr, { label: 'Weight of ' + (m[0] === 'DCF' ? 'the DCF' : m[0] === 'Multiples' ? 'the multiples' : 'the asset value'), min: 0, max: 100, step: 5, value: m[4], format: n0 }, upd));
    function upd() {
      const s = W.reduce((a, w) => a + w.value, 0) || 1, w = W.map(x => x.value / s), v = W.every(x => !x.value) ? 0 : M.reduce((a, m, i) => a + m[2] * w[i], 0);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [18, 45], label: 'Value of a share', format: n0 }, y: { domain: [0.3, 3.7], label: '', format: y => ({ 1: 'Assets', 2: 'Multiples', 3: 'DCF' }[y] || ''), ticks: [1, 2, 3] }, legend: [{ label: 'range of the method', color: C1 }, { label: 'price', color: C4 }, { label: 'weighted value', color: C3 }], series: [...M.map((m, i) => ({ type: 'segment', from: [m[1], 3 - i], to: [m[3], 3 - i], color: C1, width: 18 })), { type: 'points', data: M.map((m, i) => [m[2], 3 - i]), color: C2, r: 6 }, { type: 'vline', value: 31, color: C4 }, ...(v ? [{ type: 'segment', from: [v, 0.3], to: [v, 3.7], color: C3, width: 3 }] : [])] });
      f.out.innerHTML = v ? `<span>Weighted value: <b>${n1(v)}</b></span><span>Compared with the price: <b>${p1(v / 31 - 1)}</b></span><span>${v > 31.5 ? 'It seems cheap' : v < 30.5 ? 'It seems expensive' : 'Around fair value'}</span>` : '<span>Give at least one method a weight.</span>';
      explain(f.calc, [
        ['Weights turned into 100%:', T`${w.map((x, i) => T`\text{${M[i][0]}: }${P(x, 0)}`).join(T`,\quad `)}`],
        ['Weighted value:', T`${M.map((m, i) => T`${F(w[i], 2)}\cdot ${m[2]}`).join(' + ')} = ${F(v, 1)}`],
        ['The verdict can be turned round with the weights alone. Therefore they must be fixed before the calculation, and justified by the nature of the company.', null],
      ]);
    }
    upd();
  }

  function vizAsset(root) {
    const f = frame(root, 'What would be left if we closed the doors?', 'Assets in the books: cash 50, receivables 80, inventory 100, property 200. Debt: 180. We estimate how much of each could be turned into money.');
    const S = [['Receivables', 80, 0.9, 1], ['Inventory', 100, 0.6, 1], ['Property', 200, 1.3, 2]], q = S.map(s => slider(f.ctr, { label: s[0] + ', % of book value', min: 0, max: s[3], step: 0.05, value: s[2], format: p0 }, upd));
    const c = slider(f.ctr, { label: 'Market value of all shares', min: 50, max: 500, step: 10, value: 230, format: n0 }, upd);
    function upd() {
      const x = [50, ...S.map((s, i) => s[1] * q[i].value)], tot = x.reduce((a, b) => a + b, 0), v = tot - 180, N = ['Cash', ...S.map(s => s[0])], B = [50, 80, 100, 200], k = 100 / 660;
      let off = 0; const rows = N.map((l, i) => { const r = { label: l, off: off * k, w: x[i] * k, color: C1, text: n0(x[i]) }; off += x[i]; return r; }); rows.push({ label: 'Debt', off: Math.max(0, tot - 180) * k, w: Math.min(180, tot) * k, color: C2, text: '−180' }, { label: 'Left for owners', off: 0, w: Math.max(0, v) * k, color: C3, text: n0(Math.max(0, v)) }, { label: 'Market value', off: 0, w: c.value * k, color: C4, text: n0(c.value) });
      f.plot.innerHTML = bars(rows);
      f.out.innerHTML = `<span>Liquidation value: <b>${n0(Math.max(0, v))}</b></span><span>Book value: <b>250</b></span><span>${v > c.value ? 'It would be worth more dead than alive' : 'The business is worth more alive'}</span>`;
      explain(f.calc, [
        ['Proceeds:', T`50 + ${S.map((s, i) => T`${F(q[i].value, 2)}\cdot ${s[1]}`).join(' + ')} = ${F(tot, 0)}`],
        ['After repaying the debt:', T`${F(tot, 0)} - 180 = ${F(v, 0)}${v < 0 ? T`\ \Rightarrow\ \text{nothing is left}` : ''}`],
        ['Compared with the market value:', T`\frac{${F(Math.max(0, v), 0)}}{${F(c.value, 0)}} - 1 = ${P(Math.max(0, v) / c.value - 1, 1)}`],
        ['A buyer could only realise this if they really closed the company. Severance pay, taxes and time must still be deducted.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/valintro',
    kicker: 'CFA Level I 2027 · Equities · Module 5',
    title: 'Introduction to Equity Valuation',
    lead: 'The price is what everyone can see. The value is what nobody can see, but everybody has an opinion on. If the two were always equal, analysts would be unnecessary; if they were never close, they would be useless. In this module we learn what to compare with what, which family of models suits which company, and when a difference is large enough for a decision.',
    tex: T`EV = \htmlClass{c-beta}{\text{equity} + \text{debt} + \text{preferred} + \text{minority}} - \htmlClass{c-prem}{\text{cash}}`,
    legend: [['c-beta', 'everyone who has a claim'], ['c-prem', 'what the buyer gets back at once']],
    story: [
      ['vi-price', '<path d="M8 40 L24 28 L40 36 L56 18 L74 30 L92 14 L112 24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 36 C40 30 80 24 112 18" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 5"/>', 'Price and value', 'The dog and its owner'],
      ['vi-meas', '<rect x="14" y="12" width="40" height="42" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 34 H54" stroke="currentColor" stroke-width="3"/><rect x="66" y="12" width="40" height="30" fill="none" stroke="currentColor" stroke-width="3"/><rect x="66" y="42" width="40" height="12" fill="var(--hero-accent)"/>', 'Measures', 'Book, market, enterprise'],
      ['vi-model', '<circle cx="26" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="3"/><rect x="48" y="18" width="26" height="28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M84 48 L99 16 L114 48 Z" fill="var(--hero-accent)"/>', 'Three families', 'Future, neighbour, assets'],
      ['vi-dec', '<path d="M60 8 V56 M24 20 H96" stroke="currentColor" stroke-width="3"/><path d="M12 42 L24 20 L36 42 Z M84 42 L96 20 L108 42 Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="12" r="6" fill="var(--hero-accent)"/>', 'Decision', 'Is the difference enough?'],
    ],
    secs: [
      ['vi-theory', 'Theory', 'Theory: price is a fact, value is an opinion', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Market price</b><p>What the share is being exchanged for now.</p></div>
<div><b>Intrinsic value</b><p>What it would be worth on the basis of complete information.</p></div>
<div><b>Mispricing</b><p>Intrinsic value minus price.</p></div>
<div><b>Margin of safety</b><p>How large an error of ours the decision can bear.</p></div>
<div><b>Going concern</b><p>The company continues to operate.</p></div>
<div><b>Liquidation value</b><p>What its assets would bring if sold in pieces.</p></div>
<div><b>Enterprise value</b><p>The price of the business for all providers of capital.</p></div>
<div><b>Catalyst</b><p>An event that makes the market notice the value.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>After losing almost everything in the crash of 1929, <b>Benjamin Graham</b> and <b>David Dodd</b> wrote <i>Security Analysis</i> in 1934. Graham taught with a parable: imagine a business partner, <b>Mr. Market</b>, who knocks on your door every day, and offers to buy your share or to sell you his. Some days he is euphoric, some days he is in despair. You are not obliged to agree with him, but may take advantage of him. One of Graham’s students was Warren Buffett. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: if everybody believed the price, it would not be right</h3>
<p>If the price contained every piece of information, analysis would be unnecessary. But if nobody analysed, how would information get into the price? In equilibrium exactly as much mispricing remains as covers the cost of analysis (Grossman and Stiglitz). So one can expect more of it among small companies followed by nobody than among giants watched by forty analysts.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The price tends towards the value over time.</b> If this does not happen, even a correct analysis may lose money.</p>
<p><b>2. The financial statements reflect reality.</b> Aggressive accounting ruins every model.</p>
<p><b>3. The weights of the methods are justified in advance.</b> Afterwards any target price can be produced by weighting.</p>
<p><b>4. The two methods are independent.</b> If the terminal value of the DCF comes from the same multiple, agreement proves nothing.</p>
</div>`],
      ['vi-price', 'Price and value', 'Three questions before we buy', T`
<ol class="steps">
<li><b>Is the difference larger than our own error?</b><p>We compare the upside with the uncertainty of the model.</p></li>
<li><b>What do we see that the market does not, and what will show it?</b><p>Without a catalyst we may wait for years.</p></li>
<li><b>Is anything left after costs, tax and time?</b><p>A gap of 25% is 25% in one year, 7.7% a year in three years.</p></li>
</ol>
<viz safe>
<viz time>`],
      ['vi-meas', 'Measures', 'What is what? Book value, market value, enterprise value', T`
<table class="t"><tr><th>Measure</th><th>What is it?</th><th>Weakness</th></tr>
<tr><td><b>Book value</b></td><td>assets minus liabilities in the balance sheet</td><td>old costs; internally created brand, knowledge and software are mostly missing</td></tr>
<tr><td><b>Market capitalization</b></td><td>price × number of shares</td><td>depends on the mood of the market</td></tr>
<tr><td><b>Enterprise value (EV)</b></td><td>price of the operating business</td><td>market value of the debt is not always known</td></tr></table>
<div class="fgrid"><div class="fcard"><span class="flabel">Enterprise value</span>$$\footnotesize EV = E + D + P + MI - C$$</div><div class="fcard"><span class="flabel">Value of a share from EV</span>$$\frac{EV - D - P - MI + C}{n}$$</div></div>
<p>$E$ is the market value of the shares, $D$ the debt, $P$ the preference shares, $MI$ the minority interest, $C$ the cash, $n$ the number of shares.</p>
<deal ev>
<div class="box key"><p><b>Why this way?</b> Whoever buys the company takes over its debts too, therefore these are added. The cash belongs to the buyer at once, therefore it is deducted. The minority interest is added because EBITDA contains the whole profit of a subsidiary, even if only 80% of it is ours.</p></div>`],
      ['vi-model', 'Three families', 'Three families of models', T`
<table class="t"><tr><th>Family</th><th>Basic idea</th><th>Strength</th><th>Weakness</th></tr>
<tr><td><b>Present value</b></td><td>today’s value of future money</td><td>fundamental</td><td>sensitive to the required return and growth</td></tr>
<tr><td><b>Multiples</b></td><td>similar things have similar prices</td><td>fast, tied to the market</td><td>the whole group may be mispriced</td></tr>
<tr><td><b>Asset-based</b></td><td>market value of the assets</td><td>banks, property, raw materials, liquidation</td><td>intangible value is left out</td></tr></table>
<h3>Which one for whom?</h3>
<table class="t"><tr><th>If the company…</th><th>Then</th></tr>
<tr><td>pays a stable dividend linked to earnings</td><td>dividend discount model</td></tr>
<tr><td>could pay, but does not</td><td>free cash flow to equity (FCFE)</td></tr>
<tr><td>has a changing capital structure</td><td>free cash flow to the firm (FCFF)</td></tr>
<tr><td>has negative cash flow, but reliable books</td><td>residual income</td></tr>
<tr><td>is young, making a loss</td><td>multiple of revenue, DCF with scenarios</td></tr>
<tr><td>owns assets that can be easily valued</td><td>asset-based value</td></tr></table>
<viz asset>`],
      ['vi-dec', 'Decision', 'Several methods, one decision', T`
<viz field>
<div class="box warn"><p><b>Avoid circularity.</b> If we start from the multiple and then justify the result with the same multiple, we have learnt nothing. The comparison of two <b>independent</b> methods is worth something.</p></div>
<p>If the methods are far from each other, that is not a nuisance but a message. A high asset value with a low DCF, for example, means that the company does not make good use of its assets: perhaps someone else would.</p>`],
      ['vi-prac', 'In practice', 'How is it done in practice? A hotel company on the desk', T`
<ol class="steps">
<li><b>First impression</b><span class="who">analyst</span><p>Price 31, P/B 0.8. Seven hotels, of which four are its own property.</p></li>
<li><b>DCF</b><p>30 per share, but 70% of it is the terminal value. Range: 24 to 38.</p></li>
<li><b>Multiples</b><p>Peers trade at 9 times EBITDA: this gives 26.</p></li>
<li><b>Assets</b><p>According to property appraisals the four hotels alone are worth 38 per share.</p></li>
<li><b>What does the difference say?</b><span class="who">portfolio manager</span><p>“The buildings are worth more than the management brings out of them. Who will change this?”</p></li>
<li><b>Catalyst</b><p>A fund has bought 9%, and wants the sale of two hotels at the April meeting.</p></li>
<li><b>Decision</b><p>A small position now, a larger one if the proposal is on the agenda. The written condition of exit: if it is voted down, they sell.</p></li>
</ol>`],
    ],
    deals: {
      ev: { w: 740, h: 300, aria: 'What does the buyer of the whole company pay?', nodes: { B: { x: 95, y: 150, label: 'Buyer', sub: 'wants the whole business', kind: 'me', w: 160 }, E: { x: 420, y: 35, label: 'Shareholders', sub: 'market value 1,200', kind: 'mkt', w: 180 }, D: { x: 420, y: 112, label: 'Lenders', sub: 'debt 300', kind: 'bank', w: 180 }, P: { x: 420, y: 189, label: 'Preferred and minority', sub: '50 + 20', kind: 'mkt', w: 180 }, C: { x: 420, y: 266, label: 'The company’s till', sub: 'cash 120', kind: 'bank', w: 180 } }, edges: [{ from: 'B', to: 'E', label: '1,200', color: 'c1', at: 0.7 }, { from: 'B', to: 'D', label: '300', color: 'c1', at: 0.7 }, { from: 'B', to: 'P', label: '70', color: 'c1', at: 0.7 }, { from: 'C', to: 'B', label: '120', color: 'c3', at: 0.3 }], caption: '1,200 + 300 + 70 − 120 = 1,450: this is what the operating business costs.' },
    },
    viz: { safe: vizSafe, time: vizTime, asset: vizAsset, field: vizField },
    qa: [
      ['Does a low P/B ratio mean a cheap share?', 'Not necessarily. The justified ratio is (ROE − g)/(r − g): if return on equity is below the required return, a P/B under one is right. A low ratio may also point to a coming write-down or a declining business. It is cheap if the market P/B is below the level justified by ROE, risk and growth.', ['justified P/B', 'ROE below r', 'write-down, decline']],
      ['Why does mispricing not disappear entirely?', 'Analysis has a cost. If prices contained all information, nobody would pay this cost, but then information would not get into prices. In equilibrium exactly as much mispricing remains as rewards the analysts. In addition, those who correct prices have limited capital and time, and they bear the risk of an even greater error.', ['Grossman–Stiglitz', 'cost of information', 'limits of arbitrage']],
      ['Why is cash deducted, and why is minority interest added in enterprise value?', 'The enterprise value is the price of the operating business for all providers of capital. The buyer immediately gets the cash, so it reduces the net price. EBITDA and revenue contain 100% of the subsidiaries, although a part belongs to outside owners, so for consistency their share must be added as well.', ['net price for the buyer', 'consistency with EBITDA']],
      ['When is an asset-based model suitable, and when not?', 'It is suitable if the assets can be valued well on a market and make up most of the value: property, banks, investment companies, natural resources, or if the company is being wound up. It is not suitable if the value comes from knowledge, brand, network or people, because the balance sheet hardly contains these.', ['marketable assets', 'liquidation', 'intangibles missing']],
      ['We have three estimates: 30, 26 and 38. How do we get a target price from them?', 'First we have to understand why they differ. Then we choose weights according to the nature of the company and the reliability of the data, before seeing the result, and publish them. We also state the range, and how the conclusion changes with other weights. If the verdict depends only on the weights, then there is no strong case for buying or selling.', ['explain the differences', 'weights in advance', 'show the range']],
    ],
    probs: [
      ['Enterprise value', 'Equity 1,200, debt 300, preferred 50, minority 20, cash 120, EBITDA 145. EV and EV/EBITDA?', [
        ['EV', T`$$1200 + 300 + 50 + 20 - 120 = 1450$$`],
        ['Multiple', T`$$\frac{1450}{145} = 10.0$$`],
        ['If we forgot the cash', T`$$\frac{1570}{145} = 10.8$$ We would think it more expensive than it is.`]]],
      ['Back to a share', 'EV 900, debt 250, cash 100, 30 shares. Value of a share?', [
        ['Equity', T`$$900 - 250 + 100 = 750$$`],
        ['Per share', T`$$\frac{750}{30} = 25$$`]]],
      ['Book value after a buyback', 'Equity 400, 50 shares, price 24. P/B? The company spends 100 on buying back shares at 25. New book value per share?', [
        ['P/B', T`$$\frac{24}{400/50} = \frac{24}{8} = 3$$`],
        ['After the buyback', T`$$\frac{400 - 100}{50 - 4} = \frac{300}{46} = 6.52$$ It fell, because the price was above book value.`]]],
      ['Liquidation', 'Cash 50, receivables 80 (90% can be collected), inventory 100 (60%), property 200 (market value 260), debt 180. Liquidation value? The market value of the shares is 230.', [
        ['Proceeds', T`$$50 + 72 + 60 + 260 = 442$$`],
        ['For the owners', T`$$442 - 180 = 262$$`],
        ['Conclusion', 'It is higher than 230: the company would be worth more sold in pieces.']]],
      ['Weighting', 'DCF 30, multiples 26, assets 38. Weights 50–30–20, and then 20–30–50. The price is 31.', [
        ['First', T`$$15 + 7.8 + 7.6 = 30.4$$ Slightly expensive.`],
        ['Second', T`$$6 + 7.8 + 19 = 32.8$$ Cheap.`],
        ['Lesson', 'The conclusion has been turned round by the weights alone.']]],
      ['Time', 'Undervaluation of 25% closes in three years. Extra return a year?', [
        ['Calculation', T`$$1.25^{1/3} - 1 = 7.7\%$$`],
        ['If in one year', T`$$25\%$$`]]],
    ],
    mcq: [
      ['What is deducted in enterprise value?', ['Minority interest', 'Cash', 'Debt'], 1, 'The buyer gets it.'],
      ['Best model for a changing capital structure:', ['Dividend model', 'FCFF', 'Preference share model'], 1, 'It values the whole firm.'],
      ['ROE is below the required return. The justified P/B:', ['above 1', 'below 1', 'exactly 1'], 1, '(ROE − g)/(r − g).'],
      ['EV 600, debt 200, cash 50, 45 shares. A share:', ['8.9', '10.0', '13.3'], 1, '450/45.'],
      ['Mispricing is probably larger in the case of:', ['a small company nobody follows', 'the largest company of the index', 'government bonds'], 0, 'Analysis is expensive there.'],
      ['Main weakness of multiples:', ['the whole group may be mispriced', 'they are slow', 'they need a 10-year forecast'], 0, 'Relative value only.'],
      ['Which family leaves out the value of the brand the most?', ['Present value', 'Multiples', 'Asset-based'], 2, 'It is not in the balance sheet.'],
      ['A young loss-making company is typically valued by:', ['P/E', 'EV/revenue', 'dividend model'], 1, 'Neither earnings nor dividend exist.'],
      ['A catalyst is:', ['an event that brings price closer to value', 'an accounting error', 'a type of bond'], 0, 'For example a new management.'],
      ['Internally developed brand in the balance sheet:', ['at market value', 'mostly missing', 'at replacement cost'], 1, 'Its costs have been expensed.'],
      ['An undervaluation of 20% closes in four years. Extra return a year:', ['4.7%', '5.0%', '20%'], 0, '1.2^(1/4) − 1.'],
      ['The same multiple is used in the terminal value and as a control. This is:', ['double evidence', 'circular reasoning', 'an asset-based model'], 1, 'It proves nothing.'],
    ],
    sum: {
      formTitle: 'Which formula when?',
      formulas: [['price of the business', T`$E + D + P + MI - C$`, 'market values'], ['value of a share from EV', T`$\dfrac{EV - D - P - MI + C}{n}$`, ''], ['price to book', T`$\dfrac{P}{BV/n}$`, 'ordinary equity'], ['liquidation value', T`$\sum q_i A_i - D$`, 'q: recoverable part'], ['yearly return of a closing gap', T`$(V/P)^{1/n} - 1$`, 'above the required return']],
      mistakes: [['Adding the cash to EV.', 'It must be deducted.'], ['Net debt left out when calculating a share.', 'EV belongs to lenders too.'], ['Choosing weights after seeing the result.', 'Fix them in advance.'], ['Low P/B = cheap.', 'Look at ROE as well.']],
      terms: [['intrinsic value', 'value based on complete information'], ['enterprise value', 'price of the operating business'], ['minority interest', 'outsiders’ part of a subsidiary'], ['margin of safety', 'room for our own error'], ['going concern', 'the company continues to operate'], ['football field', 'chart comparing the ranges of several methods']],
      goals: [['Price and intrinsic value', '<a href="#vi-price">Part 1</a>, T2, P6'], ['Measures of value', '<a href="#vi-meas">Part 2</a>, T1, T3, P1–P3'], ['Families of models, choice', '<a href="#vi-model">Part 3</a>, <a href="#vi-dec">Part 4</a>, T4–T5, P4–P5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. Its 2026 counterpart: <a href="#/cfa1eq/valuation">Equity Valuation: Concepts and Basic Tools</a>. The models are detailed in the following two chapters: <a href="#/cfa1eq27/dcf">DCF and Growth Models</a>, <a href="#/cfa1eq27/multiples">Relative Valuation</a>. The explanations are our own.',
    },
    defs: { EV: ['Enterprise value', ''], E: ['Market value of ordinary shares', ''], D: ['Debt', 'At market value, if possible.'], P: ['Preference shares', 'In the EV formula. In P/B it is the price.'], MI: ['Minority interest', 'Part of the subsidiaries owned by others.'], C: ['Cash', 'Also short-term investments.'], n: ['Number of shares', ''], BV: ['Book value of equity', ''] },
    symbols: [[/(?<![A-Za-z\\])EV/, 'EV'], [/(?<![A-Za-z\\])MI/, 'MI'], [/(?<![A-Za-z\\])BV/, 'BV'], ['E', 'E'], ['D', 'D'], ['P', 'P'], ['C', 'C']],
    terms: [['EBITDA', 'Operating profit before depreciation and amortization.'], ['terminal value', 'Value of everything after the forecast period.'], ['write-down', 'Reducing the value of an asset in the books.'], ['subsidiary', 'A company controlled by another one.'], ['upside', 'How much higher the value is than the price, in percent.'], ['appraisal', 'A professional estimate of the value.'], ['severance pay', 'Compensation paid to dismissed employees.']],
  });
})();
