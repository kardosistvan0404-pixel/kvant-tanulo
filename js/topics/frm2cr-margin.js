/* FRM Part II · Credit Risk · Margin and Settlement
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const sg = x => (x < 0 ? '−' : '') + n1(Math.abs(x));
  function vizCsa(root) {
    const f = frame(root, 'Calculating a margin call', 'Amounts in million, from our point of view.');
    const V = slider(f.ctr, { label: 'Value of the portfolio for us', min: -40, max: 60, step: 0.1, value: 26.3, format: sg }, upd);
    const K = slider(f.ctr, { label: 'Threshold (both sides)', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const I = slider(f.ctr, { label: 'Initial margin due to us', min: 0, max: 20, step: 1, value: 0, format: n0 }, upd);
    const H = slider(f.ctr, { label: 'Margin already held (+) or posted (−)', min: -30, max: 40, step: 0.5, value: 12, format: sg }, upd);
    const M = slider(f.ctr, { label: 'Minimum transfer amount', min: 0, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Rounding to multiples of', min: 0.1, max: 1, step: 0.1, value: 0.5, format: n1 }, upd);
    function upd() {
      const req = Math.max(V.value - K.value, 0) - Math.max(-V.value - K.value, 0) + I.value, d = req - H.value, ok = Math.abs(d) >= M.value && Math.abs(d) > 1e-9, c = ok ? Math.sign(d) * Math.ceil(Math.abs(d) / r.value - 1e-9) * r.value : 0, un = Math.max(0, V.value - H.value - c);
      const L = [['Value', V.value, MUTED], ['Margin required', req, C4], ['Margin held', H.value, C1], ['Call', c, C2]], m = Math.max(...L.map(x => Math.abs(x[1])), 1);
      f.plot.innerHTML = bars(L.map(x => ({ label: x[0], off: x[1] < 0 ? 50 + 50 * x[1] / m : 50, w: 50 * Math.abs(x[1]) / m, color: x[2], text: sg(x[1]) })));
      f.out.innerHTML = `<span>${!ok ? `<b>No transfer</b>${Math.abs(d) > 1e-9 ? ': below the minimum transfer amount' : ''}` : c > 0 ? `We demand <b>${n1(c)} million</b>` : `We have to deliver <b>${n1(-c)} million</b>`}</span><span>Exposure not covered afterwards: <b>${n1(un)} million</b></span>`;
      explain(f.calc, [
        ['Margin required (credit support amount):', T`\max(${F(V.value, 1)} - ${F(K.value, 0)},0) - \max(${F(-V.value, 1)} - ${F(K.value, 0)},0) + ${F(I.value, 0)} = ${F(req, 1)}`],
        ['Minus margin already held:', T`${F(req, 1)} - ${FP(H.value, 1)} = ${F(d, 1)}`],
        ['Compare with the minimum transfer amount, then round up.', T`${F(Math.abs(d), 1)}\ ${Math.abs(d) >= M.value ? T`\ge` : T`\lt`}\ ${F(M.value, 1)}\Rightarrow ${F(c, 1)}`],
      ]);
    }
    upd();
  }

  function vizHc(root) {
    const f = frame(root, 'Haircuts', 'How much of a security has to be delivered for a claim?');
    const c = slider(f.ctr, { label: 'Margin required (million)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Haircut of the security', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Additional currency haircut', min: 0, max: 0.2, step: 0.01, value: 0, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the security (a year)', min: 0.01, max: 0.6, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const t = h.value + x.value, A = c.value / (1 - t), s = v.value * Math.sqrt(10 / 250), need = 2.326 * s, R = [['Government bond, 1 year', 0.01], ['Government bond, 10 years', 0.04], ['Corporate bond, 10 years', 0.08], ['Shares (main index), gold', 0.15]];
      f.plot.innerHTML = bars([{ label: 'Market value to deliver', off: 0, w: 100 * A / (c.value / 0.4), color: C1, text: n2(A) }, { label: 'Counted as margin', off: 0, w: 100 * c.value / (c.value / 0.4), color: C4, text: n2(c.value) }]) + table(['Regulatory standard haircuts (examples)', ''], R.map(r => [r[0], p0(r[1])]));
      f.out.innerHTML = `<span>99% price fall in ten days: <b>${p1(need)}</b></span><span>Haircut <b>${t >= need ? 'sufficient' : 'too small'}</b></span>`;
      explain(f.calc, [
        ['To deliver:', T`\frac{${F(c.value, 0)}}{1 - ${F(t, 2)}} = ${F(A, 2)}`],
        ['A haircut should cover a fall in price until the sale:', T`2.326\cdot ${P(v.value, 0)}\cdot\sqrt{10/250} = ${P(need, 1)}`],
        ['A haircut protects against volatility of the security, not against its default. Bonds of the counterparty itself are unsuitable.', null],
      ]);
    }
    upd();
  }

  function vizMpr(root) {
    const f = frame(root, 'Margin period of risk', 'Value from the last margin received until close-out.');
    const s = slider(f.ctr, { label: 'Volatility of the portfolio (million a year)', min: 1, max: 50, step: 1, value: 20, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Margin period of risk (business days)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Initial margin (million)', min: 0, max: 30, step: 0.5, value: 0, format: n1 }, upd);
    function upd() {
      const g = k => s.value * Math.sqrt(k / 250), S = g(d.value), z = i.value / S, phi = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), EE = S * phi - i.value * (1 - normCdf(z)), E1 = s.value * 0.3989, X = linspace(0, 30, 60);
      draw(f.plot, { height: 180, x: { domain: [0, 30], label: 'Business days since the last margin', format: n0 }, y: { domain: [0, g(30) * 2.6], label: 'Possible rise in value (million)', format: n0 }, legend: [{ label: '99% quantile', color: C2 }, { label: 'initial margin', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, 2.326 * g(x)]), color: C2, width: 3 }, { type: 'hline', value: i.value, color: C1 }, { type: 'vline', value: d.value, color: MUTED }] });
      f.out.innerHTML = `<span>99% need: <b>${n1(2.326 * S)} million</b></span><span>Expected exposure: <b>${n2(EE)} million</b> (without margin after one year ${n1(E1)})</span>`;
      explain(f.calc, [
        ['Rise in value until close-out:', T`2.326\cdot ${F(s.value, 0)}\cdot\sqrt{${F(d.value, 0)}/250} = ${F(2.326 * S, 1)}`],
        ['The days are used up by: last valuation and call, delivery or dispute, grace period, close-out, replacement.', null],
        ['Variation margin covers what has already happened, initial margin what may still happen until the end.', null],
      ]);
    }
    upd();
  }

  function vizRat(root) {
    const f = frame(root, 'Threshold linked to the rating', 'Portfolio worth −45 million for the bank (we owe).');
    const T0 = [['AAA', 50], ['AA', 30], ['A', 15], ['BBB', 5], ['BB', 0]]; let k = 2; T0.forEach((t, i) => button(f, t[0], () => { k = i; upd(); }));
    const v = slider(f.ctr, { label: 'We owe (million)', min: 0, max: 100, step: 5, value: 45, format: n0 }, upd);
    function upd() {
      const m = T0.map(t => Math.max(0, v.value - t[1]));
      f.plot.innerHTML = bars(T0.map((t, i) => ({ label: `${t[0]} (threshold ${t[1]})`, off: 0, w: 100 * m[i] / 100, color: i === k ? C2 : MUTED, text: n0(m[i]) })));
      f.out.innerHTML = `<span>To be posted with rating ${T0[k][0]}: <b>${n0(m[k])} million</b></span>${k < 4 ? `<span>After a downgrade additionally: <b>${n0(m[k + 1] - m[k])} million</b></span>` : ''}`;
      explain(f.calc, [['The bank must find cash when its situation is worst. AIG had to post more than 20 billion after downgrades in 2008. Regulators therefore demand that such outflows be covered by liquidity reserves.', null]]);
    }
    upd();
  }

  function vizReu(root) {
    const f = frame(root, 'What happens to margin posted if the receiver fails?', 'We have posted margin with a bank that then becomes insolvent.');
    const o = slider(f.ctr, { label: 'We owe the bank (value of contracts, million)', min: 0, max: 50, step: 1, value: 30, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Margin we posted', min: 0, max: 80, step: 1, value: 42, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery in insolvency', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const ex = Math.max(0, m.value - o.value), L = ex * (1 - r.value), w = Math.max(m.value, 1);
      f.plot.innerHTML = bars([{ label: 'Margin posted', off: 0, w: 100 * m.value / w, color: MUTED, text: n0(m.value) }, { label: 'Offset against our debt', off: 0, w: 100 * Math.min(o.value, m.value) / w, color: C1, text: n0(Math.min(o.value, m.value)) }, { label: 'Excess at risk (reused)', off: 100 * Math.min(o.value, m.value) / w, w: 100 * ex / w, color: C2, text: n0(ex) }]);
      f.out.innerHTML = `<span>Loss if margin was reused: <b>${n1(L)} million</b></span><span>If segregated: <b>0</b></span>`;
      explain(f.calc, [
        ['Excess over our debt:', T`${F(m.value, 0)} - ${F(o.value, 0)} = ${F(ex, 0)};\quad \text{loss } ${F(ex, 0)}\cdot ${F(1 - r.value, 2)} = ${F(L, 1)}`],
        ['Rehypothecation: the receiver uses the securities itself, for example to post margin elsewhere. This makes funding cheaper for all, but increases dependence between banks. Initial margin must be segregated according to the rules, since it is always excess.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/margin', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 11',
    title: 'Margin and Settlement',
    lead: 'Margin converts credit risk into something else. Not into nothing: into work, into liquidity needs, into disputes about valuations and into a few remaining days of uncertainty. Whoever understands the annex to the ISDA agreement understands what the risk has been exchanged for.',
    tex: T`\text{call} = \max(V - \htmlClass{c-beta}{K}, 0) - \max(-V - K, 0) + \htmlClass{c-prem}{IM} - \text{held}`,
    legend: [['c-beta', 'threshold: unsecured credit'], ['c-prem', 'initial margin: extra security']],
    story: [
      ['mg-csa', '<rect x="28" y="6" width="64" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M40 20 H80 M40 32 H80 M40 44 H60" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="46" r="7" fill="var(--hero-accent)"/>', 'Credit support annex', 'Rules of the exchange'],
      ['mg-thr', '<path d="M10 40 H110" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="8 5"/><path d="M10 54 L30 46 L46 50 L64 26 L82 32 L108 12" fill="none" stroke="currentColor" stroke-width="5"/>', 'Thresholds', 'From when is margin due?'],
      ['mg-hc', '<rect x="14" y="14" width="40" height="40" fill="currentColor"/><rect x="66" y="24" width="40" height="30" fill="currentColor"/><path d="M66 14 H106 V24 H66 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 3"/>', 'Haircuts', 'Less than market value'],
      ['mg-reh', '<circle cx="20" cy="32" r="11" fill="currentColor"/><circle cx="60" cy="32" r="11" fill="currentColor"/><circle cx="100" cy="32" r="11" fill="currentColor"/><path d="M32 32 H47 M72 32 H87" stroke="var(--hero-accent)" stroke-width="6"/>', 'Rehypothecation', 'Passing margin on'],
    ],
    secs: [
      ['mg-theory', '0. Theory', 'Security, day by day', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Variation margin</b><p>Covers the current value; both sides.</p></div>
<div><b>Initial margin</b><p>Additional buffer for the time until close-out (independent amount).</p></div>
<div><b>Threshold</b><p>Amount up to which no margin is demanded.</p></div>
<div><b>Minimum transfer amount</b><p>Smaller sums are not transferred.</p></div>
<div><b>Haircut</b><p>Discount from the market value of securities.</p></div>
<div><b>Valuation agent</b><p>The party that calculates values and calls for margin.</p></div>
<div><b>Segregation</b><p>Margin is kept separately from the receiver’s assets.</p></div>
<div><b>Rehypothecation</b><p>The receiver may use margin itself.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Exchanges have collected margin since the nineteenth century. In OTC trading it spread in the 1990s after several bank failures, first voluntarily. Since 2016 the BCBS-IOSCO rules have made it compulsory for large participants: variation margin without a threshold, initial margin segregated. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: settle debts at once instead of trusting</h3>
<p>If every change in value were paid immediately, nobody would ever owe anybody anything. In reality there are steps, exceptions and days in between. All parameters of an agreement describe how far one deviates from this ideal, in order to save effort or liquidity.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Both sides value equally.</b> With exotic products differences and disputes are normal.</p>
<p><b>2. Collateral can be sold.</b> Particularly in a crisis prices fall, when many sell.</p>
<p><b>3. Collateral is independent of the counterparty.</b> Otherwise it is worth nothing on the day of need.</p>
</div>`],
      ['mg-csa', '1. Credit support annex', 'Rules of the exchange', T`
<table class="t"><thead><tr><th>Type</th><th>Who posts?</th><th>Typical</th></tr></thead><tbody>
<tr><td>No CSA</td><td>nobody</td><td>companies without liquidity reserves</td></tr>
<tr><td>Two-way CSA</td><td>both; often low thresholds</td><td>between banks</td></tr>
<tr><td>One-way CSA</td><td>only one side</td><td>states, supranational institutions receive but do not post; hedge funds post additional margin</td></tr>
</tbody></table>
<deal dealCsa>
<viz vizCsa>
<h3>Dispute and reconciliation</h3>
<p>If the parties disagree, the undisputed amount is transferred first. Then portfolios are compared trade by trade; often a trade is missing, or curves were taken at different times. If differences remain, quotations are obtained from third parties. Regular reconciliation prevents surprises.</p>`],
      ['mg-thr', '2. Thresholds', 'From when is margin due?', T`
<viz vizRat>
<viz vizMpr>`],
      ['mg-hc', '3. Haircuts', 'Less than market value', T`
<viz vizHc>
<p>Cash is by far the most frequent collateral for variation margin, followed by government bonds. The remuneration of cash is usually the overnight rate, hence discounting at the same rate.</p>`],
      ['mg-reh', '4. Rehypothecation', 'Passing margin on', T`
<viz vizReu>
<table class="t"><thead><tr><th>Risk created by margin</th><th>Example</th></tr></thead><tbody>
<tr><td>Market risk</td><td>value rises between the last call and close-out</td></tr>
<tr><td>Operational risk</td><td>missed call, trade not recorded, incorrect account</td></tr>
<tr><td>Legal risk</td><td>court does not recognise the claim to collateral</td></tr>
<tr><td>Liquidity risk</td><td>collateral cannot be sold without a discount</td></tr>
<tr><td>Funding liquidity risk</td><td>solvent party cannot find the cash for a call in time</td></tr>
<tr><td>Currency risk</td><td>collateral in another currency</td></tr>
</tbody></table>
<h3>Rules for uncleared derivatives</h3>
<ul><li>Variation margin daily, threshold zero, minimum transfer amount at most 500,000 euros.</li><li>Initial margin: 99%, ten days, both sides, segregated, no reuse (narrow exceptions); threshold up to 50 million.</li><li>Exempt: many non-financial companies, central banks, physically settled currency forwards.</li></ul>
<p>Effect on exposure over time: <a href="#/frm2cr/exposure">Exposure</a>. Futures margins: <a href="#/frm1fmp/clearing">Central clearing (Part I)</a>.</p>`],
      ['mg-prac', 'In practice', 'A day in the margin department', T`
<ol class="steps">
<li><b>Close of day</b><span class="who">system</span><p>Portfolios valued at 18:00.</p></li>
<li><b>Calculate</b><span class="who">valuation agent</span><p>26.3 − 10 − 12 = 4.3 million.</p></li>
<li><b>Check minimum, round</b><span class="who">system</span><p>4.5 million.</p></li>
<li><b>Send the call</b><span class="who">margin department</span><p>By 10:00 the next day.</p></li>
<li><b>Agree or dispute</b><span class="who">counterparty</span><p>Accepts 3.8, disputes 0.7 million.</p></li>
<li><b>Transfer</b><span class="who">operations</span><p>3.8 million in cash the same day.</p></li>
<li><b>Reconcile</b><span class="who">margin department</span><p>One swaption valued with a different volatility.</p></li>
<li><b>Escalate</b><span class="who">credit risk</span><p>If a call remains unpaid for two days: notice of default.</p></li>
</ol>`],
    ],
    deals: { dealCsa: { w: 740, h: 220, aria: 'Two-way margin agreement', nodes: { A: { x: 110, y: 90, label: 'Party A', sub: 'valuation agent', kind: 'me', w: 150 }, B: { x: 625, y: 90, label: 'Party B', sub: 'contracts in loss', kind: 'bank', w: 150 } }, edges: [{ from: 'B', to: 'A', label: 'margin (cash, bonds)', color: 'c1', lane: 1 }, { from: 'A', to: 'B', label: 'interest on cash, coupons', color: 'c4', lane: 1 }], caption: 'Margin does not belong to the receiver economically: it pays interest on cash and passes on coupons. If the value turns, margin flows back.' } },
    viz: { vizCsa, vizRat, vizMpr, vizHc, vizReu },
    qa: [
      ['Explain the most important terms of a credit support annex.', 'The threshold is the exposure up to which no margin is demanded. Initial margin or independent amount is additional security. The minimum transfer amount prevents small transfers; amounts are rounded. Eligible collateral and haircuts, currency, interest, valuation agent, frequency of calls and possibly dependence on ratings are fixed as well.', ['threshold', 'initial margin', 'minimum transfer, haircut']],
      ['Distinguish one-way and two-way agreements.', 'In a two-way agreement both sides post margin if the value turns against them; this is usual between banks. In a one-way agreement only one party does so, for example a hedge fund to its bank, or a bank to a sovereign or supranational customer. The party that receives but never posts has the advantage; the other has more risk and funding costs.', ['both', 'only one', 'sovereigns, hedge funds']],
      ['Which risks remain or arise in spite of margin?', 'Market risk during the margin period of risk, operational risks such as missed calls and wrong valuations, legal risk concerning enforceability, liquidity risk when selling securities, currency risk, and funding liquidity risk for the party that must post. Margin thus converts counterparty risk into other risks.', ['period of risk', 'operational, legal', 'funding']],
      ['What do rehypothecation and segregation mean?', 'With rehypothecation the receiver may reuse collateral, which lowers funding costs but means that excess collateral is lost if the receiver fails. With segregation it is held separately or by a third party and is protected, but cannot be used for funding. Variation margin is normally reused, initial margin must be segregated according to regulation.', ['reuse', 'excess at risk', 'initial margin segregated']],
      ['Why are thresholds linked to ratings dangerous?', 'They promise the partner more security as credit quality falls. For the downgraded party a large amount of cash becomes due at the worst time, precisely when funding is expensive or unavailable. This can accelerate default. In addition ratings react late, so that protection comes too late for the partner. This is a cliff effect.', ['cash need on downgrade', 'accelerates default', 'late ratings']],
    ],
    probs: [
      ['Margin call (3 points)', 'Value for us 26.3 million, threshold 10, held 12, minimum transfer 1, rounding 0.5. Call? Uncovered exposure afterwards?', [
        ['Required', T`$$26.3 - 10 = 16.3$$`],
        ['Call', T`$$16.3 - 12 = 4.3 \to 4.5$$`],
        ['Uncovered', T`$$26.3 - 16.5 = 9.8$$`]]],
      ['Return (2 points)', 'The next day the value falls to 21.0 million, held 16.5. What happens?', [
        ['Required', T`$$11.0$$`],
        ['Return', T`$$16.5 - 11.0 = 5.5\ \text{million back to the counterparty}$$`]]],
      ['Haircut (2 points)', 'Margin required 20 million, delivered in corporate bonds with a haircut of 8% in a foreign currency (additional 8%). Market value?', [
        ['Value', T`$$20/(1 - 0.16) = 23.8\ \text{million}$$`]]],
      ['Period of risk (3 points)', 'Portfolio volatility 20 million a year, ten days. Initial margin for 99%? Expected exposure with variation margin but no initial margin?', [
        ['σ', T`$$20\sqrt{10/250} = 4.0$$`],
        ['Initial margin', T`$$2.326\cdot 4 = 9.3\ \text{million}$$`],
        ['Expected', T`$$0.399\cdot 4 = 1.6\ \text{million}$$`]]],
      ['Reuse (2 points)', 'We owe the bank 30 million and have posted 42 million, of which 12 as initial margin. The bank fails, recovery 40%. Loss with reuse and with segregation?', [
        ['Reuse', T`$$12\cdot 0.6 = 7.2\ \text{million}$$`],
        ['Segregated', '0: initial margin is returned.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Talma has a two-way CSA with Bank Uvek: threshold for A-rated parties 15 million, for BBB 5, for BB 0; minimum transfer 0.5; cash only. Contracts are worth −32 million for Talma, which has posted 17 million. Talma is rated A. This morning it was downgraded to BBB. Uvek reuses margin. The parties also disagree by 3 million on the value of a long-dated swaption.</p>',
    mcq: [
      ['Case: because of the downgrade Talma must additionally post:', ['10 million', '5 million', '15 million', '32 million'], 0, 'Required 32 − 5 = 27, posted 17.'],
      ['Case: this mechanism harms Talma since:', ['cash is demanded precisely when funding becomes more difficult', 'the value of contracts falls', 'the threshold rises', 'margin earns no interest'], 0, 'It is a cliff effect that may accelerate a crisis.'],
      ['Case: with the disagreement the usual procedure is:', ['to transfer the undisputed amount first, then reconcile portfolios', 'to pay nothing until agreement is reached', 'to terminate all contracts at once', 'to let the regulator decide'], 0, 'This way the greater part of the exposure is covered.'],
      ['Case: if Uvek fails after the transfer, Talma loses:', ['nothing, because margin of 27 is less than its debt of 32 million', '27 million', '10 million', '16.2 million'], 0, 'Margin is offset against the debt; only excess would be at risk.'],
      ['A value of 8 million with a threshold of 10 million leads to:', ['no margin call', 'a call of 8 million', 'a call of 2 million', 'a return of 2 million'], 0, 'Exposure below the threshold remains unsecured.'],
      ['The minimum transfer amount serves to:', ['avoid effort for small amounts', 'increase security', 'compensate for price fluctuations of collateral', 'reduce the threshold'], 0, 'It increases exposure slightly in exchange for less work.'],
      ['Initial margin covers:', ['possible changes in value between the last call and close-out', 'the current value', 'the haircut', 'the coupon'], 0, 'The current value is covered by variation margin.'],
      ['With a haircut of 20%, securities worth 50 million count as:', ['40 million', '60 million', '62.5 million', '50 million'], 0, '50 · 0.8.'],
      ['Which collateral is the least suitable?', ['Shares of the counterparty itself', 'Cash', 'Short-term government bonds', 'Gold'], 0, 'They lose their value exactly on default: wrong-way risk.'],
      ['A sovereign that receives margin but does not post any has:', ['a one-way agreement in its favour', 'a two-way agreement', 'no agreement', 'initial margin'], 0, 'The bank bears funding costs, since it posts margin for its hedge.'],
      ['Segregated margin:', ['is protected if the receiver fails, but cannot be used for funding', 'may be reused', 'earns the CDS spread', 'is only possible in cash'], 0, 'That is why initial margin is expensive (MVA).'],
      ['The margin period of risk for bilateral contracts is typically assumed to be:', ['about ten business days', 'one hour', 'one year', 'zero'], 0, 'It includes delays, grace periods and replacement of contracts.'],
    ],
    sum: {
      formulas: [['margin required', T`$\max(V-K,0)-\max(-V-K,0)+IM$`, ''], ['to deliver', T`$C/(1-h)$`, 'haircut h'], ['initial margin', T`$2.326\,\sigma\sqrt{\tau}$`, '99%'], ['excess at risk', 'posted − owed', 'reuse']],
      mistakes: [['Threshold reached: whole value demanded.', 'Only the excess.'], ['Haircut multiplied instead of divided.', 'C/(1 − h).'], ['Margin removes risk.', 'It converts it.'], ['Variation margin always lost if the receiver fails.', 'Offset against the debt.']],
      terms: [['CSA', 'credit support annex'], ['eligible', 'accepted as collateral'], ['swaption', 'option on a swap'], ['supranational', 'for example World Bank'], ['cliff effect', 'sudden need when a limit is passed']],
      goals: [['CSA, calculation, disputes', '<a href="#mg-csa">Part 1</a>, T1, T2, P1, P2'], ['Thresholds, ratings, period of risk', '<a href="#mg-thr">Part 2</a>, T5, P4'], ['Haircuts', '<a href="#mg-hc">Part 3</a>, P3'], ['Reuse, segregation, risks, rules', '<a href="#mg-reh">Part 4</a>, T3, T4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/netting">Netting, Close-Out and Related Aspects</a>. Next: <a href="#/frm2cr/exposure">Future Value and Exposure</a>.',
    },
    defs: { V: ['Value of the portfolio for us', ''], K: ['Threshold', ''], IM: ['Initial margin', ''], s: ['Volatility of the portfolio', ''], tau: ['Margin period of risk', ''] },
    symbols: [['V', 'V'], ['K', 'K'], ['IM', 'IM']],
    terms: [['close-out', 'Termination and settlement of all contracts after default.'], ['valuation agent', 'Party that calculates values and margin.'], ['overnight rate', 'Interest rate for money lent until the next day.']],
  });
})();
