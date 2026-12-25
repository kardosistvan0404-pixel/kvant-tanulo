/* PKK · 15. tétel: a stressztesztelés módszere, forgatókönyvelemzés, fordított stresszteszt. Elvek, szabályozói
   alkalmazás, példák.
   Források: PKK szóbeli tételsor (2024), Hull: Risk Management and Financial Institutions, 16. fejezet (forgatókönyvek
   előállítása, alap- és perifériás változók, teljes és dinamikus forgatókönyvek, LTCM, fordított stresszteszt 16.1.
   példa, szabályozói ajánlások, CCAR/DFAST, dán közlekedésilámpa-rendszer, Berkowitz-integráció 16.2. példa,
   szubjektív valószínűségek), PKK 12. előadás (ICAAP–SREP, CRR 177. cikk, stresszteszt-szabályozás, LCR),
   Dömötör B. – Miskó J. A.: A piaci kockázat tőkekövetelményének szabályozása (stresszelt VaR), EBA 2025-ös uniós
   stresszteszt (eredmények: 2025. augusztus 1.). Saját példák és szimulációk. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normInv } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const N = normCdf;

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
  // Black–Scholes vételi opció
  function call(S, K, T, r, s) { const d1 = (Math.log(S / K) + (r + s * s / 2) * T) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T); return S * N(d1) - K * Math.exp(-r * T) * N(d2); }
  // regularizált nem teljes béta-függvény (Numerical Recipes), a Student-t farokvalószínűséghez
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break; }
    return h; }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  const tTwoTail = (t, nu) => ibeta(nu / 2, 0.5, nu / (nu + t * t)); // P(|T| > t)
  const normTwoTail = k => 2 * (1 - N(k));
  const sci = v => { if (v === 0) return '0'; const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); return e >= -3 ? fmtTex(v, 6) : `${fmtTex(m, 3)}\\cdot 10^{${e}}`; };
  const yrs = v => (v >= 1e6 ? n0(v / 1e6) + ' millió' : v >= 1e4 ? n0(v) : v >= 10 ? n0(v) : n1(v));

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    ltcm: { w: 900, h: 340, aria: 'Az LTCM konvergencia-arbitrázsa és a biztosítéki láncreakció',
      nodes: { L: party(450, 45, 'LTCM fedezeti alap', 'nagyon magas tőkeáttétel', 'me', 230), X: party(140, 165, 'X kötvény', 'kevésbé likvid: megveszi', 'mkt', 200),
        Y: party(760, 165, 'Y kötvény', 'likvid: eladja (short)', 'mkt', 200), B: party(450, 255, 'Partnerbankok', 'repó, biztosítéki megállapodás', 'bank', 250) },
      edges: [{ from: 'L', to: 'X', label: 'vétel (long)', color: 'c1' }, { from: 'L', to: 'Y', label: 'short', color: 'c3' },
        { from: 'B', to: 'L', label: 'pótfedezet', color: 'c2', lane: -1 }, { from: 'L', to: 'B', label: 'biztosíték', color: 'c4', lane: -1 }],
      notes: [{ x: 450, y: 325, text: '1998: Oroszország csődje → menekülés a likviditásba: X ára ↓, Y ára ↑ → mindkét lábon pótfedezet' }],
      caption: 'Hull 16.1. esettanulmánya. Az LTCM két, azonos kifizetésű kötvény közül a kevésbé likvid (olcsóbb) X-et vette meg, a likvid Y-t eladta, és várta, hogy az áruk összetartson. Kamatváltozáskor a két láb biztosítéki igénye kioltotta volna egymást. 1998 augusztusában az orosz csőd után viszont a befektetők a likvid papírokba menekültek: X ára esett, Y-é emelkedett, így mindkét lábon biztosítékot kellett adni. A korábbi „menekülés a minőséghez” epizódokat az LTCM stressztesztelte, a továbbgyűrűző hatást nem: sok alap tartott hasonló pozíciót, és egyszerre zárta azokat, ami felerősítette a sokkot. A veszteség kb. 4 milliárd dollár lett.' },
    traffic: { w: 900, h: 240, aria: 'Közlekedési lámpa opciók',
      nodes: { I: party(190, 115, 'Életbiztosító, nyugdíjalap', 'célja: „zöld lámpa” státusz', 'mkt', 240), D: party(710, 115, 'Derivatív dealer', 'opció kiírója', 'bank', 200) },
      edges: [{ from: 'I', to: 'D', label: 'opciós díj (olcsó)', color: 'c2', lane: -1 }, { from: 'D', to: 'I', label: 'kifizetés a szabályozói forgatókönyvben', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 222, text: 'piros forgatókönyv (DFSA, 2001): kamat −70 bp, részvény −12%, ingatlan −8%; sárga: −100 bp, −30%, −12%' }],
      caption: 'Hull 16.2. esettanulmánya: a dán felügyelet (DFSA) 2001-ben előre rögzített forgatókönyvekkel tesztelte a biztosítókat és nyugdíjalapokat. A dealerek erre olyan olcsó opciókat kínáltak, amelyek pontosan ezekben a forgatókönyvekben fizetnek, így az intézmény átment a teszten, anélkül hogy a hasonló, de nem pontosan ilyen sokkokkal szemben biztonságosabb lett volna. Tanulság: minden forgatókönyv egy egész lehetséges kimenetcsalád képviselője, és a tesztet ki lehet játszani.' },
    icaap: { w: 900, h: 300, aria: 'ICAAP–SREP párbeszéd és a felügyeleti stresszteszt',
      nodes: { E: party(450, 45, 'EBA, EKB', 'közös forgatókönyv, módszertan', 'mkt', 250), B: party(160, 170, 'Bank', 'ICAAP, ILAAP, belső stresszteszt', 'bank', 240), F: party(740, 170, 'Felügyelet', 'MNB / EKB: SREP', 'ccp', 210), Pb: party(450, 270, 'Nyilvánosság', '3. pillér, eredmények közzététele', 'mkt', 270) },
      edges: [{ from: 'E', to: 'B', label: 'forgatókönyv', color: 'c4' }, { from: 'B', to: 'F', label: 'ICAAP-dokumentáció, eredmények', color: 'c1', lane: -1 }, { from: 'F', to: 'B', label: 'P2R, P2G, intézkedések', color: 'c2', lane: -1 },
        { from: 'E', to: 'F', label: 'minőségbiztosítás', color: 'c4', dash: '5 4' }, { from: 'F', to: 'Pb', color: 'muted', dash: '4 4' }],
      caption: 'A stresszteszt a 2. pillérben két irányból működik. A bank a saját ICAAP-jában (belső tőkemegfelelés-értékelés) maga készít forgatókönyveket, és bemutatja, hogy azokra is van elég tőkéje. A felügyelet a SREP-ben (felügyeleti felülvizsgálat) ezt értékeli, és a közös, felügyeleti stresszteszt (EBA/EKB) eredménye alapján 2. pilléres tőkeelvárást (P2G) állapít meg. A PKK 12. előadás szerint ez folyamatos párbeszéd: a banknak meg kell tudnia védeni a módszereit.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 15. tétel</p>
  <h1>Stressztesztelés: forgatókönyvek, fordított stresszteszt és szabályozás</h1>
  <p class="hero-lead">A VaR és az ES a múltból tanul: amit a megfigyelési időszak nem tartalmaz, azt nem látja. A stresszteszt ezt a hiányt pótolja: azt kérdezi, mi történik a bankkal szélsőséges, de elképzelhető események esetén. A tétel bemutatja a forgatókönyvek előállításának módjait, a fordított stressztesztet, az eredmények felhasználását (a VaR-ral való összekapcsolást is), a stressztesztelés elveit és a szabályozói alkalmazást az ICAAP-tól az EBA-stresszteszten át a stresszelt VaR-ig.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\Delta V = V(x_0 + \Delta x^{\text{stressz}}) - V(x_0)}, \qquad \htmlClass{c-prem}{\max_{\Delta x}\ \big[-\Delta V(\Delta x)\big] \ \text{ feltéve } \ \Delta x \in \text{hihető tartomány}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>forgatókönyv-elemzés: adott sokk → veszteség</span><span><i class="c-prem-bg"></i>fordított stresszteszt: adott veszteség (csőd) → milyen sokk okozza?</span></div>
  </div>
  <ol class="story">
    <li><a href="#t15-miert"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 40 8, 60 8 C 80 8, 90 56, 112 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 54 C 30 52, 40 14, 60 14 C 80 14, 90 50, 112 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M100 30 V56" stroke="var(--hero-accent)" stroke-dasharray="3 3"/></svg><b>1. Miért?</b><span>vastag farok, VaR korlátai</span></a></li>
    <li><a href="#t15-forg"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="14" y="12" width="20" height="44"/></g><g fill="currentColor" opacity=".45"><rect x="44" y="30" width="20" height="26"/><rect x="74" y="24" width="20" height="32"/></g></svg><b>2. Forgatókönyvek</b><span>egy- és többváltozós</span></a></li>
    <li><a href="#t15-ford"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M100 32 H24" stroke="var(--hero-accent)" stroke-width="3"/><path d="M34 22 L22 32 L34 42" stroke="var(--hero-accent)" stroke-width="3" fill="none"/><circle cx="104" cy="32" r="8" fill="currentColor" opacity=".5"/></svg><b>3. Fordított</b><span>mi döntene be?</span></a></li>
    <li><a href="#t15-szab"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 14 L40 20 L70 40 L110 46" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 52 H110" stroke="currentColor" stroke-dasharray="4 4"/></svg><b>4. Szabályozás</b><span>ICAAP, EBA, SVaR</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t15-hatter">Elmélet</a><a href="#t15-miert">Miért kell?</a><a href="#t15-tipus">Típusok</a><a href="#t15-forg">Forgatókönyvek</a><a href="#t15-teljes">Teljes, dinamikus</a>
  <a href="#t15-ford">Fordított stresszteszt</a><a href="#t15-eredm">Eredmények</a><a href="#t15-elvek">Elvek</a><a href="#t15-szab">Szabályozás</a><a href="#t15-makro">Makro-stresszteszt</a><a href="#t15-folyamat">Folyamat</a><a href="#t15-hibak">Hibák</a><a href="#t15-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t15-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Stresszteszt</b><i>stress testing</i><p>Annak becslése, hogyan teljesítene egy portfólió vagy egy egész intézmény szélsőséges, de hihető (extreme but plausible) piaci vagy gazdasági körülmények között. A kérdés nem az, hogy „mennyit veszíthetünk 99%-os valószínűséggel”, hanem az, hogy „mi történik, ha…”.</p></div>
  <div><b>Érzékenységvizsgálat</b><i>sensitivity analysis</i><p>A legegyszerűbb stresszteszt: egyetlen kockázati tényezőt mozdítunk el (például a hozamgörbét 100 bázisponttal), a többit változatlanul hagyjuk. Könnyű számolni és összehasonlítani, de nem veszi figyelembe, hogy válságban sok tényező egyszerre mozdul.</p></div>
  <div><b>Forgatókönyv-elemzés</b><i>scenario analysis</i><p>Több kockázati tényező egyszerre, egymással összhangban mozdul el egy történeti (például 2008) vagy hipotetikus (például „a forint 25%-ot gyengül, a kamat 300 bp-ot emelkedik”) forgatókönyv szerint.</p></div>
  <div><b>Fordított stresszteszt</b><i>reverse stress testing</i><p>Fordítva teszi fel a kérdést: adott, elfogadhatatlan kimenetből (csőd, a tőkekövetelmény megsértése) indul ki, és azokat a forgatókönyveket keresi, amelyek ehhez vezetnek. Rejtett kockázatokat és kockázatok közti kölcsönhatásokat tár fel.</p></div>
  <div><b>Alap- és perifériás változók</b><i>core vs. peripheral variables</i><p>A forgatókönyv általában csak néhány fő változót ír elő (alapváltozók, például a részvényindex). A többit (perifériás változók: hitelfelárak, árfolyamok…) vagy nullának vesszük, vagy az alapváltozókból becsüljük: ez a feltételes stresszteszt.</p></div>
  <div><b>Továbbgyűrűző hatás</b><i>knock-on effect</i><p>A közvetlen veszteség utáni második kör: más intézmények is ugyanúgy reagálnak (eladnak, biztosítékot kérnek, likviditást halmoznak), ami felerősíti a sokkot. A dinamikus forgatókönyv ezt is figyelembe veszi.</p></div>
  <div><b>Szubjektív és objektív valószínűség</b><i>subjective vs. objective</i><p>Objektív: megfigyelt gyakoriságból (a historikus szimuláció 500 napja). Szubjektív: személyes ítélet, „hit foka”, nem adatokon alapul. A stresszforgatókönyvek valószínűsége szubjektív.</p></div>
  <div><b>Stresszelt VaR</b><i>stressed VaR, sVaR</i><p>Olyan VaR, amelyet egy múltbeli, 12 hónapos (250 napos) stresszidőszak adataival számolnak. A Bázel 2.5 (2009) óta a belső modellt használó bankok piaci kockázati tőkéje a normál és a stresszelt VaR összegén alapul.</p></div>
  <div><b>ICAAP, ILAAP és SREP</b><i>Pillar 2</i><p>ICAAP: a bank belső tőkemegfelelés-értékelési folyamata; ILAAP: ugyanez a likviditásra. SREP: a felügyelet felülvizsgálati és értékelési folyamata. A stresszteszt mindhárom kötelező eleme.</p></div>
  <div><b>Alap- és stresszforgatókönyv</b><i>baseline vs. adverse</i><p>A felügyeleti stressztesztben az alapforgatókönyv a legvalószínűbb gazdasági pálya, a kedvezőtlen (adverse) forgatókönyv egy súlyos, de hihető recesszió. Az eredmény a tőkemutató változása a két pálya mentén, több évre előre.</p></div>
  <div><b>Szatellitmodell</b><i>satellite model</i><p>Olyan statisztikai modell, amely a makrogazdasági változókat (GDP, munkanélküliség, kamat) banki kockázati paraméterekre (csődvalószínűség, LGD, kamatbevétel) fordítja le. A makro-stressztesztek motorja.</p></div>
  <div><b>Vastag farok</b><i>fat tails</i><p>A valódi hozameloszlásokban a szélsőséges mozgások sokkal gyakoribbak, mint amit a normális eloszlás jósol (8. és 9. tétel). Ezért nem elég a VaR-t normális eloszlásból számolni.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>1987. október 19-én (fekete hétfő) az S&amp;P 500 index egyetlen nap alatt 22,3 szórásnyit esett. Normális eloszlás mellett egy ekkora mozgás a világegyetem életkora alatt sem fordulna elő; mégis megtörtént. Hull 8.1. táblázata az árfolyamokra mutatja meg ugyanezt: öt szórásnyi napi mozgás átlagosan ötévente fordul elő, holott normális eloszlásnál nagyjából hétezer évente kellene. A stresszteszt innen indult: a bankok elkezdték megkérdezni, mi történne, ha 1987 megismétlődne.</p>
<p>1998-ban a Long-Term Capital Management (LTCM) fedezeti alap végzett stresszteszteket, de a „mindenki egyszerre menekül” típusú továbbgyűrűző hatást nem modellezte, és összeomlott. 2007–2008-ban sokan látták, hogy az amerikai ingatlanpiaci buborék kipukkad; azt nem látták előre, hogy egyszerre sok intézmény veszít, ami menekülést okoz a minőséghez, likviditási válságot és a hitelfelárak robbanását. 2009 tavaszán az amerikai Fed (SCAP, majd 2011-től CCAR) és az európai CEBS (az EBA elődje) közös forgatókönyvvel tesztelte a nagy bankokat. Az első európai tesztek hitelességét rontotta, hogy az ír bankok 2010-ben, a belga–francia Dexia 2011 nyarán átment rajtuk, majd hónapokon belül állami mentésre szorult. Azóta a felügyeleti stresszteszt szigorúbb, és a tőkekövetelmény (P2G) is függ tőle.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Előre néz, nem hátra</strong><p>A VaR/ES a múlt adataiból becsül; a stresszteszt olyan eseményeket is vizsgál, amelyek a megfigyelési időszakban nem történtek meg, de megtörténhetnek.</p></div>
  <div class="tile t2"><strong>A forgatókönyv minősége a lényeg</strong><p>Hihető, teljes (a perifériás változók és a továbbgyűrűző hatás is benne van) és dinamikus (a bank és a piac reagál) forgatókönyv kell. A felső vezetés bevonása nélkül az eredményt nem veszik komolyan.</p></div>
  <div class="tile t3"><strong>Döntést kell hoznia</strong><p>A stresszteszt akkor ér valamit, ha következménye van: pozíciók átalakítása, fedezés, tőkeemelés, limitek, vészhelyzeti terv. A szabályozó ezért köti a tőkekövetelményt az eredményhez.</p></div>
</div>

<details class="derive"><summary>Levezetés: feltételes stresszteszt, a forgatókönyv hihetősége és a stresszforgatókönyvek beépítése a VaR-ba</summary>
<p><b>1. Feltételes stresszteszt.</b> Legyen $x$ az alapváltozó (például a részvényindex hozama), $y$ egy perifériás változó, együttes normális eloszlással. Ha az alapváltozót $\Delta x$-szel sokkoljuk, a perifériás változó feltételes várható értéke a regresszió:</p>
$$\mathbb{E}[\Delta y \mid \Delta x] = \beta\,\Delta x, \qquad \beta = \rho\,\frac{\sigma_y}{\sigma_x}$$
<p>Több alap- és perifériás változóra vektoros formában $\mathbb{E}[\Delta y \mid \Delta x] = \Sigma_{yx}\Sigma_{xx}^{-1}\Delta x$ (Kupiec, 1999). Kim és Finger (2000) „törött nyíl” (broken arrow) módszere annyiban más, hogy a $\rho$ korrelációt és a szórásokat stresszidőszakból becsüli, mert válságban a korrelációk megnőnek. Ha a perifériás változókat nullának vesszük ($\beta = 0$), a forgatókönyv hiányos, és a veszteséget jellemzően alábecsüljük.</p>
<p><b>2. Miért nem jó egy enyhe időszak felnagyítása?</b> Ha egy múltbeli, közepesen rossz időszak minden mozgását $\lambda$-szorosára nagyítjuk ($\Delta x \to \lambda\Delta x$), a szórások $\lambda$-szorosukra nőnek, de a korrelációk változatlanok maradnak, hiszen $\text{corr}(\lambda X, \lambda Y) = \text{corr}(X, Y)$. Válságban viszont a korrelációk is nőnek, ezért a felnagyított forgatókönyv a diverzifikációt túlbecsüli.</p>
<p><b>3. A fordított stresszteszt mint optimalizálás.</b> Keressük azt a $\Delta x$ változást, amely a legnagyobb veszteséget okozza, de még hihető. A hihetőséget korlátokkal (Hull 16.1. példájában: $40 \le S \le 60$, $10\% \le \sigma \le 30\%$) vagy a sokk Mahalanobis-távolságával mérhetjük:</p>
$$\max_{\Delta x}\ \big[-\Delta V(\Delta x)\big] \quad\text{feltéve}\quad \Delta x^{\top}\Sigma^{-1}\Delta x \le c^2$$
<p>Ha $\Delta V$ lineáris ($\Delta V = \delta^{\top}\Delta x$), a megoldás zárt alakú: a legrosszabb sokk $\Delta x^* = -c\,\Sigma\delta/\sqrt{\delta^{\top}\Sigma\delta}$, a veszteség $c\sqrt{\delta^{\top}\Sigma\delta}$, vagyis $c$-szer a portfólió szórása. Ebből látszik a kapcsolat a VaR-ral: normális eloszlásnál $c = z_q$ esetén a legrosszabb hihető forgatókönyv vesztesége éppen a VaR. Nemlineáris portfóliónál (opciók) numerikus keresés kell (Hull: Excel Solver), sok változónál pedig dimenziócsökkentés (5–10 kulcsváltozó vagy főkomponensek).</p>
<p><b>4. A „szorzó” típusú fordított teszt.</b> Egy múltbeli forgatókönyv $\Delta x^{\text{tört}}$ mozgásait $\lambda$-szorosára nagyítva azt a $\lambda^*$-ot keressük, amelynél a veszteség eléri a tőkét: $-\Delta V(\lambda^*\Delta x^{\text{tört}}) = \text{tőke}$. Lineáris esetben $\lambda^* = \text{tőke}/(-\delta^{\top}\Delta x^{\text{tört}})$. Hull példája: a bank túlélné 2008 megismétlődését, de 50%-kal nagyobb mozgásokat már nem.</p>
<p><b>5. Stresszforgatókönyvek a VaR-ban (Berkowitz).</b> Legyen $n_s$ stresszforgatókönyv, összesen $p$ szubjektív valószínűséggel, és $n_v$ historikus szcenárió, egyenként $(1-p)/n_v$ valószínűséggel. A veszteségeket csökkenő sorrendbe rakjuk, és összegezzük a valószínűségeket a legrosszabbtól. A $q$ szintű VaR az első olyan veszteség, ahol a halmozott valószínűség meghaladja $1-q$-t; az ES a legrosszabb $1-q$ valószínűségtömeg súlyozott átlaga:</p>
$$\text{VaR}_q = \min\Big\{L_{(m)} : \sum_{j \le m} \pi_{(j)} > 1 - q\Big\}, \qquad \text{ES}_q = \frac{1}{1-q}\sum_{j}\pi_{(j)}^{*}\,L_{(j)}$$
<p>ahol $\pi^*$ a valószínűségek legfeljebb $1-q$ összegig levágott része.</p>
</details>

<h3>A stressztesztelés feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A forgatókönyv szélsőséges, de hihető.</b> Ha túl enyhe, nem mond semmi újat a VaR-hoz képest; ha hihetetlen (például minden piac egyszerre 90%-ot esik), a vezetés legyint rá („mindig van egy-két forgatókönyv, ami elsüllyeszt minket”). A hihetőség mércéje lehet a múlt (történt már ilyen), a szakértői ítélet vagy statisztikai távolság (Mahalanobis).</p>
<p><b>2. A portfólió a sokk pillanatában változatlan (statikus mérleg).</b> Az azonnali hatás számításánál a pozíciókat rögzítjük, a felügyeleti stressztesztben (EBA) a mérleg szerkezete három évig nem változik. Ettől lesz az eredmény összehasonlítható, de a valóságban a bank alkalmazkodna (fedez, csökkenti a kitettséget), a piac pedig reagálna; ezért kellenek a dinamikus forgatókönyvek is.</p>
<p><b>3. A portfólió teljesen újraértékelhető a sokkolt változókkal.</b> Kis mozgásra a delta (és gamma) közelítés elég, a stresszteszt mozgásai viszont olyan nagyok, hogy a görög betűs közelítés megbízhatatlan (Hull). Ezért teljes újraértékelés kell, ami opciós könyveknél számításigényes.</p>
<p><b>4. A perifériás változók viselkedése az alapváltozókból becsülhető.</b> A feltételes stresszteszt ettől lesz teljes. A regresszió azonban nyugodt időszakban becsült kapcsolatot ad; válságban a korrelációk megváltoznak, ezért stresszidőszaki becslés (broken arrow) kell.</p>
<p><b>5. A makrováltozók és a banki kockázati paraméterek kapcsolata stabil.</b> A makro-stresszteszt szatellitmodelljei (GDP → csődvalószínűség) múltbeli adatokra épülnek. Ha a válság más természetű (például a 2020-as világjárvány állami támogatásokkal), a kapcsolat eltérhet.</p>
<p><b>6. A forgatókönyvek valószínűsége legalább durván megadható.</b> Az eredmények VaR-ba építéséhez (Berkowitz) szubjektív valószínűség kell. Az emberek rosszul becsülnek ritka eseményeket, ezért Hull előre megadott kategóriákat javasol (0,05%, 0,2%, 0,5%).</p>
</div>
</section>

<section class="sec" id="t15-miert">
<h2><span class="num">1</span>Miért kell stresszteszt a VaR mellé?</h2>
<p>Hull három módszert sorol fel, amellyel a VaR/ES számítás túllép a „jövő = a közelmúlt véletlen mintája” feltevésen: a <b>volatilitás-skálázást</b> (nagy volatilitáskor szélsőségesebb kimenetek), a <b>szélsőérték-elméletet</b> (a historikus eloszlás farkának meghosszabbítása) és a <b>stresszelt VaR-t</b> (egy múltbeli, különösen nehéz 250 napos időszak hatása). Mindhárom visszatekintő marad: ami a megfigyelési időszakban nem történt meg, és lényegesen más, mint a korábbiak, azt nem látják. A stresszteszt ezt a gyengeséget próbálja pótolni.</p>
<div class="viz" id="viz-tail"></div>
</section>

<section class="sec" id="t15-tipus">
<h2><span class="num">2</span>A stressztesztek típusai</h2>
<table class="t"><tr><th>Szempont</th><th>Típus</th><th>Mit csinál</th></tr>
<tr><td rowspan="3">Mi a sokk?</td><td>Érzékenységvizsgálat</td><td>egy tényező mozdul (például +100 bp párhuzamos hozamgörbe-eltolódás)</td></tr>
<tr><td>Forgatókönyv-elemzés</td><td>több tényező együtt, történeti vagy hipotetikus forgatókönyv szerint</td></tr>
<tr><td>Fordított stresszteszt</td><td>adott (elfogadhatatlan) kimenethez keresi a forgatókönyvet</td></tr>
<tr><td rowspan="2">Ki számol?</td><td>Alulról felfelé (bottom-up)</td><td>a bank a saját modelljeivel és adataival (EBA-teszt)</td></tr>
<tr><td>Felülről lefelé (top-down)</td><td>a felügyelet vagy jegybank egységes modellel minden bankra (MNB makro-stresszteszt)</td></tr>
<tr><td rowspan="2">Mire?</td><td>Szolvencia-stresszteszt</td><td>a tőke elég-e a veszteségekre (CET1-mutató a forgatókönyv végén)</td></tr>
<tr><td>Likviditási stresszteszt</td><td>a likvid eszközök fedezik-e a kiáramlást (LCR: 30 napos stressz, ILAAP)</td></tr>
<tr><td rowspan="2">Milyen szinten?</td><td>Mikroprudenciális</td><td>egy intézmény túlélése</td></tr>
<tr><td>Makroprudenciális</td><td>a rendszer egésze, másodkörös és fertőzési hatásokkal (14. tétel)</td></tr></table>
<p>A PKK 12. előadás szerint a szabályozás így rétegzi: az 1. pillérben a stresszteszt követelménye „homályos” (érzékenységvizsgálat); a 2. pillérben a gazdasági tőkére külön stresszteszt-rendszert kell kialakítani; érzékenységvizsgálat mindenkinél kell, a nagyobb intézményeknél a forgatókönyv-elemzés az ICAAP kötelező eleme; évente legalább egyszer számolni és értékelni kell, és jelenteni a vezetésnek; enyhe gazdasági recesszióra kötelező ICAAP-tőkét képezni, a súlyosabbak kezelése a bank belátására van bízva.</p>
</section>

<section class="sec" id="t15-forg">
<h2><span class="num">3</span>A forgatókönyvek előállítása</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egy változó sokkolása</span>$$\Delta x_k = \text{nagy},\quad \Delta x_{j\neq k} = 0$$<p>Hull példái: ±100 bp párhuzamos hozamgörbe-eltolódás; az implicit volatilitások ±50%-a; részvényindex ±10%; fő deviza árfolyama ±6%, kisebb devizáé ±20%. A mozgás olyan nagy, hogy a delta–gamma közelítés már megbízhatatlan.</p></div>
  <div class="fcard"><span class="flabel">Történeti forgatókönyv</span>$$\Delta x = \Delta x^{\text{tört}}\ (\text{például } 1987.10.19.)$$<p>Az összes piaci változó egy múltbeli szélsőséges nap vagy időszak mozgását kapja: 1987. október 19. (−22,3 szórás), 1988. január 8. (6,8 szórás), 2001. szeptember 11., 2008. szeptember 15. (Lehman), 2020. március (a Dow Jones −7,79%, −9,99%, −12,93% három napon). A volatilitásokat is sokkolni kell.</p></div>
  <div class="fcard"><span class="flabel">Vezetői (hipotetikus) forgatókönyv</span>$$\text{„Mi mehet félre?”}$$<p>A felső vezetés és a közgazdászok bizottsága a piaci, politikai, gazdasági helyzet ismeretében. Clemens és Winkler szerint a jó bizottság 3–5 tagú, különböző hátterű, és tagjai valódi vitát folytatnak. Hull szerint ezek a leghasznosabb forgatókönyvek, és ettől „veszi meg” a vezetés a stressztesztet.</p></div>
</div>
<p>A vezetői forgatókönyvnél nem kell különlegesen eredetinek lenni: 2005–2006-ban sokan látták, hogy az amerikai lakáspiacon buborék van. Egy egyszerű forgatókönyv, „a lakásárak országosan 20–30%-ot esnek”, sokat elárult volna. A történelem nem ismétli önmagát pontosan (részben mert a szereplők tanulnak a korábbi válságokból), ezért a múltbeli forgatókönyveket a jelen helyzetre kell igazítani.</p>
<h3>Alap- és perifériás változók: a feltételes stresszteszt</h3>
<p>A vezetői forgatókönyv általában csak néhány alapváltozót ír elő („a részvénypiac 30%-ot esik”). A többi változó (hitelfelárak, árfolyam, kamatok) értékét háromféleképpen adhatjuk meg: nullának vesszük (hiányos, alulbecsül), az alapváltozókra futtatott regresszióval becsüljük (feltételes stresszteszt, Kupiec), vagy a regressziót stresszidőszaki korrelációkkal végezzük (Kim–Finger „törött nyíl”). Az ábrán egy saját példabank treasury-könyvén hasonlíthatod össze a hármat.</p>
<div class="viz" id="viz-cond"></div>
</section>

<section class="sec" id="t15-teljes">
<h2><span class="num">4</span>Teljes és dinamikus forgatókönyvek</h2>
<p>A forgatókönyvnek a közvetlen hatáson túl a <b>továbbgyűrűző hatásokat</b> is tartalmaznia kell: azt, hogy a sokk sok intézményt ugyanúgy ér, és ezek ugyanúgy reagálnak. 2007-ben ebből lett a menekülés a minőséghez, a likviditási válság és a hitelfelárak elszállása; 1998-ban ebből lett az LTCM vége.</p>
<div class="deal" data-deal="ltcm"></div>
<p>A forgatókönyv ideális esetben <b>dinamikus</b>: a stresszt végző intézmény és a többi szereplő reakcióját is tartalmazza. Hull példája: egy bank vételi opciókat írt ki, és delta-semleges fedezést tart. Ha az alaptermék ára nagyot ugrik, azonnali veszteség keletkezik, a delta-semlegesség fenntartásához pedig drágán kell sok alapterméket venni. Mivel egy ilyen sokk után a volatilitás jellemzően magas (nagy le-fel mozgásokkal), a további fedezés is különösen költséges lesz. A statikus forgatókönyv ezt a második kört nem látja.</p>
</section>

<section class="sec" id="t15-ford">
<h2><span class="num">5</span>Fordított stresszteszt</h2>
<p>A fordított stresszteszt számítási eljárással keresi azokat a forgatókönyveket, amelyek a pénzügyi intézmény csődjéhez (vagy egy elfogadhatatlan veszteséghez) vezetnek. Sok felügyelet ma már kötelezően előírja. Előnye, hogy nem a kockázatkezelő fantáziáján múlik, milyen forgatókönyvet néz meg: az eljárás magától mutatja meg a portfólió gyenge pontjait, beleértve a nemlineáris, „rejtett” kombinációkat is.</p>
<p><b>Hull 16.1. példája.</b> Egy intézmény négy európai vételi opciós pozíciót tart ugyanarra a termékre: az ár 50 dollár, a kockázatmentes kamat 3%, a volatilitás 20%, osztalék nincs. Pozíciók (ezer darab), kötési árak és futamidők: +250 (50; 1 év), −125 (60; 1,5 év), −75 (40; 0,8 év), −50 (55; 0,5 év). A pozíció mai értéke −25,90 ezer dollár. (Hull a táblázatban millió dollárt ír, de 250 ezer opció 4,71 dolláros áron 1176,67 ezer dollár, ezért itt ezer dollárban számolunk.) Az egynapos változásokat korlátozzuk: az ár 40 és 60, a volatilitás 10% és 30% között maradhat. A Solverrel kapott legrosszabb eset: a volatilitás 10%-ra esik, az ár 45,99-re, a veszteség 289,38. Ha a volatilitás alsó korlátja 20% (mert nem valószínű, hogy egy 8%-os áresés mellett a volatilitás összeomlik), a legrosszabb eset 42,86-os ár mellett 87,19 veszteség.</p>
<div class="viz" id="viz-rev"></div>
<p><b>A gyakorlatban.</b> Az összes piaci változón keresni Hull szerint általában kivitelezhetetlen. Három egyszerűsítés: (1) 5–10 kulcsváltozót azonosítunk, és a többit ezekből becsüljük (mint a feltételes stressztesztben); (2) főkomponens-elemzéssel (lehetőleg stresszidőszaki adatokon) csökkentjük a dimenziót, és a főkomponensek terén keresünk, ami kevesebb hihetetlen forgatókönyvet ad; (3) rögzített szerkezetet adunk: egy múltbeli rossz forgatókönyv mozgásainak azt a szorzóját keressük, amelynél egy adott veszteségszint bekövetkezik. A fordított stresszteszt a stressztesztelő bizottság ötletelését is segíti: az elemzők előre hoznak néhány katasztrofális forgatókönyvet, a bizottság a hihetetleneket elveti, a többit hihetővé alakítja és megtartja.</p>
</section>

<section class="sec" id="t15-eredm">
<h2><span class="num">6</span>Mit kezdjünk az eredményekkel?</h2>
<p>Hull szerint a stressztesztelés legnagyobb problémája, hogy az eredményeket gyakran figyelmen kívül hagyják: „mindig van egy-két forgatókönyv, ami elsüllyeszt minket, mindenre nem tudunk felkészülni”. A jó válasz: „elfogadhatók-e ezek a kockázatok? Ha nem, milyen ügyletekkel vagy lépésekkel tehetjük elfogadhatóvá őket?” A lehetséges lépések: fedezés (például opció vásárlása a legrosszabb forgatókönyvre), a pozíció csökkentése vagy limitálása, tőkeemelés vagy osztalékvisszatartás, likviditási tartalék építése, vészhelyzeti (helyreállítási) terv.</p>
<p>A vezetésnek két jelentése van arról, mi mehet félre: a VaR/ES és a stresszteszt. <b>Berkowitz (2000)</b> javaslata, hogy a kettőt egyesítsük: minden stresszforgatókönyv kapjon szubjektív valószínűséget, és a historikus szimuláció forgatókönyvei mellé kerüljön. Mivel az emberek rosszul becsülik a ritka események valószínűségét, Hull kategóriákat javasol: 0,05% („rendkívül valószínűtlen, kétezerből egy”), 0,2% („nagyon valószínűtlen, de annyi súlyt kap, mint egy historikus nap a 500-ból”) és 0,5% („valószínűtlen, de több súlyt kap egy historikus napnál”). Rebonato (2010) Bayes-hálókkal pontosítja: egy több eseményből álló forgatókönyv valószínűsége az első esemény valószínűsége szorozva a második feltételes valószínűségével, és így tovább.</p>
<div class="viz" id="viz-berk"></div>
<p><b>Szubjektív és objektív valószínűség.</b> A historikus szimuláció valószínűségei objektívek (megfigyelt gyakoriság), a forgatókönyveké szubjektívek (személyes ítélet). Sok elemző ódzkodik a szubjektívtől; Hull szerint politikai oka is van: ha a historikus adat alapján döntenek és baj lesz, az adatot lehet hibáztatni, ha a bizottság ítélete alapján, akkor a bizottságot. Csak objektív valószínűségekkel viszont a kockázatkezelés szükségszerűen visszatekintő marad, és nem használja ki a vezetők ítélőképességét. Hull hozzáteszi: az integráció érdekes ötlet, de sem a bankok, sem a szabályozók nem vették át széles körben.</p>
</section>

<section class="sec" id="t15-elvek">
<h2><span class="num">7</span>A stressztesztelés elvei</h2>
<p>A Bázeli Bizottság 2009-ben, a válság tanulságai alapján adta ki a stressztesztelés elveit (2018-ban átdolgozta). Hull 21 ajánlásként foglalja össze; a lényeg csoportosítva:</p>
<div class="tiles">
  <div class="tile t1"><strong>Irányítás és kultúra</strong><p>A stresszteszt a bank irányítási és kockázatkezelési kultúrájának része; az eredmények a stratégiai döntésekre is hatnak. Az igazgatóság és a felső vezetés részt vesz a célok és forgatókönyvek kijelölésében, az eredmények megvitatásában és a döntésekben. Írásos szabályzat, dokumentáció, rendszeres és független felülvizsgálat, megfelelő informatikai háttér.</p></div>
  <div class="tile t2"><strong>Lefedettség és súlyosság</strong><p>Az egész bankra kiterjed, nem területenként külön; többféle kockázatot és többféle súlyosságot vizsgál, előretekintő forgatókönyvekkel és rendszerszintű visszacsatolásokkal. Fordított stresszteszttel azt is meg kell határozni, mi veszélyeztetné a bank életképességét.</p></div>
  <div class="tile t3"><strong>Speciális szempontok</strong><p>A finanszírozási és eszközpiaci nyomás egyidejűsége és a piaci likviditás romlása; a kockázatcsökkentő technikák hatékonyságának megkérdőjelezése; értékpapírosított és egyedi termékek; értékpapírosításra váró („pipeline”) kitettségek; hírnévkockázat és mérlegen kívüli egységek; erősen tőkeáttételes partnerek és rossz irányú kockázat.</p></div>
</div>
<p><b>A felügyeletekre vonatkozó ajánlások:</b> rendszeresen és átfogóan értékeljék a bankok stressztesztelési programját; hiányosság esetén kötelezzék a vezetést javításra; szükség esetén vitassák a forgatókönyvek körét és súlyosságát, kérjenek érzékenységvizsgálatot, adott forgatókönyveket vagy fordított stressztesztet; a 2. pillérben (SREP) használják az eredményeket a tőke és a likviditás megfelelőségének értékelésére; futtassanak közös forgatókönyvön alapuló teszteket; és más hatóságokkal együttműködve keressék a rendszerszintű sérülékenységeket.</p>
<h3>Ki írja a forgatókönyvet?</h3>
<div class="compare">
  <div class="bad"><b>Ha a bank írja</b><p>A bank érdeke, hogy a szabályozói tőkéje alacsony legyen, ezért nem érdekelt olyan forgatókönyvekben, amelyek után a felügyelet több tőkét kérne: a forgatókönyvek hajlamosak „felhígulni”.</p></div>
  <div class="bad"><b>Ha a felügyelet írja</b><p>Rá tudja irányítani a figyelmet a számára aggasztó recesszióra, és összehasonlítható eredményt kap. Hátránya, hogy a bankok csak ezekkel foglalkoznak, és ki is játszhatják őket (dán közlekedési lámpa). Ideális: mindkettő.</p></div>
</div>
<div class="deal" data-deal="traffic"></div>
</section>

<section class="sec" id="t15-szab">
<h2><span class="num">8</span>Szabályozói alkalmazás</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. pillér: stresszelt VaR (Bázel 2.5)</span>$$K = \max(\text{VaR}_{t-1},\ m_c\,\overline{\text{VaR}}_{60}) + \max(\text{sVaR}_{t-1},\ m_s\,\overline{\text{sVaR}}_{60})$$<p>A belső modellt használó bankok piaci kockázati tőkéje a normál és a stresszelt (egy 12 hónapos stresszidőszak adataival számolt) VaR összege; a szorzók 3 és 4 között az utóteszteléstől függően. Dömötör és Miskó számítása szerint a magyar részvénypiacon ez nagyjából megháromszorozta a belső modell szerinti tőkét. Az FRTB-ben (Bázel IV) a stresszidőszakra kalibrált 97,5%-os ES váltja.</p></div>
  <div class="fcard"><span class="flabel">1. pillér: IRB hitelkockázati stresszteszt</span>$$\text{CRR 177. cikk}$$<p>A belső minősítési módszert használó bankoknak rendszeresen stresszelniük kell a hitelkockázati tőkekövetelményt „súlyos, de valószerűnek tekinthető recessziós forgatókönyvekkel”, értékelve a minősítési migrációkat, a portfólió túlnyomó részére (PKK 12. előadás).</p></div>
  <div class="fcard"><span class="flabel">2. pillér: ICAAP, ILAAP, SREP</span>$$\text{P2R} + \text{P2G}$$<p>A bank saját stressztesztjei az ICAAP-ban (3–5 éves tőketervezés) és az ILAAP-ban; a felügyelet a SREP-ben értékeli őket. A P2R a modellen kívüli kockázatokra kötelező tőke, a P2G a felügyeleti stresszteszt alapján elvárt tőketartalék (nem kötelező minimum, de a bank tervezésében figyelembe kell venni).</p></div>
</div>
<div class="deal" data-deal="icaap"></div>
<h3>Felügyeleti stressztesztek</h3>
<table class="t"><tr><th>Teszt</th><th>Ki, kire</th><th>Lényeg</th></tr>
<tr><td>CCAR (2011-től; elődje a 2009-es SCAP)</td><td>Fed, a nagy amerikai bankok</td><td>Recessziós forgatókönyvek (mint 1973–75, 1981–82, 2007–09) kb. 25 változóval (GDP, munkanélküliség, részvény- és lakásárindex). A bank tőketervet nyújt be, az osztalékot is beleértve.</td></tr>
<tr><td>DFAST</td><td>Fed, a 10 milliárd dollár feletti bankok</td><td>Hasonló forgatókönyvek, de tőketerv nélkül, egységes tőkekezelési feltevésekkel. Mindkettő több ezer oldalnyi modellindoklással jár.</td></tr>
<tr><td>EBA uniós stresszteszt (kétévente)</td><td>EBA, EKB, nemzeti hatóságok, a legnagyobb uniós bankok</td><td>Alulról felfelé, statikus mérleggel, 3 éves horizonton. 2025: 64 bank 17 országból (az uniós banki eszközök kb. 75%-a); a kedvezőtlen forgatókönyvben az uniós GDP 6,3%-kal esik, a munkanélküliség 5,8 százalékponttal nő. Eredmény: a CET1-mutató 16%-ról 370 bp-tal, kb. 12%-ra csökken; a veszteségek 547 milliárd euró (hitel: 394, piaci: 98, működési: 55).</td></tr>
<tr><td>MNB makro-stresszteszt</td><td>MNB, a hazai bankrendszer</td><td>Felülről lefelé, saját szatellitmodellekkel; a pénzügyi stabilitási jelentésben közli a tőke- és likviditási stresszteszt eredményeit.</td></tr></table>
<p>A <b>likviditás</b> stressztesztje is beépült a szabályozásba: az LCR (likviditásfedezeti mutató) azt írja elő, hogy a jó minőségű likvid eszközök fedezzék egy szabályozó által meghatározott, 30 napos stresszhelyzet nettó kiáramlását (Magyarországon 2017 óta legalább 100%).</p>
</section>

<section class="sec" id="t15-makro">
<h2><span class="num">9</span>Egy makro-stresszteszt működése</h2>
<p>A felügyeleti stresszteszt lépései: (1) makroforgatókönyv (GDP, munkanélküliség, kamatok, árfolyam, ingatlanárak) alap- és kedvezőtlen pályával; (2) szatellitmodellek, amelyek a makrováltozókat banki paraméterekre fordítják (PD, LGD, kamatbevétel, díjbevétel); (3) a veszteségek és bevételek kiszámítása évenként, statikus mérleggel; (4) a kockázattal súlyozott eszközök (RWA) változása, mert a magasabb PD az IRB-képletben több tőkét köt le; (5) a tőkemutató pályája és összevetése a követelménnyel. Az ábra egy egyszerű saját modellbanknál végigköveti ezt.</p>
<div class="viz" id="viz-macro"></div>
</section>

<section class="sec" id="t15-folyamat">
<h2><span class="num">10</span>Hogyan zajlik egy stresszteszt a bankban?</h2>
<ol class="steps">
  <li><span class="who">Igazgatóság, felső vezetés</span><b>Célok és kockázati étvágy.</b> Mire kell a teszt (ICAAP-tőke, limitek, stratégia, helyreállítási terv), melyik kockázatok lényegesek (materialitás), mi az elfogadhatatlan kimenet.</li>
  <li><span class="who">Stressztesztelő bizottság, közgazdászok</span><b>Forgatókönyvek kidolgozása.</b> Történeti, vezetői és szabályozói forgatókönyvek; az elemzők fordított stresszteszttel hoznak javaslatokat, a bizottság (3–5, eltérő hátterű tag) elveti a hihetetleneket és pontosítja a többit.</li>
  <li><span class="who">Kockázatkezelés, közgazdasági elemzés</span><b>Teljessé tétel.</b> A perifériás változók becslése (feltételes stresszteszt, stresszidőszaki korrelációk), a volatilitások sokkolása, a továbbgyűrűző és likviditási hatások hozzáadása.</li>
  <li><span class="who">Kockázatkezelés, kontrolling</span><b>Számítás.</b> Teljes újraértékelés a kereskedési könyvben; PD-, LGD- és migrációs modellek a banki könyvben; kamatbevétel, díjak, működési veszteségek, RWA és tőkemutató-pálya.</li>
  <li><span class="who">Vezetés, igazgatóság</span><b>Értékelés és döntés.</b> Elfogadhatók-e a kockázatok? Fedezés, pozíciócsökkentés, limitmódosítás, tőke- és likviditási terv, osztalékpolitika, helyreállítási terv frissítése. Opcionálisan az eredmények beépítése a VaR-ba (Berkowitz).</li>
  <li><span class="who">Belső ellenőrzés, felügyelet</span><b>Dokumentáció és felülvizsgálat.</b> Az ICAAP-ban dokumentálják, a felügyelet a SREP-ben értékeli és vitatja; évente legalább egyszer, válságban gyakrabban.</li>
</ol>
</section>

<section class="sec" id="t15-hibak">
<h2><span class="num">11</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A stresszteszt egy nagyon magas konfidenciaszintű VaR.</b><p class="ok">✓ A VaR egy eloszlás kvantilise múltbeli adatokból; a stresszteszt konkrét, előretekintő forgatókönyvek hatása, valószínűség nélkül (vagy szubjektív valószínűséggel).</p></div>
  <div class="bad"><b>✗ Elég az alapváltozót sokkolni, a többi változatlan.</b><p class="ok">✓ Hiányos forgatókönyv: a perifériás változókat az alapváltozókból kell becsülni, lehetőleg stresszidőszaki korrelációkkal.</p></div>
  <div class="bad"><b>✗ Egy enyhe időszak mozgásait háromszorosra nagyítva jó stresszforgatókönyvet kapunk.</b><p class="ok">✓ A nagyítás nem növeli a korrelációkat, válságban viszont azok is nőnek; a diverzifikációt túlbecsüljük.</p></div>
  <div class="bad"><b>✗ A fordított stresszteszt a legrosszabb elképzelhető forgatókönyv.</b><p class="ok">✓ A csődhöz vezető forgatókönyvet keresi a hihető tartományban; hihetőségi korlátok nélkül értelmetlen (Hull: a 10%-os volatilitás 8%-os áreséssel együtt valószínűtlen).</p></div>
  <div class="bad"><b>✗ Nagy mozgásokra is elég a delta–gamma közelítés.</b><p class="ok">✓ A stresszteszt mozgásai olyan nagyok, hogy teljes újraértékelés kell.</p></div>
  <div class="bad"><b>✗ Ha a bank átment a felügyeleti teszten, biztonságos.</b><p class="ok">✓ A teszt egy forgatókönyvet néz, és kijátszható (dán közlekedési lámpa); az ír bankok 2010-ben, a Dexia 2011-ben átment, majd mentésre szorult.</p></div>
  <div class="bad"><b>✗ Az ICAAP-ban minden stresszforgatókönyvre tőkét kell tartani.</b><p class="ok">✓ A PKK 12. előadás szerint enyhe recesszióra kötelező ICAAP-tőkét képezni, a súlyosabbakra a bank dönt; a felügyeleti teszt alapján a P2G-t a felügyelet állapítja meg.</p></div>
</div>
</section>

<section class="sec" id="t15-quiz">
<h2><span class="num">12</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Milyen három módon állíthatók elő forgatókönyvek a stresszteszthez (Hull 16.1)?</summary>
<div class="ans">Egy változó nagy elmozdítása, a többi változatlan; több változó együttes mozgása egy múltbeli szélsőséges időszak szerint (esetleg felnagyítva); a felső vezetés és a közgazdászok által kidolgozott hipotetikus forgatókönyvek.</div></details>
<details><summary>Mi a fordított stresszteszt, és mire használják?</summary>
<div class="ans">Számítási eljárás, amely a csődhöz (elfogadhatatlan veszteséghez) vezető forgatókönyveket keresi, hihetőségi korlátok között. Rejtett kockázatokat és kölcsönhatásokat tár fel, és a stressztesztelő bizottság ötletelését segíti; sok felügyelet előírja.</div></details>
<details><summary>Miért vezethet a szabályozási környezet ahhoz, hogy a bank alábecsüli a stresszforgatókönyveket?</summary>
<div class="ans">Mert a bank érdeke az alacsony szabályozói tőke, és nem érdekelt olyan forgatókönyvekben, amelyek miatt a felügyelet több tőkét írna elő; ezért a saját forgatókönyvei hajlamosak felhígulni. Ezért írnak elő a felügyeletek közös forgatókönyveket.</div></details>
<details><summary>Mik a közlekedési lámpa opciók, és mi a hátrányuk?</summary>
<div class="ans">Olyan olcsó opciók, amelyek pontosan a szabályozó (dán DFSA) piros vagy sárga forgatókönyvéhez közeli mozgásoknál fizetnek, így az intézmény „zöld” marad. Hátrány: a teszten átmegy, de a hasonló, nem pontosan ilyen sokkokkal szemben nem lesz biztonságosabb.</div></details>
<details><summary>Hull 16.2: öt stresszforgatókönyv veszteségei 400, 700, 900, 1050 és 1200 ezer dollár, valószínűségük 0,5%, 0,2%, 0,2%, 0,05% és 0,05%. Mennyi a historikus szcenáriók súlya, és mennyi a 99%-os VaR?</summary>
<div class="ans">A stresszforgatókönyvek összesen 1%-ot kapnak, így az 500 historikus szcenárió egyenként $0{,}99/500 = 0{,}00198$-at. A veszteségeket sorba rendezve a halmozott valószínűség a v424 szcenáriónál (653,542) haladja meg először a 0,01-et, ez a 99%-os VaR: 653 542 dollár.</div></details>
<details><summary>Hull 16.1: mekkora a legrosszabb egynapos veszteség, ha az ár 40 és 60, a volatilitás 10% és 30% között mozoghat? És ha a volatilitás nem eshet 20% alá?</summary>
<div class="ans">S = 45,99, σ = 10%: 289,38 veszteség. Ha σ ≥ 20%: S = 42,86, σ = 20%: 87,19 veszteség (ezer dollárban számolva). A portfólió a kis áreséssel járó volatilitás-csökkenésre érzékeny.</div></details>
<details><summary>A részvényindex 30%-ot esik. Normál időben a korreláció az index és egy kötvényfelár között −0,5, az index havi szórása 5%, a feláré 15 bp. Mekkora feláremelkedéssel számol a feltételes stresszteszt?</summary>
<div class="ans">$\beta = \rho\sigma_y/\sigma_x = -0{,}5\cdot 15/5 = -1{,}5$ bp százalékpontonként, így $\Delta y = -1{,}5\cdot(-30) = +45$ bp. Stresszidőszaki (például −0,85-ös) korrelációval 76,5 bp.</div></details>
<details><summary>Mi a különbség a CCAR és a DFAST között?</summary>
<div class="ans">Mindkettő a Fed recessziós forgatókönyveire épül. A CCAR-ban (nagy bankok) a bank tőketervet nyújt be, osztaléktervvel együtt; a DFAST-ban (10 milliárd dollár feletti bankok) nincs tőketerv, egységes tőkekezelési feltevésekkel számolnak.</div></details>
<details><summary>Hogyan függ össze a stresszteszt az ICAAP-pal és a SREP-pel?</summary>
<div class="ans">A bank az ICAAP-ban saját stressztesztekkel határozza meg és tervezi a belső tőkeszükségletét (enyhe recesszióra kötelezően tőkét képez), a felügyelet a SREP-ben értékeli ezt és a felügyeleti stresszteszt eredményét, ebből P2R és P2G követelményt állapít meg; folyamatos párbeszéd.</div></details>
</div>
</section>
`;

  // ---------- 1. Vastag farok: milyen gyakori egy k szórásnyi napi mozgás? ----------
  function vizTail(root) {
    const f = frame(root, 'Milyen gyakran fordul elő egy k szórásnyi napi mozgás?', 'Évente 252 kereskedési nappal: hány évente várható egy legalább k szórásnyi (bármely irányú) napi mozgás normális eloszlásnál, illetve egységnyi szórásúra skálázott, ν szabadságfokú Student-t eloszlásnál. Logaritmikus skála: egy egység tízszeres különbség.');
    const sK = slider(f.ctr, { label: 'A mozgás mérete k (szórásban)', min: 2, max: 10, step: 0.5, value: 5, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'A Student-t szabadságfoka ν (kisebb: vastagabb farok)', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const k = sK.value, nu = sN.value, sc = Math.sqrt(nu / (nu - 2));
      const pn = normTwoTail(k), pt = tTwoTail(k * sc, nu), yn = 1 / (pn * 252), yt = 1 / (pt * 252);
      const ks = []; for (let x = 2; x <= 10.001; x += 0.25) ks.push(x);
      const ln = ks.map(x => [x, Math.log10(1 / (normTwoTail(x) * 252))]).filter(p => isFinite(p[1]) && p[1] < 20), lt = ks.map(x => [x, Math.log10(1 / (tTwoTail(x * sc, nu) * 252))]);
      const ymax = Math.min(20, Math.max(...ln.map(p => p[1]), ...lt.map(p => p[1]))) + 0.5;
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [2, 10], label: 'A napi mozgás mérete (szórásban)', format: n0 }, y: { domain: [-2, Math.ceil(ymax)], label: 'Hány évente (log skála)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? (v >= 0 ? '10' + String(v).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : '10⁻' + String(-v).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])) : '') },
        legend: [{ label: 'Normális eloszlás', color: C2 }, { label: `Student-t, ν = ${nu}`, color: C1 }, { label: 'a választott k', color: C4 }],
        series: [{ type: 'line', data: ln, color: C2, width: 2.2, name: 'Normális' }, { type: 'line', data: lt, color: C1, width: 2.2, name: 'Student-t' }, { type: 'vline', value: k, color: C4, dash: '6 4' },
          { type: 'hline', value: 0, color: MUTED, dash: '3 4' }, { type: 'points', data: [[k, Math.min(Math.log10(yn), ymax - 0.3)], [k, Math.log10(yt)]], color: C4, r: 5 }],
        labels: [{ x: 9.2, y: 0.25, text: 'évente egyszer' }],
        tooltip: p => `${n2(p[0])} szórás: ${yrs(Math.pow(10, p[1]))} évente` });
      f.out.innerHTML = `<span>Normális: <b>${yrs(yn)}</b> évente</span><span>Student-t (ν = ${nu}): <b>${yrs(yt)}</b> évente</span><span>Arány: <b>${n0(yn / yt)}</b>-szoros</span>`;
      explain(f.calc, null, [
        ['<b>Normális eloszlás</b>: a kétoldali farokvalószínűség, majd az évi 252 napból a várható visszatérési idő.', String.raw`P(|Z| > ${F(k, 1)}) = 2\big(1 - N(${F(k, 1)})\big) = ${sci(pn)}, \qquad \frac{1}{252\cdot P} = ${F(yn, yn < 10 ? 2 : 0)}\ \text{év}`],
        [`<b>Student-t</b>: a t-eloszlás szórása \\(\\sqrt{\\nu/(\\nu-2)}\\), ezért egységnyi szórásúra skálázva a küszöb \\(k\\sqrt{\\nu/(\\nu-2)}\\).`, String.raw`P\big(|T_{${nu}}| > ${F(k, 1)}\cdot ${F(sc, 3)}\big) = ${sci(pt)}, \qquad \frac{1}{252\cdot P} = ${F(yt, yt < 10 ? 2 : 0)}\ \text{év}`],
        ['<b>Hull 8.1. táblázata</b>: árfolyamoknál az öt szórásnyi napi mozgás a valóságban kb. ötévente fordul elő, a normális eloszlás szerint nagyjából hétezer évente.', String.raw`\frac{1}{252\cdot 2(1 - N(5))} = \frac{1}{252\cdot 5{,}73\cdot 10^{-7}} \approx 6900\ \text{év}`],
        ['Próbáld ki: állítsd k = 5-re és ν = 3-ra vagy 4-re: a vastag farkú eloszlás szerint egy-két évente fordul elő ilyen mozgás, nem hétezer évente. A normális eloszlásra épülő VaR ezért a szélsőséges napokat drámaian alábecsüli, és ezért kell a stresszteszt.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Feltételes stresszteszt ----------
  function vizCond(root) {
    const f = frame(root, 'Feltételes stresszteszt: a perifériás változók becslése az alapváltozóból', 'Saját példabank treasury-könyve (millió forint): részvénypozíció 2000, vállalati kötvények (1 bp felárnövekedés: −3), rövid EUR-pozíció 800 (1% forintgyengülés: −8), kötvényportfólió (1 bp hozamemelkedés: −4). Az alapváltozó a részvényindex havi hozama; a többit háromféleképpen adjuk meg.');
    const V = [['Hitelfelár (bp)', 15, -0.5, -0.85, -3], ['EUR/HUF (%)', 2.5, -0.4, -0.75, -8], ['Állampapírhozam (bp)', 25, -0.3, -0.6, -4]];
    const sX = slider(f.ctr, { label: 'Az alapváltozó sokkja: részvényindex (%)', min: -45, max: 0, step: 1, value: -25, format: v => n0(v) + '%' }, upd);
    const sV = slider(f.ctr, { label: 'Stresszidőszaki volatilitás-szorzó (törött nyíl)', min: 1, max: 2, step: 0.05, value: 1.3, format: n2 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function upd() {
      const x = sX.value, sx = 5, vm = sV.value;
      const mv = [V.map(() => 0), V.map(v => v[2] * v[1] / sx * x), V.map(v => v[3] * v[1] * vm / (sx * vm) * x)];
      const pnl = mv.map(m => [2000 * x / 100].concat(m.map((d, i) => V[i][4] * d)));
      const tot = pnl.map(r => Math.round(r.reduce((a, b) => a + b, 0)));
      const names = ['Csak alapváltozó', 'Feltételes (normál)', 'Törött nyíl (stressz)'], cols = [MUTED, C1, C2];
      const ser1 = [], ser2 = [];
      V.forEach((v, i) => mv.forEach((m, j) => ser1.push({ type: 'segment', from: [i + (j - 1) * 0.25, 0], to: [i + (j - 1) * 0.25, m[i] / (v[1])], color: cols[j], width: 14 })));
      ['Részvény', 'Hitelfelár', 'Árfolyam', 'Kamat', 'Összesen'].forEach((_, i) => pnl.forEach((r, j) => { const val = i < 4 ? r[i] : tot[j]; ser2.push({ type: 'segment', from: [2 * i + (j - 1) * 0.5, 0], to: [2 * i + (j - 1) * 0.5, val], color: cols[j], width: 12 }); }));
      const y1 = Math.max(1, ...mv.flat().map((d, k) => Math.abs(d) / V[k % 3][1])), y2 = Math.max(10, ...pnl.flat().map(Math.abs), ...tot.map(Math.abs));
      const pts1 = []; V.forEach((v, i) => mv.forEach((m, j) => pts1.push([i + (j - 1) * 0.25, m[i] / v[1]])));
      draw(f.plot.children[0], { width: 380, height: 300, autoFit: false, x: { domain: [-0.6, 2.6], label: '', ticks: 4, format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? ['felár', 'EUR/HUF', 'hozam'][Math.round(v)] || '' : '') }, y: { domain: [-0.2, Math.ceil(y1 * 1.15 * 2) / 2], label: 'Mozgás (normál szórásban)', format: n1 },
        legend: names.map((n, j) => ({ label: n, color: cols[j] })), series: ser1.concat([{ type: 'points', data: pts1, color: 'transparent', r: 6, ring: false }]), tooltip: p => `${n2(p[1])} szórás` });
      const pts2 = []; [0, 1, 2, 3, 4].forEach(i => pnl.forEach((r, j) => pts2.push([2 * i + (j - 1) * 0.5, i < 4 ? r[i] : tot[j]])));
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [-1, 9], label: '', format: v => (Math.abs(v / 2 - Math.round(v / 2)) < 1e-9 ? ['részvény', 'felár', 'árfolyam', 'kamat', 'összesen'][Math.round(v / 2)] || '' : '') }, y: { domain: [-Math.ceil(y2 * 1.12 / 50) * 50, 20], label: 'Eredmény (millió Ft)', format: n0 },
        series: ser2.concat([{ type: 'hline', value: 0, color: MUTED, dash: '2 3' }, { type: 'points', data: pts2, color: 'transparent', r: 6, ring: false }]), tooltip: p => `${n1(p[1])} millió Ft` });
      f.out.innerHTML = names.map((n, j) => `<span>${n}: <b>${n0(tot[j])}</b> millió Ft</span>`).join('') + `<span>Alulbecslés (csak alapváltozó): <b>${p0(1 - tot[0] / tot[2])}</b></span>`;
      explain(f.calc, null, [
        ['<b>Az alapváltozó hatása</b>: a részvénypozíció vesztesége mindhárom módszerben azonos.', String.raw`2000\cdot (${F(x / 100, 2)}) = ${F(2000 * x / 100, 0)}`],
        ['<b>Regressziós együtthatók</b> normál időben (havi szórások: index 5%, felár 15 bp, EUR/HUF 2,5%, hozam 25 bp):', String.raw`\beta = \rho\frac{\sigma_y}{\sigma_x}: \quad ${V.map(v => `${F(v[2], 2)}\\cdot\\frac{${F(v[1], 1)}}{5} = ${F(v[2] * v[1] / sx, 2)}`).join(',\\quad ')}`],
        ['<b>Feltételes mozgások</b> (normál korrelációval) és az eredmény:', String.raw`\Delta y = \beta\cdot(${F(x, 0)}):\ ${mv[1].map(d => F(d, 1)).join(';\\ ')} \quad\Rightarrow\quad \text{eredmény} = ${F(tot[1], 0)}`],
        [`<b>Törött nyíl</b>: stresszidőszaki korrelációk (−0,85; −0,75; −0,6), és a szórások a ${n2(vm)}-szorosukra nőnek. Mivel az index szórása is ugyanennyivel nő, a β-ban a szorzó kiesik, és csak a nagyobb korreláció számít; a stresszelt szórás viszont azt jelzi, hogy egy ${F(-x, 0)}%-os esés stresszidőszakban kevesebb szórásnyi, tehát hihetőbb.`, String.raw`\Delta y:\ ${mv[2].map(d => F(d, 1)).join(';\\ ')} \quad\Rightarrow\quad \text{eredmény} = ${F(tot[2], 0)}`],
        [`Próbáld ki: a „csak alapváltozó” módszer itt ${p0(1 - tot[0] / tot[2])}-kal becsüli alá a veszteséget a törött nyílhoz képest. Ez Hull figyelmeztetése: a perifériás változókat nullának venni kényelmes, de válságban éppen a felárak, az árfolyam és a kamatok mozdulnak együtt a részvénypiaccal.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Fordított stresszteszt (Hull 16.1) ----------
  function vizRev(root) {
    const f = frame(root, 'Fordított stresszteszt: melyik ár- és volatilitásváltozás okozza a legnagyobb veszteséget? (Hull 16.1)', 'Balra: az egynapos értékváltozás (ezer dollár) az ár és a volatilitás függvényében; minél pirosabb, annál nagyobb a veszteség. A sárga keretes cellákban a veszteség eléri a küszöböt („csőd”), a kék kör a legrosszabb pont a megengedett tartományban. Jobbra: metszetek három volatilitásnál.');
    const POS = [[250, 50, 1], [-125, 60, 1.5], [-75, 40, 0.8], [-50, 55, 0.5]], r = 0.03;
    const val = (S, s) => POS.reduce((a, [q, K, T]) => a + q * call(S, K, T, r, s), 0), V0 = val(50, 0.2);
    const sMin = slider(f.ctr, { label: 'A volatilitás alsó korlátja', min: 0.1, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const sMax = slider(f.ctr, { label: 'A volatilitás felső korlátja', min: 0.2, max: 0.3, step: 0.01, value: 0.3, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Veszteségküszöb (tőke), ezer dollár', min: 25, max: 300, step: 5, value: 150, format: n0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div class="adj"></div><div></div>';
    const SS = [], VV = []; for (let i = 0; i <= 40; i++) SS.push(40 + i * 0.5); for (let j = 0; j <= 20; j++) VV.push(0.10 + j * 0.01);
    const G = VV.map(s => SS.map(S => val(S, s) - V0));
    function upd() {
      const lo = sMin.value, hi = sMax.value, th = sT.value;
      let best = [50, 0.2, 0]; for (let S = 40; S <= 60.0001; S += 0.01) for (let s = lo; s <= hi + 1e-9; s += 0.0025) { const d = val(S, s) - V0; if (d < best[2]) best = [S, s, d]; }
      const mxL = Math.max(...G.flat().map(v => -v)), mxG = Math.max(...G.flat());
      const cw = 300 / 41, ch = 220 / 21, ox = 40, oy = 10; let s = `<svg viewBox="0 0 ${ox + 300 + 10} ${oy + 220 + 40}" role="img" aria-label="Értékváltozás hőtérkép">`;
      G.forEach((row, j) => row.forEach((d, i) => {
        const x = ox + i * cw, y = oy + (20 - j) * ch, inR = VV[j] >= lo - 1e-9 && VV[j] <= hi + 1e-9, op = d < 0 ? Math.min(1, -d / mxL) : Math.min(1, d / mxG);
        s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cw + 0.3).toFixed(1)}" height="${(ch + 0.3).toFixed(1)}" style="fill:${d < 0 ? C2 : C1};fill-opacity:${(0.12 + 0.85 * op).toFixed(2)};opacity:${inR ? 1 : 0.3}"><title>S = ${n1(SS[i])}, σ = ${p0(VV[j])}: ${n1(d)}</title></rect>`;
        if (inR && -d >= th) s += `<rect class="ms" x="${(x + 0.8).toFixed(1)}" y="${(y + 0.8).toFixed(1)}" width="${(cw - 1.6).toFixed(1)}" height="${(ch - 1.6).toFixed(1)}"/>`;
      }));
      const bx = ox + (best[0] - 40) / 0.5 * cw + cw / 2, by = oy + (20 - (best[1] - 0.1) / 0.01) * ch + ch / 2;
      s += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="6" style="fill:none;stroke:var(--series-1);stroke-width:3"/>`;
      [40, 45, 50, 55, 60].forEach(S => { s += `<text class="ml" x="${(ox + (S - 40) / 0.5 * cw + cw / 2).toFixed(1)}" y="${oy + 220 + 14}" text-anchor="middle">${S}</text>`; });
      [0.1, 0.15, 0.2, 0.25, 0.3].forEach(v => { s += `<text class="ml" x="${ox - 4}" y="${(oy + (20 - (v - 0.1) / 0.01) * ch + ch / 2 + 3).toFixed(1)}" text-anchor="end">${p0(v)}</text>`; });
      s += `<text class="ml" x="${ox + 150}" y="${oy + 220 + 30}" text-anchor="middle">Az eszköz ára (S)</text>`;
      f.plot.children[0].innerHTML = s + '</svg>';
      const cut = [lo, 0.2, hi].map(sg => Array.from({ length: 81 }, (_, i) => { const S = 40 + i * 0.25; return [S, val(S, sg) - V0]; }));
      const all = cut.flat().map(p => p[1]);
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [40, 60], label: 'Az eszköz ára (S)', format: n0 }, y: { domain: [Math.floor(Math.min(...all, -th) / 50) * 50 - 10, Math.ceil(Math.max(...all) / 50) * 50 + 10], label: 'Értékváltozás (ezer dollár)', format: n0 },
        legend: [{ label: `σ = ${p0(lo)}`, color: C2 }, { label: 'σ = 20%', color: C1 }, { label: `σ = ${p0(hi)}`, color: C3 }, { label: 'küszöb', color: C4 }],
        series: [{ type: 'line', data: cut[0], color: C2, width: 2 }, { type: 'line', data: cut[1], color: C1, width: 2 }, { type: 'line', data: cut[2], color: C3, width: 2 }, { type: 'hline', value: -th, color: C4, dash: '6 4' }, { type: 'hline', value: 0, color: MUTED, dash: '2 3' },
          { type: 'points', data: [[best[0], best[2]]], color: C1, r: 6 }], tooltip: p => `S = ${n2(p[0])}: ${n1(p[1])}` });
      const breaks = G.some((row, j) => VV[j] >= lo - 1e-9 && VV[j] <= hi + 1e-9 && row.some(d => -d >= th));
      f.out.innerHTML = `<span>Mai érték: <b>${n2(V0)}</b></span><span>Legrosszabb: <b>S = ${n2(best[0])}, σ = ${p1(best[1])}</b></span><span>Veszteség: <b>${n2(-best[2])}</b></span><span>${breaks ? '<b>Van csődhöz vezető forgatókönyv</b>' : 'A küszöböt egy forgatókönyv sem éri el'}</span>`;
      const per = POS.map(([q, K, T]) => [q, K, T, q * call(50, K, T, r, 0.2), q * call(best[0], K, T, r, best[1])]);
      explain(f.calc, null, [
        ['<b>Mai érték</b>: a négy pozíció Black–Scholes-értékének összege (S = 50, σ = 20%, r = 3%).', String.raw`V_0 = ${per.map(p => F(p[3], 2)).join(' + ').replace(/\+ -/g, '- ')} = ${F(V0, 2)}`],
        ['<b>Keresés</b>: minden megengedett (S, σ) párra újraértékeljük a portfóliót (teljes újraértékelés, nem delta–gamma), és a legkisebb értéket keressük.', String.raw`\min_{40 \le S \le 60,\ ${F(lo * 100, 0)}\% \le \sigma \le ${F(hi * 100, 0)}\%} V(S, \sigma) = V(${F(best[0], 2)};\ ${F(best[1] * 100, 1)}\%) = ${F(V0 + best[2], 2)}`],
        ['<b>Pozíciónként a legrosszabb pontban</b>:', String.raw`${per.map(p => String.raw`${p[0] > 0 ? '+' : ''}${p[0]}\cdot c_{${p[1]}}: ${F(p[4] - p[3], 2)}`).join(',\\quad ')}`],
        [`<b>Értelmezés</b>: a portfólió az alacsony volatilitásra és a 46 körüli árra érzékeny: a +250 darab 50-es vételi opció a fő eszköz, és ennek az értéke esik a legjobban, ha az ár enyhén csökken és a volatilitás is. Hull: ha a volatilitás nem eshet 20% alá (állítsd az alsó korlátot 20%-ra), a legrosszabb eset S = 42,86 és 87,19 veszteség.`, null],
        ['Próbáld ki: állítsd a küszöböt 100-ra. A sárga keretes cellák mutatják a „csődhöz” vezető forgatókönyvek tartományát: ez a fordított stresszteszt eredménye. Utána a bizottság dönti el, melyik hihető közülük.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Berkowitz: stresszforgatókönyvek a VaR-ban (Hull 16.2) ----------
  function vizBerk(root) {
    const f = frame(root, 'Stresszforgatókönyvek beépítése a historikus VaR-ba (Hull 16.2. példa)', 'A historikus szimuláció 500 forgatókönyve közül a legrosszabbak (Hull 16.1. táblázat) és öt stresszforgatókönyv, ezer dollárban. A stresszforgatókönyvek valószínűségét Hull kategóriái közül választhatod. A sávok a veszteségek, a vonal a halmozott valószínűség a legrosszabbtól.');
    const HV = [['v427', 922.484], ['v429', 858.423], ['v424', 653.542], ['v415', 490.215], ['v482', 422.291], ['v440', 362.733], ['v426', 360.532], ['v431', 353.788]];
    const ST = [['s1', 400, 0.005], ['s2', 700, 0.002], ['s3', 900, 0.002], ['s4', 1050, 0.0005], ['s5', 1200, 0.0005]];
    const cats = [0, 0.0005, 0.002, 0.005], cl = v => (v === 0 ? 'kihagyva' : p2(v));
    const ss = ST.map(([n, L, p]) => slider(f.ctr, { label: `${n} (veszteség ${n0(L)}) valószínűségi kategóriája`, min: 0, max: 3, step: 1, value: cats.indexOf(p), format: i => cl(cats[i]) }, upd));
    const sQ = slider(f.ctr, { label: 'Konfidenciaszint', min: 0.97, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    function upd() {
      const ps = ss.map(s => cats[s.value]), P = ps.reduce((a, b) => a + b, 0), w = (1 - P) / 500, q = sQ.value, a = 1 - q;
      const rows = HV.map(([n, L]) => ({ n, L, p: w, s: false })).concat(ST.map(([n, L], i) => ({ n, L, p: ps[i], s: true })).filter(r => r.p > 0)).sort((x, y) => y.L - x.L);
      let cum = 0, vi = -1; rows.forEach((r, i) => { cum += r.p; r.c = cum; if (vi < 0 && cum > a + 1e-12) vi = i; });
      const ok = vi >= 0; let es = 0, rem = a; rows.forEach(r => { const t = Math.min(r.p, Math.max(rem, 0)); es += t * r.L; rem -= t; }); es /= a;
      const varL = ok ? rows[vi].L : NaN, plain = HV[Math.min(Math.max(Math.round(a * 500) - 1, 0), HV.length - 1)][1];
      const xs = rows.map((r, i) => i);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [-0.6, rows.length - 0.4], label: 'Forgatókönyvek (csökkenő veszteség)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 && rows[Math.round(v)] ? rows[Math.round(v)].n : '') }, y: { domain: [0, 1300], label: 'Veszteség (ezer dollár)', format: n0 },
        legend: [{ label: 'historikus', color: C1 }, { label: 'stressz', color: C2 }, { label: `VaR ${p1(q)}`, color: C4 }, { label: 'halmozott val. (jobb skála: ×50 000)', color: C3 }],
        series: rows.map((r, i) => ({ type: 'segment', from: [i, 0], to: [i, r.L], color: r.s ? C2 : C1, width: 16 })).concat([
          { type: 'line', data: rows.map((r, i) => [i, r.c * 50000]), color: C3, width: 2, hover: false }, { type: 'points', data: rows.map((r, i) => [i, r.L]), color: 'transparent', r: 7, ring: false },
          { type: 'hline', value: a * 50000, color: C3, dash: '3 4' }].concat(ok ? [{ type: 'hline', value: varL, color: C4, dash: '6 4', width: 1.8 }] : [])),
        labels: [{ x: rows.length - 1.2, y: a * 50000 + 40, text: `halmozott = ${p1(a)}` }],
        tooltip: p => { const r = rows[Math.round(p[0])]; return r ? `${r.n}: ${n3(r.L)}, valószínűség ${n3(r.p * 100)}%, halmozott ${n3(r.c * 100)}%` : ''; } });
      f.out.innerHTML = `<span>Stresszforgatókönyvek összesen: <b>${p2(P)}</b></span><span>Historikus súly: <b>${n3(w * 100)}%</b> egyenként</span><span>VaR: <b>${ok ? n3(varL) : '–'}</b></span><span>ES: <b>${n1(es)}</b></span><span>Stressz nélkül (a ${Math.round(a * 500)}. legrosszabb az 500-ból): ${n3(plain)}</span>`;
      const lst = rows.slice(0, (ok ? vi : rows.length - 1) + 1);
      explain(f.calc, null, [
        ['<b>Súlyok</b>: a stresszforgatókönyvek szubjektív valószínűségeinek összege \\(p\\), a maradékot az 500 historikus nap egyenlően kapja.', String.raw`p = ${ps.map(v => F(v * 100, 2) + '\\%').join(' + ')} = ${F(P * 100, 2)}\%, \qquad \frac{1 - p}{500} = ${F(w * 100, 4)}\%`],
        [`<b>Halmozás a legrosszabbtól</b>, amíg a halmozott valószínűség először meghaladja a ${p1(a)}-ot:`, String.raw`\begin{gathered}${lst.map(r => String.raw`${r.n}: ${F(r.L, 1)}\ (${F(r.c * 100, 3)}\%)`).reduce((acc, t, i) => { const k = Math.floor(i / 4); (acc[k] = acc[k] || []).push(t); return acc; }, []).map(g => g.join(',\\quad ')).join(String.raw`\\[3pt]`)}\end{gathered}`],
        [`<b>VaR</b>: ${ok ? `az első veszteség, amelynél a halmozott valószínűség nagyobb, mint ${p1(a)} (Hull: 653 542 dollár az eredeti valószínűségekkel).` : 'a megjelenített forgatókönyvek nem érik el a szintet.'}`, ok ? String.raw`\text{VaR}_{${F(q * 100, 1)}\%} = ${F(varL, 3)}` : null],
        ['<b>ES</b>: a legrosszabb \\(1-q\\) valószínűségtömeg súlyozott átlaga (az utolsó forgatókönyvből csak a hiányzó rész számít).', String.raw`\text{ES} = \frac{1}{${F(a, 3)}}\sum \pi^{*}_{(j)} L_{(j)} = ${F(es, 1)}`],
        ['Próbáld ki: tedd az összes stresszforgatókönyvet „kihagyva” állásba: ekkor a sima historikus szimulációt kapod. Figyelem: a „halmozott valószínűség nagyobb, mint 1%” szabály 500 egyenlő súlynál a 6. legrosszabbat adja (öt nap pontosan 1%), a 12. fejezet szokása az 5. legrosszabb; a különbség a diszkrét eloszlásból adódik. Utána emeld az s3-at 0,5%-ra: egyetlen forgatókönyv valószínűsége is eltolja a sorrendet és a VaR-t.', null],
      ]);
    }
    upd();
  }

  // ---------- 9. Makro-stresszteszt ----------
  function vizMacro(root) {
    const f = frame(root, 'Makro-stresszteszt egy modellbanknál: a CET1-mutató pályája három év alatt', 'Saját, egyszerűsített modellbank (milliárd euró): hitelállomány 100, kezdő RWA 50, statikus mérleg. A szatellitmodell a GDP-sokkot a csődvalószínűségre fordítja; a veszteségek és bevételek évente csökkentik vagy növelik a tőkét, a magasabb PD az RWA-t is növeli.');
    const sS = slider(f.ctr, { label: 'A kedvezőtlen forgatókönyv súlyossága (1 = EBA 2025-höz hasonló, −6,3% GDP)', min: 0, max: 1.6, step: 0.05, value: 1, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'PD-érzékenység (logit egység GDP-százalékpontonként)', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: n2 }, upd);
    const sL = slider(f.ctr, { label: 'LGD', min: 0.2, max: 0.7, step: 0.01, value: 0.35, format: p0 }, upd);
    const sC = slider(f.ctr, { label: 'Kezdő CET1-mutató', min: 0.08, max: 0.2, step: 0.005, value: 0.16, format: p1 }, upd);
    const sH = slider(f.ctr, { label: 'Követelmény (P1 + P2R + pufferek)', min: 0.07, max: 0.14, step: 0.005, value: 0.105, format: p1 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    const lg = p => Math.log(p / (1 - p)), il = z => 1 / (1 + Math.exp(-z));
    function path(sev, b, lgd, c0) {
      const base = [1.5, 1.5, 1.5], adv = [-2.5, -2.5, -1.3], PD0 = 0.02, EAD = 100, RWA0 = 50;
      return [0, 1].map(m => { const g = m ? adv.map((a, t) => base[t] + (a - base[t]) * sev) : base; let K = c0 * RWA0; const out = [[0, c0]], parts = { ppp: 0, cr: 0, mk: 0, op: 0, div: 0 }; let rwa = RWA0, pds = [];
        g.forEach((gt, t) => { const pd = il(lg(PD0) - b * (gt - 1.5)), cr = pd * lgd * EAD, ppp = 1.4 + 0.08 * (gt - 1.5), mk = m && t === 0 ? 0.6 * sev : 0, op = 0.05 + (m ? 0.05 * sev : 0);
          const prof = ppp - cr - mk - op, dv = prof > 0 ? 0.5 * prof : 0;
          K += prof - dv; rwa = RWA0 * Math.pow(pd / PD0, 0.2); out.push([t + 1, K / rwa]); parts.ppp += ppp; parts.cr += cr; parts.mk += mk; parts.op += op; parts.div += dv; pds.push(pd); });
        return { g, out, parts, rwa, K, pds }; });
    }
    function upd() {
      const [B, A] = path(sS.value, sB.value, sL.value, sC.value), hr = sH.value;
      const lo = Math.min(hr, ...A.out.map(p => p[1]), ...B.out.map(p => p[1])), hi = Math.max(...A.out.map(p => p[1]), ...B.out.map(p => p[1]));
      draw(f.plot.children[0], { width: 380, height: 300, autoFit: false, x: { domain: [0, 3], label: 'Év', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : ''), ticks: 4 }, y: { domain: [Math.max(0, Math.floor((lo - 0.01) * 100) / 100), Math.ceil((hi + 0.01) * 100) / 100], label: 'CET1-mutató', format: p0 },
        legend: [{ label: 'Alapforgatókönyv', color: C1 }, { label: 'Kedvezőtlen', color: C2 }, { label: 'Követelmény', color: C4 }],
        series: [{ type: 'line', data: B.out, color: C1, width: 2.4 }, { type: 'points', data: B.out, color: C1, r: 4 }, { type: 'line', data: A.out, color: C2, width: 2.4 }, { type: 'points', data: A.out, color: C2, r: 4 }, { type: 'hline', value: hr, color: C4, dash: '6 4', width: 1.6 }],
        tooltip: p => `${n0(p[0])}. év: ${p2(p[1])}` });
      const K0 = sC.value * 50, endA = A.out[3][1], rwaEff = K0 / 50 - (A.K) / 50; // tőkemutató hatás bázisponton
      const bp = v => v / 50 * 10000, comps = [['Működési eredmény (+)', bp(A.parts.ppp), ''], ['Hitelveszteség (−)', bp(A.parts.cr), 'neg'], ['Piaci veszteség (−)', bp(A.parts.mk), 'neg'], ['Működési veszteség (−)', bp(A.parts.op), 'neg'], ['Osztalék (−)', bp(A.parts.div), 'mut'], ['RWA-növekedés hatása (−)', (A.K / 50 - endA) * 10000, 'mut']];
      const mx = Math.max(...comps.map(c => c[1]), 1);
      f.plot.children[1].innerHTML = `<p class="scap">A kedvezőtlen pálya összetevői (bázispont, a kezdő RWA-hoz mérve):</p><div class="dbars pos" style="width:100%">${comps.map(c => pbar(c[0], c[1], mx, n0(c[1]) + ' bp', false, c[2])).join('')}${pbar('Nettó változás', Math.abs((endA - sC.value) * 10000), mx, n0((endA - sC.value) * 10000) + ' bp', true, endA < sC.value ? 'neg' : '')}</div>`;
      const minA = Math.min(...A.out.map(p => p[1])), pass = minA >= hr;
      f.out.innerHTML = `<span>GDP (kedvezőtlen): <b>${A.g.map(v => n1(v)).join('; ')}</b> %</span><span>Év végi CET1: alap <b>${p1(B.out[3][1])}</b>, kedvezőtlen <b>${p1(endA)}</b></span><span>Mélypont: <b>${p1(minA)}</b></span><span><b>${pass ? 'Megfelel' : 'Tőkehiány: ' + n2((hr - minA) * A.rwa) + ' milliárd'}</b></span>`;
      explain(f.calc, null, [
        ['<b>Szatellitmodell</b>: a csődvalószínűség logitja a GDP-növekedés alapforgatókönyvtől való elmaradásával arányosan nő (kiinduló PD 2%).', String.raw`\text{logit}(\text{PD}_t) = \text{logit}(2\%) - ${F(sB.value, 2)}\,(g_t - 1{,}5): \quad ${A.pds.map(v => F(v * 100, 2) + '\\%').join(';\\ ')}`],
        ['<b>Hitelveszteség</b> évente PD × LGD × kitettség (statikus mérleg, 100 milliárd):', String.raw`\sum_t \text{PD}_t\cdot ${F(sL.value, 2)}\cdot 100 = ${F(A.parts.cr, 2)}\ \text{(alap: ${F(B.parts.cr, 2)})}`],
        ['<b>Működési eredmény</b> (kamat- és díjbevétel mínusz költség, évi 1,4 az alappályán) a GDP-vel csökken; az első évben piaci, minden évben működési veszteség is van. A nyereséges években a profit felét osztalékként kifizetik.', String.raw`\text{PPP} = ${F(A.parts.ppp, 2)},\quad \text{piaci} = ${F(A.parts.mk, 2)},\quad \text{működési} = ${F(A.parts.op, 2)},\quad \text{osztalék} = ${F(A.parts.div, 2)}`],
        ['<b>Tőke és RWA a harmadik év végén</b>: a magasabb PD az IRB-képletben több tőkét köt le (itt \\(\\text{RWA} \\propto \\text{PD}^{0{,}35}\\)).', String.raw`K_3 = ${F(K0, 2)} + ${F(A.parts.ppp, 2)} - ${F(A.parts.cr + A.parts.mk + A.parts.op + A.parts.div, 2)} = ${F(A.K, 2)}, \qquad \frac{K_3}{\text{RWA}_3} = \frac{${F(A.K, 2)}}{${F(A.rwa, 2)}} = ${F(endA * 100, 2)}\%`],
        [`Próbáld ki: 1-es súlyosságnál a CET1-mutató ${n0((sC.value - endA) * 10000)} bp-tal csökken (az EBA 2025-ös átlaga 370 bp volt). Növeld a PD-érzékenységet vagy az LGD-t: a hitelveszteség gyorsan a fő tényezővé válik, mint az EBA-tesztben (437 bp hitelveszteség, 509 bp nettó bevétel ellenében).`, null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t15'] = {
    glossary: {
      defs: {
        V: ['V', 'A portfólió értéke; ΔV: az értékváltozás a forgatókönyvben.'], x: ['x', 'Kockázati tényezők (piaci változók) vektora; Δx: a sokk.'], y: ['y', 'Perifériás változó, amelyet az alapváltozóból becsülünk.'],
        beta: ['β', 'Regressziós együttható: ρσ_y/σ_x.'], rho: ['ρ', 'Korreláció az alap- és a perifériás változó között.'], sig: ['σ', 'Szórás (volatilitás).'], Sig: ['Σ', 'A kockázati tényezők kovarianciamátrixa.'],
        dl: ['δ', 'A portfólió érzékenységeinek vektora (lineáris közelítés: ΔV = δᵀΔx).'], c: ['c', 'A hihetőségi korlát (Mahalanobis-sugár).'], lam: ['λ', 'Egy történeti forgatókönyv nagyítási szorzója.'],
        VaR: ['VaR', 'Kockáztatott érték: a veszteség q szintű kvantilise.'], ES: ['ES', 'Várható alsóági veszteség: a legrosszabb 1−q tömeg átlaga.'], sVaR: ['sVaR', 'Stresszelt VaR: egy 12 hónapos stresszidőszak adataival számolt VaR.'],
        m: ['m_c, m_s', 'Szorzó a piaci kockázati tőkében (3 és 4 között, az utóteszteléstől függően).'], K: ['K', 'Tőke(követelmény).'], pi: ['π', 'Egy forgatókönyv valószínűsége; π*: a levágott rész.'], L: ['L', 'Veszteség; L_(j): a j-edik legnagyobb.'],
        q: ['q', 'Konfidenciaszint (például 99%).'], p: ['p', 'A stresszforgatókönyvek összesített szubjektív valószínűsége.'], S: ['S', 'Az alaptermék ára.'], PD: ['PD', 'Csődvalószínűség.'], g: ['g_t', 'GDP-növekedés a t-edik évben (%).'],
        E: ['𝔼', 'Várható érték.'], Nf: ['N(·)', 'A standard normális eloszlásfüggvény.'], Z: ['Z', 'Standard normális változó.'], T: ['T_ν', 'Student-t eloszlású változó ν szabadságfokkal.'], P2: ['P2R, P2G', '2. pilléres tőkekövetelmény (kötelező) és tőkeelvárás (stresszteszt alapján).'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])V(?:_0|\(x_0[^)]*\))?(?![A-Za-z_])`, 'V'], [String.raw`\\Delta x(?:\^\{(?:[^{}]|\{[^{}]*\})*\}|\^\*)?|(?<![A-Za-z\\{_])x_0`, 'x'], [String.raw`\\Delta y`, 'y'], [String.raw`\\beta`, 'beta'], [String.raw`\\rho`, 'rho'],
        [String.raw`\\sigma(?:_x|_y)?`, 'sig'], [String.raw`\\Sigma(?:_\{(?:yx|xx)\}(?:\^\{-1\})?|\^\{-1\})?`, 'Sig'], [String.raw`\\delta(?:\^\{\\top\})?`, 'dl'], [String.raw`\\lambda(?:\^\*)?`, 'lam'],
        [String.raw`\\text\{sVaR\}(?:_\{t-1\})?|\\overline\{\\text\{sVaR\}\}_\{60\}`, 'sVaR'], [String.raw`\\text\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_q)?|\\overline\{\\text\{VaR\}\}_\{60\}`, 'VaR'], [String.raw`\\text\{ES\}(?:_q)?`, 'ES'],
        [String.raw`m_c|m_s`, 'm'], [String.raw`\\pi(?:\^\{\*\})?_\{\(j\)\}|\\pi\^\*`, 'pi'], [String.raw`L_\{\((?:j|m)\)\}`, 'L'], [String.raw`\\text\{PD\}(?:_t)?`, 'PD'], [String.raw`(?<![A-Za-z\\{_])g_t`, 'g'],
        [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`(?<![A-Za-z\\{_])N(?=\()`, 'Nf'], [String.raw`\|Z\|`, 'Z'], [String.raw`T_\{\d+\}`, 'T'], [String.raw`\\text\{P2[RG]\}`, 'P2'],
      ],
      terms: [
        ['stresszteszt', 'Stresszteszt', 'A portfólió vagy intézmény teljesítményének becslése szélsőséges, de hihető forgatókönyvekben.'], ['érzékenységvizsgálat', 'Érzékenységvizsgálat', 'Egyetlen kockázati tényező elmozdításának hatása.'],
        ['forgatókönyv-elemzés', 'Forgatókönyv-elemzés', 'Több kockázati tényező együttes, összehangolt elmozdításának hatása.'], ['fordított stresszteszt', 'Fordított stresszteszt', 'A csődhöz vezető forgatókönyvek keresése.'],
        ['perifériás változó', 'Perifériás változó', 'A forgatókönyvben nem előírt változó, amelyet az alapváltozókból becsülünk.'], ['alapváltozó', 'Alapváltozó', 'A forgatókönyvben közvetlenül előírt (sokkolt) változó.'],
        ['feltételes stresszteszt', 'Feltételes stresszteszt', 'A perifériás változók becslése az alapváltozók sokkjából regresszióval (Kupiec).'], ['törött nyíl', 'Törött nyíl (broken arrow)', 'Feltételes stresszteszt stresszidőszaki korrelációkkal (Kim–Finger).'],
        ['továbbgyűrűző', 'Továbbgyűrűző hatás', 'A sok intézményt ugyanúgy érő sokk és azonos reakcióik felerősítő hatása.'], ['stresszelt VaR', 'Stresszelt VaR', 'Egy 12 hónapos stresszidőszak adataival számolt VaR (Bázel 2.5).'],
        ['ICAAP', 'ICAAP', 'Belső tőkemegfelelés-értékelési folyamat (2. pillér).'], ['ILAAP', 'ILAAP', 'Belső likviditásmegfelelés-értékelési folyamat.'], ['SREP', 'SREP', 'Felügyeleti felülvizsgálati és értékelési folyamat.'],
        ['szatellitmodell', 'Szatellitmodell', 'A makrováltozókat banki kockázati paraméterekre fordító modell.'], ['szubjektív valószínűség', 'Szubjektív valószínűség', 'Személyes ítéleten alapuló valószínűség, nem megfigyelt gyakoriság.'],
        ['CCAR', 'CCAR', 'Comprehensive Capital Analysis and Review: a Fed éves stressztesztje tőketervvel.'], ['DFAST', 'DFAST', 'Dodd–Frank Act Stress Test: a Fed stressztesztje tőketerv nélkül.'],
        ['közlekedési lámpa', 'Közlekedési lámpa opció', 'Olyan opció, amely csak a szabályozói forgatókönyvhöz közeli mozgásnál fizet.'], ['statikus mérleg', 'Statikus mérleg', 'A stresszteszt feltevése: a mérleg szerkezete a horizonton nem változik.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizTail(c.querySelector('#viz-tail')); vizCond(c.querySelector('#viz-cond')); vizRev(c.querySelector('#viz-rev')); vizBerk(c.querySelector('#viz-berk')); vizMacro(c.querySelector('#viz-macro'));
      wireJumps(c);
    },
  };
})();
