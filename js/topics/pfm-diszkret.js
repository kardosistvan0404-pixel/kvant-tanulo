/* PFM · 1. fejezet: diszkrét idejű kötvény–részvény piac. Filtráció, adaptált és előrejelezhető folyamat, befektetési
   stratégia, értékfolyamat, önfinanszírozás, származtatott követelések, fedezeti stratégia (hedge), fair ár.
   Források: Márkus L.: Eszközár folyamatok modellezése, valamint európai és amerikai opciók árazása (ELTE, egyetemi
   előadások 1–12., 2023), a diszkrét idejű piac fejezet (Sirjáev–Kabanov–Kramkov–Melnyikov, Elliott–Kopp nyomán).
   A példák és szimulációk sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    seller: { w: 900, h: 300, aria: 'Opció eladása és fedezése a kötvény–részvény piacon',
      nodes: { V: party(150, 70, 'Opció vevője', 'kifizetést vár T-ben', 'mkt', 220), E: party(450, 70, 'Opció eladója', 'kiírja és fedezi', 'me', 220), K: party(750, 70, 'Kötvény (bankbetét)', 'B(t) = (1 + r)ᵗ B(0)', 'bank', 230), R: party(750, 230, 'Részvény', 'S(t), véletlen ár', 'mkt', 200) },
      edges: [{ from: 'V', to: 'E', label: 'ár C (t = 0)', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'kifizetés fᴛ (t = T)', color: 'c2', lane: -1 },
        { from: 'E', to: 'K', label: 'β(t) darab', color: 'c1', lane: -1 }, { from: 'K', to: 'E', label: 'kamat', color: 'c3', lane: -1 }, { from: 'E', to: 'R', label: 'γ(t) darab', color: 'c4' }],
      caption: 'Az opció eladója a kapott C árat a kötvény–részvény piacon fekteti be, és a portfólióját minden kereskedési időpontban átrendezi. Ha a stratégia önfinanszírozó (közben nem tesz bele és nem vesz ki pénzt), és a lejáratkori érték minden lehetséges kimenetben legalább akkora, mint a kifizetés, akkor ez egy fedezeti stratégia (hedge). A fair ár az a legkisebb kezdőtőke, amellyel ez lehetséges.' },
    sfcf: { type: 'cf', n: 3, w: 720, rowH: 130, left: 200, right: 70, ticks: ['0', '1', '2', '3'],
      rows: [{ name: 'Részvény', sub: 'vétel (−), eladás (+)', flows: [{ t: 0, v: -50, text: '−50' }, { t: 1, v: 24, text: '+24' }, { t: 2, v: -32.4, text: '−32,4' }, { t: 3, v: 77.76, text: '+77,76' }] },
        { name: 'Kötvény (betét)', sub: 'befizetés (−), kivét (+)', flows: [{ t: 0, v: -50, text: '−50' }, { t: 1, v: -24, text: '−24' }, { t: 2, v: 32.4, text: '+32,4' }, { t: 3, v: 50.32, text: '+50,32' }] },
        { name: 'A befektető', sub: 'összesen', flows: [{ t: 0, v: -100, text: '−100 = v₀', color: 'c2' }, { t: 3, v: 128.08, text: '+128,08 = V(3)', color: 'c3' }] }],
      caption: 'Az alábbi interaktív ábra alapbeállításának pénzmozgásai (S: 100 → 120 → 108 → 129,6; r = 5%; γ = 0,5; 0,3; 0,6). Az 1. és 2. időpontban az átrendezéskor a részvény és a kötvény pénzmozgása pontosan kioltja egymást: ez az önfinanszírozás. A befektető csak az elején tesz be pénzt (v₀) és a végén vesz ki (V(3)).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 1. fejezet</p>
  <h1>Diszkrét idejű kötvény–részvény piac: stratégia, önfinanszírozás, fedezés</h1>
  <p class="hero-lead">A származtatott termékek matematikai árazása egy egyszerű piacmodellel kezdődik: van egy kockázatmentes kötvény és egy véletlen árú részvény, és csak egész időpontokban lehet kereskedni. Ebben a fejezetben pontosan meghatározzuk, mit jelent az, hogy „a befektető a rendelkezésére álló információ alapján dönt”, mi a befektetési stratégia és az értékfolyamat, mikor önfinanszírozó egy stratégia, mi egy származtatott követelés, és mit értünk a fedezésén és a fair árán.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{V(t) = \beta(t)B(t) + \gamma(t)S(t)}, \qquad \htmlClass{c-prem}{\Delta V(t) = \beta(t)\Delta B(t) + \gamma(t)\Delta S(t)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>értékfolyamat: kötvény- és részvényállomány értéke</span><span><i class="c-prem-bg"></i>önfinanszírozás: érték csak az árak változásából jöhet</span></div>
  </div>
  <ol class="story">
    <li><a href="#d-info"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L40 16 L70 8 M40 16 L70 24 M10 32 L40 48 L70 40 M40 48 L70 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 32 L40 16 L70 24" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. Információ</b><span>filtráció, előrejelezhetőség</span></a></li>
    <li><a href="#d-sf"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="20" width="30" height="30" fill="currentColor" opacity=".45"/><rect x="74" y="20" width="30" height="30" fill="var(--hero-accent)"/><path d="M48 30 H70 M70 40 H48" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>2. Önfinanszírozás</b><span>átrendezés pénz nélkül</span></a></li>
    <li><a href="#d-claim"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 H60 L100 12" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>3. Követelések</b><span>európai és útfüggő</span></a></li>
    <li><a href="#d-hedge"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 14 C 40 60, 80 60, 110 14" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><circle cx="60" cy="48" r="5" fill="var(--hero-accent)"/></svg><b>4. Hedge, ár</b><span>a legkisebb fedező tőke</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#d-hatter">Elmélet</a><a href="#d-info">Információ</a><a href="#d-strat">Stratégia</a><a href="#d-sf">Önfinanszírozás</a><a href="#d-claim">Követelések</a><a href="#d-hedge">Hedge, fair ár</a><a href="#d-bin">Bináris piac</a><a href="#d-folyamat">Folyamat</a><a href="#d-hibak">Hibák</a><a href="#d-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="d-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Valószínűségi mező</b><i>(Ω, 𝒜, P)</i><p>Ω a lehetséges kimenetek (a „világ lehetséges állapotai”, itt: a lehetséges árpályák) halmaza, 𝒜 azoknak az eseményeknek a családja, amelyekhez valószínűséget rendelünk, P a valószínűség. Egy ω ∈ Ω egy teljes árpálya.</p></div>
  <div><b>σ-algebra mint információ</b><i>information</i><p>Egy σ-algebra azokat az eseményeket tartalmazza, amelyekről (egy adott tudás birtokában) el tudjuk dönteni, bekövetkeztek-e. Ha egy X változó mérhető a σ(Y₁, …, Yₙ) σ-algebrára, akkor X az Y-ok függvénye: ha ismerjük az Y-okat, X-et ki tudjuk számolni.</p></div>
  <div><b>Filtráció</b><i>filtration</i><p>Időben bővülő σ-algebrák sorozata: $\mathcal{F}_0 \subseteq \mathcal{F}_1 \subseteq \dots$ Az $\mathcal{F}_t$ a t-edik időpontig megismerhető információ. Itt a részvényárak generálják: $\mathcal{F}_t = \sigma(S(0), \dots, S(t))$.</p></div>
  <div><b>Adaptált folyamat</b><i>adapted</i><p>Az X(t) folyamat adaptált, ha minden t-re $\mathcal{F}_t$-mérhető: a t-edik időpontban már ismerjük az értékét. Az árak és az értékfolyamat ilyenek.</p></div>
  <div><b>Előrejelezhető folyamat</b><i>predictable</i><p>Az X(t) előrejelezhető, ha $\mathcal{F}_{t-1}$-mérhető: egy lépéssel korábban, a t−1-edik időpontban már tudjuk. A befektetési döntés ilyen: a t-edik periódusra szóló portfóliót a t−1-edik időpontban állítjuk össze, mielőtt az új ár kiderül.</p></div>
  <div><b>Kötvény és részvény</b><i>bond, stock</i><p>A „kötvény” itt egy kockázatmentes bankbetét fix r kamattal: $B(t) = (1+r)B(t-1)$, értéke nem véletlen. A részvény S(t) ára véletlen. Csak ez a két eszköz van a piacon.</p></div>
  <div><b>Befektetési stratégia</b><i>trading strategy</i><p>Egy $\pi = (\beta(t), \gamma(t))$ előrejelezhető folyamatpár: β(t) a kötvényből, γ(t) a részvényből tartott darabszám a t-edik periódusban. Lehet negatív is: negatív β hitelfelvétel, negatív γ fedezetlen eladás (short).</p></div>
  <div><b>Értékfolyamat</b><i>value process</i><p>A portfólió értéke a t-edik kereskedés után: $V(t) = \beta(t)B(t) + \gamma(t)S(t)$. Ha hangsúlyozni akarjuk, melyik stratégiáé, $V_\pi(t)$-t írunk.</p></div>
  <div><b>Önfinanszírozó stratégia</b><i>self-financing</i><p>Az átrendezéskor a portfólió értéke nem változik: nem teszünk be és nem veszünk ki pénzt (nincs tranzakciós költség, osztalék). A kötvény- és részvényállomány csak egymás rovására változhat. Halmazuk: SF.</p></div>
  <div><b>Származtatott követelés</b><i>contingent claim, derivatíva</i><p>Egy $f_T = f(S(0), \dots, S(T))$ valószínűségi változó: lejáratkor ennyit kell fizetni, és az összeg a részvényár pályájától függ. Európai, ha csak S(T)-től függ; útfüggő (például ázsiai, lookback), ha a pálya korábbi pontjaitól is.</p></div>
  <div><b>Fedezeti stratégia (hedge)</b><i>hedge, superhedge</i><p>Egy v kezdőtőkéjű önfinanszírozó stratégia, amelynek lejáratkori értéke <b>minden</b> kimenetben legalább a kifizetés: $V_\pi(T, \omega) \ge f_T(\omega)$. Minimális (replikáló), ha egyenlőség áll fenn minden ω-ra.</p></div>
  <div><b>Fair ár, arbitrázs</b><i>fair price, arbitrage</i><p>A fair ár az a legkisebb kezdőtőke, amellyel létezik fedezeti stratégia. Arbitrázs: kockázat nélküli biztos nyereség. Ha az opció ára eltérne a fair ártól, az egyik fél arbitrázst érhetne el.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A jegyzet történeti bevezetője szerint a pénzügyi matematika sokáig csak kamatszámítás volt. 1900-ban Louis Bachelier, Henri Poincaré tanítványa a párizsi tőzsde árait független, normális növekményű folyamattal modellezte, vagyis lényegében a Brown-mozgást vezette be öt évvel Einstein előtt; munkáját kevéssé értékelték. Paul Samuelson 1965-ben (Leonard Savage figyelmeztetésére) a geometriai Brown-mozgásra cserélte a modellt, hogy az ár ne lehessen negatív. 1973-ban nyílt az első opciós tőzsde Chicagóban (CBOE), és ugyanabban az évben vezette le Black, Scholes és Merton az opcióárazási formulát. Stephen Ross 1973–76-ban fogalmazta meg, hogy az arbitrázs hiánya ekvivalens a kockázatsemleges árazással; Cox, Ross és Rubinstein 1979-ben a binomiális modellt; Harrison és Kreps 1979-ben, Harrison és Pliska 1981-ben a martingálelméleti keretet. A tárgy felépítése Sirjáev, Kabanov, Kramkov és Melnyikov összefoglaló cikkein, valamint Elliott és Kopp könyvén alapul: a diszkrét időben minden fogalom elemi eszközökkel tárgyalható, és utána látszik, mi lesz nehezebb folytonos időben.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Csak a múltból dönthetünk</strong><p>A stratégia előrejelezhető: a következő periódus portfólióját a jelenlegi információ alapján rakjuk össze. Ez zárja ki, hogy „belelássunk a jövőbe” (és a bennfentes kereskedést).</p></div>
  <div class="tile t2"><strong>Pénz nem jön, nem megy</strong><p>Önfinanszírozó stratégiánál az érték csak az árak változásából keletkezik: $\Delta V = \beta\Delta B + \gamma\Delta S$. Így a kezdőtőke és a stratégia egyértelműen meghatározza az értékfolyamatot.</p></div>
  <div class="tile t3"><strong>Az ár a fedezés költsége</strong><p>Egy derivatíva fair ára nem a várható kifizetése, hanem az a legkisebb tőke, amellyel minden kimenetben fedezni lehet. Ebből lesz a következő fejezetben a martingálmérték szerinti várható érték.</p></div>
</div>

<details class="derive"><summary>Levezetés: az önfinanszírozás egyenlete, az értékváltozás felbontása és az alsó korlát a fedező tőkére</summary>
<p><b>1. Az önfinanszírozás egyenlete.</b> A t-edik kereskedés után a portfólió értéke $V(t) = \beta(t)B(t) + \gamma(t)S(t)$. Átrendezzük (még a régi árakon) $\beta(t+1)$ kötvényre és $\gamma(t+1)$ részvényre; önfinanszírozásnál ez nem változtat az értéken: $V(t) = \beta(t+1)B(t) + \gamma(t+1)S(t)$. A két egyenlet különbsége</p>
$$0 = \Delta\beta(t+1)B(t) + \Delta\gamma(t+1)S(t), \qquad \Delta\beta(t) = \beta(t) - \beta(t-1)$$
<p>(1.1). Szokásos alakja egy indexszel eltolva $0 = \Delta\beta(t)B(t-1) + \Delta\gamma(t)S(t-1)$: amennyit a részvényre költünk, annyit veszünk ki a kötvényből, és fordítva.</p>
<p><b>2. Az érték csak az árakból változik.</b> Önfinanszírozásnál $V(t-1) = \beta(t)B(t-1) + \gamma(t)S(t-1)$ is igaz, ezt $V(t)$-ből kivonva</p>
$$\Delta V(t) = \beta(t)\Delta B(t) + \gamma(t)\Delta S(t), \qquad V(t) = v_0 + \sum_{s=1}^{t}\big(\beta(s)\Delta B(s) + \gamma(s)\Delta S(s)\big)$$
<p>Ez a diszkrét idejű „sztochasztikus integrál”: folytonos időben $\int \beta\,dB + \int \gamma\,dS$ lesz belőle.</p>
<p><b>3. Kamat plusz kockázatos többlet.</b> A bináris piacon $\Delta B(t) = rB(t-1)$ és $\Delta S(t) = \rho(t)S(t-1)$. Behelyettesítve, és $r\gamma(t)S(t-1)$-et hozzáadva és levonva:</p>
$$\Delta V(t) = r\underbrace{\big(\beta(t)B(t-1) + \gamma(t)S(t-1)\big)}_{V(t-1)} + \gamma(t)S(t-1)\big(\rho(t) - r\big) = rV(t-1) + \gamma(t)S(t-1)\big(\rho(t) - r\big)$$
<p>Az első tag az egész portfólió kockázatmentes kamata, a második a kockázatot hordozó tag: a részvénybe fektetett összeg szorozva a részvény kamat feletti hozamával.</p>
<p><b>4. A fedezéshez legalább mennyi tőke kell? (egy periódus)</b> Legyen $S(1) \in \{(1+b)S_0, (1+a)S_0\}$, a kifizetés $f_u$, illetve $f_d$. A v kezdőtőkéjű, γ részvényt tartó stratégia értéke $V(1) = (v - \gamma S_0)(1+r) + \gamma S(1)$. A fedezés feltétele mindkét állapotban $V(1) \ge f$, ebből</p>
$$v \ \ge\ v(\gamma) = \max\Big\{\gamma S_0 + \frac{f_u - \gamma(1+b)S_0}{1+r},\ \ \gamma S_0 + \frac{f_d - \gamma(1+a)S_0}{1+r}\Big\}$$
<p>A két kifejezés γ-ban lineáris, az egyik nő, a másik csökken, így a maximumuk minimuma ott van, ahol egyenlők: $\gamma^* = \dfrac{f_u - f_d}{(b-a)S_0}$. Ez a <b>minimális hedge</b>: lejáratkor pontosan a kifizetést adja mindkét állapotban, és a hozzá tartozó $v(\gamma^*)$ a fair ár.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Csak egész időpontokban (t = 0, 1, …, T) lehet kereskedni, és az időhorizont véges.</b> Ettől lesz minden összeg véges, és minden fogalom elemi valószínűségszámítással kezelhető. Folytonos időben a stratégia értékének változása sztochasztikus integrál, és végtelen horizonton olyan „duplázó” stratégiák is lehetségesek, amelyeket külön ki kell zárni.</p>
<p><b>2. Nincsenek tranzakciós költségek, adók és osztalék.</b> Enélkül az önfinanszírozás nem írható fel egyenlőséggel: minden átrendezés pénzt vonna ki a portfólióból. A valóságban a költségek miatt a folyamatos újrafedezés drága, ezért fedeznek ritkábban, és ezért van árrés.</p>
<p><b>3. Az eszközök tetszőlegesen oszthatók, és korlátlanul lehet hitelt felvenni és fedezetlenül eladni.</b> A β és a γ bármilyen valós szám lehet. Ez kell ahhoz, hogy a replikáló stratégia mindig megvalósítható legyen; korlátozások (például short-tilalom) mellett az ár csak egy intervallumba szorítható.</p>
<p><b>4. A kötvény kamatlába r ≥ 0 állandó és nem véletlen.</b> Így a kötvény lesz a pénzegység, amellyel diszkontálunk. Véletlen kamat esetén a diszkontálás is véletlen, és a kamatlábmodellek világába jutunk.</p>
<p><b>5. Az információt a részvényárak generálják.</b> $\mathcal{F}_t = \sigma(S(0), \dots, S(t))$: minden lényeges információ megjelenik az árban (a jegyzet ezt a hatékony piacok hipotézisével azonosítja), tehát nincs bennfentes információ. A stratégia ehhez a filtrációhoz képest előrejelezhető.</p>
<p><b>6. A bináris piacon a hozamok függetlenek, azonos eloszlásúak, két értékűek, és −1 &lt; a &lt; r &lt; b.</b> A −1 alsó korlát az ár pozitivitásához kell. Ha $r \le a$ lenne, senki nem tartana kötvényt (a részvény mindig legalább annyit hoz), ha $b \le r$, senki nem tartana részvényt: mindkét eset arbitrázst jelentene.</p>
<p><b>7. A fedezésnek minden kimenetben teljesülnie kell, nem csak 1 valószínűséggel vagy átlagosan.</b> Ez a fair ár definíciójának lényege: az eladó semmilyen kimenetben nem veszíthet. Ezért nem függ az ár a fizikai valószínűségtől (p-től), csak attól, hogy mely kimenetek lehetségesek.</p>
</div>
</section>

<section class="sec" id="d-info">
<h2><span class="num">1</span>Információ: filtráció, adaptált és előrejelezhető folyamat</h2>
<p>A kereskedés mindig az árak aktuális és múltbeli értékének ismeretében zajlik. Ezt a „tudást” matematikailag σ-algebrával írjuk le. A kulcs a <b>függvényreprezentációs tétel</b>: ha egy X valószínűségi változó mérhető a $\sigma(Y_1, \dots, Y_n)$ σ-algebrára, akkor létezik olyan g Borel-mérhető függvény, hogy $X = g(Y_1, \dots, Y_n)$. Ha tehát az Y-okat megfigyeltük, X-ben nincs további véletlen: kiszámolható. Ezért az $\mathcal{F}_t = \sigma(S(0), \dots, S(t))$ σ-algebra éppen „mindaz, ami a t-edik időpontig az árakból kiszámítható”. Mivel $S(0) = s_0$ konstans, $\mathcal{F}_0 = \{\emptyset, \Omega\}$ a triviális σ-algebra: kezdetben semmi véletlen nem ismert.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Adaptált</span>$$X(t)\ \text{ is }\ \mathcal{F}_t\text{-mérhető}$$<p>A t-edik időpontban már ismert. Ilyenek az árak, az értékfolyamat, egy opció pillanatnyi értéke.</p></div>
  <div class="fcard"><span class="flabel">Előrejelezhető</span>$$X(t)\ \text{ is }\ \mathcal{F}_{t-1}\text{-mérhető}$$<p>Már egy lépéssel korábban ismert. Ilyen a t-edik periódusra szóló portfólió: β(t) és γ(t). Minden előrejelezhető folyamat adaptált is, fordítva nem.</p></div>
  <div class="fcard"><span class="flabel">Folytonos időben</span>$$\mathcal{F}_{t-} = \sigma\Big(\bigcup_{s \lt t}\mathcal{F}_s\Big)$$<p>$\mathcal{F}_{t-1}$ szerepét a t előtti σ-algebrák bal oldali határértéke veszi át. Folytonos filtrációnál (Wiener-folyamat) ez egybeesik $\mathcal{F}_t$-vel, és a két fogalom ugyanaz; ugró folyamatoknál a különbség újra lényeges.</p></div>
</div>
</section>

<section class="sec" id="d-strat">
<h2><span class="num">2</span>Befektetési stratégia és értékfolyamat</h2>
<p>A kezdőtőke $v_0$, amelynek egy része kötvényben, másik része részvényben van: $V(0) = v_0 = \beta(0)B(0) + \gamma(0)S(0)$, és itt minden mennyiség determinisztikus. Az első kereskedés előtt a stratégia szerint átrendezzük a portfóliót $\beta(1)$ kötvényre és $\gamma(1)$ részvényre, értéke ekkor $\beta(1)B(0) + \gamma(1)S(0)$. Ezután a piacon kialakul az új ár, $B(1)$ és $S(1)$, és a befektetés értéke $V(1) = \beta(1)B(1) + \gamma(1)S(1)$ lesz. Általában a t-edik kereskedés után $\beta(t+1)$ és $\gamma(t+1)$ már ismert (előrejelezhető), ezért ezekre rendezzük át a portfóliót, és a $t+1$-edik kereskedés után</p>
<div class="fcard wide">$$V(t+1) = \beta(t+1)B(t+1) + \gamma(t+1)S(t+1)$$<p>Az időzítés a lényeg: a portfóliót a régi áron rakjuk össze, és az új áron értékeljük. A β(t), γ(t) véletlen, de a t−1-edik kereskedés után már kiszámítható a korábbi árakból.</p></div>
</section>

<section class="sec" id="d-sf">
<h2><span class="num">3</span>Önfinanszírozó stratégia</h2>
<p>A stratégia önfinanszírozó, ha a portfólió átrendezésekor az értéke nem változik: $V(t) = \beta(t)B(t) + \gamma(t)S(t) = \beta(t+1)B(t) + \gamma(t+1)S(t)$. Ha $V(t) \lt \beta(t+1)B(t) + \gamma(t+1)S(t)$, akkor <b>tőkebevonás</b> történik (pénzt tettünk be), ha $V(t) \gt \dots$, akkor <b>tőkekivonás</b> (osztalék, tranzakciós költség, fogyasztás). Önfinanszírozásnál a kezdőtőke és a stratégia egyértelműen meghatározza az értékfolyamatot; valójában elég a γ(t) részvénypozíciót megadni, a kötvényállomány az önfinanszírozásból adódik: $\beta(t+1) = \big(V(t) - \gamma(t+1)S(t)\big)/B(t)$.</p>
<div class="deal" data-deal="sfcf"></div>
<div class="viz" id="viz-sf"></div>
</section>

<section class="sec" id="d-claim">
<h2><span class="num">4</span>Származtatott követelések</h2>
<p>Egy f mérhető, legfeljebb T+1 változós valós függvény a kifizetésfüggvény, és az $f_T = f(S(0), \dots, S(T))$ valószínűségi változó a <b>származtatott követelés</b> (derivatíva, contingent claim). Az <b>európai típusú</b> követelés csak a lejáratkori ártól függ: $f_T = f(S(T))$. Az opciók speciális származtatott követelések:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Európai vételi opció (vanilla call)</span>$$f_T = \big(S(T) - K\big)^{+}$$<p>A tulajdonos T-ben K kötési áron (strike) megveheti a részvényt; ha S(T) &gt; K, él a jogával. A $(x)^+ = \max(x, 0)$ a pozitív rész.</p></div>
  <div class="fcard"><span class="flabel">Gallér (collar)</span>$$f_T = \min\big[\max(K_1, S(T)), K_2\big],\ K_1 \lt K_2$$<p>A nagy árcsökkenést és -növekedést is ellensúlyozza: a kifizetés legalább $K_1$, ha az ár $K_1$ alatt van, és legfeljebb $K_2$, ha felette.</p></div>
  <div class="fcard"><span class="flabel">Boston opció</span>$$f_T = \big(S(T) - K_1\big)^{+} - (K_2 - K_1)$$<p>Egy $K_1$ kötési árú vételi opció, amelyet egy lejáratkor fizetett költség terhel; az értéke negatív is lehet, ha nem hívják le.</p></div>
  <div class="fcard"><span class="flabel">Lookback (lebegő kötési árú) vételi opció</span>$$f_T = S(T) - M(T),\ M(T) = \min_{s \le T} S(s)$$<p>A tulajdonos a futamidő alatti legalacsonyabb áron veheti meg a részvényt. A pozitív rész itt felesleges, mert $S(T) \ge M(T)$.</p></div>
  <div class="fcard"><span class="flabel">Ázsiai opció</span>$$f_T = \big(S(T) - K_T\big)^{+},\ K_T = \frac{S(0) + \dots + S(T)}{T+1}$$<p>A kötési ár az átlagár. A lookback és az ázsiai opció <b>útfüggő</b>: a teljes árpályától függ, nem csak a végponttól.</p></div>
</div>
<div class="viz" id="viz-pay"></div>
</section>

<section class="sec" id="d-hedge">
<h2><span class="num">5</span>Fedezeti stratégia és fair ár</h2>
<p>Egy π önfinanszírozó stratégia az $f_T$ követelés v kezdőtőkéjű <b>fedezeti stratégiája</b> ($(v, f_T)$-hedge), ha $V_\pi(0) = v$ és minden ω-ra $V_\pi(T, \omega) \ge f_T(\omega)$. <b>Minimális</b>, ha minden ω-ra egyenlőség áll. A követelés <b>fair ára</b> a legkisebb kezdőtőke, amellyel létezik fedezeti stratégia:</p>
<div class="fcard wide">$$C_{f_T} = \inf\{v \gt 0 : \exists\,\pi \in \text{SF},\ \pi\ \text{egy}\ (v, f_T)\text{-hedge}\}$$<p>Ha az eladó ennyit kap, van olyan stratégiája, amellyel minden kimenetben teljesíteni tudja a szerződést. Ha kevesebbet kapna, nem érné meg eladnia (valamelyik kimenetben veszítene). Ha többet kapna, $C_{f_T}$-ből fedezné a kötelezettségét, a különbözetet kockázat nélkül megtartaná: ez arbitrázs lenne.</p></div>
<div class="deal" data-deal="seller"></div>
<div class="viz" id="viz-hedge"></div>
</section>

<section class="sec" id="d-bin">
<h2><span class="num">6</span>A bináris piac</h2>
<p>A legegyszerűbb részvényármodell: $S(t) = (1 + \rho(t))S(t-1)$, ahol a $\rho(1), \rho(2), \dots$ hozamok függetlenek, azonos eloszlásúak, és vagy a, vagy b értéket vesznek fel, $-1 \lt a \lt r \lt b$, $P(\rho(t) = b) = p$, $P(\rho(t) = a) = q = 1 - p$. A p általában nem ismert, és minden befektető másnak gondolja (szubjektív valószínűség); ezért nem egy mértéket, hanem $P_p$ mértékek egy családját tekintjük. A modellből</p>
<div class="fcard wide">$$S(t) = s_0\prod_{s=1}^{t}\big(1 + \rho(s)\big), \qquad \mathbb{E}\,S(t) = s_0\,(1 + bp + aq)^{t}, \qquad \Delta V(t) = rV(t-1) + \gamma(t)S(t-1)\big(\rho(t) - r\big)$$<p>A harmadik képlet szerint a portfólió értékváltozása csak a második tagban tér el a kamatozó betéttől; ez a tag hordozza a kockázatot. A következő fejezetben megkeressük azt a $p^*$ valószínűséget, amely mellett ez a tag várható értékben eltűnik: ez a martingálmérték.</p></div>
</section>

<section class="sec" id="d-folyamat">
<h2><span class="num">7</span>Hogyan zajlik egy kereskedési periódus, és hogyan fedez az opció eladója?</h2>
<ol class="steps">
  <li><span class="who">Befektető, t−1-ben</span><b>Az információ.</b> Ismert $S(0), \dots, S(t-1)$, vagyis $\mathcal{F}_{t-1}$, és a portfólió értéke $V(t-1)$.</li>
  <li><span class="who">Befektető, t−1-ben</span><b>Döntés.</b> Kiszámolja a következő periódus részvénypozícióját, γ(t)-t (például a replikáló képletből); ez $\mathcal{F}_{t-1}$-mérhető, tehát előrejelezhető.</li>
  <li><span class="who">Befektető, t−1-ben, a régi árakon</span><b>Átrendezés pénz nélkül.</b> Vesz vagy elad $\Delta\gamma(t)$ részvényt, és az ellenértéket a kötvényszámláról fizeti vagy oda teszi: $\beta(t) = (V(t-1) - \gamma(t)S(t-1))/B(t-1)$.</li>
  <li><span class="who">Piac, t-ben</span><b>Az új ár.</b> Kiderül ρ(t), vele $S(t)$; a kötvény $B(t) = (1+r)B(t-1)$.</li>
  <li><span class="who">Befektető, t-ben</span><b>Értékelés.</b> $V(t) = \beta(t)B(t) + \gamma(t)S(t)$, és $\Delta V(t) = rV(t-1) + \gamma(t)S(t-1)(\rho(t) - r)$.</li>
  <li><span class="who">Opció eladója, T-ben</span><b>Teljesítés.</b> Ha a stratégia fedező, $V(T) \ge f_T$: a portfólió likvidálásából kifizeti a vevőt; minimális hedge esetén semmi nem marad.</li>
</ol>
</section>

<section class="sec" id="d-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A stratégia adaptált: γ(t)-t a t-edik ár ismeretében választjuk.</b><p class="ok">✓ Előrejelezhető: γ(t) $\mathcal{F}_{t-1}$-mérhető. Ha a t-edik ár ismeretében választhatnánk, belelátnánk a jövőbe.</p></div>
  <div class="bad"><b>✗ Önfinanszírozó stratégiánál a portfólió értéke állandó.</b><p class="ok">✓ Csak az átrendezés pillanatában nem változik; a periódusok között az árakkal együtt változik: $\Delta V = \beta\Delta B + \gamma\Delta S$.</p></div>
  <div class="bad"><b>✗ A derivatíva ára a kifizetés várható értéke.</b><p class="ok">✓ A fair ár a legkisebb fedező tőke. A fizikai p szerinti várható érték p-től függ, az ár nem; a következő fejezetben látjuk, hogy egy speciális $p^*$ szerinti diszkontált várható érték.</p></div>
  <div class="bad"><b>✗ A hedge-nek 1 valószínűséggel kell teljesülnie.</b><p class="ok">✓ A jegyzet definíciója szerint minden ω-ra (a véges bináris modellben ez ugyanaz, ha minden pálya pozitív valószínűségű).</p></div>
  <div class="bad"><b>✗ Az európai opció az, amit Európában kötnek.</b><p class="ok">✓ Európai: csak lejáratkor hívható le, a kifizetés csak S(T)-től függ. Amerikai: bármikor lehívható T-ig. Bermuda: előre rögzített időpontokban.</p></div>
  <div class="bad"><b>✗ A bináris modellben bármilyen a és b megengedett.</b><p class="ok">✓ Kell $-1 \lt a \lt r \lt b$; különben az ár negatív lehetne, vagy arbitrázs volna.</p></div>
</div>
</section>

<section class="sec" id="d-quiz">
<h2><span class="num">9</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Mi a különbség az adaptált és az előrejelezhető folyamat között? Melyik a stratégia, melyik az értékfolyamat?</summary>
<div class="ans">Adaptált: $\mathcal{F}_t$-mérhető (t-ben ismert); előrejelezhető: $\mathcal{F}_{t-1}$-mérhető (már t−1-ben ismert). A stratégia (β(t), γ(t)) előrejelezhető, az értékfolyamat V(t) és az árak adaptáltak.</div></details>
<details><summary>Írd fel az önfinanszírozás egyenletét, és értelmezd!</summary>
<div class="ans">$0 = \Delta\beta(t)B(t-1) + \Delta\gamma(t)S(t-1)$: az átrendezéskor a kötvény- és a részvényállomány értékének változása kioltja egymást, nincs tőkebevonás és -kivonás. Ekvivalens alak: $\Delta V(t) = \beta(t)\Delta B(t) + \gamma(t)\Delta S(t)$, vagyis érték csak az árváltozásból keletkezhet.</div></details>
<details><summary>Vezesd le, hogy a bináris piacon önfinanszírozó stratégiára $\Delta V(t) = rV(t-1) + \gamma(t)S(t-1)(\rho(t) - r)$!</summary>
<div class="ans">$\Delta V = \beta\,rB(t-1) + \gamma\rho S(t-1)$; hozzáadva és levonva $r\gamma S(t-1)$-et: $r(\beta B(t-1) + \gamma S(t-1)) + \gamma S(t-1)(\rho - r)$, és önfinanszírozás miatt a zárójel $V(t-1)$.</div></details>
<details><summary>S(0) = 100, r = 5%, a = −10%, b = 20%. Mekkora a minimális hedge és a fair ár egy periódusra egy K = 100 kötési árú vételi opciónál?</summary>
<div class="ans">$f_u = 20$, $f_d = 0$, $\gamma^* = 20/(0{,}3\cdot 100) = 0{,}6667$. A fair ár $v = \gamma^* S_0 + (f_d - \gamma^*(1+a)S_0)/(1+r) = 66{,}67 - 60/1{,}05 = 9{,}52$. (Ellenőrzés a következő fejezet képletével: $p^* = (0{,}05+0{,}1)/0{,}3 = 0{,}5$, $0{,}5\cdot 20/1{,}05 = 9{,}52$.)</div></details>
<details><summary>Miért kell −1 &lt; a &lt; r &lt; b?</summary>
<div class="ans">$a \gt -1$ az ár pozitivitásához. Ha $r \le a$, a részvény mindig legalább a kamatot hozza: hitelből részvényt venni arbitrázs. Ha $b \le r$, a részvényt shortolni és betétbe tenni arbitrázs.</div></details>
<details><summary>Melyik útfüggő a következők közül: vanilla call, collar, Boston, lookback, ázsiai? Miért számít ez?</summary>
<div class="ans">A lookback és az ázsiai útfüggő (a minimumtól, illetve az átlagártól függ), a többi európai típusú. Útfüggő kifizetésnél ugyanahhoz a végső árhoz több kifizetés tartozhat, ezért a binomiális fán nem lehet a csomópontokat összevonni: $2^T$ pályát kell követni.</div></details>
<details><summary>Mi a fair ár definíciója, és miért vezetne arbitrázshoz, ha az opció drágább lenne?</summary>
<div class="ans">A legkisebb v, amellyel létezik önfinanszírozó $(v, f_T)$-hedge. Ha az eladó ennél többet kap, a fair árból fedezi a kötelezettségét minden kimenetben, a többletet kockázat nélkül megtartja.</div></details>
</div>
</section>
`;

  // ---------- 3. Önfinanszírozó stratégia lépésről lépésre ----------
  function vizSF(root) {
    const f = frame(root, 'Önfinanszírozó stratégia három periódusban', 'Válaszd ki a részvényár pályáját (fel: 1 + b, le: 1 + a) és a részvénypozíciót periódusonként. A kötvényállományt az önfinanszírozás határozza meg: az átrendezés a régi áron történik, pénz nem jön és nem megy. A grafikon a portfólió értékét mutatja a csak kötvénybe fektetett v₀(1 + r)ᵗ összeghez képest.');
    const path = [1, 0, 1];
    [0, 1, 2].forEach(k => modeButtons(f, [`${k + 1}. lépés: fel`, `${k + 1}. lépés: le`], i => { path[k] = i === 0 ? 1 : 0; upd(); }, path[k] ? 0 : 1));
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.3, max: 0, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sV = slider(f.ctr, { label: 'Kezdőtőke v₀', min: 50, max: 200, step: 10, value: 100, format: n0 }, upd);
    const sG = [0.5, 0.3, 0.6].map((g, k) => slider(f.ctr, { label: `Részvénypozíció γ(${k + 1})`, min: -1.5, max: 1.5, step: 0.1, value: g, format: n1 }, upd));
    function upd() {
      const r = sR.value, a = sA.value, b = sB.value, v0 = sV.value, S = [100], B = [1], beta = [], gam = sG.map(s => s.value), V = [v0], trade = [];
      for (let t = 1; t <= 3; t++) {
        const rho = path[t - 1] ? b : a; beta[t] = (V[t - 1] - gam[t - 1] * S[t - 1]) / B[t - 1];
        trade.push((gam[t - 1] - (t > 1 ? gam[t - 2] : 0)) * S[t - 1]);
        S[t] = S[t - 1] * (1 + rho); B[t] = B[t - 1] * (1 + r); V[t] = beta[t] * B[t] + gam[t - 1] * S[t];
      }
      const bond = [0, 1, 2, 3].map(t => v0 * B[t]), all = V.concat(bond);
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-0.2, 3.2], label: 'Időpont t', ticks: 4, format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [niceDn(Math.min(...all) - 5, 10), niceUp(Math.max(...all) + 5, 10)], label: 'Érték', format: n0 },
        legend: [{ label: 'V(t): a stratégia értéke', color: C1 }, { label: 'v₀(1 + r)ᵗ: csak kötvény', color: C4 }],
        series: [{ type: 'line', data: bond.map((v, t) => [t, v]), color: C4, width: 2, dash: '6 4' }, { type: 'line', data: V.map((v, t) => [t, v]), color: C1, width: 2.4 }, { type: 'points', data: V.map((v, t) => [t, v]), color: C1, r: 6 }],
        tooltip: p => `t = ${n0(p[0])}: ${n2(p[1])}` });
      f.out.innerHTML = `<span>Árpálya: <b>${S.map(n1).join(' → ')}</b></span><span>V(3) = <b>${n2(V[3])}</b></span><span>Csak kötvény: <b>${n2(bond[3])}</b></span>`;
      const steps = [];
      for (let t = 1; t <= 3; t++) {
        const rho = path[t - 1] ? b : a, dV = V[t] - V[t - 1], g = gam[t - 1];
        steps.push([`<b>${t}. periódus.</b> Átrendezés a ${t - 1}. időpontban a régi áron (${n1(S[t - 1])}): ${t === 1 ? 'a kezdőtőkéből' : `${n2(Math.abs(trade[t - 1]))} értékű részvényt ${trade[t - 1] >= 0 ? 'veszünk a kötvényszámla terhére' : 'adunk el, és a kötvényszámlára tesszük'}`}. A kötvényállomány az önfinanszírozásból:`, String.raw`\beta(${t}) = \frac{V(${t - 1}) - \gamma(${t})S(${t - 1})}{B(${t - 1})} = \frac{${F(V[t - 1])} - ${pr(g, 1)}\cdot ${F(S[t - 1])}}{${F(B[t - 1], 4)}} = ${F(beta[t], 3)}`]);
        steps.push([`Az új ár: \\(\\rho(${t}) = ${F(rho, 2)}\\), \\(S(${t}) = ${F(S[t])}\\), \\(B(${t}) = ${F(B[t], 4)}\\). Az érték, és ellenőrzés a felbontással (kamat plusz kockázatos többlet):`, String.raw`V(${t}) = ${F(beta[t], 3)}\cdot ${F(B[t], 4)} + ${pr(g, 1)}\cdot ${F(S[t])} = ${F(V[t])}, \qquad \Delta V = ${F(r, 3)}\cdot ${F(V[t - 1])} + ${pr(g, 1)}\cdot ${F(S[t - 1])}\cdot(${F(rho, 2)} - ${F(r, 3)}) = ${F(dV)}`]);
      }
      steps.push(['Próbáld ki: γ = 0 minden periódusban: a stratégia a csak kötvény vonalán halad. Negatív γ (short) esetén a lefelé mozgó ár nyereséget hoz. Bármit állítasz be, az átrendezéskor a portfólió értéke nem változik, ezt a fenti ábra pénzáram-idővonala mutatja.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. Kifizetések a bináris fa összes pályáján ----------
  function vizPay(root) {
    const f = frame(root, 'Európai és útfüggő kifizetések a négylépéses bináris fa mind a 16 pályáján', 'Minden pont egy árpálya: a vízszintes tengelyen a lejáratkori ár S(4), a függőlegesen a kifizetés. Az európai típusú követeléseknél egy S(4)-hez egyetlen kifizetés tartozik, az útfüggőknél (lookback, ázsiai) ugyanahhoz a végső árhoz több is: a pálya számít.');
    let kind = 0;
    const KINDS = ['Vanilla call', 'Gallér (collar)', 'Boston opció', 'Lookback call', 'Ázsiai opció'];
    modeButtons(f, KINDS, i => { kind = i; upd(); });
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.3, max: -0.02, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const sK1 = slider(f.ctr, { label: 'Kötési ár K (illetve K₁)', min: 70, max: 130, step: 1, value: 100, format: n0 }, upd);
    const sK2 = slider(f.ctr, { label: 'K₂ (gallér felső határa; Boston: K₂ − K₁ a költség)', min: 100, max: 160, step: 1, value: 115, format: n0 }, upd);
    function pay(k, P, K1, K2) {
      const ST = P[P.length - 1];
      if (k === 0) return Math.max(ST - K1, 0);
      if (k === 1) return Math.min(Math.max(K1, ST), Math.max(K1, K2));
      if (k === 2) return Math.max(ST - K1, 0) - (K2 - K1);
      if (k === 3) return ST - Math.min(...P);
      return Math.max(ST - P.reduce((s, x) => s + x, 0) / P.length, 0);
    }
    function upd() {
      const a = sA.value, b = sB.value, K1 = sK1.value, K2 = sK2.value, rows = [];
      for (let m = 0; m < 16; m++) { const P = [100]; const ups = []; for (let t = 0; t < 4; t++) { const u = (m >> (3 - t)) & 1; ups.push(u); P.push(P[t] * (1 + (u ? b : a))); } rows.push({ P, ups, f: pay(kind, P, K1, K2) }); }
      const xs = rows.map(r => r.P[4]), ys = rows.map(r => r.f), xLo = niceDn(Math.min(...xs) - 5, 10), xHi = niceUp(Math.max(...xs) + 5, 10);
      const ref = []; for (let x = xLo; x <= xHi; x += (xHi - xLo) / 80) ref.push([x, Math.max(x - K1, 0)]);
      const yLo = Math.min(0, niceDn(Math.min(...ys) - 2, 10)), yHi = niceUp(Math.max(...ys, ...ref.map(p => p[1])) + 2, 10);
      const ser = [{ type: 'line', data: ref, color: MUTED, width: 1.5, dash: '5 4', hover: false }, { type: 'hline', value: 0, color: MUTED, dash: '2 4' }, { type: 'points', data: rows.map(r => [r.P[4], r.f]), color: kind >= 3 ? C2 : C1, r: 6 }];
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [xLo, xHi], label: 'Lejáratkori ár S(4)', format: n0 }, y: { domain: [yLo, yHi], label: 'Kifizetés f₄', format: n0 },
        legend: [{ label: KINDS[kind] + ' (pályánként)', color: kind >= 3 ? C2 : C1, point: true }, { label: 'vanilla call K-val (viszonyítás)', color: MUTED }],
        series: ser, tooltip: p => { const r = rows.find(q => Math.abs(q.P[4] - p[0]) < 1e-9 && Math.abs(q.f - p[1]) < 1e-9); return r ? `pálya ${r.ups.map(u => (u ? 'F' : 'L')).join('')}: S = ${r.P.map(n0).join('→')}, f = ${n2(r.f)}` : ''; } });
      const distinctS = new Set(xs.map(x => x.toFixed(6))).size, distinctF = new Set(ys.map(y => y.toFixed(6))).size;
      f.out.innerHTML = `<span>Különböző S(4) értékek: <b>${distinctS}</b></span><span>Különböző kifizetések: <b>${distinctF}</b></span><span>${kind >= 3 ? '<b>Útfüggő</b>: a pálya is számít' : '<b>Európai típusú</b>: csak S(4) számít'}</span>`;
      const ex = rows[10], P = ex.P, avg = P.reduce((s, x) => s + x, 0) / 5, mn = Math.min(...P);
      const tex = [String.raw`(S(4) - K)^{+} = (${F(P[4])} - ${F(K1, 0)})^{+} = ${F(Math.max(P[4] - K1, 0))}`, String.raw`\min[\max(${F(K1, 0)}, ${F(P[4])}), ${F(Math.max(K1, K2), 0)}] = ${F(pay(1, P, K1, K2))}`,
        String.raw`(${F(P[4])} - ${F(K1, 0)})^{+} - (${F(K2, 0)} - ${F(K1, 0)}) = ${F(pay(2, P, K1, K2))}`, String.raw`S(4) - \min_{s} S(s) = ${F(P[4])} - ${F(mn)} = ${F(P[4] - mn)}`,
        String.raw`K_T = \frac{${P.map(x => F(x)).join(' + ')}}{5} = ${F(avg)}, \quad (S(4) - K_T)^{+} = ${F(Math.max(P[4] - avg, 0))}`];
      explain(f.calc, null, [
        ['A 16 pálya: minden lépésben fel (1 + b) vagy le (1 + a). Az S(4) csak a felfelé lépések számától függ (0–4), ezért csak 5 különböző végső ár van; a sorrend viszont a pálya többi pontját változtatja.', String.raw`S(4) = 100\,(1 + ${F(b, 2)})^{k}(1 ${a < 0 ? '-' : '+'} ${F(Math.abs(a), 2)})^{4-k}, \quad k = 0, \dots, 4`],
        [`Egy példa: a ${ex.ups.map(u => (u ? 'F' : 'L')).join('')} pálya árai ${P.map(n2).join(', ')}. A kiválasztott követelés kifizetése ezen a pályán:`, tex[kind]],
        ['Próbáld ki a lookback és az ázsiai opciót: ugyanazon S(4) fölött több pont is van (például FFLL és LLFF ugyanoda ér, de más a minimumuk és az átlaguk). A gallérnál a kifizetés K₁ és K₂ közé szorul; a Boston opció K₂ − K₁ költséggel eltolt vételi opció, és negatív is lehet.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Egyperiódusú fedezés: a legkisebb fedező tőke ----------
  function vizHedge(root) {
    const f = frame(root, 'Fedezés egy periódusra: mekkora kezdőtőke kell egy adott γ részvénypozícióval?', 'Egy vételi opciót akarunk fedezni egy periódusra. Adott γ részvénypozíció mellett v(γ) a legkisebb kezdőtőke, amellyel mindkét állapotban (fel, le) legalább a kifizetést kapjuk. A görbe minimuma a minimális (replikáló) hedge, értéke a fair ár. Bármely más γ is fedez, csak több tőkéből (szuperhedge).');
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 80, max: 118, step: 1, value: 100, format: n0 }, upd);
    const sG = slider(f.ctr, { label: 'A választott részvénypozíció γ', min: -0.5, max: 1.5, step: 0.01, value: 1, format: n2 }, upd);
    function upd() {
      const r = sR.value, a = sA.value, b = sB.value, K = sK.value, g = sG.value, S0 = 100, Su = S0 * (1 + b), Sd = S0 * (1 + a), fu = Math.max(Su - K, 0), fd = Math.max(Sd - K, 0);
      const vu = x => x * S0 + (fu - x * Su) / (1 + r), vd = x => x * S0 + (fd - x * Sd) / (1 + r), v = x => Math.max(vu(x), vd(x));
      const gs = (fu - fd) / (Su - Sd), vs = v(gs), gr = []; for (let x = -0.5; x <= 1.5001; x += 0.02) gr.push(x);
      const all = gr.map(v).concat([vs]); const yLo = niceDn(Math.min(...all, 0) - 2, 10), yHi = niceUp(Math.max(...all) + 2, 10);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [-0.5, 1.5], label: 'Részvénypozíció γ', format: n1 }, y: { domain: [yLo, yHi], label: 'Szükséges kezdőtőke v(γ)', format: n0 },
        legend: [{ label: 'feltétel a „fel” állapotban', color: C3 }, { label: 'feltétel a „le” állapotban', color: C2 }, { label: 'v(γ): a kettő maximuma', color: C1 }, { label: 'minimális hedge', color: C4, point: true }],
        series: [{ type: 'line', data: gr.map(x => [x, vu(x)]), color: C3, width: 1.5, dash: '5 4', hover: false }, { type: 'line', data: gr.map(x => [x, vd(x)]), color: C2, width: 1.5, dash: '5 4', hover: false },
          { type: 'line', data: gr.map(x => [x, v(x)]), color: C1, width: 2.6 }, { type: 'vline', value: g, color: MUTED, dash: '3 4' }, { type: 'points', data: [[g, v(g)]], color: C1, r: 6 }, { type: 'points', data: [[gs, vs]], color: C4, r: 7 }],
        tooltip: p => `γ = ${n2(p[0])}: v = ${n2(p[1])}` });
      const Vu = (v(g) - g * S0) * (1 + r) + g * Su, Vd = (v(g) - g * S0) * (1 + r) + g * Sd, ps = (r - a) / (b - a);
      f.out.innerHTML = `<span>A választott γ-hoz: v(γ) = <b>${n2(v(g))}</b></span><span>Minimális hedge: γ* = <b>${n3(gs)}</b>, fair ár <b>${n2(vs)}</b></span><span>Többlettőke: <b>${n2(v(g) - vs)}</b></span>`;
      explain(f.calc, null, [
        ['A két lehetséges lejáratkori ár és a vételi opció kifizetése:', String.raw`S_u = 100(1 + ${F(b, 2)}) = ${F(Su)},\ f_u = ${F(fu)}; \qquad S_d = 100(1 ${a < 0 ? '-' : '+'} ${F(Math.abs(a), 2)}) = ${F(Sd)},\ f_d = ${F(fd)}`],
        ['v kezdőtőkével és γ részvénnyel a maradék \\(v - \\gamma S_0\\) a kötvényben van; a lejáratkori érték mindkét állapotban legalább a kifizetés kell legyen. v-re rendezve:', String.raw`v \ge \gamma S_0 + \frac{f_u - \gamma S_u}{1+r}, \qquad v \ge \gamma S_0 + \frac{f_d - \gamma S_d}{1+r}`],
        [`A választott γ = ${n2(g)} mellett a nagyobbik korlát a szükséges tőke, és a lejáratkori értékek:`, String.raw`v(${F(g)}) = ${F(v(g))}, \qquad V_u = ${F(Vu)} \ge ${F(fu)}, \qquad V_d = ${F(Vd)} \ge ${F(fd)}`],
        ['A minimum ott van, ahol a két korlát egyenlő, vagyis mindkét állapotban pontosan a kifizetést kapjuk (minimális hedge):', String.raw`\gamma^* = \frac{f_u - f_d}{S_u - S_d} = \frac{${F(fu)} - ${F(fd)}}{${F(Su)} - ${F(Sd)}} = ${F(gs, 4)}, \qquad C = ${F(gs, 4)}\cdot 100 + \frac{${F(fd)} - ${F(gs, 4)}\cdot ${F(Sd)}}{${F(1 + r, 3)}} = ${F(vs)}`],
        ['Előzetes a következő fejezetből: ugyanez a szám kijön a \\(p^* = (r-a)/(b-a)\\) valószínűséggel számolt diszkontált várható kifizetésből is, és a fizikai p sehol nem szerepel.', String.raw`p^* = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(ps, 4)}, \qquad \frac{p^* f_u + (1-p^*)f_d}{1+r} = ${F((ps * fu + (1 - ps) * fd) / (1 + r))}`],
      ]);
    }
    upd();
  }

  KT.topics['pfm/diszkret'] = {
    glossary: {
      defs: {
        V: ['V(t)', 'Az értékfolyamat: a portfólió értéke a t-edik kereskedés után, β(t)B(t) + γ(t)S(t).'], v0: ['v₀, v', 'Kezdőtőke: a stratégia értéke a 0. időpontban.'],
        bt: ['β(t)', 'A t-edik periódusban tartott kötvény darabszáma (negatív: hitel). Előrejelezhető.'], gm: ['γ(t)', 'A t-edik periódusban tartott részvény darabszáma (negatív: short). Előrejelezhető.'],
        B: ['B(t)', 'A kötvény (kockázatmentes betét) ára: B(t) = (1 + r)B(t − 1).'], S: ['S(t)', 'A részvény ára a t-edik időpontban; véletlen.'], r: ['r', 'A kötvény állandó, nem véletlen kamatlába.'],
        rh: ['ρ(t)', 'A részvény t-edik periódusbeli hozama: S(t) = (1 + ρ(t))S(t − 1); a bináris piacon a vagy b.'], a: ['a', 'A bináris piac lefelé hozama (−1 < a < r).'], b: ['b', 'A bináris piac felfelé hozama (b > r).'],
        p: ['p', 'Annak (fizikai, szubjektív) valószínűsége, hogy ρ(t) = b.'], q: ['q', 'q = 1 − p, a lefelé lépés valószínűsége.'], ps: ['p*', 'A martingálmérték szerinti valószínűség: (r − a)/(b − a) (következő fejezet).'],
        Ft: ['𝓕_t', 'Filtráció: a t-edik időpontig ismert információ, σ(S(0), …, S(t)).'], sig: ['σ(·)', 'A zárójelben lévő változók által generált σ-algebra.'],
        D: ['Δ', 'Differencia: ΔX(t) = X(t) − X(t − 1).'], fT: ['f_T', 'Származtatott követelés: a lejáratkori kifizetés, a részvényár-pálya függvénye.'], K: ['K', 'Kötési ár (strike).'],
        K1: ['K₁, K₂', 'Kötési árak, illetve határok (gallér, Boston opció).'], M: ['M(T)', 'A futamidő alatti legkisebb ár (lookback opció).'], KT: ['K_T', 'Az átlagár (ázsiai opció kötési ára).'],
        C: ['C_{f_T}', 'A követelés fair ára: a legkisebb kezdőtőke, amellyel létezik fedezeti stratégia.'], SF: ['SF', 'Az önfinanszírozó stratégiák halmaza.'], pi: ['π', 'Befektetési stratégia: (β(t), γ(t)).'],
        Om: ['Ω', 'A kimenetek (árpályák) halmaza; ω egy kimenet.'], E: ['𝔼', 'Várható érték.'], pos: ['(x)⁺', 'Pozitív rész: max(x, 0).'],
        Su: ['S_u, S_d', 'Az egyperiódusú modell felfelé, illetve lefelé ága: (1 + b)S₀ és (1 + a)S₀.'], fu: ['f_u, f_d', 'A kifizetés a felfelé, illetve a lefelé ágon.'], gs: ['γ*', 'A minimális (replikáló) hedge részvénypozíciója.'],
      },
      symbols: [
        [String.raw`V_\pi(?:\(T,\s*\omega\)|\(t\)|\(0\)|\(T\))?|(?<![A-Za-z\\{_])V\((?:t(?:\s*[+-]\s*1)?|\d|T)\)|(?<![A-Za-z\\{_])V_(?:u|d)`, 'V'], [String.raw`(?<![A-Za-z\\{_])v_0|(?<![A-Za-z\\{_])v(?=\s*(?:\\ge|=|\\gt|\(\\gamma))`, 'v0'],
        [String.raw`\\beta\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\Delta\\beta\((?:t(?:\s*[+-]\s*1)?)\)|\\beta(?![A-Za-z])`, 'bt'], [String.raw`\\gamma\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\Delta\\gamma\((?:t(?:\s*[+-]\s*1)?)\)|\\gamma\^\*|\\gamma(?![A-Za-z])`, 'gm'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:t(?:\s*[+-]\s*1)?|s|\d|T)\)|\\Delta B\((?:t|s)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])S\((?:t(?:\s*[+-]\s*1)?|s|\d|T)\)|\\Delta S\((?:t|s)\)|(?<![A-Za-z\\{_])S_0`, 'S'],
        [String.raw`\\rho\((?:t|s|\d)\)|\\rho(?![A-Za-z])`, 'rh'], [String.raw`p\^\*|p\^\{\*\}`, 'ps'], [String.raw`\\mathcal\{F\}_(?:\{t-1\}|\{t-\}|t|0|s)`, 'Ft'],
        [String.raw`f_T|f_\{T\}`, 'fT'], [String.raw`K_1|K_2`, 'K1'], [String.raw`K_T`, 'KT'], [String.raw`M\(T\)`, 'M'], [String.raw`C_\{f_T\}`, 'C'], [String.raw`\\text\{SF\}`, 'SF'], [String.raw`\\pi(?![A-Za-z])`, 'pi'],
        [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`S_u|S_d`, 'Su'], [String.raw`f_u|f_d`, 'fu'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'],
      ],
      terms: [
        ['filtráció', 'Filtráció', 'Időben bővülő σ-algebrák sorozata; 𝓕_t a t-ig ismert információ.'], ['adaptált', 'Adaptált folyamat', 'Minden t-re 𝓕_t-mérhető: t-ben ismert.'],
        ['előrejelezhető', 'Előrejelezhető folyamat', 'Minden t-re 𝓕_{t−1}-mérhető: már t − 1-ben ismert.'], ['értékfolyamat', 'Értékfolyamat', 'A portfólió értéke: V(t) = β(t)B(t) + γ(t)S(t).'],
        ['önfinanszírozó', 'Önfinanszírozó stratégia', 'Átrendezéskor a portfólió értéke nem változik: nincs tőkebevonás és -kivonás.'], ['tőkebevonás', 'Tőkebevonás', 'Átrendezéskor pénzt teszünk a portfólióba.'],
        ['tőkekivonás', 'Tőkekivonás', 'Átrendezéskor pénz távozik a portfólióból (osztalék, tranzakciós költség).'], ['származtatott követelés', 'Származtatott követelés', 'A részvényár-pálya függvényeként adott lejáratkori kifizetés (derivatíva).'],
        ['útfüggő', 'Útfüggő követelés', 'A kifizetés a teljes árpályától függ, nem csak a lejáratkori ártól.'], ['fedezeti stratégia', 'Fedezeti stratégia (hedge)', 'Önfinanszírozó stratégia, amelynek lejáratkori értéke minden kimenetben legalább a kifizetés.'],
        ['minimális hedge', 'Minimális hedge', 'Fedezeti stratégia, amelynek lejáratkori értéke minden kimenetben pontosan a kifizetés.'], ['fair ár', 'Fair ár', 'A legkisebb kezdőtőke, amellyel a követelés fedezhető.'],
        ['arbitrázs', 'Arbitrázs', 'Kockázat nélküli, biztos nyereség kezdőtőke nélkül.'], ['bináris piac', 'Bináris piac', 'Olyan modell, amelyben a részvény hozama minden periódusban függetlenül a vagy b.'],
        ['σ-algebra', 'σ-algebra', 'Események rendszere, amely zárt a komplementerre és a megszámlálható unióra; az ismert információt írja le.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizSF(c.querySelector('#viz-sf')); vizPay(c.querySelector('#viz-pay')); vizHedge(c.querySelector('#viz-hedge'));
      wireJumps(c);
    },
  };
})();
