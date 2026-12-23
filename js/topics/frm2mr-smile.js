/* FRM Part II · Market Risk · Volatility Smiles
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), S0 = 100;
  const bs = (S, K, t, r, v, c = true) => { const d = (Math.log(S / K) + (r + v * v / 2) * t) / v / Math.sqrt(t), e = d - v * Math.sqrt(t); return c ? S * N(d) - K * Math.exp(-r * t) * N(e) : K * Math.exp(-r * t) * N(-e) - S * N(-d); };
  function vizPcp(root) {
    const f = frame(root, 'Put–call parity: one volatility for both', 'S = 100, one year, r = 4%. The call price is given; what must the put cost?');
    const K = slider(f.ctr, { label: 'Exercise price', min: 70, max: 130, step: 5, value: 90, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Implied volatility of the call', min: 0.1, max: 0.5, step: 0.01, value: 0.24, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Volatility at which the put is quoted', min: 0.1, max: 0.5, step: 0.01, value: 0.28, format: p0 }, upd);
    function upd() {
      const c = bs(S0, K.value, 1, 0.04, v.value), p = bs(S0, K.value, 1, 0.04, v.value, false), q = bs(S0, K.value, 1, 0.04, w.value, false), D = K.value * Math.exp(-0.04);
      f.plot.innerHTML = table(['', 'Value'], [['Call at the market price', n3(c)], ['+ present value of K', n3(D)], ['− share', n3(S0)], ['= put according to parity', n3(c + D - S0)], ['Put as quoted', n3(q)]], [3]);
      f.out.innerHTML = `<span>Arbitrage profit: <b>${n3(Math.abs(q - p))}</b></span>${Math.abs(w.value - v.value) < 0.001 ? '<span><b>No arbitrage</b></span>' : `<span>${q > p ? 'Sell the put, buy the call, sell the share' : 'Buy the put, sell the call, buy the share'}</span>`}`;
      explain(f.calc, [
        ['Parity holds for market prices and for model prices. Subtract one from the other:', T`c_{BS} - c_{mkt} = p_{BS} - p_{mkt}`],
        ['If the volatility makes the model call equal to the market price, the same holds for the put. European call and put with the same K and T thus have the same implied volatility.', null],
      ]);
    }
    upd();
  }

  function impl(volFn, t, r) { const X = linspace(40, 180, 280), c = X.map(k => bs(S0, k, t, r, Math.max(0.03, volFn(k)))), h = X[1] - X[0]; return X.slice(1, -1).map((k, i) => [k, Math.max(0, Math.exp(r * t) * (c[i] - 2 * c[i + 1] + c[i + 2]) / h / h)]); }
  function vizImp(root) {
    const f = frame(root, 'From the smile to the implied distribution', 'Left: implied volatility; right: distribution of the price in three months derived from it. Grey: lognormal with the volatility at the money.');
    ['Flat', 'Currency smile', 'Equity skew'].forEach((n, i) => button(f, n, () => { a.value = [0, 0, -0.22][i]; b.value = [0, 1, 0.35][i]; upd(); }));
    const a = slider(f.ctr, { label: 'Slope', min: -0.4, max: 0.4, step: 0.01, value: 0, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Curvature', min: 0, max: 1.6, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const v = k => { const x = Math.max(-0.35, Math.min(0.35, Math.log(k / S0))); return 0.2 + a.value * x + b.value * x * x; }, D = impl(v, 0.25, 0), G = impl(() => 0.2, 0.25, 0), h = D[1][0] - D[0][0], left = q => q.filter(x => x[0] < 80).reduce((s, x) => s + x[1] * h, 0), right = q => q.filter(x => x[0] > 120).reduce((s, x) => s + x[1] * h, 0);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [70, 140], label: 'Exercise price', format: n0 }, y: { domain: [0.05, 0.45], label: 'Implied volatility', format: p0 }, series: [{ type: 'line', data: linspace(70, 140, 60).map(k => [k, v(k)]), color: C1, width: 3 }, { type: 'vline', value: 100, color: MUTED }] });
      draw(f.plot.querySelector('.b'), { height: 170, x: { domain: [60, 145], label: 'Price in three months', format: n0 }, y: { domain: [0, 0.058], label: 'Density', format: n2 }, series: [{ type: 'line', data: G.filter(x => x[0] > 60 && x[0] < 145), color: MUTED, width: 2 }, { type: 'line', data: D.filter(x => x[0] > 60 && x[0] < 145).map(x => [x[0], Math.min(0.057, x[1])]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>P(below 80): <b>${p2(left(D))}</b> (lognormal ${p2(left(G))})</span><span>P(above 120): <b>${p2(right(D))}</b> (lognormal ${p2(right(G))})</span>`;
      explain(f.calc, [
        ['The density is the second derivative of call prices with respect to the exercise price (Breeden and Litzenberger 1978):', T`g(K) = e^{rT}\,\frac{c(K - h) - 2c(K) + c(K + h)}{h^2}`],
        ['A put with a low exercise price pays only in the left tail. If its implied volatility is higher than at the money, the market sees more probability there than the lognormal distribution. The same applies to the right with calls.', null],
      ]);
    }
    upd();
  }

  function vizFx(root) {
    const f = frame(root, 'Why currencies have a smile', 'Daily changes, simulated: volatility itself fluctuates, and there are jumps. Share of days beyond x standard deviations.');
    const vv = slider(f.ctr, { label: 'Fluctuation of volatility', min: 0, max: 0.8, step: 0.05, value: 0.4, format: n2 }, upd);
    const j = slider(f.ctr, { label: 'Jump probability a day', min: 0, max: 0.03, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const R = rng(21), Z = Array.from({ length: 60000 }, () => Math.exp(vv.value * normal(R)) * normal(R) + (R() < j.value ? 4 * normal(R) : 0)), s = sdev(Z), A = [1, 2, 3, 4, 5, 6].map(k => [k, Z.filter(z => Math.abs(z / s) > k).length / Z.length, 2 * (1 - N(k))]);
      f.plot.innerHTML = table(['Beyond', 'Simulated', 'Normal distribution'], A.map(([k, a, b]) => [`${k} standard deviation${k > 1 ? 's' : ''}`, p2(a), k < 5 ? p2(b) : 'practically 0']), [2, 3]);
      const k4 = mean(Z.map(z => (z / s) ** 4)); f.out.innerHTML = `<span>Kurtosis: <b>${n1(k4)}</b> (normal 3)</span>`;
      explain(f.calc, [
        ['More days near the centre, more extreme days, fewer in between: heavy tails.', null],
        ['Lognormality requires constant volatility and prices without jumps. Exchange rates satisfy neither. With longer maturities the influence on the smile becomes smaller, since jumps average out.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Leverage as one explanation of the equity skew', 'Company assets fluctuate with constant volatility; debt is fixed. How does the volatility of the share change?');
    const v = slider(f.ctr, { label: 'Volatility of assets', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Debt (assets today 100)', min: 0, max: 80, step: 5, value: 45, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Share price change', min: -0.6, max: 0.6, step: 0.05, value: -0.3, format: p0 }, upd);
    function upd() {
      const E0 = 100 - d.value, g = q => v.value * (E0 * (1 + q) + d.value) / (E0 * (1 + q)), X = linspace(-0.6, 0.6, 60);
      draw(f.plot, { height: 190, x: { domain: [-0.6, 0.6], label: 'Share price change', format: p0 }, y: { domain: [0, Math.min(2, g(-0.6)) * 1.05], label: 'Volatility of the share', format: p0 }, series: [{ type: 'line', data: X.map(q => [q, Math.min(2, g(q))]), color: C1, width: 3 }, { type: 'points', data: [[x.value, Math.min(2, g(x.value))]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Today: <b>${p1(g(0))}</b></span><span>After ${h0(x.value)}: <b>${p1(g(x.value))}</b></span>`;
      explain(f.calc, [
        ['Volatility of the share = asset volatility × assets / equity:', T`${F(v.value, 2)}\cdot\frac{${F(E0 * (1 + x.value), 1)} + ${F(d.value, 0)}}{${F(E0 * (1 + x.value), 1)}} = ${P(g(x.value), 1)}`],
        ['Falling prices: higher volatility, further falls more probable: heavy left tail. Other explanations: fear of a crash (the skew has only existed since October 1987), and volatility rises when required returns do.', null],
      ]);
    }
    upd();
  }

  function vizSurf(root) {
    const f = frame(root, 'Volatility surface', 'Implied volatilities by maturity and K/S. Interpolate to price an option that is not quoted.');
    const KS = [0.9, 0.95, 1, 1.05, 1.1], TT = [1 / 12, 0.25, 0.5, 1, 2, 5], V = [[14.6, 13.2, 12.1, 13.0, 14.4], [14.2, 13.1, 12.2, 13.0, 14.1], [14.2, 13.3, 12.6, 13.3, 14.2], [14.8, 14.1, 13.6, 14.1, 14.7], [15.1, 14.5, 14.1, 14.5, 15.0], [14.9, 14.6, 14.4, 14.7, 14.9]];
    const t = slider(f.ctr, { label: 'Maturity in years', min: 0.25, max: 5, step: 0.25, value: 0.75, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'K / S', min: 0.9, max: 1.1, step: 0.01, value: 1.04, format: n2 }, upd);
    function upd() {
      let i = TT.findIndex(x => x >= t.value - 1e-9); i = Math.max(1, i); let j = KS.findIndex(x => x >= k.value - 1e-9); j = Math.max(1, j); const a = (t.value - TT[i - 1]) / (TT[i] - TT[i - 1]), b = (k.value - KS[j - 1]) / (KS[j] - KS[j - 1]), q = r => V[r][j - 1] * (1 - b) + V[r][j] * b, v = q(i - 1) * (1 - a) + q(i) * a, lab = ['1 month', '3 months', '6 months', '1 year', '2 years', '5 years'];
      f.plot.innerHTML = table(['Maturity', ...KS.map(x => 'K/S ' + x.toFixed(2))], V.map((r, m) => [lab[m], ...r.map(n1)]), [i - 1, i]);
      f.out.innerHTML = `<span>Interpolated volatility: <b>${n2(v)}%</b></span><span>Call price for S = 100, r = 0: <b>${n3(bs(100, 100 * k.value, t.value, 0, v / 100))}</b></span>`;
      explain(f.calc, [
        ['First by exercise price in both rows:', T`${F(q(i - 1), 2)},\quad ${F(q(i), 2)}`],
        ['Then by maturity:', T`${F(q(i - 1), 2)}\cdot ${F(1 - a, 2)} + ${F(q(i), 2)}\cdot ${F(a, 2)} = ${F(v, 2)}\%`],
        ['Black–Scholes thus becomes a tool for interpolation: the wrong number in the wrong formula to obtain the right price. If volatility is low by historical standards, it usually rises with maturity.', null],
      ]);
    }
    upd();
  }

  function vizGrk(root) {
    const f = frame(root, 'Delta with a skew', 'Index 100, six months, r = 0. If the index moves, implied volatility moves too.');
    const K = slider(f.ctr, { label: 'Exercise price', min: 80, max: 120, step: 1, value: 95, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Slope of the skew (per unit of ln K/S)', min: -0.5, max: 0.3, step: 0.02, value: -0.25, format: n2 }, upd);
    function upd() {
      const v = (k, s) => Math.max(0.05, 0.2 + a.value * Math.log(k / s)), v0 = v(K.value, 100), d = (Math.log(100 / K.value) + v0 * v0 / 4) / v0 / Math.SQRT1_2, D = N(d), ve = 100 * Math.SQRT1_2 * phi(d), dv = -a.value / 100, T1 = D + ve * dv, T2 = D - ve * dv;
      f.plot.innerHTML = table(['Rule', 'What happens to the volatility of this option when the index rises by 1', 'Delta'], [['Sticky strike', 'nothing: volatility belongs to K', n3(D)], ['Sticky delta (K/S)', `${s2(dv * 100)} percentage points: moves along with K/S`, n3(T1)], ['Observed at equity indices (minimum variance)', `about ${s2(-dv * 100)} percentage points: volatility at K falls`, n3(T2)]], [1]);
      f.out.innerHTML = `<span>Implied volatility: <b>${p1(v0)}</b></span><span>Vega: <b>${n1(ve)}</b> per 100 points</span>`;
      explain(f.calc, [
        ['Total delta = Black–Scholes delta + vega × change of volatility with the price:', T`\Delta = ${F(D, 3)} + ${F(ve, 1)}\cdot\frac{\partial\sigma}{\partial S}`],
        ['With sticky delta and a falling skew, volatility at a fixed K rises when S rises: delta higher than Black–Scholes. Empirically index volatility falls when the index rises: delta lower.', null],
      ]);
    }
    upd();
  }

  function vizJump(root) {
    const f = frame(root, 'One large jump expected: the frown', 'Price 50 today; in a month a court ruling: jump to the upper or lower value.');
    const u = slider(f.ctr, { label: 'Good ruling', min: 51, max: 62, step: 1, value: 58, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Bad ruling', min: 38, max: 49, step: 1, value: 42, format: n0 }, upd);
    function upd() {
      const p = (50 - d.value) / (u.value - d.value), iv = K => { const c = p * Math.max(u.value - K, 0); let a = 0.001, b = 3; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (bs(50, K, 1 / 12, 0, m) < c) a = m; else b = m; } return (a + b) / 2; }, X = linspace(d.value + 0.25, u.value - 0.25, 50), Y = X.map(k => [k, iv(k)]), m = Math.max(...Y.map(y => y[1]));
      draw(f.plot, { height: 200, x: { domain: [d.value, u.value], label: 'Exercise price', format: n0 }, y: { domain: [0, m * 1.15], label: 'Implied volatility', format: p0 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'vline', value: 50, color: MUTED }] });
      f.out.innerHTML = `<span>Probability up (risk-neutral): <b>${p1(p)}</b></span><span>At K = 50: <b>${p0(iv(50))}</b></span>`;
      explain(f.calc, [
        ['One-step tree, r = 0:', T`p = \frac{50 - ${F(d.value, 0)}}{${F(u.value, 0)} - ${F(d.value, 0)}} = ${F(p, 3)},\quad c(50) = ${F(p, 3)}\cdot ${F(u.value - 50, 0)} = ${F(p * (u.value - 50), 2)}`],
        ['The distribution has two peaks and no tails beyond the jumps: implied volatility is highest at the money and falls towards both sides, the opposite of a smile.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/smile', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 15',
    title: 'Volatility Smiles',
    lead: 'If Black, Scholes and Merton were right, all options on a share would have the same implied volatility. On the evening of 19 October 1987 this illusion was over: puts far below the price have been dear ever since. The smile is not an error of the market; it is its opinion on extreme events.',
    tex: T`\htmlClass{c-beta}{\sigma_{imp}}(K, T):\quad c_{BSM}\!\left(S, K, T, r, \htmlClass{c-beta}{\sigma_{imp}}\right) = \htmlClass{c-prem}{c_{market}}`,
    legend: [['c-beta', 'implied volatility, different for each option'], ['c-prem', 'observed price']],
    story: [
      ['sm-imp', '<path d="M10 54 C36 54 42 10 60 10 C78 10 84 54 110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 54 C26 54 30 48 40 36 L10 48 Z M110 54 C94 54 90 48 80 36 L110 48 Z" fill="var(--hero-accent)"/>', 'Implied distributions', 'What prices say about tails'],
      ['sm-fx', '<path d="M14 14 C36 56 84 56 106 14" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M60 8 V20" stroke="currentColor" stroke-width="3"/>', 'Currency options', 'A real smile'],
      ['sm-eq', '<path d="M12 10 C34 36 64 48 110 52" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 58 H110" stroke="currentColor" stroke-width="4"/>', 'Equity skew', 'Fear of falling'],
      ['sm-surf', '<path d="M14 44 L46 56 L106 36 L74 24 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 30 C28 44 34 36 46 42 C66 40 86 16 106 22 C94 16 84 10 74 10 C54 14 34 28 14 30 Z" fill="var(--hero-accent)" opacity=".85"/>', 'Volatility surface', 'Strike and maturity'],
    ],
    secs: [
      ['sm-theory', '0. Theory', 'The opinion of the market', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Implied volatility</b><p>Volatility at which the formula gives the market price.</p></div>
<div><b>Volatility smile</b><p>Implied volatility as a function of the exercise price.</p></div>
<div><b>Skew (smirk)</b><p>Falls with the exercise price, typical of shares.</p></div>
<div><b>Implied distribution</b><p>Risk-neutral distribution contained in option prices.</p></div>
<div><b>Heavy tails</b><p>More extreme results than lognormal.</p></div>
<div><b>Volatility term structure</b><p>Implied volatility as a function of maturity.</p></div>
<div><b>Volatility surface</b><p>Both dimensions in one table.</p></div>
<div><b>Sticky strike, sticky delta</b><p>Rules of how the smile moves with the price.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before October 1987 index options had an almost flat curve. After the Dow Jones had lost 23% in a day, the skew appeared and has remained ever since. Mark Rubinstein called it “crashophobia”. Currency traders had known the smile earlier; economists tested in the 1980s that days with more than five standard deviations occur much more often than calculated. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: translate prices into probabilities</h3>
<p>An option out of the money only pays in one tail of the distribution. If it is dearer than in the model, the market considers this tail heavier. So one reads the smile as a picture of the distribution.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. European options.</b> For American ones call and put volatilities may differ slightly.</p>
<p><b>2. Prices of liquid options.</b> Far out of the money, a tick in the price already shifts volatility by points.</p>
<p><b>3. Risk-neutral probabilities.</b> They contain a premium for fear; the true probability of a crash is smaller.</p>
</div>`],
      ['sm-imp', '1. Implied distributions', 'What prices say about tails', T`
<viz vizPcp>
<viz vizImp>
<table class="t"><thead><tr><th>Smile</th><th>Implied distribution against lognormal</th></tr></thead><tbody>
<tr><td>both sides high (currencies)</td><td>both tails heavier</td></tr>
<tr><td>falling (equities)</td><td>left tail heavier, right tail thinner</td></tr>
<tr><td>highest in the middle (frown)</td><td>two peaks, thinner tails</td></tr>
</tbody></table>`],
      ['sm-fx', '2. Currency options', 'A real smile', T`
<viz vizFx>`],
      ['sm-eq', '3. Equity skew', 'Fear of falling', T`
<viz vizLev>
<h3>Other ways of characterising the smile</h3>
<ul><li>Against <b>K/S</b>: then the curve hardly moves with the price.</li><li>Against <b>K/F</b> (forward price): the at-the-money point is where the exercise price equals the forward price.</li><li>Against the <b>delta</b> of the option: usual for currencies. “At the money” then means a call with delta 0.5 or a put with −0.5.</li></ul>`],
      ['sm-surf', '4. Volatility surface', 'Strike and maturity', T`
<viz vizSurf>
<viz vizGrk>
<viz vizJump>
<p>Related: <a href="#/frm1vrm/bsm">Black–Scholes–Merton</a>, <a href="#/frm1vrm/greeks">Greek letters</a>, <a href="#/cfa3der/options">Options strategies and the skew (CFA)</a>.</p>`],
      ['sm-prac', 'In practice', 'Keeping the surface on an index desk', T`
<ol class="steps">
<li><b>Collect prices</b><span class="who">system</span><p>All maturities, out-of-the-money puts and calls.</p></li>
<li><b>Filter</b><span class="who">trader</span><p>Remove old quotations and wide spreads.</p></li>
<li><b>Calculate implied volatilities</b><span class="who">system</span><p>With the forward price from put–call parity.</p></li>
<li><b>Fit a smooth curve</b><span class="who">quant</span><p>Five parameters per maturity.</p></li>
<li><b>Check for arbitrage</b><span class="who">quant</span><p>Density nowhere negative, total variance rising with maturity.</p></li>
<li><b>Price exotic options</b><span class="who">quant</span><p>With a model fitted to the surface.</p></li>
<li><b>Hedge with the right delta</b><span class="who">trader</span><p>Adjusted for the falling volatility when the index rises.</p></li>
<li><b>Stress the surface</b><span class="who">risk manager</span><p>Level +10, slope +20%.</p></li>
</ol>`],
    ],
    viz: { vizPcp, vizImp, vizFx, vizLev, vizSurf, vizGrk, vizJump },
    qa: [
      ['Why must European calls and puts with the same exercise price and maturity have the same implied volatility?', 'Put–call parity holds independently of the model, for market prices as well as for Black–Scholes–Merton prices. Therefore the pricing error of the model for the call equals that for the put. If a volatility makes the model price of the call equal to the market price, it does so for the put too. Otherwise arbitrage would be possible.', ['parity without a model', 'equal errors', 'arbitrage']],
      ['How are the shape of the smile and the implied distribution related?', 'Deep out-of-the-money puts pay only if the price falls very low, calls with high exercise price only if it rises greatly. If their implied volatility is above that at the money, the market assigns more probability to these outcomes than the lognormal distribution. A symmetric smile corresponds to heavy tails on both sides, a falling skew to a heavy left and a thin right tail.', ['out-of-the-money options', 'heavy tails', 'skew left']],
      ['Give reasons for the smile of currencies and the skew of equities.', 'For currencies, volatility is not constant and there are jumps, for example after central bank decisions; both make extreme movements up and down more frequent. For equities, leverage rises when the price falls, which increases volatility; volatility and prices are negatively related; and since 1987 investors have paid for protection against crashes.', ['stochastic volatility, jumps', 'leverage', 'crash fear']],
      ['What is a volatility surface used for?', 'It contains implied volatilities by exercise price and maturity obtained from liquid options. Traders interpolate a volatility for an option that is not quoted and insert it into the Black–Scholes–Merton formula. This ensures prices consistent with the market. The surface is also the starting point for models of exotic options and for stress tests.', ['strike and maturity', 'interpolation', 'consistency']],
      ['How does the smile affect the Greeks?', 'Black–Scholes delta assumes unchanged volatility. If the smile moves with the price, vega times the change in volatility must be added. With the sticky strike rule nothing is added; with sticky delta and a negative skew the delta is higher. In practice equity volatility falls when prices rise, so the delta with minimum variance is lower than the Black–Scholes one.', ['Δ + vega·∂σ/∂S', 'sticky rules', 'lower delta for equities']],
    ],
    probs: [
      ['Parity (2 points)', 'S = 100, K = 90, one year, r = 4%. The call costs 16.97 with an implied volatility of 24%. Put price and its volatility?', [
        ['Put', T`$$16.97 + 90e^{-0.04} - 100 = 3.44$$`],
        ['Volatility', T`$$24\%$$`]]],
      ['Interpolation (3 points)', 'Volatilities: 6 months: K/S 1.00: 12.6%, 1.05: 13.3%. 1 year: 13.6%, 14.1%. Volatility for 9 months, K/S = 1.04?', [
        ['6 months', T`$$12.6 + 0.8\cdot 0.7 = 13.16\%$$`],
        ['1 year', T`$$13.6 + 0.8\cdot 0.5 = 14.00\%$$`],
        ['9 months', T`$$13.58\%$$`]]],
      ['Implied density (3 points)', 'Calls with K = 95, 100, 105 cost 8.10, 5.00, 2.75 (r = 0). Risk-neutral density at 100, probability of 97.5 to 102.5?', [
        ['Butterfly', T`$$8.10 - 2\cdot 5.00 + 2.75 = 0.85$$`],
        ['Density', T`$$0.85/25 = 0.034$$`],
        ['Probability', T`$$\approx 0.034\cdot 5 = 17\%$$`]]],
      ['Jump (3 points)', 'Price 50, in a month either 58 or 42, r = 0. Price of a call with K = 50, 56? What form does the volatility curve have?', [
        ['p', T`$$0.5$$`],
        ['Prices', T`$$0.5\cdot 8 = 4.00;\quad 0.5\cdot 2 = 1.00$$`],
        ['Form', 'Highest at the money, falling to both sides: frown.']]],
      ['Delta (2 points)', 'Black–Scholes delta 0.62, vega 25 (per 1.00 of volatility). When the index rises by 1, implied volatility falls by 0.2 percentage points. Effective delta?', [
        ['Delta', T`$$0.62 + 25\cdot(-0.002) = 0.57$$`]]],
    ],
    vignette: '<p><b>Case.</b> Options on the shares of Kestrel plc (price 40) with three months to maturity: implied volatilities K = 32: 38%, K = 40: 29%, K = 48: 25%. Kestrel is highly leveraged. A trader values an exotic option that pays 10 if the price falls below 30 with a single volatility of 29%. A colleague trades options on EUR/USD with implied volatilities of 9.8% (10-delta put), 8.1% (at the money) and 9.6% (10-delta call).</p>',
    mcq: [
      ['Case: compared with the lognormal distribution, the implied one for Kestrel has:', ['a heavier left and a thinner right tail', 'two heavier tails', 'two thinner tails', 'a heavier right tail'], 0, 'Volatility is higher for low exercise prices and lower for high ones.'],
      ['Case: the trader’s valuation of the exotic option with 29% is presumably:', ['too low', 'too high', 'exact', 'independent of volatility'], 0, 'The market assigns a higher probability to a fall below 30 than the volatility at the money implies.'],
      ['Case: a put on Kestrel with K = 32 and European exercise has an implied volatility of:', ['38%, like the call with the same exercise price', '25%', '29%', 'it cannot be determined'], 0, 'This follows from put–call parity.'],
      ['Case: the EUR/USD volatilities indicate:', ['heavy tails on both sides', 'a skew like that of shares', 'a lognormal distribution', 'a single expected jump'], 0, 'Both sides lie above the middle, nearly symmetrically.'],
      ['The equity skew has been observed in its present form since:', ['the crash of October 1987', 'the introduction of options in 1973', '2008', '1929'], 0, 'Previously the curve was almost flat. Hence the interpretation as fear of a crash.'],
      ['If the share price falls, leverage of a company with debt:', ['rises, and with it the volatility of the share', 'falls', 'stays the same', 'rises, while volatility falls'], 0, 'Equity becomes a smaller buffer against the same fluctuations of the assets.'],
      ['With a single large jump expected, the implied volatility curve typically is:', ['highest at the money', 'lowest at the money', 'flat', 'rising'], 0, 'The two-peaked distribution has no tails beyond the two results: a frown.'],
      ['In a volatility surface, volatility by maturity usually rises if short-term volatility is:', ['historically low', 'historically high', 'zero', 'equal to the average'], 0, 'A return to the average is expected. After a crisis the curve falls.'],
      ['Under the sticky strike rule, the delta of an option is:', ['the Black–Scholes delta', 'higher', 'lower', 'zero'], 0, 'The volatility of this option does not change with the price, so nothing is added.'],
      ['Currency traders usually plot the smile against:', ['the delta of the options', 'the volume', 'the interest rate', 'the bid-ask spread'], 0, 'Thus options with different maturities become comparable.'],
      ['Why does the smile of currencies become less pronounced with increasing maturity?', ['Jumps average out over a longer period', 'There are no long-dated options', 'Interest rates rise', 'Delta becomes zero'], 0, 'The more jumps, the closer the sum comes to a normal distribution.'],
      ['A volatility curve implies a negative density for some prices. This means:', ['the prices permit arbitrage with a butterfly', 'the market expects losses', 'the volatility is too low overall', 'nothing unusual'], 0, 'A butterfly with a negative price would be a gift: it never pays less than zero.'],
    ],
    sum: {
      formulas: [['parity', T`$c+Ke^{-rT}=p+S$`, 'model-free'], ['density', T`$e^{rT}\partial^2c/\partial K^2$`, ''], ['delta with smile', T`$\Delta+\nu\,\partial\sigma/\partial S$`, ''], ['leverage', T`$\sigma_E=\sigma_AA/E$`, 'approximation']],
      mistakes: [['Skew = both tails heavy.', 'Left heavy, right thin.'], ['Implied = true probabilities.', 'Risk-neutral.'], ['Call and put have different smiles.', 'The same (European).'], ['Volatility at the money for exotic options.', 'Use the surface.']],
      terms: [['tick', 'smallest price step'], ['frown', 'inverse smile'], ['kurtosis', 'measure of heavy tails'], ['butterfly', 'buy two outer, sell two middle options'], ['10-delta put', 'put with delta −0.1, far out of the money']],
      goals: [['Put–call parity, distribution', '<a href="#sm-imp">Part 1</a>, T1, T2, P1, P3'], ['Currencies', '<a href="#sm-fx">Part 2</a>, T3'], ['Equities, alternatives', '<a href="#sm-eq">Part 3</a>, T3'], ['Surface, Greeks, jump', '<a href="#sm-surf">Part 4</a>, T4, T5, P2, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/volmodels">The Art of Term Structure Models: Volatility and Distribution</a>. Next: <a href="#/frm2mr/frtb">Fundamental Review of the Trading Book</a>.',
    },
    defs: { s: ['Implied volatility', ''], K: ['Exercise price', ''], S: ['Current price', ''], T: ['Time to maturity', ''], c: ['Price of a call', ''], p: ['Price of a put', ''], g: ['Implied density', ''], D: ['Delta', ''], h: ['Distance between exercise prices', ''] },
    symbols: [[T`\sigma_{imp}`, 's'], ['K', 'K'], ['S', 'S'], ['T', 'T'], ['c_{BS}', 'c'], ['c_{mkt}', 'c'], ['p_{BS}', 'p'], ['p_{mkt}', 'p'], ['g', 'g'], [T`\Delta`, 'D'], ['h', 'h']],
    terms: [['lognormal', 'The logarithm is normally distributed.'], ['forward price', 'Price agreed today for later delivery.'], ['Vega', 'Price change per unit of volatility.']],
  });
})();
