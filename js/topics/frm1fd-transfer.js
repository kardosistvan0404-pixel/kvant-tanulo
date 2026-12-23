/* FRM Part I · Foundations of Risk Management · Credit Risk Transfer Mechanisms
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizCds(root) {
    const f = frame(root, 'Credit default swap: who pays when?', 'Protection on 10 million for five years; premium paid yearly at the end of the year (accrued part after a default ignored).');
    const s = slider(f.ctr, { label: 'Premium (basis points a year)', min: 20, max: 800, step: 10, value: 150, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Default in year (6 = none)', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery on the bond', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const pr = 10 * s.value / 1e4, D = t.value < 6, Y = [1, 2, 3, 4, 5].map(y => (D && y > t.value ? 0 : D && y === t.value ? 10 * (1 - r.value) - pr : -pr)), tot = Y.reduce((a, b) => a + b, 0), m = Math.max(...Y.map(Math.abs));
      f.plot.innerHTML = table(['Year', 'Premium', 'Compensation', 'Net to the buyer (million)'], Y.map((y, i) => [`${i + 1}`, D && i + 1 > t.value ? 'contract ended' : s2(-pr), D && i + 1 === t.value ? s2(10 * (1 - r.value)) : '0', D && i + 1 > t.value ? '' : s2(y)]), D ? [t.value - 1] : []);
      const pd = pr / (10 * (1 - r.value));
      f.out.innerHTML = `<span>Total for the buyer: <b>${s2(tot)}</b> million</span><span>Annual default probability in the premium: about <b>${p1(pd)}</b></span>`;
      explain(f.calc, [
        ['Premium a year:', T`10\cdot\frac{${s.value}}{10{,}000} = ${F(pr, 2)}`],
        ['Compensation after default:', T`10\cdot(1 - ${F(r.value, 2)}) = ${F(10 * (1 - r.value), 1)}`],
        ['Rule of thumb, premium equals average loss:', T`p\approx\frac{s}{1 - R} = \frac{${P(s.value / 1e4, 2)}}{${F(1 - r.value, 2)}} = ${P(pd, 1)}`],
        ['The buyer needs neither to own the bond nor to inform the borrower. This makes the contract flexible for banks that do not wish to offend a customer, and usable for speculation.', null],
      ]);
    }
    upd();
  }

  function vizWater(root) {
    const f = frame(root, 'Who bears the losses of the pool?', 'Pool of 1,000 million: senior 80%, mezzanine 15%, equity 5% at the start.');
    const L = slider(f.ctr, { label: 'Loss of the pool', min: 0, max: 0.4, step: 0.005, value: 0.08, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Thickness of equity', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Thickness of mezzanine', min: 0.02, max: 0.25, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const A = [0, e.value, e.value + m.value, 1], g = (x, i) => Math.min(1, Math.max(0, (x - A[i]) / (A[i + 1] - A[i]))), X = linspace(0, 0.4, 80), N = ['equity', 'mezzanine', 'senior'], CC = [C2, C4, C1];
      draw(f.plot, { height: 210, x: { domain: [0, 0.4], label: 'Loss of the pool', format: p0 }, y: { domain: [0, 1.04], label: 'Loss of the tranche', format: p0 }, legend: N.map((n, i) => ({ label: n, color: CC[i] })), series: [...CC.map((c, i) => ({ type: 'line', data: X.map(x => [x, g(x, i)]), color: c, width: 3 })), { type: 'vline', value: L.value, color: MUTED }] });
      f.out.innerHTML = N.map((n, i) => `<span>${n[0].toUpperCase() + n.slice(1)}: <b>${p0(g(L.value, i))}</b> (${n0(1000 * g(L.value, i) * (A[i + 1] - A[i]))} million)</span>`).join('');
      explain(f.calc, [
        ['Mezzanine:', T`\frac{\min(\max(${P(L.value, 1)} - ${P(e.value, 0)},\ 0),\ ${P(m.value, 0)})}{${P(m.value, 0)}} = ${P(g(L.value, 1), 0)}`],
        ['The sum of all tranche losses equals the loss of the pool: securitisation does not remove risk, it only distributes it.', null],
      ]);
    }
    upd();
  }

  function vizCorr(root) {
    const f = frame(root, 'The assumption that broke', '100 mortgages, loss given default 50%; 3,000 simulated scenarios. Tranche begins after a pool loss of the given size.');
    const p = slider(f.ctr, { label: 'Default probability', min: 0.02, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.6, step: 0.05, value: 0.1, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Protection below the tranche', min: 0.02, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    function sim(rho) { const R = rng(23), c = normInv(p.value); let h = 0; for (let i = 0; i < 3000; i++) { const M = normal(R), q = normCdf((c - Math.sqrt(rho) * M) / Math.sqrt(1 - rho)), k = 100 * q + Math.sqrt(100 * q * (1 - q)) * normal(R); if (Math.round(k) * 0.005 > a.value) h++; } return h / 3000; }
    function upd() {
      const X = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], Y = X.map(sim), now = sim(r.value);
      draw(f.plot, { height: 200, x: { domain: [0, 0.6], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(...Y, now, 0.02) * 1.12], label: 'Probability of a loss', format: p0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[r.value, now]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Average pool loss: <b>${p1(0.5 * p.value)}</b></span><span>Tranche suffers a loss with probability <b>${p1(now)}</b></span>`;
      explain(f.calc, [
        ['Protection compared with the average loss:', T`\frac{${P(a.value, 0)}}{0.5\cdot ${P(p.value, 0)}} = ${F(a.value / (0.5 * p.value), 1)}\ \text{times}`],
        ['With low correlation the tranche looks almost risk-free, because independent bad luck averages out. If house prices fall everywhere, correlation rises. Then the same tranche has a noticeable probability of loss, although the average loss of the pool has not changed.', null],
      ]);
    }
    upd();
  }

  function vizScreen(root) {
    const f = frame(root, 'Skin in the game', 'A lender can check applicants carefully. This costs money but lowers defaults. Does it pay for the lender?');
    const c = slider(f.ctr, { label: 'Cost of checking (% of the loan)', min: 0.001, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Losses avoided by checking (% of the loan)', min: 0.005, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Share of losses retained', min: 0, max: 1, step: 0.05, value: 0.05, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Part of the quality that investors recognise and pay for', min: 0, max: 1, step: 0.05, value: 0.05, format: p0 }, upd);
    function upd() {
      const own = x => g.value * (x + (1 - x) * v.value) - c.value, X = linspace(0, 1, 30), soc = g.value - c.value;
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Retained share', format: p0 }, y: { domain: [Math.min(0, own(0), soc) * 1.1 - 0.001, Math.max(soc, 0.002) * 1.15], label: 'Gain from checking (% of the loan)', format: p1 }, legend: [{ label: 'for the lender', color: C1 }, { label: 'for all together', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, own(x)]), color: C1, width: 3 }, { type: 'hline', value: soc, color: C4 }, { type: 'points', data: [[k.value, own(k.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Gain for the lender: <b>${h2(own(k.value))}</b></span><span>${own(k.value) > 0 ? 'The lender checks' : soc > 0 ? 'The lender does not check, although it would be worthwhile overall' : 'Checking is not worthwhile for anyone'}</span>`;
      explain(f.calc, [
        ['Share of the benefit that reaches the lender:', T`${P(k.value, 0)} + (1 - ${P(k.value, 0)})\cdot ${P(v.value, 0)} = ${P(k.value + (1 - k.value) * v.value, 1)}`],
        ['Gain:', T`${P(g.value, 2)}\cdot ${P(k.value + (1 - k.value) * v.value, 1)} - ${P(c.value, 1)} = ${P(own(k.value), 2)}`],
        ['Retaining 5% helps, but alone hardly suffices: what counts is whether investors examine the quality and pay for it. Before 2007 many relied on the rating instead.', null],
      ]);
    }
    upd();
  }

  function vizMit(root) {
    const f = frame(root, 'Traditional protection, layer by layer', 'Derivatives and loans with one counterparty.');
    const a = slider(f.ctr, { label: 'Claims (million)', min: 0, max: 200, step: 5, value: 120, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Liabilities to the same party', min: 0, max: 200, step: 5, value: 70, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Collateral (market value)', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Fall in the collateral in a crisis', min: 0, max: 0.8, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const n = Math.max(0, a.value - b.value), cc = c.value * (1 - h.value), z = Math.max(0, n - cc), m = Math.max(a.value, 1);
      f.plot.innerHTML = bars([{ label: 'Without protection', w: 100 * a.value / m, color: C2, text: n0(a.value) }, { label: 'After netting', w: 100 * n / m, color: C4, text: n0(n) }, { label: 'After collateral', w: 100 * z / m, color: C1, text: n0(z) }]);
      f.out.innerHTML = `<span>Remaining exposure: <b>${n1(z)}</b> million (${p0(a.value ? z / a.value : 0)} of the claims)</span>`;
      explain(f.calc, [
        ['Netting:', T`\max(${a.value} - ${b.value},\ 0) = ${n}`],
        ['Collateral after the price fall:', T`${c.value}\cdot(1 - ${F(h.value, 2)}) = ${F(cc, 1)}`],
        ['Without a netting agreement the insolvency administrator would demand the liabilities in full, while our claims would be paid only in part. If the collateral falls precisely when the counterparty gets into difficulty, for example oil from an oil producer, this is wrong-way risk.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Why banks liked to sell loans', 'Loan portfolio of 1,000 million; capital requirement 8%. The bank sells the senior and mezzanine tranches and retains the equity tranche.');
    const s = slider(f.ctr, { label: 'Net margin of the loans', min: 0.005, max: 0.03, step: 0.001, value: 0.014, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Margin passed on to investors', min: 0.001, max: 0.02, step: 0.001, value: 0.006, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Equity tranche retained', min: 0.005, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const A = 1000 * s.value, B = 1000 * (s.value - w.value), ka = 80, kb = 1000 * e.value;
      f.plot.innerHTML = table(['', 'Keep the loans', 'Securitise'], [['Income (million)', n1(A), n1(B)], ['Capital', n0(ka), n0(kb)], ['Return on capital', p1(A / ka), p1(B / kb)], ['Expected loss borne', 'all', 'almost all (first loss)']], [2]);
      f.out.innerHTML = `<span>Capital released: <b>${n0(ka - kb)}</b> million</span>`;
      explain(f.calc, [
        ['Keep:', T`\frac{${F(A, 1)}}{80} = ${P(A / ka, 1)}`],
        ['Securitise, with full capital deduction of the retained tranche:', T`\frac{${F(B, 1)}}{${F(kb, 0)}} = ${P(B / kb, 1)}`],
        ['Return on capital rises although the bank still bears the first losses. Part of the business before 2007 was not risk transfer but avoidance of capital rules.', null],
      ]);
    }
    upd();
  }

  function vizSiv(root) {
    const f = frame(root, 'A vehicle that lives on short-term money', 'A structured investment vehicle holds 20 billion of long-term securities, financed with 12% capital notes and commercial paper.');
    const x = slider(f.ctr, { label: 'Yield of the securities', min: 0.03, max: 0.07, step: 0.0025, value: 0.05, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'Interest on commercial paper', min: 0.02, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Price fall of the securities', min: 0, max: 0.3, step: 0.01, value: 0.04, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Paper that nobody renews', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const D = 17.6, E = 2.4, inc = 20 * x.value - D * y.value, need = D * r.value, sell = Math.min(20, need / (1 - h.value)), loss = sell * h.value, eq = E - 20 * h.value;
      f.plot.innerHTML = bars([{ label: 'Must be repaid', w: 100 * need / 20, color: C2, text: n1(need) }, { label: 'Securities to sell', w: 100 * sell / 20, color: C4, text: n1(sell) }, { label: 'Capital at market prices', w: 100 * Math.max(0, eq) / 20, color: C1, text: n2(eq) }]);
      f.out.innerHTML = `<span>Return on capital in good times: <b>${p1(inc / E)}</b></span><span>Realised loss: <b>${n2(loss)}</b> billion</span><span>${eq < 0 ? '<b>Capital consumed</b>' : 'Capital positive'}</span>`;
      explain(f.calc, [
        ['Return on capital:', T`\frac{20\cdot ${P(x.value, 2)} - 17.6\cdot ${P(y.value, 2)}}{2.4} = ${P(inc / E, 1)}`],
        ['Capital after the price fall:', T`2.4 - 20\cdot ${P(h.value, 0)} = ${F(eq, 2)}`],
        ['In August 2007 nobody renewed the paper, although hardly any security had defaulted. The sponsoring banks took the vehicles back onto their balance sheets: the risk had never really been transferred.', null],
      ]);
    }
    upd();
  }

  const vizInst = root => caseLab(root, 'Which instrument fits?', 'Choose the instrument.', [
    ['Protection against the default of one large customer, without the customer noticing.', 0, 'Part 2', ''],
    ['An investor cannot sign derivatives, but wants credit risk with a higher coupon.', 1, 'Part 2', 'Credit-linked note, a bond with a built-in CDS. The issuer receives the cash beforehand.'],
    ['Transfer the entire economic result of a bond, price changes and interest included.', 2, 'Part 2', 'Total return swap.'],
    ['Turn 5,000 car loans into tradable securities.', 3, 'Part 3', ''],
    ['Hedge fund wants to profit from a rise in the credit spread of a company.', 0, 'Part 2', ''],
    ['Finance a bond position without buying it, for a variable rate plus margin.', 2, 'Part 2', ''],
  ], ['Credit default swap', 'Credit-linked note', 'Total return swap', 'Securitisation']);

  KT.chapter({
    id: 'frm1fd/transfer', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 4',
    title: 'Credit Risk Transfer Mechanisms',
    lead: 'For centuries a bank had to live with a loan until it was repaid. Then it learned to separate the loan from its risk and to sell the latter. That made the system more flexible, and later more fragile. How can credit risk be passed on, and which part of the crisis was due to the instrument, which to its users?',
    tex: T`\htmlClass{c-beta}{s}\approx p\cdot(1 - \htmlClass{c-prem}{R})`,
    legend: [['c-beta', 'price of credit protection'], ['c-prem', 'what is recovered after default']],
    story: [
      ['tr-old', '<rect x="14" y="22" width="40" height="34" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 22 V14 A12 12 0 0 1 46 14 V22" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="34" cy="38" r="5" fill="var(--hero-accent)"/><path d="M72 20 H106 M72 34 H98 M72 48 H88" stroke="currentColor" stroke-width="5"/>', 'Traditional protection', 'Netting, collateral, guarantee'],
      ['tr-der', '<circle cx="26" cy="32" r="16" fill="currentColor"/><circle cx="94" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 24 H74 M74 40 H44" stroke="var(--hero-accent)" stroke-width="4"/>', 'Credit derivatives', 'Risk without the loan'],
      ['tr-sec', '<rect x="10" y="10" width="34" height="44" rx="4" fill="currentColor" opacity=".5"/><path d="M50 32 H66" stroke="currentColor" stroke-width="4"/><rect x="72" y="8" width="38" height="24" fill="currentColor"/><rect x="72" y="34" width="38" height="12" fill="currentColor" opacity=".6"/><rect x="72" y="48" width="38" height="8" fill="var(--hero-accent)"/>', 'Securitisation', 'One pool, several tranches'],
      ['tr-cri', '<path d="M10 14 L40 24 L58 18 L78 46 L110 52" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="58" cy="18" r="7" fill="var(--hero-accent)"/>', 'In the crisis', 'Tool or user?'],
    ],
    secs: [
      ['tr-theory', '0. Theory', 'Selling the risk, keeping the customer', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Credit risk</b><p>The borrower does not pay, or its creditworthiness falls.</p></div>
<div><b>Credit spread</b><p>Extra yield compared with a government bond.</p></div>
<div><b>Credit derivative</b><p>Contract whose payment depends on a credit event.</p></div>
<div><b>Securitisation</b><p>Turning a pool of loans into securities.</p></div>
<div><b>Special purpose vehicle (SPV)</b><p>Company whose only task is to buy the pool and issue the securities.</p></div>
<div><b>Tranche</b><p>Slice of a securitisation with a certain rank.</p></div>
<div><b>Originator</b><p>The institution that granted the loans.</p></div>
<div><b>Bankruptcy remote</b><p>The insolvency of the originator does not affect the pool.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first modern securitisation came in 1970 from the American state agency Ginnie Mae, founded in 1968. The credit default swap was developed around 1994 at J.P. Morgan: the bank wished to extend a multi-billion credit line to Exxon, but did not want to tie up capital for it, and paid the European Bank for Reconstruction and Development to bear the risk. Thirteen years later the outstanding nominal amount of these contracts was around 60 trillion US dollars; today it is less than a fifth of that. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: loan and risk are separable</h3>
<p>A loan contains four things: money (funding), interest rate risk, credit risk and a customer relationship. Traditional sale passes on all four. Credit derivatives transfer <b>only</b> credit risk: the bank keeps the customer and even the loan. Securitisation transfers money and risk, but retains the customer contact through loan servicing.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The protection seller is able to pay.</b> Protection from somebody who fails in the same crisis is worthless: AIG needed state support in 2008.</p>
<p><b>2. The risk really leaves the bank.</b> Guarantees, liquidity lines or fear for one’s reputation may bring it back.</p>
<p><b>3. The loans are not all hit at once.</b> The rating of senior tranches rests on this.</p>
<p><b>4. Whoever grants the loan still has an interest in its quality.</b> If not, the pool becomes worse than the past suggests.</p>
</div>`],
      ['tr-old', '1. Traditional protection', 'Netting, collateral, guarantee', T`
<table class="t"><thead><tr><th>Means</th><th>How it works</th><th>Weakness</th></tr></thead><tbody>
<tr><td><b>Guarantee or credit insurance</b></td><td>a third party pays in the event of default</td><td>risk now lies with the guarantor; monoline insurers lost their AAA in 2008</td></tr>
<tr><td><b>Netting</b></td><td>claims and liabilities are offset; only the balance is owed</td><td>must be legally enforceable in each country</td></tr>
<tr><td><b>Marking to market, margin</b></td><td>change in value is settled regularly</td><td>requires liquidity</td></tr>
<tr><td><b>Collateral</b></td><td>security may be sold</td><td>its value may fall at the same time</td></tr>
<tr><td><b>Termination, put clause</b></td><td>contract ends after a downgrade</td><td>puts additional pressure on the weakened party</td></tr>
<tr><td><b>Transfer (assignment)</b></td><td>contract passes to another party</td><td>often needs consent</td></tr>
<tr><td><b>Syndication, sale</b></td><td>loan is divided among several banks</td><td>customer relationship is affected</td></tr>
</tbody></table>
<viz vizMit>`],
      ['tr-der', '2. Credit derivatives', 'Risk without the loan', T`
<deal td>
<viz vizCds>
<table class="t"><thead><tr><th>Instrument</th><th>What is transferred?</th><th>Paid in advance?</th></tr></thead><tbody>
<tr><td><b>Credit default swap</b></td><td>loss at default</td><td>no: buyer bears the counterparty risk of the seller</td></tr>
<tr><td><b>First-to-default swap</b></td><td>first default in a basket</td><td>no</td></tr>
<tr><td><b>Total return swap</b></td><td>everything: interest, price change, default</td><td>no</td></tr>
<tr><td><b>Credit-linked note</b></td><td>loss at default</td><td>yes: the investor pays the nominal amount at the start</td></tr>
<tr><td><b>Collateralised loan or debt obligation</b></td><td>a pool, sorted by rank</td><td>yes</td></tr>
</tbody></table>
<viz vizInst>
<p>Advantages: price discovery for credit risk, also where bonds are hardly traded; diversification without selling customers; capital released. Pricing and settlement in detail: <a href="#/cfa2fi/cds">Credit Default Swaps</a>.</p>`],
      ['tr-sec', '3. Securitisation', 'One pool, several tranches', T`
<deal ts>
<ol>
<li>The originator sells the loans to the SPV (<b>true sale</b>); after this they do not belong to its insolvency estate.</li>
<li>The SPV issues tranches; the proceeds go to the originator.</li>
<li>Incoming payments are distributed from top to bottom, losses from bottom to top.</li>
<li>Credit enhancement: subordination, overcollateralisation, reserve account, guarantee.</li>
</ol>
<viz vizWater>
<viz vizCap>
<h3>Two business models</h3>
<table class="t"><thead><tr><th></th><th>Originate and hold</th><th>Originate to distribute</th></tr></thead><tbody>
<tr><td>Income</td><td>interest over years</td><td>fees at the start</td></tr>
<tr><td>Risk</td><td>stays with the bank</td><td>passes to investors</td></tr>
<tr><td>Incentive to check</td><td>strong</td><td>weak, unless there is retention</td></tr>
<tr><td>Capital</td><td>tied up for a long time</td><td>can be used again quickly</td></tr>
</tbody></table>
<viz vizScreen>
<p>Not only banks do this: the finance companies of car makers, leasing firms and telephone companies also turn receivables into securities. Further details: <a href="#/cfa1fi/abs">Asset-Backed Securities</a>, <a href="#/caia1sp/cdo">CDO Structuring</a>.</p>`],
      ['tr-cri', '4. In the crisis', 'Tool or user?', T`
<viz vizCorr>
<viz vizSiv>
<h3>What failed and what survived?</h3>
<table class="t"><thead><tr><th>Fared badly</th><th>Fared well</th></tr></thead><tbody>
<tr><td>CDOs of subprime tranches, CDO-squared: securities of securities, nobody knew the loans</td><td>CDS: contracts were settled in an orderly fashion even after Lehman</td></tr>
<tr><td>structured investment vehicles, asset-backed commercial paper</td><td>collateralised loan obligations: few defaults in senior tranches</td></tr>
<tr><td>unsecured CDS sales by a single insurer</td><td>simple securities backed by car loans and credit cards</td></tr>
</tbody></table>
<p>The pattern: <b>transparent, simple and with incentives intact</b> survived. The causes of failure lay in bad loans, wrong assumptions about correlation, maturity mismatch and blind reliance on ratings.</p>
<h3>What has changed?</h3>
<ul>
<li>standardised CDS with fixed coupons and auctions, index contracts cleared centrally;</li>
<li>originators must retain at least 5% of the credit risk and may not hedge it (US and EU, with exceptions);</li>
<li>higher capital requirements for securitisations and for re-securitisations in particular;</li>
<li>disclosure of data on individual loans; a label for simple, transparent and standardised transactions in Europe.</li>
</ul>`],
      ['tr-prac', 'In practice', 'A bank has too much exposure to one industry', T`
<ol class="steps">
<li><b>Diagnosis</b><span class="who">credit portfolio management</span><p>Shipping loans use 140% of the industry limit.</p></li>
<li><b>Goal</b><span class="who">risk committee</span><p>Reduce risk, capital or refinancing? The instrument depends on the answer.</p></li>
<li><b>Individual names</b><span class="who">trading</span><p>For large borrowers with a CDS market: buy protection. Does the contract cover the same loan and the same maturity?</p></li>
<li><b>The rest</b><span class="who">structuring</span><p>200 smaller loans: synthetic securitisation of the first-loss tranche with a pension fund.</p></li>
<li><b>Counterparty</b><span class="who">risk</span><p>Will the protection seller still be able to pay if shipping collapses? Demand collateral.</p></li>
<li><b>Lawyers</b><span class="who">legal</span><p>Definition of the credit event; is a restructuring included? Is risk transfer recognised by supervisors?</p></li>
<li><b>Price comparison</b><span class="who">finance</span><p>Cost of protection against capital released multiplied by the cost of equity.</p></li>
<li><b>Follow-up</b><span class="who">audit</span><p>Has risk really left the bank? What would we do voluntarily for the investors if it went wrong?</p></li>
</ol>`],
    ],
    deals: {
      td: { w: 740, h: 170, aria: 'Credit default swap', nodes: { R: { x: 95, y: 70, label: 'Borrower', sub: 'reference entity', kind: 'mkt', w: 130 }, B: { x: 370, y: 70, label: 'Bank', sub: 'protection buyer', kind: 'me', w: 140 }, S: { x: 645, y: 70, label: 'Investor', sub: 'protection seller', kind: 'bank', w: 140 } }, edges: [{ from: 'R', to: 'B', label: 'interest', color: 'muted', dash: true }, { from: 'B', to: 'S', label: 'premium', color: 'c2', lane: 1 }, { from: 'S', to: 'B', label: 'loss, if default', color: 'c1', lane: 1 }], caption: 'The borrower does not take part in the contract and need not know about it.' },
      ts: { w: 740, h: 170, aria: 'Securitisation', nodes: { L: { x: 85, y: 70, label: 'Borrowers', sub: 'thousands', kind: 'mkt', w: 110 }, O: { x: 275, y: 70, label: 'Originator', sub: 'services loans', kind: 'me', w: 120 }, V: { x: 465, y: 70, label: 'SPV', sub: 'owns the pool', kind: 'bank', w: 110 }, I: { x: 655, y: 70, label: 'Investors', sub: 'tranches', kind: 'mkt', w: 110 } }, edges: [{ from: 'L', to: 'O', label: 'pay', color: 'c1' }, { from: 'O', to: 'V', label: 'loans', color: 'c1', lane: 1 }, { from: 'V', to: 'O', label: 'price', color: 'c2', lane: 1 }, { from: 'V', to: 'I', label: 'interest', color: 'c1', lane: 1 }, { from: 'I', to: 'V', label: 'money', color: 'c2', lane: 1 }], caption: 'The SPV stands between originator and investors, so that an insolvency on one side does not reach the other.' },
    },
    viz: { vizMit, vizCds, vizInst, vizWater, vizCap, vizScreen, vizCorr, vizSiv },
    qa: [
      ['How does a credit default swap differ from selling the loan?', 'With a sale, money, interest, risk and usually the relationship pass to the buyer, and the customer often has to consent. A CDS transfers only the loss at default for a periodic premium. The bank keeps the loan, its funding and the customer, who need not be informed. In exchange the bank bears counterparty risk towards the protection seller.', ['only credit risk', 'customer relationship remains', 'new counterparty risk']],
      ['Describe the steps of a securitisation and the role of the SPV.', 'The originator pools similar loans and sells them to a special purpose vehicle by true sale. The vehicle issues tranches of different rank and pays for the pool with the proceeds. Borrowers’ payments go to the tranches from senior to junior, losses in reverse. The SPV separates the pool from the originator legally, so that investors judge only the loans and not the originator’s creditworthiness.', ['pool, true sale', 'tranches and waterfall', 'bankruptcy remoteness']],
      ['Why does the originate-to-distribute model weaken incentives, and what helps against it?', 'If fees are earned at the start and losses are borne by others, careful checking costs the lender money and benefits only the investors. Volume then counts more than quality. Remedies are mandatory retention of a share of the risk that cannot be hedged, disclosure of loan data, liability for false statements and investors who do their own analysis.', ['fees versus losses', 'retention', 'transparency']],
      ['What part did credit derivatives play in the crisis?', 'They made it possible to build up large, concentrated and opaque positions, above all sales of protection by a single insurer without sufficient collateral, and synthetic CDOs multiplied the bets on subprime mortgages. The CDS mechanism itself worked: contracts were settled even after Lehman. The deeper causes were poor loans, wrong correlation assumptions, short-term funding and reliance on ratings. Since then clearing, collateral and standardisation have increased.', ['concentration', 'mechanism worked', 'reforms']],
      ['Why was risk often not really transferred in structured investment vehicles?', 'The vehicles financed long-term securities with short-term paper. Sponsoring banks gave liquidity lines or felt obliged to help for the sake of their reputation. When the paper was no longer renewed in 2007, the banks took over the assets or provided money. On paper the risk had left; in economic terms it had stayed, without capital being held for it.', ['maturity mismatch', 'liquidity lines, reputation', 'no capital']],
    ],
    probs: [
      ['Default swap (3 points)', 'Protection on 10 million at 150 basis points. The borrower defaults in the third year; recovery 40%. Total cash flow of the buyer? Approximate default probability in the premium?', [
        ['Premiums', T`$$3\cdot 0.15 = 0.45$$`],
        ['Compensation', T`$$10\cdot 0.6 = 6.0\ \Rightarrow\ \text{total } +5.55\ \text{million}$$`],
        ['Probability', T`$$1.5\%/0.6 = 2.5\%\ \text{a year}$$`]]],
      ['Waterfall (3 points)', 'Pool 1,000 million: equity 5%, mezzanine 15%, senior 80%. Loss of the pool 8%. Loss of each tranche?', [
        ['Equity', T`$$50\ \text{of}\ 50 = 100\%$$`],
        ['Mezzanine', T`$$80 - 50 = 30\ \text{of}\ 150 = 20\%$$`],
        ['Senior', T`$$0$$`]]],
      ['Netting and collateral (2 points)', 'Claims 120, liabilities 70, collateral 30, which falls by 20% in a crisis. Exposure after protection?', [
        ['Net', T`$$50$$`],
        ['After collateral', T`$$50 - 24 = 26$$`]]],
      ['Skin in the game (3 points)', 'Checking costs 0.5% of the loan and avoids losses of 3%. The lender retains 5% and investors do not recognise quality. Does the lender check? What retention would be necessary?', [
        ['Gain', T`$$3\%\cdot 5\% - 0.5\% = -0.35\%:\ \text{no}$$`],
        ['Necessary', T`$$k \gt 0.5/3 = 16.7\%$$`]]],
      ['Capital (3 points)', 'Loans of 1,000 million with a net margin of 1.4% and 8% capital. After securitisation 0.6% margin is passed on, and a 2% equity tranche is retained with full capital backing. Return on capital before and after? What is the catch?', [
        ['Before', T`$$14/80 = 17.5\%$$`],
        ['After', T`$$8/20 = 40\%$$`],
        ['Catch', 'The bank still bears the first losses, that is, usually the entire expected loss, with a quarter of the capital.']]],
    ],
    mcq: [
      ['Which instrument is NOT suitable for transferring credit risk?', ['government bond futures', 'credit default swap', 'credit-linked note', 'loan securitisation'], 0, 'They transfer interest rate risk.'],
      ['The securities in a securitisation are issued by:', ['the special purpose vehicle', 'the originator', 'the rating agency', 'the borrowers'], 0, 'The originator sells the loans to it. It is legally independent, so that the originator’s bankruptcy does not affect investors.'],
      ['In a CDS the protection buyer bears:', ['counterparty risk of the protection seller', 'the entire credit risk of the reference entity', 'the prepayment risk of the pool', 'the interest rate risk of the seller'], 0, 'The risk of the reference entity is passed on, but only as long as the seller can pay. AIG showed that this is not a matter of course.'],
      ['A pool loss of 12% with 4% equity and 10% mezzanine means for the mezzanine tranche:', ['a loss of 80%', 'a loss of 12%', 'a total loss', 'no loss'], 0, '(12 − 4)/10.'],
      ['A rise in correlation, with unchanged average loss, harms:', ['the senior tranche', 'the equity tranche', 'all tranches equally', 'no tranche'], 0, 'For equity extreme scenarios in both directions are rather favourable.'],
      ['The originate-to-distribute model reduces:', ['the incentive to check borrowers', 'the availability of credit', 'the speed of capital turnover', 'fee income'], 0, 'Whoever sells a loan next month hardly feels its later default. The other three were increased by the model.'],
      ['Risk retention rules typically require securitisers to keep:', ['at least 5% of the credit risk', '50% of each tranche', 'only the senior tranche', 'nothing if the rating is AAA'], 0, 'With “skin in the game” the securitiser loses together with investors if the loans are bad.'],
      ['A total return swap transfers:', ['price changes, income and default risk', 'only the loss at default', 'only interest rate risk', 'only the first default in a basket'], 0, 'All economic effects of ownership pass on. A CDS concerns only the loss on default.'],
      ['Collateral of an oil producer in the form of oil is an example of:', ['wrong-way risk', 'netting', 'credit enhancement without weaknesses', 'settlement risk'], 0, 'If the oil price falls, both the customer’s solvency and the collateral deteriorate at the same moment.'],
      ['Why did structured investment vehicles collapse in 2007?', ['Short-term paper was no longer renewed.', 'All their securities had defaulted.', 'They had no assets.', 'They were too expensive for investors in good times.'], 0, 'Their securities paid mostly still, but nobody lent for a few weeks any more. This is liquidity, not default.'],
      ['A CDS premium of 240 basis points and a recovery of 40% suggest an annual default probability of about:', ['4%', '2.4%', '1.4%', '6%'], 0, '2.4%/0.6.'],
      ['Which product fared comparatively well in the crisis?', ['senior tranches of collateralised loan obligations', 'CDO-squared', 'CDOs of subprime mezzanine tranches', 'asset-backed commercial paper of structured vehicles'], 0, 'They consisted of loans to many different companies. The others were based on mortgages or on the renewal of short-term paper.'],
    ],
    sum: {
      formulas: [['CDS premium', T`$s\approx p(1 - R)$`, 'premium = average loss'], ['compensation', T`$N(1 - R)$`, 'after a credit event'], ['tranche loss', T`$\dfrac{\min(\max(L - A,0),\,D - A)}{D - A}$`, 'attachment A, detachment D'], ['net exposure', T`$\max(\text{claims} - \text{liabilities}, 0) - C$`, 'with netting and collateral']],
      mistakes: [['Securitisation makes risk disappear.', 'It distributes it.'], ['Protection is always protection.', 'Only if the seller can pay.'], ['CDS caused the crisis.', 'Bad loans, funding and assumptions did.'], ['AAA is AAA.', 'Senior tranches react strongly to correlation.']],
      terms: [['reference entity', 'debtor to whom a CDS refers'], ['true sale', 'legally effective sale to the SPV'], ['credit enhancement', 'protection for higher tranches'], ['originate to distribute', 'grant loans in order to sell them'], ['CDO-squared', 'CDO made of CDO tranches'], ['wrong-way risk', 'exposure and default risk rise together'], ['risk retention', 'skin in the game']],
      goals: [['Types of credit derivatives', '<a href="#tr-der">Part 2</a>, T1, P1'], ['Traditional risk mitigation', '<a href="#tr-old">Part 1</a>, P3'], ['Role of credit derivatives in the crisis, changes', '<a href="#tr-cri">Part 4</a>, T4'], ['Securitisation, SPV, business models', '<a href="#tr-sec">Part 3</a>, T2, T3, T5, P2, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/governance">The Governance of Risk Management</a>. Next: <a href="#/frm1fd/mpt">Modern Portfolio Theory and the CAPM</a>.',
    },
    defs: { s: ['CDS premium', 'per year, as a share of the nominal amount'], p: ['Probability of default per year', ''], R: ['Recovery rate', ''], N: ['Nominal amount', ''], L: ['Loss of the pool', 'as a share'], A: ['Attachment point', 'pool loss at which the tranche begins to suffer'], D: ['Detachment point', 'pool loss at which the tranche is lost entirely'], C: ['Collateral', ''], k: ['Retained share', ''] },
    symbols: [['s', 's'], ['p', 'p'], ['R', 'R'], ['N', 'N'], ['L', 'L'], ['A', 'A'], ['D', 'D'], ['C', 'C'], ['k', 'k']],
    terms: [['subordination', 'Lower-ranking tranches absorb losses first.'], ['overcollateralisation', 'The pool is larger than the securities issued.'], ['monoline insurers', 'Insurers whose only business is guaranteeing bonds.'], ['commercial paper', 'Unsecured short-term debt securities, usually up to nine months.'], ['subprime', 'Borrowers with weak creditworthiness.']],
  });
})();
