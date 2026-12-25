/* English version of js/topics/pkk-t09.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const bp = v => n0(v * 1e4) + ' bp';
  const xi = v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '');
  const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);

  function modeButtons(f, labels, onPick, start = 0, before) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (before || f.ctr).before(box); return bs;
  }
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- Adatok ----------
  const RLAB = ['Aaa / AAA', 'Aa / AA', 'A', 'Baa / BBB', 'Ba / BB', 'B', 'Caa / CCC'];
  const TAB = [
    { nm: "Moody's 1970–2013 (lecture)", sh: "Moody's", yrs: [1, 2, 3, 4, 5, 7, 10], names: ['Aaa', 'Aa', 'A', 'Baa', 'Ba', 'B', 'Caa'], q: [
      [0.000, 0.013, 0.013, 0.037, 0.104, 0.241, 0.489], [0.022, 0.068, 0.136, 0.260, 0.410, 0.682, 1.017], [0.062, 0.199, 0.434, 0.679, 0.958, 1.615, 2.759],
      [0.174, 0.504, 0.906, 1.373, 1.862, 2.872, 4.623], [1.110, 3.071, 5.371, 7.839, 10.065, 13.911, 19.323], [3.904, 9.274, 14.723, 19.509, 23.869, 31.774, 40.560],
      [15.894, 27.003, 35.800, 42.796, 48.828, 56.878, 66.212]] },
    { nm: 'S&P 1981–2020 (Hull 17.1)', sh: 'S&P', yrs: [1, 2, 3, 4, 5, 7, 10, 15], names: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC/C'], q: [
      [0.00, 0.03, 0.13, 0.24, 0.34, 0.51, 0.70, 0.90], [0.02, 0.06, 0.11, 0.21, 0.30, 0.49, 0.70, 0.99], [0.05, 0.13, 0.22, 0.33, 0.46, 0.76, 1.20, 1.84],
      [0.16, 0.43, 0.75, 1.14, 1.54, 2.27, 3.24, 4.54], [0.63, 1.93, 3.46, 4.99, 6.43, 8.89, 11.64, 14.65], [3.34, 7.80, 11.75, 14.89, 17.35, 20.99, 24.62, 28.24],
      [28.30, 38.33, 43.42, 46.36, 48.58, 50.75, 52.76, 54.76]] },
  ];
  // Hull 17.4. táblázat: 7 éves kumulatív PD (S&P 1981–2020) és 7 éves hitelfelár (1996–2007, bp)
  const RW7 = { names: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC/C'], q7: [0.51, 0.49, 0.76, 2.27, 8.89, 20.99, 50.75], sp: [35.74, 43.67, 68.68, 127.53, 280.28, 481.04, 1103.70] };
  // Megtérülési ráták: előadás (Moody's 1982–2013) és Hull 17.2 (Moody's 1983–2021)
  const RECL = [['Senior secured', 52.2], ['Senior unsecured', 37.2], ['Senior subordinated', 31.0], ['Subordinated', 31.4], ['Junior subordinated', 24.7]];
  const RECH = [['First lien', 54.6], ['Second lien', 44.3], ['Senior unsecured', 38.0], ['Senior subordinated', 31.0], ['Subordinated', 32.1], ['Junior subordinated', 22.3]];

  // ---------- CDS-árazás konstans intenzitással ----------
  function cdsPrice(lam, R, r, T, m) {
    const dt = 1 / m, rows = []; let prem = 0, acc = 0, prot = 0;
    for (let i = 1; i <= Math.round(T * m); i++) {
      const t = i * dt, S0 = Math.exp(-lam * (t - dt)), S1 = Math.exp(-lam * t), tm = t - dt / 2, d1 = Math.exp(-r * t), dm = Math.exp(-r * tm);
      prem += dt * S1 * d1; acc += dt / 2 * (S0 - S1) * dm; prot += (1 - R) * (S0 - S1) * dm;
      rows.push({ t, S0, S1, d1, dm, prem, acc, prot });
    }
    return { prem, acc, prot, rpv: prem + acc, s: prot / (prem + acc), rows };
  }

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    ins: { w: 900, h: 300, aria: 'The parallel between insurance and the CDS',
      nodes: { A: party(130, 70, 'Insured', 'home, life, car', 'me', 170), B: party(470, 70, 'Insurer', 'takes on risk', 'bank', 170), E: party(770, 70, 'Loss event', 'fire, death, accident', 'mkt', 180),
        P: party(130, 235, 'Protection buyer', 'for example a bondholder', 'me', 190), S: party(470, 235, 'Protection seller', 'takes on risk', 'bank', 190), C: party(770, 235, 'Credit event', 'default of the reference entity', 'mkt', 200) },
      edges: [{ from: 'A', to: 'B', label: 'premium', color: 'c2', lane: -1 }, { from: 'B', to: 'A', label: 'compensation', color: 'c3', lane: -1, dash: '6 4' },
        { from: 'P', to: 'S', label: 'spread (s)', color: 'c2', lane: -1 }, { from: 'S', to: 'P', label: '(1 − R) · N', color: 'c3', lane: -1, dash: '6 4' },
        { from: 'E', to: 'B', color: 'muted', dash: '3 4' }, { from: 'C', to: 'S', color: 'muted', dash: '3 4' }],
      caption: 'The essence of the actuarial view is the top row: the insurer does not know why a particular house burns down, only how many houses burn down on average in a year (frequency) and how large the loss is (severity). The premium is the expected loss plus a loading. The bottom row is the same for credit risk: the seller of the CDS prices the frequency (PD, intensity) and the severity (LGD = 1 − R) of the credit event, and does not model its cause. The dashed arrow pays only if the event occurs.' },
    cds: { w: 900, h: 300, aria: 'The structure of a CDS',
      nodes: { P: party(130, 70, 'Protection buyer', 'protection buyer', 'me', 190), S: party(700, 70, 'Protection seller', 'protection seller', 'bank', 190), C: party(415, 250, 'Reference entity', 'for example a company or a sovereign', 'mkt', 260) },
      edges: [{ from: 'P', to: 'S', label: '90 bp a year, quarterly in arrears', color: 'c2', lane: -1 }, { from: 'S', to: 'P', label: 'at a credit event: $100m − value of the bonds', color: 'c3', lane: -1, dash: '6 4' },
        { from: 'C', to: 'P', color: 'muted', dash: '3 4' }, { from: 'C', to: 'S', color: 'muted', dash: '3 4' }],
      caption: 'Hull\'s example: a 5-year CDS with a notional of 100 million dollars and a spread of 90 basis points. The buyer pays 0.9 million dollars a year (225,000 dollars a quarter) until the CDS matures or the credit event occurs. At a credit event the seller pays the difference between the face value and the market value of the reference entity\'s bonds. The reference entity is not a party to the contract: it may not even know about the deal.' },
    cf: { type: 'cf', n: 5, w: 780, rowH: 130, left: 200, right: 50, rows: [
      { name: 'Protection buyer', sub: 'pays the spread, receives protection', flows: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((t, i) => ({ t, v: -4, text: i === 0 ? '−225 e$' : '', color: 'c2' })).concat([{ t: 2.17, v: -3, text: '−150 e$', color: 'c2', dx: 6 }, { t: 2.17, v: 65, text: '+65 M$', color: 'c3' }]) },
      { name: 'Protection seller', sub: 'receives the spread, gives protection', flows: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((t, i) => ({ t, v: 4, text: i === 0 ? '+225 e$' : '', color: 'c3' })).concat([{ t: 2.17, v: 3, text: '+150 e$', color: 'c3', dx: 6 }, { t: 2.17, v: -65, text: '−65 M$', color: 'c2' }]) }],
      ticks: ['trade date', 'year 1', 'year 2', 'year 3', 'year 4', 'year 5'],
      caption: 'Cash flows if the reference entity suffers a credit event two months after the end of year 2 (on 20 May in Hull\'s example), and the price of the cheapest-to-deliver bond in the auction is 35 (35% of face value). Until then a spread of 225,000 dollars a quarter; at the default the buyer still pays the spread accrued over two months (about 150,000 dollars) and receives 100 · (1 − 0.35) = 65 million dollars. After that there are no more cash flows: the spread for years 3–5 is no longer paid.' },
    auc: { w: 900, h: 300, aria: 'Credit event and settlement',
      nodes: { D: party(110, 60, 'Determinations committee', 'Determinations Committee', 'ccp', 200), A: party(440, 60, 'Auction', 'final price of the bonds', 'ccp', 190), S: party(700, 60, 'Protection seller', '', 'bank', 180),
        P: party(700, 240, 'Protection buyer', '', 'me', 190), K: party(330, 240, 'Bonds', 'cheapest to deliver', 'mkt', 200) },
      edges: [{ from: 'D', to: 'A', label: 'credit event: yes', color: 'c5' }, { from: 'A', to: 'S', label: 'final price: 35', color: 'c5' },
        { from: 'S', to: 'P', label: 'cash: $65m', color: 'c3', lane: 1 }, { from: 'P', to: 'S', label: 'physical: bond ⇄ N', color: 'c4', lane: 1, dash: '6 4' },
        { from: 'K', to: 'P', color: 'muted', dash: '3 4' }],
      caption: 'The parties do not argue about whether the credit event has occurred: a determinations committee of market participants (dealer banks and investors) decides. The price of the deliverable bonds is then set in an auction. In cash settlement the seller pays the difference between the face value and the auction price; in physical settlement the buyer hands over the bonds with face value N and receives N in cash for them. The two solutions are worth the same if the price of the bond is the auction price.' },
    arb: { w: 900, h: 280, aria: 'Bond and CDS: a synthetic risk-free investment',
      nodes: { K: party(110, 80, 'Issuing company', 'par bond, 5 years', 'mkt', 190), B: party(420, 80, 'Investor', 'bond + CDS', 'me', 170), S: party(760, 80, 'CDS seller', 'gives protection', 'bank', 170), E: party(420, 235, 'Result', '≈ risk-free: 6% − 1% = 5%', 'ccp', 270) },
      edges: [{ from: 'K', to: 'B', label: '6% coupon', color: 'c3' }, { from: 'B', to: 'S', label: '1% spread', color: 'c2', lane: -1 }, { from: 'S', to: 'B', label: 'at default: 100 − price', color: 'c3', lane: -1, dash: '6 4' }, { from: 'B', to: 'E', color: 'c1' }],
      caption: 'The example of the lecture (Hull): if the investor buys the 5-year par corporate bond yielding 6% and also buys 5-year protection for 100 basis points, the position is approximately risk-free: at default the CDS makes up the face value. The yield of the bond minus the CDS spread therefore has to be close to the risk-free yield; if it is not, there is an arbitrage opportunity.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 9</p>
  <h1>Credit risk, probability of default and the CDS</h1>
  <p class="hero-lead">How likely is it that a debtor does not pay? This topic shows how we measure credit risk, why default can be regarded as a “loss event” (the actuarial view), how we estimate the probability of default from rating statistics, accounting ratios and market prices, what the difference is between the conditional and the unconditional probability of default, and how the “insurance” of credit risk, the CDS, works and what it is worth.</p>
  <div class="hero-formula">$$V(t) = e^{-\htmlClass{c-beta}{\lambda}\, t}, \qquad \htmlClass{c-prem}{s} \approx \htmlClass{c-beta}{\lambda}\,(1 - R)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>default intensity (hazard rate)</span><span><i class="c-prem-bg"></i>CDS spread</span></div>
  </div>
  <ol class="story">
    <li><a href="#t9-aktuarius"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 8 L100 22 V36 C100 50 80 58 60 60 C40 58 20 50 20 36 V22 Z" stroke="currentColor" stroke-width="2.5" fill="none"/><path d="M45 34 L56 45 L76 24" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>1. Actuarial</b><span>default = loss event</span></a></li>
    <li><a href="#t9-hist"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="48" width="14" height="8" fill="currentColor"/><rect x="34" y="40" width="14" height="16" fill="currentColor"/><rect x="56" y="30" width="14" height="26" fill="currentColor"/><rect x="78" y="18" width="14" height="38" fill="var(--hero-accent)"/></svg><b>2. Historical PD</b><span>rating tables</span></a></li>
    <li><a href="#t9-tuleles"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 10 C 40 14, 70 30, 112 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H112" stroke="currentColor" stroke-width="1.5"/></svg><b>3. Survival</b><span>conditional PD</span></a></li>
    <li><a href="#t9-cds"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="20" width="34" height="24" rx="5" stroke="currentColor" stroke-width="2" fill="none"/><rect x="78" y="20" width="34" height="24" rx="5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M44 27 H76" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M76 38 H44" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/></svg><b>4. CDS</b><span>pricing, arbitrage</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t9-hatter">Theory</a><a href="#t9-meres">Measuring credit risk</a><a href="#t9-aktuarius">Actuarial view</a><a href="#t9-modszerek">Methods of estimating PD</a><a href="#t9-hist">Historical PD</a> <a href="#t9-tuleles">Survival probability</a><a href="#t9-lgd">Recovery</a><a href="#t9-cds">The CDS</a><a href="#t9-araz">Pricing a CDS</a><a href="#t9-felar">PD from spreads</a> <a href="#t9-valos">Real-world or risk-neutral?</a><a href="#t9-arb">CDS and bond</a><a href="#t9-folyamat">Process</a><a href="#t9-hibak">Mistakes</a><a href="#t9-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t9-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Credit risk</b><i>non-performance of the counterparty</i><p>According to the lecture (MNB definition), the danger that a contractual partner does not perform, or does not perform as the contract requires, and we suffer a loss as a result. Its types: lending (loan, guarantee), counterparty (the other side of a derivative), issuer (the issuer of a bond or share) and settlement risk (one party has already performed, the other has not yet).</p></div>
  <div><b>Default, credit event</b><i>non-performance</i><p>The counterparty does not pay by the deadline (possibly after a grace period), bankruptcy proceedings are started against it, or its debt is restructured unfavourably. CDS contracts list exactly what counts as a credit event; bank regulation (CRR Article 178) also includes a material delay of more than 90 days.</p></div>
  <div><b>Probability of default (PD)</b><i>always for a given horizon</i><p>The probability that the debtor defaults within a given horizon. We always have to say for what horizon (1 year, 5 years) and under what condition (from today, or given that it has survived until then) we mean it.</p></div>
  <div><b>Cumulative PD</b><i>Q(t)</i><p>The probability that the debtor defaults at some time between today and year $t$. The tables of the rating agencies report this. It never decreases with time and is at most 100%.</p></div>
  <div><b>Survival probability</b><i>V(t)</i><p>The probability that the debtor does not default until year $t$: $V(t) = 1 - Q(t)$. It is the same concept as the survival function of the mortality tables in insurance.</p></div>
  <div><b>Unconditional PD</b><i>seen from today</i><p>The probability, seen from today, that the default happens exactly in year $n$: $Q(n) - Q(n-1)$. It also contains the chance of surviving until then.</p></div>
  <div><b>Conditional PD</b><i>given survival</i><p>The probability that the debtor defaults in year $n$, <b>given</b> that it has survived to the end of year $(n-1)$: the unconditional PD divided by the survival probability. This is the number we would quote, one year ahead, for a debtor that is “still alive”.</p></div>
  <div><b>Default intensity</b><i>hazard rate, λ</i><p>The instantaneous conditional probability of default per unit of time: in a short time $\Delta t$ a surviving debtor defaults with probability $\lambda\,\Delta t$. Its counterpart in actuarial mathematics is the force of mortality.</p></div>
  <div><b>Recovery rate and LGD</b><i>recovery rate R, loss given default</i><p>For a bond, the recovery is the market price of the bond about one month after default, as a percentage of face value. LGD is its complement: $\text{LGD} = 1 - R$. By convention $R = 40\%$ is often used in CDS pricing.</p></div>
  <div><b>Credit spread</b><i>extra yield</i><p>The extra yield that the investor receives for bearing credit risk: the yield of the corporate bond minus the risk-free yield of similar maturity, or the CDS spread. We measure it in basis points (bp): 1 bp = 0.01 percentage point, 100 bp = 1%.</p></div>
  <div><b>CDS</b><i>credit default swap</i><p>A credit derivative: the buyer of protection pays a regular fee (spread), and the seller makes good the loss if a credit event of the reference entity occurs. In essence it is insurance against the default of a debtor, but it is a market product that can also be traded.</p></div>
  <div><b>Real-world and risk-neutral probability</b><i>real-world vs risk-neutral</i><p>The real-world (physical) probability is the frequency actually observed (historical data). The risk-neutral probability is the one we back out of prices as if investors did not require a risk premium. We use the latter for pricing and the former for scenario analysis.</p></div>
</div>

<h3>A little history</h3>
<p>Measuring the probability of default draws on two sources. One is <b>actuarial mathematics</b>: in 1693 Edmond Halley produced the first usable mortality table from the death records of the city of Breslau, from which life annuities could be priced. The question “how many people die in a year out of those still alive” is exactly today's conditional probability of default, and the survival function is the same as in credit risk. The other source is <b>credit rating</b>: John Moody began rating railway bonds in 1909, and for decades the rating agencies have published how many of the companies in each category defaulted within 1, 2, …, 15 years. From these tables the loss can be estimated in an actuarial way, as “frequency × severity”.</p>
<p>In 1968 Edward Altman showed that default can be predicted well from five accounting ratios (the Z-score); in 1974 Robert Merton described equity as an option on the assets of the company, and this became the <b>structural</b> default model (Topic 10). In the 1990s the <b>reduced-form</b> (intensity) models appeared (Jarrow and Turnbull 1995, Duffie and Singleton 1999), which, similarly to the actuarial view, treat default as a random jump with a default intensity, and calibrate it from market prices. The <b>CDS</b> was born at the same time: in 1994 a team at J.P. Morgan (Blythe Masters) passed on the risk of a credit line granted to Exxon to the EBRD. The market exploded in the 2000s; according to the BIS, the notional of outstanding CDSs was about 58 trillion dollars at the end of 2007. The crisis of 2008 (the failure of Lehman Brothers, the rescue of AIG, which had sold a huge amount of protection without collateral) revealed its weaknesses, so in 2009 the contracts were standardised (the “Big Bang”: fixed coupons, compulsory auction), and the large index deals have to be cleared through a central counterparty.</p>
<div class="deal" data-deal="ins"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A probability of default always has a “from when” and an “until when”</strong><p>The unconditional PD of year 3 (seen from today) differs from the conditional PD of year 3 (given survival for 2 years). The difference is the survival probability.</p></div>
  <div class="tile t2"><strong>Spread ≈ default intensity × loss rate</strong><p>The CDS spread is the expected loss per year: $s \approx \lambda(1 - R)$. Turning this around, the probability of default can be estimated from the spread.</p></div>
  <div class="tile t3"><strong>The market asks for more than the historical loss</strong><p>The PD calculated from spreads (risk-neutral) is several times the historical one, because investors also ask for a premium for undiversifiable default risk and for liquidity.</p></div>
</div>

<details class="derive"><summary>Derivation: from the default intensity to the survival probability</summary>
<p><b>1. Definition.</b> Let $V(t)$ be the probability that the debtor survives until time $t$. The default intensity $\lambda(t)$ tells us that if the debtor has survived until $t$, it defaults in the next short time $\Delta t$ with probability $\lambda(t)\,\Delta t$.</p>
<p><b>2. One small step.</b> It survives until $t + \Delta t$ if it has survived until $t$ and does not default in the following $\Delta t$:</p>
$$V(t + \Delta t) = V(t)\,\big(1 - \lambda(t)\,\Delta t\big) \quad\Rightarrow\quad \frac{V(t + \Delta t) - V(t)}{\Delta t} = -\lambda(t)\,V(t)$$
<p><b>3. Taking the limit.</b> As $\Delta t \to 0$, we obtain a differential equation whose solution (with $V(0) = 1$) is:</p>
$$\frac{dV}{dt} = -\lambda(t)\,V(t) \quad\Rightarrow\quad V(t) = \exp\Big(-\int_0^t \lambda(\tau)\,d\tau\Big) = e^{-\bar\lambda(t)\,t}$$
<p>where $\bar\lambda(t)$ is the average default intensity between $0$ and $t$. The cumulative probability of default is $Q(t) = 1 - e^{-\bar\lambda(t)\,t}$, and conversely $\bar\lambda(t) = -\frac{1}{t}\ln\big(1 - Q(t)\big)$ (Hull, equation 17.2).</p>
<p><b>4. Unconditional and conditional PD.</b> The unconditional PD of year $n$ is $Q(n) - Q(n-1) = V(n-1) - V(n)$. The conditional PD is the ratio of this to the survival probability: $\frac{V(n-1) - V(n)}{V(n-1)} = 1 - e^{-\int_{n-1}^n \lambda}$. With a constant $\lambda$ this is the same every year: $1 - e^{-\lambda} \approx \lambda$. This is the “forever young” (memoryless) property: a surviving debtor is just as risky a year from now as today, exactly like a lifetime with an exponential distribution.</p>
<p><b>5. The link with the spread.</b> If the spread is paid continuously, default arrives with intensity $\lambda$, and the payment at default is $1 - R$, then the present value of the premium leg is $s\int_0^T e^{-(r + \lambda)t}dt$, and that of the protection leg $(1 - R)\,\lambda\int_0^T e^{-(r + \lambda)t}dt$. The two integrals are the same, so setting them equal gives exactly $s = \lambda\,(1 - R)$. Section 8 shows that quarterly payment changes this only very slightly.</p>
</details>

<h3>The assumptions of CDS pricing and of the historical estimate, and why they are needed</h3>
<div class="assume">
<p><b>1. Default is an unpredictable random jump, of which we know only the intensity (reduced-form model).</b> This makes it possible to describe default with a single number ($\lambda$) without modelling the company's balance sheet. The price is that the model does not tell why risk rises: if a company becomes indebted, $\lambda$ has to be re-estimated from outside (market spreads do this automatically).</p>
<p><b>2. The recovery rate is known and constant (typically 40% in the market).</b> Without this the probability of default and the size of the loss could not be separated from the spread, because the spread measures only their product, the expected loss. If the true recovery is different, the estimated PD will be distorted too, although the value of a CDS is not very sensitive to the assumption, because $\lambda$ and $R$ are calibrated together.</p>
<p><b>3. Default, interest rates and recovery are independent of each other.</b> This makes it possible simply to multiply the expected payments by the risk-free discount factor and the survival probability. In reality recovery is also low in bad years (Hull 17.3.1), which is “doubly bad” for the lender.</p>
<p><b>4. Default occurs in the middle of the periods.</b> This is only a simplification of the calculation (Hull does it too): we assume half a period in discounting and in the accrued spread. With quarterly payment its effect is negligible.</p>
<p><b>5. The seller of protection does not default, and there are no funding or liquidity frictions.</b> If the seller can default as well, the protection is worth less (counterparty risk, CVA, Topic 12), especially if the defaults of the seller and the reference entity are related (wrong-way risk, as with AIG in 2008). Because of frictions the CDS spread and the bond spread do not agree exactly (CDS–bond basis).</p>
<p><b>6. For the historical estimate: the past default frequency is a good estimate of the future, and companies in the same category are similar.</b> This is the basis of the table method. If the economic environment changes, or the rating methodology is modified, old frequencies can mislead; moreover, ratings change rarely and refer to the whole cycle (through-the-cycle).</p>
</div>
</section>

<section class="sec" id="t9-meres">
<h2><span class="num">1</span>Measuring credit risk</h2>
<p>For one debtor, credit risk can be split into three questions: <b>does default occur</b> (PD), <b>how large an amount</b> is outstanding at that moment (EAD), and <b>what part of it is lost</b> (LGD). The product of the three is the expected loss; the dispersion of the loss, the loss of the bad years, is the unexpected loss, for which capital has to be held (Topic 8).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Expected loss</span>$$\text{EL} = \text{PD}\cdot\text{LGD}\cdot\text{EAD}$$<p>In the Deutsche Bank example of the lecture: Ba rating, 1-year PD 1.11%, senior unsecured bond, recovery 37.2%, LGD 62.8%, so $\text{EL} = 0.70\%$ of the exposure. This is the “actuarial premium”: a spread of this size would cover the average loss.</p></div>
  <div class="fcard"><span class="flabel">Unexpected loss, credit VaR</span>$$\text{UL} = \text{VaR}_{q} - \text{EL}$$<p>According to the lecture, credit VaR is analogous to market VaR: the level of loss that we do not exceed in 1 year with a probability of, for example, 99.9%. Its calculation depends on how defaults move together (Topic 11: CreditMetrics, CreditRisk+).</p></div>
  <div class="fcard"><span class="flabel">Pricing a risky bond</span>$$P = \sum_t \frac{E^{\mathbb{Q}}[\text{payoff}_t]}{(1 + r)^t}$$<p>Slide 5 of the lecture: (a) we estimate the risk-neutral probabilities of default, (b) we calculate the expected payment, (c) we discount with the risk-free rate. This is also the logic of CDS pricing.</p></div>
</div>
<p>Measuring credit risk is harder than measuring market risk because default is a <b>rare event</b> (few observations), the distribution of the loss is <b>strongly skewed</b> (many small gains, rarely a large loss; in Hull's example a bond earns 7% with probability 99.75% and −60% with probability 0.25%), and defaults come <b>together</b> in bad economic years. This is why some models try to understand the cause of default (structural), while others only measure its frequency (actuarial).</p>
</section>

<section class="sec" id="t9-aktuarius">
<h2><span class="num">2</span>The actuarial view</h2>
<p>The lecture (PKK 7) divides credit risk models into two families. In the <b>structural, “mark-to-market”</b> models there is an economic model behind default: in the Merton model the company defaults if the value of its assets falls below its debt (Topic 10), and CreditMetrics estimates the whole rating transition matrix and also counts the loss of value due to a downgrade (Topic 11). In the <b>actuarial (“default mode”)</b> models, by contrast, “the cause of default is not observable, it is like a loss event”. The model asks only how often it occurs and how much loss it causes, just as an insurer does with fire losses.</p>
<table class="t"><tr><th></th><th>Actuarial (default mode)</th><th>Structural (mark-to-market)</th></tr>
<tr><td>What is default?</td><td>a random loss event with a given intensity</td><td>the asset value falls below the default threshold</td></tr>
<tr><td>What counts as a loss?</td><td>only default (two states: pays / does not pay)</td><td>a downgrade too (the market value of the loan falls)</td></tr>
<tr><td>Bemenetek</td><td>PD (and the standard deviation of PD), LGD, EAD; rating statistics</td><td>asset value, volatility, debt; rating matrix, spreads</td></tr>
<tr><td>Calculation</td><td>distribution of the number of defaults (Poisson, negative binomial), “recursive summation of elementary distributions”</td><td>simulation, option pricing</td></tr>
<tr><td>Example</td><td>CreditRisk+ (Credit Suisse, 1997), CDS pricing with an intensity</td><td>Merton, KMV, CreditMetrics (J.P. Morgan, 1997)</td></tr>
<tr><td>Strength</td><td>even few data are enough, analytically tractable, fits granular retail portfolios well</td><td>economic explanation, updates quickly from market data</td></tr></table>
<p>The combination of the two approaches is the Vasicek model and, built on it, the Basel II IRB formula (Topic 8): it starts from normally distributed asset returns (structural element), but in the end it counts only the default event (actuarial element), for a diversified portfolio.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Frequency × severity</span>$$E[\text{loss}] = \underbrace{\text{PD}}_{\text{frequency}}\cdot\underbrace{\text{LGD}\cdot\text{EAD}}_{\text{severity}}$$<p>Exactly the logic of calculating an insurance premium: the net premium is the probability of the loss event times the average loss. The CDS spread is its market counterpart.</p></div>
  <div class="fcard"><span class="flabel">The number of defaults: Poisson</span>$$P(k \text{ defaults}) = \frac{e^{-\mu}\mu^k}{k!}, \quad \mu = \sum_i \text{PD}_i$$<p>With many independent debtors, each with a small probability, the number of defaults approximately follows a Poisson distribution. CreditRisk+ extends this: PD itself fluctuates (gamma distribution), so the number of defaults is negative binomial, with a fatter tail (Topic 11).</p></div>
  <div class="fcard"><span class="flabel">Mortality table ↔ rating table</span>$$q_x = \frac{\ell_x - \ell_{x+1}}{\ell_x} \;\leftrightarrow\; \frac{Q(n) - Q(n-1)}{1 - Q(n-1)}$$<p>The insurer calculates the probability that people aged $x$ die within one year ($q_x$) from the number of survivors ($\ell_x$). In credit risk the same thing is the conditional PD, from the table of cumulative default rates.</p></div>
</div>
</section>

<section class="sec" id="t9-modszerek">
<h2><span class="num">3</span>Methods of determining the PD</h2>
<p>The lecture and Hull give three main routes: <b>historical data</b> (rating tables), <b>credit spreads</b> (CDS spread, bond yield spread) and the <b>Merton model</b> (from share prices, Topic 10). Banks also use their own <b>statistical rating models</b> (scoring), because most of their clients have no external rating.</p>
<table class="t"><tr><th>Method</th><th>Bemenet</th><th>What kind of PD does it give?</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Rating tables (actuarial)</td><td>external or internal rating, long default statistics</td><td>real-world, average over the cycle</td><td>simple, stable, many decades of data</td><td>reacts slowly, only for rated companies</td></tr>
<tr><td>Accounting-based scoring (Altman Z, logit)</td><td>financial ratios</td><td>real-world, calibrated score → PD</td><td>for any company (SMEs too), the basis of the bank's internal rating</td><td>the financial statement comes only once a year and late; backward-looking</td></tr>
<tr><td>Bond and CDS spread</td><td>market prices, recovery assumption</td><td>risk-neutral</td><td>updated daily, forward-looking</td><td>also contains risk and liquidity premiums; only for quoted debtors</td></tr>
<tr><td>Merton / KMV</td><td>share price, volatility, debt</td><td>real-world (KMV: EDF)</td><td>updated daily, economic explanation</td><td>only for listed companies, strong assumptions</td></tr></table>
<h3>Internal rating and Altman's Z-score</h3>
<p>According to Hull, the internal ratings of banks are built on profitability ratios (for example return on assets) and balance sheet ratios (current ratio, leverage), and since a loan is repaid from cash, not from profit, they also prepare a cash flow statement from the financial statements. The classic example is Altman's Z-score (1968): five ratios and weights chosen by discriminant analysis from the data of 33 bankrupt and 33 surviving listed US manufacturing companies. $Z$ is not a probability but a score: banks assign PDs to the score bands from their own default statistics, today rather with logistic regression, which gives a probability directly.</p>
<div class="viz" id="viz-z"></div>
</section>

<section class="sec" id="t9-hist">
<h2><span class="num">4</span>Historical probabilities of default from rating tables</h2>
<p>Every year the rating agencies collect how many of the companies in a category at the beginning of a given year defaulted in the following 1, 2, …, 15 years, and average these over many cohorts. According to the table of the lecture (Moody's, 1970–2013), for example, a company rated Baa defaults with a probability of 0.174% by the end of the first year and 0.504% by the end of the second. The table gives <b>cumulative</b>, unconditional probabilities from today.</p>
<p>The lecture highlights an important observation: <b>for companies with good ratings the conditional probability of default increases with time, for those with bad ratings it decreases.</b> The situation of a good company can only get worse over time; for a bad company the first few years are critical, and if it survives them, it has probably become stronger. In the chart below you see the cumulative PD on the left and the conditional PD year by year on the right; switch between the ratings and watch the direction of the steps on the right.</p>
<div class="viz" id="viz-hist"></div>
</section>

<section class="sec" id="t9-tuleles">
<h2><span class="num">5</span>Conditional and unconditional probability of default, survival probability</h2>
<p>The three concepts follow from a single relationship: <b>unconditional PD = survival probability × conditional PD</b>. To default exactly in year 3, a debtor first has to survive the first two years and then default in the third. Hull's CCC/C example from the S&P table: the unconditional PD of year 3 is $43.42\% - 38.33\% = 5.09\%$, 2-year survival is $100\% - 38.33\% = 61.67\%$, and the conditional PD of year 3 is $5.09 / 61.67 = 8.25\%$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Survival probability</span>$$V(t) = 1 - Q(t) = e^{-\bar\lambda(t)\,t}$$<p>$\bar\lambda(t)$ is the average default intensity between 0 and $t$. With a constant intensity it is simply $e^{-\lambda t}$.</p></div>
  <div class="fcard"><span class="flabel">Unconditional PD in year n</span>$$Q(n) - Q(n-1) = V(n-1) - V(n)$$<p>Seen from today: the chance that the default falls exactly in year $n$. The sum of the unconditional PDs of the years is the cumulative PD.</p></div>
  <div class="fcard"><span class="flabel">Conditional PD in year n</span>$$\frac{Q(n) - Q(n-1)}{1 - Q(n-1)} = 1 - e^{-\int_{n-1}^{n}\lambda}$$<p>Given that the debtor has survived to the end of year $(n-1)$. With a constant $\lambda$ it is $1 - e^{-\lambda}$ every year.</p></div>
  <div class="fcard"><span class="flabel">Average intensity from the table</span>$$\bar\lambda(t) = -\frac{1}{t}\ln\big(1 - Q(t)\big)$$<p>Hull: the 7-year cumulative PD of a company rated A is 0.76%, so $\bar\lambda = -\ln(0.9924)/7 = 0.109\%$ a year.</p></div>
</div>
<p>Hull's Example 17.2 uses a constant intensity of 1.5%: the cumulative PD in 1, 2, 3, 4, 5 years is 1.49%, 2.96%, 4.40%, 5.82%, 7.23%; the unconditional PD of year 4 is $0.0582 - 0.0440 = 0.0142$, the conditional one $0.0142 / 0.9560 = 0.0149$, which is exactly $1 - e^{-0.015}$. You can vary this in the chart below.</p>
<div class="viz" id="viz-surv"></div>
</section>

<section class="sec" id="t9-lgd">
<h2><span class="num">6</span>Recovery rate and LGD</h2>
<p>After default the claims of the creditors are settled in bankruptcy proceedings or by reorganisation: the assets are sold, or the creditors agree to partial payment. Secured and senior claims are satisfied first (order of priority), so the recovery depends on the ranking. For a bond the recovery rate is its price about one month after default, as a percentage of face value.</p>
<div class="dbars pos" id="rec-bars"></div>
<p>Recovery <b>depends negatively on the default rate</b> (Hull 17.3.1): in good years, when few companies default, it can be as high as 60%, and in bad years, when many default, it can fall to 30%, because many assets are offered for sale at the same time at depressed prices. The same happened in the mortgage crisis of 2008: the many forced sales pushed down house prices and so recoveries too. A bad year is therefore “doubly bad” for the lender, and this is why banks have to estimate a downturn LGD.</p>
</section>

<section class="sec" id="t9-cds">
<h2><span class="num">7</span>The CDS: how does it work?</h2>
<p>The credit default swap is the simplest and most important credit derivative. Hull's definition: an instrument that provides insurance against the default, the <b>credit event</b>, of a particular company (the <b>reference entity</b>). The buyer of protection pays the CDS spread until the end of the term or until the credit event; at a credit event the seller of protection pays the difference between the face value and the market value of the reference entity's bonds. The notional of the CDS is the amount of bonds to which the protection applies.</p>
<div class="deal" data-deal="cds"></div>
<div class="deal" data-deal="cf"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The buyer's annual fee</span>$$\text{premium} = s\cdot N$$<p>The spread is annualised but is typically paid quarterly in arrears: with 90 bp and 100 million dollars, $0.009\cdot 100 = 0.9$ million a year, 225,000 dollars a quarter.</p></div>
  <div class="fcard"><span class="flabel">Payment at a credit event</span>$$N\cdot(1 - R) - \text{accrued spread}$$<p>$R$ is the price set in the auction as a percentage of face value. In Hull's example the price is 35, so the payment is 65 million dollars, from which the spread accrued over two months and owed by the buyer (about 150,000 dollars) is deducted.</p></div>
  <div class="fcard"><span class="flabel">Maturity and payment dates</span>$$\text{20 March, June, September, December}$$<p>The 5-year CDS is the most popular, but there are also 1, 2, 3, 7 and 10-year ones. The contracts mature and pay on the standard quarterly dates, so the actual term is close to the stated one.</p></div>
</div>
<h3>What counts as a credit event, and how is it settled?</h3>
<p>A credit event is typically a <b>failure to pay</b>, a <b>bankruptcy</b> or a <b>restructuring</b> of the debt; the last is often excluded in North American contracts. Usually several bonds of the same ranking can be delivered under the CDS, and after default they are not worth the same: the buyer therefore has a “cheapest-to-deliver” option. The actual settlement price is now set in an auction.</p>
<div class="deal" data-deal="auc"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Physical settlement</span>$$\text{buyer: bond (face value } N) \;\to\; \text{seller: } N \text{ cash}$$<p>This was originally the custom. It is a problem if the notional of the CDSs is many times the amount of bonds in existence: the buyers all want to buy bonds at the same time, driving up their price (squeeze).</p></div>
  <div class="fcard"><span class="flabel">Cash settlement</span>$$N\cdot(1 - \text{auction price})$$<p>The price of the cheapest-to-deliver bond is set in the auction on the basis of dealers' quotes; the seller pays the difference. Since 2009 this has been the standard solution.</p></div>
  <div class="fcard"><span class="flabel">Quotation, fixed coupon</span>$$\text{bid / ask: } 250 / 260 \text{ bp}$$<p>The dealer buys protection at 250 bp and sells it at 260 bp. Since 2009 the contracts have been concluded with a fixed coupon (100 or 500 bp in America, 25, 100, 500 or 1000 bp in Europe), and the difference between the true spread and the coupon is paid in one amount in advance (upfront).</p></div>
</div>
<h3>CDS indices and the “naked” CDS</h3>
<p>The CDS indices (CDX NA IG in North America, iTraxx Europe in Europe) consist of the individual CDSs of 125 investment grade companies. Someone who buys 5-year protection, for example at 66 bp a year, on a notional of 800 million dollars gets protection of 6.4 million dollars on each of the 125 companies; if one company defaults, the notional falls by 1/125 after the payment. The buyer of a CDS does not have to own a bond of the reference entity: the “naked” CDS is a pure bet on default. The EU has banned the purchase of uncovered sovereign CDSs since 2012 with Regulation 236/2012/EU. Hull also warns of a further problem (Box 17.2): some participants (for example the bank that lends to the company) know more about the probability of default than others (asymmetric information), and there has even been a “manufactured” credit event: in 2018 the construction company Hovnanian deliberately missed an interest payment in return for favourable financing from a hedge fund, and the fund made a profit on the CDS protection it had bought.</p>
</section>

<section class="sec" id="t9-araz">
<h2><span class="num">8</span>Pricing a CDS</h2>
<p>When a CDS is concluded neither party pays the other (in fixed-coupon contracts the upfront payment does exactly this adjustment), so the <b>fair spread</b> is the one at which the present values of the two legs are equal. The <b>premium leg</b> is the expected present value of the spreads paid by the buyer: on each payment date it pays only if the reference entity has survived until then, and at default it pays the spread accrued since the last payment. The <b>protection leg</b> is the present value of the seller's expected payment: if default occurs in a period (the probability of this is the difference between the survival probabilities), it pays $1 - R$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Premium leg (per unit of spread)</span>$$\text{RPV01} = \sum_i \Delta\, V(t_i)\, e^{-r t_i} + \sum_i \frac{\Delta}{2}\,\big(V(t_{i-1}) - V(t_i)\big)\, e^{-r(t_i - \Delta/2)}$$<p>The first term is the regular payments, the second the spread accrued at default (default in the middle of the period). $\Delta$ is the payment interval (0.25 for quarterly).</p></div>
  <div class="fcard"><span class="flabel">Protection leg</span>$$\text{PV}_{\text{prot}} = (1 - R)\sum_i \big(V(t_{i-1}) - V(t_i)\big)\, e^{-r(t_i - \Delta/2)}$$<p>For every period: the probability of default in that period × payment × discount factor to the middle of the period.</p></div>
  <div class="fcard"><span class="flabel">Fair spread and market value</span>$$s^* = \frac{\text{PV}_{\text{prot}}}{\text{RPV01}}, \qquad \text{value}_{\text{buyer}} = (s^* - s_0)\cdot\text{RPV01}\cdot N$$<p>The value of an existing CDS with spread $s_0$ is positive for the buyer if the market spread has risen since (the reference entity has deteriorated): the protection is worth more than what the buyer pays for it.</p></div>
</div>
<p>The classic textbook example (Hull: Options, Futures and Other Derivatives): $\lambda = 2\%$, $R = 40\%$, $r = 5\%$, 5 years, annual payment. The premium leg is about $4.07\,s$ plus the accrued spread $0.042\,s$, the protection leg is about 0.0506, so the fair spread is about 123 bp, and the approximation is $\lambda(1 - R) = 120$ bp. Set the parameters and see where the premium leg, which is proportional to the spread, crosses the protection leg.</p>
<div class="viz" id="viz-cds"></div>
</section>

<section class="sec" id="t9-felar">
<h2><span class="num">9</span>Probability of default from spreads</h2>
<p>CDS pricing can be reversed: if we know the market spread, the (risk-neutral) default intensity can be backed out of it. The simple rule of the lecture for a 1-year CDS is $\text{CDS spread} = \text{PD}\cdot\text{LGD}$, so $\text{PD} = \text{CDS spread} / \text{LGD}$. The same works with the bond yield spread. Hull more generally: the average intensity between $0$ and $T$ is $\bar\lambda(T) \approx s(T) / (1 - R)$.</p>
<h3>Two methods for one bank: the Deutsche Bank example</h3>
<p>The 2016 example of the lecture estimates the PD of Deutsche Bank in two ways: from the historical table (Ba rating: 1-year PD 1.11%, which gives an EL of 0.70%) and from the 5-year market CDS spread (2.2%), which with an LGD of 62.8% means an annual PD of 3.50%. So the market priced in a much larger risk than the historical statistics of the rating showed, especially compared with the earlier Baa rating (1 year: 0.17%, 5 years: 1.86%). At that time Moody's also warned that the bank had come dangerously close to its “default point” (KMV EDF, Topic 10).</p>
<div class="viz" id="viz-db"></div>
<h3>From a spread curve to an intensity curve</h3>
<p>If there are spreads for several maturities, the shape of the default intensity over time can also be read off. Hull's Example 17.3: the 3, 5 and 10-year CDS spreads are 50, 60 and 100 bp, the recovery is 60%. The average intensities are $0.005/0.4 = 1.25\%$, $1.5\%$ and $2.5\%$. The intensity between years 3 and 5 comes from the totals: $(5\cdot 1.5 - 3\cdot 1.25)/2 = 1.875\%$, and between years 5 and 10: $(10\cdot 2.5 - 5\cdot 1.5)/5 = 3.5\%$.</p>
<div class="viz" id="viz-boot"></div>
<h3>Exact calculation from bond prices</h3>
<p>Hull's Table 17.3 calculates exactly instead of using the approximation: the yield of a 5-year corporate bond with an annual coupon of 6% (paid semi-annually) is 7%, the risk-free yield is 5% (continuously compounded), the recovery is 40%. The price of the bond is 95.34, that of an identical risk-free bond 104.09; the difference, 8.75, is the present value of the expected loss from default. If default can occur in the middle of each year with probability $Q$, the present value of the loss is $288.48\,Q$, so $Q = 8.75/288.48 = 3.03\%$ a year.</p>
<div class="viz" id="viz-bond"></div>
</section>

<section class="sec" id="t9-valos">
<h2><span class="num">10</span>Real-world or risk-neutral probability of default?</h2>
<p>Hull's Tables 17.4–17.5 compare the two kinds of estimate: the average intensity calculated from historical (S&P, 1981–2020) 7-year cumulative default rates, and the intensity calculated from 7-year bond spreads (1996–2007, with 40% recovery). The value calculated from spreads is a multiple of the historical one in every category, and the difference grows as the rating gets worse. Change the recovery assumption and see that the difference remains even then.</p>
<div class="viz" id="viz-rw"></div>
<h3>Why is the difference so large?</h3>
<div class="tiles">
  <div class="tile t1"><strong>Systematic risk (the main reason)</strong><p>Defaults are not independent: they come together in bad years (the default rate was 0.15% in 1981 and 4.19% in 2009). This risk cannot be diversified away, so investors ask for a premium for it, just as for shares. The worse the rating, the more a bond resembles a share.</p></div>
  <div class="tile t2"><strong>Liquidity premium</strong><p>Corporate bonds are less liquid than government bonds. According to Hull this explains about 25 bp in a normal market.</p></div>
  <div class="tile t3"><strong>Undiversifiable idiosyncratic risk and pessimism</strong><p>Bond returns are strongly skewed, so idiosyncratic risk could be diversified away only with tens of thousands of bonds. Traders may also reckon with crises worse than those of the past.</p></div>
</div>
<p><b>Which one for what?</b> Hull's rule: <b>for pricing</b> (bond, CDS, CVA) the risk-neutral PD calculated from spreads is needed, because prices contain this, and we discount with the risk-free yield. <b>For scenario analysis and for estimating capital and losses</b> (credit VaR, IRB) the real-world, historical PD is needed, because it tells us what will actually happen.</p>
</section>

<section class="sec" id="t9-arb">
<h2><span class="num">11</span>CDS and bond: the arbitrage relationship</h2>
<p>If an investor buys the corporate bond and also buys CDS protection on the same company, then at default the CDS makes up the value of the bond to face value: the position is (approximately) risk-free. Hence <b>CDS spread ≈ bond yield − risk-free yield</b>. The deviation is the CDS–bond basis: $\text{basis} = s_{\text{CDS}} - (y - r)$.</p>
<div class="deal" data-deal="arb"></div>
<p>The problem from the lecture: the 5-year 6% par bond and the CDS at 100 bp together are a risk-free investment of about 5%. What should we do if the risk-free yield is 4.5%, or 5.5%? Set it in the chart.</p>
<div class="viz" id="viz-arb"></div>
<p>In practice the basis is not zero, because the arbitrage is not perfect. Hull's reasons: the price of the bond is not exactly par; the CDS buyer has a cheapest-to-deliver option; the payment of the CDS does not include accrued interest; restructuring can also be a credit event in the CDS; shorting the bond is expensive (repo), and the counterparty risk of the CDS seller matters too. In the crisis of 2008 the basis became strongly negative, because bonds were sold under pressure and funding became expensive.</p>
</section>

<section class="sec" id="t9-folyamat">
<h2><span class="num">12</span>How is a CDS concluded, and what happens at default?</h2>
<ol class="steps">
  <li><span class="who">Buyer, seller (dealer bank)</span><b>Master agreement.</b> The parties sign an ISDA Master Agreement with a Credit Support Annex, and the contract uses the ISDA credit derivatives definitions (2014): these lay down what a credit event is, what can be delivered, and how the auction works.</li>
  <li><span class="who">Buyer, dealer</span><b>Quote and trade.</b> The buyer names the reference entity, the ranking of the bonds (for example senior unsecured), the maturity (for example 5 years, 20 December) and the notional. The dealer quotes a bid and an ask spread (for example 250/260 bp), or an upfront amount with a fixed coupon.</li>
  <li><span class="who">Parties, trade repository, central counterparty</span><b>Confirmation and registration.</b> The deal is confirmed electronically, and in the EU (EMIR) it is reported to a trade repository. The most important index deals (for example iTraxx Europe) have to be cleared through a central counterparty.</li>
  <li><span class="who">Buyer, seller</span><b>Life of the contract.</b> The buyer pays the spread quarterly; the market value of the deal is recalculated daily, and the change is settled with collateral (variation margin), so counterparty risk is small.</li>
  <li><span class="who">Determinations committee</span><b>Establishing the credit event.</b> If the reference entity does not pay, goes into bankruptcy or restructures its debt, any market participant can ask for the decision of the Credit Derivatives Determinations Committee (dealer banks and investors). In 2026 ISDA and the market steering committee entrusted its administration to S&P Global.</li>
  <li><span class="who">Auction, parties</span><b>Auction and settlement.</b> The final price of the deliverable bonds is set on the basis of dealers' quotes (for example 35%). The seller pays 65% of the notional, the buyer pays the accrued spread, and the contract ends.</li>
</ol>
</section>

<section class="sec" id="t9-hibak">
<h2><span class="num">13</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The 3-year value of the table is the probability of default in year 3.</b><p class="ok">✓ The table is cumulative: the 3-year value contains all the defaults of years 0–3. The unconditional PD of year 3 is $Q(3) - Q(2)$, the conditional one $\frac{Q(3) - Q(2)}{1 - Q(2)}$.</p></div>
  <div class="bad"><b>✗ The CDS spread is itself the probability of default.</b><p class="ok">✓ The spread measures the expected loss: $s \approx \text{PD}\cdot\text{LGD}$. To get the PD we have to divide by LGD: a spread of 120 bp with 40% recovery is an annual PD of 2%.</p></div>
  <div class="bad"><b>✗ Estimating actual future losses with the PD calculated from spreads.</b><p class="ok">✓ That is risk-neutral and contains a risk premium as well, so it overestimates the historical frequency several times over. For estimating losses and capital the real-world PD is needed, for pricing the risk-neutral one.</p></div>
  <div class="bad"><b>✗ The conditional PD always increases with time.</b><p class="ok">✓ Only for those with good ratings; for survivors with bad ratings it decreases. With a constant intensity it is the same every year.</p></div>
  <div class="bad"><b>✗ At default the CDS pays the full notional.</b><p class="ok">✓ It pays the difference between the face value and the value of the bonds after default, $N(1 - R)$. In physical settlement the buyer hands over the bonds, so the result is the same.</p></div>
  <div class="bad"><b>✗ The spread is paid in one amount, once a year.</b><p class="ok">✓ It is an annualised value, but it is paid quarterly ($s/4\cdot N$), and at default the accrued part has to be paid too.</p></div>
  <div class="bad"><b>✗ Only someone who owns the bond can buy a CDS.</b><p class="ok">✓ In general this is not necessary (naked CDS); an exception is the uncovered sovereign CDS in the EU, which has been banned since 2012 by Regulation 236/2012/EU.</p></div>
</div>
</section>

<section class="sec" id="t9-quiz">
<h2><span class="num">14</span>Practice questions</h2>
<div class="quiz">
<details><summary>According to the table of the lecture, the cumulative PD of a company rated Ba for 1, 2, 3 years is 1.110%, 3.071%, 5.371%. What are the unconditional and the conditional PD of year 3?</summary>
<div class="ans">Unconditional: $5.371 - 3.071 = 2.300\%$. The 2-year survival is $100 - 3.071 = 96.929\%$, so the conditional PD is $2.300/96.929 = 2.373\%$.</div></details>
<details><summary>The default intensity is constant, 2% a year. What is the 5-year cumulative PD, and what is the conditional PD of year 5?</summary>
<div class="ans">$Q(5) = 1 - e^{-0.1} = 9.52\%$. The conditional PD is $1 - e^{-0.02} = 1.98\%$ every year.</div></details>
<details><summary>The 5-year CDS spread of a company is 150 bp, the assumed recovery 40%. What are the average default intensity and the 5-year cumulative PD?</summary>
<div class="ans">$\bar\lambda \approx 0.015/0.6 = 2.5\%$, $Q(5) = 1 - e^{-0.125} = 11.75\%$.</div></details>
<details><summary>The Deutsche Bank example of the lecture: 5-year CDS spread 2.2%, recovery 37.2%. What is the annual PD calculated from the spread? Why is it larger than the historical Ba PD (1.11%)?</summary>
<div class="ans">$\text{PD} = 0.022/0.628 = 3.50\%$. The PD calculated from the spread is risk-neutral: it also contains the premium for the undiversifiable part of default risk and for liquidity, and the market prices in worsening prospects quickly, while the rating changes slowly.</div></details>
<details><summary>The arbitrage problem of the lecture: a 5-year 6% par corporate bond, a 5-year CDS at 100 bp. What should we do if the risk-free yield is 4.5%? And if it is 5.5%?</summary>
<div class="ans">Bond + CDS ≈ 5% risk-free. If $r = 4.5\%$: we borrow at 4.5%, buy the bond and the CDS, and make about 0.5% a year. If $r = 5.5\%$: we short the bond, sell CDS protection, and invest the money at 5.5%: a profit of about 0.5% a year.</div></details>
<details><summary>A credit event occurs in a CDS of 100 million dollars, the auction price is 35. How much does the buyer receive?</summary>
<div class="ans">$100\cdot(1 - 0.35) = 65$ million dollars, from which the spread accrued since the last payment is deducted.</div></details>
<details><summary>Calculate the Z-score of Hull's Example 17.1: working capital 170, total assets 670, EBIT 60, sales 2200, market value of equity 380, total liabilities 240, retained earnings 300 (thousand).</summary>
<div class="ans">$X_1 = 0.2537$, $X_2 = 0.4478$, $X_3 = 0.0896$, $X_4 = 1.5833$, $X_5 = 3.2836$. $Z = 1.2\cdot 0.2537 + 1.4\cdot 0.4478 + 3.3\cdot 0.0896 + 0.6\cdot 1.5833 + 0.999\cdot 3.2836 = 5.46$; above 3, default is not likely.</div></details>
<details><summary>Why do we say that CDS pricing is “actuarial” and the Merton model “structural”?</summary>
<div class="ans">CDS pricing regards default as a random loss event; it prices only its frequency (intensity) and severity (1 − R) and does not model its cause. The Merton model models the cause of default: the asset value falls below the debt.</div></details>
<details><summary>You bought a 5-year CDS at 100 bp; since then the market spread has risen to 180 bp; RPV01 is 4.2. What is it worth on a notional of 10 million euros?</summary>
<div class="ans">$(0.018 - 0.010)\cdot 4.2\cdot 10 = 0.336$ million euros, positive for the buyer: protection has become dearer, and the buyer obtained it more cheaply.</div></details>
</div>
</section>
`;

  // ---------- 3. Altman Z ----------
  function vizZ(root) {
    const f = frame(root, 'Altman\'s Z-score (1968): five ratios, one score', 'Default setting: Hull\'s Example 17.1. Set the ratios and see which zone the company falls into.');
    const NM = ['X₁ working capital / total assets', 'X₂ retained earnings / total assets', 'X₃ EBIT / total assets', 'X₄ market value of equity / liabilities', 'X₅ sales / total assets'];
    const WT = [1.2, 1.4, 3.3, 0.6, 0.999], DEF = [170 / 670, 300 / 670, 60 / 670, 380 / 240, 2200 / 670], RNG = [[-0.5, 0.8], [-1, 0.8], [-0.4, 0.4], [0, 4], [0, 4]];
    const sl = NM.map((l, i) => slider(f.ctr, { label: l, min: RNG[i][0], max: RNG[i][1], step: 0.01, value: Math.round(DEF[i] * 100) / 100, format: n2 }, upd));
    function upd() {
      const X = sl.map(s => s.value), C = X.map((x, i) => x * WT[i]), Z = C.reduce((a, b) => a + b, 0);
      const zone = Z > 3 ? ['default not likely', C3] : Z > 2.7 ? ['keep an eye on it (“on alert”)', C4] : Z > 1.8 ? ['a good chance of default', C4] : ['financial distress very likely', C2];
      const mx = Math.max(...C.map(Math.abs), 1), pos = Math.min(100, Math.max(0, Z / 6 * 100));
      f.plot.innerHTML = `<div class="dbars pos">${C.map((c, i) => pbar(`${String(WT[i]).replace('.', '.')} · X${i + 1}`, Math.abs(c), mx, (c < 0 ? '−' : '') + n2(Math.abs(c)), false, c < 0 ? 'neg' : '')).join('')}</div>
        <div class="zscale"><span style="flex:1.8" class="z1">&lt; 1.8</span><span style="flex:0.9" class="z2">1.8–2.7</span><span style="flex:0.3" class="z3">2.7–3</span><span style="flex:3" class="z4">&gt; 3: safe</span><b style="left:${pos.toFixed(1)}%">Z = ${n2(Z)}</b></div>`;
      f.out.innerHTML = `<span>Z = <b>${n2(Z)}</b></span><span>Zone: <b style="color:${zone[1]}">${zone[0]}</b></span>`;
      explain(f.calc, null, [
        ['<b>The weighted sum of the five ratios</b> (weights estimated by discriminant analysis):', String.raw`Z = 1.2\cdot ${F(X[0], 2)} + 1.4\cdot ${par(F(X[1], 2))} + 3.3\cdot ${par(F(X[2], 2))} + 0.6\cdot ${F(X[3], 2)} + 0.999\cdot ${F(X[4], 2)}`],
        ['<b>A tagok:</b>', String.raw`${C.map(c => F(c, 3)).join(' + ').replace(/\+ -/g, '- ')} = ${F(Z, 2)}`],
        [`<b>Interpretation</b> (Altman's thresholds): above 3 default is not likely, between 2.7 and 3 we have to keep an eye on the company, between 1.8 and 2.7 there is a good chance of default, below 1.8 it is very likely. Here Z = ${n2(Z)}: ${zone[0]}.`, null],
        [`The largest weight is on the operating return on assets (\\(X_3\\), 3.3): profitability is the strongest indicator of default. The score itself is not a probability; the bank assigns PDs to the score bands from its own data.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Historikus PD ----------
  function vizHist(root) {
    const f = frame(root, 'Cumulative, unconditional and conditional probability of default from the rating table', 'Left: cumulative PD Q(t); the highlighted section is the unconditional PD of year n. Right: conditional PD per year (annualised average between the 7, 10 and 15-year points), dashed: average intensity.');
    let src = 0, ri = 3;
    const sb = modeButtons(f, TAB.map(t => t.nm), i => { src = i; upd(); }, 0);
    modeButtons(f, RLAB, i => { ri = i; upd(); }, 3);
    const yn = slider(f.ctr, { label: 'Year examined (n)', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const tb = TAB[src], Q = tb.q[ri].map(v => v / 100), Y = tb.yrs, n = yn.value, nm = tb.names[ri];
      const qq = [0].concat(Q), tt = [0].concat(Y), steps = [], hz = [];
      for (let k = 1; k < tt.length; k++) { const L = tt[k] - tt[k - 1], h = 1 - Math.pow((1 - qq[k]) / (1 - qq[k - 1]), 1 / L); steps.push([tt[k - 1], h * 100], [tt[k], h * 100]); hz.push(h); }
      const avg = Y.map((t, k) => [t, -Math.log(1 - Q[k]) / t * 100]);
      const Qn = qq[n], Qp = qq[n - 1], unc = Qn - Qp, cond = unc / (1 - Qp), tmax = Y[Y.length - 1];
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, tmax * 1.03], label: 'Year', format: xi, ticks: 5 }, y: { domain: [0, Math.max(Q[Q.length - 1] * 100 * 1.12, 0.05)], label: 'Cumulative PD (%)', format: v => n2(v) },
        legend: [{ label: `Q(t), ${nm}`, color: C1 }, { label: `unconditional, year ${n}`, color: C2 }],
        series: [{ type: 'line', data: tt.map((t, k) => [t, qq[k] * 100]), color: C1, width: 2.2, name: 'Q(t)' }, { type: 'points', data: Y.map((t, k) => [t, Q[k] * 100]), color: C1, r: 4.5, name: 'Q(t)' },
          { type: 'segment', from: [n, Qp * 100], to: [n, Qn * 100], color: C2, width: 5 }, { type: 'segment', from: [n - 1, Qp * 100], to: [n, Qp * 100], color: C2, width: 1.2, dash: '4 3' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>year ${n0(p[0])}: ${n3(p[1])}%`,
      });
      const hmax = Math.max(...steps.map(p => p[1]), ...avg.map(p => p[1]), 0.02) * 1.15;
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, tmax * 1.03], label: 'Year', format: xi, ticks: 5 }, y: { domain: [0, hmax], label: 'Annual conditional PD (%)', format: v => n2(v) },
        legend: [{ label: 'Conditional PD', color: C3 }, { label: 'Average intensity', color: C4 }],
        series: [{ type: 'line', data: steps, color: C3, width: 2.4, name: 'Conditional PD' }, { type: 'line', data: avg, color: C4, width: 1.8, dash: '5 4', name: 'Average intensity' },
          { type: 'points', data: avg, color: C4, r: 3.5, name: 'Average intensity' }, { type: 'segment', from: [n - 1, cond * 100], to: [n, cond * 100], color: C2, width: 5 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>year ${n1(p[0])}: ${n3(p[1])}%`,
      });
      const first = hz[0], late = hz[4];
      f.out.innerHTML = `<span>Q(${n}) = <b>${p3(Qn)}</b></span><span>Unconditional, year ${n}: <b>${p3(unc)}</b></span><span>Survival for ${n - 1} years: ${p3(1 - Qp)}</span><span>Conditional, year ${n}: <b>${p3(cond)}</b></span>`;
      explain(f.calc, null, [
        [`<b>Cumulative PD from the table</b> (${tb.sh}, ${nm}) in \\(${n}\\) and \\(${n - 1}\\) years:`, String.raw`Q(${n}) = ${Pc(Qn, 3)}, \qquad Q(${n - 1}) = ${Pc(Qp, 3)}`],
        [`<b>Unconditional PD</b> in year ${n} (seen from today):`, String.raw`Q(${n}) - Q(${n - 1}) = ${Pc(Qn, 3)} - ${Pc(Qp, 3)} = ${Pc(unc, 3)}`],
        [`<b>Survival probability</b> to the end of year ${n - 1}:`, String.raw`V(${n - 1}) = 1 - Q(${n - 1}) = ${Pc(1 - Qp, 3)}`],
        [`<b>Conditional PD</b> in year ${n}, given that the debtor has survived until then:`, String.raw`\frac{${Pc(unc, 3)}}{${Pc(1 - Qp, 3)}} = ${Pc(cond, 3)}`],
        [`<b>Average default intensity</b> over ${n} years:`, String.raw`\bar\lambda(${n}) = -\frac{1}{${n}}\ln(1 - ${F(Qn, 5)}) = ${Pc(-Math.log(1 - Qn) / n, 3)}`],
        [`The conditional PD of year 1 is ${p3(first)}, that of year 5 is ${p3(late)}: ${late > first ? 'the conditional PD increases with time, as we expect for companies with good ratings (the situation of a good company can only get worse over time).' : 'the conditional PD decreases with time, as we expect for companies with bad ratings: a company that survives the first, critical years has probably become stronger.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Túlélési görbe ----------
  function vizSurv(root) {
    const f = frame(root, 'Constant default intensity: survival and cumulative probability of default', 'V(t) = e^(−λt) is survival, Q(t) = 1 − V(t) the cumulative PD. The highlighted section is the unconditional PD of year n.');
    const lm = slider(f.ctr, { label: 'Default intensity λ', min: 0.001, max: 0.3, step: 0.001, value: 0.015, format: p1 }, upd);
    const yn = slider(f.ctr, { label: 'Year examined (n)', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const L = lm.value, n = yn.value, V = t => Math.exp(-L * t), ts = []; for (let i = 0; i <= 200; i++) ts.push(i * 10 / 200);
      const Vn = V(n), Vp = V(n - 1), unc = Vp - Vn, cond = unc / Vp;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [0, 10.3], label: 'Year', format: xi }, y: { domain: [0, 103], label: '%', format: n0 },
        legend: [{ label: 'Survival V(t)', color: C1 }, { label: 'Cumulative PD Q(t)', color: C3 }, { label: `Unconditional PD of year ${n}`, color: C2 }],
        series: [{ type: 'line', data: ts.map(t => [t, V(t) * 100]), color: C1, width: 2.4, name: 'V(t)' }, { type: 'line', data: ts.map(t => [t, (1 - V(t)) * 100]), color: C3, width: 2.2, name: 'Q(t)' },
          { type: 'points', data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => [t, V(t) * 100]), color: C1, r: 3.5, name: 'V(t)' },
          { type: 'segment', from: [n, Vn * 100], to: [n, Vp * 100], color: C2, width: 5 }, { type: 'segment', from: [n - 1, Vp * 100], to: [n, Vp * 100], color: C2, width: 1.2, dash: '4 3' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n1(p[0])}: ${n2(p[1])}%`,
      });
      const qs = [1, 2, 3, 4, 5].map(t => n4(1 - V(t))).join('; ');
      f.out.innerHTML = `<span>V(${n}) = <b>${p2(Vn)}</b></span><span>Q(${n}) = <b>${p2(1 - Vn)}</b></span><span>Unconditional, year ${n}: <b>${p3(unc)}</b></span><span>conditional: <b>${p3(cond)}</b></span>`;
      explain(f.calc, null, [
        [`<b>Survival probability</b> for \\(${n - 1}\\) and \\(${n}\\) years:`, String.raw`V(${n - 1}) = e^{-${F(L, 3)}\cdot ${n - 1}} = ${F(Vp, 4)}, \qquad V(${n}) = e^{-${F(L, 3)}\cdot ${n}} = ${F(Vn, 4)}`],
        [`<b>Cumulative PD</b> for \\(${n}\\) years:`, String.raw`Q(${n}) = 1 - ${F(Vn, 4)} = ${Pc(1 - Vn, 2)}`],
        [`<b>Unconditional PD</b> in year ${n}:`, String.raw`V(${n - 1}) - V(${n}) = ${F(Vp, 4)} - ${F(Vn, 4)} = ${F(unc, 4)}`],
        ['<b>Conditional PD</b>: with a constant intensity it is the same every year, \\(1 - e^{-\\lambda} \\approx \\lambda\\):', String.raw`\frac{${F(unc, 4)}}{${F(Vp, 4)}} = 1 - e^{-${F(L, 3)}} = ${F(cond, 4)}`],
        [`The cumulative PD of the first five years: ${qs}. ${Math.abs(L - 0.015) < 1e-9 ? 'This is exactly Hull\'s Example 17.2 (0.0149; 0.0296; 0.0440; 0.0582; 0.0723).' : 'At λ = 1.5% you get Hull\'s Example 17.2.'} Notice that the unconditional PD falls from year to year (because there are fewer and fewer survivors), while the conditional one is constant.`, null],
      ]);
    }
    upd();
  }

  // ---------- 8. CDS-árazó ----------
  function vizCDS(root) {
    const f = frame(root, 'CDS pricing: premium leg and protection leg', 'The present value of the two legs as a percentage of the notional, as a function of the spread. The premium leg grows in proportion to the spread, the protection leg does not depend on it; the fair spread is where they are equal. The yellow section is the value to the buyer of a CDS concluded earlier at s₀.');
    let m = 4;
    modeButtons(f, ['Quarterly payment', 'Annual payment'], i => { m = i ? 1 : 4; upd(); }, 0);
    const lm = slider(f.ctr, { label: 'Default intensity λ', min: 0.001, max: 0.15, step: 0.001, value: 0.02, format: p1 }, upd);
    const rr = slider(f.ctr, { label: 'Recovery R', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const ir = slider(f.ctr, { label: 'Risk-free rate r', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const tt = slider(f.ctr, { label: 'Maturity T (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const s0 = slider(f.ctr, { label: 'Spread at trade date s₀ (bp)', min: 0, max: 1200, step: 5, value: 100, format: n0 }, upd);
    function upd() {
      const L = lm.value, R = rr.value, r = ir.value, T = tt.value, c = cdsPrice(L, R, r, T, m), s = c.s;
      const S0 = s0.value, xmax = Math.max(2 * s * 1e4, S0 * 1.15, 60), prot = c.prot * 100, prem = b => b / 1e4 * c.rpv * 100;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [0, xmax], label: 'CDS spread (bp)', format: n0 }, y: { domain: [0, Math.max(prot * 2.1, prem(S0) * 1.1, 0.05)], label: 'Present value (% of notional)', format: v => n2(v) },
        legend: [{ label: 'Premium leg: s · RPV01', color: C2 }, { label: 'Protection leg', color: C3 }, { label: 'Fair spread s*', color: C1, point: true }, { label: 'Original s₀ and the buyer\'s MTM', color: C4 }],
        series: [{ type: 'line', data: [[0, 0], [xmax, prem(xmax)]], color: C2, width: 2.4, name: 'Premium leg' }, { type: 'line', data: [[0, prot], [xmax, prot]], color: C3, width: 2.4, dash: '6 4', name: 'Protection leg' },
          { type: 'vline', value: S0, color: MUTED, dash: '3 4' }, { type: 'segment', from: [S0, prem(S0)], to: [S0, prot], color: C4, width: 5 },
          { type: 'points', data: [[s * 1e4, prot]], color: C1, r: 6, name: 'Fair spread' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>${n0(p[0])} bp: ${n3(p[1])}%`,
      });
      const mtm = (s - s0.value / 1e4) * c.rpv * 100, x1 = c.rows[0], dt = 1 / m;
      f.out.innerHTML = `<span>Fair spread: <b>${bp(s)}</b></span><span>Approximation λ(1 − R): ${bp(L * (1 - R))}</span><span>RPV01: <b>${n3(c.rpv)}</b></span><span>The buyer's MTM on a notional of 100 m: <b>${mtm < 0 ? '−' : ''}${n2(Math.abs(mtm))} m</b></span>`;
      explain(f.calc, null, [
        [`<b>Survival and discounting</b> on the first payment date (\\(t_1 = ${F(dt, 2)}\\) years):`, String.raw`V(t_1) = e^{-${F(L, 3)}\cdot ${F(dt, 2)}} = ${F(x1.S1, 5)}, \qquad e^{-${F(r, 4)}\cdot ${F(dt, 2)}} = ${F(x1.d1, 5)}`],
        [`<b>Premium leg</b> per unit of spread: regular payments (only if the entity has survived) plus the accrued spread at default (sum over ${Math.round(T * m)} periods):`, String.raw`\sum_i ${F(dt, 2)}\,V(t_i)\,e^{-r t_i} = ${F(c.prem, 4)}, \quad \sum_i \tfrac{${F(dt, 2)}}{2}\big(V(t_{i-1}) - V(t_i)\big)e^{-r(t_i - ${F(dt / 2, 3)})} = ${F(c.acc, 4)} \;\Rightarrow\; \text{RPV01} = ${F(c.rpv, 4)}`],
        ['<b>Protection leg</b>: in every period the probability of default × \\((1 - R)\\) × the discount factor to the middle of the period:', String.raw`(1 - ${F(R, 2)})\sum_i \big(V(t_{i-1}) - V(t_i)\big)e^{-r(t_i - ${F(dt / 2, 3)})} = ${F(c.prot, 5)}`],
        ['<b>Fair spread</b>: the two legs are equal:', String.raw`s^* = \frac{${F(c.prot, 5)}}{${F(c.rpv, 4)}} = ${F(s * 1e4, 1)} \text{ bp} \quad\text{vs.}\quad \lambda(1 - R) = ${F(L * (1 - R) * 1e4, 1)} \text{ bp}`],
        [`<b>The value of a CDS concluded earlier</b> to the buyer (\\(s_0 = ${n0(s0.value)}\\) bp, notional of 100 m):`, String.raw`(s^* - s_0)\cdot\text{RPV01}\cdot N = (${F(s * 1e4, 1)} - ${F(s0.value, 0)})\cdot 10^{-4}\cdot ${F(c.rpv, 3)}\cdot 100 = ${F(mtm, 3)} \text{ M}`],
        [`The approximation is ${Math.abs(s - L * (1 - R)) * 1e4 < 2 ? 'almost exact' : 'slightly off'}: the difference comes from the fact that the spread is paid in arrears on discrete dates, while the default payment is due in the middle of the period. ${m === 1 ? 'With quarterly payment the difference is smaller.' : 'With annual payment it would be larger (123 vs. 120 bp in Hull\'s example).'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 9a. Deutsche Bank ----------
  function vizDB(root) {
    const f = frame(root, 'PD by two methods: historical table and CDS spread (the Deutsche Bank example of the lecture)', 'Choose the rating (Moody\'s 1-year historical PD) and the ranking of the bond (recovery), and set the market CDS spread.');
    let ri = 4, si = 1; const M = TAB[0];
    modeButtons(f, M.names, i => { ri = i; upd(); }, 4);
    modeButtons(f, RECL.map(r => r[0]), i => { si = i; upd(); }, 1);
    const sp = slider(f.ctr, { label: '5-year market CDS spread', min: 0.001, max: 0.08, step: 0.001, value: 0.022, format: p1 }, upd);
    function upd() {
      const pd = M.q[ri][0] / 100, R = RECL[si][1] / 100, lgd = 1 - R, el = pd * lgd, s = sp.value, ipd = s / lgd, pd5 = 1 - Math.pow(1 - M.q[ri][4] / 100, 1 / 5);
      const mx = Math.max(ipd, pd, pd5, s, 0.001);
      f.plot.innerHTML = `<div class="dbars pos">${pbar(`Historical 1-year PD (${M.names[ri]})`, pd, mx, p2(pd), false, 'mut')}${pbar('Historical annual PD, 5-year average', pd5, mx, p2(pd5), false, 'mut')}${pbar('Historical EL = PD · LGD', el, mx, p2(el))}${pbar('Market CDS spread', s, mx, p2(s), false, 'neg')}${pbar('PD from the spread = s / LGD', ipd, mx, p2(ipd), true, 'neg')}</div>`;
      f.out.innerHTML = `<span>LGD = <b>${p1(lgd)}</b></span><span>Historical EL: <b>${p2(el)}</b></span><span>PD from the spread: <b>${p2(ipd)}</b></span><span>Ratio: ${n1(ipd / Math.max(pd, 1e-6))}×</span>`;
      explain(f.calc, null, [
        [`<b>Loss rate</b> (${RECL[si][0].toLowerCase()} bond, average recovery ${p1(R)}):`, String.raw`\text{LGD} = 1 - ${F(R, 3)} = ${Pc(lgd, 1)}`],
        [`<b>Method 1: historical expected loss</b> (${M.names[ri]}, 1-year PD from the table):`, String.raw`\text{EL} = \text{PD}\cdot\text{LGD} = ${Pc(pd, 3)}\cdot ${Pc(lgd, 1)} = ${Pc(el, 2)}`],
        ['<b>Method 2: PD from the CDS spread</b> (the spread is the expected loss according to the market):', String.raw`\text{PD} = \frac{s}{\text{LGD}} = \frac{${Pc(s, 1)}}{${Pc(lgd, 1)}} = ${Pc(ipd, 2)}`],
        [`<b>Comparison</b>: the PD calculated from the spread is ${n1(ipd / Math.max(pd, 1e-6))} times the historical 1-year PD. The default setting of the lecture (Ba, senior unsecured, 2.2%) gives an EL of 0.70% and a PD of 3.50%. The market estimate is risk-neutral and forward-looking: in 2016 the market saw the bank as much worse than its rating.`, null],
      ]);
    }
    upd();
  }

  // ---------- 9b. Felárgörbe → intenzitás ----------
  function vizBoot(root) {
    const f = frame(root, 'Default intensity from a spread curve (Hull\'s Example 17.3)', 'Average intensity: s(T) / (1 − R). The intensity of each section (forward) comes from the difference of the averages. On the right, the resulting survival curve.');
    const a = slider(f.ctr, { label: '3-year spread (bp)', min: 5, max: 800, step: 5, value: 50, format: n0 }, upd);
    const b = slider(f.ctr, { label: '5-year spread (bp)', min: 5, max: 800, step: 5, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: '10-year spread (bp)', min: 5, max: 800, step: 5, value: 100, format: n0 }, upd);
    const rr = slider(f.ctr, { label: 'Recovery R', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const R = rr.value, l3 = a.value / 1e4 / (1 - R), l5 = b.value / 1e4 / (1 - R), l10 = c.value / 1e4 / (1 - R);
      const f35 = (5 * l5 - 3 * l3) / 2, f510 = (10 * l10 - 5 * l5) / 5, H = [[0, 3, l3], [3, 5, f35], [5, 10, f510]];
      const cum = t => (t <= 3 ? l3 * t : t <= 5 ? 3 * l3 + f35 * (t - 3) : 5 * l5 + f510 * (t - 5));
      const ts = []; for (let i = 0; i <= 100; i++) ts.push(i / 10);
      const steps = H.flatMap(h => [[h[0], h[2] * 100], [h[1], h[2] * 100]]), lo = Math.min(0, ...H.map(h => h[2] * 100)) * 1.15;
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, 10.3], label: 'Year', format: xi, ticks: 5 }, y: { domain: [lo, Math.max(...H.map(h => h[2] * 100), l10 * 100) * 1.2], label: 'Intensity (%)', format: v => n1(v) },
        legend: [{ label: 'Intensity by section', color: C1 }, { label: 'Average intensity', color: C4 }],
        series: [{ type: 'line', data: steps, color: C1, width: 2.6, name: 'By section' }, { type: 'line', data: ts.slice(1).map(t => [t, cum(t) / t * 100]), color: C4, width: 1.8, dash: '5 4', name: 'Average' },
          { type: 'points', data: [[3, l3 * 100], [5, l5 * 100], [10, l10 * 100]], color: C4, r: 5, name: 'From spreads' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n1(p[0])}: ${n3(p[1])}%`,
      });
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, 10], label: 'Year', format: xi, ticks: 5 }, y: { domain: [0, 100], label: '%', format: n0 },
        legend: [{ label: 'Survival V(t)', color: C3 }, { label: 'Cumulative PD', color: C2 }],
        series: [{ type: 'line', data: ts.map(t => [t, Math.exp(-cum(t)) * 100]), color: C3, width: 2.4, name: 'V(t)' }, { type: 'line', data: ts.map(t => [t, (1 - Math.exp(-cum(t))) * 100]), color: C2, width: 2.2, name: 'Q(t)' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n1(p[0])}: ${n2(p[1])}%`,
      });
      const bad = f35 < 0 || f510 < 0;
      f.out.innerHTML = `<span>λ(0–3) = <b>${p3(l3)}</b></span><span>λ(3–5) = <b>${p3(f35)}</b></span><span>λ(5–10) = <b>${p3(f510)}</b></span><span>Q(10) = ${p2(1 - Math.exp(-cum(10)))}</span>${bad ? '<span style="color:var(--series-2)"><b>Negative intensity: the spread curve is not consistent (arbitrage)</b></span>' : ''}`;
      explain(f.calc, null, [
        ['<b>Average intensities</b> from the spreads, \\(\\bar\\lambda(T) = s(T)/(1 - R)\\):', String.raw`\bar\lambda(3) = \frac{${F(a.value / 1e4, 4)}}{${F(1 - R, 2)}} = ${Pc(l3, 3)}, \quad \bar\lambda(5) = ${Pc(l5, 3)}, \quad \bar\lambda(10) = ${Pc(l10, 3)}`],
        ['<b>The intensity of years 3–5</b>: we subtract the 3-year “total intensity” from the 5-year one:', String.raw`\lambda_{3,5} = \frac{5\cdot ${Pc(l5, 3)} - 3\cdot ${Pc(l3, 3)}}{2} = ${Pc(f35, 3)}`],
        ['<b>The intensity of years 5–10</b>:', String.raw`\lambda_{5,10} = \frac{10\cdot ${Pc(l10, 3)} - 5\cdot ${Pc(l5, 3)}}{5} = ${Pc(f510, 3)}`],
        ['<b>Survival for 10 years</b>:', String.raw`V(10) = e^{-(3\cdot ${F(l3, 5)} + 2\cdot ${F(f35, 5)} + 5\cdot ${F(f510, 5)})} = e^{-${F(cum(10), 4)}} = ${Pc(Math.exp(-cum(10)), 2)}`],
        [bad ? 'If the total intensity of a longer maturity is smaller than that of the shorter one, the intensity of the section would be negative: such a spread curve allows arbitrage (longer protection is cheaper than shorter), and it cannot persist in reality.' : 'A rising spread curve means a rising intensity: according to the market, the risk of the company grows with time. Hull\'s default setting gives 1.875% and 3.5%.', null],
      ]);
    }
    upd();
  }

  // ---------- 9c. Pontos számítás kötvényárakból (Hull 17.3. táblázat) ----------
  function vizBond(root) {
    const f = frame(root, 'Probability of default from bond prices, exactly (Hull, Table 17.3)', 'Coupon paid semi-annually, continuous compounding. Default can occur in the middle of each year with probability Q; we then receive R instead of the risk-free value.');
    const cp = slider(f.ctr, { label: 'Coupon (annual)', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const yy = slider(f.ctr, { label: 'Corporate yield y', min: 0.01, max: 0.2, step: 0.0025, value: 0.07, format: p2 }, upd);
    const ir = slider(f.ctr, { label: 'Risk-free yield r', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const rr = slider(f.ctr, { label: 'Recovery R', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const tt = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const c = cp.value * 100, y = yy.value, r = ir.value, R = rr.value * 100, T = tt.value;
      const times = []; for (let t = 0.5; t <= T + 1e-9; t += 0.5) times.push(t);
      const price = k => times.reduce((s, t) => s + c / 2 * Math.exp(-k * t), 0) + 100 * Math.exp(-k * T);
      const P = price(y), Prf = price(r), loss = Prf - P, rows = [];
      for (let k = 0; k < T; k++) {
        const td = k + 0.5; let v = 0; times.forEach(t => { if (t >= td - 1e-9) v += c / 2 * Math.exp(-r * (t - td)); }); v += 100 * Math.exp(-r * (T - td));
        const d = Math.exp(-r * td); rows.push({ td, v, L: v - R, d, pv: (v - R) * d });
      }
      const tot = rows.reduce((s, x) => s + x.pv, 0), Q = loss / tot, lam = (y - r) / (1 - R / 100), mx = Math.max(Prf, P, 1);
      f.plot.innerHTML = `<div class="dbars pos">${pbar('Price of the risk-free bond', Prf, mx, n2(Prf), false, 'mut')}${pbar('Price of the corporate bond', P, mx, n2(P))}${pbar('Difference: PV of the expected default loss', Math.max(loss, 0), mx, n2(loss), true, 'neg')}</div>
        <table class="t pel"><tr><th>Time of default (years)</th><th>Risk-free value</th><th>Recovery</th><th>Loss</th><th>Discount factor</th><th>PV of loss</th></tr>
        ${rows.map(x => `<tr><td>${n1(x.td)}</td><td>${n2(x.v)}</td><td>${n0(R)}</td><td>${n2(x.L)}</td><td>${n4(x.d)}</td><td>${n2(x.pv)}</td></tr>`).join('')}
        <tr><td><b>Total</b></td><td></td><td></td><td></td><td></td><td><b>${n2(tot)}</b></td></tr></table>`;
      f.out.innerHTML = `<span>Price: <b>${n2(P)}</b> vs. ${n2(Prf)}</span><span>Q = <b>${p2(Q)}</b> a year</span><span>Approximation: λ ≈ (y − r)/(1 − R) = ${p2(lam)}, annual PD ${p2(1 - Math.exp(-lam))}</span>${Q < 0 ? '<span style="color:var(--series-2)"><b>y &lt; r: negative Q, the bond is dearer than the risk-free one</b></span>' : ''}`;
      const r0 = rows[0];
      explain(f.calc, null, [
        ['<b>The prices of the two bonds</b>: a coupon of \\(c/2\\) every half year, continuous discounting with the corporate yield and with the risk-free yield:', String.raw`P = \sum_{j} ${F(c / 2, 2)}\,e^{-${F(y, 4)}\,t_j} + 100\,e^{-${F(y, 4)}\cdot ${T}} = ${F(P, 2)}, \qquad P_{rf} = ${F(Prf, 2)}`],
        ['<b>The present value of the expected default loss</b> is the price difference:', String.raw`${F(Prf, 2)} - ${F(P, 2)} = ${F(loss, 2)}`],
        [`<b>If default occurs at year ${n1(r0.td)}</b>: the risk-free value of the bond (the remaining cash flows, with the risk-free yield) minus the recovery, discounted:`, String.raw`(${F(r0.v, 2)} - ${F(R, 0)})\cdot e^{-${F(r, 4)}\cdot ${F(r0.td, 1)}} = ${F(r0.L, 2)}\cdot ${F(r0.d, 4)} = ${F(r0.pv, 2)}`],
        ['<b>Summed over all possible default times</b>, with probability \\(Q\\) each year:', String.raw`${F(loss, 2)} = ${F(tot, 2)}\,Q \;\Rightarrow\; Q = \frac{${F(loss, 2)}}{${F(tot, 2)}} = ${Pc(Q, 2)}`],
        [`<b>Comparison with the approximation</b>: the yield spread is ${n0((y - r) * 1e4)} bp, so \\(\\lambda \\approx ${F((y - r) * 100, 2)}\\% / ${F(1 - R / 100, 2)} = ${F(lam * 100, 2)}\\%\\), and the annual PD is \\(1 - e^{-\\lambda} = ${F((1 - Math.exp(-lam)) * 100, 2)}\\%\\). The exact and the approximate value are close; the difference comes from the fact that the exact calculation takes into account that accrued interest and the value above par are also lost at default.`, null],
      ]);
    }
    upd();
  }

  // ---------- 10. Valós vs. kockázatsemleges ----------
  function vizRW(root) {
    const f = frame(root, 'Default intensity: historical and from spreads (Hull, Tables 17.4–17.5)', 'Left: 7-year average intensity from the historical cumulative PD and from the 7-year bond spread. Right: the ratio of the two. The rating is on the x axis.');
    let ri = 2;
    modeButtons(f, RW7.names, i => { ri = i; upd(); }, 2);
    const rr = slider(f.ctr, { label: 'Recovery assumption R', min: 0, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    const xf = v => (Math.abs(v - Math.round(v)) < 1e-6 && v >= 1 && v <= 7 ? RW7.names[Math.round(v) - 1] : '');
    function upd() {
      const R = rr.value, hist = RW7.q7.map(q => -Math.log(1 - q / 100) / 7), imp = RW7.sp.map(s => s / 1e4 / (1 - R));
      const P = (arr) => arr.map((v, i) => [i + 1, v * 100]);
      f.plot.className = 'plot'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 760, height: 300, autoFit: false, x: { domain: [0.5, 7.5], label: 'Rating', format: xf, ticks: 8 }, y: { domain: [0, Math.max(...imp, ...hist) * 100 * 1.1], label: 'Annual intensity (%)', format: v => n0(v) },
        legend: [{ label: 'Historical', color: C4 }, { label: 'From spreads (risk-neutral)', color: C1 }],
        series: [{ type: 'line', data: P(hist), color: C4, width: 2, name: 'Historical' }, { type: 'points', data: P(hist), color: C4, r: 5, name: 'Historical' },
          { type: 'line', data: P(imp), color: C1, width: 2.2, name: 'From spreads' }, { type: 'points', data: P(imp), color: C1, r: 5, name: 'From spreads' },
          { type: 'segment', from: [ri + 1, hist[ri] * 100], to: [ri + 1, imp[ri] * 100], color: C2, width: 3 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${RW7.names[p[0] - 1]}: ${n3(p[1])}%`,
      });
      draw(f.plot.children[1], {
        width: 760, height: 260, autoFit: false, x: { domain: [0.5, 7.5], label: 'Rating', format: xf, ticks: 8 }, y: { domain: [0, Math.max(...imp.map((v, i) => v / hist[i])) * 1.1], label: 'Ratio (from spreads / historical)', format: n0 },
        legend: [{ label: 'Ratio', color: C3 }],
        series: [{ type: 'line', data: imp.map((v, i) => [i + 1, v / hist[i]]), color: C3, width: 2.2, name: 'Ratio' }, { type: 'points', data: imp.map((v, i) => [i + 1, v / hist[i]]), color: C3, r: 5, name: 'Ratio' },
          { type: 'points', data: [[ri + 1, imp[ri] / hist[ri]]], color: C2, r: 7, name: 'Selected' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${RW7.names[p[0] - 1]}: ${n1(p[1])}×`,
      });
      const h = hist[ri], im = imp[ri];
      f.out.innerHTML = `<span>${RW7.names[ri]} historical: <b>${p3(h)}</b></span><span>from spreads: <b>${p3(im)}</b></span><span>difference: <b>${p3(im - h)}</b></span><span>ratio: ${n1(im / h)}×</span>`;
      explain(f.calc, null, [
        [`<b>Historical average intensity</b> from the 7-year cumulative PD (${RW7.names[ri]}: ${n2(RW7.q7[ri])}%):`, String.raw`\bar\lambda = -\frac{1}{7}\ln(1 - ${F(RW7.q7[ri] / 100, 4)}) = ${Pc(h, 3)}`],
        [`<b>Intensity calculated from the spread</b> (7-year spread ${n2(RW7.sp[ri])} bp):`, String.raw`\bar\lambda = \frac{${F(RW7.sp[ri] / 1e4, 6)}}{1 - ${F(R, 2)}} = ${Pc(im, 3)}`],
        ['<b>The difference</b> is the extra return of investors for bearing credit risk (above the expected default loss):', String.raw`${Pc(im, 3)} - ${Pc(h, 3)} = ${Pc(im - h, 3)}`],
        ['The difference grows as the rating gets worse (AAA: about 0.5, CCC: about 8 percentage points with 40% recovery), but the ratio falls: it is largest for the best ratings (AAA–A, 8–10×), because there default comes almost only in rare, system-wide crises, and this is exactly why a premium is asked for it. Changing the recovery assumption does not alter this picture.', null],
      ]);
    }
    upd();
  }

  // ---------- 11. Arbitrázs ----------
  function vizArb(root) {
    const f = frame(root, 'Bond + CDS = synthetic risk-free investment', 'The problem from the lecture: a 6% par bond, a CDS at 100 bp. Set the risk-free yield to 4.5%, then to 5.5%.');
    const yy = slider(f.ctr, { label: 'Yield of the corporate par bond y', min: 0.01, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const ss = slider(f.ctr, { label: 'CDS spread s', min: 0, max: 0.06, step: 0.0005, value: 0.01, format: p2 }, upd);
    const ir = slider(f.ctr, { label: 'Risk-free yield r', min: 0.005, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const y = yy.value, s = ss.value, r = ir.value, syn = y - s, basis = s - (y - r), mx = Math.max(y, r, 0.001), gain = Math.abs(syn - r);
      f.plot.innerHTML = `<div class="dbars pos">${pbar('Bond yield y', y, mx, p2(y))}${pbar('CDS spread s', s, mx, p2(s), false, 'neg')}${pbar('Synthetic risk-free: y − s', Math.max(syn, 0), mx, p2(syn), true)}${pbar('True risk-free r', r, mx, p2(r), true, 'mut')}</div>`;
      const act = Math.abs(syn - r) < 1e-9 ? 'There is no arbitrage: the bond + CDS gives exactly the risk-free yield.'
        : syn > r ? `<b>Strategy:</b> borrow at ${p2(r)}, buy the bond and the CDS protection. The position earns ${p2(syn)} without risk, the profit is about ${p2(gain)} a year.`
          : `<b>Strategy:</b> short the bond (sell it as a borrowed bond), sell CDS protection, and invest the proceeds at ${p2(r)}. You pay ${p2(syn)} a year and receive ${p2(r)}: a profit of about ${p2(gain)}.`;
      f.out.innerHTML = `<span>y − s = <b>${p2(syn)}</b></span><span>r = <b>${p2(r)}</b></span><span>CDS–bond basis: <b>${n0(basis * 1e4)} bp</b></span>`;
      explain(f.calc, null, [
        ['<b>Synthetic risk-free yield</b>: the coupon of the bond minus the price of protection:', String.raw`y - s = ${Pc(y, 2)} - ${Pc(s, 2)} = ${Pc(syn, 2)}`],
        ['<b>CDS–bond basis</b>: the CDS spread minus the yield spread of the bond:', String.raw`s - (y - r) = ${Pc(s, 2)} - (${Pc(y, 2)} - ${Pc(r, 2)}) = ${F(basis * 1e4, 0)} \text{ bp}`],
        [act, null],
        ['In practice a small deviation of the basis does not mean an exploitable arbitrage: shorting the bond (repo) is expensive, the bond is not exactly at par, the CDS contains a cheapest-to-deliver option and counterparty risk, and funding the purchase of the bond can cost more than the risk-free rate.', null],
      ]);
    }
    upd();
  }

  function recBars(el) {
    const mx = 60;
    el.innerHTML = '<div class="viz-note" style="grid-column:1/-1">The table of the lecture (Moody\'s 1982–2013), average recovery as a % of face value:</div>'
      + RECL.map(r => pbar(r[0], r[1], mx, n1(r[1]) + '%', false, '')).join('')
      + '<div class="viz-note" style="grid-column:1/-1">Hull\'s Table 17.2 (Moody\'s 1983–2021):</div>'
      + RECH.map(r => pbar(r[0], r[1], mx, n1(r[1]) + '%', false, 'mut')).join('');
  }

  KT.topicsEn['pkk/t09'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        lam: ['Default intensity (λ)', 'Hazard rate: the instantaneous, annualised probability of default of a surviving debtor; λΔt is the chance in the next time Δt.'],
        lbar: ['Average intensity (λ̄)', 'The average default intensity between 0 and t: −ln(1 − Q(t)) / t.'],
        V: ['Survival probability V(t)', 'The probability that the debtor does not default until time t: e^(−λ̄t).'],
        Q: ['Cumulative PD Q(t)', 'The probability that the debtor defaults by time t: 1 − V(t).'],
        s: ['CDS spread (s)', 'The annualised fee as a proportion of the notional that the buyer of protection pays; s* is the fair spread, s₀ the one at the trade date.'],
        R: ['Recovery rate (R)', 'The amount received after default as a % of face value (for a bond, its price about one month after default).'],
        r: ['Risk-free rate (r)', 'Continuously compounded risk-free interest rate.'], y: ['Corporate yield (y)', 'The yield to maturity of the risky bond.'],
        T: ['Maturity (T)', 'The term of the CDS or the bond in years.'], N: ['Notional (N)', 'The notional of the CDS: the amount of bonds protected.'],
        PD: ['PD', 'Probability of default for a given horizon.'], LGD: ['LGD', 'Loss given default: 1 − R.'], EL: ['Expected loss (EL)', 'PD · LGD · EAD.'], EAD: ['EAD', 'Exposure at the time of default.'],
        RPV01: ['RPV01', 'Risky annuity: the present value of the premium leg for a spread of 1 (100% a year), weighted by the survival probabilities.'],
        D: ['Payment interval (Δ)', 'The time between spread payments in years (0.25 for quarterly).'], Z: ['Altman Z', 'The weighted sum of five accounting ratios; above 3 safe, below 1.8 high default risk.'],
        Xk: ['Altman ratios (X₁…X₅)', 'X₁ working capital/assets, X₂ retained earnings/assets, X₃ EBIT/assets, X₄ market value of equity/liabilities, X₅ sales/assets.'],
        mu: ['μ', 'The expected number of defaults in the portfolio: the sum of the individual PDs.'], qx: ['q_x', 'Actuarial mathematics: the probability that people aged x die within one year.'], lx: ['ℓ_x', 'Mortality table: the number of survivors to age x.'],
        P: ['Bond price (P)', 'The price of the corporate bond; P_rf is that of the risk-free bond with the same cash flows.'], VaR: ['VaR', 'Value at risk: the loss not exceeded with a given probability.'],
        UL: ['Unexpected loss (UL)', 'VaR minus expected loss.'],
      },
      symbols: [
        [String.raw`\\bar\\lambda`, 'lbar'], [String.raw`\\lambda`, 'lam'], [String.raw`(?<![A-Za-z\\{_])V\((?=[^)]*\))`, 'V'], [String.raw`(?<![A-Za-z\\{_])Q\(`, 'Q'],
        [String.raw`(?<![A-Za-z\\{_])s(?:\^\*|_0)?(?![A-Za-z_])`, 's'], [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'], [String.raw`(?<![A-Za-z\\{_])r(?![A-Za-z_])`, 'r'],
        [String.raw`(?<![A-Za-z\\{_])y(?![A-Za-z_])`, 'y'], [String.raw`(?<![A-Za-z\\{_])T(?![A-Za-z_])`, 'T'], [String.raw`(?<![A-Za-z\\{_])N(?![A-Za-z_(])`, 'N'],
        [String.raw`\\text\{PD\}(?:_[a-z])?`, 'PD'], [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`\\text\{EL\}`, 'EL'], [String.raw`\\text\{EAD\}`, 'EAD'], [String.raw`\\text\{RPV01\}`, 'RPV01'],
        [String.raw`\\text\{VaR\}`, 'VaR'], [String.raw`\\text\{UL\}`, 'UL'], [String.raw`\\Delta(?![A-Za-z])`, 'D'], [String.raw`(?<![A-Za-z\\{_])Z(?![A-Za-z_])`, 'Z'], [String.raw`X_[1-5]`, 'Xk'],
        [String.raw`\\mu`, 'mu'], [String.raw`q_x`, 'qx'], [String.raw`\\ell_\{?x`, 'lx'], [String.raw`(?<![A-Za-z\\{_])P(?:_\{rf\})?(?![A-Za-z_(])`, 'P'],
      ],
      terms: [
        ['actuarial', 'Actuarial view', 'It regards default as a random loss event: it measures only its frequency (PD) and severity (LGD) and does not model its cause (default mode).'],
        ['structural', 'Structural model', 'It models the cause of default: the asset value falls below the debt (Merton, KMV, CreditMetrics).'],
        ['credit event', 'Credit event', 'A failure to pay, a bankruptcy or a restructuring that triggers the payment of the CDS.'], ['reference entit', 'Reference entity', 'The company or sovereign against whose default the CDS protects.'],
        ['survival probabilit', 'Survival probability', 'V(t) = 1 − Q(t): the chance that the debtor does not default until t.'], ['default intensit', 'Default intensity (hazard rate)', 'The instantaneous conditional probability of default of a surviving debtor per unit of time.'],
        ['conditional PD', 'Conditional PD', 'Default in year n, given survival until then.'], ['unconditional PD', 'Unconditional PD', 'Seen from today: default exactly in year n = Q(n) − Q(n−1).'],
        ['cumulative', 'Cumulative PD', 'Default at some time between today and year t.'], ['recovery', 'Recovery rate (R)', 'The proportion received back after default.'],
        ['risk-neutral', 'Risk-neutral probability', 'The probability backed out of prices as if investors did not require a risk premium; for pricing.'],
        ['real-world', 'Real-world (physical) probability', 'The frequency actually observed; for scenario analysis and capital calculation.'],
        ['premium leg', 'Premium leg', 'The expected present value of the spreads paid by the buyer.'], ['protection leg', 'Protection leg', 'The expected present value of the seller\'s payment at default.'],
        ['basis', 'CDS–bond basis', 'CDS spread minus the yield spread of the bond; close to zero in theory.'], ['auction', 'CDS auction', 'Setting the final price of the deliverable bonds after the credit event.'],
        ['cheapest to deliver', 'Cheapest-to-deliver bond', 'The lowest-valued of the deliverable bonds.'], ['ISDA', 'ISDA', 'International Swaps and Derivatives Association: it draws up the standard contracts for derivatives.'],
        ['basis point', 'Basis point (bp)', '0.01 percentage point; 100 bp = 1%.'], ['credit spread', 'Credit spread', 'The extra yield above the risk-free yield for bearing credit risk.'],
        ['Z-score', 'Altman Z-score', 'A default prediction score calculated from accounting ratios (1968).'], ['scoring', 'Scoring', 'A statistical rating model that gives a score or a PD from ratios.'],
        ['Poisson', 'Poisson distribution', 'The distribution of the number of many rare, independent events.'], ['CreditRisk+', 'CreditRisk+', 'The actuarial credit portfolio model of Credit Suisse (1997).'],
        ['mortality', 'Mortality table', 'An actuarial table of the number of survivors by age.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      recBars(c.querySelector('#rec-bars'));
      vizZ(c.querySelector('#viz-z')); vizHist(c.querySelector('#viz-hist')); vizSurv(c.querySelector('#viz-surv')); vizCDS(c.querySelector('#viz-cds'));
      vizDB(c.querySelector('#viz-db')); vizBoot(c.querySelector('#viz-boot')); vizBond(c.querySelector('#viz-bond')); vizRW(c.querySelector('#viz-rw')); vizArb(c.querySelector('#viz-arb'));
      wireJumps(c);
    },
  };
})();
