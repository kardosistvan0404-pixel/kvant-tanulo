/* CAIA Level I · Private Debt · Private Credit and Distressed Debt
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizDur(root) {
    const f = frame(root, 'Fixed or floating coupon when rates rise', 'Approximate price change = −duration · change in yield. A floating-rate note behaves as if it matured at the next reset.');
    const D = slider(f.ctr, { label: 'Duration of the fixed-rate bond', min: 1, max: 12, step: 0.5, value: 5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Months until the next reset', min: 0, max: 12, step: 1, value: 3, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Change in rates', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: h2 }, upd);
    const i = slider(f.ctr, { label: 'Yield level (for modified duration)', min: 0.01, max: 0.14, step: 0.01, value: 0.06, format: p0 }, upd);
    function upd() {
      const a = -D.value * y.value, b = -s.value / 12 * y.value, X = linspace(-0.03, 0.03, 10), top = D.value * 0.03 * 1.1;
      draw(f.plot, { height: 200, x: { domain: [-0.03, 0.03], label: 'Change in rates', format: h1 }, y: { domain: [-top, top], label: 'Price change', format: h0 }, legend: [{ label: 'fixed', color: C2 }, { label: 'floating', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, -D.value * x]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, -s.value / 12 * x]), color: C1, width: 3 }, { type: 'points', data: [[y.value, a]], color: C2, r: 6 }, { type: 'points', data: [[y.value, b]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Fixed: <b>${h2(a)}</b></span><span>Floating: <b>${h2(b)}</b></span>`;
      explain(f.calc, [
        ['Fixed-rate bond:', T`-${F(D.value, 1)}\cdot ${y.value < 0 ? `(${P(y.value, 2)})` : P(y.value, 2)} = ${P(a, 2)}`],
        ['Floating-rate note:', T`-\tfrac{${s.value}}{12}\cdot ${y.value < 0 ? `(${P(y.value, 2)})` : P(y.value, 2)} = ${P(b, 2)}`],
        ['Modified duration with yearly and with semi-annual compounding:', T`\frac{${F(D.value, 1)}}{1 + ${F(i.value, 2)}} = ${F(D.value / (1 + i.value), 2)},\qquad \frac{${F(D.value, 1)}}{1 + ${F(i.value, 2)}/2} = ${F(D.value / (1 + i.value / 2), 2)}`],
        ['The floating rate protects from interest rate risk, not from credit risk: rising rates may even make it hard for the borrower to pay.', null],
      ]);
    }
    upd();
  }

  const NM = ['Senior secured loan', 'Unsecured bond', 'Mezzanine', 'Equity'], AM = [200, 150, 100, 150];
  function vizRec(root) {
    const f = frame(root, 'Who gets how much? The fulcrum security', 'Capital structure: 200 senior, 150 bonds, 100 mezzanine, 150 equity (million). Absolute priority.');
    const V = slider(f.ctr, { label: 'Value of the reorganised company', min: 0, max: 600, step: 10, value: 270, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Costs of the proceedings', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      let x = V.value * (1 - c.value); const net = x, g = AM.map((a, i) => { const y = i === 3 ? x : Math.min(a, x); x -= y; return y; }), ful = g.findIndex((y, i) => i < 3 && y < AM[i] - 1e-9);
      f.plot.innerHTML = bars(g.map((y, i) => ({ label: NM[i], off: 0, w: i === 3 ? Math.min(100, y / 1.5) : 100 * y / AM[i], color: i === ful ? C4 : [C1, C3, C5, MUTED][i], text: i === 3 ? n0(y) + ' m' : p0(y / AM[i]) })));
      f.out.innerHTML = `<span>Distributable: <b>${n0(net)} million</b></span><span>Fulcrum security: <b>${ful < 0 ? 'none (all debt is paid)' : NM[ful].toLowerCase()}</b></span>`;
      explain(f.calc, [
        ['After costs:', T`${V.value}\cdot ${F(1 - c.value, 2)} = ${F(net, 0)}`],
        ['Senior:', T`\min(200;\ ${F(net, 0)}) = ${F(g[0], 0)}`],
        ['Bonds:', T`\min(150;\ ${F(Math.max(0, net - 200), 0)}) = ${F(g[1], 0)}`],
        ['Mezzanine:', T`\min(100;\ ${F(Math.max(0, net - 350), 0)}) = ${F(g[2], 0)}`],
        ['The fulcrum security is the most senior one that is not paid in full. Its holders receive the shares of the new company: whoever wants control buys this.', null],
      ]);
    }
    upd();
  }

  function vizVote(root) {
    const f = frame(root, 'Vote on the reorganisation plan', 'One class of 120 million of claims with 60 creditors. Needed: at least two thirds of the amount and more than half of the number of those voting.');
    const a = slider(f.ctr, { label: 'Your holding (million)', min: 0, max: 80, step: 1, value: 42, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Others voting for the plan', min: 0, max: 1, step: 0.05, value: 0.9, format: p0 }, upd);
    function upd() {
      const yes = (120 - a.value) * v.value / 120, num = 59 * v.value / 60, ok = yes >= 2 / 3 - 1e-9 && num > 0.5, bl = a.value / 120 > 1 / 3;
      f.plot.innerHTML = bars([['Amount in favour', yes, yes >= 2 / 3 ? C3 : C2], ['Number in favour', num, num > 0.5 ? C3 : C2], ['Your share', a.value / 120, C4]].map(([x, y, cc]) => ({ label: x, off: 0, w: 100 * y, color: cc, text: p0(y) })));
      f.out.innerHTML = `<span>If you vote against it: <b>${ok ? 'the plan passes' : 'the plan fails'}</b></span><span>Blocking position: <b>${bl ? 'yes' : 'no'}</b></span>`;
      explain(f.calc, [
        ['Amount in favour:', T`\frac{(120 - ${a.value})\cdot ${F(v.value, 2)}}{120} = ${P(yes, 1)}\quad (\text{needed: } 66.7\%)`],
        ['Your share:', T`\frac{${a.value}}{120} = ${P(a.value / 120, 1)}`],
        ['Above one third you can block the plan even if everyone else accepts it. The court may still approve it by a “cramdown”, if it is fair to the class that refused.', null],
      ]);
    }
    upd();
  }

  function vizLoss(root) {
    const f = frame(root, 'Yield is not return: credit losses', 'Loan portfolio with a base rate of 3%.');
    const s = slider(f.ctr, { label: 'Credit spread', min: 0.01, max: 0.12, step: 0.0025, value: 0.055, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Yearly default rate', min: 0, max: 0.15, step: 0.005, value: 0.04, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 1, step: 0.05, value: 0.65, format: p0 }, upd);
    function upd() {
      const L = d.value * (1 - r.value), y = 0.03 + s.value - L, be = r.value < 1 ? s.value / (1 - r.value) : 1, X = linspace(0, 0.15, 30);
      draw(f.plot, { height: 200, x: { domain: [0, 0.15], label: 'Yearly default rate', format: p0 }, y: { domain: [Math.min(0, 0.03 + s.value - 0.15 * (1 - r.value)) - 0.01, 0.03 + s.value + 0.015], label: 'Expected return', format: h0 }, series: [{ type: 'hline', value: 0.03, color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, 0.03 + s.value - x * (1 - r.value)]), color: C1, width: 3 }, { type: 'points', data: [[d.value, y]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Loan loss rate: <b>${p2(L)}</b></span><span>Expected return: <b>${p2(y)}</b></span><span>Spread used up at a default rate of <b>${be > 1 ? 'more than 100%' : p1(be)}</b></span>`;
      explain(f.calc, [
        ['Loan loss rate:', T`${P(d.value, 1)}\cdot(1 - ${F(r.value, 2)}) = ${P(L, 2)}`],
        ['Expected return:', T`3\% + ${P(s.value, 2)} - ${P(L, 2)} = ${P(y, 2)}`],
        ['The dashed line is the riskless return. The default rate is cyclical: 1–2% for years, then around 10% in a crisis, and recovery is lower then as well.', null],
      ]);
    }
    upd();
  }

  function vizWacc(root) {
    const f = frame(root, 'Mezzanine lowers the average cost of capital', 'Total capital 100. Senior loan 60% at 7%. The rest is shared between mezzanine and equity.');
    const m = slider(f.ctr, { label: 'Mezzanine share', min: 0, max: 0.35, step: 0.05, value: 0.2, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Cost of mezzanine', min: 0.09, max: 0.2, step: 0.005, value: 0.14, format: p1 }, upd);
    const e0 = slider(f.ctr, { label: 'Cost of equity without mezzanine', min: 0.15, max: 0.35, step: 0.01, value: 0.26, format: p0 }, upd);
    const de = slider(f.ctr, { label: 'Increase in cost of equity per 10% mezzanine', min: 0, max: 0.1, step: 0.005, value: 0.015, format: p1 }, upd);
    function upd() {
      const w = x => 0.6 * 0.07 + x * k.value + (0.4 - x) * (e0.value + de.value * x * 10), a = w(0), b = w(m.value), E = e0.value + de.value * m.value * 10;
      const X = linspace(0, 0.35, 35), ys = X.map(w);
      draw(f.plot, { height: 200, x: { domain: [0, 0.35], label: 'Mezzanine share', format: p0 }, y: { domain: [Math.min(...ys) - 0.01, Math.max(...ys) + 0.01], label: 'Average cost of capital', format: p1 }, series: [{ type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'points', data: [[m.value, b]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Without: <b>${p1(a)}</b></span><span>With: <b>${p1(b)}</b></span>`;
      explain(f.calc, [
        ['Without mezzanine:', T`0.6\cdot 7\% + 0.4\cdot ${P(e0.value, 0)} = ${P(a, 2)}`],
        ['Cost of the remaining equity:', T`${P(e0.value, 0)} + ${P(E - e0.value, 1)} = ${P(E, 1)}`],
        ['With mezzanine:', T`0.6\cdot 7\% + ${F(m.value, 2)}\cdot ${P(k.value, 1)} + ${F(0.4 - m.value, 2)}\cdot ${P(E, 1)} = ${P(b, 2)}`],
        ['In a perfect market the cost of equity would rise by exactly as much as the saving (Modigliani and Miller): raise the last slider. The advantage comes from tax, and from filling a financing gap.', null],
      ]);
    }
    upd();
  }

  function vizKick(root) {
    const f = frame(root, 'Equity kicker: debt that also gains from growth', 'Mezzanine of 20 million for five years, 12% cash coupon, plus warrants for a share of the equity.');
    const w = slider(f.ctr, { label: 'Warrants (share of equity)', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const E = slider(f.ctr, { label: 'Equity value in year 5 (million)', min: 0, max: 300, step: 10, value: 120, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Coupon', min: 0.06, max: 0.18, step: 0.01, value: 0.12, format: p0 }, upd);
    const irr = X => { let a = -0.5, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; let v = -20; for (let t = 1; t <= 5; t++) v += 20 * c.value / (1 + m) ** t; v += (20 + w.value * X) / (1 + m) ** 5; if (v > 0) a = m; else b = m; } return (a + b) / 2; };
    function upd() {
      const y = irr(E.value), K = w.value * E.value, X = linspace(0, 300, 30).map(x => [x, irr(x)]);
      draw(f.plot, { height: 200, x: { domain: [0, 300], label: 'Equity value in year 5 (million)', format: n0 }, y: { domain: [0.04, 0.36], label: 'Yearly return', format: p0 }, series: [{ type: 'hline', value: c.value, color: MUTED, dash: true }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[E.value, y]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Value of the kicker: <b>${n1(K)} million</b></span><span>Return: <b>${p1(y)}</b></span><span>of which coupon: ${p1(c.value)}</span>`;
      explain(f.calc, [
        ['Coupon yearly:', T`20\cdot ${P(c.value, 0)} = ${F(20 * c.value, 2)}`],
        ['Year 5 (exercise price nearly zero):', T`20 + ${F(w.value, 2)}\cdot ${E.value} = ${F(20 + K, 1)}`],
        ['Internal rate of return:', T`20 = \sum_{t=1}^{5}\frac{${F(20 * c.value, 2)}}{(1+y)^t} + \frac{${F(20 + K, 1)}}{(1+y)^5}\ \Rightarrow\ y = ${P(y, 1)}`],
        ['Because of the regular coupon there is hardly any J-curve.', null],
      ]);
    }
    upd();
  }

  function vizDis(root) {
    const f = frame(root, 'Buying distressed debt', 'Purchase of bonds with a face value of 100, before the reorganisation.');
    const p = slider(f.ctr, { label: 'Purchase price', min: 10, max: 80, step: 1, value: 35, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery (cash + new shares)', min: 0, max: 100, step: 1, value: 55, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Later change of the new shares', min: -0.5, max: 1.5, step: 0.05, value: 0.2, format: h0 }, upd);
    const t = slider(f.ctr, { label: 'Years until the sale', min: 0.5, max: 6, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      const e = 0.7 * r.value, W = r.value - e + e * (1 + g.value), y = (W / p.value) ** (1 / t.value) - 1, X = linspace(0.5, 6, 45), Y = X.map(x => (W / p.value) ** (1 / x) - 1), c = v => Math.max(-1, Math.min(3, v));
      draw(f.plot, { height: 200, x: { domain: [0.5, 6], label: 'Years until the sale', format: n0 }, y: { domain: [Math.min(0, ...Y.map(c)) - 0.05, Math.max(0.1, ...Y.map(c)) + 0.05], label: 'Yearly return', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map((x, i) => [x, c(Y[i])]), color: C1, width: 3 }, { type: 'points', data: [[t.value, c(y)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Received: <b>${n1(W)}</b> for ${n0(p.value)}</span><span>Yearly return: <b>${h1(y)}</b></span>`;
      explain(f.calc, [
        ['30% of the recovery is cash, 70% new shares:', T`${F(r.value - e, 1)} + ${F(e, 1)}\cdot ${F(1 + g.value, 2)} = ${F(W, 1)}`],
        ['Yearly return:', T`\left(\frac{${F(W, 1)}}{${p.value}}\right)^{1/${F(t.value, 1)}} - 1 = ${P(y, 1)}`],
        ['Two things decide: how much is recovered, and how long it takes. Prolonged proceedings consume the return even if the valuation was right.', null],
      ]);
    }
    upd();
  }

  const vizType = root => caseLab(root, 'Which kind of private credit?', '', [
    ['A syndicate of banks lends to a company rated B, floating rate, first lien; CLOs buy most of it.', 0, '', 'Leveraged loan.'],
    ['A fund lends 30 million to a medium-sized company without a bank, and holds it to maturity.', 1, '', 'Direct lending.'],
    ['Unsecured, 13% coupon, right to 4% of shares, behind the bank.', 2, '', 'Mezzanine.'],
    ['Bonds bought at 28% of face value shortly before bankruptcy.', 3, '', 'Distressed debt.'],
    ['An internet platform collects a 9,000 loan from two hundred individuals.', 4, '', 'Peer-to-peer lending.'],
    ['Loan granted to a company in Chapter 11, with priority over earlier creditors.', 5, '', 'Debtor-in-possession financing.'],
  ], ['Leveraged loan', 'Direct lending', 'Mezzanine', 'Distressed', 'Peer-to-peer', 'DIP financing']);

  KT.chapter({
    id: 'caia1pd/credit', level: 'C1',
    kicker: 'CAIA Level I · Private Debt',
    title: 'Private Credit and Distressed Debt',
    lead: 'What do we get if the borrower pays, and what if it does not? We follow credit from the senior loan to the bankruptcy court: floating interest, covenants, mezzanine with an equity kicker, and investors who buy debt because they want the company.',
    tex: T`\text{loss} = \htmlClass{c-beta}{PD}\cdot(1 - \htmlClass{c-prem}{RR})`,
    legend: [['c-beta', 'default rate'], ['c-prem', 'recovery rate']],
    story: [
      ['cr-loan', '<path d="M8 20 C30 6 50 34 72 20 S104 20 112 14" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 48 H112" stroke="currentColor" stroke-width="5"/>', 'Loans, covenants', 'Floating rate, seniority, conditions'],
      ['cr-bank', '<path d="M20 8 H100 V22 H20 Z" fill="var(--hero-accent)"/><path d="M20 26 H100 V40 H20 Z" fill="currentColor" opacity=".7"/><path d="M20 44 H60 V58 H20 Z" fill="currentColor" opacity=".4"/>', 'Default, recovery, bankruptcy', 'Priority, fulcrum, vote'],
      ['cr-mezz', '<path d="M10 52 H110 V40 H10 Z" fill="currentColor"/><path d="M10 36 H110 V26 H10 Z" fill="var(--hero-accent)"/><path d="M10 22 H110 V8 H10 Z" fill="currentColor" opacity=".5"/>', 'Mezzanine', 'Between loan and equity'],
      ['cr-dis', '<path d="M8 12 L40 50 L60 42 L112 8" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Distressed debt', 'Low price, long proceedings'],
    ],
    secs: [
      ['cr-theory', 'Theory', 'Theory: lending outside the banks', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Private credit</b><p>Loans that are neither granted by banks nor traded on public markets.</p></div>
<div><b>Senior, first lien</b><p>First in line, with collateral.</p></div>
<div><b>Covenant</b><p>Condition undertaken by the borrower.</p></div>
<div><b>Default</b><p>Missed payment, or breach of a covenant (technical default).</p></div>
<div><b>Recovery rate</b><p>Part of the face value recovered after default.</p></div>
<div><b>Capital stack</b><p>Order of claims from senior debt to equity.</p></div>
<div><b>Mezzanine</b><p>Subordinated debt, often with an equity kicker.</p></div>
<div><b>Fulcrum security</b><p>The most senior claim that is not paid in full.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Italian <i>banca rotta</i>, “broken bench”: the table of an insolvent money changer is said to have been broken, hence the word bankruptcy. For centuries a debtor who could not pay went to prison. The turning point came with the American railways in the 1880s: a railway cut into pieces is worth almost nothing, while as a going concern it is valuable. The courts therefore let it operate and exchanged creditors’ claims for new securities. This is the ancestor of Chapter 11, and of distressed investing. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The best a lender can hope for is what the contract says; the worst is zero. In the language of options: <b>debt = riskless bond − put option on the company’s value</b>. The better protected (senior, collateral, covenants), the farther out of the money the put. As the company weakens, the put comes into the money, and the lender slowly turns into an owner. Private credit is the science of this transition.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Default and recovery are independent.</b> In a crisis both get worse at once.</p>
<p><b>2. Absolute priority holds.</b> In negotiations junior creditors often receive something for their consent.</p>
<p><b>3. The rating or implied rating is right.</b> Most private loans have no rating: the lender must analyse them itself.</p>
<p><b>4. A stable appraisal is low risk.</b> Rarely valued loans only look calm.</p>
</div>`],
      ['cr-loan', 'Loans, covenants', 'Loans, interest and covenants', T`
<p>After 2008 stricter capital rules pushed banks out of riskier corporate lending; the gap was filled by funds. <b>Vehicles:</b> drawdown funds, hedge funds, BDCs, and <b>interval funds</b>, which repurchase for example 5% of their shares quarterly (if more is offered, everybody is served in proportion).</p>
<table class="t"><tr><th></th><th>Bond</th><th>Loan</th></tr>
<tr><td>Trading</td><td>public security, more liquid</td><td>private agreement, less liquid (premium)</td></tr>
<tr><td>Rank</td><td>often unsecured</td><td>mostly senior, secured: higher recovery</td></tr>
<tr><td>Interest</td><td>fixed, not callable for a time</td><td>floating, usually prepayable</td></tr></table>
<viz dur>
<viz type>
<h3>Leveraged loans and direct lending</h3>
<p>A loan is <b>leveraged</b> if the borrower is rated below investment grade, or its spread is above a limit (e.g. 125–200 basis points). It is syndicated; the largest buyers are CLOs and loan funds. In <b>direct lending</b> the fund itself analyses, lends and holds, mostly for medium-sized companies. A <b>unitranche</b> loan merges senior and junior debt at one blended rate. An advantage for investors: the fee is usually charged on invested, not committed, capital. <b>Sponsored</b> lending: a private equity fund is behind the borrower.</p>
<h3>Covenants</h3>
<table class="t"><tr><th>Type</th><th>Meaning</th></tr>
<tr><td>Affirmative</td><td>must do: reports, insurance, debt service ratio</td></tr>
<tr><td>Negative</td><td>must not do: new senior debt, dividends</td></tr>
<tr><td>Incurrence</td><td>tested only at a given action (new loan)</td></tr>
<tr><td>Maintenance</td><td>tested regularly (e.g. every quarter): stricter</td></tr></table>
<p><b>Five ways of protection:</b> preserving collateral, sweeping excess cash flow, control of business risk, performance requirements, reporting. <b>Covenant-lite</b> loans lack maintenance tests: the lender can step in only when it is too late.</p>`],
      ['cr-bank', 'Default, bankruptcy', 'Default, recovery and bankruptcy', T`
<viz loss>
<div class="fgrid"><div class="fcard"><span class="flabel">Loan loss rate</span>$$PD\cdot(1 - RR)$$</div><div class="fcard"><span class="flabel">Modified duration</span>$$\frac{D}{1 + y/m}$$</div></div>
<viz rec>
<table class="t"><tr><th></th><th>Chapter 7: liquidation</th><th>Chapter 11: reorganisation</th></tr>
<tr><td>When?</td><td>not viable</td><td>good company, bad balance sheet</td></tr>
<tr><td>What happens?</td><td>assets are sold, creditors paid in order</td><td>it operates, claims are exchanged for new debt and shares</td></tr>
<tr><td>Who leads it?</td><td>trustee</td><td>usually the management, under court supervision</td></tr></table>
<p><b>Course of Chapter 11:</b> filing → automatic stay of collections → 120 days of exclusivity for submitting a plan + 60 days for persuading creditors → vote by class → approval by the court. <b>Prepackaged</b>: agreement before filing. <b>DIP financing</b>: new loan with priority during the proceedings.</p>
<viz vote>
<p><b>Cramdown:</b> the court approves the plan despite the objection of a class, if it is fair and does not discriminate. <b>Absolute priority:</b> wages, taxes and costs, then secured, unsecured, subordinated debt, and shareholders last.</p>`],
      ['cr-mezz', 'Mezzanine', 'Mezzanine debt', T`
<p>It fills the gap between the senior loan (2–2.5 × EBITDA traditionally, more recently much higher) and equity. It requires a stable cash flow but not control. Target return 15–20%: coupon (partly <b>PIK</b>, added to principal) + equity kicker (warrants, conversion).</p>
<viz wacc>
<viz kick>
<table class="t"><tr><th></th><th>Leveraged loan</th><th>High-yield bond</th><th>Mezzanine</th></tr>
<tr><td>Rank</td><td>senior</td><td>middle</td><td>lowest</td></tr>
<tr><td>Covenants</td><td>strictest</td><td>loose</td><td>negotiated, usually looser</td></tr>
<tr><td>Interest</td><td>floating</td><td>fixed</td><td>fixed, possibly PIK</td></tr>
<tr><td>Equity share</td><td>none</td><td>rarely</td><td>usual</td></tr>
<tr><td>Recovery</td><td>highest</td><td>middle</td><td>lowest</td></tr></table>
<p><b>Uses:</b> management buyout · expansion · acquisition · recapitalisation · real estate · leveraged buyout · bridge financing. <b>Investors:</b> mezzanine funds, insurers, banks (stretch financing), venture capital firms.</p>
<p><b>Typical terms:</b> board seat or observer · restrictions · flexible interest · <b>intercreditor agreement</b> · <i>blanket</i> subordination (nothing is paid until the senior debt is repaid) or <i>springing</i> subordination (payments stop only in case of trouble) · <i>acceleration</i> · assignment limits · <b>takeout</b>: right to purchase the senior debt and so obtain control.</p>`],
      ['cr-dis', 'Distressed', 'Distressed debt', T`
<p><b>When is debt distressed?</b> Usual signs: price below half of the face value, yield at least 10 percentage points above the riskless rate, or CCC rating. The investor is an owner in disguise: it is not interested in the coupon but in the value of the company after reorganisation.</p>
<viz dis>
<table class="t"><tr><th>Strategy</th><th>What does it want?</th></tr>
<tr><td>Active, for control</td><td>fulcrum security, conversion into shares, new management (<i>loan-to-own</i>)</td></tr>
<tr><td>Active, without control</td><td>blocking position, better terms</td></tr>
<tr><td>Passive</td><td>undervalued claim, patience, resale</td></tr></table>
<p><b>Why can it be cheap?</b> Banks, insurers and bond funds may not or do not want to hold it: they sell under pressure; there are few analysts; legal expertise is required. New shares are also sold at first by those who are not allowed to hold them. <b>Main risk:</b> <i>business risk</i> of a single company, plus time and law. Returns therefore depend little on the stock market in the long run, but the flow of deals follows the credit cycle: buyouts of good years supply the distressed debt of bad ones.</p>
<p>Related: <a href="#/caia1hf/event">Event-Driven Hedge Funds</a>, <a href="#/caia1pd/cash">Cash-Flow-Based Strategies</a>, <a href="#/cfa3mp/debt">Private Debt (CFA III)</a>.</p>`],
      ['cr-prac', 'In practice', 'How is it done in practice? From loan to ownership', T`
<ol class="steps">
<li><b>Screening</b><span class="who">analyst</span><p>Shop fittings maker, EBITDA fell from 60 to 32 million; debt: 180 senior, 160 bonds.</p></li>
<li><b>Valuation</b><p>Under a new plan EBITDA of 45 million at 6×: 270 million. Senior is covered, the bonds receive about 90 of 160: this is the fulcrum.</p></li>
<li><b>Legal check</b><span class="who">bankruptcy lawyer</span><p>Collateral properly registered? Hidden pension liabilities?</p></li>
<li><b>Purchase</b><span class="who">trader</span><p>From three sellers, 62 million face value at 34 on average: 39% of the class, a blocking position.</p></li>
<li><b>Negotiation</b><p>Committee of creditors; prepackaged plan: bonds → 92% of the new shares, 8% for management.</p></li>
<li><b>Chapter 11</b><p>DIP loan of 25 million; out in five months.</p></li>
<li><b>Operation</b><span class="who">new board</span><p>Closing of two plants, new CEO; EBITDA of 47 million in two years.</p></li>
<li><b>Exit</b><p>Sale at 7×; claims bought for 21 million bring in about 45 million in three years.</p></li>
</ol>`],
    ],
    viz: { dur: vizDur, type: vizType, loss: vizLoss, rec: vizRec, vote: vizVote, wacc: vizWacc, kick: vizKick, dis: vizDis },
    qa: [
      ['Compare corporate bonds and loans from an investor’s viewpoint.', 'Bonds are publicly traded and more liquid, mostly fixed-rate and often unsecured. Loans are private agreements, usually senior, secured and floating-rate, therefore with higher recovery and low interest rate risk, but less liquid, for which an extra yield is paid. Loans have stricter covenants and can usually be prepaid.', ['liquidity', 'seniority and collateral', 'interest rate risk']],
      ['Differentiate between incurrence and maintenance covenants.', 'An incurrence covenant is tested only when the borrower takes a defined action, such as new borrowing. A maintenance covenant must be met at every test date, irrespective of actions. The latter is stricter: it gives the lender an early opportunity to renegotiate. Covenant-lite loans lack it.', ['event vs continuous', 'early warning', 'cov-lite']],
      ['What is a fulcrum security and why is it sought?', 'The most senior claim in a reorganisation that is not repaid in full. As value “breaks” here, its holders usually receive the equity of the reorganised company. Whoever buys a large part of it can gain control of the company at a low price, or at least block the plan.', ['value breaks', 'conversion into equity', 'control']],
      ['How does mezzanine debt lower the average cost of capital, and what is the limit of the argument?', 'It replaces part of the expensive equity, while being more expensive than the senior loan; its interest is tax deductible and dilution is small. The argument assumes that the cost of the remaining equity rises only slightly. In a perfect market without taxes, the higher leverage would raise it so that the average does not change.', ['replaces equity', 'tax', 'higher leverage, MM']],
      ['Why can distressed debt be mispriced?', 'Institutions may not hold defaulted securities, so they sell under pressure; the market is illiquid with few analysts; valuation requires legal and corporate knowledge as well. Those who are able to wait and negotiate receive a premium for it. The risk is concentrated on the fate of a single company and the length of the proceedings.', ['forced sellers', 'illiquid, few analysts', 'expertise']],
    ],
    probs: [
      ['Loan loss rate', 'Yearly default rate 3.5%, recovery 70%; yield 8.5%. Expected return, and with a 9% default rate and 50% recovery?', [
        ['Normal', T`$$3.5\%\cdot 0.3 = 1.05\%;\quad 8.5 - 1.05 = 7.45\%$$`],
        ['Crisis', T`$$9\%\cdot 0.5 = 4.5\%;\quad 8.5 - 4.5 = 4.0\%$$`]]],
      ['Modified duration', 'Duration 6.0, yield 5%. Modified duration with yearly, semi-annual and continuous compounding? Price change if the semi-annually compounded yield rises by 0.8 percentage points?', [
        ['Yearly', T`$$6/1.05 = 5.71$$`],
        ['Semi-annual', T`$$6/1.025 = 5.85$$`],
        ['Continuous', T`$$6.00$$`],
        ['Price change', T`$$-5.85\cdot 0.8\% = -4.7\%$$`]]],
      ['Recovery', 'Senior 120, unsecured 100, subordinated 60. Value 190 after costs. Recovery of each class, fulcrum?', [
        ['Senior', T`$$120/120 = 100\%$$`],
        ['Unsecured', T`$$70/100 = 70\%$$`],
        ['Subordinated', 'zero; the fulcrum is the unsecured class']]],
      ['Average cost of capital', '55% loan at 8%, 45% equity at 24%. A mezzanine tranche of 15% at 15% replaces equity, whose cost rises to 26%. Before and after?', [
        ['Before', T`$$0.55\cdot 8 + 0.45\cdot 24 = 15.2\%$$`],
        ['After', T`$$4.4 + 0.15\cdot 15 + 0.30\cdot 26 = 14.45\%$$`]]],
      ['Distressed purchase', 'Bond bought at 40; after 18 months: 15 in cash and shares worth 45. Yearly return? What if it takes 4 years?', [
        ['18 months', T`$$(60/40)^{1/1.5} - 1 = 31.0\%$$`],
        ['4 years', T`$$(60/40)^{1/4} - 1 = 10.7\%$$`]]],
    ],
    mcq: [
      ['Default rate 5%, recovery 60%. Loan loss rate:', ['2.0%', '3.0%', '5.0%', '0.6%'], 0, '5% · 0.4.'],
      ['A floating-rate note reset every quarter has a duration of at most about:', ['0.25 year', '5 years', '2.5 years', 'its maturity'], 0, 'The coupon adjusts to the market every quarter, so its price reacts only until the next date.'],
      ['Which covenant is tested regularly?', ['maintenance', 'incurrence', 'negative pledge at issue only', 'none'], 0, 'The borrower has to meet it at every test date. Incurrence covenants apply only when it takes a certain action.'],
      ['To block a reorganisation plan one must hold in a class more than:', ['one third of the amount', 'one tenth', 'half', 'two thirds'], 0, 'A class agrees with two thirds of the amount, so more than one third is enough to block it.'],
      ['DIP financing is:', ['a new loan during bankruptcy, with priority', 'a dividend paid in advance', 'an equity kicker', 'a type of IPO'], 0, 'Debtor-in-possession financing keeps the business running. Priority is the reason why anybody lends at this stage.'],
      ['Which has the highest expected recovery?', ['first-lien loan', 'mezzanine', 'unsecured bond', 'preferred share'], 0, 'It has the first claim on the collateral. The others follow in order of priority.'],
      ['An equity kicker is usually:', ['a warrant', 'a covenant', 'a floating coupon', 'a personal guarantee'], 0, 'It gives the lender a share in the growth of the value of the company in addition to interest.'],
      ['Why is the J-curve weak in mezzanine funds?', ['coupons are received at once', 'there are no fees', 'they are listed', 'they have no defaults'], 0, 'Interest flows from the first day and covers the costs. In buyout funds gains only come on sale.'],
      ['A cramdown means:', ['approval of the plan over the objection of a class', 'sale of the firm at auction', 'reduction of the coupon by the market', 'immediate liquidation'], 0, 'The court may confirm the plan if it is fair and at least one impaired class has agreed.'],
      ['Which signals distressed debt?', ['yield at least 1,000 basis points above the riskless one', 'investment-grade rating', 'price above par', 'covenants present'], 0, 'The market already expects default with a high yield. Investment-grade rating and price above par would show the opposite.'],
      ['Unitranche debt:', ['combines senior and junior debt in one loan', 'consists of several listed bonds', 'has no interest', 'is a type of equity'], 0, 'One contract, one rate, often one lender. The division into first-out and last-out is agreed among lenders.'],
      ['In option terms a corporate debt holder is:', ['long riskless debt and short a put on the assets', 'long a call on the assets', 'long a put', 'short riskless debt'], 0, 'At maturity the creditor receives the face value or, if the company is worth less, its assets. This is riskless debt minus a put.'],
    ],
    sum: {
      formulas: [['loan loss rate', T`$PD(1-RR)$`, ''], ['expected return', T`$y - PD(1-RR)$`, ''], ['modified duration', T`$D/(1+y/m)$`, 'm: compounding per year'], ['risky debt', T`$\text{riskless bond} - \text{put}$`, 'Merton']],
      mistakes: [['High yield = high return.', 'Deduct the loan losses.'], ['Floating rate = no risk.', 'It raises the borrower’s burden.'], ['Bankruptcy = liquidation.', 'Chapter 11 keeps the company alive.'], ['Owners lose, creditors lose a little.', 'Subordinated creditors usually lose everything.']],
      terms: [['technical default', 'breach of a covenant without a missed payment'], ['automatic stay', 'suspension of collections upon filing'], ['prepackaged bankruptcy', 'plan agreed before filing'], ['intercreditor agreement', 'agreement on rank between lenders'], ['stretch financing', 'bank lends more than the collateral would justify'], ['loan-to-own', 'lending in order to acquire the company']],
      goals: [['Loans and bonds, covenants', '<a href="#cr-loan">Part 1</a>, T1–T2, P2'], ['Losses, bankruptcy', '<a href="#cr-bank">Part 2</a>, T3, P1, P3'], ['Mezzanine', '<a href="#cr-mezz">Part 3</a>, T4, P4'], ['Distressed debt', '<a href="#cr-dis">Part 4</a>, T5, P5']],
      note: 'The rules of bankruptcy described are those of the United States. Previous: <a href="#/caia1pe/exit">Exits</a>. Next: <a href="#/caia1pd/cash">Private Credit: Cash-Flow-Based Strategies</a>.',
    },
    defs: { PD: ['Default rate', 'Share of loans defaulting in a year.'], RR: ['Recovery rate', ''], D: ['Duration', ''], y: ['Yield', ''], m: ['Compounding periods a year', ''], t: ['Year', ''] },
    symbols: [['PD', 'PD'], ['RR', 'RR'], ['D', 'D'], ['y', 'y'], ['m', 'm'], ['t', 't']],
    terms: [['CLO', 'Collateralised loan obligation: tranched securities backed by loans.'], ['PIK', 'Payment in kind: interest added to the principal.'], ['subordination', 'Lower rank in the order of payment.'], ['basis points', 'Hundredths of a percentage point.'], ['investment grade', 'Rated at least BBB−/Baa3.'], ['EBITDA', 'Profit before interest, tax, depreciation and amortisation.']],
  });
})();
