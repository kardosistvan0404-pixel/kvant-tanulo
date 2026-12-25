/* PFM · 5. fejezet: a Cox–Ross–Rubinstein-modell. A CRR árazási képlet zárt alakja (s₀ küszöb, két binomiális farokvalószínűség),
   put–call paritás, a kereskedési időpontok besűrítése, a CHT szériákra, és a határátmenet a Black–Scholes-formulához;
   a BS-képlet határesetei és osztalékos alakja. Források: Márkus L.: Eszközár folyamatok modellezése, valamint európai és amerikai
   opciók árazása (ELTE, egyetemi előadások, 2023), a CRR-modellről szóló rész (Elliott–Kopp nyomán). A példák és ábrák sajátok.
   A BNP CRR fejezete a fát és a visszafelé indukciót tárgyalja; itt a zárt képletre és a határátmenet bizonyítására koncentrálunk. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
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

  // log-faktoriális táblázat a binomiális valószínűségekhez (nagy N-nél is stabil)
  const LF = [0]; for (let i = 1; i <= 2000; i++) LF.push(LF[i - 1] + Math.log(i));
  const lbin = (n, k) => LF[n] - LF[k] - LF[n - k];
  const pmf = (n, k, p) => (p <= 0 ? (k === 0 ? 1 : 0) : p >= 1 ? (k === n ? 1 : 0) : Math.exp(lbin(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  // CRR paraméterezés: h = T/N, r_N = rT/N, 1 + b = (1 + r_N)e^{σ√h}, 1 + a = (1 + r_N)e^{−σ√h}
  function crr(S0, K, sig, r, T, N, q = 0) {
    const h = T / N, rN = r * h, u = (1 + rN) * Math.exp(sig * Math.sqrt(h)), d = (1 + rN) * Math.exp(-sig * Math.sqrt(h));
    const ps = ((1 + rN) - d) / (u - d), pp = ps * u / (1 + rN), disc = Math.pow(1 + rN, -N);
    const x = Math.log(K / (S0 * Math.pow(d, N))) / Math.log(u / d), s0 = Math.max(0, Math.floor(x) + 1);
    let A = 0, Bq = 0; for (let s = Math.min(s0, N + 1); s <= N; s++) { A += pmf(N, s, pp); Bq += pmf(N, s, ps); }
    const call = S0 * A - K * disc * Bq, put = call - S0 + K * disc;
    return { h, rN, u, d, b: u - 1, a: d - 1, ps, pp, disc, x, s0, A, Bq, call, put };
  }
  function bs(S, K, sig, r, tau, q = 0) {
    if (tau <= 1e-12) return { call: Math.max(S - K, 0), put: Math.max(K - S, 0), d1: S > K ? Infinity : -Infinity, d2: S > K ? Infinity : -Infinity };
    const d1 = (Math.log(S / K) + (r - q + sig * sig / 2) * tau) / (sig * Math.sqrt(tau)), d2 = d1 - sig * Math.sqrt(tau);
    return { d1, d2, call: S * Math.exp(-q * tau) * normCdf(d1) - K * Math.exp(-r * tau) * normCdf(d2), put: K * Math.exp(-r * tau) * normCdf(-d2) - S * Math.exp(-q * tau) * normCdf(-d1) };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    conv: { w: 900, h: 300, aria: 'Konverziós arbitrázs: a put–call paritás kikényszerítése',
      nodes: { M: party(125, 70, 'Opciós piac', 'call 10,45, put 5,57', 'mkt', 200), E: party(450, 70, 'Árjegyző', 'konverzió', 'me', 200), K: party(785, 70, 'Bank', 'r = 5% (folytonos)', 'bank', 180), R: party(450, 235, 'Részvénypiac', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'E', to: 'M', label: 'eladja a callt: +10,45', color: 'c3', lane: -1 }, { from: 'M', to: 'E', label: 'megveszi a putot: −5,57', color: 'c2', lane: -1 },
        { from: 'K', to: 'E', label: 'hitel 95,12', color: 'c1', lane: -1 }, { from: 'E', to: 'K', label: 'T-ben 100', color: 'c4', lane: -1 },
        { from: 'R', to: 'E', label: '1 részvény: −100', color: 'c4' }],
      caption: 'Konverzió: részvény vétele, put vétele és call eladása ugyanazzal a K = 100 kötési árral. T-ben a részvényt mindenképpen 100-ért adjuk el (ha S(T) &gt; 100, a call vevője hívja le; ha kisebb, mi hívjuk le a putot), ebből a 100 hitel visszafizethető. Ma: +10,45 − 5,57 − 100 + 95,12 = 0. Ha a call drágább lenne, a mai egyenleg pozitív lenne: arbitrázs. Így kényszeríti ki a piac a C − P = S − K·e^(−rT) paritást.' },
    synf: { type: 'cf', n: 1, w: 760, rowH: 118, left: 240, right: 120, ticks: ['0', 'T (ha S(T) = 115)'],
      rows: [{ name: 'Vett call (K = 100)', sub: 'prémium (−), kifizetés (+)', flows: [{ t: 0, v: -10.45, text: '−10,45' }, { t: 1, v: 15, text: '+15,00' }] },
        { name: 'Eladott put (K = 100)', sub: 'prémium (+), kifizetés (−)', flows: [{ t: 0, v: 5.57, text: '+5,57' }] },
        { name: 'Együtt: szintetikus határidős', sub: 'C − P ma, S(T) − K lejáratkor', flows: [{ t: 0, v: -4.88, text: '−4,88 = −(S₀ − K·e^(−rT))', color: 'c4' }, { t: 1, v: 15, text: '+15,00 = S(T) − K', color: 'c4' }] }],
      caption: 'Egy vett call és egy eladott put (azonos K és T) együtt pontosan olyan, mint egy K áron kötött határidős vétel: lejáratkor S(T) − K-t fizet, bármi is S(T) (ha S(T) &lt; K, a callon 0, a puton K − S(T) veszteség). Egy határidős vétel mai értéke S₀ − K·e^(−rT) = 4,88; ezért kell C − P = 4,88 legyen. A számok: S₀ = 100, σ = 20%, r = 5%, T = 1 év (Black–Scholes).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 5. fejezet</p>
  <h1>A Cox–Ross–Rubinstein-modell és a határátmenet a Black–Scholes-formulához</h1>
  <p class="hero-lead">A bináris piacon az európai vételi opció ára zárt képlettel is felírható: két binomiális farokvalószínűség súlyozott különbsége. Ha a kereskedési időpontokat egyre sűrűbbre vesszük, és a lépésenkénti hozamokat az idő négyzetgyökével skálázzuk, a binomiális eloszlás a centrális határeloszlás-tétel szerint normálissá simul, és a CRR-képletből pontosan a Black–Scholes-formula lesz. Közben levezetjük a put–call paritást is, amely modelltől függetlenül összeköti a call és a put árát.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{C = S_0\,\Psi(s_0; T, p') - \frac{K}{(1+r)^T}\,\Psi(s_0; T, p^*)} \ \xrightarrow{N \to \infty}\ \htmlClass{c-prem}{S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>CRR: binomiális farokvalószínűségek</span><span><i class="c-prem-bg"></i>Black–Scholes: normális eloszlásfüggvény</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-keplet"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="40" width="10" height="16" fill="currentColor" opacity=".45"/><rect x="30" y="26" width="10" height="30" fill="currentColor" opacity=".45"/><rect x="46" y="16" width="10" height="40" fill="currentColor" opacity=".45"/><rect x="62" y="22" width="10" height="34" fill="var(--hero-accent)"/><rect x="78" y="36" width="10" height="20" fill="var(--hero-accent)"/><rect x="94" y="48" width="10" height="8" fill="var(--hero-accent)"/></svg><b>1. CRR-képlet</b><span>s ≥ s₀ farok</span></a></li>
    <li><a href="#c-paritas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H60 L110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 10 L60 50 H110" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>2. Paritás</b><span>C − P = S − K·e^(−rT)</span></a></li>
    <li><a href="#c-hatar"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 56, 45 10, 60 10 C 75 10, 80 56, 110 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Határátmenet</b><span>CHT szériákra</span></a></li>
    <li><a href="#c-bs"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 50 54, 70 40, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 H60 L110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>4. BS-képlet</b><span>határesetek, osztalék</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-keplet">CRR-képlet</a><a href="#c-paritas">Put–call paritás</a><a href="#c-hatar">Határátmenet</a><a href="#c-bs">BS-képlet</a><a href="#c-folyamat">A gyakorlatban</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A fa felépítését és a visszafelé indukciót a BNP <a href="#/bnp/crr">CRR fejezete</a> mutatja be.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Binomiális eloszlás</b><i>binomial</i><p>T független kísérletből, amelyek mindegyike p valószínűséggel „siker”, a sikerek s száma binomiális: $P(s) = \binom{T}{s}p^s(1-p)^{T-s}$. Itt a siker a felfelé lépés; S(T) csak s-től függ, a sorrendtől nem.</p></div>
  <div><b>Farokvalószínűség</b><i>Ψ(s₀; T, p)</i><p>$\Psi(s_0; T, p) = P(s \ge s_0) = \sum_{s=s_0}^{T}\binom{T}{s}p^s(1-p)^{T-s}$: annak valószínűsége, hogy legalább $s_0$ felfelé lépés lesz. A CRR-képletben ez veszi át a normális eloszlásfüggvény szerepét.</p></div>
  <div><b>Egész rész</b><i>[x], floor</i><p>A legnagyobb egész, amely nem nagyobb x-nél: [2,7] = 2, [−0,3] = −1. Az $s_0$ küszöb a legkisebb olyan egész, amelynél a call pénzben van.</p></div>
  <div><b>Folytonos kamatozás</b><i>continuous compounding</i><p>Ha az r éves kamatot N egyenlő részletben, $r/N$-enként tőkésítjük, egy év alatt $(1 + r/N)^N$ lesz belőle, ami $N \to \infty$ esetén $e^r$-hez tart. T év alatt $e^{rT}$, a diszkonttényező $e^{-rT}$.</p></div>
  <div><b>Volatilitás</b><i>σ</i><p>A részvény loghozamának évesített szórása. Ha egy év N lépésből áll, és a lépések függetlenek, egy lépés szórása $\sigma/\sqrt{N}$: a szórás az idő négyzetgyökével nő. Ezért skálázzuk a lépéseket $\sqrt{h}$-val.</p></div>
  <div><b>Eloszlásbeli konvergencia</b><i>convergence in distribution</i><p>$Z_N \xrightarrow{d} Z$, ha az eloszlásfüggvényeik (a folytonossági pontokban) tartanak egymáshoz. A várható értékek konvergenciájához ezen felül egyenletes integrálhatóság kell; ezt a jegyzet nem bizonyítja.</p></div>
  <div><b>Centrális határeloszlás-tétel szériákra</b><i>CLT for triangular arrays</i><p>Ha minden N-re $Y_{N,1}, \dots, Y_{N,N}$ független, azonos eloszlású (de az eloszlás N-től függhet), $N\,\mathbb{E}Y_{N,k} \to m$ és $\mathbb{D}^2Y_{N,k} = \sigma^2/N + o(1/N)$, akkor $\sum_k Y_{N,k} \xrightarrow{d} \mathcal{N}(m, \sigma^2)$.</p></div>
  <div><b>Nagy ordó, kis ordó</b><i>O(·), o(·)</i><p>$O(1/N)$: legfeljebb konstansszor 1/N nagyságú; $o(1/N)$: 1/N-nél gyorsabban tűnik el (1/N-nel osztva 0-hoz tart). A Taylor-sorfejtés maradéktagjait jelöljük így.</p></div>
  <div><b>Standard normális eloszlásfüggvény</b><i>Φ</i><p>$\Phi(x) = P(X \le x)$, ha $X \sim \mathcal{N}(0, 1)$; $\varphi$ a sűrűségfüggvénye. Szimmetria: $1 - \Phi(x) = \Phi(-x)$.</p></div>
  <div><b>Put–call paritás</b><i>put–call parity</i><p>Azonos K és T mellett az európai call és put árának különbsége a határidős vétel értéke: $C - P = S_0 - K(1+r)^{-T}$ (folytonosan: $S_0 - Ke^{-rT}$). Csak arbitrázsmentességet használ, semmilyen modellt.</p></div>
  <div><b>Osztalékhozam</b><i>dividend yield, q</i><p>Ha a részvény folyamatosan, az ár q-szorosának megfelelő ütemben fizet osztalékot, a tulajdonos ennyivel többet kap, a részvény ára pedig ennyivel kevésbé nő. A képletben $S_0$ helyére $S_0e^{-qT}$ kerül.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A binomiális modellt John Cox, Stephen Ross és Mark Rubinstein közölte 1979-ben („Option pricing: a simplified approach”), azzal a céllal, hogy a Black–Scholes-elmélet lényegét elemi matematikával mutassák meg; William Sharpe tankönyve már 1978-ban használta az ötletet, és Rendleman és Bartter ugyanabban az évben hasonló modellt adott. A cikk megmutatta, hogy a lépések besűrítésével a binomiális ár a Black–Scholes-árhoz tart, és hogy a fán az amerikai opció is árazható. A put–call paritást Hans Stoll fogalmazta meg 1969-ben, még a Black–Scholes-képlet előtt. A jegyzet a határátmenet bizonyításában Robert Elliott és Ekkehard Kopp magyarul is elérhető könyvét követi.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Két valószínűség, két tag</strong><p>A call ára $S_0$ szorozva annak valószínűségével, hogy lehívják, egy „részvénymérték” szerint, mínusz a diszkontált K szorozva ugyanezzel a valószínűséggel a martingálmérték szerint. A BS-képlet ugyanilyen szerkezetű.</p></div>
  <div class="tile t2"><strong>Négyzetgyökös skálázás</strong><p>Ha a lépésköz h, a lépésenkénti hozam $\pm\sigma\sqrt{h}$. Így N lépés után a szórásnégyzet $N\sigma^2h = \sigma^2T$ véges marad, és a CHT normális eloszlást ad.</p></div>
  <div class="tile t3"><strong>A drift nem számít</strong><p>Sem a CRR-, sem a BS-ár nem függ a részvény várható hozamától, csak a volatilitástól és a kamattól. A martingálmérték szerinti eltolás $-\sigma^2T/2$, nem a valóságos μ.</p></div>
</div>

<details class="derive"><summary>Levezetés: a CRR-képlet a binomiális összegből</summary>
<p><b>1. Az ár mint várható érték.</b> A bináris piacon $S(T) = S(0)(1+b)^s(1+a)^{T-s}$, ahol s a felfelé lépések száma, P* szerint binomiális $(T, p^*)$ eloszlású. Az európai követelés fair ára</p>
$$C_{f_T} = \frac{1}{(1+r)^T}\sum_{s=0}^{T}f\big(S(0)(1+b)^s(1+a)^{T-s}\big)\binom{T}{s}(p^*)^s(1-p^*)^{T-s}, \qquad p^* = \frac{r-a}{b-a}$$
<p><b>2. A küszöb.</b> A vanilla callnál $f_T(s) = \max\big(0,\ S(0)(1+a)^T\big(\tfrac{1+b}{1+a}\big)^s - K\big)$. Ez pontosan akkor pozitív, ha</p>
$$s \gt \frac{\log\frac{K}{S(0)(1+a)^T}}{\log\frac{1+b}{1+a}}, \qquad s_0 = \Big[\frac{\log\frac{K}{S(0)(1+a)^T}}{\log\frac{1+b}{1+a}}\Big] + 1$$
<p><b>3. Szétbontás.</b> Az $s \ge s_0$ tagokban a maximum elhagyható, és az összeg két részre esik:</p>
$$C = S(0)\sum_{s=s_0}^{T}\binom{T}{s}\Big(\frac{(1+b)p^*}{1+r}\Big)^s\Big(\frac{(1+a)(1-p^*)}{1+r}\Big)^{T-s} - \frac{K}{(1+r)^T}\sum_{s=s_0}^{T}\binom{T}{s}(p^*)^s(1-p^*)^{T-s}$$
<p><b>4. Egy második valószínűség.</b> Legyen $p' = p^*(1+b)/(1+r)$. Mivel $p^*(1+b) + (1-p^*)(1+a) = 1 + r$ (ez éppen a martingálfeltétel), $1 - p' = (1-p^*)(1+a)/(1+r)$, tehát p' is valószínűség, és az első összeg egy binomiális farokvalószínűség:</p>
$$C = S_0\,\Psi(s_0; T, p') - K(1+r)^{-T}\,\Psi(s_0; T, p^*)$$
<p>Ez a Cox–Ross–Rubinstein-féle árazási formula. A p' annak a mértéknek a felfelé lépési valószínűsége, amelyben nem a kötvény, hanem a részvény a pénzegység (numéraire); ez a mértékcsere első példája, a Girszanov-tétel diszkrét előfutára.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A bináris piac feltevései: független, két értékű hozamok, −1 &lt; a &lt; r &lt; b, önfinanszírozás, nincs költség.</b> Ezekből jön a martingálmérték egyértelműsége és a replikálhatóság; a CRR-képlet csak a P* szerinti várható érték kiszámítása.</p>
<p><b>2. A követelés európai és csak S(T)-től függ.</b> Ekkor elég a felfelé lépések számát követni (a fa összevonható), és az ár egy binomiális összeg. Útfüggő vagy amerikai követelésnél ez nem így van (lásd a 3. fejezetet).</p>
<p><b>3. A besűrítésnél a kamat egyenletesen oszlik el: $r_N = rT/N$.</b> Így $(1 + r_N)^N \to e^{rT}$: a határban folytonos kamatozást kapunk.</p>
<p><b>4. A hozamokat a lépésköz négyzetgyökével skálázzuk: $1 + b_N = (1+r_N)e^{\sigma\sqrt{h}}$, $1 + a_N = (1+r_N)e^{-\sigma\sqrt{h}}$.</b> Ettől marad véges és pozitív az összegzett szórásnégyzet. Lineáris (h-val arányos) skálázásnál a szórás eltűnne, és a részvény kötvénnyé válna; ennél durvább skálázásnál felrobbanna. A szimmetrikus alak egy kis megszorítás: más választás csak egy lineáris sodrást adna, ami az árat nem változtatja meg.</p>
<p><b>5. A határátmenetnél a várható érték és a határeloszlás felcserélhető (egyenletes integrálhatóság).</b> A CHT csak az eloszlások konvergenciáját adja; a jegyzet ezt a technikai lépést nem bizonyítja, de a put kifizetése korlátos, ezért ott azonnal teljesül, a callra pedig a put–call paritásból következik.</p>
<p><b>6. A volatilitás és a kamat állandó.</b> A Black–Scholes-képlet ezen alapul. A valóságban a piac minden kötési árhoz más (implikált) volatilitást használ: ez a volatilitásmosoly.</p>
</div>
</section>

<section class="sec" id="c-keplet">
<h2><span class="num">1</span>A CRR árazási képlet szerkezete</h2>
<p>A képlet két tagja két különböző valószínűség szerint számolja ugyanazt az eseményt, $\{s \ge s_0\}$-t, vagyis hogy lejáratkor a call pénzben lesz. A második tag a kötési ár kifizetésének diszkontált várható értéke: P* szerint $\Psi(s_0; T, p^*)$ valószínűséggel fizetünk K-t. Az első tag a megkapott részvény várható értéke, de ezt kényelmesebb a p' mérték szerint felírni, mert a részvény értéke maga is függ attól, hány felfelé lépés volt. A Black–Scholes-képletben $\Phi(d_-)$ és $\Phi(d_+)$ pontosan ezeknek a valószínűségeknek a határértéke.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A küszöb</span>$$s_0 = \Big[\frac{\log\big(K/(S_0(1+a)^T)\big)}{\log\big((1+b)/(1+a)\big)}\Big] + 1$$<p>A legkisebb felfelé lépésszám, amelynél $S(T) \gt K$.</p></div>
  <div class="fcard"><span class="flabel">A két mérték</span>$$p^* = \frac{r-a}{b-a}, \qquad p' = \frac{p^*(1+b)}{1+r}$$<p>$p' \gt p^*$: a „részvénymérték” nagyobb súlyt ad a felfelé lépésnek, mert a felfelé ágon több részvényérték van.</p></div>
  <div class="fcard"><span class="flabel">Put ugyanígy</span>$$P = K(1+r)^{-T}\big(1 - \Psi(s_0; T, p^*)\big) - S_0\big(1 - \Psi(s_0; T, p')\big)$$<p>A put akkor fizet, ha $s \lt s_0$; ez a put–call paritásból is kijön.</p></div>
</div>
<div class="viz" id="viz-formula"></div>
</section>

<section class="sec" id="c-paritas">
<h2><span class="num">2</span>Put–call paritás</h2>
<p>A vanilla put és call ára között egyszerű, modellfüggetlen kapcsolat van. Mivel $(K - S)^+ = (S - K)^+ - S + K$ minden S-re, és a diszkontált részvényár P*-martingál ($\mathbb{E}^*\tilde{S}(T) = S_0$):</p>
<div class="fcard wide">$$C^{\text{put}} = \frac{\mathbb{E}^*\big[(S(T) - K)^+ - S(T) + K\big]}{(1+r)^T} = C^{\text{call}} - S_0 + \frac{K}{(1+r)^T} = C^{\text{call}} - (S_0 - \tilde{K})$$<p>Itt $\tilde{K} = K(1+r)^{-T}$ a kötési ár diszkontáltja. Folytonos kamatozással $C - P = S_0 - Ke^{-rT}$. A jobb oldal egy K áron kötött határidős vétel mai értéke: egy vett call és egy eladott put együtt szintetikus határidős ügylet.</p></div>
<p>A paritást a piacon az arbitrazsőrök kényszerítik ki. Ha a call a paritáshoz képest drága, „konverziót” kötnek: megveszik a részvényt és a putot, eladják a callt, és hitelből finanszírozzák; ha olcsó, a fordítottját („reverzál”).</p>
<div class="deal" data-deal="conv"></div>
<div class="deal" data-deal="synf"></div>
</section>

<section class="sec" id="c-hatar">
<h2><span class="num">3</span>A kereskedés besűrítése: a CRR-ár határértéke</h2>
<p>A [0, T] időszakot N egyenlő részre osztjuk, a lépésköz $h = T/N$, a kereskedési időpontok h, 2h, …, Nh. A kamatot egyenletesen osztjuk el, $r_N = rT/N$, így $(1 + r_N)^N \to e^{rT}$. A hozamokat a lépésköz négyzetgyökével skálázzuk:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Skálázás</span>$$\log\frac{1+b_N}{1+r_N} = \sigma\sqrt{h}, \qquad \log\frac{1+a_N}{1+r_N} = -\sigma\sqrt{h}$$<p>Taylor-sorfejtéssel $1 + b_N = 1 + \sigma\sqrt{T/N} + O(1/N)$: az időskála 1/N-szeresére, az „értékskála” $1/\sqrt{N}$-szeresére változik, mint a véletlen bolyongásból a Brown-mozgásnál.</p></div>
  <div class="fcard"><span class="flabel">Diszkontált lépések</span>$$\frac{\tilde{S}(t_{N,k})}{\tilde{S}(t_{N,k-1})} = \frac{1 + \rho_N(t_{N,k})}{1 + r_N} = e^{Y_{N,k}}, \quad Y_{N,k} = \pm\sigma\sqrt{h}$$<p>A diszkontált ár egy „összenyomott bolyongás” exponenciálisa: $\tilde{S}_N(T) = S_0e^{Z_N}$, $Z_N = \sum_k Y_{N,k}$.</p></div>
  <div class="fcard"><span class="flabel">A martingálmérték</span>$$p^*_N = \frac{1}{1 + e^{\sigma\sqrt{h}}} \to \frac{1}{2}$$<p>Ebben a paraméterezésben p* nem függ a kamattól, és alig kisebb 1/2-nél: ez a kis eltérés adja a $-\sigma^2T/2$ eltolást.</p></div>
</div>
<details class="derive"><summary>Levezetés: $Z_N$ várható értéke és szórásnégyzete, a CHT feltételei</summary>
<p><b>1. Szórásnégyzet.</b> $Y_{N,k}^2 \equiv \sigma^2h$, így $\mathbb{E}^*Y_{N,k}^2 = \sigma^2T/N$, és $\mathbb{D}^2Y_{N,k} = \sigma^2T/N - (\mathbb{E}^*Y_{N,k})^2 = \sigma^2T/N + o(1/N)$, mert a várható érték $O(1/N)$.</p>
<p><b>2. Várható érték.</b> Legyen $c = e^{\sigma\sqrt{h}}$. Ekkor $1 + b_N = (1+r_N)c$, $1 + a_N = (1+r_N)/c$, és</p>
$$p^*_N = \frac{r_N - a_N}{b_N - a_N} = \frac{1 - 1/c}{c - 1/c} = \frac{1}{1+c}, \qquad \mathbb{E}^*Y_{N,k} = (2p^*_N - 1)\sigma\sqrt{h} = \frac{1 - c}{1 + c}\,\sigma\sqrt{h}$$
<p>Taylor-sorfejtéssel $c = 1 + \sigma\sqrt{h} + O(h)$, tehát $\frac{1-c}{1+c} = \frac{-\sigma\sqrt{h} + O(h)}{2 + O(\sqrt{h})}$, és</p>
$$N\cdot\mathbb{E}^*Y_{N,k} = N\cdot\frac{-\sigma^2T/N + O(N^{-3/2})}{2 + O(N^{-1/2})} \longrightarrow -\frac{\sigma^2}{2}T$$
<p><b>3. A CHT.</b> Mindkét feltétel teljesül, tehát $Z_N \xrightarrow{d} \mathcal{N}\big(-\tfrac{\sigma^2}{2}T,\ \sigma^2T\big)$. Figyeljük meg: a határeloszlás várható értéke negatív. Ez kell ahhoz, hogy $\mathbb{E}e^{Z} = e^{-\sigma^2T/2 + \sigma^2T/2} = 1$ legyen, vagyis a diszkontált ár martingál maradjon.</p>
</details>
<p>A call ára ezzel $C_N = \mathbb{E}^*\big(S_0e^{Z_N} - K(1+r_N)^{-N}\big)^+$, és (egyenletes integrálhatóság mellett) határértéke a normális határeloszlás szerinti várható érték:</p>
<div class="fcard wide">$$C = \int_{-\infty}^{\infty}\big(S_0e^{x} - e^{-rT}K\big)^+\varphi_{-\frac{\sigma^2T}{2},\,\sigma^2T}(x)\,dx = \int_{-\infty}^{\infty}\Big(S_0e^{-\frac{\sigma^2}{2}T + \sigma\sqrt{T}x} - e^{-rT}K\Big)^+\frac{1}{\sqrt{2\pi}}e^{-\frac{x^2}{2}}dx$$<p>A második alakban $Z = \sigma\sqrt{T}X - \sigma^2T/2$ helyettesítéssel standard normális X szerint integrálunk.</p></div>
<details class="derive"><summary>Levezetés: az integrál kiszámítása, és ebből a Black–Scholes-formula</summary>
<p><b>1. Hol pozitív az integrandus?</b> Ha $\sigma\sqrt{T}x - \frac{\sigma^2}{2}T \gt \log\frac{K}{S_0} - rT$, vagyis ha</p>
$$x \gt \gamma = \frac{\log\frac{K}{S_0} + \big(\frac{\sigma^2}{2} - r\big)T}{\sigma\sqrt{T}}$$
<p><b>2. A két tag.</b> A második tag $Ke^{-rT}(1 - \Phi(\gamma))$. Az elsőben a kitevő teljes négyzetté alakítható: $-\frac{x^2}{2} + \sigma\sqrt{T}x - \frac{\sigma^2T}{2} = -\frac{1}{2}(x - \sigma\sqrt{T})^2$, így az integrandus egy $\sigma\sqrt{T}$ várható értékű normális sűrűség:</p>
$$C = S_0\int_\gamma^\infty\frac{1}{\sqrt{2\pi}}e^{-\frac{1}{2}(x - \sigma\sqrt{T})^2}dx - Ke^{-rT}\big(1 - \Phi(\gamma)\big) = S_0\big(1 - \Phi(\gamma - \sigma\sqrt{T})\big) - Ke^{-rT}\big(1 - \Phi(\gamma)\big)$$
<p><b>3. A d± jelölés.</b> $\gamma = -d_-$ és $\gamma - \sigma\sqrt{T} = -d_+$, ahol</p>
$$d_\pm = \frac{\log\frac{S_0}{K} + \big(r \pm \frac{\sigma^2}{2}\big)T}{\sigma\sqrt{T}}, \qquad 1 - \Phi(-d) = \Phi(d) \ \Longrightarrow\ C = S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-)$$
<p>Ez a Black–Scholes-formula, és ez a replikáló portfólió értéke a 0. időpontban. A részvény várható hozamától nem függ, csak a volatilitástól és a kamattól.</p>
</details>
<div class="viz" id="viz-conv"></div>
</section>

<section class="sec" id="c-bs">
<h2><span class="num">4</span>A Black–Scholes-képlet: tetszőleges időpontban, határesetek, osztalék</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">t-beli érték</span>$$V_\pi(t) = S_t\Phi(d_{t+}) - e^{-r(T-t)}K\Phi(d_{t-}), \quad d_{t\pm} = \frac{\log\frac{S(t)}{K} + \big(r \pm \frac{\sigma^2}{2}\big)(T-t)}{\sigma\sqrt{T-t}}$$<p>Az opciót úgy kezeljük, mint egy t-ben kötött, T-ben teljesülő szerződést. Ehhez nem kell ismerni a folytonos idejű $dS = \mu S\,dt + \sigma S\,dw$ dinamikát (ezt később vezetjük be).</p></div>
  <div class="fcard"><span class="flabel">Put a paritásból</span>$$C^{\text{put}} = Ke^{-rT}\Phi(-d_-) - S_0\Phi(-d_+)$$<p>$C^{\text{call}} - S_0 + Ke^{-rT}$-ből, $1 - \Phi(d) = \Phi(-d)$ felhasználásával.</p></div>
  <div class="fcard"><span class="flabel">Osztalékhozammal</span>$$C = S_0e^{-qT}\Phi(d_+) - Ke^{-rT}\Phi(d_-), \quad d_\pm = \frac{\log\frac{S_0}{K} + \big(r - q \pm \frac{\sigma^2}{2}\big)T}{\sigma\sqrt{T}}$$<p>q lehet tranzakciós költség is. A put: $Ke^{-rT}\Phi(-d_-) - S_0e^{-qT}\Phi(-d_+)$.</p></div>
</div>
<p><b>Határesetek.</b> Ha $S_t$ nagyon nagy, $\Phi(d_{t\pm}) \to 1$, és $C_t \to S_t - Ke^{-r(T-t)}$: egy határidős vétel ára, mert a lehívás szinte biztos. Ugyanez történik, ha $\sigma \to 0$ (és $S_t \gt Ke^{-r(T-t)}$): a részvény kötvényként viselkedik. Ha $t \to T$ és $S_t \gt K$, akkor $d_{t\pm} \to \infty$ és $C_t \to S_t - K$; ha $S_t \lt K$, $C_t \to 0$. Röviden: a lejárathoz közel az opció ára gyakorlatilag a kifizetése.</p>
<div class="viz" id="viz-bs"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>Hogyan használják a képletet a gyakorlatban?</h2>
<ol class="steps">
  <li><span class="who">Árjegyző</span><b>Bemenetek.</b> Összegyűjti a spot árat ($S_0$), a lejáratig hátralévő időt (T, években), a kockázatmentes kamatot (r, folytonos), a várható osztalékhozamot (q) és a kötési árat (K).</li>
  <li><span class="who">Árjegyző</span><b>Volatilitás.</b> Mivel σ az egyetlen nem megfigyelhető bemenet, a piac az opciókat gyakran nem pénzben, hanem implikált volatilitásban jegyzi: azt a σ-t adja meg, amelyet a BS-képletbe írva a kívánt árat kapjuk.</li>
  <li><span class="who">Árjegyző</span><b>Ár és fedezés.</b> A képletből számolja az árat, és a $\Phi(d_+)$ deltával (osztaléknál $e^{-qT}\Phi(d_+)$) fedezi magát részvénnyel; amerikai vagy egzotikus termékhez binomiális fát (CRR) vagy numerikus módszert használ.</li>
  <li><span class="who">Árjegyző és arbitrazsőrök</span><b>Paritás-ellenőrzés.</b> A call és a put árát a put–call paritás összeköti; eltérésnél konverzió vagy reverzál köthető, ezért a két jegyzés egymással konzisztens.</li>
  <li><span class="who">Elszámolóház, lejáratkor</span><b>Elszámolás.</b> Indexopcióknál jellemzően pénzbeli elszámolás a belső értékkel, részvényopcióknál részvényszállítás.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A CRR-képletben mindkét tag a p* valószínűséget használja.</b><p class="ok">✓ Az első tag p' = p*(1 + b)/(1 + r) szerinti farokvalószínűség; csak a második használja p*-ot.</p></div>
  <div class="bad"><b>✗ $\Phi(d_+)$ annak valószínűsége, hogy a call pénzben lesz.</b><p class="ok">✓ A kockázatsemleges mérték szerint ez $\Phi(d_-)$; $\Phi(d_+)$ a „részvénymérték” szerinti valószínűség (és a delta).</p></div>
  <div class="bad"><b>✗ A határátmenetben a lépésenkénti hozam h-val arányos.</b><p class="ok">✓ $\sqrt{h}$-val arányos; csak így marad véges és pozitív a szórásnégyzet ($N\sigma^2h = \sigma^2T$).</p></div>
  <div class="bad"><b>✗ A határeloszlás várható értéke 0.</b><p class="ok">✓ $-\sigma^2T/2$, hogy $\mathbb{E}^*e^{Z} = 1$ legyen (a diszkontált ár martingál).</p></div>
  <div class="bad"><b>✗ A put–call paritás a Black–Scholes-modell következménye.</b><p class="ok">✓ Modellfüggetlen: csak arbitrázsmentesség kell (és európai opciók, azonos K és T). Amerikai opciókra csak egyenlőtlenség igaz.</p></div>
  <div class="bad"><b>✗ A binomiális ár monoton tart a BS-árhoz.</b><p class="ok">✓ Oszcillálva: páros és páratlan N-nél a kötési ár máshol esik a végső árak rácsához képest. Ezért szokás két szomszédos N átlagát venni.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Vezesd le a CRR-képletet a binomiális összegből! Mi a p' valószínűség, és miért valószínűség?</summary>
<div class="ans">$C = (1+r)^{-T}\sum_{s \ge s_0}\binom{T}{s}(p^*)^s(1-p^*)^{T-s}(S_0(1+b)^s(1+a)^{T-s} - K)$. Az első részt átírva $S_0\sum\binom{T}{s}p'^s(1-p')^{T-s}$, ahol $p' = p^*(1+b)/(1+r)$, és $1 - p' = (1-p^*)(1+a)/(1+r)$ a martingálfeltétel miatt; mindkettő pozitív, összegük 1.</div></details>
<details><summary>S₀ = 100, K = 100, a = −10%, b = 20%, r = 5%, T = 3. Mennyi $s_0$ és a call ára?</summary>
<div class="ans">$x = \log(100/72{,}9)/\log(1{,}2/0{,}9) = 0{,}3161/0{,}2877 = 1{,}099$, így $s_0 = 2$. $p^* = 0{,}5$, $p' = 0{,}5\cdot 1{,}2/1{,}05 = 0{,}5714$. $\Psi(2; 3, p') = 3\cdot 0{,}5714^2\cdot 0{,}4286 + 0{,}5714^3 = 0{,}6064$, $\Psi(2; 3, 0{,}5) = 0{,}5$. $C = 60{,}64 - 100\cdot 0{,}5/1{,}1576 = 17{,}45$ (egyezik a 2. fejezet fájával).</div></details>
<details><summary>Vezesd le a put–call paritást! Miért modellfüggetlen?</summary>
<div class="ans">$(K - S)^+ = (S - K)^+ - S + K$; diszkontált várható értéket véve, és $\mathbb{E}^*\tilde{S}(T) = S_0$-t használva $P = C - S_0 + K(1+r)^{-T}$. Arbitrázsérvvel is: call vétele + put eladása = határidős vétel, amelynek értéke $S_0 - Ke^{-rT}$; ehhez csak arbitrázsmentesség kell.</div></details>
<details><summary>Hogyan skálázzuk a hozamokat a besűrítésnél, és miért éppen $\sqrt{h}$-val?</summary>
<div class="ans">$1 + b_N = (1 + r_N)e^{\sigma\sqrt{h}}$, $1 + a_N = (1 + r_N)e^{-\sigma\sqrt{h}}$. Így N lépés szórásnégyzete $N\sigma^2h = \sigma^2T$ véges és pozitív; h-val arányos lépésnél a szórásnégyzet 0-hoz, $h^{1/4}$-nél végtelenhez tartana.</div></details>
<details><summary>Mi $Z_N$ határeloszlása, és miért negatív a várható értéke?</summary>
<div class="ans">$\mathcal{N}(-\sigma^2T/2, \sigma^2T)$. A diszkontált ár $S_0e^{Z_N}$ martingál, tehát $\mathbb{E}^*e^{Z} = 1$ kell; normálisnál $\mathbb{E}e^Z = e^{m + s^2/2}$, ami csak $m = -\sigma^2T/2$ esetén 1.</div></details>
<details><summary>Mit kapunk a BS call árára, ha $S_t \to \infty$, ha $\sigma \to 0$, illetve ha $t \to T$?</summary>
<div class="ans">$S_t \to \infty$: $C_t \approx S_t - Ke^{-r(T-t)}$ (határidős vétel). $\sigma \to 0$: $C_t \to (S_t - Ke^{-r(T-t)})^+$. $t \to T$: $C_t \to (S_T - K)^+$, a kifizetés.</div></details>
<details><summary>Írd fel a BS put árát osztalékhozammal!</summary>
<div class="ans">$P = Ke^{-rT}\Phi(-d_-) - S_0e^{-qT}\Phi(-d_+)$, $d_\pm = \big(\log(S_0/K) + (r - q \pm \sigma^2/2)T\big)/(\sigma\sqrt{T})$.</div></details>
</div>
</section>
`;

  // ---------- 1. A CRR-képlet szerkezete ----------
  function vizFormula(root) {
    const f = frame(root, 'A CRR-képlet két farokvalószínűsége: P* és a „részvénymérték” P′', 'Oszlopok: a felfelé lépések s számának eloszlása N lépés után, P* (kék) és P′ (rózsaszín) szerint. A sárga vonaltól jobbra (s ≥ s₀) van pénzben a call. A call ára S₀ · P′(s ≥ s₀) − K · (1 + r_N)⁻ᴺ · P*(s ≥ s₀). Paraméterezés: h = T/N, r_N = rT/N, 1 + b = (1 + r_N) · exp(σ√h), 1 + a = (1 + r_N) · exp(−σ√h).');
    const sN = slider(f.ctr, { label: 'Lépések száma N', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 60, max: 150, step: 1, value: 100, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatilitás σ (évi)', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamat r (évi, folytonos)', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const sT = slider(f.ctr, { label: 'Futamidő T (év)', min: 0.1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const N = sN.value, K = sK.value, sig = sS.value, r = sR.value, T = sT.value, c = crr(100, K, sig, r, T, N), B = bs(100, K, sig, r, T);
      const w = Math.min(0.35, 0.8 / 2), ser = [];
      let ymax = 0;
      for (let s = 0; s <= N; s++) { const a1 = pmf(N, s, c.ps), a2 = pmf(N, s, c.pp); ymax = Math.max(ymax, a1, a2);
        ser.push({ type: 'segment', from: [s - w / 2, 0], to: [s - w / 2, a1], color: C1, width: Math.max(2, Math.min(14, 300 / (N + 1))) }, { type: 'segment', from: [s + w / 2, 0], to: [s + w / 2, a2], color: C2, width: Math.max(2, Math.min(14, 300 / (N + 1))) }); }
      ser.push({ type: 'vline', value: Math.min(c.s0, N + 0.5) - 0.5, color: C4, dash: '5 4', width: 2 });
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-0.8, N + 0.8], label: 'Felfelé lépések száma s', ticks: Math.min(N + 1, 10), format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, niceUp(ymax * 1.15, 0.05)], label: 'Valószínűség', format: n2 },
        legend: [{ label: `P* (p* = ${n4(c.ps)})`, color: C1 }, { label: `P′ (p′ = ${n4(c.pp)})`, color: C2 }, { label: `küszöb: s₀ = ${c.s0}`, color: C4 }], series: ser, tooltip: () => '' });
      f.out.innerHTML = `<span>s₀ = <b>${c.s0}</b></span><span>Ψ(s₀; N, p′) = <b>${n4(c.A)}</b></span><span>Ψ(s₀; N, p*) = <b>${n4(c.Bq)}</b></span><span>CRR call: <b>${n3(c.call)}</b></span><span>BS call: <b>${n3(B.call)}</b></span>`;
      explain(f.calc, null, [
        ['A lépésenkénti paraméterek (h = T/N):', String.raw`h = ${F(c.h, 4)},\ r_N = ${F(c.rN, 5)}, \quad 1 + b = ${F(1 + c.rN, 5)}\,e^{${F(sig, 2)}\sqrt{${F(c.h, 4)}}} = ${F(c.u, 5)}, \quad 1 + a = ${F(c.d, 5)}`],
        ['A martingálmérték és a „részvénymérték”:', String.raw`p^* = \frac{r_N - a}{b - a} = ${F(c.ps, 5)}, \qquad p' = \frac{p^*(1+b)}{1+r_N} = \frac{${F(c.ps, 5)}\cdot ${F(c.u, 5)}}{${F(1 + c.rN, 5)}} = ${F(c.pp, 5)}`],
        ['A küszöb: a legkisebb s, amelynél \\(S_0(1+a)^N\\big(\\tfrac{1+b}{1+a}\\big)^s \\gt K\\):', String.raw`s_0 = \Big[\frac{\log\big(${F(K, 0)}/(100\cdot ${F(c.d, 5)}^{${N}})\big)}{\log(${F(c.u, 5)}/${F(c.d, 5)})}\Big] + 1 = [${F(c.x, 3)}] + 1 = ${c.s0}`],
        ['A két farokvalószínűség (a sárga vonaltól jobbra eső oszlopok összege), és belőlük az ár:', String.raw`C = 100\cdot ${F(c.A, 4)} - ${F(K, 0)}\cdot ${F(c.disc, 4)}\cdot ${F(c.Bq, 4)} = ${F(c.call, 3)}`],
        ['Összevetés a Black–Scholes-árral (a határértékkel). Növeld N-et: a két eloszlás normálissá simul, és a CRR-ár a BS-ár körül oszcillálva közelít; \\(\\Psi(s_0; N, p^*) \\to \\Phi(d_-)\\), \\(\\Psi(s_0; N, p\') \\to \\Phi(d_+)\\).', String.raw`d_+ = ${F(B.d1, 4)},\ \Phi(d_+) = ${F(normCdf(B.d1), 4)}; \quad d_- = ${F(B.d2, 4)},\ \Phi(d_-) = ${F(normCdf(B.d2), 4)}; \quad C_{BS} = ${F(B.call, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Konvergencia: a CHT és az ár ----------
  function vizConv(root) {
    const f = frame(root, 'A határátmenet: Z_N eloszlása és a CRR-ár konvergenciája', 'Bal oldalon a Z_N (a lépésenkénti Y_N,k diszkontált loghozamok összege) diszkontált hozam eloszlása N lépés után (a pálcikák magassága valószínűség osztva a rácstávolsággal, hogy sűrűséggel összevethető legyen), és a CHT szerinti N(−σ²T/2, σ²T) határsűrűség. Jobb oldalon a CRR call-ár N = 1 … 150 mellett és a BS-ár. S₀ = 100.');
    const sN = slider(f.ctr, { label: 'Lépések száma N', min: 1, max: 150, step: 1, value: 12, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 70, max: 140, step: 1, value: 100, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamat r', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const N = sN.value, K = sK.value, sig = sS.value, r = sR.value, T = 1, c = crr(100, K, sig, r, T, N), B = bs(100, K, sig, r, T), step = sig * Math.sqrt(T / N);
      const m = -sig * sig * T / 2, sd = sig * Math.sqrt(T), lo = m - 4 * sd, hi = m + 4 * sd, dens = [];
      for (let x = lo; x <= hi + 1e-9; x += (hi - lo) / 160) dens.push([x, normPdf((x - m) / sd) / sd]);
      const stems = [], atoms = []; let EZ = 0, EZ2 = 0;
      for (let s = 0; s <= N; s++) { const x = step * (2 * s - N), p = pmf(N, s, c.ps); EZ += p * x; EZ2 += p * x * x; if (x < lo || x > hi) continue; const y = p / (2 * step); stems.push({ type: 'segment', from: [x, 0], to: [x, y], color: C1, width: 2 }); atoms.push([x, y]); }
      const ymax = Math.max(...dens.map(d => d[1]), ...atoms.map(a => a[1]));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Z_N', format: n1, ticks: 5 }, y: { domain: [0, niceUp(ymax * 1.1, 0.5)], label: 'Sűrűség', format: n2 },
        legend: [{ label: 'Z_N (binomiális)', color: C1 }, { label: 'N(−σ²T/2, σ²T)', color: C2 }], series: stems.concat([{ type: 'points', data: atoms, color: C1, r: 3, ring: false }, { type: 'line', data: dens, color: C2, width: 2.2, hover: false }]), tooltip: p => `x = ${n3(p[0])}: ${n3(p[1])}` });
      const pts = []; for (let n = 1; n <= 150; n++) pts.push([n, crr(100, K, sig, r, T, n).call]);
      const ys = pts.map(p => p[1]).concat(B.call), yLo = Math.min(...ys), yHi = Math.max(...ys), pad = Math.max(0.2, (yHi - yLo) * 0.15);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 152], label: 'N', format: n0, ticks: 5 }, y: { domain: [Math.max(0, yLo - pad), yHi + pad], label: 'Call ára', format: n1 },
        legend: [{ label: 'CRR', color: C1 }, { label: 'Black–Scholes', color: C2 }, { label: 'a választott N', color: C4, point: true }],
        series: [{ type: 'hline', value: B.call, color: C2, dash: '', width: 2 }, { type: 'line', data: pts, color: C1, width: 1.4 }, { type: 'points', data: [[N, c.call]], color: C4, r: 6 }], tooltip: p => `N = ${n0(p[0])}: ${n4(p[1])}` });
      f.out.innerHTML = `<span>N·𝔼*Y = <b>${n4(EZ)}</b> (határ: ${n4(m)})</span><span>𝔻²Z_N = <b>${n4(EZ2 - EZ * EZ)}</b> (határ: ${n4(sd * sd)})</span><span>CRR: <b>${n4(c.call)}</b>, BS: <b>${n4(B.call)}</b>, eltérés: <b>${n4(c.call - B.call)}</b></span>`;
      const cc = Math.exp(step);
      explain(f.calc, null, [
        ['Egy lépés diszkontált loghozama \\(\\pm\\sigma\\sqrt{h}\\); a martingálmérték ebben a paraméterezésben \\(1/(1+c)\\), \\(c = e^{\\sigma\\sqrt{h}}\\):', String.raw`\sigma\sqrt{h} = ${F(sig, 2)}\sqrt{1/${N}} = ${F(step, 5)}, \qquad p^*_N = \frac{1}{1 + ${F(cc, 5)}} = ${F(1 / (1 + cc), 5)}`],
        ['Egy lépés várható értéke, és N-szerese, amely \\(-\\sigma^2T/2\\)-höz tart:', String.raw`\mathbb{E}^*Y_{N,k} = \frac{1 - c}{1 + c}\,\sigma\sqrt{h} = ${F((1 - cc) / (1 + cc) * step, 6)}, \qquad N\,\mathbb{E}^*Y_{N,k} = ${F(EZ, 5)} \ \to\ -\frac{${F(sig, 2)}^2}{2} = ${F(m, 5)}`],
        ['A szórásnégyzet: \\(Y^2 \\equiv \\sigma^2h\\), ebből a várható érték négyzetét levonva:', String.raw`\mathbb{D}^2Z_N = N\big(\sigma^2h - (\mathbb{E}^*Y)^2\big) = ${F(EZ2 - EZ * EZ, 5)} \ \to\ \sigma^2T = ${F(sd * sd, 5)}`],
        ['A CHT szerint \\(Z_N\\) a normális határeloszláshoz tart (bal ábra), és a call ára a határeloszlás szerinti várható értékhez, a BS-árhoz (jobb ábra):', String.raw`C_N = ${F(c.call, 4)} \ \to\ C_{BS} = ${F(B.call, 4)}, \qquad C_N - C_{BS} = ${F(c.call - B.call, 4)}`],
        ['Figyeld meg a jobb ábrán a fűrészfogas oszcillációt: ahogy N nő, a végső árak rácsa „átlép” a kötési áron, és a hiba előjele váltakozik. A hiba nagyságrendje 1/N; ezért gyakorlatban két szomszédos N átlagát, vagy simított fát használnak.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. BS call és put, paritás, határesetek ----------
  function vizBS(root) {
    const f = frame(root, 'A Black–Scholes-ár a részvényár függvényében: határesetek és put–call paritás', 'Bal oldalon a call, jobb oldalon a put ára (K = 100) az S részvényár függvényében, a lejáratkori kifizetéssel és az arbitrázsmentes alsó korláttal. Csökkentsd a hátralévő időt vagy a volatilitást: az ár rásimul a korlátra, illetve a kifizetésre.');
    const sS = slider(f.ctr, { label: 'A vizsgált részvényár S', min: 50, max: 170, step: 1, value: 110, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Volatilitás σ', min: 0.01, max: 0.8, step: 0.01, value: 0.25, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Hátralévő idő T − t (év)', min: 0, max: 3, step: 0.05, value: 1, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'Kamat r', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const sQ = slider(f.ctr, { label: 'Osztalékhozam q', min: 0, max: 0.08, step: 0.005, value: 0, format: p1 }, upd);
    const [L, R] = twin(f);
    const K = 100;
    function upd() {
      const S = sS.value, sig = sV.value, tau = sT.value, r = sR.value, q = sQ.value, xs = [];
      for (let x = 40; x <= 180; x += 1) xs.push(x);
      const cl = xs.map(x => [x, bs(x, K, sig, r, tau, q).call]), pu = xs.map(x => [x, bs(x, K, sig, r, tau, q).put]);
      const lbC = xs.map(x => [x, Math.max(x * Math.exp(-q * tau) - K * Math.exp(-r * tau), 0)]), lbP = xs.map(x => [x, Math.max(K * Math.exp(-r * tau) - x * Math.exp(-q * tau), 0)]);
      const payC = xs.map(x => [x, Math.max(x - K, 0)]), payP = xs.map(x => [x, Math.max(K - x, 0)]), B = bs(S, K, sig, r, tau, q);
      const yC = Math.max(...cl.map(p => p[1]), 80), yP = Math.max(...pu.map(p => p[1]), 60);
      draw(L, { width: 380, height: 300, autoFit: false, x: { domain: [40, 180], label: 'S', format: n0, ticks: 5 }, y: { domain: [0, niceUp(yC, 20)], label: 'Call ára', format: n0 },
        legend: [{ label: 'BS call', color: C1 }, { label: 'kifizetés', color: MUTED }, { label: 'alsó korlát', color: C4 }],
        series: [{ type: 'line', data: payC, color: MUTED, width: 1.4, dash: '3 4', hover: false }, { type: 'line', data: lbC, color: C4, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: cl, color: C1, width: 2.6 }, { type: 'points', data: [[S, B.call]], color: C1, r: 6 }], tooltip: p => `S = ${n0(p[0])}: ${n3(p[1])}` });
      draw(R, { width: 380, height: 300, autoFit: false, x: { domain: [40, 180], label: 'S', format: n0, ticks: 5 }, y: { domain: [0, niceUp(yP, 20)], label: 'Put ára', format: n0 },
        legend: [{ label: 'BS put', color: C2 }, { label: 'kifizetés', color: MUTED }, { label: 'alsó korlát', color: C4 }],
        series: [{ type: 'line', data: payP, color: MUTED, width: 1.4, dash: '3 4', hover: false }, { type: 'line', data: lbP, color: C4, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: pu, color: C2, width: 2.6 }, { type: 'points', data: [[S, B.put]], color: C2, r: 6 }], tooltip: p => `S = ${n0(p[0])}: ${n3(p[1])}` });
      const fwd = S * Math.exp(-q * tau) - K * Math.exp(-r * tau);
      f.out.innerHTML = `<span>Call: <b>${n3(B.call)}</b></span><span>Put: <b>${n3(B.put)}</b></span><span>C − P = <b>${n3(B.call - B.put)}</b></span><span>S·e^(−qτ) − K·e^(−rτ) = <b>${n3(fwd)}</b></span>`;
      const steps = tau > 0 ? [
        ['A d± értékek (τ = T − t):', String.raw`d_\pm = \frac{\log\frac{${F(S, 0)}}{100} + \big(${F(r, 3)} - ${F(q, 3)} \pm \frac{${F(sig, 2)}^2}{2}\big)\cdot ${F(tau, 2)}}{${F(sig, 2)}\sqrt{${F(tau, 2)}}}: \quad d_+ = ${F(B.d1, 4)},\ d_- = ${F(B.d2, 4)}`],
        ['A normális eloszlásfüggvény értékei, és a call ára:', String.raw`\Phi(d_+) = ${F(normCdf(B.d1), 4)},\ \Phi(d_-) = ${F(normCdf(B.d2), 4)}, \quad C = ${F(S, 0)}e^{-${F(q, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(B.d1), 4)} - 100e^{-${F(r, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(B.d2), 4)} = ${F(B.call, 3)}`],
        ['A put ugyanígy, \\(\\Phi(-d)\\)-kkel:', String.raw`P = 100e^{-${F(r, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(-B.d2), 4)} - ${F(S, 0)}e^{-${F(q, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(-B.d1), 4)} = ${F(B.put, 3)}`],
        ['Put–call paritás ellenőrzése: a különbség a határidős vétel értéke.', String.raw`C - P = ${F(B.call, 3)} - ${F(B.put, 3)} = ${F(B.call - B.put, 3)} = Se^{-q\tau} - Ke^{-r\tau} = ${F(fwd, 3)}`],
        ['Határesetek: nagy S-nél a call a sárga korláthoz (határidős érték) simul, kis σ-nál az egész görbe rásimul a korlátra, τ → 0-nál a kifizetésre. Osztalékkal (q > 0) a call olcsóbb, a put drágább, mert a részvénytulajdonos kapja az osztalékot, az opciós nem.', null],
      ] : [['Lejáratkor (τ = 0) az ár a kifizetés: a call \\((S - K)^+\\), a put \\((K - S)^+\\), és a paritás \\(C - P = S - K\\).', String.raw`C = ${F(B.call, 2)}, \quad P = ${F(B.put, 2)}, \quad C - P = ${F(B.call - B.put, 2)} = S - K`]];
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topics['pfm/crr'] = {
    glossary: {
      defs: {
        ps: ['p*', 'A martingálmérték szerinti felfelé lépési valószínűség: (r − a)/(b − a).'], pp: ["p′", 'A „részvénymérték” felfelé lépési valószínűsége: p*(1 + b)/(1 + r).'],
        Psi: ['Ψ(s₀; T, p)', 'Binomiális farokvalószínűség: P(s ≥ s₀), ha s ~ Bin(T, p).'], s0: ['s₀', 'A küszöb: a legkisebb felfelé lépésszám, amelynél a call pénzben van.'],
        s: ['s', 'A felfelé lépések száma (binomiális).'], S: ['S(T), S_t, S₀', 'Részvényár.'], St: ['S̃', 'Diszkontált részvényár.'], K: ['K', 'Kötési ár.'], Kt: ['K̃', 'Diszkontált kötési ár: K(1 + r)^{−T}.'],
        r: ['r', 'Kamatláb (a besűrítésnél évi, folytonos).'], rN: ['r_N', 'Egy lépés kamata: rT/N.'], a: ['a, a_N', 'A lefelé lépés hozama.'], b: ['b, b_N', 'A felfelé lépés hozama.'], h: ['h', 'Lépésköz: T/N.'],
        N: ['N', 'A lépések száma a [0, T] intervallumon.'], sig: ['σ', 'Volatilitás: a loghozam évesített szórása.'], Y: ['Y_N,k', 'A k-adik lépés diszkontált loghozama: ±σ√h.'], Z: ['Z_N', 'A diszkontált loghozamok összege: Σ_k Y_{N,k}.'],
        Phi: ['Φ', 'A standard normális eloszlásfüggvény.'], phi: ['φ', 'Normális sűrűségfüggvény.'], d: ['d±', 'd± = (log(S/K) + (r ± σ²/2)T)/(σ√T).'], gam: ['γ', 'Az integrálás alsó határa: −d₋.'],
        C: ['C', 'Az opció ára.'], q: ['q', 'Folytonos osztalékhozam.'], E: ['𝔼*', 'Várható érték a martingálmérték szerint.'], D2: ['𝔻²', 'Szórásnégyzet.'], fT: ['f_T', 'Követelés (kifizetés).'], Vt: ['V_π(t)', 'A replikáló portfólió értéke t-ben.'],
        N01: ['𝒩(m, σ²)', 'Normális eloszlás m várható értékkel, σ² szórásnégyzettel.'], c: ['c', 'c = e^{σ√h}.'],
      },
      symbols: [
        [String.raw`p\^\*_N|p\^\*`, 'ps'], [String.raw`p'`, 'pp'], [String.raw`\\Psi(?:\(s_0;\s*[TN],\s*(?:p'|p\^\*|p)\))?`, 'Psi'], [String.raw`s_0`, 's0'], [String.raw`\\tilde\{S\}(?:\((?:T|t_\{N,k(?:-1)?\})\)|_N\(T\))?`, 'St'], [String.raw`\\tilde\{K\}`, 'Kt'],
        [String.raw`(?<![A-Za-z\\{_])S_(?:0|t|T)|(?<![A-Za-z\\{_])S\((?:T|t|0)\)`, 'S'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`r_N`, 'rN'], [String.raw`a_N`, 'a'], [String.raw`b_N`, 'b'],
        [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`Y_\{N,k\}`, 'Y'], [String.raw`Z_N`, 'Z'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\varphi(?:_\{[^{}]*\})?`, 'phi'], [String.raw`d_\{t(?:\+|-|\\pm)\}|d_(?:\+|-|\\pm)`, 'd'],
        [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`C\^\{\\text\{(?:put|call)\}\}|C_\{f_T\}|C_N|C_\{BS\}`, 'C'], [String.raw`\\mathbb\{E\}\^\*`, 'E'], [String.raw`\\mathbb\{D\}\^2`, 'D2'], [String.raw`f_T`, 'fT'], [String.raw`V_\\pi\(t\)`, 'Vt'], [String.raw`\\mathcal\{N\}`, 'N01'],
      ],
      terms: [
        ['binomiális', 'Binomiális eloszlás', 'T független, p valószínűségű kísérletből a sikerek száma.'], ['farokvalószínűség', 'Farokvalószínűség', 'P(s ≥ s₀).'],
        ['put–call paritás', 'Put–call paritás', 'C − P = S₀ − K·e^(−rT); modellfüggetlen, csak arbitrázsmentesség kell.'], ['szintetikus határidős', 'Szintetikus határidős ügylet', 'Vett call + eladott put azonos K-val és T-vel.'],
        ['konverzió', 'Konverzió', 'Részvény + vett put + eladott call: kockázatmentes, a paritást kényszeríti ki.'], ['reverzál', 'Reverzál', 'A konverzió fordítottja: short részvény + vett call + eladott put.'],
        ['volatilitás', 'Volatilitás', 'A loghozam évesített szórása (σ).'], ['implikált volatilitás', 'Implikált volatilitás', 'Az a σ, amellyel a BS-képlet a piaci árat adja.'],
        ['centrális határeloszlás', 'Centrális határeloszlás-tétel', 'Független tagok normált összege normális eloszláshoz tart (szériákra is).'], ['eloszlásbeli konvergencia', 'Eloszlásbeli konvergencia', 'Az eloszlásfüggvények pontonkénti (folytonossági pontokbeli) konvergenciája.'],
        ['egyenletes integrálhatóság', 'Egyenletes integrálhatóság', 'Feltétel, amely mellett az eloszlásbeli konvergenciából a várható értékek konvergenciája is következik.'],
        ['osztalékhozam', 'Osztalékhozam', 'Folytonosan fizetett osztalék az ár arányában (q).'], ['folytonos kamatozás', 'Folytonos kamatozás', '(1 + r/N)^N → e^r.'],
        ['martingálmérték', 'Martingálmérték', 'A mérték, amely mellett a diszkontált árak martingálok.'], ['numéraire', 'Numéraire', 'Az eszköz, amelynek egységében az árakat mérjük.'], ['arbitrázs', 'Arbitrázs', 'Kockázat nélküli nyereség kezdőtőke nélkül.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizFormula(c.querySelector('#viz-formula')); vizConv(c.querySelector('#viz-conv')); vizBS(c.querySelector('#viz-bs'));
      wireJumps(c);
    },
  };
})();
