/* FRM Part II · Credit Risk · The Credit Transfer Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizOtd(root) {
    const f = frame(root, 'Buy and hold, or originate to distribute?', 'Bank with 10 million of capital; capital requirement 8% of loans held.');
    const k = slider(f.ctr, { label: 'Share of loans kept', min: 0.05, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    const fe = slider(f.ctr, { label: 'Fee per loan granted', min: 0, max: 0.03, step: 0.001, value: 0.008, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Interest margin on loans kept', min: 0, max: 0.05, step: 0.001, value: 0.018, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss rate of the year (all loans)', min: 0, max: 0.1, step: 0.0025, value: 0.0075, format: p2 }, upd);
    const w = slider(f.ctr, { label: 'Share that cannot be sold (market closed)', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const C = 10, vol = C / 0.08 / k.value, held = vol * (k.value + (1 - k.value) * w.value), inc = vol * fe.value + held * m.value, loss = held * l.value, H = C / 0.08, bh = H * (fe.value + m.value - l.value), r = (inc - loss) / C, cap = C / held;
      f.plot.innerHTML = table(['Million', 'Buy and hold', 'Originate to distribute'], [['Loans granted', n0(H), n0(vol)], ['Loans on the balance sheet', n0(H), n0(held)], ['Fees', n1(H * fe.value), n1(vol * fe.value)], ['Margin', n1(H * m.value), n1(held * m.value)], ['Losses', n1(H * l.value), n1(loss)], ['Return on capital', h1(bh / C), h1(r)], ['Capital / loans held', '8.0%', p1(cap)]], [5]);
      f.out.innerHTML = `<span>Return: <b>${h1(bh / C)}</b> against <b>${h1(r)}</b></span>${w.value > 0 && cap < 0.0799 ? '<span><b>Capital no longer sufficient</b></span>' : ''}`;
      explain(f.calc, [
        ['Volume possible with the same capital:', T`\frac{10}{0.08\cdot ${F(k.value, 2)}} = ${F(vol, 0)}`],
        ['The model turns capital over quickly. Its weak point: if investors stop buying, loans remain in the warehouse (pipeline risk). Set “cannot be sold” to 30%.', null],
        ['And whoever sells everything has less reason to look closely at the borrower.', null],
      ]);
    }
    upd();
  }

  function vizTec(root) {
    caseLab(root, 'Which technique fits?', 'Bank looking for a remedy for a credit concentration.', [
      ['The loan contract contains the right to demand collateral if the rating falls below BBB.', 0, 'Traditional: covenants, triggers', 'It protects in case of deterioration, before default.'],
      ['The bank wants to keep the customer relationship but transfer the default risk without telling the customer.', 1, 'Credit derivative', 'With a CDS the loan stays on the balance sheet; the customer is not informed.'],
      ['The bank wants liquidity and capital relief for 3,000 loans to small companies.', 2, 'Securitisation', 'Pooled and sold via an entity.'],
      ['A single loan of 400 million is too large from the beginning.', 3, 'Syndication or loan sale', 'Several banks share it when it is granted.'],
      ['Two banks offset mutual derivative claims.', 0, 'Traditional: netting', 'Bilateral agreement.'],
      ['The bank wants cheap long-term funding for mortgages and is willing to keep them on its balance sheet.', 4, 'Covered bond', 'No transfer of risk, but double security for investors.'],
    ], ['Traditional clause', 'Credit derivative', 'Securitisation', 'Syndication or loan sale', 'Covered bond']);
  }

  function vizFtd(root) {
    const f = frame(root, 'First-to-default', 'Basket of similar companies. Payment on the first default; one factor, 4,000 scenarios.');
    let sd = 1; button(f, 'New simulation', () => { sd++; upd(); });
    const n = slider(f.ctr, { label: 'Companies in the basket', min: 2, max: 10, step: 1, value: 4, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'PD of each over the term', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.95, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const R = rng(sd * 3), k = (() => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (normCdf(m) < p.value) a = m; else b = m; } return (a + b) / 2; })(), c = Array(n.value + 1).fill(0); for (let s = 0; s < 4000; s++) { const m = normal(R), pm = normCdf((k - Math.sqrt(r.value) * m) / Math.sqrt(1 - r.value)); let d = 0; for (let i = 0; i < n.value; i++) if (R() < pm) d++; c[d]++; } const P1 = 1 - c[0] / 4000, P2 = 1 - (c[0] + c[1]) / 4000;
      f.plot.innerHTML = bars(c.map((x, i) => ({ label: `${i} default${i === 1 ? '' : 's'}`, off: 0, w: 100 * x / 4000, color: i === 0 ? C1 : i === 1 ? C4 : C2, text: p1(x / 4000) })));
      f.out.innerHTML = `<span>First-to-default pays with probability <b>${p1(P1)}</b></span><span>Second-to-default: <b>${p1(P2)}</b></span>`;
      explain(f.calc, [
        ['With independence:', T`1 - (1 - ${F(p.value, 2)})^{${n.value}} = ${P(1 - (1 - p.value) ** n.value, 1)}`],
        ['With perfect correlation only', T`${P(p.value, 0)}`],
        ['The buyer pays less than for separate protection for each; the seller gets a multiple of the premium for one company but bears only one default. High correlation makes first-to-default cheaper and second-to-default dearer.', null],
      ]);
    }
    upd();
  }

  function vizCln(root) {
    const f = frame(root, 'Asset-backed credit-linked note', 'Investor buys a note; the trust sells protection on a loan portfolio of 105 million.');
    const e = slider(f.ctr, { label: 'Money invested (million)', min: 5, max: 105, step: 5, value: 15, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Margin of the loans over the reference rate', min: 0.005, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Fee of the bank (financing side)', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Interest on the collateral', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss on the loans in the year', min: 0, max: 0.2, step: 0.0025, value: 0, format: p2 }, upd);
    function upd() {
      const inc = 105 * (m.value - a.value) + e.value * t.value, L = 105 * l.value, L1 = Math.min(L, e.value), y = (inc - L1) / e.value, L2 = L - L1, X = linspace(0, 0.2, 50), g = x => (inc - Math.min(105 * x, e.value)) / e.value;
      draw(f.plot, { height: 180, x: { domain: [0, 0.2], label: 'Loss on the loan portfolio', format: p0 }, y: { domain: [-1.05, Math.max(0.1, g(0)) * 1.15], label: 'Return of the note', format: h0 }, series: [{ type: 'line', data: X.map(x => [x, Math.max(-1, g(x))]), color: C1, width: 3 }, { type: 'hline', value: 0, color: MUTED }, { type: 'points', data: [[l.value, Math.max(-1, y)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Return: <b>${h1(Math.max(-1, y))}</b></span><span>Leverage: <b>${n1(105 / e.value)} times</b></span>${L2 > 0 ? `<span>Loss for the bank beyond this (gap risk): <b>${n1(L2)} million</b></span>` : ''}`;
      explain(f.calc, [
        ['Income of the year:', T`105\,(${F(m.value, 4)} - ${F(a.value, 4)}) + ${F(e.value, 0)}\cdot ${F(t.value, 3)} = ${F(inc, 3)}`],
        ['Return on the money invested:', T`\frac{${F(inc, 3)} - ${F(L1, 2)}}{${F(e.value, 0)}} = ${P(y, 1)}`],
        ['The investor only bears losses up to the money invested. Beyond this the bank is liable; it therefore liquidates the note early if values fall below a trigger.', null],
      ]);
    }
    upd();
  }

  function vizCov(root) {
    const f = frame(root, 'Covered bond or securitisation: what does the investor get?', 'Bank fails; pool of mortgages for 100 of bonds.');
    const o = slider(f.ctr, { label: 'Size of the pool at the time of failure', min: 60, max: 140, step: 5, value: 110, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loss on the pool', min: 0, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery from the bank’s insolvency estate', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Subordination of the securitisation (senior tranche)', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const P0 = o.value * (1 - l.value), cb = Math.min(100, P0) + Math.max(0, 100 - P0) * r.value, abs = 100 * Math.min(1, (1 - l.value) / (1 - s.value)), un = 100 * r.value;
      f.plot.innerHTML = bars([['Unsecured bank bond', un, MUTED], ['Covered bond', cb, C1], ['Senior tranche of a securitisation', abs, C4]].map(x => ({ label: x[0], off: 0, w: x[1], color: x[2], text: n1(x[1]) })));
      f.out.innerHTML = `<span>Covered bond: <b>${n1(cb)}</b> of 100</span><span>Senior tranche: <b>${n1(abs)}</b></span>`;
      explain(f.calc, [
        ['Covered bond, double security: first the pool, then a claim on the bank for the rest:', T`\min(100, ${F(P0, 1)}) + ${F(Math.max(0, 100 - P0), 1)}\cdot ${F(r.value, 2)} = ${F(cb, 1)}`],
        ['Securitisation: only the pool, but protected by lower tranches.', T`\min\left(1, \frac{${F(1 - l.value, 2)}}{${F(1 - s.value, 2)}}\right)\cdot 100 = ${F(abs, 1)}`],
        ['The pool of a covered bond is dynamic: the bank must replace bad loans. The disadvantage lies with depositors and other creditors: the best assets are gone.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/transfer', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 16',
    title: 'The Credit Transfer Markets',
    lead: 'For centuries banks granted loans and kept them until repayment. Then they learned to sell risk: first single loans, then whole pools, finally the pure default risk without the loan. This freed up capital, spread risk, and weakened the incentive to look closely. What has remained of it after 2008?',
    tex: T`\text{return} = \frac{\htmlClass{c-beta}{\text{fees} + \text{margin}} - \text{losses}}{\htmlClass{c-prem}{\text{capital tied up}}}`,
    legend: [['c-beta', 'income'], ['c-prem', 'released by transferring risk']],
    story: [
      ['tr-otd', '<rect x="8" y="22" width="26" height="22" fill="currentColor"/><path d="M36 33 H56 M50 26 L58 33 L50 40" stroke="var(--hero-accent)" stroke-width="5" fill="none"/><rect x="64" y="8" width="20" height="14" fill="currentColor"/><rect x="64" y="26" width="20" height="14" fill="currentColor"/><rect x="64" y="44" width="20" height="14" fill="currentColor"/><rect x="92" y="26" width="20" height="14" fill="currentColor"/>', 'Originate to distribute', 'Grant and sell'],
      ['tr-der', '<circle cx="26" cy="32" r="14" fill="currentColor"/><circle cx="94" cy="32" r="14" fill="currentColor"/><path d="M42 32 H78" stroke="var(--hero-accent)" stroke-width="6" stroke-dasharray="8 5"/>', 'Credit derivatives', 'Risk without the loan'],
      ['tr-clo', '<rect x="26" y="6" width="68" height="26" fill="currentColor"/><rect x="26" y="34" width="68" height="12" fill="currentColor" opacity=".55"/><rect x="26" y="48" width="68" height="9" fill="var(--hero-accent)"/>', 'CLOs', 'Funding from the market'],
      ['tr-cov', '<rect x="16" y="12" width="88" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><rect x="58" y="22" width="36" height="22" fill="var(--hero-accent)"/>', 'Covered bonds', 'Double security'],
    ],
    secs: [
      ['tr-theory', '0. Theory', 'Who should bear credit risk?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Originate</b><p>Find the borrower, examine and grant the loan.</p></div>
<div><b>Buy and hold</b><p>Traditional model: keep until maturity.</p></div>
<div><b>Originate to distribute (OTD)</b><p>Grant and pass on to investors.</p></div>
<div><b>Credit portfolio management</b><p>Unit that decides which risks stay in the house.</p></div>
<div><b>Funded, unfunded</b><p>The seller of protection pays in money or only promises.</p></div>
<div><b>CLO</b><p>Collateralised loan obligation: securitised company loans.</p></div>
<div><b>Synthetic</b><p>Risk is transferred with CDS, not by a sale.</p></div>
<div><b>Covered bond</b><p>Bank bond with a dedicated pool of mortgages.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1980s Latin American loans almost ruined several large American banks: they were unable to get rid of a known concentration. From this experience the market for loan sales arose, then credit derivatives and CLOs. By 2007 nominal CDS volume had grown to 60 trillion dollars. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separate granting from bearing</h3>
<p>A bank is good at finding and examining borrowers in its region. This does not mean that it should bear all the risk that results. A pension fund lacks access to borrowers but bears long-term risk easily.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Buyers understand what they are buying.</b> In 2007 they relied on ratings.</p>
<p><b>2. Risk is really transferred.</b> Many banks had promised liquidity to their vehicles or kept “super senior” tranches.</p>
<p><b>3. Markets stay open.</b> In August 2007 they closed within days.</p>
</div>`],
      ['tr-otd', '1. Originate to distribute', 'Grant and sell', T`
<viz vizOtd>
<h3>What went wrong with subprime securitisation?</h3>
<ul><li>Poor lending standards, as brokers and lenders were paid by volume.</li><li>Rating agencies overestimated diversification and underestimated a nationwide fall in house prices.</li><li>Risk remained in the banking system: banks held senior tranches, funded short-term through conduits.</li><li>Opaque chains: nobody knew who bore which losses.</li></ul>
<h3>Reforms</h3>
<p>Retention of 5%, more disclosure, higher capital for re-securitisation, stricter rules for agencies. More: <a href="#/frm2cr/subprime">Securitisation of subprime mortgages</a>.</p>
<viz vizTec>
<table class="t"><thead><tr><th>Way of managing the portfolio</th><th>Content</th></tr></thead><tbody>
<tr><td>At origination</td><td>limits, prices that cover capital, syndication, selection of what is kept</td></tr>
<tr><td>In the secondary market</td><td>loan sales, CDS, securitisation of existing concentrations; internal transfer prices from the business unit to the portfolio unit</td></tr>
</tbody></table>`],
      ['tr-der', '2. Credit derivatives', 'Risk without the loan', T`
<table class="t"><thead><tr><th>Instrument</th><th>Application</th></tr></thead><tbody>
<tr><td>CDS</td><td>reduce a concentration, take a position without funding</td></tr>
<tr><td>First-to-default</td><td>cheap protection for several names at once</td></tr>
<tr><td>Total return swap</td><td>finance a loan position “off balance sheet”; pass on price risk as well</td></tr>
<tr><td>Credit-linked note</td><td>funded: no counterparty risk for the buyer of protection</td></tr>
<tr><td>Spread option</td><td>insure against widening of spreads</td></tr>
<tr><td>Index CDS</td><td>general protection at low cost</td></tr>
</tbody></table>
<viz vizFtd>
<deal dealCln>
<viz vizCln>
<p>CDS and TRS in detail: <a href="#/frm2cr/derivatives">Credit risks and credit derivatives</a>.</p>`],
      ['tr-clo', '3. CLOs', 'Funding from the market', T`
<table class="t"><thead><tr><th></th><th>Cash CLO</th><th>Synthetic CLO</th></tr></thead><tbody>
<tr><td>Transfer</td><td>sale of loans to the vehicle</td><td>CDS; loans remain with the bank</td></tr>
<tr><td>Funding</td><td>yes</td><td>little or none</td></tr>
<tr><td>Capital relief</td><td>yes, if equity is not retained excessively</td><td>yes, depending on the tranche hedged</td></tr>
<tr><td>Customer’s consent</td><td>often necessary</td><td>unnecessary</td></tr>
</tbody></table>
<p>Balance sheet CLOs serve a bank’s capital and funding; arbitrage CLOs earn the difference between the loans’ interest and the cost of the tranches. Waterfall and tranches: <a href="#/frm2cr/structured">Structured credit risk</a>.</p>`],
      ['tr-cov', '4. Covered bonds', 'Double security', T`
<viz vizCov>
<p>Covered bonds came through the crisis almost unharmed, since the issuer keeps the risk and has a reason to grant good loans. They are a means of funding, not of transferring risk. Other securitisations for funding: credit cards, car loans, small business loans, often used as collateral with the central bank.</p>`],
      ['tr-prac', 'In practice', 'Credit portfolio management reduces a concentration', T`
<ol class="steps">
<li><b>Detect</b><span class="who">portfolio unit</span><p>1.2 billion to energy companies: 9% of capital for 4% of loans.</p></li>
<li><b>Look at the options</b><span class="who">portfolio unit</span><p>Sale, CDS, synthetic CLO.</p></li>
<li><b>Ask the business side</b><span class="who">relationship manager</span><p>Sale would annoy two customers.</p></li>
<li><b>Calculate</b><span class="who">portfolio unit</span><p>CDS costs 1.6%, saves capital costing 2.1%.</p></li>
<li><b>Buy protection</b><span class="who">trader</span><p>250 million on the three largest names.</p></li>
<li><b>Check the seller</b><span class="who">counterparty risk</span><p>No bank with the same concentration; daily margin.</p></li>
<li><b>Recognise</b><span class="who">regulatory reporting</span><p>Maturity and reference entity match: capital relief.</p></li>
<li><b>Change transfer price</b><span class="who">portfolio unit</span><p>New energy loans +25 bp internally.</p></li>
</ol>`],
    ],
    deals: { dealCln: { w: 740, h: 280, aria: 'Asset-backed credit-linked note', nodes: { B: { x: 95, y: 75, label: 'Bank', sub: 'loans of 105 million', kind: 'bank', w: 150 }, V: { x: 390, y: 75, label: 'Trust', sub: 'sells protection', kind: 'me', w: 140 }, I: { x: 645, y: 75, label: 'Investor', sub: 'buys the note', kind: 'mkt', w: 140 }, S: { x: 390, y: 225, label: 'Collateral', sub: 'government bonds 15', kind: 'mkt', w: 160 } }, edges: [{ from: 'B', to: 'V', label: 'margin of the loans', color: 'c1', lane: 1 }, { from: 'V', to: 'B', label: 'losses', color: 'c2', lane: 1 }, { from: 'I', to: 'V', label: '15', color: 'c4', lane: 1 }, { from: 'V', to: 'I', label: 'high coupon', color: 'c1', lane: 1 }, { from: 'V', to: 'S', label: 'invests', color: 'c4' }], caption: 'The investor pays in money, so the bank need not trust anyone: losses are taken from the collateral. The loans remain with the bank.' } },
    viz: { vizOtd, vizTec, vizFtd, vizCln, vizCov },
    qa: [
      ['Describe the originate-to-distribute model with its advantages and disadvantages.', 'Banks grant loans and sell them, or their risk, to investors, earning fees and freeing capital. Advantages: diversification of risk, cheaper funding, more credit, a market price for credit risk. Disadvantages: weaker incentives for examination and monitoring, dependence on open markets, opacity, and pipeline risk. Without retention, problems arise as in the subprime crisis.', ['fees and capital', 'spreads risk', 'weak incentives']],
      ['Which flaws in subprime securitisation contributed to the crisis?', 'Lending standards fell since originators and brokers were paid by volume and kept no risk. Rating agencies relied on data from years with rising house prices and underestimated correlation. Banks retained the senior tranches or guaranteed liquidity of vehicles financed short-term, so that risk had not left the banking system. Structures were so complicated that investors could not examine them.', ['incentives', 'ratings, correlation', 'risk stayed in banks']],
      ['Name techniques for mitigating credit risk.', 'Traditional: collateral, guarantees, covenants, netting, margin, termination clauses, syndication, loan sales, limits. Modern: CDS, first-to-default, total return swaps, credit-linked notes, index products and securitisation. The modern ones separate the risk from the customer relationship and led to active credit portfolio management as a unit of its own.', ['traditional', 'derivatives', 'portfolio management']],
      ['Explain a first-to-default contract.', 'The seller compensates for the loss of the first of several reference companies to default; afterwards the contract ends. The premium is higher than for a single company, lower than the sum of all. It depends on default correlation: with low correlation it approaches the sum, with high correlation that of the weakest company. Buyers obtain cheap protection against the first loss.', ['first of several', 'between one and the sum', 'correlation']],
      ['Compare covered bonds with securitisation.', 'With covered bonds the mortgages stay on the bank’s balance sheet, and investors have double security: a claim on the bank and priority over the pool, in which bad loans must be replaced. With securitisation the pool is sold, investors have only the pool, but are protected by subordination. Covered bonds give funding but no risk transfer or capital relief; securitisation can give both.', ['dual recourse', 'dynamic pool', 'no risk transfer']],
    ],
    probs: [
      ['Return (3 points)', 'Capital 10 million, requirement 8%. Fee 0.8%, margin 1.8%, losses 0.75%. Return on capital with buy and hold? With 10% retention?', [
        ['Hold', T`$$125\,(0.8 + 1.8 - 0.75)\% = 2.31 \Rightarrow 23.1\%$$`],
        ['Volume', T`$$10/(0.08\cdot 0.1) = 1250$$`],
        ['Distribute', T`$$1250\cdot 0.8\% + 125\cdot 1.05\% = 11.31 \Rightarrow 113\%$$`]]],
      ['First-to-default (3 points)', 'Four companies with PD of 5% each, independent. Probability that the first-to-default pays? With perfect correlation?', [
        ['Independent', T`$$1 - 0.95^4 = 18.5\%$$`],
        ['Perfect', T`$$5\%$$`]]],
      ['Credit-linked note (4 points)', '105 million of loans with a margin of 2.5%; the bank keeps 1%. The investor pays in 15 million, invested at 4%. Return without losses? From what loss is the money gone?', [
        ['Income', T`$$105\cdot 1.5\% + 15\cdot 4\% = 2.175$$`],
        ['Return', T`$$14.5\%$$`],
        ['Loss', T`$$15/105 = 14.3\%\ \text{of the loans}$$`]]],
      ['Covered bond (2 points)', 'Pool 110 for 100 of bonds, loss on the pool 15%, recovery from the bank 50%. Payment? Unsecured bond?', [
        ['Pool', T`$$93.5$$`],
        ['Total', T`$$93.5 + 6.5\cdot 0.5 = 96.75$$`],
        ['Unsecured', T`$$50$$`]]],
      ['Pipeline risk (2 points)', 'Volume 1,250 million, 10% retained. Suddenly 30% of the rest cannot be sold. Capital ratio with 10 million?', [
        ['Held', T`$$125 + 0.3\cdot 1125 = 462.5$$`],
        ['Ratio', T`$$2.2\%:\ \text{far below 8\%}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Sorrel has 900 million of loans to regional hospitals and wants to release capital without upsetting customers. Proposals: (A) sale of the loans, (B) CDS on the five largest borrowers, (C) covered bond, (D) synthetic CLO on the whole pool with sale of the mezzanine tranche. A dealer also offers a first-to-default on the five largest borrowers for a third of the price of five CDS.</p>',
    mcq: [
      ['Case: which proposal does not transfer credit risk?', ['C, covered bond', 'A, sale', 'B, CDS', 'D, synthetic CLO'], 0, 'The issuer keeps the loans and is liable with all its assets.'],
      ['Case: which proposal is most suitable for the whole pool without informing customers?', ['D, synthetic CLO', 'A, sale', 'C, covered bond', 'none'], 0, 'The loans stay on the books and the risk of the tranche is transferred with CDS.'],
      ['Case: the first-to-default is cheaper since:', ['only the first default is covered', 'the hospitals cannot fail', 'the seller has no risk', 'it is funded'], 0, 'After the first payment four borrowers remain unprotected.'],
      ['Case: if the five hospitals depend on the same regional insurer, the fair price of the first-to-default relative to five CDS is:', ['lower than with independent borrowers', 'higher', 'equal to five CDS', 'zero'], 0, 'High correlation means that if anything happens, several fail together, of which only one is covered.'],
      ['Main disadvantage of the OTD model is:', ['weaker incentives to examine and monitor borrowers', 'higher capital requirements', 'no fees', 'fewer loans'], 0, 'Those who bear no losses care less.'],
      ['A credit-linked note, compared with a CDS, has for the buyer of protection the advantage that:', ['the seller’s money is already there: no counterparty risk', 'it costs nothing', 'it covers all risks of the world', 'it needs no reference company'], 0, 'Funded versus unfunded protection.'],
      ['Covered bond investors have:', ['recourse to both the pool and the bank', 'only the pool', 'only the bank', 'shares in the bank'], 0, 'This dual recourse explains the high ratings.'],
      ['In an arbitrage CLO the profit stems from:', ['the difference between loan interest and the cost of the tranches', 'capital relief for a bank', 'currency gains', 'deposit insurance'], 0, 'Capital relief is the motive for balance sheet CLOs.'],
      ['In 2007 risk had not really left the banking system because:', ['banks held senior tranches and had promised liquidity to vehicles', 'all loans were sold to pension funds', 'CDS were prohibited', 'losses were insured by the state'], 0, 'When commercial paper could no longer be placed, assets returned to their balance sheets.'],
      ['Credit portfolio management as a unit of its own means that:', ['the business unit sells risk internally at a transfer price', 'customers are no longer looked after', 'no loans are granted', 'the risk department grants loans'], 0, 'This way concentrations have a price, even inside the bank.'],
      ['Which requirement is meant to improve incentives in securitisation?', ['Retention of at least 5% of the risk', 'Ban on ratings', 'A minimum price', 'Daily trading'], 0, 'The seller thereby takes part in losses.'],
      ['A total return swap differs from a CDS in that it also transfers:', ['changes in price and coupons', 'only default', 'the legal ownership', 'voting rights'], 0, 'The receiver has the full economic position.'],
    ],
    sum: {
      formulas: [['OTD volume', 'capital / (8% · share kept)', ''], ['first-to-default', T`$1-(1-p)^n$`, 'independent'], ['CLN return', '(portfolio margin + interest on collateral) / money invested', ''], ['covered bond', 'pool + recovery on the rest', '']],
      mistakes: [['Covered bond transfers risk.', 'Only funding.'], ['First-to-default protects all.', 'Only the first.'], ['Sold = gone.', 'Liquidity promises, reputation.'], ['CDS needs the borrower’s consent.', 'Loan sale often does, CDS does not.']],
      terms: [['conduit', 'vehicle funded with short-term paper'], ['pipeline risk', 'loans granted but not yet sold'], ['syndication', 'several banks grant one loan'], ['super senior', 'tranche above AAA'], ['transfer price', 'internal price between units']],
      goals: [['Subprime flaws, OTD, portfolio management', '<a href="#tr-otd">Part 1</a>, T1, T2, T3, P1, P5'], ['Credit derivatives', '<a href="#tr-der">Part 2</a>, T4, P2, P3'], ['CLOs', '<a href="#tr-clo">Part 3</a>'], ['Covered bonds, funding', '<a href="#tr-cov">Part 4</a>, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/scoring">Credit Scoring and Retail Credit Risk</a>. Next: <a href="#/frm2cr/securitisation">An Introduction to Securitisation</a>.',
    },
    defs: { p: ['Default probability of one company', ''], n: ['Number of companies', ''] },
    symbols: [],
    terms: [['subordination', 'Lower tranches bear losses first.'], ['dual recourse', 'Claim on both the pool and the issuer.'], ['commercial paper', 'Unsecured short-term debt.']],
  });
})();
