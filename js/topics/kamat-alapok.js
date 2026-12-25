/* Kamatlábmodellek · 1. fejezet: a kamatláb-modellezés alapfogalmai folytonos időben. Zérókupon-kötvény, hozam, határidős
   (forward) kamat, rövid kamat és bankszámla; kockázatsemleges árazás p(t,T) = E*[exp(−∫r)]; a kamatcsere (IRS) értékelése
   és a swaption. A tárgy jelölései (P*, p(t,T), f(t,T), B(t)) a 10. előadás kézírásos jegyzetét követik; a példában használt
   határidős hozamgörbe a házi feladat paraméterlapjáról (Paraméterek.docx) való. A kifejtés, a példák és az ábrák sajátok.
   Az alapokat (spot és forward hozam, kamatswap diszkrét időben) a BNP „Hozamgörbe” és „Csereügyletek” fejezete adja. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // A házi feladat határidős görbéje: f(0, t) féléves szakaszokon (t = 0; 0,5; …; 7), százalékban
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100);
  const DT = 0.5;
  // görbe eltolással (shift) és dőléssel (tilt: 7 év alatt ennyit emelkedik a görbe, lineárisan)
  const curveF = (shift, tilt) => FWD.map((f, i) => f + shift + tilt * (i * DT + DT / 2 - 3.75) / 7);
  // P(0, t) a szakaszonként állandó határidős kamatból (a kamattömeg integrálja)
  function discount(fw, t) { let s = 0; for (let i = 0; i < fw.length; i++) { const a = i * DT, b = a + DT; if (t <= a) break; s += fw[i] * (Math.min(t, b) - a); } return Math.exp(-s); }
  const intF = (fw, t) => -Math.log(discount(fw, t));

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  // a kamatcsere pénzáramlásai a fenti görbén (100-as névérték, K = 4,3%)
  const IRSCF = (() => {
    const fl = [], fx = [];
    for (let k = 1; k <= 14; k++) { const v = 100 * (Math.exp(FWD[k - 1] * DT) - 1); fl.push({ t: k, v, text: k === 1 || k === 14 ? `+${n2(v)}` : '' }); }
    for (let y = 1; y <= 7; y++) fx.push({ t: 2 * y, v: -4.3, text: y === 1 || y === 7 ? '−4,30' : '' });
    return { fl, fx };
  })();
  const DEALS = {
    irs: { w: 900, h: 270, aria: 'Kamatcsere: fix és változó kamat cseréje',
      nodes: { A: party(170, 70, 'Vállalat (payer)', 'hitele változó kamatozású', 'me', 220), B: party(730, 70, 'Bank (receiver)', 'árjegyző', 'bank', 200), H: party(170, 215, 'Hitelező bank', 'változó kamatú hitel', 'cp', 220) },
      edges: [{ from: 'A', to: 'B', label: 'fix 4,3% évente', color: 'c2', lane: -1 }, { from: 'B', to: 'A', label: 'változó: féléves referenciakamat', color: 'c3', lane: -1 },
        { from: 'A', to: 'H', label: 'változó kamat a hitelre', color: 'c2' }],
      caption: 'Kamatcsere (interest rate swap, IRS), 100 millió névértékre, 7 évre. A vállalat változó kamatozású hitelét fixálja: a banktól megkapja a féléves referenciakamatot (ezzel fizeti a hitel kamatát), és cserébe évente 4,3% fix kamatot fizet. Így a teljes kamatterhe fix lesz. A névértéket senki nem fizeti ki, csak a kamatokat; a két lábat azonos napokon nettósítják. A „payer” a fix kamatot fizető fél, a „receiver” a fix kamatot kapó fél.' },
    irscf: { type: 'cf', n: 14, w: 900, rowH: 110, left: 210, right: 70, ticks: ['0', '', '1', '', '2', '', '3', '', '4', '', '5', '', '6', '', '7'],
      rows: [{ name: 'Változó láb (kapja)', sub: '100·(e^(0,5·f) − 1) félévente', flows: IRSCF.fl }, { name: 'Fix láb (fizeti)', sub: '4,3% · 100 évente', flows: IRSCF.fx }],
      caption: 'A payer swap pénzáramlásai a házi feladat határidős görbéjén (évek, félévente változó kifizetés). A változó kifizetéseket ma még nem ismerjük; a nyilak a mai határidős kamatokból várt értéket mutatják (4,5%-os határidős kamatnál egy félévre 100·(e^0,0225 − 1) = 2,28). A fix kifizetés évente 4,30. A swap ma akkor ér 0-t, ha a fix kamat éppen a par swap ráta.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Kamatlábmodellek · 1. fejezet</p>
  <h1>Hozamgörbe, rövid kamat és kamatcsere folytonos időben</h1>
  <p class="hero-lead">A kamatláb-modellek egyetlen kérdésre felelnek: mennyit ér ma egy jövőbeli fix összeg, és hogyan változik ez az idővel? A válasz a zérókupon-kötvények ára, $p(t,T)$. Belőle jön a hozamgörbe, a határidős kamatok és minden kamattermék ára: a kamatcsere, a cap, a swaption. Ebben a fejezetben felépítjük a nyelvet, amellyel a következő fejezetek modelljei (Vasicek, CIR, többfaktoros modellek) dolgoznak.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{p(t,T) = \mathbb{E}^{*}\Big[e^{-\int_t^T r(s)\,ds}\,\Big|\,\mathcal{F}_t\Big]} \qquad \htmlClass{c-prem}{f(t,T) = -\frac{\partial\ln p(t,T)}{\partial T}} \qquad r(t) = f(t,t)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>zérókupon-ár: a diszkontált 1 forint várható értéke</span><span><i class="c-prem-bg"></i>határidős kamat: a görbe lokális meredeksége</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-gorbe"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 L30 52 L30 40 L52 40 L52 30 L74 30 L74 34 L96 34 L96 26 L112 26" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 52 C 40 36, 70 30, 112 28" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. A hozamgörbe</b><span>p, y, f kapcsolata</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 34 L20 30 L32 38 L44 26 L56 32 L68 22 L80 30 L92 26 L112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".45"/><path d="M8 34 L20 38 L32 34 L44 42 L56 40 L68 46 L80 42 L92 48 L112 44" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Kockázatsemleges árazás</b><span>rövid kamat, Jensen</span></a></li>
    <li><a href="#c-swap"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 20 H100" stroke="var(--hero-accent)" stroke-width="2.5" marker-end="url(#a)"/><path d="M100 44 H20" stroke="currentColor" stroke-width="2" opacity=".6"/><circle cx="20" cy="20" r="4" fill="var(--hero-accent)"/><circle cx="100" cy="44" r="4" fill="currentColor"/></svg><b>3. Kamatcsere</b><span>fix ↔ változó, par ráta</span></a></li>
    <li><a href="#c-swaption"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 L60 52 L112 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M60 6 V58" stroke="currentColor" stroke-dasharray="3 3" opacity=".5"/></svg><b>4. Swaption</b><span>opció a kamatcserére</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-gorbe">Hozamgörbe</a><a href="#c-arazas">Kockázatsemleges árazás</a><a href="#c-swap">Kamatcsere</a><a href="#c-swaption">Swaption, cap</a><a href="#c-folyamat">Az ügylet menete</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A diszkrét idejű alapokat a BNP <a href="#/bnp/hozamgorbe">Hozamgörbe, spot és forward</a> és <a href="#/bnp/swap">Csereügyletek</a> fejezete, a kockázatsemleges mértéket és a Girszanov-tételt a PFM <a href="#/pfm/girszanov">7. fejezete</a> tárgyalja.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Zérókupon-kötvény</b><i>zero-coupon bond, elemi kötvény</i><p>Olyan kötvény, amely a T lejáratkor pontosan 1 egységet fizet, közben semmit. A t-beli ára $p(t,T)$; $p(T,T) = 1$. Minden fix pénzáramlás ilyen kötvények összegeként írható fel, ezért ezek az „építőkockák”.</p></div>
  <div><b>Diszkontfaktor</b><i>discount factor</i><p>A ma vett $p(0,T)$: ennyit ér ma a T-ben esedékes 1 forint. A hozamgörbe minden információja a $T \mapsto p(0,T)$ függvényben van.</p></div>
  <div><b>Folytonos hozam</b><i>yield, spot rate</i><p>$y(t,T) = -\frac{\ln p(t,T)}{T - t}$: az az állandó, folytonosan számolt kamatláb, amellyel a kötvény ára $p = e^{-y(T-t)}$. A $T \mapsto y(0,T)$ függvény a (zérókupon) hozamgörbe.</p></div>
  <div><b>Határidős (forward) kamat</b><i>instantaneous forward rate</i><p>$f(t,T) = -\partial_T\ln p(t,T)$: az a kamatláb, amelyet ma (t-ben) le lehet kötni egy T-ben induló, végtelenül rövid hitelre. A hozam a határidős kamatok átlaga: $y(t,T) = \frac{1}{T-t}\int_t^T f(t,u)\,du$.</p></div>
  <div><b>Kamattömeg</b><i>cumulative rate</i><p>$\int_0^T f(0,u)\,du = -\ln p(0,T)$: a határidős kamatok összege a lejáratig. A tárgy Excel-sablonja is így számol: a féléves határidős kamatok felét összeadja, és $p(0,T) = e^{-\text{kamattömeg}}$.</p></div>
  <div><b>Rövid kamat</b><i>short rate</i><p>$r(t) = f(t,t)$: a pillanatnyi, „egy éjszakára” szóló kamatláb. A rövid kamat-modellek (Vasicek, CIR) ennek a dinamikáját írják le, és ebből vezetik le az egész hozamgörbét.</p></div>
  <div><b>Bankszámla, numeraire</b><i>money market account</i><p>$B(t) = e^{\int_0^t r(s)\,ds}$: az a befektetés, amely mindig a rövid kamatot kapja. A kockázatsemleges árazásban ez a mértékegység: minden ár B-vel osztva martingál.</p></div>
  <div><b>Kockázatsemleges mérték</b><i>$P^*$, risk-neutral measure</i><p>Az a valószínűségi mérték, amely alatt a B-hez mért árak martingálok. A tárgy $P^*$-gal jelöli. Kamatmodellben a rövid kamat sodrása $P^*$ alatt tartalmazza a kockázati prémiumot (a kockázat piaci árát).</p></div>
  <div><b>Kamatcsere (IRS)</b><i>interest rate swap</i><p>Megállapodás, amelyben az egyik fél fix, a másik változó kamatot fizet ugyanarra a névértékre. A fix kamatot fizető a „payer”, a kapó a „receiver”. A névérték nem cserél gazdát.</p></div>
  <div><b>Par swap ráta</b><i>par swap rate</i><p>Az a fix kamat, amely mellett a swap ma 0-t ér. A piac ezt jegyzi; a hozamgörbe hosszú végét gyakran a swapráták adják.</p></div>
  <div><b>Swaption</b><i>swap option</i><p>Jog (nem kötelezettség) egy kamatcserébe való belépésre egy előre rögzített K fix kamattal. Európai: egyetlen időpontban hívható le; bermudai: több előre rögzített időpontban.</p></div>
  <div><b>Cap, floor</b><i>interest rate cap, floor</i><p>A cap minden kamatperiódusban kifizeti a referenciakamat K feletti részét: a változó kamatú adós így „plafont” vesz a kamatterhére. A floor a K alatti részt fizeti. Egy-egy periódus darabja a caplet, illetve a floorlet.</p></div>
  <div><b>Bázispont, DV01</b><i>basis point, dollar value of 01</i><p>1 bázispont = 0,01 százalékpont. A DV01 (PV01) azt mutatja, mennyit változik egy pozíció értéke, ha a hozamgörbe 1 bázisponttal eltolódik.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Frederick Macaulay 1938-ban vezette be az átlagidőt (duration), Irving Fisher pedig már 1896-ban leírta, hogy a hosszú kamatok a várt rövid kamatok átlagai (várakozási hipotézis). A modern kamatláb-modellezés Oldřich Vasicek 1977-es cikkével kezdődött: ő írta fel először a rövid kamatot átlaghoz visszahúzó diffúzióként, és vezette le belőle arbitrázsmentesen a teljes hozamgörbét. John Cox, Jonathan Ingersoll és Stephen Ross 1985-ben egy általános egyensúlyi modellből kapták a négyzetgyök-diffúziót (CIR), amelyben a kamat nem lehet negatív.</p>
<p>Ezek a modellek a mai hozamgörbét nem tudják pontosan visszaadni. Thomas Ho és Sang-Bin Lee (1986), majd John Hull és Alan White (1990) időfüggő sodrással „illesztette” a modellt a piaci görbéhez; a Hull–White-fa ma is a bermudai swaptionök szabványos árazója. David Heath, Robert Jarrow és Andrew Morton (1992) a teljes határidős görbét modellezte, Alan Brace, Dariusz Gatarek és Marek Musiela (1997) pedig a piacon jegyzett (diszkrét) kamatlábakat (LIBOR-piaci modell). A 2008 utáni válság óta a fedezett (OIS) és a fedezetlen kamatok különválnak, és 2014-től az euróövezetben a negatív kamatok is valósággá váltak; a LIBOR-t 2021–23-ban kockázatmentes egynapos ráták (€STR, SOFR) váltották fel.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Minden egy görbéből jön</strong><p>$p(0,T)$, $y(0,T)$ és $f(0,T)$ ugyanannak az információnak három nézete; bármelyikből a másik kettő kiszámolható. A határidős görbe a „részletes”, a hozamgörbe az „átlagolt” kép.</p></div>
  <div class="tile t2"><strong>A rövid kamat a motor</strong><p>Ha tudjuk, hogyan mozog a rövid kamat a $P^*$ mérték alatt, minden kötvény ára a diszkontált 1 várható értéke. A modell paramétereit a mai görbéhez és az opciós árakhoz illesztjük.</p></div>
  <div class="tile t3"><strong>A változó láb mindig pari</strong><p>Egy változó kamatozású kötvény a kamatfixáláskor pontosan névértéket ér. Ezért a kamatcsere értékét modell nélkül, csak a mai diszkontfaktorokból számolhatjuk; opciót (swaptiont) viszont csak modellel.</p></div>
</div>

<details class="derive"><summary>Levezetés: miért $p(t,T) = \mathbb{E}^*[e^{-\int_t^T r}\mid\mathcal{F}_t]$, és mi köze a határidős kamathoz?</summary>
<p><b>1. Martingál-tulajdonság.</b> Az eszközárazás alaptétele (PFM 4. fejezet) szerint arbitrázsmentes piacon van olyan $P^*$ mérték, amely alatt minden kereskedett eszköz bankszámlához mért ára martingál. A zérókupon-kötvényre: $\frac{p(t,T)}{B(t)} = \mathbb{E}^*\big[\frac{p(T,T)}{B(T)}\mid\mathcal{F}_t\big]$.</p>
<p><b>2. Behelyettesítés.</b> $p(T,T) = 1$ és $B(t)/B(T) = e^{-\int_t^T r(s)\,ds}$, tehát</p>
$$p(t,T) = \mathbb{E}^*\Big[\frac{B(t)}{B(T)}\,\Big|\,\mathcal{F}_t\Big] = \mathbb{E}^*\Big[e^{-\int_t^T r(s)\,ds}\,\Big|\,\mathcal{F}_t\Big]$$
<p><b>3. Határidős kamat mint arbitrázsmentes ár.</b> Ma (t-ben) eladunk egy T-ben lejáró kötvényt, és az árából $\frac{p(t,T)}{p(t,T+h)}$ darab $T+h$-ban lejárót veszünk: ma 0 a pénzmozgás, T-ben $-1$, $T+h$-ban $+\frac{p(t,T)}{p(t,T+h)}$. Ez egy T-ben induló, h hosszú hitel, amelynek kamata (folytonosan számolva)</p>
$$f(t;T,T+h) = \frac{\ln p(t,T) - \ln p(t,T+h)}{h} \;\xrightarrow{h \to 0}\; -\frac{\partial\ln p(t,T)}{\partial T} = f(t,T)$$
<p><b>4. Visszafelé.</b> Integrálva $\ln p(t,T) = -\int_t^T f(t,u)\,du$ (mert $p(t,t) = 1$), tehát $p(t,T) = e^{-\int_t^T f(t,u)\,du}$, és $T \to t$ határesetben $f(t,t) = r(t)$.</p>
</details>

<h3>A keret feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Minden lejáratra létezik likvid zérókupon-kötvény (vagy a görbe egyértelműen előállítható).</b> A valóságban csak néhány kötvény és swap jegyzett; a köztes lejáratokat interpolációval (például szakaszonként állandó határidős kamattal, mint a házi feladatban) pótoljuk. Az interpoláció módja befolyásolja a határidős görbe alakját és a származtatott árakat.</p>
<p><b>2. A piac arbitrázsmentes, ezért létezik $P^*$.</b> Ettől lesz az ár várható érték. Ha az árak arbitrázst engednének, nem lenne olyan mérték, amely alatt minden diszkontált ár martingál.</p>
<p><b>3. Egyetlen kockázatmentes görbével diszkontálunk.</b> 2008 előtt ez természetes volt; ma a fedezett (OIS) görbével diszkontálunk, a változó kamatot pedig a referenciakamat saját görbéjéből becsüljük (többgörbés keret). A tankönyvi modellek egygörbések.</p>
<p><b>4. Nincs partnerkockázat.</b> A swap két fele biztosan teljesít. A valóságban ezt biztosíték (CSA) és központi elszámolás (CCP) közelíti; a maradék kockázatot CVA-val árazzák.</p>
<p><b>5. A rövid kamat egy (vagy kevés) állapotváltozó függvénye.</b> Az egyfaktoros modellekben minden lejárat kamata ugyanattól a véletlen forrástól mozog, így tökéletesen korreláltak. Ez a görbe dőlését és görbületét nem tudja önállóan mozgatni; ezért kellenek a többfaktoros modellek (4. fejezet).</p>
<p><b>6. Folytonos kamatozás és egyszerűsített napszámlálás.</b> A képletek folytonos kamattal, év-tört időkkel dolgoznak. A piacon a kamatokat egyszerű kamatként, különböző napszámlálási konvenciókkal (act/360, 30/360) jegyzik; a pontos árazásnál ezt át kell számolni.</p>
</div>
</section>

<section class="sec" id="c-gorbe">
<h2><span class="num">1</span>A hozamgörbe három arca</h2>
<p>Ugyanazt a görbét háromféleképpen nézhetjük. A diszkontfaktor $p(0,T)$ a lejárattal csökken (pozitív kamatnál). A hozam $y(0,T)$ a 0 és T közötti átlagos kamatláb. A határidős kamat $f(0,T)$ a T-ben induló, nagyon rövid hitel ma rögzíthető kamata: ez a görbe „lokális” információja. A házi feladatban a határidős kamat félévenként állandó, így a diszkontfaktor a kamattömegből adódik.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Diszkontfaktor ↔ hozam</span>$$p(0,T) = e^{-y(0,T)\,T}, \qquad y(0,T) = -\frac{\ln p(0,T)}{T}$$<p>A hozam folytonos kamatozású éves ráta.</p></div>
  <div class="fcard"><span class="flabel">Diszkontfaktor ↔ határidős kamat</span>$$f(0,T) = -\frac{\partial\ln p(0,T)}{\partial T}, \qquad p(0,T) = e^{-\int_0^T f(0,u)\,du}$$<p>A határidős kamat a log-diszkontgörbe meredeksége (előjelet váltva).</p></div>
  <div class="fcard"><span class="flabel">Hozam ↔ határidős kamat</span>$$y(0,T) = \frac{1}{T}\int_0^T f(0,u)\,du, \qquad f(0,T) = y + T\,\frac{\partial y}{\partial T}$$<p>Ha a hozamgörbe emelkedik, a határidős görbe fölötte van; ha esik, alatta.</p></div>
  <div class="fcard"><span class="flabel">Szakaszonként állandó f (házi feladat)</span>$$p(0, t_n) = \exp\Big(-\Delta t\sum_{i=0}^{n-1}f_i\Big), \qquad \Delta t = \tfrac{1}{2}$$<p>A kamattömeg a féléves határidős kamatok összege fél-szeres súllyal.</p></div>
</div>
<div class="viz" id="viz-gorbe"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">2</span>Kockázatsemleges árazás és a rövid kamat</h2>
<p>Egy rövid kamat-modell a $P^*$ mérték alatt adja meg r dinamikáját: $dr = \mu(t, r)\,dt + \sigma(t, r)\,dW^*$. A kötvényár ekkor egy várható érték, $p(t,T) = \mathbb{E}^*[e^{-\int_t^T r}\mid\mathcal{F}_t]$, és mivel r Markov-folyamat, ez csak t-től és $r(t)$-től függ: $p(t,T) = F(t, r(t); T)$. Az F függvény egy parciális differenciálegyenletet old meg (a kötvényárak „Black–Scholes-egyenlete”).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Hozamgörbe-egyenlet (term structure PDE)</span>$$F_t + \mu F_r + \tfrac{1}{2}\sigma^2F_{rr} - rF = 0, \qquad F(T, r) = 1$$<p>Az Itô-formula és a martingál-feltétel adja: $F(t, r(t))/B(t)$ $P^*$-martingál, tehát a dt-s tagja 0.</p></div>
  <div class="fcard"><span class="flabel">Affin modellek</span>$$p(t,T) = e^{A(t,T) - B(t,T)\,r(t)}$$<p>Ha μ és σ² r-ben lineáris (Vasicek, CIR), a megoldás exponenciális-affin, A és B közönséges differenciálegyenletekből (Riccati) jön.</p></div>
  <div class="fcard"><span class="flabel">Jensen és a konvexitás</span>$$p(0,T) = \mathbb{E}^*\big[e^{-\int_0^T r}\big] \gt e^{-\mathbb{E}^*\int_0^T r}$$<p>Az $e^{-x}$ konvex, ezért a kamat ingadozása növeli a kötvény árát, és csökkenti a hosszú hozamokat (konvexitási korrekció).</p></div>
</div>
<details class="derive"><summary>Levezetés: a hozamgörbe-egyenlet és egy egyszerű példa ($dr = \sigma\,dW^*$)</summary>
<p><b>1. Itô-formula.</b> $F = F(t, r)$-re $dF = (F_t + \mu F_r + \tfrac{1}{2}\sigma^2F_{rr})\,dt + \sigma F_r\,dW^*$. A $F/B$ hányados differenciálja $d(F/B) = \frac{1}{B}(dF - rF\,dt)$.</p>
<p><b>2. Martingál-feltétel.</b> $F/B$ martingál $P^*$ alatt, tehát a dt-s tagja eltűnik: $F_t + \mu F_r + \tfrac{1}{2}\sigma^2F_{rr} - rF = 0$, a végfeltétel $F(T, r) = 1$. (Feynman–Kac: a várható érték-képlet és a PDE ugyanazt az F-et adja.)</p>
<p><b>3. Példa: $dr = \sigma\,dW^*$ (Merton, 1973).</b> Ekkor $r(s) = r_0 + \sigma W^*(s)$ és $\int_0^T r\,ds = r_0T + \sigma\int_0^T W^*(s)\,ds$. Az integrál normális, várható értéke 0, szórásnégyzete $\int_0^T\int_0^T\min(s, u)\,ds\,du = T^3/3$. A lognormális várható érték képletével:</p>
$$p(0,T) = \exp\Big(-r_0T + \frac{\sigma^2T^3}{6}\Big), \qquad y(0,T) = r_0 - \frac{\sigma^2T^2}{6}$$
<p><b>4. Tanulság.</b> A hozamgörbe ebben a modellben lefelé hajlik, pusztán a volatilitás miatt (konvexitás), és nagy T-re negatív is lehet: ezért kell az átlaghoz visszahúzás (Vasicek), amely korlátozza a hosszú távú szórást.</p>
</details>
<div class="viz" id="viz-mc"></div>
</section>

<section class="sec" id="c-swap">
<h2><span class="num">3</span>A kamatcsere (IRS) értékelése</h2>
<p>A payer swapban a $T_1 \lt \dots \lt T_n$ fizetési napokon fix K kamatot fizetünk (az évtöredék $\tau_k = T_k - T_{k-1}$), és a periódus elején rögzített változó kamatot kapjuk. A változó láb értékét egy egyszerű replikáció adja: a T₀-ban befektetett 1 egységet periódusonként a változó kamaton görgetjük, és $T_n$-ben visszakapjuk az 1-et. A kamatok ennek a stratégiának a hozamai, tehát a változó láb ma $p(0,T_0) - p(0,T_n)$-t ér.</p>
<div class="deal" data-deal="irs"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Változó láb</span>$$V_{\text{vált}}(0) = p(0,T_0) - p(0,T_n)$$<p>Modell nélkül, csak a mai görbéből. Kezdő swapnál ($T_0 = 0$) $1 - p(0,T_n)$.</p></div>
  <div class="fcard"><span class="flabel">Fix láb, annuitás</span>$$V_{\text{fix}}(0) = K\sum_{k=1}^{n}\tau_k\,p(0,T_k) = K \cdot A(0)$$<p>Az $A(0) = \sum\tau_kp(0,T_k)$ annuitás (PVBP): 1 egységnyi fix kamat jelenértéke.</p></div>
  <div class="fcard"><span class="flabel">Payer swap és par ráta</span>$$V_{\text{payer}} = p(0,T_0) - p(0,T_n) - K\,A(0), \qquad S(0) = \frac{p(0,T_0) - p(0,T_n)}{A(0)}$$<p>A swap $K = S$ mellett ér 0-t. Ha a kamatok emelkednek, S nő, és a payer swap értéke pozitív lesz.</p></div>
  <div class="fcard"><span class="flabel">A házi feladat jelölésével</span>$$\mathrm{IRS}(t) = 1 - p(t, 7) - K\sum_{T_k \gt t}p(t, T_k)$$<p>Éves fix kifizetés ($\tau_k = 1$), a csere a lehíváskor indul és 7 évnél ér véget.</p></div>
</div>
<div class="deal" data-deal="irscf"></div>
<div class="viz" id="viz-swap"></div>
</section>

<section class="sec" id="c-swaption">
<h2><span class="num">4</span>Swaption és cap: itt kell a modell</h2>
<p>A payer swaption jog arra, hogy $T_0$-ban beléphessünk egy K fix kamatú payer swapba. Lehívásakor a swap értéke $A(T_0)\,(S(T_0) - K)$, ezért a kifizetés $A(T_0)\,(S(T_0) - K)^+$: egy opció a jövőbeli swaprátára. Az ára már attól függ, mennyire ingadozik a kamat, vagyis modell kell hozzá. A piacon a Black-féle (lognormális) vagy a Bachelier-féle (normális) képlettel jegyzik, implikált volatilitásban; a bermudai swaptionhöz (több lehívási nap) rövid kamat-modell és fa kell (5. fejezet).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Európai payer swaption kifizetése</span>$$X(T_0) = A(T_0)\big(S(T_0) - K\big)^+ = \Big(1 - p(T_0,T_n) - K\sum_k\tau_kp(T_0,T_k)\Big)^+$$<p>Ugyanez: egy put opció egy K kuponú, 1 névértékű kuponos kötvényre, 1 kötési árral.</p></div>
  <div class="fcard"><span class="flabel">Bermudai swaption</span>$$V(t) = \max\Big(\mathrm{IRS}(t),\ \mathbb{E}^*\big[e^{-\int_t^{t'}r}V(t')\mid\mathcal{F}_t\big]\Big)$$<p>Minden lehívási napon összevetjük az azonnali lehívást a várakozással: ez az amerikai opció optimális megállása (PFM 3. fejezet) a kamatfán.</p></div>
  <div class="fcard"><span class="flabel">Cap = caplet-ek összege</span>$$\text{caplet}_k = \tau_k\,p(0,T_k)\,\mathbb{E}^{T_k}\big[(L_k - K)^+\big]$$<p>Minden caplet egy opció a periódus $L_k$ referenciakamatára. Ekvivalensen egy put a zérókupon-kötvényre, ezért affin modellekben zárt képlete van.</p></div>
</div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>Hogyan köttetik egy kamatcsere?</h2>
<ol class="steps">
  <li><span class="who">Vállalat</span><b>Kockázat azonosítása.</b> Változó kamatozású hitele van, és nem akarja, hogy egy kamatemelés megemelje a terheit. Elhatározza, hogy a kamatot 7 évre fixálja.</li>
  <li><span class="who">Vállalat, bank</span><b>Keretszerződés.</b> A felek ISDA-keretszerződést (Magyarországon gyakran a bank saját keretszerződését) és biztosítéki megállapodást (CSA) kötnek: ez rögzíti a nettósítást, a nemteljesítés eseteit és a fedezetkezelést.</li>
  <li><span class="who">Bank</span><b>Árajánlat.</b> Az árjegyző a mai swapgörbéből kiszámolja a par swap rátát, és hozzáteszi a felárát (partnerkockázat, tőkeköltség). Például: „7 éves payer swap: 4,30%”.</li>
  <li><span class="who">Vállalat, bank</span><b>Kötés és visszaigazolás.</b> Telefonon vagy elektronikus platformon megkötik az ügyletet; a bank írásos visszaigazolást (confirmation) küld a névértékkel, a fix kamattal, a referenciakamattal, a fizetési napokkal és a napszámlálással.</li>
  <li><span class="who">Bank, CCP</span><b>Elszámolás.</b> Bankközi ügyleteknél a swapot központi szerződő fél (például az LCH) számolja el; a felek napi változó letétet fizetnek a piaci érték változása szerint.</li>
  <li><span class="who">Kalkulációs ügynök</span><b>Kamatfixálás és fizetés.</b> A BUBOR-t minden periódus elején rögzítik, az €STR-t a periódus napjaiból számolják össze a végére; a fizetési napon a két láb különbségét egy összegben, nettósítva fizetik meg.</li>
  <li><span class="who">Bank</span><b>Fedezés és lezárás.</b> Az árjegyző a kamatkockázatot más swapokkal vagy állampapír-határidős ügyletekkel fedezi. Lejárat előtt a swap a piaci értékén (a fenti képlettel) visszavásárolható vagy átruházható.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A hozam és a határidős kamat ugyanaz.</b><p class="ok">✓ A hozam a 0 és T közötti határidős kamatok átlaga; a határidős kamat a T-beli lokális érték. Emelkedő görbénél a határidős kamat a hozam fölött van.</p></div>
  <div class="bad"><b>✗ A kötvényár a várható rövid kamattal diszkontált 1.</b><p class="ok">✓ $\mathbb{E}^*[e^{-\int r}] \ne e^{-\mathbb{E}^*\int r}$: a konvexitás miatt az ár nagyobb. Ráadásul $P^*$ alatt kell számolni, nem a valós mérték alatt.</p></div>
  <div class="bad"><b>✗ A kamatcsere értékeléséhez kamatmodell kell.</b><p class="ok">✓ A swap lineáris: értéke csak a mai diszkontfaktoroktól függ. Modell az opciós termékekhez (swaption, cap) kell.</p></div>
  <div class="bad"><b>✗ A payer swap a fix kamatot kapja.</b><p class="ok">✓ A payer fizeti a fixet és kapja a változót; kamatemelkedéskor nyer.</p></div>
  <div class="bad"><b>✗ A swapban a névértéket is kicserélik.</b><p class="ok">✓ Kamatcserében csak a kamatok mozognak. A devizacserében (cross-currency swap) cserélik a tőkét is.</p></div>
  <div class="bad"><b>✗ A határidős kamat a jövőbeli rövid kamat legjobb előrejelzése.</b><p class="ok">✓ $f(0,T)$ a T-forward mérték szerinti várható érték (ez a $P^*$ szerintitől is különbözik), nem a valós várakozás: kockázati prémiumot és konvexitási hatást is tartalmaz.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Írd fel a kapcsolatot $p(0,T)$, $y(0,T)$ és $f(0,T)$ között!</summary>
<div class="ans">$p = e^{-yT}$, $f = -\partial_T\ln p$, $p = e^{-\int_0^Tf}$, $y = \frac{1}{T}\int_0^Tf$, $f = y + Ty'$.</div></details>
<details><summary>Vezesd le, hogy $p(t,T) = \mathbb{E}^*[e^{-\int_t^Tr}\mid\mathcal{F}_t]$!</summary>
<div class="ans">$p(t,T)/B(t)$ $P^*$-martingál, $p(T,T) = 1$, tehát $p(t,T) = B(t)\,\mathbb{E}^*[1/B(T)\mid\mathcal{F}_t] = \mathbb{E}^*[e^{-\int_t^Tr}\mid\mathcal{F}_t]$.</div></details>
<details><summary>Milyen PDE-t old meg egy Markov rövid kamat-modellben a kötvényár?</summary>
<div class="ans">$F_t + \mu F_r + \frac{1}{2}\sigma^2F_{rr} - rF = 0$, $F(T, r) = 1$, ahol $dr = \mu\,dt + \sigma\,dW^*$.</div></details>
<details><summary>Számold ki a kötvényárat és a hozamot a $dr = \sigma\,dW^*$ modellben!</summary>
<div class="ans">$\int_0^Tr \sim N(r_0T, \sigma^2T^3/3)$, tehát $p = e^{-r_0T + \sigma^2T^3/6}$, $y = r_0 - \sigma^2T^2/6$.</div></details>
<details><summary>Miért ér a változó láb $p(0,T_0) - p(0,T_n)$-t?</summary>
<div class="ans">T₀-ban 1-et befektetve a változó kamaton, periódusonként kifizetve a kamatot, $T_n$-ben visszakapjuk az 1-et. Ennek ma $p(0,T_0)$ az ára, a végén kapott 1 ma $p(0,T_n)$-t ér; a különbség a kamatok jelenértéke.</div></details>
<details><summary>Mi a par swap ráta, és hogyan számoljuk?</summary>
<div class="ans">Az a K, amelynél a swap ma 0-t ér: $S = \frac{p(0,T_0) - p(0,T_n)}{\sum_k\tau_kp(0,T_k)}$.</div></details>
<details><summary>Mi egy payer swaption kifizetése, és miért kell hozzá kamatmodell?</summary>
<div class="ans">$A(T_0)(S(T_0) - K)^+$, ahol $A$ az annuitás. Nemlineáris (opciós) kifizetés, ezért az értéke a kamatok eloszlásától, főleg a volatilitástól függ, nem csak a mai görbétől.</div></details>
<details><summary>Miben különbözik az európai és a bermudai swaption?</summary>
<div class="ans">Az európai egy napon hívható le, a bermudai több előre rögzített napon (például évente). A bermudait visszafelé indukcióval árazzuk egy kamatfán, minden lehívási napon a $\max(\text{lehívás}, \text{várakozás})$ szabállyal.</div></details>
</div>
</section>
`;

  // ---------- 1. Hozamgörbe ----------
  function vizGorbe(root) {
    const f = frame(root, 'A hozamgörbe három nézete', 'A házi feladat féléves határidős görbéje (lépcsős, kék), a belőle számolt folytonos hozam (rózsaszín) és a diszkontfaktor (jobb oldalon). A görbét eltolhatod és megdöntheted; a kiválasztott T lejáratra lent lépésenként kiszámoljuk a kamattömeget, a diszkontfaktort és a hozamot.');
    const sSh = slider(f.ctr, { label: 'Párhuzamos eltolás', min: -0.03, max: 0.03, step: 0.0025, value: 0, format: v => (v >= 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    const sTi = slider(f.ctr, { label: 'Dőlés (7 év alatt)', min: -0.03, max: 0.03, step: 0.0025, value: 0, format: v => (v >= 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    const sT = slider(f.ctr, { label: 'Vizsgált lejárat T (év)', min: 0.5, max: 7.5, step: 0.5, value: 3, format: n1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const fw = curveF(sSh.value, sTi.value), T = sT.value;
      const step = []; fw.forEach((v, i) => { step.push([i * DT, v], [(i + 1) * DT, v]); });
      const ys = []; for (let t = 0.05; t <= 7.5001; t += 0.05) ys.push([t, intF(fw, t) / t]);
      const all = fw.concat(ys.map(p => p[1])), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.25 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 'lejárat (év)', format: n0, ticks: 8 }, y: { domain: [lo - pad, hi + pad], label: 'kamatláb', format: p2 },
        legend: [{ label: 'f(0, t) határidős', color: C1 }, { label: 'y(0, t) hozam', color: C2 }, { label: 'T', color: C4 }],
        series: [{ type: 'line', data: step, color: C1, width: 2.2 }, { type: 'line', data: ys, color: C2, width: 2.4 }, { type: 'vline', value: T, color: C4, dash: '4 4' }, { type: 'points', data: [[T, intF(fw, T) / T]], color: C4, r: 5 }],
        tooltip: p => `t = ${n2(p[0])}: ${p2(p[1])}` });
      const ds = []; for (let t = 0; t <= 7.5001; t += 0.05) ds.push([t, discount(fw, t)]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 'lejárat (év)', format: n0, ticks: 8 }, y: { domain: [Math.min(...ds.map(p => p[1])) * 0.97, 1.01], label: 'p(0, t)', format: n2 },
        legend: [{ label: 'diszkontfaktor', color: C3 }, { label: 'p(0, T)', color: C4 }],
        series: [{ type: 'line', data: ds, color: C3, width: 2.4 }, { type: 'points', data: [[T, discount(fw, T)]], color: C4, r: 6 }], tooltip: p => `t = ${n2(p[0])}: ${n4(p[1])}` });
      const n = Math.round(T / DT), cum = intF(fw, T), P = Math.exp(-cum), y = cum / T, fT = fw[Math.min(n, fw.length - 1)];
      f.out.innerHTML = `<span>kamattömeg = <b>${n4(cum)}</b></span><span>p(0, ${n1(T)}) = <b>${n4(P)}</b></span><span>y(0, ${n1(T)}) = <b>${p3(y)}</b></span><span>f(0, ${n1(T)}) = <b>${p2(fT)}</b></span>`;
      const terms = fw.slice(0, n).map(v => F(v * 100, 2)).slice(0, 6).join(' + ') + (n > 6 ? ' + \\dots' : '');
      explain(f.calc, null, [
        [`A kamattömeg: a 0 és T = ${n1(T)} közötti ${n} darab féléves határidős kamat összege, fél-szeres súllyal (százalékban írva a tagokat):`, String.raw`\int_0^{${F(T, 1)}}f(0,u)\,du = 0{,}5\cdot\frac{${terms}}{100} = ${F(cum, 5)}`],
        ['A diszkontfaktor: a kamattömeg ellentettjének exponenciálisa.', String.raw`p(0, ${F(T, 1)}) = e^{-${F(cum, 5)}} = ${F(P, 5)}`],
        ['A hozam: a kamattömeg osztva a futamidővel (a határidős kamatok átlaga).', String.raw`y(0, ${F(T, 1)}) = \frac{${F(cum, 5)}}{${F(T, 1)}} = ${pTex(y, 3)}`],
        [`A T-ben induló féléves szakasz határidős kamata ${p2(fT)}. ${fT > y ? 'Ez a hozam fölött van: a görbe itt emelkedik (a következő szakaszok átlaga felfelé húzza a hozamot).' : 'Ez a hozam alatt van: a görbe itt lefelé húzza a hozamot.'}`, String.raw`f(0,T) = y + T\,\partial_Ty \;\Rightarrow\; \partial_Ty \approx \frac{${pr((fT - y) * 100, 3)}\%}{${F(T, 1)}}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Monte Carlo: p = E[exp(−∫r)] ----------
  function vizMC(root) {
    const f = frame(root, 'A kötvényár mint várható érték: Jensen és a konvexitás', 'A legegyszerűbb modell: dr = σ dW* (sodrás nélkül). Bal oldalon 40 rövid kamat-pálya, jobb oldalon 4000 pálya diszkonttényezőjének, e^(−∫r)-nek az eloszlása. A kötvényár ezek átlaga, ami a konvexitás miatt nagyobb, mint a várható kamattal diszkontált 1.');
    const sR = slider(f.ctr, { label: 'Kezdő rövid kamat r₀', min: 0, max: 0.08, step: 0.005, value: 0.045, format: p1 }, upd);
    const sS = slider(f.ctr, { label: 'Kamatvolatilitás σ', min: 0.002, max: 0.03, step: 0.001, value: 0.01, format: v => n1(v * 10000) + ' bp' }, upd);
    const sT = slider(f.ctr, { label: 'Lejárat T (év)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    let seed = 3; actionButton(f, 'Új szimuláció', () => { seed++; upd(); });
    const [L, R] = twin(f);
    function upd() {
      const r0 = sR.value, sig = sS.value, T = sT.value, M = 4000, steps = Math.max(40, T * 12), dt = T / steps, g = rng(500 + seed * 101);
      const paths = [], D = new Float64Array(M);
      for (let m = 0; m < M; m++) { let r = r0, I = 0; const pth = m < 40 ? [[0, r]] : null;
        for (let i = 0; i < steps; i++) { const r1 = r + sig * Math.sqrt(dt) * normal(g); I += 0.5 * (r + r1) * dt; r = r1; if (pth && (i + 1) % Math.ceil(steps / 60) === 0) pth.push([(i + 1) * dt, r]); }
        D[m] = Math.exp(-I); if (pth) paths.push(pth); }
      const mean = D.reduce((a, b) => a + b, 0) / M, sd = Math.sqrt(D.reduce((a, b) => a + (b - mean) ** 2, 0) / M), se = sd / Math.sqrt(M);
      const exact = Math.exp(-r0 * T + sig * sig * T ** 3 / 6), naive = Math.exp(-r0 * T);
      const allr = paths.flatMap(p => p.map(q => q[1])), rlo = Math.min(...allr, 0), rhi = Math.max(...allr);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't (év)', format: n0, ticks: 5 }, y: { domain: [rlo - 0.005, rhi + 0.005], label: 'r(t)', format: p0 },
        legend: [{ label: 'r(t) pályák', color: C1 }, { label: 'r₀', color: C4 }, { label: '0%', color: MUTED }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 45), width: 1, hover: false })).concat([{ type: 'hline', value: r0, color: C4, dash: '4 4' }, { type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }]),
        tooltip: p => `t = ${n1(p[0])}: ${p2(p[1])}` });
      const lo = Math.min(...D), hi = Math.max(...D), nb = 40, w = (hi - lo) / nb || 1e-6, cnt = new Array(nb).fill(0); D.forEach(v => { cnt[Math.min(nb - 1, Math.floor((v - lo) / w))]++; });
      const bars = cnt.map((c, i) => ({ type: 'segment', from: [lo + (i + 0.5) * w, 0], to: [lo + (i + 0.5) * w, c / (M * w)], color: fade(C3, 75), width: Math.max(2, 300 / nb - 2) }));
      const ymax = Math.max(...cnt) / (M * w) * 1.1;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo - w, hi + w], label: 'e^(−∫r) diszkonttényező', format: n2, ticks: 5 }, y: { domain: [0, ymax], label: 'sűrűség', format: n0 },
        legend: [{ label: 'átlag = p(0, T)', color: C2 }, { label: 'e^(−r₀T)', color: C4 }],
        series: bars.concat([{ type: 'vline', value: mean, color: C2, width: 2 }, { type: 'vline', value: naive, color: C4, dash: '4 4' }]), tooltip: p => `${n3(p[0])}` });
      f.out.innerHTML = `<span>MC ár: <b>${n4(mean)}</b> ± ${n4(1.96 * se)}</span><span>pontos: <b>${n4(exact)}</b></span><span>e^(−r₀T) = ${n4(naive)}</span><span>y(0, T) = <b>${p3(-Math.log(exact) / T)}</b></span>`;
      explain(f.calc, null, [
        ['A kamatintegrál normális eloszlású: a várható értéke \\(r_0T\\), a szórásnégyzete \\(\\sigma^2T^3/3\\) (a Wiener-folyamat integráljának kovarianciájából).', String.raw`\int_0^T r\,ds \sim N\Big(${F(r0 * T, 4)},\ ${F(sig * sig * T ** 3 / 3, 6)}\Big)`],
        ['A lognormális várható érték képlete adja a kötvényárat:', String.raw`p(0,T) = \mathbb{E}^*\big[e^{-\int_0^T r}\big] = e^{-r_0T + \sigma^2T^3/6} = e^{-${F(r0 * T, 4)} + ${F(sig * sig * T ** 3 / 6, 5)}} = ${F(exact, 5)}`],
        [`A szimulált átlag (${n4(mean)}) ezt adja vissza a Monte Carlo-hibán belül. A várható kamattal diszkontált 1 ennél kisebb: a különbség a konvexitás (Jensen-egyenlőtlenség).`, String.raw`e^{-r_0T} = ${F(naive, 5)} \lt ${F(exact, 5)}, \qquad \frac{p(0,T)}{e^{-r_0T}} = e^{\sigma^2T^3/6} = ${F(exact / naive, 4)}`],
        [`A hozam a konvexitás miatt a kezdő kamat alatt van, és a lejárattal négyzetesen csökken. ${-Math.log(exact) / T < 0 ? 'Itt már negatív is: ez a modell hibája, mert a szórás korlátlanul nő.' : 'Nagy σ és T mellett negatív is lehetne: ezért kell az átlaghoz visszahúzás.'}`, String.raw`y(0,T) = r_0 - \frac{\sigma^2T^2}{6} = ${pTex(r0, 2)} - ${pTex(sig * sig * T * T / 6, 3)} = ${pTex(-Math.log(exact) / T, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Kamatcsere ----------
  function vizSwap(root) {
    const f = frame(root, 'A payer swap értéke és a par swap ráta', 'A házi feladat görbéjén egy T₀-ban induló, Tₙ-ig tartó, évente fix kamatot fizető payer swap (100-as névérték). Bal oldalon a fix láb kifizetéseinek jelenértéke évenként (oszlopok) és a változó láb egészben; jobb oldalon a swap értéke a fix kamat függvényében: ahol 0-t metsz, ott a par ráta.');
    const sK = slider(f.ctr, { label: 'Fix kamat K', min: 0.03, max: 0.06, step: 0.0005, value: 0.043, format: p2 }, upd);
    const sT0 = slider(f.ctr, { label: 'Kezdés T₀ (év)', min: 0, max: 5, step: 1, value: 2, format: n0 }, upd);
    const sTn = slider(f.ctr, { label: 'Lejárat Tₙ (év)', min: 1, max: 7, step: 1, value: 7, format: n0 }, upd);
    const sSh = slider(f.ctr, { label: 'Görbe eltolása', min: -0.02, max: 0.02, step: 0.0025, value: 0, format: v => (v >= 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    const [L, R] = twin(f);
    function upd() {
      let T0 = sT0.value, Tn = sTn.value; if (Tn <= T0) { Tn = Math.min(7, T0 + 1); sTn.value = Tn; }
      const fw = curveF(sSh.value, 0), K = sK.value, Ts = []; for (let t = T0 + 1; t <= Tn; t++) Ts.push(t);
      const Ps = Ts.map(t => discount(fw, t)), A = Ps.reduce((a, b) => a + b, 0), P0 = discount(fw, T0), Pn = discount(fw, Tn), fl = P0 - Pn, S = fl / A, V = 100 * (fl - K * A);
      const bars = Ts.map((t, i) => ({ type: 'segment', from: [t, 0], to: [t, 100 * K * Ps[i]], color: C2, width: 22 }));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [T0 - 0.2, 7.6], label: 'fizetési nap (év)', format: n0, ticks: 8 }, y: { domain: [0, Math.max(100 * K * 1.25, 1)], label: 'jelenérték (100-as névérték)', format: n1 },
        legend: [{ label: 'fix kifizetések jelenértéke (a változó láb összege lent)', color: C2 }],
        series: bars.concat([{ type: 'points', data: Ts.map((t, i) => [t, 100 * K * Ps[i]]), color: C2, r: 3 }]), tooltip: p => `${n0(p[0])}. év: ${n3(p[1])}` });
      const ks = []; for (let k = 0.02; k <= 0.0701; k += 0.001) ks.push([k, 100 * (fl - k * A)]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0.02, 0.07], label: 'fix kamat K', format: p0, ticks: 6 }, y: { domain: [Math.min(...ks.map(p => p[1])) - 1, Math.max(...ks.map(p => p[1])) + 1], label: 'payer swap értéke', format: n0 },
        legend: [{ label: 'V(K)', color: C1 }, { label: 'par ráta S', color: C4 }, { label: 'választott K', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: ks, color: C1, width: 2.4 }, { type: 'vline', value: S, color: C4, dash: '4 4' }, { type: 'points', data: [[K, V]], color: C2, r: 6 }],
        tooltip: p => `K = ${p2(p[0])}: ${n2(p[1])}` });
      f.out.innerHTML = `<span>annuitás A = <b>${n4(A)}</b></span><span>változó láb = <b>${n2(100 * fl)}</b></span><span>par ráta S = <b>${p3(S)}</b></span><span>payer érték = <b>${n3(V)}</b></span>`;
      explain(f.calc, null, [
        [`A diszkontfaktorok a fizetési napokra (${Ts.join(', ')}. év) és az annuitás (évente τ = 1):`, String.raw`A = \sum_{k}p(0,T_k) = ${Ps.map(p => F(p, 4)).join(' + ')} = ${F(A, 4)}`],
        [`A változó láb: a T₀ = ${T0}-ban befektetett 1 egység a változó kamaton görgetve, Tₙ = ${Tn}-ben visszafizetve.`, String.raw`V_{\text{vált}} = p(0,${T0}) - p(0,${Tn}) = ${F(P0, 4)} - ${F(Pn, 4)} = ${F(fl, 4)}`],
        ['A par swap ráta: amelyik fix kamatnál a két láb egyenlő.', String.raw`S = \frac{${F(fl, 4)}}{${F(A, 4)}} = ${pTex(S, 3)}`],
        [`A payer swap értéke K = ${p2(K)} mellett, 100-as névértékre. ${V > 0 ? 'Pozitív: a piaci par ráta a rögzített fix kamat fölött van, a fix fizető jól járt.' : 'Negatív: a rögzített fix kamat a piaci par ráta fölött van, a fix fizető többet fizet, mint ami ma piaci lenne.'}`, String.raw`V = 100\,\big(${F(fl, 4)} - ${F(K, 4)}\cdot ${F(A, 4)}\big) = 100\cdot A\,(S - K) = ${F(V, 3)}`],
      ]);
    }
    upd();
  }

  KT.topics['kamat/alapok'] = {
    glossary: {
      defs: {
        p: ['p(t, T)', 'A T-ben 1-et fizető zérókupon-kötvény ára t-ben; p(T, T) = 1.'], y: ['y(t, T)', 'Folytonos hozam: −ln p(t, T)/(T − t).'], f: ['f(t, T)', 'Határidős (forward) kamat: −∂ ln p(t, T)/∂T.'],
        r: ['r(t)', 'Rövid kamat: f(t, t), a pillanatnyi kamatláb.'], B: ['B(t)', 'Bankszámla: e^{∫₀ᵗ r(s) ds}; a kockázatsemleges árazás numeraire-je.'], Est: ['𝔼*', 'Várható érték a P* kockázatsemleges mérték alatt.'], Pst: ['P*', 'Kockázatsemleges mérték: alatta a B-vel osztott árak martingálok.'],
        F: ['F(t, r)', 'A kötvényár mint az idő és a rövid kamat függvénye (Markov-modellben).'], mu: ['μ(t, r)', 'A rövid kamat sodrása P* alatt.'], sig: ['σ', 'A rövid kamat volatilitása.'], W: ['W*', 'Wiener-folyamat a P* mérték alatt.'],
        AB: ['A(t, T), B(t, T)', 'Affin modellben a kötvényár exponensének együtthatói: p = e^{A − B·r}.'], Ann: ['A(t)', 'Annuitás: Σ τₖ p(t, Tₖ), egységnyi fix kamat jelenértéke.'], S: ['S(t)', 'Par swap ráta: az a fix kamat, amelynél a swap értéke 0.'],
        K: ['K', 'Fix kamat a swapban, illetve a swaption kötési kamatlába.'], tau: ['τₖ', 'Évtöredék: Tₖ − Tₖ₋₁.'], Tk: ['Tₖ', 'Fizetési napok; T₀ a swap kezdete, Tₙ a vége.'], L: ['Lₖ', 'A k-adik periódus (egyszerű) referenciakamata.'], Ft: ['𝓕ₜ', 'A t-ig elérhető információ.'], X: ['X(T₀)', 'A swaption kifizetése a lehíváskor.'], V: ['V', 'Érték (swap vagy opció).'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])p\((?:t|0|T|T_0|T_[0-9kn]),\s*(?:T|t|T_[0-9kn]|T_n|T\+h|[0-9]+)\)`, 'p'], [String.raw`(?<![A-Za-z\\{_])p(?=\s*=\s*e)`, 'p'], [String.raw`(?<![A-Za-z\\{_])y\((?:t|0),\s*T\)`, 'y'], [String.raw`(?<![A-Za-z\\{_])f\((?:t|0),\s*(?:T|t|u)\)`, 'f'],
        [String.raw`(?<![A-Za-z\\{_])r\((?:t|s)\)`, 'r'], [String.raw`(?<![A-Za-z\\{_])r_0`, 'r'], [String.raw`(?<![A-Za-z\\{_])B\((?:t|T)\)`, 'B'], [String.raw`\\mathbb\{E\}\^\{?\*\}?`, 'Est'], [String.raw`P\^\{?\*\}?`, 'Pst'], [String.raw`W\^\{?\*\}?`, 'W'],
        [String.raw`\\mathcal\{F\}_t`, 'Ft'], [String.raw`(?<![A-Za-z\\{_])F\(t,\s*r(?:\(t\))?(?:;\s*T)?\)`, 'F'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])A\((?:t,T|0|T_0)\)`, 'Ann'],
        [String.raw`(?<![A-Za-z\\{_])S\((?:0|T_0|t)\)`, 'S'], [String.raw`\\tau_k`, 'tau'], [String.raw`(?<![A-Za-z\\{_])L_k`, 'L'],
      ],
      terms: [
        ['zérókupon', 'Zérókupon-kötvény', 'Lejáratkor 1-et fizető, közben kamatot nem fizető kötvény.'], ['diszkontfaktor', 'Diszkontfaktor', 'p(0, T): a T-ben esedékes 1 egység mai értéke.'], ['határidős kamat', 'Határidős (forward) kamat', 'A ma rögzíthető, jövőben induló hitel kamata.'],
        ['rövid kamat', 'Rövid kamat', 'A pillanatnyi kamatláb, r(t) = f(t, t).'], ['kamattömeg', 'Kamattömeg', 'A határidős kamat integrálja: −ln p(0, T).'], ['hozamgörbe', 'Hozamgörbe', 'A zérókupon-hozam a lejárat függvényében.'],
        ['bankszámla', 'Bankszámla (money market account)', 'A rövid kamaton folyamatosan kamatozó befektetés.'], ['kockázatsemleges', 'Kockázatsemleges mérték', 'Alatta a bankszámlához mért árak martingálok.'], ['kamatcsere', 'Kamatcsere (IRS)', 'Fix és változó kamat cseréje ugyanarra a névértékre.'],
        ['par swap', 'Par swap ráta', 'Az a fix kamat, amelynél a swap értéke 0.'], ['annuitás', 'Annuitás (PVBP)', 'Egységnyi fix kamat jelenértéke a swap fizetési napjain.'], ['swaption', 'Swaption', 'Opció egy kamatcserébe való belépésre.'],
        ['bermudai', 'Bermudai opció', 'Több előre rögzített napon lehívható opció (az európai és az amerikai között).'], ['caplet', 'Caplet', 'Egy periódusra szóló opció a referenciakamat K feletti részére.'], ['konvexitás', 'Konvexitás', 'A kötvényár kamat szerinti görbülete; a Jensen-egyenlőtlenség miatt a volatilitás növeli az árat.'],
        ['Jensen', 'Jensen-egyenlőtlenség', 'Konvex g-re 𝔼[g(X)] ≥ g(𝔼X).'], ['bázispont', 'Bázispont', '0,01 százalékpont.'], ['DV01', 'DV01 (PV01)', 'Értékváltozás 1 bázispontos görbeeltolásra.'], ['ISDA', 'ISDA-keretszerződés', 'A tőzsdén kívüli származékos ügyletek szabványos keretszerződése.'],
        ['CSA', 'CSA (Credit Support Annex)', 'Az ISDA biztosítéki melléklete: a fedezet (letét) cseréjének szabályai.'], ['központi szerződő', 'Központi szerződő fél (CCP)', 'Az ügylet két fele közé lépő elszámolóház, amely garantálja a teljesítést.'],
        ['payer', 'Payer swap', 'A fix kamatot fizető, változót kapó oldal.'], ['receiver', 'Receiver swap', 'A fix kamatot kapó, változót fizető oldal.'], ['Feynman–Kac', 'Feynman–Kac-tétel', 'A várható érték-képlet és a parabolikus PDE megoldásának azonossága.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizGorbe(c.querySelector('#viz-gorbe')); vizMC(c.querySelector('#viz-mc')); vizSwap(c.querySelector('#viz-swap'));
      wireJumps(c);
    },
  };
})();
