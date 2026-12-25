/* English version of js/topics/bnp-crr.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n2 = num(2), n3 = num(3), n4 = num(4);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    repl: { w: 860, h: 200, nodes: { M: party(100, 90, 'Stock market', '', 'mkt', 140), Y: party(430, 90, 'Te', 'the “producer” of the put', 'me', 150), B: party(760, 90, 'Bank', '9% interest', 'bank', 130) },
      edges: [{ from: 'M', to: 'Y', label: '33.33 (short sale)', color: 'c3', lane: 1 }, { from: 'Y', to: 'M', label: '0.667 borrowed shares', color: 'muted', lane: 1 },
        { from: 'Y', to: 'B', label: 'deposit: 61.16', color: 'c2', lane: 1 }],
      notes: [{ x: 430, y: 185, text: 'net cost today: 61.16 − 33.33 = 27.83 = the price of the put' }] },
    'repl-cf': { type: 'cf', n: 2, w: 720, rowH: 150, left: 180, rows: [
      { name: 'Short 0.667 shares', flows: [{ t: 0, v: 33.33, text: '+33.33' }, { t: 1, v: -66.67, text: '−66.67' }, { t: 2, v: -16.67, text: '−16.67' }] },
      { name: 'Deposit 61.16', flows: [{ t: 0, v: -61.16, text: '−61.16' }, { t: 1, v: 66.67, text: '+66.67' }, { t: 2, v: 66.67, text: '+66.67' }] },
      { name: 'Combined', sub: '= a put', flows: [{ t: 0, v: -27.83, text: '−27.83', color: 'c4' }, { t: 2, v: 50, text: '+50', color: 'c4' }] }],
      ticks: ['today', 'up: S = 100', 'down: S = 25'], caption: 'In the up state closing the short position costs 0.667 · 100 = 66.67, and the deposit brings exactly this: 0 in total, like the put (75 − 100 &lt; 0). In the down state the buy-back costs 0.667 · 25 = 16.67 and the deposit is 66.67: 50 in total = 75 − 25.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Option pricing</p>
  <h1>The CRR model: option pricing on a binomial tree</h1>
  <p class="hero-lead">If the price can only move up or down in each step, the payoff of the option can be produced exactly from a share and a bond. The price of the option is the price of this portfolio, and for this we do not need to know the probability that the price goes up.</p>
  <div class="hero-formula">$$V_0 = \frac{\htmlClass{c-beta}{q}\,V_u + (1 - \htmlClass{c-beta}{q})\,V_d}{1 + r}, \qquad \htmlClass{c-beta}{q} = \frac{1 + r - \htmlClass{c-prem}{d}}{\htmlClass{c-prem}{u} - \htmlClass{c-prem}{d}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>risk-neutral probability</span><span><i class="c-prem-bg"></i>factors of the up and down steps</span></div>
  </div>
  <ol class="story">
    <li><a href="#crr-egy"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="32" r="7" fill="currentColor"/><circle cx="96" cy="12" r="7" fill="var(--hero-accent)"/><circle cx="96" cy="52" r="7" fill="currentColor" opacity=".6"/><path d="M26 29 L89 14 M26 35 L89 50" stroke="currentColor" stroke-width="2.5"/></svg><b>1. One step</b><span>Replicating portfolio</span></a></li>
    <li><a href="#crr-q"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="16" y="20" width="40" height="36" rx="4" fill="var(--hero-accent)"/><rect x="64" y="34" width="40" height="22" rx="4" fill="currentColor" opacity=".6"/></svg><b>2. The probability q</b><span>A risk-neutral world</span></a></li>
    <li><a href="#crr-fa"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="32" r="4"/><circle cx="44" cy="20" r="4"/><circle cx="44" cy="44" r="4"/><circle cx="76" cy="8" r="4"/><circle cx="76" cy="32" r="4"/><circle cx="76" cy="56" r="4"/></g><g fill="var(--hero-accent)"><circle cx="108" cy="2" r="0"/><circle cx="108" cy="20" r="4"/><circle cx="108" cy="44" r="4"/></g><path d="M12 32 L44 20 L76 8 M12 32 L44 44 L76 56 M44 20 L76 32 L44 44 M76 8 L108 20 M76 32 L108 20 M76 32 L108 44 M76 56 L108 44" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".7"/></svg><b>3. Several steps</b><span>Backward induction</span></a></li>
    <li><a href="#crr-konv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 20 L32 44 L44 26 L56 38 L68 30 L80 35 L92 32 L104 33" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 33 H112" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="5 4"/></svg><b>4. Convergence</b><span>Towards the BS formula</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#crr-hatter">Theory</a><a href="#crr-egy">One step</a><a href="#crr-q">Risk-neutral q</a><a href="#crr-fa">Several steps</a><a href="#crr-ad">AD prices</a> <a href="#crr-amerikai">American option</a><a href="#crr-konv">Convergence</a><a href="#crr-hibak">Mistakes</a><a href="#crr-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="crr-hatter">
<h2><span class="num">0</span>Theoretical background: pricing without probabilities</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Binomial tree</b><i>lattice model</i><p>A simplified model of the price: in each time step only two things can happen, the price is multiplied by $u$ (up) or by $d$ (down). After a few steps this gives many possible outcomes, and with enough steps it is a good approximation of the true price movement.</p></div>
  <div><b>Up and down factors (u, d)</b><i>one-step multipliers</i><p>They tell by what factor the price changes in one step. In this course often $u = 1/d$, so after one up and one down step we are back at the starting price and the tree “recombines”.</p></div>
  <div><b>Replicating portfolio</b><i>synthetic option</i><p>A portfolio of shares and a risk-free bond (deposit or loan) whose payoff equals that of the option exactly in every state. If it exists, the price of the option is the price of this portfolio, otherwise there would be arbitrage.</p></div>
  <div><b>Delta (Δ)</b><i>hedge ratio</i><p>The number of shares held in the replicating portfolio for one option. It shows by how much the value of the option changes if that of the share changes by one unit. Delta hedging uses the same number.</p></div>
  <div><b>Real-world and risk-neutral probability</b><i>p vs. q</i><p>$p$ is the true chance that the price steps up. $q$ is an auxiliary number: the probability with which the expected return of the share is exactly the risk-free rate. The price of the option is determined by $q$, not by $p$.</p></div>
  <div><b>Arrow–Debreu price (state price)</b><i>price of one state</i><p>Today's price of the imaginary security that pays 1 forint in a single future state and zero in all others. The price of any product is the sum of state prices times its payoffs.</p></div>
  <div><b>Backward induction</b><i>rolling back the tree</i><p>We move backwards on the tree from expiry: at the end nodes we know the payoff, and at every earlier node we compute the value with the one-step formula until we reach today.</p></div>
  <div><b>Early exercise</b><i>American feature</i><p>With an American option we can decide at every node whether to exercise. It is worthwhile where immediate exercise is worth more than holding on. For a share that pays no dividend it is never worth exercising an American call early; for an American put it can be.</p></div>
</div>

<h3>A little history</h3>
<p>The binomial model was published in 1979 by <b>John Cox, Stephen Ross and Mark Rubinstein</b> (hence the name CRR) and at the same time by Rendleman and Bartter. The idea was raised by William Sharpe in a textbook. Their aim was to present the deep ideas of the Black–Scholes model (1973), replication and risk-neutral pricing, with simple secondary-school mathematics. As a by-product the model became useful in practice too: American options, for which there is no closed formula, are still priced on trees today.</p>

<h3>A legfontosabb gondolat</h3>
<p>Surprising but true: the price of an option <b>does not depend on</b> the probability that the price goes up. The reason is that the payoff of the option can be produced exactly from a share and a bond, and their prices are known today. However optimistic or pessimistic an investor is, the replicating portfolio costs the same for everyone. The probability $p$ is already built into today's share price: if everyone were certain of a rise, the share would be dearer today.</p>
<details class="derive"><summary>Derivation: one step, by replication</summary>
<p>Today the price of the share is $S$, one step later it is $uS$ or $dS$. The option is then worth $V_u$ or $V_d$. We are looking for $\Delta$ shares and a bond of $B$ forints (a deposit if $B&gt;0$, a loan if $B&lt;0$) that give the payoff of the option in both states:</p>
$$\Delta\,uS + B(1+r) = V_u, \qquad \Delta\,dS + B(1+r) = V_d$$
<p>Subtracting the two equations, $B$ drops out and we get the delta; substituting back, we get the bond:</p>
$$\Delta = \frac{V_u - V_d}{(u - d)\,S}, \qquad B = \frac{u\,V_d - d\,V_u}{(u - d)(1 + r)}$$
<p>The price of the option is the price of the portfolio, $V_0 = \Delta S + B$. After substitution and rearranging:</p>
$$V_0 = \frac{1}{1+r}\Big[\underbrace{\frac{1 + r - d}{u - d}}_{q}\,V_u + \underbrace{\frac{u - 1 - r}{u - d}}_{1 - q}\,V_d\Big]$$
<p>The weight $q$ lies between 0 and 1 if $d &lt; 1 + r &lt; u$, so it can be interpreted as a probability. With this probability the expected return of the share is exactly $r$: $q\,uS + (1-q)\,dS = (1+r)S$. This is why we call it <b>risk-neutral</b>: the probability of a world where nobody asks for a risk premium.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. There are only two outcomes in each step.</b> This is what allows us to produce any payoff from two products (share and bond): two unknowns, two equations. With three outcomes three products would be needed, and the market would not be “complete”.</p>
<p><b>2. No arbitrage: d &lt; 1 + r &lt; u.</b> If the share earned more than the risk-free rate even in the bad state ($d \ge 1+r$), buying shares on credit would be a certain profit. If it earned less even in the good state ($u \le 1+r$), so would shorting the share and depositing the money. The condition ensures exactly that $0 &lt; q &lt; 1$.</p>
<p><b>3. Constant u, d and r.</b> The same factors and the same interest rate in every step. This makes the tree recombining and the formulas simple. If the volatility or the interest rate changes, the parameters of the tree differ from node to node.</p>
<p><b>4. Frictionless market, infinitely divisible products, short selling.</b> The replicating portfolio may contain a fractional number of shares and a negative bond (a loan), and the portfolio has to be rearranged in every step at no cost.</p>
<p><b>5. The share pays no dividend.</b> With a dividend the tree jumps down on the payment date; this also changes the early exercise decision (before a dividend it can be worth exercising an American call too).</p>
</div>
</section>

<section class="sec" id="crr-egy">
<h2><span class="num">1</span>One step: the replicating portfolio</h2>
<p>Set the two possible future prices of the share, and the option. The chart finds the share+bond portfolio that gives exactly the payoff of the option in both cases. Notice that the slider for the true probability $p$ does not change the price at all.</p>
<div class="viz" id="viz-one"></div>
<h3>The cash flows of the replication in pictures</h3>
<p>We produce the put of the default setting (S = 50, u = 2, d = 0.5, r = 9%, K = 75) like this: today we short 0.667 shares (income 33.33) and deposit 61.16. The net cost is 27.83, which is the price of the put. One year later we get exactly the payoff of the put in both states:</p>
<div class="deal" data-deal="repl"></div>
<div class="deal" data-deal="repl-cf"></div>
</section>

<section class="sec" id="crr-q">
<h2><span class="num">2</span>The risk-neutral probability</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">With an effective rate (per step)</span>$$q = \frac{1 + r - d}{u - d}$$</div>
  <div class="fcard"><span class="flabel">With a log rate, for steps of length Δt</span>$$q = \frac{e^{r\Delta t} - d}{u - d}$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>q is not the true probability</b><p>In the real world the expected return of the share is higher than the risk-free rate because of the risk premium, so in general $p &gt; q$. $q$ is a tool for calculation: if we use it, the risk-free rate is the right one for discounting.</p></div>
  <div class="tile t2"><b>Why does it work?</b><p>Because we make two mistakes that cancel out: we use a lower expected return (with q), and we discount it with a lower discount rate (r). Replication guarantees that the result is exact.</p></div>
</div>
</section>

<section class="sec" id="crr-fa">
<h2><span class="num">3</span>Several steps: backward induction</h2>
<p>With several steps every node of the tree is a one-step problem. At expiry we know the payoff; from there, moving backwards step by step, we use the same formula at every node. In each node of the tree the upper number is the share price, the lower one the value of the option.</p>
<div class="viz" id="viz-tree"></div>
</section>

<section class="sec" id="crr-ad">
<h2><span class="num">4</span>Arrow–Debreu prices: the price of payoffs state by state</h2>
<p>If we “unfold” the backward induction, we get a closed formula. On a tree with $n$ steps, $\binom{n}{j}$ paths lead to the final state with $j$ up steps, each with a risk-neutral probability of $q^j(1-q)^{n-j}$. Today's price of the elementary security that pays 1 forint in this state is:</p>
<div class="fcard wide"><span class="flabel">Arrow–Debreu price and the price of the option</span>$$\pi_j = \binom{n}{j}\frac{q^j(1-q)^{n-j}}{(1+r)^n}, \qquad V_0 = \sum_{j=0}^{n} \pi_j\,V(S\,u^j d^{\,n-j})$$</div>
<p>The sum of the state prices is the price of a certain 1 forint, that is, the discount factor: $\sum_j \pi_j = 1/(1+r)^n$. This is a good check on the calculation.</p>
<div class="viz" id="viz-ad"></div>
</section>

<section class="sec" id="crr-amerikai">
<h2><span class="num">5</span>American option on the tree</h2>
<p>With an American option we take the larger of two values at every node: the value of holding on (from the one-step formula) and that of immediate exercise (the intrinsic value).</p>
<div class="fcard wide"><span class="flabel">Backward induction for an American option</span>$$V = \max\Big(\underbrace{\frac{q\,V_u + (1-q)\,V_d}{1+r}}_{\text{holding on}},\ \underbrace{\text{intrinsic value}}_{\text{exercising now}}\Big)$$</div>
<p>On the tree above the “American” button shows where early exercise is worthwhile. For a put it typically is at the lower nodes, deep in the money: if the price is very low, it is better to receive $K$ now and earn interest on it than to wait. For a call on a share that pays no dividend it never is, because the live call is always worth more than $S - K$ (its lower bound is $S - K/(1+r)^T$).</p>
</section>

<section class="sec" id="crr-konv">
<h2><span class="num">6</span>Convergence to the Black–Scholes price</h2>
<p>If we divide the time to expiry into more and more, shorter and shorter steps, and fit the factors to the volatility, the binomial price tends to the Black–Scholes price. The usual choice is:</p>
<div class="fcard wide"><span class="flabel">CRR parametrisation from the volatility σ</span>$$\Delta t = \frac{T}{n}, \qquad u = e^{\sigma\sqrt{\Delta t}}, \qquad d = \frac{1}{u}, \qquad q = \frac{e^{r\Delta t} - d}{u - d}$$</div>
<div class="viz" id="viz-conv"></div>
</section>

<section class="sec" id="crr-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “The option has to be averaged with the true probability p.”</b><p class="ok">✓ With the risk-neutral $q$, and it has to be discounted at the risk-free rate. $p$ is needed only for the true probability of exercise.</p></div>
  <div class="bad"><b>✗ “We average with q but discount with the expected return of the share.”</b><p class="ok">✓ If we average with $q$, the discount rate is $r$. The two belong together.</p></div>
  <div class="bad"><b>✗ “It is also worth exercising an American call early.”</b><p class="ok">✓ Never without dividends; the price of the American call equals that of the European.</p></div>
  <div class="bad"><b>✗ “The tree is only an approximation, the exact price is different.”</b><p class="ok">✓ Within the model the price from the tree is exact (proved by replication); the BS price is the limit as the number of steps grows.</p></div>
</div>
</section>

<section class="sec" id="crr-quiz">
<h2><span class="num">8</span>Practice questions (based on the BNP problem sets)</h2>
<div class="quiz">
<details><summary>The price of a share is 140, each year it doubles with a probability of 65% ($u = 2$, $d = 1/2$), and the curve is flat at 12%. (a) What is a two-year European put with a strike of 210 worth? (b) What is the probability that it is exercised?</summary>
<div class="ans">$q = (1.12 - 0.5)/(2 - 0.5) = 0.4133$. End nodes: 560, 140, 35; payoffs of the put: 0, 70, 175. (a) $p_0 = [2\cdot0.4133\cdot0.5867\cdot70 + 0.5867^2\cdot175]/1.12^2 = (33.95 + 60.23)/1.2544 = 75.08$. (b) With the <i>true</i> probability: it is exercised unless the price goes up twice: $1 - 0.65^2 = 57.75\%$.</div></details>
<details><summary>The price of a share is 50, each year it doubles with a probability of 55% ($u = 1/d = 2$), and the curve is flat at 9%. What is a one-year put with a strike of 75 worth? Split it into intrinsic value and time value.</summary>
<div class="ans">$q = (1.09 - 0.5)/1.5 = 0.3933$. Up: 100 (payoff 0), down: 25 (payoff 50). $p_0 = 0.6067\cdot50/1.09 = 27.83$. Intrinsic value: $75 - 50 = 25$, time value: $2.83$.</div></details>
<details><summary>Why does the price of the option not depend on the true probability p?</summary>
<div class="ans">Because its payoff can be replicated from a share and a bond, and their prices are known today. $p$ is already contained in today's share price.</div></details>
<details><summary>What is the condition for the absence of arbitrage in the model?</summary>
<div class="ans">$d &lt; 1 + r &lt; u$, which is equivalent to $0 &lt; q &lt; 1$.</div></details>
<details><summary>On a two-step tree $q = 0.5$ and $r = 0$. What are the Arrow–Debreu prices of the three final states?</summary>
<div class="ans">$\pi_2 = 0.25$, $\pi_1 = 2\cdot0.25 = 0.5$, $\pi_0 = 0.25$. Their sum is 1, which is the discount factor for $r = 0$.</div></details>
<details><summary>When is it worth exercising an American put early?</summary>
<div class="ans">At a node where the intrinsic value ($K - S$) is larger than the value of holding on; this occurs deep in the money, at a low share price.</div></details>
</div>
</section>
`;

  // ---------- segéd: fa felépítése ----------
  function buildTree(S, u, d, R, n, K, isCall, american) {
    const q = (R - d) / (u - d), Sn = [], V = [], ex = [];
    for (let i = 0; i <= n; i++) { Sn.push([]); for (let j = 0; j <= i; j++) Sn[i].push(S * Math.pow(u, j) * Math.pow(d, i - j)); }
    const pay = s => Math.max(isCall ? s - K : K - s, 0);
    V[n] = Sn[n].map(pay); ex[n] = V[n].map(v => v > 0);
    for (let i = n - 1; i >= 0; i--) {
      V[i] = []; ex[i] = [];
      for (let j = 0; j <= i; j++) { const cont = (q * V[i + 1][j + 1] + (1 - q) * V[i + 1][j]) / R, iv = pay(Sn[i][j]);
        if (american && iv > cont + 1e-9) { V[i].push(iv); ex[i].push(true); } else { V[i].push(cont); ex[i].push(false); } }
    }
    return { q, Sn, V, ex };
  }

  // ---------- 1. Egy lépés ----------
  function vizOne(root) {
    const f = frame(root, 'One-step replication', 'Default setting: practice problem 16 (S = 50, u = 2, d = 0.5, r = 9%, one-year put, K = 75).');
    let isCall = false;
    const btns = document.createElement('div'); btns.className = 'controls';
    [['Call', true], ['Put', false]].forEach(([l, v]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { isCall = v; upd(); }); btns.appendChild(b); });
    f.ctr.before(btns);
    const S = slider(f.ctr, { label: 'Share S', min: 10, max: 200, step: 1, value: 50, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'u (up)', min: 1.05, max: 3, step: 0.05, value: 2, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'd (down)', min: 0.2, max: 0.98, step: 0.02, value: 0.5, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 10, max: 300, step: 1, value: 75, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'True p (up)', min: 0.05, max: 0.95, step: 0.05, value: 0.55, format: p0 }, upd);
    const tree = document.createElement('div'); tree.className = 'onestep'; f.plot.appendChild(tree);
    function upd() {
      btns.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', (i === 0) === isCall));
      const R = 1 + r.value, Su = S.value * u.value, Sd = S.value * d.value, pay = s => Math.max(isCall ? s - K.value : K.value - s, 0);
      const Vu = pay(Su), Vd = pay(Sd), ok = d.value < R && R < u.value;
      const q = (R - d.value) / (u.value - d.value), Dl = (Vu - Vd) / ((u.value - d.value) * S.value), B = (u.value * Vd - d.value * Vu) / ((u.value - d.value) * R), V0 = Dl * S.value + B;
      const Ep = (p.value * Vu + (1 - p.value) * Vd) / R;
      tree.innerHTML = `<div class="os-node"><b>Today</b><span>S = ${n2(S.value)}</span><span class="os-v">V = ${ok ? n2(V0) : '–'}</span></div>
        <div class="os-arrows"><span>q = ${ok ? n3(q) : '–'} · p = ${p0(p.value)}</span><span>1 − q = ${ok ? n3(1 - q) : '–'} · 1 − p = ${p0(1 - p.value)}</span></div>
        <div class="os-col"><div class="os-node"><b>Up</b><span>uS = ${n2(Su)}</span><span class="os-v">V_u = ${n2(Vu)}</span></div><div class="os-node"><b>Down</b><span>dS = ${n2(Sd)}</span><span class="os-v">V_d = ${n2(Vd)}</span></div></div>`;
      if (!ok) {
        f.out.innerHTML = '<span><b>There is arbitrage:</b> the condition d &lt; 1 + r &lt; u is violated, so the model does not give a meaningful price.</span>';
        explain(f.calc, null, [['The model is arbitrage-free only if the share earns more than the risk-free rate in the good state and less in the bad state:', String.raw`d = ${F(d.value)} < 1 + r = ${F(R, 3)} < u = ${F(u.value)} \quad\text{violated}`]]);
        return;
      }
      f.out.innerHTML = `<span>Option price: <b>${n3(V0)}</b></span><span>Δ = <b>${n3(Dl)}</b>, B = <b>${n2(B)}</b></span><span>“Priced” with the true p (wrong): ${n2(Ep)}</span>`;
      explain(f.calc, null, [
        [`The payoff of the option in the two states (${isCall ? 'call: max(S − K, 0)' : 'put: max(K − S, 0)'}):`, String.raw`V_u = ${F(Vu)}, \qquad V_d = ${F(Vd)}`],
        ['The number of shares in the replicating portfolio (delta): the difference between the two payoffs divided by the difference between the two share prices.', String.raw`\Delta = \frac{V_u - V_d}{uS - dS} = \frac{${F(Vu)} - ${F(Vd)}}{${F(Su)} - ${F(Sd)}} = ${F(Dl, 4)}`],
        [`The bond part is set so that we get exactly the payoff in the bad state too. ${B < 0 ? 'Negative, so we take a loan.' : 'Positive, so we make a deposit.'}`, String.raw`B = \frac{V_d - \Delta\,dS}{1 + r} = \frac{${F(Vd)} - ${FP(Dl, 4)}\cdot ${F(Sd)}}{${F(R, 3)}} = ${F(B)}`],
        ['The price of the option is today\'s price of the portfolio:', String.raw`V_0 = \Delta\,S + B = ${F(Dl, 4)}\cdot ${F(S.value, 0)} + ${FP(B)} = ${F(V0, 3)}`],
        ['The same with the risk-neutral probability, more briefly:', String.raw`q = \frac{1 + r - d}{u - d} = \frac{${F(R, 3)} - ${F(d.value)}}{${F(u.value)} - ${F(d.value)}} = ${F(q, 4)}, \qquad V_0 = \frac{${F(q, 4)}\cdot ${F(Vu)} + ${F(1 - q, 4)}\cdot ${F(Vd)}}{${F(R, 3)}} = ${F(V0, 3)}`],
        [`If we calculated with the true probability p = ${p0(p.value)} and discounted at r, we would get ${n2(Ep)}. This is a wrong price: against anyone who bought or sold the option at this price one could arbitrage with the replicating portfolio.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Többlépéses fa ----------
  function vizTree(root) {
    const f = frame(root, 'Binomial tree and backward induction', 'Default setting: practice problem 6 (S = 140, u = 2, d = 0.5, r = 12% per year, 2-year put, K = 210).');
    let isCall = false, american = false;
    const btns = document.createElement('div'); btns.className = 'controls';
    [['Call', () => { isCall = true; }], ['Put', () => { isCall = false; }], ['European', () => { american = false; }], ['American', () => { american = true; }]].forEach(([l, fn]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { fn(); upd(); }); btns.appendChild(b); });
    f.ctr.before(btns);
    const S = slider(f.ctr, { label: 'Share S', min: 10, max: 300, step: 1, value: 140, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'u (d = 1/u)', min: 1.05, max: 2.5, step: 0.05, value: 2, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate per step', min: 0, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 10, max: 400, step: 1, value: 210, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Number of steps', min: 1, max: 6, step: 1, value: 2, format: v => v }, upd);
    const box = document.createElement('div'); box.className = 'treebox'; f.plot.appendChild(box);
    function upd() {
      const bs_ = btns.querySelectorAll('button'); [isCall, !isCall, !american, american].forEach((v, i) => bs_[i].classList.toggle('on', v));
      const dd = 1 / u.value, R = 1 + r.value, N = n.value;
      if (!(dd < R && R < u.value)) { box.innerHTML = '<p><b>Arbitrage:</b> d &lt; 1 + r &lt; u is violated.</p>'; f.out.innerHTML = ''; explain(f.calc, null, [['Increase u or lower the interest rate.', null]]); return; }
      const t = buildTree(S.value, u.value, dd, R, N, K.value, isCall, american);
      const W = 130 * (N + 1), H = Math.max(160, 74 * (N + 1)), xs = i => 60 + i * (W - 120) / Math.max(N, 1), ys = (i, j) => H / 2 - (j - i / 2) * (H - 70) / Math.max(N, 1);
      let svg = `<svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(W * 0.75)}px;max-width:${Math.round(W * 1.15)}px" class="tree" role="img" aria-label="Binomial tree">`;
      for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) svg += `<path d="M${xs(i)} ${ys(i, j)} L${xs(i + 1)} ${ys(i + 1, j + 1)} M${xs(i)} ${ys(i, j)} L${xs(i + 1)} ${ys(i + 1, j)}" class="tr-e"/>`;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= i; j++) {
        const x = xs(i), y = ys(i, j), exn = t.ex[i][j] && (american || i === N) && t.V[i][j] > 0;
        svg += `<g class="tr-n${exn ? ' ex' : ''}"><rect x="${x - 50}" y="${y - 24}" width="100" height="48" rx="8"/><text x="${x}" y="${y - 6}" class="tr-s">S = ${n2(t.Sn[i][j])}</text><text x="${x}" y="${y + 14}" class="tr-v">V = ${n2(t.V[i][j])}</text></g>`;
      }
      box.innerHTML = svg + '</svg>';
      const eu = american ? buildTree(S.value, u.value, dd, R, N, K.value, isCall, false).V[0][0] : null;
      f.out.innerHTML = `<span>q = <b>${n4(t.q)}</b></span><span>Price of the ${american ? 'American' : 'European'} ${isCall ? 'call' : 'put'}: <b>${n3(t.V[0][0])}</b></span>${american ? `<span>European: ${n3(eu)}, early exercise premium: <b>${n3(t.V[0][0] - eu)}</b></span>` : ''}<span class="small">Highlighted node: ${american ? 'exercise is worthwhile here' : 'in the money at expiry'}</span>`;
      const i1 = N - 1, j1 = Math.max(0, Math.min(i1, Math.floor(i1 / 2)));
      const cont = (t.q * t.V[N][j1 + 1] + (1 - t.q) * t.V[N][j1]) / R;
      explain(f.calc, null, [
        ['The risk-neutral probability per step (here d = 1/u):', String.raw`q = \frac{1 + r - d}{u - d} = \frac{${F(R, 3)} - ${F(dd, 4)}}{${F(u.value)} - ${F(dd, 4)}} = ${F(t.q, 4)}`],
        [`The share prices at the end nodes at expiry are S·uʲ·dⁿ⁻ʲ, and the payoff of the option is ${isCall ? 'max(S − K, 0)' : 'max(K − S, 0)'}:`, String.raw`${t.Sn[N].map((s, j) => `${F(s)} \\to ${F(t.V[N][j])}`).reverse().join(',\\quad ')}`],
        [`One step backwards, for example at time ${i1} in the node with ${j1} up steps: the q-weighted average of the two following values, discounted.${american ? ' For an American option we compare this with immediate exercise.' : ''}`, String.raw`\frac{${F(t.q, 4)}\cdot ${F(t.V[N][j1 + 1])} + ${F(1 - t.q, 4)}\cdot ${F(t.V[N][j1])}}{${F(R, 3)}} = ${F(cont)}${american ? String.raw`,\quad \text{intrinsic value: } ${F(Math.max(isCall ? t.Sn[i1][j1] - K.value : K.value - t.Sn[i1][j1], 0))}` : ''}`],
        ['Repeating this at every node we arrive at today\'s price:', String.raw`V_0 = ${F(t.V[0][0], 3)}`],
        ...(american && !isCall ? [[t.ex.some((row, i) => i < N && row.some(Boolean)) ? 'At the highlighted non-final nodes the intrinsic value is larger than the value of holding on: there it is worth exercising the put early.' : 'In this setting early exercise is not worthwhile at any node.', null]] : []),
        ...(american && isCall ? [['Without dividends it is never worth exercising the call early, so the American and the European prices are equal.', null]] : []),
      ]);
    }
    upd();
  }

  // ---------- 3. Arrow–Debreu árak ----------
  function binom(n, k) { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; }
  function vizAD(root) {
    const f = frame(root, 'State prices and probabilities at expiry', 'The same tree as above: S = 140, u = 2, d = 0.5, r = 12%, put K = 210. You can set the number of steps and the true p.');
    const n = slider(f.ctr, { label: 'Number of steps', min: 1, max: 8, step: 1, value: 2, format: v => v }, upd);
    const p = slider(f.ctr, { label: 'True p (up)', min: 0.05, max: 0.95, step: 0.05, value: 0.65, format: p0 }, upd);
    const tbl = document.createElement('div'); f.plot.appendChild(tbl);
    function upd() {
      const S = 140, u = 2, d = 0.5, R = 1.12, K = 210, N = n.value, q = (R - d) / (u - d);
      const rows = []; for (let j = N; j >= 0; j--) { const s = S * Math.pow(u, j) * Math.pow(d, N - j), pi = binom(N, j) * Math.pow(q, j) * Math.pow(1 - q, N - j) / Math.pow(R, N), pr = binom(N, j) * Math.pow(p.value, j) * Math.pow(1 - p.value, N - j); rows.push({ j, s, pi, pr, pay: Math.max(K - s, 0) }); }
      const V0 = rows.reduce((a, r) => a + r.pi * r.pay, 0), sumPi = rows.reduce((a, r) => a + r.pi, 0), pEx = rows.filter(r => r.pay > 0).reduce((a, r) => a + r.pr, 0);
      const mx = Math.max(...rows.map(r => Math.max(r.pr, r.pi * Math.pow(R, N))));
      tbl.innerHTML = `<table class="t"><tr><th>Up steps j</th><th>S at expiry</th><th>Put payoff</th><th>AD price π_j</th><th>q-probability</th><th>True probability</th></tr>
        ${rows.map(r => `<tr><td>${r.j}</td><td>${n2(r.s)}</td><td>${n2(r.pay)}</td><td>${n4(r.pi)}</td><td>${p1(r.pi * Math.pow(R, N))}</td><td>${p1(r.pr)}</td></tr>`).join('')}</table>`;
      f.out.innerHTML = `<span>Put price: <b>${n3(V0)}</b></span><span>Σπ = ${n4(sumPi)} = 1/1.12<sup>${N}</sup></span><span>True probability of exercise: <b>${p1(pEx)}</b></span>`;
      const pos = rows.filter(r => r.pay > 0);
      explain(f.calc, null, [
        ['The AD price of a final state: the number of paths leading to it times the risk-neutral probability of one path, discounted. For example the lowest state:', String.raw`\pi_0 = \binom{${N}}{0}\frac{${F(1 - q, 4)}^{${N}}}{1.12^{${N}}} = ${F(rows[rows.length - 1].pi, 4)}`],
        ['The price of the option is the sum of the AD prices times the payoffs (only where the payoff is positive):', String.raw`V_0 = ${pos.map(r => `${F(r.pi, 4)}\\cdot ${F(r.pay)}`).join(' + ')} = ${F(V0, 3)}`],
        ['Check: the sum of the AD prices is today\'s value of a certain 1 forint.', String.raw`\sum_j \pi_j = ${F(sumPi, 4)} = \frac{1}{1.12^{${N}}}`],
        ['The true probability of exercise, however, needs the true p: the sum of the probabilities of the final states in which the put is in the money.', String.raw`P(\text{exercise}) = ${pos.map(r => F(r.pr, 4)).join(' + ')} = ${Pc(pEx, 1)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Konvergencia a BS-hez ----------
  function bs(S, K, r, T, s, call) {
    const d1 = (Math.log(S / K) + (r + s * s / 2) * T) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T);
    return call ? S * normCdf(d1) - K * Math.exp(-r * T) * normCdf(d2) : K * Math.exp(-r * T) * normCdf(-d2) - S * normCdf(-d1);
  }
  function crr(S, K, r, T, s, n, call) {
    const dt = T / n, u = Math.exp(s * Math.sqrt(dt)), d = 1 / u, R = Math.exp(r * dt), q = (R - d) / (u - d);
    let V = []; for (let j = 0; j <= n; j++) { const st = S * Math.pow(u, j) * Math.pow(d, n - j); V.push(Math.max(call ? st - K : K - st, 0)); }
    for (let i = n - 1; i >= 0; i--) { const W = []; for (let j = 0; j <= i; j++) W.push((q * V[j + 1] + (1 - q) * V[j]) / R); V = W; }
    return V[0];
  }
  function vizConv(root) {
    const f = frame(root, 'CRR price as a function of the number of steps', 'European call, S = 100, T = 1 year, log rate r. The dashed line is the Black–Scholes price. The vertical axis is zoomed in on the convergence, so the price for the first few steps may fall outside the chart.');
    const K = slider(f.ctr, { label: 'Strike K', min: 70, max: 130, step: 1, value: 100, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r (log)', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const N = slider(f.ctr, { label: 'Steps n', min: 1, max: 200, step: 1, value: 20, format: v => v }, upd);
    function upd() {
      const B = bs(100, K.value, r.value, 1, s.value, true), pts = [];
      for (let k = 1; k <= 200; k++) pts.push([k, crr(100, K.value, r.value, 1, s.value, k, true)]);
      const v = pts[N.value - 1][1], lo = Math.min(...pts.slice(4).map(q => q[1]), B), hi = Math.max(...pts.slice(4).map(q => q[1]), B);
      draw(f.plot, {
        width: 560, height: 320,
        x: { domain: [0, 200], label: 'Number of steps n', format: n0 },
        y: { domain: [lo - (hi - lo) * 0.6 - 0.05, hi + (hi - lo) * 0.6 + 0.05], label: 'Call price', format: n2 },
        legend: [{ label: 'CRR', color: C1 }, { label: 'Black–Scholes', color: C2 }],
        series: [{ type: 'line', data: pts, color: C1, name: 'CRR' }, { type: 'hline', value: B, color: C2, dash: '6 4', width: 2.5 }, { type: 'points', data: [[N.value, v]], color: C1, r: 6, name: 'Selected n' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>n = ${p[0]}<br>${n4(p[1])}`,
      });
      const dt = 1 / N.value, uu = Math.exp(s.value * Math.sqrt(dt)), q = (Math.exp(r.value * dt) - 1 / uu) / (uu - 1 / uu);
      f.out.innerHTML = `<span>CRR (n = ${N.value}): <b>${n4(v)}</b></span><span>BS: <b>${n4(B)}</b></span><span>Difference: <b>${n4(v - B)}</b></span>`;
      explain(f.calc, null, [
        [`The length of one step and the factors from the volatility (n = ${N.value}):`, String.raw`\Delta t = \frac{1}{${N.value}} = ${F(dt, 4)}, \quad u = e^{${F(s.value)}\sqrt{${F(dt, 4)}}} = ${F(uu, 4)}, \quad d = \frac{1}{u} = ${F(1 / uu, 4)}`],
        ['The risk-neutral probability with continuous compounding:', String.raw`q = \frac{e^{${F(r.value, 3)}\cdot ${F(dt, 4)}} - ${F(1 / uu, 4)}}{${F(uu, 4)} - ${F(1 / uu, 4)}} = ${F(q, 4)}`],
        ['The price obtained by backward induction on the tree and the Black–Scholes price:', String.raw`V_{\text{CRR}} = ${F(v, 4)}, \qquad c_{\text{BS}} = ${F(B, 4)}`],
        ['The choice u = e^(σ√Δt) is good because the standard deviation of the log return in one step is then σ√Δt (up to terms of smaller order), so after n steps the total standard deviation is σ√T, as in the BSM model. By the central limit theorem the sum of many small binomial steps tends to a normal distribution, so the price converges to the BS price. The zigzag comes from where the strike falls between the end nodes.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/crr'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        q: ['Risk-neutral probability (q)', 'The probability of an up step with which the expected return of the share is the risk-free rate: q = (1 + r − d)/(u − d).'],
        u: ['Up factor (u)', 'The factor by which the price is multiplied in an up step.'], d: ['Down factor (d)', 'The factor by which the price is multiplied in a down step (d < 1).'],
        Vu: ['V_u', 'The value of the option in the upper state.'], Vd: ['V_d', 'The value of the option in the lower state.'], V0: ['V_0', 'Today\'s price of the option.'],
        Delta: ['Delta (Δ)', 'The number of shares in the replicating portfolio: (V_u − V_d)/((u − d)S).'], B: ['Bond part (B)', 'The risk-free part of the replicating portfolio; negative = loan.'],
        pi: ['Arrow–Debreu price (π_j)', 'Today\'s price of the elementary security that pays HUF 1 in the given final state.'],
        dt: ['Δt', 'The length of one step in years: T/n.'], sigma: ['Volatility (σ)', 'The annual standard deviation of the log return.'],
        S: ['Share price (S)', 'Today\'s price of the underlying.'], K: ['Strike (K)', 'The buying/selling price of the option fixed in advance.'],
      },
      symbols: [
        [String.raw`V_u`, 'Vu'], [String.raw`V_d`, 'Vd'], [String.raw`V_0`, 'V0'], [String.raw`\\pi_\{?[j0-9]\}?`, 'pi'], [String.raw`\\Delta t`, 'dt'], [String.raw`\\Delta(?! t)`, 'Delta'],
        [String.raw`\\sigma`, 'sigma'], [String.raw`(?<![A-Za-z\\{_])q(?![A-Za-z_])`, 'q'], [String.raw`(?<![A-Za-z\\{_])u(?![A-Za-z_])`, 'u'], [String.raw`(?<![A-Za-z\\{_])d(?![A-Za-z_])`, 'd'],
        [String.raw`(?<![A-Za-z\\{_])B(?![A-Za-z_])`, 'B'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_])`, 'S'],
      ],
      terms: [
        ['risk-neutral', 'Risk-neutral probability', 'A probability with which the expected return of every product is the risk-free rate; this is used for pricing.'],
        ['replicating portfolio', 'Replicating portfolio', 'A portfolio of shares and bonds that gives the payoff of the option in every state.'],
        ['backward induction', 'Backward induction', 'A value computed node by node on the tree, moving backwards from expiry.'],
        ['Arrow–Debreu', 'Arrow–Debreu price', 'The price of an elementary security that pays HUF 1 in one state.'],
        ['state price', 'State price', 'Another name for the Arrow–Debreu price.'],
        ['early exercise', 'Early exercise', 'Exercising an American option before expiry.'],
        ['binomial tree', 'Binomial tree', 'A model of the price in which there are two outcomes in each step.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizOne(c.querySelector('#viz-one')); vizTree(c.querySelector('#viz-tree')); vizAD(c.querySelector('#viz-ad')); vizConv(c.querySelector('#viz-conv'));
      wireJumps(c);
    },
  };
})();
