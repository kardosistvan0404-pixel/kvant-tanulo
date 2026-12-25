/* English version of js/topics/pkk-t12.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv, rng, normal, deal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const N = normCdf, phi = normPdf;
  const ft = v => Math.round(v).toLocaleString('en-US').replace(/ /g, ' ');

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const ring = (cx, cy, r, k, i, rx) => [cx + (rx || r) * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / k), cy + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / k)];
  const bilNodes = {}, bilEdges = [];
  for (let i = 0; i < 5; i++) { const [x, y] = ring(200, 150, 112, 5, i); bilNodes['b' + i] = party(x, y, (i + 1) + '. bank', '', 'bank', 74); }
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) bilEdges.push({ from: 'b' + i, to: 'b' + j, color: 'c1', both: true, width: 1.6 });
  for (let i = 0; i < 5; i++) { const [x, y] = ring(690, 150, 118, 5, i, 165); bilNodes['c' + i] = party(x, y, (i + 1) + '. bank', '', 'bank', 74); bilEdges.push({ from: 'c' + i, to: 'X', color: 'c3', both: true, width: 1.8 }); }
  bilNodes.X = party(690, 150, 'CCP', 'central party', 'ccp', 96);

  const DEALS = {
    bil: { w: 900, h: 300, aria: 'Bilateral and central clearing', nodes: bilNodes, edges: bilEdges,
      notes: [{ x: 200, y: 292, text: 'Bilateral: 10 relationships, 10 netting sets' }, { x: 690, y: 292, text: 'Central: 5 relationships, 1 set per member' }],
      caption: 'Hull\'s Figure 6.1 with five participants. Bilaterally everyone contracts with everyone: every pair is a separate exposure, a separate ISDA agreement and a separate collateral agreement. In central clearing the CCP is everyone\'s counterparty: all the deals of a bank (cleared through the same CCP) form a single netting set, and counterparty risk is concentrated on the CCP.' },
    nov: { w: 900, h: 330, aria: 'Novation: the CCP steps into the deal',
      nodes: { A: party(150, 70, 'Company A', 'pays fixed', 'me', 170), B: party(750, 70, 'Company B', 'pays floating', 'mkt', 170),
        A2: party(150, 255, 'Company A', 'member (or through a member)', 'me', 200), X: party(450, 255, 'CCP', 'counterparty of both sides', 'ccp', 170), B2: party(750, 255, 'Company B', 'member (or through a member)', 'mkt', 200) },
      edges: [{ from: 'A', to: 'B', label: '5% fixed, 100 million', color: 'c1', lane: -1 }, { from: 'B', to: 'A', label: 'floating rate', color: 'c3', lane: -1 },
        { from: 'A2', to: 'X', label: '5% fixed', color: 'c1', lane: -1 }, { from: 'X', to: 'A2', label: 'floating', color: 'c3', lane: -1 },
        { from: 'X', to: 'B2', label: '5% fixed', color: 'c1', lane: -1 }, { from: 'B2', to: 'X', label: 'floating', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 22, text: 'The OTC deal originally concluded' }, { x: 450, y: 172, text: 'After central clearing: two new, mutually offsetting deals' }],
      caption: 'Hull\'s Figure 6.2: A and B enter into a five-year interest rate swap of 100 million dollars (A pays 5% fixed and receives floating). The CCP accepts the deal submitted to it, and two deals come into existence in its place (novation): A with the CCP, and B with the CCP. From then on A and B are not exposed to each other\'s default; both post initial and variation margin to the CCP.' },
    csa: { w: 900, h: 330, aria: 'A bilateral deal with an ISDA agreement and a CSA',
      nodes: { D: party(170, 110, 'Dealer bank', 'interest rate swap: receives fixed', 'bank', 190), P: party(730, 110, 'Partner', 'financial institution', 'mkt', 190), K: party(450, 270, 'Custodian', 'third party, segregated', 'ccp', 210) },
      edges: [{ from: 'P', to: 'D', label: 'fixed interest', color: 'c1', lane: -1 }, { from: 'D', to: 'P', label: 'floating rate', color: 'c3', lane: -1 },
        { from: 'P', to: 'D', label: 'variation margin (VM), if V > 0 for the dealer', color: 'c4', dash: '6 4', lane: 3.4 },
        { from: 'D', to: 'K', label: 'initial margin (IM)', color: 'c5', side: -1 }, { from: 'P', to: 'K', label: 'initial margin (IM)', color: 'c5', side: 1 }],
      notes: [{ x: 450, y: 22, text: 'ISDA Master Agreement + Credit Support Annex (CSA)' }],
      caption: 'Bilateral clearing under the post-crisis rules (between financial counterparties). The ISDA Master Agreement lays down netting and the events of default, the CSA the collateral. Variation margin moves directly between the parties (to the one for whom the deal currently has a positive value), while both parties place their initial margin with a third party, so that the two payments do not cancel each other.' },
    fwd: { type: 'cf', n: 4, w: 760, rowH: 120, left: 190, right: 50, rows: [
      { name: 'Bank (buyer)', sub: 'buys 1 million ounces of gold', flows: [{ t: 4, v: -40, text: '−1500 $/ounce', color: 'c2', dx: -16 }, { t: 4, v: 46, text: 'gold (value: F(T))', color: 'c3', dx: 16 }] },
      { name: 'Mine (seller)', sub: 'the counterparty, can default', flows: [{ t: 1, v: -24, text: 'default? q₁ = 2%', color: 'c2' }, { t: 3, v: -30, text: 'default? q₂ = 3%', color: 'c2' }, { t: 4, v: 40, text: '+1500', color: 'c1', dx: 16 }, { t: 4, v: -46, text: 'gold', color: 'c4', dx: -16 }] }],
      ticks: ['today', '0.5 years', '1 year', '1.5 years', '2 years'],
      caption: 'Hull\'s Example 18.3: the bank buys gold from a mine in two years at 1500 dollars per ounce (1 million ounces). Today\'s forward price is 1600, so today the deal is worth 90.48 dollars per ounce to the bank. The mine can default in the middle of a year (with a chance of 2% in the first year and 3% in the second); the bank then loses the positive value, with a recovery of 30%.' },
    xva: { w: 900, h: 300, aria: 'FVA and MVA: a hedged pair of deals with different collateral',
      nodes: { Cp: party(120, 120, 'Corporate client', 'no collateral', 'mkt', 170), A: party(420, 120, 'A bank', 'dealer', 'bank', 140), X: party(640, 120, 'CCP', '', 'ccp', 100), B: party(820, 120, 'B bank', '', 'bank', 120) },
      edges: [{ from: 'A', to: 'Cp', label: '2.9% fixed', color: 'c1', lane: -1 }, { from: 'Cp', to: 'A', label: 'floating', color: 'c3', lane: -1 },
        { from: 'X', to: 'A', label: '3.0% fixed', color: 'c1', lane: -1 }, { from: 'A', to: 'X', label: 'floating', color: 'c3', lane: -1 },
        { from: 'B', to: 'X', label: '3.0%', color: 'c1', lane: -1 }, { from: 'X', to: 'B', label: 'float.', color: 'c3', lane: -1 }],
      notes: [{ x: 270, y: 215, text: 'counterparty risk: CVA; no margin' }, { x: 530, y: 215, text: 'IM → MVA, VM → FVA' }, { x: 530, y: 236, text: 'the client does not compensate the VM' }],
      caption: 'Hull\'s Figure 18.2. Bank A pays 2.9% to the company and receives 3.0% from B, apparently with a certain profit of 0.1%. The deal with B, however, goes through the CCP: initial margin has to be funded (MVA), and nothing on the client\'s side mirrors the payments and receipts of variation margin (FVA). To this come the default risk of the company (CVA) and the capital required by the pair of deals (KVA).' },
    repo: { w: 900, h: 220, aria: 'Repo: cash against securities as collateral',
      nodes: { Bk: party(200, 110, 'Bank', 'lends cash (reverse repo)', 'bank', 200), P: party(700, 110, 'Partner', 'borrows cash', 'mkt', 180) },
      edges: [{ from: 'Bk', to: 'P', label: 'today: 100 cash (E)', color: 'c1', lane: -1 }, { from: 'P', to: 'Bk', label: 'today: government bond, market value 105 (C)', color: 'c4', lane: -1 }],
      notes: [{ x: 450, y: 205, text: 'at maturity: the counterparty repays the cash with interest, the bank returns the security' }],
      caption: 'A securities financing transaction (repo). The exposure of the bank is the cash lent, the collateral is the security received. Counterparty risk appears if the counterparty defaults and meanwhile the value of the collateral falls below the exposure: haircuts deal with this (they adjust the exposure upwards and the collateral downwards).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 12</p>
  <h1>Counterparty risk: central and bilateral clearing, CVA and DVA</h1>
  <p class="hero-lead">The value of an interest rate swap or a forward fluctuates for years, and either party can default before the contract ends. Counterparty risk is the danger of this. This topic shows how large the exposure on a derivative is, how netting and collateral reduce it, what a central counterparty (CCP) does, how the counterparty's default (CVA) and our own default (DVA) are priced, and how the regulator calculates the capital (SA-CCR).</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{E} = \max(V - C,\ 0), \qquad \htmlClass{c-prem}{\text{CVA}} = (1 - R)\sum_{i = 1}^{n} q_i\,v_i, \qquad f = f_{nd} - \text{CVA} + \text{DVA}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>exposure: the positive value not covered by collateral</span><span><i class="c-prem-bg"></i>the expected cost of the counterparty's default</span></div>
  </div>
  <ol class="story">
    <li><a href="#t12-kitettseg"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 10, 60 6, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 56 H112" stroke="currentColor" stroke-width="1.5" opacity=".5"/></svg><b>1. Exposure</b><span>EE and PFE</span></a></li>
    <li><a href="#t12-ccp"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><g stroke="currentColor" stroke-width="2" opacity=".6"><path d="M60 32 L18 10 M60 32 L102 10 M60 32 L18 54 M60 32 L102 54"/></g></svg><b>2. CCP</b><span>central clearing</span></a></li>
    <li><a href="#t12-cva"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="14" y="40" width="14" height="16"/><rect x="36" y="30" width="14" height="26"/><rect x="58" y="22" width="14" height="34"/><rect x="80" y="28" width="14" height="28"/></g></svg><b>3. CVA, DVA</b><span>the price of default</span></a></li>
    <li><a href="#t12-saccr"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="10" width="80" height="44" rx="6" stroke="currentColor" stroke-width="2" fill="none"/><text x="60" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="var(--hero-accent)">1.4 ×</text></svg><b>4. SA-CCR</b><span>capital requirement</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t12-hatter">Theory</a><a href="#t12-kitettseg">Exposure</a><a href="#t12-elszamolas">Bilateral vs. CCP</a><a href="#t12-nettositas">Netting</a><a href="#t12-ccp">How a CCP works</a> <a href="#t12-bilateralis">Collateral, CSA</a><a href="#t12-cva">CVA</a><a href="#t12-dva">DVA</a><a href="#t12-wwr">Wrong-way risk</a><a href="#t12-xva">Further xVAs</a> <a href="#t12-saccr">Regulatory capital</a><a href="#t12-eszkozok">Reducing risk</a><a href="#t12-folyamat">Process</a><a href="#t12-hibak">Mistakes</a><a href="#t12-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t12-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Counterparty risk</b><i>counterparty credit risk, CCR</i><p>The Basel definition (lecture): the risk that in a bilateral financial transaction one party defaults before the final settlement and does not make the payments required by the contract. It is a type of credit risk, but the size and direction of the exposure depend on market factors, so it stands at the intersection of market and credit risk.</p></div>
  <div><b>Market value (MtM) and exposure</b><i>mark-to-market value, exposure</i><p>The market value of the deal ($V$) is the amount for which it could be replaced today with another participant. If the counterparty defaults, we lose a positive value (this is what replacing the deal costs), whereas a negative value we still have to pay to the bankruptcy estate. The exposure is therefore $\max(V, 0)$.</p></div>
  <div><b>OTC and exchange-traded market</b><i>over-the-counter vs exchange</i><p>On an exchange standardised deals are traded, and the clearing house is a party to every deal. In the OTC (over-the-counter) market the parties deal directly, on individual terms; the deals are larger and the products tailor-made, but before the crisis typically without collateral.</p></div>
  <div><b>Netting</b><i>one claim instead of many</i><p>Under the ISDA agreement all the deals between the two parties count as a single deal at default and in calculating collateral. The defaulting party thus cannot choose to refuse payment on the deals unfavourable to it and collect on the favourable ones. The exposure is the positive part of the sum: $\max(\sum V_k, 0)$.</p></div>
  <div><b>ISDA agreement and CSA</b><i>ISDA Master Agreement, Credit Support Annex</i><p>The standard contract of the International Swaps and Derivatives Association for all future deals between the two parties: netting, events of default, close-out. In its annex (CSA) they agree on the collateral: who gives it, when, how much, in what assets and with what haircut.</p></div>
  <div><b>Variation margin</b><i>VM</i><p>Collateral covering the change in market value. If the value of the deal rises by $X$ for one party, the other posts collateral of $X$. In total, then, the party for whom the deal has a negative value posts collateral, exactly as much as it is worth to the other.</p></div>
  <div><b>Initial margin</b><i>IM</i><p>Collateral above the variation margin for the time when the defaulting counterparty no longer pays margin but its deals have not yet been closed out. It is set at a high percentile (for example 99%, 10 days); it is the mirror image of VaR, because it is an extreme percentile of the distribution of the gain.</p></div>
  <div><b>Haircut, threshold, minimum transfer</b><i>haircut, threshold, MTA</i><p>The haircut is a reduction in the value of non-cash collateral (with a haircut of 10% a government bond worth 100 covers 90). The threshold is the exposure below which no collateral has to be posted. For a change below the minimum transfer amount (MTA) no margin is called.</p></div>
  <div><b>Margin period of risk</b><i>cure period, MPOR</i><p>The time between the counterparty's last margin payment and the closing out of the deals (typically 10 days). During this time the value of the deal can move away from the existing collateral: this is the source of the exposure that remains despite the collateral.</p></div>
  <div><b>Central counterparty</b><i>CCP</i><p>A clearing house that steps between the parties: two new deals replace the original one (novation), and both parties have a contract with the CCP. The CCP asks its members for initial margin, daily variation margin and a default fund contribution.</p></div>
  <div><b>CVA and DVA</b><i>credit / debit value adjustment</i><p>CVA is the present value of the expected loss from the counterparty's default: the deal is worth this much less to us than with a default-free counterparty. DVA is its mirror image: the expected cost of our own default to the counterparty, which is an (accounting) gain for us.</p></div>
  <div><b>Hazard rate</b><i>default intensity</i><p>The conditional probability of default in a very short period (if there has been no default until then), per unit of time: $\lambda$. With a constant $\lambda$ the probability of survival until $t$ is $e^{-\lambda t}$. It can be approximated from the credit spread: $\lambda \approx s/(1 - R)$ (Topic 9).</p></div>
  <div><b>EE, PFE, EPE</b><i>expected / potential future exposure</i><p>The expected exposure (EE) at a future date is the average of the simulated exposures. The potential future exposure (PFE, peak exposure) is a high percentile of them (for example 97.5%): it answers the question “how bad can it get”. EPE is the average of EE over time.</p></div>
  <div><b>Wrong-way risk</b><i>dependence of default and exposure</i><p>If the counterparty's probability of default rises exactly when our exposure also rises (positive dependence), this is wrong-way risk. If it defaults when the exposure is small, this is right-way risk. The basic formula of CVA assumes independence.</p></div>
</div>

<h3>A little history</h3>
<p>Before the crisis the OTC derivatives market was largely unregulated: the parties could freely decide whether to post collateral, and they cleared directly with each other. On 15 September 2008 Lehman Brothers filed for bankruptcy. According to the data of the lecture, with total assets of 639 billion dollars this is still the largest bankruptcy in the USA; the bank had about 930 thousand derivative positions, 6120 ISDA agreements, and the notional of its deals was 35 trillion dollars (5% of the world market). On the same day AIG was downgraded below AA: because of the downgrade triggers in its contracts it suddenly had to post collateral, which it could not do, and only a government rescue package saved it from default.</p>
<p>In the crisis the larger part of the banks' counterparty risk losses came not from actual defaults but from the market revaluation of CVA (from the rise in the counterparties' spreads); according to the estimate of the Basel Committee, roughly two thirds. The Pittsburgh summit of the G20 (2009) therefore prescribed three rules: standardised OTC deals have to be cleared through CCPs, they have to be traded on electronic platforms, and every OTC deal has to be reported to a trade repository. In the EU this was implemented by EMIR (648/2012/EU), in the USA by the Dodd–Frank Act. For deals not cleared centrally, two-way initial and variation margin gradually became compulsory between 2016 and 2022, and CVA risk was included in bank capital. According to Hull, before the crisis about 25% of OTC deals were cleared centrally, today about 75%.</p>
<div class="deal" data-deal="bil"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The exposure is random</strong><p>With a loan the bank knows how much it has lent. With an interest rate swap the exposure depends on how interest rates move: it is zero today, and in a year it can be a large positive number, or the value can be negative (then there is no exposure).</p></div>
  <div class="tile t2"><strong>Netting and collateral</strong><p>The two most important tools. Netting sets the deals with positive and negative values against each other, collateral covers the remaining net exposure; the only risk left is the change in value during the time until close-out.</p></div>
  <div class="tile t3"><strong>The price of default is CVA</strong><p>The bank prices the expected cost of the counterparty's default (CVA) into the deal, records it in its books, and also hedges it. Its own default costs the counterparty money (DVA): the two sides are combined in the value of the derivative.</p></div>
</div>

<details class="derive"><summary>Derivation: the CVA formula, default probabilities from the spread, and why the exposure of a forward is an option</summary>
<p><b>1. CVA as an expected loss.</b> Divide the period $[0, T]$ into $n$ intervals ($t_0 = 0 &lt; t_1 &lt; \dots &lt; t_n = T$), and suppose that default can occur only in the middle of the intervals. If the counterparty defaults in the $i$-th interval, the loss is $(1 - R)$ times the net exposure, $\max(V - C, 0)$. Its expected value over the possible scenarios, in present value terms, if default and exposure are independent, is:</p>
$$\text{CVA} = \sum_{i=1}^{n} \underbrace{q_i}_{P(\text{default in interval } i\text{})}\cdot(1 - R)\cdot\underbrace{v_i}_{\text{present value of the expected exposure}}$$
<p>Independence is what splits the expected value into a product. If they are not independent, the expected exposure conditional on default is needed instead of $v_i$: this is wrong-way risk.</p>
<p><b>2. $q_i$ from the credit spread.</b> Since CVA is a valuation (part of the price of the derivative), a risk-neutral probability of default is needed, which we obtain from the counterparty's spread (Topic 9). If $s_i$ is the spread for maturity $t_i$, then the average hazard rate is $\lambda_i = s_i/(1 - R)$, the probability of survival until $t_i$ is $e^{-\lambda_i t_i}$, and</p>
$$q_i = e^{-\lambda_{i-1}t_{i-1}} - e^{-\lambda_i t_i} = \exp\Big(-\frac{s_{i-1}t_{i-1}}{1 - R}\Big) - \exp\Big(-\frac{s_i t_i}{1 - R}\Big)$$
<p><b>3. The exposure of a forward is an option.</b> The value at time $t$ of a forward bought at price $K$ and maturing at $T$ is $(F_t - K)e^{-r(T - t)}$. The exposure is the positive part of this, $e^{-r(T-t)}\max(F_t - K, 0)$: this is the payoff of a call option on the forward price expiring at $t$. By the Black model (lognormal $F_t$, volatility $\sigma$) its present value is</p>
$$v_i = e^{-rT}\big[F_0 N(d_{1,i}) - K N(d_{2,i})\big], \qquad d_{1,i} = \frac{\ln(F_0/K) + \sigma^2 t_i/2}{\sigma\sqrt{t_i}}, \quad d_{2,i} = d_{1,i} - \sigma\sqrt{t_i}$$
<p><b>4. A deal with an always positive value (bought option).</b> If there is no intermediate payment, the present value of the expected value is today's value at every time, $v_i = f_0$, so $\text{CVA} = (1 - R)f_0\sum q_i$, and $f^* = f_0\big[1 - (1 - R)\sum q_i\big]$. The same is true for the counterparty's zero-coupon bond of the same ranking: $B_0^* = B_0\big[1 - (1 - R)\sum q_i\big]$. The ratio of the two is $f^*/f_0 = B_0^*/B_0 = e^{-(y^* - y)T}$, that is,</p>
$$f^* = f_0\,e^{-(y^* - y)T}$$
<p>A bought option has to be discounted with an interest rate increased by the counterparty's yield spread (Hull's Example 18.2).</p>
<p><b>5. The spread sensitivity of CVA.</b> If the spread curve shifts in parallel by $\Delta s$ and the $v_i$ do not change, then to first order</p>
$$\Delta\text{CVA} \approx \sum_{i=1}^{n}\Big[t_i\,e^{-s_i t_i/(1 - R)} - t_{i-1}\,e^{-s_{i-1}t_{i-1}/(1 - R)}\Big]v_i\,\Delta s$$
<p>The regulator also prescribes this formula (together with the second-order term) for calculating the capital for CVA risk.</p>
</details>

