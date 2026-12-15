/* BNP · Makró alapok: megtakarítás és beruházás, nyitott gazdaság, a nemzetközi tranzakciók finanszírozása,
   feltörekvő gazdaságok devizafinanszírozása, monetáris trilemma.
   Források: BNP EA01 „Makro háttér 1 – közgazdasági egyensúly, finanszírozás”, EA04 „Pénzteremtés – pénzáramlás: makroszint”,
   BNP 3. HF (Makropénzügyek). A szemléltető modellek (Keynes-kereszt, kamatparitásos árfolyampálya) saját kiegészítések. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const Fd = v => F(v, Number.isInteger(v) ? 0 : 1), FPd = v => v < 0 ? `(${Fd(v)})` : Fd(v);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2);
  const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + n1(Math.abs(v)).replace(/,0$/, '');

  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const mini = (me, other, edges, caption) => ({ w: 500, h: 160, minScale: 0.7,
    nodes: { H: party(80, 75, 'Belföldi exportőr', me, 'me', 145), R: party(420, 75, 'Külföldi vevő', other, '', 145) }, edges, caption });
  const DEALS = {
    world: { w: 820, h: 220, aria: 'Belföld és a világ többi része',
      nodes: { H: party(150, 95, 'Belföld (H)', 'S − I = X − IM', 'me', 210), R: party(670, 95, 'Külföld (RoW)', 'S − I = IM − X', '', 220) },
      edges: [{ from: 'H', to: 'R', label: 'export: áru és szolgáltatás (X)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: 'import (IM)', color: 'c2', lane: 1 }],
      notes: [{ x: 410, y: 200, text: 'ha X > IM, a belföld a különbözetet követelésként (FA, RES) vagy tartozáscsökkenésként (FL) kapja meg' }] },
    'ex-pay': mini('ΔRES = +1', 'euróval fizet', [{ from: 'H', to: 'R', label: 'áru (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: '1 € a bankszámlára', color: 'c3', lane: 1 }],
      'Azonnali fizetés: a belföld devizája (tartaléka) nő.'),
    'ex-prom': mini('ΔFA = +1', 'később fizet', [{ from: 'H', to: 'R', label: 'áru (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: 'fizetési ígéret (1 €)', color: 'c4', dash: '6 4', lane: 1 }],
      'Fizetési ígéret (szállítói hitel, váltó): a belföld külföldi követelése nő.'),
    'ex-forg': mini('ΔFL = −1', 'hitelező volt', [{ from: 'H', to: 'R', label: 'áru (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: '1 € tartozást elenged', color: 'c3', dash: '6 4', lane: 1 }],
      'Tartozás elengedése (beszámítás): a belföld külföldi tartozása csökken.'),
    'ex-barter': mini('IM = 1', 'áruval fizet', [{ from: 'H', to: 'R', label: 'áru (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: 'másik áru (IM = 1)', color: 'c2', lane: 1 }],
      'Fizetés természetben (barter): X − IM = 0, pénzügyi követelés nem keletkezik.'),
    em: { w: 900, h: 300, aria: 'Feltörekvő gazdaság beruházásának devizafinanszírozása',
      nodes: { VH: party(95, 70, 'Belföldi vállalat', 'gépet vesz', 'me', 160), BB: party(95, 230, 'Belföldi bank', 'forinthitel, devizaadósság', 'bank', 200),
        NB: party(790, 230, 'Nemzetközi bank', 'devizahitelt ad', 'bank', 180), KV: party(790, 70, 'Külföldi gépgyártó', 'devizát kap', '', 180) },
      edges: [{ from: 'KV', to: 'VH', label: '② gép (import)', color: 'c2' }, { from: 'BB', to: 'VH', label: '① forinthitel (új pénz)', color: 'c3', side: 1 },
        { from: 'BB', to: 'KV', label: '② a gép ára devizában (a bank tartalékából)', color: 'c1', at: 0.42 },
        { from: 'NB', to: 'BB', label: '③ devizahitel: a tartalék pótlása', color: 'c4' }],
      notes: [{ x: 450, y: 292, text: 'eredmény: a bank eszköze forintban, tartozása devizában van, vagyis nyitott devizapozíciója keletkezett' }] },
    interv: { w: 860, h: 210, aria: 'Jegybanki devizapiaci intervenció',
      nodes: { J: party(110, 95, 'Jegybank', 'devizatartalékot ad el', 'ccp', 170), B: party(430, 95, 'Kereskedő bank', 'árjegyző partner', 'bank', 170), P: party(750, 95, 'Piac', 'forintot adna el', 'mkt', 160) },
      edges: [{ from: 'J', to: 'B', label: 'euró (−ΔRES)', color: 'c1', lane: 1 }, { from: 'B', to: 'J', label: 'forint (jegybankpénz)', color: 'c2', lane: 1 },
        { from: 'B', to: 'P', label: 'euró', color: 'c1', lane: 1 }, { from: 'P', to: 'B', label: 'forint', color: 'c2', lane: 1 }],
      notes: [{ x: 430, y: 196, text: 'a jegybank az árfolyam gyengülésekor devizát ad el és forintot von ki; erősödéskor fordítva' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Bevezetés a Numerikus Pénzügyekbe · Makropénzügyi háttér</p>
  <h1>Makró alapok: megtakarítás, beruházás, finanszírozás</h1>
  <p class="hero-lead">Egy gazdaság csak annyit tud beruházni, amennyit valaki megtakarít: vagy ő maga, vagy a külföld. Ez a fejezet megmutatja, miért igaz ez mindig utólag, milyen mechanizmusok teszik igazzá, hogyan finanszírozza a világ többi része egy ország többletberuházását, milyen kockázatokkal jár ez a feltörekvő gazdaságokban, és miért nem lehet egyszerre rögzített árfolyam, szabad tőkeáramlás és önálló monetáris politika.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{S - I} \;=\; \htmlClass{c-prem}{X - IM} \;=\; \htmlClass{c-prem}{\Delta NFA + \Delta RES}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>belső egyenleg: megtakarítás mínusz beruházás</span><span><i class="c-prem-bg"></i>külső egyenleg és annak pénzügyi oldala</span></div>
  </div>
  <ol class="story">
    <li><a href="#mk-zart"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M12 56 L108 8" stroke="currentColor" stroke-width="2.5"/><path d="M12 44 L108 20" stroke="var(--hero-accent)" stroke-width="2.5"/><circle cx="72" cy="26" r="6" fill="var(--hero-accent)"/></svg><b>1. Zárt gazdaság</b><span>I = S</span></a></li>
    <li><a href="#mk-nyitott"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="20" width="40" height="28" rx="5" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="72" y="20" width="40" height="28" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M50 28 H70 M70 40 H50" stroke="currentColor" stroke-width="2"/></svg><b>2. Nyitott gazdaság</b><span>S − I = X − IM</span></a></li>
    <li><a href="#mk-finansz"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="12" width="92" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M60 12 V52" stroke="currentColor" stroke-width="2"/><rect x="20" y="18" width="34" height="10" fill="var(--hero-accent)"/></svg><b>3. Finanszírozás</b><span>ΔNFA + ΔRES</span></a></li>
    <li><a href="#mk-felt"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L40 34 L64 42 L110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="110" cy="10" r="5" fill="currentColor"/></svg><b>4. Feltörekvők</b><span>Devizaadósság</span></a></li>
    <li><a href="#mk-trilemma"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 6 L108 58 H12 Z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 58 H108" stroke="var(--hero-accent)" stroke-width="4"/></svg><b>5. Trilemma</b><span>Kettőt választhatsz</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#mk-hatter">Elmélet</a><a href="#mk-zart">Zárt gazdaság</a><a href="#mk-nyitott">Nyitott gazdaság</a><a href="#mk-finansz">Nemzetközi finanszírozás</a>
  <a href="#mk-felt">Feltörekvő gazdaságok</a><a href="#mk-paritas">Kamatparitás</a><a href="#mk-trilemma">Trilemma</a><a href="#mk-hibak">Hibák</a><a href="#mk-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="mk-hatter">
<h2><span class="num">0</span>Elméleti háttér: mit mér a makrogazdasági számvitel?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>GDP (bruttó hazai termék)</b><i>gross domestic product</i><p>Egy ország területén egy időszak (jellemzően egy év) alatt megtermelt végső termékek és szolgáltatások piaci értéke. A „végső” szó azt jelenti, hogy az alkatrészeket nem számoljuk kétszer: csak azt, ami fogyasztásra, beruházásra vagy exportra kerül. Jele $Y$, mert a megtermelt érték egyben valakinek a jövedelme (bér, profit, adó).</p></div>
  <div><b>Fogyasztás</b><i>consumption, C</i><p>A háztartások (és egyszerűsítve az állam) által egy időszak alatt elhasznált termékek és szolgáltatások értéke: élelmiszer, lakbér, közszolgáltatás. Ami a jövedelemből nem megy fogyasztásra, az megtakarítás.</p></div>
  <div><b>Beruházás</b><i>investment, I</i><p>A fizikai tőkeállomány (gépek, épületek, utak) bővítése, <em>plusz a készletek változása</em>. Ez utóbbi fontos: ha egy vállalat legyártott, de el nem adott terméket a raktárba tesz, a statisztika ezt is beruházásnak számítja. Itt a beruházás nem értékpapír-vásárlást jelent, mint a köznyelvben.</p></div>
  <div><b>Megtakarítás</b><i>saving, S</i><p>A jövedelem el nem fogyasztott része: $S = Y - C$. Ez egy áramlás (egy év alatt mennyi), nem állomány. Valaki megtakarít, ha kevesebbet költ fogyasztásra, mint amennyi a jövedelme.</p></div>
  <div><b>Export és import</b><i>X, IM</i><p>Az export a belföldön megtermelt, de külföldre eladott termék; az import a külföldön megtermelt, de belföldön felhasznált termék. Különbségük, $X - IM$, a <em>külkereskedelmi egyenleg</em>, ami ebben a fejezetben a folyó fizetési mérleg egyenlegét közelíti.</p></div>
  <div><b>Folyó fizetési mérleg</b><i>current account</i><p>Egy ország és a külföld közötti nem pénzügyi tranzakciók egyenlege egy időszakban: áruk és szolgáltatások, plusz a határon átfolyó jövedelmek (kamat, osztalék, bér) és transzferek. Ha pozitív, az ország többet adott el, mint amennyit vett, és a különbséget követelésként kapta meg.</p></div>
  <div><b>Külföldi eszközök és források</b><i>FA, FL, NFA</i><p>$FA$ (foreign assets) a belföldi szereplők külföldi követelései (külföldi kötvény, betét, részesedés); $FL$ (foreign liabilities) a külföldiek követelései velünk szemben (hitel, nálunk vásárolt részvény, állampapír). A különbség a nettó külföldi eszközállomány: $NFA = FA - FL$.</p></div>
  <div><b>Devizatartalék</b><i>reserves, RES</i><p>A jegybank (tágabban a bankrendszer) azonnal felhasználható devizaeszközei: külföldi betétek, külföldi állampapírok, arany. Ebből fizet a gazdaság, ha a többi forrás elapad, és ezzel avatkozhat be a jegybank a devizapiacon. Ezért a végső mentsvár.</p></div>
  <div><b>Azonosság és egyensúly</b><i>identity vs equilibrium</i><p>Az <em>azonosság</em> definíció miatt mindig igaz (például $S = Y - C$). Az <em>egyensúly</em> egy állapot, amelybe a gazdaság valamilyen mechanizmus révén eljut (például a tervezett megtakarítás egyenlő a tervezett beruházással). A fejezet egyik fő kérdése, hogy a kettő hogyan viszonyul egymáshoz.</p></div>
  <div><b>Ex ante és ex post</b><i>tervezett és megvalósult</i><p>Latin kifejezések: <em>ex ante</em> „előzetesen”, a szereplők terveit jelenti az időszak elején; <em>ex post</em> „utólag”, a statisztikában ténylegesen megmért értéket. A tervek nem szükségképpen egyeznek, a tények viszont az azonosságok miatt mindig.</p></div>
  <div><b>Árfolyamrendszer</b><i>exchange rate regime</i><p>A szabály, amely szerint a hazai pénz és a deviza árfolyama alakul. <em>Rögzített (fix)</em>: a jegybank egy szintet vagy szűk sávot véd. <em>Lebegő</em>: a piac alakítja. Köztes formák: sávos rendszer, csúszó leértékelés, valutatanács (a hazai pénzt teljes egészében devizatartalék fedezi).</p></div>
  <div><b>Konvertibilitás és tőkeáramlás</b><i>convertibility</i><p>Teljes konvertibilitás mellett a hazai pénz bármilyen célra, korlátozás nélkül átváltható devizára és vissza; ilyenkor a tőke szabadon áramlik be és ki. Korlátozott esetben például csak áruimportra vagy csak engedéllyel lehet devizát venni.</p></div>
  <div><b>Monetáris politika</b><i>monetary policy</i><p>A jegybank döntései a pénz árának (kamat) és mennyiségének alakítására. Ma jellemzően <em>inflációs célkövetés</em>: a jegybank egy inflációs célt (Magyarországon 3%) a kamat (alapkamat) változtatásával próbál elérni. Akkor független, ha a kamatot a hazai cél szerint állíthatja be.</p></div>
  <div><b>Nyitott devizapozíció</b><i>open FX position</i><p>Ha egy szereplő devizában lévő eszközei és devizában lévő tartozásai nem egyeznek, az árfolyam változása nyereséget vagy veszteséget okoz neki. Rövid (short) pozíció: több a devizatartozás; ilyenkor a hazai pénz leértékelődése veszteség.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A nemzeti számlák rendszerét az 1930-as és 40-es években dolgozták ki: az Egyesült Államokban <b>Simon Kuznets</b> (Nobel-díj 1971), Nagy-Britanniában <b>Richard Stone</b> (Nobel-díj 1984), akinek munkájából 1953-ban született meg az ENSZ egységes rendszere (SNA). Ennek alapazonossága a $Y = C + I$, illetve nyitott gazdaságban a $Y = C + I + (X - IM)$.</p>
<p>A megtakarítás és a beruházás kapcsolatáról a nagy vitát <b>John Maynard Keynes</b> 1936-os <i>Általános elmélete</i> indította el. Keynes rámutatott, hogy a megtakarításról és a beruházásról <em>más-más szereplők, más-más okokból</em> döntenek: a háztartások óvatosságból, öregkorra félretesznek, a vállalatok a várható profit alapján építenek gyárat. Semmi sem garantálja, hogy a tervek egyeznek. Az <i>ex ante</i> és <i>ex post</i> megkülönböztetést a svéd iskola (Gunnar Myrdal, Bertil Ohlin) tette népszerűvé ugyanekkor. Keynes híres következtetése a <b>takarékosság paradoxona</b>: ha mindenki egyszerre többet akar megtakarítani, a jövedelmek csökkennek, és a végén a megtakarítás összege nem nő (a gondolat Bernard Mandeville 1714-es <i>Méhek meséjéig</i> nyúlik vissza).</p>
<p>A nyitott gazdaság elmélete a 60-as években <b>Robert Mundell</b> (Nobel-díj 1999) és <b>Marcus Fleming</b> modelljével kapott formát; ebből következik a <b>monetáris trilemma</b>, amelynek mai nevét és empirikus mérését Maurice Obstfeld, Jay Shambaugh és Alan Taylor munkái (2005) terjesztették el. A történelem a trilemma mindhárom sarkát kipróbálta: az aranystandard (1914 előtt) rögzített árfolyamot és szabad tőkeáramlást adott, de lemondott az önálló kamatpolitikáról; a Bretton Woods-i rendszer (1944–1971) rögzített árfolyam és önálló politika mellett korlátozta a tőkét; a mai fejlett országok többsége lebegtet. Két empirikus rejtély is kapcsolódik ide: <b>Feldstein és Horioka</b> (1980) megfigyelte, hogy az országok beruházása szorosan követi a saját megtakarításukat (a tőke kevésbé mobil, mint gondolnánk), <b>Lucas</b> (1990) pedig azt, hogy a tőke a vártnál sokkal kevésbé áramlik a gazdag országokból a szegényekbe.</p>
<p>A feltörekvő gazdaságok devizaadósságának veszélyeit a válságok tanították meg: az 1980-as évek latin-amerikai adósságválsága, az 1997-es ázsiai válság (Thaiföld július 2-án feladta a baht rögzítését), Oroszország 1998-ban, és Magyarországon a 2008 utáni devizahitel-válság. Magyarország 2008 októberében mintegy 20 milliárd eurós nemzetközi hitelcsomagot kapott (IMF, Európai Unió, Világbank), a lakossági devizahiteleket pedig 2015-ben forintosították (svájci frankra 256,47 Ft-os árfolyamon).</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Utólag mindig igaz</strong><p>A megvalósult beruházás mindig egyenlő a megvalósult megtakarítással (zárt gazdaságban), illetve a belső és a külföldi megtakarítás összegével (nyitott gazdaságban). Ez könyvelési azonosság.</p></div>
  <div class="tile t2"><strong>Előre nem</strong><p>A tervek eltérhetnek. Az eltérést árak, kamatok, készletek, jövedelmek, adók és támogatások változása tünteti el. A közgazdaságtan érdekes része ezeknek a mechanizmusoknak a leírása.</p></div>
  <div class="tile t3"><strong>A különbséget a külföld finanszírozza</strong><p>Ha egy ország többet ruház be, mint amennyit megtakarít, a különbséget importtöbblet formájában kapja meg, és ezért cserébe a külföld követelést szerez vele szemben, vagy az ország a tartalékait éli fel.</p></div>
</div>

<details class="derive"><summary>Levezetés: az azonosságok egymás után</summary>
<p><b>Zárt gazdaság.</b> A megtermelt terméket vagy elfogyasztják, vagy beruházzák (a nem eladott termék készletnövekedésként beruházás): $Y = C + I$. A jövedelmet vagy elfogyasztják, vagy megtakarítják: $Y = C + S$. A kettőt kivonva:</p>
$$I = S$$
<p><b>Nyitott gazdaság.</b> A termelés és a hazai felhasználás közé ékelődik a külkereskedelem: a megtermelt termék egy része külföldre megy, és külföldi termék is kerül a hazai felhasználásba:</p>
$$Y - X + IM = C + I \quad\Longrightarrow\quad (Y - C) - I = X - IM \quad\Longrightarrow\quad S - I = X - IM$$
<p><b>A világ egésze.</b> Az egyetlen igazán zárt gazdaság a világgazdaság, ezért $I_W = S_W$. Két részre (belföld $H$, külföld $RoW$) bontva $I_H + I_{RoW} = S_H + S_{RoW}$, átrendezve:</p>
$$I_H - S_H = -(I_{RoW} - S_{RoW})$$
<p>Az egyik fél megtakarítási hiánya pontosan a másik fél többlete: ebből erednek a nemzetközi finanszírozási áramlások.</p>
<p><b>A pénzügyi oldal.</b> Ha a belföld többet ad el, mint amennyit vesz ($X > IM$), a különbséget valamilyen követelésben kapja meg: nő a külföldi eszközállománya ($\Delta FA$), csökken a külföldi tartozása ($\Delta FL$ negatív), vagy nő a devizatartaléka ($\Delta RES$):</p>
$$X - IM + \Delta FL = \Delta FA + \Delta RES \quad\Longrightarrow\quad X - IM = \Delta NFA + \Delta RES$$
<p>Végül a beruházás finanszírozása: $I = S - (X - IM) = S - (\Delta NFA + \Delta RES)$. A beruházást a hazai megtakarítás, a külföldi tartozás növekedése (vagy a külföldi eszközök csökkenése) és a tartalékok felélése fedezi.</p>
<p><b>Kitekintés: állammal.</b> Ha az államot külön kezeljük ($G$ kormányzati vásárlás, $T$ nettó adó), a magán-megtakarítás $Y - T - C$, az állami $T - G$, és az azonosság: $(S_p - I) + (T - G) = X - IM$. Ha a magánszektor egyenlege nem változik, a költségvetési hiány folyó fizetési mérleg hiánnyal jár: ez az <em>ikerdeficit</em> gondolata.</p>
</details>

<h3>A fejezet feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az azonosságok a megvalósult (ex post) értékekre vonatkoznak.</b> A $I = S$ és a $S - I = X - IM$ definíciókból következik, ezért nem mond semmit arról, mi okoz mit. Ha ezt elfelejtjük, könnyű hamis ok-okozati állításokat tenni („a megtakarítás növelése automatikusan beruházást hoz”).</p>
<p><b>2. Minden megtermelt terméket eladnak, vagy készletre veszik.</b> A nem eladott termék készletnövekedésként beruházásnak számít. Ez teszi lehetővé, hogy a termelés (GDP) mindig egyenlő legyen a felhasználással, és ez a csatorna egyben az egyik mechanizmus is, amely a terveket összhangba hozza.</p>
<p><b>3. A folyó fizetési mérleget a külkereskedelmi egyenleggel ($X - IM$) közelítjük.</b> A valóságban a határon átfolyó jövedelmek (külföldi tulajdonú cégek profitja, kamatok, külföldön dolgozók bére) és a transzferek (például uniós támogatások egy része) is ide tartoznak. Magyarországon ezek számottevőek: a külföldi tulajdonú cégek profitkivitele miatt a folyó fizetési mérleg rendszeresen rosszabb a kereskedelmi mérlegnél.</p>
<p><b>4. Az államot (az alapmodellben) nem különítjük el.</b> $S$ a nemzetgazdaság teljes megtakarítása, $C$ az összes fogyasztás. Az állam különválasztása (lásd a levezetés kitekintését) nem változtat a logikán, csak egy újabb szektort ad a számításhoz.</p>
<p><b>5. Egyetlen pénznemben, átértékelődés nélkül számolunk.</b> A valóságban a külföldi eszközök és tartozások állománya az árfolyam és az árfolyamok (részvény, kötvény) változásával is mozog, ezért az $NFA$ állományváltozása nem egyezik a tranzakciókkal. Az azonosság az áramlásokra (tranzakciókra) igaz.</p>
<p><b>6. Nincs mérési hiba.</b> A fizetési mérleg statisztikában a két oldal (folyó és pénzügyi) a mérés nehézségei miatt nem egyezik pontosan; a különbséget a „nettó hibák és kihagyások” sor tartalmazza. Elméletben ez nulla.</p>
</div>
</section>

<section class="sec" id="mk-zart">
<h2><span class="num">1</span>Zárt gazdaság: miért igaz mindig, hogy I = S?</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A termelés oldaláról</span>$$Y = C + I$$<p>A GDP-t eladják: vagy fogyasztásra, vagy beruházásra.</p></div>
  <div class="fcard"><span class="flabel">A jövedelem oldaláról</span>$$Y = C + S$$<p>A jövedelmet vagy elköltik, vagy megtakarítják.</p></div>
  <div class="fcard"><span class="flabel">Ebből</span>$$I = S$$<p>Egyszerű elszámolási azonosság... vagy mégsem?</p></div>
</div>
<p>Az azonosság utólag ($I^{ex\,post} = S^{ex\,post}$) mindig teljesül. Előre viszont a tervek eltérhetnek: $I^{ex\,ante} \gtreqless S^{ex\,ante}$. Az előadás mikroszintű példája: az időszak elején „X” pénzt akar megtakarítani, „Y” pedig autót akar gyártani és eladni. Ha X kevesebbet költ, Y autói a raktárban maradnak. Y nem tervezte, mégis „beruházott” (készletet halmozott fel), pontosan annyit, amennyit X nem költött el. Utólag tehát $I = S$, de Y ezt nem akarta: a következő időszakban kevesebbet gyárt, alacsonyabb árat kér, vagy hitelt vesz fel.</p>
<div class="tiles">
  <div class="tile t1"><strong>Léteznie kell mechanizmusoknak</strong><p>amelyek az ex ante egyensúlyhiányt ex post egyensúllyá alakítják. Az előadás felsorolása: marketing, pszichológia, árak, kamatlábak, adók, támogatások, és a termelés (jövedelem) változása.</p></div>
  <div class="tile t2"><strong>A klasszikus válasz: a kamat</strong><p>Ha többet akarnak megtakarítani, mint beruházni, a hitelek kamata csökken, ez olcsóbbá teszi a beruházást és kevésbé vonzóvá a megtakarítást, amíg a tervek nem egyeznek.</p></div>
  <div class="tile t3"><strong>Keynes válasza: a jövedelem</strong><p>Rövid távon a termelés alkalmazkodik: ha az eladások elmaradnak, a vállalatok kevesebbet termelnek, a jövedelmek csökkennek, és ezzel a megtakarítás is, amíg a tervezett megtakarítás nem egyezik a tervezett beruházással.</p></div>
</div>
<p>Az alábbi interaktív ábra Keynes mechanizmusát mutatja egy egyszerű modellel (ez a modell a tankönyvi Keynes-kereszt, a tárgy előadásán túlmutató szemléltetés). A háztartások fogyasztása a jövedelemtől függ: $C = c_0 + c_1 Y$, ahol $c_0$ az autonóm (jövedelemtől független) fogyasztás, $c_1$ pedig a fogyasztási határhajlandóság (minden plusz 1 Ft jövedelemből ennyit költenek el). A vállalatok $I$ beruházást terveznek. Ha a termelés $Y_0$, akkor a tervezett kereslet $C(Y_0) + I$; a különbség a nem tervezett készletváltozás.</p>
<div class="viz" id="viz-keynes"></div>
<div class="callout"><b>A takarékosság paradoxona:</b> csökkentsd a $c_0$ csúszkát (mindenki többet akar megtakarítani). Az egyensúlyi jövedelem csökken, de az egyensúlyi megtakarítás ugyanannyi marad, mint a tervezett beruházás. Az egyén számára észszerű döntés a közösség szintjén nem növeli a megtakarítást, csak a jövedelmet csökkenti.</div>
</section>

<section class="sec" id="mk-nyitott">
<h2><span class="num">2</span>A zárt gazdaságból a nyitott gazdaságba</h2>
<p>Egyetlen zárt gazdaságot ismerünk: a világgazdaságot. Ha egy országot a „világ többi részétől” elkülönítünk, a GDP definíciója nem változik, de a termelés és a végső felhasználás közé ékelődik a nemzetközi kereskedelem. A megtakarítás definíciója sem változik. Ezért a belföldi beruházás már nem kell, hogy egyenlő legyen a belföldi megtakarítással: a különbség a külföldtől jön, áruk formájában.</p>
<div class="deal" data-deal="world"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Termelés és felhasználás</span>$$Y = C + I + (X - IM)$$</div>
  <div class="fcard"><span class="flabel">Belső és külső egyenleg</span>$$S - I = X - IM$$</div>
  <div class="fcard"><span class="flabel">A világ két fele</span>$$I_H - S_H = -(I_{RoW} - S_{RoW})$$</div>
</div>
<p>A nyitott gazdaság finanszírozási egyenlege tehát kétféleképpen vezethető le: egyrészt a belföldi megtakarítás és beruházás különbségeként, másrészt a folyó nemzetközi pénzbeáramlások és -kiáramlások (export és import) különbségeként. A két megközelítésnek ugyanazt az eredményt kell adnia. Az előadás szerint a <b>fejlett gazdaságokra</b> jellemző, hogy $I &lt; S$ (megtakarításuk egy részét külföldön fektetik be), a <b>feltörekvő gazdaságokra</b>, hogy $I &gt; S$ (a felzárkózáshoz szükséges beruházáshoz külföldi megtakarítást használnak). A valóság vegyesebb: az Egyesült Államok fejlett, mégis tartósan hiányos, Kína feltörekvő, mégis többletes; ezt hívta Ben Bernanke 2005-ben „globális megtakarítási bőségnek”.</p>
<div class="viz" id="viz-open"></div>
</section>

<section class="sec" id="mk-finansz">
<h2><span class="num">3</span>A nemzetközi tranzakciók finanszírozása</h2>
<p>A nemzetgazdaság mérlege a fizikai tőkeállománytól ($K$) a külföldi eszközökig mindent tartalmaz. A termelés a tőkéből és a munkából ($L$) jön: $Y = F(K, L)$. A mérleg két oldala:</p>
<div class="tacc-grid" style="max-width:560px">
  <div class="tacc"><h5>Nyitott gazdaság mérlege</h5><div class="hd"><span>Eszközök</span><span>Források</span></div>
  <div class="cols"><div><div class="it"><span>Fizikai tőkeállomány</span><b>K</b></div><div class="it"><span>Külföldi eszközök</span><b>FA</b></div><div class="it"><span>Devizatartalék</span><b>RES</b></div></div>
  <div><div class="it"><span>Külföldi források</span><b>FL</b></div><div class="it"><span>Belső finanszírozás</span><b>(saját)</b></div></div></div></div>
</div>
<p>Kitérő: egy belföldi szereplő 1 euró értékű árut ad el külföldön. Mit kaphat érte? Az előadás négy lehetőséget sorol fel, és ezek bármilyen kombinációját:</p>
<div class="deal-grid" style="grid-template-columns:repeat(auto-fit,minmax(360px,1fr))">
  <div class="deal" data-deal="ex-pay"></div><div class="deal" data-deal="ex-prom"></div>
  <div class="deal" data-deal="ex-forg"></div><div class="deal" data-deal="ex-barter"></div>
</div>
<p>Mind a négy esetben teljesül, hogy $X - IM = \Delta FA - \Delta FL + \Delta RES$. Azonnali fizetésnél $1 - 0 = 0 - 0 + 1$; fizetési ígéretnél $1 - 0 = 1 - 0 + 0$; tartozás elengedésénél $1 - 0 = 0 - (-1) + 0$; barternél $1 - 1 = 0$. Próbáld ki a kombinációkat is:</p>
<div class="viz" id="viz-fin"></div>
<h3>A beruházás (a növekedés) finanszírozása</h3>
<p>A két azonosságot összekapcsolva: $I = S + \big(-(X - IM)\big) = S - (\Delta NFA + \Delta RES)$. A beruházást tehát háromféle forrás fedezheti: a hazai megtakarítás, a nettó külföldi tartozás növekedése (vagy a külföldi eszközök eladása), és a devizatartalék felélése. A nemzetgazdaság mérlegének változásában ez úgy jelenik meg, hogy az eszközoldalon nő a tőkeállomány ($+I$), a forrásoldalon a belső finanszírozás ($+S$), és a különbséget a külföldi pozíció zárja.</p>
<div class="viz" id="viz-bs"></div>
</section>

<section class="sec" id="mk-felt">
<h2><span class="num">4</span>Feltörekvő gazdaságok: a devizafinanszírozás technikája</h2>
<p>A feltörekvő gazdaságok mérlegének tipikus jellemzői az előadás szerint: <b>külső adósság</b> (a beruházás egy részét külföldi forrás fedezi), <b>devizaadósság</b> (a külföldi forrás devizában van), <b>nyitott devizapozíció</b> (valamelyik belső szektor devizában tartozik, de forintban van bevétele), és <b>banki közvetítés</b> (a külföldi forrás a hazai bankokon keresztül érkezik).</p>
<div class="tiles">
  <div class="tile t1"><strong>„Adósság” jogi és gazdasági értelemben</strong><p>A külföldi tulajdonosi tőke (például egy gyár megvásárlása) jogilag nem adósság, de gazdaságilag annak tekinthető: a befektetőnek hozamelvárása van, és ha nem teljesül, kivonul. A kivonulás jogi értelemben is csődhöz vezethet: csökken a fedezetek értéke, leértékelődik a hazai pénz, emelkednek a kamatok.</p></div>
  <div class="tile t2"><strong>A megtérülést devizában várják</strong><p>A nemzetközi befektetők devizában várják a hozamot, ezt a devizát a mérleg eszközoldalának kell megtermelnie. Ezért az új beruházásoknak exportra kell termelniük. A devizatartalék ezt csak átmenetileg, végső mentsvárként fedezheti; ha nincs, IMF- vagy világbanki hitel kell.</p></div>
  <div class="tile t3"><strong>Valakinél biztosan nyitott a pozíció</strong><p>Gazdaságstratégiai kérdés, ki viselje: az exportáló vállalatoknak természetes fedezetük van, a kockázat a spekulatív dealerekre is bízható. De nincs ingyen ebéd: a hazai és a devizakamat különbsége a várható árfolyamváltozást fejezi ki.</p></div>
</div>
<p>Kövessük lépésenként, hogyan finanszírozza egy hazai vállalat beruházását a nemzetközi bankrendszer. Ezt a technikát érdemes alaposan megérteni: így épült fel a 2000-es években Kelet-Közép-Európa devizaadóssága.</p>
<div class="deal" data-deal="em"></div>
<div class="viz" id="viz-em"></div>
<h3>Ki viselje az árfolyamkockázatot?</h3>
<p>A fenti láncban a belföldi bank forintban követel, devizában tartozik. Ha a forint leértékelődik, a tartozása forintban nő, a követelése nem: a különbséget a saját tőkéje viseli. A bank ezt a pozíciót nem hagyhatja nyitva, ezért vagy továbbadja valakinek, vagy fedezi. Az alábbi ábra négy lehetőséget hasonlít össze egy 100 egységes hitelen, ahol a bank saját tőkéje 10.</p>
<div class="viz" id="viz-fxrisk"></div>
<h3>A pénzügyi kockázatok kezelése három szinten</h3>
<div class="tiles">
  <div class="tile t1"><strong>Makroszint</strong><p>A beruházások exportkapacitásokat építsenek ki: a beáramló exportbevételek fedezik az adósságterhet, és természetes fedezetet adnak a devizakitettségre. Rövid távú likviditási gondok így is lehetnek, de egészséges szerkezet mellett ezek devizatartalékból, rendelkezésre álló hitelkeretekből, áthidaló kölcsönökből kezelhetők.</p></div>
  <div class="tile t2"><strong>A bankrendszer szintjén</strong><p>A lejárati eltérés (rövid forrás, hosszú hitel) bizonyos korlátok mellett természetes. Nyitott devizapozíció viszont nem maradhat: ezt származtatott termékekkel (devizaswap, határidős ügylet) kell kezelni. Rossz gyakorlat a devizakockázatot devizaalapú hitelekkel a magánszereplőkre terelni.</p></div>
  <div class="tile t3"><strong>Gazdaságpolitikai szinten</strong><p>Három kérdésben kell dönteni: fix vagy rugalmas árfolyam, szabad vagy korlátozott tőkeáramlás, független vagy nem független (például közös) monetáris politika. Ezek nem választhatók szabadon egymástól: ez a monetáris trilemma.</p></div>
</div>
</section>

<section class="sec" id="mk-paritas">
<h2><span class="num">5</span>Nincs ingyen ebéd: kamatparitás és devizahitel</h2>
<p>Miért volt vonzó a 2000-es években svájci frankban hitelt felvenni? Mert a frank kamata (2–3%) jóval alacsonyabb volt a forinténál (7–10%). Miért volt veszélyes? Mert a kamatkülönbség nem ajándék: a piac a várható árfolyamváltozást árazza bele. A <b>fedezetlen kamatparitás</b> szerint, ha a befektetők kockázatsemlegesek, a hazai ($i_H$) és a devizakamat ($i_F$) különbsége a hazai pénz várható leértékelődése:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fedezetlen kamatparitás</span>$$1 + i_H = (1 + i_F)\,\frac{E(e_{t+1})}{e_t} \quad\Longrightarrow\quad \delta^{*} = \frac{1 + i_H}{1 + i_F} - 1 \approx i_H - i_F$$</div>
  <div class="fcard"><span class="flabel">Fedezett kamatparitás (a határidős árfolyam)</span>$$F = e\,\frac{1 + i_H}{1 + i_F}$$<p>Itt $e$ az azonnali árfolyam (Ft/deviza), $F$ a határidős. Ez arbitrázs miatt mindig teljesül; lásd a Kifizetésfüggvények fejezet arbitrázs ábráját.</p></div>
</div>
<p>Ha a forint évente pontosan $\delta^{*}$-gal gyengül, a két hitel ugyanannyiba kerül. Ha kevésbé, a devizahitel olcsóbb; ha jobban (vagy egy hirtelen sokk éri), drágább. A devizahiteles ezt a kockázatot vállalta, sokszor anélkül, hogy tudta volna. A frank–forint árfolyam 2007-ben 160 Ft körül volt, a forintosításkor 256,47 Ft: nagyjából évi 6%-os leértékelődés, több, mint a kamatkülönbség. 2015. január 15-én pedig a svájci jegybank megszüntette a frank euróhoz kötött árfolyampadlóját, és a frank egyetlen nap alatt nagyot erősödött: a már forintosított magyar adósokat ez szerencsére nem érintette, más országok (például Lengyelország, Horvátország) frankadósait igen.</p>
<div class="viz" id="viz-carry"></div>
</section>

<section class="sec" id="mk-trilemma">
<h2><span class="num">6</span>A monetáris trilemma</h2>
<p>Három, egyenként vonzó cél:</p>
<div class="tiles">
  <div class="tile t1"><strong>Fix árfolyamrendszer</strong><p>Kiszámítható árfolyam a kereskedelemnek és a befektetéseknek. A gyakorlatban sávos rendszer, lehetőleg szűk mozgási tartománnyal. A jegybank piaci szereplőként menedzseli az árfolyamot: <em>direkt módon</em> devizatartalék adásvételével (intervenció), <em>indirekt módon</em> a kamatláb változtatásával.</p></div>
  <div class="tile t2"><strong>Szabad tőkeáramlás</strong><p>Teljes konvertibilitás: gazdasági céltól függetlenül a hazai pénz devizára váltható és vissza. Ez hozza a külföldi tőkét és a pénzügyi integrációt. Szabályozással korlátozható, de a nemzetközi szerződések (például az uniós tagság) korlátot jelentenek, és a tőkepiac nehezen regulázható.</p></div>
  <div class="tile t3"><strong>Független monetáris politika</strong><p>Cél- és eszközfüggetlenség, nem (csak) politikai értelemben: a jegybank a hazai helyzet (ma jellemzően az inflációs cél) szerint állíthatja be a kamatot, ami az operatív eszköze.</p></div>
</div>
<p><b>Mindhárom egyszerre nem valósítható meg, legfeljebb kettő.</b> Miért? Szabad tőkeáramlás mellett a befektetők oda viszik a pénzüket, ahol nagyobb a (várható árfolyamváltozással korrigált) hozam; ezért teljesül a kamatparitás: $i_H = i_F + \delta^{e}$. Ha az árfolyam hitelesen rögzített, a várható leértékelődés $\delta^{e} = 0$, így $i_H = i_F$: a hazai kamat nem térhet el a külföldi kamattól, vagyis nincs önálló monetáris politika. Ha mégis eltér, a tőke tömegesen ki- vagy beáramlik, és a jegybanknak korlátlan intervencióval kellene védenie az árfolyamot. Kiáramláskor a tartalék véges: előbb-utóbb elfogy (spekulatív támadás, például a font 1992-ben vagy a thai baht 1997-ben).</p>
<div class="viz" id="viz-tri"></div>
<h3>Hogyan zajlik egy devizapiaci intervenció?</h3>
<div class="deal" data-deal="interv"></div>
<ol class="steps">
  <li><span class="who">Jegybank</span><b>A sáv széle vagy a cél megsértése.</b> A forint a meghirdetett sáv gyengébb széléhez ér (vagy rögzített rendszerben eltér a paritástól). A jegybank előre közölt szabály szerint beavatkozik; sávos rendszerben a sáv szélén kötelező is.</li>
  <li><span class="who">Jegybank, árjegyző bankok</span><b>Ajánlatkérés.</b> A jegybank a devizapiaci partnereitől (kijelölt árjegyző bankoktól) árajánlatot kér, vagy maga tesz közzé árat, amelyen korlátlanul ad el devizát.</li>
  <li><span class="who">Felek</span><b>Az ügylet megkötése.</b> A jegybank eurót ad el, a bank forintot fizet érte. Az ügylet azonnali (spot) devizaügylet, a teljesítés jellemzően a kötés után két munkanappal (T+2) történik.</li>
  <li><span class="who">Elszámolás</span><b>Teljesítés.</b> A jegybank devizatartaléka csökken ($\Delta RES &lt; 0$); a bank jegybanki számlája (forint) megterhelődik, tehát a gazdaságból jegybankpénz tűnik el. A bank az eurót továbbadja ügyfeleinek, akik forintot akartak eladni.</li>
  <li><span class="who">Jegybank</span><b>Sterilizáció (ha kell).</b> A jegybankpénz csökkenése emelné a bankközi kamatot. Ha a jegybank ezt nem akarja, ellentétes műveletet köt (például a betéti eszközén keresztül több likviditást hagy a rendszerben), hogy a kamat a célszinten maradjon.</li>
  <li><span class="who">Jegybank</span><b>Közlés.</b> Sok jegybank utólag közli az intervenció méretét; ennek hitelessége maga is hat az árfolyamra.</li>
</ol>
<h3>Példák a három választásra</h3>
<table class="t"><tr><th>Választás</th><th>Lemond róla</th><th>Példák</th></tr>
<tr><td>Fix árfolyam + szabad tőkeáramlás</td><td>független monetáris politika</td><td>az euróövezet tagjai (egymással szemben); Bulgária, amely 1997-től valutatanácsot működtetett, és 2026. január 1-jétől az euróövezet tagja; Dánia (ERM II); Hongkong (valutatanács)</td></tr>
<tr><td>Független monetáris politika + szabad tőkeáramlás</td><td>fix árfolyam (lebeg)</td><td>Magyarország (2008 februárja óta lebegő forint, inflációs célkövetés), Csehország, Lengyelország, az Egyesült Államok, az Egyesült Királyság</td></tr>
<tr><td>Fix árfolyam + független monetáris politika</td><td>szabad tőkeáramlás</td><td>Kína (szabályozott árfolyam, tőkekorlátozások); történelmileg a Bretton Woods-i rendszer (1944–1971)</td></tr>
</table>
<p>A valóságban sok ország köztes megoldást választ: Magyarország 1995 és 2001 között csúszó leértékelést, 2001 és 2008 között ±15%-os sávot alkalmazott. Hélène Rey 2013-ban arra figyelmeztetett, hogy a globális pénzügyi ciklus miatt szabad tőkeáramlás mellett a lebegő árfolyam sem ad teljes függetlenséget: a trilemma a gyakorlatban „dilemmává” szűkülhet.</p>
</section>

<section class="sec" id="mk-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „Ha I = S mindig igaz, akkor a megtakarítás növelése automatikusan növeli a beruházást.”</b><p class="ok">✓ Az azonosság ex post igaz, és nem mond semmit az ok-okozatról. A megtakarítási szándék növekedése a jövedelmet is csökkentheti (takarékosság paradoxona).</p></div>
  <div class="bad"><b>✗ „A beruházás itt részvény- vagy kötvényvásárlás.”</b><p class="ok">✓ A makrogazdasági beruházás fizikai tőke és készletek bővítése. Az értékpapír-vásárlás a megtakarítás elhelyezése (portfóliódöntés).</p></div>
  <div class="bad"><b>✗ „A folyó fizetési mérleg hiánya azt jelenti, hogy az ország rosszul gazdálkodik.”</b><p class="ok">✓ Azt jelenti, hogy $I &gt; S$: a külföld finanszírozza a beruházás egy részét. Ez felzárkózó országban észszerű is lehet, ha a beruházás exportképes kapacitást épít.</p></div>
  <div class="bad"><b>✗ Előjelhiba: „X − IM &gt; 0 esetén nő a külföldi tartozás.”</b><p class="ok">✓ Exporttöbbletnél a belföld követelést szerez: nő az $FA$ vagy a $RES$, vagy csökken az $FL$.</p></div>
  <div class="bad"><b>✗ „A devizahitel olcsóbb, mert alacsonyabb a kamata.”</b><p class="ok">✓ A kamatkülönbség a várható leértékelődés ára. Fedezetlen pozícióban a teljes költség az árfolyam alakulásán múlik, és a kockázat nem szimmetrikus a háztartás számára.</p></div>
  <div class="bad"><b>✗ „A trilemma szerint egy cél megvalósítható, kettő nem.”</b><p class="ok">✓ Fordítva: kettő megvalósítható, a harmadikról le kell mondani.</p></div>
</div>
</section>

<section class="sec" id="mk-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy zárt gazdaságban a GDP 500, a fogyasztás 380, a tervezett beruházás 140. Mennyi a megtakarítás és a nem tervezett készletváltozás?</summary>
<div class="ans">$S = Y - C = 500 - 380 = 120$. A tervezett kereslet $C + I^{terv} = 380 + 140 = 520 &gt; 500$, tehát a vállalatok 20 egységgel <b>többet adtak el, mint amennyit termeltek</b>: a készleteik 20-szal csökkentek. A megvalósult beruházás $140 - 20 = 120 = S$. A következő időszakban várhatóan többet termelnek.</div></details>
<details><summary>Egy nyitott gazdaságban C = 70, I = 30, X = 50, IM = 60. Mennyi a GDP, a megtakarítás, és ki finanszírozza a beruházás egy részét?</summary>
<div class="ans">$Y = 70 + 30 + 50 - 60 = 90$, $S = 90 - 70 = 20$. $S - I = -10 = X - IM$: a beruházásból 10 egységet a külföld finanszíroz; ennyivel nő a nettó külföldi tartozás, vagy csökken a devizatartalék ($\Delta NFA + \Delta RES = -10$).</div></details>
<details><summary>Egy hazai cég 1 millió euró értékű árut exportál; a vevő a felét azonnal kifizeti, a másik felére fizetési ígéretet ad. Hogyan jelenik meg ez az azonosságban?</summary>
<div class="ans">$X = 1$, $IM = 0$, $\Delta RES = +0{,}5$ (ha a bankrendszer devizájaként számoljuk), $\Delta FA = +0{,}5$, $\Delta FL = 0$. Ellenőrzés: $1 - 0 = 0{,}5 - 0 + 0{,}5$.</div></details>
<details><summary>A feltörekvő gazdaság példájában miért van nyitott devizapozíciója a belföldi banknak, és hogyan zárhatja le?</summary>
<div class="ans">Mert forinthitelt nyújtott (forinteszköz), de a gép árát devizában kellett kifizetnie, és a tartalékát devizahitelből pótolta (devizaforrás). Lezárhatja devizaswappal vagy határidős devizavásárlással (a kockázat egy dealerre kerül, a költség a kamatkülönbség), vagy devizában hitelezhet egy exportáló cégnek, amelynek devizabevétele van. Rossz megoldás deviza alapú hitelt adni forintjövedelmű háztartásnak: az árfolyamkockázat hitelkockázatként tér vissza.</div></details>
<details><summary>A forintkamat 8%, a frankkamat 3%. Mekkora évi leértékelődésnél kerül ugyanannyiba a két hitel? Mi történik, ha a forint évi 6%-kal gyengül?</summary>
<div class="ans">$\delta^{*} = 1{,}08/1{,}03 - 1 = 4{,}85\%$. Évi 6%-os gyengülésnél a frankhitel drágább: 10 év alatt a forinthitel tartozása $1{,}08^{10} = 2{,}16$-szoros, a frankhitelé forintban $(1{,}03 \cdot 1{,}06)^{10} = 2{,}40$-szeres.</div></details>
<details><summary>Melyik célról mondott le Bulgária, Magyarország és Kína a trilemmában?</summary>
<div class="ans">Bulgária (valutatanács, majd euró): független monetáris politika. Magyarország (lebegő forint, inflációs célkövetés): rögzített árfolyam. Kína (szabályozott árfolyam, önálló kamatpolitika): szabad tőkeáramlás.</div></details>
<details><summary>Miért nem véd korlátlanul egy rögzített árfolyamot a jegybank, ha a hazai kamat alacsonyabb a külföldinél?</summary>
<div class="ans">Mert szabad tőkeáramlás mellett a befektetők kiviszik a pénzt a magasabb hozamú devizába, és ehhez devizát vesznek a jegybanktól. A devizatartalék véges, ezért ha a kamatkülönbség megmarad, a tartalék elfogy, és a rögzítést fel kell adni. A jegybank vagy emeli a kamatot (feladja a független politikát), vagy korlátozza a tőkét, vagy lebegtet.</div></details>
</div>
</section>
`;

  // ---------- 1. Keynes-kereszt ----------
  function vizKeynes(root) {
    const f = frame(root, 'Tervezett és megvalósult: Keynes-kereszt', 'Kék: a tervezett kereslet C(Y) + I. Szaggatott: a 45°-os egyenes, ahol a kereslet egyenlő a termeléssel. A pont az aktuális termelési szint.');
    const c0 = slider(f.ctr, { label: 'Autonóm fogyasztás c₀', min: 0, max: 120, step: 5, value: 40, format: n0 }, upd);
    const c1 = slider(f.ctr, { label: 'Fogyasztási határhajlandóság c₁', min: 0.5, max: 0.9, step: 0.01, value: 0.75, format: n2 }, upd);
    const I = slider(f.ctr, { label: 'Tervezett beruházás I', min: 0, max: 120, step: 5, value: 60, format: n0 }, upd);
    const Y0 = slider(f.ctr, { label: 'Aktuális termelés Y₀', min: 100, max: 800, step: 10, value: 300, format: n0 }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.out.before(bars);
    function upd() {
      const a = c0.value, b = c1.value, inv = I.value, y = Y0.value;
      const AE = Y => a + b * Y + inv, Ys = (a + inv) / (1 - b), C = a + b * y, S = y - C, inv_u = y - AE(y), Iex = inv + inv_u;
      const top = Math.max(800, Ys * 1.1);
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [0, top], label: 'Termelés, jövedelem Y', format: n0 },
        y: { domain: [0, top], label: 'Kereslet, termelés', format: n0 },
        legend: [{ label: 'Tervezett kereslet C + I', color: C1 }, { label: '45°: kereslet = termelés', color: MUTED }],
        series: [
          { type: 'line', data: [[0, 0], [top, top]], color: MUTED, width: 1.5, dash: '5 5', name: '45°' },
          { type: 'line', data: [[0, AE(0)], [top, AE(top)]], color: C1, width: 2.5, name: 'C + I' },
          { type: 'segment', from: [y, y], to: [y, AE(y)], color: inv_u >= 0 ? C2 : C3, width: 3 },
          { type: 'points', data: [[Ys, Ys]], color: C3, r: 6, name: 'Egyensúly' },
          { type: 'points', data: [[y, AE(y)]], color: C1, r: 6, name: 'Tervezett kereslet Y₀-nál' },
          { type: 'points', data: [[y, y]], color: C2, r: 5, name: 'Termelés Y₀' },
        ],
        labels: [{ x: Ys, y: Ys, text: `egyensúly: Y* = ${n0(Ys)}`, bold: true }, { x: y, y: (y + AE(y)) / 2, text: inv_u >= 0 ? `készlet +${n0(inv_u)}` : `készlet −${n0(-inv_u)}` }],
        tooltip: (p, s) => `<b>${s.name}</b><br>Y = ${n0(p[0])}<br>${n0(p[1])}`,
      });
      const mx = Math.max(10, Math.abs(S), inv, Math.abs(inv_u), Math.abs(Iex));
      bars.innerHTML = [['Tervezett megtakarítás S = Y₀ − C', S], ['Tervezett beruházás I', inv], ['Nem tervezett készletváltozás', inv_u], ['Megvalósult beruházás (ex post)', Iex]]
        .map(([l, v], k) => dbar(l, v, mx, sg(v), k === 3)).join('');
      f.out.innerHTML = `<span>Ex post: I = S = <b>${n0(Iex)}</b> ✓</span><span>Egyensúlyi jövedelem: <b>${n0(Ys)}</b></span><span>Multiplikátor 1/(1 − c₁) = <b>${n2(1 / (1 - b))}</b></span><span>${Math.abs(inv_u) < 0.5 ? 'A tervek egyeznek: ez az egyensúly.' : inv_u > 0 ? 'Halmozódik a készlet: a termelés csökkenni fog.' : 'Fogy a készlet: a termelés nőni fog.'}</span>`;
      explain(f.calc, null, [
        ['A háztartások fogyasztása az aktuális jövedelemnél:', String.raw`C = c_0 + c_1 Y_0 = ${F(a, 0)} + ${F(b)} \cdot ${F(y, 0)} = ${F(C, 1)}`],
        ['A megtakarítás a jövedelem el nem fogyasztott része (ez a háztartások terve):', String.raw`S = Y_0 - C = ${F(y, 0)} - ${F(C, 1)} = ${F(S, 1)}`],
        ['A tervezett kereslet (fogyasztás + tervezett beruházás) és a termelés különbsége a nem tervezett készletváltozás:', String.raw`Y_0 - (C + I) = ${F(y, 0)} - (${F(C, 1)} + ${F(inv, 0)}) = ${F(inv_u, 1)}`],
        ['A statisztika a készletváltozást is beruházásnak számítja, ezért utólag a beruházás pontosan a megtakarítással egyezik, akármekkora is a termelés:', String.raw`I^{ex\,post} = I + \Delta\text{készlet} = ${F(inv, 0)} + ${FP(inv_u, 1)} = ${F(Iex, 1)} = S`],
        ['Az egyensúly ott van, ahol a tervezett kereslet egyenlő a termeléssel; ott a készletek nem változnak, és a tervezett megtakarítás egyenlő a tervezett beruházással:', String.raw`Y^{*} = c_0 + c_1 Y^{*} + I \;\Rightarrow\; Y^{*} = \frac{c_0 + I}{1 - c_1} = \frac{${F(a, 0)} + ${F(inv, 0)}}{1 - ${F(b)}} = ${F(Ys, 1)}`],
        ['Az egyensúlyban a megtakarítás mindig a tervezett beruházással egyenlő, akármekkora \\(c_0\\): ezért nem nő a megtakarítás, ha mindenki takarékosabb lesz.', String.raw`S^{*} = Y^{*} - c_0 - c_1 Y^{*} = (1 - c_1)Y^{*} - c_0 = I = ${F(inv, 0)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Nyitott gazdaság ----------
  function vizOpen(root) {
    const f = frame(root, 'Belső és külső egyenleg', 'Állítsd be a felhasználás elemeit; a GDP és a megtakarítás ezekből adódik. Az előre beállított esetek szemléltető számok, nem tényleges adatok.');
    const PRE = [[55, 20, 50, 45], [60, 30, 40, 50], [60, 25, 45, 45]];
    const C = slider(f.ctr, { label: 'Fogyasztás C', min: 20, max: 120, step: 1, value: 60, format: n0 }, upd);
    const I = slider(f.ctr, { label: 'Beruházás I', min: 0, max: 60, step: 1, value: 30, format: n0 }, upd);
    const X = slider(f.ctr, { label: 'Export X', min: 0, max: 100, step: 1, value: 40, format: n0 }, upd);
    const IM = slider(f.ctr, { label: 'Import IM', min: 0, max: 100, step: 1, value: 50, format: n0 }, upd);
    modeButtons(f, ['Fejlett, többletes', 'Feltörekvő, hiányos', 'Kiegyensúlyozott'], k => { [C, I, X, IM].forEach((s, j) => { s.value = PRE[k][j]; }); upd(); }, 1);
    function upd() {
      const Y = C.value + I.value + X.value - IM.value, S = Y - C.value, gap = S - I.value, nx = X.value - IM.value;
      const mx = Math.max(10, Math.abs(S), I.value, Math.abs(gap));
      f.plot.innerHTML = `<div class="dbars">${[['GDP: Y = C + I + X − IM', Y], ['Megtakarítás S = Y − C', S], ['Beruházás I', I.value], ['Belső egyenleg S − I', gap], ['Külső egyenleg X − IM', nx], ['Külföld: S − I = IM − X', -nx]]
        .map(([l, v], k) => dbar(l, v, Math.max(mx, Math.abs(Y)), sg(v), k === 3 || k === 4)).join('')}</div>`;
      const verdict = Math.abs(gap) < 0.5 ? 'A belföld annyit takarít meg, amennyit beruház.' : gap > 0 ? `A belföld ${n0(gap)} egységgel többet takarít meg, mint amennyit beruház: ennyit fektet be külföldön (tőkeexportőr, fejlett mintázat).` : `A belföld ${n0(-gap)} egységgel többet ruház be, mint amennyit megtakarít: ezt a külföld finanszírozza (tőkeimportőr, feltörekvő mintázat).`;
      f.out.innerHTML = `<span>S − I = X − IM = <b>${sg(gap)}</b> ✓</span><span>${verdict}</span>`;
      explain(f.calc, null, [
        ['A GDP a felhasználási oldalról: amit megtermeltek, az vagy belföldi fogyasztás, vagy beruházás, vagy nettó export.', String.raw`Y = C + I + X - IM = ${F(C.value, 0)} + ${F(I.value, 0)} + ${F(X.value, 0)} - ${F(IM.value, 0)} = ${F(Y, 0)}`],
        ['A megtakarítás a jövedelem el nem fogyasztott része:', String.raw`S = Y - C = ${F(Y, 0)} - ${F(C.value, 0)} = ${F(S, 0)}`],
        ['A belső egyenleg a megtakarítás és a beruházás különbsége, a külső egyenleg az export és az import különbsége. A kettő definíció szerint egyenlő:', String.raw`S - I = ${F(S, 0)} - ${F(I.value, 0)} = ${F(gap, 0)} \qquad X - IM = ${F(X.value, 0)} - ${F(IM.value, 0)} = ${F(nx, 0)}`],
        ['A világ többi részének egyenlege ennek a tükörképe: amennyivel a belföld többet használ fel, mint amennyit termel, annyival a külföld kevesebbet.', String.raw`S_{RoW} - I_{RoW} = -(S_H - I_H) = ${F(-gap, 0)}`],
        ['Figyeld meg: ha csak az importot növeled, a GDP csökken (a hazai felhasználás egy részét külföld termeli), és vele a megtakarítás is; a beruházás változatlan, ezért nő a finanszírozási igény.', null],
      ]);
    }
    upd();
  }

  // ---------- 3a. 1 euró export ellenértéke ----------
  function vizFin(root) {
    const f = frame(root, 'Mit kap a belföld az exportért?', 'A belföldi exportőr 1 euró értékű árut ad el. Válaszd ki az ellenszolgáltatást; az azonosság mindig teljesül.');
    const OPT = [
      { n: 'Azonnali fizetés', X: 1, IM: 0, FA: 0, FL: 0, RES: 1, d: 'A vevő euróval fizet; az euró a belföldi bankrendszerhez kerül (a statisztikában a devizatartalék vagy a bankok devizaeszköze nő).' },
      { n: 'Fizetési ígéret', X: 1, IM: 0, FA: 1, FL: 0, RES: 0, d: 'A vevő később fizet (szállítói hitel, váltó). A belföldnek követelése keletkezik a külfölddel szemben: nő a külföldi eszközállománya.' },
      { n: 'Tartozás elengedése', X: 1, IM: 0, FA: 0, FL: -1, RES: 0, d: 'A belföld tartozott a vevőnek; a vevő az áru fejében elengedi a tartozást. A belföld külföldi tartozása csökken.' },
      { n: 'Természetben', X: 1, IM: 1, FA: 0, FL: 0, RES: 0, d: 'A vevő más áruval fizet (barter). Ez egyben import is, ezért a külkereskedelmi egyenleg nulla, pénzügyi követelés nem keletkezik.' },
      { n: 'Kombináció', X: 1, IM: 0.1, FA: 0.3, FL: -0.2, RES: 0.4, d: 'A valóságban a fentiek keverednek: itt 0,4 euró készpénz, 0,3 euró fizetési ígéret, 0,2 euró tartozás-elengedés és 0,1 euró áru.' },
    ];
    let k = 0;
    modeButtons(f, OPT.map(o => o.n), i => { k = i; upd(); });
    function upd() {
      const o = OPT[k], lhs = o.X - o.IM, rhs = o.FA - o.FL + o.RES;
      f.plot.innerHTML = `<div class="steptext"><b>${o.n}.</b> ${o.d}</div><div class="dbars">${[['Export X', o.X], ['Import IM', -o.IM], ['ΔFA (külföldi eszköz)', o.FA], ['ΔFL (külföldi tartozás)', o.FL], ['ΔRES (devizatartalék)', o.RES], ['X − IM', lhs]]
        .map(([l, v], j) => dbar(l, v, 1, sg(v), j === 5)).join('')}</div>`;
      f.out.innerHTML = `<span>X − IM = <b>${sg(lhs)}</b></span><span>ΔFA − ΔFL + ΔRES = <b>${sg(rhs)}</b></span><span>${Math.abs(lhs - rhs) < 1e-9 ? 'Egyenlő ✓' : '!'}</span>`;
      explain(f.calc, null, [
        ['A bal oldal az áruforgalom: mennyivel adott el többet a belföld, mint amennyit vett.', String.raw`X - IM = ${Fd(o.X)} - ${Fd(o.IM)} = ${Fd(Math.round(lhs * 10) / 10)}`],
        ['A jobb oldal a pénzügyi ellenérték: a külföldi eszközök növekedése, mínusz a külföldi tartozás növekedése, plusz a tartalék növekedése. A tartozás csökkenése (\\(\\Delta FL < 0\\)) pluszként jelenik meg.', String.raw`\Delta FA - \Delta FL + \Delta RES = ${Fd(o.FA)} - ${FPd(o.FL)} + ${Fd(o.RES)} = ${Fd(Math.round(rhs * 10) / 10)}`],
        ['A kettő mindig egyenlő, mert minden áru ellenértékét valamilyen formában megkapják. Ebből következik, hogy egy exporttöbbletes ország szükségképpen külföldi követelést halmoz fel (vagy tartozást fizet vissza), egy importtöbbletes pedig eladósodik vagy tartalékot él fel.', null],
      ]);
    }
    upd();
  }

  // ---------- 3b. A nemzetgazdaság mérlegének változása ----------
  function vizBS(root) {
    const f = frame(root, 'A beruházás finanszírozása a nemzetgazdaság mérlegében', 'A ΔFL (külföldi tartozás változása) az azonosságból adódik: amit a hazai megtakarítás nem fedez, azt külföldi forrás zárja.');
    const S = slider(f.ctr, { label: 'Hazai megtakarítás S', min: 0, max: 60, step: 1, value: 20, format: n0 }, upd);
    const I = slider(f.ctr, { label: 'Beruházás I', min: 0, max: 60, step: 1, value: 30, format: n0 }, upd);
    const RES = slider(f.ctr, { label: 'Tartalékváltozás ΔRES', min: -20, max: 20, step: 1, value: 2, format: n0 }, upd);
    const FA = slider(f.ctr, { label: 'Külföldi eszközvásárlás ΔFA', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const s = S.value, i = I.value, r = RES.value, fa = FA.value, fl = fa + r - (s - i), nfa = fa - fl;
      const it = (l, v) => `<div class="it${v !== 0 ? ' chg' : ' zero'}"><span>${l}</span><b>${sg(v) || '0'}</b></div>`;
      const mx = Math.max(10, Math.abs(s - i), Math.abs(nfa), Math.abs(r));
      f.plot.innerHTML = `<div class="split"><div class="tacc-grid"><div class="tacc"><h5>A nemzetgazdaság mérlegének változása</h5><div class="hd"><span>Eszközök</span><span>Források</span></div>
        <div class="cols"><div>${it('Tőkeállomány (+I)', i)}${it('Külföldi eszköz ΔFA', fa)}${it('Devizatartalék ΔRES', r)}</div><div>${it('Külföldi forrás ΔFL', fl)}${it('Belső finanszírozás (+S)', s)}</div></div>
        <div class="sum"><span>${sg(i + fa + r) || '0'}</span><span>${sg(fl + s) || '0'}</span></div></div></div>
        <div class="dbars">${[['Belső egyenleg S − I', s - i], ['ΔNFA = ΔFA − ΔFL', nfa], ['ΔRES', r], ['ΔNFA + ΔRES (= X − IM)', nfa + r]].map(([l, v], k) => dbar(l, v, mx, sg(v) || '0', k === 3)).join('')}</div></div>`;
      f.out.innerHTML = `<span>Szükséges külföldi forrás: ΔFL = <b>${sg(fl) || '0'}</b>${fl < 0 ? ' (a belföld törleszt)' : ''}</span><span>${i > s ? `A beruházás ${n0(i - s)} egységét a külföld finanszírozza.` : i < s ? `A belföld ${n0(s - i)} egységgel finanszírozza a külföldet.` : 'A beruházást teljesen a hazai megtakarítás fedezi.'}</span>`;
      explain(f.calc, null, [
        ['A mérleg eszközoldalán nő a tőkeállomány a beruházással, a külföldi eszközök \\(\\Delta FA\\)-val és a tartalék \\(\\Delta RES\\)-sel; a forrásoldalon nő a belső finanszírozás a megtakarítással. Ami hiányzik, az a külföldi forrás:', String.raw`\Delta FL = I + \Delta FA + \Delta RES - S = ${F(i, 0)} + ${F(fa, 0)} + ${FP(r, 0)} - ${F(s, 0)} = ${F(fl, 0)}`],
        ['A nettó külföldi eszközállomány változása:', String.raw`\Delta NFA = \Delta FA - \Delta FL = ${F(fa, 0)} - ${FP(fl, 0)} = ${F(nfa, 0)}`],
        ['Ellenőrzés az azonossággal: a belső egyenleg egyenlő a külső egyenleg pénzügyi oldalával.', String.raw`S - I = ${F(s - i, 0)} \qquad \Delta NFA + \Delta RES = ${FP(nfa, 0)} + ${FP(r, 0)} = ${F(nfa + r, 0)}`],
        ['A beruházás finanszírozási képlete ugyanezt mondja más sorrendben:', String.raw`I = S - (\Delta NFA + \Delta RES) = ${F(s, 0)} - (${F(nfa + r, 0)}) = ${F(i, 0)}`],
        ['Ha a tartalékot növeled (például a jegybank devizát vásárol), ugyanakkora beruházáshoz több külföldi forrás kell: a tartalékfelhalmozásnak ára van.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Feltörekvő gazdaság: T-számlák ----------
  const EM_ENT = [
    { id: 'VH', name: 'Belföldi vállalat', cls: '', A: { 'Pénz (forintbetét)': 0, 'Gép (beruházás)': 0, 'Egyéb eszköz': 20 }, L: { 'Hitel (Ft)': 0, 'Saját tőke': 20 } },
    { id: 'BB', name: 'Belföldi bank', cls: 'bank', A: { 'Devizatartalék': 30, 'Hitel (Ft)': 0, 'Egyéb forinteszköz': 70 }, L: { 'Betét (Ft)': 0, 'Adósság (deviza)': 0, 'Régi devizaforrás': 30, 'Forintforrás': 60, 'Saját tőke': 10 } },
    { id: 'NB', name: 'Nemzetközi bank', cls: 'cb', A: { 'Devizalikviditás': 50, 'Követelés (deviza)': 0 }, L: { 'Devizaszámla (KV)': 0, 'Egyéb forrás': 50 } },
    { id: 'KV', name: 'Külföldi gépgyártó', cls: '', A: { 'Áru (gép)': 50, 'Devizaszámla': 0 }, L: { 'Saját tőke': 50 } },
  ];
  const EM_STEPS = [
    { t: 'Kiinduló helyzet', d: 'A belföldi bank devizatartaléka 30, ezt korábbi devizaforrásból finanszírozta, ezért a nettó devizapozíciója nulla. A külföldi gyártónak 50 egységnyi gépe van.', m: [] },
    { t: '1. A belföldi bank 20 egység forinthitelt nyújt a vállalatnak', d: 'Pénzteremtés: a hitel és a betét egyszerre keletkezik (lásd a Pénz, bank fejezetet). A vállalatnak most forintja van, de gépet külföldről akar venni.',
      m: [['VH', 'A', 'Pénz (forintbetét)', 20], ['VH', 'L', 'Hitel (Ft)', 20], ['BB', 'A', 'Hitel (Ft)', 20], ['BB', 'L', 'Betét (Ft)', 20]] },
    { t: '2. A vállalat megveszi a gépet, a bank devizában fizet', d: 'A vállalat forintbetétje csökken, a gép az eszközei közé kerül (import és beruházás). A bank a forintot devizára váltja: a saját devizatartalékából fizet a gyártó nemzetközi bankjának. A gyártó gépe elfogy, devizaszámlája nő.',
      m: [['VH', 'A', 'Pénz (forintbetét)', -20], ['VH', 'A', 'Gép (beruházás)', 20], ['BB', 'L', 'Betét (Ft)', -20], ['BB', 'A', 'Devizatartalék', -20],
        ['NB', 'A', 'Devizalikviditás', 20], ['NB', 'L', 'Devizaszámla (KV)', 20], ['KV', 'A', 'Áru (gép)', -20], ['KV', 'A', 'Devizaszámla', 20]] },
    { t: '3. A belföldi bank devizahitelből pótolja a tartalékát', d: 'A bank tartaléka 10-re csökkent, ami kevés a további kifizetésekhez. A nemzetközi banktól 20 egység devizahitelt vesz fel. A tartalék helyreállt, de a bank forintban követel és devizában tartozik.',
      m: [['BB', 'A', 'Devizatartalék', 20], ['BB', 'L', 'Adósság (deviza)', 20], ['NB', 'A', 'Követelés (deviza)', 20], ['NB', 'A', 'Devizalikviditás', -20]] },
  ];
  function vizEM(root) {
    const f = frame(root, 'Négy mérleg lépésenként: honnan jön a gép ára?', 'A kiemelt tételek az adott lépésben változtak. Alul a belföldi bank nettó devizapozíciója: devizaeszközök mínusz devizaforrások.');
    let k = 0;
    const nav = document.createElement('div'); nav.className = 'stepnav';
    const prev = document.createElement('button'); prev.className = 'btn'; prev.textContent = '◀ Előző';
    const next = document.createElement('button'); next.className = 'btn on'; next.textContent = 'Következő ▶';
    const lab = document.createElement('span'); lab.className = 'st-t';
    nav.append(prev, next, lab); f.ctr.appendChild(nav);
    prev.addEventListener('click', () => { if (k > 0) { k--; upd(); } }); next.addEventListener('click', () => { if (k < EM_STEPS.length - 1) { k++; upd(); } });
    const sum = o => Object.values(o).reduce((a, v) => a + v, 0);
    function state(upto) {
      const st = EM_ENT.map(e => ({ ...e, A: { ...e.A }, L: { ...e.L } }));
      for (let i = 1; i <= upto; i++) EM_STEPS[i].m.forEach(([id, side, item, v]) => { st.find(e => e.id === id)[side][item] += v; });
      return st;
    }
    function upd() {
      const st = state(k), chg = new Set(EM_STEPS[k].m.map(([id, side, item]) => id + side + item));
      const col = (e, side) => Object.entries(e[side]).map(([it, v]) => `<div class="it${chg.has(e.id + side + it) ? ' chg' : ''}${v === 0 && !chg.has(e.id + side + it) ? ' zero' : ''}"><span>${it}</span><b>${v}</b></div>`).join('');
      f.plot.innerHTML = `<div class="steptext"><b>${EM_STEPS[k].t}.</b> ${EM_STEPS[k].d}</div><div class="tacc-grid">${st.map(e => `<div class="tacc ${e.cls}"><h5>${e.name}</h5><div class="hd"><span>Eszközök</span><span>Források</span></div><div class="cols"><div>${col(e, 'A')}</div><div>${col(e, 'L')}</div></div><div class="sum"><span>${sum(e.A)}</span><span>${sum(e.L)}</span></div></div>`).join('')}</div>`;
      const B = st[1], pos = B.A['Devizatartalék'] - B.L['Adósság (deviza)'] - B.L['Régi devizaforrás'];
      lab.textContent = `${k}. / ${EM_STEPS.length - 1}. lépés`;
      f.out.innerHTML = `<span>A bank nettó devizapozíciója: <b>${pos === 0 ? '0' : sg(pos)}</b>${pos < 0 ? ' (rövid: a forint gyengülése veszteség)' : ''}</span><span>${st.every(e => sum(e.A) === sum(e.L)) ? 'Minden mérleg egyensúlyban ✓' : 'Valamelyik mérleg nincs egyensúlyban!'}</span>`;
      const fmt = v => (v > 0 ? '+' : '−') + Math.abs(v);
      const byEnt = {}; EM_STEPS[k].m.forEach(([id, side, item, v]) => { (byEnt[id] = byEnt[id] || []).push(`${item} ${fmt(v)} (${side === 'A' ? 'eszköz' : 'forrás'})`); });
      explain(f.calc, 'A lépés könyvelési tételei', k === 0 ? [['Lépj a „Következő” gombbal az első tranzakcióra.', null]] :
        Object.entries(byEnt).map(([id, l]) => [`<b>${EM_ENT.find(e => e.id === id).name}:</b> ${l.join('; ')}`, null]).concat(k === EM_STEPS.length - 1 ? [
          ['<b>Eredmény.</b> A vállalatnak gépe és forinthitele van; a belföldi banknak forinthitele (eszköz) és devizaadóssága (forrás); a nemzetközi banknak devizakövetelése és a gyártó devizabetétje; a gyártó gépet adott el devizáért. Makroszinten: a beruházás (+20) importból valósult meg, és külföldi tartozás (ΔFL = +20) finanszírozza, pontosan ahogy az \\(I = S - (\\Delta NFA + \\Delta RES)\\) mondja.', null],
          [`<b>Kockázatok.</b> Hitelkockázat (a vállalat nem fizet), likviditási kockázat (a devizahitel lejár, és nem újítják meg), árfolyamkockázat (a bank nettó devizapozíciója ${sg(pos)}).`, null]] : []));
      prev.disabled = k === 0; next.disabled = k === EM_STEPS.length - 1;
    }
    upd();
  }

  // ---------- 4b. Ki viseli az árfolyamkockázatot? ----------
  function vizFX(root) {
    const f = frame(root, 'Ki veszít, ha a forint gyengül?', '100 egység hitel, a bank saját tőkéje 10. A görbék azt mutatják, mekkora forintveszteség kit ér, a leértékelődés függvényében.');
    const d = slider(f.ctr, { label: 'A forint leértékelődése', min: -0.2, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Fedezés éves költsége (kamatkülönbség)', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const ds = (lo, hi) => Array.from({ length: 41 }, (_, i) => lo + i * (hi - lo) / 40);
    function upd() {
      const D = d.value, xs = ds(-0.2, 0.6), E0 = 10, burden0 = 0.3;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [-0.2, 0.6], label: 'A forint leértékelődése a hitel felvétele óta', format: p0 },
        y: { domain: [-25, 65], label: 'Veszteség (egység, 100-as hitelen)', format: n0 },
        legend: [{ label: 'Nyitott banki pozíció: a bank veszít', color: C2 }, { label: 'Devizahitel forintjövedelmű adósnak', color: C4 }, { label: 'Fedezett pozíció (swap)', color: C1 }, { label: 'Devizahitel exportőrnek', color: C3 }],
        series: [
          { type: 'area', data: [[-0.2, E0], [0.6, E0]], base: 65, color: C2, opacity: 0.08 },
          { type: 'line', data: xs.map(x => [x, 100 * x]), color: C2, width: 2.5, name: 'Bank (nyitott pozíció)' },
          { type: 'line', data: xs.map(x => [x, 100 * x + 0.6]), color: C4, width: 2.5, dash: '7 4', name: 'Adós (devizahitel)' },
          { type: 'line', data: xs.map(x => [x, 100 * h.value]), color: C1, width: 2.5, name: 'Fedezett (swap)' },
          { type: 'line', data: xs.map(x => [x, 0]), color: C3, width: 2.5, name: 'Exportőr' },
          { type: 'hline', value: E0, color: C2, dash: '3 3' },
          { type: 'vline', value: D, color: MUTED },
          { type: 'points', data: [[D, 100 * D]], color: C2, r: 6, name: 'Most' },
        ],
        labels: [{ x: 0.42, y: E0, text: 'a bank saját tőkéje (10)', dy: -8 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>leértékelődés ${p0(p[0])}<br>veszteség ${n1(p[1])}`,
      });
      const bankLeft = E0 - 100 * D, burden = burden0 * (1 + D);
      f.out.innerHTML = `<span>Nyitott pozíciónál a bank tőkéje: <b>${n1(bankLeft)}</b>${bankLeft < 0 ? ' — fizetésképtelen!' : ''}</span><span>Devizaadós törlesztése a jövedelméhez: <b>${p0(burden)}</b> (eredetileg 30%)</span><span>Fedezés költsége: <b>${n1(100 * h.value)}</b>/év</span>`;
      explain(f.calc, null, [
        ['<b>Nyitott banki pozíció.</b> A bank forinthitele 100 marad, a devizaadóssága forintban \\(100(1 + d)\\) lesz, ahol \\(d\\) a leértékelődés mértéke. A veszteség a saját tőkét csökkenti:', String.raw`\text{veszteség} = 100\,d = 100 \cdot ${F(D)} = ${F(100 * D, 1)} \qquad \text{tőke} = 10 - ${F(100 * D, 1)} = ${F(bankLeft, 1)}`],
        ['<b>Devizahitel forintjövedelmű adósnak</b> (a görbe a jobb láthatóságért kissé eltolva). A bank pozíciója zárt, de a veszteség az adóshoz kerül: tartozása forintban ugyanígy \\(100\\,d\\)-vel nő, a jövedelme nem. Ha a törlesztés eredetileg a jövedelme 30%-a volt:', String.raw`0{,}30 \cdot (1 + d) = 0{,}30 \cdot ${F(1 + D)} = ${Pc(burden, 0)}`],
        ['Ha az adós ezt nem bírja, nem fizet: az árfolyamkockázatból <b>hitelkockázat</b> lesz, és a veszteség visszatér a bankhoz. Ezért nevezte az előadás rossz gyakorlatnak.', null],
        ['<b>Fedezett pozíció.</b> A bank devizaswappal vagy határidős ügylettel előre rögzíti az árfolyamot. Akármi történik, a költsége az éves kamatkülönbség (fedezett kamatparitás):', String.raw`100 \cdot (i_H - i_F) \approx 100 \cdot ${F(h.value, 3)} = ${F(100 * h.value, 1)} \text{ egység évente}`],
        ['<b>Devizahitel exportőrnek.</b> A vállalat bevétele devizában van: ha a forint gyengül, a tartozása forintban nő, de a bevétele is ugyanannyival. Természetes fedezet, nettó veszteség nincs (amíg az export megmarad).', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Kamatparitás: forint- vagy devizahitel ----------
  function vizCarry(root) {
    const f = frame(root, 'Forinthitel vagy devizahitel?', 'Egyetlen 100 egységes hitel, amelyet a futamidő végén egy összegben fizetnek vissza (a kamatok tőkésednek). A devizahitel tartozása forintban, az árfolyammal átszámolva.');
    const iH = slider(f.ctr, { label: 'Forintkamat i_H', min: 0, max: 0.15, step: 0.0025, value: 0.08, format: p2 }, upd);
    const iF = slider(f.ctr, { label: 'Devizakamat i_F', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const dl = slider(f.ctr, { label: 'A forint éves leértékelődése δ', min: -0.05, max: 0.15, step: 0.0025, value: 0.03, format: p2 }, upd);
    const T = slider(f.ctr, { label: 'Futamidő (év)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    let shock = false;
    const sb = document.createElement('button'); sb.className = 'btn'; sb.textContent = 'Egyszeri +20%-os árfolyamsokk az 5. évben';
    sb.addEventListener('click', () => { shock = !shock; sb.classList.toggle('on', shock); upd(); });
    const box = document.createElement('div'); box.className = 'controls'; box.appendChild(sb);
    const be = document.createElement('button'); be.className = 'btn'; be.textContent = 'δ = δ* (paritás teljesül)';
    be.addEventListener('click', () => { dl.value = Math.round(((1 + iH.value) / (1 + iF.value) - 1) / 0.0025) * 0.0025; upd(); });
    const hist = document.createElement('button'); hist.className = 'btn'; hist.textContent = 'A 2007–2014-es frank, nagyságrendileg';
    hist.addEventListener('click', () => { iH.value = 0.08; iF.value = 0.03; dl.value = 0.0675; T.value = 7; shock = false; sb.classList.remove('on'); upd(); });
    box.append(be, hist); f.ctr.after(box);
    function upd() {
      const N = T.value, ts = Array.from({ length: N * 4 + 1 }, (_, i) => i / 4);
      const sh = t => (shock && t >= 5 ? 1.2 : 1);
      const dom = t => 100 * Math.pow(1 + iH.value, t), fx = t => 100 * Math.pow(1 + iF.value, t) * Math.pow(1 + dl.value, t) * sh(t);
      const bes = (1 + iH.value) / (1 + iF.value) - 1, DT = dom(N), FT = fx(N);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, N], label: 'Év', format: n0 },
        y: { domain: [90, Math.max(DT, FT) * 1.08], label: 'Tartozás forintban', format: n0 },
        legend: [{ label: 'Forinthitel', color: C1 }, { label: 'Devizahitel forintban', color: C2 }],
        series: [{ type: 'line', data: ts.map(t => [t, dom(t)]), color: C1, width: 2.5, name: 'Forinthitel' }, { type: 'line', data: ts.map(t => [t, fx(t)]), color: C2, width: 2.5, name: 'Devizahitel' },
          { type: 'points', data: [[N, DT]], color: C1, r: 5, name: 'Forinthitel a végén' }, { type: 'points', data: [[N, FT]], color: C2, r: 5, name: 'Devizahitel a végén' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n1(p[0])}. év<br>${n1(p[1])}`,
      });
      f.out.innerHTML = `<span>Megtérülő leértékelődés δ* = <b>${p2(bes)}</b>/év</span><span>A végén: forint <b>${n1(DT)}</b>, deviza <b>${n1(FT)}</b></span><span>${Math.abs(FT - DT) < 0.05 ? 'Ugyanannyi.' : FT < DT ? `A devizahitel ${n1(DT - FT)}-vel olcsóbb.` : `A devizahitel ${n1(FT - DT)}-vel drágább.`}</span>`;
      explain(f.calc, null, [
        ['A forinthitel tartozása a futamidő végén (kamatos kamattal):', String.raw`100\,(1 + i_H)^{T} = 100 \cdot ${F(1 + iH.value, 4)}^{${N}} = ${F(DT, 1)}`],
        ['A devizahitel devizában ugyanígy nő, de forintban az árfolyammal is szorozni kell; az árfolyam évente \\((1 + \\delta)\\)-szorosára nő' + (shock ? ', az 5. évtől egy egyszeri 1,2-es szorzóval' : '') + ':', String.raw`100\,(1 + i_F)^{T}(1 + \delta)^{T}${shock && N >= 5 ? String.raw`\cdot 1{,}2` : ''} = 100 \cdot ${F(1 + iF.value, 4)}^{${N}} \cdot ${F(1 + dl.value, 4)}^{${N}}${shock && N >= 5 ? String.raw`\cdot 1{,}2` : ''} = ${F(FT, 1)}`],
        ['A két hitel akkor kerül ugyanannyiba, ha évente \\((1+i_H) = (1+i_F)(1+\\delta)\\). Ebből a megtérülő leértékelődés, amit a fedezetlen kamatparitás a piac várakozásaként értelmez:', String.raw`\delta^{*} = \frac{1 + i_H}{1 + i_F} - 1 = \frac{${F(1 + iH.value, 4)}}{${F(1 + iF.value, 4)}} - 1 = ${Pc(bes)} \approx i_H - i_F = ${Pc(iH.value - iF.value)}`],
        ['A devizaadós valójában arra fogadott, hogy a forint a kamatkülönbségnél kevésbé gyengül. Átlagosan ez nem nyerő fogadás, és a kockázat nem szimmetrikus: a háztartás bevétele forintban van, egy nagy leértékelődés fizetésképtelenné teheti, egy nagy erősödés pedig csak kis nyereséget hoz.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Trilemma ----------
  function vizTri(root) {
    const f = frame(root, 'Válassz kettőt!', 'A háromszög oldalai a megvalósítható párok. Az ábra egy egyszerű kamatparitásos modellt mutat: mi történik, ha a hazai kamat eltér a külföldi kamattól.');
    const REG = [
      { n: 'Fix árfolyam + szabad tőke', side: [1, 2], lost: 0, ex: 'Euróövezet, Bulgária, Dánia, Hongkong',
        txt: 'Lemond a független monetáris politikáról. A kamat a külföldi kamathoz kötött; ha eltér, a tőke ki- vagy beáramlik, és a jegybank tartalékból (vagy tartalékba) intervenciózik.' },
      { n: 'Független politika + szabad tőke', side: [0, 2], lost: 1, ex: 'Magyarország, Csehország, Lengyelország, USA',
        txt: 'Lemond a rögzített árfolyamról. A kamatkülönbséget az árfolyam egyenlíti ki: magasabb hazai kamatnál a forint azonnal felértékelődik, utána a kamatkülönbség ütemében gyengül, így a várható hozam azonos.' },
      { n: 'Fix árfolyam + független politika', side: [0, 1], lost: 2, ex: 'Kína; Bretton Woods (1944–1971)',
        txt: 'Lemond a szabad tőkeáramlásról. A kamatkülönbség megmaradhat, mert a befektetők nem vihetik ki (be) szabadon a pénzt; ára a pénzügyi elszigeteltség és a kijátszási kísérletek.' },
    ];
    let k = 0;
    modeButtons(f, REG.map(r => r.n), i => { k = i; upd(); });
    const dif = slider(f.ctr, { label: 'Kamatkülönbség i_H − i_F (százalékpont/időszak)', min: -4, max: 4, step: 0.5, value: -2, format: v => (v > 0 ? '+' : '') + n1(v) }, upd);
    f.plot.innerHTML = '<div class="trigrid"><div class="tri"></div><div class="tri-chart"></div></div>';
    const triEl = f.plot.querySelector('.tri'), chartEl = f.plot.querySelector('.tri-chart');
    const P = [[210, 44, 'Független', 'monetáris politika'], [70, 262, 'Fix', 'árfolyam'], [350, 262, 'Szabad', 'tőkeáramlás']];
    function tri() {
      const r = REG[k], on = (a, b) => (r.side.includes(a) && r.side.includes(b));
      const edges = [[0, 1], [1, 2], [0, 2]].map(([a, b]) => (on(a, b) ? `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="var(--series-1)" stroke-opacity="0.25" stroke-width="16" stroke-linecap="round"/>` : '')
        + `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${on(a, b) ? 'var(--series-1)' : 'var(--border)'}" stroke-width="${on(a, b) ? 6 : 2}" stroke-linecap="round"/>`).join('');
      const nodes = P.map(([x, y, l1, l2], i) => {
        const lost = i === r.lost;
        return `<g opacity="${lost ? 0.45 : 1}"><circle cx="${x}" cy="${y}" r="15" fill="${lost ? 'var(--surface-2)' : 'var(--series-1)'}" stroke="var(--surface-1)" stroke-width="3"/>${lost ? `<path d="M${x - 8} ${y - 8} L${x + 8} ${y + 8} M${x + 8} ${y - 8} L${x - 8} ${y + 8}" stroke="var(--series-2)" stroke-width="3"/>` : ''}
          <text x="${x}" y="${i === 0 ? y - 26 : y + 36}" text-anchor="middle" class="tri-l">${l1}</text><text x="${x}" y="${i === 0 ? y - 10 : y + 52}" text-anchor="middle" class="tri-s">${l2}</text></g>`;
      }).join('');
      triEl.innerHTML = `<svg viewBox="0 -12 420 345" role="img" aria-label="Monetáris trilemma: ${r.n}">${edges}${nodes}</svg><p class="tri-ex"><b>Példák:</b> ${r.ex}</p><p class="small">${r.txt}</p>`;
    }
    function upd() {
      tri();
      const dv = dif.value / 100, ts = Array.from({ length: 13 }, (_, t) => t);
      let series, ylab, y, labels = [], out;
      if (k === 1) {
        const N = 8, Sbar = 400, path = t => t < 0 ? Sbar : t <= N ? Sbar / Math.pow(1 + dv, N - t) : Sbar;
        const tt = [-1, -0.001].concat(ts);
        series = [{ type: 'line', data: tt.map(t => [t, path(t)]), color: C1, width: 2.5, name: 'Árfolyam (Ft/€)' }, { type: 'hline', value: Sbar, color: MUTED }];
        ylab = 'Árfolyam (Ft/€)'; const vals = tt.map(path); y = [Math.min(...vals) * 0.97, Math.max(...vals) * 1.03];
        out = `<span>A bejelentéskor az árfolyam: <b>${n1(path(0))}</b> Ft/€ (előtte 400)</span><span>Utána időszakonként ${dif.value > 0 ? 'gyengül' : dif.value < 0 ? 'erősödik' : 'nem változik'} ${n1(Math.abs(dif.value))}%-kal</span>`;
        labels = [{ x: 0, y: path(0), text: dif.value > 0 ? 'azonnali felértékelődés' : dif.value < 0 ? 'azonnali leértékelődés' : 'nincs változás' }];
      } else {
        const R0 = 100, kf = 8, flow = k === 0 ? kf * dif.value : 0;
        let dead = null; const pts = [];
        for (const t of ts) { const v = R0 + flow * t; if (v <= 0 && dead === null) { dead = t - 1 + (R0 + flow * (t - 1)) / -flow; pts.push([dead, 0]); break; } pts.push([t, v]); }
        series = [{ type: 'line', data: pts, color: C1, width: 2.5, name: 'Devizatartalék' }];
        if (k === 2) series.push({ type: 'line', data: ts.map(t => [t, Math.max(0, R0 + kf * dif.value * t)]), color: MUTED, width: 1.5, dash: '5 5', name: 'Tőkekorlát nélkül' });
        if (dead !== null) series.push({ type: 'points', data: [[dead, 0]], color: C2, r: 6, name: 'A tartalék elfogyott' });
        ylab = 'Devizatartalék'; y = [0, Math.max(120, R0 + Math.max(0, kf * dif.value) * 12 + 10)];
        if (dead !== null) labels = [{ x: dead, y: 0, text: 'támadás: vége a rögzítésnek', dy: -10 }];
        out = k === 0 ? (dif.value < 0 ? `<span>Tőkekiáramlás: időszakonként <b>${n0(-flow)}</b> tartalék fogy</span><span>${dead !== null ? `A tartalék kb. a(z) ${n1(dead)}. időszakban elfogy.` : ''}</span>` : dif.value > 0 ? `<span>Tőkebeáramlás: időszakonként <b>${n0(flow)}</b> tartalék gyűlik</span><span>A jegybank forintot bocsát ki érte: sterilizálni kell, különben a kamat leesik.</span>` : '<span>i_H = i_F: nincs tőkemozgás, a rögzítés fenntartható.</span>')
          : '<span>A tőkekorlátozás miatt nincs tőkemozgás: a tartalék nem változik, a kamatkülönbség fenntartható.</span>';
      }
      draw(chartEl, { width: 520, height: 300, x: { domain: [k === 1 ? -1 : 0, 12], label: 'Időszak', format: n0 }, y: { domain: y, label: ylab, format: n0 }, series, labels,
        tooltip: (p, s) => `<b>${s.name}</b><br>${n1(p[0])}. időszak<br>${n1(p[1])}` });
      f.out.innerHTML = out;
      const items = [['Fedezetlen kamatparitás: szabad tőkeáramlás mellett a két ország várható hozama egyenlő, ezért a kamatkülönbség a várható leértékelődés:', String.raw`i_H = i_F + \delta^{e} \qquad i_H - i_F = ${F(dif.value, 1)}\%`]];
      if (k === 0) items.push(['Rögzített, hiteles árfolyamnál \\(\\delta^{e} = 0\\), ezért a paritás csak \\(i_H = i_F\\) mellett teljesül. Ha a hazai kamat alacsonyabb, a befektetők devizát vesznek, a jegybank pedig a tartalékából adja el nekik (a modellben százalékpontonként 8 egység időszakonként):', String.raw`\Delta RES_t = 8 \cdot (i_H - i_F) = 8 \cdot ${FP(dif.value, 1)} = ${F(8 * dif.value, 0)}`],
        ['A jegybank választhat: emeli a kamatot a külföldi szintre (feladja a független politikát), korlátozza a tőkét, vagy elengedi az árfolyamot. Ha egyiket sem teszi, a tartalék elfogy.', null]);
      if (k === 1) items.push(['Lebegő árfolyamnál a jegybank szabadon tartja a kamatkülönbséget (itt 8 időszakig), és az árfolyam alkalmazkodik. A paritás szerint a forintnak a kamatkülönbség ütemében kell gyengülnie, hogy a várható hozam azonos legyen; mivel hosszú távon az árfolyam 400 körül van, a bejelentéskor ugrik:', String.raw`e_0 = \frac{400}{(1 + ${F(dv, 3)})^{8}} = ${F(400 / Math.pow(1 + dv, 8), 1)}`],
        ['Ez Dornbusch (1976) „túllövés” gondolatának legegyszerűbb változata: a kamatemelés azonnali felértékelődést, majd fokozatos gyengülést okoz.', null]);
      if (k === 2) items.push(['Tőkekorlátozás mellett a paritás nem érvényesül, mert a befektetők nem tudják kihasználni a kamatkülönbséget. A tartalék nem változik; a szaggatott vonal mutatja, mi történne korlátozás nélkül.', null]);
      explain(f.calc, null, items);
    }
    upd();
  }

  KT.topics['bnp/makro'] = {
    glossary: {
      defs: {
        Y: ['Y', 'GDP, egyben a nemzetgazdaság jövedelme: a megtermelt végső termékek értéke.'], C: ['C', 'Fogyasztás.'], I: ['I', 'Beruházás: fizikai tőke bővítése plusz készletváltozás.'],
        S: ['S', 'Megtakarítás: a jövedelem el nem fogyasztott része, S = Y − C.'], X: ['X', 'Export.'], IM: ['IM', 'Import.'],
        FA: ['FA', 'Külföldi eszközök: a belföldiek követelései a külfölddel szemben.'], FL: ['FL', 'Külföldi források: a külföldiek követelései velünk szemben.'],
        NFA: ['NFA', 'Nettó külföldi eszközállomány: FA − FL.'], RES: ['RES', 'Devizatartalék.'], K: ['K', 'Fizikai tőkeállomány.'], L: ['L', 'Munka.'],
        G: ['G', 'Kormányzati vásárlás.'], T: ['T', 'Nettó adó (adó mínusz transzfer).'],
        c0: ['c₀', 'Autonóm fogyasztás: a jövedelemtől független fogyasztás.'], c1: ['c₁', 'Fogyasztási határhajlandóság: 1 Ft többletjövedelemből ennyit fogyasztanak.'],
        iH: ['i_H', 'Hazai (forint) kamat.'], iF: ['i_F', 'Külföldi (deviza) kamat.'], delta: ['δ', 'A hazai pénz éves leértékelődése (az árfolyam Ft/deviza növekedési üteme).'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{])NFA(?![A-Za-z])`, 'NFA'], [String.raw`(?<![A-Za-z\\{N])FA(?![A-Za-z])`, 'FA'], [String.raw`(?<![A-Za-z\\{])FL(?![A-Za-z])`, 'FL'],
        [String.raw`(?<![A-Za-z\\{])RES(?![A-Za-z])`, 'RES'], [String.raw`(?<![A-Za-z\\{])IM(?![A-Za-z])`, 'IM'],
        [String.raw`(?<![A-Za-z\\{])Y(?![A-Za-z])`, 'Y'], [String.raw`(?<![A-Za-z\\{])C(?![A-Za-z])`, 'C'], [String.raw`(?<![A-Za-z\\{])I(?![A-Za-z])`, 'I'],
        [String.raw`(?<![A-Za-z\\{])S(?![A-Za-z])`, 'S'], [String.raw`(?<![A-Za-z\\{])X(?![A-Za-z])`, 'X'], [String.raw`(?<![A-Za-z\\{])K(?![A-Za-z])`, 'K'],
        [String.raw`(?<![A-Za-z\\{,(])L(?![A-Za-z])`, 'L'], [String.raw`(?<![A-Za-z\\{])G(?![A-Za-z])`, 'G'], [String.raw`(?<![A-Za-z\\{])T(?![A-Za-z])`, 'T'],
        [String.raw`c_0`, 'c0'], [String.raw`c_1`, 'c1'], [String.raw`i_H`, 'iH'], [String.raw`i_F`, 'iF'], [String.raw`\\delta(?![A-Za-z])`, 'delta'],
      ],
      terms: [
        ['folyó fizetési mérleg', 'Folyó fizetési mérleg', 'Áruk, szolgáltatások, jövedelmek és transzferek egyenlege a külfölddel; ebben a fejezetben X − IM közelíti.'],
        ['devizatartalék', 'Devizatartalék', 'A jegybank (bankrendszer) azonnal felhasználható devizaeszközei; végső mentsvár.'],
        ['nyitott devizapozíció', 'Nyitott devizapozíció', 'A devizaeszközök és devizaforrások különbsége nem nulla, ezért az árfolyam változása nyereséget vagy veszteséget okoz.'],
        ['devizapozíció', 'Devizapozíció', 'Devizaeszközök mínusz devizaforrások.'],
        ['trilemma', 'Monetáris trilemma', 'Fix árfolyam, szabad tőkeáramlás és független monetáris politika közül legfeljebb kettő valósítható meg egyszerre.'],
        ['konvertibilitás', 'Konvertibilitás', 'A hazai pénz szabad átválthatósága devizára és vissza.'],
        ['inflációs célkövetés', 'Inflációs célkövetés', 'Monetáris rendszer, amelyben a jegybank egy nyilvános inflációs célt a kamat változtatásával követ.'],
        ['kamatparitás', 'Kamatparitás', 'A hazai és devizakamat különbsége a (várható vagy határidős) árfolyamváltozással egyenlő.'],
        ['valutatanács', 'Valutatanács', 'Rögzített árfolyamrendszer, amelyben a hazai pénzt teljes egészében devizatartalék fedezi; önálló monetáris politika nincs.'],
        ['sterilizál', 'Sterilizáció', 'Az intervenció jegybankpénz-hatásának ellentételezése egy másik művelettel, hogy a kamat ne változzon.'],
        ['természetes fedezet', 'Természetes fedezet', 'Ha egy szereplőnek a tartozásával azonos devizában van bevétele, az árfolyamváltozás hatása kioltódik.'],
        ['intervenció', 'Devizapiaci intervenció', 'A jegybank devizát vesz vagy ad el a piacon, hogy az árfolyamot befolyásolja.'],
        ['takarékosság paradoxon', 'Takarékosság paradoxona', 'Ha mindenki többet akar megtakarítani, a jövedelem csökken, és az összes megtakarítás nem nő.'],
        ['ikerdeficit', 'Ikerdeficit', 'A költségvetés és a folyó fizetési mérleg egyidejű hiánya, amelyet az (S_p − I) + (T − G) = X − IM azonosság köt össze.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizKeynes(c.querySelector('#viz-keynes')); vizOpen(c.querySelector('#viz-open')); vizFin(c.querySelector('#viz-fin')); vizBS(c.querySelector('#viz-bs'));
      vizEM(c.querySelector('#viz-em')); vizFX(c.querySelector('#viz-fxrisk')); vizCarry(c.querySelector('#viz-carry')); vizTri(c.querySelector('#viz-tri'));
      wireJumps(c);
    },
  };
})();
