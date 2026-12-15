/* BNP · APT és faktormodellek: többfaktoros modell, arbitrázsárazás, Fama–French 3 (és 5) faktor, becslés, tesztelés, faktorbefektetés
   Források: BNP 5. hét előadás (Huszár Zs. R.: Multifactor models), Nagy Z.: Portfóliókezelés és faktorok, Fama–French módszertan. */
(function () {
  const { draw, slider, pct, num, rng, normal, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3);

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Eszközárazás</p>
  <h1>Faktormodellek: a kockázatnak több forrása van</h1>
  <p class="hero-lead">A CAPM egyetlen kockázati tényezőt ismer, a piacot. Az APT és a Fama–French-modellek szerint a hozamokat több közös tényező mozgatja, és mindegyikért külön prémium járhat.</p>
  <div class="hero-formula">$$E(r_i) - r_f = \htmlClass{c-beta}{\beta_{i,M}}\,\big[E(r_M) - r_f\big] + \htmlClass{c-prem}{s_i}\,E(\text{SMB}) + \htmlClass{c-sys}{h_i}\,E(\text{HML})$$
    <div class="hero-legend">
      <span><i class="c-beta-bg"></i>piaci béta (mint a CAPM-ben)</span>
      <span><i class="c-prem-bg"></i>méret-terhelés: kis cégek</span>
      <span><i class="c-sys-bg"></i>érték-terhelés: magas könyv/piaci arány</span>
    </div>
  </div>
  <ol class="story">
    <li><a href="#fk-modell"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="30" width="22" height="26" rx="3" fill="currentColor"/><rect x="40" y="40" width="22" height="16" rx="3" fill="var(--hero-accent)"/><rect x="70" y="44" width="22" height="12" rx="3" fill="currentColor" opacity=".6"/><rect x="100" y="50" width="12" height="6" rx="2" fill="currentColor" opacity=".35"/></svg>
      <b>1. Faktorszerkezet</b><span>Több közös kockázati forrás</span></a></li>
    <li><a href="#fk-apt"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L112 14" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="44" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="6" fill="currentColor"/></svg>
      <b>2. APT</b><span>Arbitrázs helyett egyensúly</span></a></li>
    <li><a href="#fk-ff"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><rect x="14" y="10" width="28" height="18" rx="3"/><rect x="46" y="10" width="28" height="18" rx="3" opacity=".6"/><rect x="78" y="10" width="28" height="18" rx="3" opacity=".35"/></g><g fill="var(--hero-accent)"><rect x="14" y="34" width="28" height="18" rx="3"/><rect x="46" y="34" width="28" height="18" rx="3" opacity=".6"/><rect x="78" y="34" width="28" height="18" rx="3" opacity=".35"/></g></svg>
      <b>3. Fama–French</b><span>SMB és HML portfóliókból</span></a></li>
    <li><a href="#fk-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="20" cy="46" r="4"/><circle cx="36" cy="38" r="4"/><circle cx="52" cy="40" r="4"/><circle cx="68" cy="28" r="4"/><circle cx="84" cy="26" r="4"/><circle cx="100" cy="16" r="4"/></g><path d="M10 50 L110 12" stroke="var(--hero-accent)" stroke-width="3"/></svg>
      <b>4. Becslés és teszt</b><span>Regresszió, két lépésben</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#fk-hatter">Elmélet</a><a href="#fk-modell">Faktormodell</a><a href="#fk-apt">APT</a><a href="#fk-ff">Fama–French</a><a href="#fk-prem">Elvárt hozam</a>
  <a href="#fk-becsles">Becslés</a><a href="#fk-teszt">Tesztelés</a><a href="#fk-tobb">Több faktor</a><a href="#fk-befektetes">Faktorbefektetés</a><a href="#fk-hibak">Hibák</a><a href="#fk-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="fk-hatter">
<h2><span class="num">0</span>Elméleti háttér: miért nem elég egy béta?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Többlethozam</b><i>excess return</i><p>A hozam mínusz a kockázatmentes hozam, $r_i - r_f$. A faktormodellek ezt magyarázzák, mert a kockázatmentes részhez nem kell kockázati tényező: azt bárki megkaphatja kockázat nélkül.</p></div>
  <div><b>Faktor</b><i>factor</i><p>Olyan közös tényező, amely egyszerre sok értékpapír hozamát mozgatja: a piac egésze, a kamatszint, az infláció, vagy egy cégtípus (kicsi, olcsó) teljesítménye. Mivel mindenkit érint, diverzifikációval nem lehet tőle megszabadulni.</p></div>
  <div><b>Faktorterhelés (béta)</b><i>factor loading, exposure</i><p>Megmutatja, mennyire érzékeny egy értékpapír egy faktorra: ha a faktor 1 százalékponttal váratlanul nő, a hozam várhatóan ennyivel változik. Egy értékpapírnak minden faktorra külön terhelése van.</p></div>
  <div><b>Faktorprémium</b><i>factor premium</i><p>Az egységnyi faktorkitettségért járó elvárt többlethozam. Akkor pozitív, ha a befektetők nem szeretik az adott faktor kockázatát, és csak külön jutalomért hajlandók viselni.</p></div>
  <div><b>Piaci kapitalizáció (méret)</b><i>market capitalisation</i><p>Egy cég összes részvényének piaci értéke: árfolyam szorozva a részvények számával. Ez a „méret” a Fama–French-modellben: kis cég az, amelynek kicsi a piaci értéke.</p></div>
  <div><b>Könyv szerinti / piaci érték (BE/ME)</b><i>book-to-market</i><p>A cég saját tőkéjének könyv szerinti értéke osztva a piaci értékével. Ha magas, a piac olcsón árazza a céget a könyveihez képest (érték, value). Ha alacsony, a piac nagy növekedést áraz be (növekedési, growth).</p></div>
  <div><b>Short eladás és long–short portfólió</b><i>short selling</i><p>Short eladásnál kölcsönvett értékpapírt adunk el, és később visszavásároljuk; akkor nyerünk, ha közben esik az ára. A long–short portfólió az egyik csoportot megveszi, a másikat shortolja, így nettó befektetése nulla, és csak a két csoport különbségén nyer vagy veszít.</p></div>
  <div><b>Regresszió, t-statisztika, R²</b><i>OLS, t-stat, R-squared</i><p>A regresszió megkeresi azokat az együtthatókat, amelyekkel a magyarázó változók a legjobban illeszkednek a hozamokra. A t-statisztika megmutatja, hogy egy együttható megbízhatóan különbözik-e nullától (nagyjából ha |t| &gt; 2), az R² pedig azt, hogy a hozamingadozás mekkora hányadát magyarázza a modell.</p></div>
</div>
<h3>Egy kis történet</h3>
<p>A CAPM (1964) után hamar kiderült, hogy a modell empirikusan nem teljesít jól: az SML a valóságban laposabb, és a béta mellett más jellemzők is előre jelzik a hozamokat. Két irányból jött a válasz. <b>Robert Merton</b> 1973-ban megmutatta (ICAPM), hogy ha a befektetési lehetőségek idővel változnak, a befektetők a piac mellett ezek ellen is fedezkednek, ezért több béta is árazott lehet. <b>Stephen Ross</b> 1976-ban egészen más alapról, egyensúly és hasznossági függvény nélkül, pusztán az <b>arbitrázsmentességből</b> vezetett le egy többfaktoros árazási képletet: ez az <b>APT</b> (Arbitrage Pricing Theory). <b>Chen, Roll és Ross</b> (1986) makrogazdasági faktorokat (ipari termelés, infláció, kockázati felárak) próbált ki. <b>Eugene Fama és Kenneth French</b> (1992, 1993) empirikus úton jutott a ma legismertebb modellhez: a piac mellett a <b>méret</b> és az <b>érték</b> faktorral. Később jött a <b>momentum</b> (Jegadeesh és Titman 1993, Carhart 1997), a <b>likviditás</b> (Pástor és Stambaugh 2003), majd 2015-ben a Fama–French ötfaktoros modell (jövedelmezőség, befektetési politika). Fama 2013-ban Nobel-díjat kapott.</p>

<h3>Az alapgondolat</h3>
<p>A diverzifikáció a cégspecifikus kockázatot eltünteti, de csak azt. Ami <i>minden</i> céget egyszerre ér (konjunktúra, kamatszint, infláció, olajár), az egy jól diverzifikált portfólióban is megmarad. A CAPM ezeket egyetlen számba, a piaci bétába sűríti. A faktormodellek szétszedik: minden közös kockázati forrás egy <b>faktor</b>, és minden értékpapírnak minden faktorra külön <b>érzékenysége</b> (faktorterhelése, bétája) van. Ha egy faktort nem lehet diverzifikálni, és a befektetők nem szeretik a kitettséget vele szemben, akkor a viseléséért prémium jár. Az elvárt hozam így a faktorprémiumok bétákkal súlyozott összege.</p>

<h3>Hogyan jön ki az APT az arbitrázsmentességből?</h3>
<p>Az APT érvelése nem azt mondja, hogy a befektetők mit akarnak, csak azt, hogy mi nem fordulhat elő: két, ugyanazt a kockázatot hordozó, jól diverzifikált portfólió nem kínálhat különböző várható hozamot, mert különben a drágábbat eladva és az olcsóbbat megvéve kockázat és saját tőke nélkül lehetne nyerni.</p>
<details class="derive"><summary>Levezetés: egyfaktoros eset, két jól diverzifikált portfólióból</summary>
<p>Legyen két jól diverzifikált portfólió, $A$ és $B$, bétájuk $\beta_A \ne \beta_B$. Mivel jól diverzifikáltak, az egyedi kockázatuk elhanyagolható, a hozamuk csak a faktortól függ:</p>
$$r_A = E(r_A) + \beta_A F, \qquad r_B = E(r_B) + \beta_B F$$
<p>Rakjunk össze belőlük egy olyan $P$ portfóliót, amely a faktortól független. Ehhez $A$-ba $w$, $B$-be $1-w$ súlyt teszünk úgy, hogy a béta nulla legyen:</p>
$$w\,\beta_A + (1-w)\,\beta_B = 0 \;\Rightarrow\; w = \frac{-\beta_B}{\beta_A - \beta_B}$$
<p>Ez a portfólió kockázatmentes, tehát arbitrázsmentes piacon pontosan $r_f$-et kell hoznia: $w\,E(r_A) + (1-w)\,E(r_B) = r_f$. Behelyettesítve és átrendezve:</p>
$$\frac{E(r_A) - r_f}{\beta_A} = \frac{E(r_B) - r_f}{\beta_B} = \lambda$$
<p>Vagyis minden jól diverzifikált portfólióra ugyanaz a hányados: a kockázati prémium a bétával arányos, $E(r_P) - r_f = \beta_P\,\lambda$. A $\lambda$ a faktor <b>kockázati prémiuma</b>, és ha a faktor a piac, akkor $\lambda = E(r_M) - r_f$, ami az SML. Több faktorra ugyanez a logika minden faktorra külön elvégezhető, így:</p>
$$E(r_P) - r_f = \beta_{P,1}\,\lambda_1 + \beta_{P,2}\,\lambda_2 + \dots + \beta_{P,K}\,\lambda_K$$
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A hozamokat néhány közös faktor és egy egyedi tag írja le (lineáris faktorszerkezet).</b> Feltesszük, hogy $r_i = E(r_i) + \sum_k \beta_{i,k} F_k + e_i$, ahol az egyedi tagok egymással és a faktorokkal korrelálatlanok. Erre azért van szükség, mert csak így válik szét a kockázat diverzifikálható és nem diverzifikálható részre. Ha az egyedi tagok korrelálnak, akkor van egy kihagyott közös faktor.</p>
<p><b>2. Nagyon sok értékpapír van, így létezik jól diverzifikált portfólió.</b> Az APT-érvelés jól diverzifikált portfóliókkal dolgozik, amelyekben az egyedi kockázat elhanyagolható. Ehhez sok, egyenként kis súlyú eszköz kell. Ezért az APT a portfóliókra pontos, egyetlen értékpapírnál viszont csak „majdnem minden” eszközre igaz; néhány kivétel nem teremt arbitrázst.</p>
<p><b>3. Nincs arbitrázs, és a befektetők a félreárazást azonnal kihasználják.</b> Elég, ha néhány racionális szereplő van, aki észreveszi és kihasználja a kockázatmentes nyereséget; nem kell minden befektetőnek racionálisnak lennie. Ez az APT legfontosabb előnye a CAPM-mel szemben, mert sokkal gyengébb feltevés, mint a közös átlag–variancia optimalizálás.</p>
<p><b>4. Léteznek és kereskedhetők a faktorportfóliók.</b> Faktorportfóliónak azt a jól diverzifikált portfóliót hívjuk, amelynek egy adott faktorra 1, minden más faktorra 0 a bétája. Ezekből bármely faktorkitettség összerakható, és ezek hozamai mérik a $\lambda$ prémiumokat. A Fama–French SMB és HML ilyen, a gyakorlatban megépített portfólió.</p>
<p><b>5. Súrlódásmentes piac: nincs tranzakciós költség, és lehet short eladni.</b> Az arbitrázsportfólióban az egyik oldalt el kell adni. Ha ez drága vagy tiltott, a félreárazás tartósan fennmaradhat. Ez magyarázza, miért nehezebb az APT-t kis, illikvid piacokon alkalmazni.</p>
</div>
<p><b>Ami hiányzik:</b> az APT nem mondja meg, <i>melyek</i> a faktorok, és mekkorák a prémiumok. Ezeket empirikusan kell megtalálni, és ez az elmélet legnagyobb gyengesége is: elegendő adatbányászattal szinte bármi „faktornak” látszhat.</p>
</section>

<section class="sec" id="fk-modell">
<h2><span class="num">1</span>A többfaktoros modell és a kockázat felbontása</h2>
<p>A faktormodell a hozamot három részre bontja: a várt részre, a közös faktorok <i>meglepetéseire</i> adott válaszra és a cégspecifikus meglepetésre.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egyfaktoros modell</span>$$r_i = E(r_i) + \beta_i\,F + e_i$$<p class="small">$F$ a faktor váratlan része (átlaga 0), $e_i$ a cégspecifikus meglepetés.</p></div>
  <div class="fcard"><span class="flabel">Kétfaktoros példa</span>$$r_i = E(r_i) + \beta_{i,\text{GDP}}\,\text{GDP} + \beta_{i,\text{IR}}\,\text{IR} + e_i$$<p class="small">A GDP és a kamatszint (IR) váratlan változásai.</p></div>
</div>
<div class="fcard wide"><span class="flabel">A variancia felbontása (két faktor)</span>$$\sigma_i^2 = \underbrace{\beta_1^2\sigma_{F_1}^2 + \beta_2^2\sigma_{F_2}^2 + 2\beta_1\beta_2\,\text{Cov}(F_1,F_2)}_{\text{szisztematikus: nem diverzifikálható}} + \underbrace{\sigma^2(e_i)}_{\text{egyedi}}$$</div>
<div class="split">
  <div>
    <p>A felbontás azért fontos, mert a két rész egészen másképp viselkedik egy portfólióban. Az egyedi kockázat $n$ egyenlő súlyú, független részvénynél $\sigma^2(e)/n$-re csökken, a szisztematikus rész viszont marad, mert a portfólió bétája a béták átlaga. A csúszkával nézd meg, hogyan tűnik el az egyedi rész, miközben a faktorokból származó kockázat változatlan.</p>
    <p>Ha a két faktor <b>negatívan korrelál</b>, a kereszttag csökkenti a kockázatot: a két kitettség részben fedezi egymást.</p>
  </div>
  <div class="viz" id="viz-var"></div>
</div>
</section>

<section class="sec" id="fk-apt">
<h2><span class="num">2</span>APT: árazás arbitrázsmentességből</h2>
<div class="fcard wide"><span class="flabel">APT árazási egyenlet (K faktor)</span>$$E(r_i) = r_f + \beta_{i,1}\,\lambda_1 + \beta_{i,2}\,\lambda_2 + \dots + \beta_{i,K}\,\lambda_K$$</div>
<p>Egyfaktoros esetben, ha a faktor a piac, ez formailag az SML. A különbség az úton van: a CAPM egyensúlyból, a befektetők preferenciáiból jut ide, az APT csak abból, hogy nincs „ingyenebéd”.</p>
<div class="split">
  <div>
    <p><b>Arbitrázs a gyakorlatban.</b> Legyen $A$ jól diverzifikált portfólió, $\beta_A = 1$, $E(r_A) = 10\%$, és $r_f = 4\%$. Egy szintén jól diverzifikált $C$ portfólió bétája $0{,}5$, várható hozama $6\%$. Ha 50%-ot $A$-ba, 50%-ot kockázatmentes eszközbe teszünk, a kapott $D$ portfólió bétája szintén $0{,}5$, várható hozama viszont $0{,}5\cdot10\% + 0{,}5\cdot4\% = 7\%$.</p>
    <p>$D$ ugyanazt a kockázatot többért kínálja, ezért $C$-t eladjuk (short), $D$-t megvesszük. A pozíció nettó befektetése nulla, bétája nulla, hozama biztosan $7\% - 6\% = 1\%$. Ilyen helyzet hatékony piacon nem maradhat fenn: $C$ ára addig esik, amíg a hozama 7%-ra nem nő, és a pont a vonalra kerül.</p>
  </div>
  <div class="viz" id="viz-arb"></div>
</div>
<div class="compare">
  <div><b>APT</b><ul><li>Jól diverzifikált portfóliókra épül.</li><li>Nem kell átlag–variancia optimalizálás, csak arbitrázsmentesség.</li><li>Megfigyelhető, kereskedhető faktorokkal dolgozik.</li><li>Egyedi értékpapírnál néhány kivétel előfordulhat.</li><li>Nem mondja meg, mik a faktorok.</li></ul></div>
  <div><b>CAPM</b><ul><li>A nem megfigyelhető „valódi” piaci portfólióra épül.</li><li>Erős feltevések: homogén várakozások, átlag–variancia döntések.</li><li>Minden egyes értékpapírra pontos állítást tesz.</li><li>Egyetlen, egyértelmű faktor: a piac.</li><li>Vállalatértékelésben, tőkeköltség-számításban kényelmes.</li></ul></div>
</div>
</section>

<section class="sec" id="fk-ff">
<h2><span class="num">3</span>A Fama–French háromfaktoros modell</h2>
<p>Fama és French azt figyelte meg, hogy két egyszerű vállalati jellemző sokkal jobban előrejelzi az átlagos hozamot, mint a béta: a <b>méret</b> (piaci kapitalizáció) és a <b>könyv szerinti és piaci érték aránya</b> (BE/ME). A kis cégek és a magas BE/ME-jű („érték”, value) cégek átlagosan többet hoztak. Ezekből két faktort építettek, mindkettő egy <b>long–short portfólió</b> hozama:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">SMB: Small Minus Big (méret)</span>$$\text{SMB} = \tfrac13(SV + SN + SG) - \tfrac13(BV + BN + BG)$$</div>
  <div class="fcard"><span class="flabel">HML: High Minus Low (érték)</span>$$\text{HML} = \tfrac12(SV + BV) - \tfrac12(SG + BG)$$</div>
</div>
<p>A hat portfólió kettős rendezésből jön: a részvényeket méret szerint a mediánnál két csoportra (Small, Big), a BE/ME szerint a 30. és 70. percentilisnél három csoportra (Value = magas, Neutral, Growth = alacsony) osztják. Az SMB a három kis portfólió átlagából vonja le a három nagyét, így az érték-hatás kiesik belőle; a HML a két value átlagából a két growth átlagát, így a méret-hatás esik ki. A két faktor ezért nagyjából „tiszta”.</p>
<div class="viz" id="viz-ff"></div>
<div class="fcard wide"><span class="flabel">Az idősoros regresszió (havi többlethozamokra)</span>$$r_{it} - r_{ft} = \alpha_i + \beta_{i,M}\,(r_{Mt} - r_{ft}) + s_i\,\text{SMB}_t + h_i\,\text{HML}_t + e_{it}$$</div>
<div class="cards4">
  <div class="mini"><b>$\beta_{i,M}$</b><p>Piaci érzékenység, a CAPM-bétához hasonló (de nem ugyanaz, mert most más magyarázó változók is vannak).</p></div>
  <div class="mini"><b>$s_i &gt; 0$</b><p>Kis cégekre hasonlít. $s_i &lt; 0$: nagy cégekre.</p></div>
  <div class="mini"><b>$h_i &gt; 0$</b><p>Érték (value) részvényre hasonlít. $h_i &lt; 0$: növekedési (growth) részvényre.</p></div>
  <div class="mini"><b>$\alpha_i$</b><p>A faktorokkal meg nem magyarázott átlagos hozam. Ha a modell jó, $\alpha_i \approx 0$.</p></div>
</div>
</section>

<section class="sec" id="fk-prem">
<h2><span class="num">4</span>Elvárt hozam a faktorokból</h2>
<p>Ha ismerjük a terheléseket és a faktorprémiumokat, az elvárt többlethozam az egyes faktorok hozzájárulásainak összege. Az ábra szemléltető prémiumokkal számol (piac 6%, SMB 2%, HML 3% évente, nagyságrendben a hosszú távú amerikai átlagokhoz hasonló). Egy növekedési részvénynek ($h &lt; 0$) a HML-hozzájárulása <i>negatív</i>: kisebb hozamot várunk tőle, mint amit a piaci bétája alapján a CAPM mondana.</p>
<div class="viz" id="viz-prem"></div>
</section>

<section class="sec" id="fk-becsles">
<h2><span class="num">5</span>A terhelések becslése regresszióval</h2>
<p>A terheléseket többváltozós OLS-regresszióval becsüljük: a részvény (vagy alap, ETF) havi többlethozamát regresszáljuk a faktorhozamokra (ezek Kenneth French honlapjáról letölthetők). Az ábra szimulált adatokon mutatja, mennyire pontos a becslés, és mennyivel többet magyaráz a háromfaktoros modell, mint a CAPM, ha a részvény valóban terhel a méret- és az érték-faktorra.</p>
<div class="viz" id="viz-reg"></div>
<details class="derive"><summary>Az OLS-becslés mátrixalakban</summary>
<p>Írjuk a $T$ megfigyelést mátrixba: $y$ a többlethozamok vektora, $X$ egy $T\times4$ mátrix, amelynek oszlopai az egyesek (a konstanshoz), a piaci többlethozam, az SMB és a HML. A becslés és a szórásai:</p>
$$\hat b = (X^\top X)^{-1}X^\top y, \qquad \widehat{\text{Var}}(\hat b) = \hat\sigma^2_e\,(X^\top X)^{-1}, \qquad \hat\sigma^2_e = \frac{\sum_t \hat e_t^2}{T - 4}$$
<p>Egy együttható $t$-statisztikája a becslés osztva a szórásával; $|t| &gt; 2$ körül szokás szignifikánsnak tekinteni. Az $R^2$ azt mutatja, a hozamingadozás mekkora hányadát magyarázzák a faktorok: $R^2 = 1 - \sum \hat e_t^2 / \sum (y_t - \bar y)^2$.</p>
</details>
</section>

<section class="sec" id="fk-teszt">
<h2><span class="num">6</span>A modellek tesztelése: a kétlépéses eljárás</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. lépés: idősoros regresszió (minden eszközre)</span>$$r_{it} - r_{ft} = a_i + b_i\,(r_{Mt} - r_{ft}) + e_{it}$$<p class="small">Eredmény: becsült béta $b_i$, átlagos többlethozam $\bar r_i - r_f$, egyedi variancia $\sigma^2(e_i)$.</p></div>
  <div class="fcard"><span class="flabel">2. lépés: keresztmetszeti regresszió</span>$$\bar r_i - r_f = \gamma_0 + \gamma_1\,b_i + \gamma_2\,\sigma^2(e_i) + u_i$$<p class="small">CAPM esetén: $\gamma_0 = 0$, $\gamma_1 = \bar r_M - r_f$, $\gamma_2 = 0$.</p></div>
</div>
<p>A korai tesztek (Lintner, majd Miller és Scholes) azt találták, hogy az SML <b>túl lapos</b>, a tengelymetszet <b>túl magas</b>, és az egyedi kockázat is magyaráz. Ennek egy része azonban a módszer hibája: a második lépésben a béták <b>becsült</b> értékek, mérési hibával. Ha a magyarázó változó zajos, a meredekség becslése nullához torzul (attenuáció), a tengelymetszet pedig felfelé. Az ábrán ezt láthatod.</p>
<div class="viz" id="viz-att"></div>
<div class="tiles">
  <div class="tile t1"><b>Megoldás: portfóliók</b><p>Fama és MacBeth (1973) a részvényeket becsült béta szerint portfóliókba rendezte. A portfóliók bétája sokkal pontosabb, és a béták szórása nagy marad. Így azt találták, hogy a kapcsolat lineáris, és az egyedi kockázat <strong>nem</strong> árazott.</p></div>
  <div class="tile t2"><b>Roll kritikája (1977)</b><p>Az egyetlen tesztelhető állítás, hogy a piaci portfólió átlag–variancia hatékony. Ha a használt index (pl. S&amp;P 500) hatékony, az SML automatikusan teljesül, ha nem, elutasítjuk. A valódi piaci portfóliót viszont <strong>nem figyelhetjük meg</strong>, így a CAPM szigorúan nem tesztelhető.</p></div>
</div>
</section>

<section class="sec" id="fk-tobb">
<h2><span class="num">7</span>További faktorok: momentum, likviditás, FF5</h2>
<div class="cards4">
  <div class="mini"><b>Momentum (UMD, WML)</b><p>Az elmúlt 3–12 hónap nyertesei mínusz vesztesei. Carhart (1997) negyedik faktorként adta a FF3-hoz. Meglepően független a többi faktortól.</p></div>
  <div class="mini"><b>Likviditás</b><p>Pástor és Stambaugh (2003): az illikvid részvényekért prémium jár. Mérhető forgási sebességgel, bid–ask felárral vagy az Amihud-mutatóval.</p></div>
  <div class="mini"><b>RMW (jövedelmezőség)</b><p>Robust Minus Weak: a legjövedelmezőbb és a legkevésbé jövedelmező cégek hozamkülönbsége (FF5, 2015).</p></div>
  <div class="mini"><b>CMA (befektetés)</b><p>Conservative Minus Aggressive: a konzervatívan és az agresszívan beruházó cégek hozamkülönbsége (FF5).</p></div>
</div>
<p>A makrofaktoros modellek (Chen, Roll és Ross 1986) más utat járnak: az ipari termelés növekedése, a várt és a váratlan infláció, valamint a kockázati felárak váratlan változásai a faktorok. Ezek gazdaságilag jól értelmezhetők, de nem kereskedhetők közvetlenül. Fontos óvatosság: a faktorok viselkedése időben és országonként változhat. A méretprémium például Japánban előjelet is váltott, és az amerikai adatokra épülő eredmények más piacokon gyakran gyengébbek. A <b>túlélési torzítás</b> is felfelé torzíthatja a becsült prémiumokat, ha csak a sikeres piacokat és cégeket vizsgáljuk.</p>
<h3>Kockázat vagy félreárazás?</h3>
<p>Két magyarázat versenyez. A <b>racionális</b> szerint a kis és az érték cégek valóban kockázatosabbak (például rosszabb időkben gyengébbek, nehezebben jutnak finanszírozáshoz), és a prémium ezért jár. A <b>viselkedési</b> szerint a befektetők túlreagálják a múltbeli növekedést: a „csillogó” (glamour) cégeket túlárazzák, az unalmas érték cégeket alulárazzák, és a hozamkülönbség a hiba lassú korrekciója. Az érték részvények például erősebben reagálnak az eredménybejelentésekre, ami a félreárazás mellett szól.</p>
</section>

<section class="sec" id="fk-befektetes">
<h2><span class="num">8</span>Faktorbefektetés (smart beta)</h2>
<p>A portfólióhozam forrásainak megértése három korszakban fejlődött. Az 1960-as, 70-es években az egész hozamot az aktív kezelő érdemének tekintették. A CAPM után a piaci hozamot olcsó passzív indexalapokkal lehetett megszerezni, és csak a maradék számított alfának. Ma a maradék nagy részéről kiderült, hogy szisztematikus faktorhozam, amely szabályalapú, átlátható indexekkel is elérhető. Ez a <b>faktorbefektetés</b>.</p>
<div class="tiles">
  <div class="tile t1"><b>Faktorutánzó portfólió</b><p>Long–short portfólió, amelynek egy faktorra egységnyi, minden más kockázati forrásra nulla a kitettsége. Rendszeresen (havonta, hetente) újrasúlyozzák, és nagyon széles, legalább 100 részvényes univerzumot fed le.</p></div>
  <div class="tile t2"><b>Egyenlő vagy értéksúlyozás?</b><p>Egyenlő súlyozásnál minden részvény ugyanakkora súlyt kap, ez a kis cégeket felülsúlyozza. Értéksúlyozásnál a súly a piaci kapitalizációval arányos, ez jobban követi a piacot és olcsóbb kereskedni.</p></div>
</div>
<p>Egy alap vagy ETF faktorterheléseinek becslése megmutatja, valójában milyen kockázatot vásárolunk. Egy „aktív” alap magas alfája gyakran eltűnik, ha a regresszióba a méret, az érték és a momentum faktort is beletesszük: kiderül, hogy a hozam olcsón is megvásárolható faktorkitettségből jött.</p>
</section>

<section class="sec" id="fk-szotar">
<h2><span class="num">9</span>Szótár</h2>
<div class="glossary">
  <div><b>Faktor</b><i>factor</i><p>Sok értékpapír hozamát egyszerre mozgató, nem diverzifikálható kockázati forrás.</p></div>
  <div><b>Faktorterhelés</b><i>factor loading, exposure</i><p>Az értékpapír érzékenysége az adott faktorra: a regressziós együttható.</p></div>
  <div><b>Faktorprémium</b><i>factor risk premium, λ</i><p>Az egységnyi faktorkitettségért járó elvárt többlethozam.</p></div>
  <div><b>Jól diverzifikált portfólió</b><i>well-diversified portfolio</i><p>Olyan sok, kis súlyú eszközből áll, hogy egyedi kockázata elhanyagolható.</p></div>
  <div><b>SMB</b><i>small minus big</i><p>Méretfaktor: kis cégek mínusz nagy cégek hozama.</p></div>
  <div><b>HML</b><i>high minus low</i><p>Értékfaktor: magas mínusz alacsony könyv/piaci arányú cégek hozama.</p></div>
  <div><b>Long–short portfólió</b><i>zero-investment portfolio</i><p>Az egyik oldalt megvesszük, a másikat shortoljuk; nettó befektetése nulla.</p></div>
  <div><b>Attenuációs torzítás</b><i>attenuation bias</i><p>Zajjal mért magyarázó változó esetén a meredekség becslése nullához torzul.</p></div>
</div>
</section>

<section class="sec" id="fk-hibak">
<h2><span class="num">10</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „Az APT egy egyensúlyi modell, mint a CAPM.”</b><p class="ok">✓ Az APT arbitrázsmentességből jön, nem kell hozzá egyensúly és átlag–variancia döntés.</p></div>
  <div class="bad"><b>✗ „A FF3 béta ugyanaz, mint a CAPM-béta.”</b><p class="ok">✓ Más magyarázó változók mellett a piaci együttható is megváltozik, ha a részvény korrelál az SMB-vel vagy a HML-lel.</p></div>
  <div class="bad"><b>✗ „Negatív HML-terhelés hibás becslés.”</b><p class="ok">✓ A növekedési (growth) részvényeknél természetes: alacsony a könyv/piaci arányuk.</p></div>
  <div class="bad"><b>✗ „Az APT minden egyes részvényre pontos.”</b><p class="ok">✓ Jól diverzifikált portfóliókra pontos; néhány egyedi eszköz eltérhet, mert az nem teremt arbitrázst.</p></div>
  <div class="bad"><b>✗ „Ha az SML a tesztben lapos, a béta biztosan nem számít.”</b><p class="ok">✓ A becsült béta mérési hibája önmagában is laposítja az SML-t. Portfóliókkal (Fama–MacBeth) kell tesztelni.</p></div>
</div>
</section>

<section class="sec" id="fk-quiz">
<h2><span class="num">11</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Az X portfólió bétája 1,2, várható hozama 10%. Az Y portfólióé 2 és 25%. $r_f = 4\%$, $E(r_M) = 9\%$. Melyik van az SML-en, és mit tennél?</summary>
<div class="ans">SML: $4\% + \beta\cdot5\%$. X: $4\% + 1{,}2\cdot5\% = 10\%$, tehát rajta van. Y: $4\% + 2\cdot5\% = 14\% &lt; 25\%$, tehát alulárazott (az SML felett van). Ha jól diverzifikált: veszünk Y-t, és shortolunk egy 2-es bétájú kombinációt (200% piac, −100% kockázatmentes, azaz hitel). A nulla bétájú, nulla befektetésű pozíció várhatóan $25\% - 14\% = 11\%$-ot hoz.</div></details>
<details><summary>A jól diverzifikált A portfólió bétája 1, várható hozama 10%, $r_f = 4\%$. A C portfólió bétája 0,5, várható hozama 6%. Van arbitrázs?</summary>
<div class="ans">Igen. D = 50% A + 50% kockázatmentes: béta 0,5, várható hozam 7%. Shortoljuk C-t, vesszük D-t: nulla befektetés, nulla béta, $+1\%$.</div></details>
<details><summary>Egy részvény FF3-terhelései: $\beta_M = 1{,}1$, $s = 0{,}5$, $h = -0{,}4$. Piaci prémium 6%, SMB-prémium 2%, HML-prémium 3%, $r_f = 3\%$. Elvárt hozam?</summary>
<div class="ans">$3\% + 1{,}1\cdot6\% + 0{,}5\cdot2\% - 0{,}4\cdot3\% = 3\% + 6{,}6\% + 1\% - 1{,}2\% = 9{,}4\%$. Kis növekedési cégre hasonlít.</div></details>
<details><summary>Mit jelent, ha egy alap FF3-regressziójában $\alpha$ szignifikánsan pozitív?</summary>
<div class="ans">Az alap a piaci, méret- és értékkitettségén felül is többlethozamot ért el; ezt a modell nem magyarázza (vagy tényleges kezelői teljesítmény, vagy kihagyott faktor, például momentum).</div></details>
<details><summary>Hogyan épül fel az SMB és a HML?</summary>
<div class="ans">Kettős rendezés: méret szerint 2 (medián), BE/ME szerint 3 csoport (30% / 40% / 30%). SMB = a három kis portfólió átlaga mínusz a három nagyé. HML = a két value átlaga mínusz a két growth átlaga.</div></details>
<details><summary>Miért torzul lefelé a második lépéses regresszió meredeksége?</summary>
<div class="ans">Mert a magyarázó változó (a becsült béta) mérési hibát tartalmaz. A meredekség várható értéke $\gamma_1\cdot\text{Var}(\beta)/(\text{Var}(\beta) + \sigma^2_{\text{hiba}})$, ami kisebb a valódinál. A tengelymetszet ezért felfelé torzul.</div></details>
<details><summary>Két faktor: $\beta_1 = 1$, $\beta_2 = 0{,}5$, $\sigma_{F_1} = 4\%$, $\sigma_{F_2} = 3\%$, a faktorok korrelálatlanok, $\sigma(e) = 6\%$. Mekkora a teljes és a szisztematikus variancia?</summary>
<div class="ans">Szisztematikus: $1\cdot0{,}0016 + 0{,}25\cdot0{,}0009 = 0{,}001825$. Egyedi: $0{,}0036$. Teljes: $0{,}005425$, a szórás $7{,}37\%$. A variancia 34%-a szisztematikus.</div></details>
<details><summary>Mi Roll kritikájának lényege?</summary>
<div class="ans">A CAPM egyetlen tesztelhető állítása, hogy a piaci portfólió átlag–variancia hatékony. A valódi piaci portfólió nem figyelhető meg, a proxy (pl. S&amp;P 500) tesztje nem a CAPM tesztje.</div></details>
</div>
</section>
`;

  // ---------- 1. Variancia-felbontás két faktorral ----------
  function vizVar(root) {
    const f = frame(root, 'Kockázat felbontása két faktorral', 'σ(F₁) = 4%, σ(F₂) = 3% havonta. Egyenlő súlyú portfólió azonos terhelésű, független egyedi kockázatú részvényekből.');
    const b1 = slider(f.ctr, { label: 'β₁ (GDP)', min: -1, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    const b2 = slider(f.ctr, { label: 'β₂ (kamat)', min: -1, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    const rho = slider(f.ctr, { label: 'Corr(F₁, F₂)', min: -0.9, max: 0.9, step: 0.05, value: 0, format: n2 }, upd);
    const se = slider(f.ctr, { label: 'σ(e) egy részvénynél', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Részvények száma n', min: 1, max: 100, step: 1, value: 1, format: v => v }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.plot.appendChild(bars);
    const s1 = 0.04, s2 = 0.03;
    function upd() {
      const v1 = b1.value ** 2 * s1 * s1, v2 = b2.value ** 2 * s2 * s2, vc = 2 * b1.value * b2.value * rho.value * s1 * s2, ve = se.value ** 2 / n.value;
      const tot = v1 + v2 + vc + ve, mx = Math.max(v1, v2, Math.abs(vc), ve, tot, 1e-9);
      const rows = [['β₁² σ²(F₁)', v1], ['β₂² σ²(F₂)', v2], ['2β₁β₂ Cov', vc], ['σ²(e) / n', ve], ['Teljes variancia', tot]];
      bars.innerHTML = rows.map(([l, v], k) => dbar(l, v, mx, (v * 1e4).toFixed(1) + ' ‱', k === 4)).join('');
      const sys = v1 + v2 + vc;
      f.out.innerHTML = `<span>Szórás: <b>${p2(Math.sqrt(Math.max(tot, 0)))}</b></span><span>Szisztematikus arány: <b>${p0(tot > 0 ? sys / tot : 0)}</b></span>`;
      explain(f.calc, null, [
        ['A két faktor saját hozzájárulása a béta négyzete szorozva a faktor varianciájával:', String.raw`\beta_1^2\sigma_{F_1}^2 = ${FP(b1.value)}^2\cdot 0{,}04^2 = ${F(v1 * 1e4, 2)}\cdot 10^{-4}, \qquad \beta_2^2\sigma_{F_2}^2 = ${FP(b2.value)}^2\cdot 0{,}03^2 = ${F(v2 * 1e4, 2)}\cdot 10^{-4}`],
        ['A kereszttag a két faktor együttmozgásából jön. Az előjele a két béta és a korreláció előjelétől függ:', String.raw`2\beta_1\beta_2\,\rho\,\sigma_{F_1}\sigma_{F_2} = 2\cdot ${FP(b1.value)}\cdot ${FP(b2.value)}\cdot ${FP(rho.value)}\cdot 0{,}04\cdot 0{,}03 = ${F(vc * 1e4, 2)}\cdot 10^{-4}`],
        [`Az egyedi variancia ${n.value} független részvény egyenlő súlyú portfóliójában ${n.value}-ed részére csökken, mert a független hibák nagyrészt kioltják egymást:`, String.raw`\frac{\sigma^2(e)}{n} = \frac{${F(se.value, 3)}^2}{${n.value}} = ${F(ve * 1e4, 2)}\cdot 10^{-4}`],
        ['Összeadva megkapjuk a teljes varianciát, a gyökéből a szórást:', String.raw`\sigma^2 = ${F(tot * 1e4, 2)}\cdot 10^{-4} \;\Rightarrow\; \sigma = ${Pc(Math.sqrt(Math.max(tot, 0)))}`],
        [n.value === 1 ? 'Növeld a részvények számát: az egyedi rész gyorsan eltűnik, a faktorokból származó kockázat viszont pontosan ugyanakkora marad. Ezt nem lehet diverzifikálni, ezért járhat érte prémium.'
          : `${n.value} részvénynél a kockázat ${p0(tot > 0 ? sys / tot : 0)}-a már szisztematikus. Ezt a részt diverzifikációval nem lehet csökkenteni, csak a bétákkal.`, null],
      ]);
    }
    upd();
  }

  // eltérő előjelű vízszintes sáv (középen a nulla)
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / mx * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? `right:50%` : `left:50%`};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- 2. APT arbitrázs ----------
  function vizArb(root) {
    const f = frame(root, 'Arbitrázs egy faktorral', 'A jól diverzifikált A portfólió: β = 1, E(r) = 10%; r_f = 4%. Állítsd be a C portfólió bétáját és várható hozamát.');
    const bc = slider(f.ctr, { label: 'β_C', min: 0, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    const ec = slider(f.ctr, { label: 'E(r_C)', min: 0.02, max: 0.18, step: 0.0025, value: 0.06, format: p2 }, upd);
    const rf = 0.04, eA = 0.10, lam = eA - rf;
    function upd() {
      const b = bc.value, eD = rf + b * lam, gap = ec.value - eD;
      draw(f.plot, {
        width: 520, height: 380,
        x: { domain: [0, 2], label: 'Faktorbéta', format: n2, ticks: 5 },
        y: { domain: [0, 0.18], label: 'Várható hozam', format: p0 },
        legend: [{ label: 'APT-egyenes', color: C1 }, { label: 'C', color: C2, point: true }, { label: 'D = A és r_f keveréke', color: C3, point: true }],
        series: [{ type: 'line', data: [[0, rf], [2, rf + 2 * lam]], color: C1, name: 'APT-egyenes' },
          { type: 'segment', from: [b, ec.value], to: [b, eD], color: MUTED, dash: '4 3' },
          { type: 'points', data: [[0, rf], [1, eA]], color: C1, r: 5, name: 'r_f és A' },
          { type: 'points', data: [[b, eD]], color: C3, r: 7, name: 'D' }, { type: 'points', data: [[b, ec.value]], color: C2, r: 7, name: 'C' }],
        labels: [{ x: 1, y: eA, text: 'A' }, { x: 0, y: rf, text: 'r_f' }, { x: b, y: ec.value, text: 'C', bold: true }, { x: b, y: eD, text: 'D' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>β = ${n2(p[0])}<br>E(r) = ${p2(p[1])}`,
      });
      f.out.innerHTML = Math.abs(gap) < 0.0005 ? '<span>C az egyenesen van: <b>nincs arbitrázs</b>.</span>'
        : `<span>${gap < 0 ? 'C <b>túlárazott</b> (alacsony hozam): shortold C-t, vedd D-t.' : 'C <b>alulárazott</b> (magas hozam): vedd C-t, shortold D-t.'}</span><span>Biztos többlet: <b>${p2(Math.abs(gap))}</b></span>`;
      explain(f.calc, null, [
        ['A faktor prémiuma az A portfólióból olvasható le, mert annak bétája 1:', String.raw`\lambda = \frac{E(r_A) - r_f}{\beta_A} = \frac{10\% - 4\%}{1} = 6\%`],
        [`Megépítjük a C-vel azonos bétájú D portfóliót: w = ${n2(b)} súly A-ban, a többi kockázatmentes eszközben${b > 1 ? ' (a negatív súly hitelfelvételt jelent)' : ''}:`, String.raw`\beta_D = w\cdot 1 + (1-w)\cdot 0 = ${F(b)} \;\Rightarrow\; E(r_D) = ${F(b)}\cdot 10\% + ${FP(1 - b)}\cdot 4\% = ${Pc(eD)}`],
        ['D ugyanazt a faktorkockázatot hordozza, mint C. Az arbitrázspozíció az egyiket megveszi, a másikat shortolja, ezért a nettó befektetése és a bétája is nulla:', String.raw`\beta_{\text{arb}} = ${F(b)} - ${F(b)} = 0`],
        [Math.abs(gap) < 0.0005 ? 'A két várható hozam egyenlő, tehát nincs kockázatmentes nyereség: C árazása konzisztens.' : 'A pozíció biztos hozama a két várható hozam különbsége (jól diverzifikált portfóliónál nincs egyedi kockázat, ami elrontaná):',
          Math.abs(gap) < 0.0005 ? null : String.raw`|E(r_C) - E(r_D)| = |${Pc(ec.value)} - ${Pc(eD)}| = ${Pc(Math.abs(gap))}`],
        ['Mivel ezt mindenki megteheti, a nyomás C árát addig mozgatja, amíg a hozama az egyenesre nem kerül: ez adja az APT árazási egyenletét.', String.raw`E(r_C) = r_f + \beta_C\,\lambda = 4\% + ${F(b)}\cdot 6\% = ${Pc(eD)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. SMB és HML a 2×3 portfólióból ----------
  function vizFF(root) {
    const f = frame(root, 'SMB és HML egy hónapban, a hat portfólióból', 'Szemléltető havi hozamok. A csúszkák a méret- és az érték-hatás erősségét állítják, a cellákban kis egyedi eltérések is vannak.');
    const m = slider(f.ctr, { label: 'Piac ebben a hónapban', min: -0.06, max: 0.06, step: 0.0025, value: 0.01, format: p2 }, upd);
    const sz = slider(f.ctr, { label: 'Méret-hatás (kicsi − nagy)', min: -0.03, max: 0.03, step: 0.001, value: 0.006, format: p1 }, upd);
    const vl = slider(f.ctr, { label: 'Érték-hatás (value − growth)', min: -0.03, max: 0.03, step: 0.001, value: 0.008, format: p1 }, upd);
    const grid = document.createElement('div'); grid.className = 'ffgrid'; f.plot.appendChild(grid);
    const noise = { SV: 0.003, SN: -0.002, SG: 0.001, BV: -0.001, BN: 0.002, BG: -0.003 };
    function upd() {
      const r = {};
      ['S', 'B'].forEach(a => ['V', 'N', 'G'].forEach(b => { r[a + b] = m.value + (a === 'S' ? 1 : -1) * sz.value / 2 + (b === 'V' ? 1 : b === 'G' ? -1 : 0) * vl.value / 2 + noise[a + b]; }));
      const smb = (r.SV + r.SN + r.SG) / 3 - (r.BV + r.BN + r.BG) / 3, hml = (r.SV + r.BV) / 2 - (r.SG + r.BG) / 2;
      const cell = k => `<div class="ffc ${k[1] === 'V' ? 'v' : k[1] === 'G' ? 'g' : 'n'}"><b>${k}</b><span>${p2(r[k])}</span></div>`;
      grid.innerHTML = `<div></div><div class="ffh">Value<br><small>magas BE/ME, felső 30%</small></div><div class="ffh">Neutral<br><small>középső 40%</small></div><div class="ffh">Growth<br><small>alacsony BE/ME, alsó 30%</small></div>
        <div class="ffh">Small<br><small>medián alatt</small></div>${cell('SV')}${cell('SN')}${cell('SG')}
        <div class="ffh">Big<br><small>medián felett</small></div>${cell('BV')}${cell('BN')}${cell('BG')}`;
      f.out.innerHTML = `<span>SMB = <b>${p2(smb)}</b></span><span>HML = <b>${p2(hml)}</b></span>`;
      const P = v => Pc(v, 2), PPx = v => PP(v, 2);
      explain(f.calc, null, [
        ['Az SMB a három kis portfólió átlagos hozama mínusz a három nagyé. Az érték-csoportok mindkét oldalon szerepelnek, ezért az érték-hatás kiesik:', String.raw`\tfrac13(${P(r.SV)} + ${PPx(r.SN)} + ${PPx(r.SG)}) - \tfrac13(${P(r.BV)} + ${PPx(r.BN)} + ${PPx(r.BG)})`],
        ['Kiszámolva a két átlagot:', String.raw`\text{SMB} = ${P((r.SV + r.SN + r.SG) / 3)} - ${PPx((r.BV + r.BN + r.BG) / 3)} = ${P(smb)}`],
        ['A HML a két value portfólió átlaga mínusz a két growth portfólióé. A kicsi és a nagy mindkét oldalon szerepel, ezért a méret-hatás esik ki:', String.raw`\text{HML} = \tfrac12(${P(r.SV)} + ${PPx(r.BV)}) - \tfrac12(${P(r.SG)} + ${PPx(r.BG)}) = ${P((r.SV + r.BV) / 2)} - ${PPx((r.SG + r.BG) / 2)} = ${P(hml)}`],
        ['Figyeld meg, hogy a piaci mozgás (a csúszka) egyik faktort sem változtatja: mindkettő long–short különbség, a közös piaci rész kiesik. Ezért a FF-regresszióban a három faktor nagyjából független információt hordoz.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Elvárt hozam felbontása ----------
  function vizPrem(root) {
    const f = frame(root, 'Elvárt többlethozam a faktorhozzájárulásokból', 'Szemléltető éves prémiumok: piac 6%, SMB 2%, HML 3%; r_f = 3%.');
    const bm = slider(f.ctr, { label: 'β_M', min: 0, max: 2, step: 0.05, value: 1.1, format: n2 }, upd);
    const s = slider(f.ctr, { label: 's (méret)', min: -0.6, max: 1.2, step: 0.05, value: 0.5, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'h (érték)', min: -0.8, max: 1, step: 0.05, value: -0.4, format: n2 }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.plot.appendChild(bars);
    const MRP = 0.06, SP = 0.02, HP = 0.03, RF = 0.03;
    const presets = document.createElement('div'); presets.className = 'controls';
    [['Nagy növekedési', [1.05, -0.25, -0.45]], ['Kis érték', [1.0, 0.9, 0.7]], ['Piaci index', [1, 0, 0]], ['Defenzív érték', [0.7, -0.1, 0.5]]].forEach(([l, v]) => {
      const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = l;
      bt.addEventListener('click', () => { bm.value = v[0]; s.value = v[1]; h.value = v[2]; upd(); }); presets.appendChild(bt);
    });
    f.ctr.after(presets);
    function upd() {
      const cm = bm.value * MRP, cs = s.value * SP, ch = h.value * HP, tot = cm + cs + ch, mx = Math.max(Math.abs(cm), Math.abs(cs), Math.abs(ch), Math.abs(tot), 0.01);
      bars.innerHTML = [['Piac: β_M · 6%', cm], ['Méret: s · 2%', cs], ['Érték: h · 3%', ch], ['Többlethozam összesen', tot]].map(([l, v], k) => dbar(l, v, mx, p2(v), k === 3)).join('');
      f.out.innerHTML = `<span>Elvárt hozam: <b>${p2(RF + tot)}</b></span><span>Csak a piaci béta alapján: <b>${p2(RF + cm)}</b></span>`;
      explain(f.calc, null, [
        ['Minden faktor hozzájárulása a terhelés szorozva a faktor prémiumával:', String.raw`${F(bm.value)}\cdot 6\% = ${Pc(cm)}, \qquad ${FP(s.value)}\cdot 2\% = ${Pc(cs)}, \qquad ${FP(h.value)}\cdot 3\% = ${Pc(ch)}`],
        ['Az elvárt többlethozam ezek összege, az elvárt hozam pedig ehhez hozzáadja a kockázatmentes hozamot:', String.raw`E(r_i) = 3\% + ${Pc(cm)} + ${PP(cs)} + ${PP(ch)} = ${Pc(RF + tot)}`],
        [Math.abs(cs + ch) < 0.0005 ? 'A méret- és az érték-hozzájárulás együtt nulla, ezért itt a FF3 és a csak piaci bétás számítás ugyanazt adja.'
          : `A méret- és érték-kitettség együtt ${cs + ch > 0 ? '+' : ''}${p2(cs + ch)}-kal módosítja a csak piaci béta alapján kapott ${p2(RF + cm)}-ot. ${ch < 0 ? 'A negatív h (növekedési jelleg) csökkenti az elvárt hozamot.' : ch > 0 ? 'A pozitív h (érték jelleg) növeli az elvárt hozamot.' : ''}`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Regresszió szimulált adatokon ----------
  function ols(X, y) {
    const k = X[0].length, n = y.length, A = Array.from({ length: k }, () => new Array(2 * k).fill(0)), Xty = new Array(k).fill(0);
    for (let t = 0; t < n; t++) for (let i = 0; i < k; i++) { Xty[i] += X[t][i] * y[t]; for (let j = 0; j < k; j++) A[i][j] += X[t][i] * X[t][j]; }
    for (let i = 0; i < k; i++) A[i][k + i] = 1;
    for (let c = 0; c < k; c++) { // Gauss–Jordan, részleges főelemkiválasztással
      let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c] || 1e-12;
      for (let j = 0; j < 2 * k; j++) A[c][j] /= d;
      for (let r = 0; r < k; r++) if (r !== c) { const m = A[r][c]; for (let j = 0; j < 2 * k; j++) A[r][j] -= m * A[c][j]; }
    }
    const inv = A.map(r => r.slice(k)), b = inv.map(r => r.reduce((s, v, j) => s + v * Xty[j], 0));
    let sse = 0, ybar = y.reduce((a, v) => a + v, 0) / n, sst = 0;
    for (let t = 0; t < n; t++) { const e = y[t] - X[t].reduce((s, v, j) => s + v * b[j], 0); sse += e * e; sst += (y[t] - ybar) ** 2; }
    const s2 = sse / (n - k);
    return { b, se: inv.map((r, i) => Math.sqrt(Math.max(s2 * r[i], 0))), r2: 1 - sse / sst, s2 };
  }

  function vizReg(root) {
    const f = frame(root, 'FF3-regresszió szimulált havi adatokon', 'Valódi modell: α = 0, β_M = 1. A méret- és érték-terhelést te állítod; a faktorok és a hibatag véletlenek.');
    const s = slider(f.ctr, { label: 'Valódi s', min: -0.5, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Valódi h', min: -0.8, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const se = slider(f.ctr, { label: 'σ(e) havonta', min: 0.005, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Hónapok száma T', min: 24, max: 600, step: 12, value: 120, format: v => v }, upd);
    let seed = 7;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'Új minta';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); f.ctr.appendChild(btn);
    const tbl = document.createElement('div'); f.plot.appendChild(tbl);
    function upd() {
      const R = rng(seed), X = [], X1 = [], y = [];
      for (let t = 0; t < T.value; t++) {
        const mk = 0.006 + 0.045 * normal(R), smb = 0.002 + 0.03 * normal(R), hml = 0.003 + 0.03 * normal(R) - 0.2 * (mk - 0.006);
        y.push(1 * mk + s.value * smb + h.value * hml + se.value * normal(R)); X.push([1, mk, smb, hml]); X1.push([1, mk]);
      }
      const ff = ols(X, y), capm = ols(X1, y), names = ['α (havi)', 'β_M', 's', 'h'], truth = [0, 1, s.value, h.value];
      tbl.innerHTML = `<table class="t"><tr><th>Együttható</th><th>Valódi</th><th>Becsült</th><th>Std. hiba</th><th>t-stat</th></tr>
        ${ff.b.map((b, i) => `<tr><td>${names[i]}</td><td>${i === 0 ? p2(0) : n2(truth[i])}</td><td><b>${i === 0 ? p2(b) : n3(b)}</b></td><td>${i === 0 ? p2(ff.se[i]) : n3(ff.se[i])}</td><td>${num(1)(b / ff.se[i])}</td></tr>`).join('')}</table>`;
      const R2 = [['CAPM R²', capm.r2], ['FF3 R²', ff.r2]];
      tbl.insertAdjacentHTML('beforeend', `<div class="hbars">${R2.map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(Math.max(v, 0) * 100).toFixed(1)}%"></i></span><span class="hb-v">${p0(v)}</span></div>`).join('')}</div>`);
      f.out.innerHTML = `<span>CAPM-béta ugyanezen az adaton: <b>${n3(capm.b[1])}</b></span><span>CAPM-alfa: <b>${p2(capm.b[0])}</b> havonta</span>`;
      const [a, bM, bs, bh] = ff.b;
      explain(f.calc, null, [
        ['A becsült egyenlet a havi többlethozamra:', String.raw`\hat r_{it} - r_{ft} = ${Pc(a, 3)} + ${F(bM, 3)}\,(r_{Mt} - r_{ft}) + ${FP(bs, 3)}\,\text{SMB}_t + ${FP(bh, 3)}\,\text{HML}_t`],
        [`A méret-terhelés t-statisztikája a becslés és a standard hiba hányadosa. ${Math.abs(bs / ff.se[2]) > 2 ? 'Mivel |t| > 2, a terhelés szignifikáns.' : 'Mivel |t| < 2, a terhelés nem különböztethető meg nullától.'}`, String.raw`t_s = \frac{\hat s}{\text{se}(\hat s)} = \frac{${F(bs, 3)}}{${F(ff.se[2], 3)}} = ${F(bs / ff.se[2], 1)}`],
        [`A becslés pontossága a mintamérettel nő: a standard hiba nagyjából 1/√T-vel arányos. ${T.value} hónapnál a h becslés hibája ${n3(ff.se[3])}; négyszer ennyi adattal nagyjából a fele lenne.`, String.raw`\text{se}(\hat h) \approx \frac{\sigma(e)}{\sqrt{T}\,\sigma(\text{HML})} = \frac{${F(se.value, 3)}}{\sqrt{${T.value}}\cdot 0{,}03} \approx ${F(se.value / (Math.sqrt(T.value) * 0.03), 3)}`],
        [`Az R² a magyarázott variancia aránya. A CAPM ${p0(capm.r2)}-ot, a FF3 ${p0(ff.r2)}-ot magyaráz. ${s.value === 0 && h.value === 0 ? 'Mivel a valódi s és h nulla, a két extra faktor alig ad hozzá.' : 'A különbség az SMB- és HML-kitettségből jön, amit a CAPM a hibatagba söpör.'}`, String.raw`R^2 = 1 - \frac{\sum_t \hat e_t^2}{\sum_t (y_t - \bar y)^2}`],
        [`Figyeld meg a CAPM-bétát (${n3(capm.b[1])}): eltér az 1-től, mert a szimulációban a HML enyhén negatívan korrelál a piaccal, és a kihagyott faktor hatása részben a piaci bétába kerül (kihagyott változós torzítás).`, null],
      ]);
    }
    upd();
  }

  // ---------- 6. Attenuáció a második lépésben ----------
  function vizAtt(root) {
    const f = frame(root, 'Második lépés: a béta mérési hibája laposítja az SML-t', '30 eszköz; a valódi kapcsolat E(r) − r_f = β · 6%. A vízszintes tengelyen a becsült béta.');
    const sm = slider(f.ctr, { label: 'Bétabecslés hibája (szórás)', min: 0, max: 0.6, step: 0.02, value: 0.3, format: n2 }, upd);
    let seed = 3;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'Új minta';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); f.ctr.appendChild(btn);
    function upd() {
      const R = rng(seed), pts = [], lam = 0.06;
      const tb = [];
      for (let i = 0; i < 30; i++) { const b = 0.4 + 1.2 * i / 29; tb.push(b); }
      const vb = tb.reduce((s, b) => s + (b - 1) ** 2, 0) / 30;
      for (let i = 0; i < 30; i++) { const b = tb[i], ret = lam * b + 0.006 * normal(R), bh = b + sm.value * normal(R); pts.push([bh, ret]); }
      const mx = pts.reduce((s, p) => s + p[0], 0) / 30, my = pts.reduce((s, p) => s + p[1], 0) / 30;
      const sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0), sxx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
      const g1 = sxy / sxx, g0 = my - g1 * mx, att = vb / (vb + sm.value ** 2);
      const xs = pts.map(p => p[0]), lo = Math.min(0, ...xs), hi = Math.max(2, ...xs);
      draw(f.plot, {
        x: { domain: [lo, hi], label: 'Becsült béta', format: n2 },
        y: { domain: [Math.min(0, ...pts.map(p => p[1])), Math.max(0.12, ...pts.map(p => p[1]))], label: 'Átlagos többlethozam', format: p0 },
        legend: [{ label: 'Valódi SML', color: C1 }, { label: 'Becsült (2. lépés)', color: C2 }, { label: 'Eszközök', color: MUTED, point: true }],
        series: [{ type: 'line', data: [[lo, lam * lo], [hi, lam * hi]], color: C1, name: 'Valódi SML' }, { type: 'line', data: [[lo, g0 + g1 * lo], [hi, g0 + g1 * hi]], color: C2, dash: '6 4', name: 'Becsült' },
          { type: 'points', data: pts, color: MUTED, r: 4, name: 'Eszköz' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>becsült β = ${n2(p[0])}<br>${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>Becsült meredekség γ₁: <b>${p2(g1)}</b> (valódi 6%)</span><span>Tengelymetszet γ₀: <b>${p2(g0)}</b> (valódi 0%)</span>`;
      explain(f.calc, null, [
        ['A második lépés OLS-meredeksége a kovariancia osztva a becsült béták varianciájával:', String.raw`\hat\gamma_1 = \frac{\sum (\hat b_i - \bar{\hat b})(\bar r_i - \bar{\bar r})}{\sum (\hat b_i - \bar{\hat b})^2} = ${Pc(g1)}`],
        ['A becsült béta a valódi béta plusz egy zaj. A zaj növeli a nevezőt (a béták szóródását), de nem növeli a számlálót, mert nem függ össze a hozammal. Ezért a meredekség várhatóan a valódi érték egy törtrésze:', String.raw`E(\hat\gamma_1) \approx \gamma_1\cdot\frac{\text{Var}(\beta)}{\text{Var}(\beta) + \sigma^2_{\text{hiba}}} = 6\%\cdot\frac{${F(vb, 3)}}{${F(vb, 3)} + ${F(sm.value ** 2, 3)}} = ${Pc(lam * att)}`],
        ['A regressziós egyenes átmegy az átlagokon, ezért ha a meredekség kisebb, a tengelymetszet nagyobb lesz:', String.raw`\hat\gamma_0 = \bar{\bar r} - \hat\gamma_1\,\bar{\hat b} = ${Pc(my)} - ${Pc(g1)}\cdot ${F(mx)} = ${Pc(g0)}`],
        [sm.value === 0 ? 'Mérési hiba nélkül a becsült egyenes a valódi SML-re esik.' : 'Ugyanezt látták a korai CAPM-tesztek: túl lapos SML, túl magas tengelymetszet. A portfóliókba rendezés (Fama–MacBeth) a mérési hibát csökkenti, a béták szóródását pedig megtartja, így a tört 1-hez közelít.', null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/faktor'] = {
    glossary: {
      defs: {
        SMB: ['SMB (Small Minus Big)', 'Méretfaktor: a kis cégek portfóliójának hozama mínusz a nagyokéé.'],
        HML: ['HML (High Minus Low)', 'Értékfaktor: a magas könyv/piaci arányú (value) cégek hozama mínusz az alacsonyaké (growth).'],
        s: ['Méret-terhelés (s)', 'A részvény érzékenysége az SMB faktorra. Pozitív: kis cégre hasonlít.'],
        h: ['Érték-terhelés (h)', 'A részvény érzékenysége a HML faktorra. Pozitív: value, negatív: growth jelleg.'],
        lam: ['Faktorprémium (λ)', 'Az egységnyi faktorkitettségért járó elvárt többlethozam.'],
        F: ['Faktor (F)', 'A közös kockázati tényező váratlan változása; várható értéke 0.'],
        e: ['Egyedi hozam (e)', 'A cégspecifikus, diverzifikálható meglepetés.'],
        gamma: ['γ (második lépés)', 'A keresztmetszeti regresszió együtthatói: γ₀ tengelymetszet, γ₁ a béta ára.'],
        GDP: ['GDP-faktor', 'A gazdasági növekedés váratlan változása.'], IR: ['Kamatfaktor (IR)', 'A kamatszint váratlan változása.'],
        b: ['Becsült béta (b)', 'Az első lépés idősoros regressziójából kapott béta.'],
      },
      symbols: [
        [String.raw`\\text\{SMB\}(?:_t)?`, 'SMB'], [String.raw`\\text\{HML\}(?:_t)?`, 'HML'],
        [String.raw`\\text\{GDP\}`, 'GDP'], [String.raw`\\text\{IR\}`, 'IR'],
        [String.raw`\\lambda(?:_\{?[0-9K]\}?)?`, 'lam'], [String.raw`\\gamma_[0-9]`, 'gamma'], [String.raw`\\hat\\gamma_[0-9]`, 'gamma'],
        [String.raw`(?<![A-Za-z\\{])s_i`, 's'], [String.raw`(?<![A-Za-z\\{])h_i`, 'h'], [String.raw`(?<![A-Za-z\\{])b_i`, 'b'],
        [String.raw`(?<![A-Za-z\\{])F_?\{?[0-9K]?\}?(?![A-Za-z])`, 'F'], [String.raw`(?<![A-Za-z\\{])e_\{?i`, 'e'],
      ],
      terms: [
        ['faktorterhelés', 'Faktorterhelés', 'Az értékpapír érzékenysége egy faktorra (regressziós együttható).'],
        ['faktorprémium', 'Faktorprémium', 'Az egységnyi faktorkitettségért járó elvárt többlethozam.'],
        ['jól diverzifikált', 'Jól diverzifikált portfólió', 'Annyi kis súlyú eszközből áll, hogy egyedi kockázata elhanyagolható.'],
        ['arbitrázs', 'Arbitrázs', 'Kockázatmentes nyereség saját tőke nélkül.'],
        ['faktorportfólió', 'Faktorportfólió', 'Egy faktorra 1, a többire 0 bétájú, jól diverzifikált portfólió.'],
        ['long–short', 'Long–short portfólió', 'Az egyik oldal vétele, a másik short eladása; nettó befektetése nulla.'],
        ['momentum', 'Momentum', 'A közelmúlt nyerteseinek és veszteseinek hozamkülönbsége (UMD/WML).'],
        ['attenuáció', 'Attenuációs torzítás', 'Zajosan mért magyarázó változónál a meredekség nullához torzul.'],
        ['túlélési torzítás', 'Túlélési torzítás', 'Ha csak a fennmaradt piacokat, cégeket vizsgáljuk, a hozamokat felülbecsüljük.'],
        ['faktorbefektetés', 'Faktorbefektetés (smart beta)', 'Szabályalapú, átlátható portfólió, amely célzott faktorkitettséget vásárol.'],
        ['ICAPM', 'ICAPM (Merton, 1973)', 'Többperiódusos CAPM: a befektetési lehetőségek változása elleni fedezés miatt több béta is árazott.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizVar(c.querySelector('#viz-var')); vizArb(c.querySelector('#viz-arb')); vizFF(c.querySelector('#viz-ff'));
      vizPrem(c.querySelector('#viz-prem')); vizReg(c.querySelector('#viz-reg')); vizAtt(c.querySelector('#viz-att'));
      wireJumps(c);
    },
  };
})();
