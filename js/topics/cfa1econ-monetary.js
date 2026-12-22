/* CFA Level I · Economics · Reading 15: Monetary Policy
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, sp, big, bigTex } = KT.tools;

  function vizRes(root) {
    const f = frame(root, 'How much money can banks create from one deposit?', 'The central bank buys bonds for 100 million, and the sellers put the money in their banks. Banks keep a reserve and lend the rest, which is deposited again.');
    const r = slider(f.ctr, { label: 'Reserve requirement', min: 0.02, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Extra reserve kept voluntarily', min: 0, max: 0.6, step: 0.02, value: 0, format: p0 }, upd);
    function upd() {
      const k = Math.max(0, 1 - r.value - e.value), M = 1 / (r.value + e.value), N = 15; let s = 0; const v = Array.from({ length: N + 1 }, (_, i) => 100 * k ** i), cum = v.map((x, i) => [i, s += x]);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [-0.6, N + 0.6], label: 'Round', format: n0, ticks: linspace(0, 15, 5) }, y: { domain: [0, Math.max(300, s * 1.12)], label: 'Deposits (million)', format: an }, legend: [{ label: 'New deposit in the round', color: C1 }, { label: 'Total deposits', color: C3 }], series: [...v.map((x, i) => ({ type: 'segment', from: [i, 0], to: [i, x], color: C1, width: 13 })), { type: 'line', data: cum, color: C3, width: 2.5, name: 'Total' }, { type: 'points', data: cum, color: C3, r: 4 }] });
      f.out.innerHTML = `<span>Potential multiplier: <b>${n1(M)}</b></span><span>Final total: <b>${n0(100 * M)} million</b></span>`;
      explain(f.calc, [
        ['Of each deposit the bank keeps:', T`${P(r.value, 0)} + ${P(e.value, 0)} = ${P(r.value + e.value, 0)}`],
        ['The rest is lent and deposited again. The first rounds:', T`100 + ${F(100 * k, 0)} + ${F(100 * k * k, 0)} + ${F(100 * k ** 3, 0)} + \cdots`],
        ['The sum of all rounds:', T`\frac{100}{${F(r.value + e.value)}} = ${F(100 * M, 0)}\ \text{million}`],
        [e.value >= 0.2 ? 'Banks are afraid to lend, so they keep far more than required. The central bank supplies money, but it gets stuck in the banks.' : 'This is the largest possible effect. It needs banks that want to lend and customers who want to borrow.', null],
      ]);
    }
    upd();
  }

  function vizChan(root) {
    const f = frame(root, 'One decision, three visible effects', 'The central bank changes its policy rate by the amount below. The starting point: 3% policy rate, 4% ten-year yield, 5% loan rate, exchange rate 1.10 foreign units.');
    const d = slider(f.ctr, { label: 'Change of the policy rate', min: -0.02, max: 0.03, step: 0.0025, value: 0.015, format: v => sp(p2)(v) }, upd);
    const h = slider(f.ctr, { label: 'Share that reaches long-term yields', min: -0.5, max: 1, step: 0.1, value: 0.5, format: p0 }, upd);
    function upd() {
      const y = 0.04 + d.value * h.value, bp = Math.abs(y) < 1e-9 ? 140 : 4 * (1 - (1 + y) ** -10) / y + 100 * (1 + y) ** -10, m = i => i / 12 / (1 - (1 + i / 12) ** -240) * 200000, pay = m(0.05 + d.value), p0_ = m(0.05), fx = 1.1 * (1 + 2 * d.value);
      const ch = [pay / p0_ - 1, bp / 100 - 1, fx / 1.1 - 1];
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 4], label: '', format: v => ['', 'Loan payment', 'Bond price', 'Currency'][v], ticks: [1, 2, 3] }, y: { domain: [-0.3, 0.3], label: 'Change', format: p0 }, series: [{ type: 'hline', value: 0 }, ...ch.map((v, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, v], color: [C2, C1, C4][i], width: 58 }))] });
      f.out.innerHTML = `<span>Monthly payment: <b>${big(pay)}</b></span><span>Bond: <b>${n1(bp)}</b></span><span>Exchange rate: <b>${n2(fx)}</b></span>`;
      explain(f.calc, [
        ['<b>Lending channel.</b> A 200,000 loan for 20 years at the new loan rate:', T`${P(0.05 + d.value)}\ \Rightarrow\ ${bigTex(pay)}\ \text{per month instead of } ${bigTex(p0_)}`],
        ['<b>Asset price channel.</b> The new ten-year yield and the price of a 4% bond:', T`4\% + ${FP(h.value, 1)}\cdot ${PP(d.value)} = ${P(y)}\ \Rightarrow\ ${F(bp)}`],
        ['<b>Exchange rate channel.</b> In this example each percentage point attracts enough capital to move the currency by 2%:', T`1.10\cdot(1 + 2\cdot ${PP(d.value)}) = ${F(fx, 3)}`],
        [d.value > 0 ? 'Borrowing costs more, wealth is smaller, exports are more expensive abroad: demand falls, and so does the pressure on prices.' : d.value < 0 ? 'Borrowing is cheaper, wealth grows, exports are cheaper abroad: demand rises.' : 'Move the slider to see the channels.', null],
        [h.value < 0 ? 'With a negative share long-term yields move <i>against</i> the policy rate: this is the case of a very credible or an exaggerated decision.' : 'The fourth channel, expectations, cannot be drawn: people act already on what they expect the central bank to do.', null],
      ]);
    }
    upd();
  }

  function vizNeu(root) {
    const f = frame(root, 'Is 4% a high interest rate?', 'It depends on the neutral rate. Compare the last two bars.');
    const g = slider(f.ctr, { label: 'Real trend growth', min: 0, max: 0.06, step: 0.0025, value: 0.0175, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Inflation target', min: 0, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Policy rate', min: 0, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const n = g.value + i.value, gap = r.value - n, c = Math.abs(gap) < 1e-9 ? C4 : gap > 0 ? C2 : C3;
      f.plot.innerHTML = bars([{ label: 'Real trend growth', w: g.value * 900, color: C1, text: p2(g.value) }, { label: 'Inflation target', off: g.value * 900, w: i.value * 900, color: C5, text: '+ ' + p2(i.value) }, { label: 'Neutral rate', w: n * 900, color: C4, text: p2(n) }, { label: 'Policy rate', w: r.value * 900, color: c, text: p2(r.value) }]);
      f.out.innerHTML = `<span>Neutral rate: <b>${p2(n)}</b></span><span>Policy is <b>${Math.abs(gap) < 1e-9 ? 'neutral' : gap > 0 ? 'contractionary' : 'expansionary'}</b></span>`;
      explain(f.calc, [
        ['The neutral rate:', T`${P(g.value)} + ${P(i.value)} = ${P(n)}`],
        ['The distance of the policy rate from it:', T`${P(r.value)} - ${P(n)} = ${P(gap)}`],
        [Math.abs(gap) < 1e-9 ? 'The policy rate equals the neutral rate: it neither stimulates nor slows the economy.' : gap > 0 ? 'The policy rate is above the neutral rate: it slows the economy.' : 'The policy rate is below the neutral rate: it stimulates the economy.', null],
      ]);
    }
    upd();
  }

  function vizCred(root) {
    const f = frame(root, 'What is credibility worth?', 'An energy shock lifts inflation from 2% to 8%. Wages and prices are then set according to what people expect.');
    const c = slider(f.ctr, { label: 'Credibility', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Extra tightening', min: 0, max: 3, step: 0.25, value: 0.5, format: v => n2(v) + ' pt' }, upd);
    function path(cr, st) { const a = [[0, 2], [1, 8]]; for (let q = 2; q <= 16; q++) { const last = a[q - 1][1], e = cr * 2 + (1 - cr) * last; a.push([q, Math.max(0, e - (last > 3 ? 0.3 * st : 0))]); } return a; }
    function upd() {
      const a = path(c.value, s.value), full = path(1, 0), none = path(0, 0), back = a.findIndex((q, i) => i > 1 && q[1] <= 3);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 16], label: 'Quarters after the shock', format: n0, ticks: linspace(0, 16, 8) }, y: { domain: [0, 9], label: 'Inflation (%)', format: an }, legend: [{ label: 'This central bank', color: C1 }, { label: 'Fully credible', color: C3 }, { label: 'Nobody believes it', color: C2 }, { label: 'Target band 1–3%', color: C4 }], series: [{ type: 'hline', value: 1, color: C4 }, { type: 'hline', value: 3, color: C4 }, { type: 'line', data: full, color: C3, width: 2, dash: '6 4' }, { type: 'line', data: none, color: C2, width: 2, dash: '6 4' }, { type: 'line', data: a, color: C1, width: 3.5 }] });
      f.out.innerHTML = `<span>Back in the band after: <b>${back < 0 ? 'more than 4 years' : back + ' quarters'}</b></span>`;
      const e2 = c.value * 2 + (1 - c.value) * 8;
      explain(f.calc, [
        ['Expected inflation is a mixture of the target and of the last figure:', T`${F(c.value)}\cdot 2\% + ${F(1 - c.value)}\cdot 8\% = ${F(e2, 1)}\%`],
        ['While inflation is above 3%, tight policy takes off a further part. Next quarter:', T`${F(e2, 1)}\% - 0.3\cdot ${F(s.value)} = ${F(a[2][1], 1)}\%`],
        ['This is repeated every quarter.', null],
        [c.value > 0.7 ? 'People believe the target, so inflation returns almost by itself. The target is a self-fulfilling prophecy.' : c.value < 0.25 ? 'People expect today’s inflation to last, so wages follow it. Only hard and painful tightening helps.' : 'The less people believe the target, the more tightening the same result costs.', null],
      ]);
    }
    upd();
  }

  function vizPeg(root) {
    const f = frame(root, 'How long can a peg be defended?', 'Investors sell the currency every month. The central bank buys it back from its foreign reserves of 60 billion.');
    const o = slider(f.ctr, { label: 'Capital outflow per month (bn)', min: 0, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate increase', min: 0, max: 0.1, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const net = Math.max(-3, o.value - r.value * 100), a = linspace(0, 24, 24).map(t => [t, Math.max(0, 60 - net * t)]), end = net > 0 ? 60 / net : Infinity;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 24], label: 'Months', format: n0, ticks: linspace(0, 24, 8) }, y: { domain: [0, 140], label: 'Foreign reserves (bn)', format: an }, series: [{ type: 'line', data: a, color: end <= 24 ? C2 : C3, width: 3 }] });
      f.out.innerHTML = `<span>Net loss per month: <b>${n1(net)} bn</b></span><span>${end <= 24 ? `Reserves are gone after <b>${n1(end)} months</b>` : '<b>The peg survives two years</b>'}</span>`;
      explain(f.calc, [
        ['In this example each percentage point of extra interest keeps 1 billion a month in the country:', T`${F(o.value, 1)} - ${F(r.value * 100, 1)} = ${F(net, 1)}\ \text{billion}`],
        end < Infinity ? ['The reserves last for:', T`\frac{60}{${F(net, 1)}} = ${F(end, 1)}\ \text{months}`] : ['The outflow has stopped, the reserves do not fall.', null],
        ['The price of the defence is a higher interest rate at home, even if the domestic economy is in recession. This is what losing independent monetary policy means.', null],
      ]);
    }
    upd();
  }

  function vizMix(root) {
    const f = frame(root, 'Two drivers, one car', 'Choose the direction of the two policies. Left is contractionary, right is expansionary.');
    const g = slider(f.ctr, { label: 'Fiscal policy', min: -2, max: 2, step: 0.5, value: 1, format: v => sp(n1)(v) }, upd);
    const m = slider(f.ctr, { label: 'Monetary policy', min: -2, max: 2, step: 0.5, value: -1, format: v => sp(n1)(v) }, upd);
    function upd() {
      const y = g.value + m.value, i = 0.6 * g.value - 0.8 * m.value, pr = -0.5 * i + 0.3 * y, pu = 1.2 * g.value, v = [y, i, pr, pu];
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.3, 4.7], label: '', format: q => ['', 'Demand', 'Interest', 'Private', 'Public'][q], ticks: [1, 2, 3, 4] }, y: { domain: [-4.4, 4.4], label: 'Direction (index)', format: an }, series: [{ type: 'hline', value: 0 }, ...v.map((q, k) => ({ type: 'segment', from: [k + 1, 0], to: [k + 1, q], color: [C1, C2, C3, C5][k], width: 46 }))] });
      const w = q => Math.abs(q) < 0.15 ? 'about the same' : q > 0 ? 'higher' : 'lower';
      f.out.innerHTML = `<span>Demand: <b>${w(y)}</b></span><span>Interest rates: <b>${w(i)}</b></span>`;
      explain(f.calc, [
        ['Both policies move demand in their own direction:', T`${FP(g.value, 1)} + ${FP(m.value, 1)} = ${F(y, 1)}`],
        ['State borrowing raises interest rates, monetary easing lowers them (illustrative weights):', T`0.6\cdot ${FP(g.value, 1)} - 0.8\cdot ${FP(m.value, 1)} = ${F(i, 1)}`],
        [g.value > 0 && m.value < 0 ? 'Loose fiscal, tight monetary: rates rise, the public sector gains a larger share of GDP.' : g.value < 0 && m.value > 0 ? 'Tight fiscal, loose monetary: rates fall, the private sector gains a larger share of GDP.' : g.value > 0 && m.value > 0 ? 'Both are expansionary: strong effect on demand, both sectors grow.' : g.value < 0 && m.value < 0 ? 'Both are contractionary: demand falls, both sectors shrink.' : 'Only one policy is acting.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/monetary',
    kicker: 'CFA Level I · Economics · Reading 15',
    title: 'Monetary Policy',
    lead: 'A handful of people in a meeting room change one interest rate by a quarter of a percentage point. Within minutes bond prices, share prices and currencies move, and within two years perhaps the price of bread. How does this happen, and why does it sometimes not happen at all?',
    tex: T`\text{neutral rate} = \htmlClass{c-beta}{\text{real trend growth}} + \htmlClass{c-prem}{\text{inflation target}}`,
    legend: [['c-beta', 'growth the economy can sustain'], ['c-prem', 'inflation the central bank aims for']],
    story: [
      ['mp-role', '<path d="M14 24 L60 6 L106 24 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M26 28 V50 M48 28 V50 M72 28 V50 M94 28 V50" stroke="currentColor" stroke-width="4"/><path d="M14 56 H106" stroke="var(--hero-accent)" stroke-width="5"/>', 'Central bank', 'Six roles, one main aim'],
      ['mp-tool', '<circle cx="38" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 32 L48 20" stroke="var(--hero-accent)" stroke-width="4"/><path d="M66 32 H106 M94 22 L106 32 L94 42" fill="none" stroke="var(--hero-accent)" stroke-width="3.5"/>', 'Tools and channels', 'From rate to price'],
      ['mp-target', '<circle cx="60" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="60" cy="32" r="15" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="60" cy="32" r="5" fill="var(--hero-accent)"/>', 'Targeting', 'Inflation or currency'],
      ['mp-limit', '<path d="M10 50 H110" stroke="currentColor" stroke-width="3"/><path d="M14 10 C40 14 50 48 108 48" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Limits', 'When it does not work'],
    ],
    secs: [
      ['mp-theory', 'Theory', 'Theory: the price of money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Monetary policy</b><p>The central bank’s decisions that influence the quantity of money and credit, and through them the economy.</p></div>
<div><b>Policy rate</b><p>The short-term interest rate that the central bank controls directly.</p></div>
<div><b>Bank reserves</b><p>The money banks hold at the central bank or in their vaults. Reserves above the required amount are excess reserves.</p></div>
<div><b>Fiat money</b><p>Money that cannot be exchanged for gold. It has value because the law and people accept it.</p></div>
<div><b>Inflation and deflation</b><p>A lasting rise of the price level, and a lasting fall of it.</p></div>
<div><b>Repurchase agreement (repo)</b><p>A sale of securities with a promise to buy them back at a higher price. In fact a loan with collateral.</p></div>
<div><b>Appreciation and depreciation</b><p>A currency becomes worth more, or less, in terms of another currency.</p></div>
<div><b>Money neutrality</b><p>The view that in the long run money influences only prices, not real output.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The Bank of England (1694) was founded to lend to the king. In 1873 <b>Walter Bagehot</b> wrote down what it should do in a panic: lend freely, to solvent banks, against good collateral, at a high rate. This is still the lender of last resort. The present system of inflation targeting began in <b>New Zealand</b> in 1990, and many countries followed it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: price of money, not printing of money</h3>
<p>A central bank does not decide how much a loaf of bread costs. It decides what it costs to have money <i>overnight</i>. Every other interest rate contains this one plus an expectation about its future and a premium for risk. If overnight money becomes more expensive, so does almost every loan, almost every asset becomes cheaper, and people postpone some of their spending. Fewer buyers mean slower price increases.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Banks pass the change on.</b> If they are weak and want to rebuild their capital, they do not lend more even at a zero rate.</p>
<p><b>2. Long-term rates follow short-term rates.</b> Investment and housing depend on long-term rates, but those are set by the market and by expected inflation.</p>
<p><b>3. People prefer interest to cash.</b> If they hold any amount of cash without reacting to rates, extra money has no effect (liquidity trap).</p>
<p><b>4. People believe the central bank.</b> If nobody believes the target, wages follow past inflation, and lowering it costs far more jobs.</p>
</div>`],
      ['mp-role', 'Roles and objectives', 'Central banks: roles and objectives', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">1. Only supplier of currency</span><p>Only it may issue money, which today is fiat money.</p></div>
<div class="fcard"><span class="flabel">2. Bank of the government and of banks</span><p>It keeps their accounts and settles their payments.</p></div>
<div class="fcard"><span class="flabel">3. Supervisor of the payments system</span><p>It ensures that transfers arrive. In many countries it also regulates banks.</p></div>
<div class="fcard"><span class="flabel">4. Lender of last resort</span><p>It lends to banks that are short of money. Because depositors know this, they do not rush to withdraw their money.</p></div>
<div class="fcard"><span class="flabel">5. Holder of gold and foreign currency</span><p>It manages the reserves of the country.</p></div>
<div class="fcard"><span class="flabel">6. Conductor of monetary policy</span><p>It influences the quantity of money and interest rates.</p></div>
</div>
<div class="box key"><p><b>The primary objective is price stability.</b> Further objectives of some central banks: stable exchange rate, full employment, sustainable growth, <i>moderate</i> (not the lowest possible) long-term interest rates.</p></div>
<h3>What is wrong with high inflation?</h3>
<div class="compare">
<div><b>Menu costs</b><p>Firms have to change their prices, price lists and contracts all the time.</p></div>
<div><b>Shoe leather costs</b><p>People hold as little cash as possible, and waste time on trips to the bank and on spending quickly.</p></div>
</div>
<h3>Then why is the target 2% and not 0%?</h3>
<p>Inflation moves around its target. With a target of zero it would often be negative, and deflation is more dangerous: people postpone purchases, the real burden of debts grows, and the policy rate cannot be cut far below zero. Most developed countries aim at 2 to 3%, typically with a band of ±1 percentage point.</p>
<p class="small">Exam texts usually mention the United States and Japan as exceptions without an official inflation target. The Federal Reserve also has to watch employment and moderate long-term rates, and Japan’s problem was deflation for a long time. Both now name 2% as their goal.</p>`],
      ['mp-tool', 'Tools and transmission', 'Tools, and how they reach prices', T`
<table class="t"><tr><th>Tool</th><th>Expansionary</th><th>Contractionary</th></tr>
<tr><td><b>Policy rate</b>: what a bank pays for central bank money</td><td>lower</td><td>raise</td></tr>
<tr><td><b>Reserve requirement</b>: the part of deposits that must be kept</td><td>lower</td><td>raise</td></tr>
<tr><td><b>Open market operations</b>: buying and selling securities</td><td>buy (cash flows into the banks)</td><td>sell (cash flows out)</td></tr></table>
<p>The names of the policy rate: <b>discount rate</b> in the United States, <b>refinancing rate</b> at the European Central Bank, <b>two-week repo rate</b> at the Bank of England. The <b>federal funds rate</b> is different: it is a market rate at which American banks lend reserves to each other overnight. The Fed sets a target for it and steers it there mainly with open market operations, its most frequently used tool.</p>
<deal repo>
<p>The percentage difference between the two prices of a repo is the interest on the loan. In the example: 5 on 9,995 for two weeks.</p>
<viz res>
<h3>The transmission mechanism</h3>
<p>The central bank controls one short-term rate. The change reaches prices through <b>four channels</b>: other short-term rates, asset prices, the exchange rate, and expectations.</p>
<viz chan>
<h3>The chain of an expansionary step</h3>
<ol class="steps">
<li><b>The central bank buys securities</b><p>Bank reserves increase.</p></li>
<li><b>The interbank rate falls</b><p>Banks lend reserves to each other more willingly.</p></li>
<li><b>Other short-term rates fall, and then long-term rates</b><p>The supply of loanable funds has grown.</p></li>
<li><b>The currency depreciates</b><p>Lower real rates attract less foreign capital.</p></li>
<li><b>Demand rises in three places</b><p>Investment (cheaper loans), consumption (houses, cars, durable goods) and net exports (cheaper currency).</p></li>
<li><b>Output, employment and inflation rise</b><p>In the short run. In the long run, if money is neutral, only prices remain higher.</p></li>
</ol>
<div class="box warn"><p><b>Two directions on the exam:</b> a higher policy rate means a <i>stronger</i> domestic currency through capital inflows. Buying securities means <i>more</i> reserves and a <i>lower</i> interbank rate.</p></div>`],
      ['mp-target', 'Good central banks, targets', 'What makes a central bank effective, and what does it target?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Independence</span><p>Before an election every government likes low interest rates. <b>Operational independence</b>: the bank sets the policy rate itself. <b>Target independence</b>: it also defines inflation, the target and its time horizon. The European Central Bank has both, most others only the first.</p></div>
<div class="fcard"><span class="flabel">Credibility</span><p>It does what it says. A heavily indebted government would not be credible, since inflation reduces its debt.</p></div>
<div class="fcard"><span class="flabel">Transparency</span><p>It publishes inflation reports, the indicators it watches and how it uses them. This makes its steps predictable.</p></div>
</div>
<viz cred>
<h3>Three kinds of targets</h3>
<table class="t"><tr><th>Target</th><th>How does it work?</th><th>Who uses it?</th></tr>
<tr><td><b>Interest rate</b></td><td>If a chosen rate rises above its band, the money supply is increased. If it falls below, it is decreased.</td><td>earlier decades</td></tr>
<tr><td><b>Inflation</b></td><td>The aim is inflation expected about two years ahead, not today’s, which is the result of the past.</td><td>the most common today, for example euro area, United Kingdom, Canada, Australia, Brazil, Mexico</td></tr>
<tr><td><b>Exchange rate</b></td><td>The currency is tied to that of another country. If it weakens, the bank buys it with foreign reserves. If it strengthens, it sells it.</td><td>mainly developing countries</td></tr></table>
<viz peg>
<div class="box key"><p><b>The price of a peg:</b> the country gives up its own monetary policy. It takes over the inflation of the other country, and has to accept the interest rate that goes with it. Its money supply may become more volatile.</p></div>
<h3>The neutral rate: when is policy tight?</h3>
$$\text{neutral rate} = \text{real trend growth} + \text{inflation target}$$
<p>It neither speeds up nor slows down the economy. Policy is <b>contractionary</b> if the policy rate is above it and <b>expansionary</b> if it is below it.</p>
<viz neu>
<p><b>Look for the cause of the inflation too.</b> If it comes from strong demand, a rate increase is right. If it comes from a supply shock, for example expensive oil, output is already falling, and a rate increase makes the recession worse. This is the most difficult situation of a central bank.</p>`],
      ['mp-limit', 'Limitations', 'When does monetary policy fail?', T`
<div class="tiles">
<div class="tile"><b>Long-term rates go the other way</b><p>If a tightening is credible, expected inflation falls, and long-term yields may <i>fall</i>. If an easing looks inflationary, they may <i>rise</i>. Investors who punish loose policy by selling bonds are called <i>bond market vigilantes</i>.</p></div>
<div class="tile"><b>Liquidity trap</b><p>People hold any extra money in cash, so more money does not lower rates and does not raise demand. Typical in deflation.</p></div>
<div class="tile"><b>Zero lower bound</b><p>Cash pays 0%, so rates cannot fall much below zero. That is why deflation is harder to fight than inflation.</p></div>
<div class="tile"><b>Banks do not lend</b><p>After 2008 banks were rebuilding their capital. Reserves grew, loans did not.</p></div>
</div>
<h3>Quantitative easing (QE)</h3>
<p>When the policy rate reaches zero, the central bank may buy <b>long-term</b> securities in large quantities. Two aims: to lower long-term yields directly, and to fill banks with reserves so that they lend. After 2008 the United Kingdom bought government bonds, and the United States first mortgage-backed securities and later long-term government bonds. If the central bank also buys risky securities, part of the credit risk passes from the private to the public sector.</p>
<deal qe>
<h3>Why is it more difficult in developing countries?</h3>
<ul>
<li>There is no liquid government bond market, so open market operations are difficult and yields carry little information.</li>
<li>The economy changes quickly, so the neutral rate is hard to estimate.</li>
<li>Financial innovation changes the demand for money.</li>
<li>Past failures have damaged credibility, and politicians limit independence.</li>
</ul>`],
      ['mp-mix', 'With fiscal policy', 'The interaction of monetary and fiscal policy', T`
<table class="t"><tr><th>Fiscal</th><th>Monetary</th><th>Demand, output</th><th>Interest rates</th><th>Who grows?</th></tr>
<tr><td>expansionary</td><td>expansionary</td><td><b>much higher</b></td><td>usually lower</td><td>both private and public sector</td></tr>
<tr><td>contractionary</td><td>contractionary</td><td><b>much lower</b></td><td>higher</td><td>neither</td></tr>
<tr><td>expansionary</td><td>contractionary</td><td>probably higher</td><td><b>higher</b></td><td>the <b>public</b> sector’s share of GDP</td></tr>
<tr><td>contractionary</td><td>expansionary</td><td>probably higher private demand</td><td><b>lower</b></td><td>the <b>private</b> sector’s share of GDP</td></tr></table>
<viz mix>
<p><b>What makes fiscal stimulus stronger?</b> Accommodating monetary policy: if the central bank does not let rates rise, there is no crowding out. By type of measure, direct government spending has the greatest effect. Among payments to people, transfers to the poor have the most effect, then tax cuts for workers, and broad transfers that are not targeted the least.</p>
<div class="box"><p><b>Memory aid:</b> the sector whose policy is loose grows. Loose budget means a larger state, loose money means larger private investment.</p></div>`],
      ['mp-prac', 'In practice', 'How does a bond manager prepare for a central bank meeting?', T`
<ol class="steps">
<li><b>What does the market expect?</b><span class="who">analyst</span><p>Futures prices contain the expected policy rate. If they show an increase of 0.20 points and the possible step is 0.25, the market thinks it is about 80% likely.</p></li>
<li><b>What does the bank’s own rule suggest?</b><span class="who">economist</span><p>Inflation forecast two years ahead 2.8%, target 2%, unemployment low: tightening is justified.</p></li>
<li><b>Where is the neutral rate?</b><span class="who">economist</span><p>Trend growth 1.5% + target 2% = 3.5%. The policy rate is 3%, so policy is still stimulating.</p></li>
<li><b>What will the long end do?</b><span class="who">portfolio manager</span><p>A credible increase may lower long-term yields. The yield curve becomes flatter: short bonds lose, long bonds hold their value.</p></li>
<li><b>What is the text like?</b><span class="who">trader</span><p>Only the surprise moves prices. After an expected increase the wording of the statement, one changed adjective, may matter more than the step itself.</p></li>
<li><b>What if we are wrong?</b><span class="who">risk manager</span><p>The loss is calculated in advance for a 0.50 point surprise in both directions, and the position is limited accordingly.</p></li>
</ol>`],
    ],
    deals: {
      repo: { w: 720, h: 215, aria: 'Repurchase agreement between a bank and the central bank', nodes: { B: { x: 130, y: 105, label: 'Commercial bank', sub: 'needs cash', kind: 'bank', w: 170 }, C: { x: 590, y: 105, label: 'Central bank', sub: 'lends for two weeks', kind: 'me', w: 180 } },
        edges: [{ from: 'B', to: 'C', label: 'today: bonds', color: 'c5', lane: -4, gap: 9 }, { from: 'C', to: 'B', label: 'today: 9,995 cash', color: 'c3', lane: 1.5, gap: 9 }, { from: 'B', to: 'C', label: 'in two weeks: 10,000 cash', color: 'c2', lane: 1.5, gap: 9 }, { from: 'C', to: 'B', label: 'in two weeks: bonds', color: 'c5', dash: '6 4', lane: -4, gap: 9 }],
        caption: 'Legally two sales, economically a loan with collateral. The bank pays 5 for using 9,995 for two weeks.' },
      qe: { w: 720, h: 260, aria: 'Parties to quantitative easing', nodes: { C: { x: 130, y: 60, label: 'Central bank', sub: 'creates new money', kind: 'me', w: 180 }, B: { x: 590, y: 60, label: 'Commercial bank', sub: 'reserves + 100', kind: 'bank', w: 180 }, F: { x: 360, y: 210, label: 'Pension fund', sub: 'sold its bond', kind: 'mkt', w: 170 } },
        edges: [{ from: 'C', to: 'B', label: 'reserves 100', color: 'c3', side: -1 }, { from: 'B', to: 'F', label: 'deposit 100', color: 'c1', side: -1 }, { from: 'F', to: 'C', label: 'long-term bond', color: 'c5', side: -1 }],
        caption: 'The pension fund now has money instead of a bond, and looks for another investment, for example a company bond. The bank has reserves that it could lend. Neither of them is obliged to do so.' },
    },
    viz: { res: vizRes, chan: vizChan, cred: vizCred, peg: vizPeg, neu: vizNeu, mix: vizMix },
    qa: [
      ['What are the roles and objectives of a central bank?', 'Six roles: only supplier of currency, bank of the government and of other banks, regulator and supervisor of the payments system, lender of last resort, holder of gold and foreign exchange reserves, and conductor of monetary policy. The primary objective is price stability, because high inflation causes menu costs and shoe leather costs and makes planning difficult. Some central banks also aim at full employment, sustainable growth, a stable exchange rate and moderate long-term interest rates. These may conflict: fighting inflation may cost jobs.', ['six roles', 'price stability first', 'other objectives', 'possible conflicts']],
      ['Explain the transmission mechanism of an increase in the policy rate.', 'It works through four channels. <b>Short-term rates:</b> banks raise their lending rates, so households buy less on credit and firms invest less. <b>Asset prices:</b> future cash flows are discounted at higher rates, so bonds and shares fall, and people who feel poorer spend less (wealth effect). <b>Expectations:</b> firms and households expect slower growth and become more careful. <b>Exchange rate:</b> higher rates attract foreign capital, the currency appreciates, and exports become more expensive for foreigners. Together they reduce aggregate demand and the pressure on prices.', ['lending rates', 'asset prices and wealth', 'expectations', 'currency and exports']],
      ['Why are independence, credibility and transparency important?', 'Lowering inflation often costs growth and jobs, so politicians before an election would prefer to postpone it. An <b>independent</b> central bank can take unpopular decisions. <b>Credibility</b> means that it does what it says. Then people build the target into wages and contracts, and the target fulfils itself. <b>Transparency</b> (inflation reports, clear indicators) supports credibility and makes policy predictable, so markets adjust in advance. Independence is a matter of degree: most banks may choose their tools (operational independence), but few may choose their target.', ['political pressure', 'self-fulfilling target', 'predictability', 'operational and target independence']],
      ['Compare inflation targeting and exchange rate targeting.', 'With inflation targeting the central bank sets its policy rate so that inflation about two years ahead stays near the target. It can follow the needs of the domestic economy, and the exchange rate moves freely. With exchange rate targeting it ties the currency to that of another country and intervenes with its reserves. This gives a small country with poor credibility a visible anchor and it takes over the lower inflation of its partner. In exchange it loses independent policy: it must follow foreign interest rates even in a domestic recession, and if its reserves run out, the peg collapses.', ['inflation in two years', 'intervention with reserves', 'imported inflation', 'loss of independent policy']],
      ['Why may monetary policy fail to stimulate the economy?', 'First, long-term rates may not follow: if people fear inflation from the easing, long yields rise. Second, in a liquidity trap people hold any extra money as cash. Third, the policy rate cannot be reduced much below zero, which is most painful in deflation, when real rates remain high. Fourth, banks may not lend, because they are short of capital or see no good borrowers. As an answer central banks have bought long-term securities (quantitative easing), but this cannot force banks to lend or firms to invest either.', ['expected inflation', 'liquidity trap', 'zero bound', 'banks unwilling to lend', 'quantitative easing']],
      ['The government cuts spending and the central bank lowers rates. What happens to interest rates, output and the two sectors?', 'Interest rates fall for two reasons: the state borrows less and the central bank increases the supply of money. Lower rates stimulate private consumption and investment, so the private sector grows. State spending falls as a proportion of GDP. The effect on total output depends on the relative strength of the two policies: if monetary easing is strong enough, output grows in spite of the cuts. This is a typical mix for a country that wants to reduce its debt without a recession.', ['lower rates', 'private sector grows', 'public share falls', 'output depends on strength']],
    ],
    probs: [
      ['Money multiplier', 'The central bank buys securities for 50 million. The reserve requirement is 8%. By how much can deposits grow at most? And if banks voluntarily keep another 17%?', [
        ['Greatest possible effect', T`$$\frac{50}{0.08} = 625\ \text{million}$$`],
        ['With voluntary reserves', T`$$\frac{50}{0.08 + 0.17} = \frac{50}{0.25} = 200\ \text{million}$$`],
        ['Interpretation', 'Two thirds of the potential effect has disappeared, although the central bank has done the same. This is what happened after 2008.']]],
      ['Policy stance', 'Real trend growth is 2.25%, the inflation target 2.5%, the policy rate 4%. Is policy expansionary? What rate would be neutral if trend growth fell to 1%?', [
        ['Neutral rate', T`$$2.25\% + 2.5\% = 4.75\%$$`],
        ['Comparison', T`$$4\% \lt 4.75\%\ \Rightarrow\ \text{expansionary}$$`],
        ['With lower growth', T`$$1\% + 2.5\% = 3.5\%$$`],
        ['Interpretation', 'The same 4% would then be contractionary. A policy rate can be judged only in relation to the neutral rate.']]],
      ['Repo rate', 'The central bank buys bonds from a bank for 9,990, and the bank buys them back 14 days later for 10,000. What is the yearly rate on a 360-day basis?', [
        ['Interest for the period', T`$$\frac{10{,}000 - 9{,}990}{9{,}990} = 0.1001\%$$`],
        ['For a year', T`$$0.1001\%\cdot\frac{360}{14} = 2.57\%$$`],
        ['Interpretation', 'The bank has borrowed for two weeks at 2.57% against collateral. By changing this rate the central bank changes the cost of funds for all banks.']]],
      ['The defence of a peg', 'The peg is 5.00 local units per dollar. The market rate is 5.20. What should the central bank do, and how does this affect the money supply and interest rates at home?', [
        ['Which way has it moved?', 'One dollar costs more local units, so the local currency has <b>weakened</b>.'],
        ['Intervention', 'The central bank sells dollars from its reserves and buys its own currency.'],
        ['Side effect', 'Local currency leaves circulation: the money supply falls and interest rates rise.'],
        ['The danger', 'If the economy is in recession, this is the opposite of what it needs, and the reserves are limited.']]],
      ['Tight or loose?', 'Expansionary or contractionary? (a) The reserve requirement falls from 10% to 7%. (b) The central bank sells government bonds. (c) The policy rate is 5%, the neutral rate 3.5%. (d) It buys mortgage-backed securities.', [
        ['(a)', 'Expansionary: banks can lend more.'],
        ['(b)', 'Contractionary: buyers pay with cash, which leaves the banking system.'],
        ['(c)', 'Contractionary: the policy rate is above the neutral one.'],
        ['(d)', 'Expansionary: this is quantitative easing.']]],
    ],
    mcq: [
      ['The primary objective of most central banks is:', ['low long-term interest rates', 'price stability', 'a weak currency'], 1, 'The other objectives come after it, and long-term rates should be moderate, not as low as possible.'],
      ['If a central bank buys government securities in the open market, the most likely result is:', ['a higher interbank lending rate', 'more excess reserves', 'a smaller money supply'], 1, 'The sellers’ money arrives in the banks, so the interbank rate falls.'],
      ['An increase in the policy rate most likely causes:', ['appreciation of the domestic currency', 'higher bond prices', 'more business investment'], 0, 'Higher rates attract foreign capital.'],
      ['The cost to firms of changing their prices often is called:', ['shoe leather cost', 'menu cost', 'quota rent'], 1, 'Shoe leather costs are borne by people who hold little cash.'],
      ['A central bank may choose its policy rate freely, but the government sets the inflation target. The bank has:', ['operational independence only', 'target independence only', 'both kinds'], 0, 'It decides on the tools, not on the target.'],
      ['Trend growth is 2%, the inflation target 2%, the policy rate 3%. Policy is:', ['contractionary', 'neutral', 'expansionary'], 2, 'The neutral rate is 4%, so 3% is below it.'],
      ['A country with an exchange rate target most likely:', ['takes over the inflation of the country it is tied to', 'can set its interest rate freely', 'has a more stable money supply'], 0, 'Its policy must follow that of the other country, and its money supply may be more volatile.'],
      ['The central bank increases the money supply, but short-term rates do not fall because people hold the extra money as cash. This is:', ['money neutrality', 'a liquidity trap', 'crowding out'], 1, 'Demand for money has become very elastic.'],
      ['The central bank raises the policy rate, and long-term yields fall. The best explanation is that:', ['investors expect lower inflation', 'the central bank has no credibility', 'banks have more reserves'], 0, 'The expected inflation in long yields has decreased.'],
      ['The three qualities of effective central banks are:', ['independence, credibility, transparency', 'independence, liquidity, neutrality', 'credibility, flexibility, secrecy'], 0, 'All three support the effectiveness of inflation targeting.'],
      ['Expansionary fiscal policy together with contractionary monetary policy most likely leads to:', ['lower interest rates', 'a larger public sector as a proportion of GDP', 'more private investment'], 1, 'Rates rise, so private investment is held back, while state spending grows.'],
      ['Quantitative easing differs from ordinary open market operations mainly because the central bank:', ['sells securities instead of buying them', 'buys large amounts of longer-term or riskier securities', 'raises the reserve requirement'], 1, 'It is used when the short-term rate is already near zero.'],
    ],
    sum: {
      formTitle: 'What do we have to calculate?',
      formulas: [
        ['neutral rate', T`$\text{real trend growth} + \text{inflation target}$`, 'policy rate above it: contractionary'],
        ['money multiplier', T`$\dfrac{1}{\text{reserve requirement}}$`, 'maximum, only if banks lend everything'],
        ['repo rate for the period', T`$\dfrac{\text{repurchase price}}{\text{purchase price}} - 1$`, 'then it has to be converted to a year'],
      ],
      mistakes: [['“Higher rates weaken the currency.”', 'They attract capital, so it strengthens.'], ['“Buying bonds takes money out of the economy.”', 'The central bank pays with new money, so reserves grow.'], ['Mixing up the discount rate and the federal funds rate.', 'The first is set by the Fed, the second is a market rate between banks.'], ['“A 4% policy rate is tight.”', 'Only if the neutral rate is lower.'], ['“Long-term rates always follow the policy rate.”', 'Expected inflation may turn them the other way.']],
      terms: [['policy rate', 'the short-term rate the central bank controls'], ['open market operations', 'purchase and sale of securities by the central bank'], ['transmission mechanism', 'the way from the policy rate to prices'], ['neutral rate', 'neither stimulates nor slows the economy'], ['liquidity trap', 'extra money is held as cash and has no effect'], ['bond market vigilantes', 'investors who sell bonds because of loose policy'], ['quantitative easing', 'large purchases of long-term securities near a zero rate'], ['pegging', 'tying the currency to another one'], ['lender of last resort', 'lends to banks when nobody else does']],
      goals: [['Describe the roles and objectives of central banks', '<a href="#mp-role">Part 1</a>, T1'], ['Describe the tools, the transmission mechanism and their relation to growth, inflation, interest and exchange rates', '<a href="#mp-tool">Part 2</a>, T2, P1, P3, P5'], ['Describe effective central banks, the three kinds of targets and the limitations', '<a href="#mp-target">Parts 3 and 4</a>, T3, T4, T5, P2, P4'], ['Explain the interaction of monetary and fiscal policy', '<a href="#mp-mix">Part 5</a>, T6']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    terms: [['excess reserves', 'Bank reserves above the required amount.'], ['transmission mechanism', 'The way a change in the policy rate reaches the price level.'], ['open market operations', 'Buying and selling of securities by the central bank.'], ['wealth effect', 'People spend less when the value of their assets falls.'], ['self-fulfilling prophecy', 'Something that happens because people expect it.'], ['supply shock', 'A sudden change in costs or available goods, for example a jump in the oil price.'], ['liquidity trap', 'People hold extra money as cash, so monetary policy has no effect.'], ['foreign reserves', 'Foreign currency and gold held by the central bank.'], ['crowding out', 'State borrowing raises interest rates and pushes out private investment.'], ['collateral', 'An asset given as security for a loan.'], ['neutral rate', 'The interest rate that neither stimulates nor slows the economy.'], ['policy rate', 'The short-term interest rate the central bank controls directly.'], ['repo', 'Sale of securities with an agreement to buy them back: a secured loan.']],
  });
})();
