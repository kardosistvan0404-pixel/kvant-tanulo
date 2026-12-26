/* BNP · Kötvények: árazás, hozam, nettó és bruttó ár, átlagidő, konvexitás, immunizáció, kötvényportfóliók
   Források: BNP gyakorló feladatsor „kötvények”, tárgykiírás (pénzáramlások árazása, kamatlábérzékenység, kötvényportfóliók). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    bond: { w: 720, h: 170, nodes: { I: party(120, 80, 'Befektető', 'kötvényt vesz', 'me'), E: party(600, 80, 'Kibocsátó', 'állam vagy cég', 'bank') },
      edges: [{ from: 'I', to: 'E', label: 'ma: a kötvény ára', color: 'c2', lane: 1 }, { from: 'E', to: 'I', label: 'kuponok, a végén a névérték', color: 'c3', lane: 1 },
        { from: 'E', to: 'I', label: 'értékpapír (a hitel „igazolása”)', color: 'muted', dash: '4 4', lane: 3, gap: 8, side: -1, off: 0.1 }].slice(0, 2),
      notes: [{ x: 360, y: 160, text: 'a befektető hitelez, a kibocsátó hitelt vesz fel' }] },
    'bond-cf': { type: 'cf', n: 5, w: 720, rowH: 150, rows: [
      { name: 'Kuponos kötvény', sub: '8%, névérték 100', flows: [{ t: 0, v: -100, text: '−100' }, 1, 2, 3, 4].map(f => typeof f === 'number' ? { t: f, v: 8, text: '+8' } : f).concat([{ t: 5, v: 108, text: '+108' }]) },
      { name: 'Zérókupon', sub: 'névérték 100, 5%', flows: [{ t: 0, v: -78.35, text: '−78,35' }, { t: 5, v: 100, text: '+100' }] }],
      ticks: ['vétel', '1. év', '2. év', '3. év', '4. év', '5. év'] },
    auction: { w: 860, h: 200, nodes: { A: party(90, 90, 'ÁKK', 'kibocsátó', 'bank', 120), P: party(430, 90, 'Elsődleges forgalmazók', 'nagy bankok', '', 200), B: party(770, 90, 'Befektetők', 'alapok, lakosság', 'me', 150) },
      edges: [{ from: 'P', to: 'A', label: 'ajánlat, majd pénz', color: 'c2', lane: 1 }, { from: 'A', to: 'P', label: 'kötvény (T+2)', color: 'c3', lane: 1 },
        { from: 'B', to: 'P', label: 'pénz', color: 'c2', lane: 1 }, { from: 'P', to: 'B', label: 'kötvény', color: 'c3', lane: 1 }],
      notes: [{ x: 260, y: 185, text: 'elsődleges piac (aukció)' }, { x: 600, y: 185, text: 'másodlagos piac' }] },
    'arb-cf': { type: 'cf', n: 4, w: 720, rowH: 120, left: 150, rows: [
      { name: 'Vesz 1 B-t', flows: [{ t: 0, v: -103, text: '−103' }, 1, 2, 3].map(f => typeof f === 'number' ? { t: f, v: 6, text: '+6' } : f).concat([{ t: 4, v: 106, text: '+106' }]) },
      { name: 'Elad ½ A-t', flows: [{ t: 0, v: 50, text: '+50' }, 1, 2, 3].map(f => typeof f === 'number' ? { t: f, v: -2.5, text: '−2,5' } : f).concat([{ t: 4, v: -52.5, text: '−52,5' }]) },
      { name: 'Elad ½ C-t', flows: [{ t: 0, v: 53.5, text: '+53,5' }, 1, 2, 3].map(f => typeof f === 'number' ? { t: f, v: -3.5, text: '−3,5' } : f).concat([{ t: 4, v: -53.5, text: '−53,5' }]) },
      { name: 'Összesen', sub: 'arbitrázs', flows: [{ t: 0, v: 0.5, text: '+0,5', color: 'c4' }] }],
      ticks: ['ma', '0,5 év', '1 év', '1,5 év', '2 év'], caption: 'Minden jövőbeli időpontban 6 − 2,5 − 3,5 = 0, a lejáratkor 106 − 52,5 − 53,5 = 0. Ma viszont 50 + 53,5 − 103 = +0,5 a bevétel.' },
    dirty: { w: 760, h: 250, nodes: { S: party(110, 70, 'Eladó', 'eddig tartotta', '', 140), V: party(650, 70, 'Vevő', 'mostantól tartja', 'me', 140), E: party(650, 205, 'Kibocsátó', '', 'bank', 140) },
      edges: [{ from: 'S', to: 'V', label: 'kötvény', color: 'muted', lane: 1 }, { from: 'V', to: 'S', label: 'nettó 120 + felhalmozott kamat 10 = 130', color: 'c2', lane: 1 },
        { from: 'E', to: 'V', label: 'kuponnapon: a teljes kupon', color: 'c3', dash: '6 4', side: -1 }],
      caption: 'Az eladó a kupon rá eső részét (a felhalmozott kamatot) a vevőtől kapja meg, a vevő a teljes kupont a kibocsátótól. Így mindketten pontosan annyi kamatot kapnak, ameddig a kötvényt tartották.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Pénzáramlások árazása</p>
  <h1>Kötvények: ár, hozam és kamatlábérzékenység</h1>
  <p class="hero-lead">Egy kötvény ára a kifizetéseinek jelenértéke. Ha a hozamok nőnek, az ár esik, és hogy mennyire, azt az átlagidő és a konvexitás mondja meg.</p>
  <div class="hero-formula">$$\frac{\Delta P}{P} \approx \htmlClass{c-beta}{-D^{*}\,\Delta y} + \htmlClass{c-prem}{\tfrac12\,C\,(\Delta y)^2}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>átlagidő: az elsőrendű hatás</span><span><i class="c-prem-bg"></i>konvexitás: a görbület korrekciója</span></div>
  </div>
  <ol class="story">
    <li><a href="#kv-cf"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><rect x="14" y="44" width="10" height="12" rx="2"/><rect x="34" y="44" width="10" height="12" rx="2"/><rect x="54" y="44" width="10" height="12" rx="2"/><rect x="74" y="44" width="10" height="12" rx="2"/></g><rect x="94" y="8" width="10" height="48" rx="2" fill="var(--hero-accent)"/></svg><b>1. Pénzáramlás</b><span>Kuponok és a tőke</span></a></li>
    <li><a href="#kv-ar"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 112 54" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>2. Ár és hozam</b><span>Fordított, görbült kapcsolat</span></a></li>
    <li><a href="#kv-dur"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 112 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 18 L112 62" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Átlagidő</b><span>Az érintő meredeksége</span></a></li>
    <li><a href="#kv-imm"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 20 C 40 52, 80 52, 112 20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 44 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/></svg><b>4. Immunizáció</b><span>A két kockázat kiolt</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#kv-hatter">Elmélet</a><a href="#kv-cf">Pénzáramlás</a><a href="#kv-ar">Árazás</a><a href="#kv-arb">Arbitrázs</a><a href="#kv-ytm">Hozam</a><a href="#kv-netto">Nettó/bruttó</a>
  <a href="#kv-dur">Átlagidő</a><a href="#kv-konv">Konvexitás</a><a href="#kv-port">Portfólió</a><a href="#kv-imm">Immunizáció</a><a href="#kv-hibak">Hibák</a><a href="#kv-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="kv-hatter">
<h2><span class="num">0</span>Elméleti háttér: a kötvény mint elemi kötvények csomagja</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Kötvény</b><i>bond</i><p>Hitelviszonyt megtestesítő értékpapír: aki megveszi, pénzt kölcsönöz a kibocsátónak (államnak, cégnek), amely cserébe előre rögzített időpontokban kamatot és tőkét fizet. A részvénnyel szemben nem tulajdonrészt ad, hanem követelést.</p></div>
  <div><b>Névérték</b><i>face value, par</i><p>Az az összeg, amelyre a kamatot számolják, és amelyet a futamidő alatt (vagy a végén) visszafizetnek. A példákban 100, így az árat a névérték százalékában olvashatjuk.</p></div>
  <div><b>Kupon és névleges kamatláb</b><i>coupon</i><p>A kupon a kötvény időszakos kamatfizetése. A névleges kamatláb a kupon a névérték százalékában, éves szinten: 6%-os névleges kamatlábú, 100-as névértékű kötvény évente 6-ot fizet (félévente fizetve kétszer 3-at). Ez a szerződésben rögzített szám, nem a piaci hozam.</p></div>
  <div><b>Par, diszkontos, prémiumos</b><i>at par, discount, premium</i><p>Egy kötvény „parin” van, ha az ára a névértéke. Ha olcsóbb, diszkontos, ha drágább, prémiumos. Az ár azért tér el a névértéktől, mert a piaci hozam eltér a kupontól: ha a piac többet vár, mint amennyit a kupon fizet, csak alacsonyabb áron veszik meg.</p></div>
  <div><b>Lejáratig számított hozam (YTM)</b><i>yield to maturity</i><p>Az az egyetlen éves hozam, amellyel a kötvény összes kifizetését diszkontálva éppen a mai árat kapjuk. Az ár és a hozam ugyanannak a ténynek két leírása: ha az egyiket ismerjük, a másik kiszámolható.</p></div>
  <div><b>Bázispont</b><i>basis point, bp</i><p>A hozamok változásának szokásos egysége: egy bázispont 0,01 százalékpont. Ha a hozam 5,00%-ról 5,25%-ra nő, az 25 bázispontos emelkedés.</p></div>
  <div><b>Kamatlábkockázat</b><i>interest rate risk</i><p>Annak a veszélye, hogy a piaci hozamok változnak, és ezért változik a kötvény ára vagy az újrabefektetett kuponok hozama. Két, egymással ellentétes formája az árfolyamkockázat és az újrabefektetési kockázat. Az átlagidő méri, a konvexitás pontosítja, az immunizáció kezeli.</p></div>
  <div><b>Napszámítási konvenció</b><i>day count convention</i><p>Megállapodás arról, hogyan számoljuk a napokból az eltelt időt (például tényleges/365, 30/360). A felhalmozott kamat kiszámításánál ez dönti el, hány nap kamata jár az eladónak. A konvenciók általános szerepéről <a href="#/bnp/hozamok">a Hozamok fejezetben</a> olvashatsz.</p></div>
</div>
<h3>Egy kis történet</h3>
<p>Az államok már a középkorban adósságpapírokkal finanszírozták magukat: Velence a 12–13. században kötelező kölcsönöket (<i>prestiti</i>) bocsátott ki, amelyek kamatot fizettek és adhatók-vehetők voltak. A 18. századi angol <i>consol</i> lejárat nélküli, örökjáradék-kötvény volt. A kamatlábérzékenység mérése sokkal később született meg. <b>Frederick Macaulay</b> 1938-ban, amerikai kötvényhozamokat vizsgálva vezette be az átlagidőt (duration), mert a lejárat félrevezető mérőszámnak bizonyult: két ugyanolyan lejáratú kötvény nagyon különbözően reagálhat. <b>John Hicks</b> 1939-ben tőle függetlenül ugyanerre jutott, az ár hozam szerinti rugalmasságaként. <b>Frank Redington</b> brit aktuárius 1952-ben a biztosítók számára írta le az immunizációt, <b>Lawrence Fisher és Roman Weil</b> 1971-ben pedig megmutatta, mikor működik pontosan.</p>

<h3>Miért a jelenérték az ár?</h3>
<p>Egy kuponos kötvény nem más, mint elemi kötvények csomagja: minden kifizetése egy-egy külön, adott időpontban fizető elemi kötvénynek felel meg. Az <b>egy ár törvénye</b> szerint két, pontosan ugyanazt a pénzáramlást adó portfóliónak ugyanannyiba kell kerülnie. Ha a kötvény drágább lenne a darabjainál, a kötvényt eladva és a darabokat megvéve ma nyerünk, később pedig a kifizetések kioltják egymást. Ezért a kötvény ára a kifizetések diszkontfaktorokkal vett jelenértéke, és ezért alakul ki minden kötvényárban ugyanaz a hozamgörbe.</p>

<h3>Az átlagidő két arca</h3>
<p>A Macaulay-átlagidő első ránézésre egy időpont: átlagosan mikor kapjuk vissza a pénzünket, ha minden kifizetést a jelenértékével súlyozunk. Valójában egy érzékenységi mérőszám is: megmutatja, hány százalékkal változik az ár, ha a hozam egy egységgel elmozdul. A két jelentés azért esik egybe, mert egy távoli kifizetés jelenértéke a hozamra sokkal érzékenyebb, mint egy közelié: a $t$ évre szóló diszkontálásban a hozam a $t$-edik hatványon szerepel. Ezért egy kötvény annál érzékenyebb, minél „később” jön átlagosan a pénze.</p>
<details class="derive"><summary>Levezetés: az átlagidő a deriváltból, a konvexitás a második deriváltból</summary>
<p>Induljunk az árból, és deriváljuk a hozam szerint tagonként:</p>
$$P(y) = \sum_k CF_{t_k}(1+y)^{-t_k} \quad\Rightarrow\quad \frac{dP}{dy} = -\sum_k t_k\,CF_{t_k}(1+y)^{-t_k-1} = -\frac{1}{1+y}\sum_k t_k\,CF_{t_k}(1+y)^{-t_k}$$
<p>Az utolsó összeg éppen $D\cdot P$, hiszen $D$ a $t_k$-k jelenértékkel súlyozott átlaga. Ezért:</p>
$$\frac{1}{P}\,\frac{dP}{dy} = -\frac{D}{1+y} = -D^{*}$$
<p>Ugyanígy még egyszer deriválva $t_k(t_k+1)$ szorzó jelenik meg, ez adja a konvexitást. A Taylor-sor első két tagja pedig a közelítést:</p>
$$\frac{\Delta P}{P} \approx \frac{1}{P}\frac{dP}{dy}\,\Delta y + \frac12\,\frac{1}{P}\frac{d^2P}{dy^2}\,(\Delta y)^2 = -D^{*}\Delta y + \tfrac12\,C\,(\Delta y)^2$$
<p>Mivel minden tag $t_k(t_k+1)\,CF_{t_k}(1+y)^{-t_k}$ pozitív, egy hagyományos kötvény konvexitása mindig pozitív.</p>
</details>
<details class="derive"><summary>Levezetés: miért éppen D = H esetén immunizált a vagyon?</summary>
<p>Ha a hozam közvetlenül a vétel után $y$-ra változik, és onnantól a kuponokat is $y$-on fektetjük újra, akkor a $H$ időpontbeli vagyon a mai érték felkamatozva:</p>
$$W_H(y) = P(y)\,(1+y)^{H} \quad\Rightarrow\quad \frac{d\ln W_H}{dy} = \frac{1}{P}\frac{dP}{dy} + \frac{H}{1+y} = \frac{H - D}{1+y}$$
<p>Az első tag az árfolyamhatás (emelkedő hozamnál negatív), a második az újrabefektetési hatás (emelkedő hozamnál pozitív). Ha $D = H$, a derivált nulla, tehát a vagyon a hozam kis elmozdulására nem változik. Ráadásul a második derivált ekkor pozitív, vagyis a jelenlegi hozamnál a vagyonnak <b>minimuma</b> van: bármilyen irányú elmozdulás inkább kicsit növeli.</p>
</details>

<h3>A fejezet feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kibocsátó biztosan fizet, és a kötvényben nincs beépített opció.</b> A jelenérték-képlet csak akkor adja a helyes árat, ha a kifizetések ismertek. Csődkockázat esetén a hozamban kockázati felár is van, visszahívható vagy átváltható kötvénynél pedig a pénzáramlás a kamatoktól függ, és ott az egyszerű átlagidő-képlet nem érvényes (effektív átlagidőt kell számolni).</p>
<p><b>2. Súrlódásmentes piac.</b> Az arbitrázsérvelésben feltesszük, hogy a kötvények tetszőleges mennyiségben, költség nélkül vehetők és short eladhatók. A valóságban a vételi–eladási árrés és a tranzakciós költség miatt csak akkor éri meg az arbitrázs, ha az eltérés ezeknél nagyobb.</p>
<p><b>3. Vízszintes hozamgörbe, amely csak párhuzamosan tolódik el.</b> Az átlagidő egyetlen $y$ hozam szerinti derivált, tehát azt feltételezi, hogy minden futamidő hozama ugyanannyival mozdul. Ha a görbe meredeksége vagy alakja változik, a kötvény ára ettől eltérően reagál, és egy átlagidő-alapú immunizáció sem véd tökéletesen.</p>
<p><b>4. A kuponokat a lejáratig számított hozamon lehet újrabefektetni.</b> A YTM csak akkor valósul meg, ha minden kupon ugyanezen a hozamon kamatozik tovább. Ha a hozamok közben változnak, a ténylegesen elért hozam ettől eltér; ez az újrabefektetési kockázat, amelyet az immunizáció kezel.</p>
<p><b>5. Kis hozamváltozások.</b> Az átlagidős (és a konvexitással kiegészített) képlet Taylor-közelítés, ezért csak kis $\Delta y$ mellett pontos. Nagy elmozdulásnál a magasabb rendű tagok is számítanak, ilyenkor a kötvényt a pontos képlettel újra kell árazni.</p>
</div>
</section>

<section class="sec" id="kv-cf">
<h2><span class="num">1</span>A kötvény pénzáramlása</h2>
<p>A kötvény hitelviszonyt megtestesítő értékpapír: a kibocsátó előre rögzített időpontokban kamatot (<b>kupon</b>) és tőkét (<b>törlesztés</b>) fizet. Jellemzői:</p>
<div class="cards4">
  <div class="mini"><b>Névérték</b><p>Az az összeg, amelyre a kamatot számolják és amelyet (összesen) visszafizetnek. Pl. 100 vagy 10 000 Ft.</p></div>
  <div class="mini"><b>Névleges kamatláb</b><p>A kupon a névérték százalékában, éves szinten. Félévente fizetve egy-egy kupon ennek fele.</p></div>
  <div class="mini"><b>Futamidő</b><p>A lejáratig hátralévő idő; ennyi ideig jönnek a kifizetések.</p></div>
  <div class="mini"><b>Törlesztés módja</b><p>Lejáratkor egy összegben (bullet), egyenletesen (amortizáló) vagy annuitásként.</p></div>
</div>
<div class="viz" id="viz-cf"></div>
<h3>Ki kinek fizet? A kötvény élete rajzban</h3>
<p>A kötvény megvásárlásakor a befektető ma kifizeti az árat a kibocsátónak, cserébe a futamidő alatt kuponokat, a végén pedig a névértéket kapja. A kibocsátó szemszögéből ugyanez egy hitel: ma pénzt kap, később kamatot és tőkét fizet.</p>
<div class="deal" data-deal="bond"></div>
<p>Idővonalon egy 5 éves, évente 8%-ot fizető, névértéken (100-on) vett kötvény és egy 5 éves zérókupon-kötvény befektetői pénzáramlása. A zérókupon nem fizet kamatot: a hozamát az adja, hogy a névértéknél jóval olcsóbban (itt 5%-os hozam mellett 78,35-ért) lehet megvenni.</p>
<div class="deal" data-deal="bond-cf"></div>
<h3>Hogyan jut a kötvény a befektetőhöz? Az állampapír-aukció</h3>
<p>A magyar állampapírokat az Államadósság Kezelő Központ (ÁKK) bocsátja ki, a nagy tételeket aukción. Az aukción csak az elsődleges forgalmazók (néhány nagy bank és befektetési szolgáltató) vehetnek részt közvetlenül, a többi befektető rajtuk keresztül, illetve a másodlagos piacon vásárol.</p>
<ol class="steps">
  <li><b>Kibocsátási naptár és felhívás</b><p>Az ÁKK előre közzéteszi, mikor milyen lejáratú papírból mennyit kíván eladni (meghirdetett mennyiség), és melyik az adott kötvénysorozat.</p></li>
  <li><b>Ajánlattétel</b><p>Az aukció napján az elsődleges forgalmazók saját és ügyfeleik nevében ajánlatot tesznek: mennyit vennének és milyen árfolyamon (azaz milyen hozamon). Lehet versenyző (árat megadó) és nem versenyző (bármely átlagáron elfogadó) ajánlat.</p></li>
  <li><b>Elfogadás</b><p>Az ÁKK a legmagasabb árú (legalacsonyabb hozamú) ajánlatoktól indulva fogadja el az ajánlatokat, amíg a kívánt mennyiség el nem fogy. Ha a piac túl magas hozamot kér, kevesebbet fogad el, vagy az aukciót is eredménytelennek nyilváníthatja.</p></li>
  <li><b>Elszámolás (T+2)</b><p>Két munkanap múlva a KELER (a központi értéktár) teljesíti az ügyletet: a forgalmazók pénze az ÁKK-hoz, az értékpapír a forgalmazók számlájára kerül, „szállítás fizetés ellenében” (egyszerre, hogy egyik fél se kockáztasson).</p></li>
  <li><b>Másodlagos piac</b><p>Ezután a kötvény szabadon forog: bankközi piacon, tőzsdén, vagy a bankfiókban a lakossági ügyfelek felé. Az árát ettől kezdve a piaci hozamok határozzák meg, a kibocsátó már nem kap belőle pénzt.</p></li>
</ol>
<div class="deal" data-deal="auction"></div>
</section>

<section class="sec" id="kv-ar">
<h2><span class="num">2</span>Árazás a spot hozamgörbével</h2>
<p>A kötvény egy csomag elemi kötvény: minden kifizetését a saját futamidejéhez tartozó diszkontfaktorral kell diszkontálni.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Árazás diszkontfaktorokkal</span>$$P = \sum_{k} CF_{t_k}\,P(t_k)$$</div>
  <div class="fcard"><span class="flabel">Effektív spot hozamokkal</span>$$P = \sum_{k} \frac{CF_{t_k}}{(1 + r_{t_k})^{t_k}}$$</div>
</div>
<p>Ez a <b>helyes, arbitrázsmentes ár</b>. Ha egy kötvény piaci ára eltér tőle, akkor elemi kötvényekből (vagy más kötvényekből) ugyanazt a pénzáramlást olcsóbban vagy drágábban össze lehet rakni.</p>
</section>

<section class="sec" id="kv-arb">
<h2><span class="num">3</span>Arbitrázs kötvények között</h2>
<div class="split">
  <div>
    <p>Ha egy kötvény pénzáramlása kirakható más kötvények kombinációjából, az árának is a kombináció árának kell lennie. Ha nem az, akkor az olcsót megvesszük, a drágát eladjuk: <b>ma pénzt kapunk, később semmit sem fizetünk</b>.</p>
    <p><b>Példa (gyakorló feladat):</b> A, B és C 2 éves, félévente kamatozó, lejáratkor törlesztő kötvények, névleges kamatlábuk 10%, 12%, 14%, áruk 100, 103, 107. Félévente A 5-öt, B 6-ot, C 7-et fizet, így $B = \tfrac12 A + \tfrac12 C$ pénzáramlás szerint. A kombináció ára $\tfrac12(100 + 107) = 103{,}5 &gt; 103$.</p>
    <p><b>Arbitrázs:</b> veszünk 1 B-t (−103), eladunk fél A-t és fél C-t (+103,5). Ma +0,5 a nyereség, a jövőbeli pénzáramlások kioltják egymást.</p>
  </div>
  <div class="viz" id="viz-arb"></div>
</div>
<p>Az arbitrázs pénzáramlásai idővonalon: a három pozíció jövőbeli kifizetései minden félévben pontosan kioltják egymást, csak a mai nyereség marad.</p>
<div class="deal" data-deal="arb-cf"></div>
</section>

<section class="sec" id="kv-ytm">
<h2><span class="num">4</span>Lejáratig számított hozam (YTM)</h2>
<p>A kötvényt egyetlen számmal is jellemezhetjük: azzal a konstans hozammal, amellyel minden kifizetést diszkontálva éppen a piaci árat kapjuk. Ez a kötvény belső megtérülési rátája:</p>
<div class="fcard wide"><span class="flabel">Lejáratig számított hozam</span>$$P = \sum_{k} \frac{CF_{t_k}}{(1 + y)^{t_k}}$$</div>
<div class="tiles">
  <div class="tile t1"><b>Ár &lt; névérték (diszkontos)</b><p>A hozam <strong>nagyobb</strong> a névleges kamatlábnál.</p></div>
  <div class="tile"><b>Ár = névérték (par)</b><p>A hozam <strong>egyenlő</strong> a névleges kamatlábbal (évi kuponnál, kuponfizetés napján).</p></div>
  <div class="tile t2"><b>Ár &gt; névérték (prémiumos)</b><p>A hozam <strong>kisebb</strong> a névleges kamatlábnál.</p></div>
</div>
<p>A YTM a spot hozamok egyfajta súlyozott átlaga, ahol a súlyok a kifizetések jelenértékei. Egy bullet kötvénynél a legnagyobb kifizetés a végén van, ezért a YTM a lejárati spot hozamhoz van közel. A YTM akkor realizálódik, ha a kuponokat <b>ugyanezen a hozamon</b> tudjuk újrabefektetni, és lejáratig tartjuk a kötvényt.</p>
</section>

<section class="sec" id="kv-netto">
<h2><span class="num">5</span>Nettó és bruttó árfolyam, felhalmozott kamat</h2>
<div class="split">
  <div>
    <p>Két kuponfizetés között a kötvény ára „felhalmozza” a következő kupon egy részét. A piacon ezért két árat használnak:</p>
    <div class="fcard"><span class="flabel">Bruttó = nettó + felhalmozott kamat</span>$$P_{\text{bruttó}} = P_{\text{nettó}} + c\cdot N\cdot\frac{\text{eltelt napok}}{\text{kuponperiódus napjai}}$$</div>
    <p>A <b>bruttó</b> (piszkos) ár a ténylegesen fizetendő összeg, ez a jelenérték. A <b>nettó</b> (tiszta) árat jegyzik, mert nem ugrál a kuponfizetéskor. Ha a nettó ár 120 és a felhalmozott kamat 10, a bruttó ár 130, és 130-at kell fizetni.</p>
  </div>
  <div class="viz" id="viz-dirty"></div>
</div>
<p>Miért kell a vevőnek a felhalmozott kamatot is kifizetnie? Mert a következő kuponnapon a kibocsátó a <em>teljes</em> kupont annak fizeti, aki akkor a kötvényt tartja, vagyis a vevőnek. Az eladó a kupon rá eső részét a vételárban kapja meg:</p>
<div class="deal" data-deal="dirty"></div>
</section>

<section class="sec" id="kv-dur">
<h2><span class="num">6</span>Kamatlábérzékenység: az átlagidő (duration)</h2>
<p>A <b>Macaulay-féle átlagidő</b> a kifizetések időpontjainak súlyozott átlaga, ahol a súlyok a jelenértékek arányai:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Macaulay-átlagidő</span>$$D = \sum_k t_k\,\frac{CF_{t_k}(1+y)^{-t_k}}{P}$$</div>
  <div class="fcard"><span class="flabel">Módosított átlagidő</span>$$D^{*} = \frac{D}{1+y}, \qquad \frac{\Delta P}{P} \approx -D^{*}\,\Delta y$$</div>
</div>
<p>Loghozammal (folytonos kamatozással) a két átlagidő egybeesik: $\frac{dP}{P} = -D\,dy$. Az átlagidő tehát két dolog egyszerre: <b>„átlagosan mikor kapjuk vissza a pénzt”</b> és <b>„hány százalékot változik az ár 1 százalékpontnyi hozamváltozásra”</b>.</p>
<div class="cards4">
  <div class="mini"><b>Elemi kötvény</b><p>$D = T$: az átlagidő a lejárat.</p></div>
  <div class="mini"><b>Kuponos kötvény</b><p>$D &lt; T$, mert a kuponok korábban jönnek.</p></div>
  <div class="mini"><b>Magasabb kupon</b><p>Kisebb átlagidő (több pénz jön korán).</p></div>
  <div class="mini"><b>Magasabb hozam</b><p>Kisebb átlagidő (a távoli kifizetések súlya csökken).</p></div>
</div>
<div class="viz" id="viz-dur"></div>
</section>

<section class="sec" id="kv-konv">
<h2><span class="num">7</span>Konvexitás: a görbület</h2>
<p>Az ár–hozam görbe nem egyenes, hanem <b>konvex</b>. Az átlagidő csak az érintőt adja, ami nagy hozamváltozásnál hibázik: az érintő a görbe alatt fut, ezért emelkedésnél és csökkenésnél is alulbecsli az árat (az esést túlbecsli, a növekedést alulbecsli). A másodrendű tag ezt javítja:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Konvexitás</span>$$C = \frac{1}{P}\,\frac{d^2P}{dy^2} = \frac{1}{P(1+y)^2}\sum_k t_k(t_k+1)\,\frac{CF_{t_k}}{(1+y)^{t_k}}$$</div>
  <div class="fcard"><span class="flabel">Másodrendű közelítés</span>$$\frac{\Delta P}{P} \approx -D^{*}\Delta y + \tfrac12\,C\,(\Delta y)^2$$</div>
</div>
<p>A konvexitás a befektetőnek kedvező: ugyanakkora átlagidő mellett a nagyobb konvexitású kötvény többet nyer hozamcsökkenéskor és kevesebbet veszít emelkedéskor. A fenti ábrán a $\Delta y$ csúszkával nézd meg, mekkora a hiba!</p>
</section>

<section class="sec" id="kv-port">
<h2><span class="num">8</span>Kötvényportfóliók</h2>
<div class="fcard wide"><span class="flabel">A portfólió átlagideje: értékkel súlyozott átlag</span>$$D_P = \sum_i \frac{P_i\,n_i}{\sum_j P_j n_j}\,D_i$$</div>
<p>Ez lehetővé teszi, hogy két kötvényből bármilyen köztes átlagidőt összerakjunk. Ha a portfólió átlagideje 4 év, akkor 1 százalékpontos hozamemelkedésre kb. 4%-ot veszít az értékéből (módosított átlagidővel számolva).</p>
<details class="derive"><summary>Példa: 4 éves átlagidő két kötvényből</summary>
<p>Kötvény A: $D_A = 2$, kötvény B: $D_B = 7$. Keresett $w$ súllyal: $w\cdot2 + (1-w)\cdot7 = 4$, tehát $w = 0{,}6$: a portfólió értékének 60%-a A, 40%-a B.</p>
</details>
</section>

<section class="sec" id="kv-imm">
<h2><span class="num">9</span>Immunizáció</h2>
<div class="split">
  <div>
    <p>Aki $H$ év múlva meghatározott összeget szeretne (pl. egy kötelezettséget kell fedeznie), két, egymással ellentétes kamatkockázattal néz szembe:</p>
    <ul>
      <li><b>Árfolyamkockázat:</b> ha a hozam nő, a $H$ előtt el nem járó kötvények ára esik.</li>
      <li><b>Újrabefektetési kockázat:</b> ha a hozam nő, a kuponokat magasabb hozamon fektetjük újra.</li>
    </ul>
    <p>Ha a portfólió <b>átlagideje egyenlő a befektetési horizonttal</b> ($D = H$), a két hatás kis hozamváltozásnál kioltja egymást: a $H$-beli vagyon a hozamváltozástól (elsőrendben) független. A konvexitás miatt ráadásul bármely irányú elmozdulás inkább kicsit javít.</p>
    <p>Az immunizáció <b>passzív</b> stratégia (nem a kamatok előrejelzésére épül), de <b>dinamikus</b>: az idő múlásával és a hozamok változásával az átlagidő és a horizont eltér, ezért időnként újra kell súlyozni.</p>
  </div>
  <div class="viz" id="viz-imm"></div>
</div>
</section>

<section class="sec" id="kv-hibak">
<h2><span class="num">10</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A nettó árat fizetjük.”</b><p class="ok">✓ A bruttó árat fizetjük (nettó + felhalmozott kamat).</p></div>
  <div class="bad"><b>✗ „A kuponos kötvény átlagideje a lejárat.”</b><p class="ok">✓ Csak elemi kötvénynél. Kuponosnál mindig kisebb.</p></div>
  <div class="bad"><b>✗ „A YTM-et biztosan elérem.”</b><p class="ok">✓ Csak ha lejáratig tartom és a kuponokat ugyanezen a hozamon fektetem újra.</p></div>
  <div class="bad"><b>✗ „Az átlagidős közelítés nagy hozamváltozásra is pontos.”</b><p class="ok">✓ Nagy $\Delta y$-nál a konvexitást is figyelembe kell venni.</p></div>
</div>
</section>

<section class="sec" id="kv-quiz">
<h2><span class="num">11</span>Gyakorló kérdések (a BNP gyakorló feladatsor alapján)</h2>
<div class="quiz">
<details><summary>Elemi kötvényt veszünk és lejáratig tartjuk. Mekkora hozamot realizálunk?</summary><div class="ans">Pontosan a vételkori lejáratig számított hozamot.</div></details>
<details><summary>A nettó árfolyam 120, a felhalmozott kamat 10. Bruttó ár és fizetendő összeg?</summary><div class="ans">Bruttó ár 130, és 130-at kell fizetni.</div></details>
<details><summary>5 éves, évente kamatozó, lejáratkor törlesztő kötvény éppen a névértéket éri, az effektív hozamgörbe csökkenő. Mekkora az átlagideje?</summary><div class="ans">Kevesebb, mint 5 év: kuponos kötvény átlagideje mindig kisebb a lejáratnál, a görbe alakjától függetlenül.</div></details>
<details><summary>Az immunizáció milyen stratégia?</summary><div class="ans">Passzív (nem kamatprognózisra épül) és dinamikus (rendszeres újrasúlyozást igényel).</div></details>
<details><summary>5 éves, évente kamatozó kötvény a névértéket éri, az effektív görbe 6%-on vízszintes. Melyik igaz?</summary><div class="ans">A kupon ráta és a lejáratig számított hozam is 6%.</div></details>
<details><summary>A, B, C: 2 év, félévente kamatozó, 10%, 12%, 14%, árak 100, 103, 107. Van arbitrázs?</summary><div class="ans">Igen. $B = \tfrac12A + \tfrac12C$, de $103 &lt; 103{,}5$. Veszünk 1 B-t, eladunk 0,5 A-t és 0,5 C-t: ma +0,5, később nincs nettó kifizetés.</div></details>
<details><summary>„A” 1 éves elemi kötvény, ára 98,7%. „B” 2 éves, évi 2% kupon, ára 98,2%. (a) 1 és 2 éves effektív spot hozam? (b) B YTM-je kb.?</summary><div class="ans">(a) $r_1 = 1/0{,}987 - 1 = 1{,}317\%$. $98{,}2 = 2\cdot0{,}987 + 102\,P(2)$, így $P(2) = 0{,}9434$ és $r_2 = 0{,}9434^{-1/2} - 1 = 2{,}957\%$. (b) A két spot hozam között, a 2 éveshez nagyon közel (kb. 2,94%), mert a pénzáramlás nagy része a 2. évben jön.</div></details>
<details><summary>Egy kötvény módosított átlagideje 6, konvexitása 50. Mennyit változik az ára, ha a hozam 1 százalékponttal nő?</summary><div class="ans">$-6\cdot0{,}01 + \tfrac12\cdot50\cdot0{,}0001 = -6\% + 0{,}25\% = -5{,}75\%$.</div></details>
<details><summary>3 éves, évi 10% kupon, 10%-os hozam. Mekkora a Macaulay-átlagidő?</summary><div class="ans">Ár 100. Jelenértékek: $9{,}09$; $8{,}26$; $82{,}64$. $D = (1\cdot9{,}09 + 2\cdot8{,}26 + 3\cdot82{,}64)/100 = 2{,}74$ év. $D^* = 2{,}74/1{,}1 = 2{,}49$.</div></details>
<details><summary>Kötelezettségünk 5 év múlva esedékes. 3 és 8 éves átlagidejű kötvényünk van. Milyen arányban immunizálunk?</summary><div class="ans">$3w + 8(1-w) = 5 \Rightarrow w = 0{,}6$: értékben 60% a 3 éves, 40% a 8 éves átlagidejűbe.</div></details>
</div>
</section>
`;

  // kötvény pénzáramlása: évi kupon c, futamidő T, típus
  function flows(c, T, kind, N = 100) {
    const out = []; let rem = N;
    if (kind === 'bullet') for (let t = 1; t <= T; t++) out.push([t, c * N, t === T ? N : 0]);
    else if (kind === 'amort') for (let t = 1; t <= T; t++) { const pr = N / T; out.push([t, c * rem, pr]); rem -= pr; }
    else { const A = c > 0 ? N * c / (1 - Math.pow(1 + c, -T)) : N / T; for (let t = 1; t <= T; t++) { const it = c * rem, pr = A - it; out.push([t, it, pr]); rem -= pr; } }
    return out;
  }
  const price = (cf, y) => cf.reduce((s, [t, i, p]) => s + (i + p) / Math.pow(1 + y, t), 0);
  const dur = (cf, y) => cf.reduce((s, [t, i, p]) => s + t * (i + p) / Math.pow(1 + y, t), 0) / price(cf, y);
  const conv = (cf, y) => cf.reduce((s, [t, i, p]) => s + t * (t + 1) * (i + p) / Math.pow(1 + y, t), 0) / (price(cf, y) * (1 + y) * (1 + y));

  function vizCF(root) {
    const f = frame(root, 'Egy 100-as névértékű kötvény pénzáramlása', 'A sötétebb rész a kamat, a világosabb a tőketörlesztés.');
    const c = slider(f.ctr, { label: 'Névleges kamatláb', min: 0, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Futamidő', min: 1, max: 15, step: 1, value: 8, format: v => v + ' év' }, upd);
    let kind = 'bullet';
    [['bullet', 'Lejáratkor egy összegben'], ['amort', 'Egyenletes törlesztés'], ['annuity', 'Annuitás']].forEach(([k, l]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { kind = k; upd(); }); f.ctr.appendChild(b);
    });
    function upd() {
      const cf = flows(c.value, T.value, kind), mx = Math.max(...cf.map(q => q[1] + q[2]));
      f.plot.innerHTML = `<div class="cfbars">${cf.map(([t, i, p]) => `<div class="cfb" title="${t}. év: kamat ${n2(i)}, tőke ${n2(p)}">
        <div class="cfs" style="height:${(i / mx * 100).toFixed(1)}%;background:var(--series-1)"></div>
        <div class="cfs" style="height:${(p / mx * 100).toFixed(1)}%;background:color-mix(in srgb, var(--series-1) 40%, transparent)"></div><span>${t}</span></div>`).join('')}</div>`;
      const tot = cf.reduce((s, q) => s + q[1], 0);
      f.out.innerHTML = `<span>Összes kamat: <b>${n2(tot)}</b></span><span>Legnagyobb kifizetés: <b>${n2(mx)}</b></span>`;
      const cv = c.value, TT = T.value, first = cf[0], last = cf[cf.length - 1];
      const steps = kind === 'bullet' ? [
        ['Lejáratkor egy összegben törlesztő (bullet) kötvénynél a tőke végig 100, ezért minden évben ugyanannyi a kupon:', String.raw`\text{kupon} = c\cdot N = ${Pc(cv, 1)}\cdot 100 = ${F(cv * 100)}`],
        [`Az utolsó, ${TT}. évben a kupon mellett a teljes névértéket is visszafizetik:`, String.raw`CF_{${TT}} = ${F(cv * 100)} + 100 = ${F(cv * 100 + 100)}`],
        ['Az összes kamat egyszerűen az évek száma szorozva a kuponnal:', String.raw`${TT}\cdot ${F(cv * 100)} = ${F(tot)}`],
      ] : kind === 'amort' ? [
        [`Egyenletes törlesztésnél minden évben a névérték ${TT}-ed részét fizetik vissza:`, String.raw`\text{tőke} = \frac{N}{T} = \frac{100}{${TT}} = ${F(100 / TT)}`],
        ['A kamat mindig a még fennálló tőkére jár, ezért az első évben a teljes 100-ra:', String.raw`\text{kamat}_1 = ${Pc(cv, 1)}\cdot 100 = ${F(first[1])}, \qquad CF_1 = ${F(first[1])} + ${F(first[2])} = ${F(first[1] + first[2])}`],
        ['Az utolsó évben már csak egy részlet van hátra, ezért a kamat kicsi, és a kifizetések évről évre csökkennek:', String.raw`\text{kamat}_{${TT}} = ${Pc(cv, 1)}\cdot ${F(100 / TT)} = ${F(last[1])}, \qquad CF_{${TT}} = ${F(last[1] + last[2])}`],
      ] : [
        ['Annuitásnál minden évben ugyanakkora a teljes kifizetés. Az annuitás képlete abból jön, hogy a T darab egyforma kifizetés jelenértéke a kupon rátáján diszkontálva éppen a névérték:', cv > 0 ? String.raw`A = N\,\frac{c}{1 - (1+c)^{-T}} = 100\cdot\frac{${F(cv, 3)}}{1 - ${F(1 + cv, 3)}^{-${TT}}} = ${F(first[1] + first[2])}` : String.raw`A = \frac{N}{T} = ${F(100 / TT)}\quad(c = 0)`],
        ['Ezen belül a kamat a fennálló tőkére jár, a többi törleszt. Az első évben:', String.raw`\text{kamat}_1 = ${Pc(cv, 1)}\cdot 100 = ${F(first[1])}, \qquad \text{tőke}_1 = ${F(first[1] + first[2])} - ${F(first[1])} = ${F(first[2])}`],
        ['Ahogy a tőke csökken, a kamatrész is csökken, a törlesztőrész pedig nő (lásd az oszlopokat). Az utolsó évben:', String.raw`\text{kamat}_{${TT}} = ${F(last[1])}, \qquad \text{tőke}_{${TT}} = ${F(last[2])}`],
      ];
      explain(f.calc, null, steps);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Arbitrázs-ellenőrzés: B és ½A + ½C', 'Félévi kifizetések 100-as névértékre.');
    const pb = slider(f.ctr, { label: 'B ára', min: 100, max: 106, step: 0.1, value: 103, format: num(1) }, upd);
    function upd() {
      const rows = [1, 2, 3, 4].map(k => [k / 2, 5 + (k === 4 ? 100 : 0), 6 + (k === 4 ? 100 : 0), 7 + (k === 4 ? 100 : 0)]);
      const mix = 0.5 * 100 + 0.5 * 107, diff = mix - pb.value;
      f.plot.innerHTML = `<table class="t"><tr><th>Idő</th><th>A</th><th>C</th><th>½A + ½C</th><th>B</th></tr>
        ${rows.map(r => `<tr><td>${num(1)(r[0])} év</td><td>${r[1]}</td><td>${r[3]}</td><td>${(r[1] + r[3]) / 2}</td><td>${r[2]}</td></tr>`).join('')}
        <tr><th>Ár</th><th>100</th><th>107</th><th>${num(1)(mix)}</th><th>${num(1)(pb.value)}</th></tr></table>`;
      f.out.innerHTML = Math.abs(diff) < 0.05 ? '<span>Nincs arbitrázs: az árak összhangban vannak.</span>'
        : diff > 0 ? `<span><b>B olcsó.</b> Vegyél 1 B-t, adj el ½ A-t és ½ C-t: ma <b>+${num(2)(diff)}</b>.</span>`
          : `<span><b>B drága.</b> Adj el 1 B-t, vegyél ½ A-t és ½ C-t: ma <b>+${num(2)(-diff)}</b>.</span>`;
      explain(f.calc, null, [
        ['Félévente a kupon a névleges kamatláb fele: A 10%/2 = 5, B 12%/2 = 6, C 14%/2 = 7. Fél A és fél C kombinációja minden félévben pontosan B kuponját adja:', String.raw`\tfrac12\cdot 5 + \tfrac12\cdot 7 = 6`],
        ['A lejáratkor ugyanez a tőkével együtt is igaz:', String.raw`\tfrac12\cdot 105 + \tfrac12\cdot 107 = 106`],
        ['Mivel a pénzáramlás azonos, az egy ár törvénye szerint az árnak is azonosnak kell lennie. A kombináció ára:', String.raw`\tfrac12\cdot 100 + \tfrac12\cdot 107 = 103{,}5`],
        [Math.abs(diff) < 0.05 ? 'B ára megegyezik a kombinációéval, ezért nincs arbitrázs.'
          : `Az eltérés ${num(2)(Math.abs(diff))}. ${diff > 0 ? 'B olcsóbb, ezért B-t vesszük és a kombinációt adjuk el (short).' : 'B drágább, ezért B-t adjuk el és a kombinációt vesszük meg.'} Ma ennyi a nettó bevétel, a jövőbeli kifizetések pedig minden időpontban kioltják egymást:`,
          Math.abs(diff) < 0.05 ? null : String.raw`${diff > 0 ? String.raw`-${F(pb.value, 1)} + 103{,}5` : String.raw`${F(pb.value, 1)} - 103{,}5`} = +${F(Math.abs(diff))}`],
      ]);
    }
    upd();
  }

  function vizDirty(root) {
    const f = frame(root, 'Nettó és bruttó ár egy éven át', 'Évi 8%-os kupon, a hozam 8% (par kötvény).');
    function upd() {
      // a kuponfizetés napján a bruttó ár leesik 108-ról 100-ra
      const gp = [], cp = [];
      for (let k = 0; k <= 200; k++) { const t = k / 100, frac = t - Math.floor(t); gp.push([t, 100 * Math.pow(1.08, frac)]); cp.push([t, 100 * Math.pow(1.08, frac) - 8 * frac]);
        if (k === 99 || k === 199) { gp.push([(k + 1) / 100 - 1e-6, 108]); cp.push([(k + 1) / 100 - 1e-6, 100]); } }
      draw(f.plot, {
        width: 520, height: 340,
        x: { domain: [0, 2], label: 'Idő (év)', format: num(1), ticks: 4 },
        y: { domain: [96, 110], label: 'Ár', format: num(0) },
        legend: [{ label: 'Bruttó (fizetendő)', color: C2 }, { label: 'Nettó (jegyzett)', color: C1 }],
        series: [{ type: 'line', data: gp, color: C2, name: 'Bruttó' }, { type: 'line', data: cp, color: C1, name: 'Nettó' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(2)(p[0])}<br>${num(2)(p[1])}`,
      });
      f.out.innerHTML = '<span>A bruttó ár fűrészfogat rajzol: a kupon napján leesik. A nettó ár közel állandó.</span>';
      explain(f.calc, null, [
        ['Félévvel a kuponfizetés után a bruttó ár a kifizetések jelenértéke. Mivel a kötvény par (kupon = hozam), a kuponfizetés napján az ára pontosan 100, és onnan fél évig a hozammal kamatozik:', String.raw`P_{\text{bruttó}}(0{,}5) = 100\cdot 1{,}08^{0{,}5} = 103{,}92`],
        ['A felhalmozott kamat a következő kupon időarányos része. Fél év eltelt az egyéves kuponperiódusból:', String.raw`\text{felhalmozott kamat} = 8\cdot\frac{0{,}5}{1} = 4{,}00`],
        ['A nettó árat úgy kapjuk, hogy a bruttóból levonjuk a felhalmozott kamatot:', String.raw`P_{\text{nettó}} = 103{,}92 - 4{,}00 = 99{,}92`],
        ['A kupon napján a bruttó ár 108-ról 100-ra esik, mert a 8-as kupont kifizették, és a vevő már nem kapja meg. A nettó ár ekkor nem ugrik, ezért ezt jegyzik a piacon. A kis bemélyedés a nettó árban abból jön, hogy a bruttó ár kamatos kamattal nő, a felhalmozott kamat viszont lineárisan.', null],
      ]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Ár–hozam görbe, átlagidős érintő és konvexitásos közelítés', 'Évi kuponos, lejáratkor törlesztő kötvény, névérték 100.');
    const c = slider(f.ctr, { label: 'Kupon', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat', min: 1, max: 30, step: 1, value: 10, format: v => v + ' év' }, upd);
    const y0 = slider(f.ctr, { label: 'Jelenlegi hozam', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const dy = slider(f.ctr, { label: 'Hozamváltozás Δy', min: -0.04, max: 0.04, step: 0.0025, value: 0.02, format: v => (v >= 0 ? '+' : '') + p2(v) }, upd);
    function upd() {
      const cf = flows(c.value, T.value, 'bullet'), P0 = price(cf, y0.value), D = dur(cf, y0.value), Dm = D / (1 + y0.value), Cv = conv(cf, y0.value);
      const ex = [], lin = [], quad = [];
      for (let k = 0; k <= 120; k++) { const y = 0.001 + k * 0.2 / 120, d = y - y0.value;
        ex.push([y, price(cf, y)]); lin.push([y, P0 * (1 - Dm * d)]); quad.push([y, P0 * (1 - Dm * d + 0.5 * Cv * d * d)]); }
      const y1 = y0.value + dy.value, Pe = price(cf, y1), Pl = P0 * (1 - Dm * dy.value), Pq = P0 * (1 - Dm * dy.value + 0.5 * Cv * dy.value ** 2);
      const ymax = Math.max(...ex.map(q => q[1]));
      draw(f.plot, {
        x: { domain: [0, 0.2], label: 'Hozam (y)', format: p0, ticks: 5 },
        y: { domain: [0, ymax * 1.05], label: 'Ár', format: num(0) },
        legend: [{ label: 'Pontos ár', color: C1 }, { label: 'Átlagidős (érintő)', color: C2 }, { label: '+ konvexitás', color: C3 }],
        series: [{ type: 'line', data: ex, color: C1, name: 'Pontos ár' }, { type: 'line', data: lin, color: C2, dash: '6 4', name: 'Átlagidős közelítés' },
          { type: 'line', data: quad, color: C3, dash: '2 3', name: 'Konvexitással' }, { type: 'vline', value: y1 },
          { type: 'points', data: [[y0.value, P0]], color: MUTED, r: 6, name: 'Jelenlegi' }, { type: 'points', data: [[y1, Pe]], color: C1, r: 6, name: 'Új ár' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>y = ${p2(p[0])}<br>P = ${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Ár: <b>${n2(P0)}</b></span><span>D = <b>${n2(D)}</b> év, D* = <b>${n2(Dm)}</b></span><span>C = <b>${num(1)(Cv)}</b></span>
        <span>Új ár: pontos <b>${n2(Pe)}</b> (${p2(Pe / P0 - 1)}), átlagidővel <b>${n2(Pl)}</b>, konvexitással <b>${n2(Pq)}</b></span>`;
      const yv = y0.value, dv = dy.value, TT = T.value, cpn = c.value * 100;
      const pv = cf.map(([t, i, p]) => (i + p) / Math.pow(1 + yv, t));
      const show = TT <= 4 ? cf.map((q, k) => k) : [0, 1, TT - 1];
      const sumTxt = (fn) => show.map((k, j) => (j === 2 && TT > 4 ? '\\dots + ' : '') + fn(k)).join(' + ').replace(/\+ \\dots \+/, '+ \\dots +');
      explain(f.calc, null, [
        [`Az ár a kifizetések jelenértékeinek összege (évente ${num(1)(cpn)} kupon, a ${TT}. évben + 100):`, String.raw`P = ${sumTxt(k => String.raw`\frac{${F(cf[k][1] + cf[k][2], 1)}}{${F(1 + yv, 3)}^{${k + 1}}}`)} = ${F(P0)}`],
        ['Az átlagidő a kifizetési időpontok átlaga, a jelenértékek arányával súlyozva. Minden időpontot megszorzunk a kifizetés jelenértékével, összeadjuk, és osztunk az árral:', String.raw`D = \frac{${sumTxt(k => `${k + 1}\\cdot ${F(pv[k])}`)}}{${F(P0)}} = ${F(D)}\ \text{év}`],
        ['A módosított átlagidő a hozamérzékenység: ennyi százalékkal változik az ár 1 százalékpontnyi hozamváltozásra.', String.raw`D^{*} = \frac{D}{1+y} = \frac{${F(D)}}{${F(1 + yv, 3)}} = ${F(Dm)}`],
        [`Elsőrendű (átlagidős) becslés a ${(dv >= 0 ? '+' : '') + p2(dv)} hozamváltozásra:`, String.raw`\frac{\Delta P}{P} \approx -D^{*}\Delta y = -${F(Dm)}\cdot ${FP(dv, 4)} = ${Pc(-Dm * dv)}`],
        ['A konvexitásos korrekció mindig pozitív, mert a (Δy)² nem lehet negatív:', String.raw`\tfrac12\,C\,(\Delta y)^2 = \tfrac12\cdot ${F(Cv, 1)}\cdot ${FP(dv, 4)}^2 = ${Pc(0.5 * Cv * dv * dv, 3)}`],
        [`Összevetés a pontos újraárazással: a pontos változás ${p2(Pe / P0 - 1)}, az átlagidős becslés ${p2(Pl / P0 - 1)}, a konvexitással kiegészített ${p2(Pq / P0 - 1)}. ${Math.abs(dv) < 1e-9 ? 'Hozamváltozás nélkül mindhárom 0.' : 'A konvexitás a hiba nagy részét eltünteti.'}`, null],
      ]);
    }
    upd();
  }

  function vizImm(root) {
    const f = frame(root, 'Immunizáció két kötvénnyel: vagyon a horizonton, ha a hozam a vétel után elmozdul', 'Horizont 5 év, kiinduló hozam 6%. Két 6%-os kuponú kötvény: 2 és 10 éves. A kuponokat az új hozamon fektetjük újra.');
    const H = 5, y0 = 0.06, cfA = flows(0.06, 2, 'bullet'), cfB = flows(0.06, 10, 'bullet');
    const DA = dur(cfA, y0), DB = dur(cfB, y0), wImm = (H - DA) / (DB - DA);
    const w = slider(f.ctr, { label: '10 éves kötvény aránya', min: 0, max: 1, step: 0.01, value: Math.round(wImm * 100) / 100, format: p0 }, upd);
    const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = 'Immunizáló súly';
    bt.addEventListener('click', () => { w.value = Math.round(wImm * 100) / 100; upd(); }); f.ctr.appendChild(bt);
    const PA0 = price(cfA, y0), PB0 = price(cfB, y0);
    const W = (y, wv) => 100 * ((1 - wv) * price(cfA, y) / PA0 + wv * price(cfB, y) / PB0) * Math.pow(1 + y, H);
    function upd() {
      const wv = w.value, D = (1 - wv) * DA + wv * DB, d = [];
      for (let k = 0; k <= 80; k++) { const y = 0.02 + k * 0.08 / 80; d.push([y, W(y, wv)]); }
      const target = Math.pow(1 + y0, H) * 100, vals = d.map(q => q[1]);
      draw(f.plot, {
        width: 520, height: 360,
        x: { domain: [0.02, 0.1], label: 'Új hozam', format: p0, ticks: 5 },
        y: { domain: [Math.min(target - 4, ...vals) - 1, Math.max(target + 4, ...vals) + 1], label: 'Vagyon 5 év múlva (100-ból)', format: num(0) },
        series: [{ type: 'hline', value: target, color: C2, dash: '5 4' }, { type: 'line', data: d, color: C1, name: 'Vagyon a horizonton' },
          { type: 'points', data: [[y0, target]], color: C2, r: 6, name: 'Kiinduló hozam' }],
        labels: [{ x: 0.095, y: target, text: 'cél: ' + n2(target) }],
        tooltip: (p, s) => `<b>${s.name}</b><br>új hozam: ${p2(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Portfólió átlagideje: <b>${n2(D)}</b> év (horizont: 5 év)</span><span>${Math.abs(D - H) < 0.1 ? '<b>Immunizált:</b> a görbe a kiinduló hozamnál érinti a célt, mindkét irányban felette marad.' : D > H ? '<b>Túl hosszú:</b> emelkedő hozamnál az árfolyamveszteség dominál.' : '<b>Túl rövid:</b> csökkenő hozamnál a kisebb újrabefektetési hozam dominál.'}</span>`;
      const W7 = W(0.07, wv), W5 = W(0.05, wv);
      explain(f.calc, null, [
        ['A cél: ha a hozam marad 6%, 100 forintból 5 év alatt ennyi lesz:', String.raw`100\cdot 1{,}06^{5} = ${F(target)}`],
        ['A két kötvény átlagideje 6%-os hozamnál (a kuponok miatt mindkettő rövidebb a lejáratnál):', String.raw`D_A = ${F(DA)}\ \text{év}, \qquad D_B = ${F(DB)}\ \text{év}`],
        ['A portfólió átlagideje a két átlagidő értékkel súlyozott átlaga. Az immunizáló súlyt abból kapjuk, hogy ez egyenlő legyen a horizonttal:', String.raw`(1-w)\,${F(DA)} + w\,${F(DB)} = 5 \;\Rightarrow\; w = \frac{5 - ${F(DA)}}{${F(DB)} - ${F(DA)}} = ${F(wImm, 3)}`],
        [`A beállított ${p0(wv)}-os súllyal a portfólió átlagideje:`, String.raw`D_P = ${F(1 - wv)}\cdot ${F(DA)} + ${F(wv)}\cdot ${F(DB)} = ${F(D)}\ \text{év}`],
        ['Mi történik, ha a hozam közvetlenül a vétel után 7%-ra nő vagy 5%-ra esik? A portfólió értéke azonnal változik (árfolyamhatás), utána 5 évig az új hozamon kamatozik (újrabefektetési hatás):', String.raw`W_5(7\%) = ${F(W7)}, \qquad W_5(5\%) = ${F(W5)} \qquad (\text{cél: } ${F(target)})`],
        [Math.abs(D - H) < 0.1 ? 'Mindkét irányban a cél körül (sőt kicsit felette) maradunk: a két hatás kioltja egymást, a maradék kis többlet a konvexitásból jön.'
          : D > H ? 'A portfólió hosszabb a horizontnál, ezért emelkedő hozamnál az árfolyamveszteség nagyobb, mint az újrabefektetési nyereség, és a cél alá kerülünk.'
          : 'A portfólió rövidebb a horizontnál, ezért csökkenő hozamnál a kisebb újrabefektetési hozam miatt a cél alá kerülünk.', null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/kotvenyek'] = {
    glossary: {
      defs: {
        P: ['Kötvényár (P)', 'A kifizetések jelenértéke; a ténylegesen fizetendő (bruttó) ár.'],
        D: ['Macaulay-átlagidő (D)', 'A kifizetési időpontok jelenértékkel súlyozott átlaga, években.'],
        Dm: ['Módosított átlagidő (D*)', 'D/(1+y): ennyi százalékkal csökken az ár 1 százalékpont hozamemelkedésre.'],
        DP: ['Portfólió átlagideje', 'A kötvények átlagidejének értékkel súlyozott átlaga.'],
        C: ['Konvexitás (C)', 'Az ár–hozam görbe görbülete; a másodrendű korrekció együtthatója.'],
        y: ['Lejáratig számított hozam (y)', 'Az a konstans hozam, amellyel diszkontálva a kifizetések jelenértéke az ár.'],
        dy: ['Hozamváltozás (Δy)', 'A hozam elmozdulása, pl. +0,01 = +1 százalékpont.'],
        CF: ['Pénzáramlás (CF)', 'A t időpontbeli kifizetés: kupon és/vagy tőketörlesztés.'],
        Pt: ['Diszkontfaktor P(t)', 'A t múlva fizető 1 Ft-os elemi kötvény ára.'],
        tk: ['Kifizetés időpontja (t_k)', 'A k-adik kifizetés ideje években.'],
        N: ['Névérték (N)', 'Az az összeg, amelyre a kamatot számolják.'], c: ['Névleges kamatláb (c)', 'Éves kupon a névérték arányában.'],
        Pb: ['Bruttó ár', 'Nettó ár + felhalmozott kamat; ezt fizetjük.'], Pn: ['Nettó ár', 'A jegyzett, felhalmozott kamat nélküli ár.'],
        H: ['Befektetési horizont (H)', 'Az az időpont, amikorra a vagyonra szükségünk van.'], T: ['Lejárat (T)', 'Az utolsó kifizetés ideje.'],
      },
      symbols: [
        [String.raw`D\^\{\*\}`, 'Dm'], [String.raw`D_P`, 'DP'], [String.raw`D_[AB]`, 'D'], [String.raw`(?<![A-Za-z\\])D(?![A-Za-z_^])`, 'D'],
        [String.raw`\\Delta y`, 'dy'], [String.raw`P_\{\\text\{bruttó\}\}`, 'Pb'], [String.raw`P_\{\\text\{nettó\}\}`, 'Pn'],
        [String.raw`CF_\{t_k\}`, 'CF'], [String.raw`P\(t_k\)`, 'Pt'], [String.raw`t_k`, 'tk'],
        [String.raw`(?<![A-Za-z\\])P(?![A-Za-z_(])`, 'P'], [String.raw`(?<![A-Za-z\\{])C(?![A-Za-z_F])`, 'C'],
        [String.raw`(?<![A-Za-z\\{])y(?![A-Za-z])`, 'y'], [String.raw`(?<![A-Za-z\\])H(?![A-Za-z])`, 'H'],
      ],
      terms: [
        ['átlagidő', 'Átlagidő (duration)', 'A kifizetések jelenértékkel súlyozott átlagos időpontja; egyben a kamatlábérzékenység mértéke.'],
        ['konvexitás', 'Konvexitás', 'Az ár–hozam görbe görbülete; pozitív konvexitás a befektetőnek kedvez.'],
        ['bruttó', 'Bruttó árfolyam', 'A ténylegesen fizetendő ár: nettó ár + felhalmozott kamat.'],
        ['nettó', 'Nettó árfolyam', 'A jegyzett ár, felhalmozott kamat nélkül.'],
        ['felhalmozott kamat', 'Felhalmozott kamat', 'Az utolsó kuponfizetés óta időarányosan járó kamat.'],
        ['immuniz', 'Immunizáció', 'A portfólió átlagidejét a horizonttal egyenlővé tesszük, így a vagyon érzéketlen a kis hozamváltozásokra.'],
        ['újrabefektetési kockázat', 'Újrabefektetési kockázat', 'A kuponokat a jövőbeli (ismeretlen) hozamon kell újra befektetni.'],
        ['árfolyamkockázat', 'Árfolyamkockázat', 'Hozamemelkedéskor a kötvény ára csökken.'],
        ['elemi', 'Elemi (zérókupon) kötvény', 'Egyetlen kifizetést adó kötvény; átlagideje a lejárat.'],
        ['arbitrázs', 'Arbitrázs', 'Kockázatmentes nyereség saját tőke nélkül.'],
        ['lejáratig számított hozam', 'Lejáratig számított hozam (YTM)', 'A kötvény belső megtérülési rátája.'],
        ['kupon', 'Kupon', 'A kötvény időszakos kamatfizetése.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizCF(c.querySelector('#viz-cf')); vizArb(c.querySelector('#viz-arb')); vizDirty(c.querySelector('#viz-dirty'));
      vizDur(c.querySelector('#viz-dur')); vizImm(c.querySelector('#viz-imm'));
      wireJumps(c);
    },
  };
})();
