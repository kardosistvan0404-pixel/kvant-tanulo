/* Áringadozások · 6. fejezet: Véletlen mátrixok és portfólióoptimalizálás. Wigner-mátrix és félkörtörvény,
   Wishart-mátrix és Marchenko–Pastur-eloszlás, a hozamok kovarianciamátrixának spektruma (piaci módus, szektorok, zaj),
   Markowitz-portfólió és a becslési hiba (q0), spektrumszűrés.
   A kifejtés, a példák és az ábrák sajátok; az adatok szimuláltak. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    (f._lastBox || f.ctr).after(box); f._lastBox = box; return out;
  }
  function choice(f, list, init, cb) {
    let cur = init; const bs = buttons(f, list.map(([k, label]) => [label, () => { cur = k; mark(); cb(k); }]));
    const mark = () => bs.forEach((b, i) => b.classList.toggle('on', list[i][0] === cur)); mark();
    return () => cur;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const later = fn => { let tm = 0; return () => { clearTimeout(tm); tm = setTimeout(fn, 60); }; };
  // tengelyfelirat annyi tizedessel, amennyi a pontos értékhez kell
  const fa = v => { for (let d = 1; d <= 4; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7) return num(d)(v); return n3(v); };
  const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  // hisztogram sűrűségként (lépcsős görbe), a tartományon kívüli értékek száma külön
  function hist(vals, x0, x1, nb, norm) {
    const c = new Array(nb).fill(0), w = (x1 - x0) / nb; let out = 0;
    vals.forEach(v => { const k = Math.floor((v - x0) / w); if (k >= 0 && k < nb) c[k]++; else if (v === x1) c[nb - 1]++; else out++; });
    const pts = []; c.forEach((k, i) => { const y = k / (norm * w); pts.push([x0 + i * w, y], [x0 + (i + 1) * w, y]); });
    return { pts, out, max: Math.max(...c) / (norm * w) };
  }
  function hbarsHTML(caption, rows, max) {
    return `<div style="font-size:13px;color:var(--text-secondary);margin-top:6px">${caption}</div><div class="hbars">` + rows.map(([l, v, col, txt]) =>
      `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1))).toFixed(1)}%;background:${col}"></i></span><span class="hb-v">${txt}</span></div>`).join('') + '</div>';
  }
  // ---------- numerika: szimmetrikus sajátérték-feladat (Householder-tridiagonalizálás + implicit QL, a JAMA alapján) ----------
  function symEig(A0, vec) {
    const n = A0.length, V = A0.map(r => Float64Array.from(r)), d = new Float64Array(n), e = new Float64Array(n);
    for (let j = 0; j < n; j++) d[j] = V[n - 1][j];
    for (let i = n - 1; i > 0; i--) {
      let scale = 0, h = 0;
      for (let k = 0; k < i; k++) scale += Math.abs(d[k]);
      if (scale === 0) { e[i] = d[i - 1]; for (let j = 0; j < i; j++) { d[j] = V[i - 1][j]; V[i][j] = 0; V[j][i] = 0; } }
      else {
        for (let k = 0; k < i; k++) { d[k] /= scale; h += d[k] * d[k]; }
        let f = d[i - 1], g = Math.sqrt(h); if (f > 0) g = -g;
        e[i] = scale * g; h -= f * g; d[i - 1] = f - g;
        for (let j = 0; j < i; j++) e[j] = 0;
        for (let j = 0; j < i; j++) { f = d[j]; V[j][i] = f; g = e[j] + V[j][j] * f; for (let k = j + 1; k <= i - 1; k++) { g += V[k][j] * d[k]; e[k] += V[k][j] * f; } e[j] = g; }
        f = 0; for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; }
        const hh = f / (h + h); for (let j = 0; j < i; j++) e[j] -= hh * d[j];
        for (let j = 0; j < i; j++) { f = d[j]; g = e[j]; for (let k = j; k <= i - 1; k++) V[k][j] -= (f * e[k] + g * d[k]); d[j] = V[i - 1][j]; V[i][j] = 0; }
      }
      d[i] = h;
    }
    if (vec) {
      for (let i = 0; i < n - 1; i++) {
        V[n - 1][i] = V[i][i]; V[i][i] = 1; const h = d[i + 1];
        if (h !== 0) { for (let k = 0; k <= i; k++) d[k] = V[k][i + 1] / h;
          for (let j = 0; j <= i; j++) { let g = 0; for (let k = 0; k <= i; k++) g += V[k][i + 1] * V[k][j]; for (let k = 0; k <= i; k++) V[k][j] -= g * d[k]; } }
        for (let k = 0; k <= i; k++) V[k][i + 1] = 0;
      }
      for (let j = 0; j < n; j++) { d[j] = V[n - 1][j]; V[n - 1][j] = 0; }
      V[n - 1][n - 1] = 1;
    } else for (let j = 0; j < n; j++) d[j] = V[j][j];
    e[0] = 0;
    for (let i = 1; i < n; i++) e[i - 1] = e[i]; e[n - 1] = 0;
    let f = 0, tst1 = 0; const eps = Math.pow(2, -52);
    for (let l = 0; l < n; l++) {
      tst1 = Math.max(tst1, Math.abs(d[l]) + Math.abs(e[l]));
      let m = l; while (m < n) { if (Math.abs(e[m]) <= eps * tst1) break; m++; }
      if (m > l) {
        let iter = 0;
        do {
          let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = Math.hypot(p, 1); if (p < 0) r = -r;
          d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r); const dl1 = d[l + 1]; let h = g - d[l];
          for (let i = l + 2; i < n; i++) d[i] -= h; f += h;
          p = d[m]; let c = 1, c2 = c, c3 = c; const el1 = e[l + 1]; let s = 0, s2 = 0;
          for (let i = m - 1; i >= l; i--) {
            c3 = c2; c2 = c; s2 = s; g = c * e[i]; h = c * p; r = Math.hypot(p, e[i]); e[i + 1] = s * r; s = e[i] / r; c = p / r; p = c * d[i] - s * g; d[i + 1] = h + s * (c * g + s * d[i]);
            if (vec) for (let k = 0; k < n; k++) { h = V[k][i + 1]; V[k][i + 1] = s * V[k][i] + c * h; V[k][i] = c * V[k][i] - s * h; }
          }
          p = -s * s2 * c3 * el1 * e[l] / dl1; e[l] = s * p; d[l] = c * p;
        } while (Math.abs(e[l]) > eps * tst1 && ++iter < 60);
      }
      d[l] += f; e[l] = 0;
    }
    const idx = Array.from(d, (v, i) => i).sort((a, b) => d[b] - d[a]);   // csökkenő sorrend
    return { val: idx.map(i => d[i]), vec: vec ? idx.map(i => Float64Array.from(V, row => row[i])) : null };
  }
  // Cholesky-felbontás (Σ = L·Lᵀ), megoldás és mintakovariancia
  function chol(A) { const n = A.length, L = A.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; if (i === j) { if (s <= 0) return null; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j]; }
    return L; }
  function cholSolve(L, b) { const n = L.length, y = new Float64Array(n), x = new Float64Array(n);
    for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; }
    for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; }
    return x; }
  // X: T sor, N oszlop; a mintakovariancia (átlag levonásával, T − 1-gyel osztva, vagy ismert 0 átlaggal T-vel)
  function sampleCov(X, demean) { const T = X.length, N = X[0].length, m = new Float64Array(N), S = Array.from({ length: N }, () => new Float64Array(N));
    if (demean) { X.forEach(r => { for (let i = 0; i < N; i++) m[i] += r[i] / T; }); }
    const z = new Float64Array(N);
    X.forEach(r => { for (let i = 0; i < N; i++) z[i] = r[i] - m[i]; for (let i = 0; i < N; i++) { const zi = z[i], Si = S[i]; for (let j = 0; j <= i; j++) Si[j] += zi * z[j]; } });
    const dv = demean ? T - 1 : T; for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) { S[i][j] /= dv; S[j][i] = S[i][j]; }
    return S; }
  const matVec = (A, x) => A.map(r => r.reduce((s, v, j) => s + v * x[j], 0));
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  // minimum-variancia súlyok: Σ⁻¹1 / (1ᵀΣ⁻¹1)
  function gmv(S) { const L = chol(S); if (!L) return null; const x = cholSolve(L, new Float64Array(S.length).fill(1)), s = x.reduce((a, v) => a + v, 0); return x.map(v => v / s); }
  const quadForm = (S, w) => dot(w, matVec(S, w));
  // Marchenko–Pastur-sűrűség (σ² skálával): a nem nulla sajátértékek sűrűsége, N-nel normálva
  function mpDens(l, r, s2 = 1) { const lm = s2 * (1 - Math.sqrt(r)) ** 2, lp = s2 * (1 + Math.sqrt(r)) ** 2; if (l <= lm || l >= lp) return 0; return Math.sqrt((lp - l) * (l - lm)) / (2 * Math.PI * r * s2 * l); }
  // faktormodell: egy piaci faktor és k szektor; a valódi korrelációs mátrix és egy szimulált T × N hozamminta
  function factorCorr(N, k, rm, rs) { const C = Array.from({ length: N }, () => new Float64Array(N)), sec = i => i % k;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) C[i][j] = i === j ? 1 : rm + (sec(i) === sec(j) ? rs : 0); return C; }
  function factorSample(g, N, T, k, rm, rs) { const a = Math.sqrt(rm), b = Math.sqrt(rs), c = Math.sqrt(1 - rm - rs), X = [];
    for (let t = 0; t < T; t++) { const M = normal(g), S = []; for (let s = 0; s < k; s++) S.push(normal(g)); const row = new Float64Array(N); for (let i = 0; i < N; i++) row[i] = a * M + b * S[i % k] + c * normal(g); X.push(row); }
    return X; }

  const DEALS = {
    short: { w: 960, h: 330, aria: 'Shortolás (fedezetlen eladás) szereplői',
      nodes: { L: party(150, 70, 'Kölcsönadó', 'letétkezelő, nyugdíjalap', 'bank', 220), B: party(480, 70, 'Befektető', 'negatív súly a portfólióban', 'me', 220),
        P: party(810, 70, 'Tőzsde (vevők)', 'likvid piac', 'mkt', 200), K: party(480, 260, 'Elszámolóház / bróker', 'fedezet (margin) kezelése', 'cp', 240) },
      edges: [{ from: 'L', to: 'B', label: 'kölcsönadott részvény', color: 'c1', lane: -1 }, { from: 'B', to: 'L', label: 'kölcsöndíj + az osztalék pótlása', color: 'c2', lane: -1 },
        { from: 'B', to: 'P', label: 'eladás ma, P₀ áron', color: 'c1', lane: -1 }, { from: 'P', to: 'B', label: 'vételár (készpénz)', color: 'c4', lane: -1 },
        { from: 'B', to: 'K', label: 'fedezet (biztosíték)', color: 'muted', lane: 0, dash: '4 3' }],
      caption: 'A shortolás: a befektető kölcsönvesz egy részvényt, eladja a piacon, majd később visszavásárolja, és visszaadja a kölcsönadónak. Ha közben az ár esett, nyer (P₀ − P₁), ha emelkedett, veszít, elvben korlátlanul. A Markowitz-modell negatív súlyai ilyen pozíciók; a modell feltevése, hogy ez költség nélkül, korlátlanul megtehető.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Áringadozások · 6. fejezet</p>
  <h1>Véletlen mátrixok: mennyi a zaj a kovarianciamátrixban?</h1>
  <p class="hero-lead">Egy 100 részvényből álló portfólióhoz 5050 kovarianciát kell becsülni, és jellemzően csak néhány száz napi hozamunk van. A becsült mátrixban ezért rengeteg a zaj, és a portfólióoptimalizálás éppen ezt a zajt nagyítja fel, mert a mátrix inverzét használja. A véletlenmátrix-elmélet megmondja, hogyan néz ki egy tisztán véletlen mátrix spektruma: ami ettől eltér, az jel (piac, szektorok), ami beleesik, az zaj.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{f_{\text{MP}}(\lambda) = \frac{\sqrt{(\lambda_+ - \lambda)(\lambda - \lambda_-)}}{2\pi r\lambda}, \quad \lambda_\pm = (1 \pm \sqrt r)^2} \qquad \htmlClass{c-prem}{q_0 \approx \Big(1 - \frac{N}{T}\Big)^{-1/2}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>Marchenko–Pastur: a tiszta zaj sajátértékeinek eloszlása, r = N/T</span><span><i class="c-prem-bg"></i>ennyiszer nagyobb a becsült minimum-variancia portfólió valódi szórása az elméletinél</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-wigner"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 58 A 50 50 0 0 1 110 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 58 H110" stroke="currentColor" stroke-width="1.5" opacity=".6"/></svg><b>1. Wigner</b><span>félkörtörvény</span></a></li>
    <li><a href="#c-mp"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M18 58 C 22 10, 40 12, 60 30 S 100 56, 108 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 58 H110" stroke="currentColor" stroke-width="1.5" opacity=".6"/></svg><b>2. Marchenko–Pastur</b><span>a mintakovariancia zaja</span></a></li>
    <li><a href="#c-piac"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="30" width="8" height="28" fill="currentColor" opacity=".5"/><rect x="22" y="20" width="8" height="38" fill="currentColor" opacity=".5"/><rect x="32" y="36" width="8" height="22" fill="currentColor" opacity=".5"/><rect x="66" y="46" width="8" height="12" fill="var(--hero-accent)"/><rect x="100" y="50" width="8" height="8" fill="var(--hero-accent)"/></svg><b>3. Piaci adatok</b><span>piac, szektorok, zaj</span></a></li>
    <li><a href="#c-markowitz"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M110 8 C 40 16, 30 40, 34 40 C 30 40, 40 60, 110 62" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="34" cy="40" r="4" fill="currentColor"/></svg><b>4. Markowitz</b><span>minimum-variancia</span></a></li>
    <li><a href="#c-q0"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 60 54, 90 44, 104 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M108 4 V62" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" opacity=".6"/></svg><b>5. A becslési hiba</b><span>q0 és a mintaméret</span></a></li>
    <li><a href="#c-szures"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H60" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M60 50 L66 20 H110" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>6. Spektrumszűrés</b><span>a zaj kiátlagolása</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-wigner">Wigner</a><a href="#c-mp">Marchenko–Pastur</a><a href="#c-piac">Piaci spektrum</a><a href="#c-markowitz">Markowitz</a><a href="#c-q0">Becslési hiba</a><a href="#c-szures">Szűrés</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A CAPM és a hatékony front alapjai a <a href="#/bnp/capm">CAPM</a> fejezetben, a LASSO-val regularizált indexkövetés a <a href="#/aring/lasso">LASSO</a> fejezetben, a CVaR-minimalizálás a <a href="#/aring/varcvar">VaR és CVaR</a> fejezetben van.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Sajátérték és sajátvektor</b><i>eigenvalue, eigenvector</i><p>Egy A négyzetes mátrixra $Av = \lambda v$: a v irányú vektort A csak megnyújtja λ-szorosára. Szimmetrikus mátrix sajátértékei valósak, sajátvektorai merőlegesek egymásra. Kovarianciamátrixnál λ annak a portfóliónak a varianciája, amelynek súlyai v elemei.</p></div>
  <div><b>Spektrális felbontás</b><i>spectral decomposition</i><p>Szimmetrikus mátrix felírható $A = \sum_l \lambda_l v^{(l)}v^{(l)T}$ alakban. Az inverz ugyanezekkel a vektorokkal, de reciprok sajátértékekkel: $A^{-1} = \sum_l \lambda_l^{-1}v^{(l)}v^{(l)T}$. Ezért a kis sajátértékek az inverzben a legnagyobbak.</p></div>
  <div><b>Spektrum és spektrális eloszlás</b><i>empirical spectral distribution</i><p>A spektrum a sajátértékek halmaza. Az empirikus spektrális eloszlás minden sajátértékre 1/N súlyt tesz: $\frac1N\sum_i\delta_{\lambda_i}$. Ez egy véletlen valószínűségi mérték, és nagy N-re determinisztikus határhoz tarthat.</p></div>
  <div><b>Véletlen mátrix</b><i>random matrix</i><p>Olyan mátrix, amelynek elemei valószínűségi változók (mérhető leképezés a mátrixok terébe). A sajátértékei is véletlenek; egyenként nehéz őket leírni, az összességük (a spektrum) eloszlása viszont nagy méretben meglepően szabályos.</p></div>
  <div><b>Wigner-mátrix</b><i>Wigner matrix</i><p>Szimmetrikus $N \times N$ mátrix, amelynek a főátlón és felette lévő elemei függetlenek, azonos eloszlásúak, 0 várható értékűek és 1 szórásúak.</p></div>
  <div><b>Wishart-mátrix</b><i>Wishart matrix</i><p>$W = X^TX/T$, ahol X egy $T \times N$ méretű, független, 0 várható értékű, 1 szórású elemekből álló mátrix. Ez a mintakovariancia-mátrix akkor, ha a valódi kovarianciamátrix az egységmátrix (minden eszköz független és azonos szórású).</p></div>
  <div><b>Dimenzióarány</b><i>aspect ratio</i><p>$r = N/T$: a változók (eszközök) száma osztva a megfigyelések (napok) számával. A klasszikus statisztika $r \to 0$ esetet vizsgál (N rögzített, T nő); a pénzügyi gyakorlatban r nem kicsi, ezért a véletlen mátrixok határesete, ahol N és T együtt nő, a reálisabb.</p></div>
  <div><b>Gyenge konvergencia</b><i>weak convergence</i><p>Mértékek (eloszlások) sorozata gyengén konvergál, ha minden korlátos, folytonos függvény integrálja konvergál. Itt azt jelenti: a sajátértékek hisztogramja egyre jobban illeszkedik egy rögzített sűrűségfüggvényhez.</p></div>
  <div><b>Momentummódszer</b><i>method of moments</i><p>Egy eloszlás k-adik momentuma $\int x^k d\nu$. Ha a momentumok konvergálnak, és a határ momentumai egyértelműen meghatározzák az eloszlást (Carleman-feltétel), akkor az eloszlások is konvergálnak. Mátrixoknál $\frac1N\sum\lambda_i^k = \frac1N\mathrm{tr}(A^k)$, ami az elemekből számolható.</p></div>
  <div><b>Minimum-variancia portfólió</b><i>global minimum variance portfolio</i><p>Az az 1 összsúlyú portfólió, amelynek a varianciája a lehető legkisebb. Csak a kovarianciamátrixtól függ, a várható hozamoktól nem, ezért a becslési hiba hatásának vizsgálatára a legtisztább eset.</p></div>
  <div><b>Shortolás</b><i>short selling</i><p>Kölcsönvett értékpapír eladása azzal a szándékkal, hogy később olcsóbban visszavásároljuk. A portfóliósúly negatív. Az optimalizálás negatív súlyokat is adhat; ezek a gyakorlatban költséggel és korlátokkal járnak.</p></div>
  <div><b>Becslési hiba és q0</b><i>estimation error</i><p>A becsült paraméterekkel kiszámolt „optimális” portfólió valódi kockázata nagyobb, mint az igazi optimumé. $q_0 \ge 1$ ennek a szórásban mért aránya (Pafka–Kondor).</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A véletlen mátrixok a statisztikában jelentek meg: John Wishart 1928-ban meghatározta a normális minta kovarianciamátrixának eloszlását. A nagy mátrixok spektrumát Eugene Wigner kezdte vizsgálni az 1950-es években, a nehéz atommagok energiaszintjeinek leírására: a Hamilton-operátor túl bonyolult volt, ezért véletlen szimmetrikus mátrixszal helyettesítette, és a szintek statisztikája meglepően jól egyezett a mérésekkel. Vlagyimir Marcsenko és Leonyid Pasztur 1967-ben adta meg a Wishart-mátrixok spektrumának határeloszlását.</p>
<p>A pénzügyekbe 1999-ben érkezett az elmélet: Laloux, Cizeau, Bouchaud és Potters, illetve Plerou és szerzőtársai megmutatták, hogy az S&amp;P 500 részvényeinek korrelációs mátrixában a sajátértékek nagy többsége beleesik a Marchenko–Pastur-tartományba, vagyis megkülönböztethetetlen a tiszta zajtól. Csak egy nagy (a piac) és néhány közepes (szektorok) sajátérték lóg ki. A portfólióoptimalizálásra gyakorolt hatást Pafka Szilárd és Kondor Imre vizsgálta (2002–2004); a q0 mutató és a $(1 - N/T)^{-1/2}$ szabály tőlük származik, és Varga-Haszonits István doktori dolgozata (2009) foglalta össze a kockázati mértékek instabilitását.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A tiszta zajnak is van alakja</strong><p>Ha 100 független eszköz 200 napi hozamából becslünk kovarianciamátrixot, a valódi sajátértékek mind 1-ek, a becsültek mégis 0,09 és 2,9 között szóródnak. Ez a Marchenko–Pastur-tartomány: ami ebbe esik, attól nem tudjuk megkülönböztetni a zajt.</p></div>
  <div class="tile t2"><strong>Az inverz felnagyítja a zajt</strong><p>Az optimalizálás a kovarianciamátrix inverzét használja, ahol a legkisebb (és leginkább alulbecsült) sajátértékek a legnagyobbak. A becsült „optimális” portfólió ezért éppen a zajra épít, és a valódi kockázata nagyobb a vártnál.</p></div>
  <div class="tile t3"><strong>Szűrés: a jel megtartása</strong><p>A Marchenko–Pastur-tartomány fölötti sajátértékeket (piac, szektorok) megtartjuk, a többit az átlagukkal helyettesítjük. A szűrt mátrix stabilabb, és akkor is invertálható, ha több az eszköz, mint a megfigyelés.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A mátrixelemek függetlenek, 0 várható értékűek és azonos (véges) szórásúak.</b> A Wigner- és a Marchenko–Pastur-tétel így szól. Ha az elemek nem függetlenek (a hozamok a piaccal együtt mozognak), a spektrumból kilógó sajátértékek jelennek meg; éppen ezekből ismerjük fel a valódi szerkezetet. Az elmélet tehát a nullhipotézist adja: így nézne ki a spektrum, ha nem volna függés.</p>
<p><b>2. A momentumok végesek.</b> A bizonyítás a momentumokra épít. Ha az elemek végtelen szórású stabilis eloszlásúak (ilyen a vastag farkú hozamok egy modellje), a határeloszlás nem korlátos, hanem polinomiális farka van: a félkör vagy a Marchenko–Pastur-sáv helyett nagyon nagy sajátértékek is megjelennek.</p>
<p><b>3. N és T együtt nő, rögzített arányban.</b> Ha N rögzített és T → ∞, a mintakovariancia konzisztens, és a spektrum az egységmátrixéhoz tart. Ha T rögzített és N → ∞, a spektrum elfajul (a nulla sajátérték súlya egyhez tart). Nem triviális határ csak $N/T \to r$ mellett van; a véges mintás számokat ez a közelítés írja le jól.</p>
<p><b>4. A hozamok időben stacionáriusak.</b> T nap adatából csak akkor becsülhető egy kovarianciamátrix, ha az közben nem változik. A gyakorlatban a pontosság miatt hosszabb ablak kellene, a stacionaritás miatt rövidebb; ez az ellentmondás teszi a portfólióoptimalizálást eleve instabillá.</p>
<p><b>5. A portfólióoptimalizálás ideális piacot feltételez.</b> Bármekkora (akár negatív) mennyiség vehető, a piac likvid (a kereskedésünk nem mozdítja az árat), és nincs tranzakciós költség. Ezek mellett is jelentős a becslési hiba; a valóságban a költségek és korlátok tovább rontanak a helyzeten.</p>
<p><b>6. A q0-elemzéshez: normális, független megfigyelések és ismert várható értékek.</b> A $(1 - N/T)^{-1/2}$ szabály ilyen szimulációkból (és a Marchenko–Pastur-tételből) jön. Vastag farkú vagy időben függő hozamoknál a hiba még nagyobb lehet, a várható hozamok becslése pedig további, gyakran még nagyobb bizonytalanságot okoz.</p>
</div>
</section>

<section class="sec" id="c-wigner">
<h2><span class="num">1</span>Wigner-mátrix és a félkörtörvény</h2>
<p>Vegyünk egy nagy, szimmetrikus mátrixot független, standard normális elemekkel. A sajátértékei nagyjából $\pm 2\sqrt N$ között vannak, ezért $2\sqrt N$-nel osztva a [−1, 1] intervallumra kerülnek. Wigner tétele szerint a sajátértékek hisztogramja ekkor egy félkör alakú sűrűséghez tart, és ez a határ nem függ az elemek eloszlásától, csak attól, hogy 0 várható értékűek, 1 szórásúak, és a momentumaik végesek. Ez a véletlenmátrix-elmélet „centrális határeloszlás-tétele”.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Wigner-mátrix</span>$$X = X^T, \quad X_{ij} \ (i \le j) \text{ független}, \quad E X_{ij} = 0, \ \mathrm{Var}\,X_{ij} = 1$$<p>A sajátértékek: $\lambda_1, \dots, \lambda_N$. A skálázott empirikus spektrális eloszlás $\nu_N = \frac1N\sum_i\delta_{\lambda_i/(2\sqrt N)}$.</p></div>
  <div class="fcard"><span class="flabel">Félkörtörvény (Wigner, 1955)</span>$$\nu_N \Rightarrow \nu, \qquad \frac{d\nu}{d\lambda} = \frac{2}{\pi}\sqrt{1 - \lambda^2}, \quad -1 \lt \lambda \lt 1$$<p>A gyenge konvergencia majdnem biztosan teljesül, ha N → ∞.</p></div>
  <div class="fcard"><span class="flabel">A félkör momentumai</span>$$\int\lambda^{2k}d\nu = \frac{C_k}{4^k}, \qquad C_k = \frac{1}{k + 1}\binom{2k}{k} = 1, 2, 5, 14, 42, \dots$$<p>A páratlan momentumok 0-k. $C_k$ a Catalan-számok: ennyi „nem keresztező párosítása” van 2k pontnak.</p></div>
</div>
<details class="derive"><summary>A bizonyítás ötlete: momentumok, nyomok és a Catalan-számok</summary>
<p><b>1. Momentum = nyom.</b> A skálázott spektrum k-adik momentuma a mátrixhatvány nyomából számolható: $Y_{Nk} = \int x^k d\nu_N = \frac{1}{N}\sum_i\Big(\frac{\lambda_i}{2\sqrt N}\Big)^k = \frac{1}{N(2\sqrt N)^k}\mathrm{tr}(X^k)$, és $\mathrm{tr}(X^k) = \sum_{i_1, \dots, i_k}X_{i_1i_2}X_{i_2i_3}\cdots X_{i_ki_1}$, vagyis zárt, k lépéses utak összege az $\{1, \dots, N\}$ csúcsokon.</p>
<p><b>2. A második momentum.</b> $E\,\mathrm{tr}(X^2) = \sum_{i,j}E X_{ij}^2 = N^2$, így $E Y_{N2} = N^2/(N\cdot 4N) = 1/4$, ami a félkör második momentuma ($C_1/4 = 1/4$). Ebből látszik a $2\sqrt N$ skálázás oka: a sajátértékek négyzetes átlaga N, tehát a nagyságrendjük $\sqrt N$.</p>
<p><b>3. Magasabb momentumok.</b> Egy út várható értéke csak akkor nem nulla, ha minden élét legalább kétszer járja be (különben egy 0 várható értékű, független tényező marad). A domináns utak azok, amelyek minden élt pontosan kétszer járnak be, és a bejárt élek fát alkotnak: ezekben k/2 + 1 különböző csúcs van, így a számuk nagyjából $N^{k/2 + 1}$-szer a fák száma. A k = 2m hosszú ilyen utak (síkfák) száma éppen $C_m$, ezért $E Y_{N,2m} \to C_m/4^m$. Minden más út legfeljebb $N^{k/2}$ nagyságrendű, ezért 1/N-nel eltűnik.</p>
<p><b>4. Majdnem biztos konvergencia.</b> Hasonló számolással $\mathrm{Var}(Y_{Nk}) \le c_k/N^2$. A Csebisev-egyenlőtlenség és a Borel–Cantelli-lemma szerint $P(|Y_{Nk} - EY_{Nk}| \gt N^{-1/4} \text{ végtelen sokszor}) = 0$, mert $\sum_N c_kN^{1/2}/N^2 \lt \infty$. Tehát minden momentum majdnem biztosan konvergál.</p>
<p><b>5. Momentumokból eloszlás (Carleman).</b> A $\nu_N$ sorozat feszes (a második momentumok korlátosak), így minden részsorozatnak van konvergens részsorozata, és ezek határának momentumai a félkör momentumai. Ha $\sum_k \mu_{2k}^{-1/(2k)} = \infty$ (Carleman-feltétel), legfeljebb egy eloszlás tartozik ezekhez a momentumokhoz; a félkör korlátos tartójú, a feltétel teljesül. A karakterisztikus függvény ekkor a Taylor-sorából adódik, és a határ egyértelműen a félkör.</p>
<p><b>6. Általánosítások.</b> A bizonyítás nem használja a normalitást: elég, ha az elemek 0 várható értékűek, 1 szórásúak, és minden momentumuk véges (valójában ennél kevesebb is elég). Végtelen szórású (stabilis) elemeknél viszont a határeloszlás nem korlátos, polinomiális farka van: ezt az ábrán a Cauchy-elemekkel lehet kipróbálni.</p>
</details>
<div class="viz" id="viz-wigner"></div>
</section>

<section class="sec" id="c-mp">
<h2><span class="num">2</span>Wishart-mátrix és a Marchenko–Pastur-eloszlás</h2>
<p>A pénzügyben nem szimmetrikus zajmátrixokkal, hanem kovarianciamátrixokkal dolgozunk. Ha T napig figyelünk meg N eszközt, és a hozamok függetlenek, standardizáltak (a valódi kovarianciamátrix az egységmátrix), akkor a becsült kovarianciamátrix a Wishart-mátrix. Minden eleme jól becsült, ha T nagy: a főátló 1 körül, a többi elem 0 körül ingadozik $1/\sqrt T$ szórással. A sajátértékek viszont nem 1 körül sűrűsödnek, hanem egy széles sávban szóródnak, és a sáv szélessége csak az $r = N/T$ aránytól függ.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A Wishart-mátrix elemei</span>$$W = \frac{1}{T}X^TX, \quad E W_{ij} = \delta_{ij}, \quad \mathrm{Var}\,W_{ij} = \frac{1 + (\kappa - 2)\delta_{ij}}{T}$$<p>X mérete $T \times N$, az elemei függetlenek, 0 várható értékűek, 1 szórásúak; $\kappa = E X_{ij}^4$ (normálisnál 3).</p></div>
  <div class="fcard"><span class="flabel">Marchenko–Pastur-tétel (1967)</span>$$\frac{1}{N}\sum_i\delta_{\lambda_i} \Rightarrow f_{\text{MP}}(\lambda)\,d\lambda = \frac{\sqrt{(\lambda_+ - \lambda)(\lambda - \lambda_-)}}{2\pi r\lambda}\mathbb{1}_{\{\lambda_- \lt \lambda \lt \lambda_+\}}d\lambda$$<p>Ha $N, T \to \infty$, $N/T = r \le 1$; a tartó $\lambda_\pm = (1 \pm \sqrt r)^2$. Az előadás a sűrűséget $\rho_{N;T}$-vel jelöli.</p></div>
  <div class="fcard"><span class="flabel">Tulajdonságok</span>$$\int\lambda\,f_{\text{MP}} = 1, \qquad \int(\lambda - 1)^2f_{\text{MP}} = r, \qquad \lambda_+ - \lambda_- = 4\sqrt r$$<p>Ha $r \gt 1$, a mátrix szinguláris: a 0 sajátérték súlya $1 - 1/r$, a többi ugyanezzel a képlettel írható le.</p></div>
</div>
<p>A határesetek világosan mutatják, miért ez az érdekes skála. Ha N rögzített és T → ∞ (vagy általában $N/T \to 0$), akkor $\mathrm{Var}\,W_{ij} \to 0$, a mátrix az egységmátrixhoz tart, és $\lambda_\pm \to 1$: a spektrum az 1-be húzódik össze, ahogy a klasszikus statisztika ígéri. Ha $T \lt N$, a $W$ rangja legfeljebb T, ezért a sajátértékek $(N - T)/N$ része pontosan 0; ha T rögzített és N → ∞, a spektrum a 0-ba húzódik össze. Valódi, nem elfajult határeloszlás csak akkor van, ha $N/T$ egy pozitív számhoz tart. Ha $r \to 1$ (vagyis $T \to N$ felülről), akkor $\lambda_- \to 0$: a legkisebb sajátértékek a nullához közelítenek, és a mátrix inverze felrobban. Ez lesz a portfólióoptimalizálás gondja.</p>
<details class="derive"><summary>Levezetés: az elemek momentumai, a spektrum átlaga és szórása, és a mintavizsga kérdése</summary>
<p><b>1. Az elemek várható értéke.</b> $W_{ij} = \frac1T\sum_t X_{ti}X_{tj}$. Ha $i \ne j$, a két tényező független és 0 várható értékű, így $E W_{ij} = 0$; ha $i = j$, $E X_{ti}^2 = 1$, így $E W_{ii} = 1$.</p>
<p><b>2. Az elemek varianciája.</b> $i \ne j$ esetén a T tag független, mindegyik varianciája $E X_{ti}^2X_{tj}^2 = 1$, így $\mathrm{Var}\,W_{ij} = T/T^2 = 1/T$. A főátlón $\mathrm{Var}\,X_{ti}^2 = \kappa - 1$, így $\mathrm{Var}\,W_{ii} = (\kappa - 1)/T$. A kettő együtt: $(1 + (\kappa - 2)\delta_{ij})/T$.</p>
<p><b>3. A spektrum átlaga.</b> $\frac1N\sum\lambda_i = \frac1N\mathrm{tr}\,W = \frac1N\sum_iW_{ii} \to 1$. A sajátértékek átlaga tehát helyes; a hiba a szóródásukban van.</p>
<p><b>4. A spektrum szóródása.</b> $\frac1N\sum\lambda_i^2 = \frac1N\mathrm{tr}\,W^2 = \frac1N\sum_{i,j}W_{ij}^2$. A főátló N tagja egyenként kb. 1-et ad, a többi $N(N - 1)$ tag egyenként kb. $1/T$-t, így $\frac1N\sum\lambda_i^2 \approx 1 + (N - 1)/T \approx 1 + r$, a variancia pedig $\approx r$. Hiába kicsi minden elem hibája ($1/\sqrt T$), a sok elem hibája a sajátértékekben összeadódik: ezért szóródik a spektrum $4\sqrt r$ széles sávban.</p>
<p><b>5. A mintavizsga 1.8-as feladata.</b> „Mekkora lehet a Marchenko–Pastur-eloszlás tartója?” A tartó $[(1 - \sqrt r)^2, (1 + \sqrt r)^2]$, a szélessége $4\sqrt r$. $r \le 1$ mellett ez $r = 1$-nél a legszélesebb: [0, 4]. Ha megengedjük, hogy $N/T = r \gt 1$, a 0-ba $1 - 1/r$ súly kerül, a folytonos rész tartója ugyanez a képlet, és a szélessége $4\sqrt r$ tetszőlegesen nagy lehet.</p>
<p><b>6. Átlaglevonás.</b> A gyakorlati becslő $\hat\sigma_{ij} = \frac{1}{T - 1}\sum_t Z_{it}Z_{jt}$, ahol $Z_{it} = X_{it} - \bar X_i$. Az átlag levonása egy szabadsági fokot visz el, a határeloszlás ugyanaz marad (T helyett $T - 1$ áll). A fő gond nem ez, hanem az, hogy a valódi hozamok nem függetlenek: erről szól a következő szakasz.</p>
</details>
<div class="viz" id="viz-mp"></div>
</section>

<section class="sec" id="c-piac">
<h2><span class="num">3</span>A piaci kovarianciamátrix spektruma: piac, szektorok és zaj</h2>
<p>Valódi hozamoknál a becsült korrelációs mátrix spektruma három részből áll. Az első egy nagyon nagy sajátérték, a <b>piaci módus</b>: a hozzá tartozó sajátvektor majdnem minden eleme pozitív, ez a teljes gazdaság közös ingadozása (nagyjából egy egyenlő súlyú indexportfólió). Utána néhány közepes sajátérték következik: ezek a <b>szektorok</b> (bankok, energia, technológia) közös mozgásai, és a teljes variancia jelentős részét hordozzák. A maradék, a sajátértékek 90–95%-a, beleesik a Marchenko–Pastur-sávba: ezt nem lehet megkülönböztetni a <b>zajtól</b>. Az előadás ábráján (406 S&amp;P 500 részvény) a legnagyobb sajátérték külön ábrára szorult, annyival nagyobb a többinél, és a közepes sajátértékek eltávolítása után is maradt szisztematikus eltérés a Marchenko–Pastur-alaktól.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Perron–Frobenius-tétel</span>$$A \text{ pozitív elemű} \ \Rightarrow\ \lambda_1 \gt |\lambda_i| \ (i \ge 2), \quad v^{(1)}_i \gt 0$$<p>A legnagyobb sajátérték egyszeres, és a sajátvektor minden eleme pozitív. A korrelációs mátrix elemei többnyire pozitívak, és az állítás ekkor is teljesül.</p></div>
  <div class="fcard"><span class="flabel">Egyfaktoros modell sajátértéke</span>$$C_{ij} = \rho \ (i \ne j) \ \Rightarrow\ \lambda_1 = 1 + (N - 1)\rho, \quad \lambda_2 = \dots = \lambda_N = 1 - \rho$$<p>Már $\rho = 0{,}2$ és 100 részvény esetén $\lambda_1 = 20{,}8$: a teljes variancia ötöde egyetlen irányban van.</p></div>
  <div class="fcard"><span class="flabel">Zajsáv a piac levonása után</span>$$\sigma^2 = 1 - \frac{\lambda_1}{N}, \qquad \lambda_\pm = \sigma^2(1 \pm \sqrt r)^2$$<p>A piaci módus elviszi a variancia $\lambda_1/N$ részét; a maradék zaj Marchenko–Pastur-sávja ennyivel kisebb (Laloux és szerzőtársai, 1999).</p></div>
</div>
<details class="derive"><summary>Levezetés: az egyfaktoros modell spektruma és a jel/zaj határ</summary>
<p><b>1. A modell.</b> Legyen minden standardizált hozam $R_i = \sqrt\rho\,M + \sqrt{1 - \rho}\,\varepsilon_i$, ahol M a piaci faktor, $\varepsilon_i$ független egyedi zaj. Ekkor a korrelációs mátrix $C = (1 - \rho)I + \rho\,\mathbf{1}\mathbf{1}^T$.</p>
<p><b>2. Sajátértékek.</b> Az $\mathbf{1}$ vektorra $C\mathbf{1} = (1 - \rho)\mathbf{1} + \rho N\mathbf{1}$, tehát $\lambda_1 = 1 + (N - 1)\rho$, a sajátvektor az egyenlő súlyú portfólió $v^{(1)} = \mathbf{1}/\sqrt N$. Minden $\mathbf{1}$-re merőleges vektor (például „vedd az 1. részvényt, add el a 2.-at”) sajátvektor $1 - \rho$ sajátértékkel.</p>
<p><b>3. Szektorok.</b> Ha a részvények k egyforma szektorba tartoznak, és szektoron belül még $\rho_s$ többletkorreláció van, akkor $k - 1$ további sajátérték jelenik meg, nagyjából $1 - \rho - \rho_s + (N/k)\rho_s$ nagyságban. A sajátvektoraik a szektorok közötti különbségek (például „bankok mínusz energia”).</p>
<p><b>4. Jel vagy zaj?</b> A mintából becsült sajátértékek közül azokat tekintjük jelnek, amelyek a $\sigma^2(1 + \sqrt r)^2$ felső határ fölött vannak. A határ alatt lévők akkor is lehetnek valódiak, de a mintából nem különböztethetők meg a zajtól. Ezt használja a 6. szakasz szűrése.</p>
</details>
<div class="viz" id="viz-real"></div>
</section>

<section class="sec" id="c-markowitz">
<h2><span class="num">4</span>Markowitz-portfólió: cél, feltevések, megoldás</h2>
<p>A portfólióoptimalizálás célja a lehető legnagyobb hozam a lehető legkisebb kockázat mellett. A kettő ellentmond egymásnak, ezért kompromisszum kell: egy előírt várható hozamhoz keressük a legkisebb kockázatú portfóliót (Markowitz, 1952). A kockázatot a variancia méri, így a feladat egy kvadratikus forma minimalizálása lineáris feltételek mellett. Az előadás feltevései: bármilyen valós (negatív is) mennyiség vehető bármelyik részvényből, a piac likvid, a kereskedésünk nem befolyásolja az árakat, és nincs tranzakciós költség.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Minimum-variancia portfólió</span>$$\min_{w \in \mathbb{R}^N}\sum_{i,j}\sigma_{ij}w_iw_j, \quad \sum_iw_i = 1 \ \Rightarrow\ w^{*}_i = \frac{\sum_j(\Sigma^{-1})_{ij}}{\sum_{j,k}(\Sigma^{-1})_{jk}}$$<p>Mátrixosan $w^{*} = \Sigma^{-1}\mathbf{1}/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$, a minimális variancia $1/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$.</p></div>
  <div class="fcard"><span class="flabel">Markowitz-feladat</span>$$\min_w w^T\Sigma w, \quad w^T\mu = m, \quad w^T\mathbf{1} = 1$$<p>Az optimális portfóliók varianciája: $\sigma^2(m) = \frac{Am^2 - 2Bm + C}{AC - B^2}$, ahol $A = \mathbf{1}^T\Sigma^{-1}\mathbf{1}$, $B = \mathbf{1}^T\Sigma^{-1}\mu$, $C = \mu^T\Sigma^{-1}\mu$. A (σ, m) síkon ez hiperbola: a hatékony front a felső ága.</p></div>
  <div class="fcard"><span class="flabel">Sharpe-ráta</span>$$\max_w\frac{E(\mu_p) - \mu_r}{\sigma_p}$$<p>Kockázatmentes eszköz ($\mu_r$ hozammal) mellett az érintési portfólió maximalizálja. Más célfüggvény is lehet: hasznossági függvény, VaR- vagy CVaR-minimalizálás, stabilis eloszlású hozamok (ott a becsült α is fontos szerepet kap).</p></div>
</div>
<details class="derive"><summary>Levezetés: a minimum-variancia súlyok Lagrange-módszerrel</summary>
<p><b>1. A Lagrange-függvény.</b> $\mathcal{L}(w, \gamma) = w^T\Sigma w - \gamma(\mathbf{1}^Tw - 1)$. A w szerinti derivált nulla: $2\Sigma w = \gamma\mathbf{1}$, tehát $w = \frac{\gamma}{2}\Sigma^{-1}\mathbf{1}$.</p>
<p><b>2. A feltétel.</b> $\mathbf{1}^Tw = \frac\gamma2\mathbf{1}^T\Sigma^{-1}\mathbf{1} = 1$, ebből $\frac\gamma2 = 1/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$, és $w^{*} = \Sigma^{-1}\mathbf{1}/(\mathbf{1}^T\Sigma^{-1}\mathbf{1})$.</p>
<p><b>3. A minimális variancia.</b> $w^{*T}\Sigma w^{*} = \frac{\mathbf{1}^T\Sigma^{-1}\Sigma\Sigma^{-1}\mathbf{1}}{(\mathbf{1}^T\Sigma^{-1}\mathbf{1})^2} = \frac{1}{\mathbf{1}^T\Sigma^{-1}\mathbf{1}}$.</p>
<p><b>4. Miért érzékeny?</b> A spektrális felbontással $\Sigma^{-1}\mathbf{1} = \sum_l\lambda_l^{-1}(v^{(l)T}\mathbf{1})v^{(l)}$. A súlyokat a legkisebb sajátértékek irányai uralják, és éppen ezek a legrosszabbul becsültek (a Marchenko–Pastur-sáv alja a valódi értéknél jóval kisebb). A becsült portfólió ezért olyan „fedezeti” kombinációkra tesz nagy súlyt, amelyek a mintában véletlenül kis varianciájúnak látszottak.</p>
<p><b>5. Két feltétellel.</b> A Markowitz-feladatnál két Lagrange-szorzó kell; a megoldás $w = \Sigma^{-1}(\gamma_1\mathbf{1} + \gamma_2\mu)$, a szorzók egy 2 × 2-es lineáris egyenletrendszerből jönnek, és ebből adódik a hiperbola képlete.</p>
</details>
<div class="deal" data-deal="short"></div>
<h3>Hogyan jön létre egy negatív súly a gyakorlatban?</h3>
<ol class="steps">
  <li><span class="who">Befektető</span><b>Optimalizálás.</b> A becsült μ és Σ alapján kiszámolja a súlyokat; néhány eszköz súlya negatív, például −15%. Ez 1 millió Ft-os portfóliónál 150 ezer Ft értékű shortpozíciót jelent.</li>
  <li><span class="who">Bróker</span><b>Kölcsönzés.</b> A bróker értékpapír-kölcsönzési piacon (jellemzően nagy letétkezelőktől, nyugdíjalapoktól) kölcsönveszi a részvényt. Ehhez fedezetet kell elhelyezni, és kölcsöndíjat kell fizetni; a ritkán kölcsönzött („hard to borrow”) részvényeknél ez drága.</li>
  <li><span class="who">Piac</span><b>Eladás.</b> A kölcsönvett részvényt eladják a tőzsdén; a vételár a fedezeti számlára kerül. Ha közben osztalékot fizetnek, azt a shortoló pótolja a kölcsönadónak.</li>
  <li><span class="who">Elszámolóház</span><b>Napi fedezetkezelés.</b> Ha az ár emelkedik, a veszteséget napi szinten fedezni kell (margin call); ha a fedezet nem elég, a pozíciót lezárják.</li>
  <li><span class="who">Befektető</span><b>Zárás vagy átsúlyozás.</b> Az újrabecsült súlyok szerint a pozíciót módosítja: visszavásárolja és visszaadja a részvényt. Minden átsúlyozás tranzakciós költség; ha a becsült súlyok mintáról mintára nagyot ugranak, ez a költség jelentős.</li>
</ol>
<div class="viz" id="viz-front"></div>
</section>

<section class="sec" id="c-q0">
<h2><span class="num">5</span>A becslési hiba mérése: a q0 mutató</h2>
<p>A valóságban sem a hozamok eloszlását, sem a paramétereit nem ismerjük. A becsült paraméterekkel kapott optimum eltér a valóditól, a súlyoknak véletlen hibája van, és a becsült portfólió valódi kockázata nagyobb, mint az igazi optimumé. A kérdés az, mennyivel. Erre egy szimulációs mérőszám a $q_0$: generálunk egy T hosszú mintát egy ismert eloszlásból, kiszámoljuk belőle a becsült optimális portfóliót ($\hat w$), és összevetjük a valódi optimummal (w) a valódi kovarianciamátrixszal mérve.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Definíció</span>$$q_0 = \sqrt{\frac{\sum_{i,j}\hat w_i\hat w_j\sigma_{ij}}{\sum_{i,j}w_iw_j\sigma_{ij}}} \ \ge\ 1$$<p>A becsült és a valódi optimum varianciájának hányadosából vont gyök. Mindig legalább 1, mert w a valódi minimum.</p></div>
  <div class="fcard"><span class="flabel">A Pafka–Kondor-szabály</span>$$q_0 \approx \Big(1 - \frac{N}{T}\Big)^{-1/2}$$<p>Nem függ a várható értékektől és a szórásoktól. Ha $N/T$ rögzített és $N \to \infty$, $\mathrm{sd}(q_0) \to 0$: a hiba determinisztikussá válik.</p></div>
  <div class="fcard"><span class="flabel">Szükséges mintaméret</span>$$T = \frac{N}{1 - 1/q_0^2}$$<p>Például N = 100 és $q_0 = 1{,}2$ esetén $T = 100/(1 - 1/1{,}44) = 327{,}3$, azaz 328 megfigyelés. A szükséges T lineárisan nő N-nel.</p></div>
</div>
<p>A szabály tanulságai az előadás szerint: ha N rögzített és T csökken, $q_0$ várható értéke és szórása is nő. Ha $N/T \to 1$, akkor $q_0 \to \infty$, és $N/T \gt 1$ esetén nincs is megoldás, mert a becsült kovarianciamátrix nem invertálható. Napi adatból 100 részvényre 10%-os kockázati többlethez ($q_0 = 1{,}1$) $T = 100/(1 - 1/1{,}21) = 576{,}2$, azaz 577 nap, vagyis több mint két év kell; ennyi idő alatt viszont a piac aligha stacionárius. Ha nemcsak a kockázatot, hanem magukat a súlyokat nézzük, a helyzet még rosszabb: a súlyok ingadozása bőven 100% fölötti, a probléma így „szinte reménytelen”.</p>
<details class="derive"><summary>Levezetés: miért éppen (1 − N/T)^(−1/2)? (a Marchenko–Pastur-eloszlás inverz momentumaival)</summary>
<p><b>1. Elég az egységmátrix.</b> Normális hozamoknál a $\hat w$ becslő affin ekvivariáns: ha a hozamokat $\Sigma^{1/2}$-del transzformáljuk, a becsült és a valódi portfólió is ugyanígy transzformálódik, és a varianciák hányadosa eloszlásban nem változik. Ezért feltehető, hogy $\Sigma = I$; ekkor $w = \mathbf{1}/N$, a valódi minimális variancia $1/N$.</p>
<p><b>2. A hányados.</b> A becsült mátrix a Wishart-mátrix, $S$. Ekkor $\hat w = S^{-1}\mathbf{1}/(\mathbf{1}^TS^{-1}\mathbf{1})$, és $\hat w^T\hat w = \mathbf{1}^TS^{-2}\mathbf{1}/(\mathbf{1}^TS^{-1}\mathbf{1})^2$. Az $u = \mathbf{1}/\sqrt N$ egységvektorral: $q_0^2 = N\,\hat w^T\hat w = \dfrac{u^TS^{-2}u}{(u^TS^{-1}u)^2}$.</p>
<p><b>3. Kvadratikus formák a spektrumból.</b> A Wishart-mátrix sajátvektorai „véletlen irányúak”, ezért egy rögzített egységvektorra $u^TS^{-k}u \approx \frac1N\mathrm{tr}\,S^{-k} \to \int\lambda^{-k}f_{\text{MP}}(\lambda)\,d\lambda$.</p>
<p><b>4. Az inverz momentumok.</b> A Marchenko–Pastur-eloszlásra $\int\lambda^{-1}f_{\text{MP}} = \frac{1}{1 - r}$ és $\int\lambda^{-2}f_{\text{MP}} = \frac{1}{(1 - r)^3}$.</p>
<p><b>5. Összerakva.</b> $q_0^2 \to \dfrac{(1 - r)^{-3}}{\big((1 - r)^{-1}\big)^2} = \dfrac{1}{1 - r}$, vagyis $q_0 \to (1 - r)^{-1/2}$, ahol $r = N/T$. Az $r \to 1$ szingularitás a $\lambda_- \to 0$ jelenségből jön: a legkisebb sajátértékek reciproka felrobban.</p>
<p><b>6. A becslő a mintán optimistának látszik.</b> Ugyanígy számolható, hogy a mintán mért (in-sample) minimális variancia $\approx (1 - r)$-szerese a valódinak. A becsült portfólió tehát a mintán jobbnak, a valóságban rosszabbnak látszik az igazi optimumnál; a kettő hányadosa $1/(1 - r)^2$.</p>
</details>
<div class="viz" id="viz-q0"></div>
</section>

<section class="sec" id="c-szures">
<h2><span class="num">6</span>Spektrumszűrés: a zaj kiátlagolása</h2>
<p>Ha a kovarianciamátrix változékonyságának nagy részéért egy alacsony, k dimenziós altér felel, akkor annak bázisát a k legnagyobb sajátértékhez tartozó sajátvektorok adják. A k értékét úgy választjuk, hogy a tapasztalati spektrumhoz Marchenko–Pastur-eloszlást illesztünk, és azokat a sajátértékeket tartjuk meg, amelyek a sáv fölé esnek. A többi sajátérték helyére az átlagukat írjuk. Így a mátrix nyoma (a teljes variancia) nem változik, a legkisebb sajátértékek viszont megnőnek, és az inverz nem nagyítja fel a zajt.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Szűrt kovarianciamátrix</span>$$\tilde\sigma_{ij} = \sum_{l=1}^k\lambda_lv^{(l)}_iv^{(l)}_j + \bar\lambda\sum_{l=k+1}^Nv^{(l)}_iv^{(l)}_j$$<p>$\lambda_1 \ge \dots \ge \lambda_N$ a sajátértékek, $v^{(l)}$ a sajátvektorok, $\bar\lambda$ a $k + 1, \dots, N$ indexű sajátértékek átlaga.</p></div>
  <div class="fcard"><span class="flabel">A k választása</span>$$k = \#\{l : \lambda_l \gt \sigma^2(1 + \sqrt r)^2\}, \quad \sigma^2 = 1 - \frac{\lambda_1}{N}$$<p>Korrelációs mátrixra (egységnyi szórások); kovarianciamátrixnál előbb standardizálunk.</p></div>
  <div class="fcard"><span class="flabel">Mit nyerünk?</span>$$\lambda_{\min}(\tilde\Sigma) = \bar\lambda \gt 0$$<p>A szűrt mátrix $T \lt N$ esetén is invertálható, mert a 0 sajátértékek pozitívvá válnak. Az $N/T = 1$-nél lévő szingularitás eltűnik, és $q_0$ kis $T$ mellett sem lesz túl nagy.</p></div>
</div>
<p>Az előadás összegzése szerint a szűrés sokat segít a kockázaton, a portfóliósúlyok ingadozása viszont nem csökken lényegesen. Más eszközök is vannak: LASSO- vagy ridge-regularizáció (a súlyok büntetése), zsugorító becslők (például a Ledoit–Wolf-féle, amely a mintakovarianciát egy egyszerű célmátrix felé húzza), robusztus modellek, amelyekből konfidenciaintervallum is adódik (és az intervallum legrosszabb esetére optimalizálunk), átlag–VaR vagy átlag–CVaR portfóliók, illetve a Pearson-korreláció helyett páronkénti farokfüggési együtthatókból (főátlóban 1-ekkel) épített mátrix.</p>
<details class="derive"><summary>Levezetés: miért nem változik a teljes variancia, és miért stabilabb az inverz?</summary>
<p><b>1. A nyom megmarad.</b> $\mathrm{tr}\,\tilde\Sigma = \sum_{l \le k}\lambda_l + (N - k)\bar\lambda = \sum_{l \le k}\lambda_l + \sum_{l \gt k}\lambda_l = \mathrm{tr}\,\Sigma$, mert a sajátvektorok egységnyi hosszúak. Az átlagos variancia tehát ugyanannyi.</p>
<p><b>2. Az inverz.</b> $\tilde\Sigma^{-1} = \sum_{l \le k}\lambda_l^{-1}v^{(l)}v^{(l)T} + \bar\lambda^{-1}\sum_{l \gt k}v^{(l)}v^{(l)T}$. A zajirányokban minden reciprok ugyanaz ($1/\bar\lambda$), így a súlyok nem tolódnak el a véletlenül kicsinek becsült irányok felé.</p>
<p><b>3. Mit tesz ez a portfólióval?</b> A zajirányok között a szűrt optimum nem tesz különbséget, a jelirányokban (piac, szektorok) viszont a becsült szerkezetet követi. Ha a valódi zajrész is közel egyforma (mint a faktormodellben), a szűrés közel a valódi optimumhoz visz.</p>
</details>
<div class="viz" id="viz-filter"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Ha minden kovariancia pontos ($1/\sqrt T$ hibával), a mátrix is pontos.</b><p class="ok">✓ Az elemenkénti kis hibák a sajátértékekben összeadódnak: a spektrum $4\sqrt{N/T}$ széles sávban szóródik akkor is, ha a valódi mátrix az egységmátrix. A mátrix „mérete” (N) ugyanolyan fontos, mint T.</p></div>
  <div class="bad"><b>✗ A legkisebb becsült sajátértékek a legbiztonságosabb portfóliók.</b><p class="ok">✓ A Marchenko–Pastur-sáv alja a valódinál jóval kisebb értéket mutat. Ezek a „biztonságos” kombinációk a minta véletlenei; az optimalizálás éppen rájuk tesz nagy súlyt.</p></div>
  <div class="bad"><b>✗ A mintán mért minimális variancia a várható kockázat.</b><p class="ok">✓ A becsült optimum varianciája a mintán optimistán kicsi (kb. $(1 - N/T)$-szeres), a valóságban nagyobb (kb. $1/(1 - N/T)$-szeres) a valódi minimumnál. Mintán kívül kell mérni.</p></div>
  <div class="bad"><b>✗ Hosszabb adatsor mindig jobb.</b><p class="ok">✓ A pontossághoz hosszú ablak kell, de a hozamok eloszlása közben változik. A stacionaritás és a mintaméret közötti ellentmondás miatt a szűrés, regularizáció vagy faktormodell sokszor jobb, mint egyszerűen több adat.</p></div>
  <div class="bad"><b>✗ Ha $N \gt T$, a portfólió nem optimalizálható.</b><p class="ok">✓ A mintakovariancia ekkor szinguláris, de a szűrt (vagy zsugorított) mátrix invertálható, és értelmes, alacsony $q_0$-jú portfóliót ad.</p></div>
  <div class="bad"><b>✗ A szűrés stabillá teszi a súlyokat.</b><p class="ok">✓ A kockázat sokat javul, a súlyok mintáról mintára való ingadozása viszont nagy marad. Ha a súlyok számítanak (tranzakciós költség), korlátok vagy büntetőtagok is kellenek.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Mondd ki Wigner tételét, és vázold a bizonyítás lépéseit! (mintavizsga)</summary>
<div class="ans">Ha X szimmetrikus, független, standard normális (vagy általánosabban 0 várható értékű, 1 szórású, véges momentumú) elemekből áll, akkor $\frac1N\sum_i\delta_{\lambda_i/(2\sqrt N)}$ gyengén a $\frac2\pi\sqrt{1 - \lambda^2}$ sűrűségű félkör-eloszláshoz tart. Bizonyítás: a momentumok a nyomokból számolhatók, $E\,Y_{Nk}$ a fákat bejáró zárt utak révén a Catalan-számokhoz ($C_m/4^m$) tart, a variancia $c_k/N^2$ rendű, Borel–Cantelli miatt majdnem biztos a konvergencia, a sorozat feszes, és a Carleman-feltétel miatt a momentumok egyértelműen meghatározzák a határt.</div></details>
<details><summary>Mekkora a Marchenko–Pastur-eloszlás tartója, és mikor a legszélesebb? (mintavizsga 1.8)</summary>
<div class="ans">$[(1 - \sqrt r)^2, (1 + \sqrt r)^2]$, a szélessége $4\sqrt r$. $r \le 1$ esetén $r = 1$-nél a legszélesebb, [0, 4]. Ha $N/T = r \gt 1$, a 0-ban $1 - 1/r$ tömeg van, a folytonos rész szélessége $4\sqrt r$, ami tetszőlegesen nagy lehet.</div></details>
<details><summary>Mennyi a Wishart-mátrix elemeinek várható értéke és varianciája?</summary>
<div class="ans">$E W_{ij} = \delta_{ij}$, $\mathrm{Var}\,W_{ij} = (1 + (\kappa - 2)\delta_{ij})/T$, ahol $\kappa = E X^4$. Normális elemeknél a főátlón $2/T$, azon kívül $1/T$.</div></details>
<details><summary>Miért nincs nem elfajult határeloszlás, ha N/T → 0 vagy N/T → ∞?</summary>
<div class="ans">Ha $N/T \to 0$, az elemek varianciája 0-hoz tart, a mátrix az egységmátrixhoz konvergál, a spektrum az 1-be húzódik. Ha $T \lt N$, a mátrix rangja legfeljebb T, a 0 sajátérték súlya $(N - T)/N$, és $N/T \to \infty$ esetén a spektrum a 0-ba húzódik. Csak $N/T \to r \in (0, \infty)$ ad nem triviális határt.</div></details>
<details><summary>Mi a q0, és mekkora mintaméret kell N = 50 részvényhez, ha legfeljebb 5% kockázati többletet engedünk meg?</summary>
<div class="ans">$q_0 = \sqrt{\hat w^T\Sigma\hat w / w^T\Sigma w}$; a becsült optimum valódi szórása és az igazi minimális szórás hányadosa. $q_0 \approx (1 - N/T)^{-1/2}$, így $T = N/(1 - 1/q_0^2) = 50/(1 - 1/1{,}1025) = 50/0{,}0930 \approx 538$ megfigyelés.</div></details>
<details><summary>Miért van a becsült korrelációs mátrixnak egy kiugróan nagy sajátértéke, és milyen a sajátvektora?</summary>
<div class="ans">A részvények közös piaci faktor szerint mozognak, a korrelációk többnyire pozitívak. A Perron–Frobenius-tétel szerint pozitív elemű mátrix legnagyobb sajátértéke egyszeres, és a sajátvektor minden eleme pozitív: ez a „piaci portfólió”. Egyfaktoros modellben $\lambda_1 = 1 + (N - 1)\rho$.</div></details>
<details><summary>Hogyan szűrjük a kovarianciamátrixot, és mit nyerünk vele?</summary>
<div class="ans">Spektrálisan felbontjuk, a Marchenko–Pastur-sáv fölötti k sajátértéket megtartjuk, a többit az átlagukkal helyettesítjük: $\tilde\sigma_{ij} = \sum_{l \le k}\lambda_lv^{(l)}_iv^{(l)}_j + \bar\lambda\sum_{l \gt k}v^{(l)}_iv^{(l)}_j$. A nyom nem változik, a kis sajátértékek megnőnek, a mátrix $T \lt N$ esetén is invertálható, és $q_0$ kisebb lesz, főleg $N/T \approx 1$ körül. A súlyok ingadozása viszont nem csökken lényegesen.</div></details>
<details><summary>Mi történik a spektrummal, ha a mátrixelemek végtelen szórású stabilis eloszlásúak?</summary>
<div class="ans">A momentummódszer nem működik, és a határeloszlás nem korlátos tartójú: polinomiális farka van, vagyis néhány nagyon nagy sajátérték is megjelenik. Vastag farkú hozamoknál ezért a „kilógó” sajátértékek egy része nem feltétlenül jel.</div></details>
</div>
</section>
`;

  // ---------- 1. Wigner-mátrix ----------
  const t3 = g => { const z = normal(g); let w = 0; for (let k = 0; k < 3; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / 3); };
  const ELEM = {
    norm: { name: 'normális', gen: g => normal(g), k4: 3 },
    rad: { name: '±1 (érmedobás)', gen: g => g() < 0.5 ? -1 : 1, k4: 1 },
    unif: { name: 'egyenletes', gen: g => Math.sqrt(3) * (2 * g() - 1), k4: 1.8 },
    t5: { name: 't₅ (vastag farkú)', gen: g => { const z = normal(g); let w = 0; for (let k = 0; k < 5; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / 5) / Math.sqrt(5 / 3); }, k4: 9 },
    cauchy: { name: 'Cauchy (végtelen szórás)', gen: g => Math.tan(Math.PI * (g() - 0.5)), k4: Infinity },
  };
  const CAT = [1, 2, 5, 14, 42];
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const TB = (v, d) => { if (!isFinite(v) || Math.abs(v) < 1e4) return F(v, d); const e = Math.floor(Math.log10(Math.abs(v))); return `${F(v / 10 ** e, 1)}\\cdot 10^{${e}}`; };
  const big = v => { if (!isFinite(v) || Math.abs(v) < 1e4) return n3(v); const e = Math.floor(Math.log10(Math.abs(v))); return n1(v / 10 ** e) + '·10' + String(e).split('').map(c => SUP[c]).join(''); };
  function vizWigner(root) {
    const f = frame(root, 'A Wigner-mátrix spektruma és a félkörtörvény', 'Egy N × N szimmetrikus véletlen mátrix sajátértékei 2√N-nel osztva. Bal oldalon a hisztogram és a félkör-sűrűség (szaggatott), jobb oldalon a páros momentumok aránya a félkör momentumaihoz (1 = tökéletes egyezés). Válts elemeloszlást: a határ ugyanaz, kivéve a végtelen szórású Cauchy-elemeket.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'mátrixméret N', min: 20, max: 400, step: 20, value: 200, format: n0 }, go);
    const getE = choice(f, ['norm', 'rad', 'unif', 't5', 'cauchy'].map(k => [k, ELEM[k].name]), 'norm', upd);
    let seed = 1; buttons(f, [['Új mátrix', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, E = ELEM[getE()], g = rng(11 + seed * 37), A = Array.from({ length: N }, () => new Float64Array(N));
      let s2 = 0; for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) { const v = E.gen(g); A[i][j] = v; A[j][i] = v; s2 += (i === j ? 1 : 2) * v * v; }
      const lam = symEig(A, false).val, sc = lam.map(l => l / (2 * Math.sqrt(N)));
      const nb = Math.max(12, Math.min(48, Math.round(2.4 * Math.sqrt(N)))), h = hist(sc, -1.5, 1.5, nb, N);
      const semi = []; for (let k = 0; k <= 200; k++) { const x = -1 + k / 100; semi.push([x, 2 / Math.PI * Math.sqrt(Math.max(0, 1 - x * x))]); }
      const ym = Math.max(h.max, 2 / Math.PI) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-1.5, 1.5], label: 'λ / (2√N)', format: fa, ticks: 6 }, y: { domain: [0, ym], label: 'sűrűség', format: fa },
        legend: [{ label: `sajátértékek (N = ${N})`, color: C1 }, { label: 'félkör: (2/π)√(1 − λ²)', color: C2 }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.3 }, { type: 'line', data: h.pts, color: C1, width: 1.3, hover: false }, { type: 'line', data: semi, color: C2, width: 2.2, dash: '6 4', name: 'félkör' }],
        tooltip: (p, s) => `λ/(2√N) = ${n2(p[0])}<br>sűrűség ${n3(p[1])}` });
      const mom = [1, 2, 3, 4, 5].map(k => sc.reduce((a, x) => a + x ** (2 * k), 0) / N), th = CAT.map((c, i) => c / 4 ** (i + 1)), ratio = mom.map((m, i) => m / th[i]);
      const clip = v => Math.min(1.97, v);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [1, 11], label: 'momentum rendje (2k)', format: n0, ticks: 5 }, y: { domain: [0, 2], label: 'empirikus / félkör', format: fa },
        legend: [{ label: 'empirikus momentum / félkör momentum', color: C1, point: true }, { label: 'tökéletes egyezés', color: MUTED }],
        series: [{ type: 'hline', value: 1, color: MUTED, dash: '1 0', width: 1 }, { type: 'points', data: ratio.map((v, i) => [2 * i + 2, clip(v)]), color: C1, r: 6, name: 'arány' }],
        tooltip: p => { const i = Math.round(p[0] / 2) - 1; return `m<sub>${2 * i + 2}</sub> = ${n3(mom[i])}<br>félkör: ${n3(th[i])}<br>arány: ${n3(ratio[i])}`; } });
      const lmax = sc[0], lmin = sc[N - 1], cau = getE() === 'cauchy';
      f.out.innerHTML = `<span>legnagyobb: <b>${big(lmax)}</b></span><span>legkisebb: <b>${big(lmin)}</b></span><span>m₂ = <b>${big(mom[0])}</b> (félkör 0,25)</span><span>m₄ = <b>${big(mom[1])}</b> (0,125)</span>${h.out ? `<span>a [−1,5; 1,5] sávon kívül: <b>${h.out}</b> sajátérték</span>` : ''}`;
      const steps = [
        ['Miért 2√N a skála? A sajátértékek négyzetösszege a mátrix elemeinek négyzetösszege (a nyom invariáns), ami N² tagból áll, egyenként átlagosan 1. A sajátértékek négyzetes átlaga tehát kb. N, a nagyságrendjük √N:', String.raw`\frac{1}{N}\sum_i\lambda_i^2 = \frac{1}{N}\mathrm{tr}(X^2) = \frac{1}{N}\sum_{i,j}X_{ij}^2 = ${TB(s2 / N, 1)} ${cau ? '\\gg' : '\\approx'} N = ${N}`],
        ['A skálázott második momentum ebből: osztás 4N-nel. A félkör második momentuma 1/4 (C₁ = 1):', String.raw`m_2 = \frac{1}{N}\sum_i\Big(\frac{\lambda_i}{2\sqrt N}\Big)^2 = \frac{${TB(s2 / N, 1)}}{4\cdot ${N}} = ${TB(mom[0], 4)} \quad\text{vs.}\quad \frac{C_1}{4} = 0{,}25`],
        [cau ? 'A félkör negyedik és hatodik momentuma a Catalan-számokból jön (2 és 5); Cauchy-elemeknél a mért értékek nagyságrendekkel nagyobbak, mert a momentumok nem léteznek:' : 'A negyedik és a hatodik momentum a Catalan-számokkal (2 és 5) egyezik, mert a domináns zárt utak fákat járnak be:', String.raw`m_4 = ${TB(mom[1], 4)} \ \text{vs.}\ \frac{C_2}{4^2} = \frac{2}{16} = 0{,}125, \qquad m_6 = ${TB(mom[2], 4)} \ \text{vs.}\ \frac{C_3}{4^3} = \frac{5}{64} = ${F(5 / 64, 4)}`],
        [cau ? 'A spektrum szélei: Cauchy-elemeknél a legnagyobb skálázott sajátérték messze 1 fölött van, nincs korlátos tartó.' + ' ' : '' + `A spektrum szélei: a legnagyobb és a legkisebb skálázott sajátérték ±1 közelében van. A széleken az eltérés N^(−2/3) nagyságrendben csökken (Tracy–Widom-ingadozás), ezért ${N} méretnél is látható még.`, String.raw`\frac{\lambda_{\max}}{2\sqrt N} = ${TB(lmax, 3)}, \qquad \frac{\lambda_{\min}}{2\sqrt N} = ${TB(lmin, 3)}`],
      ];
      if (getE() === 'cauchy') steps.push(['Cauchy-elemeknél nincs szórás, a momentummódszer összeomlik: néhány óriási elem uralja a mátrixot, és a sajátértékek egy része messze kívül esik a [−1, 1] sávon. A határeloszlás ilyenkor nem korlátos, polinomiális farkú (stabilis elemekre ez az előadás általánosítása).', String.raw`\max_{i,j}|X_{ij}| \gg 2\sqrt N = ${F(2 * Math.sqrt(N), 1)}, \qquad \#\{|\lambda_i| \gt 2\sqrt N\cdot 1{,}5\} = ${h.out}`]);
      else steps.push([`Univerzalitás: a(z) ${E.name} elemek negyedik momentuma κ = ${isFinite(E.k4) ? n1(E.k4) : '∞'}, mégis ugyanaz a félkör a határ. A momentumok vezető tagja csak a szórástól függ; a magasabb momentumok hatása 1/N-nel eltűnik.`, String.raw`\frac{m_{2k}}{C_k/4^k}:\ ${ratio.map((v, i) => `${2 * i + 2} \\mapsto ${TB(v, 3)}`).join(',\\ ')}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Wishart-mátrix és Marchenko–Pastur ----------
  function vizMP(root) {
    const f = frame(root, 'A mintakovariancia-mátrix spektruma: Marchenko–Pastur', 'N független, standardizált eszköz T napi hozamából becsült kovarianciamátrix (W = XᵀX/T). A valódi mátrix az egységmátrix, minden valódi sajátérték 1. Bal oldalon a becsült sajátértékek hisztogramja és a Marchenko–Pastur-sűrűség (szaggatott); r > 1 esetén a nulla sajátértékek nem látszanak a hisztogramon. Jobb oldalon a λ± sávhatárok r függvényében, a pontok a mostani minta legkisebb és legnagyobb (nem nulla) sajátértéke.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'eszközök száma N', min: 50, max: 300, step: 50, value: 150, format: n0 }, go);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.1, max: 2, step: 0.05, value: 0.5, format: n2 }, go);
    const getE = choice(f, [['norm', 'normális hozamok'], ['t5', 't₅ (vastag farkú)'], ['rad', '±1']], 'norm', upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const N = sN.value, T = Math.max(2, Math.round(N / sR.value)), r = N / T, E = ELEM[getE()], g = rng(5 + seed * 97), X = [];
      for (let t = 0; t < T; t++) { const row = new Float64Array(N); for (let i = 0; i < N; i++) row[i] = E.gen(g); X.push(row); }
      const W = sampleCov(X, false), lam = symEig(W, false).val, tol = 1e-8 * lam[0], nz = lam.filter(l => l > tol), z = N - nz.length;
      const lm = (1 - Math.sqrt(r)) ** 2, lp = (1 + Math.sqrt(r)) ** 2, x1 = Math.max(lp, nz[0]) * 1.12;
      const h = hist(nz, 0, x1, 40, N), dens = []; for (let k = 1; k < 400; k++) { const l = lm + (lp - lm) * k / 400; dens.push([l, mpDens(l, r)]); }
      const dmid = mpDens(lm + (lp - lm) * 0.3, r), ym = Math.max(h.max * 1.15, dmid * 1.4);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, x1], label: 'sajátérték λ', format: fa, ticks: 5 }, y: { domain: [0, ym], label: 'sűrűség', format: fa },
        legend: [{ label: `becsült sajátértékek (T = ${T})`, color: C1 }, { label: 'Marchenko–Pastur', color: C2 }, { label: 'valódi érték: 1', color: MUTED }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.3 }, { type: 'line', data: h.pts, color: C1, width: 1.3, hover: false }, { type: 'line', data: dens, color: C2, width: 2.2, dash: '6 4', name: 'Marchenko–Pastur' },
          { type: 'vline', value: 1, color: MUTED, dash: '2 4', width: 1.2 }],
        tooltip: (p, s) => `λ = ${n2(p[0])}<br>sűrűség ${n3(p[1])}` });
      const rg = []; for (let k = 0; k <= 100; k++) rg.push(0.02 + 1.98 * k / 100);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 2], label: 'r = N/T', format: fa, ticks: 5 }, y: { domain: [0, Math.max(6.2, nz[0] * 1.05)], label: 'sajátérték', format: fa },
        legend: [{ label: 'λ₊ = (1 + √r)²', color: C2 }, { label: 'λ₋ = (1 − √r)²', color: C1 }, { label: 'a minta szélső sajátértékei', color: C4, point: true }],
        series: [{ type: 'area', data: rg.map(x => [x, (1 + Math.sqrt(x)) ** 2]), base: 0, color: C3, opacity: 0.08 }, { type: 'line', data: rg.map(x => [x, (1 + Math.sqrt(x)) ** 2]), color: C2, width: 2, name: 'λ₊' },
          { type: 'line', data: rg.map(x => [x, (1 - Math.sqrt(x)) ** 2]), color: C1, width: 2, name: 'λ₋' }, { type: 'hline', value: 1, color: MUTED, dash: '2 4', width: 1 },
          { type: 'points', data: [[r, nz[0]], [r, nz[nz.length - 1]]], color: C4, r: 6, name: 'minta' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>r = ${n2(p[0])}<br>λ = ${n3(p[1])}` });
      const m1 = lam.reduce((a, l) => a + l, 0) / N, m2 = lam.reduce((a, l) => a + l * l, 0) / N, vr = m2 - m1 * m1;
      let od = 0, oc = 0; for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { od += W[i][j] ** 2; oc++; }
      f.out.innerHTML = `<span>T = <b>${T}</b>, r = <b>${n3(r)}</b></span><span>MP-sáv: <b>[${n3(lm)}; ${n3(lp)}]</b></span><span>minta: <b>[${n3(nz[nz.length - 1])}; ${n3(nz[0])}]</b></span>${z ? `<span>nulla sajátérték: <b>${z}</b> db</span>` : ''}`;
      const steps = [
        [`N = ${N} eszköz és T = ${T} nap, a dimenzióarány és a Marchenko–Pastur-sáv határai:`, String.raw`r = \frac{N}{T} = \frac{${N}}{${T}} = ${F(r, 3)}, \qquad \lambda_\pm = (1 \pm \sqrt{${F(r, 3)}})^2 = ${F(lp, 3)},\ ${F(lm, 3)}`],
        [`Minden elem jól becsült: a főátlón kívüli elemek szórása kb. 1/√T. Itt a ${oc} elem négyzetes átlagából:`, String.raw`\sqrt{\overline{W_{ij}^2}} = ${F(Math.sqrt(od / oc), 4)} \approx \frac{1}{\sqrt T} = ${F(1 / Math.sqrt(T), 4)}`],
        ['A sajátértékek átlaga helyes (a nyom a főátló összege, ami kb. N):', String.raw`\frac{1}{N}\sum_i\lambda_i = \frac{1}{N}\mathrm{tr}\,W = ${F(m1, 4)} \approx 1`],
        ['A szóródásuk viszont kb. r, mert a sok kis elemhiba a sajátértékekben összeadódik:', String.raw`\frac{1}{N}\sum_i\lambda_i^2 - \Big(\frac{1}{N}\sum_i\lambda_i\Big)^2 = ${F(vr, 3)} \approx r = ${F(r, 3)}`],
        ['A minta szélső sajátértékei közel vannak a sáv határaihoz. A valódi érték mindegyiknél 1 lenne:', String.raw`\lambda_{\max} = ${F(nz[0], 3)}\ (\lambda_+ = ${F(lp, 3)}), \qquad \lambda_{\min} = ${F(nz[nz.length - 1], 3)}\ (\lambda_- = ${F(lm, 3)})`],
      ];
      if (z) steps.push([`Mivel T < N, a mátrix rangja legfeljebb T, ezért N − T = ${z} sajátérték pontosan 0 (súlyuk 1 − 1/r). A mátrix nem invertálható, minimum-variancia portfólió nem számolható belőle.`, String.raw`\frac{N - T}{N} = \frac{${z}}{${N}} = ${F(z / N, 3)} = 1 - \frac{1}{r}`]);
      else steps.push(['A kovarianciamátrix inverzében a legkisebb sajátérték reciproka a legnagyobb. A valódi inverz minden sajátértéke 1, a becslésé viszont ekkora is lehet: ezt fogja felnagyítani a portfólióoptimalizálás.', String.raw`\frac{1}{\lambda_{\min}} = \frac{1}{${F(nz[nz.length - 1], 3)}} = ${F(1 / nz[nz.length - 1], 2)}, \qquad \frac{1}{\lambda_-} = ${F(1 / lm, 2)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Piaci spektrum: faktormodell ----------
  const SECC = [C1, C2, C3, C4, MUTED];
  function vizReal(root) {
    const f = frame(root, 'Piac, szektorok és zaj egy szimulált részvénypiacon', '100 részvény standardizált napi hozama: egy közös piaci faktor, 5 szektor (20–20 részvény) és egyedi zaj. A mintából becsült mátrix sajátértékei (bal): a legnagyobb (piac) a skálán kívül esik, a szektorok kilógnak a Marchenko–Pastur-sávból (szaggatott, a piaci variancia levonásával), a többi a sávba esik. Jobb oldalon a kiválasztott sajátvektor elemei, szektorok szerint színezve.');
    const go = later(upd);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: n2 }, go);
    const sM = slider(f.ctr, { label: 'piaci korreláció ρ', min: 0, max: 0.5, step: 0.05, value: 0.2, format: n2 }, go);
    const sS = slider(f.ctr, { label: 'szektoron belüli többlet ρₛ', min: 0, max: 0.3, step: 0.05, value: 0.1, format: n2 }, go);
    const getV = choice(f, [['0', '1. sajátvektor (piac)'], ['1', '2. sajátvektor'], ['2', '3. sajátvektor']], '0', upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const N = 100, K = 5;
    function upd() {
      const T = Math.round(N / sR.value), r = N / T, rm = sM.value, rs = sS.value, g = rng(84 + seed * 61);
      const X = factorSample(g, N, T, K, rm, rs), S = sampleCov(X, true), E = symEig(S, true), lam = E.val;
      const s2 = 1 - lam[0] / N, lp = s2 * (1 + Math.sqrt(r)) ** 2, lm = s2 * (1 - Math.sqrt(r)) ** 2, big = lam.filter(l => l > lp).length;
      const t1 = 1 - rm - rs + N * rm + (N / K) * rs, ts = 1 - rm - rs + (N / K) * rs, tn = 1 - rm - rs;
      const x1 = Math.max(lp * 1.35, (lam[1] || lp) * 1.1), h = hist(lam, 0, x1, 40, N);
      const dens = []; for (let k = 1; k < 300; k++) { const l = lm + (lp - lm) * k / 300; dens.push([l, mpDens(l, r, s2)]); }
      const ym = Math.max(h.max, mpDens(lm + (lp - lm) * 0.3, r, s2) * 1.3) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, x1], label: 'sajátérték λ', format: fa, ticks: 5 }, y: { domain: [0, ym], label: 'sűrűség', format: fa },
        legend: [{ label: 'becsült sajátértékek', color: C1 }, { label: 'Marchenko–Pastur σ²-tel', color: C2 }, { label: 'λ₊ fölött: jel', color: C4, point: true }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.3 }, { type: 'line', data: h.pts, color: C1, width: 1.3, hover: false }, { type: 'line', data: dens, color: C2, width: 2.2, dash: '6 4', name: 'MP' },
          { type: 'vline', value: lp, color: C2, dash: '2 4', width: 1.2 }, { type: 'points', data: lam.filter(l => l > lp && l < x1).map(l => [l, ym * 0.04]), color: C4, r: 5, name: 'jel' }],
        tooltip: (p, s) => s.name === 'jel' ? `sajátérték: ${n2(p[0])}` : `λ = ${n2(p[0])}<br>sűrűség ${n3(p[1])}` });
      const li = +getV(), v = E.vec[li], sgn = v.reduce((a, x) => a + x, 0) < 0 ? -1 : 1, comp = Array.from(v, x => sgn * x), ma = Math.max(...comp.map(Math.abs)) * 1.15;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, N + 1], label: 'részvény sorszáma', format: n0, ticks: 5 }, y: { domain: [-ma, ma], label: `v(${li + 1}) elemei`, format: fa },
        legend: [0, 1, 2, 3, 4].map(s => ({ label: `${s + 1}. szektor`, color: SECC[s], point: true })),
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }].concat(li === 0 ? [{ type: 'hline', value: 1 / Math.sqrt(N), color: MUTED, dash: '4 4', width: 1 }] : [])
          .concat([0, 1, 2, 3, 4].map(s => ({ type: 'points', data: comp.map((c, i) => [i + 1, c]).filter((p, i) => i % K === s), color: SECC[s], r: 3.2, ring: false, name: `${s + 1}. szektor` }))),
        tooltip: (p, s) => `<b>${s.name}</b><br>${p[0]}. részvény: ${n3(p[1])}` });
      const pos1 = Array.from(E.vec[0]).filter(x => x * sgn0(E.vec[0]) > 0).length, sig = lam.slice(0, big).reduce((a, l) => a + l, 0);
      f.out.innerHTML = `<span>λ₁ = <b>${n2(lam[0])}</b> (valódi ${n2(t1)})</span><span>λ₊ = <b>${n3(lp)}</b></span><span>λ₊ fölött: <b>${big}</b> sajátérték</span><span>a jel varianciahányada: <b>${n0(100 * sig / N)}%</b></span>`;
      explain(f.calc, null, [
        [`A valódi korrelációs mátrix sajátértékei a faktormodellből (N = ${N}, 5 szektor, ${N / K} részvény szektoronként): egy piaci, négy szektor-, és ${N - K} zaj-sajátérték:`, String.raw`\lambda_1 = 1 - \rho - \rho_s + N\rho + \tfrac{N}{5}\rho_s = ${F(t1, 2)}, \quad \lambda_{2..5} = 1 - \rho - \rho_s + \tfrac{N}{5}\rho_s = ${F(ts, 2)}, \quad \lambda_{6..${N}} = ${F(tn, 2)}`],
        [`T = ${T} napból becsülve a legnagyobb sajátérték jól látszik. A mintavételi szórása kb. λ₁·√(2/T), vagyis a hibája a nagyságához képest kicsi, de abszolút értékben a zajsáv szélességével összemérhető:`, String.raw`\hat\lambda_1 = ${F(lam[0], 2)}, \quad \lambda_1\sqrt{2/T} = ${F(t1 * Math.sqrt(2 / T), 2)}, \qquad \frac{\hat\lambda_1}{N} = ${F(lam[0] / N, 3)} \ \text{(a teljes variancia ennyi része)}`],
        ['A zajsáv: a piaci módus elviszi a variancia λ₁/N részét, a maradékra illesztett Marchenko–Pastur-sáv felső határa a jel/zaj küszöb:', String.raw`\sigma^2 = 1 - \frac{${F(lam[0], 2)}}{${N}} = ${F(s2, 3)}, \qquad \lambda_+ = \sigma^2(1 + \sqrt{${F(r, 2)}})^2 = ${F(lp, 3)}`],
        [`A küszöb fölött ${big} sajátérték van (a modellben ${rs > 0 ? 5 : 1} valódi jel van${rs > 0 && big < 5 ? '; ha kevesebbet találunk, a szektorhatás a zajba veszett, mert gyenge vagy kevés a megfigyelés' : ''}). Ezek a variancia ennyi részét hordozzák, miközben a sajátértékek ${n0(100 * (N - big) / N)}%-a a zajsávban van:`, String.raw`\frac{1}{N}\sum_{l \le ${big}}\hat\lambda_l = \frac{${F(sig, 2)}}{${N}} = ${F(sig / N, 3)}`],
        [`Perron–Frobenius: a piaci sajátvektor elemei (előjelét úgy választva, hogy az összeg pozitív legyen) közül ${pos1} pozitív a ${N}-ből; ideális esetben mind 1/√N = ${n2(1 / Math.sqrt(N))} körül van, vagyis a piaci módus egy egyenlő súlyú indexportfólió. A 2. és 3. sajátvektor szektorokat állít szembe egymással (a pontok szektoronként csoportosulnak).`, String.raw`v^{(1)}_i \approx \frac{1}{\sqrt{${N}}} = ${F(1 / Math.sqrt(N), 3)}, \qquad \#\{i : v^{(1)}_i \gt 0\} = ${pos1}`],
      ]);
    }
    const sgn0 = v => v.reduce((a, x) => a + x, 0) < 0 ? -1 : 1;
    upd();
  }

  // ---------- 4. Hatékony front: valódi, becsült és megvalósult ----------
  function frontier(mu, S) {
    const L = chol(S); if (!L) return null; const N = mu.length, one = new Float64Array(N).fill(1), a = cholSolve(L, one), b = cholSolve(L, mu);
    const A = a.reduce((s, v) => s + v, 0), B = dot(a, mu), C = dot(b, mu), D = A * C - B * B;
    const w = m => { const g1 = (C - B * m) / D, g2 = (A * m - B) / D; return Array.from(a, (v, i) => g1 * v + g2 * b[i]); };
    return { A, B, C, D, w, sd: m => Math.sqrt(Math.max(0, (A * m * m - 2 * B * m + C) / D)), mg: B / A, sg: 1 / Math.sqrt(A) };
  }
  function vizFront(root) {
    const f = frame(root, 'Hatékony front: a valódi, a becsült és a ténylegesen elért', '10 részvény (várható hozam 4–13%, szórás 12–30% évente, 0,3-as páronkénti korreláció). T havi hozamból becsüljük a várható hozamokat és a kovarianciamátrixot. Kék: a valódi front. Rózsaszín: a mintából becsült front, ahogy a mintán látszik. Narancs: ugyanazok a becsült portfóliók a valódi paraméterekkel mérve, vagyis amit ténylegesen elérünk. A pontok a minimum-variancia portfóliók.');
    const go = later(upd);
    const sT = slider(f.ctr, { label: 'megfigyelések T (hónap)', min: 24, max: 360, step: 12, value: 60, format: n0 }, go);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const N = 10;
    const mu = Array.from({ length: N }, (_, i) => 0.04 + 0.01 * i), sd = Array.from({ length: N }, (_, i) => 0.12 + 0.02 * i);
    const Sig = sd.map((si, i) => Float64Array.from(sd, (sj, j) => si * sj * (i === j ? 1 : 0.3))), Lt = chol(Sig.map(r => r.map(v => v / 12)));
    const TR = frontier(mu, Sig);
    function upd() {
      const T = sT.value, g = rng(41 + seed * 53), X = [];
      for (let t = 0; t < T; t++) { const z = Array.from({ length: N }, () => normal(g)), row = new Float64Array(N); for (let i = 0; i < N; i++) { let s = mu[i] / 12; for (let k = 0; k <= i; k++) s += Lt[i][k] * z[k]; row[i] = s; } X.push(row); }
      const mh = new Float64Array(N); X.forEach(r => r.forEach((v, i) => mh[i] += 12 * v / T));
      const Sh = sampleCov(X, true).map(r => r.map(v => 12 * v)), ES = frontier(mh, Sh);
      const ms = []; for (let k = 0; k <= 80; k++) ms.push(-0.02 + 0.3 * k / 80);
      const tru = ms.map(m => [100 * TR.sd(m), 100 * m]), est = ms.map(m => [100 * ES.sd(m), 100 * m]);
      const real = ms.map(m => { const w = ES.w(m); return [100 * Math.sqrt(quadForm(Sig, w)), 100 * dot(w, mu)]; });
      const wg = ES.w(ES.mg), gReal = [100 * Math.sqrt(quadForm(Sig, wg)), 100 * dot(wg, mu)];
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 40], label: 'szórás σ (%/év)', format: n0, ticks: 5 }, y: { domain: [-2, 25], label: 'várható hozam (%/év)', format: n0 },
        legend: [{ label: 'valódi front', color: C1 }, { label: 'becsült (a mintán)', color: C2 }, { label: 'ténylegesen elért', color: C4 }],
        series: [{ type: 'line', data: tru, color: C1, width: 2.4, name: 'valódi' }, { type: 'line', data: est, color: C2, width: 2, dash: '6 4', name: 'becsült' }, { type: 'line', data: real, color: C4, width: 2, name: 'elért' },
          { type: 'points', data: [[100 * TR.sg, 100 * TR.mg]], color: C1, r: 5.5, name: 'valódi GMV' }, { type: 'points', data: [[100 * ES.sg, 100 * ES.mg]], color: C2, r: 5.5, name: 'becsült GMV' }, { type: 'points', data: [gReal], color: C4, r: 5.5, name: 'elért GMV' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>σ = ${n1(p[0])}%<br>hozam = ${n1(p[1])}%` });
      const q0 = gReal[0] / (100 * TR.sg), rr = N / T;
      Rp.innerHTML = hbarsHTML('A minimum-variancia portfólió szórása (%/év)', [['valódi optimum', 100 * TR.sg, C1, n2(100 * TR.sg) + '%'], ['becsült, a mintán', 100 * ES.sg, C2, n2(100 * ES.sg) + '%'], ['becsült, valójában', gReal[0], C4, n2(gReal[0]) + '%']], Math.max(100 * TR.sg, 100 * ES.sg, gReal[0]))
        + hbarsHTML('Becsült súlyok (minimum-variancia), 10 részvény', Array.from(wg, (w, i) => [`${i + 1}. (σ ${n0(100 * sd[i])}%)`, Math.abs(w), w < 0 ? C2 : C1, (w < 0 ? '−' : '') + n0(100 * Math.abs(w)) + '%']), Math.max(...wg.map(Math.abs)));
      f.out.innerHTML = `<span>q0 (GMV) = <b>${n3(q0)}</b></span><span>elmélet (1 − N/T)^(−1/2) = <b>${n3(1 / Math.sqrt(1 - rr))}</b></span><span>N/T = <b>${n3(rr)}</b></span>`;
      const wt = TR.w(TR.mg);
      explain(f.calc, null, [
        ['A valódi paraméterekből: a front képletének együtthatói és a minimum-variancia (GMV) portfólió szórása:', String.raw`A = \mathbf{1}^T\Sigma^{-1}\mathbf{1} = ${F(TR.A, 2)}, \quad B = ${F(TR.B, 3)}, \quad C = ${F(TR.C, 4)}, \qquad \sigma_{\text{GMV}} = \frac{1}{\sqrt A} = ${F(100 * TR.sg, 2)}\%`],
        [`T = ${T} havi hozamból becsülve ugyanez a mintán: a becsült minimum kisebb a valódinál (a minta „optimista”):`, String.raw`\hat\sigma_{\text{GMV}} = \frac{1}{\sqrt{\mathbf{1}^T\hat\Sigma^{-1}\mathbf{1}}} = ${F(100 * ES.sg, 2)}\% \qquad \Big(\sqrt{1 - N/T}\cdot\sigma_{\text{GMV}} = ${F(100 * TR.sg * Math.sqrt(Math.max(0, 1 - rr)), 2)}\%\Big)`],
        ['A becsült súlyokkal tényleg elért szórás a valódi kovarianciamátrixszal mérve, és a kettő hányadosa a q0:', String.raw`\sqrt{\hat w^T\Sigma\hat w} = ${F(gReal[0], 2)}\%, \qquad q_0 = \frac{${F(gReal[0], 2)}}{${F(100 * TR.sg, 2)}} = ${F(q0, 3)} \quad \text{vs.} \quad \Big(1 - \frac{${N}}{${T}}\Big)^{-1/2} = ${F(1 / Math.sqrt(1 - rr), 3)}`],
        ['A súlyok még bizonytalanabbak, mint a kockázat: a valódi GMV-súlyok és a becsültek közötti legnagyobb eltérés (százalékpontban):', String.raw`\max_i|\hat w_i - w^{*}_i| = ${F(100 * Math.max(...wg.map((w, i) => Math.abs(w - wt[i]))), 1)}\ \text{százalékpont}`],
        ['A front felső ágán a várható hozamok becslési hibája dominál: a mintán a legjobbnak látszó részvények hozamát túlbecsüljük, ezért a becsült front magasan fut, a ténylegesen elért pedig a valódi alatt. A várható hozam becslésének standard hibája egy részvényre:', String.raw`\mathrm{se}(\hat\mu_i) = \frac{\sigma_i}{\sqrt{T/12}} = \frac{${F(100 * sd[N - 1], 0)}\%}{\sqrt{${F(T / 12, 1)}}} = ${F(100 * sd[N - 1] / Math.sqrt(T / 12), 2)}\%\ \ (\text{a legkockázatosabbra})`],
      ]);
    }
    upd();
  }

  // ---------- 5. q0 szimulációval ----------
  function q0sim(g, N, T) {
    const X = []; for (let t = 0; t < T; t++) { const row = new Float64Array(N); for (let i = 0; i < N; i++) row[i] = normal(g); X.push(row); }
    const w = gmv(sampleCov(X, true)); if (!w) return NaN; return Math.sqrt(N * dot(w, w));
  }
  function vizQ0(root) {
    const f = frame(root, 'A q0 eloszlása és a (1 − N/T)^(−1/2) szabály', 'Valódi kovarianciamátrix: egységmátrix (az eredmény a valódi szórásoktól és korrelációktól nem függ). T normális megfigyelésből becsüljük a mátrixot, kiszámoljuk a minimum-variancia portfóliót, és megmérjük a valódi szórását. Bal oldalon q0 átlaga ± szórása N/T függvényében (rácspontonként 12 szimuláció) és az elméleti görbe; jobb oldalon a q0 hisztogramja a kiválasztott N/T-nél.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'eszközök száma N', min: 10, max: 100, step: 10, value: 50, format: n0 }, go);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.1, max: 0.95, step: 0.05, value: 0.5, format: n2 }, go);
    let seed = 1; buttons(f, [['Új szimuláció', () => { seed++; grid = null; upd(); }]]);
    const [Lp, Rp] = twin(f); let grid = null;
    function upd() {
      const N = sN.value, T = Math.round(N / sR.value), r = N / T;
      if (!grid || grid.N !== N) { const g = rng(300 + seed * 17 + N), pts = []; for (let k = 1; k <= 9; k++) { const rr = k / 10, TT = Math.round(N / rr), q = []; for (let j = 0; j < 12; j++) q.push(q0sim(g, N, TT)); pts.push([N / TT, mean(q), sdev(q)]); } grid = { N, pts }; }
      const reps = Math.max(40, Math.min(200, Math.round(3e8 / (N * N * T / 2)))), g = rng(900 + seed * 13 + N * 7 + T), Q = []; for (let j = 0; j < reps; j++) Q.push(q0sim(g, N, T));
      const mq = mean(Q), sq = sdev(Q), th = 1 / Math.sqrt(1 - r), sQ = Q.slice().sort((a, b) => a - b);
      const curve = []; for (let k = 0; k <= 95; k++) { const x = k / 100; curve.push([x, 1 / Math.sqrt(1 - x)]); }
      const ytop = Math.max(4.6, ...grid.pts.map(p => p[1] + p[2]), mq + sq) * 1.05;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'r = N/T', format: fa, ticks: 5 }, y: { domain: [1, ytop], label: 'q0', format: fa },
        legend: [{ label: '(1 − N/T)^(−1/2)', color: C2 }, { label: 'szimuláció: átlag ± szórás', color: C1, point: true }, { label: 'kiválasztott r', color: C4, point: true }],
        series: [{ type: 'line', data: curve, color: C2, width: 2.2, name: 'elmélet' }].concat(grid.pts.map(p => ({ type: 'segment', from: [p[0], p[1] - p[2]], to: [p[0], p[1] + p[2]], color: fade(C1, 70), width: 2 })))
          .concat([{ type: 'points', data: grid.pts.map(p => [p[0], p[1]]), color: C1, r: 4.5, name: 'szimuláció' }, { type: 'points', data: [[r, mq]], color: C4, r: 6.5, name: 'kiválasztott' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>N/T = ${n3(p[0])}<br>q0 = ${n3(p[1])}` });
      const lo = Math.max(1, sQ[0] - 0.05 * (sQ[sQ.length - 1] - sQ[0] + 0.01)), hi = sQ[sQ.length - 1] + 0.05 * (sQ[sQ.length - 1] - sQ[0] + 0.01), hh = hist(Q, lo, hi, 24, reps);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: `q0 (N = ${N}, T = ${T})`, format: v => (hi - lo) < 0.2 ? n3(v) : n2(v), ticks: 5 }, y: { domain: [0, hh.max * 1.15], label: 'sűrűség', format: fa },
        legend: [{ label: `${reps} szimuláció`, color: C1 }, { label: 'elmélet', color: C2 }, { label: 'átlag', color: C4 }],
        series: [{ type: 'area', data: hh.pts, color: C1, opacity: 0.3 }, { type: 'line', data: hh.pts, color: C1, width: 1.3, hover: false }, { type: 'vline', value: th, color: C2, dash: '6 4', width: 2 }, { type: 'vline', value: mq, color: C4, dash: '2 3', width: 2 }],
        tooltip: p => `q0 = ${n3(p[0])}` });
      const T11 = N / (1 - 1 / 1.21), T12 = N / (1 - 1 / 1.44);
      f.out.innerHTML = `<span>T = <b>${T}</b></span><span>átlagos q0: <b>${n3(mq)}</b> (elmélet ${n3(th)})</span><span>q0 szórása: <b>${n3(sq)}</b></span><span>q0 = 1,1-hez: <b>T = ${Math.ceil(T11)}</b>; 1,2-höz: <b>${Math.ceil(T12)}</b></span>`;
      explain(f.calc, null, [
        [`N = ${N} és r = ${n2(sR.value)} mellett a megfigyelések száma (egészre kerekítve, ezért a tényleges arány kissé eltérhet):`, String.raw`T = \frac{N}{r} = ${T}, \qquad \frac{N}{T} = ${F(r, 3)}`],
        ['Egységmátrixnál a valódi optimum az egyenlő súlyú portfólió (wᵢ = 1/N, variancia 1/N), és a becsült portfólió valódi varianciája egyszerűen a súlyok négyzetösszege. Így a q0:', String.raw`q_0 = \sqrt{\frac{\hat w^T I\,\hat w}{1/N}} = \sqrt{N\sum_i\hat w_i^2}, \qquad \text{az 1. szimulációban: } ${F(Q[0], 4)}`],
        [`A ${reps} szimuláció átlaga és szórása, összevetve a Marchenko–Pastur-eloszlásból levezetett határértékkel:`, String.raw`\overline{q_0} = ${F(mq, 3)}, \quad \mathrm{sd}(q_0) = ${F(sq, 3)}, \qquad \Big(1 - \frac{N}{T}\Big)^{-1/2} = \Big(1 - ${F(r, 3)}\Big)^{-1/2} = ${F(th, 3)}`],
        ['Rögzített N/T mellett N növelésével a q0 szórása csökken (a hisztogram összeszűkül): nagy N-nél a becslési hiba gyakorlatilag determinisztikus. Próbáld N = 10 és N = 100 között.', String.raw`\mathrm{sd}(q_0) \to 0, \quad q_0 \to \Big(1 - \frac{N}{T}\Big)^{-1/2} \qquad (N \to \infty,\ N/T = \text{áll.})`],
        [`A szükséges mintaméret egy megengedett hibához a szabály megfordításával. ${N} eszközre:`, String.raw`T = \frac{N}{1 - 1/q_0^2}: \qquad q_0 = 1{,}1 \Rightarrow T = \frac{${N}}{1 - 1/1{,}21} = ${F(T11, 1)}, \qquad q_0 = 1{,}2 \Rightarrow T = \frac{${N}}{1 - 1/1{,}44} = ${F(T12, 1)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Spektrumszűrés ----------
  function filtered(S, r) {
    const N = S.length, E = symEig(S, true), lam = E.val, s2 = Math.max(0.05, 1 - lam[0] / N), lp = s2 * (1 + Math.sqrt(r)) ** 2;
    const k = Math.max(1, lam.filter(l => l > lp).length), lb = lam.slice(k).reduce((a, l) => a + Math.max(0, l), 0) / (N - k);
    const F2 = Array.from({ length: N }, (_, i) => { const row = new Float64Array(N); row[i] = lb; return row; });
    for (let l = 0; l < k; l++) { const v = E.vec[l], c = lam[l] - lb; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) F2[i][j] += c * v[i] * v[j]; }
    return { S: F2, k, lb, lp, s2, lam };
  }
  function vizFilter(root) {
    const f = frame(root, 'Szűrt és nyers kovarianciamátrix a portfólióoptimalizálásban', '60 részvény: piaci faktor (ρ = 0,25) és 3 szektor (ρₛ = 0,15). Bal oldalon q0 átlaga N/T függvényében (8 szimuláció rácspontonként) a nyers mintakovarianciával (csak N/T < 1 esetén számolható) és a szűrt mátrixszal. Jobb oldalon a kiválasztott N/T-nél egy minta minimum-variancia súlyai az első 30 részvényre: valódi, nyers és szűrt.');
    const go = later(upd);
    const sR = slider(f.ctr, { label: 'r = N/T', min: 0.2, max: 1.6, step: 0.1, value: 0.8, format: n1 }, go);
    let seed = 1; buttons(f, [['Új szimuláció', () => { seed++; grid = null; upd(); }]]);
    const [Lp, Rp] = twin(f); const N = 60, K = 3, RM = 0.25, RS = 0.15, C = factorCorr(N, K, RM, RS), w0 = gmv(C), v0 = quadForm(C, w0); let grid = null;
    const q0 = w => Math.sqrt(quadForm(C, w) / v0);
    function one(g, T) { const S = sampleCov(factorSample(g, N, T, K, RM, RS), true), fl = filtered(S, N / T), wf = gmv(fl.S), wr = T - 1 >= N + 2 ? gmv(S) : null; return { fl, wf, wr, qf: q0(wf), qr: wr ? q0(wr) : NaN }; }
    function upd() {
      if (!grid) { const g = rng(500 + seed * 29), pts = []; for (let k = 2; k <= 16; k++) { const T = Math.round(N / (k / 10)), qf = [], qr = []; for (let j = 0; j < 8; j++) { const o = one(g, T); qf.push(o.qf); if (isFinite(o.qr)) qr.push(o.qr); } pts.push([N / T, mean(qf), qr.length ? mean(qr) : NaN]); } grid = pts; }
      const T = Math.round(N / sR.value), r = N / T, o = one(rng(77 + seed * 5 + T), T);
      const curve = []; for (let k = 0; k <= 93; k++) { const x = k / 100; curve.push([x, 1 / Math.sqrt(1 - x)]); }
      const raw = grid.filter(p => isFinite(p[2]) && p[0] < 0.95), ytop = Math.min(4.5, Math.max(2, ...raw.map(p => p[2]), ...grid.map(p => p[1]))) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1.7], label: 'r = N/T', format: fa, ticks: 5 }, y: { domain: [1, ytop], label: 'q0', format: fa },
        legend: [{ label: 'nyers mintakovariancia', color: C2 }, { label: 'szűrt mátrix', color: C1 }, { label: '(1 − N/T)^(−1/2)', color: MUTED }, { label: 'ez a minta', color: C4, point: true }],
        series: [{ type: 'line', data: curve, color: MUTED, width: 1.5, dash: '5 4', name: 'elmélet (nyers)' }, { type: 'line', data: raw.map(p => [p[0], p[2]]), color: C2, width: 2.2, name: 'nyers' }, { type: 'line', data: grid.map(p => [p[0], p[1]]), color: C1, width: 2.2, name: 'szűrt' },
          { type: 'vline', value: 1, color: MUTED, dash: '2 4', width: 1 }, { type: 'points', data: [[r, o.qf]].concat(isFinite(o.qr) && o.qr < ytop ? [[r, o.qr]] : []), color: C4, r: 6, name: 'ez a minta' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>N/T = ${n2(p[0])}<br>q0 = ${n3(p[1])}` });
      const M = 30, mtf = Math.max(...[...w0.slice(0, M), ...o.wf.slice(0, M)].map(Math.abs)), mraw = o.wr ? Math.max(...o.wr.slice(0, M).map(Math.abs)) : 0, ma = Math.max(mtf * 1.3, Math.min(mraw, 3 * mtf) * 1.08), rawOut = o.wr ? o.wr.slice(0, M).filter(w => Math.abs(w) > ma).length : 0;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, M + 1], label: 'részvény sorszáma', format: n0, ticks: 5 }, y: { domain: [-ma, ma], label: 'súly', format: v => n0(100 * v) + '%' },
        legend: [{ label: 'valódi optimum', color: MUTED, point: true }].concat(o.wr ? [{ label: 'nyers becslés', color: C2, point: true }] : []).concat([{ label: 'szűrt becslés', color: C1, point: true }]),
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'points', data: Array.from(w0.slice(0, M), (w, i) => [i + 1, w]), color: MUTED, r: 5, name: 'valódi' }]
          .concat(o.wr ? [{ type: 'points', data: Array.from(o.wr.slice(0, M), (w, i) => [i + 1.25, w]), color: C2, r: 3.5, ring: false, name: 'nyers' }] : [])
          .concat([{ type: 'points', data: Array.from(o.wf.slice(0, M), (w, i) => [i + 0.75, w]), color: C1, r: 3.5, ring: false, name: 'szűrt' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>${Math.round(p[0])}. részvény: ${n1(100 * p[1])}%` });
      const err = w => Math.sqrt(w.reduce((a, v, i) => a + (v - w0[i]) ** 2, 0) / dot(w0, w0));
      f.out.innerHTML = `<span>T = <b>${T}</b></span><span>megtartott sajátértékek k = <b>${o.fl.k}</b></span><span>q0 szűrt: <b>${n3(o.qf)}</b></span><span>q0 nyers: <b>${o.wr ? n3(o.qr) : 'nem számolható'}</b></span>${rawOut ? `<span>a jobb ábrán kívül: ${rawOut} nyers súly</span>` : ''}`;
      explain(f.calc, null, [
        [`A mintából (T = ${T}) becsült mátrix spektrális felbontása után a zajsáv felső határa (a piaci sajátérték levonásával):`, String.raw`\hat\lambda_1 = ${F(o.fl.lam[0], 2)}, \quad \sigma^2 = 1 - \frac{${F(o.fl.lam[0], 2)}}{${N}} = ${F(o.fl.s2, 3)}, \quad \lambda_+ = \sigma^2\big(1 + \sqrt{${F(r, 2)}}\big)^2 = ${F(o.fl.lp, 3)}`],
        [`A küszöb fölött k = ${o.fl.k} sajátérték van (a modellben 1 piaci és 2 szektor-sajátérték a valódi jel). A többi ${N - o.fl.k} helyére az átlaguk kerül${r > 1 ? ` (köztük ${N - T + 1} nulla is, mert T − 1 < N)` : ''}:`, String.raw`\bar\lambda = \frac{1}{${N - o.fl.k}}\sum_{l \gt ${o.fl.k}}\hat\lambda_l = ${F(o.fl.lb, 4)}, \qquad \hat\lambda_{\min} = ${F(Math.max(0, o.fl.lam[N - 1]), 4)} \ \to\ \bar\lambda`],
        ['A szűrt mátrixszal a minimum-variancia súlyok, és a valódi kovarianciamátrixszal mért q0:', String.raw`\tilde w = \frac{\tilde\Sigma^{-1}\mathbf{1}}{\mathbf{1}^T\tilde\Sigma^{-1}\mathbf{1}}, \qquad q_0^{\text{szűrt}} = \sqrt{\frac{\tilde w^T\Sigma\tilde w}{w^{*T}\Sigma w^{*}}} = ${F(o.qf, 3)}`],
        [o.wr ? 'A nyers mintakovarianciával ugyanez (a Pafka–Kondor-szabály szerinti értékkel összevetve):' : 'A nyers mintakovariancia itt szinguláris (T − 1 < N + 2), ezért nem invertálható; a szűrt mátrix viszont igen, mert a legkisebb sajátértéke a pozitív átlag lett.', o.wr ? String.raw`q_0^{\text{nyers}} = ${F(o.qr, 3)}, \qquad \Big(1 - \frac{N}{T}\Big)^{-1/2} = ${F(1 / Math.sqrt(1 - r), 3)}` : String.raw`\lambda_{\min}(\hat\Sigma) = 0, \qquad \lambda_{\min}(\tilde\Sigma) = \bar\lambda = ${F(o.fl.lb, 4)} \gt 0`],
        ['A súlyok relatív hibája (a valódi optimumtól való eltérés normája a valódi súlyvektor normájához képest). A szűrés a kockázaton sokat javít, a súlyok ingadozása viszont nagy marad:', String.raw`\frac{\|\tilde w - w^{*}\|}{\|w^{*}\|} = ${F(err(o.wf), 2)}${o.wr ? String.raw`, \qquad \frac{\|\hat w - w^{*}\|}{\|w^{*}\|} = ${F(err(o.wr), 2)}` : ''}`],
      ]);
    }
    upd();
  }

  KT.topics['aring/randommatrix'] = {
    glossary: {
      defs: {
        lam: ['λ', 'Sajátérték; kovarianciamátrixnál a hozzá tartozó sajátvektor-portfólió varianciája.'],
        lpm: ['λ±', 'A Marchenko–Pastur-sáv határai: σ²(1 ± √r)²; a tiszta zaj sajátértékei ezek közé esnek.'],
        l1: ['λ₁', 'A legnagyobb sajátérték; hozamoknál a piaci módus.'],
        lbar: ['Átlagolt sajátérték', 'A zajsávba eső (k + 1, …, N indexű) sajátértékek átlaga; a szűrés ezzel helyettesíti őket.'],
        r: ['r', 'Dimenzióarány: N/T, az eszközök száma osztva a megfigyelések számával.'],
        W: ['W', 'Wishart-mátrix: XᵀX/T, a mintakovariancia-mátrix egységnyi valódi kovariancia mellett.'],
        X: ['X', 'Véletlen mátrix: Wignernél N × N szimmetrikus, Wishartnál T × N adatmátrix független, 0 várható értékű, 1 szórású elemekkel.'],
        kap: ['κ', 'Az elemek negyedik momentuma, E X⁴ (normálisnál 3).'],
        dij: ['δᵢⱼ', 'Kronecker-delta: 1, ha i = j, egyébként 0.'],
        dir: ['δ', 'Dirac-mérték: egységnyi tömeg egyetlen pontban; a spektrális eloszlás ezek átlaga.'],
        nu: ['ν', 'Spektrális mérték: νₙ a skálázott sajátértékek empirikus eloszlása, ν a félkör-eloszlás.'],
        Y: ['Y_Nk', 'A skálázott spektrum k-adik momentuma: (1/N)·tr(Xᵏ)/(2√N)ᵏ.'],
        Ck: ['C_k', 'Catalan-szám: (2k)!/(k!(k + 1)!) = 1, 2, 5, 14, 42, …; a félkör momentumai C_k/4ᵏ.'],
        Sig: ['Σ', 'A valódi kovarianciamátrix.'], Sigt: ['Szűrt mátrix', 'A spektrumszűrt kovarianciamátrix: a zajsajátértékek az átlagukra cserélve.'], Sigh: ['Becsült Σ', 'A mintából becsült kovarianciamátrix.'],
        sij: ['σᵢⱼ', 'Az i. és j. eszköz kovarianciája (a Σ mátrix eleme).'], sijt: ['Szűrt σᵢⱼ', 'A szűrt kovarianciamátrix eleme.'],
        s2: ['σ²', 'A zajrész varianciája a korrelációs mátrixban: 1 − λ₁/N; ezzel skálázzuk a Marchenko–Pastur-sávot.'],
        ws: ['w*', 'A valódi minimum-variancia (optimális) portfólió súlyai.'], wh: ['Becsült súlyok', 'A becsült kovarianciamátrixból kapott optimális súlyok.'], wt: ['Szűrt súlyok', 'A szűrt kovarianciamátrixból kapott optimális súlyok.'],
        q0: ['q0', 'A becsült optimális portfólió valódi szórása osztva a valódi optimum szórásával; ≥ 1.'],
        v: ['v⁽ˡ⁾', 'Az l-edik sajátvektor (egységnyi hosszú); egy portfólió súlyainak iránya.'],
        one: ['1', 'Csupa egyesből álló vektor; 1ᵀw = 1 a teljes befektetés feltétele.'],
        S: ['S', 'Wishart-mátrix (mintakovariancia egységnyi valódi kovariancia mellett).'],
        mu: ['μ', 'Várható hozam (vektor).'], mur: ['μᵣ', 'A kockázatmentes eszköz hozama.'], mup: ['μₚ', 'A portfólió hozama.'],
        fmp: ['Marchenko–Pastur-sűrűség', 'A nem nulla sajátértékek határsűrűsége: √((λ₊ − λ)(λ − λ₋))/(2πrλ).'],
        gam: ['γ', 'Lagrange-szorzó.'], lag: ['Lagrange-függvény', 'A célfüggvény és a feltételek szorzóval vett összege.'],
        Cij: ['Cᵢⱼ', 'A korrelációs mátrix eleme.'],
      },
      symbols: [
        [String.raw`\\lambda_\\pm|\\lambda_\+|\\lambda_-`, 'lpm'], [String.raw`\\hat\\lambda_1|\\lambda_1(?![0-9])`, 'l1'], [String.raw`\\bar\\lambda`, 'lbar'], [String.raw`\\hat\\lambda(?:_\{?[a-z]+\}?)?|\\lambda(?:_[ilN]|_\{[a-z.0-9]+\})?(?![A-Za-z])`, 'lam'],
        [String.raw`(?<![A-Za-z\\{_^])r(?![A-Za-z_(])`, 'r'], [String.raw`(?<![A-Za-z\\{_])W(?![A-Za-z])`, 'W'], [String.raw`(?<![A-Za-z\\{_])X(?=[_^])`, 'X'],
        [String.raw`\\kappa`, 'kap'], [String.raw`\\delta_\{ij\}`, 'dij'], [String.raw`\\delta(?=_\{\\lambda)`, 'dir'], [String.raw`\\nu(?:_N)?(?![A-Za-z])`, 'nu'], [String.raw`Y_\{N(?:k|2|,2m)\}`, 'Y'],
        [String.raw`(?<![A-Za-z\\{_])C_[kmK123](?![A-Za-z0-9])`, 'Ck'], [String.raw`C_\{ij\}`, 'Cij'],
        [String.raw`\\tilde\\Sigma`, 'Sigt'], [String.raw`\\hat\\Sigma`, 'Sigh'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sig'],
        [String.raw`\\tilde\\sigma_\{ij\}`, 'sijt'], [String.raw`\\hat\\sigma_\{ij\}|\\sigma_\{ij\}`, 'sij'], [String.raw`\\sigma\^2(?!\(m\))`, 's2'],
        [String.raw`w\^\{\*\}(?:_i)?|w\^\{\*T\}`, 'ws'], [String.raw`\\hat w(?:_i|_j|\^T)?`, 'wh'], [String.raw`\\tilde w(?:\^T)?`, 'wt'], [String.raw`q_0`, 'q0'],
        [String.raw`v\^\{\(\w\)T?\}(?:_[ij])?`, 'v'], [String.raw`\\mathbf\{1\}`, 'one'], [String.raw`(?<![A-Za-z\\{_])S(?=\^)`, 'S'],
        [String.raw`\\mu_r`, 'mur'], [String.raw`\\mu_p`, 'mup'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`f_\{\\text\{MP\}\}`, 'fmp'], [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`\\mathcal\{L\}`, 'lag'],
      ],
      terms: [
        ['Wigner-mátrix', 'Wigner-mátrix', 'Szimmetrikus véletlen mátrix független, 0 várható értékű, 1 szórású elemekkel (a főátlón és felette).'],
        ['Wishart', 'Wishart-mátrix', 'XᵀX/T alakú véletlen mátrix; a mintakovariancia-mátrix modellje.'],
        ['félkör', 'Félkörtörvény', 'A Wigner-mátrix skálázott spektrumának határeloszlása: sűrűsége (2/π)√(1 − λ²) a [−1, 1] intervallumon.'],
        ['Marchenko–Pastur', 'Marchenko–Pastur-eloszlás', 'A Wishart-mátrix spektrumának határeloszlása N/T → r mellett, a [(1 − √r)², (1 + √r)²] sávon.'],
        ['sajátérték', 'Sajátérték', 'Av = λv: a mátrix a v irányt λ-szorosára nyújtja.'],
        ['sajátvektor', 'Sajátvektor', 'Az az irány, amelyet a mátrix csak megnyújt; szimmetrikus mátrixnál a sajátvektorok merőlegesek.'],
        ['spektrális felbontás', 'Spektrális felbontás', 'A = Σ λₗ v⁽ˡ⁾v⁽ˡ⁾ᵀ: a mátrix felírása sajátértékekkel és sajátvektorokkal.'],
        ['spektrális eloszlás', 'Empirikus spektrális eloszlás', 'Minden sajátértékre 1/N súlyt tevő valószínűségi mérték.'],
        ['Perron–Frobenius', 'Perron–Frobenius-tétel', 'Pozitív elemű mátrix legnagyobb sajátértéke egyszeres, és a sajátvektora pozitív elemű.'],
        ['Carleman', 'Carleman-feltétel', 'Ha Σ μ₂ₖ^(−1/(2k)) = ∞, a momentumok egyértelműen meghatározzák az eloszlást.'],
        ['Catalan', 'Catalan-számok', '1, 2, 5, 14, 42, …: a síkfák és a nem keresztező párosítások száma.'],
        ['Borel–Cantelli', 'Borel–Cantelli-lemma', 'Ha az események valószínűségeinek összege véges, majdnem biztosan csak véges sok következik be.'],
        ['momentummódszer', 'Momentummódszer', 'Eloszlások konvergenciájának igazolása a momentumok konvergenciáján keresztül.'],
        ['piaci módus', 'Piaci módus', 'A korrelációs mátrix legnagyobb sajátértéke és pozitív elemű sajátvektora: a teljes piac közös mozgása.'],
        ['minimum-variancia', 'Minimum-variancia portfólió', 'Az 1 összsúlyú portfóliók közül a legkisebb varianciájú: Σ⁻¹1/(1ᵀΣ⁻¹1).'],
        ['hatékony front', 'Hatékony front', 'Az adott várható hozamhoz legkisebb kockázatú portfóliók; a (σ, μ) síkon hiperbola felső ága.'],
        ['shortol', 'Shortolás', 'Kölcsönvett értékpapír eladása; negatív portfóliósúly.'],
        ['Sharpe-ráta', 'Sharpe-ráta', '(E(μₚ) − μᵣ)/σₚ: a kockázatmentes feletti hozam egységnyi kockázatra.'],
        ['zsugorító', 'Zsugorító becslő', 'A mintakovarianciát egy egyszerű célmátrix felé húzza, csökkentve a becslés varianciáját.'],
        ['Ledoit–Wolf', 'Ledoit–Wolf-becslő', 'Optimális súllyal zsugorított kovarianciamátrix-becslő.'],
        ['spektrumszűrés', 'Spektrumszűrés', 'A Marchenko–Pastur-sávba eső sajátértékek kiátlagolása a kovarianciamátrixban.'],
        ['stacionári', 'Stacionaritás', 'Az eloszlás időben nem változik; enélkül a hosszú minta nem javítja a becslést.'],
        ['margin call', 'Margin call (pótlólagos fedezet)', 'Felszólítás a fedezet feltöltésére, ha a pozíció vesztesége meghaladja a szintet.'],
        ['értékpapír-kölcsönzés', 'Értékpapír-kölcsönzés', 'Díj és fedezet fejében átmenetileg átadott értékpapír; a shortolás feltétele.'],
        ['Lagrange', 'Lagrange-módszer', 'Feltételes optimalizálás: a feltételeket szorzókkal a célfüggvényhez adjuk, és a deriváltakat nullára állítjuk.'],
        ['affin ekvivariáns', 'Affin ekvivariancia', 'Ha az adatokat lineárisan transzformáljuk, a becslő ugyanígy transzformálódik.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizWigner(c.querySelector('#viz-wigner')); vizMP(c.querySelector('#viz-mp')); vizReal(c.querySelector('#viz-real'));
      vizFront(c.querySelector('#viz-front')); vizQ0(c.querySelector('#viz-q0')); vizFilter(c.querySelector('#viz-filter'));
      wireJumps(c);
    },
  };
})();
