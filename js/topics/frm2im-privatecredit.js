/* FRM Part II · Risk Management and Investment Management · The Rise and Risks of Private Credit
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizIcr(root) {
    const f = frame(root, 'Interest coverage with variable rates', 'Company with EBITDA of 50. Loan at base rate plus margin.');
    const b = slider(f.ctr, { label: 'Base rate', min: 0, max: 0.09, step: 0.0025, value: 0.055, format: p2 }, upd), d = slider(f.ctr, { label: 'Debt / EBITDA', min: 2, max: 9, step: 0.25, value: 6, format: n2 }, upd), m = slider(f.ctr, { label: 'Margin', min: 0.03, max: 0.09, step: 0.0025, value: 0.06, format: p2 }, upd), k = slider(f.ctr, { label: 'Investment and taxes', min: 0, max: 40, step: 1, value: 17, format: n0 }, upd);
    function upd() {
      const D = 50 * d.value, g = r => (50 - k.value) / (D * (r + m.value)), h = r => 50 / (D * (r + m.value)), z = (50 - k.value) / D - m.value;
      draw(f.plot, { height: 200, x: { domain: [0, 0.09], label: 'Base rate', format: p0 }, y: { domain: [0, Math.min(8, h(0) * 1.05)], label: 'Coverage', format: n1 }, legend: [{ label: 'EBITDA / interest', color: MUTED }, { label: 'cash available / interest', color: C1 }], series: [{ type: 'line', data: linspace(0, 0.09, 60).map(r => [r, h(r)]), color: MUTED, width: 2.5 }, { type: 'line', data: linspace(0, 0.09, 60).map(r => [r, g(r)]), color: C1, width: 3 }, { type: 'hline', value: 1, color: C2 }, { type: 'points', data: [[b.value, g(b.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Interest ${n1(D * (b.value + m.value))}</span><span>EBITDA coverage ${n2(h(b.value))}</span><span>Cash coverage <b>${n2(g(b.value))}</b></span><span>${z > 0 ? `Cash suffices up to a base rate of ${p1(z)}` : 'Cash never suffices'}</span>`;
      explain(f.calc, [['', T`\frac{50 - ${k.value}}{${F(D, 0)}\cdot ${P(b.value + m.value, 2)}} = ${F(g(b.value), 2)}`], ['The lender has no interest rate risk: it returns as credit risk, with all borrowers at the same time.', null]]);
    }
    upd();
  }

  function vizPik(root) {
    const f = frame(root, 'PIK: interest without money', 'Debt of 300, EBITDA 50 (unchanged). A share of the interest is added to principal.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.04, max: 0.18, step: 0.005, value: 0.115, format: p1 }, upd), s = slider(f.ctr, { label: 'Share paid in kind', min: 0, max: 1, step: 0.1, value: 1, format: p0 }, upd), t0 = slider(f.ctr, { label: 'Years', min: 1, max: 8, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const D = t => 300 * (1 + r.value * s.value) ** t;
      draw(f.plot, { height: 180, x: { domain: [0, 8], label: 'Year', format: n0 }, y: { domain: [250, Math.max(400, D(8) * 1.05)], label: 'Debt', format: n0 }, series: [{ type: 'line', data: linspace(0, 8, 40).map(t => [t, D(t)]), color: C1, width: 3 }, { type: 'points', data: [[t0.value, D(t0.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Debt <b>${n0(D(t0.value))}</b></span><span>Debt / EBITDA: 6.0 → <b>${n1(D(t0.value) / 50)}</b></span><span>Lender has booked ${n0(D(t0.value) - 300)} of income without receiving it</span>`;
      explain(f.calc, [['', T`300\,(1 + ${P(r.value * s.value, 2)})^{${t0.value}} = ${F(D(t0.value), 1)}`], ['No default today. A rising share of PIK in reports is an early warning.', null]]);
    }
    upd();
  }

  function vizLay(root) {
    const f = frame(root, 'Leverage in layers', 'Every layer looks harmless. What remains of the investor’s money after a loss of company value?');
    const a = slider(f.ctr, { label: 'Company: debt / value', min: 0.2, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd), b = slider(f.ctr, { label: 'Fund: debt / equity', min: 0, max: 2, step: 0.1, value: 1.2, format: n1 }, upd), c = slider(f.ctr, { label: 'Investor: debt / own money', min: 0, max: 2, step: 0.1, value: 0.5, format: n1 }, upd), l = slider(f.ctr, { label: 'Fall in company values', min: 0, max: 0.9, step: 0.01, value: 0.6, format: p0 }, upd);
    function upd() {
      const x = Math.max(0, 1 - (1 - l.value) / a.value), e = x * (1 + b.value), i = e * (1 + c.value);
      f.plot.innerHTML = bars([{ label: 'Loss on the loan', off: 0, w: 100 * x, color: C1, text: p0(x) }, { label: 'Loss of the fund’s equity', off: 0, w: Math.min(100, 100 * e), color: C1, text: p0(Math.min(1, e)) }, { label: 'Loss of the investor', off: 0, w: Math.min(100, 100 * i), color: C2, text: i > 1 ? 'everything' : p0(i) }]);
      f.out.innerHTML = `<span>Multiplication by ${n2((1 + b.value) * (1 + c.value))}</span><span>The loan carries no loss up to a fall of <b>${p0(1 - a.value)}</b></span>`;
      explain(f.calc, [['', T`\left(1-\frac{${F(1 - l.value, 2)}}{${F(a.value, 2)}}\right)\cdot ${F(1 + b.value, 1)}\cdot ${F(1 + c.value, 1)} = ${P(i, 0)}`], ['Nobody sees all layers: company knows its lender, fund its bank, bank its customer.', null]]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'What remains of an 11.5% yield?', 'Annual figures for unlevered direct lending.');
    const g = slider(f.ctr, { label: 'Yield', min: 0.06, max: 0.16, step: 0.005, value: 0.115, format: p1 }, upd), p = slider(f.ctr, { label: 'Default rate', min: 0, max: 0.12, step: 0.005, value: 0.03, format: p1 }, upd), l = slider(f.ctr, { label: 'Loss given default', min: 0.1, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd), k = slider(f.ctr, { label: 'Fees and costs', min: 0, max: 0.04, step: 0.001, value: 0.018, format: p1 }, upd), x = slider(f.ctr, { label: 'Yield of comparable liquid loans, after losses and costs', min: 0.03, max: 0.12, step: 0.0025, value: 0.07, format: p2 }, upd);
    function upd() {
      const e = p.value * l.value, n = g.value - e - k.value, M = g.value;
      f.plot.innerHTML = bars([{ label: 'Yield', off: 0, w: 100, color: MUTED, text: p1(g.value) }, { label: '− expected loss', off: Math.max(0, 100 * (M - e) / M), w: Math.min(100, 100 * e / M), color: C2, text: p1(e) }, { label: '− fees', off: Math.max(0, 100 * n / M), w: Math.min(100, 100 * k.value / M), color: C2, text: p1(k.value) }, { label: 'Net', off: 0, w: Math.max(0, 100 * n / M), color: C1, text: h1(n) }]);
      f.out.innerHTML = `<span>Net <b>${h1(n)}</b></span><span>Surplus over liquid loans <b>${h1(n - x.value)}</b> for illiquidity and complexity</span>`;
      explain(f.calc, [['', T`${P(g.value, 1)} - ${P(p.value, 1)}\cdot ${P(l.value, 0)} - ${P(k.value, 1)} = ${P(n, 1)}`], ['The correct comparison is a liquid loan index with the same leverage, not the risk-free rate.', null]]);
    }
    upd();
  }

  function vizNav(root) {
    const f = frame(root, 'Is private credit really so calm?', 'The same economic values, reported once at market prices, once smoothed by models (24 quarters).');
    const a = slider(f.ctr, { label: 'Smoothing (weight of the previous value)', min: 0, max: 0.9, step: 0.05, value: 0.7, format: p0 }, upd); let sd = 6; button(f, 'New path', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), x = Array.from({ length: 24 }, (_, i) => 0.02 + 0.045 * normal(R) - (i === 12 ? 0.11 : i === 13 ? 0.05 : 0)), y = []; let p = 0.02; x.forEach(r => { p = (1 - a.value) * r + a.value * p; y.push(p); }); const C = z => { let v = 100; return [[0, 100]].concat(z.map((r, i) => [i + 1, v *= 1 + r])); }, A = C(x), B = C(y), dd = z => { let m = 0, w = 0; z.forEach(q => { m = Math.max(m, q[1]); w = Math.max(w, 1 - q[1] / m); }); return w; };
      const all = A.concat(B).map(q => q[1]);
      draw(f.plot, { height: 190, x: { domain: [0, 24], label: 'Quarter', format: n0 }, y: { domain: [Math.min(...all) - 3, Math.max(...all) + 3], label: 'Value', format: n0 }, legend: [{ label: 'market value', color: C2 }, { label: 'reported', color: C1 }], series: [{ type: 'line', data: A, color: C2, width: 2.5 }, { type: 'line', data: B, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Volatility a year: market <b>${p1(2 * sdev(x))}</b>, reported <b>${p1(2 * sdev(y))}</b></span><span>Largest fall: ${p0(dd(A))} against ${p0(dd(B))}</span>`;
      explain(f.calc, [['', T`r^{\text{rep}}_t = ${F(1 - a.value, 2)}\,r_t + ${F(a.value, 2)}\,r^{\text{rep}}_{t-1}`], ['Low volatility here is an error of measurement. Those who may redeem at the reported value after a fall do so at the expense of others.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/privatecredit', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'The Rise and Risks of Private Credit',
    lead: 'In fifteen years a loan market of two trillion dollars has grown up beside the banks, without a stock exchange price, a rating or an experienced crisis. Its supporters say: finally loans are held by those who can wait. Its critics say: the thermometer has been removed, and now everyone is pleased that nobody has a fever. Both are right, and that is what makes it interesting.',
    tex: T`ICR = \frac{EBITDA - \htmlClass{c-prem}{K}}{D\,(\htmlClass{c-beta}{b} + m)}`,
    legend: [['c-beta', 'base rate, the same for all'], ['c-prem', 'investment and taxes; D: debt, m: margin']],
    story: [
      ['pc-gro', '<path d="M12 54 H108" stroke="currentColor" stroke-width="4"/><path d="M22 54 V46 M40 54 V42 M58 54 V34 M76 54 V22 M94 54 V8" stroke="var(--hero-accent)" stroke-width="11"/>', 'Growth', 'Why now?'],
      ['pc-bor', '<rect x="24" y="22" width="34" height="34" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 34 H48 M34 44 H48" stroke="currentColor" stroke-width="4"/><path d="M74 50 L98 14 M98 14 L84 18 M98 14 V28" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Borrowers', 'Small, indebted, variable'],
      ['pc-int', '<circle cx="26" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="94" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 32 H48 M72 32 H82" stroke="currentColor" stroke-width="6"/>', 'Interconnections', 'Leverage in layers'],
      ['pc-pol', '<circle cx="50" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M64 42 L88 58" stroke="var(--hero-accent)" stroke-width="8"/>', 'Policy', 'First see, then control'],
    ],
    secs: [
      ['pc-theory', '0. Theory', 'Why does this market exist?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Private credit</b><p>Loans by non-banks, negotiated bilaterally or in small groups.</p></div>
<div><b>Middle market</b><p>Companies too small for bonds, too indebted for banks.</p></div>
<div><b>BDC</b><p>Listed or semi-liquid US fund that lends to companies.</p></div>
<div><b>PIK</b><p>Payment in kind: interest is added to principal.</p></div>
<div><b>EBITDA</b><p>Earnings before interest, taxes and depreciation.</p></div>
<div><b>Covenant</b><p>Condition whose breach gives the lender rights.</p></div>
<div><b>Sponsor</b><p>Private equity firm owning the borrower.</p></div>
<div><b>NAV loan</b><p>Credit secured by a fund’s holdings.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The IMF devoted a chapter to the subject in April 2024, because it could not answer a simple question: who would bear the losses? The chapter follows its analysis. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: whoever holds the entire loan monitors it</h3>
<p>Little is known publicly about medium-sized companies. A bank can find out, but must hold capital. Bond investors do not bother, because each hopes for the others. A fund that holds the entire loan has an incentive to monitor, and in trouble one needs to negotiate with one party only.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Money is patient.</b> True for closed funds, not for semi-liquid ones sold to private investors.</p>
<p><b>2. Valuations are reasonable.</b> They are made by the owner, rarely, and with models.</p>
<p><b>3. Defaults remain low.</b> The present size has never been through a severe recession.</p>
</div>`],
      ['pc-gro', '1. Growth', 'Why now?', T`
<p>In 2023, according to the IMF, about 2.1 trillion dollars including uncalled commitments, three quarters with US managers. Closed funds hold around 80%, BDCs 14%, CLOs of the middle market 5%. In around 70% of the deals the borrower is owned by a sponsor. In North America it provides about 7% of corporate credit.</p>
<table class="t"><thead><tr><th></th><th>Bank loan</th><th>Syndicated loan, bond</th><th>Private credit</th></tr></thead><tbody>
<tr><td>Speed, confidentiality</td><td>medium</td><td>low, rating necessary</td><td>high</td></tr>
<tr><td>Leverage</td><td>low</td><td>medium</td><td>high</td></tr>
<tr><td>Conditions</td><td>strict</td><td>few covenants</td><td>negotiated</td></tr>
<tr><td>Price</td><td>low</td><td>medium</td><td>high</td></tr>
<tr><td>Saleable</td><td>hardly</td><td>yes</td><td>hardly</td></tr>
</tbody></table>
<p>Demand: speed and flexibility. Supply: stricter capital requirements for banks, search for yield by insurers and pension funds in a decade of low interest rates.</p>
<viz vizNet>`],
      ['pc-bor', '2. Borrowers', 'Small, indebted, variable', T`
<viz vizIcr>
<p>Median borrower about 0.5 billion dollars in enterprise value against 4.6 billion for leveraged loans; practically all with variable rates; for over a third interest exceeds current earnings after the rate increases.</p>
<viz vizPik>
<p>PIK can be reasonable for a growing company, if agreed at the beginning. Switched on later, it means: the company cannot pay, and nobody wants to call it default.</p>`],
      ['pc-int', '3. Interconnections', 'Leverage in layers', T`
<deal dealPc>
<viz vizLay>
<table class="t"><thead><tr><th>Lowers systemic risk</th><th>Raises it</th></tr></thead><tbody>
<tr><td>closed funds, no run</td><td>semi-liquid funds for private investors</td></tr>
<tr><td>lower leverage than banks</td><td>several layers of leverage</td></tr>
<tr><td>long-term investors</td><td>insurers and pension funds with large concentrations</td></tr>
<tr><td>banks’ direct exposure below 1% of assets (2023)</td><td>growing bank loans to funds, same customers, same sponsors</td></tr>
</tbody></table>
<viz vizNav>
<p>IMF: immediate risk to stability limited, but opacity and speed of growth could change this. Listed BDC shares react earlier than the reported loan values: a useful thermometer. After the failures of First Brands and Tricolor in autumn 2025 the question of hidden interconnections became public.</p>`],
      ['pc-pol', '4. Policy', 'First see, then control', T`
<ul>
<li><b>Data:</b> reports about loans, leverage and investors, so that supervisors see total exposure;</li>
<li><b>Redemption:</b> terms must match the liquidity of assets; quarterly limits (usually 5%);</li>
<li><b>Valuation:</b> independent, more frequent, consistent between funds that hold the same loan;</li>
<li><b>Insurers and pension funds:</b> stress tests, limits, capital for complex structures;</li>
<li><b>Banks:</b> consolidated view of all credit to funds, sponsors and their companies;</li>
<li><b>Cooperation</b> between sectors and countries.</li>
</ul>
<p>Related chapters: <a href="#/frm2ci/nonbank">Non-bank finance and links to banks</a>, <a href="#/caia1pd/credit">CAIA: private credit</a>, <a href="#/cfa3mp/debt">CFA: private debt</a>, <a href="#/frm2im/fundliquidity">Liquidity of funds</a>.</p>`],
      ['pc-prac', 'In practice', 'A pension fund examines a direct lending fund', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">CIO</span><p>5% of assets, ten years, money not needed.</p></li>
<li><b>Yield</b><span class="who">analyst</span><p>11.5% gross, 8.2% net; liquid loans 7%.</p></li>
<li><b>Borrowers</b><span class="who">analyst</span><p>120 companies, 6.1 × EBITDA, 78% with sponsor.</p></li>
<li><b>Coverage</b><span class="who">analyst</span><p>27% below 1.0 after investment and taxes.</p></li>
<li><b>PIK</b><span class="who">analyst</span><p>9% of income, two years ago 4%: demand a list.</p></li>
<li><b>Leverage</b><span class="who">risk</span><p>Fund 1.2 × plus NAV loan of the holding.</p></li>
<li><b>Valuation</b><span class="who">risk</span><p>Same loan: this fund 97, another one 88.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>Smaller amount, over three years, second manager.</p></li>
</ol>`],
    ],
    deals: { dealPc: { w: 740, h: 270, aria: 'Money and leverage in private credit', nodes: { I: { x: 95, y: 60, label: 'Insurers', sub: 'pension funds', kind: 'mkt', w: 130 }, F: { x: 320, y: 60, label: 'Credit fund', sub: 'leverage 1.2', kind: 'me', w: 140 }, C: { x: 600, y: 60, label: 'Company', sub: 'variable rate', kind: 'mkt', w: 140 }, B: { x: 320, y: 210, label: 'Banks', sub: 'lend to all', kind: 'bank', w: 130 }, S: { x: 600, y: 210, label: 'Sponsor', sub: 'owner, NAV loan', kind: 'mkt', w: 150 } }, edges: [{ from: 'I', to: 'F', label: 'equity', color: 'c1' }, { from: 'F', to: 'C', label: 'loan', color: 'c1' }, { from: 'B', to: 'F', label: '', color: 'c2' }, { from: 'B', to: 'S', label: 'NAV loan', color: 'c2' }, { from: 'S', to: 'C', label: '', color: 'c3' }], caption: 'The bank has not lent to the company, but to everyone around it. In a recession this difference becomes small.' } },
    viz: { vizIcr, vizPik, vizLay, vizNet, vizNav },
    qa: [
      ['Why has private credit grown so strongly?', 'Borrowers value speed, confidentiality and flexible terms, and many are too risky for banks and too small for bonds. Stricter capital rules limited banks, while institutional investors sought long-term yield in low interest rates. Private equity sponsors as frequent customers accelerated this.', ['demand', 'supply', 'sponsors']],
      ['Why is a closed-end fund suitable for this asset?', 'Investors cannot withdraw before maturity, so there is no run and no forced sale of loans which rarely trade. Semi-liquid funds promise redemption that assets do not allow and depend on limits and reported values.', ['no run', 'contrast']],
      ['Why is universal use of variable rates a risk?', 'It frees the lender of interest rate risk but shifts it to the borrower: a rate increase lowers coverage of all borrowers at the same time. Interest rate risk returns as correlated credit risk.', ['transfer', 'simultaneity']],
      ['What does a growing PIK share indicate?', 'Borrowers cannot pay interest in cash. Debt grows exponentially, the lender books income without receiving money, and default is postponed rather than avoided. Recovery falls if value does not grow too.', ['no cash', 'growing debt', 'early warning']],
      ['Which vulnerabilities did the IMF see, and what does it recommend?', 'Fragile borrowers, semi-liquid funds, leverage in several layers, infrequent and subjective valuations, and unclear interconnections with banks, insurers and pension funds. It recommends closing data gaps, matching redemption terms to liquidity, independent valuation, stress tests, and coordinated supervision of banks and institutional investors.', ['five areas', 'recommendations']],
    ],
    probs: [
      ['Coverage (3 points)', 'EBITDA 50, debt 300, margin 6%, investment and taxes 17. Both ratios with base rates 1% and 5.5%?', [
        ['1%', T`$$50/21 = 2.38;\ 33/21 = 1.57$$`],
        ['5.5%', T`$$50/34.5 = 1.45;\ 33/34.5 = 0.96$$`]]],
      ['Maximum base rate (2 points)', 'Up to which base rate does cash cover interest?', [
        ['Calculation', T`$$\frac{33}{300} - 6\% = 5.0\%$$`]]],
      ['PIK (2 points)', '300 at 11.5%, all PIK, three years; EBITDA stays at 50. Debt? Multiple?', [
        ['Debt', T`$$300\cdot 1.115^3 = 415.9$$`],
        ['Multiple', T`$$8.3$$`]]],
      ['BDC (3 points)', 'Equity 1.0, debt 1.2. Loans lose 8%. Loss of equity? New D/E?', [
        ['Loss', T`$$2.2\cdot 8\% = 0.176 = 17.6\%$$`],
        ['D/E', T`$$\frac{1.2}{0.824} = 1.46$$`]]],
      ['Net yield (3 points)', 'Yield 11.5%, default 3%, loss 50%, costs 1.8%. Net? Default rate at which net equals liquid loans of 7%?', [
        ['Net', T`$$8.2\%$$`],
        ['Break-even', T`$$\frac{11.5 - 1.8 - 7}{0.5} = 5.4\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund Badger (sold to private investors) promises quarterly redemption up to 5% of assets. Loans: EBITDA multiple 6.5, all variable; PIK share of income rose from 3% to 12%; leverage of the fund 1.1. Reported volatility is 2%, while shares of listed competitors fell by 22%; reported value fell by 1%. Redemption requests: 11% this quarter. The largest bank lending to the fund also finances the sponsor.</p>',
    mcq: [
      ['Case: what does the comparison with listed competitors suggest?', ['The reported value lags behind', 'Badger is of much better quality for certain', 'Volatility of 2% is true', 'The market is always wrong'], 0, 'Similar loans can hardly be worth so differently.'],
      ['Case: with a limit of 5% each redeeming investor receives about:', ['45% of the request', '5% of the request', '100%', '11%'], 0, '5/11; the rest waits, which may encourage further requests.'],
      ['Case: who loses if redemption takes place at excessive values?', ['Remaining investors', 'Redeeming investors', 'The borrowers', 'The supervisor'], 0, 'They bear the difference from true value.'],
      ['Case: the PIK increase from 3 to 12% is:', ['a sign that borrowers lack cash', 'higher cash income', 'lower risk', 'a tax effect'], 0, 'The income is only booked.'],
      ['Which is the most frequent form of private credit fund?', ['Closed-end fund', 'BDC', 'CLO', 'Money market fund'], 0, 'Around 80% of the volume.'],
      ['Compared with banks private credit funds usually have:', ['lower leverage and longer-term money', 'deposit insurance', 'daily withdrawals', 'higher capital charges'], 0, 'This speaks for stability.'],
      ['Variable rates of all borrowers cause:', ['interest rate risk to appear as correlated credit risk', 'elimination of all risk', 'lower defaults with rising rates', 'fixed income for borrowers'], 0, 'Burden rises for all at once.'],
      ['EBITDA coverage of 1.45 can be misleading because:', ['investment and taxes are not deducted', 'EBITDA includes interest', 'it is calculated daily', 'it contains principal only'], 0, 'After deduction in the example only 0.96 remained.'],
      ['Why does a sole lender monitor better than bond investors?', ['It bears the whole benefit of monitoring', 'It is legally obliged', 'It has more borrowers', 'It pays no taxes'], 0, 'With many holders everyone relies on others.'],
      ['Leverage in layers is dangerous because:', ['multipliers are combined and nobody sees the total', 'it is prohibited', 'each layer is above 10', 'it lowers returns'], 0, 'Company, fund, holding and investor may all be indebted.'],
      ['The IMF judged immediate systemic risk in 2024 as:', ['limited, but with the potential to grow', 'greater than in 2008', 'non-existent', 'already occurred'], 0, 'Mainly because of closed funds and modest leverage.'],
      ['Proper comparison for the yield of private credit:', ['liquid loans with the same leverage, after losses and fees', 'government bills', 'share index', 'yield before losses of the same fund'], 0, 'Only then does one see the reward for illiquidity.'],
    ],
    sum: {
      formulas: [['cash coverage', T`$\frac{EBITDA-K}{D(b+m)}$`, ''], ['PIK', T`$D(1+r)^t$`, ''], ['loss in layers', T`$x(1+\lambda_1)(1+\lambda_2)$`, ''], ['net yield', T`$y-PD\cdot LGD-c$`, '']],
      mistakes: [['Low volatility = low risk.', 'Smoothing.'], ['No default = healthy.', 'PIK.'], ['Senior = safe.', 'At 6 × EBITDA?'], ['Banks are out.', 'They lend to the lenders.']],
      terms: [['CLO', 'securitised loans'], ['unitranche', 'senior and junior loan in one'], ['direct lending', 'loan without intermediary'], ['uncalled commitment', 'money promised but not yet called'], ['cov-lite', 'with few covenants']],
      goals: [['Growth, market', '<a href="#pc-gro">Part 1</a>, T1, P5'], ['Borrowers', '<a href="#pc-bor">Part 2</a>, T3, T4, P1, P2, P3'], ['Links, valuation', '<a href="#pc-int">Part 3</a>, T2, P4'], ['Policy', '<a href="#pc-pol">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/hfrisk">Hedge Funds: Risk, Regulation and Organisation</a>. Next: <a href="#/frm2im/privatemarkets">Investing in Private Markets</a>.',
    },
    defs: { I: ['Interest coverage ratio', ''], E: ['Earnings before interest, taxes, depreciation, amortisation', ''], K: ['Investment and taxes', ''], D: ['Debt', ''], b: ['Base rate', ''], m: ['Margin of the loan', ''], r: ['Interest rate; return', ''], t: ['Time in years', ''], x: ['Loss rate of the loan', ''], l: ['Leverage (debt to equity) of a layer', ''], y: ['Yield', ''], P: ['Probability of default', ''], L: ['Loss given default', ''], c: ['Costs', ''] },
    symbols: [['ICR', 'I'], ['EBITDA', 'E'], ['PD', 'P'], ['LGD', 'L'], ['\\lambda_1', 'l'], ['\\lambda_2', 'l'], ['K', 'K'], ['D', 'D'], ['b', 'b'], ['m', 'm'], ['r', 'r'], ['x', 'x'], ['y', 'y'], ['c', 'c']],
    terms: [['redemption', 'Return of fund shares for money.'], ['basis points', 'Hundredths of a per cent.'], ['stress tests', 'Calculations of losses in adverse scenarios.']],
  });
})();
