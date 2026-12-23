/* CFA Level II · Financial Statement Analysis · Multinational Operations
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4 } = KT.tools;

  function vizTx(root) {
    const f = frame(root, 'A sale in a foreign currency', 'In November we sell goods for 10 million crowns. The balance sheet is made at the end of December, the customer pays in February. Our currency is the euro.');
    const a = slider(f.ctr, { label: 'Rate at the sale (euro per crown)', min: 0.05, max: 0.15, step: 0.005, value: 0.1, format: n3 }, upd);
    const b = slider(f.ctr, { label: 'Rate on the balance sheet date', min: 0.05, max: 0.15, step: 0.005, value: 0.095, format: n3 }, upd);
    const c = slider(f.ctr, { label: 'Rate at payment', min: 0.05, max: 0.15, step: 0.005, value: 0.105, format: n3 }, upd);
    function upd() {
      const A = 10000 * a.value, B = 10000 * b.value, C = 10000 * c.value;
      f.plot.innerHTML = table(['Thousand euros', 'This year', 'Next year'], [['Revenue', n0(A), '0'], ['Receivable at the end of the year', n0(B), '0'], ['Exchange gain or loss', n0(B - A), n0(C - B)], ['Cash received', '0', n0(C)]]);
      f.out.innerHTML = `<span>Total exchange gain or loss: <b>${n0(C - A)} thousand</b></span>`;
      explain(f.calc, [
        ['Revenue at the rate of the day of the sale; this is never corrected later.', T`10\,000\cdot ${F(a.value, 3)} = ${F(A, 0)}`],
        ['At the end of the year the receivable is revalued, the difference goes to the profit even though no money has moved.', T`10\,000\cdot(${F(b.value, 3)} - ${F(a.value, 3)}) = ${F(B - A, 0)}`],
        ['At payment only the change since the balance sheet date:', T`10\,000\cdot(${F(c.value, 3)} - ${F(b.value, 3)}) = ${F(C - B, 0)}`],
        ['Where this is shown (operating or financial result) is not prescribed by the standards. Two companies with the same deal may therefore have different operating margins.', null],
      ]);
    }
    upd();
  }

  const D = { rev: 1000, cogs: 600, dep: 80, oth: 200, cash: 100, rec: 200, inv: 300, ppe: 600, pay: 150, debt: 450, eq0: 480 };
  function calc(av, cu) {
    const ni = D.rev - D.cogs - D.dep - D.oth, ci = (1 + av) / 2, ii = (av + cu) / 2;
    const c = { rev: D.rev * av, cogs: D.cogs * av, dep: D.dep * av, oth: D.oth * av, inv: D.inv * cu, ppe: D.ppe * cu }; c.ni = ni * av; c.eq = 600 * cu; c.gl = c.eq - 480 - c.ni;
    const t = { rev: D.rev * av, cogs: D.cogs * ci, dep: D.dep, oth: D.oth * av, inv: D.inv * ii, ppe: D.ppe }; t.eq = -300 * cu + t.inv + t.ppe; t.ni = t.eq - 480; t.gl = t.ni - (t.rev - t.cogs - t.dep - t.oth);
    [c, t].forEach(z => { z.mon = 300 * cu; z.liab = 600 * cu; z.ass = z.mon + z.inv + z.ppe; z.curl = 150 * cu; });
    const l = { rev: 1000, cogs: 600, dep: 80, oth: 200, inv: 300, ppe: 600, ni, eq: 600, gl: 0, mon: 300, liab: 600, ass: 1200, curl: 150 };
    return { c, t, l, ci, ii };
  }

  function vizTr(root) {
    const f = frame(root, 'The same factory, translated twice', 'Figures of a foreign subsidiary in its own currency. At the beginning of the year one unit was worth 1 euro; equity was 480, no dividend was paid.');
    const a = slider(f.ctr, { label: 'Average rate of the year', min: 0.6, max: 1.4, step: 0.02, value: 0.9, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Rate at the end of the year', min: 0.5, max: 1.5, step: 0.02, value: 0.8, format: n2 }, upd);
    function upd() {
      const { c, t, l, ci, ii } = calc(a.value, b.value), r = (n, k, s = 1) => [n, n0(s * l[k]), n0(s * c[k]), n0(s * t[k])];
      f.plot.innerHTML = table(['', 'Local currency', 'Current rate, euro', 'Temporal, euro'], [r('Revenue', 'rev'), r('Cost of goods sold', 'cogs', -1), r('Depreciation', 'dep', -1), r('Other expenses', 'oth', -1), ['Gain or loss in the income statement', '0', '0', n0(t.gl)], ['<b>Net income</b>', n0(l.ni), `<b>${n0(c.ni)}</b>`, `<b>${n0(t.ni)}</b>`], r('Cash and receivables', 'mon'), r('Inventory', 'inv'), r('Fixed assets', 'ppe'), r('Liabilities', 'liab', -1), ['Translation difference in equity (CTA)', '0', n0(c.gl), '0'], ['<b>Equity</b>', '600', `<b>${n0(c.eq)}</b>`, `<b>${n0(t.eq)}</b>`]]);
      f.out.innerHTML = `<span>Local currency: <b>${b.value < 1 ? 'weakened' : b.value > 1 ? 'strengthened' : 'unchanged'}</b></span><span>Current rate method: <b>${n0(c.gl)}</b> in equity</span><span>Temporal method: <b>${n0(t.gl)}</b> in profit</span>`;
      explain(f.calc, [
        ['Current rate method: every asset and liability at the closing rate, the income statement at the average rate. The balancing item is the CTA.', T`600\cdot ${F(b.value, 2)} - 480 - ${l.ni}\cdot ${F(a.value, 2)} = ${F(c.gl, 0)}`],
        ['Exposure here: net assets (600). With a weakening currency this is a loss.', null],
        [`Temporal method: cash, receivables and liabilities at the closing rate; fixed assets and their depreciation at the old rate (1.00). Inventory at the rate of its purchase, here ${n2(ii)} at the end of the year, cost of goods sold ${n2(ci)}.`, T`\text{equity} = -300\cdot ${F(b.value, 2)} + 300\cdot ${F(ii, 2)} + 600 = ${F(t.eq, 0)}`],
        ['Net income is the change in equity, and the gain or loss is what is missing from it:', T`${F(t.eq, 0)} - 480 - ${FP(t.ni - t.gl, 0)} = ${F(t.gl, 0)}`],
        ['Exposure here: monetary assets minus monetary liabilities, 300 − 600 = −300. Whoever owes in a weakening currency gains. The two methods may even have opposite signs.', null],
      ]);
    }
    upd();
  }

  function vizRat(root) {
    const f = frame(root, 'Which ratio survives translation?', 'The previous subsidiary with ratios calculated from closing balances.');
    const a = slider(f.ctr, { label: 'Average rate', min: 0.6, max: 1.4, step: 0.02, value: 0.9, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Closing rate', min: 0.5, max: 1.5, step: 0.02, value: 0.8, format: n2 }, upd);
    function upd() {
      const { c, t, l } = calc(a.value, b.value), R = [['Gross margin', 'pure', z => p1(1 - z.cogs / z.rev)], ['Net margin', 'pure', z => p1(z.ni / z.rev)], ['Current ratio', 'pure', z => n2((z.mon + z.inv) / z.curl)], ['Liabilities / assets', 'pure', z => n2(z.liab / z.ass)], ['Return on assets', 'mixed', z => p1(z.ni / z.ass)], ['Fixed asset turnover', 'mixed', z => n2(z.rev / z.ppe)], ['Inventory turnover', 'mixed', z => n2(z.cogs / z.inv)]];
      f.plot.innerHTML = table(['Ratio', 'Type', 'Local', 'Current rate', 'Temporal'], R.map(r => [r[0], r[1], r[2](l), r[2](c), r[2](t)]));
      f.out.innerHTML = `<span>Average/closing rate: <b>${n3(a.value / b.value)}</b></span>`;
      explain(f.calc, [
        ['Pure ratio with the current rate method: the exchange rate cancels, the local picture is kept.', T`\frac{400\cdot ${F(a.value, 2)}}{1000\cdot ${F(a.value, 2)}} = 40\%`],
        ['Mixed ratio: numerator at the average, denominator at the closing rate. It is multiplied by their ratio:', T`\frac{120}{1200}\cdot\frac{${F(a.value, 2)}}{${F(b.value, 2)}} = ${P(c.ni / c.ass, 1)}`],
        ['With a weakening currency average > closing, therefore every mixed ratio with income in the numerator grows; with a strengthening one it falls.', null],
        ['Temporal method: every item has its own rate, so even pure ratios change. With a weakening currency for example cost of goods sold is at an older, higher rate, so the gross margin falls.', null],
      ]);
    }
    upd();
  }

  const O = ['Current rate method', 'Temporal method', 'Restate for inflation, then current rate'];
  const vizWhich = root => caseLab(root, 'Which method?', 'The question is always the functional currency: in which world does the subsidiary live? The parent reports in euros.', [
    ['A Polish supermarket chain: buys, sells and borrows in zloty, decides itself.', 0, '', 'Functional currency: zloty. Different from the reporting currency.'],
    ['A sewing workshop in Morocco: receives the fabric from the parent in euros, sells everything back in euros.', 1, '', 'Functional currency: euro. Local accounts are only a detour.'],
    ['An independent subsidiary in a country with 60% yearly inflation. The parent reports under US GAAP.', 1, '', 'Hyperinflation: under US GAAP the functional currency becomes that of the parent.'],
    ['The same subsidiary, but the parent reports under IFRS.', 2, '', 'IAS 29: first restatement by the price index, then everything at the closing rate.'],
    ['An independent Swiss watchmaker, sells worldwide in francs.', 0, '', ''],
    ['An African mine: sells copper in dollars, but the accounts are first kept in local currency, functional currency dollar. How do we get from local currency to dollars?', 1, '', 'Remeasurement into the functional currency. From dollars to euros the current rate method follows.'],
  ], O);

  function vizHyp(root) {
    const f = frame(root, 'When money melts', 'Subsidiary in a hyperinflationary country: monetary assets 200, building 500, debt 400 at the beginning of the year. The rate falls exactly in line with inflation.');
    const i = slider(f.ctr, { label: 'Inflation in the year', min: 0, max: 3, step: 0.1, value: 1, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Debt', min: 0, max: 600, step: 20, value: 400, format: n0 }, upd);
    function upd() {
      const c = 1 / (1 + i.value), net = 200 - d.value, A = 700 * c, B = 200 * c + 500, g = -net * i.value;
      f.plot.innerHTML = table(['Total assets of the subsidiary in the parent’s currency', 'Value', 'Building of this'], [['Beginning of the year (rate 1)', '700', '500'], ['Plain current rate method', n0(A), n0(500 * c)], ['Restated, then current rate (IFRS)', n0(B), '500'], ['Temporal method (US GAAP)', n0(B), '500']]);
      f.out.innerHTML = `<span>Closing rate: <b>${n3(c)}</b></span><span>Purchasing power ${g >= 0 ? 'gain' : 'loss'}: <b>${n0(Math.abs(g))}</b> local, ${n0(Math.abs(g) * c)} in the parent’s currency</span><span>Three such years: <b>${p0((1 + i.value) ** 3 - 1)}</b></span>`;
      explain(f.calc, [
        ['With the closing rate the building shrinks, although it is still standing there:', T`500\cdot ${F(c, 3)} = ${F(500 * c, 0)}`],
        ['Restatement: the price index lifts the building, then the closing rate takes it back.', T`500\cdot ${F(1 + i.value, 1)}\cdot ${F(c, 3)} = 500`],
        ['Money does not grow with inflation, but neither does debt. Net monetary position:', T`200 - ${d.value} = ${net}`],
        ['Purchasing power gain or loss, which goes to the income statement:', T`-(${net})\cdot ${P(i.value, 0)} = ${F(g, 0)}`],
        ['Criterion: more than 100% in three years, which is 26% a year.', T`1.26^3 - 1 = 100\%`],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'Effective tax rate and real growth', 'A group earns in three countries: home (tax 28%), low-tax country (12%), high-tax country (34%).');
    const l = slider(f.ctr, { label: 'Share of profit in the low-tax country', min: 0, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Share in the high-tax country', min: 0, max: 0.2, step: 0.05, value: 0.1, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Reported revenue growth', min: -0.1, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Strengthening of foreign currencies', min: -0.2, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Foreign share of revenue last year', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const t = 0.28 * (1 - l.value - h.value) + 0.12 * l.value + 0.34 * h.value, fx = s.value * x.value, org = g.value - fx, z = v => ({ off: v < 0 ? 40 + v / 0.5 * 100 : 40, w: Math.min(60, Math.abs(v) / 0.5 * 100) });
      f.plot.innerHTML = bars([{ label: 'Reported growth', ...z(g.value), color: C1, text: p1(g.value) }, { label: 'Due to exchange rates', ...z(fx), color: C4, text: p1(fx) }, { label: 'Organic growth', ...z(org), color: C3, text: p1(org) }]);
      f.out.innerHTML = `<span>Effective tax rate: <b>${p1(t)}</b> (statutory 28%)</span><span>Growth without exchange rates: <b>${p1(org)}</b></span>`;
      explain(f.calc, [
        ['Effective rate: weighted average of local rates.', T`${F(1 - l.value - h.value, 2)}\cdot 28\% + ${F(l.value, 2)}\cdot 12\% + ${F(h.value, 2)}\cdot 34\% = ${P(t, 1)}`],
        ['If the ratio of profits shifts, the effective rate moves too, without any law changing.', null],
        ['Effect of exchange rates on revenue:', T`${P(s.value, 0)}\cdot ${PP(x.value, 0)} = ${P(fx, 1)}`],
        ['The rest comes from quantity and price; this is what can be continued.', T`${P(g.value, 0)} - ${PP(fx, 1)} = ${P(org, 1)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2fsa/multinational', level: 'II',
    kicker: 'CFA Level II · Financial Statement Analysis',
    title: 'Multinational Operations',
    lead: 'A group has subsidiaries in twenty currencies, but only one balance sheet. How should a factory be translated: at today’s rate, or at the rate on the day it was built? Depending on the answer, the same year may end with a loss in equity or a gain in the profit. This chapter shows how to decide, and how to see the business behind the exchange rates.',
    tex: T`CTA = \htmlClass{c-beta}{(A - L)\cdot S_{\text{closing}}} - \htmlClass{c-prem}{\text{capital and earnings at their old rates}}`,
    legend: [['c-beta', 'net assets at today’s rate'], ['c-prem', 'what they were once booked at']],
    story: [
      ['mu-tx', '<circle cx="36" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="84" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M54 24 H66 M66 40 H54" stroke="currentColor" stroke-width="3"/>', 'Transactions', 'Sale today, money tomorrow'],
      ['mu-tr', '<path d="M18 54 V26 L36 38 V26 L54 38 V14 H64 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M74 34 H104 M94 24 L104 34 L94 44" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Translation', 'Two methods'],
      ['mu-ra', '<path d="M30 50 L90 14" stroke="currentColor" stroke-width="4"/><circle cx="36" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="84" cy="46" r="9" fill="var(--hero-accent)"/>', 'Ratios', 'What changes, what does not?'],
      ['mu-an', '<circle cx="54" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M67 41 L88 58" stroke="var(--hero-accent)" stroke-width="6"/>', 'Analysis', 'Inflation, tax, real growth'],
    ],
    secs: [
      ['mu-theory', 'Theory', 'Theory: which currency does a factory live in?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Local currency</b><p>Currency of the country in which the subsidiary operates.</p></div>
<div><b>Functional currency</b><p>In which it really lives: where it earns and spends. Determined by management.</p></div>
<div><b>Presentation currency</b><p>In which the group prepares its report.</p></div>
<div><b>Current (closing) rate</b><p>Rate of the balance sheet date.</p></div>
<div><b>Average rate</b><p>Average of the reporting period.</p></div>
<div><b>Historical rate</b><p>Rate of the day on which the item was created.</p></div>
<div><b>Monetary item</b><p>Its amount in money is fixed: cash, receivables, payables, debt.</p></div>
<div><b>CTA</b><p>Cumulative translation adjustment in equity.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1975 American companies were ordered to show every translation difference in the quarterly profit. After the end of fixed exchange rates this caused such swings that managers started to hedge accounting losses with real money, although no real loss existed. A few years later, in 1981, the rule was changed: if a subsidiary lives its own life, the difference goes to equity, and only reaches the profit when it is sold. Today’s two methods have remained from this debate. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: an extended arm or an independent child?</h3>
<p>If the subsidiary is only an extended arm of the parent, everything should look as if the parent had bought the machines itself: at the rate of that day. This is the <b>temporal method</b>. If it is an independent child, then the parent has a net investment abroad, whose picture should be kept intact: everything at one rate. This is the <b>current rate method</b>.</p>
<deal map>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The functional currency can be determined.</b> Management decides, and the whole picture depends on it.</p>
<p><b>2. The average rate represents the year.</b> With seasonal sales or a sudden devaluation this is not true.</p>
<p><b>3. A translation difference is not a real loss.</b> As long as we do not sell the subsidiary, nobody pays. But its future dividends really are worth less.</p>
<p><b>4. A rate change does not alter the local figures.</b> In reality costs of imported materials and prices adapt.</p>
</div>`],
      ['mu-tx', 'Transactions', 'Transactions in foreign currency', T`
<viz tx>
<table class="t"><tr><th>Position</th><th>Foreign currency strengthens</th><th>Foreign currency weakens</th></tr>
<tr><td>Receivable (export)</td><td>gain</td><td>loss</td></tr>
<tr><td>Payable (import), debt</td><td>loss</td><td>gain</td></tr></table>
<p>The gain or loss is recognised even if it is not yet realised. An analyst who compares operating margins has to find out in the notes where each company shows it.</p>`],
      ['mu-tr', 'Translation', 'Translation of a subsidiary', T`
<viz which>
<table class="t"><tr><th>Item</th><th>Current rate method</th><th>Temporal method</th></tr>
<tr><td>Cash, receivables, payables, debt</td><td>closing</td><td>closing</td></tr>
<tr><td>Inventory, fixed and intangible assets</td><td>closing</td><td>historical (closing, if carried at fair value)</td></tr>
<tr><td>Share capital, dividends</td><td>historical</td><td>historical</td></tr>
<tr><td>Revenue, other expenses</td><td>average</td><td>average</td></tr>
<tr><td>Cost of goods sold, depreciation</td><td>average</td><td>historical</td></tr>
<tr><td>Gain or loss</td><td>equity (CTA)</td><td>income statement</td></tr>
<tr><td>Exposure</td><td>net assets</td><td>net monetary assets</td></tr></table>
<viz tr>
<div class="fgrid">
<div class="fcard"><span class="flabel">Net assets exposed</span><p>Strengthens: gain. Weakens: loss.</p></div>
<div class="fcard"><span class="flabel">Net liabilities exposed</span><p>Strengthens: loss. Weakens: gain.</p></div>
<div class="fcard"><span class="flabel">Gain or loss of the year</span><p>Change in the CTA, not its balance.</p></div>
</div>
<p><b>Inventory with the temporal method:</b> with FIFO closing inventory is at recent rates, and the cost of goods sold at older ones; with LIFO the other way round; with average cost both at the average rate.</p>
<p><b>Eliminating exposure:</b> with the temporal method it is enough to balance monetary assets and debts. With the current rate method equity itself is the exposure, so for example debt has to be taken in the foreign currency by the parent.</p>`],
      ['mu-ra', 'Ratios', 'What happens to the ratios?', T`
<viz rat>
<ol class="steps">
<li><b>Direction</b><p>Does the local currency strengthen or weaken?</p></li>
<li><b>Numerator</b><p>With which rate is it translated under the two methods? Which one is larger?</p></li>
<li><b>Denominator</b><p>The same.</p></li>
<li><b>Conclusion</b><p>Example, weakening currency: revenue is at the average rate in both, fixed assets are larger at the old rate under the temporal method, so asset turnover is lower with the temporal method.</p></li>
</ol>`],
      ['mu-an', 'Analysis', 'Hyperinflation, taxes, real growth', T`
<h3>Hyperinflation</h3>
<viz hyp>
<table class="t"><tr><th></th><th>US GAAP</th><th>IFRS</th></tr>
<tr><td>Method</td><td>temporal</td><td>restatement with a price index, then everything at the closing rate</td></tr>
<tr><td>Gain or loss</td><td>remeasurement, in the profit</td><td>purchasing power gain or loss, in the profit</td></tr>
<tr><td>Who gains?</td><td colspan="2">whoever has more monetary debt than monetary assets</td></tr></table>
<h3>Tax and growth</h3>
<viz tax>
<p><b>What else to look for in the notes?</b> Effect of a 10% change in the main currencies on profit; reconciliation of the statutory and effective tax rates; growth at constant exchange rates; currencies of costs and debt, since a strong currency hurts less if costs arise in it too.</p>`],
      ['mu-prac', 'In practice', 'How is it done in practice? The vanished profit', T`
<ol class="steps">
<li><b>Flash report</b><span class="who">group</span><p>Revenue −3%, operating profit −9%. The share falls by 6%.</p></li>
<li><b>Note</b><span class="who">analyst</span><p>41% of revenue comes from Turkey and Argentina. Average rates fell by 22%.</p></li>
<li><b>Constant rates</b><p>−3 + 0.41 · 22 = +6% organic growth.</p></li>
<li><b>But</b><p>Local inflation was 25%. Growth in quantity is therefore negative: people buy less.</p></li>
<li><b>Equity</b><p>The CTA is −640 million, a fifth of equity. If they left the country, all this would pass through the profit.</p></li>
<li><b>Cash</b><p>From the two countries dividends can only be brought out with a permit.</p></li>
<li><b>Conclusion</b><p>The growth is not real, the cash is not accessible. Values of the two units are only taken into account at 50%.</p></li>
</ol>`],
    ],
    deals: {
      map: { w: 740, h: 175, aria: 'From local to presentation currency', nodes: { L: { x: 110, y: 60, label: 'Local currency', sub: 'accounts of the subsidiary', kind: 'mkt', w: 185 }, F: { x: 370, y: 60, label: 'Functional currency', sub: 'where it really lives', kind: 'me', w: 180 }, P: { x: 630, y: 60, label: 'Presentation', sub: 'report of the group', kind: 'bank', w: 165 } }, edges: [{ from: 'L', to: 'F', label: 'temporal', color: 'c2' }, { from: 'F', to: 'P', label: 'current', color: 'c3' }], caption: 'If two neighbouring currencies are the same, that step is left out. If all three differ, both methods are needed in turn.' },
    },
    viz: { tx: vizTx, which: vizWhich, tr: vizTr, rat: vizRat, hyp: vizHyp, tax: vizTax },
    qa: [
      ['On what does the choice of translation method depend?', 'On the functional currency, which management determines based on the primary economic environment: the currency of sales, costs and financing. If it differs from the presentation currency (independent subsidiary), the current rate method is used. If it is the same (subsidiary integrated with the parent), the temporal method. In a hyperinflationary economy US GAAP prescribes the temporal method, IFRS restatement and then the closing rate.', ['functional currency', 'independent vs integrated', 'hyperinflation']],
      ['Compare the exposure and gains and losses under the two methods.', 'Under the current rate method net assets are exposed, since everything is translated at the closing rate; the difference goes to equity as CTA. Under the temporal method only monetary items are translated at the closing rate, so net monetary assets are exposed, and the difference goes to the profit. As most companies have more monetary liabilities than assets, for a weakening currency the first shows a loss, the second typically a gain.', ['net assets / net monetary assets', 'equity / profit', 'opposite signs']],
      ['How does the current rate method affect ratios?', 'Pure ratios, whose numerator and denominator come from the same statement, do not change, because the same rate cancels. In mixed ratios the income statement item is at the average rate and the balance sheet item at the closing one; with a weakening currency these grow, with a strengthening one they fall compared with the local figures.', ['pure ratios preserved', 'mixed: average / closing', 'weakening: larger']],
      ['How do IFRS and US GAAP treat hyperinflation?', 'The usual sign is a cumulative inflation above 100% in three years. US GAAP considers the currency of the parent as functional, so the temporal method is applied, and nonmonetary assets remain at the historical rate. Under IFRS nonmonetary items and the income statement are first restated with the price index, then everything is translated at the closing rate; the purchasing power gain or loss on the net monetary position goes to the profit.', ['100% in 3 years', 'temporal', 'restatement, purchasing power']],
      ['Why separate the effect of exchange rates in revenue growth?', 'Growth from quantity and price reflects demand and management, and can be continued; the effect of exchange rates is random and may reverse. Therefore the analyst calculates growth at constant exchange rates. In high-inflation countries even this may mislead, because local price increases are only the other side of the depreciation.', ['sustainable', 'constant exchange rates', 'inflation']],
    ],
    probs: [
      ['Purchase in foreign currency', 'A euro company buys a machine for 5 million dollars, to be paid in 60 days. Rate at the purchase 0.90 euro per dollar, at the balance sheet date 0.94, at payment 0.93. Book value of the machine, gains and losses?', [
        ['Machine', T`$$5\cdot 0.90 = 4.5\ \text{million}$$ Does not change later.`],
        ['Balance sheet date', T`$$-5\cdot 0.04 = -0.20$$`],
        ['Payment', T`$$+5\cdot 0.01 = +0.05$$ In total −0.15 million.`]]],
      ['CTA', 'Subsidiary: assets 900, liabilities 500, share capital 250 (historical rate 1.20), opening retained earnings translated 90, net income 60, dividend 20. Average rate 1.10, at the dividend 1.08, closing 1.05. Closing CTA; and the translation result, if the opening CTA was −10?', [
        ['Net assets', T`$$400\cdot 1.05 = 420$$`],
        ['Capital and earnings', T`$$250\cdot 1.20 + 90 + 60\cdot 1.10 - 20\cdot 1.08 = 434.4$$`],
        ['CTA', T`$$420 - 434.4 = -14.4$$`],
        ['In the year', T`$$-14.4 - (-10) = -4.4$$`]]],
      ['Sign of the exposure', 'Subsidiary: cash 40, receivables 110, inventory 160, fixed assets 390, payables 130, debt 270. The local currency strengthens by 10%. Approximate result under both methods (opening balances)?', [
        ['Current rate', T`$$700 - 400 = 300,\qquad 300\cdot 10\% = +30$$ Gain in equity.`],
        ['Temporal', T`$$150 - 400 = -250,\qquad -250\cdot 10\% = -25$$ Loss in the profit.`]]],
      ['Mixed ratio', 'In local currency return on assets is 8% (closing assets). Average rate 0.50, closing 0.40. What is it after translation with the current rate method?', [
        ['Calculation', T`$$8\%\cdot\frac{0.50}{0.40} = 10\%$$`],
        ['Meaning', 'The business is not better; its balance sheet shrank more than its income statement.']]],
      ['Tax and organic growth', 'Last year: 70% of profit at home (25% tax), 30% abroad (10%). Next year half and half. Reported revenue growth was 9%; 55% of revenue is foreign, foreign currencies fell by 6%. Effective rates, and organic growth?', [
        ['Tax', T`$$0.7\cdot 25 + 0.3\cdot 10 = 20.5\%\ \to\ 17.5\%$$`],
        ['Effect of currencies', T`$$55\%\cdot(-6\%) = -3.3\%$$`],
        ['Organic', T`$$9 + 3.3 = 12.3\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Halden, a group reporting in euros under IFRS, has two subsidiaries. Brisa (country with currency BRA) makes and sells its products locally and finances itself from local banks. Tekno (currency TEK) assembles parts bought from Halden in euros, and sells everything to Halden. During the year the BRA weakened: opening 0.50 euro, average 0.45, closing 0.40. The TEK weakened by 8%.</p><table class="t"><tr><th>Brisa, million BRA</th><th></th></tr><tr><td>Total assets</td><td>1,000</td></tr><tr><td>Total liabilities</td><td>600</td></tr><tr><td>Monetary assets</td><td>300</td></tr><tr><td>Revenue</td><td>1,200</td></tr><tr><td>Net income</td><td>80</td></tr><tr><td>Dividends</td><td>0</td></tr></table>',
    mcq: [
      ['For Brisa the appropriate method is:', ['current rate', 'temporal', 'restatement for inflation'], 0, 'Functional currency BRA.'],
      ['For Tekno:', ['current rate', 'temporal', 'proportionate'], 1, 'Functional currency euro.'],
      ['Brisa’s net income in the consolidated report:', ['32 million', '36 million', '40 million'], 1, '80·0.45.'],
      ['Brisa’s translated net assets:', ['160 million', '180 million', '200 million'], 0, '400·0.40.'],
      ['Translation result of the year for Brisa (opening net assets 320):', ['a loss of 36 million', 'a loss of 40 million', 'a gain of 36 million'], 0, '160 − 160 − 36 = −36.'],
      ['This is shown in:', ['the income statement', 'equity', 'the notes only'], 1, 'CTA.'],
      ['If Brisa were translated with the temporal method, the result would be:', ['a loss', 'a gain', 'zero'], 1, 'Net monetary liability with a weakening currency.'],
      ['Brisa’s net margin after translation compared with the local one is:', ['the same', 'higher', 'lower'], 0, 'Pure ratio.'],
      ['Brisa’s asset turnover (closing assets) after translation is:', ['1.20', '1.35', '1.07'], 1, '1.2·0.45/0.40.'],
      ['Tekno has more monetary liabilities than monetary assets. The remeasurement result is:', ['a gain in the profit', 'a loss in the profit', 'a gain in equity'], 0, 'The euro is Tekno’s functional currency, so remeasurement goes through profit. Debts in a currency that has lost value have become smaller.'],
      ['Under the temporal method with a weakening currency and FIFO, the gross margin compared with the current rate method is:', ['higher', 'lower', 'the same'], 1, 'Cost at older, higher rates.'],
      ['If inflation in Brisa’s country exceeded 100% in three years, Halden would:', ['use the temporal method', 'restate for inflation, then use the closing rate', 'deconsolidate Brisa'], 1, 'IFRS.'],
    ],
    sum: {
      formTitle: 'Rate by item',
      formHead: ['Item', 'Current rate', 'Temporal'],
      formulas: [['monetary items', 'closing', 'closing'], ['inventory, fixed assets', 'closing', 'historical'], ['cost of goods sold, depreciation', 'average', 'historical'], ['revenue, other expenses', 'average', 'average'], ['share capital, dividends', 'historical', 'historical'], ['difference', 'equity (CTA)', 'profit'], ['exposure', 'net assets', 'net monetary assets']],
      mistakes: [['Functional currency = local currency.', 'Where it earns and spends.'], ['The CTA balance is this year’s result.', 'Its change is.'], ['Weakening currency = loss.', 'Not with net monetary liabilities.'], ['Reported growth = real growth.', 'Remove exchange rates.']],
      terms: [['functional currency', 'currency of the primary economic environment'], ['CTA', 'cumulative translation adjustment'], ['remeasurement', 'translation with the temporal method'], ['monetary item', 'fixed in amount of money'], ['pure ratio', 'numerator and denominator from the same statement'], ['organic growth', 'without exchange rates and acquisitions']],
      goals: [['Currencies; transaction exposure', '<a href="#mu-theory">Theory</a>, <a href="#mu-tx">Part 1</a>, P1'], ['Current rate and temporal methods', '<a href="#mu-tr">Part 2</a>, T1–T2, P2–P3'], ['Effect on ratios', '<a href="#mu-ra">Part 3</a>, T3, P4'], ['Hyperinflation, tax, growth, disclosures', '<a href="#mu-an">Part 4</a>, T4–T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fsa/benefits">Employee Compensation</a>, next: <a href="#/cfa2fsa/banks">Analysis of Financial Institutions</a>.',
    },
    defs: { C: ['CTA', 'Cumulative translation adjustment.'], A: ['Assets in local currency', ''], L: ['Liabilities in local currency', ''], S: ['Closing exchange rate', 'Units of the presentation currency for one local unit.'] },
    symbols: [['CTA', 'C'], [T`S_{\text{closing}}`, 'S'], ['A', 'A'], ['L', 'L']],
    terms: [['CTA', 'Cumulative translation adjustment', 'Translation differences collected in equity.'], ['FIFO', 'First in, first out: oldest goods are sold first.'], ['LIFO', 'Last in, first out: newest goods are sold first (US GAAP only).'], ['Statutory', 'Prescribed by law.'], ['devaluation', 'Sudden, official weakening of a currency.'], ['turnover', 'Revenue divided by an asset.']],
  });
})();
