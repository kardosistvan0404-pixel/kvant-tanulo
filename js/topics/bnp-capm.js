/* BNP · CAPM, portfólióelmélet, SML
   Források: BNP 4. heti előadás (CAPM & SML), Bodie–Kane–Marcus: Investments, 7–9. fejezet. */
(function () {
  const { draw, slider, pct, num, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  // negatív szám zárójelben, hogy a behelyettesítés olvasható maradjon
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p0 = pct(0), n2 = num(2);

  // determinisztikus véletlen (hogy a szimuláció újratöltéskor ugyanaz maradjon, amíg nem kérünk újat)
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function normal(r) { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · 4. hét</p>
  <h1>CAPM: csak a piaci kockázatért jár prémium</h1>
  <p class="hero-lead">A diverzifikáció eltünteti a vállalatspecifikus kockázatot. Ami marad, azt a béta méri, és a várható hozam a bétában lineáris.</p>
  <div class="hero-formula">$$E(r_i) = \htmlClass{c-rf}{r_f} + \htmlClass{c-beta}{\beta_i}\,\htmlClass{c-prem}{\big(E(r_M) - r_f\big)}$$
    <div class="hero-legend">
      <span><i class="c-rf-bg"></i>az idő ára: kockázatmentes hozam</span>
      <span><i class="c-beta-bg"></i>a kockázat mennyisége: béta</span>
      <span><i class="c-prem-bg"></i>a kockázat ára: piaci kockázati prémium</span>
    </div>
  </div>
  <ol class="story">
    <li><a href="#capm-div"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 6 C 20 40, 40 46, 112 48" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 52 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/></svg>
      <b>1. Diverzifikáció</b><span>Sok részvénnyel az egyedi kockázat eltűnik</span></a></li>
    <li><a href="#capm-ket"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 54 C 40 46, 36 30, 44 22 C 56 10, 84 8, 110 6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 46 L114 4" stroke="var(--hero-accent)" stroke-width="2"/><circle cx="50" cy="19" r="5" fill="var(--hero-accent)"/></svg>
      <b>2. Optimális portfólió</b><span>A legmeredekebb egyenes érinti a frontot</span></a></li>
    <li><a href="#capm-beta"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="18" cy="50" r="3.5"/><circle cx="30" cy="40" r="3.5"/><circle cx="44" cy="44" r="3.5"/><circle cx="58" cy="30" r="3.5"/><circle cx="70" cy="34" r="3.5"/><circle cx="84" cy="20" r="3.5"/><circle cx="100" cy="16" r="3.5"/></g><path d="M8 56 L112 8" stroke="var(--hero-accent)" stroke-width="2.5"/></svg>
      <b>3. Béta</b><span>A piaccal való együttmozgás mértéke</span></a></li>
    <li><a href="#capm-sml"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L112 14" stroke="currentColor" stroke-width="3"/><circle cx="46" cy="22" r="5" fill="var(--hero-good)"/><circle cx="84" cy="40" r="5" fill="var(--hero-bad)"/></svg>
      <b>4. SML</b><span>Felette alulárazott, alatta túlárazott</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#capm-elmelet">Elmélet</a><a href="#capm-div">Diverzifikáció</a><a href="#capm-ket">Két eszköz</a><a href="#capm-cml">CML</a><a href="#capm-sml">SML</a>
  <a href="#capm-beta">Béta</a><a href="#capm-scl">Becslés</a><a href="#capm-szotar">Szótár</a><a href="#capm-hibak">Hibák</a><a href="#capm-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="capm-elmelet">
<h2><span class="num">0</span>Elméleti háttér: honnan jön a CAPM?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Várható hozam</b><i>expected return</i><p>A lehetséges hozamok valószínűségekkel súlyozott átlaga: amit „átlagosan” várunk egy befektetéstől. Nem azt jelenti, hogy pontosan ennyit kapunk, csak hogy sok ismétlésben ez lenne az átlag. A gyakorlatban múltbeli átlagokból vagy modellből becsüljük.</p></div>
  <div><b>Szórás (volatilitás)</b><i>standard deviation</i><p>Megmutatja, mennyire ingadozik a hozam az átlaga körül. Minél nagyobb, annál bizonytalanabb a kimenet. A portfólióelméletben ez a kockázat mértéke.</p></div>
  <div><b>Kovariancia és korreláció</b><i>covariance, correlation</i><p>Azt mérik, mennyire mozog együtt két hozam. A korreláció a kovariancia −1 és 1 közé normált változata: 1 esetén mindig együtt mozognak, 0 esetén függetlenül, −1 esetén mindig ellentétesen. Minél kisebb a korreláció, annál jobban csökkenti a kockázatot a két eszköz együttes tartása.</p></div>
  <div><b>Diverzifikáció</b><i>diversification</i><p>A vagyon szétosztása sok, nem tökéletesen együtt mozgó eszköz között. Az egyes cégek saját meglepetései (egy rossz termék, egy jó szerződés) kioltják egymást, így a portfólió kockázata kisebb lesz, mint az elemek átlagos kockázata.</p></div>
  <div><b>Szisztematikus és egyedi kockázat</b><i>systematic vs. idiosyncratic</i><p>Az egyedi kockázat egy cégre jellemző, és diverzifikációval eltüntethető. A szisztematikus kockázat az egész piacot éri (recesszió, kamatemelés), ezért diverzifikációval sem tűnik el. A CAPM legfontosabb állítása, hogy csak ez utóbbiért jár többlethozam.</p></div>
  <div><b>Kockázatmentes eszköz</b><i>risk-free asset</i><p>Olyan befektetés, amelynek a hozama a vizsgált időszakra biztos, például egy rövid lejáratú állampapír. A hozama, $r_f$, a pénz tiszta időértéke; minden kockázatos befektetésnek ennél többet kell ígérnie.</p></div>
  <div><b>Kockázati prémium</b><i>risk premium</i><p>A várható hozam és a kockázatmentes hozam különbsége: ennyit kér a befektető azért, hogy kockázatot vállaljon. A piaci kockázati prémium, $E(r_M) - r_f$, a teljes piac kockázatáért járó jutalom.</p></div>
  <div><b>Piaci portfólió</b><i>market portfolio</i><p>Elméletben az összes kockázatos eszköz, mindegyik a piaci értéke arányában. A gyakorlatban egy széles részvényindexszel (például S&amp;P 500) közelítjük. A béta mindig ehhez képest méri a kockázatot.</p></div>
</div>
<h3>Egy kis történet</h3>
<p>A modell három lépésben született. <b>Harry Markowitz</b> 1952-ben megmutatta, hogy a befektetőnek nem az egyes értékpapírok, hanem a <i>portfólió</i> hozamát és kockázatát kell néznie, és hogy a kockázatot a kovarianciák miatt diverzifikációval csökkenteni lehet. Ebből született az átlag–variancia optimalizálás és a hatékony front. <b>James Tobin</b> 1958-ban hozzátette a kockázatmentes eszközt, és belátta a szeparációs tételt: a kockázatos portfólió összetétele független attól, mennyire kockázatkerülő valaki. Végül <b>William Sharpe</b> (1964), <b>John Lintner</b> (1965) és <b>Jan Mossin</b> (1966) feltette a kérdést: mi történik, ha <i>mindenki</i> így gondolkodik? A válasz az egyensúlyi árazási modell, a CAPM. Markowitz és Sharpe 1990-ben közgazdasági Nobel-díjat kapott.</p>

<h3>A befektető döntési problémája</h3>
<p>A modell befektetője csak a portfólió <b>várható hozamát</b> és <b>szórását</b> nézi. Ezt a preferenciát egy egyszerű hasznossági függvény írja le, ahol $A$ a kockázatkerülés mértéke:</p>
<div class="fcard wide"><span class="flabel">Átlag–variancia hasznosság</span>$$U = E(r) - \tfrac12\,A\,\sigma^2$$</div>
<p>Miért elég két szám? Két eset indokolja: ha a hozamok (többdimenziós) normális eloszlásúak, akkor az eloszlást a várható érték és a kovarianciamátrix teljesen leírja; vagy ha a befektető hasznossági függvénye kvadratikus. Egyik sem igaz pontosan, de közelítésként jól működik, és ebből a feltevésből már szigorúan levezethető minden további lépés.</p>

<h3>Az érvelés négy lépése</h3>
<ol class="steps">
  <li><b>Minden befektető hatékony portfóliót választ.</b> Adott szórás mellett a lehető legnagyobb várható hozamot akarja, ezért a hatékony front felső ágán választ.</li>
  <li><b>A kockázatmentes eszköz miatt mindenki ugyanazt a kockázatos portfóliót tartja.</b> A kockázatmentes eszközzel való keverés egyenest ad, és a legmeredekebb egyenes (a legnagyobb Sharpe-mutató) az érintési portfólión megy át. A kockázatkerülés csak azt dönti el, hol ülünk ezen az egyenesen.</li>
  <li><b>Egyensúlyban ez a közös portfólió a piaci portfólió.</b> Ha mindenki ugyanazt a kockázatos portfóliót tartja, és a piacnak ki kell tisztulnia (minden kibocsátott értékpapírt valakinek tartania kell), akkor ennek a portfóliónak minden eszközt piaci értéke arányában kell tartalmaznia.</li>
  <li><b>A piaci portfólió hatékony, ebből jön az SML.</b> Ha $M$ az érintési portfólió, akkor egyetlen eszköz súlyának kis módosítása sem javíthat a Sharpe-mutatón. Ez a feltétel minden eszközre pontosan a CAPM-egyenletet adja.</li>
</ol>
<details class="derive"><summary>A CAPM levezetése a 4. lépésből</summary>
<p>Tekintsünk egy portfóliót, amely $w$ súllyal az $i$. eszközt, $1-w$ súllyal a piaci portfóliót tartalmazza:</p>
$$E(r_w) = w\,E(r_i) + (1-w)\,E(r_M), \qquad \sigma_w^2 = w^2\sigma_i^2 + (1-w)^2\sigma_M^2 + 2w(1-w)\operatorname{Cov}(r_i,r_M)$$
<p>A $w = 0$ pontban (ott vagyunk magában a piaci portfólióban) a görbe meredeksége:</p>
$$\frac{\partial E(r_w)}{\partial w}\Big|_{w=0} = E(r_i) - E(r_M), \qquad \frac{\partial \sigma_w}{\partial w}\Big|_{w=0} = \frac{\operatorname{Cov}(r_i,r_M) - \sigma_M^2}{\sigma_M}$$
$$\frac{dE}{d\sigma}\Big|_{w=0} = \frac{\big(E(r_i) - E(r_M)\big)\,\sigma_M}{\operatorname{Cov}(r_i,r_M) - \sigma_M^2}$$
<p>Mivel $M$ az érintési pont, ez a meredekség meg kell egyezzen a CML meredekségével, $\big(E(r_M) - r_f\big)/\sigma_M$-mel (különben a görbe átmetszené a CML-t, és lenne $M$-nél jobb portfólió). Az egyenlőséget átrendezve:</p>
$$E(r_i) - E(r_M) = \big(E(r_M) - r_f\big)\Big(\frac{\operatorname{Cov}(r_i,r_M)}{\sigma_M^2} - 1\Big) \;\Rightarrow\; E(r_i) = r_f + \beta_i\big(E(r_M) - r_f\big)$$
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
  <p><b>1. Sok, kicsi, árelfogadó befektető van.</b> Egyetlen szereplő sem elég nagy ahhoz, hogy a vételeivel vagy eladásaival elmozdítsa az árakat. Erre azért van szükség, mert különben a nagy befektetők figyelembe vennék saját árhatásukat, és nem az adott árakon optimalizálnának.</p>
  <p><b>2. Mindenki ugyanarra az egy periódusra tervez.</b> A befektetők egy közös időtávon (pl. egy év) maximalizálják a hasznosságukat, és nem foglalkoznak azzal, mi történik utána. Ez teszi a modellt statikussá; többperiódusos világban a befektetők a jövőbeli befektetési lehetőségek változása ellen is fedezkednének (ezt kezeli Merton intertemporális CAPM-je).</p>
  <p><b>3. Csak nyilvánosan forgalmazott pénzügyi eszközökbe lehet fektetni, és korlátlanul lehet hitelt felvenni és nyújtani a kockázatmentes kamaton.</b> Az első rész miatt a piaci portfólió jól definiált. A második biztosítja, hogy a tőkeallokációs egyenes mindkét irányban, $r_f$-ből indulva meghosszabbítható legyen. Ha a hitelfelvételi kamat magasabb, az egyenes megtörik, és Black zéró béta modellje lép a helyébe.</p>
  <p><b>4. Nincsenek adók és tranzakciós költségek.</b> Így a befektetők számára csak a hozam és a kockázat számít, és a portfólió súlyai bármikor költség nélkül módosíthatók. Adók esetén eltérne, hogy kinek melyik eszköz előnyös (pl. osztalék és árfolyamnyereség eltérő adózása), és már nem tartaná mindenki ugyanazt a portfóliót.</p>
  <p><b>5. Minden befektető racionális átlag–variancia optimalizáló.</b> Csak a várható hozamot és a szórást veszik figyelembe, és Markowitz módszerével választanak. Ez adja a hatékony front szerepét az egész gondolatmenetben.</p>
  <p><b>6. Homogén várakozások.</b> Mindenki ugyanazokat a várható hozamokat, szórásokat és korrelációkat feltételezi. Ez a legerősebb feltevés: csak emiatt lesz mindenkinek ugyanaz az érintési portfóliója, és csak így lehet az a piaci portfólió. Eltérő várakozások mellett mindenki más portfóliót tartana.</p>
</div>

<h3>Mit mond a modell, és mit nem?</h3>
<p>A CAPM <b>egyensúlyi</b> és <b>előretekintő</b> modell: azt mondja meg, mekkora várható hozamot <i>kell</i> egy eszköznek kínálnia a kockázatáért. Nem állítja, hogy a múltbeli hozamok pontosan az SML-en lesznek. A gyakorlatban két nehézség van. Roll (1977) rámutatott, hogy a valódi piaci portfólió (minden vagyontárgy, ingatlan, humán tőke is) nem figyelhető meg, ezért a modell szigorúan nem is tesztelhető, csak egy index közelítésével. Az empirikus tesztek (Black, Jensen és Scholes 1972; Fama és MacBeth 1973) azt találták, hogy az SML a valóságban laposabb a vártnál, Fama és French (1992) pedig azt, hogy a béta önmagában alig magyarázza a hozamkülönbségeket, a vállalatméret és a könyv szerinti/piaci érték arány viszont igen. Ez vezetett a faktormodellekhez. A CAPM ennek ellenére a gyakorlat alapmodellje maradt: a tőkeköltség becslésénél, a teljesítményértékelésnél (alfa) és a kockázat gondolkodási keretének megadásánál.</p>
</section>

<section class="sec" id="capm-div">
<h2><span class="num">1</span>Diverzifikáció: melyik kockázat tűnik el?</h2>
<div class="tiles">
  <div class="tile t1"><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 30 L16 18 L28 24 L40 10 L52 16 L60 6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4 34 L16 22 L28 28 L40 14 L52 20 L60 10" fill="none" stroke="currentColor" stroke-width="3" opacity=".45"/></svg>
    <b>Szisztematikus kockázat</b><p>Kamat, infláció, konjunktúra: minden részvényt egyszerre mozgat. <strong>Megmarad</strong>, ezért jár prémium.</p></div>
  <div class="tile t2"><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 20 L14 8 L24 30 L34 12 L44 28 L54 14 L60 22" fill="none" stroke="currentColor" stroke-width="3"/></svg>
    <b>Egyedi kockázat</b><p>Egy cég saját ügyei: sztrájk, új termék, per. Sok részvénynél <strong>kiátlagolódik</strong>.</p></div>
</div>
<div class="split">
  <div>
    <p>$N$ részvény egyenlő súllyal, mindegyik szórása $\sigma$, páronkénti korrelációjuk $\rho$:</p>
    <div class="fcard"><span class="flabel">Portfólió varianciája</span>$$\sigma_P^2 = \underbrace{\htmlClass{c-idio}{\frac{\sigma^2}{N}}}_{\text{egyedi}} + \underbrace{\htmlClass{c-sys}{\Big(1-\frac{1}{N}\Big)\rho\,\sigma^2}}_{\text{közös}}$$</div>
    <p>Az első tag $N$ növelésével nullához tart, a második $\rho\sigma^2$-hez. Ez a padló a szisztematikus kockázat.</p>
  </div>
  <div class="viz" id="viz-div"></div>
</div>
</section>

<section class="sec" id="capm-ket">
<h2><span class="num">2</span>Két kockázatos eszköz portfóliója</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Várható hozam: súlyozott átlag</span>$$E(r_P) = w_D E(r_D) + w_E E(r_E)$$</div>
  <div class="fcard"><span class="flabel">Variancia: a kovariancia is számít</span>$$\sigma_P^2 = w_D^2\sigma_D^2 + w_E^2\sigma_E^2 + 2w_Dw_E\rho_{DE}\sigma_D\sigma_E$$</div>
</div>
<div class="callout"><b>A lényeg:</b> amíg $\rho_{DE} &lt; 1$, a portfólió szórása kisebb az egyedi szórások súlyozott átlagánál. A görbe ezért hajlik balra a két eszköz közötti egyeneshez képest. Mozgasd a korreláció csúszkát, és figyeld a görbét!</div>
<div class="viz" id="viz-front"></div>
<details class="derive"><summary>Képletek: minimális varianciájú és optimális kockázatos portfólió</summary>
  <p>Minimális varianciájú portfólió (a görbe bal csúcsa):</p>
  $$w_D^{\min} = \frac{\sigma_E^2 - \operatorname{Cov}(r_D,r_E)}{\sigma_D^2 + \sigma_E^2 - 2\operatorname{Cov}(r_D,r_E)}$$
  <p>Optimális kockázatos portfólió (az érintési pont), többlethozamokkal $R_D = E(r_D) - r_f$, $R_E = E(r_E) - r_f$:</p>
  $$w_D^{*} = \frac{R_D\,\sigma_E^2 - R_E\operatorname{Cov}(r_D,r_E)}{R_D\,\sigma_E^2 + R_E\,\sigma_D^2 - (R_D + R_E)\operatorname{Cov}(r_D,r_E)}$$
</details>
</section>

<section class="sec" id="capm-cml">
<h2><span class="num">3</span>Kockázatmentes eszköz, CML és a szeparációs tétel</h2>
<div class="split">
  <div>
    <p>Kockázatmentes eszközt ($r_f$) keverve egy kockázatos portfólióval egyenest kapunk. A meredeksége a Sharpe-mutató, és a legmeredekebb egyenes a legjobb:</p>
    <div class="fcard"><span class="flabel">Sharpe-mutató</span>$$S_P = \frac{E(r_P) - r_f}{\sigma_P}$$</div>
    <p>A szeparációs tétel két lépésre bontja a döntést:</p>
    <ol class="steps">
      <li><b>Mit vegyek?</b> Mindenki ugyanazt az optimális kockázatos portfóliót választja.</li>
      <li><b>Mennyit?</b> A kockázatkerülés ($A$) csak azt dönti el, a vagyon mekkora része ($y$) megy bele:
        $$y^* = \frac{E(r_P) - r_f}{A\,\sigma_P^2}$$</li>
    </ol>
  </div>
  <div class="viz" id="viz-alloc"></div>
</div>
<p>Ha minden befektető így gondolkodik, az optimális kockázatos portfólió maga a <b>piaci portfólió</b> ($M$), az egyenes neve pedig <b>tőkepiaci egyenes (CML)</b>:</p>
<div class="fcard wide"><span class="flabel">CML: csak hatékony portfóliókra</span>$$E(r_C) = r_f + \frac{E(r_M) - r_f}{\sigma_M}\,\sigma_C$$</div>
</section>

<section class="sec" id="capm-sml">
<h2><span class="num">4</span>CAPM és az értékpapír-piaci egyenes (SML)</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A kockázat mértéke</span>$$\beta_i = \frac{\operatorname{Cov}(r_i, r_M)}{\sigma_M^2}$$</div>
  <div class="fcard"><span class="flabel">SML: minden eszközre</span>$$E(r_i) = r_f + \beta_i\big(E(r_M)-r_f\big)$$</div>
</div>
<div class="tiles">
  <div class="tile good"><b>SML felett: $\alpha &gt; 0$</b><p>Kockázatához képest többet hoz, tehát <strong>alulárazott</strong>. Vétel.</p></div>
  <div class="tile bad"><b>SML alatt: $\alpha &lt; 0$</b><p>Kockázatához képest kevesebbet hoz, tehát <strong>túlárazott</strong>. Eladás.</p></div>
</div>
<div class="fcard wide"><span class="flabel">Alfa</span>$$\alpha_i = E(r_i)_{\text{saját becslés}} - \big[r_f + \beta_i(E(r_M)-r_f)\big]$$</div>
<div class="viz" id="viz-sml"></div>
</section>

<section class="sec" id="capm-beta">
<h2><span class="num">5</span>A béta részletesen</h2>

<h3>Mit mér a béta?</h3>
<div class="fcard wide"><span class="flabel">Három egyenértékű alak</span>$$\beta_i = \frac{\operatorname{Cov}(r_i, r_M)}{\sigma_M^2} = \htmlClass{c-beta}{\rho_{iM}}\cdot\htmlClass{c-prem}{\frac{\sigma_i}{\sigma_M}} = \text{a regressziós egyenes meredeksége}$$</div>
<div class="split">
  <div>
    <p><b>Szó szerint:</b> ha a piaci többlethozam 1 százalékponttal nő, a részvényé várhatóan $\beta_i$ százalékponttal. $\beta = 1{,}5$ mellett egy +2%-os piaci hónapban +3%-ot, egy −2%-osban −3%-ot várunk.</p>
    <p>A béta <b>két dolog szorzata</b>: mennyire szoros a kapcsolat a piaccal ($\rho_{iM}$), és mennyire ingadozik a részvény a piachoz képest ($\sigma_i/\sigma_M$). Egy nagy szórású részvény bétája is lehet kicsi, ha alig korrelál a piaccal. Próbáld ki a csúszkákkal!</p>
  </div>
  <div class="viz" id="viz-beta"></div>
</div>

<h3>Hol van egy béta a skálán?</h3>
<div class="viz" id="viz-scale"></div>
<p class="small">Minden eszköz bétájának piaci súlyokkal vett átlaga pontosan 1: $\sum_i w_i\beta_i = 1$.</p>

<h3>Miért a béta, és nem a szórás?</h3>
<p>A piaci portfólió kockázatából az $i$. eszköz pontosan $w_i\beta_i$ arányban részesedik. Egy diverzifikált befektetőnek ez számít, mert az egyedi rész kiátlagolódik. Egyensúlyban a prémium és a kockázati hozzájárulás aránya minden eszközre azonos, ebből jön a CAPM.</p>
<details class="derive"><summary>Levezetés</summary>
  $$\sigma_M^2 = \operatorname{Cov}\Big(\sum_i w_i r_i,\ r_M\Big) = \sum_i w_i \operatorname{Cov}(r_i, r_M) = \sigma_M^2 \sum_i w_i \beta_i$$
  $$\frac{E(r_i) - r_f}{\beta_i} = \frac{E(r_M) - r_f}{1} \quad\Longrightarrow\quad E(r_i) = r_f + \beta_i\big(E(r_M) - r_f\big)$$
</details>

<h3>A kockázat felbontása az indexmodellben</h3>
<p>Az indexmodell: $R_i = \alpha_i + \beta_i R_M + e_i$, ahol $e_i$ a piactól független egyedi tag.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Teljes = szisztematikus + egyedi</span>$$\sigma_i^2 = \htmlClass{c-sys}{\beta_i^2\sigma_M^2} + \htmlClass{c-idio}{\sigma^2(e_i)}$$</div>
  <div class="fcard"><span class="flabel">Két részvény csak a piacon át kapcsolódik</span>$$\operatorname{Cov}(r_i, r_j) = \beta_i\beta_j\sigma_M^2$$</div>
  <div class="fcard"><span class="flabel">Szisztematikus arány</span>$$R^2 = \frac{\beta_i^2\sigma_M^2}{\sigma_i^2} = \rho_{iM}^2$$</div>
  <div class="fcard"><span class="flabel">Korrelációk</span>$$\operatorname{Corr}(r_i, r_j) = \rho_{iM}\,\rho_{jM}$$</div>
</div>
<p>A nagy előny: $n$ részvényhez nem kell $n(n-1)/2$ kovariancia, elég $n$ béta, $n$ egyedi variancia és a piac varianciája.</p>

<h3>Portfólió bétája és célbéta</h3>
<div class="split">
  <div>
    <div class="fcard"><span class="flabel">A béta lineáris a súlyokban</span>$$\beta_P = \sum_i w_i\beta_i$$</div>
    <p>Kockázatmentes eszközből ($\beta = 0$) és a piacból ($\beta = 1$) $w$ piaci súllyal $\beta_P = w$. Így bármilyen célbéta beállítható.</p>
  </div>
  <div class="viz" id="viz-target"></div>
</div>

<h3>A becslés gyakorlata</h3>
<div class="cards4">
  <div class="mini"><b>Időszak</b><p>5 év havi (60 adat) vagy 2 év heti. Hosszabb = kisebb hiba, de a béta közben változhat.</p></div>
  <div class="mini"><b>Index</b><p>A valódi piaci portfólió nem figyelhető meg: S&amp;P 500, MSCI World, BUX. Más index, más béta.</p></div>
  <div class="mini"><b>Többlethozam</b><p>Elméletileg $r - r_f$ értékeket regresszálunk egymásra.</p></div>
  <div class="mini"><b>Standard hiba</b><p>$SE(\hat\beta) \approx \sigma(e)/(\sigma_M\sqrt{n})$, egyedi részvénynél gyakran 0,2–0,3.</p></div>
</div>

<h3>A béták 1 felé húznak: korrigált béta</h3>
<div class="split">
  <div>
    <div class="fcard"><span class="flabel">Blume-féle korrekció (pl. Bloomberg)</span>$$\beta_{\text{korr}} = \tfrac{2}{3}\,\hat\beta + \tfrac{1}{3}\cdot 1$$</div>
    <p>A cégek idővel nagyobbak, diverzifikáltabbak lesznek, és a szélsőséges becslések részben csak zajok. Rosenberg és Guy szerint a jövőbeli bétát a nyereség és a cash flow szórása, az EPS-növekedés, a méret, az osztalékhozam és az adósság/eszköz arány segít előre jelezni.</p>
  </div>
  <div class="viz" id="viz-adj"></div>
</div>

<h3>Kiegészítés: tőkeáttétel és béta</h3>
<div class="fcard wide"><span class="flabel">Hamada-összefüggés</span>$$\beta_L = \beta_U\Big[1 + (1-T)\frac{D}{E}\Big]$$</div>
<p>A részvény bétája az üzleti kockázatot és a finanszírozási kockázatot is tartalmazza, ezért egy iparágon belül a nagyobb adósságú cég bétája magasabb.</p>

<h3>Kidolgozott példa: béta kézzel</h3>
<div class="split">
  <div>
    <table class="t">
      <tr><th>t</th><th>$R_M$</th><th>$R_i$</th><th>$\Delta R_M$</th><th>$\Delta R_i$</th><th>szorzat</th><th>$\Delta R_M^2$</th></tr>
      <tr><td>1</td><td>2</td><td>3</td><td>1</td><td>2</td><td>2</td><td>1</td></tr>
      <tr><td>2</td><td>−1</td><td>−2</td><td>−2</td><td>−3</td><td>6</td><td>4</td></tr>
      <tr><td>3</td><td>3</td><td>5</td><td>2</td><td>4</td><td>8</td><td>4</td></tr>
      <tr><td>4</td><td>−2</td><td>−3</td><td>−3</td><td>−4</td><td>12</td><td>9</td></tr>
      <tr><td>5</td><td>3</td><td>2</td><td>2</td><td>1</td><td>2</td><td>4</td></tr>
      <tr><th>Σ / átlag</th><th>1</th><th>1</th><th></th><th></th><th>30</th><th>22</th></tr>
    </table>
    <p class="small">Többlethozamok %-ban; $\Delta$ = eltérés az átlagtól.</p>
    $$\hat\beta = \frac{30}{22} \approx 1{,}36, \qquad \hat\alpha = 1 - 1{,}36\cdot 1 = -0{,}36\%$$
    <p>$\rho = 30/\sqrt{22\cdot46} \approx 0{,}94$, így $R^2 \approx 0{,}89$: a mozgás 89%-a piaci.</p>
  </div>
  <div class="viz" id="viz-worked"></div>
</div>
</section>

<section class="sec" id="capm-scl">
<h2><span class="num">6</span>A béta becslése regresszióval (SCL)</h2>
<div class="fcard wide"><span class="flabel">Értékpapír-karakterisztikus egyenes</span>$$r_{i,t} - r_{f,t} = \alpha_i + \beta_i\,(r_{M,t} - r_{f,t}) + e_{i,t}$$</div>
<p>A tengelymetszet az alfa, a meredekség a béta, a pontok szóródása az egyedi kockázat. Állítsd a zajt nagyra, és nézd, mennyire bizonytalan lesz a becslés!</p>
<div class="viz" id="viz-scl"></div>
</section>

<section class="sec" id="capm-szotar">
<h2><span class="num">7</span>Szótár</h2>
<div class="glossary">
  <div><b>Szisztematikus kockázat</b><i>systematic / market risk</i><p>Nem diverzifikálható, ezért ezt fizeti meg a piac.</p></div>
  <div><b>Egyedi kockázat</b><i>firm-specific / idiosyncratic risk</i><p>Diverzifikációval eltüntethető.</p></div>
  <div><b>SML</b><i>Security Market Line</i><p>Várható hozam a béta függvényében, minden eszközre.</p></div>
  <div><b>CML</b><i>Capital Market Line</i><p>Várható hozam a szórás függvényében, csak hatékony portfóliókra.</p></div>
  <div><b>SCL</b><i>Security Characteristic Line</i><p>Regressziós egyenes, meredeksége a béta.</p></div>
  <div><b>Alfa</b><i>alpha</i><p>Az SML-hez képesti többlethozam.</p></div>
  <div><b>Sharpe-mutató</b><i>Sharpe ratio</i><p>Egységnyi teljes kockázatra jutó kockázati prémium.</p></div>
  <div><b>Tőkeallokációs egyenes</b><i>Capital Allocation Line</i><p>Kockázatmentes eszköz és egy kockázatos portfólió keverékei.</p></div>
</div>
</section>

<section class="sec" id="capm-hibak">
<h2><span class="num">8</span>Gyakori hibák a vizsgán</h2>
<div class="compare">
  <div class="bad"><b>✗ „A CML és az SML ugyanaz.”</b><p class="ok">✓ A CML tengelye a <i>szórás</i>, és csak hatékony portfóliókra érvényes. Az SML tengelye a <i>béta</i>, és minden eszközre.</p></div>
  <div class="bad"><b>✗ „A kockázati prémiumból még kivonom r<sub>f</sub>-et.”</b><p class="ok">✓ $E(r_M) - r_f$ már maga a prémium. Ha a feladat ezt adja meg, nincs több kivonás.</p></div>
  <div class="bad"><b>✗ „SML felett = túlárazott.”</b><p class="ok">✓ Felette nagy a várható hozam, tehát alacsony az ár: <b>alulárazott</b>.</p></div>
  <div class="bad"><b>✗ „Nagy szórás = nagy várható hozam.”</b><p class="ok">✓ Csak a béta számít. Nagy szórású, alacsony bétájú részvény várható hozama alacsony.</p></div>
</div>
<p class="small">A modell feltevéseit részletesen lásd az <a href="#capm-elmelet">Elméleti háttér</a> részben.</p>
</section>

<section class="sec" id="capm-quiz">
<h2><span class="num">9</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>$r_f = 4\%$, $E(r_M) = 10\%$, $\beta = 1{,}5$. Mennyi a CAPM szerinti várható hozam?</summary>
<div class="ans">$E(r) = 4\% + 1{,}5\cdot(10\% - 4\%) = 13\%$.</div></details>
<details><summary>Az előző részvényre egy elemző 15%-ot vár. Mennyi az alfa, mit tennél?</summary>
<div class="ans">$\alpha = 15\% - 13\% = +2\%$. SML feletti, alulárazott: vétel.</div></details>
<details><summary>Szórás 40%, béta 1,2, piaci szórás 20%. Mekkora az egyedi szórás és az $R^2$?</summary>
<div class="ans">Szisztematikus: $1{,}2^2 \cdot 0{,}2^2 = 0{,}0576$. Teljes: $0{,}16$. Egyedi variancia $0{,}1024$, így $\sigma(e) = 32\%$. $R^2 = 0{,}36$.</div></details>
<details><summary>40% van $\beta = 0{,}8$, 60% $\beta = 1{,}3$ részvényben. Mennyi a portfólió bétája?</summary>
<div class="ans">$\beta_P = 0{,}4\cdot0{,}8 + 0{,}6\cdot1{,}3 = 1{,}1$.</div></details>
<details><summary>$E(r_D) = 8\%$, $\sigma_D = 12\%$, $E(r_E) = 13\%$, $\sigma_E = 20\%$, $\rho = 0{,}3$, $r_f = 5\%$. Mi az optimális kockázatos portfólió?</summary>
<div class="ans">$\operatorname{Cov} = 0{,}0072$, $R_D = 3\%$, $R_E = 8\%$:
$$w_D^* = \frac{0{,}03\cdot0{,}04 - 0{,}08\cdot0{,}0072}{0{,}03\cdot0{,}04 + 0{,}08\cdot0{,}0144 - 0{,}11\cdot0{,}0072} = 0{,}40$$
$w_E^* = 0{,}60$, $E(r_P) = 11\%$, $\sigma_P \approx 14{,}2\%$, Sharpe $\approx 0{,}42$. Ellenőrizd a 2. ábrán!</div></details>
<details><summary>Korreláció a piaccal 0,6, szórás 30%, piaci szórás 18%. Mennyi a béta, és mekkora a szisztematikus rész?</summary>
<div class="ans">$\beta = 0{,}6\cdot0{,}30/0{,}18 = 1{,}0$. $R^2 = \rho^2 = 0{,}36$: hiába 1 a béta, a variancia 64%-a egyedi.</div></details>
<details><summary>A becsült béta 1,6. Mennyi a korrigált béta?</summary>
<div class="ans">$\tfrac23\cdot1{,}6 + \tfrac13 = 1{,}4$.</div></details>
<details><summary>Csak piac és kockázatmentes eszköz: hogyan lesz $\beta_P = 0{,}7$? Mennyi a várható hozam ($r_f = 3\%$, $E(r_M) = 9\%$)?</summary>
<div class="ans">70% piac, 30% kockázatmentes. $E(r_P) = 3\% + 0{,}7\cdot6\% = 7{,}2\%$.</div></details>
<details><summary>Két részvény bétája 0,8 és 1,5, a piaci szórás 20%. Mennyi a kovarianciájuk?</summary>
<div class="ans">$\operatorname{Cov} = 0{,}8\cdot1{,}5\cdot0{,}04 = 0{,}048$.</div></details>
<details><summary>Adósságmentes béta 0,9, új $D/E = 0{,}5$, adó 20%. Mennyi a részvény bétája?</summary>
<div class="ans">$\beta_L = 0{,}9\cdot[1 + 0{,}8\cdot0{,}5] = 1{,}26$.</div></details>
</div>
</section>
`;

  function vizDiversification(root) {
    root.innerHTML = `<div class="viz-title">Portfólió szórása a részvények számának függvényében</div>
      <div class="viz-note">Egyenlő súlyok, minden részvény szórása és páronkénti korrelációja azonos.</div><div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ctr = root.querySelector('.controls');
    const s = slider(ctr, { label: 'Egyedi szórás σ', min: 0.2, max: 0.7, step: 0.01, value: 0.5, format: p0 }, upd);
    const r = slider(ctr, { label: 'Korreláció ρ', min: 0, max: 0.8, step: 0.01, value: 0.15, format: n2 }, upd);
    function upd() {
      const sig = s.value, rho = r.value, data = [];
      for (let n = 1; n <= 100; n++) data.push([n, Math.sqrt(sig * sig / n + (1 - 1 / n) * rho * sig * sig)]);
      const floor = Math.sqrt(rho) * sig;
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 100], label: 'Részvények száma (N)', format: num(0) },
        y: { domain: [0, 0.75], label: 'Portfólió szórása', format: p0 },
        legend: [{ label: 'Portfólió szórása', color: C1 }, { label: 'Szisztematikus kockázat (alsó korlát)', color: C2 }],
        series: [{ type: 'line', data, color: C1, name: 'Portfólió szórása' }, { type: 'hline', value: floor, color: C2, dash: '6 4' }],
        tooltip: p => `N = ${p[0]}<br>σ<sub>P</sub> = ${p1(p[1])}<br>ebből egyedi rész: ${p1(p[1] - floor)}`,
        ariaLabel: 'A portfólió szórása csökken a részvények számával, és a szisztematikus kockázathoz tart.',
      });
      const at20 = data[19][1];
      root.querySelector('.readout').innerHTML = `<span>1 részvény: <b>${p1(sig)}</b></span><span>20 részvény: <b>${p1(at20)}</b></span>
        <span>Végtelen sok: <b>${p1(floor)}</b></span><span>20 részvénynél az eltüntethető kockázat <b>${p0((sig - at20) / (sig - floor || 1))}</b>-a már eltűnt</span>`;
      const A = sig * sig / 20, B = (1 - 1 / 20) * rho * sig * sig;
      explain(root.querySelector('.calcbox'), null, [
        ['A portfólió varianciája két tagból áll: az <b>egyedi</b> rész N-nel osztódik (ez tűnik el), a <b>közös</b> rész a korreláción keresztül megmarad.', String.raw`\sigma_P^2 = \frac{\sigma^2}{N} + \Big(1-\frac{1}{N}\Big)\rho\,\sigma^2`],
        [`Behelyettesítünk N = 20, σ = ${p0(sig)}, ρ = ${n2(rho)} értékekkel. Az első tag az egyedi, a második a közös variancia:`, String.raw`\sigma_P^2 = \frac{${F(sig)}^2}{20} + \Big(1-\frac{1}{20}\Big)\cdot ${F(rho)}\cdot ${F(sig)}^2 = ${F(A, 4)} + ${F(B, 4)} = ${F(A + B, 4)}`],
        ['A szórás a variancia gyöke:', String.raw`\sigma_P = \sqrt{${F(A + B, 4)}} = ${Pc(at20)}`],
        ['Végtelen sok részvénynél az első tag nullához tart, csak a közös rész marad. Ez a szisztematikus kockázat, a narancs vonal:', String.raw`\sigma_P \to \sqrt{\rho}\,\sigma = \sqrt{${F(rho)}}\cdot ${F(sig)} = ${Pc(floor)}`],
        ['Az eltüntethető rész (1 részvény és a padló különbsége) ekkora hányada tűnt el 20 részvénynél:', String.raw`\frac{${Pc(sig, 1)} - ${Pc(at20)}}{${Pc(sig, 1)} - ${Pc(floor)}} = ${Pc((sig - at20) / (sig - floor || 1), 0)}`],
      ]);
    }
    upd();
  }

  function vizFrontier(root) {
    root.innerHTML = `<div class="viz-title">Két eszköz lehetséges portfóliói, minimális varianciájú és optimális portfólió</div>
      <div class="viz-note">Kötvényalap: E(r)=8%, σ=12%. Részvényalap: E(r)=13%, σ=20% (BKM példa). A szaggatott rész short pozíciót jelent.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ED = 0.08, SD = 0.12, EE = 0.13, SE = 0.20;
    const ctr = root.querySelector('.controls');
    const r = slider(ctr, { label: 'Korreláció ρ', min: -1, max: 0.8, step: 0.05, value: 0.3, format: n2 }, upd);
    const f = slider(ctr, { label: 'Kockázatmentes hozam r<sub>f</sub>', min: 0, max: 0.06, step: 0.005, value: 0.05, format: p1 }, upd);
    const port = wD => { const wE = 1 - wD, cov = r.value * SD * SE;
      return [Math.sqrt(Math.max(0, wD * wD * SD * SD + wE * wE * SE * SE + 2 * wD * wE * cov)), wD * ED + wE * EE, wD]; };
    function upd() {
      const cov = r.value * SD * SE, rf = f.value;
      const wMin = (SE * SE - cov) / (SD * SD + SE * SE - 2 * cov), pMin = port(wMin);
      const RD = ED - rf, RE = EE - rf, den = RD * SE * SE + RE * SD * SD - (RD + RE) * cov;
      const wT = (RD * SE * SE - RE * cov) / den, pT = port(wT);
      // a görbe mindig érje el a nevezetes pontokat (short pozíciók esetén is)
      const wLo = Math.min(-0.5, wT - 0.3, wMin - 0.3), wHi = Math.max(1.5, wT + 0.3, wMin + 0.3);
      const solid = [], dashL = [], dashR = [];
      for (let w = wLo; w <= wHi + 1e-9; w += (wHi - wLo) / 300) { const p = port(w); (w < -1e-9 ? dashR : w > 1 + 1e-9 ? dashL : solid).push(p); }
      const ok = den > 0 && pT[1] > rf && pMin[1] > rf;
      const sharpe = ok ? (pT[1] - rf) / pT[0] : NaN;
      const series = [
        { type: 'line', data: dashR, color: C1, dash: '5 5', name: 'Portfólió (short kötvény)' },
        { type: 'line', data: dashL, color: C1, dash: '5 5', name: 'Portfólió (short részvény)' },
        { type: 'line', data: solid, color: C1, name: 'Portfólió' },
      ];
      if (ok) series.push({ type: 'line', data: [[0, rf], [2, rf + sharpe * 2]], color: C3, name: 'Tőkeallokációs egyenes', hover: false });
      series.push({ type: 'points', data: [[pMin[0], pMin[1], pMin[2]]], color: C2, r: 6, name: 'Minimális varianciájú portfólió' });
      if (ok) series.push({ type: 'points', data: [[pT[0], pT[1], pT[2]]], color: C3, r: 6, name: 'Optimális kockázatos portfólió (P)' });
      series.push({ type: 'points', data: [[SD, ED, 1], [SE, EE, 0]], color: MUTED, r: 5, name: 'Egyedi eszköz' });
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 0.3], label: 'Szórás (σ)', format: p0 },
        y: { domain: [0, 0.18], label: 'Várható hozam E(r)', format: p0 },
        legend: [{ label: 'Lehetséges portfóliók', color: C1 }, { label: 'Tőkeallokációs egyenes (CAL)', color: C3 },
          { label: 'Minimális variancia', color: C2, point: true }, { label: 'Optimális kockázatos portfólió', color: C3, point: true }],
        series,
        labels: [{ x: SD, y: ED, text: 'Kötvény (D)' }, { x: SE, y: EE, text: 'Részvény (E)' },
          ...(ok ? [{ x: pT[0], y: pT[1], text: 'P', bold: true }, { x: pMin[0], y: pMin[1], text: 'Min. var.' }] : [])],
        tooltip: (p, s) => `<b>${s.name}</b><br>σ = ${p1(p[0])}, E(r) = ${p1(p[1])}` + (p[2] !== undefined ? `<br>Kötvény súlya: ${p0(p[2])}, részvényé: ${p0(1 - p[2])}` : ''),
        ariaLabel: 'Két eszközből álló portfóliók a szórás–várható hozam síkon.',
      });
      root.querySelector('.readout').innerHTML = `<span>Min. variancia: w<sub>D</sub> = <b>${p1(wMin)}</b>, σ = <b>${p1(pMin[0])}</b>, E(r) = <b>${p1(pMin[1])}</b></span>` +
        (ok ? `<span>Optimális: w<sub>D</sub> = <b>${p1(wT)}</b>, σ = <b>${p1(pT[0])}</b>, E(r) = <b>${p1(pT[1])}</b>, Sharpe = <b>${n2(sharpe)}</b></span>`
            : `<span>Ennél az r<sub>f</sub>-nél nincs érintési pont a front felső ágán (r<sub>f</sub> ≥ a min. variancia hozama).</span>`);
      const RDv = ED - rf, REv = EE - rf;
      explain(root.querySelector('.calcbox'), null, [
        [`Először a kovariancia a korrelációból: a két szórás szorzata szorozva ρ-val.`, String.raw`\operatorname{Cov}(r_D,r_E) = \rho\,\sigma_D\sigma_E = ${FP(r.value)}\cdot ${F(SD)}\cdot ${F(SE)} = ${F(cov, 4)}`],
        ['A minimális varianciájú portfólió kötvénysúlya (a görbe bal csúcsa):', String.raw`w_D^{\min} = \frac{\sigma_E^2 - \operatorname{Cov}}{\sigma_D^2 + \sigma_E^2 - 2\operatorname{Cov}} = \frac{${F(SE * SE, 4)} - ${FP(cov, 4)}}{${F(SD * SD, 4)} + ${F(SE * SE, 4)} - 2\cdot ${FP(cov, 4)}} = ${F(wMin, 3)}`],
        [`Ennek várható hozama a súlyozott átlag, szórása a varianciaképletből jön (a részvény súlya 1 − w<sub>D</sub> = ${F(1 - wMin, 3).replace('{,}', ',')}):`, String.raw`E(r) = ${FP(wMin, 3)}\cdot 8\% + ${FP(1 - wMin, 3)}\cdot 13\% = ${Pc(pMin[1])}, \quad \sigma = ${Pc(pMin[0])}`],
        ...(ok ? [
          [`Az optimális portfólióhoz többlethozamok kellenek (hozam mínusz r<sub>f</sub> = ${p1(rf)}):`, String.raw`R_D = 8\% - ${Pc(rf, 1)} = ${Pc(RDv, 1)}, \qquad R_E = 13\% - ${Pc(rf, 1)} = ${Pc(REv, 1)}`],
          ['Az érintési pont kötvénysúlya:', String.raw`w_D^{*} = \frac{${F(RDv, 3)}\cdot ${F(SE * SE, 4)} - ${F(REv, 3)}\cdot ${FP(cov, 4)}}{${F(RDv, 3)}\cdot ${F(SE * SE, 4)} + ${F(REv, 3)}\cdot ${F(SD * SD, 4)} - ${F(RDv + REv, 3)}\cdot ${FP(cov, 4)}} = ${F(wT, 3)}`],
          [`Ezzel a portfólió hozama, szórása és Sharpe-mutatója (az egyenes meredeksége). ${wT < 0 || wT > 1 ? 'A súly 0 és 1 közé nem esik: ez short pozíciót jelent.' : ''}`, String.raw`E(r_P) = ${Pc(pT[1])}, \quad \sigma_P = ${Pc(pT[0])}, \quad S_P = \frac{${Pc(pT[1])} - ${Pc(rf, 1)}}{${Pc(pT[0])}} = ${F(sharpe)}`],
        ] : [[`Itt r<sub>f</sub> (${p1(rf)}) nem kisebb a minimális varianciájú portfólió hozamánál, ezért a front felső ágát egyetlen r<sub>f</sub>-ből húzott egyenes sem érinti: nincs optimális kockázatos portfólió.`, null]]),
      ]);
    }
    upd();
  }

  function vizSML(root) {
    root.innerHTML = `<div class="viz-title">Értékpapír-piaci egyenes és egy részvény alfája</div>
      <div class="viz-note">Állítsd be a piacot, majd a részvény bétáját és a rá vonatkozó saját hozamvárakozásodat.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;

    const ctr = root.querySelector('.controls');
    const rf = slider(ctr, { label: 'r<sub>f</sub>', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const em = slider(ctr, { label: 'E(r<sub>M</sub>)', min: 0.04, max: 0.15, step: 0.005, value: 0.10, format: p1 }, upd);
    const b = slider(ctr, { label: 'Részvény bétája β', min: 0, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const ex = slider(ctr, { label: 'Várt hozam (elemző)', min: 0, max: 0.25, step: 0.005, value: 0.15, format: p1 }, upd);
    function upd() {
      const capm = rf.value + b.value * (em.value - rf.value), alpha = ex.value - capm;
      const line = []; for (let x = 0; x <= 2.0001; x += 0.05) line.push([+x.toFixed(2), rf.value + x * (em.value - rf.value)]);
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 2], label: 'Béta (β)', format: num(1), ticks: 4 },
        y: { domain: [0, 0.26], label: 'Várható hozam E(r)', format: p0 },
        legend: [{ label: 'SML', color: C1 }, { label: 'Piaci portfólió (β = 1)', color: MUTED, point: true }, { label: 'Részvény', color: C2, point: true }],
        series: [
          { type: 'line', data: line, color: C1, name: 'SML' },
          { type: 'segment', from: [b.value, capm], to: [b.value, ex.value], color: alpha >= 0 ? 'var(--good)' : 'var(--bad)', width: 2, dash: '3 3' },
          { type: 'points', data: [[1, em.value]], color: MUTED, r: 6, name: 'Piaci portfólió' },
          { type: 'points', data: [[b.value, ex.value]], color: C2, r: 7, name: 'Részvény' },
        ],
        labels: [{ x: b.value, y: (capm + ex.value) / 2, text: 'α = ' + p1(alpha), dx: 10, dy: 4, bold: true }, { x: 1, y: em.value, text: 'M', dx: -10, dy: -8, anchor: 'end' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>β = ${n2(p[0])}<br>E(r) = ${p1(p[1])}`,
        ariaLabel: 'Az SML és egy részvény helyzete hozzá képest.',
      });
      const verdict = Math.abs(alpha) < 0.0025 ? 'az SML-en van: helyesen árazott'
        : alpha > 0 ? 'az SML <b>felett</b> van: <b>alulárazott</b> (vétel)' : 'az SML <b>alatt</b> van: <b>túlárazott</b> (eladás)';
      root.querySelector('.readout').innerHTML = `<span>Piaci kockázati prémium: <b>${p1(em.value - rf.value)}</b></span>
        <span>CAPM szerinti hozam: <b>${p1(capm)}</b></span><span>Alfa: <b>${p1(alpha)}</b></span><span>A részvény ${verdict}</span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['A piaci kockázati prémium: ennyivel hoz többet a piac a kockázatmentes eszköznél.', String.raw`E(r_M) - r_f = ${Pc(em.value, 1)} - ${Pc(rf.value, 1)} = ${Pc(em.value - rf.value, 1)}`],
        [`A CAPM szerinti (egyensúlyi) hozam: a kockázatmentes hozamhoz hozzáadjuk a prémium β-szorosát (β = ${n2(b.value)}).`, String.raw`E(r_i) = ${Pc(rf.value, 1)} + ${F(b.value)}\cdot ${Pc(em.value - rf.value, 1)} = ${Pc(capm)}`],
        ['Az alfa a saját (elemzői) várakozásod és a CAPM-hozam különbsége:', String.raw`\alpha = ${Pc(ex.value, 1)} - ${Pc(capm)} = ${Pc(alpha)}`],
        [alpha > 0.0025 ? 'Pozitív alfa: a részvény többet hoz, mint amennyit a kockázata indokol. Ez csak úgy lehet, ha az ára alacsony, tehát <b>alulárazott</b>; a pontja az SML felett van.'
          : alpha < -0.0025 ? 'Negatív alfa: kevesebbet hoz, mint amennyit a kockázata indokol, tehát az ára túl magas: <b>túlárazott</b>; a pontja az SML alatt van.'
          : 'Az alfa közel nulla: a részvény helyesen árazott, rajta van az SML-en.', null],
      ]);
    }
    upd();
  }


  function vizBeta(root) {
    root.innerHTML = `<div class="viz-title">A béta két összetevője és a kockázat felbontása</div>
      <div class="viz-note">β = ρ · σ<sub>i</sub> / σ<sub>M</sub>. A sáv a részvény teljes varianciáját bontja szisztematikus és egyedi részre.</div>
      <div class="controls"></div><div class="bars"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ctr = root.querySelector('.controls');
    const rho = slider(ctr, { label: 'Korreláció a piaccal ρ', min: -0.5, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const si = slider(ctr, { label: 'Részvény szórása σ<sub>i</sub>', min: 0.05, max: 0.6, step: 0.01, value: 0.30, format: p0 }, upd);
    const sm = slider(ctr, { label: 'Piac szórása σ<sub>M</sub>', min: 0.08, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    function upd() {
      const b = rho.value * si.value / sm.value, tot = si.value ** 2, sys = (b * sm.value) ** 2, idio = tot - sys, sh = sys / tot;
      const cls = b < 0 ? 'negatív béta: a piaccal ellentétesen mozog' : b < 0.05 ? 'gyakorlatilag piacfüggetlen' : b < 0.95 ? 'defenzív' : b <= 1.05 ? 'a piaccal együtt mozog' : 'agresszív';
      root.querySelector('.bars').innerHTML = `
        <div style="display:flex;height:34px;border-radius:6px;overflow:hidden;margin:6px 0 4px;gap:2px">
          <div title="Szisztematikus variancia" style="width:${(sh * 100).toFixed(1)}%;background:var(--series-1)"></div>
          <div title="Egyedi variancia" style="flex:1;background:var(--series-2)"></div></div>
        <div class="legend"><span><i style="background:var(--series-1)"></i>Szisztematikus: β²σ<sub>M</sub>² = ${num(4)(sys)} (${p0(sh)})</span>
          <span><i style="background:var(--series-2)"></i>Egyedi: σ²(e) = ${num(4)(idio)} (${p0(1 - sh)})</span></div>`;
      root.querySelector('.readout').innerHTML = `<span>Béta: <b>${n2(b)}</b> (${cls})</span>
        <span>Teljes variancia σ<sub>i</sub>² = <b>${num(4)(tot)}</b></span><span>R² = ρ² = <b>${n2(rho.value ** 2)}</b></span>
        <span>+1% piaci többlethozam → várhatóan <b>${(b >= 0 ? '+' : '') + n2(b)}%</b> a részvényen</span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['A béta a korreláció és a két szórás arányának szorzata:', String.raw`\beta = \rho\,\frac{\sigma_i}{\sigma_M} = ${F(rho.value)}\cdot\frac{${F(si.value)}}{${F(sm.value)}} = ${F(b)}`],
        ['A részvény teljes varianciája a szórás négyzete:', String.raw`\sigma_i^2 = ${F(si.value)}^2 = ${F(tot, 4)}`],
        ['A szisztematikus (piaci) rész: a béta négyzete szorozva a piac varianciájával.', String.raw`\beta^2\sigma_M^2 = ${FP(b)}^2\cdot ${F(sm.value)}^2 = ${F(sys, 4)}`],
        ['Ami nem piaci, az egyedi kockázat (a különbség):', String.raw`\sigma^2(e) = ${F(tot, 4)} - ${F(sys, 4)} = ${F(idio, 4)}`],
        ['A szisztematikus rész aránya az R², ami mindig a korreláció négyzete:', String.raw`R^2 = \frac{${F(sys, 4)}}{${F(tot, 4)}} = ${F(sys / tot)} = \rho^2 = ${FP(rho.value)}^2`],
      ]);
    }
    upd();
  }

  // Szeparációs tétel: kockázatkerülés -> mennyit teszünk az optimális kockázatos portfólióba
  function vizAlloc(root) {
    root.innerHTML = `<div class="viz-title">Mennyit tegyek a kockázatos portfólióba?</div>
      <div class="viz-note">P: E(r) = 11%, σ = 14,2% (a 2. ábra alapbeállítása), r<sub>f</sub> = 5%. A narancs görbe a befektető közömbösségi görbéje.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const EP = 0.11, SP = 0.142, RF = 0.05;
    const A = slider(root.querySelector('.controls'), { label: 'Kockázatkerülés A', min: 1, max: 10, step: 0.5, value: 4, format: num(1) }, upd);
    function upd() {
      const y = (EP - RF) / (A.value * SP * SP), sC = y * SP, eC = RF + y * (EP - RF);
      const U = eC - 0.5 * A.value * sC * sC, ind = [];
      for (let s = 0; s <= 0.3001; s += 0.005) ind.push([s, U + 0.5 * A.value * s * s]);
      draw(root.querySelector('.plot'), {
        width: 520, height: 360,
        x: { domain: [0, 0.3], label: 'Szórás (σ)', format: p0, ticks: 6 },
        y: { domain: [0, 0.2], label: 'Várható hozam', format: p0 },
        legend: [{ label: 'CAL', color: C3 }, { label: 'Közömbösségi görbe', color: C2 }, { label: 'Választott portfólió (C)', color: C1, point: true }],
        series: [
          { type: 'line', data: [[0, RF], [2, RF + 2 * (EP - RF) / SP]], color: C3, hover: false },
          { type: 'line', data: ind, color: C2, dash: '6 4', hover: false },
          { type: 'points', data: [[SP, EP]], color: MUTED, r: 5, name: 'Optimális kockázatos portfólió (P)' },
          { type: 'points', data: [[sC, eC]], color: C1, r: 7, name: 'Választott teljes portfólió (C)' },
        ],
        labels: [{ x: SP, y: EP, text: 'P', dx: 8, dy: 16 }, { x: sC, y: eC, text: 'C', dx: -10, dy: -10, anchor: 'end', bold: true }],
        tooltip: (p, s) => `<b>${s.name}</b><br>σ = ${p1(p[0])}, E(r) = ${p1(p[1])}`,
      });
      root.querySelector('.readout').innerHTML = `<span>y* = <b>${p0(y)}</b> a P-be, <b>${p0(1 - y)}</b> ${y > 1 ? 'hitel (r<sub>f</sub>-en)' : 'kockázatmentesbe'}</span>
        <span>E(r<sub>C</sub>) = <b>${p1(eC)}</b>, σ<sub>C</sub> = <b>${p1(sC)}</b></span>`;
      explain(root.querySelector('.calcbox'), null, [
        [`Az optimális kockázatos arány: a kockázati prémium osztva a kockázatkerüléssel (A = ${num(1)(A.value)}) és a P varianciájával.`, String.raw`y^* = \frac{E(r_P) - r_f}{A\,\sigma_P^2} = \frac{11\% - 5\%}{${F(A.value, 1)}\cdot ${F(SP, 3)}^2} = \frac{${F(EP - RF)}}{${F(A.value * SP * SP, 4)}} = ${F(y, 3)}`],
        [y > 1 ? `y* > 1, tehát a vagyonnál többet teszünk P-be: a különbséget (${p0(y - 1)}) kockázatmentes kamaton vesszük fel hitelként.` : `A vagyon ${p0(y)}-a megy P-be, a maradék ${p0(1 - y)} kockázatmentes eszközbe.`, null],
        ['A teljes portfólió várható hozama és szórása (a kockázatmentes rész szórása 0):', String.raw`E(r_C) = r_f + y^*(E(r_P) - r_f) = 5\% + ${F(y, 3)}\cdot 6\% = ${Pc(eC)}, \quad \sigma_C = y^*\sigma_P = ${Pc(sC)}`],
        ['Minél nagyobb A, annál kisebb y*: a C pont lecsúszik a CAL-on r<sub>f</sub> felé. A CAL meredeksége (Sharpe) közben nem változik.', null],
      ]);
    }
    upd();
  }

  // Béta-skála szemléltető példákkal
  function vizScale(root) {
    const ex = [[-0.2, 'Arany (válságban)', 0], [0, 'Kockázatmentes', 1], [0.5, 'Közművek', 0], [0.65, 'Alapvető fogyasztási cikkek', 1],
      [1, 'Piaci index', 0], [1.3, 'Technológia', 1], [1.5, 'Autóipar', 0], [1.85, 'Erősen tőkeáttételes cég', 1]];
    const W = 860, H = 170, L = 30, R = 30, x = b => L + (b + 0.5) / 2.7 * (W - L - R), y0 = 86;
    const zones = [[-0.5, 0, 'var(--series-3)', 'negatív'], [0, 1, C1, 'defenzív'], [1, 2.2, C2, 'agresszív']];
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Béta-skála szemléltető példákkal">`;
    zones.forEach(z => { s += `<rect x="${x(z[0]) + 1}" y="${y0 - 7}" width="${x(z[1]) - x(z[0]) - 2}" height="14" rx="4" fill="${z[2]}" opacity=".85"><title>${z[3]}</title></rect>`; });
    [-0.5, 0, 0.5, 1, 1.5, 2].forEach(t => { s += `<text x="${x(t)}" y="${H - 4}" text-anchor="middle">${num(1)(t)}</text>`; });
    ex.forEach(([b, lbl, up]) => {
      const yy = up ? y0 - 44 : y0 + 44;
      s += `<g><title>${lbl}: β ≈ ${num(2)(b)}</title><line x1="${x(b)}" x2="${x(b)}" y1="${up ? yy + 6 : y0 + 8}" y2="${up ? y0 - 8 : yy - 14}" stroke="var(--text-secondary)" stroke-width="1"/>
        <circle cx="${x(b)}" cy="${y0}" r="5" fill="var(--surface-1)" stroke="var(--text-primary)" stroke-width="2"/>
        <text class="lbl" x="${x(b)}" y="${yy}" text-anchor="middle">${lbl}</text></g>`;
    });
    s += `</svg>`;
    root.innerHTML = `<div class="viz-title">Tipikus béták</div><div class="viz-note">Szemléltető nagyságrendek, a pontos érték időszaktól és indextől függ.</div>
      <div class="legend">${zones.map(z => `<span><i style="background:${z[2]}"></i>${z[3]} (${z[0] < 0 ? 'β < 0' : z[0] === 0 ? '0 ≤ β < 1' : 'β > 1'})</span>`).join('')}</div>` + s;
  }

  // Célbéta: piac és kockázatmentes eszköz keverése
  function vizTarget(root) {
    root.innerHTML = `<div class="viz-title">Célbéta beállítása</div><div class="viz-note">r<sub>f</sub> = 3%, E(r<sub>M</sub>) = 9%</div>
      <div class="controls"></div><div class="alloc"></div><div class="readout"></div><div class="calcbox"></div>`;
    const b = slider(root.querySelector('.controls'), { label: 'Cél β', min: 0, max: 2, step: 0.05, value: 1.4, format: n2 }, upd);
    function upd() {
      const w = b.value, scale = 100 / Math.max(1, w);
      root.querySelector('.alloc').innerHTML = `
        <div class="abar"><span style="width:${w * scale}%;background:var(--series-1)">${w > 0.15 ? 'Piac ' + p0(w) : ''}</span>
          ${w < 1 ? `<span style="width:${(1 - w) * scale}%;background:var(--series-3)">${1 - w > 0.15 ? 'Kockázatmentes ' + p0(1 - w) : ''}</span>` : ''}</div>
        ${w > 1 ? `<div class="abar"><span style="width:${(w - 1) * scale}%;background:var(--series-2)">Hitel ${p0(w - 1)}</span></div>` : ''}`;
      root.querySelector('.readout').innerHTML = `<span>β<sub>P</sub> = <b>${n2(w)}</b></span><span>E(r<sub>P</sub>) = 3% + ${n2(w)} · 6% = <b>${p1(0.03 + w * 0.06)}</b></span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['A portfólió bétája a súlyozott átlag. A piac bétája 1, a kockázatmentes eszközé 0, ezért a piaci súly <i>egyenlő</i> a célbétával:', String.raw`\beta_P = w\cdot 1 + (1-w)\cdot 0 = w \;\Rightarrow\; w = ${F(w)}`],
        [w > 1 ? `Mivel w > 1, a vagyonunk ${p0(w)}-át tesszük a piacba. Ehhez ${p0(w - 1)}-nyi hitelt veszünk fel r<sub>f</sub> kamaton: a kockázatmentes súly negatív, ${F(1 - w).replace('{,}', ',')}.`
          : w < 1 ? `A vagyon ${p0(w)}-a a piacba, ${p0(1 - w)}-a kockázatmentes eszközbe kerül.` : 'A teljes vagyon a piaci portfólióba kerül.', null],
        ['A várható hozam a két rész súlyozott átlaga, ami ugyanaz, mint a CAPM-képlet:', String.raw`E(r_P) = ${F(w)}\cdot 9\% + ${FP(1 - w)}\cdot 3\% = 3\% + ${F(w)}\cdot 6\% = ${Pc(0.03 + w * 0.06)}`],
      ]);
    }
    upd();
  }

  // Korrigált béta: a becslések 1 felé húzása
  function vizAdj(root) {
    const raw = [0.3, 0.7, 1.0, 1.4, 2.0], pos = v => (v / 2.2 * 100).toFixed(1) + '%';
    root.innerHTML = `<div class="viz-title">Becsült és korrigált béta</div>
      <div class="legend"><span><i class="pt" style="background:var(--text-secondary)"></i>becsült β</span><span><i class="pt" style="background:var(--series-1)"></i>korrigált</span></div>
      <div class="adj">${raw.map(r => { const a = 2 / 3 * r + 1 / 3, lo = Math.min(r, a), hi = Math.max(r, a);
        return `<div class="adj-row" title="becsült β = ${n2(r)} → korrigált ${n2(a)}"><span class="adj-l">${n2(r)} → ${n2(a)}</span><div class="adj-t">
          <i class="one" style="left:${pos(1)}"></i><i class="seg" style="left:${pos(lo)};width:calc(${pos(hi)} - ${pos(lo)})"></i>
          <i class="d raw" style="left:${pos(r)}"></i><i class="d new" style="left:${pos(a)}"></i></div></div>`; }).join('')}
      </div><div class="viz-note" style="margin-top:6px">A függőleges vonal a β = 1. Minden becslés harmadával közelebb kerül hozzá.</div><div class="calcbox"></div>`;
    explain(root.querySelector('.calcbox'), null, [
      ['A korrigált béta a becslés és az 1 súlyozott átlaga, ⅔ és ⅓ súllyal. Például ha a becsült β = 2,0:', String.raw`\beta_{\text{korr}} = \tfrac23\cdot 2{,}0 + \tfrac13\cdot 1 = 1{,}333 + 0{,}333 = 1{,}67`],
      ['Az 1-től való távolság mindig a harmadával csökken, mert:', String.raw`\beta_{\text{korr}} - 1 = \tfrac23\,(\hat\beta - 1)`],
      ['Ezért a magas béták lefelé, az alacsonyak felfelé mozdulnak, az 1 pedig nem változik (0,3 → 0,53; 1,4 → 1,27).', null],
    ]);
  }

  // Kidolgozott példa ábrája
  function vizWorked(root) {
    root.innerHTML = `<div class="viz-title">Az öt megfigyelés és a becsült egyenes</div><div class="plot"></div>`;
    const pts = [[2, 3], [-1, -2], [3, 5], [-2, -3], [3, 2]], bh = 30 / 22, ah = 1 - bh;
    draw(root.querySelector('.plot'), {
      width: 480, height: 330,
      x: { domain: [-3, 4], label: 'Piaci többlethozam (%)', format: num(0), ticks: 7 },
      y: { domain: [-4, 6], label: 'Részvény többlethozama (%)', format: num(0), ticks: 5 },
      series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0 },
        { type: 'line', data: [[-3, ah - 3 * bh], [4, ah + 4 * bh]], color: C2, hover: false },
        { type: 'points', data: pts, color: C1, r: 6, name: 'Megfigyelés' }],
      labels: [{ x: 3.2, y: ah + 3.2 * bh, text: 'meredekség 1,36', dx: -6, dy: -10, anchor: 'end' }],
      tooltip: p => `R<sub>M</sub> = ${p[0]}%, R<sub>i</sub> = ${p[1]}%`,
    });
  }

  function vizSCL(root) {
    root.innerHTML = `<div class="viz-title">Béta becslése regresszióval</div>
      <div class="viz-note">Szimulált adatok: 60 havi piaci többlethozam (átlag 0,6%, szórás 4,5%), a részvényé a beállított valódi paraméterekből + véletlen zaj.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div><div class="calcbox"></div>`;
    const ctr = root.querySelector('.controls');
    const b = slider(ctr, { label: 'Valódi β', min: 0, max: 2, step: 0.05, value: 1.2, format: n2 }, upd);
    const a = slider(ctr, { label: 'Valódi α (havi)', min: -0.01, max: 0.01, step: 0.001, value: 0, format: p1 }, upd);
    const e = slider(ctr, { label: 'Egyedi zaj σ(e)', min: 0, max: 0.10, step: 0.005, value: 0.05, format: p1 }, upd);
    let seed = 7;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'Új minta';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); ctr.appendChild(btn);
    function upd() {
      const r = rng(seed), pts = [];
      for (let i = 0; i < 60; i++) { const m = 0.006 + 0.045 * normal(r); pts.push([m, a.value + b.value * m + e.value * normal(r)]); }
      const mx = pts.reduce((s, p) => s + p[0], 0) / 60, my = pts.reduce((s, p) => s + p[1], 0) / 60;
      let sxy = 0, sxx = 0, syy = 0; pts.forEach(p => { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) ** 2; syy += (p[1] - my) ** 2; });
      const bh = sxy / sxx, ah = my - bh * mx, r2 = syy ? (sxy * sxy) / (sxx * syy) : 1;
      const se = Math.sqrt(Math.max(0, (syy - bh * sxy) / 58) / sxx);
      draw(root.querySelector('.plot'), {
        x: { domain: [-0.15, 0.15], label: 'Piaci többlethozam (havi)', format: p0 },
        y: { domain: [-0.35, 0.35], label: 'Részvény többlethozama (havi)', format: p0 },
        legend: [{ label: 'Havi megfigyelés (szimulált)', color: C1, point: true }, { label: 'Becsült SCL', color: C2 }],
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0 },
          { type: 'points', data: pts, color: C1, r: 4, opacity: 0.85, name: 'Hónap' },
          { type: 'line', data: [[-0.15, ah - 0.15 * bh], [0.15, ah + 0.15 * bh]], color: C2, name: 'SCL', hover: false }],
        tooltip: p => `Piac: ${p1(p[0])}<br>Részvény: ${p1(p[1])}`,
        ariaLabel: 'Szóródási ábra a részvény és a piac többlethozamairól, illesztett regressziós egyenessel.',
      });
      root.querySelector('.readout').innerHTML = `<span>Becsült béta: <b>${n2(bh)}</b> (valódi: ${n2(b.value)}), standard hiba: <b>${n2(se)}</b>, 95%-os intervallum: ${n2(bh - 2 * se)} – ${n2(bh + 2 * se)}</span>
        <span>Becsült alfa: <b>${p1(ah)}</b> havonta</span><span>R² = <b>${n2(r2)}</b>: a kockázat ennyi része piaci</span>`;
      explain(root.querySelector('.calcbox'), null, [
        ['A béta becslése: az együttmozgás (kovariancia-összeg) osztva a piac szóródásával (variancia-összeg). x a piac, y a részvény többlethozama, 60 hónap.', String.raw`\hat\beta = \frac{\sum (x_t-\bar x)(y_t-\bar y)}{\sum (x_t-\bar x)^2} = \frac{${F(sxy, 5)}}{${F(sxx, 5)}} = ${F(bh)}`],
        ['Az alfa a tengelymetszet: az egyenes átmegy az átlagok pontján.', String.raw`\hat\alpha = \bar y - \hat\beta\,\bar x = ${Pc(my, 3)} - ${F(bh)}\cdot ${PP(mx, 3)} = ${Pc(ah, 3)}`],
        ['Az R² azt méri, a részvény ingadozásának mekkora részét magyarázza a piac:', String.raw`R^2 = \frac{\big(\sum(x-\bar x)(y-\bar y)\big)^2}{\sum(x-\bar x)^2\,\sum(y-\bar y)^2} = ${F(r2)}`],
        ['A béta standard hibája a reziduumok szórásából jön (n − 2 = 58 szabadságfok). Minél nagyobb a zaj és kisebb a piac szóródása, annál bizonytalanabb a becslés:', String.raw`SE(\hat\beta) = \frac{\sqrt{\text{SSR}/58}}{\sqrt{\sum (x_t-\bar x)^2}} = ${F(se)}`],
        [`Kb. 95%-os intervallum: \\(\\hat\\beta \\pm 2\\cdot\\text{SE}\\). A valódi β (${n2(b.value)}) ${Math.abs(b.value - bh) <= 2 * se ? 'benne van' : '<b>nincs</b> benne (ez kb. 20 mintából egyszer előfordul)'}.`, String.raw`${F(bh)} \pm 2\cdot ${F(se)} = [${F(bh - 2 * se)};\ ${F(bh + 2 * se)}]`],
      ]);
    }
    upd();
  }

  KT.topics['bnp/capm'] = {
    render(c) {
      c.innerHTML = html;
      vizDiversification(c.querySelector('#viz-div'));
      vizFrontier(c.querySelector('#viz-front'));
      vizSML(c.querySelector('#viz-sml'));
      vizBeta(c.querySelector('#viz-beta'));
      vizAlloc(c.querySelector('#viz-alloc'));
      vizScale(c.querySelector('#viz-scale'));
      vizTarget(c.querySelector('#viz-target'));
      vizAdj(c.querySelector('#viz-adj'));
      vizWorked(c.querySelector('#viz-worked'));
      vizSCL(c.querySelector('#viz-scl'));
      // a tartalomjegyzék linkjei ne a hash-routert váltsák, hanem görgessenek
      c.querySelectorAll('.chips a, .story a').forEach(a => a.addEventListener('click', ev => {
        ev.preventDefault(); c.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
      }));
    },
  };
})();
