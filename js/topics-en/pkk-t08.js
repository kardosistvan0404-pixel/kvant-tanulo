/* English version of js/topics/pkk-t08.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);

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

  // ---------- Az IRB tőkefüggvény (CRR 153–154. cikk, Hull 25.8) ----------
  const G999 = normInv(0.999);
  const mix = (pd, k, lo, hi) => { const w = (1 - Math.exp(-k * pd)) / (1 - Math.exp(-k)); return lo * w + hi * (1 - w); };
  const CLS = [
    { nm: 'Corporate', sh: 'corporate', R: pd => mix(pd, 50, 0.12, 0.24), ma: true, lgd: 0.45, floor: 0.0003 },
    { nm: 'SME (sales S)', sh: 'SME', R: (pd, S) => mix(pd, 50, 0.12, 0.24) - 0.04 * (1 - (Math.min(50, Math.max(5, S)) - 5) / 45), ma: true, lgd: 0.45, floor: 0.0003 },
    { nm: 'Residential mortgage', sh: 'mortgage', R: () => 0.15, ma: false, lgd: 0.25, floor: 0.0003 },
    { nm: 'Revolving retail', sh: 'revolving', R: () => 0.04, ma: false, lgd: 0.45, floor: 0.0003 },
    { nm: 'Other retail', sh: 'other retail', R: pd => mix(pd, 35, 0.03, 0.16), ma: false, lgd: 0.45, floor: 0.0003 },
  ];
  const bM = pd => Math.pow(0.11852 - 0.05478 * Math.log(pd), 2);
  const wcdr = (pd, R, q = 0.999) => normCdf((normInv(pd) + Math.sqrt(R) * normInv(q)) / Math.sqrt(1 - R));
  function irb(ci, pd, lgd, M, S) {
    const c = CLS[ci], R = c.R(pd, S), W = wcdr(pd, R), b = bM(pd), MA = c.ma ? (1 + (M - 2.5) * b) / (1 - 1.5 * b) : 1;
    const K = lgd * (W - pd) * MA; return { R, W, b, MA, K, RW: 12.5 * K };
  }
  // Vasicek-eloszlás: a nagy portfólió nemteljesítési rátájának sűrűsége
  const vasDens = (x, pd, R) => { const z = normInv(x), a = normInv(pd); return Math.sqrt((1 - R) / R) * Math.exp(0.5 * z * z - Math.pow(Math.sqrt(1 - R) * z - a, 2) / (2 * R)); };

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    b1: { w: 900, h: 300, aria: 'Basel I: calculating risk-weighted assets',
      nodes: { A: party(120, 50, 'On-balance-sheet asset', 'loan, bond, mortgage', 'me', 210), O: party(120, 150, 'Off-balance-sheet item', 'guarantee, credit line', 'me', 210), D: party(120, 250, 'OTC derivative', 'swap, forward, option', 'me', 210),
        CF: party(400, 150, 'Credit equivalent', 'conversion factor (CF)', 'ccp', 210), CE: party(400, 250, 'Credit equivalent', 'max(V, 0) + a·L', 'ccp', 210),
        W: party(640, 150, 'Risk weight', '0%, 20%, 50%, 100%', 'mkt', 180), R: party(820, 150, 'RWA', 'Σ weight × amount', 'bank', 120) },
      edges: [{ from: 'A', to: 'W', color: 'c1' }, { from: 'O', to: 'CF', color: 'c1' }, { from: 'D', to: 'CE', color: 'c1' }, { from: 'CF', to: 'W', color: 'c1' }, { from: 'CE', to: 'W', color: 'c1' }, { from: 'W', to: 'R', color: 'c3' }],
      caption: 'The Cooke ratio (1988): own funds / RWA ≥ 8%. On-balance-sheet assets receive a weight directly; off-balance-sheet items are first turned into a “credit equivalent” with a conversion factor, and derivatives with the current exposure + add-on method (CEM). The weight depends only on the type of the counterparty (OECD government 0%, OECD bank 20%, mortgage 50%, company 100%).' },
    irb: { w: 900, h: 300, aria: 'The inputs of the IRB capital function',
      nodes: { PD: party(110, 45, 'PD', 'always estimated by the bank', 'bank', 180), LGD: party(110, 115, 'LGD', 'F-IRB: 45%; A-IRB: bank', 'mkt', 180), M: party(110, 185, 'M (maturity)', 'F-IRB: 2.5 years; A-IRB: bank', 'mkt', 180), EAD: party(110, 255, 'EAD', 'F-IRB: CF; A-IRB: bank', 'mkt', 180),
        T: party(450, 100, 'Capital function', 'Vasicek, 99.9%, 1 year', 'ccp', 200), R: party(450, 215, 'Correlation R', 'regulatory formula, depends on PD', '', 220), K: party(760, 255, 'K and RWA', 'RWA = 12.5 · K · EAD', 'me', 200) },
      edges: [{ from: 'PD', to: 'T', color: 'c1' }, { from: 'LGD', to: 'T', color: 'c1' }, { from: 'M', to: 'T', color: 'c1' }, { from: 'EAD', to: 'K', color: 'c1' }, { from: 'R', to: 'T', color: 'c4' }, { from: 'T', to: 'K', color: 'c3' }],
      caption: 'The IRB capital function is fixed by law; the bank “only” supplies the parameters. In foundation IRB (F-IRB) only PD is the bank\'s own estimate, while LGD, the credit conversion factor and the maturity are supervisory values; in advanced IRB (A-IRB) all four are the bank\'s own. For retail exposures there is no foundation approach: the bank estimates PD, LGD and CF. The correlation is given by the regulator for each asset class, mostly as a function of PD.' },
    gar: { w: 860, h: 230, aria: 'Guarantee: substitution of the risk weight',
      nodes: { B: party(120, 115, 'Bank', 'lender', 'me', 140), D: party(440, 50, 'Debtor', 'BBB, weight 100%', 'mkt', 180), G: party(440, 185, 'Guarantor', 'AA, weight 20%', 'bank', 200), R: party(750, 115, 'Risk weight', '20% on the covered part', 'ccp', 180) },
      edges: [{ from: 'B', to: 'D', label: 'loan', color: 'c1' }, { from: 'G', to: 'B', label: 'guarantee', color: 'c3' }, { from: 'D', to: 'R', color: 'c2', dash: '5 4' }, { from: 'G', to: 'R', color: 'c3' }],
      caption: 'The substitution principle: the risk weight of the guarantor applies to the guaranteed part. This overestimates the risk, because there is a loss only if both the debtor and the guarantor default (double default); Basel II therefore allows, as an alternative, (0.15 + 160·PD_guarantor) times the capital without the guarantee.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 8</p>
  <h1>Basel I, Basel II and the capital requirement for credit risk</h1>
  <p class="hero-lead">The largest part of a bank's capital requirement comes from credit risk. This topic shows how the simple weighting of 1988 (Basel I) became a risk-sensitive capital function based on PD, LGD and EAD (Basel II IRB), where this function comes from (Vasicek model, 99.9% VaR), and what the capital of a corporate loan or a mortgage means in practice.</p>
  <div class="hero-formula">$$K = \htmlClass{c-beta}{\text{LGD}}\cdot\Big[N\Big(\frac{N^{-1}(\text{PD}) + \sqrt{R}\,N^{-1}(0.999)}{\sqrt{1 - R}}\Big) - \text{PD}\Big]\cdot \text{MA}, \qquad \htmlClass{c-prem}{\text{RWA} = 12.5\cdot K\cdot\text{EAD}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>loss given default</span><span><i class="c-prem-bg"></i>risk-weighted assets</span></div>
  </div>
  <ol class="story">
    <li><a href="#t8-bazel1"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="44" width="18" height="12" fill="currentColor"/><rect x="36" y="38" width="18" height="18" fill="currentColor"/><rect x="62" y="28" width="18" height="28" fill="currentColor"/><rect x="88" y="10" width="18" height="46" fill="var(--hero-accent)"/></svg><b>1. Basel I</b><span>4 weights, 8%</span></a></li>
    <li><a href="#t8-sztenderd"><svg viewBox="0 0 120 64" aria-hidden="true"><text x="10" y="40" font-size="20" fill="currentColor" font-weight="700">AA</text><text x="48" y="40" font-size="20" fill="currentColor" font-weight="700">A</text><text x="72" y="40" font-size="20" fill="var(--hero-accent)" font-weight="700">BBB</text></svg><b>2. Standardised</b><span>external rating</span></a></li>
    <li><a href="#t8-irb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 20, 60 12, 112 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H112" stroke="currentColor" stroke-width="1.5"/></svg><b>3. IRB</b><span>capital function</span></a></li>
    <li><a href="#t8-vasicek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 20 56, 26 10, 40 10 C 56 10, 70 50, 112 54" stroke="currentColor" stroke-width="2" fill="none"/><path d="M92 54 L92 30" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>4. Vasicek</b><span>99.9% VaR</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t8-hatter">Theory</a><a href="#t8-bazel1">Basel I</a><a href="#t8-bazel2">Basel II</a><a href="#t8-sztenderd">Standardised approach</a><a href="#t8-parameterek">PD, LGD, EAD, M</a> <a href="#t8-irb">IRB capital function</a><a href="#t8-vasicek">Vasicek model</a><a href="#t8-osszevetes">Three eras</a><a href="#t8-el">EL and provisions</a><a href="#t8-bazel3">Basel III, CRR3</a> <a href="#t8-folyamat">Process</a><a href="#t8-hibak">Mistakes</a><a href="#t8-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t8-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Credit risk</b><i>non-performance of the counterparty</i><p>According to the lecture (MNB definition), the danger of a loss because contractual partners do not perform, or do not perform as the contract requires. Its types: lending risk (loan, guarantee), counterparty risk (the counterparty of a derivative), issuer risk (the issuer of a bond or share), settlement risk.</p></div>
  <div><b>Default</b><i>non-performance</i><p>The counterparty does not perform as contracted. For a security: it does not pay by the deadline (possibly after a grace period). For a loan the Basel definition (CRR Article 178) is looser: a material delay of more than 90 days, or it is unlikely that the debtor will pay without the realisation of collateral.</p></div>
  <div><b>PD</b><i>probability of default</i><p>The probability that the debtor defaults within a given horizon (1 year in the regulation). According to the lecture it is the first risk factor of credit risk. Topics 9–10 give the details of its estimation (historical, CDS spread, Merton).</p></div>
  <div><b>LGD</b><i>loss given default</i><p>The proportion of the exposure lost in the event of default: $\text{LGD} = 1 - \text{recovery rate}$. The recovery comes from collection and from selling the collateral. According to Hull's data, the average LGD of a senior unsecured bond is about 63%.</p></div>
  <div><b>EAD</b><i>exposure at default</i><p>The total claim expected to be outstanding at the moment of default. For a loan it is mostly the outstanding principal plus the part of the undrawn credit line expected to be drawn; for a derivative it has to be modelled (the future positive market value, Topic 12).</p></div>
  <div><b>M</b><i>effective maturity</i><p>The remaining effective maturity of the exposure in years (weighted by cash flows, similar to a duration). With a longer maturity there is a greater chance that the quality of the debtor deteriorates, so more capital is needed; the base value is 2.5 years.</p></div>
  <div><b>Expected loss</b><i>EL</i><p>$\text{EL} = \text{PD}\cdot\text{LGD}\cdot\text{EAD}$: the average, “foreseeable” loss. The bank covers it in pricing (interest margin) and in impairment (provisions), not in capital.</p></div>
  <div><b>Unexpected loss</b><i>UL</i><p>The difference between a high quantile of the loss (VaR) and the expected loss. This is what capital has to cover: in the IRB approach, the 99.9% one-year loss minus EL.</p></div>
  <div><b>Risk weight and RWA</b><i>risk weight</i><p>The risk weight (RW) is the percentage by which we multiply the exposure; the weighted amount is the RWA. The capital requirement is 8% of RWA, so a loan with a weight of 100% ties up capital of 8%.</p></div>
  <div><b>Credit conversion factor</b><i>CF</i><p>The proportion that turns an off-balance-sheet item (guarantee, undrawn credit line) into its on-balance-sheet equivalent: how much of it is expected to become a real exposure by the time the debtor defaults.</p></div>
  <div><b>External credit rating agency</b><i>ECAI</i><p>A recognised credit assessment institution (S&P, Moody's, Fitch). The standardised approach maps their ratings to six credit quality steps (CQS 1–6) and assigns a weight to each.</p></div>
  <div><b>Credit risk mitigation</b><i>CRM</i><p>Recognition of collateral, guarantees, credit derivatives and netting in the capital calculation: the covered part receives a smaller weight, or reduces the exposure or the LGD.</p></div>
</div>

<h3>A little history</h3>
<p>The Basel Committee on Banking Supervision (BCBS) has worked since 1974 within the organisation of the Bank for International Settlements (BIS, “the bank of central banks”, 1930). In the 1980s the capital of international banks fell dangerously (the Latin American debt crisis), and the different rules of the countries gave a competitive advantage to banks with looser regulation. The <b>Basel Capital Accord of 1988</b> (Basel I) became the common minimum of the 12 member countries; its key is the <b>Cooke ratio</b>, named after Peter Cooke of the Bank of England: own funds must be at least 8% of risk-weighted assets. According to Hull, although many criticised it for being too simple, it was a huge achievement: from then on banks measured and managed their risks regularly.</p>
<p>Its weakness soon became clear: in the words of the lecture it is “not risk-sensitive”, uses ad hoc weights, is a “Soviet razor” (one size fits all), and deals only with credit risk. The loan of an AAA company and that of a company on the brink of bankruptcy received the same 100% weight, which encouraged regulatory arbitrage: banks securitised the good loans and kept the risky ones. <b>Basel II</b> (consultation in 1999, final text in 2004, in the EU from 2007–2008) therefore offers a choice: the <b>standardised approach</b> ties the weight to external ratings, and the <b>internal ratings-based (IRB)</b> approach uses the bank's own PD (and LGD, EAD) estimates in a capital function with a VaR logic. The mathematics of the function is built on the work of Vasicek (1987, 2002) and Gordy (2003).</p>
<div class="deal" data-deal="b1"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Capital is needed for the unexpected loss</strong><p>The expected loss is covered by pricing and provisions. Capital is needed for the loss of rare, bad years: in the IRB approach, for the loss that occurs once in a thousand years (99.9%).</p></div>
  <div class="tile t2"><strong>Risk sensitivity</strong><p>In Basel I the weight depended only on the type of the counterparty. In Basel II it depends on the rating (standardised) or on PD, LGD and maturity (IRB): a better debtor ties up less capital.</p></div>
  <div class="tile t3"><strong>One common factor</strong><p>The IRB function assumes that defaults are linked by a single common factor (the state of the economy). In a bad year many debtors default at the same time, and this is what the correlation measures.</p></div>
</div>

<details class="derive"><summary>Derivation: the Vasicek model and the IRB capital function (based on slides 25–26 of the lecture)</summary>
<p><b>1. Merton-type default model.</b> A company defaults if the value of its assets does not cover its debt at the maturity of the loan (Topic 10). Standardising the asset return: default occurs if $R_i < Z_i$, where $Z_i$ is a threshold.</p>
<p><b>2. One-factor model.</b> The standardised asset return of the $i$-th company is the sum of a common (systematic) and an idiosyncratic factor:</p>
$$R_i = \sqrt{w}\,X + \sqrt{1 - w}\,\varepsilon_i, \qquad X, \varepsilon_i \sim N(0, 1) \text{ independent}$$
<p>Then $R_i$ is also standard normal, and the correlation of the asset returns of two companies is $w$ ($R$ in the Basel texts, $\rho$ in Hull). $X$ is the state of the economy, for example the return on the whole market.</p>
<p><b>3. The threshold from the PD.</b> Since $\text{PD}_i = P(R_i < Z_i) = N(Z_i)$, the threshold is $Z_i = N^{-1}(\text{PD}_i)$.</p>
<p><b>4. Conditional PD.</b> If we know the value of the common factor, the probability of default is:</p>
$$P(R_i < Z_i \mid X) = N\!\left(\frac{N^{-1}(\text{PD}_i) - \sqrt{w}\,X}{\sqrt{1 - w}}\right)$$
<p><b>5. The worst case.</b> Bad years are the low values of $X$. Once in a thousand years $X \le N^{-1}(0.001) = -N^{-1}(0.999) = -3.09$. Substituting this we obtain the “worst case default rate” (WCDR):</p>
$$\text{WCDR} = N\!\left(\frac{N^{-1}(\text{PD}) + \sqrt{w}\,N^{-1}(0.999)}{\sqrt{1 - w}}\right)$$
<p><b>6. Infinitely granular portfolio (Gordy, 2003).</b> If every single loan is negligible compared with the portfolio, by the law of large numbers the loss for a given $X$ equals its conditional expected value: $L(X) = \sum \text{EAD}_i\cdot\text{LGD}_i\cdot P_i(X)$. The 99.9% VaR is therefore simply the weighted sum of the WCDRs of the loans, and, most importantly, <b>the capital of the portfolio can be added up loan by loan</b> (it is portfolio invariant). This is why a separate capital can be calculated for every loan.</p>
<p><b>7. Capital = VaR − EL.</b> The expected loss ($\text{PD}\cdot\text{LGD}\cdot\text{EAD}$) is covered by provisions, so the capital requirement per loan is $\text{EAD}\cdot\text{LGD}\cdot(\text{WCDR} - \text{PD})$, multiplied by the maturity adjustment ($\text{MA}$).</p>
<p><b>8. The maturity adjustment.</b> The one-year model sees only defaults; for a longer loan it is also a loss if the debtor is downgraded (the market value of the loan falls). This is handled by a factor from a KMV-based calibration: $\text{MA} = \frac{1 + (M - 2.5)\,b}{1 - 1.5\,b}$, $b = (0.11852 - 0.05478\ln\text{PD})^2$. For $M = 1$ year, $\text{MA} = 1$.</p>
</details>

<h3>The assumptions of the Basel II IRB model, and why they are needed</h3>
<div class="assume">
<p><b>1. A single common risk factor drives defaults (one-factor model).</b> This makes it possible to calculate capital loan by loan and add it up, regardless of what else is in the portfolio. If in reality there are several factors (industries, regions), the model underestimates the risk of a concentrated portfolio; this is handled by Pillar 2 (concentration risk).</p>
<p><b>2. The portfolio is infinitely granular.</b> Every loan is small compared with the whole, so the idiosyncratic (not common) risk is diversified away. A bank with a few giant debtors bears more risk than the function shows; this is why there are large exposure limits (one group of clients at most 25% of capital).</p>
<p><b>3. Asset returns are normally distributed (Gaussian copula).</b> The normal distribution has a thin tail, and it may underestimate joint defaults (tail dependence). The 99.9% level and the conservative correlations partly offset this.</p>
<p><b>4. The correlation is given by the regulator and decreases with PD.</b> The fate of large companies of good quality depends more on the economy as a whole, that of worse ones is more idiosyncratic. Banks may not estimate their own correlation, because it is hard to measure reliably and the room for manoeuvre would be too large.</p>
<p><b>5. LGD is fixed and independent of the common factor.</b> In reality the value of collateral also falls in bad years (LGD and PD rise together). This is why a “downturn” LGD has to be estimated in the advanced approach.</p>
<p><b>6. The expected loss is covered by pricing and provisions, capital covers only the unexpected part.</b> If provisions are smaller than the expected loss, the shortfall is deducted from capital (section 8). This ensures that the total loss (EL + UL) is covered.</p>
</div>
</section>

<section class="sec" id="t8-bazel1">
<h2><span class="num">1</span>Basel I (1988): the Cooke ratio</h2>
<p>The lecture sums up the logic of Basel I like this: “Behind every 100 units of risk there should be at least 8 units of own funds.” Risk is measured by risk-weighted assets, where the weight depends only on the type of the counterparty. In the example of the lecture, HUF 100 million of government bonds means a risk of 0, 100 million of interbank claims 20, 100 million of loans secured by residential property 50, 100 million of corporate loans 100 million, and a guarantee of 100 million means 50 or 100 million.</p>
<table class="t"><tr><th>Weight</th><th>Asset category (Hull, Table 25.1)</th></tr>
<tr><td>0%</td><td>cash, gold bullion, bonds of OECD governments, insured residential mortgages</td></tr>
<tr><td>20%</td><td>claims on OECD banks and OECD public sector entities (for example a municipality)</td></tr>
<tr><td>50%</td><td>uninsured residential mortgage loans</td></tr>
<tr><td>100%</td><td>everything else: corporate bonds and loans, debt of developing countries, non-OECD banks</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Cooke ratio</span>$$\frac{\text{own funds}}{\sum_i w_i L_i + \sum_j w_j^* C_j} \ge 8\%$$<p>$L_i$ is the on-balance-sheet item, $C_j$ the credit equivalent of off-balance-sheet and derivative items, $w$ the weight. At least half of the capital should be Tier 1.</p></div>
  <div class="fcard"><span class="flabel">Derivatives (CEM)</span>$$C = \max(V, 0) + a\cdot L$$<p>Current exposure (if the counterparty defaults today, we lose the positive market value) plus an add-on for its future growth: $a$ is a percentage that depends on the maturity and the type of the product (interest rate 0–1.5%, FX 1–7.5%, equity 6–10%).</p></div>
  <div class="fcard"><span class="flabel">Netting (1995)</span>$$C = \max\Big(\sum V_i, 0\Big) + (0.4 + 0.6\cdot\text{NRR})\sum a_i L_i$$<p>$\text{NRR}$ is the ratio of the net to the gross current exposure. At least 40% of the add-on remains, because future exposure can grow even after netting.</p></div>
</div>
<p>Hull's Example 25.1: the assets of a bank are 100 million dollars of corporate loans, 10 million of OECD government bonds and 50 million of residential mortgages. RWA is $1.0\cdot 100 + 0\cdot 10 + 0.5\cdot 50 = 125$ million, the minimum capital is 10 million dollars. In the chart below you can go through Hull's Example 25.4 (three derivatives with one OECD bank), with and without netting.</p>
<div class="viz" id="viz-net"></div>
</section>

<section class="sec" id="t8-bazel2">
<h2><span class="num">2</span>Basel II: three pillars and a choice of methods</h2>
<p>The three pillars of Basel II (Topic 6): Pillar 1 is the minimum capital requirement (for credit, market and operational risk), Pillar 2 is the supervisory review (the bank's own calculation of its capital needs, ICAAP, and the supervisor's SREP), Pillar 3 is public disclosure. According to the lecture, the point is the choice: the “standardised methods” are not based on actual risk measurement but on regulatory weights (this is “the survival of Basel I”), whereas the “advanced methods” are based on actual risk measurement, on VaR: “this is the real Basel II”, and they need supervisory approval.</p>
<table class="t"><tr><th>Risk</th><th>Simple method</th><th>Advanced method</th></tr>
<tr><td>Credit risk</td><td>standardised: external rating → weight</td><td>IRB: foundation (F-IRB) and advanced (A-IRB), capital function</td></tr>
<tr><td>Market risk</td><td>standardised (Topic 7)</td><td>internal VaR model (Topic 6)</td></tr>
<tr><td>Operational risk</td><td>basic indicator (BIA), standardised (TSA)</td><td>advanced measurement approach (AMA, Topic 13)</td></tr></table>
<table class="t"><tr><th>Who estimates it?</th><th>PD</th><th>LGD</th><th>EAD (CF)</th><th>M</th></tr>
<tr><td>Foundation IRB (F-IRB): sovereign, institution, corporate</td><td>bank</td><td>supervisor: 45% senior, 75% subordinated</td><td>supervisor</td><td>supervisor: 2.5 years</td></tr>
<tr><td>Advanced IRB (A-IRB): sovereign, institution, corporate</td><td>bank</td><td>bank</td><td>bank</td><td>bank</td></tr>
<tr><td>Retail (only one kind of IRB)</td><td>bank</td><td>bank</td><td>bank</td><td>no maturity adjustment</td></tr></table>
<div class="deal" data-deal="irb"></div>
</section>

<section class="sec" id="t8-sztenderd">
<h2><span class="num">3</span>The standardised approach</h2>
<p>According to the lecture, the standardised approach is “not subject to approval, a simpler methodology (carrying Basel I forward), driven by many legal provisions, and reflects the institution's own risks less”. Its two key parameters are the rating of the external rating agency (ECAI) and the risk weight assigned to the rating category. CRR Article 112 defines exposure classes and gives the weight for each class. One peculiarity is that real estate is not collateral here but an exposure class.</p>
<table class="t"><tr><th>Exposure class (CRR)</th><th>Example (lecture)</th><th>Typical weight</th></tr>
<tr><td>Central government, central bank (Article 114)</td><td>holdings of government bonds</td><td>0% (in domestic currency)</td></tr>
<tr><td>Regional government, local authority (115)</td><td>municipal bond</td><td>100%, 20% in domestic currency</td></tr>
<tr><td>Public sector entity (116)</td><td>school, university, public foundation</td><td>state 0%, municipal 100%</td></tr>
<tr><td>Multilateral development bank, international organisation (117–118)</td><td>EBRD; EU, IMF, BIS</td><td>0%</td></tr>
<tr><td>Institution (119–121)</td><td>credit institutions, investment firms</td><td>20% (with restrictions), 100%</td></tr>
<tr><td>Corporate (122)</td><td>residual class: whatever does not belong elsewhere</td><td>100% (20–150% depending on the rating)</td></tr>
<tr><td>Retail (123)</td><td>private individual, SME; at most EUR 1 million per group of clients, granular portfolio</td><td>75%</td></tr>
<tr><td>Secured by real estate (124)</td><td>residential property, commercial property</td><td>35%, illetve 50%</td></tr>
<tr><td>In default (127)</td><td>more than 90 days past due, unlikely to pay</td><td>100–150%</td></tr>
<tr><td>Particularly high risk (128)</td><td>venture capital investment, private equity, speculative real estate financing</td><td>150%</td></tr></table>
<p>For a rated counterparty the rating gives the weight (Hull, Table 25.4, Basel II):</p>
<table class="t"><tr><th></th><th>AAA–AA−</th><th>A+–A−</th><th>BBB+–BBB−</th><th>BB+–BB−</th><th>B+–B−</th><th>Below B−</th><th>Unrated</th></tr>
<tr><td>Government</td><td>0%</td><td>20%</td><td>50%</td><td>100%</td><td>100%</td><td>150%</td><td>100%</td></tr>
<tr><td>Bank</td><td>20%</td><td>50%</td><td>50%</td><td>100%</td><td>100%</td><td>150%</td><td>50%</td></tr>
<tr><td>Company</td><td>20%</td><td>50%</td><td>100%</td><td>100%</td><td>150%</td><td>150%</td><td>100%</td></tr></table>
<p>An interesting consequence (Hull): it is better for a weak company to have no rating (100%) than to have a bad one (150%). Off-balance-sheet items have to be converted with a conversion factor (CF), and according to the lecture the capital requirement of SME exposures is reduced by an <b>SME factor of 0.7619</b> (CRR Article 501; $0.7619 = 1/1.3125$, it offset the increase caused by the capital buffer).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Collateral: simple approach</span>$$\text{RWA} = w_{\text{coll}}\cdot C + w_{\text{cpty}}\cdot(E - C)$$<p>The covered part receives the weight of the issuer of the collateral (at least 20%). Hull's Example 25.6: an exposure of 80 million to a B+ counterparty (150%), with 70 million of A-rated bonds as collateral (50%): $0.5\cdot 70 + 1.5\cdot 10 = 50$ million.</p></div>
  <div class="fcard"><span class="flabel">Collateral: comprehensive approach</span>$$E^* = E(1 + H_e) - C(1 - H_c - H_{fx})$$<p>Haircuts on the exposure and on the collateral, and the weight of the counterparty on the remainder. The same example with haircuts of +10% and −15%: $1.1\cdot 80 - 0.85\cdot 70 = 28.5$ million, RWA $= 1.5\cdot 28.5 = 42.75$ million.</p></div>
  <div class="fcard"><span class="flabel">Guarantee</span>$$w_{\text{covered}} = w_{\text{guarantor}}$$<p>The guaranteed part receives the weight of the guarantor (substitution). The diagram below shows this.</p></div>
</div>
<div class="deal" data-deal="gar"></div>
</section>

<section class="sec" id="t8-parameterek">
<h2><span class="num">4</span>The risk parameters: PD, LGD, EAD, M</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">PD: probability of default</span>$$\text{PD} = P(\text{default within 1 year})$$<p>In the IRB approach the bank always estimates it, with a rating system: it sorts the debtors into grades (financial ratios, behaviour, industry), then assigns a long-run average default rate to each grade (at least 5 years of data). Floor: 0.03% (0.05% in CRR3).</p></div>
  <div class="fcard"><span class="flabel">LGD: loss given default</span>$$\text{LGD} = 1 - \frac{\text{present value of recoveries}}{\text{EAD}}$$<p>From collection (workout) data: the amounts received after default, discounted, less the costs of collection. It has to be estimated for a bad economic period (downturn LGD). Hull: senior secured bond 48%, unsecured 63%, subordinated 69%.</p></div>
  <div class="fcard"><span class="flabel">EAD: exposure</span>$$\text{EAD} = \text{drawn} + \text{CF}\cdot\text{undrawn line}$$<p>For a loan it is “given”: the outstanding principal. For a credit line we have to estimate how much the debtor draws before default (companies in trouble typically exhaust their lines). For a derivative it has to be modelled (Topic 12, SA-CCR).</p></div>
  <div class="fcard"><span class="flabel">M: effective maturity</span>$$M = \frac{\sum_t t\cdot CF_t}{\sum_t CF_t}, \quad 1 \le M \le 5$$<p>The remaining time weighted by the cash flows (undiscounted), at least 1 and at most 5 years. In F-IRB it is 2.5 years.</p></div>
</div>
<p>The four parameters give the expected loss and, through the capital function, the unexpected loss as well. According to slide 6 of the lecture, the main applications of credit risk include the pricing of risky bonds, credit VaR and the Basel II IRB formula: all of them are built on the same three or four parameters.</p>
</section>

<section class="sec" id="t8-irb">
<h2><span class="num">5</span>The IRB capital function and the risk weight function</h2>
<p>The capital function is given by law (CRR Articles 153–154); in the notation of the lecture $K = (\text{LGD}\cdot N(x) - \text{LGD}\cdot\text{PD})\cdot\frac{1 + (M - 2.5)\,b}{1 - 1.5\,b}$, where $x = (1 - R)^{-0.5}\,G(\text{PD}) + (R/(1 - R))^{0.5}\,G(0.999)$, and $G = N^{-1}$ is the inverse of the normal distribution function. According to the lecture, risk-weighted assets are $\text{RWA} = 12.5\cdot K\cdot 1.06\cdot\text{EAD}$: the “scaling factor” of 1.06 was introduced by the Basel Committee after the impact study of 2004, so that total capital would not fall compared with Basel I. CRR3 (from 2025) abolished this factor.</p>
<p>The “5+2 kinds of capital function” of the lecture differ in the correlation ($R$) they use and in whether there is a maturity adjustment:</p>
<table class="t"><tr><th>Capital function</th><th>Correlation R</th><th>Maturity adjustment</th><th>Characteristic</th></tr>
<tr><td>Corporate (sovereign, institution, corporate)</td><td>12–24%, decreasing with PD: $0.12\,\omega + 0.24(1 - \omega)$, $\omega = \frac{1 - e^{-50\,\text{PD}}}{1 - e^{-50}}$</td><td>yes</td><td>with the supervisory LGD, very sensitive to PD</td></tr>
<tr><td>SME (corporate, sales below EUR 50 million)</td><td>the corporate one minus $0.04\,(1 - (S - 5)/45)$, where $S$ is annual sales in EUR million (5–50)</td><td>yes</td><td>a reduction of at most 4 percentage points</td></tr>
<tr><td>Residential mortgage</td><td>15% (fixed)</td><td>none</td><td>sensitive to LGD</td></tr>
<tr><td>Revolving retail (credit card)</td><td>4% (fixed)</td><td>none</td><td>very low correlation</td></tr>
<tr><td>Other retail (including small businesses)</td><td>3–16%: $0.03\,\omega + 0.16(1 - \omega)$, $\omega = \frac{1 - e^{-35\,\text{PD}}}{1 - e^{-35}}$</td><td>none</td><td></td></tr>
<tr><td>+ Large financial institutions, unregulated financial institutions</td><td>the corporate correlation × 1.25</td><td>yes</td><td>the lesson of the 2008 crisis: the financial sector is strongly interconnected</td></tr>
<tr><td>+ Specialised lending (project, real estate)</td><td>slotting weights</td><td></td><td></td></tr></table>
<p>In the chart below you see the capital requirement (K, as a percentage of the exposure) as a function of PD. Notice the phenomenon of slides 44–45 of the lecture: the corporate curve rises steeply at small PD and flattens at larger PD, because the correlation decreases, and because an ever larger part of the loss is expected (PD × LGD), which provisions cover. At very high PD (beyond the 30% limit of the chart, towards PD = 100%) K even falls, and at PD = 100% it is zero: the loss on a defaulted loan is already completely “expected”.</p>
<div class="viz" id="viz-irb"></div>
</section>

<section class="sec" id="t8-vasicek">
<h2><span class="num">6</span>The Vasicek model: the loss distribution and the 99.9% VaR</h2>
<p>Behind the capital function there is a whole loss distribution. In the Vasicek model the annual default rate of a large, granular portfolio has a skewed distribution: in most years it is near or below the PD, but rarely (in a bad economic year) it is several times larger. Slide 41 of the lecture shows this: the expected loss is covered by provisions, the unexpected loss (VaR − EL) by capital. Set the correlation: at $R = 0$ exactly the proportion PD defaults every year (there is no risk), at a large $R$ the bad years are very bad.</p>
<div class="viz" id="viz-vas"></div>
<p>Hull's Table 25.5 shows the same in a table: for $\text{PD} = 1\%$ the WCDR is 1% at $\rho = 0$, 14.6% at $\rho = 0.2$ and 31.6% at $\rho = 0.4$. For a corporate $\text{PD} = 1\%$ the Basel formula gives $\rho \approx 0.19$, so WCDR $\approx 14\%$: in a bad year 14% of the loans default, and capital covers the difference between the resulting loss and the 1% expected loss.</p>
</section>

<section class="sec" id="t8-osszevetes">
<h2><span class="num">7</span>Three eras on one portfolio: Basel I, standardised, IRB</h2>
<p>Hull's Examples 25.1, 25.5, 25.7 and 25.8 calculate the same bank: 100 million dollars of corporate loans (rating A, PD 0.1%, LGD 60%, M 2.5 years), 10 million of AAA government bonds and 50 million of residential mortgages (PD 0.5%, LGD 20%). The result: RWA is 125 million in Basel I, 67.5 million with the standardised approach and about 47 million with IRB. Set the rating and the parameters of the corporate debtor and see which method is more favourable for which portfolio.</p>
<div class="viz" id="viz-cmp"></div>
</section>

<section class="sec" id="t8-el">
<h2><span class="num">8</span>Expected loss, provisions, capital</h2>
<p>According to slide 27 of the lecture, the basic question of a bank is whether there is enough capital to cover future losses. In the balance sheet, loans are shown reduced by the expected loss (provisions); if the actual loss is larger than this, capital bears the difference, and if capital runs out, the depositors' money is in danger (failed bank: capital shortfall).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Expected loss</span>$$\text{EL} = \text{PD}\cdot\text{LGD}\cdot\text{EAD}$$<p>The average loss; it appears in pricing (risk premium) and in provisions. Impairment under IFRS 9 is also an expected credit loss (ECL), but with a point-in-time PD and over the lifetime (stages 2 and 3).</p></div>
  <div class="fcard"><span class="flabel">If provisions are too small</span>$$\text{EL} > \text{Prov} \Rightarrow \text{CET1} - (\text{EL} - \text{Prov})$$<p>In the IRB approach, according to the lecture, the difference also has to be covered by capital: the shortfall is deducted from Common Equity Tier 1. In this way something covers the total loss (EL + UL).</p></div>
  <div class="fcard"><span class="flabel">If provisions are larger</span>$$\text{Prov} > \text{EL} \Rightarrow \text{Tier 2} + \min(\text{Prov} - \text{EL};\ 0.6\%\cdot\text{RWA})$$<p>The surplus can be recognised as Tier 2 capital, up to 0.6% of IRB RWA.</p></div>
</div>
</section>

<section class="sec" id="t8-bazel3">
<h2><span class="num">9</span>Basel III and the finalisation of Basel III (“Basel IV”, CRR3)</h2>
<p>After the 2008 crisis Basel III (2010–2013) mainly improved the quality and quantity of capital, while “Basel IV” (the 2017 finalisation, CRR3 in the EU, from 2025) narrowed the excessive room for manoeuvre of internal models. The table of the lecture shows the minimums: CET1 4.5%, Tier 1 6%, total capital 8% of RWA.</p>
<table class="t"><tr><th>Elem</th><th>Tartalom</th></tr>
<tr><td>Quality of capital</td><td>CET1 ≥ 4.5%, Tier 1 ≥ 6%, total ≥ 8% of RWA; stricter deductions (for example deferred tax, goodwill)</td></tr>
<tr><td>Capital buffers (from CET1)</td><td>capital conservation buffer 2.5%; countercyclical buffer 0–2.5%; systemic risk buffer and buffers for systemically important institutions (Topic 14)</td></tr>
<tr><td>Leverage ratio</td><td>Tier 1 / total (unweighted) exposure ≥ 3%: a “safety net” independent of the risk weights</td></tr>
<tr><td>Liquidity</td><td>LCR (liquidity coverage under a 30-day stress), NSFR (net stable funding)</td></tr>
<tr><td>Output floor</td><td>RWA calculated with internal models ≥ 72.5% × standardised RWA; phased in gradually in the EU: 50% in 2025, +5 percentage points a year, 72.5% by 2030</td></tr>
<tr><td>IRB restrictions</td><td>advanced IRB cannot be used for large corporates and financial institutions (only foundation); IRB ends for equity exposures; parameter floors (for example PD ≥ 0.05%); the 1.06 scaling factor ends</td></tr>
<tr><td>New standardised approach</td><td>finer weights: for example 65% for an unrated company of investment grade quality, and for real estate a weight based on the loan-to-value ratio (LTV)</td></tr></table>
</section>

<section class="sec" id="t8-folyamat">
<h2><span class="num">10</span>How does an IRB bank calculate for a new corporate loan?</h2>
<ol class="steps">
  <li><span class="who">Client, business line</span><b>Loan application.</b> A company asks for a 3-year investment loan of HUF 500 million; it submits its financial statements, its business plan and the collateral offered.</li>
  <li><span class="who">Risk management</span><b>Rating.</b> The bank's internal rating system (financial ratios, industry, ownership background, payment history) sorts it into a rating grade; a calibrated PD belongs to the grade (for example 0.8%).</li>
  <li><span class="who">Risk management</span><b>LGD and EAD.</b> In foundation IRB the supervisory 45% (collateral can reduce it); in advanced IRB from the bank's collection database, by type of collateral. EAD is the loan amount plus the undrawn line multiplied by the conversion factor.</li>
  <li><span class="who">Risk management</span><b>Capital and pricing.</b> The capital function gives K and RWA. The price (interest margin) should cover the expected loss (PD × LGD), the funding, the costs, and the required return on the capital tied up (RAROC logic).</li>
  <li><span class="who">Credit committee</span><b>Decision and contract.</b> The credit committee decides (limit, collateral, covenants), then the contract is signed and the loan is disbursed.</li>
  <li><span class="who">Risk management, MNB</span><b>Monitoring and validation.</b> The client is re-rated every year; the models are validated every year (whether actual default rates agree with the PDs), and the MNB checks the IRB permission and the “use test” (whether the bank really uses the model in its decisions).</li>
</ol>
</section>

<section class="sec" id="t8-hibak">
<h2><span class="num">11</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ IRB capital is the whole 99.9% loss.</b><p class="ok">✓ It is the 99.9% loss minus the expected loss: $\text{LGD}\cdot(\text{WCDR} - \text{PD})$; EL is covered by provisions.</p></div>
  <div class="bad"><b>✗ In foundation IRB the bank estimates LGD too.</b><p class="ok">✓ In F-IRB only PD is the bank's own estimate; LGD (45%/75%), CF and M (2.5 years) are supervisory values. In A-IRB all are the bank's own.</p></div>
  <div class="bad"><b>✗ A higher PD always needs more capital.</b><p class="ok">✓ Capital (UL) flattens at large PD and falls at very large PD (towards 100%), because the correlation decreases and an ever larger part of the loss is expected (covered by provisions). The total loss coverage (EL + UL), however, grows.</p></div>
  <div class="bad"><b>✗ The bank estimates the correlation.</b><p class="ok">✓ The correlation is a regulatory formula (for each asset class, mostly as a function of PD); the bank only supplies the parameters.</p></div>
  <div class="bad"><b>✗ The rating matters in Basel I.</b><p class="ok">✓ In Basel I only the type of the counterparty matters (OECD government, OECD bank, mortgage, company); the rating appeared in the standardised approach of Basel II.</p></div>
  <div class="bad"><b>✗ There is a maturity adjustment for retail loans too.</b><p class="ok">✓ There is none for retail exposures; it appears only in the function for sovereigns, institutions and corporates (including SMEs).</p></div>
</div>
</section>

<section class="sec" id="t8-quiz">
<h2><span class="num">12</span>Practice questions</h2>
<div class="quiz">
<details><summary>The assets of a bank: 200 million of corporate loans, 50 million of OECD government bonds, 100 million of uninsured residential mortgages, 40 million of claims on OECD banks. What are RWA and the minimum capital under Basel I?</summary>
<div class="ans">$\text{RWA} = 1\cdot 200 + 0\cdot 50 + 0.5\cdot 100 + 0.2\cdot 40 = 258$ million; the capital is at least $8\%\cdot 258 = 20.64$ million.</div></details>
<details><summary>Hull's Example 25.4: three derivatives with one OECD bank (V = −60, 70, 55; add-ons 5, 75, 30). What is the credit equivalent with and without netting?</summary>
<div class="ans">Net current exposure 65, gross 125, $\text{NRR} = 0.52$. With netting $65 + (0.4 + 0.6\cdot 0.52)\cdot 110 = 143.32$; without it $125 + 110 = 235$. With a weight of 20%, RWA is 28.66 and 47 respectively.</div></details>
<details><summary>Calculate the IRB RWA of a corporate loan of 100 million dollars if PD = 0.1%, LGD = 60%, M = 2.5 years (Hull 25.7).</summary>
<div class="ans">$\rho = 0.12(1 + e^{-0.05}) = 0.234$; $\text{WCDR} = N\big((N^{-1}(0.001) + \sqrt{0.234}\cdot 3.09)/\sqrt{0.766}\big) = 3.4\%$; $b = (0.11852 - 0.05478\ln 0.001)^2 = 0.247$; $\text{MA} = 1/(1 - 1.5\cdot 0.247) = 1.59$. $\text{RWA} = 12.5\cdot 100\cdot 0.6\cdot(0.034 - 0.001)\cdot 1.59 = 39.3$ million (Basel I: 100, standardised: 50).</div></details>
<details><summary>Why does the corporate correlation decrease as PD increases?</summary>
<div class="ans">Companies of good quality (typically large ones) default only if the whole economy does badly: their default depends strongly on the common factor. The default of low-quality companies happens rather for idiosyncratic reasons (bad management, a failed product), and the role of the common factor is smaller (Hull, based on the empirical result of Lopez 2004).</div></details>
<details><summary>What does it mean that IRB capital is “portfolio invariant”, and which assumption ensures it?</summary>
<div class="ans">The capital of a loan depends only on its own parameters, not on what else is in the portfolio, so capital can be added up loan by loan. The one-factor model and infinite granularity (Gordy, 2003) ensure this.</div></details>
<details><summary>The EL of a loan is HUF 12 million, its provisions are HUF 9 million. What happens to capital in the IRB approach? And if the provisions are 15 million?</summary>
<div class="ans">In the first case the shortfall of 3 million is deducted from CET1. In the second case the surplus of 3 million can be recognised as Tier 2 capital (up to 0.6% of IRB RWA).</div></details>
<details><summary>What is the output floor, and why was it introduced?</summary>
<div class="ans">RWA calculated with internal models cannot be smaller than 72.5% of the RWA calculated with the standardised approach (in the EU it starts from 50% in 2025 and reaches this level by 2030). It was introduced because of the large differences between internal models (very different RWA for the same portfolio) and the excessive saving of capital.</div></details>
</div>
</section>
`;

  // ---------- 1. Bázel I nettósítás (Hull 25.4) ----------
  function vizNet(root) {
    const f = frame(root, 'Basel I: the credit equivalent of derivatives with and without netting', 'Hull, Table 25.3: 3-year interest rate swap (L = 1000, add-on 0.5% → 5), 6-year FX forward (1000, 7.5% → 75), 9-month stock option (500, 6% → 30). You can change the market values (V).');
    const v1 = slider(f.ctr, { label: 'Value of the swap V₁', min: -150, max: 150, step: 5, value: -60, format: n0 }, upd);
    const v2 = slider(f.ctr, { label: 'FX forward V₂', min: -150, max: 150, step: 5, value: 70, format: n0 }, upd);
    const v3 = slider(f.ctr, { label: 'Option V₃ (bought, ≥ 0)', min: 0, max: 150, step: 5, value: 55, format: n0 }, upd);
    let w = 0.2; const WS = [0.2, 0.5, 1];
    modeButtons(f, ['Partner: OECD-bank (20%)', 'Company, derivative (50%)', '100%'], i => { w = WS[i]; upd(); });
    function upd() {
      const V = [v1.value, v2.value, v3.value], A = [5, 75, 30], aSum = 110;
      const gross = V.reduce((s, v) => s + Math.max(v, 0), 0), net = Math.max(V.reduce((s, v) => s + v, 0), 0), NRR = gross > 0 ? net / gross : 0;
      const ceN = net + (0.4 + 0.6 * NRR) * aSum, ceG = gross + aSum, mx = Math.max(ceG, 1);
      f.plot.innerHTML = `<div class="dbars pos">${pbar('Current exposure, gross', gross, mx, n1(gross))}${pbar('Current exposure, net', net, mx, n1(net))}${pbar('Sum of add-ons Σ a·L', aSum, mx, n0(aSum), false, 'mut')}${pbar('Credit equivalent without netting', ceG, mx, n2(ceG), true, 'neg')}${pbar('Credit equivalent with netting', ceN, mx, n2(ceN), true)}${pbar(`RWA with netting (× ${p0(w)})`, w * ceN, mx, n2(w * ceN))}</div>`;
      f.out.innerHTML = `<span>NRR = <b>${n2(NRR)}</b></span><span>Add-on multiplier: <b>${n3(0.4 + 0.6 * NRR)}</b></span><span>RWA: <b>${n2(w * ceN)}</b> (without netting ${n2(w * ceG)})</span><span>Capital (8%): ${n2(0.08 * w * ceN)}</span>`;
      explain(f.calc, null, [
        ['<b>Current exposure</b> without netting (only the positive values) and with netting (the sum, if positive):', String.raw`\sum\max(V_i, 0) = ${F(gross, 0)}, \qquad \max\Big(\sum V_i, 0\Big) = \max(${F(V[0], 0)} + ${par(F(V[1], 0))} + ${par(F(V[2], 0))};\ 0) = ${F(net, 0)}`],
        ['<b>Net replacement ratio</b>:', String.raw`\text{NRR} = \frac{${F(net, 0)}}{${F(gross, 0)}} = ${F(NRR, 3)}`],
        ['<b>Credit equivalent with netting</b>: at least 40% of the sum of the add-ons remains:', String.raw`${F(net, 0)} + (0.4 + 0.6\cdot ${F(NRR, 3)})\cdot 110 = ${F(ceN, 2)}`],
        ['<b>Without netting</b>, and the <b>risk-weighted value</b>:', String.raw`${F(gross, 0)} + 110 = ${F(ceG, 0)}, \qquad \text{RWA} = ${Pc(w, 0)}\cdot ${F(ceN, 2)} = ${F(w * ceN, 2)}`],
        [`Netting reduces the credit equivalent by ${p0(1 - ceN / ceG)}. If the value of every deal is positive, NRR = 1 and the add-on is complete too; if the deals with negative value cancel the positive ones, the add-on falls to the minimum of 40%. (For derivatives, the weight of a corporate counterparty in Basel I is 50%, not 100%.)`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. IRB tőkefüggvény ----------
  function vizIRB(root) {
    const f = frame(root, 'The risk weight function: K and RW as a function of PD', 'Capital requirement (K) as a percentage of the exposure, and the corresponding risk weight (RW = 12.5 · K). The chart on the right shows the correlation.');
    let ci = 0, sc = 0;
    modeButtons(f, CLS.map(c => c.nm), i => { ci = i; lg.value = CLS[i].lgd; upd(); });
    modeButtons(f, ['without 1.06 (CRR3, Hull)', '× 1.06 (CRR, lecture)'], i => { sc = i; upd(); });
    const lp = slider(f.ctr, { label: 'PD', min: -3.52, max: -0.52, step: 0.01, value: -2, format: v => p2(Math.pow(10, v)) }, upd);
    const lg = slider(f.ctr, { label: 'LGD', min: 0.1, max: 0.9, step: 0.01, value: 0.45, format: p0 }, upd);
    const mm = slider(f.ctr, { label: 'Maturity M (years)', min: 1, max: 5, step: 0.1, value: 2.5, format: n1 }, upd);
    const ss = slider(f.ctr, { label: 'SME sales S (EUR million)', min: 5, max: 50, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const pd = Math.pow(10, lp.value), lgd = lg.value, M = mm.value, S = ss.value, c = CLS[ci], s106 = sc ? 1.06 : 1;
      const r = irb(ci, pd, lgd, M, S), PDs = []; for (let x = Math.log10(0.0003); x <= Math.log10(0.3) + 1e-9; x += 0.02) PDs.push(Math.pow(10, x));
      const curve = PDs.map(p => [p * 100, irb(ci, p, lgd, M, S).K * 100]), elc = PDs.map(p => [p * 100, p * lgd * 100]);
      const other = ci === 0 ? null : PDs.map(p => [p * 100, irb(0, p, lgd, M, S).K * 100]);
      const ymax = Math.max(...curve.map(p => p[1]), ...(other || []).map(p => p[1]), r.K * 100) * 1.12;
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 520, height: 330,
        x: { domain: [0, 30], label: 'PD (%)', format: n0 }, y: { domain: [0, Math.max(ymax, lgd * 30 * 1.02)], label: '% of exposure', format: n0 },
        legend: [{ label: `K (${c.sh})`, color: C1 }].concat(other ? [{ label: 'K (corporate)', color: MUTED }] : []).concat([{ label: 'EL = PD · LGD', color: C4 }]),
        series: (other ? [{ type: 'line', data: other, color: MUTED, width: 1.6, dash: '6 4', name: 'Corporate' }] : []).concat([
          { type: 'line', data: elc, color: C4, width: 1.8, dash: '3 3', name: 'EL' }, { type: 'line', data: curve, color: C1, width: 2.6, name: 'K' },
          { type: 'points', data: [[pd * 100, r.K * 100]], color: C1, r: 6, name: 'Selected PD' }]),
        tooltip: (p, sr) => `<b>${sr.name}</b><br>PD = ${n2(p[0])}%<br>${n2(p[1])}%`,
      });
      draw(f.plot.children[1], {
        width: 420, height: 330,
        x: { domain: [0, 30], label: 'PD (%)', format: n0 }, y: { domain: [0, 0.26], label: 'Correlation R', format: v => p0(v) },
        legend: [{ label: 'Corporate', color: C1 }, { label: 'Mortgage', color: C3 }, { label: 'Other retail', color: C4 }, { label: 'Revolving', color: C5 }],
        series: [{ type: 'line', data: PDs.map(p => [p * 100, CLS[0].R(p)]), color: C1, width: 2.2, name: 'Corporate' }, { type: 'line', data: PDs.map(p => [p * 100, 0.15]), color: C3, width: 2, name: 'Mortgage' },
          { type: 'line', data: PDs.map(p => [p * 100, CLS[4].R(p)]), color: C4, width: 2, name: 'Other retail' }, { type: 'line', data: PDs.map(p => [p * 100, 0.04]), color: C5, width: 2, name: 'Revolving' },
          { type: 'points', data: [[pd * 100, r.R]], color: C2, r: 6, name: 'Selected' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>PD = ${n2(p[0])}%<br>R = ${p1(p[1])}`,
      });
      const RW = r.RW * s106;
      f.out.innerHTML = `<span>R = <b>${p2(r.R)}</b></span><span>WCDR = <b>${p2(r.W)}</b></span>${c.ma ? `<span>MA = <b>${n3(r.MA)}</b></span>` : ''}<span>K = <b>${p2(r.K)}</b></span><span>RW = <b>${p1(RW)}</b></span><span>100 m EAD → RWA <b>${n1(RW * 100)} m</b>, EL ${n2(pd * lgd * 100)} m</span>`;
      const steps = [
        [`<b>Correlation</b> (${c.nm.toLowerCase()} capital function):`, ci === 0 || ci === 1 ? String.raw`R = 0.12\,\omega + 0.24(1 - \omega) ${ci === 1 ? String.raw`- 0.04\Big(1 - \frac{${F(S, 0)} - 5}{45}\Big)` : ''}, \quad \omega = \frac{1 - e^{-50\cdot ${F(pd, 4)}}}{1 - e^{-50}} = ${F((1 - Math.exp(-50 * pd)) / (1 - Math.exp(-50)), 4)} \;\Rightarrow\; R = ${F(r.R, 4)}`
          : ci === 4 ? String.raw`R = 0.03\,\omega + 0.16(1 - \omega), \quad \omega = \frac{1 - e^{-35\cdot ${F(pd, 4)}}}{1 - e^{-35}} = ${F((1 - Math.exp(-35 * pd)) / (1 - Math.exp(-35)), 4)} \;\Rightarrow\; R = ${F(r.R, 4)}` : String.raw`R = ${F(r.R, 2)} \text{ (fixed)}`],
        ['<b>Worst case default rate</b> (99.9%), \\(N^{-1}(0.999) = 3.090\\):', String.raw`\text{WCDR} = N\Big(\frac{${F(normInv(pd), 4)} + \sqrt{${F(r.R, 4)}}\cdot 3.090}{\sqrt{1 - ${F(r.R, 4)}}}\Big) = N(${F((normInv(pd) + Math.sqrt(r.R) * G999) / Math.sqrt(1 - r.R), 4)}) = ${Pc(r.W, 3)}`],
      ];
      if (c.ma) steps.push(['<b>Maturity adjustment</b>:', String.raw`b = (0.11852 - 0.05478\ln ${F(pd, 4)})^2 = ${F(r.b, 4)}, \quad \text{MA} = \frac{1 + (${F(M, 1)} - 2.5)\cdot ${F(r.b, 4)}}{1 - 1.5\cdot ${F(r.b, 4)}} = ${F(r.MA, 4)}`]);
      steps.push(['<b>Capital requirement</b> as a proportion of the exposure (unexpected loss):', String.raw`K = ${F(lgd, 2)}\cdot(${F(r.W, 4)} - ${F(pd, 4)})${c.ma ? String.raw`\cdot ${F(r.MA, 4)}` : ''} = ${Pc(r.K, 3)}`]);
      steps.push(['<b>Risk weight and RWA</b> for an EAD of HUF 100 million:', String.raw`\text{RW} = 12.5\cdot ${F(r.K, 5)}${sc ? String.raw`\cdot 1.06` : ''} = ${Pc(RW, 1)}, \qquad \text{RWA} = ${Pc(RW, 1)}\cdot 100 = ${F(RW * 100, 1)} \text{ HUF m}`]);
      steps.push([`In the standardised approach the weight of an unrated company is 100%, that of a retail exposure 75%, and that of a mortgage 35%. Here the weight of a debtor with PD = ${p2(pd)} is ${p0(RW)}. The expected loss (${p2(pd * lgd)} of the exposure) is not part of K: provisions cover it.`, null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 6. Vasicek-eloszlás ----------
  function vizVas(root) {
    const f = frame(root, 'The Vasicek distribution: the default rate in a large portfolio', 'The density function of the annual default rate of an infinitely granular portfolio. EL: the expected rate (= PD); the 99.9% quantile is the WCDR; the part between the two is capital.');
    const pd = slider(f.ctr, { label: 'PD', min: 0.001, max: 0.05, step: 0.001, value: 0.01, format: p1 }, upd);
    const rr = slider(f.ctr, { label: 'Correlation R', min: 0.01, max: 0.5, step: 0.01, value: 0.19, format: p0 }, upd);
    const lg = slider(f.ctr, { label: 'LGD', min: 0.1, max: 0.9, step: 0.05, value: 0.45, format: p0 }, upd);
    function upd() {
      const P = pd.value, R = rr.value, W = wcdr(P, R), q99 = wcdr(P, R, 0.99), xm = Math.min(0.999, Math.max(W * 1.12, P * 3));
      const xs = []; for (let i = 1; i <= 400; i++) xs.push(xm * i / 400);
      const d = xs.map(x => [x * 100, vasDens(x, P, R)]).filter(p => isFinite(p[1]));
      const ymax = Math.min(Math.max(...d.map(p => p[1])) * 1.1, 1e6);
      const tail = d.filter(p => p[0] >= P * 100 && p[0] <= W * 100), med = normCdf(normInv(P) / Math.sqrt(1 - R));
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, xm * 100], label: 'Annual default rate (%)', format: v => n1(v) }, y: { domain: [0, ymax], label: 'Density', format: v => n0(v) },
        legend: [{ label: 'Density', color: C1 }, { label: 'EL (= PD)', color: C4 }, { label: 'WCDR (99.9%)', color: C2 }, { label: 'Capital: WCDR − PD', color: C3 }],
        series: [{ type: 'area', data: tail, color: C3, opacity: 0.18, base: 0 }, { type: 'line', data: d, color: C1, width: 2.4, name: 'Density' },
          { type: 'vline', value: P * 100, color: C4, dash: '6 4' }, { type: 'vline', value: W * 100, color: C2, dash: '6 4' }, { type: 'vline', value: q99 * 100, color: MUTED, dash: '2 4' }],
        labels: [{ x: W * 100, y: ymax * 0.85, text: 'WCDR ' + p2(W), anchor: 'end', dx: -6 }, { x: P * 100, y: ymax * 0.95, text: 'PD ' + p2(P), dx: 6 }],
        tooltip: (p, s) => `<b>${s.name || ''}</b><br>rate ${n2(p[0])}%<br>density ${n1(p[1])}`,
      });
      f.out.innerHTML = `<span>Median rate: <b>${p2(med)}</b></span><span>99%: ${p2(q99)}</span><span>99.9% (WCDR): <b>${p2(W)}</b></span><span>Capital (LGD = ${p0(lg.value)}): <b>${p2(lg.value * (W - P))}</b> of the exposure</span>`;
      explain(f.calc, null, [
        ['<b>Conditional default rate.</b> If the value of the common factor is \\(X\\), the proportion of the portfolio that defaults is:', String.raw`P(X) = N\Big(\frac{N^{-1}(${F(P, 3)}) - \sqrt{${F(R, 2)}}\,X}{\sqrt{1 - ${F(R, 2)}}}\Big)`],
        ['<b>Median year</b> (\\(X = 0\\)): the rate is smaller than the PD, because the distribution is skewed to the right. The many “better than average” years are offset by a few very bad ones:', String.raw`N\Big(\frac{${F(normInv(P), 3)}}{\sqrt{${F(1 - R, 2)}}}\Big) = ${Pc(med, 2)} < \text{PD} = ${Pc(P, 1)}`],
        ['<b>Once in a thousand years</b> (\\(X = -3.09\\)):', String.raw`\text{WCDR} = N\Big(\frac{${F(normInv(P), 3)} + ${F(Math.sqrt(R), 3)}\cdot 3.090}{${F(Math.sqrt(1 - R), 3)}}\Big) = ${Pc(W, 2)}`],
        ['<b>Capital as a proportion of the exposure</b> (without maturity adjustment):', String.raw`\text{LGD}\cdot(\text{WCDR} - \text{PD}) = ${F(lg.value, 2)}\cdot(${F(W, 4)} - ${F(P, 4)}) = ${Pc(lg.value * (W - P), 2)}`],
        [`With R = ${p0(R)}, the 99.9% year brings ${n1(W / P)} times as many defaults as the average one. With a small correlation the distribution is concentrated around the PD (little capital is needed), with a large correlation it is wide and skewed (much capital is needed).`, null],
      ]);
    }
    upd();
  }

  // ---------- 7. Három korszak ----------
  function vizCmp(root) {
    const f = frame(root, 'The same bank under three sets of rules (Hull 25.1, 25.5, 25.7, 25.8)', 'Corporate loan 100, AAA government bond 10, residential mortgage 50 (million dollars). The corporate rating determines the standardised weight, the PD determines the IRB capital.');
    const RT = [['AAA–AA', 0.0003, 0.2], ['A', 0.001, 0.5], ['BBB', 0.002, 1], ['BB', 0.011, 1], ['B', 0.039, 1.5], ['Unrated', 0.01, 1]];
    let ri = 1;
    modeButtons(f, RT.map(r => r[0]), i => { ri = i; pd.value = RT[i][1]; upd(); }, 1);
    const pd = slider(f.ctr, { label: 'Corporate PD', min: 0.0003, max: 0.06, step: 0.0001, value: 0.001, format: p2 }, upd);
    const lg = slider(f.ctr, { label: 'Corporate LGD', min: 0.2, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const mp = slider(f.ctr, { label: 'Mortgage PD', min: 0.001, max: 0.05, step: 0.001, value: 0.005, format: p1 }, upd);
    const ml = slider(f.ctr, { label: 'Mortgage LGD', min: 0.1, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const b1 = { c: 100, g: 0, m: 25 }, st = { c: 100 * RT[ri][2], g: 0, m: 0.35 * 50 };
      const rc = irb(0, Math.max(pd.value, 0.0003), lg.value, 2.5), rm = irb(2, mp.value, ml.value, 2.5);
      const ir = { c: 12.5 * 100 * rc.K, g: 0, m: 12.5 * 50 * rm.K };
      const T = o => o.c + o.g + o.m, mx = Math.max(T(b1), T(st), T(ir), 1);
      const row = (nm, o, cls) => pbar(`${nm}: corporate ${n1(o.c)} + mortgage ${n1(o.m)}`, T(o), mx, n1(T(o)), true, cls);
      f.plot.innerHTML = `<div class="dbars pos">${row('Basel I', b1, 'mut')}${row('Basel II standardised', st, 'neg')}${row('Basel II IRB', ir)}</div>
        <table class="t pel"><tr><th></th><th>Corporate 100</th><th>Government 10</th><th>Mortgage 50</th><th>RWA</th><th>Capital (8%)</th></tr>
        <tr><td>Basel I</td><td>100%</td><td>0%</td><td>50%</td><td>${n1(T(b1))}</td><td>${n2(0.08 * T(b1))}</td></tr>
        <tr><td>Standardised</td><td>${p0(RT[ri][2])}</td><td>0%</td><td>35%</td><td>${n1(T(st))}</td><td>${n2(0.08 * T(st))}</td></tr>
        <tr><td>IRB</td><td>${p1(ir.c / 100)}</td><td>0%</td><td>${p1(ir.m / 50)}</td><td>${n1(T(ir))}</td><td>${n2(0.08 * T(ir))}</td></tr></table>`;
      f.out.innerHTML = `<span>Basel I: <b>${n1(T(b1))}</b></span><span>Standardised: <b>${n1(T(st))}</b></span><span>IRB: <b>${n1(T(ir))}</b></span><span>IRB / standardised: ${p0(T(ir) / T(st))}</span>`;
      explain(f.calc, null, [
        ['<b>Basel I</b> (Hull 25.1): company 100%, OECD government 0%, mortgage 50%:', String.raw`1.0\cdot 100 + 0\cdot 10 + 0.5\cdot 50 = ${F(T(b1), 1)}`],
        [`<b>Basel II standardised</b> (Hull 25.5): ${RT[ri][0]} company ${p0(RT[ri][2])}, AAA government 0%, mortgage 35%:`, String.raw`${F(RT[ri][2], 2)}\cdot 100 + 0\cdot 10 + 0.35\cdot 50 = ${F(T(st), 1)}`],
        ['<b>IRB corporate</b> (Hull 25.7): correlation, WCDR, maturity adjustment (M = 2.5):', String.raw`R = ${F(rc.R, 3)},\ \text{WCDR} = ${Pc(rc.W, 2)},\ \text{MA} = ${F(rc.MA, 3)} \;\Rightarrow\; 12.5\cdot 100\cdot ${F(lg.value, 2)}\cdot(${F(rc.W, 4)} - ${F(Math.max(pd.value, 0.0003), 4)})\cdot ${F(rc.MA, 3)} = ${F(ir.c, 1)}`],
        ['<b>IRB mortgage</b> (Hull 25.8): R = 15%, no maturity adjustment:', String.raw`\text{WCDR} = ${Pc(rm.W, 2)} \;\Rightarrow\; 12.5\cdot 50\cdot ${F(ml.value, 2)}\cdot(${F(rm.W, 4)} - ${F(mp.value, 3)}) = ${F(ir.m, 1)}`],
        [`On a portfolio of good quality, IRB ties up much less capital than the standardised approach or Basel I; this was the banks' incentive to introduce IRB. For a debtor of poor quality (for example a B rating, PD ≈ 4%) the difference disappears or reverses. Today the output floor (72.5%) ensures that IRB RWA does not fall below 72.5% of standardised RWA: here it is ${n1(0.725 * T(st))}, so the floor is ${T(ir) < 0.725 * T(st) ? 'binding: even with IRB the bank cannot report less than this' : 'not binding'}.`, null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t08'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        PD: ['PD', 'Probability of default within one year.'], LGD: ['LGD', 'Loss given default: 1 − recovery rate.'], EAD: ['EAD', 'Exposure at the time of default.'],
        M: ['M', 'Effective residual maturity (weighted by cash flows), 1–5 years.'], R: ['Correlation (R, w, ρ)', 'The correlation of the asset returns of two debtors in the one-factor model; given by a regulatory formula.'],
        K: ['Capital requirement (K)', 'The unexpected loss as a proportion of the exposure: LGD · (WCDR − PD) · MA.'], MA: ['Maturity adjustment (MA)', '(1 + (M − 2.5)·b) / (1 − 1.5·b); it is 1 at M = 1.'],
        b: ['b', 'The PD-dependent parameter of the maturity adjustment: (0.11852 − 0.05478 · ln PD)².'], WCDR: ['WCDR', 'Worst case (99.9%) default rate.'],
        RWA: ['RWA', 'Risk-weighted assets: 12.5 · K · EAD.'], EL: ['Expected loss (EL)', 'PD · LGD · EAD.'], N: ['N(·)', 'The standard normal distribution function.'],
        Ninv: ['N⁻¹(·), G(·)', 'The inverse of the standard normal distribution function (quantile function).'], X: ['Common factor (X)', 'The state of the economy; standard normal.'], eps: ['Idiosyncratic factor (ε)', 'The debtor\'s own risk, independent of the others.'],
        Ri: ['Asset return (R_i)', 'The standardised asset return of the i-th company.'], Zi: ['Default threshold (Z_i)', 'N⁻¹(PD): if the asset return falls below this, the company defaults.'], w: ['Correlation (w)', 'The notation of the lecture for the weight of the common factor (= R).'],
        L: ['Principal (L)', 'The notional of the deal (principal) in Basel I.'], V: ['Market value (V)', 'The current value of the derivative from the bank\'s point of view.'], a: ['Add-on (a)', 'The add-on for future exposure as a percentage of the notional.'],
        NRR: ['NRR', 'The ratio of the net to the gross current exposure.'], C: ['Collateral / credit equivalent (C)', 'For an off-balance-sheet item the credit equivalent, for collateral the value of the collateral.'], E: ['Exposure (E)', 'The value of the claim.'],
        H: ['Haircut (H)', 'The assumed change in the exposure (H_e), the collateral (H_c) and the currency mismatch (H_fx).'], S: ['Sales (S)', 'The annual sales of the SME in EUR million (5–50).'],
        om: ['ω', 'The weight in the correlation formula: (1 − e^(−50·PD)) / (1 − e^(−50)).'],
      },
      symbols: [
        [String.raw`\\text\{PD\}(?:_[a-z])?`, 'PD'], [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`\\text\{EAD\}`, 'EAD'], [String.raw`\\text\{WCDR\}`, 'WCDR'], [String.raw`\\text\{MA\}`, 'MA'], [String.raw`\\text\{RWA\}`, 'RWA'],
        [String.raw`\\text\{EL\}`, 'EL'], [String.raw`\\text\{NRR\}`, 'NRR'], [String.raw`N\^\{-1\}`, 'Ninv'], [String.raw`(?<![A-Za-z\\{_])N(?=\\!?\\left|\\Big|\()`, 'N'], [String.raw`(?<![A-Za-z\\{_])G(?=\()`, 'Ninv'],
        [String.raw`(?<![A-Za-z\\{_])R_i`, 'Ri'], [String.raw`Z_i`, 'Zi'], [String.raw`\\varepsilon_i`, 'eps'], [String.raw`(?<![A-Za-z\\{_])X(?![A-Za-z_])`, 'X'], [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'],
        [String.raw`\\rho(?![A-Za-z])`, 'R'], [String.raw`(?<![A-Za-z\\{_])w(?![A-Za-z_])`, 'w'], [String.raw`(?<![A-Za-z\\{_])M(?![A-Za-z_])`, 'M'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'],
        [String.raw`(?<![A-Za-z\\{_])b(?![A-Za-z_])`, 'b'], [String.raw`(?<![A-Za-z\\{_])L_(?:i|j)`, 'L'], [String.raw`(?<![A-Za-z\\{_])V_i`, 'V'], [String.raw`(?<![A-Za-z\\{_])a_i`, 'a'],
        [String.raw`(?<![A-Za-z\\{_])C_j`, 'C'], [String.raw`(?<![A-Za-z\\{_])E\^\*`, 'E'], [String.raw`H_(?:e|c|\{fx\})`, 'H'], [String.raw`\\omega`, 'om'],
      ],
      terms: [
        ['Cooke ratio', 'Cooke ratio', 'Own funds / risk-weighted assets ≥ 8% (Basel I, 1988).'], ['credit equivalent', 'Credit equivalent', 'The on-balance-sheet equivalent of an off-balance-sheet item or derivative.'],
        ['netting', 'Netting', 'Combining the positive and negative values of the deals with one counterparty in the event of its default.'], ['risk weight', 'Risk weight (RW)', 'The percentage that multiplies the exposure; RWA = Σ RW × exposure.'],
        ['standardised approach', 'Standardised approach', 'A credit risk method based on external ratings and regulatory weights.'], ['IRB', 'IRB', 'Internal ratings-based approach: the bank\'s own PD (and in A-IRB LGD, EAD, M) estimates, regulatory capital function.'],
        ['capital function', 'Capital function', 'The formula given by the CRR: K = LGD · [N(...) − PD] · MA.'], ['provisions', 'Provisions (Prov)', 'The amount set aside for expected credit losses (impairment).'],
        ['expected loss', 'Expected loss (EL)', 'PD · LGD · EAD: the average loss.'], ['unexpected loss', 'Unexpected loss (UL)', 'The difference between the 99.9% loss and the expected loss.'],
        ['granular', 'Granular portfolio', 'A portfolio of many exposures, each of them small.'], ['output floor', 'Output floor', 'RWA calculated with internal models is at least 72.5% of the standardised RWA.'],
        ['SME', 'SME', 'Small and medium-sized enterprise (sales below EUR 50 million).'], ['ECAI', 'ECAI', 'Recognised external credit assessment institution.'], ['own funds', 'Own funds', 'CET1 + AT1 + Tier 2.'],
        ['Vasicek', 'Vasicek model', 'A one-factor Gaussian copula model for the default rate of a large portfolio (1987).'], ['conversion factor', 'Credit conversion factor (CF)', 'The proportion of an off-balance-sheet item expected to become an exposure.'],
        ['rating', 'Rating', 'Classification of creditworthiness (external: S&P, Moody\'s, Fitch; internal: the bank\'s own system).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizNet(c.querySelector('#viz-net')); vizIRB(c.querySelector('#viz-irb')); vizVas(c.querySelector('#viz-vas')); vizCmp(c.querySelector('#viz-cmp'));
      wireJumps(c);
    },
  };
})();
