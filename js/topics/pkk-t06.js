/* PKK · 6. tétel: a piaci kockázatok tőkekövetelményének szabályozása a bázeli ajánlások szerint; európai szabályozás
   (CRD, CRR, CRR2, CRR3); a sztenderd és a belső modell (és hitelkockázatnál az IRB) összehasonlítása; FRTB.
   Források: PKK szóbeli tételsor (2024), PKK 5. előadás (Radnai M.: A kereskedési könyvi tőkekövetelmény a gyakorlatban:
   szabályozástörténet, tőkekövetelmény elemei, FRTB SBM-példa, CRR3), PKK 4. előadás (visszatesztelés, VaR felhasználása),
   Hull: Risk Management and Financial Institutions, 25. fejezet (1996-os módosítás, mc szorzó, visszatesztelés),
   Európai Bizottság: 2025/1496 és C(2026) 3647 felhatalmazáson alapuló rendeletek (FRTB alkalmazásának kezdete, átmeneti könnyítések). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normInv, normPdf, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  // Student-t: sűrűség, eloszlásfüggvény (numerikus integrál), kvantilis (felezés)
  function lgamma(x) { const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x); x -= 1; let a = c[0]; const t = x + g + 0.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); }
  const tpdf = (x, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + x * x / v));
  function ttail(x, v) { // P(T > x), x >= 0, Simpson 0..x
    const n = 400, h = x / n; let s = tpdf(0, v) + tpdf(x, v); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * tpdf(i * h, v); return 0.5 - s * h / 3; }
  function tq(p, v) { let lo = 0, hi = 60; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (ttail(m, v) > p) lo = m; else hi = m; } return (lo + hi) / 2; }

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    reg: { w: 900, h: 300, aria: 'A szabályozás szintjei',
      nodes: { B: party(130, 60, 'Bázeli Bankfelügyeleti Bizottság', 'ajánlás (nem kötelező)', 'mkt', 240), E: party(450, 60, 'Európai Unió', 'Parlament és Tanács', 'ccp', 190),
        R: party(330, 170, 'CRR rendelet', 'közvetlenül alkalmazandó', 'me', 190), D: party(570, 170, 'CRD irányelv', 'átültetés: Hpt.', '', 170), A: party(800, 60, 'EBA', 'RTS, ITS, iránymutatás', 'bank', 160),
        M: party(570, 260, 'MNB (felügyelet)', 'engedély, SREP', 'bank', 180), K: party(250, 260, 'Bank', 'tőkekövetelmény, jelentés', 'me', 160) },
      edges: [{ from: 'B', to: 'E', label: 'ajánlás', color: 'c1' }, { from: 'E', to: 'R', label: 'rendelet', color: 'c3' }, { from: 'E', to: 'D', label: 'irányelv', color: 'c3' },
        { from: 'A', to: 'R', label: 'technikai sztenderdek', color: 'c4', dash: '6 4', side: -1, at: 0.22 }, { from: 'D', to: 'M', label: 'hatáskör', color: 'c3' }, { from: 'R', to: 'K', label: 'kötelező', color: 'c2' }, { from: 'M', to: 'K', label: 'felügyel', color: 'c2' }],
      caption: 'A bázeli ajánlás nem jogszabály: az EU ülteti át. A CRR rendelet minden tagállamban közvetlenül hat (a tőkekövetelmény számítása), a CRD irányelvet a nemzeti jog (Magyarországon a Hpt.) veszi át (felügyelet, pufferek). Az EBA technikai sztenderdjei a részleteket, az MNB a belső modellek engedélyezését és a felügyeleti felülvizsgálatot (SREP) végzi.' },
    books: { w: 860, h: 230, aria: 'Kereskedési és banki könyv',
      nodes: { T: party(170, 70, 'Kereskedési könyv', 'napi piaci értékelés', 'mkt', 220), Bk: party(690, 70, 'Banki könyv', 'hitelek, lejáratig tartott papírok', 'bank', 240),
        P: party(170, 190, 'Piaci kockázati tőke', 'sztenderd vagy belső modell', 'me', 230), H: party(690, 190, 'Hitelkockázati tőke', 'sztenderd vagy IRB', 'me', 220) },
      edges: [{ from: 'T', to: 'P', label: 'pozíció-, deviza-, árukockázat', color: 'c1', side: -1 }, { from: 'Bk', to: 'H', label: 'PD, LGD, EAD', color: 'c2' },
        { from: 'T', to: 'Bk', label: 'átsorolás: csak szigorú feltétellel', color: 'muted', dash: '6 4', lane: 1 }],
      caption: 'A kereskedési könyvbe a kereskedési szándékkal tartott pozíciók tartoznak (rövid távú nyereség, árjegyzés, ügyfélkiszolgálás). Az FRTB egyik célja a szabályozói arbitrázs megszüntetése: a bank ne tehesse a pozíciót abba a könyvbe, ahol kisebb a tőkekövetelmény.' },
    pillars: { w: 860, h: 250, aria: 'Bázel II három pillére',
      nodes: { P1: party(140, 80, '1. pillér', 'minimális tőkekövetelmény', 'me', 220), P2: party(430, 80, '2. pillér', 'felügyeleti felülvizsgálat', 'bank', 220), P3: party(720, 80, '3. pillér', 'piaci fegyelem', 'mkt', 200),
        S: party(430, 215, 'Bank szavatoló tőkéje', '≥ 8% × kockázattal súlyozott eszközök', 'ccp', 300) },
      edges: [{ from: 'P1', to: 'S', label: 'hitel + piaci + működési', color: 'c1', side: -1, at: 0.45 }, { from: 'P2', to: 'S', label: 'ICAAP, SREP', color: 'c4' }, { from: 'P3', to: 'S', label: 'nyilvánosságra hozatal', color: 'c3', at: 0.45 }],
      caption: 'Az 1. pillér a számszerű minimum: a piaci kockázati tőkekövetelmény ebből egy elem (a hitel- és a működési kockázat mellett). A 2. pillérben a bank saját tőkeszükséglet-számítását (ICAAP) a felügyelet felülvizsgálja és pótlólagos tőkét írhat elő; a 3. pillér a nyilvános jelentéseken keresztül a piac fegyelmező erejére épít.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 6. tétel</p>
  <h1>A piaci kockázat tőkekövetelménye: Bázel, CRR, FRTB</h1>
  <p class="hero-lead">Mennyi saját tőkét kell egy banknak tartania a kereskedési könyv piaci kockázataira? A tétel végigveszi a szabályozás történetét (Bázel I-től az FRTB-ig), az európai jogi kereteket (CRD, CRR), a sztenderd és a belső modell logikáját és összehasonlítását, majd az FRTB újításait: a VaR helyett 97,5%-os expected shortfallt, a likviditási horizontokat és az érzékenységalapú sztenderd módszert.</p>
  <div class="hero-formula">$$K_{\text{belső}} = \max\big(\text{VaR}_{t-1},\ \htmlClass{c-beta}{m_c}\cdot\overline{\text{VaR}}_{60}\big) + \max\big(\text{sVaR}_{t-1},\ \htmlClass{c-beta}{m_s}\cdot\overline{\text{sVaR}}_{60}\big) \qquad \htmlClass{c-prem}{\text{RWA} = 12{,}5\cdot K}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>szorzók: legalább 3, a visszatesztelés növeli</span><span><i class="c-prem-bg"></i>kockázattal súlyozott eszközérték</span></div>
  </div>
  <ol class="story">
    <li><a href="#t6-tortenet"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 32 H112" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="32" r="5" fill="currentColor"/><circle cx="48" cy="32" r="5" fill="currentColor"/><circle cx="76" cy="32" r="5" fill="currentColor"/><circle cx="104" cy="32" r="7" fill="var(--hero-accent)"/></svg><b>1. Történet</b><span>1988 → FRTB</span></a></li>
    <li><a href="#t6-eu"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="40" y="8" width="40" height="14" fill="currentColor"/><rect x="14" y="42" width="34" height="14" fill="var(--hero-accent)"/><rect x="72" y="42" width="34" height="14" fill="currentColor"/><path d="M60 22 L31 42 M60 22 L89 42" stroke="currentColor" stroke-width="2"/></svg><b>2. EU-jog</b><span>CRD, CRR</span></a></li>
    <li><a href="#t6-belso"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 30 L32 44 L44 26 L56 38 L68 20 L80 34 L92 28 L112 36" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 50 H112" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="5 4"/></svg><b>3. Belső modell</b><span>VaR × szorzó</span></a></li>
    <li><a href="#t6-frtb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 10, 60 10 C 80 10, 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 58 C 14 58, 18 54, 22 48 L22 58 Z" fill="var(--hero-accent)"/></svg><b>4. FRTB</b><span>ES 97,5%</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t6-hatter">Elmélet</a><a href="#t6-tortenet">Bázeli történet</a><a href="#t6-eu">Európai szabályozás</a><a href="#t6-elemek">A követelmény elemei</a>
  <a href="#t6-belso">Belső modell</a><a href="#t6-osszevetes">Sztenderd vs. belső / IRB</a><a href="#t6-frtb">FRTB</a><a href="#t6-es">ES 97,5%</a><a href="#t6-lh">Likviditási horizont</a>
  <a href="#t6-sbm">Érzékenységalapú módszer</a><a href="#t6-hibak">Hibák</a><a href="#t6-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t6-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Szavatoló tőke</b><i>own funds</i><p>A bank saját forrásainak az a része, amely veszteség esetén a betéteseket és hitelezőket védi: elsődleges alapvető tőke (CET1: jegyzett tőke, eredménytartalék), kiegészítő alapvető tőke (AT1) és járulékos tőke (Tier 2, például alárendelt kölcsöntőke).</p></div>
  <div><b>Tőkekövetelmény</b><i>capital requirement</i><p>Az a minimális tőke, amelyet a szabályozás egy kockázatra előír. A piaci kockázat tőkekövetelménye ($K$) közvetlenül forintban adódik; ezt 12,5-del szorozva kapjuk a „kockázattal súlyozott eszközértékét” (RWA), mert $8\% \times 12{,}5 = 1$.</p></div>
  <div><b>Kockázattal súlyozott eszközérték</b><i>RWA, risk-weighted assets</i><p>Az eszközök kockázatuk szerint súlyozott összege. A tőkemegfelelési mutató a szavatoló tőke és a teljes RWA (hitel + piaci + működési) hányadosa; a minimum 8% (CET1-re 4,5%, Tier 1-re 6%), ehhez jönnek a tőkepufferek.</p></div>
  <div><b>Kereskedési könyv</b><i>trading book</i><p>A kereskedési szándékkal tartott pozíciók: rövid távú (az előadás szerint jellemzően 30 napon belüli) nyereségszerzés, ügyfélkiszolgálás (állampapír-készlet, ügyféllel kötött derivatíva). Napi piaci értéken tartják nyilván; piaci kockázati tőke vonatkozik rá.</p></div>
  <div><b>Banki könyv</b><i>banking book</i><p>Minden más: hitelek, lejáratig tartott értékpapírok. Erre hitelkockázati tőke vonatkozik; a kamatkockázatát a 2. pillérben (IRRBB) kezelik.</p></div>
  <div><b>Sztenderd módszer</b><i>standardised approach</i><p>A szabályozó által előírt képlet és súlyok: a pozíciókat felbontják, nettósítják, majd fix százalékokkal szorozzák (7. tétel). Egyszerű, összevethető, de kockázatérzéketlen és a diverzifikációt alig ismeri el.</p></div>
  <div><b>Belső modell</b><i>internal model approach, IMA</i><p>A bank saját, a felügyelet által engedélyezett VaR- (FRTB-ben ES-) modellje, a szabályozó által megadott paraméterekkel (99%, 10 nap, legalább egyéves adatsor) és szorzóval. Pontosabb, általában kisebb tőkét ad, de drága és engedélyköteles.</p></div>
  <div><b>IRB</b><i>internal ratings-based approach</i><p>A hitelkockázat belső minősítésen alapuló módszere (Bázel II): a bank saját becslése a csődvalószínűségre (PD), alapmódszernél (F-IRB) csak erre, fejlett módszernél (A-IRB) a veszteségrátára (LGD) és a kitettségre (EAD) is. A 8. tétel részletezi.</p></div>
  <div><b>Stresszelt VaR</b><i>stressed VaR, sVaR</i><p>Ugyanaz a VaR-modell, de egy múltbeli, a bank portfóliójára nézve legrosszabb 12 hónapos stresszidőszak adataival kalibrálva (például 2007–2008). A Bázel 2.5 vezette be, mert a nyugodt időszakban becsült VaR válság előtt túl kicsi volt.</p></div>
  <div><b>Expected shortfall</b><i>ES</i><p>A VaR-nál rosszabb veszteségek átlaga (2. tétel). Koherens kockázati mérték, és a farok alakját is látja. Az FRTB a 99%-os VaR helyett 97,5%-os ES-t ír elő.</p></div>
  <div><b>Likviditási horizont</b><i>liquidity horizon</i><p>Az az idő, amely alatt egy pozíció stresszhelyzetben is lezárható vagy fedezhető, a piac megzavarása nélkül. Az FRTB 10, 20, 40, 60 vagy 120 napot rendel a kockázati tényezőkhöz, a korábbi egységes 10 nap helyett.</p></div>
  <div><b>Kockázati tényező modellezhetősége</b><i>modellable vs NMRF</i><p>Az FRTB szerint egy tényező csak akkor modellezhető, ha elég sok valós, ellenőrizhető ár áll rendelkezésre róla. A nem modellezhető tényezőkre (NMRF) külön stresszforgatókönyvvel kell tőkét tartani.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A Bázeli Bankfelügyeleti Bizottságot 1974-ben, a német Herstatt Bank csődje után hozták létre a G10 jegybankjai. Első egyezménye (<b>Bázel I, 1988</b>) csak a hitelkockázatra írt elő tőkét: a kockázattal súlyozott eszközök 8%-át. A 90-es évek elejére a bankok kereskedési tevékenysége ugrásszerűen nőtt, és a <b>Barings</b> (1995) bemutatta, mekkora veszteség keletkezhet a piaci kockázatból. Az <b>1996-os módosítás</b> (Market Risk Amendment, 1998-tól alkalmazva) bevezette a piaci kockázati tőkét, és ami forradalmi volt: megengedte, hogy a bankok saját VaR-modellt használjanak. A J.P. Morgan RiskMetrics-e (1994) ehhez adott ipari sztenderdet.</p>
<p>A <b>2007–2009-es válság</b> megmutatta a VaR-alapú tőke gyengéit: a nyugodt évek adataiból becsült VaR túl kicsi volt, a hitelkockázatos kereskedési pozíciók (értékpapírosítások) óriási veszteségeket okoztak, a bankok pedig a könyvek közötti átsorolással „optimalizálták” a tőkét. Erre válaszolt a <b>Bázel 2.5</b> (2009: stresszelt VaR, IRC, CRM), majd a <b>Bázel III</b> (2010, a tőke minősége és a pufferek), végül a kereskedési könyv alapvető felülvizsgálata, az <b>FRTB</b> (2016, átdolgozva 2019). Az EU-ban az FRTB tőkekövetelményként a CRR3-mal jelenik meg; alkalmazását kétszer halasztották, jelenleg <b>2027. január 1.</b> a kezdő dátum.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Miért kell tőke a piaci kockázatra?</strong><p>A tőke a nem várt veszteség fedezete. Ha a kereskedési könyv egy rossz időszakban veszít, a bank ebből a pufferből fizeti, és nem a betétesek pénzéből.</p></div>
  <div class="tile t2"><strong>Ösztönzés és óvatosság</strong><p>A belső modell kisebb tőkét ad, ha a bank jól méri a kockázatot. A szorzó (legalább 3) és a visszatesztelés büntetése az óvatosságot biztosítja: a modellkockázatra és a 10 napos horizont egyszerűsítéseire is jut tőke.</p></div>
  <div class="tile t3"><strong>Az FRTB a farkat nézi</strong><p>VaR helyett ES, egységes 10 nap helyett likviditási horizontok, stresszidőszakra kalibrálás, deszk szintű engedélyezés. A cél: kockázatérzékenyebb, kevésbé „optimalizálható” tőke.</p></div>
</div>

<details class="derive"><summary>Levezetés: miért éppen 3-as a szorzó, és miért ugyanaz a 97,5%-os ES, mint a 99%-os VaR?</summary>
<p><b>A szorzó indoklása.</b> A szabályozók 1996-ban több forrásból vezették le a 3-as minimumot. (1) A <b>Csebisev-egyenlőtlenség</b> szerint bármely véges szórású eloszlásra $P(|X - \mu| \ge k\sigma) \le 1/k^2$. Ha semmit nem tudunk az eloszlásról, az 1%-os kvantilis így akár $10\sigma$ távolságra is lehet (egyoldali változatban, Cantelli-egyenlőtlenséggel $\sqrt{99}\,\sigma = 9{,}95\sigma$), ami a normális eloszlás $2{,}33\sigma$-jának kb. 4,3-szorosa. A 3-as szorzó ennek egy mérsékelt, „gyakorlati” változata. (2) A 10 napos VaR-t gyakran $\sqrt{10}$-zel skálázzák, ami vastag farkú, autokorrelált hozamoknál alábecsül (3. tétel). (3) A modell a múltbeli adatokra épít, a jövőben a korrelációk és volatilitások megváltozhatnak (modellkockázat).</p>
<p><b>ES 97,5% és VaR 99% normális eloszlásnál.</b> Normális eloszlásra a $p$ szintű ES: $\text{ES}_p = \sigma\,\varphi(z_p)/(1 - p)$. $p = 0{,}975$-re $z = 1{,}960$, $\varphi(1{,}960) = 0{,}0584$, így $\text{ES} = 0{,}0584/0{,}025\cdot\sigma = 2{,}338\sigma$, ami szinte pontosan a $\text{VaR}_{99\%} = 2{,}326\sigma$. Vagyis normális eloszlásnál a váltás alig változtat; vastag farkú eloszlásnál viszont az ES jóval nagyobb lesz, és ez a cél.</p>
<p><b>A likviditási horizont skálázása.</b> Ha a tényezők független osztályokba sorolhatók, és a $j$-edik osztály 10 napos ES-e $e_j$, a FRTB kaszkádképlete:</p>
$$\text{ES} = \sqrt{\text{ES}_T(P)^2 + \sum_{j \ge 2}\left(\text{ES}_T(P, j)\sqrt{\frac{LH_j - LH_{j-1}}{T}}\right)^2}, \qquad T = 10$$
<p>ahol $\text{ES}_T(P, j)$ az ES, ha csak a legalább $LH_j$ horizontú tényezőket sokkoljuk. Függetlenség esetén ez $\sqrt{\sum_j e_j^2\,LH_j/10}$-re egyszerűsödik: minden osztály a saját horizontjának gyökével skálázódik.</p>
</details>

<h3>A szabályozás alapelvei és feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kereskedési könyv pozíciói rövid idő alatt lezárhatók.</b> Ezért elég 10 napos (FRTB-ben 10–120 napos) horizonton mérni a kockázatot, nem a lejáratig. Ha egy pozíció illikviddé válik, ez a feltevés sérül; az FRTB likviditási horizontjai és a nem modellezhető tényezők tőkéje erre válasz.</p>
<p><b>2. A belső modell csak akkor használható, ha a múltban jól működött.</b> A visszatesztelés (250 nap, 99% VaR) ezt ellenőrzi; túl sok túllépésnél a szorzó nő, 10 felett a modell alkalmatlannak számíthat. Ez az ösztönző kényszeríti a bankot, hogy ne becsülje alá a kockázatot.</p>
<p><b>3. A tőkének a nem várt veszteséget kell fedeznie, a várhatót nem.</b> A várható veszteséget az árazás és a céltartalék fedezi. Ezért a VaR/ES nulla várható hozamú, „tiszta” kockázatot mér.</p>
<p><b>4. A diverzifikáció csak megbízható mértékben ismerhető el.</b> A belső modell elismeri a korrelációkat, a sztenderd módszer alig; az FRTB sztenderd módszere három korrelációs forgatókönyvből a legrosszabbat veszi, mert a korrelációk válságban megváltoznak.</p>
<p><b>5. Azonos kockázatra azonos tőke jusson, bárhol is tartja a bank.</b> Ez indokolja a könyvek közötti szigorú határt, és azt, hogy az FRTB a belső modellt deszkenként engedélyezi (egy rosszul modellezett deszk a sztenderd módszerre kerül).</p>
</div>
</section>

<section class="sec" id="t6-tortenet">
<h2><span class="num">1</span>A bázeli szabályozás alakulása</h2>
<ol class="steps">
  <li><span class="who">1988</span><b>Bázel I.</b> Csak hitelkockázat: tőke ≥ 8% × RWA; egyszerű kockázati súlyok (állam 0%, bank 20%, jelzálog 50%, vállalat 100%). Magyarországon a 244/2000. kormányrendelet ültette át a piaci kockázati részt.</li>
  <li><span class="who">1996 (1998-tól)</span><b>Piaci kockázati módosítás.</b> Tőke a kereskedési könyv piaci kockázatára: sztenderd módszer, vagy belső VaR-modell (99%, 10 nap, $m_c \ge 3$) és egyedi kockázati többlet (SRC). Visszatesztelés 250 napon.</li>
  <li><span class="who">2004 (2007/2008-tól)</span><b>Bázel II.</b> Három pillér; hitelkockázatra sztenderd vagy IRB módszer; új tőkekövetelmény a működési kockázatra. A piaci kockázati szabály lényegében változatlan. EU: CRD (2006/48 és 2006/49 irányelv).</li>
  <li><span class="who">2009 (2011 végétől)</span><b>Bázel 2.5.</b> Stresszelt VaR, járulékos kockázati követelmény (IRC: csőd- és minősítésváltozási kockázat 99,9%, 1 év), korrelációs kereskedés (CRM), értékpapírosítások szigorítása. EU: CRD III; Magyarországon a 348/2011. kormányrendelet.</li>
  <li><span class="who">2010–2013 (2014-től)</span><b>Bázel III.</b> A tőke minősége (CET1), tőkepufferek, tőkeáttételi mutató, likviditási szabályok (LCR, NSFR), CVA-tőke. EU: CRD IV irányelv és CRR (575/2013 rendelet), EBA végrehajtási sztenderdek.</li>
  <li><span class="who">2016, 2019</span><b>FRTB.</b> A kereskedési könyv alapvető felülvizsgálata: ES 97,5%, likviditási horizontok, érzékenységalapú sztenderd módszer, deszk szintű engedélyezés. EU: CRD V / CRR2 (2019/876): csak jelentési kötelezettség.</li>
  <li><span class="who">2017 („Bázel IV”)</span><b>A Bázel III véglegesítése.</b> Új sztenderd hitel- és működési kockázati módszerek, kimeneti küszöb (a belső modellekkel számolt RWA legalább 72,5%-a a sztenderdnek). EU: CRD VI (2024/1619) és CRR3 (2024/1623), 2025. január 1-jétől.</li>
  <li><span class="who">2027. január 1.</span><b>Az FRTB tőkekövetelményként az EU-ban.</b> A CRR3 eredetileg 2025-re tervezte, a Bizottság két felhatalmazáson alapuló rendelettel 2026-ra, majd 2027-re halasztotta, mert az USA és az Egyesült Királyság is késlekedett. Egy 2026. júniusi bizottsági rendelet 2027–2029-re átmeneti könnyítéseket ír elő (például 0,9-es szorzó az érzékenységalapú módszerre).</li>
</ol>
<div class="deal" data-deal="pillars"></div>
</section>

<section class="sec" id="t6-eu">
<h2><span class="num">2</span>Európai szabályozás: CRD, CRR</h2>
<p>A bázeli ajánlások nem jogszabályok: az Európai Unió ülteti át őket, két jogi eszközzel. Az előadás szerint a magyar szabályozás korábban kormányrendeletekben volt (244/2000., 230/2003., 345/2007., 381/2007., 348/2011.), a Bázel III óta az uniós rendelet közvetlenül alkalmazandó.</p>
<div class="deal" data-deal="reg"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">CRR: rendelet</span><p>575/2013/EU, módosításai a CRR2 (2019/876) és a CRR3 (2024/1623). Közvetlenül alkalmazandó, nem kell átültetni: a tőkekövetelmény számítása (1. pillér), nagykockázatok, likviditás, jelentések, nyilvánosságra hozatal. Ezért egységes a „single rulebook”.</p></div>
  <div class="fcard"><span class="flabel">CRD: irányelv</span><p>2013/36/EU (CRD IV), módosításai CRD V (2019/878) és CRD VI (2024/1619). Át kell ültetni a nemzeti jogba (Hpt.): engedélyezés, felügyeleti felülvizsgálat (2. pillér), tőkepufferek, javadalmazás, szankciók.</p></div>
  <div class="fcard"><span class="flabel">EBA és MNB</span><p>Az Európai Bankhatóság szabályozástechnikai (RTS) és végrehajtási (ITS) sztenderdeket ad ki (például a jelentési táblák: 2014/680, 2021/451 ITS). A felügyelet Magyarországon az MNB, a jelentős bankoknál az euróövezetben az EKB (SSM).</p></div>
</div>
<div class="deal" data-deal="books"></div>
</section>

<section class="sec" id="t6-elemek">
<h2><span class="num">3</span>A kereskedési könyvi tőkekövetelmény elemei</h2>
<p>Az előadás felsorolása szerint a kereskedési könyvhöz tartozó tőkekövetelmény részei:</p>
<div class="tiles">
  <div class="tile t1"><strong>Pozíciókockázat</strong><p><b>Általános</b> (részvény, kamat, deviza, áru: a piac egészének mozgása) és <b>egyedi</b> (csak részvény és kötvény: az adott kibocsátóhoz kötődő). A 7. tétel részletezi a sztenderd számítást.</p></div>
  <div class="tile t2"><strong>Opciós kockázat</strong><p>A delta a pozíciókockázatban jelenik meg; a nem lineáris rész, a gamma- és vegakockázat külön tőkét igényel (5. és 7. tétel).</p></div>
  <div class="tile t3"><strong>Partnerkockázat</strong><p>Elszámolási kockázat (nyitva szállítás, késedelmes teljesítés), értékpapír-finanszírozó ügyletek (repo, kölcsönzés: CRM módszerek, haircutok), OTC derivatívák (CCR módszerek, SA-CCR). A 12. tétel részletezi.</p></div>
  <div class="tile t1"><strong>CVA-tőkekövetelmény</strong><p>A partner hitelminőségének romlásából eredő derivatíva-értékvesztésre (12. tétel).</p></div>
  <div class="tile t2"><strong>Nagykockázatok</strong><p>A kereskedési könyvből egy partnerrel szemben eredő, a limit feletti kitettség pótlólagos követelménye.</p></div>
  <div class="tile t3"><strong>Devizakockázat és árukockázat</strong><p>A teljes mérlegre (kereskedési és banki könyvre is) vonatkozik: a nyitott devizapozíció és az árupozíciók után.</p></div>
</div>
<p>Az alkalmazható fő módszerek (előadás): az általános pozíciókockázatra <b>belső modell</b> (akár csak egyetlen kockázati tényezőre is), VaR alapon (10 napos, 99%), 3-as „büntetőszorzóval”, amelyhez a stresszelt VaR-t is hozzá kell adni; vagy <b>sztenderd modell</b>. Az egyéb kockázatokra sztenderd modell. Az előadó megjegyzése szerint a magyar gyakorlatban a belső modellt nem alkalmazzák, mert nem éri meg: a stresszelt VaR-ral együtt a tőke nem lesz kisebb, a fejlesztés és a felügyeleti engedélyeztetés viszont drága.</p>
</section>

<section class="sec" id="t6-belso">
<h2><span class="num">4</span>A belső modell módszer (1996 és Bázel 2.5)</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1996-os módosítás</span>$$K = \max\big(\text{VaR}_{t-1},\ m_c\cdot\overline{\text{VaR}}_{60}\big) + \text{SRC}$$<p>10 napos 99%-os VaR; $\overline{\text{VaR}}_{60}$ az utolsó 60 nap átlaga; SRC az egyedi kockázat többlete.</p></div>
  <div class="fcard"><span class="flabel">Bázel 2.5</span>$$K = \max\big(\text{VaR}_{t-1}, m_c\overline{\text{VaR}}_{60}\big) + \max\big(\text{sVaR}_{t-1}, m_s\overline{\text{sVaR}}_{60}\big) + \text{IRC}$$<p>$m_c, m_s \ge 3$. A stresszelt VaR legalább megduplázza a tőkét.</p></div>
  <div class="fcard"><span class="flabel">Visszatesztelés (Hull)</span><p>Kivételek száma 250 napon: 0–4: $m_c = 3$ (zöld); 5: 3,4; 6: 3,5; 7: 3,65; 8: 3,75; 9: 3,85 (sárga); 10 vagy több: 4 (piros).</p></div>
</div>
<p>A 10 napos VaR a szabályozó kifejezett engedélyével számolható az 1 napos VaR $\sqrt{10}$-szereseként. Így 3-as szorzóval a tőke gyakorlatilag az átlagos 1 napos 99%-os VaR $3\sqrt{10} = 9{,}49$-szerese. Az alábbi szimulációban egy kereskedési könyv 250 napját látod: a modell VaR-ja és a tényleges eredmény. Ha a valódi volatilitás nagyobb, mint amit a modell gondol, a túllépések száma nő, és vele a szorzó:</p>
<div class="viz" id="viz-ima"></div>
<h3>Hogyan kap egy bank belsőmodell-engedélyt?</h3>
<ol class="steps">
  <li><span class="who">Bank</span><b>Modellfejlesztés és független validáció.</b> A kockázatkezelés felépíti a modellt (kockázati tényezők, adatok, módszer), egy tőle független validációs egység ellenőrzi. Legalább egyéves adatsor, legalább negyedéves frissítés.</li>
  <li><span class="who">Bank</span><b>Integráció a napi működésbe.</b> A modellnek ténylegesen használtnak kell lennie (use test): erre épülnek a limitek, a vezetői jelentések, a tőkeallokáció.</li>
  <li><span class="who">Bank → MNB</span><b>Engedélykérelem.</b> Dokumentáció, validációs jelentés, visszatesztelési eredmények; FRTB alatt deszkenként, a deszkek kereskedési stratégiájával.</li>
  <li><span class="who">MNB (és az EKB)</span><b>Helyszíni vizsgálat.</b> Minőségi követelmények (független kockázatkezelés, igazgatósági felügyelet, stresszteszt) és mennyiségi követelmények (99%, 10 nap, sVaR) ellenőrzése.</li>
  <li><span class="who">MNB</span><b>Engedély, feltételekkel.</b> Az engedély meghatározhat magasabb kiinduló szorzót, és előírhatja a hiányosságok megszüntetését.</li>
  <li><span class="who">Folyamatosan</span><b>Visszatesztelés és jelentés.</b> Napi összevetés, negyedéves jelentés a kivételekről; FRTB alatt P&L attribúciós teszt is. Ha egy deszk elbukik, a sztenderd módszerre kerül.</li>
</ol>
</section>

<section class="sec" id="t6-osszevetes">
<h2><span class="num">5</span>Sztenderd módszer és belső modell (IRB) összehasonlítása</h2>
<p>A tétel a „sztenderd és IRB módszer” összevetését kéri. Az IRB a hitelkockázat belső minősítésen alapuló módszere; a piaci kockázatnál ennek megfelelője a belső modell. A logikájuk ugyanaz: a sztenderd módszerben a szabályozó adja a súlyokat, a belsőben a bank becsli a kockázati paramétereket, a szabályozó által előírt képletbe és keretek közé.</p>
<table class="t"><tr><th></th><th>Sztenderd módszer</th><th>Belső modell (piaci) / IRB (hitel)</th></tr>
<tr><td><b>Ki adja a paramétereket?</b></td><td>A szabályozó (fix százalékok, kockázati súlyok külső minősítés alapján)</td><td>A bank becsli (volatilitás, korreláció; illetve PD, LGD, EAD), a szabályozó adja a képletet és a minimumokat</td></tr>
<tr><td><b>Kockázatérzékenység</b></td><td>Alacsony: azonos súly eltérő kockázatra</td><td>Magas: a tényleges portfólióhoz igazodik</td></tr>
<tr><td><b>Diverzifikáció</b></td><td>Alig ismeri el (részvénynél nettó/bruttó, kamatnál sávok)</td><td>Teljes korrelációs mátrix (piaci); IRB-nél egyetlen szisztematikus faktor (Vasicek)</td></tr>
<tr><td><b>Tőke nagysága</b></td><td>Általában magasabb</td><td>Általában alacsonyabb, de szorzók és padló (output floor 72,5%) korlátozzák</td></tr>
<tr><td><b>Költség, feltétel</b></td><td>Olcsó, nincs engedély</td><td>Felügyeleti engedély, adat- és modellinfrastruktúra, validáció, visszatesztelés</td></tr>
<tr><td><b>Összevethetőség</b></td><td>Bankok között jól összevethető</td><td>Nehezen: azonos portfólióra eltérő tőke (ezért jött a kimeneti küszöb)</td></tr>
<tr><td><b>Kinek éri meg?</b></td><td>Kis és közepes bankok (Magyarországon jellemzően ez)</td><td>Nagy, sokféle kockázatot vállaló bankok</td></tr>
</table>
</section>

<section class="sec" id="t6-frtb">
<h2><span class="num">6</span>FRTB: a kereskedési könyv alapvető felülvizsgálata</h2>
<p>Az előadás szerint: három konzultációs anyag (2012, 2013, 2014), végső ajánlás 2016, hatástanulmány és „intenzív ellenlobbizás”, újabb konzultáció (2017, 2018), átdolgozott ajánlás 2019. Célja a szabályozói arbitrázs csökkentése, a kockázatérzékenység növelése és a számítás egységesítése.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Belső modell (IMA)</span><p>97,5%-os ES, stresszidőszakra kalibrálva, likviditási horizontokkal skálázva. Deszk szintű engedély: visszatesztelés (99% és 97,5% VaR) és P&L attribúciós teszt. Nem modellezhető tényezőkre stresszforgatókönyv (SES), csődkockázatra DRC (99,9%, 1 év).</p></div>
  <div class="fcard"><span class="flabel">Sztenderd módszer (SA)</span>$$\text{SA} = \text{SBM} + \text{DRC} + \text{RRAO}$$<p>Érzékenységalapú módszer (delta, vega, görbület), csődkockázati többlet (JTD alapján) és maradványkockázati többlet (egzotikus termékekre a névérték 1%-a, egyébre 0,1%).</p></div>
  <div class="fcard"><span class="flabel">Egyszerűsített sztenderd (CRR3)</span>$$K = 1{,}3\,K_{\text{IRR}} + 3{,}5\,K_{\text{EQ}} + 1{,}2\,K_{\text{FX}} + 1{,}9\,K_{\text{COMM}}$$<p>Kis kereskedési könyvű bankoknak (500 millió euró és a mérlegfőösszeg 10%-a alatt): a régi sztenderd tőkét szorozzák fel.</p></div>
</div>
<p>Az előadás 2. FRTB-példája (100 OTP-részvény, 100 db 2026/D államkötvény, 1000 EUR és egy 1000 EUR-s határidős eladás) jól mutatja a hatást: a jelenlegi sztenderd tőkekövetelmény 315 198 Ft, az FRTB alternatív sztenderd módszere szerint 1 606 795 Ft, mert a részvénypiaci kockázat súlya 70% (1 855 000 × 0,7 = 1 298 500 Ft), és a részvény csődkockázatára is jut 15% (278 250 Ft). Az előadó következtetése: a tőkekövetelmény mindenképpen emelkedni fog, főleg a jelentős részvénykockázatú bankoknál.</p>
</section>

<section class="sec" id="t6-es">
<h2><span class="num">7</span>Miért ES 97,5% a VaR 99% helyett?</h2>
<p>A VaR nem koherens (nem szubadditív), és nem mondja meg, mekkora a veszteség, ha a küszöböt átlépjük. Az ES igen. A 97,5%-os szintet úgy választották, hogy normális eloszlásnál a tőke nagyjából ugyanakkora maradjon, vastag farkú eloszlásnál viszont nőjön. Az alábbi ábra Student-t eloszlással (egységnyi szórásra skálázva) mutatja, hogyan nyílik szét a kettő, ahogy a farok vastagodik (kisebb szabadságfok):</p>
<div class="viz" id="viz-es"></div>
</section>

<section class="sec" id="t6-lh">
<h2><span class="num">8</span>Likviditási horizontok</h2>
<p>A régi szabály minden kockázatra 10 napot feltételezett. Egy nagy forgalmú devizapár (EUR/USD) pozíciója azonban napok alatt lezárható, egy gyengébb minősítésű vállalati kötvényé válságban hónapokig is tarthat. Az FRTB ezért a kockázati tényezőket öt likviditási horizontba sorolja:</p>
<table class="t"><tr><th>Horizont</th><th>Példák (FRTB, 2019)</th></tr>
<tr><td><b>10 nap</b></td><td>Fő devizák kamatai (EUR, USD, GBP, JPY stb.), nagy kapitalizációjú részvények ára, fő devizapárok árfolyama</td></tr>
<tr><td><b>20 nap</b></td><td>Egyéb devizák kamatai, kis kapitalizációjú részvények ára, egyéb devizapárok, befektetési kategóriájú állami hitelfelár, energiaárak</td></tr>
<tr><td><b>40 nap</b></td><td>Befektetési kategóriájú vállalati hitelfelár, spekulatív kategóriájú állami felár, devizavolatilitás</td></tr>
<tr><td><b>60 nap</b></td><td>Spekulatív kategóriájú vállalati felár, kamat- és részvényvolatilitás, egyéb áruk</td></tr>
<tr><td><b>120 nap</b></td><td>Egyéb hitelfelárak (például értékpapírosítások), egyéb áruvolatilitás</td></tr>
</table>
<div class="viz" id="viz-lh"></div>
</section>

<section class="sec" id="t6-sbm">
<h2><span class="num">9</span>Az érzékenységalapú sztenderd módszer (SBM)</h2>
<p>Az FRTB sztenderd módszere már nem fix százalékokkal szorozza a pozíciókat, hanem a <b>kockázati tényezőkre vett érzékenységeket</b> (deltákat) súlyozza és aggregálja, egy belső modellhez hasonló, de előre rögzített korrelációkkal:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Súlyozott érzékenység</span>$$WS_k = RW_k\cdot s_k$$<p>$s_k$: az érzékenység (1 bp-re, illetve 1%-ra), $RW_k$: kockázati súly (kamatnál lejáratonként 1,7%-tól 1,1%-ig, fő devizákra $\sqrt2$-vel osztva).</p></div>
  <div class="fcard"><span class="flabel">2. Kosáron belül</span>$$K_b = \sqrt{\sum_k WS_k^2 + \sum_k\sum_{l \ne k}\rho_{kl}WS_kWS_l}$$<p>Kamatnál $\rho_{kl} = \max\big(e^{-\theta|T_k - T_l|/\min(T_k, T_l)};\ 40\%\big)$, $\theta = 3\%$.</p></div>
  <div class="fcard"><span class="flabel">3. Kosarak között</span>$$\text{Delta} = \sqrt{\sum_b K_b^2 + \sum_b\sum_{c \ne b}\gamma_{bc}S_bS_c}$$<p>A kosár például egy deviza; két deviza kamatkosara között $\gamma = 50\%$.</p></div>
  <div class="fcard"><span class="flabel">4. Három korrelációs forgatókönyv</span>$$\rho^{\text{gyenge}} = \max(2\rho - 1;\ 0{,}75\rho), \quad \rho^{\text{erős}} = \min(1;\ 1{,}25\rho)$$<p>A tőkekövetelmény a három (gyenge, közepes, erős) közül a legnagyobb.</p></div>
</div>
<p>Az előadás 1. példája: egy 0,25 éves és egy 10 éves forint pénzáram (1–1 milliárd Ft, a Magyar Államtól) és egy 5 éves euró pénzáram (1 millió EUR, Commerzbank). A súlyozott érzékenységek: 2 985 030, 58 918 945 (HUF) és 13 791 274 (EUR). Számold végig:</p>
<div class="viz" id="viz-sbm"></div>
</section>

<section class="sec" id="t6-hibak">
<h2><span class="num">10</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A bázeli ajánlás közvetlenül kötelező.”</b><p class="ok">✓ Nem jogszabály; az EU a CRR rendelettel (közvetlenül) és a CRD irányelvvel (átültetve, Hpt.) teszi kötelezővé.</p></div>
  <div class="bad"><b>✗ A belső modell tőkéje egyszerűen a 10 napos VaR.</b><p class="ok">✓ A tegnapi VaR és a 60 napos átlag $m_c$-szeresének maximuma (plusz sVaR, IRC); $m_c \ge 3$.</p></div>
  <div class="bad"><b>✗ Az RWA-t a tőkekövetelményből 8%-kal szorozva számolni.</b><p class="ok">✓ Fordítva: RWA = 12,5 × tőkekövetelmény; a tőkekövetelmény = 8% × RWA.</p></div>
  <div class="bad"><b>✗ „Az FRTB-ben a VaR szintje 97,5%.”</b><p class="ok">✓ Az ES szintje 97,5%; normális eloszlásnál ez ≈ a 99%-os VaR. A visszatesztelés továbbra is VaR-ral (99% és 97,5%) történik.</p></div>
  <div class="bad"><b>✗ Az IRB-t a piaci kockázat módszereként említeni.</b><p class="ok">✓ Az IRB hitelkockázati módszer (banki könyv); a piaci kockázatnál a megfelelője a belső modell (IMA).</p></div>
  <div class="bad"><b>✗ „Az FRTB 2025 óta tőkekövetelmény az EU-ban.”</b><p class="ok">✓ A CRR3 2025-től alkalmazandó, de az FRTB tőkekövetelményként való alkalmazását 2027. január 1-jére halasztották; addig csak jelenteni kellett.</p></div>
</div>
</section>

<section class="sec" id="t6-quiz">
<h2><span class="num">11</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy bank tegnapi 10 napos 99%-os VaR-ja 80 millió Ft, az utolsó 60 nap átlaga 70 millió Ft, az elmúlt 250 napban 6 túllépés volt. Mennyi a belső modell szerinti tőke (1996-os szabály, SRC nélkül) és az RWA?</summary>
<div class="ans">6 túllépés: $m_c = 3{,}5$. $K = \max(80;\ 3{,}5\cdot 70) = 245$ millió Ft. RWA = $12{,}5\cdot 245 = 3\,062{,}5$ millió Ft.</div></details>
<details><summary>Ugyanez Bázel 2.5 szerint, ha a tegnapi stresszelt VaR 150, a 60 napos átlaga 140 millió Ft (m_s = 3)?</summary>
<div class="ans">$K = 245 + \max(150;\ 3\cdot 140) = 245 + 420 = 665$ millió Ft, a stresszelt VaR miatt a tőke több mint két és félszeresére nő.</div></details>
<details><summary>Mennyi a 97,5%-os ES normális eloszlásnál, szórásegységben, és miért választották ezt a szintet?</summary>
<div class="ans">$\varphi(1{,}96)/0{,}025 = 0{,}0584/0{,}025 = 2{,}338$, ami szinte azonos a 99%-os VaR 2,326-os szorzójával. Normális esetben a tőke nem változik, vastag farkú eloszlásnál nő; és az ES koherens kockázati mérték.</div></details>
<details><summary>Két független kockázati osztály 10 napos ES-e: 40 (10 napos horizont) és 30 (60 napos horizont). Mennyi a likviditással korrigált ES?</summary>
<div class="ans">$\sqrt{40^2\cdot 10/10 + 30^2\cdot 60/10} = \sqrt{1\,600 + 5\,400} = \sqrt{7\,000} = 83{,}7$. Horizont nélkül $\sqrt{40^2 + 30^2} = 50$ lenne.</div></details>
<details><summary>Mi a különbség a CRR és a CRD között, és melyik szabályozza a piaci kockázati tőkekövetelmény számítását?</summary>
<div class="ans">A CRR rendelet, közvetlenül alkalmazandó: ez tartalmazza a tőkekövetelmény számítását (1. pillér). A CRD irányelv, a nemzeti jogba kell átültetni: felügyeleti eljárások, pufferek, engedélyezés.</div></details>
<details><summary>Miért mondta az előadó, hogy a magyar gyakorlatban a belső modellt nem alkalmazzák?</summary>
<div class="ans">Mert nem éri meg: a 3-as szorzó és a stresszelt VaR hozzáadása után a tőke nem lesz lényegesen kisebb a sztenderd módszernél, a modell fejlesztése, validálása, engedélyeztetése és folyamatos visszatesztelése viszont drága, a magyar bankok kereskedési könyve pedig viszonylag kicsi.</div></details>
</div>
</section>
`;

  // ---------- 4. Belső modell: visszatesztelés és tőke ----------
  const MC = n => n <= 4 ? 3 : n >= 10 ? 4 : [3.4, 3.5, 3.65, 3.75, 3.85][n - 5];
  function vizIMA(root) {
    const f = frame(root, 'Belső modell: 250 nap visszatesztelés, szorzó és tőkekövetelmény', 'Szimulált kereskedési könyv, a modell szerinti napi szórás 43 millió Ft körül ingadozik (1 napos 99% VaR ≈ 100 millió Ft). Millió forintban.');
    let basel = 1, seed = 3;
    modeButtons(f, ['1996-os szabály', 'Bázel 2.5 (stresszelt VaR-ral)'], i => { basel = i; upd(); }, 1);
    const ratio = slider(f.ctr, { label: 'Valódi szórás / modell szórása', min: 0.8, max: 1.6, step: 0.01, value: 1.0, format: v => n2(v) + '×' }, upd);
    const sfac = slider(f.ctr, { label: 'Stresszelt VaR / VaR', min: 1, max: 3, step: 0.05, value: 1.8, format: v => n2(v) + '×' }, upd);
    const box = document.createElement('div'); box.className = 'controls';
    const nb = document.createElement('button'); nb.className = 'btn'; nb.textContent = 'Új 250 napos minta'; nb.addEventListener('click', () => { seed++; upd(); }); box.appendChild(nb); f.ctr.before(box);
    function upd() {
      const g = rng(seed * 7919), N = 250, sd = [], pl = [], v1 = [];
      for (let t = 0; t < N + 60; t++) { const s = 43 * (1 + 0.25 * Math.sin(t / 37) + 0.1 * Math.sin(t / 9)); sd.push(s); v1.push(2.326 * s); pl.push(ratio.value * s * normal(g)); }
      const days = Array.from({ length: N }, (_, i) => i + 60);
      const ex = days.filter(t => pl[t] < -v1[t]), n = ex.length, mc = MC(n), zone = n <= 4 ? 'zöld' : n <= 9 ? 'sárga' : 'piros';
      const last = N + 59, v10 = t => v1[t] * Math.sqrt(10), avg = days.slice(-60).reduce((a, t) => a + v10(t), 0) / 60;
      const sv = t => v10(t) * sfac.value, savg = days.slice(-60).reduce((a, t) => a + sv(t), 0) / 60, ms = 3;
      const K1 = Math.max(v10(last), mc * avg), K2 = basel ? Math.max(sv(last), ms * savg) : 0, K = K1 + K2;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [50, N + 80], label: 'Nap', format: n0 }, y: { domain: [-260, 200], label: 'Napi eredmény (millió Ft)', format: n0 },
        legend: [{ label: 'Napi P/L', color: C1, point: true }, { label: '−VaR (99%, 1 nap)', color: C4 }, { label: `Túllépés (${n})`, color: C2, point: true }],
        series: [{ type: 'points', data: days.map(t => [t, pl[t]]), color: C1, r: 2.2, ring: false, opacity: 0.7, name: 'P/L' }, { type: 'line', data: days.map(t => [t, -v1[t]]), color: C4, width: 2, name: '−VaR' },
          { type: 'points', data: ex.map(t => [t, pl[t]]), color: C2, r: 5, name: 'Túllépés' }, { type: 'hline', value: 0, color: MUTED, dash: '2 4' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])}. nap<br>${n1(p[1])} millió Ft`,
      });
      f.out.innerHTML = `<span>Túllépések: <b>${n}</b> (várható: 2,5) → <b>${zone}</b> zóna</span><span>m_c = <b>${n2(mc)}</b></span><span>Tőkekövetelmény: <b>${ft(K)} millió Ft</b></span><span>RWA: <b>${ft(12.5 * K)} millió Ft</b></span>`;
      explain(f.calc, null, [
        [`<b>1. Visszatesztelés.</b> 250 napon megszámoljuk, hányszor volt a veszteség nagyobb az előző napi 1 napos 99%-os VaR-nál. Jó modellnél a várható szám \\(250\\cdot 1\\% = 2{,}5\\). Itt ${n} túllépés volt, ${zone} zóna:`,
          String.raw`n = ${n} \;\Rightarrow\; m_c = ${F(mc, 2)} \quad (0\text{–}4: 3;\ 5: 3{,}4;\ 6: 3{,}5;\ 7: 3{,}65;\ 8: 3{,}75;\ 9: 3{,}85;\ \ge 10: 4)`],
        ['<b>A 10 napos VaR</b> a szabályozó engedélyével az 1 napos \\(\\sqrt{10}\\)-szerese. A tegnapi és az utolsó 60 nap átlaga:',
          String.raw`\text{VaR}_{t-1} = ${F(v1[last], 1)}\cdot\sqrt{10} = ${F(v10(last), 1)}, \qquad \overline{\text{VaR}}_{60} = ${F(avg, 1)}`],
        ['<b>Az általános piaci kockázat tőkéje</b>: a tegnapi VaR és a szorzott átlag közül a nagyobb (normál piacon szinte mindig a szorzott átlag):',
          String.raw`\max\big(${F(v10(last), 1)};\ ${F(mc, 2)}\cdot ${F(avg, 1)}\big) = ${F(K1, 1)}`],
        [basel ? '<b>4. Stresszelt VaR</b> (Bázel 2.5): ugyanez a modell egy 12 hónapos stresszidőszakra kalibrálva, \\(m_s = 3\\) szorzóval:' : '<b>4.</b> Az 1996-os szabályban nincs stresszelt VaR (az egyedi kockázat SRC-jét itt elhagyjuk).',
          basel ? String.raw`\max\big(${F(sv(last), 1)};\ 3\cdot ${F(savg, 1)}\big) = ${F(K2, 1)}` : null],
        ['<b>Tőkekövetelmény és RWA.</b> A 12,5-es szorzóval a piaci kockázat „kockázattal súlyozott eszközértékké” alakul, és összeadható a hitelkockázati RWA-val:',
          String.raw`K = ${F(K1, 1)}${basel ? ` + ${F(K2, 1)}` : ''} = ${F(K, 1)}, \qquad \text{RWA} = 12{,}5\cdot ${F(K, 1)} = ${FT(12.5 * K)} \text{ millió Ft}`],
        ['Ha a modell alábecsüli a szórást (az arány 1 fölött), a túllépések száma gyorsan nő: 1,2-es aránynál a várható túllépés már kb. 6, 1,4-nél kb. 12. A szorzó emelkedése így „bünteti” az alábecslést. A véletlen miatt jó modellnél is előfordul 5–6 túllépés (elsőfajú hiba).', null],
      ]);
    }
    upd();
  }

  // ---------- 7. ES 97,5% vs VaR 99% ----------
  function vizES(root) {
    const f = frame(root, 'VaR 99% és ES 97,5% vastag farkú eloszlásnál', 'Student-t eloszlás egységnyi szórásra skálázva; a szabadságfok csökkenésével vastagodik a farok. A szaggatott vonalak a normális eloszlás értékei.');
    const nu = slider(f.ctr, { label: 'Szabadságfok ν', min: 3, max: 30, step: 0.5, value: 5, format: n1 }, upd);
    const cache = {};
    const calc = v => { if (cache[v]) return cache[v]; const sc = Math.sqrt((v - 2) / v);
      const q99 = tq(0.01, v), q975 = tq(0.025, v), es = tpdf(q975, v) * (v + q975 * q975) / (v - 1) / 0.025;
      const es99 = tpdf(q99, v) * (v + q99 * q99) / (v - 1) / 0.01;
      return (cache[v] = { var99: q99 * sc, es975: es * sc, var975: q975 * sc, es99: es99 * sc }); };
    const NU = []; for (let v = 3; v <= 30; v += 0.5) NU.push(v);
    function upd() {
      const v = nu.value, r = calc(v), zN = 2.326, eN = normPdf(1.96) / 0.025;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [3, 30], label: 'Szabadságfok ν', format: n0 }, y: { domain: [1.8, 3.4], label: 'Szórásegységben', format: n1 },
        legend: [{ label: 'VaR 99%', color: C1 }, { label: 'ES 97,5%', color: C4 }, { label: 'Normális: 2,326 és 2,338', color: MUTED }],
        series: [{ type: 'line', data: NU.map(x => [x, calc(x).var99]), color: C1, width: 2.5, name: 'VaR 99%' }, { type: 'line', data: NU.map(x => [x, calc(x).es975]), color: C4, width: 2.5, name: 'ES 97,5%' },
          { type: 'hline', value: zN, color: MUTED, dash: '6 4' }, { type: 'hline', value: eN, color: MUTED, dash: '2 4' }, { type: 'vline', value: v, color: MUTED, dash: '3 3' },
          { type: 'points', data: [[v, r.var99]], color: C1, r: 5, name: 'VaR 99%' }, { type: 'points', data: [[v, r.es975]], color: C4, r: 5, name: 'ES 97,5%' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>ν = ${n1(p[0])}<br>${n3(p[1])} σ`,
      });
      f.out.innerHTML = `<span>ν = ${n1(v)}: VaR 99% = <b>${n3(r.var99)} σ</b></span><span>ES 97,5% = <b>${n3(r.es975)} σ</b></span><span>Arány: <b>${n3(r.es975 / r.var99)}</b> (normálisnál ${n3(eN / zN)})</span><span>ES 99% = ${n3(r.es99)} σ</span>`;
      explain(f.calc, null, [
        ['<b>Normális eloszlás.</b> A 97,5%-os ES a 2,5%-os farok átlaga; a 99%-os VaR szinte ugyanakkora:', String.raw`\text{ES}_{97{,}5\%} = \frac{\varphi(1{,}960)}{0{,}025} = \frac{0{,}0584}{0{,}025} = ${F(eN, 3)}, \qquad \text{VaR}_{99\%} = 2{,}326`],
        [`<b>2. Student-t eloszlás ν = ${n1(v)} szabadságfokkal.</b> A kvantilist és a farokátlagot a t-eloszlásra számoljuk, majd \\(\\sqrt{(\\nu - 2)/\\nu}\\)-vel skálázzuk, hogy a szórás 1 legyen:`,
          String.raw`\text{VaR}_{99\%} = t_{0{,}99}\sqrt{\tfrac{\nu - 2}{\nu}} = ${F(r.var99, 3)}, \qquad \text{ES}_{97{,}5\%} = \frac{f_\nu(t_{0{,}975})}{0{,}025}\cdot\frac{\nu + t_{0{,}975}^2}{\nu - 1}\sqrt{\tfrac{\nu - 2}{\nu}} = ${F(r.es975, 3)}`],
        ['<b>Az eltérés.</b> Vastag faroknál a 97,5%-os ES-t a szélsőséges veszteségek felfelé húzzák, a 99%-os VaR viszont csak egy pont az eloszláson. Ezért az FRTB-ben a vastag farkú portfóliók tőkéje relatíve nő:',
          String.raw`\frac{\text{ES}_{97{,}5\%}}{\text{VaR}_{99\%}} = ${F(r.es975 / r.var99, 3)} \quad\text{vs.}\quad ${F(eN / zN, 3)} \text{ (normális)}`],
        [`ν = ${n1(v)} mellett a normálishoz képest a 99%-os VaR ${p0(r.var99 / zN - 1)}-kal, a 97,5%-os ES ${p0(r.es975 / eN - 1)}-kal nagyobb. A VaR csak egy pont az eloszláson, az ES a teljes farok átlaga, ezért a farok vastagodására erősebben reagál.`, null],
      ]);
    }
    upd();
  }

  // ---------- 8. Likviditási horizont ----------
  function vizLH(root) {
    const f = frame(root, 'Likviditással korrigált ES: a horizontok hatása', 'Öt független kockázati osztály 10 napos ES-e (millió Ft). Az osztályok saját horizontjukkal skálázódnak.');
    const LH = [10, 20, 40, 60, 120], lab = ['10 nap (fő kamatok, devizák, nagy részvények)', '20 nap (kis részvények, egyéb devizák)', '40 nap (IG vállalati felár)', '60 nap (HY felár, volatilitások)', '120 nap (egyéb hitelfelárak)'];
    const def = [50, 20, 25, 15, 10];
    const sl = LH.map((h, i) => slider(f.ctr, { label: `${h} napos osztály ES-e`, min: 0, max: 80, step: 1, value: def[i], format: n0 }, upd));
    function upd() {
      const e = sl.map(s => s.value), es10 = Math.sqrt(e.reduce((a, x) => a + x * x, 0));
      const cum = LH.map((_, j) => Math.sqrt(e.slice(j).reduce((a, x) => a + x * x, 0)));
      const terms = LH.map((h, j) => j === 0 ? cum[0] ** 2 : (cum[j] * Math.sqrt((LH[j] - LH[j - 1]) / 10)) ** 2);
      const esLA = Math.sqrt(terms.reduce((a, b) => a + b, 0)), es120 = es10 * Math.sqrt(12);
      const mx = Math.max(es120, esLA) * 1.05;
      f.plot.innerHTML = `<div class="dbars">${e.map((x, i) => dbar(lab[i], x * Math.sqrt(LH[i] / 10), mx, `${n0(x)} → ${n1(x * Math.sqrt(LH[i] / 10))}`)).join('')}${dbar('ES 10 napra, horizont nélkül', es10, mx, n1(es10), true)}${dbar('Likviditással korrigált ES (FRTB)', esLA, mx, n1(esLA), true)}${dbar('Ha minden 120 napos lenne', es120, mx, n1(es120))}</div>`;
      f.out.innerHTML = `<span>10 napos ES: <b>${n1(es10)}</b></span><span>Likviditással korrigált: <b>${n1(esLA)}</b> (${n2(esLA / es10)}×)</span>`;
      explain(f.calc, null, [
        ['<b>A 10 napos ES</b> független osztályokkal a négyzetösszeg gyöke (a korreláció itt 0):', String.raw`\text{ES}_{10} = \sqrt{${e.map(x => F(x, 0) + '^2').join(' + ')}} = ${F(es10, 2)}`],
        ['<b>A kaszkád:</b> \\(\\text{ES}_T(P, j)\\) az ES, ha csak a legalább \\(LH_j\\) horizontú osztályokat sokkoljuk:', String.raw`\text{ES}_T(P, j) = (${cum.map(x => F(x, 1)).join(';\ ')})`],
        ['<b>A likviditással korrigált ES</b>: minden lépcső a két szomszédos horizont különbségének gyökével skálázódik:',
          String.raw`\text{ES} = \sqrt{${F(cum[0], 1)}^2 + ${cum.slice(1).map((c, j) => `\\big(${F(c, 1)}\\sqrt{${LH[j + 1] - LH[j]}/10}\\big)^2`).join(' + ')}} = ${F(esLA, 2)}`],
        ['<b>Függetlenségnél ugyanez egyszerűbben</b>: minden osztály a saját horizontja gyökével skálázódik:', String.raw`\text{ES} = \sqrt{\sum_j e_j^2\,\frac{LH_j}{10}} = \sqrt{${e.map((x, i) => `${F(x, 0)}^2\\cdot ${LH[i] / 10}`).join(' + ')}} = ${F(esLA, 2)}`],
        ['A régi szabály minden tényezőre 10 napot vett: ez a likvid piacokon túl sok, az illikvidekben túl kevés. Ha a portfólió súlya az illikvid (40–120 napos) tényezőkön van, az FRTB tőkéje jelentősen nő.', null],
      ]);
    }
    upd();
  }

  // ---------- 9. SBM ----------
  function vizSBM(root) {
    const f = frame(root, 'FRTB SBM: a delta kockázat aggregálása (előadás 1. példája)', 'Súlyozott érzékenységek: HUF 0,25 év 2 985 030; HUF 10 év 58 918 945; EUR 5 év 13 791 274 (Ft).');
    const rho = slider(f.ctr, { label: 'Kosáron belüli korreláció ρ (HUF 0,25 és 10 év)', min: 0.4, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const gam = slider(f.ctr, { label: 'Kosarak közötti korreláció γ (HUF–EUR)', min: 0, max: 1, step: 0.01, value: 0.5, format: p0 }, upd);
    const a = 2985030, b = 58918945, e = 13791274;
    function upd() {
      const r = rho.value, g = gam.value;
      const Kb = x => Math.sqrt(a * a + b * b + 2 * x * a * b), K = (x, y) => { const k = Kb(x); return Math.sqrt(k * k + e * e + 2 * y * k * e); };
      const lo = x => Math.max(2 * x - 1, 0.75 * x), hi = x => Math.min(1, 1.25 * x);
      const sc = [['Gyenge korreláció', lo(r), lo(g)], ['Közepes (alap)', r, g], ['Erős korreláció', hi(r), hi(g)]].map(([l, x, y]) => ({ l, x, y, v: K(x, y) }));
      const best = sc.reduce((m, s) => s.v > m.v ? s : m, sc[0]), mx = (a + b + e) * 1.02;
      const M = v => n2(v / 1e6) + ' M';
      f.plot.innerHTML = `<div class="dbars">${dbar('Súlyozott érzékenységek összege (ρ = 1)', a + b + e, mx, M(a + b + e))}${sc.map(s => dbar(`${s.l}: ρ = ${p1(s.x)}, γ = ${p1(s.y)}`, s.v, mx, M(s.v), s === best)).join('')}${dbar('Ha nem lenne korreláció (ρ = γ = 0)', Math.sqrt(a * a + b * b + e * e), mx, M(Math.sqrt(a * a + b * b + e * e)))}</div>`;
      f.out.innerHTML = `<span>HUF kosár K_b = <b>${ft(Kb(r))} Ft</b></span><span>Delta kockázat (közepes) = <b>${ft(sc[1].v)} Ft</b></span><span>Tőkekövetelmény (max) = <b>${ft(best.v)} Ft</b> (${best.l.toLowerCase()})</span>`;
      explain(f.calc, null, [
        ['<b>A forint kosár</b>: a két forint érzékenység a lejárati korrelációval aggregálódik. A korreláció képlete \\(\\max(e^{-0{,}03\\cdot 9{,}75/0{,}25}; 40\\%) = \\max(0{,}31; 0{,}4) = 40\\%\\):',
          String.raw`K_{\text{HUF}} = \sqrt{${FT(a)}^2 + ${FT(b)}^2 + 2\cdot ${F(r, 2)}\cdot ${FT(a)}\cdot ${FT(b)}} = ${FT(Kb(r))}`],
        ['<b>A delta kockázat</b>: a két devizakosár (HUF, EUR) a \\(\\gamma\\) korrelációval:',
          String.raw`\sqrt{${FT(Kb(r))}^2 + ${FT(e)}^2 + 2\cdot ${F(g, 2)}\cdot ${FT(Kb(r))}\cdot ${FT(e)}} = ${FT(sc[1].v)}`],
        ['<b>Gyenge és erős korrelációs forgatókönyv</b>: \\(\\rho^{\\text{gyenge}} = \\max(2\\rho - 1; 0{,}75\\rho)\\), \\(\\rho^{\\text{erős}} = \\min(1; 1{,}25\\rho)\\), ugyanígy \\(\\gamma\\)-ra:',
          String.raw`\text{gyenge: } ${FT(sc[0].v)}, \qquad \text{erős: } ${FT(sc[2].v)}`],
        ['<b>A tőkekövetelmény</b> a három forgatókönyv maximuma:', String.raw`K = \max(${FT(sc[0].v)};\ ${FT(sc[1].v)};\ ${FT(sc[2].v)}) = ${FT(best.v)} \text{ Ft}`],
        ['Az előadás táblázata a közepes forgatókönyvre ugyanezt adja (60 175 180 és 68 125 942 Ft); a gyenge és erős forgatókönyvre 66 455 832 és 70 097 039 Ft-ot közöl, ami a fenti képletekkel számolt értéktől kis mértékben eltér (valószínűleg kerekítés vagy részletszabály miatt). Mivel minden pozíció long (azonos előjelű érzékenység), itt az erős korreláció a legrosszabb; vegyes előjelű könyvnél a gyenge is lehet az.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t06'] = {
    glossary: {
      defs: {
        mc: ['Szorzó (m_c)', 'A belső modell VaR-jának szabályozói szorzója: legalább 3, a visszatesztelés túllépései alapján legfeljebb 4 (FRTB-ben 1,5 + többlet).'],
        ms: ['Szorzó (m_s)', 'A stresszelt VaR szorzója, legalább 3.'], K: ['Tőkekövetelmény (K)', 'A szabályozás szerint tartandó minimális szavatoló tőke az adott kockázatra.'],
        RWA: ['RWA', 'Kockázattal súlyozott eszközérték; piaci kockázatnál 12,5 × tőkekövetelmény.'], LH: ['Likviditási horizont (LH)', '10, 20, 40, 60 vagy 120 nap az FRTB-ben.'],
        WS: ['Súlyozott érzékenység (WS)', 'WS_k = RW_k · s_k: a kockázati súllyal szorzott érzékenység.'], Kb: ['Kosár-követelmény (K_b)', 'Egy kosáron (például egy deviza kamatkockázata) belül aggregált tőke.'],
        rho: ['ρ (kosáron belül)', 'Kockázati tényezők közötti korreláció egy kosáron belül.'], gam: ['γ (kosarak között)', 'Két kosár közötti korreláció az SBM-ben.'],
        ES: ['Expected shortfall (ES)', 'A VaR-nál rosszabb veszteségek átlaga; az FRTB-ben 97,5%-os szinten.'], nu: ['Szabadságfok (ν)', 'A Student-t eloszlás paramétere; kisebb ν: vastagabb farok.'],
        T: ['T', 'Alap horizont, 10 nap.'], sVaR: ['Stresszelt VaR (sVaR)', 'A VaR-modell egy 12 hónapos stresszidőszakra kalibrálva.'],
      },
      symbols: [
        [String.raw`m_c`, 'mc'], [String.raw`m_s`, 'ms'], [String.raw`K_b`, 'Kb'], [String.raw`K_\{\\text\{[^}]*\}\}`, 'K'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'],
        [String.raw`\\text\{RWA\}`, 'RWA'], [String.raw`LH_(?:j|\{j - 1\}|\{j-1\})`, 'LH'], [String.raw`WS_(?:k|l)`, 'WS'], [String.raw`\\rho(?:_\{kl\})?(?:\^\{\\text\{[^}]*\}\})?`, 'rho'],
        [String.raw`\\gamma(?:_\{bc\})?`, 'gam'], [String.raw`\\text\{ES\}`, 'ES'], [String.raw`\\nu(?![A-Za-z])`, 'nu'], [String.raw`\\text\{sVaR\}`, 'sVaR'],
      ],
      terms: [
        ['kereskedési könyv', 'Kereskedési könyv', 'Kereskedési szándékkal tartott pozíciók; piaci kockázati tőke vonatkozik rájuk.'], ['banki könyv', 'Banki könyv', 'Hitelek, lejáratig tartott papírok; hitelkockázati tőke.'],
        ['belső modell', 'Belső modell (IMA)', 'A bank saját, engedélyezett VaR/ES-modellje a piaci kockázati tőkéhez.'], ['sztenderd módszer', 'Sztenderd módszer', 'A szabályozó által előírt súlyokkal és képlettel számolt tőke.'],
        ['stresszelt VaR', 'Stresszelt VaR', 'Egy 12 hónapos stresszidőszakra kalibrált VaR (Bázel 2.5).'], ['FRTB', 'FRTB', 'Fundamental Review of the Trading Book: a kereskedési könyv szabályozásának alapvető felülvizsgálata (2016, 2019).'],
        ['likviditási horizont', 'Likviditási horizont', 'Az idő, amely alatt a pozíció stresszben is lezárható: 10–120 nap.'], ['visszatesztel', 'Visszatesztelés', 'A VaR-előrejelzések összevetése a tényleges eredményekkel.'],
        ['CRR', 'CRR', '575/2013/EU rendelet: a tőkekövetelmény közvetlenül alkalmazandó szabályai (CRR2: 2019/876, CRR3: 2024/1623).'], ['CRD', 'CRD', 'Tőkekövetelmény-irányelv: nemzeti jogba ültetendő (Hpt.).'],
        ['EBA', 'EBA', 'Európai Bankhatóság: technikai sztenderdek, jelentési táblák.'], ['IRB', 'IRB', 'Belső minősítésen alapuló hitelkockázati módszer (PD, LGD, EAD).'],
        ['szavatoló tőke', 'Szavatoló tőke', 'CET1 + AT1 + Tier 2: a veszteségek fedezésére szolgáló saját forrás.'], ['tőkemegfelelés', 'Tőkemegfelelés', 'Szavatoló tőke / RWA ≥ 8% (plusz pufferek).'],
        ['kimeneti küszöb', 'Kimeneti küszöb (output floor)', 'A belső modellekkel számolt RWA nem lehet kisebb a sztenderd 72,5%-ánál.'], ['érzékenységalapú', 'Érzékenységalapú módszer (SBM)', 'Az FRTB sztenderd módszere: súlyozott delta, vega, görbület érzékenységek aggregálása.'],
        ['nem modellezhető', 'Nem modellezhető kockázati tényező (NMRF)', 'Kevés valós árral rendelkező tényező; stresszforgatókönyvvel kell tőkét tartani rá.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizIMA(c.querySelector('#viz-ima')); vizES(c.querySelector('#viz-es')); vizLH(c.querySelector('#viz-lh')); vizSBM(c.querySelector('#viz-sbm'));
      wireJumps(c);
    },
  };
})();
