/* BNP · Black–Scholes–Merton modell: geometriai Brown-mozgás, lognormális eloszlás, a BS-képlet és jelentése,
   a BS parciális differenciálegyenlet, implikált volatilitás, osztalék és devizaopció (Garman–Kohlhagen).
   Források: BNP tárgykiírás (GBM, BS-képlet), gyakorló feladatsor „deriv2” (2., 6., 12., 13. feladat). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);

  // Black–Scholes–Merton képlet folytonos hozamú osztalékkal / külföldi kamattal (dv); r és dv loghozam
  function bsm(S, K, r, T, s, dv = 0) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r - dv + s * s / 2) * T) / sq, d2 = d1 - sq;
    const DS = S * Math.exp(-dv * T), DK = K * Math.exp(-r * T), N1 = normCdf(d1), N2 = normCdf(d2);
    return { d1, d2, N1, N2, DS, DK, c: DS * N1 - DK * N2, p: DK * normCdf(-d2) - DS * normCdf(-d1) };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    hedge: { w: 880, h: 260, nodes: { U: party(90, 70, 'Ügyfél', 'long call', 'me', 130), B: party(440, 70, 'Árjegyző bank', 'short call + fedezet', 'bank', 180), M: party(790, 70, 'Részvénypiac', '', 'mkt', 140), L: party(440, 215, 'Pénzpiac', 'kockázatmentes hitel', '', 170) },
      edges: [{ from: 'U', to: 'B', label: 'díj: 868,8', color: 'c2', lane: 1 }, { from: 'B', to: 'U', label: 'call opció', color: 'muted', lane: 1 },
        { from: 'B', to: 'M', label: '0,7181 · 5000 = 3590,7', color: 'c2', lane: 1 }, { from: 'M', to: 'B', label: '0,7181 részvény', color: 'c3', lane: 1 },
        { from: 'L', to: 'B', label: 'hitel: 2721,9', color: 'c1', side: -1 }],
      caption: '868,8 + 2721,9 = 3590,7: a díj és a hitel együtt pontosan fedezi a részvényvásárlást. Ahogy az árfolyam mozog, a bank naponta igazítja a darabszámot (delta-fedezés).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Opcióárazás</p>
  <h1>Black–Scholes–Merton: az opció ára egyetlen képletben</h1>
  <p class="hero-lead">Ha a részvényárfolyam folytonosan, véletlenszerűen, de állandó volatilitással mozog, az opció kockázata a részvénnyel minden pillanatban kiszűrhető. Ebből az egyetlen gondolatból egy zárt képlet következik, amelyben a részvény várható hozama nem is szerepel.</p>
  <div class="hero-formula">$$c = S\,\htmlClass{c-beta}{N(d_1)} - \htmlClass{c-prem}{K e^{-rT}}\,\htmlClass{c-beta}{N(d_2)}, \qquad d_{1,2} = \frac{\ln(S/K) + (r \pm \tfrac{1}{2}\sigma^2)T}{\sigma\sqrt{T}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>normális eloszlásfüggvény értékei (valószínűség-jellegű súlyok)</span><span><i class="c-prem-bg"></i>a kötési ár jelenértéke</span></div>
  </div>
  <ol class="story">
    <li><a href="#bs-gbm"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 44 L16 40 L24 46 L34 34 L44 38 L54 26 L64 30 L74 20 L84 24 L94 14 L104 18 L114 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M6 44 L18 48 L28 42 L40 50 L52 44 L64 52 L76 46 L88 54 L100 48 L114 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>1. Brown-mozgás</b><span>Hogyan mozog az ár?</span></a></li>
    <li><a href="#bs-eloszlas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 58 C20 58 26 10 44 10 C64 10 74 50 114 56" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M60 22 C70 32 80 50 114 56 L114 58 L60 58 Z" fill="var(--hero-accent)" opacity=".7"/></svg><b>2. Eloszlás</b><span>Lognormális végár</span></a></li>
    <li><a href="#bs-keplet"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 L60 56 L112 6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M8 55 C40 54 60 44 112 10" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. A képlet</b><span>Call és put ára</span></a></li>
    <li><a href="#bs-iv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 14 C30 40 50 50 60 50 C70 50 90 40 112 20" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><g fill="currentColor"><circle cx="20" cy="27" r="3.5"/><circle cx="40" cy="44" r="3.5"/><circle cx="60" cy="50" r="3.5"/><circle cx="80" cy="45" r="3.5"/><circle cx="100" cy="30" r="3.5"/></g></svg><b>4. Implikált volatilitás</b><span>A piac árából vissza</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#bs-hatter">Elmélet</a><a href="#bs-gbm">Brown-mozgás</a><a href="#bs-eloszlas">Lognormális eloszlás</a><a href="#bs-keplet">BS-képlet</a><a href="#bs-pde">BS-egyenlet</a>
  <a href="#bs-iv">Implikált volatilitás</a><a href="#bs-deviza">Osztalék és deviza</a><a href="#bs-hibak">Hibák</a><a href="#bs-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="bs-hatter">
<h2><span class="num">0</span>Elméleti háttér: honnan jön a képlet?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Sztochasztikus folyamat</b><i>stochastic process</i><p>Időben változó véletlen mennyiség, például egy részvény árfolyama. Nem egyetlen számot jósol, hanem azt írja le, milyen pályákat járhat be az ár, és ezek mennyire valószínűek.</p></div>
  <div><b>Brown-mozgás (Wiener-folyamat)</b><i>Brownian motion, $W_t$</i><p>A „tiszta véletlen” folytonos idejű modellje. Nulláról indul, a növekményei függetlenek és normális eloszlásúak: $W_{t+\Delta t} - W_t \sim N(0, \Delta t)$. A szórás tehát $\sqrt{\Delta t}$, nem $\Delta t$: rövid idő alatt is meglepően nagyot mozdulhat. Nevét Robert Brown botanikusról kapta, aki 1827-ben a vízben cikázó virágporszemeket figyelte meg.</p></div>
  <div><b>Geometriai Brown-mozgás (GBM)</b><i>geometric Brownian motion</i><p>A részvényár szokásos modellje: nem az ár, hanem a <em>loghozam</em> mozog Brown-mozgásként. Így az ár sosem lesz negatív, és a százalékos (nem a forintban mért) ingadozás állandó. Ezt a tárgy már a <a href="#/bnp/hozamok">Hozamok</a> fejezetben, a loghozamoknál előkészítette.</p></div>
  <div><b>Drift (μ)</b><i>drift</i><p>A részvény várható hozama évente, folytonos kamatozással. A valódi világban ez tartalmazza a kockázati prémiumot is. A BS-képletben meglepő módon nem szerepel.</p></div>
  <div><b>Volatilitás (σ)</b><i>volatility</i><p>A loghozam éves szórása. Ha a napi szórás ismert, éves szintre $\sqrt{252}$-vel (kereskedési napok) szorozzuk, mert független növekmények szórása az idő gyökével nő. Ez a BS-modell egyetlen nem közvetlenül megfigyelhető bemenete.</p></div>
  <div><b>Lognormális eloszlás</b><i>lognormal distribution</i><p>Egy valószínűségi változó lognormális, ha a logaritmusa normális. A GBM szerint a lejáratkori ár $S_T$ ilyen: jobbra elnyúlt, csak pozitív értékeket vehet fel, és a várható értéke nagyobb a mediánjánál.</p></div>
  <div><b>Standard normális eloszlásfüggvény N(x)</b><i>cumulative normal</i><p>Annak a valószínűsége, hogy egy standard normális változó $x$-nél kisebb. $N(0) = 0{,}5$, $N(1{,}645) = 0{,}95$, és $N(-x) = 1 - N(x)$. Excelben: NORM.S.ELOSZL(x; IGAZ).</p></div>
  <div><b>Folytonos diszkontálás</b><i>$e^{-rT}$</i><p>A BS-képletben $r$ <em>loghozam</em> (folytonos kamatláb), és a jelenérték-szorzó $e^{-rT}$. Ha a feladat effektív hozamot ad meg, előbb át kell váltani: $r = \ln(1 + r_{\text{eff}})$. Ha elemi (zérókupon) kötvény árát adja, akkor egyszerűen $e^{-rT} = P(0,T)$.</p></div>
  <div><b>Delta-fedezés</b><i>delta hedging</i><p>Az opció mellé annyi részvényt veszünk vagy shortolunk, hogy a pozíció értéke egy kis árváltozásra ne reagáljon. Folytonos időben ezt pillanatról pillanatra igazítva a kockázat teljesen eltűnik: ez a BS-levezetés kulcsa.</p></div>
  <div><b>Kockázatsemleges mérték (Q)</b><i>risk-neutral measure</i><p>Ugyanaz az ötlet, mint a <a href="#/bnp/crr">CRR-fa</a> $q$ valószínűsége, folytonos időben: egy olyan „kitalált” világ valószínűségei, amelyben minden termék várható hozama a kockázatmentes kamat. Az árazáshoz ezzel számolunk, és $r$-rel diszkontálunk.</p></div>
  <div><b>Implikált volatilitás</b><i>implied volatility</i><p>Az a $\sigma$, amelyet a BS-képletbe írva éppen a piacon látott opcióárat kapjuk. A kereskedők gyakran nem forintban, hanem implikált volatilitásban jegyzik az opciókat.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Az opcióárazás matematikája meglepően régi. <b>Louis Bachelier</b> 1900-ban, párizsi doktori dolgozatában (<i>Théorie de la spéculation</i>) már Brown-mozgással modellezte a tőzsdei árakat és opciókat árazott, öt évvel azelőtt, hogy Einstein ugyanezt a folyamatot a fizikában leírta. Munkáját fél évszázadig szinte senki nem olvasta. A matematikai alapokat <b>Norbert Wiener</b> (1923) és <b>Itô Kijosi</b> (1944, a sztochasztikus kalkulus) rakta le.</p>
<p><b>Paul Samuelson</b> 1965-ben fedezte fel újra Bachelier-t, és javasolta helyette a geometriai Brown-mozgást, hogy az árak ne lehessenek negatívak. Ekkor már több opcióképlet is létezett (Sprenkle 1961, Boness 1964, Samuelson 1965), de mindegyikben szerepelt egy ismeretlen diszkontráta vagy a befektetők kockázatvállalási hajlandósága, ezért gyakorlatban használhatatlanok voltak.</p>
<p>Az áttörést <b>Fischer Black és Myron Scholes</b> hozta, akik rájöttek, hogy egy folyamatosan átrendezett részvény+opció portfólió kockázatmentes, ezért a kockázatmentes kamatot kell hoznia. Cikküket (<i>The Pricing of Options and Corporate Liabilities</i>) több folyóirat elutasította, végül 1973-ban jelent meg. Ugyanabban az évben <b>Robert Merton</b> szigorúan, arbitrázsérvekkel igazolta és kiterjesztette (osztalék, változó kamat), innen a „Merton” a névben. Szintén 1973 áprilisában nyílt meg a chicagói opciós tőzsde (CBOE), és pár éven belül a kereskedők zsebszámológépe is ismerte a képletet. 1997-ben Scholes és Merton Nobel-díjat kapott; Black 1995-ben elhunyt.</p>
<p>A modell korlátaira a piac is rávilágított: az 1987-es tőzsdekrach után az implikált volatilitás a kötési ár szerint „mosolyogni” kezdett (lásd az <a href="#bs-iv">implikált volatilitásról</a> szóló részt), 1998-ban pedig az LTCM fedezeti alap, amelynek Scholes és Merton is partnere volt, hatalmas veszteséggel omlott össze. A képlet ma is a piac közös nyelve, de mindenki tudja, hogy a feltevései csak közelítések.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>1. A kockázat kiszűrhető</strong><p>Az opció és a részvény ára ugyanattól a véletlentől ($dW$) mozog. Ha az opció mellé $-\Delta$ darab részvényt teszünk, a véletlen tag kiesik, és egy pillanatig kockázatmentes portfóliót kapunk.</p></div>
  <div class="tile t2"><strong>2. Kockázatmentes, tehát r-et hoz</strong><p>Ha többet hozna, hitelből vennénk; ha kevesebbet, shortolnánk és a pénzt betennénk. Ez az arbitrázsmentesség egyetlen egyenletet ad az opció árára: a BS parciális differenciálegyenletet.</p></div>
  <div class="tile t3"><strong>3. μ eltűnik</strong><p>A fedezett portfólióban a részvény várható hozama kiesik, ezért az opció ára nem függ tőle. Ugyanaz az ár jön ki, mintha mindenki kockázatsemleges volna: ez a kockázatsemleges árazás.</p></div>
</div>

<details class="derive"><summary>Levezetés 1: Itô-lemma és a BS parciális differenciálegyenlet</summary>
<p>A részvényár modellje a geometriai Brown-mozgás. Szavakban: egy rövid $dt$ idő alatt az ár százalékos változása egy determinisztikus részből ($\mu\,dt$) és egy véletlen részből ($\sigma\,dW$) áll:</p>
$$dS = \mu S\,dt + \sigma S\,dW$$
<p>Az opció értéke $V(S,t)$ az ár és az idő függvénye. A közönséges láncszabály itt nem elég, mert $dW$ szórása $\sqrt{dt}$, így $(dW)^2$ nem hanyagolható el: értéke $dt$. Ezért a Taylor-sorfejtésben a második deriváltas tag is megmarad. Ez az <b>Itô-lemma</b>:</p>
$$dV = \Big(\frac{\partial V}{\partial t} + \mu S \frac{\partial V}{\partial S} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2}\Big)dt + \sigma S\frac{\partial V}{\partial S}\,dW$$
<p>Vegyünk egy opciót, és adjunk el mellé $\Delta = \partial V/\partial S$ darab részvényt: $\Pi = V - \Delta S$. Ennek változása $d\Pi = dV - \Delta\,dS$. Behelyettesítve a $dW$-s tagok pontosan kioltják egymást, és vele együtt a $\mu$-s tagok is:</p>
$$d\Pi = \Big(\frac{\partial V}{\partial t} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2}\Big)dt$$
<p>Ebben nincs véletlen, tehát a portfólió kockázatmentes, és arbitrázsmentes piacon a kockázatmentes kamatot hozza: $d\Pi = r\,\Pi\,dt = r(V - \Delta S)dt$. A kettőt egyenlővé téve kapjuk a <b>Black–Scholes egyenletet</b>:</p>
$$\frac{\partial V}{\partial t} + r S \frac{\partial V}{\partial S} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2} = r V$$
<p>Minden derivatíva, amely csak $S$-től és $t$-től függ, ezt az egyenletet teljesíti; a terméket csak a lejáratkori feltétel különbözteti meg (callnál $V(S,T) = \max(S-K,0)$).</p>
</details>

<details class="derive"><summary>Levezetés 2: a képlet a kockázatsemleges várható értékből</summary>
<p>A BS-egyenlet megoldása (Feynman–Kac-tétel) az, hogy az opció ára a kifizetés kockázatsemleges várható értéke, $r$-rel diszkontálva. A kockázatsemleges világban a drift $\mu$ helyett $r$, így a lejáratkori ár:</p>
$$S_T = S\,e^{(r - \frac{1}{2}\sigma^2)T + \sigma\sqrt{T}\,Z}, \qquad Z \sim N(0,1)$$
<p>A call kifizetése $\max(S_T - K, 0)$, ami két részre bontható: ha $S_T &gt; K$, kapjuk $S_T$-t és fizetünk $K$-t:</p>
$$c = e^{-rT}\Big(E_Q\big[S_T\,\mathbf{1}\{S_T &gt; K\}\big] - K\,Q(S_T &gt; K)\Big)$$
<p><b>A második tag:</b> $S_T &gt; K$ pontosan akkor, ha $Z &gt; -d_2$, ahol $d_2 = \frac{\ln(S/K) + (r - \sigma^2/2)T}{\sigma\sqrt{T}}$. Ennek valószínűsége $Q(S_T&gt;K) = N(d_2)$.</p>
<p><b>Az első tag:</b> itt a kitevőben lévő $\sigma\sqrt{T}Z$ tagot a normális sűrűségfüggvény kitevőjével összevonjuk (teljes négyzetté alakítás). Az eredmény: $E_Q[S_T\mathbf{1}\{S_T&gt;K\}] = S e^{rT} N(d_1)$, ahol $d_1 = d_2 + \sigma\sqrt{T}$. Diszkontálva:</p>
$$c = S\,N(d_1) - K e^{-rT} N(d_2)$$
<p>A put ugyanígy, vagy a <a href="#/bnp/kifizetes">put–call paritásból</a>: $p = c - S + Ke^{-rT} = Ke^{-rT}N(-d_2) - S\,N(-d_1)$.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az árfolyam geometriai Brown-mozgást követ, állandó volatilitással.</b> Ebből következik, hogy a lejáratkori ár lognormális, és ez adja a képletben a normális eloszlásfüggvényt. A valóságban a hozamok eloszlásának „vastagabb a farka” (gyakoribbak a nagy kilengések), és a volatilitás időben változik. Ezért ad a piac különböző kötési árakra különböző implikált volatilitást.</p>
<p><b>2. A kockázatmentes kamat állandó és ismert, és ezen a kamaton bárki korlátlanul vehet fel hitelt vagy helyezhet el betétet.</b> A delta-fedezésben a részvényvásárlást hitelből finanszírozzuk, és a fedezett portfólió hozamát ehhez a kamathoz hasonlítjuk. Változó kamatnál a képlet a lejáratig érvényes zérókupon-hozammal továbbra is jó közelítés.</p>
<p><b>3. A kereskedés folytonos, és nincs tranzakciós költség.</b> A kockázat csak akkor tűnik el teljesen, ha a deltát minden pillanatban igazítjuk. Valójában naponta vagy ritkábban fedeznek, és minden átrendezés pénzbe kerül, ezért a fedezés nem tökéletes, és az árjegyzők a BS-árnál szélesebb vételi–eladási árrést kérnek.</p>
<p><b>4. A részvény az opció élettartama alatt nem fizet osztalékot</b> (vagy ismert, folytonos osztalékhozamot fizet). Az osztalék csökkenti az árfolyamot, ami a callt olcsóbbá, a putot drágábbá teszi. Folytonos osztalékhozammal a képlet egyszerűen módosítható (lásd a <a href="#bs-deviza">devizáról</a> szóló részt).</p>
<p><b>5. Az opció európai: csak lejáratkor hívható le.</b> A képlet egyetlen lejáratkori kifizetés várható értéke. Amerikai putra nincs zárt képlet, azt fán vagy numerikusan kell árazni. Osztalékot nem fizető részvényre szóló amerikai call ára viszont ugyanez, mert korán lehívni sosem éri meg.</p>
<p><b>6. A piac súrlódásmentes: lehet shortolni, a termékek tetszőlegesen oszthatók, nincs adó.</b> A fedező portfólióban tört darabszámú részvény és short pozíció is szerepel. Ha a shortolás tilos vagy drága, a put-oldali arbitrázs nem működik tökéletesen.</p>
<p><b>7. Nincs arbitrázslehetőség.</b> Ez a levezetés motorja: a fedezett portfólió azért hozza pontosan az $r$-et, mert különben biztos nyereséget lehetne elérni. Ha a piaci ár eltér a modelltől, és a többi feltevés igaz, arbitrázs nyílik.</p>
</div>
</section>

<section class="sec" id="bs-gbm">
<h2><span class="num">1</span>Geometriai Brown-mozgás: hogyan mozog az árfolyam?</h2>
<p>A modell szerint az ár minden kis időlépésben egy várható növekedéssel és egy normális eloszlású véletlen sokkal változik. A véletlen sokk hatása $\sqrt{t}$-vel, a várható növekedésé $t$-vel arányos, ezért rövid távon a véletlen, hosszú távon a trend dominál.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A folyamat „pillanatnyi” alakja</span>$$dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$$</div>
  <div class="fcard"><span class="flabel">Megoldása: az ár bármely t időpontban</span>$$S_t = S_0\,e^{(\mu - \frac{1}{2}\sigma^2)t + \sigma W_t}$$</div>
</div>
<p>Miért jelenik meg a $-\tfrac12\sigma^2$? Az ingadozás „megeszi” a hozam egy részét: egy +10% és egy −10% egymás után nem nulla, hanem $1{,}1 \cdot 0{,}9 = 0{,}99$, azaz −1%. Ezért a tipikus (medián) pálya $\mu - \tfrac12\sigma^2$ ütemben nő, az átlag viszont a ritka, nagyon magasra szálló pályák miatt $\mu$ ütemben. Ugyanezt láttuk a <a href="#/bnp/hozamok">Hozamok</a> fejezetben a számtani és mértani átlagnál.</p>
<div class="viz" id="viz-gbm"></div>
</section>

<section class="sec" id="bs-eloszlas">
<h2><span class="num">2</span>A lejáratkori ár eloszlása, és mit jelent N(d₂)</h2>
<p>A GBM szerint $\ln S_T$ normális eloszlású, ezért $S_T$ lognormális. Az ábrán két eloszlást látsz: a valódi világét (drift $\mu$) és a kockázatsemleges világét (drift $r$). Az opció árát a kockázatsemleges eloszlás határozza meg. A kitöltött terület annak a kockázatsemleges valószínűsége, hogy a call lejáratkor pénzben van: ez pontosan $N(d_2)$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Lehívás kockázatsemleges valószínűsége</span>$$Q(S_T &gt; K) = N(d_2)$$</div>
  <div class="fcard"><span class="flabel">Lehívás valódi valószínűsége</span>$$P(S_T &gt; K) = N\Big(\frac{\ln(S/K) + (\mu - \frac12\sigma^2)T}{\sigma\sqrt{T}}\Big)$$</div>
</div>
<div class="viz" id="viz-dist"></div>
</section>

<section class="sec" id="bs-keplet">
<h2><span class="num">3</span>A Black–Scholes-képlet</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Európai call</span>$$c = S\,N(d_1) - K e^{-rT} N(d_2)$$</div>
  <div class="fcard"><span class="flabel">Európai put</span>$$p = K e^{-rT} N(-d_2) - S\,N(-d_1)$$</div>
  <div class="fcard wide"><span class="flabel">A két segédváltozó</span>$$d_1 = \frac{\ln(S/K) + (r + \frac{1}{2}\sigma^2)T}{\sigma\sqrt{T}}, \qquad d_2 = d_1 - \sigma\sqrt{T}$$</div>
</div>
<h3>Hogyan olvassuk a képletet?</h3>
<div class="tiles">
  <div class="tile t1"><strong>Egy replikáló portfólió</strong><p>A call ára egy portfólió ára: $N(d_1)$ darab részvény (ez a delta) és $K e^{-rT} N(d_2)$ forint hitel. Pontosan úgy, mint a CRR-fa egy lépésében, csak itt a portfóliót folyamatosan igazítjuk.</p></div>
  <div class="tile t2"><strong>N(d₂): lehívás valószínűsége</strong><p>A kockázatsemleges világban ekkora eséllyel lesz a call pénzben, és ekkora eséllyel kell kifizetnünk $K$-t. Ezért a második tag a kötési ár várható, diszkontált kifizetése.</p></div>
  <div class="tile t3"><strong>S·N(d₁): amit kapunk</strong><p>A lejáratkor kapott részvény kockázatsemleges várható értéke, diszkontálva, de csak azokban az esetekben, amikor lehívunk. $N(d_1) &gt; N(d_2)$, mert a magas árú kimenetek többet érnek.</p></div>
</div>
<h3>A képlet mint ügylet: hogyan fedezi magát a kiíró bank?</h3>
<p>Egy bank kiírja az ügyfelének az 1. gyakorló feladat callját (S = 5000, K = 5200, 2 év). A díjat (868,8) megkapja, és azonnal felépíti a replikáló portfóliót: $N(d_1) = 0{,}7181$ darab részvényt vesz (3590,7 Ft), és ennek a díjon felüli részét hitelből fedezi ($Ke^{-rT}N(d_2) = 2721{,}9$). A díj és a hitel együtt pontosan kiadja a részvény árát, így a bank ma egy forintot sem tesz hozzá, és ha folyamatosan igazítja a deltát, lejáratkor a portfólió éppen a call kifizetését adja.</p>
<div class="deal" data-deal="hedge"></div>
<p>A képletben öt bemenet szerepel: $S$, $K$, $T$, $r$ és $\sigma$. Ebből négy közvetlenül leolvasható (árfolyam, szerződés, naptár, hozamgörbe), csak a volatilitást kell becsülni. A részvény várható hozama $\mu$ <b>nem szerepel</b>: két befektető, aki teljesen mást gondol a részvény jövőjéről, ugyanazt az opcióárat kapja, ha a volatilitásban egyetért.</p>
<div class="viz" id="viz-price"></div>
<h3>Szélső esetek, amelyek segítenek ellenőrizni</h3>
<div class="tiles">
  <div class="tile t1"><strong>σ → 0</strong><p>Nincs bizonytalanság, a részvény biztosan $Se^{rT}$-re nő. A call ára az alsó korlátja: $\max(S - Ke^{-rT}, 0)$.</p></div>
  <div class="tile t2"><strong>σ → ∞ vagy T → ∞</strong><p>$N(d_1) \to 1$, $N(d_2) \to 0$: a call ára a részvény árához tart, a felső korlátjához.</p></div>
  <div class="tile t3"><strong>Mélyen pénzben</strong><p>Ha $S \gg K$, mindkét $N$ közel 1, és $c \approx S - Ke^{-rT}$: a call szinte egy forward, biztosan lehívják.</p></div>
</div>
</section>

<section class="sec" id="bs-pde">
<h2><span class="num">4</span>A Black–Scholes egyenlet és a görögök</h2>
<p>A levezetésben kapott egyenlet a görög betűs érzékenységekkel írva nagyon szemléletes. A <b>delta</b> ($\Delta$) az ár szerinti első derivált, a <b>gamma</b> ($\Gamma$) a második, a <b>theta</b> ($\Theta$) az idő szerinti derivált:</p>
<div class="fcard wide"><span class="flabel">BS-egyenlet görögökkel</span>$$\Theta + r S\,\Delta + \frac{1}{2}\sigma^2 S^2\,\Gamma = r V$$</div>
<p>Szavakban: egy delta-fedezett pozíció idő múlásából eredő vesztesége (theta) és a görbületből eredő nyeresége (gamma) éppen kiegyenlíti egymást, a kamatot leszámítva. Aki opciót vesz és delta-fedez, gammából nyer, thetával fizet érte. Hogy ki jár jobban, az azon múlik, hogy a tényleges volatilitás nagyobb vagy kisebb az árazáskor feltételezettnél. A görögökkel, a fedezéssel és a numerikus módszerekkel a <a href="#/bnp/gorogok">következő fejezet</a> foglalkozik részletesen.</p>
<div class="callout">Ellenőrzés egy forwarddal: egy long forward értéke $f = S - Ke^{-rT}$. Itt $\Delta = 1$, $\Gamma = 0$, $\Theta = -rKe^{-rT}$. Behelyettesítve: $-rKe^{-rT} + rS = r(S - Ke^{-rT}) = rf$. Az egyenlet teljesül.</div>
</section>

<section class="sec" id="bs-iv">
<h2><span class="num">5</span>Implikált volatilitás</h2>
<p>A képlet négy bemenetét látjuk, az ötödiket, $\sigma$-t nem. Fordítva viszont a piacon látjuk az opció árát. A call ára $\sigma$-ban szigorúan nő (a vega pozitív), ezért minden, a korlátok közé eső árhoz pontosan egy $\sigma$ tartozik: ez az <b>implikált volatilitás</b>. Zárt képlet nincs rá, numerikusan, például felezéssel vagy Newton-módszerrel keressük meg.</p>
<div class="viz" id="viz-iv"></div>
<h3>Volatilitásmosoly: amit a modell nem tud</h3>
<div class="tiles">
  <div class="tile t1"><strong>Ha a modell tökéletes volna</strong><p>Ugyanarra a részvényre szóló összes opció ugyanazt az implikált volatilitást adná, hiszen a részvénynek egy volatilitása van.</p></div>
  <div class="tile t2"><strong>A valóságban</strong><p>Az alacsony kötési árú putok (a „krach-biztosítás”) implikált volatilitása magasabb. Részvényindexeken ez egy lefelé dőlő „ferdeség” (skew), devizákon inkább szimmetrikus „mosoly”. 1987 előtt alig volt ilyen.</p></div>
  <div class="tile t3"><strong>Mit jelent?</strong><p>A piac vastagabb farkú eloszlást áraz, mint a lognormális: a nagy esések valószínűbbek, mint a GBM szerint. A VIX index az S&amp;P 500 opciók implikált volatilitásából számolt „félelemindex”.</p></div>
</div>
</section>

<section class="sec" id="bs-deviza">
<h2><span class="num">6</span>Osztalék és devizaopció (Merton, Garman–Kohlhagen)</h2>
<p>Ha az alaptermék folyamatosan hozamot fizet, a tartója ezt megkapja, az opció tulajdonosa viszont nem. Ezért a képletben a mai árat ezzel a hozammal „diszkontálni” kell. Merton (1973) folytonos osztalékhozamra ($\delta$) vezette le; Garman és Kohlhagen (1983) észrevette, hogy a deviza ugyanilyen: a külföldi deviza tartója a külföldi kamatot ($r_f$) kapja.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">Call osztalékhozammal vagy devizára (δ = r_f)</span>$$c = S e^{-r_f T} N(d_1) - K e^{-rT} N(d_2), \qquad d_1 = \frac{\ln(S/K) + (r - r_f + \frac12\sigma^2)T}{\sigma\sqrt{T}}$$</div>
  <div class="fcard wide"><span class="flabel">Ugyanez a határidős árfolyammal (Black-féle alak)</span>$$F = S e^{(r - r_f)T}, \qquad c = e^{-rT}\big[F\,N(d_1) - K\,N(d_2)\big], \qquad d_1 = \frac{\ln(F/K) + \frac12\sigma^2 T}{\sigma\sqrt{T}}$$</div>
</div>
<p>Devizaopciónál $S$ az azonnali árfolyam (például forint/dollár), $r$ a hazai (forint), $r_f$ a külföldi (dollár) loghozam. Mindkét forma ugyanazt adja; a második jól mutatja, hogy az opció valójában a <a href="#/bnp/kifizetes">határidős árfolyamra</a> szól. Hull tankönyvében az osztalékhozam jele $q$; itt $\delta$-t használunk, hogy ne keveredjen a CRR-fa $q$ valószínűségével.</p>
<div class="viz" id="viz-fx"></div>
</section>

<section class="sec" id="bs-crr">
<h2><span class="num">7</span>Kapcsolat a binomiális modellel</h2>
<p>A <a href="#/bnp/crr">CRR-fejezet</a> utolsó ábrája megmutatta, hogy ha a lépések száma végtelenhez tart, és $u = e^{\sigma\sqrt{\Delta t}}$, a binomiális ár a BS-árhoz konvergál. A két modell tehát ugyanaz a gondolat két nyelven: a fa egy lépése a replikáció diszkrét változata, a BS-egyenlet a folytonos. A gyakorlatban a fát akkor használjuk, ha a terméknek nincs zárt képlete (amerikai put, diszkrét osztalék), a BS-képletet pedig gyors, pontos árazásra és a görögök számítására.</p>
<table class="tbl"><thead><tr><th></th><th>CRR-fa</th><th>Black–Scholes–Merton</th></tr></thead><tbody>
<tr><td>Idő</td><td>diszkrét lépések</td><td>folytonos</td></tr>
<tr><td>Ármozgás</td><td>fel ($u$) vagy le ($d$)</td><td>geometriai Brown-mozgás</td></tr>
<tr><td>Kockázatsemleges valószínűség</td><td>$q = \frac{e^{r\Delta t} - d}{u - d}$</td><td>a drift $\mu$ helyett $r$</td></tr>
<tr><td>Fedező arány</td><td>$\Delta = \frac{V_u - V_d}{uS - dS}$</td><td>$\Delta = N(d_1)$</td></tr>
<tr><td>Amerikai opció</td><td>könnyen kezelhető</td><td>nincs zárt képlet (putra)</td></tr>
</tbody></table>
</section>

<section class="sec" id="bs-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Effektív hozamot írni r helyére.</b><p class="ok">✓ A képletben loghozam kell: $r = \ln(1 + r_{\text{eff}})$. Ha zérókupon-ár adott, $e^{-rT} = P(0,T)$ közvetlenül.</p></div>
  <div class="bad"><b>✗ A részvény várható hozamát (μ) beírni.</b><p class="ok">✓ A képletben csak $r$ szerepel. A $\mu$ csak a lehívás <em>valódi</em> valószínűségéhez kell.</p></div>
  <div class="bad"><b>✗ Varianciát vagy hónapban mért időt használni.</b><p class="ok">✓ $\sigma$ az éves szórás, $T$ években (18 hónap = 1,5). $\sigma\sqrt{T}$, nem $\sigma T$.</p></div>
  <div class="bad"><b>✗ Putnál N(d₁), N(d₂) előjelét elrontani.</b><p class="ok">✓ $p = Ke^{-rT}N(-d_2) - S\,N(-d_1)$, és $N(-x) = 1 - N(x)$. Ellenőrizd put–call paritással.</p></div>
  <div class="bad"><b>✗ N(d₂)-t a lehívás valódi valószínűségének venni.</b><p class="ok">✓ Az a kockázatsemleges valószínűség. A valódihoz $r$ helyett $\mu$ kell $d_2$-ben.</p></div>
  <div class="bad"><b>✗ Devizaopciónál a két kamatot felcserélni.</b><p class="ok">✓ $K$-t a hazai (az árfolyam „jegyzési”) devizában diszkontáljuk $r$-rel, $S$-t a külföldi kamattal ($r_f$).</p></div>
</div>
</section>

<section class="sec" id="bs-quiz">
<h2><span class="num">9</span>Gyakorló kérdések (a BNP gyakorló feladatsorok alapján)</h2>
<div class="quiz">
<details><summary>Egy osztalékot nem fizető részvény ára 5000 Ft, volatilitása 20%. A kétéves elemi kötvények ára a névérték 85%-a. Mennyit ér egy kétéves, 5200 Ft kötési árú európai call?</summary>
<div class="ans">$Ke^{-rT} = 5200 \cdot 0{,}85 = 4420$ (a loghozam $r = -\ln 0{,}85 / 2 = 8{,}13\%$). $\sigma\sqrt{T} = 0{,}2\sqrt{2} = 0{,}2828$. $d_1 = [\ln(5000/4420) + 0{,}5\cdot0{,}04\cdot2]/0{,}2828 = (0{,}1233 + 0{,}04)/0{,}2828 = 0{,}5773$, $d_2 = 0{,}2945$. $N(d_1) = 0{,}7181$, $N(d_2) = 0{,}6158$. $c = 5000\cdot0{,}7181 - 4420\cdot0{,}6158 = 3590{,}7 - 2721{,}9 \approx 868{,}8$ Ft. Figyeld meg: $\ln(S/(Ke^{-rT}))$ formában az $rT$ tagot nem kell külön kiszámolni.</div></details>
<details><summary>A dollár azonnali árfolyama 190 Ft. Egy európai opció arra ad jogot, hogy 18 hónap múlva 220 Ft-ért dollárt vegyünk. A volatilitás 15%, a forint loghozam 7%, a dollár loghozam 2%. Mennyit ér az opció?</summary>
<div class="ans">Garman–Kohlhagen: $Se^{-r_fT} = 190e^{-0{,}03} = 184{,}38$, $Ke^{-rT} = 220e^{-0{,}105} = 198{,}07$. $d_1 = [\ln(190/220) + (0{,}07 - 0{,}02 + 0{,}01125)\cdot1{,}5]/(0{,}15\sqrt{1{,}5}) = -0{,}298$, $d_2 = -0{,}482$. $N(d_1) = 0{,}3829$, $N(d_2) = 0{,}3150$. $c = 184{,}38\cdot0{,}3829 - 198{,}07\cdot0{,}3150 = 70{,}60 - 62{,}40 = 8{,}20$ Ft.</div></details>
<details><summary>Egy részvény ára 170, volatilitása 18%, a loghozamgörbe 12%-on vízszintes. Ellenőrizd, hogy egy 1,5 éves, 190-es kötési árú európai call ára 20,768!</summary>
<div class="ans">$\sigma\sqrt{T} = 0{,}18\cdot1{,}2247 = 0{,}2205$. $d_1 = [\ln(170/190) + (0{,}12 + 0{,}0162)\cdot1{,}5]/0{,}2205 = (-0{,}1112 + 0{,}2043)/0{,}2205 = 0{,}4222$, $d_2 = 0{,}2017$. $N(d_1) = 0{,}6636$, $N(d_2) = 0{,}5799$. $c = 170\cdot0{,}6636 - 190e^{-0{,}18}\cdot0{,}5799 = 112{,}81 - 92{,}04 = 20{,}77$. Stimmel.</div></details>
<details><summary>Egy részvény ára 500, a 2 éves, 505-ös európai call ára 60, az effektív hozam 7%. Mekkora az implikált volatilitás?</summary>
<div class="ans">Az alsó korlát $500 - 505/1{,}07^2 = 58{,}92$, a 60-as ár ehhez nagyon közel van, tehát kicsi a volatilitás. Felezéssel (lásd a fenti ábrát) $\sigma \approx 5{,}8\%$. A görbületi érték mindössze $60 - 58{,}92 = 1{,}08$.</div></details>
<details><summary>Miért nem szerepel a részvény várható hozama a BS-képletben?</summary>
<div class="ans">Mert az opció a részvényből és kötvényből folyamatosan replikálható, így az ára a replikáló portfólió ára. A delta-fedezett portfólióban a $\mu$-s tagok kiesnek; a $\mu$ már benne van a részvény mai árában.</div></details>
<details><summary>Mit ad a BS-képlet, ha a volatilitás nullához tart? És ha végtelenhez?</summary>
<div class="ans">$\sigma \to 0$: $\max(S - Ke^{-rT}, 0)$, a call alsó korlátja. $\sigma \to \infty$: $S$, a felső korlát.</div></details>
<details><summary>Miért nő a call és a put ára is a volatilitással?</summary>
<div class="ans">Mert a kifizetésük aszimmetrikus: a nagy kedvező mozgásból sokat nyernek, a kedvezőtlenből legfeljebb a díjat veszítik. Nagyobb szórás több kedvező szélső kimenetet jelent, a kedvezőtlenek pedig 0-nál meg vannak „vágva”.</div></details>
</div>
</section>
`;

  // ---------- 1. GBM-pályák ----------
  function vizGBM(root) {
    const f = frame(root, 'Szimulált árfolyampályák (GBM)', '40 véletlen pálya, 100 lépés. A csúszkák ugyanazokat a véletlen sokkokat használják, így látszik, mit változtat egy paraméter.');
    let seed = 7, Z = [];
    const NP = 40, NS = 100;
    function shocks() { const g = rng(seed); Z = Array.from({ length: NP }, () => Array.from({ length: NS }, () => normal(g))); }
    const btns = document.createElement('div'); btns.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Új szimuláció'; b.addEventListener('click', () => { seed = (seed * 7919 + 13) % 100000; shocks(); upd(); }); btns.appendChild(b);
    f.ctr.before(btns);
    const mu = slider(f.ctr, { label: 'Drift μ', min: -0.1, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Időtáv T (év)', min: 0.25, max: 5, step: 0.25, value: 1, format: n2 }, upd);
    shocks();
    function upd() {
      const S0 = 100, dt = T.value / NS, m = mu.value, sg = s.value;
      const paths = Z.map(z => { let S = S0; const pts = [[0, S0]]; z.forEach((e, k) => { S *= Math.exp((m - sg * sg / 2) * dt + sg * Math.sqrt(dt) * e); pts.push([(k + 1) * dt, S]); }); return pts; });
      const tt = Array.from({ length: 51 }, (_, k) => k * T.value / 50);
      const band = z => tt.map(t => [t, S0 * Math.exp((m - sg * sg / 2) * t + z * sg * Math.sqrt(t))]);
      const mean = tt.map(t => [t, S0 * Math.exp(m * t)]), med = band(0), lo = band(-1.645), hi = band(1.645);
      const ends = paths.map(p => p[p.length - 1][1]), avg = ends.reduce((a, v) => a + v, 0) / NP, below = ends.filter(v => v < S0).length;
      const yMax = Math.max(hi[hi.length - 1][1] * 1.15, S0 * 1.3);
      draw(f.plot, {
        width: 760, height: 360,
        x: { domain: [0, T.value], label: 'Idő (év)', format: n2 },
        y: { domain: [0, yMax], label: 'Árfolyam', format: n0 },
        legend: [{ label: 'Szimulált pályák', color: 'color-mix(in srgb, var(--series-1) 45%, transparent)' }, { label: 'Várható érték S₀e^(μt)', color: C3 }, { label: 'Medián', color: C2 }, { label: '5–95% sáv', color: MUTED }],
        series: [
          ...paths.map(p => ({ type: 'line', data: p, color: 'color-mix(in srgb, var(--series-1) 35%, transparent)', width: 1, hover: false })),
          { type: 'line', data: lo, color: MUTED, dash: '5 4', width: 1.5, name: '5%-os kvantilis' }, { type: 'line', data: hi, color: MUTED, dash: '5 4', width: 1.5, name: '95%-os kvantilis' },
          { type: 'line', data: med, color: C2, width: 2.5, name: 'Medián' }, { type: 'line', data: mean, color: C3, width: 2.5, name: 'Várható érték' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>t = ${n2(p[0])} év<br>${n2(p[1])}`,
      });
      const ET = S0 * Math.exp(m * T.value), MT = S0 * Math.exp((m - sg * sg / 2) * T.value);
      f.out.innerHTML = `<span>E(S_T) = <b>${n2(ET)}</b></span><span>Medián = <b>${n2(MT)}</b></span><span>40 pálya átlaga: ${n2(avg)}</span><span>${below} pálya végzett 100 alatt</span>`;
      explain(f.calc, null, [
        ['Egy lépés a szimulációban: a loghozam normális eloszlású, várható értéke (μ − σ²/2)Δt, szórása σ√Δt. Z egy standard normális véletlen szám.', String.raw`S_{t+\Delta t} = S_t\,e^{(\mu - \frac12\sigma^2)\Delta t + \sigma\sqrt{\Delta t}\,Z}, \qquad \Delta t = \frac{${F(T.value)}}{100} = ${F(dt, 4)}`],
        ['A lejáratkori ár várható értéke a drifttel nő:', String.raw`E(S_T) = S_0 e^{\mu T} = 100\cdot e^{${F(m)}\cdot ${F(T.value)}} = ${F(ET)}`],
        ['A medián (a „tipikus” pálya) a σ²/2 korrekcióval kisebb ütemben nő. A kettő különbsége annál nagyobb, minél nagyobb a volatilitás.', String.raw`\text{Medián}(S_T) = S_0 e^{(\mu - \frac12\sigma^2)T} = 100\cdot e^{(${F(m)} - ${F(sg * sg / 2, 4)})\cdot ${F(T.value)}} = ${F(MT)}`],
        ['Az 5–95%-os sáv a loghozam ±1,645 szórásnyi kvantiliseiből jön. A sáv szélessége √T-vel nő, ezért kezdetben gyorsan, később lassabban szélesedik.', String.raw`S_0 e^{(\mu - \frac12\sigma^2)T \pm 1{,}645\,\sigma\sqrt{T}} = ${F(lo[lo.length - 1][1])}\ \text{és}\ ${F(hi[hi.length - 1][1])}`],
        [`A 40 szimulált pálya végértékének átlaga ${n2(avg)}. Ez csak becslés: kevés pályánál messze eshet az elméleti ${n2(ET)}-től, mert az átlagot a ritka, nagyon magas pályák húzzák fel.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Lognormális eloszlás ----------
  function vizDist(root) {
    const f = frame(root, 'A lejáratkori ár eloszlása: valódi és kockázatsemleges', 'A kitöltött terület a kockázatsemleges eloszlás K feletti része: ez N(d₂).');
    const S = slider(f.ctr, { label: 'Részvény S', min: 50, max: 150, step: 1, value: 100, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 50, max: 200, step: 1, value: 110, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.7, step: 0.01, value: 0.25, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.1, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const mu = slider(f.ctr, { label: 'Valódi drift μ', min: -0.05, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r (log)', min: 0, max: 0.15, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const sq = s.value * Math.sqrt(T.value);
      const dens = m => x => x <= 0 ? 0 : normPdf((Math.log(x / S.value) - (m - s.value * s.value / 2) * T.value) / sq) / (x * sq);
      const top = S.value * Math.exp(Math.max(mu.value, r.value) * T.value + 2.8 * sq), xs = Array.from({ length: 241 }, (_, k) => 0.5 + k * (top - 0.5) / 240);
      const fQ = dens(r.value), fP = dens(mu.value), Q = xs.map(x => [x, fQ(x)]), P = xs.map(x => [x, fP(x)]);
      const ymax = Math.max(...Q.map(p => p[1]), ...P.map(p => p[1]));
      const d2 = (Math.log(S.value / K.value) + (r.value - s.value * s.value / 2) * T.value) / sq, d1 = d2 + sq;
      const d2P = (Math.log(S.value / K.value) + (mu.value - s.value * s.value / 2) * T.value) / sq;
      const shade = Q.filter(p => p[0] >= K.value); if (K.value < top) shade.unshift([K.value, fQ(K.value)]);
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [0, top], label: 'Lejáratkori ár S_T', format: n0 },
        y: { domain: [0, ymax * 1.12], label: 'Sűrűség', format: v => n3(v) },
        legend: [{ label: 'Kockázatsemleges (drift r)', color: C2 }, { label: 'Valódi (drift μ)', color: C1 }, { label: 'Kötési ár K', color: MUTED }],
        series: [
          { type: 'area', data: shade, color: C2, opacity: 0.28 },
          { type: 'line', data: P, color: C1, width: 2, name: 'Valódi' }, { type: 'line', data: Q, color: C2, width: 2.5, name: 'Kockázatsemleges' },
          { type: 'vline', value: K.value, color: MUTED, dash: '5 4' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S_T = ${n1(p[0])}<br>sűrűség: ${n4(p[1])}`,
      });
      f.out.innerHTML = `<span>N(d₂) = Q(S_T &gt; K) = <b>${p1(normCdf(d2))}</b></span><span>Valódi P(S_T &gt; K) = <b>${p1(normCdf(d2P))}</b></span><span>N(d₁) = ${n4(normCdf(d1))}</span>`;
      explain(f.calc, null, [
        ['A kockázatsemleges világban a drift r. A lehívás feltétele S_T > K, ami a standard normális Z-re átírva Z > −d₂:', String.raw`d_2 = \frac{\ln(S/K) + (r - \frac12\sigma^2)T}{\sigma\sqrt{T}} = \frac{\ln(${F(S.value, 0)}/${F(K.value, 0)}) + (${F(r.value, 3)} - ${F(s.value * s.value / 2, 4)})\cdot ${F(T.value, 1)}}{${F(sq, 4)}} = ${F(d2, 4)}`],
        ['A kitöltött terület, a lehívás kockázatsemleges valószínűsége:', String.raw`Q(S_T > K) = N(d_2) = N(${F(d2, 4)}) = ${F(normCdf(d2), 4)}`],
        ['A valódi valószínűséghez ugyanez a képlet, csak r helyett μ áll benne. Pozitív kockázati prémiumnál (μ > r) a valódi eloszlás jobbra tolódik, és a lehívás valószínűbb.', String.raw`P(S_T > K) = N\Big(\frac{\ln(S/K) + (${F(mu.value)} - ${F(s.value * s.value / 2, 4)})\cdot ${F(T.value, 1)}}{${F(sq, 4)}}\Big) = N(${F(d2P, 4)}) = ${F(normCdf(d2P), 4)}`],
        ['A d₁ ugyanez egy σ√T-vel eltolva. N(d₁) a lehívás valószínűsége egy olyan mérték szerint, amely a magas árú kimeneteknek nagyobb súlyt ad (a részvényben mérve); a callnál ez a delta.', String.raw`d_1 = d_2 + \sigma\sqrt{T} = ${F(d2, 4)} + ${F(sq, 4)} = ${F(d1, 4)}, \qquad N(d_1) = ${F(normCdf(d1), 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Az opció ára S függvényében ----------
  function vizPrice(root) {
    const f = frame(root, 'Call és put ára az árfolyam függvényében', 'Alapbeállítás: deriv2, 2. feladat (S = 5000, K = 5200, σ = 20%, T = 2 év, a kétéves elemi kötvény ára 0,85, vagyis r = −ln 0,85 / 2 = 8,13%).');
    const S = slider(f.ctr, { label: 'Részvény S', min: 2000, max: 9000, step: 50, value: 5000, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 2000, max: 9000, step: 50, value: 5200, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatilitás σ', min: 0.01, max: 0.8, step: 0.01, value: 0.2, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.05, max: 5, step: 0.05, value: 2, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r (log)', min: 0, max: 0.15, step: 0.00001, value: -Math.log(0.85) / 2, format: p2 }, upd);
    function upd() {
      const k = K.value, xs = Array.from({ length: 161 }, (_, i) => k * (0.3 + 1.4 * i / 160));
      const call = xs.map(x => [x, bsm(x, k, r.value, T.value, s.value).c]), put = xs.map(x => [x, bsm(x, k, r.value, T.value, s.value).p]);
      const DK = k * Math.exp(-r.value * T.value);
      const lbC = xs.map(x => [x, Math.max(x - DK, 0)]), lbP = xs.map(x => [x, Math.max(DK - x, 0)]);
      const b = bsm(S.value, k, r.value, T.value, s.value);
      draw(f.plot, {
        width: 760, height: 360,
        x: { domain: [xs[0], xs[xs.length - 1]], label: 'Részvényár S', format: n0 },
        y: { domain: [0, Math.max(xs[xs.length - 1] - DK, DK) * 1.05], label: 'Opció ára', format: n0 },
        legend: [{ label: 'Call (BS)', color: C1 }, { label: 'Put (BS)', color: C2 }, { label: 'Alsó korlát (σ = 0)', color: MUTED }],
        series: [
          { type: 'line', data: lbC, color: MUTED, dash: '5 4', width: 1.5, name: 'Call alsó korlátja' }, { type: 'line', data: lbP, color: MUTED, dash: '2 4', width: 1.5, name: 'Put alsó korlátja' },
          { type: 'line', data: call, color: C1, width: 2.5, name: 'Call' }, { type: 'line', data: put, color: C2, width: 2.5, name: 'Put' },
          { type: 'vline', value: k, color: MUTED, dash: '3 5' },
          { type: 'points', data: [[S.value, b.c]], color: C1, r: 6, name: 'Call most' }, { type: 'points', data: [[S.value, b.p]], color: C2, r: 6, name: 'Put most' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Call: <b>${n2(b.c)}</b></span><span>Put: <b>${n2(b.p)}</b></span><span>d₁ = ${n4(b.d1)}, d₂ = ${n4(b.d2)}</span><span>N(d₁) = ${n4(b.N1)}, N(d₂) = ${n4(b.N2)}</span>`;
      const sq = s.value * Math.sqrt(T.value);
      explain(f.calc, null, [
        ['A kötési ár jelenértéke. Ha a feladat elemi kötvény árát adja, ez egyszerűen K·P(0,T); itt a loghozamból:', String.raw`K e^{-rT} = ${F(k, 0)}\cdot e^{-${F(r.value, 4)}\cdot ${F(T.value)}} = ${F(DK)}`],
        ['A volatilitás a lejáratig: σ√T. Ez a loghozam szórása a teljes futamidőre.', String.raw`\sigma\sqrt{T} = ${F(s.value)}\cdot\sqrt{${F(T.value)}} = ${F(sq, 4)}`],
        ['d₁ kiszámítása. Kényelmes alak: ln(S / (K·e^(−rT))) már tartalmazza az rT tagot.', String.raw`d_1 = \frac{\ln(S/Ke^{-rT}) + \frac12\sigma^2T}{\sigma\sqrt{T}} = \frac{\ln(${F(S.value, 0)}/${F(DK)}) + ${F(sq * sq / 2, 4)}}{${F(sq, 4)}} = \frac{${F(Math.log(S.value / DK), 4)} + ${F(sq * sq / 2, 4)}}{${F(sq, 4)}} = ${F(b.d1, 4)}`],
        ['d₂ egyszerűen σ√T-vel kisebb:', String.raw`d_2 = d_1 - \sigma\sqrt{T} = ${F(b.d1, 4)} - ${F(sq, 4)} = ${F(b.d2, 4)}`],
        ['A standard normális eloszlásfüggvény értékei (táblázatból vagy Excelben NORM.S.ELOSZL):', String.raw`N(d_1) = ${F(b.N1, 4)}, \qquad N(d_2) = ${F(b.N2, 4)}`],
        ['A call ára: a részvényrész mínusz a hitelrész.', String.raw`c = ${F(S.value, 0)}\cdot ${F(b.N1, 4)} - ${F(DK)}\cdot ${F(b.N2, 4)} = ${F(S.value * b.N1)} - ${F(DK * b.N2)} = ${F(b.c)}`],
        ['A put ára N(−x) = 1 − N(x) felhasználásával:', String.raw`p = ${F(DK)}\cdot ${F(1 - b.N2, 4)} - ${F(S.value, 0)}\cdot ${F(1 - b.N1, 4)} = ${F(b.p)}`],
        ['Ellenőrzés put–call paritással: a két oldalnak egyeznie kell.', String.raw`c - p = ${F(b.c - b.p)}, \qquad S - Ke^{-rT} = ${F(S.value - DK)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Implikált volatilitás ----------
  function vizIV(root) {
    const f = frame(root, 'Implikált volatilitás felezéssel', 'Alapbeállítás: deriv2, 6. feladat (S = 500, K = 505, T = 2, effektív hozam 7%, vagyis r = ln 1,07 = 6,77%, a call piaci ára 60).');
    const c = slider(f.ctr, { label: 'Call piaci ára', min: 1, max: 250, step: 0.5, value: 60, format: n1 }, upd);
    const S = slider(f.ctr, { label: 'Részvény S', min: 300, max: 700, step: 5, value: 500, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 300, max: 700, step: 5, value: 505, format: n0 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.1, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r (log)', min: 0, max: 0.15, step: 0.00001, value: Math.log(1.07), format: p2 }, upd);
    function upd() {
      const price = sg => bsm(S.value, K.value, r.value, T.value, sg).c;
      const DK = K.value * Math.exp(-r.value * T.value), lb = Math.max(S.value - DK, 0), ub = S.value;
      const sig = Array.from({ length: 151 }, (_, i) => 0.005 + i * 1.195 / 150), curve = sig.map(x => [x, price(x)]);
      const ok = c.value > lb + 1e-6 && c.value < ub;
      let iv = null; const it = [];
      if (ok) {
        let lo = 0.0001, hi = 3;
        for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, pm = price(m); if (i < 6) it.push([lo, hi, m, pm]); if (pm > c.value) hi = m; else lo = m; }
        iv = (lo + hi) / 2;
      }
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [0, 1.2], label: 'Volatilitás σ', format: p0 },
        y: { domain: [0, Math.max(curve[curve.length - 1][1], c.value) * 1.08], label: 'Call BS-ára', format: n0 },
        legend: [{ label: 'BS-ár σ függvényében', color: C1 }, { label: 'Piaci ár', color: C2 }, { label: 'Alsó korlát', color: MUTED }],
        series: [
          { type: 'hline', value: lb, color: MUTED, dash: '3 5' }, { type: 'line', data: curve, color: C1, width: 2.5, name: 'BS-ár' },
          { type: 'hline', value: c.value, color: C2, dash: '6 4', width: 2 },
          ...(ok && iv <= 1.2 ? [{ type: 'points', data: [[iv, c.value]], color: C2, r: 7, name: 'Implikált volatilitás' }] : []),
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>σ = ${p1(p[0])}<br>ár: ${n2(p[1])}`,
      });
      if (!ok) {
        f.out.innerHTML = `<span><b>Nincs megoldás:</b> a call ára csak ${n2(lb)} (alsó korlát) és ${n0(ub)} (részvényár) közé eshet, különben arbitrázs van.</span>`;
        explain(f.calc, null, [['A BS-ár σ = 0-nál az alsó korlát, σ → ∞ esetén a részvényár. Ezeken kívül eső piaci árhoz egyetlen σ sem tartozik.', String.raw`\max(S - Ke^{-rT}, 0) = ${F(lb)} < c < S = ${F(ub, 0)}`]]);
        return;
      }
      const b = bsm(S.value, K.value, r.value, T.value, iv), vega = S.value * normPdf(b.d1) * Math.sqrt(T.value);
      f.out.innerHTML = `<span>Implikált volatilitás: <b>${p2(iv)}</b></span><span>Alsó korlát: ${n2(lb)}</span><span>Görbületi érték: ${n2(c.value - lb)}</span><span>Vega: ${n2(vega)} (1 egység σ-ra)</span>`;
      explain(f.calc, null, [
        ['Előbb ellenőrizzük, hogy a piaci ár a korlátok közé esik-e. Ha igen, pontosan egy σ létezik, mert az ár σ-ban szigorúan nő.', String.raw`${F(lb)} = S - Ke^{-rT} < c = ${F(c.value, 1)} < S = ${F(ub, 0)}`],
        ['Felezés: egy alsó és egy felső σ-ból indulunk, kiszámoljuk a BS-árat a felezőpontban. Ha az túl magas, a felső határt húzzuk le, ha túl alacsony, az alsót fel. Az első lépések:', String.raw`\begin{array}{r|r|r|r} \sigma_{\text{alsó}} & \sigma_{\text{felső}} & \sigma_{\text{közép}} & c_{BS}(\sigma_{\text{közép}}) \\ \hline ${it.map(([a, h, m, pm]) => `${Pc(a)} & ${Pc(h)} & ${Pc(m)} & ${F(pm)}`).join(' \\\\ ')} \end{array}`],
        ['Minden lépés felezi a bizonytalanságot, így 40 lépés után a pontosság jóval egy bázispont alatti:', String.raw`\sigma_{\text{impl}} = ${Pc(iv, 3)}, \qquad c_{BS}(\sigma_{\text{impl}}) = ${F(b.c, 3)}`],
        ['Gyorsabb a Newton-módszer, amely a vega (az ár σ szerinti deriváltja) segítségével lép. Néhány lépésben konvergál, de rossz kezdőpontból kiugorhat, ezért a felezés a biztosabb.', String.raw`\sigma_{k+1} = \sigma_k - \frac{c_{BS}(\sigma_k) - c_{\text{piac}}}{\text{vega}(\sigma_k)}, \qquad \text{vega} = S\sqrt{T}\,\varphi(d_1) = ${F(vega)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Devizaopció / osztalékhozam ----------
  function vizFX(root) {
    const f = frame(root, 'Devizaopció (Garman–Kohlhagen)', 'Alapbeállítás: deriv2, 13. feladat (S = 190 Ft/$, K = 220, T = 1,5 év, σ = 15%, forint loghozam 7%, dollár loghozam 2%).');
    const S = slider(f.ctr, { label: 'Azonnali árfolyam S', min: 120, max: 300, step: 1, value: 190, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 120, max: 300, step: 1, value: 220, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatilitás σ', min: 0.02, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.1, max: 5, step: 0.1, value: 1.5, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Hazai kamat r', min: 0, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const rf = slider(f.ctr, { label: 'Külföldi kamat r_f', min: 0, max: 0.15, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const grid = Array.from({ length: 61 }, (_, i) => i * 0.15 / 60);
      const cc = grid.map(x => [x, bsm(S.value, K.value, r.value, T.value, s.value, x).c]), pp = grid.map(x => [x, bsm(S.value, K.value, r.value, T.value, s.value, x).p]);
      const b = bsm(S.value, K.value, r.value, T.value, s.value, rf.value), Fw = S.value * Math.exp((r.value - rf.value) * T.value), sq = s.value * Math.sqrt(T.value);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, 0.15], label: 'Külföldi kamat (vagy osztalékhozam) r_f', format: p0 },
        y: { domain: [0, Math.max(...cc.map(p => p[1]), ...pp.map(p => p[1])) * 1.08], label: 'Opció ára (Ft)', format: n0 },
        legend: [{ label: 'Call', color: C1 }, { label: 'Put', color: C2 }],
        series: [
          { type: 'line', data: cc, color: C1, width: 2.5, name: 'Call' }, { type: 'line', data: pp, color: C2, width: 2.5, name: 'Put' },
          { type: 'vline', value: rf.value, color: MUTED, dash: '4 4' },
          { type: 'points', data: [[rf.value, b.c]], color: C1, r: 6, name: 'Call most' }, { type: 'points', data: [[rf.value, b.p]], color: C2, r: 6, name: 'Put most' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>r_f = ${p1(p[0])}<br>${n2(p[1])} Ft`,
      });
      f.out.innerHTML = `<span>Call: <b>${n2(b.c)}</b> Ft</span><span>Put: <b>${n2(b.p)}</b> Ft</span><span>Határidős árfolyam F = ${n2(Fw)}</span>`;
      explain(f.calc, null, [
        ['A dollár tartója a dollárkamatot kapja, az opció tulajdonosa nem. Ezért az azonnali árfolyamot a külföldi kamattal diszkontáljuk, a kötési árat a hazaival:', String.raw`S e^{-r_f T} = ${F(S.value, 0)}\cdot e^{-${F(rf.value, 3)}\cdot ${F(T.value, 1)}} = ${F(b.DS)}, \qquad K e^{-rT} = ${F(K.value, 0)}\cdot e^{-${F(r.value, 3)}\cdot ${F(T.value, 1)}} = ${F(b.DK)}`],
        ['A határidős árfolyam (fedezett kamatparitás, loghozamokkal):', String.raw`F = S e^{(r - r_f)T} = ${F(S.value, 0)}\cdot e^{(${F(r.value, 3)} - ${F(rf.value, 3)})\cdot ${F(T.value, 1)}} = ${F(Fw)}`],
        ['d₁ és d₂ a határidős árfolyammal:', String.raw`d_1 = \frac{\ln(F/K) + \frac12\sigma^2T}{\sigma\sqrt{T}} = \frac{\ln(${F(Fw)}/${F(K.value, 0)}) + ${F(sq * sq / 2, 4)}}{${F(sq, 4)}} = ${F(b.d1, 4)}, \qquad d_2 = ${F(b.d2, 4)}`],
        ['A normális eloszlásfüggvény értékei:', String.raw`N(d_1) = ${F(b.N1, 4)}, \qquad N(d_2) = ${F(b.N2, 4)}`],
        ['A call ára:', String.raw`c = ${F(b.DS)}\cdot ${F(b.N1, 4)} - ${F(b.DK)}\cdot ${F(b.N2, 4)} = ${F(b.DS * b.N1)} - ${F(b.DK * b.N2)} = ${F(b.c)}`],
        ['A put ára és a paritás ellenőrzése (devizánál c − p = S·e^(−r_f·T) − K·e^(−r·T)):', String.raw`p = ${F(b.p)}, \qquad c - p = ${F(b.c - b.p)} = ${F(b.DS)} - ${F(b.DK)}`],
        ['Az ábrán látszik: minél nagyobb a külföldi kamat (vagy az osztalékhozam), annál olcsóbb a call és drágább a put, mert a határidős árfolyam annál alacsonyabb.', null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/bsm'] = {
    glossary: {
      defs: {
        S: ['Alaptermék ára (S)', 'A részvény vagy deviza mai (azonnali) árfolyama.'], ST: ['Lejáratkori ár (S_T)', 'Az alaptermék árfolyama a lejáratkor; a GBM szerint lognormális.'],
        K: ['Kötési ár (K)', 'Az opcióban rögzített vételi vagy eladási ár.'],
        sigma: ['Volatilitás (σ)', 'A loghozam éves szórása. A BS-képlet egyetlen nem megfigyelhető bemenete.'],
        mu: ['Drift (μ)', 'A részvény várható (folytonos) hozama a valódi világban. A BS-árban nem szerepel.'],
        W: ['Brown-mozgás (W)', 'Wiener-folyamat: független, N(0, Δt) eloszlású növekmények.'],
        N: ['N(·)', 'A standard normális eloszlásfüggvény: N(x) = P(Z < x).'],
        d1: ['d₁', '[ln(S/K) + (r + σ²/2)T] / (σ√T). N(d₁) a call deltája.'],
        d2: ['d₂', 'd₁ − σ√T. N(d₂) a lehívás kockázatsemleges valószínűsége.'],
        c: ['Call ára (c)', 'Európai vételi opció ára.'], p: ['Put ára (p)', 'Európai eladási opció ára.'],
        rf: ['Külföldi kamat (r_f)', 'A külföldi deviza kockázatmentes loghozama (devizaopciónál).'],
        dv: ['Osztalékhozam (δ)', 'Folytonos osztalékhozam; Hull könyvében q.'],
        Fw: ['Határidős árfolyam (F)', 'F = S·e^{(r − r_f)T}.'],
        Gamma: ['Gamma (Γ)', 'A delta árfolyam szerinti változása, ∂²V/∂S².'], Theta: ['Theta (Θ)', 'Az opció értékének időbeli változása, ∂V/∂t.'],
        Delta: ['Delta (Δ)', 'Az opció árának érzékenysége az alaptermék árára, ∂V/∂S. Callnál N(d₁).'],
        Z: ['Z', 'Standard normális véletlen változó.'],
        V: ['V', 'A derivatíva (opció) értéke.'],
      },
      symbols: [
        [String.raw`d_\{?1\}?`, 'd1'], [String.raw`d_\{?2\}?`, 'd2'], [String.raw`(?<![A-Za-z\\{])N(?=\()`, 'N'], [String.raw`S_T`, 'ST'],
        [String.raw`\\sigma`, 'sigma'], [String.raw`\\mu`, 'mu'], [String.raw`(?<![A-Za-z\\{])W(_[tT])?`, 'W'], [String.raw`r_f`, 'rf'], [String.raw`\\delta`, 'dv'],
        [String.raw`\\Gamma`, 'Gamma'], [String.raw`\\Theta`, 'Theta'], [String.raw`\\Delta(?! ?t)`, 'Delta'],
        [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_^])(_[0t])?`, 'S'],
        [String.raw`(?<![A-Za-z\\{])c(?![A-Za-z_])`, 'c'], [String.raw`(?<![A-Za-z\\{])p(?![A-Za-z_])`, 'p'], [String.raw`(?<![A-Za-z\\{])F(?![A-Za-z_])`, 'Fw'],
        [String.raw`(?<![A-Za-z\\{])Z(?![A-Za-z_])`, 'Z'], [String.raw`(?<![A-Za-z\\{])V(?![A-Za-z_])`, 'V'],
      ],
      terms: [
        ['geometriai Brown-mozgás', 'Geometriai Brown-mozgás', 'Árfolyammodell: a loghozam Brown-mozgás drifttel; az ár lognormális és sosem negatív.'],
        ['Brown-mozgás', 'Brown-mozgás', 'Folytonos véletlen folyamat független, normális eloszlású növekményekkel.'],
        ['Wiener-folyamat', 'Wiener-folyamat', 'A Brown-mozgás matematikai neve.'],
        ['lognormális', 'Lognormális eloszlás', 'A változó logaritmusa normális eloszlású; csak pozitív, jobbra elnyúló.'],
        ['implikált volatilitás', 'Implikált volatilitás', 'Az a σ, amellyel a BS-képlet a piaci árat adja.'],
        ['volatilitásmosoly', 'Volatilitásmosoly', 'Az implikált volatilitás függése a kötési ártól; a BS-modell szerint vízszintes volna.'],
        ['kockázatsemleges', 'Kockázatsemleges árazás', 'A drift helyére r-et írunk, a várható kifizetést r-rel diszkontáljuk.'],
        ['delta-fedez', 'Delta-fedezés', 'Az opció mellé −Δ részvény, így kis árváltozásra a pozíció értéke nem változik.'],
        ['Itô-lemma', 'Itô-lemma', 'A láncszabály sztochasztikus változata: a második deriváltas tag is megmarad, mert (dW)² = dt.'],
        ['Garman–Kohlhagen', 'Garman–Kohlhagen-képlet', 'A BS-képlet devizaopciókra: S-t a külföldi kamattal diszkontáljuk.'],
        ['vega', 'Vega', 'Az opció árának érzékenysége a volatilitásra, ∂V/∂σ.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizGBM(c.querySelector('#viz-gbm')); vizDist(c.querySelector('#viz-dist')); vizPrice(c.querySelector('#viz-price'));
      vizIV(c.querySelector('#viz-iv')); vizFX(c.querySelector('#viz-fx'));
      wireJumps(c);
    },
  };
})();
