/* English version of js/topics/bnp-swap.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3);

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    irs: { w: 720, h: 210, aria: 'Parties of a corporate interest rate swap',
      nodes: { L: party(100, 95, 'Lending bank', 'the existing loan'), V: party(360, 95, 'Company', 'wants a fixed rate', 'me'), B: party(620, 95, 'Swap bank', 'market maker (dealer)', 'bank') },
      edges: [{ from: 'V', to: 'L', label: 'BUBOR + 1%', color: 'c2' }, { from: 'V', to: 'B', label: 'fixed 5%', color: 'c2', lane: 1 }, { from: 'B', to: 'V', label: 'BUBOR', color: 'c3', lane: 1 }],
      notes: [{ x: 360, y: 195, text: 'The company in total: (BUBOR + 1%) + 5% − BUBOR = fixed 6%' }] },
    'irs-cf': { type: 'cf', n: 5, w: 720, rowH: 110, rows: [
      { name: 'Fixed leg', sub: 'paid by the company', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: -5, text: '−5.0' })) },
      { name: 'Floating leg', sub: 'received by the company', flows: [4.0, 4.6, 5.3, 5.8, 5.1].map((v, i) => ({ t: i + 1, v, text: '+' + v.toFixed(1).replace('.', '.'), color: 'c1' })) },
      { name: 'Net payment', sub: 'actually paid', flows: [4.0, 4.6, 5.3, 5.8, 5.1].map((v, i) => ({ t: i + 1, v: v - 5, text: (v - 5 > 0 ? '+' : '−') + Math.abs(v - 5).toFixed(1).replace('.', '.') })) }],
      ticks: ['today', 'year 1', 'year 2', 'year 3', 'year 4', 'year 5'], caption: 'In millions of forints, on a notional of HUF 100 million. The BUBOR path (4.0%; 4.6%; 5.3%; 5.8%; 5.1%) is only an illustration. From year 3, when BUBOR rises above 5%, the bank pays the company.' },
    struct: { w: 760, h: 300, aria: 'Parties and settlement of a swap',
      nodes: { V: party(110, 70, 'Company', 'client', 'me'), A: party(380, 70, 'A bank', 'market maker', 'bank'), B: party(650, 70, 'B bank', 'interbank counterparty', 'bank'),
        C: party(515, 235, 'Central counterparty', 'CCP (pl. LCH)', 'ccp', 190), T: party(170, 235, 'Trade repository', 'EMIR reporting', 'mkt', 170) },
      edges: [{ from: 'V', to: 'A', label: 'fixed 6.20%', color: 'c2', lane: 1 }, { from: 'A', to: 'V', label: 'BUBOR', color: 'c3', lane: 1 },
        { from: 'A', to: 'B', label: 'fixed 6.12%', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR', color: 'c3', lane: 1 },
        { from: 'A', to: 'C', label: 'margin', color: 'c4', dash: '6 4', side: -1 }, { from: 'B', to: 'C', label: 'margin', color: 'c4', dash: '6 4' },
        { from: 'A', to: 'T', label: 'report', color: 'muted', dash: '3 4', side: -1 }, { from: 'V', to: 'T', label: 'report', color: 'muted', dash: '3 4', side: 1, at: 0.45 }],
      caption: 'The bank earns the 8 basis points between the two swaps, without interest rate risk. The interbank swap is cleared by the CCP (it becomes the counterparty of both banks), which collects margin daily.' },
    't-irs': { w: 640, h: 130, nodes: { A: party(110, 65, 'Party A', 'fixed payer'), B: party(530, 65, 'Party B', 'floating payer') },
      edges: [{ from: 'A', to: 'B', label: 'fixed rate (e.g. 5%) × notional', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR × notional', color: 'c3', lane: 1 }] },
    't-basis': { w: 640, h: 130, nodes: { A: party(110, 65, 'A bank'), B: party(530, 65, 'B bank') },
      edges: [{ from: 'A', to: 'B', label: '3-month BUBOR + basis', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: '6-month BUBOR', color: 'c3', lane: 1 }] },
    't-ois': { w: 640, h: 130, nodes: { A: party(110, 65, 'Party A', 'fixed payer'), B: party(530, 65, 'Party B') },
      edges: [{ from: 'A', to: 'B', label: 'fixed OIS rate', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'compounded sum of daily rates', color: 'c3', lane: 1 }] },
    't-ccs': { w: 640, h: 150, nodes: { A: party(110, 75, 'Hungarian company', 'issued a dollar bond'), B: party(530, 75, 'Bank', '', 'bank') },
      edges: [{ from: 'A', to: 'B', label: 'forint interest + HUF principal at the end', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'dollar interest + USD principal at the end', color: 'c3', lane: 1 }],
      notes: [{ x: 320, y: 142, text: 'the reverse at the start: the company gives dollars and receives forints' }] },
    't-fxs': { w: 360, h: 170, nodes: { A: party(62, 70, 'A bank', '', '', 96), B: party(298, 70, 'B bank', '', '', 96) },
      edges: [{ from: 'A', to: 'B', label: 'USD 1 million', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: 'HUF 360 million', color: 'c1', lane: 1 }],
      notes: [{ x: 180, y: 160, text: 'today: spot exchange, S = HUF 360/USD' }], minScale: 0.66 },
    't-fxs2': { w: 360, h: 170, nodes: { A: party(62, 70, 'A bank', '', '', 96), B: party(298, 70, 'B bank', '', '', 96) },
      edges: [{ from: 'A', to: 'B', label: 'HUF 363 million', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: 'USD 1 million', color: 'c4', lane: 1 }],
      notes: [{ x: 180, y: 160, text: 'in 3 months: exchange back, F = HUF 363/USD' }], minScale: 0.66 },
    't-trs': { w: 640, h: 130, nodes: { A: party(110, 65, 'Bank', 'holds the shares', 'bank'), B: party(530, 65, 'Hedge fund', 'wants the return') },
      edges: [{ from: 'A', to: 'B', label: 'total return of the share', color: 'c3', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR + spread', color: 'c2', lane: 1 }] },
    't-cmd': { w: 760, h: 160, nodes: { S: party(95, 75, 'Supplier', 'physical jet fuel', '', 140), V: party(390, 75, 'Airline', '', 'me'), B: party(675, 75, 'Bank', '', 'bank', 140) },
      edges: [{ from: 'V', to: 'S', label: 'market price', color: 'c2' }, { from: 'V', to: 'B', label: 'fixed USD 700/t', color: 'c2', lane: 1 }, { from: 'B', to: 'V', label: 'average market price', color: 'c3', lane: 1 }],
      notes: [{ x: 390, y: 150, text: 'together: a fixed fuel cost of USD 700/tonne' }] },
    't-cds': { w: 720, h: 225, nodes: { A: party(110, 70, 'Protection buyer', 'e.g. bondholder'), B: party(610, 70, 'Protection seller', 'pl. bank', 'bank'), R: party(110, 185, 'Reference entity', 'company or government', 'mkt', 170) },
      edges: [{ from: 'A', to: 'B', label: 'annually: CDS spread (e.g. 150 bp)', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'only on default: face value − recovery', color: 'c3', lane: 1, dash: '6 4' },
        { from: 'R', to: 'A', label: 'its default risk is covered here', color: 'muted', dash: '3 4', side: 1 }] },
    'ccs-1': { w: 360, h: 170, nodes: { A: party(62, 70, 'Company', '', 'me', 96), B: party(298, 70, 'Bank', '', 'bank', 96) },
      edges: [{ from: 'A', to: 'B', label: '950 e €', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: '850 e $', color: 'c4', lane: 1 }],
      notes: [{ x: 180, y: 160, text: '1. initial exchange of principal (year 0)' }], minScale: 0.66 },
    'ccs-2': { w: 360, h: 170, nodes: { A: party(62, 70, 'Company', '', 'me', 96), B: party(298, 70, 'Bank', '', 'bank', 96) },
      edges: [{ from: 'A', to: 'B', label: '51 e $ (6%)', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: '38 e € (4%)', color: 'c1', lane: 1 }],
      notes: [{ x: 180, y: 160, text: '2. exchange of interest (years 1–4, annually)' }], minScale: 0.66 },
    'ccs-3': { w: 360, h: 170, nodes: { A: party(62, 70, 'Company', '', 'me', 96), B: party(298, 70, 'Bank', '', 'bank', 96) },
      edges: [{ from: 'A', to: 'B', label: '850 e $', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: '950 e €', color: 'c1', lane: 1 }],
      notes: [{ x: 180, y: 160, text: '3. re-exchange of principal (year 4)' }], minScale: 0.66 },
    'ccs-cf': { type: 'cf', n: 4, w: 720, rowH: 150, rows: [
      { name: 'Euro leg', sub: 'EUR thousand', flows: [{ t: 0, v: -950, text: '−950', color: 'c2' }, { t: 1, v: 38, text: '+38', color: 'c1' }, { t: 2, v: 38, text: '+38', color: 'c1' }, { t: 3, v: 38, text: '+38', color: 'c1' }, { t: 4, v: 988, text: '+988', color: 'c1' }] },
      { name: 'Dollar leg', sub: 'USD thousand', flows: [{ t: 0, v: 850, text: '+850', color: 'c4' }, { t: 1, v: -51, text: '−51', color: 'c2' }, { t: 2, v: -51, text: '−51', color: 'c2' }, { t: 3, v: -51, text: '−51', color: 'c2' }, { t: 4, v: -901, text: '−901', color: 'c2' }] }],
      ticks: ['trade date', 'year 1', 'year 2', 'year 3', 'year 4'] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Derivatives</p>
  <h1>Swaps: exchanging interest payments</h1>
  <p class="hero-lead">In a swap two parties agree to exchange interest payments that are computed on a notional principal but determined in different ways. The value of the swap is the difference between two bonds.</p>
  <div class="hero-formula">$$V_{\text{fixed payer}} = \htmlClass{c-beta}{B_{\text{floating}}} - \htmlClass{c-prem}{B_{\text{fixed}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>floating rate bond: we receive</span><span><i class="c-prem-bg"></i>fixed rate bond: we pay</span></div>
  </div>
  <ol class="story">
    <li><a href="#sw-mi"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="20" width="30" height="24" rx="4" fill="currentColor"/><rect x="82" y="20" width="30" height="24" rx="4" fill="currentColor" opacity=".6"/><path d="M42 26 H78" stroke="var(--hero-accent)" stroke-width="3"/><path d="M72 20 L79 26 L72 32" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M78 40 H42" stroke="currentColor" stroke-width="3"/><path d="M48 34 L41 40 L48 46" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>1. What is a swap?</b><span>Fixed rate for floating</span></a></li>
    <li><a href="#sw-komp"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="24" width="20" height="32" rx="3" fill="currentColor"/><rect x="40" y="14" width="20" height="42" rx="3" fill="currentColor" opacity=".6"/><rect x="70" y="30" width="20" height="26" rx="3" fill="var(--hero-accent)"/><rect x="96" y="22" width="20" height="34" rx="3" fill="var(--hero-accent)" opacity=".6"/></svg><b>2. Comparative advantage</b><span>Why is it worth it for both?</span></a></li>
    <li><a href="#sw-ertek"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="12" width="30" height="44" rx="3" fill="currentColor"/><rect x="66" y="18" width="30" height="38" rx="3" fill="var(--hero-accent)"/></svg><b>3. Valuation</b><span>The difference between two bonds</span></a></li>
    <li><a href="#sw-rata"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 34 H112" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/></svg><b>4. Swap rate</b><span>From the yield curve</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#sw-hatter">Theory</a><a href="#sw-mi">Interest rate swap</a><a href="#sw-kotes">Trade process</a><a href="#sw-tipusok">Types of swaps</a><a href="#sw-komp">Comparative advantage</a><a href="#sw-deviza">Currency swap</a><a href="#sw-ertek">Valuation</a> <a href="#sw-rata">Swap rate</a><a href="#sw-hibak">Mistakes</a><a href="#sw-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="sw-hatter">
<h2><span class="num">0</span>Theoretical background: why would anyone exchange interest payments?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Swap</b><i>exchange of cash flows</i><p>A contract between two parties in which they make payments to each other at dates fixed in advance, where the two series of payments are computed by different rules. In the simplest case one party pays a fixed and the other a floating rate on the same amount.</p></div>
  <div><b>Notional principal</b><i>notional</i><p>The amount on which the interest payments are calculated. In an interest rate swap it <i>does not change hands</i>, it is only a basis for calculation, which is why it is called “notional”. In a currency swap, however, the principals in the two currencies are also exchanged at the start and at the end.</p></div>
  <div><b>Fixed and floating leg</b><i>the two sides</i><p>One side (leg) of the swap pays a fixed rate set at the time of the contract, the other a floating rate linked to a market reference rate. The “fixed payer” pays the fixed leg and receives the floating leg, the “fixed receiver” the reverse.</p></div>
  <div><b>Reference rate</b><i>benchmark rate</i><p>A publicly quoted market interest rate to which the floating leg is linked, for example BUBOR (Budapest interbank offered rate) in forints, €STR or EURIBOR in euros, SOFR in dollars. LIBOR, once dominant, was phased out by 2023.</p></div>
  <div><b>Rate fixing</b><i>reset</i><p>The rate of the floating leg is set at the <i>start</i> of each period at the reference rate then prevailing, and it is paid at the <i>end</i> of the period. The next payment is therefore always already known; only the later ones are uncertain.</p></div>
  <div><b>Comparative advantage</b><i>relative, not absolute</i><p>The situation in which a party gets <i>relatively</i> better terms in one market than in the other, even if it is dearer than its counterparty in both markets. This idea, known from economics (Ricardo, international trade), is the classic explanation of swaps.</p></div>
  <div><b>Intermediary bank</b><i>swap dealer</i><p>The two companies usually do not enter into a swap with each other but each with a bank. The bank earns its commission on the difference between the two deals, and it bears the counterparty risk, and in a currency swap often the exchange rate risk as well.</p></div>
  <div><b>Bond method</b><i>bond valuation approach</i><p>One way of valuing a swap: we treat the leg received as the purchase of a bond and the leg paid as the issue of a bond. The value of the swap is the difference between the prices of the two bonds.</p></div>
</div>

<h3>A little history</h3>
<p>The first large public swap was concluded in 1981 between the <b>World Bank and IBM</b>: it was a currency swap in which the World Bank's dollar debt was exchanged for obligations in Swiss francs and German marks, because the World Bank would have had to borrow in these currencies on expensive terms, while IBM had exactly this kind of debt. Interest rate swaps appeared within a few years, and in 1985 market participants founded ISDA, which provided a standard contractual framework. Today interest rate swaps are the largest derivatives market in the world: according to the Bank for International Settlements (BIS) the notional value of outstanding contracts is several hundred trillion dollars.</p>

<h3>What is a swap good for?</h3>
<p>The essence of a swap is that it <b>can change the nature of an existing cash flow</b> without replacing the underlying deal (the loan, the bond). A bank that has granted fixed-rate mortgages but funds itself from floating-rate deposits bears interest rate risk: if rates rise, it has to pay more on deposits while its income from the loans stays the same. With a swap in which it pays fixed, it can turn the fixed income into floating, and the risk disappears. A company that can get a fixed-rate loan more cheaply but would like a floating rate can take the fixed-rate loan and exchange it for floating with a swap. A swap is thus a tool for <b>hedging</b>, for <b>funding</b> and (if someone bets on a change in rates) for <b>speculation</b>.</p>

<h3>Why is a floating rate bond worth its face value?</h3>
<p>The bond method rests on the fact that the floating leg is a bond that is worth exactly its face value at every rate fixing. This can be shown by working backwards.</p>
<details class="derive"><summary>Derivation: the price of a floating rate bond on the fixing date</summary>
<p>Consider the last period, which runs from $t_{n-1}$ to $t_n$. The rate fixed at $t_{n-1}$ is $L$, and this is exactly the market rate for the period. At $t_n$ the bond pays $N(1 + L\,\delta)$ ($\delta$ is the length of the period in years), and this has to be discounted back to $t_{n-1}$ at the market rate:</p>
$$B(t_{n-1}) = \frac{N(1 + L\,\delta)}{1 + L\,\delta} = N$$
<p>So at $t_{n-1}$, immediately after the rate fixing, the bond is worth its face value. Take one step back: at $t_{n-2}$ the next payment is the interest, $N L' \delta$, plus the value at $t_{n-1}$, which, as we have just seen, is $N$. Discounting is done at the same market rate, so the result is again $N$. This can be repeated for every fixing.</p>
<p>Between two fixings the next payment is already fixed ($N + N L_{\text{fixed}}\,\delta$), and after it the bond is again worth $N$, so:</p>
$$B_{\text{floating}}(t) = \frac{N + N\,L_{\text{fixed}}\,\delta}{(1 + r)^{\tau}}, \qquad \tau = \text{time until the next payment}$$
</details>
<details class="derive"><summary>Derivation: the swap rate (par swap rate)</summary>
<p>At the time of the contract the fixed rate is chosen so that the value of the swap is zero, so the fixed bond must also be worth its face value. With annual payments and discount factors $P(t)$, for a face value of $N = 1$:</p>
$$c\sum_{k=1}^{n} P(k) + P(n) = 1 \quad\Rightarrow\quad c = \frac{1 - P(n)}{\sum_{k=1}^{n} P(k)}$$
<p>This is the <b>swap rate</b>: the fixed rate that the market accepts today in exchange for the floating rate. It is in fact the coupon of a par bond, so the swap curve is a par yield curve.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. Neither party defaults (no counterparty risk).</b> The valuation assumes that every promised payment arrives. In reality a swap with positive value is a claim on the counterparty, and if the counterparty defaults, the claim may be lost. This is handled by collateral and by the CVA (credit valuation adjustment), covered in the Financial Risk Management course.</p>
<p><b>2. The floating rate is the market rate, and we discount with the same curve.</b> The derivation “floating bond = face value” is true only if we discount the payment at the same rate at which it was fixed. If the reference rate and the discount curve differ (as they do today, because collateralised deals are discounted at the risk-free overnight rate), this is only an approximation.</p>
<p><b>3. Frictionless market.</b> There are no transaction costs or taxes, and loans can be taken in any amount at the given rates. In the comparative advantage calculation this ensures that the gain can really be shared.</p>
<p><b>4. The comparative advantage is lasting and real.</b> The classic explanation assumes that the discrepancy between the two rate differentials is a genuine market imperfection. In fact it often reflects the structure of credit risk: the bank can reprice the short-term, floating-rate loan of a weaker company from time to time, whereas with a long fixed-rate loan it takes the risk for the whole term. Part of the “gain” is therefore a rearrangement of risk, not free money.</p>
<p><b>5. In a currency swap the expected level of the future exchange rate is known, or someone bears the risk.</b> The interest rates of two currencies can be compared only through an exchange rate. If payments switch currency, someone has to bear the exchange rate risk; in the practice problems the intermediary bank takes it on. In the valuation the forward exchange rate is given by covered interest rate parity.</p>
</div>
</section>

<section class="sec" id="sw-mi">
<h2><span class="num">1</span>The cash flows of an interest rate swap</h2>
<p>In the simplest (“plain vanilla”) interest rate swap one party pays a fixed rate on a notional principal every year, and the other pays the reference rate fixed at the start of the year. In practice the two payments are netted: only the difference is transferred, by the party that has to pay more.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Net amount received by the fixed payer at the end of year k</span>$$CF_k = N\,(L_{k-1} - c)\,\delta$$<p class="small">$L_{k-1}$ is the floating rate fixed at the start of the period, $c$ the fixed rate, $\delta$ the length of the period (here 1 year).</p></div>
  <div class="fcard"><span class="flabel">Example: turning a fixed-rate loan into a floating one</span>$$\underbrace{-c_{\text{loan}}}_{\text{fixed-rate loan}} + \underbrace{c - L}_{\text{receive-fixed swap}} = -L - (c_{\text{loan}} - c)$$<p class="small">A fixed-rate loan and a receive-fixed swap together give a floating-rate loan.</p></div>
</div>
<h3>Who pays whom? A typical corporate interest rate swap</h3>
<p>A company has taken a floating-rate loan for 5 years (BUBOR + 1%) but is afraid of rising rates. It does not replace the loan (that would be expensive and slow) but enters into an interest rate swap with a bank alongside it: it pays the bank a fixed 5% and receives BUBOR. The BUBOR received exactly covers the floating part of the loan, so the company effectively pays a fixed 6% whichever way BUBOR moves.</p>
<div class="deal" data-deal="irs"></div>
<p>Shown over time (notional HUF 100 million, assumed BUBOR path): the fixed leg is the same every year, the floating leg moves with the BUBOR fixed at the start of the year, and only the difference is actually paid. The notional principal never changes hands; it is needed only to calculate the interest.</p>
<div class="deal" data-deal="irs-cf"></div>
<div class="viz" id="viz-flows"></div>
</section>

<section class="sec" id="sw-kotes">
<h2><span class="num">2</span>How does a swap come into being?</h2>
<p>A swap is not an exchange-traded product but an individually negotiated contract between two parties (<i>over-the-counter, OTC</i>). The process therefore resembles a loan agreement more than buying a share. The steps below follow an interest rate swap between a company and a bank, using the example above.</p>
<ol class="steps">
  <li><b>The need: identifying the risk</b><span class="who">corporate finance (treasury)</span><p>The company notices that the interest on its HUF 1 billion BUBOR-based loan may rise if the central bank raises rates. Under its hedging policy part of the interest rate risk has to be fixed. It decides the amount to be hedged, the term (until the maturity of the loan) and that it wants to pay a fixed rate.</p></li>
  <li><b>Master agreement and client classification</b><span class="who">legal background, needed only once</span><p>Before any swap is concluded, the parties sign a master agreement. Internationally this is the <b>ISDA Master Agreement</b> (the template of the International Swaps and Derivatives Association, 1992 or 2002 version): it sets out the events of default, netting and the termination procedure. Individual deviations are contained in the attached <i>Schedule</i>, and the rules on collateral in the <b>CSA</b> (Credit Support Annex). For Hungarian corporate clients the bank's own treasury master agreement, modelled on ISDA, often plays this role. Under the EU investor protection rules (MiFID II) the bank assigns the company to a client category and assesses whether it understands the risk of the product.</p></li>
  <li><b>Request for a quote</b><span class="who">company → several banks</span><p>The company asks for a price (<i>request for quote</i>). The bank gives a two-way price, for example “6.10% – 6.20%” for a 5-year forint interest rate swap: it pays 6.10% if it is the fixed payer, and asks for 6.20% if the client pays fixed. The difference is the bank's margin, which also includes the client's credit risk, since if the company defaults, the positive value of the swap may be lost. The company asks several banks and chooses the best price.</p></li>
  <li><b>Trade: fixing the parameters</b><span class="who">by telephone (on a recorded line) or on an electronic platform</span><p>At the moment of the trade they agree, orally or electronically, on the essential terms: <b>notional principal</b> (HUF 1 bn), <b>effective date</b> (typically the second business day after the trade), <b>maturity</b> (5 years), <b>fixed rate</b> (6.20%), <b>floating index and tenor</b> (3-month BUBOR), <b>payment frequency</b> of each leg, <b>day count convention</b> (for example actual/365 for the fixed leg and actual/360 for the floating leg, see the <a href="#/bnp/hozamok">Returns</a> chapter), the <b>business day convention</b> (if a payment date falls on a holiday, it moves to the next business day) and who calculates the payments (the <i>calculation agent</i>, usually the bank). With this the contract is concluded.</p></li>
  <li><b>Confirmation</b><span class="who">bank → company, in writing</span><p>The bank sends a written <i>confirmation</i> with all the parameters, which the company checks and confirms. This document, together with the master agreement, forms the full contract. If there is a discrepancy, it has to come to light now, not at the first payment.</p></li>
  <li><b>The bank hedges itself</b><span class="who">bank → interbank market</span><p>The bank does not want to hold interest rate risk, so it enters into an opposite swap with another bank (or aggregates several smaller deals): there it pays fixed, for example 6.12%. Between the two swaps the bank earns the difference (here 8 basis points) without interest rate risk. All it is left with is the credit risk of the counterparties.</p></li>
  <li><b>Central clearing and collateral</b><span class="who">banks → central counterparty</span><p>After the 2008 crisis the G20 (2009) required standardised swaps to be cleared through a <i>central counterparty (CCP)</i>, for example LCH SwapClear. In the EU this is prescribed by the EMIR regulation, in the USA by the Dodd–Frank Act. The CCP steps in between the two banks and becomes the counterparty of both. It revalues the swaps daily and collects <b>variation margin</b> from the losing party, and in addition holds <b>initial margin</b> from both. In this way the default of one bank does not bring down its counterparties. Smaller companies are exempt from this; their swaps remain bilateral, often without collateral, so the bank asks for a higher spread.</p></li>
  <li><b>Reporting</b><span class="who">both parties, on the business day after the trade</span><p>In the EU every derivative transaction has to be reported to a <i>trade repository</i> so that supervisors can see systemic risks. For this the company also needs a legal entity identifier (LEI code).</p></li>
  <li><b>During the life of the swap</b><span class="who">for 5 years, quarterly</span><p>At the start of every interest period the current 3-month BUBOR is fixed, at the end of the period both legs are computed, and only the difference is paid. The bank sends a notice of the amounts beforehand. The company's accounts carry the swap at market value, and if it applies hedge accounting, it presents the swap together with the loan.</p></li>
  <li><b>Closing</b><span class="who">maturity or early termination</span><p>A swap normally ends at maturity. If the company repays the loan earlier, it has to close the swap too: one party then pays the other the current market value of the swap (computed by the <a href="#sw-ertek">bond method</a>). If rates have fallen since the trade, the company paying fixed has to pay. Other possibilities are entering into an offsetting swap or transferring the contract to a third party (<i>novation</i>).</p></li>
</ol>
<p>The parties and the flows between them in one figure. The company deals only with its own bank; the bank passes on the risk, and the interbank swaps are cleared by the central counterparty:</p>
<div class="deal" data-deal="struct"></div>
</section>

<section class="sec" id="sw-tipusok">
<h2><span class="num">3</span>Types of swaps in pictures</h2>
<p>The word “swap” only means that two parties exchange cash flows according to a rule fixed in advance. What they exchange can differ greatly. In the figures below the arrows show the path of the money; the blue and the green arrow are the two legs.</p>

<div class="dtype"><h4>Interest rate swap: fixed for floating<small>plain vanilla interest rate swap</small></h4>
<div class="deal" data-deal="t-irs"></div>
<p>The most common swap. One party pays a fixed rate, the other a reference rate (BUBOR, EURIBOR, €STR, SOFR). No principal is exchanged and the payments are netted. Its variants are the <b>amortising swap</b> (the notional falls along with the repayment of the loan), the <b>forward starting swap</b> (it starts later) and the <b>step-up swap</b> (the fixed rate rises along a schedule set in advance).</p>
<div class="meta"><span>Exchange of principal: <b>none</b></span><span>Used by: <b>companies to hedge loans, banks to manage their balance sheet</b></span><span>Risk: <b>interest rate</b></span></div></div>

<div class="dtype"><h4>Basis swap: one floating rate for another<small>floating-for-floating swap</small></h4>
<div class="deal" data-deal="t-basis"></div>
<p>Both legs are floating but linked to different references: for example 3-month BUBOR against 6-month BUBOR, or EURIBOR against €STR. A small spread (the basis) is added to one of the legs, because the two rates do not move in exactly the same way. It is used by banks that lend at a rate linked to one index but are funded at a rate linked to another.</p>
<div class="meta"><span>Exchange of principal: <b>none</b></span><span>Used by: <b>banks</b></span><span>Risk: <b>divergence of two rate indices</b></span></div></div>

<div class="dtype"><h4>Overnight indexed swap<small>OIS</small></h4>
<div class="deal" data-deal="t-ois"></div>
<p>The floating leg is the compounded value of the daily (overnight) interbank rates over the period (€STR in euros, SOFR in dollars, HUFONIA in forints). Because the overnight rate depends almost only on the central bank's policy rate, the OIS rate shows the market's expectations of the policy rate, and today it is used to discount collateralised derivatives.</p>
<div class="meta"><span>Exchange of principal: <b>none</b></span><span>Used by: <b>banks, for measuring policy rate expectations</b></span><span>Risk: <b>path of the policy rate</b></span></div></div>

<div class="dtype"><h4>Currency swap (exchange of interest and principal in two currencies)<small>cross-currency swap</small></h4>
<div class="deal" data-deal="t-ccs"></div>
<p>Interest computed in two currencies is exchanged, and so is the principal: it is handed over at the start and returned at the end, at the same exchange rate. The legs can be fixed–fixed, fixed–floating or floating–floating. A typical use: a Hungarian company issues a dollar bond because it is cheaper there, but it needs forints; with the swap it turns the bond into a forint liability. We go through it step by step <a href="#sw-deviza">in the currency swap section</a>.</p>
<div class="meta"><span>Exchange of principal: <b>yes, at the start and at the end</b></span><span>Used by: <b>companies, governments and banks with foreign currency debt</b></span><span>Risk: <b>exchange rate and two interest rates</b></span></div></div>

<div class="dtype"><h4>Foreign exchange swap (short-term)<small>FX swap</small></h4>
<div class="deal-grid"><div class="deal" data-deal="t-fxs"></div><div class="deal" data-deal="t-fxs2"></div></div>
<p>Similar in name but a different product: a spot purchase of foreign currency and, concluded at the same time, a forward sale back. There are no interest payments in between; the interest rate differential of the two currencies appears in the forward exchange rate (according to <a href="#/bnp/kifizetes">covered interest rate parity</a>). In essence it is a collateralised loan in another currency. Banks use it for daily liquidity management, and through FX swap tenders the Hungarian central bank (MNB) provides banks with forint or foreign currency liquidity.</p>
<div class="meta"><span>Exchange of principal: <b>yes, at the start and at the end, at different exchange rates</b></span><span>Term: <b>typically from 1 day to 1 year</b></span><span>Risk: <b>interest rate differential, counterparty risk</b></span></div></div>

<div class="dtype"><h4>Equity swap<small>total return swap</small></h4>
<div class="deal" data-deal="t-trs"></div>
<p>One party pays the total return of a share or an index (price change plus dividend; if the price falls, it receives the difference), the other pays a floating rate plus a spread. The party receiving the return is economically in the position of having bought the share on credit, but does not have to buy it. It is therefore suitable for leverage and also for building hidden positions: the collapse of the Archegos fund in 2021 caused banks losses of more than 10 billion dollars through such swaps.</p>
<div class="meta"><span>Exchange of principal: <b>none</b></span><span>Used by: <b>hedge funds, banks</b></span><span>Risk: <b>share price, counterparty risk</b></span></div></div>

<div class="dtype"><h4>Commodity swap<small>fixed price for average market price</small></h4>
<div class="deal" data-deal="t-cmd"></div>
<p>The fixed price of a commodity (oil, jet fuel, gas, electricity, wheat) is exchanged for the average market price, for a given quantity. An airline pays the bank a fixed price and receives the average market price; it still buys the jet fuel from the supplier at the market price, but the two together give a fixed fuel cost. No physical commodity changes hands in the swap; only the difference is settled.</p>
<div class="meta"><span>Exchange of principal: <b>none (price difference only)</b></span><span>Used by: <b>airlines, energy companies, producers</b></span><span>Risk: <b>commodity price</b></span></div></div>

<div class="dtype"><h4>Credit default swap<small>CDS</small></h4>
<div class="deal" data-deal="t-cds"></div>
<p>The protection buyer pays a regular fee (the CDS spread, in basis points); if the reference entity (a company or a government) defaults, the seller compensates the loss: the difference between the face value and the recovery value. It is a swap in name but economically it is credit insurance. The CDS spread is the market's measure of default risk; the 5-year CDS spread on Hungary, for example, is quoted as an indicator of the country's risk. Credit risk is covered in detail in the Financial Risk Management course.</p>
<div class="meta"><span>Exchange of principal: <b>the seller pays only on default</b></span><span>Used by: <b>banks, bond investors, speculators</b></span><span>Risk: <b>credit (default)</b></span></div></div>
</section>

<section class="sec" id="sw-komp">
<h2><span class="num">4</span>Comparative advantage: why is it worth it for both parties?</h2>
<p>The classic practice problem: two companies have access to fixed and floating loans on different terms, and each would like the “other kind”. One of them may get cheaper loans in both markets (absolute advantage), but not by the same amount in the two markets. It should borrow where its <b>relative</b> advantage is larger, and the other company where its disadvantage is smaller. The swap then converts the interest of both into the desired form.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The total saving</span>$$G = (A_{\text{float}} - B_{\text{float}}) - (A_{\text{fixed}} - B_{\text{fixed}})$$<p class="small">The difference between the two rate differentials. If it is positive, A has a comparative advantage in the fixed-rate market.</p></div>
  <div class="fcard"><span class="flabel">Sharing</span>$$G = \text{bank commission} + \text{A's gain} + \text{B's gain}$$<p class="small">The parties share what remains after the commission in the proportion given in the problem.</p></div>
</div>
<div class="viz" id="viz-comp"></div>
</section>

<section class="sec" id="sw-deviza">
<h2><span class="num">5</span>Currency swap</h2>
<p>In a currency swap interest payments computed in two different currencies are exchanged, and the principal is exchanged as well: at the start each party hands over its own currency and gets it back at the end. The logic of comparative advantage is the same as for an interest rate swap, only the two markets are “forint and dollar” instead of “fixed and floating”. With the “Currency swap” button in the previous chart you can switch to the data of the practice problem (A: forint 8%, dollar 2%; B: forint 10%, dollar 1%; commission 60 basis points).</p>
<div class="tiles">
  <div class="tile t1"><b>The exchange rate risk</b><p>If the bank receives forints from one company and pays dollars to the other, its margin arises in two currencies, and moves in the forint–dollar exchange rate change it. In the problem the bank takes this risk, and each company pays and receives in the currency it wants.</p></div>
  <div class="tile t2"><b>Valuation</b><p>A currency swap is also the difference between two bonds, but the two bonds are in different currencies. We discount each with the yield curve of its own currency and then convert them to a common currency at today's spot exchange rate.</p></div>
</div>
<h3>The three phases of a currency swap in pictures</h3>
<p>The path of the money in the deal of the practice problem (our company exchanged 950 thousand euros and 850 thousand dollars, with 4% euro and 6% dollar interest, for 4 years). The company initially gives euros and receives dollars, so each year it receives the euro interest and pays the dollar interest, and at the end the principals are exchanged back in the same amounts.</p>
<div class="deal-grid"><div class="deal" data-deal="ccs-1"></div><div class="deal" data-deal="ccs-2"></div><div class="deal" data-deal="ccs-3"></div></div>
<p>The same on a timeline, from the company's point of view (in thousands; arrow up: receives, down: pays). It is easy to see that the euro leg is the cash flow of a euro bond bought, and the dollar leg that of a dollar bond issued:</p>
<div class="deal" data-deal="ccs-cf"></div>
<details class="derive"><summary>Worked example: the value of a currency swap after two years (practice problem)</summary>
<p>Two years ago our company entered into a four-year currency swap: each year it receives 4% interest on 950 thousand euros and pays 6% interest on 850 thousand dollars. At the time of the trade the present value of all cash flows was the face value, so the curves were then flat at 4% (euro) and 6% (dollar). Today, immediately after the interest payment, the euro curve is at 2% and the dollar curve at 3%. Today's exchange rate is the forward rate for today that was quoted two years ago.</p>
<p><b>1. The spot rate at the time of the trade and the forward rate for today.</b> At the time of the trade the two legs had equal value, so $S_0 = 850/950 = 0.8947$ dollars per euro. By covered interest rate parity the two-year forward exchange rate is:</p>
$$F_{0,2} = S_0\Big(\frac{1.06}{1.04}\Big)^2 = 0.8947\cdot 1.0388 = 0.9295\ \$/€$$
<p><b>2. The euro leg (received) as a bond, discounted at 2%.</b> Interest of $38$ thousand euros each year, plus the principal at the end:</p>
$$B_€ = \frac{38}{1.02} + \frac{988}{1.02^2} = 37.25 + 949.64 = 986.89\ \text{EUR thousand}$$
<p><b>3. The dollar leg (paid), discounted at 3%:</b></p>
$$B_\$ = \frac{51}{1.03} + \frac{901}{1.03^2} = 49.51 + 849.28 = 898.79\ \text{thousand USD}$$
<p><b>4. The value of the position in euros:</b> we convert the dollar leg at today's exchange rate.</p>
$$V = 986.89 - \frac{898.79}{0.9295} = 986.89 - 966.98 = 19.90\ \text{EUR thousand}$$
<p>The position shows a gain. In its own currency the dollar leg paid rose more (by 5.7%) than the euro leg received (by 3.9%), but the dollar weakened by 3.9% against the euro in the meantime (from 0.8947 to 0.9295 dollars per euro), so in euros the liability grew less than the asset.</p>
</details>
</section>

<section class="sec" id="sw-ertek">
<h2><span class="num">6</span>Valuation with the bond method</h2>
<p>The position of the fixed payer is as if it had issued a fixed rate bond (which it pays) and bought a floating rate bond (which it receives). The value of the swap is the difference between the prices of the two bonds. For the value of the floating bond the next, already fixed payment is enough, because after it the bond is again worth its face value.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fixed rate bond</span>$$B_{\text{fixed}} = \sum_{k} \frac{c\,N}{(1+r)^{t_k}} + \frac{N}{(1+r)^{t_n}}$$</div>
  <div class="fcard"><span class="flabel">Floating rate bond</span>$$B_{\text{floating}} = \frac{N + N\,L_{\text{fixed}}}{(1+r)^{t_1}}$$</div>
</div>
<div class="viz" id="viz-value"></div>
<p>The value of a swap concluded now is zero. Later, as interest rates move, its value drifts away from zero: if rates rise, the price of the fixed bond falls more (its duration is longer) than that of the floating bond, so the <b>fixed payer gains</b>. A pay-fixed swap is therefore a hedge against rising interest rates.</p>
</section>

<section class="sec" id="sw-rata">
<h2><span class="num">7</span>The swap rate and the yield curve</h2>
<p>At the time of the contract the fixed rate (the swap rate) is set so that the value of the swap is zero. The swap rates for different maturities form the <b>swap curve</b>, one of the most important yield curves of the market: banks price fixed-rate loans off it.</p>
<div class="fcard wide"><span class="flabel">Swap rate (annual payments)</span>$$c_n = \frac{1 - P(n)}{\sum_{k=1}^{n} P(k)}$$</div>
<div class="viz" id="viz-rate"></div>
</section>

<section class="sec" id="sw-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “In an interest rate swap the notional principal is exchanged too.”</b><p class="ok">✓ In an interest rate swap only the interest payments are exchanged (netted); the exchange of principal is a feature of currency swaps.</p></div>
  <div class="bad"><b>✗ “A swap is worth it because one party is cheaper everywhere.”</b><p class="ok">✓ Absolute advantage is not enough; the gain comes from the <i>difference</i> between the two rate differentials (comparative advantage).</p></div>
  <div class="bad"><b>✗ “The value of the floating bond is always the face value.”</b><p class="ok">✓ Only on the fixing date. In between it is the discounted value of the next, already fixed payment plus the face value.</p></div>
  <div class="bad"><b>✗ “When interest rates rise, the fixed payer loses.”</b><p class="ok">✓ It gains: the value of the fixed leg it pays falls, while that of the floating leg it receives hardly changes.</p></div>
  <div class="bad"><b>✗ “The gain from a swap is free money.”</b><p class="ok">✓ Partly it is a rearrangement of credit risk: the bank can reprice a floating-rate loan, but not a fixed-rate one.</p></div>
</div>
</section>

<section class="sec" id="sw-quiz">
<h2><span class="num">9</span>Practice questions (based on the BNP problem set)</h2>
<div class="quiz">
<details><summary>A: fixed 10%, floating B+1.4%. B: fixed 9.7%, floating B+0.7%. A would like floating, B would like fixed. Design a swap with a commission of 10 bp that is equally attractive to both.</summary>
<div class="ans">Differentials: fixed $0.3\%$, floating $0.7\%$, so A has a comparative advantage in the fixed-rate market. Total gain $0.7 - 0.3 = 0.4\%$, after the commission $0.3\%$, each party $0.15\%$. A borrows at fixed 10%, B at floating B+0.7%. Final cost: A: B+1.25%, B: 9.55%. One possible swap: the bank pays A 10%, A pays the bank B+1.25%; B pays the bank 9.55%, the bank pays B B+0.7%. The bank: $(9.55 - 10) + (1.25 - 0.7) = 0.10\%$.</div></details>
<details><summary>Interest rate swap: 3% fixed is exchanged for floating each year, the remaining term is 2.25 years, the next floating payment (due in a quarter of a year) was fixed 9 months ago at 5%, and the effective curve is flat at 2%. What is the swap worth to the fixed payer (per face value of 100)?</summary>
<div class="ans">$B_{\text{float}} = 105/1.02^{0.25} = 104.48$. $B_{\text{fixed}} = 3/1.02^{0.25} + 3/1.02^{1.25} + 103/1.02^{2.25} = 104.42$. Value: $104.48 - 104.42 = +0.06$.</div></details>
<details><summary>A: forint 8%, dollar 2%. B: forint 10%, dollar 1%. A would like dollars, B would like forints. Commission 60 bp, equal sharing, the bank bears the exchange rate risk.</summary>
<div class="ans">In forints A is cheaper by $2\%$, in dollars it is dearer by $1\%$: A has a comparative advantage in the forint market. Gain $2 + 1 = 3\%$, after the commission $2.4\%$, each party $1.2\%$. A borrows forints at 8%, B borrows dollars at 1%. Final cost: A in dollars $2 - 1.2 = 0.8\%$, B in forints $10 - 1.2 = 8.8\%$.</div></details>
<details><summary>In the currency swap example (we receive 4% on 950 thousand euros, pay 6% on 850 thousand dollars, 2 years are left, the euro curve is at 2%, the dollar curve at 3%), what is the position worth in euros?</summary>
<div class="ans">About 19.9 thousand euros (see the worked example in the Currency swap section).</div></details>
<details><summary>Interest rates rise unexpectedly. Who gains: the fixed payer or the fixed receiver?</summary>
<div class="ans">The fixed payer. The price of the fixed bond (which it has “issued”) falls, while the price of the floating bond returns to the face value at the next fixing.</div></details>
<details><summary>What is the value of a swap concluded now at the market swap rate?</summary>
<div class="ans">Zero: the swap rate is chosen precisely so that the fixed and the floating leg have equal value.</div></details>
</div>
</section>
`;

  // eltérő előjelű sáv (a nulla középen), a .dbar stílusokkal
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / mx * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- 1. Pénzáramlások ----------
  function vizFlows(root) {
    const f = frame(root, 'Net cash flows of a 5-year interest rate swap from the fixed payer\'s point of view', 'Notional 100, annual payments. The floating rate is fixed at the start of each year and paid at the end of the year.');
    const c = slider(f.ctr, { label: 'Fixed rate c', min: 0.01, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const L0 = slider(f.ctr, { label: 'Initial floating rate', min: 0.01, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const dL = slider(f.ctr, { label: 'Change per year', min: -0.015, max: 0.015, step: 0.0025, value: 0.005, format: v => (v >= 0 ? '+' : '') + p2(v) }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.plot.appendChild(bars);
    function upd() {
      const L = [0, 1, 2, 3, 4].map(k => Math.max(0, L0.value + k * dL.value)), cf = L.map(l => 100 * (l - c.value)), tot = cf.reduce((a, b) => a + b, 0);
      const mx = Math.max(...cf.map(Math.abs), Math.abs(tot), 0.5);
      bars.innerHTML = cf.map((v, k) => dbar(`Year ${k + 1} (L = ${p2(L[k])})`, v, mx, (v >= 0 ? '+' : '') + n2(v))).join('') + dbar('Total (undiscounted)', tot, mx, (tot >= 0 ? '+' : '') + n2(tot), true);
      f.out.innerHTML = `<span>Green (positive) bar: the fixed payer receives; orange: it pays.</span>`;
      explain(f.calc, null, [
        ['The interest of the first year is known at the time of the contract, because it is fixed at the start of the year. The fixed payer receives this much on the floating leg and pays this much on the fixed leg:', String.raw`\text{receives: } 100\cdot ${Pc(L[0])} = ${F(100 * L[0])}, \qquad \text{pays: } 100\cdot ${Pc(c.value)} = ${F(100 * c.value)}`],
        ['The two payments are netted, and only the difference is transferred:', String.raw`CF_1 = 100\,(L_0 - c) = 100\,(${Pc(L[0])} - ${Pc(c.value)}) = ${F(cf[0])}`],
        [`The floating rate of the later years is not known today. The chart shows what happens if it changes by ${p2(dL.value)} each year. In year 5:`, String.raw`CF_5 = 100\,(${Pc(L[4])} - ${Pc(c.value)}) = ${F(cf[4])}`],
        [tot > 0 ? 'Overall the fixed payer gains, because the floating rates are on average above the fixed rate. This is why a pay-fixed swap protects against rising rates.'
          : tot < 0 ? 'Overall the fixed payer pays more, because the floating rates stay on average below the fixed rate. When rates fall, the fixed receiver is better off.'
          : 'The net payments add up to zero: the average of the floating rates is exactly the fixed rate.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Komparatív előny (kamat- és devizaswap) ----------
  function vizComp(root) {
    const f = frame(root, 'Designing a swap from comparative advantage', 'A would like a floating (in the currency swap a dollar) loan, B a fixed (forint) loan. With the sliders you can set the loan rates, the commission and the sharing of the gain.');
    let mode = 'interest';
    const modes = { interest: { X: 'fixed', Y: 'floating', fy: v => 'B+' + p2(v), fx: p2, v: [0.10, 0.014, 0.097, 0.007, 0.001] },
      currency: { X: 'forint', Y: 'dollar', fy: p2, fx: p2, v: [0.08, 0.02, 0.10, 0.01, 0.006] } };
    const btns = document.createElement('div'); btns.className = 'controls';
    [['interest', 'Interest rate swap (problem 1)'], ['currency', 'Currency swap (problem 7)']].forEach(([k, l]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l;
      b.addEventListener('click', () => { mode = k; const m = modes[k]; [ax, ay, bx, by, fee].forEach((s, i) => { s.value = m.v[i]; });
        const lab = k === 'interest' ? ['A: fixed rate', 'A: floating (BUBOR + spread)', 'B: fixed rate', 'B: floating (BUBOR + spread)'] : ['A: forint loan rate', 'A: dollar loan rate', 'B: forint loan rate', 'B: dollar loan rate'];
        [ax, ay, bx, by].forEach((s, i) => { s.label = lab[i]; }); upd(); }); btns.appendChild(b);
    });
    f.ctr.before(btns);
    const ax = slider(f.ctr, { label: 'A: fixed rate', min: 0.005, max: 0.15, step: 0.001, value: 0.10, format: p2 }, upd);
    const ay = slider(f.ctr, { label: 'A: floating (BUBOR + spread)', min: 0, max: 0.05, step: 0.001, value: 0.014, format: v => (mode === 'interest' ? 'B+' : '') + p2(v) }, upd);
    const bx = slider(f.ctr, { label: 'B: fixed rate', min: 0.005, max: 0.15, step: 0.001, value: 0.097, format: p2 }, upd);
    const by = slider(f.ctr, { label: 'B: floating (BUBOR + spread)', min: 0, max: 0.05, step: 0.001, value: 0.007, format: v => (mode === 'interest' ? 'B+' : '') + p2(v) }, upd);
    const fee = slider(f.ctr, { label: 'Bank commission', min: 0, max: 0.01, step: 0.0005, value: 0.001, format: v => num(0)(v * 1e4) + ' bp' }, upd);
    const sh = slider(f.ctr, { label: 'A\'s share of the gain', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const box = document.createElement('div'); box.className = 'swapflow'; f.plot.appendChild(box);
    function upd() {
      const m = modes[mode], fy = m.fy, fx = m.fx;
      const dX = ax.value - bx.value, dY = ay.value - by.value, G = dY - dX, net = G - fee.value;
      if (net <= 0) {
        box.innerHTML = `<p><b>There is no gain to share.</b> ${G <= 0 ? `A does not have its comparative advantage in the first (${m.X}) market, so it should simply take the desired loan directly.` : 'The commission takes away the whole gain.'}</p>`;
        f.out.innerHTML = `<span>Total gain: <b>${p2(G)}</b></span>`;
        explain(f.calc, null, [
          ['The two rate differentials (A minus B) in the two markets:', String.raw`\Delta_{\text{${m.X}}} = ${Pc(ax.value)} - ${Pc(bx.value)} = ${Pc(dX)}, \qquad \Delta_{\text{${m.Y}}} = ${Pc(dY)}`],
          ['The total gain is the difference between the two differentials. If this is not larger than the commission, the swap is not worth it:', String.raw`G = ${PP(dY)} - ${PP(dX)} = ${Pc(G)}`],
        ]);
        return;
      }
      const gA = sh.value * net, gB = net - gA, costA = ay.value - gA, costB = bx.value - gB;
      const yA = fy(costA), yB = fy(by.value);
      box.innerHTML = `<div class="sf-party"><b>Company A</b><small>borrows: ${m.X} ${fx(ax.value)}</small><small>final: ${m.Y} ${yA}</small></div>
        <div class="sf-arrows"><span>→ ${m.Y} ${yA}</span><span>← ${m.X} ${fx(ax.value)}</span></div>
        <div class="sf-party bank"><b>Bank</b><small>commission: ${num(0)(fee.value * 1e4)} bp</small></div>
        <div class="sf-arrows"><span>← ${m.X} ${fx(costB)}</span><span>→ ${m.Y} ${yB}</span></div>
        <div class="sf-party"><b>Company B</b><small>borrows: ${m.Y} ${yB}</small><small>final: ${m.X} ${fx(costB)}</small></div>`;
      f.out.innerHTML = `<span>Total gain: <b>${p2(G)}</b></span><span>A gains: <b>${p2(gA)}</b></span><span>B gains: <b>${p2(gB)}</b></span>`;
      explain(f.calc, null, [
        [`First the rate differentials: how much dearer A is than B in each market (for the ${m.Y} loan we compare ${mode === 'interest' ? 'the spreads over BUBOR' : 'the interest rates'}):`, String.raw`\Delta_{\text{${m.X}}} = ${Pc(ax.value)} - ${Pc(bx.value)} = ${Pc(dX)}, \qquad \Delta_{\text{${m.Y}}} = ${Pc(ay.value)} - ${Pc(by.value)} = ${Pc(dY)}`],
        [`A's disadvantage is smaller (or its advantage larger) in the ${m.X} market, so that is where its comparative advantage lies: A should take a ${m.X} loan and B a ${m.Y} loan, even though each would like the other kind. The total saving is the difference between the two differentials:`, String.raw`G = \Delta_{\text{${m.Y}}} - \Delta_{\text{${m.X}}} = ${Pc(dY)} - ${PP(dX)} = ${Pc(G)}`],
        ['What remains after the bank\'s commission is shared by the parties:', String.raw`${Pc(G)} - ${Pc(fee.value)} = ${Pc(net)} \;\Rightarrow\; A: ${Pc(gA)}, \quad B: ${Pc(gB)}`],
        [`The final cost is what they would pay without the swap minus their gain. A: ${m.Y} ${yA}, B: ${m.X} ${fx(costB)}.`, mode === 'interest' ? String.raw`A: (\text{B}+${Pc(ay.value)}) - ${Pc(gA)} = \text{B}+${Pc(costA)}, \qquad B: ${Pc(bx.value)} - ${Pc(gB)} = ${Pc(costB)}` : String.raw`A: ${Pc(ay.value)} - ${Pc(gA)} = ${Pc(costA)}, \qquad B: ${Pc(bx.value)} - ${Pc(gB)} = ${Pc(costB)}`],
        ['One possible structure of the swap: the bank pays each company exactly the interest of the loan it has taken (so that the company can pass it on to its lender), and in return receives its final cost from it. Check: A\'s net cost is the interest on the loan, minus what it receives from the bank, plus what it pays to the bank.', String.raw`A: ${Pc(ax.value)} - ${Pc(ax.value)} + ${mode === 'interest' ? String.raw`(\text{B}+${Pc(costA)})` : Pc(costA)} \;\checkmark`],
        ['The bank\'s gain is the difference between the interest received and paid on the two legs, which is exactly the commission:', String.raw`(${Pc(costB)} - ${Pc(ax.value)}) + (${Pc(costA)} - ${Pc(by.value)}) = ${Pc(fee.value)}`],
        ...(mode === 'currency' ? [['In a currency swap the bank\'s two margins arise in two currencies (one in forints, the other in dollars), so the bank\'s gain depends on the exchange rate: it bears the exchange rate risk.', null]] : []),
      ]);
    }
    upd();
  }

  // ---------- 4. Értékelés kötvénymódszerrel ----------
  function vizValue(root) {
    const f = frame(root, 'Value of an interest rate swap to the fixed payer (bond method)', 'Notional 100, annual payments, flat effective yield curve. Default setting: the practice problem (3% fixed, 2.25 years, next payment fixed at 5%, curve at 2%).');
    const c = slider(f.ctr, { label: 'Fixed rate c', min: 0, max: 0.1, step: 0.0025, value: 0.03, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Level of the yield curve r', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const L = slider(f.ctr, { label: 'Next floating rate already fixed', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const tau = slider(f.ctr, { label: 'Time to next payment (years)', min: 0.05, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Number of payments after that', min: 0, max: 8, step: 1, value: 2, format: v => v }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const ts = Array.from({ length: n.value + 1 }, (_, k) => tau.value + k), d = t => Math.pow(1 + r.value, -t);
      const fixPV = ts.map((t, k) => (100 * c.value + (k === n.value ? 100 : 0)) * d(t)), Bfix = fixPV.reduce((a, b) => a + b, 0);
      const Bfl = (100 + 100 * L.value) * d(tau.value), V = Bfl - Bfix, mx = Math.max(Bfix, Bfl);
      bars.innerHTML = [['Floating bond (we receive)', Bfl], ['Fixed bond (we pay)', Bfix]].map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><span class="hb-v">${n2(v)}</span></div>`).join('');
      f.out.innerHTML = `<span>Value of the swap to the fixed payer: <b>${(V >= 0 ? '+' : '') + n3(V)}</b></span><span>to the fixed receiver: <b>${(-V >= 0 ? '+' : '') + n3(-V)}</b></span>`;
      const show = n.value <= 3 ? ts.map((t, k) => k) : [0, 1, n.value];
      const terms = show.map((k, j) => (j === 2 && n.value > 3 ? '\\dots + ' : '') + String.raw`\frac{${F(100 * c.value + (k === n.value ? 100 : 0))}}{${F(1 + r.value, 4)}^{${F(ts[k], 2)}}}`).join(' + ');
      explain(f.calc, null, [
        [`The next payment of the floating leg has already been fixed: ${p2(L.value)} interest on the principal of 100. After it the floating bond would again be worth its face value, so we treat it as if we also received the principal at the next payment:`, String.raw`B_{\text{floating}} = \frac{100 + 100\cdot ${Pc(L.value)}}{${F(1 + r.value, 4)}^{${F(tau.value)}}} = \frac{${F(100 + 100 * L.value)}}{${F(Math.pow(1 + r.value, tau.value), 4)}} = ${F(Bfl, 3)}`],
        [`The fixed leg is an ordinary bond: ${n.value + 1} coupons of ${n2(100 * c.value)} each (${n2(tau.value)} years until the first, then annually), with the principal together with the last:`, String.raw`B_{\text{fixed}} = ${terms} = ${F(Bfix, 3)}`],
        ['The fixed payer receives floating and pays fixed, so the value of the swap to it is:', String.raw`V = B_{\text{floating}} - B_{\text{fixed}} = ${F(Bfl, 3)} - ${F(Bfix, 3)} = ${F(V, 3)}`],
        [V > 0 ? 'Positive: the swap is an asset for the fixed payer, because the floating leg it receives is worth more today than the fixed leg it pays. If the market interest rate (r) rose, the price of the fixed bond would fall, and the value of the swap would increase further.'
          : V < 0 ? 'Negative: the swap is a liability for the fixed payer, because the fixed leg it pays is worth more today than the floating leg it receives. This is typically the case if the fixed rate (c) is above today\'s market level.' : 'Exactly zero: the two legs have equal value.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Swapráta a hozamgörbéből ----------
  function vizRate(root) {
    const f = frame(root, 'Spot yield curve and the par swap rates computed from it', 'Effective spot curve: r(t) = short + (long − short)·(1 − e^(−t/3)).');
    const a = slider(f.ctr, { label: 'Short rate', min: 0, max: 0.1, step: 0.0025, value: 0.03, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Long − short', min: -0.04, max: 0.04, step: 0.0025, value: 0.02, format: v => (v >= 0 ? '+' : '') + p2(v) }, upd);
    const T = slider(f.ctr, { label: 'Swap maturity', min: 1, max: 10, step: 1, value: 5, format: v => v + ' years' }, upd);
    function upd() {
      const r = t => a.value + b.value * (1 - Math.exp(-t / 3)), P = t => Math.pow(1 + r(t), -t);
      const spot = [], sw = [];
      for (let k = 1; k <= 10; k++) { spot.push([k, r(k)]); let s = 0; for (let j = 1; j <= k; j++) s += P(j); sw.push([k, (1 - P(k)) / s]); }
      const Tv = T.value, Ps = Array.from({ length: Tv }, (_, j) => P(j + 1)), sumP = Ps.reduce((x, y) => x + y, 0), c = (1 - Ps[Tv - 1]) / sumP;
      const all = spot.concat(sw).map(q => q[1]);
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, 10], label: 'Maturity (years)', format: num(0) },
        y: { domain: [Math.min(0, ...all), Math.max(...all) + 0.01], label: 'Yield', format: p1 },
        legend: [{ label: 'Spot (effective)', color: C1 }, { label: 'Par swap rate', color: C2 }],
        series: [{ type: 'line', data: spot, color: C1, name: 'Spot' }, { type: 'line', data: sw, color: C2, dash: '6 4', name: 'Swap rate' },
          { type: 'points', data: [[Tv, c]], color: C2, r: 7, name: 'Selected swap' }],
        labels: [{ x: Tv, y: c, text: `${Tv}-year: ${p2(c)}`, bold: true }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${p[0]} years: ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>${Tv}-year swap rate: <b>${p2(c)}</b></span><span>${Tv}-year spot: <b>${p2(r(Tv))}</b></span>`;
      const show = Tv <= 4 ? Ps.map((_, j) => j) : [0, 1, Tv - 1];
      explain(f.calc, null, [
        ['First we compute the discount factor for every payment date from the spot rate:', String.raw`${show.map((j, i) => (i === 2 && Tv > 4 ? '\\dots,\\ ' : '') + `P(${j + 1}) = ${F(1 + r(j + 1), 4)}^{-${j + 1}} = ${F(Ps[j], 4)}`).join(',\\ ')}`],
        ['The sum of the discount factors shows what a fixed interest payment of 1 forint a year is worth today over the full term of the swap (the “annuity factor”):', String.raw`\sum_{k=1}^{${Tv}} P(k) = ${F(sumP, 4)}`],
        ['The swap rate is the fixed rate at which the fixed bond (coupons plus principal) is worth exactly its face value, that is, at which the value of the swap is zero:', String.raw`c_{${Tv}} = \frac{1 - P(${Tv})}{\sum P(k)} = \frac{1 - ${F(Ps[Tv - 1], 4)}}{${F(sumP, 4)}} = ${Pc(c)}`],
        [Math.abs(b.value) < 1e-9 ? 'With a flat curve the swap rate equals the level of the curve for every maturity, because the coupon of a par bond is then equal to the yield.'
          : b.value > 0 ? 'With a rising curve the swap rate stays below the spot rate, because the early coupons are discounted at the lower short rates: the swap rate is a kind of weighted average of the spot rates.'
          : 'With a falling curve the swap rate is above the spot rate, because the early, higher rates count too.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/swap'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        Bfix: ['Value of the fixed bond', 'The present value of the payments of the fixed leg (coupons and principal).'],
        Bfl: ['Value of the floating bond', 'The value of the floating leg: the face value on a fixing date; in between the present value of the next fixed payment plus the face value.'],
        V: ['Value of the swap (V)', 'The difference between the values of the leg received and the leg paid.'],
        N: ['Notional principal (N)', 'The basis of the interest calculation; in an interest rate swap it does not change hands.'],
        c: ['Fixed rate, swap rate (c)', 'The annual rate paid on the fixed leg.'],
        L: ['Floating rate (L)', 'The reference rate fixed at the start of the period (e.g. BUBOR).'],
        delta: ['Period length (δ)', 'The length of the interest period in years (1 for annual payments).'],
        G: ['Total saving (G)', 'The difference between the two rate differentials; the gain that can be shared through the swap.'],
        Pk: ['Discount factor P(k)', 'Today\'s value of HUF 1 due in k years.'],
        tau: ['τ', 'The time until the next payment, in years.'],
      },
      symbols: [
        [String.raw`B_\{\\text\{fixed\}\}`, 'Bfix'], [String.raw`B_\{\\text\{float(?:ing)?\}\}`, 'Bfl'], [String.raw`V_\{\\text\{fixed payer\}\}`, 'V'],
        [String.raw`L_\{\\text\{fixed\}\}`, 'L'], [String.raw`L_\{k-1\}`, 'L'], [String.raw`\\delta`, 'delta'], [String.raw`\\tau`, 'tau'],
        [String.raw`P\((?:k|n|t)\)`, 'Pk'], [String.raw`c_n`, 'c'],
      ],
      terms: [
        ['swap rate', 'Swap rate', 'The fixed rate at which the value of a swap concluded now is zero; the par yield.'],
        ['notional', 'Notional principal', 'The basis for calculating interest; it is not exchanged in an interest rate swap.'],
        ['comparative advantage', 'Comparative advantage', 'A relative advantage: the disadvantage is smaller (the advantage larger) in one market than in the other.'],
        ['bond method', 'Bond method', 'The value of a swap is the difference between the prices of the two bonds corresponding to the leg received and the leg paid.'],
        ['fixed payer', 'Fixed payer', 'The party to the swap that pays the fixed leg and receives the floating leg.'],
        ['counterparty risk', 'Counterparty risk', 'The danger that the other party to the contract does not perform.'],
        ['covered interest rate parity', 'Covered interest rate parity', 'The forward exchange rate is the spot rate multiplied by the ratio of the interest factors of the two currencies.'],
        ['exchange rate risk', 'Exchange rate risk', 'The possibility of a loss from changes in the exchange rate.'],
        ['BUBOR', 'BUBOR', 'Budapest interbank offered rate: the reference rate of the forint.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizFlows(c.querySelector('#viz-flows')); vizComp(c.querySelector('#viz-comp')); vizValue(c.querySelector('#viz-value')); vizRate(c.querySelector('#viz-rate'));
      wireJumps(c);
    },
  };
})();
