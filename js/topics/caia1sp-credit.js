/* CAIA Level I · Structured Products · Credit Risk and Credit Derivatives
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s0 = sp(n0), s1 = sp(n1), s2 = sp(n2);
  const bp = v => n0(v * 1e4) + ' bp';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizRF(root) {
    const f = frame(root, 'Reduced form: price from default probability', 'One-year zero-coupon bond, face value 100. The probability is risk-neutral.');
    const l = slider(f.ctr, { label: 'Default probability', min: 0, max: 0.3, step: 0.005, value: 0.04, format: p1 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.95, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const B = 100 / (1 + r.value), a = 1 - l.value * (1 - R.value), V = B * a, s = 100 / V - 1 - r.value, X = linspace(0, 0.3, 40), g = q => 100 / (B * (1 - q * (1 - R.value))) - 1 - r.value;
      draw(f.plot, { height: 200, x: { domain: [0, 0.3], label: 'Default probability', format: p0 }, y: { domain: [0, Math.max(0.02, g(0.3)) * 1.05], label: 'Credit spread', format: p0 }, legend: [{ label: 'exact', color: C1 }, { label: 'λ(1−RR)', color: MUTED }], series: [{ type: 'line', data: X.map(q => [q, q * (1 - R.value)]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(q => [q, g(q)]), color: C1, width: 3 }, { type: 'points', data: [[l.value, s]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(V)}</b></span><span>Riskless: ${n2(B)}</span><span>Spread: <b>${p2(s)}</b></span>`;
      explain(f.calc, [
        ['Expected payment:', T`100\cdot(1 - ${F(l.value, 3)}) + ${F(100 * R.value, 0)}\cdot ${F(l.value, 3)} = ${F(100 * a, 2)}`],
        ['Discounted with the riskless rate:', T`\frac{${F(100 * a, 2)}}{${F(1 + r.value, 3)}} = ${F(V, 2)}`],
        ['Spread:', T`\frac{100}{${F(V, 2)}} - 1 - ${P(r.value, 1)} = ${P(s, 2)}\ \approx\ ${F(l.value, 3)}\cdot(1 - ${F(R.value, 2)}) = ${P(l.value * (1 - R.value), 2)}`],
        ['We may use the riskless rate because the probability is not the real one: it already contains the reward for risk, so it is higher than historical default rates.', null],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'Calibration: what does the market say?', 'From the observed spread we calculate the risk-neutral probability of default, then price a different bond of the same company.');
    const s = slider(f.ctr, { label: 'Observed spread of the senior bond', min: 0.0025, max: 0.12, step: 0.0025, value: 0.03, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Recovery: senior', min: 0.1, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Recovery: subordinated', min: 0, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Historical default rate', min: 0, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const l = Math.min(1, s.value / (1 - a.value)), z = l * (1 - b.value), S = [0, 1, 2, 3, 4, 5].map(t => [t, Math.exp(-l * t)]);
      draw(f.plot, { height: 190, x: { domain: [0, 5], label: 'Year', format: n0 }, y: { domain: [0, 1.04], label: 'Probability of survival', format: p0 }, legend: [{ label: 'risk-neutral', color: C1 }, { label: 'historical', color: C4 }], series: [{ type: 'line', data: linspace(0, 5, 40).map(t => [t, Math.exp(-h.value * t)]), color: C4, width: 2 }, { type: 'line', data: linspace(0, 5, 40).map(t => [t, Math.exp(-l * t)]), color: C1, width: 3 }, { type: 'points', data: S, color: C1, r: 4 }] });
      f.out.innerHTML = `<span>Yearly default intensity: <b>${p1(l)}</b></span><span>Fair spread of the subordinated bond: <b>${p2(z)}</b></span><span>Five-year survival: <b>${p0(Math.exp(-5 * l))}</b></span>`;
      explain(f.calc, [
        ['From the spread:', T`\lambda\approx\frac{s}{1 - RR} = \frac{${P(s.value, 2)}}{${F(1 - a.value, 2)}} = ${P(l, 2)}`],
        ['Subordinated bond (default is the same, recovery differs):', T`${P(l, 2)}\cdot(1 - ${F(b.value, 2)}) = ${P(z, 2)}`],
        ['Survival for five years:', T`e^{-5\cdot ${F(l, 4)}} = ${P(Math.exp(-5 * l), 1)}`],
        ['The difference between the two curves is not a mistake of the market: it is the premium for bearing default risk that arrives in bad times.', null],
      ]);
    }
    upd();
  }

  function vizIRS(root) {
    const f = frame(root, 'Interest rate swap: from zero value to gain and loss', 'Two years, half-yearly payments, notional 100 million. The forward rates rise evenly; then they shift.');
    const a = slider(f.ctr, { label: 'First half-yearly rate', min: 0.01, max: 0.07, step: 0.0025, value: 0.03, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Rise per half-year', min: -0.005, max: 0.01, step: 0.0005, value: 0.003, format: h1 }, upd);
    const d = slider(f.ctr, { label: 'Later shift of rates', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: v => sp(p2)(v) }, upd);
    const val = (sh) => { let q = 1; const fw = [0, 1, 2, 3].map(i => Math.max(0.0001, a.value + g.value * i + sh)), D = fw.map(x => (q /= 1 + x / 2)); return { fw, D, an: D.reduce((s, x) => s + x, 0) / 2, fl: D.reduce((s, x, i) => s + x * fw[i] / 2, 0) }; };
    function upd() {
      const o = val(0), K = o.fl / o.an, n = val(d.value), V = 100 * (n.fl - K * n.an);
      f.plot.innerHTML = table(['Half-year', 'Forward rate', 'Discount factor', 'Floating (m)', 'Fixed (m)'], n.fw.map((x, i) => [n0(i + 1), p2(x), n3(n.D[i]), n2(50 * x), n2(50 * K)]), []) + bars([['Value for the fixed-rate payer', V, V >= 0 ? C3 : C2], ['Value for the fixed-rate receiver', -V, V >= 0 ? C2 : C3]].map(([l, v, c]) => ({ label: l, ...mid(v, 7), color: c, text: s2(v) })));
      f.out.innerHTML = `<span>Swap rate at the start: <b>${p2(K)}</b></span><span>Value for the payer after the shift: <b>${s2(V)} million</b></span>`;
      explain(f.calc, [
        ['Swap rate: the two legs have equal present values at the start:', T`K = \frac{\sum D_i f_i}{\sum D_i} = ${P(K, 3)}`],
        ['After the shift, floating leg:', T`100\cdot\sum D_i f_i/2 = ${F(100 * n.fl, 3)}`],
        ['Fixed leg:', T`100\cdot ${P(K, 3)}\cdot\sum D_i/2 = ${F(100 * K * n.an, 3)}`],
        ['Difference:', T`${F(100 * n.fl, 3)} - ${F(100 * K * n.an, 3)} = ${F(V, 3)}`],
        ['The payer gains from rising rates, as if it had sold a fixed-rate bond. Discounting nowadays uses the overnight (OIS) curve if the swap is collateralised.', null],
      ]);
    }
    upd();
  }

  function vizCDS(root) {
    const f = frame(root, 'The fair price of a CDS', 'Five years, yearly premium, constant default intensity, riskless rate 3%.');
    const l = slider(f.ctr, { label: 'Yearly default probability', min: 0.0025, max: 0.15, step: 0.0025, value: 0.025, format: p2 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Premium in the contract', min: 0.0025, max: 0.1, step: 0.0005, value: 0.01, format: bp }, upd);
    function upd() {
      let A = 0, L = 0; for (let t = 1; t <= 5; t++) { const D = 1.03 ** -t, S = (1 - l.value) ** t, q = (1 - l.value) ** (t - 1) * l.value; A += D * (S + q / 2); L += D * q * (1 - R.value); }
      const s = L / A, M = (s - c.value) * A * 10e3;
      f.plot.innerHTML = bars([['Fair premium', s, C1], ['Premium in the contract', c.value, C4]].map(([x, v, cc]) => ({ label: x, off: 0, w: Math.min(100, 700 * v), color: cc, text: bp(v) }))) + bars([['Value for the buyer (thousand, per 10 million)', M, M >= 0 ? C3 : C2]].map(([x, v, cc]) => ({ label: x, ...mid(v, 0.02), color: cc, text: s0(v) })));
      f.out.innerHTML = `<span>Fair premium: <b>${bp(s)}</b></span><span>Mark-to-market for the protection buyer: <b>${s0(M)} thousand</b></span>`;
      explain(f.calc, [
        ['Present value of a premium of 1 (paid until default):', T`A = \sum D_t\left(S_t + \tfrac{q_t}{2}\right) = ${F(A, 3)}`],
        ['Present value of the expected payment:', T`\sum D_t\,q_t(1 - ${F(R.value, 2)}) = ${F(L, 4)}`],
        ['Fair premium:', T`\frac{${F(L, 4)}}{${F(A, 3)}} = ${F(s * 1e4, 0)}\text{ bp}\quad(\text{approx. } \lambda(1-RR) = ${F(l.value * (1 - R.value) * 1e4, 0)})`],
        ['Mark-to-market, notional 10 million:', T`(${F(s * 1e4, 0)} - ${F(c.value * 1e4, 0)})\text{ bp}\cdot ${F(A, 3)}\cdot 10\text{ million} = ${F(M, 0)}\text{ thousand}`],
        ['If the market premium widens, the buyer gains, as it has insured itself more cheaply.', null],
      ]);
    }
    upd();
  }

  function vizTRS(root) {
    const f = frame(root, 'CDS or total return swap?', 'The bank holds a risky bond of 100 with a 7% coupon. Result of one year for the bank (protection buyer).');
    const x = slider(f.ctr, { label: 'Price of the bond after a year', min: 20, max: 110, step: 1, value: 92, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Default (0: no, 1: yes)', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'yes' : 'no' }, upd);
    const c = slider(f.ctr, { label: 'CDS premium', min: 0.005, max: 0.06, step: 0.0025, value: 0.025, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Interest received in the TRS', min: 0.02, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const bond = x.value - 100 + 7, cds = d.value ? 100 - x.value : 0, A = bond, B = bond - 100 * c.value + cds, C = 100 * k.value;
      f.plot.innerHTML = bars([['Bond without protection', A, MUTED], ['Bond + CDS', B, C1], ['Bond + total return swap', C, C3]].map(([l, v, cc]) => ({ label: l, ...mid(v, 0.6), color: cc, text: s1(v) })));
      f.out.innerHTML = `<span>With CDS: <b>${s1(B)}</b></span><span>With TRS: <b>${s1(C)}</b></span>`;
      explain(f.calc, [
        ['Bond:', T`${x.value} - 100 + 7 = ${F(bond, 1)}`],
        ['CDS: premium paid, and in case of default the loss received:', T`${F(bond, 1)} - ${F(100 * c.value, 2)} + ${F(cds, 1)} = ${F(B, 2)}`],
        ['TRS: coupon and price change handed over, interest received:', T`${F(C, 2)}`],
        ['A CDS pays only at a credit event: a mere price fall is not compensated (though the CDS itself becomes more valuable). The TRS takes over everything: the upside as well.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Protection by option', 'Bond bought at 100. A credit put gives the right to sell it at the strike.');
    const B = slider(f.ctr, { label: 'Price of the bond at expiry', min: 20, max: 115, step: 1, value: 60, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike', min: 60, max: 100, step: 1, value: 95, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Price of the option', min: 0, max: 10, step: 0.5, value: 2.5, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Binary option pays', min: 0, max: 80, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const X = linspace(20, 115, 95), g = v => v + Math.max(K.value - v, 0) - c.value, z = v => v + (v < K.value ? b.value : 0) - c.value;
      draw(f.plot, { height: 210, x: { domain: [20, 115], label: 'Price of the bond at expiry', format: n0 }, y: { domain: [10, Math.max(118, K.value + b.value + 3)], label: 'Value of the position', format: n0 }, legend: [{ label: 'bond', color: MUTED }, { label: 'bond + credit put', color: C1 }, { label: 'bond + binary', color: C4 }], series: [{ type: 'line', data: X.map(v => [v, v]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(v => [v, z(v)]), color: C4, width: 2 }, { type: 'line', data: X.map(v => [v, g(v)]), color: C1, width: 3 }, { type: 'points', data: [[B.value, g(B.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>With credit put: <b>${n1(g(B.value))}</b></span><span>With binary option: <b>${n1(z(B.value))}</b></span><span>Without: ${n0(B.value)}</span>`;
      explain(f.calc, [
        ['Payment of the put:', T`\max(${K.value} - ${B.value};\ 0) = ${F(Math.max(K.value - B.value, 0), 0)}`],
        ['Position:', T`${B.value} + ${F(Math.max(K.value - B.value, 0), 0)} - ${F(c.value, 1)} = ${F(g(B.value), 1)}`],
        ['The binary option pays the same amount however large the loss, so it can be too much or too little. A call on the credit spread (or on a CDS) protects just like a put on the price, because price and spread move in opposite directions.', null],
      ]);
    }
    upd();
  }

  function vizIdx(root) {
    const f = frame(root, 'CDS index: 125 names in one trade', 'Protection buyer, equal weights, notional 250 million.');
    const n = slider(f.ctr, { label: 'Number of defaults', min: 0, max: 20, step: 1, value: 3, format: n0 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.35, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Yearly premium', min: 0.0025, max: 0.06, step: 0.0005, value: 0.01, format: bp }, upd);
    function upd() {
      const one = 2, pay = n.value * one * (1 - R.value), N = 250 - n.value * one, pr = 250 * s.value;
      f.plot.innerHTML = bars([['Received for defaults', pay, C3], ['Yearly premium (at first)', pr, C2], ['Yearly premium (afterwards)', N * s.value, C4]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, 95 * v / Math.max(pay, pr)), color: c, text: n2(v) + ' m' })));
      f.out.innerHTML = `<span>Received: <b>${n2(pay)} million</b></span><span>Remaining notional: <b>${n0(N)} million</b></span>`;
      explain(f.calc, [
        ['Notional per name:', T`250/125 = 2\text{ million}`],
        ['Payment of the seller:', T`${n.value}\cdot 2\cdot(1 - ${F(R.value, 2)}) = ${F(pay, 2)}`],
        ['Remaining notional and yearly premium:', T`250 - ${n.value * 2} = ${F(N, 0)};\quad ${F(N, 0)}\cdot ${P(s.value, 2)} = ${F(N * s.value, 2)}`],
        ['A new series starts every half-year. The index is more liquid than its members, so a gap (basis) can arise between them, which hedge funds try to exploit.', null],
      ]);
    }
    upd();
  }

  const vizType = root => caseLab(root, 'Which instrument or event?', '', [
    ['The buyer pays 180 basis points a year; if the company defaults, it receives the loss.', 0, '', 'Unfunded, single-name.'],
    ['The bank hands over the coupon and the price change of the bond, and receives a fixed interest.', 1, '', 'Total return swap.'],
    ['An insurer buys a note of a bank; if company X defaults, it gets back only a part of the principal.', 2, '', 'Funded: the money is paid in advance.'],
    ['It pays when the first of five companies defaults, then it ends.', 3, '', 'First-to-default basket.'],
    ['The right to buy protection at 200 basis points within half a year.', 4, '', 'Call on a CDS: if credit improves, we do not exercise it.'],
    ['125 European companies with one contract, a new series half-yearly.', 5, '', 'CDS index.'],
  ], ['CDS', 'Total return swap', 'Credit-linked note', 'Basket CDS', 'Credit option', 'CDS index']);

  KT.chapter({
    id: 'caia1sp/credit', level: 'C1',
    kicker: 'CAIA Level I · Structured Products',
    title: 'Credit Risk and Credit Derivatives',
    lead: 'How can credit risk be separated from a loan and sold on its own? We price default from the market’s own numbers, value a swap before and after a change in rates, and buy and sell insurance on companies we do not even lend to.',
    tex: T`s\approx\htmlClass{c-beta}{\lambda}\,(1 - \htmlClass{c-prem}{RR})`,
    legend: [['c-beta', 'default probability'], ['c-prem', 'recovery rate']],
    story: [
      ['cd-red', '<path d="M8 10 C40 14 66 34 112 40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 10 C30 24 50 50 112 56" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Reduced-form model', 'Default probability from prices'],
      ['cd-irs', '<path d="M12 22 H100 L88 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M108 42 C90 30 78 54 60 42 S30 30 20 42 L32 52" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Interest rate swaps', 'Fixed against floating'],
      ['cd-cds', '<path d="M60 6 L100 18 V36 C100 48 82 56 60 60 C38 56 20 48 20 36 V18 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 32 L56 44 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'CDS and relatives', 'Insurance against default'],
      ['cd-risk', '<circle cx="34" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="86" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/>', 'Options, notes, indices, risks', 'And what can go wrong'],
    ],
    secs: [
      ['cd-theory', 'Theory', 'Theory: trading in the risk of others', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Credit risk</b><p>Loss because the other party does not perform.</p></div>
<div><b>PD, EAD, LGD</b><p>Probability of default, exposure, loss given default.</p></div>
<div><b>Credit spread</b><p>Yield above the riskless one.</p></div>
<div><b>Risk-neutral probability</b><p>Probability implied by prices, containing the reward for risk.</p></div>
<div><b>Protection buyer / seller</b><p>Transfers / takes over credit risk.</p></div>
<div><b>Reference entity</b><p>The company or state whose default is at stake.</p></div>
<div><b>Credit event</b><p>Event that triggers the payment.</p></div>
<div><b>Notional</b><p>Amount on which payments are calculated.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1994 JP Morgan had to keep a credit line ready for an oil company that was facing a huge fine after a tanker accident. It did not want to refuse its old client, nor to keep the risk. So it paid a yearly fee to the European Bank for Reconstruction and Development in return for its bearing the loss if the oil company defaulted. This was one of the first credit default swaps; thirteen years later the notional of the market exceeded sixty trillion dollars. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Credit risk is <b>skewed</b>: the best outcome is that we get what was promised, the worst is that we get hardly anything. There are two ways of modelling it. The <b>structural model</b> asks <i>why</i> a company defaults (assets fall below debt). The <b>reduced-form model</b> does not ask this: default arrives by chance, with an intensity that we read from market prices. The credit derivative then does with this risk what the interest rate swap did with rates: detaches it from the loan and makes it tradable.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Similar securities have similar default probabilities.</b> Reduced form calibrates from these.</p>
<p><b>2. Recovery is known.</b> The spread tells only the product of the two: the same spread can mean frequent small or rare large losses.</p>
<p><b>3. The other party performs.</b> In 2008 this proved to be the largest hole.</p>
<p><b>4. The contract covers what we fear.</b> Is restructuring a credit event? It depends on the agreement.</p>
</div>`],
      ['cd-red', 'Reduced form', 'The reduced-form model', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Expected loss</span>$$EL = PD\cdot EAD\cdot(1 - RR)$$</div><div class="fcard"><span class="flabel">Price of a one-period bond</span>$$\frac{K}{1+r}\big(1 - \lambda(1 - RR)\big)$$</div></div>
<viz rf>
<viz cal>
<table class="t"><tr><th></th><th>Structural</th><th>Reduced form</th></tr>
<tr><td>Cause of default</td><td>assets below debt</td><td>random event, no explanation</td></tr>
<tr><td>Data</td><td>share prices, volatility, balance sheet</td><td>bond and CDS spreads</td></tr>
<tr><td>Strength</td><td>explains, handles the whole capital structure</td><td>fits market prices, simple</td></tr>
<tr><td>Weakness</td><td>poor fit, hidden data</td><td>does not explain; needs comparable prices</td></tr></table>
<p>Uses of the reduced form: derive λ from liquid securities, then price the illiquid ones; and compare λ with historical rates to see how much reward for risk is included.</p>`],
      ['cd-irs', 'Interest rate swaps', 'Interest rate swaps', T`
<p><b>Payer:</b> pays the fixed rate, receives the floating one; gains if rates rise. <b>Receiver:</b> the opposite. Notional is not exchanged, only the net difference is paid.</p>
<deal irs>
<viz irs>
<p><b>Uses:</b> a borrower turns a floating loan into a fixed one; a pension fund receives fixed, so that its assets rise with its liabilities when rates fall, without tying up capital in long bonds. <b>Risks:</b> interest rate, counterparty (only the party with a gain can lose), and <b>liquidity</b>: after 2008 a famous university had to pay hundreds of millions as collateral and to close fixed-paying swaps when rates fell, exactly when it was short of cash.</p>
<p><b>What changed in 2007–2009?</b> The interbank rate proved not to be riskless, so collateralised swaps are discounted with the overnight (OIS) curve. LIBOR itself has since been replaced by SOFR, SONIA, €STR. More: <a href="#/cfa1der/swaps">Swaps (CFA)</a>.</p>`],
      ['cd-cds', 'CDS', 'Credit default swaps', T`
<deal cds>
<viz cds>
<p><b>Parts of a contract (ISDA):</b> premium · notional, term (most often five years) · <b>credit events</b> · settlement: <i>physical</i> (delivery of the bond for its face value) or <i>cash</i> (difference) · deliverable obligations.</p>
<p><b>Seven credit events:</b> bankruptcy · failure to pay · restructuring (with several versions) · acceleration of the obligation · obligation default · repudiation or moratorium (states) · government intervention.</p>
<viz trs>
<p><b>How can we get out?</b> Offsetting trade · novation (assignment, with the consent of the other party) · termination by agreement.</p>
<table class="t"><tr><th>Five motives</th><th>Example</th></tr>
<tr><td>Decomposition of risk</td><td>convertible arbitrageur keeps the option, sells the credit</td></tr>
<tr><td>Synthetic short</td><td>a loan cannot be borrowed, protection can be bought</td></tr>
<tr><td>Synthetic cash position</td><td>riskless bond + sold CDS = risky bond of any maturity</td></tr>
<tr><td>Linking markets</td><td>CDS reacts first, loans follow</td></tr>
<tr><td>Liquidity in stress</td><td>protection can be traded even if the bond cannot</td></tr></table>
<p><b>Participants:</b> banks (market making, loan portfolio), hedge funds, asset managers, insurers (mostly sellers), companies. More on pricing: <a href="#/cfa2fi/cds">CDS (CFA II)</a>.</p>`],
      ['cd-risk', 'Options, notes, risks', 'Credit options, credit-linked notes, indices and risks', T`
<viz opt>
<viz type>
<viz idx>
<table class="t"><tr><th>Grouping</th><th>Types</th></tr>
<tr><td>Number of names</td><td>single-name · multi-name (basket, index)</td></tr>
<tr><td>Payment at the start</td><td>unfunded (CDS) · funded (credit-linked note)</td></tr>
<tr><td>Reference entity</td><td>corporate · sovereign (also a question of willingness)</td></tr></table>
<h3>Risks</h3>
<ul><li><b>Excessive risk-taking:</b> no money is needed at the start, so leverage may be hidden.</li><li><b>Pricing:</b> it depends on models and assumptions.</li><li><b>Liquidity:</b> an individual contract can hardly be sold.</li><li><b>Counterparty:</b> in an option only the buyer bears it, in a swap either party, whichever is in gain. The protection buyer loses if <i>three</i> things coincide: the reference entity defaults, the seller defaults, and collateral is insufficient. If the seller’s fate is linked to that of the reference entity, this is not rare (<i>wrong-way risk</i>).</li><li><b>Basis:</b> the hedge and the hedged asset do not move in the same way.</li></ul>
<p><b>Stages of development:</b> individual deals of banks (late 1980s) → dealers, total return swap, synthetic securitisation (1990s) → standard documents, capital rules (around 2000) → liquid indices, hedge funds (from 2004) → central clearing after the crisis.</p>`],
      ['cd-prac', 'In practice', 'How is it done in practice? A bank hedges a large client', T`
<ol class="steps">
<li><b>Limit</b><span class="who">risk manager</span><p>Loan of 180 million to an airline; the limit per client is 120.</p></li>
<li><b>Options considered</b><p>Sale of the loan would need the client’s consent and hurt the relationship. CDS: confidential.</p></li>
<li><b>Price</b><span class="who">trader</span><p>Five-year CDS at 210 bp; implied yearly default probability at 40% recovery: 3.5%.</p></li>
<li><b>Contract</b><span class="who">lawyer</span><p>Notional 60 million; does restructuring count? The loan agreement and the CDS should use the same definition.</p></li>
<li><b>Counterparty</b><p>Through a clearing house; margin daily.</p></li>
<li><b>Two years later</b><p>Spread 460 bp: mark-to-market gain of about 4 million, while the loan has lost value.</p></li>
<li><b>Credit event</b><p>Failure to pay. The auction sets the price of the bonds at 31: the seller pays 69% of 60 = 41.4 million.</p></li>
<li><b>Lesson</b><p>The loan recovered 55%, so the hedge paid more than the loss: basis risk, this time in our favour.</p></li>
</ol>`],
    ],
    deals: {
      irs: { w: 740, h: 160, aria: 'Interest rate swap', nodes: { A: { x: 130, y: 65, label: 'Payer', sub: 'gains if rates rise', kind: 'me', w: 170 }, B: { x: 600, y: 65, label: 'Receiver', sub: 'gains if rates fall', kind: 'mkt', w: 170 } }, edges: [{ from: 'A', to: 'B', label: 'fixed: swap rate · notional', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: 'floating: reference rate · notional', color: 'c1', lane: 1 }], caption: 'In reality only the net amount is transferred.' },
      cds: { w: 740, h: 165, aria: 'Credit default swap', nodes: { R: { x: 95, y: 65, label: 'Risky bond', sub: 'reference entity', kind: 'mkt', w: 140 }, B: { x: 350, y: 65, label: 'Protection buyer', sub: 'e.g. bank', kind: 'me', w: 150 }, S: { x: 645, y: 65, label: 'Protection seller', sub: 'e.g. insurer', kind: 'bank', w: 150 } }, edges: [{ from: 'R', to: 'B', label: 'coupon', color: 'c3' }, { from: 'B', to: 'S', label: 'premium', color: 'c4', lane: 1 }, { from: 'S', to: 'B', label: 'loss at default', color: 'c1', lane: 1 }], caption: 'The buyer does not need to own the bond. Then the CDS is a bet on the deterioration of credit.' },
    },
    viz: { rf: vizRF, cal: vizCal, irs: vizIRS, cds: vizCDS, trs: vizTRS, opt: vizOpt, idx: vizIdx, type: vizType },
    qa: [
      ['Compare structural and reduced-form credit models.', 'The structural model derives default from the company’s assets, leverage and volatility: it explains, and prices all securities of the company consistently, but its inputs are hard to observe. The reduced-form model treats default as a random event with an intensity calibrated from market spreads of similar securities; it fits prices well but does not explain the cause.', ['asset value vs intensity', 'explains vs fits', 'inputs']],
      ['Why does risk-neutral pricing discount risky cash flows with the riskless rate?', 'Because the probabilities are modified: the risk-neutral default probability contains the reward for risk, so it exceeds the actual one. The premium is thus in the numerator instead of the discount rate. If arbitrage or hedging is possible, the price obtained is valid in a world of risk-averse investors, too.', ['premium in the probability', 'higher than actual', 'no arbitrage']],
      ['What is the difference between a CDS and a total return swap?', 'The buyer of a CDS pays a premium and receives compensation only upon a credit event, while keeping interest rate risk and gains. In a total return swap it hands over the whole return, coupon and price change, in return for interest, so it gets rid of all market and credit risk, and also of the upside.', ['credit event only', 'whole return', 'upside']],
      ['When does the protection buyer suffer a counterparty loss?', 'When the reference entity has a credit event, the protection seller defaults as well, and the collateral does not cover the claim. If the seller has sold similar protection to many, or its business depends on the same industry, these events are positively related: wrong-way risk. Remedies: collateral, clearing, choice of counterparty.', ['three conditions', 'wrong-way risk', 'collateral, clearing']],
      ['Which position in a credit option protects the holder of a bond?', 'A long put on the bond’s price or a long call on its credit spread (or on a CDS). When credit quality deteriorates the price falls and the spread rises, so both gain. Compared with a CDS, the option requires a premium in advance but leaves the gain from an improvement.', ['put on price', 'call on spread', 'premium, upside kept']],
    ],
    probs: [
      ['Expected loss', 'One-year loan of 40 million at 8%, PD 3%, recovery 45%, exposure including interest. Expected loss, and loss in the event of default?', [
        ['Exposure', T`$$40\cdot 1.08 = 43.2$$`],
        ['Expected', T`$$0.03\cdot 43.2\cdot 0.55 = 0.713$$`],
        ['At default', T`$$43.2\cdot 0.55 = 23.76\text{ million}$$`]]],
      ['Reduced form', 'One-year zero-coupon bond, face value 100, riskless rate 4%, default probability 6%, recovery 30%. Price and spread?', [
        ['Price', T`$$\frac{100}{1.04}(1 - 0.06\cdot 0.7) = 96.154\cdot 0.958 = 92.12$$`],
        ['Yield', T`$$100/92.12 - 1 = 8.56\%$$`],
        ['Spread', T`$$4.56\%\ (\text{approximation: } 4.2\%)$$`]]],
      ['Swap payment', 'Notional 50 million, half-yearly, fixed 3.6%, floating 4.2% for the period. Net payment, from whom to whom?', [
        ['Fixed', T`$$50\cdot 3.6\%/2 = 0.90$$`],
        ['Floating', T`$$50\cdot 4.2\%/2 = 1.05$$`],
        ['Net', 'the receiver of the fixed rate pays 0.15 million to the payer']]],
      ['CDS cash flows', 'Notional 30 million, premium 160 bp, quarterly. The company defaults after two and a half years; the bond is worth 35. Payments?', [
        ['Quarterly', T`$$30\cdot 1.6\%/4 = 0.12\text{ million}$$`],
        ['Paid altogether', T`$$10\cdot 0.12 = 1.2$$`],
        ['Received', T`$$30\cdot 0.65 = 19.5\text{ million}$$`]]],
      ['Mark-to-market', 'Protection bought for five years at 90 bp, notional 20 million. A year later the four-year premium is 140 bp, value of a yearly payment of 1 (risky annuity) 3.6. Gain?', [
        ['Difference', T`$$140 - 90 = 50\text{ bp} = 0.5\%\cdot 20 = 0.10\text{ million a year}$$`],
        ['Present value', T`$$0.10\cdot 3.6 = 0.36\text{ million gain}$$`]]],
    ],
    mcq: [
      ['Spread 2.4%, recovery 40%. Implied default probability about:', ['4%', '2.4%', '6%', '1%'], 0, '2.4/0.6.'],
      ['Reduced-form models take default probability from:', ['market prices of similar securities', 'the volatility of assets', 'the leverage ratio', 'the management’s statements'], 0, 'They do not explain why default happens, but read the probability from spreads. Volatility and leverage belong to structural models.'],
      ['The risk-neutral default probability compared with the actual one is usually:', ['higher', 'lower', 'the same', 'negative'], 0, 'It also contains a compensation for risk, so it overstates the actual frequency.'],
      ['The fixed-rate payer in a swap gains if:', ['rates rise', 'rates fall', 'nothing changes', 'credit spreads narrow'], 0, 'The payer pays a fixed amount and receives the floating rate, which is now higher.'],
      ['At the start the value of a plain vanilla swap is:', ['about zero', 'equal to the notional', 'the fixed rate', 'always positive for the payer'], 0, 'The fixed rate is chosen so that both sides are worth the same. Later the value may go in either direction.'],
      ['Which is a funded credit derivative?', ['credit-linked note', 'CDS', 'total return swap', 'CDS index'], 0, 'The investor pays the full amount on purchase. In the other cases money only flows in the event of a loss or change in value.'],
      ['If the CDS spread widens after the purchase of protection, the buyer:', ['gains', 'loses', 'is unaffected', 'must terminate'], 0, 'Protection bought cheaply has become dearer and can be sold at a gain.'],
      ['A CDS index with 125 names and a notional of 500 million; one default, 25% recovery. Payment:', ['3.0 million', '4.0 million', '1.0 million', '375 million'], 0, '4 · 0.75.'],
      ['The holder of a bond who wants protection buys:', ['a call on the credit spread', 'a put on the credit spread', 'a call on the bond’s price', 'more of the bond'], 0, 'It pays when the spread rises, that is, when the bond loses value.'],
      ['Novation means:', ['a third party takes over the contract', 'a new credit event', 'payment in kind', 'physical settlement'], 0, 'All parties must agree, and the party leaving is released from its obligations.'],
      ['In a plain option, counterparty risk is borne by:', ['the buyer', 'the writer', 'both equally', 'nobody'], 0, 'The buyer has paid already and now depends on the writer’s payment. The writer has nothing left to demand.'],
      ['In a total return swap the protection buyer gives up:', ['the entire return of the asset', 'only the coupon', 'only losses', 'its voting rights only'], 0, 'Coupons and changes in value both pass to the other side, not just the default risk.'],
    ],
    sum: {
      formulas: [['expected loss', T`$PD\cdot EAD\cdot(1-RR)$`, ''], ['risky bond', T`$\frac{K}{1+r}(1-\lambda(1-RR))$`, 'one period'], ['spread', T`$s\approx\lambda(1-RR)$`, ''], ['swap rate', T`$\frac{\sum D_i f_i}{\sum D_i}$`, ''], ['CDS mark-to-market', T`$(s_1 - s_0)\cdot A\cdot N$`, 'A: risky annuity']],
      mistakes: [['Default probability from the spread = actual frequency.', 'It contains a risk premium.'], ['CDS = option.', 'It resembles one, but it is triggered automatically, and paid for continuously.'], ['Swap notional = amount at risk.', 'Only the net difference.'], ['Protection bought: risk gone.', 'It has been replaced by the seller’s.']],
      terms: [['ISDA', 'organisation of the derivatives market, author of the standard agreement'], ['novation', 'assignment of a contract to a third party'], ['OIS', 'overnight indexed swap'], ['first-to-default', 'basket CDS triggered by the first default'], ['on-the-run', 'latest, most liquid series'], ['price revelation', 'publicly observable prices give information']],
      goals: [['Reduced-form model', '<a href="#cd-red">Part 1</a>, T1–T2, P1–P2'], ['Interest rate swaps', '<a href="#cd-irs">Part 2</a>, P3'], ['CDS, TRS', '<a href="#cd-cds">Part 3</a>, T3, P4–P5'], ['Options, CLN, index, risks', '<a href="#cd-risk">Part 4</a>, T4–T5']],
      note: 'Previous: <a href="#/caia1sp/structuring">Introduction to Structuring</a>. Next: <a href="#/caia1sp/cdo">CDO Structuring of Credit Risk</a>.',
    },
    defs: { s: ['Credit spread', ''], l: ['Default probability (intensity)', 'Risk-neutral, per year.'], RR: ['Recovery rate', ''], PD: ['Probability of default', ''], EAD: ['Exposure at default', ''], EL: ['Expected loss', ''], K: ['Face value; in swaps: the swap rate', ''], r: ['Riskless rate', ''], D: ['Discount factor', ''], f: ['Forward rate', ''], A: ['Risky annuity', 'Present value of a yearly payment of 1 until default.'], N: ['Notional', ''], S: ['Probability of survival', ''], q: ['Probability of default in the given year', ''], t: ['Year', ''] },
    symbols: [['s', 's'], ['s_0', 's'], ['s_1', 's'], [T`\lambda`, 'l'], ['RR', 'RR'], ['PD', 'PD'], ['EAD', 'EAD'], ['EL', 'EL'], ['K', 'K'], ['r', 'r'], ['D_i', 'D'], ['D_t', 'D'], ['f_i', 'f'], ['A', 'A'], ['N', 'N'], ['S_t', 'S'], ['q_t', 'q'], ['t', 't']],
    terms: [['wrong-way risk', 'Exposure grows exactly when the counterparty weakens.'], ['basis', 'Difference between the price of a hedge and that of the hedged asset.'], ['synthetic securitisation', 'Transfer of the risk of loans by derivatives, without selling the loans.'], ['collateral', 'Security provided for the obligation.'], ['mark-to-market', 'Valuation at current market prices.'], ['moratorium', 'Suspension of payments by a state.']],
  });
})();
