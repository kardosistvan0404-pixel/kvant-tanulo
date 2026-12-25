/* English version of js/topics/pfm-numerikus.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf, normInv, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s;
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  function bs(S, K, sig, r, tau) {
    if (tau <= 1e-12) return { call: Math.max(S - K, 0), put: Math.max(K - S, 0), D: S > K ? 1 : 0, Dp: S < K ? -1 : 0, G: 0, Th: 0, ThP: 0 };
    const sq = sig * Math.sqrt(tau), d1 = (Math.log(S / K) + (r + sig * sig / 2) * tau) / sq, d2 = d1 - sq, disc = Math.exp(-r * tau);
    const call = S * normCdf(d1) - K * disc * normCdf(d2), put = call - S + K * disc;
    const Th = -S * normPdf(d1) * sig / (2 * Math.sqrt(tau)) - r * K * disc * normCdf(d2);
    return { call, put, D: normCdf(d1), Dp: normCdf(d1) - 1, G: normPdf(d1) / (S * sq), Th, ThP: Th + r * K * disc, d1, d2 };
  }

  // ---------- véges differencia log-árban: v_τ = ½σ²v_xx + (r − ½σ²)v_x − rv ----------
  function fdGrid(sig, T, K) { const w = 5 * sig * Math.sqrt(T) + 0.5; return { xmin: Math.log(K) - w, xmax: Math.log(K) + w }; }
  function fdSolve(o) {
    const { method, M, N, sig, r, K, T, amer, rann } = o, g = fdGrid(sig, T, K), dx = (g.xmax - g.xmin) / M, dt = T / N, nu = r - sig * sig / 2;
    const x = new Float64Array(M + 1), v = new Float64Array(M + 1), pay = new Float64Array(M + 1);
    for (let i = 0; i <= M; i++) { x[i] = g.xmin + i * dx; pay[i] = Math.max(K - Math.exp(x[i]), 0); v[i] = pay[i]; }
    const a = 0.5 * sig * sig / (dx * dx), b = nu / (2 * dx), lo = a - b, mid = -2 * a - r, up = a + b;
    let blew = false; const nv = new Float64Array(M + 1), rhs = new Float64Array(M + 1), cp = new Float64Array(M + 1), dp = new Float64Array(M + 1);
    const steps = []; // (θ, dt) lépések; Rannacher: az első lépés helyett 4 fél-hosszú implicit lépés
    if (rann && method === 2) { for (let k = 0; k < 4; k++) steps.push([1, dt / 2]); for (let n = 3; n <= N; n++) steps.push([0.5, dt]); } else { for (let n = 1; n <= N; n++) steps.push([method === 0 ? 0 : method === 1 ? 1 : 0.5, dt]); }
    let tau = 0;
    for (const [th, h] of steps) {
      tau += h;
      for (let i = 1; i < M; i++) rhs[i] = v[i] + (1 - th) * h * (lo * v[i - 1] + mid * v[i] + up * v[i + 1]);
      const bl = amer ? K - Math.exp(g.xmin) : K * Math.exp(-r * tau) - Math.exp(g.xmin); nv[0] = bl; nv[M] = 0;
      if (th === 0) { for (let i = 1; i < M; i++) nv[i] = rhs[i]; }
      else {
        const A = -th * h * lo, B = 1 - th * h * mid, C = -th * h * up; rhs[1] -= A * bl;
        cp[1] = C / B; dp[1] = rhs[1] / B; for (let i = 2; i < M; i++) { const m = B - A * cp[i - 1]; cp[i] = C / m; dp[i] = (rhs[i] - A * dp[i - 1]) / m; }
        nv[M - 1] = dp[M - 1]; for (let i = M - 2; i >= 1; i--) nv[i] = dp[i] - cp[i] * nv[i + 1];
      }
      for (let i = 0; i <= M; i++) { let z = nv[i]; if (amer && z < pay[i]) z = pay[i]; if (!isFinite(z) || Math.abs(z) > 1e6) { blew = true; z = Math.sign(z || 1) * 1e6; } v[i] = z; }
    }
    return { x, v, dx, dt, lo, mid, up, a, b, lam: sig * sig * dt / (dx * dx), blew, g };
  }
  const interp = (R, S) => { const xs = Math.log(S), i = Math.min(R.x.length - 2, Math.max(0, Math.floor((xs - R.g.xmin) / R.dx))), w = (xs - R.x[i]) / R.dx; return R.v[i] * (1 - w) + R.v[i + 1] * w; };

  // ---------- Gaver–Stehfest ----------
  const FACT = [1]; for (let i = 1; i <= 70; i++) FACT.push(FACT[i - 1] * i);
  function stehfest(N) { const H = N / 2, V = []; for (let k = 1; k <= N; k++) { let s = 0; for (let j = Math.floor((k + 1) / 2); j <= Math.min(k, H); j++) s += Math.pow(j, H) * FACT[2 * j] / (FACT[H - j] * FACT[j] * FACT[j - 1] * FACT[k - j] * FACT[2 * j - k]); V.push(((k + H) % 2 ? -1 : 1) * s); } return V; }
  function gsInvert(Fh, t, N, V) { V = V || stehfest(N); const a = Math.LN2 / t; let s = 0; for (let k = 1; k <= N; k++) s += V[k - 1] * Fh(k * a); return a * s; }
  function callLap(lam, s, K, sig, r) {
    const a = sig * sig / 2, b = r - a, disc = Math.sqrt(b * b + 4 * a * (r + lam)), gp = (-b + disc) / (2 * a), gm = (-b - disc) / (2 * a);
    const c0 = K / lam - K / (r + lam), c1 = K / lam, X = (c1 - gm * c0) / (gp - gm), Y = X - c0;
    return s < K ? X * Math.pow(s / K, gp) : s / lam - K / (r + lam) + Y * Math.pow(s / K, gm);
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    asian: { type: 'cf', n: 12, w: 860, rowH: 110, left: 230, right: 110, ticks: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12 = T'],
      rows: [{ name: 'Buyer of the option', sub: 'Asian (average price) call, K = 100', flows: [{ t: 0, v: -6.16, text: '−6.16 premium' }, { t: 12, v: 4.3, text: '+4.30 = A − K' }] },
        { name: 'Seller of the option', sub: 'market maker, hedges', flows: [{ t: 0, v: 6.16, text: '+6.16' }, { t: 12, v: -4.3, text: '−4.30' }] }],
      caption: 'Asian call option with monthly averaging: the payoff at expiry is (A − K)⁺, where A is the arithmetic average of the 12 monthly closing prices (fixings); in the example A = 104.30. During the months there is no cash flow, only observation of the price. The average fluctuates less than the closing price, so the Asian option is cheaper than the European one (6.16 versus 10.45; S₀ = 100, σ = 20%, r = 5%, T = 1). There is no closed formula for the distribution of the arithmetic average: we calculate the price by Monte Carlo simulation, and the version with the geometric average (for which there is a formula) is an excellent control variate.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 8</p>
  <h1>Numerical methods: finite differences, variance reduction, delta–gamma, Gaver–Stehfest</h1>
  <p class="hero-lead">There is a closed formula only in the simplest cases. The American option, the average price option and the risk of an option portfolio are calculated numerically: we solve the Black–Scholes equation on a grid (with an explicit or a Crank–Nicolson scheme), we estimate the expected value by simulation (and reduce the standard deviation of the estimate with clever tricks), we approximate the change in value of the portfolio with a Taylor polynomial, or we get the price from the Laplace transform by numerical inversion. For each of them we look at when it works, how fast it converges, and where it breaks down.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\frac{v_i^{n+1} - v_i^n}{\Delta\tau} = \mathcal{L}_h v^{n+\theta}} \qquad \htmlClass{c-prem}{\hat{C}_n = \frac{1}{n}\sum_{k=1}^{n}e^{-rT}f(S^{(k)}), \quad \mathrm{SE} = \frac{s}{\sqrt{n}}} \qquad f(t) \approx \frac{\ln 2}{t}\sum_{k=1}^{N}V_k\hat{f}\Big(\frac{k\ln 2}{t}\Big)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>θ scheme: θ = 0 explicit, ½ Crank–Nicolson, 1 implicit</span><span><i class="c-prem-bg"></i>Monte Carlo estimate and its standard error</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-explicit"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" opacity=".35"><path d="M10 10 H110 M10 26 H110 M10 42 H110 M10 58 H110 M20 6 V62 M45 6 V62 M70 6 V62 M95 6 V62"/></g><circle cx="45" cy="42" r="4" fill="currentColor"/><circle cx="70" cy="42" r="4" fill="currentColor"/><circle cx="95" cy="42" r="4" fill="currentColor"/><circle cx="70" cy="26" r="5" fill="var(--hero-accent)"/></svg><b>1. Explicit scheme</b><span>trinomial tree, stability</span></a></li>
    <li><a href="#c-cn"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" opacity=".35"><path d="M10 18 H110 M10 46 H110 M20 6 V62 M45 6 V62 M70 6 V62 M95 6 V62"/></g><circle cx="45" cy="46" r="4" fill="currentColor"/><circle cx="70" cy="46" r="4" fill="currentColor"/><circle cx="95" cy="46" r="4" fill="currentColor"/><circle cx="45" cy="18" r="4" fill="var(--hero-accent)"/><circle cx="70" cy="18" r="4" fill="var(--hero-accent)"/><circle cx="95" cy="18" r="4" fill="var(--hero-accent)"/></svg><b>2. Crank–Nicolson</b><span>tridiagonal system</span></a></li>
    <li><a href="#c-mc"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 20 10, 30 60, 45 30 S 70 36, 112 33" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 36 C 25 30, 40 36, 60 33 S 90 33, 112 33" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Variance reduction</b><span>antithetic, control, IS</span></a></li>
    <li><a href="#c-dg"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 54, 70 40, 110 8" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 60 Q 60 20, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none" stroke-dasharray="5 4"/></svg><b>4. Delta–gamma</b><span>second-order VaR</span></a></li>
    <li><a href="#c-gs"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 30 50, 60 56, 110 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="30" cy="38" r="3" fill="currentColor"/><circle cx="50" cy="49" r="3" fill="currentColor"/><circle cx="70" cy="54" r="3" fill="currentColor"/><circle cx="90" cy="56" r="3" fill="currentColor"/></svg><b>5. Gaver–Stehfest</b><span>Laplace inversion</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-explicit">Explicit scheme</a><a href="#c-cn">Crank–Nicolson</a><a href="#c-mc">Variance reduction</a><a href="#c-dg">Delta–gamma</a><a href="#c-gs">Gaver–Stehfest</a><a href="#c-folyamat">In practice</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The basics (Greeks, simple Monte Carlo and explicit finite differences) are presented in the chapter <a href="#/bnp/gorogok">Greeks, MC pricing, numerical BS</a> of Introduction to Numerical Finance; the derivation of the Black–Scholes equation is in <a href="#/pfm/girszanov">Chapter 7</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Grid</b><i>mesh</i><p>Instead of the continuous (time, price) domain we calculate at finitely many points: $x_i = x_{\min} + i\Delta x$, $\tau_n = n\Delta\tau$. The value $v_i^n$ is the approximation of the price at the i-th price point, on the n-th time layer.</p></div>
  <div><b>Finite difference</b><i>in place of the derivative</i><p>A difference quotient instead of the derivative: $v_x \approx \frac{v_{i+1} - v_{i-1}}{2\Delta x}$, $v_{xx} \approx \frac{v_{i+1} - 2v_i + v_{i-1}}{\Delta x^2}$. The Taylor series shows that the error is $O(\Delta x^2)$.</p></div>
  <div><b>Consistency, stability, convergence</b><i>Lax theorem</i><p>A scheme is consistent if the local error tends to 0, and stable if the rounding and approximation errors do not grow exponentially over the steps. By the Lax equivalence theorem, for a linear problem a consistent scheme converges exactly when it is stable.</p></div>
  <div><b>Explicit and implicit scheme</b><i>formula or system of equations</i><p>Explicit: we calculate the new layer directly from the old one. Implicit: the values of the new layer also depend on each other, so a system of equations has to be solved, and in return the scheme is more stable.</p></div>
  <div><b>Tridiagonal matrix</b><i>three diagonals</i><p>There are non-zero elements only in the main diagonal and the two diagonals next to it. Such a system can be solved with the Thomas algorithm in $O(M)$ steps (the general Gaussian elimination of $O(M^3)$ is not needed).</p></div>
  <div><b>Monte Carlo estimate</b><i>average of simulated samples</i><p>Estimating an expected value with the average of independent simulated samples. It converges because of the law of large numbers, and because of the CLT its error is approximately normal, with standard deviation $\sigma/\sqrt{n}$.</p></div>
  <div><b>Standard error</b><i>SE</i><p>The standard deviation of the estimate: $s/\sqrt{n}$, where s is the standard deviation of the sample. The 95% confidence interval is $\hat{C} \pm 1.96\,\mathrm{SE}$. To halve the error four times as many samples are needed.</p></div>
  <div><b>Variance reduction</b><i>same expected value, smaller error</i><p>A transformation that does not change the expected value of the estimate but reduces its variance. A k-fold reduction of the variance means k times fewer samples for the same accuracy.</p></div>
  <div><b>Greeks: delta, gamma, theta</b><i>Δ, Γ, Θ</i><p>The first and second derivatives of the price with respect to the price of the underlying, and its derivative with respect to time. The delta–gamma approximation estimates the change in value of the portfolio from these.</p></div>
  <div><b>VaR</b><i>Value at Risk</i><p>The level of loss that we exceed only with probability α over a given horizon (for example 99% one-day VaR, where α = 1%). The α quantile of the change in value of the portfolio (with the sign reversed).</p></div>
  <div><b>Laplace transform</b><i>from time to λ</i><p>$\hat{f}(\lambda) = \int_0^\infty e^{-\lambda t}f(t)\,dt$. It turns differentiation into multiplication ($\widehat{f'} = \lambda\hat{f} - f(0)$), so it makes an algebraic or ordinary differential equation out of a differential equation in time.</p></div>
  <div><b>Numerical inversion</b><i>back from the transform</i><p>If $\hat{f}$ is known but f is not, we calculate the value of f from the values of $\hat{f}$ at a few points. This is an ill-conditioned problem: small errors are magnified.</p></div>
</div>

<h3>A little history</h3>
<p>In 1928 Richard Courant, Kurt Friedrichs and Hans Lewy showed that an explicit difference scheme converges only if the time step is small enough compared with the space step (CFL condition). In 1947 John Crank and Phyllis Nicolson gave, for the heat equation, the scheme named after them, which is second-order in time and unconditionally stable; John von Neumann's stability analysis is from the same period. Finite differences were brought into option pricing by Michael Brennan and Eduardo Schwartz in 1977–78, for American options, and the Monte Carlo method by Phelim Boyle in 1977. In 1984 Rolf Rannacher proposed starting the Crank–Nicolson scheme with a few implicit steps against the oscillations caused by a non-smooth initial condition. The numerical inversion of the Laplace transform from values taken at real points was solved by Donald Gaver in 1966; in 1970 Harald Stehfest made it usable in practice with an accelerating weighting, originally for hydrological problems. In finance the Asian option formula of Hélyette Geman and Marc Yor of 1993 made Laplace methods popular. The delta–gamma approximation became a standard tool of VaR calculation after RiskMetrics (J. P. Morgan, 1994).</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Stability first, accuracy second</strong><p>An unstable scheme gives meaningless numbers, however fine the grid is. The explicit scheme is stable only if $\Delta\tau \lesssim \Delta x^2/\sigma^2$; the implicit one and Crank–Nicolson always are.</p></div>
  <div class="tile t2"><strong>The error of Monte Carlo is $1/\sqrt{n}$</strong><p>This exponent cannot be improved, only the constant: variance reduction decreases $\sigma$. A good control variate is worth ten to a hundred times as many samples.</p></div>
  <div class="tile t3"><strong>Smoothness matters</strong><p>Every method likes smooth functions. The kink of the payoff at the strike causes oscillation in Crank–Nicolson and spoils the delta–gamma approximation, and Gaver–Stehfest too works well on smooth, non-oscillating functions.</p></div>
</div>

<details class="derive"><summary>Derivation: the explicit scheme as a trinomial tree, and the stability condition</summary>
<p><b>1. The equation in the log price.</b> Let $x = \log S$, and let $\tau = T - t$ be the remaining time. The Black–Scholes equation then has constant coefficients:</p>
$$v_\tau = \tfrac{1}{2}\sigma^2v_{xx} + \nu v_x - rv, \qquad \nu = r - \tfrac{1}{2}\sigma^2, \qquad v(0, x) = f(e^x)$$
<p><b>2. Explicit step.</b> Forward difference in τ, central differences in x:</p>
$$v_i^{n+1} = p_u v_{i+1}^n + p_m v_i^n + p_d v_{i-1}^n, \quad p_{u,d} = \Delta\tau\Big(\frac{\sigma^2}{2\Delta x^2} \pm \frac{\nu}{2\Delta x}\Big), \quad p_m = 1 - \frac{\sigma^2\Delta\tau}{\Delta x^2} - r\Delta\tau$$
<p><b>3. The tree interpretation.</b> $p_u + p_m + p_d = 1 - r\Delta\tau \approx e^{-r\Delta\tau}$: this is the discounted expected value of a trinomial tree, where $p_u, p_m, p_d$ (normalised) are the risk-neutral transition probabilities. The first two moments match: the expected move is $\nu\Delta\tau$, the variance is $\sigma^2\Delta\tau$.</p>
<p><b>4. Stability.</b> If all three coefficients are non-negative, the new value is a convex combination of the old ones (multiplied by a factor $\le 1$), so the errors do not grow: $\max_i|e_i^{n+1}| \le \max_i|e_i^n|$. The condition $p_m \ge 0$:</p>
$$\lambda = \frac{\sigma^2\Delta\tau}{\Delta x^2} \le \frac{1}{1 + r\Delta x^2/\sigma^2} \approx 1, \qquad p_d \ge 0 \iff \Delta x \le \frac{\sigma^2}{|\nu|}$$
<p>If $p_m \lt 0$, one of the “probabilities” is negative, and by the von Neumann analysis the error component of the highest frequency grows by a factor of $|1 - 2\lambda| \gt 1$ in every step once λ > 1: the solution blows up. This is the CFL condition: halving the space step requires four times as many time steps.</p>
</details>

<h3>The assumptions of the methods, and why they are needed</h3>
<div class="assume">
<p><b>1. In finite differences we cut off the domain and prescribe a condition on the boundary.</b> The real problem lives on the whole price axis $(0, \infty)$; we calculate on an interval $[S_{\min}, S_{\max}]$ and give the asymptotic value of the put at its edge. If the domain is too narrow, the boundary error leaks in; this is why we take it ±5 standard deviations from the strike.</p>
<p><b>2. The solution is smooth enough.</b> The error orders $O(\Delta x^2)$ and $O(\Delta\tau^2)$ come from the Taylor series, which assumes a smooth solution. The kink of the payoff at the strike violates this near expiry; this is why the Rannacher start is needed, and why it is worth placing the strike on a grid point.</p>
<p><b>3. The Monte Carlo samples are independent and identically distributed, and the payoff has a finite variance.</b> The CLT and the standard error $s/\sqrt{n}$ then hold. The two members of an antithetic pair are not independent of each other, so the standard deviation has to be estimated from the pair averages.</p>
<p><b>4. The expected value of the control variate is known exactly, and it is strongly correlated with the payoff.</b> The variance is reduced by a factor of $1/(1 - \rho^2)$; if the expected value of the control had to be estimated too, the advantage would be lost.</p>
<p><b>5. In importance sampling the two measures are equivalent, and the variance of the weight is finite.</b> The weight is the Girsanov density; with too large a shift the variance of the weights explodes, and the estimate gets worse.</p>
<p><b>6. In the delta–gamma approximation the change in the price of the underlying is small and normal.</b> We neglect the third-order term of the Taylor series; with a large move, near expiry or for exotic products this causes a large error. Normality is needed for the formulas of the moments behind the Cornish–Fisher correction.</p>
<p><b>7. For the Gaver–Stehfest inversion f is smooth and does not oscillate, and $\hat{f}$ can be calculated accurately at real points.</b> The method uses large weights with alternating signs: even the small errors of $\hat{f}$ are magnified, so with double precision N ≈ 12–16 is the optimum.</p>
</div>
</section>

<section class="sec" id="c-explicit">
<h2><span class="num">1</span>The explicit finite difference method</h2>
<p>We solve the Black–Scholes equation going forward in the remaining time: on the layer $\tau = 0$ the payoff is known, and in every step we calculate the next layer from the previous one. We work in the log price, because there the coefficients are constant, and around the strike the grid is uniformly dense in the relative change in price.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The step</span>$$v_i^{n+1} = p_u v_{i+1}^n + p_m v_i^n + p_d v_{i-1}^n$$<p>The discounted expected value of a trinomial tree. $O(M)$ operations per layer.</p></div>
  <div class="fcard"><span class="flabel">Stability</span>$$\lambda = \frac{\sigma^2\Delta\tau}{\Delta x^2} \lesssim 1$$<p>If we double the resolution in space, the number of time steps has to be multiplied by four: the total work grows as $O(M^3)$.</p></div>
  <div class="fcard"><span class="flabel">Boundary conditions (put)</span>$$v(\tau, x_{\min}) = Ke^{-r\tau} - e^{x_{\min}}, \quad v(\tau, x_{\max}) = 0$$<p>Deep in the money the put is a forward sale; deep out of the money it is 0. For the American put the left boundary is $K - S$.</p></div>
  <div class="fcard"><span class="flabel">American option</span>$$v_i^{n+1} = \max\big(\text{continuation value},\ f(S_i)\big)$$<p>After every layer we compare the value with the exercise value: this is the discrete version of the Snell envelope (Chapter 3). For the explicit scheme it is exactly the Bellman equation.</p></div>
</div>
<div class="viz" id="viz-fd"></div>
</section>

<section class="sec" id="c-cn">
<h2><span class="num">2</span>The Crank–Nicolson method</h2>
<p>The θ scheme weights the space operators of the new and the old layer: $\frac{v^{n+1} - v^n}{\Delta\tau} = \theta\mathcal{L}_hv^{n+1} + (1 - \theta)\mathcal{L}_hv^n$. Here $\theta = 0$ is the explicit, $\theta = 1$ the fully implicit, and $\theta = \tfrac{1}{2}$ the Crank–Nicolson scheme. Since it is central with respect to the midpoint $\tau_{n+1/2}$, it is second-order in time too: its error is $O(\Delta x^2 + \Delta\tau^2)$, as opposed to the $O(\Delta x^2 + \Delta\tau)$ of the explicit and the implicit scheme.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">The system of equations on every layer</span>$$-\theta\Delta\tau\,\ell\,v_{i-1}^{n+1} + (1 - \theta\Delta\tau\,m)\,v_i^{n+1} - \theta\Delta\tau\,u\,v_{i+1}^{n+1} = v_i^n + (1 - \theta)\Delta\tau\big(\ell v_{i-1}^n + m v_i^n + u v_{i+1}^n\big)$$<p>Where $\ell = \frac{\sigma^2}{2\Delta x^2} - \frac{\nu}{2\Delta x}$, $m = -\frac{\sigma^2}{\Delta x^2} - r$, $u = \frac{\sigma^2}{2\Delta x^2} + \frac{\nu}{2\Delta x}$. The matrix is tridiagonal and diagonally dominant, so the Thomas algorithm solves the system stably and in $O(M)$ steps.</p></div>
</div>
<details class="derive"><summary>Derivation: the Thomas algorithm and the unconditional stability of Crank–Nicolson</summary>
<p><b>1. Thomas algorithm.</b> We eliminate the system $A v_{i-1} + B v_i + C v_{i+1} = d_i$ forward: $c'_1 = C/B$, $d'_1 = d_1/B$, then $c'_i = \frac{C}{B - Ac'_{i-1}}$, $d'_i = \frac{d_i - Ad'_{i-1}}{B - Ac'_{i-1}}$. By back substitution $v_{M-1} = d'_{M-1}$, $v_i = d'_i - c'_iv_{i+1}$. With diagonal dominance ($|B| \ge |A| + |C|$) the denominator is never 0, and the errors do not grow.</p>
<p><b>2. Von Neumann analysis.</b> Let us put a wave $e^{\mathrm{i}k x_j}$ into the scheme (neglecting the drift and r). The eigenvalue of the second difference is $-\frac{4}{\Delta x^2}\sin^2\frac{k\Delta x}{2}$, so with $\lambda = \sigma^2\Delta\tau/\Delta x^2$ and $s = \sin^2(k\Delta x/2)$ the amplification factor of a step is</p>
$$g(k) = \frac{1 - 2(1 - \theta)\lambda s}{1 + 2\theta\lambda s}$$
<p><b>3. Conclusion.</b> For $\theta = 0$ $|g| \le 1$ holds only if $\lambda \le 1$ ($g = 1 - 2\lambda s$, and s is at most 1); apart from r this is exactly the condition $p_m \ge 0$ above. For $\theta \ge 1/2$ $|g| \le 1$ for every λ: unconditionally stable. For Crank–Nicolson, however, with a large λ $g \to -1$ at the highest frequencies: these errors are not damped, they only change sign in every step. This causes the oscillation at the kink of the payoff; starting with implicit steps (Rannacher) quickly extinguishes them ($g \to 0$ for $\theta = 1$).</p>
</details>
<div class="viz" id="viz-cn"></div>
</section>

<section class="sec" id="c-mc">
<h2><span class="num">3</span>Monte Carlo and variance reduction</h2>
<p>The risk-neutral price is an expected value: $C = \mathbb{E}^Q[e^{-rT}f(S)]$. The Monte Carlo estimate is $\hat{C}_n = \frac{1}{n}\sum_k Y_k$, where $Y_k$ is the discounted payoff of the k-th simulated path. The estimate is unbiased, its error is $s/\sqrt{n}$. This does not depend on the dimension: so for path-dependent options or options on many underlyings Monte Carlo is the natural method, where the work needed by grid methods would grow exponentially.</p>
<div class="deal" data-deal="asian"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Antithetic variates</span>$$\hat{C}^{AV} = \frac{1}{n}\sum_{k=1}^{n}\frac{f(Z_k) + f(-Z_k)}{2}, \qquad \mathbb{D}^2 = \frac{\sigma^2}{2n}(1 + \rho)$$<p>We also use the mirror image of every normal sample. If the payoff is monotone in the noise (like the call), $\rho \lt 0$, and the variance decreases. The work is doubled, so it is worth it if $\rho \lt 0$.</p></div>
  <div class="fcard"><span class="flabel">Control variate</span>$$\hat{C}^{CV} = \overline{Y} - b\,\big(\overline{X} - \mathbb{E}X\big), \qquad b^* = \frac{\mathrm{Cov}(X, Y)}{\mathbb{D}^2X}, \quad \mathbb{D}^2 = \frac{\sigma_Y^2}{n}(1 - \rho_{XY}^2)$$<p>X is a variable with a known expected value, strongly correlated with Y (for example the payoff of the Asian option with geometric average, or the discounted $S(T)$). With $\rho = 0.99$ the variance is reduced fiftyfold.</p></div>
  <div class="fcard"><span class="flabel">Importance sampling</span>$$\mathbb{E}^Q[Y] = \mathbb{E}^{\tilde{Q}}\Big[Y\,\frac{dQ}{d\tilde{Q}}\Big], \qquad \frac{dQ}{d\tilde{Q}} = e^{-\theta w(T) + \frac{1}{2}\theta^2T}$$<p>By shifting the noise (Girsanov) we get many samples from the rare but important region too (the payoff of a deep out-of-the-money option), and we weight back with the density. A good shift takes the sample to the “centre of gravity” of the payoff.</p></div>
</div>
<p>Further methods: stratified sampling (we sample proportionally from the quantile ranges of the normal distribution), moment matching (we transform the sample so that its mean and standard deviation are exact), and quasi-Monte Carlo (low-discrepancy sequences, for example Sobol, with which the error can be close to $1/n$).</p>
<div class="viz" id="viz-vr"></div>
</section>

<section class="sec" id="c-dg">
<h2><span class="num">4</span>Delta–gamma approximation and VaR</h2>
<p>When measuring the risk of an option portfolio we would have to reprice the portfolio in many thousands of price scenarios (full revaluation). It is faster to estimate the change in value from the Greeks with a Taylor series:</p>
$$\Delta V \approx \Theta\,\Delta t + \Delta\cdot\Delta S + \tfrac{1}{2}\Gamma\,(\Delta S)^2$$
<p>The approximation containing only the delta term (delta-normal) is linear in the normal $\Delta S$, so it is normal; the gamma term distorts this: for a bought option ($\Gamma \gt 0$) it skews the distribution to the right, for a sold option ($\Gamma \lt 0$) it thickens the tail on the side of the losses. This is why the delta-normal VaR underestimates the risk of sold options.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Momentumok ($\Delta S \sim \mathcal{N}(0, s^2)$)</span>$$\mathbb{E}\Delta V = \Theta\Delta t + \tfrac{1}{2}\Gamma s^2, \qquad \mathbb{D}^2\Delta V = \Delta^2 s^2 + \tfrac{1}{2}\Gamma^2 s^4$$<p>Where $s = S\sigma\sqrt{\Delta t}$. The third central moment is $3\Delta^2\Gamma s^4 + \Gamma^3 s^6$.</p></div>
  <div class="fcard"><span class="flabel">Cornish–Fisher quantile</span>$$z_{CF} = z_\alpha + \frac{z_\alpha^2 - 1}{6}\,\gamma_1, \qquad \mathrm{VaR}_\alpha = -\big(\mathbb{E}\Delta V + z_{CF}\,\mathbb{D}\Delta V\big)$$<p>The correction of the normal quantile with the skewness $\gamma_1$. It is accurate for a small skewness and inaccurate for a large gamma: then simulation is needed (delta–gamma Monte Carlo).</p></div>
  <div class="fcard"><span class="flabel">When does it break down?</span>$$\big|\Delta S\big| \gg \text{the scale on which gamma changes}$$<p>Near expiry, for an at-the-money option, gamma changes suddenly, and the third-order term (speed) cannot be neglected. The same is true for digital and barrier options.</p></div>
</div>
<div class="viz" id="viz-dg"></div>
</section>

<section class="sec" id="c-gs">
<h2><span class="num">5</span>The Gaver–Stehfest algorithm</h2>
<p>For many financial problems the Laplace transform with respect to the expiry (or time) is simpler than the solution itself: the Asian option (Geman–Yor), barrier and lookback options, or the European call shown below. The original function would be given from the transform by the Bromwich integral (a complex integral), but the Gaver–Stehfest method uses only values taken at real points.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Post–Widder and Gaver</span>$$f(t) = \lim_{n\to\infty}\frac{(-1)^n}{n!}\Big(\frac{n}{t}\Big)^{n+1}\hat{f}^{(n)}\Big(\frac{n}{t}\Big)$$<p>Gaver approximated this with finite differences: the sequence $f_n(t)$ formed from the values $\hat{f}(k\ln 2/t)$ tends to f(t), but slowly, with an error of $O(1/n)$.</p></div>
  <div class="fcard"><span class="flabel">Stehfest's acceleration</span>$$f(t) \approx \frac{\ln 2}{t}\sum_{k=1}^{N}V_k\,\hat{f}\Big(\frac{k\ln 2}{t}\Big)$$<p>The weights $V_k$ come from the Salzer extrapolation of the Gaver sequence; they depend only on N (N is even), $\sum_k V_k = 0$, and they are large, with alternating signs.</p></div>
  <div class="fcard"><span class="flabel">The weights</span>$$V_k = (-1)^{k + \frac{N}{2}}\sum_{j=\lfloor\frac{k+1}{2}\rfloor}^{\min(k, \frac{N}{2})}\frac{j^{N/2}(2j)!}{(\frac{N}{2} - j)!\,j!\,(j-1)!\,(k-j)!\,(2j-k)!}$$<p>For N = 14 the largest $|V_k|$ is of the order of $10^{8}$; using N weights needs a calculation with about $1.1N$ digits of precision, so with double precision (16 digits) N ≈ 14–16 is the optimum.</p></div>
</div>
<details class="derive"><summary>Derivation: the Laplace transform of the Black–Scholes call with respect to the expiry</summary>
<p><b>1. The transformed equation.</b> In terms of the remaining time the price of the call satisfies $v_\tau = \tfrac{1}{2}\sigma^2s^2v_{ss} + rsv_s - rv$, $v(0, s) = (s - K)^+$. Let $\hat{v}(\lambda, s) = \int_0^\infty e^{-\lambda\tau}v(\tau, s)\,d\tau$. With the rule $\widehat{v_\tau} = \lambda\hat{v} - v(0, s)$ we get an ordinary differential equation in s:</p>
$$\tfrac{1}{2}\sigma^2s^2\hat{v}'' + rs\hat{v}' - (r + \lambda)\hat{v} = -(s - K)^+$$
<p><b>2. Homogeneous solutions.</b> Looking for them in the form $s^\gamma$, $\tfrac{1}{2}\sigma^2\gamma(\gamma - 1) + r\gamma - (r + \lambda) = 0$, with two roots: $\gamma_+ \gt 1$ and $\gamma_- \lt 0$.</p>
<p><b>3. Particular solution.</b> For $s \gt K$ $\hat{v}_p = \frac{s}{\lambda} - \frac{K}{r + \lambda}$ (substituting: $rs/\lambda - (r + \lambda)(s/\lambda - K/(r + \lambda)) = -(s - K)$), for $s \lt K$ it is 0.</p>
<p><b>4. Matching.</b> The solution bounded at 0 and growing linearly at infinity is $\hat{v} = A s^{\gamma_+}$ ($s \lt K$) and $\hat{v} = \frac{s}{\lambda} - \frac{K}{r + \lambda} + B s^{\gamma_-}$ ($s \gt K$). A and B come from the continuity at K and from the continuity of the derivative (two linear equations). So $\hat{v}$ has a closed form, and the Gaver–Stehfest inversion gives back the BS price; we check this in the chart below.</p>
</details>
<div class="viz" id="viz-gs"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">6</span>How does a pricing team choose a method?</h2>
<ol class="steps">
  <li><span class="who">Quantitative analyst</span><b>The product and the model.</b> The analyst looks at how many risk factors there are (one share, a basket, an interest rate), whether the payoff is path-dependent and whether early exercise is possible, and calibrates the model to market prices (implied volatility).</li>
  <li><span class="who">Quantitative analyst</span><b>Choice of method.</b> One or two factors and early exercise: finite differences (Crank–Nicolson, with a Rannacher start and the strike on a grid point). Path-dependent or many factors: Monte Carlo with variance reduction (in the American case with Longstaff–Schwartz regression). If the transform has a closed form: Laplace or Fourier inversion.</li>
  <li><span class="who">Model validation</span><b>Convergence test.</b> The team doubles the grid or the number of samples several times and checks that the price stabilises at the expected rate; it compares the price with an independent method or with a limiting case that has a closed formula.</li>
  <li><span class="who">Trading system</span><b>Greeks.</b> Delta and gamma are calculated from the grid with differences, and from Monte Carlo with the same random numbers (common random numbers) or with pathwise derivatives, so that the noise of the estimate does not drown the difference.</li>
  <li><span class="who">Risk management</span><b>VaR.</b> For the daily risk report a delta–gamma approximation from the Greeks is used, and for large, non-linear positions (and stress scenarios) full revaluation.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ A finer grid is always more accurate.</b><p class="ok">✓ For the explicit scheme only if we also reduce the time step proportionally ($\Delta\tau \propto \Delta x^2$); otherwise the scheme becomes unstable and blows up.</p></div>
  <div class="bad"><b>✗ Crank–Nicolson is unconditionally stable, so it always gives a good result.</b><p class="ok">✓ It is stable, but with a large $\Delta\tau/\Delta x^2$ it oscillates for a non-smooth payoff (mainly delta and gamma); a Rannacher start is needed.</p></div>
  <div class="bad"><b>✗ The implicit scheme is more accurate than Crank–Nicolson because it is “more” stable.</b><p class="ok">✓ The implicit one is only first-order in time; Crank–Nicolson is second-order. The advantage of the implicit one is damping, not accuracy.</p></div>
  <div class="bad"><b>✗ The Monte Carlo error decreases as 1/n.</b><p class="ok">✓ As $1/\sqrt{n}$. An estimate ten times as accurate needs a hundred times as many samples, which is why variance reduction is worth so much.</p></div>
  <div class="bad"><b>✗ With antithetic variates we treat the 2n payoffs as an independent sample.</b><p class="ok">✓ The pairs are correlated; the standard error has to be calculated from the pair averages (n of them).</p></div>
  <div class="bad"><b>✗ In importance sampling, the larger the shift, the better.</b><p class="ok">✓ With too large a shift the variance of the weights explodes, and the estimate becomes worse than plain Monte Carlo.</p></div>
  <div class="bad"><b>✗ The delta-normal VaR is suitable for sold options too.</b><p class="ok">✓ With a negative gamma it underestimates the loss; at least delta–gamma or full revaluation has to be used.</p></div>
  <div class="bad"><b>✗ Gaver–Stehfest becomes more accurate if we increase N.</b><p class="ok">✓ Up to a point. Because of the large weights with alternating signs the rounding error grows exponentially with N; with double precision it gets worse after N ≈ 14–16. For an oscillating function (for example sin t) it is bad from the start.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>Write down the explicit scheme for the BS equation in the log price! What is the stability condition, and what does it have to do with the trinomial tree?</summary>
<div class="ans">$v_i^{n+1} = p_uv_{i+1}^n + p_mv_i^n + p_dv_{i-1}^n$, $p_{u,d} = \Delta\tau(\sigma^2/(2\Delta x^2) \pm \nu/(2\Delta x))$, $p_m = 1 - \sigma^2\Delta\tau/\Delta x^2 - r\Delta\tau$. It is stable if all three are non-negative: $\sigma^2\Delta\tau/\Delta x^2 \lesssim 1$ and $\Delta x \le \sigma^2/|\nu|$. It is then the discounted expected value of a trinomial tree.</div></details>
<details><summary>Why is the Crank–Nicolson scheme unconditionally stable, and why can it still oscillate?</summary>
<div class="ans">The amplification factor is $g = (1 - \lambda s)/(1 + \lambda s)$, which is in $[-1, 1]$ for every $\lambda \gt 0$. With a large λ, at high frequencies $g \approx -1$: they are not damped, they only change sign; the kink of the payoff contains such frequencies, so delta/gamma oscillates. A few implicit starting steps (Rannacher) extinguish them.</div></details>
<details><summary>Describe the Thomas algorithm! How many operations does it need?</summary>
<div class="ans">Forward elimination: $c'_i = C/(B - Ac'_{i-1})$, $d'_i = (d_i - Ad'_{i-1})/(B - Ac'_{i-1})$; back substitution: $v_i = d'_i - c'_iv_{i+1}$. $O(M)$ operations per layer; stable with diagonal dominance.</div></details>
<details><summary>How do we treat the American put with finite differences?</summary>
<div class="ans">After every time layer $v_i = \max(v_i, K - S_i)$ (for the explicit scheme this is exactly dynamic programming). For an implicit/CN scheme this is an approximation; we get the exact discrete solution with projected SOR or by solving a linear complementarity problem. The left boundary is $K - S_{\min}$.</div></details>
<details><summary>What is the variance of the antithetic estimate, and when is it worth it?</summary>
<div class="ans">$\mathbb{D}^2 = \frac{\sigma^2}{2n}(1 + \rho)$, where ρ is the correlation of $f(Z)$ and $f(-Z)$ (n pairs, 2n payoffs). With the same work (2n plain samples) the variance is $\sigma^2/(2n)$, so it is worth it if $\rho \lt 0$; this holds for a monotone payoff.</div></details>
<details><summary>Derive the optimal control variate coefficient and the reduction of the variance!</summary>
<div class="ans">$\mathbb{D}^2(Y - b(X - \mathbb{E}X)) = \sigma_Y^2 - 2b\,\mathrm{Cov}(X, Y) + b^2\sigma_X^2$; minimising with respect to b, $b^* = \mathrm{Cov}/\sigma_X^2$, and the minimum is $\sigma_Y^2(1 - \rho^2)$.</div></details>
<details><summary>How does importance sampling work for a deep out-of-the-money call?</summary>
<div class="ans">We shift the Wiener process by θ so that $S(T)$ is around the strike ($\theta = (\log(K/S_0) - (r - \sigma^2/2)T)/(\sigma T)$), and we weight every payoff with the density $e^{-\theta w(T) + \theta^2T/2}$ (w(T) from the shifted sample). The estimate remains unbiased, and the variance can decrease by orders of magnitude.</div></details>
<details><summary>Write down the delta–gamma approximation, and show why the delta-normal VaR underestimates the risk of a sold option!</summary>
<div class="ans">$\Delta V \approx \Theta\Delta t + \Delta\cdot\Delta S + \frac{1}{2}\Gamma\Delta S^2$. For a sold option $\Gamma \lt 0$: the term $\frac{1}{2}\Gamma\Delta S^2$ is a loss for a large move in either direction, so the tail on the loss side is thicker than that of the linear (normal) approximation.</div></details>
<details><summary>Write down the Gaver–Stehfest formula! Why is it not worth choosing N too large?</summary>
<div class="ans">$f(t) \approx \frac{\ln 2}{t}\sum_{k=1}^NV_k\hat{f}(k\ln 2/t)$. The weights $V_k$ are large and have alternating signs ($\sum V_k = 0$), so rounding errors are magnified; with double precision the error grows again above N ≈ 14–16.</div></details>
<details><summary>What ordinary differential equation is solved by the Laplace transform of the price of the call with respect to the expiry?</summary>
<div class="ans">$\frac{1}{2}\sigma^2s^2\hat{v}'' + rs\hat{v}' - (r + \lambda)\hat{v} = -(s - K)^+$; its solution is $As^{\gamma_+}$ ($s \lt K$) and $s/\lambda - K/(r + \lambda) + Bs^{\gamma_-}$ ($s \gt K$), with A and B from the $C^1$ matching at K.</div></details>
</div>
</section>
`;

  // ---------- 1. Véges differencia: explicit / implicit / CN ----------
  function vizFD(root) {
    const f = frame(root, 'Solving the BS equation on a grid: explicit, implicit and Crank–Nicolson scheme', 'Put option, K = 100, T = 1, r = 5%. On the left the numerical price (pink points) next to the exact European BS price, or in the American case a very fine Crank–Nicolson reference (blue), and the payoff (grey). On the right the error (numerical − reference) as a function of the share price. Set the explicit scheme to few time steps: above λ > 1 the solution blows up.');
    let meth = 0, amer = 0, refCache = {};
    modeButtons(f, ['Explicit', 'Implicit', 'Crank–Nicolson'], i => { meth = i; upd(); });
    modeButtons(f, ['European put', 'American put'], i => { amer = i; upd(); });
    const sM = slider(f.ctr, { label: 'Number of price points M', min: 20, max: 300, step: 10, value: 100, format: n0 }, upd);
    const sN = slider(f.ctr, { label: 'Number of time steps N', min: 5, max: 1000, step: 5, value: 100, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatility σ', min: 0.1, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const [L, R] = twin(f);
    const K = 100, T = 1, r = 0.05;
    function ref(sig, S) { if (!amer) return bs(S, K, sig, r, T).put; const k = 'a' + sig; if (!refCache[k]) refCache[k] = fdSolve({ method: 2, M: 1200, N: 1200, sig, r, K, T, amer: true, rann: true }); return interp(refCache[k], S); }
    function upd() {
      const M = sM.value, N = sN.value, sig = sS.value, R0 = fdSolve({ method: meth, M, N, sig, r, K, T, amer: !!amer, rann: false });
      const pts = [], err = [], exact = [], pay = []; let maxErr = 0;
      for (let i = 0; i <= M; i++) { const S = Math.exp(R0.x[i]); if (S < 50 || S > 160) continue; const e = ref(sig, S); pts.push([S, R0.v[i]]); err.push([S, R0.v[i] - e]); maxErr = Math.max(maxErr, Math.abs(R0.v[i] - e)); }
      for (let S = 50; S <= 160; S += 1) { exact.push([S, ref(sig, S)]); pay.push([S, Math.max(K - S, 0)]); }
      const unstable = R0.blew || maxErr > 5;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [50, 160], label: 'S', format: n0, ticks: 6 }, y: { domain: [-2, 52], label: 'Put price', format: n0 },
        legend: [{ label: amer ? 'reference (fine CN)' : 'exact BS', color: C1 }, { label: 'grid', color: C2 }, { label: 'payoff', color: MUTED }],
        series: [{ type: 'line', data: pay, color: MUTED, width: 1.2, dash: '3 4', hover: false }, { type: 'line', data: exact, color: C1, width: 2.4 }, { type: 'points', data: pts.map(p => [p[0], Math.max(-2, Math.min(52, p[1]))]), color: C2, r: M > 150 ? 2 : 3, ring: false }], tooltip: p => `S = ${n1(p[0])}: ${n3(p[1])}` });
      const em = unstable ? 5 : Math.max(1e-3, maxErr) * 1.25;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [50, 160], label: 'S', format: n0, ticks: 6 }, y: { domain: [-em, em], label: 'Error', format: em < 0.01 ? n4 : em < 0.1 ? n3 : n2 },
        legend: [{ label: 'numerical − reference', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'vline', value: K, color: C4, dash: '4 4' }, { type: 'line', data: err.map(p => [p[0], Math.max(-em, Math.min(em, p[1]))]), color: C2, width: 2 }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      const vK = interp(R0, K), eK = vK - ref(sig, K), pm = 1 + R0.dt * R0.mid, pu = R0.dt * R0.up, pd = R0.dt * R0.lo;
      f.out.innerHTML = `<span>Δx = <b>${n4(R0.dx)}</b>, Δτ = <b>${n4(R0.dt)}</b></span><span>λ = σ²Δτ/Δx² = <b>${n3(R0.lam)}</b>${meth === 0 ? (pm < 0 ? ' <b>(p_m < 0: instabil)</b>' : ' (stable)') : ''}</span><span>v(S = K) = <b>${unstable ? '—' : n4(vK)}</b>, error: <b>${unstable ? 'blew up' : n4(eK)}</b></span>`;
      const i0 = Math.round((Math.log(K) - R0.g.xmin) / R0.dx), xs = i => Math.exp(R0.g.xmin + i * R0.dx);
      const v0 = i => Math.max(K - xs(i), 0), first = pu * v0(i0 + 1) + pm * v0(i0) + pd * v0(i0 - 1);
      const steps = [
        ['The grid in the log price: \\(x = \\log S\\), a range of ±5 standard deviations around the strike; the strike is a grid point.', String.raw`\Delta x = \frac{x_{\max} - x_{\min}}{M} = \frac{${F(R0.g.xmax - R0.g.xmin, 3)}}{${M}} = ${F(R0.dx, 4)}, \qquad \Delta\tau = \frac{T}{N} = ${F(R0.dt, 5)}, \qquad \lambda = \frac{\sigma^2\Delta\tau}{\Delta x^2} = ${F(R0.lam, 3)}`],
        ['The coefficients of the space operator (\\(\\nu = r - \\sigma^2/2\\)), and the “probabilities” of the explicit step:', String.raw`p_u = ${F(pu, 4)}, \quad p_m = 1 - \lambda - r\Delta\tau = ${F(pm, 4)}, \quad p_d = ${F(pd, 4)}, \qquad p_u + p_m + p_d = ${F(pu + pm + pd, 5)} \approx e^{-r\Delta\tau}`],
      ];
      if (meth === 0) steps.push(['The first step at the strike, from the payoff: the weighted sum of the three neighbours.', String.raw`v_{K}^{1} = ${F(pu, 4)}\cdot ${F(v0(i0 + 1), 3)} + ${F(pm, 4)}\cdot ${F(v0(i0), 3)} + ${F(pd, 4)}\cdot ${F(v0(i0 - 1), 3)} = ${F(first, 4)}`],
        [pm < 0 ? 'Here \\(p_m \\lt 0\\): the scheme is not a convex combination, the error of the highest frequency grows by a factor of \\(|1 - 2\\lambda| \\gt 1\\) in every step, and the solution blows up. Increase N or decrease M!' : 'Here every coefficient is non-negative: the scheme is a trinomial tree, and the errors do not grow. If you double M, N has to be multiplied by four so that λ does not grow.', null]);
      else steps.push(['In an implicit scheme we solve a tridiagonal system on every layer (Thomas algorithm). The diagonal element and the diagonals next to it:', String.raw`B = 1 - \theta\Delta\tau\,m = ${F(1 - (meth === 1 ? 1 : 0.5) * R0.dt * R0.mid, 4)}, \quad A = -\theta\Delta\tau\,\ell = ${F(-(meth === 1 ? 1 : 0.5) * pd, 4)}, \quad C = -\theta\Delta\tau\,u = ${F(-(meth === 1 ? 1 : 0.5) * pu, 4)}`],
        [`The matrix is diagonally dominant (\\(|B| \\ge |A| + |C|\\)), so it is stable with any λ. ${meth === 1 ? 'The implicit scheme is only first-order in time: with a large Δτ its error is therefore larger than that of Crank–Nicolson.' : 'Crank–Nicolson is second-order in time; at the kink of the payoff there can be a small oscillation with a large λ (see the next chart).'}`, null]);
      if (!unstable) steps.push(['The price at the strike, and the error:', String.raw`v(S = K) = ${F(vK, 4)}, \qquad \text{error} = ${F(eK, 4)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Konvergencia és a Crank–Nicolson oszcillációja ----------
  function vizCN(root) {
    const f = frame(root, 'Order of convergence, and the oscillation of Crank–Nicolson at the strike', 'On the left the error of the price of the European put at the point S = K, doubling the resolution in space (on a log₂ scale): explicit (with λ = 0.4, so N ∝ M²), implicit and Crank–Nicolson (N = M). On the right the delta (∂v/∂S) around the strike, with Crank–Nicolson on M = 400 price points and few time steps: pink is the delta calculated without a special start, green with the Rannacher start (instead of the first step four shorter steps with the implicit scheme), blue is the exact one.');
    let cache = {};
    const sS = slider(f.ctr, { label: 'Volatility σ', min: 0.1, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Time steps (right chart) N', min: 4, max: 80, step: 2, value: 10, format: n0 }, upd);
    const [L, R] = twin(f);
    const K = 100, T = 1, r = 0.05;
    function conv(sig) {
      const k = 's' + sig; if (cache[k]) return cache[k];
      const ex = bs(K, K, sig, r, T).put, Ms = [25, 50, 100, 200, 400, 800], out = { ex: [], im: [], cn: [] };
      for (const M of Ms) { const g = fdGrid(sig, T, K), dx = (g.xmax - g.xmin) / M, Nex = Math.ceil(sig * sig * T / (0.4 * dx * dx));
        out.ex.push([Math.log2(M), Math.log2(Math.abs(interp(fdSolve({ method: 0, M, N: Nex, sig, r, K, T }), K) - ex))]);
        out.im.push([Math.log2(M), Math.log2(Math.abs(interp(fdSolve({ method: 1, M, N: M, sig, r, K, T }), K) - ex))]);
        out.cn.push([Math.log2(M), Math.log2(Math.abs(interp(fdSolve({ method: 2, M, N: M, sig, r, K, T }), K) - ex))]); }
      return (cache[k] = out);
    }
    const slope = d => { const n = d.length, mx = d.reduce((a, p) => a + p[0], 0) / n, my = d.reduce((a, p) => a + p[1], 0) / n; return d.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / d.reduce((a, p) => a + (p[0] - mx) ** 2, 0); };
    function upd() {
      const sig = sS.value, N = sN.value, cv = conv(sig);
      const ys = [...cv.ex, ...cv.im, ...cv.cn].map(p => p[1]);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [Math.log2(25) - 0.2, Math.log2(800) + 0.2], label: 'log₂ M', format: n1, ticks: 5 }, y: { domain: [Math.floor(Math.min(...ys)) - 0.5, Math.ceil(Math.max(...ys)) + 0.5], label: 'log₂ |error|', format: n1 },
        legend: [{ label: 'explicit', color: C4 }, { label: 'implicit (N = M)', color: C3 }, { label: 'Crank–Nicolson (N = M)', color: C2 }],
        series: [{ type: 'line', data: cv.ex, color: C4, width: 2.2 }, { type: 'points', data: cv.ex, color: C4, r: 3.5 }, { type: 'line', data: cv.im, color: C3, width: 2.2 }, { type: 'points', data: cv.im, color: C3, r: 3.5 }, { type: 'line', data: cv.cn, color: C2, width: 2.2 }, { type: 'points', data: cv.cn, color: C2, r: 3.5 }], tooltip: p => `log₂M = ${n2(p[0])}: 2^${n2(p[1])}` });
      const M = 400, A = fdSolve({ method: 2, M, N, sig, r, K, T, rann: false }), B = fdSolve({ method: 2, M, N, sig, r, K, T, rann: true });
      const dl = (Rr) => { const d = []; for (let i = 1; i < M; i++) { const S = Math.exp(Rr.x[i]); if (S < 75 || S > 130) continue; d.push([S, (Rr.v[i + 1] - Rr.v[i - 1]) / (Math.exp(Rr.x[i + 1]) - Math.exp(Rr.x[i - 1]))]); } return d; };
      const dA = dl(A), dB = dl(B), dE = []; for (let S = 75; S <= 130; S += 0.5) dE.push([S, bs(S, K, sig, r, T).Dp]);
      const ys2 = [...dA, ...dB, ...dE].map(p => p[1]), lo = Math.min(...ys2), hi = Math.max(...ys2), pad = (hi - lo) * 0.1;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [75, 130], label: 'S', format: n0, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'Delta', format: n2 },
        legend: [{ label: 'exact', color: C1 }, { label: 'CN', color: C2 }, { label: 'CN + Rannacher', color: C3 }],
        series: [{ type: 'line', data: dE, color: C1, width: 2.4 }, { type: 'line', data: dA, color: C2, width: 1.8 }, { type: 'line', data: dB, color: C3, width: 2, dash: '6 4' }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      const sE = slope(cv.ex), sI = slope(cv.im), sC = slope(cv.cn), maxOsc = Math.max(...dA.map((p, i) => Math.abs(p[1] - bs(p[0], K, sig, r, T).Dp))), maxR = Math.max(...dB.map(p => Math.abs(p[1] - bs(p[0], K, sig, r, T).Dp)));
      f.out.innerHTML = `<span>slope: explicit <b>${n2(sE)}</b>, implicit <b>${n2(sI)}</b>, CN <b>${n2(sC)}</b></span><span>max. error of delta: CN <b>${n4(maxOsc)}</b>, Rannacher <b>${n4(maxR)}</b></span><span>λ (right chart) = <b>${n0(A.lam)}</b></span>`;
      explain(f.calc, null, [
        ['The error as a function of the space step is \\(C\\,\\Delta x^p\\); on a log scale it is a line with slope −p. The estimated orders (when M is doubled, the error is multiplied by \\(2^{-p}\\)):', String.raw`p_{\text{explicit}} \approx ${F(-sE, 2)}, \qquad p_{\text{implied}} \approx ${F(-sI, 2)}, \qquad p_{\text{CN}} \approx ${F(-sC, 2)}`],
        ['For the explicit scheme \\(\\Delta\\tau \\propto \\Delta x^2\\), so the total error is \\(O(\\Delta x^2)\\), but on the finest grid this needs ' + n0(Math.ceil(sig * sig * T / (0.4 * ((fdGrid(sig, T, K).xmax - fdGrid(sig, T, K).xmin) / 800) ** 2))) + ' time steps. For the implicit scheme with \\(N = M\\) the \\(O(\\Delta\\tau)\\) error in time dominates, so the order is ≈ 1. Crank–Nicolson is second-order with \\(N = M\\) too.', null],
        [`In the right chart \\(\\lambda = \\sigma^2\\Delta\\tau/\\Delta x^2 = ${n0(A.lam)}\\) is very large. The amplification factor of Crank–Nicolson at the highest frequencies is ≈ −1, the kink of the payoff contains such components, and these are not damped: the delta around the strike is sawtooth-like (max. error ${n4(maxOsc)}).`, String.raw`g = \frac{1 - \lambda s}{1 + \lambda s} \to -1 \quad (\lambda s \to \infty)`],
        [`Rannacher start: four shorter implicit steps instead of the first Crank–Nicolson step. The amplification factor of the implicit scheme at high frequencies is ≈ 0, so the noise disappears, after which CN works on smooth data (max. error ${n4(maxR)}), and second-order accuracy is kept.`, String.raw`g_{\text{implied}} = \frac{1}{1 + 2\lambda s} \to 0`],
      ]);
    }
    upd();
  }

  // ---------- 3. Szóráscsökkentés ----------
  function vizVR(root) {
    const f = frame(root, 'Variance reduction: the same estimate with a much smaller error', 'On the left the plain Monte Carlo estimate (blue) and the chosen method (pink) as a function of the number of samples, with a band of ±1.96 standard errors, and the reference value (yellow). On the right the standard error of the four methods with the same number of simulated paths. S₀ = 100, σ = 20%, r = 5%, T = 1; the Asian option uses a 12-month average.');
    let prod = 0, meth = 2, refC = {};
    modeButtons(f, ['European call', 'Asian (arithmetic average) call'], i => { prod = i; upd(); });
    modeButtons(f, ['Antithetic', 'Control variate', 'Importance sampling'], i => { meth = i + 1; upd(); }, 1);
    const sK = slider(f.ctr, { label: 'Strike K', min: 80, max: 180, step: 5, value: 100, format: n0 }, upd);
    const sN = slider(f.ctr, { label: 'Number of paths n', min: 1000, max: 20000, step: 1000, value: 5000, format: n0 }, upd);
    const [L, R] = twin(f);
    const S0 = 100, sig = 0.2, r = 0.05, T = 1, m = 12, h = T / m, NMAX = 20000;
    const Z = []; { const g = rng(2468); for (let p = 0; p < NMAX; p++) { const a = new Float64Array(m); for (let i = 0; i < m; i++) a[i] = normal(g); Z.push(a); } }
    function geoAsian(K) { let tb = 0; for (let i = 1; i <= m; i++) tb += i * h; tb /= m; let vv = 0; for (let i = 1; i <= m; i++) for (let j = 1; j <= m; j++) vv += Math.min(i, j) * h; vv *= sig * sig / (m * m);
      const mu = Math.log(S0) + (r - sig * sig / 2) * tb, d1 = (mu - Math.log(K) + vv) / Math.sqrt(vv), d2 = d1 - Math.sqrt(vv); return Math.exp(-r * T) * (Math.exp(mu + vv / 2) * normCdf(d1) - K * normCdf(d2)); }
    // egy út kifizetése (diszkontálva) adott zajjal és eltolással; visszaad: [Y, X(kontroll), súly]
    function path(z, K, sgn, th) {
      const disc = Math.exp(-r * T); let lnS = Math.log(S0), A = 0, G = 0, wT = 0;
      for (let i = 0; i < m; i++) { const dw = Math.sqrt(h) * sgn * z[i] + th * h; wT += dw; lnS += (r - sig * sig / 2) * h + sig * dw; const S = Math.exp(lnS); A += S; G += lnS; }
      const ST = Math.exp(lnS), w = th ? Math.exp(-th * wT + th * th * T / 2) : 1;
      if (prod === 0) return [disc * Math.max(ST - K, 0) * w, disc * ST * w, w];
      return [disc * Math.max(A / m - K, 0) * w, disc * Math.max(Math.exp(G / m) - K, 0) * w, w];
    }
    function estimate(method, n, K) {
      const EX = prod === 0 ? S0 : geoAsian(K), run = [], ck = Math.max(1, Math.floor(n / 40));
      let th = 0; if (method === 3) { const span = prod === 0 ? T : T * (m + 1) / (2 * m); th = Math.max(0, (Math.log(K / S0) / span - (r - sig * sig / 2)) / sig); }
      const ys = [], xs = []; let sy = 0, sx = 0, syy = 0, sxx = 0, sxy = 0;
      for (let p = 0; p < n; p++) {
        let y, x;
        if (method === 2) { const a = path(Z[p], K, 1, 0); y = a[0]; x = a[1]; }
        else if (method === 1) { const a = path(Z[Math.floor(p / 2)], K, p % 2 ? -1 : 1, 0); y = a[0]; x = 0; }
        else if (method === 3) { const a = path(Z[p], K, 1, th); y = a[0]; x = 0; }
        else { const a = path(Z[p], K, 1, 0); y = a[0]; x = 0; }
        ys.push(y); xs.push(x); sy += y; sx += x; syy += y * y; sxx += x * x; sxy += x * y;
        if ((p + 1) % ck === 0 || p === n - 1) {
          const k = p + 1; let est, se;
          if (method === 2) { const my = sy / k, mx = sx / k, cxy = sxy / k - mx * my, vx = sxx / k - mx * mx, b = vx > 0 ? cxy / vx : 0; est = my - b * (mx - EX); const vy = syy / k - my * my; se = Math.sqrt(Math.max(0, vy - 2 * b * cxy + b * b * vx) / k); }
          else if (method === 1) { const np = Math.floor(k / 2); if (np < 2) continue; let s1 = 0, s2 = 0; for (let q = 0; q < np; q++) { const v = (ys[2 * q] + ys[2 * q + 1]) / 2; s1 += v; s2 += v * v; } est = s1 / np; se = Math.sqrt(Math.max(0, s2 / np - est * est) / np); }
          else { est = sy / k; se = Math.sqrt(Math.max(0, syy / k - est * est) / k); }
          run.push([k, est, se]);
        }
      }
      return { run, est: run[run.length - 1][1], se: run[run.length - 1][2], th };
    }
    function upd() {
      const K = sK.value, n = sN.value;
      const rk = prod + ':' + K; if (refC[rk] == null) refC[rk] = prod === 0 ? bs(S0, K, sig, r, T).call : estimate(2, NMAX, K).est;
      const ref = refC[rk], res = [0, 1, 2, 3].map(mm => estimate(mm, n, K)), sel = res[meth], pl = res[0];
      const band = (rr, col, k) => [{ type: 'line', data: rr.run.map(q => [q[0], q[1] + 1.96 * q[2]]), color: fade(col, k), width: 1, hover: false }, { type: 'line', data: rr.run.map(q => [q[0], q[1] - 1.96 * q[2]]), color: fade(col, k), width: 1, hover: false }];
      const ys = pl.run.slice(3).flatMap(q => [q[1] + 1.96 * q[2], q[1] - 1.96 * q[2]]).concat(ref), lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.1 + 1e-3;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, n], label: 'number of paths', format: n0, ticks: 5 }, y: { domain: [Math.max(0, lo - pad), hi + pad], label: 'Estimated price', format: hi < 1 ? n3 : n2 },
        legend: [{ label: 'plain MC', color: C1 }, { label: ['', 'antithetic', 'control variate', 'importance'][meth], color: C2 }, { label: 'reference', color: C4 }],
        series: band(pl, C1, 45).concat(band(sel, C2, 60), [{ type: 'hline', value: ref, color: C4, width: 1.8, dash: '5 4' }, { type: 'line', data: pl.run.map(q => [q[0], q[1]]), color: C1, width: 2 }, { type: 'line', data: sel.run.map(q => [q[0], q[1]]), color: C2, width: 2.2 }]), tooltip: p => `n = ${n0(p[0])}: ${n4(p[1])}` });
      const names = ['plain', 'antithetic', 'control', 'importance'], cols = [C1, C2, C3, C4];
      const bars = res.map((rr, i) => ({ type: 'segment', from: [2 * i, 0], to: [2 * i, rr.se], color: cols[i], width: 34 }));
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 7], label: 'method', format: v => (Math.abs(v / 2 - Math.round(v / 2)) < 1e-9 && names[v / 2]) || '', ticks: 4 }, y: { domain: [0, Math.max(...res.map(q => q.se)) * 1.2 + 1e-6], label: 'Standard error', format: n4 },
        legend: names.map((nm, i) => ({ label: nm, color: cols[i] })), series: bars.concat([{ type: 'points', data: res.map((rr, i) => [2 * i, rr.se]), color: 'var(--text-primary)', r: 3 }]), tooltip: p => `${names[Math.round(p[0] / 2)] || ''}: ${n4(p[1])}` });
      const fac = rr => (pl.se / rr.se) ** 2;
      f.out.innerHTML = `<span>reference: <b>${n4(ref)}</b></span><span>plain: <b>${n4(pl.est)}</b> ± ${n4(1.96 * pl.se)}</span><span>${names[meth]}: <b>${n4(sel.est)}</b> ± ${n4(1.96 * sel.se)}</span><span>variance reduction: <b>${n1(fac(sel))}×</b></span>`;
      const steps = [['The plain estimate: the average of the discounted payoff of n paths and its standard error.', String.raw`\hat{C} = ${F(pl.est, 4)}, \qquad \mathrm{SE} = \frac{s}{\sqrt{n}} = ${F(pl.se, 4)}, \qquad 95\%: [${F(pl.est - 1.96 * pl.se, 3)};\ ${F(pl.est + 1.96 * pl.se, 3)}]`]];
      if (meth === 1) steps.push(['Antithetic pairs: we use \\(n/2\\) normal vectors and their mirror images (the same number of paths). We calculate the standard error from the pair averages:', String.raw`\hat{C}^{AV} = ${F(sel.est, 4)}, \qquad \mathrm{SE} = ${F(sel.se, 4)}, \qquad \frac{\mathrm{SE}_{\text{plain}}^2}{\mathrm{SE}_{AV}^2} = ${F(fac(sel), 2)}`],
        ['The source of the improvement is the negative correlation of the two members of the pair; for a deep out-of-the-money option (large K) the payoff is mostly 0 in both members, so it hardly helps there.', null]);
      if (meth === 2) steps.push([prod === 0 ? 'Control variate: the discounted \\(S(T)\\), whose expected value is exactly \\(S_0\\) (martingale).' : 'Control variate: the payoff of the Asian option with geometric average, whose price has a closed form (the geometric average is lognormal).', prod === 0 ? String.raw`\mathbb{E}\big[e^{-rT}S(T)\big] = S_0 = 100` : String.raw`C_{\text{geo}} = e^{-rT}\big(e^{\mu_G + \sigma_G^2/2}\Phi(d_1) - K\Phi(d_2)\big) = ${F(geoAsian(K), 4)}`],
        ['The estimate corrected with the optimal coefficient and the reduction of the variance \\(1/(1 - \\rho^2)\\):', String.raw`\hat{C}^{CV} = \overline{Y} - b^*\big(\overline{X} - \mathbb{E}X\big) = ${F(sel.est, 4)}, \qquad \mathrm{SE} = ${F(sel.se, 4)}, \qquad \frac{1}{1 - \rho^2} \approx ${F(fac(sel), 1)}`],
        [prod === 1 ? 'The geometric and the arithmetic average move almost together (ρ ≈ 0.99+), so the control variate gains orders of magnitude here: this is the classical method for Asian options.' : 'The correlation of the call and the share is large for an in-the-money option and small deep out of the money: there the control is less effective, whereas importance sampling is effective.', null]);
      if (meth === 3) steps.push(['Importance sampling: we shift the Wiener process by θ so that the price gets around the strike, and we weight back with the Girsanov density.', String.raw`\theta = ${F(sel.th, 3)}, \qquad Y\cdot e^{-\theta w(T) + \frac{1}{2}\theta^2T}, \qquad \hat{C}^{IS} = ${F(sel.est, 4)}, \quad \mathrm{SE} = ${F(sel.se, 4)}`],
        [(sel.th < 1e-9 ? 'Here θ = 0: for an in-the-money (K ≤ 100) option there is nothing to shift, so the method is exactly the same as plain Monte Carlo. Drag the strike to between 150 and 180!' : `Here the variance has been reduced by a factor of ${n1(fac(sel))}, that is, this many times fewer paths are enough for the same accuracy.`) + ' Deep out of the money the plain estimate sees almost only 0s, whereas the weighted estimate is accurate.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. Delta–gamma ----------
  function vizDG(root) {
    const f = frame(root, 'Delta–gamma approximation: the change in value of the portfolio and the VaR', 'On the left the change in value of the portfolio at the end of the horizon as a function of the relative change in the share price: full revaluation (blue), only delta (yellow), delta + gamma (+ theta, pink dashed). On the right the distribution of 20,000 scenarios with full revaluation (columns), and the 99% VaR with three methods. K = 100, r = 5%.');
    let port = 1;
    modeButtons(f, ['Bought call', 'Sold call', 'Sold straddle'], i => { port = i; upd(); }, 1);
    const sS = slider(f.ctr, { label: 'Share price S', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Volatility σ', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Remaining time τ (years)', min: 0.05, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const sH = slider(f.ctr, { label: 'Horizon (trading days)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [L, R] = twin(f);
    const K = 100, r = 0.05, NS = 20000, Zs = (() => { const g = rng(97531), a = new Float64Array(NS); for (let i = 0; i < NS; i++) a[i] = normal(g); return a; })();
    function val(S, sig, tau) { const b = bs(S, K, sig, r, tau); return port === 0 ? { v: b.call, D: b.D, G: b.G, Th: b.Th } : port === 1 ? { v: -b.call, D: -b.D, G: -b.G, Th: -b.Th } : { v: -(b.call + b.put), D: -(b.D + b.Dp), G: -2 * b.G, Th: -(b.Th + b.ThP) }; }
    function upd() {
      const S = sS.value, sig = sV.value, tau = sT.value, hd = sH.value, h = hd / 250, P0 = val(S, sig, tau), tau2 = Math.max(tau - h, 1e-6);
      const curve = [], lin = [], quad = [];
      for (let u = -0.3; u <= 0.3001; u += 0.005) { const dS = S * u; curve.push([u * 100, val(S + dS, sig, tau2).v - P0.v]); lin.push([u * 100, P0.Th * h + P0.D * dS]); quad.push([u * 100, P0.Th * h + P0.D * dS + 0.5 * P0.G * dS * dS]); }
      const yl = [...curve, ...lin, ...quad].map(p => p[1]), lo1 = Math.min(...yl), hi1 = Math.max(...yl), pd1 = (hi1 - lo1) * 0.08;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [-30, 30], label: 'ΔS / S (%)', format: n0, ticks: 6 }, y: { domain: [lo1 - pd1, hi1 + pd1], label: 'ΔV', format: n1 },
        legend: [{ label: 'full revaluation', color: C1 }, { label: 'delta', color: C4 }, { label: 'delta–gamma', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: curve, color: C1, width: 2.6 }, { type: 'line', data: lin, color: C4, width: 2 }, { type: 'line', data: quad, color: C2, width: 2, dash: '6 4' }], tooltip: p => `${n1(p[0])}%: ${n3(p[1])}` });
      const full = new Float64Array(NS), dgs = new Float64Array(NS);
      for (let i = 0; i < NS; i++) { const dS = S * (Math.exp(sig * Math.sqrt(h) * Zs[i] - sig * sig * h / 2) - 1); full[i] = val(S + dS, sig, tau2).v - P0.v; dgs[i] = P0.Th * h + P0.D * dS + 0.5 * P0.G * dS * dS; }
      const q = arr => { const s = Array.from(arr).sort((a, b) => a - b); return s[Math.floor(0.01 * NS)]; };
      const s = S * sig * Math.sqrt(h), mean = P0.Th * h + 0.5 * P0.G * s * s, vr = P0.D ** 2 * s * s + 0.5 * P0.G ** 2 * s ** 4, m3 = 3 * P0.D ** 2 * P0.G * s ** 4 + P0.G ** 3 * s ** 6, skew = m3 / vr ** 1.5;
      const z = normInv(0.01), zcf = z + (z * z - 1) / 6 * skew, varFull = -q(full), varDGsim = -q(dgs), varCF = -(mean + zcf * Math.sqrt(vr)), varDN = -(P0.Th * h + z * Math.abs(P0.D) * s);
      const all = Array.from(full), lo = Math.min(...all), hi = Math.max(...all), nb = 50, bw = (hi - lo) / nb || 1, cnt = new Array(nb).fill(0);
      all.forEach(x => { cnt[Math.min(nb - 1, Math.floor((x - lo) / bw))]++; });
      const bars = cnt.map((c, i) => ({ type: 'segment', from: [lo + (i + 0.5) * bw, 0], to: [lo + (i + 0.5) * bw, c / NS / bw], color: fade(C1, 70), width: 5 }));
      const ym = Math.max(...cnt) / NS / bw * 1.15;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo - bw, hi + bw], label: 'ΔV (P&L)', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'Density', format: n3 },
        legend: [{ label: 'full reval.', color: C1 }, { label: 'VaR: full', color: C3 }, { label: 'delta–gamma (CF)', color: C2 }, { label: 'delta-normal', color: C4 }],
        series: bars.concat([{ type: 'vline', value: -varFull, color: C3, width: 2 }, { type: 'vline', value: -varCF, color: C2, width: 2, dash: '6 4' }, { type: 'vline', value: -varDN, color: C4, width: 2, dash: '3 4' }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>99% VaR: full <b>${n3(varFull)}</b></span><span>delta–gamma (CF) <b>${n3(varCF)}</b>, (sim.) <b>${n3(varDGsim)}</b></span><span>delta-normal <b>${n3(varDN)}</b></span>`;
      explain(f.calc, null, [
        ['The Greeks of the portfolio (annualised theta), and the standard deviation of the change in price over the horizon:', String.raw`\Delta = ${F(P0.D, 4)}, \quad \Gamma = ${F(P0.G, 5)}, \quad \Theta = ${F(P0.Th, 3)}, \qquad s = S\sigma\sqrt{h} = ${F(S, 0)}\cdot ${F(sig, 2)}\cdot\sqrt{${hd}/250} = ${F(s, 3)}`],
        ['The moments and the skewness of the delta–gamma approximation:', String.raw`\mathbb{E}\Delta V = \Theta h + \tfrac{1}{2}\Gamma s^2 = ${F(mean, 4)}, \quad \mathbb{D}\Delta V = \sqrt{\Delta^2s^2 + \tfrac{1}{2}\Gamma^2s^4} = ${F(Math.sqrt(vr), 4)}, \quad \gamma_1 = ${F(skew, 3)}`],
        ['The Cornish–Fisher-corrected 1% quantile and the VaR:', String.raw`z_{CF} = ${F(z, 3)} + \frac{${F(z * z, 3)} - 1}{6}\cdot ${pr(skew, 3)} = ${F(zcf, 3)}, \qquad \mathrm{VaR}_{99\%} = -(${F(mean, 3)} + ${pr(zcf, 3)}\cdot ${F(Math.sqrt(vr), 3)}) = ${F(varCF, 3)}`],
        ['Comparison: the delta-normal VaR is \\(-(\\Theta h + z_{0.01}|\\Delta|s)\\), the full revaluation is the 1% quantile of the simulated P&L:', String.raw`\mathrm{VaR}^{\Delta} = ${F(varDN, 3)}, \qquad \mathrm{VaR}^{\Delta\Gamma}_{CF} = ${F(varCF, 3)}, \qquad \mathrm{VaR}^{\text{complete}} = ${F(varFull, 3)}`],
        [port === 0 ? 'For a bought option gamma is positive: large moves bring a gain, and the loss is limited (at most the premium). The delta-normal VaR overestimates the risk here.' : 'For a sold option gamma is negative: a large move in either direction is a loss. The delta-normal VaR (mainly for the straddle, where delta ≈ 0) underestimates dramatically; delta–gamma is much closer. With a long horizon and little remaining time delta–gamma is wrong too because of the third-order terms.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Gaver–Stehfest ----------
  const GSF = [
    { b: 'e^(−t)', Fh: l => 1 / (l + 1), f: t => Math.exp(-t), tmax: 5, tex: String.raw`\hat{f}(\lambda) = \frac{1}{\lambda + 1}, \quad f(t) = e^{-t}` },
    { b: 't·e^(−t)', Fh: l => 1 / ((l + 1) * (l + 1)), f: t => t * Math.exp(-t), tmax: 8, tex: String.raw`\hat{f}(\lambda) = \frac{1}{(\lambda + 1)^2}, \quad f(t) = te^{-t}` },
    { b: 'sin t', Fh: l => 1 / (l * l + 1), f: t => Math.sin(t), tmax: 12, tex: String.raw`\hat{f}(\lambda) = \frac{1}{\lambda^2 + 1}, \quad f(t) = \sin t` },
    { b: 'step 1{t ≥ 1}', Fh: l => Math.exp(-l) / l, f: t => (t >= 1 ? 1 : 0), tmax: 3, tex: String.raw`\hat{f}(\lambda) = \frac{e^{-\lambda}}{\lambda}, \quad f(t) = \mathbf{1}\{t \ge 1\}` },
    { b: 'BS call (τ)', Fh: l => callLap(l, 100, 100, 0.2, 0.05), f: t => bs(100, 100, 0.2, 0.05, t).call, tmax: 3, tex: String.raw`\hat{v}(\lambda, 100) \text{ (closed form)}, \quad v(\tau) = C_{BS}(S = K = 100,\ \sigma = 20\%,\ r = 5\%)` },
  ];
  function vizGS(root) {
    const f = frame(root, 'Gaver–Stehfest numerical Laplace inversion: when does it work, and where is its limit?', 'On the left the exact f(t) (blue) and the Stehfest approximation (pink points) with N weights. On the right the error (log₁₀ |error|) at the chosen point t as a function of N: first it decreases quickly, then it grows again because of rounding errors. The last button gives back the price of the Black–Scholes call from its Laplace transform with respect to the expiry.');
    let fi = 4;
    modeButtons(f, GSF.map(x => x.b), i => { fi = i; sT.value = Math.min(sT.value, GSF[i].tmax); upd(); }, 4);
    const sN = slider(f.ctr, { label: 'Number of weights N (even)', min: 2, max: 30, step: 2, value: 14, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'The point t examined', min: 0.1, max: 12, step: 0.1, value: 1, format: n1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const g = GSF[fi], N = sN.value, V = stehfest(N), t0 = Math.min(sT.value, g.tmax);
      const ex = [], ap = []; for (let i = 1; i <= 120; i++) { const t = g.tmax * i / 120; ex.push([t, g.f(t)]); }
      for (let i = 1; i <= 40; i++) { const t = g.tmax * i / 40; ap.push([t, gsInvert(g.Fh, t, N, V)]); }
      const ye = ex.map(p => p[1]), lo = Math.min(...ye), hi = Math.max(...ye), pad = (hi - lo) * 0.25 + 0.05;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, g.tmax], label: fi === 4 ? 'τ (years)' : 't', format: n1, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'f(t)', format: n2 },
        legend: [{ label: 'exact', color: C1 }, { label: `Stehfest, N = ${N}`, color: C2 }, { label: 't examined', color: C4 }],
        series: [{ type: 'line', data: ex, color: C1, width: 2.4 }, { type: 'points', data: ap.map(p => [p[0], Math.max(lo - pad, Math.min(hi + pad, p[1]))]), color: C2, r: 3.5, ring: false }, { type: 'vline', value: t0, color: C4, dash: '4 4' }], tooltip: p => `t = ${n2(p[0])}: ${n4(p[1])}` });
      const errs = []; for (let n = 2; n <= 30; n += 2) { const e = Math.abs(gsInvert(g.Fh, t0, n) - g.f(t0)); errs.push([n, Math.log10(Math.max(e, 1e-16))]); }
      const best = errs.reduce((a, b) => (b[1] < a[1] ? b : a));
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [1, 31], label: 'N', format: n0, ticks: 6 }, y: { domain: [Math.floor(Math.min(...errs.map(e => e[1]))) - 0.5, Math.ceil(Math.max(...errs.map(e => e[1]))) + 0.5], label: 'log₁₀ |error|', format: n1 },
        legend: [{ label: `error at t = ${n1(t0)}`, color: C1 }, { label: 'chosen N', color: C4 }],
        series: [{ type: 'line', data: errs, color: C1, width: 2.2 }, { type: 'points', data: errs, color: C1, r: 3 }, { type: 'points', data: [[N, errs[N / 2 - 1][1]]], color: C4, r: 7 }], tooltip: p => `N = ${n0(p[0])}: 10^${n1(p[1])}` });
      const val = gsInvert(g.Fh, t0, N, V), a = Math.LN2 / t0, maxV = Math.max(...V.map(Math.abs)), sumV = V.reduce((x, y) => x + y, 0);
      f.out.innerHTML = `<span>f(${n2(t0)}) = <b>${n6(g.f(t0))}</b></span><span>Stehfest: <b>${n6(val)}</b></span><span>error: <b>${(val - g.f(t0)).toExponential(2)}</b></span><span>best N: <b>${best[0]}</b>; max |V_k| = <b>${maxV.toExponential(1)}</b></span>`;
      const showV = V.slice(0, Math.min(N, 4)).map((v, i) => `V_{${i + 1}} = ${F(v, Math.abs(v) < 100 ? 3 : 0)}`).join(',\\ ') + (N > 4 ? ',\\ \\ldots' : '');
      explain(f.calc, null, [
        ['The transform and the original function:', g.tex],
        ['The Stehfest weights (they depend only on N; their sum is 0, their absolute values are large):', String.raw`\begin{gathered}${showV}\\[3pt] \sum_k V_k = ${F(sumV, 6)}, \qquad \max_k|V_k| \approx ${F(maxV, 0)}\end{gathered}`],
        ['The approximation: we evaluate \\(\\hat{f}\\) at the real points \\(k\\ln 2/t\\) and add up the values with the weights:', String.raw`f(${F(t0, 2)}) \approx \frac{\ln 2}{${F(t0, 2)}}\sum_{k=1}^{${N}}V_k\,\hat{f}(${F(a, 4)}\,k) = ${F(val, 6)}, \qquad \text{exact: } ${F(g.f(t0), 6)}`],
        [fi === 2 ? 'For an oscillating function (sin t) the method is bad: the transform taken on the real axis does not “see” the oscillation, and for larger t the inversion falls apart completely. In such a case inversion along a complex contour (Talbot, Fourier series) is needed.' : fi === 3 ? 'For a function with a jump the approximation smears the step near the jump (a Gibbs-like distortion); farther away it is good.' + (Math.abs(t0 - 1) < 0.15 ? ' Exactly at the jump (t = 1) the approximation tends to the average of the two one-sided limits, 0.5, so the error there is not small for any N. Move t away from the jump!' : '') : fi === 4 ? 'We get back the price of the BS call from the transform with respect to the expiry, from a dozen or so function values, with an accuracy of 5–6 digits. The same method works for Asian, barrier or lookback options, where there is no closed formula but the transform is known.' : 'For a smooth, monotone (or single-humped) function the error decreases quickly with N, up to about N = 14–16.', null],
        [(best[1] > -2 ? `Here the error is not small for any N (the best: \\(10^{${F(best[1], 1)}}\\)): at this point the method does not converge because of the shape of the function.` : `The right chart shows the rounding limit: the best N here is ${best[0]}.`) + ` With a large N the weights of order \\(10^{${Math.round(Math.log10(maxV))}}\\), with alternating signs, magnify even the errors of machine precision (\\(10^{-16}\\)).`, null],
      ]);
    }
    upd();
  }
  const n6 = num(6);

  KT.topics['pfm/numerikus'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        v: ['vᵢⁿ', 'The approximation of the price at the i-th price point (x = log S), on the n-th time layer.'], dx: ['Δx', 'Space step in the log price.'], dt: ['Δτ', 'Time step (in the remaining time).'],
        lam: ['λ', 'The grid ratio σ²Δτ/Δx² (explicit stability); in the Laplace transform the transformed variable.'], nu: ['ν', 'r − σ²/2: the risk-neutral drift of the log price.'],
        pu: ['p_u, p_m, p_d', 'The weights of the explicit scheme; the discounted transition probabilities of a trinomial tree.'], th: ['θ', 'The weight of the θ scheme (0 explicit, ½ CN, 1 implicit); in importance sampling the shift.'],
        L: ['𝓛_h', 'The space difference operator: ½σ²δ²ₓ + νδₓ − r.'], g: ['g(k)', 'Amplification factor in the von Neumann analysis.'], abc: ['ℓ, m, u', 'The lower, main and upper diagonal coefficients of the space operator.'],
        ABC: ['A, B, C', 'The lower, main and upper diagonals of the tridiagonal matrix.'], C: ['Ĉ', 'Monte Carlo estimate.'], SE: ['SE', 'Standard error: s/√n.'], s: ['s', 'The standard deviation of the sample; in delta–gamma the standard deviation of the change in price.'],
        rho: ['ρ', 'Correlation (of antithetic pairs, or between the control variate and the payoff).'], b: ['b*', 'The optimal control variate coefficient: Cov(X, Y)/𝔻²X.'], X: ['X', 'Control variate (with a known expected value).'], Y: ['Y', 'Discounted payoff.'],
        D: ['Δ', 'Delta: ∂V/∂S (in delta–gamma); Δx, Δτ, ΔS: increments.'], G: ['Γ', 'Gamma: ∂²V/∂S².'], Th: ['Θ', 'Theta: ∂V/∂t (annualised).'], g1: ['γ₁', 'Skewness.'], z: ['z_α, z_CF', 'Normal and Cornish–Fisher-corrected quantile, respectively.'],
        Vk: ['V_k', 'Stehfest weights.'], fh: ['Laplace transform of f, F(λ)', 'Laplace-transzformált: ∫₀^∞ e^{−λt} f(t) dt.'], vh: ['Laplace transform of v (λ, s)', 'The Laplace transform of the price of the call with respect to the expiry.'], gam: ['γ±', 'The characteristic roots of the homogeneous equation.'],
        sig: ['σ', 'Volatility.'], r: ['r', 'Interest rate.'], K: ['K', 'Strike.'], T: ['T', 'Expiry.'], tau: ['τ', 'Remaining time.'], E: ['𝔼', 'Expected value.'], D2: ['𝔻²', 'Variance.'], Phi: ['Φ', 'Standard normal distribution function.'],
        VaR: ['VaR_α', 'The α quantile of the change in value, with the sign reversed.'],
      },
      symbols: [
        [String.raw`v_(?:i|K|\{?i[+-]1\}?)\^\{?n(?:\+1|\+\\theta)?\}?|v_\{?[iK]\}?\^\{?1\}?|v\^\{n(?:\+1|\+\\theta)?\}|v\^n`, 'v'], [String.raw`\\Delta x`, 'dx'], [String.raw`\\Delta\\tau`, 'dt'], [String.raw`\\lambda(?:_[ik])?(?![A-Za-z])`, 'lam'], [String.raw`\\nu`, 'nu'],
        [String.raw`p_(?:u|m|d|\{u,d\})`, 'pu'], [String.raw`\\theta`, 'th'], [String.raw`\\mathcal\{L\}_h`, 'L'], [String.raw`g\(k\)|g_\{\\text\{implicit\}\}`, 'g'], [String.raw`\\ell`, 'abc'],
        [String.raw`\\hat\{C\}(?:_n|\^\{(?:AV|CV|IS)\})?`, 'C'], [String.raw`\\mathrm\{SE\}`, 'SE'], [String.raw`\\rho(?:_\{XY\})?`, 'rho'], [String.raw`b\^\*`, 'b'], [String.raw`\\overline\{X\}`, 'X'], [String.raw`\\overline\{Y\}`, 'Y'],
        [String.raw`\\Gamma`, 'G'], [String.raw`\\Theta`, 'Th'], [String.raw`\\gamma_1`, 'g1'], [String.raw`z_(?:\{CF\}|\\alpha)`, 'z'], [String.raw`V_(?:k|\{\d+\})`, 'Vk'], [String.raw`\\hat\{f\}(?:\^\{\(n\)\})?(?:\(\\lambda\))?`, 'fh'], [String.raw`\\hat\{v\}(?:_p)?(?:\(\\lambda,\s*s\))?`, 'vh'],
        [String.raw`\\gamma_(?:\+|-)`, 'gam'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\tau(?![A-Za-z_])`, 'tau'], [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`\\mathbb\{D\}\^2`, 'D2'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\mathrm\{VaR\}(?:_\\alpha|_\{99\\%\})?`, 'VaR'],
      ],
      terms: [
        ['finite difference', 'Finite difference method', 'A grid method approximating the derivatives with difference quotients.'], ['explicit scheme', 'Explicit scheme', 'The new layer can be calculated directly from the old one; it is stable only with a small time step.'],
        ['implicit scheme', 'Implicit scheme', 'A system of equations on every layer; unconditionally stable, first-order in time.'], ['Crank–Nicolson', 'Crank–Nicolson scheme', 'θ = ½: unconditionally stable, second-order in time.'],
        ['Rannacher', 'Rannacher start', 'A few implicit steps before CN, against the oscillations caused by a non-smooth initial condition.'], ['Thomas algorithm', 'Thomas algorithm', 'Solving a tridiagonal system in O(M) with forward elimination and back substitution.'],
        ['tridiagonal', 'Tridiagonal matrix', 'There are non-zero elements only in the main diagonal and the two diagonals next to it.'], ['stability', 'Stability', 'The errors do not grow without bound over the steps.'], ['von Neumann analysis', 'Von Neumann stability analysis', 'Examining the amplification factor of the Fourier modes.'],
        ['CFL', 'CFL condition', 'For an explicit scheme the time step is tied to the space step (for diffusion Δτ ∝ Δx²).'], ['Lax', 'Lax equivalence theorem', 'For a consistent linear scheme: stable ⇔ convergent.'],
        ['trinomial', 'Trinomial tree', 'A grid stepping in three directions from every node; the explicit scheme is like this.'], ['Monte Carlo', 'Monte Carlo method', 'Estimating an expected value with the average of simulated samples.'], ['standard error', 'Standard error', 's/√n: the standard deviation of the estimate.'],
        ['variance reduction', 'Variance reduction', 'Reducing the variance of the estimate while keeping its expected value.'], ['antithetic', 'Antithetic variates', 'The sample together with its mirror image; with a negative correlation the variance decreases.'],
        ['control variate', 'Control variate', 'An estimate corrected with a correlated variable of known expected value.'], ['importance sampling', 'Importance sampling', 'We simulate under another measure and weight with the density.'],
        ['stratified sampling', 'Stratified sampling', 'We sample proportionally from the strata of the domain.'], ['moment matching', 'Moment matching', 'Transforming the sample so that its moments are exact.'], ['quasi-Monte Carlo', 'Quasi-Monte Carlo', 'Integration with low-discrepancy sequences.'],
        ['delta–gamma', 'Delta–gamma approximation', 'ΔV ≈ ΘΔt + ΔΔS + ½ΓΔS².'], ['delta-normal', 'Delta-normal VaR', 'A VaR that uses only the linear (delta) term, with a normal distribution.'], ['Cornish–Fisher', 'Cornish–Fisher expansion', 'The correction of the normal quantile with the skewness (and kurtosis).'],
        ['full revaluation', 'Full revaluation', 'The exact repricing of the portfolio in every scenario.'], ['Laplace transform', 'Laplace transform', '∫₀^∞ e^{−λt} f(t) dt.'], ['Gaver–Stehfest', 'Gaver–Stehfest algorithm', 'Numerical Laplace inversion from values taken at real points, with Stehfest weights.'],
        ['Post–Widder', 'Post–Widder-formula', 'The inverse Laplace transform from the high-order derivatives of the transform.'], ['Bromwich', 'Bromwich integral', 'The inverse Laplace transform as a complex line integral.'], ['asian option', 'Asian (average price) option', 'The payoff depends on the average of the prices over time.'],
        ['fixing', 'Fixing', 'A price observation time fixed in advance.'], ['VaR', 'Value at Risk', 'The loss not exceeded with a given probability.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizFD(c.querySelector('#viz-fd')); vizCN(c.querySelector('#viz-cn')); vizVR(c.querySelector('#viz-vr')); vizDG(c.querySelector('#viz-dg')); vizGS(c.querySelector('#viz-gs'));
      wireJumps(c);
    },
  };
})();
