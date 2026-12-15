/* BNP · Hozamok: befektetési együttható, egyszerű, effektív és loghozam, évesítés, diszkontálás, átlagolás
   Források: BNP tárgykiírás (Száz: AKE 1–2), 3. gyakorlat (G(lin), G(eff), G(log), diszkontfaktorok). */
(function () {
  const { draw, slider, pct, num, rng, normal, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3), n4 = num(4);

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Árfolyamok, kamatlábak, elszámolások</p>
  <h1>Hozamok: ugyanaz a növekedés háromféle nyelven</h1>
  <p class="hero-lead">Egy befektetés értéke $G$-szeresére nő. Ezt a számot háromféleképpen fordíthatjuk le egy éves „százalékra”, és a három szám csak akkor egyezik, ha mindig tudjuk, melyik konvencióban beszélünk.</p>
  <div class="hero-formula">$$G = \htmlClass{c-rf}{1 + r_{\text{lin}}\,t} = \htmlClass{c-beta}{(1+r)^{t}} = \htmlClass{c-prem}{e^{\,y\,t}}$$
    <div class="hero-legend">
      <span><i class="c-rf-bg"></i>egyszerű (lineáris) kamatozás</span>
      <span><i class="c-beta-bg"></i>effektív (kamatos kamat) hozam</span>
      <span><i class="c-prem-bg"></i>folytonos, azaz loghozam</span>
    </div>
  </div>
  <ol class="story">
    <li><a href="#hoz-g"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="34" width="26" height="24" rx="3" fill="currentColor" opacity=".5"/><rect x="78" y="10" width="26" height="48" rx="3" fill="currentColor"/><path d="M46 40 L70 22" stroke="var(--hero-accent)" stroke-width="3"/><path d="M62 20 L72 21 L68 30" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg>
      <b>1. Befektetési együttható</b><span>Hányszorosára nőtt a pénz?</span></a></li>
    <li><a href="#hoz-harom"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 L112 30" stroke="currentColor" stroke-width="2.5" opacity=".6"/><path d="M8 54 C 50 46, 80 30, 112 12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 54 C 50 44, 82 26, 112 6" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg>
      <b>2. Három konvenció</b><span>Lineáris, effektív és log</span></a></li>
    <li><a href="#hoz-diszkont"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 10 C 40 30, 70 42, 112 50" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="8" cy="10" r="5" fill="var(--hero-accent)"/><circle cx="112" cy="50" r="5" fill="currentColor"/></svg>
      <b>3. Diszkontálás</b><span>A jövőbeli pénz mai értéke</span></a></li>
    <li><a href="#hoz-atlag"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="16" y="14" width="22" height="44" rx="3" fill="currentColor"/><rect x="50" y="24" width="22" height="34" rx="3" fill="var(--hero-accent)"/><rect x="84" y="30" width="22" height="28" rx="3" fill="currentColor" opacity=".5"/></svg>
      <b>4. Átlagolás</b><span>Miért kevesebb a geometriai átlag?</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#hoz-elmelet">Elmélet</a><a href="#hoz-g">Együttható</a><a href="#hoz-harom">Konvenciók</a><a href="#hoz-atvalt">Átváltás</a><a href="#hoz-gyakori">Gyakoribb kamatozás</a>
  <a href="#hoz-diszkont">Diszkontálás</a><a href="#hoz-additiv">Összeadhatóság</a><a href="#hoz-atlag">Átlagok</a><a href="#hoz-real">Reálhozam</a>
  <a href="#hoz-cf">Pénzáramlások</a><a href="#hoz-hibak">Hibák</a><a href="#hoz-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="hoz-elmelet">
<h2><span class="num">0</span>Elméleti háttér: miért ér többet a mai forint?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Hozam</b><i>return</i><p>Megmutatja, hogy egy befektetés értéke egy adott időszak alatt mennyivel nőtt a kiinduló értékhez képest. A hozam tehát egy arány, nem egy forintösszeg: 10 000 Ft-on 1 000 Ft nyereség ugyanakkora hozam, mint 1 millión 100 000 Ft.</p></div>
  <div><b>Kamatláb és hozam</b><i>interest rate vs. return</i><p>A kamatláb előre <i>megígért</i> díj a pénz kölcsönadásáért (betét, kötvény). A hozam az, amit ténylegesen elérünk, és részvényeknél előre nem is ismert. Ebben a fejezetben a két szót sokszor felcserélhetően használjuk, mert biztos pénzáramlásokkal számolunk.</p></div>
  <div><b>Kamatjóváírás (tőkésítés)</b><i>compounding</i><p>Az a pillanat, amikor a kamatot hozzáadják a tőkéhez, és onnantól az is kamatozik. Ha évente egyszer írják jóvá, a második évben már a kamat is kamatot hoz. Minél gyakoribb a jóváírás, annál több ilyen „kamat a kamatra” halmozódik fel.</p></div>
  <div><b>Konvenció</b><i>convention</i><p>Piaci megállapodás arról, hogyan fordítjuk le a növekedést egy éves százalékra, és hogyan mérjük az időt. Ugyanazt a befektetést különböző konvenciókban különböző számok írják le, ezért egy százalék csak a konvencióval együtt értelmes. Részletesen <a href="#hoz-harom">a 2. részben</a>.</p></div>
  <div><b>Évesítés</b><i>annualisation</i><p>Egy nem egyéves időszak hozamának átszámítása éves szintre, hogy különböző hosszú befektetéseket össze lehessen hasonlítani. Egy negyedéves 2% és egy kétéves 21% csak évesítve vethető össze, és az évesítés eredménye is konvenciótól függ.</p></div>
  <div><b>Jelenérték és diszkontálás</b><i>present value, discounting</i><p>A jövőben esedékes pénz mai értéke. Úgy kapjuk, hogy a jövőbeli összeget visszafelé „kamatoztatjuk”, azaz elosztjuk a befektetési együtthatóval. A diszkontálás a kamatozás fordítottja: az mondja meg, mennyit kellene ma befektetni, hogy a jövőben éppen az adott összeg legyen.</p></div>
  <div><b>Nominális és reál</b><i>nominal vs. real</i><p>A nominális hozam forintban méri a növekedést, a reálhozam vásárlóerőben, vagyis az inflációval korrigálva. Ha a pénz 5%-ot kamatozik, de az árak 5%-kal nőnek, a nominális hozam 5%, a reálhozam nulla.</p></div>
</div>
<h3>Egy kis történet</h3>
<p>A kamatos kamat ősrégi: már a mezopotámiai agyagtáblákon is vannak feladatok arról, mennyi idő alatt duplázódik meg egy kölcsön. A modern matematikai keret a 17. században kezdődik. <b>Jacob Bernoulli</b> 1683-ban azt kérdezte: ha egy évi 100%-os kamatot nem egyszer, hanem félévente, negyedévente, havonta, végül minden pillanatban jóváírnak, akkor a pénz vajon a végtelenségig nő? Kiderült, hogy nem: az $(1 + 1/m)^m$ sorozat egy határértékhez tart, ez a <b>2,71828…</b> szám, amelyet később <b>Leonhard Euler</b> jelölt $e$-vel. A loghozam és a folytonos kamatozás tehát szó szerint a kamatszámításból született. A nominális és a reálkamat megkülönböztetését <b>Irving Fisher</b> tette a közgazdaságtan alapjává (<i>The Theory of Interest</i>, 1930).</p>

<h3>A pénz időértéke</h3>
<p>Egy mai forint több, mint egy jövőbeli forint, és ennek három független oka van. Az első a <b>türelmetlenség</b>: az emberek a mai fogyasztást előnyben részesítik a későbbivel szemben, ezért a halasztásért kárpótlást várnak. A második a <b>lehetőségköltség</b>: a mai forintot be lehet fektetni, így a jövőben már több lesz belőle; aki ma nem kapja meg, az ettől a hozamtól esik el. A harmadik az <b>infláció</b>: a jövőbeli forint kevesebb jószágot vásárol. (A kockázat egy negyedik ok, de azt a CAPM és a kockázati prémium külön kezeli; ebben a fejezetben a pénzáramlások biztosak.) A kamatláb az az „árfolyam”, amely a mai és a jövőbeli pénzt egymásra váltja: $G(t)$ megmondja, hány jövőbeli forint ér egy mait, a diszkontfaktor $P(t) = 1/G(t)$ pedig fordítva.</p>

<h3>Honnan jönnek a képletek?</h3>
<p>Mindhárom konvenció egyetlen kérdésre ad más választ: <i>mi kamatozik?</i></p>
<div class="tiles">
  <div class="tile t1"><b>Csak a tőke kamatozik</b><p>Minden évben ugyanannyi, $V_0\,r$ kamat jár, a kamat pedig kifizetésre kerül, nem fektetik újra. Évenként összeadva $V_0(1 + rt)$, ez az <strong>egyszerű kamat</strong>.</p></div>
  <div class="tile t2"><b>A kamat is kamatozik, évente</b><p>Az év végén a kamatot hozzáadják a tőkéhez, így a következő évben már a nagyobb összeg kamatozik: $V_{k+1} = V_k(1+r)$. Ez $t$ év után $(1+r)^t$, ez az <strong>effektív hozam</strong>.</p></div>
  <div class="tile t3"><b>A kamat azonnal kamatozik</b><p>Ha a jóváírás folyamatos, a vagyon növekedési üteme mindig arányos a vagyonnal: $dV/dt = y\,V$. Ennek a megoldása $V_0 e^{yt}$, ez a <strong>loghozam</strong>.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért éppen e a határérték?</summary>
<p>Évi $m$-szeri jóváírásnál egy év alatt a befektetési együttható $(1 + y/m)^m$. Vegyük a logaritmusát, és használjuk a $\ln(1+x) = x - x^2/2 + x^3/3 - \dots$ sorfejtést kis $x = y/m$-re:</p>
$$\ln\Big(1 + \frac{y}{m}\Big)^m = m\,\ln\Big(1 + \frac{y}{m}\Big) = m\Big(\frac{y}{m} - \frac{y^2}{2m^2} + \dots\Big) = y - \frac{y^2}{2m} + \dots$$
<p>Ha $m \to \infty$, minden tag eltűnik az elsőn kívül, tehát a logaritmus $y$-hoz tart, maga az együttható pedig $e^{y}$-hoz. Ebből két dolog is következik. Egyrészt a gyakoribb jóváírás egyre kisebb többletet ad (a $y^2/(2m)$ tag gyorsan csökken), ezért van felső korlát. Másrészt a differenciálegyenletes megfogalmazás ugyanezt adja: a $dV/V = y\,dt$ egyenletet integrálva $\ln V_t - \ln V_0 = y\,t$, azaz $V_t = V_0 e^{yt}$.</p>
</details>

<h3>Miért szeretik a modellek a loghozamot?</h3>
<p>A loghozamnak három kényelmes tulajdonsága van, és mindhárom a logaritmus azonosságaiból következik. Először is <b>időben összeadódik</b>: mivel a befektetési együtthatók szorzódnak, a logaritmusuk összeadódik, és összegekkel sokkal könnyebb számolni, mint szorzatokkal. Másodszor a sok kis, független loghozam összege a centrális határeloszlás-tétel miatt közelítőleg <b>normális eloszlású</b>; ebből jön a BSM-modell lognormális árfolyam-feltevése. Harmadszor a loghozam értelmezési tartománya a teljes számegyenes, míg az effektív hozam nem lehet −100% alatt; a normális eloszlás tehát csak a loghozamra lehet egyáltalán értelmes modell.</p>
<details class="derive"><summary>Levezetés: honnan jön a σ²/2 a számtani és a mértani átlag között?</summary>
<p>Tegyük fel, hogy az éves loghozam $y \sim N(\mu, \sigma^2)$. A hosszú távon ténylegesen elért növekedést a loghozam átlaga, $\mu$ határozza meg, tehát a mértani átlag $\bar r_G = e^{\mu} - 1$. Egyetlen év <i>várható</i> befektetési együtthatója viszont a lognormális eloszlás várható értéke:</p>
$$E\big[e^{y}\big] = e^{\mu + \sigma^2/2} \quad\Rightarrow\quad 1 + \bar r_A = (1 + \bar r_G)\,e^{\sigma^2/2}$$
<p>Logaritmust véve és kis értékekre közelítve: $\ln(1+\bar r_A) \approx \ln(1+\bar r_G) + \sigma^2/2$, ebből $\bar r_G \approx \bar r_A - \sigma^2/2$. A különbség oka a <b>Jensen-egyenlőtlenség</b>: az exponenciális függvény konvex, ezért a felfelé és lefelé ugyanakkora kilengések átlagban többet adnak a várható értékhez, mint amennyit a tipikus pályához. A számtani átlag tehát egy év várható hozamát becsli jól, a mértani átlag a hosszú távon ténylegesen elért növekedést.</p>
</details>

<h3>A fejezet feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A pénzáramlások biztosak.</b> Feltesszük, hogy a betét vagy a kötvény pontosan a megígért összegeket fizeti, a megígért időpontokban. Erre azért van szükség, mert így a diszkontráta tisztán a pénz időértékét méri. Ha a kifizetés bizonytalan (csődkockázat), akkor a hozamba kockázati prémium is beépül, és a diszkontfaktor már nem egy elemi kötvény ára.</p>
<p><b>2. A kamatot ugyanazon a rátán lehet újrabefektetni.</b> Az effektív és a loghozam képlete azt feltételezi, hogy a jóváírt kamat ugyanazon a $r$-en (vagy $y$-on) kamatozik tovább. Ez teszi a $(1+r)^t$ szorzatot lehetővé. Ha az újrabefektetési ráta változik, a tényleges végső vagyon eltér, és ezt a kötvényeknél újrabefektetési kockázatnak hívjuk.</p>
<p><b>3. Nincsenek tranzakciós költségek és adók.</b> A számítások szerint a pénz súrlódás nélkül mozgatható, és a teljes kamat a befektetőé. Adó esetén a nettó hozam kisebb, és a különböző konvenciókban más-más módon számít (például a kamatot évente adóztatják, akkor is, ha nem veszik ki).</p>
<p><b>4. A kamatláb a vizsgált időszakban állandó, vagy ismert.</b> Egy egyszerű képlet, mint a $(1+r)^t$, egyetlen rátát használ minden évre. Ha a ráta évről évre más, akkor a befektetési együttható az évenkénti együtthatók szorzata, és a futamidőnként eltérő rátákból lesz a <a href="#/bnp/hozamgorbe">hozamgörbe</a>.</p>
<p><b>5. A volatilitási veszteség képlete normális eloszlású loghozamot feltételez.</b> A $\bar r_G \approx \bar r_A - \sigma^2/2$ közelítés pontosan akkor igaz, ha a loghozamok normálisak, és a hozamok nem túl nagyok. Vastag szélű vagy ferde eloszlásnál a különbség nagyobb is lehet, de az irány (a mértani átlag kisebb) mindig igaz.</p>
</div>
</section>

<section class="sec" id="hoz-g">
<h2><span class="num">1</span>A befektetési együttható és a kamattömeg</h2>
<p>Minden hozamszámítás egyetlen számból indul ki: hányszorosára nőtt a befektetett összeg. Ez a <b>befektetési együttható</b>:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Befektetési együttható</span>$$G = \frac{V_T}{V_0}$$</div>
  <div class="fcard"><span class="flabel">Kamattömeg (a hozam forintban)</span>$$V_T - V_0 = V_0\,(G - 1)$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>$G$ nem függ a konvenciótól</b><p>Ha 100-ból 121 lett, akkor $G = 1{,}21$, akárhogy is számolunk. Ez a megfigyelt <strong>tény</strong>.</p></div>
  <div class="tile t2"><b>A „hozam %” már konvenció</b><p>Ugyanehhez a $G$-hez két év alatt 10,5% egyszerű, 10% effektív és 9,53% loghozam tartozik. Mindhárom <strong>helyes</strong>, csak más nyelven.</p></div>
</div>
<p>Osztalék vagy kupon esetén $V_T$ a periódus végi árat <i>és</i> a közben kapott kifizetéseket is tartalmazza (újrabefektetve). A kamattömeg az az összeg, amennyivel a vagyon nőtt: a $G-1$ a periódusra vonatkozó, nem évesített hozam.</p>
</section>

<section class="sec" id="hoz-harom">
<h2><span class="num">2</span>A három konvenció</h2>
<h3>Mi az a konvenció, és miért van belőle több?</h3>
<p>A konvenció szó szerint <b>megállapodás</b>. A hozamszámításban azt rögzíti, hogyan fordítjuk le a megfigyelt növekedést, a $G$ befektetési együtthatót egyetlen éves százalékos számra. A pénz viselkedése ettől nem változik: ha 100-ból két év alatt 121 lett, az tény. A kérdés csak az, milyen „nyelven” mondjuk ki. Jó analógia a hőmérséklet: 20 °C és 68 °F ugyanaz a meleg, csak két skálán. Ezért egy „10%-os hozam” önmagában nem teljes információ: hozzá kell tenni, hogy egyszerű, effektív vagy loghozamról van szó.</p>
<p>Egy konvenció két dolgot rögzít:</p>
<div class="tiles">
  <div class="tile t1"><b>1. A kamatozási szabályt</b><p>Hogyan kapjuk a rátából a befektetési együtthatót: lineárisan ($1 + rt$), évenkénti kamatos kamattal ($(1+r)^t$), évi $m$-szeri jóváírással, vagy folytonosan ($e^{yt}$).</p></div>
  <div class="tile t2"><b>2. Az idő mérését (napszámítás)</b><p>Hogyan lesz a napokból „év”: <strong>tényleges/360</strong> (a pénzpiacon gyakori), <strong>tényleges/365</strong>, <strong>30/360</strong> (minden hónap 30 napnak számít), vagy tényleges/tényleges. Ugyanaz a 90 napos betét 8%-on tényleges/360 szerint $100\cdot0{,}08\cdot90/360 = 2{,}00$, tényleges/365 szerint $1{,}97$ kamatot hoz.</p></div>
</div>
<p><b>Miért nem használ mindenki egyet?</b> Mert mindegyik másra jó. A lineáris a legegyszerűbb, és egy éven belül, ahol nincs közbenső jóváírás, pontosan azt írja le, ami történik. Az effektív hozam teszi összehasonlíthatóvá a különböző futamidejű és jóváírású termékeket, ezért a jogszabályok is ezt írják elő a lakossági termékekre. A loghozam a matematikában a legkényelmesebb, mert időben összeadódik. A piacok történetileg más-más konvenciót rögzítettek, és ezeket ma már a szerződések és a jegyzések is így használják.</p>
<table class="t"><tr><th>Konvenció</th><th>Hol találkozunk vele?</th><th>Miért ott?</th></tr>
<tr><td>Egyszerű (lineáris)</td><td>Rövid lejáratú pénzpiaci termékek, bankközi kamatlábak (pl. BUBOR), egy éven belüli betétek kamata</td><td>Egy periódusban egyszer fizetnek kamatot, nincs mit tőkésíteni; egyszerű számolni</td></tr>
<tr><td>Effektív (éves kamatos kamat)</td><td>Kötvények lejáratig számított hozama, EBKM a betéteknél, THM a hiteleknél</td><td>Összehasonlíthatóvá teszi a különböző futamidejű és jóváírású termékeket</td></tr>
<tr><td>Névleges, évi m-szeri jóváírással</td><td>„Évi 12% havi tőkésítéssel” típusú banki kamat, félévente kuponos kötvények hozama</td><td>Ez követi a tényleges jóváírási ütemet; az effektív hozamot ebből kell kiszámolni</td></tr>
<tr><td>Folytonos (log)</td><td>Elméleti modellek (BSM, kamatlábmodellek), idősorelemzés, kockázatkezelés</td><td>Időben összeadódik, és a normális eloszlással jól kezelhető</td></tr>
</table>
<p class="small">EBKM: egységesített betéti kamatláb mutató, THM: teljes hiteldíj mutató. Mindkettő effektív éves szám, éppen azért, hogy a különböző ajánlatok összevethetők legyenek.</p>
<h3>A három kamatozási szabály</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egyszerű (lineáris) kamatozás</span>$$G_{\text{lin}}(t) = 1 + r_{\text{lin}}\,t$$<p class="small">A kamat nem kamatozik. Rövid (egy éven belüli) betéteknél, pénzpiaci termékeknél használják.</p></div>
  <div class="fcard"><span class="flabel">Effektív (kamatos kamat)</span>$$G_{\text{eff}}(t) = (1+r)^{t}$$<p class="small">Évente egyszer jóváírt, újrabefektetett kamat. A „hozam” szó alapértelmezése.</p></div>
  <div class="fcard"><span class="flabel">Folytonos kamatozás, loghozam</span>$$G_{\log}(t) = e^{\,y\,t}$$<p class="small">Végtelen sűrűn jóváírt kamat. Matematikailag a legkényelmesebb, a modellek (BSM) ezt használják.</p></div>
</div>
<div class="callout"><b>Ugyanaz a szám, más növekedés:</b> ha mindhárom konvencióban 10%-ot írunk, egy év múlva a lineáris és az effektív még ugyanannyi (1,1), de a loghozam már $e^{0{,}1} = 1{,}1052$. Hosszabb távon a különbség gyorsan nő, rövidebb távon (t &lt; 1) a lineáris megelőzi az effektívet. Negatív hozamnál mindez fordítva van. Próbáld ki!</div>
<div class="viz" id="viz-g"></div>
</section>

<section class="sec" id="hoz-atvalt">
<h2><span class="num">3</span>Átváltás a konvenciók között</h2>
<p>Az átváltás mindig ugyanazon az elven működik: <b>tedd egyenlővé a két befektetési együtthatót</b> ugyanarra a $t$-re, és fejezd ki a keresett hozamot.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Effektív → log</span>$$(1+r)^t = e^{yt} \;\Rightarrow\; y = \ln(1+r)$$</div>
  <div class="fcard"><span class="flabel">Log → effektív</span>$$r = e^{y} - 1$$</div>
  <div class="fcard"><span class="flabel">Effektív → lineáris (t évre)</span>$$r_{\text{lin}} = \frac{(1+r)^t - 1}{t}$$</div>
  <div class="fcard"><span class="flabel">Lineáris → effektív (t évre)</span>$$r = (1 + r_{\text{lin}}\,t)^{1/t} - 1$$</div>
</div>
<div class="split">
  <div>
    <p>Az effektív és a loghozam közötti átváltás <b>nem függ a futamidőtől</b>, ezért egy vízszintes effektív hozamgörbe vízszintes loggörbét jelent (csak alacsonyabb szinten). A lineáris hozam viszont $t$-től függ: ugyanahhoz az effektív hozamhoz minden futamidőre más lineáris hozam tartozik.</p>
    <p>Kis hozamoknál $\ln(1+r) \approx r - r^2/2$, tehát a loghozam mindig kicsit kisebb az effektívnél (pozitív $r$-nél), és a különbség nagyjából a hozam négyzetének fele.</p>
  </div>
  <div class="viz" id="viz-conv"></div>
</div>
</section>

<section class="sec" id="hoz-gyakori">
<h2><span class="num">4</span>Gyakoribb kamatjóváírás és évesítés</h2>
<p>A bankok gyakran <b>névleges éves kamatlábat</b> (APR) adnak meg, amit évente $m$-szer, $m$-ed részenként írnak jóvá. A valódi éves növekedést az effektív hozam (EAR) mutatja:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Évi m-szeri jóváírás</span>$$1 + r = \Big(1 + \frac{r_{\text{névl}}}{m}\Big)^{m}$$</div>
  <div class="fcard"><span class="flabel">Határesetben folytonos</span>$$\lim_{m\to\infty}\Big(1 + \frac{y}{m}\Big)^{m} = e^{y}$$</div>
</div>
<p>Vagyis <b>a loghozam nem más, mint a végtelen sűrűn jóváírt névleges kamatláb</b>. Minél gyakoribb a jóváírás, annál nagyobb az effektív hozam, de egy korláton túl nem nő: ez a korlát $e^{y}-1$.</p>
<div class="viz" id="viz-freq"></div>
<details class="derive"><summary>Évesítés: rövidebb és hosszabb periódusok</summary>
<p>Egy $\tau$ évnyi periódus $G_\tau$ befektetési együtthatójából az éves hozam a három konvencióban:</p>
$$r = G_\tau^{1/\tau} - 1, \qquad y = \frac{\ln G_\tau}{\tau}, \qquad r_{\text{lin}} = \frac{G_\tau - 1}{\tau}$$
<p>Például egy negyedéves ($\tau = 0{,}25$) 2%-os hozam évesítve: effektív $1{,}02^4 - 1 = 8{,}24\%$, log $4\ln 1{,}02 = 7{,}92\%$, lineáris $8\%$.</p>
</details>
</section>

<section class="sec" id="hoz-diszkont">
<h2><span class="num">5</span>Diszkontálás: a jövőbeli pénz mai értéke</h2>
<p>A diszkontfaktor a befektetési együttható reciproka: megmutatja, mennyit ér ma egy $t$ év múlva esedékes 1 forint.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Diszkontfaktor</span>$$P(t) = \frac{1}{G(t)} = (1+r)^{-t} = e^{-yt}$$</div>
  <div class="fcard"><span class="flabel">Jelenérték</span>$$PV = \sum_{k} CF_{t_k}\,P(t_k)$$</div>
</div>
<div class="split">
  <div>
    <p>A diszkontfaktor egy <b>elemi (zérókupon) kötvény árfolyama</b>: ennyit fizetünk ma egy olyan papírért, amely $t$ év múlva egyetlen 1 forintot fizet. Ha ismerjük a $P(t)$ értékeket, bármilyen pénzáramlás árazható, ezt a kötvényeknél használjuk.</p>
    <p>A diszkontfaktor mindig 0 és 1 között van (pozitív kamatnál), és a futamidővel csökken. Minél magasabb a hozam, annál meredekebben.</p>
  </div>
  <div class="viz" id="viz-df"></div>
</div>
</section>

<section class="sec" id="hoz-additiv">
<h2><span class="num">6</span>Mi adható össze, és mi szorzódik?</h2>
<p>Ez az egyik legfontosabb vizsgatéma. Időben egymás után következő periódusoknál a befektetési együtthatók <b>szorzódnak</b>, ezért:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Effektív hozamok időben</span>$$1 + r_{0,T} = \prod_{k=1}^{n}(1 + r_k)$$</div>
  <div class="fcard"><span class="flabel">Loghozamok időben: összeadódnak</span>$$y_{0,T} = \sum_{k=1}^{n} y_k \quad\text{(kumulált loghozam)}$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>Időbeli összegzés → loghozam</b><p>A kumulált loghozam egyszerűen a periódusonkénti loghozamok összege. Ezért kedvelik az idősoros modellek.</p></div>
  <div class="tile t2"><b>Portfólió (eszközök közti) összegzés → effektív hozam</b><p>Egy portfólió egyperiódusos hozama az eszközök effektív hozamainak súlyozott átlaga: $r_P = \sum_i w_i r_i$. Loghozamokra ez <strong>nem igaz</strong>.</p></div>
</div>
<div class="split">
  <div>
    <p><b>Klasszikus csapda:</b> egy részvény először 50%-ot emelkedik, majd 50%-ot esik. Az effektív hozamok számtani átlaga 0%, mégis veszítettünk: $1{,}5 \cdot 0{,}5 = 0{,}75$, azaz −25%. A loghozamok összege $\ln 1{,}5 + \ln 0{,}5 = -0{,}288$, ami pontosan a teljes időszak loghozama: $e^{-0{,}288} = 0{,}75$.</p>
  </div>
  <div class="viz" id="viz-updown"></div>
</div>
</section>

<section class="sec" id="hoz-atlag">
<h2><span class="num">7</span>Számtani és mértani átlag, volatilitási veszteség</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Számtani átlag (egy periódus várható hozamára)</span>$$\bar r_A = \frac{1}{n}\sum_{k} r_k$$</div>
  <div class="fcard"><span class="flabel">Mértani átlag (a ténylegesen elért átlagos növekedés)</span>$$\bar r_G = \Big(\prod_k (1+r_k)\Big)^{1/n} - 1$$</div>
</div>
<p>A mértani átlag mindig legfeljebb akkora, mint a számtani, és a különbség a szórással nő. Normális közelítésben:</p>
<div class="fcard wide"><span class="flabel">Volatilitási veszteség</span>$$\bar r_G \approx \bar r_A - \frac{\sigma^2}{2}, \qquad \bar y = \ln(1+\bar r_G)$$</div>
<p>A szimulációban ugyanaz a számtani átlag mellett a nagyobb volatilitás kisebb végső vagyont ad. Ez az oka annak, hogy a BSM-modellben a loghozam várható értéke $\mu - \sigma^2/2$.</p>
<div class="viz" id="viz-avg"></div>
</section>

<section class="sec" id="hoz-real">
<h2><span class="num">8</span>Nominális és reálhozam</h2>
<p>Az infláció ($\pi$) miatt a pénz vásárlóereje csökken. A reálhozam azt méri, mennyivel több <i>jószágot</i> vehetünk a befektetés végén:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fisher-egyenlet (pontos)</span>$$1 + r_{\text{nom}} = (1 + r_{\text{reál}})(1 + \pi)$$</div>
  <div class="fcard"><span class="flabel">Loghozamokkal: pontosan összeadódik</span>$$y_{\text{nom}} = y_{\text{reál}} + \pi_{\log}$$</div>
</div>
<p>A közismert $r_{\text{reál}} \approx r_{\text{nom}} - \pi$ csak közelítés, magas inflációnál nagyot téved: 20% nominális kamat és 15% infláció mellett a pontos reálhozam $1{,}2/1{,}15 - 1 = 4{,}35\%$, nem 5%.</p>
</section>

<section class="sec" id="hoz-cf">
<h2><span class="num">9</span>Betét és kötvény pénzáramlása, belső megtérülési ráta</h2>
<div class="split">
  <div>
    <p>Egy <b>betét</b> pénzáramlása két elemből áll: ma befizetünk $V_0$-t, $t$ év múlva visszakapunk $V_0\,G(t)$-t. Egy <b>kötvény</b> több kifizetést ad (kuponok és a tőke), ezért a hozamát egyetlen olyan rátával jellemezzük, amellyel diszkontálva a kifizetések jelenértéke éppen az árral egyezik meg. Ez a <b>belső megtérülési ráta</b> (IRR), kötvényeknél a lejáratig számított hozam:</p>
    $$P_0 = \sum_k \frac{CF_k}{(1 + \text{IRR})^{t_k}}$$
    <p>Az IRR egyenletét általában nem lehet zárt alakban megoldani, numerikusan (pl. Excel <code>IRR</code>/<code>RATE</code>, intervallumfelezés) keressük. A jobb oldali ábrán a jelenérték a diszkontráta függvényében látszik: ahol metszi az árat, ott az IRR.</p>
  </div>
  <div class="viz" id="viz-irr"></div>
</div>
</section>

<section class="sec" id="hoz-szotar">
<h2><span class="num">10</span>Szótár</h2>
<div class="glossary">
  <div><b>Befektetési együttható</b><i>growth factor, G</i><p>A záró és a kezdő érték hányadosa.</p></div>
  <div><b>Kamattömeg</b><i>interest amount</i><p>A vagyon forintban mért növekménye: $V_0(G-1)$.</p></div>
  <div><b>Egyszerű kamat</b><i>simple interest</i><p>A kamat nem kamatozik tovább.</p></div>
  <div><b>Effektív hozam</b><i>effective annual rate</i><p>Évi egyszeri, újrabefektetett kamat.</p></div>
  <div><b>Loghozam</b><i>continuously compounded / log return</i><p>$y = \ln G$ egy évre; időben összeadódik.</p></div>
  <div><b>Diszkontfaktor</b><i>discount factor</i><p>A $t$ múlva esedékes 1 Ft mai értéke.</p></div>
  <div><b>Kumulált loghozam</b><i>cumulative log return</i><p>A periódusonkénti loghozamok összege.</p></div>
  <div><b>Belső megtérülési ráta</b><i>internal rate of return</i><p>Az a ráta, amellyel a pénzáramlás jelenértéke az árral egyenlő.</p></div>
</div>
</section>

<section class="sec" id="hoz-hibak">
<h2><span class="num">11</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A loghozamok portfóliószinten is súlyozott átlagot adnak.”</b><p class="ok">✓ Eszközök között az <i>effektív</i> hozam átlagolható; a loghozam az <i>időben</i> adható össze.</p></div>
  <div class="bad"><b>✗ „+50% és −50% után ott vagyunk, ahol voltunk.”</b><p class="ok">✓ $1{,}5 \cdot 0{,}5 = 0{,}75$: 25%-os veszteség. A számtani átlag félrevezet.</p></div>
  <div class="bad"><b>✗ „Vízszintes effektív görbe esetén a loggörbe más szintű és nem vízszintes.”</b><p class="ok">✓ $y = \ln(1+r)$ minden futamidőre ugyanaz, tehát a loggörbe is vízszintes, csak alacsonyabban.</p></div>
  <div class="bad"><b>✗ „A negyedéves 2% évesítve 8%.”</b><p class="ok">✓ Lineárisan igen, de effektíven $1{,}02^4 - 1 = 8{,}24\%$. Mindig mondd meg, melyik konvenció!</p></div>
</div>
</section>

<section class="sec" id="hoz-quiz">
<h2><span class="num">12</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>100 Ft-ból 3 év alatt 133,1 Ft lett. Mennyi a befektetési együttható és a kamattömeg?</summary>
<div class="ans">$G = 1{,}331$, kamattömeg $33{,}1$ Ft.</div></details>
<details><summary>Az előző befektetés éves effektív, log- és lineáris hozama?</summary>
<div class="ans">Effektív: $1{,}331^{1/3} - 1 = 10\%$. Log: $\ln(1{,}331)/3 = 9{,}53\%$. Lineáris: $0{,}331/3 = 11{,}03\%$.</div></details>
<details><summary>Az effektív hozam 8%. Mennyi a loghozam?</summary>
<div class="ans">$y = \ln 1{,}08 = 7{,}70\%$.</div></details>
<details><summary>A loghozam 8%. Mennyi az effektív hozam?</summary>
<div class="ans">$r = e^{0{,}08} - 1 = 8{,}33\%$.</div></details>
<details><summary>Évi 12% névleges kamat havi jóváírással. Mennyi az effektív éves hozam?</summary>
<div class="ans">$(1 + 0{,}12/12)^{12} - 1 = 12{,}68\%$.</div></details>
<details><summary>Mennyit ér ma egy 5 év múlva esedékes 1000 Ft, ha az effektív hozam 6%?</summary>
<div class="ans">$1000 \cdot 1{,}06^{-5} = 747{,}26$ Ft.</div></details>
<details><summary>Egy részvény loghozamai három egymás utáni évben: 10%, −5%, 7%. Mennyi a kumulált loghozam és a teljes effektív hozam?</summary>
<div class="ans">Kumulált loghozam: $0{,}10 - 0{,}05 + 0{,}07 = 0{,}12$. Teljes effektív: $e^{0{,}12} - 1 = 12{,}75\%$.</div></details>
<details><summary>Egy portfólió 60%-a +10%-ot, 40%-a −5%-ot hozott egy év alatt. Mennyi a portfólió effektív hozama és loghozama?</summary>
<div class="ans">$r_P = 0{,}6\cdot10\% + 0{,}4\cdot(-5\%) = 4\%$, $y_P = \ln 1{,}04 = 3{,}92\%$. (A loghozamok súlyozott átlaga $0{,}6\ln1{,}1 + 0{,}4\ln0{,}95 = 3{,}67\%$ lenne, ami hibás.)</div></details>
<details><summary>Évek hozamai: +20%, −10%, +15%. Számtani és mértani átlag?</summary>
<div class="ans">Számtani: $8{,}33\%$. Mértani: $(1{,}2\cdot0{,}9\cdot1{,}15)^{1/3} - 1 = 7{,}47\%$.</div></details>
<details><summary>20% nominális kamat, 15% infláció. Pontos reálhozam?</summary>
<div class="ans">$1{,}2/1{,}15 - 1 = 4{,}35\%$.</div></details>
<details><summary>A számtani átlaghozam 10%, a szórás 30%. Nagyjából mennyi a mértani átlag?</summary>
<div class="ans">$\bar r_G \approx 10\% - 0{,}3^2/2 = 5{,}5\%$.</div></details>
<details><summary>−10%-os effektív hozam mellett hogyan alakul a lineáris és a loghozamos befektetési együttható 3 év alatt?</summary>
<div class="ans">Lineáris $1 - 0{,}3 = 0{,}70$, effektív $0{,}9^3 = 0{,}729$, log (ugyanazzal a −10%-kal) $e^{-0{,}3} = 0{,}741$. Negatív hozamnál a lineáris veszít a legtöbbet.</div></details>
</div>
</section>
`;

  function vizG(root) {
    const f = frame(root, 'Befektetési együttható a három konvencióban, ugyanazzal a hozamszámmal', 'Mindhárom görbe ugyanazt az r értéket használja, csak más szabály szerint.');
    const r = slider(f.ctr, { label: 'Hozam r', min: -0.2, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Időtáv (év)', min: 1, max: 20, step: 1, value: 7, format: v => v + ' év' }, upd);
    function upd() {
      const lin = [], eff = [], lg = [];
      for (let k = 0; k <= 200; k++) { const t = T.value * k / 200; lin.push([t, Math.max(0, 1 + r.value * t)]); eff.push([t, Math.pow(1 + r.value, t)]); lg.push([t, Math.exp(r.value * t)]); }
      const ymax = Math.max(1.2, lg[200][1], eff[200][1], lin[200][1]) * 1.05, ymin = Math.min(0.8, lin[200][1], eff[200][1]) * 0.95;
      draw(f.plot, {
        x: { domain: [0, T.value], label: 'Idő (év)', format: num(0) },
        y: { domain: [Math.max(0, ymin), ymax], label: 'G (hányszoros)', format: n2 },
        legend: [{ label: 'Lineáris 1 + rt', color: MUTED }, { label: 'Effektív (1+r)^t', color: C1 }, { label: 'Log e^(rt)', color: C2 }],
        series: [{ type: 'hline', value: 1 }, { type: 'line', data: lin, color: MUTED, name: 'Lineáris' }, { type: 'line', data: eff, color: C1, name: 'Effektív' }, { type: 'line', data: lg, color: C2, name: 'Log' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n2(p[0])} év<br>G = ${n3(p[1])}`,
      });
      const L = 1 + r.value * T.value, E = Math.pow(1 + r.value, T.value), G = Math.exp(r.value * T.value);
      f.out.innerHTML = `<span>${T.value} év után: lineáris <b>${n3(L)}</b>, effektív <b>${n3(E)}</b>, log <b>${n3(G)}</b></span>
        <span>Az effektív és a lineáris eltérése: <b>${p1(E - L)}</b></span>`;
      const rr = r.value, TT = T.value, c2 = TT * (TT - 1) / 2;
      explain(f.calc, null, [
        [`Lineáris kamatozásnál minden évben csak a tőke kamatozik, ezért ${TT} év alatt ${TT}-szer kapjuk meg ugyanazt a kamatot:`, String.raw`G_{\text{lin}} = 1 + r\,t = 1 + ${FP(rr)}\cdot ${TT} = ${F(L, 3)}`],
        ['Effektív (kamatos kamat) esetén minden év végén a teljes addigi vagyon szorzódik (1 + r)-rel, ezért a szorzó a kitevőbe kerül:', String.raw`G_{\text{eff}} = (1+r)^{t} = ${F(1 + rr)}^{${TT}} = ${F(E, 3)}`],
        ['Folytonos kamatozásnál ugyanazt a számot loghozamként használjuk, és az exponenciális függvénybe tesszük:', String.raw`G_{\log} = e^{\,r\,t} = e^{${F(rr * TT)}} = ${F(G, 3)}`],
        [`Miért tér el az effektív a lineáristól? A binomiális tétel szerint az effektív együttható a lineáris tagok után még „kamat a kamatra” tagokat is tartalmaz. A legnagyobb ilyen tag a második, ebben a példában ${n3(c2 * rr * rr)}:`, String.raw`(1+r)^t = \underbrace{1 + t\,r}_{\text{lineáris}} + \underbrace{\tbinom{t}{2} r^2}_{${F(c2 * rr * rr, 3)}} + \tbinom{t}{3} r^3 + \dots`],
        [rr >= 0 ? 'Pozitív hozamnál ezek a tagok mind pozitívak, ezért hosszabb távon az effektív mindig a lineáris fölé kerül, a folytonos pedig még fölé (az e<sup>rt</sup> sorában minden tag nagyobb).'
          : 'Negatív hozamnál a páratlan kitevős tagok negatívak, ezért a sorrend megfordul: a lineáris esik a legjobban, a folytonos a legkevésbé (lásd a G értékeket fent).', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Effektív hozam és loghozam', 'A szaggatott vonal az y = r egyenes; a loghozam mindig alatta marad.');
    const r = slider(f.ctr, { label: 'Effektív hozam r', min: -0.5, max: 1, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const curve = []; for (let k = -50; k <= 100; k++) curve.push([k / 100, Math.log(1 + k / 100)]);
      const y = Math.log(1 + r.value);
      draw(f.plot, {
        width: 520, height: 380,
        x: { domain: [-0.5, 1], label: 'Effektív hozam r', format: p0, ticks: 6 },
        y: { domain: [-0.7, 1], label: 'Loghozam y', format: p0 },
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0 }, { type: 'line', data: [[-0.5, -0.5], [1, 1]], color: MUTED, dash: '5 4', hover: false },
          { type: 'line', data: curve, color: C1, name: 'y = ln(1 + r)' }, { type: 'points', data: [[r.value, y]], color: C2, r: 7, name: 'Kiválasztott' }],
        labels: [{ x: r.value, y, text: `y = ${p2(y)}`, bold: true }],
        tooltip: (p, s) => `<b>${s.name}</b><br>r = ${p1(p[0])}<br>y = ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>r = <b>${p1(r.value)}</b> → y = <b>${p2(y)}</b></span><span>eltérés: <b>${p2(r.value - y)}</b> (közelítés r²/2 = ${p2(r.value * r.value / 2)})</span>`;
      const rv = r.value;
      explain(f.calc, null, [
        ['Az átváltás elve: egy év alatt a két konvenciónak ugyanazt a befektetési együtthatót kell adnia.', String.raw`1 + r = e^{\,y} \;\Rightarrow\; y = \ln(1 + r)`],
        ['Behelyettesítve a beállított effektív hozamot:', String.raw`y = \ln(1 + ${FP(rv)}) = \ln ${F(1 + rv, 2)} = ${F(y, 4)} = ${Pc(y)}`],
        ['Visszafelé ugyanez exponenciálissal megy, így ellenőrizhető az eredmény:', String.raw`r = e^{\,y} - 1 = e^{${F(y, 4)}} - 1 = ${Pc(rv)}`],
        ['A különbség nagyságát a logaritmus sorfejtése adja meg. Kis hozamnál a második tag dominál, ezért a loghozam nagyjából r²/2-vel kisebb:', String.raw`\ln(1+r) = r - \tfrac{r^2}{2} + \tfrac{r^3}{3} - \dots \;\Rightarrow\; r - y \approx \tfrac{${F(rv, 2)}^2}{2} = ${Pc(rv * rv / 2)}`],
        [Math.abs(rv) > 0.3 ? `Itt a hozam már nagy (${p0(rv)}), ezért a közelítés pontatlan: a pontos eltérés ${p2(rv - y)}. A magasabb rendű tagok már számítanak.` : `Itt a pontos eltérés ${p2(rv - y)}, a közelítés tehát jól működik.`, null],
      ]);
    }
    upd();
  }

  function vizFreq(root) {
    const ms = [[1, 'évi 1'], [2, 'félévi'], [4, 'negyedévi'], [12, 'havi'], [52, 'heti'], [365, 'napi'], [Infinity, 'folytonos']];
    const f = frame(root, 'Effektív éves hozam a jóváírás gyakoriságának függvényében', 'Ugyanaz a névleges kamatláb különböző jóváírással. A sávok a névleges kamat közeléből indulnak, hogy a különbség látsszon.');
    const r = slider(f.ctr, { label: 'Névleges éves kamat', min: 0.01, max: 0.5, step: 0.01, value: 0.12, format: p0 }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const vals = ms.map(([m, l]) => [l, m === Infinity ? Math.exp(r.value) - 1 : Math.pow(1 + r.value / m, m) - 1]);
      const mx = vals[vals.length - 1][1], base = r.value * 0.97;  // a sávok a névleges kamat alól indulnak, hogy a különbség látsszon
      bars.innerHTML = vals.map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${((v - base) / (mx - base) * 100).toFixed(1)}%"></i></span><span class="hb-v">${p2(v)}</span></div>`).join('');
      f.out.innerHTML = `<span>Névleges: <b>${p1(r.value)}</b></span><span>Felső korlát (folytonos): e<sup>r</sup> − 1 = <b>${p2(mx)}</b></span>`;
      const rv = r.value, mo = Math.pow(1 + rv / 12, 12) - 1;
      explain(f.calc, null, [
        [`Évi m-szeri jóváírásnál egy alperiódusra a névleges kamat m-ed része jár. Havi jóváírásnál (m = 12) ez ${p2(rv / 12)}:`, String.raw`\frac{r_{\text{névl}}}{m} = \frac{${Pc(rv)}}{12} = ${Pc(rv / 12, 3)}`],
        ['Ez a kamat minden hónapban az addigi vagyonra jár, ezért egy év alatt tizenkétszer szorzunk vele:', String.raw`1 + r = \Big(1 + ${F(rv / 12, 5)}\Big)^{12} = ${F(1 + mo, 4)} \;\Rightarrow\; r = ${Pc(mo)}`],
        ['Minél nagyobb m, annál több „kamat a kamatra” halmozódik fel, de a növekedés lelassul. A határérték az exponenciális függvény:', String.raw`\lim_{m\to\infty}\Big(1 + \frac{${F(rv)}}{m}\Big)^{m} = e^{${F(rv)}} = ${F(1 + mx, 4)} \;\Rightarrow\; r = ${Pc(mx)}`],
        [`Az évi egyszeri és a folytonos jóváírás közötti teljes különbség csak ${p2(mx - rv)}. Ez nagyjából r²/2 = ${p2(rv * rv / 2)}, ugyanaz az ok, mint az effektív és a loghozam eltérésénél.`, null],
      ]);
    }
    upd();
  }

  function vizDF(root) {
    const f = frame(root, 'Diszkontfaktor a futamidő függvényében', '');
    const r = slider(f.ctr, { label: 'Effektív hozam', min: 0, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const d = []; for (let t = 0; t <= 30; t += 0.25) d.push([t, Math.pow(1 + r.value, -t)]);
      const half = Math.log(2) / Math.log(1 + r.value);
      draw(f.plot, {
        width: 520, height: 360,
        x: { domain: [0, 30], label: 'Futamidő t (év)', format: num(0), ticks: 6 },
        y: { domain: [0, 1], label: 'P(t)', format: n2 },
        series: [{ type: 'line', data: d, color: C1, name: 'Diszkontfaktor' }, ...(half <= 30 ? [{ type: 'points', data: [[half, 0.5]], color: C2, r: 6, name: 'Felezési idő' }] : [])],
        labels: half <= 30 ? [{ x: half, y: 0.5, text: `felére: ${num(1)(half)} év` }] : [],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(2)(p[0])} év<br>P(t) = ${n4(p[1])}`,
      });
      f.out.innerHTML = `<span>P(5) = <b>${n4(Math.pow(1 + r.value, -5))}</b></span><span>P(10) = <b>${n4(Math.pow(1 + r.value, -10))}</b></span>`;
      const rv = r.value, g5 = Math.pow(1 + rv, 5);
      explain(f.calc, null, [
        ['A diszkontfaktor a befektetési együttható reciproka. 5 évre először kiszámoljuk, mennyivé nő 1 Ft:', String.raw`G(5) = (1 + r)^5 = ${F(1 + rv, 3)}^5 = ${F(g5, 4)}`],
        ['A mai érték az, amiből 5 év alatt éppen 1 Ft lesz, ezért osztunk:', String.raw`P(5) = \frac{1}{G(5)} = \frac{1}{${F(g5, 4)}} = ${F(1 / g5, 4)}`],
        ['Értelmezés: egy 5 év múlva esedékes 1000 Ft ma ennyit ér:', String.raw`1000 \cdot ${F(1 / g5, 4)} = ${F(1000 / g5, 2)}\ \text{Ft}`],
        rv > 0 ? ['A „felezési idő” az a t, ahol a diszkontfaktor 0,5. Mindkét oldal logaritmusát véve t kifejezhető:', String.raw`(1+r)^{-t} = 0{,}5 \;\Rightarrow\; t = \frac{\ln 2}{\ln(1+r)} = \frac{0{,}6931}{${F(Math.log(1 + rv), 4)}} = ${F(half, 1)}\ \text{év}`]
          : ['Nulla kamatnál a diszkontfaktor minden futamidőre 1: a jövőbeli pénz ugyanannyit ér, mint a mai.', null],
        ...(rv > 0 ? [[`Fejszámolásra a „72-es szabály” jó közelítés: 72 / ${num(1)(rv * 100)} ≈ ${num(1)(72 / (rv * 100))} év. Ez azért működik, mert ln 2 ≈ 0,69 és ln(1+r) ≈ r, a 72 pedig a valódi 69 kicsit felkerekített, jól osztható változata.`, null]] : []),
      ]);
    }
    upd();
  }

  function vizUpDown(root) {
    const f = frame(root, 'Fel, majd ugyanannyit le', '');
    const x = slider(f.ctr, { label: 'Mozgás ±', min: 0.05, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const a = 1 + x.value, b = (1 + x.value) * (1 - x.value);
      const rows = [['Kezdés', 1], [`+${p0(x.value)} után`, a], [`majd −${p0(x.value)} után`, b]];
      bars.innerHTML = rows.map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(v / a * 100).toFixed(1)}%"></i></span><span class="hb-v">${n3(v)}</span></div>`).join('');
      f.out.innerHTML = `<span>Számtani átlag: <b>0%</b></span><span>Tényleges: <b>${p1(b - 1)}</b></span><span>Loghozamok összege: <b>${n3(Math.log(1 + x.value) + Math.log(1 - x.value))}</b> = ln ${n3(b)}</span>`;
      const xv = x.value, la = Math.log(1 + xv), lb = Math.log(1 - xv);
      explain(f.calc, null, [
        ['Az egymás utáni periódusok befektetési együtthatói szorzódnak, nem összeadódnak:', String.raw`G = (1 + ${F(xv)})\cdot(1 - ${F(xv)}) = ${F(1 + xv)}\cdot ${F(1 - xv)} = ${F(b, 4)}`],
        ['A szorzat egy nevezetes azonosság, ezért a veszteség mindig a mozgás négyzete:', String.raw`(1+x)(1-x) = 1 - x^2 = 1 - ${F(xv * xv, 4)} \;\Rightarrow\; \text{hozam} = ${Pc(b - 1)}`],
        ['Loghozamokkal ugyanez összeadással megy, és a kumulált loghozamból visszakapjuk a tényleges eredményt:', String.raw`\ln ${F(1 + xv)} + \ln ${F(1 - xv)} = ${F(la, 4)} + ${FP(lb, 4)} = ${F(la + lb, 4)}, \quad e^{${F(la + lb, 4)}} = ${F(b, 4)}`],
        [`A visszaszerzéshez nem elég +${p0(xv)}: ennyi kell az esés után, hogy visszaérjünk a kiinduló értékre.`, String.raw`(1 - x)(1 + z) = 1 \;\Rightarrow\; z = \frac{x}{1-x} = \frac{${F(xv)}}{${F(1 - xv)}} = ${Pc(xv / (1 - xv), 1)}`],
      ]);
    }
    upd();
  }

  function vizAvg(root) {
    const f = frame(root, '30 éves szimuláció: azonos számtani átlag, eltérő volatilitás', 'Szimulált éves hozamok (normális eloszlás, számtani átlag 8%). A narancs szaggatott pálya egy évi biztos 8%-os befektetés.');
    const s = slider(f.ctr, { label: 'Volatilitás σ', min: 0, max: 0.45, step: 0.01, value: 0.25, format: p0 }, upd);
    let seed = 11;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'Új minta';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); f.ctr.appendChild(btn);
    function upd() {
      const R = rng(seed), mu = 0.08, path = [[0, 1]], flat = [[0, 1]]; let V = 1, sumR = 0, sumY = 0;
      for (let t = 1; t <= 30; t++) { const ret = Math.max(-0.95, mu + s.value * normal(R)); V *= 1 + ret; sumR += ret; sumY += Math.log(1 + ret); path.push([t, V]); flat.push([t, Math.pow(1 + mu, t)]); }
      const geo = Math.pow(V, 1 / 30) - 1;
      draw(f.plot, {
        x: { domain: [0, 30], label: 'Év', format: num(0) },
        y: { domain: [0, Math.max(11, ...path.map(q => q[1])) * 1.05], label: 'Vagyon (G)', format: num(1) },
        legend: [{ label: 'Volatilis befektetés', color: C1 }, { label: 'Biztos 8% évente', color: C2 }],
        series: [{ type: 'line', data: flat, color: C2, dash: '6 4', name: 'Biztos 8%' }, { type: 'line', data: path, color: C1, name: 'Volatilis' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>${p[0]}. év: G = ${num(2)(p[1])}`,
      });
      f.out.innerHTML = `<span>Számtani átlag: <b>${p2(sumR / 30)}</b></span><span>Mértani átlag: <b>${p2(geo)}</b></span>
        <span>Közelítés r̄<sub>A</sub> − σ²/2: <b>${p2(sumR / 30 - s.value * s.value / 2)}</b></span><span>Átlagos loghozam: <b>${p2(sumY / 30)}</b></span>`;
      const sv = s.value, ar = sumR / 30;
      explain(f.calc, null, [
        ['A számtani átlag a 30 szimulált éves hozam egyszerű átlaga:', String.raw`\bar r_A = \frac{1}{30}\sum_{k=1}^{30} r_k = \frac{${F(sumR, 3)}}{30} = ${Pc(ar)}`],
        ['A mértani átlag abból indul, amennyivé ténylegesen nőtt a vagyon, és azt a konstans éves hozamot keresi, amely ugyanide vezetne:', String.raw`G_{30} = \prod_{k=1}^{30}(1 + r_k) = ${F(V, 3)} \;\Rightarrow\; \bar r_G = G_{30}^{1/30} - 1 = ${Pc(geo)}`],
        ['Ugyanez loghozamokkal: a kumulált loghozam a loghozamok összege, az átlaguk pedig pontosan a mértani átlag loghozam-változata:', String.raw`\bar y = \frac{1}{30}\sum_k \ln(1+r_k) = \frac{${F(sumY, 3)}}{30} = ${Pc(sumY / 30)} = \ln(1 + ${F(geo, 4)})`],
        ['A volatilitási veszteség becslése a számtani átlagból és a beállított szórásból:', String.raw`\bar r_G \approx \bar r_A - \frac{\sigma^2}{2} = ${Pc(ar)} - \frac{${F(sv)}^2}{2} = ${Pc(ar)} - ${Pc(sv * sv / 2)} = ${Pc(ar - sv * sv / 2)}`],
        [sv === 0 ? 'Nulla volatilitásnál minden év pontosan 8%, ezért a két átlag egyenlő, és a két pálya egybeesik.'
          : `A tényleges mértani átlag (${p2(geo)}) és a közelítés (${p2(ar - sv * sv / 2)}) a véletlen minta miatt nem egyezik pontosan, de a különbség iránya mindig ugyanaz: a nagyobb ingadozás csökkenti a ténylegesen elért növekedést. Próbáld ki az „Új minta” gombbal!`, null],
      ]);
    }
    upd();
  }

  function vizIRR(root) {
    const f = frame(root, 'Kötvény jelenértéke a diszkontráta függvényében', '5 éves, évi kuponos kötvény, névérték 100.');
    const c = slider(f.ctr, { label: 'Kupon', min: 0, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const P = slider(f.ctr, { label: 'Ár', min: 70, max: 130, step: 1, value: 95, format: v => v }, upd);
    const pv = y => { let s = 0; for (let t = 1; t <= 5; t++) s += (100 * c.value + (t === 5 ? 100 : 0)) / Math.pow(1 + y, t); return s; };
    function upd() {
      const d = []; for (let k = 0; k <= 60; k++) d.push([k / 200 - 0.05 + 0.05, pv(k / 200)]);
      let lo = -0.5, hi = 2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (pv(m) > P.value) lo = m; else hi = m; }
      const irr = (lo + hi) / 2;
      draw(f.plot, {
        width: 520, height: 360,
        x: { domain: [0, 0.3], label: 'Diszkontráta', format: p0, ticks: 6 },
        y: { domain: [40, 180], label: 'Jelenérték', format: num(0) },
        series: [{ type: 'hline', value: P.value, color: C2, dash: '5 4' }, { type: 'line', data: d, color: C1, name: 'PV' },
          ...(irr >= 0 && irr <= 0.3 ? [{ type: 'points', data: [[irr, P.value]], color: C2, r: 7, name: 'IRR' }] : [])],
        labels: irr >= 0 && irr <= 0.3 ? [{ x: irr, y: P.value, text: `IRR = ${p2(irr)}`, bold: true }] : [],
        tooltip: (p, s) => `<b>${s.name}</b><br>ráta: ${p2(p[0])}<br>PV = ${num(2)(p[1])}`,
      });
      f.out.innerHTML = `<span>Lejáratig számított hozam: <b>${p2(irr)}</b></span><span>${P.value < 100 ? 'Diszkontos ár → IRR > kupon' : P.value > 100 ? 'Prémiumos ár → IRR < kupon' : 'Névértéken → IRR = kupon'}</span>`;
      const C = 100 * c.value, Pv = P.value, approx = (C + (100 - Pv) / 5) / ((100 + Pv) / 2);
      const terms = [1, 2, 3, 4, 5].map(t => (C + (t === 5 ? 100 : 0)) / Math.pow(1 + irr, t));
      explain(f.calc, null, [
        [`A kötvény pénzáramlása: évente ${num(2)(C)} kupon (a névérték ${p1(c.value)}-a), az 5. évben ezen felül a 100-as névérték. Az IRR az a ráta, amellyel ezek jelenértéke éppen az ár:`, String.raw`${Pv} = \sum_{t=1}^{5}\frac{${F(C)}}{(1+\text{IRR})^{t}} + \frac{100}{(1+\text{IRR})^{5}}`],
        ['Az egyenletet nem lehet zárt alakban megoldani. Viszont a jelenérték a rátában szigorúan csökkenő, ezért intervallumfelezéssel biztosan megtalálható: ha az adott rátán a PV nagyobb az árnál, a ráta túl kicsi, ha kisebb, túl nagy.', null],
        ['Ellenőrzés: a megtalált rátával az egyes kifizetések jelenértéke, és az összegük:', String.raw`${terms.map(v => F(v)).join(' + ')} = ${F(terms.reduce((a, b) => a + b, 0))}`],
        ['A kupon és az IRR viszonya: kuponrátán diszkontálva az ár pontosan 100. Ha az ár ennél kisebb, a befektető a kupon mellett árfolyamnyereséget is kap, ezért a teljes hozam a kupon fölött van, és fordítva.', String.raw`P < 100 \Leftrightarrow \text{IRR} > c, \qquad P > 100 \Leftrightarrow \text{IRR} < c`],
        ['Gyors közelítés fejszámoláshoz: az éves kupon és az évente egyenletesen elosztott árfolyamnyereség összege, osztva az átlagos befektetett összeggel.', String.raw`\text{IRR} \approx \frac{C + (100 - P)/n}{(100 + P)/2} = \frac{${F(C)} + ${FP((100 - Pv) / 5)}}{${F((100 + Pv) / 2, 1)}} = ${Pc(approx)}`],
      ]);
    }
    upd();
  }

  KT.topics['bnp/hozamok'] = {
    glossary: {
      defs: {
        G: ['Befektetési együttható (G)', 'Hányszorosára nőtt a befektetett összeg: G = V_T / V_0. Konvenciótól független.'],
        y: ['Loghozam (y)', 'Folytonos kamatozású éves hozam: y = ln(1 + r). Időben összeadódik.'],
        V0: ['Kezdő érték (V₀)', 'A befektetett összeg a periódus elején.'],
        VT: ['Záró érték (V_T)', 'A befektetés értéke a periódus végén, a közbeni kifizetésekkel együtt.'],
        t: ['Idő (t)', 'A futamidő években.'],
        m: ['Jóváírások száma (m)', 'Évente hányszor írják jóvá a kamatot.'],
        Pt: ['Diszkontfaktor P(t)', 'A t év múlva esedékes 1 Ft mai értéke, egy elemi kötvény árfolyama.'],
        pi: ['Infláció (π)', 'Az árszínvonal éves növekedési üteme.'],
        CF: ['Pénzáramlás (CF)', 'Egy adott időpontban esedékes kifizetés (kupon, tőke, betét).'],
        rlin: ['Egyszerű (lineáris) hozam', 'A kamat nem kamatozik: G = 1 + r·t.'],
        reff: ['Effektív hozam (r)', 'Évi egyszeri, újrabefektetett kamat: G = (1 + r)^t.'],
      },
      symbols: [
        [String.raw`r_\{\\text\{lin\}\}`, 'rlin'],
        [String.raw`V_0`, 'V0'], [String.raw`V_T`, 'VT'], [String.raw`P\(t(?:_k)?\)`, 'Pt'], [String.raw`\\pi(?![a-z])`, 'pi'],
        [String.raw`CF_\{?t?_?k?\}?`, 'CF'],
        [String.raw`(?<![A-Za-z\\])G(?![A-Za-z])`, 'G'], [String.raw`(?<![A-Za-z\\{])y(?![A-Za-z])`, 'y'],
        [String.raw`(?<![A-Za-z\\{])m(?![A-Za-z])`, 'm'], [String.raw`(?<![A-Za-z\\{_])t(?![A-Za-z])`, 't'],
        [String.raw`(?<![A-Za-z\\{_])r(?![A-Za-z_])`, 'reff'],
      ],
      terms: [
        ['befektetési együttható', 'Befektetési együttható', 'A záró és a kezdő érték hányadosa (G). Ebből számolható minden hozamkonvenció.'],
        ['kamattömeg', 'Kamattömeg', 'A vagyon forintban mért növekménye: V₀(G − 1).'],
        ['loghozam', 'Loghozam', 'Folytonos kamatozású hozam: ln(G)/t. Időben összeadható.'],
        ['effektív hozam', 'Effektív hozam', 'Évi egyszeri jóváírással kamatos kamatozó hozam.'],
        ['diszkontfaktor', 'Diszkontfaktor', 'A t múlva esedékes 1 Ft mai értéke: 1/G(t).'],
        ['mértani átlag', 'Mértani átlag', 'Az a konstans hozam, amely ugyanazt a végső vagyont adná: (ΠGₖ)^(1/n) − 1.'],
        ['számtani átlag', 'Számtani átlag', 'A hozamok egyszerű átlaga; egy periódus várható hozamának becslése.'],
        ['elemi', 'Elemi (zérókupon) kötvény', 'Egyetlen kifizetést (a lejáratkor) adó kötvény; ára a diszkontfaktor.'],
        ['belső megtérülési ráta', 'Belső megtérülési ráta (IRR)', 'Az a diszkontráta, amellyel a pénzáramlás jelenértéke éppen az ár.'],
        ['reálhozam', 'Reálhozam', 'Az inflációval korrigált hozam: (1 + r_nom)/(1 + π) − 1.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizG(c.querySelector('#viz-g')); vizConv(c.querySelector('#viz-conv')); vizFreq(c.querySelector('#viz-freq'));
      vizDF(c.querySelector('#viz-df')); vizUpDown(c.querySelector('#viz-updown')); vizAvg(c.querySelector('#viz-avg')); vizIRR(c.querySelector('#viz-irr'));
      wireJumps(c);
    },
  };
})();
