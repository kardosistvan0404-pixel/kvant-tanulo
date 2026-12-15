/* BNP · CRR binomiális modell: replikáció, kockázatsemleges valószínűség, Arrow–Debreu árak, visszafelé indukció, amerikai opció, konvergencia a BS-hez
   Források: BNP tárgykiírás (CRR-modell, AD árak), gyakorló feladatsorok „deriv1” (6. és 16. feladat). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n2 = num(2), n3 = num(3), n4 = num(4);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    repl: { w: 860, h: 200, nodes: { M: party(100, 90, 'Részvénypiac', '', 'mkt', 140), Y: party(430, 90, 'Te', 'a put „gyártója”', 'me', 150), B: party(760, 90, 'Bank', '9% kamat', 'bank', 130) },
      edges: [{ from: 'M', to: 'Y', label: '33,33 (short eladás)', color: 'c3', lane: 1 }, { from: 'Y', to: 'M', label: '0,667 kölcsönvett részvény', color: 'muted', lane: 1 },
        { from: 'Y', to: 'B', label: 'betét: 61,16', color: 'c2', lane: 1 }],
      notes: [{ x: 430, y: 185, text: 'nettó költség ma: 61,16 − 33,33 = 27,83 = a put ára' }] },
    'repl-cf': { type: 'cf', n: 2, w: 720, rowH: 150, left: 180, rows: [
      { name: 'Short 0,667 részvény', flows: [{ t: 0, v: 33.33, text: '+33,33' }, { t: 1, v: -66.67, text: '−66,67' }, { t: 2, v: -16.67, text: '−16,67' }] },
      { name: 'Betét 61,16', flows: [{ t: 0, v: -61.16, text: '−61,16' }, { t: 1, v: 66.67, text: '+66,67' }, { t: 2, v: 66.67, text: '+66,67' }] },
      { name: 'Együtt', sub: '= a put', flows: [{ t: 0, v: -27.83, text: '−27,83', color: 'c4' }, { t: 2, v: 50, text: '+50', color: 'c4' }] }],
      ticks: ['ma', 'fel: S = 100', 'le: S = 25'], caption: 'Felfelé a short pozíció zárása 0,667 · 100 = 66,67-be kerül, a betét éppen ennyit hoz: összesen 0, mint a put (75 − 100 &lt; 0). Lefelé 0,667 · 25 = 16,67 a visszavásárlás, a betét 66,67: összesen 50 = 75 − 25.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Opcióárazás</p>
  <h1>CRR-modell: opcióárazás egy binomiális fán</h1>
  <p class="hero-lead">Ha az árfolyam minden lépésben csak felfelé vagy lefelé mozdulhat, az opció kifizetése egy részvényből és egy kötvényből pontosan előállítható. Az opció ára ennek a portfóliónak az ára, és ehhez nem kell tudni, mekkora valószínűséggel megy fel az árfolyam.</p>
  <div class="hero-formula">$$V_0 = \frac{\htmlClass{c-beta}{q}\,V_u + (1 - \htmlClass{c-beta}{q})\,V_d}{1 + r}, \qquad \htmlClass{c-beta}{q} = \frac{1 + r - \htmlClass{c-prem}{d}}{\htmlClass{c-prem}{u} - \htmlClass{c-prem}{d}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>kockázatsemleges valószínűség</span><span><i class="c-prem-bg"></i>fel- és lefelé lépés szorzója</span></div>
  </div>
  <ol class="story">
    <li><a href="#crr-egy"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="32" r="7" fill="currentColor"/><circle cx="96" cy="12" r="7" fill="var(--hero-accent)"/><circle cx="96" cy="52" r="7" fill="currentColor" opacity=".6"/><path d="M26 29 L89 14 M26 35 L89 50" stroke="currentColor" stroke-width="2.5"/></svg><b>1. Egy lépés</b><span>Replikáló portfólió</span></a></li>
    <li><a href="#crr-q"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="16" y="20" width="40" height="36" rx="4" fill="var(--hero-accent)"/><rect x="64" y="34" width="40" height="22" rx="4" fill="currentColor" opacity=".6"/></svg><b>2. q valószínűség</b><span>Kockázatsemleges világ</span></a></li>
    <li><a href="#crr-fa"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="32" r="4"/><circle cx="44" cy="20" r="4"/><circle cx="44" cy="44" r="4"/><circle cx="76" cy="8" r="4"/><circle cx="76" cy="32" r="4"/><circle cx="76" cy="56" r="4"/></g><g fill="var(--hero-accent)"><circle cx="108" cy="2" r="0"/><circle cx="108" cy="20" r="4"/><circle cx="108" cy="44" r="4"/></g><path d="M12 32 L44 20 L76 8 M12 32 L44 44 L76 56 M44 20 L76 32 L44 44 M76 8 L108 20 M76 32 L108 20 M76 32 L108 44 M76 56 L108 44" stroke="currentColor" stroke-width="1.5" fill="none" opacity=".7"/></svg><b>3. Több lépés</b><span>Visszafelé indukció</span></a></li>
    <li><a href="#crr-konv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 20 L32 44 L44 26 L56 38 L68 30 L80 35 L92 32 L104 33" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 33 H112" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="5 4"/></svg><b>4. Konvergencia</b><span>A BS-képlet felé</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#crr-hatter">Elmélet</a><a href="#crr-egy">Egy lépés</a><a href="#crr-q">Kockázatsemleges q</a><a href="#crr-fa">Több lépés</a><a href="#crr-ad">AD árak</a>
  <a href="#crr-amerikai">Amerikai opció</a><a href="#crr-konv">Konvergencia</a><a href="#crr-hibak">Hibák</a><a href="#crr-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="crr-hatter">
<h2><span class="num">0</span>Elméleti háttér: árazás valószínűségek nélkül</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Binomiális fa</b><i>binomial tree</i><p>Az árfolyam egyszerűsített modellje: minden időlépésben csak két dolog történhet, az ár $u$-szorosára nő vagy $d$-szeresére csökken. Néhány lépés után ez sok lehetséges végkimenetet ad, és elég sok lépéssel a valódi árfolyammozgás jó közelítése.</p></div>
  <div><b>Fel- és leszorzó (u, d)</b><i>up and down factors</i><p>Megmondják, hányszorosára változik az ár egy lépésben. A tárgyban gyakran $u = 1/d$, így egy fel és egy le lépés után visszaérünk a kiinduló árra, és a fa „összenő” (rekombinál).</p></div>
  <div><b>Replikáló portfólió</b><i>replicating portfolio</i><p>Részvényből és kockázatmentes kötvényből (betét vagy hitel) álló portfólió, amelynek a kifizetése minden állapotban pontosan egyezik az opcióéval. Ha létezik, az opció ára ennek a portfóliónak az ára, különben arbitrázs volna.</p></div>
  <div><b>Delta (Δ)</b><i>hedge ratio</i><p>A replikáló portfólióban tartott részvények száma egy opcióra. Megmutatja, mennyivel változik az opció értéke, ha a részvényé egy egységgel változik. A delta-fedezés is ezt használja.</p></div>
  <div><b>Valódi és kockázatsemleges valószínűség</b><i>p vs. q</i><p>A $p$ annak a valódi esélye, hogy az ár felfelé lép. A $q$ egy segédszám: az a valószínűség, amellyel számolva a részvény várható hozama éppen a kockázatmentes kamat. Az opció árát $q$ határozza meg, nem $p$.</p></div>
  <div><b>Arrow–Debreu ár (állapotár)</b><i>state price</i><p>Annak a képzeletbeli értékpapírnak a mai ára, amely egyetlen jövőbeli állapotban 1 forintot fizet, minden másban nullát. Bármely termék ára az állapotárak és a kifizetései szorzatösszege.</p></div>
  <div><b>Visszafelé indukció</b><i>backward induction</i><p>A fán a lejárattól visszafelé haladunk: a végpontokban ismerjük a kifizetést, és minden korábbi csomópontban az egylépéses képlettel számoljuk az értéket, amíg el nem érünk a mai naphoz.</p></div>
  <div><b>Korai lehívás</b><i>early exercise</i><p>Amerikai opciónál minden csomópontban dönthetünk, hogy lehívjuk-e. Ott érdemes, ahol az azonnali lehívás többet ér, mint a továbbtartás. Osztalékot nem fizető részvényre szóló amerikai callt sosem éri meg korán lehívni, amerikai putot igen.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A binomiális modellt 1979-ben egyszerre publikálta <b>John Cox, Stephen Ross és Mark Rubinstein</b> (innen a CRR név), valamint Rendleman és Bartter. Az ötletet William Sharpe vetette fel egy tankönyvében. A céljuk az volt, hogy a Black–Scholes-modell (1973) mély gondolatát, a replikációt és a kockázatsemleges árazást egyszerű, középiskolai matematikával is meg lehessen mutatni. Mellékesen a modell a gyakorlatban is hasznos lett: amerikai opciókat, amelyekre nincs zárt képlet, ma is fákon áraznak.</p>

<h3>A legfontosabb gondolat</h3>
<p>Meglepő, de igaz: egy opció ára <b>nem függ attól</b>, hogy mekkora valószínűséggel megy fel az árfolyam. Ennek oka, hogy az opció kifizetése részvényből és kötvényből pontosan előállítható, és ezek ára ma ismert. Akármilyen optimista vagy pesszimista egy befektető, a replikáló portfólió mindenkinek ugyanannyiba kerül. A $p$ valószínűség már be van építve a részvény mai árába: ha mindenki biztos volna az emelkedésben, a részvény ma drágább lenne.</p>
<details class="derive"><summary>Levezetés: egy lépés, replikációval</summary>
<p>Ma a részvény ára $S$, egy lépés múlva $uS$ vagy $dS$. Az opció ekkor $V_u$-t vagy $V_d$-t ér. Keresünk $\Delta$ darab részvényt és $B$ forint kötvényt (betétet, ha $B&gt;0$, hitelt, ha $B&lt;0$), amely mindkét állapotban az opció kifizetését adja:</p>
$$\Delta\,uS + B(1+r) = V_u, \qquad \Delta\,dS + B(1+r) = V_d$$
<p>A két egyenletet kivonva $B$ kiesik, és megkapjuk a deltát; visszahelyettesítve a kötvényt:</p>
$$\Delta = \frac{V_u - V_d}{(u - d)\,S}, \qquad B = \frac{u\,V_d - d\,V_u}{(u - d)(1 + r)}$$
<p>Az opció ára a portfólió ára, $V_0 = \Delta S + B$. Behelyettesítve és átrendezve:</p>
$$V_0 = \frac{1}{1+r}\Big[\underbrace{\frac{1 + r - d}{u - d}}_{q}\,V_u + \underbrace{\frac{u - 1 - r}{u - d}}_{1 - q}\,V_d\Big]$$
<p>A $q$ súly 0 és 1 közé esik, ha $d &lt; 1 + r &lt; u$, ezért valószínűségként értelmezhető. Ezzel a valószínűséggel a részvény várható hozama pontosan $r$: $q\,uS + (1-q)\,dS = (1+r)S$. Ezért hívjuk <b>kockázatsemlegesnek</b>: olyan világ valószínűsége, ahol senki nem kér kockázati prémiumot.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Minden lépésben csak két kimenet van.</b> Ez teszi lehetővé, hogy két termékkel (részvény és kötvény) bármilyen kifizetést előállítsunk: két ismeretlen, két egyenlet. Három kimenetnél már három termék kellene, és a piac nem volna „teljes”.</p>
<p><b>2. Nincs arbitrázs: d &lt; 1 + r &lt; u.</b> Ha a részvény a rossz állapotban is többet hozna a kockázatmentes kamatnál ($d \ge 1+r$), hitelből részvényt venni biztos nyereség volna. Ha a jó állapotban is kevesebbet ($u \le 1+r$), a részvényt shortolni és a pénzt betenni. A feltétel pontosan azt biztosítja, hogy $0 &lt; q &lt; 1$.</p>
<p><b>3. Állandó u, d és r.</b> Minden lépésben ugyanazok a szorzók és ugyanaz a kamat. Ez teszi a fát rekombinálóvá és a képleteket egyszerűvé. Ha a volatilitás vagy a kamat változik, a fa paraméterei csomópontonként mások.</p>
<p><b>4. Súrlódásmentes piac, tetszőlegesen osztható termékek, short eladás.</b> A replikáló portfólióban törtszámú részvény és negatív kötvény (hitel) is szerepelhet, és a portfóliót minden lépésben költség nélkül át kell rendezni.</p>
<p><b>5. A részvény nem fizet osztalékot.</b> Osztalék esetén a fa a kifizetés napján lefelé ugrik; ez a korai lehívás döntését is megváltoztatja (osztalék előtt egy amerikai callt is megérheti lehívni).</p>
</div>
</section>

<section class="sec" id="crr-egy">
<h2><span class="num">1</span>Egy lépés: a replikáló portfólió</h2>
<p>Állítsd be a részvény két lehetséges jövőbeli árát és az opciót. Az ábra megkeresi azt a részvény+kötvény portfóliót, amely mindkét esetben pontosan az opció kifizetését adja. Figyeld meg, hogy a valódi $p$ valószínűség csúszkája az árat egyáltalán nem változtatja.</p>
<div class="viz" id="viz-one"></div>
<h3>A replikáció pénzáramlásai rajzban</h3>
<p>Az alapbeállítás putját (S = 50, u = 2, d = 0,5, r = 9%, K = 75) így állítjuk elő: ma shortolunk 0,667 darab részvényt (ebből 33,33 bevétel), és 61,16-ot betétbe teszünk. A nettó költség 27,83, ez a put ára. Egy év múlva mindkét állapotban pontosan a put kifizetését kapjuk:</p>
<div class="deal" data-deal="repl"></div>
<div class="deal" data-deal="repl-cf"></div>
</section>

<section class="sec" id="crr-q">
<h2><span class="num">2</span>A kockázatsemleges valószínűség</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Effektív kamattal (lépésenként)</span>$$q = \frac{1 + r - d}{u - d}$$</div>
  <div class="fcard"><span class="flabel">Loghozammal, Δt hosszú lépésekre</span>$$q = \frac{e^{r\Delta t} - d}{u - d}$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>q nem a valódi valószínűség</b><p>A valódi világban a részvény várható hozama a kockázati prémium miatt nagyobb a kockázatmentesnél, ezért $p &gt; q$ általában. A $q$ egy számolási eszköz: ha vele számolunk, a diszkontáláshoz a kockázatmentes kamat a helyes.</p></div>
  <div class="tile t2"><b>Miért működik?</b><p>Mert két hibát követünk el, amelyek kioltják egymást: kisebb várható hozamot használunk (q-val), és ezt kisebb diszkontrátával (r-rel) diszkontáljuk. A replikáció garantálja, hogy az eredmény pontos.</p></div>
</div>
</section>

<section class="sec" id="crr-fa">
<h2><span class="num">3</span>Több lépés: visszafelé indukció</h2>
<p>Több lépésnél a fa minden csomópontja egy egylépéses probléma. A lejáratkor ismerjük a kifizetést, onnan lépésenként visszafelé haladva minden csomópontban ugyanazt a képletet használjuk. A fa csomópontjaiban felül a részvény ára, alul az opció értéke látszik.</p>
<div class="viz" id="viz-tree"></div>
</section>

<section class="sec" id="crr-ad">
<h2><span class="num">4</span>Arrow–Debreu árak: a kifizetések ára állapotonként</h2>
<p>Ha a visszafelé indukciót „kiterítjük”, egy zárt képletet kapunk. Az $n$ lépéses fán a $j$ felfelé lépést tartalmazó végállapotba $\binom{n}{j}$ út vezet, mindegyik $q^j(1-q)^{n-j}$ kockázatsemleges valószínűséggel. Az ebben az állapotban 1 forintot fizető elemi termék mai ára:</p>
<div class="fcard wide"><span class="flabel">Arrow–Debreu ár és az opció ára</span>$$\pi_j = \binom{n}{j}\frac{q^j(1-q)^{n-j}}{(1+r)^n}, \qquad V_0 = \sum_{j=0}^{n} \pi_j\,V(S\,u^j d^{\,n-j})$$</div>
<p>Az állapotárak összege egy biztos 1 forint ára, vagyis a diszkontfaktor: $\sum_j \pi_j = 1/(1+r)^n$. Ez jó ellenőrzés a számolásnál.</p>
<div class="viz" id="viz-ad"></div>
</section>

<section class="sec" id="crr-amerikai">
<h2><span class="num">5</span>Amerikai opció a fán</h2>
<p>Amerikai opciónál minden csomópontban két érték közül a nagyobbat vesszük: a továbbtartás értékét (az egylépéses képletből) és az azonnali lehívásét (a belső értéket).</p>
<div class="fcard wide"><span class="flabel">Visszafelé indukció amerikai opcióra</span>$$V = \max\Big(\underbrace{\frac{q\,V_u + (1-q)\,V_d}{1+r}}_{\text{továbbtartás}},\ \underbrace{\text{belső érték}}_{\text{lehívás most}}\Big)$$</div>
<p>A fenti fán az „Amerikai” gombbal nézheted meg, hol érdemes korán lehívni. Putnál a mélyen pénzben lévő alsó csomópontokban jellemzően igen: ha az ár nagyon alacsony, jobb most megkapni a $K$-t, és kamatoztatni, mint várni. Osztalékot nem fizető részvényre szóló callnál soha, mert az élő call mindig többet ér, mint $S - K$ (alsó korlátja $S - K/(1+r)^T$).</p>
</section>

<section class="sec" id="crr-konv">
<h2><span class="num">6</span>Konvergencia a Black–Scholes-árhoz</h2>
<p>Ha a lejáratot egyre több, egyre rövidebb lépésre osztjuk, és a szorzókat a volatilitáshoz igazítjuk, a binomiális ár a Black–Scholes-árhoz tart. A szokásos választás:</p>
<div class="fcard wide"><span class="flabel">CRR-paraméterezés σ volatilitásból</span>$$\Delta t = \frac{T}{n}, \qquad u = e^{\sigma\sqrt{\Delta t}}, \qquad d = \frac{1}{u}, \qquad q = \frac{e^{r\Delta t} - d}{u - d}$$</div>
<div class="viz" id="viz-conv"></div>
</section>

<section class="sec" id="crr-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „Az opciót a valódi p valószínűséggel kell átlagolni.”</b><p class="ok">✓ A kockázatsemleges $q$-val, és a kockázatmentes kamattal kell diszkontálni. A $p$ csak a lehívás valódi valószínűségéhez kell.</p></div>
  <div class="bad"><b>✗ „q-val diszkontálunk, de a részvény várható hozamával.”</b><p class="ok">✓ Ha $q$-val átlagolunk, a diszkontráta $r$. A kettő összetartozik.</p></div>
  <div class="bad"><b>✗ „Amerikai callt is megéri korán lehívni.”</b><p class="ok">✓ Osztalék nélkül soha; az amerikai call ára ugyanaz, mint az európaié.</p></div>
  <div class="bad"><b>✗ „A fa csak közelítés, a pontos ár más.”</b><p class="ok">✓ A modellen belül a fa ára pontos (replikációval igazolt); a BS-ár a lépések számának növelésével kapott határérték.</p></div>
</div>
</section>

<section class="sec" id="crr-quiz">
<h2><span class="num">8</span>Gyakorló kérdések (a BNP gyakorló feladatsorok alapján)</h2>
<div class="quiz">
<details><summary>Egy részvény ára 140, minden évben 65%-os valószínűséggel megduplázódik ($u = 2$, $d = 1/2$), a görbe 12%-on vízszintes. (a) Mennyit ér egy kétéves, 210-es kötési árú európai put? (b) Mi a valószínűsége, hogy lehívják?</summary>
<div class="ans">$q = (1{,}12 - 0{,}5)/(2 - 0{,}5) = 0{,}4133$. Végpontok: 560, 140, 35; a put kifizetései: 0, 70, 175. (a) $p_0 = [2\cdot0{,}4133\cdot0{,}5867\cdot70 + 0{,}5867^2\cdot175]/1{,}12^2 = (33{,}95 + 60{,}23)/1{,}2544 = 75{,}08$. (b) A <i>valódi</i> valószínűséggel: lehívják, ha nem kétszer megy fel: $1 - 0{,}65^2 = 57{,}75\%$.</div></details>
<details><summary>Egy részvény ára 50, minden évben 55%-kal megduplázódik ($u = 1/d = 2$), a görbe 9%-on vízszintes. Mennyit ér egy egyéves, 75-ös put? Bontsd belső értékre és időértékre!</summary>
<div class="ans">$q = (1{,}09 - 0{,}5)/1{,}5 = 0{,}3933$. Fel: 100 (kifizetés 0), le: 25 (kifizetés 50). $p_0 = 0{,}6067\cdot50/1{,}09 = 27{,}83$. Belső érték: $75 - 50 = 25$, időérték: $2{,}83$.</div></details>
<details><summary>Miért nem függ az opció ára a valódi p valószínűségtől?</summary>
<div class="ans">Mert a kifizetése részvényből és kötvényből replikálható, és ezek ára ma ismert. A $p$ már benne van a részvény mai árában.</div></details>
<details><summary>Mi a feltétele, hogy a modellben ne legyen arbitrázs?</summary>
<div class="ans">$d &lt; 1 + r &lt; u$, ami egyenértékű azzal, hogy $0 &lt; q &lt; 1$.</div></details>
<details><summary>Egy kétlépéses fán $q = 0{,}5$ és $r = 0$. Mennyi a három végállapot Arrow–Debreu ára?</summary>
<div class="ans">$\pi_2 = 0{,}25$, $\pi_1 = 2\cdot0{,}25 = 0{,}5$, $\pi_0 = 0{,}25$. Összegük 1, ami $r = 0$ mellett a diszkontfaktor.</div></details>
<details><summary>Mikor érdemes egy amerikai putot korán lehívni?</summary>
<div class="ans">Abban a csomópontban, ahol a belső érték ($K - S$) nagyobb, mint a továbbtartás értéke; ez mélyen pénzben, alacsony árfolyamnál fordul elő.</div></details>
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
    const f = frame(root, 'Egylépéses replikáció', 'Alapbeállítás: 16. gyakorló feladat (S = 50, u = 2, d = 0,5, r = 9%, egyéves put, K = 75).');
    let isCall = false;
    const btns = document.createElement('div'); btns.className = 'controls';
    [['Call', true], ['Put', false]].forEach(([l, v]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { isCall = v; upd(); }); btns.appendChild(b); });
    f.ctr.before(btns);
    const S = slider(f.ctr, { label: 'Részvény S', min: 10, max: 200, step: 1, value: 50, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'u (fel)', min: 1.05, max: 3, step: 0.05, value: 2, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'd (le)', min: 0.2, max: 0.98, step: 0.02, value: 0.5, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r', min: 0, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 10, max: 300, step: 1, value: 75, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Valódi p (fel)', min: 0.05, max: 0.95, step: 0.05, value: 0.55, format: p0 }, upd);
    const tree = document.createElement('div'); tree.className = 'onestep'; f.plot.appendChild(tree);
    function upd() {
      btns.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', (i === 0) === isCall));
      const R = 1 + r.value, Su = S.value * u.value, Sd = S.value * d.value, pay = s => Math.max(isCall ? s - K.value : K.value - s, 0);
      const Vu = pay(Su), Vd = pay(Sd), ok = d.value < R && R < u.value;
      const q = (R - d.value) / (u.value - d.value), Dl = (Vu - Vd) / ((u.value - d.value) * S.value), B = (u.value * Vd - d.value * Vu) / ((u.value - d.value) * R), V0 = Dl * S.value + B;
      const Ep = (p.value * Vu + (1 - p.value) * Vd) / R;
      tree.innerHTML = `<div class="os-node"><b>Ma</b><span>S = ${n2(S.value)}</span><span class="os-v">V = ${ok ? n2(V0) : '–'}</span></div>
        <div class="os-arrows"><span>q = ${ok ? n3(q) : '–'} · p = ${p0(p.value)}</span><span>1 − q = ${ok ? n3(1 - q) : '–'} · 1 − p = ${p0(1 - p.value)}</span></div>
        <div class="os-col"><div class="os-node"><b>Fel</b><span>uS = ${n2(Su)}</span><span class="os-v">V_u = ${n2(Vu)}</span></div><div class="os-node"><b>Le</b><span>dS = ${n2(Sd)}</span><span class="os-v">V_d = ${n2(Vd)}</span></div></div>`;
      if (!ok) {
        f.out.innerHTML = '<span><b>Arbitrázs van:</b> a feltétel d &lt; 1 + r &lt; u nem teljesül, ezért a modell nem ad értelmes árat.</span>';
        explain(f.calc, null, [['A modell csak akkor arbitrázsmentes, ha a részvény a jó állapotban többet, a rossz állapotban kevesebbet hoz a kockázatmentes kamatnál:', String.raw`d = ${F(d.value)} < 1 + r = ${F(R, 3)} < u = ${F(u.value)} \quad\text{nem teljesül}`]]);
        return;
      }
      f.out.innerHTML = `<span>Opció ára: <b>${n3(V0)}</b></span><span>Δ = <b>${n3(Dl)}</b>, B = <b>${n2(B)}</b></span><span>Valódi p-vel „árazva” (hibás): ${n2(Ep)}</span>`;
      explain(f.calc, null, [
        [`Az opció kifizetése a két állapotban (${isCall ? 'call: max(S − K, 0)' : 'put: max(K − S, 0)'}):`, String.raw`V_u = ${F(Vu)}, \qquad V_d = ${F(Vd)}`],
        ['A replikáló portfólió részvényszáma (delta): a két kifizetés különbsége osztva a két részvényár különbségével.', String.raw`\Delta = \frac{V_u - V_d}{uS - dS} = \frac{${F(Vu)} - ${F(Vd)}}{${F(Su)} - ${F(Sd)}} = ${F(Dl, 4)}`],
        [`A kötvényrész úgy áll be, hogy a rossz állapotban is pontosan a kifizetést kapjuk. ${B < 0 ? 'Negatív, tehát hitelt veszünk fel.' : 'Pozitív, tehát betétet helyezünk el.'}`, String.raw`B = \frac{V_d - \Delta\,dS}{1 + r} = \frac{${F(Vd)} - ${FP(Dl, 4)}\cdot ${F(Sd)}}{${F(R, 3)}} = ${F(B)}`],
        ['Az opció ára a portfólió mai ára:', String.raw`V_0 = \Delta\,S + B = ${F(Dl, 4)}\cdot ${F(S.value, 0)} + ${FP(B)} = ${F(V0, 3)}`],
        ['Ugyanez a kockázatsemleges valószínűséggel, rövidebben:', String.raw`q = \frac{1 + r - d}{u - d} = \frac{${F(R, 3)} - ${F(d.value)}}{${F(u.value)} - ${F(d.value)}} = ${F(q, 4)}, \qquad V_0 = \frac{${F(q, 4)}\cdot ${F(Vu)} + ${F(1 - q, 4)}\cdot ${F(Vd)}}{${F(R, 3)}} = ${F(V0, 3)}`],
        [`Ha a valódi p = ${p0(p.value)} valószínűséggel számolnánk és r-rel diszkontálnánk, ${n2(Ep)} jönne ki. Ez hibás ár: aki ennyiért venné vagy adná az opciót, azzal szemben a replikáló portfólióval arbitrálni lehetne.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Többlépéses fa ----------
  function vizTree(root) {
    const f = frame(root, 'Binomiális fa és visszafelé indukció', 'Alapbeállítás: 6. gyakorló feladat (S = 140, u = 2, d = 0,5, r = 12% évente, 2 éves put, K = 210).');
    let isCall = false, american = false;
    const btns = document.createElement('div'); btns.className = 'controls';
    [['Call', () => { isCall = true; }], ['Put', () => { isCall = false; }], ['Európai', () => { american = false; }], ['Amerikai', () => { american = true; }]].forEach(([l, fn]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { fn(); upd(); }); btns.appendChild(b); });
    f.ctr.before(btns);
    const S = slider(f.ctr, { label: 'Részvény S', min: 10, max: 300, step: 1, value: 140, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'u (d = 1/u)', min: 1.05, max: 2.5, step: 0.05, value: 2, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Kamat lépésenként', min: 0, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 10, max: 400, step: 1, value: 210, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Lépések száma', min: 1, max: 6, step: 1, value: 2, format: v => v }, upd);
    const box = document.createElement('div'); box.className = 'treebox'; f.plot.appendChild(box);
    function upd() {
      const bs_ = btns.querySelectorAll('button'); [isCall, !isCall, !american, american].forEach((v, i) => bs_[i].classList.toggle('on', v));
      const dd = 1 / u.value, R = 1 + r.value, N = n.value;
      if (!(dd < R && R < u.value)) { box.innerHTML = '<p><b>Arbitrázs:</b> d &lt; 1 + r &lt; u nem teljesül.</p>'; f.out.innerHTML = ''; explain(f.calc, null, [['Növeld u-t vagy csökkentsd a kamatot.', null]]); return; }
      const t = buildTree(S.value, u.value, dd, R, N, K.value, isCall, american);
      const W = 130 * (N + 1), H = Math.max(160, 74 * (N + 1)), xs = i => 60 + i * (W - 120) / Math.max(N, 1), ys = (i, j) => H / 2 - (j - i / 2) * (H - 70) / Math.max(N, 1);
      let svg = `<svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(W * 0.75)}px;max-width:${Math.round(W * 1.15)}px" class="tree" role="img" aria-label="Binomiális fa">`;
      for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) svg += `<path d="M${xs(i)} ${ys(i, j)} L${xs(i + 1)} ${ys(i + 1, j + 1)} M${xs(i)} ${ys(i, j)} L${xs(i + 1)} ${ys(i + 1, j)}" class="tr-e"/>`;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= i; j++) {
        const x = xs(i), y = ys(i, j), exn = t.ex[i][j] && (american || i === N) && t.V[i][j] > 0;
        svg += `<g class="tr-n${exn ? ' ex' : ''}"><rect x="${x - 50}" y="${y - 24}" width="100" height="48" rx="8"/><text x="${x}" y="${y - 6}" class="tr-s">S = ${n2(t.Sn[i][j])}</text><text x="${x}" y="${y + 14}" class="tr-v">V = ${n2(t.V[i][j])}</text></g>`;
      }
      box.innerHTML = svg + '</svg>';
      const eu = american ? buildTree(S.value, u.value, dd, R, N, K.value, isCall, false).V[0][0] : null;
      f.out.innerHTML = `<span>q = <b>${n4(t.q)}</b></span><span>${american ? 'Amerikai' : 'Európai'} ${isCall ? 'call' : 'put'} ára: <b>${n3(t.V[0][0])}</b></span>${american ? `<span>Európai: ${n3(eu)}, korai lehívási prémium: <b>${n3(t.V[0][0] - eu)}</b></span>` : ''}<span class="small">Kiemelt csomópont: ${american ? 'itt érdemes lehívni' : 'lejáratkor pénzben'}</span>`;
      const i1 = N - 1, j1 = Math.max(0, Math.min(i1, Math.floor(i1 / 2)));
      const cont = (t.q * t.V[N][j1 + 1] + (1 - t.q) * t.V[N][j1]) / R;
      explain(f.calc, null, [
        ['A kockázatsemleges valószínűség lépésenként (itt d = 1/u):', String.raw`q = \frac{1 + r - d}{u - d} = \frac{${F(R, 3)} - ${F(dd, 4)}}{${F(u.value)} - ${F(dd, 4)}} = ${F(t.q, 4)}`],
        [`A lejáratkori végpontok részvényárai S·uʲ·dⁿ⁻ʲ, az opció kifizetése ${isCall ? 'max(S − K, 0)' : 'max(K − S, 0)'}:`, String.raw`${t.Sn[N].map((s, j) => `${F(s)} \\to ${F(t.V[N][j])}`).reverse().join(',\\quad ')}`],
        [`Egy lépés visszafelé, például a ${i1}. időpont ${j1} felfelé lépést tartalmazó csomópontjában: a két követő érték q-val súlyozott átlaga, diszkontálva.${american ? ' Amerikainál ezt összevetjük az azonnali lehívással.' : ''}`, String.raw`\frac{${F(t.q, 4)}\cdot ${F(t.V[N][j1 + 1])} + ${F(1 - t.q, 4)}\cdot ${F(t.V[N][j1])}}{${F(R, 3)}} = ${F(cont)}${american ? String.raw`,\quad \text{belső érték: } ${F(Math.max(isCall ? t.Sn[i1][j1] - K.value : K.value - t.Sn[i1][j1], 0))}` : ''}`],
        ['Ezt minden csomópontban megismételve jutunk el a mai árhoz:', String.raw`V_0 = ${F(t.V[0][0], 3)}`],
        ...(american && !isCall ? [[t.ex.some((row, i) => i < N && row.some(Boolean)) ? 'A kiemelt nem végső csomópontokban a belső érték nagyobb, mint a továbbtartás: ott érdemes a putot korán lehívni.' : 'Ebben a beállításban egyik csomópontban sem éri meg korán lehívni.', null]] : []),
        ...(american && isCall ? [['Osztalék nélkül a callt sosem éri meg korán lehívni, ezért az amerikai és az európai ár egyezik.', null]] : []),
      ]);
    }
    upd();
  }

  // ---------- 3. Arrow–Debreu árak ----------
  function binom(n, k) { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; }
  function vizAD(root) {
    const f = frame(root, 'Állapotárak és valószínűségek a lejáratkor', 'Ugyanaz a fa, mint fent: S = 140, u = 2, d = 0,5, r = 12%, put K = 210. A lépésszámot és a valódi p-t állíthatod.');
    const n = slider(f.ctr, { label: 'Lépések száma', min: 1, max: 8, step: 1, value: 2, format: v => v }, upd);
    const p = slider(f.ctr, { label: 'Valódi p (fel)', min: 0.05, max: 0.95, step: 0.05, value: 0.65, format: p0 }, upd);
    const tbl = document.createElement('div'); f.plot.appendChild(tbl);
    function upd() {
      const S = 140, u = 2, d = 0.5, R = 1.12, K = 210, N = n.value, q = (R - d) / (u - d);
      const rows = []; for (let j = N; j >= 0; j--) { const s = S * Math.pow(u, j) * Math.pow(d, N - j), pi = binom(N, j) * Math.pow(q, j) * Math.pow(1 - q, N - j) / Math.pow(R, N), pr = binom(N, j) * Math.pow(p.value, j) * Math.pow(1 - p.value, N - j); rows.push({ j, s, pi, pr, pay: Math.max(K - s, 0) }); }
      const V0 = rows.reduce((a, r) => a + r.pi * r.pay, 0), sumPi = rows.reduce((a, r) => a + r.pi, 0), pEx = rows.filter(r => r.pay > 0).reduce((a, r) => a + r.pr, 0);
      const mx = Math.max(...rows.map(r => Math.max(r.pr, r.pi * Math.pow(R, N))));
      tbl.innerHTML = `<table class="t"><tr><th>Fel lépések j</th><th>S lejáratkor</th><th>Put kifizetés</th><th>AD ár π_j</th><th>q-valószínűség</th><th>Valódi valószínűség</th></tr>
        ${rows.map(r => `<tr><td>${r.j}</td><td>${n2(r.s)}</td><td>${n2(r.pay)}</td><td>${n4(r.pi)}</td><td>${p1(r.pi * Math.pow(R, N))}</td><td>${p1(r.pr)}</td></tr>`).join('')}</table>`;
      f.out.innerHTML = `<span>Put ára: <b>${n3(V0)}</b></span><span>Σπ = ${n4(sumPi)} = 1/1,12<sup>${N}</sup></span><span>Lehívás valódi valószínűsége: <b>${p1(pEx)}</b></span>`;
      const pos = rows.filter(r => r.pay > 0);
      explain(f.calc, null, [
        ['Egy végállapot AD ára: hány úton lehet odajutni, szorozva egy út kockázatsemleges valószínűségével, diszkontálva. Például a legalsó állapot:', String.raw`\pi_0 = \binom{${N}}{0}\frac{${F(1 - q, 4)}^{${N}}}{1{,}12^{${N}}} = ${F(rows[rows.length - 1].pi, 4)}`],
        ['Az opció ára az AD árak és a kifizetések szorzatösszege (csak ahol a kifizetés pozitív):', String.raw`V_0 = ${pos.map(r => `${F(r.pi, 4)}\\cdot ${F(r.pay)}`).join(' + ')} = ${F(V0, 3)}`],
        ['Ellenőrzés: az AD árak összege egy biztos 1 forint mai értéke.', String.raw`\sum_j \pi_j = ${F(sumPi, 4)} = \frac{1}{1{,}12^{${N}}}`],
        ['A lehívás valódi valószínűségéhez viszont a valódi p kell: azon végállapotok valószínűségének összege, ahol a put pénzben van.', String.raw`P(\text{lehívás}) = ${pos.map(r => F(r.pr, 4)).join(' + ')} = ${Pc(pEx, 1)}`],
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
    const f = frame(root, 'CRR-ár a lépésszám függvényében', 'Európai call, S = 100, T = 1 év, loghozam r. A szaggatott vonal a Black–Scholes-ár. A függőleges tengely a konvergenciára nagyít, ezért az első néhány lépés ára kilóghat a képből.');
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 70, max: 130, step: 1, value: 100, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r (log)', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const N = slider(f.ctr, { label: 'Lépések n', min: 1, max: 200, step: 1, value: 20, format: v => v }, upd);
    function upd() {
      const B = bs(100, K.value, r.value, 1, s.value, true), pts = [];
      for (let k = 1; k <= 200; k++) pts.push([k, crr(100, K.value, r.value, 1, s.value, k, true)]);
      const v = pts[N.value - 1][1], lo = Math.min(...pts.slice(4).map(q => q[1]), B), hi = Math.max(...pts.slice(4).map(q => q[1]), B);
      draw(f.plot, {
        width: 560, height: 320,
        x: { domain: [0, 200], label: 'Lépések száma n', format: n0 },
        y: { domain: [lo - (hi - lo) * 0.6 - 0.05, hi + (hi - lo) * 0.6 + 0.05], label: 'Call ára', format: n2 },
        legend: [{ label: 'CRR', color: C1 }, { label: 'Black–Scholes', color: C2 }],
        series: [{ type: 'line', data: pts, color: C1, name: 'CRR' }, { type: 'hline', value: B, color: C2, dash: '6 4', width: 2.5 }, { type: 'points', data: [[N.value, v]], color: C1, r: 6, name: 'Kiválasztott n' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>n = ${p[0]}<br>${n4(p[1])}`,
      });
      const dt = 1 / N.value, uu = Math.exp(s.value * Math.sqrt(dt)), q = (Math.exp(r.value * dt) - 1 / uu) / (uu - 1 / uu);
      f.out.innerHTML = `<span>CRR (n = ${N.value}): <b>${n4(v)}</b></span><span>BS: <b>${n4(B)}</b></span><span>Eltérés: <b>${n4(v - B)}</b></span>`;
      explain(f.calc, null, [
        [`Egy lépés hossza és a szorzók a volatilitásból (n = ${N.value}):`, String.raw`\Delta t = \frac{1}{${N.value}} = ${F(dt, 4)}, \quad u = e^{${F(s.value)}\sqrt{${F(dt, 4)}}} = ${F(uu, 4)}, \quad d = \frac{1}{u} = ${F(1 / uu, 4)}`],
        ['A kockázatsemleges valószínűség folytonos kamattal:', String.raw`q = \frac{e^{${F(r.value, 3)}\cdot ${F(dt, 4)}} - ${F(1 / uu, 4)}}{${F(uu, 4)} - ${F(1 / uu, 4)}} = ${F(q, 4)}`],
        ['A fán visszafelé indukcióval kapott ár és a Black–Scholes-ár:', String.raw`V_{\text{CRR}} = ${F(v, 4)}, \qquad c_{\text{BS}} = ${F(B, 4)}`],
        ['Az u = e^(σ√Δt) választás azért jó, mert így egy lépés loghozamának szórása éppen σ√Δt, tehát n lépés után a teljes szórás σ√T, mint a BSM-modellben. A centrális határeloszlás-tétel miatt a sok kis binomiális lépés összege normális eloszláshoz tart, ezért az ár a BS-árhoz konvergál. A cikcakk abból jön, hogy a kötési ár hol esik a végpontok közé.', null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/crr'] = {
    glossary: {
      defs: {
        q: ['Kockázatsemleges valószínűség (q)', 'Az a felfelé lépési valószínűség, amellyel a részvény várható hozama a kockázatmentes kamat: q = (1 + r − d)/(u − d).'],
        u: ['Felfelé szorzó (u)', 'Egy lépésben ennyiszeresére nő az ár felfelé lépéskor.'], d: ['Lefelé szorzó (d)', 'Egy lépésben ennyiszeresére változik az ár lefelé lépéskor (d < 1).'],
        Vu: ['V_u', 'Az opció értéke a felső állapotban.'], Vd: ['V_d', 'Az opció értéke az alsó állapotban.'], V0: ['V_0', 'Az opció mai ára.'],
        Delta: ['Delta (Δ)', 'A replikáló portfólió részvényszáma: (V_u − V_d)/((u − d)S).'], B: ['Kötvényrész (B)', 'A replikáló portfólió kockázatmentes része; negatív = hitel.'],
        pi: ['Arrow–Debreu ár (π_j)', 'Az adott végállapotban 1 Ft-ot fizető elemi termék mai ára.'],
        dt: ['Δt', 'Egy lépés hossza években: T/n.'], sigma: ['Volatilitás (σ)', 'A loghozam éves szórása.'],
        S: ['Részvényár (S)', 'Az alaptermék mai ára.'], K: ['Kötési ár (K)', 'Az opció előre rögzített vételi/eladási ára.'],
      },
      symbols: [
        [String.raw`V_u`, 'Vu'], [String.raw`V_d`, 'Vd'], [String.raw`V_0`, 'V0'], [String.raw`\\pi_\{?[j0-9]\}?`, 'pi'], [String.raw`\\Delta t`, 'dt'], [String.raw`\\Delta(?! t)`, 'Delta'],
        [String.raw`\\sigma`, 'sigma'], [String.raw`(?<![A-Za-z\\{_])q(?![A-Za-z_])`, 'q'], [String.raw`(?<![A-Za-z\\{_])u(?![A-Za-z_])`, 'u'], [String.raw`(?<![A-Za-z\\{_])d(?![A-Za-z_])`, 'd'],
        [String.raw`(?<![A-Za-z\\{_])B(?![A-Za-z_])`, 'B'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_])`, 'S'],
      ],
      terms: [
        ['kockázatsemleges', 'Kockázatsemleges valószínűség', 'Olyan valószínűség, amellyel minden termék várható hozama a kockázatmentes kamat; az árazáshoz ezt használjuk.'],
        ['replikáló portfólió', 'Replikáló portfólió', 'Részvényből és kötvényből álló portfólió, amely minden állapotban az opció kifizetését adja.'],
        ['visszafelé indukció', 'Visszafelé indukció', 'A fán a lejárattól visszafelé, csomópontonként számolt érték.'],
        ['Arrow–Debreu', 'Arrow–Debreu ár', 'Egy állapotban 1 Ft-ot fizető elemi termék ára.'],
        ['állapotár', 'Állapotár', 'Az Arrow–Debreu ár másik neve.'],
        ['korai lehívás', 'Korai lehívás', 'Amerikai opció lehívása a lejárat előtt.'],
        ['binomiális fa', 'Binomiális fa', 'Az árfolyam modellje, ahol minden lépésben két kimenet van.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizOne(c.querySelector('#viz-one')); vizTree(c.querySelector('#viz-tree')); vizAD(c.querySelector('#viz-ad')); vizConv(c.querySelector('#viz-conv'));
      wireJumps(c);
    },
  };
})();
