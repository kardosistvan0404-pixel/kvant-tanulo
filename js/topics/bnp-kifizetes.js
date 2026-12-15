/* BNP · Határidős és opciós kifizetések, összetett pozíciók, statikus összefüggések (put–call paritás, árkorlátok)
   Források: BNP tárgykiírás, gyakorló feladatsorok „deriv1” és „deriv2”. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n2 = num(2), n3 = num(3);

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const mini = (A, B, edges, note) => ({ w: 360, h: 175, minScale: 0.66, nodes: { A: party(66, 72, A[0], A[1], A[2], 104), B: party(294, 72, B[0], B[1], B[2], 104) }, edges, notes: [{ x: 180, y: 162, text: note }] });
  const DEALS = {
    'fwd-0': mini(['Exportőr', 'short forward', 'me'], ['Bank', 'long forward', 'bank'], [{ from: 'A', to: 'B', label: '365 Ft/$', color: 'muted', dash: '4 4', both: true, side: 1, off: 20 }], 'ma: nincs pénzmozgás'),
    'fwd-T': mini(['Exportőr', '', 'me'], ['Bank', '', 'bank'], [{ from: 'A', to: 'B', label: '1 millió $', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: '365 millió Ft', color: 'c1', lane: 1 }], '6 hónap múlva: csere a rögzített áron'),
    fut: { w: 820, h: 330, aria: 'Futures ügylet szereplői',
      nodes: { L: party(90, 50, 'Vevő', 'long', 'me', 120), S: party(730, 50, 'Eladó', 'short', '', 120), A: party(190, 160, 'Klíringtag A', 'bróker', 'bank', 130),
        X: party(410, 160, 'Tőzsde', 'ajánlati könyv', 'mkt', 130), B: party(630, 160, 'Klíringtag B', 'bróker', 'bank', 130), C: party(410, 285, 'Elszámolóház (CCP)', 'pl. KELER KSZF', 'ccp', 200) },
      edges: [{ from: 'L', to: 'A', label: 'megbízás + letét', color: 'c4', side: -1 }, { from: 'S', to: 'B', label: 'megbízás + letét', color: 'c4', side: 1 },
        { from: 'A', to: 'X', label: 'ajánlat', color: 'c3', side: -1 }, { from: 'B', to: 'X', label: 'ajánlat', color: 'c2', side: 1 },
        { from: 'X', to: 'C', label: 'ügylet', color: 'muted', side: 1, at: 0.4 },
        { from: 'A', to: 'C', label: 'letét', color: 'c4', dash: '6 4', side: 1, at: 0.62 }, { from: 'B', to: 'C', label: 'letét', color: 'c4', dash: '6 4', side: -1, at: 0.62 }],
      caption: 'A párosított ügyletnek az elszámolóház lesz mindkét partnere. A letétet a klíringtagok a saját ügyfeleiktől szedik be, és naponta elszámolnak az elszámolóházzal.' },
    'fut-cf': { type: 'cf', n: 4, w: 720, rowH: 135, rows: [
      { name: 'Long', sub: 'vevő', flows: [2, -3, 2, 3].map((v, i) => ({ t: i + 1, v, text: (v > 0 ? '+' : '−') + Math.abs(v) })) },
      { name: 'Short', sub: 'eladó', flows: [-2, 3, -2, -3].map((v, i) => ({ t: i + 1, v, text: (v > 0 ? '+' : '−') + Math.abs(v) })) }],
      ticks: ['kötés: 100', '1. nap: 102', '2. nap: 99', '3. nap: 101', 'lejárat: 104'], caption: 'Egy kötésegységre, a napi elszámolóár változásával. A long összesen +4-et, a short −4-et kap: ugyanannyit, mint a forwardon, de naponta.' },
    'arb-0': { w: 420, h: 335, minScale: 0.7, nodes: { A: party(210, 165, 'Arbitrázsőr', '', 'me', 120), H: party(75, 45, 'Ft-hitel', '8%', 'bank', 110), D: party(345, 45, 'Devizapiac', 'S = 190', 'mkt', 110), B: party(345, 285, '$-betét', '2%', 'bank', 110), W: party(80, 285, 'Forward-partner', '', '', 140) },
      edges: [{ from: 'H', to: 'A', label: '188,13 Ft', color: 'c1', side: -1 }, { from: 'A', to: 'D', label: '188,13 Ft', color: 'c1', lane: 1 }, { from: 'D', to: 'A', label: '0,9901 $', color: 'c4', lane: 1 },
        { from: 'A', to: 'B', label: '0,9901 $', color: 'c4', side: -1 }, { from: 'A', to: 'W', label: 'elad 1 $-t 200-on', color: 'muted', dash: '4 4', both: true, side: 1 }],
      notes: [{ x: 210, y: 330, text: 'ma (nettó pénzmozgás: 0)' }] },
    'arb-T': { w: 420, h: 335, minScale: 0.7, nodes: { A: party(210, 165, 'Arbitrázsőr', '', 'me', 120), H: party(75, 45, 'Ft-hitel', '', 'bank', 110), B: party(345, 285, '$-betét', '', 'bank', 110), W: party(80, 285, 'Forward-partner', '', '', 140) },
      edges: [{ from: 'B', to: 'A', label: '1 $', color: 'c4', side: 1 }, { from: 'A', to: 'W', label: '1 $', color: 'c4', lane: 1 }, { from: 'W', to: 'A', label: '200 Ft', color: 'c1', lane: 1 },
        { from: 'A', to: 'H', label: '195,51 Ft', color: 'c2', side: 1 }],
      notes: [{ x: 210, y: 330, text: '6 hónap múlva: marad 4,49 Ft, kockázat nélkül' }] },
    'call-0': mini(['Vevő', 'long call', 'me'], ['Kiíró', 'short call'], [{ from: 'A', to: 'B', label: 'díj: c = 8', color: 'c2', side: 1 }], 'call, ma: a vevő megveszi a jogot'),
    'call-T': mini(['Vevő', 'lehív', 'me'], ['Kiíró', 'teljesít'], [{ from: 'A', to: 'B', label: 'K = 100 Ft', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: '1 részvény (ér 120)', color: 'c3', lane: 1 }], 'lejáratkor, ha S_T = 120 > K'),
    'put-0': mini(['Vevő', 'long put', 'me'], ['Kiíró', 'short put'], [{ from: 'A', to: 'B', label: 'díj: p = 6', color: 'c2', side: 1 }], 'put, ma: a vevő megveszi a jogot'),
    'put-T': mini(['Vevő', 'lehív', 'me'], ['Kiíró', 'teljesít'], [{ from: 'A', to: 'B', label: '1 részvény (ér 85)', color: 'c3', lane: 1 }, { from: 'B', to: 'A', label: 'K = 100 Ft', color: 'c1', lane: 1 }], 'lejáratkor, ha S_T = 85 < K'),
    'call-cf': { type: 'cf', n: 1, w: 720, rowH: 120, left: 200, rows: [
      { name: 'Ha S_T = 120', sub: 'lehív: +20', flows: [{ t: 0, v: -8, text: '−8 (díj)' }, { t: 1, v: 20, text: '+20' }] },
      { name: 'Ha S_T = 90', sub: 'nem hív le', flows: [{ t: 0, v: -8, text: '−8 (díj)' }] }],
      ticks: ['ma', 'lejárat'], caption: 'Long call, K = 100, díj 8 (a kamatot elhanyagolva). Az első esetben a profit 20 − 8 = 12, a másodikban −8: a vevő legfeljebb a díjat veszítheti el.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Származtatott termékek</p>
  <h1>Kifizetések: mit ér egy forward vagy egy opció a lejáratkor?</h1>
  <p class="hero-lead">Minden származtatott termék egy szabály, amely az alaptermék lejáratkori árához egy kifizetést rendel. Ha ezt a szabályt értjük, bármilyen összetett pozíció lejáratkori értéke összerakható, és a mai árak közötti kapcsolatok is levezethetők.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{c} - \htmlClass{c-prem}{p} = S - \frac{K}{(1+r)^T}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>vételi jog (call) díja</span><span><i class="c-prem-bg"></i>eladási jog (put) díja</span><span>jobb oldal: részvény mínusz a kötési ár jelenértéke</span></div>
  </div>
  <ol class="story">
    <li><a href="#kf-fwd"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="currentColor" stroke-width="3"/><path d="M10 8 L110 56" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>1. Forward</b><span>Kötelezettség mindkét félnek</span></a></li>
    <li><a href="#kf-opcio"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H60 L110 8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 8 L60 50 H110" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>2. Opciók</b><span>Jog, nem kötelezettség</span></a></li>
    <li><a href="#kf-osszetett"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H40 L60 14 L80 50 H110" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Összetett pozíciók</b><span>Opciós algebra</span></a></li>
    <li><a href="#kf-paritas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="20" width="40" height="26" rx="4" fill="currentColor"/><path d="M58 28 H64 M58 36 H64" stroke="var(--hero-accent)" stroke-width="3"/><rect x="70" y="20" width="40" height="26" rx="4" fill="var(--hero-accent)"/></svg><b>4. Paritás</b><span>Statikus összefüggések</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#kf-hatter">Elmélet</a><a href="#kf-fwd">Forward</a><a href="#kf-opcio">Opciók</a><a href="#kf-osszetett">Összetett pozíciók</a><a href="#kf-paritas">Put–call paritás</a>
  <a href="#kf-korlat">Árkorlátok</a><a href="#kf-ertek">Belső és időérték</a><a href="#kf-hibak">Hibák</a><a href="#kf-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója.</p>

<section class="sec" id="kf-hatter">
<h2><span class="num">0</span>Elméleti háttér: a kifizetés mint szerződés</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Származtatott termék (derivatíva)</b><i>derivative</i><p>Olyan szerződés, amelynek az értéke egy másik termék, az <b>alaptermék</b> árától függ (részvény, deviza, kötvény, árutermék, index). Önmagában nem termel semmit: a felek a jövőbeli árak alakulásán osztoznak.</p></div>
  <div><b>Long és short</b><i>long and short position</i><p>Long pozícióban van, aki megvett valamit (vagy vételi oldalon áll egy szerződésben), short pozícióban, aki eladta (vagy kiírta). A long nyer, ha az ár nő; a short nyer, ha az ár esik. Minden szerződésnek van egy long és egy short oldala, a nyereségük összege nulla.</p></div>
  <div><b>Határidős ügylet (forward, futures)</b><i>forward contract</i><p>Megállapodás ma arról, hogy egy jövőbeli napon, előre rögzített áron adunk el vagy veszünk valamit. Mindkét fél <i>köteles</i> teljesíteni. A forward a felek egyedi szerződése, a futures ugyanez tőzsdén, szabványosítva.</p></div>
  <div><b>Opció</b><i>option</i><p>Olyan szerződés, amely a vevőjének <i>jogot</i> ad, de nem kötelezettséget, hogy egy jövőbeli napon (vagy addig) előre rögzített áron vegyen (<b>call</b>, vételi jog) vagy eladjon (<b>put</b>, eladási jog). A jogért a vevő ma díjat (opciós prémiumot) fizet a kiírónak, aki cserébe kötelezettséget vállal.</p></div>
  <div><b>Kötési (lehívási) árfolyam</b><i>strike price, K</i><p>Az az előre rögzített ár, amelyen az opció tulajdonosa vehet vagy eladhat. Forwardnál a megfelelője a határidős (kötési) ár. A jelölése $K$.</p></div>
  <div><b>Európai és amerikai opció</b><i>European vs. American</i><p>Az európai opció csak a lejárat napján hívható le, az amerikai bármikor a lejáratig. A nevek nem a földrajzra utalnak. Ebben a fejezetben, ha mást nem mondunk, európai opciókról van szó.</p></div>
  <div><b>Kifizetés és profit</b><i>payoff vs. profit</i><p>A kifizetés az, amit a pozíció a lejáratkor ér. A profit ebből levonja azt, amit érte ma fizettünk (az opciós díjat, kamatostul). A gyakorló feladatok „lejáratkori értéke” a kifizetés.</p></div>
  <div><b>Pénzben, pénzen kívül, pénzen</b><i>in / out of / at the money</i><p>Egy opció pénzben van, ha most lehívva pozitív összeget hozna (callnál $S &gt; K$, putnál $S &lt; K$), pénzen kívül, ha nem hozna semmit, és pénzen, ha $S = K$.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Arisztotelész leírja, hogy a milétoszi <b>Thalész</b> egy jó olívatermést előre látva télen olcsón lefoglalta a környék olajpréseit, és a szüretkor drágán adta ki őket: ez lényegében egy vételi opció volt. A japán <b>Dojima rizstőzsdén</b> (Oszaka, 1730) már szabványos határidős rizsügyletekkel kereskedtek. A chicagói gabonatőzsde (CBOT) 1848-ban nyílt, és a 19. század végére a határidős gabonaügylet megszokott eszköz lett. Az első szabványos opciós tőzsde, a <b>CBOE</b> 1973 áprilisában nyitott meg, és ugyanabban az évben jelent meg a Black–Scholes-képlet is, amely megmutatta, hogyan kell egy opciót árazni.</p>

<h3>A statikus érvelés: replikáció</h3>
<p>A fejezet minden árképlete ugyanabból a gondolatból jön: ha két portfólió a lejáratkor <b>minden lehetséges esetben</b> ugyanannyit ér, akkor ma is ugyanannyiba kell kerülniük, különben arbitrázs volna. Ehhez nem kell tudni, hogyan mozog az ár, és nem kell semmilyen modell: ezért hívjuk ezeket <b>statikus</b> (modellfüggetlen) összefüggéseknek. Az opciók tényleges árához már modell kell (CRR, BSM), de a korlátokhoz és a paritáshoz nem.</p>
<details class="derive"><summary>Levezetés: a határidős árfolyam (cash and carry)</summary>
<p>Egy osztalékot nem fizető részvény $T$ év múlvai határidős árfolyamát keressük. Két út vezet ahhoz, hogy $T$-ben a miénk legyen a részvény:</p>
<p>(a) ma kötünk egy long forwardot $F$ áron, és $T$-ben kifizetjük $F$-et. Ehhez ma $F/(1+r)^T$-t kell félretennünk.<br>(b) ma megvesszük a részvényt $S$-ért, és $T$-ig tartjuk.</p>
<p>Mindkét út ugyanoda vezet, ezért a ma szükséges összeg is ugyanaz:</p>
$$\frac{F}{(1+r)^T} = S \quad\Rightarrow\quad F = S\,(1+r)^T$$
<p>Ha a részvény közben $D$ osztalékot fizet, a (b) út ezt is hozza, ezért a forward olcsóbb: $F = (S - PV(D))(1+r)^T$. Devizánál a deviza „osztaléka” a külföldi kamat, ezért $F = S\,(1+r_{\text{Ft}})^T/(1+r_{\$})^T$; ez a <b>fedezett kamatparitás</b>.</p>
</details>
<details class="derive"><summary>Levezetés: put–call paritás</summary>
<p>Hasonlítsunk össze két portfóliót, ugyanarra a részvényre, azonos $K$ kötési árral és $T$ lejárattal:</p>
<p><b>I.</b> egy long call és egy elemi kötvény, amely $T$-ben $K$-t fizet. <b>II.</b> egy long put és egy részvény.</p>
<p>Lejáratkor, ha $S_T &gt; K$: I. ér $(S_T - K) + K = S_T$, II. ér $0 + S_T = S_T$. Ha $S_T \le K$: I. ér $0 + K = K$, II. ér $(K - S_T) + S_T = K$. Mindkét esetben mindkettő $\max(S_T, K)$-t ér, ezért ma is egyenlő az áruk:</p>
$$c + \frac{K}{(1+r)^T} = p + S \quad\Longleftrightarrow\quad c - p = S - \frac{K}{(1+r)^T}$$
</details>

<h3>A fejezet feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Nincs arbitrázs.</b> Ez az egyetlen igazán fontos feltevés: minden képlet abból jön, hogy két azonos kifizetésű portfólió nem kerülhet különböző összegbe. Ha mégis, a kereskedők azonnal kihasználják, és az árak összhangba kerülnek.</p>
<p><b>2. Súrlódásmentes piac: nincs tranzakciós költség és adó, és short eladás is lehetséges.</b> Az arbitrázs-stratégiák egyik oldalán mindig eladunk valamit, amink nincs. Ha ez drága vagy tiltott, az összefüggések csak egy sávon belül érvényesek.</p>
<p><b>3. A kockázatmentes kamaton korlátlanul lehet betétet elhelyezni és hitelt felvenni.</b> A kötési ár jelenértéke, $K/(1+r)^T$, egy ilyen betét vagy hitel. Ha a hitel drágább a betétnél, a paritásból két különböző korlát lesz.</p>
<p><b>4. Nincs partnerkockázat.</b> Feltesszük, hogy a szerződés másik oldala teljesít. Tőzsdei futures ügyleteknél ezt a napi elszámolás és a letét biztosítja; egyedi forwardnál ez valódi kockázat.</p>
<p><b>5. Az alaptermék nem fizet osztalékot (vagy ismert, mennyit fizet).</b> Az osztalék a részvény tulajdonosának jár, az opció vagy a forward tulajdonosának nem. Ha van osztalék, a képletekben a részvényárból le kell vonni a jelenértékét.</p>
<p><b>6. Európai opciók.</b> A put–call paritás csak európai opciókra igaz egyenlőségként, mert az amerikai opció korai lehívása megtöri a két portfólió egyezését. Amerikai opciókra csak egyenlőtlenségek maradnak.</p>
</div>
</section>

<section class="sec" id="kf-fwd">
<h2><span class="num">1</span>Határidős ügyletek: forward és futures</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Long forward kifizetése</span>$$S_T - K$$<p class="small">Kötelező venni $K$-ért, ami $S_T$-t ér.</p></div>
  <div class="fcard"><span class="flabel">Short forward kifizetése</span>$$K - S_T$$<p class="small">Kötelező eladni $K$-ért, ami $S_T$-t ér.</p></div>
  <div class="fcard"><span class="flabel">Egy élő forward mai értéke (long)</span>$$f = S - \frac{K}{(1+r)^T}$$<p class="small">Delta: $+1$ (long), $-1$ (short). Kötéskor $K = F$, ezért $f = 0$.</p></div>
</div>
<h3>Ki kinek fizet? Egy devizaforward rajzban</h3>
<p>Egy exportőr cég 6 hónap múlva 1 millió dollárt kap egy vevőjétől, és fél, hogy addigra a forint erősödik (kevesebb forintot kap a dollárjáért). Ma köt egy eladási forwardot a bankjával 365 Ft/$ árfolyamon. Kötéskor semmilyen pénz nem mozdul, csak a feltételekben állapodnak meg; lejáratkor a cég átadja a dollárt, és megkapja a rögzített forintösszeget, akármennyi is akkor az azonnali árfolyam.</p>
<div class="deal-grid"><div class="deal" data-deal="fwd-0"></div><div class="deal" data-deal="fwd-T"></div></div>
<p>Ha lejáratkor az azonnali árfolyam 350 Ft/$, a cég nyert a forwardon (piaci áron csak 350 millió forintot kapott volna), ha 380, akkor „veszített” (380 milliót kaphatott volna). A cég azonban nem nyerni akart, hanem biztosan tudni, mennyi forintja lesz: ez a <b>fedezés</b>. A bank a saját kockázatát a bankközi piacon zárja.</p>

<h3>A futures: ugyanez tőzsdén, elszámolóházzal</h3>
<p>A futures egy szabványosított forward, amelyet tőzsdén kötnek (Magyarországon a Budapesti Értéktőzsde származékos piacán, ahol a KELER KSZF a központi szerződő fél). A két fél nem is ismeri egymást: mindketten a saját brókerükön keresztül adnak ajánlatot, a tőzsde párosítja őket, és az elszámolóház lép be mindkettőjük partnereként.</p>
<div class="deal" data-deal="fut"></div>
<ol class="steps">
  <li><b>Számlanyitás és kezdő letét</b><p>A befektető egy klíringtag brókernél számlát nyit, és a pozíció nyitása előtt kezdő letétet (initial margin) helyez el, jellemzően a kötésérték néhány százalékát. Ez fedezi az egynapi lehetséges veszteséget.</p></li>
  <li><b>Ajánlat és párosítás</b><p>A vételi és eladási ajánlatok a tőzsde ajánlati könyvébe kerülnek, a kereskedési rendszer ár szerint párosítja őket. A kötés után az elszámolóház „novációval” mindkét fél partnere lesz: a vevőnek eladó, az eladónak vevő.</p></li>
  <li><b>Napi elszámolás</b><p>Minden nap végén az elszámolóház a napi elszámolóárral átértékeli a pozíciókat. Akinek javára mozdult az ár, annak a számláján jóváírják a különbözetet, akinek kárára, annak terhelik (változó letét, variation margin). A futures értéke így minden este nullára áll vissza.</p></li>
  <li><b>Letétpótlási felhívás</b><p>Ha a veszteségek miatt a letét egy határ (fenntartási letét) alá csökken, a bróker letétpótlásra szólít fel (margin call). Ha a befektető nem fizet, a pozícióját kényszerrel lezárják. Ez akadályozza meg, hogy bárki nagy, ki nem fizetett veszteséget halmozzon fel.</p></li>
  <li><b>Lezárás</b><p>A legtöbb pozíciót lejárat előtt ellenügylettel zárják (aki vett, elad ugyanabból a sorozatból). Lejáratkor a termék vagy fizikailag leszállításra kerül, vagy (indexeknél, devizáknál gyakran) pénzügyileg számolják el a lejárati ár alapján.</p></li>
</ol>
<p>A napi elszámolás pénzáramlásai egy 4 napos példán (a futures ára 100-ról indul, majd 102, 99, 101 és végül 104). A long fél összesen $104 - 100 = 4$-et nyer, pontosan annyit, mint egy forwardon, csak nem egyszerre a végén, hanem naponta:</p>
<div class="deal" data-deal="fut-cf"></div>
<table class="t"><tr><th></th><th>Forward</th><th>Futures</th></tr>
<tr><td>Hol kötik?</td><td>Tőzsdén kívül (OTC), két fél között</td><td>Tőzsdén</td></tr>
<tr><td>Feltételek</td><td>Egyedi (összeg, dátum)</td><td>Szabványos lejáratok és kötésegységek</td></tr>
<tr><td>Elszámolás</td><td>Lejáratkor</td><td>Naponta (napi elszámolás, letét)</td></tr>
<tr><td>Partnerkockázat</td><td>Jelentős</td><td>Minimális (az elszámolóház áll a felek között)</td></tr>
</table>
<div class="viz" id="viz-fwd"></div>
<h3>Az arbitrázs lépései rajzban</h3>
<p>Az alapbeállításban a piaci határidős árfolyam (200) magasabb a fedezett kamatparitás szerinti 195,51-nél: a határidős dollár drága. Az arbitrázsőr ezért ma forintot vesz fel hitelbe, dollárt vásárol, azt dollárbetétbe teszi, és határidőre eladja a dollárt 200-on. Egy dollárra számolva:</p>
<div class="deal-grid"><div class="deal" data-deal="arb-0"></div><div class="deal" data-deal="arb-T"></div></div>
<p>Ma a nettó pénzmozgás nulla (a hitelből mindent fedezett), lejáratkor pedig minden ügylet teljesül, és dolláronként 4,49 Ft marad, kockázat nélkül. Ha a piaci forward a fair érték <em>alatt</em> volna, minden nyíl megfordulna: dollárt vennénk fel hitelbe, forintra váltanánk, és határidőre dollárt vennénk.</p>
</section>

<section class="sec" id="kf-opcio">
<h2><span class="num">2</span>Az opciók kifizetése</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Long call</span>$$\max(S_T - K,\ 0)$$<p class="small">Akkor hívjuk le, ha a piaci ár a kötési ár felett van.</p></div>
  <div class="fcard"><span class="flabel">Long put</span>$$\max(K - S_T,\ 0)$$<p class="small">Akkor hívjuk le, ha a piaci ár a kötési ár alatt van.</p></div>
  <div class="fcard"><span class="flabel">Short call / short put</span>$$-\max(S_T - K,0), \quad -\max(K - S_T,0)$$<p class="small">A kiíró kötelezettsége; cserébe ma megkapja a díjat.</p></div>
</div>
<p>A legfontosabb különbség a forwardhoz képest az <b>aszimmetria</b>: a long opció vevője sosem veszíthet többet a díjnál, mert ha a lehívás nem éri meg, egyszerűen nem él a jogával. A kiíró viszont a díjért cserébe korlátlan (short call) vagy nagy (short put) veszteséget vállalhat. A díj tehát az aszimmetria ára.</p>
<h3>Ki kinek fizet? Az opció két időpontja</h3>
<p>Egy opciónál a vevő (long) ma kifizeti a díjat a kiírónak (short), és cserébe jogot kap. Lejáratkor csak akkor történik bármi, ha a vevő lehív; ekkor a kiírónak teljesítenie kell. Tőzsdei opcióknál ugyanúgy elszámolóház áll a felek között, mint a futuresnél, és letétet csak a kiírónak kell elhelyeznie, hiszen a vevő a díjnál többet nem veszíthet.</p>
<div class="deal-grid"><div class="deal" data-deal="call-0"></div><div class="deal" data-deal="call-T"></div></div>
<div class="deal-grid"><div class="deal" data-deal="put-0"></div><div class="deal" data-deal="put-T"></div></div>
<p>Sok opciót (például az indexopciókat) <b>pénzügyileg</b> számolnak el: a részvény és a kötési ár cseréje helyett a kiíró csak a különbözetet fizeti, callnál $S_T - K$-t, putnál $K - S_T$-t. A kifizetés értéke ugyanaz. Az idővonalon a long call teljes pénzáramlása: ma a díj kiáramlik, lejáratkor a kifizetés beáramlik, ha pozitív.</p>
<div class="deal" data-deal="call-cf"></div>
<div class="viz" id="viz-pay"></div>
</section>

<section class="sec" id="kf-osszetett">
<h2><span class="num">3</span>Összetett pozíciók és az opciós algebra</h2>
<p>Több opció, részvény és kötvény együttes kifizetése egyszerűen a kifizetések összege. Ezt a feladatok rövid jelöléssel írják: például $\text{LC}_{70} + \text{LP}_{90} + 2\,\text{SC}_{105}$ egy long callt 70-es, egy long putot 90-es kötési árral és két short callt 105-össel jelent. Az összeg <b>töröttvonal</b>: a kötési áraknál törik, és a meredeksége minden szakaszon a „pénzben lévő” opciók meredekségeinek összege.</p>
<div class="tiles">
  <div class="tile t1"><b>A meredekségek szabálya</b><p>Egy long call $K$ felett $+1$, egy short call $-1$ meredekséget ad. Egy long put $K$ alatt $-1$, egy short put $+1$-et. Egy részvény mindenhol $+1$-et, egy kötvény $0$-t.</p></div>
  <div class="tile t2"><b>Az érték az S = 0 pontban</b><p>Itt csak a putok vannak pénzben: a long putok $K$-t, a short putok $-K$-t érnek, a callok nullát. Innen indulva a meredekségekkel végig lehet menni az egész görbén.</p></div>
</div>
<div class="viz" id="viz-combo"></div>
<div class="cards4">
  <div class="mini"><b>Fedezett call (covered call)</b><p>Részvény + short call. A részvény hozamát lefelé megtartja, felfelé a kötési árnál „levágja”, cserébe ma bevétel (a díj).</p></div>
  <div class="mini"><b>Védő put (protective put)</b><p>Részvény + long put. A részvény alsó korlátja $K$: ez egy biztosítás.</p></div>
  <div class="mini"><b>Különbözet (spread)</b><p>Két azonos típusú opció különböző $K$-val, egyik long, másik short. Erősödő (bull) különbözet: emelkedésre fogad, gyengülő (bear): esésre.</p></div>
  <div class="mini"><b>Terpesz és pillangó</b><p>Terpesz (straddle): long call + long put azonos $K$-val, nagy mozgásra fogad. Pillangó: $\text{LC}_{K_1} + 2\,\text{SC}_{K_2} + \text{LC}_{K_3}$, kis mozgásra fogad.</p></div>
</div>
</section>

<section class="sec" id="kf-paritas">
<h2><span class="num">4</span>Put–call paritás és arbitrázs</h2>
<p>A paritás szerint egy call és egy put ára nem független: a különbségüket a részvény ára és a kötési ár jelenértéke meghatározza. Ha a piaci árak ettől eltérnek, a „drága” oldalt eladjuk, az „olcsót” megvesszük, és ma biztos nyereséget teszünk zsebre, a lejáratkori pénzáramlások pedig minden esetben kioltják egymást.</p>
<div class="viz" id="viz-parity"></div>
</section>

<section class="sec" id="kf-korlat">
<h2><span class="num">5</span>Árkorlátok: amit modell nélkül is tudunk</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Call korlátai (osztalék nélkül)</span>$$\max\Big(S - \frac{K}{(1+r)^T},\,0\Big) \le c \le S$$</div>
  <div class="fcard"><span class="flabel">Put korlátai</span>$$\max\Big(\frac{K}{(1+r)^T} - S,\,0\Big) \le p \le \frac{K}{(1+r)^T}$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>Monotonitás a kötési árban</b><p>Magasabb kötési ár mellett a call <strong>olcsóbb</strong>, a put <strong>drágább</strong>, mert a kifizetése minden esetben legalább akkora. Ha egy 90-es put 10-be, egy 100-as put 8-ba kerül, arbitrázs van: vesszük a 100-ast, eladjuk a 90-est, ma $+2$, lejáratkor a pozíció sosem negatív.</p></div>
  <div class="tile t2"><b>Konvexitás a kötési árban</b><p>A pillangó kifizetése sosem negatív, ezért az ára sem lehet az: $c_{K_1} - 2c_{K_2} + c_{K_3} \ge 0$, ha $K_2$ középen van. A call ára a kötési ár konvex függvénye.</p></div>
</div>
<p><b>Lehet-e egy pozíció értéke negatív?</b> Egy long opcióé soha, mert a jogot nem kötelező gyakorolni. Egy forwardé lehet: ha az árfolyam a kötés óta kedvezőtlen irányba mozdult, a forward kötelezettség, nem jog.</p>
</section>

<section class="sec" id="kf-ertek">
<h2><span class="num">6</span>Belső érték, kamatérték, görbületi érték</h2>
<p>Egy call díja három részre bontható. A <b>belső érték</b> az, amit most lehívva kapnánk. A <b>kamatérték</b> abból jön, hogy a kötési árat csak a lejáratkor kell kifizetni, addig kamatozik: ez az alsó korlát és a belső érték különbsége. A <b>görbületi (volatilitási) érték</b> a maradék: azért fizetünk, mert a kifizetés aszimmetrikus, és a nagy kilengésekből csak a kedvező oldal ér minket.</p>
<div class="fcard wide"><span class="flabel">A call díjának felbontása</span>$$c = \underbrace{\max(S - K,0)}_{\text{belső érték}} + \underbrace{\max\Big(S - \tfrac{K}{(1+r)^T},0\Big) - \max(S-K,0)}_{\text{kamatérték}} + \underbrace{c - \max\Big(S - \tfrac{K}{(1+r)^T},0\Big)}_{\text{görbületi érték}}$$</div>
<div class="viz" id="viz-decomp"></div>
</section>

<section class="sec" id="kf-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A short call vételi jog.”</b><p class="ok">✓ A short call <i>eladási kötelezettség</i>: ha a vevő lehívja, el kell adnunk $K$-ért.</p></div>
  <div class="bad"><b>✗ „A futuresnek jelentős a partnerkockázata.”</b><p class="ok">✓ A napi elszámolás és az elszámolóház miatt minimális; a forwardé jelentős.</p></div>
  <div class="bad"><b>✗ „A határidős árfolyam az árfolyam várható értéke.”</b><p class="ok">✓ Arbitrázsból jön: $S(1+r)^T$. Nem előrejelzés, hanem a finanszírozási költséggel növelt azonnali ár.</p></div>
  <div class="bad"><b>✗ „Az opció kifizetése egyben a profitja.”</b><p class="ok">✓ A profitból le kell vonni a díjat (kamatostul).</p></div>
  <div class="bad"><b>✗ „A put–call paritás amerikai opciókra is egyenlőség.”</b><p class="ok">✓ Csak európaira; amerikainál a korai lehívás miatt csak egyenlőtlenség igaz.</p></div>
</div>
</section>

<section class="sec" id="kf-quiz">
<h2><span class="num">8</span>Gyakorló kérdések (a BNP gyakorló feladatsorok alapján)</h2>
<div class="quiz">
<details><summary>Mit jelent egy short call pozíció?</summary><div class="ans">Vételi kötelezettséget a másik félnek, azaz <b>eladási kötelezettséget</b> számunkra: ha a vevő lehívja, $K$-ért el kell adnunk az alapterméket.</div></details>
<details><summary>Egy portfólióban egy részvény és egy rá szóló <i>short</i> call van (fedezett call). Mennyit ér lejáratkor, ha $S_T &gt; K$?</summary><div class="ans">$S_T - (S_T - K) = K$: a lehívási árfolyamot. (Ha a portfólió long callt tartalmaz, akkor $2S_T - K$, ami egyik megadott válasz sem.)</div></details>
<details><summary>Melyik nem jellemzője a futures ügyleteknek: napi elszámolás, szabványos lejárat, tőzsdei kereskedés, jelentős partnerkockázat?</summary><div class="ans">A jelentős partnerkockázat.</div></details>
<details><summary>A dollár azonnali árfolyama 220 Ft, a dollárhozam 0%, a forinthozam 10%, az 1 éves határidős árfolyam 232 Ft. Hogyan lehet arbitrálni?</summary><div class="ans">Fair: $220\cdot1{,}1 = 242$. A piaci 232 olcsó, ezért határidősen dollárt veszünk. Párja: ma dollárhitelt veszünk fel, a dollárt azonnal eladjuk, a forintot betesszük. Lejáratkor a 242 forintból 232-ért megvesszük a dollárt, visszafizetjük a hitelt: $+10$ Ft. (c) válasz.</div></details>
<details><summary>Mennyit ér egy 2 év múlva lejáró, 1700 Ft-on 4 hónapja kötött short forward egy 1500 Ft-os, osztalékot nem fizető részvényre, ha a görbe 12%-on vízszintes? Mekkora a deltája?</summary><div class="ans">$f_{\text{short}} = K/(1+r)^T - S = 1700/1{,}12^2 - 1500 = 1355{,}23 - 1500 = -144{,}77$ Ft. Delta: $-1$.</div></details>
<details><summary>A dollár azonnali árfolyama 190 Ft, a dollárhozam 2%, a forinthozam 8%. Mennyi a 6 hónapos fair határidős árfolyam? Mit tegyünk, ha a piacon 200 Ft?</summary><div class="ans">$F = 190\cdot(1{,}08/1{,}02)^{0{,}5} = 195{,}51$ Ft. A 200 drága: határidősen dollárt adunk el 200-ért, ma forinthitelből veszünk dollárt és dollárbetétbe tesszük. Lejáratkor: $+4{,}49$ Ft dolláronként (mai értéken $4{,}49/1{,}08^{0{,}5}$).</div></details>
<details><summary>Egy részvény ára 12 000 Ft, 2 év múlva 150 Ft osztalékot fizet; $r_1 = 3\%$, $r_2 = 4\%$. Mekkora a kétéves határidős ár, ha a kötés éppen osztalékfizetés után, illetve előtt jár le?</summary><div class="ans">Után: az osztalék a részvénytulajdonosé, a forwardé nem, ezért $F = 12000\cdot1{,}04^2 - 150 = 12979{,}2 - 150 = 12829{,}2$. Előtt: a forward vevője még megkapja az osztalékot hordozó részvényt, $F = 12000\cdot1{,}04^2 = 12979{,}2$.</div></details>
<details><summary>$S = 200$, $K = 190$, $T = 2$ év, $r = 8\%$, $c = 130$, $p = 80$. Milyen paritás sérül, mi az arbitrázs, mennyi a profit mai értéke? Fix vagy változó?</summary><div class="ans">Put–call paritás: $c - p = 50$, de $S - K/1{,}08^2 = 37{,}11$. A call relatíve drága: eladunk egy callt, veszünk egy putot és egy részvényt, és felveszünk $162{,}89$ hitelt. Ma: $+130 - 80 - 200 + 162{,}89 = +12{,}89$. Lejáratkor minden esetben $0$ marad, tehát a profit <b>fix</b>.</div></details>
<details><summary>$\text{LC}_{100} + 2\,\text{SC}_{120} + \text{LC}_{150}$: hol van a maximum, és mekkora?</summary><div class="ans">Meredekségek: 100 alatt 0, 100–120 között $+1$, 120–150 között $-1$, 150 felett 0. Maximum $S_T = 120$-nál: $20$. (150 felett $-10$-en áll a görbe.)</div></details>
<details><summary>$2\,\text{LC}_{70} + \text{LP}_{90} + 3\,\text{SC}_{105}$: hol nulla a lejáratkori érték?</summary><div class="ans">$S=0$-nál $90$, 70-ig $-1$-es meredekséggel 20-ra esik, 70–90 között $+1$ (40), 90–105 között $+2$ (70), 105 felett $-1$. Nulla: $70 - (S - 105) = 0$, azaz $S_T = 175$.</div></details>
<details><summary>Egy 90-es, 1 éves put díja 10, egy 100-as, 1 éves put díja 8. Mi az arbitrázs?</summary><div class="ans">A magasabb kötési árú putnak drágábbnak kellene lennie. Veszünk egy 100-as putot (−8), eladunk egy 90-est (+10): ma $+2$. Lejáratkor $S_T \ge 100$: 0; $90 \le S_T &lt; 100$: $100 - S_T \ge 0$; $S_T &lt; 90$: $10$. Soha nem fizetünk.</div></details>
<details><summary>$S = 500$, $K = 505$, $T = 2$, $r = 7\%$ (effektív), a call díja 60. Mekkora a belső érték, a kamatérték és a görbületi érték?</summary><div class="ans">Belső érték: $\max(500 - 505, 0) = 0$. Alsó korlát: $500 - 505/1{,}07^2 = 500 - 441{,}09 = 58{,}91$, ez a kamatérték. Görbületi érték: $60 - 58{,}91 = 1{,}09$.</div></details>
</div>
</section>
`;

  // ---------- 1. Határidős árfolyam és arbitrázs (deviza) ----------
  function vizFwd(root) {
    const f = frame(root, 'Devizaforward: fair határidős árfolyam és arbitrázs', 'Alapbeállítás: 14. gyakorló feladat (USD/HUF 190, dollárhozam 2%, forinthozam 8%, 6 hónap, piaci határidős árfolyam 200).');
    const S = slider(f.ctr, { label: 'Azonnali árfolyam S (Ft/$)', min: 150, max: 250, step: 1, value: 190, format: n0 }, upd);
    const rh = slider(f.ctr, { label: 'Forinthozam', min: 0, max: 0.15, step: 0.0025, value: 0.08, format: p2 }, upd);
    const ru = slider(f.ctr, { label: 'Dollárhozam', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const T = slider(f.ctr, { label: 'Futamidő T (év)', min: 0.25, max: 3, step: 0.25, value: 0.5, format: n2 }, upd);
    const Fm = slider(f.ctr, { label: 'Piaci határidős árfolyam', min: 150, max: 260, step: 0.5, value: 200, format: num(1) }, upd);
    function upd() {
      const Ff = S.value * Math.pow((1 + rh.value) / (1 + ru.value), T.value), gap = Fm.value - Ff;
      const xs = [], ys = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * 3; xs.push([t, S.value * Math.pow((1 + rh.value) / (1 + ru.value), t)]); }
      draw(f.plot, {
        width: 560, height: 300,
        x: { domain: [0, 3], label: 'Futamidő (év)', format: n2, ticks: 6 },
        y: { domain: [Math.min(S.value, Fm.value, ...xs.map(q => q[1])) - 5, Math.max(Fm.value, ...xs.map(q => q[1])) + 5], label: 'Ft/$', format: n0 },
        legend: [{ label: 'Fair határidős árfolyam', color: C1 }, { label: 'Piaci', color: C2, point: true }],
        series: [{ type: 'line', data: xs, color: C1, name: 'Fair F(T)' }, { type: 'points', data: [[T.value, Fm.value]], color: C2, r: 7, name: 'Piaci F' }, { type: 'points', data: [[T.value, Ff]], color: C1, r: 6, name: 'Fair F' }],
        labels: [{ x: T.value, y: Fm.value, text: 'piaci ' + num(1)(Fm.value) }, { x: T.value, y: Ff, text: 'fair ' + n2(Ff) }],
        tooltip: (p, s) => `<b>${s.name}</b><br>T = ${n2(p[0])}<br>${n2(p[1])} Ft/$`,
      });
      f.out.innerHTML = Math.abs(gap) < 0.05 ? '<span><b>Nincs arbitrázs.</b></span>' : `<span>A piaci forward <b>${gap > 0 ? 'drága' : 'olcsó'}</b>, eltérés: <b>${n2(Math.abs(gap))}</b> Ft/$ lejáratkor</span>`;
      const steps = [
        ['A fair árfolyam a fedezett kamatparitásból: egy dollár ma S forint; ha a forintot forintbetétbe, a dollárt dollárbetétbe tesszük, T múlva a két összegnek ugyanazt kell érnie a határidős árfolyamon:', String.raw`F = S\cdot\frac{(1 + r_{\text{Ft}})^T}{(1 + r_{\$})^T} = ${F(S.value, 0)}\cdot\Big(\frac{${F(1 + rh.value, 4)}}{${F(1 + ru.value, 4)}}\Big)^{${F(T.value)}} = ${F(Ff)}`],
      ];
      if (gap > 0.05) steps.push(
        ['A piaci határidős árfolyam magasabb a fairnél, tehát határidősen <b>eladjuk</b> a dollárt. A szükséges dollárt ma megszerezzük: forinthitelt veszünk fel, dollárt veszünk, és dollárbetétbe tesszük úgy, hogy lejáratkor éppen 1 dollárunk legyen:', String.raw`\text{dollárbetét ma: } \frac{1}{${F(1 + ru.value, 4)}^{${F(T.value)}}} = ${F(1 / Math.pow(1 + ru.value, T.value), 4)}\ \$, \quad \text{forinthitel: } ${F(S.value / Math.pow(1 + ru.value, T.value), 2)}\ \text{Ft}`],
        ['Lejáratkor az 1 dollárt leszállítjuk a forward alapján, és a kapott forintból visszafizetjük a hitelt kamatostul:', String.raw`${F(Fm.value, 1)} - ${F(S.value / Math.pow(1 + ru.value, T.value), 2)}\cdot ${F(1 + rh.value, 4)}^{${F(T.value)}} = ${F(Fm.value, 1)} - ${F(Ff)} = +${F(gap)}\ \text{Ft}`]);
      else if (gap < -0.05) steps.push(
        ['A piaci határidős árfolyam alacsonyabb a fairnél, tehát határidősen <b>vesszük</b> a dollárt. Ma dollárhitelt veszünk fel, a dollárt azonnal eladjuk forintért, és a forintot betesszük:', String.raw`\text{dollárhitel ma: } ${F(1 / Math.pow(1 + ru.value, T.value), 4)}\ \$, \quad \text{forintbetét: } ${F(S.value / Math.pow(1 + ru.value, T.value), 2)}\ \text{Ft}`],
        ['Lejáratkor a forintbetétből a forward áron megvesszük az 1 dollárt, és visszafizetjük a dollárhitelt:', String.raw`${F(Ff)} - ${F(Fm.value, 1)} = +${F(-gap)}\ \text{Ft}`]);
      else steps.push(['A piaci ár egyezik a fairrel, ezért egyik irányú stratégia sem hoz kockázatmentes nyereséget.', null]);
      steps.push(['A nyereség lejáratkor keletkezik és biztos; a mai értéke a forintkamattal diszkontálva:', String.raw`\frac{${F(Math.abs(gap))}}{${F(1 + rh.value, 4)}^{${F(T.value)}}} = ${F(Math.abs(gap) / Math.pow(1 + rh.value, T.value))}\ \text{Ft}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Egyetlen opció kifizetése és profitja ----------
  function vizPay(root) {
    const f = frame(root, 'Egy opció kifizetése és profitja lejáratkor', 'A profit a kifizetés mínusz a díj (a díj kamatától itt eltekintünk).');
    let typ = 'C', pos = 1;
    const btns = document.createElement('div'); btns.className = 'controls';
    [['LC', 'C', 1, 'Long call'], ['SC', 'C', -1, 'Short call'], ['LP', 'P', 1, 'Long put'], ['SP', 'P', -1, 'Short put']].forEach(([id, t, p, l]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { typ = t; pos = p; upd(); }); btns.appendChild(b);
    });
    f.ctr.before(btns);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 50, max: 150, step: 1, value: 100, format: n0 }, upd);
    const prem = slider(f.ctr, { label: 'Opciós díj', min: 0, max: 30, step: 0.5, value: 8, format: num(1) }, upd);
    const ST = slider(f.ctr, { label: 'Lejáratkori ár S_T', min: 0, max: 200, step: 1, value: 120, format: n0 }, upd);
    function upd() {
      const pay = s => pos * (typ === 'C' ? Math.max(s - K.value, 0) : Math.max(K.value - s, 0)), prof = s => pay(s) - pos * prem.value;
      const xs = [0, K.value, 200], P1 = xs.map(s => [s, pay(s)]), P2 = xs.map(s => [s, prof(s)]);
      const name = (pos > 0 ? 'Long ' : 'Short ') + (typ === 'C' ? 'call' : 'put');
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, 200], label: 'Lejáratkori ár S_T', format: n0 },
        y: { domain: [-110, 110], label: 'Érték lejáratkor', format: n0 },
        legend: [{ label: 'Kifizetés', color: C1 }, { label: 'Profit (díjjal)', color: C2 }],
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: K.value }, { type: 'line', data: P1, color: C1, name: 'Kifizetés' }, { type: 'line', data: P2, color: C2, dash: '6 4', name: 'Profit' },
          { type: 'points', data: [[ST.value, pay(ST.value)]], color: C1, r: 6, name: 'Kifizetés S_T-nél' }],
        labels: [{ x: K.value, y: 0, text: 'K' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>S_T = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      const be = typ === 'C' ? K.value + prem.value : K.value - prem.value;
      f.out.innerHTML = `<span>${name}: kifizetés <b>${n2(pay(ST.value))}</b>, profit <b>${n2(prof(ST.value))}</b></span><span>Fedezeti pont: <b>${n2(be)}</b></span>`;
      const itm = typ === 'C' ? ST.value > K.value : ST.value < K.value;
      explain(f.calc, null, [
        [typ === 'C' ? `A call vevője akkor él a jogával, ha a piaci ár a kötési ár felett van: ilyenkor ${n0(K.value)}-ért vesz valamit, ami ${n0(ST.value)}-at ér.` : `A put vevője akkor él a jogával, ha a piaci ár a kötési ár alatt van: ilyenkor ${n0(K.value)}-ért ad el valamit, ami csak ${n0(ST.value)}-at ér.`,
          typ === 'C' ? String.raw`\max(S_T - K, 0) = \max(${ST.value} - ${K.value},\ 0) = ${F(Math.max(ST.value - K.value, 0))}` : String.raw`\max(K - S_T, 0) = \max(${K.value} - ${ST.value},\ 0) = ${F(Math.max(K.value - ST.value, 0))}`],
        [pos > 0 ? (itm ? 'Most lehívja, ezért a kifizetés pozitív.' : 'Most nem éri meg lehívni, ezért a kifizetés nulla, és a veszteség csak a díj.') : `A kiíró (short) kifizetése ennek az ellentettje: ${itm ? 'a vevő lehív, a kiíró fizet.' : 'a vevő nem hív le, a kiíró megtartja a díjat.'}`,
          String.raw`\text{kifizetés} = ${F(pay(ST.value))}`],
        ['A profit a kifizetésből levonja a díjat (long), illetve hozzáadja (short):', String.raw`\text{profit} = ${F(pay(ST.value))} ${pos > 0 ? '-' : '+'} ${F(prem.value, 1)} = ${F(prof(ST.value))}`],
        ['A fedezeti pont az a lejáratkori ár, amelynél a profit éppen nulla:', typ === 'C' ? String.raw`S^* = K + \text{díj} = ${K.value} + ${F(prem.value, 1)} = ${F(be)}` : String.raw`S^* = K - \text{díj} = ${K.value} - ${F(prem.value, 1)} = ${F(be)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Összetett pozíciók ----------
  const PRESETS = [
    ['LC70 + LP90 + 2SC105', [[1, 'C', 70], [1, 'P', 90], [-2, 'C', 105]]],
    ['2LC70 + LP90 + 3SC105', [[2, 'C', 70], [1, 'P', 90], [-3, 'C', 105]]],
    ['LC100 + 2SC120 + LC150', [[1, 'C', 100], [-2, 'C', 120], [1, 'C', 150]]],
    ['Fedezett call', [[1, 'S', 0], [-1, 'C', 110]]],
    ['Védő put', [[1, 'S', 0], [1, 'P', 90]]],
    ['Erősödő különbözet', [[1, 'C', 90], [-1, 'C', 110]]],
    ['Gyengülő különbözet', [[1, 'P', 110], [-1, 'P', 90]]],
    ['Hosszú pillangó', [[1, 'C', 80], [-2, 'C', 100], [1, 'C', 120]]],
    ['Terpesz (straddle)', [[1, 'C', 100], [1, 'P', 100]]],
    ['Strangle', [[1, 'P', 85], [1, 'C', 115]]],
  ];
  const legPay = ([q, t, K], s) => q * (t === 'C' ? Math.max(s - K, 0) : t === 'P' ? Math.max(K - s, 0) : t === 'S' ? s : K);
  const legName = ([q, t, K]) => (Math.abs(q) > 1 ? Math.abs(q) : '') + (t === 'S' ? (q > 0 ? 'részvény' : 'short részvény') : (q > 0 ? 'L' : 'S') + t + '_{' + K + '}');

  function vizCombo(root) {
    const f = frame(root, 'Összetett pozíció lejáratkori értéke', 'Válassz egy pozíciót: a gyakorló feladatok és a klasszikus stratégiák. Az ábra a díjak nélküli lejáratkori értéket mutatja.');
    let legs = PRESETS[0][1];
    const sel = document.createElement('div'); sel.className = 'controls';
    PRESETS.forEach(([l, L]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { legs = L; upd(); }); sel.appendChild(b); });
    f.ctr.appendChild(sel);
    function upd() {
      const Ks = [...new Set(legs.filter(l => l[1] !== 'S').map(l => l[2]))].sort((a, b) => a - b), xmax = Math.max(160, Ks[Ks.length - 1] * 1.6);
      const v = s => legs.reduce((a, l) => a + legPay(l, s), 0), pts = [0, ...Ks, xmax].map(s => [s, v(s)]);
      const slopeAfter = x => legs.reduce((a, [q, t, K]) => a + q * (t === 'C' ? (x >= K ? 1 : 0) : t === 'P' ? (x < K ? -1 : 0) : t === 'S' ? 1 : 0), 0);
      const segs = [0, ...Ks].map((a, i) => [a, i < Ks.length ? Ks[i] : Infinity, slopeAfter(a + 1e-9)]);
      const zeros = []; segs.forEach(([a, b, m]) => { const va = v(a); if (m !== 0) { const z = a - va / m; if (z > a + 1e-9 && z < b && z >= 0) zeros.push('S_T = ' + F(z, 1)); } else if (Math.abs(va) < 1e-9) zeros.push(`${a} \\le S_T \\le ${b === Infinity ? '\\infty' : b}`); });
      const ys = pts.map(p => p[1]), lastSlope = segs[segs.length - 1][2];
      const mxv = Math.max(...ys), mnv = Math.min(...ys);
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, xmax], label: 'Lejáratkori ár S_T', format: n0 },
        y: { domain: [Math.min(-10, mnv - 10), Math.max(10, mxv + 10)], label: 'Lejáratkori érték', format: n0 },
        series: [{ type: 'hline', value: 0 }, ...Ks.map(K => ({ type: 'vline', value: K, color: MUTED })), { type: 'line', data: pts, color: C1, name: 'Pozíció' },
          { type: 'points', data: pts.slice(0, -1), color: C2, r: 5, name: 'Töréspont' }],
        labels: pts.slice(0, -1).map(p => ({ x: p[0], y: p[1], text: n0(p[1]) })),
        tooltip: (p, s) => `<b>${s.name}</b><br>S_T = ${n0(p[0])}<br>érték: ${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Érték S_T = 0-nál: <b>${n2(v(0))}</b></span><span>Maximum: <b>${lastSlope > 0 ? 'korlátlan' : n2(mxv)}</b></span><span>Minimum: <b>${lastSlope < 0 ? 'korlátlanul csökken' : n2(mnv)}</b></span>`;
      explain(f.calc, null, [
        ['A pozíció „opciós algebrája”: a lábak összege. Minden láb kifizetése külön számolható, a pozícióé az összegük:', String.raw`\text{${legs.map(l => legName(l).replace(/_\{(\d+)\}/, '$1')).join(' + ')}}`],
        ['Az érték S_T = 0-nál: itt csak a putok érnek valamit (a long put K-t, a short put −K-t), a callok nullát:', String.raw`V(0) = ${F(v(0))}`],
        ['A meredekség szakaszonként: a pénzben lévő lábak meredekségeinek összege. A kötési árak a töréspontok:', String.raw`${segs.map(([a, b, m]) => `[${a};\\,${b === Infinity ? '\\infty' : b}]:\\ ${m > 0 ? '+' : ''}${m}`).join(',\\quad ')}`],
        ['A töréspontokban az érték az előző pont értéke plusz a meredekség szorozva a távolsággal:', String.raw`${pts.slice(1, -1).map(p => `V(${p[0]}) = ${F(p[1], 0)}`).join(',\\quad ')}`],
        [lastSlope > 0 ? 'Az utolsó szakasz meredeksége pozitív, ezért a pozíció értéke felfelé korlátlan.' : lastSlope < 0 ? `Az utolsó szakasz meredeksége negatív (${lastSlope}), ezért nagy árfolyamnál a pozíció korlátlanul veszít. A maximum egy töréspontban van: ${n2(mxv)}.` : `Az utolsó szakasz vízszintes, ezért a maximum és a minimum is véges: max ${n2(mxv)}, min ${n2(mnv)}.`, null],
        ...(zeros.length ? [['Ahol a pozíció értéke nulla (a szakasz kezdőértékéből a meredekséggel visszaszámolva):', String.raw`${zeros.join(',\\quad ')}`]] : []),
      ]);
    }
    upd();
  }

  // ---------- 4. Put–call paritás ----------
  function vizParity(root) {
    const f = frame(root, 'Put–call paritás ellenőrzése', 'Alapbeállítás: a 9. gyakorló feladat (S = 200, K = 190, 2 év, 8%, c = 130, p = 80).');
    const S = slider(f.ctr, { label: 'Részvény S', min: 100, max: 300, step: 1, value: 200, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 100, max: 300, step: 1, value: 190, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r (effektív)', min: 0, max: 0.15, step: 0.0025, value: 0.08, format: p2 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.25, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Call díja c', min: 0, max: 200, step: 0.5, value: 130, format: num(1) }, upd);
    const p = slider(f.ctr, { label: 'Put díja p', min: 0, max: 200, step: 0.5, value: 80, format: num(1) }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const pvK = K.value / Math.pow(1 + r.value, T.value), lhs = c.value - p.value, rhs = S.value - pvK, gap = lhs - rhs;
      const I = c.value + pvK, II = p.value + S.value, mx = Math.max(I, II);
      bars.innerHTML = [['I. call + kötvény', I], ['II. put + részvény', II]].map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><span class="hb-v">${n2(v)}</span></div>`).join('');
      f.out.innerHTML = Math.abs(gap) < 0.05 ? '<span><b>A paritás teljesül.</b></span>' : `<span>${gap > 0 ? 'A call relatíve <b>drága</b> (vagy a put olcsó)' : 'A put relatíve <b>drága</b> (vagy a call olcsó)'}. Arbitrázsprofit ma: <b>${n2(Math.abs(gap))}</b></span>`;
      const steps = [
        ['A kötési ár jelenértéke: ennyit kell ma betenni ahhoz, hogy a lejáratkor éppen K legyen:', String.raw`PV(K) = \frac{${K.value}}{${F(1 + r.value, 4)}^{${F(T.value)}}} = ${F(pvK)}`],
        ['A paritás két oldala. Bal oldalon a piaci díjak különbsége, jobb oldalon az, aminek lennie kellene:', String.raw`c - p = ${F(c.value, 1)} - ${F(p.value, 1)} = ${F(lhs)}, \qquad S - PV(K) = ${S.value} - ${F(pvK)} = ${F(rhs)}`],
      ];
      if (Math.abs(gap) >= 0.05) {
        const sell = gap > 0 ? 'I' : 'II';
        steps.push([`A ${sell}. portfólió drágább, ezért azt eladjuk, a másikat megvesszük. ${gap > 0 ? 'Eladunk egy callt, hitelt veszünk fel PV(K) összegben, és veszünk egy putot és egy részvényt.' : 'Eladunk egy putot és shortolunk egy részvényt, és veszünk egy callt, a maradékot (PV(K)) betesszük.'} A mai pénzáramlás:`,
          gap > 0 ? String.raw`+${F(c.value, 1)} + ${F(pvK)} - ${F(p.value, 1)} - ${S.value} = +${F(gap)}` : String.raw`+${F(p.value, 1)} + ${S.value} - ${F(c.value, 1)} - ${F(pvK)} = +${F(-gap)}`]);
        steps.push(['Lejáratkor a két portfólió mindig ugyanannyit, max(S_T, K)-t ér, tehát a long és a short oldal kioltja egymást: semmit nem kell fizetni, és semmi nem jön be. A nyereség ezért ma keletkezik, és <b>fix</b> (nem függ attól, mi lesz az árfolyam).', null]);
      } else steps.push(['A két oldal egyenlő, nincs arbitrázs.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 6. Belső, kamat- és görbületi érték ----------
  function bsCall(S, K, rEff, T, sig) {
    if (T <= 0 || sig <= 0) return Math.max(S - K / Math.pow(1 + rEff, T), 0);
    const r = Math.log(1 + rEff), d1 = (Math.log(S / K) + (r + sig * sig / 2) * T) / (sig * Math.sqrt(T)), d2 = d1 - sig * Math.sqrt(T);
    return S * normCdf(d1) - K * Math.exp(-r * T) * normCdf(d2);
  }
  function vizDecomp(root) {
    const f = frame(root, 'A call díja a részvényár függvényében, és a három összetevője', 'A díjat a Black–Scholes-képlet adja (lásd a BSM fejezetet); itt csak a felbontás a lényeg.');
    const K = slider(f.ctr, { label: 'Kötési ár K', min: 60, max: 140, step: 1, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Kamat r (effektív)', min: 0, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.1, max: 3, step: 0.1, value: 2, format: num(1) }, upd);
    const sig = slider(f.ctr, { label: 'Volatilitás σ', min: 0.01, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Részvényár S', min: 20, max: 200, step: 1, value: 100, format: n0 }, upd);
    function upd() {
      const pvK = K.value / Math.pow(1 + r.value, T.value), cv = [], lb = [], iv = [];
      for (let k = 0; k <= 120; k++) { const s = 200 * k / 120; cv.push([s, bsCall(s, K.value, r.value, T.value, sig.value)]); lb.push([s, Math.max(s - pvK, 0)]); iv.push([s, Math.max(s - K.value, 0)]); }
      const c0 = bsCall(S.value, K.value, r.value, T.value, sig.value), b0 = Math.max(S.value - K.value, 0), l0 = Math.max(S.value - pvK, 0);
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, 200], label: 'Részvényár S', format: n0 },
        y: { domain: [0, Math.max(...cv.map(q => q[1])) * 1.05], label: 'Érték', format: n0 },
        legend: [{ label: 'Call díja', color: C1 }, { label: 'Alsó korlát S − PV(K)', color: C3 }, { label: 'Belső érték', color: C2 }],
        series: [{ type: 'line', data: iv, color: C2, name: 'Belső érték' }, { type: 'line', data: lb, color: C3, dash: '6 4', name: 'Alsó korlát' }, { type: 'line', data: cv, color: C1, name: 'Call díja' },
          { type: 'vline', value: S.value }, { type: 'points', data: [[S.value, c0]], color: C1, r: 6, name: 'Díj S-nél' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>S = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Díj: <b>${n2(c0)}</b></span><span>belső: <b>${n2(b0)}</b></span><span>kamat: <b>${n2(l0 - b0)}</b></span><span>görbületi: <b>${n2(c0 - l0)}</b></span>`;
      explain(f.calc, null, [
        ['Belső érték: amit most lehívva kapnánk.', String.raw`\max(S - K, 0) = \max(${S.value} - ${K.value},\ 0) = ${F(b0)}`],
        ['A kötési árat csak a lejáratkor kell kifizetni, ezért a mai értéke kisebb. Ebből jön az alsó korlát:', String.raw`PV(K) = \frac{${K.value}}{${F(1 + r.value, 3)}^{${F(T.value, 1)}}} = ${F(pvK)}, \qquad \max(S - PV(K), 0) = ${F(l0)}`],
        ['A kamatérték az alsó korlát és a belső érték különbsége: ennyit ér, hogy a kötési árat később fizetjük.', String.raw`${F(l0)} - ${F(b0)} = ${F(l0 - b0)}`],
        ['A görbületi (volatilitási) érték a maradék. Ez a bizonytalanság értéke: a díj azért magasabb az alsó korlátnál, mert a nagy kilengésekből a vevő csak a kedvezőt érzékeli.', String.raw`${F(c0)} - ${F(l0)} = ${F(c0 - l0)}`],
        ['Figyeld meg az ábrán: a görbületi érték a kötési ár környékén a legnagyobb (ott a legbizonytalanabb, lehívják-e), és nullához tart, ha σ → 0. Mélyen pénzben a díj az alsó korláthoz simul.', null],
      ]);
    }
    upd();
  }

  KT.topics['bnp/kifizetes'] = {
    glossary: {
      defs: {
        K: ['Kötési ár (K)', 'Az előre rögzített ár, amelyen az opció tulajdonosa vehet vagy eladhat.'],
        ST: ['Lejáratkori ár (S_T)', 'Az alaptermék árfolyama a lejárat napján.'],
        S: ['Azonnali ár (S)', 'Az alaptermék mai (prompt) árfolyama.'],
        c: ['Call díja (c)', 'Az európai vételi opció ára.'], p: ['Put díja (p)', 'Az európai eladási opció ára.'],
        Fw: ['Határidős árfolyam (F)', 'Az az ár, amelyen ma megállapodnak egy jövőbeli adásvételről; kötéskor a forward értéke nulla.'],
        f: ['Forward értéke (f)', 'Egy már megkötött forward mai értéke: S − K/(1+r)^T a long félnek.'],
        T: ['Lejárat (T)', 'A lejáratig hátralévő idő években.'], r: ['Kockázatmentes hozam (r)', 'Effektív éves kamatláb.'],
        rFt: ['Forinthozam', 'A forint kockázatmentes effektív hozama.'], rUsd: ['Dollárhozam', 'A dollár kockázatmentes effektív hozama.'],
        PVK: ['PV(K)', 'A kötési ár jelenértéke: K/(1+r)^T.'],
      },
      symbols: [
        [String.raw`S_T`, 'ST'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_^])`, 'S'],
        [String.raw`r_\{\\text\{Ft\}\}`, 'rFt'], [String.raw`r_\{\\\$\}`, 'rUsd'], [String.raw`PV\(K\)`, 'PVK'],
        [String.raw`(?<![A-Za-z\\{])c(?![A-Za-z_])`, 'c'], [String.raw`(?<![A-Za-z\\{])p(?![A-Za-z_])`, 'p'],
        [String.raw`(?<![A-Za-z\\{])F(?![A-Za-z_])`, 'Fw'], [String.raw`(?<![A-Za-z\\{])f(?![A-Za-z_])`, 'f'],
      ],
      terms: [
        ['alaptermék', 'Alaptermék', 'Az a termék (részvény, deviza, index), amelynek árától a derivatíva értéke függ.'],
        ['kötési ár', 'Kötési ár', 'Az előre rögzített vételi/eladási ár.'],
        ['lehívási árfolyam', 'Lehívási árfolyam', 'A kötési ár másik neve.'],
        ['put–call paritás', 'Put–call paritás', 'c − p = S − PV(K) európai opciókra, arbitrázsmentességből.'],
        ['fedezett kamatparitás', 'Fedezett kamatparitás', 'A határidős devizaárfolyam: F = S·(1+r_belföldi)^T/(1+r_külföldi)^T.'],
        ['napi elszámolás', 'Napi elszámolás', 'A futures nyereségét/veszteségét naponta jóváírják/terhelik a letéti számlán.'],
        ['belső érték', 'Belső érték', 'Amit az opció most lehívva érne: max(S − K, 0) callnál.'],
        ['kamatérték', 'Kamatérték', 'Az alsó korlát és a belső érték különbsége: a kötési ár későbbi kifizetésének értéke.'],
        ['görbületi érték', 'Görbületi érték', 'A díj és az alsó korlát különbsége: a bizonytalanság (volatilitás) értéke.'],
        ['fedezeti pont', 'Fedezeti pont', 'Az a lejáratkori ár, amelynél a profit nulla.'],
        ['replikáció', 'Replikáció', 'Egy termék kifizetésének előállítása más termékekből; ha sikerül, a két ár egyenlő.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizFwd(c.querySelector('#viz-fwd')); vizPay(c.querySelector('#viz-pay')); vizCombo(c.querySelector('#viz-combo'));
      vizParity(c.querySelector('#viz-parity')); vizDecomp(c.querySelector('#viz-decomp'));
      wireJumps(c);
    },
  };
})();
