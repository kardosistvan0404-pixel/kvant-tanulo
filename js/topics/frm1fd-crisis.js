/* FRM Part I · Foundations of Risk Management · Anatomy of the Great Financial Crisis
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTease(root) {
    const f = frame(root, 'The loan that had to be refinanced', 'Mortgage of 200,000 over 30 years. Low teaser rate for two years, then a much higher one.');
    const a = slider(f.ctr, { label: 'Teaser rate', min: 0.01, max: 0.09, step: 0.0025, value: 0.07, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Rate afterwards', min: 0.05, max: 0.14, step: 0.0025, value: 0.105, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'House prices a year', min: -0.15, max: 0.15, step: 0.01, value: -0.06, format: h0 }, upd);
    const l = slider(f.ctr, { label: 'Loan-to-value ratio at the start', min: 0.7, max: 1, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const pay = (B, r, n) => B * r / 12 / (1 - (1 + r / 12) ** -n), p1x = pay(200000, a.value, 360), k = (1 + a.value / 12) ** 24, B2 = 200000 * k - p1x * (k - 1) / (a.value / 12), p2x = pay(B2, b.value, 336), H = 200000 / l.value * (1 + g.value) ** 2, ltv = B2 / H;
      f.plot.innerHTML = bars([{ label: 'Payment, first two years', w: 100 * p1x / Math.max(p1x, p2x), color: C1, text: n0(p1x) }, { label: 'Payment afterwards', w: 100 * p2x / Math.max(p1x, p2x), color: C2, text: n0(p2x) }]) + bars([{ label: 'Debt after two years', w: 100 * B2 / Math.max(B2, H), color: C4, text: n0(B2) }, { label: 'Value of the house', w: 100 * H / Math.max(B2, H), color: C5, text: n0(H) }]);
      f.out.innerHTML = `<span>Payment shock: <b>${h0(p2x / p1x - 1)}</b></span><span>Loan-to-value ratio: <b>${p0(ltv)}</b></span><span>${ltv < 0.9 ? 'Can refinance: all is well' : ltv < 1 ? 'Refinancing is difficult' : '<b>Debt exceeds the house: default pays</b>'}</span>`;
      explain(f.calc, [
        ['Value of the house after two years:', T`\frac{200{,}000}{${F(l.value, 2)}}\cdot(1 ${g.value < 0 ? '-' : '+'} ${F(Math.abs(g.value), 2)})^2 = ${F(H, 0)}`],
        ['Loan-to-value ratio:', T`\frac{${F(B2, 0)}}{${F(H, 0)}} = ${P(ltv, 0)}`],
        ['The loan was not designed to be repaid from income, but to be replaced by a new one after two years. This functions exactly as long as prices rise. Set prices to +10% and to −6%.', null],
      ]);
    }
    upd();
  }

  function vizCdo(root) {
    const f = frame(root, 'How BBB became AAA, and then nothing', 'First stage: mortgage pool, BBB tranche from 3% to 7% of losses. Second stage: 100 such BBB tranches in a CDO whose senior tranche starts at 30%.');
    const L = slider(f.ctr, { label: 'Loss of the mortgage pools', min: 0, max: 0.2, step: 0.0025, value: 0.05, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Differences between the pools (standard deviation)', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Start of the senior CDO tranche', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const R = rng(5), Z = Array.from({ length: 400 }, () => normal(R)), t = x => Math.min(1, Math.max(0, (x - 0.03) / 0.04)), M = l => mean(Z.map(z => t(l + s.value * z))), Sn = l => Math.max(0, (M(l) - a.value) / (1 - a.value)), X = linspace(0, 0.2, 60);
      draw(f.plot, { height: 220, x: { domain: [0, 0.2], label: 'Loss of the mortgage pools', format: p0 }, y: { domain: [0, 1.04], label: 'Loss of the tranche', format: p0 }, legend: [{ label: 'BBB tranches', color: C4 }, { label: 'AAA tranche of the CDO', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, M(x)]), color: C4, width: 3 }, { type: 'line', data: X.map(x => [x, Sn(x)]), color: C2, width: 3 }, { type: 'vline', value: L.value, color: MUTED }] });
      f.out.innerHTML = `<span>BBB tranches lose <b>${p0(M(L.value))}</b></span><span>The “AAA” built from them loses <b>${p0(Sn(L.value))}</b></span>`;
      explain(f.calc, [
        ['One BBB tranche with an average pool loss:', T`\frac{${P(L.value, 2)} - 3\%}{4\%} \to ${P(t(L.value), 0)}`],
        ['Senior tranche of the CDO:', T`\frac{\max(${P(M(L.value), 0)} - ${P(a.value, 0)},\ 0)}{1 - ${P(a.value, 0)}} = ${P(Sn(L.value), 0)}`],
        ['The rating rested on the idea that BBB tranches would fail independently of one another. But they are thin slices with the same trigger: if house prices fall across the country, almost all fail at once. Between a loss of 4% and of 8% the senior tranche falls from perfect to worthless.', null],
      ]);
    }
    upd();
  }

  function vizRepo(root) {
    const f = frame(root, 'The run on repo', 'Assets of 100: 50 financed by repo, 40 long-term, 10 equity. Lenders demand a haircut, and forced sales depress prices.');
    const h = slider(f.ctr, { label: 'New haircut', min: 0, max: 0.45, step: 0.01, value: 0.2, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Price fall per 10 of assets sold', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'General fall in prices', min: 0, max: 0.15, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const need = 50 * h.value; let sell = 0, pr = 1 - p.value; for (let i = 0; i < 60; i++) { pr = Math.max(0.2, 1 - p.value - k.value * sell / 10); sell = Math.min(100, need / pr); }
      const rest = (100 - sell) * pr, debt = 90 - Math.min(need, sell * pr), E = rest - debt;
      f.plot.innerHTML = table(['', 'Before', 'After'], [['Assets', '100.0', n1(rest)], ['Repo', '50.0', n1(50 - Math.min(need, sell * pr))], ['Long-term debt', '40.0', '40.0'], ['Equity', '10.0', n1(E)]], [3]);
      f.out.innerHTML = `<span>To be sold: <b>${n1(sell)}</b> (nominal)</span><span>Price: <b>${p0(pr)}</b></span><span>${E < 0.05 ? '<b>Insolvent</b>: a liquidity problem has become a solvency problem' : `Leverage: ${n1(rest / E)}`}</span>`;
      explain(f.calc, [
        ['Funding withdrawn:', T`50\cdot ${P(h.value, 0)} = ${F(need, 1)}`],
        ['Price after the sales:', T`1 - ${F(p.value, 3)} - ${F(k.value, 3)}\cdot\frac{${F(sell, 1)}}{10} = ${F(pr, 3)}`],
        ['Equity:', T`${F(rest, 1)} - ${F(debt, 1)} = ${F(E, 1)}`],
        ['Nobody has queued in front of a counter, and yet it is a bank run: professional lenders renew only in part. Average haircuts on structured securities rose from almost zero before the crisis to more than 40% after Lehman.', null],
      ]);
    }
    upd();
  }

  function vizMmf(root) {
    const f = frame(root, 'Breaking the buck', 'A money market fund promises 1.00 per share. It holds paper of a bank that becomes insolvent.');
    const s = slider(f.ctr, { label: 'Share of the bank’s paper', min: 0, max: 0.05, step: 0.001, value: 0.012, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Recovery', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Investors who leave at 1.00 before the correction', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const v = 1 - s.value * (1 - r.value), after = (v - w.value) / (1 - w.value);
      f.plot.innerHTML = table(['', 'Value per share'], [['Promise', '1.0000'], ['True value', n4(v)], ['For those who leave first', '1.0000'], ['For those who remain', n4(after)]], [3]);
      f.out.innerHTML = `<span>${v < 0.995 ? '<b>Below 0.995: the fund “breaks the buck”</b>' : 'Rounded, still 1.00'}</span>`;
      explain(f.calc, [
        ['True value:', T`1 - ${P(s.value, 1)}\cdot(1 - ${P(r.value, 0)}) = ${F(v, 4)}`],
        ['For the remaining investors:', T`\frac{${F(v, 4)} - ${F(w.value, 2)}}{1 - ${F(w.value, 2)}} = ${F(after, 4)}`],
        ['Whoever leaves first pays nothing, whoever stays pays for everybody. This makes fleeing sensible even with a tiny loss. In September 2008 a fund with 1.2% Lehman paper had to suspend payments; within a week investors withdrew hundreds of billions from similar funds, until the state guaranteed them.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const D = [['Jun 2007', 8, 'Two Bear Stearns hedge funds with subprime securities collapse.'], ['Aug 2007', 65, 'BNP Paribas freezes three funds; the market for asset-backed commercial paper dries up; central banks supply liquidity.'], ['Sep 2007', 80, 'Run on Northern Rock.'], ['Dec 2007', 90, 'The Federal Reserve introduces the Term Auction Facility and currency swaps with other central banks.'], ['Mar 2008', 70, 'Bear Stearns is sold to JPMorgan with help from the Federal Reserve; lending to securities dealers is introduced.'], ['Jul 2008', 72, 'IndyMac fails; Fannie Mae and Freddie Mac wobble.'], ['Sep 2008', 130, 'Fannie Mae and Freddie Mac under state control; Lehman insolvent; AIG rescued; a money market fund breaks the buck.'], ['Oct 2008', 300, 'TARP of 700 billion US dollars; governments in Europe support banks; Iceland’s banks collapse.'], ['Dec 2008', 140, 'Federal funds rate close to zero; purchases of mortgage securities begin.'], ['Mar 2009', 100, 'Stock markets reach their low; stress test of the largest American banks.'], ['Jul 2009', 30, 'Money market calms down; the recession in America ends in June.']];
    const f = frame(root, 'Fever curve of the crisis', 'Difference between three-month interbank rate and expected overnight rate (US dollar, basis points; rounded monthly values).');
    const i = slider(f.ctr, { label: 'Event', min: 1, max: D.length, step: 1, value: 7, format: v => D[v - 1][0] }, upd);
    function upd() {
      const d = D[i.value - 1];
      draw(f.plot, { height: 210, x: { domain: [1, D.length], label: 'From June 2007 to July 2009', format: v => (Number.isInteger(v) && (v === 2 || v === 5 || v === 8 || v === 11) ? D[v - 1][0] : '') }, y: { domain: [0, 320], label: 'Basis points', format: n0 }, series: [{ type: 'area', data: D.map((x, j) => [j + 1, x[1]]), color: C1 }, { type: 'points', data: [[i.value, d[1]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span><b>${d[0]}</b>: ${d[2]}</span>`;
      explain(f.calc, [
        ['Surcharge for an interbank loan of 1 billion for three months:', T`1{,}000\cdot\frac{${d[1]}}{10{,}000}\cdot\frac{90}{360} = ${F(1000 * d[1] / 1e4 / 4, 2)}\ \text{million}`],
        ['Before the crisis the surcharge was under ten basis points: nobody expected a bank to fail within three months. The spread measures fear of default and shortage of money at once.', null],
      ]);
    }
    upd();
  }

  function vizLemon(root) {
    const f = frame(root, 'Why everyone stops trading at once', 'Securities are worth 100 (good) or less (bad). Sellers know which, buyers do not.');
    const q = slider(f.ctr, { label: 'Share of bad securities', min: 0, max: 0.6, step: 0.01, value: 0.05, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Value of bad ones', min: 0, max: 90, step: 5, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Discount good sellers accept because they need money', min: 0, max: 30, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const p = x => 100 - x * (100 - b.value), ok = x => p(x) >= 100 - c.value, lim = Math.min(1, c.value / (100 - b.value)), X = linspace(0, 0.6, 120);
      draw(f.plot, { height: 200, x: { domain: [0, 0.6], label: 'Share of bad securities', format: p0 }, y: { domain: [0, 104], label: 'Market price', format: n0 }, legend: [{ label: 'price', color: C1 }, { label: 'lowest price for good sellers', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, ok(x) ? p(x) : b.value]), color: C1, width: 3 }, { type: 'hline', value: 100 - c.value, color: C4 }, { type: 'points', data: [[q.value, ok(q.value) ? p(q.value) : b.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>${ok(q.value) ? `Market works at <b>${n1(p(q.value))}</b>` : `<b>Good securities disappear</b>, only bad ones are offered at ${b.value}`}</span><span>Breaking point: <b>${p0(lim)}</b> bad ones</span>`;
      explain(f.calc, [
        ['Average value:', T`${P(1 - q.value, 0)}\cdot 100 + ${P(q.value, 0)}\cdot ${b.value} = ${F(p(q.value), 1)}`],
        ['The market breaks when the average falls below:', T`100 - ${c.value} = ${100 - c.value}\ \Rightarrow\ q \gt ${P(lim, 0)}`],
        ['A few bad securities suffice if nobody can identify them. For this reason the loss on subprime mortgages, a few hundred billion, could paralyse a system of many trillions. Transparency would have helped more than money.', null],
      ]);
    }
    upd();
  }

  const vizCb = root => caseLab(root, 'Which problem was to be solved?', 'Assign the measures of central banks and governments.', [
    ['Term Auction Facility: banks bid anonymously for central bank loans.', 0, 'Part 4', 'Without the stigma of the discount window.'],
    ['The Federal Reserve buys commercial paper of companies directly.', 1, 'Part 4', 'Commercial Paper Funding Facility.'],
    ['The state buys preference shares of banks (TARP).', 2, 'Part 4', ''],
    ['Swap lines with the European Central Bank for US dollars.', 0, 'Part 4', 'Dollar liquidity for foreign banks.'],
    ['Purchases of mortgage securities and government bonds.', 3, 'Part 4', 'Quantitative easing.'],
    ['Guarantee for money market funds.', 1, 'Part 4', ''],
    ['Reduction of the key rate to almost zero.', 3, 'Part 4', ''],
    ['Loans against securities to dealers who are not banks.', 0, 'Part 4', 'Primary Dealer Credit Facility.'],
  ], ['Liquidity of financial institutions', 'Markets without buyers', 'Lack of capital', 'Economy, long-term rates']);

  const vizWho = root => caseLab(root, 'Who contributed what?', 'Assign the statement to the participant.', [
    ['“I am paid per mortgage concluded. Whether it is repaid is none of my business.”', 0, 'Part 3', ''],
    ['“We have thirty years of data. House prices have never fallen nationwide.”', 1, 'Part 3', ''],
    ['“We have sold the loans, but granted a liquidity line to the vehicle that holds them.”', 2, 'Part 3', ''],
    ['“AAA with two tenths more interest? Buy.”', 3, 'Part 3', ''],
    ['“The issuer pays for our opinion and goes elsewhere if it does not like it.”', 1, 'Part 3', ''],
    ['“I earn 80,000 a year, trust me.”', 0, 'Part 3', 'Loans without proof of income were typical of brokers and borrowers.'],
    ['“We have insured the risk with an AAA insurer.” It insured the same thing for everybody.', 2, 'Part 3', ''],
  ], ['Broker and borrower', 'Rating agency', 'Bank', 'Investor']);

  KT.chapter({
    id: 'frm1fd/crisis', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 10',
    title: 'Anatomy of the Great Financial Crisis',
    lead: 'In 2006 around 600 billion US dollars of weak mortgages were granted in America, a small amount compared with the world’s wealth. Two years later the global financial system stood still. How can so small a spark cause such a fire? The answer lies not in the spark but in what was lying around: leverage, short-term money, and securities nobody understood.',
    tex: T`\htmlClass{c-beta}{\text{small loss}}\times\text{leverage}\times\text{short funding} = \htmlClass{c-prem}{\text{run}}`,
    legend: [['c-beta', 'the spark'], ['c-prem', 'the fire']],
    story: [
      ['cr-boom', '<path d="M14 34 L40 12 L66 34 V56 H14 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M74 52 L90 34 L98 40 L112 14" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'The boom', 'Cheap money and houses'],
      ['cr-sec', '<rect x="14" y="8" width="36" height="12" fill="currentColor"/><rect x="14" y="24" width="36" height="12" fill="currentColor" opacity=".7"/><rect x="14" y="40" width="36" height="12" fill="var(--hero-accent)"/><path d="M56 46 L72 30" stroke="currentColor" stroke-width="4"/><rect x="76" y="16" width="32" height="28" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Alchemy', 'From BBB to AAA'],
      ['cr-run', '<path d="M12 14 H108 M12 14 V54 M108 14 V54" stroke="currentColor" stroke-width="4"/><path d="M30 34 H70 M58 24 L72 34 L58 44" stroke="var(--hero-accent)" stroke-width="5" fill="none"/><path d="M84 20 V50" stroke="currentColor" stroke-width="4"/>', 'The run', 'Without queues in the street'],
      ['cr-ans', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 18 V46 M46 32 H74" stroke="var(--hero-accent)" stroke-width="7"/>', 'The answer', 'Central banks and lessons'],
    ],
    secs: [
      ['cr-theory', '0. Theory', 'How a spark becomes a fire', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Subprime mortgage</b><p>Home loan to a borrower with weak creditworthiness.</p></div>
<div><b>Teaser rate</b><p>Low rate for the first years.</p></div>
<div><b>CDO</b><p>Collateralised debt obligation: a pool of debt sold in tranches.</p></div>
<div><b>Repo</b><p>Loan against securities, often overnight.</p></div>
<div><b>Haircut</b><p>Difference between the value of the collateral and the loan.</p></div>
<div><b>Commercial paper</b><p>Short-term debt security; “asset-backed” if a vehicle holds securities behind it.</p></div>
<div><b>Shadow banking</b><p>Institutions that do what banks do, without deposits or bank supervision.</p></div>
<div><b>Systemic risk</b><p>Danger that the failure of one brings down all.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1873 Walter Bagehot, editor of The Economist, advised central banks: in a panic lend freely, against good collateral, at a high rate. In 1983 Diamond and Dybvig showed that a run can be rational: whoever expects the others to withdraw must do so too. In 2008 both ideas were applied to a system in which the depositors were money market funds and the counter a computer. For research on banking crises Bernanke, Diamond and Dybvig received the Nobel Prize in 2022. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: from credit loss to liquidity crisis and back</h3>
<deal cd>
<p>First came <b>losses</b> on mortgages. Then <b>uncertainty</b>: who holds them? Then <b>withdrawal of short-term money</b>, first from vehicles, then from banks. <b>Forced sales</b> depressed prices, which produced losses for others too, and the circle began again. It ended only when the state placed itself behind the system.</p>
<h3>Assumptions that turned out to be false</h3>
<div class="assume">
<p><b>1. House prices do not fall everywhere at the same time.</b> From 2006 to 2009 they fell by about 30% across the country.</p>
<p><b>2. The rating measures all risk.</b> It measures expected default under historical assumptions, not liquidity and not the price.</p>
<p><b>3. Risk has been dispersed.</b> Much of it had returned to the banks through credit lines, warehouses and their own purchases.</p>
<p><b>4. The market for short-term money is always open.</b> It closed within days.</p>
</div>`],
      ['cr-boom', '1. The boom', 'Cheap money and houses', T`
<ul>
<li>After 2001 the American central bank reduced its rate to 1% (2003); investors looked for yield.</li>
<li>House prices rose by around 10% a year, and with them the readiness to lend.</li>
<li>The share of subprime loans in new mortgages rose from under 10% to about 20% in 2006.</li>
<li>Standards declined: hardly any down payment, no proof of income (“liar loans”), no income, job or assets at all (“NINJA”).</li>
<li>Brokers earned commission per contract, lenders sold the loans on at once.</li>
</ul>
<viz vizTease>
<p>Why did defaults rise as early as 2006 and 2007, many of them within months? Weak borrowers, high loan-to-value ratios, fraud, resets of rates, and above all: prices no longer rose, so that refinancing as a way out disappeared.</p>`],
      ['cr-sec', '2. Alchemy', 'From BBB to AAA', T`
<viz vizCdo>
<h3>Why did the rating agencies go along with it?</h3>
<ul>
<li>Data came from good years; for the new loans there was hardly any history.</li>
<li>They relied on information from arrangers and did not check it.</li>
<li>They were paid by the issuer, a conflict of interest, and structured business was the most profitable part.</li>
<li>Dependence between tranches was underestimated; small errors in assumptions had huge effects.</li>
</ul>
<p>Investors bought because of the yield and because rules referred to ratings. Banks were allowed to hold less capital for an AAA tranche than for the loans in it. Many did not notice that the same rating for a company and for a CDO tranche describes two different animals.</p>
<viz vizLemon>`],
      ['cr-run', '3. The run', 'Without queues in the street', T`
<viz vizRepo>
<viz vizMmf>
<table class="t"><thead><tr><th>Market</th><th>What happened?</th></tr></thead><tbody>
<tr><td><b>Asset-backed commercial paper</b></td><td>volume fell by a third from August to December 2007; sponsoring banks took over the assets</td></tr>
<tr><td><b>Repo</b></td><td>higher haircuts, shorter terms, no longer against structured securities</td></tr>
<tr><td><b>Interbank market</b></td><td>loans for more than a few days hardly available</td></tr>
<tr><td><b>Money market funds</b></td><td>flight into funds with government bonds</td></tr>
</tbody></table>
<viz vizTime>
<h3>Who contributed what?</h3>
<viz vizWho>
<p>All large institutions that collapsed had fulfilled the minimum capital requirements shortly before. The rules had looked at the individual bank and its loans, but hardly at liquidity and not at the interplay of all.</p>`],
      ['cr-ans', '4. The answer', 'Central banks, governments, lessons', T`
<viz vizCb>
<table class="t"><thead><tr><th>Measure</th><th>Idea</th></tr></thead><tbody>
<tr><td><b>TAF</b> (Term Auction Facility)</td><td>loans to banks for a month, by auction, without stigma</td></tr>
<tr><td><b>TSLF, PDCF</b></td><td>government bonds or loans for securities dealers, against a wide range of collateral</td></tr>
<tr><td><b>CPFF, AMLF</b></td><td>support for commercial paper and money market funds</td></tr>
<tr><td><b>TALF</b></td><td>loans to buyers of new securitisations</td></tr>
<tr><td><b>Swap lines</b></td><td>dollars for foreign central banks</td></tr>
<tr><td><b>TARP</b></td><td>700 billion US dollars, mainly for recapitalising banks</td></tr>
<tr><td><b>Quantitative easing</b></td><td>purchases of bonds when the key rate is already at zero</td></tr>
</tbody></table>
<h3>Side effects</h3>
<p>Whoever has been rescued once hopes to be rescued again: <b>moral hazard</b>. State debt rose; in Europe the banking crisis turned into a sovereign debt crisis from 2010. The reforms are described in <a href="#/frm1fd/governance">The Governance of Risk Management</a>; the monetary background in <a href="#/cfa1econ/monetary">Monetary Policy</a>.</p>
<h3>Lessons for risk managers</h3>
<ol>
<li>Liquidity and credit risk are to be examined together, in all currencies and vehicles.</li>
<li>A rating does not replace your own analysis.</li>
<li>Ask where the risk is that you have sold.</li>
<li>If a strategy presupposes that prices always rise, calculate what happens if they fall.</li>
<li>Ask who will want to sell at the same time as you.</li>
</ol>`],
      ['cr-prac', 'In practice', 'August 2007: a treasurer’s week', T`
<ol class="steps">
<li><b>Tuesday</b><span class="who">treasury</span><p>A vehicle sponsored by the bank can renew only half of its commercial paper.</p></li>
<li><b>Wednesday</b><span class="who">treasury</span><p>Read the contract: the bank has granted a liquidity line of 4 billion, valid for 364 days, therefore without capital backing.</p></li>
<li><b>Thursday</b><span class="who">risk</span><p>Valuation of the securities in the vehicle. Three dealers give three prices, 20 points apart.</p></li>
<li><b>Thursday evening</b><span class="who">board</span><p>Let the vehicle default, or take it over? Reputation speaks for taking over.</p></li>
<li><b>Friday</b><span class="who">treasury</span><p>The bank needs 4 billion itself and asks others. They have the same problem.</p></li>
<li><b>Weekend</b><span class="who">treasury</span><p>Which securities does the central bank accept? They lie in the wrong legal entity.</p></li>
<li><b>Monday</b><span class="who">central bank</span><p>Loan against collateral, at a surcharge.</p></li>
<li><b>Later</b><span class="who">audit</span><p>What report would have shown the line and the location of the collateral beforehand?</p></li>
</ol>`],
    ],
    deals: {
      cd: { w: 740, h: 270, aria: 'Spiral of the crisis', nodes: { L: { x: 95, y: 65, label: 'Losses', sub: 'on mortgages', kind: 'mkt', w: 130 }, U: { x: 370, y: 65, label: 'Uncertainty', sub: 'who holds them?', kind: 'mkt', w: 145 }, W: { x: 640, y: 65, label: 'Withdrawal', sub: 'repo, commercial paper', kind: 'bank', w: 155 }, S: { x: 640, y: 205, label: 'Forced sales', sub: 'to raise money', kind: 'bank', w: 145 }, P: { x: 370, y: 205, label: 'Falling prices', sub: 'for everybody', kind: 'mkt', w: 145 } }, edges: [{ from: 'L', to: 'U', label: '', color: 'c1' }, { from: 'U', to: 'W', label: '', color: 'c2' }, { from: 'W', to: 'S', label: '', color: 'c2' }, { from: 'S', to: 'P', label: '', color: 'c2' }, { from: 'P', to: 'L', label: 'new losses', color: 'c4' }], caption: 'The circle can be interrupted by a buyer or lender who does not have to flee: in the end the state.' },
    },
    viz: { vizTease, vizCdo, vizLemon, vizRepo, vizMmf, vizTime, vizWho, vizCb },
    qa: [
      ['Which factors led to the boom in subprime mortgages before 2007?', 'Low interest rates and rising house prices, demand of investors for yield, and the possibility of selling loans on through securitisation. Brokers and lenders earned from volume rather than quality; standards declined, proof of income was dispensed with. Low initial rates made payments appear affordable. The model depended on continual refinancing at rising prices.', ['interest rates, prices', 'originate to distribute', 'lower standards']],
      ['Explain why AAA tranches of CDOs made of BBB mortgage tranches were so vulnerable.', 'A BBB tranche is a thin slice that loses nothing up to a certain pool loss and everything a little beyond it. If many such slices are packed together, diversification works only if the pools suffer losses independently. They all depended on the same factor, the American housing market. When prices fell across the country, practically all BBB tranches were hit at once, and the senior tranche of the CDO lost its protection in one go.', ['thin slices', 'common factor', 'cliff effect']],
      ['Describe the run in the wholesale funding markets and its transition to a solvency crisis.', 'Vehicles and investment banks financed long-term securities with repo and commercial paper. When the value of the collateral became doubtful, lenders demanded higher haircuts or did not renew. Borrowers had to sell assets, which depressed prices and equity, not only their own. A shortage of money thus became insolvency, although at the start many institutions were still sound on paper.', ['short-term money', 'haircuts', 'forced sales, equity']],
      ['What role did rating agencies play?', 'They gave the highest ratings to structured products on the basis of data from good years, trusted information from arrangers without checking it and underestimated dependence. As they were paid by issuers, there was a conflict of interest. Since investors and supervisory rules relied on ratings, the errors spread through the whole system; mass downgrades from 2007 then intensified the sales.', ['data and assumptions', 'issuer pays', 'reliance by rules']],
      ['Which measures did central banks take, and why were interest rate cuts not sufficient?', 'Cheaper money does not help if nobody lends it on. Central banks therefore extended the group of borrowers, the terms and the accepted collateral: auctions for banks, loans to dealers, support for commercial paper and money market funds, swap lines in dollars. When the key rate reached zero, they bought bonds in order to lower long-term rates. Governments added capital and guarantees.', ['liquidity facilities', 'markets', 'quantitative easing, capital']],
    ],
    probs: [
      ['Refinancing (3 points)', 'A house was bought with a loan-to-value ratio of 95% and a loan of 200,000. After two years the debt is 195,800. Prices fell by 6% a year, or rose by 10%. New loan-to-value ratio?', [
        ['Purchase price', T`$$200{,}000/0.95 = 210{,}526$$`],
        ['Falling', T`$$186{,}021\ \Rightarrow\ 105\%$$`],
        ['Rising', T`$$254{,}737\ \Rightarrow\ 77\%:\ \text{refinancing possible}$$`]]],
      ['Two stages (3 points)', 'BBB tranche covers pool losses from 3% to 7%. A CDO of such tranches (all pools with the same loss) has a senior tranche from 30%. Loss of the senior tranche with pool losses of 4%, 6% and 7%?', [
        ['4%', T`$$\text{BBB: } 25\% \lt 30\%\ \Rightarrow\ 0$$`],
        ['6%', T`$$\text{BBB: } 75\%\ \Rightarrow\ 45/70 = 64\%$$`],
        ['7%', T`$$100\%$$`]]],
      ['Haircut (3 points)', 'Assets 100, repo 50, long-term debt 40. The haircut rises from 0 to 20%. Sales depress the price of all assets to 95. Equity afterwards?', [
        ['To be sold', T`$$10/0.95 = 10.53\ \text{nominal}$$`],
        ['Remaining assets', T`$$89.47\cdot 0.95 = 85.0$$`],
        ['Equity', T`$$85 - 40 - 40 = 5:\ \text{halved}$$`]]],
      ['Money market fund (2 points)', '1.2% of the assets are worthless. True value per share? What remains for the others if 40% have already left at 1.00?', [
        ['Value', T`$$0.988$$`],
        ['Remaining', T`$$(0.988 - 0.4)/0.6 = 0.980$$`]]],
      ['Mistrust (2 points)', 'Bad securities are worth 20, good ones 100; sellers of good ones accept 92 at the lowest. At which share of bad ones does the market collapse?', [
        ['Condition', T`$$100 - 80q = 92$$`],
        ['Result', T`$$q = 10\%$$`]]],
    ],
    mcq: [
      ['The first phase of the crisis (summer 2007) became visible mainly in:', ['asset-backed commercial paper', 'government bonds', 'gold prices', 'the market for shares in small companies'], 0, 'Investors no longer renewed the short-term paper because nobody knew who held bad mortgages.'],
      ['Teaser-rate loans depended on:', ['refinancing at rising house prices', 'falling incomes', 'high down payments', 'state guarantees for borrowers'], 0, 'After two or three years the interest rate jumped. Without a higher house price no new loan could be obtained.'],
      ['A haircut of 10% on collateral worth 200 permits a loan of:', ['180', '190', '220', '20'], 0, '200 · (1 − 10%) = 180. If the haircut rises to 20%, 20 more must be found at once.'],
      ['Which statement about failed institutions such as Lehman and Bear Stearns is correct?', ['They had fulfilled regulatory capital requirements shortly beforehand.', 'They were financed mainly by insured deposits.', 'They held no mortgage securities.', 'They had very low leverage.'], 0, 'Capital ratios looked sufficient, but the short-term funding disappeared within days. Capital does not replace liquidity.'],
      ['The conflict of interest of rating agencies lay in:', ['payment by the issuers whose securities they rated', 'ownership by the central bank', 'payment by investors according to performance', 'the duty to publish ratings'], 0, 'Whoever sells the security chooses and pays the agency. A strict one loses the business.'],
      ['The Term Auction Facility had the advantage over the discount window that:', ['banks bore less stigma', 'it bought shares', 'it was open to private individuals', 'it required no collateral'], 0, 'Whoever goes to the discount window appears weak. In an auction many banks took part, anonymously.'],
      ['“Breaking the buck” means that:', ['a money market fund’s share falls below one dollar', 'the dollar depreciates by more than a cent', 'a repo is terminated early', 'a bank stops dividends'], 0, 'Its share is always supposed to be worth one dollar. In 2008 the Reserve Primary Fund lost on Lehman paper, and a run began.'],
      ['Structured investment vehicles were vulnerable because they:', ['financed long-term assets with short-term paper', 'had too much equity', 'invested only in government bonds', 'were financed by deposits'], 0, 'They lived from the difference between long and short interest rates, had hardly any equity, and depended on renewal every few weeks.'],
      ['The LIBOR–OIS spread is regarded as a measure of:', ['mistrust and scarcity of liquidity among banks', 'expected inflation', 'the slope of the yield curve', 'house prices'], 0, 'The overnight index swap contains almost no credit risk. What banks demand in addition for three months reflects fear.'],
      ['Which instrument was primarily intended to strengthen banks’ capital?', ['TARP', 'TAF', 'PDCF', 'currency swap lines'], 0, 'The Troubled Asset Relief Program bought shares in banks. The other three provided liquidity.'],
      ['NINJA loans are loans to borrowers:', ['without income, job or assets', 'from Japan', 'with an especially good rating', 'who pay a fixed rate'], 0, '“No income, no job, no assets.” That such loans were granted shows how little banks checked.'],
      ['Why did losses on a relatively small market affect the entire system?', ['Leverage, short-term funding and uncertainty about who held the losses amplified them.', 'All mortgages defaulted.', 'Central banks withdrew liquidity.', 'Capital requirements were too high.'], 0, 'Losses on subprime loans were a few hundred billion. Fire sales and withdrawn loans multiplied them.'],
    ],
    sum: {
      formulas: [['loan against collateral', T`$V(1 - h)$`, 'haircut h'], ['tranche loss', T`$\dfrac{\min(\max(L - A, 0), D - A)}{D - A}$`, 'thin slices: cliff'], ['true value of a fund', T`$1 - s(1 - R)$`, 'share s in default'], ['collapse of the market', T`$q \gt c/(100 - b)$`, 'too many bad ones']],
      mistakes: [['Subprime losses alone caused the crisis.', 'They were the trigger; leverage and funding the amplifier.'], ['The failed banks broke the capital rules.', 'They complied with them.'], ['Risk had been dispersed.', 'Much came back.'], ['Cheap money solves every crisis.', 'Not if nobody lends.']],
      terms: [['subprime, Alt-A', 'weak / insufficiently documented borrowers'], ['NINJA', 'no income, job or assets'], ['ABCP', 'asset-backed commercial paper'], ['shadow banking', 'bank-like business without bank supervision'], ['moral hazard', 'more risk because others pay'], ['quantitative easing', 'bond purchases by the central bank']],
      goals: [['Historical background and events', '<a href="#cr-run">Part 3</a>, timeline'], ['Build-up and factors', '<a href="#cr-boom">Part 1</a>, T1, P1'], ['Subprime mortgages and CDOs', '<a href="#cr-sec">Part 2</a>, T2, P2'], ['Roles of banks, brokers, rating agencies', 'Parts 2 and 3, T4'], ['Short-term wholesale funding, systemic risk', '<a href="#cr-run">Part 3</a>, T3, P3, P4'], ['Reactions of central banks', '<a href="#cr-ans">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/disasters">Learning From Financial Disasters</a>. Next: <a href="#/frm1fd/ethics">GARP Code of Conduct</a>.',
    },
    defs: { V: ['Value of the collateral', ''], h: ['Haircut', ''], L: ['Loss of the pool', ''], A: ['Attachment point', 'where the tranche begins to lose'], D: ['Detachment point', 'where the tranche is lost entirely'], s: ['Share of the defaulted paper', ''], R: ['Recovery rate', ''], q: ['Share of bad securities', ''], c: ['Discount accepted by good sellers', ''], b: ['Value of a bad security', ''] },
    symbols: [['V', 'V'], ['h', 'h'], ['L', 'L'], ['A', 'A'], ['D', 'D'], ['s', 's'], ['R', 'R'], ['q', 'q'], ['c', 'c'], ['b', 'b']],
    terms: [['discount window', 'Emergency loans of the central bank to individual banks.'], ['stigma', 'Bad reputation that arises from asking for help.'], ['tranches', 'Slices of a securitisation with different ranks.'], ['key rate', 'Interest rate by which the central bank steers the money market.'], ['LIBOR', 'Former reference rate for loans between banks.']],
  });
})();
