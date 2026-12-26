/* English version of js/topics/pkk-t10.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const N = normCdf;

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

  // ---------- Merton-modell ----------
  function bsm(V, s, D, r, T) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(V / D) + (r + s * s / 2) * T) / sq, d2 = d1 - sq;
    const E = V * N(d1) - D * Math.exp(-r * T) * N(d2);
    return { d1, d2, E, B: V - E, put: D * Math.exp(-r * T) * N(-d2) - V * N(-d1) };
  }
  function bisect(f, lo, hi) { for (let k = 0; k < 120; k++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
  // V adott σ mellett, hogy a BSM-részvényérték E0 legyen
  const vFromEq1 = (E0, s, D, r, T) => bisect(V => bsm(V, s, D, r, T).E - E0, E0, E0 + D * 3 + 1);
  // V adott σ mellett, hogy N(d1)·σV·V = σE·E0 legyen (Itô)
  const vFromEq2 = (E0, sE, s, D, r, T) => bisect(V => N(bsm(V, s, D, r, T).d1) * s * V - sE * E0, 1e-6, (E0 + D) * 60 / Math.max(s, 0.01));
  function solveMerton(E0, sE, D, r, T) {
    let s = sE * E0 / (E0 + D * Math.exp(-r * T)), V = 0, it = [];
    for (let i = 0; i < 300; i++) { V = vFromEq1(E0, s, D, r, T); const b = bsm(V, s, D, r, T), ns = sE * E0 / (N(b.d1) * V); if (i < 4) it.push([V, s, ns]); if (Math.abs(ns - s) < 1e-11) { s = ns; break; } s = ns; }
    V = vFromEq1(E0, s, D, r, T);
    return Object.assign({ V, s, it }, bsm(V, s, D, r, T));
  }
  const lnDens = (v, V0, m, s, T) => { const z = (Math.log(v) - Math.log(V0) - (m - s * s / 2) * T) / (s * Math.sqrt(T)); return Math.exp(-z * z / 2) / (v * s * Math.sqrt(2 * Math.PI * T)); };

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    bal: { w: 900, h: 280, aria: 'The balance sheet of a company as options',
      nodes: { V: party(130, 140, 'Assets (V)', 'plant, inventory, receivables', 'mkt', 210), E: party(480, 60, 'Equity (E)', 'call option on V, strike D', 'me', 260), B: party(480, 220, 'Debt (B)', 'zero-coupon bond, face value D, maturity T', 'bank', 260),
        C: party(790, 60, '= call(V, D, T)', 'max(V_T − D, 0)', 'ccp', 170), P: party(790, 220, '= PV(D) − put', 'min(V_T, D)', 'ccp', 170) },
      edges: [{ from: 'V', to: 'E', color: 'c1' }, { from: 'V', to: 'B', color: 'c1' }, { from: 'E', to: 'C', color: 'c3' }, { from: 'B', to: 'P', color: 'c2' }],
      caption: 'The basic idea of Merton (1974): the value of the company\'s assets (V) is divided between equity and debt, V = E + B. Because of the limited liability of the shareholders, equity is like a call option on the assets whose strike is the face value of the debt. The position of the creditors is a risk-free bond and a written put option: if the assets are worth less than the debt, the shareholders “sell” (hand over) the company to them for D, so the creditors bear the loss.' },
    cf: { type: 'cf', n: 1, w: 760, rowH: 92, left: 260, right: 150, rows: [
      { name: 'Shareholder, if V_T ≥ D', sub: 'repays the debt, keeps the rest', flows: [{ t: 1, v: 45, text: '+ (V_T − D)', color: 'c3' }] },
      { name: 'Creditor, if V_T ≥ D', sub: 'full repayment', flows: [{ t: 1, v: 80, text: '+ D', color: 'c1' }] },
      { name: 'Shareholder, if V_T < D', sub: 'limited liability: does not pay', flows: [{ t: 1, v: 16, text: '0', color: 'muted' }] },
      { name: 'Creditor, if V_T < D', sub: 'receives the company (default)', flows: [{ t: 1, v: 55, text: '+ V_T  (< D)', color: 'c2' }] }],
      ticks: ['today (t = 0)', 'maturity of the debt (T)'], caption: 'The payoffs at maturity in the two cases. There is no cash flow in between: the debt is a single zero-coupon bond, and default is possible only at maturity. The payoff of the shareholders is max(V_T − D, 0), that of the creditors min(V_T, D); the sum of the two is always V_T.' },
    kmv: { w: 900, h: 300, aria: 'The steps of the KMV model',
      nodes: { M: party(110, 60, 'Market data', 'share price, market capitalisation', 'mkt', 200), S: party(110, 150, 'Equity volatility', 'σ_E, from daily returns', 'mkt', 200), L: party(110, 240, 'Balance sheet', 'short-term and long-term debt', 'mkt', 200),
        I: party(400, 105, 'Iteration', 'V₀ and σ_V from the Merton equations', 'bank', 230), P: party(400, 240, 'Default point (DP)', 'short-term + 0.5 · long-term debt', 'bank', 230),
        DD: party(650, 170, 'Distance to default', 'DD = (V₀ − DP) / (σ_V · V₀)', 'me', 240), E: party(800, 60, 'EDF', 'from a database: DD → PD', 'ccp', 150) },
      edges: [{ from: 'M', to: 'I', color: 'c1' }, { from: 'S', to: 'I', color: 'c1' }, { from: 'L', to: 'P', color: 'c1' }, { from: 'I', to: 'DD', color: 'c3' }, { from: 'P', to: 'DD', color: 'c3' }, { from: 'DD', to: 'E', color: 'c5' }],
      caption: 'KMV starts from the Merton model but is practical in three respects: it describes the capital structure with a single “default point” (short-term debt plus half of long-term debt), it measures the distance to default simply in units of standard deviation, and it assigns a probability to the DD not from the normal distribution but from a huge database of actual defaults (EDF).' },
    gar: { w: 900, h: 240, aria: 'Debt + put = risk-free',
      nodes: { H: party(130, 120, 'Creditor', 'risky debt: B₀', 'bank', 190), G: party(450, 50, 'Guarantee, CDS', 'bought put option on V, strike D', 'ccp', 260), R: party(770, 120, 'Risk-free', 'present value D·e^(−rT)', 'me', 200), Q: party(450, 195, 'Price of credit risk', 'put = D·e^(−rT) − B₀', 'mkt', 230) },
      edges: [{ from: 'H', to: 'G', color: 'c3' }, { from: 'G', to: 'R', color: 'c3' }, { from: 'H', to: 'Q', color: 'muted', dash: '4 4' }, { from: 'Q', to: 'R', color: 'muted', dash: '4 4' }],
      caption: 'Put–call parity for the creditor: risky debt + bought put = risk-free bond. The value of the put is therefore exactly the price of credit risk, the same as what we would pay as the fee of a guarantee or a CDS (Topic 9). The larger the leverage and the asset volatility, the more the put is worth, and the larger the yield spread of the bond.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 10</p>
  <h1>Structural models: the Merton and the KMV model</h1>
  <p class="hero-lead">Why does a company default? Structural models give an economic answer: when the value of its assets falls below its debt. Merton (1974) realised that equity is then an option on the assets of the company, so the probability of default can be calculated from stock exchange prices with option pricing. This topic goes through the model, its calibration, the distance to default (DD) and the expected default frequency (EDF), and shows how the KMV model used by banks grew out of it.</p>
  <div class="hero-formula">$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2), \qquad \htmlClass{c-beta}{\text{DD}} = \frac{\ln(V_0/D) + (\mu - \sigma_V^2/2)T}{\sigma_V\sqrt{T}}, \qquad \htmlClass{c-prem}{\text{EDF}} = N(-\text{DD})$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>distance to default (in standard deviations)</span><span><i class="c-prem-bg"></i>expected default frequency</span></div>
  </div>
  <ol class="story">
    <li><a href="#t10-merleg"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 H60 L112 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H112" stroke="currentColor" stroke-width="1.5"/></svg><b>1. Equity = call</b><span>limited liability</span></a></li>
    <li><a href="#t10-kalib"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 110 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10 56 C 40 40, 70 20, 110 12" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="58" cy="38" r="6" fill="var(--hero-accent)"/></svg><b>2. Calibration</b><span>V₀, σ_V from the stock market</span></a></li>
    <li><a href="#t10-dd"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 40 8, 64 8 C 88 8, 98 56, 112 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M30 10 V58" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M30 30 H64" stroke="var(--hero-accent)" stroke-width="1.5" stroke-dasharray="3 3"/></svg><b>3. DD</b><span>how many standard deviations to default</span></a></li>
    <li><a href="#t10-kmv"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="92" height="38" rx="6" stroke="currentColor" stroke-width="2" fill="none"/><text x="60" y="40" text-anchor="middle" font-size="18" font-weight="700" fill="var(--hero-accent)">EDF</text></svg><b>4. KMV</b><span>database, practice</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t10-hatter">Theory</a><a href="#t10-merleg">Balance sheet as options</a><a href="#t10-arazas">Equity, debt, spread</a><a href="#t10-kalib">Calibration</a><a href="#t10-dd">DD and EDF</a> <a href="#t10-sim">Simulation</a><a href="#t10-kmv">KMV model</a><a href="#t10-gyakorlat">Application</a><a href="#t10-korlat">Limitations</a><a href="#t10-hibak">Mistakes</a><a href="#t10-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t10-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Structural model</b><i>models the cause of default</i><p>A default model that models the <b>cause</b> of default: it describes the value of the company's assets as a random process and signals default if this falls below a threshold (the debt). Its opposite is the actuarial, reduced-form model of Topic 9, which measures only the frequency of default.</p></div>
  <div><b>Asset value</b><i>V</i><p>The market value of all the assets of the company (plant, inventory, receivables, brand), that is, the present value of what the company will produce in the future. It is not the book value, and it cannot be observed directly, because the assets are not traded.</p></div>
  <div><b>Market value of equity</b><i>E</i><p>The market capitalisation of the company: share price × number of shares. It can be observed and changes daily. In the model $E$ is not the price of one share but the whole equity.</p></div>
  <div><b>Debt</b><i>D and B</i><p>$D$ is the face value of the debt (the amount to be repaid at maturity, including interest), $B$ is today's market value of the debt. A simplification of the model is that all the debt is a single zero-coupon bond maturing at $T$.</p></div>
  <div><b>Limited liability</b><i>the shareholders' protection</i><p>A shareholder can lose at most the amount invested; shareholders are not liable for the company's debt with their own wealth. The value of equity is therefore never negative, and this is what makes it option-like.</p></div>
  <div><b>Call and put options</b><i>right to buy, right to sell</i><p>A call option is the right (but not the obligation) to buy the underlying at the strike; its payoff is $\max(S_T - K, 0)$. A put option is the right to sell; its payoff is $\max(K - S_T, 0)$. The Black–Scholes–Merton formula prices them (BNP: options).</p></div>
  <div><b>Geometric Brownian motion</b><i>GBM</i><p>The classical model of share prices: returns are normally distributed, levels are lognormal and never negative. The Merton model assumes this for the asset value: expected return $\mu$, volatility $\sigma_V$.</p></div>
  <div><b>Asset and equity volatility</b><i>σ_V and σ_E</i><p>$\sigma_V$ is the annualised standard deviation of the return on the assets, $\sigma_E$ that of the shares. Because of leverage $\sigma_E$ is always larger: if the assets fall by 10%, the shares of a heavily indebted company fall much more.</p></div>
  <div><b>Leverage</b><i>debt financing</i><p>The share of debt in financing, for example $D/V$. With high leverage even a small fall in asset value can wipe out the equity, so the chance of default is larger.</p></div>
  <div><b>Distance to default</b><i>DD</i><p>According to the lecture: how many standard deviations the company's asset value is from the point where it defaults. The smaller it is, the closer default is.</p></div>
  <div><b>EDF</b><i>expected default frequency</i><p>Expected default frequency: the one-year probability of default estimated by the KMV model for a particular company. In theory $N(-\text{DD})$, in practice a function of the DD calibrated from a default database.</p></div>
  <div><b>Risk-neutral and real-world PD</b><i>risk-neutral vs real-world</i><p>In option pricing the expected return on the assets is the risk-free rate ($r$), so $N(-d_2)$ is a risk-neutral PD. In reality the expected return is $\mu > r$, so the real-world PD is smaller.</p></div>
</div>

<h3>A little history</h3>
<p>The title of the famous 1973 article by Fischer Black and Myron Scholes is “The Pricing of Options and Corporate Liabilities”. They already noticed that the shares of an indebted company are an option on the assets of the company. In 1974 Robert Merton developed this into a complete theory: he showed how risky corporate debt can be priced from it and what the credit spread depends on (the “risk structure of interest rates”). Merton and Scholes received the Nobel Prize in economics in 1997 (Black died in 1995). Many extended the model: according to Black and Cox (1976), default can also occur if the asset value falls below a threshold before maturity (first passage model), and Longstaff and Schwartz (1995) allowed random interest rates as well.</p>
<p>The practical breakthrough came from the company <b>KMV</b>, founded in 1989 by Stephen Kealhofer, John McQuown and Oldřich Vasicek (the name comes from their initials). They realised that the model is very good at ranking (companies with a larger Merton PD really default more often), but the probabilities calculated from the normal distribution are inaccurate. So they calibrated, from a large database of actual defaults, what percentage of actual default frequency a given distance to default means. In 2002 Moody's bought the company (Moody's KMV); the service is still offered by Moody's, and for unlisted companies a version that estimates from accounting data was made. The example of the lecture: in 2016 Moody's warned that Deutsche Bank had come dangerously close to its default point.</p>
<div class="deal" data-deal="bal"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Equity is an option</strong><p>At maturity the shareholders repay the debt only if it is worth it: if the assets are worth more than the debt. Otherwise they “hand over the keys” to the creditors. This is exactly a call option.</p></div>
  <div class="tile t2"><strong>Default = the option is not exercised</strong><p>The probability of default is the chance that the asset value at maturity will be below the strike (the debt). The lognormal distribution is enough for this: $P(V_T &lt; D)$.</p></div>
  <div class="tile t3"><strong>The stock market updates daily</strong><p>Ratings change rarely, share prices daily. Since the value of the shares reflects the asset value, with the Merton model the probability of default can be updated daily too.</p></div>
</div>

<details class="derive"><summary>Derivation: equity, debt and the probability of default in the Merton model</summary>
<p><b>1. The process of the asset value.</b> The asset value is a geometric Brownian motion: $dV_t = \mu V_t\,dt + \sigma_V V_t\,dW_t$. The value at maturity is therefore lognormal:</p>
$$V_T = V_0\exp\Big(\big(\mu - \tfrac{1}{2}\sigma_V^2\big)T + \sigma_V\sqrt{T}\,Z\Big), \qquad Z \sim N(0, 1)$$
<p><b>2. Payoffs at maturity.</b> If $V_T \ge D$, the company repays the debt and the rest belongs to the shareholders. If $V_T &lt; D$, it defaults, the creditors receive the assets (assuming liquidation without costs), and the shareholders receive nothing (limited liability):</p>
$$E_T = \max(V_T - D, 0), \qquad B_T = \min(V_T, D) = D - \max(D - V_T, 0)$$
<p><b>3. Today's values.</b> If the assumptions of Black–Scholes hold (see below), equity is a European call option, and the debt is a risk-free bond minus a European put option:</p>
$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2), \qquad B_0 = De^{-rT}N(d_2) + V_0 N(-d_1)$$
$$d_1 = \frac{\ln(V_0/D) + (r + \sigma_V^2/2)T}{\sigma_V\sqrt{T}}, \qquad d_2 = d_1 - \sigma_V\sqrt{T}$$
<p><b>4. Probability of default.</b> Default is the event $V_T &lt; D$. The logarithm is normally distributed, so</p>
$$P(V_T &lt; D) = N\Big(\frac{\ln D - \ln V_0 - (\mu - \sigma_V^2/2)T}{\sigma_V\sqrt{T}}\Big) = N(-\text{DD})$$
<p>If we write $r$ in place of $\mu$ (risk-neutral world), the argument is exactly $-d_2$: the risk-neutral PD is $N(-d_2)$. So $N(d_2)$ is the risk-neutral probability that the option is exercised (the debt is repaid).</p>
<p><b>5. The relationship of the two volatilities (Itô's lemma).</b> Equity is a function of the asset value, $E = f(V, t)$. By Itô's lemma the volatility term of $dE$ is $\frac{\partial E}{\partial V}\sigma_V V\,dW$, so the volatility of the equity is</p>
$$\sigma_E E_0 = \frac{\partial E}{\partial V}\,\sigma_V V_0 = N(d_1)\,\sigma_V V_0$$
<p>because the delta of the call option is $N(d_1)$. This gives two equations ((3) and (5)) for two unknowns ($V_0$, $\sigma_V$), which can be backed out from the observable $E_0$ and $\sigma_E$.</p>
<p><b>6. Credit spread.</b> The yield of the bond is $y = -\frac{1}{T}\ln(B_0/D)$, the spread is $y - r = -\frac{1}{T}\ln\big(N(d_2) + \frac{V_0}{De^{-rT}}N(-d_1)\big)$. It depends only on the quasi-leverage ($De^{-rT}/V_0$), the volatility and the maturity.</p>
<p><b>7. Expected loss and recovery.</b> The promised present value of the debt is $De^{-rT}$, its true value $B_0$; the difference is the value of the put, the present value of the (risk-neutral) expected loss. The proportional expected loss divided by the PD is the loss rate; the recovery is $1$ minus this.</p>
</details>

<h3>The assumptions of the Merton model, and why they are needed</h3>
<p>The lecture notes (following Crouhy, Galai and Mark) list five conditions for applying the Black–Scholes formula in this way; the simplification of the capital structure comes on top of these.</p>
<div class="assume">
<p><b>1. The asset value follows a geometric Brownian motion.</b> This makes the asset value at maturity lognormal, and this is why there is a closed formula for the equity, the debt and the probability of default. In reality the asset value can jump (a lost lawsuit, a fraud coming to light), so the model underestimates the chance of default in the short term: on a continuous path default cannot come “suddenly”.</p>
<p><b>2. The evolution of the asset value is independent of the capital structure, of the amount of debt (Modigliani–Miller).</b> This is needed to treat the asset value as an underlying on which equity and debt are two “derivatives”. According to the notes, even this is problematic: at a very heavily indebted company the capital structure affects operations (dearer financing, customers and suppliers turning away).</p>
<p><b>3. There are traded securities that represent the assets.</b> Option pricing is based on the fact that the option can be hedged by trading the underlying. According to the notes this is the most unrealistic assumption: not even the market value of the assets can be established exactly, let alone are they traded. This is why $V_0$ and $\sigma_V$ have to be backed out of the share price.</p>
<p><b>4. There are no transaction costs, trading is continuous.</b> This is a condition of the Black–Scholes hedging argument. In reality default has substantial costs (legal and liquidation costs, loss of value), so the creditors receive less than $V_T$.</p>
<p><b>5. The risk-free interest rate is constant.</b> It simplifies discounting. At long maturities interest rate risk matters too, and interest rates can be related to the company's asset value.</p>
<p><b>6. The debt is a single zero-coupon bond maturing at T, and default is possible only at maturity.</b> This makes the equity a European option. In reality the company has many interest-bearing debts of different maturities, and it can also default before maturity. KMV therefore compresses the debt into a single “default point”, and the Black–Cox model uses a default threshold before maturity.</p>
</div>
</section>

<section class="sec" id="t10-merleg">
<h2><span class="num">1</span>The balance sheet of a company as options</h2>
<p>The summary of the lecture: <b>equity of a leveraged company = call option</b>, <b>risky bond = PV(D) − put option</b>, where the underlying is the company's asset value ($V$), the strike is the face value of the debt ($D$), and the expiry is the maturity of the debt ($T$). The notes add: since without dividends it is never worth exercising a call option before expiry, it is always worthwhile for the shareholders to wait until the debts mature, and never worthwhile to repay them earlier.</p>
<div class="deal" data-deal="cf"></div>
<p>On the left of the chart below you see the payoffs at maturity as a function of the asset value: that of the shareholders is the “hockey stick” of a call, that of the creditors is the line cut off at $D$. On the right is the distribution of the asset value at maturity: the coloured area below $D$ is the probability of default. Increase the volatility: the equity (the option) is worth more and the debt less, because the shareholders profit from an upward move and pass the loss of a downward move on to the creditors.</p>
<div class="viz" id="viz-pay"></div>
<div class="deal" data-deal="gar"></div>
</section>

<section class="sec" id="t10-arazas">
<h2><span class="num">2</span>Equity, debt and credit spread</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Equity (call)</span>$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2)$$<p>It depends on the asset value, the debt, the asset volatility, the maturity and the risk-free rate, exactly like a stock option.</p></div>
  <div class="fcard"><span class="flabel">Debt (bond − put)</span>$$B_0 = De^{-rT} - \big[De^{-rT}N(-d_2) - V_0 N(-d_1)\big]$$<p>In the square brackets is the value of the put option: the default protection “written” by the creditors. This is the price of credit risk.</p></div>
  <div class="fcard"><span class="flabel">Credit spread</span>$$s = -\frac{1}{T}\ln\frac{B_0}{D} - r$$<p>The yield of the risky bond minus the risk-free yield. Larger leverage and volatility mean a larger spread.</p></div>
</div>
<p>A characteristic and disputed prediction of the Merton model is the shape of the spread curve. Since the asset value moves continuously, a company that is not too indebted practically cannot default in the very short term, so the short-maturity spread is close to zero. In reality short-maturity spreads are positive too (sudden defaults, lack of information), so the model underestimates the spread in the short term. For a heavily indebted company the curve is humped or falling: if it survives the near future, it will probably become stronger.</p>
<div class="viz" id="viz-spread"></div>
</section>

<section class="sec" id="t10-kalib">
<h2><span class="num">3</span>Calibration: asset value and volatility from stock market data</h2>
<p>The asset value ($V_0$) and its volatility ($\sigma_V$) cannot be observed, but the market value of equity ($E_0$) and its volatility ($\sigma_E$) can. In the simile of the notes, it is as if we saw only the return and the standard deviation of the option in the market and wanted to back out those of the underlying. We have two equations for two unknowns:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">(1) Option pricing</span>$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2)$$<p>The observed market capitalisation has to equal the value of the call.</p></div>
  <div class="fcard"><span class="flabel">(2) Itô's lemma</span>$$\sigma_E E_0 = N(d_1)\,\sigma_V V_0$$<p>The observed equity volatility has to equal what the call “inherits” from the asset volatility (delta × leverage).</p></div>
  <div class="fcard"><span class="flabel">Solution</span>$$(V_0, \sigma_V) \Rightarrow d_2 \Rightarrow \text{PD} = N(-d_2)$$<p>A nonlinear system of equations: Hull solves it with Excel Solver (minimising the squared error of the two equations), here we solve it by iteration.</p></div>
</div>
<p>Hull's Example 17.4 (also used by the lecture): equity is 3 million dollars, its volatility 80%, the debt to be paid in one year is 10 million, the risk-free rate is 5%. The solution is $V_0 = 12.40$ and $\sigma_V = 21.23\%$, $d_2 = 1.1408$, and the probability of default is $N(-d_2) = 12.7\%$. The market value of the debt is $12.40 - 3 = 9.40$, the present value of the promised payment $10e^{-0.05} = 9.51$, the expected loss about 1.2%. In the chart below each of the two equations is a curve in the $(\sigma_V, V_0)$ plane; their intersection is the solution.</p>
<div class="viz" id="viz-solve"></div>
</section>

<section class="sec" id="t10-dd">
<h2><span class="num">4</span>Distance to default (DD) and expected default frequency (EDF)</h2>
<p>The definition in the lecture: the <b>DD</b> (distance to default) shows how many standard deviations of change in the asset value are needed for default to occur in $T$ years; the <b>EDF</b> (expected default frequency) is the corresponding probability of default, $\text{EDF} = 1 - N(\text{DD}) = N(-\text{DD})$. In a risk-neutral world ($\mu = r$) $\text{DD} = d_2$ and $\text{EDF} = N(-d_2)$; Hull defines it in the same way, and in Example 17.4 the one-year DD is 1.14 standard deviations.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">DD a Merton-modellben</span>$$\text{DD} = \frac{\ln(V_0/D) + (\mu - \sigma_V^2/2)T}{\sigma_V\sqrt{T}}$$<p>The distance between the expected log asset value and the log debt, in units of the standard deviation expected until maturity. In the real world it contains $\mu$, in the risk-neutral one $r$.</p></div>
  <div class="fcard"><span class="flabel">DD a KMV-ben</span>$$\text{DD} = \frac{V_0 - \text{DP}}{\sigma_V V_0}$$<p>According to the notes this is a simple approximation of the Merton DD: the difference between the asset value and the default point, measured in the one-year standard deviation of the asset value. The default point is $\text{DP} = $ short-term debt $+ \,0.5\,\cdot$ long-term debt.</p></div>
  <div class="fcard"><span class="flabel">EDF</span>$$\text{EDF} = N(-\text{DD}) \;\;\text{(theory)}, \qquad \text{EDF} = g(\text{DD}) \;\;\text{(KMV)}$$<p>KMV estimates the relationship between the DD and the actual default frequency ($g$) empirically, from its default database: it looks at how many of the companies with a similar DD actually defaulted within one year.</p></div>
</div>
<p><b>Why is the default point the short-term debt plus half of the long-term debt?</b> In KMV's experience most companies do not default when their assets fall below their total debt, but somewhere between the short-term and the total debt: short-term debt has to be paid now, while long-term debt can still be rescheduled or refinanced. According to the notes, the most important element of the KMV model is not the refinement of the Merton model but the large, continuously maintained default database, on the basis of which the model can be tested and calibrated empirically.</p>
<div class="viz" id="viz-dd"></div>
<p><b>Real-world and risk-neutral PD.</b> According to Hull 17.8.2, the Merton model also explains why the risk-neutral PD is larger than the real-world one (Topic 9): in a risk-neutral world the expected growth of the asset value is the risk-free rate, in reality it is larger (because of the risk premium). So the probability that the asset value falls below the debt is larger in a risk-neutral world.</p>
</section>

<section class="sec" id="t10-sim">
<h2><span class="num">5</span>Simulation: asset value paths and defaults</h2>
<p>Behind the formulas there is a simple picture: the asset value wanders randomly, and at maturity it is either above the debt or below it. The simulation below draws many paths with the real-world expected return ($\mu$); the paths that end in default are red. The default rate in a large sample is a good approximation of the theoretical $N(-\text{DD})$. The dashed line shows the Black–Cox type extension: if default already occurs when the path crosses the debt before maturity, the probability of default is larger.</p>
<div class="viz" id="viz-sim"></div>
</section>

<section class="sec" id="t10-kmv">
<h2><span class="num">6</span>The KMV model</h2>
<p>According to the notes, KMV is the version of the Merton model that can be applied in practice. The key variable is the EDF, the company-specific estimated probability of default within one year. With this KMV <b>challenges rating-based estimation</b>: there we assume that companies with the same rating have the same probability of default, and that the current default rate equals the historical average; in KMV every company has its own EDF, which changes daily.</p>
<div class="deal" data-deal="kmv"></div>
<table class="t"><tr><th>Elem</th><th>Merton (1974)</th><th>KMV</th></tr>
<tr><td>Capital structure</td><td>a single zero-coupon bond</td><td>short-term and long-term debt, preferred shares, also convertibles</td></tr>
<tr><td>V₀ and σ_V</td><td>solving two equations</td><td>an iterative procedure on the time series of share prices (the estimate of $\sigma_V$ is refined until the standard deviation of the backed-out asset returns agrees with it)</td></tr>
<tr><td>Default threshold</td><td>the face value of the debt, D</td><td>default point: short-term debt + half of long-term debt</td></tr>
<tr><td>Distance</td><td>$d_2$ (or with the real-world $\mu$)</td><td>$(V_0 - \text{DP})/(\sigma_V V_0)$</td></tr>
<tr><td>Probability</td><td>$N(-d_2)$, normal distribution</td><td>empirical mapping from the default database</td></tr>
<tr><td>Output</td><td>risk-neutral PD, pricing</td><td>real-world PD (EDF), for one year and longer</td></tr></table>
<p>According to Hull 17.8.1, the Merton model and its extensions <b>rank</b> well: companies with a larger model PD really default more often. So it is enough to estimate a monotonic transformation that turns the output of the model into a real-world (or risk-neutral) PD. This is what Moody's KMV and Kamakura do; the assumption behind the calibration is that the ranking of the risk-neutral, the real-world and the model PDs is the same.</p>
</section>

<section class="sec" id="t10-gyakorlat">
<h2><span class="num">7</span>Applying the model in practice</h2>
<div class="tiles">
  <div class="tile t1"><strong>Early warning</strong><p>The EDF is updated daily, so it can signal deterioration months before a downgrade. Banks keep watch lists: if the EDF of a client rises steeply, they review its limit.</p></div>
  <div class="tile t2"><strong>Pricing and limits</strong><p>The interest margin of a loan should cover the expected loss: $\text{EDF}\cdot\text{LGD}$. Counterparty limits, collateral requirements and CDS trading use it too.</p></div>
  <div class="tile t3"><strong>Portfolio model and validation</strong><p>With the correlation of asset returns, a portfolio-level credit VaR can be calculated (Topic 11). Banks also use the EDF to check their internal ratings (IRB PD).</p></div>
</div>
<h3>How does an analyst calculate the EDF of a listed company?</h3>
<ol class="steps">
  <li><span class="who">Analyst, data provider</span><b>Collecting data.</b> The share price and the number of shares (capitalisation), the time series of share returns (volatility), the short-term and long-term liabilities from the latest quarterly report, the risk-free rate.</li>
  <li><span class="who">Model</span><b>Asset value and volatility.</b> Solving the two Merton equations (or the iterative procedure of KMV): $V_0$ and $\sigma_V$. Every daily move of the share price gives a new asset value.</li>
  <li><span class="who">Model</span><b>Default point.</b> $\text{DP} = $ short-term debt $+ 0.5\,\cdot$ long-term debt, for a horizon of one year.</li>
  <li><span class="who">Model</span><b>Distance to default.</b> $\text{DD} = (V_0 - \text{DP})/(\sigma_V V_0)$: how many standard deviations of fall in the asset value would lead to default.</li>
  <li><span class="who">Model, database</span><b>EDF.</b> The DD is turned into an actual default frequency on the basis of the default database: the proportion of companies with a similar DD that default within one year.</li>
  <li><span class="who">Credit risk management</span><b>Decision.</b> The EDF is compared with the rating and the CDS spread (Topic 9) and used in setting the limit, the price and the collateral. In the Deutsche Bank example of 2016, the steep rise of the EDF and the closeness of the default point were the warning sign.</li>
</ol>
<p>The model cannot be applied directly to unlisted companies, because there is no share price. For these, a statistical version of KMV based on accounting data was made, and banks use their own scoring models (Topic 9). Bharath and Shumway (2008) showed that a simplified (“naive”) Merton DD, which does not even solve the system of equations but uses only an approximate formula, predicts almost as well: the strength of the model is mainly in its functional form (leverage, volatility, horizon).</p>
</section>

<section class="sec" id="t10-korlat">
<h2><span class="num">8</span>Strengths and limitations</h2>
<table class="t"><tr><th>Strength</th><th>Limitation</th></tr>
<tr><td>Economic explanation: the cause of default is leverage and volatility.</td><td>The asset value cannot be observed; the calibration depends on the efficiency of the stock market (distorted during a bubble or a panic).</td></tr>
<tr><td>From market data, updated daily, forward-looking.</td><td>It can be applied directly only to listed companies.</td></tr>
<tr><td>A unified framework for pricing equity, debt and the spread.</td><td>It underestimates short-maturity spreads (continuous path, no jumps).</td></tr>
<tr><td>Good ranking, and with the KMV calibration a good real-world PD.</td><td>Simplified capital structure, default only at maturity; default costs and interest rate risk are missing.</td></tr>
<tr><td>It explains the difference between real-world and risk-neutral PDs.</td><td>Normal distribution: thin tail; joint defaults (correlation) are handled only through the correlation of asset returns.</td></tr></table>
</section>

<section class="sec" id="t10-hibak">
<h2><span class="num">9</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The volatility of the shares is the volatility of the assets.</b><p class="ok">✓ $\sigma_E E_0 = N(d_1)\sigma_V V_0$, so $\sigma_V = \sigma_E E_0/(N(d_1)V_0)$, which is much smaller (in Hull's example 21.23% instead of 80%).</p></div>
  <div class="bad"><b>✗ The asset value is the book value of the assets in the balance sheet.</b><p class="ok">✓ It is the market value, which cannot be observed: we back it out of the share price.</p></div>
  <div class="bad"><b>✗ The position of the creditors contains a bought put.</b><p class="ok">✓ It is a risk-free bond and a <b>written</b> put: they bear the risk of a downward move. A bought put (guarantee, CDS) makes their position risk-free.</p></div>
  <div class="bad"><b>✗ N(−d₂) is the actual probability of default.</b><p class="ok">✓ It is a risk-neutral PD (because $\mu = r$). The real-world PD needs the real-world expected asset return, or KMV's empirical mapping.</p></div>
  <div class="bad"><b>✗ Larger volatility is bad for the shareholders.</b><p class="ok">✓ Equity is a call option, worth more at larger volatility: the shareholders profit from risk-taking at the expense of the creditors (the asset substitution problem). This is why there are covenants in loan agreements.</p></div>
  <div class="bad"><b>✗ In KMV the default point is the total debt.</b><p class="ok">✓ It is the short-term debt plus half of the long-term debt, based on empirical experience.</p></div>
</div>
</section>

<section class="sec" id="t10-quiz">
<h2><span class="num">10</span>Practice questions</h2>
<div class="quiz">
<details><summary>Write down the payoffs of the shareholders and the creditors at maturity, and say which options they correspond to.</summary>
<div class="ans">$E_T = \max(V_T - D, 0)$: a call option on the assets with strike $D$. $B_T = \min(V_T, D) = D - \max(D - V_T, 0)$: a risk-free zero-coupon bond minus a put option.</div></details>
<details><summary>Hull's Example 17.4: E₀ = 3, σE = 80%, D = 10, r = 5%, T = 1. What are V₀, σV, the PD, the value of the debt and the expected loss?</summary>
<div class="ans">$V_0 = 12.40$, $\sigma_V = 21.23\%$, $d_2 = 1.1408$, $\text{PD} = N(-1.1408) = 12.7\%$. Debt: $12.40 - 3 = 9.40$, promised present value $9.51$, expected loss $(9.51 - 9.40)/9.51 \approx 1.2\%$, so the loss rate is about $1.2/12.7 \approx 9.7\%$ and the recovery about 90% (the lecture gives 91% after rounding).</div></details>
<details><summary>The asset value of a company is 100, its asset volatility 20%, its short-term debt 50, its long-term debt 40. What are the KMV DD and the theoretical EDF?</summary>
<div class="ans">$\text{DP} = 50 + 0.5\cdot 40 = 70$, $\text{DD} = (100 - 70)/(0.2\cdot 100) = 1.5$, theoretical $\text{EDF} = N(-1.5) = 6.7\%$. KMV would assign the true EDF to the DD from its database.</div></details>
<details><summary>Why is the risk-neutral PD larger than the real-world one according to the Merton model?</summary>
<div class="ans">In a risk-neutral world the expected return on the assets is $r$, in reality $\mu > r$ (risk premium). With a smaller expected growth there is a greater chance that the asset value falls below the debt at maturity.</div></details>
<details><summary>What do the notes say is the most unrealistic of the conditions of the Merton model?</summary>
<div class="ans">That there are traded securities representing the assets: not even the market value of the assets can be established exactly, let alone are they traded. This is why $V$ and $\sigma_V$ have to be backed out of the share price and its volatility.</div></details>
<details><summary>How does the KMV EDF differ from a rating-based PD?</summary>
<div class="ans">It is company-specific and changes daily (with the share price), whereas the rating-based PD is the same for companies with the same rating and assumes that the historical average is current. The EDF is calibrated from a default database as a function of the DD.</div></details>
<details><summary>Why is the short-maturity spread of a moderately indebted company close to zero in the Merton model, and why is this a problem?</summary>
<div class="ans">Because the asset value moves on a continuous path: it cannot get far in a short time, so the probability of default is negligible in the short term. In reality short spreads are positive (sudden defaults, fraud, lack of information), so the model underestimates here; jump models and actuarial (intensity) models handle this.</div></details>
</div>
</section>
`;

  // ---------- 1. Kifizetések és eszközérték-eloszlás ----------
  function vizPay(root) {
    const f = frame(root, 'Merton model: payoffs at maturity and the probability of default', 'Left: the payoffs of the shareholders (call) and the creditors (D − put) as a function of the asset value at maturity. Right: the distribution of the asset value at maturity; the area below D is default.');
    const v0 = slider(f.ctr, { label: 'Asset value V₀', min: 40, max: 200, step: 1, value: 100, format: n0 }, upd);
    const dd = slider(f.ctr, { label: 'Face value of debt D', min: 10, max: 160, step: 1, value: 80, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Asset volatility σ_V', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const tt = slider(f.ctr, { label: 'Maturity T (years)', min: 0.25, max: 10, step: 0.25, value: 1, format: n2 }, upd);
    const mu = slider(f.ctr, { label: 'Expected asset return μ', min: 0, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const ir = slider(f.ctr, { label: 'Risk-free rate r', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const V0 = v0.value, D = dd.value, s = sv.value, T = tt.value, m = mu.value, r = ir.value, b = bsm(V0, s, D, r, T);
      const ddP = (Math.log(V0 / D) + (m - s * s / 2) * T) / (s * Math.sqrt(T)), pdP = N(-ddP), pdQ = N(-b.d2), spread = -Math.log(b.B / D) / T - r;
      const xm = Math.max(V0, D) * 2.2, xs = []; for (let i = 0; i <= 240; i++) xs.push(xm * i / 240);
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, xm], label: 'Asset value at maturity V_T', format: n0 }, y: { domain: [0, xm], label: 'Payoff', format: n0 },
        legend: [{ label: 'Shareholder: max(V_T − D, 0)', color: C1 }, { label: 'Creditor: min(V_T, D)', color: C2 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, width: 1, dash: '3 4', name: 'V_T', hover: false }, { type: 'line', data: xs.map(x => [x, Math.max(x - D, 0)]), color: C1, width: 2.6, name: 'Shareholder' },
          { type: 'line', data: xs.map(x => [x, Math.min(x, D)]), color: C2, width: 2.6, name: 'Creditor' }, { type: 'vline', value: D, color: C4, dash: '6 4' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>V_T = ${n1(p[0])}: ${n1(p[1])}`,
      });
      const dens = xs.slice(1).map(x => [x, lnDens(x, V0, m, s, T)]), dq = xs.slice(1).map(x => [x, lnDens(x, V0, r, s, T)]), ymax = Math.max(...dens.map(p => p[1]), ...dq.map(p => p[1])) * 1.12;
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, xm], label: 'Asset value at maturity V_T', format: n0 }, y: { domain: [0, ymax], label: 'Density', format: v => n3(v) },
        legend: [{ label: 'Real-world (μ)', color: C3 }, { label: 'Risk-neutral (r)', color: MUTED }, { label: 'Default: V_T < D', color: C2 }],
        series: [{ type: 'area', data: dens.filter(p => p[0] <= D), color: C2, opacity: 0.35, base: 0 }, { type: 'line', data: dq, color: MUTED, width: 1.6, dash: '5 4', name: 'Risk-neutral' },
          { type: 'line', data: dens, color: C3, width: 2.4, name: 'Real-world' }, { type: 'vline', value: D, color: C4, dash: '6 4' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>V_T = ${n1(p[0])}<br>density ${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>E₀ = <b>${n2(b.E)}</b></span><span>B₀ = <b>${n2(b.B)}</b></span><span>Put = ${n2(b.put)}</span><span>Real-world PD: <b>${p2(pdP)}</b></span><span>Risk-neutral PD: <b>${p2(pdQ)}</b></span><span>Spread: <b>${n0(spread * 1e4)} bp</b></span>`;
      explain(f.calc, null, [
        ['<b>The parameters of the option pricing</b>:', String.raw`d_1 = \frac{\ln(${F(V0, 0)}/${F(D, 0)}) + (${F(r, 3)} + ${F(s, 2)}^2/2)\cdot ${F(T, 2)}}{${F(s, 2)}\sqrt{${F(T, 2)}}} = ${F(b.d1, 4)}, \qquad d_2 = ${F(b.d1, 4)} - ${F(s * Math.sqrt(T), 4)} = ${F(b.d2, 4)}`],
        ['<b>The value of equity</b> (call):', String.raw`E_0 = ${F(V0, 0)}\cdot N(${F(b.d1, 3)}) - ${F(D, 0)}e^{-${F(r, 3)}\cdot ${F(T, 2)}}N(${F(b.d2, 3)}) = ${F(V0 * N(b.d1), 3)} - ${F(D * Math.exp(-r * T) * N(b.d2), 3)} = ${F(b.E, 3)}`],
        ['<b>The value of the debt</b> (risk-free bond minus put), and the spread:', String.raw`B_0 = ${F(D * Math.exp(-r * T), 3)} - ${F(b.put, 3)} = ${F(b.B, 3)}, \qquad s = -\frac{1}{${F(T, 2)}}\ln\frac{${F(b.B, 3)}}{${F(D, 0)}} - ${F(r, 3)} = ${F(spread * 1e4, 1)} \text{ bp}`],
        ['<b>Risk-neutral PD</b> (the option is not exercised):', String.raw`N(-d_2) = N(${F(-b.d2, 4)}) = ${Pc(pdQ, 2)}`],
        ['<b>Real-world PD</b> with the expected asset return (\\(\\mu\\) instead of \\(r\\)):', String.raw`\text{DD} = \frac{\ln(${F(V0, 0)}/${F(D, 0)}) + (${F(m, 3)} - ${F(s * s / 2, 4)})\cdot ${F(T, 2)}}{${F(s * Math.sqrt(T), 4)}} = ${F(ddP, 4)}, \qquad N(-\text{DD}) = ${Pc(pdP, 2)}`],
        [`${m > r ? 'Since μ > r, the real-world PD is smaller than the risk-neutral one.' : m < r ? 'Here μ < r, so exceptionally the real-world PD is the larger one.' : 'With μ = r the two are equal.'} Check: \\(E_0 + B_0 = ${F(b.E + b.B, 2)} = V_0\\).`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Felárgörbe ----------
  function vizSpread(root) {
    const f = frame(root, 'The credit spread and PD curve of the Merton model', 'V₀ = 100, as a function of maturity. Left: credit spread (bp). Right: cumulative risk-neutral and real-world PD.');
    const dd = slider(f.ctr, { label: 'Face value of debt D (V₀ = 100)', min: 10, max: 150, step: 1, value: 70, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Asset volatility σ_V', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const ir = slider(f.ctr, { label: 'Risk-free rate r', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const mu = slider(f.ctr, { label: 'Expected asset return μ', min: 0, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    function upd() {
      const D = dd.value, s = sv.value, r = ir.value, m = mu.value, Ts = []; for (let i = 1; i <= 200; i++) Ts.push(i * 0.05);
      const sp = Ts.map(T => { const b = bsm(100, s, D, r, T); return [T, Math.max(0, (-Math.log(b.B / D) / T - r) * 1e4)]; });
      const pq = Ts.map(T => [T, N(-bsm(100, s, D, r, T).d2) * 100]), pp = Ts.map(T => [T, N(-(Math.log(100 / D) + (m - s * s / 2) * T) / (s * Math.sqrt(T))) * 100]);
      const smax = Math.max(...sp.map(p => p[1]), 5) * 1.12, pmax = Math.max(...pq.map(p => p[1]), ...pp.map(p => p[1]), 1) * 1.1, peak = sp.reduce((a, p) => (p[1] > a[1] ? p : a), [0, 0]);
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 300, autoFit: false, x: { domain: [0, 10], label: 'Maturity T (years)', format: n0 }, y: { domain: [0, smax], label: 'Credit spread (bp)', format: n0 },
        legend: [{ label: 'Spread', color: C1 }], series: [{ type: 'line', data: sp, color: C1, width: 2.6, name: 'Spread' }],
        tooltip: (p) => `T = ${n2(p[0])} years<br>spread ${n0(p[1])} bp`,
      });
      draw(f.plot.children[1], {
        width: 480, height: 300, autoFit: false, x: { domain: [0, 10], label: 'Maturity T (years)', format: n0 }, y: { domain: [0, pmax], label: 'Cumulative PD (%)', format: n0 },
        legend: [{ label: 'Risk-neutral N(−d₂)', color: C2 }, { label: 'Real-world N(−DD)', color: C3 }],
        series: [{ type: 'line', data: pq, color: C2, width: 2.4, name: 'Risk-neutral' }, { type: 'line', data: pp, color: C3, width: 2.4, dash: '6 4', name: 'Real-world' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>T = ${n2(p[0])}: ${n2(p[1])}%`,
      });
      const b1 = bsm(100, s, D, r, 1), s1 = -Math.log(b1.B / D) - r, s01 = sp[1][1];
      f.out.innerHTML = `<span>Spread, 0.1 year: <b>${n0(s01)} bp</b></span><span>1 year: <b>${n0(s1 * 1e4)} bp</b></span><span>10 years: <b>${n0(sp[sp.length - 1][1])} bp</b></span><span>Peak: ${n0(peak[1])} bp, at ${n1(peak[0])} years</span>`;
      const shape = peak[0] < 0.3 ? 'falling: the company is already “in trouble” today (D is close to or above V₀); if it survives the near future, its situation can improve' : peak[0] > 9.8 ? 'rising: with small leverage default becomes possible only in the long term' : 'humped: in the short term default is unlikely, the risk is largest in the medium term, and in the long term the expected growth of the assets improves the situation';
      explain(f.calc, null, [
        ['<b>Quasi-leverage</b> for 1 year (the present value of the debt at the risk-free rate, divided by the asset value):', String.raw`\frac{De^{-rT}}{V_0} = \frac{${F(D, 0)}\,e^{-${F(r, 3)}}}{100} = ${F(D * Math.exp(-r) / 100, 3)}`],
        ['<b>One-year debt and spread</b>:', String.raw`B_0 = ${F(b1.B, 3)}, \qquad s(1) = -\ln\frac{${F(b1.B, 3)}}{${F(D, 0)}} - ${F(r, 3)} = ${F(s1 * 1e4, 1)} \text{ bp}`],
        [`<b>The shape of the curve</b>: ${shape}. The very short (0.1-year) spread is ${n0(s01)} bp: because of the continuous path of the asset value, in the short term the model ${s01 < 10 ? 'gives an almost zero spread, which is not the case in reality' : 'also gives a spread, because the company is already close to default'}.`, null],
        ['<b>Real-world and risk-neutral PD</b>: the real-world curve is below the risk-neutral one because the real-world expected asset return (\\(\\mu\\)) is larger than the risk-free rate; the difference grows with maturity.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Kalibráció ----------
  function vizSolve(root) {
    const f = frame(root, 'Calibration: V₀ and σ_V from the value and volatility of equity (Hull 17.4)', 'Each of the two equations is a curve: the pairs (σ_V, V₀) that satisfy the option pricing equation (1) and the Itô equation (2). The intersection is the solution.');
    const e0 = slider(f.ctr, { label: 'Equity E₀ (million $)', min: 0.5, max: 30, step: 0.1, value: 3, format: n1 }, upd);
    const se = slider(f.ctr, { label: 'Equity volatility σ_E', min: 0.1, max: 1.5, step: 0.01, value: 0.8, format: p0 }, upd);
    const dd = slider(f.ctr, { label: 'Debt D (million $)', min: 1, max: 40, step: 0.5, value: 10, format: n1 }, upd);
    const ir = slider(f.ctr, { label: 'Risk-free rate r', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const tt = slider(f.ctr, { label: 'Maturity T (years)', min: 0.5, max: 5, step: 0.5, value: 1, format: n1 }, upd);
    function upd() {
      const E0 = e0.value, sE = se.value, D = dd.value, r = ir.value, T = tt.value, x = solveMerton(E0, sE, D, r, T);
      const lo = Math.max(0.01, x.s * 0.35), hi = Math.min(sE * 1.05, x.s * 2.2), sg = []; for (let i = 0; i <= 80; i++) sg.push(lo + (hi - lo) * i / 80);
      const c1 = sg.map(s => [s * 100, vFromEq1(E0, s, D, r, T)]), c2 = sg.map(s => [s * 100, vFromEq2(E0, sE, s, D, r, T)]);
      const yl = x.V * 0.8, yh = x.V * 1.25;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [lo * 100, hi * 100], label: 'Asset volatility σ_V (%)', format: n0 }, y: { domain: [yl, yh], label: 'Asset value V₀', format: v => n1(v) },
        legend: [{ label: '(1) E₀ = call(V₀, σ_V)', color: C1 }, { label: '(2) σ_E E₀ = N(d₁) σ_V V₀', color: C3 }, { label: 'Solution', color: C2, point: true }],
        series: [{ type: 'line', data: c1, color: C1, width: 2.6, name: '(1) option pricing' }, { type: 'line', data: c2, color: C3, width: 2.6, name: '(2) Itô' }, { type: 'points', data: [[x.s * 100, x.V]], color: C2, r: 7, name: 'Solution' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>σ_V = ${n1(p[0])}%<br>V₀ = ${n2(p[1])}`,
      });
      const pv = D * Math.exp(-r * T), Bv = x.V - E0, el = (pv - Bv) / pv, pd = N(-x.d2), sp = -Math.log(Bv / D) / T - r;
      f.out.innerHTML = `<span>V₀ = <b>${n2(x.V)}</b></span><span>σ_V = <b>${p2(x.s)}</b></span><span>d₂ = DD = <b>${n3(x.d2)}</b></span><span>PD = N(−d₂) = <b>${p1(pd)}</b></span><span>Debt: ${n2(Bv)} (promised PV ${n2(pv)})</span><span>Spread: ${n0(sp * 1e4)} bp</span>`;
      const it = x.it;
      explain(f.calc, null, [
        ['<b>Starting point</b>: as a first guess the asset value is the equity plus the present value of the debt, and the volatility is the equity volatility scaled by the leverage:', String.raw`V^{(0)} \approx ${F(E0, 2)} + ${F(pv, 3)} = ${F(E0 + pv, 3)}, \qquad \sigma_V^{(0)} = ${F(sE, 2)}\cdot\frac{${F(E0, 2)}}{${F(E0 + pv, 3)}} = ${Pc(it[0][1], 2)}`],
        ['<b>Iteration</b>: for a given \\(\\sigma_V\\), \\(V_0\\) comes from equation (1), then a new \\(\\sigma_V = \\sigma_E E_0 / (N(d_1) V_0)\\) from equation (2); we repeat this until it no longer changes:', String.raw`\begin{aligned}` + it.slice(0, 3).map((q, i) => String.raw`&${i + 1}.\ \text{round: } V_0 = ${F(q[0], 3)},\ \sigma_V: ${Pc(q[1], 2)} \to ${Pc(q[2], 2)}`).join(String.raw`\\ `) + String.raw`\end{aligned}`],
        ['<b>Solution</b> and a check of the two equations:', String.raw`\begin{aligned} &V_0 = ${F(x.V, 3)},\ \sigma_V = ${Pc(x.s, 2)}: \\ &(1)\;\; ${F(x.V, 3)}N(${F(x.d1, 4)}) - ${F(pv, 3)}N(${F(x.d2, 4)}) = ${F(x.E, 3)} = E_0 \\ &(2)\;\; N(${F(x.d1, 4)})\cdot ${F(x.s, 4)}\cdot ${F(x.V, 3)} = ${F(N(x.d1) * x.s * x.V, 3)} = ${F(sE, 2)}\cdot ${F(E0, 2)} \end{aligned}`],
        ['<b>Probability of default</b> (risk-neutral) and distance to default:', String.raw`d_2 = ${F(x.d2, 4)}, \qquad \text{PD} = N(-${F(x.d2, 4)}) = ${Pc(pd, 2)}`],
        ['<b>The value of the debt and the expected loss</b>:', String.raw`B_0 = V_0 - E_0 = ${F(Bv, 3)}, \quad De^{-rT} = ${F(pv, 3)}, \quad \frac{${F(pv, 3)} - ${F(Bv, 3)}}{${F(pv, 3)}} = ${Pc(el, 2)}`],
        ['<b>Loss rate and recovery</b> (expected loss / PD):', String.raw`\text{LGD} \approx \frac{${Pc(el, 2)}}{${Pc(pd, 2)}} = ${Pc(el / pd, 1)}, \qquad R \approx ${Pc(1 - el / pd, 1)}`],
        [`The asset volatility (${p1(x.s)}) is much smaller than the equity volatility (${p0(sE)}): leverage magnifies the fluctuation of the assets. Hull's result: V₀ = 12.40, σ_V = 21.23%, PD = 12.7%, the debt is 9.40, the expected loss about 1.2%.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. DD és EDF ----------
  function vizDD(root) {
    const f = frame(root, 'Distance to default and EDF (KMV logic)', 'Left: the distribution of the asset value expected in one year, and the default point; the distance between the expected value and the default point in standard deviations is the DD. Right: the theoretical EDF = N(−DD) on a logarithmic scale.');
    const v0 = slider(f.ctr, { label: 'Asset value V₀', min: 50, max: 300, step: 1, value: 100, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Asset volatility σ_V', min: 0.03, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const st = slider(f.ctr, { label: 'Short-term debt', min: 0, max: 150, step: 1, value: 50, format: n0 }, upd);
    const lt = slider(f.ctr, { label: 'Long-term debt', min: 0, max: 150, step: 1, value: 40, format: n0 }, upd);
    const mu = slider(f.ctr, { label: 'Expected asset return μ', min: 0, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const V0 = v0.value, s = sv.value, DP = Math.max(st.value + 0.5 * lt.value, 0.01), m = mu.value;
      const ddK = (V0 - DP) / (s * V0), ddM = (Math.log(V0 / DP) + (m - s * s / 2)) / s, eK = N(-ddK), eM = N(-ddM), EV = V0 * Math.exp(m);
      const xm = Math.max(V0 * (1 + 4 * s), DP * 1.3), xs = []; for (let i = 1; i <= 300; i++) xs.push(xm * i / 300);
      const dens = xs.map(x => [x, lnDens(x, V0, m, s, 1)]), ym = Math.max(...dens.map(p => p[1])) * 1.15;
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, xm], label: 'Asset value in 1 year', format: n0 }, y: { domain: [0, ym], label: 'Density', format: v => n3(v) },
        legend: [{ label: 'Distribution', color: C3 }, { label: 'Default point DP', color: C2 }, { label: 'Expected value', color: C1 }],
        series: [{ type: 'area', data: dens.filter(p => p[0] <= DP), color: C2, opacity: 0.35, base: 0 }, { type: 'line', data: dens, color: C3, width: 2.4, name: 'Density' },
          { type: 'vline', value: DP, color: C2, dash: '6 4' }, { type: 'vline', value: EV, color: C1, dash: '6 4' }, { type: 'segment', from: [DP, ym * 0.9], to: [EV, ym * 0.9], color: C4, width: 2.5 }],
        labels: [{ x: (DP + EV) / 2, y: ym * 0.9, text: `DD ≈ ${n2(ddM)} standard deviations`, dy: -10 }],
        tooltip: (p) => `V = ${n1(p[0])}<br>density ${n3(p[1])}`,
      });
      const dg = []; for (let i = 0; i <= 120; i++) { const d = i / 20; dg.push([d, Math.log10(Math.max(N(-d), 1e-9) * 100)]); }
      const lg = v => Math.log10(Math.max(v, 1e-9) * 100);
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, 6], label: 'Distance to default (DD)', format: n0 }, y: { domain: [-6, 2.1], label: 'EDF (%, log scale)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? (v >= 0 ? n0(Math.pow(10, v)) : String(Math.pow(10, v).toFixed(-v)).replace('.', '.')) : '') },
        legend: [{ label: 'N(−DD)', color: C1 }, { label: 'KMV DD', color: C4, point: true }, { label: 'Merton DD', color: C3, point: true }],
        series: [{ type: 'line', data: dg, color: C1, width: 2.4, name: 'N(−DD)' }, { type: 'points', data: ddK >= 0 && ddK <= 6 ? [[ddK, lg(eK)]] : [], color: C4, r: 6, name: 'KMV' },
          { type: 'points', data: ddM >= 0 && ddM <= 6 ? [[ddM, lg(eM)]] : [], color: C3, r: 6, name: 'Merton' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>DD = ${n2(p[0])}<br>EDF = ${n3(Math.pow(10, p[1]))}%`,
      });
      f.out.innerHTML = `<span>DP = <b>${n1(DP)}</b></span><span>DD (KMV) = <b>${n2(ddK)}</b></span><span>EDF = N(−DD) = <b>${p3(eK)}</b></span><span>DD (Merton, μ) = ${n2(ddM)}, N(−DD) = ${p3(eM)}</span>`;
      explain(f.calc, null, [
        ['<b>Default point</b> (short-term debt plus half of long-term debt):', String.raw`\text{DP} = ${F(st.value, 0)} + 0.5\cdot ${F(lt.value, 0)} = ${F(DP, 1)}`],
        ['<b>KMV distance to default</b>: the difference between the asset value and the default point, in the one-year standard deviation of the asset value:', String.raw`\text{DD} = \frac{${F(V0, 0)} - ${F(DP, 1)}}{${F(s, 2)}\cdot ${F(V0, 0)}} = \frac{${F(V0 - DP, 1)}}{${F(s * V0, 1)}} = ${F(ddK, 3)}`],
        ['<b>Theoretical EDF</b> (with the normal distribution):', String.raw`\text{EDF} = N(-${par(F(ddK, 3))}) = ${Pc(eK, 3)}`],
        ['<b>Merton (logarithmic) DD</b> with the expected asset return, for one year:', String.raw`\text{DD} = \frac{\ln(${F(V0, 0)}/${F(DP, 1)}) + (${F(m, 3)} - ${F(s * s / 2, 4)})}{${F(s, 2)}} = ${F(ddM, 3)}, \qquad N(-\text{DD}) = ${Pc(eM, 3)}`],
        ['In practice KMV does not calculate from the normal distribution: it looks in its default database at how many companies with a similar DD actually defaulted within one year. Experience shows that at large DD this is much more than \\(N(-\\text{DD})\\), because the distribution of true asset returns has a fatter tail.', null],
      ]);
    }
    const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);
    upd();
  }

  // ---------- 5. Szimuláció ----------
  function vizSim(root) {
    const f = frame(root, 'Asset value paths in the real world', 'Based on 40 drawn paths and 4000 simulated values at maturity. Red: below D at maturity (Merton default); dashed path: it crossed D before maturity but is above it at maturity (this would be a default according to Black–Cox).');
    let seed = 7;
    const v0 = slider(f.ctr, { label: 'Asset value V₀', min: 50, max: 200, step: 1, value: 100, format: n0 }, upd);
    const dd = slider(f.ctr, { label: 'Debt D', min: 10, max: 150, step: 1, value: 75, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Asset volatility σ_V', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const mu = slider(f.ctr, { label: 'Expected asset return μ', min: -0.1, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    const tt = slider(f.ctr, { label: 'Maturity T (years)', min: 0.5, max: 5, step: 0.5, value: 2, format: n1 }, upd);
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'New simulation'; btn.addEventListener('click', () => { seed += 101; upd(); });
    const box = document.createElement('div'); box.className = 'controls'; box.appendChild(btn); f.ctr.after(box);
    function upd() {
      const V0 = v0.value, D = dd.value, s = sv.value, m = mu.value, T = tt.value, steps = 60, dt = T / steps, g = rng(seed);
      const paths = [], fates = []; let defM = 0, defB = 0; const NS = 4000;
      for (let k = 0; k < NS; k++) {
        let v = V0, hit = false; const pts = k < 40 ? [[0, V0]] : null;
        for (let j = 1; j <= steps; j++) { v *= Math.exp((m - s * s / 2) * dt + s * Math.sqrt(dt) * normal(g)); if (v < D) hit = true; if (pts) pts.push([j * dt, v]); }
        if (v < D) defM++; if (hit) defB++;
        if (pts) { paths.push(pts); fates.push(v < D ? 2 : hit ? 1 : 0); }
      }
      const dd0 = (Math.log(V0 / D) + (m - s * s / 2) * T) / (s * Math.sqrt(T)), pT = N(-dd0);
      const ymax = Math.max(...paths.flat().map(p => p[1]), D) * 1.05, ymin = Math.min(...paths.flat().map(p => p[1]), D) * 0.95;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [0, T], label: 'Time (years)', format: v => n2(v) }, y: { domain: [Math.max(0, ymin), ymax], label: 'Asset value', format: n0 },
        legend: [{ label: 'Survives', color: C1 }, { label: 'Default at maturity', color: C2 }, { label: 'Default only in the threshold model', color: C4 }, { label: 'Debt D', color: MUTED }],
        series: paths.map((p, i) => ({ type: 'line', data: p, color: fates[i] === 2 ? C2 : fates[i] === 1 ? C4 : 'color-mix(in srgb, var(--series-1) 55%, transparent)', width: fates[i] ? 1.6 : 1.1, dash: fates[i] === 1 ? '4 3' : '', hover: false }))
          .concat([{ type: 'hline', value: D, color: MUTED, dash: '6 4', width: 1.6 }]),
      });
      f.out.innerHTML = `<span>Simulated default rate (Merton): <b>${p2(defM / NS)}</b></span><span>Theoretical N(−DD): <b>${p2(pT)}</b></span><span>Threshold model (Black–Cox): <b>${p2(defB / NS)}</b></span>`;
      explain(f.calc, null, [
        ['<b>One step</b> of the simulation (\\(\\Delta t = T/60\\)), with \\(Z\\) standard normal:', String.raw`V_{t + \Delta t} = V_t\exp\Big((${F(m, 3)} - \tfrac{1}{2}\cdot ${F(s, 2)}^2)\,${F(dt, 4)} + ${F(s, 2)}\sqrt{${F(dt, 4)}}\,Z\Big)`],
        ['<b>Theoretical probability of default</b> at maturity:', String.raw`\text{DD} = \frac{\ln(${F(V0, 0)}/${F(D, 0)}) + (${F(m, 3)} - ${F(s * s / 2, 4)})\cdot ${F(T, 1)}}{${F(s, 2)}\sqrt{${F(T, 1)}}} = ${F(dd0, 3)}, \qquad N(-\text{DD}) = ${Pc(pT, 2)}`],
        [`<b>Simulated proportion</b>: of 4000 paths, ${defM} ended below D at maturity: ${p2(defM / NS)}. The random error of the simulation is about \\(\\sqrt{p(1 - p)/4000} = ${F(Math.sqrt(pT * (1 - pT) / NS) * 100, 2)}\\%\\).`, null],
        [`<b>Threshold model</b>: if default already occurs when the path falls below D at any time before maturity, the default rate is ${p2(defB / NS)}, larger than the Merton one of ${p2(defM / NS)}. At real companies, because of the covenants of loan agreements and instalments falling due, default can also occur before maturity, so the plain Merton model can underestimate.`, null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t10'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        V0: ['Asset value (V₀, V_t)', 'The market value of the company\'s assets today (at time t); it cannot be observed directly.'], VT: ['Asset value at maturity (V_T)', 'The value of the assets when the debt matures; lognormally distributed.'],
        E0: ['Equity (E₀)', 'Today\'s market value of equity (capitalisation); in the model a call option on the assets.'], ET: ['Equity at maturity (E_T)', 'max(V_T − D, 0).'],
        D: ['Face value of debt (D)', 'The amount of the debt to be repaid at maturity (strike).'], B: ['Value of debt (B)', 'The market value of the risky debt: risk-free bond minus put.'],
        sV: ['Asset volatility (σ_V)', 'The annualised standard deviation of the return on the asset value.'], sE: ['Equity volatility (σ_E)', 'The annualised standard deviation of the return on equity; larger than σ_V because of leverage.'],
        mu: ['Expected asset return (μ)', 'The expected growth rate of the asset value in the real world; r in a risk-neutral world.'], r: ['Risk-free rate (r)', 'Continuously compounded risk-free interest rate.'],
        T: ['Maturity (T)', 'The maturity of the debt in years.'], d1: ['d₁', '[ln(V₀/D) + (r + σ_V²/2)T] / (σ_V√T); N(d₁) is the delta of the call.'], d2: ['d₂', 'd₁ − σ_V√T; N(d₂) is the risk-neutral probability of exercise (repayment).'],
        N: ['N(·)', 'The standard normal distribution function.'], DD: ['Distance to default (DD)', 'How many standard deviations the asset value is from the default point.'], EDF: ['EDF', 'Expected default frequency: the one-year PD estimate of KMV.'],
        DP: ['Default point (DP)', 'Short-term debt + 0.5 · long-term debt (KMV).'], W: ['Wiener process (W)', 'The random driving force of Brownian motion; dW is normal with expected value 0.'],
        Z: ['Z', 'A standard normal random number.'], s: ['Credit spread (s)', 'The yield of the risky bond minus the risk-free yield.'], PD: ['PD', 'Probability of default.'], LGD: ['LGD', 'Loss given default: 1 − recovery.'],
        R: ['Recovery (R)', 'The proportion that the creditors receive at default.'],
      },
      symbols: [
        [String.raw`V_0|V_t|V_\{t \+ \\Delta t\}`, 'V0'], [String.raw`V_T`, 'VT'], [String.raw`V\^\{\(0\)\}`, 'V0'], [String.raw`E_0`, 'E0'], [String.raw`E_T`, 'ET'], [String.raw`B_0|B_T`, 'B'],
        [String.raw`\\sigma_V(?:\^\{\(0\)\})?`, 'sV'], [String.raw`\\sigma_E`, 'sE'], [String.raw`\\mu`, 'mu'], [String.raw`(?<![A-Za-z\\{_])r(?![A-Za-z_])`, 'r'], [String.raw`(?<![A-Za-z\\{_])T(?![A-Za-z_])`, 'T'],
        [String.raw`d_1`, 'd1'], [String.raw`d_2`, 'd2'], [String.raw`(?<![A-Za-z\\{_])N(?=\(|\\Big|\\!)`, 'N'], [String.raw`\\text\{DD\}`, 'DD'], [String.raw`\\text\{EDF\}`, 'EDF'], [String.raw`\\text\{DP\}`, 'DP'],
        [String.raw`(?<![A-Za-z\\{_])D(?![A-Za-z_])`, 'D'], [String.raw`dW_t`, 'W'], [String.raw`(?<![A-Za-z\\{_])Z(?![A-Za-z_])`, 'Z'], [String.raw`(?<![A-Za-z\\{_])s(?![A-Za-z_(])`, 's'],
        [String.raw`\\text\{PD\}`, 'PD'], [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'],
      ],
      terms: [
        ['structural', 'Structural model', 'It models the cause of default: the asset value falls below the debt.'], ['Merton', 'Merton model', 'Equity is a call option on the assets of the company, the strike is the debt (1974).'],
        ['KMV', 'KMV model', 'The practical version of the Merton model: default point, DD, EDF calibrated from a database (Kealhofer, McQuown, Vasicek).'],
        ['default point', 'Default point (DP)', 'Short-term debt + half of long-term debt.'], ['distance to default', 'Distance to default (DD)', 'How many standard deviations the asset value is from the default point.'],
        ['EDF', 'EDF', 'Expected default frequency: company-specific one-year PD.'], ['limited liability', 'Limited liability', 'A shareholder can lose at most the amount invested.'],
        ['Itô\'s lemma', 'Itô\'s lemma', 'The chain rule of stochastic calculus: it gives the change of a function of a process.'], ['leverage', 'Leverage', 'The share of debt in financing.'],
        ['geometric Brownian motion', 'Geometric Brownian motion', 'A continuous random process with lognormal levels.'], ['risk-neutral', 'Risk-neutral probability', 'The probability used in pricing, under which the expected return on every asset is r.'],
        ['asset value', 'Asset value', 'The market value of the company\'s assets.'], ['covenant', 'Covenant', 'A condition in a loan agreement (for example a leverage limit) whose breach can trigger termination or default.'],
        ['Black–Cox', 'Black–Cox model', 'First passage model: default occurs when the asset value first crosses a threshold.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizPay(c.querySelector('#viz-pay')); vizSpread(c.querySelector('#viz-spread')); vizSolve(c.querySelector('#viz-solve')); vizDD(c.querySelector('#viz-dd')); vizSim(c.querySelector('#viz-sim'));
      wireJumps(c);
    },
  };
})();
