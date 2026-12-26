/* English version of js/topics/pkk-t06.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normInv, normPdf, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  // Student-t: sűrűség, eloszlásfüggvény (numerikus integrál), kvantilis (felezés)
  function lgamma(x) { const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x); x -= 1; let a = c[0]; const t = x + g + 0.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); }
  const tpdf = (x, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + x * x / v));
  function ttail(x, v) { // P(T > x), x >= 0, Simpson 0..x
    const n = 400, h = x / n; let s = tpdf(0, v) + tpdf(x, v); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * tpdf(i * h, v); return 0.5 - s * h / 3; }
  function tq(p, v) { let lo = 0, hi = 60; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (ttail(m, v) > p) lo = m; else hi = m; } return (lo + hi) / 2; }

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    reg: { w: 900, h: 300, aria: 'The levels of regulation',
      nodes: { B: party(130, 60, 'Basel Committee on Banking Supervision', 'recommendation (not binding)', 'mkt', 240), E: party(450, 60, 'European Union', 'Parliament and Council', 'ccp', 190),
        R: party(330, 170, 'CRR regulation', 'directly applicable', 'me', 190), D: party(570, 170, 'CRD directive', 'transposition: Hpt. (Hungarian Banking Act)', '', 170), A: party(800, 60, 'EBA', 'RTS, ITS, guidelines', 'bank', 160),
        M: party(570, 260, 'MNB (supervisor)', 'approval, SREP', 'bank', 180), K: party(250, 260, 'Bank', 'capital requirement, reporting', 'me', 160) },
      edges: [{ from: 'B', to: 'E', label: 'recommendation', color: 'c1' }, { from: 'E', to: 'R', label: 'regulation', color: 'c3' }, { from: 'E', to: 'D', label: 'directive', color: 'c3' },
        { from: 'A', to: 'R', label: 'technical standards', color: 'c4', dash: '6 4', side: -1, at: 0.22 }, { from: 'D', to: 'M', label: 'competence', color: 'c3' }, { from: 'R', to: 'K', label: 'binding', color: 'c2' }, { from: 'M', to: 'K', label: 'supervises', color: 'c2' }],
      caption: 'A Basel recommendation is not law: the EU transposes it. The CRR regulation applies directly in every member state (calculation of the capital requirement), while the CRD directive is transposed into national law (in Hungary the Hpt.; supervision, buffers). The EBA\'s technical standards give the details, and the MNB approves internal models and carries out the supervisory review (SREP).' },
    books: { w: 860, h: 230, aria: 'Trading book and banking book',
      nodes: { T: party(170, 70, 'Trading book', 'daily market valuation', 'mkt', 220), Bk: party(690, 70, 'Banking book', 'loans, securities held to maturity', 'bank', 240),
        P: party(170, 190, 'Market risk capital', 'standardised or internal model', 'me', 230), H: party(690, 190, 'Credit risk capital', 'standardised or IRB', 'me', 220) },
      edges: [{ from: 'T', to: 'P', label: 'position, FX, commodity risk', color: 'c1', side: -1 }, { from: 'Bk', to: 'H', label: 'PD, LGD, EAD', color: 'c2' },
        { from: 'T', to: 'Bk', label: 'reclassification: only under strict conditions', color: 'muted', dash: '6 4', lane: 1 }],
      caption: 'The trading book contains positions held with trading intent (short-term gains, market making, serving clients). One of the aims of the FRTB is to end regulatory arbitrage: the bank should not be able to place a position in whichever book has the lower capital requirement.' },
    pillars: { w: 860, h: 250, aria: 'The three pillars of Basel II',
      nodes: { P1: party(140, 80, 'Pillar 1', 'minimum capital requirement', 'me', 220), P2: party(430, 80, 'Pillar 2', 'supervisory review', 'bank', 220), P3: party(720, 80, 'Pillar 3', 'market discipline', 'mkt', 200),
        S: party(430, 215, 'The bank\'s own funds', '≥ 8% × risk-weighted assets', 'ccp', 300) },
      edges: [{ from: 'P1', to: 'S', label: 'credit + market + operational', color: 'c1', side: -1, at: 0.45 }, { from: 'P2', to: 'S', label: 'ICAAP, SREP', color: 'c4' }, { from: 'P3', to: 'S', label: 'disclosure', color: 'c3', at: 0.45 }],
      caption: 'Pillar 1 is the numerical minimum: the capital requirement for market risk is one element of it (beside credit and operational risk). In Pillar 2 the supervisor reviews the bank\'s own calculation of its capital needs (ICAAP) and may prescribe additional capital; Pillar 3 relies on the disciplining power of the market through public disclosure.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 6</p>
  <h1>Capital requirement for market risk: Basel, CRR, FRTB</h1>
  <p class="hero-lead">How much capital does a bank have to hold for the market risks of its trading book? This topic goes through the history of the regulation (from Basel I to the FRTB), the European legal framework (CRD, CRR), the logic of the standardised approach and the internal model and their comparison, then the innovations of the FRTB: 97.5% expected shortfall instead of VaR, liquidity horizons and the sensitivities-based standardised method.</p>
  <div class="hero-formula">$$K_{\text{internal}} = \max\big(\text{VaR}_{t-1},\ \htmlClass{c-beta}{m_c}\cdot\overline{\text{VaR}}_{60}\big) + \max\big(\text{sVaR}_{t-1},\ \htmlClass{c-beta}{m_s}\cdot\overline{\text{sVaR}}_{60}\big) \qquad \htmlClass{c-prem}{\text{RWA} = 12.5\cdot K}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>multipliers: at least 3, increased by backtesting</span><span><i class="c-prem-bg"></i>risk-weighted assets</span></div>
  </div>
  <ol class="story">
    <li><a href="#t6-tortenet"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 32 H112" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="32" r="5" fill="currentColor"/><circle cx="48" cy="32" r="5" fill="currentColor"/><circle cx="76" cy="32" r="5" fill="currentColor"/><circle cx="104" cy="32" r="7" fill="var(--hero-accent)"/></svg><b>1. History</b><span>1988 → FRTB</span></a></li>
    <li><a href="#t6-eu"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="40" y="8" width="40" height="14" fill="currentColor"/><rect x="14" y="42" width="34" height="14" fill="var(--hero-accent)"/><rect x="72" y="42" width="34" height="14" fill="currentColor"/><path d="M60 22 L31 42 M60 22 L89 42" stroke="currentColor" stroke-width="2"/></svg><b>2. EU-jog</b><span>CRD, CRR</span></a></li>
    <li><a href="#t6-belso"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 30 L32 44 L44 26 L56 38 L68 20 L80 34 L92 28 L112 36" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 50 H112" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="5 4"/></svg><b>3. Internal model</b><span>VaR × multiplier</span></a></li>
    <li><a href="#t6-frtb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 10, 60 10 C 80 10, 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 58 C 14 58, 18 54, 22 48 L22 58 Z" fill="var(--hero-accent)"/></svg><b>4. FRTB</b><span>ES 97.5%</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t6-hatter">Theory</a><a href="#t6-tortenet">History of Basel</a><a href="#t6-eu">European regulation</a><a href="#t6-elemek">Elements of the requirement</a> <a href="#t6-belso">Internal model</a><a href="#t6-osszevetes">Standardised vs. internal / IRB</a><a href="#t6-frtb">FRTB</a><a href="#t6-es">ES 97.5%</a><a href="#t6-lh">Liquidity horizon</a> <a href="#t6-sbm">Sensitivities-based method</a><a href="#t6-hibak">Mistakes</a><a href="#t6-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t6-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Own funds</b><i>regulatory capital</i><p>The part of the bank's own resources that protects depositors and creditors in the event of a loss: Common Equity Tier 1 (CET1: share capital, retained earnings), Additional Tier 1 (AT1) and Tier 2 capital (for example subordinated loans).</p></div>
  <div><b>Capital requirement</b><i>regulatory minimum</i><p>The minimum capital that the regulation prescribes for a risk. The capital requirement for market risk ($K$) is obtained directly in forints; multiplying it by 12.5 gives “risk-weighted assets” (RWA), because $8\% \times 12.5 = 1$.</p></div>
  <div><b>Risk-weighted assets</b><i>RWA</i><p>The sum of assets weighted by their risk. The capital adequacy ratio is own funds divided by total RWA (credit + market + operational); the minimum is 8% (4.5% for CET1, 6% for Tier 1), plus the capital buffers.</p></div>
  <div><b>Trading book</b><i>positions held for trading</i><p>Positions held with trading intent: short-term gains (typically within 30 days according to the lecture), serving clients (an inventory of government securities, derivatives concluded with clients). They are recorded at daily market value, and market risk capital applies to them.</p></div>
  <div><b>Banking book</b><i>everything else</i><p>Everything else: loans, securities held to maturity. Credit risk capital applies to it; its interest rate risk is handled in Pillar 2 (IRRBB).</p></div>
  <div><b>Standardised approach</b><i>formula set by the regulator</i><p>A formula and weights prescribed by the regulator: positions are broken down, netted, then multiplied by fixed percentages (Topic 7). Simple and comparable, but insensitive to risk, and it hardly recognises diversification.</p></div>
  <div><b>Internal model approach</b><i>IMA</i><p>The bank's own VaR model (ES model under the FRTB) approved by the supervisor, with parameters given by the regulator (99%, 10 days, a data series of at least one year) and a multiplier. More accurate, and it usually gives lower capital, but it is expensive and needs approval.</p></div>
  <div><b>IRB</b><i>internal ratings-based approach</i><p>The internal ratings-based approach to credit risk (Basel II): the bank's own estimate of the probability of default (PD), in the foundation approach (F-IRB) only of this, in the advanced approach (A-IRB) also of the loss rate (LGD) and the exposure (EAD). Topic 8 gives the details.</p></div>
  <div><b>Stressed VaR</b><i>sVaR</i><p>The same VaR model, but calibrated with the data of a past 12-month stress period that is the worst for the bank's portfolio (for example 2007–2008). Basel 2.5 introduced it because VaR estimated in a calm period was too small before the crisis.</p></div>
  <div><b>Expected shortfall</b><i>ES</i><p>The average of the losses worse than VaR (Topic 2). It is a coherent risk measure, and it also sees the shape of the tail. The FRTB prescribes 97.5% ES instead of 99% VaR.</p></div>
  <div><b>Liquidity horizon</b><i>time needed to exit</i><p>The time in which a position can be closed or hedged even under stress without disturbing the market. The FRTB assigns 10, 20, 40, 60 or 120 days to the risk factors, instead of the previous uniform 10 days.</p></div>
  <div><b>Modellability of a risk factor</b><i>modellable vs. NMRF</i><p>Under the FRTB a factor can be modelled only if enough real, verifiable prices are available for it. For non-modellable risk factors (NMRF) capital has to be held on the basis of a separate stress scenario.</p></div>
</div>

<h3>A little history</h3>
<p>The Basel Committee on Banking Supervision was set up by the central banks of the G10 in 1974, after the failure of the German Herstatt Bank. Its first accord (<b>Basel I, 1988</b>) prescribed capital only for credit risk: 8% of risk-weighted assets. By the early 1990s the trading activity of banks had grown enormously, and <b>Barings</b> (1995) showed how large a loss can arise from market risk. The <b>1996 amendment</b> (Market Risk Amendment, applied from 1998) introduced market risk capital and, what was revolutionary, allowed banks to use their own VaR models. J.P. Morgan's RiskMetrics (1994) provided the industry standard for this.</p>
<p>The <b>crisis of 2007–2009</b> showed the weaknesses of VaR-based capital: VaR estimated from the data of calm years was too small, trading positions with credit risk (securitisations) caused huge losses, and banks “optimised” their capital by moving positions between the books. The answer was <b>Basel 2.5</b> (2009: stressed VaR, IRC, CRM), then <b>Basel III</b> (2010, the quality of capital and the buffers), and finally the fundamental review of the trading book, the <b>FRTB</b> (2016, revised in 2019). In the EU the FRTB appears as a capital requirement with CRR3; its application was postponed twice, and the current start date is <b>1 January 2027</b>.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Why is capital needed for market risk?</strong><p>Capital covers unexpected losses. If the trading book loses in a bad period, the bank pays from this buffer and not from the depositors' money.</p></div>
  <div class="tile t2"><strong>Incentive and prudence</strong><p>The internal model gives lower capital if the bank measures risk well. The multiplier (at least 3) and the penalty of backtesting ensure prudence: there is also capital for model risk and for the simplifications of the 10-day horizon.</p></div>
  <div class="tile t3"><strong>The FRTB looks at the tail</strong><p>ES instead of VaR, liquidity horizons instead of a uniform 10 days, calibration to a stress period, desk-level approval. The aim is capital that is more sensitive to risk and harder to “optimise”.</p></div>
</div>

<details class="derive"><summary>Derivation: why is the multiplier exactly 3, and why is 97.5% ES the same as 99% VaR?</summary>
<p><b>The justification of the multiplier.</b> In 1996 the minimum of 3 was justified in several ways. (1) By <b>Chebyshev's inequality</b>, for any distribution with finite standard deviation $P(|X - \mu| \ge k\sigma) \le 1/k^2$. If we know nothing about the distribution, the 1% quantile can be as far as $10\sigma$ away (in a one-sided version, with Cantelli's inequality, $\sqrt{99}\,\sigma = 9.95\sigma$), which is about 4.3 times the $2.33\sigma$ of the normal distribution. The multiplier of 3 is a moderate, “practical” version of this. (2) The 10-day VaR is often scaled by $\sqrt{10}$, which underestimates risk for fat-tailed, autocorrelated returns (Topic 3). (3) The model is built on past data, and correlations and volatilities may change in the future (model risk).</p>
<p><b>ES 97.5% and VaR 99% for the normal distribution.</b> For the normal distribution the ES at level $p$ is $\text{ES}_p = \sigma\,\varphi(z_p)/(1 - p)$. For $p = 0.975$, $z = 1.960$ and $\varphi(1.960) = 0.0584$, so $\text{ES} = 0.0584/0.025\cdot\sigma = 2.338\sigma$, which is almost exactly $\text{VaR}_{99\%} = 2.326\sigma$. So for the normal distribution the switch changes hardly anything; for a fat-tailed distribution, however, ES is considerably larger, and this is the aim.</p>
<p><b>Scaling by the liquidity horizon.</b> If the factors can be sorted into independent classes, and the 10-day ES of the $j$-th class is $e_j$, the cascade formula of the FRTB is</p>
$$\text{ES} = \sqrt{\text{ES}_T(P)^2 + \sum_{j \ge 2}\left(\text{ES}_T(P, j)\sqrt{\frac{LH_j - LH_{j-1}}{T}}\right)^2}, \qquad T = 10$$
<p>where $\text{ES}_T(P, j)$ is the ES if we shock only the factors with a horizon of at least $LH_j$. With independence this simplifies to $\sqrt{\sum_j e_j^2\,LH_j/10}$: every class is scaled by the square root of its own horizon.</p>
</details>

<h3>The principles and assumptions of the regulation, and why they are needed</h3>
<div class="assume">
<p><b>1. The positions of the trading book can be closed in a short time.</b> It is therefore enough to measure the risk over a horizon of 10 days (10–120 days under the FRTB), not to maturity. If a position becomes illiquid, this assumption is violated; the liquidity horizons of the FRTB and the capital for non-modellable factors respond to this.</p>
<p><b>2. The internal model can be used only if it worked well in the past.</b> Backtesting (250 days, 99% VaR) checks this; with too many exceedances the multiplier increases, and from 10 the model may be regarded as unsuitable. This incentive forces the bank not to underestimate risk.</p>
<p><b>3. Capital has to cover the unexpected loss, not the expected one.</b> Expected losses are covered by pricing and provisions. VaR/ES therefore measures “pure” risk with zero expected return.</p>
<p><b>4. Diversification can be recognised only to a reliable extent.</b> The internal model recognises correlations, the standardised approach hardly; the standardised approach of the FRTB takes the worst of three correlation scenarios, because correlations change in a crisis.</p>
<p><b>5. The same risk should attract the same capital wherever the bank holds it.</b> This justifies the strict boundary between the books, and the fact that the FRTB approves the internal model desk by desk (a badly modelled desk falls back to the standardised approach).</p>
</div>
</section>

<section class="sec" id="t6-tortenet">
<h2><span class="num">1</span>The evolution of the Basel rules</h2>
<ol class="steps">
  <li><span class="who">1988</span><b>Basel I.</b> Credit risk only: capital ≥ 8% × RWA; simple risk weights (government 0%, bank 20%, mortgage 50%, company 100%). In Hungary Government Decree 244/2000 later transposed the market risk part.</li>
  <li><span class="who">1996 (from 1998)</span><b>Market risk amendment.</b> Capital for the market risk of the trading book: standardised approach, or internal VaR model (99%, 10 days, $m_c \ge 3$) with a specific risk charge (SRC). Backtesting over 250 days.</li>
  <li><span class="who">2004 (from 2007/2008)</span><b>Basel II.</b> Three pillars; standardised or IRB approach for credit risk; a new capital requirement for operational risk. The market risk rule is essentially unchanged. EU: CRD (directives 2006/48 and 2006/49).</li>
  <li><span class="who">2009 (from the end of 2011)</span><b>Basel 2.5.</b> Stressed VaR, incremental risk charge (IRC: default and rating migration risk, 99.9%, 1 year), correlation trading (CRM), stricter rules for securitisations. EU: CRD III; in Hungary Government Decree 348/2011.</li>
  <li><span class="who">2010–2013 (from 2014)</span><b>Basel III.</b> The quality of capital (CET1), capital buffers, leverage ratio, liquidity rules (LCR, NSFR), CVA capital. EU: the CRD IV directive and the CRR (Regulation 575/2013), EBA implementing standards.</li>
  <li><span class="who">2016, 2019</span><b>FRTB.</b> Fundamental Review of the Trading Book: ES 97.5%, liquidity horizons, sensitivities-based standardised method, desk-level approval. EU: CRD V / CRR2 (2019/876): a reporting obligation only.</li>
  <li><span class="who">2017 (“Basel IV”)</span><b>Finalising Basel III.</b> New standardised approaches for credit and operational risk, output floor (RWA calculated with internal models must be at least 72.5% of the standardised value). EU: CRD VI (2024/1619) and CRR3 (2024/1623), from 1 January 2025.</li>
  <li><span class="who">1 January 2027</span><b>The FRTB as a capital requirement in the EU.</b> CRR3 originally planned it for 2025; the Commission postponed it with two delegated regulations to 2026 and then to 2027, because the USA and the United Kingdom were also delayed. A Commission regulation of June 2026 prescribes transitional relief for 2027–2029 (for example a multiplier of 0.9 for the sensitivities-based method).</li>
</ol>
<div class="deal" data-deal="pillars"></div>
</section>

<section class="sec" id="t6-eu">
<h2><span class="num">2</span>European regulation: CRD, CRR</h2>
<p>Basel recommendations are not laws: the European Union transposes them with two legal instruments. According to the lecture, Hungarian regulation used to be in government decrees (244/2000, 230/2003, 345/2007, 381/2007, 348/2011), and since Basel III the EU regulation applies directly.</p>
<div class="deal" data-deal="reg"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">CRR: a regulation</span><p>575/2013/EU, amended by CRR2 (2019/876) and CRR3 (2024/1623). Directly applicable, it does not have to be transposed: calculation of the capital requirement (Pillar 1), large exposures, liquidity, reporting, disclosure. This is why the “single rulebook” is uniform.</p></div>
  <div class="fcard"><span class="flabel">CRD: a directive</span><p>2013/36/EU (CRD IV), amended by CRD V (2019/878) and CRD VI (2024/1619). It has to be transposed into national law (Hpt.): authorisation, supervisory review (Pillar 2), capital buffers, remuneration, sanctions.</p></div>
  <div class="fcard"><span class="flabel">EBA and MNB</span><p>The European Banking Authority issues regulatory (RTS) and implementing (ITS) technical standards (for example the reporting templates: ITS 2014/680, 2021/451). The supervisor in Hungary is the MNB; for significant banks in the euro area it is the ECB (SSM).</p></div>
</div>
<div class="deal" data-deal="books"></div>
</section>

<section class="sec" id="t6-elemek">
<h2><span class="num">3</span>The elements of the trading book capital requirement</h2>
<p>According to the list in the lecture, the parts of the capital requirement of the trading book are:</p>
<div class="tiles">
  <div class="tile t1"><strong>Position risk</strong><p><b>General</b> (shares, interest rates, currencies, commodities: the movement of the market as a whole) and <b>specific</b> (shares and bonds only: linked to the given issuer). Topic 7 gives the details of the standardised calculation.</p></div>
  <div class="tile t2"><strong>Option risk</strong><p>Delta appears in position risk; the nonlinear part, gamma risk, and vega risk need separate capital (Topics 5 and 7).</p></div>
  <div class="tile t3"><strong>Counterparty risk</strong><p>Settlement risk (free deliveries, late settlement), securities financing transactions (repo, lending: CRM methods, haircuts), OTC derivatives (CCR methods, SA-CCR). Topic 12 gives the details.</p></div>
  <div class="tile t1"><strong>CVA capital requirement</strong><p>For the loss in the value of derivatives from a deterioration of the counterparty's credit quality (Topic 12).</p></div>
  <div class="tile t2"><strong>Large exposures</strong><p>An additional requirement for an exposure to one counterparty from the trading book above the limit.</p></div>
  <div class="tile t3"><strong>FX risk and commodity risk</strong><p>It applies to the whole balance sheet (both the trading and the banking book): for the open FX position and commodity positions.</p></div>
</div>
<p>The main applicable methods (lecture): for general position risk an <b>internal model</b> (even for a single risk factor only), VaR-based (10 days, 99%), with a “penalty multiplier” of 3, to which stressed VaR also has to be added; or the <b>standardised model</b>. For the other risks, the standardised model. According to the lecturer, the internal model is not used in Hungarian practice because it is not worth it: together with stressed VaR the capital is not smaller, while development and supervisory approval are expensive.</p>
</section>

<section class="sec" id="t6-belso">
<h2><span class="num">4</span>The internal model approach (1996 and Basel 2.5)</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1996 amendment</span>$$K = \max\big(\text{VaR}_{t-1},\ m_c\cdot\overline{\text{VaR}}_{60}\big) + \text{SRC}$$<p>10-day 99% VaR; $\overline{\text{VaR}}_{60}$ is the average of the last 60 days; SRC is the charge for specific risk.</p></div>
  <div class="fcard"><span class="flabel">Basel 2.5</span>$$K = \max\big(\text{VaR}_{t-1}, m_c\overline{\text{VaR}}_{60}\big) + \max\big(\text{sVaR}_{t-1}, m_s\overline{\text{sVaR}}_{60}\big) + \text{IRC}$$<p>$m_c, m_s \ge 3$. Stressed VaR typically at least doubles the capital.</p></div>
  <div class="fcard"><span class="flabel">Backtesting (Hull)</span><p>Number of exceptions in 250 days: 0–4: $m_c = 3$ (green); 5: 3.4; 6: 3.5; 7: 3.65; 8: 3.75; 9: 3.85 (yellow); 10 or more: 4 (red).</p></div>
</div>
<p>With the explicit permission of the regulator, 10-day VaR can be calculated as $\sqrt{10}$ times 1-day VaR. With a multiplier of 3 the capital is therefore practically $3\sqrt{10} = 9.49$ times the average 1-day 99% VaR. In the simulation below you can see 250 days of a trading book: the VaR of the model and the actual result. If the true volatility is larger than the model thinks, the number of exceedances grows, and with it the multiplier:</p>
<div class="viz" id="viz-ima"></div>
<h3>How does a bank obtain approval for an internal model?</h3>
<ol class="steps">
  <li><span class="who">Bank</span><b>Model development and independent validation.</b> Risk management builds the model (risk factors, data, method), and an independent validation unit checks it. A data series of at least one year, updated at least quarterly.</li>
  <li><span class="who">Bank</span><b>Integration into daily operation.</b> The model has to be really in use (use test): limits, management reports and capital allocation are based on it.</li>
  <li><span class="who">Bank → MNB</span><b>Application for approval.</b> Documentation, validation report, backtesting results; under the FRTB desk by desk, with the trading strategy of the desks.</li>
  <li><span class="who">MNB (and the ECB)</span><b>On-site examination.</b> Checking the qualitative requirements (independent risk management, board oversight, stress tests) and the quantitative ones (99%, 10 days, sVaR).</li>
  <li><span class="who">MNB</span><b>Approval, with conditions.</b> The approval may set a higher initial multiplier and prescribe that deficiencies be remedied.</li>
  <li><span class="who">Continuously</span><b>Backtesting and reporting.</b> Daily comparison, quarterly report on the exceptions; under the FRTB also a P&L attribution test. If a desk fails, it falls back to the standardised approach.</li>
</ol>
</section>

<section class="sec" id="t6-osszevetes">
<h2><span class="num">5</span>Comparing the standardised approach and the internal model (IRB)</h2>
<p>The topic asks for a comparison of the “standardised and IRB approaches”. IRB is the internal ratings-based approach to credit risk; its counterpart in market risk is the internal model. Their logic is the same: in the standardised approach the regulator gives the weights, in the internal one the bank estimates the risk parameters, within a formula and limits prescribed by the regulator.</p>
<table class="t"><tr><th></th><th>Standardised approach</th><th>Internal model (market) / IRB (credit)</th></tr>
<tr><td><b>Who gives the parameters?</b></td><td>The regulator (fixed percentages, risk weights based on external ratings)</td><td>The bank estimates them (volatility, correlation; or PD, LGD, EAD), the regulator gives the formula and the minimums</td></tr>
<tr><td><b>Risk sensitivity</b></td><td>Low: the same weight for different risks</td><td>High: adapts to the actual portfolio</td></tr>
<tr><td><b>Diversification</b></td><td>Hardly recognised (net/gross for shares, bands for interest rates)</td><td>Full correlation matrix (market); a single systematic factor in IRB (Vasicek)</td></tr>
<tr><td><b>Size of the capital</b></td><td>Usually higher</td><td>Usually lower, but limited by multipliers and a floor (output floor 72.5%)</td></tr>
<tr><td><b>Cost, condition</b></td><td>Cheap, no approval</td><td>Supervisory approval, data and model infrastructure, validation, backtesting</td></tr>
<tr><td><b>Comparability</b></td><td>Easy to compare across banks</td><td>Difficult: different capital for the same portfolio (this is why the output floor came)</td></tr>
<tr><td><b>For whom is it worth it?</b></td><td>Small and medium-sized banks (typical in Hungary)</td><td>Large banks taking many kinds of risk</td></tr>
</table>
</section>

<section class="sec" id="t6-frtb">
<h2><span class="num">6</span>FRTB: the fundamental review of the trading book</h2>
<p>According to the lecture: three consultation papers (2012, 2013, 2014), a final recommendation in 2016, an impact study and “intensive counter-lobbying”, further consultation (2017, 2018), a revised recommendation in 2019. Its aims are to reduce regulatory arbitrage, increase risk sensitivity and harmonise the calculation.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Internal model (IMA)</span><p>97.5% ES, calibrated to a stress period and scaled with liquidity horizons. Desk-level approval: backtesting (99% and 97.5% VaR) and a P&L attribution test. A stress scenario for non-modellable factors (SES), DRC for default risk (99.9%, 1 year).</p></div>
  <div class="fcard"><span class="flabel">Standardised approach (SA)</span>$$\text{SA} = \text{SBM} + \text{DRC} + \text{RRAO}$$<p>Sensitivities-based method (delta, vega, curvature), default risk charge (based on JTD) and residual risk add-on (1% of the notional for exotic products, 0.1% for others).</p></div>
  <div class="fcard"><span class="flabel">Simplified standardised approach (CRR3)</span>$$K = 1.3\,K_{\text{IRR}} + 3.5\,K_{\text{EQ}} + 1.2\,K_{\text{FX}} + 1.9\,K_{\text{COMM}}$$<p>For banks with a medium-sized trading book (below 500 million euros and 10% of total assets): the capital under the old standardised approach is scaled up.</p></div>
</div>
<p>FRTB example 2 of the lecture (100 OTP shares, 100 government bonds 2026/D, EUR 1,000 and a forward sale of EUR 1,000) shows the effect well: the capital requirement of the current standardised approach is HUF 315,198, that of the alternative standardised approach of the FRTB HUF 1,606,795, because the weight of equity market risk is 70% (1,855,000 × 0.7 = HUF 1,298,500), and the default risk of the share adds another 15% (HUF 278,250). The lecturer's conclusion: the capital requirement will certainly rise, especially for banks with substantial equity risk.</p>
</section>

<section class="sec" id="t6-es">
<h2><span class="num">7</span>Why ES 97.5% instead of VaR 99%?</h2>
<p>VaR is not coherent (not subadditive) and does not tell how large the loss is if the threshold is crossed. ES does. The level of 97.5% was chosen so that the capital stays roughly the same for a normal distribution but grows for a fat-tailed one. The chart below shows with the Student-t distribution (scaled to unit standard deviation) how the two diverge as the tail becomes fatter (fewer degrees of freedom):</p>
<div class="viz" id="viz-es"></div>
</section>

<section class="sec" id="t6-lh">
<h2><span class="num">8</span>Liquidity horizons</h2>
<p>The old rule assumed 10 days for every risk. A position in a heavily traded currency pair (EUR/USD), however, can be closed in days, while that in a lower-rated corporate bond may take months in a crisis. The FRTB therefore sorts the risk factors into five liquidity horizons:</p>
<table class="t"><tr><th>Horizon</th><th>Examples (FRTB, 2019)</th></tr>
<tr><td><b>10 days</b></td><td>Interest rates of the main currencies (EUR, USD, GBP, JPY etc.), prices of large-cap shares, exchange rates of the main currency pairs</td></tr>
<tr><td><b>20 days</b></td><td>Interest rates of other currencies, prices of small-cap shares, other currency pairs, investment grade sovereign spreads, energy prices</td></tr>
<tr><td><b>40 days</b></td><td>Investment grade corporate spreads, high yield sovereign spreads, FX volatility</td></tr>
<tr><td><b>60 days</b></td><td>High yield corporate spreads, interest rate volatility and small-cap equity volatility, other commodities</td></tr>
<tr><td><b>120 days</b></td><td>Other credit spreads (for example securitisations), other commodity volatility</td></tr>
</table>
<div class="viz" id="viz-lh"></div>
</section>

<section class="sec" id="t6-sbm">
<h2><span class="num">9</span>The sensitivities-based standardised method (SBM)</h2>
<p>The standardised approach of the FRTB no longer multiplies positions by fixed percentages, but weights and aggregates <b>sensitivities to the risk factors</b> (deltas), similarly to an internal model but with correlations fixed in advance:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Weighted sensitivity</span>$$WS_k = RW_k\cdot s_k$$<p>$s_k$: the sensitivity (for 1 bp, or 1%), $RW_k$: the risk weight (for interest rates from 1.7% to 1.1% by maturity, divided by $\sqrt2$ for the main currencies).</p></div>
  <div class="fcard"><span class="flabel">2. Within a bucket</span>$$K_b = \sqrt{\sum_k WS_k^2 + \sum_k\sum_{l \ne k}\rho_{kl}WS_kWS_l}$$<p>For interest rates $\rho_{kl} = \max\big(e^{-\theta|T_k - T_l|/\min(T_k, T_l)};\ 40\%\big)$, $\theta = 3\%$.</p></div>
  <div class="fcard"><span class="flabel">3. Across buckets</span>$$\text{Delta} = \sqrt{\sum_b K_b^2 + \sum_b\sum_{c \ne b}\gamma_{bc}S_bS_c}$$<p>A bucket is, for example, one currency; between the interest rate buckets of two currencies $\gamma = 50\%$.</p></div>
  <div class="fcard"><span class="flabel">4. Three correlation scenarios</span>$$\rho^{\text{low}} = \max(2\rho - 1;\ 0.75\rho), \quad \rho^{\text{high}} = \min(1;\ 1.25\rho)$$<p>The capital requirement is the largest of the three (low, medium, high).</p></div>
</div>
<p>Example 1 of the lecture: a 0.25-year and a 10-year forint cash flow (HUF 1 billion each, from the Hungarian State) and a 5-year euro cash flow (EUR 1 million, Commerzbank). The weighted sensitivities: 2,985,030, 58,918,945 (HUF) and 13,791,274 (EUR). Work through the calculation:</p>
<div class="viz" id="viz-sbm"></div>
</section>

<section class="sec" id="t6-hibak">
<h2><span class="num">10</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “A Basel recommendation is directly binding.”</b><p class="ok">✓ It is not law; the EU makes it binding with the CRR regulation (directly) and the CRD directive (transposed, Hpt.).</p></div>
  <div class="bad"><b>✗ The capital of the internal model is simply the 10-day VaR.</b><p class="ok">✓ It is the maximum of yesterday's VaR and $m_c$ times the 60-day average (plus sVaR, IRC); $m_c \ge 3$.</p></div>
  <div class="bad"><b>✗ Calculating RWA by multiplying the capital requirement by 8%.</b><p class="ok">✓ The other way round: RWA = 12.5 × capital requirement; capital requirement = 8% × RWA.</p></div>
  <div class="bad"><b>✗ “In the FRTB the level of VaR is 97.5%.”</b><p class="ok">✓ The level of ES is 97.5%; for a normal distribution this is ≈ 99% VaR. Backtesting still uses VaR (99% and 97.5%).</p></div>
  <div class="bad"><b>✗ Mentioning IRB as a method for market risk.</b><p class="ok">✓ IRB is a credit risk method (banking book); its counterpart for market risk is the internal model (IMA).</p></div>
  <div class="bad"><b>✗ “The FRTB has been a capital requirement in the EU since 2025.”</b><p class="ok">✓ CRR3 applies from 2025, but the application of the FRTB as a capital requirement was postponed to 1 January 2027; until then it only had to be reported.</p></div>
</div>
</section>

<section class="sec" id="t6-quiz">
<h2><span class="num">11</span>Practice questions</h2>
<div class="quiz">
<details><summary>Yesterday's 10-day 99% VaR of a bank is HUF 80 million, the average of the last 60 days is HUF 70 million, and there were 6 exceedances in the last 250 days. What are the capital under the internal model (1996 rule, without SRC) and RWA?</summary>
<div class="ans">6 exceedances: $m_c = 3.5$. $K = \max(80;\ 3.5\cdot 70) = 245$ million HUF. RWA = $12.5\cdot 245 = 3{,}062.5$ million HUF.</div></details>
<details><summary>The same under Basel 2.5, if yesterday's stressed VaR is HUF 150 million and its 60-day average HUF 140 million (m_s = 3)?</summary>
<div class="ans">$K = 245 + \max(150;\ 3\cdot 140) = 245 + 420 = 665$ million HUF; because of stressed VaR the capital grows to more than two and a half times.</div></details>
<details><summary>What is the 97.5% ES of the normal distribution in units of standard deviation, and why was this level chosen?</summary>
<div class="ans">$\varphi(1.96)/0.025 = 0.0584/0.025 = 2.338$, which is almost the same as the 2.326 multiplier of 99% VaR. In the normal case the capital does not change, for a fat-tailed distribution it grows; and ES is a coherent risk measure.</div></details>
<details><summary>The 10-day ES of two independent risk classes: 40 (10-day horizon) and 30 (60-day horizon). What is the liquidity-adjusted ES?</summary>
<div class="ans">$\sqrt{40^2\cdot 10/10 + 30^2\cdot 60/10} = \sqrt{1{,}600 + 5{,}400} = \sqrt{7{,}000} = 83.7$. Without the horizons it would be $\sqrt{40^2 + 30^2} = 50$.</div></details>
<details><summary>What is the difference between the CRR and the CRD, and which one regulates the calculation of the capital requirement for market risk?</summary>
<div class="ans">The CRR is a regulation, directly applicable: it contains the calculation of the capital requirement (Pillar 1). The CRD is a directive that has to be transposed into national law: supervisory procedures, buffers, authorisation.</div></details>
<details><summary>Why did the lecturer say that the internal model is not used in Hungarian practice?</summary>
<div class="ans">Because it is not worth it: after the multiplier of 3 and the addition of stressed VaR, the capital is not substantially smaller than under the standardised approach, while developing, validating, approving and continuously backtesting the model is expensive, and the trading books of Hungarian banks are relatively small.</div></details>
</div>
</section>
`;

  // ---------- 4. Belső modell: visszatesztelés és tőke ----------
  const MC = n => n <= 4 ? 3 : n >= 10 ? 4 : [3.4, 3.5, 3.65, 3.75, 3.85][n - 5];
  function vizIMA(root) {
    const f = frame(root, 'Internal model: 250 days of backtesting, multiplier and capital requirement', 'Simulated trading book; the daily standard deviation of the model fluctuates around HUF 43 million (1-day 99% VaR ≈ HUF 100 million). In million forints.');
    let basel = 1, seed = 3;
    modeButtons(f, ['1996 rule', 'Basel 2.5 (with stressed VaR)'], i => { basel = i; upd(); }, 1);
    const ratio = slider(f.ctr, { label: 'True / model standard deviation', min: 0.8, max: 1.6, step: 0.01, value: 1.0, format: v => n2(v) + '×' }, upd);
    const sfac = slider(f.ctr, { label: 'Stressed VaR / VaR', min: 1, max: 3, step: 0.05, value: 1.8, format: v => n2(v) + '×' }, upd);
    const box = document.createElement('div'); box.className = 'controls';
    const nb = document.createElement('button'); nb.className = 'btn'; nb.textContent = 'New 250-day sample'; nb.addEventListener('click', () => { seed++; upd(); }); box.appendChild(nb); f.ctr.before(box);
    function upd() {
      const g = rng(seed * 7919), N = 250, sd = [], pl = [], v1 = [];
      for (let t = 0; t < N + 60; t++) { const s = 43 * (1 + 0.25 * Math.sin(t / 37) + 0.1 * Math.sin(t / 9)); sd.push(s); v1.push(2.326 * s); pl.push(ratio.value * s * normal(g)); }
      const days = Array.from({ length: N }, (_, i) => i + 60);
      const ex = days.filter(t => pl[t] < -v1[t]), n = ex.length, mc = MC(n), zone = n <= 4 ? 'green' : n <= 9 ? 'yellow' : 'red';
      const last = N + 59, v10 = t => v1[t] * Math.sqrt(10), avg = days.slice(-60).reduce((a, t) => a + v10(t), 0) / 60;
      const sv = t => v10(t) * sfac.value, savg = days.slice(-60).reduce((a, t) => a + sv(t), 0) / 60, ms = 3;
      const K1 = Math.max(v10(last), mc * avg), K2 = basel ? Math.max(sv(last), ms * savg) : 0, K = K1 + K2;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [50, N + 80], label: 'Day', format: n0 }, y: { domain: [-260, 200], label: 'Daily result (HUF million)', format: n0 },
        legend: [{ label: 'Daily P/L', color: C1, point: true }, { label: '−VaR (99%, 1 day)', color: C4 }, { label: `Exceedance (${n})`, color: C2, point: true }],
        series: [{ type: 'points', data: days.map(t => [t, pl[t]]), color: C1, r: 2.2, ring: false, opacity: 0.7, name: 'P/L' }, { type: 'line', data: days.map(t => [t, -v1[t]]), color: C4, width: 2, name: '−VaR' },
          { type: 'points', data: ex.map(t => [t, pl[t]]), color: C2, r: 5, name: 'Exceedance' }, { type: 'hline', value: 0, color: MUTED, dash: '2 4' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>Day ${n0(p[0])}.<br>HUF ${n1(p[1])} million`,
      });
      f.out.innerHTML = `<span>Exceedances: <b>${n}</b> (expected: 2.5) → <b>${zone}</b> zone</span><span>m_c = <b>${n2(mc)}</b></span><span>Capital requirement: <b>HUF ${ft(K)} million</b></span><span>RWA: <b>HUF ${ft(12.5 * K)} million</b></span>`;
      explain(f.calc, null, [
        [`<b>Backtesting.</b> Over 250 days we count how many times the loss was larger than the previous day's 1-day 99% VaR. For a good model the expected number is \\(250\\cdot 1\\% = 2.5\\). Here there were ${n} exceedances, ${zone} zone:`,
          String.raw`n = ${n} \;\Rightarrow\; m_c = ${F(mc, 2)} \quad (0\text{–}4: 3;\ 5: 3.4;\ 6: 3.5;\ 7: 3.65;\ 8: 3.75;\ 9: 3.85;\ \ge 10: 4)`],
        ['<b>The 10-day VaR</b> is \\(\\sqrt{10}\\) times the 1-day VaR with the permission of the regulator. Yesterday\'s value and the average of the last 60 days:',
          String.raw`\text{VaR}_{t-1} = ${F(v1[last], 1)}\cdot\sqrt{10} = ${F(v10(last), 1)}, \qquad \overline{\text{VaR}}_{60} = ${F(avg, 1)}`],
        ['<b>The capital for general market risk</b>: the larger of yesterday\'s VaR and the multiplied average (in a normal market almost always the multiplied average):',
          String.raw`\max\big(${F(v10(last), 1)};\ ${F(mc, 2)}\cdot ${F(avg, 1)}\big) = ${F(K1, 1)}`],
        [basel ? '<b>4. Stressed VaR</b> (Basel 2.5): the same model calibrated to a 12-month stress period, with multiplier \\(m_s = 3\\):' : '<b>4.</b> There is no stressed VaR in the 1996 rule (we leave out the SRC for specific risk here).',
          basel ? String.raw`\max\big(${F(sv(last), 1)};\ 3\cdot ${F(savg, 1)}\big) = ${F(K2, 1)}` : null],
        ['<b>Capital requirement and RWA.</b> With the multiplier of 12.5, market risk is converted into “risk-weighted assets” and can be added to credit risk RWA:',
          String.raw`K = ${F(K1, 1)}${basel ? ` + ${F(K2, 1)}` : ''} = ${F(K, 1)}, \qquad \text{RWA} = 12.5\cdot ${F(K, 1)} = ${FT(12.5 * K)} \text{ million HUF}`],
        ['If the model underestimates the standard deviation (the ratio is above 1), the number of exceedances grows quickly: at a ratio of 1.2 about 6 to 7 exceedances are expected, at 1.4 about 12. The increase in the multiplier “penalises” the underestimation in this way. By chance, 5–6 exceedances can occur with a good model too (type I error).', null],
      ]);
    }
    upd();
  }

  // ---------- 7. ES 97,5% vs VaR 99% ----------
  function vizES(root) {
    const f = frame(root, 'VaR 99% and ES 97.5% for fat-tailed distributions', 'Student-t distribution scaled to unit standard deviation; the tail becomes fatter as the degrees of freedom decrease. The dashed lines are the values of the normal distribution.');
    const nu = slider(f.ctr, { label: 'Degrees of freedom ν', min: 3, max: 30, step: 0.5, value: 5, format: n1 }, upd);
    const cache = {};
    const calc = v => { if (cache[v]) return cache[v]; const sc = Math.sqrt((v - 2) / v);
      const q99 = tq(0.01, v), q975 = tq(0.025, v), es = tpdf(q975, v) * (v + q975 * q975) / (v - 1) / 0.025;
      const es99 = tpdf(q99, v) * (v + q99 * q99) / (v - 1) / 0.01;
      return (cache[v] = { var99: q99 * sc, es975: es * sc, var975: q975 * sc, es99: es99 * sc }); };
    const NU = []; for (let v = 3; v <= 30; v += 0.5) NU.push(v);
    function upd() {
      const v = nu.value, r = calc(v), zN = 2.326, eN = normPdf(1.96) / 0.025;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [3, 30], label: 'Degrees of freedom ν', format: n0 }, y: { domain: [1.8, 3.4], label: 'In units of standard deviation', format: n1 },
        legend: [{ label: 'VaR 99%', color: C1 }, { label: 'ES 97.5%', color: C4 }, { label: 'Normal: 2.326 and 2.338', color: MUTED }],
        series: [{ type: 'line', data: NU.map(x => [x, calc(x).var99]), color: C1, width: 2.5, name: 'VaR 99%' }, { type: 'line', data: NU.map(x => [x, calc(x).es975]), color: C4, width: 2.5, name: 'ES 97.5%' },
          { type: 'hline', value: zN, color: MUTED, dash: '6 4' }, { type: 'hline', value: eN, color: MUTED, dash: '2 4' }, { type: 'vline', value: v, color: MUTED, dash: '3 3' },
          { type: 'points', data: [[v, r.var99]], color: C1, r: 5, name: 'VaR 99%' }, { type: 'points', data: [[v, r.es975]], color: C4, r: 5, name: 'ES 97.5%' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>ν = ${n1(p[0])}<br>${n3(p[1])} σ`,
      });
      f.out.innerHTML = `<span>ν = ${n1(v)}: VaR 99% = <b>${n3(r.var99)} σ</b></span><span>ES 97.5% = <b>${n3(r.es975)} σ</b></span><span>Ratio: <b>${n3(r.es975 / r.var99)}</b> (${n3(eN / zN)} for the normal)</span><span>ES 99% = ${n3(r.es99)} σ</span>`;
      explain(f.calc, null, [
        ['<b>Normal distribution.</b> The 97.5% ES is the average of the 2.5% tail; the 99% VaR is almost the same:', String.raw`\text{ES}_{97.5\%} = \frac{\varphi(1.960)}{0.025} = \frac{0.0584}{0.025} = ${F(eN, 3)}, \qquad \text{VaR}_{99\%} = 2.326`],
        [`<b>Student-t distribution with ν = ${n1(v)} degrees of freedom.</b> We calculate the quantile and the tail average for the t-distribution, then scale by \\(\\sqrt{(\\nu - 2)/\\nu}\\) so that the standard deviation is 1:`,
          String.raw`\text{VaR}_{99\%} = t_{0.99}\sqrt{\tfrac{\nu - 2}{\nu}} = ${F(r.var99, 3)}, \qquad \text{ES}_{97.5\%} = \frac{f_\nu(t_{0.975})}{0.025}\cdot\frac{\nu + t_{0.975}^2}{\nu - 1}\sqrt{\tfrac{\nu - 2}{\nu}} = ${F(r.es975, 3)}`],
        ['<b>The difference.</b> With fat tails, extreme losses pull the 97.5% ES upwards, while the 99% VaR is only one point of the distribution. The capital of portfolios with fat tails therefore grows relatively under the FRTB:',
          String.raw`\frac{\text{ES}_{97.5\%}}{\text{VaR}_{99\%}} = ${F(r.es975 / r.var99, 3)} \quad\text{vs.}\quad ${F(eN / zN, 3)} \text{ (normal)}`],
        [`With ν = ${n1(v)}, the 99% VaR is ${p0(r.var99 / zN - 1)} larger and the 97.5% ES ${p0(r.es975 / eN - 1)} larger than for the normal. VaR is only one point of the distribution, ES is the average of the whole tail, so it reacts more strongly as the tail becomes fatter.`, null],
      ]);
    }
    upd();
  }

  // ---------- 8. Likviditási horizont ----------
  function vizLH(root) {
    const f = frame(root, 'Liquidity-adjusted ES: the effect of the horizons', '10-day ES of five independent risk classes (HUF million). The classes are scaled by their own horizons.');
    const LH = [10, 20, 40, 60, 120], lab = ['10 days (main interest rates, currencies, large shares)', '20 days (small shares, other currencies)', '40 days (IG corporate spreads)', '60 days (HY spreads, volatilities)', '120 days (other credit spreads)'];
    const def = [50, 20, 25, 15, 10];
    const sl = LH.map((h, i) => slider(f.ctr, { label: `ES of the ${h}-day class`, min: 0, max: 80, step: 1, value: def[i], format: n0 }, upd));
    function upd() {
      const e = sl.map(s => s.value), es10 = Math.sqrt(e.reduce((a, x) => a + x * x, 0));
      const cum = LH.map((_, j) => Math.sqrt(e.slice(j).reduce((a, x) => a + x * x, 0)));
      const terms = LH.map((h, j) => j === 0 ? cum[0] ** 2 : (cum[j] * Math.sqrt((LH[j] - LH[j - 1]) / 10)) ** 2);
      const esLA = Math.sqrt(terms.reduce((a, b) => a + b, 0)), es120 = es10 * Math.sqrt(12);
      const mx = Math.max(es120, esLA) * 1.05;
      f.plot.innerHTML = `<div class="dbars">${e.map((x, i) => dbar(lab[i], x * Math.sqrt(LH[i] / 10), mx, `${n0(x)} → ${n1(x * Math.sqrt(LH[i] / 10))}`)).join('')}${dbar('10-day ES, without horizons', es10, mx, n1(es10), true)}${dbar('Liquidity-adjusted ES (FRTB)', esLA, mx, n1(esLA), true)}${dbar('If everything were 120 days', es120, mx, n1(es120))}</div>`;
      f.out.innerHTML = `<span>10-day ES: <b>${n1(es10)}</b></span><span>Liquidity-adjusted: <b>${n1(esLA)}</b> (${n2(esLA / es10)}×)</span>`;
      explain(f.calc, null, [
        ['<b>The 10-day ES</b> with independent classes is the square root of the sum of squares (correlation is 0 here):', String.raw`\text{ES}_{10} = \sqrt{${e.map(x => F(x, 0) + '^2').join(' + ')}} = ${F(es10, 2)}`],
        ['<b>The cascade:</b> \\(\\text{ES}_T(P, j)\\) is the ES if we shock only the classes with a horizon of at least \\(LH_j\\):', String.raw`\text{ES}_T(P, j) = (${cum.map(x => F(x, 1)).join(';\ ')})`],
        ['<b>The liquidity-adjusted ES</b>: every step is scaled by the square root of the difference between the two neighbouring horizons:',
          String.raw`\text{ES} = \sqrt{${F(cum[0], 1)}^2 + ${cum.slice(1).map((c, j) => `\\big(${F(c, 1)}\\sqrt{${LH[j + 1] - LH[j]}/10}\\big)^2`).join(' + ')}} = ${F(esLA, 2)}`],
        ['<b>With independence the same is simpler</b>: every class is scaled by the square root of its own horizon:', String.raw`\text{ES} = \sqrt{\sum_j e_j^2\,\frac{LH_j}{10}} = \sqrt{${e.map((x, i) => `${F(x, 0)}^2\\cdot ${LH[i] / 10}`).join(' + ')}} = ${F(esLA, 2)}`],
        ['The old rule took 10 days for every factor: this can be too much in liquid markets and too little in illiquid ones. If the weight of the portfolio is on illiquid (40–120-day) factors, the FRTB capital grows considerably.', null],
      ]);
    }
    upd();
  }

  // ---------- 9. SBM ----------
  function vizSBM(root) {
    const f = frame(root, 'FRTB SBM: aggregating delta risk (example 1 of the lecture)', 'Weighted sensitivities: HUF 0.25 years 2,985,030; HUF 10 years 58,918,945; EUR 5 years 13,791,274 (in HUF).');
    const rho = slider(f.ctr, { label: 'Correlation within the bucket ρ (HUF 0.25 and 10 years)', min: 0.4, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const gam = slider(f.ctr, { label: 'Correlation across buckets γ (HUF–EUR)', min: 0, max: 1, step: 0.01, value: 0.5, format: p0 }, upd);
    const a = 2985030, b = 58918945, e = 13791274;
    function upd() {
      const r = rho.value, g = gam.value;
      const Kb = x => Math.sqrt(a * a + b * b + 2 * x * a * b), K = (x, y) => { const k = Kb(x); return Math.sqrt(k * k + e * e + 2 * y * k * e); };
      const lo = x => Math.max(2 * x - 1, 0.75 * x), hi = x => Math.min(1, 1.25 * x);
      const sc = [['Low correlation', lo(r), lo(g)], ['Medium (base)', r, g], ['High correlation', hi(r), hi(g)]].map(([l, x, y]) => ({ l, x, y, v: K(x, y) }));
      const best = sc.reduce((m, s) => s.v > m.v ? s : m, sc[0]), mx = (a + b + e) * 1.02;
      const M = v => n2(v / 1e6) + ' M';
      f.plot.innerHTML = `<div class="dbars">${dbar('Sum of weighted sensitivities (ρ = 1)', a + b + e, mx, M(a + b + e))}${sc.map(s => dbar(`${s.l}: ρ = ${p1(s.x)}, γ = ${p1(s.y)}`, s.v, mx, M(s.v), s === best)).join('')}${dbar('If there were no correlation (ρ = γ = 0)', Math.sqrt(a * a + b * b + e * e), mx, M(Math.sqrt(a * a + b * b + e * e)))}</div>`;
      f.out.innerHTML = `<span>HUF bucket K_b = <b>HUF ${ft(Kb(r))}</b></span><span>Delta risk (medium) = <b>HUF ${ft(sc[1].v)}</b></span><span>Capital requirement (max) = <b>HUF ${ft(best.v)}</b> (${best.l.toLowerCase()})</span>`;
      explain(f.calc, null, [
        ['<b>The forint bucket</b>: the two forint sensitivities are aggregated with the maturity correlation. The formula of the correlation is \\(\\max(e^{-0.03\\cdot 9.75/0.25}; 40\\%) = \\max(0.31; 0.4) = 40\\%\\):',
          String.raw`K_{\text{HUF}} = \sqrt{${FT(a)}^2 + ${FT(b)}^2 + 2\cdot ${F(r, 2)}\cdot ${FT(a)}\cdot ${FT(b)}} = ${FT(Kb(r))}`],
        ['<b>Delta risk</b>: the two currency buckets (HUF, EUR) with correlation \\(\\gamma\\):',
          String.raw`\sqrt{${FT(Kb(r))}^2 + ${FT(e)}^2 + 2\cdot ${F(g, 2)}\cdot ${FT(Kb(r))}\cdot ${FT(e)}} = ${FT(sc[1].v)}`],
        ['<b>Low and high correlation scenarios</b>: \\(\\rho^{\\text{low}} = \\max(2\\rho - 1; 0.75\\rho)\\), \\(\\rho^{\\text{high}} = \\min(1; 1.25\\rho)\\), and similarly for \\(\\gamma\\):',
          String.raw`\text{low: } ${FT(sc[0].v)}, \qquad \text{high: } ${FT(sc[2].v)}`],
        ['<b>The capital requirement</b> is the maximum of the three scenarios:', String.raw`K = \max(${FT(sc[0].v)};\ ${FT(sc[1].v)};\ ${FT(sc[2].v)}) = ${FT(best.v)} \text{ HUF}`],
        ['The table of the lecture gives the same for the medium scenario (HUF 60,175,180 and 68,125,942); for the low and high scenarios it reports HUF 66,455,832 and 70,097,039, which differ slightly from the values calculated with the formulas above (probably because of rounding or a detailed rule). Because every position is long (sensitivities of the same sign), the high correlation is the worst here; for a book with mixed signs it can also be the low one.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t06'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        mc: ['Multiplier (m_c)', 'The regulatory multiplier of the internal model VaR: at least 3, at most 4 depending on the backtesting exceedances (1.5 + add-on under the FRTB).'],
        ms: ['Multiplier (m_s)', 'The multiplier of stressed VaR, at least 3.'], K: ['Capital requirement (K)', 'The minimum own funds to be held for the given risk under the regulation.'],
        RWA: ['RWA', 'Risk-weighted assets; for market risk 12.5 × capital requirement.'], LH: ['Liquidity horizon (LH)', '10, 20, 40, 60 or 120 days under the FRTB.'],
        WS: ['Weighted sensitivity (WS)', 'WS_k = RW_k · s_k: the sensitivity multiplied by the risk weight.'], Kb: ['Bucket requirement (K_b)', 'The capital aggregated within a bucket (for example the interest rate risk of one currency).'],
        rho: ['ρ (within a bucket)', 'The correlation between risk factors within a bucket.'], gam: ['γ (across buckets)', 'The correlation between two buckets in the SBM.'],
        ES: ['Expected shortfall (ES)', 'The average of the losses worse than VaR; at the 97.5% level in the FRTB.'], nu: ['Degrees of freedom (ν)', 'The parameter of the Student-t distribution; smaller ν: fatter tail.'],
        T: ['T', 'Base horizon, 10 days.'], sVaR: ['Stressed VaR (sVaR)', 'The VaR model calibrated to a 12-month stress period.'],
      },
      symbols: [
        [String.raw`m_c`, 'mc'], [String.raw`m_s`, 'ms'], [String.raw`K_b`, 'Kb'], [String.raw`K_\{\\text\{[^}]*\}\}`, 'K'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'],
        [String.raw`\\text\{RWA\}`, 'RWA'], [String.raw`LH_(?:j|\{j - 1\}|\{j-1\})`, 'LH'], [String.raw`WS_(?:k|l)`, 'WS'], [String.raw`\\rho(?:_\{kl\})?(?:\^\{\\text\{[^}]*\}\})?`, 'rho'],
        [String.raw`\\gamma(?:_\{bc\})?`, 'gam'], [String.raw`\\text\{ES\}`, 'ES'], [String.raw`\\nu(?![A-Za-z])`, 'nu'], [String.raw`\\text\{sVaR\}`, 'sVaR'],
      ],
      terms: [
        ['trading book', 'Trading book', 'Positions held with trading intent; market risk capital applies to them.'], ['banking book', 'Banking book', 'Loans, securities held to maturity; credit risk capital.'],
        ['internal model', 'Internal model (IMA)', 'The bank\'s own, approved VaR/ES model for market risk capital.'], ['standardised approach', 'Standardised approach', 'Capital calculated with weights and a formula prescribed by the regulator.'],
        ['stressed VaR', 'Stressed VaR', 'VaR calibrated to a 12-month stress period (Basel 2.5).'], ['FRTB', 'FRTB', 'Fundamental Review of the Trading Book: the fundamental review of the rules for the trading book (2016, 2019).'],
        ['liquidity horizon', 'Liquidity horizon', 'The time in which the position can be closed even under stress: 10–120 days.'], ['visszatesztel', 'Backtesting', 'Comparing VaR forecasts with actual results.'],
        ['CRR', 'CRR', 'Regulation 575/2013/EU: the directly applicable rules of the capital requirement (CRR2: 2019/876, CRR3: 2024/1623).'], ['CRD', 'CRD', 'Capital Requirements Directive: to be transposed into national law (Hpt.).'],
        ['EBA', 'EBA', 'European Banking Authority: technical standards, reporting templates.'], ['IRB', 'IRB', 'Internal ratings-based approach to credit risk (PD, LGD, EAD).'],
        ['own funds', 'Own funds', 'CET1 + AT1 + Tier 2: the bank\'s own resources for covering losses.'], ['capital adequacy', 'Capital adequacy', 'Own funds / RWA ≥ 8% (plus buffers).'],
        ['output floor', 'Output floor', 'RWA calculated with internal models cannot be smaller than 72.5% of the standardised value.'], ['sensitivities-based', 'Sensitivities-based method (SBM)', 'The standardised approach of the FRTB: aggregating weighted delta, vega and curvature sensitivities.'],
        ['non-modellable', 'Non-modellable risk factor (NMRF)', 'A factor with few real prices; capital has to be held for it with a stress scenario.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizIMA(c.querySelector('#viz-ima')); vizES(c.querySelector('#viz-es')); vizLH(c.querySelector('#viz-lh')); vizSBM(c.querySelector('#viz-sbm'));
      wireJumps(c);
    },
  };
})();
