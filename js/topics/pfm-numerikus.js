/* PFM · 8. fejezet: numerikus módszerek opcióárazáshoz. Explicit véges differencia, implicit és Crank–Nicolson-séma
   (stabilitás, Thomas-algoritmus, Rannacher-indítás, amerikai opció), Monte Carlo szóráscsökkentés (antitetikus változók,
   kontrollváltozó, fontossági mintavételezés), delta–gamma közelítés és VaR (Cornish–Fisher), valamint a Gaver–Stehfest
   numerikus Laplace-inverzió, a Black–Scholes-ár lejárat szerinti Laplace-transzformáltjával. A témakörök a tételsorból
   (Steve_extra/Tételsor.docx) származnak; a jegyzet ezeket nem tárgyalja, a kifejtés a standard szakirodalmat követi
   (Wilmott; Glasserman: Monte Carlo Methods in Financial Engineering; Stehfest 1970). A példák és ábrák sajátok.
   A BNP „Görögök, MC-árazás, numerikus BS” fejezete az alapokat adja; itt a módszerek mélyebb elemzése következik. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf, normInv, rng, normal } = KTPlot;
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
      rows: [{ name: 'Opció vevője', sub: 'ázsiai (átlagáras) call, K = 100', flows: [{ t: 0, v: -6.16, text: '−6,16 prémium' }, { t: 12, v: 4.3, text: '+4,30 = A − K' }] },
        { name: 'Opció eladója', sub: 'árjegyző, fedez', flows: [{ t: 0, v: 6.16, text: '+6,16' }, { t: 12, v: -4.3, text: '−4,30' }] }],
      caption: 'Ázsiai vételi opció havi átlagolással: a kifizetés lejáratkor (A − K)⁺, ahol A a 12 havi záróár (fixing) számtani átlaga; a példában A = 104,30. A hónapokban nincs pénzmozgás, csak árfolyam-megfigyelés. Az átlag kevésbé ingadozik, mint a záróár, ezért az ázsiai opció olcsóbb az európainál (6,16 kontra 10,45; S₀ = 100, σ = 20%, r = 5%, T = 1). A számtani átlag eloszlására nincs zárt képlet: az árat Monte Carlo-szimulációval számoljuk, és a mértani átlagos változat (amelyre van képlet) kiváló kontrollváltozó.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 8. fejezet</p>
  <h1>Numerikus módszerek: véges differenciák, szóráscsökkentés, delta–gamma, Gaver–Stehfest</h1>
  <p class="hero-lead">Zárt képlet csak a legegyszerűbb esetekben van. Az amerikai opciót, az átlagáras opciót vagy egy opciós portfólió kockázatát numerikusan számoljuk: a Black–Scholes-egyenletet rácson oldjuk meg (explicit vagy Crank–Nicolson-sémával), a várható értéket szimulációval becsüljük (és a becslés szórását okos trükkökkel csökkentjük), a portfólió értékváltozását Taylor-polinommal közelítjük, vagy a Laplace-transzformáltból numerikus inverzióval kapjuk az árat. Mindegyiknél azt nézzük, mikor működik, milyen gyorsan konvergál, és hol romlik el.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\frac{v_i^{n+1} - v_i^n}{\Delta\tau} = \mathcal{L}_h v^{n+\theta}} \qquad \htmlClass{c-prem}{\hat{C}_n = \frac{1}{n}\sum_{k=1}^{n}e^{-rT}f(S^{(k)}), \quad \mathrm{SE} = \frac{s}{\sqrt{n}}} \qquad f(t) \approx \frac{\ln 2}{t}\sum_{k=1}^{N}V_k\hat{f}\Big(\frac{k\ln 2}{t}\Big)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>θ-séma: θ = 0 explicit, ½ Crank–Nicolson, 1 implicit</span><span><i class="c-prem-bg"></i>Monte Carlo becslés és standard hibája</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-explicit"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" opacity=".35"><path d="M10 10 H110 M10 26 H110 M10 42 H110 M10 58 H110 M20 6 V62 M45 6 V62 M70 6 V62 M95 6 V62"/></g><circle cx="45" cy="42" r="4" fill="currentColor"/><circle cx="70" cy="42" r="4" fill="currentColor"/><circle cx="95" cy="42" r="4" fill="currentColor"/><circle cx="70" cy="26" r="5" fill="var(--hero-accent)"/></svg><b>1. Explicit séma</b><span>trinomiális fa, stabilitás</span></a></li>
    <li><a href="#c-cn"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" opacity=".35"><path d="M10 18 H110 M10 46 H110 M20 6 V62 M45 6 V62 M70 6 V62 M95 6 V62"/></g><circle cx="45" cy="46" r="4" fill="currentColor"/><circle cx="70" cy="46" r="4" fill="currentColor"/><circle cx="95" cy="46" r="4" fill="currentColor"/><circle cx="45" cy="18" r="4" fill="var(--hero-accent)"/><circle cx="70" cy="18" r="4" fill="var(--hero-accent)"/><circle cx="95" cy="18" r="4" fill="var(--hero-accent)"/></svg><b>2. Crank–Nicolson</b><span>tridiagonális rendszer</span></a></li>
    <li><a href="#c-mc"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 20 10, 30 60, 45 30 S 70 36, 112 33" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 36 C 25 30, 40 36, 60 33 S 90 33, 112 33" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Szóráscsökkentés</b><span>antitetikus, kontroll, IS</span></a></li>
    <li><a href="#c-dg"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 54, 70 40, 110 8" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 60 Q 60 20, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none" stroke-dasharray="5 4"/></svg><b>4. Delta–gamma</b><span>másodrendű VaR</span></a></li>
    <li><a href="#c-gs"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 30 50, 60 56, 110 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="30" cy="38" r="3" fill="currentColor"/><circle cx="50" cy="49" r="3" fill="currentColor"/><circle cx="70" cy="54" r="3" fill="currentColor"/><circle cx="90" cy="56" r="3" fill="currentColor"/></svg><b>5. Gaver–Stehfest</b><span>Laplace-inverzió</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-explicit">Explicit séma</a><a href="#c-cn">Crank–Nicolson</a><a href="#c-mc">Szóráscsökkentés</a><a href="#c-dg">Delta–gamma</a><a href="#c-gs">Gaver–Stehfest</a><a href="#c-folyamat">A gyakorlatban</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. Az alapokat (görögök, egyszerű Monte Carlo és explicit véges differencia) a BNP <a href="#/bnp/gorogok">Görögök, MC-árazás, numerikus BS</a> fejezete mutatja be; a Black–Scholes-egyenlet levezetése a <a href="#/pfm/girszanov">7. fejezetben</a> van.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Rács, háló</b><i>grid, mesh</i><p>A folytonos (idő, ár) tartomány helyett véges sok pontban számolunk: $x_i = x_{\min} + i\Delta x$, $\tau_n = n\Delta\tau$. A $v_i^n$ az ár közelítése az i-edik árponton, az n-edik időrétegen.</p></div>
  <div><b>Véges differencia</b><i>finite difference</i><p>A derivált helyett különbségi hányados: $v_x \approx \frac{v_{i+1} - v_{i-1}}{2\Delta x}$, $v_{xx} \approx \frac{v_{i+1} - 2v_i + v_{i-1}}{\Delta x^2}$. A Taylor-sorból látszik, hogy a hiba $O(\Delta x^2)$.</p></div>
  <div><b>Konzisztencia, stabilitás, konvergencia</b><i>Lax-tétel</i><p>Egy séma konzisztens, ha a lokális hiba 0-hoz tart, stabil, ha a kerekítési és közelítési hibák nem nőnek exponenciálisan a lépések során. A Lax-féle ekvivalenciatétel szerint lineáris feladatra konzisztens séma pontosan akkor konvergál, ha stabil.</p></div>
  <div><b>Explicit és implicit séma</b><i>explicit, implicit</i><p>Explicit: az új réteget közvetlenül a régiből számoljuk. Implicit: az új réteg értékei egymástól is függenek, ezért egyenletrendszert kell megoldani, cserébe a séma stabilabb.</p></div>
  <div><b>Tridiagonális mátrix</b><i>tridiagonal</i><p>Csak a főátlóban és a két mellékátlóban van nemnulla elem. Ilyen rendszer a Thomas-algoritmussal $O(M)$ lépésben megoldható (nem kell $O(M^3)$-ös általános Gauss-elimináció).</p></div>
  <div><b>Monte Carlo becslés</b><i>Monte Carlo</i><p>Egy várható érték becslése független szimulált minták átlagával. A nagy számok törvénye miatt konvergál, a CHT miatt a hibája közelítőleg normális, $\sigma/\sqrt{n}$ szórással.</p></div>
  <div><b>Standard hiba</b><i>standard error, SE</i><p>A becslés szórása: $s/\sqrt{n}$, ahol s a minta szórása. A 95%-os konfidenciaintervallum $\hat{C} \pm 1{,}96\,\mathrm{SE}$. A hiba felezéséhez négyszer annyi minta kell.</p></div>
  <div><b>Szóráscsökkentés</b><i>variance reduction</i><p>Olyan átalakítás, amely a becslés várható értékét nem változtatja, de a szórását csökkenti. Egy k-szoros szóráscsökkentés k-szor kevesebb mintát jelent ugyanakkora pontossághoz.</p></div>
  <div><b>Görögök: delta, gamma, théta</b><i>Δ, Γ, Θ</i><p>Az ár első és második deriváltja az árfolyam szerint, illetve a deriváltja az idő szerint. A delta–gamma közelítés ezekből becsli a portfólió értékváltozását.</p></div>
  <div><b>VaR</b><i>Value at Risk</i><p>Az a veszteségszint, amelyet adott időtávon csak α valószínűséggel lépünk túl (például 99%-os egynapos VaR, itt α = 1%). A portfólió értékváltozásának α-kvantilise (előjelet váltva).</p></div>
  <div><b>Laplace-transzformált</b><i>Laplace transform</i><p>$\hat{f}(\lambda) = \int_0^\infty e^{-\lambda t}f(t)\,dt$. Deriválást szorzássá alakít ($\widehat{f'} = \lambda\hat{f} - f(0)$), ezért egy időbeli differenciálegyenletből algebrai vagy közönséges differenciálegyenletet csinál.</p></div>
  <div><b>Numerikus inverzió</b><i>numerical inversion</i><p>Ha $\hat{f}$ ismert, de f nem, f értékét $\hat{f}$ néhány pontbeli értékéből számoljuk. Ez rosszul kondicionált feladat: a kis hibák felnagyítódnak.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Richard Courant, Kurt Friedrichs és Hans Lewy 1928-ban mutatták meg, hogy egy explicit differenciaséma csak akkor konvergál, ha az időlépés elég kicsi a térlépéshez képest (CFL-feltétel). John Crank és Phyllis Nicolson 1947-ben a hővezetési egyenletre adták meg a róluk elnevezett, időben másodrendű, feltétel nélkül stabil sémát; John von Neumann stabilitásvizsgálata ugyanebből az időből való. Az opcióárazásba Michael Brennan és Eduardo Schwartz hozta be a véges differenciákat 1977–78-ban, amerikai opciókra; Phelim Boyle 1977-ben a Monte Carlo-módszert. Rolf Rannacher 1984-ben javasolta a Crank–Nicolson-séma néhány implicit lépéssel való indítását a nem sima kezdeti feltétel okozta oszcillációk ellen. A Laplace-transzformált numerikus inverzióját Donald Gaver 1966-ban, valós pontokban vett értékekből oldotta meg; Harald Stehfest 1970-ben egy gyorsító súlyozással tette gyakorlatban használhatóvá, eredetileg hidrológiai feladatokra. A pénzügyben Hélyette Geman és Marc Yor 1993-as ázsiai opciós képlete tette népszerűvé a Laplace-módszereket. A delta–gamma közelítés a RiskMetrics (J. P. Morgan, 1994) után vált a VaR-számítás szabványos eszközévé.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Stabilitás előbb, pontosság utána</strong><p>Egy instabil séma értelmetlen számokat ad, bármilyen finom a rács. Az explicit séma csak $\Delta\tau \lesssim \Delta x^2/\sigma^2$ mellett stabil; az implicit és a Crank–Nicolson mindig.</p></div>
  <div class="tile t2"><strong>A Monte Carlo hibája $1/\sqrt{n}$</strong><p>Ezen a kitevőn nem lehet javítani, csak a konstanson: a szóráscsökkentés a $\sigma$-t csökkenti. Egy jó kontrollváltozó tízszeres-százszoros mintaszámot ér.</p></div>
  <div class="tile t3"><strong>Simaság számít</strong><p>Minden módszer a sima függvényeket szereti. A kifizetés törése a kötési árnál oszcillációt okoz a Crank–Nicolsonban, rontja a delta–gamma közelítést, és a Gaver–Stehfest is a sima, nem oszcilláló függvényeken működik jól.</p></div>
</div>

<details class="derive"><summary>Levezetés: az explicit séma mint trinomiális fa, és a stabilitási feltétel</summary>
<p><b>1. Az egyenlet log-árban.</b> Legyen $x = \log S$ és $\tau = T - t$ a hátralévő idő. A Black–Scholes-egyenlet ekkor állandó együtthatós lesz:</p>
$$v_\tau = \tfrac{1}{2}\sigma^2v_{xx} + \nu v_x - rv, \qquad \nu = r - \tfrac{1}{2}\sigma^2, \qquad v(0, x) = f(e^x)$$
<p><b>2. Explicit lépés.</b> Előre különbség τ-ban, centrális különbségek x-ben:</p>
$$v_i^{n+1} = p_u v_{i+1}^n + p_m v_i^n + p_d v_{i-1}^n, \quad p_{u,d} = \Delta\tau\Big(\frac{\sigma^2}{2\Delta x^2} \pm \frac{\nu}{2\Delta x}\Big), \quad p_m = 1 - \frac{\sigma^2\Delta\tau}{\Delta x^2} - r\Delta\tau$$
<p><b>3. Fa-értelmezés.</b> $p_u + p_m + p_d = 1 - r\Delta\tau \approx e^{-r\Delta\tau}$: ez egy trinomiális fa diszkontált várható értéke, ahol $p_u, p_m, p_d$ (normálva) a kockázatsemleges átmenet-valószínűségek. Az első két momentum stimmel: a várható elmozdulás $\nu\Delta\tau$, a szórásnégyzet $\sigma^2\Delta\tau$.</p>
<p><b>4. Stabilitás.</b> Ha mindhárom együttható nemnegatív, az új érték a régiek konvex kombinációja (szorozva $\le 1$-gyel), tehát a hibák nem nőnek: $\max_i|e_i^{n+1}| \le \max_i|e_i^n|$. A $p_m \ge 0$ feltétel:</p>
$$\lambda = \frac{\sigma^2\Delta\tau}{\Delta x^2} \le \frac{1}{1 + r\Delta x^2/\sigma^2} \approx 1, \qquad p_d \ge 0 \iff \Delta x \le \frac{\sigma^2}{|\nu|}$$
<p>Ha $p_m \lt 0$, a „valószínűségek” egyike negatív, és a Neumann-analízis szerint a legnagyobb frekvenciájú hibakomponens $|1 - 2\lambda| \gt 1$-szeresére nő minden lépésben, ha λ > 1: a megoldás felrobban. Ez a CFL-feltétel: a térlépés felezése négyszer annyi időlépést követel.</p>
</details>

<h3>A módszerek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A véges differenciáknál a tartományt levágjuk, és a peremen feltételt írunk elő.</b> A valódi feladat a teljes $(0, \infty)$ árfolyamtengelyen él; mi egy $[S_{\min}, S_{\max}]$ intervallumon számolunk, és a szélén a put aszimptotikus értékét adjuk meg. Ha a tartomány túl szűk, a peremhiba beszivárog; ezért vesszük ±5 szórásnyira a kötési ártól.</p>
<p><b>2. A megoldás elég sima.</b> A $O(\Delta x^2)$ és $O(\Delta\tau^2)$ hibarendek a Taylor-sorból jönnek, ami sima megoldást feltételez. A kifizetés törése a kötési árnál lejárat közelében ezt sérti; ezért kell a Rannacher-indítás, és ezért érdemes a kötési árat rácspontra tenni.</p>
<p><b>3. A Monte Carlo-minták függetlenek és azonos eloszlásúak, a kifizetésnek véges a szórása.</b> Ekkor érvényes a CHT és a $s/\sqrt{n}$ standard hiba. Az antitetikus párok egymástól nem függetlenek, ezért a szórást a páronkénti átlagokból kell becsülni.</p>
<p><b>4. A kontrollváltozó várható értéke pontosan ismert, és erősen korrelál a kifizetéssel.</b> A szóráscsökkentés mértéke $1/(1 - \rho^2)$; ha a kontroll várható értékét is becsülni kellene, az előny elveszne.</p>
<p><b>5. A fontossági mintavételezésnél a két mérték ekvivalens, és a súly szórása véges.</b> A súly a Girszanov-sűrűség; túl nagy eltolásnál a súlyok szórása robban, és a becslés rosszabb lesz.</p>
<p><b>6. A delta–gamma közelítésnél az árfolyamváltozás kicsi, és normális.</b> A Taylor-sor harmadrendű tagját elhanyagoljuk; nagy mozgásnál, lejárat közelében vagy egzotikus termékeknél ez nagy hibát okoz. A normalitás a Cornish–Fisher-korrekcióhoz kell.</p>
<p><b>7. A Gaver–Stehfest-inverzióhoz f sima és nem oszcillál, $\hat{f}$ pontosan számolható valós pontokban.</b> A módszer nagy, váltakozó előjelű súlyokat használ: a $\hat{f}$ kis hibái is felnagyítódnak, ezért kétszeres pontosságú számolásnál N ≈ 12–16 az optimum.</p>
</div>
</section>

<section class="sec" id="c-explicit">
<h2><span class="num">1</span>Az explicit véges differencia módszer</h2>
<p>A Black–Scholes-egyenletet a hátralévő idő szerint előre haladva oldjuk meg: a $\tau = 0$ rétegen a kifizetés ismert, és minden lépésben az előző rétegből számoljuk a következőt. Log-árban dolgozunk, mert ott az együtthatók állandók, és a rács a kötési ár körül egyenletesen sűrű a relatív árváltozásban.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A lépés</span>$$v_i^{n+1} = p_u v_{i+1}^n + p_m v_i^n + p_d v_{i-1}^n$$<p>Egy trinomiális fa diszkontált várható értéke. Rétegenként $O(M)$ művelet.</p></div>
  <div class="fcard"><span class="flabel">Stabilitás</span>$$\lambda = \frac{\sigma^2\Delta\tau}{\Delta x^2} \lesssim 1$$<p>Ha a térbeli felbontást duplázzuk, az időlépések számát négyszerezni kell: a teljes munka $O(M^3)$-mal nő.</p></div>
  <div class="fcard"><span class="flabel">Peremfeltételek (put)</span>$$v(\tau, x_{\min}) = Ke^{-r\tau} - e^{x_{\min}}, \quad v(\tau, x_{\max}) = 0$$<p>Mélyen pénzben a put egy határidős eladás; mélyen pénzen kívül 0. Amerikai putnál a bal perem $K - S$.</p></div>
  <div class="fcard"><span class="flabel">Amerikai opció</span>$$v_i^{n+1} = \max\big(\text{folytatási érték},\ f(S_i)\big)$$<p>Minden réteg után összevetjük a lehívási értékkel: ez a Snell-burkoló diszkrét változata (3. fejezet). Explicit sémánál pontosan a Bellman-egyenlet.</p></div>
</div>
<div class="viz" id="viz-fd"></div>
</section>

<section class="sec" id="c-cn">
<h2><span class="num">2</span>A Crank–Nicolson-módszer</h2>
<p>A θ-séma az új és a régi réteg térbeli operátorát súlyozza: $\frac{v^{n+1} - v^n}{\Delta\tau} = \theta\mathcal{L}_hv^{n+1} + (1 - \theta)\mathcal{L}_hv^n$. A $\theta = 0$ az explicit, a $\theta = 1$ a teljesen implicit, a $\theta = \tfrac{1}{2}$ a Crank–Nicolson-séma. Mivel a $\tau_{n+1/2}$ középpontra centrális, időben is másodrendű: hibája $O(\Delta x^2 + \Delta\tau^2)$, szemben az explicit és az implicit $O(\Delta x^2 + \Delta\tau)$-jával.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">Az egyenletrendszer minden rétegen</span>$$-\theta\Delta\tau\,\ell\,v_{i-1}^{n+1} + (1 - \theta\Delta\tau\,m)\,v_i^{n+1} - \theta\Delta\tau\,u\,v_{i+1}^{n+1} = v_i^n + (1 - \theta)\Delta\tau\big(\ell v_{i-1}^n + m v_i^n + u v_{i+1}^n\big)$$<p>Ahol $\ell = \frac{\sigma^2}{2\Delta x^2} - \frac{\nu}{2\Delta x}$, $m = -\frac{\sigma^2}{\Delta x^2} - r$, $u = \frac{\sigma^2}{2\Delta x^2} + \frac{\nu}{2\Delta x}$. A mátrix tridiagonális és átlósan domináns, így a Thomas-algoritmus stabilan és $O(M)$ lépésben megoldja.</p></div>
</div>
<details class="derive"><summary>Levezetés: a Thomas-algoritmus és a Crank–Nicolson feltétel nélküli stabilitása</summary>
<p><b>1. Thomas-algoritmus.</b> Az $A v_{i-1} + B v_i + C v_{i+1} = d_i$ rendszert előre elimináljuk: $c'_1 = C/B$, $d'_1 = d_1/B$, majd $c'_i = \frac{C}{B - Ac'_{i-1}}$, $d'_i = \frac{d_i - Ad'_{i-1}}{B - Ac'_{i-1}}$. Visszahelyettesítéssel $v_{M-1} = d'_{M-1}$, $v_i = d'_i - c'_iv_{i+1}$. Átlós dominancia ($|B| \ge |A| + |C|$) mellett a nevező sosem lesz 0, és a hibák nem nőnek.</p>
<p><b>2. Neumann-analízis.</b> Tegyünk egy $e^{\mathrm{i}k x_j}$ hullámot a sémába (a sodrást és r-t elhanyagolva). A második differencia sajátértéke $-\frac{4}{\Delta x^2}\sin^2\frac{k\Delta x}{2}$, így egy lépés erősítési tényezője $\lambda = \sigma^2\Delta\tau/\Delta x^2$ és $s = \sin^2(k\Delta x/2)$ mellett</p>
$$g(k) = \frac{1 - 2(1 - \theta)\lambda s}{1 + 2\theta\lambda s}$$
<p><b>3. Következtetés.</b> $\theta = 0$-nál $|g| \le 1$ csak $\lambda \le 1$ mellett ($g = 1 - 2\lambda s$, és s legfeljebb 1); r-től eltekintve ez éppen a fenti $p_m \ge 0$ feltétel. $\theta \ge 1/2$-nél $|g| \le 1$ minden λ-ra: feltétel nélkül stabil. Crank–Nicolsonnál viszont nagy λ mellett a legmagasabb frekvenciákra $g \to -1$: ezek a hibák nem csillapodnak, csak előjelet váltanak minden lépésben. Ez okozza az oszcillációt a kifizetés törésénél; az implicit lépésekkel való indítás (Rannacher) ezeket gyorsan kioltja ($\theta = 1$-nél $g \to 0$).</p>
</details>
<div class="viz" id="viz-cn"></div>
</section>

<section class="sec" id="c-mc">
<h2><span class="num">3</span>Monte Carlo és szóráscsökkentés</h2>
<p>A kockázatsemleges ár egy várható érték: $C = \mathbb{E}^Q[e^{-rT}f(S)]$. A Monte Carlo-becslés $\hat{C}_n = \frac{1}{n}\sum_k Y_k$, ahol $Y_k$ a k-adik szimulált út diszkontált kifizetése. A becslés torzítatlan, a hibája $s/\sqrt{n}$. Ez a dimenziótól független: útfüggő vagy sok mögöttes termékes opcióra ezért a Monte Carlo a természetes módszer, ahol a rács-módszerek munkaigénye exponenciálisan nőne.</p>
<div class="deal" data-deal="asian"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Antitetikus változók</span>$$\hat{C}^{AV} = \frac{1}{n}\sum_{k=1}^{n}\frac{f(Z_k) + f(-Z_k)}{2}, \qquad \mathbb{D}^2 = \frac{\sigma^2}{2n}(1 + \rho)$$<p>Minden normális mintához a tükörképét is használjuk. Ha a kifizetés monoton a zajban (mint a call), $\rho \lt 0$, és a szórás csökken. A munka kétszeres, tehát akkor éri meg, ha $\rho \lt 0$.</p></div>
  <div class="fcard"><span class="flabel">Kontrollváltozó</span>$$\hat{C}^{CV} = \overline{Y} - b\,\big(\overline{X} - \mathbb{E}X\big), \qquad b^* = \frac{\mathrm{Cov}(X, Y)}{\mathbb{D}^2X}, \quad \mathbb{D}^2 = \frac{\sigma_Y^2}{n}(1 - \rho_{XY}^2)$$<p>X egy ismert várható értékű, Y-nal erősen korreláló változó (például a mértani átlagos ázsiai opció kifizetése, vagy a diszkontált $S(T)$). $\rho = 0{,}99$ esetén ötvenszeres szóráscsökkenés.</p></div>
  <div class="fcard"><span class="flabel">Fontossági mintavételezés</span>$$\mathbb{E}^Q[Y] = \mathbb{E}^{\tilde{Q}}\Big[Y\,\frac{dQ}{d\tilde{Q}}\Big], \qquad \frac{dQ}{d\tilde{Q}} = e^{-\theta w(T) + \frac{1}{2}\theta^2T}$$<p>A zajt eltolva (Girszanov) a ritka, de fontos tartományból (mélyen pénzen kívüli opció kifizetése) is sok mintát kapunk, és a sűrűséggel visszasúlyozunk. A jó eltolás a kifizetés „súlypontjára” viszi a mintát.</p></div>
</div>
<p>További módszerek: a rétegzett mintavételezés (a normális eloszlás kvantilis-tartományaiból arányosan mintázunk), a momentumillesztés (a mintát úgy transzformáljuk, hogy átlaga és szórása pontos legyen), és a kvázi-Monte Carlo (alacsony diszkrepanciájú sorozatok, például Sobol, amelyekkel a hiba közel $1/n$ is lehet).</p>
<div class="viz" id="viz-vr"></div>
</section>

<section class="sec" id="c-dg">
<h2><span class="num">4</span>Delta–gamma közelítés és VaR</h2>
<p>Egy opciós portfólió kockázatának mérésekor sok ezer árfolyam-forgatókönyvre kellene újraárazni a portfóliót (teljes újraértékelés). Gyorsabb, ha az értékváltozást a görögökből becsüljük, Taylor-sorral:</p>
$$\Delta V \approx \Theta\,\Delta t + \Delta\cdot\Delta S + \tfrac{1}{2}\Gamma\,(\Delta S)^2$$
<p>A csak delta tagot tartalmazó (delta-normál) közelítés lineáris a normális $\Delta S$-ben, tehát normális; a gamma tag ezt torzítja: vett opciónál ($\Gamma \gt 0$) jobbra ferdít, eladott opciónál ($\Gamma \lt 0$) a veszteség oldalán vastagítja a farkat. Ezért eladott opciókra a delta-normál VaR alábecsüli a kockázatot.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Momentumok ($\Delta S \sim \mathcal{N}(0, s^2)$)</span>$$\mathbb{E}\Delta V = \Theta\Delta t + \tfrac{1}{2}\Gamma s^2, \qquad \mathbb{D}^2\Delta V = \Delta^2 s^2 + \tfrac{1}{2}\Gamma^2 s^4$$<p>Ahol $s = S\sigma\sqrt{\Delta t}$. A harmadik centrális momentum $3\Delta^2\Gamma s^4 + \Gamma^3 s^6$.</p></div>
  <div class="fcard"><span class="flabel">Cornish–Fisher-kvantilis</span>$$z_{CF} = z_\alpha + \frac{z_\alpha^2 - 1}{6}\,\gamma_1, \qquad \mathrm{VaR}_\alpha = -\big(\mathbb{E}\Delta V + z_{CF}\,\mathbb{D}\Delta V\big)$$<p>A normális kvantilis korrekciója a $\gamma_1$ ferdeséggel. Kis ferdeségnél pontos, nagy gammánál pontatlan: akkor szimuláció kell (delta–gamma Monte Carlo).</p></div>
  <div class="fcard"><span class="flabel">Mikor romlik el?</span>$$\big|\Delta S\big| \gg \text{a gamma változásának skálája}$$<p>Lejárat közelében, pénzben lévő opciónál a gamma hirtelen változik, és a harmadrendű tag (speed) nem hanyagolható el. Ugyanez igaz digitális és korlátos opciókra.</p></div>
</div>
<div class="viz" id="viz-dg"></div>
</section>

<section class="sec" id="c-gs">
<h2><span class="num">5</span>A Gaver–Stehfest-algoritmus</h2>
<p>Sok pénzügyi feladatnak a lejárat (vagy az idő) szerinti Laplace-transzformáltja egyszerűbb, mint maga a megoldás: az ázsiai opció (Geman–Yor), a korlátos és visszatekintő opciók, vagy a lent látható európai call. A transzformáltból az eredeti függvényt a Bromwich-integrál adná (komplex integrál), a Gaver–Stehfest-módszer viszont csak valós pontokban vett értékeket használ.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Post–Widder és Gaver</span>$$f(t) = \lim_{n\to\infty}\frac{(-1)^n}{n!}\Big(\frac{n}{t}\Big)^{n+1}\hat{f}^{(n)}\Big(\frac{n}{t}\Big)$$<p>Gaver ezt véges differenciákkal közelítette: a $\hat{f}(k\ln 2/t)$ értékekből képzett $f_n(t)$ sorozat f(t)-hez tart, de lassan, $O(1/n)$ hibával.</p></div>
  <div class="fcard"><span class="flabel">Stehfest gyorsítása</span>$$f(t) \approx \frac{\ln 2}{t}\sum_{k=1}^{N}V_k\,\hat{f}\Big(\frac{k\ln 2}{t}\Big)$$<p>A $V_k$ súlyok a Gaver-sorozat Salzer-féle extrapolációjából jönnek; csak N-től függenek (N páros), $\sum_k V_k = 0$, és nagyok, váltakozó előjelűek.</p></div>
  <div class="fcard"><span class="flabel">A súlyok</span>$$V_k = (-1)^{k + \frac{N}{2}}\sum_{j=\lfloor\frac{k+1}{2}\rfloor}^{\min(k, \frac{N}{2})}\frac{j^{N/2}(2j)!}{(\frac{N}{2} - j)!\,j!\,(j-1)!\,(k-j)!\,(2j-k)!}$$<p>N = 14-nél a legnagyobb $|V_k|$ nagyságrendje $10^{8}$; N súly használatához körülbelül $1.1N$ jegy pontosságú számolás kell, ezért kétszeres pontosságnál (16 jegy) N ≈ 14–16 az optimum.</p></div>
</div>
<details class="derive"><summary>Levezetés: a Black–Scholes call Laplace-transzformáltja a lejárat szerint</summary>
<p><b>1. A transzformált egyenlet.</b> A hátralévő idő szerint a call ára $v_\tau = \tfrac{1}{2}\sigma^2s^2v_{ss} + rsv_s - rv$, $v(0, s) = (s - K)^+$. Legyen $\hat{v}(\lambda, s) = \int_0^\infty e^{-\lambda\tau}v(\tau, s)\,d\tau$. A $\widehat{v_\tau} = \lambda\hat{v} - v(0, s)$ szabállyal közönséges differenciálegyenletet kapunk s-ben:</p>
$$\tfrac{1}{2}\sigma^2s^2\hat{v}'' + rs\hat{v}' - (r + \lambda)\hat{v} = -(s - K)^+$$
<p><b>2. Homogén megoldások.</b> $s^\gamma$ alakban keresve $\tfrac{1}{2}\sigma^2\gamma(\gamma - 1) + r\gamma - (r + \lambda) = 0$, két gyök: $\gamma_+ \gt 1$ és $\gamma_- \lt 0$.</p>
<p><b>3. Partikuláris megoldás.</b> $s \gt K$-ra $\hat{v}_p = \frac{s}{\lambda} - \frac{K}{r + \lambda}$ (behelyettesítve: $rs/\lambda - (r + \lambda)(s/\lambda - K/(r + \lambda)) = -(s - K)$), $s \lt K$-ra 0.</p>
<p><b>4. Illesztés.</b> A 0-ban korlátos és a végtelenben lineárisan növő megoldás $\hat{v} = A s^{\gamma_+}$ ($s \lt K$) és $\hat{v} = \frac{s}{\lambda} - \frac{K}{r + \lambda} + B s^{\gamma_-}$ ($s \gt K$). A és B a K-beli folytonosságból és a derivált folytonosságából jön (két lineáris egyenlet). Így $\hat{v}$ zárt alakú, és a Gaver–Stehfest-inverzió visszaadja a BS-árat; az alábbi ábrán ezt ellenőrizzük.</p>
</details>
<div class="viz" id="viz-gs"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">6</span>Hogyan választ módszert egy árazó csapat?</h2>
<ol class="steps">
  <li><span class="who">Kvant elemző</span><b>A termék és a modell.</b> Megnézi, hány kockázati tényező van (egy részvény, kosár, kamat), útfüggő-e a kifizetés, és lehet-e korábban lehívni. Kalibrálja a modellt a piaci árakra (implikált volatilitás).</li>
  <li><span class="who">Kvant elemző</span><b>Módszerválasztás.</b> Egy-két tényező és korai lehívás: véges differencia (Crank–Nicolson, Rannacher-indítással, a kötési ár rácsponton). Útfüggő vagy sok tényező: Monte Carlo szóráscsökkentéssel (amerikai esetben Longstaff–Schwartz-regresszióval). Ha a transzformált zárt alakú: Laplace- vagy Fourier-inverzió.</li>
  <li><span class="who">Modellvalidáció</span><b>Konvergenciateszt.</b> A rácsot vagy a mintaszámot többször duplázza, és ellenőrzi, hogy az ár a várt ütemben stabilizálódik; összeveti egy független módszerrel vagy egy zárt képletes határesettel.</li>
  <li><span class="who">Kereskedési rendszer</span><b>Görögök.</b> A deltát és a gammát a rácsból differenciákkal, a Monte Carlóból ugyanazokkal a véletlen számokkal (közös véletlen számok) vagy pályamenti deriválttal számolja, hogy a becslés zaja ne nyomja el a különbséget.</li>
  <li><span class="who">Kockázatkezelés</span><b>VaR.</b> A napi kockázatjelentéshez a görögökből delta–gamma közelítést használ, a nagy, nemlineáris pozíciókra (és stresszforgatókönyvekre) teljes újraértékelést.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A finomabb rács mindig pontosabb.</b><p class="ok">✓ Explicit sémánál csak akkor, ha az időlépést is arányosan ($\Delta\tau \propto \Delta x^2$) csökkentjük; különben a séma instabil lesz és felrobban.</p></div>
  <div class="bad"><b>✗ A Crank–Nicolson feltétel nélkül stabil, tehát mindig jó eredményt ad.</b><p class="ok">✓ Stabil, de nagy $\Delta\tau/\Delta x^2$ mellett a nem sima kifizetésnél oszcillál (főleg a delta és a gamma); Rannacher-indítás kell.</p></div>
  <div class="bad"><b>✗ Az implicit séma pontosabb, mint a Crank–Nicolson, mert „jobban” stabil.</b><p class="ok">✓ Az implicit időben csak elsőrendű; a Crank–Nicolson másodrendű. Az implicitnek a csillapítás az előnye, nem a pontosság.</p></div>
  <div class="bad"><b>✗ A Monte Carlo-hiba 1/n-nel csökken.</b><p class="ok">✓ $1/\sqrt{n}$-nel. Tízszer pontosabb becsléshez százszor több minta kell, ezért ér sokat a szóráscsökkentés.</p></div>
  <div class="bad"><b>✗ Antitetikus változóknál a 2n kifizetést független mintaként kezeljük.</b><p class="ok">✓ A párok korreláltak; a standard hibát a páronkénti átlagokból (n darab) kell számolni.</p></div>
  <div class="bad"><b>✗ A fontossági mintavételezésnél minél nagyobb az eltolás, annál jobb.</b><p class="ok">✓ Túl nagy eltolásnál a súlyok szórása robban, és a becslés rosszabb lesz, mint a sima Monte Carlo.</p></div>
  <div class="bad"><b>✗ A delta-normál VaR eladott opciókra is megfelelő.</b><p class="ok">✓ Negatív gammánál alábecsüli a veszteséget; legalább delta–gammát vagy teljes újraértékelést kell használni.</p></div>
  <div class="bad"><b>✗ A Gaver–Stehfest pontosabb lesz, ha N-t növeljük.</b><p class="ok">✓ Egy pontig. A nagy, váltakozó előjelű súlyok miatt a kerekítési hiba N-nel exponenciálisan nő; kétszeres pontosságnál N ≈ 14–16 után romlik. Oszcilláló függvényre (például sin t) eleve rossz.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Írd fel az explicit sémát a log-ár szerinti BS-egyenletre! Mi a stabilitási feltétel, és mi köze a trinomiális fához?</summary>
<div class="ans">$v_i^{n+1} = p_uv_{i+1}^n + p_mv_i^n + p_dv_{i-1}^n$, $p_{u,d} = \Delta\tau(\sigma^2/(2\Delta x^2) \pm \nu/(2\Delta x))$, $p_m = 1 - \sigma^2\Delta\tau/\Delta x^2 - r\Delta\tau$. Stabil, ha mindhárom nemnegatív: $\sigma^2\Delta\tau/\Delta x^2 \lesssim 1$ és $\Delta x \le \sigma^2/|\nu|$. Ekkor ez egy trinomiális fa diszkontált várható értéke.</div></details>
<details><summary>Miért feltétel nélkül stabil a Crank–Nicolson-séma, és miért oszcillálhat mégis?</summary>
<div class="ans">Az erősítési tényező $g = (1 - \lambda s)/(1 + \lambda s)$, ami minden $\lambda \gt 0$-ra $[-1, 1]$-ben van. Nagy λ-nál a magas frekvenciákra $g \approx -1$: nem csillapodnak, csak előjelet váltanak; a kifizetés törése ilyen frekvenciákat tartalmaz, ezért oszcillál a delta/gamma. Néhány implicit kezdőlépés (Rannacher) kioltja őket.</div></details>
<details><summary>Írd le a Thomas-algoritmust! Mekkora a műveletigénye?</summary>
<div class="ans">Előre elimináció: $c'_i = C/(B - Ac'_{i-1})$, $d'_i = (d_i - Ad'_{i-1})/(B - Ac'_{i-1})$; visszahelyettesítés: $v_i = d'_i - c'_iv_{i+1}$. $O(M)$ művelet rétegenként; átlós dominancia mellett stabil.</div></details>
<details><summary>Hogyan kezeljük az amerikai putot véges differenciával?</summary>
<div class="ans">Minden időréteg után $v_i = \max(v_i, K - S_i)$ (explicitnél ez pontosan a dinamikus programozás). Implicit/CN sémánál ez közelítés; a pontos diszkrét megoldást a projektált SOR vagy egy lineáris komplementaritási feladat megoldásával kapjuk. A bal perem $K - S_{\min}$.</div></details>
<details><summary>Mennyi az antitetikus becslés szórása, és mikor éri meg?</summary>
<div class="ans">$\mathbb{D}^2 = \frac{\sigma^2}{2n}(1 + \rho)$, ahol ρ a $f(Z)$ és $f(-Z)$ korrelációja (n pár, 2n kifizetés). Ugyanannyi munkával (2n sima mintával) a szórásnégyzet $\sigma^2/(2n)$, tehát akkor éri meg, ha $\rho \lt 0$; monoton kifizetésnél ez teljesül.</div></details>
<details><summary>Vezesd le az optimális kontrollváltozó-együtthatót és a szóráscsökkenést!</summary>
<div class="ans">$\mathbb{D}^2(Y - b(X - \mathbb{E}X)) = \sigma_Y^2 - 2b\,\mathrm{Cov}(X, Y) + b^2\sigma_X^2$; b szerint minimalizálva $b^* = \mathrm{Cov}/\sigma_X^2$, a minimum $\sigma_Y^2(1 - \rho^2)$.</div></details>
<details><summary>Hogyan működik a fontossági mintavételezés egy mélyen pénzen kívüli callnál?</summary>
<div class="ans">A Wiener-folyamatot θ-val eltoljuk, hogy $S(T)$ a kötési ár környékén legyen ($\theta = (\log(K/S_0) - (r - \sigma^2/2)T)/(\sigma T)$), és minden kifizetést a $e^{-\theta w(T) + \theta^2T/2}$ sűrűséggel súlyozunk (w(T) az eltolt mintából). A becslés torzítatlan marad, a szórás nagyságrendekkel csökkenhet.</div></details>
<details><summary>Írd fel a delta–gamma közelítést, és mutasd meg, miért alábecsüli a delta-normál VaR egy eladott opció kockázatát!</summary>
<div class="ans">$\Delta V \approx \Theta\Delta t + \Delta\cdot\Delta S + \frac{1}{2}\Gamma\Delta S^2$. Eladott opciónál $\Gamma \lt 0$: a $\frac{1}{2}\Gamma\Delta S^2$ tag mindkét irányú nagy mozgásnál veszteség, ezért a veszteségoldali farok vastagabb, mint a lineáris (normális) közelítésé.</div></details>
<details><summary>Írd fel a Gaver–Stehfest-formulát! Miért nem érdemes N-t túl nagyra választani?</summary>
<div class="ans">$f(t) \approx \frac{\ln 2}{t}\sum_{k=1}^NV_k\hat{f}(k\ln 2/t)$. A $V_k$ súlyok nagyok és váltakozó előjelűek ($\sum V_k = 0$), ezért a kerekítési hibák felnagyítódnak; kétszeres pontosságnál N ≈ 14–16 felett a hiba újra nő.</div></details>
<details><summary>Milyen közönséges differenciálegyenletet old meg a call árának lejárat szerinti Laplace-transzformáltja?</summary>
<div class="ans">$\frac{1}{2}\sigma^2s^2\hat{v}'' + rs\hat{v}' - (r + \lambda)\hat{v} = -(s - K)^+$; megoldása $As^{\gamma_+}$ ($s \lt K$) és $s/\lambda - K/(r + \lambda) + Bs^{\gamma_-}$ ($s \gt K$), A és B a K-beli $C^1$-illesztésből.</div></details>
</div>
</section>
`;

  // ---------- 1. Véges differencia: explicit / implicit / CN ----------
  function vizFD(root) {
    const f = frame(root, 'A BS-egyenlet megoldása rácson: explicit, implicit és Crank–Nicolson-séma', 'Put opció, K = 100, T = 1, r = 5%. Bal oldalon a numerikus ár (rózsaszín pontok) a pontos európai BS-ár, illetve amerikai esetben egy nagyon finom Crank–Nicolson-referencia (kék) és a kifizetés (szürke) mellett. Jobb oldalon a hiba (numerikus − referencia) az árfolyam függvényében. Állítsd az explicit sémát kevés időlépésre: λ > 1 felett a megoldás felrobban.');
    let meth = 0, amer = 0, refCache = {};
    modeButtons(f, ['Explicit', 'Implicit', 'Crank–Nicolson'], i => { meth = i; upd(); });
    modeButtons(f, ['Európai put', 'Amerikai put'], i => { amer = i; upd(); });
    const sM = slider(f.ctr, { label: 'Árpontok száma M', min: 20, max: 300, step: 10, value: 100, format: n0 }, upd);
    const sN = slider(f.ctr, { label: 'Időlépések száma N', min: 5, max: 1000, step: 5, value: 100, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatilitás σ', min: 0.1, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const [L, R] = twin(f);
    const K = 100, T = 1, r = 0.05;
    function ref(sig, S) { if (!amer) return bs(S, K, sig, r, T).put; const k = 'a' + sig; if (!refCache[k]) refCache[k] = fdSolve({ method: 2, M: 1200, N: 1200, sig, r, K, T, amer: true, rann: true }); return interp(refCache[k], S); }
    function upd() {
      const M = sM.value, N = sN.value, sig = sS.value, R0 = fdSolve({ method: meth, M, N, sig, r, K, T, amer: !!amer, rann: false });
      const pts = [], err = [], exact = [], pay = []; let maxErr = 0;
      for (let i = 0; i <= M; i++) { const S = Math.exp(R0.x[i]); if (S < 50 || S > 160) continue; const e = ref(sig, S); pts.push([S, R0.v[i]]); err.push([S, R0.v[i] - e]); maxErr = Math.max(maxErr, Math.abs(R0.v[i] - e)); }
      for (let S = 50; S <= 160; S += 1) { exact.push([S, ref(sig, S)]); pay.push([S, Math.max(K - S, 0)]); }
      const unstable = R0.blew || maxErr > 5;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [50, 160], label: 'S', format: n0, ticks: 6 }, y: { domain: [-2, 52], label: 'Put ára', format: n0 },
        legend: [{ label: amer ? 'referencia (finom CN)' : 'pontos BS', color: C1 }, { label: 'rács', color: C2 }, { label: 'kifizetés', color: MUTED }],
        series: [{ type: 'line', data: pay, color: MUTED, width: 1.2, dash: '3 4', hover: false }, { type: 'line', data: exact, color: C1, width: 2.4 }, { type: 'points', data: pts.map(p => [p[0], Math.max(-2, Math.min(52, p[1]))]), color: C2, r: M > 150 ? 2 : 3, ring: false }], tooltip: p => `S = ${n1(p[0])}: ${n3(p[1])}` });
      const em = unstable ? 5 : Math.max(1e-3, maxErr) * 1.25;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [50, 160], label: 'S', format: n0, ticks: 6 }, y: { domain: [-em, em], label: 'Hiba', format: em < 0.01 ? n4 : em < 0.1 ? n3 : n2 },
        legend: [{ label: 'numerikus − referencia', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'vline', value: K, color: C4, dash: '4 4' }, { type: 'line', data: err.map(p => [p[0], Math.max(-em, Math.min(em, p[1]))]), color: C2, width: 2 }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      const vK = interp(R0, K), eK = vK - ref(sig, K), pm = 1 + R0.dt * R0.mid, pu = R0.dt * R0.up, pd = R0.dt * R0.lo;
      f.out.innerHTML = `<span>Δx = <b>${n4(R0.dx)}</b>, Δτ = <b>${n4(R0.dt)}</b></span><span>λ = σ²Δτ/Δx² = <b>${n3(R0.lam)}</b>${meth === 0 ? (pm < 0 ? ' <b>(p_m < 0: instabil)</b>' : ' (stabil)') : ''}</span><span>v(S = K) = <b>${unstable ? '—' : n4(vK)}</b>, hiba: <b>${unstable ? 'felrobbant' : n4(eK)}</b></span>`;
      const i0 = Math.round((Math.log(K) - R0.g.xmin) / R0.dx), xs = i => Math.exp(R0.g.xmin + i * R0.dx);
      const v0 = i => Math.max(K - xs(i), 0), first = pu * v0(i0 + 1) + pm * v0(i0) + pd * v0(i0 - 1);
      const steps = [
        ['A rács log-árban: \\(x = \\log S\\), ±5 szórásnyi tartomány a kötési ár körül; a kötési ár rácspont.', String.raw`\Delta x = \frac{x_{\max} - x_{\min}}{M} = \frac{${F(R0.g.xmax - R0.g.xmin, 3)}}{${M}} = ${F(R0.dx, 4)}, \qquad \Delta\tau = \frac{T}{N} = ${F(R0.dt, 5)}, \qquad \lambda = \frac{\sigma^2\Delta\tau}{\Delta x^2} = ${F(R0.lam, 3)}`],
        ['A térbeli operátor együtthatói (\\(\\nu = r - \\sigma^2/2\\)), és az explicit lépés „valószínűségei”:', String.raw`p_u = ${F(pu, 4)}, \quad p_m = 1 - \lambda - r\Delta\tau = ${F(pm, 4)}, \quad p_d = ${F(pd, 4)}, \qquad p_u + p_m + p_d = ${F(pu + pm + pd, 5)} \approx e^{-r\Delta\tau}`],
      ];
      if (meth === 0) steps.push(['Az első lépés a kötési árnál, a kifizetésből: a három szomszéd súlyozott összege.', String.raw`v_{K}^{1} = ${F(pu, 4)}\cdot ${F(v0(i0 + 1), 3)} + ${F(pm, 4)}\cdot ${F(v0(i0), 3)} + ${F(pd, 4)}\cdot ${F(v0(i0 - 1), 3)} = ${F(first, 4)}`],
        [pm < 0 ? 'Itt \\(p_m \\lt 0\\): a séma nem konvex kombináció, a legmagasabb frekvenciájú hiba minden lépésben \\(|1 - 2\\lambda| \\gt 1\\)-szeresére nő, és a megoldás felrobban. Növeld N-et, vagy csökkentsd M-et!' : 'Itt minden együttható nemnegatív: a séma egy trinomiális fa, a hibák nem nőnek. Ha M-et duplázod, N-et négyszerezni kell, hogy λ ne nőjön.', null]);
      else steps.push(['Implicit sémában minden rétegen tridiagonális rendszert oldunk meg (Thomas-algoritmus). Az átlós elem és a mellékátlók:', String.raw`B = 1 - \theta\Delta\tau\,m = ${F(1 - (meth === 1 ? 1 : 0.5) * R0.dt * R0.mid, 4)}, \quad A = -\theta\Delta\tau\,\ell = ${F(-(meth === 1 ? 1 : 0.5) * pd, 4)}, \quad C = -\theta\Delta\tau\,u = ${F(-(meth === 1 ? 1 : 0.5) * pu, 4)}`],
        [`A mátrix átlósan domináns (\\(|B| \\ge |A| + |C|\\)), így bármekkora λ mellett stabil. ${meth === 1 ? 'Az implicit séma időben csak elsőrendű: nagy Δτ-nál a hiba ezért nagyobb, mint a Crank–Nicolsonnál.' : 'A Crank–Nicolson időben másodrendű; a kifizetés törésénél nagy λ mellett kis oszcilláció lehet (lásd a következő ábrát).'}`, null]);
      if (!unstable) steps.push(['Az ár a kötési árnál, és a hiba:', String.raw`v(S = K) = ${F(vK, 4)}, \qquad \text{hiba} = ${F(eK, 4)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Konvergencia és a Crank–Nicolson oszcillációja ----------
  function vizCN(root) {
    const f = frame(root, 'Konvergenciarend, és a Crank–Nicolson oszcillációja a kötési árnál', 'Bal oldalon az európai put árának hibája az S = K pontban, a térbeli felbontás duplázásával (log₂ skálán): explicit (λ = 0,4 mellett, tehát N ∝ M²), implicit és Crank–Nicolson (N = M). Jobb oldalon a delta (∂v/∂S) a kötési ár körül, Crank–Nicolsonnal M = 400 árponton és kevés időlépéssel: rózsaszín az indítás nélküli, zöld a Rannacher-indítással (az első lépés helyett négy fél lépés implicit sémával) számolt delta, kék a pontos.');
    let cache = {};
    const sS = slider(f.ctr, { label: 'Volatilitás σ', min: 0.1, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Időlépések (jobb ábra) N', min: 4, max: 80, step: 2, value: 10, format: n0 }, upd);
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
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [Math.log2(25) - 0.2, Math.log2(800) + 0.2], label: 'log₂ M', format: n1, ticks: 5 }, y: { domain: [Math.floor(Math.min(...ys)) - 0.5, Math.ceil(Math.max(...ys)) + 0.5], label: 'log₂ |hiba|', format: n1 },
        legend: [{ label: 'explicit', color: C4 }, { label: 'implicit (N = M)', color: C3 }, { label: 'Crank–Nicolson (N = M)', color: C2 }],
        series: [{ type: 'line', data: cv.ex, color: C4, width: 2.2 }, { type: 'points', data: cv.ex, color: C4, r: 3.5 }, { type: 'line', data: cv.im, color: C3, width: 2.2 }, { type: 'points', data: cv.im, color: C3, r: 3.5 }, { type: 'line', data: cv.cn, color: C2, width: 2.2 }, { type: 'points', data: cv.cn, color: C2, r: 3.5 }], tooltip: p => `log₂M = ${n2(p[0])}: 2^${n2(p[1])}` });
      const M = 400, A = fdSolve({ method: 2, M, N, sig, r, K, T, rann: false }), B = fdSolve({ method: 2, M, N, sig, r, K, T, rann: true });
      const dl = (Rr) => { const d = []; for (let i = 1; i < M; i++) { const S = Math.exp(Rr.x[i]); if (S < 75 || S > 130) continue; d.push([S, (Rr.v[i + 1] - Rr.v[i - 1]) / (Math.exp(Rr.x[i + 1]) - Math.exp(Rr.x[i - 1]))]); } return d; };
      const dA = dl(A), dB = dl(B), dE = []; for (let S = 75; S <= 130; S += 0.5) dE.push([S, bs(S, K, sig, r, T).Dp]);
      const ys2 = [...dA, ...dB, ...dE].map(p => p[1]), lo = Math.min(...ys2), hi = Math.max(...ys2), pad = (hi - lo) * 0.1;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [75, 130], label: 'S', format: n0, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'Delta', format: n2 },
        legend: [{ label: 'pontos', color: C1 }, { label: 'CN', color: C2 }, { label: 'CN + Rannacher', color: C3 }],
        series: [{ type: 'line', data: dE, color: C1, width: 2.4 }, { type: 'line', data: dA, color: C2, width: 1.8 }, { type: 'line', data: dB, color: C3, width: 2, dash: '6 4' }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      const sE = slope(cv.ex), sI = slope(cv.im), sC = slope(cv.cn), maxOsc = Math.max(...dA.map((p, i) => Math.abs(p[1] - bs(p[0], K, sig, r, T).Dp))), maxR = Math.max(...dB.map(p => Math.abs(p[1] - bs(p[0], K, sig, r, T).Dp)));
      f.out.innerHTML = `<span>meredekség: explicit <b>${n2(sE)}</b>, implicit <b>${n2(sI)}</b>, CN <b>${n2(sC)}</b></span><span>delta max. hibája: CN <b>${n4(maxOsc)}</b>, Rannacher <b>${n4(maxR)}</b></span><span>λ (jobb ábra) = <b>${n0(A.lam)}</b></span>`;
      explain(f.calc, null, [
        ['A hiba a térlépés függvényében \\(C\\,\\Delta x^p\\); log-skálán egyenes, meredeksége −p. A becsült rendek (M duplázásakor a hiba \\(2^{-p}\\)-szeresére csökken):', String.raw`p_{\text{explicit}} \approx ${F(-sE, 2)}, \qquad p_{\text{implicit}} \approx ${F(-sI, 2)}, \qquad p_{\text{CN}} \approx ${F(-sC, 2)}`],
        ['Az explicit sémánál \\(\\Delta\\tau \\propto \\Delta x^2\\), ezért a teljes hiba \\(O(\\Delta x^2)\\), de a legfinomabb rácson ehhez ' + n0(Math.ceil(sig * sig * T / (0.4 * ((fdGrid(sig, T, K).xmax - fdGrid(sig, T, K).xmin) / 800) ** 2))) + ' időlépés kell. Az implicit sémánál \\(N = M\\) mellett az időbeli \\(O(\\Delta\\tau)\\) hiba dominál, ezért a rend ≈ 1. A Crank–Nicolson \\(N = M\\) mellett is másodrendű.', null],
        [`A jobb ábrán \\(\\lambda = \\sigma^2\\Delta\\tau/\\Delta x^2 = ${n0(A.lam)}\\) nagyon nagy. A Crank–Nicolson erősítési tényezője a legmagasabb frekvenciákon ≈ −1, a kifizetés törése ilyen komponenseket tartalmaz, ezek nem csillapodnak: a delta a kötési ár körül fűrészfogas (max. hiba ${n4(maxOsc)}).`, String.raw`g = \frac{1 - \lambda s}{1 + \lambda s} \to -1 \quad (\lambda s \to \infty)`],
        [`Rannacher-indítás: az első Crank–Nicolson-lépés helyett négy fél hosszú implicit lépés. Az implicit séma erősítési tényezője a magas frekvenciákon ≈ 0, így a zaj eltűnik, utána a CN már sima adaton dolgozik (max. hiba ${n4(maxR)}), és a másodrendű pontosság megmarad.`, String.raw`g_{\text{implicit}} = \frac{1}{1 + 2\lambda s} \to 0`],
      ]);
    }
    upd();
  }

  // ---------- 3. Szóráscsökkentés ----------
  function vizVR(root) {
    const f = frame(root, 'Szóráscsökkentés: ugyanaz a becslés, sokkal kisebb hibával', 'Bal oldalon a sima Monte Carlo-becslés (kék) és a kiválasztott módszer (rózsaszín) a mintaszám függvényében, ±1,96 standard hibás sávval, és a referenciaérték (sárga). Jobb oldalon a négy módszer standard hibája ugyanannyi szimulált úttal. S₀ = 100, σ = 20%, r = 5%, T = 1; az ázsiai opció 12 havi átlagot használ.');
    let prod = 0, meth = 2, refC = {};
    modeButtons(f, ['Európai call', 'Ázsiai (számtani átlagos) call'], i => { prod = i; upd(); });
    modeButtons(f, ['Antitetikus', 'Kontrollváltozó', 'Fontossági mintavétel'], i => { meth = i + 1; upd(); }, 1);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 80, max: 180, step: 5, value: 100, format: n0 }, upd);
    const sN = slider(f.ctr, { label: 'Utak száma n', min: 1000, max: 20000, step: 1000, value: 5000, format: n0 }, upd);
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
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, n], label: 'utak száma', format: n0, ticks: 5 }, y: { domain: [Math.max(0, lo - pad), hi + pad], label: 'Becsült ár', format: hi < 1 ? n3 : n2 },
        legend: [{ label: 'sima MC', color: C1 }, { label: ['', 'antitetikus', 'kontrollváltozó', 'fontossági'][meth], color: C2 }, { label: 'referencia', color: C4 }],
        series: band(pl, C1, 45).concat(band(sel, C2, 60), [{ type: 'hline', value: ref, color: C4, width: 1.8, dash: '5 4' }, { type: 'line', data: pl.run.map(q => [q[0], q[1]]), color: C1, width: 2 }, { type: 'line', data: sel.run.map(q => [q[0], q[1]]), color: C2, width: 2.2 }]), tooltip: p => `n = ${n0(p[0])}: ${n4(p[1])}` });
      const names = ['sima', 'antitetikus', 'kontroll', 'fontossági'], cols = [C1, C2, C3, C4];
      const bars = res.map((rr, i) => ({ type: 'segment', from: [2 * i, 0], to: [2 * i, rr.se], color: cols[i], width: 34 }));
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 7], label: 'módszer', format: v => (Math.abs(v / 2 - Math.round(v / 2)) < 1e-9 && names[v / 2]) || '', ticks: 4 }, y: { domain: [0, Math.max(...res.map(q => q.se)) * 1.2 + 1e-6], label: 'Standard hiba', format: n4 },
        legend: names.map((nm, i) => ({ label: nm, color: cols[i] })), series: bars.concat([{ type: 'points', data: res.map((rr, i) => [2 * i, rr.se]), color: 'var(--text-primary)', r: 3 }]), tooltip: p => `${names[Math.round(p[0] / 2)] || ''}: ${n4(p[1])}` });
      const fac = rr => (pl.se / rr.se) ** 2;
      f.out.innerHTML = `<span>referencia: <b>${n4(ref)}</b></span><span>sima: <b>${n4(pl.est)}</b> ± ${n4(1.96 * pl.se)}</span><span>${names[meth]}: <b>${n4(sel.est)}</b> ± ${n4(1.96 * sel.se)}</span><span>szórásnégyzet-csökkenés: <b>${n1(fac(sel))}×</b></span>`;
      const steps = [['A sima becslés: n út diszkontált kifizetésének átlaga és standard hibája.', String.raw`\hat{C} = ${F(pl.est, 4)}, \qquad \mathrm{SE} = \frac{s}{\sqrt{n}} = ${F(pl.se, 4)}, \qquad 95\%: [${F(pl.est - 1.96 * pl.se, 3)};\ ${F(pl.est + 1.96 * pl.se, 3)}]`]];
      if (meth === 1) steps.push(['Antitetikus párok: \\(n/2\\) normális vektort és a tükörképüket használjuk (ugyanannyi út). A standard hibát a párátlagokból számoljuk:', String.raw`\hat{C}^{AV} = ${F(sel.est, 4)}, \qquad \mathrm{SE} = ${F(sel.se, 4)}, \qquad \frac{\mathrm{SE}_{\text{sima}}^2}{\mathrm{SE}_{AV}^2} = ${F(fac(sel), 2)}`],
        ['A javulás forrása a pár két tagjának negatív korrelációja; mélyen pénzen kívüli opciónál (nagy K) a kifizetés legtöbbször 0 mindkét tagban, ezért ott alig segít.', null]);
      if (meth === 2) steps.push([prod === 0 ? 'Kontrollváltozó: a diszkontált \\(S(T)\\), amelynek várható értéke pontosan \\(S_0\\) (martingál).' : 'Kontrollváltozó: a mértani átlagos ázsiai opció kifizetése, amelynek ára zárt alakú (a mértani átlag lognormális).', prod === 0 ? String.raw`\mathbb{E}\big[e^{-rT}S(T)\big] = S_0 = 100` : String.raw`C_{\text{geo}} = e^{-rT}\big(e^{\mu_G + \sigma_G^2/2}\Phi(d_1) - K\Phi(d_2)\big) = ${F(geoAsian(K), 4)}`],
        ['Az optimális együtthatóval korrigált becslés és a szóráscsökkenés \\(1/(1 - \\rho^2)\\):', String.raw`\hat{C}^{CV} = \overline{Y} - b^*\big(\overline{X} - \mathbb{E}X\big) = ${F(sel.est, 4)}, \qquad \mathrm{SE} = ${F(sel.se, 4)}, \qquad \frac{1}{1 - \rho^2} \approx ${F(fac(sel), 1)}`],
        [prod === 1 ? 'A mértani és a számtani átlag szinte együtt mozog (ρ ≈ 0,99+), ezért a kontrollváltozó itt nagyságrendeket nyer: ez a klasszikus módszer ázsiai opciókra.' : 'A call és a részvény korrelációja pénzben lévő opciónál nagy, mélyen pénzen kívülinél kicsi: ott a kontroll kevésbé hatékony, a fontossági mintavétel viszont igen.', null]);
      if (meth === 3) steps.push(['Fontossági mintavétel: a Wiener-folyamatot θ-val eltoljuk, hogy az árfolyam a kötési ár környékére kerüljön, és a Girszanov-sűrűséggel visszasúlyozunk.', String.raw`\theta = ${F(sel.th, 3)}, \qquad Y\cdot e^{-\theta w(T) + \frac{1}{2}\theta^2T}, \qquad \hat{C}^{IS} = ${F(sel.est, 4)}, \quad \mathrm{SE} = ${F(sel.se, 4)}`],
        [(sel.th < 1e-9 ? 'Itt θ = 0: pénzben lévő (K ≤ 100) opciónál nincs mit eltolni, ezért a módszer pontosan a sima Monte Carlóval egyezik. Húzd a kötési árat 150–180 közé!' : `Itt a szórásnégyzet ${n1(fac(sel))}-ed részére csökkent, vagyis ennyiszer kevesebb út elég ugyanahhoz a pontossághoz.`) + ' Mélyen pénzen kívül a sima becslés szinte csak 0-kat lát, a súlyozott becslés viszont pontos.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. Delta–gamma ----------
  function vizDG(root) {
    const f = frame(root, 'Delta–gamma közelítés: a portfólió értékváltozása és a VaR', 'Bal oldalon a portfólió értékváltozása a horizont végén a részvényár relatív változásának függvényében: teljes újraértékelés (kék), csak delta (sárga), delta + gamma (+ théta, rózsaszín szaggatott). Jobb oldalon 20 000 forgatókönyv eloszlása teljes újraértékeléssel (oszlopok), és a 99%-os VaR három módszerrel. K = 100, r = 5%.');
    let port = 1;
    modeButtons(f, ['Vett call', 'Eladott call', 'Eladott straddle'], i => { port = i; upd(); }, 1);
    const sS = slider(f.ctr, { label: 'Részvényár S', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Volatilitás σ', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Hátralévő idő τ (év)', min: 0.05, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const sH = slider(f.ctr, { label: 'Horizont (kereskedési nap)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [L, R] = twin(f);
    const K = 100, r = 0.05, NS = 20000, Zs = (() => { const g = rng(97531), a = new Float64Array(NS); for (let i = 0; i < NS; i++) a[i] = normal(g); return a; })();
    function val(S, sig, tau) { const b = bs(S, K, sig, r, tau); return port === 0 ? { v: b.call, D: b.D, G: b.G, Th: b.Th } : port === 1 ? { v: -b.call, D: -b.D, G: -b.G, Th: -b.Th } : { v: -(b.call + b.put), D: -(b.D + b.Dp), G: -2 * b.G, Th: -(b.Th + b.ThP) }; }
    function upd() {
      const S = sS.value, sig = sV.value, tau = sT.value, hd = sH.value, h = hd / 250, P0 = val(S, sig, tau), tau2 = Math.max(tau - h, 1e-6);
      const curve = [], lin = [], quad = [];
      for (let u = -0.3; u <= 0.3001; u += 0.005) { const dS = S * u; curve.push([u * 100, val(S + dS, sig, tau2).v - P0.v]); lin.push([u * 100, P0.Th * h + P0.D * dS]); quad.push([u * 100, P0.Th * h + P0.D * dS + 0.5 * P0.G * dS * dS]); }
      const yl = [...curve, ...lin, ...quad].map(p => p[1]), lo1 = Math.min(...yl), hi1 = Math.max(...yl), pd1 = (hi1 - lo1) * 0.08;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [-30, 30], label: 'ΔS / S (%)', format: n0, ticks: 6 }, y: { domain: [lo1 - pd1, hi1 + pd1], label: 'ΔV', format: n1 },
        legend: [{ label: 'teljes újraértékelés', color: C1 }, { label: 'delta', color: C4 }, { label: 'delta–gamma', color: C2 }],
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
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo - bw, hi + bw], label: 'ΔV (P&L)', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'Sűrűség', format: n3 },
        legend: [{ label: 'teljes újraért.', color: C1 }, { label: 'VaR: teljes', color: C3 }, { label: 'delta–gamma (CF)', color: C2 }, { label: 'delta-normál', color: C4 }],
        series: bars.concat([{ type: 'vline', value: -varFull, color: C3, width: 2 }, { type: 'vline', value: -varCF, color: C2, width: 2, dash: '6 4' }, { type: 'vline', value: -varDN, color: C4, width: 2, dash: '3 4' }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>99% VaR: teljes <b>${n3(varFull)}</b></span><span>delta–gamma (CF) <b>${n3(varCF)}</b>, (szim.) <b>${n3(varDGsim)}</b></span><span>delta-normál <b>${n3(varDN)}</b></span>`;
      explain(f.calc, null, [
        ['A portfólió görögjei (évesített théta), és az árfolyamváltozás szórása a horizonton:', String.raw`\Delta = ${F(P0.D, 4)}, \quad \Gamma = ${F(P0.G, 5)}, \quad \Theta = ${F(P0.Th, 3)}, \qquad s = S\sigma\sqrt{h} = ${F(S, 0)}\cdot ${F(sig, 2)}\cdot\sqrt{${hd}/250} = ${F(s, 3)}`],
        ['A delta–gamma közelítés momentumai és ferdesége:', String.raw`\mathbb{E}\Delta V = \Theta h + \tfrac{1}{2}\Gamma s^2 = ${F(mean, 4)}, \quad \mathbb{D}\Delta V = \sqrt{\Delta^2s^2 + \tfrac{1}{2}\Gamma^2s^4} = ${F(Math.sqrt(vr), 4)}, \quad \gamma_1 = ${F(skew, 3)}`],
        ['A Cornish–Fisher-korrigált 1%-os kvantilis és a VaR:', String.raw`z_{CF} = ${F(z, 3)} + \frac{${F(z * z, 3)} - 1}{6}\cdot ${pr(skew, 3)} = ${F(zcf, 3)}, \qquad \mathrm{VaR}_{99\%} = -(${F(mean, 3)} + ${pr(zcf, 3)}\cdot ${F(Math.sqrt(vr), 3)}) = ${F(varCF, 3)}`],
        ['Összehasonlítás: a delta-normál VaR \\(-(\\Theta h + z_{0{,}01}|\\Delta|s)\\), a teljes újraértékelés a szimulált P&L 1%-os kvantilise:', String.raw`\mathrm{VaR}^{\Delta} = ${F(varDN, 3)}, \qquad \mathrm{VaR}^{\Delta\Gamma}_{CF} = ${F(varCF, 3)}, \qquad \mathrm{VaR}^{\text{teljes}} = ${F(varFull, 3)}`],
        [port === 0 ? 'Vett opciónál a gamma pozitív: a nagy mozgások nyereséget hoznak, a veszteség korlátos (legfeljebb a prémium). A delta-normál VaR itt túlbecsli a kockázatot.' : 'Eladott opciónál a gamma negatív: mindkét irányú nagy mozgás veszteség. A delta-normál VaR (főleg a straddle-nél, ahol a delta ≈ 0) drámaian alábecsül; a delta–gamma sokkal közelebb van. Hosszú horizontnál, kevés hátralévő időnél a harmadrendű tagok miatt a delta–gamma is téved.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Gaver–Stehfest ----------
  const GSF = [
    { b: 'e^(−t)', Fh: l => 1 / (l + 1), f: t => Math.exp(-t), tmax: 5, tex: String.raw`\hat{f}(\lambda) = \frac{1}{\lambda + 1}, \quad f(t) = e^{-t}` },
    { b: 't·e^(−t)', Fh: l => 1 / ((l + 1) * (l + 1)), f: t => t * Math.exp(-t), tmax: 8, tex: String.raw`\hat{f}(\lambda) = \frac{1}{(\lambda + 1)^2}, \quad f(t) = te^{-t}` },
    { b: 'sin t', Fh: l => 1 / (l * l + 1), f: t => Math.sin(t), tmax: 12, tex: String.raw`\hat{f}(\lambda) = \frac{1}{\lambda^2 + 1}, \quad f(t) = \sin t` },
    { b: 'lépcső 1{t ≥ 1}', Fh: l => Math.exp(-l) / l, f: t => (t >= 1 ? 1 : 0), tmax: 3, tex: String.raw`\hat{f}(\lambda) = \frac{e^{-\lambda}}{\lambda}, \quad f(t) = \mathbf{1}\{t \ge 1\}` },
    { b: 'BS call (τ)', Fh: l => callLap(l, 100, 100, 0.2, 0.05), f: t => bs(100, 100, 0.2, 0.05, t).call, tmax: 3, tex: String.raw`\hat{v}(\lambda, 100) \text{ (zárt alak)}, \quad v(\tau) = C_{BS}(S = K = 100,\ \sigma = 20\%,\ r = 5\%)` },
  ];
  function vizGS(root) {
    const f = frame(root, 'Gaver–Stehfest numerikus Laplace-inverzió: mikor működik, és hol a határa?', 'Bal oldalon a pontos f(t) (kék) és a Stehfest-közelítés (rózsaszín pontok) N súllyal. Jobb oldalon a hiba (log₁₀ |hiba|) a kiválasztott t pontban N függvényében: először gyorsan csökken, aztán a kerekítési hibák miatt újra nő. Az utolsó gomb a Black–Scholes call árát adja vissza a lejárat szerinti Laplace-transzformáltjából.');
    let fi = 4;
    modeButtons(f, GSF.map(x => x.b), i => { fi = i; sT.value = Math.min(sT.value, GSF[i].tmax); upd(); }, 4);
    const sN = slider(f.ctr, { label: 'Súlyok száma N (páros)', min: 2, max: 30, step: 2, value: 14, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'A vizsgált t pont', min: 0.1, max: 12, step: 0.1, value: 1, format: n1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const g = GSF[fi], N = sN.value, V = stehfest(N), t0 = Math.min(sT.value, g.tmax);
      const ex = [], ap = []; for (let i = 1; i <= 120; i++) { const t = g.tmax * i / 120; ex.push([t, g.f(t)]); }
      for (let i = 1; i <= 40; i++) { const t = g.tmax * i / 40; ap.push([t, gsInvert(g.Fh, t, N, V)]); }
      const ye = ex.map(p => p[1]), lo = Math.min(...ye), hi = Math.max(...ye), pad = (hi - lo) * 0.25 + 0.05;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, g.tmax], label: fi === 4 ? 'τ (év)' : 't', format: n1, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'f(t)', format: n2 },
        legend: [{ label: 'pontos', color: C1 }, { label: `Stehfest, N = ${N}`, color: C2 }, { label: 'vizsgált t', color: C4 }],
        series: [{ type: 'line', data: ex, color: C1, width: 2.4 }, { type: 'points', data: ap.map(p => [p[0], Math.max(lo - pad, Math.min(hi + pad, p[1]))]), color: C2, r: 3.5, ring: false }, { type: 'vline', value: t0, color: C4, dash: '4 4' }], tooltip: p => `t = ${n2(p[0])}: ${n4(p[1])}` });
      const errs = []; for (let n = 2; n <= 30; n += 2) { const e = Math.abs(gsInvert(g.Fh, t0, n) - g.f(t0)); errs.push([n, Math.log10(Math.max(e, 1e-16))]); }
      const best = errs.reduce((a, b) => (b[1] < a[1] ? b : a));
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [1, 31], label: 'N', format: n0, ticks: 6 }, y: { domain: [Math.floor(Math.min(...errs.map(e => e[1]))) - 0.5, Math.ceil(Math.max(...errs.map(e => e[1]))) + 0.5], label: 'log₁₀ |hiba|', format: n1 },
        legend: [{ label: `hiba t = ${n1(t0)}-ban`, color: C1 }, { label: 'választott N', color: C4 }],
        series: [{ type: 'line', data: errs, color: C1, width: 2.2 }, { type: 'points', data: errs, color: C1, r: 3 }, { type: 'points', data: [[N, errs[N / 2 - 1][1]]], color: C4, r: 7 }], tooltip: p => `N = ${n0(p[0])}: 10^${n1(p[1])}` });
      const val = gsInvert(g.Fh, t0, N, V), a = Math.LN2 / t0, maxV = Math.max(...V.map(Math.abs)), sumV = V.reduce((x, y) => x + y, 0);
      f.out.innerHTML = `<span>f(${n2(t0)}) = <b>${n6(g.f(t0))}</b></span><span>Stehfest: <b>${n6(val)}</b></span><span>hiba: <b>${(val - g.f(t0)).toExponential(2)}</b></span><span>legjobb N: <b>${best[0]}</b>; max |V_k| = <b>${maxV.toExponential(1)}</b></span>`;
      const showV = V.slice(0, Math.min(N, 4)).map((v, i) => `V_{${i + 1}} = ${F(v, Math.abs(v) < 100 ? 3 : 0)}`).join(',\\ ') + (N > 4 ? ',\\ \\ldots' : '');
      explain(f.calc, null, [
        ['A transzformált és az eredeti függvény:', g.tex],
        ['A Stehfest-súlyok (csak N-től függenek; összegük 0, abszolút értékük nagy):', String.raw`\begin{gathered}${showV}\\[3pt] \sum_k V_k = ${F(sumV, 6)}, \qquad \max_k|V_k| \approx ${F(maxV, 0)}\end{gathered}`],
        ['A közelítés: \\(\\hat{f}\\)-et a \\(k\\ln 2/t\\) valós pontokban értékeljük ki, és súlyozva összegezzük:', String.raw`f(${F(t0, 2)}) \approx \frac{\ln 2}{${F(t0, 2)}}\sum_{k=1}^{${N}}V_k\,\hat{f}(${F(a, 4)}\,k) = ${F(val, 6)}, \qquad \text{pontos: } ${F(g.f(t0), 6)}`],
        [fi === 2 ? 'Oszcilláló függvényre (sin t) a módszer rossz: a valós tengelyen vett transzformált nem „lát” rezgést, az inverzió nagyobb t-re teljesen szétesik. Ilyenkor komplex kontúros (Talbot, Fourier-sor) inverzió kell.' : fi === 3 ? 'Ugrásos függvénynél az ugrás közelében a közelítés elkeni a lépcsőt (Gibbs-szerű torzulás); távolabb jó.' + (Math.abs(t0 - 1) < 0.15 ? ' Pontosan az ugrásnál (t = 1) a közelítés a két oldali határérték átlagához, 0,5-höz tart, ezért ott a hiba egyik N-nél sem lesz kicsi. Mozdítsd el t-t az ugrástól!' : '') : fi === 4 ? 'A BS call árát a lejárat szerinti transzformáltból néhány tíz függvényérték alapján, 5–6 jegy pontossággal visszakapjuk. Ugyanez a módszer működik ázsiai, korlátos vagy visszatekintő opcióra, ahol nincs zárt képlet, de a transzformált ismert.' : 'Sima, monoton (vagy egyszer púpos) függvényre a hiba N-nel gyorsan csökken, kb. N = 14–16-ig.', null],
        [(best[1] > -2 ? `Itt a hiba egyik N-nél sem kicsi (legjobb: \\(10^{${F(best[1], 1)}}\\)): ebben a pontban a függvény alakja miatt a módszer nem konvergál.` : `A jobb ábra a kerekítési korlátot mutatja: a legjobb N itt ${best[0]}.`) + ` Nagy N-nél a \\(10^{${Math.round(Math.log10(maxV))}}\\) nagyságrendű, váltakozó előjelű súlyok a gépi pontosság (\\(10^{-16}\\)) hibáit is felnagyítják.`, null],
      ]);
    }
    upd();
  }
  const n6 = num(6);

  KT.topics['pfm/numerikus'] = {
    glossary: {
      defs: {
        v: ['vᵢⁿ', 'Az ár közelítése az i-edik árponton (x = log S), az n-edik időrétegen.'], dx: ['Δx', 'Térlépés log-árban.'], dt: ['Δτ', 'Időlépés (hátralévő idő szerint).'],
        lam: ['λ', 'A rács-arány σ²Δτ/Δx² (explicit stabilitás); a Laplace-transzformáltnál a transzformált változó.'], nu: ['ν', 'r − σ²/2: a log-ár kockázatsemleges sodrása.'],
        pu: ['p_u, p_m, p_d', 'Az explicit séma súlyai; egy trinomiális fa diszkontált átmenet-valószínűségei.'], th: ['θ', 'A θ-séma súlya (0 explicit, ½ CN, 1 implicit); a fontossági mintavételnél az eltolás.'],
        L: ['𝓛_h', 'A térbeli differenciaoperátor: ½σ²δ²ₓ + νδₓ − r.'], g: ['g(k)', 'Erősítési tényező a Neumann-analízisben.'], abc: ['ℓ, m, u', 'A térbeli operátor alsó, fő- és felső átlóbeli együtthatói.'],
        ABC: ['A, B, C', 'A tridiagonális mátrix al-, fő- és felső átlója.'], C: ['Ĉ', 'Monte Carlo-becslés.'], SE: ['SE', 'Standard hiba: s/√n.'], s: ['s', 'A minta szórása; a delta–gammánál az árfolyamváltozás szórása.'],
        rho: ['ρ', 'Korreláció (antitetikus párok, illetve kontrollváltozó és kifizetés között).'], b: ['b*', 'Az optimális kontrollváltozó-együttható: Cov(X, Y)/𝔻²X.'], X: ['X', 'Kontrollváltozó (ismert várható értékkel).'], Y: ['Y', 'Diszkontált kifizetés.'],
        D: ['Δ', 'Delta: ∂V/∂S (a delta–gammánál); Δx, Δτ, ΔS: növekmények.'], G: ['Γ', 'Gamma: ∂²V/∂S².'], Th: ['Θ', 'Théta: ∂V/∂t (évesítve).'], g1: ['γ₁', 'Ferdeség.'], z: ['z_α, z_CF', 'Normális, illetve Cornish–Fisher-korrigált kvantilis.'],
        Vk: ['V_k', 'Stehfest-súlyok.'], fh: ['f Laplace-transzformáltja, F(λ)', 'Laplace-transzformált: ∫₀^∞ e^{−λt} f(t) dt.'], vh: ['v Laplace-transzformáltja (λ, s)', 'A call árának lejárat szerinti Laplace-transzformáltja.'], gam: ['γ±', 'A homogén egyenlet karakterisztikus gyökei.'],
        sig: ['σ', 'Volatilitás.'], r: ['r', 'Kamatláb.'], K: ['K', 'Kötési ár.'], T: ['T', 'Lejárat.'], tau: ['τ', 'Hátralévő idő.'], E: ['𝔼', 'Várható érték.'], D2: ['𝔻²', 'Szórásnégyzet.'], Phi: ['Φ', 'Standard normális eloszlásfüggvény.'],
        VaR: ['VaR_α', 'Az értékváltozás α-kvantilise, előjelet váltva.'],
      },
      symbols: [
        [String.raw`v_(?:i|K|\{?i[+-]1\}?)\^\{?n(?:\+1|\+\\theta)?\}?|v_\{?[iK]\}?\^\{?1\}?|v\^\{n(?:\+1|\+\\theta)?\}|v\^n`, 'v'], [String.raw`\\Delta x`, 'dx'], [String.raw`\\Delta\\tau`, 'dt'], [String.raw`\\lambda(?:_[ik])?(?![A-Za-z])`, 'lam'], [String.raw`\\nu`, 'nu'],
        [String.raw`p_(?:u|m|d|\{u,d\})`, 'pu'], [String.raw`\\theta`, 'th'], [String.raw`\\mathcal\{L\}_h`, 'L'], [String.raw`g\(k\)|g_\{\\text\{implicit\}\}`, 'g'], [String.raw`\\ell`, 'abc'],
        [String.raw`\\hat\{C\}(?:_n|\^\{(?:AV|CV|IS)\})?`, 'C'], [String.raw`\\mathrm\{SE\}`, 'SE'], [String.raw`\\rho(?:_\{XY\})?`, 'rho'], [String.raw`b\^\*`, 'b'], [String.raw`\\overline\{X\}`, 'X'], [String.raw`\\overline\{Y\}`, 'Y'],
        [String.raw`\\Gamma`, 'G'], [String.raw`\\Theta`, 'Th'], [String.raw`\\gamma_1`, 'g1'], [String.raw`z_(?:\{CF\}|\\alpha)`, 'z'], [String.raw`V_(?:k|\{\d+\})`, 'Vk'], [String.raw`\\hat\{f\}(?:\^\{\(n\)\})?(?:\(\\lambda\))?`, 'fh'], [String.raw`\\hat\{v\}(?:_p)?(?:\(\\lambda,\s*s\))?`, 'vh'],
        [String.raw`\\gamma_(?:\+|-)`, 'gam'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\tau(?![A-Za-z_])`, 'tau'], [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`\\mathbb\{D\}\^2`, 'D2'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\mathrm\{VaR\}(?:_\\alpha|_\{99\\%\})?`, 'VaR'],
      ],
      terms: [
        ['véges differencia', 'Véges differencia módszer', 'A deriváltakat különbségi hányadosokkal közelítő rácsmódszer.'], ['explicit séma', 'Explicit séma', 'Az új réteg közvetlenül a régiből számolható; csak kis időlépésnél stabil.'],
        ['implicit séma', 'Implicit séma', 'Minden rétegen egyenletrendszer; feltétel nélkül stabil, időben elsőrendű.'], ['Crank–Nicolson', 'Crank–Nicolson-séma', 'θ = ½: feltétel nélkül stabil, időben másodrendű.'],
        ['Rannacher', 'Rannacher-indítás', 'Néhány implicit lépés a CN előtt, a nem sima kezdeti feltétel okozta oszcillációk ellen.'], ['Thomas-algoritmus', 'Thomas-algoritmus', 'Tridiagonális rendszer O(M) megoldása előre eliminációval és visszahelyettesítéssel.'],
        ['tridiagonális', 'Tridiagonális mátrix', 'Csak a főátlóban és a két mellékátlóban van nemnulla elem.'], ['stabilitás', 'Stabilitás', 'A hibák nem nőnek korlátlanul a lépések során.'], ['Neumann-analízis', 'Neumann-féle stabilitásvizsgálat', 'Fourier-módusok erősítési tényezőjének vizsgálata.'],
        ['CFL', 'CFL-feltétel', 'Explicit sémánál az időlépés a térlépéshez kötött (diffúziónál Δτ ∝ Δx²).'], ['Lax', 'Lax-féle ekvivalenciatétel', 'Konzisztens lineáris séma ⇔ stabil ⇔ konvergens.'],
        ['trinomiális', 'Trinomiális fa', 'Minden csomópontból három irányba lépő rács; az explicit séma ilyen.'], ['Monte Carlo', 'Monte Carlo-módszer', 'Várható érték becslése szimulált minták átlagával.'], ['standard hiba', 'Standard hiba', 's/√n: a becslés szórása.'],
        ['szóráscsökkentés', 'Szóráscsökkentés', 'A becslés szórásának csökkentése a várható érték megtartásával.'], ['antitetikus', 'Antitetikus változók', 'A minta és tükörképe együtt; negatív korreláció esetén csökken a szórás.'],
        ['kontrollváltozó', 'Kontrollváltozó', 'Ismert várható értékű, korreláló változóval korrigált becslés.'], ['fontossági mintavétel', 'Fontossági mintavételezés', 'Más mérték szerint szimulálunk, és a sűrűséggel súlyozunk.'],
        ['rétegzett mintavétel', 'Rétegzett mintavételezés', 'A tartomány rétegeiből arányosan mintázunk.'], ['momentumillesztés', 'Momentumillesztés', 'A minta transzformálása, hogy a momentumai pontosak legyenek.'], ['kvázi-Monte Carlo', 'Kvázi-Monte Carlo', 'Alacsony diszkrepanciájú sorozatokkal végzett integrálás.'],
        ['delta–gamma', 'Delta–gamma közelítés', 'ΔV ≈ ΘΔt + ΔΔS + ½ΓΔS².'], ['delta-normál', 'Delta-normál VaR', 'Csak a lineáris (delta) tagot használó, normális eloszlású VaR.'], ['Cornish–Fisher', 'Cornish–Fisher-kifejtés', 'A normális kvantilis korrekciója a ferdeséggel (és csúcsossággal).'],
        ['teljes újraértékelés', 'Teljes újraértékelés', 'Minden forgatókönyvben a portfólió pontos újraárazása.'], ['Laplace-transzformált', 'Laplace-transzformált', '∫₀^∞ e^{−λt} f(t) dt.'], ['Gaver–Stehfest', 'Gaver–Stehfest-algoritmus', 'Numerikus Laplace-inverzió valós pontokban vett értékekből, Stehfest-súlyokkal.'],
        ['Post–Widder', 'Post–Widder-formula', 'Az inverz Laplace-transzformált a transzformált magasrendű deriváltjaiból.'], ['Bromwich', 'Bromwich-integrál', 'Az inverz Laplace-transzformált komplex vonalintegrálja.'], ['ázsiai', 'Ázsiai (átlagáras) opció', 'A kifizetés az árak időbeli átlagától függ.'],
        ['fixing', 'Fixing', 'Előre rögzített árfolyam-megfigyelési időpont.'], ['VaR', 'Value at Risk', 'Adott valószínűséggel túl nem lépett veszteség.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizFD(c.querySelector('#viz-fd')); vizCN(c.querySelector('#viz-cn')); vizVR(c.querySelector('#viz-vr')); vizDG(c.querySelector('#viz-dg')); vizGS(c.querySelector('#viz-gs'));
      wireJumps(c);
    },
  };
})();
