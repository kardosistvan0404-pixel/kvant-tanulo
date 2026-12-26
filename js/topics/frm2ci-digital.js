/* FRM Part II · Current Issues · Digital Assets and Tokenisation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTyp(root) {
    caseLab(root, 'What is it, and what is its value based on?', 'Classification decides on rules.', [
      ['Bitcoin: no issuer, no cash flow.', 0, 'Unbacked crypto', 'Price depends on expected demand only.'],
      ['Token redeemable at any time for one dollar, with a reserve of Treasury bills.', 1, 'Stablecoin', 'Like a money market fund; quality of the reserve decides.'],
      ['Token that promises one dollar, supported only by a sister token (Terra, 2022).', 1, 'Stablecoin', 'Algorithmic: collapsed within days, about 40 billion destroyed.'],
      ['Share of a money market fund, recorded on a blockchain.', 2, 'Tokenised security', 'Same rights and risks as the fund, other bookkeeping.'],
      ['Token that gives access to storage space of a network.', 3, 'Utility token', 'Right of use.'],
    ], ['Unbacked', 'Stablecoin', 'Tokenised security', 'Utility token']);
  }

  function vizAmm(root) {
    const f = frame(root, 'Automated market maker', 'Pool of 1,000 tokens and 2 million dollars; product of the holdings remains constant.');
    const q = slider(f.ctr, { label: 'Tokens sold', min: 0, max: 1000, step: 10, value: 50, format: n0 }, upd), k = slider(f.ctr, { label: 'Size of the pool (multiple)', min: 0.2, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const X = 1000 * k.value, Y = 2e6 * k.value, g = z => Y - X * Y / (X + z), a = q.value > 0 ? g(q.value) / q.value : 2000, p = Y * X / (X + q.value) ** 2;
      draw(f.plot, { height: 190, x: { domain: [0, 1000], label: 'Tokens sold', format: n0 }, y: { domain: [0, 2100], label: 'Average price', format: n0 }, series: [{ type: 'line', data: linspace(1, 1000, 100).map(z => [z, g(z) / z]), color: C1, width: 3 }, { type: 'hline', value: 2000, color: MUTED }, { type: 'points', data: [[q.value, a]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Received ${n0(g(q.value))} dollars, average price <b>${n0(a)}</b></span><span>Slippage <b>${p1(1 - a / 2000)}</b></span><span>New price ${n0(p)}</span>`;
      explain(f.calc, [['', T`y - \frac{xy}{x+q} = ${F(Y, 0)} - \frac{${F(X, 0)}\cdot ${F(Y, 0)}}{${F(X + q.value, 0)}} = ${F(g(q.value), 0)}`], ['No dealer, no closing time, but also nobody who holds against a wave of sales.', null]]);
    }
    upd();
  }

  function vizRun(root) {
    const f = frame(root, 'Run on a stablecoin', '100 tokens. Reserve: cash and bills at once, the rest only with a discount.');
    const c = slider(f.ctr, { label: 'Liquid reserve', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd), h = slider(f.ctr, { label: 'Discount when selling the rest', min: 0, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd), l = slider(f.ctr, { label: 'Redemptions', min: 0, max: 1, step: 0.01, value: 0.5, format: p0 }, upd);
    function upd() {
      const v = w => { const R0 = Math.max(0, w - c.value), sold = Math.min(1 - c.value, h.value < 1 ? R0 / (1 - h.value) : 0), paid = Math.min(w, c.value + (1 - c.value) * (1 - h.value)); return [paid, Math.max(0, c.value - w) + Math.max(0, 1 - c.value - sold)]; }, [pd, rm] = v(l.value), z = l.value < 1 ? rm / (1 - l.value) : null, X = linspace(0, 0.99, 99).map(w => [w, v(w)[1] / (1 - w)]);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Share redeemed', format: p0 }, y: { domain: [0, 1.1], label: 'Reserve per remaining token', format: n1 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: 1, color: MUTED }].concat(z === null ? [] : [{ type: 'points', data: [[l.value, z]], color: C2, r: 7 }]) });
      f.out.innerHTML = `<span>First ones receive ${l.value > 0 ? n2(Math.min(1, pd / l.value)) : '1.00'}</span><span>Coverage of the others: <b>${z === null ? '–' : n2(z)}</b></span><span>${z !== null && z < 0.995 ? '<b>Reason to redeem at once</b>' : 'No reason to hurry'}</span>`;
      explain(f.calc, [['Loss through sale:', T`\frac{h}{1-h}\cdot(w-c) = ${F(h.value < 1 ? h.value / (1 - h.value) * Math.max(0, Math.min(l.value, c.value + (1 - c.value) * (1 - h.value)) - c.value) : 0, 3)}`], ['USDC fell to about 0.88 on one weekend in March 2023, because 3.3 billion of its reserve lay with Silicon Valley Bank. The deposit guarantee brought it back.', null]]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'Atomic settlement: no counterparty risk, but more money', 'A owes B, B owes C, C owes A.');
    const a = slider(f.ctr, { label: 'A owes B', min: 0, max: 100, step: 5, value: 60, format: n0 }, upd), b = slider(f.ctr, { label: 'B owes C', min: 0, max: 100, step: 5, value: 45, format: n0 }, upd), c = slider(f.ctr, { label: 'C owes A', min: 0, max: 100, step: 5, value: 35, format: n0 }, upd);
    function upd() {
      const N = [c.value - a.value, a.value - b.value, b.value - c.value], G = a.value + b.value + c.value, n = N.reduce((s, x) => s + Math.max(0, x), 0), M = Math.max(G, 1);
      f.plot.innerHTML = bars([{ label: 'Every trade individually, prefunded', off: 0, w: 100 * G / M, color: C2, text: n0(G) }, { label: 'Netted at the end of the day', off: 0, w: 100 * n / M, color: C1, text: n0(n) }]);
      f.out.innerHTML = `<span>Net positions A ${s0(N[0])}, B ${s0(N[1])}, C ${s0(N[2])}</span><span>Additional money tied up: <b>${n0(G - n)}</b></span>`;
      explain(f.calc, [['', T`${a.value} + ${b.value} + ${c.value} = ${G}\quad\text{against}\quad \sum\max(0, \text{net}) = ${n}`], ['Settlement risk disappears, and with it netting. Counterparty risk of derivatives remains, as future payments cannot be settled today.', null]]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Rehypothecation by smart contract', 'Token as collateral, new loan, new token … and automatic liquidation.');
    const h = slider(f.ctr, { label: 'Haircut', min: 0.05, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd), n = slider(f.ctr, { label: 'Number of rounds', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd), s = slider(f.ctr, { label: 'Price fall', min: 0, max: 0.6, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const L = (1 - (1 - h.value) ** (n.value + 1)) / h.value, X = Array.from({ length: 31 }, (_, i) => [i, (1 - (1 - h.value) ** (i + 1)) / h.value]), e = 1 - L * s.value;
      draw(f.plot, { height: 180, x: { domain: [0, 30], label: 'Rounds', format: n0 }, y: { domain: [0, 1 / h.value * 1.08], label: 'Exposure per unit of own money', format: n0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: 1 / h.value, color: MUTED }, { type: 'points', data: [[n.value, L]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Leverage <b>${n1(L)}</b>, limit ${n0(1 / h.value)}</span><span>After the price fall: ${e > 0 ? `${p0(e)} of own money left` : '<b>everything lost</b>'}</span><span>Lost completely from a fall of ${p0(Math.min(1, 1 / L))}</span>`;
      explain(f.calc, [['', T`\frac{1-(1-h)^{n+1}}{h} = ${F(L, 2)}\ \longrightarrow\ \frac1h = ${F(1 / h.value, 0)}`], ['What takes days with a bank is done here in seconds. If the threshold is reached, the contract sells without a phone call: the spiral runs faster.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2ci/digital', level: 'F2',
    kicker: 'FRM Part II · Current Issues · New reading',
    title: 'Digital Assets and Tokenisation',
    lead: 'Two questions are regularly confused. First: is something of value that nobody owes and that earns nothing? Second: is it sensible to keep a register of securities as a common, programmable ledger instead of in thirty separate ones? The first divides families at Christmas dinner. The second is dull, and probably the more important one.',
    tex: T`x\cdot y = k,\qquad p = \frac{\htmlClass{c-beta}{y}}{\htmlClass{c-prem}{x}}`,
    legend: [['c-beta', 'money in the pool'], ['c-prem', 'tokens in the pool; p: price']],
    story: [
      ['dg-unb', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="6"/><path d="M50 20 H66 Q74 20 74 26 Q74 32 66 32 H50 M66 32 Q76 32 76 38 Q76 44 66 44 H50 M54 16 V48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Unbacked crypto', 'Value by agreement'],
      ['dg-sta', '<circle cx="36" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M58 26 H70 M58 38 H70" stroke="currentColor" stroke-width="5"/><circle cx="92" cy="32" r="18" fill="var(--hero-accent)"/>', 'Stablecoins', 'One dollar, if the reserve holds'],
      ['dg-tok', '<rect x="12" y="20" width="26" height="24" fill="none" stroke="currentColor" stroke-width="5"/><rect x="47" y="20" width="26" height="24" fill="var(--hero-accent)"/><rect x="82" y="20" width="26" height="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 32 H47 M73 32 H82" stroke="currentColor" stroke-width="5"/>', 'Tokenisation', 'A common ledger'],
      ['dg-reg', '<path d="M60 8 V54 M36 54 H84 M22 18 H98" stroke="currentColor" stroke-width="5"/><path d="M12 38 L22 18 L32 38 Z M88 38 L98 18 L108 38 Z" fill="var(--hero-accent)"/>', 'Regulation', 'Same risk, same rule'],
    ],
    secs: [
      ['dg-theory', '0. Theory', 'Asset or technology?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Token</b><p>Entry in a digital ledger that can be transferred.</p></div>
<div><b>Blockchain, DLT</b><p>Common ledger of many participants without a central bookkeeper.</p></div>
<div><b>Smart contract</b><p>Program in the ledger that carries out an agreement automatically.</p></div>
<div><b>Unbacked crypto asset</b><p>Without issuer, claim or cash flow.</p></div>
<div><b>Stablecoin</b><p>Token that promises a fixed value.</p></div>
<div><b>Tokenisation</b><p>Traditional asset in a shared, programmable ledger.</p></div>
<div><b>Atomic settlement</b><p>Delivery and payment at the same moment, or neither.</p></div>
<div><b>Bridge</b><p>Program connecting two chains; frequent target of hackers.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Two IMF notes: on the regulation of unbacked crypto assets (September 2022, two months before the collapse of the exchange FTX), and on tokenisation (January 2025). <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: frictions and incentives</h3>
<p>The technology reduces costs of mutual trust: registers, reconciliation, settlement. It does not change credit, market and liquidity risk, and makes some of them faster.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The program is correct.</b> Errors are carried out as reliably as intentions.</p>
<p><b>2. The ledger agrees with reality.</b> A token on a house needs a land register that recognises it.</p>
<p><b>3. Nobody controls the network.</b> In practice mining, exchanges and administrators are concentrated.</p>
</div>`],
      ['dg-unb', '1. Unbacked crypto', 'Value by agreement', T`
<viz vizTyp>
<p>Without cash flow nothing can be discounted. The price is a coordination equilibrium: many levels are compatible with the facts, hence volatility of three to four times that of shares.</p>
<h3>Risks according to the IMF</h3>
<ul><li>market integrity: manipulation, fictitious turnover;</li><li>consumers: loss of keys, failures of exchanges (FTX: about 8 billion of customers’ money missing);</li><li>money laundering, sanctions;</li><li>operations: concentrated mining, hacked bridges;</li><li>growing links with banks and funds, since 2024 also by exchange-traded products;</li><li>in emerging markets: capital flight, substitution of the currency.</li></ul>
<viz vizAmm>`],
      ['dg-sta', '2. Stablecoins', 'One dollar, if the reserve holds', T`
<viz vizRun>
<p>Structure like that of a money market fund, without central bank and mostly without deposit guarantee. Questions about the reserve: what is it invested in, where is it held, who examines it, who may redeem directly?</p>
<table class="t"><thead><tr><th>Type</th><th>Basis</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Backed by money</td><td>bills, bank deposits</td><td>run, bank risk</td></tr>
<tr><td>Backed by crypto</td><td>overcollateralised tokens</td><td>price fall, automatic liquidation</td></tr>
<tr><td>Algorithmic</td><td>arbitrage with a second token</td><td>confidence only: Terra</td></tr>
</tbody></table>
<viz vizLev>`],
      ['dg-tok', '3. Tokenisation', 'A common ledger', T`
<deal dealDg>
<table class="t"><thead><tr><th>Phase</th><th>Which friction becomes smaller</th></tr></thead><tbody>
<tr><td>Issue</td><td>fewer registrars and intermediaries, automated allocation</td></tr>
<tr><td>Trading</td><td>simultaneous settlement, less counterparty and settlement risk; broader access</td></tr>
<tr><td>Servicing, maturity</td><td>interest and dividends paid automatically</td></tr>
</tbody></table>
<viz vizNet>
<h3>What does not disappear, what is added</h3>
<ul><li>counterparty risk of derivatives remains;</li><li>money and securities must be available in advance: liquidity costs;</li><li>easier leverage and rehypothecation, faster contagion;</li><li>automatic waves of selling;</li><li>single point of failure, and monopoly power of the ledger’s operator: network effects lead to a few platforms.</li></ul>`],
      ['dg-reg', '4. Regulation', 'Same risk, same rule', T`
<p><b>Six elements of the IMF:</b> common classification; reliable data; risk-based global standards; complete coverage of all essential activities; stricter rules for systemic entities; limits for the exposure of banks. Begin with centralised entities (exchanges, custodians), as they can be reached; complete prohibition is hard to enforce.</p>
<table class="t"><thead><tr><th>Where</th><th>State of affairs</th></tr></thead><tbody>
<tr><td>EU</td><td>MiCA: stablecoins since June 2024, service providers since December 2024</td></tr>
<tr><td>USA</td><td>GENIUS Act, July 2025; rules take effect on 18 January 2027: licensed issuers, reserve of 1:1 in money and short bills, no interest for mere holding, redemption normally within two business days</td></tr>
<tr><td>Basel</td><td>group 1 (tokenised, well-backed stablecoins) as traditional; group 2 up to 1,250% risk weight, limit 1 to 2% of Tier 1; in the framework since January 2026, implemented by each country itself, targeted review under way</td></tr>
</tbody></table>
<p class="small">The IMF note dates from 2022; figures and rules have changed since.</p>
<p>Related: <a href="#/caia1da/crypto">CAIA: crypto assets</a>, <a href="#/caia1da/ledger">Ledger technology</a>, <a href="#/cfa1alt/digital">CFA: digital assets</a>, <a href="#/frm1fmp/clearing">Clearing</a>.</p>`],
      ['dg-prac', 'In practice', 'A bank issues a tokenised bond', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">treasury</span><p>100 million, five years; settlement in minutes instead of two days.</p></li>
<li><b>Law</b><span class="who">legal</span><p>Is the entry in the ledger the security itself?</p></li>
<li><b>Ledger</b><span class="who">IT</span><p>Permissioned network, known participants.</p></li>
<li><b>Money</b><span class="who">treasury</span><p>Central bank money or tokenised deposit?</p></li>
<li><b>Contract</b><span class="who">IT security</span><p>Program checked by two firms; stop function.</p></li>
<li><b>Investors</b><span class="who">sales</span><p>Seven of twelve have no digital custody: bridge via custodian.</p></li>
<li><b>Risk</b><span class="who">risk</span><p>Credit risk unchanged; new: key, operator, code.</p></li>
<li><b>Review</b><span class="who">all</span><p>Saving 0.05% of the amount; the second issue will be worth it.</p></li>
</ol>`],
    ],
    deals: { dealDg: { w: 740, h: 270, aria: 'Traditional and tokenised settlement', nodes: { A: { x: 95, y: 60, label: 'Seller', kind: 'mkt', w: 120 }, C: { x: 280, y: 60, label: 'Broker', sub: 'own register', kind: 'bank', w: 130 }, D: { x: 465, y: 60, label: 'Depository', sub: 'own register', kind: 'bank', w: 130 }, B: { x: 650, y: 60, label: 'Buyer', kind: 'mkt', w: 120 }, L: { x: 370, y: 210, label: 'Common ledger', sub: 'security and money at the same moment', kind: 'me', w: 280 } }, edges: [{ from: 'A', to: 'C', label: '', color: 'c1' }, { from: 'C', to: 'D', label: '', color: 'c1' }, { from: 'D', to: 'B', label: '', color: 'c1' }, { from: 'A', to: 'L', label: '', color: 'c3', both: true }, { from: 'B', to: 'L', label: '', color: 'c3', both: true }], caption: 'Above: three registers that must be reconciled every night. Below: one, whose operator is more powerful than any of the three.' } },
    viz: { vizTyp, vizAmm, vizRun, vizNet, vizLev },
    qa: [
      ['Which risks of unbacked crypto assets does the IMF name?', 'Market integrity and manipulation, consumer protection, financial crime, operational failures such as concentrated mining, hacks and bridges, growing links with traditional finance, and in some countries threats to monetary sovereignty and capital flows.', ['integrity', 'consumers', 'operations', 'links']],
      ['Which principles should regulation follow?', 'Same activity, same risk, same regulation. Elements: common taxonomy, reliable data, globally consistent risk-based standards, coverage of all relevant entities and activities, stricter rules for systemic ones, limits on bank exposure. Start with centralised entities by licence.', ['principle', 'six elements', 'entry point']],
      ['Which frictions does tokenisation reduce, and which risks remain?', 'It reduces costs of registers, intermediaries, reconciliation and settlement risk in issue, trading and servicing. Credit, market and liquidity risk remain, as does counterparty risk of future payments; prefunding costs liquidity.', ['frictions', 'remaining']],
      ['What new risks may tokenisation create?', 'Easier leverage and rehypothecation, faster contagion between assets on the same ledger, automatic sales by smart contracts, errors in code, single points of failure, and market power of the operator through network effects.', ['leverage', 'speed', 'concentration']],
      ['Why is a stablecoin prone to runs?', 'It promises redemption at par at any time, while the reserve may be risky or illiquid. First movers receive full value, later ones what is left. Without lender of last resort or deposit guarantee doubts alone suffice. High-quality short reserves, transparency and rules on redemption reduce the danger.', ['promise', 'first mover', 'remedies']],
    ],
    probs: [
      ['Slippage (3 points)', 'Pool: 1,000 tokens, 2 million dollars. Sale of 50 tokens. Money received, average price, slippage?', [
        ['Received', T`$$2{,}000{,}000 - \frac{2\cdot 10^9}{1050} = 95{,}238$$`],
        ['Price', T`$$1{,}905;\ -4.8\%$$`]]],
      ['Netting (3 points)', 'A owes B 60, B owes C 45, C owes A 35. Money with netting and prefunded?', [
        ['Net', T`$$A: -25,\ B: +15,\ C: +10 \Rightarrow 25$$`],
        ['Gross', T`$$140$$`]]],
      ['Leverage (2 points)', 'Haircut 20% and 5%. Greatest leverage?', [
        ['20%', T`$$5$$`],
        ['5%', T`$$20$$`]]],
      ['Run (3 points)', 'Liquid reserve 60, rest 40 saleable at 10% discount. 70 are redeemed. Coverage of the remaining 30?', [
        ['Sale', T`$$\frac{10}{0.9} = 11.1$$`],
        ['Remaining', T`$$\frac{40 - 11.1}{30} = 0.963$$`]]],
      ['Bank capital (3 points)', 'Bank holds 10 million in Bitcoin with 1,250% risk weight; ratio 8%. Capital? Comparison with a corporate bond (100%)?', [
        ['Bitcoin', T`$$10\cdot 12.5\cdot 8\% = 10\ \text{million}$$`],
        ['Bond', T`$$0.8\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> The issuer of the stablecoin “Plover” (20 billion) holds 45% in Treasury bills, 25% in deposits at one regional bank, 30% in loans to crypto firms. Direct redemption is possible only for large customers from 100,000 dollars. A lending platform accepts Plover with a haircut of 5% and allows repeated pledging. On Friday evening the regional bank gets into difficulties.</p>',
    mcq: [
      ['Case: the most critical part of the reserve is:', ['loans to crypto firms and the concentrated bank deposit', 'Treasury bills', 'none, as it is 100% covered', 'the size of 20 billion'], 0, 'They are illiquid or dependent on one bank and lose value together with the crypto market.'],
      ['Case: small holders can get out on the weekend only by:', ['selling in the market, possibly below one dollar', 'redemption with the issuer', 'deposit insurance', 'the central bank'], 0, 'Arbitrage by large customers is missing outside banking hours.'],
      ['Case: maximum leverage on the platform is:', ['20', '5', '1.05', '100'], 0, '1/h = 1/0.05.'],
      ['Case: a fall in Plover to 0.94 has the effect that:', ['fully leveraged positions are liquidated automatically, further sales follow', 'nothing happens', 'the haircut protects everybody', 'the issuer gains'], 0, 'A 5% cushion does not absorb a 6% fall.'],
      ['The value of an unbacked crypto asset can be derived from:', ['expected demand only, as there is no cash flow', 'discounted dividends', 'the issuer’s assets', 'its energy costs'], 0, 'Several price levels are therefore possible.'],
      ['The IMF recommends beginning regulation with:', ['centralised entities such as exchanges and custodians', 'private wallets', 'complete prohibition', 'programmers'], 0, 'They are identifiable and concentrate risk.'],
      ['Atomic settlement eliminates:', ['settlement risk of the trade', 'credit risk of the bond', 'market risk', 'counterparty risk of long-dated swaps'], 0, 'Delivery and payment take place simultaneously or not at all.'],
      ['The price of atomic settlement is:', ['loss of netting and prefunding with more money', 'higher counterparty risk', 'longer duration', 'less transparency'], 0, 'Each trade has to be covered individually.'],
      ['In an automated market maker the slippage grows with:', ['size of the order relative to the pool', 'number of participants', 'time of day', 'interest rate'], 0, 'x · y = k moves the price against the seller.'],
      ['Which new concentration may tokenisation bring?', ['Dominance of a few ledger operators through network effects', 'More independent registers', 'Lower speed', 'More brokers'], 0, 'Everyone wants to be where the others are.'],
      ['Algorithmic stablecoins differ because:', ['they have no independent reserve but rely on confidence in a second token', 'they are guaranteed by states', 'they hold only bills', 'they cannot fall'], 0, 'Terra lost practically its entire value in May 2022.'],
      ['Under the Basel standard unbacked crypto assets at banks:', ['carry a risk weight of up to 1,250% and are limited in amount', 'need no capital', 'are prohibited', 'count as liquidity reserve'], 0, 'This corresponds to about full coverage with capital.'],
    ],
    sum: {
      formulas: [['market maker', T`$xy=k,\ p=y/x$`, ''], ['money received', T`$y-\frac{xy}{x+q}$`, ''], ['leverage', T`$\frac{1-(1-h)^{n+1}}{h}\to\frac1h$`, ''], ['run loss', T`$\frac{h}{1-h}(w-c)$`, '']],
      mistakes: [['Stable = safe.', 'Reserve decides.'], ['Blockchain removes risk.', 'Only settlement friction.'], ['Settlement at once is free.', 'Prefunding.'], ['Decentralised.', 'Often concentrated.']],
      terms: [['wallet', 'software holding the keys'], ['mining', 'confirmation of entries against reward'], ['permissioned', 'only authorised participants'], ['MiCA', 'EU rules for crypto markets'], ['slippage', 'worse price through own size']],
      goals: [['Unbacked crypto', '<a href="#dg-unb">Part 1</a>, T1, P1'], ['Stablecoins', '<a href="#dg-sta">Part 2</a>, T5, P3, P4'], ['Tokenisation', '<a href="#dg-tok">Part 3</a>, T3, T4, P2'], ['Regulation', '<a href="#dg-reg">Part 4</a>, T2, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2ci/debt">Public Debt, Monetary and Fiscal Policy</a>. Next: <a href="#/frm2ci/resilience">Digital Resilience and Financial Stability</a>.',
    },
    defs: { x: ['Tokens in the pool', ''], y: ['Money in the pool', ''], k: ['Constant product', ''], p: ['Price of a token', ''], q: ['Number of tokens sold', ''], h: ['Haircut or discount on sale', ''], n: ['Number of rounds', ''], w: ['Share redeemed', ''], c: ['Liquid share of the reserve', ''] },
    symbols: [['x', 'x'], ['y', 'y'], ['k', 'k'], ['p', 'p'], ['q', 'q'], ['h', 'h'], ['n', 'n'], ['w', 'w'], ['c', 'c']],
    terms: [['netting', 'Offsetting mutual claims.'], ['rehypothecation', 'Using received collateral again as collateral.'], ['risk weight', 'Percentage of an exposure for which capital is needed.']],
  });
})();
