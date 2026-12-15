/* BNP · Pénz, bank, pénzteremtés, fizetési forgalom, pénzáramlási (flow of funds) mátrix
   Források: BNP EA03 Pénz–Bank, EA05 Flow of funds előadás, Pénzügytan tankönyv (pénzmennyiségek, multiplikátor),
   „Pénzmozgás, FoF” gyakorló feladatok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    pay: { w: 820, h: 350, aria: 'Átutalás két bank ügyfelei között',
      nodes: { P: party(110, 275, 'P vállalat', 'számla X banknál', 'me', 150), X: party(250, 160, 'X bank', '', 'bank', 120), J: party(410, 45, 'Jegybank', 'a bankok bankja', 'ccp', 170),
        Y: party(570, 160, 'Y bank', '', 'bank', 120), Q: party(710, 275, 'Q vállalat', 'számla Y banknál', '', 150) },
      edges: [{ from: 'P', to: 'X', label: '1. megbízás: 100', color: 'muted', side: -1 }, { from: 'X', to: 'J', label: '2. X számlája −100', color: 'c2', side: -1, at: 0.4 },
        { from: 'J', to: 'Y', label: '3. Y számlája +100', color: 'c3', side: -1, at: 0.6 }, { from: 'Y', to: 'Q', label: '4. jóváírás: +100', color: 'c3', side: -1 }],
      notes: [{ x: 410, y: 337, text: 'a betét (bankpénz) X-nél megszűnik, Y-nál keletkezik; közben jegybankpénz vándorol' }] },
    chf: { w: 900, h: 190, aria: 'Svájcifrank-hitel útja',
      nodes: { H: party(85, 80, 'Magyar háztartás', 'CHF-alapú hitel', 'me', 150), B: party(270, 80, 'Hazai bank', '', 'bank', 120), N: party(450, 80, 'Nemzetközi bank', 'anyabank', 'bank', 150),
        S: party(635, 80, 'Svájci bank', '', 'bank', 120), M: party(815, 80, 'Svájci megtakarító', 'CHF-betét', '', 150) },
      edges: [{ from: 'M', to: 'S', label: 'betét', color: 'c1' }, { from: 'S', to: 'N', label: 'hitel', color: 'c1' }, { from: 'N', to: 'B', label: 'hitel', color: 'c1' }, { from: 'B', to: 'H', label: 'hitel', color: 'c1' }],
      notes: [{ x: 450, y: 170, text: 'a finanszírozás iránya: jobbról balra; a törlesztés frankban visszafelé megy' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Pénz és bankrendszer</p>
  <h1>Pénz, bank, pénzteremtés</h1>
  <p class="hero-lead">A bank nem a betétesek pénzét adja kölcsön. Amikor hitelt nyújt, egy könyveléssel új betétet, vagyis új pénzt hoz létre, és amikor a hitelt visszafizetik, ez a pénz megszűnik. A fejezet ezt a mechanizmust, a bank kockázatait és a gazdaság szektorai közötti pénzáramlásokat mutatja be.</p>
  <div class="hero-formula">$$\Delta\,\htmlClass{c-beta}{\text{Pénz}} = \Delta\,\htmlClass{c-prem}{\text{Bankhitel}} + \Delta\,\htmlClass{c-prem}{\text{Állampapír}_{\text{bank}}} + \Delta\,\htmlClass{c-prem}{\text{Nettó külföldi eszköz}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a gazdasági szereplők pénze (betét + készpénz)</span><span><i class="c-prem-bg"></i>a bankrendszer eszközei</span></div>
  </div>
  <ol class="story">
    <li><a href="#pz-teremtes"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="44" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="66" y="14" width="44" height="40" rx="4" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M32 22 V46 M88 22 V46" stroke="currentColor" stroke-width="2"/></svg><b>1. Pénzteremtés</b><span>Hitel = betét</span></a></li>
    <li><a href="#pz-fizetes"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="14" r="8" fill="var(--hero-accent)"/><circle cx="24" cy="50" r="8" fill="currentColor"/><circle cx="96" cy="50" r="8" fill="currentColor"/><path d="M30 44 L54 20 M66 20 L90 44" stroke="currentColor" stroke-width="2.5"/></svg><b>2. Fizetés</b><span>Jegybankpénz vándorol</span></a></li>
    <li><a href="#pz-kockazat"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="24" width="24" height="32" rx="3" fill="currentColor"/><rect x="48" y="12" width="24" height="44" rx="3" fill="var(--hero-accent)"/><rect x="82" y="34" width="24" height="22" rx="3" fill="currentColor" opacity=".6"/></svg><b>3. A bank kockázatai</b><span>Likviditás és tőke</span></a></li>
    <li><a href="#pz-fof"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" fill="none"><rect x="8" y="8" width="104" height="48"/><path d="M8 20 H112 M8 32 H112 M8 44 H112 M34 8 V56 M60 8 V56 M86 8 V56"/></g><rect x="60" y="20" width="26" height="12" fill="var(--hero-accent)"/></svg><b>4. Pénzáramlás</b><span>Flow of funds mátrix</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#pz-hatter">Elmélet</a><a href="#pz-teremtes">Pénzteremtés</a><a href="#pz-fizetes">Fizetési forgalom</a><a href="#pz-konyveles">Könyvelés lépésenként</a>
  <a href="#pz-mennyiseg">Pénzmennyiség</a><a href="#pz-kockazat">A bank kockázatai</a><a href="#pz-fof">Flow of funds</a><a href="#pz-hibak">Hibák</a><a href="#pz-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="pz-hatter">
<h2><span class="num">0</span>Elméleti háttér: mi a pénz, és ki hozza létre?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Mérleg (eszközök és források)</b><i>balance sheet</i><p>Minden szereplő vagyonát két oldalon írjuk fel: bal oldalt az <em>eszközöket</em> (ami az övé, amivel rendelkezik, beleértve a követeléseit), jobb oldalt a <em>forrásokat</em> (miből finanszírozta: tartozások és saját tőke). A két oldal összege mindig egyenlő. Minden tranzakció legalább két tételt mozgat, ezért a mérleg mindig egyensúlyban marad.</p></div>
  <div><b>Követelés és tartozás</b><i>claim and liability</i><p>Egy pénzügyi eszköz mindig valakinek a követelése és valaki másnak a tartozása. A betét a betétes eszköze és a bank tartozása; a hitel a bank eszköze és az adós tartozása. Ezért a pénzügyi eszközök összege a gazdaság egészében nullát ad.</p></div>
  <div><b>A pénz funkciói</b><i>functions of money</i><p>Fizetőeszköz (forgalmi eszköz), értékmérő (mindent forintban számolunk) és felhalmozási eszköz (vagyont tarthatunk benne). Amit a gazdasági szereplők ezekre használnak, az pénz: ma ez a készpénz és a bankbetét.</p></div>
  <div><b>Jegybankpénz (M0)</b><i>central bank money</i><p>A jegybank tartozásai: a forgalomban lévő <em>készpénz</em> és a bankok jegybanknál vezetett <em>számlapénze</em> (tartaléka). Csak a jegybank hozhatja létre, és semmire nem váltható át, ez a „végső” pénz.</p></div>
  <div><b>Bankpénz (betét)</b><i>bank deposit</i><p>A kereskedelmi bank tartozása az ügyfelével szemben. Az ügyfél kérheti készpénzben (közvetlenül), vagy átutalhatja egy másik bankhoz, amikor is a bank jegybankpénzzel fizet (közvetve). A háztartások és vállalatok pénzének nagy része ilyen.</p></div>
  <div><b>Pénzteremtés és pénzmegsemmisülés</b><i>money creation</i><p>Ha a bank hitelt nyújt, értékpapírt vagy devizát vásárol egy ügyféltől, és számlajóváírással fizet, új betét, tehát új pénz keletkezik. Ha az ügyfél visszafizeti a hitelt (vagy a banktól vásárol), a betét és vele a pénz megszűnik.</p></div>
  <div><b>Likviditás</b><i>liquidity</i><p>A fizetőképesség: van-e a banknak elég jegybankpénze arra, hogy teljesítse ügyfelei készpénzfelvételét és átutalásait. A likviditás hiánya akkor is csődhöz vezethet, ha a bank egyébként nyereséges.</p></div>
  <div><b>Saját tőke</b><i>equity</i><p>A források tulajdonosi része: az eszközök és a tartozások különbsége. Ez fogja fel a veszteségeket (például a vissza nem fizetett hiteleket). Ha elfogy, a bank fizetésképtelen.</p></div>
  <div><b>Szektorok</b><i>sectors</i><p>A nemzetgazdaság szereplőinek csoportjai: magánszektor (háztartások és vállalatok), állam, bankszektor (a jegybankkal együtt) és a külföld. A pénzáramlási elemzés ezek mérlegeinek változását vizsgálja.</p></div>
  <div><b>Finanszírozási egyenleg</b><i>financial balance</i><p>Egy szektor kiadásainak és bevételeinek különbsége egy időszakban. Ha többet költ, mint amennyi bevétele van (hiány), valakinek finanszíroznia kell; ha kevesebbet (többlet), ő finanszíroz másokat.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A legkorábbi pénzek áruk voltak (gabona, só, nemesfém). A modern bankpénz ősei a 17. századi londoni ötvösök letéti igazolásai: az ötvösök rájöttek, hogy a letétbe helyezett aranynak csak kis részét viszik el egyszerre, ezért több igazolást is kiadhatnak, mint amennyi arany a széfben van. Ez a <b>részleges tartalékolású</b> bankrendszer magja. 1694-ben alakult a Bank of England, amely a mai értelemben vett jegybankok előképe lett. A Magyar Nemzeti Bank 1924-ben jött létre, a ma is működő <b>kétszintű bankrendszer</b> (jegybank és kereskedelmi bankok szétválasztása) pedig 1987-ben.</p>
<p>A tankönyvek sokáig a <b>pénzmultiplikátor</b> modelljével írták le a pénzteremtést: a jegybank tartalékot ad, a bankok ennek többszörösét hitelezik ki. A Bank of England 2014-es tanulmánya (<i>Money creation in the modern economy</i>, McLeay, Radia és Thomas) nyíltan kimondta, hogy a sorrend fordított: a bankok a hitelkereslet és a jövedelmezőség alapján hiteleznek, ezzel betétet teremtenek, és a szükséges jegybankpénzt utólag szerzik be. A tárgy is ezt a szemléletet követi. A szektorok közötti pénzáramlások rendszeres mérését, a <b>flow of funds</b> elemzést Morris Copeland dolgozta ki 1952-ben; az amerikai Fed azóta negyedévente közli ezeket a táblákat.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A bank nem „újraosztja” a pénzt</strong><p>A naiv kép: a bank begyűjti a betéteket, és kölcsönadja őket. Ha így volna, a hitelnyújtás előtt valakinek le kellene mondania a pénzéről. A valóságban a hitel és a betét egyszerre, ugyanazzal a könyveléssel keletkezik.</p></div>
  <div class="tile t2"><strong>A korlát a likviditás és a tőke</strong><p>A bank nem teremthet korlátlanul pénzt: a betéteihez jegybankpénzt (likviditási tartalék), a hiteleihez saját tőkét (tőketartalék) kell tartania, és hitelképes ügyfél is kell.</p></div>
  <div class="tile t3"><strong>Minden mérleg összefügg</strong><p>Ha egy szektor hiányt mutat, egy másiknak többlete van, és a finanszírozás valamilyen pénzügyi eszközön (pénz, hitel, állampapír, külföldi tőke) keresztül folyik. Ezt mutatja a pénzáramlási mátrix.</p></div>
</div>

<details class="derive"><summary>Levezetés: a pénzteremtés alapegyenlete a bankszektor mérlegéből</summary>
<p>Vonjuk össze a jegybank és a kereskedelmi bankok mérlegét (konszolidálás): a bankok egymás közötti követelései és tartozásai (a bankok jegybanki számlája, a bankközi hitelek) kiesnek. Ami marad, az a bankrendszer <b>monetáris mérlege</b>:</p>
$$\underbrace{\text{Hitelek} + \text{Állampapírok} + \text{Nettó külföldi eszközök}}_{\text{eszközök}} = \underbrace{\text{Készpénz} + \text{Betétek}}_{\text{a szereplők pénze}} + \text{Saját tőke}$$
<p>A változásokra felírva, ha a bankrendszer saját tőkéje nem változik:</p>
$$\Delta\text{Pénz} = \Delta\text{Hitel} + \Delta\text{Állampapír} + \Delta\text{Nettó külföldi eszköz}$$
<p>Ez a pénzteremtés alapegyenlete: a gazdaságban lévő pénz pontosan akkor nő, amikor a bankrendszer valamilyen eszközt vásárol a nem banki szereplőktől (hitelt nyújt nekik, állampapírt vagy devizát vesz tőlük), és akkor csökken, amikor ezek az eszközök visszaáramlanak.</p>
</details>

<h3>A fejezet feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Minden tranzakciót kettős könyveléssel rögzítünk.</b> Minden pénzügyi eszköz valakinek a követelése és valaki másnak a tartozása, ezért egy tranzakció legalább két mérleget és mindegyikben két tételt érint. Ez teszi lehetővé, hogy a mérlegek összeadhatók és ellenőrizhetők legyenek.</p>
<p><b>2. A bankok egymás közötti elszámolása jegybankpénzben történik.</b> Amikor egy ügyfél egy másik bank ügyfelének fizet, a két bank a jegybanknál vezetett számlája között mozgat pénzt. Ezért a bankpénz likviditási kockázatot hordoz: a banknak jegybankpénzzel kell rendelkeznie.</p>
<p><b>3. Az árak és a kamatok a példákban rögzítettek, a könyv szerinti értéken számolunk.</b> A tranzakciók mechanikáját akarjuk látni, ezért például az áruvásárlás nem okoz nyereséget, és a kamatfizetést külön kezeljük. A valóságban ezek a saját tőkét is mozgatják.</p>
<p><b>4. A finanszírozási egyenleg előjele: kiadás mínusz bevétel.</b> Pozitív érték hiányt (a szektor finanszírozást kap), negatív érték többletet (finanszírozást nyújt) jelent. A pénzügyi eszközök soraiban a pozitív szám azt jelenti, hogy a szektor finanszírozást nyújt (eszköze nő vagy tartozása csökken). Így minden sor és minden oszlop összege nulla.</p>
<p><b>5. A jegybank a bankok bankja és az állam bankja.</b> Csak a jegybank teremthet jegybankpénzt, és szükség esetén hitelt ad a bankoknak. Az állam nem teremthet pénzt: kiadásait adóból, hitelből vagy állampapír-kibocsátásból finanszírozza.</p>
</div>
</section>

<section class="sec" id="pz-teremtes">
<h2><span class="num">1</span>Pénzteremtés: a hitel és a betét egyszerre születik</h2>
<p>Amikor egy bank 10 millió forint hitelt nyújt egy vállalatnak, nem vesz el senkitől pénzt. Két sort ír a saját mérlegébe és kettőt az ügyfeléébe:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bank</span>$$\underbrace{\text{Hitel}\ +10}_{\text{eszköz}} \quad\big|\quad \underbrace{\text{Betét}\ +10}_{\text{forrás}}$$</div>
  <div class="fcard"><span class="flabel">Hitelfelvevő</span>$$\underbrace{\text{Betét}\ +10}_{\text{eszköz}} \quad\big|\quad \underbrace{\text{Hitel}\ +10}_{\text{forrás}}$$</div>
</div>
<p>Hol volt eddig a 10 milliós betét? <b>Sehol</b>: most keletkezett. Ez a pénzteremtés. Amikor a vállalat visszafizeti a hitelt, ugyanez fordítva történik: a betét és a hitel egyszerre csökken, a pénz megsemmisül. A pénzmennyiség tehát attól függ, hogy a gazdaságban mennyi hitelt nyújtanak és fizetnek vissza.</p>
<div class="tiles">
  <div class="tile t1"><strong>A naiv kép (pénzújraelosztás)</strong><p>Egy közvetítő 100 milliót gyűjt a megtakarítóktól 1 hónapra, és 90-et kölcsönad 1 évre. Ha a megtakarítók egy hónap múlva visszakérik, 70 milliót újra kell gyűjtenie: <b>likviditási kockázat</b>. Ha a hitelek egy év múlva nem jönnek vissza: <b>hitelkockázat</b>. Ez a lejárati transzformáció valódi, de a pénz keletkezését nem írja le.</p></div>
  <div class="tile t2"><strong>A valóság (pénzteremtés)</strong><p>A bank a hitelt saját betéttel fizeti ki. A kockázatai ugyanazok: a betétet az ügyfél bármikor elköltheti (likviditási kockázat), és a hitelt lehet, hogy nem fizetik vissza (hitelkockázat). A különbség, hogy a hitelnyújtáshoz nem kell előre megtakarítás.</p></div>
</div>
</section>

<section class="sec" id="pz-fizetes">
<h2><span class="num">2</span>Fizetési forgalom: hogyan jut el a pénz egyik banktól a másikig?</h2>
<p>Ha P vállalat (X banknál van számlája) fizet Q vállalatnak (Y banknál), a betét nem „utazik”: X banknál megszűnik P betétje, Y banknál keletkezik Q betétje. A két bank közötti különbséget jegybankpénzben, a jegybanknál vezetett számláik között rendezik. Magyarországon a nagy összegű, azonnali bankközi fizetéseket a jegybank VIBER rendszere, a lakossági és vállalati átutalásokat a Bankközi Klíring Rendszer (BKR) intézi, 2020 óta azonnali fizetésként is.</p>
<div class="deal" data-deal="pay"></div>
<p>Ugyanez készpénzzel: P készpénzt vesz fel X-től (X készpénzt kér a jegybanktól, ezért csökken a jegybanki számlája), átadja Q-nak, aki befizeti Y-hoz (Y a készpénzt beviszi a jegybankba, a számlája nő). Az eredmény ugyanaz: X jegybankpénze csökkent, Y-é nőtt. <b>Ezért kell a bankoknak likviditási tartalékot, azaz jegybankpénzt tartaniuk.</b> Ha nincs elég, bankközi hitelt vagy jegybanki hitelt vesznek fel.</p>
</section>

<section class="sec" id="pz-konyveles">
<h2><span class="num">3</span>Könyvelés lépésenként: egy kis gazdaság mérlegei</h2>
<p>Az alábbi kis gazdaságban két vállalat, két bank és egy jegybank van. Lépkedj végig a tranzakciókon! Minden lépésben kiemeljük a megváltozott tételeket, és alul látod, mennyi a gazdaságban lévő pénz (a vállalatok betétje és készpénze) és mennyi a jegybankpénz. Figyeld meg, hogy minden mérleg minden lépés után egyensúlyban van.</p>
<div class="viz" id="viz-tx"></div>
</section>

<section class="sec" id="pz-mennyiseg">
<h2><span class="num">4</span>Pénzmennyiségek és a pénzmultiplikátor</h2>
<p>A „pénz” határa nem éles: a lekötött betét nem használható azonnal fizetésre, de kis költséggel (a kamat elvesztésével) feltörhető, ezért <b>kvázipénz</b>. A jegybankok ezért több pénzmennyiséget (pénzaggregátumot) is mérnek:</p>
<table class="t"><tr><th>Jel</th><th>Mit tartalmaz</th><th>Megjegyzés</th></tr>
<tr><td><b>M0</b></td><td>készpénz + a bankok jegybanki számlapénze</td><td>jegybankpénz, csak a jegybank teremti</td></tr>
<tr><td><b>M1</b></td><td>bankrendszeren kívüli készpénz (C) + látra szóló betétek (SD)</td><td>szűk pénz: azonnal fizetésre használható</td></tr>
<tr><td><b>M2</b></td><td>M1 + lekötött betétek (TD)</td><td>tág pénz: stabilabb, kevésbé érzékeny az átrendeződésekre</td></tr>
<tr><td><b>M3</b></td><td>M2 + egyéb, nagyon likvid pénzügyi eszközök (pl. pénzpiaci alapok, rövid hitelpapírok)</td><td>az EKB és az MNB által is közölt legtágabb mérték</td></tr>
</table>
<p>Ha egy ügyfél készpénzt fizet be a folyószámlájára, M1 nem változik (a készpénz csökken, a látra szóló betét ugyanennyivel nő). Ha lekötött betétbe teszi, M1 csökken, M2 nem. Az M0 és a tág pénzmennyiség aránya a <b>pénzmultiplikátor</b>. Ez mindig kiszámolható, de nem ok-okozati összefüggés: nem a jegybankpénz mennyisége „szorzódik fel”, hanem a hitelezés és a szereplők szokásai alakítják.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Szűk multiplikátor</span>$$m_1 = \frac{M1}{M0} = \frac{C + SD}{C + R} = \frac{c + sd}{c + r}$$</div>
  <div class="fcard"><span class="flabel">Tág multiplikátor</span>$$m_2 = \frac{M2}{M0} = \frac{C + D}{C + R} = \frac{c + 1}{c + r}$$</div>
</div>
<p class="small">Itt $c$ a készpénz/betét arány, $sd$ a látra szóló/összes betét arány, $r$ a tartalék/betét arány, $R$ a bankok tartaléka, $D$ az összes betét.</p>
<div class="viz" id="viz-mult"></div>
</section>

<section class="sec" id="pz-kockazat">
<h2><span class="num">5</span>A bank kockázatai és a hitel árazása</h2>
<div class="split">
<div>
<p>A bank mérlegének mindkét oldalán üzlet folyik, és mindkettő kockázatos:</p>
<ul>
  <li><b>Az eszközoldalon a hitelezés</b>: ha a hitelt nem fizetik vissza, az eszköz értéke csökken. A mérleg csak akkor marad egyensúlyban, ha a forrásoldalon is csökken valami, és ez nem lehet a betét (azt vissza kell fizetni). Ezért kell <b>saját tőke</b>, amely a veszteséget elnyeli.</li>
  <li><b>A forrásoldalon a betétkezelés</b>: a betétet bármikor kivehetik vagy átutalhatják. Ezért kell az eszközoldalon <b>likviditás</b> (készpénz, jegybanki számlapénz, könnyen eladható állampapír).</li>
</ul>
<p>Egy valós bankmérlegben (a tárgy előadásának példájában) a likvid eszközök a betétek 7,79%-át, a saját tőke a hitelek 16,62%-át tette ki. A bank a saját belső mércéje (L = g(B), T = f(H)) és a szabályozó előírása (Bázel, likviditási és tőkekövetelmények) közül mindig a szigorúbbat kénytelen betartani.</p>
</div>
<div class="viz" id="viz-price"></div>
</div>
<h3>A kockázatok kezelése</h3>
<div class="tiles">
  <div class="tile t1"><strong>Hitelkockázat</strong><p>Hitelbírálat (fizetőképes-e az ügyfél), biztosíték (fedezet), folyamatos figyelés (monitoring), kockázatarányos árazás, és elegendő tőke képzése a nem várt veszteségekre.</p></div>
  <div class="tile t2"><strong>Likviditási kockázat</strong><p>Likviditási tartalék tartása, a be- és kiáramlások folyamatos figyelése. Tartós többletnél bankközi hitelt nyújt, állampapírt vesz vagy jegybanki betétbe teszi; tartós hiánynál fordítva.</p></div>
  <div class="tile t3"><strong>Kettős kényszer</strong><p>A tényleges tartalék a belső (üzleti) és a külső (szabályozói) igény maximuma: $L = \max[\gamma(B); g(B)]$, $T = \max[\varphi(H); f(H)]$.</p></div>
</div>
</section>

<section class="sec" id="pz-fof">
<h2><span class="num">6</span>Pénzáramlás a szektorok között: a flow of funds mátrix</h2>
<p>A pénzáramlási (tőkeáramlási) mátrix oszlopai a szektorok, sorai a finanszírozási egyenleg és a pénzügyi eszközök. Minden oszlop összege nulla (egy szektor hiányát valamilyen eszközön keresztül finanszírozzák), és minden sor összege is nulla (amit valaki finanszírozásként ad, azt valaki más kapja). Először egy egyszerű példa, a 2000-es évek svájcifrank-hiteleinek útja:</p>
<div class="deal" data-deal="chf"></div>
<div class="fofwrap"><table class="fof">
<tr><th></th><th>Magyar háztartás</th><th>Hazai bank</th><th>Nemzetközi bank</th><th>Svájci bank</th><th>Svájci megtakarító</th></tr>
<tr class="fb"><td>Finanszírozási egyenleg</td><td>+1</td><td>0</td><td>0</td><td>0</td><td>−1</td></tr>
<tr><td>Bankhitel (hazai)</td><td>−1</td><td>+1</td><td></td><td></td><td></td></tr>
<tr><td>Bankhitel (nemzetközi)</td><td></td><td>−1</td><td>+1</td><td></td><td></td></tr>
<tr><td>Bankhitel (svájci)</td><td></td><td></td><td>−1</td><td>+1</td><td></td></tr>
<tr><td>Bankbetét (svájci)</td><td></td><td></td><td></td><td>−1</td><td>+1</td></tr>
</table></div>
<p>A háztartás egy egységgel többet költ, mint a bevétele (+1, hiány), ezt bankhitelből fedezi (−1: finanszírozást kap). A svájci megtakarító egy egységgel kevesebbet költ (−1, többlet), és betétbe teszi (+1: finanszírozást nyújt). A kettő között a bankok láncolata közvetít. A háztartás <b>frankban</b> tartozik, de <b>forintban</b> van jövedelme: az árfolyamkockázat nála maradt, és ez vezetett a 2008 utáni devizahitel-válsághoz. Ugyanígy hitelkockázat (nem tud fizetni) és likviditási kockázat (a bankok rövid lejáratú frankforrást használtak hosszú hitelekhez) is volt a láncban.</p>
<h3>Gyakorló feladat lépésenként</h3>
<p>A feladat: az állam 20 egység bankhitelt és 100 egység nemzetközi hitelt vett fel; a bankszektor 20 egység nemzetközi hitelt fizetett vissza, nemzetközi tartalékai 20 egységgel nőttek. A magánszektor finanszírozási egyenlege −50 (többlet), a külföldé −70, a magánszektor pénze 140 egységgel nőtt. Töltsük ki a mátrixot!</p>
<div class="viz" id="viz-fof"></div>
<div class="callout"><b>Fontos:</b> az állam nem tud pénzt teremteni („az államnak nincs pénze”). A hiányát adóból, állampapírból, bankhitelből vagy külföldi hitelből fedezi. A pénzt a bankrendszer teremti, amikor hitelt nyújt (az államnak is), állampapírt vagy devizát vásárol.</div>
</section>

<section class="sec" id="pz-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A bank a betétesek pénzét adja kölcsön.”</b><p class="ok">✓ A hitelnyújtás új betétet teremt. A betétek gyűjtése a likviditás miatt fontos, nem a hitel „forrásaként”.</p></div>
  <div class="bad"><b>✗ „Átutaláskor a betét átkerül a másik bankhoz.”</b><p class="ok">✓ Az egyik banknál megszűnik, a másiknál keletkezik; a két bank jegybankpénzzel számol el.</p></div>
  <div class="bad"><b>✗ „A hitel visszafizetésekor a pénz visszakerül a bankhoz.”</b><p class="ok">✓ Megsemmisül: a betét és a hitel egyszerre csökken.</p></div>
  <div class="bad"><b>✗ „Az állam pénzt nyomtat a hiányára.”</b><p class="ok">✓ Az állam finanszírozást kap (adó, állampapír, hitel); pénzt a jegybank és a kereskedelmi bankok teremtenek.</p></div>
  <div class="bad"><b>✗ A finanszírozási egyenleg előjelét felcserélni.</b><p class="ok">✓ Itt kiadás − bevétel: pozitív = hiány, negatív = többlet. Minden sor és oszlop összege nulla; ezzel ellenőrizz.</p></div>
  <div class="bad"><b>✗ „A pénzmultiplikátor megmondja, mennyi pénzt teremt a jegybank tartaléka.”</b><p class="ok">✓ Csak egy utólag kiszámolható arány. A pénzmennyiséget a hitelkereslet és a bankok döntései határozzák meg.</p></div>
</div>
</section>

<section class="sec" id="pz-quiz">
<h2><span class="num">8</span>Gyakorló kérdések (a BNP gyakorló feladatok alapján)</h2>
<div class="quiz">
<details><summary>Bank 1 hitelt nyújt Vállalat 1-nek, majd Vállalat 1 árut vásárol Vállalat 2-től (akinek Bank 2-nél van számlája). Hogyan változnak a mérlegek?</summary>
<div class="ans">1. Bank 1: Hitel + / Betét (V1) +; V1: Betét + / Bankhitel +. 2. V1: Betét − / Áru +; V2: Áru − / Betét (Bank 2) +; Bank 1: Jegybanki számla − / Betét (V1) −; Bank 2: Jegybanki számla + / Betét (V2) +; Jegybank: Bank 1 számlája − / Bank 2 számlája + (mindkettő forrás). Ha Bank 1-nek nincs elég jegybankpénze, előbb jegybanki vagy bankközi hitelt vesz fel.</div></details>
<details><summary>A fenti flow of funds feladatban mennyi a külföld finanszírozási egyenlege, és mennyi nemzetközi hitelt vett fel vagy fizetett vissza a magánszektor?</summary>
<div class="ans">A külföld egyenlege −70: 70 egység <b>többletet</b> mutat (a hazai gazdaság ennyivel többet költött, mint a bevétele, folyó fizetési mérleg hiány). A magánszektor 10 egység nemzetközi hitelt <b>vett fel</b>.</div></details>
<details><summary>Írd fel a pénzteremtés alapegyenletét a fenti feladat számaival!</summary>
<div class="ans">A bankszektor oszlopából: $\Delta\text{Pénz} = \Delta\text{Bankhitel} + \Delta\text{Nemzetközi tartalék} + \Delta\text{Nettó nemzetközi pozíció}$, azaz $140 = 100 + 20 + 20$. A bankhitelből 80 a magánszektornak, 20 az államnak jutott.</div></details>
<details><summary>Egy bank betéteinek kamata 1%, hitelállománya és betétállománya egyaránt 100, a hitelek 3%-át várhatóan nem fizetik vissza, a fix költségek 2. Legalább mekkora hitelkamat kell?</summary>
<div class="ans">Bevétel: $R\cdot 0{,}97\cdot 100$. Kiadás: $1\%\cdot 100 + 2 + 3\%\cdot 100 = 6$. A nullszaldóhoz $R \ge 6/97 = 6{,}19\%$.</div></details>
<details><summary>Egy ügyfél 100 ezer forint készpénzt lekötött betétbe tesz. Hogyan változik M0, M1 és M2?</summary>
<div class="ans">M1 csökken 100 ezerrel (kevesebb készpénz van a bankrendszeren kívül), M2 nem változik (a lekötött betét nő). M0 nem változik: a készpénz bekerül a bankhoz, a bank pedig vagy a pénztárában tartja, vagy a jegybanki számlájára fizeti be; mindkettő jegybankpénz.</div></details>
<details><summary>Miért van szüksége a banknak saját tőkére, ha a betétek fedezik a hiteleket?</summary>
<div class="ans">Mert ha egy hitel nem térül meg, az eszközoldal csökken, és a mérleg egyensúlyához a forrásoldalnak is csökkennie kell. A betéteket vissza kell fizetni, ezért a veszteséget csak a saját tőke nyelheti el.</div></details>
</div>
</section>
`;

  // ---------- 3. T-számlák lépésenként ----------
  const ENT = [
    { id: 'V1', name: 'Vállalat 1', cls: '', A: { 'Betét (Bank1)': 5, 'Áru': 0 }, L: { 'Bankhitel': 0, 'Saját tőke': 5 } },
    { id: 'B1', name: 'Bank 1', cls: 'bank', A: { 'JB-számla': 8, 'Hitel V1-nek': 0, 'Egyéb hitel': 2 }, L: { 'Betét (V1)': 5, 'Jegybanki hitel': 0, 'Bankközi tartozás': 0, 'Saját tőke': 5 } },
    { id: 'JB', name: 'Jegybank', cls: 'cb', A: { 'Devizatartalék': 18, 'Hitel bankoknak': 0 }, L: { 'Bank1 számlája': 8, 'Bank2 számlája': 10, 'Készpénz': 0 } },
    { id: 'B2', name: 'Bank 2', cls: 'bank', A: { 'JB-számla': 10, 'Bankközi követelés': 0 }, L: { 'Betét (V2)': 0, 'Saját tőke': 10 } },
    { id: 'V2', name: 'Vállalat 2', cls: '', A: { 'Áru': 30, 'Betét (Bank2)': 0, 'Készpénz': 0 }, L: { 'Saját tőke': 30 } },
  ];
  const STEPS = [
    { t: 'Kiinduló helyzet', d: 'Vállalat 1-nek 5 egység betétje van Bank 1-nél, Vállalat 2-nek 30 egység árukészlete. A két bank jegybanki számláján 8, illetve 10 egység jegybankpénz van.', m: [] },
    { t: '1. Bank 1 hitelt nyújt Vállalat 1-nek (10)', d: 'A bank a hitelt Vállalat 1 számláján írja jóvá. Mindkét mérleg mindkét oldala 10-zel nő. A betét most keletkezett: a gazdaságban lévő pénz 5-ről 15-re nőtt. Ez a pénzteremtés.',
      m: [['V1', 'A', 'Betét (Bank1)', 10], ['V1', 'L', 'Bankhitel', 10], ['B1', 'A', 'Hitel V1-nek', 10], ['B1', 'L', 'Betét (V1)', 10]] },
    { t: '2. Likviditáshiány: Bank 1 jegybanki hitelt vesz fel (7)', d: 'Vállalat 1 15 egységet akar átutalni Vállalat 2-nek, akinek Bank 2-nél van számlája. Bank 1-nek ehhez 15 egység jegybankpénz kellene, de csak 8 van. A hiányzó 7-et a jegybanktól veszi kölcsön; a jegybank ezzel új jegybankpénzt teremt.',
      m: [['B1', 'A', 'JB-számla', 7], ['B1', 'L', 'Jegybanki hitel', 7], ['JB', 'A', 'Hitel bankoknak', 7], ['JB', 'L', 'Bank1 számlája', 7]] },
    { t: '3. Vállalat 1 árut vesz Vállalat 2-től (15), átutalással', d: 'Vállalat 1 betétje Bank 1-nél megszűnik, Vállalat 2 betétje Bank 2-nél keletkezik. A két bank a jegybanki számláik között rendezi: Bank 1 számlája 15-tel csökken, Bank 2-é 15-tel nő. A pénzmennyiség nem változott, csak gazdát cserélt.',
      m: [['V1', 'A', 'Betét (Bank1)', -15], ['V1', 'A', 'Áru', 15], ['B1', 'A', 'JB-számla', -15], ['B1', 'L', 'Betét (V1)', -15], ['JB', 'L', 'Bank1 számlája', -15], ['JB', 'L', 'Bank2 számlája', 15],
        ['B2', 'A', 'JB-számla', 15], ['B2', 'L', 'Betét (V2)', 15], ['V2', 'A', 'Áru', -15], ['V2', 'A', 'Betét (Bank2)', 15]] },
    { t: '4. Vállalat 2 készpénzt vesz fel (5)', d: 'Bank 2 a készpénzt a jegybanktól szerzi be, ezért a jegybanki számlája csökken; a jegybanknál a számlapénz készpénzzé alakul. Vállalat 2 betétje készpénzre cserélődik: a pénzmennyiség (betét + készpénz) nem változik.',
      m: [['V2', 'A', 'Betét (Bank2)', -5], ['V2', 'A', 'Készpénz', 5], ['B2', 'A', 'JB-számla', -5], ['B2', 'L', 'Betét (V2)', -5], ['JB', 'L', 'Bank2 számlája', -5], ['JB', 'L', 'Készpénz', 5]] },
    { t: '5. Bank 2 bankközi hitelt ad Bank 1-nek (7), Bank 1 visszafizeti a jegybanki hitelt', d: 'Bank 2-nek többlet jegybankpénze van, Bank 1-nek drága a jegybanki hitel. A bankközi piacon Bank 2 kölcsönad 7-et, és Bank 1 ebből törleszti a jegybanki hitelt. A jegybankpénz mennyisége 7-tel csökken.',
      m: [['B2', 'A', 'JB-számla', -7], ['B2', 'A', 'Bankközi követelés', 7], ['B1', 'L', 'Bankközi tartozás', 7], ['B1', 'L', 'Jegybanki hitel', -7], ['JB', 'A', 'Hitel bankoknak', -7], ['JB', 'L', 'Bank2 számlája', -7]] },
    { t: '6. Vállalat 2 árut vesz Vállalat 1-től (8)', d: 'Most visszafelé folyik a pénz: Vállalat 2 betétje csökken, Vállalat 1-é nő, és Bank 2 jegybankpénze vándorol Bank 1-hez.',
      m: [['V2', 'A', 'Betét (Bank2)', -8], ['V2', 'A', 'Áru', 8], ['B2', 'A', 'JB-számla', -8], ['B2', 'L', 'Betét (V2)', -8], ['JB', 'L', 'Bank2 számlája', -8], ['JB', 'L', 'Bank1 számlája', 8],
        ['B1', 'A', 'JB-számla', 8], ['B1', 'L', 'Betét (V1)', 8], ['V1', 'A', 'Áru', -8], ['V1', 'A', 'Betét (Bank1)', 8]] },
    { t: '7. Vállalat 1 visszafizet 8-at a hiteléből', d: 'A betét és a hitel egyszerre csökken mindkét mérlegben. A betét nem „megy vissza” sehova: megsemmisül. A gazdaságban lévő pénz 15-ről 7-re csökken.',
      m: [['V1', 'A', 'Betét (Bank1)', -8], ['V1', 'L', 'Bankhitel', -8], ['B1', 'A', 'Hitel V1-nek', -8], ['B1', 'L', 'Betét (V1)', -8]] },
  ];
  function vizTx(root) {
    const f = frame(root, 'Tranzakciók könyvelése öt mérlegben', 'A kiemelt tételek változtak az adott lépésben. Pénz = a vállalatok betétje + készpénze; jegybankpénz = a jegybank forrásai a devizatartalék mellett.');
    let k = 0;
    const nav = document.createElement('div'); nav.className = 'stepnav';
    const prev = document.createElement('button'); prev.className = 'btn'; prev.textContent = '◀ Előző';
    const next = document.createElement('button'); next.className = 'btn on'; next.textContent = 'Következő ▶';
    const reset = document.createElement('button'); reset.className = 'btn'; reset.textContent = 'Elölről';
    const lab = document.createElement('span'); lab.className = 'st-t';
    nav.append(prev, next, reset, lab); f.ctr.appendChild(nav);
    prev.addEventListener('click', () => { if (k > 0) { k--; upd(); } }); next.addEventListener('click', () => { if (k < STEPS.length - 1) { k++; upd(); } }); reset.addEventListener('click', () => { k = 0; upd(); });
    const fmt = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
    function state(upto) {
      const st = ENT.map(e => ({ ...e, A: { ...e.A }, L: { ...e.L } }));
      for (let i = 1; i <= upto; i++) STEPS[i].m.forEach(([id, side, item, v]) => { st.find(e => e.id === id)[side][item] += v; });
      return st;
    }
    function upd() {
      const st = state(k), chg = new Set(STEPS[k].m.map(([id, side, item]) => id + side + item));
      const col = (e, side) => Object.entries(e[side]).map(([it, v]) => `<div class="it${chg.has(e.id + side + it) ? ' chg' : ''}${v === 0 && !chg.has(e.id + side + it) ? ' zero' : ''}"><span>${it}</span><b>${v}</b></div>`).join('');
      const sum = o => Object.values(o).reduce((a, v) => a + v, 0);
      f.plot.innerHTML = `<div class="steptext"><b>${STEPS[k].t}.</b> ${STEPS[k].d}</div><div class="tacc-grid">${st.map(e => `<div class="tacc ${e.cls}"><h5>${e.name}</h5><div class="hd"><span>Eszközök</span><span>Források</span></div><div class="cols"><div>${col(e, 'A')}</div><div>${col(e, 'L')}</div></div><div class="sum"><span>${sum(e.A)}</span><span>${sum(e.L)}</span></div></div>`).join('')}</div>`;
      const V1 = st[0], V2 = st[4], JB = st[2];
      const M = V1.A['Betét (Bank1)'] + V2.A['Betét (Bank2)'] + V2.A['Készpénz'], M0 = JB.L['Bank1 számlája'] + JB.L['Bank2 számlája'] + JB.L['Készpénz'];
      const M_prev = (() => { if (k === 0) return M; const p = state(k - 1); return p[0].A['Betét (Bank1)'] + p[4].A['Betét (Bank2)'] + p[4].A['Készpénz']; })();
      lab.textContent = `${k}. / ${STEPS.length - 1}. lépés`;
      f.out.innerHTML = `<span>Pénz a gazdaságban: <b>${M}</b>${M !== M_prev ? ` (${fmt(M - M_prev)})` : ''}</span><span>Jegybankpénz: <b>${M0}</b></span><span>${st.every(e => sum(e.A) === sum(e.L)) ? 'Minden mérleg egyensúlyban ✓' : 'Valamelyik mérleg nincs egyensúlyban!'}</span>`;
      const byEnt = {}; STEPS[k].m.forEach(([id, side, item, v]) => { (byEnt[id] = byEnt[id] || []).push(`${item} ${fmt(v)} (${side === 'A' ? 'eszköz' : 'forrás'})`); });
      explain(f.calc, 'A lépés könyvelési tételei', k === 0 ? [['Válaszd a „Következő” gombot az első tranzakcióhoz.', null]] :
        Object.entries(byEnt).map(([id, items]) => [`<b>${ENT.find(e => e.id === id).name}:</b> ${items.join('; ')}`, null]).concat([[`Ellenőrzés: minden érintett mérlegben az eszközök és a források változásának összege egyenlő. A pénzmennyiség ${M === M_prev ? 'nem változott' : (M > M_prev ? `${M - M_prev}-vel nőtt (pénzteremtés)` : `${M_prev - M}-vel csökkent (pénzmegsemmisülés)`)}.`, null]]));
      prev.disabled = k === 0; next.disabled = k === STEPS.length - 1;
    }
    upd();
  }

  // ---------- 4. Pénzmultiplikátor ----------
  function vizMult(root) {
    const f = frame(root, 'Pénzmultiplikátor: egy kiszámolható arány', 'A tág multiplikátor a tartalékarány függvényében, a beállított készpénz/betét aránynál.');
    const c = slider(f.ctr, { label: 'Készpénz/betét c', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const sd = slider(f.ctr, { label: 'Látra szóló/összes betét sd', min: 0.1, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Tartalékarány r', min: 0.01, max: 0.3, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const m1 = (c.value + sd.value) / (c.value + r.value), m2 = (c.value + 1) / (c.value + r.value);
      const xs = Array.from({ length: 60 }, (_, i) => 0.01 + i * 0.29 / 59);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [0, 0.3], label: 'Tartalékarány r', format: p0 },
        y: { domain: [0, Math.max(10, m2 * 1.1)], label: 'Multiplikátor', format: n1 },
        legend: [{ label: 'm₂ (tág)', color: C1 }, { label: 'm₁ (szűk)', color: C2 }],
        series: [{ type: 'line', data: xs.map(x => [x, (c.value + 1) / (c.value + x)]), color: C1, width: 2.5, name: 'm₂' }, { type: 'line', data: xs.map(x => [x, (c.value + sd.value) / (c.value + x)]), color: C2, width: 2.5, name: 'm₁' },
          { type: 'points', data: [[r.value, m2]], color: C1, r: 6, name: 'm₂ most' }, { type: 'points', data: [[r.value, m1]], color: C2, r: 6, name: 'm₁ most' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>r = ${p1(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>m₁ = <b>${n2(m1)}</b></span><span>m₂ = <b>${n2(m2)}</b></span><span>100 jegybankpénzre ${n0(100 * m2)} tág pénz jut</span>`;
      explain(f.calc, null, [
        ['A szűk multiplikátor: a készpénz és a látra szóló betétek összege a jegybankpénzhez képest, mindent a betétekhez viszonyítva:', String.raw`m_1 = \frac{c + sd}{c + r} = \frac{${F(c.value)} + ${F(sd.value)}}{${F(c.value)} + ${F(r.value, 3)}} = ${F(m1)}`],
        ['A tág multiplikátor: itt az összes betét számít, ezért a számlálóban 1 áll:', String.raw`m_2 = \frac{c + 1}{c + r} = \frac{${F(c.value)} + 1}{${F(c.value)} + ${F(r.value, 3)}} = ${F(m2)}`],
        ['Miért nem ok-okozati? A tartalékarány r = kötelező + szabad tartalék. Ha a jegybank emeli a kötelezőt, a bank a szabad tartalékát csökkentheti, és r nem változik. A bank pedig csak akkor hitelez többet, ha van hitelképes kereslet. Az arány utólag mindig kiszámolható, de nem „gépezet”.', null],
        ['Ha az emberek több készpénzt tartanak (válságban, ünnepek előtt), c nő, és mindkét multiplikátor csökken: ugyanannyi jegybankpénz mellett kevesebb betét jut.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Hitelárazás ----------
  function vizPrice(root) {
    const f = frame(root, 'A nullszaldós hitelkamat', 'Alapbeállítás: az előadás példája (betét 100, 1% kamat, hitel 100, 3% várható veszteség, fix költség 2).');
    const rb = slider(f.ctr, { label: 'Betéti kamat', min: 0, max: 0.08, step: 0.0025, value: 0.01, format: p2 }, upd);
    const loss = slider(f.ctr, { label: 'Várható hitelveszteség', min: 0, max: 0.15, step: 0.0025, value: 0.03, format: p1 }, upd);
    const fix = slider(f.ctr, { label: 'Fix költség', min: 0, max: 6, step: 0.1, value: 2, format: n1 }, upd);
    const eq = slider(f.ctr, { label: 'Saját tőke (a 100 hitelből)', min: 0, max: 30, step: 1, value: 0, format: n0 }, upd);
    const roe = slider(f.ctr, { label: 'Tőke elvárt hozama', min: 0, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const H = 100;
    const req = (l) => (rb.value * (H - eq.value) + fix.value + l * H + roe.value * eq.value) / ((1 - l) * H);
    function upd() {
      const R = req(loss.value), xs = Array.from({ length: 61 }, (_, i) => i * 0.15 / 60);
      draw(f.plot, {
        width: 520, height: 300,
        x: { domain: [0, 0.15], label: 'Várható hitelveszteség', format: p0 },
        y: { domain: [0, Math.max(0.12, req(0.15) * 1.05)], label: 'Szükséges hitelkamat', format: p0 },
        series: [{ type: 'line', data: xs.map(x => [x, req(x)]), color: C1, width: 2.5, name: 'Szükséges kamat' }, { type: 'points', data: [[loss.value, R]], color: C2, r: 6, name: 'Most' }],
        tooltip: (p) => `veszteség ${p1(p[0])}<br>kamat ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>Szükséges hitelkamat: <b>${p2(R)}</b></span><span>Kamatrés: ${p2(R - rb.value)}</span>`;
      const B = H - eq.value;
      explain(f.calc, null, [
        ['Bevétel: csak a ténylegesen visszafizetett hitelek után jön kamat.', String.raw`\text{Bevétel} = R\cdot(1 - ${F(loss.value, 3)})\cdot ${H} = R\cdot ${F((1 - loss.value) * H, 1)}`],
        [`Kiadás: betéti kamat a ${B} betétre, fix költség, a várható hitelveszteség${eq.value > 0 ? ', és a tulajdonosok elvárt hozama a saját tőkére' : ''}.`, String.raw`\text{Kiadás} = ${F(rb.value, 4)}\cdot ${B} + ${F(fix.value, 1)} + ${F(loss.value, 3)}\cdot ${H}${eq.value > 0 ? ` + ${F(roe.value)}\\cdot ${eq.value}` : ''} = ${F(R * (1 - loss.value) * H, 3)}`],
        ['A nullszaldós kamat: a bevétel fedezze a kiadást.', String.raw`R \ge \frac{${F(R * (1 - loss.value) * H, 3)}}{${F((1 - loss.value) * H, 1)}} = ${Pc(R)}`],
        ['Figyeld meg: a várható veszteség kétszer hat (kiadás is, és kevesebb hitel után jön kamat), ezért a szükséges kamat gyorsabban nő, mint a veszteségi ráta. A saját tőke drágább forrás a betétnél, ezért a tőkekövetelmény is növeli a hitelkamatot.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Flow of funds lépésenként ----------
  const COLS = ['Magánszektor', 'Állam', 'Külföld', 'Bankszektor'];
  const ROWS = ['Finanszírozási egyenleg', 'Pénz', 'Bankhitel', 'Állampapír', 'Nemzetközi tőke', 'Nemzetközi tartalék'];
  const FOF = [ // cells: [sor, oszlop, a cella értéke ettől a lépéstől]
    { t: 'Adott adatok', d: 'A magánszektor egyenlege −50 (többlet), a külföldé −70 (többlet). A magánszektor pénze 140-nel nőtt: ez a bankszektor tartozása (−140).', cells: [[0, 0, -50], [0, 2, -70], [1, 0, 140], [1, 3, -140]] },
    { t: 'Az állam 20 egység bankhitelt vett fel', d: 'Az állam finanszírozást kap (−20), a bankszektor nyújt (+20).', cells: [[2, 1, -20], [2, 3, 20]] },
    { t: 'Az állam 100 egység nemzetközi hitelt vett fel', d: 'Az állam −100, a külföld +100 a nemzetközi tőke sorában.', cells: [[4, 1, -100], [4, 2, 100]] },
    { t: 'A bankszektor 20 nemzetközi hitelt fizetett vissza, tartalékai 20-szal nőttek', d: 'A visszafizetés a bankszektornak „finanszírozásnyújtás” (+20, a tartozása csökken), a külföldnek −20, így a külföld nemzetközi tőke cellája 100 − 20 = 80. A tartaléknövekedés a bankszektor eszköze (+20), a külföldé −20.', cells: [[4, 3, 20], [4, 2, 80], [5, 3, 20], [5, 2, -20]] },
    { t: 'Állampapír: az állam oszlopa', d: 'Állampapír-kibocsátásról nincs információ, ezért a sor minden cellája 0. Az állam oszlopában így: egyenleg + 0 (pénz) − 20 (bankhitel) + 0 − 100 (nemzetközi tőke) = 0, tehát az állam egyenlege +120: 120 egység hiány.', cells: [[3, 0, 0], [3, 1, 0], [3, 2, 0], [3, 3, 0], [0, 1, 120]] },
    { t: 'A bankszektor és a külföld egyenlege', d: 'Az egyenlegek sora összesen nulla: −50 + 120 − 70 + x = 0, tehát a bankszektor egyenlege 0. A külföld oszlopa: −70 + nemzetközi tőke − 20 = 0, ezért a külföld a nemzetközi tőke sorban összesen +90. Ebből 100 az állam hitele, −20 a bank visszafizetése, a maradék +10 csak a magánszektornak nyújtott hitel lehet.', cells: [[0, 3, 0], [4, 2, 90]] },
    { t: 'A magánszektor nemzetközi tőkéje és bankhitele', d: 'A nemzetközi tőke sora: magán − 100 + 90 + 20 = 0, tehát a magánszektor −10: 10 egység nemzetközi hitelt vett fel. A magánszektor oszlopa: −50 + 140 + bankhitel + 0 − 10 = 0, ezért bankhitel = −80. A bankszektor bankhitele így 20 + 80 = 100.', cells: [[4, 0, -10], [2, 0, -80], [2, 3, 100]] },
  ];
  function vizFoF(root) {
    const f = frame(root, 'Pénzáramlási mátrix kitöltése', 'Előjel: egyenleg = kiadás − bevétel (+ hiány); eszközsorok: + = finanszírozást nyújt, − = finanszírozást kap.');
    let k = 0;
    const nav = document.createElement('div'); nav.className = 'stepnav';
    const prev = document.createElement('button'); prev.className = 'btn'; prev.textContent = '◀ Előző';
    const next = document.createElement('button'); next.className = 'btn on'; next.textContent = 'Következő ▶';
    const lab = document.createElement('span'); lab.className = 'st-t';
    nav.append(prev, next, lab); f.ctr.appendChild(nav);
    prev.addEventListener('click', () => { if (k > 0) { k--; upd(); } }); next.addEventListener('click', () => { if (k < FOF.length - 1) { k++; upd(); } });
    function upd() {
      // Szerkezetileg üres cellák (állam és külföld nem tart hazai pénzt, a külföld nem vesz fel hazai bankhitelt; tartalékot csak a bankszektor és a külföld mozgat): „—”, értékük 0.
      const NA = new Set(['1-1', '1-2', '2-2', '5-0', '5-1']);
      const M = ROWS.map((_, r) => COLS.map((_, c) => NA.has(r + '-' + c) ? 0 : null)), fresh = new Set();
      for (let i = 0; i <= k; i++) FOF[i].cells.forEach(([r, c, v]) => {
        M[r][c] = v; // minden lépés a cella aktuális értékét adja meg
        if (i === k) fresh.add(r + '-' + c);
      });
      const fmt = v => v === null ? '·' : (v > 0 ? '+' + v : v === 0 ? '0' : '−' + Math.abs(v));
      const colSum = COLS.map((_, c) => M.every(row => row[c] !== null) ? M.reduce((a, row) => a + row[c], 0) : null);
      f.plot.innerHTML = `<div class="steptext"><b>${k}. ${FOF[k].t}.</b> ${FOF[k].d}</div><div class="fofwrap"><table class="fof"><tr><th></th>${COLS.map(c => `<th>${c}</th>`).join('')}<th>Sor összege</th></tr>
        ${ROWS.map((rn, r) => `<tr class="${r === 0 ? 'fb' : ''}"><td>${rn}</td>${COLS.map((_, c) => `<td class="${fresh.has(r + '-' + c) ? 'new' : (M[r][c] === null || NA.has(r + '-' + c) ? 'emp' : '')}">${NA.has(r + '-' + c) ? '—' : fmt(M[r][c])}</td>`).join('')}<td>${M[r].every(v => v !== null) ? fmt(M[r].reduce((a, v) => a + v, 0)) : '·'}</td></tr>`).join('')}
        <tr class="tot"><td>Oszlop összege</td>${colSum.map(v => `<td>${v === null ? '·' : fmt(v)}</td>`).join('')}<td></td></tr></table></div>`;
      lab.textContent = `${k}. / ${FOF.length - 1}. lépés`;
      f.out.innerHTML = k === FOF.length - 1 ? '<span>Minden sor és oszlop összege 0 ✓</span><span>A pénzteremtés: 140 = 100 (bankhitel) + 20 (tartalék) + 20 (nemzetközi tőke)</span>' : '<span>Lépj tovább a kitöltéshez.</span>';
      explain(f.calc, null, k < FOF.length - 1 ? [['Két szabály vezet végig: minden oszlop összege nulla (egy szektor egyenlegét valamilyen eszköz finanszírozza), és minden sor összege nulla (amit valaki nyújt, azt más kapja).', null]] : [
        ['A bankszektor oszlopa a pénzteremtés alapegyenlete: a pénz (a bank tartozása) annyival nőtt, amennyivel a bank eszközei.', String.raw`\underbrace{140}_{\Delta\text{Pénz}} = \underbrace{100}_{\Delta\text{Bankhitel}} + \underbrace{20}_{\Delta\text{Tartalék}} + \underbrace{20}_{\text{külföldi tartozás csökkenése}}`],
        ['Állítások a mátrixról: az állam 120 egység hiányt mutat; a hazai gazdaság (magán + állam + bank) együtt 70 egység hiányt, amit a külföld finanszíroz (a külföld 70 egység többlete a folyó fizetési mérleg hiánya). A magánszektor 10 egység nemzetközi hitelt vett fel, és 80 egység bankhitelt.', null],
      ]);
      prev.disabled = k === 0; next.disabled = k === FOF.length - 1;
    }
    upd();
  }

  KT.topics['bnp/penz'] = {
    glossary: {
      defs: { m1: ['m₁', 'Szűk pénzmultiplikátor: M1/M0.'], m2: ['m₂', 'Tág pénzmultiplikátor: M2/M0.'], c: ['c', 'Készpénz/betét arány.'], sd: ['sd', 'Látra szóló betét / összes betét.'], r: ['r', 'Tartalék/betét arány (kötelező + szabad).'],
        R: ['R', 'A bankok tartaléka (jegybanki számlapénz és pénztári készpénz), illetve a hitelkamat a hitelárazásnál.'], C: ['C', 'Bankrendszeren kívüli készpénz.'], SD: ['SD', 'Látra szóló betétek.'], D: ['D', 'Összes betét.'] },
      symbols: [[String.raw`m_1`, 'm1'], [String.raw`m_2`, 'm2'], [String.raw`(?<![A-Za-z\\{])sd(?![A-Za-z_])`, 'sd'], [String.raw`(?<![A-Za-z\\{])SD(?![A-Za-z_])`, 'SD']],
      terms: [
        ['jegybankpénz', 'Jegybankpénz (M0)', 'Készpénz és a bankok jegybanki számlapénze; a jegybank tartozása.'],
        ['bankpénz', 'Bankpénz', 'A kereskedelmi banki betét; a bank tartozása az ügyfélnek.'],
        ['pénzteremtés', 'Pénzteremtés', 'Új betét keletkezése, amikor a bank hitelt nyújt vagy eszközt vásárol számlajóváírással.'],
        ['kvázipénz', 'Kvázipénz', 'Lekötött betét: nem fizetőeszköz, de kis költséggel azzá tehető.'],
        ['finanszírozási egyenleg', 'Finanszírozási egyenleg', 'Kiadás − bevétel; pozitív = hiány, negatív = többlet.'],
        ['likviditási tartalék', 'Likviditási tartalék', 'Jegybankpénz (és könnyen eladható eszköz), amellyel a bank a kiáramló fizetéseket teljesíti.'],
        ['kétszintű bankrendszer', 'Kétszintű bankrendszer', 'A jegybank és a kereskedelmi bankok szétválasztott rendszere (Magyarországon 1987 óta).'],
        ['monetáris mérleg', 'Monetáris mérleg', 'A jegybank és a kereskedelmi bankok konszolidált mérlege; forrásoldala a gazdaság pénzmennyisége.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizTx(c.querySelector('#viz-tx')); vizMult(c.querySelector('#viz-mult')); vizPrice(c.querySelector('#viz-price')); vizFoF(c.querySelector('#viz-fof'));
      wireJumps(c);
    },
  };
})();
