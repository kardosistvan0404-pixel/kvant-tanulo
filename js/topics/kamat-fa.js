/* Kamatlábmodellek · 5. fejezet: trinomiális kamatfa és a bermudai swaption árazása. A házi feladat módszere:
   Δt = 0,5 év, N = 15 lépés, lépésköz √3·V (V a feltételes szórás), a középső ág a feltételes várható értékbe mutat,
   a valószínűségek az első két momentumot illesztik, az eltolást φ_i Arrow–Debreu-árakkal illesztjük a mai görbéhez,
   majd visszafelé indukcióval árazzuk a 2–5 évben évente lehívható, 7 évig futó payer swapra szóló bermudai swaptiont.
   A CIR-fát x = √r-re építjük; a negatív valószínűségek elkerülésére a legközelebbi csomópontra ágazunk el.
   Az alapértelmezett paraméterek István házi feladatának paraméterlapjáról valók. A kód, a kifejtés és az ábrák sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const n6 = v => num(6)(v);

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- a fa ----------
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100);
  const PV = { k: 0.004, th: 0.09, s: 0.01, r: 0.045 }, PC = { a: 0.004, b: 0.09, s: 0.0475, r: 0.045 }, K0 = 0.043;
  function buildTree(model, p, o = {}) {
    const dt = 0.5, N = 15, K = o.K ?? K0, Ta = 4, Tb = 10, fwd = FWD, S3 = Math.sqrt(3);
    let V, mean, toR, cA = 0; const c0 = [];
    if (model === 'vas') {
      const em = Math.exp(-p.th * dt), cd = p.k / p.th * (1 - em); V = Math.sqrt(p.s * p.s / (2 * p.th) * (1 - em * em));
      mean = x => x * em + cd; toR = x => x; c0.push(p.r); for (let i = 0; i < N; i++) c0.push(mean(c0[i]));
    } else {
      V = p.s / 2 * Math.sqrt(dt); cA = p.a / 2 - p.s * p.s / 8;
      mean = x => x + (cA / x - p.b / 2 * x) * dt; toR = x => x * x; c0.push(Math.sqrt(p.r)); for (let i = 0; i < N; i++) c0.push(mean(c0[i]));
    }
    const dx = S3 * V, X = (i, j) => c0[i] + j * dx, lv = [[0]], br = [];
    for (let i = 0; i < N; i++) {
      const b = {}, nx = new Set();
      for (const j of lv[i]) {
        const x = X(i, j), m = mean(x), k = model === 'vas' ? j : Math.round((m - c0[i + 1]) / dx), e = m - X(i + 1, k);
        const pu = 1 / 6 + e * e / (6 * V * V) + e / (2 * S3 * V), pd = 1 / 6 + e * e / (6 * V * V) - e / (2 * S3 * V);
        b[j] = { k, pu, pm: 1 - pu - pd, pd, e, m }; nx.add(k - 1); nx.add(k); nx.add(k + 1);
      }
      br.push(b); lv.push([...nx].sort((a, c) => a - c));
    }
    const P = [1]; let cs = 0; for (let i = 0; i < N; i++) { cs += fwd[i] * dt; P.push(Math.exp(-cs)); }
    const Q = [{ 0: 1 }], R = [], phi = [], sums = [];
    for (let i = 0; i < N; i++) {
      let s = 0; for (const j of lv[i]) s += Q[i][j] * Math.exp(-dt * toR(X(i, j)));
      const ph = (Math.log(s) - Math.log(P[i + 1])) / dt; phi.push(ph); sums.push(s);
      const ri = {}; for (const j of lv[i]) ri[j] = toR(X(i, j)) + ph; R.push(ri);
      const q = {}; for (const j of lv[i + 1]) q[j] = 0;
      for (const j of lv[i]) { const { k, pu, pm, pd } = br[i][j], d = Q[i][j] * Math.exp(-dt * ri[j]); q[k + 1] += pu * d; q[k] += pm * d; q[k - 1] += pd * d; }
      Q.push(q);
    }
    const ri = {}; for (const j of lv[N]) ri[j] = toR(X(N, j)) + phi[N - 1]; R.push(ri);
    const disc = (i, j, v) => { const { k, pu, pm, pd } = br[i][j]; return Math.exp(-dt * R[i][j]) * (pu * v[k + 1] + pm * v[k] + pd * v[k - 1]); };
    const Z = {};
    for (let m = 2; m < N; m += 2) { Z[m] = []; let v = {}; for (const j of lv[m]) v[j] = 1; Z[m][m] = v; for (let i = m - 1; i >= 0; i--) { const nv = {}; for (const j of lv[i]) nv[j] = disc(i, j, v); Z[m][i] = nv; v = nv; } }
    const last = N - 1;
    const swap = (i, j) => { let v = 1 - Z[last][i][j]; for (let m = last; m > i + 1; m -= 2) v -= K * Z[m][i][j]; return v; };
    const annuity = (i, j) => { let a = 0; for (let m = last; m > i + 1; m -= 2) a += Z[m][i][j]; return a; };
    const exs = []; for (let i = Ta; i <= Tb; i += 2) exs.push(i);
    const back = list => { const T0 = Math.max(...list), out = [], cont = [], exer = []; let v = {}; out[T0] = {}; exer[T0] = {};
      for (const j of lv[T0]) { const s = swap(T0, j); v[j] = Math.max(s, 0); out[T0][j] = v[j]; exer[T0][j] = s > 0; }
      for (let i = T0 - 1; i >= 0; i--) { const nv = {}, cv = {}, ev = {}; for (const j of lv[i]) { const c = disc(i, j, v); cv[j] = c; if (list.includes(i)) { const s = swap(i, j); ev[j] = s > c && s > 0; nv[j] = Math.max(c, s); } else nv[j] = c; } out[i] = nv; cont[i] = cv; exer[i] = ev; v = nv; }
      return { out, cont, exer }; };
    const berm = back(exs), eur = back([Ta]);
    let minp = 1; br.forEach(b => Object.values(b).forEach(q => { minp = Math.min(minp, q.pu, q.pm, q.pd); }));
    return { model, p, dt, N, K, Ta, Tb, V, dx, c0, X, toR, mean, cA, lv, br, P, Q, R, phi, sums, Z, swap, annuity, exs, berm, eur, price: berm.out[0][0], euro: eur.out[0][0], minp };
  }
  const TV = buildTree('vas', PV), TC = buildTree('cir', PC);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    berm: { w: 920, h: 290, aria: 'Bermudai payer swaption szereplői',
      nodes: { B: party(150, 75, 'Opció vevője', 'pl. vállalat, változó kamatú hitellel', 'cp', 240), S: party(720, 75, 'Opció eladója', 'bank kamatderivatív-desk', 'me', 240), M: party(720, 230, 'Swappiac', 'fedezés: swapok, swaptionök', 'mkt', 220) },
      edges: [{ from: 'B', to: 'S', label: `díj ma: ${n2(TV.price * 100)} (100-ra)`, color: 'c2', lane: -1 }, { from: 'S', to: 'B', label: 'jog: 2–5 év között évente belépni', color: 'c3', lane: -1 },
        { from: 'S', to: 'M', label: 'delta- és vegafedezés', color: 'muted', dash: '4 4' }],
      caption: `A házi feladat terméke: bermudai payer swaption. A vevő ma díjat fizet; cserébe a 2., 3., 4. és 5. év végén (bármelyik egy alkalommal) beléphet egy 7. évig tartó kamatcserébe, amelyben évente 4,3% fix kamatot fizet és változó kamatot kap. Akkor éri meg lehívni, ha a kamatok addigra megemelkedtek. István paramétereivel a Vasicek-fa ára 100 névértékre ${n4(TV.price * 100)}, a CIR-fáé ${n4(TC.price * 100)}.` },
    bermcf: { type: 'cf', n: 14, w: 900, rowH: 110, left: 210, right: 60, ticks: ['0', '', '1', '', '2', '', '3', '', '4', '', '5', '', '6', '', '7'],
      rows: [{ name: 'Opció', sub: 'díj, lehívási napok', flows: [{ t: 0, v: -3, text: 'díj', color: 'c2' }, { t: 4, v: 1.2, text: '2 év', color: 'c4' }, { t: 6, v: 1.2, text: '3 év', color: 'c4' }, { t: 8, v: 1.2, text: '4 év', color: 'c4' }, { t: 10, v: 1.2, text: '5 év', color: 'c4' }] },
        { name: 'Swap, ha 3 évnél lehívják', sub: 'fix fizet, változó kap', flows: [8, 10, 12, 14].map(t => ({ t, v: -4.3, text: t === 8 ? '−4,3' : '', color: 'c2' })).concat([7, 8, 9, 10, 11, 12, 13, 14].map(t => ({ t, v: 2.3, text: t === 7 ? 'változó' : '', color: 'c3', dx: 6 }))) }],
      caption: 'Felül a díj és a négy lehívási nap (narancs). Alul egy lehetséges kimenet: a vevő a 3. év végén lehív, onnan a 7. évig évente 4,3-at fizet, és félévente a változó kamatot kapja (a fában félévente lépünk, a változó láb kifizetései félévesek). A swap a lehíváskor 1 − P(t, 7) − K·Σ P(t, T_k) értékű; a lehívás akkor jó, ha ez pozitív, és több, mint a várakozás értéke.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Kamatlábmodellek · 5. fejezet</p>
  <h1>Trinomiális kamatfa és a bermudai swaption</h1>
  <p class="hero-lead">A bermudai swaptionnek nincs zárt árazóképlete, mert minden lehívási napon dönteni kell: lehívom most, vagy várok. A döntéshez a jövőbeli kamatok teljes eloszlása kell, és erre a legegyszerűbb eszköz egy rekombináló trinomiális fa. A fejezet lépésről lépésre végigmegy a házi feladat módszerén: a fa felépítése, a valószínűségek, a mai görbéhez illesztés Arrow–Debreu-árakkal, a kötvény- és swapárak a fában, végül a visszafelé indukció. István paramétereivel minden szám ellenőrizhető.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{p_{u,d} = \frac{1}{6} + \frac{e^2}{6V^2} \pm \frac{e}{2\sqrt{3}V}, \quad p_m = \frac{2}{3} - \frac{e^2}{3V^2}} \qquad \htmlClass{c-prem}{V_{i,j} = \max\Big(\mathrm{IRS}_{i,j},\; e^{-r_{i,j}\Delta t}\sum p\,V_{i+1}\Big)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>elágazási valószínűségek (momentumillesztés)</span><span><i class="c-prem-bg"></i>visszafelé indukció a lehívási napokon</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-epites"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L40 16 M10 32 L40 32 M10 32 L40 48 M40 16 L70 6 M40 16 L70 22 M40 32 L70 22 M40 32 L70 42 M40 48 L70 42 M40 48 L70 58" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>1. A fa felépítése</b><span>lépésköz, valószínűségek</span></a></li>
    <li><a href="#c-illesztes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Illesztés</b><span>Arrow–Debreu-árak, φ</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M110 32 L80 16 M110 32 L80 48 M80 16 L50 32 M80 48 L50 32 M50 32 L14 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Visszafelé indukció</b><span>lehívás vagy várakozás</span></a></li>
    <li><a href="#c-erzekeny"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 C 40 50, 70 30, 112 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 54 C 40 52, 70 40, 112 26" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>4. Érzékenység</b><span>σ, θ, K hatása</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-termek">A termék</a><a href="#c-epites">Fa építése</a><a href="#c-illesztes">Illesztés</a><a href="#c-arazas">Árazás</a><a href="#c-erzekeny">Érzékenység</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A modellek: <a href="#/kamat/vasicek">Vasicek (2. fejezet)</a>, <a href="#/kamat/cir">CIR (3. fejezet)</a>; az optimális megállás elmélete: <a href="#/pfm/amerikai">PFM 3. fejezet</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Trinomiális fa</b><i>trinomial tree</i><p>Diszkrét idejű közelítés: minden csomópontból három ág indul (fel, közép, le). Egy diffúzió első két momentumát három ággal úgy lehet illeszteni, hogy a valószínűségek pozitívak maradjanak, és az ágak egy rácson maradjanak.</p></div>
  <div><b>Rekombináló fa</b><i>recombining tree</i><p>A „fel, majd le” ugyanabba a csomópontba vezet, mint a „le, majd fel”. Így N lépés után csak 2N + 1 csomópont van egy szinten, nem $3^N$; enélkül a fa kezelhetetlenül nagy lenne.</p></div>
  <div><b>Csomópont (i, j)</b><i>node</i><p>Az i-edik időlépés ($t_i = i\Delta t$) j-edik állapota. Az állapotváltozó értéke $x_{i,j} = c_i + j\Delta x$, ahol $c_i$ a középső csomópont, $\Delta x$ a lépésköz.</p></div>
  <div><b>Feltételes szórás, V</b><i>conditional standard deviation</i><p>Az állapotváltozó egy lépés alatti szórása. Vasiceknél $V = \sqrt{\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta t})}$, a √r-re épített CIR-fában $V = \frac{\sigma}{2}\sqrt{\Delta t}$.</p></div>
  <div><b>Arrow–Debreu-ár</b><i>state price</i><p>$Q_{i,j}$: annak az értékpapírnak a mai ára, amely 1-et fizet, ha az i-edik lépésben a fa a j csomópontban van, máshol 0-t. Összegük egy szinten a $t_i$-ben lejáró zérókupon-kötvény ára.</p></div>
  <div><b>Előre indukció</b><i>forward induction</i><p>Az Arrow–Debreu-árak lépésről lépésre, a fa gyökerétől kifelé számolhatók: ezzel minden szinten egyetlen egyenletből kijön az eltolás. Jamshidian (1991) ötlete; a házi feladat sablonja is így dolgozik.</p></div>
  <div><b>Visszafelé indukció</b><i>backward induction</i><p>Egy származékos termék értéke a lejárattól visszafelé: minden csomópontban a következő szint értékeinek várható értéke, diszkontálva. Lehívási napokon ezt összevetjük az azonnali lehívás értékével.</p></div>
  <div><b>Payer swaption</b><i>payer swaption</i><p>Jog arra, hogy egy előre rögzített K fix kamatot fizető, változót kapó kamatcserébe beléphessünk. Akkor ér sokat, ha a kamatok emelkednek. Párja a receiver swaption (fixet kap).</p></div>
  <div><b>Bermudai opció</b><i>Bermudan option</i><p>Több, előre rögzített napon hívható le (egyszer). Az európai (egy nap) és az amerikai (bármikor) opció között van; Bermuda is „félúton” van Európa és Amerika között.</p></div>
  <div><b>Lehívási határ</b><i>exercise boundary</i><p>Az a kamatszint, amely fölött egy lehívási napon jobb azonnal lehívni, mint várni. A fában a lehívó csomópontok halmaza; a határ időben változik.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Fischer Black, Emanuel Derman és William Toy (Goldman Sachs, 1990) adta az első, a piaci hozamgörbéhez illesztett binomiális kamatfát. Farshid Jamshidian 1991-ben mutatta meg, hogy az Arrow–Debreu-árakkal előrefelé haladva az illesztés minden szinten egyetlen egyenlet, nem kell iterálni. John Hull és Alan White 1994-ben publikálta a ma is használt trinomiális konstrukciót: a lépésköz $\sqrt{3}V$, a középső ág a feltételes várható értékbe mutat, és a fa szélén az elágazás módosul, hogy a valószínűségek pozitívak maradjanak. A bermudai swaptionök a visszahívható kötvények miatt lettek fontosak: egy kibocsátó, amely 10 éves kötvényét 2 év után évente visszahívhatja, lényegében egy bermudai receiver swaptiont tart.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Két momentum, három ág</strong><p>A valószínűségek úgy vannak megválasztva, hogy egy lépésben a várható érték és a szórásnégyzet pontosan a modellé legyen. A harmadik feltétel, hogy összegük 1. Három egyenlet, három ismeretlen.</p></div>
  <div class="tile t2"><strong>Előre: illesztés, vissza: árazás</strong><p>Az Arrow–Debreu-árakkal előre haladva minden lépésben egy φ eltolást számolunk, hogy a fa visszaadja a mai görbét. Utána a terméket a lejárattól visszafelé árazzuk.</p></div>
  <div class="tile t3"><strong>Lehívás = optimális megállás</strong><p>Minden lehívási napon a nagyobbat választjuk: az azonnali swap értékét vagy a várakozás értékét. A bermudai ár ezért legalább akkora, mint bármelyik európai swaptioné.</p></div>
</div>

<details class="derive"><summary>Levezetés: a valószínűségek a momentumillesztésből</summary>
<p><b>1. Feltételek.</b> A (i, j) csomópontból a $k + 1$, $k$, $k - 1$ csomópontokba lépünk ($k = j$ a Vasicek-fában). Legyen $e = M_{i,j} - x_{i+1,k}$ a feltételes várható érték eltérése a középső gyermektől. A lépés utáni eltérés $+\Delta x$, $0$ vagy $-\Delta x$. Három feltétel:</p>
$$p_u + p_m + p_d = 1, \qquad (p_u - p_d)\Delta x = e, \qquad (p_u + p_d)\Delta x^2 = V^2 + e^2$$
<p>A második a várható érték, a harmadik a második momentum ($\mathrm{Var} + \text{átlag}^2$) illesztése.</p>
<p><b>2. Megoldás.</b> A 2. és 3. egyenletből $p_u = \frac{1}{2}\big(\frac{V^2 + e^2}{\Delta x^2} + \frac{e}{\Delta x}\big)$, $p_d = \frac{1}{2}\big(\frac{V^2 + e^2}{\Delta x^2} - \frac{e}{\Delta x}\big)$. $\Delta x = \sqrt{3}V$ helyettesítéssel:</p>
$$p_u = \frac{1}{6} + \frac{e^2}{6V^2} + \frac{e}{2\sqrt{3}V}, \quad p_d = \frac{1}{6} + \frac{e^2}{6V^2} - \frac{e}{2\sqrt{3}V}, \quad p_m = \frac{2}{3} - \frac{e^2}{3V^2}$$
<p><b>3. Miért éppen $\sqrt{3}V$?</b> Ha $e = 0$, a valószínűségek $1/6$, $2/3$, $1/6$: ez a normális eloszlás egy jó háromértékű közelítése (a negyedik momentum is egyezik: $\frac{1}{3}\Delta x^4 = 3V^4$). <b>4. Mikor jó?</b> $p_u$ és $p_d$ mindig pozitív (a diszkrimináns negatív), $p_m$ viszont csak akkor, ha $|e| \lt \sqrt{2}V \approx 0{,}82\Delta x$. Ha a várható érték túl messze kerül a középső gyermektől, a középső ágat át kell helyezni a legközelebbi csomópontra.</p>
</details>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A rövid kamat egyfaktoros Markov-folyamat (eltolva).</b> Csak ezért elég egy egydimenziós fa: a jövő csak a mai állapottól függ. Kétfaktoros modellhez kétdimenziós (és jóval nagyobb) fa kellene.</p>
<p><b>2. Az állapotváltozó volatilitása állandó.</b> Ettől lehet a lépésköz minden szinten ugyanaz, és ettől rekombinál a fa. Vasiceknél ez teljesül, CIR-nél csak a $\sqrt{r}$ transzformáció után.</p>
<p><b>3. Δt = 0,5 év elég finom.</b> A fa diszkretizációs hibája $\Delta t$-vel csökken. A házi feladat lépésköze durva, de illeszkedik a félévi határidős görbéhez és az éves lehívási napokhoz; a gyakorlatban napi vagy heti lépést használnak, ami nagyobb pontosságot ad.</p>
<p><b>4. A határidős kamat egy-egy félévben állandó.</b> A mai diszkontfaktorok $P(0,t_i) = e^{-\Delta t\sum_{l \lt i}f_l}$. Ez a megadott 15 határidős kamatból egyértelműen meghatározza a görbét, és a fa pontosan ezt adja vissza.</p>
<p><b>5. A lehívás csak a négy előre rögzített napon lehetséges, és csak egyszer.</b> Ettől bermudai a termék; a fa csak ezekben a lépésekben (4, 6, 8, 10) hasonlítja össze a lehívást a várakozással.</p>
</div>
</section>

<section class="sec" id="c-termek">
<h2><span class="num">1</span>A termék: bermudai payer swaption</h2>
<p>A házi feladatban egy bermudai payer swaptiont árazunk. A vevő a 2., 3., 4. vagy 5. év végén egyszer dönthet úgy, hogy belép egy 7. évig tartó kamatcserébe, amelyben évente K = 4,3% fix kamatot fizet és változót kap. A swap értéke a lehívás pillanatában (névérték 1, a változó láb mindig pari, ezért 1-et ér):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A swap értéke t-ben</span>$$\mathrm{IRS}(t) = 1 - P(t,7) - K\sum_{T_k \gt t}P(t,T_k)$$<p>$T_k = t + 1, \dots, 7$: az éves fix kifizetések. A változó láb értéke $1 - P(t,7)$.</p></div>
  <div class="fcard"><span class="flabel">Bermudai érték</span>$$V(t_i) = \max\big(\mathrm{IRS}(t_i),\ \text{várakozás értéke}\big)$$<p>Csak a lehívási napokon; máskor a várakozás értéke.</p></div>
  <div class="fcard"><span class="flabel">Az európai párja</span>$$V^{E}(0) = \mathbb{E}^*\Big[e^{-\int_0^2r}\,\mathrm{IRS}(2)^+\Big]$$<p>Csak a 2. évben hívható; a bermudai ennél többet ér.</p></div>
</div>
<div class="deal" data-deal="berm"></div>
<div class="deal" data-deal="bermcf"></div>
<h3>Hogyan köttetik meg egy bermudai swaption?</h3>
<ol class="steps">
  <li><span class="who">Ügyfél</span><b>Igény.</b> Egy vállalat 7 évre változó kamatú hitelt vett fel, és attól tart, hogy a kamatok 2–5 év múlva emelkednek. Nem akarja ma rögzíteni a kamatot (swappal), mert az most drága lehet, de jogot akar arra, hogy később 4,3%-on rögzíthesse.</li>
  <li><span class="who">Bank</span><b>Árazás.</b> A desk a Hull–White- (vagy kétfaktoros) modellt a coterminal (szintén a 7. évben véget érő) európai swaptionök piaci áraihoz kalibrálja, majd fán vagy Monte Carlo-szimulációval (Longstaff–Schwartz) árazza.</li>
  <li><span class="who">Jogi keret</span><b>Szerződés.</b> ISDA Master Agreement és egy visszaigazolás rögzíti a lehívási napokat, a bejelentési határidőt (jellemzően 2 munkanappal a lehívás előtt), a mögöttes swap feltételeit és az elszámolás módját (fizikai: valóban létrejön a swap; vagy pénzbeli).</li>
  <li><span class="who">Ügyfél</span><b>Lehívási döntés.</b> Minden lehívási nap előtt az ügyfél (vagy tanácsadója) összeveti a mögöttes swap értékét az opció tovább tartásának értékével. A bank ezt a fa értékeivel naponta mutatja.</li>
  <li><span class="who">Elszámolás</span><b>Lehívás után.</b> Ha lehívják, létrejön a 4,3%-os payer swap a hátralévő évekre; a hitel változó kamata és a swap változó lába kioltja egymást, a vállalat effektíve fix kamatot fizet.</li>
</ol>
</section>

<section class="sec" id="c-epites">
<h2><span class="num">2</span>A fa felépítése</h2>
<p>A fa egy állapotváltozóra épül: Vasiceknél ez maga a (még nem eltolt) kamat x, CIR-nél $x = \sqrt{r}$. A középső csomópont pályája $c_{i+1} = M(c_i)$, a feltételes várható érték; a többi csomópont tőle $j\Delta x$ távolságra van. Minden csomópontból a feltételes várható értékhez legközelebbi rácspontra és két szomszédjára ágazunk.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Vasicek-fa</span>$$M(x) = xe^{-\theta\Delta t} + \frac{k}{\theta}\big(1 - e^{-\theta\Delta t}\big), \quad V = \sqrt{\frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta\Delta t}\big)}$$<p>Pontos feltételes momentumok; $r_{i,j} = x_{i,j} + \varphi_i$.</p></div>
  <div class="fcard"><span class="flabel">CIR-fa (x = √r)</span>$$M(x) = x + \Big[\Big(\frac{\alpha}{2} - \frac{\sigma^2}{8}\Big)\frac{1}{x} - \frac{\beta}{2}x\Big]\Delta t, \quad V = \frac{\sigma}{2}\sqrt{\Delta t}$$<p>Euler-lépés; $r_{i,j} = x_{i,j}^2 + \varphi_i$.</p></div>
  <div class="fcard"><span class="flabel">Lépésköz és eltérés</span>$$\Delta x = \sqrt{3}\,V, \qquad e = M(x_{i,j}) - x_{i+1,k}$$<p>k a legközelebbi rácspont (Vasiceknél k = j is elég).</p></div>
</div>
<p>A CIR-fa alsó szélén a sodrás $1/x$ tagja nagyon nagy: a feltételes várható érték egy egész lépésközzel a csomópont fölé kerülhet. Ha ilyenkor is a j szintre ágaznánk, $p_m$ negatív lenne (a házi feladat egyes megoldásaiban −0,54-ig). A legközelebbi rácspontra ágazással $|e| \le \Delta x/2$, és minden valószínűség pozitív; István paramétereivel a legkisebb valószínűség ${n3(TC.minp)}$, a legkisebb x pedig ${n4(Math.min(...TC.lv.flatMap((l, i) => l.map(j => TC.X(i, j)))))}$, vagyis a fa sosem ér a 0 alá. Az ár a levágásos megoldásétól csak a 6. tizedesjegyben tér el.</p>
<div class="viz" id="viz-tree"></div>
</section>

<section class="sec" id="c-illesztes">
<h2><span class="num">3</span>Illesztés a mai görbéhez: Arrow–Debreu-árak és φ</h2>
<p>A fa csomópontjaiban a kamat $r_{i,j} = R(x_{i,j}) + \varphi_i$, ahol $\varphi_i$ az i-edik szint eltolása. Ezt úgy választjuk, hogy a fa pontosan visszaadja a mai zérókupon-árakat. Az Arrow–Debreu-árakkal ez lépésenként egyetlen egyenlet, amelynek zárt megoldása van.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Feltétel</span>$$\sum_jQ_{i,j}\,e^{-(R(x_{i,j}) + \varphi_i)\Delta t} = P(0, t_{i+1})$$<p>A $t_{i+1}$-ben lejáró kötvény ára a fában egyezzen a piacival.</p></div>
  <div class="fcard"><span class="flabel">Az eltolás</span>$$\varphi_i = \frac{1}{\Delta t}\ln\frac{\sum_jQ_{i,j}e^{-R(x_{i,j})\Delta t}}{P(0,t_{i+1})}$$<p>φ kiemelhető az összegből, mert egy szinten mindenhol ugyanaz.</p></div>
  <div class="fcard"><span class="flabel">Előre lépés</span>$$Q_{i+1,l} = \sum_{j \to l}Q_{i,j}\,p_{j\to l}\,e^{-r_{i,j}\Delta t}$$<p>$Q_{0,0} = 1$; minden szülő hozzájárulása: Arrow–Debreu-ár × valószínűség × diszkont.</p></div>
</div>
<div class="viz" id="viz-fit"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">4</span>Árazás visszafelé: kötvények, swap, swaption</h2>
<ol class="steps">
  <li><span class="who">1. lépés</span><b>Zérókupon-kötvények a fában.</b> Minden éves lejáratra ($T = 1, \dots, 7$, vagyis a 2., 4., …, 14. lépés) a lejáratkor 1 értékből indulva visszafelé indukcióval kiszámoljuk $P(t_i, T)$-t minden csomópontban.</li>
  <li><span class="who">2. lépés</span><b>A swap értéke.</b> A lehívási csomópontokban (4., 6., 8., 10. lépés) $\mathrm{IRS}_{i,j} = 1 - P_{i,j}(7) - K\sum_{T_k \gt t_i}P_{i,j}(T_k)$.</li>
  <li><span class="who">3. lépés</span><b>Indítás az utolsó lehívási napon.</b> Az 5. évben (10. lépés) már nincs tovább várakozás: $V_{10,j} = \max(\mathrm{IRS}_{10,j}, 0)$.</li>
  <li><span class="who">4. lépés</span><b>Visszafelé.</b> Minden korábbi csomópontban a várakozás értéke $e^{-r_{i,j}\Delta t}(p_uV_{i+1,k+1} + p_mV_{i+1,k} + p_dV_{i+1,k-1})$; a 8., 6., 4. lépésben ezt összevetjük $\mathrm{IRS}_{i,j}$-vel, és a nagyobbat vesszük.</li>
  <li><span class="who">5. lépés</span><b>Az ár.</b> A gyökérben kapott $V_{0,0}$ a bermudai swaption ára 1 névértékre. Az európai párja ugyanígy, csak a 4. lépésben indítva.</li>
</ol>
<div class="viz" id="viz-exer"></div>
</section>

<section class="sec" id="c-erzekeny">
<h2><span class="num">5</span>Érzékenységvizsgálat</h2>
<p>A házi feladat sablonjának „Érzékenységvizsgálat” lapja megmutatja, hogy illesztés után a Vasicek-ár nem függ k-tól és $r_0$-tól: hatásukat φ teljesen elnyeli, mert a fa alakját (V, a visszahúzás) csak θ és σ határozza meg. A CIR-fában ez nem így van: ott a volatilitás $\sigma\sqrt{r}$, ezért a kamatszint, és vele α és $r_0$, a volatilitáson keresztül hat az árra.</p>
<div class="viz" id="viz-sens"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A fa lépésköze σ√Δt.</b><p class="ok">✓ $\Delta x = \sqrt{3}V$, ahol V a feltételes szórás; Vasiceknél ez a $\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta t})$ gyöke, ami kicsit kisebb, mint $\sigma\sqrt{\Delta t}$.</p></div>
  <div class="bad"><b>✗ Az eltolást a határidős kamat és a modell kamata különbségéből számoljuk.</b><p class="ok">✓ A fában az Arrow–Debreu-árakkal kell illeszteni, mert a diszkretizáció és a konvexitás miatt a folytonos képlet nem adja vissza pontosan a fa árait.</p></div>
  <div class="bad"><b>✗ A swap értéke csak a fix láb.</b><p class="ok">✓ $1 - P(t,7) - K\sum P(t,T_k)$: a változó láb (pari kötvény mínusz a 7 éves zérókupon) és a fix kifizetések különbsége.</p></div>
  <div class="bad"><b>✗ A lehívási napokon is csak a várakozás értékét vesszük.</b><p class="ok">✓ A 4., 6., 8. lépésben $\max(\mathrm{IRS}, \text{várakozás})$; a 10. lépésben $\max(\mathrm{IRS}, 0)$. Különben európai opciót árazunk.</p></div>
  <div class="bad"><b>✗ A CIR-fa ugyanúgy épül r-re, mint a Vasicek-fa.</b><p class="ok">✓ $x = \sqrt{r}$-re épül, $V = \sigma\sqrt{\Delta t}/2$ állandó volatilitással, és $r = x^2 + \varphi$.</p></div>
  <div class="bad"><b>✗ Negatív valószínűségek nem baj, ha az ár kijön.</b><p class="ok">✓ Negatív valószínűséggel a fa nem egy valószínűségi modell, az árak arbitrázst tartalmazhatnak. A legközelebbi rácspontra ágazás megszünteti a problémát.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Vezesd le a trinomiális fa valószínűségeit!</summary>
<div class="ans">$\sum p = 1$, $(p_u - p_d)\Delta x = e$, $(p_u + p_d)\Delta x^2 = V^2 + e^2$; $\Delta x = \sqrt{3}V$-vel $p_{u,d} = \frac{1}{6} + \frac{e^2}{6V^2} \pm \frac{e}{2\sqrt{3}V}$, $p_m = \frac{2}{3} - \frac{e^2}{3V^2}$.</div></details>
<details><summary>Hogyan illeszted a fát a mai hozamgörbéhez?</summary>
<div class="ans">Arrow–Debreu-árakkal előre: $\varphi_i = \frac{1}{\Delta t}\ln\frac{\sum_jQ_{i,j}e^{-R(x_{i,j})\Delta t}}{P(0,t_{i+1})}$, majd $Q_{i+1}$ a szülők hozzájárulásainak összege.</div></details>
<details><summary>Mennyi a swap értéke a lehíváskor?</summary>
<div class="ans">$1 - P(t,7) - K\sum_{T_k \gt t}P(t,T_k)$, a fában a csomóponti zérókupon-árakkal.</div></details>
<details><summary>Miért ér többet a bermudai swaption az európainál?</summary>
<div class="ans">Mert több lehívási lehetősége van; ha a kamatok csak később emelkednek, később is lehívható. A 2. éves lehívás az egyik megengedett stratégia, tehát a bermudai ár legalább az európai.</div></details>
<details><summary>Miért nem függ illesztés után a Vasicek-fa ára k-tól és $r_0$-tól?</summary>
<div class="ans">A fa alakja (V, a visszahúzás miatti e-k, a valószínűségek) csak θ-tól és σ-tól függ; k és $r_0$ csak a középső pályát tolja el, amit φ visszaállít a piaci görbére.</div></details>
<details><summary>Miért és hogyan épül a CIR-fa √r-re? Mi a gond a szélén?</summary>
<div class="ans">Mert a CIR-volatilitás $\sigma\sqrt{r}$ nem állandó; $x = \sqrt{r}$-re $\sigma/2$. A sodrásban $1/x$ van, ami 0 közelében felrobban; ha ott is a j szintre ágazunk, negatív valószínűség jön ki, ezért a legközelebbi rácspontra ágazunk.</div></details>
</div>
</section>
`;

  // ---------- 1. A fa ----------
  function vizTree(root) {
    const f = frame(root, 'A kamatfa István paramétereivel', 'Minden pont egy csomópont: vízszintesen az idő (félévente), függőlegesen a csomópont rövid kamata r = R(x) + φ. A pontok mérete az Arrow–Debreu-árral arányos (a valószínűség és a diszkont együtt). Válassz csomópontot a csúszkákkal: kiemeljük a három ágát, és alul végigszámoljuk a valószínűségeket. Narancs keret: lehívási nap.');
    let model = 'vas';
    modeButtons(f, ['Vasicek-fa', 'CIR-fa (√r)'], i => { model = i ? 'cir' : 'vas'; upd(); });
    const sI = slider(f.ctr, { label: 'Lépés i', min: 0, max: 14, step: 1, value: 4, format: n0 }, upd);
    const sJ = slider(f.ctr, { label: 'Csomópont j', min: -14, max: 14, step: 1, value: 0, format: n0 }, upd);
    const box = document.createElement('div'); box.className = 'treebox'; f.plot.appendChild(box);
    function upd() {
      const T = model === 'vas' ? TV : TC, i = sI.value, js = T.lv[i], j = Math.max(js[0], Math.min(js[js.length - 1], sJ.value));
      const W = 900, H = 440, L = 62, Rm = 20, top = 16, bot = 58;
      let rmin = Infinity, rmax = -Infinity, qmax = 0; for (let a = 0; a <= T.N; a++) for (const b of T.lv[a]) { rmin = Math.min(rmin, T.R[a][b]); rmax = Math.max(rmax, T.R[a][b]); }
      for (let a = 1; a <= T.N; a++) for (const b of T.lv[a]) qmax = Math.max(qmax, T.Q[a][b]);
      const xs = a => L + a * (W - L - Rm) / T.N, ys = r => top + (rmax - r) / (rmax - rmin) * (H - top - bot);
      let s = `<svg viewBox="0 0 ${W} ${H}" class="tree" role="img" aria-label="Trinomiális kamatfa" style="min-width:${Math.round(W * 0.72)}px;max-width:${Math.round(W * 1.12)}px">`;
      const step = (rmax - rmin) > 0.2 ? 0.05 : (rmax - rmin) > 0.08 ? 0.02 : 0.01;
      for (let g = Math.ceil(rmin / step) * step; g <= rmax + 1e-12; g += step) { const y = ys(g); s += `<line x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}" stroke="var(--grid, rgba(255,255,255,.07))"/><text x="${L - 8}" y="${y + 4}" class="tr-g" style="text-anchor:end">${p1(g)}</text>`; }
      for (let a = 0; a <= T.N; a += 2) s += `<text x="${xs(a)}" y="${H - bot + 22}" class="tr-g">${n0(a * T.dt)}</text>`;
      s += `<text x="${(L + W - Rm) / 2}" y="${H - 6}" class="tr-g">idő (év)</text>`;
      T.exs.forEach(a => { s += `<rect x="${xs(a) - 9}" y="${top - 6}" width="18" height="${H - top - bot + 12}" rx="6" fill="none" stroke="${C4}" stroke-opacity=".55" stroke-dasharray="4 4"/>`; });
      for (let a = 0; a < T.N; a++) for (const b of T.lv[a]) { const { k } = T.br[a][b], x0 = xs(a), y0 = ys(T.R[a][b]); for (const c of [k - 1, k, k + 1]) s += `<path d="M${x0} ${y0} L${xs(a + 1)} ${ys(T.R[a + 1][c])}" class="tr-e" style="stroke-width:.7;opacity:.55"/>`; }
      const sel = T.br[i][j]; for (const c of [sel.k - 1, sel.k, sel.k + 1]) s += `<path d="M${xs(i)} ${ys(T.R[i][j])} L${xs(i + 1)} ${ys(T.R[i + 1][c])}" class="tr-e on"/>`;
      for (let a = 0; a <= T.N; a++) for (const b of T.lv[a]) { const q = T.Q[a][b], rr = a === 0 ? 6 : 2 + 6 * Math.sqrt(q / qmax), on = a === i && b === j;
        s += `<circle cx="${xs(a)}" cy="${ys(T.R[a][b])}" r="${on ? rr + 3 : rr}" fill="${on ? C4 : C1}" fill-opacity="${on ? 1 : 0.85}"${on ? ' stroke="var(--text-primary)" stroke-width="1.5"' : ''}><title>t = ${n1(a * T.dt)}, j = ${b}: r = ${p2(T.R[a][b])}, Q = ${n4(q)}</title></circle>`; }
      s += '</svg>'; box.innerHTML = s;
      const x = T.X(i, j), { k, pu, pm, pd, e, m } = sel, Vv = T.V, xr = T.toR(x);
      f.out.innerHTML = `<span>csomópont (${i}, ${j}), t = ${n1(i * T.dt)} év</span><span>r = <b>${p3(T.R[i][j])}</b></span><span>Q = <b>${n4(T.Q[i][j])}</b></span><span>p<sub>u</sub>, p<sub>m</sub>, p<sub>d</sub> = <b>${n3(pu)}, ${n3(pm)}, ${n3(pd)}</b></span><span>gyermek: <b>${k}</b>${k !== j ? ' (áthelyezve)' : ''}</span>`;
      const meanTex = model === 'vas'
        ? String.raw`M = ${F(x, 5)}\cdot e^{-${F(T.p.th, 2)}\cdot 0{,}5} + ${F(T.p.k / T.p.th, 5)}\big(1 - e^{-${F(T.p.th * 0.5, 3)}}\big) = ${F(m, 5)}`
        : String.raw`M = ${F(x, 5)} + \Big(\frac{${F(T.cA, 6)}}{${F(x, 5)}} - \frac{${F(T.p.b, 2)}}{2}\cdot ${F(x, 5)}\Big)\cdot 0{,}5 = ${F(m, 5)}`;
      explain(f.calc, null, [
        [`A fa paraméterei: ${model === 'vas' ? 'Vasiceknél a pontos feltételes szórás' : 'a √r-fában V = σ√Δt/2'}, a lépésköz √3-szorosa:`, String.raw`V = ${F(Vv, 6)}, \qquad \Delta x = \sqrt{3}\,V = ${F(T.dx, 6)}, \qquad x_{${i},${j}} = c_{${i}} + ${j}\Delta x = ${F(x, 5)}`],
        ['A feltételes várható érték egy lépés múlva, és eltérése a középső gyermektől:', String.raw`${meanTex}, \qquad e = M - x_{${i + 1},${k}} = ${F(e, 6)}`],
        ['A valószínűségek a momentumillesztésből (e/V arány: ' + n3(e / Vv) + '):', String.raw`p_u = \tfrac{1}{6} + \tfrac{e^2}{6V^2} + \tfrac{e}{2\sqrt{3}V} = ${F(pu, 4)}, \quad p_m = \tfrac{2}{3} - \tfrac{e^2}{3V^2} = ${F(pm, 4)}, \quad p_d = ${F(pd, 4)}`],
        [`A csomópont kamata az eltolással (φ${i} = ${p3(T.phi[Math.min(i, T.N - 1)])}), és az Arrow–Debreu-ára:`, String.raw`r_{${i},${j}} = ${model === 'vas' ? F(x, 5) : F(x, 5) + '^2'} + \varphi_{${i}} = ${pTex(xr, 3)} + ${pTex(T.phi[Math.min(i, T.N - 1)], 3)} = ${pTex(T.R[i][j], 3)}, \qquad Q_{${i},${j}} = ${F(T.Q[i][j], 5)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Illesztés ----------
  function vizFit(root) {
    const f = frame(root, 'Illesztés: az eltolás φ és az Arrow–Debreu-árak', 'Bal oldalon a piaci határidős kamat (kék lépcső) és a két fa eltolása φ_i (Vasicek rózsaszín, CIR zöld). Jobb oldalon a választott lépés Arrow–Debreu-árai a csomópont kamata szerint: összegük a zérókupon-ár. Alul ellenőrizzük, hogy a fa pontosan a piaci diszkontfaktort adja.');
    let model = 'vas';
    modeButtons(f, ['Vasicek-fa', 'CIR-fa (√r)'], i => { model = i ? 'cir' : 'vas'; upd(); });
    const sI = slider(f.ctr, { label: 'Lépés i', min: 1, max: 14, step: 1, value: 6, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const T = model === 'vas' ? TV : TC, i = sI.value;
      const mk = [], pv = [], pc = []; for (let a = 0; a < 15; a++) { mk.push([a * 0.5, FWD[a]], [(a + 1) * 0.5, FWD[a]]); pv.push([a * 0.5, TV.phi[a]], [(a + 1) * 0.5, TV.phi[a]]); pc.push([a * 0.5, TC.phi[a]], [(a + 1) * 0.5, TC.phi[a]]); }
      const all = mk.concat(pv, pc).map(q => q[1]), lo = Math.min(...all, 0), hi = Math.max(...all);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (év)', format: n0, ticks: 8 }, y: { domain: [lo - 0.003, hi + 0.004], label: 'kamat', format: p1 },
        legend: [{ label: 'piaci f', color: C1 }, { label: 'φ Vasicek', color: C2 }, { label: 'φ CIR', color: C3 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'line', data: pv, color: C2, width: 2 }, { type: 'line', data: pc, color: C3, width: 2, dash: '6 4' }, { type: 'vline', value: i * 0.5, color: C4, dash: '3 4' }],
        tooltip: q => `t = ${n2(q[0])}: ${p3(q[1])}` });
      const pts = T.lv[i].map(j => [T.R[i][j], T.Q[i][j]]), qm = Math.max(...pts.map(q => q[1])), rl = Math.min(...pts.map(q => q[0])), rh = Math.max(...pts.map(q => q[0])), w = (rh - rl) / Math.max(pts.length, 2) * 0.55;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [rl - 0.005, rh + 0.005], label: `r a ${i}. lépésben`, format: p1, ticks: 5 }, y: { domain: [0, qm * 1.15], label: 'Arrow–Debreu-ár Q', format: n2 },
        legend: [{ label: `Q(${i}, j)`, color: model === 'vas' ? C2 : C3 }],
        series: pts.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: model === 'vas' ? C2 : C3, width: Math.max(3, Math.min(10, 300 / pts.length)) })),
        tooltip: q => `r = ${p2(q[0])}` });
      let sQ = 0, sQd = 0; for (const j of T.lv[i]) { sQ += T.Q[i][j]; sQd += T.Q[i][j] * Math.exp(-0.5 * T.toR(T.X(i, j))); }
      let chk = 0; for (const j of T.lv[i]) chk += T.Q[i][j] * Math.exp(-0.5 * T.R[i][j]);
      f.out.innerHTML = `<span>Σ Q = <b>${n6(sQ)}</b> = P(0, ${n1(i * 0.5)})</span><span>φ<sub>${i}</sub> = <b>${p3(T.phi[i])}</b></span><span>csomópontok: <b>${T.lv[i].length}</b></span>`;
      explain(f.calc, null, [
        [`Az i = ${i} szint Arrow–Debreu-árainak összege a t = ${n1(i * 0.5)} évben lejáró zérókupon ára (ezt az előző lépés illesztése garantálja):`, String.raw`\sum_jQ_{${i},j} = ${F(sQ, 6)} = P(0, ${F(i * 0.5, 1)}) = e^{-0{,}5\,(f_0 + \dots + f_{${i - 1}})} = ${F(T.P[i], 6)}`],
        ['Az eltolás nélküli kamatokkal diszkontált összeg, és a cél (a következő félév végén lejáró kötvény ára):', String.raw`\sum_jQ_{${i},j}e^{-R(x_{${i},j})\cdot 0{,}5} = ${F(sQd, 6)}, \qquad P(0, ${F((i + 1) * 0.5, 1)}) = ${F(T.P[i + 1], 6)}`],
        ['Az eltolás: ennyivel kell megemelni (vagy csökkenteni) a szint minden kamatát:', String.raw`\varphi_{${i}} = \frac{1}{0{,}5}\ln\frac{${F(sQd, 6)}}{${F(T.P[i + 1], 6)}} = ${pTex(T.phi[i], 4)}`],
        ['Ellenőrzés: az eltolt kamatokkal a fa pontosan a piaci diszkontfaktort adja.', String.raw`\sum_jQ_{${i},j}e^{-r_{${i},j}\cdot 0{,}5} = ${F(chk, 6)} = P(0, ${F((i + 1) * 0.5, 1)})`],
      ]);
    }
    upd();
  }

  // ---------- 3. Lehívás ----------
  function vizExer(root) {
    const f = frame(root, 'Visszafelé indukció: lehívás vagy várakozás', 'Bal oldalon a választott lehívási nap minden csomópontjában az azonnali lehívás értéke (a swap értéke, szürke, ha negatív) és a várakozás értéke (rózsaszín). Ahol a swap értéke nagyobb, ott lehívunk (narancs pont): ez a lehívási tartomány, a határ a kritikus kamat. Jobb oldalon a bermudai és az európai ár, és a különbségük, a bermudai többlet.');
    let model = 'vas';
    modeButtons(f, ['Vasicek-fa', 'CIR-fa (√r)'], i => { model = i ? 'cir' : 'vas'; upd(); });
    const sE = slider(f.ctr, { label: 'Lehívási nap (év)', min: 2, max: 5, step: 1, value: 3, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const T = model === 'vas' ? TV : TC, i = sE.value * 2, js = T.lv[i], last = i === T.Tb;
      const sw = js.map(j => [T.R[i][j], T.swap(i, j)]), co = last ? js.map(j => [T.R[i][j], 0]) : js.map(j => [T.R[i][j], T.berm.cont[i][j]]);
      const exr = js.filter(j => T.berm.exer[i][j]).map(j => [T.R[i][j], T.swap(i, j)]);
      const allv = sw.concat(co).map(q => q[1]), lo = Math.min(...allv), hi = Math.max(...allv), rl = Math.min(...sw.map(q => q[0])), rh = Math.max(...sw.map(q => q[0]));
      const crit = exr.length ? Math.min(...exr.map(q => q[0])) : null;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [rl - 0.003, rh + 0.003], label: `csomópont kamata, ${sE.value}. év`, format: p1, ticks: 5 }, y: { domain: [Math.max(lo, -0.3) - 0.01, hi * 1.1 + 0.005], label: 'érték (1 névértékre)', format: n2 },
        legend: [{ label: 'swap (lehívás)', color: MUTED }, { label: last ? '0 (nincs több nap)' : 'várakozás', color: C2 }, { label: 'lehív', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: sw, color: MUTED, width: 1.8 }, { type: 'line', data: co, color: C2, width: 2.2 }, { type: 'points', data: exr, color: C4, r: 5 }].concat(crit !== null ? [{ type: 'vline', value: crit, color: C4, dash: '3 4' }] : []),
        tooltip: q => `r = ${p2(q[0])}: ${n4(q[1])}` });
      const bars = [[0, TV.euro], [2, TV.price], [4, TC.euro], [6, TC.price]];
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 7], label: '', format: v => ({ 0: 'Vas. eur.', 2: 'Vas. berm.', 4: 'CIR eur.', 6: 'CIR berm.' })[Math.round(v)] || '', ticks: 4 }, y: { domain: [0, 0.036], label: 'ár (1 névértékre)', format: n3 },
        legend: [{ label: 'európai (2 év)', color: C1 }, { label: 'bermudai (2–5 év)', color: C4 }],
        series: bars.map((b, k) => ({ type: 'segment', from: [b[0], 0], to: [b[0], b[1]], color: k % 2 ? C4 : C1, width: 34 })).concat([{ type: 'points', data: bars, color: 'var(--text-primary)', r: 0.1 }]),
        tooltip: q => `${n6(q[1])}` });
      const j0 = js.reduce((a, b) => Math.abs(b) < Math.abs(a) ? b : a), zl = []; for (let m = T.N - 1; m > i + 1; m -= 2) zl.push(T.Z[m][i][j0]);
      const a0 = T.annuity(i, j0), s0 = T.swap(i, j0), c0v = last ? 0 : T.berm.cont[i][j0];
      f.out.innerHTML = `<span>bermudai: <b>${n6(T.price)}</b></span><span>európai: <b>${n6(T.euro)}</b></span><span>többlet: <b>${n6(T.price - T.euro)}</b></span><span>kritikus kamat (${sE.value}. év): <b>${crit !== null ? p2(crit) : 'nincs lehívás'}</b></span>`;
      explain(f.calc, null, [
        [`A középső csomópont (j = ${j0}) zérókupon-árai a ${sE.value}. évben, a hátralévő éves kifizetésekre (${zl.length} db):`, String.raw`P_{${i},${j0}}(T_k) = ${zl.slice().reverse().map(z => F(z, 4)).join(',\\;')}, \qquad \sum_k P = ${F(a0, 4)}`],
        ['A swap értéke ebben a csomópontban (1 névértékre):', String.raw`\mathrm{IRS} = 1 - P(\cdot, 7) - K\sum_kP = 1 - ${F(T.Z[T.N - 1][i][j0], 4)} - 0{,}043\cdot ${F(a0, 4)} = ${F(s0, 5)}`],
        [last ? 'Az utolsó lehívási napon nincs mire várni: az érték a swap pozitív része.' : 'A várakozás értéke a következő szint opcióértékeinek diszkontált várható értéke; a csomópont értéke a kettő maximuma:', last ? String.raw`V_{${i},${j0}} = \max(${F(s0, 5)},\ 0) = ${F(Math.max(s0, 0), 5)}` : String.raw`V_{${i},${j0}} = \max\big(${F(s0, 5)},\ ${F(c0v, 5)}\big) = ${F(Math.max(s0, c0v), 5)} \;\Rightarrow\; \text{${s0 > c0v && s0 > 0 ? 'lehív' : 'vár'}}`],
        [`A gyökérig visszaszámolva az ár. A bermudai többlet a későbbi lehívás lehetőségének értéke (a ${model === 'vas' ? 'Vasicek' : 'CIR'}-fában ${p1((T.price - T.euro) / T.euro)}-kal több, mint az európai).`, String.raw`V^{\text{berm}}_{0,0} = ${F(T.price, 6)}, \qquad V^{\text{eur}}_{0,0} = ${F(T.euro, 6)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Érzékenység ----------
  function vizSens(root) {
    const f = frame(root, 'Érzékenységvizsgálat: mitől függ az ár?', 'Bal oldalon az ár a volatilitás függvényében (bermudai narancs, európai kék), jobb oldalon a kötési kamat függvényében. A többi paraméter a csúszkákon. Vasiceknél próbáld ki k-t és r₀-t: az ár nem változik. CIR-nél α és r₀ a volatilitás szintjén keresztül hat. A görbék apró töréseit a fa diszkrétsége okozza: ahogy a paraméter változik, egy-egy csomópont átkerül a lehívási tartomány egyik oldaláról a másikra.');
    let model = 'vas';
    const sA = slider(f.ctr, { label: 'k / α', min: 0.001, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'θ / β', min: 0.01, max: 0.5, step: 0.01, value: 0.09, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.12, step: 0.0005, value: 0.01, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.01, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const sK = slider(f.ctr, { label: 'K (kötési kamat)', min: 0.03, max: 0.06, step: 0.001, value: 0.043, format: p1 }, upd);
    modeButtons(f, ['Vasicek', 'CIR'], i => { model = i ? 'cir' : 'vas'; const d = i ? PC : PV; sA.value = i ? d.a : d.k; sB.value = i ? d.b : d.th; sS.value = d.s; sR.value = d.r; upd(); });
    const [Lp, Rp] = twin(f);
    const par = (a, b, s, r) => model === 'vas' ? { k: a, th: b, s, r } : { a, b, s, r };
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r = sR.value, K = sK.value, sMax = model === 'vas' ? 0.03 : 0.12;
      const bs = [], es = []; for (let q = 1; q <= 24; q++) { const sv = sMax * q / 24, T = buildTree(model, par(a, b, sv, r), { K }); bs.push([sv, T.price]); es.push([sv, T.euro]); }
      const T0 = buildTree(model, par(a, b, Math.min(s, sMax), r), { K });
      const bk = [], ek = []; for (let q = 0; q <= 30; q++) { const kk = 0.03 + 0.001 * q, T = buildTree(model, par(a, b, s, r), { K: kk }); bk.push([kk, T.price]); ek.push([kk, T.euro]); }
      const ymax = Math.max(...bs.map(q => q[1])) * 1.1 + 0.002, ymk = Math.max(...bk.map(q => q[1])) * 1.1 + 0.002;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, sMax], label: 'σ', format: p1, ticks: 6 }, y: { domain: [0, ymax], label: 'ár (1 névértékre)', format: n3 },
        legend: [{ label: 'bermudai', color: C4 }, { label: 'európai', color: C1 }],
        series: [{ type: 'line', data: es, color: C1, width: 2 }, { type: 'line', data: bs, color: C4, width: 2.4 }, { type: 'points', data: [[Math.min(s, sMax), T0.price]], color: C4, r: 6 }],
        tooltip: q => `σ = ${p2(q[0])}: ${n4(q[1])}` });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.03, 0.06], label: 'K (kötési kamat)', format: p1, ticks: 6 }, y: { domain: [0, ymk], label: 'ár (1 névértékre)', format: n3 },
        legend: [{ label: 'bermudai', color: C4 }, { label: 'európai', color: C1 }],
        series: [{ type: 'line', data: ek, color: C1, width: 2 }, { type: 'line', data: bk, color: C4, width: 2.4 }, { type: 'points', data: [[K, T0.price]], color: C4, r: 6 }],
        tooltip: q => `K = ${p2(q[0])}: ${n4(q[1])}` });
      const base = buildTree(model, model === 'vas' ? PV : PC, { K });
      f.out.innerHTML = `<span>bermudai: <b>${n6(T0.price)}</b></span><span>európai: <b>${n6(T0.euro)}</b></span><span>min. valószínűség: <b>${n3(T0.minp)}</b></span><span>alap (István paraméterei, ugyanezzel a K-val): <b>${n6(base.price)}</b></span>`;
      const T1 = buildTree(model, par(a * 1.5, b, s, r), { K }), T2 = buildTree(model, par(a, b, s, r + 0.01), { K }), T3 = buildTree(model, par(a, b, s * 1.1, r), { K });
      explain(f.calc, null, [
        [`Az aktuális paraméterekkel (${model === 'vas' ? 'Vasicek' : 'CIR'}, K = ${p1(K)}) az ár:`, String.raw`V^{\text{berm}} = ${F(T0.price, 6)}, \qquad V^{\text{eur}} = ${F(T0.euro, 6)}`],
        [`${model === 'vas' ? 'k' : 'α'} 50%-os növelése és r₀ 1 százalékpontos emelése:`, String.raw`V(${model === 'vas' ? 'k' : '\\alpha'}\cdot 1{,}5) = ${F(T1.price, 6)}, \qquad V(r_0 + 1\%) = ${F(T2.price, 6)}`],
        [model === 'vas' ? 'Vasiceknél mindkettő ugyanaz, mint az alapár: k és r₀ csak a középső pályát tolja el, amit az illesztett φ visszaállít.' : 'CIR-nél mindkettő változtat az áron: magasabb kamatszint mellett nagyobb a σ√r volatilitás, ami az opciót drágítja.', String.raw`\Delta V = ${F(T1.price - T0.price, 6)}, \qquad ${F(T2.price - T0.price, 6)}`],
        ['A volatilitás 10%-os emelése (vega): ez a legfontosabb paraméter.', String.raw`V(\sigma\cdot 1{,}1) - V = ${F(T3.price, 6)} - ${F(T0.price, 6)} = ${F(T3.price - T0.price, 6)}`],
      ]);
    }
    const p0x = pct(0);
    upd();
  }

  KT.topics['kamat/fa'] = {
    glossary: {
      defs: {
        pu: ['p_u, p_m, p_d', 'Elágazási valószínűségek (fel, közép, le).'], e: ['e', 'A feltételes várható érték eltérése a középső gyermek csomóponttól.'], V: ['V', 'Az állapotváltozó egy lépés alatti feltételes szórása.'], dx: ['Δx', 'A fa lépésköze: √3·V.'],
        Q: ['Q_{i,j}', 'Arrow–Debreu-ár: 1-et fizet, ha az i-edik lépésben a fa a j csomópontban van.'], phi: ['φ_i', 'Az i-edik szint eltolása, amely a fát a mai görbéhez illeszti.'], r: ['r_{i,j}', 'A csomópont rövid kamata: R(x) + φ_i.'], x: ['x_{i,j}', 'Az állapotváltozó a csomópontban.'],
        M: ['M', 'Feltételes várható érték egy lépés múlva.'], P: ['P(0, t)', 'Mai zérókupon-ár (diszkontfaktor).'], IRS: ['IRS', 'A payer swap értéke: 1 − P(t,7) − K·ΣP(t, T_k).'], K: ['K', 'Kötési (fix) kamat: 4,3%.'], Vij: ['V_{i,j}', 'Az opció értéke a csomópontban.'],
        th: ['θ', 'Visszahúzási sebesség (Vasicek).'], sig: ['σ', 'Volatilitás-paraméter.'], al: ['α', 'A CIR-sodrás konstans tagja.'], be: ['β', 'Visszahúzási sebesség (CIR).'], dt: ['Δt', 'Időlépés: 0,5 év.'], c: ['c_i', 'A középső csomópont pályája.'],
      },
      symbols: [
        [String.raw`p_(?:[umd]|\{[umd]\})(?![A-Za-z])`, 'pu'], [String.raw`p_\{u,d\}`, 'pu'], [String.raw`\\Delta x`, 'dx'], [String.raw`Q_\{[^{}]*\}`, 'Q'], [String.raw`\\varphi(?:_[i0-9]|_\{[i0-9]+\})?`, 'phi'], [String.raw`(?<![A-Za-z\\{_])r_\{[^{}]*\}`, 'r'], [String.raw`(?<![A-Za-z\\{_])x_\{[^{}]*\}`, 'x'],
        [String.raw`\\mathrm\{IRS\}(?:_\{[^{}]*\})?`, 'IRS'], [String.raw`(?<![A-Za-z\\{_])V_\{[^{}]*\}`, 'Vij'], [String.raw`\\theta(?![A-Za-z])`, 'th'], [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\beta(?![A-Za-z])`, 'be'], [String.raw`\\Delta t`, 'dt'],
        [String.raw`(?<![A-Za-z\\{_])c_(?:i|\{i(?:\+1)?\})`, 'c'],
      ],
      terms: [
        ['trinomiális', 'Trinomiális fa', 'Minden csomópontból három ág indul; az első két momentumot illeszti.'], ['rekombináló', 'Rekombináló fa', 'A fel-le és le-fel ugyanoda vezet, így a csomópontok száma lineárisan nő.'], ['Arrow–Debreu', 'Arrow–Debreu-ár', 'Egy adott csomópontban 1-et fizető elemi értékpapír mai ára.'],
        ['előre indukció', 'Előre indukció', 'Arrow–Debreu-árak számolása a gyökértől kifelé; ezzel illesztjük a fát.'], ['visszafelé indukció', 'Visszafelé indukció', 'Értékelés a lejárattól a gyökér felé, várható értékkel és diszkontálással.'], ['bermudai', 'Bermudai opció', 'Több előre rögzített napon (egyszer) lehívható opció.'],
        ['payer swaption', 'Payer swaption', 'Jog fix kamat fizetésére és változó kapására egy kamatcserében.'], ['lehívási határ', 'Lehívási határ', 'A kamatszint, amely fölött egy lehívási napon érdemes lehívni.'], ['kritikus kamat', 'Kritikus kamat', 'A lehívási határ értéke egy adott lehívási napon.'],
        ['coterminal', 'Coterminal swaption', 'Azonos végső lejáratú swaptionök; a bermudai swaption kalibrálásának eszközei.'], ['momentumillesztés', 'Momentumillesztés', 'A valószínűségeket úgy választjuk, hogy az egylépéses várható érték és szórásnégyzet a modellé legyen.'], ['ISDA', 'ISDA', 'A származékos keretszerződések szabványát adó szervezet.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizTree(c.querySelector('#viz-tree')); vizFit(c.querySelector('#viz-fit')); vizExer(c.querySelector('#viz-exer')); vizSens(c.querySelector('#viz-sens'));
      wireJumps(c);
    },
  };
})();
