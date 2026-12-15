/* BNP · Görögök, delta- és gamma-semlegesítés, Monte Carlo árazás, a BS-egyenlet numerikus megoldása
   Források: BNP tárgykiírás (görögök, MC, numerikus BS), gyakorló feladatsor „deriv2” (4., 5., 8., 12. feladat). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);

  // Black–Scholes ár és görögök (r loghozam, T év); a theta évre vetítve
  function greeks(S, K, r, T, s) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r + s * s / 2) * T) / sq, d2 = d1 - sq, ph = normPdf(d1), DK = K * Math.exp(-r * T);
    return {
      d1, d2, ph, DK,
      c: S * normCdf(d1) - DK * normCdf(d2), p: DK * normCdf(-d2) - S * normCdf(-d1),
      dC: normCdf(d1), dP: normCdf(d1) - 1, g: ph / (S * sq), v: S * Math.sqrt(T) * ph,
      tC: -S * ph * s / (2 * Math.sqrt(T)) - r * DK * normCdf(d2), tP: -S * ph * s / (2 * Math.sqrt(T)) + r * DK * normCdf(-d2),
      rC: K * T * Math.exp(-r * T) * normCdf(d2), rP: -K * T * Math.exp(-r * T) * normCdf(-d2),
    };
  }
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / mx * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    dg: { w: 880, h: 200, aria: 'Delta–gamma-semleges portfólió',
      nodes: { O: party(100, 85, 'Opciós piac', 'c₁₅₀ opciók', 'mkt', 150), Y: party(440, 85, 'Te', '250 long c₁₁₀', 'me', 150), M: party(780, 85, 'Részvénypiac', '', 'mkt', 150) },
      edges: [{ from: 'Y', to: 'O', label: '1. kiír 107,1 db c₁₅₀-et', color: 'c2', lane: 1 }, { from: 'O', to: 'Y', label: '+68,5 Ft díj', color: 'c3', lane: 1 },
        { from: 'Y', to: 'M', label: '2. shortol 225,5 részvényt', color: 'c2', lane: 1 }, { from: 'M', to: 'Y', label: '+33 827 Ft', color: 'c3', lane: 1 }],
      notes: [{ x: 440, y: 188, text: 'eredmény: Δ = 0 és Γ = 0' }],
      caption: 'Előbb az opcióval nullázzuk a gammát (a részvény gammája 0, ezért ezt nem tudja), utána a részvénnyel a maradék deltát. A sorrend fontos: az opció a deltát is megváltoztatja, a részvény a gammát nem.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Opcióárazás</p>
  <h1>Görögök, fedezés és numerikus árazás</h1>
  <p class="hero-lead">Egy opciós pozíció értéke egyszerre több dologtól függ: az árfolyamtól, az időtől, a volatilitástól és a kamattól. A görög betűkkel jelölt érzékenységek megmondják, melyik kockázatból mennyi van, és mennyi részvénnyel vagy opcióval lehet kiszűrni. Ahol nincs zárt képlet, ott véletlen szimulációval vagy rácson számolunk.</p>
  <div class="hero-formula">$$dV \approx \htmlClass{c-beta}{\Delta}\,dS + \tfrac{1}{2}\htmlClass{c-beta}{\Gamma}\,(dS)^2 + \htmlClass{c-prem}{\Theta}\,dt + \htmlClass{c-prem}{\mathcal{V}}\,d\sigma + \htmlClass{c-prem}{\rho}\,dr$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>árfolyam-érzékenységek</span><span><i class="c-prem-bg"></i>idő, volatilitás, kamat</span></div>
  </div>
  <ol class="story">
    <li><a href="#gr-gorogok"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C40 56 60 30 112 8" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M60 8 L60 58" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="4 4"/></svg><b>1. A görögök</b><span>Δ, Γ, Θ, vega, ρ</span></a></li>
    <li><a href="#gr-semleges"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="24" height="40" rx="3" fill="currentColor"/><rect x="48" y="30" width="24" height="24" rx="3" fill="var(--hero-accent)"/><path d="M80 34 H112" stroke="currentColor" stroke-width="3"/></svg><b>2. Semlegesítés</b><span>Delta és gamma</span></a></li>
    <li><a href="#gr-mc"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 20 L20 44 L30 26 L40 38 L50 30 L60 35 L70 32 L80 34 L90 33 L112 33" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 33 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/></svg><b>3. Monte Carlo</b><span>Ár szimulációval</span></a></li>
    <li><a href="#gr-fd"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" opacity=".6"><path d="M10 10 H110 M10 26 H110 M10 42 H110 M10 58 H110 M10 10 V58 M35 10 V58 M60 10 V58 M85 10 V58 M110 10 V58"/></g><circle cx="60" cy="26" r="5" fill="var(--hero-accent)"/></svg><b>4. Véges differencia</b><span>A BS-egyenlet rácson</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#gr-hatter">Elmélet</a><a href="#gr-gorogok">Görögök</a><a href="#gr-taylor">Közelítés</a><a href="#gr-fedezes">Dinamikus fedezés</a><a href="#gr-semleges">Semlegesítés</a>
  <a href="#gr-mc">Monte Carlo</a><a href="#gr-fd">Véges differencia</a><a href="#gr-hibak">Hibák</a><a href="#gr-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="gr-hatter">
<h2><span class="num">0</span>Elméleti háttér: érzékenységek és numerikus módszerek</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Érzékenység (parciális derivált)</b><i>sensitivity</i><p>Megmutatja, mennyivel változik az opció értéke, ha egyetlen bemenet kicsit változik, és minden más változatlan. A „görögök” ezeknek a deriváltaknak a nevei, többségük görög betűvel jelölve.</p></div>
  <div><b>Delta (Δ)</b><i>delta</i><p>Az ár szerinti első derivált: ha a részvény 1 forinttal drágul, az opció körülbelül Δ forinttal. Egyben a fedező részvényszám is. Call esetén 0 és 1 között, put esetén −1 és 0 között van.</p></div>
  <div><b>Gamma (Γ)</b><i>gamma</i><p>A delta változása az árral, vagyis a második derivált: az árgörbe görbülete. Nagy gammánál a delta gyorsan változik, ezért a fedezést gyakran kell igazítani. A long opció gammája pozitív.</p></div>
  <div><b>Theta (Θ)</b><i>theta</i><p>Az idő múlásának hatása: mennyit veszít (általában) az opció értéke egy év alatt, ha semmi más nem változik. Gyakran napi értékre osztják (365-tel vagy 252-vel). A long opció thetája általában negatív: az idő múlása „elviszi” az időértéket.</p></div>
  <div><b>Vega</b><i>vega, jele gyakran 𝒱</i><p>A volatilitás szerinti derivált: ha a volatilitás 1 százalékponttal nő, az opció értéke kb. vega/100-zal. Nem görög betű, de a „görögök” közé soroljuk. Call és put vegája azonos és pozitív.</p></div>
  <div><b>Rho (ρ)</b><i>rho</i><p>A kamatláb szerinti derivált. A call rhója pozitív (magasabb kamatnál a kötési ár jelenértéke kisebb), a puté negatív.</p></div>
  <div><b>Delta-semleges portfólió</b><i>delta-neutral</i><p>Olyan portfólió, amelynek a deltája nulla: kis árfolyamváltozásra az értéke nem változik. Részvény vagy másik opció hozzáadásával érjük el.</p></div>
  <div><b>Gamma-semleges portfólió</b><i>gamma-neutral</i><p>A gamma is nulla, így nagyobb árfolyamváltozásra is stabil, és a delta-fedezést ritkábban kell igazítani. A részvény gammája nulla, ezért ehhez <em>opció</em> kell.</p></div>
  <div><b>Taylor-közelítés</b><i>Taylor expansion</i><p>Egy függvény változásának közelítése a deriváltjaival: első rendben a meredekséggel, második rendben a görbülettel is. A görögökből így becsülhető egy pozíció értékváltozása, árazás nélkül.</p></div>
  <div><b>Monte Carlo módszer</b><i>Monte Carlo simulation</i><p>Sok véletlen árfolyampálya szimulálása a kockázatsemleges világban, és a kifizetések átlagának diszkontálása. A nagy számok törvénye miatt az átlag a valódi várható értékhez tart, a hiba $1/\sqrt{n}$ ütemben csökken.</p></div>
  <div><b>Véges differencia módszer</b><i>finite differences</i><p>A BS parciális differenciálegyenletben a deriváltakat rácspontok közötti különbségekkel közelítjük, és a lejárattól visszafelé lépésenként megoldjuk. Lényegében egy sűrű, szabályos fa.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A „görögök” elnevezés a kereskedőpultokról jön: a Black–Scholes-képlet (1973) deriváltjait a hetvenes–nyolcvanas években kezdték rutinszerűen használni a pozíciók kockázatának mérésére. A képlet már magában hordozta a deltát, hiszen a levezetés éppen a delta-fedezésre épül. Hayne Leland 1985-ben megmutatta, hogy tranzakciós költségek mellett a sűrű újrafedezés drága, és ezt a volatilitás módosításával lehet beárazni.</p>
<p>A numerikus módszerek ugyanebben az időben jelentek meg. <b>Phelim Boyle</b> 1977-ben javasolta a Monte Carlo szimulációt opciók árazására; ma ez az általános eszköz bonyolult, útfüggő termékekre (ázsiai, korlátos opciók) és sok kockázati tényezőre. <b>Michael Brennan és Eduardo Schwartz</b> 1977–78-ban a véges differencia módszert alkalmazták amerikai opciókra. A módszer a fizikából érkezett: a BS-egyenlet változócserével a hővezetési egyenletbe alakítható, amelyre <b>John Crank és Phyllis Nicolson</b> 1947-ben dolgozta ki máig használt sémáját.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A görögök egy Taylor-sor tagjai</strong><p>Az opció értékének változását a bemenetek kis változásaira bontjuk. A delta a lineáris, a gamma a négyzetes tag. Kis mozgásra a delta elég, nagyra a gamma is kell.</p></div>
  <div class="tile t2"><strong>Gamma és theta ellentétesek</strong><p>A BS-egyenlet szerint egy delta-fedezett pozíciónál $\Theta + \tfrac12\sigma^2S^2\Gamma = r(V - \Delta S)$. Aki gammát vesz (opciót), thetával fizet érte, és fordítva.</p></div>
  <div class="tile t3"><strong>Ahol nincs képlet, számolunk</strong><p>Az ár a kockázatsemleges várható érték (ezt Monte Carlo becsüli), illetve a BS-egyenlet megoldása (ezt a véges differencia közelíti). Mindkettő a pontos képlethez konvergál, ahol van ilyen.</p></div>
</div>

<details class="derive"><summary>Levezetés: a görögök képletei a BS-modellben</summary>
<p>A kulcs egy kis azonosság: a normális sűrűségfüggvénnyel ($\varphi$) $S\,\varphi(d_1) = Ke^{-rT}\varphi(d_2)$. Ez abból jön, hogy $d_1^2 - d_2^2 = (d_1 - d_2)(d_1 + d_2) = 2\ln(S/K) + 2rT$. Ezért amikor a call képletét deriváljuk, a $d_1$ és $d_2$ deriváltjait tartalmazó tagok kiesnek:</p>
$$\Delta_c = \frac{\partial c}{\partial S} = N(d_1) + \underbrace{S\varphi(d_1)\frac{\partial d_1}{\partial S} - Ke^{-rT}\varphi(d_2)\frac{\partial d_2}{\partial S}}_{=0,\ \text{mert}\ \partial d_1/\partial S = \partial d_2/\partial S} = N(d_1)$$
<p>Még egyszer deriválva ($\partial d_1/\partial S = 1/(S\sigma\sqrt{T})$):</p>
$$\Gamma = \frac{\varphi(d_1)}{S\sigma\sqrt{T}}, \qquad \mathcal{V} = S\sqrt{T}\,\varphi(d_1), \qquad \Theta_c = -\frac{S\varphi(d_1)\sigma}{2\sqrt{T}} - rKe^{-rT}N(d_2), \qquad \rho_c = KTe^{-rT}N(d_2)$$
<p>A put görögjei a put–call paritásból ($p = c - S + Ke^{-rT}$) jönnek: $\Delta_p = N(d_1) - 1$, a gamma és a vega ugyanaz, $\Theta_p = \Theta_c + rKe^{-rT}$, $\rho_p = \rho_c - KTe^{-rT}$.</p>
</details>

<h3>A fejezet feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A Black–Scholes-modell feltevései érvényesek.</b> A görögök képletei a BS-árból deriváltak, ezért ugyanazokra a feltevésekre épülnek: geometriai Brown-mozgás állandó volatilitással, állandó kamat, súrlódásmentes piac. Ha a volatilitás a kötési árral változik (mosoly), a modellbeli delta nem pontosan a legjobb fedező arány.</p>
<p><b>2. A görögök „egyszerre csak egy dolgot változtatnak”.</b> Minden görög egy parciális derivált: a többi bemenet rögzített. A valóságban az árfolyam és a volatilitás gyakran együtt mozog (eséskor nő a volatilitás), ezért a hatások nem mindig adódnak össze tisztán.</p>
<p><b>3. A Taylor-közelítés csak kis változásokra pontos.</b> A delta–gamma közelítés harmadrendű tagokat elhanyagol. Nagy árfolyamugrásnál vagy lejárat közelében, ahol a gamma hirtelen változik, a hiba számottevő lehet; ilyenkor újra kell árazni.</p>
<p><b>4. A fedezés folytonos és költségmentes.</b> A delta-semleges portfólió csak egy pillanatig semleges. Ha ritkán igazítjuk, fedezési hiba keletkezik, ha gyakran, a tranzakciós költség nő. A gamma-semlegesítés ezt a feszültséget enyhíti.</p>
<p><b>5. A numerikus módszereknél a véletlen számok függetlenek, a rács elég sűrű és stabil.</b> A Monte Carlo becslés hibája csak akkor csökken $1/\sqrt{n}$ ütemben, ha a szimulált pályák függetlenek. Az explicit véges differencia csak akkor stabil, ha az időlépés elég kicsi a térlépéshez képest; különben a hibák felnagyítódnak, és az eredmény értelmetlen.</p>
</div>
</section>

<section class="sec" id="gr-gorogok">
<h2><span class="num">1</span>A görögök az árfolyam függvényében</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Delta</span>$$\Delta_c = N(d_1), \qquad \Delta_p = N(d_1) - 1$$</div>
  <div class="fcard"><span class="flabel">Gamma (call = put)</span>$$\Gamma = \frac{\varphi(d_1)}{S\sigma\sqrt{T}}$$</div>
  <div class="fcard"><span class="flabel">Vega (call = put)</span>$$\mathcal{V} = S\sqrt{T}\,\varphi(d_1)$$</div>
  <div class="fcard"><span class="flabel">Theta (call)</span>$$\Theta_c = -\frac{S\varphi(d_1)\sigma}{2\sqrt{T}} - rKe^{-rT}N(d_2)$$</div>
</div>
<p>Válaszd ki a görögöt, és figyeld meg, hol nagy: a gamma, a vega és a theta (abszolút értékben) a kötési ár környékén, „pénzen” a legnagyobb, mert ott a legbizonytalanabb, hogy lehívják-e az opciót. Lejárathoz közeledve (csökkentsd T-t) a gamma a kötési árnál egyre hegyesebb lesz, a delta pedig egy lépcsőfüggvényhez tart.</p>
<div class="viz" id="viz-greeks"></div>
<div class="tiles">
  <div class="tile t1"><strong>Delta mint valószínűség?</strong><p>A call deltája $N(d_1)$, ami hasonlít a lehívás valószínűségére ($N(d_2)$), de nem ugyanaz. Mélyen pénzben 1, mélyen pénzen kívül 0, pénzen kb. 0,5–0,6.</p></div>
  <div class="tile t2"><strong>Theta és gamma tükörképek</strong><p>Pénzen a gamma maximális, a theta minimális (legnegatívabb). Ez a BS-egyenlet következménye: a két hatás nagyjából kiegyenlíti egymást.</p></div>
  <div class="tile t3"><strong>Vega és lejárat</strong><p>Hosszabb lejáratnál a vega nagyobb: a volatilitás több időn át hat. Ezért a hosszú lejáratú opciók elsősorban volatilitási termékek.</p></div>
</div>
</section>

<section class="sec" id="gr-taylor">
<h2><span class="num">2</span>Értékváltozás becslése görögökkel</h2>
<p>Ha ismerjük a deltát és a gammát, újraárazás nélkül megbecsülhetjük, mennyit változik az opció értéke egy árfolyamváltozásra. Az ábrán a görbe a pontos BS-ár, az egyenes a csak deltás, a parabola a delta–gamma közelítés. Kis mozgásnál mindhárom együtt fut, nagynál a delta-közelítés elválik.</p>
<div class="fcard wide"><span class="flabel">Delta–gamma(–theta) közelítés</span>$$\Delta V \approx \Delta\cdot\Delta S + \tfrac{1}{2}\,\Gamma\,(\Delta S)^2 + \Theta\,\Delta t$$</div>
<div class="viz" id="viz-taylor"></div>
</section>

<section class="sec" id="gr-fedezes">
<h2><span class="num">3</span>Dinamikus delta-fedezés szimulációval</h2>
<p>Egy bank kiír (elad) egy callt, és a díjból delta darab részvényt vesz, a többit hitelből. Ezután meghatározott időközönként igazítja a darabszámot az aktuális deltához. Ha a fedezés tökéletes volna, lejáratkor a portfólió értéke pontosan a call kifizetése lenne. Ritka igazításnál fedezési hiba marad, és ha a valódi volatilitás eltér attól, amivel az opciót árazták, a hiba átlaga sem nulla.</p>
<div class="viz" id="viz-hedge"></div>
<div class="tiles">
  <div class="tile t1"><strong>Gyakoriság</strong><p>A fedezési hiba szórása nagyjából a fedezések számának gyökével fordítottan arányos: négyszer annyi igazítás feleakkora hibát ad.</p></div>
  <div class="tile t2"><strong>Valódi vs. implikált volatilitás</strong><p>Ha a valódi volatilitás nagyobb annál, amellyel eladták az opciót, a kiíró átlagosan veszít: a gamma miatt többször kell drágán venni és olcsón eladni. Az opciót vevő fél ezzel szemben nyer.</p></div>
</div>
</section>

<section class="sec" id="gr-semleges">
<h2><span class="num">4</span>Delta- és gamma-semlegesítés</h2>
<p>Egy portfólió deltája és gammája a benne lévő tételek darabszámmal súlyozott összege. Delta-semlegesítéshez annyi részvényt vagy opciót adunk hozzá, hogy az összeg nulla legyen. Gamma-semlegesítéshez opció kell, mert a részvény gammája nulla. Mindkettőhöz két termék kell: előbb az opcióval a gammát nullázzuk, majd a részvénnyel a megmaradt deltát.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Delta-semlegesítés h darab fedezővel</span>$$n\,\Delta_{\text{poz}} + h\,\Delta_{\text{fed}} = 0 \ \Rightarrow\ h = -\frac{n\,\Delta_{\text{poz}}}{\Delta_{\text{fed}}}$$</div>
  <div class="fcard"><span class="flabel">Delta–gamma: előbb opcióval (w), aztán részvénnyel (h)</span>$$w = -\frac{\Gamma_{\text{poz}}}{\Gamma_{\text{opció}}}, \qquad h = -(\Delta_{\text{poz}} + w\,\Delta_{\text{opció}})$$</div>
</div>
<div class="viz" id="viz-neutral"></div>
<p>A delta–gamma-semlegesítés lépései a gyakorló feladat számaival, ki kinek mit ad el:</p>
<div class="deal" data-deal="dg"></div>
</section>

<section class="sec" id="gr-mc">
<h2><span class="num">5</span>Monte Carlo árazás</h2>
<p>Az opció ára a kifizetés kockázatsemleges várható értéke, diszkontálva. Ha ezt nem tudjuk zárt képlettel kiszámolni, megbecsülhetjük: szimulálunk sok lejáratkori árat a kockázatsemleges eloszlásból, kiszámoljuk mindegyikre a kifizetést, átlagolunk és diszkontálunk. Itt egy európai callon próbáljuk ki, hogy a becslést a pontos BS-árral össze lehessen vetni.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A szimulált lejáratkori ár</span>$$S_T^{(i)} = S\,e^{(r - \frac12\sigma^2)T + \sigma\sqrt{T}\,Z_i}, \qquad Z_i \sim N(0,1)$$</div>
  <div class="fcard"><span class="flabel">Becslés és 95%-os konfidenciaintervallum</span>$$\hat c = e^{-rT}\frac{1}{n}\sum_{i=1}^n \max(S_T^{(i)} - K, 0), \qquad \hat c \pm 1{,}96\,\frac{s}{\sqrt{n}}$$</div>
</div>
<div class="viz" id="viz-mc"></div>
<div class="tiles">
  <div class="tile t1"><strong>Lassú, de általános</strong><p>Egy tizedesjegynyi pontosság 100-szor annyi pályába kerül. Cserébe bármilyen kifizetésre, sok kockázati tényezőre és útfüggő termékekre is működik, ahol a fa vagy a rács nehézkes.</p></div>
  <div class="tile t2"><strong>Szóráscsökkentés</strong><p>Az ellentétes (antitetikus) változók módszere minden $Z$ mellé $-Z$-t is felhasznál. A két kifizetés negatívan korrelál, ezért az átlaguk szórása kisebb, ugyanannyi számítással pontosabb becslést kapunk.</p></div>
</div>
</section>

<section class="sec" id="gr-fd">
<h2><span class="num">6</span>A BS-egyenlet megoldása véges differenciákkal</h2>
<p>A BS parciális differenciálegyenletet rácson oldjuk meg: az árfolyamot $\Delta S$, az időt $\Delta t$ lépésekre osztjuk. A deriváltakat különbségekkel helyettesítjük, és a lejáratkori kifizetésből indulva lépésenként visszafelé haladunk. Az <b>explicit</b> sémában minden új érték a következő időpont három szomszédos értékéből jön, akár egy háromágú fán:</p>
<div class="fcard wide"><span class="flabel">Explicit séma (S = i·ΔS, visszafelé lépve)</span>$$V_i^{\,k} = a_i V_{i-1}^{\,k+1} + b_i V_i^{\,k+1} + c_i V_{i+1}^{\,k+1}, \quad a_i = \tfrac12\Delta t(\sigma^2 i^2 - r i),\ b_i = 1 - \Delta t(\sigma^2 i^2 + r),\ c_i = \tfrac12\Delta t(\sigma^2 i^2 + r i)$$</div>
<p>Az explicit séma csak akkor <b>stabil</b>, ha az időlépés elég kicsi: durván $\sigma^2 M^2 \Delta t &lt; 1$, ahol $M$ az árfolyamrács pontjainak száma. Ha ezt megsérted (sok árfolyampont, kevés időlépés), a kis kerekítési hibák lépésről lépésre felnagyítódnak, és a megoldás „felrobban”. Próbáld ki a csúszkákkal! Az <b>implicit</b> és a <b>Crank–Nicolson</b>-séma minden lépésben egy lineáris egyenletrendszert old meg, cserébe feltétel nélkül stabil.</p>
<div class="viz" id="viz-fd"></div>
</section>

<section class="sec" id="gr-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A delta-semleges portfólió kockázatmentes.”</b><p class="ok">✓ Csak kis árfolyamváltozásra és csak egy pillanatig. A gamma miatt nagyobb mozgásnál értéket veszít vagy nyer, és a delta az idővel is változik.</p></div>
  <div class="bad"><b>✗ „Gamma-semlegesítéshez részvényt veszünk.”</b><p class="ok">✓ A részvény gammája 0, ezért ehhez opció kell. A részvény csak a deltát állítja.</p></div>
  <div class="bad"><b>✗ Előbb deltát, aztán gammát semlegesíteni.</b><p class="ok">✓ Az opció a deltát is elrontaná. Előbb az opcióval a gammát, utána a részvénnyel a maradék deltát nullázzuk.</p></div>
  <div class="bad"><b>✗ A thetát napi értéknek venni.</b><p class="ok">✓ A képlet évre vetített thetát ad; egy napra 365-tel (vagy kereskedési napokkal, 252-vel) kell osztani.</p></div>
  <div class="bad"><b>✗ A vegát 1 egység (100%) volatilitásváltozásra alkalmazni.</b><p class="ok">✓ A vega az 1-gyel (100 százalékponttal) való változásra vonatkozik; 1 százalékpontnyi változás hatása vega/100.</p></div>
  <div class="bad"><b>✗ Kevés szimulált pályából pontos árat várni.</b><p class="ok">✓ A Monte Carlo hiba $s/\sqrt{n}$; mindig adj meg konfidenciaintervallumot is.</p></div>
</div>
</section>

<section class="sec" id="gr-quiz">
<h2><span class="num">8</span>Gyakorló kérdések (a BNP gyakorló feladatsorok alapján)</h2>
<div class="quiz">
<details><summary>Egy részvény ára 170, egy 1,5 éves, 190-es európai call ára 20,768, gammája 0,01, thetája −15,603. A volatilitás 18%, a loghozamgörbe 12%-on vízszintes. Hogyan változik az opció értéke, ha a részvény ára 30-cal csökken?</summary>
<div class="ans">A delta a BS-modellből: $d_1 = [\ln(170/190) + (0{,}12 + 0{,}0162)\cdot1{,}5]/(0{,}18\sqrt{1{,}5}) = 0{,}4222$, $\Delta = N(d_1) = 0{,}6636$. Delta–gamma közelítéssel $\Delta V \approx 0{,}6636\cdot(-30) + \tfrac12\cdot0{,}01\cdot900 = -19{,}91 + 4{,}5 = -15{,}41$. A pontos újraárazás (S = 140): $5{,}81$, tehát $-14{,}96$. A gamma a csak deltás $-19{,}91$-es becslést sokat javítja. Ellenőrzés a BS-egyenlettel: $\Theta + rS\Delta + \tfrac12\sigma^2S^2\Gamma = -15{,}603 + 13{,}537 + 4{,}68 \approx 2{,}61$, és $rV = 2{,}49$ (a különbség a gamma kerekítéséből jön: pontosan 0,00974).</div></details>
<details><summary>Portfóliónk 250 long call (K = 110, érték 51,901, delta 0,935, gamma 0,003). A részvény ára 150. Mennyibe kerül a delta-semlegesítés (a) részvénnyel, (b) egy 150-es kötési árú callal (érték 0,639, delta 0,077, gamma 0,007)?</summary>
<div class="ans">A portfólió deltája $250\cdot0{,}935 = 233{,}75$. (a) 233,75 részvényt kell shortolni: <b>bevétel</b> $233{,}75\cdot150 = 35\,062{,}5$. (b) $233{,}75/0{,}077 = 3035{,}7$ darab $c_{150}$-et kell kiírni: bevétel $3035{,}7\cdot0{,}639 = 1939{,}8$. Vigyázat: ekkor a gamma $0{,}75 - 3035{,}7\cdot0{,}007 = -20{,}5$ lesz, erősen negatív.</div></details>
<details><summary>Az előző portfóliót hogyan lehet egyszerre delta- és gamma-semlegesíteni?</summary>
<div class="ans">A gamma $250\cdot0{,}003 = 0{,}75$. Előbb $0{,}75/0{,}007 = 107{,}14$ darab $c_{150}$-et írunk ki (bevétel $68{,}5$). Ez a deltát $107{,}14\cdot0{,}077 = 8{,}25$-tel csökkenti: marad $233{,}75 - 8{,}25 = 225{,}5$. Ezt 225,5 részvény shortolásával nullázzuk (bevétel $33\,827$).</div></details>
<details><summary>Egy 9 hónapos short forward kötési ára 60, a részvény ára 40, a kockázatmentes loghozam 5%. Mennyi a pozíció értéke, deltája, gammája és (éves) thetája? Teljesül-e a BS-egyenlet?</summary>
<div class="ans">$V = Ke^{-rT} - S = 60e^{-0{,}0375} - 40 = 57{,}79 - 40 = 17{,}79$. $\Delta = -1$, $\Gamma = 0$. A theta az idő szerinti derivált: $\Theta = rKe^{-r(T-t)} = 0{,}05\cdot57{,}79 = 2{,}89$ (a short forward értéke az idővel nő). Ellenőrzés: $\Theta + rS\Delta + \tfrac12\sigma^2S^2\Gamma = 2{,}89 - 2 + 0 = 0{,}89 = rV = 0{,}05\cdot17{,}79$. Teljesül.</div></details>
<details><summary>Miért negatív általában egy long opció thetája?</summary>
<div class="ans">Mert az idő múlásával csökken az időérték: kevesebb idő marad arra, hogy az árfolyam kedvezően mozduljon. (Kivétel: mélyen pénzben lévő európai put, ahol a kötési ár későbbi kifizetése miatt a theta pozitív lehet.)</div></details>
<details><summary>Hányszor annyi pálya kell egy Monte Carlo becslés hibájának felezéséhez?</summary>
<div class="ans">Négyszer annyi, mert a standard hiba $s/\sqrt{n}$.</div></details>
</div>
</section>
`;

  // ---------- 1. Görögök S függvényében ----------
  function vizGreeks(root) {
    const f = frame(root, 'A görögök az árfolyam függvényében', 'Call (kék) és put (rózsaszín). A pont az aktuális árfolyamnál van. A theta évre vetített.');
    let which = 0;
    const names = ['Delta', 'Gamma', 'Theta', 'Vega', 'Rho'];
    modeButtons(f, names, i => { which = i; upd(); });
    const S = slider(f.ctr, { label: 'Részvény S', min: 50, max: 150, step: 1, value: 100, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 60, max: 140, step: 1, value: 100, format: n0 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.02, max: 3, step: 0.02, value: 0.5, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.8, step: 0.01, value: 0.25, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r (log)', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const pick = (g, call) => [call ? g.dC : g.dP, g.g, call ? g.tC : g.tP, g.v, call ? g.rC : g.rP][which];
    function upd() {
      const xs = Array.from({ length: 161 }, (_, i) => 40 + i * 120 / 160);
      const cs = xs.map(x => [x, pick(greeks(x, K.value, r.value, T.value, s.value), true)]), ps = xs.map(x => [x, pick(greeks(x, K.value, r.value, T.value, s.value), false)]);
      const same = which === 1 || which === 3, all = cs.concat(same ? [] : ps).map(p => p[1]);
      let lo = Math.min(0, ...all), hi = Math.max(0, ...all); const pad = (hi - lo) * 0.08 || 0.1;
      const g = greeks(S.value, K.value, r.value, T.value, s.value);
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [40, 160], label: 'Részvényár S', format: n0 },
        y: { domain: [lo - pad, hi + pad], label: names[which], format: v => Math.abs(hi - lo) < 0.2 ? n3(v) : n2(v) },
        legend: same ? [{ label: 'Call = put', color: C1 }, { label: 'Kötési ár', color: MUTED }] : [{ label: 'Call', color: C1 }, { label: 'Put', color: C2 }, { label: 'Kötési ár', color: MUTED }],
        series: [
          { type: 'hline', value: 0, color: MUTED, dash: '2 4' }, { type: 'vline', value: K.value, color: MUTED, dash: '4 4' },
          { type: 'line', data: cs, color: C1, width: 2.5, name: same ? 'Call = put' : 'Call' }, ...(same ? [] : [{ type: 'line', data: ps, color: C2, width: 2.5, name: 'Put' }]),
          { type: 'points', data: [[S.value, pick(g, true)]], color: C1, r: 6, name: 'Call most' }, ...(same ? [] : [{ type: 'points', data: [[S.value, pick(g, false)]], color: C2, r: 6, name: 'Put most' }]),
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${names[which]}: ${n4(p[1])}`,
      });
      f.out.innerHTML = `<span>Δ call/put: <b>${n4(g.dC)}</b> / <b>${n4(g.dP)}</b></span><span>Γ: <b>${n4(g.g)}</b></span><span>Θ call/put: <b>${n2(g.tC)}</b> / <b>${n2(g.tP)}</b> évente</span><span>Vega: <b>${n2(g.v)}</b></span><span>ρ call/put: <b>${n2(g.rC)}</b> / <b>${n2(g.rP)}</b></span>`;
      const sq = s.value * Math.sqrt(T.value);
      explain(f.calc, null, [
        ['Először a BS-képlet segédváltozói és a standard normális sűrűség d₁-ben (φ(x) = e^(−x²/2)/√(2π)):', String.raw`d_1 = \frac{\ln(${F(S.value, 0)}/${F(K.value, 0)}) + (${F(r.value, 3)} + ${F(s.value * s.value / 2, 4)})\cdot ${F(T.value)}}{${F(sq, 4)}} = ${F(g.d1, 4)}, \quad d_2 = ${F(g.d2, 4)}, \quad \varphi(d_1) = ${F(g.ph, 4)}`],
        ['Delta: a call N(d₁), a put eggyel kisebb. Ennyi részvény kell egy opció fedezéséhez.', String.raw`\Delta_c = N(${F(g.d1, 4)}) = ${F(g.dC, 4)}, \qquad \Delta_p = ${F(g.dC, 4)} - 1 = ${F(g.dP, 4)}`],
        ['Gamma: ha a részvény 1 forinttal drágul, a delta ennyivel nő.', String.raw`\Gamma = \frac{\varphi(d_1)}{S\sigma\sqrt{T}} = \frac{${F(g.ph, 4)}}{${F(S.value, 0)}\cdot ${F(sq, 4)}} = ${F(g.g, 5)}`],
        ['Vega: 1 egységnyi (100 százalékpontos) volatilitásváltozás hatása; 1 százalékpontra ennek a százada.', String.raw`\mathcal{V} = S\sqrt{T}\,\varphi(d_1) = ${F(S.value, 0)}\cdot ${F(Math.sqrt(T.value), 4)}\cdot ${F(g.ph, 4)} = ${F(g.v)} \ \Rightarrow\ ${F(g.v / 100, 3)}\ \text{per százalékpont}`],
        ['Theta (call): az időérték elolvadása és a kötési ár jelenértékének növekedése; egy napra 365-tel osztjuk.', String.raw`\Theta_c = -\frac{${F(S.value, 0)}\cdot ${F(g.ph, 4)}\cdot ${F(s.value)}}{2\sqrt{${F(T.value)}}} - ${F(r.value, 3)}\cdot ${F(g.DK)}\cdot ${F(normCdf(g.d2), 4)} = ${F(g.tC)} \ \Rightarrow\ ${F(g.tC / 365, 4)}\ \text{naponta}`],
        ['Rho (call): ha a kamat 1 egységgel (100 százalékponttal) nő; 1 százalékpontra a százada.', String.raw`\rho_c = KTe^{-rT}N(d_2) = ${F(K.value, 0)}\cdot ${F(T.value)}\cdot ${F(Math.exp(-r.value * T.value), 4)}\cdot ${F(normCdf(g.d2), 4)} = ${F(g.rC)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Taylor-közelítés ----------
  function vizTaylor(root) {
    const f = frame(root, 'Pontos ár, delta- és delta–gamma-közelítés', 'Alapbeállítás: deriv2, 12. feladat (S = 170, K = 190, T = 1,5, σ = 18%, r = 12%), árfolyamváltozás −30.');
    const S = slider(f.ctr, { label: 'Kiinduló ár S', min: 100, max: 250, step: 1, value: 170, format: n0 }, upd);
    const dS = slider(f.ctr, { label: 'Árváltozás ΔS', min: -60, max: 60, step: 1, value: -30, format: v => (v > 0 ? '+' : '') + v }, upd);
    const K = 190, T = 1.5, sg = 0.18, r = 0.12;
    function upd() {
      const g = greeks(S.value, K, r, T, sg), xs = Array.from({ length: 121 }, (_, i) => S.value - 70 + i * 140 / 120).filter(x => x > 1);
      const exact = xs.map(x => [x, greeks(x, K, r, T, sg).c]), lin = xs.map(x => [x, g.c + g.dC * (x - S.value)]), quad = xs.map(x => [x, g.c + g.dC * (x - S.value) + 0.5 * g.g * (x - S.value) ** 2]);
      const S1 = S.value + dS.value, V1 = greeks(S1, K, r, T, sg).c, e1 = g.dC * dS.value, e2 = e1 + 0.5 * g.g * dS.value ** 2;
      const ys = exact.map(p => p[1]); const hi = Math.max(...ys) * 1.1 + 2;
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [xs[0], xs[xs.length - 1]], label: 'Részvényár', format: n0 },
        y: { domain: [Math.min(0, ...lin.map(p => p[1])) < -5 ? -5 : 0, hi], label: 'Call értéke', format: n0 },
        legend: [{ label: 'Pontos BS-ár', color: C1 }, { label: 'Csak delta', color: C2 }, { label: 'Delta + gamma', color: C3 }],
        series: [
          { type: 'line', data: lin, color: C2, width: 2, dash: '6 4', name: 'Delta-közelítés' }, { type: 'line', data: quad, color: C3, width: 2, dash: '2 3', name: 'Delta–gamma' },
          { type: 'line', data: exact, color: C1, width: 2.5, name: 'Pontos' }, { type: 'vline', value: S1, color: MUTED, dash: '4 4' },
          { type: 'points', data: [[S.value, g.c]], color: C1, r: 6, name: 'Most' }, { type: 'points', data: [[S1, V1]], color: C4, r: 6, name: 'Új pontos ár' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Pontos változás: <b>${n2(V1 - g.c)}</b></span><span>Delta: ${n2(e1)} (hiba ${n2(e1 - (V1 - g.c))})</span><span>Delta–gamma: <b>${n2(e2)}</b> (hiba ${n2(e2 - (V1 - g.c))})</span>`;
      explain(f.calc, null, [
        ['A delta és a gamma a kiinduló árfolyamnál (BS-képletből):', String.raw`\Delta = N(d_1) = N(${F(g.d1, 4)}) = ${F(g.dC, 4)}, \qquad \Gamma = ${F(g.g, 5)}`],
        ['Első rendű (csak deltás) becslés: a görbét az érintőjével helyettesítjük.', String.raw`\Delta V \approx \Delta\cdot\Delta S = ${F(g.dC, 4)}\cdot ${FP(dS.value, 0)} = ${F(e1)}`],
        ['Másodrendű becslés: a gamma figyelembe veszi a görbületet. A négyzetes tag mindig pozitív (long opciónál), ezért esésnél tompítja a veszteséget, emelkedésnél növeli a nyereséget.', String.raw`\Delta V \approx ${F(e1)} + \tfrac12\cdot ${F(g.g, 5)}\cdot ${F(dS.value * dS.value, 0)} = ${F(e1)} + ${F(0.5 * g.g * dS.value ** 2)} = ${F(e2)}`],
        ['A pontos változás újraárazással:', String.raw`V(${F(S1, 0)}) - V(${F(S.value, 0)}) = ${F(V1)} - ${F(g.c)} = ${F(V1 - g.c)}`],
        ['A maradék hiba a harmadrendű és magasabb tagokból jön: nagy árváltozásnál a gamma maga is változik.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Delta-fedezés szimuláció ----------
  function vizHedge(root) {
    const f = frame(root, 'Kiírt call delta-fedezése egy szimulált pályán', 'S = K = 100, 3 hónapos call, r = 5%, a díjat σ = 20%-kal számolták. A statisztika 400 pályából készül.');
    let seed = 11;
    const btns = document.createElement('div'); btns.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Új pálya'; b.addEventListener('click', () => { seed = (seed * 7919 + 17) % 100000; upd(); }); btns.appendChild(b);
    f.ctr.before(btns);
    const N = slider(f.ctr, { label: 'Fedezések száma', min: 1, max: 200, step: 1, value: 20, format: n0 }, upd);
    const sr = slider(f.ctr, { label: 'Valódi volatilitás', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const S0 = 100, K = 100, T = 0.25, r = 0.05, si = 0.2, mu = 0.1, STEPS = 200;
    function run(g, n, keep) {
      // finom (200 lépéses) pálya; fedezés csak minden STEPS/n. lépésnél
      const dt = T / STEPS; let S = S0, t = 0; const c0 = greeks(S0, K, r, T, si).c;
      let D = greeks(S0, K, r, T, si).dC, B = c0 - D * S0; const every = STEPS / n; let next = every;
      const path = keep ? [[0, c0, c0]] : null;
      for (let k = 1; k <= STEPS; k++) {
        S *= Math.exp((mu - sr.value * sr.value / 2) * dt + sr.value * Math.sqrt(dt) * normal(g)); t = k * dt; B *= Math.exp(r * dt);
        if (k >= next - 1e-9 && k < STEPS) { const nd = greeks(S, K, r, T - t, si).dC; B -= (nd - D) * S; D = nd; next += every; }
        if (keep && (k % 2 === 0 || k === STEPS)) path.push([t, k === STEPS ? Math.max(S - K, 0) : greeks(S, K, r, T - t, si).c, D * S + B]);
      }
      return { err: D * S + B - Math.max(S - K, 0), path, ST: S };
    }
    function upd() {
      const one = run(rng(seed), N.value, true);
      const g = rng(4242), errs = Array.from({ length: 400 }, () => run(g, N.value, false).err);
      const m = errs.reduce((a, v) => a + v, 0) / errs.length, sd = Math.sqrt(errs.reduce((a, v) => a + (v - m) ** 2, 0) / (errs.length - 1));
      const all = one.path.flatMap(p => [p[1], p[2]]), hi = Math.max(...all) * 1.15 + 0.5;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, T], label: 'Idő (év)', format: n2 },
        y: { domain: [Math.min(0, ...all) - 0.5, hi], label: 'Érték', format: n1 },
        legend: [{ label: 'A call értéke (BS, σ = 20%)', color: C1 }, { label: 'Fedező portfólió értéke', color: C3 }],
        series: [{ type: 'line', data: one.path.map(p => [p[0], p[1]]), color: C1, width: 2.5, name: 'Call' }, { type: 'line', data: one.path.map(p => [p[0], p[2]]), color: C3, width: 2, dash: '5 3', name: 'Fedező portfólió' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>t = ${n3(p[0])}<br>${n2(p[1])}`,
      });
      const c0 = greeks(S0, K, r, T, si).c;
      f.out.innerHTML = `<span>Ezen a pályán S_T = ${n2(one.ST)}, fedezési hiba: <b>${n2(one.err)}</b></span><span>400 pálya: átlag <b>${n2(m)}</b>, szórás <b>${n2(sd)}</b></span><span>Díj: ${n2(c0)}</span>`;
      explain(f.calc, null, [
        ['A bank σ = 20%-kal árazza és eladja a callt, a díjból delta darab részvényt vesz, a többit hitelből:', String.raw`c_0 = ${F(c0, 3)}, \quad \Delta_0 = ${F(greeks(S0, K, r, T, si).dC, 4)}, \quad B_0 = c_0 - \Delta_0 S_0 = ${F(c0 - greeks(S0, K, r, T, si).dC * S0)}`],
        [`Minden fedezési időpontban (most ${N.value} alkalommal, ${n2(T * 365 / N.value)} naponta) a deltát az aktuális árhoz igazítja; a vásárlást hitelből, az eladást a hitel csökkentésével fedezi. A hitel közben kamatozik.`, String.raw`B \leftarrow B\,e^{r\Delta t} - (\Delta_{\text{új}} - \Delta_{\text{régi}})\,S`],
        ['Lejáratkor a fedezési hiba a portfólió értéke mínusz a kifizetés, amit a banknak teljesítenie kell:', String.raw`\text{hiba} = \Delta S_T + B - \max(S_T - K, 0) = ${F(one.err)}`],
        [`A 400 pályás statisztika: az átlag ${Math.abs(sr.value - 0.2) < 0.005 ? 'közel nulla, mert a valódi volatilitás megegyezik az árazásival' : (sr.value > 0.2 ? 'negatív: a valódi volatilitás nagyobb, mint amivel árazták, a kiíró veszít' : 'pozitív: a valódi volatilitás kisebb, a kiíró nyer')}. A szórás a fedezések számának gyökével csökken.`, String.raw`\bar e = ${F(m)}, \qquad s_e = ${F(sd)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Delta- és gamma-semlegesítés ----------
  function vizNeutral(root) {
    const f = frame(root, 'Fedezés részvénnyel, opcióval vagy mindkettővel', 'Alapbeállítás: deriv2, 4–5. feladat. c₁₁₀: érték 51,901, Δ 0,935, Γ 0,003; c₁₅₀: érték 0,639, Δ 0,077, Γ 0,007; S = 150.');
    let mode = 0;
    modeButtons(f, ['Delta: részvénnyel', 'Delta: c₁₅₀ opcióval', 'Delta + gamma'], i => { mode = i; upd(); });
    const n = slider(f.ctr, { label: 'Long c₁₁₀ darabszám', min: 10, max: 1000, step: 10, value: 250, format: n0 }, upd);
    const S = 150, A = { v: 51.901, d: 0.935, g: 0.003 }, H = { v: 0.639, d: 0.077, g: 0.007 };
    function upd() {
      const D0 = n.value * A.d, G0 = n.value * A.g;
      let w = 0, h = 0;
      if (mode === 0) h = -D0; else if (mode === 1) w = -D0 / H.d; else { w = -G0 / H.g; h = -(D0 + w * H.d); }
      const D1 = D0 + w * H.d + h, G1 = G0 + w * H.g, cash = -(w * H.v + h * S);
      const mxD = Math.max(Math.abs(D0), Math.abs(w * H.d), Math.abs(h), 1), mxG = Math.max(Math.abs(G0), Math.abs(w * H.g), 0.01);
      f.plot.innerHTML = `<div class="split"><div><b>Delta</b><div class="dbars">${dbar(`${n0(n.value)} long c₁₁₀`, D0, mxD, n2(D0))}${dbar(`${n2(w)} db c₁₅₀`, w * H.d, mxD, n2(w * H.d))}${dbar(`${n2(h)} részvény`, h, mxD, n2(h))}${dbar('Összesen', D1, mxD, n2(D1), true)}</div></div>
        <div><b>Gamma</b><div class="dbars">${dbar(`${n0(n.value)} long c₁₁₀`, G0, mxG, n3(G0))}${dbar(`${n2(w)} db c₁₅₀`, w * H.g, mxG, n3(w * H.g))}${dbar('részvény', 0, mxG, '0')}${dbar('Összesen', G1, mxG, n3(G1), true)}</div></div></div>`;
      f.out.innerHTML = `<span>${cash >= 0 ? 'Bevétel' : 'Költség'}: <b>${n2(Math.abs(cash))}</b> Ft</span><span>Delta utána: <b>${n2(D1)}</b></span><span>Gamma utána: <b>${n3(G1)}</b></span>`;
      const steps = [['A portfólió deltája és gammája a darabszámmal szorozva:', String.raw`\Delta_{\text{poz}} = ${F(n.value, 0)}\cdot 0{,}935 = ${F(D0)}, \qquad \Gamma_{\text{poz}} = ${F(n.value, 0)}\cdot 0{,}003 = ${F(G0, 3)}`]];
      if (mode === 0) steps.push(['A részvény deltája 1, ezért ugyanennyi részvényt shortolunk. A short eladásból bevétel keletkezik; a gamma nem változik.', String.raw`h = -${F(D0)}, \qquad \text{bevétel} = ${F(D0)}\cdot 150 = ${F(-h * S)}`]);
      if (mode === 1) steps.push(['A c₁₅₀ deltájával osztva kapjuk, hány darabot kell kiírni. Bevétel a díjakból; a gamma viszont erősen negatív lesz, mert sok opciót írtunk ki.', String.raw`w = -\frac{${F(D0)}}{0{,}077} = ${F(w)}, \quad \text{bevétel} = ${F(-w)}\cdot 0{,}639 = ${F(-w * H.v)}, \quad \Gamma = ${F(G0, 3)} - ${F(-w)}\cdot 0{,}007 = ${F(G1)}`]);
      if (mode === 2) steps.push(
        ['1. Gamma nullázása c₁₅₀-nel (a részvény ehhez nem jó, mert gammája 0):', String.raw`w = -\frac{\Gamma_{\text{poz}}}{\Gamma_{150}} = -\frac{${F(G0, 3)}}{0{,}007} = ${F(w)}`],
        ['2. A kiírt c₁₅₀-ek a deltát is csökkentik; a maradékot részvénnyel nullázzuk:', String.raw`\Delta = ${F(D0)} + (${F(w)})\cdot 0{,}077 = ${F(D0 + w * H.d)} \ \Rightarrow\ h = ${F(h)}`],
        ['3. A pénzmozgás: a kiírt opciók díja és a shortolt részvények ára is bevétel.', String.raw`${F(-w)}\cdot 0{,}639 + ${F(-h)}\cdot 150 = ${F(-w * H.v)} + ${F(-h * S)} = ${F(cash)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Monte Carlo ----------
  function vizMC(root) {
    const f = frame(root, 'Monte Carlo becslés konvergenciája', 'Európai call, S = 100, K = 100, T = 1, r = 5%, σ = 20%. A sáv a 95%-os konfidenciaintervallum.');
    let seed = 3, anti = false; const MAXN = 100000;
    let Z = null;
    function gen() { const g = rng(seed); Z = new Float64Array(MAXN); for (let i = 0; i < MAXN; i++) Z[i] = normal(g); }
    const box = document.createElement('div'); box.className = 'controls';
    const b1 = document.createElement('button'); b1.className = 'btn'; b1.textContent = 'Új véletlen számok'; b1.addEventListener('click', () => { seed = (seed * 7919 + 29) % 100000; gen(); upd(); }); box.appendChild(b1);
    const b2 = document.createElement('button'); b2.className = 'btn'; b2.textContent = 'Ellentétes változók: ki'; b2.addEventListener('click', () => { anti = !anti; b2.textContent = 'Ellentétes változók: ' + (anti ? 'be' : 'ki'); b2.classList.toggle('on', anti); upd(); }); box.appendChild(b2);
    f.ctr.before(box);
    const lg = slider(f.ctr, { label: 'Pályák száma (log)', min: 2, max: 5, step: 0.05, value: 3.5, format: v => n0(Math.round(Math.pow(10, v))) }, upd);
    const S = 100, K = 100, T = 1, r = 0.05, sg = 0.2, D = Math.exp(-r * T), bsP = greeks(S, K, r, T, sg).c;
    const pay = z => Math.max(S * Math.exp((r - sg * sg / 2) * T + sg * Math.sqrt(T) * z) - K, 0);
    gen();
    function upd() {
      const n = Math.round(Math.pow(10, lg.value));
      const cps = []; for (let k = 0; k <= 60; k++) cps.push(Math.round(Math.pow(10, 2 + k * (lg.value - 2) / 60)));
      let sum = 0, sum2 = 0, i = 0; const est = [], lo = [], hi = [];
      cps.forEach(cp => {
        for (; i < cp; i++) { const x = anti ? (pay(Z[i]) + pay(-Z[i])) / 2 : pay(Z[i]); sum += x; sum2 += x * x; }
        const m = sum / cp, sd = Math.sqrt(Math.max(sum2 / cp - m * m, 0) * cp / Math.max(cp - 1, 1)), se = sd / Math.sqrt(cp), xl = Math.log10(cp);
        est.push([xl, D * m]); lo.push([xl, D * (m - 1.96 * se)]); hi.push([xl, D * (m + 1.96 * se)]);
      });
      const last = est[est.length - 1][1], hw = hi[hi.length - 1][1] - last;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [2, Math.max(lg.value, 2.05)], label: 'Pályák száma', format: v => n0(Math.round(Math.pow(10, v))), ticks: 6 },
        y: { domain: [bsP - 4, bsP + 4], label: 'Call becsült ára', format: n1 },
        legend: [{ label: 'MC becslés', color: C1 }, { label: '95%-os intervallum', color: MUTED }, { label: 'BS pontos ár', color: C2 }],
        series: [{ type: 'line', data: lo, color: MUTED, width: 1.5, dash: '4 3', name: 'Alsó határ' }, { type: 'line', data: hi, color: MUTED, width: 1.5, dash: '4 3', name: 'Felső határ' },
          { type: 'hline', value: bsP, color: C2, dash: '6 4', width: 2 }, { type: 'line', data: est, color: C1, width: 2.5, name: 'Becslés' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>n = ${n0(Math.round(Math.pow(10, p[0])))}<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>n = ${n0(n)}${anti ? ' (párban)' : ''}</span><span>Becslés: <b>${n3(last)}</b> ± ${n3(hw)}</span><span>BS: <b>${n3(bsP)}</b></span><span>Eltérés: ${n3(last - bsP)}</span>`;
      explain(f.calc, null, [
        [`${n0(Math.min(n, 3))} példa a szimulált lejáratkori árakra és a call kifizetésére (Z standard normális):`, Array.from({ length: 3 }, (_, k) => { const st = S * Math.exp((r - sg * sg / 2) * T + sg * Math.sqrt(T) * Z[k]); return String.raw`Z = ${F(Z[k], 3)} \to S_T = ${F(st)} \to ${F(Math.max(st - K, 0))}`; }).join(String.raw` \\ `).replace(/^/, String.raw`\begin{gathered}`) + String.raw`\end{gathered}`],
        [`A ${n0(n)} kifizetés átlaga, diszkontálva${anti ? '. Ellentétes változókkal minden Z-hez −Z-t is számolunk, és a kettő átlagát vesszük egy mintaelemnek' : ''}:`, String.raw`\hat c = e^{-${F(r, 2)}}\cdot\frac{1}{${F(n, 0)}}\sum \max(S_T - K, 0) = ${F(last, 3)}`],
        ['A standard hiba a minta szórásából; a 95%-os intervallum ennek 1,96-szorosa mindkét irányban:', String.raw`\hat c \pm 1{,}96\,\frac{s}{\sqrt{n}} = ${F(last, 3)} \pm ${F(hw, 3)}`],
        ['Négyszer annyi pálya felezi az intervallum szélességét. Az ellentétes változók ugyanannyi pályán szűkebb intervallumot adnak.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Véges differencia ----------
  function vizFD(root) {
    const f = frame(root, 'Explicit véges differencia a BS-egyenletre', 'Európai call, K = 100, T = 1, r = 5%, σ = 20%, a rács S = 0 és S = 300 között. Szaggatott: pontos BS-ár.');
    const M = slider(f.ctr, { label: 'Árfolyampontok M', min: 10, max: 150, step: 5, value: 60, format: n0 }, upd);
    const Nt = slider(f.ctr, { label: 'Időlépések N', min: 10, max: 1500, step: 10, value: 400, format: n0 }, upd);
    const K = 100, T = 1, r = 0.05, sg = 0.2, Smax = 300;
    function upd() {
      const m = M.value, n = Nt.value, dS = Smax / m, dt = T / n;
      let V = Array.from({ length: m + 1 }, (_, i) => Math.max(i * dS - K, 0));
      for (let k = n - 1; k >= 0; k--) {
        const tau = T - k * dt, W = new Array(m + 1);
        W[0] = 0; W[m] = Smax - K * Math.exp(-r * tau);
        for (let i = 1; i < m; i++) { const a = 0.5 * dt * (sg * sg * i * i - r * i), b = 1 - dt * (sg * sg * i * i + r), c = 0.5 * dt * (sg * sg * i * i + r * i); W[i] = a * V[i - 1] + b * V[i] + c * V[i + 1]; }
        V = W; if (!isFinite(V[m >> 1]) || Math.abs(V[m >> 1]) > 1e12) break;
      }
      const ratio = sg * sg * m * m * dt, pts = V.map((v, i) => [i * dS, v]).filter(p => p[0] <= 200), exact = Array.from({ length: 101 }, (_, i) => [i * 2, i === 0 ? 0 : greeks(i * 2, K, r, T, sg).c]);
      let maxErr = 0; pts.forEach(p => { if (p[0] > 0) maxErr = Math.max(maxErr, Math.abs(p[1] - greeks(p[0], K, r, T, sg).c)); });
      const i100 = Math.round(100 / dS), v100 = V[i100], stable = ratio < 1 && isFinite(maxErr) && maxErr < 5;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, 200], label: 'Részvényár S', format: n0 },
        y: { domain: [-10, 110], label: 'Call értéke', format: n0 }, autoFit: false,
        legend: [{ label: 'Véges differencia', color: C1, point: true }, { label: 'Pontos BS', color: C2 }],
        series: [{ type: 'line', data: exact, color: C2, width: 2, dash: '6 4', name: 'BS' }, { type: 'line', data: pts.map(p => [p[0], Math.max(-1e6, Math.min(1e6, p[1]))]), color: C1, width: 1.5, name: 'Véges differencia' },
          { type: 'points', data: pts.filter(p => p[1] > -10 && p[1] < 110), color: C1, r: 3, ring: false, name: 'Rácspont' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>ΔS = ${n2(dS)}, Δt = ${n4(dt)}</span><span>Stabilitás: σ²M²Δt = <b>${n2(ratio)}</b> ${ratio < 1 ? '&lt; 1 ✓' : '≥ 1 ✗'}</span><span>${stable ? `Ár S = 100-nál: <b>${n3(v100)}</b> (BS: ${n3(greeks(100, K, r, T, sg).c)})` : '<b>Instabil: a megoldás felrobbant</b>'}</span>`;
      const i = Math.max(1, Math.round(100 / dS)), a = 0.5 * dt * (sg * sg * i * i - r * i), b = 1 - dt * (sg * sg * i * i + r), c = 0.5 * dt * (sg * sg * i * i + r * i);
      explain(f.calc, null, [
        ['A rács: az árfolyam- és az időtengelyt egyenlő lépésekre osztjuk.', String.raw`\Delta S = \frac{${Smax}}{${m}} = ${F(dS)}, \qquad \Delta t = \frac{1}{${n}} = ${F(dt, 5)}`],
        ['Kiindulás a lejáratkori kifizetésből, peremfeltételek: S = 0-nál a call 0, a rács tetején a forward értéke.', String.raw`V_i^{\,N} = \max(i\Delta S - K, 0), \qquad V_0 = 0, \qquad V_M = S_{\max} - Ke^{-r\tau}`],
        [`Egy lépés visszafelé az S = ${n0(i * dS)} pontban (i = ${i}). Az együtthatók összege 1 − rΔt: egy diszkontált súlyozott átlag, mint a fán.`, String.raw`a = ${F(a, 4)}, \quad b = ${F(b, 4)}, \quad c = ${F(c, 4)}, \qquad a + b + c = ${F(a + b + c, 5)}`],
        [b < 0 ? 'Itt b negatív! Ha a középső súly negatív, a séma már nem átlagol, és a hibák minden lépésben felnagyítódnak: ez az instabilitás oka. Növeld az időlépések számát.' : 'Mindhárom súly nemnegatív, ezért a séma stabil: a hibák nem nőnek. A legnagyobb i-nél a b súly a legkisebb; ott dől el a stabilitás.', String.raw`b_{\max i} = 1 - \Delta t(\sigma^2 M^2 + r) = ${F(1 - dt * (sg * sg * m * m + r), 4)}`],
        [stable ? 'Az eredmény S = 100-nál és a legnagyobb eltérés a pontos BS-ártól a rácspontokon. A hiba a rács sűrítésével csökken.' : 'A megoldás felrobbant. A stabilitási feltétel megsértése a gyakorlatban értelmetlen árakat ad.', stable ? String.raw`V(100) \approx ${F(v100, 3)}, \qquad \max|V - c_{BS}| = ${F(maxErr, 4)}` : null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/gorogok'] = {
    glossary: {
      defs: {
        Delta: ['Delta (Δ)', 'Az opció értékének érzékenysége a részvényárra, ∂V/∂S. Call: N(d₁), put: N(d₁) − 1.'],
        Gamma: ['Gamma (Γ)', 'A delta változása az árral, ∂²V/∂S². Long opciónál pozitív.'],
        Theta: ['Theta (Θ)', 'Az érték változása az idő múlásával, évre vetítve. Napira: /365.'],
        vega: ['Vega (𝒱)', 'Érzékenység a volatilitásra, ∂V/∂σ. 1 százalékpontra: vega/100.'],
        rho: ['Rho (ρ)', 'Érzékenység a kamatlábra, ∂V/∂r.'],
        phi: ['φ (sűrűségfüggvény)', 'A standard normális sűrűségfüggvény: φ(x) = e^(−x²/2)/√(2π).'],
        sigma: ['Volatilitás (σ)', 'A loghozam éves szórása.'],
        N: ['N(·)', 'A standard normális eloszlásfüggvény.'],
        d1: ['d₁', '[ln(S/K) + (r + σ²/2)T] / (σ√T).'], d2: ['d₂', 'd₁ − σ√T.'],
        S: ['Részvényár (S)', 'Az alaptermék mai ára.'], K: ['Kötési ár (K)', 'Az opció kötési ára.'],
        V: ['V', 'Az opció vagy portfólió értéke.'], ST: ['S_T', 'Szimulált lejáratkori ár.'], Z: ['Z', 'Standard normális véletlen szám.'],
        chat: ['ĉ', 'A Monte Carlo becslés: a szimulált kifizetések diszkontált átlaga.'],
      },
      symbols: [
        [String.raw`\\Delta(?!\s?[tSV])`, 'Delta'], [String.raw`\\Gamma`, 'Gamma'], [String.raw`\\Theta`, 'Theta'], [String.raw`\\mathcal\{V\}`, 'vega'], [String.raw`\\rho`, 'rho'],
        [String.raw`\\varphi`, 'phi'], [String.raw`\\sigma`, 'sigma'], [String.raw`(?<![A-Za-z\\{])N(?=\()`, 'N'], [String.raw`d_\{?1\}?`, 'd1'], [String.raw`d_\{?2\}?`, 'd2'],
        [String.raw`S_T`, 'ST'], [String.raw`\\hat c`, 'chat'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_^])`, 'S'],
        [String.raw`(?<![A-Za-z\\{])Z(?![A-Za-z_])`, 'Z'],
      ],
      terms: [
        ['delta-semleges', 'Delta-semleges', 'A portfólió deltája nulla: kis árváltozásra az értéke nem változik.'],
        ['gamma-semleges', 'Gamma-semleges', 'A portfólió gammája is nulla; ehhez opció kell.'],
        ['Monte Carlo', 'Monte Carlo módszer', 'Árazás sok szimulált pálya kifizetésének átlagával.'],
        ['véges differencia', 'Véges differencia', 'A differenciálegyenlet deriváltjainak közelítése rácspontok különbségeivel.'],
        ['konfidenciaintervallum', 'Konfidenciaintervallum', 'Az a sáv, amely 95%-os valószínűséggel tartalmazza a valódi értéket: becslés ± 1,96 · standard hiba.'],
        ['ellentétes változók', 'Ellentétes (antitetikus) változók', 'Szóráscsökkentő módszer: minden Z mellé −Z-t is szimulálunk.'],
        ['fedezési hiba', 'Fedezési hiba', 'A fedező portfólió lejáratkori értéke mínusz a kifizetés.'],
        ['Crank–Nicolson', 'Crank–Nicolson-séma', 'Az explicit és az implicit séma átlaga; feltétel nélkül stabil és pontosabb.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizGreeks(c.querySelector('#viz-greeks')); vizTaylor(c.querySelector('#viz-taylor')); vizHedge(c.querySelector('#viz-hedge'));
      vizNeutral(c.querySelector('#viz-neutral')); vizMC(c.querySelector('#viz-mc')); vizFD(c.querySelector('#viz-fd'));
      wireJumps(c);
    },
  };
})();
