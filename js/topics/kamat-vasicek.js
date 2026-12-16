/* Kamatlábmodellek · 2. fejezet: a Vasicek-modell és a Hull–White-féle illesztés. A tárgy jelölése: dr = (k − θr)dt + σdW
   (k/θ a hosszú távú átlag, θ a visszahúzás sebessége), ahogy a házi feladat sablonja (Kamatlab_Vasicek.xlsm) is használja.
   A feltételes eloszlás, az affin kötvényár-képlet levezetése, a hozamgörbe alakjai, a negatív kamat valószínűsége,
   az egyfaktoros fedezés és a mai görbéhez illesztett (eltolt) modell. Az alapértelmezett paraméterek a házi feladat
   paraméterlapjáról valók. A kifejtés, a példák és az ábrák sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));
  const bp = v => n1(v * 10000) + ' bp';

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- Vasicek: dr = (k − θr)dt + σdW ----------
  const V = {
    B: (th, t) => (1 - Math.exp(-th * t)) / th,
    A: (k, th, s, t) => { const B = V.B(th, t); return (B - t) * (k / th - s * s / (2 * th * th)) - s * s * B * B / (4 * th); },
    P: (k, th, s, r, t) => Math.exp(V.A(k, th, s, t) - V.B(th, t) * r),
    y: (k, th, s, r, t) => -Math.log(V.P(k, th, s, r, t)) / t,
    mean: (k, th, r, t) => r * Math.exp(-th * t) + k / th * (1 - Math.exp(-th * t)),
    sd: (th, s, t) => Math.sqrt(s * s / (2 * th) * (1 - Math.exp(-2 * th * t))),
    fwd: (k, th, s, r, t) => V.mean(k, th, r, t) - s * s * V.B(th, t) ** 2 / 2,
  };
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100), DT = 0.5;
  const mktF = t => FWD[Math.min(FWD.length - 1, Math.floor(t / DT + 1e-9))];
  function mktP(t) { let s = 0; for (let i = 0; i < FWD.length; i++) { const a = i * DT; if (t <= a) break; s += FWD[i] * (Math.min(t, a + DT) - a); } return Math.exp(-s); }

  const D0 = { k: 0.004, th: 0.09, s: 0.01, r: 0.045 };
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const HEDGE = (() => { const p1 = V.P(D0.k, D0.th, D0.s, D0.r, 1), p5 = V.P(D0.k, D0.th, D0.s, D0.r, 5), B1 = V.B(D0.th, 1), B5 = V.B(D0.th, 5), h = B5 * p5 / (B1 * p1);
    return { p1, p5, B1, B5, h, cash: 100 * (h * p1 - p5) }; })();
  const DEALS = {
    hedge: { w: 920, h: 290, aria: 'Egyfaktoros fedezés: 5 éves zérókupon fedezése 1 éves zérókuponnal',
      nodes: { D: party(460, 70, 'Treasury-desk', 'vett 5 éves zérókupon, 100', 'me', 230), M: party(400, 235, 'Kötvénypiac', '1 éves zérókupon', 'mkt', 200), B: party(800, 235, 'Bank', 'egynapos betét, r(t)', 'bank', 200), S: party(130, 70, 'Eladó', '5 éves zérókupon', 'cp', 180) },
      edges: [{ from: 'D', to: 'S', label: `fizet ${n2(100 * HEDGE.p5)}`, color: 'c2', lane: -1 }, { from: 'S', to: 'D', label: '5 évben 100', color: 'c3', lane: -1 },
        { from: 'M', to: 'D', label: `kap ${n2(100 * HEDGE.h * HEDGE.p1)}`, color: 'c3', lane: -1 }, { from: 'D', to: 'M', label: `1 évben ${n2(100 * HEDGE.h)}`, color: 'c2', lane: -1 },
        { from: 'D', to: 'B', label: `betét ${n2(HEDGE.cash)}`, color: 'c1' }],
      caption: `Egyfaktoros (Vasicek) fedezés a házi feladat paramétereivel (k = 0,4%, θ = 9%, σ = 1%, r₀ = 4,5%). A desk 100 névértékű 5 éves zérókupon-kötvényt vesz ${n2(100 * HEDGE.p5)}-ért. A modellben minden kötvényár ugyanattól a rövid kamattól függ: ∂p/∂r = −B(τ)·p. Ezért a kockázat egy rövidebb kötvénnyel kioltható: h = B(5)p(0,5) / (B(1)p(0,1)) = ${n3(HEDGE.h)}-szoros, vagyis ${n2(100 * HEDGE.h)} névértékű 1 éves zérókupont ad el (short), ${n2(100 * HEDGE.h * HEDGE.p1)}-ért. A maradék ${n2(HEDGE.cash)}-et egynapos betétbe teszi, amelynek értéke nem érzékeny r-re. A fedezett portfólió értéke r kis változására nem változik; a görbe alakjának változására (amit az egyfaktoros modell nem ismer) viszont igen.` },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Kamatlábmodellek · 2. fejezet</p>
  <h1>A Vasicek-modell és a hozamgörbéhez illesztés</h1>
  <p class="hero-lead">Oldřich Vasicek 1977-es modelljében a rövid kamat egy rugóhoz kötött véletlen bolyongás: amilyen messze van a hosszú távú átlagtól, annál erősebben húzza vissza egy determinisztikus erő. A modell minden ára zárt képlettel számolható, a kamat normális eloszlású, és a teljes hozamgörbe egyetlen véletlen tényezőből adódik. Az eredeti modell a mai görbét csak közelítőleg adja vissza; egy időfüggő eltolással (Hull–White) pontosan illeszthető. Ezt használja a házi feladat fája is.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{dr = (k - \theta r)\,dt + \sigma\,dW^*} \qquad \htmlClass{c-prem}{p(t,T) = e^{A(\tau) - B(\tau)\,r(t)}} \qquad B(\tau) = \frac{1 - e^{-\theta\tau}}{\theta}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>átlaghoz visszahúzó rövid kamat (Ornstein–Uhlenbeck)</span><span><i class="c-prem-bg"></i>affin kötvényár, τ = T − t</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-dinamika"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 C 30 20, 50 36, 70 30 S 100 32, 112 32" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 32 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/><path d="M8 12 C 30 40, 50 28, 70 34 S 100 31, 112 32" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Dinamika</b><span>visszahúzás, eloszlás</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 24, 112 20" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 14 C 40 24, 70 26, 112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>2. Kötvényár, hozamgörbe</b><span>affin képlet</span></a></li>
    <li><a href="#c-fedezes"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="20" width="30" height="30" rx="4" stroke="currentColor" fill="none" opacity=".6"/><rect x="76" y="14" width="30" height="36" rx="4" stroke="var(--hero-accent)" fill="none" stroke-width="2"/><path d="M48 34 H72" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>3. Fedezés</b><span>egyfaktoros arány</span></a></li>
    <li><a href="#c-hw"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/></svg><b>4. Hull–White-illesztés</b><span>φ(t) eltolás</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-dinamika">Dinamika</a><a href="#c-arazas">Kötvényár</a><a href="#c-fedezes">Fedezés</a><a href="#c-hw">Hull–White</a><a href="#c-folyamat">A gyakorlatban</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. Az előzmények (zérókupon-ár, határidős kamat, hozamgörbe-egyenlet) az <a href="#/kamat/alapok">1. fejezetben</a> vannak; az Itô-formula a PFM <a href="#/pfm/wiener">6. fejezetében</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Átlaghoz visszahúzás</b><i>mean reversion</i><p>Ha a kamat a hosszú távú átlag fölött van, a várható változása negatív, ha alatta, pozitív. A kamatok hosszú távon nem „szöknek el”, mert a jegybank és a gazdaság visszahúzza őket; ezt a sodrás $k - \theta r$ alakja fejezi ki.</p></div>
  <div><b>Hosszú távú átlag</b><i>long-run mean</i><p>$b = k/\theta$: ahol a sodrás 0. A tárgy jelölésében a k egy „konstans tag”, az irodalomban gyakran $a(b - r)$ alakban írják, ahol $a = \theta$ és $b = k/\theta$.</p></div>
  <div><b>Visszahúzási sebesség, felezési idő</b><i>speed, half-life</i><p>θ megmondja, milyen gyorsan tűnik el egy eltérés: a várható eltérés $e^{-\theta t}$-szeresére csökken. A felezési idő $\ln 2/\theta$; θ = 9%-nál ez 7,7 év.</p></div>
  <div><b>Ornstein–Uhlenbeck-folyamat</b><i>OU process</i><p>A $dX = -\theta X\,dt + \sigma\,dW$ folyamat: egy rugóhoz kötött Brown-mozgás. A Vasicek-kamat egy eltolt OU-folyamat. Gauss-folyamat: minden időpontban normális eloszlású.</p></div>
  <div><b>Feltételes eloszlás</b><i>conditional distribution</i><p>A kamat eloszlása t-ben, ha s-ben ismerjük az értékét. Vasiceknél normális, ezért egyetlen várható értékkel és szórással leírható; a házi feladat fája éppen ezt a két számot illeszti lépésenként.</p></div>
  <div><b>Stacionárius eloszlás</b><i>stationary distribution</i><p>Hosszú idő után a kezdőpont „elfelejtődik”, és a kamat eloszlása $N(k/\theta, \sigma^2/(2\theta))$ lesz. Ez a modell szerinti „tipikus” kamatsáv.</p></div>
  <div><b>Affin modell</b><i>affine term structure</i><p>A kötvényár logaritmusa a rövid kamat lineáris függvénye: $\ln p = A - Br$. Akkor van így, ha a sodrás és a szórásnégyzet r-ben lineáris; Vasicek és CIR ilyen.</p></div>
  <div><b>Kockázat piaci ára</b><i>market price of risk, λ</i><p>Az a többlethozam egységnyi kamatkockázatra, amit a befektetők a hosszabb kötvényekért elvárnak. A valós (P) és a kockázatsemleges ($P^*$) dinamika sodrása ennyiben tér el: $k^* = k - \lambda\sigma$.</p></div>
  <div><b>Kamatérzékenység, B(τ)</b><i>duration-szerű mérték</i><p>$-\partial\ln p/\partial r = B(\tau)$: mennyivel változik a kötvény log-ára, ha a rövid kamat 1 egységgel nő. Visszahúzás miatt $B(\tau) \lt \tau$: a hosszú kamatok kevésbé mozognak, mint a rövid.</p></div>
  <div><b>Illesztés (kalibráció) a görbéhez</b><i>fitting the initial curve</i><p>Az alapmodell három paraméterrel nem tud egy tetszőleges mai hozamgörbét visszaadni. Egy időfüggő tag ($\varphi(t)$) hozzáadásával pontosan illeszthető: ez a Hull–White- (vagy „Vasicek++”) modell.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Leonard Ornstein és George Uhlenbeck 1930-ban egy súrlódásos közegben mozgó részecske sebességére írták fel a róluk elnevezett folyamatot. Oldřich Vasicek, a cseh származású, a Wells Fargónál és később a KMV-nél dolgozó kutató 1977-ben ezt alkalmazta a rövid kamatra („An equilibrium characterization of the term structure”), és megmutatta, hogy arbitrázsmentesség mellett minden kötvényár a kockázat piaci árán keresztül egyetlen egyenletből következik. A modell hiányosságát, hogy a kamat negatív is lehet, sokáig súlyos hibának tartották; 2014 után, a negatív euróhozamok korában éppen ez lett az előnye.</p>
<p>John Hull és Alan White 1990-ben időfüggővé tették a sodrást, hogy a modell pontosan visszaadja a piaci hozamgörbét, és 1994-ben megadták a róluk elnevezett trinomiális fát. Damiano Brigo és Fabio Mercurio a 2000-es évek elején mutatták meg, hogy bármely egyfaktoros modell determinisztikus eltolással ($r = x + \varphi$) illeszthető („Vasicek++”, „CIR++”); a tárgy 10. előadása és a házi feladat fája ezt a megközelítést követi.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Rugó a Brown-mozgáson</strong><p>A visszahúzás korlátozza a kamat szórását: hosszú távon $\sigma/\sqrt{2\theta}$ marad, nem nő korlátlanul. Ezért nem esik a hozamgörbe a végtelenbe, mint a $dr = \sigma\,dW$ modellben.</p></div>
  <div class="tile t2"><strong>Egy tényező, egy fedezőeszköz</strong><p>Minden kötvény ugyanattól a rövid kamattól függ, ezért bármely kötvény kamatkockázata egyetlen másikkal kioltható. Ez egyszerű, de túl erős állítás: a valóságban a görbe dőlése és görbülete is külön mozog.</p></div>
  <div class="tile t3"><strong>Illesztés után a sodrás eltűnik</strong><p>Ha a modellt a mai görbéhez illesztjük, a k és az $r_0$ hatása teljesen elnyelődik a $\varphi(t)$ eltolásban. A származékos árakat csak θ és σ befolyásolja; a házi feladat érzékenységvizsgálata ezt mutatja.</p></div>
</div>

<details class="derive"><summary>Levezetés: a Vasicek-egyenlet megoldása és a feltételes eloszlás</summary>
<p><b>1. Integráló tényező.</b> Az Itô-formula a $e^{\theta t}r(t)$ szorzatra: $d(e^{\theta t}r) = e^{\theta t}(\theta r\,dt + dr) = e^{\theta t}(k\,dt + \sigma\,dW)$. A sodrás r-es tagja kiesik.</p>
<p><b>2. Integrálás s-től t-ig</b> és $e^{-\theta t}$-vel szorozva:</p>
$$r(t) = r(s)e^{-\theta(t-s)} + \frac{k}{\theta}\big(1 - e^{-\theta(t-s)}\big) + \sigma\int_s^te^{-\theta(t-u)}\,dW(u)$$
<p><b>3. Eloszlás.</b> Az utolsó tag egy determinisztikus függvény Itô-integrálja, tehát normális, 0 várható értékű, és az Itô-izometria szerint szórásnégyzete $\sigma^2\int_s^te^{-2\theta(t-u)}du$:</p>
$$\mathbb{E}[r(t)\mid r(s)] = r(s)e^{-\theta\Delta} + \frac{k}{\theta}\big(1 - e^{-\theta\Delta}\big), \qquad \mathrm{Var}[r(t)\mid r(s)] = \frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta\Delta}\big), \quad \Delta = t - s$$
<p>Ezek pontosan a házi feladat sablonjának „konstans különbség” és „feltételes szórás” cellái: $\frac{k}{\theta}(1 - e^{-\theta\Delta t})$ és $\sqrt{\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta t})}$.</p>
<p><b>4. Határeset.</b> $t \to \infty$ mellett $r(t) \to N\big(\frac{k}{\theta}, \frac{\sigma^2}{2\theta}\big)$: a stacionárius eloszlás. A negatív kamat valószínűsége ekkor $\Phi\big(-\frac{k/\theta}{\sigma/\sqrt{2\theta}}\big)$, amely sosem 0.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A rövid kamat egyetlen Wiener-folyamattól függ.</b> Ebből jön, hogy minden lejárat kamata tökéletesen korrelált, és hogy egyetlen kötvénnyel bármelyik fedezhető. A valódi hozamgörbe-mozgásoknak legalább három fő komponense van (szint, meredekség, görbület); ezek leírásához többfaktoros modell kell (4. fejezet).</p>
<p><b>2. A volatilitás állandó, és nem függ a kamatszinttől.</b> Ezért normális az eloszlás, és ezért van zárt képlet. A valóságban magas kamatnál a kamatok ingadozása is nagyobb; ezt a CIR-modell (3. fejezet) $\sigma\sqrt{r}$ volatilitása fogja meg.</p>
<p><b>3. A sodrás r-ben lineáris ($k - \theta r$).</b> Ettől affin a modell: a kötvényár exponense r-ben lineáris, és A, B közönséges differenciálegyenletekből jön. Nemlineáris sodrásnál a hozamgörbe-egyenletet numerikusan kell megoldani.</p>
<p><b>4. A kockázat piaci ára állandó (vagy a sodrásba olvasztható).</b> Így a kockázatsemleges dinamika is Vasicek-típusú, csak más k-val. Ha a kockázati prémium időben vagy a kamatszinttel változik, a valós és a kockázatsemleges paraméterek eltérnek; az árazáshoz a kockázatsemlegeseket kell a piaci árakhoz kalibrálni.</p>
<p><b>5. A kamat negatív is lehet.</b> A normális eloszlás miatt minden szintre van pozitív valószínűség. Ez 2014 előtt hiba volt, ma inkább előny; de nagyon alacsony kamatszintnél a modell túl sok valószínűséget ad a mélyen negatív kamatoknak.</p>
<p><b>6. A Hull–White-illesztésnél φ(t) determinisztikus.</b> Az eltolás a mai görbét pontosan visszaadja, de a jövőbeli görbék alakját nem javítja: ha holnap újra illesztünk, más φ adódik. Az illesztett modell paramétereit ezért naponta újra kell kalibrálni.</p>
</div>
</section>

<section class="sec" id="c-dinamika">
<h2><span class="num">1</span>A kamat dinamikája és eloszlása</h2>
<p>A megoldás három tag összege: a kezdeti eltérés exponenciálisan elhalványuló nyoma, a hosszú távú átlag felé haladó determinisztikus pálya, és egy normális zaj, amelynek szórása eleinte $\sigma\sqrt{t}$-ként nő, majd a $\sigma/\sqrt{2\theta}$ szinten megáll. A házi feladat paramétereivel (k = 0,4%, θ = 9%, σ = 1%) a hosszú távú átlag 4,44%, a stacionárius szórás 2,36 százalékpont.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Feltételes várható érték</span>$$m(t) = r_0e^{-\theta t} + \frac{k}{\theta}\big(1 - e^{-\theta t}\big)$$<p>Exponenciálisan közelít a $k/\theta$ átlaghoz.</p></div>
  <div class="fcard"><span class="flabel">Feltételes szórásnégyzet</span>$$v(t) = \frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta t}\big)$$<p>Kis t-re $\approx \sigma^2t$ (Brown-mozgás), nagy t-re $\sigma^2/(2\theta)$.</p></div>
  <div class="fcard"><span class="flabel">Negatív kamat valószínűsége</span>$$P^*\big(r(t) \lt 0\big) = \Phi\Big(-\frac{m(t)}{\sqrt{v(t)}}\Big)$$<p>Az átlag és a szórás arányán múlik: 4,44% / 2,36% esetén hosszú távon kb. 3%.</p></div>
</div>
<div class="viz" id="viz-paths"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">2</span>Zárt kötvényár és a hozamgörbe alakja</h2>
<p>A hozamgörbe-egyenletet (1. fejezet) $p = e^{A(\tau) - B(\tau)r}$ alakban keresve, ahol $\tau = T - t$, az r-ben lineáris és a konstans tagok külön-külön eltűnnek. Két közönséges differenciálegyenletet kapunk; mindkettő zárt alakban megoldható.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">B(τ)</span>$$B'(\tau) = 1 - \theta B, \quad B(0) = 0 \;\Rightarrow\; B(\tau) = \frac{1 - e^{-\theta\tau}}{\theta}$$<p>A rövid kamat „hatásának hossza”: $\tau$-nál rövidebb, mert az eltérés visszahúzódik.</p></div>
  <div class="fcard"><span class="flabel">A(τ)</span>$$A(\tau) = \Big(\frac{k}{\theta} - \frac{\sigma^2}{2\theta^2}\Big)\big(B(\tau) - \tau\big) - \frac{\sigma^2B(\tau)^2}{4\theta}$$<p>Az átlag felé haladás és a konvexitás (σ²-es tagok) hatása.</p></div>
  <div class="fcard"><span class="flabel">Hozam és határidős kamat</span>$$y(0,T) = \frac{B(T)r_0 - A(T)}{T}, \qquad f(0,T) = m(T) - \frac{\sigma^2}{2}B(T)^2$$<p>A modell határidős kamata a várható rövid kamat, mínusz a konvexitási korrekció.</p></div>
  <div class="fcard"><span class="flabel">Hosszú hozam</span>$$y_\infty = \lim_{T\to\infty}y(0,T) = \frac{k}{\theta} - \frac{\sigma^2}{2\theta^2}$$<p>A görbe alakja $r_0$ és $y_\infty$ viszonyán múlik: emelkedő, csökkenő vagy púpos.</p></div>
</div>
<details class="derive"><summary>Levezetés: A(τ) és B(τ) a hozamgörbe-egyenletből</summary>
<p><b>1. Behelyettesítés.</b> τ-ban felírva a PDE $-F_\tau + (k - \theta r)F_r + \tfrac{1}{2}\sigma^2F_{rr} - rF = 0$. $F = e^{A - Br}$ esetén $F_r = -BF$, $F_{rr} = B^2F$, $F_\tau = (A' - B'r)F$. F-fel osztva:</p>
$$-A' + B'r - (k - \theta r)B + \tfrac{1}{2}\sigma^2B^2 - r = 0$$
<p><b>2. Az r együtthatója</b> minden r-re 0: $B' + \theta B - 1 = 0$, $B(0) = 0$ (mert $p(T,T) = 1$). Megoldás: $B(\tau) = (1 - e^{-\theta\tau})/\theta$.</p>
<p><b>3. A konstans tag:</b> $A' = -kB + \tfrac{1}{2}\sigma^2B^2$, $A(0) = 0$. Integráljuk: $\int_0^\tau B = \frac{\tau - B}{\theta}$, és mivel $1 - e^{-2\theta\tau} = \theta B(2 - \theta B)$, $\int_0^\tau B^2 = \frac{\tau - B - \theta B^2/2}{\theta^2}$. Így</p>
$$A(\tau) = -\frac{k}{\theta}(\tau - B) + \frac{\sigma^2}{2\theta^2}\Big(\tau - B - \frac{\theta B^2}{2}\Big) = \Big(\frac{k}{\theta} - \frac{\sigma^2}{2\theta^2}\Big)(B - \tau) - \frac{\sigma^2B^2}{4\theta}$$
<p><b>4. Ellenőrzés a várható értékkel.</b> $\int_0^Tr$ normális (lineáris függvénye a Gauss-folyamatnak), várható értéke $\frac{k}{\theta}T + (r_0 - \frac{k}{\theta})B(T)$, és a lognormális képlet ugyanezt az $A - Br_0$ exponenst adja.</p>
</details>
<div class="viz" id="viz-yield"></div>
</section>

<section class="sec" id="c-fedezes">
<h2><span class="num">3</span>Egyfaktoros fedezés</h2>
<p>A modellben minden kötvény ára a rövid kamat függvénye: $\frac{\partial p(t,T)}{\partial r} = -B(T - t)\,p(t,T)$. Ezért két kötvényből össze lehet rakni egy portfóliót, amelynek az értéke r kis változására nem reagál. A Black–Scholes delta-fedezésének kamatos megfelelője ez; a különbség, hogy a „mögöttes” (a rövid kamat) nem kereskedett eszköz, így a fedezéshez egy másik kötvényt használunk.</p>
<div class="deal" data-deal="hedge"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fedezési arány</span>$$h = \frac{B(T_2)\,p(0,T_2)}{B(T_1)\,p(0,T_1)}$$<p>Ennyi darab $T_1$ lejáratú kötvényt kell eladni egy $T_2$ lejáratú megvett kötvény mellé.</p></div>
  <div class="fcard"><span class="flabel">Kockázat piaci ára</span>$$\frac{\mu_p - r}{\sigma_p} = \lambda \quad \text{minden lejáratra}$$<p>Mivel a fedezett portfólió kockázatmentes, csak r-et hozhat: minden kötvény egységnyi kockázatra jutó többlethozama ugyanannyi.</p></div>
</div>
</section>

<section class="sec" id="c-hw">
<h2><span class="num">4</span>Illesztés a mai görbéhez: Hull–White és az eltolt modell</h2>
<p>Három paraméterrel ($k$, $\theta$, σ) és $r_0$-lal nem lehet visszaadni egy 15 pontból álló határidős görbét. A megoldás egy determinisztikus eltolás: $r(t) = x(t) + \varphi(t)$, ahol x Vasicek-folyamat, és $\varphi(t)$-t úgy választjuk, hogy a modell zérókupon-árai minden lejáratra egyezzenek a piacival. Ez ekvivalens a Hull–White-modellel, amelyben a sodrás időfüggő: $dr = (\vartheta(t) - \theta r)\,dt + \sigma\,dW$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Az illesztett eltolás</span>$$\varphi(t) = f^M(0,t) - f^x(0,t) = f^M(0,t) - m(t) + \frac{\sigma^2}{2}B(t)^2$$<p>$f^M$ a piaci, $f^x$ a Vasicek-folyamat határidős görbéje. A fában ugyanezt numerikusan, Arrow–Debreu-árakkal számoljuk (5. fejezet).</p></div>
  <div class="fcard"><span class="flabel">Mitől függ az illesztett modell?</span>$$r(t) - \mathbb{E}^*r(t) = \sigma\int_0^te^{-\theta(t-u)}\,dW(u)$$<p>A kamat eltérése a várhatótól csak θ-tól és σ-tól függ; k és $r_0$ csak a várható pályát tolja el, amit φ visszaállít. Ezért nem érzékenyek rájuk az illesztett árak.</p></div>
  <div class="fcard"><span class="flabel">Hull–White sodrása</span>$$\vartheta(t) = \partial_tf^M(0,t) + \theta f^M(0,t) + \frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta t}\big)$$<p>A piaci határidős görbe meredeksége és szintje határozza meg a sodrást.</p></div>
</div>
<div class="viz" id="viz-hw"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>Hogyan használja egy kamatderivatív-desk a modellt?</h2>
<ol class="steps">
  <li><span class="who">Piaci adatok</span><b>Görbeépítés.</b> Reggel a jegyzett betéti, határidős és swapkamatokból felépítik a diszkont- és a határidős görbét (a házi feladatban ezt a megadott $f(0,t)$ helyettesíti).</li>
  <li><span class="who">Kvant</span><b>θ rögzítése.</b> A visszahúzási sebességet gyakran nem kalibrálják naponta, hanem történeti becslésből vagy a desk konvenciójából rögzítik (például 1–5%), mert a swaptionárak nem határozzák meg stabilan.</li>
  <li><span class="who">Kvant</span><b>σ kalibrálása.</b> A volatilitást úgy állítják be, hogy a modell visszaadja a piacon jegyzett, az árazandó termékhez illő (például ugyanakkor lejáró, „coterminal”) európai swaptionök árát.</li>
  <li><span class="who">Árazó rendszer</span><b>Illesztés és árazás.</b> A φ eltolással a modellt a mai görbéhez illesztik, majd felépítik a trinomiális fát, és visszafelé indukcióval árazzák a bermudai vagy visszahívható termékeket.</li>
  <li><span class="who">Kockázatkezelés</span><b>Érzékenységek.</b> A görbét bázispontonként eltolják, a volatilitást megemelik, és újraárazzák a portfóliót: így kapják a delta (DV01) és a vega kockázatot, amelyet swapokkal és swaptionökkel fedeznek.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A hosszú távú átlag k.</b><p class="ok">✓ A tárgy jelölésében a hosszú távú átlag $k/\theta$; a k csak a sodrás konstans tagja. $a(b - r)$ írásmódban $a = \theta$, $b = k/\theta$.</p></div>
  <div class="bad"><b>✗ A kamat szórása a lejárat gyökével nő, mint a Brown-mozgásé.</b><p class="ok">✓ Csak rövid távon. A visszahúzás miatt a szórás a $\sigma/\sqrt{2\theta}$ szintnél megáll.</p></div>
  <div class="bad"><b>✗ A hosszú hozam egyenlő a hosszú távú átlaggal.</b><p class="ok">✓ $y_\infty = k/\theta - \sigma^2/(2\theta^2)$: a konvexitás lejjebb húzza. A példában 4,44% helyett 3,83%.</p></div>
  <div class="bad"><b>✗ A Vasicek-modell bármilyen mai hozamgörbét visszaad.</b><p class="ok">✓ Csak monoton vagy egyszer púpos görbét, és azt sem pontosan; tetszőleges görbéhez időfüggő eltolás (Hull–White) kell.</p></div>
  <div class="bad"><b>✗ Az illesztett modellben a k és az r₀ fontos paraméter.</b><p class="ok">✓ Illesztés után nem befolyásolják az árakat: hatásukat φ elnyeli. Csak θ és σ számít (a házi feladat érzékenységvizsgálata ezt mutatja).</p></div>
  <div class="bad"><b>✗ A valós mérték szerinti becslés (idősorból) adja az árazási paramétereket.</b><p class="ok">✓ Az árazáshoz $P^*$-paraméterek kellenek; a kettő a kockázat piaci árában különbözik. A volatilitás azonos, a sodrás nem.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Oldd meg a $dr = (k - \theta r)dt + \sigma dW$ egyenletet! Mi a feltételes eloszlás?</summary>
<div class="ans">$r(t) = r(s)e^{-\theta\Delta} + \frac{k}{\theta}(1 - e^{-\theta\Delta}) + \sigma\int_s^te^{-\theta(t-u)}dW$; normális, várható érték $r(s)e^{-\theta\Delta} + \frac{k}{\theta}(1 - e^{-\theta\Delta})$, szórásnégyzet $\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta})$.</div></details>
<details><summary>Mi a stacionárius eloszlás és a felezési idő?</summary>
<div class="ans">$N(k/\theta, \sigma^2/(2\theta))$; felezési idő $\ln 2/\theta$.</div></details>
<details><summary>Vezesd le a Vasicek-kötvényárat!</summary>
<div class="ans">$p = e^{A - Br}$ a PDE-be: $B' = 1 - \theta B$, $A' = -kB + \frac{1}{2}\sigma^2B^2$; $B = (1 - e^{-\theta\tau})/\theta$, $A = (k/\theta - \sigma^2/(2\theta^2))(B - \tau) - \sigma^2B^2/(4\theta)$.</div></details>
<details><summary>Mi a hosszú lejáratú hozam a Vasicek-modellben, és milyen alakú lehet a görbe?</summary>
<div class="ans">$y_\infty = k/\theta - \sigma^2/(2\theta^2)$. Ha $r_0$ jóval alatta van, emelkedő; ha jóval fölötte, csökkenő; köztes $r_0$-nál púpos.</div></details>
<details><summary>Hogyan fedezel egy 5 éves zérókupont 1 évessel a Vasicek-modellben?</summary>
<div class="ans">$\partial p/\partial r = -Bp$, ezért $h = B(5)p(0,5)/(B(1)p(0,1))$ darab 1 éves kötvényt kell eladni egy 5 éves mellé.</div></details>
<details><summary>Hogyan illeszted a modellt a mai görbéhez, és miért nem függ utána az ár k-tól és $r_0$-tól?</summary>
<div class="ans">$r = x + \varphi$, $\varphi(t) = f^M(0,t) - f^x(0,t)$. Az illesztett kamat eloszlása a piaci görbe által meghatározott várható pálya körül θ és σ által meghatározott normális eltérés; k és $r_0$ csak x várható pályáját tolja, amit φ kompenzál.</div></details>
<details><summary>Mennyi a negatív kamat valószínűsége hosszú távon a házi feladat paramétereivel?</summary>
<div class="ans">$\Phi(-0{,}0444/0{,}0236) = \Phi(-1{,}89) \approx 3\%$.</div></details>
</div>
</section>
`;

  // ---------- 1. Pályák és eloszlás ----------
  function vizPaths(root) {
    const f = frame(root, 'Vasicek-pályák: visszahúzás és a szórás telítődése', 'Bal oldalon 30 szimulált pálya (pontos, normális lépésekkel), a feltételes várható érték (narancs) és a ±2 szórásos sáv (rózsaszín). Jobb oldalon a kamat eloszlása a választott t időpontban: 3000 szimuláció hisztogramja és a pontos normális sűrűség, a negatív tartomány valószínűségével.');
    const sK = slider(f.ctr, { label: 'k (konstans tag)', min: 0, max: 0.01, step: 0.0005, value: D0.k, format: p2 }, upd);
    const sTh = slider(f.ctr, { label: 'θ (visszahúzási sebesség)', min: 0.01, max: 1, step: 0.01, value: D0.th, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ (volatilitás)', min: 0.002, max: 0.03, step: 0.001, value: D0.s, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: -0.01, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált időpont t (év)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    let seed = 11; actionButton(f, 'Új pályák', () => { seed++; upd(); });
    const [L, R] = twin(f);
    function upd() {
      const k = sK.value, th = sTh.value, s = sS.value, r0 = sR.value, T = sT.value, H = 30, dt = 1 / 12, g = rng(77 + seed * 31);
      const em = Math.exp(-th * dt), sd1 = V.sd(th, s, dt), cd = k / th * (1 - em);
      const paths = []; for (let m = 0; m < 30; m++) { let r = r0; const p = [[0, r]]; for (let i = 1; i <= H * 12; i++) { r = r * em + cd + sd1 * normal(g); if (i % 2 === 0) p.push([i * dt, r]); } paths.push(p); }
      const mline = [], up = [], dn = []; for (let t = 0; t <= H + 1e-9; t += 0.25) { const m = V.mean(k, th, r0, t), sd = V.sd(th, s, t); mline.push([t, m]); up.push([t, m + 2 * sd]); dn.push([t, m - 2 * sd]); }
      const allv = paths.flatMap(p => p.map(q => q[1])).concat(up.map(q => q[1]), dn.map(q => q[1])), lo = Math.min(...allv), hi = Math.max(...allv);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, H], label: 't (év)', format: n0, ticks: 6 }, y: { domain: [lo - 0.003, hi + 0.003], label: 'r(t)', format: p1 },
        legend: [{ label: 'pályák', color: C1 }, { label: 'm(t)', color: C4 }, { label: '±2 szórás', color: C2 }, { label: 'k/θ', color: MUTED }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 40), width: 1, hover: false })).concat([{ type: 'hline', value: k / th, color: MUTED, dash: '3 4' }, { type: 'hline', value: 0, color: MUTED, width: 1, dash: '1 4' },
          { type: 'line', data: up, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: dn, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: mline, color: C4, width: 2.4 }, { type: 'vline', value: T, color: MUTED, dash: '2 4' }]),
        tooltip: p => `t = ${n1(p[0])}: ${p2(p[1])}` });
      const m = V.mean(k, th, r0, T), sd = V.sd(th, s, T), M = 3000, g2 = rng(900 + seed), xs = new Float64Array(M); for (let i = 0; i < M; i++) xs[i] = m + sd * normal(g2);
      const xlo = m - 4 * sd, xhi = m + 4 * sd, nb = 36, w = (xhi - xlo) / nb, cnt = new Array(nb).fill(0); xs.forEach(v => { const b = Math.floor((v - xlo) / w); if (b >= 0 && b < nb) cnt[b]++; });
      const pdf = []; for (let i = 0; i <= 120; i++) { const x = xlo + (xhi - xlo) * i / 120; pdf.push([x, normPdf((x - m) / sd) / sd]); }
      const ymax = Math.max(...pdf.map(q => q[1]), ...cnt.map(c => c / (M * w))) * 1.12;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [xlo, xhi], label: `r(${T})`, format: p1, ticks: 5 }, y: { domain: [0, ymax], label: 'sűrűség', format: n0 },
        legend: [{ label: 'szimuláció', color: C3 }, { label: 'N(m, v)', color: C1 }, { label: '0%', color: C2 }],
        series: cnt.map((c, i) => ({ type: 'segment', from: [xlo + (i + 0.5) * w, 0], to: [xlo + (i + 0.5) * w, c / (M * w)], color: fade(C3, 70), width: 6 })).concat([{ type: 'line', data: pdf, color: C1, width: 2.4 }, { type: 'vline', value: 0, color: C2, dash: '4 4' }]),
        tooltip: p => `r = ${p2(p[0])}` });
      const pneg = normCdf(-m / sd), stat = s / Math.sqrt(2 * th);
      f.out.innerHTML = `<span>k/θ = <b>${p2(k / th)}</b></span><span>m(${T}) = <b>${p2(m)}</b>, szórás <b>${p2(sd)}</b></span><span>P(r < 0) = <b>${p2(pneg)}</b></span><span>felezési idő <b>${n1(Math.LN2 / th)}</b> év</span>`;
      explain(f.calc, null, [
        ['A hosszú távú átlag és a stacionárius szórás:', String.raw`\frac{k}{\theta} = \frac{${F(k, 4)}}{${F(th, 2)}} = ${pTex(k / th, 2)}, \qquad \frac{\sigma}{\sqrt{2\theta}} = \frac{${F(s, 3)}}{\sqrt{${F(2 * th, 2)}}} = ${pTex(stat, 2)}`],
        [`A feltételes várható érték t = ${T} évnél (az r₀ = ${p2(r0)} eltérés ${p0(Math.exp(-th * T))}-a maradt meg):`, String.raw`m(${T}) = ${F(r0, 4)}\cdot e^{-${F(th, 2)}\cdot ${T}} + ${F(k / th, 4)}\big(1 - e^{-${F(th, 2)}\cdot ${T}}\big) = ${pTex(m, 3)}`],
        ['A feltételes szórás (a házi feladat sablonjának képlete, Δ = t):', String.raw`\sqrt{v(${T})} = \sqrt{\frac{${F(s, 3)}^2}{2\cdot ${F(th, 2)}}\big(1 - e^{-2\cdot ${F(th, 2)}\cdot ${T}}\big)} = ${pTex(sd, 3)} \quad (\sigma\sqrt{t} = ${pTex(s * Math.sqrt(T), 2)})`],
        ['A negatív kamat valószínűsége a normális eloszlásból:', String.raw`P^*\big(r(${T}) \lt 0\big) = \Phi\Big(-\frac{${F(m, 4)}}{${F(sd, 4)}}\Big) = \Phi(${F(-m / sd, 3)}) = ${pTex(pneg, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Hozamgörbe ----------
  function vizYield(root) {
    const f = frame(root, 'A Vasicek-hozamgörbe és a kamatérzékenység', 'Bal oldalon a modell hozamgörbéje y(0, T) (kék) és határidős görbéje f(0, T) (rózsaszín), 30 évig, a hosszú hozammal (szaggatott). Jobb oldalon a kamatérzékenység: B(T) (zöld) a T lejárathoz (szürke) képest. A visszahúzás miatt a hosszú kötvények a rövid kamatra kevésbé érzékenyek, mint amit a lejáratuk sugallna.');
    const sK = slider(f.ctr, { label: 'k', min: 0, max: 0.01, step: 0.0005, value: D0.k, format: p2 }, upd);
    const sTh = slider(f.ctr, { label: 'θ', min: 0.01, max: 1, step: 0.01, value: D0.th, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.03, step: 0.001, value: D0.s, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: -0.01, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált lejárat T', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const k = sK.value, th = sTh.value, s = sS.value, r0 = sR.value, T = sT.value;
      const ys = [], fs = []; for (let t = 0.1; t <= 30.001; t += 0.1) { ys.push([t, V.y(k, th, s, r0, t)]); fs.push([t, V.fwd(k, th, s, r0, t)]); }
      const yinf = k / th - s * s / (2 * th * th), all = ys.concat(fs).map(p => p[1]).concat([yinf, r0]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.15 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'lejárat T (év)', format: n0, ticks: 6 }, y: { domain: [lo - pad, hi + pad], label: 'kamatláb', format: p2 },
        legend: [{ label: 'y(0, T)', color: C1 }, { label: 'f(0, T)', color: C2 }, { label: 'y∞', color: MUTED }],
        series: [{ type: 'hline', value: yinf, color: MUTED, dash: '4 4' }, { type: 'line', data: fs, color: C2, width: 2, dash: '6 3' }, { type: 'line', data: ys, color: C1, width: 2.4 }, { type: 'points', data: [[T, V.y(k, th, s, r0, T)]], color: C4, r: 6 }],
        tooltip: p => `T = ${n1(p[0])}: ${p3(p[1])}` });
      const Bs = []; for (let t = 0; t <= 30.001; t += 0.25) Bs.push([t, V.B(th, t)]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'lejárat T (év)', format: n0, ticks: 6 }, y: { domain: [0, Math.min(30, Math.max(...Bs.map(p => p[1])) * 1.3 + 1)], label: '−∂ ln p / ∂r', format: n1 },
        legend: [{ label: 'B(T)', color: C3 }, { label: 'T (visszahúzás nélkül)', color: MUTED }, { label: '1/θ', color: C4 }],
        series: [{ type: 'line', data: [[0, 0], [30, 30]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'hline', value: 1 / th, color: C4, dash: '3 4' }, { type: 'line', data: Bs, color: C3, width: 2.4 }, { type: 'points', data: [[T, V.B(th, T)]], color: C4, r: 6 }],
        tooltip: p => `T = ${n1(p[0])}: ${n3(p[1])}` });
      const B = V.B(th, T), A = V.A(k, th, s, T), P = Math.exp(A - B * r0), y = -Math.log(P) / T;
      const yv = ys.map(p => p[1]), yEnd = yv[yv.length - 1], yMax = Math.max(...yv), yMin = Math.min(...yv), tol = 0.0002;
      const shape = yMax > Math.max(r0, yEnd) + tol ? 'púpos' : yMin < Math.min(r0, yEnd) - tol ? 'teknős (fordított púp)' : yEnd > r0 + tol ? 'emelkedő (normál)' : yEnd < r0 - tol ? 'csökkenő (inverz)' : 'közel lapos';
      const farNote = Math.abs(yEnd - yinf) > 0.005 ? ` A 30 éves hozam (${p2(yEnd)}) még messze van y∞-től: kis θ mellett a határérték csak nagyon hosszú lejáratnál érvényesül, de végül a konvexitás miatt a görbe oda tart.` : '';
      f.out.innerHTML = `<span>y∞ = <b>${p2(yinf)}</b></span><span>p(0, ${T}) = <b>${n4(P)}</b></span><span>y(0, ${T}) = <b>${p3(y)}</b></span><span>görbe: <b>${shape}</b></span>`;
      explain(f.calc, null, [
        ['A kamatérzékenység (az eltérés átlagos „élettartama”):', String.raw`B(${T}) = \frac{1 - e^{-${F(th, 2)}\cdot ${T}}}{${F(th, 2)}} = ${F(B, 4)} \quad (\text{vs. } T = ${T})`],
        ['Az A tag: az átlag felé haladás és a konvexitás.', String.raw`A(${T}) = \Big(${F(k / th, 5)} - \frac{${F(s, 3)}^2}{2\cdot ${F(th, 2)}^2}\Big)(${F(B, 3)} - ${T}) - \frac{${F(s, 3)}^2\cdot ${F(B, 3)}^2}{4\cdot ${F(th, 2)}} = ${F(A, 5)}`],
        ['A kötvényár és a hozam:', String.raw`p(0,${T}) = e^{${F(A, 5)} - ${F(B, 4)}\cdot ${F(r0, 4)}} = ${F(P, 5)}, \qquad y(0,${T}) = -\frac{\ln p}{${T}} = ${pTex(y, 3)}`],
        [`A hosszú hozam a hosszú távú átlag alatt van a konvexitás miatt. r₀ = ${p2(r0)}, y∞ = ${p2(yinf)}; a 0–30 éves szakaszon a görbe ${shape}.${farNote}`, String.raw`y_\infty = \frac{k}{\theta} - \frac{\sigma^2}{2\theta^2} = ${pTex(k / th, 3)} - ${pTex(s * s / (2 * th * th), 3)} = ${pTex(yinf, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Hull–White-illesztés ----------
  function vizHW(root) {
    const f = frame(root, 'Illesztés a mai görbéhez: az eltolás φ(t)', 'A házi feladat piaci határidős görbéje (kék lépcső) és a Vasicek-folyamat saját határidős görbéje f^x(0, t) (rózsaszín). A kettő különbsége az eltolás φ(t) (jobb oldalon, narancs). Az illesztett modell határidős görbéje (szaggatott) pontosan a piaci. Változtasd k-t vagy r₀-t: φ megváltozik, de az illesztett görbe és a kamat ingadozása nem.');
    const sK = slider(f.ctr, { label: 'k', min: 0, max: 0.01, step: 0.0005, value: D0.k, format: p2 }, upd);
    const sTh = slider(f.ctr, { label: 'θ', min: 0.01, max: 0.5, step: 0.01, value: D0.th, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.03, step: 0.001, value: D0.s, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'r₀ (x kezdőértéke)', min: 0, max: 0.1, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált időpont t', min: 0.25, max: 7.25, step: 0.5, value: 3.25, format: n2 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const k = sK.value, th = sTh.value, s = sS.value, r0 = sR.value, T = sT.value;
      const mk = [], fx = []; for (let t = 0; t <= 7.5 + 1e-9; t += 0.05) { mk.push([t, mktF(Math.min(t, 7.49))]); fx.push([t, V.fwd(k, th, s, r0, t)]); }
      const all = mk.concat(fx).map(p => p[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.2 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (év)', format: n0, ticks: 8 }, y: { domain: [lo - pad, hi + pad], label: 'határidős kamat', format: p2 },
        legend: [{ label: 'piaci f^M(0, t)', color: C1 }, { label: 'Vasicek f^x(0, t)', color: C2 }, { label: 'illesztett: x + φ', color: C3 }],
        series: [{ type: 'line', data: fx, color: C2, width: 2.2 }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'line', data: mk, color: C3, width: 1.6, dash: '4 4', hover: false }, { type: 'vline', value: T, color: C4, dash: '3 4' }],
        tooltip: p => `t = ${n2(p[0])}: ${p2(p[1])}` });
      const ph = mk.map((p, i) => [p[0], p[1] - fx[i][1]]), plo = Math.min(...ph.map(p => p[1]), 0), phi = Math.max(...ph.map(p => p[1]), 0), pp = (phi - plo) * 0.2 + 0.001;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (év)', format: n0, ticks: 8 }, y: { domain: [plo - pp, phi + pp], label: 'φ(t) eltolás', format: p1 },
        legend: [{ label: 'φ(t) = f^M − f^x', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: ph, color: C4, width: 2.4 }, { type: 'points', data: [[T, mktF(T) - V.fwd(k, th, s, r0, T)]], color: C4, r: 6 }],
        tooltip: p => `t = ${n2(p[0])}: ${p3(p[1])}` });
      const m = V.mean(k, th, r0, T), B = V.B(th, T), fxT = m - s * s * B * B / 2, fmT = mktF(T), phT = fmT - fxT, pM = mktP(T), sdT = V.sd(th, s, T);
      f.out.innerHTML = `<span>f^M(0, ${n2(T)}) = <b>${p2(fmT)}</b></span><span>f^x(0, ${n2(T)}) = <b>${p3(fxT)}</b></span><span>φ(${n2(T)}) = <b>${p3(phT)}</b></span><span>r(${n2(T)}) szórása: <b>${p3(sdT)}</b> (k-tól, r₀-tól független)</span>`;
      explain(f.calc, null, [
        ['A Vasicek-folyamat várható értéke t-ben:', String.raw`m(${F(T, 2)}) = ${F(r0, 4)}e^{-${F(th, 2)}\cdot ${F(T, 2)}} + ${F(k / th, 4)}\big(1 - e^{-${F(th, 2)}\cdot ${F(T, 2)}}\big) = ${pTex(m, 3)}`],
        ['A folyamat saját határidős kamata: a várható érték mínusz a konvexitási korrekció.', String.raw`f^x(0,${F(T, 2)}) = m - \frac{\sigma^2}{2}B^2 = ${pTex(m, 3)} - \frac{${F(s, 3)}^2}{2}\cdot ${F(B, 3)}^2 = ${pTex(fxT, 3)}`],
        ['Az eltolás: ennyit kell hozzáadni a folyamathoz, hogy a modell határidős kamata a piaci legyen.', String.raw`\varphi(${F(T, 2)}) = f^M - f^x = ${pTex(fmT, 2)} - ${pTex(fxT, 3)} = ${pTex(phT, 3)}`],
        [`Ellenőrzés: az illesztett modellben \\(p(0,t) = e^{-\\int_0^t\\varphi}\\cdot p^x(0,t)\\) pontosan a piaci diszkontfaktor (${n4(pM)}). A kamat ingadozása, \\(\\sqrt{v(t)}\\), csak θ-tól és σ-tól függ; ezért nem változnak az illesztett opcióárak, ha k-t vagy r₀-t mozgatod.`, String.raw`\sqrt{v(${F(T, 2)})} = \sqrt{\frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta t}\big)} = ${pTex(sdT, 3)}`],
      ]);
    }
    upd();
  }

  KT.topics['kamat/vasicek'] = {
    glossary: {
      defs: {
        k: ['k', 'A sodrás konstans tagja; k/θ a hosszú távú átlag.'], th: ['θ', 'Visszahúzási sebesség; ln 2/θ a felezési idő.'], sig: ['σ', 'A rövid kamat volatilitása (abszolút, kamatpontban).'], r: ['r(t)', 'Rövid kamat.'], W: ['W*', 'Wiener-folyamat a P* mérték alatt.'],
        B: ['B(τ)', '(1 − e^{−θτ})/θ: a log-kötvényár érzékenysége a rövid kamatra.'], A: ['A(τ)', 'A kötvényár exponensének konstans tagja.'], p: ['p(t, T)', 'Zérókupon-kötvény ára.'], tau: ['τ', 'Hátralévő futamidő: T − t.'],
        m: ['m(t)', 'A rövid kamat feltételes várható értéke.'], v: ['v(t)', 'A rövid kamat feltételes szórásnégyzete.'], yinf: ['y∞', 'Hosszú lejáratú hozam: k/θ − σ²/(2θ²).'], f: ['f(0, T)', 'Határidős kamat.'], fM: ['f^M', 'Piaci határidős görbe.'], fx: ['f^x', 'A Vasicek-folyamat saját határidős görbéje.'],
        phi: ['φ(t)', 'Determinisztikus eltolás, amely a modellt a mai görbéhez illeszti.'], vth: ['ϑ(t)', 'A Hull–White-modell időfüggő sodrása.'], x: ['x(t)', 'Az eltolás nélküli Vasicek-folyamat.'], h: ['h', 'Fedezési arány.'], lam: ['λ', 'A kockázat piaci ára.'], Phi: ['Φ', 'Standard normális eloszlásfüggvény.'],
        E: ['𝔼', 'Várható érték.'], Pst: ['P*', 'Kockázatsemleges mérték.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])k(?![A-Za-z_])`, 'k'], [String.raw`\\theta(?![A-Za-z_])`, 'th'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])r(?:\((?:t|s|0)\)|_0)`, 'r'], [String.raw`W\^\{?\*\}?`, 'W'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:\\tau|T|T_[12]|t)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])A\((?:\\tau|T)\)`, 'A'], [String.raw`(?<![A-Za-z\\{_])p\((?:t|0),\s*(?:T|t|T_[12])\)`, 'p'], [String.raw`\\tau(?![A-Za-z_])`, 'tau'],
        [String.raw`(?<![A-Za-z\\{_])m\(t\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])v\(t\)`, 'v'], [String.raw`y_\\infty`, 'yinf'], [String.raw`f\^M(?:\(0,t\))?`, 'fM'], [String.raw`f\^x(?:\(0,t\))?`, 'fx'], [String.raw`\\varphi(?:\(t\))?`, 'phi'], [String.raw`\\vartheta(?:\(t\))?`, 'vth'],
        [String.raw`(?<![A-Za-z\\{_])x\(t\)`, 'x'], [String.raw`\\lambda(?![A-Za-z_])`, 'lam'], [String.raw`\\Phi(?![A-Za-z_])`, 'Phi'], [String.raw`\\mathbb\{E\}(?:\^\{?\*\}?)?`, 'E'], [String.raw`P\^\{?\*\}?`, 'Pst'],
      ],
      terms: [
        ['átlaghoz visszahúz', 'Átlaghoz visszahúzás', 'A sodrás a hosszú távú átlag felé mutat, arányosan az eltéréssel.'], ['visszahúzás', 'Visszahúzás (mean reversion)', 'Az eltérés exponenciális eltűnése, θ sebességgel.'], ['felezési idő', 'Felezési idő', 'ln 2/θ: ennyi idő alatt feleződik a várható eltérés.'],
        ['Ornstein–Uhlenbeck', 'Ornstein–Uhlenbeck-folyamat', 'dX = −θX dt + σ dW: rugóhoz kötött Brown-mozgás.'], ['stacionárius', 'Stacionárius eloszlás', 'A hosszú távú eloszlás: N(k/θ, σ²/(2θ)).'], ['affin', 'Affin modell', 'A log-kötvényár a rövid kamat lineáris függvénye.'],
        ['Hull–White', 'Hull–White-modell', 'Időfüggő sodrású Vasicek-modell, amely a mai görbét pontosan visszaadja.'], ['kockázat piaci ára', 'Kockázat piaci ára', 'Egységnyi kockázatra jutó többlethozam; minden kötvényre azonos.'], ['konvexitás', 'Konvexitás', 'A Jensen-egyenlőtlenségből eredő korrekció: a volatilitás csökkenti a hozamokat.'],
        ['egyfaktoros', 'Egyfaktoros modell', 'Minden kamat egyetlen véletlen forrástól függ, ezért tökéletesen korreláltak.'], ['coterminal', 'Coterminal swaption', 'Azonos végső lejáratú swaptionök; a bermudai swaption kalibrálásának szokásos eszközei.'], ['Arrow–Debreu', 'Arrow–Debreu-ár', 'Egy adott állapotban 1-et fizető elemi értékpapír ára.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizPaths(c.querySelector('#viz-paths')); vizYield(c.querySelector('#viz-yield')); vizHW(c.querySelector('#viz-hw'));
      wireJumps(c);
    },
  };
})();
