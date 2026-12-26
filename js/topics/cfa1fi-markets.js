/* CFA Level I · Fixed Income · Readings 49–51: Issuance and Trading, Corporate and Government Bond Markets
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, big, bigTex, C1, C2, C3, C4, C5, MUTED, bars, table } = KT.tools;

  function vizRepo(root) {
    const f = frame(root, 'A repo from start to finish', 'Someone borrows against bonds with a market value of 5,000,000. Day count: actual/360.');
    const m = slider(f.ctr, { label: 'Initial margin', min: 1, max: 1.2, step: 0.01, value: 1.04, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Repo rate', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Term (days)', min: 1, max: 180, step: 1, value: 60, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Bond price change by half-time', min: -0.1, max: 0.1, step: 0.01, value: -0.04, format: p0 }, upd);
    function upd() {
      const V = 5e6, L = V / m.value, R = L * (1 + r.value * d.value / 360), h = Math.round(d.value / 2), Lh = L * (1 + r.value * h / 360), need = Lh * m.value, now = V * (1 + e.value), vm = need - now, k = 90 / 5.6e6;
      f.plot.innerHTML = bars([{ label: 'Collateral at the start', w: V * k, color: C1, text: big(V) }, { label: 'Loan (purchase price)', w: L * k, color: C4, text: big(L) }, { label: 'Repurchase price', w: R * k, color: C5, text: big(R) }, { label: 'Collateral needed at half-time', w: need * k, color: MUTED, text: big(need) }, { label: 'Collateral at half-time', w: now * k, color: C3, text: big(now) }]);
      f.out.innerHTML = `<span>Haircut: <b>${p2(1 - 1 / m.value)}</b></span><span>Interest: <b>${big(R - L)}</b></span><span>${vm >= 0 ? 'Margin call' : 'Can be released'}: <b>${big(Math.abs(vm))}</b></span>`;
      explain(f.calc, [
        ['The lender gives less than the value of the bond:', T`\frac{5{,}000{,}000}{${F(m.value)}} = ${bigTex(L)}`],
        ['Haircut: the missing part in percent.', T`1 - \frac{1}{${F(m.value)}} = ${P(1 - 1 / m.value, 2)}`],
        ['Repurchase price at the end:', T`${bigTex(L)}\cdot\left(1 + ${F(r.value, 4)}\cdot\frac{${d.value}}{360}\right) = ${bigTex(R)}`],
        [`After ${h} days the lender checks. Loan with interest so far, times the initial margin:`, T`${bigTex(Lh)}\cdot ${F(m.value)} = ${bigTex(need)}`],
        [vm >= 0 ? 'The collateral is worth less than this, so the borrower has to give more (variation margin):' : 'The collateral is worth more than this, so the borrower may ask for some of it back:', T`${bigTex(need)} - ${bigTex(now)} = ${vm < 0 ? '-' : ''}${bigTex(Math.abs(vm))}`],
      ]);
    }
    upd();
  }

  function vizAuc(root) {
    const f = frame(root, 'A government bond auction', 'The state sells bonds for 1,000 million. Noncompetitive bids come first, then competitive ones from the lowest yield upwards.');
    const nc = slider(f.ctr, { label: 'Noncompetitive bids', min: 0, max: 500, step: 50, value: 200, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Type of auction', min: 0, max: 1, step: 1, value: 0, format: q => ['single-price', 'multiple-price'][q] }, upd);
    const g = slider(f.ctr, { label: 'Investors ask for this much more', min: 0, max: 0.005, step: 0.0005, value: 0, format: p2 }, upd);
    function upd() {
      const B = [['Bank A', 0.0310, 180], ['Bank B', 0.0314, 260], ['Fund C', 0.0317, 220], ['Bank D', 0.0321, 240], ['Insurer E', 0.0326, 300]].map(b => [b[0], b[1] + g.value, b[2]]);
      let left = 1000 - nc.value, cut = 0; const got = B.map(b => { const q = Math.min(left, b[2]); left -= q; if (q > 0) cut = b[1]; return q; }), pays = B.map((b, i) => got[i] > 0 ? (s.value ? b[1] : cut) : null);
      const avg = B.reduce((a, b, i) => a + got[i] * (pays[i] || 0), 0) / (1000 - nc.value);
      f.plot.innerHTML = table(['Bidder', 'Yield bid', 'Amount bid', 'Gets', 'Yield received'], [['Noncompetitive', '–', n0(nc.value), n0(nc.value), p2(s.value ? avg : cut)], ...B.map((b, i) => [b[0], p2(b[1]), n0(b[2]), n0(got[i]), pays[i] === null ? '–' : p2(pays[i])])], B.map((b, i) => got[i] > 0 && b[1] === cut ? i + 1 : -1).filter(i => i > 0));
      f.out.innerHTML = `<span>Cut-off yield: <b>${p2(cut)}</b></span><span>Average cost of the state: <b>${p2(avg, 3)}</b></span>`;
      explain(f.calc, [
        ['This much is left for competitive bids:', T`1000 - ${nc.value} = ${1000 - nc.value}`],
        ['We go through the bids from the lowest yield (= highest price). The last one that still gets something sets the cut-off yield (highlighted row).', null],
        [s.value ? 'Multiple-price: everyone pays the price they bid. The noncompetitive bidders get the average.' : 'Single-price: every winner pays the price belonging to the cut-off yield, even if they bid more.', T`\text{average yield} = ${P(avg, 3)}`],
        [s.value ? 'It seems cheaper for the state with the same bids. But whoever pays what they bid will bid more cautiously: in reality the bids would be different.' : 'Nobody has to fear paying more than the others (winner’s curse), so more bidders take part, with bolder bids.', null],
      ]);
    }
    upd();
  }

  function vizFund(root) {
    const f = frame(root, 'What does a line of credit really cost?', 'A company agrees on a credit line of 20 million for a year, and uses only part of it. The rate is MRR 3% + 1.5%.');
    const u = slider(f.ctr, { label: 'Average use', min: 1, max: 20, step: 1, value: 8, format: v => n0(v) + ' million' }, upd);
    const c = slider(f.ctr, { label: 'Commitment fee', min: 0, max: 0.01, step: 0.0005, value: 0.005, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Fee is due on', min: 0, max: 1, step: 1, value: 0, format: q => ['the unused part', 'the whole line'][q] }, upd);
    function upd() {
      const I = u.value * 0.045, fee = (b.value ? 20 : 20 - u.value) * c.value, all = (I + fee) / u.value, k = 90 / 0.18;
      f.plot.innerHTML = bars([{ label: 'Uncommitted line', w: 0.045 * k, color: C1, text: p2(0.045) }, { label: 'Committed: interest', w: 0.045 * k, color: C1, text: p2(0.045) }, { label: 'Committed: fee', off: 0.045 * k, w: fee / u.value * k, color: C4, text: p2(fee / u.value) }, { label: 'Committed: together', w: all * k, color: C3, text: p2(all) }]);
      f.out.innerHTML = `<span>Interest: <b>${n2(I)}</b></span><span>Fee: <b>${n2(fee)}</b></span><span>Cost of the money used: <b>${p2(all)}</b></span>`;
      explain(f.calc, [
        ['Interest is due on what is used:', T`${u.value}\cdot 4.5\% = ${F(I)}`],
        ['Fee for the promise of the bank:', T`${b.value ? 20 : 20 - u.value}\cdot ${P(c.value, 2)} = ${F(fee, 3)}`],
        ['Effective cost:', T`\frac{${F(I)} + ${F(fee, 3)}}{${u.value}} = ${P(all, 2)}`],
        ['The fee buys reliability: with an uncommitted line the bank may say no just when the money is needed.', null],
      ]);
    }
    upd();
  }

  function vizSegs(root) {
    const data = [
      ['Pension fund, life insurer', 'long', 'investment grade', 'To match promises due in decades. Regulation often forbids high yield.'],
      ['Company with spare cash', 'short', 'investment grade', 'Commercial paper, repo, asset-backed commercial paper: the money may be needed soon.'],
      ['Central bank', 'intermediate', 'government', 'It buys and sells Treasury notes to increase or reduce the reserves of banks.'],
      ['Commercial bank', 'all maturities', 'government', 'It manages its interest rate and liquidity risk with them.'],
      ['Bond fund, bond ETF', 'intermediate', 'investment grade', 'It follows the mandate described in its prospectus, usually an index.'],
      ['High-yield fund, hedge fund', 'intermediate', 'high yield', 'It takes on credit risk for a higher return.'],
      ['Distressed debt fund', 'any', 'close to default or in it', 'It buys cheaply from those who have to sell, and hopes for recovery or a good restructuring.'],
    ];
    const f = frame(root, 'Who buys what?', 'Move the slider: where does each investor stand on the map of maturity and credit quality?');
    const k = slider(f.ctr, { label: 'Investor', min: 0, max: 6, step: 1, value: 0, format: q => data[q][0] }, upd);
    function upd() {
      const d = data[k.value], col = { short: [0], intermediate: [1], long: [2] }[d[1]] || [0, 1, 2], row = { government: 0, 'investment grade': 1, 'high yield': 2 }[d[2]] ?? 3, names = ['Government', 'Investment-grade corporate', 'High yield', 'Distressed'];
      f.plot.innerHTML = table(['', 'Short (up to 1 year)', 'Intermediate (1–10 years)', 'Long (over 10 years)'], names.map((n, i) => [n, ...[0, 1, 2].map(j => i === row && col.includes(j) ? '<b style="color:var(--series-3)">● here</b>' : '·')]), [row]);
      f.out.innerHTML = `<span>${d[0]}: <b>${d[1]}</b>${d[1] === 'any' || d[1] === 'all maturities' ? '' : ' maturity'}, <b>${d[2]}</b></span>`;
      explain(f.calc, [['Why?', null], [d[3], null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/markets',
    kicker: 'CFA Level I · Fixed Income · Readings 49–51',
    title: 'Issuance, Trading, Corporate and Government Bond Markets',
    lead: 'The bond market is larger than the stock market, yet far fewer people see it: there is no central hall and no constantly flashing price. Who borrows here, for how long and against what? How does a company get money for a week, a bank overnight, or a state for thirty years? This chapter shows the market behind the bond.',
    story: [
      ['mk-seg', '<path d="M20 8 V56 H108" fill="none" stroke="currentColor" stroke-width="3"/><rect x="28" y="36" width="22" height="14" fill="currentColor"/><rect x="54" y="24" width="22" height="14" fill="var(--hero-accent)"/><rect x="80" y="12" width="22" height="14" fill="none" stroke="currentColor" stroke-width="3"/>', 'The map', 'Issuer, quality, maturity'],
      ['mk-prim', '<circle cx="24" cy="32" r="12" fill="var(--hero-accent)"/><path d="M40 32 H64 M56 24 L64 32 L56 40" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="82" cy="18" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="98" cy="42" r="8" fill="none" stroke="currentColor" stroke-width="3"/>', 'Issue and trading', 'Primary and secondary market'],
      ['mk-repo', '<path d="M24 22 H92 M84 14 L92 22 L84 30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M96 44 H28 M36 36 L28 44 L36 52" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Repo', 'Sell today, buy back tomorrow'],
      ['mk-gov', '<path d="M20 26 L60 8 L100 26 Z M28 30 V48 M46 30 V48 M74 30 V48 M92 30 V48 M18 54 H102" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="40" r="6" fill="var(--hero-accent)"/>', 'The state', 'Auctions and benchmarks'],
    ],
    secs: [
      ['mk-theory', 'Theory', 'Theory: a market without a market place', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Investment grade</b><p>Rating of BBB− / Baa3 or better.</p></div>
<div><b>High yield (speculative, junk)</b><p>BB+ / Ba1 or worse.</p></div>
<div><b>Primary market</b><p>New bonds: the issuer gets the money.</p></div>
<div><b>Secondary market</b><p>Investors trade among themselves.</p></div>
<div><b>OTC market</b><p>Over the counter: trading by phone and screen with dealers.</p></div>
<div><b>Bid and ask</b><p>The dealer buys at the bid price and sells at the higher ask price.</p></div>
<div><b>Rollover risk</b><p>Maturing debt cannot be replaced with new debt.</p></div>
<div><b>Collateral</b><p>Assets pledged for a loan.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1694 the <b>Bank of England</b> was founded because the king needed 1.2 million pounds for a war, and nobody would lend to him alone. The investors got a fixed 8% and a bank, the state got its money in twelve days. Government debt and the modern bond market have grown up together ever since. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three questions place every bond</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Who issues it?</span><p>Government (sovereign or not), company, or a special purpose entity against a pool of assets.</p></div>
<div class="fcard"><span class="flabel">How likely is payment?</span><p>Investment grade or high yield. A bond that has fallen from the first group to the second is a <b>fallen angel</b>.</p></div>
<div class="fcard"><span class="flabel">For how long?</span><p>Short: up to 1 year. Intermediate: 1 to 10 years. Long: over 10 years.</p></div>
</div>
<p>Further aspects: currency, geography, and environmental, social and governance (ESG) features.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There is always someone to refinance us.</b> Short-term borrowing is cheap as long as this is true. In 2008 it was not, and healthy companies were suddenly left without money.</p>
<p><b>2. Collateral can be sold at its market price.</b> If everybody sells the same thing at once, it cannot. Hence the haircut.</p>
<p><b>3. Dealers quote prices.</b> The secondary market lives on dealers willing to hold stocks of bonds. If their capital runs out, spreads jump.</p>
<p><b>4. Government debt is the safest.</b> Usually true in its own currency. For debt in foreign currency history knows many exceptions.</p>
</div>`],
      ['mk-seg', 'Map and indexes', 'Market segments, investors and indexes', T`
<table class="t"><tr><th>Quality</th><th>Short</th><th>Intermediate</th><th>Long</th></tr>
<tr><td><b>Government</b></td><td>Treasury bills</td><td>Treasury notes</td><td>Treasury bonds</td></tr>
<tr><td><b>Investment-grade company</b></td><td>commercial paper, repo, asset-backed commercial paper</td><td>unsecured bonds, asset-backed securities</td><td>unsecured bonds, mortgage-backed securities</td></tr>
<tr><td><b>High yield</b></td><td>–</td><td>leveraged loans, secured bonds, fallen angels</td><td>–</td></tr></table>
<p>A good company chooses its maturity by purpose: commercial paper for short-term working capital, medium-term debt for permanent working capital, long-term debt for a factory. A riskier one takes what it is offered: secured loans.</p>
<viz segs>
<h3>Bond indexes: how do they differ from equity indexes?</h3>
<table class="t"><tr><th>Feature</th><th>Why?</th><th>Consequence</th></tr>
<tr><td><b>Many more constituents</b></td><td>a company has one or two classes of shares, but may have fifty bonds</td><td>index funds buy only a <b>sample</b></td></tr>
<tr><td><b>High turnover</b></td><td>bonds mature, new ones are issued</td><td>the index has to be reshuffled every month</td></tr>
<tr><td><b>The weights follow borrowing</b></td><td>the largest issuer is the state</td><td>whoever borrows the most has the largest weight; the maturity and quality of the index drift too</td></tr></table>
<p><b>Aggregate</b> indexes cover the whole market; <b>narrow</b> ones only a region, sector, rating or maturity, or they screen by ESG aspects as well. A benchmark is good if its sector, credit quality and maturity correspond to those of the fund.</p>`],
      ['mk-prim', 'Issue and trading', 'Primary and secondary markets', T`
<deal issue>
<table class="t"><tr><th>Concept</th><th>What does it mean?</th></tr>
<tr><td><b>Public offering</b></td><td>registered with the authority, anyone may buy</td></tr>
<tr><td><b>Private placement</b></td><td>only for selected investors; less disclosure, less liquid</td></tr>
<tr><td><b>Underwritten offering</b></td><td>the investment bank guarantees the price: the risk of failure is with the bank</td></tr>
<tr><td><b>Best efforts</b></td><td>the bank only does its best for a commission; the risk stays with the issuer</td></tr>
<tr><td><b>Shelf registration</b></td><td>one master prospectus for the total amount, then bonds are issued in portions when money is needed</td></tr>
<tr><td><b>Debut issuer</b></td><td>issues bonds for the first time, usually to replace bank loans. Weeks of roadshow</td></tr>
<tr><td><b>Repeat issuer</b></td><td>if investment grade and with shelf registration, done in a few hours</td></tr></table>
<h3>Secondary market</h3>
<p>There are exchanges and electronic platforms, but most trading is with dealers (<b>quote-driven OTC market</b>). The bid-ask spread shows liquidity: for a freshly issued government bond a fraction of a basis point, for a small, old (<b>seasoned</b>) corporate bond 10 to 20 basis points or more.</p>
<div class="box key"><p><b>On-the-run</b> bond: the latest issue of the given maturity. It is the most actively traded, so its yield is the benchmark. Older ones are <b>off-the-run</b>.</p></div>
<p><b>Distressed debt:</b> bonds of an issuer that is bankrupt or close to it. Many investors are forced to sell because their rules forbid low ratings. So paradoxically an otherwise rarely traded bond becomes lively in trouble. The buyer hopes for a turnaround, for higher recovery than expected, or for a good restructuring.</p>
<h3>Compared with shares</h3>
<table class="t"><tr><th></th><th>Shares</th><th>Bonds</th></tr>
<tr><td>Issue</td><td>rare</td><td>frequent, since old debts mature</td></tr>
<tr><td>Trading</td><td>mostly on exchanges, order-driven</td><td>mostly OTC, with dealers</td></tr>
<tr><td>How many kinds per issuer?</td><td>one or two</td><td>many</td></tr>
<tr><td>Liquidity</td><td>of one share high</td><td>very different, most are hardly traded</td></tr></table>`],
      ['mk-short', 'Short-term funding', 'Short-term funding of companies and banks', T`
<h3>Nonfinancial companies: loans</h3>
<table class="t"><tr><th>Credit line</th><th>How reliable?</th><th>Price</th></tr>
<tr><td><b>Uncommitted</b></td><td>the bank may say no at any time</td><td>only interest: MRR + spread</td></tr>
<tr><td><b>Committed</b></td><td>the bank has committed itself, often for just under a year; at the end it need not renew: <b>renewal risk</b></td><td>interest + commitment fee (about 0.5%)</td></tr>
<tr><td><b>Revolving (revolver)</b></td><td>the most reliable, often for several years, with covenants</td><td>similar to committed</td></tr></table>
<viz fund>
<p><b>Secured loan:</b> weaker companies pledge receivables, inventory or fixed assets. <b>Factoring:</b> the company sells its receivables at a discount, and the factor also takes over their collection. The discount depends on the creditworthiness of the <i>customers</i> and on the costs of collection.</p>
<h3>Commercial paper (CP)</h3>
<p>An unsecured short-term security, usually for less than three months, mostly in discount form. Only the best companies can issue it; for them it is cheaper than a bank loan. It is used for working capital or as <b>bridge financing</b> until long-term financing is ready. It is usually rolled over at maturity, therefore investors expect a <b>backup line of credit</b> behind it. On the international market: Eurocommercial paper (ECP).</p>
<h3>Banks and other financial institutions</h3>
<table class="t"><tr><th>Source</th><th>What to know</th></tr>
<tr><td><b>Demand deposits</b></td><td>checking accounts: available at any time, hardly any interest</td></tr>
<tr><td><b>Operational deposits</b></td><td>of large customers, for payments, custody, clearing</td></tr>
<tr><td><b>Savings deposits, CDs</b></td><td>for a fixed term. <b>Negotiable</b> certificate of deposit: can be sold before maturity. Nonnegotiable: early withdrawal is penalized</td></tr>
<tr><td><b>Interbank loans</b></td><td>from one day to one year, secured (repo) or not; the rate is based on the MRR, for example SOFR</td></tr>
<tr><td><b>Central bank funds market</b></td><td>banks lend each other their excess reserves</td></tr>
<tr><td><b>Discount window</b></td><td>loan from the central bank as lender of last resort: more expensive, with closer scrutiny</td></tr>
<tr><td><b>CP and ABCP</b></td><td>see the diagram</td></tr></table>
<deal abcp>`],
      ['mk-repo', 'Repo', 'Repurchase agreements', T`
<deal repo>
<viz repo>
<div class="fgrid">
<div class="fcard"><span class="flabel">Loan</span>$$L = \frac{V}{\text{initial margin}}$$</div>
<div class="fcard"><span class="flabel">Repurchase price</span>$$L\left(1 + r\,\frac{d}{360}\right)$$</div>
<div class="fcard"><span class="flabel">Haircut</span>$$\frac{V - L}{V}$$</div>
<div class="fcard"><span class="flabel">Variation margin</span>$$\small \text{initial margin}\cdot L_t - V_t$$<p>Positive: the borrower must give more.</p></div>
</div>
<p>One day: <b>overnight repo</b>. Longer: <b>term repo</b>. If any security of a kind is suitable: <b>general collateral</b>. If a certain one is needed: <b>special</b>. The rules are laid down in the master repurchase agreement. Although legally it is a sale, the seller retains the benefits of owning the bond (coupon, gain, loss).</p>
<h3>What is it used for?</h3>
<table class="t"><tr><th>Who?</th><th>Why?</th></tr>
<tr><td>Dealer</td><td>finances its stock of bonds</td></tr>
<tr><td>Money market fund, pension fund</td><td>earns interest safely on spare cash</td></tr>
<tr><td>Central bank</td><td>buys securities: more money in the economy; sells them: less</td></tr>
<tr><td>Short seller</td><td>borrows the bond through a <b>reverse repo</b>: lends money, gets the bond, sells it, later buys it back and returns it</td></tr></table>
<h3>What does the repo rate depend on?</h3>
<div class="compare">
<div><b>Higher, if</b><p>other money market rates are higher; the term is longer (with a normal curve); collateral is weaker; the haircut is too small; the collateral is not actually delivered.</p></div>
<div><b>Lower, if</b><p>the collateral is of good quality; or just that bond is in great demand (special). In an extreme case it may be negative: the lender of money is glad to get the bond.</p></div>
</div>
<h3>Risks</h3>
<p><b>Default</b> (the borrower does not buy back), <b>collateral</b> (it is worth less when it has to be sold), <b>margining</b> (wrong or late calculation), <b>legal</b> (the contract cannot be enforced), <b>netting and settlement</b> (offsetting, delivery). In a <b>tri-party repo</b> an agent, usually a custodian bank, manages the collateral: this is cheaper and safer in operation, but credit risk remains. Without it: bilateral repo.</p>`],
      ['mk-long', 'Investment grade, high yield', 'Long-term corporate debt: investment grade and high yield', T`
<table class="t"><tr><th></th><th>Investment grade</th><th>High yield</th></tr>
<tr><td><b>Main fear of investors</b></td><td>downgrade</td><td>default, and how much is lost then</td></tr>
<tr><td><b>Yield</b></td><td>mostly the benchmark, small spread</td><td>a large part of it is spread</td></tr>
<tr><td><b>Covenants</b></td><td>few, for example on liens and leaseback</td><td>many: debt ratios, new debt, dividends</td></tr>
<tr><td><b>Collateral</b></td><td>rarely</td><td>often</td></tr>
<tr><td><b>Maturity</b></td><td>many, up to 30 years</td><td>usually at most 10 years</td></tr>
<tr><td><b>Standardization</b></td><td>high</td><td>individual</td></tr>
<tr><td><b>Early repayment</b></td><td>rarely</td><td>callable, or a loan that can be prepaid: if the company improves, it refinances</td></tr>
<tr><td><b>Behaviour of the price</b></td><td>like that of a government bond</td><td>like that of a share</td></tr></table>
<div class="box key"><p>Whoever borrows for a short time saves on yield, but takes on rollover risk. An investment-grade company can spread its maturities; a high-yield one has fewer choices.</p></div>`],
      ['mk-gov', 'Government debt', 'Government issuers and auctions', T`
<div class="compare">
<div><b>Developed market</b><p>Stable, diversified economy, transparent fiscal policy, debt in a reserve currency.</p></div>
<div><b>Emerging market</b><p>Faster growth, but tax revenue may depend on one commodity. <br><b>Domestic debt:</b> in its own currency, held by residents. <br><b>External debt:</b> owed to foreigners; if it is in dollars, the investor has no direct currency risk, but the state must obtain the dollars somewhere.</p></div>
</div>
<p>The accounts of the state show less than the truth: on its <b>economic balance sheet</b> future taxes are also assets, and promised pensions are also liabilities.</p>
<h3>For how long should the state borrow?</h3>
<p>According to <b>Ricardian equivalence</b> it does not matter whether the state collects taxes or borrows, or for how long: citizens know that they will have to pay later, and save accordingly. This holds only if they save more when they expect higher taxes, have rational expectations, can borrow and lend without costs, and pass the tax savings on to their descendants. In reality these do not hold. Therefore states issue across all maturities.</p>
<table class="t"><tr><th>Advantage of short-term debt</th><th>Advantage of longer maturities</th></tr>
<tr><td>safe and liquid, similar to a deposit, so its yield is low. But too much of it means rollover risk</td><td>benchmark for other bonds; hedging of interest rate risk; collateral for repos; tool of monetary policy</td></tr></table>
<h3>Auctions</h3>
<viz auc>
<p><b>Noncompetitive bid:</b> “I want this much at whatever price”, always satisfied. <b>Competitive bid:</b> with a yield. <b>Primary dealers</b> must bid at every auction, also submit bids on behalf of others, and are the counterparties of the central bank. A state that wants steadier yields and a wide circle of buyers usually chooses the single-price auction. In a multiple-price auction bids are typically closer together and larger.</p>
<h3>Nonsovereign issuers</h3>
<table class="t"><tr><th>Issuer</th><th>Source of repayment</th></tr>
<tr><td><b>Agency, quasi-government</b></td><td>own revenue and often state support; for example Ginnie Mae. Yield close to that of the state</td></tr>
<tr><td><b>General obligation (GO) bond</b></td><td>taxes of the region or town</td></tr>
<tr><td><b>Revenue bond</b></td><td>fees of a project, for example of a bridge</td></tr>
<tr><td><b>Supranational</b></td><td>contributions of member states; for example the World Bank. High quality</td></tr></table>
<h3>Government and corporate bonds compared</h3>
<p>The state issues at regular, pre-announced auctions, a company when it needs money, through a syndicate of banks. Some buyers of government bonds have <b>non-economic goals</b>: central banks, foreign reserves, banks fulfilling regulations. Their demand pushes the yield down.</p>`],
      ['mk-prac', 'In practice', 'How is it done in practice? One day at the treasury of a bank', T`
<ol class="steps">
<li><b>7:30, cash position</b><span class="who">treasurer</span><p>By evening the bank will be short of 400 million euros: a large customer is withdrawing its deposit.</p></li>
<li><b>8:00, what is there to pledge?</b><span class="who">repo desk</span><p>German government bonds worth 415 million. One of them is in great demand today: it is “special”, its repo rate is 0.6 percentage points lower than that of the others.</p></li>
<li><b>8:20, the deal</b><span class="who">trader</span><p>Lends out the special bond first, because money is cheapest against it. General collateral for the rest. Initial margin 102%.</p></li>
<li><b>9:00, tri-party agent</b><span class="who">custodian bank</span><p>Selects the securities, checks their value, and blocks them.</p></li>
<li><b>11:00, government auction</b><span class="who">primary dealer desk</span><p>Bids for 250 million: 100 for customers (noncompetitive), 150 on its own account at three different yields.</p></li>
<li><b>15:00, margin call</b><span class="who">back office</span><p>The bonds pledged yesterday have fallen by 0.4%: securities worth 1.1 million have to be added by four o’clock.</p></li>
<li><b>Tomorrow morning</b><p>The repo expires. It is rolled over, if everything goes well. This “if” is rollover risk.</p></li>
</ol>`],
    ],
    deals: {
      issue: { w: 720, h: 230, aria: 'Issue and trading of a bond', nodes: { I: { x: 95, y: 65, label: 'Issuer', sub: 'needs money', kind: 'me', w: 130 }, U: { x: 360, y: 65, label: 'Investment bank', sub: 'underwriter', kind: 'bank', w: 150 }, V: { x: 625, y: 65, label: 'Investors', sub: 'funds, insurers', kind: 'mkt', w: 140 }, D: { x: 625, y: 185, label: 'Dealers', sub: 'secondary market', kind: 'bank', w: 150 } }, edges: [{ from: 'I', to: 'U', label: 'bonds', color: 'c1', lane: 1 }, { from: 'U', to: 'I', label: 'money', color: 'c3', lane: 1 }, { from: 'U', to: 'V', label: 'bonds', color: 'c1', lane: 1 }, { from: 'V', to: 'U', label: 'money', color: 'c3', lane: 1 }, { from: 'V', to: 'D', label: 'later trading', color: 'muted', both: true }], caption: 'The issuer gets money only once, at issue. What investors do with the bond afterwards no longer brings it money, but determines how cheaply it can borrow next time.' },
      abcp: { w: 720, h: 170, aria: 'Asset-backed commercial paper', nodes: { B: { x: 95, y: 65, label: 'Bank', sub: 'sponsor', kind: 'me', w: 130 }, S: { x: 360, y: 65, label: 'SPE', sub: 'off the balance sheet', kind: 'bank', w: 160 }, V: { x: 625, y: 65, label: 'Investors', sub: 'hold ABCP', kind: 'mkt', w: 140 } }, edges: [{ from: 'B', to: 'S', label: 'short-term loans', color: 'c1', lane: 1 }, { from: 'S', to: 'B', label: 'money', color: 'c3', lane: 1 }, { from: 'S', to: 'V', label: 'ABCP', color: 'c4', lane: 1 }, { from: 'V', to: 'S', label: 'money', color: 'c3', lane: 1 }], notes: [{ x: 360, y: 135, text: 'The bank also gives the SPE a backup credit line.' }], caption: 'The bank transfers its short-term loans to a special purpose entity (SPE), which issues commercial paper against them. The risk of the loans goes to the investors, but because of the backup line part of it stays with the bank.' },
      repo: { w: 720, h: 200, aria: 'Repurchase agreement', nodes: { S: { x: 110, y: 100, label: 'Seller of the bond', sub: 'borrows money: repo', kind: 'me', w: 170 }, L: { x: 610, y: 100, label: 'Buyer of the bond', sub: 'lends money: reverse repo', kind: 'bank', w: 190 } }, edges: [{ from: 'S', to: 'L', label: 'day 0: bond', color: 'c1', lane: 3 }, { from: 'L', to: 'S', label: 'day 0: loan', color: 'c3', lane: -1 }, { from: 'S', to: 'L', label: 'at the end: loan + interest', color: 'c4', lane: -1, dash: true }, { from: 'L', to: 'S', label: 'at the end: the same bond', color: 'c5', lane: 3, dash: true }], caption: 'A repo looks like two sales, but in essence it is a loan against collateral. The difference between the two prices is the interest.' },
    },
    viz: { segs: vizSegs, fund: vizFund, repo: vizRepo, auc: vizAuc },
    qa: [
      ['How do fixed-income indexes differ from equity indexes?', 'They have many more constituents, because one issuer may have dozens of bonds; therefore index funds buy only a sample. Their turnover is higher, since bonds mature and new ones are issued continually. Their weights depend on who borrows how much, so governments have a large weight, and the maturity and credit quality of the index also change with issuance. For this reason the benchmark of a fund must match its sector, quality and maturity.', ['more constituents, sampling', 'high turnover', 'weights follow issuance', 'benchmark match']],
      ['Explain how a repo works, and what protects the lender.', 'One party sells a security and undertakes to buy it back later at a higher price. In essence this is a secured loan, whose interest is the difference between the two prices, annualized as the repo rate. The lender is protected by the initial margin, that is the loan is smaller than the value of the collateral, and by variation margin, if the collateral loses value. There remain default, collateral, margining, legal and settlement risks. With a tri-party repo an agent handles the collateral.', ['sale and repurchase', 'secured loan', 'initial and variation margin', 'remaining risks']],
      ['Why can the repo rate on a certain bond be lower than on others?', 'Because the lender of money wants just that bond, for example to deliver a short sale. If supply is scarce, it is willing to accept lower interest on the money lent in order to obtain the bond. This is called a special repo, in contrast to general collateral. In an extreme case the rate may even be negative. Besides this, a repo rate is lower with better collateral and a shorter term.', ['special collateral', 'short sellers', 'scarcity', 'negative rate possible']],
      ['Compare long-term debt of investment-grade and high-yield issuers.', 'With investment grade the yield is determined mainly by the benchmark and the main worry is a downgrade; there are few covenants, issues are standardized, and maturity may be up to thirty years. With high yield the spread is a large part of yield and investors worry about default and recovery; there are more covenants, often collateral, maturity is usually at most ten years, and early repayment is typical. High-yield returns therefore behave more like shares.', ['downgrade vs default', 'covenants', 'maturity', 'equity-like']],
      ['Compare single-price and multiple-price auctions.', 'In both, noncompetitive bids are filled first, then the competitive ones from the lowest yield up to the amount offered; the last successful yield is the cut-off yield. In a single-price auction every winner pays the price belonging to the cut-off yield, so participation is safer, the circle of buyers is wider, and yields are less volatile. In a multiple-price auction everyone pays the price they bid; bids are therefore cautious, close together, and usually larger.', ['cut-off yield', 'same price for all', 'pay as bid', 'breadth and volatility']],
      ['What does Ricardian equivalence say, and why do states nevertheless issue at several maturities?', 'According to the theory it makes no difference whether the state finances itself with taxes or debt, or at what maturity, because citizens foresee future taxes and save. The conditions are rational expectations, additional saving, perfect capital markets, and passing on the savings to descendants. These do not hold in reality. Relying on short-term debt creates rollover risk, while a wide range of maturities provides benchmarks, hedging tools, collateral, and a tool for monetary policy.', ['taxes vs debt', 'unrealistic assumptions', 'rollover risk', 'benchmark, collateral']],
    ],
    probs: [
      ['Repo: loan and haircut', 'The market value of the bond is 8,000,000, initial margin 105%, repo rate 3.6%, term 45 days (actual/360). Calculate the loan, the haircut and the repurchase price.', [
        ['Loan', T`$$\frac{8{,}000{,}000}{1.05} = 7{,}619{,}048$$`],
        ['Haircut', T`$$1 - \frac{1}{1.05} = 4.76\%$$`],
        ['Repurchase price', T`$$7{,}619{,}048\cdot\left(1 + 0.036\cdot\frac{45}{360}\right) = 7{,}653{,}333$$`],
        ['Interpretation', 'The interest is 34,286. The haircut is not the same as the margin of 5%, because it is measured on the value of the bond.']]],
      ['Repo: variation margin', 'Continued. After 20 days the bond is worth 7,900,000. How much additional collateral is needed?', [
        ['Loan with interest', T`$$7{,}619{,}048\cdot\left(1 + 0.036\cdot\frac{20}{360}\right) = 7{,}634{,}286$$`],
        ['Collateral needed', T`$$7{,}634{,}286\cdot 1.05 = 8{,}016{,}000$$`],
        ['Variation margin', T`$$8{,}016{,}000 - 7{,}900{,}000 = 116{,}000$$`],
        ['Interpretation', 'Of this 100,000 is due to the fall in price and 16,000 to accrued interest.']]],
      ['Credit line', 'A committed credit line of 30 million, commitment fee 0.4% on the unused part, interest MRR 2.8% + 1.7%. Average use 12 million. What does the money used cost?', [
        ['Interest', T`$$12\cdot 4.5\% = 0.540$$`],
        ['Fee', T`$$18\cdot 0.4\% = 0.072$$`],
        ['Effective cost', T`$$\frac{0.612}{12} = 5.1\%$$`]]],
      ['Auction', 'Amount offered 500 million. Noncompetitive bids: 120. Competitive bids: 2.40%: 150; 2.44%: 130; 2.47%: 160; 2.52%: 200. What is the cut-off yield, and how much does the last winner get?', [
        ['Left for competitive bids', T`$$500 - 120 = 380$$`],
        ['Filling them', T`$$150 + 130 = 280,\qquad 380 - 280 = 100$$`],
        ['Cut-off', T`At 2.47% only 100 of the 160 bid is filled, so the cut-off yield is $2.47\%$.`],
        ['Who pays what?', 'Single-price: everyone gets 2.47%. Multiple-price: the first 2.40%, the second 2.44%, the third 2.47%.']]],
    ],
    mcq: [
      ['A bond was issued as BBB+, and is now BB. It is called:', ['a debut issue', 'a fallen angel', 'a seasoned bond'], 1, 'It has fallen from investment grade to high yield.'],
      ['Which investor is the most likely to buy a 30-year investment-grade corporate bond?', ['A life insurer', 'A company with excess cash', 'A money market fund'], 0, 'It has long-term liabilities.'],
      ['Compared with equity indexes, bond indexes have:', ['fewer constituents and lower turnover', 'more constituents and higher turnover', 'more constituents and lower turnover'], 1, 'Many bonds per issuer, constantly maturing.'],
      ['With a best-efforts offering the risk that the bonds do not sell is borne by:', ['the investment bank', 'the issuer', 'the regulator'], 1, 'The bank does not guarantee the price.'],
      ['Which credit line is the most reliable for the borrower?', ['Uncommitted', 'Committed', 'Revolving'], 2, 'Often for several years.'],
      ['The backup line behind commercial paper reduces:', ['interest rate risk', 'rollover risk', 'currency risk'], 1, 'It pays if the paper cannot be renewed.'],
      ['Market value of the collateral 1,030,000, initial margin 103%. The loan is:', ['1,000,000', '999,100', '1,060,900'], 0, T`$1{,}030{,}000/1.03$.`],
      ['The repo rate is lower, other things being equal, if:', ['the term is longer', 'the collateral is hard to obtain', 'the collateral is of poor quality'], 1, 'This is a special repo.'],
      ['A hedge fund wants to short a government bond. It enters into:', ['a reverse repo, lending cash', 'a repo, borrowing cash', 'factoring'], 0, 'It gets the bond as collateral, and sells it.'],
      ['Compared with investment-grade bonds, high-yield bonds usually have:', ['fewer covenants', 'longer maturity', 'returns more similar to shares'], 2, 'Their cash flow is more uncertain.'],
      ['In a single-price auction a successful bidder pays:', ['its own bid', 'the price belonging to the cut-off yield', 'the average of bids'], 1, 'Everyone the same.'],
      ['A bond repaid from the tolls of a bridge is a:', ['general obligation bond', 'revenue bond', 'supranational bond'], 1, 'The source is the project.'],
    ],
    sum: {
      formulas: [
        ['repo: amount of the loan', T`$L = V/\text{initial margin}$`, 'dividing, not multiplying'],
        ['repo: haircut', T`$(V - L)/V$`, 'on the value of the bond'],
        ['repo: repurchase price', T`$L(1 + r\cdot d/360)$`, 'repo rate is annual'],
        ['repo: variation margin', T`$\text{initial margin}\cdot L_t - V_t$`, 'positive: the borrower adds'],
        ['effective cost of a credit line', T`$\dfrac{\text{interest} + \text{fee}}{\text{amount used}}$`, 'on which part is the fee due?'],
      ],
      mistakes: [['Confusing repo and reverse repo.', 'Repo: gives the bond, gets money. Reverse repo: the opposite.'], ['Equating initial margin and haircut.', 'Margin 105% = haircut 4.76%.'], ['Thinking tri-party repo removes credit risk.', 'It only makes operation safer.'], ['Ranking bids at an auction from the highest yield.', 'From the lowest yield, that is the highest price.'], ['Thinking an issuer gets money from secondary trading.', 'Only at issue.']],
      terms: [['fallen angel', 'was investment grade, no longer'], ['shelf registration', 'one prospectus, several issues'], ['seasoned bond', 'issued longer ago'], ['on-the-run', 'latest issue of a maturity'], ['factoring', 'sale of receivables'], ['ABCP', 'asset-backed commercial paper'], ['general collateral / special', 'any / a certain bond as collateral'], ['primary dealer', 'must bid at auctions'], ['cut-off yield', 'the highest successful yield']],
      goals: [['Market segments, issuers and investors', '<a href="#mk-seg">Part 1</a>'], ['Types of fixed-income indexes', '<a href="#mk-seg">Part 1</a>, T1'], ['Primary and secondary markets, compared with shares', '<a href="#mk-prim">Part 2</a>'], ['Short-term funding of companies and banks', '<a href="#mk-short">Part 3</a>, P3'], ['Repo: uses, benefits, risks', '<a href="#mk-repo">Part 4</a>, T2, T3, P1, P2'], ['Investment grade and high yield', '<a href="#mk-long">Part 5</a>, T4'], ['Funding of sovereign and nonsovereign issuers', '<a href="#mk-gov">Part 6</a>, T6'], ['Issue and trading of government and corporate bonds', '<a href="#mk-gov">Part 6</a>, T5, P4']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { V: ['Market value of the collateral', ''], Vt: ['Value of the collateral today', ''], L: ['Amount of the loan', 'The purchase price in the repo.'], Lt: ['Loan with the interest accrued so far', ''], r: ['Repo rate', 'Annual rate.'], d: ['Term in days', ''] },
    symbols: [['V_t', 'Vt'], ['L_t', 'Lt'], ['V', 'V'], ['L', 'L'], ['r', 'r'], [/(?<![A-Za-z\\])d(?=\}\{360\})/, 'd']],
    terms: [['custodian bank', 'A bank that keeps securities safe.'], ['reserve currency', 'A currency that central banks hold as reserves, for example the dollar.'], ['working capital', 'Short-term assets minus short-term liabilities.'], ['roadshow', 'Presentation of the issuer to investors in several cities.'], ['winner’s curse', 'The winner is the one who overestimated the value the most.'], ['prospectus', 'Official description of an issue.'], ['leaseback', 'We sell an asset and then rent it.'], ['syndicate', 'A group of banks doing a deal together.'], ['receivables', 'What customers still owe.']],
  });
})();
