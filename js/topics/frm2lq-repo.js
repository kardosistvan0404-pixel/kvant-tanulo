/* FRM Part II · Liquidity and Treasury Risk · Repurchase Agreements and Financing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSet(root) {
    const f = frame(root, 'Settlement of a repo', 'Sale today, repurchase later; interest on a 360-day basis.');
    const N = slider(f.ctr, { label: 'Face value (million)', min: 1, max: 200, step: 1, value: 100, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Invoice price (% of face value)', min: 60, max: 140, step: 0.5, value: 111.5, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Haircut', min: 0, max: 0.4, step: 0.005, value: 0.02, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Repo rate', min: -0.01, max: 0.08, step: 0.0005, value: 0.025, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Days', min: 1, max: 180, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const V = N.value * p.value / 100, L = V * (1 - h.value), I = L * r.value * d.value / 360;
      f.plot.innerHTML = table(['', 'A (dealer, borrows cash)', 'B (money fund, lends cash)'], [['Today', `bonds away, cash +${n2(L)}`, `cash −${n2(L)}, bonds in custody`], [`Day ${d.value}`, `cash −${n2(L + I)}, bonds back`, `cash +${n2(L + I)}, bonds away`], ['Result', `financing cost ${n3(I)}`, `interest ${n3(I)}`]], [1]);
      f.out.innerHTML = `<span>Repurchase price <b>${n3(L + I)}</b> million</span><span>A finances ${n2(V - L)} from own funds</span>`;
      explain(f.calc, [['Loan:', T`${n0(N.value)}\cdot ${F(p.value / 100, 3)}\cdot (1 - ${F(h.value, 3)}) = ${F(L, 2)}`], ['Repayment:', T`${F(L, 2)}\left(1 + ${FP(r.value, 4)}\cdot\tfrac{${d.value}}{360}\right) = ${F(L + I, 3)}`]]);
    }
    upd();
  }

  function vizWho(root) {
    caseLab(root, 'Why do they enter into a repo?', 'Three motives.', [
      ['A money market fund wants to invest 500 million safely until tomorrow.', 0, 'Cash management', 'Accepts any security of the agreed class: general collateral.'],
      ['A dealer holds 2 billion of bonds for sale to customers.', 1, 'Financing a long position', 'Repo as the borrower of cash, rolled every day.'],
      ['A hedge fund expects a fall in the price of exactly the ten-year bond of last week.', 2, 'Covering a short position', 'Reverse repo: borrows this very security.'],
      ['A city has collected taxes and pays salaries in three weeks.', 0, 'Cash management', 'Safety and liquidity matter more than yield.'],
      ['A dealer has sold a bond to a customer that it does not have.', 2, 'Covering a short position', 'Without the bond delivery fails.'],
    ], ['Invest cash', 'Finance a long position', 'Borrow a security']);
  }

  function vizSpc(root) {
    const f = frame(root, 'What is specialness worth?', 'Bond worth 100 million. Repo rate for general collateral (GC) and for this bond.');
    const g = slider(f.ctr, { label: 'GC rate', min: 0, max: 0.06, step: 0.0005, value: 0.0425, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Special spread (GC less special rate)', min: 0, max: 0.06, step: 0.0005, value: 0.015, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Days on special', min: 1, max: 120, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const v = 100 * s.value * d.value / 360, y = v / 100 / 0.085;
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [0, 120], label: 'Days', format: n0 }, y: { domain: [0, Math.max(0.05, 100 * s.value * 120 / 360) * 1.05], label: 'Advantage (million)', format: n1 }, series: [{ type: 'line', data: linspace(0, 120, 30).map(t => [t, 100 * s.value * t / 360]), color: C1, width: 3 }, { type: 'points', data: [[d.value, v]], color: C2, r: 7 }] });
      f.plot.querySelector('.b').innerHTML = table(['', 'Rate', 'Interest over the term'], [['Borrow with GC', p2(g.value), n3(100 * g.value * d.value / 360)], ['Borrow with this bond', p2(g.value - s.value).replace('-', '−'), n3(100 * (g.value - s.value) * d.value / 360).replace('-', '−')], ['Advantage', p2(s.value), n3(v)]], [2]);
      f.out.innerHTML = `<span>Financing advantage: <b>${n0(v * 1e6)}</b></span><span>equals about <b>${n1(y * 1e4)} bp</b> of yield for a ten-year bond</span>`;
      explain(f.calc, [['', T`100\,\text{m}\cdot ${P(s.value, 2)}\cdot\frac{${d.value}}{360} = ${F(v * 1e6, 0)}`], ['Hence new bonds trade at a lower yield than older ones: buyers pay for the option to finance cheaply. Duration of 8.5 assumed.', null]]);
    }
    upd();
  }

  function vizAuc(root) {
    const f = frame(root, 'Special spread over the auction cycle', 'Stylised, own numbers: on-the-run bond, auctions every 90 days.');
    const a = slider(f.ctr, { label: 'Peak just before the auction (bp)', min: 10, max: 300, step: 5, value: 120, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Reopening on day', min: 10, max: 80, step: 1, value: 30, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Additional supply through the reopening', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const g = t => { const c = t % 90, base = a.value * (c / 90) ** 1.6; return c < r.value ? a.value * 0.5 * (c / r.value) ** 1.4 : base * (1 - z.value * 0.6 * Math.exp(-(c - r.value) / 25)); };
      draw(f.plot, { height: 190, x: { domain: [0, 270], label: 'Days (auctions on day 0, 90, 180)', format: n0 }, y: { domain: [0, a.value * 1.1], label: 'Special spread (bp)', format: n0 }, series: [{ type: 'line', data: linspace(0, 269.9, 540).map(t => [t, g(t)]), color: C1, width: 3 }, { type: 'vline', value: 90 }, { type: 'vline', value: 180 }] });
      f.out.innerHTML = `<span>Average spread <b>${n0(mean(linspace(0, 89.9, 180).map(g)))} bp</b></span><span>Shortly before the auction ${n0(g(89.9))}, just after ${n0(g(0.5))}</span>`;
      explain(f.calc, [['After an auction there is plenty of supply: the spread is small. As the bonds find their way into permanent portfolios, they are scarce in the repo market. Then the next auction makes a new bond the darling, and short sellers move to it (“roll”).', null], ['Actual spreads are volatile; in crises every government bond is in demand.', null]]);
    }
    upd();
  }

  function vizHc(root) {
    const f = frame(root, 'Haircut spiral', 'Dealer with equity of 10 billion finances bonds through repo.');
    const h0 = slider(f.ctr, { label: 'Haircut before', min: 0.02, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Haircut after', min: 0.02, max: 0.5, step: 0.005, value: 0.08, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Price fall in the emergency sale', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const A0 = 10 / h0.value; let A = A0, E = 10, n = 0; const S = [[0, A0]]; for (let i = 1; i <= 8; i++) { const t0 = E / x.value; if (t0 >= A - 1e-6) break; const sold = A - Math.max(0, t0); E -= l.value * A * (i === 1 ? 1 : 0.5); A = Math.max(0, Math.min(A - sold, Math.max(0, E) / x.value)); S.push([i, A]); n = i; if (E <= 0) break; }
      draw(f.plot, { height: 180, x: { domain: [0, 8], label: 'Round', format: n0 }, y: { domain: [0, A0 * 1.05], label: 'Bonds held (billion)', format: n0 }, series: [{ type: 'line', data: S.concat([[8, A]]), color: C2, width: 3 }, { type: 'points', data: S, color: C2, r: 5 }] });
      f.out.innerHTML = `<span>From ${n0(A0)} to <b>${n0(A)}</b> billion</span><span>Equity left <b>${n1(Math.max(0, E))}</b></span><span>${E <= 0 ? '<b>Insolvent</b>' : `${n} round${n === 1 ? '' : 's'}`}</span>`;
      explain(f.calc, [['Maximum position:', T`\frac{E}{h}:\ \frac{10}{${F(h0.value, 3)}} = ${F(A0, 0)}\ \to\ \frac{${F(Math.max(0, E), 1)}}{${F(x.value, 3)}} = ${F(Math.max(0, E) / x.value, 0)}`], ['Not a run by withdrawals, but the same result: the lender merely says “five percent more”. Loss of the first sale is valued on the entire holding, half of it in later rounds (own rule).', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/repo', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 14',
    title: 'Repurchase Agreements and Financing',
    lead: 'Somebody sells a bond for 100 million today and at the same time promises to buy it back tomorrow for 100.012 million. Legally two sales. Economically a loan with a pledge. The whole business is worth trillions a day, is considered to be boring, and in one week in March 2008 it brought down a bank in business for 85 years.',
    tex: T`P_{back} = \htmlClass{c-beta}{P_0}\left(1 + \htmlClass{c-prem}{r_{repo}}\,\frac{d}{360}\right)`,
    legend: [['c-beta', 'loan (after haircut)'], ['c-prem', 'repo rate']],
    story: [
      ['re-mec', '<path d="M18 22 H92 M80 12 L94 22 L80 32 M102 44 H28 M40 34 L26 44 L40 54" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="22" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="44" r="6" fill="var(--hero-accent)"/>', 'Mechanics', 'Sell and buy back'],
      ['re-spe', '<path d="M12 50 H34 L58 14 V48 L82 14 V48 L106 14" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 56 H110" stroke="currentColor" stroke-width="4"/>', 'General and special', 'Any bond, or this one'],
      ['re-hai', '<rect x="16" y="12" width="88" height="40" fill="none" stroke="currentColor" stroke-width="5"/><rect x="80" y="12" width="24" height="40" fill="var(--hero-accent)"/>', 'Haircuts', 'Buffer of the lender'],
      ['re-cri', '<path d="M14 14 L44 20 L62 28 L74 56" fill="none" stroke="currentColor" stroke-width="6"/><path d="M84 14 L104 34 M104 14 L84 34" stroke="var(--hero-accent)" stroke-width="7"/>', 'Crisis cases', 'Bear Stearns and Lehman'],
    ],
    secs: [
      ['re-theory', '0. Theory', 'A loan dressed as a sale', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Repo</b><p>Sale of securities with an agreement to repurchase.</p></div>
<div><b>Reverse repo</b><p>The same trade from the point of view of the cash lender.</p></div>
<div><b>Haircut</b><p>Loan is smaller than the market value of collateral.</p></div>
<div><b>General collateral (GC)</b><p>Any security of a class is accepted.</p></div>
<div><b>Special</b><p>A certain security in demand; its owner borrows below GC.</p></div>
<div><b>On-the-run</b><p>Most recently issued bond of a maturity.</p></div>
<div><b>Tri-party repo</b><p>An agent keeps and values the collateral.</p></div>
<div><b>Fail</b><p>A security is not delivered on time.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The Federal Reserve used repos from 1917 to lend to banks because a new tax made ordinary loans more expensive. Dealers discovered in the 1950s that they could finance their inventories in this way. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a dressed-up loan has an advantage in bankruptcy</h3>
<p>Because the lender legally owns the collateral, it can be sold at once if the counterparty defaults. The “safe harbour” makes repo cheap and also makes everybody leave at once.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Collateral can be sold at the stated value less haircut.</b> True for government bonds, not for mortgage securities in 2008.</p>
<p><b>2. Repos are renewed.</b> A one-day loan financing a 30-year bond is a daily renewed trust.</p>
<p><b>3. Collateral makes the counterparty irrelevant.</b> The error of theory: many cash lenders do not want the bonds of a bankrupt bank even at a discount.</p>
</div>`],
      ['re-mec', '1. Mechanics', 'Sell and buy back', T`
<viz vizSet>
<deal dealRep>
<h3>Who and why?</h3>
<viz vizWho>
<p>Motives: invest cash safely (money market funds, municipalities, companies), finance long positions (dealers, hedge funds) and borrow securities for short sales (reverse repo). For market makers repo is the raw material: without it neither inventories nor short sales.</p>
<p>In the hierarchy of funding: equity (most stable, dearest), long-term debt, unsecured short-term, repo (cheap, liquid, but not stable). Open and evergreen repos or longer terms increase stability.</p>`],
      ['re-spe', '2. General and special', 'Any bond, or this one', T`
<p><b>GC</b>: the cash is in the foreground. The lender only wants safety; rate close to the overnight rate, usually slightly below Fed funds. In crises the GC rate for government bonds falls further, as everybody wants to lend against them.</p>
<p><b>Special</b>: the security is in the foreground. Whoever needs it to deliver a short sale lends cash at a low rate, sometimes 0% or less.</p>
<viz vizSpc>
<div class="fgrid">
<div class="fcard"><span class="flabel">Special spread</span>$$s = r_{GC}-r_{special}$$</div>
<div class="fcard"><span class="flabel">Financing advantage</span>$$P\cdot s\cdot\frac{d}{360}$$</div>
</div>
<h3>Auction cycle</h3>
<viz vizAuc>
<p>Upper limit: whoever fails to deliver receives the price later, so loses interest; before 2009 the special rate could hardly fall below 0, thus the spread was at most the GC rate. When rates were near zero in 2008 this lost its deterrent effect, and fails rose to trillions. Since May 2009 a <b>penalty</b> of 3% less the Fed funds target applies (at least 0; later supplemented by a floor of 1%): the special spread can rise to about 3% even if interest rates are zero.</p>
<p>This is one reason why on-the-run bonds yield less than older ones: buyers pay for liquidity and for the value of cheap financing.</p>`],
      ['re-hai', '3. Haircuts', 'Buffer of the lender', T`
<viz vizHc>
<table class="t"><thead><tr><th>Risk</th><th>For the cash lender</th><th>For the cash borrower</th></tr></thead><tbody>
<tr><td>Counterparty</td><td>default and value of collateral lower than the loan</td><td>lender does not return the securities (haircut lost)</td></tr>
<tr><td>Liquidity</td><td>collateral can only be sold slowly</td><td>no renewal, or higher haircut</td></tr>
<tr><td>Operational</td><td>valuation, custody</td><td>substitution, settlement</td></tr>
</tbody></table>
<p>Protection: haircut, daily margin calls, better collateral, shorter term, right-way risk (collateral that does not fall when the counterparty defaults). All of them help the lender and hurt the borrower in a crisis.</p>
<p>From 2009 the Fed warned that haircuts in tri-party repo hardly moved until the end: lenders do not raise them, they simply stop lending.</p>`],
      ['re-cri', '4. Crisis cases', 'Bear Stearns and Lehman', T`
<table class="t"><thead><tr><th></th><th>Bear Stearns, March 2008</th><th>Lehman, September 2008</th></tr></thead><tbody>
<tr><td>Before</td><td>replaced unsecured commercial paper by secured funding (from 20.7 to 3.9 billion during 2007) and considered itself safer</td><td>lengthened funding only in part, much illiquid collateral</td></tr>
<tr><td>Trigger</td><td>rumours, losses of internal funds in 2007</td><td>loss announced on 10 September, no buyer</td></tr>
<tr><td>Repo</td><td>lenders refused to renew even against government bonds and agency securities</td><td>JPMorgan as the clearing bank asked for billions of additional collateral; illiquid securities at doubtful values</td></tr>
<tr><td>End</td><td>sale to JPMorgan with help of the Fed on 16 March</td><td>bankruptcy on 15 September</td></tr>
<tr><td>Lesson</td><td>secured funding is not stable merely because it is secured</td><td>the agent in tri-party repo is itself a creditor with its own interests</td></tr>
</tbody></table>
<p>JPMorgan and Lehman’s estate argued in court for years: did the clearing bank use its position (Lehman), or did it lend to the last while others had long gone (JPMorgan)? In 2016 most was settled by payment of over 1.4 billion dollars.</p>
<p>Later episodes: 17 September 2019 (GC jumped to around 10% because of taxes and settlement of new bonds), March 2020 (hedge funds’ basis trades). More: <a href="#/frm2lq/dealer">Dealer banks</a>. Central clearing of repos in US government bonds is becoming mandatory (according to the SEC’s schedule from mid-2027).</p>`],
      ['re-prac', 'In practice', 'A repo desk’s day', T`
<ol class="steps">
<li><b>7:00</b><span class="who">trader</span><p>Position list: long 14.2 billion, short 9.8.</p></li>
<li><b>7:15</b><span class="who">trader</span><p>GC 4.30%; the new ten-year bond 2.85%: special.</p></li>
<li><b>7:30</b><span class="who">trader</span><p>Lend own holding of the ten-year (400 million) overnight: advantage of 16,111.</p></li>
<li><b>8:30</b><span class="who">trader</span><p>Finance corporate bonds with a money fund, haircut 5%, one month.</p></li>
<li><b>10:00</b><span class="who">risk</span><p>Limit: at most 35% of repos overnight; any fund at most 8%.</p></li>
<li><b>12:00</b><span class="who">settlement</span><p>One delivery fails; borrow replacement.</p></li>
<li><b>15:00</b><span class="who">collateral</span><p>Margin calls: 6 million in, 4 out.</p></li>
<li><b>17:00</b><span class="who">treasury</span><p>Tomorrow due: 5.1 billion. Substitute lined up for 80%.</p></li>
</ol>`],
    ],
    deals: { dealRep: { w: 740, h: 270, aria: 'Repo between dealer and money fund', nodes: { A: { x: 120, y: 60, label: 'Dealer A', sub: 'sells, buys back', kind: 'me', w: 160 }, B: { x: 620, y: 60, label: 'Money fund B', sub: 'lends cash', kind: 'mkt', w: 160 }, T: { x: 370, y: 210, label: 'Tri-party agent', sub: 'keeps, values', kind: 'bank', w: 170 } }, edges: [{ from: 'B', to: 'A', label: 'cash today, back with interest later', color: 'c1', both: true }, { from: 'A', to: 'T', label: '', color: 'c2', both: true }, { from: 'T', to: 'B', label: '', color: 'muted', dash: true }], caption: 'Red: bonds go to the agent and return at the end. In a bilateral repo they go directly to B.' } },
    viz: { vizSet, vizWho, vizSpc, vizAuc, vizHc },
    qa: [
      ['Describe the mechanics of a repo and calculate its settlement.', 'A sells securities to B at an agreed price, usually market value less haircut, and undertakes to repurchase them on a later date at this price plus interest at the repo rate, on a 360-day basis. Economically it is a secured loan from B to A; for B it is a reverse repo. Example: 100 million at 2.5% for 30 days gives 100.208 million.', ['sale and repurchase', 'formula', 'reverse repo']],
      ['What motives do participants have?', 'Cash investors such as money market funds and municipalities want safety, liquidity and some yield. Dealers and hedge funds finance long positions cheaply. Short sellers and market makers borrow a specific security to deliver it. The first accept general collateral, the last need specials.', ['three motives', 'GC vs special']],
      ['What are special spreads, and how do they behave over the auction cycle?', 'The special spread is GC rate less the rate for a particular security. It is highest for on-the-run Treasuries because they are liquid and preferred for short sales. It typically is low just after an auction, rises with scarcity until the next one, and falls with reopenings. It is volatile and rises in crises; the fails penalty limits it.', ['definition', 'scarcity before auction', 'limits']],
      ['How do counterparty and liquidity risk arise in repos?', 'The lender loses if the borrower defaults and collateral is worth less than the loan; haircuts, margin calls and good collateral reduce this. The borrower risks non-renewal or higher haircuts and then must sell assets at depressed prices. Efforts by lenders to reduce their risk transfer it to the borrower as liquidity risk.', ['lender', 'borrower', 'transfer of risk']],
      ['What role did repo play in the collapse of Bear Stearns and Lehman?', 'Both financed large, partly illiquid inventories short-term. Bear Stearns had shifted from unsecured to secured funding, yet lenders refused to renew even against high-quality collateral. At Lehman lenders withdrew, and its tri-party clearing bank demanded additional collateral. It showed that repo is a run-prone source and that collateral does not replace confidence.', ['Bear: secured but not stable', 'Lehman: clearing bank', 'lesson']],
    ],
    probs: [
      ['Settlement (2 points)', 'Face value of 100 million, price 111.5, haircut 2%, 2.5%, 30 days. Loan and repayment?', [
        ['Loan', T`$$109.27$$`],
        ['Repayment', T`$$109.27\,(1 + 0.025/12) = 109.498$$`]]],
      ['Financing advantage (3 points)', '100 million, GC 4.25%, special 2.75%, 30 days. Advantage? In basis points of yield with a duration of 8.5?', [
        ['Advantage', T`$$125{,}000$$`],
        ['Yield', T`$$\frac{0.125\%}{8.5} = 1.5\ \text{bp}$$`]]],
      ['Leverage (3 points)', 'Equity 10. Haircut 3%, then 8%. Maximum position before and after (no price loss)? Sales?', [
        ['Before', T`$$333$$`],
        ['After', T`$$125$$`],
        ['Sales', T`$$208$$`]]],
      ['Loss of the lender (3 points)', 'Loan of 95 against bonds of 100. Dealer defaults; sale takes a week at 91. Loss? Haircut that would have been enough?', [
        ['Loss', T`$$4$$`],
        ['Haircut', T`$$9\%$$`]]],
      ['Fails penalty (3 points)', 'Fed funds target 0.25%. Penalty rate under the 3% rule? Cost of failing with 50 million for five days? Highest special spread if GC is 0.20%?', [
        ['Rate', T`$$2.75\%$$`],
        ['Cost', T`$$50\,\text{m}\cdot 2.75\%\cdot 5/360 = 19{,}097$$`],
        ['Spread', T`$$\text{special down to about } -2.75\%:\ \approx 2.95\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Hedge fund Falcon has equity of 200 million. It buys 3 billion of 20-year off-the-run bonds and sells short the same amount of on-the-run bonds. Long position: repo at GC 4.30%, haircut 2%. Short position: reverse repo at the special rate of 3.10%. The spread between the yields is 9 basis points. After a month, volatility rises, and lenders ask for 6%.</p>',
    mcq: [
      ['Case: monthly (30 days) cost of the special spread:', ['3.0 million', '0.3 million', '10.75 million', '36 million'], 0, '3 billion × 1.2% × 30/360.'],
      ['Case: haircut requirement on the long position rises by:', ['120 million', '60 million', '180 million', '12 million'], 0, '3 billion × 4 points.'],
      ['Case: why does Falcon receive only 3.10% on its cash?', ['It needs exactly this bond, and others need it too', 'Its rating is bad', 'The bond is risky', 'The central bank sets this rate'], 0, 'The security, not the cash, is scarce.'],
      ['Case: Falcon’s most dangerous risk is:', ['a forced sale because of haircuts before the spread converges', 'default of the US', 'exchange rates', 'too much liquidity'], 0, 'Compare LTCM in 1998.'],
      ['In a repo the party selling the security:', ['borrows cash', 'lends cash', 'buys protection', 'holds a call option'], 0, 'It repays with interest at repurchase.'],
      ['Which investor is typically satisfied with general collateral?', ['Money market fund', 'Short seller of a specific bond', 'Market maker with a failed delivery', 'Arbitrageur of on-the-run bonds'], 0, 'It is interested in safety, not in a specific bond.'],
      ['The special spread of the on-the-run bond is usually lowest:', ['shortly after the auction', 'shortly before the next auction', 'during crises', 'at the end of its life'], 0, 'New supply is still in dealers’ hands.'],
      ['The fails penalty introduced in 2009:', ['allows special rates below zero when interest rates are low', 'abolished short sales', 'fixes GC at 3%', 'applies to shares only'], 0, 'Those who fail pay; so they are willing to pay to borrow the bond.'],
      ['Bear Stearns had replaced commercial paper with repo. Why did it not help?', ['Repo lenders also refused to renew, out of distrust', 'Repo was prohibited', 'It had no collateral', 'Rates were too low'], 0, 'Secured funding also depends on confidence.'],
      ['A higher haircut:', ['protects the lender and withdraws liquidity from the borrower', 'raises the loan', 'lowers collateral requirement', 'changes nothing for the borrower'], 0, 'With a fixed amount of securities the loan falls.'],
      ['Right-way risk with collateral means:', ['its value tends to hold or rise when the counterparty defaults', 'it is issued by the counterparty', 'its value falls with the counterparty', 'it is not traded'], 0, 'Government bonds against a bank are the typical example.'],
      ['Interest on a loan of 109.27 million for 30 days at 2.5% (360):', ['227,646', '224,527', '2,731,750', '22,765'], 0, '109.27 million × 0.025 / 12.'],
    ],
    sum: {
      formulas: [['repayment', T`$P_0(1+r\,d/360)$`, ''], ['financing advantage', T`$P\,(r_{GC}-r_{sp})\,d/360$`, 'special'], ['maximum position', T`$E/h$`, 'h: haircut'], ['fails penalty', T`$\max(3\%-r_{FF},0)$`, 'original rule']],
      mistakes: [['Seller = lender.', 'Borrows cash.'], ['Secured = stable.', 'Run-prone.'], ['Special = high rate.', 'Low rate.'], ['365 days.', '360 (sterling 365).']],
      terms: [['off-the-run', 'older issues'], ['reopening', 'additional sale of an existing bond'], ['evergreen repo', 'extends automatically with notice period'], ['basis trade', 'cash bond against future'], ['safe harbour', 'exemption from the stay in bankruptcy']],
      goals: [['Mechanics, motives', '<a href="#re-mec">Part 1</a>, T1, T2, P1'], ['GC, special, auction cycle', '<a href="#re-spe">Part 2</a>, T3, P2, P5'], ['Risks', '<a href="#re-hai">Part 3</a>, T4, P3, P4'], ['Crisis', '<a href="#re-cri">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/nondeposit">Managing Nondeposit Liabilities</a>. Next: <a href="#/frm2lq/ltp">Liquidity Transfer Pricing</a>.',
    },
    defs: { P: ['Loan amount or price', ''], b: ['Repayment', ''], r: ['Repo rate', ''], g: ['Rate for general collateral', ''], s: ['Special rate, or special spread s', ''], d: ['Days', ''], E: ['Equity', ''], h: ['Haircut', ''], f: ['Fed funds target rate', ''] },
    symbols: [['P_{back}', 'b'], ['P_0', 'P'], ['r_{repo}', 'r'], ['r_{GC}', 'g'], ['r_{special}', 's'], ['r_{sp}', 's'], ['r_{FF}', 'f'], ['P', 'P'], ['s', 's'], ['d', 'd'], ['E', 'E'], ['h', 'h'], ['r', 'r']],
    terms: [['margin calls', 'Demand for additional collateral.'], ['market makers', 'Dealers quoting buying and selling prices.'], ['short sales', 'Sale of borrowed securities.']],
  });
})();
