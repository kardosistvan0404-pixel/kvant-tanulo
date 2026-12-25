/* English version of js/topics/pkk-t07.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);
  const M1 = v => n1(v / 1e6) + ' M', M2 = v => n2(v / 1e6) + ' M';

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  // előjeles sáv (a nulla középen) és csak pozitív sáv (a nulla bal oldalon)
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function bs(S, K, r, T, s) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r + s * s / 2) * T) / sq, d2 = d1 - sq, DK = K * Math.exp(-r * T);
    return { c: S * normCdf(d1) - DK * normCdf(d2), p: DK * normCdf(-d2) - S * normCdf(-d1), dc: normCdf(d1), dp: normCdf(d1) - 1, g: normPdf(d1) / (S * sq), v: S * normPdf(d1) * Math.sqrt(T) };
  }

  // ---------- A CRR 339. cikk 2. táblázata: lejárati sávok, súlyok, feltételezett hozamváltozás ----------
  const W = [0, 0.2, 0.4, 0.7, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75, 4.5, 5.25, 6, 8, 12.5].map(x => x / 100);
  const DY = [0, 1, 1, 1, 0.9, 0.8, 0.75, 0.75, 0.7, 0.65, 0.6, 0.6, 0.6, 0.6, 0.6];
  const UB_HI = [1 / 12, 0.25, 0.5, 1, 2, 3, 4, 5, 7, 10, 15, 20, Infinity];
  const UB_LO = [1 / 12, 0.25, 0.5, 1, 1.9, 2.8, 3.6, 4.3, 5.7, 7.3, 9.3, 10.6, 12, 20, Infinity];
  const LAB_HI = ['≤1 mo', '1–3 mo', '3–6 mo', '6–12 mo', '1–2 y', '2–3 y', '3–4 y', '4–5 y', '5–7 y', '7–10 y', '10–15 y', '15–20 y', 'over 20 y'];
  const LAB_LO = ['≤1 mo', '1–3 mo', '3–6 mo', '6–12 mo', '1–1.9 y', '1.9–2.8 y', '2.8–3.6 y', '3.6–4.3 y', '4.3–5.7 y', '5.7–7.3 y', '7.3–9.3 y', '9.3–10.6 y', '10.6–12 y', '12–20 y', 'over 20 y'];
  const SH_HI = ['1h', '3h', '6h', '1y', '2', '3', '4', '5', '7', '10', '15', '20', '20+'];
  const SH_LO = ['1h', '3h', '6h', '1y', '1.9', '2.8', '3.6', '4.3', '5.7', '7.3', '9.3', '10.6', '12', '20', '20+'];
  const band = (t, low) => (low ? UB_LO : UB_HI).findIndex(u => t <= u + 1e-12);
  const zone = i => i <= 3 ? 1 : i <= 6 ? 2 : 3;
  // beszámítás (matching) a 339. cikk szerint; a futamidő-alapú változat a 340. cikk szerint (csak zónák)
  function zoneMatch(zn) {
    const n = zn.slice(), mt = (i, j) => { if (n[i] * n[j] >= 0) return 0; const m = Math.min(Math.abs(n[i]), Math.abs(n[j])); n[i] -= Math.sign(n[i]) * m; n[j] -= Math.sign(n[j]) * m; return m; };
    const m12 = mt(0, 1), m23 = mt(1, 2), m13 = mt(0, 2);
    return { m12, m23, m13, res: Math.abs(n[0] + n[1] + n[2]), after: n };
  }
  function ladder(pos) {
    const L = Array(15).fill(0), S = Array(15).fill(0);
    pos.forEach(p => { const b = band(p.t, p.low), w = p.mv * W[b]; p.b = b; p.w = w; if (w >= 0) L[b] += w; else S[b] -= w; });
    let vm = 0; const net = L.map((l, i) => { vm += Math.min(l, S[i]); return l - S[i]; });
    const zm = [0, 0, 0], zn = [0, 0, 0];
    [1, 2, 3].forEach(z => { let a = 0, b = 0; net.forEach((v, i) => { if (zone(i) === z) { if (v > 0) a += v; else b -= v; } }); zm[z - 1] = Math.min(a, b); zn[z - 1] = a - b; });
    const m = zoneMatch(zn);
    const ch = { vert: 0.1 * vm, z1: 0.4 * zm[0], z2: 0.3 * zm[1], z3: 0.3 * zm[2], a12: 0.4 * m.m12, a23: 0.4 * m.m23, a13: 1.5 * m.m13, res: m.res };
    ch.tot = Object.values(ch).reduce((a, b) => a + b, 0);
    return { L, S, net, vm, zm, zn, m, ch };
  }
  function dmod(T, c, y) { // évente kuponfizető, T éves kötvény módosított átlagideje (a T, T−1, ... időpontokban fizet)
    let pv = 0, tp = 0; for (let t = T; t > 1e-9; t -= 1) { const cf = c + (t === T ? 1 : 0), d = Math.pow(1 + y, -t); pv += cf * d; tp += t * cf * d; }
    return tp / pv / (1 + y);
  }
  const dmodPar = (T, y) => (1 - Math.pow(1 + y, -T)) / y; // névértéken lévő (kupon = hozam) kötvény, folytonosan a lejáratban
  const DZ = [0.01, 0.0085, 0.007], dzone = d => d <= 1 ? 0 : d <= 3.6 ? 1 : 2;
  function durLadder(pos) {
    const L = [0, 0, 0], S = [0, 0, 0];
    pos.forEach(p => { p.z = dzone(p.dm); p.w = p.mv * p.dm * DZ[p.z]; if (p.w >= 0) L[p.z] += p.w; else S[p.z] -= p.w; });
    const zm = L.map((l, i) => Math.min(l, S[i])), zn = L.map((l, i) => l - S[i]), m = zoneMatch(zn);
    const ch = { zin: 0.02 * (zm[0] + zm[1] + zm[2]), a12: 0.4 * m.m12, a23: 0.4 * m.m23, a13: 1.5 * m.m13, res: m.res };
    ch.tot = Object.values(ch).reduce((a, b) => a + b, 0);
    return { L, S, zm, zn, m, ch };
  }

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    bb: { w: 900, h: 410, aria: 'The building block approach: decomposition, categories, summation',
      nodes: { P: party(100, 205, 'Positions', 'book + FX, commodities', 'me', 185), D: party(330, 205, 'Decomposition', 'derivative → underlying', 'ccp', 180),
        I: party(600, 45, 'Interest rate risk', 'specific + general (ladder)', 'mkt', 250), E: party(600, 125, 'Equity risk', 'gross 8% + net 8%', 'mkt', 250), X: party(600, 205, 'FX risk', '8%, if > 2% of own funds', 'mkt', 250),
        A: party(600, 285, 'Commodity risk', '15% net + 3% gross', 'mkt', 250), O: party(600, 365, 'Non-delta risk of options', 'gamma + vega', 'bank', 250), K: party(830, 205, 'Total capital', 'simple sum', 'me', 120) },
      edges: [{ from: 'P', to: 'D', color: 'c4' }, { from: 'D', to: 'I', color: 'c1' }, { from: 'D', to: 'E', color: 'c1' }, { from: 'D', to: 'X', color: 'c1' }, { from: 'D', to: 'A', color: 'c1' }, { from: 'D', to: 'O', color: 'c5' },
        { from: 'I', to: 'K', color: 'c3' }, { from: 'E', to: 'K', color: 'c3' }, { from: 'X', to: 'K', color: 'c3' }, { from: 'A', to: 'K', color: 'c3' }, { from: 'O', to: 'K', color: 'c3' }],
      caption: 'The building block approach: we decompose every position into positions in underlyings, net them within each risk category (and, for interest rates, each currency), multiply them by fixed percentages, and finally simply add up the partial results. There is no diversification benefit between the categories.' },
    fwd: { type: 'cf', n: 1, w: 760, rowH: 104, left: 210, right: 140, rows: [
      { name: 'Forward sale', sub: 'EUR 1000 for HUF, at 405', flows: [{ t: 1, v: -60, text: '−1000 EUR', color: 'c2' }, { t: 1, v: 70, text: '+HUF 405,000', color: 'c3' }] },
      { name: '= HUF bond (long)', sub: 'interest rate, HUF ladder, 1–3 mo', flows: [{ t: 1, v: 70, text: '+HUF 405,000', color: 'c3' }] },
      { name: '+ EUR bond (short)', sub: 'interest rate, EUR ladder, 1–3 mo', flows: [{ t: 1, v: -60, text: '−1000 EUR', color: 'c2' }] },
      { name: '+ EUR/HUF currency (short)', sub: 'FX position: −EUR 1000', flows: [{ t: 0, v: -45, text: '−1000 EUR', color: 'c4' }] }],
      ticks: ['2024.10.04 (today)', '2024.12.31 (maturity)'], caption: 'The decomposition in the lecture: the forward sale of currency is the sum of a long forint zero-coupon bond, a short euro zero-coupon bond and a short euro currency position. The interest rate positions go onto the maturity ladder of their own currency (88 days: the 1–3 month band), the currency position goes into the open FX position, where it cancels the long EUR 1000 in cash.' },
    bond: { type: 'cf', n: 3, w: 760, rowH: 96, left: 210, right: 60, rows: [
      { name: '100 bonds 2026/D', sub: '2.75% coupon, face value HUF 10,000', flows: [{ t: 1, v: 18, text: '+27,500' }, { t: 2, v: 18, text: '+27,500' }, { t: 3, v: 100, text: '+1,027,500' }] },
      { name: '1st zero-coupon bond', sub: '79 days: 1–3 mo band', flows: [{ t: 1, v: 18, text: '+27,500', color: 'c1' }] },
      { name: '2nd zero-coupon bond', sub: '1.22 years: 1–1.9 y band', flows: [{ t: 2, v: 18, text: '+27,500', color: 'c1' }] },
      { name: '3rd zero-coupon bond', sub: '2.22 years: 1.9–2.8 y band', flows: [{ t: 3, v: 100, text: '+1,027,500', color: 'c1' }] }],
      ticks: ['2024.10.04', '2024.12.22', '2025.12.22', '2026.12.22'], caption: 'The decomposition in the lecture: every cash flow of the bond is a separate zero-coupon bond, entered with its present value in its own maturity band. Since a zero-coupon bond has no coupon (0% < 3%), the “coupon below 3%” column of table 2 applies. It is simpler to classify the whole bond in one piece by its maturity and coupon; both solutions are allowed.' },
    irs: { type: 'cf', n: 4, w: 760, rowH: 100, left: 210, right: 70, rows: [
      { name: 'Payer swap', sub: 'pays fixed, receives BUBOR', flows: [1, 2, 3, 4].map(t => ({ t, v: -30, text: '−fixed', color: 'c2' })).concat([0.5, 1.5, 2.5, 3.5].map(t => ({ t, v: 26, text: 'BUBOR', color: 'c1' }))) },
      { name: '= Short fixed-rate bond', sub: '4 years, the fixed coupon', flows: [1, 2, 3].map(t => ({ t, v: -30, text: '−fixed', color: 'c2' })).concat([{ t: 4, v: -100, text: '−(100 + fixed)', color: 'c2' }]) },
      { name: '+ Long floating-rate bond', sub: 'only until the next fixing', flows: [{ t: 0.5, v: 100, text: '+(100 + BUBOR)', color: 'c1' }] }],
      ticks: ['today', 'year 1', 'year 2', 'year 3', 'year 4'], caption: 'Decomposition of an interest rate swap: the payer is short a fixed-rate bond with the same maturity as the swap, and long a floating-rate bond. The floating leg is repriced at the next rate fixing (half a year from now here), so in terms of interest rate risk it is like a zero-coupon bond maturing then. The notional cancels between the two legs, only the maturity difference remains.' },
    opt: { w: 860, h: 230, aria: 'Mapping an option in the standardised approach',
      nodes: { O: party(120, 115, 'Option', 'bought or written', 'me', 150), D: party(420, 50, 'Delta equivalent (linear part)', 'Δ · market value of the underlying', 'mkt', 260), G: party(420, 180, 'Non-delta risk', 'curvature (gamma), volatility (vega)', 'bank', 260),
        L: party(730, 50, 'Equity / interest rate / FX', 'netted with the other positions', 'ccp', 220), K: party(730, 180, 'Separate capital requirement', 'option add-on', 'ccp', 200) },
      edges: [{ from: 'O', to: 'D', color: 'c1' }, { from: 'O', to: 'G', color: 'c5' }, { from: 'D', to: 'L', color: 'c1' }, { from: 'G', to: 'K', color: 'c5' }],
      caption: 'The option splits into two parts: the delta equivalent behaves like the underlying, so it goes into the relevant category (equity, interest rate ladder, FX) together with the other positions. Separate capital is required for the gamma and vega risk not captured by delta (Regulation 528/2014/EU).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 7</p>
  <h1>The capital requirement for market risk under the standardised approach</h1>
  <p class="hero-lead">Most banks, and in Hungary practically all of them, calculate the capital requirement of the trading book with this method. The logic is simple: we decompose the positions (including derivatives) into underlyings, net them, then multiply them by weights prescribed by the regulator. This topic goes through the rules for shares, bonds, currencies, commodities and options, and calculates the example of the lecture.</p>
  <div class="hero-formula">$$K_{\text{market}} = \htmlClass{c-beta}{K_{\text{interest}} + K_{\text{share}}} + K_{\text{currency}} + K_{\text{comm}} + \htmlClass{c-prem}{K_{\text{option}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>position risk: specific + general</span><span><i class="c-prem-bg"></i>non-delta (gamma, vega) risk of options</span></div>
  </div>
  <ol class="story">
    <li><a href="#t7-lebontas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="22" width="30" height="20" rx="4" fill="currentColor"/><path d="M40 32 H56" stroke="currentColor" stroke-width="2"/><rect x="60" y="6" width="22" height="14" rx="3" fill="var(--hero-accent)"/><rect x="60" y="25" width="22" height="14" rx="3" fill="var(--hero-accent)"/><rect x="60" y="44" width="22" height="14" rx="3" fill="var(--hero-accent)"/><path d="M86 32 H112" stroke="currentColor" stroke-width="2"/></svg><b>1. Decomposition</b><span>derivative → underlying</span></a></li>
    <li><a href="#t7-reszveny"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="16" height="40" fill="currentColor"/><rect x="36" y="30" width="16" height="24" fill="currentColor"/><rect x="70" y="20" width="16" height="34" fill="var(--hero-accent)"/><rect x="92" y="40" width="16" height="14" fill="var(--hero-accent)"/></svg><b>2. Equity</b><span>gross and net 8%</span></a></li>
    <li><a href="#t7-altalanos"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 34 H114" stroke="currentColor" stroke-width="1.5"/><rect x="10" y="22" width="9" height="12" fill="currentColor"/><rect x="24" y="14" width="9" height="20" fill="currentColor"/><rect x="38" y="34" width="9" height="14" fill="var(--hero-accent)"/><rect x="58" y="10" width="9" height="24" fill="currentColor"/><rect x="72" y="34" width="9" height="20" fill="var(--hero-accent)"/><rect x="92" y="18" width="9" height="16" fill="currentColor"/></svg><b>3. Rate ladder</b><span>bands, zones, matching</span></a></li>
    <li><a href="#t7-opciok"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 L60 54 L112 10" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 54 C 50 54, 70 40, 112 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Options</b><span>delta + gamma + vega</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t7-hatter">Theory</a><a href="#t7-menet">Steps of the calculation</a><a href="#t7-lebontas">Decomposition</a><a href="#t7-reszveny">Shares</a><a href="#t7-egyedi">Bonds: specific</a> <a href="#t7-altalanos">Bonds: general</a><a href="#t7-duration">Duration-based</a><a href="#t7-deviza">FX</a><a href="#t7-aru">Commodities</a><a href="#t7-opciok">Options</a><a href="#t7-pelda">The example of the lecture</a> <a href="#t7-folyamat">Daily process</a><a href="#t7-hibak">Mistakes</a><a href="#t7-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t7-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Standardised approach</b><i>formula set by the regulator</i><p>A way of calculating the capital requirement prescribed by the regulator: how each position has to be decomposed, by what weight it is multiplied, and what may be offset against what. The bank estimates nothing, so every bank gets the same number for the same portfolio.</p></div>
  <div><b>Position</b><i>long / short</i><p>Long position: the bank owns the asset, or has a contract that makes a profit when the price of the asset rises. Short position: a fall in the price makes a profit (the bank has sold it, shorted it or sold it forward). We write it with a sign: long +, short −.</p></div>
  <div><b>Gross and net position</b><i>gross / net</i><p>Gross: the sum of the absolute values of long and short positions (the gross of +100 and −40 is 140). Net: the signed sum (the net of +100 and −40 is +60). The gross approximates the risk of the individual issuers, the net the risk affecting the market as a whole.</p></div>
  <div><b>Specific risk</b><i>issuer risk</i><p>A price change that comes from the issuer's own situation (a bad quarterly report, a downgrade). A long position in OTP and a short one in MOL do not cancel it, so it is counted on a gross basis.</p></div>
  <div><b>General risk</b><i>general market risk</i><p>A price change that comes from the movement of the market as a whole (a fall of the entire stock market, a rise of the yield curve). Long and short positions cancel it, so it is counted on a net basis.</p></div>
  <div><b>Decomposition</b><i>breaking down derivatives</i><p>Derivatives have no weight “of their own”: they have to be decomposed into positions in underlyings. A forward sale of currency, for example, is a long forint zero-coupon bond, a short foreign currency zero-coupon bond and a short currency position (section 2).</p></div>
  <div><b>Maturity band and zone</b><i>maturity band, zone</i><p>For interest rate risk we sort the positions into 13 or 15 bands by the time remaining to maturity (for a floating rate, to the next rate fixing); the bands form three zones: short (below 1 year), medium (1–4 years) and long (above 4 years).</p></div>
  <div><b>Matching</b><i>offsetting</i><p>A long and a short interest rate position partly cancel each other. Because the yield curve does not move in parallel, the cancellation is not complete: a small percentage of the matched part still has to be covered by capital (the vertical and horizontal “disallowance”).</p></div>
  <div><b>Delta equivalent</b><i>linear counterpart</i><p>The “linear counterpart” of the option: delta × the market value of the underlying. For a small price change the option behaves like this amount of the underlying, so this is what goes into the equity, interest rate or FX position (Topic 5).</p></div>
  <div><b>Open FX position</b><i>net open FX position</i><p>For each currency, the difference between claims and liabilities (including forwards), in forints. The bank's whole position counts, not only that of the trading book.</p></div>
  <div><b>Own funds</b><i>regulatory capital</i><p>The bank's own loss-absorbing resources (CET1 + AT1 + Tier 2, Topic 6). For FX risk they are also a threshold: if the open position is below 2% of them, there is no capital requirement.</p></div>
  <div><b>COREP</b><i>common reporting</i><p>The uniform EU supervisory reporting templates of the EBA. Banks report the result of the standardised approach to the supervisor (MNB) in these: there is a separate template for interest rate, equity, FX and commodity risk.</p></div>
</div>

<h3>A little history: the building block approach</h3>
<p>The 1993 consultation paper of the Basel Committee and then the <b>1996 market risk amendment</b> prescribed a simple method for the trading book that every bank can calculate. It is called the “building block approach”: we break the portfolio into risk categories, calculate capital separately for each, and add them up at the end. In the European Union it was introduced by the Capital Adequacy Directive (CAD, 93/6/EEC), in Hungary by Government Decree 244/2000; today it is in Part Three of the <b>CRR</b> (Articles 325–361), in directly applicable form.</p>
<p>The weights did not come from nowhere. The weight for interest rate risk is the product of the modified duration of an 8% coupon bond and a “typical” yield change; the 8% equity weight is roughly the size of a bad market move over two weeks. According to the lecturer, the internal model is not used in Hungarian practice because it is not worth it, so this topic describes the everyday life of banks in Hungary. The alternative standardised approach of the FRTB (Topic 6) will be sensitivities-based, and it replaces this method from 2027 at banks with larger trading books.</p>
<div class="deal" data-deal="bb"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Decompose, net, multiply</strong><p>Every derivative is broken down into positions in underlyings, these are netted within each category, then multiplied by the regulatory weights. The calculation is transparent and verifiable.</p></div>
  <div class="tile t2"><strong>Specific on gross, general on net</strong><p>An issuer's own risk is not hedged by an opposite position in another issuer, so it is counted on a gross basis; market risk is, so it is counted on a net basis.</p></div>
  <div class="tile t3"><strong>Cautious diversification</strong><p>There is no offsetting between the categories, and even on the interest rate ladder it is only partial. The standardised capital is therefore usually higher than the VaR of a well-diversified portfolio, but not necessarily higher than the internal model capital calculated with the multiplier of 3.</p></div>
</div>

<details class="derive"><summary>Derivation: where do the interest rate weights come from, and why is the matching not complete?</summary>
<p><b>Weight = duration × yield change.</b> For a small yield change, the relative change in the price of a bond is $\Delta P/P \approx -D^*\,\Delta y$ (Topic 4). Table 2 gives for each band an assumed yield change ($\Delta y$: 1 percentage point below 1 year, 0.6 percentage points at long maturities, because long yields fluctuate less) and a weight. The weight is the product of the $D^*$ of a bond with an 8% coupon in the middle of the band and $\Delta y$. For example, in the 4–5 year band $\Delta y = 0.75\%$, for a 4.5-year bond with an 8% coupon $D^* \approx 3.7$, and $3.7 \cdot 0.75\% \approx 2.75\%$, which is exactly the weight of the band. The weighted position is therefore the loss caused by the assumed yield shock: $\text{weighted} = \text{MV}\cdot D^*\cdot\Delta y$. The chart in section 5 shows this band by band.</p>
<p><b>Why are there two columns?</b> At the same maturity, a low-coupon bond has a longer duration (a larger part of the money comes at the end). Shorter maturity limits therefore belong to coupons below 3%: for example, a low-coupon bond of 3.6–4.3 years gets the same weight (2.75%) as a high-coupon one of 4–5 years.</p>
<p><b>Why is the matching not complete?</b> A 7-year long and a 9-year short bond hedge each other completely only if the 7- and 9-year yields move by exactly the same amount. In reality the slope and the shape of the curve change too (Topic 4, principal components: level, slope, curvature). The further apart the two maturities are, the less the two yields are correlated, so the larger the disallowed part: 10% within the same band, 30–40% within the same zone, 40% between adjacent zones, and 150% between the short and the long zone (here the offsetting actually means additional risk: a bet on a change in the slope).</p>
<p><b>Why is the equity weight 8%?</b> If the annual volatility of a stock index is about 25%, the 10-day volatility is $25\%\cdot\sqrt{10/250} = 5\%$, and the 99% 10-day VaR is $2.33\cdot 5\% \approx 11.6\%$. The 8% general + 8% specific = 16% is of this order of magnitude for a single share (the volatility of a single share is larger than that of the index). The weights therefore give capital roughly comparable to a 99%, 10-day internal model, without the multiplier.</p>
</details>

<h3>The assumptions of the standardised approach, and why they are needed</h3>
<div class="assume">
<p><b>1. Every derivative can be decomposed into a sum of positions in underlyings.</b> This makes it possible for a forward, a swap or an option to go into the same categories as bonds and shares. For linear products (forward, futures, swap) the decomposition is exact; for options it is only the delta approximation, which is why options need separate gamma and vega capital.</p>
<p><b>2. The specific risk of an issuer can be netted only against itself.</b> A long and a short position in OTP (for example a forward sale of OTP) cancel each other, so the net position per issuer counts; between different issuers, however, there is no offsetting. If this were not so, the bank could “hedge” a bad bond by shorting a good one, while the default risk would remain.</p>
<p><b>3. Market (general) risk can be fully netted within the same market.</b> A long position in one domestic share and a short position in another are together less sensitive to the market as a whole. This assumption means perfect correlation between the shares through the market factor; in reality some risk remains because of differences in beta, and the specific capital covers this.</p>
<p><b>4. Interest rate positions can be netted only within a currency, and even there only partly.</b> The forint and euro yield curves do not move together, so a separate ladder is needed for each currency. Within a currency the matching is partial because the shape of the curve changes (slope, curvature), and it becomes smaller as the maturities move apart.</p>
<p><b>5. There is no diversification between the risk categories.</b> We simply add up the interest rate, equity, FX and commodity capital, as if the worst cases occurred at the same time. This is a cautious (and simple) assumption: correlations change in a crisis, and the regulator does not want the bank to hold less capital by relying on favourable correlations.</p>
<p><b>6. The weights are the same for every bank and every market.</b> A forint bond and a Swiss franc bond get the same weight, although their volatilities differ. This is the greatest weakness of the method (insensitivity to risk), and this is why the FRTB introduced risk weights and correlations that differ by bucket and maturity.</p>
</div>
</section>

<section class="sec" id="t7-menet">
<h2><span class="num">1</span>The steps of the calculation and the elements of the capital requirement</h2>
<p>According to the lecture, the elements of the capital requirement of the trading book are: <b>position risk</b> (general: equity, interest rate, FX, commodity; specific: only shares and bonds), <b>option risk</b> (vega and gamma), <b>counterparty risks</b> (settlement, securities financing and OTC derivative transactions, Topic 12), the <b>CVA capital requirement</b> and the additional requirement for large exposures. This topic discusses the market part (position, FX, commodity and option risk). An important difference: position risk has to be calculated only for the items of the trading book, whereas FX and commodity risk apply to the bank's <b>whole</b> position (a foreign currency loan held in the banking book also creates an open FX position).</p>
<table class="t"><tr><th>Category</th><th>Specific risk</th><th>General risk</th><th>Mire vonatkozik</th></tr>
<tr><td>Share</td><td>8% × gross position</td><td>8% × net position (per market)</td><td>trading book</td></tr>
<tr><td>Debt securities (bonds)</td><td>0–12% by issuer and residual maturity</td><td>maturity-based or duration-based ladder, per currency</td><td>trading book</td></tr>
<tr><td>Currency (and gold)</td><td colspan="2">8% × total net FX position, if it exceeds 2% of own funds</td><td>whole balance sheet</td></tr>
<tr><td>Commodity</td><td colspan="2">15% × net + 3% × gross (simplified), or maturity ladder</td><td>whole balance sheet</td></tr>
<tr><td>Non-delta risk of options</td><td colspan="2">simplified, delta-plus (gamma + vega) or scenario approach</td><td>wherever there is an option</td></tr>
<tr><td>Units of investment funds</td><td colspan="2">according to the lecture 40% without look-through; if the portfolio is known, by the look-through portfolio</td><td>trading book</td></tr>
</table>
<ol class="steps">
  <li><span class="who">Front office systems</span><b>Collecting positions.</b> Every deal in its end-of-day state: securities, forwards, swaps, options, currency accounts, foreign currency items of the banking book.</li>
  <li><span class="who">Risk management</span><b>Decomposition.</b> Derivatives into positions in underlyings; bonds (if desired) into cash flows; options into delta equivalents; fund units into their portfolios.</li>
  <li><span class="who">Risk management</span><b>Classification and netting.</b> Shares by issuer and market, interest rates by currency and band, FX by currency, commodities by type.</li>
  <li><span class="who">Risk management</span><b>Weighting and matching.</b> Specific and general weights, vertical and horizontal matching on the interest rate ladder, FX threshold, option add-on.</li>
  <li><span class="who">Finance, reporting</span><b>Summation and reporting.</b> The sum of the partial results is the capital requirement for market risk; ×12.5 gives the market RWA. It is reported to the MNB quarterly in COREP templates.</li>
</ol>
</section>

<section class="sec" id="t7-lebontas">
<h2><span class="num">2</span>The rules of decomposition into risk factors</h2>
<p>The main principle of the lecture: <b>“derivative positions have to be decomposed into positions in underlyings and netted, and these positions have to be multiplied afterwards. Options have no interest rate risk.”</b> The last sentence means that in the standardised approach a stock option gives only a delta-equivalent share position; its interest rate sensitivity (rho), which comes from financing the hedge, does not have to be taken into account. The logic of the decomposition is the same as that of the mapping used for VaR in Topics 3–5: the value of a deal is the sum of the values of as many underlyings as the cash flows and price exposures it contains.</p>
<table class="t"><tr><th>Deal</th><th>Decomposition into positions in underlyings</th><th>Where it goes</th></tr>
<tr><td>Buying a share forward (forward, futures)</td><td>long share + short zero-coupon bond to maturity (the price to be paid)</td><td>equity (specific and general), interest rate ladder</td></tr>
<tr><td>Selling a currency forward</td><td>long forint zero-coupon bond + short foreign currency zero-coupon bond + short currency position</td><td>two interest rate ladders, FX position</td></tr>
<tr><td>Interest rate swap (payer swap)</td><td>short fixed-rate bond (swap maturity) + long floating-rate bond (until the next fixing)</td><td>interest rate ladder</td></tr>
<tr><td>FRA (bought)</td><td>long zero-coupon bond to the start of the period + short zero-coupon bond to its end</td><td>interest rate ladder</td></tr>
<tr><td>Bond forward (futures)</td><td>long underlying bond + short zero-coupon bond to delivery</td><td>interest rate: specific + general</td></tr>
<tr><td>Option</td><td>delta × underlying (+ separate gamma and vega capital)</td><td>the category of the underlying + option add-on</td></tr>
<tr><td>Bond</td><td>in one piece by its maturity and coupon, or into zero-coupon bonds, one per cash flow</td><td>interest rate ladder, specific risk</td></tr>
</table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Forward</span>$$f = S - \text{PV}(K)$$<p>The value of a forward is the promise “I receive a share, I pay $K$”: long the underlying and short a zero-coupon bond (Topic 5). The two legs go into separate risk categories.</p></div>
  <div class="fcard"><span class="flabel">Interest rate swap</span>$$V_{\text{payer}} = B_{\text{float}} - B_{\text{fixed}}$$<p>The payer “holds” a floating-rate bond and has “issued” a fixed-rate one. The notional cancels, only the maturity difference between the two legs causes interest rate risk.</p></div>
  <div class="fcard"><span class="flabel">Option</span>$$\text{delta equiv.} = \Delta\cdot N\cdot S$$<p>For a small price change the option behaves like $\Delta$ units of the underlying; this delta equivalent goes beside the other positions.</p></div>
</div>
<div class="deal" data-deal="fwd"></div>
<div class="deal" data-deal="irs"></div>
<div class="deal" data-deal="bond"></div>
</section>

<section class="sec" id="t7-reszveny">
<h2><span class="num">3</span>Position risk of shares</h2>
<p>The capital requirement for equity risk has two parts. <b>Specific</b> risk covers the issuer's own fate: 8% of the gross position. <b>General</b> risk covers the movement of the market as a whole: 8% of the net position, separately for each national market. Within one issuer we net first (a long position in OTP shares and a forward sale of OTP cancel each other), so the gross is the sum of the absolute values of the net positions per issuer. According to the Dömötör–Miskó article, the earlier Hungarian rule prescribed only 4% for specific risk (for a well-diversified, liquid portfolio); since the 2012 amendment it is 8%.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Specific risk</span>$$K_{\text{idiosyncratic}} = 8\%\cdot\sum_i \left|x_i\right|$$<p>$x_i$: the net position in the $i$-th issuer (at market value). Both long and short positions increase it.</p></div>
  <div class="fcard"><span class="flabel">General risk</span>$$K_{\text{gen}} = 8\%\cdot\left|\sum_i x_i\right|$$<p>Per market (for example the positions on the Budapest Stock Exchange together). Long and short positions cancel each other.</p></div>
  <div class="fcard"><span class="flabel">Together</span>$$K_{\text{share}} = 8\%\left(\sum_i|x_i| + \left|\sum_i x_i\right|\right)$$<p>For a single long position this is 16%; for a perfectly balanced long–short book only 8% of the gross.</p></div>
</div>
<p>Try it: set the MOL position to negative and see how the general part falls while the specific part grows. If the net of the three positions is zero, only specific risk remains.</p>
<div class="viz" id="viz-eq"></div>
</section>

<section class="sec" id="t7-egyedi">
<h2><span class="num">4</span>Bonds: specific risk</h2>
<p>The specific risk of debt securities is the risk of the default and downgrade of the issuer. The capital is the product of the net position (per issuer and issue) and a weight that depends on the quality of the issuer and the residual maturity (CRR Article 336). The residual maturity matters because over a longer time there is a greater chance of a deterioration in quality. The “specific 0–8%” of the lecture is the most frequent range; in the worst rating category it can be 12%.</p>
<table class="t"><tr><th>Issuer, rating</th><th>≤ 6 months</th><th>6–24 months</th><th>&gt; 24 months</th></tr>
<tr><td>Central government, best category (credit quality step 1), or domestic government bond in its own currency</td><td colspan="3">0%</td></tr>
<tr><td>Central government, categories 2–3, or a “qualifying” (investment grade) item</td><td>0.25%</td><td>1.00%</td><td>1.60%</td></tr>
<tr><td>Central government, categories 4–5, other (non-qualifying) item</td><td colspan="3">8%</td></tr>
<tr><td>Category 6 (speculative, close to default)</td><td colspan="3">12%</td></tr>
</table>
<p>The specific weight of a Hungarian government bond issued in forints and funded in forints is 0%, so the 2026/D bond in the example of the lecture causes only general interest rate risk. For a corporate bond, however, the specific part is often of the same size as the general one: HUF 100 million of a 3-year investment grade corporate bond requires specific capital of HUF 1.6 million, while the general interest rate risk (1.75% weight, if it stands alone) is HUF 1.75 million.</p>
</section>

<section class="sec" id="t7-altalanos">
<h2><span class="num">5</span>Bonds: general interest rate risk, maturity-based method</h2>
<p>General interest rate risk is the risk of a shift in the yield curve. There are two methods to choose from: the <b>maturity-based</b> (CRR Article 339) and the <b>duration-based</b> (Article 340) one. Both use a separate “ladder” for each currency; there is no offsetting between currencies. In the maturity-based method we sort the positions into bands by residual maturity (for a floating rate, by the time to the next rate fixing) and coupon, and multiply them by the weight of the band.</p>
<table class="t"><tr><th>Zone</th><th>Coupon ≥ 3%</th><th>Coupon &lt; 3%</th><th>Weight</th><th>Assumed yield change</th></tr>
<tr><td rowspan="4">1 (short)</td><td>0–1 month</td><td>0–1 month</td><td>0.00%</td><td>–</td></tr>
<tr><td>1–3 months</td><td>1–3 months</td><td>0.20%</td><td>1.00</td></tr>
<tr><td>3–6 months</td><td>3–6 months</td><td>0.40%</td><td>1.00</td></tr>
<tr><td>6–12 months</td><td>6–12 months</td><td>0.70%</td><td>1.00</td></tr>
<tr><td rowspan="3">2 (medium)</td><td>1–2 y</td><td>1.0–1.9 y</td><td>1.25%</td><td>0.90</td></tr>
<tr><td>2–3 y</td><td>1.9–2.8 y</td><td>1.75%</td><td>0.80</td></tr>
<tr><td>3–4 y</td><td>2.8–3.6 y</td><td>2.25%</td><td>0.75</td></tr>
<tr><td rowspan="8">3 (long)</td><td>4–5 y</td><td>3.6–4.3 y</td><td>2.75%</td><td>0.75</td></tr>
<tr><td>5–7 y</td><td>4.3–5.7 y</td><td>3.25%</td><td>0.70</td></tr>
<tr><td>7–10 y</td><td>5.7–7.3 y</td><td>3.75%</td><td>0.65</td></tr>
<tr><td>10–15 y</td><td>7.3–9.3 y</td><td>4.50%</td><td>0.60</td></tr>
<tr><td>15–20 y</td><td>9.3–10.6 y</td><td>5.25%</td><td>0.60</td></tr>
<tr><td>over 20 y</td><td>10.6–12 y</td><td>6.00%</td><td>0.60</td></tr>
<tr><td></td><td>12–20 y</td><td>8.00%</td><td>0.60</td></tr>
<tr><td></td><td>over 20 y</td><td>12.50%</td><td>0.60</td></tr>
</table>
<p>We then offset the weighted positions against each other step by step. In every step a percentage of the matched part has to be covered by capital, because the yields of the two positions do not move exactly together; at the end the unmatched remainder is a capital requirement in full.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Within a band (vertical)</span>$$10\%\cdot\sum_{\text{band}}\min(L_s, S_s)$$<p>The matched part of the long ($L_s$) and short ($S_s$) weighted positions in the same band. The reason: different maturities within the band, and the basis (different instruments).</p></div>
  <div class="fcard"><span class="flabel">2. Within a zone (horizontal)</span>$$40\%,\ 30\%,\ 30\%$$<p>We offset the net positions of the bands within each zone; 40% (zone 1) or 30% (zones 2 and 3) of the matched part. The yields of the short zone move together the least.</p></div>
  <div class="fcard"><span class="flabel">3. Between zones</span>$$40\%\ (1\text{–}2,\ 2\text{–}3), \quad 150\%\ (1\text{–}3)$$<p>The net positions of the zones, first between adjacent zones, then between zones 1 and 3. The latter is 150%: a short–long “hedge” is really a bet on the slope of the curve.</p></div>
  <div class="fcard"><span class="flabel">4. Remainder</span>$$100\%\cdot\left|\sum_{\text{zone}} \text{clean}\right|$$<p>Whatever remains open after the matching is a capital requirement in full. For a single position there is only this term.</p></div>
</div>
<p>In the chart below you hedge a long bond position of HUF 100 million with a short position (for example with the fixed leg of a payer swap or with a shorted government bond). Drag the maturity of the hedge: if it falls into the same band, only 10% remains; within the zone, 30–40%; in an adjacent zone, 40%; if it falls into the short zone, the matching gets a “penalty” of 150%. On the ladder the long weighted positions point upwards and the short ones downwards, coloured by zone.</p>
<div class="viz" id="viz-ladder"></div>
<h3>Why exactly these weights?</h3>
<p>The ratio of the weight to the assumed yield change is a “built-in” modified duration: $D^*_{\text{implied}} = \text{weight}/\Delta y$. The chart shows this at the middle of the bands, compared with the true modified duration of a bond with an 8% coupon trading at par and of a zero-coupon bond. The points of the “coupon ≥ 3%” column sit on the curve of the 8% bond, and the points of the “coupon &lt; 3%” column are closer to the zero-coupon bond; this is why the two columns exist.</p>
<div class="viz" id="viz-implied"></div>
</section>

<section class="sec" id="t7-duration">
<h2><span class="num">6</span>Duration-based method</h2>
<p>The duration-based method is more accurate: we do not take the weight from a table but calculate the modified duration of every bond ($D^*$, from the yield to maturity) and multiply it by the assumed yield change of the zone. We sort the positions into three zones by <b>modified duration</b> (not by maturity). The bank may choose this method, but then it has to apply it consistently.</p>
<table class="t"><tr><th>Zone</th><th>Modified duration</th><th>Assumed yield change</th></tr>
<tr><td>1.</td><td>0–1.0 y</td><td>1.00 percentage point</td></tr><tr><td>2.</td><td>1.0–3.6 y</td><td>0.85 percentage points</td></tr><tr><td>3.</td><td>over 3.6 y</td><td>0.70 percentage points</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Weighted position</span>$$\text{MV}\cdot D^*\cdot\Delta y_{\text{zone}}$$<p>The estimated price change caused by the yield shock (Topic 4, duration VaR). $D^* = D/(1 + y)$.</p></div>
  <div class="fcard"><span class="flabel">Matching</span>$$2\%,\ 40\%,\ 150\%,\ 100\%$$<p>Within a zone 2% of the matched part; between adjacent zones 40%; between zones 1 and 3 150%; the remainder 100%.</p></div>
  <div class="fcard"><span class="flabel">When is it more favourable?</span><p>For a well-hedged book: matching within a zone leaves only 2% (compared with the 10% + 30–40% of the maturity-based method), because the exact duration measures better how well one position hedges the other.</p></div>
</div>
<p>On the ladder above you can switch to this method with the “Duration-based” button: the same two positions, but classified by $D^*$ (calculated with a yield of 5% and annual coupons).</p>
</section>

<section class="sec" id="t7-deviza">
<h2><span class="num">7</span>FX risk</h2>
<p>The capital requirement for FX risk applies to the bank's <b>whole</b> open FX position (not only that of the trading book). For each currency we calculate the net position (spot assets and liabilities, forwards, delta equivalents of options, guarantees), converted into forints. The total net FX position is the larger of the sum of the net long positions and the sum of the net short positions (this is the “shorthand method”), plus the absolute value of the net gold position.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Total net FX position</span>$$\text{NOP} = \max\Big(\sum_{\text{long}} x_j,\ \sum_{\text{short}} |x_j|\Big) + |x_{\text{gold}}|$$<p>Long and short currencies do not cancel each other completely: only the larger side counts.</p></div>
  <div class="fcard"><span class="flabel">Capital requirement</span>$$K_{\text{currency}} = \begin{cases} 8\%\cdot\text{NOP}, & \text{if NOP} > 2\%\cdot\text{own funds}\\ 0, & \text{otherwise}\end{cases}$$<p>Above the threshold, capital is needed for the <b>whole</b> position (in the words of the lecture, “for all of it”), not only for the part above 2%. This is why there is a jump at the threshold.</p></div>
  <div class="fcard"><span class="flabel">Why the larger side?</span><p>If the forint weakens, the long currencies gain and the short currencies lose; the worst case is that the larger side moves unfavourably. The rule thus lies between two extremes: it assumes that currencies are correlated with each other, but not perfectly.</p></div>
</div>
<div class="viz" id="viz-fx"></div>
</section>

<section class="sec" id="t7-aru">
<h2><span class="num">8</span>Commodity risk</h2>
<p>Commodity risk (oil, gas, metals, agricultural products, emission allowances) also applies to the whole balance sheet. We net within each type of commodity; the CRR allows two simple methods and one internal method. Prices are more volatile than those of shares, and because of physical storage and transport there is also a large basis between forward prices of different maturities, so the weights are higher.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Simplified method</span>$$K = 15\%\cdot|\text{clean}| + 3\%\cdot\text{dirty}$$<p>Per type of commodity; the 3% covers basis and maturity risk, the 15% a change in the price level.</p></div>
  <div class="fcard"><span class="flabel">Maturity ladder</span>$$1.5\%\ \text{(within a band)},\ 0.6\%\ \text{(carried between bands)},\ 15\%\ \text{(remainder)}$$<p>The positions go into maturity bands; the charge is 1.5% on the matched part (spread risk), 0.6% per band on the position carried forward (cost of carry), and 15% on the part that remains open.</p></div>
  <div class="fcard"><span class="flabel">In the FRTB</span><p>The simplified standardised approach (CRR3) multiplies the current commodity capital by 1.9; the sensitivities-based method uses a separate weight and correlation for each commodity bucket (Topic 6).</p></div>
</div>
</section>

<section class="sec" id="t7-opciok">
<h2><span class="num">9</span>Options: delta equivalent and additional capital requirement</h2>
<p>The standardised approach treats an option in two ways. The <b>delta equivalent</b> (delta × the market value of the underlying) goes into the category of the underlying, where it is netted with the other positions (a stock option into the share position, an interest rate option onto the interest rate ladder, a currency option into the open FX position). For the risk not captured by delta, the curvature (gamma) and the change in volatility (vega), <b>separate capital</b> is required. This is governed by Delegated Regulation 528/2014/EU, with three increasingly complex methods.</p>
<div class="deal" data-deal="opt"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Simplified approach</span>$$\max\big(0;\ \min(\text{MV}_{\text{und}}\cdot 16\%;\ \text{MV}_{\text{option}}) - |\text{delta equiv.}|\cdot 16\%\big)$$<p>Only those who exclusively buy options may use it. The loss on a bought option is at most the premium, so the capital is never more than the value of the option. (The 16% here is the specific + general equity weight.)</p></div>
  <div class="fcard"><span class="flabel">2. Delta-plusz: gamma</span>$$\text{gamma impact} = \tfrac12\,\Gamma\cdot \text{VU}^2$$<p>$\text{VU}$ is the assumed move of the underlying: 8% of the market value for shares, 8% for currencies, the yield change of the ladder for interest rates. We sum per underlying; capital is needed only for a <b>negative</b> sum (net written options).</p></div>
  <div class="fcard"><span class="flabel">2. Delta-plusz: vega</span>$$\left|\sum \mathcal{V}\cdot 25\%\cdot\sigma\right|$$<p>We multiply vega by a relative shift of ±25% in implied volatility and sum per underlying; the sum of the absolute values is the capital.</p></div>
  <div class="fcard"><span class="flabel">3. Scenario approach</span>$$K = -\min(0;\ \text{PC} - \text{DE})$$<p>Full revaluation at no fewer than 7 price points (±8% for shares) and 3 volatility points (−25%, 0, +25%). From the price change in the worst scenario ($\text{PC}$) we subtract the part already covered by delta ($\text{DE}$, the product of the delta equivalent and the percentage price change of the scenario).</p></div>
</div>
<p>The gamma formula is the second-order Taylor approximation (Topic 5, delta-gamma method): $\Delta V \approx \Delta\cdot\Delta S + \tfrac12\Gamma\,\Delta S^2$. The first term is already in the delta equivalent, the second is the curvature. For a written option gamma is negative, so a large move in either direction causes a loss: this is what the gamma capital covers. The chart below calculates all three methods for an option position on an OTP share. The graph on the left shows the full revaluation and the delta and delta-gamma approximations; the grid is the scenario matrix.</p>
<div class="viz" id="viz-opt"></div>
</section>

<section class="sec" id="t7-pelda">
<h2><span class="num">10</span>The example of the lecture: 100 OTP, 2026/D, euros and a forward sale</h2>
<p>Position risk example 1 of the lecture (4 October 2024): <b>100 OTP shares</b>, <b>100 government bonds 2026/D</b> (2.75% coupon, maturing on 22 December 2026), <b>EUR 1000</b> in cash and a <b>forward sale of EUR 1000 for forints at a rate of 405</b>, maturing on 31 December 2024. The lecture shows the decomposed positions (see the cash flow diagrams in section 2); it gives the current capital requirement (under the CRR) in the FRTB example, as HUF 315,198. The chart goes through this calculation: the yields and the exchange rate are assumptions of the calculation, and you can change them.</p>
<div class="viz" id="viz-pelda"></div>
<p>What do we learn from it? 94% of the capital comes from the share (100 OTP: specific 8% + general 8%), although the bond is also a substantial position (about half the value of the shares). The forint government bond has no specific risk, and its general interest rate risk is small, because the weight for a maturity of 2.2 years is 1.75%. The FX position is zero, because the forward sale hedges the 1000 euros exactly; only a small euro interest rate position remains (the euro leg of the forward). With the alternative standardised approach of the FRTB the same portfolio would need HUF 1,606,795 (Topic 6), mainly because OTP would get an equity weight of 70%.</p>
</section>

<section class="sec" id="t7-folyamat">
<h2><span class="num">11</span>How does this work in a bank day by day?</h2>
<ol class="steps">
  <li><span class="who">Trader</span><b>Concluding the deal.</b> For example, a client buys 1 million euros forward as a hedge; the bank records this as a sale to the client in the front office system (client, amount, rate, maturity).</li>
  <li><span class="who">Back office</span><b>Confirmation, recording.</b> The deal goes into the accounts and into the risk management database; at the end of the day every position is shown at market value (mark-to-market).</li>
  <li><span class="who">Risk management</span><b>Limit monitoring.</b> The limits on the open FX position, the interest rate sensitivity (BPV) and the share position are monitored during the day and at its end; the calculation of the capital requirement is built on the same database.</li>
  <li><span class="who">Risk management</span><b>Standardised calculation.</b> Software (the lecturer's company, Ramasoft, for example, develops such systems) decomposes the deals, builds the ladders, does the matching, and gives the capital per category.</li>
  <li><span class="who">Finance, management</span><b>Capital planning.</b> The market RWA together with the credit and operational RWA gives the capital adequacy ratio; the management decides on trading limits on this basis.</li>
  <li><span class="who">MNB</span><b>Reporting and supervision.</b> It is reported quarterly in COREP templates (interest rate, equity, FX, commodity risk); in Pillar 2 (SREP) the supervisor may prescribe additional capital if the standardised approach underestimates some risk.</li>
</ol>
</section>

<section class="sec" id="t7-hibak">
<h2><span class="num">12</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Calculating both specific and general equity risk on the net position.</b><p class="ok">✓ Specific: gross (the sum of the absolute values of the positions netted per issuer) × 8%; general: net × 8%.</p></div>
  <div class="bad"><b>✗ Calculating FX capital only on the part above 2%.</b><p class="ok">✓ If the total net FX position exceeds 2% of own funds, the capital requirement is 8% of the whole position.</p></div>
  <div class="bad"><b>✗ Treating a forward as a single position.</b><p class="ok">✓ Decompose it: for example, a forward sale of currency = long HUF zero-coupon bond + short EUR zero-coupon bond + short EUR currency position.</p></div>
  <div class="bad"><b>✗ Matching forint and euro interest rate positions on one ladder.</b><p class="ok">✓ A separate ladder for each currency; there is no offsetting between currencies.</p></div>
  <div class="bad"><b>✗ Expecting a smaller weight for matching between zones 1 and 3 than between adjacent ones.</b><p class="ok">✓ 150%: “hedging” a short with a long maturity is really a bet on the slope of the curve, so matching between these zones attracts the highest charge.</p></div>
  <div class="bad"><b>✗ Including the option in the share position with its full notional.</b><p class="ok">✓ Only the delta equivalent goes there; separate capital is required for gamma and vega risk (or the scenario approach).</p></div>
  <div class="bad"><b>✗ Calculating gamma capital for positive gamma too.</b><p class="ok">✓ Capital is needed only for a net negative gamma impact (written options); the curvature of a bought option is favourable.</p></div>
</div>
</section>

<section class="sec" id="t7-quiz">
<h2><span class="num">13</span>Practice questions</h2>
<div class="quiz">
<details><summary>The share positions of a bank: +300 million HUF OTP, −120 million HUF Richter, +50 million HUF Magyar Telekom. What is the capital requirement for equity risk?</summary>
<div class="ans">Gross: $300 + 120 + 50 = 470$, specific: $8\%\cdot 470 = 37.6$ million. Net: $300 - 120 + 50 = 230$, general: $8\%\cdot 230 = 18.4$ million. In total HUF 56 million.</div></details>
<details><summary>The own funds of a bank are HUF 50 billion. Its net positions: EUR +800 million, USD −500 million, CHF +150 million (in HUF). Is FX capital needed, and how much?</summary>
<div class="ans">Sum of longs: 950, sum of shorts: 500 million; NOP = 950 million. The threshold is $2\%\cdot 50{,}000 = 1{,}000$ million, and the position is smaller than this, so there is no FX capital. If the EUR position were 900 million, NOP = 1,050 > 1,000, and the capital would be HUF $8\%\cdot 1{,}050 = 84$ million (for the whole position).</div></details>
<details><summary>Long HUF 100 million of a 6-year bond with a 5% coupon and short HUF 100 million of a 3.5-year bond with a 5% coupon. What is the general interest rate risk under the maturity-based method?</summary>
<div class="ans">Weighted: $+100\cdot 3.25\% = 3.25$ (zone 3) and $-100\cdot 2.25\% = -2.25$ (zone 2). Matching of adjacent zones: $40\%\cdot 2.25 = 0.9$. Remainder: $|3.25 - 2.25| = 1.0$. In total HUF 1.9 million (without matching it would be 5.5).</div></details>
<details><summary>How would you decompose a 3-year receiver interest rate swap of HUF 1 billion if the floating leg is fixed every half year?</summary>
<div class="ans">Long a 3-year fixed-rate bond (1 billion, with the swap rate as its coupon) + short a floating-rate bond, which in terms of interest rate risk lasts until the next fixing (at most 6 months). The long goes into the 2–3 year band (for a coupon below 3%, into the 2.8–3.6 year band), the short into the 3–6 month band.</div></details>
<details><summary>We have written 1000 OTP call options (S = HUF 18,550, Γ = 0.00010 per option). What is the gamma capital under the delta-plus method?</summary>
<div class="ans">HUF $\text{VU} = 8\%\cdot 18{,}550 = 1{,}484$. Gamma impact: HUF $= \tfrac12\cdot(-1000\cdot 0.0001)\cdot 1{,}484^2 = -0.05\cdot 2{,}202{,}256 = -110{,}113$. Because it is negative, the gamma capital is HUF 110,113.</div></details>
<details><summary>Why is the disallowed part of the matching between zones 1 and 3 150%, when even a completely open position attracts only 100%?</summary>
<div class="ans">Because the yields of short and long maturities are weakly correlated, and the slope can change: a long position at a short maturity and a short position at a long maturity together are a bet on the slope of the curve, which can lose on both legs. The rule also prevents the bank from hedging long-term interest rate risk “cheaply” with short-maturity positions.</div></details>
<details><summary>What is the capital requirement in the example of the lecture, and where does the largest part come from?</summary>
<div class="ans">About HUF 315 thousand (the lecture: HUF 315,198). Of this, HUF 296,800 is the 100 OTP shares (HUF 1,855,000 × 16%), and about HUF 17–18 thousand is forint and euro interest rate risk; the FX position is zero, because the forward sale hedges the 1000 euros.</div></details>
</div>
</section>
`;

  // ---------- 3. Részvények ----------
  function vizEq(root) {
    const f = frame(root, 'Equity risk: specific (gross) and general (net) capital', 'Net positions in three issuers in HUF million (market value); a negative value is a short position (for example a forward sale).');
    const a = slider(f.ctr, { label: 'OTP', min: -200, max: 200, step: 5, value: 100, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'MOL', min: -200, max: 200, step: 5, value: -40, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Richter', min: -200, max: 200, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const x = [a.value, b.value, c.value], nm = ['OTP', 'MOL', 'Richter'], g = x.reduce((s, v) => s + Math.abs(v), 0), n = x.reduce((s, v) => s + v, 0);
      const ks = 0.08 * g, kg = 0.08 * Math.abs(n), mx = 200;
      f.plot.innerHTML = `<div class="dbars">${x.map((v, i) => dbar(nm[i] + (v < 0 ? ' (short)' : v > 0 ? ' (long)' : ''), v, mx, n0(v) + ' M')).join('')}${dbar('Net position', n, Math.max(mx, Math.abs(n)), n0(n) + ' M', true)}</div>
        <div class="dbars pos">${pbar('Specific: 8% × gross', ks, 0.08 * 600, n1(ks) + ' M')}${pbar('General: 8% × |net|', kg, 0.08 * 600, n1(kg) + ' M', false, 'neg')}${pbar('Equity risk in total', ks + kg, 0.08 * 600, n1(ks + kg) + ' M', true)}</div>`;
      f.out.innerHTML = `<span>Gross: <b>HUF ${n0(g)}m</b></span><span>Net: <b>HUF ${n0(n)}m</b></span><span>Capital requirement: <b>HUF ${n2(ks + kg)}m</b></span><span>${g ? p1((ks + kg) / g) : '–'} of the gross position</span>`;
      explain(f.calc, null, [
        ['<b>Net positions per issuer.</b> Within one issuer long and short (for example a share and a forward sale) are already netted; these are the values of the sliders:', String.raw`x_{\text{OTP}} = ${F(x[0], 0)},\quad x_{\text{MOL}} = ${F(x[1], 0)},\quad x_{\text{Richter}} = ${F(x[2], 0)} \text{ HUF m}`],
        ['<b>Specific risk</b>: 8% of the gross position (sum of absolute values), because an issuer\'s own risk is not hedged by an opposite position in another issuer:', String.raw`K_{\text{idiosyncratic}} = 8\%\cdot(${F(Math.abs(x[0]), 0)} + ${F(Math.abs(x[1]), 0)} + ${F(Math.abs(x[2]), 0)}) = 8\%\cdot ${F(g, 0)} = ${F(ks, 2)}`],
        ['<b>General risk</b>: 8% of the absolute value of the net position, because long and short positions cancel the movement of the market as a whole:', String.raw`K_{\text{gen}} = 8\%\cdot\left|${F(x[0], 0)} ${x[1] < 0 ? '-' : '+'} ${F(Math.abs(x[1]), 0)} ${x[2] < 0 ? '-' : '+'} ${F(Math.abs(x[2]), 0)}\right| = 8\%\cdot ${F(Math.abs(n), 0)} = ${F(kg, 2)}`],
        ['<b>In total</b> (HUF million):', String.raw`K_{\text{share}} = ${F(ks, 2)} + ${F(kg, 2)} = ${F(ks + kg, 2)}`],
        [Math.abs(n) < 1e-9 ? 'The net position is zero: the portfolio is market neutral, so only specific risk remains. This is the situation of long–short hedge funds.' : `The capital is ${p1((ks + kg) / g)} of the gross position. If every position has the same direction, this is 16%; the more balanced the book is, the closer it gets to 8%.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5–6. Kamatlétra ----------
  function vizLadder(root) {
    const f = frame(root, 'General interest rate risk: maturity ladder and matching', 'A long bond position of HUF 100 million and a short hedge in the same currency. The long weighted position points upwards, the short one downwards (HUF million); the coloured strip below the band marks the zone.');
    let meth = 0, low = 0;
    modeButtons(f, ['Maturity-based method', 'Duration-based method'], i => { meth = i; upd(); });
    const cb = modeButtons(f, ['Coupon ≥ 3% (5%)', 'Coupon < 3% (2%)'], i => { low = i; upd(); });
    cb[0].parentNode.style.marginTop = '-6px';
    const t1 = slider(f.ctr, { label: 'Maturity of the long bond (years)', min: 0.1, max: 25, step: 0.1, value: 6, format: n1 }, upd);
    const t2 = slider(f.ctr, { label: 'Maturity of the hedge (short position, years)', min: 0.1, max: 25, step: 0.1, value: 5.5, format: n1 }, upd);
    const a2 = slider(f.ctr, { label: 'Size of the hedge (HUF m)', min: 0, max: 150, step: 5, value: 100, format: n0 }, upd);
    const ZC = ['z1', 'z2', 'z3'], ZN = ['Zone 1', 'Zone 2', 'Zone 3'];
    function upd() {
      const c = low ? 0.02 : 0.05, P = [{ t: t1.value, mv: 100e6, low, nm: 'Long bond' }, { t: t2.value, mv: -a2.value * 1e6, low, nm: 'Short hedge' }].filter(p => p.mv !== 0);
      let html = '', out = '', steps = [];
      if (meth === 0) {
        const r = ladder(P), nb = low ? 15 : 13, lab = low ? SH_LO : SH_HI, full = low ? LAB_LO : LAB_HI, mx = Math.max(...r.L, ...r.S, 1);
        html = `<div class="ladder" style="--n:${nb}">${Array.from({ length: nb }, (_, i) => {
          const l = r.L[i], s = r.S[i], m = Math.min(l, s);
          return `<div class="lcol" title="${full[i]} · weight ${p2(W[i])}\nlong: ${M2(l)} · short: ${M2(s)}"><div class="up"><i style="height:${(l / mx * 100).toFixed(1)}%">${m > 0 ? `<b style="height:${(m / l * 100).toFixed(1)}%"></b>` : ''}</i></div><div class="dn"><i style="height:${(s / mx * 100).toFixed(1)}%"></i></div><span class="lz ${ZC[zone(i) - 1]}"></span><span class="lb">${lab[i]}</span></div>`;
        }).join('')}</div><p class="lad-leg"><span><i class="z1"></i>Zone 1</span><span><i class="z2"></i>Zone 2</span><span><i class="z3"></i>Zone 3</span><span><i class="mt"></i>matched within the band</span></p>`;
        const ch = r.ch, mxc = Math.max(ch.tot, Math.abs(P[0].w) + (P[1] ? Math.abs(P[1].w) : 0), 1);
        const gross = P.reduce((s, p) => s + Math.abs(p.w), 0);
        html += `<div class="dbars pos">${pbar('Within a band (10%)', ch.vert, mxc, M2(ch.vert))}${pbar('Within a zone (40/30/30%)', ch.z1 + ch.z2 + ch.z3, mxc, M2(ch.z1 + ch.z2 + ch.z3))}${pbar('Adjacent zones (40%)', ch.a12 + ch.a23, mxc, M2(ch.a12 + ch.a23))}${pbar('Zones 1 and 3 (150%)', ch.a13, mxc, M2(ch.a13), false, 'neg')}${pbar('Open remainder (100%)', ch.res, mxc, M2(ch.res))}${pbar('General interest rate risk', ch.tot, mxc, M2(ch.tot), true)}${pbar('Without matching (gross)', gross, mxc, M2(gross), false, 'mut')}</div>`;
        out = `<span>Capital requirement: <b>HUF ${M2(ch.tot)}</b></span><span>Without matching: HUF ${M2(gross)}</span><span>Long: ${full[P[0].b]}, ${ZN[zone(P[0].b) - 1]}</span>${P[1] ? `<span>Short: ${full[P[1].b]}, ${ZN[zone(P[1].b) - 1]}</span>` : ''}`;
        steps.push(['<b>Classification and weighting.</b> Both positions go into the band given by their maturity and coupon, market value × the weight of the band:',
          P.map(p => String.raw`\text{${p.nm}: } ${F(p.mv / 1e6, 0)}\cdot ${Pc(W[p.b], 2)} = ${F(p.w / 1e6, 3)}`).join(String.raw`\\ `)]);
        if (P.length < 2) steps.push(['There is no hedge: the whole weighted position is an open remainder, with a weight of 100%.', String.raw`K = ${F(ch.tot / 1e6, 3)} \text{ HUF m}`]);
        else {
          const w1 = P[0].w / 1e6, w2 = -P[1].w / 1e6, sameB = P[0].b === P[1].b, z1 = zone(P[0].b), z2 = zone(P[1].b), m = Math.min(w1, w2) ;
          if (sameB) steps.push(['<b>Vertical matching.</b> They are in the same band, 10% of the matched part is a capital requirement:', String.raw`10\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F(ch.vert / 1e6, 3)}`]);
          else if (z1 === z2) steps.push([`<b>Horizontal matching within a zone.</b> They are in different bands but in the same zone (${ZN[z1 - 1]}); ${z1 === 1 ? '40' : '30'}% of the matched part is capital:`, String.raw`${z1 === 1 ? 40 : 30}\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F((ch.z1 + ch.z2 + ch.z3) / 1e6, 3)}`]);
          else if (Math.abs(z1 - z2) === 1) steps.push([`<b>Matching of adjacent zones.</b> The long is in zone ${z1}, the short in zone ${z2}; 40% of the matched part is capital:`, String.raw`40\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F((ch.a12 + ch.a23) / 1e6, 3)}`]);
          else steps.push(['<b>Matching of zones 1 and 3.</b> Between the short and the long zone 150% of the matched part is capital:', String.raw`150\%\cdot\min(${F(w1, 3)};\ ${F(w2, 3)}) = ${F(ch.a13 / 1e6, 3)}`]);
          steps.push(['<b>Open remainder</b>: what is not matched is a capital requirement at 100%:', String.raw`|${F(w1, 3)} - ${F(w2, 3)}| = ${F(ch.res / 1e6, 3)}`]);
          steps.push(['<b>In total</b> (HUF million):', String.raw`K = ${F(ch.tot / 1e6, 3)} \quad\text{(without matching } ${F(gross / 1e6, 3)}\text{)}`]);
          steps.push([m > 0 ? `The hedge saves ${p0(1 - ch.tot / gross)} of the capital without matching. The closer the two maturities are, the larger the saving; if you put the hedge into the short zone, because of the 150% rule the capital can even be larger than that of the long position alone.` : 'There is no part that can be matched.', null]);
        }
      } else {
        P.forEach(p => { p.dm = dmod(p.t, c, 0.05); });
        const r = durLadder(P), mx = Math.max(...r.L, ...r.S, 1);
        html = `<div class="ladder dur" style="--n:3">${[0, 1, 2].map(i => `<div class="lcol" title="${ZN[i]} · Δy = ${n2(DZ[i] * 100)} pp\nlong: ${M2(r.L[i])} · short: ${M2(r.S[i])}"><div class="up"><i style="height:${(r.L[i] / mx * 100).toFixed(1)}%">${r.zm[i] > 0 ? `<b style="height:${(r.zm[i] / r.L[i] * 100).toFixed(1)}%"></b>` : ''}</i></div><div class="dn"><i style="height:${(r.S[i] / mx * 100).toFixed(1)}%"></i></div><span class="lz ${ZC[i]}"></span><span class="lb">${['D* ≤ 1', '1–3.6', '3.6 <'][i]}</span></div>`).join('')}</div><p class="lad-leg"><span><i class="z1"></i>Zone 1</span><span><i class="z2"></i>Zone 2</span><span><i class="z3"></i>Zone 3</span><span><i class="mt"></i>matched within the zone</span></p>`;
        const ch = r.ch, gross = P.reduce((s, p) => s + Math.abs(p.w), 0), mxc = Math.max(ch.tot, gross, 1);
        html += `<div class="dbars pos">${pbar('Within a zone (2%)', ch.zin, mxc, M2(ch.zin))}${pbar('Adjacent zones (40%)', ch.a12 + ch.a23, mxc, M2(ch.a12 + ch.a23))}${pbar('Zones 1 and 3 (150%)', ch.a13, mxc, M2(ch.a13), false, 'neg')}${pbar('Open remainder (100%)', ch.res, mxc, M2(ch.res))}${pbar('General interest rate risk', ch.tot, mxc, M2(ch.tot), true)}${pbar('Without matching (gross)', gross, mxc, M2(gross), false, 'mut')}</div>`;
        out = `<span>Capital requirement: <b>HUF ${M2(ch.tot)}</b></span><span>Long D* = ${n2(P[0].dm)} (${ZN[P[0].z]})</span>${P[1] ? `<span>Short D* = ${n2(P[1].dm)} (${ZN[P[1].z]})</span>` : ''}`;
        steps.push([`<b>Modified duration.</b> With an annual coupon of ${n0(c * 100)}% and a yield of 5%, \\(D^* = D/(1 + y)\\):`, P.map(p => String.raw`\text{${p.nm}: } T = ${F(p.t, 1)} \Rightarrow D^* = ${F(p.dm, 3)}`).join(String.raw`\\ `)]);
        steps.push(['<b>Weighted position</b> = market value × \\(D^*\\) × the yield change of the zone:', P.map(p => String.raw`${F(p.mv / 1e6, 0)}\cdot ${F(p.dm, 3)}\cdot ${Pc(DZ[p.z], 2)} = ${F(p.w / 1e6, 3)}`).join(String.raw`\\ `)]);
        steps.push(['<b>Matching</b>: within a zone 2%, adjacent zones 40%, zones 1–3 150%, remainder 100%:', String.raw`K = ${F(ch.zin / 1e6, 3)} + ${F((ch.a12 + ch.a23) / 1e6, 3)} + ${F(ch.a13 / 1e6, 3)} + ${F(ch.res / 1e6, 3)} = ${F(ch.tot / 1e6, 3)} \text{ HUF m}`]);
        const lad = ladder(P.map(p => ({ t: p.t, mv: p.mv, low }))).ch.tot;
        steps.push([`For the same two positions the maturity-based method gives HUF ${M2(lad)}. The duration-based method is more favourable if the durations of the positions are close to each other (only 2% is lost within a zone); for an open position the two methods give roughly the same, because the weights were also calibrated on the basis of \\(D^*\\cdot\\Delta y\\).`, null]);
      }
      f.plot.innerHTML = html; f.out.innerHTML = out; explain(f.calc, null, steps);
    }
    upd();
  }

  function vizImplied(root) {
    const f = frame(root, 'The “built-in” duration of the weights', 'Weight / assumed yield change at the middle of the bands, compared with the modified duration of a bond with an 8% coupon (trading at par) and of a zero-coupon bond, at a yield of 8%.');
    const mid = (ub, i) => i === 0 ? 1 / 24 : ub[i] === Infinity ? 25 : (ub[i - 1] + ub[i]) / 2;
    const hi = UB_HI.map((u, i) => [mid(UB_HI, i), i ? W[i] / (DY[i] / 100) : 0, i]).slice(1);
    const lo = UB_LO.map((u, i) => [mid(UB_LO, i), i ? W[i] / (DY[i] / 100) : 0, i]).slice(1);
    const T = []; for (let t = 0.05; t <= 25.001; t += 0.05) T.push(t);
    const par = T.map(t => [t, dmodPar(t, 0.08)]), zc = T.map(t => [t, t / 1.08]);
    draw(f.plot, {
      width: 760, height: 330,
      x: { domain: [0, 26], label: 'Maturity (years)', format: n0 }, y: { domain: [0, 24], label: 'Modified duration (years)', format: n0 },
      legend: [{ label: 'Coupon ≥ 3% column', color: C1, point: true }, { label: 'Coupon < 3% column', color: C3, point: true }, { label: 'D* of the 8% bond', color: C4 }, { label: 'D* of the zero-coupon bond', color: MUTED }],
      series: [{ type: 'line', data: zc, color: MUTED, width: 1.6, dash: '6 4', name: 'Zero-coupon' }, { type: 'line', data: par, color: C4, width: 2.4, name: '8% bond' },
        { type: 'points', data: hi, color: C1, r: 5.5, name: 'Coupon ≥ 3%' }, { type: 'points', data: lo, color: C3, r: 4.5, name: 'Coupon < 3%' }],
      tooltip: (p, s) => p.length > 2 ? `<b>${s.name}</b><br>${(s.name.includes('<') ? LAB_LO : LAB_HI)[p[2]]}<br>weight ${p2(W[p[2]])} / Δy ${n2(DY[p[2]])} = <b>${n2(p[1])}</b>` : `<b>${s.name}</b><br>T = ${n1(p[0])} years: D* = ${n2(p[1])}`,
    });
    f.out.innerHTML = `<span>4–5 y: 2.75% / 0.75 = <b>3.67</b> (8% bond: ${n2(dmodPar(4.5, 0.08))})</span><span>over 20 y (below 3%): 12.5% / 0.6 = <b>20.8</b></span>`;
    explain(f.calc, null, [
      ['<b>Decomposing the weight.</b> The weighted position is the loss caused by the assumed yield shock, so the weight is the product of a duration and a yield change:', String.raw`\text{weight} = D^*_{\text{implied}}\cdot\Delta y \quad\Rightarrow\quad D^*_{\text{implied}} = \frac{\text{weight}}{\Delta y}`],
      ['<b>Example: the 4–5 year band.</b> Weight 2.75%, yield change 0.75 percentage points; the true \\(D^*\\) of the 8% bond at the middle of the band (4.5 years):', String.raw`\frac{2.75\%}{0.75\%} = 3.67, \qquad D^*_{8\%}(4.5) = \frac{1 - 1.08^{-4.5}}{0.08} = ${F(dmodPar(4.5, 0.08), 2)}`],
      ['<b>Low coupon.</b> In the column below 3% the same weight belongs to a shorter maturity, because the duration of a low-coupon bond is closer to its maturity (for a zero-coupon bond it equals it). The bands of 12–20 years and over 20 years exist only here, with weights of 8% and 12.5%:', String.raw`\frac{8\%}{0.6\%} = 13.3, \qquad \frac{12.5\%}{0.6\%} = 20.8`],
      ['At short maturities the points sit almost exactly on the curves. At long maturities the duration of the 8% bond “tires”: even as maturity increases it approaches only \\(1/y = 12.5\\) years, so the weight of the coupon ≥ 3% column grows only to 6%, while that of positions resembling zero-coupon bonds grows to 12.5%.', null],
    ]);
  }

  // ---------- 7. Deviza ----------
  function vizFX(root) {
    const f = frame(root, 'FX risk: net FX position and the 2% threshold', 'Net FX positions in HUF million (long +, short −); for the bank\'s whole balance sheet. The graph shows the capital requirement as a function of the total net FX position.');
    const e = slider(f.ctr, { label: 'EUR', min: -800, max: 800, step: 10, value: 400, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'USD', min: -800, max: 800, step: 10, value: -250, format: n0 }, upd);
    const ch = slider(f.ctr, { label: 'CHF', min: -800, max: 800, step: 10, value: 50, format: n0 }, upd);
    const gd = slider(f.ctr, { label: 'Gold', min: -200, max: 200, step: 5, value: 0, format: n0 }, upd);
    const of = slider(f.ctr, { label: 'Own funds (HUF billion)', min: 5, max: 60, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const x = [e.value, u.value, ch.value], L = x.filter(v => v > 0).reduce((s, v) => s + v, 0), S = -x.filter(v => v < 0).reduce((s, v) => s + v, 0);
      const ny = Math.max(L, S) + Math.abs(gd.value), thr = 0.02 * of.value * 1000, K = ny > thr ? 0.08 * ny : 0, xm = Math.max(thr * 1.6, ny * 1.25, 200);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [0, xm], label: 'Total net FX position (HUF m)', format: n0 }, y: { domain: [0, 0.08 * xm * 1.05], label: 'Capital requirement (HUF m)', format: n0 },
        legend: [{ label: 'Capital requirement', color: C1 }, { label: '2% threshold', color: C4 }, { label: 'The bank\'s position', color: C2, point: true }],
        series: [{ type: 'line', data: [[0, 0], [thr, 0]], color: C1, width: 2.6, name: 'Below the threshold' }, { type: 'line', data: [[thr, 0.08 * thr], [xm, 0.08 * xm]], color: C1, width: 2.6, name: 'Above the threshold' },
          { type: 'line', data: [[thr, 0], [thr, 0.08 * thr]], color: C1, width: 1.2, dash: '3 3' }, { type: 'vline', value: thr, color: C4, dash: '6 4' },
          { type: 'points', data: [[ny, K]], color: C2, r: 6, name: 'The bank\'s position' }],
        labels: [{ x: thr, y: 0.08 * xm * 0.98, text: '2% × own funds = ' + n0(thr) + ' M', anchor: 'start', dx: 6, color: C4 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>NOP = HUF ${n0(p[0])}m<br>K = HUF ${n1(p[1])}m`,
      });
      f.out.innerHTML = `<span>Sum of longs: <b>${n0(L)}</b></span><span>Sum of shorts: <b>${n0(S)}</b></span><span>NOP: <b>HUF ${n0(ny)}m</b></span><span>Threshold: HUF ${n0(thr)}m</span><span>Capital requirement: <b>HUF ${n1(K)}m</b></span>`;
      explain(f.calc, null, [
        ['<b>The sum of the long and of the short currencies</b> (HUF million):', String.raw`\sum_{\text{long}} = ${F(L, 0)}, \qquad \sum_{\text{short}} = ${F(S, 0)}`],
        ['<b>Total net FX position</b>: the larger side plus the absolute value of gold:', String.raw`\text{NOP} = \max(${F(L, 0)};\ ${F(S, 0)}) + ${F(Math.abs(gd.value), 0)} = ${F(ny, 0)}`],
        ['<b>Threshold</b>: 2% of own funds:', String.raw`2\%\cdot ${FT(of.value * 1000)} = ${FT(thr)} \quad\Rightarrow\quad ${F(ny, 0)} ${ny > thr ? '>' : '\\le'} ${F(thr, 0)}`],
        [ny > thr ? '<b>Above the threshold</b> the capital requirement is 8% of the whole position:' : '<b>Below the threshold</b> there is no FX capital:', ny > thr ? String.raw`K_{\text{currency}} = 8\%\cdot ${F(ny, 0)} = ${F(K, 1)} \text{ HUF m}` : String.raw`K_{\text{currency}} = 0`],
        [`At the threshold the capital jumps from 0 to ${n1(0.08 * thr)} million. Banks with small open positions therefore often keep their FX position just below the threshold (they hedge at the end of the day).`, null],
      ]);
    }
    upd();
  }

  // ---------- 9. Opciók ----------
  function vizOpt(root) {
    const f = frame(root, 'Non-delta risk of options: delta-plus and scenario approach', 'European options on an OTP share, 1000 options (each on one share), S = HUF 18,550, r = 6.5%. The scenario matrix: 7 price points (±8%) × 3 volatility points (±25%).');
    const S0 = 18550, r = 0.065, N = 1000;
    const POS = [['Long call', [1, 0]], ['Short call', [-1, 0]], ['Long put', [0, 1]], ['Short put', [0, -1]], ['Short straddle', [-1, -1]]];
    let pi = 1;
    modeButtons(f, POS.map(p => p[0]), i => { pi = i; upd(); }, 1);
    const kk = slider(f.ctr, { label: 'Strike K (HUF)', min: 15000, max: 22000, step: 50, value: 18500, format: n0 }, upd);
    const sg = slider(f.ctr, { label: 'Implied volatility σ', min: 0.12, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const tt = slider(f.ctr, { label: 'Time to expiry T (years)', min: 0.04, max: 2, step: 0.01, value: 0.25, format: n2 }, upd);
    function upd() {
      const [qc, qp] = POS[pi][1], K = kk.value, s = sg.value, T = tt.value;
      const val = (S, sig) => { const o = bs(S, K, r, T, sig); return N * (qc * o.c + qp * o.p); };
      const o = bs(S0, K, r, T, s), V0 = val(S0, s);
      const delta = N * (qc * o.dc + qp * o.dp), gam = N * (qc + qp) * o.g, vega = N * (qc + qp) * o.v;
      const deq = delta * S0, VU = 0.08 * S0, gEff = 0.5 * gam * VU * VU, kG = Math.max(0, -gEff), kV = Math.abs(vega * 0.25 * s), kDP = kG + kV;
      const PP = [-8, -16 / 3, -8 / 3, 0, 8 / 3, 16 / 3, 8].map(x => x / 100), VV = [-0.25, 0, 0.25];
      const grid = VV.map(dv => PP.map(dp => val(S0 * (1 + dp), s * (1 + dv)) - V0));
      let wi = 0, wj = 0; grid.forEach((row, i) => row.forEach((v, j) => { if (v < grid[wi][wj]) { wi = i; wj = j; } }));
      const PC = grid[wi][wj], DE = deq * PP[wj], kSc = -Math.min(0, PC - DE);
      const longOnly = qc >= 0 && qp >= 0, mvU = N * S0 * (Math.abs(qc) + Math.abs(qp)), kSimp = longOnly ? Math.max(0, Math.min(mvU * 0.16, V0) - Math.abs(deq) * 0.16) : null;
      // grafikon: teljes újraértékelés vs közelítések
      const xs = []; for (let x = S0 * 0.86; x <= S0 * 1.14; x += S0 * 0.0025) xs.push(x);
      const full = xs.map(x => [x, val(x, s) - V0]), lin = xs.map(x => [x, delta * (x - S0)]), dg = xs.map(x => [x, delta * (x - S0) + 0.5 * gam * (x - S0) ** 2]);
      const ys = full.map(p => p[1]).concat(lin.map(p => p[1]), dg.map(p => p[1])), yl = Math.min(...ys), yh = Math.max(...ys), pad = (yh - yl) * 0.08 + 1;
      f.plot.className = 'plot';
      f.plot.innerHTML = '<div class="opt-ch"></div><div class="scen"></div>';
      draw(f.plot.querySelector('.opt-ch'), {
        width: 760, height: 300,
        x: { domain: [S0 * 0.86, S0 * 1.14], label: 'OTP share price (HUF)', format: n0 }, y: { domain: [yl - pad, yh + pad], label: 'Profit or loss (HUF thousand)', format: v => n0(v / 1000) },
        legend: [{ label: 'Full revaluation', color: C1 }, { label: 'Delta equivalent', color: MUTED }, { label: 'Delta + gamma', color: C4 }, { label: '±8% (VU)', color: C3 }],
        series: [{ type: 'line', data: lin, color: MUTED, width: 1.6, dash: '6 4', name: 'Delta equivalent' }, { type: 'line', data: dg, color: C4, width: 2, dash: '2 3', name: 'Delta + gamma' },
          { type: 'line', data: full, color: C1, width: 2.6, name: 'Full revaluation' }, { type: 'vline', value: S0 * 0.92, color: C3, dash: '4 4' }, { type: 'vline', value: S0 * 1.08, color: C3, dash: '4 4' },
          { type: 'points', data: PP.map((dp, j) => [S0 * (1 + dp), grid[1][j]]), color: C1, r: 4, name: 'Scenario (σ unchanged)' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>S = HUF ${ft(p[0])}<br>HUF ${ft(p[1])}`,
      });
      const amax = Math.max(...grid.flat().map(Math.abs), 1);
      f.plot.querySelector('.scen').innerHTML = `<div class="scgw"><table class="scg"><tr><th>σ \\ S</th>${PP.map(dp => `<th>${dp > 0 ? '+' : ''}${n1(dp * 100)}%</th>`).join('')}</tr>${grid.map((row, i) => `<tr><th>${['−25%', '0', '+25%'][i]}</th>${row.map((v, j) => {
        const a = Math.min(1, Math.abs(v) / amax), bg = v < 0 ? `color-mix(in srgb, var(--series-2) ${Math.round(a * 55)}%, transparent)` : `color-mix(in srgb, var(--series-3) ${Math.round(a * 40)}%, transparent)`;
        return `<td class="${i === wi && j === wj ? 'worst' : ''}" style="background:${bg}">${n0(v / 1000)}</td>`; }).join('')}</tr>`).join('')}</table></div><p class="scap">Change in the value of the option position in HUF thousand, with full revaluation; the worst scenario is framed.</p>`;
      const mx = Math.max(kG, kV, kSc, kSimp || 0, 0.16 * Math.abs(deq), 1);
      f.out.innerHTML = `<span>Value of the option(s): <b>HUF ${ft(V0)}</b></span><span>Delta equivalent: <b>HUF ${ft(deq)}</b></span><span>Γ (position): ${n3(gam)}</span><span>Vega (position): ${ft(vega)}</span>`;
      const bars = `<div class="dbars pos">${pbar('Delta: 16% × |delta equiv.| (if it stands alone)', 0.16 * Math.abs(deq), mx, ft(0.16 * Math.abs(deq)))}${pbar('Gamma (delta-plusz)', kG, mx, ft(kG), false, 'neg')}${pbar('Vega (delta-plusz)', kV, mx, ft(kV))}${pbar('Delta-plus, non-delta total', kDP, mx, ft(kDP), true)}${pbar('Scenario approach', kSc, mx, ft(kSc), true)}${pbar('Simplified approach', kSimp || 0, mx, longOnly ? ft(kSimp) : 'only for bought options', false, 'mut')}</div>`;
      f.plot.querySelector('.scen').insertAdjacentHTML('beforeend', bars);
      explain(f.calc, null, [
        [`<b>Black–Scholes value and Greeks</b> per option (K = ${ft(K)}, σ = ${p0(s)}, T = ${n2(T)} years):`, String.raw`c = ${F(o.c, 1)},\ p = ${F(o.p, 1)},\ \Delta_c = ${F(o.dc, 4)},\ \Gamma = ${F(o.g * 1e4, 4)}\cdot 10^{-4},\ \mathcal{V} = ${F(o.v, 1)}`],
        ['<b>Delta equivalent</b>: the delta of the position × the price of the underlying; this goes into the share position (specific and general, 8% each):', String.raw`${F(delta, 1)}\cdot ${FT(S0)} = ${FT(deq)} \text{ HUF}`],
        ['<b>Gamma impact</b>: \\(\\text{VU} = 8\\% \\cdot S\\), and capital is needed only for a negative sum:', String.raw`\tfrac12\cdot ${par(F(gam, 4))}\cdot ${FT(VU)}^2 = ${FT(gEff)} \;\Rightarrow\; K_\Gamma = ${FT(kG)}`],
        ['<b>Vega</b>: the vega of the position × 25% × σ (absolute value):', String.raw`|${par(FT(vega))}\cdot 0.25\cdot ${F(s, 2)}| = ${FT(kV)}`],
        [`<b>Scenario approach.</b> The worst cell: price ${PP[wj] > 0 ? '+' : ''}${n1(PP[wj] * 100)}%, volatility ${['−25%', 'unchanged', '+25%'][wi]}. The part already covered by delta, \\(\\text{DE}\\) = delta equivalent × percentage price change:`,
          String.raw`\text{PC} = ${FT(PC)},\quad \text{DE} = ${FT(deq)}\cdot ${par(F(PP[wj] * 100, 2) + '\\%')} = ${FT(DE)},\quad K = -\min(0;\ \text{PC} - \text{DE}) = ${FT(kSc)}`],
        [longOnly ? `<b>Simplified approach</b> (only for bought options): HUF \\(\\max(0;\\ \\min(16\\%\\cdot ${FT(mvU)};\\ ${FT(V0)}) - 16\\%\\cdot ${FT(Math.abs(deq))}) = ${FT(kSimp)}\\). For a bought option gamma is positive, so the gamma capital of delta-plus is zero; in the scenario approach the worst case is usually a fall in volatility.`
          : `For a written option gamma is negative: a large move in either direction causes a loss, and the curve of the full revaluation runs below the delta line. The delta-plus (HUF ${ft(kDP)}) and the scenario approach (HUF ${ft(kSc)}) cover this curvature and a rise in volatility.`, null],
      ]);
    }
    upd();
  }

  // ---------- 10. Az előadás példája ----------
  function vizPelda(root) {
    const f = frame(root, 'The example of the lecture: standardised capital requirement (4 October 2024)', 'The yields and the exchange rate are assumptions of the calculation (the lecture does not give them). The bond is decomposed into zero-coupon bonds by cash flow; the forward sale into three legs.');
    const yh = slider(f.ctr, { label: 'Forint yield (flat, annual)', min: 0.03, max: 0.1, step: 0.001, value: 0.063, format: p1 }, upd);
    const ye = slider(f.ctr, { label: 'Euro yield (flat, annual)', min: 0.0, max: 0.06, step: 0.001, value: 0.033, format: p1 }, upd);
    const fx = slider(f.ctr, { label: 'EUR/HUF exchange rate', min: 380, max: 420, step: 0.5, value: 401, format: n1 }, upd);
    const so = slider(f.ctr, { label: 'OTP price (HUF)', min: 15000, max: 22000, step: 50, value: 18550, format: n0 }, upd);
    function upd() {
      const df = (y, d) => Math.pow(1 + y, -d / 365);
      const H = [['2026/D coupon', 79, 27500], ['2026/D coupon', 444, 27500], ['2026/D coupon + principal', 809, 1027500], ['Forint leg of the forward', 88, 405000]].map(([nm, d, cf]) => ({ nm, d, cf, t: d / 365, mv: cf * df(yh.value, d), low: 1 }));
      const E = [{ nm: 'Euro leg of the forward', d: 88, cf: -1000, t: 88 / 365, mv: -1000 * fx.value * df(ye.value, 88), low: 1 }];
      const rh = ladder(H), re = ladder(E), eq = 100 * so.value, kS = 0.08 * eq, kG = 0.08 * eq, kfx = 0, tot = kS + kG + rh.ch.tot + re.ch.tot;
      const rows = H.concat(E).map(p => `<tr><td>${p.nm}</td><td>${p === E[0] ? 'EUR' : 'HUF'}</td><td>${p.d}</td><td>${ft(p.mv)}</td><td>${LAB_LO[p.b]}</td><td>${p2(W[p.b])}</td><td>${ft(p.w)}</td></tr>`).join('');
      const mx = Math.max(kS, 1);
      f.plot.innerHTML = `<table class="t pel"><tr><th>Interest rate position</th><th>Currency</th><th>Days</th><th>Present value (HUF)</th><th>Band (coupon &lt; 3%)</th><th>Weight</th><th>Weighted (HUF)</th></tr>${rows}</table>
        <div class="dbars pos">${pbar('Equity specific: 8% × 100 OTP', kS, mx, ft(kS))}${pbar('Equity general: 8% × net', kG, mx, ft(kG))}${pbar('HUF interest rate risk (ladder)', rh.ch.tot, mx, ft(rh.ch.tot), false, 'neg')}${pbar('EUR interest rate risk (ladder)', re.ch.tot, mx, ft(re.ch.tot), false, 'neg')}${pbar('FX risk (net EUR = 0)', kfx, mx, '0')}${pbar('Bond specific (HUF government bond 0%)', 0, mx, '0')}${pbar('Total', tot, tot, ft(tot), true)}</div>`;
      f.out.innerHTML = `<span>Capital requirement: <b>HUF ${ft(tot)}</b></span><span>Lecture: HUF 315,198 (difference ${p1(tot / 315198 - 1)})</span><span>RWA: HUF ${ft(12.5 * tot)}</span>`;
      explain(f.calc, null, [
        ['<b>Equity.</b> The market value of 100 OTP shares; a single long position, so gross = net, and both 8% charges apply:', String.raw`100\cdot ${FT(so.value)} = ${FT(eq)}, \qquad K_{\text{share}} = 8\%\cdot ${FT(eq)} + 8\%\cdot ${FT(eq)} = ${FT(kS + kG)}`],
        ['<b>The bond decomposed into zero-coupon bonds</b>, present value \\(CF\\cdot(1 + y)^{-d/365}\\), then the weight of the band (a zero-coupon bond has no coupon, hence the column below 3%):',
          H.slice(0, 3).map(p => String.raw`${FT(p.cf)}\cdot ${F(df(yh.value, p.d), 4)} = ${FT(p.mv)} \;\to\; ${Pc(W[p.b], 2)}: ${FT(p.w)}`).join(String.raw`\\ `)],
        ['<b>The legs of the forward sale.</b> The long forint leg (HUF 405,000, 88 days) onto the forint ladder, the short euro leg (EUR 1000) onto the euro ladder, both into the 1–3 month band; the currency leg is −EUR 1000, which nets to zero with the +EUR 1000 in cash:',
          String.raw`\text{HUF: } ${FT(H[3].mv)}\cdot 0.20\% = ${FT(H[3].w)}, \qquad \text{EUR: } ${FT(E[0].mv)}\cdot 0.20\% = ${FT(E[0].w)}`],
        ['<b>Matching.</b> On the forint ladder every position is long, so there is nothing to match: the sum of the weighted positions is capital at 100%. On the euro ladder there is a single short position. There is no offsetting between the two currencies:', String.raw`K_{\text{HUF}} = ${FT(rh.ch.tot)}, \qquad K_{\text{EUR}} = ${FT(re.ch.tot)}`],
        ['<b>In total</b> (FX risk and the specific risk of the bond are 0):', String.raw`K = ${FT(kS + kG)} + ${FT(rh.ch.tot)} + ${FT(re.ch.tot)} = ${FT(tot)} \text{ HUF}`],
        [`The lecture gives HUF 315,198. The difference (HUF ${ft(tot - 315198)}) comes from interest rate risk; it depends on the assumed yields and on whether the bond is classified in one piece or by cash flow. The equity part (HUF ${ft(kS + kG)}) agrees exactly.`, null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t07'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        K: ['Capital requirement (K)', 'The minimum own funds to be held for the given risk under the regulation (in forints).'], x: ['Net position (x_i)', 'The net position in the i-th issuer (or currency) at market value; long +, short −.'],
        MV: ['Market value (MV)', 'The market (present) value of the position in forints.'], Dm: ['Modified duration (D*)', 'D/(1 + y): the relative sensitivity of the bond price to the yield (Topic 4).'],
        dy: ['Assumed yield change (Δy)', 'The regulatory yield shock assigned to the maturity band or zone, in percentage points.'], Ls: ['L_s, S_s', 'The long and the short weighted position of the s-th band.'],
        Gam: ['Gamma (Γ)', 'The change in delta for a unit change in the price of the underlying; negative for a written option.'], Veg: ['Vega', 'The change in the value of the option for a unit (100 percentage point) change in volatility.'],
        VU: ['VU', 'The assumed move of the underlying in the gamma formula: 8% of the market value for shares.'], PC: ['PC', 'The change in the value of the options in the worst scenario (full revaluation).'],
        DE: ['DE', 'Delta effect: the delta equivalent × the percentage price change of the scenario.'], sig: ['Implied volatility (σ)', 'The volatility at which the Black–Scholes price equals the market price.'],
        S: ['Price of the underlying (S)', 'Here the price of the OTP share.'], N: ['Number of options (N)', 'The number of units of the underlying in the option contracts.'], Del: ['Delta (Δ)', 'The sensitivity of the option value to the price of the underlying.'],
        PVK: ['PV(K)', 'The present value of the strike (forward price).'], f: ['Value of a forward (f)', 'Today\'s value of the forward: S − PV(K).'], B: ['Bond value (B)', 'The value of the fixed or floating leg.'],
        NyDP: ['Total net FX position', 'max(sum of long currencies, sum of short currencies) + |gold|.'],
      },
      symbols: [
        [String.raw`K_\{\\text\{[^}]*\}\}`, 'K'], [String.raw`(?<![A-Za-z\\{_(])K(?![A-Za-z_])`, 'K'], [String.raw`x_(?:i|j|\{\\text\{[^}]*\}\})`, 'x'], [String.raw`\\text\{MV\}(?:_\{\\text\{[^}]*\}\})?`, 'MV'],
        [String.raw`D\^\*(?:_\{[^}]*\})?`, 'Dm'], [String.raw`\\Delta y(?:_\{\\text\{[^}]*\}\})?`, 'dy'], [String.raw`(?:L|S)_s`, 'Ls'], [String.raw`\\Gamma`, 'Gam'], [String.raw`\\mathcal\{V\}`, 'Veg'],
        [String.raw`\\text\{VU\}`, 'VU'], [String.raw`\\text\{PC\}`, 'PC'], [String.raw`\\text\{DE\}`, 'DE'], [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`\\text\{PV\}\(K\)`, 'PVK'],
        [String.raw`\\Delta(?=_|\s*[,=)\\]|\\cdot)`, 'Del'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_])`, 'S'], [String.raw`(?<![A-Za-z\\{_])N(?![A-Za-z_])`, 'N'], [String.raw`(?<![A-Za-z\\{_])f(?![A-Za-z_(])`, 'f'],
        [String.raw`B_\{\\text\{[^}]*\}\}`, 'B'], [String.raw`\\text\{NyDP\}`, 'NOP'],
      ],
      terms: [
        ['standardised approach', 'Standardised approach', 'Capital requirement calculated with weights and matching rules prescribed by the regulator.'], ['building block', 'Building block approach', 'Capital calculated separately for each category, then simply added up.'],
        ['specific risk', 'Specific risk', 'The risk of a price change that comes from the issuer\'s own situation; on a gross basis.'], ['general risk', 'General risk', 'Risk from the movement of the market as a whole; on a net basis.'],
        ['gross position', 'Gross position', 'The sum of the absolute values of long and short positions.'], ['net position', 'Net position', 'The signed sum of long and short positions.'],
        ['maturity band', 'Maturity band', 'The 13 (coupon ≥ 3%) or 15 (coupon < 3%) maturity intervals of the interest rate ladder, each with its own weight.'], ['zone', 'Zone', 'A group of maturity bands: 1 (below 1 year), 2 (1–4 years), 3 (above 4 years).'],
        ['matching', 'Matching', 'Partial offsetting of opposite interest rate positions; a percentage of the matched part remains a capital requirement.'], ['lebont', 'Decomposition', 'Breaking a derivative down into positions in underlyings (share, zero-coupon bond, currency).'],
        ['delta equivalent', 'Delta equivalent', 'Delta × the market value of the underlying: the linear counterpart of the option.'], ['gamma impact', 'Gamma impact', '½ · Γ · VU²; capital is needed only for a negative sum.'],
        ['scenario matrix', 'Scenario matrix', 'At least 7 price points × 3 volatility points, with full revaluation.'], ['delta-plusz', 'Delta-plus method', 'The non-delta risk of options as gamma and vega capital.'],
        ['open FX position', 'Open FX position', 'Net claims and liabilities per currency, including forwards.'], ['duration-based', 'Duration-based method', 'Weighting based on the modified duration of the bond and the yield change of the zone (CRR Article 340).'],
        ['COREP', 'COREP', 'The uniform EU supervisory reporting templates of the EBA.'], ['own funds', 'Own funds', 'CET1 + AT1 + Tier 2: the bank\'s own resources for covering losses.'],
        ['trading book', 'Trading book', 'Positions held with trading intent; position risk capital applies to them.'], ['CRR', 'CRR', 'Regulation 575/2013/EU; the standardised approach is in Title IV of Part Three (Articles 325–361).'],
        ['zero-coupon', 'Zero-coupon bond', 'A bond with a single payment at maturity; the building block of the decomposition.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizEq(c.querySelector('#viz-eq')); vizLadder(c.querySelector('#viz-ladder')); vizImplied(c.querySelector('#viz-implied'));
      vizFX(c.querySelector('#viz-fx')); vizOpt(c.querySelector('#viz-opt')); vizPelda(c.querySelector('#viz-pelda'));
      wireJumps(c);
    },
  };
})();
