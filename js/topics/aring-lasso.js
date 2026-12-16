/* Áringadozások · 3. fejezet: LASSO és ridge. Büntetett (penalizált) regresszió, a két büntetés geometriája,
   a puha küszöbölés és a koordináta-módszer, a regularizációs út, a torzítás–variancia felbontás (miért segít a
   zsugorítás), a λ választása keresztvalidációval, és pénzügyi alkalmazás: ritka indexkövető portfólió.
   A kifejtés, a példák és az ábrák sajátok; az adatok szimuláltak. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = v => Math.abs(v - Math.round(v)) < 1e-9 ? '10' + String(Math.round(v)).split('').map(ch => SUP[ch]).join('') : '';
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    f.ctr.after(box); return out;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const VCOL = j => [C1, C2, MUTED, MUTED, C3, MUTED, MUTED, MUTED][j];

  // ---------- numerika: adatgenerálás, koordináta-módszer, ridge ----------
  const P = 8, BETA = [3, -2, 0, 0, 1.5, 0, 0, 0], SIG = 3;
  function genData(g, n, rho) {
    const X = [], y = [];
    for (let i = 0; i < n; i++) { const z = []; let prev = normal(g); z.push(prev); for (let j = 1; j < P; j++) { prev = rho * prev + Math.sqrt(1 - rho * rho) * normal(g); z.push(prev); }
      X.push(z); y.push(z.reduce((s, v, j) => s + v * BETA[j], 0) + SIG * normal(g)); }
    return { X, y };
  }
  // oszloponkénti standardizálás (a tanítóminta átlagával és szórásával), y centrálása
  function standardize(D) {
    const n = D.X.length, m = new Array(P).fill(0), s = new Array(P).fill(0); let my = 0;
    D.X.forEach(r => r.forEach((v, j) => m[j] += v / n)); D.y.forEach(v => my += v / n);
    D.X.forEach(r => r.forEach((v, j) => s[j] += (v - m[j]) ** 2 / n)); for (let j = 0; j < P; j++) s[j] = Math.sqrt(s[j]);
    return { X: D.X.map(r => r.map((v, j) => (v - m[j]) / s[j])), y: D.y.map(v => v - my), m, s, my };
  }
  const soft = (z, l) => z > l ? z - l : z < -l ? z + l : 0;
  // LASSO: (1/2n)||y − Xb||² + λ||b||₁, standardizált X-szel; meleg indítás b0-ból
  function lassoCD(X, y, lam, b0) {
    const n = X.length, b = b0 ? b0.slice() : new Array(P).fill(0), r = y.map((v, i) => v - X[i].reduce((s, x, j) => s + x * b[j], 0));
    for (let it = 0; it < 500; it++) { let dmax = 0;
      for (let j = 0; j < P; j++) { let z = 0; for (let i = 0; i < n; i++) z += X[i][j] * r[i]; z = z / n + b[j];
        const nb = soft(z, lam), d = nb - b[j]; if (d !== 0) { for (let i = 0; i < n; i++) r[i] -= X[i][j] * d; b[j] = nb; dmax = Math.max(dmax, Math.abs(d)); } }
      if (dmax < 1e-8) break; }
    return b;
  }
  function solve(A, bv) { const n = bv.length, M = A.map((r, i) => r.concat([bv[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / r[i]); }
  // ridge: (1/2n)||y − Xb||² + (λ/2)||b||²  ⇒  b = (XᵀX/n + λI)⁻¹ Xᵀy/n
  function ridge(X, y, lam) { const n = X.length, A = [...Array(P)].map(() => new Array(P).fill(0)), c = new Array(P).fill(0);
    for (let i = 0; i < n; i++) for (let j = 0; j < P; j++) { c[j] += X[i][j] * y[i] / n; for (let k = 0; k < P; k++) A[j][k] += X[i][j] * X[i][k] / n; }
    for (let j = 0; j < P; j++) A[j][j] += lam; return solve(A, c); }
  const lamMax = (X, y) => { const n = X.length; let m = 0; for (let j = 0; j < P; j++) { let z = 0; for (let i = 0; i < n; i++) z += X[i][j] * y[i]; m = Math.max(m, Math.abs(z / n)); } return m; };
  function lassoPath(X, y, lams) { let b = null; return lams.map(l => (b = lassoCD(X, y, l, b)).slice()); }

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Áringadozások · 3. fejezet</p>
  <h1>LASSO és ridge: a büntetett regresszió</h1>
  <p class="hero-lead">Sok magyarázó változó, kevés megfigyelés, egymással erősen korreláló adatok: ez a pénzügyi becslések szokásos helyzete, legyen szó faktormodellről, előrejelzésről vagy portfóliósúlyokról. A legkisebb négyzetek módszere ilyenkor torzítatlan, de nagyon szóródó becslést ad. A büntetett regresszió egy kis torzítás árán sokat csökkent a szóráson. A ridge minden együtthatót a nulla felé húz, a LASSO ezen felül egyeseket pontosan nullára állít, vagyis változókat is választ.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\hat\beta^{\text{LASSO}} = \arg\min_\beta\ \tfrac{1}{2n}\|y - X\beta\|_2^2 + \lambda\|\beta\|_1} \qquad \htmlClass{c-prem}{\hat\beta^{\text{ridge}} = \big(X^TX + n\lambda I\big)^{-1}X^Ty}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>LASSO: abszolútérték-büntetés, ritka megoldás</span><span><i class="c-prem-bg"></i>ridge: négyzetes büntetés, zárt alakú megoldás</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-geo"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 8 L92 32 L60 56 L28 32 Z" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="60" cy="32" r="22" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Geometria</b><span>rombusz és kör</span></a></li>
    <li><a href="#c-ut"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L40 32 L110 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 32 L60 32 L110 50" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M10 32 H 110" stroke="currentColor" stroke-width="1" opacity=".4"/></svg><b>2. Regularizációs út</b><span>koordináta-módszer</span></a></li>
    <li><a href="#c-tv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 50, 80 50, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Torzítás és szórás</b><span>miért segít a zsugorítás</span></a></li>
    <li><a href="#c-cv"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="24" width="18" height="16" fill="var(--hero-accent)"/><rect x="30" y="24" width="18" height="16" fill="currentColor" opacity=".5"/><rect x="50" y="24" width="18" height="16" fill="currentColor" opacity=".5"/><rect x="70" y="24" width="18" height="16" fill="currentColor" opacity=".5"/><rect x="90" y="24" width="18" height="16" fill="currentColor" opacity=".5"/></svg><b>4. Keresztvalidáció</b><span>λ választása</span></a></li>
    <li><a href="#c-index"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="30" width="8" height="26" fill="var(--hero-accent)"/><rect x="34" y="44" width="8" height="12" fill="var(--hero-accent)"/><rect x="54" y="20" width="8" height="36" fill="var(--hero-accent)"/><rect x="74" y="54" width="8" height="2" fill="currentColor"/><rect x="94" y="38" width="8" height="18" fill="var(--hero-accent)"/></svg><b>5. Alkalmazás</b><span>ritka indexkövetés</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-geo">Geometria</a><a href="#c-ut">Regularizációs út</a><a href="#c-tv">Torzítás és szórás</a><a href="#c-cv">Keresztvalidáció</a><a href="#c-index">Indexkövetés</a><a href="#c-paros">Páronkénti likelihood</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A regularizáció ökonometriai oldala (adaptív LASSO, változószelekció tulajdonságai) a <a href="#/oko/lasso">Pénzügyi Ökonometria</a> tárgyban szerepel; a portfóliósúlyok instabilitásáról a <a href="#/aring/randommatrix">random mátrixok</a> fejezet szól.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Legkisebb négyzetek (OLS)</b><i>ordinary least squares</i><p>A $\beta$ együtthatókat úgy választjuk, hogy a $\|y - X\beta\|_2^2$ hibanégyzet-összeg minimális legyen. Megoldása $\hat\beta = (X^TX)^{-1}X^Ty$; torzítatlan, de ha a változók korrelálnak vagy sokan vannak, a szórása nagy.</p></div>
  <div><b>Norma</b><i>norm</i><p>Egy vektor „hossza”. Az $L_2$-norma $\|\beta\|_2 = \sqrt{\sum\beta_j^2}$ a szokásos euklideszi hossz, az $L_1$-norma $\|\beta\|_1 = \sum|\beta_j|$ az abszolút értékek összege („manhattani távolság”).</p></div>
  <div><b>Büntetés, regularizáció</b><i>penalty, regularization</i><p>A célfüggvényhez hozzáadott tag, amely a nagy együtthatókat drágává teszi: $\lambda\cdot$(norma). A λ ≥ 0 hangolási paraméter adja a büntetés erejét; λ = 0 az OLS.</p></div>
  <div><b>Zsugorítás</b><i>shrinkage</i><p>A becslés a nulla (vagy egy másik célpont) felé húzása. Torzít, de csökkenti a szórást; ha jól választjuk a mértékét, a várható négyzetes hiba kisebb lesz.</p></div>
  <div><b>Változószelekció</b><i>variable selection</i><p>Annak eldöntése, mely magyarázó változók kerüljenek a modellbe. A LASSO ezt automatikusan elvégzi: a kihagyott változók együtthatója pontosan 0.</p></div>
  <div><b>Ritka (sparse) modell</b><i>sparsity</i><p>Olyan modell, amelyben a lehetséges változóknak csak kis része szerepel nem nulla együtthatóval. Értelmezhetőbb és gyakran jobban előrejelez.</p></div>
  <div><b>Torzítás és variancia</b><i>bias, variance</i><p>A becslő várható hibájának két forrása: a szisztematikus eltérés (torzítás) és a mintáról mintára való ingadozás (variancia). A várható négyzetes hiba = torzítás² + variancia (+ zaj).</p></div>
  <div><b>Standardizálás</b><i>standardization</i><p>Minden magyarázó változót átlag 0, szórás 1 skálára hozunk. A büntetés a skálától függ (egy forintban és egy millió forintban mért változó másként „büntetődik”), ezért büntetett regresszió előtt kötelező.</p></div>
  <div><b>Keresztvalidáció</b><i>cross-validation</i><p>A mintát K részre osztjuk; mindegyiket egyszer kihagyjuk, a többin illesztünk, a kihagyotton mérjük az előrejelzési hibát. A λ-t az átlagos hiba alapján választjuk.</p></div>
  <div><b>Puha küszöbölés</b><i>soft thresholding</i><p>$S(z, \lambda) = \mathrm{sign}(z)\max(|z| - \lambda, 0)$: λ-nál kisebb abszolút értéket nullára állít, a nagyobbakat λ-val a nulla felé tolja. A LASSO egyváltozós megoldása.</p></div>
  <div><b>Hangolási paraméter</b><i>tuning parameter</i><p>Olyan paraméter (itt λ), amelyet nem a modell illesztése, hanem egy külső kritérium (keresztvalidáció, információs kritérium) határoz meg.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A rosszul kondicionált egyenletrendszerek stabilizálására Andrej Tyihonov már az 1940-es években négyzetes büntetést javasolt; a statisztikában Arthur Hoerl és Robert Kennard (1970) vezette be ridge regresszió néven, a multikollinearitás kezelésére. Robert Tibshirani 1996-ban az abszolútérték-büntetést javasolta, és a LASSO (least absolute shrinkage and selection operator) nevet adta neki. A gyors számolást Efron, Hastie, Johnstone és Tibshirani LARS-algoritmusa (2004), majd Friedman, Hastie és Tibshirani koordináta-módszere (2010, az R <code>glmnet</code> csomagja) hozta el. Továbbfejlesztések: elastic net (Zou és Hastie, 2005), adaptív LASSO (Zou, 2006). A pénzügyekben Jagannathan és Ma (2003) megmutatta, hogy a short-tilalom a kovariancia-becslés zsugorításával egyenértékű; Brodie, Daubechies és társai (2009) pedig $L_1$-büntetéssel „ritka és stabil” Markowitz-portfóliókat konstruáltak.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Egy kis torzítás megéri</strong><p>Az OLS torzítatlan, de a szórása nagy. Egy kicsit zsugorított becslés várható hibája mindig kisebb (ha a zsugorítás elég kicsi): ezt az előadás képlete pontosan megmutatja.</p></div>
  <div class="tile t2"><strong>A rombusz csúcsai teszik ritkává</strong><p>Az $L_1$-gömb (rombusz) csúcsai a tengelyeken vannak, és a hibanégyzet-ellipszis tipikusan egy csúcsban érinti: ott valamelyik együttható 0. A kör ($L_2$) sima, ezért a ridge nem nulláz.</p></div>
  <div class="tile t3"><strong>λ-t az adat választja</strong><p>A büntetés erejét keresztvalidációval állítjuk be: azt a λ-t keressük, amellyel a modell a nem látott adatokon a legjobban teljesít.</p></div>
</div>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kapcsolat (közelítőleg) lineáris.</b> A büntetés a lineáris modell együtthatóit zsugorítja; ha a valódi kapcsolat erősen nemlineáris, a zsugorítás a modellhibát nem javítja. Nemlinearitást transzformált vagy kölcsönhatási változókkal lehet bevinni, és azokat is büntetni.</p>
<p><b>2. A változók azonos skálán vannak.</b> A büntetés egyformán bánik minden együtthatóval, ezért egy nagy mértékegységű változó együtthatója kicsi lesz, és alig büntetődik. Standardizálás nélkül a szelekció a mértékegységeken múlik.</p>
<p><b>3. A valódi modell ritka (a LASSO szelekciójához).</b> Ha valójában sok kis hatás van, a LASSO véletlenszerűen választ közülük, és a ridge jobban előrejelez. A helyes szelekcióhoz („oracle-tulajdonság”) további feltételek kellenek a korrelációkra; ezt az adaptív LASSO javítja.</p>
<p><b>4. A keresztvalidáció adatai cserélhetők.</b> A K-szoros keresztvalidáció független megfigyeléseket feltételez. Idősornál a véletlen felosztás a jövőt is felhasználja a múlt előrejelzéséhez; ott blokkos vagy gördülő ablakos validáció kell.</p>
<p><b>5. A szelekció utáni következtetés nem a szokásos.</b> Ha ugyanazon az adaton választunk változót és számolunk p-értéket, a p-értékek túl optimisták. A LASSO-t előrejelzésre és szelekcióra használjuk; szignifikanciavizsgálathoz külön módszerek (például mintafelezés) kellenek.</p>
</div>
</section>

<section class="sec" id="c-geo">
<h2><span class="num">1</span>Büntetett és korlátos alak: a geometria</h2>
<p>A büntetett feladat egyenértékű egy korlátos feladattal: minden λ-hoz van olyan t „költségvetés”, hogy a megoldás ugyanaz. A korlátos alakban jól látszik, miért ad a LASSO pontosan nulla együtthatókat.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">LASSO, korlátos alak</span>$$\min_\beta\|y - X\beta\|_2^2 \quad \text{úgy, hogy } \sum_j|\beta_j| \le t$$<p>A megengedett tartomány két dimenzióban rombusz, csúcsai a tengelyeken.</p></div>
  <div class="fcard"><span class="flabel">Ridge, korlátos alak</span>$$\min_\beta\|y - X\beta\|_2^2 \quad \text{úgy, hogy } \sum_j\beta_j^2 \le t^2$$<p>A megengedett tartomány kör (gömb): nincs kitüntetett pontja a tengelyeken.</p></div>
  <div class="fcard"><span class="flabel">A hibanégyzet szintvonalai</span>$$\|y - X\beta\|^2 = \text{RSS}_{\min} + (\beta - \hat\beta)^TX^TX(\beta - \hat\beta)$$<p>Ellipszisek az OLS-megoldás körül; alakjukat a változók korrelációja ($X^TX$) adja.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért egyenértékű a büntetett és a korlátos alak, és miért lesz nulla együttható?</summary>
<p><b>1. Lagrange-szorzó.</b> A korlátos feladat Lagrange-függvénye $\|y - X\beta\|^2 + \lambda'(\|\beta\|_1 - t)$. Rögzített $\lambda'$ mellett ennek minimalizálása ugyanaz, mint a büntetett feladaté ($\lambda'$ és λ csak a skálázásban különbözik). A konvex feladatoknál minden t-hez van ilyen λ, és fordítva.</p>
<p><b>2. Érintés.</b> A megoldás ott van, ahol a legkisebb szintű ellipszis először érinti a megengedett tartományt. Ha az OLS-pont kívül esik, az érintési pont a határon van.</p>
<p><b>3. Csúcsok.</b> A rombusz határa a csúcsokban nem sima. Egy ellipszis „sokféle irányból” érkezve is a csúcsot érinti először, különösen ha az OLS-pont valamelyik tengelyhez közel esik. A csúcsban az egyik koordináta 0: a változó kiesik. A kör minden pontjában sima, az érintési pont általában nem tengelyen van.</p>
<p><b>4. Magasabb dimenzióban</b> az $L_1$-gömbnek egyre több csúcsa és éle van (az éleken és lapokon is sok koordináta 0), ezért a ritka megoldás még valószínűbb.</p>
</details>
<div class="viz" id="viz-geo"></div>
</section>

<section class="sec" id="c-ut">
<h2><span class="num">2</span>Puha küszöbölés, koordináta-módszer, regularizációs út</h2>
<p>A LASSO-nak (a ridge-dzsel ellentétben) nincs zárt alakú megoldása, mert az abszolút érték a nullában nem deriválható. Egy változóra azonban a megoldás egyszerű, és erre épül a gyakorlatban használt algoritmus.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egy változó (standardizált x)</span>$$\min_b\ \tfrac{1}{2}(z - b)^2 + \lambda|b| \ \Rightarrow\ b = S(z, \lambda)$$<p>$S(z, \lambda) = \mathrm{sign}(z)(|z| - \lambda)_+$: ha $|z| \le \lambda$, a változó kiesik.</p></div>
  <div class="fcard"><span class="flabel">Koordináta-módszer</span>$$\beta_j \leftarrow S\Big(\tfrac{1}{n}x_j^T\big(y - X_{-j}\beta_{-j}\big),\ \lambda\Big)$$<p>Sorra minden koordinátát optimalizálunk a többit rögzítve, amíg nem változik semmi. Konvex feladaton a globális optimumhoz konvergál.</p></div>
  <div class="fcard"><span class="flabel">Ortonormált eset</span>$$\hat\beta_j^{\text{LASSO}} = S(\hat\beta_j, \lambda), \quad \hat\beta_j^{\text{ridge}} = \frac{\hat\beta_j}{1 + \lambda}$$<p>Ha $X^TX/n = I$: a LASSO küszöböl és eltol, a ridge arányosan zsugorít. A legjobb részhalmaz „kemény” küszöböl.</p></div>
</div>
<details class="derive"><summary>Levezetések: a puha küszöbölés a szubgradiensből, a ridge zárt alakja, λ_max</summary>
<p><b>1. Szubgradiens.</b> $|b|$ deriváltja $b \ne 0$-nál $\mathrm{sign}(b)$, a nullában bármely $[-1, 1]$-beli szám (ez a szubgradiens). Az optimum feltétele: $0 \in -(z - b) + \lambda\,\partial|b|$. Ha $b \gt 0$: $b = z - \lambda$, ami csak $z \gt \lambda$-ra pozitív. Ha $b \lt 0$: $b = z + \lambda$, csak $z \lt -\lambda$-ra. Ha $b = 0$: $z \in [-\lambda, \lambda]$ kell. Együtt: $b = S(z, \lambda)$.</p>
<p><b>2. A koordináta-lépés.</b> A többi együtthatót rögzítve a célfüggvény $\beta_j$-ben $\frac{1}{2n}\|r_j - x_j\beta_j\|^2 + \lambda|\beta_j|$ + konstans, ahol $r_j = y - X_{-j}\beta_{-j}$ a részleges reziduum. Standardizált $x_j$-re ($x_j^Tx_j = n$) ez az egyváltozós feladat $z = x_j^Tr_j/n$-nel.</p>
<p><b>3. A legnagyobb λ.</b> $\beta = 0$ pontosan akkor optimum, ha minden j-re $|x_j^Ty|/n \le \lambda$. Ezért $\lambda_{\max} = \max_j|x_j^Ty|/n$ felett minden együttható 0; az utat innen indítjuk, és egyre kisebb λ-kra a korábbi megoldásból (meleg indítás) számolunk.</p>
<p><b>4. Ridge.</b> A $\frac{1}{2n}\|y - X\beta\|^2 + \frac{\lambda}{2}\|\beta\|^2$ gradiense $-\frac{1}{n}X^T(y - X\beta) + \lambda\beta = 0$, amiből $\hat\beta = (X^TX + n\lambda I)^{-1}X^Ty$. A $+n\lambda I$ tag a rosszul kondicionált $X^TX$-et is invertálhatóvá teszi: innen a név („gerinc” a főátlón).</p>
<p><b>5. Bayes-értelmezés.</b> A ridge a normális priorú, a LASSO a Laplace- (kétoldali exponenciális) priorú Bayes-modell poszterior módusza. A Laplace-sűrűség csúcsos a nullában: ez okozza a pontos nullákat.</p>
</details>
<div class="viz" id="viz-path"></div>
</section>

<section class="sec" id="c-tv">
<h2><span class="num">3</span>Miért működik? A torzítás–variancia felbontás</h2>
<p>Az előadás gondolatmenete: tegyük fel, hogy az adat a $Y = X\beta + \varepsilon$ lineáris modellből jön ($\mathrm{Var}(\varepsilon) = \sigma^2$), és $\hat\beta$ az OLS-becslés. Egy új $x_0$ pontban a várható négyzetes előrejelzési hiba három részre bomlik.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">OLS</span>$$E\big((Y - x_0\hat\beta)^2\big) = \sigma^2 + 0 + x_0\Sigma(\hat\beta)x_0^T$$<p>Zaj + torzítás² (nulla) + variancia.</p></div>
  <div class="fcard"><span class="flabel">Zsugorított: $(1 - \gamma)\hat\beta$</span>$$\sigma^2 + \gamma^2(x_0\beta)^2 + (1 - \gamma)^2x_0\Sigma(\hat\beta)x_0^T$$<p>A torzítás² $\gamma^2a$, a variancia $(1 - \gamma)^2b$, ahol $a = (x_0\beta)^2$, $b = x_0\Sigma(\hat\beta)x_0^T$.</p></div>
  <div class="fcard"><span class="flabel">Optimum</span>$$\frac{\partial}{\partial\gamma}\big(\gamma^2a + (1 - \gamma)^2b\big) = 2\gamma a - 2(1 - \gamma)b$$<p>γ = 0-ban ez $-2b \lt 0$: kis zsugorítás mindig javít. Az optimum $\gamma^* = b/(a + b)$.</p></div>
</div>
<p>Az ábra szimulációval ugyanezt mutatja a ridge-re: 300 független tanítómintán becsüljük a modellt, és egy rögzített tesztpontrendszeren mérjük az előrejelzés torzítását és varianciáját. λ növelésével a torzítás² nő, a variancia csökken; az összeg minimuma egy pozitív λ-nál van.</p>
<div class="viz" id="viz-bv"></div>
</section>

<section class="sec" id="c-cv">
<h2><span class="num">4</span>A λ választása: keresztvalidáció</h2>
<p>A tanítóhiba λ csökkenésével mindig csökken (több szabadság, jobb illeszkedés), ezért λ-t nem választhatjuk rajta. Olyan hiba kell, amely nem látott adatokon mér. A K-szoros keresztvalidáció ezt a meglévő mintából becsli.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">K-szoros keresztvalidáció</span>$$\mathrm{CV}(\lambda) = \frac{1}{n}\sum_{k=1}^K\sum_{i \in I_k}\big(y_i - x_i\hat\beta^{(-k)}(\lambda)\big)^2$$<p>$\hat\beta^{(-k)}$: a k-adik rész nélkül illesztett modell. Az előadás szerint K = 10 közel torzítatlan.</p></div>
  <div class="fcard"><span class="flabel">Egy-standard-hiba szabály</span>$$\lambda_{1\text{SE}} = \max\{\lambda : \mathrm{CV}(\lambda) \le \mathrm{CV}(\lambda_{\min}) + \mathrm{SE}\}$$<p>A minimumtól statisztikailag nem rosszabb, de egyszerűbb (ritkább) modell.</p></div>
  <div class="fcard"><span class="flabel">Alternatívák</span>$$\text{hold-out},\ \ \text{ismételt CV},\ \ \text{bootstrap } (0{,}632)$$<p>A hold-out érzékeny a felosztásra; az ismételt CV varianciája kisebb. A bootstrap „zsákon kívüli” hibájáról a <a href="#/aring/bootstrap">bootstrap</a> fejezet szól.</p></div>
</div>
<details class="derive"><summary>Miért közel torzítatlan a 10-szeres, és miért nem a leave-one-out a legjobb?</summary>
<p><b>1. Torzítás.</b> Minden modell a minta (K − 1)/K részén tanul, ezért egy kicsit rosszabb, mint az n elemen tanult: a CV-hiba kicsit pesszimista. K = 10-nél ez 90% adat, a különbség általában kicsi.</p>
<p><b>2. Variancia.</b> A leave-one-out (K = n) torzítása a legkisebb, de az n modell szinte ugyanazon az adaton tanul, a hibáik erősen korrelálnak, ezért az átlaguk varianciája nagy. K = 5–10 jó kompromisszum.</p>
<p><b>3. Standard hiba.</b> A K részhiba szórásából $\mathrm{SE} = \mathrm{sd}(\mathrm{CV}_1, \dots, \mathrm{CV}_K)/\sqrt{K}$. Ez az egy-standard-hiba szabály alapja.</p>
</details>
<div class="viz" id="viz-cv"></div>
</section>

<section class="sec" id="c-index">
<h2><span class="num">5</span>Alkalmazás: ritka indexkövető portfólió</h2>
<p>Egy indexalap célja, hogy hozama minél pontosabban kövesse az indexet. A teljes replikáció (minden indexelem megvásárlása) drága: sok kis pozíció, sok tranzakció. Az indexhozamot a részvényhozamokra regresszálva a LASSO kiválasztja azt a néhány részvényt, amelyekkel az index jól követhető. A pénzügyi gyakorlatban a LASSO-súlyokat utána a kiválasztott részvényekre újra illesztjük (a zsugorítás nélkül, a súlyok összegét 1-re kötve).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Szelekció (nemnegatív LASSO)</span>$$\min_{w \ge 0}\ \tfrac{1}{2T}\|r_I - Rw\|_2^2 + \lambda\|w\|_1$$<p>$r_I$ az index, R a részvények hozammátrixa (T nap × N részvény). A $w \ge 0$ a short-tilalom.</p></div>
  <div class="fcard"><span class="flabel">Újrailleszés a kiválasztottakon</span>$$\min_{w \ge 0,\ \sum w = 1}\ \|r_I - R_Sw_S\|_2^2$$<p>S a LASSO által kiválasztott részvények halmaza. Ez a „relaxált” (post-LASSO) becslés: a szelekció a LASSO-é, a súlyok nem zsugorítottak.</p></div>
  <div class="fcard"><span class="flabel">Követési hiba</span>$$\mathrm{TE} = \sqrt{250}\cdot\mathrm{sd}\big(r_{I,t} - r_t^Tw\big)$$<p>Az indextől való eltérés évesített szórása. Mintán kívül (új időszakon) mérve őszinte.</p></div>
</div>
<details class="derive"><summary>Miért nem elég a súlyokra L1-büntetést tenni, ha a súlyok összege 1 és nincs short?</summary>
<p><b>1. A megfigyelés (Brodie és társai, 2009).</b> Ha $w \ge 0$ és $\sum w_i = 1$, akkor $\|w\|_1 = \sum|w_i| = \sum w_i = 1$ minden megengedett portfólióra. Az $L_1$-büntetés ilyenkor konstans: nem hat semmit.</p>
<p><b>2. Következmény.</b> A Markowitz-feladatban az $L_1$-büntetés valójában a short pozíciókat bünteti ($\|w\|_1 = 1 + 2\sum_{w_i \lt 0}|w_i|$). Nagy λ a short-tilalmat adja vissza, ami Jagannathan és Ma szerint maga is a kovariancia zsugorítása.</p>
<p><b>3. Ezért két lépés.</b> Az indexkövetésnél a szelekciót a költségvetés-korlát nélküli LASSO-val végezzük (ott az $L_1$-büntetés hat), majd a kiválasztott részvényekre teljes befektetéssel illesztünk újra.</p>
</details>
<div class="viz" id="viz-index"></div>
<h3>Hogyan épül fel egy ritka indexkövető portfólió a gyakorlatban?</h3>
<ol class="steps">
  <li><span class="who">Portfóliókezelő</span><b>Cél és korlátok.</b> Meghatározzák a követendő indexet, a megengedett követési hibát (például évi 0,5%), a részvények maximális számát, és hogy lehet-e short (indexalapnál általában nem).</li>
  <li><span class="who">Kvant elemző</span><b>Adatok.</b> Napi (osztalékkal korrigált) hozamok az index elemeire és magára az indexre, például az utolsó 1–2 évre; a mintából egy részt validációra félretesznek.</li>
  <li><span class="who">Kvant elemző</span><b>Szelekció.</b> Nemnegatív LASSO a λ teljes útján; minden λ-hoz a kiválasztott részvények száma és a validációs követési hiba. λ-t a „hány részvény kell a célhibához” kérdés dönti el.</li>
  <li><span class="who">Kvant elemző</span><b>Újrailleszés és ellenőrzés.</b> A kiválasztott részvényekre teljes befektetésű, nemnegatív súlyok; ellenőrzés mintán kívül, szektorkitettségek, likviditás.</li>
  <li><span class="who">Kereskedés</span><b>Végrehajtás.</b> A súlyok alapján a megbízások végrehajtása; a tranzakciós költség miatt az újrasúlyozás határsávokkal (csak nagy eltérésnél).</li>
  <li><span class="who">Kockázatkezelés</span><b>Monitorozás.</b> Napi követési hiba és kitettségek; negyedévente (vagy indexváltozáskor) a szelekció újrafuttatása. A kiválasztott halmaz stabilitása fontos: a sok csere költség.</li>
</ol>
</section>

<section class="sec" id="c-paros">
<h2><span class="num">6</span>Kitekintés: páronkénti likelihood magas dimenzióban</h2>
<p>Az előadás ugyanebben a részben említi a magas dimenziós becslés egy másik eszközét. Ha egy sokdimenziós modell teljes likelihoodja nem számolható (például sok helyszín együttes extrémérték-eloszlása), a páronkénti likelihood csak a kétdimenziós peremsűrűségeket használja.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Páronkénti likelihood</span>$$L_{\text{pár}}(\vartheta) = \prod_{i=1}^{n-1}\prod_{j=i+1}^nf_2(x_i, x_j;\ \vartheta)$$<p>Csak a páronkénti függés kell a modellből; sokkal gyorsabban számolható.</p></div>
  <div class="fcard"><span class="flabel">Térbeli-időbeli példa</span>$$\hat\vartheta = \arg\max\sum_t\sum_{k \in K}\sum_{s_1, s_2}\ln f_2(z_{s_1,t},\ z_{s_2,t+k};\ \vartheta)$$<p>s a helyszín, t az idő, K a figyelembe vett késleltetések halmaza (például 0, 1, 2, 4, 8).</p></div>
  <div class="fcard"><span class="flabel">Tulajdonságok</span>$$\text{konzisztens, de nem hatékony}$$<p>A becslés konzisztens és aszimptotikusan normális, de a szórása nagyobb, mint a teljes ML-é; a standard hibához „szendvics” kovariancia kell.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Standardizálás nélkül futtatjuk a LASSO-t.</b><p class="ok">✓ A büntetés skálafüggő; a mértékegység döntené el, melyik változó esik ki. Standardizálunk, majd az együtthatókat visszaskálázzuk.</p></div>
  <div class="bad"><b>✗ λ-t a tanítóhiba alapján választjuk.</b><p class="ok">✓ A tanítóhiba λ → 0-ra mindig csökken. Keresztvalidáció (vagy információs kritérium) kell.</p></div>
  <div class="bad"><b>✗ A LASSO által kiválasztott változók a „valódiak”.</b><p class="ok">✓ Erősen korreláló változók közül a LASSO gyakran véletlenszerűen választ egyet; más mintán mást választhat. A szelekció stabilitását ellenőrizni kell (például bootstrappal).</p></div>
  <div class="bad"><b>✗ A LASSO-együtthatók a hatások torzítatlan becslései.</b><p class="ok">✓ A LASSO a megmaradt együtthatókat is λ-val a nulla felé tolja. Hatásméretekhez újrailleszés (post-LASSO) vagy adaptív LASSO kell.</p></div>
  <div class="bad"><b>✗ Idősoron véletlenszerű K-szoros felosztás.</b><p class="ok">✓ A jövőbeli adatok bekerülnek a múlt előrejelzéséhez használt tanítómintába, és a hiba túl optimista. Gördülő vagy blokkos validáció kell.</p></div>
  <div class="bad"><b>✗ L1-büntetés a portfóliósúlyokra short-tilalom mellett.</b><p class="ok">✓ Ha $w \ge 0$ és $\sum w = 1$, akkor $\|w\|_1 = 1$: a büntetés nem hat. Ritkasághoz a szelekciót a költségvetés-korlát nélkül kell végezni.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Mi a különbség a LASSO és a ridge büntetése és eredménye között?</summary>
<div class="ans">LASSO: $\lambda\sum|\vartheta_i|$ ($L_1$), csökkenti a súlyokat és egyeseket pontosan nullára állít, így változót is szelektál. Ridge: $\lambda\sum\vartheta_i^2$ ($L_2$), minden súlyt zsugorít, de egyiket sem nullázza; stabilizálja az illesztést, zárt alakú.</div></details>
<details><summary>Miért csökkenti egy kis zsugorítás a várható előrejelzési hibát?</summary>
<div class="ans">$(1 - \gamma)\hat\beta$-ra a hiba $\sigma^2 + \gamma^2a + (1 - \gamma)^2b$; a γ szerinti derivált γ = 0-ban $-2b \lt 0$, tehát kis γ &gt; 0 mellett a variancia csökkenése nagyobb, mint a torzítás² növekedése. Optimum: $\gamma^* = b/(a + b)$.</div></details>
<details><summary>Vezesd le a LASSO egyváltozós megoldását!</summary>
<div class="ans">$\min\frac{1}{2}(z - b)^2 + \lambda|b|$; szubgradiens-feltétel $0 \in b - z + \lambda\partial|b|$, ebből $b = \mathrm{sign}(z)(|z| - \lambda)_+$.</div></details>
<details><summary>Miért ad a LASSO pontos nullákat geometriailag?</summary>
<div class="ans">A korlátos alakban a megengedett tartomány $L_1$-gömb (két dimenzióban rombusz), amelynek csúcsai a tengelyeken vannak; a hibanégyzet-ellipszis tipikusan csúcsban érinti, ahol egy koordináta 0. A ridge köre sima.</div></details>
<details><summary>Hogyan választanád meg λ-t, és mi az egy-standard-hiba szabály?</summary>
<div class="ans">10-szeres keresztvalidációval: minden λ-ra az átlagos kihagyott hiba. $\lambda_{\min}$ a minimum; $\lambda_{1\text{SE}}$ a legnagyobb λ, amelynek CV-hibája legfeljebb egy standard hibával nagyobb a minimumnál: egyszerűbb modell hasonló teljesítménnyel.</div></details>
<details><summary>Mi a ridge zárt alakja, és miért stabilabb az OLS-nél?</summary>
<div class="ans">$\hat\beta = (X^TX + n\lambda I)^{-1}X^Ty$. A főátlóhoz adott tag a kis sajátértékeket megemeli, így a rosszul kondicionált (multikollineáris) $X^TX$ inverze sem robban fel.</div></details>
<details><summary>Mit jelent a páronkénti likelihood, és mikor használjuk?</summary>
<div class="ans">$\prod_{i \lt j}f_2(x_i, x_j; \vartheta)$: csak a kétdimenziós peremsűrűségekből épül. Magas dimenzióban (például térbeli extrémérték-modellekben) használjuk, amikor a teljes likelihood nem számolható; konzisztens, de kevésbé hatékony.</div></details>
</div>
</section>
`;


  // ---------- 1. Geometria: rombusz, kör, ellipszisek ----------
  function vizGeom(root) {
    const f = frame(root, 'A LASSO rombusza és a ridge köre', 'Két együttható síkja. A rózsaszín pont az OLS-becslés, a hibanégyzet szintvonalai körülötte ellipszisek (alakjukat a két változó korrelációja adja). Kék a LASSO megengedett tartománya (|β₁| + |β₂| ≤ t), zöld a ridge-é (β₁² + β₂² ≤ t²). A megoldás ott van, ahol a legkisebb ellipszis először érinti a tartományt: a kék és zöld ellipszis ezen megy át, a kitöltött pontok a megoldások. Állítsd az OLS-pont második koordinátáját 0 közelébe, és nézd, mikor kerül a LASSO-megoldás a csúcsba.');
    const sT = slider(f.ctr, { label: 'költségvetés t', min: 0.2, max: 3, step: 0.05, value: 1, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'az OLS-becslés 2. koordinátája', min: -1.5, max: 2, step: 0.05, value: 0.7, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'a két változó korrelációja ρ', min: -0.8, max: 0.8, step: 0.1, value: 0.5, format: n1 }, upd);
    let lastW = 0;
    if (window.ResizeObserver) new ResizeObserver(() => { const w = f.plot.clientWidth; if (Math.abs(w - lastW) > 4) upd(); }).observe(f.plot);
    function upd() {
      const t = sT.value, rho = Math.round(sR.value * 10) / 10, bh = [2, Math.abs(sB.value) < 1e-9 ? 0 : sB.value], sq = Math.sqrt(1 - rho * rho);
      const Q = b => { const d1 = b[0] - bh[0], d2 = b[1] - bh[1]; return d1 * d1 + 2 * rho * d1 * d2 + d2 * d2; };
      const l1 = Math.abs(bh[0]) + Math.abs(bh[1]), l2 = Math.hypot(bh[0], bh[1]);
      // LASSO: pontos minimum a rombusz négy élén (egy élen a célfüggvény másodfokú az élparaméterben)
      let L = { b: bh.slice(), inside: true };
      if (l1 > t) {
        const V = [[t, 0], [0, t], [-t, 0], [0, -t]]; L = null;
        for (let e = 0; e < 4; e++) {
          const A = V[e], B = V[(e + 1) % 4], D = [B[0] - A[0], B[1] - A[1]], u = [A[0] - bh[0], A[1] - bh[1]];
          const SD = [D[0] + rho * D[1], rho * D[0] + D[1]], raw = -(u[0] * SD[0] + u[1] * SD[1]) / (D[0] * SD[0] + D[1] * SD[1]), s = Math.max(0, Math.min(1, raw));
          const b = [A[0] + s * D[0], A[1] + s * D[1]], q = Q(b);
          if (!L || q < L.q - 1e-12) L = { b, q, A, B, raw, s, e };
        }
        L.b = L.b.map(v => Math.abs(v) < 1e-9 ? 0 : v); L.inside = false;
      }
      L.q = Q(L.b);
      // ridge: β(μ) = (S + μI)⁻¹Sβ̂, μ ≥ 0 úgy, hogy ‖β(μ)‖₂ = t (felezéssel)
      const Sb = [bh[0] + rho * bh[1], rho * bh[0] + bh[1]];
      const bmu = mu => { const a = 1 + mu, det = a * a - rho * rho; return [(a * Sb[0] - rho * Sb[1]) / det, (-rho * Sb[0] + a * Sb[1]) / det]; };
      let Rr = { b: bh.slice(), mu: 0, inside: true };
      if (l2 > t) { let lo = 0, hi = 1; while (Math.hypot(...bmu(hi)) > t) hi *= 2; for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (Math.hypot(...bmu(mid)) > t) lo = mid; else hi = mid; } Rr = { b: bmu(hi), mu: hi, inside: false }; }
      Rr.q = Q(Rr.b);
      const ell = c => { const out = []; for (let k = 0; k <= 160; k++) { const p = 2 * Math.PI * k / 160, v1 = Math.cos(p), v2 = Math.sin(p), r = Math.sqrt(c); out.push([bh[0] + r * (v1 - rho * v2 / sq), bh[1] + r * v2 / sq]); } return out; };
      const dia = [[t, 0], [0, t], [-t, 0], [0, -t], [t, 0]], circ = []; for (let k = 0; k <= 160; k++) circ.push([t * Math.cos(2 * Math.PI * k / 160), t * Math.sin(2 * Math.PI * k / 160)]);
      // egyenlő léptékű tengelyek: a tartomány a rajzterület oldalarányához igazodik
      const W = f.plot.clientWidth || 760; lastW = W; const H = Math.min(Math.max(W * 440 / 760, 240), 440 * 1.15), iw = W - 86, ih = H - 62;
      const xs = [-t, t, bh[0], L.b[0], Rr.b[0]], ys = [-t, t, bh[1], L.b[1], Rr.b[1]];
      let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const pd = 0.18 * Math.max(x1 - x0, y1 - y0);
      x0 -= pd; x1 += pd; y0 -= pd; y1 += pd;
      if ((x1 - x0) / iw > (y1 - y0) / ih) { const c = (y0 + y1) / 2, h = (x1 - x0) * ih / iw / 2; y0 = c - h; y1 = c + h; } else { const c = (x0 + x1) / 2, h = (y1 - y0) * iw / ih / 2; x0 = c - h; x1 = c + h; }
      const ser = [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }, { type: 'vline', value: 0, color: MUTED, dash: '2 4', width: 1 }];
      if (!L.inside) [0.2, 0.5].forEach(k => ser.push({ type: 'line', data: ell(L.q * k), color: fade(MUTED, 60), width: 1.1, dash: '3 4', hover: false }));
      ser.push({ type: 'line', data: circ, color: C3, width: 2.2, hover: false }, { type: 'line', data: dia, color: C1, width: 2.6, hover: false });
      if (!Rr.inside) ser.push({ type: 'line', data: ell(Rr.q), color: fade(C3, 75), width: 1.6, dash: '6 4', hover: false });
      if (!L.inside) ser.push({ type: 'line', data: ell(L.q), color: fade(C1, 85), width: 1.6, dash: '6 4', hover: false });
      ser.push({ type: 'points', data: [bh], color: C2, r: 6 }, { type: 'points', data: [Rr.b], color: C3, r: 6 }, { type: 'points', data: [L.b], color: C1, r: 6 });
      draw(f.plot, { width: 760, height: 440, autoFit: false, x: { domain: [x0, x1], label: 'β₁', format: n1, ticks: 8 }, y: { domain: [y0, y1], label: 'β₂', format: n1 },
        legend: [{ label: 'LASSO: rombusz és megoldás', color: C1 }, { label: 'ridge: kör és megoldás', color: C3 }, { label: 'OLS-becslés', color: C2 }, { label: 'hibanégyzet-szintvonalak', color: MUTED }],
        series: ser, tooltip: q => `(${n2(q[0])}; ${n2(q[1])})` });
      const nz = L.b.filter(v => v === 0).length;
      f.out.innerHTML = `<span>LASSO: <b>(${n2(L.b[0])}; ${n2(L.b[1])})</b></span><span>ridge: <b>(${n2(Rr.b[0])}; ${n2(Rr.b[1])})</b></span><span>nulla együttható: LASSO <b>${nz}</b>, ridge <b>${Rr.b.filter(v => Math.abs(v) < 1e-9).length}</b></span><span>hibanégyzet-többlet: LASSO <b>${n3(L.q)}</b>, ridge <b>${n3(Rr.q)}</b></span>`;
      const vert = !L.inside && (L.s <= 1e-9 || L.s >= 1 - 1e-9), zeroIdx = L.b[0] === 0 ? 1 : 2;
      const st = [
        ['Először megnézzük, hogy az OLS-pont benne van-e a két tartományban: az \\(L_1\\)- és az \\(L_2\\)-normáját vetjük össze t-vel.', String.raw`|\hat\beta_1| + |\hat\beta_2| = ${F(Math.abs(bh[0]), 2)} + ${F(Math.abs(bh[1]), 2)} = ${F(l1, 2)}\ ${l1 > t ? '\\gt' : '\\le'}\ t = ${F(t, 2)}, \qquad \sqrt{\hat\beta_1^2 + \hat\beta_2^2} = ${F(l2, 3)}\ ${l2 > t ? '\\gt' : '\\le'}\ t`],
      ];
      if (L.inside) st.push(['Az OLS-pont a rombuszon belül van: a korlát nem köt, a LASSO-megoldás maga az OLS (egyik együttható sem nulla, ha az OLS-é sem).', String.raw`\beta^{\text{LASSO}} = \hat\beta = (${F(bh[0], 2)};\ ${F(bh[1], 2)})`]);
      else {
        const lab = p => `(${F(p[0], 2)};\\ ${F(p[1], 2)})`;
        st.push([`A rombusz minden élén a hibanégyzet az élparaméter (s ∈ [0, 1]) másodfokú függvénye, ezért élenként pontosan minimalizálható: \\(\\beta(s) = A + sD\\), \\(D = B - A\\), és a minimumhely \\(s^* = -D^TS(A - \\hat\\beta)/(D^TSD)\\), ahol S = [[1, ρ], [ρ, 1]]. A legjobb él (${n2(L.A[0])}; ${n2(L.A[1])}) és (${n2(L.B[0])}; ${n2(L.B[1])}) között van:`,
          String.raw`s^* = ${F(L.raw, 3)}\ \Rightarrow\ s = ${F(L.s, 3)}, \qquad \beta^{\text{LASSO}} = ${lab(L.b)}`]);
        st.push(vert ? [`Az élen belüli minimum kívül esett a [0, 1] szakaszon, ezért a megoldás az él végpontja, a rombusz csúcsa. Itt \\(\\beta_${zeroIdx} = 0\\): a LASSO ezt a változót kihagyta a modellből.`, String.raw`\beta_${zeroIdx} = 0, \qquad |\beta_1| + |\beta_2| = t = ${F(t, 2)}`]
          : ['A minimum az él belsejében van: mindkét együttható nulla marad, de együtt t-re zsugorodnak. Ez akkor történik, ha az OLS-pont iránya „átlós” (mindkét koordinátája nagy).', String.raw`|\beta_1| + |\beta_2| = ${F(Math.abs(L.b[0]), 3)} + ${F(Math.abs(L.b[1]), 3)} = ${F(t, 2)}`]);
      }
      st.push(Rr.inside ? ['Az OLS-pont a körön belül van, a ridge-megoldás is maga az OLS.', String.raw`\beta^{\text{ridge}} = \hat\beta`]
        : ['A ridge-megoldás a Lagrange-feltételből \\(\\beta(\\mu) = (S + \\mu I)^{-1}S\\hat\\beta\\) alakú (ez épp a ridge-képlet, μ a büntetés), és μ-t úgy választjuk (felezéssel), hogy a pont a körre essen. Egyik koordináta sem lesz pontosan 0:', String.raw`\mu = ${F(Rr.mu, 3)}, \qquad \beta^{\text{ridge}} = (${F(Rr.b[0], 3)};\ ${F(Rr.b[1], 3)}), \qquad \|\beta^{\text{ridge}}\|_2 = ${F(Math.hypot(...Rr.b), 3)}`]);
      st.push(['A korlát ára: mennyivel nagyobb a hibanégyzet a megoldásban, mint az OLS-pontban (a minimum feletti rész, \\((\\beta - \\hat\\beta)^TS(\\beta - \\hat\\beta)\\)). Ugyanakkora t mellett a kör tartalmazza a rombuszt (nagyobb halmazon keresünk minimumot), ezért a ridge-é sosem nagyobb:', String.raw`Q(\beta^{\text{LASSO}}) = ${F(L.q, 3)}, \qquad Q(\beta^{\text{ridge}}) = ${F(Rr.q, 3)}`]);
      explain(f.calc, null, st);
    }
    upd();
  }

  // ---------- 2. Regularizációs út ----------
  const NM = ['β₁', 'β₂', 'β₃', 'β₄', 'β₅', 'β₆', 'β₇', 'β₈'];
  const PLEG = [{ label: 'β₁ (valódi 3)', color: C1 }, { label: 'β₂ (valódi −2)', color: C2 }, { label: 'β₅ (valódi 1,5)', color: C3 }, { label: 'öt változó valódi 0 hatással', color: MUTED }];
  const pathSeries = (xs, path) => [...Array(P)].map((_, j) => ({ type: 'line', data: xs.map((x, k) => [x, path[k][j]]), color: VCOL(j), width: [0, 1, 4].includes(j) ? 2.4 : 1.4, hover: false }));
  const l1n = b => b.reduce((s, v) => s + Math.abs(v), 0);
  function vizPath(root) {
    const f = frame(root, 'Regularizációs út: hogyan változnak az együtthatók a büntetéssel', 'Szimulált adat: n = 80 megfigyelés, 8 standardizált magyarázó változó, amelyek közül csak három hat (β₁ = 3, β₂ = −2, β₅ = 1,5), a zaj szórása 3. A vízszintes tengely mindkét panelen a zsugorítás mértéke: s = ‖β‖₁ / ‖β_OLS‖₁ (0: minden együttható nulla, 1: OLS). Bal oldalon a LASSO: az együtthatók egyenként, szakaszonként lineárisan lépnek be. Jobb oldalon a ridge: minden együttható egyszerre, simán nő, és egyik sem pontosan nulla.');
    const sR = slider(f.ctr, { label: 'a változók korrelációja ρ', min: 0, max: 0.9, step: 0.1, value: 0.5, format: n1 }, () => { cache = null; upd(); });
    const sS = slider(f.ctr, { label: 'zsugorítás s', min: 0, max: 1, step: 0.01, value: 0.4, format: n2 }, upd);
    let seed = 1, cache = null; buttons(f, [['Új adat', () => { seed++; cache = null; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build() {
      const g = rng(11 + seed * 31), D = standardize(genData(g, 80, Math.round(sR.value * 10) / 10)), ols = ridge(D.X, D.y, 0), lo = l1n(ols), lm = lamMax(D.X, D.y);
      const lams = [], rl = []; for (let k = 0; k <= 80; k++) { lams.push(lm * 10 ** (-4 * k / 80)); rl.push(10 ** (4 - 8 * k / 80)); }
      const lp = lassoPath(D.X, D.y, lams), rp = rl.map(l => ridge(D.X, D.y, l));
      lp.push(ols.slice()); rp.push(ols.slice());
      cache = { D, ols, lo, lm, lams, lp, rl, rp, ls: lp.map(b => l1n(b) / lo), rs: rp.map(b => l1n(b) / lo) };
    }
    // adott s-hez tartozó λ felezéssel a log λ skálán, a rácspontok közötti szakaszon
    function atS(s, kind) {
      const c = cache, ss = kind === 'L' ? c.ls : c.rs, grid = kind === 'L' ? c.lams : c.rl, path = kind === 'L' ? c.lp : c.rp, last = grid.length - 1;
      if (s <= ss[0] + 1e-12) return { lam: grid[0], b: path[0].slice() };
      if (s >= 1 - 1e-9 || s >= ss[last]) return { lam: s >= 1 - 1e-9 ? 0 : grid[last], b: s >= 1 - 1e-9 ? c.ols.slice() : path[last].slice() };
      let k = 0; while (k < last && ss[k + 1] < s) k++;
      let lo = Math.log(grid[k + 1]), hi = Math.log(grid[k]), b = path[k + 1].slice();
      const fit = l => kind === 'L' ? lassoCD(c.D.X, c.D.y, l, path[k]) : ridge(c.D.X, c.D.y, l);
      for (let it = 0; it < 30; it++) { const mid = (lo + hi) / 2, bm = fit(Math.exp(mid)); if (l1n(bm) / c.lo > s) lo = mid; else hi = mid; b = bm; }
      const lam = Math.exp((lo + hi) / 2); return { lam, b: fit(lam) };
    }
    function upd() {
      if (!cache) build();
      const c = cache, s = sS.value, L = atS(s, 'L'), R = atS(s, 'R');
      const all = c.lp.concat(c.rp).flat(), ymin = Math.min(...all, 0), ymax = Math.max(...all, 0), pad = (ymax - ymin) * 0.08;
      const opt = (el, xs, path, b, name) => draw(el, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'zsugorítás s = ‖β‖₁ / ‖β_OLS‖₁', format: n1, ticks: 5 }, y: { domain: [ymin - pad, ymax + pad], label: name + '-együtthatók', format: n1 },
        legend: PLEG, series: [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }].concat(pathSeries(xs, path), [{ type: 'vline', value: s, color: C4, dash: '4 3' }, { type: 'points', data: b.map(v => [s, v]), color: C4, r: 3.5, ring: false }]),
        tooltip: q => `s = ${n2(q[0])}: ${n2(q[1])}` });
      opt(Lp, c.ls, c.lp, L.b, 'LASSO'); opt(Rp, c.rs, c.rp, R.b, 'ridge');
      const nzL = L.b.map((v, j) => Math.abs(v) > 1e-10 ? j : -1).filter(j => j >= 0), tp = nzL.filter(j => BETA[j] !== 0).length, fp = nzL.length - tp;
      f.out.innerHTML = `<span>LASSO: λ = <b>${n3(L.lam)}</b>, nem nulla: <b>${nzL.length}</b> / 8</span><span>ebből valódi: <b>${tp}</b>, téves: <b>${fp}</b></span><span>ridge: λ = <b>${L.lam === 0 ? '0' : R.lam < 0.01 ? R.lam.toExponential(1).replace('.', ',') : n3(R.lam)}</b>, nem nulla: <b>8</b> / 8</span>`;
      // puha küszöbölés: egy bent lévő és egy kint lévő változó z-értéke a részleges reziduumból
      const X = c.D.X, y = c.D.y, n = X.length, r = y.map((v, i) => v - X[i].reduce((a, x, j) => a + x * L.b[j], 0));
      const zf = j => { let z = 0; for (let i = 0; i < n; i++) z += X[i][j] * r[i]; return z / n + L.b[j]; };
      const zs = L.b.map((_, j) => zf(j)), inJ = nzL.length ? nzL.reduce((a, j) => Math.abs(L.b[j]) > Math.abs(L.b[a]) ? j : a, nzL[0]) : 0;
      const outs = [...Array(P).keys()].filter(j => !nzL.includes(j)), outJ = outs.length ? outs.reduce((a, j) => Math.abs(zs[j]) > Math.abs(zs[a]) ? j : a, outs[0]) : -1;
      const st = [
        ['A λ-útnak felső vége van: ha λ legalább ekkora, a nulla vektor optimális (a szubgradiens-feltétel minden j-re teljesül). Innen indulunk, és a csökkenő λ-kra mindig az előző megoldásból indítjuk a koordináta-módszert (meleg indítás):', String.raw`\lambda_{\max} = \max_j\frac{|x_j^Ty|}{n} = ${F(c.lm, 3)}, \qquad \text{a választott } s = ${F(s, 2)}\text{-hez } \lambda = ${F(L.lam, 4)}`],
      ];
      if (L.lam > 0 && nzL.length) st.push([`A konvergált megoldásban minden koordináta „egyensúlyban” van: a ${NM[inJ]} együttható a részleges reziduumra vett egyváltozós regresszió értékének (z) puha küszöbölése. A bent lévő változónál |z| > λ, és az együttható λ-val kisebb abszolút értékű, mint z:`, String.raw`z_{${inJ + 1}} = \tfrac{1}{n}x_{${inJ + 1}}^Tr_{${inJ + 1}} = ${sg(zs[inJ], 3)}, \qquad \beta_{${inJ + 1}} = S(${F(zs[inJ], 3)},\ ${F(L.lam, 3)}) = ${sg(L.b[inJ], 3)}`]);
      if (L.lam > 0 && outJ >= 0) st.push([`A kint lévő változók közül a ${NM[outJ]}-nek a legnagyobb a |z| értéke, de ez sem éri el λ-t, ezért pontosan 0. Ha λ ez alá csökken, ez a változó lép be következőnek:`, String.raw`|z_{${outJ + 1}}| = ${F(Math.abs(zs[outJ]), 3)} \le \lambda = ${F(L.lam, 3)} \ \Rightarrow\ \beta_{${outJ + 1}} = S(${F(zs[outJ], 3)},\ ${F(L.lam, 3)}) = 0`]);
      st.push([`A LASSO ${nzL.length} változót tart bent (${nzL.map(j => NM[j]).join(', ') || 'egyet sem'}). A valódi modellben három nem nulla hatás van; ${fp ? `${fp} téves bekerülés zajból adódik (minél kisebb a λ, annál több ilyen)` : 'téves bekerülés nincs'}${tp < 3 ? `, és ${3 - tp} valódi változó még hiányzik (nagy λ mellett a gyengébb hatások kimaradnak)` : ''}.`, String.raw`\#\{j : \beta_j \ne 0\} = ${nzL.length}, \qquad \|\beta^{\text{LASSO}}\|_1 = ${F(l1n(L.b), 3)} = ${F(s, 2)}\cdot\|\hat\beta_{\text{OLS}}\|_1`]);
      st.push(['Ugyanekkora \\(L_1\\)-normához a ridge-nél másik λ tartozik (más a büntetés). A zárt alakból számolva mind a nyolc együttható nem nulla; a legkisebb abszolút értékű:', String.raw`\hat\beta^{\text{ridge}} = \big(\tfrac{1}{n}X^TX + \lambda I\big)^{-1}\tfrac{1}{n}X^Ty, \quad \lambda = ${R.lam < 0.001 ? F(R.lam, 6) : F(R.lam, 3)}, \quad \min_j|\beta_j| = ${F(Math.min(...R.b.map(Math.abs)), 4)}`]);
      explain(f.calc, null, st);
    }
    upd();
  }

  // ---------- 3. Torzítás–variancia Monte Carlo ----------
  function genSig(g, n, rho, sig) { const X = [], y = [];
    for (let i = 0; i < n; i++) { const z = []; let prev = normal(g); z.push(prev); for (let j = 1; j < P; j++) { prev = rho * prev + Math.sqrt(1 - rho * rho) * normal(g); z.push(prev); }
      X.push(z); y.push(z.reduce((s, v, j) => s + v * BETA[j], 0) + sig * normal(g)); }
    return { X, y }; }
  function vizBV(root) {
    const f = frame(root, 'Torzítás² és variancia a ridge-nél (Monte Carlo)', '300 független tanítómintán illesztjük a ridge-et minden λ-ra, és 50 rögzített új pontban mérjük az előrejelzést. A torzítás² az átlagos előrejelzés eltérése a valódi x₀β-tól (négyzetesen, a pontokra átlagolva), a variancia az előrejelzések szóródása a minták között. A kék görbe a kettő összege: a várható négyzetes előrejelzési hibából ennyi múlik a becslésen (a σ² zaj ehhez hozzájön). A szaggatott vonal az OLS (λ = 0) szintje.');
    const sN = slider(f.ctr, { label: 'tanítóminta n', min: 20, max: 200, step: 10, value: 30, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'zaj szórása σ', min: 1, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    const sR = slider(f.ctr, { label: 'a változók korrelációja ρ', min: 0, max: 0.9, step: 0.1, value: 0.6, format: n1 }, upd);
    const sL = slider(f.ctr, { label: 'vizsgált log₁₀ λ', min: -3, max: 2, step: 0.1, value: -0.5, format: n1 }, upd);
    let cache = null;
    function build(n, sig, rho) {
      const g = rng(97), X0 = genSig(g, 50, rho, 0).X, f0 = X0.map(x => x.reduce((a, v, j) => a + v * BETA[j], 0));
      const LG = []; for (let k = 0; k <= 50; k++) LG.push(-3 + 5 * k / 50);
      const lams = [0].concat(LG.map(v => 10 ** v)), S1 = lams.map(() => new Float64Array(50)), S2 = lams.map(() => new Float64Array(50)), R = 300, gg = rng(1234 + n * 7 + Math.round(sig * 10) * 131 + Math.round(rho * 10) * 17);
      for (let rep = 0; rep < R; rep++) {
        const D = genSig(gg, n, rho, sig), A = [...Array(P)].map(() => new Array(P).fill(0)), cv = new Array(P).fill(0);
        for (let i = 0; i < n; i++) for (let j = 0; j < P; j++) { cv[j] += D.X[i][j] * D.y[i] / n; for (let k = 0; k < P; k++) A[j][k] += D.X[i][j] * D.X[i][k] / n; }
        lams.forEach((l, li) => { const M = A.map((row, j) => row.map((v, k) => v + (j === k ? l : 0))), b = solve(M, cv);
          for (let i = 0; i < 50; i++) { let p = 0; for (let j = 0; j < P; j++) p += X0[i][j] * b[j]; S1[li][i] += p; S2[li][i] += p * p; } });
      }
      const bias2 = [], vr = [];
      lams.forEach((l, li) => { let bb = 0, vv = 0; for (let i = 0; i < 50; i++) { const m = S1[li][i] / R; bb += (m - f0[i]) ** 2 / 50; vv += (S2[li][i] / R - m * m) * R / (R - 1) / 50; } bias2.push(bb); vr.push(vv); });
      const a = f0.reduce((s, v) => s + v * v, 0) / 50;
      return { key: [n, sig, rho].join('|'), LG, lams, bias2, vr, a };
    }
    function upd() {
      const n = sN.value, sig = sS.value, rho = Math.round(sR.value * 10) / 10, key = [n, sig, rho].join('|');
      if (!cache || cache.key !== key) cache = build(n, sig, rho);
      const c = cache, tot = c.bias2.map((b, i) => b + c.vr[i]);
      const xs = c.LG, d = arr => xs.map((x, k) => [x, arr[k + 1]]);
      let km = 1; for (let k = 1; k < tot.length; k++) if (tot[k] < tot[km]) km = k;
      const lv = Math.round(sL.value * 10) / 10, kl = Math.round((lv + 3) * 10) + 1, ymax = Math.max(...tot) * 1.08;
      draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-3, 2], label: 'λ (log skála)', format: pow10, ticks: 6 }, y: { domain: [0, ymax], label: 'hiba a σ² zaj nélkül', format: ymax > 20 ? n0 : n1 },
        legend: [{ label: 'torzítás² + variancia', color: C1 }, { label: 'torzítás²', color: C2 }, { label: 'variancia', color: C3 }, { label: 'OLS szintje', color: MUTED }],
        series: [{ type: 'hline', value: tot[0], color: MUTED, dash: '6 4' }, { type: 'line', data: d(c.bias2), color: C2, width: 2 }, { type: 'line', data: d(c.vr), color: C3, width: 2 }, { type: 'line', data: d(tot), color: C1, width: 2.8 },
          { type: 'vline', value: lv, color: C4, dash: '4 3' }, { type: 'points', data: [[xs[km - 1], tot[km]]], color: C1, r: 6 }],
        tooltip: q => `λ = ${n3(10 ** q[0])}: ${n3(q[1])}` });
      const b0 = c.vr[0], a = c.a, gs = b0 / (a + b0), best = a * b0 / (a + b0), lamS = c.lams[km];
      f.out.innerHTML = `<span>OLS: torzítás² + variancia = <b>${n2(tot[0])}</b></span><span>legjobb λ ≈ <b>${n3(lamS)}</b>: <b>${n2(tot[km])}</b></span><span>javulás: <b>${n0(100 * (1 - tot[km] / tot[0]))}%</b></span><span>a választott λ-nál: <b>${n2(tot[kl])}</b></span>`;
      explain(f.calc, null, [
        [`A választott λ = ${n3(c.lams[kl])} mellett a 300 előrejelzés átlagából és szórásából (az 50 tesztpontra átlagolva):`, String.raw`\text{torzítás}^2 = ${F(c.bias2[kl], 3)}, \qquad \text{variancia} = ${F(c.vr[kl], 3)}, \qquad \text{összeg} = ${F(tot[kl], 3)}`],
        ['A várható négyzetes előrejelzési hiba egy új megfigyelésre ehhez még a zaj varianciáját adja (ezt semmilyen becslő nem tudja csökkenteni):', String.raw`E(Y - x_0\hat\beta)^2 = \sigma^2 + \text{torzítás}^2 + \text{variancia} = ${F(sig * sig, 2)} + ${F(c.bias2[kl], 3)} + ${F(c.vr[kl], 3)} = ${F(sig * sig + tot[kl], 3)}`],
        ['Az előadás képletéhez a két szükséges mennyiség: \\(a = (x_0\\beta)^2\\) (a tesztpontokra átlagolva) és \\(b = x_0\\Sigma(\\hat\\beta)x_0^T\\), az OLS varianciája (a szimulációból, λ = 0):', String.raw`a = ${F(a, 3)}, \qquad b = ${F(b0, 3)}`],
        ['Az egyszerű \\((1 - \\gamma)\\hat\\beta\\) zsugorítás optimuma és az ott elért hiba. A γ = 0-beli derivált \\(-2b \\lt 0\\), tehát kis zsugorítás biztosan javít:', String.raw`\gamma^* = \frac{b}{a + b} = \frac{${F(b0, 3)}}{${F(a + b0, 3)}} = ${F(gs, 3)}, \qquad \gamma^{*2}a + (1 - \gamma^*)^2b = \frac{ab}{a + b} = ${F(best, 3)}`],
        [`A ridge a legjobb λ mellett ${tot[km] <= best ? 'még ennél is jobb, mert nem egyetlen közös γ-val zsugorít, hanem irányonként (a kis sajátértékű, zajos irányokat erősebben)' : 'nagyjából ugyanezt éri el (a γ-zsugorítás itt a valódi a ismeretét használja, a ridge nem)'}:`, String.raw`\min_\lambda(\text{torzítás}^2 + \text{variancia}) = ${F(tot[km], 3)} \quad (\lambda \approx ${F(lamS, 3)}), \qquad \text{OLS: } ${F(tot[0], 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Keresztvalidáció ----------
  function predStd(S, b, x) { let p = S.my; for (let j = 0; j < P; j++) p += (x[j] - S.m[j]) / S.s[j] * b[j]; return p; }
  function vizCV(root) {
    const f = frame(root, 'K-szoros keresztvalidáció a LASSO-útra', 'Bal oldalon a keresztvalidációs hiba λ függvényében (kék pontok, a függőleges vonalkák ± egy standard hiba), egy 2000 elemű független tesztminta valódi előrejelzési hibája (rózsaszín) és a tanítóhiba (szürke, szaggatott). A zöld vonal a CV-minimum (λ_min), a narancs az egy-standard-hiba szabály szerinti λ_1SE. Jobb oldalon ugyanezen a tengelyen a LASSO-együtthatók: jobbra (nagy λ) egyre kevesebb változó marad bent.');
    const sN = slider(f.ctr, { label: 'tanítóminta n', min: 40, max: 300, step: 20, value: 100, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'részek száma K', min: 3, max: 20, step: 1, value: 10, format: n0 }, upd);
    let seed = 1, cache = null; buttons(f, [['Új adat', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build(n, K) {
      const g = rng(91 + seed * 43), raw = genData(g, n, 0.5), test = genData(rng(777 + seed), 2000, 0.5), S = standardize(raw), lm = lamMax(S.X, S.y);
      const NL = 60, lams = []; for (let k = 0; k < NL; k++) lams.push(lm * 10 ** (-3 * k / (NL - 1)));
      const path = lassoPath(S.X, S.y, lams);
      const mse = (St, b, X, y) => X.reduce((a, x, i) => a + (y[i] - predStd(St, b, x)) ** 2, 0) / X.length;
      const testE = path.map(b => mse(S, b, test.X, test.y)), trainE = path.map(b => mse(S, b, raw.X, raw.y));
      const perm = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const foldE = [...Array(K)].map(() => new Array(NL).fill(0)), foldN = new Array(K).fill(0), sq = new Array(NL).fill(0);
      for (let k = 0; k < K; k++) {
        const tr = perm.filter((_, i) => i % K !== k), te = perm.filter((_, i) => i % K === k);
        const St = standardize({ X: tr.map(i => raw.X[i]), y: tr.map(i => raw.y[i]) }), pk = lassoPath(St.X, St.y, lams);
        foldN[k] = te.length;
        pk.forEach((b, li) => { let s = 0; te.forEach(i => { s += (raw.y[i] - predStd(St, b, raw.X[i])) ** 2; }); foldE[k][li] = s / te.length; sq[li] += s; });
      }
      const cv = sq.map(s => s / n), se = cv.map((m, li) => { let v = 0; for (let k = 0; k < K; k++) v += (foldE[k][li] - m) ** 2; return Math.sqrt(v / (K - 1)) / Math.sqrt(K); });
      let im = 0; for (let li = 1; li < NL; li++) if (cv[li] < cv[im]) im = li;
      let i1 = im; for (let li = 0; li < im; li++) if (cv[li] <= cv[im] + se[im]) { i1 = li; break; }
      return { key: [n, K, seed].join('|'), lams, path, testE, trainE, cv, se, im, i1, foldN };
    }
    function upd() {
      const n = sN.value, K = sK.value, key = [n, K, seed].join('|');
      if (!cache || cache.key !== key) cache = build(n, K);
      const c = cache, lx = c.lams.map(Math.log10), ys = c.cv.map((m, i) => m + c.se[i]).concat(c.testE, c.trainE), ymin = Math.min(...c.trainE, ...c.testE, ...c.cv.map((m, i) => m - c.se[i])), ymax = Math.max(...ys), pad = (ymax - ymin) * 0.06;
      const bars = c.cv.map((m, i) => ({ type: 'segment', from: [lx[i], m - c.se[i]], to: [lx[i], m + c.se[i]], color: fade(C1, 55), width: 1.5 }));
      const vl = [{ type: 'vline', value: lx[c.im], color: C3, dash: '4 3', width: 1.6 }, { type: 'vline', value: lx[c.i1], color: C4, dash: '4 3', width: 1.6 }];
      const xd = [lx[lx.length - 1], lx[0]], xf = n1;
      draw(Lp, { width: 380, height: 340, autoFit: false, x: { domain: xd, label: 'log₁₀ λ', format: xf, ticks: 5 }, y: { domain: [Math.max(0, ymin - pad), ymax + pad], label: 'átlagos négyzetes hiba', format: n0 },
        legend: [{ label: `${K}-szeres CV ± SE`, color: C1 }, { label: 'tesztminta', color: C2 }, { label: 'tanítóhiba', color: MUTED }, { label: 'λ_min', color: C3 }, { label: 'λ_1SE', color: C4 }],
        series: bars.concat(vl, [{ type: 'line', data: lx.map((x, i) => [x, c.trainE[i]]), color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: lx.map((x, i) => [x, c.testE[i]]), color: C2, width: 2.2 },
          { type: 'points', data: lx.map((x, i) => [x, c.cv[i]]), color: C1, r: 3, ring: false }]),
        tooltip: q => `λ = ${n3(10 ** q[0])}: ${n2(q[1])}` });
      const all = c.path.flat(), bmin = Math.min(...all, 0), bmax = Math.max(...all, 0), bp = (bmax - bmin) * 0.08;
      draw(Rp, { width: 380, height: 340, autoFit: false, x: { domain: xd, label: 'log₁₀ λ', format: xf, ticks: 5 }, y: { domain: [bmin - bp, bmax + bp], label: 'standardizált együttható', format: n1 },
        legend: PLEG, series: [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }].concat(pathSeries(lx, c.path), vl), tooltip: q => `${n2(q[1])}` });
      const nz = b => b.filter(v => Math.abs(v) > 1e-10).length, im = c.im, i1 = c.i1, last = c.lams.length - 1;
      f.out.innerHTML = `<span>λ_min = <b>${n3(c.lams[im])}</b> (${nz(c.path[im])} változó)</span><span>λ_1SE = <b>${n3(c.lams[i1])}</b> (${nz(c.path[i1])} változó)</span><span>tesztminta-hiba: <b>${n2(c.testE[im])}</b> / <b>${n2(c.testE[i1])}</b></span><span>zaj: σ² = <b>9</b></span>`;
      const fm = Math.min(...c.foldN), fM = Math.max(...c.foldN);
      explain(f.calc, null, [
        [`A ${n} megfigyelést véletlen sorrendben ${K} részre osztjuk (${fm === fM ? fm : fm + '–' + fM} elem részenként). Minden részt egyszer kihagyunk, a maradék ${fm === fM ? n - fm : (n - fM) + '–' + (n - fm)} elemen (azt saját átlagával és szórásával standardizálva) kiszámoljuk a teljes λ-utat, és a kihagyott részen mérjük a hibát.`, String.raw`\mathrm{CV}(\lambda) = \frac{1}{n}\sum_{k=1}^{${K}}\sum_{i \in I_k}\big(y_i - \hat y_i^{(-k)}(\lambda)\big)^2`],
        ['A CV-hiba minimuma, és a K részhiba szórásából a standard hiba:', String.raw`\lambda_{\min} = ${F(c.lams[im], 4)}, \qquad \mathrm{CV}(\lambda_{\min}) = ${F(c.cv[im], 3)}, \qquad \mathrm{SE} = \frac{\mathrm{sd}(\mathrm{CV}_1, \dots, \mathrm{CV}_{${K}})}{\sqrt{${K}}} = ${F(c.se[im], 3)}`],
        [`Egy-standard-hiba szabály: a legnagyobb λ, amelynek CV-hibája nem haladja meg a küszöböt. A modell ${nz(c.path[im])} helyett ${nz(c.path[i1])} változót tart meg.`, String.raw`\mathrm{CV}(\lambda) \le ${F(c.cv[im], 3)} + ${F(c.se[im], 3)} = ${F(c.cv[im] + c.se[im], 3)} \ \Rightarrow\ \lambda_{1\text{SE}} = ${F(c.lams[i1], 4)}`],
        [`Ellenőrzés a független tesztmintán: a valódi előrejelzési hiba alsó korlátja a zaj varianciája (σ² = 9). A legkisebb λ (közel OLS) a teszten ${n2(c.testE[last])}, a tanítóhiba ott ${n2(c.trainE[last])}${c.trainE[last] < c.testE[last] ? ': a tanítóhiba túl optimista, ezért nem választhatunk rajta.' : '. Ezen a mintán a zaj véletlenül nagyobb volt, mint a tesztmintán, ezért most a tanítóhiba a nagyobb; átlagosan (sok mintán) azonban a tanítóhiba alulbecsli az előrejelzési hibát, és a legkisebb λ-nál a legkisebb, ezért nem választhatunk rajta.'}`, String.raw`\text{teszt: } \lambda_{\min} \to ${F(c.testE[im], 3)}, \quad \lambda_{1\text{SE}} \to ${F(c.testE[i1], 3)}, \quad \lambda \approx 0 \to ${F(c.testE[last], 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Ritka indexkövetés ----------
  const NS = 40, TT = 250;
  function projSimplex(v) { const u = v.slice().sort((a, b) => b - a); let cs = 0, th = 0; for (let i = 0; i < u.length; i++) { cs += u[i]; const t = (cs - 1) / (i + 1); if (u[i] - t > 0) th = t; } return v.map(x => Math.max(0, x - th)); }
  function vizIndex(root) {
    const f = frame(root, 'Ritka indexkövető portfólió: LASSO-szelekció és újrailleszés', 'Szimulált piac: 40 részvény négy szektorban (szektoronként 10), napi hozamok egy piaci és négy szektorfaktorral és egyedi zajjal; az index piaci kapitalizációval súlyozott (néhány nagy cég nagy súllyal, sok kicsi kis súllyal). Az első 250 napon választunk és illesztünk, a második 250 napon (mintán kívül) mérünk. Bal oldalon a súlyok a választott λ mellett: oszlop az újrailleszett súly, rózsaszín pont a nyers LASSO-súly, szürke pont a részvény indexbeli súlya (a teljes replikáció). Jobb oldalon az évesített követési hiba λ függvényében.');
    const sL = slider(f.ctr, { label: 'büntetés: log₁₀(λ / λ_max)', min: -2, max: -0.05, step: 0.05, value: -0.6, format: n2 }, upd);
    const sE = slider(f.ctr, { label: 'egyedi kockázat (napi szórás, %)', min: 0.5, max: 3, step: 0.25, value: 1.5, format: n2 }, upd);
    let seed = 1, cache = null; buttons(f, [['Új adat', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build(se) {
      const g = rng(19 + seed * 59), beta = [], R = [], rI = [], cap = [];
      for (let i = 0; i < NS; i++) { beta.push(0.6 + 0.8 * g()); cap.push(Math.exp(0.9 * normal(g))); }
      const csum = cap.reduce((a, v) => a + v, 0), wI = cap.map(v => v / csum);
      for (let t = 0; t < 2 * TT; t++) { const m = 0.04 + normal(g), sf = [0, 1, 2, 3].map(() => 0.6 * normal(g)), row = [];
        for (let i = 0; i < NS; i++) row.push(beta[i] * m + sf[Math.floor(i / 10)] + se * normal(g));
        R.push(row); rI.push(row.reduce((a, v, i) => a + v * wI[i], 0)); }
      const mu = new Array(NS).fill(0); let mI = 0; for (let t = 0; t < TT; t++) { for (let i = 0; i < NS; i++) mu[i] += R[t][i] / TT; mI += rI[t] / TT; }
      const G = [...Array(NS)].map(() => new Float64Array(NS)), cvec = new Float64Array(NS);
      for (let t = 0; t < TT; t++) { const d = R[t].map((v, i) => v - mu[i]), dI = rI[t] - mI; for (let i = 0; i < NS; i++) { cvec[i] += d[i] * dI / TT; for (let j = 0; j < NS; j++) G[i][j] += d[i] * d[j] / TT; } }
      const lmax = Math.max(...cvec), NL = 60, lams = []; for (let k = 0; k < NL; k++) lams.push(lmax * 10 ** (-2 * k / (NL - 1)));
      // nemnegatív LASSO koordináta-módszerrel a Gram-mátrixon, meleg indítással
      const w = new Float64Array(NS), paths = [];
      lams.forEach(l => { for (let it = 0; it < 2000; it++) { let dm = 0; for (let j = 0; j < NS; j++) { let s = cvec[j]; for (let k = 0; k < NS; k++) if (k !== j) s -= G[j][k] * w[k]; const nw = Math.max(0, (s - l) / G[j][j]); dm = Math.max(dm, Math.abs(nw - w[j])); w[j] = nw; } if (dm < 1e-10) break; } paths.push(Array.from(w)); });
      const te = (wv, a, b) => { const e = []; for (let t = a; t < b; t++) e.push(rI[t] - R[t].reduce((s, v, i) => s + v * wv[i], 0)); const m = e.reduce((s, v) => s + v, 0) / e.length; return Math.sqrt(250 * e.reduce((s, v) => s + (v - m) ** 2, 0) / (e.length - 1)); };
      const res = paths.map(wl => {
        const S = wl.map((v, i) => v > 1e-10 ? i : -1).filter(i => i >= 0); let ws = S.map(() => 1 / S.length);
        if (S.length > 1) { let Lc = 0; S.forEach(i => { let r = 0; S.forEach(j => r += Math.abs(G[i][j])); Lc = Math.max(Lc, r); });
          for (let it = 0; it < 600; it++) { const gr = S.map((i, a) => 2 * (S.reduce((s, j, b) => s + G[i][j] * ws[b], 0) - cvec[i])); ws = projSimplex(ws.map((v, a) => v - gr[a] / (2 * Lc))); } }
        const wf = new Array(NS).fill(0); S.forEach((i, a) => wf[i] = ws[a]);
        return { S, wf, wl, sum: wl.reduce((a, v) => a + v, 0), teIn: te(wf, 0, TT), teOut: te(wf, TT, 2 * TT), teRaw: te(wl, TT, 2 * TT) };
      });
      const idxVol = Math.sqrt(250) * Math.sqrt(rI.slice(TT).reduce((a, v, _, arr) => a + (v - arr.reduce((s, x) => s + x, 0) / TT) ** 2, 0) / (TT - 1));
      return { key: [se, seed].join('|'), lams, lmax, res, G, cvec, idxVol, wI };
    }
    function upd() {
      const se = sE.value, key = [se, seed].join('|');
      if (!cache || cache.key !== key) cache = build(se);
      const c = cache, NL = c.lams.length, k = Math.max(0, Math.min(NL - 1, Math.round(-sL.value / 2 * (NL - 1)))), r = c.res[k], lx = c.lams.map(l => Math.log10(l / c.lmax));
      const wmax = Math.max(...r.wf, ...r.wl, ...c.wI) * 100 * 1.12;
      const bars = r.wf.map((v, i) => v > 0 ? { type: 'segment', from: [i + 1, 0], to: [i + 1, v * 100], color: C1, width: 6 } : null).filter(Boolean);
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 41], label: 'részvény (1–10, 11–20, 21–30, 31–40: négy szektor)', format: n0, ticks: 8 }, y: { domain: [0, wmax], label: 'súly (%)', format: wmax > 20 ? n0 : n1 },
        legend: [{ label: 'újrailleszett súly', color: C1 }, { label: 'nyers LASSO-súly', color: C2 }, { label: 'indexsúly', color: MUTED }],
        series: [...[10.5, 20.5, 30.5].map(v => ({ type: 'vline', value: v, color: fade(MUTED, 50), dash: '2 4', width: 1 }))].concat(bars, [{ type: 'points', data: c.wI.map((v, i) => [i + 1, v * 100]), color: MUTED, r: 3, ring: false }, { type: 'points', data: r.wl.map((v, i) => [i + 1, v * 100]).filter(q => q[1] > 0), color: C2, r: 3.5, ring: false }]),
        tooltip: q => `${q[0]}. részvény: ${n2(q[1])}%` });
      const tes = c.res.flatMap(q => [q.teOut, q.teIn, q.teRaw]), tmax = Math.max(...tes) * 1.08;
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [-2, 0], label: 'log₁₀(λ / λ_max)', format: n1, ticks: 6 }, y: { domain: [0, tmax], label: 'követési hiba (évesített, %)', format: n0 },
        legend: [{ label: 'újrailleszett, mintán kívül', color: C1 }, { label: 'nyers LASSO, mintán kívül', color: C2 }, { label: 'újrailleszett, mintán belül', color: MUTED }],
        series: [{ type: 'line', data: lx.map((x, i) => [x, c.res[i].teRaw]), color: C2, width: 1.8, dash: '6 4' }, { type: 'line', data: lx.map((x, i) => [x, c.res[i].teIn]), color: MUTED, width: 1.6, dash: '3 3', hover: false },
          { type: 'line', data: lx.map((x, i) => [x, c.res[i].teOut]), color: C1, width: 2.6 }, { type: 'vline', value: lx[k], color: C4, dash: '4 3' }, { type: 'points', data: [[lx[k], r.teOut]], color: C1, r: 5 }],
        tooltip: q => `log₁₀(λ/λ_max) = ${n2(q[0])}: ${n2(q[1])}%` });
      const sect = [0, 1, 2, 3].map(s => r.S.filter(i => Math.floor(i / 10) === s).length), top = r.S.length ? r.S.reduce((a, i) => r.wl[i] > r.wl[a] ? i : a, r.S[0]) : 0;
      f.out.innerHTML = `<span>kiválasztott részvények: <b>${r.S.length}</b> / 40</span><span>szektoronként: <b>${sect.join(' · ')}</b></span><span>követési hiba (mintán kívül): <b>${n2(r.teOut)}%</b></span><span>nyers LASSO-súlyok összege: <b>${n0(100 * r.sum)}%</b></span>`;
      let sTop = c.cvec[top]; for (let j = 0; j < NS; j++) if (j !== top) sTop -= c.G[top][j] * r.wl[j];
      explain(f.calc, null, [
        ['A nemnegatív LASSO a hozamok kovarianciamátrixán (G) és az index kovarianciáin (c) dolgozik. A felső határ: ha λ legalább a legnagyobb c, minden súly 0. A választott büntetés:', String.raw`\lambda_{\max} = \max_j c_j = \max_j\widehat{\mathrm{Cov}}(r_j, r_I) = ${F(c.lmax, 3)}, \qquad \lambda = 10^{${F(lx[k], 2)}}\cdot\lambda_{\max} = ${F(c.lams[k], 4)}`],
        [`Egy koordináta-lépés a legnagyobb LASSO-súlyú (${top + 1}.) részvényre: a többi súlyt rögzítve a feladat egyváltozós, és a megoldás a puha küszöbölés nemnegatív változata. A számláló a részvény és az index „maradék” kovarianciája a többi kiválasztott részvény után:`, String.raw`w_j = \max\Big(0,\ \frac{c_j - \sum_{k \ne j}G_{jk}w_k - \lambda}{G_{jj}}\Big) = \frac{${F(sTop, 4)} - ${F(c.lams[k], 4)}}{${F(c.G[top][top], 4)}} = ${F(r.wl[top], 4)}`],
        [`A LASSO ${r.S.length} részvényt választ (szektoronként ${sect.join(', ')}): először a nagy indexsúlyú részvényeket választja, és a szektorfaktorokat néhány részvény is lefedi, a kimaradók mozgását a bent lévők közelítik. A nyers súlyok azonban zsugorítottak, az összegük csak ${n0(100 * r.sum)}%, ezért a portfólió az index mozgásának csak egy részét követi. Az újrailleszés (w ≥ 0, Σw = 1, vetített gradiens) ezt javítja:`, String.raw`\sum_j w_j^{\text{LASSO}} = ${F(r.sum, 3)}, \qquad \mathrm{TE}^{\text{nyers}}_{\text{kívül}} = ${F(r.teRaw, 2)}\% \ \to\ \mathrm{TE}^{\text{újra}}_{\text{kívül}} = ${F(r.teOut, 2)}\%`],
        [`A mintán belüli követési hiba általában optimistább, mert ugyanazon az adaton választottunk és illesztettünk${r.teIn > r.teOut ? ' (ezen a mintán most véletlenül fordítva alakult)' : ''}. Viszonyításként: az index saját évesített volatilitása ${n1(c.idxVol)}%, a teljes replikációé (mind a 40 részvény az indexsúlyokkal) 0%.`, String.raw`\mathrm{TE}_{\text{belül}} = ${F(r.teIn, 2)}\% \ ${r.teIn > r.teOut ? '\\gt' : '\\lt'}\ \mathrm{TE}_{\text{kívül}} = ${F(r.teOut, 2)}\%, \qquad \mathrm{TE} = \sqrt{250}\cdot\mathrm{sd}(r_{I,t} - r_t^Tw)`],
      ]);
    }
    upd();
  }

  KT.topics['aring/lasso'] = {
    glossary: {
      defs: {
        lam: ['λ', 'Hangolási (büntetési) paraméter: a büntetés ereje. λ = 0 az OLS, nagy λ erős zsugorítás; keresztvalidációval választjuk.'],
        lmax: ['λ_max', 'A legkisebb λ, amely mellett a LASSO minden együtthatót nullára állít: max_j |x_jᵀy|/n.'],
        lmin: ['λ_min', 'A keresztvalidációs hibát minimalizáló λ.'], l1se: ['λ_1SE', 'A legnagyobb λ, amelynek CV-hibája legfeljebb egy standard hibával nagyobb a minimumnál.'],
        bh: ['Becsült együtthatóvektor', 'Becsült együtthatóvektor; index nélkül általában az OLS-becslés, felső indexszel a LASSO vagy ridge becslése.'],
        beta: ['β', 'A lineáris modell együtthatóvektora (β_j a j. magyarázó változó hatása).'],
        sig: ['σ', 'A zaj (hibatag) szórása; σ² a semmilyen becslővel nem csökkenthető előrejelzési hiba.'],
        Sig: ['A becslés kovarianciamátrixa', 'A becslés kovarianciamátrixa; OLS-re σ²(XᵀX)⁻¹.'],
        gam: ['γ', 'Zsugorítási arány: a becslés az OLS-becslés (1 − γ)-szorosa. Optimuma γ* = b/(a + b).'],
        S: ['S(z, λ)', 'Puha küszöbölés: sign(z)·max(|z| − λ, 0).'],
        rss: ['RSS', 'Reziduális négyzetösszeg: Σ(yᵢ − xᵢβ)².'],
        te: ['TE', 'Követési hiba (tracking error): az indextől való hozameltérés évesített szórása.'],
        cv: ['CV', 'Keresztvalidációs hiba: a kihagyott részeken mért átlagos négyzetes előrejelzési hiba.'],
        se: ['SE', 'Standard hiba: itt a K részhiba szórása osztva √K-val.'],
        x0: ['x₀', 'Új megfigyelés magyarázóváltozó-vektora, ahol előrejelzünk.'], xj: ['x_j', 'A j. magyarázó változó oszlopa (n elem), standardizálva.'],
        X: ['X', 'Az n × p méretű adatmátrix: sorai a megfigyelések, oszlopai a (standardizált) magyarázó változók.'],
        t: ['t', 'Költségvetés a korlátos alakban: ‖β‖₁ ≤ t (LASSO) vagy ‖β‖₂ ≤ t (ridge). Minden λ-hoz tartozik egy t.'],
        rI: ['r_I', 'Az index hozama.'], eps: ['ε', 'Hibatag (zaj), várható értéke 0, varianciája σ².'], th: ['ϑ', 'A modell paramétervektora.'],
        f2: ['f₂', 'Kétdimenziós peremsűrűség (egy pár megfigyelés együttes sűrűsége).'],
      },
      symbols: [
        [String.raw`\\lambda_\{\\max\}`, 'lmax'], [String.raw`\\lambda_\{\\min\}`, 'lmin'], [String.raw`\\lambda_\{1\\text\{SE\}\}`, 'l1se'], [String.raw`\\lambda(?![A-Za-z_])`, 'lam'],
        [String.raw`\\hat\\beta`, 'bh'], [String.raw`\\beta(?:_(?:\{[^{}]*\}|[0-9A-Za-z]))?(?![A-Za-z])`, 'beta'], [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sig'],
        [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`(?<![A-Za-z\\{_])S(?=\(|\\Big\()`, 'S'], [String.raw`\\text\{RSS\}`, 'rss'], [String.raw`\\mathrm\{TE\}`, 'te'],
        [String.raw`\\mathrm\{CV\}`, 'cv'], [String.raw`\\mathrm\{SE\}`, 'se'], [String.raw`(?<![A-Za-z\\{_])x_0`, 'x0'], [String.raw`(?<![A-Za-z\\{_])x_j`, 'xj'],
        [String.raw`(?<![A-Za-z\\{_^])X(?![A-Za-z_])`, 'X'], [String.raw`(?<=\\le )t(?![A-Za-z])`, 't'], [String.raw`r_I|r_\{I,t\}`, 'rI'], [String.raw`\\varepsilon`, 'eps'], [String.raw`\\vartheta`, 'th'], [String.raw`f_2`, 'f2'],
      ],
      terms: [
        ['LASSO', 'LASSO', 'Least absolute shrinkage and selection operator: L1-büntetett regresszió, amely zsugorít és változót is szelektál.'],
        ['ridge', 'Ridge regresszió', 'L2-büntetett (négyzetes büntetésű) regresszió: minden együtthatót zsugorít, egyiket sem nullázza; zárt alakú.'],
        ['keresztvalidáció', 'Keresztvalidáció', 'A minta K részre osztása; mindegyiken kihagyva mért előrejelzési hiba átlaga. A λ választására szolgál.'],
        ['zsugorít', 'Zsugorítás', 'A becslés nulla felé húzása: torzít, de csökkenti a szórást.'],
        ['puha küszöböl', 'Puha küszöbölés', 'S(z, λ) = sign(z)(|z| − λ)₊: a LASSO egyváltozós megoldása.'],
        ['koordináta-módszer', 'Koordináta-módszer', 'Optimalizálás koordinátánként, a többit rögzítve; a LASSO standard algoritmusa.'],
        ['regularizációs út', 'Regularizációs út', 'Az együtthatók λ függvényében: λ_max-tól (minden 0) λ → 0-ig (OLS).'],
        ['elastic net', 'Elastic net', 'Az L1- és L2-büntetés keveréke: korreláló változócsoportokat együtt tart meg.'],
        ['indexkövet', 'Indexkövetés', 'Olyan portfólió építése, amelynek hozama minél pontosabban követi egy index hozamát.'],
        ['követési hiba', 'Követési hiba', 'A portfólió és az index hozamkülönbségének évesített szórása.'],
        ['páronkénti likelihood', 'Páronkénti likelihood', 'Csak a kétdimenziós peremsűrűségekből épített likelihood; magas dimenzióban használható.'],
        ['szubgradiens', 'Szubgradiens', 'A derivált általánosítása nem deriválható konvex függvényre; |b| szubgradiense a nullában a [−1, 1] intervallum.'],
        ['meleg indítás', 'Meleg indítás', 'Az új λ-ra az előző λ megoldásából indítjuk az iterációt: így az egész út gyorsan számolható.'],
        ['post-LASSO', 'Post-LASSO', 'A LASSO által kiválasztott változókra büntetés nélkül újra illesztett modell.'],
        ['oracle-tulajdonság', 'Oracle-tulajdonság', 'A becslő aszimptotikusan úgy viselkedik, mintha előre tudnánk, mely együtthatók nullák.'],
        ['multikollinearitás', 'Multikollinearitás', 'A magyarázó változók erős lineáris összefüggése: az OLS-becslés szórása nagy lesz.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizGeom(c.querySelector('#viz-geo')); vizPath(c.querySelector('#viz-path')); vizBV(c.querySelector('#viz-bv')); vizCV(c.querySelector('#viz-cv')); vizIndex(c.querySelector('#viz-index'));
      wireJumps(c);
    },
  };
})();
