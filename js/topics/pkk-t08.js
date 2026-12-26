/* PKK · 8. tétel: a bázeli szabályozás alakulása (Bázel I, Bázel II), a hitelkockázati tőkekövetelmény számításának
   módszerei (sztenderd, alap és fejlett IRB), PD, LGD, EAD, M, a kockázati súlyfüggvény (tőkefüggvény).
   Források: PKK szóbeli tételsor (2024), PKK 6. előadás (Öcsi B.: hitelkockázati fogalmak, PD, LGD, EAD, EL),
   PKK 7. előadás (Öcsi B.: Bázel I logikája, Bázel II módszerek, sztenderd szegmentáció és kockázati súlyok,
   IRB tőkefüggvény, 5+2 tőkefüggvény, Vasicek/IRB levezetés, KKV-szorzó), Hull: Risk Management and Financial
   Institutions, 25. fejezet (Cooke-ráta, CEM, nettósítás, Bázel II sztenderd és IRB, 25.1–25.8. példa),
   575/2013/EU rendelet (CRR) 111–191. cikk, CRR3 (2024/1623). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- Az IRB tőkefüggvény (CRR 153–154. cikk, Hull 25.8) ----------
  const G999 = normInv(0.999);
  const mix = (pd, k, lo, hi) => { const w = (1 - Math.exp(-k * pd)) / (1 - Math.exp(-k)); return lo * w + hi * (1 - w); };
  const CLS = [
    { nm: 'Vállalati', sh: 'vállalati', R: pd => mix(pd, 50, 0.12, 0.24), ma: true, lgd: 0.45, floor: 0.0003 },
    { nm: 'KKV (árbevétel S)', sh: 'KKV', R: (pd, S) => mix(pd, 50, 0.12, 0.24) - 0.04 * (1 - (Math.min(50, Math.max(5, S)) - 5) / 45), ma: true, lgd: 0.45, floor: 0.0003 },
    { nm: 'Lakossági jelzálog', sh: 'jelzálog', R: () => 0.15, ma: false, lgd: 0.25, floor: 0.0003 },
    { nm: 'Megújuló lakossági', sh: 'megújuló', R: () => 0.04, ma: false, lgd: 0.45, floor: 0.0003 },
    { nm: 'Egyéb lakossági', sh: 'egyéb lakossági', R: pd => mix(pd, 35, 0.03, 0.16), ma: false, lgd: 0.45, floor: 0.0003 },
  ];
  const bM = pd => Math.pow(0.11852 - 0.05478 * Math.log(pd), 2);
  const wcdr = (pd, R, q = 0.999) => normCdf((normInv(pd) + Math.sqrt(R) * normInv(q)) / Math.sqrt(1 - R));
  function irb(ci, pd, lgd, M, S) {
    const c = CLS[ci], R = c.R(pd, S), W = wcdr(pd, R), b = bM(pd), MA = c.ma ? (1 + (M - 2.5) * b) / (1 - 1.5 * b) : 1;
    const K = lgd * (W - pd) * MA; return { R, W, b, MA, K, RW: 12.5 * K };
  }
  // Vasicek-eloszlás: a nagy portfólió nemteljesítési rátájának sűrűsége
  const vasDens = (x, pd, R) => { const z = normInv(x), a = normInv(pd); return Math.sqrt((1 - R) / R) * Math.exp(0.5 * z * z - Math.pow(Math.sqrt(1 - R) * z - a, 2) / (2 * R)); };

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    b1: { w: 900, h: 300, aria: 'Bázel I: a kockázattal súlyozott eszközök számítása',
      nodes: { A: party(120, 50, 'Mérlegen belüli eszköz', 'hitel, kötvény, jelzálog', 'me', 210), O: party(120, 150, 'Mérlegen kívüli tétel', 'garancia, hitelkeret', 'me', 210), D: party(120, 250, 'OTC derivatíva', 'swap, forward, opció', 'me', 210),
        CF: party(400, 150, 'Hitelegyenértékes', 'konverziós tényező (CF)', 'ccp', 210), CE: party(400, 250, 'Hitelegyenértékes', 'max(V, 0) + a·L', 'ccp', 210),
        W: party(640, 150, 'Kockázati súly', '0%, 20%, 50%, 100%', 'mkt', 180), R: party(820, 150, 'RWA', 'Σ súly × összeg', 'bank', 120) },
      edges: [{ from: 'A', to: 'W', color: 'c1' }, { from: 'O', to: 'CF', color: 'c1' }, { from: 'D', to: 'CE', color: 'c1' }, { from: 'CF', to: 'W', color: 'c1' }, { from: 'CE', to: 'W', color: 'c1' }, { from: 'W', to: 'R', color: 'c3' }],
      caption: 'A Cooke-ráta (1988): szavatoló tőke / RWA ≥ 8%. A mérlegen belüli eszközök közvetlenül kapnak súlyt; a mérlegen kívüli tételeket előbb konverziós tényezővel, a derivatívákat a jelenlegi kitettség + pótlék (CEM) módszerrel „hitelegyenértékessé” alakítjuk. A súly csak a partner típusától függ (OECD-állam 0%, OECD-bank 20%, jelzálog 50%, vállalat 100%).' },
    irb: { w: 900, h: 300, aria: 'Az IRB tőkefüggvény bemenetei',
      nodes: { PD: party(110, 45, 'PD', 'mindig a bank becsüli', 'bank', 180), LGD: party(110, 115, 'LGD', 'F-IRB: 45%; A-IRB: bank', 'mkt', 180), M: party(110, 185, 'M (lejárat)', 'F-IRB: 2,5 év; A-IRB: bank', 'mkt', 180), EAD: party(110, 255, 'EAD', 'F-IRB: CF; A-IRB: bank', 'mkt', 180),
        T: party(450, 100, 'Tőkefüggvény', 'Vasicek, 99,9%, 1 év', 'ccp', 200), R: party(450, 215, 'Korreláció R', 'szabályozói képlet, PD-függő', '', 220), K: party(760, 255, 'K és RWA', 'RWA = 12,5 · K · EAD', 'me', 200) },
      edges: [{ from: 'PD', to: 'T', color: 'c1' }, { from: 'LGD', to: 'T', color: 'c1' }, { from: 'M', to: 'T', color: 'c1' }, { from: 'EAD', to: 'K', color: 'c1' }, { from: 'R', to: 'T', color: 'c4' }, { from: 'T', to: 'K', color: 'c3' }],
      caption: 'Az IRB tőkefüggvényt a jogszabály rögzíti; a bank „csak” a paramétereket adja. Alap IRB-nél (F-IRB) csak a PD saját becslés, az LGD, a hitelkonverziós tényező és a lejárat felügyeleti érték; fejlett IRB-nél (A-IRB) mind a négy. Lakossági kitettségnél nincs alap módszer: a bank a PD-t, LGD-t és CF-et is becsüli. A korrelációt a szabályozó adja, eszközosztályonként, többnyire a PD függvényében.' },
    gar: { w: 860, h: 230, aria: 'Garancia: a kockázati súly helyettesítése',
      nodes: { B: party(120, 115, 'Bank', 'hitelező', 'me', 140), D: party(440, 50, 'Adós', 'BBB, súly 100%', 'mkt', 180), G: party(440, 185, 'Kezes (garantőr)', 'AA, súly 20%', 'bank', 200), R: party(750, 115, 'Kockázati súly', 'a fedezett részre 20%', 'ccp', 180) },
      edges: [{ from: 'B', to: 'D', label: 'hitel', color: 'c1' }, { from: 'G', to: 'B', label: 'garancia', color: 'c3' }, { from: 'D', to: 'R', color: 'c2', dash: '5 4' }, { from: 'G', to: 'R', color: 'c3' }],
      caption: 'Helyettesítési elv (substitution): a garantált részre a kezes kockázati súlya érvényes. Ez túlbecsli a kockázatot, mert veszteség csak akkor van, ha az adós és a kezes is nem teljesít (kettős nemteljesítés); Bázel II ezért alternatívaként megengedi a garancia nélküli tőke (0,15 + 160·PD_kezes)-szeresét.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 8. tétel</p>
  <h1>Bázel I, Bázel II és a hitelkockázati tőkekövetelmény</h1>
  <p class="hero-lead">A bank tőkekövetelményének legnagyobb része a hitelkockázatból jön. Ez a tétel azt mutatja meg, hogyan lett az 1988-as egyszerű súlyozásból (Bázel I) kockázatérzékeny, PD-n, LGD-n és EAD-n alapuló tőkefüggvény (Bázel II IRB), honnan jön ez a függvény (Vasicek-modell, 99,9%-os VaR), és mit jelent a gyakorlatban egy vállalati hitel vagy egy jelzáloghitel tőkéje.</p>
  <div class="hero-formula">$$K = \htmlClass{c-beta}{\text{LGD}}\cdot\Big[N\Big(\frac{N^{-1}(\text{PD}) + \sqrt{R}\,N^{-1}(0{,}999)}{\sqrt{1 - R}}\Big) - \text{PD}\Big]\cdot \text{MA}, \qquad \htmlClass{c-prem}{\text{RWA} = 12{,}5\cdot K\cdot\text{EAD}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>veszteségráta nemteljesítéskor</span><span><i class="c-prem-bg"></i>kockázattal súlyozott eszközérték</span></div>
  </div>
  <ol class="story">
    <li><a href="#t8-bazel1"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="44" width="18" height="12" fill="currentColor"/><rect x="36" y="38" width="18" height="18" fill="currentColor"/><rect x="62" y="28" width="18" height="28" fill="currentColor"/><rect x="88" y="10" width="18" height="46" fill="var(--hero-accent)"/></svg><b>1. Bázel I</b><span>4 súly, 8%</span></a></li>
    <li><a href="#t8-sztenderd"><svg viewBox="0 0 120 64" aria-hidden="true"><text x="10" y="40" font-size="20" fill="currentColor" font-weight="700">AA</text><text x="48" y="40" font-size="20" fill="currentColor" font-weight="700">A</text><text x="72" y="40" font-size="20" fill="var(--hero-accent)" font-weight="700">BBB</text></svg><b>2. Sztenderd</b><span>külső minősítés</span></a></li>
    <li><a href="#t8-irb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 20, 60 12, 112 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H112" stroke="currentColor" stroke-width="1.5"/></svg><b>3. IRB</b><span>tőkefüggvény</span></a></li>
    <li><a href="#t8-vasicek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 20 56, 26 10, 40 10 C 56 10, 70 50, 112 54" stroke="currentColor" stroke-width="2" fill="none"/><path d="M92 54 L92 30" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>4. Vasicek</b><span>99,9% VaR</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t8-hatter">Elmélet</a><a href="#t8-bazel1">Bázel I</a><a href="#t8-bazel2">Bázel II</a><a href="#t8-sztenderd">Sztenderd módszer</a><a href="#t8-parameterek">PD, LGD, EAD, M</a>
  <a href="#t8-irb">IRB tőkefüggvény</a><a href="#t8-vasicek">Vasicek-modell</a><a href="#t8-osszevetes">Három korszak</a><a href="#t8-el">EL és értékvesztés</a><a href="#t8-bazel3">Bázel III, CRR3</a>
  <a href="#t8-folyamat">Folyamat</a><a href="#t8-hibak">Hibák</a><a href="#t8-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t8-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Hitelkockázat</b><i>credit risk</i><p>Az előadás (MNB-definíció) szerint a szerződéses partnerek nem, vagy nem a szerződés szerinti teljesítéséből eredő veszteség veszélye. Fajtái: hitelezési kockázat (hitel, garancia), partnerkockázat (derivatíva partnere), kibocsátói kockázat (kötvény, részvény kibocsátója), elszámolási kockázat.</p></div>
  <div><b>Nemteljesítés</b><i>default</i><p>A partner nem teljesít szerződésszerűen. Értékpapírnál: nem fizet a határidőben (esetleg türelmi idő után). Hitelnél a bázeli (CRR 178. cikk) definíció lazább: 90 napnál régebbi lényeges késedelem, vagy valószínűtlen, hogy biztosíték érvényesítése nélkül fizetni fog.</p></div>
  <div><b>PD</b><i>probability of default</i><p>Annak valószínűsége, hogy az adós adott időtávon (a szabályozásban 1 év) belül nemteljesítővé válik. Az előadás szerint a hitelkockázat első kockázati tényezője. A 9–10. tétel a becslését részletezi (historikus, CDS-felár, Merton).</p></div>
  <div><b>LGD</b><i>loss given default</i><p>Nemteljesítés esetén a kitettség elveszett hányada: $\text{LGD} = 1 - \text{megtérülési ráta}$. A megtérülés a behajtásból, fedezet értékesítéséből jön. Hull adatai szerint egy fedezetlen elsőbbségi kötvénynél az átlagos LGD kb. 63%.</p></div>
  <div><b>EAD</b><i>exposure at default</i><p>A nemteljesítés pillanatában várhatóan fennálló teljes követelés. Hitelnél többnyire a fennálló tőke plusz a még le nem hívott hitelkeret várhatóan lehívott része; derivatívánál modellezni kell (a jövőbeli pozitív piaci érték, 12. tétel).</p></div>
  <div><b>M</b><i>effective maturity</i><p>A kitettség hátralévő effektív (pénzárammal súlyozott, átlagidő-jellegű) lejárata években. Hosszabb lejáratnál nagyobb az esélye, hogy az adós minősége romlik, ezért több tőke kell; alapesetben 2,5 év.</p></div>
  <div><b>Várható veszteség</b><i>expected loss, EL</i><p>$\text{EL} = \text{PD}\cdot\text{LGD}\cdot\text{EAD}$: az átlagos, „előre látható” veszteség. A bank az árazásban (kamatfelár) és az értékvesztésben (céltartalék) fedezi, nem a tőkében.</p></div>
  <div><b>Nem várt veszteség</b><i>unexpected loss, UL</i><p>A veszteség egy magas kvantilise (VaR) és a várható veszteség különbsége. Ezt kell a tőkének fedeznie: az IRB-ben a 99,9%-os, egyéves veszteség mínusz EL.</p></div>
  <div><b>Kockázati súly és RWA</b><i>risk weight</i><p>A kockázati súly (RW) százalék, amellyel a kitettséget szorozzuk; a súlyozott összeg az RWA. A tőkekövetelmény az RWA 8%-a, vagyis egy 100%-os súlyú hitel 8%-nyi tőkét köt le.</p></div>
  <div><b>Hitelkonverziós tényező</b><i>credit conversion factor, CF</i><p>A mérlegen kívüli tételek (garancia, le nem hívott hitelkeret) mérlegen belüli megfelelőjének aránya: mekkora része válik várhatóan valódi kitettséggé, mire az adós nemteljesít.</p></div>
  <div><b>Külső hitelminősítő</b><i>ECAI</i><p>Elismert hitelminősítő intézet (S&P, Moody's, Fitch). A sztenderd módszer az ő minősítéseiket hat hitelminőségi besorolásba (CQS 1–6) képezi le, és ehhez rendel súlyt.</p></div>
  <div><b>Hitelkockázat-mérséklés</b><i>credit risk mitigation, CRM</i><p>Fedezetek, garanciák, hitelderivatívák és nettósítás elismerése a tőkeszámításban: a fedezett rész kisebb súlyt kap, vagy csökkenti a kitettséget, illetve az LGD-t.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A Bázeli Bankfelügyeleti Bizottság (BCBS) 1974 óta működik a Nemzetközi Fizetések Bankja (BIS, „a jegybankok bankja”, 1930) szervezésében. A 80-as években a nemzetközi bankok tőkéje vészesen csökkent (latin-amerikai adósságválság), és a különböző országok eltérő szabályai versenyelőnyt adtak a lazább szabályozású bankoknak. Az <b>1988-as Bázeli Tőkeegyezmény</b> (Bázel I) a 12 tagország közös minimuma lett, kulcsa a Bank of Englandből érkezett Peter Cooke-ról elnevezett <b>Cooke-ráta</b>: a szavatoló tőke legalább a kockázattal súlyozott eszközök 8%-a. Hull szerint, bár sokan bírálták túlzott egyszerűsége miatt, hatalmas eredmény volt: a bankok ettől kezdve rendszeresen mérték és kezelték a kockázataikat.</p>
<p>A gyengesége gyorsan kiderült: az előadás szavaival „nem kockázatérzékeny”, ad hoc súlyokat használ, „szovjet borotva” (one-size-fits-all), és csak a hitelkockázattal foglalkozik. Egy AAA-s és egy csőd szélén álló vállalat hitele ugyanazt a 100%-os súlyt kapta, ami szabályozói arbitrázsra ösztönzött: a bankok a jó hiteleket értékpapírosították, a kockázatosakat megtartották. A <b>Bázel II</b> (1999-es konzultáció, 2004-es végleges szöveg, az EU-ban 2007–2008-tól) ezért választást kínál: a <b>sztenderd módszer</b> a külső minősítésekhez köti a súlyt, a <b>belső minősítésen alapuló (IRB)</b> módszer pedig a bank saját PD- (és LGD-, EAD-) becsléseiből, egy VaR-logikájú tőkefüggvénnyel számol. A függvény matematikája Vasicek (1987, 2002) és Gordy (2003) munkájára épül.</p>
<div class="deal" data-deal="b1"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A tőke a nem várt veszteségre kell</strong><p>A várható veszteséget az árazás és az értékvesztés fedezi. A tőke a ritka, rossz évek veszteségére kell: az IRB-ben arra, ami ezer évből egyszer fordul elő (99,9%).</p></div>
  <div class="tile t2"><strong>Kockázatérzékenység</strong><p>Bázel I-ben a súly csak a partner típusától függött. Bázel II-ben a minősítéstől (sztenderd), illetve a PD-től, LGD-től és lejárattól (IRB): a jobb adós kevesebb tőkét köt le.</p></div>
  <div class="tile t3"><strong>Egy közös tényező</strong><p>Az IRB-függvény azt feltételezi, hogy a nemteljesítéseket egyetlen közös tényező (a gazdaság állapota) kapcsolja össze. Rossz évben sok adós egyszerre megy csődbe, ezt méri a korreláció.</p></div>
</div>

<details class="derive"><summary>Levezetés: a Vasicek-modell és az IRB tőkefüggvény (az előadás 25–26. diája alapján)</summary>
<p><b>1. Merton-féle csődmodell.</b> A vállalat akkor megy csődbe, ha az eszközeinek értéke a hitel lejáratakor nem fedezi az adósságot (10. tétel). Az eszközhozamot standardizálva: csőd, ha $R_i < Z_i$, ahol $Z_i$ egy küszöb.</p>
<p><b>2. Egyfaktoros modell.</b> Az $i$-edik vállalat standardizált eszközhozama egy közös (szisztematikus) és egy egyedi tényező összege:</p>
$$R_i = \sqrt{w}\,X + \sqrt{1 - w}\,\varepsilon_i, \qquad X, \varepsilon_i \sim N(0, 1) \text{ függetlenek}$$
<p>Így $R_i$ is standard normális, és két vállalat eszközhozamának korrelációja $w$ (a Bázel-szövegekben $R$, Hullnál $\rho$). $X$ a gazdaság állapota, például a teljes piac hozama.</p>
<p><b>3. A küszöb a PD-ből.</b> Mivel $\text{PD}_i = P(R_i < Z_i) = N(Z_i)$, a küszöb $Z_i = N^{-1}(\text{PD}_i)$.</p>
<p><b>4. Feltételes PD.</b> Ha ismerjük a közös tényező értékét, a csőd valószínűsége:</p>
$$P(R_i < Z_i \mid X) = N\!\left(\frac{N^{-1}(\text{PD}_i) - \sqrt{w}\,X}{\sqrt{1 - w}}\right)$$
<p><b>5. A legrosszabb eset.</b> A rossz évek $X$ alacsony értékei. Ezer évből egyszer $X \le N^{-1}(0{,}001) = -N^{-1}(0{,}999) = -3{,}09$. Ezt behelyettesítve kapjuk a „legrosszabb esetbeli nemteljesítési rátát” (WCDR):</p>
$$\text{WCDR} = N\!\left(\frac{N^{-1}(\text{PD}) + \sqrt{w}\,N^{-1}(0{,}999)}{\sqrt{1 - w}}\right)$$
<p><b>6. Végtelenül granulált portfólió (Gordy, 2003).</b> Ha minden egyes hitel elhanyagolható a portfólióhoz képest, a nagy számok törvénye miatt az adott $X$ mellett a veszteség egyenlő a feltételes várható értékével: $L(X) = \sum \text{EAD}_i\cdot\text{LGD}_i\cdot P_i(X)$. A 99,9%-os VaR tehát egyszerűen a hitelenkénti WCDR-ek súlyozott összege, és ami a lényeg: <b>a portfólió tőkéje hitelenként összeadható</b> (portfólióinvariáns). Ezért lehet minden hitelre külön tőkét számolni.</p>
<p><b>7. A tőke = VaR − EL.</b> A várható veszteséget ($\text{PD}\cdot\text{LGD}\cdot\text{EAD}$) az értékvesztés fedezi, így a tőkekövetelmény hitelenként $\text{EAD}\cdot\text{LGD}\cdot(\text{WCDR} - \text{PD})$, szorozva a lejárati korrekcióval ($\text{MA}$).</p>
<p><b>8. A lejárati korrekció.</b> Az egyéves modell csak a csődöt látja; egy hosszabb hitelnél az is veszteség, ha az adós leminősül (a hitel piaci értéke csökken). Ezt egy KMV-alapú kalibrációból származó tényező kezeli: $\text{MA} = \frac{1 + (M - 2{,}5)\,b}{1 - 1{,}5\,b}$, $b = (0{,}11852 - 0{,}05478\ln\text{PD})^2$. $M = 1$ évnél $\text{MA} = 1$.</p>
</details>

<h3>A Bázel II IRB modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Egyetlen közös kockázati tényező mozgatja a nemteljesítéseket (egyfaktoros modell).</b> Ez teszi lehetővé, hogy a tőkét hitelenként számoljuk és összeadjuk, függetlenül attól, mi van még a portfólióban. Ha a valóságban több tényező van (iparágak, régiók), egy koncentrált portfólió kockázatát a modell alábecsüli; ezt a 2. pillér (koncentrációs kockázat) kezeli.</p>
<p><b>2. A portfólió végtelenül granulált.</b> Minden hitel kicsi a teljeshez képest, így az egyedi (nem közös) kockázat kidiverzifikálódik. Egy bank, amelynek néhány óriási adósa van, több kockázatot visel, mint amit a függvény mutat; ezért vannak nagykockázati korlátok (egy ügyfélcsoport legfeljebb a tőke 25%-a).</p>
<p><b>3. Az eszközhozamok normális eloszlásúak (Gauss-kopula).</b> A normális eloszlásnak vékony a farka, és a közös nemteljesítéseket (farokfüggést) alábecsülheti. A 99,9%-os szint és a konzervatív korrelációk részben ezt ellensúlyozzák.</p>
<p><b>4. A korreláció a szabályozó által adott, és a PD-vel csökken.</b> A jó minőségű, nagy vállalatok sorsa jobban függ a gazdaság egészétől, a rosszabbaké inkább egyedi. A bankok saját korrelációt nem becsülhetnek, mert azt nehéz megbízhatóan mérni, és túl nagy lenne a mozgástér.</p>
<p><b>5. Az LGD rögzített, független a közös tényezőtől.</b> Valójában rossz években a fedezetek értéke is csökken (az LGD és a PD együtt nő). Ezért kell a fejlett módszerben „recessziós” (downturn) LGD-t becsülni.</p>
<p><b>6. A várható veszteséget az árazás és az értékvesztés fedezi, a tőke csak a nem várt részt.</b> Ha az értékvesztés kevesebb a várható veszteségnél, a hiány a tőkéből vonódik le (8. szakasz). Ez biztosítja, hogy a teljes veszteség (EL + UL) fedezett legyen.</p>
</div>
</section>

<section class="sec" id="t8-bazel1">
<h2><span class="num">1</span>Bázel I (1988): a Cooke-ráta</h2>
<p>Az előadás így foglalja össze a Bázel I logikáját: „Minden 100 egység kockázat mögött legyen legalább 8 egység szavatoló tőke.” A kockázatot a kockázattal súlyozott eszközérték méri, ahol a súly csak a partner típusától függ. Az előadás példájában 100 millió Ft állampapír 0, 100 millió bankközi követelés 20, 100 millió lakóingatlannal fedezett hitel 50, 100 millió vállalati hitel 100 millió kockázatot jelent, egy 100 milliós garancia pedig 50 vagy 100 milliót.</p>
<table class="t"><tr><th>Súly</th><th>Eszközkategória (Hull 25.1. táblázat)</th></tr>
<tr><td>0%</td><td>készpénz, aranyrúd, OECD-államok kötvényei, biztosított lakáshitel</td></tr>
<tr><td>20%</td><td>OECD-bankokkal és OECD közszektorbeli intézményekkel szembeni követelés (például önkormányzat)</td></tr>
<tr><td>50%</td><td>nem biztosított lakóingatlan-fedezetű jelzáloghitel</td></tr>
<tr><td>100%</td><td>minden más: vállalati kötvény és hitel, fejlődő országok adóssága, nem OECD-bank</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Cooke-ráta</span>$$\frac{\text{szavatoló tőke}}{\sum_i w_i L_i + \sum_j w_j^* C_j} \ge 8\%$$<p>$L_i$ a mérlegen belüli tétel, $C_j$ a mérlegen kívüli és derivatív tételek hitelegyenértékese, $w$ a súly. A tőke legalább fele alapvető (Tier 1) legyen.</p></div>
  <div class="fcard"><span class="flabel">Derivatívák (CEM)</span>$$C = \max(V, 0) + a\cdot L$$<p>Jelenlegi kitettség (ha a partner ma csődbe megy, a pozitív piaci értéket veszítjük el) plusz pótlék a jövőbeli növekedésre: $a$ a lejárattól és a termék típusától függő százalék (kamat 0–1,5%, deviza 1–7,5%, részvény 6–10%).</p></div>
  <div class="fcard"><span class="flabel">Nettósítás (1995)</span>$$C = \max\Big(\sum V_i, 0\Big) + (0{,}4 + 0{,}6\cdot\text{NRR})\sum a_i L_i$$<p>$\text{NRR}$ a nettó és bruttó jelenlegi kitettség aránya. A pótléknak legalább 40%-a megmarad, mert a jövőbeli kitettség a nettósítás után is nőhet.</p></div>
</div>
<p>Hull 25.1. példája: egy bank eszközei 100 millió dollár vállalati hitel, 10 millió OECD-államkötvény és 50 millió jelzáloghitel. Az RWA $1{,}0\cdot 100 + 0\cdot 10 + 0{,}5\cdot 50 = 125$ millió, a minimális tőke 10 millió dollár. Az alábbi ábrán Hull 25.4. példáját (három derivatíva egy OECD-bankkal) számolhatod végig, nettósítással és nélküle.</p>
<div class="viz" id="viz-net"></div>
</section>

<section class="sec" id="t8-bazel2">
<h2><span class="num">2</span>Bázel II: három pillér és választható módszerek</h2>
<p>A Bázel II három pillére (6. tétel): az 1. pillér a minimális tőkekövetelmény (hitel-, piaci és működési kockázatra), a 2. pillér a felügyeleti felülvizsgálat (a bank saját tőkeszükséglet-számítása, ICAAP, és a felügyeleti SREP), a 3. pillér a nyilvánosságra hozatal. Az előadás szerint a lényeg a választási lehetőség: a „sztenderd módszerek” nem a kockázat tényleges mérésén alapulnak, hanem szabályozói súlyokon (ez „Bázel I továbbélése”), a „fejlett módszerek” viszont tényleges kockázatmérésen, VaR-alapon: „ez az igazi Bázel II”, és felügyeleti engedély kell hozzá.</p>
<table class="t"><tr><th>Kockázat</th><th>Egyszerű módszer</th><th>Fejlett módszer</th></tr>
<tr><td>Hitelkockázat</td><td>sztenderd: külső minősítés → súly</td><td>IRB: alap (F-IRB) és fejlett (A-IRB), tőkefüggvény</td></tr>
<tr><td>Piaci kockázat</td><td>sztenderd (7. tétel)</td><td>belső VaR-modell (6. tétel)</td></tr>
<tr><td>Működési kockázat</td><td>alapmutató (BIA), sztenderd (TSA)</td><td>fejlett mérési módszer (AMA, 13. tétel)</td></tr></table>
<table class="t"><tr><th>Ki becsüli?</th><th>PD</th><th>LGD</th><th>EAD (CF)</th><th>M</th></tr>
<tr><td>Alap IRB (F-IRB): állam, intézmény, vállalat</td><td>bank</td><td>felügyelet: 45% elsőbbségi, 75% alárendelt</td><td>felügyelet</td><td>felügyelet: 2,5 év</td></tr>
<tr><td>Fejlett IRB (A-IRB): állam, intézmény, vállalat</td><td>bank</td><td>bank</td><td>bank</td><td>bank</td></tr>
<tr><td>Lakossági (csak egyféle IRB)</td><td>bank</td><td>bank</td><td>bank</td><td>nincs lejárati korrekció</td></tr></table>
<div class="deal" data-deal="irb"></div>
</section>

<section class="sec" id="t8-sztenderd">
<h2><span class="num">3</span>A sztenderd módszer</h2>
<p>A sztenderd módszer az előadás szerint „nem engedélyköteles, egyszerűbb módszertan (Bázel I továbbvitele), számos jogszabályi passzus vezérli, kevésbé tükrözi az intézmény egyedi kockázatait”. Két kulcsparamétere a külső minősítő intézmény (ECAI) minősítése és a minősítési kategóriához rendelt kockázati súly. A CRR 112. cikke kitettségi osztályokat határoz meg, és osztályonként adja a súlyt. Különlegessége, hogy az ingatlan nem fedezet, hanem kitettségi osztály.</p>
<table class="t"><tr><th>Kitettségi osztály (CRR)</th><th>Példa (előadás)</th><th>Jellemző súly</th></tr>
<tr><td>Központi kormányzat, központi bank (114. cikk)</td><td>állampapír-állomány</td><td>0% (hazai pénznemben)</td></tr>
<tr><td>Regionális kormányzat, helyi hatóság (115.)</td><td>önkormányzati kötvény</td><td>100%, hazai pénznemben 20%</td></tr>
<tr><td>Közszektorbeli intézmény (116.)</td><td>iskola, egyetem, közalapítvány</td><td>állami 0%, önkormányzati 100%</td></tr>
<tr><td>Multilaterális fejlesztési bank, nemzetközi szervezet (117–118.)</td><td>EBRD; EU, IMF, BIS</td><td>0%</td></tr>
<tr><td>Intézmény (119–121.)</td><td>hitelintézetek, befektetési vállalkozások</td><td>20% (megkötésekkel), 100%</td></tr>
<tr><td>Vállalkozás (122.)</td><td>maradék elven, ami máshová nem tartozik</td><td>100% (minősítéstől függően 20–150%)</td></tr>
<tr><td>Lakossági (123.)</td><td>magánszemély, KKV; ügyfélcsoportonként legfeljebb 1 millió EUR, granulált portfólió</td><td>75%</td></tr>
<tr><td>Ingatlannal fedezett (124.)</td><td>lakóingatlan, kereskedelmi ingatlan</td><td>35%, illetve 50%</td></tr>
<tr><td>Nemteljesítő (127.)</td><td>90 napon túli késedelem, valószínűtlen fizetés</td><td>100–150%</td></tr>
<tr><td>Kiemelkedően magas kockázatú (128.)</td><td>kockázatitőke-befektetés, private equity, spekulatív ingatlanfinanszírozás</td><td>150%</td></tr></table>
<p>Minősített partnernél a súlyt a minősítés adja (Hull 25.4. táblázat, Bázel II):</p>
<table class="t"><tr><th></th><th>AAA–AA−</th><th>A+–A−</th><th>BBB+–BBB−</th><th>BB+–BB−</th><th>B+–B−</th><th>B− alatt</th><th>Nem minősített</th></tr>
<tr><td>Állam</td><td>0%</td><td>20%</td><td>50%</td><td>100%</td><td>100%</td><td>150%</td><td>100%</td></tr>
<tr><td>Bank</td><td>20%</td><td>50%</td><td>50%</td><td>100%</td><td>100%</td><td>150%</td><td>50%</td></tr>
<tr><td>Vállalat</td><td>20%</td><td>50%</td><td>100%</td><td>100%</td><td>150%</td><td>150%</td><td>100%</td></tr></table>
<p>Érdekes következmény (Hull): egy gyenge vállalatnak jobb, ha nincs minősítése (100%), mint ha rossz minősítése van (150%). A mérlegen kívüli tételeket konverziós tényezővel (CF) kell mérlegesíteni, és az előadás szerint a KKV-kitettségek tőkekövetelményét egy <b>0,7619-es KKV-szorzó</b> csökkenti (CRR 501. cikk; $0{,}7619 = 1/1{,}3125$, a tőkepuffer-emelést ellensúlyozta).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fedezet: egyszerű módszer</span>$$\text{RWA} = w_{\text{fedezet}}\cdot C + w_{\text{partner}}\cdot(E - C)$$<p>A fedezett részre a fedezet kibocsátójának súlya (legalább 20%). Hull 25.6. példája: 80 millió kitettség B+ partnerrel (150%), 70 millió A-s kötvényfedezettel (50%): $0{,}5\cdot 70 + 1{,}5\cdot 10 = 50$ millió.</p></div>
  <div class="fcard"><span class="flabel">Fedezet: átfogó módszer</span>$$E^* = E(1 + H_e) - C(1 - H_c - H_{fx})$$<p>Biztonsági levonások (haircut) a kitettségre és a fedezetre, és a partner súlya a maradékra. Ugyanez a példa +10% és −15% levonással: $1{,}1\cdot 80 - 0{,}85\cdot 70 = 28{,}5$ millió, RWA $= 1{,}5\cdot 28{,}5 = 42{,}75$ millió.</p></div>
  <div class="fcard"><span class="flabel">Garancia</span>$$w_{\text{fedezett}} = w_{\text{kezes}}$$<p>A garantált részre a kezes súlya érvényes (helyettesítés). Az alábbi ábra mutatja.</p></div>
</div>
<div class="deal" data-deal="gar"></div>
</section>

<section class="sec" id="t8-parameterek">
<h2><span class="num">4</span>A kockázati paraméterek: PD, LGD, EAD, M</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">PD: nemteljesítési valószínűség</span>$$\text{PD} = P(\text{nemteljesítés 1 éven belül})$$<p>Az IRB-ben mindig a bank becsüli, minősítési rendszerrel: az adósokat osztályokba sorolja (pénzügyi mutatók, viselkedés, iparág), majd osztályonként hosszú távú átlagos nemteljesítési rátát rendel hozzájuk (legalább 5 év adat). Alsó korlát: 0,03% (CRR3-ban 0,05%).</p></div>
  <div class="fcard"><span class="flabel">LGD: veszteségráta</span>$$\text{LGD} = 1 - \frac{\text{megtérülés jelenértéke}}{\text{EAD}}$$<p>A behajtási (workout) adatokból: a nemteljesítés után befolyt összegek diszkontálva, levonva a behajtás költségeit. Rossz gazdasági időszakra kell becsülni (downturn LGD). Hull: elsőbbségi fedezett kötvény 48%, fedezetlen 63%, alárendelt 69%.</p></div>
  <div class="fcard"><span class="flabel">EAD: kitettség</span>$$\text{EAD} = \text{lehívott} + \text{CF}\cdot\text{le nem hívott keret}$$<p>Hitelnél „adott”: a fennálló tőke. Hitelkeretnél becsülni kell, mennyit hív le az adós a csőd előtt (a bajba jutó cégek tipikusan kimerítik a keretüket). Derivatívánál modellezni kell (12. tétel, SA-CCR).</p></div>
  <div class="fcard"><span class="flabel">M: effektív lejárat</span>$$M = \frac{\sum_t t\cdot CF_t}{\sum_t CF_t}, \quad 1 \le M \le 5$$<p>A pénzáramokkal súlyozott hátralévő idő (nem diszkontált), legalább 1, legfeljebb 5 év. F-IRB-ben 2,5 év.</p></div>
</div>
<p>A négy paraméterből adódik a várható veszteség, és a tőkefüggvényen keresztül a nem várt veszteség is. Az előadás 6. diája szerint a hitelkockázat négy fő alkalmazása a kockázatos kötvények árazása, a hitel-VaR, és a Bázel II IRB képlet: mindhárom ugyanerre a három-négy paraméterre épül.</p>
</section>

<section class="sec" id="t8-irb">
<h2><span class="num">5</span>Az IRB tőkefüggvény és a kockázati súlyfüggvény</h2>
<p>A jogszabály (CRR 153–154. cikk) adja meg a tőkefüggvényt; az előadás jelölésével $K = (\text{LGD}\cdot N(x) - \text{LGD}\cdot\text{PD})\cdot\frac{1 + (M - 2{,}5)\,b}{1 - 1{,}5\,b}$, ahol $x = (1 - R)^{-0{,}5}\,G(\text{PD}) + (R/(1 - R))^{0{,}5}\,G(0{,}999)$, $G = N^{-1}$ a normális eloszlás inverze. A kockázattal súlyozott eszközérték az előadás szerint $\text{RWA} = 12{,}5\cdot K\cdot 1{,}06\cdot\text{EAD}$: az 1,06-os „skálafaktort” a Bázeli Bizottság a 2004-es hatástanulmány után vezette be, hogy a teljes tőke ne csökkenjen a Bázel I-hez képest. A CRR3 (2025-től) ezt a szorzót eltörölte.</p>
<p>Az előadás „5+2 féle tőkefüggvénye” abban különbözik, hogy milyen korrelációt ($R$) használ, és van-e lejárati korrekció:</p>
<table class="t"><tr><th>Tőkefüggvény</th><th>Korreláció R</th><th>Lejárati korrekció</th><th>Jellemző</th></tr>
<tr><td>Vállalati (állam, intézmény, vállalat)</td><td>12–24%, a PD-vel csökken: $0{,}12\,\omega + 0{,}24(1 - \omega)$, $\omega = \frac{1 - e^{-50\,\text{PD}}}{1 - e^{-50}}$</td><td>van</td><td>felügyeleti LGD mellett nagyon érzékeny a PD-re</td></tr>
<tr><td>KKV (vállalati, 50 millió EUR árbevétel alatt)</td><td>a vállalati mínusz $0{,}04\,(1 - (S - 5)/45)$, $S$ az árbevétel millió EUR-ban (5–50)</td><td>van</td><td>legfeljebb 4 százalékpont csökkentés</td></tr>
<tr><td>Lakossági jelzálog</td><td>15% (rögzített)</td><td>nincs</td><td>érzékeny az LGD-re</td></tr>
<tr><td>Megújuló lakossági (hitelkártya)</td><td>4% (rögzített)</td><td>nincs</td><td>nagyon alacsony korreláció</td></tr>
<tr><td>Egyéb lakossági (kisvállalkozás is)</td><td>3–16%: $0{,}03\,\omega + 0{,}16(1 - \omega)$, $\omega = \frac{1 - e^{-35\,\text{PD}}}{1 - e^{-35}}$</td><td>nincs</td><td></td></tr>
<tr><td>+ Nagy pénzügyi vállalkozások, nem szabályozott pénzügyi vállalkozások</td><td>a vállalati korreláció × 1,25</td><td>van</td><td>a 2008-as válság tanulsága: a pénzügyi szektor erősen összefügg</td></tr>
<tr><td>+ Különleges hitelezés (projekt, ingatlan)</td><td>besorolási (slotting) súlyok</td><td></td><td></td></tr></table>
<p>Az alábbi ábrán a tőkekövetelményt (K, a kitettség százalékában) látod a PD függvényében. Figyeld meg az előadás 44–45. diájának jelenségét: a vállalati görbe kis PD-nél meredeken nő, nagyobb PD-nél ellaposodik, mert a korreláció csökken, és mert a veszteség egyre nagyobb része várható (PD × LGD), amit az értékvesztés fedez. Nagyon magas PD-nél (a 30%-os ábrahatáron túl, a PD = 100% felé) a K már csökken is, és PD = 100%-nál nulla: a nemteljesítő hitel vesztesége már teljesen „várható”.</p>
<div class="viz" id="viz-irb"></div>
</section>

<section class="sec" id="t8-vasicek">
<h2><span class="num">6</span>A Vasicek-modell: a veszteségeloszlás és a 99,9%-os VaR</h2>
<p>A tőkefüggvény mögött egy teljes veszteségeloszlás van. Egy nagy, granulált portfólió éves nemteljesítési rátája a Vasicek-modellben ferde eloszlású: a legtöbb évben a PD közelében, vagy alatta van, ritkán viszont (rossz gazdasági évben) a többszöröse. Az előadás 41. diája ezt mutatja: a várható veszteséget az értékvesztés fedezi, a nem várt veszteséget (VaR − EL) a tőke. Állítsd a korrelációt: $R = 0$-nál minden évben pontosan a PD-nyi arány megy csődbe (nincs kockázat), nagy $R$-nél a rossz évek nagyon rosszak.</p>
<div class="viz" id="viz-vas"></div>
<p>Hull 25.5. táblázata ugyanezt táblázatosan mutatja: $\text{PD} = 1\%$ mellett a WCDR $\rho = 0$-nál 1%, $\rho = 0{,}2$-nél 14,6%, $\rho = 0{,}4$-nél 31,6%. A Bázel-képlet a vállalati $\text{PD} = 1\%$-ra $\rho \approx 0{,}19$-et ad, így WCDR $\approx 14\%$: rossz évben a hitelek 14%-a megy csődbe, a tőke az ebből eredő veszteség és az 1%-os várható veszteség különbségét fedezi.</p>
</section>

<section class="sec" id="t8-osszevetes">
<h2><span class="num">7</span>Három korszak egy portfólión: Bázel I, sztenderd, IRB</h2>
<p>Hull 25.1., 25.5., 25.7. és 25.8. példája ugyanazt a bankot számolja végig: 100 millió dollár vállalati hitel (A minősítés, PD 0,1%, LGD 60%, M 2,5 év), 10 millió AAA-s államkötvény és 50 millió jelzáloghitel (PD 0,5%, LGD 20%). Az eredmény: Bázel I-ben 125, a sztenderd módszerrel 67,5, IRB-vel kb. 47 millió RWA. Állítsd a vállalati adós minősítését és paramétereit, és figyeld, melyik módszer melyik portfóliónál előnyösebb.</p>
<div class="viz" id="viz-cmp"></div>
</section>

<section class="sec" id="t8-el">
<h2><span class="num">8</span>Várható veszteség, értékvesztés, tőke</h2>
<p>Az előadás 27. diája szerint a banki alapkérdés: elegendő tőke áll-e rendelkezésre a jövőbeni veszteségek fedezésére? A hiteleket a mérlegben a várható veszteséggel (értékvesztéssel) csökkentve tartjuk nyilván; ha a tényleges veszteség ennél nagyobb, a különbséget a tőke viseli, és ha a tőke elfogy, a betétesek pénze kerül veszélybe (csődbe ment bank: tőkehiány).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Várható veszteség</span>$$\text{EL} = \text{PD}\cdot\text{LGD}\cdot\text{EAD}$$<p>Az átlagos veszteség; az árazásban (kockázati felár) és az értékvesztésben jelenik meg. Az IFRS 9 szerinti értékvesztés is várható hitelveszteség (ECL), de a pontidőbeli (point-in-time) PD-vel és élettartamra (2. és 3. szakasz).</p></div>
  <div class="fcard"><span class="flabel">Ha az értékvesztés kevés</span>$$\text{EL} > \text{ÉV} \Rightarrow \text{CET1} - (\text{EL} - \text{ÉV})$$<p>IRB-ben az előadás szerint a különbözetet is tőkével kell fedezni: a hiányt levonják az elsődleges alapvető tőkéből. Így a teljes veszteséget (EL + UL) fedezi valami.</p></div>
  <div class="fcard"><span class="flabel">Ha az értékvesztés több</span>$$\text{ÉV} > \text{EL} \Rightarrow \text{Tier 2} + \min(\text{ÉV} - \text{EL};\ 0{,}6\%\cdot\text{RWA})$$<p>A többletet járulékos tőkeként (Tier 2) el lehet ismerni, legfeljebb az IRB-s RWA 0,6%-áig.</p></div>
</div>
</section>

<section class="sec" id="t8-bazel3">
<h2><span class="num">9</span>Bázel III és a Bázel III véglegesítése („Bázel IV”, CRR3)</h2>
<p>A 2008-as válság után a Bázel III (2010–2013) elsősorban a tőke minőségét és mennyiségét javította, a „Bázel IV” (2017-es véglegesítés, az EU-ban CRR3, 2025-től) pedig a belső modellek túlzott mozgásterét szűkítette. Az előadás táblája a minimumokat mutatja: CET1 4,5%, Tier 1 6%, teljes tőke 8% az RWA-ra.</p>
<table class="t"><tr><th>Elem</th><th>Tartalom</th></tr>
<tr><td>Tőkeminőség</td><td>CET1 ≥ 4,5%, Tier 1 ≥ 6%, teljes ≥ 8% az RWA-ra; szigorúbb levonások (például halasztott adó, goodwill)</td></tr>
<tr><td>Tőkepufferek (CET1-ből)</td><td>tőkemegőrzési puffer 2,5%; anticiklikus puffer 0–2,5%; rendszerkockázati és rendszerszinten jelentős intézmények pufferei (14. tétel)</td></tr>
<tr><td>Tőkeáttételi mutató</td><td>Tier 1 / teljes (nem súlyozott) kitettség ≥ 3%: a kockázati súlyoktól független „biztonsági háló”</td></tr>
<tr><td>Likviditás</td><td>LCR (30 napos stressz likviditási fedezet), NSFR (stabil forrásellátottság)</td></tr>
<tr><td>Kimeneti küszöb (output floor)</td><td>a belső modellekkel számolt RWA ≥ 72,5% × sztenderd RWA; az EU-ban fokozatosan: 2025-ben 50%, évente +5 százalékpont, 2030-ra 72,5%</td></tr>
<tr><td>IRB-korlátozások</td><td>nagyvállalatokra és pénzügyi intézményekre nem használható fejlett IRB (csak alap); részvénykitettségre megszűnik az IRB; paraméterpadlók (például PD ≥ 0,05%); az 1,06-os skálafaktor megszűnik</td></tr>
<tr><td>Új sztenderd módszer</td><td>finomabb súlyok: például befektetési kategóriájú, nem minősített vállalat 65%, ingatlannál a hitelfedezeti arány (LTV) szerinti súly</td></tr></table>
</section>

<section class="sec" id="t8-folyamat">
<h2><span class="num">10</span>Hogyan számol egy IRB-bank egy új vállalati hitelre?</h2>
<ol class="steps">
  <li><span class="who">Ügyfél, üzletág</span><b>Hitelkérelem.</b> Egy vállalat 500 millió forintos, 3 éves beruházási hitelt kér; benyújtja a pénzügyi beszámolóit, üzleti tervét, a felajánlott fedezeteket.</li>
  <li><span class="who">Kockázatkezelés</span><b>Minősítés.</b> A bank belső minősítő rendszere (pénzügyi mutatók, iparág, tulajdonosi háttér, fizetési előzmények) egy minősítési osztályba sorolja; az osztályhoz kalibrált PD tartozik (például 0,8%).</li>
  <li><span class="who">Kockázatkezelés</span><b>LGD és EAD.</b> Alap IRB-ben a felügyeleti 45% (a fedezet csökkentheti); fejlett IRB-ben a bank behajtási adatbázisából, fedezettípus szerint. Az EAD a hitelösszeg plusz a le nem hívott keret konverziós tényezővel.</li>
  <li><span class="who">Kockázatkezelés</span><b>Tőke és árazás.</b> A tőkefüggvény megadja a K-t és az RWA-t. Az ár (kamatfelár) fedezze a várható veszteséget (PD × LGD), a finanszírozást, a költségeket, és a lekötött tőke elvárt hozamát (RAROC-logika).</li>
  <li><span class="who">Hitelbizottság</span><b>Döntés és szerződés.</b> A hitelbizottság dönt (limit, fedezet, kovenánsok), majd létrejön a szerződés és a folyósítás.</li>
  <li><span class="who">Kockázatkezelés, MNB</span><b>Monitoring és validáció.</b> Az ügyfelet évente újraminősítik; a modelleket évente validálják (a tényleges nemteljesítési ráták egyeznek-e a PD-vel), az MNB az IRB-engedélyt és a „használati tesztet” (a modellt a bank tényleg használja-e a döntéseiben) ellenőrzi.</li>
</ol>
</section>

<section class="sec" id="t8-hibak">
<h2><span class="num">11</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Az IRB tőke a teljes 99,9%-os veszteség.</b><p class="ok">✓ A 99,9%-os veszteség mínusz a várható veszteség: $\text{LGD}\cdot(\text{WCDR} - \text{PD})$; az EL-t az értékvesztés fedezi.</p></div>
  <div class="bad"><b>✗ Az alap IRB-ben a bank becsli az LGD-t is.</b><p class="ok">✓ F-IRB-ben csak a PD saját becslés; az LGD (45%/75%), a CF és az M (2,5 év) felügyeleti érték. A-IRB-ben mind saját.</p></div>
  <div class="bad"><b>✗ Magasabb PD mellett mindig több tőke kell.</b><p class="ok">✓ A tőke (UL) nagy PD-nél ellaposodik, nagyon nagy PD-nél (a 100% felé) csökken, mert a korreláció csökken, és a veszteség egyre nagyobb része várható (értékvesztéssel fedezett). Az összes veszteségfedezet (EL + UL) viszont nő.</p></div>
  <div class="bad"><b>✗ A korrelációt a bank becsüli.</b><p class="ok">✓ A korreláció szabályozói képlet (eszközosztályonként, többnyire a PD függvényében); a bank csak a paramétereket adja.</p></div>
  <div class="bad"><b>✗ Bázel I-ben a minősítés számít.</b><p class="ok">✓ Bázel I-ben csak a partner típusa (OECD-állam, OECD-bank, jelzálog, vállalat); a minősítés a Bázel II sztenderd módszerében jelent meg.</p></div>
  <div class="bad"><b>✗ Lakossági hitelre is van lejárati korrekció.</b><p class="ok">✓ Lakossági kitettségnél nincs; csak az állam, intézmény, vállalat (és KKV) függvényben.</p></div>
</div>
</section>

<section class="sec" id="t8-quiz">
<h2><span class="num">12</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy bank eszközei: 200 millió vállalati hitel, 50 millió OECD-államkötvény, 100 millió nem biztosított jelzáloghitel, 40 millió OECD-bankközi követelés. Mennyi az RWA és a minimális tőke Bázel I szerint?</summary>
<div class="ans">$\text{RWA} = 1\cdot 200 + 0\cdot 50 + 0{,}5\cdot 100 + 0{,}2\cdot 40 = 258$ millió; a tőke legalább $8\%\cdot 258 = 20{,}64$ millió.</div></details>
<details><summary>Hull 25.4. példája: három derivatíva egy OECD-bankkal (V = −60, 70, 55; pótlékok 5, 75, 30). Mennyi a hitelegyenértékes nettósítással és nélküle?</summary>
<div class="ans">Nettó jelenlegi kitettség 65, bruttó 125, $\text{NRR} = 0{,}52$. Nettósítással $65 + (0{,}4 + 0{,}6\cdot 0{,}52)\cdot 110 = 143{,}32$; nélküle $125 + 110 = 235$. 20%-os súllyal az RWA 28,66, illetve 47.</div></details>
<details><summary>Számold ki egy 100 millió dolláros vállalati hitel IRB RWA-ját, ha PD = 0,1%, LGD = 60%, M = 2,5 év (Hull 25.7)!</summary>
<div class="ans">$\rho = 0{,}12(1 + e^{-0{,}05}) = 0{,}234$; $\text{WCDR} = N\big((N^{-1}(0{,}001) + \sqrt{0{,}234}\cdot 3{,}09)/\sqrt{0{,}766}\big) = 3{,}4\%$; $b = (0{,}11852 - 0{,}05478\ln 0{,}001)^2 = 0{,}247$; $\text{MA} = 1/(1 - 1{,}5\cdot 0{,}247) = 1{,}59$. $\text{RWA} = 12{,}5\cdot 100\cdot 0{,}6\cdot(0{,}034 - 0{,}001)\cdot 1{,}59 = 39{,}3$ millió (Bázel I: 100, sztenderd: 50).</div></details>
<details><summary>Miért csökken a vállalati korreláció a PD növekedésével?</summary>
<div class="ans">A jó minőségű (jellemzően nagy) vállalatok csak akkor mennek csődbe, ha az egész gazdaság rosszul megy: a csődjük erősen függ a közös tényezőtől. A rossz minőségű vállalatok csődje inkább egyedi okokból (rossz menedzsment, termékkudarc) következik be, a közös tényező szerepe kisebb (Hull, Lopez 2004 empirikus eredménye alapján).</div></details>
<details><summary>Mit jelent, hogy az IRB-tőke „portfólióinvariáns”, és melyik feltevés biztosítja?</summary>
<div class="ans">Egy hitel tőkéje csak a saját paramétereitől függ, nem attól, mi van még a portfólióban; így a tőke hitelenként összeadható. Az egyfaktoros modell és a végtelen granuláltság (Gordy, 2003) biztosítja.</div></details>
<details><summary>Egy hitel EL-je 12 millió, az értékvesztése 9 millió Ft. Mi történik a tőkével IRB-ben? És ha az értékvesztés 15 millió?</summary>
<div class="ans">Az első esetben a 3 millió hiányt levonják a CET1-ből. A második esetben a 3 millió többlet Tier 2 tőkeként elismerhető (legfeljebb az IRB-s RWA 0,6%-áig).</div></details>
<details><summary>Mi a kimeneti küszöb, és miért vezették be?</summary>
<div class="ans">A belső modellekkel számolt RWA nem lehet kevesebb a sztenderd módszerrel számolt RWA 72,5%-ánál (az EU-ban 2025-ben 50%-ról indul, 2030-ra éri el). A belső modellek közötti nagy eltérések (azonos portfólióra nagyon különböző RWA) és a túlzott tőkemegtakarítás miatt vezették be.</div></details>
</div>
</section>
`;

  // ---------- 1. Bázel I nettósítás (Hull 25.4) ----------
  function vizNet(root) {
    const f = frame(root, 'Bázel I: derivatívák hitelegyenértékese nettósítással és nélküle', 'Hull 25.3. táblázat: 3 éves kamatswap (L = 1000, pótlék 0,5% → 5), 6 éves devizaforward (1000, 7,5% → 75), 9 hónapos részvényopció (500, 6% → 30). A piaci értékeket (V) állíthatod.');
    const v1 = slider(f.ctr, { label: 'Swap értéke V₁', min: -150, max: 150, step: 5, value: -60, format: n0 }, upd);
    const v2 = slider(f.ctr, { label: 'Devizaforward V₂', min: -150, max: 150, step: 5, value: 70, format: n0 }, upd);
    const v3 = slider(f.ctr, { label: 'Opció V₃ (vett, ≥ 0)', min: 0, max: 150, step: 5, value: 55, format: n0 }, upd);
    let w = 0.2; const WS = [0.2, 0.5, 1];
    modeButtons(f, ['Partner: OECD-bank (20%)', 'Vállalat, derivatíva (50%)', '100%'], i => { w = WS[i]; upd(); });
    function upd() {
      const V = [v1.value, v2.value, v3.value], A = [5, 75, 30], aSum = 110;
      const gross = V.reduce((s, v) => s + Math.max(v, 0), 0), net = Math.max(V.reduce((s, v) => s + v, 0), 0), NRR = gross > 0 ? net / gross : 0;
      const ceN = net + (0.4 + 0.6 * NRR) * aSum, ceG = gross + aSum, mx = Math.max(ceG, 1);
      f.plot.innerHTML = `<div class="dbars pos">${pbar('Jelenlegi kitettség, bruttó', gross, mx, n1(gross))}${pbar('Jelenlegi kitettség, nettó', net, mx, n1(net))}${pbar('Pótlékok összege Σ a·L', aSum, mx, n0(aSum), false, 'mut')}${pbar('Hitelegyenértékes nettósítás nélkül', ceG, mx, n2(ceG), true, 'neg')}${pbar('Hitelegyenértékes nettósítással', ceN, mx, n2(ceN), true)}${pbar(`RWA nettósítással (× ${p0(w)})`, w * ceN, mx, n2(w * ceN))}</div>`;
      f.out.innerHTML = `<span>NRR = <b>${n2(NRR)}</b></span><span>Pótlék-szorzó: <b>${n3(0.4 + 0.6 * NRR)}</b></span><span>RWA: <b>${n2(w * ceN)}</b> (nettósítás nélkül ${n2(w * ceG)})</span><span>Tőke (8%): ${n2(0.08 * w * ceN)}</span>`;
      explain(f.calc, null, [
        ['<b>Jelenlegi kitettség</b> nettósítás nélkül (csak a pozitív értékek) és nettósítással (az összeg, ha pozitív):', String.raw`\sum\max(V_i, 0) = ${F(gross, 0)}, \qquad \max\Big(\sum V_i, 0\Big) = \max(${F(V[0], 0)} + ${par(F(V[1], 0))} + ${par(F(V[2], 0))};\ 0) = ${F(net, 0)}`],
        ['<b>Nettó helyettesítési arány</b> (net replacement ratio):', String.raw`\text{NRR} = \frac{${F(net, 0)}}{${F(gross, 0)}} = ${F(NRR, 3)}`],
        ['<b>Hitelegyenértékes nettósítással</b>: a pótlékok összegének legalább 40%-a megmarad:', String.raw`${F(net, 0)} + (0{,}4 + 0{,}6\cdot ${F(NRR, 3)})\cdot 110 = ${F(ceN, 2)}`],
        ['<b>Nettósítás nélkül</b> és a <b>kockázattal súlyozott érték</b>:', String.raw`${F(gross, 0)} + 110 = ${F(ceG, 0)}, \qquad \text{RWA} = ${Pc(w, 0)}\cdot ${F(ceN, 2)} = ${F(w * ceN, 2)}`],
        [`A nettósítás a hitelegyenértékest ${p0(1 - ceN / ceG)}-kal csökkenti. Ha minden ügylet értéke pozitív, NRR = 1 és a pótlék is teljes; ha a negatív értékű ügyletek kioltják a pozitívakat, a pótlék a 40%-os minimumra esik. (Derivatíváknál Bázel I-ben a vállalati partner súlya 50%, nem 100%.)`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. IRB tőkefüggvény ----------
  function vizIRB(root) {
    const f = frame(root, 'A kockázati súlyfüggvény: K és RW a PD függvényében', 'Tőkekövetelmény (K) a kitettség százalékában, és a hozzá tartozó kockázati súly (RW = 12,5 · K). A jobb oldali ábra a korrelációt mutatja.');
    let ci = 0, sc = 0;
    modeButtons(f, CLS.map(c => c.nm), i => { ci = i; lg.value = CLS[i].lgd; upd(); });
    modeButtons(f, ['1,06 nélkül (CRR3, Hull)', '× 1,06 (CRR, előadás)'], i => { sc = i; upd(); });
    const lp = slider(f.ctr, { label: 'PD', min: -3.52, max: -0.52, step: 0.01, value: -2, format: v => p2(Math.pow(10, v)) }, upd);
    const lg = slider(f.ctr, { label: 'LGD', min: 0.1, max: 0.9, step: 0.01, value: 0.45, format: p0 }, upd);
    const mm = slider(f.ctr, { label: 'Lejárat M (év)', min: 1, max: 5, step: 0.1, value: 2.5, format: n1 }, upd);
    const ss = slider(f.ctr, { label: 'KKV árbevétel S (millió EUR)', min: 5, max: 50, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const pd = Math.pow(10, lp.value), lgd = lg.value, M = mm.value, S = ss.value, c = CLS[ci], s106 = sc ? 1.06 : 1;
      const r = irb(ci, pd, lgd, M, S), PDs = []; for (let x = Math.log10(0.0003); x <= Math.log10(0.3) + 1e-9; x += 0.02) PDs.push(Math.pow(10, x));
      const curve = PDs.map(p => [p * 100, irb(ci, p, lgd, M, S).K * 100]), elc = PDs.map(p => [p * 100, p * lgd * 100]);
      const other = ci === 0 ? null : PDs.map(p => [p * 100, irb(0, p, lgd, M, S).K * 100]);
      const ymax = Math.max(...curve.map(p => p[1]), ...(other || []).map(p => p[1]), r.K * 100) * 1.12;
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 520, height: 330,
        x: { domain: [0, 30], label: 'PD (%)', format: n0 }, y: { domain: [0, Math.max(ymax, lgd * 30 * 1.02)], label: 'Kitettség %-a', format: n0 },
        legend: [{ label: `K (${c.sh})`, color: C1 }].concat(other ? [{ label: 'K (vállalati)', color: MUTED }] : []).concat([{ label: 'EL = PD · LGD', color: C4 }]),
        series: (other ? [{ type: 'line', data: other, color: MUTED, width: 1.6, dash: '6 4', name: 'Vállalati' }] : []).concat([
          { type: 'line', data: elc, color: C4, width: 1.8, dash: '3 3', name: 'EL' }, { type: 'line', data: curve, color: C1, width: 2.6, name: 'K' },
          { type: 'points', data: [[pd * 100, r.K * 100]], color: C1, r: 6, name: 'Kiválasztott PD' }]),
        tooltip: (p, sr) => `<b>${sr.name}</b><br>PD = ${n2(p[0])}%<br>${n2(p[1])}%`,
      });
      draw(f.plot.children[1], {
        width: 420, height: 330,
        x: { domain: [0, 30], label: 'PD (%)', format: n0 }, y: { domain: [0, 0.26], label: 'Korreláció R', format: v => p0(v) },
        legend: [{ label: 'Vállalati', color: C1 }, { label: 'Jelzálog', color: C3 }, { label: 'Egyéb lakossági', color: C4 }, { label: 'Megújuló', color: C5 }],
        series: [{ type: 'line', data: PDs.map(p => [p * 100, CLS[0].R(p)]), color: C1, width: 2.2, name: 'Vállalati' }, { type: 'line', data: PDs.map(p => [p * 100, 0.15]), color: C3, width: 2, name: 'Jelzálog' },
          { type: 'line', data: PDs.map(p => [p * 100, CLS[4].R(p)]), color: C4, width: 2, name: 'Egyéb lakossági' }, { type: 'line', data: PDs.map(p => [p * 100, 0.04]), color: C5, width: 2, name: 'Megújuló' },
          { type: 'points', data: [[pd * 100, r.R]], color: C2, r: 6, name: 'Kiválasztott' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>PD = ${n2(p[0])}%<br>R = ${p1(p[1])}`,
      });
      const RW = r.RW * s106;
      f.out.innerHTML = `<span>R = <b>${p2(r.R)}</b></span><span>WCDR = <b>${p2(r.W)}</b></span>${c.ma ? `<span>MA = <b>${n3(r.MA)}</b></span>` : ''}<span>K = <b>${p2(r.K)}</b></span><span>RW = <b>${p1(RW)}</b></span><span>100 M EAD → RWA <b>${n1(RW * 100)} M</b>, EL ${n2(pd * lgd * 100)} M</span>`;
      const steps = [
        [`<b>Korreláció</b> (${c.nm.toLowerCase()} tőkefüggvény):`, ci === 0 || ci === 1 ? String.raw`R = 0{,}12\,\omega + 0{,}24(1 - \omega) ${ci === 1 ? String.raw`- 0{,}04\Big(1 - \frac{${F(S, 0)} - 5}{45}\Big)` : ''}, \quad \omega = \frac{1 - e^{-50\cdot ${F(pd, 4)}}}{1 - e^{-50}} = ${F((1 - Math.exp(-50 * pd)) / (1 - Math.exp(-50)), 4)} \;\Rightarrow\; R = ${F(r.R, 4)}`
          : ci === 4 ? String.raw`R = 0{,}03\,\omega + 0{,}16(1 - \omega), \quad \omega = \frac{1 - e^{-35\cdot ${F(pd, 4)}}}{1 - e^{-35}} = ${F((1 - Math.exp(-35 * pd)) / (1 - Math.exp(-35)), 4)} \;\Rightarrow\; R = ${F(r.R, 4)}` : String.raw`R = ${F(r.R, 2)} \text{ (rögzített)}`],
        ['<b>Legrosszabb esetbeli nemteljesítési ráta</b> (99,9%), \\(N^{-1}(0{,}999) = 3{,}090\\):', String.raw`\text{WCDR} = N\Big(\frac{${F(normInv(pd), 4)} + \sqrt{${F(r.R, 4)}}\cdot 3{,}090}{\sqrt{1 - ${F(r.R, 4)}}}\Big) = N(${F((normInv(pd) + Math.sqrt(r.R) * G999) / Math.sqrt(1 - r.R), 4)}) = ${Pc(r.W, 3)}`],
      ];
      if (c.ma) steps.push(['<b>Lejárati korrekció</b>:', String.raw`b = (0{,}11852 - 0{,}05478\ln ${F(pd, 4)})^2 = ${F(r.b, 4)}, \quad \text{MA} = \frac{1 + (${F(M, 1)} - 2{,}5)\cdot ${F(r.b, 4)}}{1 - 1{,}5\cdot ${F(r.b, 4)}} = ${F(r.MA, 4)}`]);
      steps.push(['<b>Tőkekövetelmény</b> a kitettség arányában (nem várt veszteség):', String.raw`K = ${F(lgd, 2)}\cdot(${F(r.W, 4)} - ${F(pd, 4)})${c.ma ? String.raw`\cdot ${F(r.MA, 4)}` : ''} = ${Pc(r.K, 3)}`]);
      steps.push(['<b>Kockázati súly és RWA</b> 100 millió Ft EAD-re:', String.raw`\text{RW} = 12{,}5\cdot ${F(r.K, 5)}${sc ? String.raw`\cdot 1{,}06` : ''} = ${Pc(RW, 1)}, \qquad \text{RWA} = ${Pc(RW, 1)}\cdot 100 = ${F(RW * 100, 1)} \text{ M Ft}`]);
      steps.push([`A sztenderd módszerben egy nem minősített vállalat súlya 100%, egy lakossági kitettségé 75%, jelzálogé 35%. Itt a PD = ${p2(pd)} adós súlya ${p0(RW)}. A várható veszteség (${p2(pd * lgd)} a kitettségre) nem része a K-nak: azt az értékvesztés fedezi.`, null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 6. Vasicek-eloszlás ----------
  function vizVas(root) {
    const f = frame(root, 'A Vasicek-eloszlás: a nemteljesítési ráta egy nagy portfólióban', 'Egy végtelenül granulált portfólió éves nemteljesítési rátájának sűrűségfüggvénye. EL: a várható ráta (= PD); a 99,9%-os kvantilis a WCDR; a kettő közötti rész a tőke.');
    const pd = slider(f.ctr, { label: 'PD', min: 0.001, max: 0.05, step: 0.001, value: 0.01, format: p1 }, upd);
    const rr = slider(f.ctr, { label: 'Korreláció R', min: 0.01, max: 0.5, step: 0.01, value: 0.19, format: p0 }, upd);
    const lg = slider(f.ctr, { label: 'LGD', min: 0.1, max: 0.9, step: 0.05, value: 0.45, format: p0 }, upd);
    function upd() {
      const P = pd.value, R = rr.value, W = wcdr(P, R), q99 = wcdr(P, R, 0.99), xm = Math.min(0.999, Math.max(W * 1.12, P * 3));
      const xs = []; for (let i = 1; i <= 400; i++) xs.push(xm * i / 400);
      const d = xs.map(x => [x * 100, vasDens(x, P, R)]).filter(p => isFinite(p[1]));
      const ymax = Math.min(Math.max(...d.map(p => p[1])) * 1.1, 1e6);
      const tail = d.filter(p => p[0] >= P * 100 && p[0] <= W * 100), med = normCdf(normInv(P) / Math.sqrt(1 - R));
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, xm * 100], label: 'Éves nemteljesítési ráta (%)', format: v => n1(v) }, y: { domain: [0, ymax], label: 'Sűrűség', format: v => n0(v) },
        legend: [{ label: 'Sűrűség', color: C1 }, { label: 'EL (= PD)', color: C4 }, { label: 'WCDR (99,9%)', color: C2 }, { label: 'Tőke: WCDR − PD', color: C3 }],
        series: [{ type: 'area', data: tail, color: C3, opacity: 0.18, base: 0 }, { type: 'line', data: d, color: C1, width: 2.4, name: 'Sűrűség' },
          { type: 'vline', value: P * 100, color: C4, dash: '6 4' }, { type: 'vline', value: W * 100, color: C2, dash: '6 4' }, { type: 'vline', value: q99 * 100, color: MUTED, dash: '2 4' }],
        labels: [{ x: W * 100, y: ymax * 0.85, text: 'WCDR ' + p2(W), anchor: 'end', dx: -6 }, { x: P * 100, y: ymax * 0.95, text: 'PD ' + p2(P), dx: 6 }],
        tooltip: (p, s) => `<b>${s.name || ''}</b><br>ráta ${n2(p[0])}%<br>sűrűség ${n1(p[1])}`,
      });
      f.out.innerHTML = `<span>Medián ráta: <b>${p2(med)}</b></span><span>99%: ${p2(q99)}</span><span>99,9% (WCDR): <b>${p2(W)}</b></span><span>Tőke (LGD = ${p0(lg.value)}): <b>${p2(lg.value * (W - P))}</b> a kitettségre</span>`;
      explain(f.calc, null, [
        ['<b>Feltételes nemteljesítési ráta.</b> Ha a közös tényező értéke \\(X\\), a portfólió aránya, amely csődbe megy:', String.raw`P(X) = N\Big(\frac{N^{-1}(${F(P, 3)}) - \sqrt{${F(R, 2)}}\,X}{\sqrt{1 - ${F(R, 2)}}}\Big)`],
        ['<b>Medián év</b> (\\(X = 0\\)): a ráta kisebb, mint a PD, mert az eloszlás jobbra ferde. A sok „átlagosnál jobb” évet kevés nagyon rossz év ellensúlyozza:', String.raw`N\Big(\frac{${F(normInv(P), 3)}}{\sqrt{${F(1 - R, 2)}}}\Big) = ${Pc(med, 2)} < \text{PD} = ${Pc(P, 1)}`],
        ['<b>Ezer évből egyszer</b> (\\(X = -3{,}09\\)):', String.raw`\text{WCDR} = N\Big(\frac{${F(normInv(P), 3)} + ${F(Math.sqrt(R), 3)}\cdot 3{,}090}{${F(Math.sqrt(1 - R), 3)}}\Big) = ${Pc(W, 2)}`],
        ['<b>Tőke a kitettség arányában</b> (lejárati korrekció nélkül):', String.raw`\text{LGD}\cdot(\text{WCDR} - \text{PD}) = ${F(lg.value, 2)}\cdot(${F(W, 4)} - ${F(P, 4)}) = ${Pc(lg.value * (W - P), 2)}`],
        [`R = ${p0(R)} mellett a 99,9%-os év ${n1(W / P)}-szer annyi nemteljesítést hoz, mint az átlagos. Kis korrelációnál az eloszlás a PD körül koncentrálódik (kevés tőke kell), nagy korrelációnál széles és ferde (sok tőke kell).`, null],
      ]);
    }
    upd();
  }

  // ---------- 7. Három korszak ----------
  function vizCmp(root) {
    const f = frame(root, 'Ugyanaz a bank három szabály szerint (Hull 25.1, 25.5, 25.7, 25.8)', 'Vállalati hitel 100, AAA államkötvény 10, jelzáloghitel 50 (millió dollár). A vállalati minősítés a sztenderd súlyt, a PD az IRB-tőkét határozza meg.');
    const RT = [['AAA–AA', 0.0003, 0.2], ['A', 0.001, 0.5], ['BBB', 0.002, 1], ['BB', 0.011, 1], ['B', 0.039, 1.5], ['Nem minősített', 0.01, 1]];
    let ri = 1;
    modeButtons(f, RT.map(r => r[0]), i => { ri = i; pd.value = RT[i][1]; upd(); }, 1);
    const pd = slider(f.ctr, { label: 'Vállalati PD', min: 0.0003, max: 0.06, step: 0.0001, value: 0.001, format: p2 }, upd);
    const lg = slider(f.ctr, { label: 'Vállalati LGD', min: 0.2, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const mp = slider(f.ctr, { label: 'Jelzálog PD', min: 0.001, max: 0.05, step: 0.001, value: 0.005, format: p1 }, upd);
    const ml = slider(f.ctr, { label: 'Jelzálog LGD', min: 0.1, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const b1 = { c: 100, g: 0, m: 25 }, st = { c: 100 * RT[ri][2], g: 0, m: 0.35 * 50 };
      const rc = irb(0, Math.max(pd.value, 0.0003), lg.value, 2.5), rm = irb(2, mp.value, ml.value, 2.5);
      const ir = { c: 12.5 * 100 * rc.K, g: 0, m: 12.5 * 50 * rm.K };
      const T = o => o.c + o.g + o.m, mx = Math.max(T(b1), T(st), T(ir), 1);
      const row = (nm, o, cls) => pbar(`${nm}: vállalati ${n1(o.c)} + jelzálog ${n1(o.m)}`, T(o), mx, n1(T(o)), true, cls);
      f.plot.innerHTML = `<div class="dbars pos">${row('Bázel I', b1, 'mut')}${row('Bázel II sztenderd', st, 'neg')}${row('Bázel II IRB', ir)}</div>
        <table class="t pel"><tr><th></th><th>Vállalati 100</th><th>Állam 10</th><th>Jelzálog 50</th><th>RWA</th><th>Tőke (8%)</th></tr>
        <tr><td>Bázel I</td><td>100%</td><td>0%</td><td>50%</td><td>${n1(T(b1))}</td><td>${n2(0.08 * T(b1))}</td></tr>
        <tr><td>Sztenderd</td><td>${p0(RT[ri][2])}</td><td>0%</td><td>35%</td><td>${n1(T(st))}</td><td>${n2(0.08 * T(st))}</td></tr>
        <tr><td>IRB</td><td>${p1(ir.c / 100)}</td><td>0%</td><td>${p1(ir.m / 50)}</td><td>${n1(T(ir))}</td><td>${n2(0.08 * T(ir))}</td></tr></table>`;
      f.out.innerHTML = `<span>Bázel I: <b>${n1(T(b1))}</b></span><span>Sztenderd: <b>${n1(T(st))}</b></span><span>IRB: <b>${n1(T(ir))}</b></span><span>IRB / sztenderd: ${p0(T(ir) / T(st))}</span>`;
      explain(f.calc, null, [
        ['<b>Bázel I</b> (Hull 25.1): vállalat 100%, OECD-állam 0%, jelzálog 50%:', String.raw`1{,}0\cdot 100 + 0\cdot 10 + 0{,}5\cdot 50 = ${F(T(b1), 1)}`],
        [`<b>Bázel II sztenderd</b> (Hull 25.5): ${RT[ri][0]} vállalat ${p0(RT[ri][2])}, AAA állam 0%, jelzálog 35%:`, String.raw`${F(RT[ri][2], 2)}\cdot 100 + 0\cdot 10 + 0{,}35\cdot 50 = ${F(T(st), 1)}`],
        ['<b>IRB vállalati</b> (Hull 25.7): korreláció, WCDR, lejárati korrekció (M = 2,5):', String.raw`R = ${F(rc.R, 3)},\ \text{WCDR} = ${Pc(rc.W, 2)},\ \text{MA} = ${F(rc.MA, 3)} \;\Rightarrow\; 12{,}5\cdot 100\cdot ${F(lg.value, 2)}\cdot(${F(rc.W, 4)} - ${F(Math.max(pd.value, 0.0003), 4)})\cdot ${F(rc.MA, 3)} = ${F(ir.c, 1)}`],
        ['<b>IRB jelzálog</b> (Hull 25.8): R = 15%, nincs lejárati korrekció:', String.raw`\text{WCDR} = ${Pc(rm.W, 2)} \;\Rightarrow\; 12{,}5\cdot 50\cdot ${F(ml.value, 2)}\cdot(${F(rm.W, 4)} - ${F(mp.value, 3)}) = ${F(ir.m, 1)}`],
        [`Jó minőségű portfólión az IRB jóval kevesebb tőkét köt le, mint a sztenderd vagy a Bázel I; ez volt a bankok ösztönzője az IRB bevezetésére. Rossz minőségű adósnál (például B minősítés, PD ≈ 4%) a különbség eltűnik vagy megfordul. A kimeneti küszöb (72,5%) ma azt biztosítja, hogy az IRB-s RWA ne essen a sztenderd RWA 72,5%-a alá: itt ${n1(0.725 * T(st))}, tehát a küszöb ${T(ir) < 0.725 * T(st) ? 'köt: a bank IRB-vel sem számolhat ennél kevesebbet' : 'nem köt'}.`, null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t08'] = {
    glossary: {
      defs: {
        PD: ['PD', 'Nemteljesítési valószínűség egy éven belül.'], LGD: ['LGD', 'Veszteségráta nemteljesítéskor: 1 − megtérülési ráta.'], EAD: ['EAD', 'Kitettség a nemteljesítés időpontjában.'],
        M: ['M', 'Effektív (pénzárammal súlyozott) hátralévő lejárat, 1–5 év.'], R: ['Korreláció (R, w, ρ)', 'Két adós eszközhozamának korrelációja az egyfaktoros modellben; szabályozói képlet adja.'],
        K: ['Tőkekövetelmény (K)', 'A nem várt veszteség a kitettség arányában: LGD · (WCDR − PD) · MA.'], MA: ['Lejárati korrekció (MA)', '(1 + (M − 2,5)·b) / (1 − 1,5·b); M = 1-nél 1.'],
        b: ['b', 'A lejárati korrekció PD-függő paramétere: (0,11852 − 0,05478 · ln PD)².'], WCDR: ['WCDR', 'Legrosszabb esetbeli (99,9%) nemteljesítési ráta.'],
        RWA: ['RWA', 'Kockázattal súlyozott eszközérték: 12,5 · K · EAD.'], EL: ['Várható veszteség (EL)', 'PD · LGD · EAD.'], N: ['N(·)', 'A standard normális eloszlásfüggvény.'],
        Ninv: ['N⁻¹(·), G(·)', 'A standard normális eloszlásfüggvény inverze (kvantilisfüggvény).'], X: ['Közös tényező (X)', 'A gazdaság állapota; standard normális.'], eps: ['Egyedi tényező (ε)', 'Az adós saját, a többiektől független kockázata.'],
        Ri: ['Eszközhozam (R_i)', 'Az i-edik vállalat standardizált eszközhozama.'], Zi: ['Csődküszöb (Z_i)', 'N⁻¹(PD): ha az eszközhozam ez alá esik, a vállalat csődbe megy.'], w: ['Korreláció (w)', 'Az előadás jelölése a közös tényező súlyára (= R).'],
        L: ['Névérték (L)', 'Az ügylet névértéke (principal) Bázel I-ben.'], V: ['Piaci érték (V)', 'A derivatíva jelenlegi értéke a bank szempontjából.'], a: ['Pótlék (a)', 'A jövőbeli kitettség pótléka a névérték százalékában.'],
        NRR: ['NRR', 'Nettó és bruttó jelenlegi kitettség aránya.'], C: ['Fedezet / hitelegyenértékes (C)', 'Mérlegen kívüli tételnél a hitelegyenértékes, fedezetnél a fedezet értéke.'], E: ['Kitettség (E)', 'A követelés értéke.'],
        H: ['Biztonsági levonás (H)', 'Haircut: a kitettség (H_e), a fedezet (H_c) és a devizaeltérés (H_fx) feltételezett változása.'], S: ['Árbevétel (S)', 'A KKV éves árbevétele millió EUR-ban (5–50).'],
        om: ['ω', 'A korrelációs képlet súlya: (1 − e^(−50·PD)) / (1 − e^(−50)).'],
      },
      symbols: [
        [String.raw`\\text\{PD\}(?:_[a-z])?`, 'PD'], [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`\\text\{EAD\}`, 'EAD'], [String.raw`\\text\{WCDR\}`, 'WCDR'], [String.raw`\\text\{MA\}`, 'MA'], [String.raw`\\text\{RWA\}`, 'RWA'],
        [String.raw`\\text\{EL\}`, 'EL'], [String.raw`\\text\{NRR\}`, 'NRR'], [String.raw`N\^\{-1\}`, 'Ninv'], [String.raw`(?<![A-Za-z\\{_])N(?=\\!?\\left|\\Big|\()`, 'N'], [String.raw`(?<![A-Za-z\\{_])G(?=\()`, 'Ninv'],
        [String.raw`(?<![A-Za-z\\{_])R_i`, 'Ri'], [String.raw`Z_i`, 'Zi'], [String.raw`\\varepsilon_i`, 'eps'], [String.raw`(?<![A-Za-z\\{_])X(?![A-Za-z_])`, 'X'], [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'],
        [String.raw`\\rho(?![A-Za-z])`, 'R'], [String.raw`(?<![A-Za-z\\{_])w(?![A-Za-z_])`, 'w'], [String.raw`(?<![A-Za-z\\{_])M(?![A-Za-z_])`, 'M'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'],
        [String.raw`(?<![A-Za-z\\{_])b(?![A-Za-z_])`, 'b'], [String.raw`(?<![A-Za-z\\{_])L_(?:i|j)`, 'L'], [String.raw`(?<![A-Za-z\\{_])V_i`, 'V'], [String.raw`(?<![A-Za-z\\{_])a_i`, 'a'],
        [String.raw`(?<![A-Za-z\\{_])C_j`, 'C'], [String.raw`(?<![A-Za-z\\{_])E\^\*`, 'E'], [String.raw`H_(?:e|c|\{fx\})`, 'H'], [String.raw`\\omega`, 'om'],
      ],
      terms: [
        ['Cooke-ráta', 'Cooke-ráta', 'Szavatoló tőke / kockázattal súlyozott eszközök ≥ 8% (Bázel I, 1988).'], ['hitelegyenértékes', 'Hitelegyenértékes', 'Mérlegen kívüli tétel vagy derivatíva mérlegen belüli megfelelője.'],
        ['nettósítás', 'Nettósítás', 'Egy partnerrel kötött ügyletek pozitív és negatív értékének összevonása csőd esetén.'], ['kockázati súly', 'Kockázati súly (RW)', 'A kitettséget szorzó százalék; az RWA = Σ RW × kitettség.'],
        ['sztenderd módszer', 'Sztenderd módszer', 'Külső minősítésen és szabályozói súlyokon alapuló hitelkockázati módszer.'], ['IRB', 'IRB', 'Belső minősítésen alapuló módszer: saját PD (és A-IRB-ben LGD, EAD, M) becslés, szabályozói tőkefüggvény.'],
        ['tőkefüggvény', 'Tőkefüggvény', 'A CRR által megadott képlet: K = LGD · [N(...) − PD] · MA.'], ['értékvesztés', 'Értékvesztés (ÉV)', 'A várható hitelveszteségre képzett elszámolás (céltartalék).'],
        ['várható veszteség', 'Várható veszteség (EL)', 'PD · LGD · EAD: az átlagos veszteség.'], ['nem várt veszteség', 'Nem várt veszteség (UL)', 'A 99,9%-os veszteség és a várható veszteség különbsége.'],
        ['granulált', 'Granulált portfólió', 'Sok, egyenként kicsi kitettségből álló portfólió.'], ['kimeneti küszöb', 'Kimeneti küszöb', 'A belső modellekkel számolt RWA legalább a sztenderd 72,5%-a.'],
        ['KKV', 'KKV', 'Kis- és középvállalkozás (árbevétel 50 millió EUR alatt).'], ['ECAI', 'ECAI', 'Elismert külső hitelminősítő intézet.'], ['szavatoló tőke', 'Szavatoló tőke', 'CET1 + AT1 + Tier 2.'],
        ['Vasicek', 'Vasicek-modell', 'Egyfaktoros Gauss-kopula modell a nagy portfólió nemteljesítési rátájára (1987).'], ['konverziós tényező', 'Hitelkonverziós tényező (CF)', 'A mérlegen kívüli tételből várhatóan kitettséggé váló hányad.'],
        ['minősítés', 'Minősítés', 'Hitelképességi besorolás (külső: S&P, Moody\'s, Fitch; belső: a bank saját rendszere).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizNet(c.querySelector('#viz-net')); vizIRB(c.querySelector('#viz-irb')); vizVas(c.querySelector('#viz-vas')); vizCmp(c.querySelector('#viz-cmp'));
      wireJumps(c);
    },
  };
})();