<h3>The assumptions of the calculation of counterparty risk, and why they are needed</h3>
<div class="assume">
<p><b>1. The exposure and the counterparty's default are independent.</b> Only then can CVA be written as the sum of the products of the probability of default and the expected exposure, and only then can the exposure be calculated once, with the same market simulation for every counterparty. If the counterparty weakens exactly when it owes us money (for example it sold us CDS protection), the true CVA is larger; the alpha multiplier or a model containing the dependence handles this.</p>
<p><b>2. The default probabilities are risk-neutral, we calculate them from spreads.</b> CVA is part of the price of the derivative, and pricing takes place in a risk-neutral world; this is what the market asks today for the counterparty's credit risk. PFE, however, is scenario analysis (“how bad can it get?”), which in principle needs a real-world simulation; at a short horizon the difference is small.</p>
<p><b>3. The recovery is constant, and the derivative ranks equally with unsecured creditors.</b> This allows the same $R$ to be used in the hazard rate obtained from the spread and in the loss, and this makes the comparison with the bond true ($f^*/f_0 = B_0^*/B_0$). If the derivative is senior or collateralised, $R$ is larger.</p>
<p><b>4. Default can occur only in the middle of the intervals.</b> This is a discretisation of continuous time: the finer the division, the more accurate it is. The error is small, because the exposure changes slowly.</p>
<p><b>5. Netting is legally enforceable.</b> The net exposure can be used only if the bankruptcy court also recognises netting (this is why a legal opinion, a netting opinion, is requested for every country). The close-out rule of the ISDA agreement takes precedence over bankruptcy proceedings, but this can differ from country to country.</p>
<p><b>6. The collateral can be turned into money immediately and at full value, and the close-out takes place at the end of the margin period of risk at the mid-market price.</b> In reality the value of the collateral can change too (the haircut covers this), and replacement involves a bid–ask spread (under ISDA the non-defaulting party can charge this). We take the margin period of risk as fixed (for example 10 days).</p>
</div>
</section>

<section class="sec" id="t12-kitettseg">
<h2><span class="num">1</span>The exposure of derivatives</h2>
<p>Hull distinguishes three cases. (1) The deal is always a liability for the bank (for example a sold option): the counterparty's default causes no loss, because the bank still pays the negative value to the bankruptcy estate. (2) The deal is always an asset (a bought option): the bank is always exposed, as an unsecured creditor. (3) The deal can be either an asset or a liability (forward, interest rate swap): there is an exposure if the value is positive at default. According to Hull, banks calculate the exposure at mid-market prices and ignore the bid–ask spread; so for one deal $E = \max(V, 0)$, and for a netted portfolio $V$ is the net value.</p>
<p>The future evolution of the exposure is estimated with Monte Carlo simulation: the market factors (interest rates, exchange rates, commodity prices) are simulated on many thousands of paths, all the deals with the counterparty are revalued on every path and at every date, and the exposures are averaged (EE), or a high percentile of them is taken (PFE). The chart below shows this for four typical deals with simplified models.</p>
<div class="viz" id="viz-exp"></div>
<p>The lesson of Hull's Figure 18.1: the expected exposure of an interest rate swap is “humped”, because two effects compete: as time passes interest rates can get further and further from the contractual fixed rate (the exposure grows), but there are fewer and fewer payments left (it falls). In a currency swap the principal is also exchanged at the end, so the exposure grows continuously until maturity. The exposure of a dealer in a currency swap is therefore considerably larger than in an interest rate swap, while the counterparty's probability of default is the same in both deals.</p>
</section>

<section class="sec" id="t12-elszamolas">
<h2><span class="num">2</span>Bilateral and central clearing</h2>
<p>The comparison in the lecture between the traditional OTC and the exchange-traded market:</p>
<table class="t"><tr><th></th><th>OTC market (traditionally)</th><th>Exchange, CCP</th></tr>
<tr><td>Clearing</td><td>bilateral</td><td>central</td></tr>
<tr><td>Netting</td><td>not always</td><td>yes, in a single set towards the CCP</td></tr>
<tr><td>Settlement of the result</td><td>when the deal matures</td><td>daily (variation margin)</td></tr>
<tr><td>Fate of the deal</td><td>held to maturity</td><td>often closed out before maturity</td></tr>
<tr><td>Margin requirement</td><td>none (rare before the crisis)</td><td>yes: initial and variation margin, default fund</td></tr>
<tr><td>Counterparty risk</td><td>yes, towards the counterparty</td><td>practically none, concentrated on the CCP</td></tr></table>
<p>According to Hull, the rules today are as follows. <b>Standardised</b> OTC deals (plain interest rate swaps, credit index CDSs) between two financial institutions have to be cleared through a CCP. <b>Non-standard</b> deals are cleared bilaterally, but between two financial institutions (or with a systemically important non-financial company) both parties have to post initial and variation margin. With non-financial companies, dealers can largely trade in the same way as before the crisis: for these the classical, uncollateralised counterparty risk remains, and CVA matters most there.</p>
<div class="deal" data-deal="nov"></div>
<p><b>The three largest CCPs</b> according to Hull are LCH SwapClear (London), CME ClearPort (Chicago) and ICE Clear Credit. In Hungary, KELER KSZF (KELER Central Counterparty) plays this role for the deals of the Budapest Stock Exchange and several energy markets. Under EMIR, CCPs have to be authorised and supervised, their risk management models have to be validated independently, and they have to carry out regular backtests and stress tests.</p>
</section>

<section class="sec" id="t12-nettositas">
<h2><span class="num">3</span>Netting: does central clearing help or hurt?</h2>
<p>The essence of netting in a two-party example: if a bank has three deals with a counterparty, with values of +10, −5 and +3, the exposure without netting is $10 + 3 = 13$ (at default the −5 has to be paid, and the positive values are lost), with netting $\max(10 - 5 + 3, 0) = 8$. In central clearing the deals with all counterparties go into a single set within one CCP, which allows even more netting. Duffie and Zhu (2011) showed, however, that if only the standardised deals go to the CCP and the non-standard ones remain bilateral, the two types of deals can no longer be netted against each other, and the exposure can even grow (the lecture also highlights this). Hull's Figure 6.3 shows this with three participants.</p>
<div class="viz" id="viz-net"></div>
<p>Netting also reduces the initial margin: the joint margin of two imperfectly correlated deals is smaller than the two separately. This is why the Basel Committee's original proposal, in which the initial margin was a percentage of the notional (and which did not recognise netting), was unpopular, and ISDA's SIMM model spread instead for deals not cleared centrally.</p>
</section>

