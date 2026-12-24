/* FRM Part II · Risk Management and Investment Management · Hedge Funds: Risk, Regulation and Organisation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSpi(root) {
    const f = frame(root, 'Forced sales: the leverage spiral', 'Assets 1,000. In every round prices fall and the fund sells until leverage is allowed again.');
    const l = slider(f.ctr, { label: 'Permitted leverage (assets / equity)', min: 1.5, max: 20, step: 0.5, value: 10, format: n1 }, upd), p = slider(f.ctr, { label: 'Price fall per round', min: 0, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd), h = slider(f.ctr, { label: 'Lender lowers permitted leverage by (once)', min: 0, max: 0.5, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      let A = 1000, E = 1000 / l.value; const E0 = E, P0 = [[0, 100]], Q0 = [[0, 100]], rows = [], L = Math.max(1, l.value * (1 - h.value)); let dead = 0;
      for (let i = 1; i <= 6; i++) { if (dead) { P0.push([i, Q0[Q0.length - 1][1] * 0]); Q0.push([i, 0]); continue; } const a = A * (1 - p.value), e = E - A * p.value; if (e <= 0) { dead = i; E = 0; rows.push([i, n0(a), n1(e).replace('-', '−'), '–', 'insolvent']); A = 0; } else { const s = Math.max(0, a - L * e); rows.push([i, n0(a), n1(e), n1(a / e), n0(s)]); A = a - s; E = e; } P0.push([i, A / 10]); Q0.push([i, 100 * E / E0]); }
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 170, x: { domain: [0, 6], label: 'Round', format: n0 }, y: { domain: [0, 105], label: 'Start = 100', format: n0 }, legend: [{ label: 'assets', color: C1 }, { label: 'equity', color: C2 }], series: [{ type: 'line', data: P0, color: C1, width: 3 }, { type: 'line', data: Q0, color: C2, width: 3 }] });
      f.plot.querySelector('.b').innerHTML = table(['Round', 'Assets after the fall', 'Equity', 'Leverage', 'Must sell'], rows.slice(0, 4), []);
      f.out.innerHTML = `<span>After six rounds: assets <b>${n0(P0[6][1])}%</b>, equity <b>${n0(Q0[6][1])}%</b></span>`;
      explain(f.calc, [['First round:', T`S = A - L\cdot E = ${F(1000 * (1 - p.value), 0)} - ${F(L, 1)}\cdot ${FP(E0 - 1000 * p.value, 1)}`], ['The sale itself lowers prices for the next one: loss spiral. If lenders demand more margin as well: margin spiral.', null]]);
    }
    upd();
  }

  function vizFee(root) {
    const f = frame(root, 'Fees with a high-water mark over three years', 'Management fee 2% on value at the start of the year, performance fee on new highs.');
    const g = [['Year 1', 0.2], ['Year 2', -0.1], ['Year 3', 0.15]].map(([l, v]) => slider(f.ctr, { label: `Gross return, ${l.toLowerCase()}`, min: -0.5, max: 0.6, step: 0.01, value: v, format: h0 }, upd)), q = slider(f.ctr, { label: 'Performance fee', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      let V = 100, H = 100, G = 100, fee = 0; const rows = g.map((s, i) => { const a = V * (1 + s.value) - 0.02 * V, x = q.value * Math.max(0, a - H); fee += 0.02 * V + x; V = a - x; H = Math.max(H, V); G *= 1 + s.value; return [i + 1, n2(a), n2(x), `<b>${n2(V)}</b>`, n2(H)]; });
      f.plot.innerHTML = table(['Year', 'After management fee', 'Performance fee', 'Closing value', 'High-water mark'], rows, []);
      f.out.innerHTML = `<span>Gross ${h1(Math.pow(G / 100, 1 / 3) - 1)} a year, net <b>${h1(Math.pow(Math.max(V, 0.01) / 100, 1 / 3) - 1)}</b></span><span>Fees in total ${n1(fee)}</span>`;
      explain(f.calc, [['', T`\text{fee} = ${P(q.value, 0)}\cdot\max(NAV - HWM, 0)`], ['Without a high-water mark the manager would be paid twice for the same gain. Far below it the mark invites gambling or closing the fund.', null]]);
    }
    upd();
  }

  function vizGate(root) {
    const f = frame(root, 'The gate', 'Redemption requests are paid out only partially each quarter.');
    const w = slider(f.ctr, { label: 'Requests (million)', min: 5, max: 100, step: 5, value: 40, format: n0 }, upd), g = slider(f.ctr, { label: 'Paid per quarter (share of outstanding requests)', min: 0.05, max: 1, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const D = Array.from({ length: 13 }, (_, i) => w.value * (1 - g.value) ** i);
      f.plot.innerHTML = bars([0, 1, 2, 3, 4, 6, 8, 12].map(i => ({ label: i === 0 ? 'Start' : `After ${i} quarters`, off: 0, w: 100 * D[i] / w.value, color: C1, text: n1(D[i]) })));
      f.out.innerHTML = `<span>Still waiting after a year: <b>${p0(D[4] / w.value)}</b></span><span>90% paid after ${g.value < 1 ? Math.ceil(Math.log(0.1) / Math.log(1 - g.value)) : 1} quarters</span>`;
      explain(f.calc, [['', T`${w.value}\cdot(1-${F(g.value, 2)})^4 = ${F(D[4], 1)}`], ['Protects those who remain from having the liquid part sold off. Side effect: whoever expects a gate leaves earlier.', null]]);
    }
    upd();
  }

  function vizSys(root) {
    caseLab(root, 'When does a fund endanger the system?', 'Real cases. Main channel or lesson?', [
      ['LTCM 1998: positions of over 100 billion on 5 billion of equity, in many markets, with all large banks.', 0, 'Systemic', '14 firms put in about 3.6 billion to avoid simultaneous liquidation.'],
      ['Amaranth 2006: around 6 billion lost with gas futures; positions taken over within days.', 1, 'Large, but contained', 'One market, collateral at the exchange.'],
      ['Archegos 2021: total return swaps with several banks that did not know of one another.', 2, 'Losses at the lenders', 'Banks lost over 10 billion, Credit Suisse alone 5.5.'],
      ['A trend fund loses 20% and closes; investors receive the rest.', 1, 'Large, but contained', 'Low leverage, no dependent lenders.'],
      ['UK pension funds 2022 (LDI): forced sales of long government bonds.', 0, 'Systemic', 'The central bank intervened, although these were not hedge funds.'],
    ], ['Systemic', 'Contained', 'Hits the banks']);
  }

  function vizAlt(root) {
    const f = frame(root, 'The performance fee is an option', 'Manager receives 20% of gains over the high-water mark. Value of this option (fund = 100, one year, Black–Scholes without interest).');
    const v = slider(f.ctr, { label: 'Volatility chosen by the manager', min: 0.02, max: 0.6, step: 0.01, value: 0.1, format: p0 }, upd), h = slider(f.ctr, { label: 'High-water mark', min: 80, max: 200, step: 1, value: 100, format: n0 }, upd), o = slider(f.ctr, { label: 'Own money of the manager in the fund', min: 0, max: 0.2, step: 0.01, value: 0, format: p0 }, upd);
    function upd() {
      const c = s => { const d = (Math.log(100 / h.value) + s * s / 2) / s; return 0.2 * (100 * normCdf(d) - h.value * normCdf(d - s)); }, k = s => c(s) - o.value * 100 * 1.5 * s * s, X = linspace(0.02, 0.6, 60).map(s => [s, k(s)]), b = X.reduce((p, q) => q[1] > p[1] ? q : p);
      draw(f.plot, { height: 190, x: { domain: [0, 0.6], label: 'Volatility', format: p0 }, y: { domain: [Math.min(0, ...X.map(x => x[1])) - 0.1, Math.max(1, ...X.map(x => x[1])) * 1.05], label: 'Value to the manager', format: n1 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[v.value, k(v.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Option value <b>${n2(c(v.value))}</b></span><span>Best volatility for the manager: <b>${p0(b[0])}</b></span>`;
      explain(f.calc, [['At-the-money approximation:', T`20\%\cdot 0.4\cdot\sigma\cdot 100 = ${F(0.08 * v.value * 100, 2)}`], ['With own money volatility also costs the manager something (risk aversion of 3 assumed): an optimum below the maximum appears.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/hfrisk', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'Hedge Funds: Risk, Regulation and Organisation',
    lead: 'The gate falls, investors knock, and inside a manager explains that this is for their protection. The irritating thing: it is true. A hedge fund is a machine for combining impatient money with patient ideas. Everything that looks peculiar about its structure, the offshore company, the lock-up, the prime broker, keeps these two from tearing one another apart.',
    tex: T`S = \htmlClass{c-beta}{A} - L\,\htmlClass{c-prem}{E}`,
    legend: [['c-beta', 'assets after the price fall'], ['c-prem', 'equity left; L: permitted leverage; S: forced sale']],
    story: [
      ['hr-typ', '<path d="M60 8 L108 54 H12 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 24 V38" stroke="var(--hero-accent)" stroke-width="7"/><circle cx="60" cy="47" r="4" fill="var(--hero-accent)"/>', 'Risk types', 'Spirals and incentives'],
      ['hr-reg', '<path d="M24 54 H96 M32 54 V26 M50 54 V26 M70 54 V26 M88 54 V26" stroke="currentColor" stroke-width="6"/><path d="M18 24 L60 6 L102 24 Z" fill="var(--hero-accent)"/>', 'Regulation', 'Exemptions with a price'],
      ['hr-str', '<rect x="40" y="8" width="40" height="16" fill="var(--hero-accent)"/><rect x="10" y="42" width="38" height="16" fill="none" stroke="currentColor" stroke-width="5"/><rect x="72" y="42" width="38" height="16" fill="none" stroke="currentColor" stroke-width="5"/><path d="M29 42 V34 H91 V42 M60 34 V24" fill="none" stroke="currentColor" stroke-width="4"/>', 'Structure', 'Master and feeder'],
      ['hr-ser', '<circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><circle cx="22" cy="14" r="7" fill="currentColor"/><circle cx="98" cy="14" r="7" fill="currentColor"/><circle cx="22" cy="52" r="7" fill="currentColor"/><circle cx="98" cy="52" r="7" fill="currentColor"/><path d="M28 17 L51 28 M92 17 L69 28 M28 49 L51 37 M92 49 L69 37" stroke="currentColor" stroke-width="4"/>', 'Service providers', 'Who watches whom?'],
    ],
    secs: [
      ['hr-theory', '0. Theory', 'Impatient money, patient ideas', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Leverage</b><p>Assets divided by equity; A/E = 1 + D/E.</p></div>
<div><b>Margin</b><p>Collateral that the lender demands.</p></div>
<div><b>Prime broker</b><p>Bank that lends money and securities and settles trades.</p></div>
<div><b>Lock-up</b><p>Initial period without redemption.</p></div>
<div><b>Gate</b><p>Upper limit of redemption per period.</p></div>
<div><b>GP / LP</b><p>Manager with unlimited liability / investors with limited liability.</p></div>
<div><b>Master-feeder</b><p>Several entry companies, one common portfolio.</p></div>
<div><b>High-water mark</b><p>Highest value on which a performance fee has already been paid.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The American law of 1940 exempts funds with fewer than 100 owners. A gap for family companies became the legal basis of a world industry. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the problem is not the bet, but the financing</h3>
<p>Most crises of hedge funds are liquidity crises: the position might have turned out well later. Brunnermeier and Pedersen describe two spirals that make one out of the other.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Lenders set leverage.</b> If they are careless (Archegos), nobody limits it.</p>
<p><b>2. Others hold other positions.</b> With crowding their sale becomes your loss.</p>
<p><b>3. Investors keep to the terms.</b> They do, but those with short notice leave first.</p>
</div>`],
      ['hr-typ', '1. Risk types', 'Spirals and incentives', T`
<viz vizSpi>
<table class="t"><thead><tr><th>Risk for the investor</th><th>Remedy</th></tr></thead><tbody>
<tr><td>Leverage, short sales</td><td>limits, reports on gross exposure</td></tr>
<tr><td>Low transparency</td><td>risk aggregation, managed account</td></tr>
<tr><td>Restricted redemption</td><td>match with own needs; premium demanded</td></tr>
<tr><td>Incentives by performance fee</td><td>own money, hurdle, clawback, settlement over years</td></tr>
<tr><td>Key persons, style drift</td><td>key person clause, factor analysis</td></tr>
<tr><td>Correlation in crises</td><td>stress tests of the total portfolio</td></tr>
</tbody></table>
<viz vizAlt>
<h3>Systemic risk</h3>
<viz vizSys>
<p>Two channels: forced sales depress prices for everyone; and lenders lose. Important are size × leverage × connection × concentration, not size alone.</p>`],
      ['hr-reg', '2. Regulation', 'Exemptions with a price', T`
<table class="t"><thead><tr><th></th><th>USA</th><th>EU</th></tr></thead><tbody>
<tr><td>Fund</td><td>exempt under 3(c)(1): at most 100 owners; or 3(c)(7): only qualified purchasers</td><td>alternative investment fund; national rules</td></tr>
<tr><td>Sale</td><td>private, Regulation D; accredited investors</td><td>professional investors, European passport</td></tr>
<tr><td>Manager</td><td>registers from 150 million of private fund assets (Dodd-Frank); Form ADV, Form PF</td><td>AIFMD: authorisation, capital, reporting, disclosure of leverage</td></tr>
<tr><td>Assets</td><td>custody rule</td><td>compulsory depositary</td></tr>
<tr><td>Banks</td><td>Volcker rule limits investments in funds</td><td>capital rules</td></tr>
</tbody></table>
<p><b>Aims:</b> investor protection, fair markets, financial stability. <b>Indirect supervision:</b> traditionally prime brokers are monitored, whose margins limit leverage. Weakness: no bank sees what the others lend.</p>
<p>Registration is no seal of quality: Madoff’s firm was registered too.</p>`],
      ['hr-str', '3. Structure', 'Master and feeder', T`
<deal dealFeed>
<ul>
<li><b>Limited partnership:</b> manager = general partner (usually a company, so that liability is limited after all), investors = limited partners. Income is taxed directly at the partner’s.</li>
<li><b>Offshore company:</b> for foreigners and US tax-exempt investors: leverage in a partnership would create taxable income (UBTI) for them; a corporation blocks this.</li>
<li><b>Master-feeder:</b> both invest in the same master fund: one book, one execution, the same return apart from taxes.</li>
</ul>
<h3>Terms</h3>
<viz vizGate>
<viz vizFee>
<p>Lock-up one year, notice 30 to 90 days, redemption quarterly, gate 10 to 25%, side pockets for illiquid assets. The aim is always the same: nobody should be able to leave at the expense of the others.</p>`],
      ['hr-ser', '4. Service providers', 'Who watches whom?', T`
<table class="t"><thead><tr><th>Service provider</th><th>Task</th><th>Risk</th></tr></thead><tbody>
<tr><td>Prime broker</td><td>credit, securities lending, settlement, reports; also brings investors</td><td>may pass on collateral (rehypothecation); own insolvency (Lehman)</td></tr>
<tr><td>Administrator</td><td>net asset value, register, payments</td><td>accepts prices of the manager</td></tr>
<tr><td>Custodian</td><td>holds securities</td><td>often identical with the prime broker</td></tr>
<tr><td>Auditor</td><td>annual accounts</td><td>small firm, large fund</td></tr>
<tr><td>Lawyers, directors</td><td>documents, supervision</td><td>hundreds of mandates at the same time</td></tr>
</tbody></table>
<p>When Lehman failed in 2008, assets of hedge funds at its London subsidiary were frozen for years, as they had been passed on as collateral. Since then larger funds use several prime brokers and separate free assets.</p>
<p>Examination in practice: <a href="#/frm2im/duediligence">Due diligence</a>. Margin calls: <a href="#/frm2cr/margin">Margin and collateral</a>. Organisation: <a href="#/caia1hf/industry">CAIA: industry</a>.</p>`],
      ['hr-prac', 'In practice', 'Setting up a fund', T`
<ol class="steps">
<li><b>Investors</b><span class="who">founder</span><p>American foundation, Swiss family, own money.</p></li>
<li><b>Structure</b><span class="who">lawyer</span><p>Delaware feeder, Cayman feeder, Cayman master.</p></li>
<li><b>Exemption</b><span class="who">lawyer</span><p>3(c)(7): qualified purchasers only.</p></li>
<li><b>Terms</b><span class="who">founder</span><p>Assets saleable in 60 days: notice 60, gate 20%.</p></li>
<li><b>Brokers</b><span class="who">COO</span><p>Two prime brokers, margin agreed for 90 days.</p></li>
<li><b>Administrator</b><span class="who">COO</span><p>Independent, own price sources.</p></li>
<li><b>Risk</b><span class="who">risk officer</span><p>Leverage at most 3; unencumbered cash 15%.</p></li>
<li><b>Reporting</b><span class="who">compliance</span><p>Form ADV, later Form PF.</p></li>
</ol>`],
    ],
    deals: { dealFeed: { w: 740, h: 270, aria: 'Master-feeder structure', nodes: { U: { x: 105, y: 55, label: 'US investors', sub: 'taxable', kind: 'mkt', w: 140 }, O: { x: 105, y: 210, label: 'Others', sub: 'foreign, tax-exempt', kind: 'mkt', w: 160 }, F: { x: 330, y: 55, label: 'Onshore feeder', sub: 'partnership', kind: 'me', w: 150 }, G: { x: 330, y: 210, label: 'Offshore feeder', sub: 'corporation', kind: 'me', w: 150 }, M: { x: 510, y: 132, label: 'Master fund', sub: 'one portfolio', kind: 'me', w: 130 }, P: { x: 665, y: 132, label: 'Prime broker', sub: 'credit', kind: 'bank', w: 120 } }, edges: [{ from: 'U', to: 'F', label: '', color: 'c1' }, { from: 'O', to: 'G', label: '', color: 'c1' }, { from: 'F', to: 'M', label: '', color: 'c1' }, { from: 'G', to: 'M', label: '', color: 'c1' }, { from: 'P', to: 'M', label: '', color: 'c2', both: true }], caption: 'Two doors, one house. The doors differ by tax, the portfolio does not.' } },
    viz: { vizSpi, vizFee, vizGate, vizSys, vizAlt },
    qa: [
      ['Explain loss spiral and margin spiral.', 'A price fall reduces equity, increases leverage and forces sales, which depress prices further (loss spiral). Higher volatility leads lenders to demand more margin, lowering permitted leverage and causing further sales (margin spiral). Crowded positions strengthen both.', ['two spirals', 'crowding']],
      ['Why was LTCM a systemic risk, but not Amaranth?', 'LTCM had huge leverage in many markets with practically all large banks; liquidation would have hit prices and lenders simultaneously. Amaranth lost in one separate market, with exchange-traded futures and collateral, and its positions were quickly taken over.', ['leverage', 'connections', 'concentration']],
      ['What is the purpose of a master-feeder structure?', 'Investors with different tax status enter through their appropriate company, while all assets are managed in one master fund. This saves double trading, gives equal treatment and larger size with prime brokers.', ['tax', 'one portfolio']],
      ['Does a high-water mark reduce risk-taking?', 'Partly. It prevents double payment for the same gain, but the fee remains a call option. Close to the mark volatility increases its value; far below the manager is tempted to gamble or to close the fund. Own money, clawback and multi-year settlement work better.', ['option', 'distance to the mark', 'remedies']],
      ['How are hedge funds regulated in the USA and in the EU?', 'In the USA funds use exemptions of the 1940 act (at most 100 owners or qualified purchasers) and are sold privately; managers with over 150 million must register and report on Form PF. In the EU the AIFMD demands authorisation of the manager, a depositary, disclosure of leverage and reports, in return for a European passport. In addition banks as lenders are supervised.', ['exemptions', 'Dodd-Frank', 'AIFMD', 'indirect']],
    ],
    probs: [
      ['Forced sale (3 points)', 'Assets 300, equity 60. Prices fall by 6%. New leverage? Sale to restore D/E = 4?', [
        ['After the fall', T`$$A = 282,\ E = 42,\ A/E = 6.7$$`],
        ['Sale', T`$$282 - 5\cdot 42 = 72$$`]]],
      ['Spiral (3 points)', '1,000 on 100 equity, permitted leverage 10, 2% per round. Equity and assets after two rounds?', [
        ['Round 1', T`$$980, 80 \to \text{sells } 180, \text{ holds } 800$$`],
        ['Round 2', T`$$784, 64 \to 640$$`]]],
      ['Fees (4 points)', '100; +20%, −10%, +15%; 2% on initial value, 20% above the high-water mark. Values?', [
        ['Year 1', T`$$118 - 3.60 = 114.40$$`],
        ['Year 2', T`$$114.40\cdot 0.88 = 100.67$$`],
        ['Year 3', T`$$100.67\cdot 1.13 = 113.76 \lt 114.40: \text{no fee}$$`]]],
      ['Gate (2 points)', '40 million of requests, 25% of the remainder a quarter. Outstanding after one year?', [
        ['Calculation', T`$$40\cdot 0.75^4 = 12.7\ (32\%)$$`]]],
      ['Lender’s loss (3 points)', 'A fund has 10 equity and swap positions of 50 (margin 20%). Shares fall by 40% before the bank can sell. Loss of the bank?', [
        ['Loss', T`$$20$$`],
        ['Bank', T`$$20 - 10 = 10$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund Falcon: assets 2,400, equity 400 (million), three prime brokers which each see only their own part. 60% of assets are in 12 mid-sized shares that are held by many hedge funds. Redemption monthly with 30 days’ notice, no gate; liquidation would take five months. The high-water mark is 18% above present value; the manager has no own money inside. Shares fall by 5%; brokers now allow leverage of 5.</p>',
    mcq: [
      ['Case: equity and leverage after the fall:', ['280 and 8.1', '380 and 6.0', '400 and 5.7', '120 and 20'], 0, '400 − 120 = 280; 2,280/280.'],
      ['Case: how much has to be sold?', ['880', '120', '480', '2,000'], 0, '2,280 − 5 × 280.'],
      ['Case: the crowding of shares means that:', ['sales by others lower the value of Falcon’s holdings too', 'liquidity is better', 'the risk is diversified', 'brokers lend more'], 0, 'The same holders have to sell at the same time.'],
      ['Case: the greatest defect of the terms is:', ['monthly redemption although liquidation takes five months', 'three brokers instead of one', 'thirty days of notice are too long', 'the absence of a management fee'], 0, 'A run is worthwhile for those who come first.'],
      ['Case: the manager’s incentive with the high-water mark 18% above is:', ['to take high risk or to close the fund', 'to reduce risk', 'to reduce fees', 'to buy own shares'], 0, 'The option is out of the money, and there is no own money to lose.'],
      ['D/E = 4 corresponds to leverage A/E of:', ['5', '4', '3', '0.25'], 0, 'A/E = 1 + D/E.'],
      ['A US tax-exempt foundation chooses the offshore feeder in order to:', ['avoid taxable income from leverage', 'pay lower fees', 'obtain higher leverage', 'evade reporting'], 0, 'The corporation blocks so-called UBTI.'],
      ['Section 3(c)(1) allows exemption for funds with:', ['not more than 100 owners', 'at least 500 owners', 'assets under 150 million', 'no leverage'], 0, '3(c)(7) instead requires qualified purchasers.'],
      ['Archegos showed in particular:', ['that several banks can finance the same position without knowing of each other', 'that swaps have no counterparty risk', 'that futures exchanges fail', 'that gates protect banks'], 0, 'Total exposure was visible to nobody.'],
      ['A gate mainly protects:', ['remaining investors from sale of the liquid assets', 'the prime broker from competition', 'the manager from fees', 'the regulator'], 0, 'Otherwise the illiquid remainder stays with them.'],
      ['Rehypothecation means that:', ['the broker uses the fund’s collateral for its own financing', 'the fund lends to investors', 'fees are repaid', 'the auditor is changed'], 0, 'If the broker fails, return is uncertain.'],
      ['Registration with the supervisor:', ['is disclosure, not a guarantee of quality', 'guarantees honest results', 'limits leverage to 2', 'replaces the auditor'], 0, 'Many fraud cases concerned registered firms.'],
    ],
    sum: {
      formulas: [['leverage', T`$A/E=1+D/E$`, ''], ['forced sale', T`$S=A-LE$`, ''], ['performance fee', T`$f\max(NAV-HWM,0)$`, 'option'], ['gate', T`$W(1-g)^n$`, '']],
      mistakes: [['Size makes systemic.', 'With leverage and connection.'], ['HWM solves incentives.', 'Partly.'], ['Gate = bad fund.', 'Protects the remainder.'], ['Registered = checked.', 'No.']],
      terms: [['side pocket', 'separate part for illiquid assets'], ['Form PF', 'confidential risk report to US authorities'], ['depositary', 'compulsory custodian in the EU'], ['UBTI', 'taxable business income of tax-exempt investors'], ['total return swap', 'exchange of all returns against interest']],
      goals: [['Risk types, systemic risk', '<a href="#hr-typ">Part 1</a>, T1, T2, T4, P1, P2, P5'], ['Regulation', '<a href="#hr-reg">Part 2</a>, T5'], ['Structure, terms, fees', '<a href="#hr-str">Part 3</a>, T3, P3, P4'], ['Service providers', '<a href="#hr-ser">Part 4</a>, case']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/hfstrategies">Hedge Fund Investment Strategies</a>. Next: <a href="#/frm2im/privatecredit">The Rise and Risks of Private Credit</a>.',
    },
    defs: { A: ['Assets', ''], E: ['Equity', ''], D: ['Debt', ''], L: ['Permitted leverage', ''], S: ['Amount to be sold', ''], f: ['Performance fee rate', ''], N: ['Net asset value', ''], H: ['High-water mark', ''], W: ['Redemption requests', ''], g: ['Share paid per quarter', ''], n: ['Number of quarters', ''], s: ['Volatility', ''] },
    symbols: [['NAV', 'N'], ['HWM', 'H'], ['\\sigma', 's'], ['A', 'A'], ['E', 'E'], ['D', 'D'], ['L', 'L'], ['S', 'S'], ['f', 'f'], ['W', 'W'], ['g', 'g'], ['n', 'n']],
    terms: [['crowding', 'Many investors hold the same positions.'], ['clawback', 'Repayment of fees already received.'], ['key person clause', 'Investors’ rights if a certain person leaves.']],
  });
})();
