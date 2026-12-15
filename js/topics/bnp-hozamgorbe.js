/* BNP · Hozamgörbe: spot és forward hozamok, diszkontfaktorok, hozamgörbe-elméletek, piaci hatékonyság
   Források: BNP gyakorló feladatsor „hozamok”, tárgykiírás (Száz: AKE), 3. gyakorlat. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), n4 = num(4);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const mini = (A, B, edges, note) => ({ w: 440, h: 175, minScale: 0.6, nodes: { A: party(62, 72, A[0], A[1], A[2], 104), B: party(378, 72, B[0], B[1], B[2], 104) }, edges, notes: [{ x: 220, y: 162, text: note }] });
  const DEALS = {
    'fwd-repl': { type: 'cf', n: 2, w: 720, rowH: 150, left: 170, rows: [
      { name: '2 éves hitel', sub: '5% évente', flows: [{ t: 0, v: 100, text: '+100' }, { t: 2, v: -110.25, text: '−110,25' }] },
      { name: '1 éves betét', sub: '4%', flows: [{ t: 0, v: -100, text: '−100' }, { t: 1, v: 104, text: '+104' }] },
      { name: 'Együtt', sub: 'forward hitel', flows: [{ t: 1, v: 104, text: '+104', color: 'c4' }, { t: 2, v: -110.25, text: '−110,25' }] }],
      ticks: ['ma', '1 év', '2 év'], caption: 'Ma a két ügylet nettó pénzmozgása nulla, mégis rögzítettünk egy egy év múlva induló, egyéves hitelt 6,01%-os kamattal: 104 · 1,0601 = 110,25.' },
    'fra-0': mini(['Cég', 'hitelt vesz fel', 'me'], ['Bank', '', 'bank'], [{ from: 'A', to: 'B', label: 'rögzített kamat: 6,01%', color: 'muted', dash: '4 4', both: true, side: 1, off: 22 }], 'ma: megállapodás, pénz nem mozog'),
    'fra-1': mini(['Cég', '', 'me'], ['Bank', '', 'bank'], [{ from: 'B', to: 'A', label: 'ha BUBOR > 6,01%: különbözet', color: 'c3', lane: 1 }, { from: 'A', to: 'B', label: 'ha BUBOR < 6,01%: különbözet', color: 'c2', lane: 1 }], '1 év múlva: csak a különbözet, diszkontálva'),
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Kamatlábak</p>
  <h1>Hozamgörbe: mennyit ér a pénz különböző futamidőkre</h1>
  <p class="hero-lead">A spot görbe az átlagos, a forward görbe a határhozamot mutatja. Ha az egyiket ismerjük, a másik kiszámolható, és a kettő alakja sokat elárul a piac várakozásairól.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{f_{t_1,t_2}} = \frac{t_2\,\htmlClass{c-prem}{r_{t_2}} - t_1\,\htmlClass{c-prem}{r_{t_1}}}{t_2 - t_1}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>forward (határ-) loghozam</span><span><i class="c-prem-bg"></i>spot (átlagos) loghozamok</span></div>
  </div>
  <ol class="story">
    <li><a href="#hg-spot"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 30 30, 60 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>1. Spot görbe</b><span>Elemi kötvények hozamai</span></a></li>
    <li><a href="#hg-forward"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 30 30, 60 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 50 C 24 22, 50 10, 112 12" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>2. Forward görbe</b><span>A jövőbeli időszakok kamata</span></a></li>
    <li><a href="#hg-alak"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 16 C 40 30, 70 38, 112 44" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Alakok</b><span>Emelkedő, fordított, púpos</span></a></li>
    <li><a href="#hg-elmelet"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><circle cx="90" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3" opacity=".6"/></svg><b>4. Elméletek</b><span>Miért ilyen a görbe?</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#hg-hatter">Elmélet</a><a href="#hg-spot">Spot</a><a href="#hg-forward">Forward</a><a href="#hg-szamol">Számolás</a><a href="#hg-ar">Forward ár</a><a href="#hg-alak">Alakok</a>
  <a href="#hg-elmelet">Elméletek</a><a href="#hg-expost">Ex-post hozam</a><a href="#hg-hatekony">Hatékonyság</a><a href="#hg-hibak">Hibák</a><a href="#hg-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="hg-hatter">
<h2><span class="num">0</span>Elméleti háttér: mit mér a hozamgörbe, és miért egyértelmű?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Futamidő és lejárat</b><i>maturity</i><p>A lejárat az a nap, amikor a kötvény utolsó kifizetése esedékes, a futamidő pedig a mától addig hátralévő idő években. A hozamgörbe vízszintes tengelyén mindig a futamidő áll.</p></div>
  <div><b>Elemi (zérókupon) kötvény</b><i>zero-coupon bond</i><p>Olyan kötvény, amely egyetlen kifizetést ad, a lejáratkor. Közbenső kamatot nem fizet, ezért a névértékénél olcsóbban vesszük meg, és a hozama az ár és a névérték különbségéből jön. Mivel egyetlen időponthoz tartozik, a hozama tisztán egy futamidő hozama.</p></div>
  <div><b>Spot hozam</b><i>spot rate</i><p>A ma induló, $t$ évre szóló befektetés éves hozama. A „spot” azonnalit jelent: a pénzt ma adjuk oda. A $t$ éves spot hozam az egész 0–$t$ időszak átlagos éves hozama.</p></div>
  <div><b>Forward hozam</b><i>forward rate</i><p>Olyan kamatláb, amelyben <i>ma</i> állapodunk meg, de egy <i>jövőbeli</i> időszakra vonatkozik, például az egy év múlva induló egyéves befektetésre. A „forward” előre rögzítettet jelent: a feltételek ma dőlnek el, a pénz később mozdul.</p></div>
  <div><b>Átlag- és határhozam</b><i>average vs. marginal</i><p>A spot hozam a teljes időszak átlaga, a forward az utolsó, hozzáadott időszak saját hozama. Ha egy hosszabb befektetés átlaga nő, akkor a hozzáadott időszak hozamának az átlag felett kell lennie, ahogy egy diák átlaga is csak akkor nő, ha az új jegy az átlagnál jobb.</p></div>
  <div><b>Arbitrázs</b><i>arbitrage</i><p>Kockázat és saját pénz nélküli biztos nyereség, például ugyanazt olcsón megvenni és drágán eladni. Hatékony piacon nem maradhat fenn, mert mindenki kihasználná. Az „arbitrázsmentes ár” az az ár, amelynél ilyen lehetőség nincs.</p></div>
  <div><b>Ex-ante és ex-post</b><i>before vs. after the fact</i><p>Az ex-ante (előzetes) hozam az, amire a döntéskor számítunk, az ex-post (utólagos) az, amit ténylegesen elértünk. Lejárat előtti eladásnál a kettő eltérhet, mert az eladási ár a jövőbeli hozamgörbétől függ.</p></div>
  <div><b>Kockázati (futamidő-) prémium</b><i>term premium</i><p>A hosszabb lekötésért kért többlethozam azon felül, amit a várt kamatok indokolnának. Azért kérik, mert a hosszú kötvény ára jobban ingadozik, és a pénz tovább van lekötve.</p></div>
</div>
<h3>Egy kis történet</h3>
<p>Azt a gondolatot, hogy a hosszú kamat a várt rövid kamatokat tükrözi, <b>Irving Fisher</b> fogalmazta meg először (1896). <b>John Hicks</b> 1939-ben azzal egészítette ki, hogy a hosszú futamidőért a befektetők külön kárpótlást kérnek, ez a likviditási prémium. <b>John Culbertson</b> (1957) ezzel szemben azt mondta, hogy a futamidők elkülönült piacok. <b>Franco Modigliani és Richard Sutch</b> (1966) a kettő közé tette a lejárati preferencia elméletét. A gyakorlati becslés másik ága a görbeillesztés: <b>Charles Nelson és Andrew Siegel</b> 1987-ben mutatta meg, hogy három tényező (szint, meredekség, görbület) szinte minden megfigyelt alakot leír. Ezt a módszert (és Svensson 1994-es bővítését) ma is sok jegybank, köztük az EKB, használja a hivatalos hozamgörbéje becsléséhez.</p>

<h3>Mit mér a görbe?</h3>
<p>A hozamgörbe a pénz <b>árát</b> mutatja különböző futamidőkre. Egyetlen rövid kamat (például a jegybanki alapkamat) csak azt mondja meg, mennyibe kerül ma a pénz egy napra vagy egy hónapra. Egy 10 éves befektetés ára ettől eltérhet, mert a 10 év alatt a rövid kamat változhat, és mert a hosszú lekötés kockázatosabb (az árfolyama érzékenyebb a kamatváltozásra). A görbe tehát egyszerre tartalmazza a piac <b>várakozásait</b> a jövőbeli kamatokról és a futamidőért kért <b>prémiumot</b>. Az elméletek abban térnek el, hogy a kettő közül melyiknek mekkora szerepet adnak.</p>

<h3>Miért egyértelmű a forward? Az egy ár törvénye</h3>
<p>A forward hozam nem vélemény, hanem a spot görbéből <i>kikényszerített</i> szám. Ha két befektetési stratégia ugyanazt a biztos kifizetést adja, ugyanannyiba kell kerülniük, különben az olcsóbbat megvéve és a drágábbat eladva kockázat nélkül nyerni lehetne (<b>arbitrázs</b>). A kétéves befektetés két módon is megvalósítható: vagy ma veszünk egy kétéves elemi kötvényt, vagy ma veszünk egy egyévest, és már ma megállapodunk (forward), hogy a pénzt egy év múlva egy újabb évre befektetjük. Mindkettő ma ismert, biztos végső összeget ad, ezért a forward kamatnak olyannak kell lennie, hogy a két út egyformán hozzon.</p>
<details class="derive"><summary>Levezetés: a spot a forwardok átlaga, a forward a spot „határértéke”</summary>
<p>Loghozamokkal $t$ futamidőre a kumulált loghozam $t\,r_t$. Ha az időszakot apró szeletekre bontjuk, és minden szeletre a ma rögzíthető pillanatnyi forward kamat $f(s)$, akkor arbitrázsmentesen:</p>
$$t\,r_t = \int_0^t f(s)\,ds \quad\Longleftrightarrow\quad r_t = \frac{1}{t}\int_0^t f(s)\,ds$$
<p>A spot hozam tehát a forward hozamok <b>átlaga</b> a 0 és $t$ között. Mindkét oldalt $t$ szerint deriválva megkapjuk a fordított irányt:</p>
$$f(t) = \frac{d}{dt}\big(t\,r_t\big) = r_t + t\,\frac{dr_t}{dt}$$
<p>Ez pontosan az átlag és a határérték viszonya, mint az átlagköltség és a határköltség között. Ha az átlag nő ($dr_t/dt &gt; 0$), akkor a határérték felette van, ha csökken, alatta. Diszkrét időre ugyanez a $f_{t_1,t_2} = (t_2 r_{t_2} - t_1 r_{t_1})/(t_2 - t_1)$ képlet: a kumulált loghozam növekménye osztva az időszak hosszával.</p>
</details>

<h3>A fejezet feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Nincs arbitrázs.</b> Feltesszük, hogy a piacon nem lehet kockázat nélkül, saját tőke nélkül nyereséget elérni. Erre épül minden forward képlet: ha a forward kamat eltérne a spot görbéből számolttól, a kereskedők azonnal kihasználnák, és az árak visszaállnának. E nélkül a forward hozam egy tetszőleges szám volna.</p>
<p><b>2. Súrlódásmentes piac: azonos betéti és hitelkamat, korlátlan short eladás.</b> A replikáló érvelésben elemi kötvényeket veszünk és adunk el (shortolunk), és a pénzt ugyanazon a kamaton fektetjük be és vesszük fel. Ha a vételi és az eladási ár eltér (bid–ask spread), vagy a short eladás korlátozott, akkor a forward nem egyetlen szám, hanem egy sáv, amelyen belül nincs arbitrázs.</p>
<p><b>3. A kötvények nemfizetési kockázata nulla.</b> A hozamgörbét állampapírokból építjük, és feltesszük, hogy biztosan fizetnek. Így a görbe tisztán az idő árát méri. Kockázatos kibocsátók görbéje a kockázatmentes felett fut, a különbség (spread) a hitelkockázat ára.</p>
<p><b>4. Minden futamidőre ismert az elemi kötvény ára.</b> A valóságban kevés zérókupon papír van, ezért a görbét kuponos kötvényekből kell visszafejteni (bootstrapping) vagy egy függvényt (Nelson–Siegel) illeszteni rájuk. A fejezet képletei a már megbecsült görbével dolgoznak.</p>
<p><b>5. A tiszta várakozási elmélethez kockázatsemleges befektetők kellenek.</b> Ha a befektetőket nem érdekli a kockázat, csak a várható hozam, akkor minden futamidő tökéletes helyettesítő, és a forward a jövőbeli spot várható értéke lesz. Ha kockázatkerülők, a hosszabb lekötésért prémiumot kérnek, és ekkor a forward a várt kamat <i>felett</i> van. Ezért a forward görbe csak prémium nélkül tekinthető a piac kamat-előrejelzésének.</p>
</div>
</section>

<section class="sec" id="hg-spot">
<h2><span class="num">1</span>A spot hozamgörbe</h2>
<p>Egy $t$ év múlva egyetlen 1 forintot fizető <b>elemi (zérókupon) kötvény</b> ára a $P(t)$ diszkontfaktor. A hozzá tartozó hozam a $t$ futamidejű <b>spot hozam</b>, és a spot hozamok a futamidő függvényében a <b>spot hozamgörbe</b>.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Loghozammal</span>$$P(t) = e^{-r_t\,t} \;\Leftrightarrow\; r_t = -\frac{\ln P(t)}{t}$$</div>
  <div class="fcard"><span class="flabel">Effektív hozammal</span>$$P(t) = (1 + r^{\text{eff}}_t)^{-t} \;\Leftrightarrow\; r^{\text{eff}}_t = P(t)^{-1/t} - 1$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>Miért elemi kötvény?</b><p>Mert egyetlen kifizetése van, így a hozama tisztán <strong>egy futamidőhöz</strong> tartozik. Kuponos kötvény hozama több futamidő keveréke.</p></div>
  <div class="tile t2"><b>Spot = átlag</b><p>A $t$ éves spot hozam a 0-tól $t$-ig tartó <strong>egész időszak átlagos</strong> éves hozama.</p></div>
</div>
</section>

<section class="sec" id="hg-forward">
<h2><span class="num">2</span>A forward hozam: a jövőbeli időszak kamata</h2>
<p>A forward hozam az a ma rögzíthető kamatláb, amely egy <i>jövőbeli</i> időszakra, $t_1$-től $t_2$-ig vonatkozik. Arbitrázsmentesen kiszámolható a spot görbéből: két úton is el lehet jutni $t_2$-be, és a kettőnek ugyanannyit kell hoznia.</p>
<div class="split">
  <div>
    <div class="fcard"><span class="flabel">Arbitrázsmentesség</span>$$\underbrace{e^{r_{t_2} t_2}}_{\text{egyben } t_2\text{-ig}} = \underbrace{e^{r_{t_1} t_1}}_{t_1\text{-ig}} \cdot \underbrace{e^{f_{t_1,t_2}(t_2 - t_1)}}_{t_1\text{-től } t_2\text{-ig}}$$</div>
    <div class="fcard"><span class="flabel">Forward loghozam</span>$$f_{t_1,t_2} = \frac{t_2\,r_{t_2} - t_1\,r_{t_1}}{t_2 - t_1}$$</div>
    <div class="fcard"><span class="flabel">Forward effektív hozam</span>$$(1 + f^{\text{eff}}_{t_1,t_2})^{t_2 - t_1} = \frac{(1 + r^{\text{eff}}_{t_2})^{t_2}}{(1 + r^{\text{eff}}_{t_1})^{t_1}}$$</div>
  </div>
  <div>
    <div class="callout"><b>Átlag és határérték.</b> A spot hozam az <i>átlag</i>, a forward a <i>határ</i>hozam (a következő időszaké). Pont úgy, mint az átlagköltség és a határköltség:
      <ul><li>ha a spot görbe <b>emelkedik</b>, a forward <b>felette</b> van;</li><li>ha <b>csökken</b>, a forward <b>alatta</b>;</li><li>ha <b>vízszintes</b>, a kettő <b>egybeesik</b>.</li></ul>
      Folytonos esetben ez pontos képlet: $f(t) = r_t + t\,\dfrac{dr_t}{dt}$.</div>
    <p>A loghozamos forward képlet kényelmes, mert a loghozamok összeadódnak: $t_2 r_{t_2}$ a teljes időszak „kumulált loghozama”.</p>
  </div>
</div>
<h3>Hogyan „zárolható” ma egy jövőbeli kamat? Rajzban</h3>
<p>Tegyük fel, hogy az egyéves spot hozam 4%, a kétéves 5%, és egy cég egy év múlva egy évre 100 forint hitelt akar felvenni, de a mai feltételekkel. Ezt két mai ügylettel előállíthatja: ma felvesz egy kétéves hitelt, és a pénzt egy évre betétbe teszi. Ma a két pénzmozgás kioltja egymást, egy év múlva a betétből 104 jön vissza (ez a „hitel” összege), két év múlva 110,25-öt kell visszafizetni. Ez éppen egy egy év múlva induló, egyéves hitel, $110{,}25/104 - 1 = 6{,}01\%$ kamattal: a forward hozammal.</p>
<div class="deal" data-deal="fwd-repl"></div>
<p>A gyakorlatban ezt nem két hitellel csinálják, hanem egy <b>határidős kamatláb-megállapodással</b> (forward rate agreement, FRA). A cég és a bank ma rögzít egy kamatot (itt 6,01%) egy jövőbeli időszakra. Pénz csak az időszak elején mozog: a bank kifizeti a különbséget, ha az akkori piaci kamat (BUBOR) magasabb a rögzítettnél, a cég fizet, ha alacsonyabb. A hitelt magát a cég bárhol felveheti, az FRA csak a kamatot rögzíti.</p>
<div class="deal-grid"><div class="deal" data-deal="fra-0"></div><div class="deal" data-deal="fra-1"></div></div>
</section>

<section class="sec" id="hg-szamol">
<h2><span class="num">3</span>Számolás lépésről lépésre</h2>
<p>A gyakorló feladatok tipikus helyzete: adott néhány éves spot loghozam, ki kell számolni az effektív spot görbét, a forward görbét és a forward árakat. Állítsd be a három spot hozamot, és nézd végig a számolást!</p>
<div class="viz" id="viz-calc"></div>
</section>

<section class="sec" id="hg-ar">
<h2><span class="num">4</span>Forward árfolyam</h2>
<p>Egy ma $t_2$ lejáratú elemi kötvény $t_1$-beli <b>forward ára</b> az az ár, amelyen ma megállapodhatunk, hogy $t_1$-ben megvesszük:</p>
<div class="fcard wide"><span class="flabel">Elemi kötvény forward ára</span>$$P(t_1, t_2) = \frac{P(t_2)}{P(t_1)} = e^{-f_{t_1,t_2}\,(t_2 - t_1)}$$</div>
<p>Indoklás: ma veszünk egy $t_2$-es kötvényt $P(t_2)$-ért, és ezt a $t_1$-es kötvény eladásával finanszírozzuk ($P(t_2)/P(t_1)$ darab). $t_1$-ben ennyit kell fizetnünk, $t_2$-ben 1-et kapunk: ez pontosan egy $t_1$-ben megkötött vétel.</p>
</section>

<section class="sec" id="hg-alak">
<h2><span class="num">5</span>A görbe alakja: szint, meredekség, görbület</h2>
<p>A gyakorlatban a hozamgörbét néhány paraméteres függvénnyel írják le. A legismertebb a <b>Nelson–Siegel-modell</b>: három tényező (szint, meredekség, görbület) szinte minden megfigyelt alakot visszaad.</p>
<div class="fcard wide"><span class="flabel">Nelson–Siegel spot görbe</span>$$r_t = \beta_0 + \beta_1\,\frac{1 - e^{-t/\tau}}{t/\tau} + \beta_2\Big(\frac{1 - e^{-t/\tau}}{t/\tau} - e^{-t/\tau}\Big)$$</div>
<div class="viz" id="viz-ns"></div>
<div class="cards4">
  <div class="mini"><b>Normál (emelkedő)</b><p>Hosszabb futamidőre magasabb hozam. A leggyakoribb alak.</p></div>
  <div class="mini"><b>Fordított (inverz)</b><p>Rövid hozamok magasabbak. Gyakran recesszió előtt jelenik meg, a piac kamatcsökkentést vár.</p></div>
  <div class="mini"><b>Vízszintes</b><p>Minden futamidőre azonos hozam; ekkor spot = forward.</p></div>
  <div class="mini"><b>Púpos</b><p>Közepes futamidőn a legmagasabb; a forward görbe jóval kilenghet.</p></div>
</div>
</section>

<section class="sec" id="hg-elmelet">
<h2><span class="num">6</span>Hozamgörbe-elméletek: miért ilyen alakú a görbe?</h2>
<div class="glossary">
  <div><b>Tiszta várakozási elmélet</b><i>pure expectations</i><p>A forward hozam a jövőbeli spot hozam várható értéke: $f_{t_1,t_2} = E[r_{t_1,t_2}]$. Nincs kockázati prémium, a futamidők tökéletes helyettesítők.</p></div>
  <div><b>Likviditás-preferencia elmélet</b><i>liquidity preference</i><p>A befektetők rövid távra szeretnek befektetni, a hitelfelvevők hosszú távra eladósodni. A hosszabb futamidőért prémium jár: $f > E[r]$, ezért a görbe általában emelkedő.</p></div>
  <div><b>Lejárati preferencia</b><i>preferred habitat</i><p>Minden befektetőnek van kedvelt futamideje, de prémiumért hajlandó elmozdulni onnan. A prémium lehet pozitív vagy negatív.</p></div>
  <div><b>Szegmentált piacok</b><i>market segmentation</i><p>A futamidők külön piacok, saját keresletük és kínálatuk van; egyik szegmens hozama nem mond semmit a másikéról.</p></div>
</div>
<h3>Mit feltételeznek az elméletek, és mi következik belőlük?</h3>
<div class="assume">
<p><b>Tiszta várakozási elmélet.</b> Azt feltételezi, hogy a befektetők kockázatsemlegesek, és bármelyik futamidőt szívesen tartják, ha a várható hozam ugyanaz. Ebből következik, hogy a forward hozam a jövőbeli rövid kamat várható értéke, a görbe alakja pedig kizárólag a várakozásokat tükrözi: emelkedő görbe kamatemelkedést, fordított görbe kamatcsökkenést jelez. Gyengesége, hogy nem magyarázza, miért emelkedő a görbe az esetek többségében, holott a kamatok nem emelkednek folyamatosan.</p>
<p><b>Likviditás-preferencia elmélet.</b> Azt feltételezi, hogy a befektetők kockázatkerülők, és a hosszú lekötést kockázatosabbnak látják, mert a hosszú kötvény ára erősebben ingadozik, és a pénzük tovább van lekötve. Ezért a hosszabb futamidőért prémiumot kérnek, és a forward a várt kamat felett van. Ez megmagyarázza, miért emelkedő a görbe akkor is, ha a piac nem vár kamatváltozást. Fordított görbe csak akkor alakul ki, ha a várt kamatcsökkenés nagyobb a prémiumnál.</p>
<p><b>Lejárati preferencia elmélet.</b> Azt feltételezi, hogy minden befektetőcsoportnak van egy kedvelt futamideje (egy nyugdíjpénztárnak hosszú, egy banknak rövid), és csak prémiumért hajlandó onnan elmozdulni. A prémium így bármilyen előjelű lehet, attól függően, hogy melyik futamidőn nagyobb a kereslet a kínálathoz képest. Ez a legrugalmasabb magyarázat, a púpos görbéket is lefedi.</p>
<p><b>Szegmentált piacok elmélete.</b> Azt feltételezi, hogy a befektetők egyáltalán nem mozdulnak el a saját futamidejükről, ezért minden futamidő hozamát a saját kereslete és kínálata határozza meg. Ebből az következne, hogy a különböző futamidők hozamai egymástól függetlenül mozognak. A valóságban viszont a hozamok erősen együtt mozognak, ezért ez az elmélet tisztán ritkán állja meg a helyét.</p>
</div>
<div class="viz" id="viz-exp"></div>
</section>

<section class="sec" id="hg-expost">
<h2><span class="num">7</span>Ex-post hozam: mit ér el, aki a lejárat előtt elad?</h2>
<div class="split">
  <div>
    <p>Aki egy elemi kötvényt <b>lejáratig tart</b>, pontosan a vételkori hozamot realizálja, bármi történik közben a hozamgörbével.</p>
    <p>Aki <b>előbb elad</b>, annak a hozama az eladáskori árfolyamtól függ, azaz attól, hogy akkor mekkora lesz a hátralévő futamidőre vonatkozó spot hozam. A <b>tiszta várakozási elmélet</b> szerint a jövőbeli spot hozam éppen a mai forward, ezért:</p>
    $$\text{várható ex-post hozam} = r_{t_1}\quad\text{(a tartási időre vonatkozó mai spot hozam)}$$
    <p>Vagyis várakozásban minden stratégia ugyanazt hozza, a futamidőtől függetlenül. Vízszintes görbénél ez egyszerűen a görbe szintje.</p>
  </div>
  <div class="fcard"><span class="flabel">Levezetés (log)</span>
    $$\text{vétel: } e^{-r_{t_2} t_2}, \qquad \text{eladás } t_1\text{-ben: } e^{-r'(t_2 - t_1)}$$
    $$\text{ex-post loghozam} = \frac{r_{t_2} t_2 - r'(t_2 - t_1)}{t_1}$$
    $$r' = f_{t_1,t_2} \;\Rightarrow\; \frac{r_{t_2}t_2 - (r_{t_2}t_2 - r_{t_1}t_1)}{t_1} = r_{t_1}$$
  </div>
</div>
</section>

<section class="sec" id="hg-hatekony">
<h2><span class="num">8</span>Kitérő: a piaci hatékonyság formái</h2>
<p>A gyakorló tesztekben gyakran előkerül. A kérdés: milyen információ épült már be az árfolyamokba?</p>
<div class="tiles">
  <div class="tile t1"><b>Gyenge forma</b><p>Minden <strong>múltbeli árfolyam-információ</strong> beépült. A technikai elemzés nem ad tartós többlethozamot.</p></div>
  <div class="tile t2"><b>Közepesen erős forma</b><p>Minden <strong>nyilvános</strong> információ beépült. A fundamentális elemzés sem ad tartós többlethozamot.</p></div>
  <div class="tile"><b>Erős forma</b><p><strong>Minden</strong> információ, a bennfentes is beépült.</p></div>
</div>
</section>

<section class="sec" id="hg-hibak">
<h2><span class="num">9</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A forward görbe a spot görbe eltolva.”</b><p class="ok">✓ A forward a határhozam: emelkedő spotnál felette, csökkenőnél alatta van, és meredekebb.</p></div>
  <div class="bad"><b>✗ „Effektív hozamokkal is $(t_2 r_2 - t_1 r_1)/(t_2-t_1)$.”</b><p class="ok">✓ Ez csak loghozamra igaz. Effektívnél hatványokkal kell számolni.</p></div>
  <div class="bad"><b>✗ „A forward a jövőbeli kamat biztos előrejelzése.”</b><p class="ok">✓ Csak a tiszta várakozási elmélet szerint egyezik a <i>várható</i> értékkel; prémium esetén eltér.</p></div>
  <div class="bad"><b>✗ „Lejáratig tartva a hozamgörbe változása számít.”</b><p class="ok">✓ Elemi kötvénynél lejáratig tartva pontosan a vételkori hozamot kapjuk.</p></div>
</div>
</section>

<section class="sec" id="hg-quiz">
<h2><span class="num">10</span>Gyakorló kérdések (a BNP gyakorló feladatsor alapján)</h2>
<div class="quiz">
<details><summary>Melyik elmélet indul ki abból, hogy a befektetők rövid távra szeretnek befektetni, hosszú távra eladósodni?</summary><div class="ans">A <b>likviditás-preferencia elmélet</b>.</div></details>
<details><summary>A spot hozamgörbe vízszintes. Milyen a forward görbe?</summary><div class="ans">Szintén vízszintes, ugyanazon a szinten (mindegy, effektív vagy loghozamról van szó).</div></details>
<details><summary>Mikor gyengén hatékony egy piac?</summary><div class="ans">Ha minden múltbeli információ beépült az árfolyamokba.</div></details>
<details><summary>A spot loggörbe 8%-on vízszintes. Milyen az effektív spot görbe?</summary><div class="ans">Vízszintes, 8%-nál magasabb szinten: $e^{0{,}08} - 1 = 8{,}33\%$.</div></details>
<details><summary>A forward görbe emelkedő. Milyen a spot görbe?</summary><div class="ans">Szintén emelkedő, de laposabb, mint a forward görbe (az átlag lassabban nő, mint a határérték).</div></details>
<details><summary>Elemi kötvényt veszünk és lejáratig tartjuk. Mekkora hozamot realizálunk?</summary><div class="ans">Pontosan a vételkori hozamot.</div></details>
<details><summary>Spot loghozamok: $r_1 = 9\%$, $r_2 = 10\%$, $r_3 = 11\%$. Határozd meg az effektív forward görbét!</summary><div class="ans">Forward loghozamok: $f_{0,1} = 9\%$, $f_{1,2} = 2\cdot10\% - 9\% = 11\%$, $f_{2,3} = 3\cdot11\% - 2\cdot10\% = 13\%$. Effektív: $e^{f} - 1$: $9{,}42\%$, $11{,}63\%$, $13{,}88\%$.</div></details>
<details><summary>Spot loghozamok: $r_1 = 7\%$, $r_2 = 8\%$, $r_3 = 10\%$. (a) Egy év múlvai kétéves effektív forward hozam (évesítve)? (b) Két év múlvai egyéves forward loghozam?</summary><div class="ans">(a) $f_{1,3} = (3\cdot10\% - 7\%)/2 = 11{,}5\%$ log, effektíven $e^{0{,}115} - 1 = 12{,}19\%$. (b) $f_{2,3} = 30\% - 16\% = 14\%$.</div></details>
<details><summary>Spot loghozamok: $r_1 = 8\%$, $r_2 = 9\%$, $r_3 = 12\%$. (a) Effektív spot görbe? (b) Forward loggörbe? (c) Egy ma kétéves elemi kötvény egyéves forward árfolyama?</summary><div class="ans">(a) $8{,}33\%$, $9{,}42\%$, $12{,}75\%$. (b) $8\%$, $10\%$, $18\%$. (c) $P(1,2) = e^{-0{,}10} = 0{,}9048$.</div></details>
<details><summary>Vízszintes görbe mellett veszel egy kétéves elemi kötvényt, egy év múlva eladod, a görbe a tiszta várakozási elmélet szerint alakul. Mekkora a várható ex-post hozam? És ha rövidebb ideig tartod?</summary><div class="ans">Mindkét esetben a görbe szintje (évesítve). A tiszta várakozási elmélet szerint a tartási idő nem számít.</div></details>
</div>
</section>
`;

  // Nelson–Siegel spot loghozam és a belőle számolt pillanatnyi forward
  const ns = (t, b0, b1, b2, tau) => { const x = Math.max(t, 1e-6) / tau, L = (1 - Math.exp(-x)) / x; return b0 + b1 * L + b2 * (L - Math.exp(-x)); };

  function vizNS(root) {
    const f = frame(root, 'Spot és forward görbe a Nelson–Siegel-modellben', 'Folytonos (log) hozamok. A forward görbe f(t) = r_t + t·dr/dt.');
    const b0 = slider(f.ctr, { label: 'Szint β₀', min: 0.01, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const b1 = slider(f.ctr, { label: 'Meredekség β₁', min: -0.06, max: 0.06, step: 0.005, value: -0.03, format: p1 }, upd);
    const b2 = slider(f.ctr, { label: 'Görbület β₂', min: -0.08, max: 0.08, step: 0.005, value: 0, format: p1 }, upd);
    const presets = document.createElement('div'); presets.className = 'controls';
    [['Normál', [0.06, -0.03, 0]], ['Fordított', [0.04, 0.03, 0]], ['Vízszintes', [0.05, 0, 0]], ['Púpos', [0.05, -0.01, 0.06]]].forEach(([l, v]) => {
      const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = l;
      bt.addEventListener('click', () => { b0.value = v[0]; b1.value = v[1]; b2.value = v[2]; upd(); }); presets.appendChild(bt);
    });
    f.ctr.after(presets);
    function upd() {
      const tau = 2, sp = [], fw = [];
      for (let k = 1; k <= 120; k++) { const t = k / 4, r = ns(t, b0.value, b1.value, b2.value, tau), h = 1e-3;
        const fwd = r + t * (ns(t + h, b0.value, b1.value, b2.value, tau) - ns(t - h, b0.value, b1.value, b2.value, tau)) / (2 * h);
        sp.push([t, r]); fw.push([t, fwd]); }
      const all = sp.concat(fw).map(p => p[1]);
      draw(f.plot, {
        x: { domain: [0, 30], label: 'Futamidő (év)', format: num(0) },
        y: { domain: [Math.min(0, ...all) - 0.005, Math.max(...all) + 0.01], label: 'Hozam', format: p0x },
        legend: [{ label: 'Spot', color: C1 }, { label: 'Forward', color: C2 }],
        series: [{ type: 'line', data: sp, color: C1, name: 'Spot' }, { type: 'line', data: fw, color: C2, name: 'Forward', dash: '6 4' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(2)(p[0])} év<br>${p2(p[1])}`,
      });
      const r1 = sp[3][1], r10 = sp[39][1];
      f.out.innerHTML = `<span>1 éves spot: <b>${p2(r1)}</b></span><span>10 éves spot: <b>${p2(r10)}</b></span><span>Alak: <b>${r10 - r1 > 0.002 ? 'emelkedő' : r10 - r1 < -0.002 ? 'fordított' : 'közel vízszintes'}</b></span>`;
      const B0 = b0.value, B1 = b1.value, B2 = b2.value, L1 = (1 - Math.exp(-0.5)) / 0.5, E1 = Math.exp(-0.5), L10 = (1 - Math.exp(-5)) / 5, E10 = Math.exp(-5);
      explain(f.calc, null, [
        ['A modell három „terhelési” függvényt súlyoz. Az első konstans (szint), a második 1-ről 0-ra csökken (meredekség), a harmadik 0-ból indul, púpot ad, majd visszamegy 0-ra (görbület). τ = 2 évnél t = 1-re a két függvény értéke:', String.raw`\frac{1 - e^{-t/\tau}}{t/\tau} = \frac{1 - e^{-0{,}5}}{0{,}5} = ${F(L1, 4)}, \qquad \frac{1 - e^{-t/\tau}}{t/\tau} - e^{-t/\tau} = ${F(L1, 4)} - ${F(E1, 4)} = ${F(L1 - E1, 4)}`],
        ['Behelyettesítve az 1 éves spot hozam:', String.raw`r_1 = ${Pc(B0, 1)} + ${PP(B1, 1)}\cdot ${F(L1, 4)} + ${PP(B2, 1)}\cdot ${F(L1 - E1, 4)} = ${Pc(r1)}`],
        ['10 évnél (t/τ = 5) a meredekség-tag már kicsi, ezért a hozam közel van a szinthez:', String.raw`r_{10} = ${Pc(B0, 1)} + ${PP(B1, 1)}\cdot ${F(L10, 4)} + ${PP(B2, 1)}\cdot ${F(L10 - E10, 4)} = ${Pc(r10)}`],
        ['A paraméterek értelmezése a két végpontból: nagyon rövid futamidőre mindkét terhelés 1-hez, illetve 0-hoz tart, nagyon hosszúra mindkettő 0-hoz. Ezért:', String.raw`r_{0} = \beta_0 + \beta_1 = ${Pc(B0 + B1, 1)}, \qquad r_{\infty} = \beta_0 = ${Pc(B0, 1)}`],
        ['A forward görbe a spotból a határhozam-képlettel jön. Ahol a spot emelkedik, a forward felette van, ahol csökken, alatta, és a hosszú végen a kettő ugyanahhoz a szinthez tart.', String.raw`f(t) = r_t + t\,\frac{dr_t}{dt}`],
      ]);
    }
    upd();
  }
  const p0x = v => (v * 100).toFixed(1).replace('.', ',') + '%';

  function vizCalc(root) {
    const f = frame(root, 'Spot loghozamokból: effektív spot, forward és forward ár', '');
    const r = [0.08, 0.09, 0.12].map((v, i) => slider(f.ctr, { label: `r<sub>${i + 1}</sub> (log)`, min: 0, max: 0.2, step: 0.005, value: v, format: p1 }, upd));
    const tbl = document.createElement('div'); f.plot.before(tbl);
    function upd() {
      const R = r.map(s => s.value), fw = R.map((v, i) => (i + 1) * v - i * (R[i - 1] || 0));
      const P = R.map((v, i) => Math.exp(-v * (i + 1)));
      tbl.innerHTML = `<table class="t"><tr><th>t</th><th>Spot log</th><th>Spot effektív</th><th>Forward log f<sub>t−1,t</sub></th><th>Forward effektív</th><th>P(t)</th><th>Forward ár P(t−1,t)</th></tr>
        ${R.map((v, i) => `<tr><td>${i + 1}</td><td>${p2(v)}</td><td>${p2(Math.exp(v) - 1)}</td><td>${p2(fw[i])}</td><td>${p2(Math.exp(fw[i]) - 1)}</td><td>${n4(P[i])}</td><td>${n4(P[i] / (P[i - 1] || 1))}</td></tr>`).join('')}</table>
        <p class="small">Forward log: f<sub>t−1,t</sub> = t·r<sub>t</sub> − (t−1)·r<sub>t−1</sub>. Effektív: e<sup>r</sup> − 1. Forward ár: P(t)/P(t−1) = e<sup>−f</sup>. Kétéves forward 1 év múlva: f<sub>1,3</sub> = (3r<sub>3</sub> − r<sub>1</sub>)/2 = <b>${p2((3 * R[2] - R[0]) / 2)}</b>.</p>`;
      const step = [];
      fw.forEach((v, i) => { step.push([i, v]); step.push([i + 1, v]); });
      draw(f.plot, {
        height: 300,
        autoFit: false, x: { domain: [0, 3.4], label: 'Futamidő (év)', format: num(0), ticks: 4 },
        y: { domain: [0, Math.max(0.05, ...fw, ...R) * 1.15], label: 'Loghozam', format: p0x },
        legend: [{ label: 'Spot (pontok)', color: C1, point: true }, { label: 'Forward (lépcső)', color: C2 }],
        series: [{ type: 'line', data: step, color: C2, name: 'Forward' }, { type: 'points', data: R.map((v, i) => [i + 1, v]), color: C1, r: 6, name: 'Spot' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(1)(p[0])}<br>${p2(p[1])}`,
      });
      const [a, b, c3] = R, f13 = (3 * c3 - a) / 2;
      explain(f.calc, null, [
        ['Az effektív spot hozam a loghozamból: egy évre ugyanannak a befektetési együtthatónak kell kijönnie, ezért exponenciálissal váltunk át. Például a kétéves:', String.raw`r^{\text{eff}}_2 = e^{r_2} - 1 = e^{${F(b, 3)}} - 1 = ${Pc(Math.exp(b) - 1)}`],
        ['Az első év forwardja maga az egyéves spot, hiszen ma kezdődik:', String.raw`f_{0,1} = r_1 = ${Pc(a)}`],
        ['A második év forwardja: a két év kumulált loghozamából levonjuk az első évét. Ami marad, az a második év „saját” hozama:', String.raw`f_{1,2} = 2\,r_2 - 1\cdot r_1 = 2\cdot ${F(b, 3)} - ${F(a, 3)} = ${F(2 * b, 3)} - ${F(a, 3)} = ${Pc(fw[1])}`],
        ['A harmadik évé ugyanígy:', String.raw`f_{2,3} = 3\,r_3 - 2\,r_2 = ${F(3 * c3, 3)} - ${F(2 * b, 3)} = ${Pc(fw[2])}`],
        [fw[2] > c3 ? `Mivel a spot görbe emelkedik, a forward (határhozam) a spot (átlag) felett van: a 3. év forwardja ${p2(fw[2])}, a háromévi átlag csak ${p2(c3)}.`
          : fw[2] < c3 ? `Mivel a spot görbe a végén csökken, a forward (határhozam) a spot (átlag) alatt van: a 3. év forwardja ${p2(fw[2])}, a háromévi átlag ${p2(c3)}.`
          : 'A spot görbe vízszintes, ezért a forward megegyezik vele.', null],
        ['A diszkontfaktorok és a forward ár. A diszkontfaktor a kumulált loghozamból jön, a forward ár pedig két diszkontfaktor hányadosa:', String.raw`P(2) = e^{-2\cdot ${F(b, 3)}} = ${F(P[1], 4)}, \qquad P(1,2) = \frac{P(2)}{P(1)} = \frac{${F(P[1], 4)}}{${F(P[0], 4)}} = ${F(P[1] / P[0], 4)} = e^{-${F(fw[1], 3)}}`],
        ['Kétéves forward egy év múlva (1-től 3-ig): a kumulált loghozam növekményét osztjuk az időszak hosszával, ez a két egyéves forward átlaga is:', String.raw`f_{1,3} = \frac{3\,r_3 - 1\cdot r_1}{3 - 1} = \frac{${F(3 * c3, 3)} - ${F(a, 3)}}{2} = ${Pc(f13)} = \frac{f_{1,2} + f_{2,3}}{2}`],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'A forward görbe szétbontása várakozásra és prémiumra', 'A piac várt jövőbeli egyéves kamatai (kék) és a futamidővel növő likviditási prémium (zöld) összege adja a forwardot.');
    const ch = slider(f.ctr, { label: 'Várt kamatváltozás évente', min: -0.01, max: 0.01, step: 0.001, value: 0, format: p1 }, upd);
    const lp = slider(f.ctr, { label: 'Prémium évente', min: 0, max: 0.004, step: 0.0005, value: 0.002, format: p2 }, upd);
    function upd() {
      const base = 0.04, exp = [], fwd = [], spot = []; let cum = 0;
      for (let t = 0; t < 10; t++) { const e = base + ch.value * t, fw = e + lp.value * t; cum += fw;
        exp.push([t + 0.5, e]); fwd.push([t + 0.5, fw]); spot.push([t + 1, cum / (t + 1)]); }
      const all = exp.concat(fwd).map(p => p[1]);
      draw(f.plot, {
        height: 320,
        x: { domain: [0, 10], label: 'Év', format: num(0) },
        y: { domain: [Math.min(0, ...all), Math.max(...all) + 0.01], label: 'Hozam', format: p0x },
        legend: [{ label: 'Várt egyéves kamat', color: C1 }, { label: 'Forward = várt + prémium', color: C3 }, { label: 'Spot (átlag)', color: C2 }],
        series: [{ type: 'line', data: exp, color: C1, name: 'Várt kamat' }, { type: 'line', data: fwd, color: C3, name: 'Forward' }, { type: 'line', data: spot, color: C2, dash: '6 4', name: 'Spot' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${num(1)(p[0])}. év: ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>${lp.value === 0 ? 'Prémium nélkül ez a <b>tiszta várakozási elmélet</b>: forward = várt kamat.' : 'Pozitív prémiummal (<b>likviditás-preferencia</b>) a görbe akkor is emelkedik, ha a kamatok nem változnak.'}</span>`;
      const e5 = exp[4][1], f5 = fwd[4][1], s5 = spot[4][1];
      explain(f.calc, null, [
        ['A piac a ma 4%-os egyéves kamatot évente a beállított mértékben várja változni. Az 5. évre (4 év múlva kezdődő évre) várt kamat:', String.raw`E[r_{4,5}] = 4\% + 4\cdot ${PP(ch.value, 1)} = ${Pc(e5)}`],
        ['A forward ehhez hozzáadja a futamidővel növő prémiumot. 4 év múlva kezdődő évnél ez 4 évnyi prémium:', String.raw`f_{4,5} = E[r_{4,5}] + 4\cdot ${Pc(lp.value)} = ${Pc(e5)} + ${Pc(4 * lp.value)} = ${Pc(f5)}`],
        ['Az 5 éves spot hozam az első öt év forwardjainak átlaga (loghozamokkal pontosan):', String.raw`r_5 = \frac{f_{0,1} + f_{1,2} + \dots + f_{4,5}}{5} = \frac{${fwd.slice(0, 5).map(q => F(q[1] * 100, 2)).join(' + ')}}{5}\% = ${Pc(s5)}`],
        [lp.value === 0 && ch.value === 0 ? 'Se várt kamatváltozás, se prémium: minden görbe vízszintes, 4%-on.'
          : lp.value === 0 ? 'Prémium nélkül a forward pontosan a várt kamat, ezért a forward görbéből közvetlenül kiolvasható a piac kamat-előrejelzése (tiszta várakozási elmélet).'
          : `A prémium miatt a forward görbe a várt kamatok felett fut. Aki a forwardot előrejelzésként olvasná, ${ch.value < 0 ? 'kisebb kamatcsökkenést' : 'nagyobb kamatemelkedést'} látna bele, mint amit a piac ténylegesen vár.`, null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/hozamgorbe'] = {
    glossary: {
      defs: {
        rt: ['Spot loghozam (r_t)', 'A t futamidejű elemi kötvény hozama: a 0-tól t-ig tartó időszak átlagos éves loghozama.'],
        reff: ['Spot effektív hozam', 'Ugyanaz a spot hozam effektív konvencióban: P(t)^(−1/t) − 1.'],
        f: ['Forward hozam (f)', 'Ma rögzíthető kamatláb egy jövőbeli időszakra (t₁-től t₂-ig): a határhozam.'],
        feff: ['Forward effektív hozam', 'A forward hozam effektív konvencióban.'],
        Pt: ['Diszkontfaktor P(t)', 'A t múlva fizető 1 Ft-os elemi kötvény ára: e^(−r_t·t).'],
        P12: ['Forward ár P(t₁, t₂)', 'Ma rögzített ár, amelyen t₁-ben egy t₂ lejáratú elemi kötvényt veszünk: P(t₂)/P(t₁).'],
        t: ['Futamidő (t)', 'Években mért idő a lejáratig.'],
        b0: ['Szint (β₀)', 'A nagyon hosszú futamidők hozama.'], b1: ['Meredekség (β₁)', 'A rövid és a hosszú vég különbsége (negatív: emelkedő görbe).'],
        b2: ['Görbület (β₂)', 'A közepes futamidők púpja vagy völgye.'], tau: ['τ (alakparaméter)', 'Megadja, melyik futamidőnél hat legerősebben a görbület.'],
        rprime: ['Jövőbeli spot hozam (r′)', 'Az eladáskor érvényes, a hátralévő futamidőre vonatkozó spot hozam.'],
      },
      symbols: [
        [String.raw`r\^\{\\text\{eff\}\}_\{?t_?\{?[12]?\}?\}?`, 'reff'], [String.raw`f\^\{\\text\{eff\}\}_\{t_1,t_2\}`, 'feff'],
        [String.raw`r_\{?t(?:_\{?[12]\}?)?\}?`, 'rt'], [String.raw`r_\{t_[12]\}`, 'rt'],
        [String.raw`f_\{t_1,t_2\}`, 'f'], [String.raw`(?<![A-Za-z\\])f\(t\)`, 'f'],
        [String.raw`P\(t_1,\s?t_2\)`, 'P12'], [String.raw`P\(t(?:_[12])?\)`, 'Pt'],
        [String.raw`\\beta_0`, 'b0'], [String.raw`\\beta_1`, 'b1'], [String.raw`\\beta_2`, 'b2'], [String.raw`\\tau`, 'tau'], [String.raw`r'`, 'rprime'],
      ],
      terms: [
        ['spot hozam', 'Spot hozam', 'Ma kezdődő, t futamidejű befektetés hozama; az elemi kötvény hozama.'],
        ['forward hozam', 'Forward hozam', 'Jövőbeli időszakra ma rögzíthető kamatláb, a spot görbéből arbitrázsmentesen számolható.'],
        ['hozamgörbe', 'Hozamgörbe', 'A hozamok a futamidő függvényében.'],
        ['elemi', 'Elemi (zérókupon) kötvény', 'Egyetlen kifizetést adó kötvény; ára a diszkontfaktor.'],
        ['tiszta várakozási elmélet', 'Tiszta várakozási elmélet', 'A forward hozam a jövőbeli spot hozam várható értéke; nincs futamidő-prémium.'],
        ['likviditás-preferencia', 'Likviditás-preferencia elmélet', 'A hosszabb futamidőért likviditási prémium jár, ezért a forward a várt kamat felett van.'],
        ['arbitrázs', 'Arbitrázs', 'Kockázatmentes nyereség befektetés nélkül. Arbitrázsmentes piacon nem létezik.'],
        ['forward ár', 'Forward ár', 'Ma rögzített ár egy jövőbeli adásvételre.'],
        ['diszkontfaktor', 'Diszkontfaktor', 'A t múlva esedékes 1 Ft mai értéke.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizCalc(c.querySelector('#viz-calc')); vizNS(c.querySelector('#viz-ns')); vizExp(c.querySelector('#viz-exp'));
      wireJumps(c);
    },
  };
})();
