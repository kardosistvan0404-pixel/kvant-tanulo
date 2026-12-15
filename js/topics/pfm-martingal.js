/* PFM · 2. fejezet: martingálmérték a bináris piacon. Feltételes várható érték, martingál, alapmartingál, a p* kockázatsemleges
   valószínűség, a diszkontált értékfolyamat martingál tulajdonsága, elégségességi lemma, martingál reprezentáció, replikáló stratégia
   és fair ár. Források: Márkus L.: Eszközár folyamatok modellezése, valamint európai és amerikai opciók árazása (ELTE, egyetemi
   előadások, 2023), a bináris piac martingálmértékéről szóló rész. A példák, számok és szimulációk sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));
  const sgn = (v, d = 2) => (v < 0 ? `- ${F(-v, d)}` : `+ ${F(v, d)}`);

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    repl: { w: 900, h: 300, aria: 'Egy vételi opció eladása és replikálása a 0. időpontban',
      nodes: { V: party(125, 70, 'Opció vevője', 'call, K = 100, T = 3', 'mkt', 200), E: party(450, 70, 'Opció eladója', 'replikál: γ(1), β(1)', 'me', 220), K: party(785, 70, 'Bank (kötvény)', 'B(t) = 1,05ᵗ', 'bank', 180), R: party(450, 235, 'Részvénypiac', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'V', to: 'E', label: 'prémium C = 17,45', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'T-ben: (S(3) − 100)⁺', color: 'c2', lane: -1 },
        { from: 'K', to: 'E', label: 'hitel 59,95 (β(1) < 0)', color: 'c1', lane: -1 }, { from: 'E', to: 'K', label: 'törlesztés T-ben', color: 'c4', lane: -1 },
        { from: 'E', to: 'R', label: '0,774 db részvény: 77,40', color: 'c4' }],
      caption: 'A 0. időpontban: az eladó megkapja a fair árat (17,45), felvesz 59,95 hitelt, és a kettő összegéből, 77,40-ből γ(1) = 0,774 darab részvényt vesz. Pénz nem marad és nem hiányzik: 17,45 + 59,95 = 77,40. A részvényt és a hitelt minden periódusban a martingál reprezentációból adódó α(t) szerint igazítja, és lejáratkor a portfólió értéke pontosan a kifizetés.' },
    replcf: { type: 'cf', n: 3, w: 760, rowH: 128, left: 210, right: 80, ticks: ['0', '1', '2', '3'],
      rows: [{ name: 'Az opció', sub: 'prémium (+), kifizetés (−)', flows: [{ t: 0, v: 17.45, text: '+17,45' }, { t: 3, v: -29.6, text: '−29,60' }] },
        { name: 'Részvény', sub: 'vétel (−), eladás (+)', flows: [{ t: 0, v: -77.4, text: '−77,40' }, { t: 1, v: -22.68, text: '−22,68' }, { t: 2, v: 5.33, text: '+5,33' }, { t: 3, v: 118.4, text: '+118,40' }] },
        { name: 'Kötvény (hitel)', sub: 'felvét (+), törlesztés (−)', flows: [{ t: 0, v: 59.95, text: '+59,95' }, { t: 1, v: 22.68, text: '+22,68' }, { t: 2, v: -5.33, text: '−5,33' }, { t: 3, v: -88.8, text: '−88,80' }] }],
      caption: 'Az opció eladójának pénzmozgásai a fel–le–fel pályán (S: 100 → 120 → 108 → 129,6; a = −10%, b = 20%, r = 5%, K = 100). Minden időpontban a három sor összege nulla: a 0. időpontban a prémium és a hitel fedezi a részvényvételt, közben a részvényvásárlást hitelből, az eladást törlesztésre fordítja (önfinanszírozás), lejáratkor a részvények eladásából törleszti a hitelt és kifizeti a vevőt. Az alábbi fán bármely pályára végigkövetheted.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 2. fejezet</p>
  <h1>Martingálmérték a bináris piacon: az ár mint kockázatsemleges várható érték</h1>
  <p class="hero-lead">Az előző fejezetben a fair árat a legkisebb fedező tőkeként definiáltuk. Most megmutatjuk, hogyan lehet ezt kiszámolni: létezik egy mesterséges valószínűség, a martingálmérték, amely mellett a diszkontált részvényár és minden önfinanszírozó stratégia diszkontált értéke martingál, azaz „várhatóan nem változik”. E mérték szerint a derivatíva ára egyszerűen a diszkontált kifizetés várható értéke, és a fedező stratégiát a martingál reprezentáció adja meg.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{p^* = \frac{r-a}{b-a}}, \qquad \htmlClass{c-prem}{C_{f_T} = \mathbb{E}^*\big[(1+r)^{-T}f_T\big]}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>martingálmérték: ennyi valószínűséggel lép felfelé az ár</span><span><i class="c-prem-bg"></i>fair ár: a diszkontált kifizetés várható értéke P* szerint</span></div>
  </div>
  <ol class="story">
    <li><a href="#m-feltetel"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 H110" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M10 32 L30 20 L50 40 L70 26 L90 44 L110 30" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>1. Martingál</b><span>várhatóan nem változik</span></a></li>
    <li><a href="#m-mertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 32 L90 12 M20 32 L90 52" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="20" cy="32" r="5" fill="var(--hero-accent)"/><text x="96" y="16" font-size="12" fill="var(--hero-accent)">p*</text></svg><b>2. A p* mérték</b><span>E*ρ = r</span></a></li>
    <li><a href="#m-elegseg"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="16" y="18" width="36" height="30" fill="currentColor" opacity=".45"/><path d="M58 33 H74" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="78" y="18" width="26" height="30" fill="var(--hero-accent)"/></svg><b>3. Elégségesség</b><span>E*-ből van fedezet</span></a></li>
    <li><a href="#m-repr"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L45 16 L80 8 M45 16 L80 24 M10 32 L45 48 L80 40 M45 48 L80 56" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>4. Replikálás</b><span>α(t) → γ(t), β(t)</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#m-hatter">Elmélet</a><a href="#m-feltetel">Martingál</a><a href="#m-mertek">p* mérték</a><a href="#m-diszk">Diszkontált érték</a><a href="#m-elegseg">Elégségességi lemma</a><a href="#m-repr">Reprezentáció</a><a href="#m-p">Független p-től</a><a href="#m-folyamat">Folyamat</a><a href="#m-hibak">Hibák</a><a href="#m-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="m-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Az előző fejezetből</b><i>emlékeztető</i><p>A piacon kockázatmentes kötvény $B(t) = (1+r)^t B(0)$ és részvény $S(t) = (1+\rho(t))S(t-1)$ van; a bináris piacon a ρ(t) hozamok függetlenek, a vagy b értékűek, $-1 \lt a \lt r \lt b$. A stratégia $\pi = (\beta(t), \gamma(t))$ előrejelezhető, az értékfolyamat $V(t) = \beta(t)B(t) + \gamma(t)S(t)$, és önfinanszírozásnál $\Delta V(t) = rV(t-1) + \gamma(t)S(t-1)(\rho(t) - r)$.</p></div>
  <div><b>Feltételes várható érték</b><i>conditional expectation</i><p>$\mathbb{E}(X \mid \mathcal{F}_t)$ az X legjobb előrejelzése a t-ig ismert információ alapján. Maga is valószínűségi változó: a múltbeli áraktól függ. Például ha már tudjuk, hogy az ár eddig kétszer lépett felfelé, akkor a holnapi ár várható értéke ebből az állapotból számolva.</p></div>
  <div><b>Martingál</b><i>martingale</i><p>Egy adaptált X(t) folyamat martingál, ha a következő értékének feltételes várható értéke a mostani érték: $\mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) = X(t-1)$. Szemléletesen: egy igazságos játék nyereménye, amelyben a múlt ismeretében sem várható sem nyereség, sem veszteség.</p></div>
  <div><b>Martingáldifferencia</b><i>martingale difference</i><p>A martingál növekménye, $\Delta X(t) = X(t) - X(t-1)$, amelyre $\mathbb{E}(\Delta X(t) \mid \mathcal{F}_{t-1}) = 0$. Egy folyamat pontosan akkor martingál, ha a növekményei martingáldifferenciák.</p></div>
  <div><b>Szuper- és szubmartingál</b><i>super-, submartingale</i><p>Szupermartingál, ha várhatóan csökken: $\mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) \le X(t-1)$; szubmartingál, ha várhatóan nő. A kaszinóban a játékos vagyona szupermartingál. Az amerikai opcióknál (következő fejezet) lesz rájuk szükség.</p></div>
  <div><b>Valószínűségi mérték</b><i>probability measure</i><p>Az, hogy melyik eseménynek mekkora a valószínűsége. Ugyanazon az Ω-n (ugyanazokon az árpályákon) több mérték is értelmezhető: a „fizikai” P (a valóságos vagy szubjektív gyakoriság) és egy matematikai segédmérték, P*. A mérték megváltoztatása nem változtat a pályákon, csak a súlyukon.</p></div>
  <div><b>Ekvivalens mértékek</b><i>equivalent measures</i><p>P és P* ekvivalens, ha ugyanazok az események lehetetlenek mindkettő szerint. A bináris piacon ez azt jelenti, hogy mindkét mérték szerint minden pálya pozitív valószínűségű, vagyis $0 \lt p \lt 1$ és $0 \lt p^* \lt 1$. Ezért ami P* szerint „minden kimenetben” igaz, az P szerint is.</p></div>
  <div><b>Diszkontálás, numéraire</b><i>numéraire</i><p>A diszkontált ár $\tilde{S}(t) = S(t)/B(t)$: az árat nem forintban, hanem kötvényegységben mérjük. Az a mennyiség, amivel osztunk (itt a kötvény), a numéraire (mértékegység-eszköz). A diszkontálás kiszűri a pénz időértékét, így csak a kockázatos rész marad.</p></div>
  <div><b>Martingálmérték</b><i>martingale measure, risk-neutral</i><p>Az a P* mérték, amely mellett a diszkontált részvényár martingál. Kockázatsemleges mértéknek is hívják, mert alatta minden eszköz várható hozama a kockázatmentes kamat, mintha a befektetők közömbösek lennének a kockázat iránt.</p></div>
  <div><b>Alapmartingál</b><i>basic martingale</i><p>$m(t) = \sum_{s=1}^{t}(\rho(s) - r)$: a részvény kamat feletti többlethozamainak összege. P* mellett martingál, és a bináris piacon minden más martingál „kiépíthető” belőle.</p></div>
  <div><b>Replikáló stratégia</b><i>replicating strategy</i><p>Önfinanszírozó stratégia, amelynek lejáratkori értéke minden kimenetben pontosan a kifizetés (az előző fejezetben: minimális hedge). Ha létezik, kezdőtőkéje a követelés fair ára.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A „martingál” szó eredetileg egy 18. századi francia szerencsejáték-stratégia neve: vesztés után duplázd meg a tétet, és az első nyeréskor minden veszteséged visszajön egy egységnyi haszonnal. A stratégia csak végtelen tőkével és idővel működne, de a név megmaradt. A valószínűségszámításban Jean Ville használta először 1939-ben az igazságos játékot leíró folyamatokra, Paul Lévy már korábban vizsgált hasonló sorozatokat, az elméletet pedig Joseph Doob építette fel (Stochastic Processes, 1953). A pénzügyekbe Harrison és Kreps (1979), majd Harrison és Pliska (1981) hozta: megmutatták, hogy az arbitrázsmentes árak pontosan a valamilyen martingálmérték szerinti diszkontált várható értékek, és hogy a fedezés a martingál reprezentációból jön. A Cox–Ross–Rubinstein-féle binomiális modell (1979) ugyanezt a bináris piacon, elemi eszközökkel mutatta meg; mi is ezen a piacon építjük fel az elméletet, mielőtt folytonos időre (Wiener-folyamat, Girszanov-tétel) lépünk.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A kockázat a mértékbe kerül</strong><p>P* mellett minden eszköz várhatóan a kamatlábbal nő, akármilyen kockázatos. A kockázati prémium nem tűnt el: abba épült be, hogy P* más súlyt ad a pályáknak, mint a valóság.</p></div>
  <div class="tile t2"><strong>Az ár egy várható érték</strong><p>A fair ár a diszkontált kifizetés P* szerinti várható értéke. Ehhez nem kell tudni, mekkora a valóságos p: elég ismerni a lehetséges hozamokat (a, b) és a kamatot.</p></div>
  <div class="tile t3"><strong>A fedezés is kijön belőle</strong><p>A feltételes várható értékekből álló $M(t) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t)$ martingál reprezentációjának α(t) együtthatója megadja, hány részvényt kell tartani.</p></div>
</div>

<details class="derive"><summary>Levezetés: honnan jön p*, miért martingál az alapmartingál és a diszkontált értékfolyamat</summary>
<p><b>1. A p* meghatározása.</b> Azt akarjuk, hogy a diszkontált részvényár martingál legyen: $\mathbb{E}^*(\tilde{S}(t) \mid \mathcal{F}_{t-1}) = \tilde{S}(t-1)$. Mivel $\tilde{S}(t) = \tilde{S}(t-1)\,\dfrac{1+\rho(t)}{1+r}$, és $\tilde{S}(t-1)$ ismert, ez azzal ekvivalens, hogy $\mathbb{E}^*(1 + \rho(t)) = 1 + r$, vagyis a részvény várható hozama a kamat:</p>
$$\mathbb{E}^*\rho(t) = p^*b + (1-p^*)a = r \quad\Longrightarrow\quad p^* = \frac{r-a}{b-a}, \qquad q^* = 1 - p^* = \frac{b-r}{b-a}$$
<p>A feltétel $a \lt r \lt b$ pontosan azt biztosítja, hogy $0 \lt p^* \lt 1$, tehát P* valódi, P-vel ekvivalens valószínűségi mérték. A megoldás egyértelmű: a bináris piacon egyetlen martingálmérték van.</p>
<p><b>2. Az alapmartingál martingál.</b> $\Delta m(t) = \rho(t) - r$, és</p>
$$\mathbb{E}^*(\Delta m(t) \mid \mathcal{F}_{t-1}) = \mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = \mathbb{E}^*(\rho(t)) - r = bp^* + aq^* - r = 0$$
<p>A középső lépésben a feltételt elhagyhattuk, mert $\mathcal{F}_{t-1}$-et a $\rho(1), \dots, \rho(t-1)$ hozamok generálják, ρ(t) pedig ezektől független; független változó feltételes várható értéke a közönséges várható érték.</p>
<p><b>3. Önfinanszírozó stratégia diszkontált értéke martingál.</b> Legyen $\tilde{V}(t) = V(t)/B(t)$. Az előző fejezet felbontását felhasználva</p>
$$\Delta\tilde{V}(t) = \frac{V(t)}{B(t)} - \frac{V(t-1)}{B(t-1)} = \frac{V(t) - (1+r)V(t-1)}{B(t)} = \frac{\Delta V(t) - rV(t-1)}{B(t)} = \frac{\gamma(t)S(t-1)(\rho(t) - r)}{B(t)}$$
<p>Ennek P* szerinti feltételes várható értéke: γ(t) kiemelhető, mert előrejelezhető (azaz $\mathcal{F}_{t-1}$-mérhető), S(t−1) is, mert adaptált, B(t) pedig nem véletlen; ami marad, az az alapmartingál növekményének feltételes várható értéke, vagyis 0:</p>
$$\mathbb{E}^*(\Delta\tilde{V}(t) \mid \mathcal{F}_{t-1}) = \frac{\gamma(t)S(t-1)}{B(t)}\,\mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = 0$$
<p>Egy hasznos átírás: $\dfrac{S(t-1)(\rho(t) - r)}{B(t)} = \tilde{S}(t) - \tilde{S}(t-1)$, így $\Delta\tilde{V}(t) = \gamma(t)\Delta\tilde{S}(t)$. Diszkontált egységekben a portfólió értékváltozása csak a részvényből jön, és $\tilde{V}(t) = \tilde{V}(0) + \sum_{s \le t}\gamma(s)\Delta\tilde{S}(s)$: martingál „integrálja” előrejelezhető folyamattal szintén martingál.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A hozamok szigorúan a kamatláb két oldalán vannak: −1 &lt; a &lt; r &lt; b.</b> Ettől lesz p* szigorúan 0 és 1 között, vagyis P* valódi, P-vel ekvivalens mérték. Ha r ≤ a vagy b ≤ r lenne, nem létezne martingálmérték, és ez pontosan az arbitrázs esete (ezt az eszközárazás I. alaptétele mondja ki általánosan).</p>
<p><b>2. A hozamok függetlenek egymástól.</b> A bizonyításokban a $\mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = \mathbb{E}^*(\rho(t) - r)$ lépés ezen múlik. Ha a hozamok függnének a múlttól, p* is állapotfüggő lenne (minden csomópontban más), az elmélet ugyanúgy működne, csak a képletek bonyolultabbak.</p>
<p><b>3. Minden periódusban pontosan két kimenet van.</b> Két kimenethez két eszköz (kötvény és részvény) elég a replikáláshoz: ezért minden martingál felírható egyetlen alapmartingállal, és ezért egyértelmű a martingálmérték. Három kimenetnél egy részvény és egy kötvény már nem replikálna minden követelést (nem teljes a piac), és a martingálmérték sem lenne egyértelmű.</p>
<p><b>4. Az információt a részvényárak generálják.</b> $\mathcal{F}_t = \sigma(S(0), \dots, S(t)) = \sigma(\rho(1), \dots, \rho(t))$. Így minden $\mathcal{F}_t$-mérhető mennyiség a múltbeli hozamok függvénye, és ezt használja ki a martingál reprezentáció bizonyítása.</p>
<p><b>5. A stratégia önfinanszírozó, nincs tranzakciós költség, a részvények tetszőlegesen oszthatók, és hitel korlátlanul felvehető.</b> A diszkontált értékfolyamat martingál tulajdonsága az önfinanszírozásból jön; a replikáló stratégia γ(t)-je tört szám, β(t)-je negatív (hitel) is lehet.</p>
<p><b>6. A kamatláb állandó és nem véletlen.</b> Ezért lehet a kötvényt pénzegységnek (numéraire) venni, és ezért emelhető ki B(t) a várható értékből.</p>
<p><b>7. A követelés európai típusú, rögzített T lejárattal.</b> Itt a kifizetés időpontja rögzített; útfüggő kifizetés megengedett, de a lehívás időpontját nem a tulajdonos választja meg. Az amerikai opciókhoz megállási idők és a Snell-burkoló kellenek (következő fejezet).</p>
</div>
</section>

<section class="sec" id="m-feltetel">
<h2><span class="num">1</span>Feltételes várható érték és martingál</h2>
<p>A martingálelmélet egyetlen eszköze a feltételes várható érték, és a bizonyítások mindig ugyanazt az öt tulajdonságot használják. Ezeket érdemes fejből tudni, mert minden levezetés ezekből a lépésekből áll.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Ami ismert, az önmaga</span>$$X\ \mathcal{F}_t\text{-mérhető} \ \Rightarrow\ \mathbb{E}(X \mid \mathcal{F}_t) = X$$<p>Ha X értékét t-ben már tudjuk, a legjobb előrejelzése saját maga.</p></div>
  <div class="fcard"><span class="flabel">Ami ismert, kiemelhető</span>$$\mathbb{E}(YX \mid \mathcal{F}_t) = Y\,\mathbb{E}(X \mid \mathcal{F}_t)$$<p>Ha Y $\mathcal{F}_t$-mérhető, akkor a feltételes várható értékben konstansként viselkedik. Így emeljük ki γ(t)-t és S(t−1)-et.</p></div>
  <div class="fcard"><span class="flabel">Független információ nem segít</span>$$X \perp \mathcal{F}_t \ \Rightarrow\ \mathbb{E}(X \mid \mathcal{F}_t) = \mathbb{E}X$$<p>Ha X független a múlttól, a múlt ismerete nem javítja az előrejelzést. Így hagyjuk el a feltételt $\rho(t)$-nél.</p></div>
  <div class="fcard"><span class="flabel">Torony szabály</span>$$\mathcal{F}_s \subseteq \mathcal{F}_t \ \Rightarrow\ \mathbb{E}\big(\mathbb{E}(X \mid \mathcal{F}_t) \mid \mathcal{F}_s\big) = \mathbb{E}(X \mid \mathcal{F}_s)$$<p>Előbb részletesebben, aztán durvábban előrejelezni ugyanaz, mint egyből durvábban. Ebből lesz martingál a $M(t) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t)$.</p></div>
  <div class="fcard"><span class="flabel">Várható értéke a várható érték</span>$$\mathbb{E}\big(\mathbb{E}(X \mid \mathcal{F}_t)\big) = \mathbb{E}X$$<p>A torony szabály speciális esete (a triviális σ-algebrával). Ebből: martingál várható értéke állandó, $\mathbb{E}X(t) = X(0)$.</p></div>
  <div class="fcard"><span class="flabel">Martingál</span>$$\mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) = X(t-1)$$<p>Ekvivalensen: $\mathbb{E}(\Delta X(t) \mid \mathcal{F}_{t-1}) = 0$. A martingál nem állandó folyamat: ingadozik, csak nincs „iránya”.</p></div>
</div>
<p>A bináris piacon a feltételes várható érték nagyon konkrét: egy csomópontban állva $\mathbb{E}^*(X(t) \mid \mathcal{F}_{t-1}) = p^*X_{\text{fel}} + q^*X_{\text{le}}$, ahol $X_{\text{fel}}$ és $X_{\text{le}}$ a következő lépés két lehetséges értéke ugyanabból a csomópontból. A martingál tulajdonság tehát csomópontonként egy súlyozott átlag: minden csomópont értéke a két utódja p*-gal súlyozott átlaga.</p>
</section>

<section class="sec" id="m-mertek">
<h2><span class="num">2</span>Az alapmartingál és a martingálmérték</h2>
<p>Definiáljuk az <b>alapmartingált</b>: $m(t) = \sum_{s=1}^{t}(\rho(s) - r)$, növekménye $\Delta m(t) = \rho(t) - r$. Ez a részvény kamat feletti hozamainak összege. Fizikai P mellett várhatóan nő (ha $\mathbb{E}\rho \gt r$, vagyis ha a részvény kockázati prémiumot fizet), tehát P szerint nem martingál. Keressük azt a P* mértéket, amely mellett martingál.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Martingálmérték</span>$$P^*(\rho(t) = b) = p^* = \frac{r-a}{b-a}, \qquad P^*(\rho(t) = a) = q^* = \frac{b-r}{b-a}$$<p>Ekkor $\mathbb{E}^*\rho(t) = bp^* + aq^* = r$: P* mellett a részvény várható hozama a kockázatmentes kamat.</p></div>
  <div class="fcard"><span class="flabel">Állítás</span>$$m(t)\ \text{ is }\ \mathcal{F}_t\text{-martingál } P^* \text{ mellett}$$<p>Mert $\mathbb{E}^*(\Delta m(t) \mid \mathcal{F}_{t-1}) = \mathbb{E}^*\rho(t) - r = 0$, és ρ(t) független a múlttól.</p></div>
  <div class="fcard"><span class="flabel">Számpélda</span>$$a = -10\%,\ b = 20\%,\ r = 5\%:\quad p^* = \frac{0{,}05 + 0{,}10}{0{,}30} = 0{,}5$$<p>Ellenőrzés: $0{,}5\cdot 20\% + 0{,}5\cdot(-10\%) = 5\%$. A valóságban a felfelé lépés valószínűsége lehet 0,7 is; az árazáshoz ez nem kell.</p></div>
</div>
<p><b>Mitől „kockázatsemleges”?</b> Egy kockázatsemleges befektető csak a várható hozamot nézi, a kockázatot nem; egy ilyen világban minden eszköz várható hozama a kamat lenne. P* pontosan ilyen világot ír le. Ez nem azt jelenti, hogy a befektetők valóban kockázatsemlegesek, hanem azt, hogy az árazásnál úgy számolhatunk, mintha azok lennének: a kockázati prémium hatását a valószínűségek eltolása veszi át. Ha a fizikai p nagyobb p*-nál, a részvény a valóságban többet hoz a kamatnál; ezt a többletet P* „elveszi” azzal, hogy a felfelé lépésnek kisebb súlyt ad.</p>
</section>

<section class="sec" id="m-diszk">
<h2><span class="num">3</span>A diszkontált értékfolyamat martingál</h2>
<p>Egy π stratégia <b>diszkontált értékfolyamata</b> $\tilde{V}_\pi(t) = V_\pi(t)/B(t) = V_\pi(t)/\big((1+r)^tB(0)\big)$: az érték kötvényegységben. A jegyzet B(0)-t általánosan hagyja; választhatnánk B(0) = 1-et is (ez csak a pénzegység megválasztása), és az ábráinkon ezt tesszük.</p>
<div class="fcard wide">$$\pi \in \text{SF} \ \Rightarrow\ \tilde{V}_\pi(t)\ \text{ is } P^*\text{-martingál}, \qquad \mathbb{E}^*\big(\tilde{S}(t) \mid \mathcal{F}_{t-1}\big) = \tilde{S}(t-1), \qquad \mathbb{E}^*\big(\tilde{V}(t) \mid \mathcal{F}_{t-1}\big) = \tilde{V}(t-1)$$<p>Bármilyen önfinanszírozó stratégiát választunk, kötvényegységben mérve P* szerint várhatóan sem nyerünk, sem veszítünk; a részvény diszkontált ára is martingál (ez a γ ≡ 1, β ≡ 0 stratégia). A növekmény $\Delta\tilde{V}(t) = \gamma(t)\Delta\tilde{S}(t)$: a „diszkrét sztochasztikus integrál” martingál szerint ismét martingál.</p></div>
<p><b>Miért örülünk ennek?</b> A martingál tulajdonság azt jelenti, hogy a múlt és a jelen teljes ismeretében az eszközár, illetve a tőke megváltozása jelenértéken várhatóan nulla, függetlenül attól, mennyire kockázatos az eszköz vagy a befektetés. Ez a valóságos P mellett nincs így, csak a mesterséges P* mellett. A kockázatot az eszköz árából a mértékbe transzformáltuk át: az árak nem tartalmaznak „kockázati felárat” a várható hozamban, mert a felár a valószínűségekbe költözött. Az alábbi szimuláció ugyanazokat a véletlen számokat használja mindkét mértéknél, csak azt változtatja, mikor számít egy lépés felfelé lépésnek.</p>
<div class="viz" id="viz-mg"></div>
</section>

<section class="sec" id="m-elegseg">
<h2><span class="num">4</span>Elégségességi lemma és a fair ár</h2>
<p>A martingál várható értéke állandó, ezért bármely önfinanszírozó stratégiára $\mathbb{E}^*\tilde{V}(t) = \tilde{V}(0) = v/B(0)$. A lejáratkor ebből $\mathbb{E}^*V(T) = (1+r)^Tv$: kockázatsemleges várható értékben bármely befektetés annyit ér, mintha kötvénybe tettük volna. Ebből két irányú állítás következik.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Alsó korlát (szükségesség)</span>$$\pi\ \text{egy}\ (v, f_T)\text{-hedge} \ \Rightarrow\ v \ \ge\ \mathbb{E}^*\big[(1+r)^{-T}f_T\big]$$<p>Ha $V_\pi(T) \ge f_T$ minden kimenetben, akkor P* szerinti várható értékben is: $(1+r)^Tv = \mathbb{E}^*V_\pi(T) \ge \mathbb{E}^*f_T$. Tehát kevesebb tőkéből nem lehet fedezni.</p></div>
  <div class="fcard"><span class="flabel">Elégségességi lemma</span>$$v = \mathbb{E}^*\big(\tilde{f}_T\big)B(0) \ \Rightarrow\ \exists\,\pi^*\ \text{minimális}\ (v, f_T)\text{-hedge}$$<p>Ennyi tőkéből viszont már van olyan stratégia, amely minden kimenetben pontosan $f_T$-t adja. A két állítás együtt: a fair ár pontosan ez a szám.</p></div>
  <div class="fcard"><span class="flabel">Tétel: fair ár és tőkefejlődés</span>$$C_{f_T} = (1+r)^{-T}\,\mathbb{E}^*(f_T), \qquad V(t) = (1+r)^{t-T}\,\mathbb{E}^*(f_T \mid \mathcal{F}_t)$$<p>A replikáló portfólió értéke t-ben a hátralévő időre diszkontált feltételes várható kifizetés. Ez a derivatíva t-beli fair ára is.</p></div>
</div>
<p>Itt $\tilde{f}_T = f_T/B(T)$ a <b>diszkontált követelés</b>, és $\mathbb{E}^*(\tilde{f}_T)B(0) = \mathbb{E}^*\big(f_T/(1+r)^T\big)$, mert $B(T)/B(0) = (1+r)^T$. A lemma bizonyítása konstruktív: megmondja, hogyan kell fedezni.</p>
<details class="derive"><summary>Levezetés: az elégségességi lemma bizonyítása öt lépésben</summary>
<p><b>A martingál.</b> Legyen $M(t) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t)$. A torony szabály miatt $\mathbb{E}^*(M(t) \mid \mathcal{F}_{t-1}) = \mathbb{E}^*\big(\mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t) \mid \mathcal{F}_{t-1}\big) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_{t-1}) = M(t-1)$, tehát M martingál. Olyan $\pi^*$ stratégiát keresünk, amelynek diszkontált értékfolyamata éppen M.</p>
<p><b>A stratégia.</b> A martingál reprezentáció (5. szakasz) szerint $M(t) = M(0) + \sum_{s \le t}\alpha(s)\Delta m(s)$ egy előrejelezhető α-val. Legyen</p>
$$\gamma(t) = \frac{\alpha(t)B(t)}{S(t-1)}, \qquad \beta(t) = \tilde{V}(t-1) - (1+r)\alpha(t)$$
<p><b>1) Valóban stratégia (előrejelezhető).</b> γ(t): α(t) előrejelezhető, B(t) nem véletlen, S(t−1) $\mathcal{F}_{t-1}$-mérhető. β(t)-hez $\tilde{V}(t-1)$ $\mathcal{F}_{t-1}$-mérhetősége kell; ez t = 1-re igaz (V(0) determinisztikus), és indukcióval: ha β(t−1), γ(t−1) $\mathcal{F}_{t-2}$-mérhető, akkor $V(t-1) = \beta(t-1)B(t-1) + \gamma(t-1)S(t-1)$ $\mathcal{F}_{t-1}$-mérhető.</p>
<p><b>2) Önfinanszírozó.</b> Behelyettesítve: $\beta(t)B(t-1) + \gamma(t)S(t-1) = \big[\tilde{V}(t-1) - (1+r)\alpha(t)\big]B(t-1) + \alpha(t)B(t) = V(t-1) - \alpha(t)B(t) + \alpha(t)B(t) = V(t-1)$.</p>
<p><b>3) A diszkontált értékfolyamat M.</b> $V(t) = \beta(t)B(t) + \gamma(t)S(t)$; B(t)-vel osztva és $S(t)/S(t-1) = 1 + \rho(t)$-t használva</p>
$$\tilde{V}(t) = \tilde{V}(t-1) - (1+r)\alpha(t) + \alpha(t)(1+\rho(t)) = \tilde{V}(t-1) + \alpha(t)(\rho(t) - r) = \tilde{V}(t-1) + \alpha(t)\Delta m(t)$$
<p>Ugyanez a rekurzió M-re is igaz; ha $\tilde{V}(0) = M(0)$, indukcióval minden t-re $\tilde{V}(t) = M(t)$. A kezdeti egyenlőség: $M(0) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_0) = \mathbb{E}^*\tilde{f}_T = v/B(0) = \tilde{V}(0)$, mert $\mathcal{F}_0$ triviális.</p>
<p><b>4) A kezdőtőke v.</b> $V(0) = \tilde{V}(0)B(0) = \mathbb{E}^*(\tilde{f}_T)B(0) = v$.</p>
<p><b>5) Minimális hedge.</b> $\tilde{V}(T) = M(T) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_T) = \tilde{f}_T$, mert $\tilde{f}_T$ $\mathcal{F}_T$-mérhető. Tehát $V(T) = f_T$ minden kimenetben.</p>
</details>
</section>

<section class="sec" id="m-repr">
<h2><span class="num">5</span>Martingál reprezentáció és a replikáló stratégia</h2>
<p>A lemma bizonyításának kulcsa, hogy a bináris piac minden martingálja felírható az alapmartingál „integráljaként”. Ez a tétel adja meg, hogy egy csomópontban hány részvényt kell tartani.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Martingál reprezentáció</span>$$M(t) = M(0) + \sum_{s=1}^{t}\alpha(s)\,\Delta m(s)$$<p>Itt α(s) előrejelezhető: $\mathcal{F}_{s-1}$-mérhető, tehát az első s−1 hozam függvénye, $\alpha(s) = g_{s-1}(\rho(1), \dots, \rho(s-1))$.</p></div>
  <div class="fcard"><span class="flabel">Az együttható egy csomópontban</span>$$\alpha(t) = \frac{h_t(\ast, b) - h_{t-1}(\ast)}{b - r} = \frac{h_t(\ast, a) - h_{t-1}(\ast)}{a - r}$$<p>$M(t) = h_t(\rho(1), \dots, \rho(t))$, és ∗ a már ismert $\rho(1), \dots, \rho(t-1)$ értékeket jelöli. A két hányados a martingál tulajdonság miatt egyenlő.</p></div>
  <div class="fcard"><span class="flabel">A replikáló stratégia</span>$$\gamma(t) = \frac{\alpha(t)B(t)}{S(t-1)}, \qquad \beta(t) = \tilde{V}(t-1) - (1+r)\alpha(t)$$<p>A részvényállomány az ismert „delta-fedezés”: $\gamma(t) = \dfrac{V_{\text{fel}} - V_{\text{le}}}{S_{\text{fel}} - S_{\text{le}}}$, a két utód értékkülönbsége osztva az árkülönbséggel.</p></div>
  <div class="fcard"><span class="flabel">Folytonos időben</span>$$M(t) = M(0) + \int_0^t a(s)\,dw(s)$$<p>A Wiener-folyamat w(s) veszi át az alapmartingál szerepét; innen az „integrálreprezentáció” név. A Black–Scholes-modell delta-fedezése ennek a megfelelője.</p></div>
</div>
<details class="derive"><summary>Levezetés: a martingál reprezentációs tétel bizonyítása, és miért delta-fedezés a γ(t)</summary>
<p><b>1. A függvényalak.</b> M(t) adaptált, ezért a függvényreprezentációs tétel szerint vannak olyan $h_1, \dots, h_T$ függvények, hogy $M(t) = h_t(\rho(1), \dots, \rho(t))$. Ha az állítás igaz, akkor $\Delta M(t) = \alpha(t)\Delta m(t)$, azaz $h_t(\ast, \rho(t)) - h_{t-1}(\ast) = \alpha(t)(\rho(t) - r)$, és ennek ρ(t) = a és ρ(t) = b esetén is igaznak kell lennie. Elosztva (a − r)-rel, illetve (b − r)-rel, mindkét oldal α(t), tehát a két hányadosnak egyenlőnek kell lennie. Ezt kell belátni.</p>
<p><b>2. A martingál tulajdonságból.</b> $\mathbb{E}^*(M(t) - M(t-1) \mid \mathcal{F}_{t-1}) = 0$. $\mathcal{F}_{t-1}$ ismeretében ∗ konstans, és csak a független ρ(t) véletlen, ezért</p>
$$p^*h_t(\ast, b) + (1-p^*)h_t(\ast, a) = h_{t-1}(\ast) = \big[p^* + (1-p^*)\big]h_{t-1}(\ast) \ \Longrightarrow\ \frac{h_t(\ast, b) - h_{t-1}(\ast)}{1-p^*} = \frac{h_{t-1}(\ast) - h_t(\ast, a)}{p^*}$$
<p><b>3. Behelyettesítve p*-ot.</b> $1 - p^* = (b-r)/(b-a)$ és $p^* = (r-a)/(b-a)$; a (b − a) kiesik, és éppen a két hányados egyenlőségét kapjuk. Definiáljuk α(t)-t a közös értéknek; visszafelé követve a számolást $\Delta M(t) = \alpha(t)\Delta m(t)$. α(t) csak a ∗-tól függ, tehát $\mathcal{F}_{t-1}$-mérhető, vagyis előrejelezhető.</p>
<p><b>4. Miért delta?</b> A két hányados különbségéből (vagy a két egyenlet kivonásával) $\alpha(t) = \dfrac{h_t(\ast, b) - h_t(\ast, a)}{b - a}$. A diszkontált értékekről visszatérve $h_t = V/B(t)$, és $S(t-1)(b - a) = S_{\text{fel}} - S_{\text{le}}$:</p>
$$\gamma(t) = \frac{\alpha(t)B(t)}{S(t-1)} = \frac{V_{\text{fel}}(t) - V_{\text{le}}(t)}{(b-a)S(t-1)} = \frac{V_{\text{fel}}(t) - V_{\text{le}}(t)}{S_{\text{fel}}(t) - S_{\text{le}}(t)}$$
<p>Ez ugyanaz a $\gamma^*$, amit az előző fejezetben az egyperiódusú fedezésnél kaptunk, csak most minden csomópontban, a feltételes értékekkel.</p>
</details>
<h3>Hogyan néz ki ez egy konkrét ügyletnél?</h3>
<p>Egy bank kiír egy 3 periódusos vételi opciót (S(0) = 100, K = 100, a = −10%, b = 20%, r = 5%, p* = 0,5). A fair ár $17{,}45$. A replikáló stratégia az első periódusra 0,774 részvény, amelyet részben a prémiumból, részben hitelből vesz:</p>
<div class="deal" data-deal="repl"></div>
<div class="deal" data-deal="replcf"></div>
<div class="viz" id="viz-rep"></div>
</section>

<section class="sec" id="m-p">
<h2><span class="num">6</span>Miért nem függ az ár a valóságos valószínűségtől?</h2>
<p>A fair árat egyetlen helyen sem befolyásolja a fizikai p. Ennek oka, hogy a replikáló stratégia minden pályán pontosan a kifizetést adja: akármilyen valószínű egy pálya, a fedezés rajta is működik. A diszkontált kifizetés P szerinti várható értéke viszont p-től függ, és csak p = p* esetén egyezik meg az árral. A különbség a <b>kockázati prémium</b>: egy vételi opció tulajdonosa p &gt; p* esetén várhatóan többet kap, mint amennyit fizetett, de ezért kockázatot vállal; a kiíró viszont fedez, így neki ez a várható többlet nem veszteség, hanem a fedező portfólió hozama „fizeti”.</p>
<div class="viz" id="viz-p"></div>
</section>

<section class="sec" id="m-folyamat">
<h2><span class="num">7</span>Hogyan áraz és fedez egy opciót a martingálmódszerrel egy kereskedő?</h2>
<ol class="steps">
  <li><span class="who">Kereskedő, a kötés előtt</span><b>A modell paraméterei.</b> Megbecsüli a lépésenkénti a és b hozamot (a gyakorlatban a volatilitásból, lásd CRR-modell), és leolvassa a periódusra vonatkozó kockázatmentes kamatot. Ellenőrzi, hogy a &lt; r &lt; b.</li>
  <li><span class="who">Kereskedő</span><b>A martingálmérték.</b> Kiszámolja $p^* = (r-a)/(b-a)$-t. A valóságos felfelé lépési valószínűség becslésére nincs szükség.</li>
  <li><span class="who">Kereskedő</span><b>Árazás visszafelé.</b> A lejáratkori csomópontokban a kifizetés, minden korábbi csomópontban a két utód p*-gal súlyozott, egy periódussal diszkontált átlaga; a gyökérben kapott szám a fair ár: $C = \mathbb{E}^*\big[(1+r)^{-T}f_T\big]$.</li>
  <li><span class="who">Kereskedő és ügyfél</span><b>Az ügylet megkötése.</b> Az opciót a fair ár plusz árrés (a költségek és a modellkockázat fedezésére) áron adja el; a prémiumot az ügyfél a kötéskor fizeti.</li>
  <li><span class="who">Kereskedő, t = 0-ban</span><b>A fedezet felépítése.</b> A martingál reprezentáció α(1)-éből $\gamma(1) = \alpha(1)B(1)/S(0)$ részvényt vesz, a különbözetet hitelből vagy betétből rendezi: $\beta(1)B(0) = C - \gamma(1)S(0)$.</li>
  <li><span class="who">Kereskedő, minden periódus végén</span><b>Átrendezés.</b> Kiderül az új ár; a csomópont új α(t)-jéből számolja γ(t)-t, és a részvényvételt vagy -eladást a kötvényszámláról finanszírozza. Pénzt nem tesz be és nem vesz ki.</li>
  <li><span class="who">Kereskedő, T-ben</span><b>Teljesítés.</b> A portfólió értéke pontosan $f_T$; likvidálja, és kifizeti az ügyfelet. Ha az opciót fizikai szállítással kötötték, a részvényt adja át a kötési áron.</li>
</ol>
</section>

<section class="sec" id="m-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A p* a felfelé lépés valódi valószínűsége, vagy a piac várakozása.</b><p class="ok">✓ Számítási segédmérték: azt a súlyozást adja meg, amely mellett a diszkontált árak martingálok. A valóságos p lehet bármi 0 és 1 között.</p></div>
  <div class="bad"><b>✗ A kockázatsemleges árazás feltételezi, hogy a befektetők kockázatsemlegesek.</b><p class="ok">✓ Nem feltételez semmit a preferenciákról. Az ár a replikálás költségéből jön; a kockázatsemleges mérték csak kényelmes módja ennek kiszámítására.</p></div>
  <div class="bad"><b>✗ P* mellett maga a részvényár martingál.</b><p class="ok">✓ A <b>diszkontált</b> ár martingál. A részvényár P* mellett várhatóan r ütemben nő: $\mathbb{E}^*(S(t) \mid \mathcal{F}_{t-1}) = (1+r)S(t-1)$.</p></div>
  <div class="bad"><b>✗ Az ár $\mathbb{E}^*(f_T)$.</b><p class="ok">✓ Diszkontálni kell: $C = (1+r)^{-T}\mathbb{E}^*(f_T)$. A t-beli érték $(1+r)^{t-T}\mathbb{E}^*(f_T \mid \mathcal{F}_t)$.</p></div>
  <div class="bad"><b>✗ A martingál állandó folyamat, vagy várható értéke mindig nulla.</b><p class="ok">✓ Ingadozik; csak a feltételes várható növekménye nulla. A várható értéke állandó, és a kezdőértékével egyenlő (nem feltétlenül nulla).</p></div>
  <div class="bad"><b>✗ α(t) a részvények darabszáma.</b><p class="ok">✓ α(t) az alapmartingálra vonatkozó együttható (diszkontált egységekben); a részvények száma $\gamma(t) = \alpha(t)B(t)/S(t-1)$.</p></div>
  <div class="bad"><b>✗ Útfüggő követelést a martingál módszerrel nem lehet árazni.</b><p class="ok">✓ Lehet: a reprezentációs tétel minden $\mathcal{F}_T$-mérhető kifizetésre működik; csak a fát nem lehet összevonni, minden pályát külön kell követni.</p></div>
</div>
</section>

<section class="sec" id="m-quiz">
<h2><span class="num">9</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Vezesd le p*-ot abból, hogy a diszkontált részvényár martingál!</summary>
<div class="ans">$\mathbb{E}^*(\tilde{S}(t) \mid \mathcal{F}_{t-1}) = \tilde{S}(t-1)\,\mathbb{E}^*(1+\rho(t))/(1+r)$, ez akkor egyenlő $\tilde{S}(t-1)$-gyel, ha $p^*b + (1-p^*)a = r$, azaz $p^* = (r-a)/(b-a)$.</div></details>
<details><summary>Miért martingál P* mellett egy önfinanszírozó stratégia diszkontált értéke? Mely tulajdonságokat használjuk?</summary>
<div class="ans">$\Delta\tilde{V}(t) = \gamma(t)S(t-1)(\rho(t) - r)/B(t)$. Előrejelezhetőség: γ(t) kiemelhető; adaptáltság: S(t−1) kiemelhető; függetlenség: $\mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = \mathbb{E}^*\rho(t) - r = 0$. Az önfinanszírozás a $\Delta V = rV(t-1) + \gamma S(t-1)(\rho - r)$ felbontáshoz kell.</div></details>
<details><summary>a = −10%, b = 20%, r = 5%, S(0) = 100, T = 2. Mennyi a K = 100 kötési árú európai vételi opció fair ára?</summary>
<div class="ans">$p^* = 0{,}5$. S(2) lehetséges értékei: 144 (f = 44), 108 (f = 8, két pályán), 81 (f = 0). $\mathbb{E}^*f_2 = 0{,}25\cdot 44 + 0{,}5\cdot 8 = 15$, a fair ár $15/1{,}05^2 = 13{,}61$.</div></details>
<details><summary>Mi az elégségességi lemma állítása, és mi a „szükségességi” párja?</summary>
<div class="ans">Elégségesség: $v = \mathbb{E}^*(\tilde{f}_T)B(0)$ tőkéből létezik minimális $(v, f_T)$-hedge. Szükségesség: minden hedge kezdőtőkéje legalább ennyi, mert $(1+r)^Tv = \mathbb{E}^*V(T) \ge \mathbb{E}^*f_T$. Együtt: a fair ár $\mathbb{E}^*\big[(1+r)^{-T}f_T\big]$.</div></details>
<details><summary>Hogyan kapjuk α(t)-t egy csomópontban, és hogyan lesz belőle γ(t)?</summary>
<div class="ans">$\alpha(t) = (M_{\text{fel}} - M(t-1))/(b-r) = (M_{\text{le}} - M(t-1))/(a-r)$, ahol M a diszkontált érték. $\gamma(t) = \alpha(t)B(t)/S(t-1)$, ami egyenlő a delta-fedezéssel: $(V_{\text{fel}} - V_{\text{le}})/(S_{\text{fel}} - S_{\text{le}})$.</div></details>
<details><summary>Mennyi a t-beli értéke a replikáló portfóliónak? Miért ez a derivatíva t-beli ára?</summary>
<div class="ans">$V(t) = (1+r)^{t-T}\mathbb{E}^*(f_T \mid \mathcal{F}_t)$. Ha t-ben más áron lehetne a derivatívával kereskedni, a replikáló portfólió és a derivatíva közti ellenügylettel kockázatmentes nyereséget lehetne elérni.</div></details>
<details><summary>Miért egyértelmű a martingálmérték a bináris piacon, és mi változna három lehetséges hozamnál?</summary>
<div class="ans">Két kimenetnél az $\mathbb{E}^*\rho = r$ egyetlen egyenlet egyetlen ismeretlennel (p*), és a valószínűségek összege 1. Három kimenetnél két ismeretlen és egy egyenlet: végtelen sok martingálmérték, nem teljes a piac, nem minden követelés replikálható, és az arbitrázsmentes ár csak egy intervallumba szorítható.</div></details>
<details><summary>Egy digitális opció T = 1-ben 10-et fizet, ha S(1) &gt; 100. a = −10%, b = 20%, r = 5%. Mennyi az ára, és hány részvény kell a fedezéshez?</summary>
<div class="ans">Ár: $0{,}5\cdot 10/1{,}05 = 4{,}76$. Fedezés: $\gamma = (10 - 0)/(120 - 90) = 0{,}333$ részvény, a kötvényben $4{,}76 - 33{,}33 = -28{,}57$ (hitel). Ellenőrzés: felfelé $0{,}333\cdot 120 - 28{,}57\cdot 1{,}05 = 10$, lefelé $30 - 30 = 0$.</div></details>
</div>
</section>
`;

  // ---------- 3. P és P* szimuláció ----------
  function vizMG(root) {
    const f = frame(root, 'Fizikai mérték és martingálmérték: mi marad várható értékben állandó?', 'Ugyanazokból a véletlen számokból 2000 húszlépéses pályát generálunk kétféleképpen: P szerint a lépés p valószínűséggel felfelé lép, P* szerint p* valószínűséggel. Halványan 25 pálya látszik a kiválasztott mérték szerint, a vastag vonalak a 2000 pálya átlagai. S(0) = 100, B(0) = 1.');
    let mode = 0, meas = 0;
    modeButtons(f, ['Diszkontált részvényár S̃(t)', 'Alapmartingál m(t)', 'Trendkövető stratégia Ṽ(t)'], i => { mode = i; upd(); });
    modeButtons(f, ['Pályák P szerint', 'Pályák P* szerint'], i => { meas = i; upd(); });
    const sP = slider(f.ctr, { label: 'Fizikai valószínűség p (felfelé)', min: 0.05, max: 0.95, step: 0.01, value: 0.7, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'Kamatláb r (periódusonként)', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.25, max: -0.01, step: 0.01, value: -0.08, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.07, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const T = 20, N = 2000, SHOW = 25, U = []; { const g = rng(20261215); for (let i = 0; i < N; i++) { const row = []; for (let t = 0; t < T; t++) row.push(g()); U.push(row); } }
    function sim(prob, a, b, r) {
      const out = [];
      for (let i = 0; i < N; i++) {
        let S = 100, Sd = 100, m = 0, V = 100, last = 1; const pS = [100], pM = [0], pV = [100];
        for (let t = 1; t <= T; t++) {
          const up = U[i][t - 1] < prob, rho = up ? b : a, g = last ? 1 : -0.5, Sd0 = Sd;
          S *= 1 + rho; Sd = S / Math.pow(1 + r, t); m += rho - r; V += g * (Sd - Sd0); last = up ? 1 : 0;
          pS.push(Sd); pM.push(m); pV.push(V);
        }
        out.push([pS, pM, pV]);
      }
      return out;
    }
    function upd() {
      const p = sP.value, r = sR.value, a = sA.value, b = sB.value, ps = (r - a) / (b - a);
      const simP = sim(p, a, b, r), simS = sim(ps, a, b, r), show = meas ? simS : simP;
      const avg = s => Array.from({ length: T + 1 }, (_, t) => s.reduce((acc, x) => acc + x[mode][t], 0) / N);
      const mP = avg(simP), mS = avg(simS), Erho = b * p + a * (1 - p), ratio = (1 + Erho) / (1 + r);
      const theo = Array.from({ length: T + 1 }, (_, t) => (mode === 0 ? 100 * Math.pow(ratio, t) : mode === 1 ? t * (Erho - r) : null));
      const shownVals = show.slice(0, SHOW).flatMap(x => x[mode]).concat(mP, mS).filter(isFinite);
      const lo = Math.min(...shownVals), hi = Math.max(...shownVals), step = hi - lo > 200 ? 50 : hi - lo > 40 ? 10 : hi - lo > 4 ? 1 : 0.1;
      const ser = show.slice(0, SHOW).map(x => ({ type: 'line', data: x[mode].map((v, t) => [t, v]), color: fade(meas ? C1 : C2, 30), width: 1.2, hover: false }));
      if (mode < 2) ser.push({ type: 'line', data: theo.map((v, t) => [t, v]), color: C4, width: 1.6, dash: '6 4', hover: false });
      ser.push({ type: 'line', data: mP.map((v, t) => [t, v]), color: C2, width: 3 }, { type: 'line', data: mS.map((v, t) => [t, v]), color: C1, width: 3 });
      const yl = ['Diszkontált ár S̃(t)', 'm(t)', 'Diszkontált érték Ṽ(t)'][mode];
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [0, T], label: 'Időpont t', ticks: 6, format: n0 }, y: { domain: [niceDn(lo, step), niceUp(hi, step)], label: yl, format: step < 1 ? n1 : n0 },
        legend: [{ label: `átlag P szerint (p = ${n2(p)})`, color: C2 }, { label: `átlag P* szerint (p* = ${n3(ps)})`, color: C1 }].concat(mode < 2 ? [{ label: 'elméleti várható érték P szerint', color: C4 }] : []),
        series: ser, tooltip: (pt, s) => `t = ${n0(pt[0])}: ${step < 1 ? n3(pt[1]) : n2(pt[1])}` });
      const fin = (s, k) => s.reduce((acc, x) => acc + x[k][T], 0) / N;
      f.out.innerHTML = `<span>p* = <b>${n4(ps)}</b></span><span>${['S̃(20)', 'm(20)', 'Ṽ(20)'][mode]} átlaga, P: <b>${n2(fin(simP, mode))}</b></span><span>P*: <b>${n2(fin(simS, mode))}</b></span><span>Elméletben P*: <b>${mode === 1 ? '0' : '100'}</b></span>`;
      const steps = [
        ['A martingálmérték: az a valószínűség, amellyel a részvény várható hozama éppen a kamat.', String.raw`p^* = \frac{r - a}{b - a} = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(ps, 4)}, \qquad \mathbb{E}^*\rho = ${F(ps, 4)}\cdot ${F(b, 2)} + ${F(1 - ps, 4)}\cdot(${F(a, 2)}) = ${F(r, 3)}`],
        [`A fizikai mérték szerint a várható hozam ${Erho > r ? 'nagyobb' : Erho < r ? 'kisebb' : 'ugyanannyi'}, mint a kamat${Erho > r ? ' (a részvény kockázati prémiumot fizet)' : ''}:`, String.raw`\mathbb{E}\rho = ${F(p, 2)}\cdot ${F(b, 2)} + ${F(1 - p, 2)}\cdot(${F(a, 2)}) = ${F(Erho, 4)}, \qquad \mathbb{E}\rho - r = ${F(Erho - r, 4)}`],
      ];
      if (mode === 0) steps.push(['Egy lépésben a diszkontált ár a \\((1+\\rho)/(1+r)\\) szorzóval változik; ennek várható értéke P* szerint pontosan 1 (martingál), P szerint nem. Mivel a lépések függetlenek, t lépés után a szorzók szorzata a várható érték:', String.raw`\mathbb{E}\,\tilde{S}(20) = 100\cdot\Big(\frac{1 + ${F(Erho, 4)}}{1 + ${F(r, 3)}}\Big)^{20} = ${F(theo[T])}, \qquad \mathbb{E}^*\tilde{S}(20) = 100\cdot 1^{20} = 100`]);
      if (mode === 1) steps.push(['Az alapmartingál növekménye ρ(t) − r; összeadva a várható értékeket:', String.raw`\mathbb{E}\,m(20) = 20\cdot(${F(Erho, 4)} - ${F(r, 3)}) = ${F(theo[T], 3)}, \qquad \mathbb{E}^*m(20) = 20\cdot(\mathbb{E}^*\rho - r) = 0`]);
      if (mode === 2) steps.push(['A stratégia: ha az előző lépés felfelé volt (és az elején), 1 részvényt tart, ha lefelé, −0,5-öt (short), a többi kötvényben, önfinanszírozóan. Diszkontált egységekben az értékváltozás csak a részvényből jön, és P* szerint a feltételes várható értéke nulla, mert γ(t) előrejelezhető:', String.raw`\Delta\tilde{V}(t) = \gamma(t)\,\Delta\tilde{S}(t), \qquad \mathbb{E}^*\big(\Delta\tilde{V}(t) \mid \mathcal{F}_{t-1}\big) = \gamma(t)\,\mathbb{E}^*\big(\Delta\tilde{S}(t) \mid \mathcal{F}_{t-1}\big) = 0`]);
      steps.push([`A szimulációban (2000 pálya) P* szerint az átlag ${n2(fin(simS, mode))}, az elméleti ${mode === 1 ? '0' : '100'}; az eltérés a mintavételi hiba. P szerint ${n2(fin(simP, mode))}: a kockázati prémium miatt ${fin(simP, mode) > (mode === 1 ? 0 : 100) ? 'felfelé' : 'lefelé'} sodródik.`, null]);
      steps.push(['Próbáld ki: állítsd p-t p*-ra: a két átlag egybeesik. A trendkövető stratégiával P* szerint semmilyen beállításnál nem lehet várhatóan többet elérni a kötvénynél (Ṽ átlaga 100 marad); ez a martingál tulajdonság gyakorlati jelentése: előrejelezhető stratégiával „igazságos játékot” nem lehet megverni.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Replikálás a nem összevont fán ----------
  function vizRep(root) {
    const f = frame(root, 'Martingál reprezentáció és replikálás a háromlépéses fán', 'A fa minden csomópontjában a részvényár (S), a replikáló portfólió értéke (V = B(t)·M(t)) és a következő periódusra tartott részvényszám (γ) látható; a jobb szélen a kifizetés. A fát nem vonjuk össze, így útfüggő kifizetés is választható. Válaszd ki a pályát, és a számítás lépésről lépésre végigköveti a replikálást. B(0) = 1.');
    let kind = 0; const path = [1, 0, 1];
    const KINDS = ['Vanilla call', 'Put', 'Digitális (10, ha S(3) > K)', 'Lookback call', 'Ázsiai call'];
    modeButtons(f, KINDS, i => { kind = i; upd(); });
    [0, 1, 2].forEach(k => modeButtons(f, [`${k + 1}. lépés: fel`, `${k + 1}. lépés: le`], i => { path[k] = i === 0 ? 1 : 0; upd(); }, path[k] ? 0 : 1));
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 70, max: 140, step: 1, value: 100, format: n0 }, upd);
    const box = document.createElement('div'); box.className = 'treebox'; f.plot.appendChild(box);
    const T = 3;
    function pay(P, K) {
      const ST = P[T];
      if (kind === 0) return Math.max(ST - K, 0);
      if (kind === 1) return Math.max(K - ST, 0);
      if (kind === 2) return ST > K + 1e-9 ? 10 : 0;
      if (kind === 3) return ST - Math.min(...P);
      return Math.max(ST - P.reduce((s, x) => s + x, 0) / P.length, 0);
    }
    function upd() {
      const r = sR.value, a = sA.value, b = sB.value, K = sK.value, ps = (r - a) / (b - a), Bt = t => Math.pow(1 + r, t);
      const pathOf = (t, c) => { const P = [100]; for (let k = 0; k < t; k++) { const u = (c >> (t - 1 - k)) & 1; P.push(P[k] * (1 + (u ? b : a))); } return P; };
      const memo = {};
      const M = (t, c) => { const key = t + ':' + c; if (key in memo) return memo[key]; const v = t === T ? pay(pathOf(t, c), K) / Bt(T) : ps * M(t + 1, 2 * c + 1) + (1 - ps) * M(t + 1, 2 * c); return (memo[key] = v); };
      const alpha = (t, c) => (M(t + 1, 2 * c + 1) - M(t, c)) / (b - r), gam = (t, c) => alpha(t, c) * Bt(t + 1) / pathOf(t, c)[t];
      const codes = [0]; for (let t = 1; t <= T; t++) codes.push(codes[t - 1] * 2 + path[t - 1]);
      const W = 780, H = 560, X = t => 72 + t * (W - 150) / T, Y = (t, c) => { const span = 1 << (T - t), lo = c * span; return 34 + ((1 << T) - 1 - (lo + (span - 1) / 2)) * ((H - 68) / ((1 << T) - 1)); };
      let svg = `<svg viewBox="0 0 ${W} ${H}" style="min-width:600px" class="tree" role="img" aria-label="Háromlépéses nem összevont binomiális fa a replikáló stratégiával">`;
      for (let t = 0; t < T; t++) for (let c = 0; c < (1 << t); c++) [1, 0].forEach(u => {
        const on = codes[t] === c && codes[t + 1] === 2 * c + u;
        svg += `<path d="M${X(t) + 58} ${Y(t, c)} L${X(t + 1) - 58} ${Y(t + 1, 2 * c + u)}" class="tr-e${on ? ' on' : ''}"/>`;
      });
      for (let t = 0; t <= T; t++) for (let c = 0; c < (1 << t); c++) {
        const x = X(t), y = Y(t, c), on = codes[t] === c, S = pathOf(t, c)[t], V = M(t, c) * Bt(t);
        svg += `<g class="tr-n${on ? ' on' : ''}"><rect x="${x - 58}" y="${y - 29}" width="116" height="58" rx="8"/><text x="${x}" y="${y - 11}" class="tr-s">S = ${n2(S)}</text><text x="${x}" y="${y + 6}" class="tr-v">${t === T ? 'f' : 'V'} = ${n2(V)}</text>${t < T ? `<text x="${x}" y="${y + 22}" class="tr-g">γ = ${n3(gam(t, c))}</text>` : ''}</g>`;
      }
      box.innerHTML = svg + '</svg>';
      const P = pathOf(T, codes[T]), C0 = M(0, 0), fT = pay(P, K);
      f.out.innerHTML = `<span>p* = <b>${n4(ps)}</b></span><span>Fair ár C = <b>${n3(C0)}</b></span><span>A kiválasztott pálya: <b>${P.map(n1).join(' → ')}</b></span><span>V(3) = f₃ = <b>${n2(fT)}</b></span>`;
      const steps = [['A martingálmérték és a fair ár (a gyökérben a diszkontált várható kifizetés, visszafelé számolva csomópontonként a két utód p*-gal súlyozott átlagaként):', String.raw`p^* = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(ps, 4)}, \qquad C = \mathbb{E}^*\big[(1+r)^{-3}f_3\big] = M(0) = ${F(C0, 3)}`]];
      let beta = 0, lastG = 0;
      for (let t = 1; t <= T; t++) {
        const c = codes[t - 1], Mt = M(t - 1, c), Mu = M(t, 2 * c + 1), Md = M(t, 2 * c), al = (Mu - Mt) / (b - r), S0 = pathOf(t - 1, c)[t - 1], g = al * Bt(t) / S0;
        beta = Mt - (1 + r) * al; lastG = g;
        const Vprev = Mt * Bt(t - 1), up = path[t - 1], St = S0 * (1 + (up ? b : a)), Vt = beta * Bt(t) + g * St;
        steps.push([`<b>${t}. periódus</b>, a ${t - 1}. időpontban (S = ${n2(S0)}). A csomópont diszkontált értéke \\(M(${t - 1}) = ${F(Mt, 4)}\\), a két utódé \\(M_u = ${F(Mu, 4)}\\) és \\(M_d = ${F(Md, 4)}\\). Az α(${t}) együttható két úton is ugyanannyi:`, String.raw`\alpha(${t}) = \frac{M_u - M(${t - 1})}{b - r} = \frac{${F(Mu, 4)} - ${F(Mt, 4)}}{${F(b - r, 3)}} = ${F(al, 3)} = \frac{${F(Md, 4)} - ${F(Mt, 4)}}{${F(a - r, 3)}}`]);
        steps.push([`A replikáló pozíció, az önfinanszírozás ellenőrzése, majd az ár ${up ? 'felfelé' : 'lefelé'} lép (S(${t}) = ${n2(St)}):`, String.raw`\begin{gathered}\gamma(${t}) = \frac{\alpha(${t})B(${t})}{S(${t - 1})} = \frac{${F(al, 3)}\cdot ${F(Bt(t), 4)}}{${F(S0)}} = ${F(g, 4)}, \qquad \beta(${t}) = \tilde{V}(${t - 1}) - (1+r)\alpha(${t}) = ${F(Mt, 4)} - ${F(1 + r, 3)}\cdot ${pr(al, 3)} = ${F(beta, 3)} \\[3pt] \beta(${t})B(${t - 1}) + \gamma(${t})S(${t - 1}) = ${pr(beta * Bt(t - 1), 3)} + ${F(g * S0, 3)} = ${F(Vprev, 3)} = V(${t - 1}) \\[3pt] V(${t}) = \beta(${t})B(${t}) + \gamma(${t})S(${t}) = ${pr(beta * Bt(t), 3)} + ${F(g * St, 3)} = ${F(Vt, 3)}\end{gathered}`]);
      }
      steps.push([`Lejáratkor a portfólió értéke pontosan a kifizetés: ${['\\((S(3) - K)^+\\)', '\\((K - S(3))^+\\)', '10, ha \\(S(3) \\gt K\\)', '\\(S(3) - \\min_s S(s)\\)', '\\((S(3) - \\text{átlagár})^+\\)'][kind]}. A replikálás bármelyik pályán működik: próbálj ki másik pályát vagy útfüggő kifizetést.`, String.raw`V(3) = \beta(3)B(3) + \gamma(3)S(3) = ${pr(beta * Bt(T), 3)} + ${F(lastG * P[T], 3)} = ${F(beta * Bt(T) + lastG * P[T], 3)} = f_3 = ${F(fT, 3)}`]);
      steps.push(['Megfigyelés: a γ a delta-fedezés, \\((V_{\\text{fel}} - V_{\\text{le}})/(S_{\\text{fel}} - S_{\\text{le}})\\). Mélyen pénzben lévő call esetén γ közel 1, pénzen kívül közel 0; a putnál negatív (short részvény), és β pozitív (betét).', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 6. Az ár és a fizikai valószínűség ----------
  function vizP(root) {
    const f = frame(root, 'A fair ár és a diszkontált várható kifizetés a fizikai p függvényében', 'A görbe a diszkontált kifizetés várható értéke, ha a felfelé lépés valószínűsége p. A vízszintes vonal a fair ár, vagyis a replikálás költsége: ez nem függ p-től. A kettő p = p*-nál metszi egymást. S(0) = 100.');
    let isCall = true;
    modeButtons(f, ['Vételi opció (call)', 'Eladási opció (put)'], i => { isCall = i === 0; upd(); });
    const sP = slider(f.ctr, { label: 'A te becslésed: p', min: 0.02, max: 0.98, step: 0.01, value: 0.7, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'Lépések száma T', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 70, max: 140, step: 1, value: 100, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const binom = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
    function upd() {
      const p = sP.value, T = sT.value, K = sK.value, r = sR.value, a = sA.value, b = sB.value, ps = (r - a) / (b - a), D = Math.pow(1 + r, -T);
      const ST = k => 100 * Math.pow(1 + b, k) * Math.pow(1 + a, T - k), fk = k => Math.max(isCall ? ST(k) - K : K - ST(k), 0);
      const E = q => { let s = 0; for (let k = 0; k <= T; k++) s += binom(T, k) * Math.pow(q, k) * Math.pow(1 - q, T - k) * fk(k); return D * s; };
      const C = E(ps), grid = []; for (let q = 0; q <= 1.0001; q += 0.01) grid.push([Math.min(q, 1), E(Math.min(q, 1))]);
      const ys = grid.map(g => g[1]).concat([C]), hi = Math.max(...ys), step = hi > 60 ? 20 : hi > 20 ? 10 : hi > 5 ? 2 : 0.5;
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, 1], label: 'A felfelé lépés valószínűsége p', format: n1 }, y: { domain: [0, niceUp(hi * 1.05 + 1e-9, step)], label: 'Érték ma', format: step < 1 ? n1 : n0 },
        legend: [{ label: 'várható diszkontált kifizetés p mellett', color: C2 }, { label: 'fair ár (replikálás költsége)', color: C1 }, { label: 'p* (martingálmérték)', color: C4 }],
        series: [{ type: 'line', data: grid, color: C2, width: 2.6 }, { type: 'hline', value: C, color: C1, width: 2 }, { type: 'vline', value: ps, color: C4, dash: '5 4' }, { type: 'points', data: [[ps, C]], color: C4, r: 7 }, { type: 'points', data: [[p, E(p)]], color: C2, r: 6 }],
        tooltip: pt => `p = ${n2(pt[0])}: ${n2(pt[1])}` });
      const Ep = E(p);
      f.out.innerHTML = `<span>p* = <b>${n4(ps)}</b></span><span>Fair ár: <b>${n3(C)}</b></span><span>Várható diszkontált kifizetés p = ${n2(p)} mellett: <b>${n3(Ep)}</b></span><span>Különbség: <b>${n3(Ep - C)}</b></span>`;
      const ks = []; for (let k = T; k >= 0; k--) if (fk(k) > 0) ks.push(k);
      const termsP = ks.slice(0, 4).map(k => String.raw`\tbinom{${T}}{${k}}${F(p, 2)}^{${k}}\,${F(1 - p, 2)}^{${T - k}}\cdot ${F(fk(k))}`).join(' + ') + (ks.length > 4 ? ' + \\dots' : '');
      explain(f.calc, null, [
        ['A végső ár csak a felfelé lépések k számától függ (európai kifizetés), és k binomiális eloszlású. A lejáratkori árak és kifizetések, ahol a kifizetés pozitív:', ks.length ? ks.slice(0, 6).map(k => String.raw`k = ${k}:\ S(T) = ${F(ST(k))},\ f = ${F(fk(k))}`).join(String.raw`;\quad `) : String.raw`\text{egyik végpontban sem pozitív a kifizetés}`],
        ['A diszkontált várható kifizetés tetszőleges p mellett:', String.raw`\mathbb{E}_p\big[(1+r)^{-T}f_T\big] = (1+r)^{-T}\sum_{k=0}^{T}\binom{T}{k}p^k(1-p)^{T-k}f(k)`],
        [`A te p = ${n2(p)} becsléseddel:`, ks.length ? String.raw`${F(1 + r, 3)}^{-${T}}\big(${termsP}\big) = ${F(Ep, 3)}` : '0'],
        ['p = p* esetén ugyanez a fair ár, mert a replikáló stratégia kezdőtőkéje a martingálmérték szerinti várható érték (elégségességi lemma):', String.raw`p^* = ${F(ps, 4)}, \qquad C = \mathbb{E}^*\big[(1+r)^{-T}f_T\big] = ${F(C, 3)}`],
        [`A különbség (${n3(Ep - C)}) nem arbitrázslehetőség: az opció vevője ${Ep > C ? 'várhatóan nyer, de' : 'várhatóan veszít, és'} kockázatot vállal (a kifizetés pályánként más). Az eladó fedez, ezért neki minden pályán pontosan nulla az eredménye, bármi is p. ${isCall ? 'A call értéke p-ben nő: nagyobb p mellett gyakrabban lesz pénzben.' : 'A put értéke p-ben csökken.'}`, null],
      ]);
    }
    upd();
  }

  KT.topics['pfm/martingal'] = {
    glossary: {
      defs: {
        V: ['V(t)', 'A (replikáló) portfólió értéke t-ben: β(t)B(t) + γ(t)S(t).'], Vt: ['Ṽ(t)', 'Diszkontált értékfolyamat: V(t)/B(t), az érték kötvényegységben.'], St: ['S̃(t)', 'Diszkontált részvényár: S(t)/B(t). P* mellett martingál.'],
        v0: ['v', 'Kezdőtőke.'], bt: ['β(t)', 'A t-edik periódusban tartott kötvény darabszáma (negatív: hitel). Előrejelezhető.'], gm: ['γ(t)', 'A t-edik periódusban tartott részvény darabszáma. Replikálásnál α(t)B(t)/S(t − 1).'],
        al: ['α(t)', 'A martingál reprezentáció együtthatója: ΔM(t) = α(t)Δm(t). Előrejelezhető.'], B: ['B(t)', 'A kötvény ára: (1 + r)ᵗB(0).'], S: ['S(t)', 'A részvény ára t-ben.'], r: ['r', 'A kötvény periódusonkénti kamatlába.'],
        rh: ['ρ(t)', 'A részvény t-edik periódusbeli hozama: a vagy b.'], a: ['a', 'A lefelé lépés hozama (−1 < a < r).'], b: ['b', 'A felfelé lépés hozama (b > r).'], p: ['p', 'A felfelé lépés fizikai (valóságos vagy szubjektív) valószínűsége.'],
        ps: ['p*', 'A martingálmérték szerinti felfelé lépési valószínűség: (r − a)/(b − a).'], qs: ['q*', '1 − p* = (b − r)/(b − a).'], Ps: ['P*', 'Martingálmérték (kockázatsemleges mérték): mellette a diszkontált árak martingálok.'],
        Es: ['𝔼*', 'Várható érték a P* martingálmérték szerint.'], E: ['𝔼', 'Várható érték (a fizikai P szerint, ha nincs csillag).'], Ft: ['𝓕_t', 'A t-ig ismert információ: σ(S(0), …, S(t)) = σ(ρ(1), …, ρ(t)).'],
        m: ['m(t)', 'Alapmartingál: Σ(ρ(s) − r), a kamat feletti hozamok összege. P* mellett martingál.'], M: ['M(t)', 'A diszkontált követelés feltételes várható értéke: 𝔼*(f̃_T | 𝓕_t). Martingál.'],
        Mu: ['M_u, M_d', 'A csomópont felfelé, illetve lefelé utódjának M-értéke (diszkontált érték).'], h: ['h_t', 'Az a függvény, amellyel M(t) = h_t(ρ(1), …, ρ(t)); ∗ a már ismert első t − 1 hozam.'],
        fT: ['f_T', 'Származtatott követelés: a lejáratkori kifizetés.'], ft: ['f̃_T', 'Diszkontált követelés: f_T/B(T).'], C: ['C_{f_T}, C', 'Fair ár: a legkisebb fedező tőke, 𝔼*[(1 + r)⁻ᵀ f_T].'],
        SF: ['SF', 'Az önfinanszírozó stratégiák halmaza.'], pi: ['π', 'Befektetési stratégia: (β(t), γ(t)).'], D: ['Δ', 'Differencia: ΔX(t) = X(t) − X(t − 1).'], K: ['K', 'Kötési ár.'],
        w: ['w(s)', 'Wiener-folyamat (folytonos idejű megfelelő).'], X: ['X(t)', 'Tetszőleges adaptált folyamat (a definíciókban).'],
      },
      symbols: [
        [String.raw`\\tilde\{V\}(?:_\\pi)?(?:\((?:t(?:\s*[+-]\s*1)?|\d|T|s)\))?`, 'Vt'], [String.raw`\\tilde\{S\}(?:\((?:t(?:\s*[+-]\s*1)?|\d|T|s)\))?`, 'St'], [String.raw`\\tilde\{f\}_T`, 'ft'],
        [String.raw`V_\pi(?:\((?:t|T|0)\))?|(?<![A-Za-z\\{_])V\((?:t(?:\s*[+-]\s*1)?|\d|T)\)|V_\{\\text\{(?:fel|le)\}\}(?:\(t\))?`, 'V'],
        [String.raw`\\beta\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\beta(?![A-Za-z])`, 'bt'], [String.raw`\\gamma\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\gamma(?![A-Za-z])`, 'gm'], [String.raw`\\alpha\((?:t|s|\d)\)|\\alpha(?![A-Za-z])`, 'al'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:t(?:\s*[+-]\s*1)?|s|\d|T|0)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])S\((?:t(?:\s*[+-]\s*1)?|s|\d|T|0)\)|S_\{\\text\{(?:fel|le)\}\}(?:\(t\))?`, 'S'],
        [String.raw`\\rho\((?:t|s|\d)\)|\\rho(?![A-Za-z])`, 'rh'], [String.raw`p\^\*|p\^\{\*\}`, 'ps'], [String.raw`q\^\*`, 'qs'], [String.raw`P\^\*`, 'Ps'],
        [String.raw`\\mathbb\{E\}\^\*`, 'Es'], [String.raw`\\mathbb\{E\}_p|\\mathbb\{E\}(?!\^)`, 'E'], [String.raw`\\mathcal\{F\}_(?:\{t-1\}|\{s-1\}|\{t-2\}|t|0|s|T)`, 'Ft'],
        [String.raw`\\Delta m\((?:t|s)\)|(?<![A-Za-z\\{_])m\((?:t|s|\d+)\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])M\((?:t(?:\s*[+-]\s*1)?|s|\d|T)\)`, 'M'], [String.raw`M_u|M_d`, 'Mu'],
        [String.raw`h_t|h_\{t-1\}`, 'h'], [String.raw`f_T|f_\{T\}`, 'fT'], [String.raw`C_\{f_T\}`, 'C'], [String.raw`\\text\{SF\}`, 'SF'], [String.raw`\\pi(?:\^\*)?(?![A-Za-z])`, 'pi'],
        [String.raw`w\(s\)|dw\(s\)`, 'w'], [String.raw`(?<![A-Za-z\\{_])X\((?:t(?:\s*-\s*1)?)\)`, 'X'],
      ],
      terms: [
        ['martingálmérték', 'Martingálmérték', 'Az a P* mérték, amely mellett a diszkontált árak (és önfinanszírozó stratégiák diszkontált értéke) martingálok.'],
        ['alapmartingál', 'Alapmartingál', 'm(t) = Σ(ρ(s) − r); a bináris piac minden martingálja ennek „integrálja”.'],
        ['szupermartingál', 'Szupermartingál', 'Várhatóan csökkenő folyamat: 𝔼(X(t) | 𝓕_{t−1}) ≤ X(t − 1).'],
        ['martingáldifferencia', 'Martingáldifferencia', 'Martingál növekménye: feltételes várható értéke nulla.'],
        ['kockázatsemleges', 'Kockázatsemleges mérték', 'A martingálmérték másik neve: mellette minden eszköz várható hozama a kamatláb.'],
        ['feltételes várható érték', 'Feltételes várható érték', 'Egy változó legjobb előrejelzése a rendelkezésre álló információ alapján; maga is valószínűségi változó.'],
        ['diszkontált értékfolyamat', 'Diszkontált értékfolyamat', 'Ṽ(t) = V(t)/B(t): a portfólió értéke kötvényegységben.'],
        ['elégségességi lemma', 'Elégségességi lemma', 'v = 𝔼*(f̃_T)B(0) kezdőtőkéből létezik minimális fedezeti stratégia.'],
        ['martingál reprezentáció', 'Martingál reprezentáció', 'Minden martingál M(0) + Σα(s)Δm(s) alakú, előrejelezhető α-val.'],
        ['replikáló', 'Replikáló stratégia', 'Önfinanszírozó stratégia, amelynek lejáratkori értéke minden kimenetben pontosan a kifizetés.'],
        ['ekvivalens', 'Ekvivalens mértékek', 'Ugyanazok az események nulla valószínűségűek mindkettő szerint.'],
        ['numéraire', 'Numéraire', 'Az az eszköz, amelynek egységében az árakat mérjük (itt a kötvény).'],
        ['torony szabály', 'Torony szabály', 'Ha 𝓕_s ⊆ 𝓕_t: 𝔼(𝔼(X | 𝓕_t) | 𝓕_s) = 𝔼(X | 𝓕_s).'],
        ['kockázati prémium', 'Kockázati prémium', 'A kockázatos eszköz várható hozamának többlete a kockázatmentes kamathoz képest.'],
        ['delta-fedezés', 'Delta-fedezés', 'A részvénypozíció a derivatíva értékének az árváltozásra vett érzékenysége: (V_fel − V_le)/(S_fel − S_le).'],
        ['előrejelezhető', 'Előrejelezhető folyamat', 'Minden t-re 𝓕_{t−1}-mérhető: már t − 1-ben ismert.'], ['adaptált', 'Adaptált folyamat', 'Minden t-re 𝓕_t-mérhető: t-ben ismert.'],
        ['önfinanszírozó', 'Önfinanszírozó stratégia', 'Átrendezéskor a portfólió értéke nem változik: nincs tőkebevonás és -kivonás.'], ['fair ár', 'Fair ár', 'A legkisebb kezdőtőke, amellyel a követelés fedezhető.'],
        ['arbitrázs', 'Arbitrázs', 'Kockázat nélküli, biztos nyereség kezdőtőke nélkül.'], ['bináris piac', 'Bináris piac', 'A részvény hozama minden periódusban függetlenül a vagy b.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizMG(c.querySelector('#viz-mg')); vizRep(c.querySelector('#viz-rep')); vizP(c.querySelector('#viz-p'));
      wireJumps(c);
    },
  };
})();
