/* FRM Part I · Financial Markets and Products · Corporate Bonds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSink(root) {
    const f = frame(root, 'Retiring a bond before maturity', 'Bond of 100 million, coupon 7%, ten years remaining. The company can now borrow more cheaply.');
    const y = slider(f.ctr, { label: 'New borrowing rate', min: 0.02, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Fixed call price', min: 100, max: 108, step: 0.5, value: 103.5, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Make-whole spread over Treasuries', min: 0, max: 0.02, step: 0.0005, value: 0.003, format: p2 }, upd);
    function upd() {
      const pv = r => 7 * (1 - (1 + r) ** -10) / r + 100 * (1 + r) ** -10, tr = y.value - 0.012, mw = Math.max(100, pv(tr + w.value)), m = pv(y.value), k = 100 / 160;
      f.plot.innerHTML = bars([{ label: 'Market value without call right', w: m * k, color: MUTED, text: n2(m) }, { label: 'Fixed-price call', w: c.value * k, color: C1, text: n2(c.value) }, { label: 'Make-whole call', w: mw * k, color: C2, text: n2(mw) }]);
      f.out.innerHTML = `<span>Gain of the company with the fixed price: <b>${s2(m - c.value)} million</b></span><span>With make-whole: <b>${s2(m - mw)} million</b></span>`;
      explain(f.calc, [
        ['Value of the remaining payments at the new rate:', T`7\cdot\frac{1 - ${F(1 + y.value, 4)}^{-10}}{${F(y.value, 4)}} + \frac{100}{${F(1 + y.value, 4)}^{10}} = ${F(m, 2)}`],
        ['Make-whole, at Treasury yield + spread:', T`y = ${PP(tr, 2)} + ${P(w.value, 2)} \Rightarrow ${F(mw, 2)}`],
        ['The fixed-price call takes the gain from falling rates away from investors, who demand a higher coupon in return. With make-whole they lose practically nothing. (Treasury yield assumed to be 1.2 points below the company’s rate.)', null],
      ]);
    }
    upd();
  }

  function vizType(root) {
    const f = frame(root, 'Zero-coupon bond and original issue discount', 'Principal 1,000, yield compounded semiannually.');
    const y = slider(f.ctr, { label: 'Yield at issue', min: 0.01, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years to maturity', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const g = t => 1000 / (1 + y.value / 2) ** (2 * (n.value - t)), P0 = g(0), X = linspace(0, n.value, 40);
      draw(f.plot, { height: 190, x: { domain: [0, n.value], label: 'Years since issue', format: n0 }, y: { domain: [0, 1080], label: 'Value', format: n0 }, series: [{ type: 'hline', value: 1000, color: MUTED }, { type: 'line', data: X.map(t => [t, g(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Issue price: <b>${n2(P0)}</b></span><span>Original issue discount: <b>${n2(1000 - P0)}</b></span><span>Taxable interest in the first year: <b>${n2(g(Math.min(1, n.value)) - P0)}</b></span>`;
      explain(f.calc, [
        ['Price:', T`\frac{1000}{(1 + ${F(y.value / 2, 5)})^{${F(2 * n.value, 0)}}} = ${F(P0, 2)}`],
        ['No reinvestment risk, but greater sensitivity to rates and, in many countries, tax on interest not yet received. If the company fails, creditors only claim issue price plus accrued interest, not 1,000.', null],
      ]);
    }
    upd();
  }

  function vizRate(root) {
    const f = frame(root, 'Two default rates for the same portfolio', 'One hundred issuers with 100 million each, observed over some years; in addition some very large ones default.');
    const a = slider(f.ctr, { label: 'Small issuers in default', min: 0, max: 20, step: 1, value: 6, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Size of one large issuer in default (million)', min: 0, max: 3000, step: 100, value: 1500, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Average years outstanding', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const L = b.value > 0 ? 1 : 0, iss = (a.value + L) / (100 + L), tot = 10000 + b.value, def = a.value * 100 + b.value, cum = def / tot, ann = def / (tot * y.value);
      f.plot.innerHTML = bars([{ label: 'Issuer default rate', w: Math.min(100, iss * 300), color: C1, text: p1(iss) }, { label: 'Dollar default rate, cumulative', w: Math.min(100, cum * 300), color: C2, text: p1(cum) }, { label: 'Dollar default rate per year', w: Math.min(100, ann * 300), color: C4, text: p2(ann) }]);
      f.out.innerHTML = `<span>Defaults: <b>${n0(a.value + L)}</b> issuers with <b>${n0(def)} million</b></span>`;
      explain(f.calc, [
        ['Issuer rate:', T`\frac{${F(a.value + L, 0)}}{${F(100 + L, 0)}} = ${P(iss, 1)}`],
        ['Dollar rate, cumulative:', T`\frac{${F(def, 0)}}{${F(tot, 0)}} = ${P(cum, 1)}`],
        ['Dollar rate per year:', T`\frac{${F(def, 0)}}{${F(tot, 0)}\cdot ${F(y.value, 1)}} = ${P(ann, 2)}`],
        ['Figures in studies are only comparable if both definition and period agree.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'What remains of the yield spread?', 'Bond bought at par, one year. Expected return after default losses.');
    const y = slider(f.ctr, { label: 'Bond yield', min: 0.03, max: 0.18, step: 0.0025, value: 0.085, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Default probability a year', min: 0, max: 0.15, step: 0.0025, value: 0.035, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const l = p.value * (1 - r.value), e = y.value - l, k = 500;
      f.plot.innerHTML = bars([{ label: 'Risk-free yield', w: 0.04 * k, color: MUTED, text: '4.00%' }, { label: 'Bond yield', w: y.value * k, color: C1, text: p2(y.value) }, { label: 'Expected loss', w: l * k, color: C2, text: p2(l) }, { label: 'Expected return', w: Math.max(0, e) * k, color: C4, text: p2(e) }]);
      f.out.innerHTML = `<span>Premium over risk-free: <b>${s2((e - 0.04) * 100)} points</b></span><span>Largest default rate with which the bond still keeps up: <b>${y.value > 0.04 ? p2((y.value - 0.04) / (1 - r.value)) : '0.00%'}</b></span>`;
      explain(f.calc, [
        ['Expected loss:', T`${P(p.value, 2)}\cdot(1 - ${F(r.value, 2)}) = ${P(l, 2)}`],
        ['Expected return ≈ yield − expected loss:', T`${P(y.value, 2)} - ${P(l, 2)} = ${PP(e, 2)}`],
        ['The premium compensates for systematic risk (defaults occur together in recessions), low liquidity and the asymmetry of returns, which can hardly be diversified away.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which type of bond or clause?', 'Read the description and choose.', [
    ['Railway company pledges its locomotives; ownership stays with a trustee until payment.', 0, 'Part 2', 'Equipment trust certificate.'], ['Holding company without property pledges shares of its subsidiaries.', 1, 'Part 2', ''], ['No collateral, only the general creditworthiness.', 2, 'Part 2', ''], ['The parent company promises to pay if the subsidiary does not.', 3, 'Part 2', ''], ['Factory and land are pledged.', 4, 'Part 2', ''], ['After the secured creditors and before shareholders, but with rank behind ordinary debentures.', 2, 'Part 2', 'A subordinated debenture.'],
  ], ['Equipment trust', 'Collateral trust', 'Debenture', 'Guaranteed bond', 'Mortgage bond']);

  KT.chapter({
    id: 'frm1fmp/corporate', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 17',
    title: 'Corporate Bonds',
    lead: 'A corporate bond is a promise with small print. Who watches over it, which collateral stands behind it, whether the company may repay early, what happens after a takeover: all this is in the indenture, and together it decides how much of the promised yield really arrives.',
    tex: T`\text{expected return} \approx \text{yield} - \htmlClass{c-beta}{\text{default rate}}\cdot(1 - \htmlClass{c-prem}{\text{recovery}})`,
    legend: [['c-beta', 'how often it fails'], ['c-prem', 'what remains then']],
    story: [
      ['co-trust', '<path d="M26 6 H84 V58 H26 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 18 H74 M36 28 H74 M36 38 H60" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="46" r="10" fill="var(--hero-accent)"/>', 'Trustee and indenture', 'Who watches over the promise'],
      ['co-types', '<path d="M12 54 V28 L30 14 L48 28 V54 Z" fill="currentColor"/><path d="M58 42 H104 V52 H58 Z M66 42 V28 H88 L96 42" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Bond types', 'Houses, engines, trust'],
      ['co-high', '<path d="M12 54 L42 54 L42 40 L66 40 L66 24 L90 24 L90 8 H108" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 16 H60" stroke="currentColor" stroke-width="4" stroke-dasharray="7 5"/>', 'High yield', 'Fallen angels and rising stars'],
      ['co-def', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 32 V10 A22 22 0 0 1 62 41 Z" fill="var(--hero-accent)"/><path d="M78 20 H108 M78 32 H108 M78 44 H98" stroke="currentColor" stroke-width="5"/>', 'Default and recovery', 'How much comes back'],
    ],
    secs: [
      ['co-theory', '0. Theory', 'A promise with small print', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Indenture</b><p>Contract between issuer and creditors.</p></div>
<div><b>Trustee</b><p>Independent party that watches over the contract on behalf of creditors.</p></div>
<div><b>Covenant</b><p>Condition the issuer must observe.</p></div>
<div><b>Debenture</b><p>Bond without specific collateral.</p></div>
<div><b>Call provision</b><p>Right of the issuer to repay early.</p></div>
<div><b>High yield</b><p>Rated below BBB−/Baa3.</p></div>
<div><b>Credit spread risk</b><p>Loss from wider spreads, without default.</p></div>
<div><b>Recovery rate</b><p>Share of the principal received after default.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until the 1970s only “fallen angels” traded below investment grade. Michael Milken of Drexel Burnham Lambert relied on a study by Braddock Hickman (1958), which showed that a broad portfolio of low-rated bonds had earned more despite defaults, and created a market for new issues. In 1988 the takeover of RJR Nabisco for 25 billion made holders of highly rated bonds lose a fifth overnight, since the new debt ranked beside theirs: event risk. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: yield is not return</h3>
<p>The yield would be obtained if everything goes well. Expected return is lower, by default rate times loss. What remains above the risk-free rate is the reward for risk that cannot be diversified away.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The trustee acts.</b> It only has to do what the indenture prescribes and is not obliged to investigate on its own.</p>
<p><b>2. Average recovery rates apply.</b> In recessions they fall exactly when defaults increase.</p>
<p><b>3. Dealers quote prices.</b> Most corporate bonds are traded only a few times a month; the displayed price may be old.</p>
</div>`],
      ['co-trust', '1. Trustee and indenture', 'Who watches over the promise', T`
<deal dealTrust>
<table class="t"><thead><tr><th>Trading and issue</th><th></th></tr></thead><tbody>
<tr><td>Public issue</td><td>registered with the SEC, underwritten by investment banks</td></tr>
<tr><td>Private placement</td><td>faster, fewer obligations; under Rule 144A resale among large institutions is possible</td></tr>
<tr><td>Trading</td><td>OTC through dealers, reported in TRACE within minutes</td></tr>
<tr><td>Issuer groups</td><td>utilities, transport, industry, banks, international companies</td></tr>
<tr><td>Maturity</td><td>up to 1 year commercial paper, up to 5 notes short, 5–12 medium, above 12 long; a call right may shorten it</td></tr>
</tbody></table>
<h3>Ways of retiring bonds early</h3>
<table class="t"><thead><tr><th>Way</th><th>How it works</th></tr></thead><tbody>
<tr><td>Fixed-price call</td><td>according to a price table, often only after some protected years; “refunding protection” only forbids repayment with cheaper debt</td></tr>
<tr><td>Make-whole call</td><td>present value of remaining payments at Treasury yield + spread, at least par</td></tr>
<tr><td>Sinking fund</td><td>part is retired each year, by lot or by purchase in the market</td></tr>
<tr><td>Maintenance and replacement fund</td><td>with utilities: replaces wear and tear of the pledged property</td></tr>
<tr><td>Sale of assets</td><td>proceeds must be used for repayment if collateral is sold</td></tr>
<tr><td>Tender offer</td><td>the company offers holders to buy back at a fixed price or spread</td></tr>
</tbody></table>
<viz vizSink>`],
      ['co-types', '2. Bond types', 'Houses, engines, trust', T`
<table class="t"><thead><tr><th>By interest</th><th></th></tr></thead><tbody>
<tr><td>Fixed coupon</td><td>mostly semiannual, 30/360</td></tr>
<tr><td>Floating rate</td><td>reference rate + spread, also with cap, floor or inverse</td></tr>
<tr><td>Zero-coupon</td><td>issued at a discount</td></tr>
<tr><td>Participating, income bonds</td><td>interest depends on profit</td></tr>
<tr><td>PIK</td><td>interest in the form of additional bonds</td></tr>
</tbody></table>
<viz vizType>
<viz vizCase>
<p>Further: convertibles, exchangeables (into shares of another company) and bonds with warrants. In case of bankruptcy, order is: secured, senior unsecured, senior subordinated, subordinated, then shareholders.</p>`],
      ['co-high', '3. High yield', 'Fallen angels and rising stars', T`
<table class="t"><thead><tr><th>Group</th><th>Feature</th></tr></thead><tbody>
<tr><td>Original issue high yield</td><td>young companies, leveraged buyouts, recapitalisations</td></tr>
<tr><td>Fallen angels</td><td>formerly investment grade</td></tr>
<tr><td>Rising stars</td><td>moving up to investment grade</td></tr>
</tbody></table>
<table class="t"><thead><tr><th>Payment in a lighter form at first</th><th></th></tr></thead><tbody>
<tr><td>Deferred-interest bond</td><td>no interest for the first three to seven years</td></tr>
<tr><td>Step-up bond</td><td>low coupon rising later</td></tr>
<tr><td>Payment-in-kind bond</td><td>issuer may pay with further bonds</td></tr>
<tr><td>Extendible reset bond</td><td>coupon is reset so that the bond trades at a certain price</td></tr>
</tbody></table>
<h3>Default risk and spread risk</h3>
<table class="t"><thead><tr><th>Risk</th><th>Measured by</th></tr></thead><tbody>
<tr><td>Default</td><td>rating, default and recovery statistics</td></tr>
<tr><td>Spread</td><td><b>spread duration</b>: approximate percentage loss per 100 basis points of widening</td></tr>
<tr><td>Event (takeover, buyout, share buyback)</td><td>covenants such as a put on change of control</td></tr>
</tbody></table>
<p>Example: price 100, spread duration 6, spread +50 basis points: about −3%. A default with 40% recovery costs 60%, but happens to few; wider spreads hit the entire portfolio.</p>`],
      ['co-def', '4. Default and recovery', 'How much comes back', T`
<viz vizRate>
<table class="t"><thead><tr><th>Rank</th><th>Average recovery, rounded</th></tr></thead><tbody>
<tr><td>Senior secured bonds</td><td>about 55%</td></tr>
<tr><td>Senior unsecured bonds</td><td>about 40%</td></tr>
<tr><td>Subordinated bonds</td><td>about 30%</td></tr>
</tbody></table>
<p>Recovery rates have two peaks: either very little or most of the money comes back. They are lower when default rates are high, and depend on the industry and leverage. Size of the issue has little influence.</p>
<viz vizExp>
<p>CFA view of the same subject: <a href="#/cfa1fi/credit">Credit risk</a> and <a href="#/cfa1fi/issuers">Issuers and issues</a>.</p>`],
      ['co-prac', 'In practice', 'Reading a prospectus in an hour', T`
<ol class="steps">
<li><b>Who exactly owes?</b><span class="who">analyst</span><p>Holding or operating company? Is there a guarantee?</p></li>
<li><b>Rank</b><span class="who">analyst</span><p>How much debt stands ahead, how much may still be added?</p></li>
<li><b>Collateral</b><span class="who">analyst</span><p>What is it worth in an emergency sale?</p></li>
<li><b>Repayment</b><span class="who">analyst</span><p>Call dates, prices, make-whole, sinking fund.</p></li>
<li><b>Covenants</b><span class="who">lawyer</span><p>Dividends, sales, change of control; look for exceptions.</p></li>
<li><b>Default and recovery</b><span class="who">analyst</span><p>By rating and rank, normal and in a recession.</p></li>
<li><b>Expected return</b><span class="who">fund manager</span><p>Yield to worst minus expected loss, compared with alternatives.</p></li>
<li><b>Exit</b><span class="who">trader</span><p>How many dealers quote, for what size?</p></li>
</ol>`],
    ],
    deals: { dealTrust: { w: 740, h: 270, aria: 'Roles in a corporate bond issue', nodes: { C: { x: 100, y: 65, label: 'Company', sub: 'issuer', kind: 'me', w: 140 }, U: { x: 370, y: 65, label: 'Underwriter', sub: 'investment bank', kind: 'bank', w: 140 }, I: { x: 640, y: 65, label: 'Investors', sub: 'bondholders', kind: 'mkt', w: 140 }, T: { x: 370, y: 205, label: 'Trustee', sub: 'trust company', kind: 'bank', w: 140 } }, edges: [{ from: 'U', to: 'C', label: 'proceeds', color: 'c1' }, { from: 'I', to: 'U', label: 'money', color: 'c1' }, { from: 'C', to: 'T', label: 'interest, certificates', color: 'c2' }, { from: 'T', to: 'I', label: 'payments, rights', color: 'c2' }], caption: 'The trustee is paid by the company but obliged to the bondholders. If a covenant is violated, it acts on their behalf.' } },
    viz: { vizSink, vizType, vizCase, vizRate, vizExp },
    qa: [
      ['What are the tasks and limits of the trustee of a corporate bond?', 'The trustee represents the bondholders, who individually could hardly monitor the contract. It authenticates the bonds, receives certificates about compliance, forwards payments, and acts in the event of default. It is only obliged to what the indenture prescribes and usually does not investigate by itself; to act it may demand indemnification. It is paid by the issuer.', ['represents holders', 'monitoring, default', 'only what the indenture says']],
      ['Describe the ways in which a company may retire a bond before maturity.', 'With a fixed-price call it repays at a price determined in advance; with a make-whole call at the present value of the remaining payments, so that investors lose little. A sinking fund retires part every year. In addition there are maintenance and replacement funds, obligations after the sale of pledged assets, and voluntary tender offers to holders.', ['fixed price / make-whole', 'sinking fund', 'tender offer']],
      ['Distinguish credit default risk from credit spread risk.', 'Default risk is the danger that the issuer does not pay; it is described by rating, default rates and recovery rates. Spread risk is the danger that the market demands a higher spread, so that the price falls although payments are made. It is measured with spread duration. For investment-grade bonds spread risk dominates, for weak ones default risk becomes more important.', ['non-payment', 'price fall with wider spread', 'spread duration']],
      ['What is the difference between issuer and dollar default rate?', 'The issuer rate divides the number of defaulted issuers by the number of all issuers; large and small count the same. The dollar rate divides the defaulted principal by the outstanding principal, sometimes also by the average number of years. If mainly large issuers fail, the dollar rate is higher. Without knowledge of definition and period figures cannot be compared.', ['number of issuers', 'principal', 'annual or cumulative']],
      ['How are recovery rates determined, and what influences them?', 'Usually one takes the market price about a month after default as a percentage of the principal, or the value of what creditors received at the end of the proceedings. They depend above all on rank and collateral, furthermore on industry and economic situation: if there are many defaults, recovery is low. The distribution has two peaks, so the average says little about a single case.', ['price after default', 'rank, collateral, economy', 'two peaks']],
    ],
    probs: [
      ['Expected return (3 points)', 'Yield 8.5%, default probability 3.5% a year, recovery 40%, risk-free rate 4%. Expected return, risk premium, break-even default rate?', [
        ['Loss', T`$$3.5\%\cdot 0.6 = 2.1\%$$`],
        ['Return, premium', T`$$6.4\%;\quad 2.4\%$$`],
        ['Break-even', T`$$4.5\%/0.6 = 7.5\%$$`]]],
      ['Default rates (3 points)', '200 issuers with a total of 40 billion. Within five years 12 with 4 billion default; on average bonds were outstanding for four years. Issuer rate, cumulative and annual dollar rate?', [
        ['Issuers', T`$$12/200 = 6\%$$`],
        ['Cumulative', T`$$4/40 = 10\%$$`],
        ['Annual', T`$$\frac{4}{40\cdot 4} = 2.5\%$$`]]],
      ['Make-whole (4 points)', 'Remaining: five annual coupons of 6 and 100 at the end. Treasury yield 3%, make-whole spread 0.5%. Call price? Compared with a fixed price of 102?', [
        ['Rate', T`$$3.5\%$$`],
        ['Price', T`$$6\cdot\frac{1-1.035^{-5}}{0.035} + \frac{100}{1.035^5} = 27.09 + 84.20 = 111.29$$`],
        ['Difference', T`$$9.29\ \text{more for the investor}$$`]]],
      ['Spread risk (2 points)', 'Portfolio of 80 million with spread duration 5. Spreads widen by 120 basis points. Loss?', [
        ['Loss', T`$$5\cdot 1.2\% = 6\% = 4.8\ \text{million}$$`]]],
      ['Zero-coupon bond (3 points)', 'Principal 1,000, 10 years, yield 6% semiannual. Issue price? Claim if it defaults after four years?', [
        ['Price', T`$$1000/1.03^{20} = 553.68$$`],
        ['Claim', T`$$1000/1.03^{12} = 701.38$$`]]],
    ],
    mcq: [
      ['The trustee under an indenture acts on behalf of:', ['the bondholders', 'the shareholders', 'the underwriter', 'the rating agency'], 0, 'It is their representative, even though the issuer pays it. Shareholders have the board of directors.'],
      ['A debenture is a bond that:', ['is not secured by specific assets', 'is secured by land', 'is secured by shares', 'pays no interest'], 0, 'Its holders rely on the general creditworthiness of the issuer. With land one speaks of a mortgage bond.'],
      ['A make-whole call price is determined:', ['as the present value of the remaining payments', 'as a fixed price in a table', 'by lot', 'by the stock exchange'], 0, 'If interest rates fall, this price rises, so the company gains nothing from repaying merely because of lower rates.'],
      ['An investment-grade bond that is downgraded to BB is called a:', ['fallen angel', 'rising star', 'step-up bond', 'PIK bond'], 0, 'It has fallen below the limit of BBB−. Rising stars take the opposite way.'],
      ['Bond portfolio with spread duration 4; spreads +25 basis points. Price change:', ['−1%', '+1%', '−4%', '−0.25%'], 0, '−4 · 0.25% = −1%.'],
      ['Which bond is secured by rolling stock such as locomotives?', ['equipment trust certificate', 'collateral trust bond', 'debenture', 'guaranteed bond'], 0, 'The trustee owns the vehicles and leases them to the railway until the debt is paid. Collateral trust bonds are secured by securities.'],
      ['Default rate 5%, recovery 30%. Expected loss:', ['3.5%', '1.5%', '5.0%', '35%'], 0, '5% · (1 − 0.30). The 1.5% would be the amount recovered.'],
      ['A leveraged buyout typically harms existing holders of highly rated bonds. This is an example of:', ['event risk', 'reinvestment risk', 'currency risk', 'call risk'], 0, 'A sudden decision of the company, not the business situation, increases debt and lowers the rating.'],
      ['In a payment-in-kind bond the issuer may pay interest:', ['with additional bonds', 'with goods', 'only at maturity in cash', 'with shares of the trustee'], 0, 'This saves cash in the first years but increases debt.'],
      ['Recovery rates in recessions are typically:', ['lower', 'higher', 'unchanged', 'zero'], 0, 'Many companies then sell similar assets while buyers are short of money. Default rate and recovery are therefore negatively correlated.'],
      ['The dollar default rate exceeds the issuer default rate if:', ['mainly large issuers default', 'mainly small issuers default', 'recovery is high', 'nobody defaults'], 0, 'It weights by principal, so one large case counts as much as many small ones.'],
      ['A sinking fund provision:', ['reduces credit risk by gradual repayment', 'increases the final payment', 'is an insurance against sinking prices', 'prohibits early repayment'], 0, 'At the end less has to be refinanced at once. For holders whose bonds are drawn when rates are low, however, it is a disadvantage.'],
    ],
    sum: {
      formulas: [['expected loss', T`$PD\cdot(1-RR)$`, ''], ['dollar default rate', T`$\frac{\text{defaulted principal}}{\text{issued}\cdot\text{years}}$`, 'or cumulative without years'], ['spread risk', T`$\frac{\Delta P}{P}\approx -D_s\,\Delta s$`, ''], ['zero-coupon', T`$\frac{1000}{(1+y/2)^{2n}}$`, '']],
      mistakes: [['Yield = expected return.', 'Subtract the expected loss.'], ['Debenture = secured.', 'Exactly the opposite (in the USA).'], ['Only defaults cause losses.', 'Wider spreads too.'], ['The trustee checks everything.', 'Only what the indenture says.']],
      terms: [['fallen angel', 'formerly investment grade'], ['144A', 'resale between institutions'], ['TRACE', 'reporting system for bond trades'], ['PIK', 'interest in the form of bonds'], ['make-whole', 'early repayment at present value']],
      goals: [['Trading, issuer, maturity, indenture, trustee, retirement', '<a href="#co-trust">Part 1</a>, T1, T2, P3'], ['Interest and collateral types', '<a href="#co-types">Part 2</a>, P5'], ['High yield, default versus spread risk, event risk', '<a href="#co-high">Part 3</a>, T3, P4'], ['Default rates, recovery, expected return', '<a href="#co-def">Part 4</a>, T4, T5, P1, P2']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/rates">Properties of Interest Rates</a>. Next: <a href="#/frm1fmp/mbs">Mortgages and Mortgage-Backed Securities</a>.',
    },
    defs: { PD: ['Default probability', ''], RR: ['Recovery rate', ''], Ds: ['Spread duration', ''], s: ['Credit spread', ''], P: ['Price', ''], y: ['Yield', ''], n: ['Years', ''] },
    symbols: [['PD', 'PD'], ['RR', 'RR'], ['D_s', 'Ds'], ['P', 'P'], ['y', 'y'], ['n', 'n']],
    terms: [['leveraged buyout', 'Takeover financed mainly with debt.'], ['yield to worst', 'Lowest yield over all possible call dates.'], ['recapitalisation', 'Change of capital structure, often more debt for a dividend.']],
  });
})();
