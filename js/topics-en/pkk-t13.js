/* English version of js/topics/pkk-t13.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normInv, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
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
  function poisson(g, lam) { if (lam > 30) return Math.max(0, Math.round(lam + Math.sqrt(lam) * normal(g))); const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= g(); } while (p > L); return k - 1; }

  // Bázel II üzletágak és béták (sztenderd módszer), példabank bruttó jövedelme (millió euró, 3 év)
  const BL = [
    ['Corporate finance', 0.18, [40, 45, 50]], ['Trading and sales', 0.18, [120, -60, 90]], ['Retail banking', 0.12, [300, 320, 340]],
    ['Commercial banking', 0.15, [250, 260, 270]], ['Payment and settlement', 0.18, [60, 65, 70]], ['Agency services', 0.15, [20, 22, 24]],
    ['Asset management', 0.12, [30, 32, 35]], ['Retail brokerage', 0.12, [15, 14, 16]]];

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    lda: { w: 900, h: 330, aria: 'The loss distribution approach of the AMA',
      nodes: { B: party(115, 45, 'Business environment, controls', 'KRI-k, BEICF', 'mkt', 210), I: party(115, 125, 'Internal data', 'min. 5 years (3 initially)', 'mkt', 190), S: party(115, 205, 'Scenarios', 'expert estimate', 'mkt', 190), X: party(115, 285, 'External data', 'consortium, scaled', 'mkt', 190),
        Fq: party(430, 85, 'Frequency', 'Poisson(λ) per cell', 'bank', 200), Sv: party(430, 205, 'Severity', 'lognormal, fat tail', 'bank', 200),
        M: party(700, 145, 'Monte Carlo', 'total annual loss', 'me', 170), K: party(700, 270, 'Capital', '99.9% − EL, −insurance', 'ccp', 190) },
      edges: [{ from: 'I', to: 'Fq', color: 'c1' }, { from: 'I', to: 'Sv', color: 'c1' }, { from: 'X', to: 'Sv', color: 'c1' }, { from: 'S', to: 'Sv', color: 'c1' }, { from: 'S', to: 'Fq', color: 'c1' }, { from: 'B', to: 'Fq', color: 'c4', dash: '5 4' },
        { from: 'Fq', to: 'M', color: 'c3' }, { from: 'Sv', to: 'M', color: 'c3' }, { from: 'M', to: 'K', color: 'c2' }],
      caption: 'The most widespread form of the advanced measurement approach (AMA), the loss distribution approach (LDA). From the four compulsory data sources (internal and external loss data, scenario analysis, business environment and internal controls) banks estimate the frequency and severity of losses for each business line × event type cell, generate the distribution of the total annual loss with Monte Carlo simulation, and take its 99.9% percentile.' },
    ins: { w: 900, h: 240, aria: 'Insuring operational risk',
      nodes: { Bk: party(200, 120, 'Bank', 'insured', 'bank', 180), In: party(700, 120, 'Insurer', 'bearer of the risk', 'mkt', 180) },
      edges: [{ from: 'Bk', to: 'In', label: 'premium (annual)', color: 'c2', lane: -1 }, { from: 'In', to: 'Bk', label: 'compensation: c · (L − deductible), at most the limit', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 225, text: 'moral hazard → deductible, coinsurance, limit; adverse selection → individual premium, inspection' }],
      caption: 'Many operational risks can be insured (fire, robbery, fraud, even a rogue trader). The insurer struggles with two problems: moral hazard (the insured bank takes less care) and adverse selection (banks with worse controls are more likely to buy insurance). This is why there are a deductible, coinsurance and an upper limit, and why the insurer inspects the controls of the bank.' },
    lod: { w: 900, h: 280, aria: 'The three lines of defence',
      nodes: { Bd: party(450, 40, 'Board, management', 'risk appetite, approval', 'ccp', 250), L1: party(130, 170, '1st line: business lines', 'risk owners, controls', 'bank', 220),
        L2: party(450, 170, '2nd line: risk management', 'KRI, RCSA, capital, compliance', 'me', 240), L3: party(770, 170, '3rd line: internal audit', 'independent review', 'mkt', 220), Ex: party(450, 255, 'External auditor, supervisor', '', 'mkt', 280) },
      edges: [{ from: 'L1', to: 'Bd', color: 'c1' }, { from: 'L2', to: 'Bd', color: 'c3' }, { from: 'L3', to: 'Bd', color: 'c4' }, { from: 'L2', to: 'L1', label: 'methodology', color: 'c3', side: 1 }, { from: 'L3', to: 'L2', label: 'audit', color: 'c4', side: 1 }, { from: 'Ex', to: 'L2', color: 'muted', dash: '4 4' }],
      caption: 'The organisational framework of managing operational risk is the “three lines of defence” (the 2021 principles of the Basel Committee are built on it too). The business lines are responsible for their own risks and controls; the independent risk management function provides the methodology (data collection, self-assessment, KRIs, capital calculation) and oversees the first line; internal audit examines both. This structure was also a condition of AMA approval.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 13</p>
  <h1>Operational risk: the Basel II capital methods, AMA and the new standardised approach</h1>
  <p class="hero-lead">Fraud, a system failure, a bad process or a fire also costs money, and many of the largest losses of banks were of this kind. Operational risk is hard to measure, because it consists of rare but enormous events. This topic presents the definition and the categories, the three capital methods of Basel II (basic indicator, standardised, advanced), the loss distribution model of the AMA with its conditions, and the change in regulation up to the new standardised approach.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{K_{\text{BIA}}} = \alpha\cdot\overline{\text{GI}}, \qquad K_{\text{TSA}} = \frac{1}{3}\sum_{\text{year}}\max\Big(\sum_{j} \beta_j\,\text{GI}_j,\ 0\Big), \qquad \htmlClass{c-prem}{K_{\text{AMA}}} = \text{VaR}_{99.9\%}(L) - \text{EL}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>simple: 15% of gross income</span><span><i class="c-prem-bg"></i>advanced: the 99.9% percentile of the annual loss</span></div>
  </div>
  <ol class="story">
    <li><a href="#t13-def"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><rect x="10" y="10" width="14" height="14"/><rect x="28" y="10" width="14" height="14"/><rect x="46" y="28" width="14" height="14"/><rect x="64" y="46" width="14" height="14"/></g><rect x="28" y="28" width="14" height="14" fill="var(--hero-accent)"/></svg><b>1. Definition</b><span>7 event types</span></a></li>
    <li><a href="#t13-bazel"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="16" y="34" width="18" height="22"/><rect x="50" y="24" width="18" height="32"/><rect x="84" y="14" width="18" height="42"/></g></svg><b>2. Basel II</b><span>BIA, TSA, AMA</span></a></li>
    <li><a href="#t13-lda"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 18 14, 30 10, 44 34 C 58 54, 86 54, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M96 10 V56" stroke="currentColor" stroke-dasharray="3 3"/></svg><b>3. AMA</b><span>frequency × severity</span></a></li>
    <li><a href="#t13-uj"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L40 44 L80 30 L110 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="40" cy="44" r="3" fill="currentColor"/><circle cx="80" cy="30" r="3" fill="currentColor"/></svg><b>4. New approach</b><span>BI, BIC, ILM</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t13-hatter">Theory</a><a href="#t13-def">Definition, categories</a><a href="#t13-bazel">Basel II methods</a><a href="#t13-feltetel">Conditions of the AMA</a><a href="#t13-lda">Loss distribution</a> <a href="#t13-adat">Data, scenarios</a><a href="#t13-biztositas">Insurance</a><a href="#t13-uj">Regulatory changes</a><a href="#t13-kezeles">Prevention</a><a href="#t13-folyamat">Process</a><a href="#t13-hibak">Mistakes</a><a href="#t13-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t13-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Operational risk</b><i>processes, people, systems, external events</i><p>The definition of the Basel Committee (2001): the risk of loss resulting from inadequate or failed internal processes, people and systems, or from external events. It includes legal risk but does not include reputational risk or the risk of strategic decisions.</p></div>
  <div><b>Gross income</b><i>GI</i><p>The size measure of the simple Basel II methods: net interest income plus non-interest income (fees, commissions, trading result). It is a rough measure of the size and activity of the bank; according to Hull, years with negative income are left out.</p></div>
  <div><b>Business line and event type</b><i>the 8 × 7 matrix</i><p>The regulation distinguishes 8 business lines (for example retail banking, trading and sales) and 7 event types (for example internal fraud, system failure). Together they give a matrix of 56 cells; the loss data and the models are handled cell by cell.</p></div>
  <div><b>Frequency and severity</b><i>loss frequency, loss severity</i><p>The frequency distribution is that of the number of loss events in a year, the severity distribution that of the loss of one event, given that it has occurred. The two together give the distribution of the total annual loss.</p></div>
  <div><b>Poisson and lognormal distribution</b><i>number and size of losses</i><p>The Poisson distribution describes the number of independent events at random times: its expected value and its variance are both $\lambda$. The logarithm of a lognormally distributed variable is normal; it is skewed to the right and takes only positive values, so it is a good first approximation for the size of a loss.</p></div>
  <div><b>Expected and unexpected loss</b><i>EL and UL</i><p>The expected loss (EL) is the mean of the loss distribution; business costs and provisions cover it. The unexpected loss is the difference between the high percentile and the EL; this is what capital is needed for.</p></div>
  <div><b>Scenario analysis</b><i>expert estimates</i><p>An expert estimate for rare, severe events that have not occurred in the bank's own data (for example a large cyberattack). The committee estimates the frequency (once in how many years) and the severity (average and 99% loss).</p></div>
  <div><b>Key risk indicator</b><i>KRI</i><p>A forward-looking indicator that follows the level of operational risk (for example staff turnover or the number of failed transactions). In the AMA it is part of the data source “business environment and internal control factors” (BEICF).</p></div>
  <div><b>Risk and control self-assessment</b><i>RCSA</i><p>The managers of the business lines themselves identify and assess their operational risks and controls, with the help of questionnaires and scorecards.</p></div>
  <div><b>Moral hazard and adverse selection</b><i>the two problems of insurance</i><p>Moral hazard: because of the insurance the insured takes less care. Adverse selection: the insurer cannot distinguish good risks from bad ones, and at a uniform premium the bad ones are more likely to buy.</p></div>
  <div><b>Power law</b><i>fat tail</i><p>$P(v > x) = Kx^{-\alpha}$ for large $x$: the tail decays only polynomially, not exponentially. According to Hull it fits the large operational losses of banks well; the smaller $\alpha$ is, the fatter the tail (Chapters 8 and 12, extreme value theory).</p></div>
</div>

<h3>A little history</h3>
<p>In 1999 bank supervisors announced that capital has to be held for operational risk too. According to Hull, the chairman and chief executive of a large international bank called this “the dumbest thing” ever seen. The supervisors did not back down, because many of the large bank losses of the previous decade were operational: in 1995 Barings Bank was brought down by the concealed positions of a single trader in Singapore, Nick Leeson. There have been many examples since the announcement too: the rogue trading loss of Société Générale in 2008 (Jérôme Kerviel hid his bets with fictitious deals), a similar case at UBS in 2011, the “London whale” of JPMorgan in 2012, and the 9 billion dollar fine (roughly one year's profit) of BNP Paribas in 2014 for violating sanctions.</p>
<p>Hull's important remark on the SocGen case: the loss was caused by the movement of the market, yet it counts as operational risk, because fraud and a breakdown of controls were behind it. If the bank's policy had allowed the large bets, it would be market risk. If the market had moved in Kerviel's favour, the fraud might never have come to light: operational losses often depend on market movements too. Like insurers, banks face large losses with small probability; the difference is that a large operational loss usually hits only one bank, so the bank cannot raise its prices in the following year, as insurers do after a hurricane.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A risk not taken but unavoidable</strong><p>A bank takes credit and market risk deliberately and can hedge it with many products. Operational risk comes with doing business; the main task is identification, prevention and insurance.</p></div>
  <div class="tile t2"><strong>Frequency × severity</strong><p>The annual loss consists of many small events and a few enormous ones. The capital is determined by the rare, large events, but there are few data on these: this is why external data and scenarios are needed.</p></div>
  <div class="tile t3"><strong>From simple to model and back</strong><p>Basel II ranged from income-based methods to the internal model (AMA); the AMAs differed from each other so much that in 2017 the regulator replaced them with a single new standardised approach.</p></div>
</div>

<details class="derive"><summary>Derivation: the moments of the compound Poisson distribution, lognormal severity and capital</summary>
<p><b>1. The total annual loss.</b> Let $n$ be the number of loss events in a year, with a Poisson distribution of parameter $\lambda$, and let $X_1, X_2, \dots$ be the individual losses, identically distributed and independent of each other and of $n$. The total annual loss is $L = X_1 + \dots + X_n$ (compound Poisson distribution). By the law of total expectation</p>
$$\mathbb{E}[L] = \mathbb{E}\big[\mathbb{E}[L \mid n]\big] = \mathbb{E}[n\,\mathbb{E}X] = \lambda\,\mathbb{E}X$$
<p>and the variance follows from the law of total variance, with the property $\text{Var}(n) = \mathbb{E}n = \lambda$ of the Poisson distribution:</p>
$$\text{Var}(L) = \mathbb{E}[n]\,\text{Var}(X) + \text{Var}(n)\,(\mathbb{E}X)^2 = \lambda\,\mathbb{E}[X^2]$$
<p><b>2. Lognormal severity.</b> If $\ln X \sim \mathcal{N}(\mu, \sigma^2)$, then $\mathbb{E}X = e^{\mu + \sigma^2/2}$ and $\mathbb{E}[X^2] = e^{2\mu + 2\sigma^2}$. With the parameters of Hull's Figure 20.1 ($\lambda = 3$, $\mu = 0$, $\sigma = 0.4$): $\text{EL} = 3e^{0.08} = 3.25$ million dollars, and the standard deviation is $\sqrt{3e^{0.32}} = 2.03$ million.</p>
<p><b>3. Why is the normal approximation not enough?</b> The total loss is skewed to the right, the more so the larger $\sigma$ is (a fatter-tailed severity) and the smaller $\lambda$ is (rare events). The 99.9% percentile is therefore calculated with simulation (or with the Panjer recursion or the fast Fourier transform known from actuarial mathematics), not in the form $\text{EL} + 3.09\,\sigma_L$.</p>
<p><b>4. The capital.</b> In the AMA the capital is the 99.9% percentile of the total annual loss minus the expected loss, if the bank demonstrates that pricing and provisions cover the EL:</p>
$$K = \text{VaR}_{99.9\%}(L) - \text{EL}$$
<p><b>5. Adding up the cells.</b> By default the regulator adds up the percentiles of the 56 cells (this corresponds to perfect correlation). A smaller capital that takes diversification into account can be used only with verified correlation assumptions. Hull's observation: when adding up, the distribution with the fattest tail (the smallest power exponent $\alpha$) dominates the extreme tail, so for the total 99.9% percentile it is sometimes enough to model one or two cells accurately.</p>
</details>

<h3>The assumptions of the measurement, and why they are needed</h3>
<div class="assume">
<p><b>1. Frequency and severity are independent.</b> The two can then be estimated separately (the frequency from internal data, the severity supplemented with external data), and the simulation is simple. In reality, in bad periods there can be more and larger losses at the same time (for example, both frauds and lawsuits multiply in a crisis).</p>
<p><b>2. The events occur according to a Poisson process, independently of each other.</b> A single parameter $\lambda$ is then enough, which is simply the average number of events per year (Hull: 12 events in 10 years, $\lambda = 1.2$). If the variance is larger than the mean (the events cluster), a negative binomial distribution fits better, if it is smaller, a binomial one.</p>
<p><b>3. The individual losses are identically distributed, and the distribution (lognormal or with a power tail) has a known form.</b> Only in this way can extreme percentiles be estimated from few data. If the true tail is fatter than the lognormal, the capital will be underestimated; this is why extreme value theory is used for large losses.</p>
<p><b>4. The operational risk environment changes slowly.</b> This is why data of several years (even 10) can be used, and why the scenarios do not have to be updated as often as market scenarios. A new system, product or acquisition, however, can change the risk suddenly.</p>
<p><b>5. External data can be scaled to the size of the bank.</b> This makes it possible to add losses at other banks to the bank's own data. The scaling is not linear (Shih et al.: the loss grows with the power 0.23 of revenue), and public data are biased, because only large losses get into the newspapers.</p>
<p><b>6. In the simple methods gross income is proportional to operational risk.</b> This makes it possible to calculate without a model, with a single multiplier. The weak point: a bank with worse controls but the same income holds the same capital, and a fall in income (for example in a crisis) reduces the capital although the risk has not fallen.</p>
</div>
</section>

<section class="sec" id="t13-def">
<h2><span class="num">1</span>The definition and categories of operational risk</h2>
<p>Hull thinks through several possible definitions. “Everything that is not market or credit risk”: too broad, because it would include the risks of entering new markets, of product development and of the economic environment. “The risk arising from operations (transaction processing, payments)”: too narrow, because the rogue trader would be left out. “Every internal risk” (what the company itself controls: whom it hires, what systems it builds, what controls it has): this already includes fraud. Regulators go even further and also include external events (natural disasters, political and regulatory risk, security incidents): this is the Basel definition.</p>
<table class="t"><tr><th>Event type</th><th>Examples (Hull)</th></tr>
<tr><td>1. Internal fraud</td><td>intentional misreporting of positions, employee theft, insider trading on one's own account, rogue trading</td></tr>
<tr><td>2. External fraud</td><td>robbery, forgery, cheque fraud, damage from computer hacking</td></tr>
<tr><td>3. Employment practices and workplace safety</td><td>workers' compensation claims, violation of health and safety rules, discrimination lawsuits, a customer slipping and falling in a branch</td></tr>
<tr><td>4. Clients, products and business practices</td><td>breach of fiduciary duty, misuse of confidential customer data, money laundering, sale of unauthorised products</td></tr>
<tr><td>5. Damage to physical assets</td><td>terrorism, vandalism, earthquake, fire, flood</td></tr>
<tr><td>6. Business disruption and system failures</td><td>hardware and software failure, telecommunication problems, power cuts</td></tr>
<tr><td>7. Execution, delivery and process management</td><td>data entry errors, collateral management failures, incomplete legal documentation, vendor disputes</td></tr></table>
<p>Operational risk is often intertwined with credit and market risk: an incomplete loan agreement causes a loss only if the debtor defaults; a trader who exceeds a limit and conceals the positions causes one only if the market moves the wrong way. <b>Cyber risk</b> is becoming ever more important: according to Hull the attacks are more and more sophisticated, banks use more and more internet channels, and, in the words of the bank robber Willie Sutton, banks are attacked because “that's where the money is”. In 2012 the head of the American OCC called operational risk even more important than credit risk.</p>
</section>

<section class="sec" id="t13-bazel">
<h2><span class="num">2</span>Calculating the capital requirement in Basel II</h2>
<p>Basel II (in the EU the pre-2025 text of the CRR) allowed three increasingly sophisticated methods. A bank could choose the one that suited its level of development; stepping up from a simpler to a more advanced method required conditions to be met, and stepping back was possible only with the permission of the supervisor.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Basic indicator approach (BIA)</span>$$K_{\text{BIA}} = \alpha\cdot\frac{1}{n}\sum_{t=1}^{3}\max(\text{GI}_t, 0), \quad \alpha = 15\%$$<p>The average of the positive gross incomes of the last three years multiplied by 15%; $n$ is the number of years with positive income. There is no entry condition.</p></div>
  <div class="fcard"><span class="flabel">Standardised approach (TSA)</span>$$K_{\text{TSA}} = \frac{1}{3}\sum_{t=1}^{3}\max\Big(\sum_{j=1}^{8}\beta_j\,\text{GI}_{j,t},\ 0\Big)$$<p>A different multiplier for each business line (12%, 15% or 18%). Within a year, the negative income of one business line can reduce the capital of the others, but the total of a year cannot be negative.</p></div>
  <div class="fcard"><span class="flabel">Advanced measurement approach (AMA)</span>$$K_{\text{AMA}} = \text{VaR}_{99.9\%,\ 1\text{ years}} - \text{EL}$$<p>An internal model, at a level of safety similar to that of credit risk IRB. The risk-reducing effect of insurance can be recognised up to at most 20% of the capital. Supervisory approval is needed.</p></div>
</div>
<table class="t"><tr><th>Business line</th><th>$\beta$</th><th>Business line</th><th>$\beta$</th></tr>
<tr><td>Corporate finance</td><td>18%</td><td>Payment and settlement</td><td>18%</td></tr>
<tr><td>Trading and sales</td><td>18%</td><td>Agency services</td><td>15%</td></tr>
<tr><td>Retail banking</td><td>12%</td><td>Asset management</td><td>12%</td></tr>
<tr><td>Commercial banking</td><td>15%</td><td>Retail brokerage</td><td>12%</td></tr></table>
<p>There was also an <b>alternative standardised approach</b> (ASA): in retail and commercial banking, 3.5% of the loan portfolio is multiplied by beta instead of gross income, because in these lines a high interest margin (for example in emerging markets) would distort the measurement. The example bank below is mainly retail, so the standardised approach gives less capital than the basic indicator approach; if the trading business line grows, the difference disappears.</p>
<div class="viz" id="viz-cap"></div>
</section>

<section class="sec" id="t13-feltetel">
<h2><span class="num">3</span>The conditions for applying the more advanced methods</h2>
<p>For the <b>standardised approach</b> the bank has to demonstrate that (1) the board and senior management are actively involved in overseeing operational risk management, (2) it has a reliable risk management system that works in practice, (3) it devotes sufficient resources to it in every business line and in the control functions, and (4) it assigns its gross income to the 8 business lines according to documented rules.</p>
<p>The <b>AMA</b> needs supervisory approval, and both qualitative and quantitative conditions have to be met.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Qualitative conditions</span>$$\text{organisation} + \text{integration} + \text{control}$$<p>An independent operational risk management function; measurement is built into daily risk management (capital is allocated to the business lines as an incentive); regular reports to the management and the board; a documented system; internal audit and the external auditor review it regularly, and the model is validated.</p></div>
  <div class="fcard"><span class="flabel">Quantitative conditions</span>$$99.9\%,\ 1\text{ years},\ \text{in line with the definition}$$<p>The model has to capture rare, severe events as well; the expected loss can be left out only if pricing and provisions cover it; the correlation between the cells has to be verified, otherwise the capital of the cells is added up.</p></div>
  <div class="fcard"><span class="flabel">The four compulsory data sources</span>$$\text{internal} + \text{external} + \text{scenario} + \text{BEICF}$$<p>Internal loss data for at least 5 years (3 years are enough at the first application), external data for the rare, large losses, expert scenarios, and business environment and internal control factors (KRIs, self-assessment), which signal changes in risk in advance.</p></div>
</div>
<div class="deal" data-deal="lod"></div>
</section>

<section class="sec" id="t13-lda">
<h2><span class="num">4</span>The loss distribution model of the AMA</h2>
<p>The AMA is not a specific model but a framework: the bank uses its own model if it meets the conditions. The most widespread is the <b>loss distribution approach</b> (LDA), which Hull also presents. For every business line × event type cell: (1) we sample from the frequency distribution how many events there are in a year ($n$); (2) we sample $n$ times from the severity distribution ($L_1, \dots, L_n$); (3) we add them up. After many repetitions we obtain the distribution of the total annual loss and determine its 99.9% percentile. The setting of Hull's Figure 20.1: on average 3 events a year, and the logarithm of the loss (in million dollars) is normal with mean 0 and standard deviation 0.4.</p>
<div class="deal" data-deal="lda"></div>
<div class="viz" id="viz-lda"></div>
</section>

<section class="sec" id="t13-adat">
<h2><span class="num">5</span>Internal and external data, scenario analysis, power law</h2>
<p><b>Internal data.</b> According to Hull, for a long time banks did not collect their operational losses systematically (they documented their credit losses much better), and there is no public data source similar to the rating agencies either. Internal data have to be adjusted for inflation.</p>
<p><b>External data</b> come from two sources: data consortia (banks share their losses anonymously, as insurers have long done) and data providers (based on public sources, for example newspaper articles). External data also draw attention to types of loss that have not yet occurred at the bank. Consortium data have to be scaled to the size of the bank; according to Shih et al. (2000), not proportionally:</p>
$$\text{estimated loss}_A = \text{observed loss}_B\cdot\Big(\frac{\text{income}_A}{\text{income}_B}\Big)^{0.23}$$
<p>Hull's example: we scale the loss of 8 million at a bank with revenue of 10 billion dollars to a bank with 5 billion as $8\cdot 0.5^{0.23} = 6.82$ million (and not 4). The data of data providers are biased, because a larger loss is more likely to become public; according to Hull these are worth using to estimate <b>relative</b> severity. If the severity of the bank's internal fraud in corporate finance has a mean of 50 million and a standard deviation of 30 million, and according to external data the mean of external fraud is twice this and its standard deviation 1.5 times this, then for the severity of its own external fraud the bank can assume a mean of $2\cdot 50 = 100$ million and a standard deviation of $1.5\cdot 30 = 45$ million.</p>
<p><b>Scenario analysis.</b> A committee of risk managers and senior managers estimates for each scenario the frequency (Hull's categories: once in a thousand, a hundred, fifty, ten or five years, that is, $\lambda$ = 0.001; 0.01; 0.02; 0.1; 0.2) and the severity: an average loss and a large loss that is not exceeded with 99% certainty. A lognormal distribution can be fitted to this. The advantage of the expert scenario is that it includes losses that the bank has not yet experienced, and it encourages the management to active, creative thinking: often it already turns out during the discussion how the probability or the impact could be reduced.</p>
<div class="viz" id="viz-scen"></div>
<p><b>Power law.</b> According to De Fontnouvelle et al. (2003), the power law $P(v > x) = Kx^{-\alpha}$ fits the large operational losses of banks well. The parameters are estimated (from internal and external data and scenarios) with the maximum likelihood method, and the 99.9% percentile then follows easily.</p>
</section>

<section class="sec" id="t13-biztositas">
<h2><span class="num">6</span>Insurance: moral hazard and adverse selection</h2>
<div class="deal" data-deal="ins"></div>
<p>The insurer handles <b>moral hazard</b> with a deductible (the bank bears the first part of the loss), coinsurance (the insurer pays only a proportion of the part above the deductible) and an upper limit. Hull's example is rogue trader insurance: an unscrupulous bank could take out insurance and then handle its trading limits loosely; if the trader wins, the bank does well, if the trader loses, the insurer pays. Such insurers therefore specify exactly how limits are to be managed, forbid that the trading floor should know about the insurance, and reserve the right to investigate. The insurer handles <b>adverse selection</b> as a car insurer does: before the contract it finds out as much as possible about the bank's controls and losses, asks for different premiums, and modifies the premium on the basis of experience.</p>
<div class="viz" id="viz-ins"></div>
</section>

<section class="sec" id="t13-uj">
<h2><span class="num">7</span>Regulatory changes: the new standardised approach</h2>
<p>According to Hull, the AMA was replaced because there was very little consistency between the calculations of the banks. The lecture lists the reasons for finalising Basel III (Basel IV): the capital requirements calculated with internal models differ considerably, which undermines the reliability and comparability of capital ratios; the standardised methods are not risk-sensitive enough; and “extreme operational risk events cannot be modelled”. In December 2017 the Basel Committee finalised the new <b>standardised measurement approach</b> (SMA), which replaced the three old methods (in Basel from 2023; in the EU from 1 January 2025 under CRR3).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Business indicator (BI)</span>$$\text{BI} = \text{ILDC} + \text{SC} + \text{FC}$$<p>ILDC: the interest, lease and dividend component, $\min(|\text{interest income} - \text{interest expense}|;\ 2.25\%\cdot\text{interest-earning assets}) + \text{dividends}$. SC: the services component, the larger of fee income and expense plus the larger of other operating income and expense. FC: the financial component, the absolute values of the net results of the trading book and the banking book. All are three-year averages.</p></div>
  <div class="fcard"><span class="flabel">Business indicator component (BIC)</span>$$\text{BIC} = 12\%\cdot\text{BI}_{\le 1} + 15\%\cdot\text{BI}_{1\text{–}30} + 18\%\cdot\text{BI}_{>30}$$<p>Marginal multipliers by band, in billion euros: a larger bank pays a higher rate on its additional BI, because operational risk grows more than proportionally with size.</p></div>
  <div class="fcard"><span class="flabel">Internal loss multiplier (ILM)</span>$$\text{ILM} = \ln\Big(e - 1 + \Big(\frac{\text{LC}}{\text{BIC}}\Big)^{0.8}\Big), \quad \text{LC} = 15\cdot\overline{\text{loss}}_{10\text{ years}}$$<p>If $\text{LC} = \text{BIC}$, then $\text{ILM} = \ln e = 1$ (average bank). Larger past losses give larger capital. Capital: BIC for a small bank (BI &lt; 1 billion euros), otherwise $\text{BIC}\cdot\text{ILM}$; in CRR3 the EU used the national discretion and prescribes $\text{ILM} = 1$, so the capital is the BIC.</p></div>
</div>
<p>The capital of the example bank (first chart) under the new standardised approach can also be seen in the calculator: we calculate the BI from the bank's interest, fee and trading results, and you can set the loss component with the slider. <b>Other changes</b>: in 2021 the Basel Committee renewed the principles for the sound management of operational risk and issued separate principles on operational resilience (critical services should work even during a disruption); in the EU the DORA regulation (2022/2554, applicable from 17 January 2025) prescribes uniform digital operational resilience for ICT risks, for reporting cyber incidents and for overseeing external ICT providers. In the USA the Sarbanes–Oxley Act (2002, after the failure of Enron) made the board responsible for internal controls: the chief executive and the chief financial officer certify the accuracy of the financial statements, and have to return their bonuses if the statements are restated.</p>
</section>

<section class="sec" id="t13-kezeles">
<h2><span class="num">8</span>Preventing operational losses and allocating capital</h2>
<p>According to Hull, prevention is the most important task of an operational risk manager. A few tools:</p>
<div class="tiles">
  <div class="tile t1"><strong>Learning from the mistakes of others</strong><p>After the 700 million rogue trading loss of Allied Irish Bank (2002), risk managers all over the world asked the question: “Can this happen here too?” After the Hammersmith and Fulham case (the council of a London borough entered into 600 speculative interest rate swaps, which the court then declared void because the council had no power to enter into them), every bank began to check the authority of its counterparties.</p></div>
  <div class="tile t2"><strong>Ok-okozati kapcsolatok</strong><p>Does the training of back office staff reduce errors? Does a new computer system reduce system failures? Statistical analysis (for example comparing 12 sites) and cost–benefit analysis.</p></div>
  <div class="tile t3"><strong>RCSA and KRIs</strong><p>Key risk indicators (Hull): staff turnover, the number of failed transactions, the proportion of temporary staff, the ratio of supervisors to staff, the number of open positions, and the proportion of those who have not taken 10 consecutive days of leave in the last 12 months (frauds often come to light during compulsory absence).</p></div>
</div>
<p><b>E-mails and phone calls.</b> In a lawsuit or an official investigation the bank has to hand over all internal communication. Hull's advice: before an e-mail or a recorded call everyone should think about how much it would harm their employer if it became public.</p>
<p><b>Capital allocation.</b> Operational risk capital has to be allocated to the business lines in a way that encourages risk management: if a business line proves that it has reduced the frequency or severity of a risk, it gets less capital, which improves its return on capital (and the manager's bonus). It is not always optimal to reduce every risk: if the cost of the reduction is larger than the benefit of the capital saved, the return on capital deteriorates.</p>
</section>

<section class="sec" id="t13-folyamat">
<h2><span class="num">9</span>The process of operational risk management in a bank</h2>
<ol class="steps">
  <li><span class="who">Business lines, risk management</span><b>Identification.</b> Risk and control self-assessment (RCSA), process maps, compulsory operational risk assessment when new products and systems are approved.</li>
  <li><span class="who">Every organisational unit</span><b>Collecting loss data.</b> Every event above a threshold is recorded (date, amount, business line, event type, recovery, insurance compensation), sorted into the 8 × 7 matrix.</li>
  <li><span class="who">Risk management</span><b>Measurement.</b> Monitoring KRIs with thresholds; scenario committee; capital calculation (formerly BIA/TSA/AMA, today the new standardised approach, in Pillar 2 often with an own model as well).</li>
  <li><span class="who">Business lines, management</span><b>Treatment.</b> Strengthening controls (separation of duties, four-eyes principle, compulsory leave), business continuity and disaster recovery plan, insurance, oversight of outsourcing.</li>
  <li><span class="who">Risk management, board</span><b>Reporting and incentives.</b> Regular reports to the management and the board, capital allocation to the business lines, review of risk appetite and limits.</li>
  <li><span class="who">Internal audit, auditor, supervisor</span><b>Independent review.</b> Regular checks of the framework and the models, validation, supervisory review (SREP).</li>
</ol>
</section>

<section class="sec" id="t13-hibak">
<h2><span class="num">10</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Whatever is not credit or market risk is operational risk.</b><p class="ok">✓ The Basel definition is the loss arising from processes, people, systems and external events; legal risk is included, reputational and strategic risk are not.</p></div>
  <div class="bad"><b>✗ The SocGen loss was market risk, since the movement of the market caused it.</b><p class="ok">✓ Fraud and a failure of controls were behind it, so it is an operational risk loss (Hull).</p></div>
  <div class="bad"><b>✗ In the standardised approach the capital of each business line separately cannot be negative.</b><p class="ok">✓ Within a year the beta-weighted incomes of the business lines are added up, so a negative business line can reduce that of the others; only the total of the year cannot be negative.</p></div>
  <div class="bad"><b>✗ The AMA is a specific formula.</b><p class="ok">✓ It is a framework: the bank's own model (typically LDA) that meets the qualitative and quantitative conditions (99.9%, 1 year, four data sources).</p></div>
  <div class="bad"><b>✗ Insurance can reduce AMA capital by any amount.</b><p class="ok">✓ By at most 20%, and only with suitable conditions (a rated insurer, suitable term and cancellation conditions).</p></div>
  <div class="bad"><b>✗ External loss data can be scaled proportionally to the size of the bank.</b><p class="ok">✓ The scaling is not linear (Shih: an exponent of 0.23), and public data are biased towards large losses.</p></div>
  <div class="bad"><b>✗ The new standardised approach is 15% of gross income.</b><p class="ok">✓ It is the business indicator (BI) with multipliers of 12/15/18% by band (BIC), in Basel adjusted for past losses (ILM); in the EU ILM = 1.</p></div>
</div>
</section>

<section class="sec" id="t13-quiz">
<h2><span class="num">11</span>Practice questions</h2>
<div class="quiz">
<details><summary>The gross income of a bank in the last three years was 100, −20 and 140 million. What is the capital under the basic indicator approach?</summary>
<div class="ans">We leave out the negative year: $0.15\cdot(100 + 140)/2 = 18$ million.</div></details>
<details><summary>In one year the income of trading and sales is −60, that of retail banking 320 million (there is no other business line). What is the TSA capital term for that year?</summary>
<div class="ans">$\max(0.18\cdot(-60) + 0.12\cdot 320,\ 0) = \max(-10.8 + 38.4,\ 0) = 27.6$ million. The negative business line reduces that of the others.</div></details>
<details><summary>Hull: there were 12 loss events in 10 years. What is λ, and what is the probability that there will be no event at all next year?</summary>
<div class="ans">$\lambda = 1.2$ a year; $P(0) = e^{-1.2} = 30.1\%$.</div></details>
<details><summary>λ = 3, and the logarithm of the loss is N(0; 0.4²) in million dollars. What is the expected annual loss?</summary>
<div class="ans">$\text{EL} = \lambda e^{\mu + \sigma^2/2} = 3e^{0.08} = 3.25$ million dollars.</div></details>
<details><summary>A bank with revenue of 10 billion reported a loss of 8 million dollars. How large a loss should a bank with revenue of 5 billion expect (Shih et al.)?</summary>
<div class="ans">$8\cdot(5/10)^{0.23} = 6.82$ million dollars.</div></details>
<details><summary>What are the quantitative conditions of the AMA and the four compulsory data sources?</summary>
<div class="ans">A 99.9% one-year percentile, in line with the definition, capturing tail events, deducting EL only if it is covered, verified correlations; data: internal (min. 5 years, 3 initially), external, scenario analysis, business environment and internal controls (BEICF).</div></details>
<details><summary>In the new standardised approach BIC = 0.5 billion, LC = 1 billion euros. What is the ILM?</summary>
<div class="ans">$\text{ILM} = \ln(e - 1 + 2^{0.8}) = \ln(1.718 + 1.741) = \ln 3.459 = 1.241$. (If the BI is below 1 billion euros, the capital is the BIC; in the EU it is always the BIC.)</div></details>
<details><summary>Why was the AMA replaced?</summary>
<div class="ans">Because there was very little consistency between the models of the banks (very different capital for the same risk), capital ratios were not comparable, and extreme operational events cannot be modelled reliably.</div></details>
<details><summary>What are moral hazard and adverse selection in insuring operational risk, and how does the insurer handle them?</summary>
<div class="ans">Moral hazard: the insured bank takes less care (deductible, coinsurance, limit, prescribed controls). Adverse selection: banks with worse controls are more likely to buy insurance (prior inspection, individual premium modified on the basis of experience).</div></details>
</div>
</section>
`;

  // ---------- 2. Tőke: BIA, TSA, új sztenderd módszer ----------
  function vizCap(root) {
    const f = frame(root, 'Operational risk capital for an example bank: basic indicator, standardised and the new standardised approach', 'Our own example bank (million euros): three years of gross income per business line. The second year of trading makes a loss. For the new approach we calculate the business indicator from the bank\'s interest, fee and trading results.');
    const sT = slider(f.ctr, { label: 'Multiplier of the income of trading and sales', min: 0, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    const sS = slider(f.ctr, { label: 'Size of the bank (multiplier)', min: 0.5, max: 40, step: 0.5, value: 1, format: n1 }, upd);
    const sL = slider(f.ctr, { label: 'Average annual operational loss (10 years, million euros)', min: 0, max: 30, step: 0.5, value: 7, format: n1 }, upd);
    function upd() {
      const kT = sT.value, sz = sS.value, Lv = sL.value * sz;
      const gi = BL.map(([nm, b, g], j) => g.map(x => x * sz * (j === 1 ? kT : 1)));
      const tot = [0, 1, 2].map(t => gi.reduce((a, r) => a + r[t], 0));
      const pos = tot.filter(x => x > 0), bia = pos.length ? 0.15 * pos.reduce((a, b) => a + b, 0) / pos.length : 0;
      const tsaY = [0, 1, 2].map(t => Math.max(gi.reduce((a, r, j) => a + BL[j][1] * r[t], 0), 0)), tsa = tsaY.reduce((a, b) => a + b, 0) / 3;
      // új módszer: BI komponensek (háromévi átlag), millió euró
      const tr = [0, 1, 2].map(t => gi[1][t]), trAvg = tr.reduce((a, b) => a + Math.abs(b), 0) / 3;
      const ILDC = Math.min(560 * sz, 0.0225 * 30000 * sz) + 5 * sz, SC = Math.max(40, 55) * sz + Math.max(260, 90) * sz, FC = 0.5 * trAvg + 10 * sz, BI = ILDC + SC + FC;
      const b = BI / 1000, bic = 1000 * (0.12 * Math.min(b, 1) + 0.15 * Math.max(Math.min(b, 30) - 1, 0) + 0.18 * Math.max(b - 30, 0));
      const LC = 15 * Lv, ilm = Math.log(Math.E - 1 + Math.pow(LC / bic, 0.8)), sma = b < 1 ? bic : bic * ilm;
      const mx = Math.max(bia, tsa, bic, sma);
      f.plot.innerHTML = `<div class="dbars pos" style="width:100%">${pbar('Basic indicator (BIA)', bia, mx, n1(bia))}${pbar('Standardised (TSA)', tsa, mx, n1(tsa))}${pbar('New approach: BIC (EU, ILM = 1)', bic, mx, n1(bic), false, 'mut')}${pbar('New approach: BIC · ILM (Basel)', sma, mx, n1(sma), true, 'neg')}</div>`;
      f.out.innerHTML = `<span>Gross income per year: <b>${tot.map(x => n0(x)).join(' / ')}</b></span><span>BI: <b>${n0(BI)}</b> million euros</span><span>ILM: <b>${n3(ilm)}</b>${b < 1 ? ' (BI &lt; 1 billion: not applied)' : ''}</span>`;
      explain(f.calc, null, [
        ['<b>Basic indicator approach</b>: the average gross income of the positive years × 15%.', String.raw`K_{\text{BIA}} = 0.15\cdot\frac{${pos.map(x => F(x, 1)).join(' + ')}}{${pos.length}} = ${F(bia, 2)}`],
        ['<b>Standardised approach</b>: for each year the sum of the beta-weighted incomes of the business lines (at least 0), then the average of the three years.', String.raw`\sum_j \beta_j\,\text{GI}_{j,t}:\ ${tsaY.map(x => F(x, 2)).join(';\\ ')} \quad\Rightarrow\quad K_{\text{TSA}} = ${F(tsa, 2)}`],
        [`<b>Why is the TSA smaller or larger?</b> Most of the income of the example bank comes from retail and commercial banking with betas of 12–15%, so the TSA is ${tsa < bia ? 'smaller' : 'larger'} than the BIA. The trading loss of the second year (\\(0.18\\cdot ${F(gi[1][1], 1)} = ${F(0.18 * gi[1][1], 2)}\\)) reduces the capital of the other business lines in the TSA.`, null],
        ['<b>New approach, business indicator</b>: the sum of the interest component (with the 2.25% cap), the services component and the financial component.', String.raw`\text{BI} = ${F(ILDC, 1)} + ${F(SC, 1)} + ${F(FC, 1)} = ${F(BI, 1)}, \qquad \text{BIC} = ${b <= 1 ? String.raw`0.12\cdot ${F(BI, 1)}` : String.raw`120 + 0.15\cdot(${F(Math.min(BI, 30000), 0)} - 1000)${b > 30 ? String.raw` + 0.18\cdot(${F(BI - 30000, 0)})` : ''}`} = ${F(bic, 2)}`],
        ['<b>Loss component and ILM</b>: 15 times the 10-year average loss, compared with the BIC.', String.raw`\text{LC} = 15\cdot ${F(Lv, 2)} = ${F(LC, 1)}, \qquad \text{ILM} = \ln\Big(e - 1 + \Big(\frac{${F(LC, 1)}}{${F(bic, 1)}}\Big)^{0.8}\Big) = ${F(ilm, 3)}`],
        [`Try it: if the average loss is \\(\\text{BIC}/15 = ${F(bic / 15, 2)}\\), then ILM = 1. Increase the size of the bank above a BI of 1 billion euros: under Basel the capital is then BIC · ILM, and the part of the BI above 1 billion counts with 15% (above 30 billion with 18%).`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Veszteségeloszlás (LDA) ----------
  function vizLDA(root) {
    const f = frame(root, 'Loss distribution approach: frequency × severity → total annual loss', 'Top left: the frequency (Poisson), top right: the severity (lognormal density). Bottom: the total loss of 40,000 simulated years, with the expected loss (EL) and the 99.9% percentile. Hull, Figure 20.1: λ = 3, μ = 0, σ = 0.4 (million dollars).');
    const sL = slider(f.ctr, { label: 'Expected number of events per year λ', min: 0.2, max: 20, step: 0.1, value: 3, format: n1 }, upd);
    const sM = slider(f.ctr, { label: 'Mean of the logarithm of the loss μ', min: -1, max: 2, step: 0.1, value: 0, format: n1 }, upd);
    const sS = slider(f.ctr, { label: 'Standard deviation of the logarithm of the loss σ', min: 0.1, max: 2.2, step: 0.05, value: 0.4, format: n2 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    const big = document.createElement('div'); big.className = 'plot'; f.plot.after(big);
    function upd() {
      const lam = sL.value, mu = sM.value, sg = sS.value, g = rng(2013), T = 40000, Ls = new Float64Array(T);
      for (let t = 0; t < T; t++) { const n = poisson(g, lam); let s = 0; for (let i = 0; i < n; i++) s += Math.exp(mu + sg * normal(g)); Ls[t] = s; }
      Ls.sort(); const q = p => Ls[Math.min(T - 1, Math.floor(p * T))], v999 = q(0.999), el = lam * Math.exp(mu + sg * sg / 2), sdL = Math.sqrt(lam * Math.exp(2 * mu + 2 * sg * sg)), p0z = Math.exp(-lam);
      const [a, bq] = f.plot.children, km = Math.max(6, Math.ceil(lam + 4 * Math.sqrt(lam))), pm = []; let pk = Math.exp(-lam); for (let k = 0; k <= km; k++) { pm.push([k, pk]); pk *= lam / (k + 1); }
      draw(a, { width: 380, height: 230, autoFit: false, x: { domain: [-0.6, km + 0.6], label: 'Number of events in a year', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, Math.max(...pm.map(p => p[1])) * 1.15], label: 'Probability', format: n2 },
        series: pm.map(p => ({ type: 'segment', from: [p[0], 0], to: [p[0], p[1]], color: C1, width: Math.max(3, Math.min(14, 200 / km)) })).concat([{ type: 'points', data: pm, color: C1, r: 0.1, name: 'P(n)' }]), tooltip: p => `${n0(p[0])} events: ${p1(p[1])}` });
      const xm = Math.exp(mu + 2.6 * sg), dens = Array.from({ length: 121 }, (_, i) => { const x = 1e-6 + i * xm / 120; return [x, Math.exp(-Math.pow(Math.log(x) - mu, 2) / (2 * sg * sg)) / (x * sg * Math.sqrt(2 * Math.PI))]; });
      draw(bq, { width: 380, height: 230, autoFit: false, x: { domain: [0, xm], label: 'Loss of one event (million)', format: v => n1(v) }, y: { domain: [0, Math.max(...dens.map(d => d[1])) * 1.12], label: 'Density', format: n2 },
        series: [{ type: 'area', data: dens, color: C3, opacity: 0.25, base: 0 }, { type: 'line', data: dens, color: C3, width: 2.2, name: 'Severity' }], tooltip: p => `${n2(p[0])} million: ${n3(p[1])}` });
      const hi = Math.max(v999 * 1.12, el * 2), nb = 70, w = hi / nb, h = new Array(nb).fill(0); let z = 0;
      for (let t = 0; t < T; t++) { if (Ls[t] === 0) { z++; continue; } const k = Math.min(nb - 1, Math.floor(Ls[t] / w)); h[k]++; }
      const hd = h.map((c, k) => [(k + 0.5) * w, c / T / w]), ym = Math.max(...hd.map(d => d[1])) * 1.15;
      draw(big, { width: 760, height: 300, autoFit: false, x: { domain: [0, hi], label: 'Total annual loss (million)', format: v => n1(v) }, y: { domain: [0, ym], label: 'Density (simulated)', format: n2 },
        legend: [{ label: 'Total annual loss', color: C1 }, { label: 'EL', color: C3 }, { label: '99.9% percentile', color: C2 }],
        series: [{ type: 'area', data: hd, color: C1, opacity: 0.25, base: 0 }, { type: 'line', data: hd, color: C1, width: 1.8, name: 'Density' }, { type: 'vline', value: el, color: C3, dash: '6 4' }, { type: 'vline', value: v999, color: C2, dash: '6 4' }],
        tooltip: p => `${n2(p[0])} million: ${n3(p[1])}` });
      f.out.innerHTML = `<span>EL: <b>${n2(el)}</b></span><span>99.9% percentile: <b>${n2(v999)}</b></span><span>Capital (VaR − EL): <b>${n2(v999 - el)}</b></span><span>Normal approximation: ${n2(el + 3.09 * sdL)}</span>`;
      explain(f.calc, null, [
        ['<b>One simulated year</b> (Hull\'s three steps): the number of events from the Poisson distribution, a lognormal loss for every event, then the sum.', String.raw`n \sim \text{Poisson}(${F(lam, 1)}), \qquad L_i = e^{${F(mu, 1)} + ${F(sg, 2)}\,Z_i}, \qquad L = \sum_{i=1}^{n} L_i`],
        ['<b>Expected loss and standard deviation</b> with a closed formula (compound Poisson):', String.raw`\text{EL} = \lambda e^{\mu + \sigma^2/2} = ${F(lam, 1)}\cdot e^{${F(mu + sg * sg / 2, 4)}} = ${F(el, 3)}, \qquad \sigma_L = \sqrt{\lambda e^{2\mu + 2\sigma^2}} = ${F(sdL, 3)}`],
        [`<b>The 99.9% percentile</b> is the 39,960th value of the 40,000 sorted simulated years. The probability that there is no event at all in a year: \\(e^{-\\lambda} = ${F(p0z * 100, 2)}\\%\\).`, String.raw`\text{VaR}_{99.9\%} = ${F(v999, 3)}, \qquad K = \text{VaR} - \text{EL} = ${F(v999, 3)} - ${F(el, 3)} = ${F(v999 - el, 3)}`],
        ['<b>Comparison with the normal approximation</b>: the 99.9% normal quantile is 3.09 standard deviations from the mean.', String.raw`\text{EL} + 3.09\,\sigma_L = ${F(el + 3.09 * sdL, 3)} \quad\text{vs.}\quad ${F(v999, 3)}`],
        [`Try it: increase σ above 1.5 and reduce λ below 1. The loss is then dominated by a few rare, enormous events, and the normal approximation ${v999 > el + 3.09 * sdL ? 'underestimates here too' : 'is still close here'}; the capital becomes many times the expected loss. This is the typical picture of operational risk.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Forgatókönyv-elemzés ----------
  function vizScen(root) {
    const f = frame(root, 'Scenario analysis: lognormal severity from two expert estimates', 'The committee gives an average loss, a 99% (“large”) loss and a frequency category. From these we fit a lognormal severity and calculate the probability that the annual loss exceeds a given level (on a log–log scale).');
    let lamI = 1; const LAMS = [[0.2, 'once in 5 years'], [0.1, 'once in 10 years'], [0.02, 'once in 50 years'], [0.01, 'once in 100 years'], [0.001, 'once in 1000 years']];
    modeButtons(f, LAMS.map(l => 'Egyszer ' + l[1]), i => { lamI = i; upd(); }, 1);
    const sA = slider(f.ctr, { label: 'Average loss (million)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const sQ = slider(f.ctr, { label: 'The 99% loss as a multiple of the average', min: 1.5, max: 14, step: 0.5, value: 6, format: n1 }, upd);
    function upd() {
      const m = sA.value, r = sQ.value, z = normInv(0.99), lam = LAMS[lamI][0];
      const sg = z - Math.sqrt(z * z - 2 * Math.log(r)), mu = Math.log(m) - sg * sg / 2;
      const ex = x => 1 - Math.exp(-lam * (1 - N((Math.log(x) - mu) / sg)));
      const S = -Math.log(0.999) / lam, var999 = S >= 1 ? 0 : Math.exp(mu + sg * normInv(1 - S));
      const lo = Math.log10(m) - 1.5, hi = Math.log10(m * r) + 1.3, pts = [];
      for (let i = 0; i <= 120; i++) { const lx = lo + (hi - lo) * i / 120, p = ex(Math.pow(10, lx)); if (p > 1e-7) pts.push([lx, Math.log10(p)]); }
      const ylo = Math.max(-6.5, Math.floor(Math.min(...pts.map(p => p[1]))) - 0.2);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Annual loss x (million, log scale)', format: v => { const y = Math.pow(10, v); return y >= 10 ? n0(y) : y >= 1 ? n1(y) : n2(y); } },
        y: { domain: [ylo, Math.log10(lam) + 0.4], label: 'P(L > x), log', format: v => { const y = Math.pow(10, v) * 100, d = Math.max(0, Math.ceil(-Math.log10(y) - 1e-9)); return y.toFixed(d).replace('.', '.') + '%'; } },
        legend: [{ label: 'Probability of exceedance', color: C1 }, { label: '0.1% (99.9% level)', color: C2 }],
        series: [{ type: 'line', data: pts, color: C1, width: 2.6, name: 'P(L > x)' }, { type: 'hline', value: -3, color: C2, dash: '6 4' }].concat(var999 > 0 ? [{ type: 'vline', value: Math.log10(var999), color: C2, dash: '3 3' }, { type: 'points', data: [[Math.log10(var999), -3]], color: C2, r: 5 }] : []),
        tooltip: p => `x = ${n2(Math.pow(10, p[0]))} million: ${n3(Math.pow(10, p[1]) * 100)}%` });
      f.out.innerHTML = `<span>μ = <b>${n3(mu)}</b>, σ = <b>${n3(sg)}</b></span><span>λ = <b>${String(lam).replace('.', '.')}</b></span><span>99.9% annual loss: <b>${var999 > 0 ? n1(var999) + ' million' : '0 (rarer than once in a thousand years)'}</b></span>`;
      explain(f.calc, null, [
        ['<b>Fitting</b>: the mean and the 99% quantile of the lognormal are given; subtracting the first equation from the second we obtain a quadratic equation for \\(\\sigma\\) (we take the smaller root).', String.raw`e^{\mu + \sigma^2/2} = ${F(m, 0)}, \quad e^{\mu + 2.326\sigma} = ${F(m * r, 1)} \;\Rightarrow\; \tfrac{\sigma^2}{2} - 2.326\sigma + \ln ${F(r, 1)} = 0 \;\Rightarrow\; \sigma = ${F(sg, 4)},\ \mu = ${F(mu, 4)}`],
        ['<b>Annual probability of exceedance</b>: the number of events larger than \\(x\\) has a Poisson distribution with parameter \\(\\lambda\\,P(X > x)\\); for rare events this gives the tail of the total annual loss.', String.raw`P(L > x) \approx 1 - e^{-\lambda\,(1 - N((\ln x - \mu)/\sigma))}`],
        ['<b>99.9% level</b>: where the probability of exceedance is 0.1%.', S >= 1 ? String.raw`\lambda = ${F(lam, 3)} < -\ln 0.999 = 0.0010 \;\Rightarrow\; \text{the 99.9\% annual loss is } 0` : String.raw`P(X > x) = \frac{-\ln 0.999}{${F(lam, 3)}} = ${F(S, 5)} \;\Rightarrow\; x = e^{\mu + \sigma N^{-1}(${F(1 - S, 5)})} = ${F(var999, 2)}`],
        ['<b>Interpretation</b>: a scenario that is less rare brings a deeper part of the tail of the severity distribution to the 99.9% level, while with a rarer one (for example once in fifty years) a less extreme part is enough. For an event that occurs once in a thousand years, the annual 99.9% level is exactly on the borderline: the capital is very sensitive to the experts\' estimate of the frequency. According to Hull, this is why the frequency always has to be adjusted to the bank\'s own controls and business.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Biztosítás ----------
  function vizIns(root) {
    const f = frame(root, 'Insurance: deductible, coinsurance, limit, and the effect on the 99.9% loss', 'Left: the loss of one event and how it is shared between the bank and the insurer. Right: the 99.9% percentile of the total annual loss without and with insurance (λ = 2, the logarithm of the loss is N(1.5; 1.2²), 40,000 simulated years). The AMA allows a capital reduction of at most 20%.');
    const sD = slider(f.ctr, { label: 'Deductible (million)', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'Proportion paid by the insurer', min: 0.5, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    const sM = slider(f.ctr, { label: 'Limit of compensation (million)', min: 5, max: 200, step: 5, value: 50, format: n0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function upd() {
      const D = sD.value, c = sC.value, Lm = sM.value, pay = x => Math.min(c * Math.max(x - D, 0), Lm), xs = Array.from({ length: 101 }, (_, i) => i * 2);
      const [a, b] = f.plot.children;
      draw(a, { width: 380, height: 280, autoFit: false, x: { domain: [0, 200], label: 'Loss of one event (million)', format: n0 }, y: { domain: [0, 210], label: 'Million', format: n0 },
        legend: [{ label: 'Paid by the insurer', color: C3 }, { label: 'Borne by the bank', color: C2 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, width: 1, dash: '3 3', hover: false }, { type: 'line', data: xs.map(x => [x, pay(x)]), color: C3, width: 2.4, name: 'Insurer' }, { type: 'line', data: xs.map(x => [x, x - pay(x)]), color: C2, width: 2.4, name: 'Bank' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>of a loss of ${n0(p[0])} million: ${n1(p[1])}` });
      const g = rng(77), T = 40000, gross = new Float64Array(T), net = new Float64Array(T);
      for (let t = 0; t < T; t++) { const n = poisson(g, 2); let s = 0, s2 = 0; for (let i = 0; i < n; i++) { const x = Math.exp(1.5 + 1.2 * normal(g)); s += x; s2 += x - pay(x); } gross[t] = s; net[t] = s2; }
      gross.sort(); net.sort(); const G = gross[Math.floor(0.999 * T)], Nn = net[Math.floor(0.999 * T)], el = 2 * Math.exp(1.5 + 0.72), elN = net.reduce((u, v) => u + v, 0) / T;
      const KG = G - el, KN = Nn - elN, red = Math.min(0.2, Math.max(0, 1 - KN / KG)), KA = KG * (1 - red);
      draw(b, { width: 380, height: 280, autoFit: false, x: { domain: [0, 4], label: '', format: v => ['', 'Gross', 'Net', 'Recognised', ''][Math.round(v)] || '', ticks: 4 }, y: { domain: [0, KG * 1.2], label: 'Capital: VaR₉₉.₉ − EL (million)', format: n0 },
        series: [{ type: 'segment', from: [1, 0], to: [1, KG], color: C2, width: 40 }, { type: 'segment', from: [2, 0], to: [2, Math.max(KN, 0)], color: C3, width: 40 }, { type: 'segment', from: [3, 0], to: [3, KA], color: C1, width: 40 },
          { type: 'points', data: [[1, KG], [2, Math.max(KN, 0)], [3, KA]], color: MUTED, r: 0.1, name: 'Capital' }], tooltip: p => `${n1(p[1])} million` });
      f.out.innerHTML = `<span>Capital without insurance: <b>${n1(KG)}</b></span><span>after insurance: <b>${n1(KN)}</b> (−${p0(1 - KN / KG)})</span><span>can be recognised: <b>${n1(KA)}</b> (at most −20%)</span>`;
      const x0 = 60;
      explain(f.calc, null, [
        [`<b>One event</b>: for example, for a loss of ${x0} million the insurer pays ${p0(c)} of the part above the deductible, up to the limit.`, String.raw`\min\big(${F(c, 2)}\cdot(${x0} - ${D}),\ ${Lm}\big) = ${F(pay(x0), 1)}, \qquad \text{borne by the bank: } ${F(x0 - pay(x0), 1)}`],
        ['<b>Gross capital</b> (without insurance) from the simulated annual losses:', String.raw`\text{VaR}_{99.9\%} - \text{EL} = ${F(G, 1)} - ${F(el, 1)} = ${F(KG, 1)}`],
        ['<b>Net capital</b> (after deducting the compensation, event by event):', String.raw`${F(Nn, 1)} - ${F(elN, 1)} = ${F(KN, 1)} \quad (${F(100 * (1 - KN / KG), 1)}\%\text{ reduction})`],
        [`<b>Recognised effect</b>: the AMA allowed the risk-reducing effect of insurance to be recognised up to 20%. Because of the limit, for the largest events (which determine the capital) the bank bears the part above the limit: ${KN / KG > 0.9 ? 'so here the insurance hardly reduces the tail.' : 'increase or reduce the limit and see how much the 99.9% percentile moves.'}`, null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t13'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        K: ['Capital requirement (K)', 'The own funds to be held for operational risk.'], al: ['α (BIA)', 'The multiplier of the basic indicator approach: 15%.'], GI: ['Gross income (GI)', 'Net interest income + non-interest income.'],
        beta: ['β (TSA)', 'The multiplier of the business line in the standardised approach: 12%, 15% or 18%.'], VaR: ['VaR₉₉,₉', 'The 99.9% percentile of the total annual loss.'], EL: ['EL', 'Expected (annual) loss.'],
        L: ['Total annual loss (L)', 'The sum of the operational losses in a year.'], lam: ['λ', 'The expected number of events per year (Poisson parameter).'], mu: ['μ', 'The mean of the logarithm of the loss.'], sig: ['σ', 'The standard deviation of the logarithm of the loss.'],
        X: ['X', 'The size of a loss event (severity).'], n: ['n', 'The number of loss events in a year.'], BI: ['BI', 'Business indicator: ILDC + SC + FC.'], BIC: ['BIC', 'Business indicator component: the BI multiplied by 12/15/18% by band.'],
        ILM: ['ILM', 'Internal loss multiplier: ln(e − 1 + (LC/BIC)^0.8).'], LC: ['LC', 'Loss component: 15 times the 10-year average annual loss.'], ILDC: ['ILDC', 'Interest, lease and dividend component.'], SC: ['SC', 'Services component.'], FC: ['FC', 'Financial component.'],
        Nf: ['N(·), N⁻¹(·)', 'The standard normal distribution function and its inverse.'], Z: ['Z', 'Standard normal variable.'], E: ['𝔼', 'Expected value.'],
      },
      symbols: [
        [String.raw`K_\{\\text\{(?:BIA|TSA|AMA)\}\}|(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\alpha`, 'al'], [String.raw`\\overline\{\\text\{GI\}\}|\\text\{GI\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_t)?`, 'GI'], [String.raw`\\beta(?:_j)?`, 'beta'],
        [String.raw`\\text\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'VaR'], [String.raw`\\text\{EL\}`, 'EL'], [String.raw`\\lambda`, 'lam'], [String.raw`\\mu`, 'mu'], [String.raw`\\sigma(?:_L)?`, 'sig'],
        [String.raw`\\text\{BIC\}`, 'BIC'], [String.raw`\\text\{BI\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'BI'], [String.raw`\\text\{ILM\}`, 'ILM'], [String.raw`\\text\{LC\}`, 'LC'], [String.raw`\\text\{ILDC\}`, 'ILDC'], [String.raw`\\text\{SC\}`, 'SC'], [String.raw`\\text\{FC\}`, 'FC'],
        [String.raw`(?<![A-Za-z\\{_])L(?:_i)?(?![A-Za-z_])`, 'L'], [String.raw`(?<![A-Za-z\\{_])X(?:_i)?(?![A-Za-z_])`, 'X'], [String.raw`N\^\{-1\}|(?<![A-Za-z\\{_])N(?=\()`, 'Nf'], [String.raw`Z_i`, 'Z'], [String.raw`\\mathbb\{E\}`, 'E'],
      ],
      terms: [
        ['operational risk', 'Operational risk', 'The risk of loss from inadequate or failed internal processes, people and systems, or from external events.'],
        ['gross income', 'Gross income', 'Net interest income + non-interest income.'], ['basic indicator approach', 'Basic indicator approach (BIA)', 'The capital is 15% of the three-year average positive gross income.'],
        ['standardised approach', 'Standardised approach (TSA)', 'A multiplier on gross income that differs by business line (12/15/18%).'], ['advanced measurement approach', 'Advanced measurement approach (AMA)', 'Internal model, 99.9% one-year loss percentile, with supervisory approval.'],
        ['loss distribution approach', 'Loss distribution approach (LDA)', 'Combining a frequency and a severity distribution with Monte Carlo simulation.'], ['scenario analysis', 'Scenario analysis', 'Expert estimates for rare, severe events.'],
        ['key risk indicator', 'Key risk indicator (KRI)', 'A forward-looking indicator of the level of operational risk.'], ['moral hazard', 'Moral hazard', 'Because of the insurance, the insured takes less care.'],
        ['adverse selection', 'Adverse selection', 'At a uniform premium, bad risks are more likely to buy insurance.'], ['deductible', 'Deductible', 'The part of the loss that the insured bears.'],
        ['coinsurance', 'Coinsurance', 'The insurer pays only a proportion of the loss above the deductible.'], ['power law', 'Power law', 'P(v > x) = K·x^(−α): a fat-tailed distribution.'],
        ['business indicator', 'Business indicator (BI)', 'The size measure of the new standardised approach: ILDC + SC + FC.'], ['rogue trader', 'Rogue trader', 'A trader who takes unauthorised, concealed positions (Leeson, Kerviel).'],
        ['DORA', 'DORA', 'The EU regulation on digital operational resilience (2022/2554), from 17 January 2025.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizCap(c.querySelector('#viz-cap')); vizLDA(c.querySelector('#viz-lda')); vizScen(c.querySelector('#viz-scen')); vizIns(c.querySelector('#viz-ins'));
      wireJumps(c);
    },
  };
})();
