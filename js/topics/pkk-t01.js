/* PKK · 1. tétel: kockázat és bizonytalanság, árfolyam és hozam mint sztochasztikus folyamat, GBM,
   jövőbeli árfolyam- és hozameloszlás, elméleti és empirikus eloszlás, több kockázati faktor, Cholesky-felbontás.
   Források: PKK szóbeli tételsor (2024), PKK képletgyűjtemény és fogalomgyűjtemény, PKK 2. előadás (portfólió VaR,
   MOL–OTP–Richter példa), Hull: Risk Management and Financial Institutions 9. fejezet (korrelációk). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, rng, normal, normInv, normCdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => n0(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const FT = v => F(Math.round(v), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  // hisztogram sűrűségként, lépcsős terület-adatsorral
  function histo(xs, lo, hi, bins) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0);
    xs.forEach(x => { const k = Math.floor((x - lo) / w); if (k >= 0 && k < bins) c[k]++; });
    const pts = []; c.forEach((n, k) => { const h = n / (xs.length * w); pts.push([lo + k * w, h], [lo + (k + 1) * w, h]); });
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) / (xs.length * w) };
  }
  const quant = (arr, p) => { const s = arr.slice().sort((a, b) => a - b); const i = Math.max(0, Math.min(s.length - 1, Math.floor(p * s.length))); return s[i]; };
  function cholesky(A) {
    const n = A.length, L = A.map(() => new Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 0)) : s / L[j][j];
    }
    return L;
  }
  const mTex = (M, d = 3) => String.raw`\begin{pmatrix}` + M.map(r => r.map(v => F(v, d)).join(' & ')).join(String.raw` \\ `) + String.raw`\end{pmatrix}`;

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    map: { w: 900, h: 190, aria: 'A kockázatmérés logikai modellje',
      nodes: { P: party(80, 80, 'Portfólió', 'termékek', 'me', 130), K: party(285, 80, 'Kockázati tényezők', 'árfolyam, hozam, kamat', 'mkt', 190),
        E: party(500, 80, 'Tényezők eloszlása', 'GBM, korrelációk', 'ccp', 170), V: party(700, 80, 'Pozíció P/L', 'eloszlás', 'bank', 130), R: party(850, 80, 'VaR, ES', '', 'me', 90) },
      edges: [{ from: 'P', to: 'K', label: 'leképezés', color: 'c1' }, { from: 'K', to: 'E', label: 'modellezés', color: 'c4' }, { from: 'E', to: 'V', label: 'újraértékelés', color: 'c3' }, { from: 'V', to: 'R', label: 'kvantilis', color: 'c2' }],
      notes: [{ x: 450, y: 172, text: 'ez a tétel a középső lépésről szól: hogyan írjuk le a kockázati tényezők jövőbeli eloszlását' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 1. tétel</p>
  <h1>Árfolyam mint véletlen folyamat: GBM és Cholesky</h1>
  <p class="hero-lead">Minden kockázatmérés azzal kezdődik, hogy leírjuk, hogyan mozoghat a jövőben egy árfolyam, egy kamat vagy egy devizaárfolyam. A tétel bemutatja, miért modellezzük az árfolyamot véletlen folyamatként, mit tud és mit nem a geometriai Brown-mozgás, mennyire hasonlít a valódi hozamok eloszlása a normálishoz, és hogyan szimulálunk egyszerre több, egymással korreláló kockázati tényezőt.</p>
  <div class="hero-formula">$$dS = \htmlClass{c-beta}{\mu}\, S\,dt + \htmlClass{c-prem}{\sigma}\, S\,dw \qquad x = L\,u,\;\; L L^{\top} = \Sigma$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>várható hozam (drift)</span><span><i class="c-prem-bg"></i>volatilitás: a véletlen rész nagysága</span></div>
  </div>
  <ol class="story">
    <li><a href="#t1-kockazat"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="34" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="34" y="39" text-anchor="middle" font-size="20" fill="currentColor">p</text><circle cx="86" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="5 4"/><text x="86" y="39" text-anchor="middle" font-size="20" fill="var(--hero-accent)">?</text></svg><b>1. Kockázat vagy bizonytalanság</b><span>Knight</span></a></li>
    <li><a href="#t1-folyamat"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 34 L30 38 L42 24 L54 30 L66 18 L78 26 L90 12 L104 20 L114 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 40 L20 44 L32 40 L46 50 L60 44 L74 52 L90 46 L114 54" stroke="currentColor" stroke-width="2" fill="none"/></svg><b>2. Árfolyamfolyamatok</b><span>ABM, GBM, visszahúzás</span></a></li>
    <li><a href="#t1-eloszlas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C24 56 28 8 44 8 C62 8 74 46 114 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H114" stroke="currentColor" stroke-width="2"/></svg><b>3. Jövőbeli eloszlás</b><span>Lognormális árfolyam</span></a></li>
    <li><a href="#t1-empiria"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C30 56 40 6 60 6 C80 6 90 56 112 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 50 C30 54 44 2 60 2 C76 2 90 54 112 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Elmélet és empíria</b><span>Vastag farkak</span></a></li>
    <li><a href="#t1-cholesky"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="20" cy="44" r="3"/><circle cx="34" cy="38" r="3"/><circle cx="46" cy="34" r="3"/><circle cx="58" cy="30" r="3"/><circle cx="70" cy="26" r="3"/><circle cx="84" cy="22" r="3"/><circle cx="98" cy="16" r="3"/></g><path d="M12 50 L108 10" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>5. Több tényező</b><span>Cholesky-felbontás</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t1-hatter">Elmélet</a><a href="#t1-kockazat">Kockázat</a><a href="#t1-folyamat">Folyamatok</a><a href="#t1-eloszlas">Jövőbeli eloszlás</a>
  <a href="#t1-empiria">Empirikus eloszlás</a><a href="#t1-cholesky">Cholesky</a><a href="#t1-portfolio">Portfólió-szimuláció</a><a href="#t1-hibak">Hibák</a><a href="#t1-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t1-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Kockázati tényező</b><i>risk factor</i><p>Olyan piaci változó, amelynek a mozgása egy pozíció értékét megváltoztatja: részvényárfolyam, devizaárfolyam, kamatláb, volatilitás. A kockázatmérés a portfóliót ezekre bontja fel (leképezés, <em>mapping</em>), mert a tényezőkre van adat és modell, a sokféle termékre nincs.</p></div>
  <div><b>Sztochasztikus folyamat</b><i>stochastic process</i><p>Időben egymás után következő valószínűségi változók sorozata: minden időpontban az árfolyam egy véletlen szám, és a jövő eloszlása a jelen állapottól függhet. Egy múltbeli árfolyamgörbe ennek a folyamatnak egyetlen megvalósult pályája.</p></div>
  <div><b>Hozam és loghozam</b><i>return, log return</i><p>Az egyszerű hozam $(S_t - S_{t-1})/S_{t-1}$, a loghozam $\ln(S_t / S_{t-1})$. A loghozamok időben összeadhatók (a napi loghozamok összege a havi loghozam), és bármilyen negatív értéket felvehetnek úgy, hogy az árfolyam pozitív marad. Ezért modellezünk loghozammal.</p></div>
  <div><b>Drift és volatilitás</b><i>μ, σ</i><p>A drift ($\mu$) a hozam várható értéke időegységre (évesítve), a volatilitás ($\sigma$) a hozam szórása időegységre. A volatilitás a gyakorlatban mindig évesített: napi szórásból $\sigma_{\text{év}} = \sigma_{\text{nap}}\sqrt{250}$ (kb. 250 kereskedési nap egy évben).</p></div>
  <div><b>Wiener-folyamat</b><i>Brown-mozgás, w</i><p>A „tiszta véletlen” folyamat: nullából indul, a növekményei függetlenek, és $\Delta w \sim N(0, \sqrt{\Delta t})$, vagyis a szórása az idő gyökével nő. Ez a GBM véletlen motorja.</p></div>
  <div><b>Lognormális eloszlás</b><i>lognormal</i><p>Egy változó lognormális, ha a logaritmusa normális. Mindig pozitív, jobbra ferde (hosszú felső farok), és a várható értéke nagyobb a mediánjánál. A GBM szerint a jövőbeli árfolyam ilyen.</p></div>
  <div><b>Csúcsosság és vastag farok</b><i>kurtosis, fat tails</i><p>A csúcsosság a negyedik centrált momentum a szórás negyedik hatványához viszonyítva; normális eloszlásnál 3 (a többlet-csúcsosság 0). Ha nagyobb, az eloszlás „vastag farkú”: a szélsőséges hozamok gyakrabban fordulnak elő, mint a normális eloszlás szerint.</p></div>
  <div><b>Korreláció- és kovarianciamátrix</b><i>Σ, R</i><p>Több kockázati tényező együttmozgását írják le. A kovarianciamátrix ($\Sigma$) átlójában a varianciák, máshol a kovarianciák állnak; a korrelációs mátrix ($R$) ennek standardizált változata, átlójában 1-ekkel. Szimmetrikus és (érvényes adatból becsülve) pozitív szemidefinit.</p></div>
  <div><b>Monte Carlo szimuláció</b><i>Monte Carlo</i><p>Sok véletlen forgatókönyv előállítása egy feltételezett eloszlásból, majd mindegyikben a portfólió újraértékelése. A kapott eredmények eloszlásából olvassuk le a kockázati mértéket (például a VaR-t).</p></div>
  <div><b>Kockáztatott érték (VaR)</b><i>value at risk</i><p>Az a veszteség, amelyet adott időtávon (például 10 nap) adott valószínűséggel (például 99%) normális üzletmenet mellett nem lépünk túl. A 2. tétel részletesen tárgyalja; itt a jövőbeli eloszlás egyik alkalmazásaként jelenik meg.</p></div>
</div>

<h3>Egy kis történet</h3>
<p><b>Louis Bachelier</b> 1900-ban, a párizsi tőzsde járadékkötvényeit elemezve írta le elsőként az árfolyamot véletlen bolyongásként, öt évvel Einstein Brown-mozgásról szóló cikke előtt. Az ő modellje <em>aritmetikai</em> volt: az árfolyam abszolút változásai normálisak, ezért az árfolyam negatív is lehetne. <b>M. F. M. Osborne</b> (1959) és <b>Paul Samuelson</b> (1965) javasolta, hogy a <em>loghozamot</em> tekintsük normálisnak: így született a geometriai Brown-mozgás, amelyre 1973-ban Black, Scholes és Merton az opcióárazást építette.</p>
<p>A kockázat és a bizonytalanság megkülönböztetése <b>Frank Knight</b> 1921-es könyvéből (<i>Risk, Uncertainty and Profit</i>) származik. A modellek korlátaira <b>Benoît Mandelbrot</b> figyelmeztetett 1963-ban: a gyapotárak változásai sokkal vastagabb farkúak, mint a normális eloszlás. <b>Robert Engle</b> 1982-ben (ARCH) és <b>Tim Bollerslev</b> 1986-ban (GARCH) a volatilitás csoportosulását modellezte (Engle 2003-ban Nobel-díjat kapott érte). 1987. október 19-én a Dow Jones egyetlen nap alatt 22,6%-ot esett: a normális eloszlás szerint ez a szórás több mint húszszorosa, ami gyakorlatilag lehetetlen esemény.</p>
<p>A Cholesky-felbontás <b>André-Louis Cholesky</b> francia katonatiszt és geodéta nevét viseli, aki földmérési egyenletrendszerek megoldására dolgozta ki; az első világháborúban halt meg, a módszert társa, Benoît adta közre 1924-ben. Ma minden korrelált Monte Carlo szimuláció alapja. A VaR-t a J.P. Morgan RiskMetrics rendszere (1994) tette iparági szabvánnyá.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A jövő egy eloszlás</strong><p>A holnapi árfolyamot nem tudjuk megmondani, de valószínűségeket rendelhetünk hozzá. A kockázatmérés erre az eloszlásra épül: minél jobban írjuk le, annál pontosabb a VaR.</p></div>
  <div class="tile t2"><strong>A GBM kényelmes, de ideális</strong><p>Pozitív árfolyamot, egyszerű képleteket ad, de állandó volatilitást és normális loghozamot feltételez. A valódi hozamok vastag farkúak és a volatilitás változik: ez rendszeresen alábecsült kockázathoz vezet.</p></div>
  <div class="tile t3"><strong>A tényezők együtt mozognak</strong><p>Egy portfólió kockázata a tényezők korrelációján múlik. Független véletlen számokból a Cholesky-mátrix állít elő pontosan a kívánt korrelációjú forgatókönyveket.</p></div>
</div>

<details class="derive"><summary>Levezetés: a GBM-ből a loghozam eloszlása (Itô-lemma)</summary>
<p>A GBM: $dS = \mu S\,dt + \sigma S\,dw$. Legyen $Y = \ln S$. Az Itô-lemma egy $f(S)$ függvényre: $df = f'(S)\,dS + \tfrac12 f''(S)\,(dS)^2$, ahol $(dS)^2 = \sigma^2 S^2 dt$ (mert $(dw)^2 = dt$, a többi tag elhanyagolható). Itt $f' = 1/S$ és $f'' = -1/S^2$:</p>
$$dY = \frac{1}{S}\left(\mu S\,dt + \sigma S\,dw\right) - \frac{1}{2}\frac{1}{S^2}\sigma^2 S^2\,dt = \left(\mu - \frac{\sigma^2}{2}\right)dt + \sigma\,dw$$
<p>Ez már aritmetikai Brown-mozgás állandó együtthatókkal, ezért egy $t$ hosszú időszak loghozama normális:</p>
$$y = \ln\frac{S_t}{S_0} \sim N\!\left(\left(\mu - \frac{\sigma^2}{2}\right)t,\; \sigma\sqrt{t}\right) \qquad\Longrightarrow\qquad S_t = S_0\,e^{y}$$
<p>A lognormális eloszlás momentumai ($E e^{y} = e^{m + s^2/2}$ alapján, ahol $m$ és $s$ a loghozam várható értéke és szórása):</p>
$$E(S_t) = S_0\,e^{\mu t}, \qquad \sigma(S_t) = S_0\,e^{\mu t}\sqrt{e^{\sigma^2 t} - 1}, \qquad \text{medián} = S_0\,e^{(\mu - \sigma^2/2)t}$$
<p>A $-\sigma^2/2$ tag a <em>volatilitási húzás</em>: a várható árfolyam $\mu$ ütemben nő, de a tipikus (medián) pálya lassabban, mert a lefelé és felfelé azonos százalékos mozgások nem oltják ki egymást (−50% után +50% csak 75%-ot ad).</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az egymást követő időszakok hozamai függetlenek.</b> A múltbeli árfolyammozgás nem segít előre jelezni a következőt (a hatékony piac gyenge formája). Ez teszi lehetővé, hogy a varianciák időben összeadódjanak, és így a szórás a $\sqrt{t}$ szabály szerint skálázódjon (például 10 napos VaR = 1 napos VaR $\cdot\sqrt{10}$).</p>
<p><b>2. A loghozamok normális eloszlásúak.</b> Ebből lesz lognormális, mindig pozitív az árfolyam, és ezért elég a várható értéket és a szórást becsülni. A valóságban a farkak vastagabbak, ezért a normális feltevés a szélsőséges veszteségeket alábecsüli.</p>
<p><b>3. A drift és a volatilitás időben állandó.</b> Ez teszi a modellt két paraméterrel leírhatóvá. A valóságban a volatilitás csoportosul (nyugodt és viharos időszakok váltják egymást), ezért a kockázatkezelők súlyozott vagy GARCH-becslést is használnak.</p>
<p><b>4. Az árfolyam folytonosan mozog, ugrások nélkül.</b> A Wiener-folyamat pályája folytonos. Valódi ugrások (csőd, bejelentés, árfolyamrögzítés feladása) ebben a modellben nem fordulnak elő; ezeket ugrásos (Merton-féle) modellek vagy stressztesztek kezelik.</p>
<p><b>5. A tényezők közötti korrelációk állandók, és a kovarianciamátrix pozitív definit.</b> A Cholesky-felbontás csak ilyen mátrixra létezik. Válságban a korrelációk jellemzően megugranak („minden együtt esik”), ezért a nyugodt időszakban becsült diverzifikációs hatás éppen akkor tűnik el, amikor kellene.</p>
</div>
</section>

<section class="sec" id="t1-kockazat">
<h2><span class="num">1</span>Kockázat kontra bizonytalanság</h2>
<div class="tiles">
  <div class="tile t1"><strong>Kockázat</strong><p>A lehetséges kimenetek és azok valószínűségei ismertek, vagy adatból megbecsülhetők. Például egy likvid részvény napi hozamának eloszlása. Mérhető, ezért árazható és tőkével fedezhető.</p></div>
  <div class="tile t2"><strong>Bizonytalanság (knighti)</strong><p>A kimenetek vagy valószínűségeik sem ismertek: nincs elég adat, a helyzet új (egy új termék, egy példátlan válság, háború). Nem mérhető modellel; forgatókönyvekkel, stressztesztekkel és ítélőképességgel kezeljük.</p></div>
  <div class="tile t3"><strong>A pénzügyi kockázat fogalma</strong><p>A várt értéktől való eltérés lehetősége, mindkét irányban. A kockázatkezelés főleg a kedvezőtlen irányra (veszteség) koncentrál; ezt mérik a kockázati mértékek, például a VaR és az expected shortfall.</p></div>
</div>
<p>A kockázatkezelés logikai láncában ez a tétel a középső lépés. A portfóliót kockázati tényezőkre képezzük le, a tényezők jövőbeli eloszlását modellezzük, abból kiszámoljuk a pozíció nyereségének és veszteségének (P/L) eloszlását, végül ebből olvassuk le a kockázati mértéket.</p>
<div class="deal" data-deal="map"></div>
</section>

<section class="sec" id="t1-folyamat">
<h2><span class="num">2</span>Az árfolyam modellezésének lehetőségei</h2>
<p>A lehetőségek abban különböznek, mit tekintenek véletlennek, és van-e a folyamatnak „emlékezete”:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Aritmetikai Brown-mozgás (Bachelier)</span>$$dS = \mu\,dt + \sigma\,dw$$<p>Az abszolút változás normális. Egyszerű, de az árfolyam negatív lehet, és a kockázat nem arányos az árszinttel. Kamatokra, spreadekre néha használják.</p></div>
  <div class="fcard"><span class="flabel">Geometriai Brown-mozgás</span>$$dS = \mu S\,dt + \sigma S\,dw$$<p>A százalékos változás (loghozam) normális. Az árfolyam pozitív, a kockázat arányos az árral. Részvények, devizák, áruk alapmodellje.</p></div>
  <div class="fcard"><span class="flabel">Átlaghoz visszahúzás</span>$$dY = \kappa(\theta - Y)\,dt + \sigma\,dw$$<p>A folyamat a hosszú távú szinthez ($\theta$) húz, $\kappa$ sebességgel. Kamatokra (Vasicek), árupiaci árakra és volatilitásra jellemző.</p></div>
</div>
<p>Diszkrét lépésekben, ahogy a szimuláció számol (a képletgyűjtemény szerint): $\Delta Y = \left(\mu - \frac{\sigma^2}{2}\right)\Delta t + \sigma\,\Delta w$, ahol $\Delta w = \varepsilon\sqrt{\Delta t}$ és $\varepsilon \sim N(0,1)$. Próbáld ki a három modellt ugyanazokkal a véletlen számokkal:</p>
<div class="viz" id="viz-proc"></div>
</section>

<section class="sec" id="t1-eloszlas">
<h2><span class="num">3</span>Jövőbeli árfolyam- és hozameloszlás</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Loghozam</span>$$y \sim N\!\left(\left(\mu - \frac{\sigma^2}{2}\right)t\,;\; \sigma\sqrt{t}\right)$$</div>
  <div class="fcard"><span class="flabel">Árfolyam</span>$$S_T = S_0\,e^{y}$$</div>
  <div class="fcard"><span class="flabel">Momentumok</span>$$E(S_T) = S_0 e^{\mu T} \qquad \sigma(S_T) = S_0 e^{\mu T}\sqrt{e^{\sigma^2 T} - 1}$$</div>
</div>
<p>A loghozam normális és szimmetrikus, az árfolyam lognormális és jobbra ferde. A kockázatmérés szempontjából a bal farok a fontos: az $\alpha$ szintű legrosszabb árfolyam a loghozam kvantilisével számolható, mert a logaritmus monoton:</p>
$$S_T^{(1-\alpha)} = S_0 \exp\!\left(\left(\mu - \frac{\sigma^2}{2}\right)T + \sigma\sqrt{T}\,N^{-1}(1 - \alpha)\right)$$
<div class="viz" id="viz-dist"></div>
</section>

<section class="sec" id="t1-empiria">
<h2><span class="num">4</span>Elméleti kontra empirikus eloszlás</h2>
<p>A valódi napi hozamok három ponton térnek el rendszeresen a GBM feltevéseitől. Ezeket <em>stilizált tényeknek</em> nevezik, mert szinte minden piacon és időszakban megfigyelhetők:</p>
<div class="tiles">
  <div class="tile t1"><strong>Vastag farkak</strong><p>A 4–5 szórásnyi napi mozgás sokkal gyakoribb, mint a normális eloszlás szerint. A normális eloszlásnál egy 5 szórásnyi esés nagyjából 14 ezer évente egyszer fordulna elő; a valóságban néhány évente megtörténik.</p></div>
  <div class="tile t2"><strong>Volatilitás-csoportosulás</strong><p>Nagy mozgást nagy mozgás követ, kicsit kicsi. A hozamok maguk alig korrelálnak, de az abszolút értékük vagy négyzetük igen. Ezt modellezi a GARCH.</p></div>
  <div class="tile t3"><strong>Aszimmetria</strong><p>Az esések jellemzően hirtelenebbek és nagyobbak, mint az emelkedések (negatív ferdeség), és eséskor a volatilitás nő (tőkeáttételi hatás).</p></div>
</div>
<p>Az empirikus eloszlást hisztogrammal, a normálissal összevetett kvantilisekkel (QQ-ábra) és statisztikai próbával (például Jarque–Bera, amely a ferdeséget és a csúcsosságot teszteli) vizsgáljuk. Az alábbi ábra <b>szimulált</b> hozamokkal mutatja, hogyan néz ki egy normális, egy vastag farkú (Student-t) és egy GARCH-folyamatból származó minta, mindhárom azonos szórással:</p>
<div class="viz" id="viz-emp"></div>
</section>

<section class="sec" id="t1-cholesky">
<h2><span class="num">5</span>Több kockázati faktor: a Cholesky-felbontás</h2>
<p>Egy portfólió több kockázati tényezőtől függ, amelyek együtt mozognak. A szimulációhoz korrelált normális véletlen számok kellenek, de a számítógép függetleneket ad. A megoldás: keressünk egy $L$ alsó háromszögmátrixot, amelyre $L L^{\top} = \Sigma$ (a kívánt kovarianciamátrix), és szorozzuk meg vele a független vektort.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Az elv</span>$$u \sim N(0, I) \;\Longrightarrow\; x = L\,u \sim N(0, L L^{\top}) = N(0, \Sigma)$$<p>Mert $\operatorname{Cov}(Lu) = L\,\operatorname{Cov}(u)\,L^{\top} = L I L^{\top}$.</p></div>
  <div class="fcard"><span class="flabel">Két tényező (képletgyűjtemény)</span>$$x_1 = u_1, \qquad x_2 = \rho\,u_1 + \sqrt{1 - \rho^2}\;u_2$$<p>$x_2$ varianciája $\rho^2 + 1 - \rho^2 = 1$, a kovarianciája $x_1$-gyel $\rho$.</p></div>
</div>
<details class="derive"><summary>Levezetés: a Cholesky-mátrix elemei általánosan</summary>
<p>Az $L L^{\top} = \Sigma$ egyenletet elemenként, sorról sorra megoldva:</p>
$$l_{jj} = \sqrt{\Sigma_{jj} - \sum_{k \lt j} l_{jk}^2}, \qquad l_{ij} = \frac{1}{l_{jj}}\left(\Sigma_{ij} - \sum_{k \lt j} l_{ik}\,l_{jk}\right) \quad (i \gt j)$$
<p>Két tényezőre a korrelációs mátrixszal ($\Sigma = R$): $l_{11} = 1$, $l_{21} = \rho$, $l_{22} = \sqrt{1 - \rho^2}$, és ez éppen a fenti képlet. A gyök alatt csak akkor nem áll negatív szám, ha a mátrix pozitív definit: egymásnak ellentmondó korrelációk (például $\rho_{12} = 0{,}9$, $\rho_{13} = 0{,}9$, $\rho_{23} = -0{,}9$) esetén a felbontás nem létezik. A gyakorlatban ilyenkor a mátrixot a legközelebbi érvényes mátrixra korrigálják.</p>
</details>
<div class="viz" id="viz-chol"></div>
</section>

<section class="sec" id="t1-portfolio">
<h2><span class="num">6</span>Alkalmazás: korrelált portfólió Monte Carlo szimulációja</h2>
<p>Az előadás példája egy alapkezelő részvényportfóliója 2012. szeptember 11-én: 38 darab MOL (18 100 Ft), 110 darab OTP (3 969 Ft) és 27 darab Richter (39 000 Ft). A napi loghozamok becsült szórása 2,00%, 2,20% és 1,14%, a korrelációk MOL–OTP 0,48, MOL–Richter 0,30, OTP–Richter 0,19. Szimuláljuk a három árfolyamot a Cholesky-mátrixszal, és nézzük meg, mennyit veszíthet az alapkezelő!</p>
<div class="viz" id="viz-port"></div>
<div class="callout"><b>Kérdés az előadásból:</b> elfogadható-e ez a kockázat, ha az alapkezelő két hét alatt legfeljebb 150 ezer forintot akar veszíteni? Állítsd 10 napra és 99%-ra: a VaR módszertől függően nagyjából 185–195 ezer forint (a delta-normál képlettel 194 ezer, mint az előadáson), tehát nem. A portfólió egy részét kisebb kockázatú eszközre kell cserélni.</div>
</section>

<section class="sec" id="t1-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A GBM-ben a várható loghozam μt.”</b><p class="ok">✓ $(\mu - \sigma^2/2)t$. A $\mu$ a várható árfolyam növekedési üteme: $E(S_T) = S_0 e^{\mu T}$.</p></div>
  <div class="bad"><b>✗ „A volatilitás arányos az idővel.”</b><p class="ok">✓ A variancia arányos az idővel, a szórás az idő gyökével: $\sigma\sqrt{t}$. Ez csak független hozamoknál igaz.</p></div>
  <div class="bad"><b>✗ „Ha a hozamok normálisak, az árfolyam is normális.”</b><p class="ok">✓ A loghozam normális, az árfolyam lognormális: pozitív és jobbra ferde.</p></div>
  <div class="bad"><b>✗ „A Cholesky-mátrix a korrelációs mátrix gyöke elemenként.”</b><p class="ok">✓ Mátrix-„gyök”: $LL^{\top} = \Sigma$, alsó háromszögmátrixszal. Elemenkénti gyökvonás nem ad helyes korrelációt.</p></div>
  <div class="bad"><b>✗ „A múltbeli korreláció válságban is érvényes.”</b><p class="ok">✓ Válságban a korrelációk megugranak, a diverzifikáció csökken. Ezt stresszteszttel kell vizsgálni.</p></div>
  <div class="bad"><b>✗ Kockázat és bizonytalanság összemosása.</b><p class="ok">✓ A kockázat mérhető (ismert valószínűségek), a bizonytalanság nem; utóbbira a modell nem ad választ.</p></div>
</div>
</section>

<section class="sec" id="t1-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy részvény árfolyama 100, μ = 10%, σ = 30% (évesített). Mennyi az egy év múlva várható árfolyam, a medián, és a loghozam eloszlása?</summary>
<div class="ans">$E(S_1) = 100\,e^{0{,}1} = 110{,}52$. Medián: $100\,e^{0{,}1 - 0{,}045} = 105{,}65$. Loghozam: $N(0{,}055;\ 0{,}30)$. Az árfolyam szórása: $110{,}52\sqrt{e^{0{,}09} - 1} = 34{,}0$.</div></details>
<details><summary>Ugyanennél a részvénynél mekkora az a legrosszabb egyéves árfolyam, amelyet 99% valószínűséggel nem lépünk túl lefelé?</summary>
<div class="ans">$100\exp(0{,}055 + 0{,}30\cdot(-2{,}326)) = 100\,e^{-0{,}643} = 52{,}6$. Tehát egy év alatt 99%-os szinten legfeljebb kb. 47,4 egység veszteség (a várható érték körüli VaR-hoz ezt még a várható árfolyamhoz viszonyítanánk).</div></details>
<details><summary>A napi szórás 2%. Mennyi a 10 napos és az éves szórás, és milyen feltevés kell ehhez?</summary>
<div class="ans">$2\%\cdot\sqrt{10} = 6{,}32\%$, illetve $2\%\cdot\sqrt{250} = 31{,}6\%$. Feltevés: a napi hozamok függetlenek és azonos eloszlásúak (és a várható hozam elhanyagolható).</div></details>
<details><summary>Írd fel két, egymással ρ = 0,6 korrelációjú standard normális változó előállítását független u₁, u₂-ből! Mennyi lesz x₂, ha u₁ = 1, u₂ = −0,5?</summary>
<div class="ans">$x_1 = u_1 = 1$, $x_2 = 0{,}6\cdot 1 + \sqrt{1 - 0{,}36}\cdot(-0{,}5) = 0{,}6 - 0{,}4 = 0{,}2$.</div></details>
<details><summary>Mit jelent, hogy a hozameloszlás vastag farkú, és hogyan hat ez a delta-normál VaR-ra?</summary>
<div class="ans">A szélsőséges hozamok gyakoribbak, mint a normális eloszlásnál (többlet-csúcsosság &gt; 0). A normális feltevésen alapuló VaR ezért a magas konfidenciaszinteken (99%, 99,9%) alábecsüli a veszteséget, és a VaR-túllépések gyakrabban fordulnak elő a vártnál.</div></details>
<details><summary>Miért nem létezik a Cholesky-felbontás a ρ₁₂ = 0,9, ρ₁₃ = 0,9, ρ₂₃ = −0,9 korrelációs mátrixra?</summary>
<div class="ans">Mert a mátrix nem pozitív definit: ha az 1. tényező erősen együtt mozog a 2.-kal és a 3.-kal is, akkor a 2. és 3. nem mozoghat erősen ellentétesen. A felbontás során a harmadik átlóelem gyöke alatt negatív szám jelenik meg.</div></details>
</div>
</section>
`;

  // ---------- 2. Folyamatok ----------
  function vizProc(root) {
    const f = frame(root, 'Három árfolyamfolyamat ugyanazokkal a véletlen számokkal', 'S₀ = 100, egy év 250 kereskedési nappal. 30 kirajzolt pálya, a sáv 500 szimuláció 5–95%-os tartománya, a szaggatott vonal az átlag.');
    let model = 1, seed = 7;
    modeButtons(f, ['Aritmetikai BM', 'GBM', 'Átlaghoz visszahúzás'], i => { model = i; kap.el.style.display = i === 2 ? '' : 'none'; upd(); }, 1);
    const mu = slider(f.ctr, { label: 'Drift μ (évi)', min: -0.3, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const sg = slider(f.ctr, { label: 'Volatilitás σ (évi)', min: 0.05, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const kap = slider(f.ctr, { label: 'Visszahúzás sebessége κ', min: 0.5, max: 15, step: 0.5, value: 4, format: n1 }, upd);
    kap.el.style.display = 'none';
    const nb = document.createElement('button'); nb.className = 'btn'; nb.textContent = 'Új véletlen számok'; nb.addEventListener('click', () => { seed++; upd(); });
    f.ctr.appendChild(nb);
    const NP = 500, NS = 250, dt = 1 / NS, S0 = 100;
    function upd() {
      const g = rng(seed * 97), m = mu.value, s = sg.value, k = kap.value, paths = [];
      for (let p = 0; p < NP; p++) {
        let S = S0, Y = Math.log(S0); const path = [S];
        for (let t = 0; t < NS; t++) {
          const z = normal(g);
          if (model === 0) S = S + m * S0 * dt + s * S0 * Math.sqrt(dt) * z;
          else if (model === 1) S = S * Math.exp((m - s * s / 2) * dt + s * Math.sqrt(dt) * z);
          else { Y = Y + k * (Math.log(S0) - Y) * dt + s * Math.sqrt(dt) * z; S = Math.exp(Y); }
          path.push(S);
        }
        paths.push(path);
      }
      const ts = Array.from({ length: NS + 1 }, (_, t) => t * dt), step = 5, idx = ts.map((_, t) => t).filter(t => t % step === 0 || t === NS);
      const band = idx.map(t => { const col = paths.map(p => p[t]); return [ts[t], quant(col, 0.05), quant(col, 0.95), col.reduce((a, b) => a + b, 0) / NP]; });
      const fin = paths.map(p => p[NS]), neg = paths.filter(p => p.some(v => v < 0)).length;
      const lo = Math.min(0, ...band.map(b => b[1])), hi = Math.max(...band.map(b => b[2]));
      const shown = paths.slice(0, 30).map(p => idx.map(t => [ts[t], p[t]]));
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [0, 1], label: 'Idő (év)', format: n1 },
        y: { domain: [Math.min(lo, Math.min(...shown.flat().map(q => q[1]))) - 5, Math.max(hi, Math.max(...shown.flat().map(q => q[1]))) + 5], label: 'Árfolyam', format: n0 },
        legend: [{ label: '5–95% sáv', color: C1 }, { label: 'Átlag', color: C3 }, { label: 'Egyes pályák', color: MUTED }],
        series: [].concat(shown.map(d => ({ type: 'line', data: d, color: MUTED, width: 0.8, name: 'pálya', hover: false })))
          .concat([{ type: 'line', data: band.map(b => [b[0], b[1]]), color: C1, width: 2, name: '5%-os kvantilis' }, { type: 'line', data: band.map(b => [b[0], b[2]]), color: C1, width: 2, name: '95%-os kvantilis' },
            { type: 'line', data: band.map(b => [b[0], b[3]]), color: C3, width: 2.5, dash: '6 4', name: 'Átlag' }, { type: 'hline', value: 0, color: C2 }]),
        tooltip: (p, s2) => `<b>${s2.name}</b><br>t = ${n2(p[0])}<br>${n1(p[1])}`,
      });
      const mean = fin.reduce((a, b) => a + b, 0) / NP;
      f.out.innerHTML = `<span>Átlagos záróár: <b>${n1(mean)}</b></span><span>5–95%: <b>${n1(quant(fin, 0.05))} – ${n1(quant(fin, 0.95))}</b></span><span>${model === 0 ? `Negatívba ment: <b>${neg}</b> / ${NP} pálya` : model === 1 ? 'Az árfolyam mindig pozitív' : 'A pályák a 100-as szint körül maradnak'}</span>`;
      const z1 = 1, sd = Math.sqrt(dt);
      const items = model === 0 ? [
        ['Aritmetikai BM: minden napon ugyanakkora (forintban mért) a várható változás és a szórás, függetlenül az árszinttől:', String.raw`\Delta S = \mu S_0\,\Delta t + \sigma S_0 \sqrt{\Delta t}\,\varepsilon = ${F(m * S0 * dt, 4)} + ${F(s * S0 * sd, 3)}\,\varepsilon`],
        ['Egy év után az árfolyam normális: várható értéke \\(S_0(1 + \\mu)\\), szórása \\(\\sigma S_0\\):', String.raw`S_1 \sim N\big(${F(S0 * (1 + m), 1)};\ ${F(s * S0, 1)}\big) \;\Rightarrow\; P(S_1 < 0) = N\!\left(\frac{-${F(S0 * (1 + m), 1)}}{${F(s * S0, 1)}}\right) = ${Pc(normCdf(-(1 + m) / s), 2)}`],
        ['Ez a modell gyenge pontja: nagy volatilitásnál az árfolyam negatív lehet, ami részvénynél értelmetlen.', null]] : model === 1 ? [
        ['GBM egy napi lépése a loghozammal: a drift naponta \\((\\mu - \\sigma^2/2)\\Delta t\\), a szórás \\(\\sigma\\sqrt{\\Delta t}\\):', String.raw`\Delta Y = \left(${F(m)} - \frac{${F(s)}^2}{2}\right)\frac{1}{250} + ${F(s)}\sqrt{\frac{1}{250}}\,\varepsilon = ${F((m - s * s / 2) * dt, 5)} + ${F(s * sd, 4)}\,\varepsilon`],
        ['Az új árfolyam az exponenciálisból adódik, ezért sosem negatív. Például \\(\\varepsilon = 1\\) esetén egy nap alatt:', String.raw`S_{t+\Delta t} = S_t\,e^{\Delta Y} = 100 \cdot e^{${F((m - s * s / 2) * dt + s * sd * z1, 5)}} = ${F(100 * Math.exp((m - s * s / 2) * dt + s * sd * z1), 3)}`],
        ['Egy év alatt a loghozam szórása \\(\\sigma\\sqrt{1} = \\sigma\\), ezért nagy volatilitásnál a felső farok nagyon elnyúlik (jobbra ferde eloszlás), az átlag a medián fölé kerül.', String.raw`E(S_1) = 100\,e^{${F(m)}} = ${F(100 * Math.exp(m), 1)} \qquad \text{medián} = 100\,e^{${F(m - s * s / 2, 3)}} = ${F(100 * Math.exp(m - s * s / 2), 1)}`]] : [
        ['Átlaghoz visszahúzás a log-árfolyamra: ha \\(Y\\) a hosszú távú szint (\\(\\ln 100\\)) fölött van, a drift lefelé húzza, ha alatta, felfelé. A μ csúszkának itt nincs szerepe.', String.raw`\Delta Y = \kappa(\theta - Y)\Delta t + \sigma\sqrt{\Delta t}\,\varepsilon = ${F(k, 1)}\,(\ln 100 - Y)\,\tfrac{1}{250} + ${F(s * sd, 4)}\,\varepsilon`],
        ['Hosszú távon a szórás nem nő korlátlanul, hanem beáll egy szintre (Ornstein–Uhlenbeck-folyamat stacionárius szórása):', String.raw`\sigma_\infty(Y) = \frac{\sigma}{\sqrt{2\kappa}} = \frac{${F(s)}}{\sqrt{2\cdot ${F(k, 1)}}} = ${F(s / Math.sqrt(2 * k), 3)}`],
        ['A felezési idő: ennyi idő alatt csökken a felére egy kilengés várható nagysága.', String.raw`t_{1/2} = \frac{\ln 2}{\kappa} = \frac{0{,}693}{${F(k, 1)}} = ${F(Math.log(2) / k, 3)} \text{ év} \approx ${F(250 * Math.log(2) / k, 0)} \text{ nap}`]];
      explain(f.calc, null, items);
    }
    upd();
  }

  // ---------- 3. Jövőbeli eloszlás ----------
  function vizDist(root) {
    const f = frame(root, 'Az árfolyam eloszlása T múlva', 'Lognormális sűrűségfüggvény. A satírozott bal farok a legrosszabb (1 − α) valószínűségű kimenetek.');
    const S0 = 100;
    const mu = slider(f.ctr, { label: 'Drift μ (évi)', min: -0.2, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const sg = slider(f.ctr, { label: 'Volatilitás σ (évi)', min: 0.05, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Időtáv T (év)', min: 0.04, max: 3, step: 0.04, value: 1, format: n2 }, upd);
    const al = slider(f.ctr, { label: 'Konfidenciaszint α', min: 0.9, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    function upd() {
      const m = mu.value, s = sg.value, t = T.value, a = al.value, mL = (m - s * s / 2) * t, sL = s * Math.sqrt(t);
      const pdf = x => x <= 0 ? 0 : Math.exp(-Math.pow(Math.log(x / S0) - mL, 2) / (2 * sL * sL)) / (x * sL * Math.sqrt(2 * Math.PI));
      const z = normInv(1 - a), q = S0 * Math.exp(mL + sL * z), ES = S0 * Math.exp(m * t), med = S0 * Math.exp(mL), mode = S0 * Math.exp(mL - sL * sL), sd = ES * Math.sqrt(Math.exp(s * s * t) - 1);
      const hi = S0 * Math.exp(mL + 3.2 * sL), lo = Math.max(0, S0 * Math.exp(mL - 3.6 * sL));
      const xs = Array.from({ length: 241 }, (_, i) => lo + i * (hi - lo) / 240), ys = xs.map(pdf), ymax = Math.max(...ys);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [lo, hi], label: 'Árfolyam T múlva', format: n0 },
        y: { domain: [0, ymax * 1.15], label: 'Sűrűség', format: v => n3(v) },
        legend: [{ label: 'Sűrűség', color: C1 }, { label: 'Várható érték', color: C3 }, { label: 'Medián', color: C4 }, { label: `${p1(1 - a)}-os kvantilis`, color: C2 }],
        series: [{ type: 'area', data: xs.filter(x => x <= q).map(x => [x, pdf(x)]).concat([[q, pdf(q)]]), color: C2, opacity: 0.35 },
          { type: 'line', data: xs.map((x, i) => [x, ys[i]]), color: C1, width: 2.5, name: 'Sűrűség' },
          { type: 'vline', value: ES, color: C3, dash: '6 4' }, { type: 'vline', value: med, color: C4, dash: '3 3' }, { type: 'vline', value: q, color: C2 },
          { type: 'points', data: [[q, pdf(q)]], color: C2, r: 5, name: 'Kvantilis' }],
        labels: [{ x: q, y: ymax * 0.9, text: `kvantilis: ${n1(q)}` }, { x: ES, y: ymax * 1.05, text: `E = ${n1(ES)}` }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>E(S_T) = <b>${n2(ES)}</b></span><span>Medián: <b>${n2(med)}</b></span><span>Módusz: <b>${n2(mode)}</b></span><span>σ(S_T) = <b>${n2(sd)}</b></span><span>Legrosszabb ${p1(a)}-os szinten: <b>${n2(q)}</b>, veszteség S₀-hoz képest <b>${n2(S0 - q)}</b></span>`;
      explain(f.calc, null, [
        ['A loghozam paraméterei T időtávra: a várható érték arányos az idővel, a szórás az idő gyökével:', String.raw`E(y) = \left(\mu - \frac{\sigma^2}{2}\right)T = \left(${F(m)} - \frac{${F(s)}^2}{2}\right)\cdot ${F(t)} = ${F(mL, 4)} \qquad \sigma(y) = \sigma\sqrt{T} = ${F(s)}\sqrt{${F(t)}} = ${F(sL, 4)}`],
        ['Az árfolyam várható értéke és szórása a lognormális momentumokból:', String.raw`E(S_T) = 100\,e^{${F(m)}\cdot${F(t)}} = ${F(ES)} \qquad \sigma(S_T) = ${F(ES)}\sqrt{e^{${F(s)}^2\cdot ${F(t)}} - 1} = ${F(sd)}`],
        ['A medián a loghozam várható értékéből, a módusz (a csúcs) még lejjebb van; a sorrend módusz &lt; medián &lt; átlag a jobbra ferdeség jele:', String.raw`\text{medián} = 100\,e^{${F(mL, 4)}} = ${F(med)} \qquad \text{módusz} = 100\,e^{${F(mL, 4)} - ${F(sL * sL, 4)}} = ${F(mode)}`],
        ['A bal farok kvantilise: a standard normális kvantilist a loghozam skálájára visszük, majd exponenciálunk:', String.raw`N^{-1}(${F(1 - a, 3)}) = ${F(z, 3)} \;\Rightarrow\; S_T^{(${F(1 - a, 3)})} = 100\,e^{${F(mL, 4)} + ${F(sL, 4)}\cdot(${F(z, 3)})} = ${F(q)}`],
        ['Ebből a veszteség a mai árhoz képest 100 mínusz a kvantilis; a 2. tétel VaR-ja ugyanez, csak jellemzően rövid időtávra (1 vagy 10 nap), ahol a drift elhanyagolható.', String.raw`100 - ${F(q)} = ${F(S0 - q)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Empirikus eloszlás ----------
  function vizEmp(root) {
    const f = frame(root, 'Normális, vastag farkú és GARCH-hozamok (szimulált)', '1000 napi hozam, mindhárom egységnyi (standardizált) szórással. Bal: hisztogram a normális sűrűséggel; jobb: a hozamok időben.');
    let model = 1, seed = 3;
    modeButtons(f, ['Normális', 'Student-t (vastag farkú)', 'GARCH(1,1)'], i => { model = i; nu.el.style.display = i === 1 ? '' : 'none'; ga.el.style.display = gb.el.style.display = i === 2 ? '' : 'none'; upd(); }, 1);
    const nu = slider(f.ctr, { label: 'Szabadságfok ν (kisebb = vastagabb farok)', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const ga = slider(f.ctr, { label: 'GARCH α (reakció a sokkra)', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: n2 }, upd);
    const gb = slider(f.ctr, { label: 'GARCH β (a volatilitás emlékezete)', min: 0.5, max: 0.95, step: 0.01, value: 0.88, format: n2 }, upd);
    ga.el.style.display = gb.el.style.display = 'none';
    const nb = document.createElement('button'); nb.className = 'btn'; nb.textContent = 'Új minta'; nb.addEventListener('click', () => { seed++; upd(); }); f.ctr.appendChild(nb);
    f.plot.innerHTML = '<div class="twin"><div class="tw-a"></div><div class="tw-b"></div></div>';
    const A = f.plot.querySelector('.tw-a'), B = f.plot.querySelector('.tw-b');
    const N = 1000;
    function sample() {
      const g = rng(seed * 131 + model), r = [], sig = [];
      const v = nu.value, al = ga.value, be = Math.min(gb.value, 0.995 - al);
      let s2 = 1, prev = 0;
      for (let t = 0; t < N; t++) {
        if (model === 0) { r.push(normal(g)); sig.push(1); }
        else if (model === 1) { let c = 0; for (let k = 0; k < v; k++) { const z = normal(g); c += z * z; } r.push(normal(g) / Math.sqrt(c / v) * Math.sqrt((v - 2) / v)); sig.push(1); }
        else { s2 = (1 - al - be) + al * prev * prev + be * s2; const x = Math.sqrt(s2) * normal(g); r.push(x); sig.push(Math.sqrt(s2)); prev = x; }
      }
      return { r, sig, be };
    }
    function upd() {
      const { r, sig, be } = sample();
      const mean = r.reduce((a, b) => a + b, 0) / N, m2 = r.reduce((a, b) => a + (b - mean) ** 2, 0) / N, m4 = r.reduce((a, b) => a + (b - mean) ** 4, 0) / N, sd = Math.sqrt(m2);
      const kurt = m4 / (m2 * m2) - 3, z = r.map(x => (x - mean) / sd), out3 = z.filter(x => Math.abs(x) > 3).length, mn = Math.min(...z);
      const H = histo(z, -6, 6, 60), xs = Array.from({ length: 121 }, (_, i) => -6 + i * 0.1);
      draw(A, { width: 400, height: 280, x: { domain: [-6, 6], label: 'Standardizált hozam (szórásegység)', format: n0 }, y: { domain: [0, Math.max(H.max, 0.4) * 1.1], label: 'Sűrűség', format: n2 },
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.45 }, { type: 'line', data: xs.map(x => [x, Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)]), color: C2, width: 2, name: 'Normális sűrűség' }],
        legend: [{ label: 'Minta', color: C1 }, { label: 'Normális', color: C2 }], tooltip: (p, s) => `<b>${s.name}</b><br>${n1(p[0])}<br>${n3(p[1])}` });
      draw(B, { width: 400, height: 280, x: { domain: [0, N], label: 'Nap', format: n0 }, y: { domain: [-7, 7], label: 'Hozam (szórásegység)', format: n0 },
        series: [{ type: 'line', data: z.map((v, i) => [i, v]), color: C1, width: 0.8, name: 'Hozam', hover: false }].concat(model === 2 ? [{ type: 'line', data: sig.map((v, i) => [i, 2 * v / sd]), color: C4, width: 1.5, name: '±2 feltételes szórás' }, { type: 'line', data: sig.map((v, i) => [i, -2 * v / sd]), color: C4, width: 1.5, name: '±2 feltételes szórás' }] : [])
          .concat([{ type: 'hline', value: 3, color: C2 }, { type: 'hline', value: -3, color: C2 }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])}. nap<br>${n2(p[1])}` });
      f.out.innerHTML = `<span>Többlet-csúcsosság: <b>${n2(kurt)}</b> (normális: 0)</span><span>|z| &gt; 3: <b>${out3}</b> nap (normálisnál várható: ${n1(N * 0.0027)})</span><span>Legnagyobb esés: <b>${n1(mn)}</b> szórás</span>`;
      const pTail = 2 * normCdf(-3);
      const items = [
        ['A minta momentumaiból a többlet-csúcsosság: a negyedik centrált momentum osztva a variancia négyzetével, mínusz 3 (a normális eloszlás értéke):', String.raw`\frac{m_4}{m_2^2} - 3 = \frac{${F(m4, 3)}}{${F(m2, 3)}^2} - 3 = ${F(kurt)}`],
        ['A normális eloszlás szerint egy 3 szórásnál nagyobb (abszolút) hozam valószínűsége, és a várható darabszám 1000 napon:', String.raw`2\,N(-3) = ${F(pTail, 4)} \;\Rightarrow\; 1000 \cdot ${F(pTail, 4)} = ${F(N * pTail, 1)} \qquad \text{a mintában: } ${out3}`],
      ];
      if (model === 1) items.push(['A Student-t eloszlás \\(\\nu\\) szabadságfokkal: egy normális változó osztva egy független khi-négyzet változó gyökével. Az elméleti többlet-csúcsosság (ha ν &gt; 4):', nu.value > 4 ? String.raw`\frac{6}{\nu - 4} = \frac{6}{${nu.value} - 4} = ${F(6 / (nu.value - 4))}` : String.raw`\nu \le 4: \text{ a negyedik momentum végtelen, a mintabeli csúcsosság mintáról mintára nagyon ingadozik}`]);
      if (model === 2) items.push(['GARCH(1,1): a holnapi variancia a hosszú távú szint, a mai sokk négyzete és a mai variancia súlyozott átlaga. Nagy sokk után a volatilitás megemelkedik, és lassan cseng le (ez a csoportosulás):', String.raw`\sigma_t^2 = \omega + \alpha\,r_{t-1}^2 + \beta\,\sigma_{t-1}^2, \quad \omega = 1 - \alpha - \beta = ${F(1 - ga.value - be, 3)}, \quad \alpha + \beta = ${F(ga.value + be, 3)}`],
        ['A feltételes eloszlás itt minden napon normális, a feltétel nélküli (összesített) mégis vastag farkú, mert különböző szórású normálisok keveréke.', null]);
      if (model === 0) items.push(['Normális mintánál a csúcsosság 0 körül ingadozik, és nagyjából 2–3 nap esik a ±3 szóráson kívül. A valódi piaci hozamok ennél jóval több ilyen napot mutatnak.', null]);
      explain(f.calc, null, items);
    }
    upd();
  }

  // ---------- 5. Cholesky ----------
  function vizChol(root) {
    const f = frame(root, 'Független számokból korrelált számok', 'Bal: független standard normális párok (u₁, u₂). Jobb: ugyanezek a Cholesky-mátrixszal szorozva (x₁, x₂).');
    const rho = slider(f.ctr, { label: 'Kívánt korreláció ρ', min: -0.99, max: 0.99, step: 0.01, value: 0.6, format: n2 }, upd);
    f.plot.innerHTML = '<div class="twin"><div class="tw-a"></div><div class="tw-b"></div></div>';
    const A = f.plot.querySelector('.tw-a'), B = f.plot.querySelector('.tw-b');
    const g = rng(11), U = Array.from({ length: 600 }, () => [normal(g), normal(g)]);
    const corr = P => { const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n;
      let sxy = 0, sxx = 0, syy = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); };
    const R3 = [[1, 0.48, 0.30], [0.48, 1, 0.19], [0.30, 0.19, 1]], L3 = cholesky(R3);
    function upd() {
      const r = rho.value, c = Math.sqrt(1 - r * r), X = U.map(([a, b]) => [a, r * a + c * b]);
      const opt = (el, P, t) => draw(el, { width: 380, height: 300, x: { domain: [-4, 4], label: t[0], format: n0 }, y: { domain: [-4, 4], label: t[1], format: n0 },
        series: [{ type: 'points', data: P, color: el === A ? MUTED : C1, r: 2.2, ring: false, opacity: 0.7, hover: false, name: 'pont' }, { type: 'points', data: [P[0]], color: C2, r: 6, name: 'Kiemelt pont' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>(${n2(p[0])}; ${n2(p[1])})` });
      opt(A, U, ['u₁', 'u₂']); opt(B, X, ['x₁', 'x₂']);
      f.out.innerHTML = `<span>Mintabeli korreláció bal oldalon: <b>${n3(corr(U))}</b></span><span>jobb oldalon: <b>${n3(corr(X))}</b> (cél: ${n2(r)})</span>`;
      const [u1, u2] = U[0];
      explain(f.calc, null, [
        ['A 2×2-es korrelációs mátrix Cholesky-mátrixa (a levezetés képleteiből):', String.raw`R = \begin{pmatrix} 1 & ${F(r)} \\ ${F(r)} & 1 \end{pmatrix} = L L^{\top}, \qquad L = \begin{pmatrix} 1 & 0 \\ ${F(r)} & \sqrt{1 - ${F(r)}^2} \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ ${F(r)} & ${F(c, 4)} \end{pmatrix}`],
        ['A kiemelt (piros) pont transzformációja: az első koordináta változatlan, a második az első \\(\\rho\\)-szorosa plusz a független rész:', String.raw`x_1 = u_1 = ${F(u1, 3)}, \qquad x_2 = ${F(r)}\cdot ${FP(u1, 3)} + ${F(c, 4)}\cdot ${FP(u2, 3)} = ${F(r * u1 + c * u2, 3)}`],
        ['Ellenőrzés: \\(x_2\\) varianciája és \\(x_1\\)-gyel vett kovarianciája (mert \\(u_1, u_2\\) függetlenek és egységnyi varianciájúak):', String.raw`\operatorname{Var}(x_2) = ${F(r)}^2 + ${F(c, 4)}^2 = 1, \qquad \operatorname{Cov}(x_1, x_2) = ${F(r)}`],
        ['Három tényezőre ugyanez az algoritmus. Az előadás MOL–OTP–Richter korrelációs mátrixára:', String.raw`R = ${mTex(R3, 2)} \;\Rightarrow\; L = ${mTex(L3, 4)}`],
        ['Például \\(l_{22} = \\sqrt{1 - 0{,}48^2} = 0{,}8773\\), \\(l_{32} = (0{,}19 - 0{,}30\\cdot 0{,}48)/0{,}8773 = 0{,}0524\\), \\(l_{33} = \\sqrt{1 - 0{,}30^2 - 0{,}0524^2} = 0{,}9525\\). Ha szórásokkal is szorzunk (\\(\\Sigma = D R D\\), ahol \\(D\\) a szórások átlós mátrixa), a kovarianciamátrix Cholesky-mátrixa \\(D L\\).', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Portfólió MC ----------
  function vizPort(root) {
    const f = frame(root, 'A MOL–OTP–Richter portfólió veszteségeloszlása', '10 000 korrelált forgatókönyv a Cholesky-mátrixszal, nulla várható hozammal. Összehasonlítás a delta-normál képlettel.');
    const V = [38 * 18100, 110 * 3969, 27 * 39000], SD = [0.02, 0.022, 0.0114], NAMES = ['MOL', 'OTP', 'Richter'];
    let corrMode = 0, conf = 0.99;
    modeButtons(f, ['Becsült korrelációk', 'Mind 0', 'Mind ≈ 1'], i => { corrMode = i; upd(); });
    const tau = slider(f.ctr, { label: 'Időtáv τ (nap)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const cb = document.createElement('div'); cb.className = 'controls';
    [0.95, 0.99].forEach(a => { const b = document.createElement('button'); b.className = 'btn' + (a === conf ? ' on' : ''); b.textContent = `${p0(a)}-os szint`; b.addEventListener('click', () => { conf = a; [...cb.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); cb.appendChild(b); });
    f.ctr.after(cb);
    const NS = 10000, g0 = rng(2012), Z = Array.from({ length: NS }, () => [normal(g0), normal(g0), normal(g0)]);
    function upd() {
      const R = corrMode === 0 ? [[1, 0.48, 0.30], [0.48, 1, 0.19], [0.30, 0.19, 1]] : corrMode === 1 ? [[1, 0, 0], [0, 1, 0], [0, 0, 1]] : [[1, 0.999, 0.999], [0.999, 1, 0.999], [0.999, 0.999, 1]];
      const L = cholesky(R), st = Math.sqrt(tau.value);
      const PL = Z.map(u => { let pl = 0; for (let i = 0; i < 3; i++) { let x = 0; for (let k = 0; k <= i; k++) x += L[i][k] * u[k]; pl += V[i] * (Math.exp(SD[i] * st * x) - 1); } return pl; });
      const varMC = -quant(PL, 1 - conf), Vt = V.reduce((a, b) => a + b, 0), w = V.map(v => v / Vt);
      let vp = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) vp += w[i] * w[j] * SD[i] * SD[j] * R[i][j];
      const sp = Math.sqrt(vp), zq = -normInv(1 - conf), varDN = zq * sp * st * Vt, varSum = V.reduce((a, v, i) => a + zq * SD[i] * st * v, 0);
      const lo = quant(PL, 0.0005), hi = quant(PL, 0.9995), H = histo(PL, lo, hi, 70);
      draw(f.plot, {
        width: 760, height: 310,
        x: { domain: [lo, hi], label: `P/L ${tau.value} nap alatt (Ft)`, format: v => n0(v / 1000) + ' e' },
        y: { domain: [0, H.max * 1.15], label: 'Gyakoriság (sűrűség)', format: () => '' },
        legend: [{ label: 'Szimulált P/L', color: C1 }, { label: 'VaR (Monte Carlo)', color: C2 }, { label: 'Diverzifikáció nélkül', color: C4 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.5 }, { type: 'vline', value: -varMC, color: C2, width: 2, dash: '' }, { type: 'vline', value: -varSum, color: C4, dash: '5 4' }],
        labels: [{ x: -varMC, y: H.max, text: `VaR ${ft(varMC)} Ft`, bold: true }],
        tooltip: () => '',
      });
      f.out.innerHTML = `<span>Monte Carlo VaR: <b>${ft(varMC)} Ft</b></span><span>Delta-normál: <b>${ft(varDN)} Ft</b></span><span>Egyedi VaR-ok összege: <b>${ft(varSum)} Ft</b></span><span>Diverzifikációs nyereség: <b>${ft(varSum - varDN)} Ft</b></span>`;
      explain(f.calc, null, [
        ['A pozíciók értéke (darab × árfolyam) és súlya a portfólióban:', String.raw`V = (${V.map(FT).join(';\\ ')}) \text{ Ft}, \quad \textstyle\sum V = ${FT(Vt)}, \quad w = (${w.map(x => F(x, 3)).join(';\\ ')})`],
        ['Minden forgatókönyvben három független standard normális számot (\\(u\\)) a Cholesky-mátrixszal korrelálttá teszünk, és a napi szórással és \\(\\sqrt{\\tau}\\)-val skálázunk:', String.raw`r_i = \sigma_i\sqrt{${tau.value}}\,(L u)_i, \qquad L = ${mTex(L, 3)}`],
        ['A forgatókönyv P/L-je a teljes újraértékelésből (a loghozamot exponenciálisan visszaszámolva), majd a 10 000 eredmény alsó kvantilise a VaR:', String.raw`\text{P/L} = \sum_i V_i\left(e^{r_i} - 1\right), \qquad \text{VaR}_{${F(conf, 2)}} = -\,q_{${F(1 - conf, 2)}}(\text{P/L}) = ${FT(varMC)} \text{ Ft}`],
        ['Összehasonlításul a delta-normál képlet: a portfólió szórása a súlyokból, szórásokból és korrelációkból, majd a normális kvantilissel szorozva:', String.raw`\sigma_V = \sqrt{w^{\top} D R D\, w} = ${Pc(sp, 3)} \text{ (napi)}, \qquad \text{VaR} = ${F(zq, 3)}\cdot ${Pc(sp, 3)}\cdot\sqrt{${tau.value}}\cdot ${FT(Vt)} = ${FT(varDN)}`],
        ['Ha a korrelációk 1-hez közelítenek, a portfólió VaR-ja az egyedi VaR-ok összegéhez közelít: a diverzifikációs nyereség eltűnik. Független tényezőknél a legnagyobb. A Monte Carlo és a delta-normál eredmény itt közel van egymáshoz, mert normális loghozamokat szimuláltunk; eltérést a nemlineáris újraértékelés és a mintavételi hiba okoz.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t01'] = {
    glossary: {
      defs: {
        mu: ['Drift (μ)', 'A várható hozam időegységre: a várható árfolyam növekedési üteme, E(S_T) = S₀e^{μT}.'],
        S: ['Árfolyam (S)', 'A kockázati tényező (részvény, deviza) ára; az index az időpontot jelöli.'],
        dw: ['Wiener-növekmény (dw, Δw)', 'Független, normális eloszlású véletlen növekmény: Δw = ε√Δt, ε ~ N(0,1).'],
        Y: ['Log-árfolyam (Y)', 'Y = ln S; a GBM-ben aritmetikai Brown-mozgás.'], y: ['Loghozam (y)', 'ln(S_T / S₀); a GBM-ben normális eloszlású.'],
        kappa: ['κ (kappa)', 'A visszahúzás sebessége: mekkora része tűnik el a szinttől való eltérésnek időegységenként.'], theta: ['θ (théta)', 'A hosszú távú szint, ahová a folyamat visszahúz.'],
        L: ['Cholesky-mátrix (L)', 'Alsó háromszögmátrix, amelyre LLᵀ = Σ (vagy R).'], Sigma: ['Kovarianciamátrix (Σ)', 'Átlójában a varianciák, máshol a kovarianciák.'],
        Rm: ['Korrelációs mátrix (R)', 'Átlójában 1-ek, máshol a páronkénti korrelációk.'], u: ['Független normális (u)', 'Független standard normális véletlen számok vektora.'],
        x: ['Korrelált normális (x)', 'x = Lu: a kívánt korrelációjú standard normális vektor.'], eps: ['ε', 'Standard normális véletlen szám.'],
        T: ['Időtáv (T, t)', 'Az előrejelzés hossza években (vagy napokban).'], alpha: ['Konfidenciaszint (α)', 'Például 99%: a VaR ennyi valószínűséggel nem lépi túl a veszteség.'],
        nu: ['Szabadságfok (ν)', 'A Student-t eloszlás paramétere; kisebb érték vastagabb farkat jelent.'],
      },
      symbols: [
        [String.raw`\\mu(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{])S_(?:\{[0-9tT][^}]*\}|[0-9tT])`, 'S'], [String.raw`(?<![A-Za-z\\{])S(?=\s*[,\\)]|\\,dt|\\,dw|\s*=\s*\\mu)`, 'S'],
        [String.raw`(?<![A-Za-z\\])dw|\\Delta w`, 'dw'], [String.raw`(?<![A-Za-z\\{])Y(?![A-Za-z])`, 'Y'], [String.raw`\\kappa`, 'kappa'], [String.raw`\\theta(?![A-Za-z])`, 'theta'],
        [String.raw`(?<![A-Za-z\\{])L(?![A-Za-z])`, 'L'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sigma'], [String.raw`\\varepsilon`, 'eps'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`(?<![A-Za-z\\{])u_[12]`, 'u'], [String.raw`(?<![A-Za-z\\{])x_[12]`, 'x'],
      ],
      terms: [
        ['geometriai Brown', 'Geometriai Brown-mozgás (GBM)', 'dS = μS dt + σS dw: a loghozam normális, az árfolyam lognormális és mindig pozitív.'],
        ['átlaghoz visszahúz', 'Átlaghoz visszahúzás', 'A folyamat a hosszú távú szinttől való eltérés arányában visszatér felé (mean reversion).'],
        ['Wiener-folyamat', 'Wiener-folyamat', 'Független, normális növekményű folytonos folyamat, Δw ~ N(0, √Δt).'],
        ['lognormális', 'Lognormális eloszlás', 'A változó logaritmusa normális; pozitív, jobbra ferde.'],
        ['volatilitás', 'Volatilitás', 'A loghozam szórása, jellemzően évesítve.'],
        ['loghozam', 'Loghozam', 'ln(S_t/S_{t−1}); időben összeadható.'],
        ['Cholesky', 'Cholesky-felbontás', 'Pozitív definit mátrix felírása LLᵀ alakban, L alsó háromszögmátrix.'],
        ['kockázati tényező', 'Kockázati tényező', 'Piaci változó, amelynek mozgása a pozíció értékét változtatja.'],
        ['vastag farkú', 'Vastag farkú eloszlás', 'A szélsőséges értékek gyakoribbak, mint a normális eloszlásban (többlet-csúcsosság > 0).'],
        ['csúcsosság', 'Csúcsosság (kurtózis)', 'm₄/m₂²; normálisnál 3. A többlet-csúcsosság ennek 3 feletti része.'],
        ['GARCH', 'GARCH(1,1)', 'Volatilitásmodell: σ²ₜ = ω + α r²ₜ₋₁ + β σ²ₜ₋₁. A volatilitás csoportosulását írja le.'],
        ['Monte Carlo', 'Monte Carlo szimuláció', 'Sok véletlen forgatókönyv előállítása és kiértékelése egy feltételezett eloszlásból.'],
        ['bizonytalanság', 'Bizonytalanság (knighti)', 'Olyan helyzet, amelyben a kimenetek valószínűsége sem ismert, ezért nem mérhető.'],
        ['pozitív definit', 'Pozitív definit mátrix', 'Minden nem nulla v-re vᵀAv > 0; érvényes kovarianciamátrix ilyen (vagy szemidefinit).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizProc(c.querySelector('#viz-proc')); vizDist(c.querySelector('#viz-dist')); vizEmp(c.querySelector('#viz-emp')); vizChol(c.querySelector('#viz-chol')); vizPort(c.querySelector('#viz-port'));
      wireJumps(c);
    },
  };
})();