<section class="sec" id="t12-ccp">
<h2><span class="num">4</span>How a central counterparty works and manages risk</h2>
<p>The CCP collects three kinds of resources from its members (and through the members from their clients). <b>Initial margin</b>, which according to Hull is set to cover the market move over five days with a probability of about 99% (under EMIR, for OTC derivatives a confidence level of 99.5% and a liquidation period of at least 5 days). <b>Variation margin</b>, daily (sometimes within the day as well): if the value of the deal falls by 100 thousand dollars for A, A pays this amount to the CCP, and the CCP pays the same to B. Finally a <b>default fund contribution</b>, from which the losses caused by the default of other members are covered. If a member does not pay its margin, it is in default: the CCP closes out (or auctions off) its positions. The resulting loss is covered in an order fixed in advance, the <b>default waterfall</b>.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Hull sorrendje</span>$$\text{IM}_{\text{defaulter}} \to \text{DF}_{\text{defaulter}} \to \text{DF}_{\text{others}} \to \text{CCP capital}$$<p>First the initial margin and the default fund contribution of the defaulting member, then those of the other members, finally the CCP's own capital.</p></div>
  <div class="fcard"><span class="flabel">EMIR: “skin in the game”</span>$$\text{DF}_{\text{defaulter}} \to \text{CCP own resources} \to \text{DF}_{\text{others}}$$<p>Under EMIR the CCP has to use its dedicated own resources (at least 25% of its minimum capital) <i>before</i> the contributions of the non-defaulting members, so that it has an interest in good risk management.</p></div>
  <div class="fcard"><span class="flabel">If everything runs out</span>$$\text{additional calls, recovery}$$<p>The members can be obliged to make limited additional payments (Hull's footnote), and the CCP follows a recovery plan and ultimately a resolution plan (Regulation EU 2021/23).</p></div>
</div>
<div class="viz" id="viz-wf"></div>
<p><b>The new “too big to fail”?</b> According to critics, the regulation has replaced banks that are too big with CCPs that are too big: the failure of a large CCP (for example SwapClear) would be a disaster. The argument of Hull and the lecture: CCPs are much simpler institutions than banks, so they are much simpler to regulate; it is enough to check how they choose their members, how they value the deals, and how they set the margins and the default fund. It is important that the CCP does not expand beyond its core activity.</p>
</section>

<section class="sec" id="t12-bilateralis">
<h2><span class="num">5</span>Risk management in bilateral clearing: collateral, threshold, margin period of risk</h2>
<p>In bilateral clearing the parties sign an ISDA Master Agreement, whose main part governs the events of default and the close-out. The <b>events of default</b> are bankruptcy, failure to pay and failure to post collateral. The non-defaulting party can then close out all the deals within a short time (this rule takes precedence over bankruptcy law) and can take possession of the collateral it holds immediately, without a court order. The close-out amount is the mid-market value, adjusted by half the bid–ask spread in its own favour. Hull's example: if the mid-market value of a deal is 20 million to the non-defaulting party, with a bid of 18 and an ask of 22, then 22 million is used (this is what replacing it costs); if the value is −20 million, then −18.</p>
<div class="deal" data-deal="csa"></div>
<p>The collateral reduces the exposure by the amount $C$. Hull's formula 18.4: $E = \max(V - C, 0)$, where $C$ is the collateral placed with us by the counterparty (if $C &lt; 0$, we have placed $-C$ with the counterparty). If we have posted too much collateral (more than we owe), that is an exposure too, because we do not get it back at default. Because of the margin period of risk (cure period), the collateral at default reflects the value 10 days earlier. Hull's Example 18.1 for a two-way agreement with a zero threshold:</p>
<table class="t"><tr><th>Eset</th><th>$V$ at default</th><th>$V$ 10 days earlier</th><th>Collateral</th><th>Exposure</th></tr>
<tr><td>1.</td><td>50</td><td>45</td><td>the counterparty posted 45</td><td>5</td></tr>
<tr><td>2.</td><td>50</td><td>55</td><td>the counterparty posted 55</td><td>0</td></tr>
<tr><td>3.</td><td>−50</td><td>−45</td><td>we posted 45</td><td>0</td></tr>
<tr><td>4.</td><td>−50</td><td>−55</td><td>we posted 55 and do not get back the excess</td><td>5</td></tr></table>
<div class="viz" id="viz-coll"></div>
<p><b>Downgrade trigger.</b> The CSA can stipulate that if the rating of one party falls below a certain level, the other can ask for more collateral or close out the deals. According to Hull this does not protect against a big jump (for example from AA straight to default), and it works only if the company uses few such clauses: at AIG the many simultaneous calls for collateral themselves caused the inability to pay (but Enron, Xerox and Ambac had similar trouble).</p>
<p><b>Rehypothecation.</b> If it is allowed, the bank can pass the collateral received on to a third party for its own obligation. According to Hull, in 2007 the roughly 4 trillion dollars of collateral at US banks was created from only 1 trillion of original collateral; after the failure of Lehman many clients (mainly hedge funds in Europe) did not get back their collateral placed with Lehman. Today the reuse of initial margin is tied to strict conditions.</p>
</section>

<section class="sec" id="t12-cva">
<h2><span class="num">6</span>CVA: the price of the counterparty's default</h2>
<p>The dealer calculates a CVA for every counterparty with which it has bilaterally cleared deals (lecture: the amount by which the counterparty's default risk reduces the value of the derivative). CVA reduces the value of the derivatives in the balance sheet, and an increase in CVA in a period reduces profit. The calculation goes as follows, according to the table of the lecture:</p>
<table class="t"><tr><th>Time</th><th>$0$</th><th>$t_1$</th><th>$t_2$</th><th>$t_3$</th><th>…</th><th>$t_n = T$</th></tr>
<tr><td>Probability of default (from the spread)</td><td></td><td>$q_1$</td><td>$q_2$</td><td>$q_3$</td><td>…</td><td>$q_n$</td></tr>
<tr><td>Present value of the expected net exposure (from simulation)</td><td></td><td>$v_1$</td><td>$v_2$</td><td>$v_3$</td><td>…</td><td>$v_n$</td></tr></table>
$$\text{CVA} = (1 - R)\sum_{i=1}^{n} q_i\,v_i$$
<div class="deal" data-deal="fwd"></div>
<div class="viz" id="viz-cva"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bought option (Hull 18.2)</span>$$f^* = 3\,e^{-0.015\cdot 2} = 2.91$$<p>A two-year uncollateralised option, default-free value 3 dollars, the yield spread of the writer's two-year zero-coupon bond is 1.5%. The value of the option with default risk is 2.91 dollars.</p></div>
  <div class="fcard"><span class="flabel">The effect of a new deal (incremental CVA)</span>$$\Delta\text{CVA} = (1 - R)\sum_{i=1}^{n} q_i\,\Delta v_i$$<p>The paths of the earlier simulation are stored, and only the new deal is revalued on them. Hull's example: on path 545 at 2.5 years the present value of the portfolio is 2.3 million, that of the new gold deal −4.2 million; together −1.9, so the exposure on this path falls to 0.</p></div>
  <div class="fcard"><span class="flabel">CVA risk</span>$$\text{CVA} = f(\text{market factors},\ \text{spreads})$$<p>CVA is itself a complex derivative (it depends on the net value of all the deals). It changes if the market factors move ($v_i$) and if the counterparty's spread moves ($q_i$). Banks hedge it (for example the spread with CDSs) and calculate Greeks for it; adjoint differentiation is a fast method for this.</p></div>
</div>
<p>The business consequence of incremental CVA (Hull): if a company already has a five-year deal with a dealer to buy a foreign currency and asks for another, three-year currency deal, the dealer can offer a better price if in the new deal the company <i>sells</i> the currency (the new deal nets the old one and reduces CVA), and a worse one if it <i>buys</i>. In an uncollateralised, bilateral world a company often gets the best price from the dealer with whom it already has deals.</p>
</section>

<section class="sec" id="t12-dva">
<h2><span class="num">7</span>DVA: the value of our own default</h2>
<p>DVA is the mirror image of CVA: the counterparty's expected loss from <i>our</i> default. Since a derivative is a zero-sum game, what is a cost to the counterparty is a gain to us: at default we avoid the payments that we would owe. The same formula calculates it, but $q_i$ is our own probability of default, $v_i$ is the counterparty's exposure to us (the negative value of the deal for us, reduced by our collateral), and $R$ is the counterparty's recovery in our default. Accounting standards recognise both:</p>
$$f = f_{nd} - \text{CVA} + \text{DVA}$$
<p>where $f_{nd}$ (no default) is the value of the deals if neither party can default. According to the lecture, the exposure on a bought option is always positive (there is only CVA), while on a sold option the value is always negative (there is only DVA). For an interest rate swap both appear, because the value can move in either direction.</p>
<div class="viz" id="viz-cd"></div>
<p><b>The DVA paradox.</b> If the dealer's own spread rises (its creditworthiness deteriorates), DVA rises, and so do the book value of its derivatives and its profit. According to Hull, in the third quarter of 2011 several banks reported profits of billions from this. Regulators do not accept this: gains and losses from DVA are filtered out of Common Equity Tier 1.</p>
</section>

<section class="sec" id="t12-wwr">
<h2><span class="num">8</span>Wrong-way and right-way risk</h2>
<p>The basic formula of CVA assumes that $q_i$ and $v_i$ are independent. With <b>wrong-way risk</b> they depend on each other positively: the counterparty is more likely to default when our exposure is large. The example of the lecture and Hull: if the counterparty sells credit protection (a CDS) to the bank, and the spread of the reference entity rises, the value of the protection to the bank rises; since spreads are correlated, the counterparty's spread (probability of default) has probably risen too. The risk is similarly wrong-way if the counterparty speculates (enters into many similar deals with several dealers): if the market moves against it, its debt and its probability of default rise at the same time. <b>Right-way risk</b>: if the counterparty buys credit protection from the bank, or hedges an existing exposure with the bank (when the deal moves against it, the hedged asset gains, so the chance of default is smaller). The exception is when the counterparty gets into liquidity trouble: Hull mentions the case of Ashanti Goldfields, which could not meet its collateral calls.</p>
<div class="viz" id="viz-wwr"></div>
<p><b>How it is handled.</b> The simplest way is the alpha multiplier: the $v_i$ (and so the CVA) obtained from the independent model are multiplied by $\alpha$. The regulator prescribes $\alpha = 1.4$, or at least 1.2 for an own model; according to Hull and the lecture, the banks' estimates are between 1.07 and 1.10. The multiplier of 1.4 in the exposure formula of SA-CCR ($\text{EAD} = 1.4\cdot(\text{RC} + \text{PFE})$) comes from the same idea. A more refined solution is the model of Hull and White (2012), in which the hazard rate depends on market variables.</p>
</section>

<section class="sec" id="t12-xva">
<h2><span class="num">9</span>Further valuation adjustments: FVA, MVA, KVA</h2>
<div class="deal" data-deal="xva"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">FVA: funding</span>$$\text{FVA} \gtrless 0$$<p>If the deal cleared through the CCP makes a loss (variation margin has to be paid) but we receive no margin on the profitable deal with the client, the payment has to be funded; if the funding cost is larger than the interest received on the margin, a cost arises (positive FVA). In the opposite situation the margin received is a source of funding (negative FVA).</p></div>
  <div class="fcard"><span class="flabel">MVA: initial margin</span>$$\text{MVA} = \text{PV}\big[(\text{funding cost} - \text{IM interest})\cdot\text{IM}\big]$$<p>The initial margin placed with the CCP (or bilaterally with a third party) has to be funded, and the interest received on it is typically smaller than the bank's funding cost.</p></div>
  <div class="fcard"><span class="flabel">KVA: capital</span>$$\text{KVA} = \text{PV}\big[\text{cost of capital}\cdot\text{additional capital}\big]$$<p>The cost of the additional capital requirement caused by the derivative. Banks regard the cost of equity as a cost; according to economists, more capital makes the bank less risky, which also reduces the required return on equity and debt.</p></div>
</div>
<p>According to the lecture, each of them (like CVA and DVA) needs a time-consuming Monte Carlo simulation: the expected future variation and initial margin requirement (FVA, MVA) and the expected future capital requirement (KVA) have to be estimated. Hull's remark: FVA can also be calculated deal by deal, and since variation margin can be either a source or a use of funds, FVA can have either sign.</p>
</section>

<section class="sec" id="t12-saccr">
<h2><span class="num">10</span>Counterparty risk in bank regulation: SA-CCR and CVA capital</h2>
<p>The bank holds capital for counterparty risk: the exposure value (EAD) multiplied by the counterparty's risk weight gives the risk-weighted assets. The lecture separates two types of deals. For <b>securities financing transactions</b> (repo, securities lending, margin lending), credit risk mitigation (CRM) methods and haircuts are used:</p>
<div class="deal" data-deal="repo"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Adjusted exposure</span>$$E^* = E(1 + H_e) - C(1 - H_c - H_{fx})\cdot mm$$<p>$H_e$, $H_c$, $H_{fx}$: the haircuts for the exposure, the collateral and the currency mismatch; $mm$: an adjustment for the maturity mismatch. If margining or revaluation is not daily, the haircut has to be increased.</p></div>
  <div class="fcard"><span class="flabel">Capital requirement</span>$$\text{equity} = E^*\cdot\text{risk weight}\cdot 8\%$$<p>For example $E = 100$, $H_e = 0$, $C = 105$ in government bonds with $H_c = 4\%$: $E^* = 100 - 105\cdot 0.96 = -0.8 \to 0$, there is no capital requirement. With a currency mismatch haircut of 2%, $E^* = 100 - 105\cdot 0.94 = 1.3$.</p></div>
  <div class="fcard"><span class="flabel">Standard or own</span>$$H = \text{supervisory or own estimate}$$<p>The choice is between standard supervisory haircuts, own-estimate haircuts and a VaR method.</p></div>
</div>
<p>For <b>OTC derivatives</b> the CRR (the capital requirements regulation of the EU) allows several methods; CRR2 (from June 2021) introduced SA-CCR (standardised approach for counterparty credit risk) and replaced the old methods with simplified versions:</p>
<table class="t"><tr><th>Method</th><th>Exposure</th><th>What does it recognise?</th><th>Who can choose it?</th></tr>
<tr><td>Original exposure (CRR2)</td><td>$1.4\cdot(\text{RC} + \text{PFE})$, $\text{RC} = \max(\text{CMV}, 0)$, PFE = notional × supervisory factor</td><td>netting in RC but not in PFE; no collateral or margin</td><td>small institution (derivative positions below 5% of assets and 100 million euros)</td></tr>
<tr><td>Simplified SA-CCR</td><td>$1.4\cdot(\text{RC} + \text{PFE})$, simpler add-on calculation</td><td>netting yes, collateral and margin no</td><td>medium-sized institution (below 10% and 300 million euros)</td></tr>
<tr><td>SA-CCR</td><td>$1.4\cdot(\text{RC} + \text{PFE})$</td><td>netting, collateral and margin in RC; PFE nets fully within a hedging set; a negative value reduces PFE</td><td>anyone; compulsory for large banks</td></tr>
<tr><td>Mark-to-market (CRR, old)</td><td>$\text{RC} + \text{PFE}$, positive value per deal + notional × factor</td><td>limited netting</td><td>before CRR2</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Replacement cost</span>$$\text{RC} = \max\big(\text{CMV} - \text{VM} - \text{NICA};\ \text{TH} + \text{MTA} - \text{NICA};\ 0\big)$$<p>CMV: the market value of the netting set; VM: variation margin received; NICA: the net independent collateral amount (for example initial margin); TH, MTA: threshold and minimum transfer amount.</p></div>
  <div class="fcard"><span class="flabel">Potential future exposure</span>$$\text{PFE} = m\cdot\text{AddOn}^{\text{agg}}$$<p>$m$ multiplier: 1 for a positive replacement cost, below 1 for a negative one (at least 0.05). The add-on per asset class and hedging set: for FX $\text{AddOn}^{FX}_j = \text{SF}^{FX}\cdot|\text{EffNot}_j|$, $\text{SF}^{FX} = 4\%$.</p></div>
  <div class="fcard"><span class="flabel">Risk position</span>$$\text{RP} = \delta\cdot\text{AdjNot}\cdot\text{MF}, \quad \text{MF} = \sqrt{\min\big(\max(M, \tfrac{10}{252}), 1\big)}$$<p>$\delta$: supervisory delta (±1 for forwards, the Black–Scholes delta for options with a supervisory FX volatility of 15%); AdjNot: the notional converted into forints; MF: maturity factor for an unmargined set, where $M$ is the residual maturity in years.</p></div>
</div>
<div class="viz" id="viz-saccr"></div>
<p>The comparison of the lecture for the same portfolio (in forints):</p>
<table class="t"><tr><th>Method</th><th>RC</th><th>PFE</th><th>Exposure value</th><th>RWE</th></tr>
<tr><td>CRR mark-to-market</td><td>19,786,768</td><td>5,182,988</td><td>24,969,755</td><td>23,019,120</td></tr>
<tr><td>Original exposure</td><td>18,321,704</td><td>21,468,286</td><td>55,705,985</td><td>47,901,325</td></tr>
<tr><td>Simplified SA-CCR</td><td>18,321,703</td><td>13,930,102</td><td>45,152,527</td><td>44,227,150</td></tr>
<tr><td>SA-CCR</td><td>17,025,904</td><td>4,545,722</td><td>30,200,274</td><td>28,435,835</td></tr></table>
<p>The statement of the lecture that “SA-CCR almost always gives the lowest capital requirement” is true for the methods that can be chosen under CRR2: here 30.2 million is much less than 45.2 and 55.7 million. The old mark-to-market method gives a smaller exposure in this example, because it has no multiplier of 1.4. The advantage of SA-CCR is the greater, the more counterparties the bank has netting and margin agreements with, because only this method fully recognises collateral and opposite positions within the set.</p>
<p><b>CVA capital.</b> Since Basel III, banks have to hold capital for the market fluctuation of CVA as well (for changes in the counterparties' spreads), because in the crisis this caused the larger part of the counterparty risk losses. The regulator prescribes the $\Delta\text{CVA}$ formula above (with the second-order term) for including spread risk; in the EU, CRR3 applies the new basic and standardised CVA approaches (BA-CVA, SA-CVA) from 2025.</p>
</section>

<section class="sec" id="t12-eszkozok">
<h2><span class="num">11</span>The tools of risk reduction</h2>
<table class="t"><tr><th>Tool</th><th>What does it do?</th><th>Its limitation</th></tr>
<tr><td>Netting (ISDA)</td><td>treats the deals as one deal at default and for margin</td><td>it has to be legally enforceable; only within one counterparty (set)</td></tr>
<tr><td>Variation margin</td><td>covers the change in value daily</td><td>not the move during the margin period of risk; threshold, MTA</td></tr>
<tr><td>Initial margin (with a third party)</td><td>covers the move until close-out at a high percentile</td><td>expensive (MVA), ties up liquidity</td></tr>
<tr><td>Haircut</td><td>covers a fall in the value of non-cash collateral</td><td>in an extreme market the value of the collateral can fall more</td></tr>
<tr><td>Downgrade trigger, right to close out</td><td>asks a deteriorating counterparty for more collateral, or exits</td><td>does not protect against a sudden default; many triggers are self-fulfilling (AIG)</td></tr>
<tr><td>Central clearing (CCP)</td><td>shifts counterparty risk to the CCP, multilateral netting</td><td>concentrated risk; no netting with non-standard deals</td></tr>
<tr><td>Pricing and hedging CVA</td><td>prices in the expected loss, hedges the spread risk with CDSs</td><td>model risk, wrong-way risk</td></tr>
<tr><td>Limits, diversification</td><td>PFE limit per counterparty, avoiding concentration</td><td>market stress affects everyone at the same time</td></tr>
<tr><td>Portfolio compression</td><td>eliminates mutually offsetting deals among several parties, smaller gross notional</td><td>only for standardised deals of the same type</td></tr></table>
<p>The summary of the lecture: in bilateral clearing the main elements are netting, collateral and the calculation of CVA, in central clearing margin and daily settlement. The OTC and the exchange-traded market increasingly resemble each other in trading, clearing and risk management. According to the data of the lecture, out of the 667 trillion dollars of notional of OTC derivatives the market value is about 18 trillion and the exposure after netting about 3 trillion dollars: the notional therefore greatly overestimates true counterparty risk.</p>
</section>

<section class="sec" id="t12-folyamat">
<h2><span class="num">12</span>How does a bank conclude and manage an OTC derivative?</h2>
<h3>Bilateral deal (for example an interest rate swap with a corporate client)</h3>
<ol class="steps">
  <li><span class="who">Client, legal department of the bank</span><b>Master agreement.</b> After client identification (KYC) the parties sign an ISDA Master Agreement and a CSA: netting, events of default, collateral (if any), threshold, MTA, eligible assets, haircuts, downgrade trigger.</li>
  <li><span class="who">Credit risk management</span><b>Counterparty limit.</b> The counterparty's internal rating and PFE limit; the effect of the new deal on the limit (netted with existing deals).</li>
  <li><span class="who">Trader, xVA desk</span><b>Pricing.</b> The incremental CVA (and FVA, KVA) is added to the default-free price: it is charged to the client in the spread, and the CVA desk takes over the risk and hedges it.</li>
  <li><span class="who">Back office</span><b>Confirmation and reporting.</b> The deal is confirmed, and under EMIR it is reported to a trade repository.</li>
  <li><span class="who">Risk management, collateral management</span><b>Daily life.</b> Daily revaluation, margin calls under the CSA, settling disputes, daily update of CVA and of the exposure limits.</li>
  <li><span class="who">Legal department, risk management</span><b>Event of default.</b> If the counterparty does not pay, the bank terminates and closes out all the deals, nets them, takes possession of the collateral, claims the remainder in the bankruptcy proceedings, and replaces the hedges with a new counterparty.</li>
</ol>
<h3>Centrally cleared deal (a standardised interest rate swap between two banks)</h3>
<ol class="steps">
  <li><span class="who">Traders</span><b>Trading on a platform.</b> The standardised deal is concluded on an electronic platform (MTF/OTF in the EU, SEF in the USA).</li>
  <li><span class="who">Platform, clearing member</span><b>Submission to the CCP.</b> The deal goes to the CCP automatically; if one of the parties is not a member, it clears through a clearing member (client clearing).</li>
  <li><span class="who">CCP</span><b>Novation.</b> The CCP accepts the deal (for a fee), and two deals come into existence: both parties contract with the CCP.</li>
  <li><span class="who">Members</span><b>Margins.</b> Initial margin for the risk of the portfolio, daily variation margin for the change in value, and a default fund contribution.</li>
  <li><span class="who">CCP</span><b>Default management.</b> If a member does not pay, the CCP closes out or auctions off its positions and covers the loss according to the default waterfall.</li>
</ol>
</section>

<section class="sec" id="t12-hibak">
<h2><span class="num">13</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The exposure is the market value of the deal.</b><p class="ok">✓ It is its positive part, $\max(V, 0)$ (with collateral $\max(V - C, 0)$). There is no exposure when the value is negative: even at default we have to pay what we owe.</p></div>
  <div class="bad"><b>✗ CVA needs the real-world default probabilities of the rating tables.</b><p class="ok">✓ CVA is a valuation, so the risk-neutral probability of default obtained from spreads is needed ($\lambda = s/(1 - R)$). PFE is scenario analysis, where the real world would be correct.</p></div>
  <div class="bad"><b>✗ Variation margin eliminates counterparty risk.</b><p class="ok">✓ The move during the margin period of risk (about 10 days), the threshold, the MTA and the cost of replacement remain: this is why initial margin is needed.</p></div>
  <div class="bad"><b>✗ Central clearing always reduces the exposure.</b><p class="ok">✓ If only the standardised deals go to the CCP, netting with the non-standard ones can be lost, and the exposure can grow (Hull, Figure 6.3). Moreover, the risk is concentrated on the CCP.</p></div>
  <div class="bad"><b>✗ CVA has to be calculated on a sold option.</b><p class="ok">✓ A sold option is always a liability: the counterparty's default causes no loss, there is only DVA. On a bought option there is only CVA.</p></div>
  <div class="bad"><b>✗ A DVA gain is a sign of good performance.</b><p class="ok">✓ It is caused precisely by deteriorating creditworthiness (a rising own spread); this is why the regulator filters it out of capital.</p></div>
  <div class="bad"><b>✗ The parties transfer two-way initial margin to each other.</b><p class="ok">✓ The two would then cancel each other; it has to be placed with a third party, segregated.</p></div>
</div>
</section>

<section class="sec" id="t12-quiz">
<h2><span class="num">14</span>Practice questions</h2>
<div class="quiz">
<details><summary>Hull 18.3: the bank buys gold in two years at 1500, the forward price is 1600, σ = 20%, r = 5%, R = 30%, q₁ = 2%, q₂ = 3% (default in the middle of the year). What are the CVA and the value of the deal?</summary>
<div class="ans">$v_1 = e^{-0.1}[1600 N(0.5271) - 1500 N(0.3856)] = 132.38$, $v_2 = e^{-0.1}[1600N(0.3860) - 1500N(0.1410)] = 186.65$. $\text{CVA} = 0.7\cdot(0.02\cdot 132.38 + 0.03\cdot 186.65) = 5.77$. The default-free value is $100e^{-0.1} = 90.48$, so the value is $90.48 - 5.77 = 84.71$ dollars per ounce.</div></details>
<details><summary>The default-free value of a two-year uncollateralised option is 3 dollars; the yield spread of the writer's two-year bond is 1.5%. What is the option worth?</summary>
<div class="ans">$3e^{-0.015\cdot 2} = 2.91$ dollars (Hull 18.2). A bought option is always an asset, so it has to be discounted with the counterparty's spread.</div></details>
<details><summary>A two-way CSA with zero threshold, margin period of risk of 10 days. The value of the deal is −50 at default, −55 ten days earlier. What is the exposure?</summary>
<div class="ans">5. We posted collateral of 55 (according to the value 10 days earlier) but owe only 50; we do not get back the excess at default (Hull 18.1, case 4).</div></details>
<details><summary>We have three deals with a counterparty: +10, −5 and +3 million. What is the exposure with and without netting?</summary>
<div class="ans">Without it $10 + 3 = 13$ million, with netting $\max(8, 0) = 8$ million.</div></details>
<details><summary>SA-CCR: RC = HUF 17.03 million, AddOn = HUF 4.55 million, the replacement cost is positive. What is the exposure value?</summary>
<div class="ans">For a positive RC the multiplier is 1, so $\text{PFE} = 4.55$ million and HUF $\text{EAD} = 1.4\cdot(17.03 + 4.55) = 30.2$ million (the Budapest Bank example of the lecture).</div></details>
<details><summary>In what order is the loss from the default of a CCP member covered?</summary>
<div class="ans">The initial margin of the defaulting member, its default fund contribution, (EMIR: the dedicated own resources of the CCP), the default fund contributions of the other members, the remaining capital of the CCP, and finally additional calls and recovery tools.</div></details>
<details><summary>Why is the maximum of the expected exposure of an interest rate swap at one third of its term?</summary>
<div class="ans">In a simple model $\text{EE}(t) \propto \sigma\sqrt{t}\,(T - t)$: the deviation of the interest rate grows with $\sqrt{t}$, the number of remaining payments falls with $(T - t)$. The derivative is $(T - t)/(2\sqrt{t}) - \sqrt{t} = 0$, hence $t = T/3$.</div></details>
<details><summary>At close-out the mid-market value of the deal is 20 million to the non-defaulting party, the bid is 18, the ask 22. What is the close-out amount? And if it is −20 million?</summary>
<div class="ans">22 million, because this is what replacing the deal costs; with −20 million it is −18 million. The non-defaulting party adjusts by half the bid–ask spread in its own favour.</div></details>
<details><summary>Why is it wrong-way risk if we buy CDS protection on a bank from a financial company closely connected to that bank?</summary>
<div class="ans">Because if the spread of the reference bank rises (the value of the protection to us rises), the spread of the financial company that sold it probably rises too: our exposure and the counterparty's probability of default rise together.</div></details>
<details><summary>What is the DVA paradox?</summary>
<div class="ans">If the bank's creditworthiness deteriorates, its spread and so its DVA rise, which causes an accounting profit (several billion dollars in the third quarter of 2011). Regulators filter this out of capital.</div></details>
</div>
</section>
`;

  // ---------- 1. Kitettségprofil ----------
  function vizExp(root) {
    const f = frame(root, 'Exposure profile: how much can we lose if the counterparty defaults later?', 'Faint lines: the simulated market value (V) of the deal on 25 paths. Blue: expected exposure, EE = average(max(V, 0)); red: 97.5% peak exposure (PFE). 1500 simulated paths, notional 100 million.');
    let mode = 0;
    const NAMES = ['Interest rate swap (IRS)', 'Currency swap (CCS)', 'Long forward', 'Bought option'];
    modeButtons(f, NAMES, i => { mode = i; upd(); }, 0);
    const sT = slider(f.ctr, { label: 'Maturity T (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatility of the risk factor σ', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const T = sT.value, s = sS.value, M = 1500, nt = 50, dt = T / nt, g = rng(77), NV = 100, S0 = 0.04, sn = s * S0;
      const tt = Array.from({ length: nt + 1 }, (_, k) => k * dt), cols = tt.map(() => new Float64Array(M)), show = [];
      const val = (W, t) => {
        if (mode === 0) return NV * sn * W * (T - t);
        if (mode === 1) return NV * (Math.exp(s * W - s * s * t / 2) - 1) * (1 + S0 * (T - t));
        const Fr = Math.exp(s * W - s * s * t / 2);
        if (mode === 2) return NV * (Fr - 1);
        const tau = T - t; if (tau < 1e-9) return NV * Math.max(Fr - 1, 0);
        const d1 = (Math.log(Fr) + s * s * tau / 2) / (s * Math.sqrt(tau)); return NV * (Fr * N(d1) - N(d1 - s * Math.sqrt(tau)));
      };
      for (let p = 0; p < M; p++) {
        let W = 0; const path = [[0, val(0, 0)]]; cols[0][p] = Math.max(val(0, 0), 0);
        for (let k = 1; k <= nt; k++) { W += Math.sqrt(dt) * normal(g); const v = val(W, tt[k]); cols[k][p] = v; if (p < 25) path.push([tt[k], v]); }
        if (p < 25) show.push(path);
      }
      const EE = [], PFE = [], NEE = [];
      cols.forEach((c, k) => { let sp = 0, sn2 = 0; const pos = new Float64Array(M); for (let p = 0; p < M; p++) { pos[p] = Math.max(c[p], 0); sp += pos[p]; sn2 += Math.max(-c[p], 0); }
        pos.sort(); EE.push([tt[k], sp / M]); NEE.push([tt[k], sn2 / M]); PFE.push([tt[k], pos[Math.floor(0.975 * M)]]); });
      const mx = EE.reduce((a, b) => (b[1] > a[1] ? b : a)), mp = PFE.reduce((a, b) => (b[1] > a[1] ? b : a)), epe = EE.slice(1).reduce((a, b) => a + b[1], 0) / nt;
      const lo = Math.min(...show.flat().map(p => p[1]), 0), hi = Math.max(...show.flat().map(p => p[1]), mp[1]);
      draw(f.plot, {
        width: 760, height: 340, autoFit: false, x: { domain: [0, T], label: 'Time (years)', format: v => n1(v) }, y: { domain: [lo - 0.05 * (hi - lo), hi + 0.08 * (hi - lo)], label: 'Value, exposure (million)', format: n1 },
        legend: [{ label: 'Simulated value (V)', color: MUTED }, { label: 'Expected exposure (EE)', color: C1 }, { label: 'PFE (97.5%)', color: C2 }],
        series: show.map(p => ({ type: 'line', data: p, color: 'color-mix(in srgb, var(--text-secondary) 45%, transparent)', width: 1, hover: false }))
          .concat([{ type: 'hline', value: 0, color: MUTED, width: 1 }, { type: 'area', data: EE, color: C1, opacity: 0.18, base: 0 }, { type: 'line', data: EE, color: C1, width: 2.6, name: 'EE' }, { type: 'line', data: PFE, color: C2, width: 2.2, dash: '6 4', name: 'PFE' },
            { type: 'points', data: [mx], color: C1, r: 5 }]),
        tooltip: (p, sr) => `<b>${sr.name}</b><br>t = ${n2(p[0])} years: ${n2(p[1])} million`,
      });
      f.out.innerHTML = `<span>Maximum of EE: <b>${n2(mx[1])}</b> (t = ${n2(mx[0])} years)</span><span>Maximum of PFE: <b>${n2(mp[1])}</b></span><span>EPE (average of EE over time): <b>${n2(epe)}</b></span>`;
      const k3 = Math.round(nt / 3), t3 = tt[k3];
      const mdl = [String.raw`V_t = 100\cdot\sigma_n W_t\cdot(T - t), \quad \sigma_n = \sigma\cdot 4\% = ${F(sn * 100, 2)}\%`, String.raw`V_t = 100\cdot(X_t/X_0 - 1)\cdot(1 + 4\%\cdot(T - t)), \quad X_t \text{ lognormal}`,
        String.raw`V_t = 100\cdot(F_t/F_0 - 1), \quad K = F_0,\ r = 0`, String.raw`V_t = 100\cdot\big[\tfrac{F_t}{F_0}N(d_1) - N(d_2)\big] \ge 0, \quad \text{ATM call option}`][mode];
      const why = [
        `For the interest rate swap the “hump” can be seen in the chart too: in a simple model \\(\\text{EE}(t) = 100\\,\\sigma_n\\sqrt{t}\\,(T - t)\\,\\varphi(0)\\), whose maximum is at \\(t = T/3\\). Here at \\(t = ${F(t3, 2)}\\) the formula gives \\(${F(100 * sn * Math.sqrt(t3) * (T - t3) * 0.3989, 2)}\\), the simulation \\(${F(EE[k3][1], 2)}\\).`,
        'For the currency swap the exposure grows until maturity because of the exchange of principal at the end (roughly with \\(\\sqrt{t}\\)), and disappears only at maturity: this is why the dealer\'s risk is larger than for an interest rate swap.',
        `For the forward, EE is the value of an ATM option on the forward price expiring at \\(t\\): \\(100[N(\\sigma\\sqrt{t}/2) - N(-\\sigma\\sqrt{t}/2)]\\), at maturity \\(${F(100 * (N(s * Math.sqrt(T) / 2) - N(-s * Math.sqrt(T) / 2)), 2)}\\) (simulation: \\(${F(EE[nt][1], 2)}\\)).`,
        `For the bought option the exposure is always the value of the option (never negative), and EE (with r = 0) is today's option premium throughout: \\(${F(EE[0][1], 2)}\\). Here there is only CVA from the counterparty's default, no DVA.`][mode];
      explain(f.calc, null, [
        [`<b>The value of the deal</b> (${NAMES[mode]}) from the simulated risk factor, where \\(W_t\\) is a standard Wiener process:`, mdl],
        ['<b>Exposure</b> per path and date; EE is the average of these over the 1500 paths:', String.raw`E_t = \max(V_t, 0), \qquad \text{EE}(t) = \frac{1}{1500}\sum_{p} E_t^{(p)} \;\Rightarrow\; \max_t \text{EE}(t) = ${F(mx[1], 2)} \text{ (}t = ${F(mx[0], 2)}\text{)}`],
        ['<b>PFE</b>: the 97.5% percentile of the exposures, that is, the 38th largest value out of 1500 paths:', String.raw`\text{PFE}_{\max} = ${F(mp[1], 2)}, \qquad \text{EPE} = \frac{1}{T}\int_0^T \text{EE}(t)\,dt \approx ${F(epe, 2)}`],
        [`<b>Why does it have this shape?</b> ${why}`, null],
        [`The average of the negative value (when we owe) on the same paths is \\(${F(NEE[EE.indexOf(mx)][1], 2)}\\) at the peak of EE: this is the counterparty's exposure to us, and DVA is calculated from it (section 7).`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Nettósítás (Hull 6.3) ----------
  function vizNet(root) {
    const f = frame(root, 'Netting with three participants and a CCP (Hull, Figure 6.3)', 'Dashed: standardised deals (can be cleared centrally); solid: non-standard deals (remain bilateral). The arrow points from the debtor to the creditor, the number is the value of the deal to the creditor.');
    let mode = 1;
    modeButtons(f, ['Without netting', 'Bilateral netting', 'Standardised deals through a CCP'], i => { mode = i; upd(); }, 1);
    const sk = slider(f.ctr, { label: 'Multiplier of the value of the standardised deals k', min: 0, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const TR = [{ a: 'A', b: 'B', ns: -100, st: 50 }, { a: 'A', b: 'C', ns: -90, st: 70 }, { a: 'B', b: 'C', ns: 20, st: 30 }], P = ['A', 'B', 'C'];
    const host = document.createElement('div'); host.className = 'deal'; f.plot.before(host);
    function expo(m, k) {
      const e = { A: 0, B: 0, C: 0 }, ccp = { A: 0, B: 0, C: 0 };
      TR.forEach(t => {
        const st = k * t.st;
        if (m === 0) { [t.ns, st].forEach(v => { if (v > 0) e[t.a] += v; else e[t.b] += -v; }); }
        else if (m === 1) { const v = t.ns + st; if (v > 0) e[t.a] += v; else e[t.b] += -v; }
        else { if (t.ns > 0) e[t.a] += t.ns; else e[t.b] += -t.ns; ccp[t.a] += st; ccp[t.b] -= st; }
      });
      const inc = {}; P.forEach(p => { inc[p] = e[p] + (m === 2 ? Math.max(ccp[p], 0) : 0); });
      return { e, inc, ccp };
    }
    function upd() {
      const k = sk.value, r = expo(mode, k), nodes = { A: party(150, 60, 'A', '', 'bank', 90), B: party(750, 60, 'B', '', 'bank', 90), C: party(450, 300, 'C', '', 'bank', 90) }, edges = [];
      const ed = (t, v, typ, lane) => { if (Math.abs(v) < 1e-9) return; const [cr, db] = v > 0 ? [t.a, t.b] : [t.b, t.a]; if (db === t.b) lane = -lane;
        edges.push({ from: db, to: cr, label: (typ === 'ns' ? 'non-std. ' : typ === 'st' ? 'std. ' : 'net ') + n0(Math.abs(v)), color: typ === 'ns' ? 'c2' : typ === 'st' ? 'c1' : 'c3', dash: typ === 'st' ? '6 4' : '', lane }); };
      if (mode === 0) TR.forEach(t => { ed(t, t.ns, 'ns', -1.5); ed(t, k * t.st, 'st', 1.5); });
      else if (mode === 1) TR.forEach(t => ed(t, t.ns + k * t.st, 'net', 0));
      else {
        nodes.X = party(450, 170, 'CCP', '', 'ccp', 90);
        TR.forEach(t => ed(t, t.ns, 'ns', 0));
        P.forEach(p => { const v = r.ccp[p]; if (Math.abs(v) < 1e-9) return; edges.push(v > 0 ? { from: 'X', to: p, label: 'std. net ' + n0(v), color: 'c1', dash: '6 4', at: 0.55 } : { from: p, to: 'X', label: 'std. net ' + n0(-v), color: 'c1', dash: '6 4', at: 0.45 }); });
      }
      deal(host, { w: 900, h: 350, aria: 'Netting example', nodes, edges, _id: 9120 });
      const all = [0, 1, 2].map(m => expo(m, k)), avg = o => (o.A + o.B + o.C) / 3, mxv = Math.max(...all.flatMap(o => P.map(p => o.inc[p])), 1);
      f.plot.innerHTML = '';
      f.out.innerHTML = `<div class="dbars pos" style="width:100%">${P.map(p => pbar(p + ' exposure', r.inc[p], mxv, n0(r.inc[p]))).join('')}
        ${pbar('Average', avg(r.inc), mxv, n1(avg(r.inc)), true)}${mode === 2 ? pbar('Average without the CCP', avg(r.e), mxv, n1(avg(r.e)), false, 'mut') : ''}</div>`;
      const steps = [];
      if (mode === 0) steps.push(['<b>Without netting</b> we look at every deal separately: the creditor\'s exposure is the sum of all deals with a positive value.', String.raw`A: ${F(50 * k, 0)} + ${F(70 * k, 0)} = ${F(r.inc.A, 0)}, \quad B: 100 + 20 + ${F(30 * k, 0)} = ${F(r.inc.B, 0)}, \quad C: 90 = ${F(r.inc.C, 0)}`]);
      if (mode === 1) steps.push(['<b>Bilateral netting</b>: for each pair we add up the values of the two deals, and only the positive net counts.', String.raw`A\text{–}B: -100 + ${F(50 * k, 0)} = ${F(-100 + 50 * k, 0)}, \quad A\text{–}C: -90 + ${F(70 * k, 0)} = ${F(-90 + 70 * k, 0)}, \quad B\text{–}C: 20 + ${F(30 * k, 0)} = ${F(20 + 30 * k, 0)} \;\text{(}B\text{ is owed)}`]);
      if (mode === 2) steps.push(['<b>CCP</b>: the non-standard deals remain bilateral, and we net the standardised ones towards the CCP for each participant.', String.raw`\text{Towards the CCP: } A: ${F(50 * k, 0)} + ${F(70 * k, 0)} = ${F(r.ccp.A, 0)}, \quad B: -${F(50 * k, 0)} + ${F(30 * k, 0)} = ${F(r.ccp.B, 0)}, \quad C: -${F(70 * k, 0)} - ${F(30 * k, 0)} = ${F(r.ccp.C, 0)}`]);
      steps.push(['<b>Average exposure</b> in the three ways (Hull, k = 1: 120, 40 and 110, or 70 without the CCP):', String.raw`\text{without netting } ${F(avg(all[0].inc), 1)}, \quad \text{bilateral } ${F(avg(all[1].inc), 1)}, \quad \text{with CCP } ${F(avg(all[2].inc), 1)}\ (\text{without the CCP } ${F(avg(all[2].e), 1)})`]);
      steps.push([`<b>Lesson.</b> ${avg(all[2].inc) > avg(all[1].inc) ? 'Here central clearing <b>increases</b> the exposure: the standardised deals can no longer be netted with the non-standard ones, because they are in a different set.' : 'Here central clearing does not increase the exposure: the multilateral netting of the standardised deals brings more than the loss of bilateral netting costs.'} Try it: with k = 0 there is no standardised deal and the CCP changes nothing; at large k the multilateral netting of the CCP begins to dominate.`, null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. CCP veszteségfedezési lépcső ----------
  function vizWF(root) {
    const f = frame(root, 'The default waterfall of a CCP (EMIR order)', 'A member defaults; the CCP closes out its positions, and the loss from the close-out uses up the layers step by step. The bar shows the capacity of the layer, the filling the part used (million euros).');
    const sL = slider(f.ctr, { label: 'Loss from the close-out (million)', min: 0, max: 400, step: 5, value: 90, format: n0 }, upd);
    const sI = slider(f.ctr, { label: 'Initial margin of the defaulting member (million)', min: 10, max: 150, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const L = sL.value, layers = [['1. Initial margin of the defaulting member', sI.value, 'the defaulting member\'s'], ['2. Default fund contribution of the defaulting member', 20, 'the defaulting member\'s'], ['3. Dedicated own resources of the CCP', 10, 'the shareholders\' of the CCP'],
        ['4. Default fund contributions of the other members', 150, 'the surviving members\' (mutual)'], ['5. Further capital of the CCP', 40, 'the shareholders\' of the CCP'], ['6. Additional calls, recovery', 100, 'members, recovery plan']];
      let rest = L; const used = layers.map(l => { const u = Math.min(rest, l[1]); rest -= u; return u; });
      const mx = Math.max(...layers.map(l => l[1]));
      f.plot.innerHTML = `<div class="dbars pos" style="width:100%">${layers.map((l, i) => pbar(l[0], used[i], l[1], `${n0(used[i])} / ${n0(l[1])}`, false, i < 2 ? '' : i === 2 || i === 4 ? 'mut' : 'neg')).join('')}</div>`;
      const hit = used.map((u, i) => [u, i]).filter(x => x[0] > 0).map(x => x[1]), last = hit.length ? hit[hit.length - 1] : -1;
      f.out.innerHTML = `<span>Borne by the defaulting member: <b>${n0(used[0] + used[1])}</b></span><span>Borne by the CCP: <b>${n0(used[2] + used[4])}</b></span><span>Borne by the surviving members: <b>${n0(used[3] + used[5])}</b></span>${rest > 0 ? `<span>Uncovered: <b>${n0(rest)}</b> (resolution)</span>` : ''}`;
      explain(f.calc, null, [
        ['<b>First the resources of the defaulting member</b> are used up: its initial margin (sized for the 5-day, 99.5% move of its positions), then its default fund contribution.', String.raw`\min(${F(L, 0)};\ ${F(sI.value, 0)}) = ${F(used[0], 0)}, \qquad \min(${F(L - used[0], 0)};\ 20) = ${F(used[1], 0)}`],
        ['<b>The CCP\'s own resources</b> (skin in the game) come before the money of the surviving members under EMIR: so it hurts the CCP too if it sets the margins badly.', String.raw`${F(used[2], 0)} \,/\, 10`],
        ['<b>Mutuality</b>: after this the default fund of the surviving members bears the loss. This is why every member watches whom the CCP admits, and why the default fund has to be sized at least for the simultaneous default of the two largest members (Cover 2, EMIR).', String.raw`${F(used[3], 0)} \,/\, 150`],
        [`<b>Result</b>: of the loss of ${n0(L)} million, ${last < 0 ? 'nothing has to be covered.' : `the last layer affected is “${layers[last][0].slice(3)}”.`} If the loss stays within the resources of the defaulting member (here up to ${n0(sI.value + 20)} million), the others lose nothing: this is the aim of a well-sized initial margin.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Biztosíték és kockázati időszak ----------
  function vizColl(root) {
    const f = frame(root, 'Collateral, threshold and margin period of risk: how much exposure remains?', 'One simulated path: the value of the deal (V), the collateral received through daily margin calls (C), and the exposure remaining because of the margin period of risk if the counterparty defaulted on that day: E = max(V − C(10 days earlier), 0). The figures below the chart are averages over 400 paths.');
    const sTH = slider(f.ctr, { label: 'Threshold TH (million)', min: 0, max: 20, step: 1, value: 0, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'Margin period of risk (days)', min: 0, max: 20, step: 1, value: 10, format: n0 }, upd);
    const sM = slider(f.ctr, { label: 'Minimum transfer MTA (million)', min: 0, max: 5, step: 0.5, value: 0.5, format: n1 }, upd);
    function run(g, TH, c, MTA, keep) {
      const D = 250, sd = 20 / Math.sqrt(250); let V = 0, Cc = 0; const Vs = [0], Cs = [0];
      for (let d = 1; d <= D; d++) {
        V += sd * normal(g);
        const req = V > TH ? V - TH : V < -TH ? V + TH : 0;
        if (Math.abs(req - Cc) >= MTA) Cc = req;
        Vs.push(V); Cs.push(Cc);
      }
      let sE = 0, sU = 0; const pts = [];
      for (let d = 0; d <= D; d++) { const Cf = Cs[Math.max(0, d - c)], E = Math.max(Vs[d] - Cf, 0); sE += E; sU += Math.max(Vs[d], 0); if (keep) pts.push([d, Vs[d], Cf, E]); }
      return { mE: sE / (D + 1), mU: sU / (D + 1), pts };
    }
    function upd() {
      const TH = sTH.value, c = sC.value, MTA = sM.value;
      const one = run(rng(31), TH, c, MTA, true);
      const g = rng(97); let aE = 0, aU = 0; const R = 400; for (let i = 0; i < R; i++) { const r = run(g, TH, c, MTA, false); aE += r.mE; aU += r.mU; }
      aE /= R; aU /= R;
      const pts = one.pts, Vd = pts.map(p => [p[0], p[1]]), Cd = pts.map(p => [p[0], p[2]]), Ed = pts.map(p => [p[0], p[3]]);
      const im = pts.reduce((a, b) => (b[3] > a[3] ? b : a));
      draw(f.plot, {
        width: 760, height: 330, x: { domain: [0, 250], label: 'Trading day', format: n0, ticks: 6 }, y: { domain: [Math.min(...Vd.map(p => p[1]), ...Cd.map(p => p[1]), 0) - 2, Math.max(...Vd.map(p => p[1]), ...Cd.map(p => p[1]), 0) + 2], label: 'Million', format: n0 },
        legend: [{ label: 'The value of the deal (V)', color: C1 }, { label: 'Collateral on the day of default (C)', color: C3 }, { label: 'Exposure (E)', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1 }, { type: 'area', data: Ed, color: C2, opacity: 0.35, base: 0 }, { type: 'line', data: Vd, color: C1, width: 2, name: 'V' }, { type: 'line', data: Cd, color: C3, width: 1.8, dash: '5 3', name: 'C' },
          { type: 'line', data: Ed, color: C2, width: 1.4, name: 'E', hover: false }, { type: 'points', data: [[im[0], im[3]]], color: C2, r: 5 }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>day ${n0(p[0])}: ${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Average exposure without collateral: <b>${n2(aU)}</b></span><span>with collateral: <b>${n2(aE)}</b></span><span>reduction: <b>${p0(1 - aE / aU)}</b></span>`;
      explain(f.calc, null, [
        ['<b>Margin call</b>: every day the party for whom the deal has a positive value asks for collateral for the value above the threshold (two-way CSA); a transfer is made only if the change reaches the MTA.', String.raw`C^{\text{req}}_t = \begin{cases} V_t - \text{TH}, & V_t > \text{TH} \\ V_t + \text{TH}, & V_t < -\text{TH} \\ 0 & \text{otherwise} \end{cases}, \qquad \text{TH} = ${F(TH, 0)},\ \text{MTA} = ${F(MTA, 1)}`],
        [`<b>The day of the largest exposure</b> on this path is day ${im[0]}: the counterparty last posted collateral ${c} days earlier, and the value has moved since.`, String.raw`E = \max(V - C,\ 0) = \max(${F(im[1], 2)} - (${F(im[2], 2)}),\ 0) = ${F(im[3], 2)}`],
        ['<b>Without collateral</b> the exposure is simply the positive part of the value; the average over 400 paths and 250 days:', String.raw`\overline{\max(V, 0)} = ${F(aU, 2)} \quad\to\quad \overline{\max(V - C, 0)} = ${F(aE, 2)}`],
        [`<b>What does the remainder depend on?</b> With a zero threshold the remaining exposure is roughly the positive part of the move during the margin period of risk: its standard deviation is \\(20\\sqrt{${c}/250} = ${F(20 * Math.sqrt(c / 250), 2)}\\), its average about 0.4 times this. The threshold increases it by TH, the MTA by a small amount. Initial margin serves as a buffer sized exactly for this remainder (at a high percentile).`, null],
      ]);
    }
    upd();
  }

  // ---------- 6. CVA (Hull 18.3) ----------
  function vizCVA(root) {
    const f = frame(root, 'CVA for a forward purchase of gold (Hull\'s Example 18.3)', 'Left: the present value of the expected exposure as a function of time, with the Black formula; the points are the default times (midpoints of the intervals). Right: the contribution to CVA per interval, (1 − R)·qᵢ·vᵢ. Units: dollars per ounce.');
    let mode = 0;
    modeButtons(f, ['Hull: q₁ = 2%, q₂ = 3%', 'q from the credit spread'], i => { mode = i; upd(); }, 0);
    const sF = slider(f.ctr, { label: 'Today\'s forward price F₀', min: 1300, max: 1900, step: 10, value: 1600, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Recovery R', min: 0, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'Credit spread of the mine s (bp)', min: 25, max: 1000, step: 25, value: 175, format: n0 }, upd);
    const sN = slider(f.ctr, { label: 'Number of default times n', min: 2, max: 24, step: 1, value: 8, format: n0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function upd() {
      const F0 = sF.value, K = 1500, s = sV.value, R = sR.value, r = 0.05, T = 2;
      sS.el.style.opacity = sN.el.style.opacity = mode ? 1 : 0.4;
      const n = mode ? sN.value : 2, lam = sS.value / 10000 / (1 - R);
      const vt = t => { const d1 = (Math.log(F0 / K) + s * s * t / 2) / (s * Math.sqrt(t)), d2 = d1 - s * Math.sqrt(t); return { v: Math.exp(-r * T) * (F0 * N(d1) - K * N(d2)), d1, d2 }; };
      const rows = []; for (let i = 1; i <= n; i++) { const t0 = (i - 1) * T / n, t1 = i * T / n, tm = (t0 + t1) / 2, q = mode ? Math.exp(-lam * t0) - Math.exp(-lam * t1) : [0.02, 0.03][i - 1], o = vt(tm); rows.push({ t0, t1, tm, q, ...o, c: (1 - R) * q * o.v }); }
      const cva = rows.reduce((a, b) => a + b.c, 0), fnd = (F0 - K) * Math.exp(-r * T), curve = Array.from({ length: 81 }, (_, k) => { const t = 0.0001 + k * T / 80; return [t, vt(t).v]; });
      const [p1d, p2d] = f.plot.children, ymx = Math.max(...curve.map(c => c[1]), 1);
      draw(p1d, { width: 380, height: 300, autoFit: false, x: { domain: [0, 2], label: 'Time (years)', format: n1, ticks: 4 }, y: { domain: [0, ymx * 1.12], label: 'vᵢ: PV of the expected exposure', format: n0 },
        legend: [{ label: 'v(t)', color: C1 }, { label: 'default times', color: C3, point: true }],
        series: [{ type: 'area', data: curve, color: C1, opacity: 0.15, base: 0 }, { type: 'line', data: curve, color: C1, width: 2.4, name: 'v(t)' }, { type: 'points', data: rows.map(o => [o.tm, o.v]), color: C3, r: n > 12 ? 3.5 : 5, name: 'vᵢ' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>t = ${n2(p[0])}: ${n2(p[1])}` });
      const cm = Math.max(...rows.map(o => o.c), 1e-6), w = Math.max(3, Math.min(26, 220 / n));
      draw(p2d, { width: 380, height: 300, autoFit: false, x: { domain: [0, 2], label: 'Default time (years)', format: n1, ticks: 4 }, y: { domain: [0, cm * 1.18], label: '(1 − R)·qᵢ·vᵢ', format: n2 },
        series: rows.map(o => ({ type: 'segment', from: [o.tm, 0], to: [o.tm, o.c], color: C4, width: w })).concat([{ type: 'points', data: rows.map(o => [o.tm, o.c]), color: C4, r: 0.1, name: 'Contribution' }]),
        tooltip: p => `t = ${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>CVA: <b>${n2(cva)}</b></span><span>Default-free value: <b>${n2(fnd)}</b></span><span>Value with default risk: <b>${n2(fnd - cva)}</b></span><span>Total PD for 2 years: <b>${p2(rows.reduce((a, b) => a + b.q, 0))}</b></span>`;
      const o1 = rows[0], o2 = rows[rows.length - 1];
      explain(f.calc, null, [
        ['<b>Default probabilities.</b> ' + (mode ? 'The hazard rate from the spread, and the difference between the survival probabilities:' : 'In Hull\'s example they are given (2% in the first year, 3% in the second), and default can occur in the middle of the year.'),
          mode ? String.raw`\lambda = \frac{s}{1 - R} = \frac{${F(sS.value / 10000, 4)}}{${F(1 - R, 2)}} = ${F(lam, 4)}, \qquad q_1 = 1 - e^{-${F(lam, 4)}\cdot ${F(o1.t1, 3)}} = ${F(o1.q, 5)}` : String.raw`q_1 = 0.02 \;(t = 0.5), \qquad q_2 = 0.03 \;(t = 1.5)`],
        ['<b>The exposure at the first default time</b> with the Black formula (a call option on a forward price expiring then, discounted to maturity):', String.raw`d_{1} = \frac{\ln(${F0}/1500) + ${F(s, 2)}^2\cdot ${F(o1.tm, 3)}/2}{${F(s, 2)}\sqrt{${F(o1.tm, 3)}}} = ${F(o1.d1, 4)}, \quad d_2 = ${F(o1.d2, 4)}, \quad v_1 = e^{-0.05\cdot 2}\big[${F0}N(d_1) - 1500N(d_2)\big] = ${F(o1.v, 2)}`],
        ['<b>The last default time</b> in the same way (the exposure grows with time, because the forward price can get further and further away):', String.raw`t = ${F(o2.tm, 3)}: \quad d_1 = ${F(o2.d1, 4)}, \quad d_2 = ${F(o2.d2, 4)}, \quad v_${n} = ${F(o2.v, 2)}`],
        ['<b>CVA</b> is the sum of the contributions:', n <= 4 ? String.raw`\text{CVA} = ${F(1 - R, 2)}\cdot(${rows.map(o => `${F(o.q, 4)}\\cdot ${F(o.v, 2)}`).join(' + ')}) = ${F(cva, 2)}` : String.raw`\text{CVA} = ${F(1 - R, 2)}\sum_{i=1}^{${n}} q_i v_i = ${F(cva, 2)}`],
        ['<b>The value of the deal</b>: the default-free value minus the CVA (with Hull\'s default settings: 90.48 − 5.77 = 84.71).', String.raw`f_{nd} = (${F0} - 1500)e^{-0.05\cdot 2} = ${F(fnd, 2)}, \qquad f = ${F(fnd, 2)} - ${F(cva, 2)} = ${F(fnd - cva, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 7. CVA és DVA kamatcserén ----------
  function vizCD(root) {
    const f = frame(root, 'CVA and DVA on an interest rate swap: two-sided default risk', 'The bank pays a fixed rate and receives floating (notional 100 million). Above, the expected positive exposure (EE, the basis of the loss from the counterparty\'s default, CVA); below, the expected negative exposure (ENE, the basis of the effect of the bank\'s default, DVA). Normal interest rate model, monthly default times, R = 40%, no discounting.');
    const sT = slider(f.ctr, { label: 'Maturity T (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Today\'s swap rate − fixed rate (bp)', min: -100, max: 100, step: 5, value: 0, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Interest rate volatility (bp/year)', min: 25, max: 200, step: 5, value: 100, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'The counterparty\'s spread (bp)', min: 25, max: 600, step: 25, value: 200, format: n0 }, upd);
    const sB = slider(f.ctr, { label: 'The bank\'s own spread (bp)', min: 25, max: 600, step: 25, value: 100, format: n0 }, upd);
    function upd() {
      const T = sT.value, m = sK.value / 10000, sg = sV.value / 10000, R = 0.4, NV = 100, n = 12 * T, lc = sC.value / 10000 / (1 - R), lb = sB.value / 10000 / (1 - R);
      const EE = [], ENE = []; let cva = 0, dva = 0;
      for (let i = 1; i <= n; i++) {
        const t0 = (i - 1) / 12, t1 = i / 12, t = (t0 + t1) / 2, A = T - t, sd = sg * Math.sqrt(t), z = m / sd;
        const ee = NV * A * (m * N(z) + sd * phi(z)), ne = NV * A * (-m * N(-z) + sd * phi(z));
        EE.push([t, ee]); ENE.push([t, -ne]);
        cva += (1 - R) * (Math.exp(-lc * t0) - Math.exp(-lc * t1)) * ee; dva += (1 - R) * (Math.exp(-lb * t0) - Math.exp(-lb * t1)) * ne;
      }
      const fnd = NV * m * T, ym = Math.max(...EE.map(p => p[1]), ...ENE.map(p => -p[1]), 0.1);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, T], label: 'Time (years)', format: n1 }, y: { domain: [-ym * 1.15, ym * 1.15], label: 'Million', format: n1 },
        legend: [{ label: 'EE (towards the counterparty, CVA)', color: C1 }, { label: '−ENE (the counterparty\'s exposure to us, DVA)', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1 }, { type: 'area', data: EE, color: C1, opacity: 0.25, base: 0 }, { type: 'line', data: EE, color: C1, width: 2.4, name: 'EE' },
          { type: 'area', data: ENE, color: C2, opacity: 0.25, base: 0 }, { type: 'line', data: ENE, color: C2, width: 2.4, name: '−ENE' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>t = ${n2(p[0])}: ${n3(p[1])} million` });
      f.out.innerHTML = `<span>f<sub>nd</sub>: <b>${n3(fnd)}</b></span><span>CVA: <b>${n3(cva)}</b></span><span>DVA: <b>${n3(dva)}</b></span><span>f = f<sub>nd</sub> − CVA + DVA: <b>${n3(fnd - cva + dva)}</b> million</span>`;
      const k = Math.round(n / 3) - 1, tk = EE[k][0];
      explain(f.calc, null, [
        ['<b>The value of the deal</b> at time \\(t\\): the deviation of the swap rate from the fixed rate multiplied by the remaining term. The swap rate is normally distributed with a standard deviation of \\(\\sigma\\sqrt{t}\\).', String.raw`V_t = 100\cdot(S_t - K)\cdot(T - t), \qquad S_t - K \sim \mathcal{N}\big(${F(m * 10000, 0)}\text{ bp},\ (${F(sg * 10000, 0)}\text{ bp}\cdot\sqrt{t})^2\big)`],
        [`<b>EE and ENE</b> with a closed formula (the expected value of the positive and the negative part of the normal distribution), for example at \\(t = ${F(tk, 3)}\\):`, String.raw`\text{EE} = 100(T - t)\big[m N(z) + \sigma\sqrt{t}\,\varphi(z)\big] = ${F(EE[k][1], 3)}, \qquad \text{ENE} = 100(T - t)\big[-m N(-z) + \sigma\sqrt{t}\,\varphi(z)\big] = ${F(-ENE[k][1], 3)}`],
        ['<b>CVA</b> from the counterparty\'s spread and <b>DVA</b> from our own spread, with monthly default probabilities:', String.raw`\text{CVA} = 0.6\sum_i q_i^{\text{cpty}}\,\text{EE}_i = ${F(cva, 3)}, \qquad \text{DVA} = 0.6\sum_i q_i^{\text{bank}}\,\text{ENE}_i = ${F(dva, 3)}`],
        ['<b>The value of the deal</b> in the bank\'s books:', String.raw`f = f_{nd} - \text{CVA} + \text{DVA} = ${F(fnd, 3)} - ${F(cva, 3)} + ${F(dva, 3)} = ${F(fnd - cva + dva, 3)}`],
        ['Try it: if you increase the bank\'s own spread, DVA and so the value of the deal rise (DVA paradox). If the deal is deep in the money for the bank (the swap rate is far above the fixed rate), ENE disappears and almost only CVA remains, as for a bought option.', null],
      ]);
    }
    upd();
  }

  // ---------- 8. Rossz irányú kockázat ----------
  function vizWWR(root) {
    const f = frame(root, 'Wrong-way risk: how much does CVA rise because of the dependence?', 'One-period model: the exposure is V = σ·Z (Z is a standard normal market factor), and the counterparty\'s default depends on a latent variable that has a correlation of ρ with Z. α = E[max(V, 0) | default] / E[max(V, 0)] is the multiplier by which the independent CVA has to be multiplied.');
    const sR = slider(f.ctr, { label: 'Correlation between exposure and default ρ', min: -0.8, max: 0.9, step: 0.05, value: 0.3, format: n2 }, upd);
    const sQ = slider(f.ctr, { label: 'The counterparty\'s probability of default q', min: 0.005, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const alpha = (rho, q) => { const c = normInv(1 - q), b = Math.sqrt(1 - rho * rho); let s = 0; const h = 0.01; for (let z = h / 2; z < 9; z += h) s += z * phi(z) * N((rho * z - c) / b) * h; return s / (q * phi(0)); };
    function upd() {
      const rho = sR.value, q = sQ.value, a = alpha(rho, q), curve = []; for (let r = -0.8; r <= 0.9001; r += 0.025) curve.push([r, alpha(r, q)]);
      const ym = Math.max(...curve.map(p => p[1]), 1.6);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [-0.8, 0.9], label: 'Correlation ρ', format: n2 }, y: { domain: [0, ym * 1.08], label: 'α = CVA / independent CVA', format: n1 },
        legend: [{ label: 'α(ρ)', color: C1 }, { label: 'regulatory α = 1.4', color: C2 }, { label: 'floor for an own model 1.2', color: C4 }],
        series: [{ type: 'hline', value: 1, color: MUTED, width: 1 }, { type: 'hline', value: 1.4, color: C2, dash: '6 4' }, { type: 'hline', value: 1.2, color: C4, dash: '3 3' }, { type: 'vline', value: 0, color: MUTED, width: 1, dash: '2 3' },
          { type: 'line', data: curve, color: C1, width: 2.6, name: 'α' }, { type: 'points', data: [[rho, a]], color: C1, r: 6 }],
        labels: [{ x: -0.6, y: 0.4, text: 'right-way' }, { x: 0.55, y: 0.4, text: 'wrong-way' }],
        tooltip: p => `ρ = ${n2(p[0])}: α = ${n3(p[1])}` });
      const EE = 10 * phi(0), cvaI = 0.6 * q * EE;
      f.out.innerHTML = `<span>α = <b>${n3(a)}</b></span><span>Independent CVA: <b>${n3(cvaI)}</b></span><span>CVA with the dependence: <b>${n3(cvaI * a)}</b> (σ = 10 million, R = 40%)</span>`;
      explain(f.calc, null, [
        ['<b>Default from the latent variable</b>: the counterparty defaults if \\(x\\) rises above the default threshold; \\(x\\) has a correlation of \\(\\rho\\) with the market factor.', String.raw`x = \rho Z + \sqrt{1 - \rho^2}\,\varepsilon, \qquad \text{default if } x > N^{-1}(1 - q) = ${F(normInv(1 - q), 3)}`],
        ['<b>The probability of default in a given market situation</b>: if \\(\\rho > 0\\), it is larger for large \\(Z\\) (large exposure).', String.raw`P(\text{default} \mid Z = z) = N\Big(\frac{\rho z - N^{-1}(1 - q)}{\sqrt{1 - \rho^2}}\Big)`],
        ['<b>The expected exposure conditional on default</b> with a numerical integral, divided by the unconditional one (\\(\\varphi(0) = 0.3989\\)):', String.raw`\alpha = \frac{\int_0^\infty z\,\varphi(z)\,P(\text{default} \mid z)\,dz}{q\,\varphi(0)} = ${F(a, 3)}`],
        [`<b>Interpretation</b>: ${a > 1.4 ? 'here the effect of the dependence is larger than the regulatory multiplier of 1.4.' : a > 1 ? 'compared with the independent model, the CVA is ' + p0(a - 1) + ' larger.' : 'with right-way risk the CVA is smaller than in the independent model.'} Notice that at small \\(q\\) the same correlation gives a larger \\(\\alpha\\): a rare default occurs even more in the bad market states.`, null],
      ]);
    }
    upd();
  }

  // ---------- 10. SA-CCR ----------
  function vizSACCR(root) {
    const f = frame(root, 'SA-CCR exposure value: the Budapest Bank example of the lecture', 'Six FX deals with one counterparty, in two hedging sets (EUR/HUF, USD/HUF). Switch the deals on and off, change the collateral and the residual maturity. Amounts in forints.');
    const TR = [{ id: 'FWD96634', hs: 'EUR/HUF', cmv: 80285, nt: 17449500, d: -1 }, { id: 'FWD95794', hs: 'EUR/HUF', cmv: -408642, nt: 17449500, d: 1 }, { id: 'FWD96118', hs: 'EUR/HUF', cmv: 18782321, nt: 348990000, d: 1 },
      { id: 'FXO56105', hs: 'EUR/HUF', cmv: 745982, nt: 76777800, d: -0.44208 }, { id: 'FWD94866', hs: 'USD/HUF', cmv: -1056422, nt: 52380722, d: -1 }, { id: 'FXO56279', hs: 'USD/HUF', cmv: 178179, nt: 23659637, d: -0.54497 }];
    const on = TR.map(() => true), box = document.createElement('div'); box.className = 'controls';
    TR.forEach((t, i) => { const l = document.createElement('label'); l.className = 'chk'; l.innerHTML = `<input type="checkbox" checked> ${t.id} <small>(${t.hs}, CMV ${ft(t.cmv)})</small>`; l.querySelector('input').addEventListener('change', e => { on[i] = e.target.checked; upd(); }); box.appendChild(l); });
    f.ctr.before(box);
    const sN = slider(f.ctr, { label: 'Net independent collateral NICA (HUF million)', min: 0, max: 20, step: 0.0001, value: 1.2958, format: v => n4(v) }, upd);
    const sM = slider(f.ctr, { label: 'Residual maturity M (days)', min: 5, max: 400, step: 0.5, value: 22.5, format: v => n1(v) }, upd);
    function upd() {
      const T = TR.filter((_, i) => on[i]), NICA = sN.value * 1e6, TH = 1295800, MTA = 1295800, Md = sM.value;
      const CMV = T.reduce((a, t) => a + t.cmv, 0), MF = Math.sqrt(Math.min(Math.max(Md / 252, 10 / 252), 1));
      const RC = Math.max(CMV - NICA, TH + MTA - NICA, 0), RCno = T.reduce((a, t) => a + Math.max(t.cmv, 0), 0);
      const hs = {}; T.forEach(t => { hs[t.hs] = (hs[t.hs] || 0) + t.d * t.nt * MF; });
      const add = Object.fromEntries(Object.entries(hs).map(([k, v]) => [k, 0.04 * Math.abs(v)])), AO = Object.values(add).reduce((a, b) => a + b, 0);
      const z = CMV - NICA, mult = AO > 0 ? Math.min(1, 0.05 + 0.95 * Math.exp(z / (2 * 0.95 * AO))) : 1, PFE = mult * AO, EAD = 1.4 * (RC + PFE);
      const mx = Math.max(EAD, RCno, 1);
      f.plot.innerHTML = `<div class="dbars pos" style="width:100%">${pbar('Replacement cost (RC)', RC, mx, ft(RC / 1e3) + ' e')}${pbar('PFE = m · AddOn', PFE, mx, ft(PFE / 1e3) + ' e')}${pbar('EAD = 1.4 · (RC + PFE)', EAD, mx, ft(EAD / 1e3) + ' e', true)}${pbar('RC without netting', RCno, mx, ft(RCno / 1e3) + ' e', false, 'mut')}</div>`;
      f.out.innerHTML = `<span>EAD: <b>HUF ${ft(EAD)}</b></span><span>Multiplier m: <b>${n3(mult)}</b></span><span>MF: <b>${n4(MF)}</b></span>`;
      const M6 = v => F(v / 1e6, 3);
      explain(f.calc, null, [
        ['<b>Replacement cost</b>: the market value of the netting set reduced by the collateral (there is no variation margin, VM = 0). In the table of the lecture TH = MTA = 1.2958 million.', String.raw`\text{RC} = \max(${M6(CMV)} - ${M6(NICA)};\ ${M6(TH + MTA)} - ${M6(NICA)};\ 0) = ${M6(RC)} \text{ million}`],
        ['<b>Maturity factor</b> for an unmargined set (\\(M\\) in years, at least 10 days, at most 1 year):', String.raw`\text{MF} = \sqrt{\min\big(\max(${F(Md, 1)}/252,\ 10/252),\ 1\big)} = ${F(MF, 6)}`],
        ['<b>Risk positions and effective notional</b> per hedging set: the sum of \\(\\delta\\cdot\\text{AdjNot}\\cdot\\text{MF}\\). Deals in opposite directions cancel each other.', Object.keys(hs).length ? Object.entries(hs).map(([k, v]) => String.raw`\text{EffNot}_{\text{${k}}} = ${M6(v)}`).join(',\\qquad ') : String.raw`\text{no deal}`],
        ['<b>Add-on</b>: for FX a supervisory factor of 4%, the sets are added up.', String.raw`\text{AddOn} = ${Object.entries(add).map(([k, v]) => `0.04\\cdot|\\text{EffNot}_{\\text{${k}}}|`).join(' + ') || '0'} = ${M6(AO)} \text{ million}`],
        ['<b>Multiplier</b>: if the value of the set after collateral is negative (\\(z \\lt 0\\)), PFE falls, but at least 5% remains.', String.raw`m = \min\Big(1;\ 0.05 + 0.95\,e^{z/(2\cdot 0.95\cdot\text{AddOn})}\Big) = ${F(mult, 4)}, \quad z = ${M6(z)}`],
        ['<b>Exposure value</b> (HUF 30,200,274 in the lecture):', String.raw`\text{EAD} = 1.4\cdot(${M6(RC)} + ${M6(PFE)}) = ${M6(EAD)} \text{ million HUF}`],
        ['Try it: if you switch off FWD95794 (HUF −408,642), RC rises, because a deal with a negative value disappears from the netting. If you switch off FWD96634 (delta −1), RC hardly changes, but the EUR/HUF add-on rises: this deal was in the opposite direction to the large FWD96118, so it partly hedged it. If you raise NICA above CMV, the multiplier falls below 1.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t12'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        E: ['Exposure (E)', 'What we lose at the counterparty\'s default: max(V − C, 0).'], V: ['Market value (V)', 'The net market value of the deal(s) to us; positive if the counterparty owes us.'],
        C: ['Collateral (C)', 'The collateral placed with us by the counterparty; negative if we posted it.'], CVA: ['DVA', 'The present value of the expected loss from the counterparty\'s default: (1 − R)·Σ qᵢ vᵢ.'],
        DVA: ['DVA', 'The expected cost of our own default to the counterparty, which is a gain to us.'], R: ['Recovery (R)', 'The proportion of the claim recovered at the counterparty\'s default.'],
        q: ['qᵢ', 'The risk-neutral probability that the counterparty defaults in the i-th interval.'], v: ['vᵢ', 'The present value of the expected net exposure in the middle of the i-th interval (if default occurs).'],
        s: ['Credit spread (s)', 'The yield of the counterparty\'s bonds above the risk-free yield (or its CDS spread).'], lam: ['Hazard rate (λ)', 'Conditional default intensity; λ ≈ s / (1 − R).'],
        fnd: ['f_nd', 'The value of the deal if neither party can default.'], f: ['f', 'The value of the deal with the default risks: f_nd − CVA + DVA.'], fs: ['f*', 'The value of the derivative with the counterparty\'s default risk.'],
        F0: ['Forward price (F₀, F_t)', 'The forward price today (and at t).'], K: ['Strike (K)', 'The price fixed in the forward, or the fixed rate for an interest rate swap.'],
        sig: ['Volatility (σ)', 'The annualised standard deviation of the forward price (or of the interest rate).'], d: ['d₁, d₂', 'The parameters of the Black formula.'], Nf: ['N(·)', 'The standard normal distribution function.'],
        B0: ['B₀, B₀*', 'The default-free and the actual value of the counterparty\'s zero-coupon bond.'], y: ['y, y*', 'The risk-free zero-coupon yield and that of the counterparty.'],
        EAD: ['EAD', 'The exposure value for the capital calculation: in SA-CCR 1.4·(RC + PFE).'], RC: ['RC', 'Replacement cost: today\'s cost of replacing the deals after the collateral.'],
        PFE: ['PFE', 'Potential future exposure; in SA-CCR m·AddOn, in the simulation a high percentile of the exposure.'], AddOn: ['AddOn', 'The supervisory add-on for future exposure per asset class.'],
        CMV: ['CMV', 'The current market value of the netting set.'], VM: ['VM', 'Variation margin.'], NICA: ['NICA', 'Net independent collateral amount (for example initial margin).'], TH: ['TH', 'The threshold below which no collateral has to be posted.'],
        MTA: ['MTA', 'Minimum transfer amount.'], MF: ['MF', 'Maturity factor.'], delta: ['Supervisory delta (δ)', '±1 for forwards, the Black–Scholes delta for options.'], EE: ['EE', 'Expected exposure at a future date.'],
        EPE: ['EPE', 'The average of the expected exposure over time.'], m: ['Multiplier (m)', 'SA-CCR: 1 if the value of the set is positive; smaller (min. 0.05) if it is negative.'], al: ['α multiplier', 'The multiplier for wrong-way risk; 1.4 regulatory, min. 1.2 for an own model.'],
        rho: ['Correlation (ρ)', 'The correlation of the exposure and the latent variable that determines the counterparty\'s default.'], H: ['Haircut (H)', 'A percentage deduction: it increases the exposure and reduces the value of the collateral.'],
        Es: ['E*', 'The adjusted exposure in securities financing transactions.'], mm: ['mm', 'Adjustment for the maturity mismatch.'], W: ['W_t', 'Standard Wiener process (random walk) at time t.'],
        Z: ['Z', 'Standard normal market factor.'], IM: ['IM', 'Initial margin.'], GA: ['DF', 'Default fund contribution.'], phi: ['φ(·)', 'The standard normal density function.'],
      },
      symbols: [
        [String.raw`\\text\{CVA\}`, 'DVA'], [String.raw`\\text\{DVA\}`, 'DVA'], [String.raw`\\text\{EAD\}`, 'EAD'], [String.raw`\\text\{RC\}`, 'RC'], [String.raw`\\text\{PFE\}(?:_\{\\max\})?`, 'PFE'], [String.raw`\\text\{AddOn\}(?:\^\{(?:[^{}]|\{[^{}]*\})*\})?`, 'AddOn'],
        [String.raw`\\text\{CMV\}`, 'CMV'], [String.raw`\\text\{VM\}`, 'VM'], [String.raw`\\text\{NICA\}`, 'NICA'], [String.raw`\\text\{TH\}`, 'TH'], [String.raw`\\text\{MTA\}`, 'MTA'], [String.raw`\\text\{MF\}`, 'MF'],
        [String.raw`\\text\{EE\}`, 'EE'], [String.raw`\\text\{EPE\}`, 'EPE'], [String.raw`\\text\{IM\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'IM'], [String.raw`\\text\{DF\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'GA'],
        [String.raw`f_\{nd\}`, 'fnd'], [String.raw`f\^\*|f_0\^\*`, 'fs'], [String.raw`B_0\^\*|B_0`, 'B0'], [String.raw`y\^\*`, 'y'], [String.raw`F_0|F_t|F_T`, 'F0'], [String.raw`d_\{[12],i\}|d_1|d_2`, 'd'],
        [String.raw`q_i|q_1|q_2|q_n|q_3`, 'q'], [String.raw`v_i|v_1|v_2|v_n|v_3`, 'v'], [String.raw`\\lambda(?:_i|_\{i-1\})?`, 'lam'], [String.raw`s_i|s_\{i-1\}`, 's'],
        [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'], [String.raw`(?<![A-Za-z\\{_])V(?![A-Za-z_])|V_t`, 'V'], [String.raw`(?<![A-Za-z\\{_])C(?![A-Za-z_\(])`, 'C'], [String.raw`(?<![A-Za-z\\{_])E(?![A-Za-z_\[])`, 'E'], [String.raw`E\^\*`, 'Es'],
        [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\sigma(?:_n)?`, 'sig'], [String.raw`\\delta`, 'delta'], [String.raw`\\rho`, 'rho'], [String.raw`\\alpha`, 'al'], [String.raw`H_\{?(?:e|c|fx)\}?`, 'H'],
        [String.raw`(?<![A-Za-z\\{_])mm(?![A-Za-z_])`, 'mm'], [String.raw`W_t`, 'W'], [String.raw`\\varphi`, 'phi'], [String.raw`(?<![A-Za-z\\{_])N(?=\(|\\Big|\\big)`, 'Nf'],
      ],
      terms: [
        ['counterparty risk', 'Counterparty risk', 'The risk that in a bilateral deal the counterparty defaults before the final settlement.'], ['netting', 'Netting', 'Treating all the deals between the two parties as one deal at default and in calculating collateral.'],
        ['variation margin', 'Variation margin (VM)', 'Collateral covering the change in market value, moving regularly (daily).'], ['initial margin', 'Initial margin (IM)', 'Collateral sized for the move until close-out at a high percentile.'],
        ['default fund', 'Default fund', 'The joint contribution of the CCP\'s members, which covers the loss above the resources of the defaulting member.'], ['novation', 'Novation', 'Two new deals replace the original one, and the CCP is one of the parties in both.'],
        ['margin period of risk', 'Margin period of risk (MPOR)', 'The time between the counterparty\'s last margin payment and the close-out (typically 10 days).'], ['haircut', 'Haircut', 'A percentage reduction of the value of the collateral because of a possible fall in its value.'],
        ['threshold', 'Threshold', 'The exposure below which no collateral has to be posted.'], ['downgrade trigger', 'Downgrade trigger', 'If the party\'s rating falls below a certain level, the other party can ask for more collateral or close out.'],
        ['wrong-way risk', 'Wrong-way risk', 'The counterparty\'s probability of default and the exposure are positively related.'], ['right-way risk', 'Right-way risk', 'The counterparty\'s probability of default and the exposure are negatively related.'],
        ['default waterfall', 'Default waterfall', 'The fixed order in which the CCP covers the loss from a default.'], ['replacement cost', 'Replacement cost (RC)', 'Today\'s cost of replacing the deals, reduced by the collateral.'],
        ['expected exposure', 'Expected exposure (EE)', 'The average of the simulated exposures at a future date.'], ['peak exposure', 'Peak exposure (PFE)', 'A high percentile of the exposure at a future date.'],
        ['rehypothecation', 'Rehypothecation', 'Passing the collateral received on to a third party.'], ['portfolio compression', 'Portfolio compression', 'The multilateral elimination of mutually offsetting deals.'],
        ['ISDA', 'ISDA', 'International Swaps and Derivatives Association; its standard master agreement is for OTC derivatives.'], ['EMIR', 'EMIR', 'Regulation 648/2012 of the EU on OTC derivatives, CCPs and trade repositories.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizExp(c.querySelector('#viz-exp')); vizNet(c.querySelector('#viz-net')); vizWF(c.querySelector('#viz-wf')); vizColl(c.querySelector('#viz-coll'));
      vizCVA(c.querySelector('#viz-cva')); vizCD(c.querySelector('#viz-cd')); vizWWR(c.querySelector('#viz-wwr')); vizSACCR(c.querySelector('#viz-saccr'));
      wireJumps(c);
    },
  };
})();
