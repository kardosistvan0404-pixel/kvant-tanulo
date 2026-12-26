/* BNP · Csereügyletek: kamatswap, devizaswap, komparatív előny, értékelés kötvénymódszerrel, swapráta
   Források: BNP tárgykiírás (csereügyletek), gyakorló feladatsor „deriv2” (1., 3., 7., 9. feladat). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3);

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    irs: { w: 720, h: 210, aria: 'Vállalati kamatswap szereplői',
      nodes: { L: party(100, 95, 'Hitelező bank', 'a meglévő hitel'), V: party(360, 95, 'Vállalat', 'fix kamatot akar', 'me'), B: party(620, 95, 'Swapbank', 'árjegyző (dealer)', 'bank') },
      edges: [{ from: 'V', to: 'L', label: 'BUBOR + 1%', color: 'c2' }, { from: 'V', to: 'B', label: 'fix 5%', color: 'c2', lane: 1 }, { from: 'B', to: 'V', label: 'BUBOR', color: 'c3', lane: 1 }],
      notes: [{ x: 360, y: 195, text: 'A vállalat összesen: (BUBOR + 1%) + 5% − BUBOR = fix 6%' }] },
    'irs-cf': { type: 'cf', n: 5, w: 720, rowH: 110, rows: [
      { name: 'Fix láb', sub: 'a vállalat fizeti', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: -5, text: '−5,0' })) },
      { name: 'Változó láb', sub: 'a vállalat kapja', flows: [4.0, 4.6, 5.3, 5.8, 5.1].map((v, i) => ({ t: i + 1, v, text: '+' + v.toFixed(1).replace('.', ','), color: 'c1' })) },
      { name: 'Nettó utalás', sub: 'ténylegesen', flows: [4.0, 4.6, 5.3, 5.8, 5.1].map((v, i) => ({ t: i + 1, v: v - 5, text: (v - 5 > 0 ? '+' : '−') + Math.abs(v - 5).toFixed(1).replace('.', ',') })) }],
      ticks: ['ma', '1. év', '2. év', '3. év', '4. év', '5. év'], caption: 'Millió forintban, 100 millió Ft névleges tőkére. A BUBOR-pálya (4,0%; 4,6%; 5,3%; 5,8%; 5,1%) csak szemléltetés. A 3. évtől, amikor a BUBOR 5% fölé megy, a bank fizet a vállalatnak.' },
    struct: { w: 760, h: 300, aria: 'Swapügylet szereplői és elszámolása',
      nodes: { V: party(110, 70, 'Vállalat', 'ügyfél', 'me'), A: party(380, 70, 'A bank', 'árjegyző', 'bank'), B: party(650, 70, 'B bank', 'bankközi partner', 'bank'),
        C: party(515, 235, 'Központi szerződő fél', 'CCP (pl. LCH)', 'ccp', 190), T: party(170, 235, 'Kereskedési adattár', 'EMIR-jelentés', 'mkt', 170) },
      edges: [{ from: 'V', to: 'A', label: 'fix 6,20%', color: 'c2', lane: 1 }, { from: 'A', to: 'V', label: 'BUBOR', color: 'c3', lane: 1 },
        { from: 'A', to: 'B', label: 'fix 6,12%', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR', color: 'c3', lane: 1 },
        { from: 'A', to: 'C', label: 'letét', color: 'c4', dash: '6 4', side: -1 }, { from: 'B', to: 'C', label: 'letét', color: 'c4', dash: '6 4' },
        { from: 'A', to: 'T', label: 'jelentés', color: 'muted', dash: '3 4', side: -1 }, { from: 'V', to: 'T', label: 'jelentés', color: 'muted', dash: '3 4', side: 1, at: 0.45 }],
      caption: 'A bank a két swap közötti 8 bázispontot keresi meg, kamatkockázat nélkül. A bankközi swapot a CCP számolja el (a két bank helyett ő lesz mindkettő partnere), és naponta letétet szed.' },
    't-irs': { w: 640, h: 130, nodes: { A: party(110, 65, 'A fél', 'fix fizető'), B: party(530, 65, 'B fél', 'változó fizető') },
      edges: [{ from: 'A', to: 'B', label: 'fix kamat (pl. 5%) × névérték', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR × névérték', color: 'c3', lane: 1 }] },
    't-basis': { w: 640, h: 130, nodes: { A: party(110, 65, 'A bank'), B: party(530, 65, 'B bank') },
      edges: [{ from: 'A', to: 'B', label: '3 havi BUBOR + bázis', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: '6 havi BUBOR', color: 'c3', lane: 1 }] },
    't-ois': { w: 640, h: 130, nodes: { A: party(110, 65, 'A fél', 'fix fizető'), B: party(530, 65, 'B fél') },
      edges: [{ from: 'A', to: 'B', label: 'fix OIS-ráta', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'napi kamatok kamatos összege', color: 'c3', lane: 1 }] },
    't-ccs': { w: 640, h: 150, nodes: { A: party(110, 75, 'Magyar cég', 'dollárkötvényt adott ki'), B: party(530, 75, 'Bank', '', 'bank') },
      edges: [{ from: 'A', to: 'B', label: 'forintkamat + a végén Ft-tőke', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'dollárkamat + a végén $-tőke', color: 'c3', lane: 1 }],
      notes: [{ x: 320, y: 142, text: 'induláskor fordítva: a cég dollárt ad, forintot kap' }] },
    't-fxs': { w: 360, h: 170, nodes: { A: party(62, 70, 'A bank', '', '', 96), B: party(298, 70, 'B bank', '', '', 96) },
      edges: [{ from: 'A', to: 'B', label: '1 millió $', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: '360 millió Ft', color: 'c1', lane: 1 }],
      notes: [{ x: 180, y: 160, text: 'ma: azonnali csere, S = 360 Ft/$' }], minScale: 0.66 },
    't-fxs2': { w: 360, h: 170, nodes: { A: party(62, 70, 'A bank', '', '', 96), B: party(298, 70, 'B bank', '', '', 96) },
      edges: [{ from: 'A', to: 'B', label: '363 millió Ft', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: '1 millió $', color: 'c4', lane: 1 }],
      notes: [{ x: 180, y: 160, text: '3 hó múlva: visszacsere, F = 363 Ft/$' }], minScale: 0.66 },
    't-trs': { w: 640, h: 130, nodes: { A: party(110, 65, 'Bank', 'tartja a részvényt', 'bank'), B: party(530, 65, 'Fedezeti alap', 'a hozamot akarja') },
      edges: [{ from: 'A', to: 'B', label: 'részvény teljes hozama', color: 'c3', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR + felár', color: 'c2', lane: 1 }] },
    't-cmd': { w: 760, h: 160, nodes: { S: party(95, 75, 'Szállító', 'fizikai kerozin', '', 140), V: party(390, 75, 'Légitársaság', '', 'me'), B: party(675, 75, 'Bank', '', 'bank', 140) },
      edges: [{ from: 'V', to: 'S', label: 'piaci ár', color: 'c2' }, { from: 'V', to: 'B', label: 'fix 700 $/t', color: 'c2', lane: 1 }, { from: 'B', to: 'V', label: 'piaci átlagár', color: 'c3', lane: 1 }],
      notes: [{ x: 390, y: 150, text: 'együtt: fix 700 $/tonna üzemanyagköltség' }] },
    't-cds': { w: 720, h: 225, nodes: { A: party(110, 70, 'Védelem vevője', 'pl. kötvénytulajdonos'), B: party(610, 70, 'Védelem eladója', 'pl. bank', 'bank'), R: party(110, 185, 'Referencia-adós', 'cég vagy állam', 'mkt', 170) },
      edges: [{ from: 'A', to: 'B', label: 'évente: CDS-felár (pl. 150 bp)', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'csak csődkor: névérték − visszaszerzés', color: 'c3', lane: 1, dash: '6 4' },
        { from: 'R', to: 'A', label: 'ennek a csődkockázatát fedezi', color: 'muted', dash: '3 4', side: 1 }] },
    'ccs-1': { w: 360, h: 170, nodes: { A: party(62, 70, 'Cég', '', 'me', 96), B: party(298, 70, 'Bank', '', 'bank', 96) },
      edges: [{ from: 'A', to: 'B', label: '950 e €', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: '850 e $', color: 'c4', lane: 1 }],
      notes: [{ x: 180, y: 160, text: '1. kezdő tőkecsere (0. év)' }], minScale: 0.66 },
    'ccs-2': { w: 360, h: 170, nodes: { A: party(62, 70, 'Cég', '', 'me', 96), B: party(298, 70, 'Bank', '', 'bank', 96) },
      edges: [{ from: 'A', to: 'B', label: '51 e $ (6%)', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: '38 e € (4%)', color: 'c1', lane: 1 }],
      notes: [{ x: 180, y: 160, text: '2. kamatcsere (1–4. év, évente)' }], minScale: 0.66 },
    'ccs-3': { w: 360, h: 170, nodes: { A: party(62, 70, 'Cég', '', 'me', 96), B: party(298, 70, 'Bank', '', 'bank', 96) },
      edges: [{ from: 'A', to: 'B', label: '850 e $', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: '950 e €', color: 'c1', lane: 1 }],
      notes: [{ x: 180, y: 160, text: '3. tőke visszacserélése (4. év)' }], minScale: 0.66 },
    'ccs-cf': { type: 'cf', n: 4, w: 720, rowH: 150, rows: [
      { name: 'Euró láb', sub: 'ezer €', flows: [{ t: 0, v: -950, text: '−950', color: 'c2' }, { t: 1, v: 38, text: '+38', color: 'c1' }, { t: 2, v: 38, text: '+38', color: 'c1' }, { t: 3, v: 38, text: '+38', color: 'c1' }, { t: 4, v: 988, text: '+988', color: 'c1' }] },
      { name: 'Dollár láb', sub: 'ezer $', flows: [{ t: 0, v: 850, text: '+850', color: 'c4' }, { t: 1, v: -51, text: '−51', color: 'c2' }, { t: 2, v: -51, text: '−51', color: 'c2' }, { t: 3, v: -51, text: '−51', color: 'c2' }, { t: 4, v: -901, text: '−901', color: 'c2' }] }],
      ticks: ['kötés', '1. év', '2. év', '3. év', '4. év'] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Származtatott ügyletek</p>
  <h1>Csereügyletek: kamatfizetések cseréje</h1>
  <p class="hero-lead">Egy swapban két fél megállapodik, hogy egy névleges tőkére számolt, különböző módon meghatározott kamatfizetéseket cserél. A swap értéke két kötvény különbsége.</p>
  <div class="hero-formula">$$V_{\text{fix fizető}} = \htmlClass{c-beta}{B_{\text{változó}}} - \htmlClass{c-prem}{B_{\text{fix}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>változó kamatozású kötvény: kapjuk</span><span><i class="c-prem-bg"></i>fix kamatozású kötvény: fizetjük</span></div>
  </div>
  <ol class="story">
    <li><a href="#sw-mi"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="20" width="30" height="24" rx="4" fill="currentColor"/><rect x="82" y="20" width="30" height="24" rx="4" fill="currentColor" opacity=".6"/><path d="M42 26 H78" stroke="var(--hero-accent)" stroke-width="3"/><path d="M72 20 L79 26 L72 32" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M78 40 H42" stroke="currentColor" stroke-width="3"/><path d="M48 34 L41 40 L48 46" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>1. Mi a swap?</b><span>Fix kamat változóra</span></a></li>
    <li><a href="#sw-komp"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="24" width="20" height="32" rx="3" fill="currentColor"/><rect x="40" y="14" width="20" height="42" rx="3" fill="currentColor" opacity=".6"/><rect x="70" y="30" width="20" height="26" rx="3" fill="var(--hero-accent)"/><rect x="96" y="22" width="20" height="34" rx="3" fill="var(--hero-accent)" opacity=".6"/></svg><b>2. Komparatív előny</b><span>Miért éri meg mindkettőnek?</span></a></li>
    <li><a href="#sw-ertek"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="12" width="30" height="44" rx="3" fill="currentColor"/><rect x="66" y="18" width="30" height="38" rx="3" fill="var(--hero-accent)"/></svg><b>3. Értékelés</b><span>Két kötvény különbsége</span></a></li>
    <li><a href="#sw-rata"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 34 H112" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/></svg><b>4. Swapráta</b><span>A hozamgörbéből</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#sw-hatter">Elmélet</a><a href="#sw-mi">Kamatswap</a><a href="#sw-kotes">Ügyletkötés</a><a href="#sw-tipusok">Swaptípusok</a><a href="#sw-komp">Komparatív előny</a><a href="#sw-deviza">Devizaswap</a><a href="#sw-ertek">Értékelés</a>
  <a href="#sw-rata">Swapráta</a><a href="#sw-hibak">Hibák</a><a href="#sw-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="sw-hatter">
<h2><span class="num">0</span>Elméleti háttér: miért cserél bárki kamatot?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Csereügylet (swap)</b><i>swap</i><p>Két fél szerződése, amelyben előre rögzített időpontokban egymásnak fizetéseket teljesítenek, és a két fizetési sor más szabály szerint számolódik. A legegyszerűbb esetben az egyik fél fix, a másik változó kamatot fizet ugyanarra az összegre.</p></div>
  <div><b>Névleges tőke</b><i>notional principal</i><p>Az az összeg, amelyre a kamatokat számolják. Kamatswapban ez <i>nem cserél gazdát</i>, csak számítási alap, ezért „névleges”. Devizaswapban viszont az elején és a végén a két devizanemű tőkét is kicserélik.</p></div>
  <div><b>Fix és változó láb</b><i>fixed and floating leg</i><p>A swap egyik oldala (lába) a szerződéskor rögzített fix kamatot fizeti, a másik egy piaci referencia-kamatlábhoz kötött változó kamatot. A „fix fizető” a fix lábat fizeti és a változót kapja, a „fix kapó” fordítva.</p></div>
  <div><b>Referencia-kamatláb</b><i>reference rate</i><p>Nyilvánosan jegyzett piaci kamatláb, amelyhez a változó láb igazodik, például a forintban a BUBOR (budapesti bankközi kamatláb), euróban az €STR vagy az EURIBOR, dollárban a SOFR. A korábban meghatározó LIBOR-t 2023-ra kivezették.</p></div>
  <div><b>Kamatfixálás</b><i>reset</i><p>A változó láb kamatát minden periódus <i>elején</i> rögzítik az akkor érvényes referencia-kamatlábon, és a periódus <i>végén</i> fizetik ki. Ezért a következő kifizetés mindig már ismert, csak az azutániak bizonytalanok.</p></div>
  <div><b>Komparatív előny</b><i>comparative advantage</i><p>Az a helyzet, amikor egy fél az egyik piacon <i>viszonylag</i> jobb feltételeket kap, mint a másikon, akkor is, ha mindkét piacon drágább a partnerénél. A közgazdaságtanból (Ricardo, nemzetközi kereskedelem) ismert gondolat a swapok klasszikus magyarázata.</p></div>
  <div><b>Közvetítő bank (dealer)</b><i>swap dealer</i><p>A két vállalat általában nem egymással, hanem egy-egy bankkal köt swapot. A bank a két ügylet különbözetén keresi a jutalékát, és ő viseli a partnerkockázatot, devizaswapnál gyakran az árfolyamkockázatot is.</p></div>
  <div><b>Kötvénymódszer</b><i>bond valuation approach</i><p>A swap értékelésének egyik módja: a kapott lábat egy kötvény vételének, a fizetett lábat egy kötvény kibocsátásának tekintjük. A swap értéke a két kötvény árának különbsége.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Az első nagy, nyilvános swapot 1981-ben kötötte a <b>Világbank és az IBM</b>: devizaswap volt, amelyben a Világbank dolláradósságát svájci frank és német márka kötelezettségre cserélték, mert a Világbank ezekben a devizákban drágán jutott volna hitelhez, az IBM-nek pedig éppen ilyen adóssága volt. Néhány éven belül megjelentek a kamatswapok, 1985-ben pedig a piac szereplői megalapították az ISDA-t, amely egységes szerződési keretet adott. Ma a kamatswap a világ legnagyobb származtatott piaca: a forgalomban lévő ügyletek névleges értéke a Nemzetközi Fizetések Bankja (BIS) adatai szerint több százezer milliárd dollár.</p>

<h3>Mire jó egy swap?</h3>
<p>A swap lényege, hogy <b>meg lehet változtatni egy meglévő pénzáramlás jellegét</b> anélkül, hogy az alapügyletet (a hitelt, a kötvényt) le kellene cserélni. Egy bank, amely fix kamatú lakáshiteleket adott, de változó kamatú betétekből finanszírozza magát, kamatkockázatot visel: ha a kamatok emelkednek, a betétekért többet kell fizetnie, a hitelekből viszont ugyanannyi jön be. Egy fix fizető swappal a fix bevételeket változóvá alakíthatja, és a kockázat eltűnik. Egy vállalat, amelyik olcsóbban jut fix hitelhez, de változót szeretne, felveheti a fixet, és swappal változóra cserélheti. A swap tehát egyszerre <b>fedezeti</b>, <b>finanszírozási</b> és (ha valaki kamatváltozásra fogad) <b>spekulációs</b> eszköz.</p>

<h3>Miért ér a változó kamatozású kötvény névértéket?</h3>
<p>A kötvénymódszer azon múlik, hogy a változó láb egy olyan kötvény, amely minden kamatfixáláskor pontosan a névértékét éri. Ezt hátulról előre lehet belátni.</p>
<details class="derive"><summary>Levezetés: a változó kamatozású kötvény ára a fixálás napján</summary>
<p>Nézzük az utolsó periódust, amely $t_{n-1}$-től $t_n$-ig tart. A $t_{n-1}$-ben rögzített kamat $L$, és ez éppen a piaci kamat erre a periódusra. A kötvény $t_n$-ben $N(1 + L\,\delta)$-t fizet ($\delta$ a periódus hossza években), és ezt a piaci kamattal kell visszadiszkontálni $t_{n-1}$-re:</p>
$$B(t_{n-1}) = \frac{N(1 + L\,\delta)}{1 + L\,\delta} = N$$
<p>Tehát $t_{n-1}$-ben, közvetlenül a kamatfixálás után a kötvény a névértékét éri. Lépjünk egyet vissza: $t_{n-2}$-ben a következő kifizetés a kamat, $N L' \delta$, plusz a $t_{n-1}$-beli érték, ami az előbb láttuk, $N$. A diszkontálás ugyanazzal a piaci kamattal történik, ezért ismét $N$ jön ki. Ez minden fixálásra megismételhető.</p>
<p>Két fixálás között a következő kifizetés már rögzített ($N + N L_{\text{rögz}}\,\delta$), és utána a kötvény ismét $N$-t ér, ezért:</p>
$$B_{\text{változó}}(t) = \frac{N + N\,L_{\text{rögz}}\,\delta}{(1 + r)^{\tau}}, \qquad \tau = \text{a következő kifizetésig hátralévő idő}$$
</details>
<details class="derive"><summary>Levezetés: a swapráta (par swapráta)</summary>
<p>Szerződéskor a fix kamatot úgy választják meg, hogy a swap értéke nulla legyen, tehát a fix kötvény is a névértéket érje. Éves fizetésekkel és $P(t)$ diszkontfaktorokkal, $N = 1$ névértékre:</p>
$$c\sum_{k=1}^{n} P(k) + P(n) = 1 \quad\Rightarrow\quad c = \frac{1 - P(n)}{\sum_{k=1}^{n} P(k)}$$
<p>Ez a <b>swapráta</b>: az a fix kamat, amelyet a piac ma bármilyen változó kamatért cserébe elfogad. Valójában egy par kötvény kuponja, ezért a swapgörbe a par hozamgörbe.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Egyik fél sem megy csődbe (nincs partnerkockázat).</b> Az értékelés feltételezi, hogy minden ígért fizetés megérkezik. A valóságban a pozitív értékű swap egy követelés a partnerrel szemben, és ha az csődbe megy, a követelés elveszhet. Ezt kezeli a fedezet (biztosíték) és a CVA (hitelértékelési korrekció), amely a PKK tárgyban kerül elő.</p>
<p><b>2. A változó kamat a piaci kamat, és ugyanazzal a görbével diszkontálunk.</b> A „változó kötvény = névérték” levezetés csak akkor igaz, ha a kifizetést ugyanazzal a kamattal diszkontáljuk, amellyel fixálták. Ha a referencia-kamat és a diszkontáló görbe eltér (ma ez a helyzet, mert a fedezett ügyleteket a kockázatmentes egynapos kamattal diszkontálják), akkor ez csak közelítés.</p>
<p><b>3. Súrlódásmentes piac.</b> Nincs tranzakciós költség és adó, a hitelek tetszőleges összegben felvehetők a megadott kamatokon. A komparatív előny számításánál ez biztosítja, hogy a nyereség valóban elosztható legyen.</p>
<p><b>4. A komparatív előny tartós és valódi.</b> A klasszikus magyarázat feltételezi, hogy a két kamatkülönbség eltérése egy valódi piaci tökéletlenség. Valójában gyakran a hitelkockázat szerkezetét tükrözi: egy gyengébb cég rövid távú, változó kamatú hitelét a bank időről időre átárazhatja, a hosszú fix hitelnél viszont az egész futamidőre vállal kockázatot. Ezért a „nyereség” egy része a kockázat átrendezése, nem ingyenpénz.</p>
<p><b>5. Devizaswapnál ismert a jövőbeli árfolyam várható szintje, vagy valaki viseli a kockázatot.</b> A két deviza kamatai csak árfolyammal vethetők össze. Ha a fizetések devizát váltanak, valakinek viselnie kell az árfolyamkockázatot; a gyakorló feladatokban ezt a közvetítő bank vállalja. Az értékelésnél a határidős árfolyamot a fedezett kamatparitás adja.</p>
</div>
</section>

<section class="sec" id="sw-mi">
<h2><span class="num">1</span>A kamatswap pénzáramlásai</h2>
<p>A legegyszerűbb („plain vanilla”) kamatswapban az egyik fél évente fix kamatot fizet egy névleges tőkére, a másik az év elején fixált referencia-kamatot. A gyakorlatban a két fizetést nettósítják: csak a különbözetet utalja az, akinek többet kell fizetnie.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A fix fizető nettó kapott összege a k-adik év végén</span>$$CF_k = N\,(L_{k-1} - c)\,\delta$$<p class="small">$L_{k-1}$ a periódus elején fixált változó kamat, $c$ a fix kamat, $\delta$ a periódus hossza (itt 1 év).</p></div>
  <div class="fcard"><span class="flabel">Példa: fix hitel átalakítása változóvá</span>$$\underbrace{-c_{\text{hitel}}}_{\text{fix hitel}} + \underbrace{c - L}_{\text{fix kapó swap}} = -L - (c_{\text{hitel}} - c)$$<p class="small">A fix hitel és a fix kapó swap együtt változó kamatú hitelt ad.</p></div>
</div>
<h3>Ki kinek fizet? Egy tipikus vállalati kamatswap</h3>
<p>Egy vállalat 5 évre változó kamatozású hitelt vett fel (BUBOR + 1%), de fél a kamatemelkedéstől. Nem a hitelt cseréli le (az drága és lassú volna), hanem mellé köt egy kamatswapot egy bankkal: a banknak fix 5%-ot fizet, a banktól BUBOR-t kap. A kapott BUBOR pontosan fedezi a hitel változó részét, így a vállalat ténylegesen fix 6%-ot fizet, akármerre mozog a BUBOR.</p>
<div class="deal" data-deal="irs"></div>
<p>Időben ábrázolva (100 millió Ft névleges tőke, feltételezett BUBOR-pálya): a fix láb minden évben ugyanannyi, a változó láb az év elején fixált BUBOR szerint mozog, és ténylegesen csak a különbözetet utalják. A névleges tőke sosem cserél gazdát, csak a kamatok kiszámításához kell.</p>
<div class="deal" data-deal="irs-cf"></div>
<div class="viz" id="viz-flows"></div>
</section>

<section class="sec" id="sw-kotes">
<h2><span class="num">2</span>Hogyan jön létre egy swapügylet?</h2>
<p>A swap nem tőzsdei termék, hanem két fél közötti, egyedileg megkötött szerződés (tőzsdén kívüli, angolul <i>over-the-counter, OTC</i>). Ezért a kötés menete inkább egy hitelszerződéshez hasonlít, mint egy részvényvásárláshoz. Az alábbi lépések egy vállalat és egy bank közötti kamatswapot követnek végig, a fenti példával.</p>
<ol class="steps">
  <li><b>Az igény: a kockázat azonosítása</b><span class="who">vállalati pénzügy (treasury)</span><p>A vállalat észreveszi, hogy 1 milliárd forintos, BUBOR-alapú hitelének kamata a jegybanki kamatemeléssel nőhet. A fedezési politikája szerint a kamatkockázat egy részét fixálni kell. Eldönti a fedezendő összeget, a futamidőt (a hitel lejáratáig) és azt, hogy fix kamatot akar fizetni.</p></li>
  <li><b>Keretszerződés és ügyfélminősítés</b><span class="who">jogi háttér, egyszer kell megkötni</span><p>Mielőtt bármilyen swapot kötnének, a felek aláírnak egy keretszerződést. Nemzetközileg ez az <b>ISDA Master Agreement</b> (az International Swaps and Derivatives Association mintája, 1992-es vagy 2002-es változat): rögzíti a nemteljesítés eseteit, a nettósítást és a felmondás menetét. Az egyedi eltéréseket a hozzá csatolt <i>Schedule</i> tartalmazza, a biztosítékadás szabályait a <b>CSA</b> (Credit Support Annex). Hazai vállalati ügyfeleknél gyakran a bank saját, ISDA-mintára épülő treasury keretszerződése tölti be ezt a szerepet. A bank az uniós befektetővédelmi szabályok (MiFID II) szerint ügyfélkategóriába sorolja a céget, és felméri, érti-e a termék kockázatát.</p></li>
  <li><b>Árajánlatkérés</b><span class="who">vállalat → több bank</span><p>A vállalat árajánlatot kér (angolul <i>request for quote</i>). A bank kétoldalú árat ad, például az 5 éves forint kamatswapra „6,10% – 6,20%”: 6,10%-ot fizet, ha ő fizeti a fixet, és 6,20%-ot kér, ha az ügyfél fizeti. A különbség a bank árrése, amelybe beépíti az ügyfél hitelkockázatát is, hiszen ha a cég csődbe megy, a swap pozitív értéke elveszhet. A cég több bankot is megkérdez, és a legjobb árat választja.</p></li>
  <li><b>Kötés: a paraméterek rögzítése</b><span class="who">telefonon (rögzített vonalon) vagy elektronikus platformon</span><p>A kötés pillanatában szóban vagy elektronikusan megállapodnak a lényeges feltételekben: <b>névleges tőke</b> (1 mrd Ft), <b>kezdőnap</b> (tipikusan a kötés utáni második munkanap), <b>lejárat</b> (5 év), <b>fix kamat</b> (6,20%), <b>változó index és tenor</b> (3 havi BUBOR), <b>fizetési gyakoriság</b> lábanként, <b>napszámítási konvenció</b> (például a fix láb tényleges/365, a változó tényleges/360, lásd a <a href="#/bnp/hozamok">Hozamok</a> fejezetet), a <b>munkaszüneti napok szabálya</b> (ha a fizetési nap ünnepre esik, a következő munkanapra tolódik) és az, hogy ki számolja a kifizetéseket (<i>calculation agent</i>, általában a bank). A szerződés ezzel létrejött.</p></li>
  <li><b>Megerősítés</b><span class="who">bank → vállalat, írásban</span><p>A bank írásos visszaigazolást (<i>confirmation</i>) küld az összes paraméterrel, amelyet a cég ellenőriz és visszaigazol. Ez a dokumentum a keretszerződéssel együtt alkotja a teljes szerződést. Ha eltérés van, most kell kiderülnie, nem az első fizetéskor.</p></li>
  <li><b>A bank fedezi magát</b><span class="who">bank → bankközi piac</span><p>A bank nem akar kamatkockázatot tartani, ezért egy másik banknál (vagy több kisebb ügyletből összesítve) köt egy ellentétes swapot: ott ő fizet fixet, például 6,12%-ot. A két swap között a bank a különbözetet (itt 8 bázispontot) keresi meg, kamatkockázat nélkül. Neki csak a partnerek hitelkockázata marad.</p></li>
  <li><b>Központi elszámolás és biztosíték</b><span class="who">bankok → központi szerződő fél</span><p>A 2008-as válság után a G20 (2009) előírta, hogy a szabványos swapokat központi szerződő félen (<i>central counterparty, CCP</i>, például az LCH SwapClear) keresztül kell elszámolni. Az EU-ban ezt az EMIR rendelet, az USA-ban a Dodd–Frank-törvény írja elő. A CCP belép a két bank közé, és mindkettőnek ő lesz a partnere. Naponta átértékeli a swapokat, és a vesztes féltől <b>változó letétet</b> (variation margin) szed, ezen felül mindkét féltől <b>kezdő letétet</b> (initial margin) tart. Így egy bank csődje nem dönti magával a partnereit. A kisebb vállalatok mentesülnek ez alól; az ő swapjuk kétoldalú marad, gyakran biztosíték nélkül, ezért a bank magasabb felárat kér.</p></li>
  <li><b>Adatszolgáltatás</b><span class="who">mindkét fél, kötés utáni munkanapon</span><p>Az EU-ban minden derivatív ügyletet jelenteni kell egy kereskedési adattárnak (<i>trade repository</i>), hogy a felügyeletek lássák a rendszerszintű kockázatokat. Ehhez a cégnek is kell egy nemzetközi jogalany-azonosító (LEI kód).</p></li>
  <li><b>Az élettartam alatt</b><span class="who">5 évig, negyedévente</span><p>Minden kamatperiódus elején rögzítik (fixálják) az aktuális 3 havi BUBOR-t, a periódus végén kiszámolják mindkét lábat, és csak a különbözetet utalják. A bank előtte értesítőt küld az összegekről. A cég könyvelése a swapot piaci értéken tartja nyilván, és ha fedezeti elszámolást alkalmaz, a hitellel együtt mutatja ki.</p></li>
  <li><b>Lezárás</b><span class="who">lejárat vagy előtörlesztés</span><p>A swap rendesen a lejáratkor szűnik meg. Ha a cég korábban visszafizeti a hitelt, a swapot is le kell zárnia: ekkor a swap aktuális piaci értékét (<a href="#sw-ertek">kötvénymódszerrel</a> számolva) az egyik fél kifizeti a másiknak. Ha a kamatok azóta estek, a fix fizető cégnek kell fizetnie. Másik lehetőség egy ellentétes swap kötése vagy a szerződés átruházása egy harmadik félre (<i>novation</i>).</p></li>
</ol>
<p>A szereplők és a köztük futó áramlások egy ábrán. A vállalat csak a saját bankjával áll kapcsolatban; a bank a kockázatot továbbadja, a bankközi swapokat pedig a központi szerződő fél számolja el:</p>
<div class="deal" data-deal="struct"></div>
</section>

<section class="sec" id="sw-tipusok">
<h2><span class="num">3</span>Swaptípusok rajzokban</h2>
<p>A „swap” szó csak annyit jelent, hogy két fél pénzáramlásokat cserél egy előre rögzített szabály szerint. Hogy mit cserélnek, abban nagyon különbözhetnek. Az alábbi ábrákon a nyilak a pénz útját mutatják; a kék és a zöld nyíl a két láb.</p>

<div class="dtype"><h4>Kamatswap: fix kamat változóra<small>plain vanilla interest rate swap</small></h4>
<div class="deal" data-deal="t-irs"></div>
<p>A leggyakoribb swap. Az egyik fél fix kamatot fizet, a másik egy referencia-kamatot (BUBOR, EURIBOR, €STR, SOFR). Tőkét nem cserélnek, a kifizetéseket nettósítják. Változatai: <b>amortizáló swap</b> (a névleges tőke a hitel törlesztésével együtt csökken), <b>forward induló swap</b> (később kezdődik), <b>step-up swap</b> (a fix kamat előre rögzítetten emelkedik).</p>
<div class="meta"><span>Tőkecsere: <b>nincs</b></span><span>Ki használja: <b>vállalatok hitelfedezésre, bankok mérlegkezelésre</b></span><span>Kockázat: <b>kamatláb</b></span></div></div>

<div class="dtype"><h4>Bázisswap: változó kamat másik változóra<small>basis swap</small></h4>
<div class="deal" data-deal="t-basis"></div>
<p>Mindkét láb változó, de más referenciához kötött: például 3 havi BUBOR 6 havi BUBOR-ra, vagy EURIBOR €STR-re. Egy kis felárat (bázis) adnak az egyik lábhoz, mert a két kamat nem pontosan egyformán mozog. Olyan bankok használják, amelyek egyik indexhez kötött hitelt adnak, de másik indexhez kötött forrásuk van.</p>
<div class="meta"><span>Tőkecsere: <b>nincs</b></span><span>Ki használja: <b>bankok</b></span><span>Kockázat: <b>két kamatindex eltérése</b></span></div></div>

<div class="dtype"><h4>Egynapos kamatindexhez kötött swap<small>overnight indexed swap, OIS</small></h4>
<div class="deal" data-deal="t-ois"></div>
<p>A változó láb a napi (overnight) bankközi kamatok kamatos kamattal felhalmozott értéke a periódusra (euróban €STR, dollárban SOFR, forintban HUFONIA). Mivel a napi kamat szinte csak a jegybanki alapkamattól függ, az OIS-ráta a piac alapkamat-várakozását mutatja, és ma ezzel diszkontálják a biztosítékkal fedezett derivatívákat.</p>
<div class="meta"><span>Tőkecsere: <b>nincs</b></span><span>Ki használja: <b>bankok, jegybanki várakozások mérése</b></span><span>Kockázat: <b>jegybanki kamatpálya</b></span></div></div>

<div class="dtype"><h4>Devizaswap (kamat- és tőkecsere két devizában)<small>cross-currency swap</small></h4>
<div class="deal" data-deal="t-ccs"></div>
<p>Két devizában számolt kamatot cserélnek, és a tőkét is: az elején odaadják, a végén visszakapják, ugyanazon az árfolyamon. A lábak lehetnek fix–fix, fix–változó vagy változó–változó. Tipikus felhasználás: egy magyar cég dollárkötvényt bocsát ki, mert ott olcsóbb, de forintra van szüksége; a swappal forintkötelezettséggé alakítja. A <a href="#sw-deviza">devizaswap részben</a> lépésről lépésre végigmegyünk rajta.</p>
<div class="meta"><span>Tőkecsere: <b>van, az elején és a végén</b></span><span>Ki használja: <b>devizában eladósodott cégek, államok, bankok</b></span><span>Kockázat: <b>árfolyam és két kamat</b></span></div></div>

<div class="dtype"><h4>Devizacsere ügylet (rövid lejáratú)<small>FX swap</small></h4>
<div class="deal-grid"><div class="deal" data-deal="t-fxs"></div><div class="deal" data-deal="t-fxs2"></div></div>
<p>Nevében hasonló, de más termék: egy azonnali devizavétel és egy vele egyidejűleg kötött határidős visszaeladás. Közben nincs kamatfizetés, a két deviza kamatkülönbsége a határidős árfolyamban (a <a href="#/bnp/kifizetes">fedezett kamatparitás</a> szerint) jelenik meg. Lényegében biztosítékkal fedezett hitel egy másik devizában. A bankok a napi likviditáskezeléshez használják, az MNB pedig devizacsere-tendereken így ad a bankoknak forint- vagy devizalikviditást.</p>
<div class="meta"><span>Tőkecsere: <b>van, az elején és a végén, eltérő árfolyamon</b></span><span>Futamidő: <b>tipikusan 1 naptól 1 évig</b></span><span>Kockázat: <b>kamatkülönbség, partnerkockázat</b></span></div></div>

<div class="dtype"><h4>Részvényswap, teljeshozam-swap<small>equity swap, total return swap</small></h4>
<div class="deal" data-deal="t-trs"></div>
<p>Az egyik fél egy részvény vagy index teljes hozamát fizeti (árfolyamváltozás plusz osztalék; ha az árfolyam esik, a különbözetet ő kapja), a másik változó kamatot és felárat. Aki a hozamot kapja, gazdaságilag olyan, mintha hitelből vette volna meg a részvényt, de nem kell megvennie. Ezért alkalmas tőkeáttételre és rejtett pozíciók építésére is: az Archegos alap 2021-es összeomlása ilyen swapokon keresztül okozott a bankoknak több mint 10 milliárd dolláros veszteséget.</p>
<div class="meta"><span>Tőkecsere: <b>nincs</b></span><span>Ki használja: <b>fedezeti alapok, bankok</b></span><span>Kockázat: <b>részvényár, partnerkockázat</b></span></div></div>

<div class="dtype"><h4>Árupiaci swap<small>commodity swap</small></h4>
<div class="deal" data-deal="t-cmd"></div>
<p>Egy árupiaci termék (olaj, kerozin, gáz, áram, búza) fix ára cserélődik a piaci átlagárra, egy megadott mennyiségre. Egy légitársaság fix árat fizet a banknak, és a piaci átlagárat kapja tőle; a kerozint továbbra is piaci áron veszi a szállítótól, de a kettő együtt fix üzemanyagköltséget ad. Fizikai áru nem cserél gazdát a swapban, csak a különbözetet számolják el.</p>
<div class="meta"><span>Tőkecsere: <b>nincs (csak árkülönbözet)</b></span><span>Ki használja: <b>légitársaságok, energiacégek, termelők</b></span><span>Kockázat: <b>áruár</b></span></div></div>

<div class="dtype"><h4>Hitel-nemteljesítési csereügylet<small>credit default swap, CDS</small></h4>
<div class="deal" data-deal="t-cds"></div>
<p>A védelem vevője rendszeres díjat (a CDS-felárat, bázispontban) fizet; ha a referencia-adós (egy cég vagy állam) csődbe megy, az eladó megtéríti a veszteséget: a névérték és a visszaszerzett érték különbségét. Nevében swap, de gazdaságilag egy hitelbiztosítás. A CDS-felár a piac szerinti csődkockázat mércéje; a Magyarországra szóló 5 éves CDS-felárat például az állam kockázatának jelzőszámaként idézik. A hitelkockázattal a Pénzügyi Kockázatok Kezelése tárgy részletesen foglalkozik.</p>
<div class="meta"><span>Tőkecsere: <b>csak csőd esetén fizet az eladó</b></span><span>Ki használja: <b>bankok, kötvénybefektetők, spekulánsok</b></span><span>Kockázat: <b>hitel (csőd)</b></span></div></div>
</section>

<section class="sec" id="sw-komp">
<h2><span class="num">4</span>Komparatív előny: miért éri meg mindkét félnek?</h2>
<p>A klasszikus gyakorló feladat: két vállalat különböző feltételekkel jut fix és változó hitelhez, és mindkettő a „másik fajtát” szeretné. Lehet, hogy az egyik mindkét piacon olcsóbban kap hitelt (abszolút előny), de a két piacon nem ugyanannyival. Ott érdemes hitelt felvennie, ahol a <b>viszonylagos</b> előnye nagyobb, a másiknak pedig ott, ahol a hátránya kisebb. Utána a swap átfordítja mindkettőjük kamatait a kívánt formára.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A teljes megtakarítás</span>$$G = (A_{\text{vált}} - B_{\text{vált}}) - (A_{\text{fix}} - B_{\text{fix}})$$<p class="small">A két kamatkülönbség eltérése. Ha pozitív, A-nak a fix piacon van komparatív előnye.</p></div>
  <div class="fcard"><span class="flabel">Elosztás</span>$$G = \text{bank jutaléka} + \text{A nyeresége} + \text{B nyeresége}$$<p class="small">A felek a feladatban megadott arányban osztoznak a jutalék utáni maradékon.</p></div>
</div>
<div class="viz" id="viz-comp"></div>
</section>

<section class="sec" id="sw-deviza">
<h2><span class="num">5</span>Devizaswap</h2>
<p>A devizaswapban két különböző devizában számolt kamatfizetéseket cserélnek, és a tőkét is kicserélik: az elején az egyik fél odaadja a saját devizáját, a végén visszakapja. A komparatív előny logikája ugyanaz, mint a kamatswapnál, csak a „fix és változó” helyett a „forint és dollár” a két piac. Az előző ábrán a „Devizaswap” gombbal válthatsz a gyakorló feladat adataira (A: forint 8%, dollár 2%; B: forint 10%, dollár 1%; jutalék 60 bázispont).</p>
<div class="tiles">
  <div class="tile t1"><b>Az árfolyamkockázat</b><p>Ha a bank az egyik vállalattól forintot kap és a másiknak dollárt fizet, a különbözete két devizában keletkezik, és a forint–dollár árfolyam mozgása ezt megváltoztatja. A feladatban a bank vállalja ezt a kockázatot, a vállalatok saját devizában fizetnek és kapnak.</p></div>
  <div class="tile t2"><b>Értékelés</b><p>A devizaswap is két kötvény különbsége, de a két kötvény más devizában van. Mindkettőt a saját deviza hozamgörbéjével diszkontáljuk, majd a mai azonnali árfolyamon közös devizára váltjuk.</p></div>
</div>
<h3>A devizaswap három szakasza rajzban</h3>
<p>A gyakorló feladat ügyletén (cégünk 950 ezer eurót és 850 ezer dollárt cserélt, 4% euró- és 6% dollárkamattal, 4 évre) a pénz útja. A cég kezdetben eurót ad és dollárt kap, ezért évente az euró kamatát kapja és a dollárét fizeti, a végén pedig visszacserélik a tőkét, ugyanazon az összegen.</p>
<div class="deal-grid"><div class="deal" data-deal="ccs-1"></div><div class="deal" data-deal="ccs-2"></div><div class="deal" data-deal="ccs-3"></div></div>
<p>Ugyanez idővonalon, a cég szemszögéből (ezer egységben; felfelé nyíl: kap, lefelé: fizet). Jól látszik, hogy az euró láb egy megvásárolt euró kötvény, a dollár láb egy kibocsátott dollár kötvény pénzáramlása:</p>
<div class="deal" data-deal="ccs-cf"></div>
<details class="derive"><summary>Kidolgozott példa: devizaswap értéke két év után (gyakorló feladat)</summary>
<p>Cégünk két éve négyéves devizaswapot kötött: évente 950 ezer euró 4%-os kamatát kapja, és 850 ezer dollár 6%-os kamatát fizeti. Kötéskor minden pénzáramlás jelenértéke a névérték volt, tehát a görbék akkor 4%-on (euró) és 6%-on (dollár) voltak vízszintesek. Ma, közvetlenül a kamatfizetés után az euró görbe 2%, a dollár görbe 3%. A mai árfolyam a két évvel ezelőtti, mára szóló határidős árfolyam.</p>
<p><b>1. A kötéskori azonnali és a mára szóló határidős árfolyam.</b> Kötéskor a két láb értéke egyenlő volt, ezért $S_0 = 850/950 = 0{,}8947$ dollár/euró. A fedezett kamatparitás szerint a két évre szóló határidős árfolyam:</p>
$$F_{0,2} = S_0\Big(\frac{1{,}06}{1{,}04}\Big)^2 = 0{,}8947\cdot 1{,}0388 = 0{,}9295\ \$/€$$
<p><b>2. Az euró láb (kapott) mint kötvény, 2%-kal diszkontálva.</b> Évente $38$ ezer euró kamat, a végén plusz a tőke:</p>
$$B_€ = \frac{38}{1{,}02} + \frac{988}{1{,}02^2} = 37{,}25 + 949{,}64 = 986{,}89\ \text{ezer €}$$
<p><b>3. A dollár láb (fizetett), 3%-kal diszkontálva:</b></p>
$$B_\$ = \frac{51}{1{,}03} + \frac{901}{1{,}03^2} = 49{,}51 + 849{,}28 = 898{,}79\ \text{ezer \$}$$
<p><b>4. A pozíció értéke euróban:</b> a dollár lábat átváltjuk a mai árfolyamon.</p>
$$V = 986{,}89 - \frac{898{,}79}{0{,}9295} = 986{,}89 - 966{,}98 = 19{,}90\ \text{ezer €}$$
<p>A pozíció nyereséges. Saját devizájában a fizetett dollár láb értéke nőtt jobban (5,7%-kal, a kapott euró lábé 3,9%-kal), de közben a dollár 3,9%-kal gyengült az euróval szemben (0,8947-ről 0,9295 dollár/euróra), így euróban a tartozás kevésbé nőtt, mint a követelés.</p>
</details>
</section>

<section class="sec" id="sw-ertek">
<h2><span class="num">6</span>Értékelés kötvénymódszerrel</h2>
<p>A fix fizető fél pozíciója olyan, mintha kibocsátott volna egy fix kamatozású kötvényt (ezt fizeti), és vett volna egy változó kamatozásút (ezt kapja). A swap értéke a két kötvény árának különbsége. A változó kötvény értékéhez elég a következő, már rögzített kifizetés, mert utána a kötvény ismét a névértéket éri.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fix kötvény</span>$$B_{\text{fix}} = \sum_{k} \frac{c\,N}{(1+r)^{t_k}} + \frac{N}{(1+r)^{t_n}}$$</div>
  <div class="fcard"><span class="flabel">Változó kötvény</span>$$B_{\text{változó}} = \frac{N + N\,L_{\text{rögz}}}{(1+r)^{t_1}}$$</div>
</div>
<div class="viz" id="viz-value"></div>
<p>Egy most kötött swap értéke nulla. Később a kamatok mozgásával a swap értéke eltávolodik a nullától: ha a kamatok emelkednek, a fix kötvény ára jobban esik (hosszabb az átlagideje), mint a változóé, ezért a <b>fix fizető nyer</b>. A fix fizető swap tehát kamatemelkedés elleni fedezet.</p>
</section>

<section class="sec" id="sw-rata">
<h2><span class="num">7</span>A swapráta és a hozamgörbe</h2>
<p>Szerződéskor a fix kamatot (swaprátát) úgy állítják be, hogy a swap értéke nulla legyen. A különböző futamidejű swapráták a <b>swapgörbét</b> adják, amely a piac egyik legfontosabb hozamgörbéje: a bankok ehhez árazzák a fix kamatú hiteleket.</p>
<div class="fcard wide"><span class="flabel">Swapráta (éves fizetés)</span>$$c_n = \frac{1 - P(n)}{\sum_{k=1}^{n} P(k)}$$</div>
<div class="viz" id="viz-rate"></div>
</section>

<section class="sec" id="sw-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „Kamatswapban a névleges tőkét is kicserélik.”</b><p class="ok">✓ Kamatswapban csak a kamatok cserélődnek (nettósítva); a tőkecsere a devizaswap sajátja.</p></div>
  <div class="bad"><b>✗ „A swap azért éri meg, mert az egyik fél mindenhol olcsóbb.”</b><p class="ok">✓ Az abszolút előny nem elég; a nyereség a két kamatkülönbség <i>eltéréséből</i> (komparatív előny) jön.</p></div>
  <div class="bad"><b>✗ „A változó kötvény értéke mindig a névérték.”</b><p class="ok">✓ Csak a kamatfixálás napján. Közben a következő, már rögzített kifizetés diszkontált értéke.</p></div>
  <div class="bad"><b>✗ „Kamatemelkedéskor a fix fizető veszít.”</b><p class="ok">✓ Nyer: a fizetett fix láb értéke csökken, a kapott változó lábé alig változik.</p></div>
  <div class="bad"><b>✗ „A swapnyereség ingyenpénz.”</b><p class="ok">✓ Részben a hitelkockázat átrendezése: a változó hitelt a bank átárazhatja, a fixet nem.</p></div>
</div>
</section>

<section class="sec" id="sw-quiz">
<h2><span class="num">9</span>Gyakorló kérdések (a BNP gyakorló feladatsor alapján)</h2>
<div class="quiz">
<details><summary>A: fix 10%, változó B+1,4%. B: fix 9,7%, változó B+0,7%. A változót, B fixet szeretne. Tervezz swapot 10 bp jutalékkal, egyformán vonzóan!</summary>
<div class="ans">Különbségek: fix $0{,}3\%$, változó $0{,}7\%$, tehát A-nak a fix piacon van komparatív előnye. Teljes nyereség $0{,}7 - 0{,}3 = 0{,}4\%$, jutalék után $0{,}3\%$, fejenként $0{,}15\%$. A felvesz fix 10%-ot, B változó B+0,7%-ot. Végső költség: A: B+1,25%, B: 9,55%. Egy lehetséges swap: a bank A-nak 10%-ot fizet, A a banknak B+1,25%-ot; B a banknak 9,55%-ot fizet, a bank B-nek B+0,7%-ot. A bank: $(9{,}55 - 10) + (1{,}25 - 0{,}7) = 0{,}10\%$.</div></details>
<details><summary>Kamatswap: évente 3% fixet cserélnek változóra, hátralévő futamidő 2,25 év, a következő (negyedév múlva esedékes) változó kifizetést 9 hónapja 5%-on rögzítették, az effektív görbe 2%-on vízszintes. Mennyit ér a swap a fix fizetőnek (100-as névértékre)?</summary>
<div class="ans">$B_{\text{vált}} = 105/1{,}02^{0{,}25} = 104{,}48$. $B_{\text{fix}} = 3/1{,}02^{0{,}25} + 3/1{,}02^{1{,}25} + 103/1{,}02^{2{,}25} = 104{,}42$. Érték: $104{,}48 - 104{,}42 = +0{,}06$.</div></details>
<details><summary>A: forint 8%, dollár 2%. B: forint 10%, dollár 1%. A dollárt, B forintot szeretne. Jutalék 60 bp, egyenlő elosztás, a bank viseli az árfolyamkockázatot.</summary>
<div class="ans">Forintban A $2\%$-kal olcsóbb, dollárban $1\%$-kal drágább: A-nak a forintpiacon van komparatív előnye. Nyereség $2 + 1 = 3\%$, jutalék után $2{,}4\%$, fejenként $1{,}2\%$. A forintot vesz fel 8%-on, B dollárt 1%-on. Végső költség: A dollárban $2 - 1{,}2 = 0{,}8\%$, B forintban $10 - 1{,}2 = 8{,}8\%$.</div></details>
<details><summary>A devizaswapos példában (950 ezer euró 4%-át kapjuk, 850 ezer dollár 6%-át fizetjük, 2 év van hátra, az euró görbe 2%, a dollár görbe 3%) mennyit ér a pozíció euróban?</summary>
<div class="ans">Kb. 19,9 ezer euró (lásd a kidolgozott példát a Devizaswap részben).</div></details>
<details><summary>A kamatok váratlanul emelkednek. Ki nyer: a fix fizető vagy a fix kapó?</summary>
<div class="ans">A fix fizető. A fix kötvény (amit „kibocsátott”) ára esik, a változó kötvény ára a következő fixálásnál visszaáll a névértékre.</div></details>
<details><summary>Mekkora egy most kötött, piaci swapráta melletti swap értéke?</summary>
<div class="ans">Nulla: a swaprátát éppen úgy választják meg, hogy a fix és a változó láb értéke egyenlő legyen.</div></details>
</div>
</section>
`;

  // eltérő előjelű sáv (a nulla középen), a .dbar stílusokkal
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / mx * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- 1. Pénzáramlások ----------
  function vizFlows(root) {
    const f = frame(root, 'Egy 5 éves kamatswap nettó pénzáramlásai a fix fizető szemszögéből', 'Névleges tőke 100, éves fizetés. A változó kamatot minden év elején fixálják, év végén fizetik.');
    const c = slider(f.ctr, { label: 'Fix kamat c', min: 0.01, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const L0 = slider(f.ctr, { label: 'Kezdő változó kamat', min: 0.01, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const dL = slider(f.ctr, { label: 'Változás évente', min: -0.015, max: 0.015, step: 0.0025, value: 0.005, format: v => (v >= 0 ? '+' : '') + p2(v) }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.plot.appendChild(bars);
    function upd() {
      const L = [0, 1, 2, 3, 4].map(k => Math.max(0, L0.value + k * dL.value)), cf = L.map(l => 100 * (l - c.value)), tot = cf.reduce((a, b) => a + b, 0);
      const mx = Math.max(...cf.map(Math.abs), Math.abs(tot), 0.5);
      bars.innerHTML = cf.map((v, k) => dbar(`${k + 1}. év (L = ${p2(L[k])})`, v, mx, (v >= 0 ? '+' : '') + n2(v))).join('') + dbar('Összesen (diszkontálás nélkül)', tot, mx, (tot >= 0 ? '+' : '') + n2(tot), true);
      f.out.innerHTML = `<span>A zöld (pozitív) sáv: a fix fizető kap, a narancs: ő fizet.</span>`;
      explain(f.calc, null, [
        ['Az első év kamata már a szerződéskor ismert, mert az év elején fixálják. A fix fizető ennyit kap a változó lábon és ennyit fizet a fix lábon:', String.raw`\text{kap: } 100\cdot ${Pc(L[0])} = ${F(100 * L[0])}, \qquad \text{fizet: } 100\cdot ${Pc(c.value)} = ${F(100 * c.value)}`],
        ['A két fizetést nettósítják, csak a különbözetet utalják:', String.raw`CF_1 = 100\,(L_0 - c) = 100\,(${Pc(L[0])} - ${Pc(c.value)}) = ${F(cf[0])}`],
        [`A későbbi évek változó kamata ma még nem ismert. Az ábra azt mutatja, mi történik, ha évente ${p2(dL.value)}-kal változik. Az 5. évben:`, String.raw`CF_5 = 100\,(${Pc(L[4])} - ${Pc(c.value)}) = ${F(cf[4])}`],
        [tot > 0 ? 'Összességében a fix fizető nyer, mert a változó kamatok átlagosan a fix kamat felett vannak. Ezért véd a fix fizető swap a kamatemelkedés ellen.'
          : tot < 0 ? 'Összességében a fix fizető fizet többet, mert a változó kamatok átlagosan a fix kamat alatt maradnak. Csökkenő kamatoknál a fix kapó jár jobban.'
          : 'A nettó fizetések összege nulla: a változó kamatok átlaga éppen a fix kamat.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Komparatív előny (kamat- és devizaswap) ----------
  function vizComp(root) {
    const f = frame(root, 'Swap tervezése komparatív előnyből', 'A változó (devizaswapnál dollár) hitelt, B fix (forint) hitelt szeretne. A csúszkákkal a hitelkamatokat, a jutalékot és a nyereség elosztását állíthatod.');
    let mode = 'kamat';
    const modes = { kamat: { X: 'fix', Y: 'változó', fy: v => 'B+' + p2(v), fx: p2, v: [0.10, 0.014, 0.097, 0.007, 0.001] },
      deviza: { X: 'forint', Y: 'dollár', fy: p2, fx: p2, v: [0.08, 0.02, 0.10, 0.01, 0.006] } };
    const btns = document.createElement('div'); btns.className = 'controls';
    [['kamat', 'Kamatswap (1. feladat)'], ['deviza', 'Devizaswap (7. feladat)']].forEach(([k, l]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l;
      b.addEventListener('click', () => { mode = k; const m = modes[k]; [ax, ay, bx, by, fee].forEach((s, i) => { s.value = m.v[i]; });
        const lab = k === 'kamat' ? ['A: fix kamat', 'A: változó (BUBOR + felár)', 'B: fix kamat', 'B: változó (BUBOR + felár)'] : ['A: forinthitel kamata', 'A: dollárhitel kamata', 'B: forinthitel kamata', 'B: dollárhitel kamata'];
        [ax, ay, bx, by].forEach((s, i) => { s.label = lab[i]; }); upd(); }); btns.appendChild(b);
    });
    f.ctr.before(btns);
    const ax = slider(f.ctr, { label: 'A: fix kamat', min: 0.005, max: 0.15, step: 0.001, value: 0.10, format: p2 }, upd);
    const ay = slider(f.ctr, { label: 'A: változó (BUBOR + felár)', min: 0, max: 0.05, step: 0.001, value: 0.014, format: v => (mode === 'kamat' ? 'B+' : '') + p2(v) }, upd);
    const bx = slider(f.ctr, { label: 'B: fix kamat', min: 0.005, max: 0.15, step: 0.001, value: 0.097, format: p2 }, upd);
    const by = slider(f.ctr, { label: 'B: változó (BUBOR + felár)', min: 0, max: 0.05, step: 0.001, value: 0.007, format: v => (mode === 'kamat' ? 'B+' : '') + p2(v) }, upd);
    const fee = slider(f.ctr, { label: 'Bank jutaléka', min: 0, max: 0.01, step: 0.0005, value: 0.001, format: v => num(0)(v * 1e4) + ' bp' }, upd);
    const sh = slider(f.ctr, { label: 'A része a nyereségből', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const box = document.createElement('div'); box.className = 'swapflow'; f.plot.appendChild(box);
    function upd() {
      const m = modes[mode], fy = m.fy, fx = m.fx;
      const dX = ax.value - bx.value, dY = ay.value - by.value, G = dY - dX, net = G - fee.value;
      if (net <= 0) {
        box.innerHTML = `<p><b>Nincs elosztható nyereség.</b> ${G <= 0 ? `A-nak nem az első (${m.X}) piacon van komparatív előnye, ezért egyszerűen vegye fel közvetlenül a kívánt hitelt.` : 'A jutalék elviszi a teljes nyereséget.'}</p>`;
        f.out.innerHTML = `<span>Teljes nyereség: <b>${p2(G)}</b></span>`;
        explain(f.calc, null, [
          ['A két kamatkülönbség (A mínusz B) a két piacon:', String.raw`\Delta_{\text{${m.X}}} = ${Pc(ax.value)} - ${Pc(bx.value)} = ${Pc(dX)}, \qquad \Delta_{\text{${m.Y}}} = ${Pc(dY)}`],
          ['A teljes nyereség a két különbség eltérése. Ha ez nem nagyobb a jutaléknál, a swap nem éri meg:', String.raw`G = ${PP(dY)} - ${PP(dX)} = ${Pc(G)}`],
        ]);
        return;
      }
      const gA = sh.value * net, gB = net - gA, costA = ay.value - gA, costB = bx.value - gB;
      const yA = fy(costA), yB = fy(by.value);
      box.innerHTML = `<div class="sf-party"><b>A vállalat</b><small>felvesz: ${m.X} ${fx(ax.value)}</small><small>végső: ${m.Y} ${yA}</small></div>
        <div class="sf-arrows"><span>→ ${m.Y} ${yA}</span><span>← ${m.X} ${fx(ax.value)}</span></div>
        <div class="sf-party bank"><b>Bank</b><small>jutalék: ${num(0)(fee.value * 1e4)} bp</small></div>
        <div class="sf-arrows"><span>← ${m.X} ${fx(costB)}</span><span>→ ${m.Y} ${yB}</span></div>
        <div class="sf-party"><b>B vállalat</b><small>felvesz: ${m.Y} ${yB}</small><small>végső: ${m.X} ${fx(costB)}</small></div>`;
      f.out.innerHTML = `<span>Teljes nyereség: <b>${p2(G)}</b></span><span>A nyer: <b>${p2(gA)}</b></span><span>B nyer: <b>${p2(gB)}</b></span>`;
      explain(f.calc, null, [
        [`Először a kamatkülönbségek: mennyivel drágább A, mint B, az egyes piacokon (a ${m.Y} hitelnél ${mode === 'kamat' ? 'a BUBOR feletti felárakat' : 'a kamatokat'} hasonlítjuk össze):`, String.raw`\Delta_{\text{${m.X}}} = ${Pc(ax.value)} - ${Pc(bx.value)} = ${Pc(dX)}, \qquad \Delta_{\text{${m.Y}}} = ${Pc(ay.value)} - ${Pc(by.value)} = ${Pc(dY)}`],
        [`A hátránya a ${m.X} piacon kisebb (vagy az előnye nagyobb), ezért ott van komparatív előnye: A vegyen fel ${m.X} hitelt, B pedig ${m.Y} hitelt, akkor is, ha mindketten a másikat szeretnék. A teljes megtakarítás a két különbség eltérése:`, String.raw`G = \Delta_{\text{${m.Y}}} - \Delta_{\text{${m.X}}} = ${Pc(dY)} - ${PP(dX)} = ${Pc(G)}`],
        ['A bank jutaléka után marad, ezt osztják el a felek:', String.raw`${Pc(G)} - ${Pc(fee.value)} = ${Pc(net)} \;\Rightarrow\; A: ${Pc(gA)}, \quad B: ${Pc(gB)}`],
        [`A végső költség az, amit swap nélkül fizetnének, mínusz a nyereségük. A: ${m.Y} ${yA}, B: ${m.X} ${fx(costB)}.`, mode === 'kamat' ? String.raw`A: (\text{B}+${Pc(ay.value)}) - ${Pc(gA)} = \text{B}+${Pc(costA)}, \qquad B: ${Pc(bx.value)} - ${Pc(gB)} = ${Pc(costB)}` : String.raw`A: ${Pc(ay.value)} - ${Pc(gA)} = ${Pc(costA)}, \qquad B: ${Pc(bx.value)} - ${Pc(gB)} = ${Pc(costB)}`],
        ['A swap egy lehetséges felépítése: a bank mindkét vállalatnak éppen a felvett hitele kamatát fizeti (így azt továbbadhatják a hitelezőjüknek), és cserébe a végső költségüket kapja tőlük. Ellenőrzés: A nettó költsége a hitel kamata, mínusz amit a banktól kap, plusz amit a banknak fizet.', String.raw`A: ${Pc(ax.value)} - ${Pc(ax.value)} + ${mode === 'kamat' ? String.raw`(\text{B}+${Pc(costA)})` : Pc(costA)} \;\checkmark`],
        ['A bank nyeresége a kapott és a fizetett kamatok különbsége a két lábon, ami éppen a jutalék:', String.raw`(${Pc(costB)} - ${Pc(ax.value)}) + (${Pc(costA)} - ${Pc(by.value)}) = ${Pc(fee.value)}`],
        ...(mode === 'deviza' ? [['Devizaswapnál a bank két különbözete két devizában keletkezik (az egyik forintban, a másik dollárban), ezért a bank nyeresége az árfolyamtól függ: ő viseli az árfolyamkockázatot.', null]] : []),
      ]);
    }
    upd();
  }

  // ---------- 4. Értékelés kötvénymódszerrel ----------
  function vizValue(root) {
    const f = frame(root, 'Kamatswap értéke a fix fizetőnek (kötvénymódszer)', 'Névleges tőke 100, éves fizetés, vízszintes effektív hozamgörbe. Alapbeállítás: a gyakorló feladat (3% fix, 2,25 év, 5%-on rögzített következő kifizetés, 2%-os görbe).');
    const c = slider(f.ctr, { label: 'Fix kamat c', min: 0, max: 0.1, step: 0.0025, value: 0.03, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Hozamgörbe szintje r', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const L = slider(f.ctr, { label: 'Rögzített következő változó kamat', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const tau = slider(f.ctr, { label: 'Idő a következő fizetésig (év)', min: 0.05, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Utána még hátralévő fizetések', min: 0, max: 8, step: 1, value: 2, format: v => v }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const ts = Array.from({ length: n.value + 1 }, (_, k) => tau.value + k), d = t => Math.pow(1 + r.value, -t);
      const fixPV = ts.map((t, k) => (100 * c.value + (k === n.value ? 100 : 0)) * d(t)), Bfix = fixPV.reduce((a, b) => a + b, 0);
      const Bfl = (100 + 100 * L.value) * d(tau.value), V = Bfl - Bfix, mx = Math.max(Bfix, Bfl);
      bars.innerHTML = [['Változó kötvény (kapjuk)', Bfl], ['Fix kötvény (fizetjük)', Bfix]].map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><span class="hb-v">${n2(v)}</span></div>`).join('');
      f.out.innerHTML = `<span>A swap értéke a fix fizetőnek: <b>${(V >= 0 ? '+' : '') + n3(V)}</b></span><span>a fix kapónak: <b>${(-V >= 0 ? '+' : '') + n3(-V)}</b></span>`;
      const show = n.value <= 3 ? ts.map((t, k) => k) : [0, 1, n.value];
      const terms = show.map((k, j) => (j === 2 && n.value > 3 ? '\\dots + ' : '') + String.raw`\frac{${F(100 * c.value + (k === n.value ? 100 : 0))}}{${F(1 + r.value, 4)}^{${F(ts[k], 2)}}}`).join(' + ');
      explain(f.calc, null, [
        [`A változó láb következő kifizetését már rögzítették: ${p2(L.value)} kamat a 100-as tőkére. Utána a változó kötvény ismét a névértéket érné, ezért úgy kezeljük, mintha a következő fizetéskor a tőkét is megkapnánk:`, String.raw`B_{\text{változó}} = \frac{100 + 100\cdot ${Pc(L.value)}}{${F(1 + r.value, 4)}^{${F(tau.value)}}} = \frac{${F(100 + 100 * L.value)}}{${F(Math.pow(1 + r.value, tau.value), 4)}} = ${F(Bfl, 3)}`],
        [`A fix láb egy rendes kötvény: ${n.value + 1} darab ${n2(100 * c.value)}-es kupon (az elsőig ${n2(tau.value)} év van hátra, utána évente), az utolsóval a tőke is:`, String.raw`B_{\text{fix}} = ${terms} = ${F(Bfix, 3)}`],
        ['A fix fizető a változót kapja és a fixet fizeti, ezért a swap értéke számára:', String.raw`V = B_{\text{változó}} - B_{\text{fix}} = ${F(Bfl, 3)} - ${F(Bfix, 3)} = ${F(V, 3)}`],
        [V > 0 ? 'Pozitív: a swap a fix fizetőnek eszköz, mert a kapott változó láb ma többet ér, mint a fizetett fix láb. Ha a piaci kamatszint (r) emelkedne, a fix kötvény ára esne, és a swap értéke tovább nőne.'
          : V < 0 ? 'Negatív: a swap a fix fizetőnek kötelezettség, mert a fizetett fix láb ma többet ér, mint a kapott változó láb. Ez jellemzően akkor van így, ha a fix kamat (c) a mai piaci szint felett van.' : 'Pontosan nulla: a két láb értéke egyenlő.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Swapráta a hozamgörbéből ----------
  function vizRate(root) {
    const f = frame(root, 'Spot hozamgörbe és a belőle számolt par swapráták', 'Effektív spot görbe: r(t) = rövid + (hosszú − rövid)·(1 − e^(−t/3)).');
    const a = slider(f.ctr, { label: 'Rövid hozam', min: 0, max: 0.1, step: 0.0025, value: 0.03, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Hosszú − rövid', min: -0.04, max: 0.04, step: 0.0025, value: 0.02, format: v => (v >= 0 ? '+' : '') + p2(v) }, upd);
    const T = slider(f.ctr, { label: 'Swap futamideje', min: 1, max: 10, step: 1, value: 5, format: v => v + ' év' }, upd);
    function upd() {
      const r = t => a.value + b.value * (1 - Math.exp(-t / 3)), P = t => Math.pow(1 + r(t), -t);
      const spot = [], sw = [];
      for (let k = 1; k <= 10; k++) { spot.push([k, r(k)]); let s = 0; for (let j = 1; j <= k; j++) s += P(j); sw.push([k, (1 - P(k)) / s]); }
      const Tv = T.value, Ps = Array.from({ length: Tv }, (_, j) => P(j + 1)), sumP = Ps.reduce((x, y) => x + y, 0), c = (1 - Ps[Tv - 1]) / sumP;
      const all = spot.concat(sw).map(q => q[1]);
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, 10], label: 'Futamidő (év)', format: num(0) },
        y: { domain: [Math.min(0, ...all), Math.max(...all) + 0.01], label: 'Hozam', format: p1 },
        legend: [{ label: 'Spot (effektív)', color: C1 }, { label: 'Par swapráta', color: C2 }],
        series: [{ type: 'line', data: spot, color: C1, name: 'Spot' }, { type: 'line', data: sw, color: C2, dash: '6 4', name: 'Swapráta' },
          { type: 'points', data: [[Tv, c]], color: C2, r: 7, name: 'Kiválasztott swap' }],
        labels: [{ x: Tv, y: c, text: `${Tv} éves: ${p2(c)}`, bold: true }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${p[0]} év: ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>${Tv} éves swapráta: <b>${p2(c)}</b></span><span>${Tv} éves spot: <b>${p2(r(Tv))}</b></span>`;
      const show = Tv <= 4 ? Ps.map((_, j) => j) : [0, 1, Tv - 1];
      explain(f.calc, null, [
        ['Először minden fizetési időpontra kiszámoljuk a diszkontfaktort a spot hozamból:', String.raw`${show.map((j, i) => (i === 2 && Tv > 4 ? '\\dots,\\ ' : '') + `P(${j + 1}) = ${F(1 + r(j + 1), 4)}^{-${j + 1}} = ${F(Ps[j], 4)}`).join(',\\ ')}`],
        ['A diszkontfaktorok összege megmutatja, mennyit ér ma évi 1 forint fix kamat a swap teljes futamidejére (ez az „annuitásfaktor”):', String.raw`\sum_{k=1}^{${Tv}} P(k) = ${F(sumP, 4)}`],
        ['A swapráta az a fix kamat, amelynél a fix kötvény (kuponok plusz a tőke) éppen a névértéket éri, vagyis a swap értéke nulla:', String.raw`c_{${Tv}} = \frac{1 - P(${Tv})}{\sum P(k)} = \frac{1 - ${F(Ps[Tv - 1], 4)}}{${F(sumP, 4)}} = ${Pc(c)}`],
        [Math.abs(b.value) < 1e-9 ? 'Vízszintes görbénél a swapráta minden futamidőre éppen a görbe szintje, mert egy par kötvény kuponja ilyenkor a hozammal egyenlő.'
          : b.value > 0 ? 'Emelkedő görbénél a swapráta a spot hozam alatt marad, mert a korai kuponokat az alacsonyabb rövid hozamokkal diszkontáljuk: a swapráta a spot hozamok egyfajta súlyozott átlaga.'
          : 'Csökkenő görbénél a swapráta a spot hozam felett van, mert a korai, magasabb hozamok is beleszámítanak.', null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/swap'] = {
    glossary: {
      defs: {
        Bfix: ['Fix kötvény értéke', 'A fix láb kifizetéseinek (kuponok és tőke) jelenértéke.'],
        Bfl: ['Változó kötvény értéke', 'A változó láb értéke: fixáláskor a névérték, közben a következő rögzített kifizetés jelenértéke.'],
        V: ['Swap értéke (V)', 'A kapott és a fizetett láb értékének különbsége.'],
        N: ['Névleges tőke (N)', 'A kamatszámítás alapja; kamatswapban nem cserél gazdát.'],
        c: ['Fix kamat, swapráta (c)', 'A fix lábon fizetett éves kamat.'],
        L: ['Változó kamat (L)', 'A periódus elején fixált referencia-kamatláb (pl. BUBOR).'],
        delta: ['Periódushossz (δ)', 'A kamatperiódus hossza években (évi fizetésnél 1).'],
        G: ['Teljes megtakarítás (G)', 'A két kamatkülönbség eltérése; a swappal elosztható nyereség.'],
        Pk: ['Diszkontfaktor P(k)', 'A k év múlva esedékes 1 Ft mai értéke.'],
        tau: ['τ', 'A következő kifizetésig hátralévő idő években.'],
      },
      symbols: [
        [String.raw`B_\{\\text\{fix\}\}`, 'Bfix'], [String.raw`B_\{\\text\{változó\}\}`, 'Bfl'], [String.raw`V_\{\\text\{fix fizető\}\}`, 'V'],
        [String.raw`L_\{\\text\{rögz\}\}`, 'L'], [String.raw`L_\{k-1\}`, 'L'], [String.raw`\\delta`, 'delta'], [String.raw`\\tau`, 'tau'],
        [String.raw`P\((?:k|n|t)\)`, 'Pk'], [String.raw`c_n`, 'c'],
      ],
      terms: [
        ['swapráta', 'Swapráta', 'Az a fix kamat, amelynél egy most kötött swap értéke nulla; a par hozam.'],
        ['névleges tőke', 'Névleges tőke', 'A kamatok számítási alapja; kamatswapban nem cserélik ki.'],
        ['komparatív előny', 'Komparatív előny', 'Viszonylagos előny: az egyik piacon kisebb a hátrány (nagyobb az előny), mint a másikon.'],
        ['kötvénymódszer', 'Kötvénymódszer', 'A swap értéke a kapott és a fizetett lábnak megfelelő két kötvény árának különbsége.'],
        ['fix fizető', 'Fix fizető', 'A swap azon fele, amely a fix lábat fizeti és a változót kapja.'],
        ['partnerkockázat', 'Partnerkockázat', 'Annak a veszélye, hogy a szerződő fél nem teljesít.'],
        ['fedezett kamatparitás', 'Fedezett kamatparitás', 'A határidős árfolyam az azonnali árfolyam és a két deviza kamatarányának szorzata.'],
        ['árfolyamkockázat', 'Árfolyamkockázat', 'A devizaárfolyam változásából eredő veszteség lehetősége.'],
        ['BUBOR', 'BUBOR', 'Budapesti bankközi kamatláb: a forint referencia-kamatlába.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizFlows(c.querySelector('#viz-flows')); vizComp(c.querySelector('#viz-comp')); vizValue(c.querySelector('#viz-value')); vizRate(c.querySelector('#viz-rate'));
      wireJumps(c);
    },
  };
})();
