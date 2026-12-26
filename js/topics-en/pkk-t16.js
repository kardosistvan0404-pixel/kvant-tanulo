/* English version of js/topics/pkk-t16.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normInv, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const N = normCdf;

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  // gyakorisági hisztogram lépcsős terület-adatsorként
  function histo(xs, lo, hi, bins) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0);
    xs.forEach(x => { let k = Math.floor((x - lo) / w); if (k === bins) k--; if (k >= 0 && k < bins) c[k]++; });
    const pts = []; c.forEach((n, k) => pts.push([lo + k * w, n], [lo + (k + 1) * w, n]));
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) };
  }
  // percentilis lineáris interpolációval (mint az Excel PERCENTILIS függvénye), rendezett tömbön
  function pctl(s, p) { const h = (s.length - 1) * p, i = Math.floor(h), fr = h - i; return i + 1 < s.length ? s[i] + fr * (s[i + 1] - s[i]) : s[i]; }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length); };
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
  // Cholesky-felbontás; ha a mátrix nem pozitív definit, a hibás sor indexét adja vissza
  function cholesky(A) {
    const n = A.length, L = A.map(() => new Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      if (i === j) { if (s <= 1e-12) return { ok: false, row: i, rest: s, L }; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
    }
    return { ok: true, L };
  }
  const ANN = 100 / 1.1 * 0.06 / (1 - Math.pow(1.06, -5)); // a beruházás évi annuitása (millió EUR)

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    erm: { w: 900, h: 330, aria: 'The top-down and bottom-up process of ERM',
      nodes: { B: party(450, 45, 'Board', 'risk appetite, risk policy', 'me', 270), R: party(450, 160, 'Risk management (CRO)', 'aggregation, limits, monitoring', 'ccp', 270),
        U1: party(130, 280, 'Business line A', 'for example lending', 'bank', 200), U2: party(450, 280, 'Business line B', 'for example treasury', 'bank', 200), U3: party(770, 280, 'Business line C', 'for example insurance', 'bank', 200) },
      edges: [{ from: 'B', to: 'R', label: 'appetite, objectives', color: 'c4', lane: -1 }, { from: 'R', to: 'B', label: 'risk profile', color: 'c1', lane: -1 },
        { from: 'R', to: 'U1', label: 'limits', color: 'c4', lane: -1 }, { from: 'U1', to: 'R', label: 'measured risk', color: 'c1', lane: -1 },
        { from: 'R', to: 'U3', label: 'limits', color: 'c4', lane: -1 }, { from: 'U3', to: 'R', label: 'measured risk', color: 'c1', lane: -1 },
        { from: 'R', to: 'U2', color: 'c4', lane: -1 }, { from: 'U2', to: 'R', color: 'c1', lane: -1 }],
      caption: 'According to Hull, ERM works from two directions. <b>Top-down</b> (orange): the board determines the risk appetite of the whole organisation, and risk management breaks this down into limits for the business lines. <b>Bottom-up</b> (blue): the business lines measure their own risks (VaR, credit risk, CFaR), risk management aggregates these together with the correlations between them, and reports back to the board whether the total risk profile fits into the appetite. Both directions are needed: the first gives the objective, the second the check.' },
    mdp: { w: 900, h: 250, aria: 'The snowball swap of Santander and Metro do Porto',
      nodes: { H: party(140, 105, 'Lenders', 'the existing loans of the railway', 'mkt', 190), M: party(450, 105, 'Metro do Porto', 'state-owned railway company', 'me', 220), S: party(770, 105, 'Santander', 'swappartner', 'bank', 180) },
      edges: [{ from: 'M', to: 'H', label: '4.76% interest', color: 'c2' }, { from: 'S', to: 'M', label: '4.76%', color: 'c3', lane: -1 }, { from: 'M', to: 'S', label: '1.76% + spread', color: 'c2', lane: -1 }],
      notes: [{ x: 450, y: 205, text: 'spread: 0 in the first two years, then each quarter: max[0; previous spread + 2·max(2% − R; 0) + 2·max(R − 6%; 0) − D]' }, { x: 450, y: 230, text: 'R: 3-month Euribor; D = 0.5% if 2% ≤ R ≤ 6%, otherwise 0' }],
      caption: 'Hull\'s Business Snapshot 24.2 (2007, a 14-year swap). Santander took over the 4.76% funding cost of the railway, and in return the railway paid 1.76% plus a spread. If Euribor stays between 2% and 6%, the spread does not grow, and the railway saves 3 percentage points a year. The spread, however, <b>accumulates</b>: every quarter twice the deviation outside the band is added to the spread of the previous quarter, and it falls only slowly (by 0.5 percentage points a quarter). By 2009 Euribor had fallen below 2%, and it stayed there for years; the spread grew to 40.6% by September 2013. It led to a lawsuit, and most similar deals were settled out of court.' },
    fwd: { w: 900, h: 260, aria: 'Hedging a receivable with a forward sale of foreign currency',
      nodes: { C: party(450, 55, 'British company', 'functional currency: GBP', 'me', 230), V: party(140, 195, 'American customer', 'USD 1 million, pays on 15 August', 'mkt', 250), B: party(760, 195, 'Bank', '2-month USD forward sale', 'bank', 240) },
      edges: [{ from: 'V', to: 'C', label: '1,000,000 USD', color: 'c3' }, { from: 'C', to: 'B', label: '1,000,000 USD', color: 'c2', lane: -1 }, { from: 'B', to: 'C', label: '793,651 GBP', color: 'c3', lane: -1 }],
      caption: 'The example of the lecture on corporate risk management. On 15 June the British company issues an invoice for 1 million dollars, due on 15 August. On that day the exchange rate is 1.25 USD/GBP, so a receivable of 800,000 pounds appears in the books. On the same day the company sells the dollars to its bank two months forward at 1.26: whatever the exchange rate is in August, it hands the customer\'s dollars over to the bank and receives 1,000,000 / 1.26 = 793,651 pounds. Hedging does not promise a gain but a <b>certain cash flow</b>.' },
    fwdcf: { type: 'cf', n: 2, w: 720, rowH: 118, left: 190, right: 150, ticks: ['15 June: invoice, forward', '07.15', '15 Aug: payment'],
      rows: [{ name: 'Receivable', sub: 'from the customer, USD', flows: [{ t: 2, v: 1, text: '+1,000,000 USD', color: 'c3' }] },
        { name: 'Forward', sub: 'sale at 1.26 USD/GBP', flows: [{ t: 2, v: -1, text: '−1,000,000 USD', color: 'c2', dx: -48 }, { t: 2, v: 0.79, text: '+793,651 GBP', color: 'c3', dx: 48 }] },
        { name: 'Combined', sub: 'the dollars cancel', flows: [{ t: 2, v: 0.79, text: 'GBP +793,651, certain', color: 'c1' }] }],
      caption: 'The same on a timeline. The dollar income and the dollar payment of the forward cancel each other, and only the fixed pound amount remains. The forward has no price today (it is concluded without any payment); the bank only uses up part of the counterparty limit (credit line) it has set for the company.' },
    swap: { w: 900, h: 300, aria: 'Synthetic forint funding from a euro loan and an FX swap',
      nodes: { C: party(450, 50, 'Hungarian company', 'needs forints', 'me', 220), L: party(150, 200, 'EUR lending bank', 'lends at the rate k_EUR', 'bank', 220), S: party(750, 200, 'Swappartner bank', 'EUR/HUF FX swap', 'bank', 220) },
      edges: [{ from: 'L', to: 'C', label: 'EUR loan', color: 'c3', lane: -1 }, { from: 'C', to: 'L', label: 'EUR interest and principal', color: 'c2', lane: -1 },
        { from: 'C', to: 'S', label: 'EUR today, HUF at maturity', color: 'c2', lane: -1 }, { from: 'S', to: 'C', label: 'HUF today, EUR at maturity', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 282, text: 'synthetic forint rate: k* ≈ k_EUR + (r_HUF − r_EUR)' }],
      caption: 'The example of the lecture. If the company can borrow more cheaply in euros than in forints, it can take the euros and exchange them for forints with an FX swap: today it gives euros and receives forints (spot leg), and at maturity it gives back forints and receives euros (forward leg), from which it repays the loan. The exchange rate risk disappears, and the actual interest rate of the forint funding is the euro loan rate plus the difference between the two money market rates, because the forward rate of the swap follows from covered interest parity.' },
    loan: { type: 'cf', n: 5, w: 720, rowH: 150, left: 190, ticks: ['0', 'year 1', 'year 2', 'year 3', 'year 4', 'year 5'],
      rows: [{ name: 'USD loan', sub: 'USD million, LIBOR + 2%', flows: [{ t: 0, v: 100, text: '+100', color: 'c3' }, { t: 1, v: -3, text: '−3.00' }, { t: 2, v: -3.1, text: '−(r₁+2%)·100' }, { t: 3, v: -3.1 }, { t: 4, v: -3.1 }, { t: 5, v: -103, text: '−100 − interest' }] },
        { name: 'Investment', sub: 'EUR million, 6% annuity', flows: [{ t: 0, v: -90.9, text: '−90.91' }, { t: 1, v: 21.58, text: '+21.58' }, { t: 2, v: 21.58 }, { t: 3, v: 21.58 }, { t: 4, v: 21.58 }, { t: 5, v: 21.58, text: '+21.58' }] }],
      caption: 'The cash flows of problem 2 of the handout. The interest and principal paid in dollars have to be converted into euros at the EUR/USD exchange rate of the given year, so the net euro cash flow of the company depends on two risk factors: the exchange rate and LIBOR. The interest of year t is determined by the LIBOR observed at the end of year t−1 (the interest is fixed in advance and paid in arrears), so the interest of year 1, (1% + 2%)·100 = 3 million dollars, is already known today.' },
    oil: { w: 900, h: 300, aria: 'The cash flows of the oil importer',
      nodes: { C: party(450, 50, 'Hungarian oil trader', '1 million barrels a month', 'me', 240), S: party(140, 175, 'Olajpiac', 'in dollars, at the market price', 'mkt', 200), K: party(760, 175, 'Domestic customers', 'HUF 40,000/barrel, at a fixed price', 'mkt', 240), B: party(450, 260, 'Bank', 'buying USD for forints', 'bank', 200) },
      edges: [{ from: 'C', to: 'S', label: 'USD, market price', color: 'c2', lane: -1 }, { from: 'S', to: 'C', label: 'oil', color: 'c1', lane: -1 }, { from: 'K', to: 'C', label: 'HUF 40 bn/month', color: 'c3' },
        { from: 'C', to: 'B', label: 'HUF', color: 'c2', lane: -1 }, { from: 'B', to: 'C', label: 'USD', color: 'c3', lane: -1 }],
      caption: 'Problem 3 of the handout. The income is fixed in forints (1 million barrels a month at HUF 40,000 per barrel), but the cost is the dollar market price of oil multiplied by the USD/HUF exchange rate, and there is also an operating cost of HUF 50 million a month. The company is thus exposed to two risk factors at the same time (oil price, exchange rate), but only their product, the oil price in forints, matters. Hedging: oil futures or an oil swap together with a forward purchase of dollars, or an oil swap settled in forints.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 16</p>
  <h1>Corporate risk management: ERM, CFaR, EaR and correlated risk factors</h1>
  <p class="hero-lead">A bank is typically interested in how much its portfolio may be worth tomorrow or in ten days. A producing or trading company is interested in whether it will have enough money in the coming quarters and years to pay interest, invest and pay dividends. This topic shows how corporate risk management differs, what enterprise risk management (ERM) and risk appetite mean, how we measure the risk of cash flow and earnings (CFaR, EaR), and how we simulate correlated risk factors with the Cholesky decomposition.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{CFaR}_{\alpha} = \mathbb{E}[\text{CF}_t] - q_{1-\alpha}(\text{CF}_t)}, \qquad \htmlClass{c-prem}{x = L\,\varepsilon,\quad L L^{\top} = \Sigma}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>CFaR: by how much the cash flow can fall short of the expected one, with probability α</span><span><i class="c-prem-bg"></i>Cholesky: correlated risk factors from independent random numbers</span></div>
  </div>
  <ol class="story">
    <li><a href="#t16-erm"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="45" y="6" width="30" height="14" rx="3" fill="var(--hero-accent)"/><g fill="currentColor" opacity=".5"><rect x="8" y="44" width="28" height="14" rx="3"/><rect x="46" y="44" width="28" height="14" rx="3"/><rect x="84" y="44" width="28" height="14" rx="3"/></g><path d="M60 20 V44 M60 30 L22 44 M60 30 L98 44" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>1. ERM</b><span>appetite, limits, culture</span></a></li>
    <li><a href="#t16-fx"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 30 20, 50 50, 70 30 S 100 20, 112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 34 H112" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>2. Hedging</b><span>currency, interest rate, commodity</span></a></li>
    <li><a href="#t16-cfar"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".45"><rect x="20" y="40" width="10" height="16"/><rect x="32" y="26" width="10" height="30"/><rect x="44" y="14" width="10" height="42"/><rect x="56" y="10" width="10" height="46"/><rect x="68" y="20" width="10" height="36"/><rect x="80" y="34" width="10" height="22"/></g><rect x="8" y="48" width="10" height="8" fill="var(--hero-accent)"/><path d="M19 8 V58" stroke="var(--hero-accent)" stroke-dasharray="3 3"/></svg><b>3. CFaR, EaR</b><span>the lower quantile of cash flow</span></a></li>
    <li><a href="#t16-chol"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".5"><circle cx="20" cy="50" r="3"/><circle cx="34" cy="42" r="3"/><circle cx="46" cy="38" r="3"/><circle cx="58" cy="30" r="3"/><circle cx="72" cy="26" r="3"/><circle cx="86" cy="18" r="3"/><circle cx="100" cy="12" r="3"/></g><path d="M14 54 L106 8" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>4. Cholesky, MC</b><span>correlated simulation</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t16-hatter">Theory</a><a href="#t16-vall">What is different for a company?</a><a href="#t16-erm">ERM</a><a href="#t16-kult">Risk culture</a><a href="#t16-fx">Corporate risks, hedging</a> <a href="#t16-cfar">CFaR, EaR</a><a href="#t16-chol">Cholesky</a><a href="#t16-mc">Monte Carlo CFaR</a><a href="#t16-boot">Bootstrap EaR</a><a href="#t16-folyamat">Process</a><a href="#t16-hibak">Mistakes</a><a href="#t16-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t16-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Corporate risk management</b><i>risks of non-financial companies</i><p>Identifying, measuring and managing the financial risks of non-financial companies (producers, traders, utilities). Here risk arises not from a trading portfolio but from operations: the company sells in foreign currency, buys raw materials, borrows at a floating rate.</p></div>
  <div><b>ERM</b><i>enterprise risk management</i><p>Enterprise risk management. Instead of managing every risk (market, credit, operational, strategic, reputational) in its own “silo”, it looks at them in a single framework, together with the interactions between them, and ties them to the strategy of the company.</p></div>
  <div><b>Risk appetite</b><i>how much risk we want</i><p>The amount (and kind) of risk that the organisation is willing to take to reach its objectives. It is approved by the board. One part is numerical (“with a probability of 95% we should not lose more than 10% in a year”), another part is verbal (“we do not enter into deals that endanger our reputation”).</p></div>
  <div><b>Risk capacity, limit, profile</b><i>capacity, limits, profile</i><p>Risk capacity is the upper bound that the company can still survive (capital, liquidity, covenants). The appetite is smaller than this. The limits break the appetite down to business lines and types of risk. The risk profile is the risk actually taken, and this is measured against the limits.</p></div>
  <div><b>Risk culture</b><i>how decisions are made</i><p>How decisions are made in the organisation: whether longer-term risks are weighed besides short-term profit. A good risk culture does not mean that no risk is taken, but that it is taken consciously, compared with the return and the appetite.</p></div>
  <div><b>Cash flow and earnings</b><i>cash flow vs. earnings</i><p>Cash flow is the money actually flowing in and out during a period. Earnings are an accounting concept: they also include accruals, depreciation and unrealised revaluation. A company can be profitable and still become insolvent if the money comes in at the wrong time.</p></div>
  <div><b>CFaR</b><i>cash flow at risk</i><p>Cash flow at risk: it shows how bad the cash flow of a given future period can be with a probability of α (for example 95%). There are two conventions: <b>relative</b> CFaR is the difference between the expected cash flow and the lower quantile, <b>absolute</b> CFaR is the lower quantile itself. It always has to be stated which one is used.</p></div>
  <div><b>EaR</b><i>earnings at risk</i><p>Earnings at risk: the same idea as CFaR, but for accounting earnings (for example annual profit after tax or EBITDA). It is useful if investors, creditors (covenants) or the incentives of the management are tied to earnings.</p></div>
  <div><b>Quantile</b><i>percentile</i><p>The quantile $q_{p}$ of a distribution is the value below which the proportion $p$ of the outcomes falls. $q_{5\%}$ is thus the value for which we get something worse with a probability of only 5%. In a simulation it is the corresponding element of the sorted sample (or an interpolation between two elements).</p></div>
  <div><b>Natural hedge</b><i>hedging without derivatives</i><p>Hedging without a derivative: the company shapes its operations or funding so that the risks cancel each other. For example, an exporter with euro income borrows in euros or buys raw materials in euros.</p></div>
  <div><b>Types of currency risk</b><i>transaction, translation, economic</i><p><b>Transaction risk</b>: the forint value of future payments in foreign currency already contracted changes. <b>Translation risk</b>: the balance sheet of a foreign subsidiary has to be converted at consolidation. <b>Economic risk</b>: the exchange rate also affects the competitive position of the company and its future business not yet contracted.</p></div>
  <div><b>Monte Carlo simulation</b><i>many random scenarios</i><p>We generate the future values of the risk factors at random many times (for example 1000 times) from an assumed distribution, calculate the cash flow in each scenario, and estimate the distribution, the expected value and the quantile from the sample obtained.</p></div>
  <div><b>Historical (bootstrap) simulation</b><i>resampling the past</i><p>We do not assume a distribution: we draw with replacement from the returns observed in the past and put the future paths together from these. Fat tails and skewness are thus preserved, but only what has already happened in the sample can happen in the future.</p></div>
  <div><b>Covariance matrix, positive definite</b><i>when a decomposition exists</i><p>The main diagonal of the matrix Σ contains the variances, the other elements are the covariances. It is positive definite if the variance of the portfolio formed with any nonzero weight vector is positive. Only such a matrix has a Cholesky decomposition; an arbitrarily filled “correlation matrix” is not necessarily like this.</p></div>
  <div><b>Cholesky decomposition</b><i>the “square root” of the matrix</i><p>Writing a symmetric, positive definite matrix as the product of a lower triangular matrix and its transpose: $\Sigma = L L^{\top}$. If $\varepsilon$ is a vector of independent standard normal variables, the covariance matrix of $x = L\varepsilon$ is exactly Σ.</p></div>
</div>

<h3>A little history</h3>
<p>It follows from the 1958 theorem of Modigliani and Miller that in a perfect market it is not worth hedging for a company: the shareholders can diversify or hedge themselves, so hedging does not increase the value of the company. Real markets, however, are not perfect. Smith and Stulz (1985) showed that because of the costs of financial distress (bankruptcy proceedings, customers and suppliers leaving) and the progressive, convex tax function, fluctuating earnings destroy value. Froot, Scharfstein and Stein (1993) showed that if external funding is expensive, good investments are not made because of the fluctuation of cash flow; the aim of hedging is thus to ensure that the company has money for its investments. According to Stulz (1996), the task of corporate risk management is not to minimise the standard deviation but to avoid the lower tail, financial distress.</p>
<p>Practice was shaped by the scandals of the nineties. In 1993 the American subsidiary of the German Metallgesellschaft sold oil products at prices fixed for ten years and hedged itself with short-term futures. Economically the hedge made sense, but when the oil price fell, margin had to be paid immediately on the futures positions, while the profit of the long-term contracts would have come in only over years. The company was brought down by cash flow risk and closed the positions with a loss of about 1.3 billion dollars. In 1994 Procter &amp; Gamble lost money on interest rate derivatives bought from Bankers Trust that it did not understand; Hull gives this as a textbook example of risk culture. J.P. Morgan made its RiskMetrics VaR methodology available to banks in 1994; its corporate equivalents, CFaR and EaR, were formulated in the 1999 CorporateMetrics handbook of the RiskMetrics Group.</p>
<p>ERM came from the direction of internal control. The American COSO (Committee of Sponsoring Organizations of the Treadway Commission) issued an internal control framework in 1992, and then in 2004, after the Enron scandal and the Sarbanes–Oxley Act (2002), the integrated framework of ERM, which it revised in 2017, tying it to strategy and performance. The international standard ISO 31000 appeared in 2009 (updated in 2018). After the financial crisis, in 2013, the Financial Stability Board (FSB) issued the principles of an effective risk appetite framework, and since then supervisors have expected banks to have a risk appetite statement approved by the board.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Cash flow, not market value</strong><p>A company cannot sell its factory or its customer relationships tomorrow. The question is therefore not how much the exposure is worth today but whether the cash flow of the coming years will be enough for the obligations and the investments.</p></div>
  <div class="tile t2"><strong>As a whole, not in silos</strong><p>ERM looks at all the risks in one framework, with the correlations between them, starting from the appetite at the top and aggregating the measurements from the bottom. The risk culture is at least as important as the model.</p></div>
  <div class="tile t3"><strong>The factors move together</strong><p>Exchange rate, interest rate, commodity price: the cash flow depends on several correlated factors at the same time. Monte Carlo simulation therefore needs correlated random numbers, and the Cholesky decomposition produces these.</p></div>
</div>

<details class="derive"><summary>Derivation: beta from the risk appetite, CFaR in the normal case, the lognormal step, the Cholesky matrix and the 3×3 correlation matrix</summary>
<p><b>1. Beta from the risk appetite (Hull 24.1).</b> The fund invests a proportion β of its wealth in the market portfolio and a proportion $1-\beta$ risk-free. The expected return and the standard deviation are then</p>
$$\mu_P = (1-\beta)R_F + \beta R_M, \qquad \sigma_P = \beta\,\sigma_M$$
<p>With a normal distribution the probability that the return falls below the permitted $R^{*}$ is $N\big((R^{*} - \mu_P)/\sigma_P\big)$. Setting this equal to $1-p$ and solving for β:</p>
$$\frac{R^{*} - (1-\beta)R_F - \beta R_M}{\beta\sigma_M} = N^{-1}(1-p) \quad\Longrightarrow\quad \beta = \frac{R^{*} - R_F}{R_M - R_F + N^{-1}(1-p)\,\sigma_M}$$
<p>The numerator is negative ($R^{*} \lt R_F$). If the denominator is negative too, this is the largest permitted beta; if the denominator is positive, the market excess return is so large relative to the standard deviation that the condition is not binding for any positive beta.</p>
<p><b>2. CFaR with a normal distribution.</b> If $\text{CF}_t \sim N(\mu, \sigma^2)$, the lower quantile is $q_{1-\alpha} = \mu + N^{-1}(1-\alpha)\,\sigma = \mu - z_{\alpha}\sigma$, so the relative CFaR is simply a multiple of the standard deviation:</p>
$$\text{CFaR}_{\alpha} = \mathbb{E}[\text{CF}_t] - q_{1-\alpha} = z_{\alpha}\,\sigma, \qquad z_{95\%} = 1.645$$
<p>If the cash flow depends linearly on the risk factors, $\text{CF} = a + b^{\top}x$, then $\sigma^2 = b^{\top}\Sigma\, b$, just as with delta-normal VaR. Real corporate cash flows, however, are mostly not linear (for example interest paid in foreign currency divided by the exchange rate), so in practice we simulate.</p>
<p><b>3. The quantile of a monotonic function.</b> If the cash flow is a monotonic function of a single factor, $\text{CF} = g(S)$, the quantile can be carried over: for an increasing $g$, $q_{p}(\text{CF}) = g\big(q_{p}(S)\big)$. In problem 2 of the handout the cash flow of year 1 depends only on the exchange rate and is an increasing function of it, so we can check the simulation with an exact formula.</p>
<p><b>4. The lognormal step and the “no trend” assumption.</b> According to the handout the log return is normal: $\ln(S_t/S_{t-1}) = m_S + \sigma_S x_t$. Then $\mathbb{E}[S_t \mid S_{t-1}] = S_{t-1}e^{m_S + \sigma_S^2/2}$. If we want the expected value not to change (no trend), $m_S = -\sigma_S^2/2$ is needed; this is why the table of the seminar contains $m = -0.1^2/2 = -0.005$ for the exchange rate and $-0.05^2/2 = -0.00125$ for LIBOR.</p>
<p><b>5. The 2×2 Cholesky matrix.</b> We look for variables of the form $x_1 = \varepsilon_1$, $x_2 = a\,\varepsilon_1 + b\,\varepsilon_2$ such that $\text{Var}(x_2) = 1$ and $\text{Cov}(x_1, x_2) = \rho$. Because of independence $\text{Cov}(x_1,x_2) = a = \rho$ and $\text{Var}(x_2) = a^2 + b^2 = 1$, from which $b = \sqrt{1-\rho^2}$:</p>
$$x_1 = \varepsilon_1, \qquad x_2 = \rho\,\varepsilon_1 + \sqrt{1-\rho^2}\,\varepsilon_2, \qquad L = \begin{pmatrix} 1 & 0 \\ \rho & \sqrt{1-\rho^2}\end{pmatrix}$$
<p><b>6. The general case.</b> We solve the equation $L L^{\top} = \Sigma$ row by row, from left to right:</p>
$$l_{jj} = \sqrt{\sigma_{jj} - \sum_{k \lt j} l_{jk}^2}, \qquad l_{ij} = \frac{1}{l_{jj}}\Big(\sigma_{ij} - \sum_{k \lt j} l_{ik}\, l_{jk}\Big) \quad (i \gt j)$$
<p>If $\varepsilon$ is an independent standard normal vector ($\text{Cov}(\varepsilon) = I$), then $\text{Cov}(L\varepsilon) = L\,I\,L^{\top} = \Sigma$. The quantity under the square root is positive at every step only if Σ is positive definite.</p>
<p><b>7. When can three correlations exist at the same time?</b> A 3×3 correlation matrix is positive definite if its determinant is positive (besides the condition $1-\rho^2 \gt 0$ of the 2×2 principal minors):</p>
$$\det R = 1 + 2\rho_{12}\rho_{13}\rho_{23} - \rho_{12}^2 - \rho_{13}^2 - \rho_{23}^2 \gt 0 \iff \rho_{23} \in \Big(\rho_{12}\rho_{13} \pm \sqrt{(1-\rho_{12}^2)(1-\rho_{13}^2)}\Big)$$
<p>If, for example, two factors are both strongly positively correlated with a third, they cannot be strongly negatively correlated with each other. A “hand-filled” stress correlation matrix can violate this condition, and then the Cholesky decomposition gets stuck.</p>
</details>

<h3>The assumptions of corporate risk measurement, and why they are needed</h3>
<div class="assume">
<p><b>1. The log returns of the risk factors have a joint normal distribution with constant standard deviations and correlations.</b> The Monte Carlo simulation and the Cholesky decomposition are built on this: a correlated normal vector is fully described by its expected value and covariance matrix. In reality returns have fat tails and correlation rises in a crisis, so the normal assumption underestimates extreme outcomes; historical bootstrap or stress testing helps with this.</p>
<p><b>2. The factors have no trend (the expected future value is today's value).</b> The handout prescribes this, and it makes the simulation “neutral”: we do not bet on the direction of the exchange rate. It would be more consistent to take the forward exchange rate as the expected value, because that also contains the interest rate difference. The lesson of the bootstrap example is precisely that the past trend can get into the forecast unintentionally.</p>
<p><b>3. The quantities and the business decisions are fixed.</b> In the examples the company sells exactly 1 million barrels a month at a fixed price, and the return on the investment is fixed. This makes the cash flow a simple function of the market factors. In reality the quantity is risky too (volume risk), and the company reacts: it tries to raise prices and cut costs. The concept of economic risk captures this.</p>
<p><b>4. In historical simulation past returns are independent and identically distributed, and the past is representative.</b> The bootstrap draws the monthly returns independently of each other, so volatility clustering and any mean reversion are lost. If the sample contains a strong rising trend, it is carried over into the simulated future too.</p>
<p><b>5. We ignore the time value of cash flows within the year.</b> Problem 3 of the handout prescribes this explicitly: we simply add up the monthly cash flows. With low interest rates and a one-year horizon this is a small error; over several years we would have to discount.</p>
<p><b>6. The risk appetite can be expressed with a single quantile.</b> CFaR is a quantile, like VaR, so it does not tell how large the loss is in the worst cases beyond α, and it is not subadditive either. It is therefore worth formulating the risk appetite with several measures (CFaR, the probability of meeting the covenants, keeping the rating) together with verbal principles.</p>
<p><b>7. The correlation matrix is positive definite.</b> Only such a matrix has a Cholesky decomposition. For an estimated matrix this holds automatically if the sample is long enough; for manually modified (stressed) correlations it has to be checked, otherwise the simulation cannot be run.</p>
</div>
</section>

<section class="sec" id="t16-vall">
<h2><span class="num">1</span>How is corporate risk management different?</h2>
<p>The earlier PKK topics measured risk from the viewpoint of banks and investors: we looked at the distribution of the market value of a portfolio over a short horizon and assumed that the position could be closed if necessary. For a company these assumptions do not hold.</p>
<table class="t"><tr><th>Szempont</th><th>Bank, investor</th><th>Non-financial company</th></tr>
<tr><td>What do we worry about?</td><td>the market value of the portfolio</td><td>the cash flow and the accounting earnings</td></tr>
<tr><td>Horizon</td><td>1–10 days (market risk), 1 year (credit risk)</td><td>quarter, financial year, multi-year plan</td></tr>
<tr><td>Can the exposure be closed?</td><td>the trading position can be sold or hedged quickly</td><td>the business exposure (factory, customers, supplier contracts) cannot</td></tr>
<tr><td>Risk factors</td><td>market prices, interest rates, spreads</td><td>prices and <b>quantities</b>, raw materials, exchange rate, interest rate, operations</td></tr>
<tr><td>Measure</td><td>VaR, ES</td><td>CFaR, EaR, probability of meeting the covenants</td></tr>
<tr><td>Regulation</td><td>Basel, CRR: capital requirement</td><td>accounting (IFRS 9 hedge accounting, IAS 21), loan agreement</td></tr>
<tr><td>Objective</td><td>the capital should be enough for the losses</td><td>the company should be able to fund its operations and investments</td></tr></table>

<h3>Why does a company hedge at all?</h3>
<p>In the world of Modigliani and Miller hedging is unnecessary, because the shareholders can diversify themselves. There are four main reasons why it is still worth doing in reality. The first is the <b>cost of financial distress</b>: if in a bad year the cash flow falls below the obligations, the company is forced to raise funds expensively, customers and suppliers lose confidence, and in the worst case bankruptcy follows; hedging reduces the probability of this. The second is the <b>convexity of taxation</b>: if in good years the company pays tax at a higher rate than the tax it saves in bad years, it pays more tax on average on fluctuating earnings. The third is the <b>funding of investments</b> (Froot–Scharfstein–Stein): if internal funds are cheaper than external ones, then because of the fluctuation of cash flow good investments are not made exactly when money would be needed for them. The fourth is the <b>interest of the stakeholders</b>: managers, employees and creditors cannot diversify their risk tied to the company, so they work for and lend to a more stable company on better terms.</p>
<p>Hedging also has a price and risks. The case of Metallgesellschaft shows that a hedge that is good in value can be dangerous in cash flow (margin calls), and that the different timing of the hedged item and the hedge is in itself a liquidity risk. The company should therefore not minimise the standard deviation but keep the lower tail of the cash flow within its appetite. CFaR serves this purpose.</p>
</section>

<section class="sec" id="t16-erm">
<h2><span class="num">2</span>The concept of ERM</h2>
<p>According to the 2004 definition of COSO, ERM is a process effected by the board, the management and the staff of the organisation; it is applied in setting the strategy and across the whole organisation; its aim is to identify events that may affect the organisation and to keep the risks within the risk appetite, so that the objectives of the organisation are achieved with reasonable assurance. Hull highlights five things from this: the board takes part in it; ERM is part of the strategy; it deals with identifying adverse events; it means determining the risk appetite and keeping to it; and it serves the achievement of the objectives. As opposed to the traditional “compliance” approach, which only wants to meet the expectations of the regulator, ERM regards risk management as a strategic function that creates value.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">One framework instead of silos</span>$$\text{risk}_{\text{total}} \ne \sum \text{risk}_{\text{business line}}$$<p>The total effect of an adverse event can be larger (or smaller) than the sum of the effects measured separately for each type of risk. A recession simultaneously increases credit losses, damages market positions and reduces fee income.</p></div>
  <div class="fcard"><span class="flabel">Top-down</span>$$\text{appetite} \to \text{limits}$$<p>The board sets the appetite for the whole organisation (for example “to keep the AA rating, we may lose more than 50 billion dollars in a year with a probability of at most 0.03%”), and this is then broken down into VaR, credit and concentration limits for the business lines.</p></div>
  <div class="fcard"><span class="flabel">Bottom-up</span>$$\text{measurement} \to \text{aggregation}$$<p>The business lines measure their own risks, risk management aggregates them together with the correlations and checks whether the aggregate profile fits into the appetite. According to Hull setting the limits is often trial and error: they are tuned until the aggregate stays within the appetite.</p></div>
</div>
<div class="deal" data-deal="erm"></div>

<h3>The layers of risk appetite</h3>
<p>According to the 2013 principles of the FSB, the risk appetite framework consists of nested concepts. <b>Risk capacity</b> is the largest risk that the organisation can bear without breaching the regulatory capital and liquidity requirements and its obligations to creditors and clients. <b>Risk appetite</b> is smaller than this: it is how much the organisation wants to take for the sake of its strategy. <b>Risk limits</b> break the appetite down to business lines, types of risk, counterparties and sectors; concentration limits also belong here (Hull: in 2006–2007 the portfolios of many large banks were too concentrated on subprime mortgages). The <b>risk profile</b> is the risk actually taken at the moment, and this is constantly compared with the limits. The FSB document also lays down the responsibilities of the board, the chief executive, the chief risk officer (CRO), the chief financial officer and the heads of the business lines.</p>
<p>One part of the appetite is easy to quantify: for an asset manager the beta of the portfolio determines the expected return and the risk, so the permitted beta can be calculated directly from a VaR-type appetite. Another part cannot be quantified: reputation, rating, regulatory compliance, legal risk. These are formulated in words, for example: “any deal that can materially damage our standing among our main clients is unacceptable”.</p>
<div class="viz" id="viz-app"></div>

<h3>Strategic risk management: what can we do with an identified risk?</h3>
<p>According to Michael Porter, risk measures how badly a strategy performs if the “wrong” scenario occurs. Hull lists five responses besides strategic decisions. Which of them is chosen depends on the situation, but the point is that the risk should be identified and weighed consciously, not ignored.</p>
<div class="tiles">
  <div class="tile t1"><strong>Avoidance</strong><p>Exiting the business line or the investment if the risk does not fit into the appetite.</p></div>
  <div class="tile t2"><strong>Reduction</strong><p>A step that reduces the probability or the impact of the event (controls, diversification).</p></div>
  <div class="tile t3"><strong>Adjustment</strong><p>Modifying the plans: smaller scale, gradual entry, an exit strategy in advance.</p></div>
  <div class="tile t1"><strong>Sharing, insurance</strong><p>Transferring part of the risk: insurance, hedging, a joint venture.</p></div>
  <div class="tile t2"><strong>Acceptance</strong><p>Consciously doing nothing, because the risk fits into the appetite and the return is worth it.</p></div>
</div>
<p>Hull's example: a successful Canadian bank is considering buying a smaller American bank. Can it carry its Canadian success over to a more competitive market? Will it keep the clients and the key people of the acquired bank? What happens if a two-year recession comes right after the acquisition? The appetite can prescribe that even the worst scenario should not materially endanger the core Canadian business, and that there should be a worked-out exit strategy. The organisational side of taking risk is described by the model of the <b>three lines of defence</b>: the first line is the business line that takes and manages the risk, the second is the independent risk management and compliance function, the third is internal audit.</p>
</section>

<section class="sec" id="t16-kult">
<h2><span class="num">3</span>Risk culture and cognitive biases</h2>
<p>Risk culture is about how decisions are made. According to Hull, in a good culture every decision is made in a disciplined way, carefully weighing the possible outcomes, and besides short-term profit the medium- and long-term risks are taken into account too. Three case studies show the same thing: a risk taken for short-term profit, with severe consequences later.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Wells Fargo (2011–2016)</span>$$\text{sales quotas} \to \text{fraud}$$<p>The branch employees were driven by unrealistic cross-selling quotas. They opened accounts and applied for credit cards without the knowledge of the clients (fine in 2016: 185 million dollars; later about 3.5 million unauthorised accounts were estimated). 5300 employees were dismissed, the chief executive resigned, and 28 million dollars of the CEO's pay was clawed back. If the appetite had also protected reputation, the pressure would have been reduced.</p></div>
  <div class="fcard"><span class="flabel">Santander and Metro do Porto (2007)</span>$$\text{2 years of savings} \to \text{40\% spread}$$<p>In the first two years a 14-year swap saved the Porto railway 3 percentage points a year, and after that it charged a spread according to an accumulating formula; after the fall in Euribor the spread grew to 40.6% by 2013. A London hedging adviser called it a contender for the “worst trade of all time”. The client should have run a scenario analysis, and the bank should have considered whether it should sell such a thing.</p></div>
  <div class="fcard"><span class="flabel">ABACUS (Goldman Sachs, 2007)</span>$$\text{fine of 550 million dollars}$$<p>A synthetic ABS CDO whose underlying assets were allegedly selected by the very hedge fund (Paulson) that was betting against it, while the buyer (IKB) was told that an independent manager had chosen them. The fine was a record at the time, and Goldman started a programme to change its culture.</p></div>
</div>
<div class="deal" data-deal="mdp"></div>
<div class="viz" id="viz-snow"></div>
<p>Incentives also shape the culture. If the bonus is paid yearly on the basis of the annual result, the horizon of the decision maker is the next bonus day, and risks that appear later are ignored. Since the crisis, therefore, part of the bonus has been deferred over several years, and it can be clawed back if later events show that the year was not so good after all. Since it is legally difficult to recover a bonus already paid, clawback is used together with deferral.</p>

<h3>Cognitive biases: why do we underestimate tail risk?</h3>
<p>One of the tasks of ERM is to identify large risks, but human thinking makes systematic mistakes in this. Following the work of Daniel Kahneman and Amos Tversky, more than a hundred cognitive biases have been described (Kahneman received the Nobel Prize in economics in 2002). Hull highlights the following.</p>
<table class="t"><tr><th>Bias</th><th>Mit jelent?</th><th>Example in risk management</th></tr>
<tr><td>Wishful thinking</td><td>we find it hard to separate what we would like from what we expect</td><td>we overestimate the success of our own project</td></tr>
<tr><td>Anchoring</td><td>we stick to the first estimate and adjust it only a little</td><td>“5–95%” ranges are too narrow: the true value falls outside much more often than 10%</td></tr>
<tr><td>Availability</td><td>we overweight recent information</td><td>after good years nobody listens to the risk manager; the memory of the crisis fades</td></tr>
<tr><td>Representativeness</td><td>we classify the situation according to the pattern of earlier experience</td><td>“nobody can compete with us in this market”, on the basis of limited past experience</td></tr>
<tr><td>Inverting the conditional probability</td><td>we confuse $P(A \mid B)$ and $P(B \mid A)$</td><td>for a disease with a frequency of 1/10,000, the positive result of a test that is 99% accurate means only about a 1% chance</td></tr>
<tr><td>Sunk cost</td><td>money already spent and not recoverable influences the decision</td><td>a failed market entry is continued too long because “we have already put a billion into it”</td></tr></table>
<p>The test example with Bayes' theorem: of 10,000 people on average 1 is ill (the test detects this person), and of the 9999 healthy ones the test is wrong for about 100. Of about 101 positive results, then, only 1 is genuine, $P(\text{ill} \mid \text{positive}) \approx 1/101 \approx 1\%$, while $P(\text{positive} \mid \text{ill}) = 99\%$. The biases remain even if they are explained to the participants and money is promised for good estimates; this is why committees with different backgrounds are needed, and someone who deliberately plays the devil's advocate. The <b>Bowman paradox</b> also belongs here: Bowman (1980) found a negative relationship between the risk and return of companies in most industries, and later that companies in trouble often take unjustifiably large risks, for example with a project that has a small chance of success but promises survival.</p>
</section>

<section class="sec" id="t16-fx">
<h2><span class="num">4</span>The financial risks of the company and the tools of hedging</h2>
<p>The lecture on corporate risk management starts from currency risk, because in a small, open economy such as Hungary this affects most companies. There are three kinds of currency risk, and each appears differently in cash flow and earnings.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Transaction risk</span>$$\Delta\text{CF} = \text{foreign currency amount}\cdot\Delta S$$<p>The domestic currency value of future foreign currency receipts and payments from deals already contracted (receivables, payables, interest on a foreign currency loan) is uncertain. It affects cash flow directly; it can be hedged well with forwards and options.</p></div>
  <div class="fcard"><span class="flabel">Translation (consolidation) risk</span>$$\text{IAS 21}$$<p>The balance sheet and earnings of the foreign subsidiary have to be converted at consolidation. Under IAS 21, monetary items (cash, receivables, payables) have to be valued at the closing rate, and the difference goes to profit or loss; non-monetary items (fixed assets, inventories) stay at the exchange rate of acquisition. The translation difference of a foreign subsidiary goes to other comprehensive income (OCI); this can be hedged with a net investment hedge. It does not mean a cash flow directly, but it affects EaR and the balance sheet.</p></div>
  <div class="fcard"><span class="flabel">Economic risk</span>$$\text{competitive position}(S)$$<p>The exchange rate also changes the terms of future business not yet contracted: an exporter with forint costs and euro income loses competitiveness with a strong forint, while an importing competitor can buy more cheaply. It is long-term, hard to quantify, and can rather be managed with operational decisions (procurement, site, pricing).</p></div>
</div>
<p>We can think similarly about <b>interest rate risk</b> (the interest on a floating rate loan, or a fixed rate loan whose refinancing is uncertain) and <b>commodity risk</b> (the price of oil, gas, electricity, metals, agricultural products). The <b>natural hedge</b> is always the first question: if the income and the cost or the loan are in the same currency, the risk partly cancels from the outset, and only the net exposure has to be hedged.</p>

<h3>The tools of hedging</h3>
<table class="t"><tr><th>Tool</th><th>What is it good for?</th><th>Advantages and drawbacks</th></tr>
<tr><td>Currency forward</td><td>fixing a foreign currency cash flow of known amount and known date</td><td>no fee, simple; we do not benefit from a favourable move either, and a counterparty limit is needed</td></tr>
<tr><td>Currency option</td><td>protection against the unfavourable direction while keeping the favourable one</td><td>a premium paid in advance; also good for exposures of uncertain amount (for example a tender)</td></tr>
<tr><td>FX swap</td><td>temporarily converting funds in one currency into another currency</td><td>short-term liquidity and funding management; the forward leg contains the interest rate difference</td></tr>
<tr><td>Interest rate swap (IRS), cross-currency swap (CCS)</td><td>exchanging fixed and floating interest, or converting a long-term loan into another currency together with its interest</td><td>for long-term exposures; considerable counterparty risk and changes in value during the term</td></tr>
<tr><td>Commodity futures, commodity swap</td><td>fixing the price of a raw material</td><td>daily settlement and margin calls with exchange-traded futures (Metallgesellschaft!), counterparty risk with an OTC swap</td></tr></table>
<p>The forward exchange rate is not a forecast. By covered interest parity the forward rate follows from the interest rate difference of the two currencies, $K = S_0\,(1 + r_{\text{HUF}})/(1 + r_{\text{EUR}})$ in forints per euro, otherwise there would be arbitrage. According to the lecture, uncovered interest parity (the expected change in the exchange rate equals the interest rate difference) and purchasing power parity (for example the Big Mac index: 1620 forints / 4.5 euros = a “parity” rate of 360 forints per euro instead of about 410 in the market) hold only loosely even in the longer term, so hedging is neither a “winning” nor a “losing” strategy in advance; it reduces the uncertainty of the cash flow.</p>

<h3>The example of the lecture: hedging a receivable with a forward</h3>
<div class="deal" data-deal="fwd"></div>
<div class="deal" data-deal="fwdcf"></div>
<div class="viz" id="viz-fx"></div>

<h3>Synthetic forint funding with an FX swap</h3>
<div class="deal" data-deal="swap"></div>
<p>The interest rate of the synthetic funding follows from covered interest parity. If the company can borrow euros at 4%, the forint money market rate is 6.5% and the euro one 3%, then the cost of the funding turned into forints with the swap is about $k^{*} \approx 4\% + 6.5\% - 3\% = 7.5\%$. This is worth it if the rate of a forint loan for the company is higher, that is, if the company receives a relatively better credit spread in euros. The exchange rate risk then disappears, but at the maturity of the swap (if it is shorter than the loan) the price of renewal is uncertain: this is rollover and interest rate risk.</p>

<h3>Funding decisions: fixed or floating rate?</h3>
<p>According to the lecture, the proportion of fixed and floating rate funding is determined by the nature of the business. If the income moves together with inflation or the interest rate level (for example regulated prices that follow inflation), a floating rate gives a natural hedge; if the income is fixed for the long term (for example a long-term contract with a fixed price), a fixed rate reduces the fluctuation of cash flow. The level of the yield curve and the term premium also matter in the decision: the price of a fixed rate is the long yield, which contains a term premium above the expected short rates. In the end the price of the funds appears in the company's cost of capital (WACC):</p>
<div class="fcard wide">$$\text{WACC} = \frac{E}{V}K_e + \frac{D}{V}K_d(1-t), \qquad K_e = R_F + \beta_E\cdot\text{ERP}, \qquad \beta_E = \beta_A\Big(1 + \frac{D}{E}(1-t)\Big)$$<p>The cost of equity is given by the CAPM (see <a href="#/bnp/capm">CAPM</a>). The practice of the lecture: the difference between the government bond yield and the CDS spread is taken as the risk-free return (for example 10-year USD: 0.8% − 0.2% = 0.6%), the equity risk premium (ERP) is about 5% (implied estimates range between 1.5% and 9%), beta is estimated from two years of weekly data, and the asset beta is “relevered” with the capital structure. In a top-down estimate the country risk premium (CRP) is added as well.</p></div>
</section>

<section class="sec" id="t16-cfar">
<h2><span class="num">5</span>CFaR and EaR</h2>
<p>CFaR and EaR carry the idea of VaR over to the company: we estimate the distribution of the cash flow or earnings of a future period and look at its lower quantile. The difference lies in the quantity measured, in the horizon and in the fact that the exposure cannot be closed.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Relative CFaR (shortfall from the expected)</span>$$\text{CFaR}_{\alpha} = \mathbb{E}[\text{CF}_t] - q_{1-\alpha}(\text{CF}_t)$$<p>By how much the cash flow can fall short of the expected (planned) one with a probability of α. RiskMetrics CorporateMetrics defines it this way; with this a “risk buffer” relative to the plan can be set.</p></div>
  <div class="fcard"><span class="flabel">Absolute CFaR (the lower quantile)</span>$$q_{1-\alpha}(\text{CF}_t)$$<p>The worst cash flow such that with a probability of α the actual one will not be worse still. The solution of the seminar calls this CFaR (for example 18.32 million euros at 95%). It can be compared directly with the obligations: is it enough for the repayment even in the worst case?</p></div>
  <div class="fcard"><span class="flabel">EaR</span>$$\text{EaR}_{\alpha} = \mathbb{E}[\text{E}_t] - q_{1-\alpha}(\text{E}_t)$$<p>The same for accounting earnings. Because of translation risk, unrealised revaluation and hedge accounting (IFRS 9), the risk of earnings can differ from that of cash flow; problem 3 of the handout speaks of “profit”, but since it ignores the time value it actually adds up cash flows.</p></div>
</div>
<p><b>Conventions.</b> There are two kinds of CFaR because there are two conventions for VaR too: we can measure VaR relative to zero change in value or relative to the expected change in value. For one day the difference is negligible, because the expected daily return is small. Over a horizon of one or more years, however, the expected cash flow is large (18.8 million euros a year in the example), so the two numbers are completely different: relative CFaR is 0.5 million, absolute CFaR 18.3 million euros. The treasury usually limits the deviation from the plan (relative), while creditors and liquidity planning look at the absolute level. In the exam and in practice it always has to be stated which one is meant, and at what confidence level.</p>

<table class="t"><tr><th></th><th>VaR</th><th>CFaR</th><th>EaR</th></tr>
<tr><td>Quantity measured</td><td>the change in the market value of the portfolio</td><td>the cash flow of a period</td><td>the accounting earnings of a period</td></tr>
<tr><td>Horizon</td><td>1–10 days</td><td>quarter, year, several years (each year separately)</td><td>financial year</td></tr>
<tr><td>The position over the horizon</td><td>unchanged, but can be closed</td><td>runs according to the business plan, cannot be closed</td><td>runs according to the business plan</td></tr>
<tr><td>Risk factors</td><td>market prices</td><td>market prices, quantities, operational factors</td><td>as for CFaR, plus accounting effects</td></tr>
<tr><td>Typical method</td><td>historical, delta-normal, MC</td><td>Monte Carlo (for several years), historical bootstrap</td><td>Monte Carlo, scenarios</td></tr></table>

<h3>The three ways of calculation</h3>
<div class="tiles">
  <div class="tile t1"><strong>Parametric</strong><p>If the cash flow is approximately linear and normal: $\text{CFaR} = z_{\alpha}\sigma$, where $\sigma^2 = b^{\top}\Sigma b$. It is fast, but does not handle nonlinearity (for example division by the exchange rate) and fat tails.</p></div>
  <div class="tile t2"><strong>Monte Carlo</strong><p>We simulate the paths of the factors from an assumed (for example correlated lognormal) model, and on every path we calculate the cash flow with the full business model. This is the usual method for several years and nonlinear exposures; correlated factors need Cholesky.</p></div>
  <div class="tile t3"><strong>Historical (bootstrap)</strong><p>We draw with replacement from past returns and put the future paths together from these. It keeps the shape of the empirical distribution and the co-movement of the factors (if we draw the returns of the same date together), but it sees only what has happened in the sample.</p></div>
</div>
</section>

<section class="sec" id="t16-chol">
<h2><span class="num">6</span>Simulating correlated risk factors: the Cholesky decomposition</h2>
<p>The cash flow of the company depends on several risk factors at the same time, and these move together: in problem 2 of the handout the correlation of the log returns of the EUR/USD exchange rate and dollar LIBOR is 0.5. If we simulated the factors independently of each other, the distribution of the cash flow would be wrong: the risks sometimes amplify and sometimes cancel each other, depending on the direction of the correlation. The solution: we generate independent standard normal numbers (every program can do this) and make them correlated with a well-chosen linear transformation. The matrix of the transformation is the Cholesky decomposition of the covariance (or correlation) matrix. The principle, the scatter plot and the simulation of a portfolio of three shares are shown in <a href="#/pkk/t01">Topic 1</a>; here we look at the two- and three-factor cases, at when the decomposition does not exist, and at how it is built into the CFaR simulation.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Two factors (the formula of the handout)</span>$$x_1 = \varepsilon_1, \qquad x_2 = \rho\,\varepsilon_1 + \sqrt{1-\rho^2}\,\varepsilon_2$$<p>If $\varepsilon_1, \varepsilon_2$ are independent standard normal, then $x_1, x_2$ are standard normal too, and their correlation is ρ. In Excel: two columns of NORM.S.INV(RAND()), and the third column is the second formula.</p></div>
  <div class="fcard"><span class="flabel">In general</span>$$x = L\,\varepsilon, \qquad L L^{\top} = \Sigma$$<p>L is a lower triangular matrix. The $k$-th correlated factor depends only on the first $k$ independent numbers, so the order can be chosen: the first factor is “itself”, and the others adjust to it.</p></div>
  <div class="fcard"><span class="flabel">With standard deviation and trend</span>$$\ln\frac{S_t}{S_{t-1}} = m_S + \sigma_S\, x_{1}, \qquad \ln\frac{r_t}{r_{t-1}} = m_r + \sigma_r\, x_{2}$$<p>We multiply the correlated standard normal numbers by the standard deviation and add the drift term ($m = -\sigma^2/2$ for the “no trend” assumption). The form with the covariance matrix is equivalent: $\Sigma = D R D$, where D is the diagonal matrix of the standard deviations.</p></div>
</div>
<div class="viz" id="viz-chol"></div>
</section>

<section class="sec" id="t16-mc">
<h2><span class="num">7</span>Monte Carlo CFaR: a euro investment funded with a dollar loan</h2>
<p><b>The problem (handout, 2).</b> A German company has taken out a floating rate loan with a face value of 100 million dollars at LIBOR + 2%, with interest paid once a year, for 5 years; it repays the principal in one sum at maturity. Today 1 euro is worth 1.1 dollars, and 12-month dollar LIBOR is 1%. It has invested the whole amount (100/1.1 = 90.91 million euros) for 5 years; the investment pays a fixed annuity with a yield of 6% a year in euros. The EUR/USD exchange rate and LIBOR have no trend, their log returns have a bivariate normal distribution with a correlation of 0.5, the volatility of the exchange rate is 10% a year and that of LIBOR 5% a year. Calculate the CFaR for years 1–5 with a Monte Carlo simulation of 1000 realisations at the 95% level, see how the correlation affects it, and whether the cash flows can be regarded as normally distributed.</p>
<div class="deal" data-deal="loan"></div>
<p><b>The formula of the cash flow.</b> The yearly annuity of the investment is $90.91\cdot 0.06/(1-1.06^{-5}) = 21.58$ million euros. The dollar payment of year $t$ is the interest calculated with the LIBOR at the end of year $t-1$ (and in year 5 the principal), which has to be converted into euros at the exchange rate of year $t$:</p>
<div class="fcard wide">$$\text{CF}_t = 21.58 - \frac{(r_{t-1} + 2\%)\cdot 100 + 100\cdot\mathbb{1}_{t=5}}{S_t}\quad\text{(EUR million)}, \qquad S_t = S_{t-1}\,e^{m_S + \sigma_S x_{1,t}},\quad r_t = r_{t-1}\,e^{m_r + \sigma_r x_{2,t}}$$</div>
<p><b>Convention: interest fixed in advance, paid in arrears.</b> It is the custom of floating rate loans that the reference rate is observed at the beginning of the interest period (fixing), and the interest is paid at the end of the period. The interest of year 1 is therefore already known today (3 million dollars), and only the exchange rate is uncertain; the risk of LIBOR appears from year 2. (LIBOR was phased out between 2021 and 2023; today dollar loans are tied to SOFR and euro loans to €STR or Euribor, but the method is the same.)</p>
<div class="viz" id="viz-cfar"></div>
<p><b>The answers to the questions.</b> (a) In years 1–4 the expected cash flow is about 18.8 million euros, and relative CFaR grows from year to year (from about 0.48 to 0.97 million euros), because the exchange rate and LIBOR of the later years are more and more uncertain; in year 5, because of the repayment of the dollar principal, the expected cash flow is about −77 million euros and absolute CFaR about −117 million euros. (b) Positive correlation reduces the risk: if LIBOR rises (more expensive interest), the exchange rate also tends to rise (weaker dollar, cheaper purchase of dollars for euros), so the two effects partly cancel each other. With negative correlation they amplify each other. Correlation has no effect on year 1, because the interest is already known. (c) The cash flows are not normal: we divide by the exchange rate, and the reciprocal of a lognormal variable is lognormal too, so the cash flow is a constant minus a lognormal variable, with a distribution that has a long left tail (negative skewness). In year 1 this is hardly visible, because the interest is small compared with the income from the investment, but in year 5, when the principal of 100 million dollars has to be converted too, it can be seen with the naked eye.</p>
<p><b>What could the company do?</b> The risk of year 5 comes from the currency mismatch: it owes dollars and earns euros. The natural hedge would have been to borrow in euros. Afterwards a cross-currency swap (CCS) does the same: it exchanges the dollar interest and principal for euros, and the floating rate for a fixed one if desired. The cash flow then becomes almost certain, and CFaR is close to zero.</p>
</section>

<section class="sec" id="t16-boot">
<h2><span class="num">8</span>Historical bootstrap EaR: the oil importer</h2>
<p><b>The problem (handout, 3).</b> A Hungarian company imports oil and sells it in the domestic market. In the coming year it sells a fixed 1 million barrels a month at a fixed price of HUF 40,000 per barrel. It always buys the oil at the current market price, in dollars; at the end of each month there is an operating cost of HUF 50 million. Calculate the expected value of the year-end profit and its value at risk with the historical bootstrap method, in forints, at the 95% level, ignoring the time value within the year. (According to the problem we are in October 2022; the monthly time series of the oil price and USD/HUF are available from the beginning of 1999.)</p>
<div class="deal" data-deal="oil"></div>
<p><b>The steps of the method.</b> First we multiply the two time series: the oil price in forints is $P = \text{oil price}_{\text{USD}}\cdot\text{USD/HUF}$, because this is all the company is interested in. (If we drew the two returns separately from different months, the correlation between them would be lost; the time series of the product preserves it automatically.) From this we calculate the monthly returns (284 observations). For one simulated year we draw 12 times a uniformly distributed random index between 1 and 284 (in Excel RANDBETWEEN), move today's price with the return belonging to it ($P_m = P_{m-1}(1+r)$), and add up the monthly results. Repeating this 1000 times we obtain the distribution of the annual result.</p>
<div class="fcard wide">$$\text{E} = \sum_{m=1}^{12}\Big[(40{,}000 - P_m)\cdot Q - 50\ \text{million}\Big], \qquad P_m = P_{m-1}\,(1 + r_{k_m}),\quad k_m \sim \text{uniform}\{1,\dots,284\}$$<p>Today's oil price in forints in October 2022 is 89.76 dollars · 428.57 forints/dollar = HUF 38,468 per barrel, so with an unchanged price the monthly margin is HUF $(40{,}000 - 38{,}468)\cdot 10^6 - 50\cdot 10^6 = 1.48$ billion. The break-even point: HUF $P^{*} = 40{,}000 - 50 = 39{,}950$ per barrel.</p></div>
<div class="viz" id="viz-boot"></div>
<p><b>What do we learn from this?</b> With the real data the solution of the seminar obtained an expected result of about HUF −30.8 billion and a 5% quantile of about HUF −229.6 billion: the company is expected to make a loss. The reason is not that this is a bad business, but that the average of the raw historical returns is about +1.5% a month: between 1999 and 2022 the oil price in forints grew sixteenfold (the oil price rose and the forint weakened as well). The bootstrap projects this trend forward. If we “detrend” the returns by subtracting their average, the expected result becomes about HUF +17.8 billion, while the risk (EaR) remains roughly the same. The lesson: in historical simulation we have to decide whether we also project the past average return into the future. For risk measurement we usually use an expected value calculated from risk-neutral or forward prices, and only the historical fluctuation. The slider of the hedge ratio also shows that a forward purchase of oil and dollars eliminates the whole risk: the company then pays today's forward price, and the result of 17.8 billion is certain.</p>
</section>

<section class="sec" id="t16-folyamat">
<h2><span class="num">9</span>How is a corporate risk management programme built up, and how is a hedge concluded?</h2>
<ol class="steps">
  <li><span class="who">Board, senior management</span><b>Risk policy and appetite.</b> What does the company want to avoid (lack of liquidity, breach of a covenant, falling considerably short of the plan)? For example: “With a probability of 95% next year's EBITDA should not fall below 20 billion forints, and the net debt/EBITDA ratio should stay below 3.” Who may conclude hedges, with what instruments (no speculation), with what limits.</li>
  <li><span class="who">Treasury, controlling</span><b>Mapping the exposures.</b> Which cash flow depends on which risk factor (currency, interest rate, commodity, quantity)? Where is there a natural hedge, and how large is the net exposure by month and year?</li>
  <li><span class="who">Risk management</span><b>Measurement: CFaR, EaR.</b> The model of the factors (volatility, correlation, Cholesky), Monte Carlo or historical simulation, the business model on every scenario, then the quantiles and the contributions: which factor causes the larger part of the risk.</li>
  <li><span class="who">Treasury, chief financial officer</span><b>Hedging strategy.</b> Hedge ratio (for example 70–80% of the exposure of the next 12 months, and a gradually smaller part of the more distant years), instruments (forward, option, swap), terms; recalculating CFaR after hedging and comparing it with the appetite.</li>
  <li><span class="who">Treasury and the banks</span><b>Concluding the deal.</b> A master agreement with the banks (ISDA or a domestic one); the bank sets a counterparty limit for the company (the forward has no price today, but the bank takes credit risk until maturity). Quotes from several banks by phone or on an electronic platform, accepting the best, written confirmation on the same day. Physical delivery or net settlement at maturity.</li>
  <li><span class="who">Accounting</span><b>Hedge accounting (IFRS 9).</b> If the company documents the hedging relationship (hedged item, instrument, objective, effectiveness), the change in value of the hedge appears in profit or loss at the same time as the hedged item (for a cash flow hedge it accumulates in OCI until then), so EaR falls too.</li>
  <li><span class="who">Risk management, board</span><b>Monitoring and reporting.</b> Regular comparison of the profile with the limits, reporting CFaR and the hedge ratio, reviewing the assumptions (volatility, correlation), a stress test for the margin requirement as well.</li>
</ol>
</section>

<section class="sec" id="t16-hibak">
<h2><span class="num">10</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ CFaR is the same as VaR under another name.</b><p class="ok">✓ VaR measures the change in the market value of the portfolio over a short horizon, for a position that can be closed. CFaR measures the distribution of the cash flow of a future period, over a long horizon, with the business running continuously.</p></div>
  <div class="bad"><b>✗ CFaR is one number, there is no need to say which.</b><p class="ok">✓ Relative (expected value minus quantile) or absolute (the quantile itself), and at what confidence level, for which year. The solution of the seminar gives the absolute quantile.</p></div>
  <div class="bad"><b>✗ It is enough to simulate correlated factors separately.</b><p class="ok">✓ With independent simulation the correlation is zero. The correlation has to be built in with the Cholesky transformation, otherwise the risk of the cash flow is wrong (here overestimated for a positive and underestimated for a negative correlation).</p></div>
  <div class="bad"><b>✗ Any symmetric matrix with ones in the main diagonal is a correlation matrix.</b><p class="ok">✓ It also has to be positive definite; for example, with ρ₁₂ = ρ₁₃ = 0.9, ρ₂₃ cannot be −0.9. In such a case the Cholesky decomposition does not exist.</p></div>
  <div class="bad"><b>✗ The expected value of the log return is zero, so there is no trend.</b><p class="ok">✓ If the expected value of the log return is zero, the expected value of the level grows by a factor of $e^{\sigma^2/2}$. The “no trend” assumption needs a drift of $m = -\sigma^2/2$.</p></div>
  <div class="bad"><b>✗ The bootstrap is model-free, so it is certainly unbiased.</b><p class="ok">✓ It also projects the past trend and period forward, and assumes that the monthly returns are independent. In the example the raw sample is what gives an expected loss.</p></div>
  <div class="bad"><b>✗ The aim of hedging is to increase profit, and the forward rate is a forecast of the future exchange rate.</b><p class="ok">✓ Hedging reduces the uncertainty of the cash flow; the forward rate is determined by interest parity. Afterwards the hedged company can also “lose” compared with the unhedged one (or with the booked value: −6,349 pounds in the example).</p></div>
  <div class="bad"><b>✗ ERM is the task of the risk management department.</b><p class="ok">✓ The board determines the appetite, the business lines take and manage the risk, risk management aggregates and checks, internal audit reviews; the culture depends on everyone.</p></div>
</div>
</section>

<section class="sec" id="t16-quiz">
<h2><span class="num">11</span>Practice questions</h2>
<div class="quiz">
<details><summary>What is the difference between top-down and bottom-up risk management, and why are both needed in ERM? (Hull 24.1)</summary>
<div class="ans">Bottom-up: the risks of the business lines are measured and aggregated. Top-down: the starting point is the risk appetite of the whole organisation, and this is broken down into limits for the business lines. The first needs an objective (what is the total permitted risk), the second a check (does the risk actually taken fit into the appetite), so they do not work without each other.</div></details>
<details><summary>What is the Bowman paradox? (Hull 24.2)</summary>
<div class="ans">Bowman (1980) found a negative relationship between the risk and return of companies in most industries, contrary to theory. One explanation: companies in trouble have few competitive advantages and tend to take unjustifiably large risks (projects with a small chance that promise survival).</div></details>
<details><summary>Handout 1: with a probability of 90% a fund does not want to lose more than 20% in a year. The average annual return of the S&P 500 between 1970 and 2013 is 11.92%, its standard deviation 17.63%, the risk-free return 3%. What beta should the portfolio have?</summary>
<div class="ans">$N^{-1}(0.1) = -1.2816$, so $\beta = \dfrac{-0.2 - 0.03}{0.1192 - 0.03 - 1.2816\cdot 0.1763} = \dfrac{-0.23}{-0.1367} = 1.68$. The fund can invest 168% of its wealth in the market portfolio, that is, it can also borrow 68% for it.</div></details>
<details><summary>Hull 24.6 and 24.10: what beta corresponds to the appetites “with a probability of 90% a loss of at most 20%, risk-free return 3%” and “with a probability of 97.5% a loss of at most 25%, risk-free return 2.5%”, if the mean of the market is 12.45% and its standard deviation 16.88%?</summary>
<div class="ans">24.6: $\beta = (-0.2-0.03)/(0.1245-0.03-1.2816\cdot 0.1688) = 1.89$. 24.10: $\beta = (-0.25-0.025)/(0.1245-0.025-1.96\cdot 0.1688) = 1.19$.</div></details>
<details><summary>Hull 24.7: what interest rate does Metro do Porto pay six years after the start of the deal if Euribor is 8% from year 2?</summary>
<div class="ans">From year 2 the spread grows by $2\cdot(8\%-6\%) = 4$ percentage points a quarter (D = 0, because Euribor is outside the band). There are 16 quarters between years 2 and 6, so the spread is 64% and the interest rate paid $1.76\% + 64\% = 65.76\%$.</div></details>
<details><summary>How does CFaR differ from VaR? Why is VaR not enough for a company?</summary>
<div class="ans">VaR measures the change in the market value of a portfolio that can be closed, over a short (1–10 day) horizon. The exposure of a company comes from its operations (factory, customers, contracts), it cannot be closed, and the question is whether in a future period (quarter, year) the cash flow will be enough for the obligations and the investments; CFaR measures this, separately for each year.</div></details>
<details><summary>Why is the CFaR of year 5 much larger than that of years 1–4 in problem 2 of the handout? How could it be reduced?</summary>
<div class="ans">Because in year 5 the principal of 100 million dollars also has to be converted, with five years of accumulated exchange rate uncertainty (over five years the standard deviation is about $10\%\cdot\sqrt 5 \approx 22\%$). The company owes dollars and earns euros: a currency mismatch. It can be reduced with a euro loan (natural hedge), a cross-currency swap (CCS) or a forward purchase of dollars for the principal.</div></details>
<details><summary>How does the correlation of the two factors affect the cash flow in problem 2 of the handout?</summary>
<div class="ans">A higher LIBOR increases the dollar interest (bad), a higher EUR/USD exchange rate reduces the value of the interest in euros (good). With positive correlation the two effects typically occur together and cancel each other, so CFaR is smaller; with negative correlation they amplify each other. There is no effect on year 1, because the interest is already known.</div></details>
<details><summary>Are the cash flows of problem 2 of the handout normally distributed?</summary>
<div class="ans">No. We divide the dollar payment by the exchange rate, and the reciprocal of a lognormal exchange rate is lognormal too, so the cash flow is a constant minus a lognormal variable: a negatively skewed distribution with a long left tail. In year 5 this is visible because of the principal; in year 1 the exposure is small, so it hardly shows.</div></details>
<details><summary>Write down the Cholesky matrix for ρ = 0.5 and turn the independent pair ε = (1; −0.5) into a correlated one!</summary>
<div class="ans">$L = \begin{pmatrix}1 & 0\\ 0.5 & 0.866\end{pmatrix}$, so $x_1 = 1$, $x_2 = 0.5\cdot 1 + 0.866\cdot(-0.5) = 0.067$.</div></details>
<details><summary>What are the three types of currency risk? Give an example of each!</summary>
<div class="ans">Transaction: the pound value of a contracted dollar receivable (the example of the lecture). Translation: converting the balance sheet of a foreign subsidiary at consolidation (IAS 21, OCI). Economic: a strong forint damages the competitiveness of an exporter with forint costs in future business not yet contracted.</div></details>
<details><summary>In the example of the lecture, why is the result of the hedged company −6,349 pounds relative to the booked receivable, and why does the lecture write −6,800?</summary>
<div class="ans">The receivable was booked at 1.25 as 800,000 pounds, and with the forward 1,000,000/1.26 = 793,651 pounds come in: −6,349 pounds, which is the difference between the forward and the spot rate (the interest rate difference of the two currencies). Broken down: the revaluation of the receivable at 1.21 is +26,446 and the result of the forward −32,795 pounds; the lecture used the rounded 0.026 and 0.0328 million, which is why it obtained −6,800.</div></details>
<details><summary>What is the interest rate of synthetic forint funding if the company can borrow euros at 4%, the forint money market rate is 6.5% and the euro one 3%?</summary>
<div class="ans">$k^{*} \approx k_{\text{EUR}} + r_{\text{HUF}} - r_{\text{EUR}} = 4\% + 6.5\% - 3\% = 7.5\%$. It is worth it if a forint loan is more expensive than this.</div></details>
<details><summary>Why does the bootstrap example give an expected loss, and what should be done?</summary>
<div class="ans">Because the average of the raw historical monthly returns is about +1.5% (the oil price in forints grew sixteenfold between 1999 and 2022), and the bootstrap projects this trend into the future. For risk measurement the returns have to be detrended (or the forward price taken as the expected value), and only the fluctuation taken from the past.</div></details>
<details><summary>A disease affects one person in 10,000, and the test is 99% accurate. What is the chance that someone with a positive result is really ill? Which bias does this show?</summary>
<div class="ans">About 1%: of 10,000 people there will be about 100 false positives and 1 true positive, $1/101$. It shows inverting the conditional probability: $P(\text{ill} \mid \text{positive}) \ne P(\text{positive} \mid \text{ill})$.</div></details>
</div>
</section>
`;

  // ---------- 2. Kockázati étvágyból béta (Hull 24.1) ----------
  function vizApp(root) {
    const f = frame(root, 'Beta from the risk appetite: what market exposure can the fund afford? (Hull, formula 24.1)', 'The fund invests a proportion β in the market portfolio and 1 − β risk-free; β > 1 means leverage funded with a loan. In the plane of standard deviation and expected return the blue line shows the possible portfolios (capital allocation line), and the yellow dashed line is the boundary of the risk appetite: above it the return falls below R* with a probability of at most 1 − p. The largest permitted β is the intersection of the two lines.');
    const PRE = [['Hull, Example 24.1', [0.95, -0.10, 0.02, 0.1245, 0.1688]], ['Handout, problem 1', [0.90, -0.20, 0.03, 0.1192, 0.1763]], ['Hull 24.6', [0.90, -0.20, 0.03, 0.1245, 0.1688]], ['Hull 24.10', [0.975, -0.25, 0.025, 0.1245, 0.1688]]];
    modeButtons(f, PRE.map(p => p[0]), i => { const v = PRE[i][1]; [sP, sR, sF, sM, sS].forEach((s, k) => { s.value = v[k]; }); upd(); });
    const sP = slider(f.ctr, { label: 'Safety level p (the probability that the loss is not larger)', min: 0.8, max: 0.995, step: 0.005, value: 0.95, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'The worst permitted annual return R*', min: -0.4, max: -0.02, step: 0.01, value: -0.1, format: p0 }, upd);
    const sF = slider(f.ctr, { label: 'Risk-free return R_F', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const sM = slider(f.ctr, { label: 'Expected return of the market R_M', min: 0.04, max: 0.16, step: 0.0001, value: 0.1245, format: p2 }, upd);
    const sS = slider(f.ctr, { label: 'Standard deviation of the market σ_M', min: 0.08, max: 0.3, step: 0.0001, value: 0.1688, format: p2 }, upd);
    function upd() {
      const p = sP.value, R = sR.value, RF = sF.value, RM = sM.value, s = sS.value, z = normInv(1 - p), den = RM - RF + z * s, binds = den < 0, b = binds ? (R - RF) / den : NaN;
      const smax = 0.5, calEnd = RF + (RM - RF) / s * smax;
      const yLo = niceDn(Math.min(R, RF) - 0.03, 0.05), yHi = niceUp(Math.max(calEnd, RM, 0.25) + 0.02, 0.05);
      const muP = RF + b * (RM - RF), sgP = b * s;
      const ser = [{ type: 'line', data: [[0, RF], [smax, calEnd]], color: C1, width: 2.2, hover: false }, { type: 'line', data: [[0, R], [smax, R - z * smax]], color: C4, width: 2, dash: '6 4', hover: false },
        { type: 'hline', value: 0, color: MUTED, dash: '2 4' }, { type: 'points', data: [[s, RM]], color: C3, r: 6 }, { type: 'points', data: [[0, RF]], color: C1, r: 5 }];
      if (binds && sgP <= smax) ser.push({ type: 'vline', value: sgP, color: C2, dash: '3 4' }, { type: 'points', data: [[sgP, muP]], color: C2, r: 7 });
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [0, smax], label: 'Standard deviation of the portfolio σ_P', format: p0 }, y: { domain: [yLo, yHi], label: 'Expected return μ_P', format: p0 },
        legend: [{ label: 'capital allocation line (β varies)', color: C1 }, { label: 'boundary of the appetite: μ = R* + |z|·σ', color: C4 }, { label: 'market portfolio (β = 1)', color: C3, point: true }, { label: 'largest permitted β', color: C2, point: true }],
        series: ser, tooltip: q => `σ = ${p1(q[0])}, μ = ${p2(q[1])}${Math.abs(q[0] - s) < 1e-9 ? ' (market)' : ''}` });
      f.out.innerHTML = `<span>z = N⁻¹(1 − p): <b>${n3(z)}</b></span>` + (binds ? `<span>Permitted β: <b>${n3(b)}</b></span><span>Market part: <b>${p0(b)}</b>, risk-free part: <b>${p0(1 - b)}</b></span><span>μ_P = ${p2(muP)}, σ_P = ${p2(sgP)}</span>`
        : '<span><b>The condition is not binding</b>: the market excess return is so large relative to the standard deviation that it holds for any β.</span>');
      const steps = [
        ['The standard normal quantile belonging to the safety level (negative, because it is about the lower tail):', String.raw`z = N^{-1}(1-p) = N^{-1}(${F(1 - p, 3)}) = ${F(z, 4)}`],
        ['The expected return and standard deviation of the portfolio with β:', String.raw`\mu_P = (1-\beta)\cdot ${F(RF * 100, 2)}\% + \beta\cdot ${F(RM * 100, 2)}\%, \qquad \sigma_P = \beta\cdot ${F(s * 100, 2)}\%`],
        ['The condition: \\(P(R_P \\lt R^{*}) = 1-p\\), that is, \\(\\mu_P + z\\,\\sigma_P = R^{*}\\). Solving for β (Hull, formula 24.1):', String.raw`\beta = \frac{R^{*} - R_F}{R_M - R_F + z\,\sigma_M} = \frac{${F(R, 2)} - ${F(RF, 4)}}{${F(RM, 4)} - ${F(RF, 4)} ${z < 0 ? '-' : '+'} ${F(Math.abs(z), 4)}\cdot ${F(s, 4)}} = \frac{${F(R - RF, 4)}}{${F(den, 4)}}${binds ? ` = ${F(b, 3)}` : ''}`],
      ];
      if (binds) {
        steps.push(['Check: with this beta the return falls below \\(R^{*}\\) with a probability of exactly \\(1-p\\).', String.raw`\mu_P = ${F(muP * 100, 2)}\%,\quad \sigma_P = ${F(sgP * 100, 2)}\%,\quad N\Big(\frac{${F(R * 100, 1)} - ${F(muP * 100, 2)}}{${F(sgP * 100, 2)}}\Big) = N(${F((R - muP) / sgP, 4)}) = ${F(N((R - muP) / sgP), 3)}`]);
        steps.push([b > 1 ? `Interpretation: β > 1, so the fund invests ${p0(b)} of its wealth in the market and funds the difference (${p0(b - 1)}) with a loan. This is leverage: the condition still just holds, because the market excess return is large enough.` : `Interpretation: ${p0(b)} of the wealth goes into the market portfolio, ${p0(1 - b)} into the risk-free asset. With a larger β the return would fall below R* with a probability larger than 1 − p.`, null]);
      } else steps.push(['The denominator is not negative: the lower quantile \\(\\mu_P + z\\sigma_P\\) grows with β, so the condition holds for every positive β. In this case this part of the appetite does not limit beta, and another consideration (for example ES, liquidity, a leverage limit) decides.', null]);
      steps.push(['Try the buttons: in the handout problem (90%, −20%) beta is 1.68, in Hull\'s example (95%, −10%) 0.69. The stricter the safety level or the loss limit, the smaller the permitted market exposure.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. A Metro do Porto hógolyó-swapja ----------
  function vizSnow(root) {
    const f = frame(root, 'The snowball swap: how much does Metro do Porto pay? (Hull 24.2, 24.7, 24.9)', '14 years by quarter. In the first two years the spread is zero, after that it changes every quarter according to the formula. Two modes: a Euribor path consisting of two stages, or a random walk in which Euribor receives a normally distributed change with a standard deviation of x basis points every quarter (Hull 24.9). The dashed horizontal lines mark the 2–6% band.');
    let mode = 0, seed = 7;
    modeButtons(f, ['Two-stage path', 'Random path (Hull 24.9)'], i => { mode = i; vis(); upd(); });
    const sA = slider(f.ctr, { label: 'Euribor between years 2 and 6', min: -0.5, max: 9, step: 0.1, value: 1, format: v => n1(v) + '%' }, upd);
    const sB = slider(f.ctr, { label: 'Euribor after year 6', min: -0.5, max: 9, step: 0.1, value: 3, format: v => n1(v) + '%' }, upd);
    const sX = slider(f.ctr, { label: 'Standard deviation of the quarterly change in Euribor x (basis points)', min: 5, max: 60, step: 5, value: 50, format: n0 }, upd);
    const bt = actionButton(f, 'New random path', () => { seed += 1; upd(); });
    function vis() { sA.el.style.display = sB.el.style.display = mode ? 'none' : ''; sX.el.style.display = bt.parentElement.style.display = mode ? '' : 'none'; }
    function run(R) { const s = []; let cur = 0; R.forEach((r, q) => { if (q >= 8) { const D = r >= 2 && r <= 6 ? 0.5 : 0; cur = Math.max(0, cur + 2 * Math.max(2 - r, 0) + 2 * Math.max(r - 6, 0) - D); } s.push(cur); }); return s; }
    function walk(r, x) { const R = [4]; for (let q = 1; q < 56; q++) R.push(R[q - 1] + x / 100 * normal(r)); return R; }
    function upd() {
      const x = sX.value; let R;
      if (mode === 0) R = Array.from({ length: 56 }, (_, q) => (q < 8 ? 4 : q < 24 ? sA.value : sB.value)); else R = walk(rng(seed * 7919), x);
      const S = run(R), rate = S.map(v => 1.76 + v), avg = mean(rate), q6 = 23;
      const step = a => a.flatMap((v, q) => [[q / 4, v], [(q + 1) / 4, v]]);
      const yHi = niceUp(Math.max(10, ...rate, ...R) * 1.08, 5), yLo = Math.min(-1, niceDn(Math.min(...R) - 0.5, 1));
      let dist = '';
      if (mode === 1) { const r2 = rng(12345 + x), av = []; for (let k = 0; k < 500; k++) { const RR = walk(r2, x); av.push(mean(run(RR).map(v => 1.76 + v))); } av.sort((a, b) => a - b); dist = `<span>500 random paths, 14-year average rate: 5%: <b>${n2(pctl(av, 0.05))}%</b>, median: <b>${n2(pctl(av, 0.5))}%</b>, 95%: <b>${n2(pctl(av, 0.95))}%</b></span>`; }
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [0, 14], label: 'Year', format: n0 }, y: { domain: [yLo, yHi], label: 'Interest rate (%)', format: n0 },
        legend: [{ label: '3-month Euribor (R)', color: C1 }, { label: 'the rate paid by the railway: 1.76% + spread', color: C2 }, { label: 'original funding cost: 4.76%', color: C4 }],
        series: [{ type: 'hline', value: 2, color: MUTED, dash: '3 5' }, { type: 'hline', value: 6, color: MUTED, dash: '3 5' }, { type: 'hline', value: 4.76, color: C4, dash: '6 4', width: 1.6 },
          { type: 'line', data: step(R), color: C1, width: 2 }, { type: 'line', data: step(rate), color: C2, width: 2.4 }, { type: 'vline', value: 6, color: MUTED, dash: '2 4' }],
        tooltip: p => `year ${n2(p[0])}: ${n2(p[1])}%` });
      f.out.innerHTML = `<span>Rate paid at the end of year 6: <b>${n2(rate[q6])}%</b></span><span>Highest: <b>${n2(Math.max(...rate))}%</b></span><span>14-year average: <b>${n2(avg)}%</b> (4.76% without the swap)</span>` + dist;
      const prev = S[q6 - 1], r6 = R[q6], D6 = r6 >= 2 && r6 <= 6 ? 0.5 : 0, lo = 2 * Math.max(2 - r6, 0), hi = 2 * Math.max(r6 - 6, 0);
      explain(f.calc, null, [
        ['In the first two years (8 quarters) the spread is zero, the railway pays 1.76% instead of 4.76%: a saving of 3 percentage points a year.', String.raw`\text{spread}_{0} = \dots = \text{spread}_{7} = 0`],
        ['After that, every quarter twice the deviation outside the 2–6% band is added to the previous spread, and the “digital coupon” D is deducted if Euribor is inside the band:', String.raw`\text{spread}_n = \max\big[0;\ \text{spread}_{n-1} + 2\max(2\% - R_n; 0) + 2\max(R_n - 6\%; 0) - D_n\big]`],
        [`The last quarter of year 6 (quarter 24) on the current path: the previous spread is ${n2(prev)}%, Euribor ${n2(r6)}%.`, String.raw`\text{spread} = \max\big[0;\ ${F(prev, 2)} + ${F(lo, 2)} + ${F(hi, 2)} - ${F(D6, 1)}\big] = ${F(S[q6], 2)}\%, \qquad \text{interest rate} = 1.76\% + ${F(S[q6], 2)}\% = ${F(rate[q6], 2)}\%`],
        ['The average interest rate over the 14 years (quarterly average), compared with 4.76% without the swap:', String.raw`\overline{\text{interest rate}} = \frac{1}{56}\sum_{n=0}^{55}\big(1.76\% + \text{spread}_n\big) = ${F(avg, 2)}\%`],
        ['The trap is the accumulation: if Euribor stays at 0.5% (as after 2012), the spread grows by 3 percentage points a quarter, 12 a year, and if Euribor later returns to the band, it falls by only 0.5 points a quarter (Hull). Hull 24.7: with a Euribor of 8% the spread is 16 · 4 = 64% by the end of year 6, and the interest rate 65.76%. Try the random path with a large x: the right tail of the distribution of the average rate is huge.', null],
      ]);
    }
    vis(); upd();
  }

  // ---------- 4. Kintlévőség fedezése határidős ügylettel ----------
  function vizFx(root) {
    const f = frame(root, 'Hedged and unhedged receivable: how many pounds does the company receive on 15 August?', 'The horizontal axis is the spot rate on 15 August (USD/GBP: how many dollars is one pound). The unhedged company converts the customer\'s dollars at the exchange rate of that day, the hedged one at the forward rate; with partial hedging it is the weighted average of the two. The dashed line is the 800,000 pounds booked on 15 June.');
    const sT = slider(f.ctr, { label: 'Spot rate on 15 August (USD/GBP)', min: 1.1, max: 1.4, step: 0.005, value: 1.21, format: n3 }, upd);
    const sH = slider(f.ctr, { label: 'Hedge ratio h', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Forward rate K (USD/GBP)', min: 1.2, max: 1.32, step: 0.005, value: 1.26, format: n3 }, upd);
    function upd() {
      const ST = sT.value, h = sH.value, K = sK.value, book = 1e6 / 1.25, un = 1e6 / ST, fw = h * 1e6 / K + (1 - h) * un, reval = un - book, fres = h * (1e6 / K - un);
      const xs = Array.from({ length: 61 }, (_, i) => 1.1 + i * 0.005);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [1.1, 1.4], label: 'Spot rate on 15 August (USD/GBP)', format: n2 }, y: { domain: [700, 920], label: 'Amount received (thousand GBP)', format: n0 },
        legend: [{ label: 'unhedged: 1,000,000 / S', color: C2 }, { label: `hedged (h = ${p0(h)})`, color: C1 }, { label: 'booked receivable (1.25)', color: C4 }],
        series: [{ type: 'hline', value: book / 1000, color: C4, dash: '6 4' }, { type: 'line', data: xs.map(x => [x, 1000 / x]), color: C2, width: 2.2 },
          { type: 'line', data: xs.map(x => [x, (h * 1e6 / K + (1 - h) * 1e6 / x) / 1000]), color: C1, width: 2.2 }, { type: 'vline', value: ST, color: MUTED, dash: '3 4' },
          { type: 'points', data: [[ST, un / 1000]], color: C2, r: 6 }, { type: 'points', data: [[ST, fw / 1000]], color: C1, r: 6 }],
        tooltip: p => `S = ${n3(p[0])}: ${n1(p[1])} thousand GBP` });
      f.out.innerHTML = `<span>Unhedged: <b>${n0(un)}</b> GBP</span><span>Hedged: <b>${n0(fw)}</b> GBP</span><span>Difference from the booked amount: unhedged <b>${n0(un - book)}</b>, hedged <b>${n0(fw - book)}</b> GBP</span>`;
      explain(f.calc, null, [
        ['On 15 June the invoice is booked at that day\'s exchange rate of 1.25:', String.raw`\frac{1{,}000{,}000}{1.25} = 800{,}000\ \text{GBP}`],
        [`On 15 August the dollar converts at ${n3(ST)}, and the revaluation of the receivable is:`, String.raw`\frac{1{,}000{,}000}{${F(ST, 3)}} - 800{,}000 = ${F(un, 0)} - 800{,}000 = ${F(reval, 0)}\ \text{GBP}`],
        [`The result of the forward: ${p0(h)} of the dollars is sold at ${n3(K)} instead of the market ${n3(ST)}:`, String.raw`${F(h, 2)}\cdot\Big(\frac{1{,}000{,}000}{${F(K, 3)}} - \frac{1{,}000{,}000}{${F(ST, 3)}}\Big) = ${F(fres, 0)}\ \text{GBP}`],
        ['Together: the booked amount plus the revaluation plus the result of the forward. With full hedging this is \\(1\\,000\\,000/K\\), whatever the exchange rate is.', String.raw`800{,}000 + (${F(reval, 0)}) + (${F(fres, 0)}) = ${F(fw, 0)}\ \text{GBP}`],
        ['The numbers of the lecture (S = 1.21, K = 1.26, full hedging): revaluation +26,446, forward −32,795, altogether −6,349 pounds (with rounded millions: 0.026 − 0.0328 ≈ −0.0068 million). The −6,349 pounds come from the difference between the forward and the spot rate, and the company already knew this in June. Try it: if the exchange rate were 1.32 in August, the hedge would “win”; the point is that the pound amount can be known in advance.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Cholesky: létezik-e a felbontás? ----------
  function vizChol(root) {
    const f = frame(root, 'Does the Cholesky decomposition exist? Three correlations at the same time', 'Three risk factors: 1 = EUR/USD exchange rate, 2 = dollar interest rate, 3 = oil price (the correlations are illustrative). The chart shows the determinant of the correlation matrix as a function of ρ₂₃, with the other two correlations fixed. Where the determinant is positive (highlighted band), the matrix is positive definite and the decomposition exists.');
    const PRE = [['Illustrative example', [0.5, -0.3, 0.2]], ['The portfolio of Topic 1', [0.48, 0.3, 0.19]], ['Impossible matrix', [0.9, 0.9, -0.9]]];
    modeButtons(f, PRE.map(p => p[0]), i => { const v = PRE[i][1]; [s12, s13, s23].forEach((s, k) => { s.value = v[k]; }); upd(); });
    const s12 = slider(f.ctr, { label: 'ρ₁₂ (exchange rate – interest rate)', min: -0.95, max: 0.95, step: 0.01, value: 0.5, format: n2 }, upd);
    const s13 = slider(f.ctr, { label: 'ρ₁₃ (exchange rate – oil)', min: -0.95, max: 0.95, step: 0.01, value: -0.3, format: n2 }, upd);
    const s23 = slider(f.ctr, { label: 'ρ₂₃ (interest rate – oil)', min: -0.95, max: 0.95, step: 0.01, value: 0.2, format: n2 }, upd);
    function upd() {
      const a = s12.value, b = s13.value, c = s23.value, det = r => 1 + 2 * a * b * r - a * a - b * b - r * r;
      const w = Math.sqrt((1 - a * a) * (1 - b * b)), lo = a * b - w, hi = a * b + w, d = det(c);
      const R = [[1, a, b], [a, 1, c], [b, c, 1]], ch = cholesky(R), L = ch.L, ok = ch.ok;
      const xs = Array.from({ length: 201 }, (_, i) => -1 + i * 0.01), curve = xs.map(x => [x, det(x)]), feas = xs.filter(x => x >= lo && x <= hi).map(x => [x, det(x)]);
      const yMin = niceDn(Math.min(...curve.map(p => p[1]), -0.25), 0.25), yMax = niceUp(Math.max(...curve.map(p => p[1]), 0.25) + 0.1, 0.25);
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-1, 1], label: 'ρ₂₃', format: n1 }, y: { domain: [yMin, yMax], label: 'det R', format: n2 },
        legend: [{ label: 'det R(ρ₂₃)', color: C1 }, { label: 'permitted range', color: C3 }, { label: 'the chosen ρ₂₃', color: ok ? C4 : C2, point: true }],
        series: [{ type: 'area', data: feas, color: C3, opacity: 0.25, base: 0 }, { type: 'hline', value: 0, color: MUTED, dash: '3 4' }, { type: 'line', data: curve, color: C1, width: 2.2 },
          { type: 'vline', value: Math.max(-1, lo), color: C3, dash: '4 4' }, { type: 'vline', value: Math.min(1, hi), color: C3, dash: '4 4' }, { type: 'points', data: [[c, d]], color: ok ? C4 : C2, r: 7 }],
        tooltip: p => `ρ₂₃ = ${n2(p[0])}: det = ${n3(p[1])}` });
      f.out.innerHTML = `<span>det R = <b>${n3(d)}</b></span><span>possible range of ρ₂₃: <b>(${n2(Math.max(-1, lo))}; ${n2(Math.min(1, hi))})</b></span><span>${ok ? '<b>Positive definite: the decomposition exists</b>' : '<b>Not positive definite: the decomposition does not exist</b>'}</span>`;
      const pr = v => (v < 0 ? `(${F(v)})` : F(v)), l22 = Math.sqrt(1 - a * a), l32 = (c - a * b) / l22, rest = 1 - b * b - l32 * l32;
      const steps = [
        ['The first column: the first factor is “itself”, the other elements are the correlations with it.', String.raw`l_{11} = 1, \qquad l_{21} = \rho_{12} = ${F(a)}, \qquad l_{31} = \rho_{13} = ${F(b)}`],
        ['The second column from the formulas of the derivation:', String.raw`l_{22} = \sqrt{1 - ${pr(a)}^2} = ${F(l22, 4)}, \qquad l_{32} = \frac{\rho_{23} - l_{31}l_{21}}{l_{22}} = \frac{${F(c)} - (${F(b)})(${F(a)})}{${F(l22, 4)}} = ${F(l32, 4)}`],
        [ok ? 'The third diagonal element: there is a positive number under the square root.' : 'We get stuck at the third diagonal element: the number under the square root is not positive, so the matrix is not positive definite.', String.raw`l_{33} = \sqrt{1 - l_{31}^2 - l_{32}^2} = \sqrt{1 - ${F(b * b, 4)} - ${F(l32 * l32, 4)}} = \sqrt{${F(rest, 4)}}${ok ? ` = ${F(L[2][2], 4)}` : '\\ \\text{undefined}'}`],
      ];
      if (ok) {
        const e = [1, -0.5, 0.8], x = L.map(r => r.reduce((s, v, k) => s + v * e[k], 0));
        steps.push(['The result, and an example: from the independent draw \\(\\varepsilon = (1;\\ -0.5;\\ 0.8)\\) we obtain correlated factors.', String.raw`L = \begin{pmatrix} 1 & 0 & 0 \\ ${F(a, 3)} & ${F(l22, 3)} & 0 \\ ${F(b, 3)} & ${F(l32, 3)} & ${F(L[2][2], 3)} \end{pmatrix}, \qquad x = L\varepsilon = \begin{pmatrix} ${F(x[0], 3)} \\ ${F(x[1], 3)} \\ ${F(x[2], 3)} \end{pmatrix}`]);
        steps.push(['Check: the third element of the second row of \\(LL^{\\top}\\) gives back \\(\\rho_{23}\\).', String.raw`l_{21}l_{31} + l_{22}l_{32} = (${F(a, 3)})(${F(b, 3)}) + ${F(l22, 3)}\cdot ${F(l32, 3)} = ${F(a * b + l22 * l32, 3)} = \rho_{23}`]);
      } else steps.push(['The solution in practice: manually set correlations have to be corrected to the nearest positive definite matrix (for example by setting the negative eigenvalues to zero and rescaling), or the correlations have to be produced from a factor model.', null]);
      steps.push([`According to the formula of the determinant ρ₂₃ can only be in the range between \\(\\rho_{12}\\rho_{13} \\pm \\sqrt{(1-\\rho_{12}^2)(1-\\rho_{13}^2)}\\): now (${n2(Math.max(-1, lo))}; ${n2(Math.min(1, hi))}). Try the “impossible matrix” button: if two factors both have a correlation of 0.9 with the third, their correlation with each other has to be at least 0.62.`, String.raw`\det R = 1 + 2(${F(a)})(${F(b)})(${F(c)}) - ${pr(a)}^2 - ${pr(b)}^2 - ${pr(c)}^2 = ${F(d, 4)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 7. Monte Carlo CFaR (handout 2.) ----------
  function vizCFaR(root) {
    const f = frame(root, 'Monte Carlo CFaR: the cash flow of the euro investment funded with a dollar loan (handout, 2)', 'In every simulation we generate the paths of the EUR/USD exchange rate and dollar LIBOR for five years with correlated lognormal steps and calculate the net euro cash flow (million euros). Left: the expected value of years 1–4 (point) and the band between the quantiles; year 5 is of a different order of magnitude because of the principal, look at it in the histogram on the right. Right: the histogram of the cash flow of the chosen year.');
    let yr = 0, seed = 11, res = null;
    modeButtons(f, ['year 1', 'year 2', 'year 3', 'year 4', 'year 5'], i => { yr = i; render(); });
    const sRho = slider(f.ctr, { label: 'Correlation ρ (log returns of exchange rate and LIBOR)', min: -0.95, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'Volatility of the exchange rate σ_S', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Volatility of LIBOR σ_r', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Confidence level α', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Number of simulations N', min: 500, max: 10000, step: 500, value: 1000, format: n0 }, upd);
    actionButton(f, 'New simulation (different random numbers)', () => { seed += 1; upd(); });
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function sim(rho, sSv, sRv, n, sd) {
      const r = rng(sd * 104729 + 17), Y = [[], [], [], [], []], mS = -sSv * sSv / 2, mR = -sRv * sRv / 2, c = Math.sqrt(1 - rho * rho); let first = null;
      for (let k = 0; k < n; k++) {
        let S = 1.1, L = 0.01; const det = [];
        for (let t = 1; t <= 5; t++) {
          const e1 = normal(r), e2 = normal(r), x1 = e1, x2 = rho * e1 + c * e2, Lp = L;
          S *= Math.exp(mS + sSv * x1); L *= Math.exp(mR + sRv * x2);
          const usd = (Lp + 0.02) * 100 + (t === 5 ? 100 : 0), cf = ANN - usd / S; Y[t - 1].push(cf);
          if (k === 0) det.push({ e1, e2, x1, x2, S, L, Lp, usd, cf });
        }
        if (k === 0) first = det;
      }
      return { Y, sorted: Y.map(y => y.slice().sort((a, b) => a - b)), first, mS, mR };
    }
    function stats(o, al) { return o.sorted.map((s, i) => ({ m: mean(o.Y[i]), q: pctl(s, 1 - al), u: pctl(s, al), sd: sdev(o.Y[i]) })); }
    function upd() {
      const rho = sRho.value, n = sN.value;
      res = { a: sim(rho, sS.value, sR.value, n, seed), b: sim(-rho, sS.value, sR.value, n, seed) };
      render();
    }
    function render() {
      const al = sA.value, A = stats(res.a, al), B = stats(res.b, al), rho = sRho.value;
      const lo4 = Math.min(...A.slice(0, 4).map(s => s.q)), hi4 = Math.max(...A.slice(0, 4).map(s => s.u));
      const pad = Math.max(0.2, (hi4 - lo4) * 0.15);
      draw(f.plot.children[0], { width: 380, height: 310, autoFit: false, x: { domain: [0.5, 4.5], label: 'Year', ticks: 4, format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) + '.' : '') }, y: { domain: [niceDn(lo4 - pad, 0.5), niceUp(hi4 + pad, 0.5)], label: 'Cash flow (EUR million)', format: n1 },
        legend: [{ label: 'expected value', color: C1, point: true }, { label: `${p0(1 - al)} quantile`, color: C2, point: true }, { label: `${p0(al)} quantile`, color: C3, point: true }],
        series: A.slice(0, 4).map((s, i) => ({ type: 'segment', from: [i + 1, s.q], to: [i + 1, s.u], color: MUTED, width: 3 })).concat([
          { type: 'points', data: A.slice(0, 4).map((s, i) => [i + 1, s.m]), color: C1, r: 6 }, { type: 'points', data: A.slice(0, 4).map((s, i) => [i + 1, s.q]), color: C2, r: 5 }, { type: 'points', data: A.slice(0, 4).map((s, i) => [i + 1, s.u]), color: C3, r: 5 }]),
        tooltip: p => `year ${n0(p[0])}: EUR ${n3(p[1])} million` });
      const ys = res.a.sorted[yr], s = A[yr], lo = ys[0], hi = ys[ys.length - 1], H = histo(ys, lo, hi, 36);
      const skew = mean(res.a.Y[yr].map(v => Math.pow((v - s.m) / s.sd, 3)));
      draw(f.plot.children[1], { width: 380, height: 310, autoFit: false, x: { domain: [lo, hi], label: `Cash flow of year ${yr + 1} (EUR million)`, ticks: 5, format: yr === 4 ? n0 : n2 }, y: { domain: [0, H.max * 1.18], label: 'Frequency', format: n0 },
        legend: [{ label: 'expected value', color: C1 }, { label: `${p0(1 - al)} quantile`, color: C2 }],
        series: [{ type: 'area', data: H.pts, color: C5, opacity: 0.35 }, { type: 'line', data: H.pts, color: C5, width: 1.2, hover: false }, { type: 'vline', value: s.m, color: C1, width: 2, dash: '' }, { type: 'vline', value: s.q, color: C2, width: 2, dash: '6 4' }] });
      f.out.innerHTML = `<span>Year ${yr + 1}: E[CF] = <b>${n3(s.m)}</b></span><span>${p0(1 - al)} quantile (absolute CFaR): <b>${n3(s.q)}</b></span><span>Relative CFaR: <b>${n3(s.m - s.q)}</b></span><span>The same with ρ = ${n2(-rho)}: quantile ${n3(B[yr].q)}, relative ${n3(B[yr].m - B[yr].q)}</span><span>Skewness: <b>${n2(skew)}</b></span>`;
      const p = res.a.first, mS = res.a.mS, mR = res.a.mR, sSv = sS.value, sRv = sR.value, n = sN.value, h = (n - 1) * (1 - al), i0 = Math.floor(h);
      const z = normInv(1 - al), q1 = ANN - 3 / (1.1 * Math.exp(mS + sSv * z));
      const row = (k, X, Y2) => `${k + 1} & ${F(X[k].m, 3)} & ${F(X[k].q, 3)} & ${F(X[k].m - X[k].q, 3)} & ${F(Y2[k].q, 3)} & ${F(Y2[k].m - Y2[k].q, 3)}`;
      explain(f.calc, null, [
        ['The parameters. For the “no trend” assumption the expected value of the log return is \\(m = -\\sigma^2/2\\); the annuity of the investment:', String.raw`m_S = -\frac{${F(sSv, 2)}^2}{2} = ${F(mS, 5)}, \quad m_r = -\frac{${F(sRv, 2)}^2}{2} = ${F(mR, 5)}, \quad \frac{90.909\cdot 0.06}{1 - 1.06^{-5}} = ${F(ANN, 4)}`],
        [`Year 1 of the first simulated path: two independent standard normal numbers, then the Cholesky step (ρ = ${n2(rho)}):`, String.raw`\varepsilon = (${F(p[0].e1, 3)};\ ${F(p[0].e2, 3)}) \;\Rightarrow\; x_1 = ${F(p[0].x1, 3)},\quad x_2 = ${F(rho, 2)}\cdot (${F(p[0].e1, 3)}) + ${F(Math.sqrt(1 - rho * rho), 3)}\cdot (${F(p[0].e2, 3)}) = ${F(p[0].x2, 3)}`],
        ['The new values of the factors, and the cash flow of year 1 (the interest is already known with today\'s LIBOR of 1%: 3 million dollars):', String.raw`S_1 = 1.1\,e^{${F(mS, 4)} + ${F(sSv, 2)}\cdot (${F(p[0].x1, 3)})} = ${F(p[0].S, 4)}, \quad r_1 = 0.01\,e^{${F(mR, 5)} + ${F(sRv, 2)}\cdot (${F(p[0].x2, 3)})} = ${F(p[0].L * 100, 4)}\%, \quad \text{CF}_1 = ${F(ANN, 3)} - \frac{3}{${F(p[0].S, 4)}} = ${F(p[0].cf, 3)}`],
        ['In year 2 the LIBOR at the end of year 1 already matters, and in year 5 the principal appears too:', String.raw`\text{CF}_2 = ${F(ANN, 3)} - \frac{(${F(p[1].Lp * 100, 4)}\% + 2\%)\cdot 100}{${F(p[1].S, 4)}} = ${F(p[1].cf, 3)}, \qquad \text{CF}_5 = ${F(ANN, 3)} - \frac{${F(p[4].usd, 3)}}{${F(p[4].S, 4)}} = ${F(p[4].cf, 3)}`],
        [`The quantile: we sort the ${n0(n)} simulated values; the ${p0(1 - al)} quantile is at position \\(j = (N-1)(1-\\alpha)\\) (counted from 0), interpolated between two neighbouring elements, as the PERCENTILE function of Excel calculates it.`, String.raw`j = ${F(n - 1, 0)}\cdot ${F(1 - al, 2)} = ${F(h, 2)} \;\Rightarrow\; q = y_{(${i0})} + ${F(h - i0, 2)}\,\big(y_{(${i0 + 1})} - y_{(${i0})}\big) = ${F(s.q, 3)}`],
        [`All the years (million euros; the last two columns with the same random numbers, for ρ = ${n2(-rho)}):`, String.raw`\begin{array}{c|ccc|cc} \text{year} & \mathbb{E}[\text{CF}] & q & \text{CFaR} & q\ (-\rho) & \text{CFaR}\ (-\rho) \\ \hline ${[0, 1, 2, 3, 4].map(k => row(k, A, B)).join(String.raw` \\ `)} \end{array}`],
        ['Check for year 1 with an exact formula: the cash flow is an increasing function of the exchange rate, so its quantile can be calculated from the quantile of the exchange rate. The simulation result is close to this, the difference is sampling error (it falls as N grows).', String.raw`q_{${F((1 - al) * 100, 0)}\%}(\text{CF}_1) = ${F(ANN, 3)} - \frac{3}{1.1\,e^{${F(mS, 4)} + ${F(sSv, 2)}\cdot(${F(z, 3)})}} = ${F(q1, 3)}`],
        ['Try it: moving the correlation between −0.95 and +0.95, the quantiles of years 2–4 change noticeably (with positive correlation the effects of the interest rate and the exchange rate cancel each other), that of year 1 does not. Year 5 is dominated by the exchange rate risk of the principal, and the skewness is the largest here; with a large exchange rate volatility the histogram has a visibly long left tail.', null],
      ]);
    }
    upd();
  }

  // ---------- 8. Historikus bootstrap EaR (handout 3.) ----------
  function vizBoot(root) {
    const f = frame(root, 'Historical bootstrap: the annual result of the oil importer (handout, 3)', 'The sample is 284 monthly returns of the oil price in forints. An illustrative sample is used here, which we calibrated to the mean (+1.54% a month), standard deviation (10.50%) and fat tail of the real time series (1999–2022); the solution of the seminar uses the real data. Left: the distribution of the annual result (HUF billion). Right: 25 simulated price paths and the break-even point.');
    // illusztratív minta: Student-t (5 szabadságfok), pontosan a historikus átlagra és szórásra skálázva
    const SAMPLE = (() => { const r = rng(221), s = []; for (let i = 0; i < 284; i++) { const z = normal(r); let c = 0; for (let k = 0; k < 5; k++) { const g = normal(r); c += g * g; } s.push(z / Math.sqrt(c / 5)); }
      const m = mean(s), sd = sdev(s); return s.map(x => (x - m) / sd * 0.104968 + 0.015414); })();
    const P0 = 38468.4432, SELL = 40000, Q = 1e6, OPEX = 50e6;
    let demean = false, seed = 3;
    modeButtons(f, ['Raw returns (with trend)', 'Detrended returns'], i => { demean = i === 1; upd(); });
    const sH = slider(f.ctr, { label: 'Hedge ratio h (this part of the monthly oil purchase is at the forward price)', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Number of simulated years', min: 1000, max: 10000, step: 1000, value: 1000, format: n0 }, upd);
    actionButton(f, 'New simulation (different random draws)', () => { seed += 1; upd(); });
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    const mu = mean(SAMPLE);
    function upd() {
      const h = sH.value, al = sA.value, n = sN.value, r = rng(seed * 7727 + 5), out = [], paths = []; let first = null;
      for (let k = 0; k < n; k++) {
        let P = P0, tot = 0; const pth = [[0, P0]], det = [];
        for (let m = 1; m <= 12; m++) {
          const idx = Math.floor(r() * SAMPLE.length), ret = SAMPLE[idx] - (demean ? mu : 0); P *= 1 + ret;
          const res = ((SELL - (h * P0 + (1 - h) * P)) * Q - OPEX) / 1e9; tot += res; pth.push([m, P]); if (k === 0) det.push({ idx, ret, P, res });
        }
        out.push(tot); if (k < 25) paths.push(pth); if (k === 0) first = det;
      }
      const s = out.slice().sort((a, b) => a - b), E = mean(out), q = pctl(s, 1 - al), pl = out.filter(v => v < 0).length / n;
      const lo = s[0], hi = s[s.length - 1], span = Math.max(hi - lo, 1), H = histo(out, lo - span * 0.01, hi + span * 0.01, 40);
      draw(f.plot.children[0], { width: 380, height: 310, autoFit: false, x: { domain: [lo - span * 0.01, hi + span * 0.01], label: 'Annual result (HUF billion)', ticks: 5, format: n0 }, y: { domain: [0, H.max * 1.18], label: 'Frequency', format: n0 },
        legend: [{ label: 'expected value', color: C1 }, { label: `${p0(1 - al)} quantile`, color: C2 }],
        series: [{ type: 'area', data: H.pts, color: C5, opacity: 0.35 }, { type: 'line', data: H.pts, color: C5, width: 1.2, hover: false }, { type: 'vline', value: E, color: C1, width: 2, dash: '' }, { type: 'vline', value: q, color: C2, width: 2, dash: '6 4' }] });
      const allP = paths.flat().map(p => p[1]), pLo = niceDn(Math.min(...allP, 30000), 5000), pHi = niceUp(Math.max(...allP, 45000), 5000);
      draw(f.plot.children[1], { width: 380, height: 310, autoFit: false, x: { domain: [0, 12], label: 'Month', ticks: 4, format: n0 }, y: { domain: [pLo, pHi], label: 'Oil price in forints (HUF/barrel)', format: n0 },
        legend: [{ label: 'simulated price paths', color: C1 }, { label: 'break-even point: HUF 39,950', color: C4 }],
        series: paths.map(pt => ({ type: 'line', data: pt, color: C1, width: 1, hover: false })).concat([{ type: 'hline', value: 39950, color: C4, dash: '6 4', width: 1.8 }, { type: 'points', data: [[0, P0]], color: C4, r: 5 }]),
        tooltip: p => `HUF ${n0(p[1])}/barrel` });
      f.out.innerHTML = `<span>Expected result: <b>HUF ${n1(E)}</b> billion</span><span>${p0(1 - al)} quantile: <b>HUF ${n1(q)}</b> billion</span><span>EaR (relative): <b>HUF ${n1(E - q)}</b> billion</span><span>Probability of a loss: <b>${p0(pl)}</b></span>`;
      const d = first, sMean = mean(SAMPLE), sSd = sdev(SAMPLE);
      explain(f.calc, null, [
        [`The sample: 284 monthly returns, mean ${p2(sMean)}, standard deviation ${p2(sSd)}, smallest ${p1(Math.min(...SAMPLE))}, largest ${p1(Math.max(...SAMPLE))}. ${demean ? 'With detrending we subtract the average from every return, so the average of the returns drawn is zero.' : 'The average of the raw returns is positive; over a year this means an expected price rise of about this much:'}`, demean ? String.raw`r_k^{\text{detrended}} = r_k - \bar r = r_k - ${F(sMean * 100, 2)}\%` : String.raw`(1 + \bar r)^{12} - 1 = (1 + ${F(sMean * 100, 2)}\%)^{12} - 1 \approx ${F((Math.pow(1 + sMean, 12) - 1) * 100, 1)}\%`],
        ['The first three months of the first simulated year: every month we draw a random index between 1 and 284 and move the price with the return belonging to it.', String.raw`\begin{gathered}${d.slice(0, 3).map((x, i) => String.raw`m=${i + 1}:\ k=${x.idx + 1},\ r=${F(x.ret * 100, 2)}\%,\ P_{${i + 1}} = ${F(x.P, 0)}`).join(String.raw`\\[3pt]`)}\end{gathered}`],
        [`The monthly result (HUF billion) with the hedge ratio: ${p0(h)} of the purchase is paid at today's forward price of HUF ${n0(P0)}, the rest at the market price. The first month:`, String.raw`\frac{\big(40{,}000 - (${F(h, 2)}\cdot ${F(P0, 0)} + ${F(1 - h, 2)}\cdot ${F(d[0].P, 0)})\big)\cdot 10^6 - 50\cdot 10^6}{10^9} = ${F(d[0].res, 3)}`],
        ['The annual result is the sum of the 12 monthly results (we ignore the time value), and we repeat this for every simulated year:', String.raw`\text{E}^{(1)} = \sum_{m=1}^{12}\text{monthly results}_m = ${F(d.reduce((a, x) => a + x.res, 0), 2)}`],
        [`From the ${n0(n)} sorted annual results the quantile and EaR:`, String.raw`\mathbb{E}[\text{E}] = ${F(E, 2)}, \qquad q_{${F((1 - al) * 100, 0)}\%} = ${F(q, 2)}, \qquad \text{EaR} = ${F(E, 2)} - (${F(q, 2)}) = ${F(E - q, 2)}\ \text{HUF billion}`],
        ['The effect of hedging: the price of the hedged part is certain, so in every scenario the uncertain part of the result shrinks by a factor of \\(1-h\\); with full hedging (h = 100%) the result is certainly 12 · 1.48 = 17.8 billion forints. In reality the forward price is not today\'s price (interest rate difference, contango or backwardation in the oil market), and the dollar would have to be hedged too.', null],
        ['Comparison: with the real data the solution of the seminar obtained an expected result of about HUF −30.8 billion and a 5% quantile of HUF −229.6 billion. Try the detrending: the expected value jumps to about +17.8 billion, while EaR hardly changes. The expected loss thus comes from projecting the past trend forward, not from the risk.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t16'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        CFaR: ['CFaR', 'Cash flow at risk: in relative form the difference between the expected cash flow and the lower (1−α) quantile; in absolute form the quantile itself.'],
        EaR: ['EaR', 'Earnings at risk: like CFaR, but for accounting earnings.'],
        CF: ['CF_t', 'The net cash flow of period t (in the example in million euros).'], Ea: ['E', 'The earnings of the (annual) period; in the bootstrap example the sum of the 12 monthly results.'],
        q: ['q_p', 'The p-quantile of the distribution: the proportion p of the outcomes is smaller than this.'], al: ['α', 'Confidence level (for example 95%).'],
        E: ['𝔼', 'Expected value.'], Ninv: ['N⁻¹(·)', 'The inverse of the standard normal distribution function (quantile function).'], Nf: ['N(·)', 'The standard normal distribution function.'],
        z: ['z', 'Standard normal quantile; z_α = N⁻¹(α), for example z_95% = 1.645.'],
        eps: ['ε', 'Independent standard normal random numbers (or their vector).'], x: ['x', 'Correlated standard normal factors: x = Lε.'],
        L: ['L', 'The Cholesky matrix: a lower triangular matrix for which L·Lᵀ = Σ (or R).'], l: ['l_ij', 'The j-th element of the i-th row of the Cholesky matrix.'],
        Sig: ['Σ', 'The covariance matrix of the risk factors (with the variances in the main diagonal).'], sij: ['σ_ij', 'An element of the covariance matrix Σ: for i = j a variance, otherwise a covariance.'],
        R: ['R', 'Correlation matrix (with 1s in the main diagonal).'], det: ['det', 'Determinant; for a positive definite matrix every principal minor is positive.'],
        rho: ['ρ', 'Correlation coefficient; ρ_ij: the correlation between the log returns of factors i and j.'],
        sig: ['σ', 'Standard deviation, volatility.'], sigS: ['σ_S', 'The annual standard deviation of the log return of the EUR/USD exchange rate (10%).'], sigr: ['σ_r', 'The annual standard deviation of the log return of LIBOR (5%).'],
        sigM: ['σ_M', 'The standard deviation of the return of the market portfolio.'], sigP: ['σ_P', 'The standard deviation of the return of the portfolio: βσ_M.'],
        mu: ['μ', 'Expected value.'], muP: ['μ_P', 'The expected return of the portfolio: (1−β)R_F + βR_M.'],
        beta: ['β', 'The beta of the portfolio: the proportion of wealth invested in the market portfolio (β > 1: leverage).'], betaE: ['β_E', 'The beta of equity (the share), with leverage.'], betaA: ['β_A', 'Asset beta: the beta of the company without leverage.'],
        RF: ['R_F', 'Risk-free return.'], RM: ['R_M', 'The expected return of the market portfolio.'], RP: ['R_P', 'The (random) return of the portfolio.'], Rs: ['R*', 'The worst return permitted in the risk appetite (for example −10%).'],
        p: ['p', 'Safety level: the probability with which the return should not be worse than R*.'],
        S: ['S_t', 'Exchange rate at time t (in problem 2 EUR/USD: dollars per euro; in the hedging example USD/GBP).'], K: ['K', 'Forward exchange rate or price.'],
        r: ['r_t', '12-month dollar LIBOR at the end of year t; it determines the interest of year t+1.'], m: ['m', 'The expected value of the log return (drift); for the “no trend” assumption m = −σ²/2.'],
        P: ['P_m', 'The oil price in forints (HUF/barrel) at the end of month m.'], Q: ['Q', 'The quantity sold each month (1 million barrels).'], h: ['h', 'Hedge ratio: the proportion of the exposure fixed with a forward.'],
        rk: ['r_k', 'The k-th monthly return of the historical sample.'], rbar: ['r̄', 'The average of the historical monthly returns.'],
        ks: ['k*', 'The interest rate of the synthetic funding (turned into forints with a swap).'], kE: ['k_EUR', 'The interest rate of the euro loan.'], rc: ['r_HUF, r_EUR', 'Money market (interbank) rate in the given currency; it determines the forward rate of the swap.'],
        WACC: ['WACC', 'Weighted average cost of capital.'], Ke: ['K_e', 'The cost of equity (CAPM).'], Kd: ['K_d', 'The cost of debt (loans).'], t: ['t', 'Corporate tax rate (because of the tax shield).'],
        EV: ['E/V', 'The proportion of equity in the total value of the company.'], DV: ['D/V', 'The proportion of debt in the total value of the company.'], DE: ['D/E', 'The ratio of debt to equity.'], ERP: ['ERP', 'Equity risk premium.'],
        spr: ['spread_n', 'The spread paid by Metro do Porto above 1.76% in quarter n.'], Rn: ['R_n', '3-month Euribor in quarter n.'], Dn: ['D_n', '“Digital coupon”: 0.5% if 2% ≤ R_n ≤ 6%, otherwise 0.'],
        I: ['𝟙', 'Indicator function: 1 if the condition holds, otherwise 0.'],
      },
      symbols: [
        [String.raw`\\text\{CFaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\alpha)?`, 'CFaR'], [String.raw`\\text\{EaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\alpha)?`, 'EaR'],
        [String.raw`\\text\{CF\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_t|_\d)?`, 'CF'], [String.raw`\\text\{E\}(?:\^\{\(1\)\}|_t)?`, 'Ea'],
        [String.raw`(?<![A-Za-z\\{_])q_\{(?:[^{}]|\{[^{}]*\})*\}|(?<![A-Za-z\\{_])q_p`, 'q'], [String.raw`\\alpha`, 'al'], [String.raw`\\mathbb\{E\}`, 'E'],
        [String.raw`(?<![A-Za-z\\{_])N\^\{-1\}`, 'Ninv'], [String.raw`(?<![A-Za-z\\{_])N(?=\\Big\(|\\big\(|\()`, 'Nf'], [String.raw`(?<![A-Za-z\\{_])z(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\alpha)?(?![A-Za-z_])`, 'z'],
        [String.raw`\\varepsilon(?:_\{?\d\}?)?`, 'eps'], [String.raw`(?<![A-Za-z\\{_])x(?:_\{\d,t\}|_\d)?(?![A-Za-z_])`, 'x'], [String.raw`(?<![A-Za-z\\{_])L(?:\^\{\\top\})?(?![A-Za-z_{])`, 'L'],
        [String.raw`(?<![A-Za-z\\{_])l_\{(?:\d\d|ij|jj|ik|jk)\}(?:\^2)?`, 'l'], [String.raw`\\Sigma`, 'Sig'], [String.raw`\\sigma_\{(?:ij|jj)\}`, 'sij'], [String.raw`(?<![A-Za-z\\{_])R(?=\s*=\s*1|\s*\(|\s*=\s*\\begin)|\\det R`, 'R'],
        [String.raw`\\rho(?:_\{\d\d\})?`, 'rho'], [String.raw`\\sigma_S`, 'sigS'], [String.raw`\\sigma_r`, 'sigr'], [String.raw`\\sigma_M`, 'sigM'], [String.raw`\\sigma_P`, 'sigP'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'],
        [String.raw`\\mu_P`, 'muP'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`\\beta_E`, 'betaE'], [String.raw`\\beta_A`, 'betaA'], [String.raw`\\beta(?![A-Za-z_])`, 'beta'],
        [String.raw`R_F`, 'RF'], [String.raw`R_M`, 'RM'], [String.raw`R_P`, 'RP'], [String.raw`R\^\{\*\}`, 'Rs'], [String.raw`R_n`, 'Rn'], [String.raw`D_n`, 'Dn'],
        [String.raw`(?<![A-Za-z\\{_])S_(?:\{t-1\}|t|T|0|\d)`, 'S'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])r_(?:\{t-1\}|t|\d)`, 'r'], [String.raw`(?<![A-Za-z\\{_])m_(?:S|r)`, 'm'],
        [String.raw`(?<![A-Za-z\\{_])P_(?:\{m-1\}|\{\d+\}|m|0|\d)|(?<![A-Za-z\\{_])P\^\{\*\}`, 'P'], [String.raw`(?<![A-Za-z\\{_])Q(?![A-Za-z_])`, 'Q'], [String.raw`(?<![A-Za-z\\{_])h(?![A-Za-z_])`, 'h'],
        [String.raw`(?<![A-Za-z\\{_])r_k(?:\^\{\\text\{trendmentes\}\})?|r_\{k_m\}`, 'rk'], [String.raw`\\bar r`, 'rbar'],
        [String.raw`k\^\{\*\}|k\^\*`, 'ks'], [String.raw`k_\{\\text\{EUR\}\}`, 'kE'], [String.raw`r_\{\\text\{(?:HUF|EUR)\}\}`, 'rc'],
        [String.raw`\\text\{WACC\}`, 'WACC'], [String.raw`K_e`, 'Ke'], [String.raw`K_d`, 'Kd'], [String.raw`\\frac\{E\}\{V\}`, 'EV'], [String.raw`\\frac\{D\}\{V\}`, 'DV'], [String.raw`\\frac\{D\}\{E\}`, 'DE'], [String.raw`\\text\{ERP\}`, 'ERP'],
        [String.raw`\(1-t\)`, 't'], [String.raw`\\text\{spread\}_(?:\{n-1\}|n|\{\d\})`, 'spr'], [String.raw`\\mathbb\{1\}_\{t=5\}`, 'I'],
      ],
      terms: [
        ['corporate risk management', 'Corporate risk management', 'Identifying, measuring and managing the financial risks of non-financial companies that arise from their operations.'],
        ['risk appetite', 'Risk appetite', 'The risk that the organisation is willing to take to reach its objectives; approved by the board.'],
        ['risk capacity', 'Risk capacity', 'The largest risk that the organisation can bear without breaching its obligations.'],
        ['risk limit', 'Risk limit', 'A bound of the appetite broken down to business lines, types of risk and counterparties.'],
        ['risk profile', 'Risk profile', 'The risk actually taken, which is measured against the limits.'],
        ['risk culture', 'Risk culture', 'The way decisions are made: whether longer-term risks are weighed besides short-term profit.'],
        ['CFaR', 'CFaR (cash flow at risk)', 'Cash flow at risk: the lower quantile of the cash flow (absolute) or its difference from the expected value (relative).'],
        ['EaR', 'EaR (earnings at risk)', 'Earnings at risk: the lower quantile of accounting earnings or its difference from the expected value.'],
        ['natural hedge', 'Natural hedge', 'Hedging without a derivative, by matching the currency or interest type of income with that of costs or funding.'],
        ['transaction risk', 'Transaction currency risk', 'The uncertainty of the domestic currency value of contracted future payments in foreign currency.'],
        ['translation risk', 'Translation (consolidation) risk', 'The risk arising from converting the balance sheet and earnings of a foreign subsidiary (IAS 21).'],
        ['economic risk', 'Economic currency risk', 'The effect of the exchange rate on the competitive position of the company and on its future business not yet contracted.'],
        ['Cholesky', 'Cholesky decomposition', 'Writing a positive definite matrix as the product of a lower triangular matrix and its transpose: Σ = LLᵀ.'],
        ['bootstrap', 'Bootstrap', 'Sampling with replacement from past observations; used for historical simulation.'],
        ['Monte Carlo', 'Monte Carlo simulation', 'Generating many random scenarios of the risk factors from an assumed distribution.'],
        ['quantile', 'Quantile', 'The value below which a given proportion of the distribution falls.'],
        ['positive definite', 'Positive definite matrix', 'wᵀΣw > 0 for every nonzero w; only such a matrix has a Cholesky decomposition.'],
        ['COSO', 'COSO', 'Committee of Sponsoring Organizations of the Treadway Commission; it issued internal control (1992) and ERM (2004, 2017) frameworks.'],
        ['Bowman paradox', 'Bowman paradox', 'In most industries a negative relationship is observed between the risk and return of companies.'],
        ['anchoring', 'Anchoring', 'A cognitive bias: we stick to the first estimate and adjust it only a little.'],
        ['sunk cost', 'Sunk cost', 'Money already spent and not recoverable, which rationally should not influence the decision.'],
        ['FX swap', 'FX swap', 'A spot and an opposite forward currency deal together; temporarily converting funds in one currency.'],
        ['hedge accounting', 'Hedge accounting', 'Accounting under IFRS 9 in which the hedge and the hedged item affect profit or loss at the same time.'],
        ['three lines of defence', 'Three lines of defence', 'Business line (1st), independent risk management and compliance (2nd), internal audit (3rd).'],
        ['counterparty limit', 'Counterparty limit', 'The limit up to which a bank can conclude derivatives with a client, because the default of the client can cause a loss.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizApp(c.querySelector('#viz-app')); vizSnow(c.querySelector('#viz-snow')); vizFx(c.querySelector('#viz-fx')); vizChol(c.querySelector('#viz-chol'));
      vizCFaR(c.querySelector('#viz-cfar')); vizBoot(c.querySelector('#viz-boot'));
      wireJumps(c);
    },
  };
})();
