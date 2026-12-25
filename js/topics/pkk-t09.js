/* PKK · 9. tétel: a hitelkockázat fogalma, mérése, az aktuáriusi szemlélet. A PD meghatározásának módszerei.
   A CDS bemutatása, árazása. Feltételes és feltétel nélküli csődvalószínűség, túlélési valószínűség.
   Források: PKK szóbeli tételsor (2024), PKK 6. előadás (Öcsi B.: hitelkockázati fogalmak, PD-becslés historikus
   adatokból és CDS-felárból, Moody's 1970–2013 kumulatív nemteljesítési ráták, Deutsche Bank példa, CDS–kötvény
   arbitrázs), PKK 7. előadás (strukturális és aktuáriusi „default mode” modellek), Hull: Risk Management and
   Financial Institutions, 17. fejezet (Altman Z, 17.1–17.5. táblázat, 17.1–17.3. példa, CDS, kockázatsemleges és
   valós PD), és a CDS-árazás szokásos, konstans intenzitású modellje. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const bp = v => n0(v * 1e4) + ' bp';
  const xi = v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '');
  const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);

  function modeButtons(f, labels, onPick, start = 0, before) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (before || f.ctr).before(box); return bs;
  }
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- Adatok ----------
  const RLAB = ['Aaa / AAA', 'Aa / AA', 'A', 'Baa / BBB', 'Ba / BB', 'B', 'Caa / CCC'];
  const TAB = [
    { nm: "Moody's 1970–2013 (előadás)", sh: "Moody's", yrs: [1, 2, 3, 4, 5, 7, 10], names: ['Aaa', 'Aa', 'A', 'Baa', 'Ba', 'B', 'Caa'], q: [
      [0.000, 0.013, 0.013, 0.037, 0.104, 0.241, 0.489], [0.022, 0.068, 0.136, 0.260, 0.410, 0.682, 1.017], [0.062, 0.199, 0.434, 0.679, 0.958, 1.615, 2.759],
      [0.174, 0.504, 0.906, 1.373, 1.862, 2.872, 4.623], [1.110, 3.071, 5.371, 7.839, 10.065, 13.911, 19.323], [3.904, 9.274, 14.723, 19.509, 23.869, 31.774, 40.560],
      [15.894, 27.003, 35.800, 42.796, 48.828, 56.878, 66.212]] },
    { nm: 'S&P 1981–2020 (Hull 17.1)', sh: 'S&P', yrs: [1, 2, 3, 4, 5, 7, 10, 15], names: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC/C'], q: [
      [0.00, 0.03, 0.13, 0.24, 0.34, 0.51, 0.70, 0.90], [0.02, 0.06, 0.11, 0.21, 0.30, 0.49, 0.70, 0.99], [0.05, 0.13, 0.22, 0.33, 0.46, 0.76, 1.20, 1.84],
      [0.16, 0.43, 0.75, 1.14, 1.54, 2.27, 3.24, 4.54], [0.63, 1.93, 3.46, 4.99, 6.43, 8.89, 11.64, 14.65], [3.34, 7.80, 11.75, 14.89, 17.35, 20.99, 24.62, 28.24],
      [28.30, 38.33, 43.42, 46.36, 48.58, 50.75, 52.76, 54.76]] },
  ];
  // Hull 17.4. táblázat: 7 éves kumulatív PD (S&P 1981–2020) és 7 éves hitelfelár (1996–2007, bp)
  const RW7 = { names: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC/C'], q7: [0.51, 0.49, 0.76, 2.27, 8.89, 20.99, 50.75], sp: [35.74, 43.67, 68.68, 127.53, 280.28, 481.04, 1103.70] };
  // Megtérülési ráták: előadás (Moody's 1982–2013) és Hull 17.2 (Moody's 1983–2021)
  const RECL = [['Elsőbbségi fedezett', 52.2], ['Elsőbbségi fedezetlen', 37.2], ['Elsőbbségi alárendelt', 31.0], ['Alárendelt', 31.4], ['Junior alárendelt', 24.7]];
  const RECH = [['Első zálogjogú (1st lien)', 54.6], ['Második zálogjogú (2nd lien)', 44.3], ['Elsőbbségi fedezetlen', 38.0], ['Elsőbbségi alárendelt', 31.0], ['Alárendelt', 32.1], ['Junior alárendelt', 22.3]];

  // ---------- CDS-árazás konstans intenzitással ----------
  function cdsPrice(lam, R, r, T, m) {
    const dt = 1 / m, rows = []; let prem = 0, acc = 0, prot = 0;
    for (let i = 1; i <= Math.round(T * m); i++) {
      const t = i * dt, S0 = Math.exp(-lam * (t - dt)), S1 = Math.exp(-lam * t), tm = t - dt / 2, d1 = Math.exp(-r * t), dm = Math.exp(-r * tm);
      prem += dt * S1 * d1; acc += dt / 2 * (S0 - S1) * dm; prot += (1 - R) * (S0 - S1) * dm;
      rows.push({ t, S0, S1, d1, dm, prem, acc, prot });
    }
    return { prem, acc, prot, rpv: prem + acc, s: prot / (prem + acc), rows };
  }

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    ins: { w: 900, h: 300, aria: 'Biztosítás és CDS párhuzama',
      nodes: { A: party(130, 70, 'Biztosított', 'lakás, élet, autó', 'me', 170), B: party(470, 70, 'Biztosító', 'kockázatot vállal', 'bank', 170), E: party(770, 70, 'Káresemény', 'tűz, halál, baleset', 'mkt', 180),
        P: party(130, 235, 'Védelem vevője', 'például kötvénytulajdonos', 'me', 190), S: party(470, 235, 'Védelem eladója', 'kockázatot vállal', 'bank', 190), C: party(770, 235, 'Hitelesemény', 'a referenciaegység csődje', 'mkt', 200) },
      edges: [{ from: 'A', to: 'B', label: 'díj', color: 'c2', lane: -1 }, { from: 'B', to: 'A', label: 'kártérítés', color: 'c3', lane: -1, dash: '6 4' },
        { from: 'P', to: 'S', label: 'felár (s)', color: 'c2', lane: -1 }, { from: 'S', to: 'P', label: '(1 − R) · N', color: 'c3', lane: -1, dash: '6 4' },
        { from: 'E', to: 'B', color: 'muted', dash: '3 4' }, { from: 'C', to: 'S', color: 'muted', dash: '3 4' }],
      caption: 'Az aktuáriusi szemlélet lényege a felső sor: a biztosító nem tudja, miért ég le egy adott ház, csak azt, hogy egy évben átlagosan hány ház ég le (gyakoriság) és mekkora a kár (súlyosság). A díj a várható kár plusz felár. Az alsó sor ugyanez a hitelkockázatra: a CDS eladója a hitelesemény gyakoriságát (PD, intenzitás) és súlyosságát (LGD = 1 − R) árazza, az okát nem modellezi. A szaggatott nyíl csak az esemény bekövetkezésekor fizet.' },
    cds: { w: 900, h: 300, aria: 'CDS szerkezete',
      nodes: { P: party(130, 70, 'Védelem vevője', 'protection buyer', 'me', 190), S: party(700, 70, 'Védelem eladója', 'protection seller', 'bank', 190), C: party(415, 250, 'Referenciaegység', 'például egy vállalat vagy állam', 'mkt', 260) },
      edges: [{ from: 'P', to: 'S', label: '90 bp évente, negyedévente utólag', color: 'c2', lane: -1 }, { from: 'S', to: 'P', label: 'hiteleseménykor: 100 M$ − a kötvények értéke', color: 'c3', lane: -1, dash: '6 4' },
        { from: 'C', to: 'P', color: 'muted', dash: '3 4' }, { from: 'C', to: 'S', color: 'muted', dash: '3 4' }],
      caption: 'Hull példája: 100 millió dollár névértékű, 5 éves CDS 90 bázispontos felárral. A vevő évente 0,9 millió dollárt fizet (negyedévente 225 000 dollárt), amíg a futamidő le nem jár, vagy be nem következik a hitelesemény. Hiteleseménykor az eladó megtéríti a referenciaegység kötvényeinek névértéke és piaci értéke közötti különbséget. A referenciaegység nem szerződő fél: lehet, hogy nem is tud az ügyletről.' },
    cf: { type: 'cf', n: 5, w: 780, rowH: 130, left: 200, right: 50, rows: [
      { name: 'Védelem vevője', sub: 'felárat fizet, védelmet kap', flows: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((t, i) => ({ t, v: -4, text: i === 0 ? '−225 e$' : '', color: 'c2' })).concat([{ t: 2.17, v: -3, text: '−150 e$', color: 'c2', dx: 6 }, { t: 2.17, v: 65, text: '+65 M$', color: 'c3' }]) },
      { name: 'Védelem eladója', sub: 'felárat kap, védelmet ad', flows: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((t, i) => ({ t, v: 4, text: i === 0 ? '+225 e$' : '', color: 'c3' })).concat([{ t: 2.17, v: 3, text: '+150 e$', color: 'c3', dx: 6 }, { t: 2.17, v: -65, text: '−65 M$', color: 'c2' }]) }],
      ticks: ['kötés', '1. év', '2. év', '3. év', '4. év', '5. év'],
      caption: 'Pénzáramok, ha a referenciaegység a 2. év után két hónappal (Hull példájában május 20-án) hiteleseményt szenved, és az aukción a legolcsóbban szállítható kötvény ára 35 (a névérték 35%-a). Addig negyedévente 225 000 dollár felár, a csődkor a vevő még megfizeti a két hónapra felhalmozott felárat (kb. 150 000 dollár), és kap 100 · (1 − 0,35) = 65 millió dollárt. Utána nincs több pénzáram: a 3–5. évre a felárat már nem fizeti.' },
    auc: { w: 900, h: 300, aria: 'Hitelesemény és elszámolás',
      nodes: { D: party(110, 60, 'Döntőbizottság', 'Determinations Committee', 'ccp', 200), A: party(440, 60, 'Aukció', 'a kötvények végső ára', 'ccp', 190), S: party(700, 60, 'Védelem eladója', '', 'bank', 180),
        P: party(700, 240, 'Védelem vevője', '', 'me', 190), K: party(330, 240, 'Kötvények', 'legolcsóbban szállítható', 'mkt', 200) },
      edges: [{ from: 'D', to: 'A', label: 'hitelesemény: igen', color: 'c5' }, { from: 'A', to: 'S', label: 'végső ár: 35', color: 'c5' },
        { from: 'S', to: 'P', label: 'pénzügyi: 65 M$', color: 'c3', lane: 1 }, { from: 'P', to: 'S', label: 'fizikai: kötvény ⇄ N', color: 'c4', lane: 1, dash: '6 4' },
        { from: 'K', to: 'P', color: 'muted', dash: '3 4' }],
      caption: 'A hitelesemény bekövetkezéséről nem a felek vitatkoznak, hanem egy piaci szereplőkből (kereskedő bankok és befektetők) álló döntőbizottság dönt. Ezután aukción megállapítják a szállítható kötvények árát. Pénzügyi elszámolásnál az eladó a névérték és az aukciós ár különbségét fizeti; fizikai elszámolásnál a vevő átadja az N névértékű kötvényeket, és N készpénzt kap értük. A két megoldás ugyanannyit ér, ha a kötvény ára az aukciós ár.' },
    arb: { w: 900, h: 280, aria: 'Kötvény és CDS: szintetikus kockázatmentes befektetés',
      nodes: { K: party(110, 80, 'Kibocsátó vállalat', 'par kötvény, 5 év', 'mkt', 190), B: party(420, 80, 'Befektető', 'kötvény + CDS', 'me', 170), S: party(760, 80, 'CDS-eladó', 'védelmet ad', 'bank', 170), E: party(420, 235, 'Eredmény', '≈ kockázatmentes: 6% − 1% = 5%', 'ccp', 270) },
      edges: [{ from: 'K', to: 'B', label: '6% kupon', color: 'c3' }, { from: 'B', to: 'S', label: '1% felár', color: 'c2', lane: -1 }, { from: 'S', to: 'B', label: 'csődnél: 100 − ár', color: 'c3', lane: -1, dash: '6 4' }, { from: 'B', to: 'E', color: 'c1' }],
      caption: 'Az előadás példája (Hull): ha a befektető megveszi az 5 éves, 6%-os hozamú par vállalati kötvényt, és mellé 100 bázispontért 5 éves védelmet vesz, akkor a pozíciója közelítőleg kockázatmentes: csőd esetén a CDS visszapótolja a névértéket. Ezért a kötvény hozama mínusz a CDS-felár közel kell legyen a kockázatmentes hozamhoz; ha nem, arbitrázslehetőség van.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 9. tétel</p>
  <h1>Hitelkockázat, csődvalószínűség és a CDS</h1>
  <p class="hero-lead">Mennyire valószínű, hogy egy adós nem fizet? Ez a tétel bemutatja, hogyan mérjük a hitelkockázatot, miért tekinthetjük a csődöt „káreseménynek” (aktuáriusi szemlélet), hogyan becsüljük a csődvalószínűséget minősítési statisztikákból, számviteli mutatókból és piaci árakból, mi a különbség a feltételes és a feltétel nélküli csődvalószínűség között, és hogyan működik és mennyit ér a hitelkockázat „biztosítása”, a CDS.</p>
  <div class="hero-formula">$$V(t) = e^{-\htmlClass{c-beta}{\lambda}\, t}, \qquad \htmlClass{c-prem}{s} \approx \htmlClass{c-beta}{\lambda}\,(1 - R)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>csődintenzitás (hazard rate)</span><span><i class="c-prem-bg"></i>CDS-felár</span></div>
  </div>
  <ol class="story">
    <li><a href="#t9-aktuarius"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 8 L100 22 V36 C100 50 80 58 60 60 C40 58 20 50 20 36 V22 Z" stroke="currentColor" stroke-width="2.5" fill="none"/><path d="M45 34 L56 45 L76 24" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>1. Aktuáriusi</b><span>csőd = káresemény</span></a></li>
    <li><a href="#t9-hist"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="48" width="14" height="8" fill="currentColor"/><rect x="34" y="40" width="14" height="16" fill="currentColor"/><rect x="56" y="30" width="14" height="26" fill="currentColor"/><rect x="78" y="18" width="14" height="38" fill="var(--hero-accent)"/></svg><b>2. Historikus PD</b><span>minősítési táblák</span></a></li>
    <li><a href="#t9-tuleles"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 10 C 40 14, 70 30, 112 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H112" stroke="currentColor" stroke-width="1.5"/></svg><b>3. Túlélés</b><span>feltételes PD</span></a></li>
    <li><a href="#t9-cds"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="20" width="34" height="24" rx="5" stroke="currentColor" stroke-width="2" fill="none"/><rect x="78" y="20" width="34" height="24" rx="5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M44 27 H76" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M76 38 H44" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/></svg><b>4. CDS</b><span>árazás, arbitrázs</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t9-hatter">Elmélet</a><a href="#t9-meres">Hitelkockázat mérése</a><a href="#t9-aktuarius">Aktuáriusi szemlélet</a><a href="#t9-modszerek">PD-becslés módszerei</a><a href="#t9-hist">Historikus PD</a>
  <a href="#t9-tuleles">Túlélési valószínűség</a><a href="#t9-lgd">Megtérülés</a><a href="#t9-cds">A CDS</a><a href="#t9-araz">CDS-árazás</a><a href="#t9-felar">PD a felárakból</a>
  <a href="#t9-valos">Valós vagy kockázatsemleges?</a><a href="#t9-arb">CDS és kötvény</a><a href="#t9-folyamat">Folyamat</a><a href="#t9-hibak">Hibák</a><a href="#t9-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t9-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Hitelkockázat</b><i>credit risk</i><p>Az előadás (MNB-definíció) szerint annak a veszélye, hogy a szerződéses partner nem, vagy nem a szerződés szerint teljesít, és ebből veszteség ér. Fajtái: hitelezési (hitel, garancia), partner- (derivatíva másik fele), kibocsátói (kötvény, részvény kibocsátója) és elszámolási kockázat (az egyik fél már teljesített, a másik még nem).</p></div>
  <div><b>Nemteljesítés, hitelesemény</b><i>default, credit event</i><p>A partner nem fizet határidőre (esetleg türelmi idő után), csődeljárás indul ellene, vagy az adósságát kedvezőtlenül átstrukturálják. A CDS-szerződések pontosan felsorolják, mi számít hiteleseménynek; a bankszabályozás (CRR 178. cikk) a 90 napon túli lényeges késedelmet is ide sorolja.</p></div>
  <div><b>Csődvalószínűség (PD)</b><i>probability of default</i><p>Annak a valószínűsége, hogy az adós egy adott időtávon belül nemteljesítővé válik. Mindig meg kell mondani, milyen időtávra (1 év, 5 év) és milyen feltétel mellett (a mai naptól, vagy feltéve, hogy addig túlélt) értjük.</p></div>
  <div><b>Kumulatív (halmozott) PD</b><i>cumulative PD, Q(t)</i><p>Annak a valószínűsége, hogy az adós a mai naptól $t$ évig valamikor csődbe megy. A minősítő intézetek táblázatai ezt közlik. Mindig nő az idővel, és legfeljebb 100%.</p></div>
  <div><b>Túlélési valószínűség</b><i>survival probability, V(t)</i><p>Annak a valószínűsége, hogy az adós $t$ évig nem megy csődbe: $V(t) = 1 - Q(t)$. Ugyanaz a fogalom, mint a biztosítási halandósági táblák túlélési függvénye.</p></div>
  <div><b>Feltétel nélküli PD</b><i>unconditional PD</i><p>A mai nap szemszögéből annak a valószínűsége, hogy a csőd éppen az $n$-edik évben következik be: $Q(n) - Q(n-1)$. Benne van annak az esélye is, hogy addig túlél.</p></div>
  <div><b>Feltételes PD</b><i>conditional PD</i><p>Annak a valószínűsége, hogy az adós az $n$-edik évben csődbe megy, <b>feltéve</b>, hogy az $(n-1)$-edik év végéig túlélt: a feltétel nélküli PD osztva a túlélési valószínűséggel. Ez az a szám, amit egy „még élő” adósra egy évre előre mondanánk.</p></div>
  <div><b>Csődintenzitás</b><i>hazard rate, default intensity, λ</i><p>A pillanatnyi feltételes csődvalószínűség időegységre vetítve: egy rövid $\Delta t$ idő alatt a túlélő adós $\lambda\,\Delta t$ valószínűséggel megy csődbe. A biztosításmatematikában ennek megfelelője a halandósági intenzitás.</p></div>
  <div><b>Megtérülési ráta és LGD</b><i>recovery rate R, loss given default</i><p>Kötvénynél a megtérülés a csőd után kb. egy hónappal a kötvény piaci ára, a névérték százalékában. Az LGD ennek kiegészítője: $\text{LGD} = 1 - R$. Konvenció szerint a CDS-árazásban sokszor $R = 40\%$.</p></div>
  <div><b>Hitelfelár</b><i>credit spread</i><p>Az a többlethozam, amelyet a befektető a hitelkockázat viseléséért kap: a vállalati kötvény hozama mínusz a hasonló lejáratú kockázatmentes hozam, vagy a CDS-felár. Bázispontban (bp) mérjük: 1 bp = 0,01 százalékpont, 100 bp = 1%.</p></div>
  <div><b>CDS (hitel-nemteljesítési csereügylet)</b><i>credit default swap</i><p>Hitelderivatíva: a védelem vevője rendszeres díjat (felárat) fizet, az eladó pedig a referenciaegység hiteleseményekor megtéríti a veszteséget. Lényegében biztosítás egy adós csődje ellen, de piaci termék, amellyel kereskedni is lehet.</p></div>
  <div><b>Valós és kockázatsemleges valószínűség</b><i>real-world vs risk-neutral</i><p>A valós (fizikai) valószínűség a ténylegesen megfigyelt gyakoriság (historikus adat). A kockázatsemleges valószínűség az, amelyet az árakból visszaszámolunk úgy, mintha a befektetők nem kérnének kockázati prémiumot. Árazásra az utóbbit, forgatókönyv-elemzésre az előbbit használjuk.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A csőd valószínűségének mérése két forrásból táplálkozik. Az egyik a <b>biztosításmatematika</b>: Edmond Halley 1693-ban Breslau város halálozási adataiból készítette az első használható halandósági táblát, amelyből életjáradékot lehetett árazni. A „hány ember hal meg egy évben a még élők közül” kérdés pontosan a mai feltételes csődvalószínűség, a túlélési függvény pedig ugyanaz, mint a hitelkockázatban. A másik forrás a <b>hitelminősítés</b>: John Moody 1909-ben kezdte vasúti kötvények minősítését, és a minősítő intézetek évtizedek óta közlik, hogy az egyes kategóriákba sorolt cégek közül hány ment csődbe 1, 2, …, 15 év alatt. Ezekből a táblákból lehet aktuáriusi módon, „gyakoriság × súlyosság” alapon becsülni a veszteséget.</p>
<p>1968-ban Edward Altman megmutatta, hogy öt számviteli mutatóból jól előre jelezhető a csőd (Z-pontszám); 1974-ben Robert Merton a részvényt a vállalat eszközeire szóló opcióként írta fel, ebből lett a <b>strukturális</b> csődmodell (10. tétel). Az 1990-es években megjelentek a <b>redukált formájú</b> (intenzitás-) modellek (Jarrow és Turnbull 1995, Duffie és Singleton 1999), amelyek a csődöt az aktuáriusi szemlélethez hasonlóan véletlen ugrásként kezelik, egy csődintenzitással, és a piaci árakból kalibrálják. Ugyanekkor született a <b>CDS</b>: 1994-ben a J.P. Morgan egy csapata (Blythe Masters) az Exxonnak nyújtott hitelkeret kockázatát adta tovább az EBRD-nek. A piac a 2000-es években robbanásszerűen nőtt, a BIS adatai szerint 2007 végén a fennálló CDS-ek névértéke kb. 58 ezer milliárd dollár volt. A 2008-as válságban (Lehman Brothers csődje, az AIG megmentése, amely óriási mennyiségű védelmet adott el fedezet nélkül) kiderültek a gyengeségei, ezért 2009-ben szabványosították a szerződéseket („Big Bang”: rögzített felárak, kötelező aukció), és a nagy indexügyleteket központi szerződő félen keresztül kell elszámolni.</p>
<div class="deal" data-deal="ins"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A csőd valószínűségének mindig van „mikortól” és „meddig”-je</strong><p>A 3. évi feltétel nélküli PD (a mai szemszögből) más, mint a 3. évi feltételes PD (feltéve, hogy 2 évig túlélt). A különbség a túlélési valószínűség.</p></div>
  <div class="tile t2"><strong>Felár ≈ csődintenzitás × veszteségráta</strong><p>A CDS-felár egy évre vetített várható veszteség: $s \approx \lambda(1 - R)$. Ebből fordítva a felárból becsülhető a csődvalószínűség.</p></div>
  <div class="tile t3"><strong>A piac többet kér, mint a historikus veszteség</strong><p>A felárakból számolt (kockázatsemleges) PD többszöröse a historikusnak, mert a befektetők a nem diverzifikálható csődkockázatért, a likviditásért is prémiumot kérnek.</p></div>
</div>

<details class="derive"><summary>Levezetés: a csődintenzitásból a túlélési valószínűség</summary>
<p><b>1. Definíció.</b> Legyen $V(t)$ annak a valószínűsége, hogy az adós $t$ időpontig túlél. A $\lambda(t)$ csődintenzitás azt mondja meg, hogy ha az adós $t$-ig túlélt, akkor a következő rövid $\Delta t$ időben $\lambda(t)\,\Delta t$ valószínűséggel megy csődbe.</p>
<p><b>2. Egy kis lépés.</b> $t + \Delta t$-ig akkor él túl, ha $t$-ig túlélt, és a következő $\Delta t$ alatt nem ment csődbe:</p>
$$V(t + \Delta t) = V(t)\,\big(1 - \lambda(t)\,\Delta t\big) \quad\Rightarrow\quad \frac{V(t + \Delta t) - V(t)}{\Delta t} = -\lambda(t)\,V(t)$$
<p><b>3. Határátmenet.</b> $\Delta t \to 0$ esetén egy differenciálegyenletet kapunk, amelynek megoldása ($V(0) = 1$ mellett):</p>
$$\frac{dV}{dt} = -\lambda(t)\,V(t) \quad\Rightarrow\quad V(t) = \exp\Big(-\int_0^t \lambda(\tau)\,d\tau\Big) = e^{-\bar\lambda(t)\,t}$$
<p>ahol $\bar\lambda(t)$ a $0$ és $t$ közötti átlagos csődintenzitás. A kumulatív csődvalószínűség $Q(t) = 1 - e^{-\bar\lambda(t)\,t}$, és fordítva $\bar\lambda(t) = -\frac{1}{t}\ln\big(1 - Q(t)\big)$ (Hull 17.2. egyenlet).</p>
<p><b>4. Feltétel nélküli és feltételes PD.</b> Az $n$-edik évi feltétel nélküli PD $Q(n) - Q(n-1) = V(n-1) - V(n)$. A feltételes PD ennek és a túlélési valószínűségnek a hányadosa: $\frac{V(n-1) - V(n)}{V(n-1)} = 1 - e^{-\int_{n-1}^n \lambda}$. Állandó $\lambda$ esetén ez minden évben ugyanannyi: $1 - e^{-\lambda} \approx \lambda$. Ez az „örökifjú” (memória nélküli) tulajdonság: a túlélő adós egy év múlva is ugyanolyan kockázatos, mint ma, éppúgy, mint az exponenciális eloszlású élettartam.</p>
<p><b>5. Kapcsolat a felárral.</b> Ha a felárat folytonosan fizetik, a csőd $\lambda$ intenzitással jön, és csődkor $1 - R$ a kifizetés, akkor a díjláb jelenértéke $s\int_0^T e^{-(r + \lambda)t}dt$, a védelmi lábé $(1 - R)\,\lambda\int_0^T e^{-(r + \lambda)t}dt$. A két integrál ugyanaz, így az egyenlőségből pontosan $s = \lambda\,(1 - R)$. A 8. szakasz megmutatja, hogy negyedéves fizetésnél ez is csak nagyon kicsit módosul.</p>
</details>

<h3>A CDS-árazás és a historikus becslés feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A csőd előre nem jelezhető, véletlen ugrás, amelynek csak az intenzitását ismerjük (redukált formájú modell).</b> Ez teszi lehetővé, hogy a csődöt egyetlen számmal ($\lambda$) írjuk le, és ne kelljen modelleznünk a vállalat mérlegét. Az ára, hogy a modell nem mondja meg, miért nő a kockázat: ha egy cég eladósodik, $\lambda$-t kívülről kell újrabecsülni (a piaci felárak ezt automatikusan megteszik).</p>
<p><b>2. A megtérülési ráta ismert és állandó (a piacon jellemzően 40%).</b> Enélkül a felárból nem lehetne szétválasztani a csőd valószínűségét és a veszteség nagyságát, hiszen a felár csak a szorzatukat, a várható veszteséget méri. Ha a valódi megtérülés eltér, a becsült PD is torz lesz, bár a CDS értéke a feltevésre kevéssé érzékeny, mert $\lambda$ és $R$ együtt kalibrálódik.</p>
<p><b>3. A csőd, a kamatlábak és a megtérülés egymástól függetlenek.</b> Ez teszi lehetővé, hogy a várható kifizetéseket egyszerűen a kockázatmentes diszkontfaktorral és a túlélési valószínűséggel szorozzuk. A valóságban rossz években a megtérülés is alacsony (Hull 17.3.1), ami a hitelezőnek „duplán rossz”.</p>
<p><b>4. A csőd az időszakok közepén következik be.</b> Ez csak számítási egyszerűsítés (Hull is így számol): a diszkontálásnál és a felhalmozott felárnál fél periódust feltételezünk. Negyedéves fizetésnél a hatása elhanyagolható.</p>
<p><b>5. A védelem eladója nem megy csődbe, és nincs finanszírozási, likviditási súrlódás.</b> Ha az eladó is csődbe mehet, a védelem kevesebbet ér (partnerkockázat, CVA, 12. tétel), különösen ha az eladó és a referenciaegység csődje összefügg (wrong-way risk, ahogy 2008-ban az AIG-nél). A súrlódások miatt a CDS-felár és a kötvényfelár nem pontosan egyezik (CDS–kötvény bázis).</p>
<p><b>6. Historikus becslésnél: a múltbeli csődgyakoriság jó becslése a jövőnek, és az egy kategóriába sorolt cégek hasonlóak.</b> Ez a táblázatos módszer alapja. Ha a gazdasági környezet megváltozik, vagy a minősítési módszertan módosul, a régi gyakoriságok félrevezethetnek; a minősítések ráadásul ritkán változnak, és a ciklus egészére (through-the-cycle) szólnak.</p>
</div>
</section>

<section class="sec" id="t9-meres">
<h2><span class="num">1</span>A hitelkockázat mérése</h2>
<p>A hitelkockázat egy adósra három kérdésre bontható: <b>bekövetkezik-e</b> a nemteljesítés (PD), <b>mekkora összeg</b> van ekkor kint (EAD), és ennek <b>mekkora része vész el</b> (LGD). A három szorzata a várható veszteség; a veszteség szóródása, a rossz évek vesztesége pedig a nem várt veszteség, amelyre tőkét kell tartani (8. tétel).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Várható veszteség</span>$$\text{EL} = \text{PD}\cdot\text{LGD}\cdot\text{EAD}$$<p>Az előadás Deutsche Bank-példájában: Ba minősítés, 1 éves PD 1,11%, fedezetlen elsőbbségi kötvény, megtérülés 37,2%, LGD 62,8%, tehát $\text{EL} = 0{,}70\%$ a kitettségre. Ez az „aktuáriusi díj”: ennyi felár fedezné az átlagos veszteséget.</p></div>
  <div class="fcard"><span class="flabel">Nem várt veszteség, hitel-VaR</span>$$\text{UL} = \text{VaR}_{q} - \text{EL}$$<p>Az előadás szerint a hitel-VaR a piaci VaR-ral analóg: az a veszteségszint, amelyet 1 év alatt például 99,9% valószínűséggel nem lépünk túl. Számítása a csődök együttmozgásán múlik (11. tétel: CreditMetrics, CreditRisk+).</p></div>
  <div class="fcard"><span class="flabel">Kockázatos kötvény árazása</span>$$P = \sum_t \frac{E^{\mathbb{Q}}[\text{kifizetés}_t]}{(1 + r)^t}$$<p>Az előadás 5. diája: (a) becsüljük a kockázatsemleges csődvalószínűségeket, (b) kiszámoljuk a várható kifizetést, (c) a kockázatmentes kamattal diszkontálunk. Ez a CDS-árazás logikája is.</p></div>
</div>
<p>A hitelkockázat mérése azért nehezebb, mint a piaci kockázaté, mert a csőd <b>ritka esemény</b> (kevés megfigyelés), a veszteség eloszlása <b>erősen ferde</b> (sok kis nyereség, ritkán nagy veszteség; Hull példájában egy kötvény 99,75% eséllyel 7%-ot hoz, 0,25% eséllyel −60%-ot), és a csődök <b>együtt</b> jönnek rossz gazdasági években. Ezért a modellek egy része a csőd okát próbálja megérteni (strukturális), más része csak a gyakoriságát méri (aktuáriusi).</p>
</section>

<section class="sec" id="t9-aktuarius">
<h2><span class="num">2</span>Az aktuáriusi szemlélet</h2>
<p>Az előadás (PKK 7.) a hitelkockázati modelleket két családra osztja. A <b>strukturális, „mark-to-market”</b> modellekben a csőd mögött közgazdasági modell van: a Merton-modellben a cég akkor megy csődbe, ha eszközeinek értéke az adósság alá esik (10. tétel), a CreditMetrics pedig a teljes minősítésváltozási mátrixot becsli, és a leminősülés miatti értékvesztést is számolja (11. tétel). Az <b>aktuáriusi („default mode”)</b> modellekben ezzel szemben „a default oka nem megfigyelhető, olyan, mint egy káresemény”. A modell csak azt kérdezi, milyen gyakran következik be és mekkora kárt okoz, ugyanúgy, ahogy egy biztosító a tűzkárokat.</p>
<table class="t"><tr><th></th><th>Aktuáriusi (default mode)</th><th>Strukturális (mark-to-market)</th></tr>
<tr><td>Mi a csőd?</td><td>véletlen káresemény, adott intenzitással</td><td>az eszközérték a csődküszöb alá esik</td></tr>
<tr><td>Mi számít veszteségnek?</td><td>csak a nemteljesítés (két állapot: fizet / nem fizet)</td><td>a leminősülés is (a hitel piaci értéke csökken)</td></tr>
<tr><td>Bemenetek</td><td>PD (és a PD szórása), LGD, EAD; minősítési statisztikák</td><td>eszközérték, volatilitás, adósság; minősítési mátrix, felárak</td></tr>
<tr><td>Számítás</td><td>a csődök számának eloszlása (Poisson, negatív binomiális), „elemi eloszlások rekurzív összegzése”</td><td>szimuláció, opcióárazás</td></tr>
<tr><td>Példa</td><td>CreditRisk+ (Credit Suisse, 1997), CDS-árazás intenzitással</td><td>Merton, KMV, CreditMetrics (J.P. Morgan, 1997)</td></tr>
<tr><td>Erőssége</td><td>kevés adat is elég, analitikusan számolható, jól illik a granulált, lakossági portfóliókhoz</td><td>közgazdasági magyarázat, piaci adatokból gyorsan frissül</td></tr></table>
<p>A két megközelítés kombinációja a Vasicek-modell és arra épülve a Bázel II IRB-képlet (8. tétel): normális eloszlású eszközhozamokból (strukturális elem) indul, de végül csak a csődeseményt számolja (aktuáriusi elem), egy diverzifikált portfólióra.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Gyakoriság × súlyosság</span>$$E[\text{veszteség}] = \underbrace{\text{PD}}_{\text{gyakoriság}}\cdot\underbrace{\text{LGD}\cdot\text{EAD}}_{\text{súlyosság}}$$<p>Pontosan a biztosítási díjkalkuláció logikája: a nettó díj a káresemény valószínűsége szorozva az átlagos kárral. A CDS-felár ennek a piaci megfelelője.</p></div>
  <div class="fcard"><span class="flabel">A csődök száma: Poisson</span>$$P(k \text{ csőd}) = \frac{e^{-\mu}\mu^k}{k!}, \quad \mu = \sum_i \text{PD}_i$$<p>Sok, egyenként kis valószínűségű, független adósnál a csődök száma közelítőleg Poisson-eloszlású. A CreditRisk+ ezt bővíti: a PD maga is ingadozik (gamma-eloszlás), ezért a csődök száma negatív binomiális, vastagabb farokkal (11. tétel).</p></div>
  <div class="fcard"><span class="flabel">Halandósági tábla ↔ minősítési tábla</span>$$q_x = \frac{\ell_x - \ell_{x+1}}{\ell_x} \;\leftrightarrow\; \frac{Q(n) - Q(n-1)}{1 - Q(n-1)}$$<p>A biztosító az $x$ évesek egy éven belüli halálozási valószínűségét ($q_x$) a túlélők számából ($\ell_x$) számolja. A hitelkockázatban ugyanez a feltételes PD a kumulatív csődráták táblájából.</p></div>
</div>
</section>

<section class="sec" id="t9-modszerek">
<h2><span class="num">3</span>A PD meghatározásának módszerei</h2>
<p>Az előadás és Hull három fő utat ad: <b>historikus adatok</b> (minősítési táblák), <b>hitelfelárak</b> (CDS-felár, kötvényhozam-felár) és a <b>Merton-modell</b> (részvényárakból, 10. tétel). A bankok ezek mellett saját <b>statisztikai minősítő modelleket</b> (scoring) is használnak, mert a legtöbb ügyfelüknek nincs külső minősítése.</p>
<table class="t"><tr><th>Módszer</th><th>Bemenet</th><th>Milyen PD-t ad?</th><th>Előny</th><th>Hátrány</th></tr>
<tr><td>Minősítési táblák (aktuáriusi)</td><td>külső vagy belső minősítés, hosszú csődstatisztika</td><td>valós, ciklusátlagos</td><td>egyszerű, stabil, sok évtized adat</td><td>lassan reagál, csak minősített cégekre</td></tr>
<tr><td>Számviteli scoring (Altman Z, logit)</td><td>pénzügyi mutatók</td><td>valós, pontszám → PD kalibrálva</td><td>bármely cégre (KKV is), a bank belső minősítésének alapja</td><td>a beszámoló évente egyszer, késve jön; visszatekintő</td></tr>
<tr><td>Kötvény- és CDS-felár</td><td>piaci árak, megtérülési feltevés</td><td>kockázatsemleges</td><td>naponta frissül, előretekintő</td><td>kockázati és likviditási prémiumot is tartalmaz; csak jegyzett adósokra</td></tr>
<tr><td>Merton / KMV</td><td>részvényár, volatilitás, adósság</td><td>valós (KMV: EDF)</td><td>naponta frissül, közgazdasági magyarázat</td><td>csak tőzsdei cégekre, erős feltevések</td></tr></table>
<h3>Belső minősítés és az Altman-féle Z-pontszám</h3>
<p>Hull szerint a bankok belső minősítése jövedelmezőségi (például eszközarányos megtérülés) és mérlegmutatókra (likviditási ráta, tőkeáttétel) épül, és mivel a hitelt pénzből, nem nyereségből fizetik vissza, a beszámolóból cash flow-kimutatást is készítenek. A klasszikus példa Altman (1968) Z-pontszáma: 33 csődbe ment és 33 túlélő amerikai feldolgozóipari tőzsdei cég adataiból, diszkriminanciaelemzéssel választott öt mutatót és súlyt. A $Z$ nem valószínűség, hanem pontszám: a bankok a pontszám-sávokhoz a saját csődstatisztikájukból rendelnek PD-t, ma inkább logisztikus regresszióval, amely közvetlenül valószínűséget ad.</p>
<div class="viz" id="viz-z"></div>
</section>

<section class="sec" id="t9-hist">
<h2><span class="num">4</span>Historikus csődvalószínűségek minősítési táblákból</h2>
<p>A minősítő intézetek évente összegyűjtik, hogy egy adott év elején egy kategóriába sorolt cégek közül hány ment csődbe a következő 1, 2, …, 15 évben, és ezeket sok kohorszra átlagolják. Az előadás táblája (Moody's, 1970–2013) szerint például egy Baa minősítésű cég 0,174% valószínűséggel megy csődbe az első év végéig, 0,504%-kal a második év végéig. A táblázat <b>kumulatív</b>, feltétel nélküli valószínűségeket ad a mai naptól.</p>
<p>Az előadás egy fontos megfigyelést emel ki: <b>a jó minősítésű cégeknél a feltételes csődvalószínűség az idővel nő, a rossz minősítésűeknél csökken.</b> A jó cég helyzete idővel csak romolhat; a rossz cégnek az első néhány év a kritikus, ha azokat túléli, valószínűleg megerősödött. Az alábbi ábrán a bal oldalon a kumulatív PD-t, a jobb oldalon az évenkénti feltételes PD-t látod; válts a minősítések között, és figyeld a jobb oldali lépcsők irányát.</p>
<div class="viz" id="viz-hist"></div>
</section>

<section class="sec" id="t9-tuleles">
<h2><span class="num">5</span>Feltételes és feltétel nélküli csődvalószínűség, túlélési valószínűség</h2>
<p>A három fogalom egyetlen összefüggésből következik: <b>feltétel nélküli PD = túlélési valószínűség × feltételes PD</b>. Ahhoz, hogy valaki éppen a 3. évben menjen csődbe, előbb túl kell élnie az első két évet, majd a harmadikban csődbe mennie. Hull CCC/C példája az S&P-táblából: a 3. évi feltétel nélküli PD $43{,}42\% - 38{,}33\% = 5{,}09\%$, a 2 éves túlélés $100\% - 38{,}33\% = 61{,}67\%$, a 3. évi feltételes PD $5{,}09 / 61{,}67 = 8{,}25\%$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Túlélési valószínűség</span>$$V(t) = 1 - Q(t) = e^{-\bar\lambda(t)\,t}$$<p>$\bar\lambda(t)$ a 0 és $t$ közötti átlagos csődintenzitás. Állandó intenzitásnál egyszerűen $e^{-\lambda t}$.</p></div>
  <div class="fcard"><span class="flabel">Feltétel nélküli PD az n-edik évben</span>$$Q(n) - Q(n-1) = V(n-1) - V(n)$$<p>A mai szemszögből: mennyi az esélye, hogy a csőd éppen az $n$-edik évre esik. Az évek feltétel nélküli PD-inek összege a kumulatív PD.</p></div>
  <div class="fcard"><span class="flabel">Feltételes PD az n-edik évben</span>$$\frac{Q(n) - Q(n-1)}{1 - Q(n-1)} = 1 - e^{-\int_{n-1}^{n}\lambda}$$<p>Feltéve, hogy az adós az $(n-1)$-edik év végéig túlélt. Állandó $\lambda$-nál minden évben $1 - e^{-\lambda}$.</p></div>
  <div class="fcard"><span class="flabel">Átlagos intenzitás a táblából</span>$$\bar\lambda(t) = -\frac{1}{t}\ln\big(1 - Q(t)\big)$$<p>Hull: egy A minősítésű cég 7 éves kumulatív PD-je 0,76%, tehát $\bar\lambda = -\ln(0{,}9924)/7 = 0{,}109\%$ évente.</p></div>
</div>
<p>Hull 17.2. példája állandó, 1,5%-os intenzitással számol: a kumulatív PD 1, 2, 3, 4, 5 év alatt 1,49%, 2,96%, 4,40%, 5,82%, 7,23%; a 4. évi feltétel nélküli PD $0{,}0582 - 0{,}0440 = 0{,}0142$, a feltételes $0{,}0142 / 0{,}9560 = 0{,}0149$, ami éppen $1 - e^{-0{,}015}$. Az alábbi ábrán ezt állíthatod.</p>
<div class="viz" id="viz-surv"></div>
</section>

<section class="sec" id="t9-lgd">
<h2><span class="num">6</span>Megtérülési ráta és LGD</h2>
<p>Csőd után a hitelezők követeléseit a csődeljárásban vagy átszervezéssel rendezik: az eszközöket értékesítik, vagy a hitelezők részleges kifizetésbe egyeznek bele. A fedezett és az elsőbbségi követeléseket előbb elégítik ki (kielégítési sorrend), ezért a megtérülés a rangsortól függ. Kötvénynél a megtérülési ráta a csőd után kb. egy hónappal a kötvény ára, a névérték százalékában.</p>
<div class="dbars pos" id="rec-bars"></div>
<p>A megtérülés <b>negatívan függ a csődrátától</b> (Hull 17.3.1): jó években, amikor kevés cég megy csődbe, a megtérülés akár 60% is lehet, rossz években, amikor sok cég megy csődbe, akár 30%-ra is csökken, mert egyszerre sok eszközt akarnak eladni nyomott árakon. A 2008-as jelzálogválságban ugyanez történt: a sok kényszerértékesítés lenyomta a lakásárakat, így a megtérülést is. A hitelezőnek ezért egy rossz év „duplán rossz”, és ezért kell a bankoknak recessziós (downturn) LGD-t becsülniük.</p>
</section>

<section class="sec" id="t9-cds">
<h2><span class="num">7</span>A CDS: hogyan működik?</h2>
<p>A hitel-nemteljesítési csereügylet (credit default swap) a legegyszerűbb és legfontosabb hitelderivatíva. Hull meghatározása: egy olyan eszköz, amely biztosítást nyújt egy adott vállalat (a <b>referenciaegység</b>) nemteljesítése, a <b>hitelesemény</b> ellen. A védelem vevője a CDS-felárat (spread) fizeti a futamidő végéig vagy a hiteleseményig; a védelem eladója hiteleseménykor kifizeti a referenciaegység kötvényeinek névértéke és piaci értéke közötti különbséget. A CDS névértéke (notional) az a kötvényállomány, amelyre a védelem vonatkozik.</p>
<div class="deal" data-deal="cds"></div>
<div class="deal" data-deal="cf"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A vevő éves díja</span>$$\text{díj} = s\cdot N$$<p>A felár évesített, de jellemzően negyedévente, utólag fizetik: 90 bp és 100 millió dollár esetén $0{,}009\cdot 100 = 0{,}9$ millió évente, 225 000 dollár negyedévente.</p></div>
  <div class="fcard"><span class="flabel">Kifizetés hiteleseménykor</span>$$N\cdot(1 - R) - \text{felhalmozott felár}$$<p>$R$ az aukción megállapított ár a névérték százalékában. Hull példájában az ár 35, így a kifizetés 65 millió dollár, amiből a vevő által tartozott, két hónapra felhalmozott felár (kb. 150 000 dollár) levonódik.</p></div>
  <div class="fcard"><span class="flabel">Lejárat és fizetési napok</span>$$\text{március, június, szeptember, december 20.}$$<p>A legkeresettebb az 5 éves CDS, de 1, 2, 3, 7, 10 éves is van. A szerződések a szabványos negyedéves napokon (IMM-napok) járnak le és fizetnek, így a tényleges futamidő a megadotthoz közeli.</p></div>
</div>
<h3>Mi számít hiteleseménynek, és hogyan számolnak el?</h3>
<p>Hiteleseménynek jellemzően a <b>fizetési késedelem</b> (failure to pay), a <b>csődeljárás</b> (bankruptcy) és az adósság <b>átstrukturálása</b> (restructuring) számít; az utóbbit az észak-amerikai szerződések sokszor kizárják. A CDS alapján általában több, azonos rangú kötvény is szállítható, és ezek csőd után nem ugyanannyit érnek: a vevőnek ezért „legolcsóbban szállítható kötvény” (cheapest-to-deliver) opciója van. A tényleges elszámolási árat ma aukción állapítják meg.</p>
<div class="deal" data-deal="auc"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fizikai elszámolás</span>$$\text{vevő: kötvény (névérték } N) \;\to\; \text{eladó: } N \text{ készpénz}$$<p>Eredetileg ez volt a szokás. Gond, ha a CDS-ek névértéke sokszorosa a létező kötvényeknek: a vevők egyszerre akarnak kötvényt venni, felhajtva az árát (squeeze).</p></div>
  <div class="fcard"><span class="flabel">Pénzügyi (készpénzes) elszámolás</span>$$N\cdot(1 - \text{aukciós ár})$$<p>Az aukción kereskedők ajánlatai alapján megállapítják a legolcsóbban szállítható kötvény árát; az eladó a különbözetet fizeti. 2009 óta ez a szabványos megoldás.</p></div>
  <div class="fcard"><span class="flabel">Árjegyzés, rögzített kupon</span>$$\text{ajánlat / kérés: } 250 / 260 \text{ bp}$$<p>A kereskedő 250 bp-ért vesz és 260 bp-ért ad el védelmet. 2009 óta a szerződéseket rögzített kuponnal kötik (Amerikában 100 vagy 500 bp, Európában 25, 100, 500 vagy 1000 bp), és a valódi felár és a kupon különbségét egy összegben, előre (upfront) fizetik.</p></div>
</div>
<h3>CDS-indexek és a „csupasz” CDS</h3>
<p>A CDS-indexek (Észak-Amerikában a CDX NA IG, Európában az iTraxx Europe) 125 befektetési kategóriájú vállalat egyedi CDS-éből állnak. Aki például évi 66 bp-ért 5 éves védelmet vesz 800 millió dollár névértékre, az mind a 125 cégre 6,4 millió dolláros védelmet kap; ha egy cég csődbe megy, a kifizetés után a névérték 1/125-ével csökken. A CDS vevőjének nem kell rendelkeznie a referenciaegység kötvényével: a „csupasz” (naked) CDS tiszta fogadás a csődre. Az EU a 236/2012/EU rendelettel 2012 óta tiltja a fedezetlen állampapír-CDS vételét. Hull egy további problémára is figyelmeztet (17.2. keretes írás): a csődvalószínűségről egyes szereplők (például a cég hitelező bankja) többet tudnak, mint mások (aszimmetrikus információ), és előfordult „gyártott” hitelesemény is: 2018-ban a Hovnanian építőipari cég egy fedezeti alaptól kapott kedvező finanszírozásért cserébe szándékosan kihagyott egy kamatfizetést, az alap pedig a megvett CDS-védelmén nyert.</p>
</section>

<section class="sec" id="t9-araz">
<h2><span class="num">8</span>A CDS árazása</h2>
<p>A CDS kötésekor egyik fél sem fizet a másiknak (a rögzített kuponos szerződéseknél az upfront pont ezt állítja be), ezért a <b>fair felár</b> az, amelynél a két láb jelenértéke egyenlő. A <b>díjláb</b> (premium leg) a vevő által fizetett felárak várható jelenértéke: minden fizetési napon csak akkor fizet, ha a referenciaegység addig túlélt, és csődkor megfizeti az utolsó fizetés óta felhalmozott felárat. A <b>védelmi láb</b> (protection leg) az eladó várható kifizetésének jelenértéke: ha a csőd egy időszakban következik be (ennek valószínűsége a túlélések különbsége), akkor $1 - R$-et fizet.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Díjláb (1 egységnyi felárra)</span>$$\text{RPV01} = \sum_i \Delta\, V(t_i)\, e^{-r t_i} + \sum_i \frac{\Delta}{2}\,\big(V(t_{i-1}) - V(t_i)\big)\, e^{-r(t_i - \Delta/2)}$$<p>Az első tag a rendes fizetések, a második a csődkor felhalmozott felár (a csőd az időszak közepén). $\Delta$ a fizetési időköz (negyedévente 0,25).</p></div>
  <div class="fcard"><span class="flabel">Védelmi láb</span>$$\text{PV}_{\text{véd}} = (1 - R)\sum_i \big(V(t_{i-1}) - V(t_i)\big)\, e^{-r(t_i - \Delta/2)}$$<p>Minden időszakra: a csőd valószínűsége abban az időszakban × kifizetés × diszkontfaktor az időszak közepéig.</p></div>
  <div class="fcard"><span class="flabel">Fair felár és piaci érték</span>$$s^* = \frac{\text{PV}_{\text{véd}}}{\text{RPV01}}, \qquad \text{érték}_{\text{vevő}} = (s^* - s_0)\cdot\text{RPV01}\cdot N$$<p>Egy már megkötött, $s_0$ felárú CDS értéke a vevőnek pozitív, ha azóta a piaci felár nőtt (a referenciaegység romlott): a védelem többet ér, mint amennyit fizet érte.</p></div>
</div>
<p>A klasszikus tankönyvi példa (Hull: Options, Futures and Other Derivatives): $\lambda = 2\%$, $R = 40\%$, $r = 5\%$, 5 év, éves fizetés. A díjláb kb. $4{,}07\,s$ plusz a felhalmozott felár $0{,}042\,s$, a védelmi láb kb. 0,0506, így a fair felár kb. 123 bp, a közelítés $\lambda(1 - R) = 120$ bp. Állítsd a paramétereket, és figyeld, hol metszi a felárral arányos díjláb a védelmi lábat.</p>
<div class="viz" id="viz-cds"></div>
</section>

<section class="sec" id="t9-felar">
<h2><span class="num">9</span>Csődvalószínűség a felárakból</h2>
<p>A CDS-árazás megfordítható: ha a piaci felárat ismerjük, abból visszaszámolható a (kockázatsemleges) csődintenzitás. Az előadás egyszerű szabálya 1 éves CDS-re: $\text{CDS-felár} = \text{PD}\cdot\text{LGD}$, tehát $\text{PD} = \text{CDS-felár} / \text{LGD}$. Ugyanez kötvényhozam-felárral is működik. Hull általánosabban: a $0$ és $T$ közötti átlagos intenzitás $\bar\lambda(T) \approx s(T) / (1 - R)$.</p>
<h3>Két módszer egy bankra: a Deutsche Bank-példa</h3>
<p>Az előadás 2016-os példája a Deutsche Bank PD-jét kétféleképpen becsli: a historikus táblából (Ba minősítés: 1 éves PD 1,11%, ebből EL 0,70%) és a piaci 5 éves CDS-felárból (2,2%), amely 62,8%-os LGD mellett 3,50%-os éves PD-t jelent. A piac tehát jóval nagyobb kockázatot árazott be, mint amit a minősítés historikus statisztikája mutatott, különösen a korábbi Baa minősítéshez képest (1 év: 0,17%, 5 év: 1,86%). Akkoriban a Moody's is figyelmeztetett, hogy a bank veszélyesen közel került a „csődpontjához” (KMV EDF, 10. tétel).</p>
<div class="viz" id="viz-db"></div>
<h3>Felárgörbéből intenzitásgörbe</h3>
<p>Ha több lejáratra is van felár, a csődintenzitás időbeli alakja is kiolvasható. Hull 17.3. példája: a 3, 5, 10 éves CDS-felár 50, 60 és 100 bp, a megtérülés 60%. Az átlagos intenzitások $0{,}005/0{,}4 = 1{,}25\%$, $1{,}5\%$ és $2{,}5\%$. A 3–5. év közötti intenzitás az összegekből: $(5\cdot 1{,}5 - 3\cdot 1{,}25)/2 = 1{,}875\%$, az 5–10. év közötti $(10\cdot 2{,}5 - 5\cdot 1{,}5)/5 = 3{,}5\%$.</p>
<div class="viz" id="viz-boot"></div>
<h3>Pontos számítás kötvényárakból</h3>
<p>Hull 17.3. táblázata a közelítés helyett pontosan számol: egy 5 éves, évi 6%-os (félévente fizetett) kuponú vállalati kötvény hozama 7%, a kockázatmentes hozam 5% (folytonos kamatozással), a megtérülés 40%. A kötvény ára 95,34, egy ugyanilyen kockázatmentes kötvényé 104,09; a különbség, 8,75 a várható csődveszteség jelenértéke. Ha a csőd minden évben $Q$ valószínűséggel, az év közepén következhet be, akkor a veszteség jelenértéke $288{,}48\,Q$, így $Q = 8{,}75/288{,}48 = 3{,}03\%$ évente.</p>
<div class="viz" id="viz-bond"></div>
</section>

<section class="sec" id="t9-valos">
<h2><span class="num">10</span>Valós vagy kockázatsemleges csődvalószínűség?</h2>
<p>Hull 17.4–17.5. táblázata összeveti a kétféle becslést: a historikus (S&P, 1981–2020) 7 éves kumulatív csődrátákból számolt átlagos intenzitást, és a 7 éves kötvényfelárakból (1996–2007, 40%-os megtérüléssel) számolt intenzitást. A felárakból számolt érték minden kategóriában sokszorosa a historikusnak, és a különbség a minősítés romlásával nő. Állítsd a megtérülési feltevést, és figyeld, hogy a különbség akkor is megmarad.</p>
<div class="viz" id="viz-rw"></div>
<h3>Miért ekkora a különbség?</h3>
<div class="tiles">
  <div class="tile t1"><strong>Szisztematikus kockázat (a fő ok)</strong><p>A csődök nem függetlenek: rossz években együtt jönnek (a csődráta 1981-ben 0,15%, 2009-ben 4,19% volt). Ezt a kockázatot nem lehet diverzifikálni, ezért a befektetők prémiumot kérnek érte, ugyanúgy, mint a részvényeknél. Minél rosszabb a minősítés, annál inkább hasonlít a kötvény a részvényre.</p></div>
  <div class="tile t2"><strong>Likviditási prémium</strong><p>A vállalati kötvények kevésbé likvidek, mint az állampapírok. Hull szerint normál piacon ez kb. 25 bp-t magyaráz.</p></div>
  <div class="tile t3"><strong>Nem diverzifikálható egyedi kockázat és pesszimizmus</strong><p>A kötvényhozamok erősen ferdék, ezért az egyedi kockázatot csak több tízezer kötvénnyel lehetne kidiverzifikálni. A kereskedők a múltnál rosszabb válságokkal is számolhatnak.</p></div>
</div>
<p><b>Melyiket mire?</b> Hull szabálya: <b>árazáshoz</b> (kötvény, CDS, CVA) a kockázatsemleges, felárakból számolt PD kell, mert az árak ezt tartalmazzák, és a kockázatmentes hozammal diszkontálunk. <b>Forgatókönyv-elemzéshez, tőke- és veszteségbecsléshez</b> (hitel-VaR, IRB) a valós, historikus PD kell, mert az mondja meg, mi fog ténylegesen történni.</p>
</section>

<section class="sec" id="t9-arb">
<h2><span class="num">11</span>CDS és kötvény: az arbitrázs-összefüggés</h2>
<p>Ha egy befektető megveszi a vállalati kötvényt, és mellé CDS-védelmet vesz ugyanarra a cégre, akkor csőd esetén a CDS a névértékre pótolja a kötvény értékét: a pozíció (közelítőleg) kockázatmentes. Ezért a <b>CDS-felár ≈ kötvényhozam − kockázatmentes hozam</b>. Az eltérés a CDS–kötvény bázis: $\text{bázis} = s_{\text{CDS}} - (y - r)$.</p>
<div class="deal" data-deal="arb"></div>
<p>Az előadás feladata: az 5 éves, 6%-os par kötvény és a 100 bp-s CDS együtt kb. 5%-os kockázatmentes befektetés. Mi a teendő, ha a kockázatmentes hozam 4,5%, illetve 5,5%? Állítsd be az ábrán.</p>
<div class="viz" id="viz-arb"></div>
<p>A bázis a gyakorlatban nem nulla, mert az arbitrázs nem tökéletes. Hull okai: a kötvény nem pontosan par árfolyamú; a CDS-vevőnek legolcsóbban szállítható opciója van; a CDS kifizetése nem tartalmazza a felhalmozott kamatot; a CDS-ben az átstrukturálás is hitelesemény lehet; a kötvény shortolása drága (repo), és a CDS-eladó partnerkockázata is számít. A 2008-as válságban a bázis erősen negatív lett, mert a kötvényeket kényszerből adták el, és a finanszírozás drágává vált.</p>
</section>

<section class="sec" id="t9-folyamat">
<h2><span class="num">12</span>Hogyan köttetik meg egy CDS, és mi történik csődkor?</h2>
<ol class="steps">
  <li><span class="who">Vevő, eladó (kereskedő bank)</span><b>Keretszerződés.</b> A felek ISDA keretszerződést (Master Agreement) kötnek, mellé biztosítéki mellékletet (Credit Support Annex), és a szerződés az ISDA hitelderivatív definícióit (2014) használja: ez rögzíti, mi a hitelesemény, mi szállítható, hogyan zajlik az aukció.</li>
  <li><span class="who">Vevő, kereskedő</span><b>Árajánlat és kötés.</b> A vevő megnevezi a referenciaegységet, a kötvények rangsorát (például elsőbbségi fedezetlen), a lejáratot (például 5 év, december 20.), a névértéket. A kereskedő ajánlati és kérési felárat (például 250/260 bp) vagy rögzített kupon mellett upfront összeget jegyez.</li>
  <li><span class="who">Felek, kereskedési adattár, központi szerződő fél</span><b>Visszaigazolás és nyilvántartás.</b> Az ügyletet elektronikusan visszaigazolják, és az EU-ban (EMIR) kereskedési adattárba jelentik. A legfontosabb indexügyleteket (például iTraxx Europe) kötelezően központi szerződő félen keresztül kell elszámolni.</li>
  <li><span class="who">Vevő, eladó</span><b>Futamidő.</b> A vevő negyedévente fizeti a felárat; az ügylet piaci értékét naponta újraszámolják, és a változást biztosítékkal (változó letét) rendezik, így a partnerkockázat kicsi.</li>
  <li><span class="who">Döntőbizottság</span><b>Hitelesemény megállapítása.</b> Ha a referenciaegység nem fizet, csődeljárás indul, vagy átstrukturálja az adósságát, bármely piaci szereplő kérheti a döntőbizottság (Credit Derivatives Determinations Committee, kereskedő bankok és befektetők) döntését. Ennek adminisztrációját 2026-ban az ISDA és a piaci irányító bizottság az S&P Global-ra bízta.</li>
  <li><span class="who">Aukció, felek</span><b>Aukció és elszámolás.</b> Kereskedők ajánlatai alapján megállapítják a szállítható kötvények végső árát (például 35%). Az eladó kifizeti a névérték 65%-át, a vevő megfizeti a felhalmozott felárat, és a szerződés megszűnik.</li>
</ol>
</section>

<section class="sec" id="t9-hibak">
<h2><span class="num">13</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A táblázat 3 éves értéke a 3. évi csődvalószínűség.</b><p class="ok">✓ A táblázat kumulatív: a 3 éves érték a 0–3. év összes csődjét tartalmazza. A 3. évi feltétel nélküli PD $Q(3) - Q(2)$, a feltételes $\frac{Q(3) - Q(2)}{1 - Q(2)}$.</p></div>
  <div class="bad"><b>✗ A CDS-felár maga a csődvalószínűség.</b><p class="ok">✓ A felár a várható veszteséget méri: $s \approx \text{PD}\cdot\text{LGD}$. A PD-hez LGD-vel osztani kell: 120 bp felár 40%-os megtérüléssel 2% éves PD.</p></div>
  <div class="bad"><b>✗ A felárakból számolt PD-vel becsüljük a tényleges jövőbeli veszteséget.</b><p class="ok">✓ Az kockázatsemleges, kockázati prémiumot is tartalmaz, ezért sokszorosan túlbecsli a historikus gyakoriságot. Veszteség- és tőkebecsléshez a valós PD kell, árazáshoz a kockázatsemleges.</p></div>
  <div class="bad"><b>✗ A feltételes PD mindig nő az idővel.</b><p class="ok">✓ Csak a jó minősítésűeknél; a rossz minősítésű túlélőknél csökken. Állandó intenzitásnál minden évben ugyanannyi.</p></div>
  <div class="bad"><b>✗ Csődkor a CDS a teljes névértéket fizeti.</b><p class="ok">✓ A névérték és a kötvények csőd utáni értéke közötti különbséget, $N(1 - R)$-et. Fizikai elszámolásnál a vevő átadja a kötvényeket, így ugyanoda jut.</p></div>
  <div class="bad"><b>✗ A felárat egyben, évente egyszer fizetik.</b><p class="ok">✓ Évesített érték, de negyedévente fizetik ($s/4\cdot N$), és csődkor a felhalmozott részt is meg kell fizetni.</p></div>
  <div class="bad"><b>✗ CDS-t csak az vehet, akinek kötvénye van.</b><p class="ok">✓ Általában nem kell (csupasz CDS); kivétel az EU-ban a fedezetlen állampapír-CDS, amelyet 2012 óta tilt a 236/2012/EU rendelet.</p></div>
</div>
</section>

<section class="sec" id="t9-quiz">
<h2><span class="num">14</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Az előadás táblája szerint egy Ba minősítésű cég kumulatív PD-je 1, 2, 3 évre 1,110%, 3,071%, 5,371%. Mennyi a 3. évi feltétel nélküli és feltételes PD?</summary>
<div class="ans">Feltétel nélküli: $5{,}371 - 3{,}071 = 2{,}300\%$. A 2 éves túlélés $100 - 3{,}071 = 96{,}929\%$, így a feltételes PD $2{,}300/96{,}929 = 2{,}373\%$.</div></details>
<details><summary>A csődintenzitás állandó, évi 2%. Mennyi az 5 éves kumulatív PD, és mennyi az 5. évi feltételes PD?</summary>
<div class="ans">$Q(5) = 1 - e^{-0{,}1} = 9{,}52\%$. A feltételes PD minden évben $1 - e^{-0{,}02} = 1{,}98\%$.</div></details>
<details><summary>Egy cég 5 éves CDS-felára 150 bp, a feltételezett megtérülés 40%. Mennyi az átlagos csődintenzitás és az 5 éves kumulatív PD?</summary>
<div class="ans">$\bar\lambda \approx 0{,}015/0{,}6 = 2{,}5\%$, $Q(5) = 1 - e^{-0{,}125} = 11{,}75\%$.</div></details>
<details><summary>Az előadás Deutsche Bank-példája: 5 éves CDS-felár 2,2%, megtérülés 37,2%. Mennyi a felárból számolt éves PD? Miért nagyobb a historikus Ba PD-nél (1,11%)?</summary>
<div class="ans">$\text{PD} = 0{,}022/0{,}628 = 3{,}50\%$. A felárból számolt PD kockázatsemleges: a csődkockázat nem diverzifikálható részéért és a likviditásért járó prémiumot is tartalmazza, és a piac gyorsan beárazza a romló kilátásokat, míg a minősítés lassan változik.</div></details>
<details><summary>Az előadás arbitrázsfeladata: 5 éves, 6%-os par vállalati kötvény, 5 éves CDS 100 bp. Mi a teendő, ha a kockázatmentes hozam 4,5%? És ha 5,5%?</summary>
<div class="ans">Kötvény + CDS ≈ 5% kockázatmentes. Ha $r = 4{,}5\%$: 4,5%-on kölcsönt veszünk, megvesszük a kötvényt és a CDS-t, kb. 0,5% évi nyereség. Ha $r = 5{,}5\%$: shortoljuk a kötvényt, eladunk CDS-védelmet, és a pénzt 5,5%-on befektetjük: kb. 0,5% évi nyereség.</div></details>
<details><summary>Egy 100 millió dolláros CDS-ben hitelesemény történik, az aukciós ár 35. Mennyit kap a vevő?</summary>
<div class="ans">$100\cdot(1 - 0{,}35) = 65$ millió dollárt, amiből levonódik a legutóbbi fizetés óta felhalmozott felár.</div></details>
<details><summary>Számold ki Hull 17.1. példájának Z-pontszámát: forgótőke 170, összes eszköz 670, EBIT 60, árbevétel 2200, a saját tőke piaci értéke 380, összes kötelezettség 240, eredménytartalék 300 (ezer)!</summary>
<div class="ans">$X_1 = 0{,}2537$, $X_2 = 0{,}4478$, $X_3 = 0{,}0896$, $X_4 = 1{,}5833$, $X_5 = 3{,}2836$. $Z = 1{,}2\cdot 0{,}2537 + 1{,}4\cdot 0{,}4478 + 3{,}3\cdot 0{,}0896 + 0{,}6\cdot 1{,}5833 + 0{,}999\cdot 3{,}2836 = 5{,}46$; 3 felett, a csőd nem valószínű.</div></details>
<details><summary>Miért mondjuk, hogy a CDS-árazás „aktuáriusi”, a Merton-modell pedig „strukturális”?</summary>
<div class="ans">A CDS-árazás a csődöt véletlen káreseménynek tekinti, csak a gyakoriságát (intenzitás) és súlyosságát (1 − R) árazza, az okát nem modellezi. A Merton-modell a csőd okát modellezi: az eszközérték az adósság alá esik.</div></details>
<details><summary>Egy 5 éves CDS-t 100 bp-n vettél, azóta a piaci felár 180 bp-re nőtt; az RPV01 4,2. Mennyit ér 10 millió eurós névértéken?</summary>
<div class="ans">$(0{,}018 - 0{,}010)\cdot 4{,}2\cdot 10 = 0{,}336$ millió euró, a vevőnek pozitív: a védelem drágult, a vevő olcsóbban jutott hozzá.</div></details>
</div>
</section>
`;

  // ---------- 3. Altman Z ----------
  function vizZ(root) {
    const f = frame(root, 'Altman Z-pontszám (1968): öt mutató, egy pontszám', 'Alapbeállítás: Hull 17.1. példája. Állítsd a mutatókat, és figyeld, melyik zónába kerül a cég.');
    const NM = ['X₁ forgótőke / összes eszköz', 'X₂ eredménytartalék / összes eszköz', 'X₃ EBIT / összes eszköz', 'X₄ saját tőke piaci értéke / kötelezettségek', 'X₅ árbevétel / összes eszköz'];
    const WT = [1.2, 1.4, 3.3, 0.6, 0.999], DEF = [170 / 670, 300 / 670, 60 / 670, 380 / 240, 2200 / 670], RNG = [[-0.5, 0.8], [-1, 0.8], [-0.4, 0.4], [0, 4], [0, 4]];
    const sl = NM.map((l, i) => slider(f.ctr, { label: l, min: RNG[i][0], max: RNG[i][1], step: 0.01, value: Math.round(DEF[i] * 100) / 100, format: n2 }, upd));
    function upd() {
      const X = sl.map(s => s.value), C = X.map((x, i) => x * WT[i]), Z = C.reduce((a, b) => a + b, 0);
      const zone = Z > 3 ? ['csőd nem valószínű', C3] : Z > 2.7 ? ['figyelni kell („on alert”)', C4] : Z > 1.8 ? ['jó esély a csődre', C4] : ['nagyon valószínű a pénzügyi zavar', C2];
      const mx = Math.max(...C.map(Math.abs), 1), pos = Math.min(100, Math.max(0, Z / 6 * 100));
      f.plot.innerHTML = `<div class="dbars pos">${C.map((c, i) => pbar(`${String(WT[i]).replace('.', ',')} · X${i + 1}`, Math.abs(c), mx, (c < 0 ? '−' : '') + n2(Math.abs(c)), false, c < 0 ? 'neg' : '')).join('')}</div>
        <div class="zscale"><span style="flex:1.8" class="z1">&lt; 1,8</span><span style="flex:0.9" class="z2">1,8–2,7</span><span style="flex:0.3" class="z3">2,7–3</span><span style="flex:3" class="z4">&gt; 3: biztonságos</span><b style="left:${pos.toFixed(1)}%">Z = ${n2(Z)}</b></div>`;
      f.out.innerHTML = `<span>Z = <b>${n2(Z)}</b></span><span>Zóna: <b style="color:${zone[1]}">${zone[0]}</b></span>`;
      explain(f.calc, null, [
        ['<b>Az öt mutató súlyozott összege</b> (diszkriminanciaelemzéssel becsült súlyok):', String.raw`Z = 1{,}2\cdot ${F(X[0], 2)} + 1{,}4\cdot ${par(F(X[1], 2))} + 3{,}3\cdot ${par(F(X[2], 2))} + 0{,}6\cdot ${F(X[3], 2)} + 0{,}999\cdot ${F(X[4], 2)}`],
        ['<b>A tagok:</b>', String.raw`${C.map(c => F(c, 3)).join(' + ').replace(/\+ -/g, '- ')} = ${F(Z, 2)}`],
        [`<b>Értelmezés</b> (Altman küszöbei): 3 felett a csőd nem valószínű, 2,7 és 3 között figyelni kell, 1,8 és 2,7 között jó esély van a csődre, 1,8 alatt nagyon valószínű. Itt Z = ${n2(Z)}: ${zone[0]}.`, null],
        [`A legnagyobb súly az eszközarányos üzemi eredményen (\\(X_3\\), 3,3) van: a jövedelmezőség a legerősebb csődjelző. A pontszám önmagában nem valószínűség; a bank a saját adataiból rendel PD-t a pontszám-sávokhoz.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Historikus PD ----------
  function vizHist(root) {
    const f = frame(root, 'Kumulatív, feltétel nélküli és feltételes csődvalószínűség a minősítési táblából', 'Bal: kumulatív PD Q(t), a kiemelt szakasz az n-edik év feltétel nélküli PD-je. Jobb: évenkénti feltételes PD (a 7, 10, 15 éves pontok között évesített átlag), szaggatott: átlagos intenzitás.');
    let src = 0, ri = 3;
    const sb = modeButtons(f, TAB.map(t => t.nm), i => { src = i; upd(); }, 0);
    modeButtons(f, RLAB, i => { ri = i; upd(); }, 3);
    const yn = slider(f.ctr, { label: 'Vizsgált év (n)', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const tb = TAB[src], Q = tb.q[ri].map(v => v / 100), Y = tb.yrs, n = yn.value, nm = tb.names[ri];
      const qq = [0].concat(Q), tt = [0].concat(Y), steps = [], hz = [];
      for (let k = 1; k < tt.length; k++) { const L = tt[k] - tt[k - 1], h = 1 - Math.pow((1 - qq[k]) / (1 - qq[k - 1]), 1 / L); steps.push([tt[k - 1], h * 100], [tt[k], h * 100]); hz.push(h); }
      const avg = Y.map((t, k) => [t, -Math.log(1 - Q[k]) / t * 100]);
      const Qn = qq[n], Qp = qq[n - 1], unc = Qn - Qp, cond = unc / (1 - Qp), tmax = Y[Y.length - 1];
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, tmax * 1.03], label: 'Év', format: xi, ticks: 5 }, y: { domain: [0, Math.max(Q[Q.length - 1] * 100 * 1.12, 0.05)], label: 'Kumulatív PD (%)', format: v => n2(v) },
        legend: [{ label: `Q(t), ${nm}`, color: C1 }, { label: `${n}. év feltétel nélküli`, color: C2 }],
        series: [{ type: 'line', data: tt.map((t, k) => [t, qq[k] * 100]), color: C1, width: 2.2, name: 'Q(t)' }, { type: 'points', data: Y.map((t, k) => [t, Q[k] * 100]), color: C1, r: 4.5, name: 'Q(t)' },
          { type: 'segment', from: [n, Qp * 100], to: [n, Qn * 100], color: C2, width: 5 }, { type: 'segment', from: [n - 1, Qp * 100], to: [n, Qp * 100], color: C2, width: 1.2, dash: '4 3' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])} év: ${n3(p[1])}%`,
      });
      const hmax = Math.max(...steps.map(p => p[1]), ...avg.map(p => p[1]), 0.02) * 1.15;
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, tmax * 1.03], label: 'Év', format: xi, ticks: 5 }, y: { domain: [0, hmax], label: 'Éves feltételes PD (%)', format: v => n2(v) },
        legend: [{ label: 'Feltételes PD', color: C3 }, { label: 'Átlagos intenzitás', color: C4 }],
        series: [{ type: 'line', data: steps, color: C3, width: 2.4, name: 'Feltételes PD' }, { type: 'line', data: avg, color: C4, width: 1.8, dash: '5 4', name: 'Átlagos intenzitás' },
          { type: 'points', data: avg, color: C4, r: 3.5, name: 'Átlagos intenzitás' }, { type: 'segment', from: [n - 1, cond * 100], to: [n, cond * 100], color: C2, width: 5 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n1(p[0])} év: ${n3(p[1])}%`,
      });
      const first = hz[0], late = hz[4];
      f.out.innerHTML = `<span>Q(${n}) = <b>${p3(Qn)}</b></span><span>${n}. év feltétel nélküli: <b>${p3(unc)}</b></span><span>Túlélés ${n - 1} évig: ${p3(1 - Qp)}</span><span>${n}. év feltételes: <b>${p3(cond)}</b></span>`;
      explain(f.calc, null, [
        [`<b>Kumulatív PD a táblából</b> (${tb.sh}, ${nm}): \\(${n}\\) és \\(${n - 1}\\) év alatt:`, String.raw`Q(${n}) = ${Pc(Qn, 3)}, \qquad Q(${n - 1}) = ${Pc(Qp, 3)}`],
        [`<b>Feltétel nélküli PD</b> a ${n}. évben (a mai szemszögből):`, String.raw`Q(${n}) - Q(${n - 1}) = ${Pc(Qn, 3)} - ${Pc(Qp, 3)} = ${Pc(unc, 3)}`],
        [`<b>Túlélési valószínűség</b> a ${n - 1}. év végéig:`, String.raw`V(${n - 1}) = 1 - Q(${n - 1}) = ${Pc(1 - Qp, 3)}`],
        [`<b>Feltételes PD</b> a ${n}. évben, feltéve hogy az adós addig túlélt:`, String.raw`\frac{${Pc(unc, 3)}}{${Pc(1 - Qp, 3)}} = ${Pc(cond, 3)}`],
        [`<b>Átlagos csődintenzitás</b> ${n} évre:`, String.raw`\bar\lambda(${n}) = -\frac{1}{${n}}\ln(1 - ${F(Qn, 5)}) = ${Pc(-Math.log(1 - Qn) / n, 3)}`],
        [`Az 1. évi feltételes PD ${p3(first)}, az 5. évi ${p3(late)}: ${late > first ? 'a feltételes PD nő az idővel, ahogy a jó minősítésű cégeknél várjuk (a jó cég helyzete idővel csak romolhat).' : 'a feltételes PD csökken az idővel, ahogy a rossz minősítésű cégeknél várjuk: aki az első, kritikus éveket túléli, valószínűleg megerősödött.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Túlélési görbe ----------
  function vizSurv(root) {
    const f = frame(root, 'Állandó csődintenzitás: túlélési és kumulatív csődvalószínűség', 'V(t) = e^(−λt) a túlélés, Q(t) = 1 − V(t) a kumulatív PD. A kiemelt szakasz az n-edik év feltétel nélküli PD-je.');
    const lm = slider(f.ctr, { label: 'Csődintenzitás λ', min: 0.001, max: 0.3, step: 0.001, value: 0.015, format: p1 }, upd);
    const yn = slider(f.ctr, { label: 'Vizsgált év (n)', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const L = lm.value, n = yn.value, V = t => Math.exp(-L * t), ts = []; for (let i = 0; i <= 200; i++) ts.push(i * 10 / 200);
      const Vn = V(n), Vp = V(n - 1), unc = Vp - Vn, cond = unc / Vp;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [0, 10.3], label: 'Év', format: xi }, y: { domain: [0, 103], label: '%', format: n0 },
        legend: [{ label: 'Túlélés V(t)', color: C1 }, { label: 'Kumulatív PD Q(t)', color: C3 }, { label: `${n}. év feltétel nélküli PD`, color: C2 }],
        series: [{ type: 'line', data: ts.map(t => [t, V(t) * 100]), color: C1, width: 2.4, name: 'V(t)' }, { type: 'line', data: ts.map(t => [t, (1 - V(t)) * 100]), color: C3, width: 2.2, name: 'Q(t)' },
          { type: 'points', data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => [t, V(t) * 100]), color: C1, r: 3.5, name: 'V(t)' },
          { type: 'segment', from: [n, Vn * 100], to: [n, Vp * 100], color: C2, width: 5 }, { type: 'segment', from: [n - 1, Vp * 100], to: [n, Vp * 100], color: C2, width: 1.2, dash: '4 3' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n1(p[0])}: ${n2(p[1])}%`,
      });
      const qs = [1, 2, 3, 4, 5].map(t => n4(1 - V(t))).join('; ');
      f.out.innerHTML = `<span>V(${n}) = <b>${p2(Vn)}</b></span><span>Q(${n}) = <b>${p2(1 - Vn)}</b></span><span>${n}. év feltétel nélküli: <b>${p3(unc)}</b></span><span>feltételes: <b>${p3(cond)}</b></span>`;
      explain(f.calc, null, [
        [`<b>Túlélési valószínűség</b> \\(${n - 1}\\) és \\(${n}\\) évig:`, String.raw`V(${n - 1}) = e^{-${F(L, 3)}\cdot ${n - 1}} = ${F(Vp, 4)}, \qquad V(${n}) = e^{-${F(L, 3)}\cdot ${n}} = ${F(Vn, 4)}`],
        [`<b>Kumulatív PD</b> \\(${n}\\) évre:`, String.raw`Q(${n}) = 1 - ${F(Vn, 4)} = ${Pc(1 - Vn, 2)}`],
        [`<b>Feltétel nélküli PD</b> a ${n}. évben:`, String.raw`V(${n - 1}) - V(${n}) = ${F(Vp, 4)} - ${F(Vn, 4)} = ${F(unc, 4)}`],
        ['<b>Feltételes PD</b>: állandó intenzitásnál minden évben ugyanannyi, \\(1 - e^{-\\lambda} \\approx \\lambda\\):', String.raw`\frac{${F(unc, 4)}}{${F(Vp, 4)}} = 1 - e^{-${F(L, 3)}} = ${F(cond, 4)}`],
        [`Az első öt év kumulatív PD-je: ${qs}. ${Math.abs(L - 0.015) < 1e-9 ? 'Ez pontosan Hull 17.2. példája (0,0149; 0,0296; 0,0440; 0,0582; 0,0723).' : 'λ = 1,5%-nál Hull 17.2. példáját kapod.'} Figyeld meg: a feltétel nélküli PD évről évre csökken (mert egyre kevesebb a túlélő), a feltételes viszont állandó.`, null],
      ]);
    }
    upd();
  }

  // ---------- 8. CDS-árazó ----------
  function vizCDS(root) {
    const f = frame(root, 'CDS-árazás: díjláb és védelmi láb', 'A két láb jelenértéke a névérték százalékában, a felár függvényében. A díjláb a felárral arányosan nő, a védelmi láb nem függ tőle; ahol egyenlők, ott van a fair felár. A sárga szakasz egy korábban s₀-on kötött CDS értéke a vevőnek.');
    let m = 4;
    modeButtons(f, ['Negyedéves fizetés', 'Éves fizetés'], i => { m = i ? 1 : 4; upd(); }, 0);
    const lm = slider(f.ctr, { label: 'Csődintenzitás λ', min: 0.001, max: 0.15, step: 0.001, value: 0.02, format: p1 }, upd);
    const rr = slider(f.ctr, { label: 'Megtérülés R', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const ir = slider(f.ctr, { label: 'Kockázatmentes kamat r', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const tt = slider(f.ctr, { label: 'Lejárat T (év)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const s0 = slider(f.ctr, { label: 'Kötéskori felár s₀ (bp)', min: 0, max: 1200, step: 5, value: 100, format: n0 }, upd);
    function upd() {
      const L = lm.value, R = rr.value, r = ir.value, T = tt.value, c = cdsPrice(L, R, r, T, m), s = c.s;
      const S0 = s0.value, xmax = Math.max(2 * s * 1e4, S0 * 1.15, 60), prot = c.prot * 100, prem = b => b / 1e4 * c.rpv * 100;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [0, xmax], label: 'CDS-felár (bp)', format: n0 }, y: { domain: [0, Math.max(prot * 2.1, prem(S0) * 1.1, 0.05)], label: 'Jelenérték (névérték %)', format: v => n2(v) },
        legend: [{ label: 'Díjláb: s · RPV01', color: C2 }, { label: 'Védelmi láb', color: C3 }, { label: 'Fair felár s*', color: C1, point: true }, { label: 'Kötéskori s₀ és a vevő MTM-je', color: C4 }],
        series: [{ type: 'line', data: [[0, 0], [xmax, prem(xmax)]], color: C2, width: 2.4, name: 'Díjláb' }, { type: 'line', data: [[0, prot], [xmax, prot]], color: C3, width: 2.4, dash: '6 4', name: 'Védelmi láb' },
          { type: 'vline', value: S0, color: MUTED, dash: '3 4' }, { type: 'segment', from: [S0, prem(S0)], to: [S0, prot], color: C4, width: 5 },
          { type: 'points', data: [[s * 1e4, prot]], color: C1, r: 6, name: 'Fair felár' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>${n0(p[0])} bp: ${n3(p[1])}%`,
      });
      const mtm = (s - s0.value / 1e4) * c.rpv * 100, x1 = c.rows[0], dt = 1 / m;
      f.out.innerHTML = `<span>Fair felár: <b>${bp(s)}</b></span><span>Közelítés λ(1 − R): ${bp(L * (1 - R))}</span><span>RPV01: <b>${n3(c.rpv)}</b></span><span>100 M névértéken a vevő MTM-je: <b>${mtm < 0 ? '−' : ''}${n2(Math.abs(mtm))} M</b></span>`;
      explain(f.calc, null, [
        [`<b>Túlélés és diszkontálás</b> az első fizetési napon (\\(t_1 = ${F(dt, 2)}\\) év):`, String.raw`V(t_1) = e^{-${F(L, 3)}\cdot ${F(dt, 2)}} = ${F(x1.S1, 5)}, \qquad e^{-${F(r, 4)}\cdot ${F(dt, 2)}} = ${F(x1.d1, 5)}`],
        [`<b>Díjláb</b> egységnyi felárra: rendes fizetések (csak ha túlélt) plusz csődkor a felhalmozott felár (${Math.round(T * m)} időszak összege):`, String.raw`\sum_i ${F(dt, 2)}\,V(t_i)\,e^{-r t_i} = ${F(c.prem, 4)}, \quad \sum_i \tfrac{${F(dt, 2)}}{2}\big(V(t_{i-1}) - V(t_i)\big)e^{-r(t_i - ${F(dt / 2, 3)})} = ${F(c.acc, 4)} \;\Rightarrow\; \text{RPV01} = ${F(c.rpv, 4)}`],
        ['<b>Védelmi láb</b>: minden időszakban a csőd valószínűsége × \\((1 - R)\\) × diszkontfaktor az időszak közepéig:', String.raw`(1 - ${F(R, 2)})\sum_i \big(V(t_{i-1}) - V(t_i)\big)e^{-r(t_i - ${F(dt / 2, 3)})} = ${F(c.prot, 5)}`],
        ['<b>Fair felár</b>: a két láb egyenlő:', String.raw`s^* = \frac{${F(c.prot, 5)}}{${F(c.rpv, 4)}} = ${F(s * 1e4, 1)} \text{ bp} \quad\text{vs.}\quad \lambda(1 - R) = ${F(L * (1 - R) * 1e4, 1)} \text{ bp}`],
        [`<b>Egy korábban kötött CDS értéke</b> a vevőnek (\\(s_0 = ${n0(s0.value)}\\) bp, 100 M névérték):`, String.raw`(s^* - s_0)\cdot\text{RPV01}\cdot N = (${F(s * 1e4, 1)} - ${F(s0.value, 0)})\cdot 10^{-4}\cdot ${F(c.rpv, 3)}\cdot 100 = ${F(mtm, 3)} \text{ M}`],
        [`A közelítés ${Math.abs(s - L * (1 - R)) * 1e4 < 2 ? 'szinte pontos' : 'kicsit eltér'}: az eltérés abból jön, hogy a felárat diszkrét időpontokban, utólag fizetik, a csődkifizetés pedig az időszak közepén esedékes. ${m === 1 ? 'Negyedéves fizetéssel a különbség kisebb.' : 'Éves fizetéssel nagyobb lenne (Hull példájában 123 vs. 120 bp).'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 9a. Deutsche Bank ----------
  function vizDB(root) {
    const f = frame(root, 'PD két módszerrel: historikus tábla és CDS-felár (az előadás Deutsche Bank-példája)', 'Válaszd ki a minősítést (Moody\'s 1 éves historikus PD) és a kötvény rangsorát (megtérülés), és állítsd a piaci CDS-felárat.');
    let ri = 4, si = 1; const M = TAB[0];
    modeButtons(f, M.names, i => { ri = i; upd(); }, 4);
    modeButtons(f, RECL.map(r => r[0]), i => { si = i; upd(); }, 1);
    const sp = slider(f.ctr, { label: 'Piaci 5 éves CDS-felár', min: 0.001, max: 0.08, step: 0.001, value: 0.022, format: p1 }, upd);
    function upd() {
      const pd = M.q[ri][0] / 100, R = RECL[si][1] / 100, lgd = 1 - R, el = pd * lgd, s = sp.value, ipd = s / lgd, pd5 = 1 - Math.pow(1 - M.q[ri][4] / 100, 1 / 5);
      const mx = Math.max(ipd, pd, pd5, s, 0.001);
      f.plot.innerHTML = `<div class="dbars pos">${pbar(`Historikus 1 éves PD (${M.names[ri]})`, pd, mx, p2(pd), false, 'mut')}${pbar('Historikus éves PD, 5 éves átlag', pd5, mx, p2(pd5), false, 'mut')}${pbar('Historikus EL = PD · LGD', el, mx, p2(el))}${pbar('Piaci CDS-felár', s, mx, p2(s), false, 'neg')}${pbar('Felárból számolt PD = s / LGD', ipd, mx, p2(ipd), true, 'neg')}</div>`;
      f.out.innerHTML = `<span>LGD = <b>${p1(lgd)}</b></span><span>Historikus EL: <b>${p2(el)}</b></span><span>Felárból PD: <b>${p2(ipd)}</b></span><span>Arány: ${n1(ipd / Math.max(pd, 1e-6))}×</span>`;
      explain(f.calc, null, [
        [`<b>Veszteségráta</b> (${RECL[si][0].toLowerCase()} kötvény, átlagos megtérülés ${p1(R)}):`, String.raw`\text{LGD} = 1 - ${F(R, 3)} = ${Pc(lgd, 1)}`],
        [`<b>1. módszer: historikus várható veszteség</b> (${M.names[ri]}, 1 éves PD a táblából):`, String.raw`\text{EL} = \text{PD}\cdot\text{LGD} = ${Pc(pd, 3)}\cdot ${Pc(lgd, 1)} = ${Pc(el, 2)}`],
        ['<b>2. módszer: PD a CDS-felárból</b> (a felár a piac szerinti várható veszteség):', String.raw`\text{PD} = \frac{s}{\text{LGD}} = \frac{${Pc(s, 1)}}{${Pc(lgd, 1)}} = ${Pc(ipd, 2)}`],
        [`<b>Összevetés</b>: a felárból számolt PD a historikus 1 éves PD ${n1(ipd / Math.max(pd, 1e-6))}-szerese. Az előadás alapbeállítása (Ba, fedezetlen elsőbbségi, 2,2%) 0,70% EL-t és 3,50% PD-t ad. A piaci becslés kockázatsemleges és előretekintő: 2016-ban a piac a minősítésnél jóval rosszabbnak látta a bankot.`, null],
      ]);
    }
    upd();
  }

  // ---------- 9b. Felárgörbe → intenzitás ----------
  function vizBoot(root) {
    const f = frame(root, 'Felárgörbéből csődintenzitás (Hull 17.3. példa)', 'Átlagos intenzitás: s(T) / (1 − R). A szakaszonkénti (forward) intenzitás az átlagok különbségéből jön. Jobb oldalon a belőle adódó túlélési görbe.');
    const a = slider(f.ctr, { label: '3 éves felár (bp)', min: 5, max: 800, step: 5, value: 50, format: n0 }, upd);
    const b = slider(f.ctr, { label: '5 éves felár (bp)', min: 5, max: 800, step: 5, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: '10 éves felár (bp)', min: 5, max: 800, step: 5, value: 100, format: n0 }, upd);
    const rr = slider(f.ctr, { label: 'Megtérülés R', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const R = rr.value, l3 = a.value / 1e4 / (1 - R), l5 = b.value / 1e4 / (1 - R), l10 = c.value / 1e4 / (1 - R);
      const f35 = (5 * l5 - 3 * l3) / 2, f510 = (10 * l10 - 5 * l5) / 5, H = [[0, 3, l3], [3, 5, f35], [5, 10, f510]];
      const cum = t => (t <= 3 ? l3 * t : t <= 5 ? 3 * l3 + f35 * (t - 3) : 5 * l5 + f510 * (t - 5));
      const ts = []; for (let i = 0; i <= 100; i++) ts.push(i / 10);
      const steps = H.flatMap(h => [[h[0], h[2] * 100], [h[1], h[2] * 100]]), lo = Math.min(0, ...H.map(h => h[2] * 100)) * 1.15;
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, 10.3], label: 'Év', format: xi, ticks: 5 }, y: { domain: [lo, Math.max(...H.map(h => h[2] * 100), l10 * 100) * 1.2], label: 'Intenzitás (%)', format: v => n1(v) },
        legend: [{ label: 'Szakaszonkénti intenzitás', color: C1 }, { label: 'Átlagos intenzitás', color: C4 }],
        series: [{ type: 'line', data: steps, color: C1, width: 2.6, name: 'Szakaszonkénti' }, { type: 'line', data: ts.slice(1).map(t => [t, cum(t) / t * 100]), color: C4, width: 1.8, dash: '5 4', name: 'Átlagos' },
          { type: 'points', data: [[3, l3 * 100], [5, l5 * 100], [10, l10 * 100]], color: C4, r: 5, name: 'Felárból' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n1(p[0])}: ${n3(p[1])}%`,
      });
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, 10], label: 'Év', format: xi, ticks: 5 }, y: { domain: [0, 100], label: '%', format: n0 },
        legend: [{ label: 'Túlélés V(t)', color: C3 }, { label: 'Kumulatív PD', color: C2 }],
        series: [{ type: 'line', data: ts.map(t => [t, Math.exp(-cum(t)) * 100]), color: C3, width: 2.4, name: 'V(t)' }, { type: 'line', data: ts.map(t => [t, (1 - Math.exp(-cum(t))) * 100]), color: C2, width: 2.2, name: 'Q(t)' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n1(p[0])}: ${n2(p[1])}%`,
      });
      const bad = f35 < 0 || f510 < 0;
      f.out.innerHTML = `<span>λ(0–3) = <b>${p3(l3)}</b></span><span>λ(3–5) = <b>${p3(f35)}</b></span><span>λ(5–10) = <b>${p3(f510)}</b></span><span>Q(10) = ${p2(1 - Math.exp(-cum(10)))}</span>${bad ? '<span style="color:var(--series-2)"><b>Negatív intenzitás: a felárgörbe nem konzisztens (arbitrázs)</b></span>' : ''}`;
      explain(f.calc, null, [
        ['<b>Átlagos intenzitások</b> a felárakból, \\(\\bar\\lambda(T) = s(T)/(1 - R)\\):', String.raw`\bar\lambda(3) = \frac{${F(a.value / 1e4, 4)}}{${F(1 - R, 2)}} = ${Pc(l3, 3)}, \quad \bar\lambda(5) = ${Pc(l5, 3)}, \quad \bar\lambda(10) = ${Pc(l10, 3)}`],
        ['<b>A 3–5. év intenzitása</b>: az 5 éves „összes intenzitásból” levonjuk a 3 évest:', String.raw`\lambda_{3,5} = \frac{5\cdot ${Pc(l5, 3)} - 3\cdot ${Pc(l3, 3)}}{2} = ${Pc(f35, 3)}`],
        ['<b>Az 5–10. év intenzitása</b>:', String.raw`\lambda_{5,10} = \frac{10\cdot ${Pc(l10, 3)} - 5\cdot ${Pc(l5, 3)}}{5} = ${Pc(f510, 3)}`],
        ['<b>Túlélés 10 évig</b>:', String.raw`V(10) = e^{-(3\cdot ${F(l3, 5)} + 2\cdot ${F(f35, 5)} + 5\cdot ${F(f510, 5)})} = e^{-${F(cum(10), 4)}} = ${Pc(Math.exp(-cum(10)), 2)}`],
        [bad ? 'Ha egy hosszabb lejárat összes intenzitása kisebb a rövidebbénél, a szakaszonkénti intenzitás negatív lenne: ilyen felárgörbe arbitrázst enged (a hosszabb védelem olcsóbb, mint a rövidebb), a valóságban nem maradhat fenn.' : 'Emelkedő felárgörbe emelkedő intenzitást jelent: a piac szerint a cég kockázata az idővel nő. Hull alapbeállítása 1,875%-ot és 3,5%-ot ad.', null],
      ]);
    }
    upd();
  }

  // ---------- 9c. Pontos számítás kötvényárakból (Hull 17.3. táblázat) ----------
  function vizBond(root) {
    const f = frame(root, 'Csődvalószínűség kötvényárakból, pontosan (Hull 17.3. táblázat)', 'Félévente fizetett kupon, folytonos kamatozás. A csőd minden év közepén Q valószínűséggel következhet be; ekkor a kockázatmentes érték helyett R-et kapunk.');
    const cp = slider(f.ctr, { label: 'Kupon (évi)', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const yy = slider(f.ctr, { label: 'Vállalati hozam y', min: 0.01, max: 0.2, step: 0.0025, value: 0.07, format: p2 }, upd);
    const ir = slider(f.ctr, { label: 'Kockázatmentes hozam r', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const rr = slider(f.ctr, { label: 'Megtérülés R', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const tt = slider(f.ctr, { label: 'Futamidő (év)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const c = cp.value * 100, y = yy.value, r = ir.value, R = rr.value * 100, T = tt.value;
      const times = []; for (let t = 0.5; t <= T + 1e-9; t += 0.5) times.push(t);
      const price = k => times.reduce((s, t) => s + c / 2 * Math.exp(-k * t), 0) + 100 * Math.exp(-k * T);
      const P = price(y), Prf = price(r), loss = Prf - P, rows = [];
      for (let k = 0; k < T; k++) {
        const td = k + 0.5; let v = 0; times.forEach(t => { if (t >= td - 1e-9) v += c / 2 * Math.exp(-r * (t - td)); }); v += 100 * Math.exp(-r * (T - td));
        const d = Math.exp(-r * td); rows.push({ td, v, L: v - R, d, pv: (v - R) * d });
      }
      const tot = rows.reduce((s, x) => s + x.pv, 0), Q = loss / tot, lam = (y - r) / (1 - R / 100), mx = Math.max(Prf, P, 1);
      f.plot.innerHTML = `<div class="dbars pos">${pbar('Kockázatmentes kötvény ára', Prf, mx, n2(Prf), false, 'mut')}${pbar('Vállalati kötvény ára', P, mx, n2(P))}${pbar('Különbség: várható csődveszteség PV', Math.max(loss, 0), mx, n2(loss), true, 'neg')}</div>
        <table class="t pel"><tr><th>Csőd ideje (év)</th><th>Kockázatmentes érték</th><th>Megtérülés</th><th>Veszteség</th><th>Diszkontfaktor</th><th>Veszteség PV</th></tr>
        ${rows.map(x => `<tr><td>${n1(x.td)}</td><td>${n2(x.v)}</td><td>${n0(R)}</td><td>${n2(x.L)}</td><td>${n4(x.d)}</td><td>${n2(x.pv)}</td></tr>`).join('')}
        <tr><td><b>Összesen</b></td><td></td><td></td><td></td><td></td><td><b>${n2(tot)}</b></td></tr></table>`;
      f.out.innerHTML = `<span>Ár: <b>${n2(P)}</b> vs. ${n2(Prf)}</span><span>Q = <b>${p2(Q)}</b> évente</span><span>Közelítés: λ ≈ (y − r)/(1 − R) = ${p2(lam)}, éves PD ${p2(1 - Math.exp(-lam))}</span>${Q < 0 ? '<span style="color:var(--series-2)"><b>y &lt; r: negatív Q, a kötvény drágább a kockázatmentesnél</b></span>' : ''}`;
      const r0 = rows[0];
      explain(f.calc, null, [
        ['<b>A két kötvény ára</b>: félévente \\(c/2\\) kupon, folytonos diszkontálás a vállalati hozammal, illetve a kockázatmentes hozammal:', String.raw`P = \sum_{j} ${F(c / 2, 2)}\,e^{-${F(y, 4)}\,t_j} + 100\,e^{-${F(y, 4)}\cdot ${T}} = ${F(P, 2)}, \qquad P_{rf} = ${F(Prf, 2)}`],
        ['<b>A várható csődveszteség jelenértéke</b> az árkülönbség:', String.raw`${F(Prf, 2)} - ${F(P, 2)} = ${F(loss, 2)}`],
        [`<b>Ha a csőd ${n1(r0.td)} évkor következik be</b>: a kötvény kockázatmentes értéke (a hátralévő pénzáramok, a kockázatmentes hozammal), mínusz a megtérülés, diszkontálva:`, String.raw`(${F(r0.v, 2)} - ${F(R, 0)})\cdot e^{-${F(r, 4)}\cdot ${F(r0.td, 1)}} = ${F(r0.L, 2)}\cdot ${F(r0.d, 4)} = ${F(r0.pv, 2)}`],
        ['<b>Az összes lehetséges csődidőpontra</b> összegezve, évente \\(Q\\) valószínűséggel:', String.raw`${F(loss, 2)} = ${F(tot, 2)}\,Q \;\Rightarrow\; Q = \frac{${F(loss, 2)}}{${F(tot, 2)}} = ${Pc(Q, 2)}`],
        [`<b>Összevetés a közelítéssel</b>: a hozamfelár ${n0((y - r) * 1e4)} bp, így \\(\\lambda \\approx ${F((y - r) * 100, 2)}\\% / ${F(1 - R / 100, 2)} = ${F(lam * 100, 2)}\\%\\), az éves PD \\(1 - e^{-\\lambda} = ${F((1 - Math.exp(-lam)) * 100, 2)}\\%\\). A pontos és a közelítő érték közel van; a különbség abból jön, hogy a pontos számítás figyelembe veszi, hogy csődkor a felhalmozott kamat és a névérték feletti érték is elvész.`, null],
      ]);
    }
    upd();
  }

  // ---------- 10. Valós vs. kockázatsemleges ----------
  function vizRW(root) {
    const f = frame(root, 'Historikus és felárakból számolt csődintenzitás (Hull 17.4–17.5. táblázat)', 'Bal: 7 éves átlagos intenzitás a historikus kumulatív PD-ből és a 7 éves kötvényfelárból. Jobb: a kettő aránya. Az x tengelyen a minősítés.');
    let ri = 2;
    modeButtons(f, RW7.names, i => { ri = i; upd(); }, 2);
    const rr = slider(f.ctr, { label: 'Megtérülési feltevés R', min: 0, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    const xf = v => (Math.abs(v - Math.round(v)) < 1e-6 && v >= 1 && v <= 7 ? RW7.names[Math.round(v) - 1] : '');
    function upd() {
      const R = rr.value, hist = RW7.q7.map(q => -Math.log(1 - q / 100) / 7), imp = RW7.sp.map(s => s / 1e4 / (1 - R));
      const P = (arr) => arr.map((v, i) => [i + 1, v * 100]);
      f.plot.className = 'plot'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 760, height: 300, autoFit: false, x: { domain: [0.5, 7.5], label: 'Minősítés', format: xf, ticks: 8 }, y: { domain: [0, Math.max(...imp, ...hist) * 100 * 1.1], label: 'Éves intenzitás (%)', format: v => n0(v) },
        legend: [{ label: 'Historikus', color: C4 }, { label: 'Felárból (kockázatsemleges)', color: C1 }],
        series: [{ type: 'line', data: P(hist), color: C4, width: 2, name: 'Historikus' }, { type: 'points', data: P(hist), color: C4, r: 5, name: 'Historikus' },
          { type: 'line', data: P(imp), color: C1, width: 2.2, name: 'Felárból' }, { type: 'points', data: P(imp), color: C1, r: 5, name: 'Felárból' },
          { type: 'segment', from: [ri + 1, hist[ri] * 100], to: [ri + 1, imp[ri] * 100], color: C2, width: 3 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${RW7.names[p[0] - 1]}: ${n3(p[1])}%`,
      });
      draw(f.plot.children[1], {
        width: 760, height: 260, autoFit: false, x: { domain: [0.5, 7.5], label: 'Minősítés', format: xf, ticks: 8 }, y: { domain: [0, Math.max(...imp.map((v, i) => v / hist[i])) * 1.1], label: 'Arány (felárból / historikus)', format: n0 },
        legend: [{ label: 'Arány', color: C3 }],
        series: [{ type: 'line', data: imp.map((v, i) => [i + 1, v / hist[i]]), color: C3, width: 2.2, name: 'Arány' }, { type: 'points', data: imp.map((v, i) => [i + 1, v / hist[i]]), color: C3, r: 5, name: 'Arány' },
          { type: 'points', data: [[ri + 1, imp[ri] / hist[ri]]], color: C2, r: 7, name: 'Kiválasztott' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${RW7.names[p[0] - 1]}: ${n1(p[1])}×`,
      });
      const h = hist[ri], im = imp[ri];
      f.out.innerHTML = `<span>${RW7.names[ri]} historikus: <b>${p3(h)}</b></span><span>felárból: <b>${p3(im)}</b></span><span>különbség: <b>${p3(im - h)}</b></span><span>arány: ${n1(im / h)}×</span>`;
      explain(f.calc, null, [
        [`<b>Historikus átlagos intenzitás</b> a 7 éves kumulatív PD-ből (${RW7.names[ri]}: ${n2(RW7.q7[ri])}%):`, String.raw`\bar\lambda = -\frac{1}{7}\ln(1 - ${F(RW7.q7[ri] / 100, 4)}) = ${Pc(h, 3)}`],
        [`<b>Felárból számolt intenzitás</b> (7 éves felár ${n2(RW7.sp[ri])} bp):`, String.raw`\bar\lambda = \frac{${F(RW7.sp[ri] / 1e4, 6)}}{1 - ${F(R, 2)}} = ${Pc(im, 3)}`],
        ['<b>A különbség</b> a befektetők többlethozama a hitelkockázat viseléséért (a várható csődveszteségen felül):', String.raw`${Pc(im, 3)} - ${Pc(h, 3)} = ${Pc(im - h, 3)}`],
        ['A különbség a minősítés romlásával nő (AAA: kb. 0,5, CCC: kb. 8 százalékpont 40%-os megtérülésnél), az arány viszont csökken: a legjobb minősítéseknél (AAA–A) a legnagyobb (8–10×), mert ott a csőd szinte csak a ritka, rendszerszintű válságokban jön, és éppen ezért kérnek érte prémiumot. A megtérülési feltevés módosítása ezt a képet nem változtatja meg.', null],
      ]);
    }
    upd();
  }

  // ---------- 11. Arbitrázs ----------
  function vizArb(root) {
    const f = frame(root, 'Kötvény + CDS = szintetikus kockázatmentes befektetés', 'Az előadás feladata: 6%-os par kötvény, 100 bp CDS. Állítsd a kockázatmentes hozamot 4,5%-ra, majd 5,5%-ra.');
    const yy = slider(f.ctr, { label: 'Vállalati par kötvény hozama y', min: 0.01, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const ss = slider(f.ctr, { label: 'CDS-felár s', min: 0, max: 0.06, step: 0.0005, value: 0.01, format: p2 }, upd);
    const ir = slider(f.ctr, { label: 'Kockázatmentes hozam r', min: 0.005, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const y = yy.value, s = ss.value, r = ir.value, syn = y - s, basis = s - (y - r), mx = Math.max(y, r, 0.001), gain = Math.abs(syn - r);
      f.plot.innerHTML = `<div class="dbars pos">${pbar('Kötvényhozam y', y, mx, p2(y))}${pbar('CDS-felár s', s, mx, p2(s), false, 'neg')}${pbar('Szintetikus kockázatmentes: y − s', Math.max(syn, 0), mx, p2(syn), true)}${pbar('Valódi kockázatmentes r', r, mx, p2(r), true, 'mut')}</div>`;
      const act = Math.abs(syn - r) < 1e-9 ? 'Nincs arbitrázs: a kötvény + CDS pontosan a kockázatmentes hozamot adja.'
        : syn > r ? `<b>Stratégia:</b> vegyél fel kölcsönt ${p2(r)}-on, vedd meg a kötvényt és a CDS-védelmet. A pozíció kockázatmentesen ${p2(syn)}-ot hoz, a nyereség évente kb. ${p2(gain)}.`
          : `<b>Stratégia:</b> shortold a kötvényt (add el kölcsönvett kötvényként), adj el CDS-védelmet, és a bevételt fektesd be ${p2(r)}-on. Évente ${p2(syn)}-ot fizetsz, ${p2(r)}-ot kapsz: kb. ${p2(gain)} nyereség.`;
      f.out.innerHTML = `<span>y − s = <b>${p2(syn)}</b></span><span>r = <b>${p2(r)}</b></span><span>CDS–kötvény bázis: <b>${n0(basis * 1e4)} bp</b></span>`;
      explain(f.calc, null, [
        ['<b>Szintetikus kockázatmentes hozam</b>: a kötvény kupona mínusz a védelem ára:', String.raw`y - s = ${Pc(y, 2)} - ${Pc(s, 2)} = ${Pc(syn, 2)}`],
        ['<b>CDS–kötvény bázis</b>: a CDS-felár mínusz a kötvény hozamfelára:', String.raw`s - (y - r) = ${Pc(s, 2)} - (${Pc(y, 2)} - ${Pc(r, 2)}) = ${F(basis * 1e4, 0)} \text{ bp}`],
        [act, null],
        ['A gyakorlatban a bázis kis eltérése nem jelent kihasználható arbitrázst: a kötvény shortolása (repo) drága, a kötvény nem pontosan par, a CDS-ben legolcsóbban szállítható opció és partnerkockázat van, és a kötvényvásárlás finanszírozása drágább lehet a kockázatmentes kamatnál.', null],
      ]);
    }
    upd();
  }

  function recBars(el) {
    const mx = 60;
    el.innerHTML = '<div class="viz-note" style="grid-column:1/-1">Az előadás táblája (Moody\'s 1982–2013), átlagos megtérülés a névérték %-ában:</div>'
      + RECL.map(r => pbar(r[0], r[1], mx, n1(r[1]) + '%', false, '')).join('')
      + '<div class="viz-note" style="grid-column:1/-1">Hull 17.2. táblázata (Moody\'s 1983–2021):</div>'
      + RECH.map(r => pbar(r[0], r[1], mx, n1(r[1]) + '%', false, 'mut')).join('');
  }

  KT.topics['pkk/t09'] = {
    glossary: {
      defs: {
        lam: ['Csődintenzitás (λ)', 'Hazard rate: a túlélő adós pillanatnyi, évesített csődvalószínűsége; λΔt az esély a következő Δt időben.'],
        lbar: ['Átlagos intenzitás (λ̄)', 'A 0 és t közötti átlagos csődintenzitás: −ln(1 − Q(t)) / t.'],
        V: ['Túlélési valószínűség V(t)', 'Annak valószínűsége, hogy az adós t időpontig nem megy csődbe: e^(−λ̄t).'],
        Q: ['Kumulatív PD Q(t)', 'Annak valószínűsége, hogy az adós t időpontig csődbe megy: 1 − V(t).'],
        s: ['CDS-felár (s)', 'Évesített díj a névérték arányában, amelyet a védelem vevője fizet; s* a fair felár, s₀ a kötéskori.'],
        R: ['Megtérülési ráta (R)', 'A csőd után kapott összeg a névérték %-ában (kötvénynél az ára kb. egy hónappal a csőd után).'],
        r: ['Kockázatmentes hozam (r)', 'Folytonos kamatozású kockázatmentes kamatláb.'], y: ['Vállalati hozam (y)', 'A kockázatos kötvény lejáratig számított hozama.'],
        T: ['Lejárat (T)', 'A CDS vagy a kötvény futamideje években.'], N: ['Névérték (N)', 'A CDS névértéke: a védett kötvényállomány.'],
        PD: ['PD', 'Csődvalószínűség adott időtávra.'], LGD: ['LGD', 'Veszteségráta csődkor: 1 − R.'], EL: ['Várható veszteség (EL)', 'PD · LGD · EAD.'], EAD: ['EAD', 'Kitettség a csőd időpontjában.'],
        RPV01: ['RPV01', 'Kockázatos annuitás: a díjláb jelenértéke 1 egységnyi (évi 100%) felárra, a túlélési valószínűségekkel súlyozva.'],
        D: ['Fizetési időköz (Δ)', 'A felárfizetések közötti idő években (negyedévente 0,25).'], Z: ['Altman Z', 'Öt számviteli mutató súlyozott összege; 3 felett biztonságos, 1,8 alatt nagy csődkockázat.'],
        Xk: ['Altman-mutatók (X₁…X₅)', 'X₁ forgótőke/eszközök, X₂ eredménytartalék/eszközök, X₃ EBIT/eszközök, X₄ saját tőke piaci értéke/kötelezettségek, X₅ árbevétel/eszközök.'],
        mu: ['μ', 'A csődök várható száma a portfólióban: az egyedi PD-k összege.'], qx: ['q_x', 'Biztosításmatematika: az x évesek egy éven belüli halálozási valószínűsége.'], lx: ['ℓ_x', 'Halandósági tábla: az x éves korig túlélők száma.'],
        P: ['Kötvényár (P)', 'A vállalati kötvény ára; P_rf az azonos pénzáramú kockázatmentes kötvényé.'], VaR: ['VaR', 'Kockázatott érték: adott valószínűséggel nem túllépett veszteség.'],
        UL: ['Nem várt veszteség (UL)', 'VaR mínusz várható veszteség.'],
      },
      symbols: [
        [String.raw`\\bar\\lambda`, 'lbar'], [String.raw`\\lambda`, 'lam'], [String.raw`(?<![A-Za-z\\{_])V\((?=[^)]*\))`, 'V'], [String.raw`(?<![A-Za-z\\{_])Q\(`, 'Q'],
        [String.raw`(?<![A-Za-z\\{_])s(?:\^\*|_0)?(?![A-Za-z_])`, 's'], [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'], [String.raw`(?<![A-Za-z\\{_])r(?![A-Za-z_])`, 'r'],
        [String.raw`(?<![A-Za-z\\{_])y(?![A-Za-z_])`, 'y'], [String.raw`(?<![A-Za-z\\{_])T(?![A-Za-z_])`, 'T'], [String.raw`(?<![A-Za-z\\{_])N(?![A-Za-z_(])`, 'N'],
        [String.raw`\\text\{PD\}(?:_[a-z])?`, 'PD'], [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`\\text\{EL\}`, 'EL'], [String.raw`\\text\{EAD\}`, 'EAD'], [String.raw`\\text\{RPV01\}`, 'RPV01'],
        [String.raw`\\text\{VaR\}`, 'VaR'], [String.raw`\\text\{UL\}`, 'UL'], [String.raw`\\Delta(?![A-Za-z])`, 'D'], [String.raw`(?<![A-Za-z\\{_])Z(?![A-Za-z_])`, 'Z'], [String.raw`X_[1-5]`, 'Xk'],
        [String.raw`\\mu`, 'mu'], [String.raw`q_x`, 'qx'], [String.raw`\\ell_\{?x`, 'lx'], [String.raw`(?<![A-Za-z\\{_])P(?:_\{rf\})?(?![A-Za-z_(])`, 'P'],
      ],
      terms: [
        ['aktuáriusi', 'Aktuáriusi szemlélet', 'A csődöt véletlen káreseménynek tekinti: csak a gyakoriságát (PD) és súlyosságát (LGD) méri, az okát nem modellezi (default mode).'],
        ['strukturális', 'Strukturális modell', 'A csőd okát modellezi: az eszközérték az adósság alá esik (Merton, KMV, CreditMetrics).'],
        ['hitelesemény', 'Hitelesemény', 'Fizetési késedelem, csődeljárás vagy átstrukturálás, amely a CDS kifizetését kiváltja.'], ['referenciaegység', 'Referenciaegység', 'Az a vállalat vagy állam, amelynek csődje ellen a CDS véd.'],
        ['túlélési valószínűség', 'Túlélési valószínűség', 'V(t) = 1 − Q(t): annak esélye, hogy az adós t-ig nem megy csődbe.'], ['csődintenzitás', 'Csődintenzitás (hazard rate)', 'A túlélő adós pillanatnyi feltételes csődvalószínűsége időegységre.'],
        ['feltételes PD', 'Feltételes PD', 'Csőd az n-edik évben, feltéve hogy addig túlélt.'], ['feltétel nélküli PD', 'Feltétel nélküli PD', 'A mai szemszögből: csőd éppen az n-edik évben = Q(n) − Q(n−1).'],
        ['kumulatív', 'Kumulatív PD', 'Csőd valamikor a mai naptól t évig.'], ['megtérülés', 'Megtérülési ráta (R)', 'A csőd után visszakapott hányad.'],
        ['kockázatsemleges', 'Kockázatsemleges valószínűség', 'Az árakból visszaszámolt valószínűség, mintha a befektetők nem kérnének kockázati prémiumot; árazásra.'],
        ['valós', 'Valós (fizikai) valószínűség', 'A ténylegesen megfigyelt gyakoriság; forgatókönyv-elemzésre és tőkeszámításra.'],
        ['díjláb', 'Díjláb (premium leg)', 'A vevő által fizetett felárak várható jelenértéke.'], ['védelmi láb', 'Védelmi láb (protection leg)', 'Az eladó csődkori kifizetésének várható jelenértéke.'],
        ['bázis', 'CDS–kötvény bázis', 'CDS-felár mínusz a kötvény hozamfelára; elméletben közel nulla.'], ['aukció', 'CDS-aukció', 'A hitelesemény után a szállítható kötvények végső árának megállapítása.'],
        ['legolcsóbban szállítható', 'Legolcsóbban szállítható kötvény', 'Cheapest-to-deliver: a szállítható kötvények közül a legkisebb értékű.'], ['ISDA', 'ISDA', 'International Swaps and Derivatives Association: a derivatív szabványszerződések kidolgozója.'],
        ['bázispont', 'Bázispont (bp)', '0,01 százalékpont; 100 bp = 1%.'], ['hitelfelár', 'Hitelfelár', 'A hitelkockázatért járó többlethozam a kockázatmentes hozam felett.'],
        ['Z-pontszám', 'Altman Z-pontszám', 'Számviteli mutatókból számolt csődelőrejelző pontszám (1968).'], ['scoring', 'Scoring', 'Statisztikai minősítő modell, amely mutatókból pontszámot vagy PD-t ad.'],
        ['Poisson', 'Poisson-eloszlás', 'Sok, ritka, független esemény számának eloszlása.'], ['CreditRisk+', 'CreditRisk+', 'A Credit Suisse aktuáriusi hitelportfólió-modellje (1997).'],
        ['halandósági', 'Halandósági tábla', 'Biztosításmatematikai tábla a túlélők számáról életkoronként.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      recBars(c.querySelector('#rec-bars'));
      vizZ(c.querySelector('#viz-z')); vizHist(c.querySelector('#viz-hist')); vizSurv(c.querySelector('#viz-surv')); vizCDS(c.querySelector('#viz-cds'));
      vizDB(c.querySelector('#viz-db')); vizBoot(c.querySelector('#viz-boot')); vizBond(c.querySelector('#viz-bond')); vizRW(c.querySelector('#viz-rw')); vizArb(c.querySelector('#viz-arb'));
      wireJumps(c);
    },
  };
})();
